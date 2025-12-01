const express = require('express');
const router = express.Router();
const pool = require('../database');

// DEMO REQUIREMENT: JOIN + AGGREGATION - Unpaid bookings report
router.get('/unpaid-bookings', async (req, res) => {
  const { hotel_id, start_date, end_date } = req.query;
  
  try {
    let query = `
      SELECT 
        b.id AS booking_id,
        b.check_in,
        b.check_out,
        b.amount AS total_amount,
        COALESCE(
          (SELECT SUM(p.amount) FROM payments p WHERE p.booking_id = b.id),
          0
        ) AS paid_amount,
        b.amount - COALESCE(
          (SELECT SUM(p.amount) FROM payments p WHERE p.booking_id = b.id),
          0
        ) AS outstanding_balance,
        c.id AS customer_id,
        c.name AS customer_name,
        c.email AS customer_email,
        COALESCE(
          (SELECT json_agg(cpn.number) 
           FROM customer_phone_numbers cpn 
           WHERE cpn.customer_id = c.id),
          '[]'::json
        ) AS phone_numbers
      FROM bookings b
      JOIN customers c ON c.id = b.customer_id
      WHERE (
        SELECT COALESCE(SUM(p.amount), 0) 
        FROM payments p 
        WHERE p.booking_id = b.id
      ) < b.amount
    `;
    
    const params = [];
    let paramCount = 0;
    
    if (hotel_id) {
      query += ` AND EXISTS (
        SELECT 1 FROM bookings_for_rooms bfr 
        WHERE bfr.booking_id = b.id AND bfr.hotel_id = $${++paramCount}
      )`;
      params.push(hotel_id);
    }
    
    if (start_date) {
      query += ` AND b.check_in >= $${++paramCount}`;
      params.push(start_date);
    }
    
    if (end_date) {
      query += ` AND b.check_out <= $${++paramCount}`;
      params.push(end_date);
    }
    
    query += ' ORDER BY b.check_in';
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DEMO REQUIREMENT: JOIN + AGGREGATION - Revenue report
router.get('/revenue', async (req, res) => {
  const { start_date, end_date, hotel_id } = req.query;
  
  try {
    let query = `
      SELECT 
        p.date,
        SUM(p.amount) AS daily_revenue,
        COUNT(DISTINCT p.booking_id) AS num_payments,
        COUNT(p.id) AS total_transactions
      FROM payments p
      JOIN bookings b ON b.id = p.booking_id
      WHERE p.date >= $1 AND p.date <= $2
    `;
    
    const params = [start_date, end_date];
    
    if (hotel_id) {
      query += ` AND EXISTS (
        SELECT 1 FROM bookings_for_rooms bfr 
        WHERE bfr.booking_id = b.id AND bfr.hotel_id = $3
      )`;
      params.push(hotel_id);
    }
    
    query += ' GROUP BY p.date ORDER BY p.date';
    
    const result = await pool.query(query, params);
    
    // Calculate totals
    const totals = result.rows.reduce((acc, row) => ({
      total_revenue: acc.total_revenue + parseFloat(row.daily_revenue),
      total_bookings: acc.total_bookings + parseInt(row.num_payments),
      total_transactions: acc.total_transactions + parseInt(row.total_transactions)
    }), { total_revenue: 0, total_bookings: 0, total_transactions: 0 });
    
    res.json({
      daily_revenue: result.rows,
      summary: totals
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DEMO REQUIREMENT: AGGREGATION - Room statistics by hotel
router.get('/room-stats', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        h.id AS hotel_id,
        h.name AS hotel_name,
        COUNT(r.number) AS total_rooms,
        ROUND(AVG(r.price)::numeric, 2) AS average_price,
        MIN(r.price) AS min_price,
        MAX(r.price) AS max_price
      FROM hotels h
      LEFT JOIN rooms r ON r.hotel_id = h.id
      GROUP BY h.id, h.name
      ORDER BY h.name`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Occupancy report
router.get('/occupancy', async (req, res) => {
  const { start_date, end_date, hotel_id } = req.query;
  
  try {
    let roomCountQuery = 'SELECT COUNT(*) as total FROM rooms';
    let roomParams = [];
    
    if (hotel_id) {
      roomCountQuery += ' WHERE hotel_id = $1';
      roomParams.push(hotel_id);
    }
    
    const roomCount = await pool.query(roomCountQuery, roomParams);
    const totalRooms = parseInt(roomCount.rows[0].total);
    
    // Generate date series and count occupied rooms
    let query = `
      WITH date_series AS (
        SELECT generate_series($1::date, $2::date, '1 day'::interval)::date AS date
      )
      SELECT 
        ds.date,
        COUNT(DISTINCT bfr.room_number) AS occupied_rooms,
        $3 AS total_rooms,
        ROUND((COUNT(DISTINCT bfr.room_number)::numeric / $3 * 100), 2) AS occupancy_percentage
      FROM date_series ds
      LEFT JOIN bookings b ON ds.date >= b.check_in AND ds.date < b.check_out
      LEFT JOIN bookings_for_rooms bfr ON bfr.booking_id = b.id
    `;
    
    const params = [start_date, end_date, totalRooms];
    
    if (hotel_id) {
      query += ' AND bfr.hotel_id = $4';
      params.push(hotel_id);
    }
    
    query += ' GROUP BY ds.date ORDER BY ds.date';
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

