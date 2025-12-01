const express = require('express');
const router = express.Router();
const pool = require('../database');

// DEMO REQUIREMENT: JOIN QUERY - Search available rooms
router.get('/available', async (req, res) => {
  const { check_in, check_out, hotel_id, max_price } = req.query;
  
  try {
    let query = `
      SELECT 
        r.hotel_id,
        h.name AS hotel_name,
        r.number AS room_number,
        r.price,
        COALESCE(
          (SELECT json_agg(ra.name) 
           FROM room_amenities ra 
           WHERE ra.hotel_id = r.hotel_id 
           AND ra.room_number = r.number),
          '[]'::json
        ) AS amenities
      FROM rooms r
      INNER JOIN hotels h ON h.id = r.hotel_id
      WHERE NOT EXISTS (
        SELECT 1
        FROM bookings_for_rooms bfr
        INNER JOIN bookings b ON b.id = bfr.booking_id
        WHERE bfr.hotel_id = r.hotel_id
        AND bfr.room_number = r.number
        AND b.check_in < $2
        AND b.check_out > $1
      )
    `;
    
    const params = [check_in, check_out];
    let paramCount = 2;
    
    if (hotel_id) {
      query += ` AND r.hotel_id = $${++paramCount}`;
      params.push(hotel_id);
    }
    
    if (max_price) {
      query += ` AND r.price <= $${++paramCount}`;
      params.push(max_price);
    }
    
    query += ' ORDER BY r.price';
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all rooms for a hotel
router.get('/hotel/:hotelId', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        r.*,
        COALESCE(
          (SELECT json_agg(ra.name) 
           FROM room_amenities ra 
           WHERE ra.hotel_id = r.hotel_id 
           AND ra.room_number = r.number),
          '[]'::json
        ) AS amenities
      FROM rooms r
      WHERE r.hotel_id = $1
      ORDER BY r.number`,
      [req.params.hotelId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DEMO REQUIREMENT: INSERT/MODIFY OPERATION - Add or update room
router.post('/', async (req, res) => {
  const { hotel_id, number, price, amenities } = req.body;
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Insert or update room
    const roomResult = await client.query(
      `INSERT INTO rooms (hotel_id, number, price) 
       VALUES ($1, $2, $3) 
       ON CONFLICT (hotel_id, number) 
       DO UPDATE SET price = $3
       RETURNING *`,
      [hotel_id, number, price]
    );
    
    // Delete existing amenities and insert new ones
    await client.query(
      'DELETE FROM room_amenities WHERE hotel_id = $1 AND room_number = $2',
      [hotel_id, number]
    );
    
    if (amenities && amenities.length > 0) {
      for (const amenity of amenities) {
        await client.query(
          'INSERT INTO room_amenities (hotel_id, room_number, name) VALUES ($1, $2, $3)',
          [hotel_id, number, amenity]
        );
      }
    }
    
    await client.query('COMMIT');
    res.status(201).json(roomResult.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
});

// DEMO REQUIREMENT: DELETE OPERATION - Delete room (with safety check)
router.delete('/:hotelId/:roomNumber', async (req, res) => {
  const { hotelId, roomNumber } = req.params;
  
  try {
    // Check for future bookings
    const futureBookings = await pool.query(
      `SELECT COUNT(*) as count
       FROM bookings_for_rooms bfr
       INNER JOIN bookings b ON b.id = bfr.booking_id
       WHERE bfr.hotel_id = $1
       AND bfr.room_number = $2
       AND b.check_in >= CURRENT_DATE`,
      [hotelId, roomNumber]
    );
    
    if (parseInt(futureBookings.rows[0].count) > 0) {
      return res.status(400).json({ 
        error: `Cannot delete room: ${futureBookings.rows[0].count} future booking(s) exist` 
      });
    }
    
    const result = await pool.query(
      'DELETE FROM rooms WHERE hotel_id = $1 AND number = $2 RETURNING *',
      [hotelId, roomNumber]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }
    
    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

