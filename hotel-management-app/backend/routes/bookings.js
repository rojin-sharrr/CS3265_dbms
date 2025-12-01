const express = require('express');
const router = express.Router();
const pool = require('../database');

// DEMO REQUIREMENT: JOIN QUERY - Get all bookings with details
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        b.id,
        b.customer_id,
        c.name AS customer_name,
        c.email AS customer_email,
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
        ) AS outstanding,
        COALESCE(
          (SELECT json_agg(json_build_object(
            'hotel_id', bfr.hotel_id,
            'room_number', bfr.room_number,
            'hotel_name', h.name,
            'price', r.price
          ))
          FROM bookings_for_rooms bfr
          JOIN rooms r ON r.hotel_id = bfr.hotel_id AND r.number = bfr.room_number
          JOIN hotels h ON h.id = bfr.hotel_id
          WHERE bfr.booking_id = b.id),
          '[]'::json
        ) AS rooms
      FROM bookings b
      JOIN customers c ON c.id = b.customer_id
      ORDER BY b.check_in DESC`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DEMO REQUIREMENT: JOIN QUERY - Get customer itinerary
router.get('/customer/:customerId', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        b.id,
        b.check_in,
        b.check_out,
        b.amount AS total_amount,
        COALESCE(
          (SELECT SUM(p.amount) FROM payments p WHERE p.booking_id = b.id),
          0
        ) AS paid_amount,
        COALESCE(
          (SELECT json_agg(json_build_object(
            'hotel_id', bfr.hotel_id,
            'room_number', bfr.room_number,
            'hotel_name', h.name,
            'price', r.price
          ))
          FROM bookings_for_rooms bfr
          JOIN rooms r ON r.hotel_id = bfr.hotel_id AND r.number = bfr.room_number
          JOIN hotels h ON h.id = bfr.hotel_id
          WHERE bfr.booking_id = b.id),
          '[]'::json
        ) AS rooms
      FROM bookings b
      WHERE b.customer_id = $1
      ORDER BY b.check_in DESC`,
      [req.params.customerId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single booking
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        b.*,
        c.name AS customer_name,
        c.email AS customer_email,
        COALESCE(
          (SELECT SUM(p.amount) FROM payments p WHERE p.booking_id = b.id),
          0
        ) AS paid_amount,
        COALESCE(
          (SELECT json_agg(json_build_object(
            'hotel_id', bfr.hotel_id,
            'room_number', bfr.room_number,
            'hotel_name', h.name,
            'price', r.price
          ))
          FROM bookings_for_rooms bfr
          JOIN rooms r ON r.hotel_id = bfr.hotel_id AND r.number = bfr.room_number
          JOIN hotels h ON h.id = bfr.hotel_id
          WHERE bfr.booking_id = b.id),
          '[]'::json
        ) AS rooms
      FROM bookings b
      JOIN customers c ON c.id = b.customer_id
      WHERE b.id = $1`,
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DEMO REQUIREMENT: INSERT OPERATION - Create new booking
router.post('/', async (req, res) => {
  const { customer_id, check_in, check_out, amount, rooms } = req.body;
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Create booking
    const bookingResult = await client.query(
      'INSERT INTO bookings (customer_id, amount, check_in, check_out) VALUES ($1, $2, $3, $4) RETURNING *',
      [customer_id, amount, check_in, check_out]
    );
    
    const bookingId = bookingResult.rows[0].id;
    
    // Add rooms to booking
    if (rooms && rooms.length > 0) {
      for (const room of rooms) {
        await client.query(
          'INSERT INTO bookings_for_rooms (hotel_id, room_number, booking_id) VALUES ($1, $2, $3)',
          [room.hotel_id, room.room_number, bookingId]
        );
      }
    }
    
    await client.query('COMMIT');
    
    // Fetch complete booking data
    const result = await pool.query(
      `SELECT 
        b.*,
        c.name AS customer_name,
        COALESCE(
          (SELECT json_agg(json_build_object(
            'hotel_id', bfr.hotel_id,
            'room_number', bfr.room_number
          ))
          FROM bookings_for_rooms bfr
          WHERE bfr.booking_id = b.id),
          '[]'::json
        ) AS rooms
      FROM bookings b
      JOIN customers c ON c.id = b.customer_id
      WHERE b.id = $1`,
      [bookingId]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
});

// DEMO REQUIREMENT: MODIFY OPERATION - Update booking
router.put('/:id', async (req, res) => {
  const { check_in, check_out, amount, rooms } = req.body;
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Update booking
    const bookingResult = await client.query(
      `UPDATE bookings 
       SET check_in = COALESCE($1, check_in),
           check_out = COALESCE($2, check_out),
           amount = COALESCE($3, amount)
       WHERE id = $4 
       RETURNING *`,
      [check_in, check_out, amount, req.params.id]
    );
    
    if (bookingResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    // Update rooms if provided
    if (rooms) {
      await client.query(
        'DELETE FROM bookings_for_rooms WHERE booking_id = $1',
        [req.params.id]
      );
      
      for (const room of rooms) {
        await client.query(
          'INSERT INTO bookings_for_rooms (hotel_id, room_number, booking_id) VALUES ($1, $2, $3)',
          [room.hotel_id, room.room_number, req.params.id]
        );
      }
    }
    
    await client.query('COMMIT');
    
    // Fetch updated booking
    const result = await pool.query(
      `SELECT 
        b.*,
        COALESCE(
          (SELECT json_agg(json_build_object(
            'hotel_id', bfr.hotel_id,
            'room_number', bfr.room_number
          ))
          FROM bookings_for_rooms bfr
          WHERE bfr.booking_id = b.id),
          '[]'::json
        ) AS rooms
      FROM bookings b
      WHERE b.id = $1`,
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

// DEMO REQUIREMENT: DELETE OPERATION - Cancel booking
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM bookings WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    res.json({ message: 'Booking cancelled successfully', id: result.rows[0].id });
  } catch (error) {
    if (error.code === '23503') { // Foreign key violation
      res.status(400).json({ error: 'Cannot cancel booking: payments exist' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

module.exports = router;

