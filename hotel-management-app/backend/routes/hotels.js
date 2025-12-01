const express = require('express');
const router = express.Router();
const pool = require('../database');

// DEMO REQUIREMENT: SIMPLE QUERY - Get all hotels
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        id, 
        name, 
        address_street || ', ' || address_city || ', ' || address_state || ' ' || address_zip AS full_address,
        address_city,
        address_state
      FROM hotels 
      ORDER BY name`
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single hotel
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM hotels WHERE id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DEMO REQUIREMENT: INSERT OPERATION - Add new hotel
router.post('/', async (req, res) => {
  const { name, address_street, address_city, address_state, address_zip } = req.body;
  
  try {
    const result = await pool.query(
      `INSERT INTO hotels (name, address_street, address_city, address_state, address_zip) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [name, address_street, address_city, address_state, address_zip]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DEMO REQUIREMENT: MODIFY OPERATION - Update hotel
router.put('/:id', async (req, res) => {
  const { name, address_street, address_city, address_state, address_zip } = req.body;
  
  try {
    const result = await pool.query(
      `UPDATE hotels 
       SET name = $1, address_street = $2, address_city = $3, 
           address_state = $4, address_zip = $5 
       WHERE id = $6 
       RETURNING *`,
      [name, address_street, address_city, address_state, address_zip, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete hotel
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM hotels WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    res.json({ message: 'Hotel deleted successfully', id: result.rows[0].id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

