const express = require('express');
const router = express.Router();
const pool = require('../database');

// Get all customers
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        c.*,
        COALESCE(
          (SELECT json_agg(cpn.number) 
           FROM customer_phone_numbers cpn 
           WHERE cpn.customer_id = c.id),
          '[]'::json
        ) AS phone_numbers
      FROM customers c
      ORDER BY c.name`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single customer
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        c.*,
        COALESCE(
          (SELECT json_agg(cpn.number) 
           FROM customer_phone_numbers cpn 
           WHERE cpn.customer_id = c.id),
          '[]'::json
        ) AS phone_numbers
      FROM customers c
      WHERE c.id = $1`,
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DEMO REQUIREMENT: INSERT OPERATION - Register new customer
router.post('/', async (req, res) => {
  const { name, email, phone_numbers } = req.body;
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Insert customer
    const customerResult = await client.query(
      'INSERT INTO customers (name, email) VALUES ($1, $2) RETURNING *',
      [name, email]
    );
    
    const customerId = customerResult.rows[0].id;
    
    // Insert phone numbers if provided
    if (phone_numbers && phone_numbers.length > 0) {
      for (const phone of phone_numbers) {
        await client.query(
          'INSERT INTO customer_phone_numbers (customer_id, number) VALUES ($1, $2)',
          [customerId, phone]
        );
      }
    }
    
    await client.query('COMMIT');
    
    // Fetch complete customer data
    const result = await pool.query(
      `SELECT 
        c.*,
        COALESCE(
          (SELECT json_agg(cpn.number) 
           FROM customer_phone_numbers cpn 
           WHERE cpn.customer_id = c.id),
          '[]'::json
        ) AS phone_numbers
      FROM customers c
      WHERE c.id = $1`,
      [customerId]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
});

// DEMO REQUIREMENT: MODIFY OPERATION - Update customer
router.put('/:id', async (req, res) => {
  const { name, email, phone_numbers } = req.body;
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Update customer
    const customerResult = await client.query(
      'UPDATE customers SET name = $1, email = $2 WHERE id = $3 RETURNING *',
      [name, email, req.params.id]
    );
    
    if (customerResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    // Update phone numbers
    await client.query(
      'DELETE FROM customer_phone_numbers WHERE customer_id = $1',
      [req.params.id]
    );
    
    if (phone_numbers && phone_numbers.length > 0) {
      for (const phone of phone_numbers) {
        await client.query(
          'INSERT INTO customer_phone_numbers (customer_id, number) VALUES ($1, $2)',
          [req.params.id, phone]
        );
      }
    }
    
    await client.query('COMMIT');
    
    // Fetch updated customer data
    const result = await pool.query(
      `SELECT 
        c.*,
        COALESCE(
          (SELECT json_agg(cpn.number) 
           FROM customer_phone_numbers cpn 
           WHERE cpn.customer_id = c.id),
          '[]'::json
        ) AS phone_numbers
      FROM customers c
      WHERE c.id = $1`,
      [req.params.id]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
});

// Delete customer
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM customers WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    res.json({ message: 'Customer deleted successfully', id: result.rows[0].id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

