const express = require('express');
const db = require('./config/db-connection');

const router = express.Router();

// Get all shops
router.get('/shops', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM shops ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get shops by factory
router.get('/factories/:factoryId/shops', async (req, res) => {
  try {
    const { factoryId } = req.params;
    const result = await db.query('SELECT * FROM shops WHERE factory_id=$1 ORDER BY id', [factoryId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a shop
router.post('/shops', async (req, res) => {
  try {
    const { name, factory_id } = req.body;
    const result = await db.query(
      'INSERT INTO shops (name, factory_id) VALUES ($1, $2) RETURNING *',
      [name, factory_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a shop
router.put('/shops/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, factory_id } = req.body;
    const result = await db.query(
      'UPDATE shops SET name=$1, factory_id=$2 WHERE id=$3 RETURNING *',
      [name, factory_id, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a shop
router.delete('/shops/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM shops WHERE id=$1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// old
// router.get('/:shopId/machines', async (req, res) => {
//   try {
//     const { shopId } = req.params;
//     const result = await db.query('SELECT * FROM machines WHERE shop_id=$1 ORDER BY id', [shopId]);
//     res.json(result.rows);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });


// In shops.js
router.get('/shops/:shopId/machines', async (req, res) => {
  try {
    const { shopId } = req.params;
    const result = await db.query('SELECT * FROM machines WHERE shop_id=$1 ORDER BY id', [shopId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
