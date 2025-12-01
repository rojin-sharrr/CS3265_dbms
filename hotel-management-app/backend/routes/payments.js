const express = require('express');
const router = express.Router();
const pool = require('../database');

// Get all payments
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        p.*,
        b.customer_id,
        c.name AS customer_name
      FROM payments p
      JOIN bookings b ON b.id = p.booking_id
      JOIN customers c ON c.id = b.customer_id
      ORDER BY p.date DESC`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get payments for a booking
router.get('/booking/:bookingId', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM payments WHERE booking_id = $1 ORDER BY date DESC',
      [req.params.bookingId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DEMO REQUIREMENT: INSERT OPERATION - Record payment
router.post('/', async (req, res) => {
  const {
    booking_id,
    amount,
    date,
    method,
    card_number,
    card_expiry,
    card_holder,
    cash_receipt,
    online_transaction,
    online_provider
  } = req.body;
  
  try {
    // Check outstanding balance
    const balanceResult = await pool.query(
      `SELECT 
        b.amount - COALESCE(SUM(p.amount), 0) AS outstanding
      FROM bookings b
      LEFT JOIN payments p ON p.booking_id = b.id
      WHERE b.id = $1
      GROUP BY b.id, b.amount`,
      [booking_id]
    );
    
    if (balanceResult.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const outstanding = parseFloat(balanceResult.rows[0].outstanding);
    
    if (amount > outstanding) {
      return res.status(400).json({ 
        error: `Payment amount exceeds outstanding balance of $${outstanding.toFixed(2)}` 
      });
    }
    
    // Insert payment
    const result = await pool.query(
      `INSERT INTO payments 
        (booking_id, amount, date, method, card_number, card_expiry, card_holder, 
         cash_receipt, online_transaction, online_provider)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [booking_id, amount, date, method, card_number, card_expiry, card_holder,
       cash_receipt, online_transaction, online_provider]
    );
    
    // Return payment with updated outstanding balance
    const updatedBalance = await pool.query(
      `SELECT 
        b.amount AS total,
        COALESCE(SUM(p.amount), 0) AS paid,
        b.amount - COALESCE(SUM(p.amount), 0) AS outstanding
      FROM bookings b
      LEFT JOIN payments p ON p.booking_id = b.id
      WHERE b.id = $1
      GROUP BY b.id, b.amount`,
      [booking_id]
    );
    
    res.status(201).json({
      payment: result.rows[0],
      balance: updatedBalance.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete payment
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM payments WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    
    res.json({ message: 'Payment deleted successfully', payment: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

