const express = require('express');
const { getDb } = require('../database');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const result = db.exec(`SELECT * FROM products ORDER BY id DESC`);
    const products = result.length > 0 ? result[0].values.map(row => ({
      id: row[0], name: row[1], description: row[2],
      price: row[3], image: row[4], category: row[5]
    })) : [];
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const db = await getDb();
    const result = db.exec(`SELECT * FROM products WHERE id = ${parseInt(req.params.id)}`);
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const row = result[0].values[0];
    res.json({
      id: row[0], name: row[1], description: row[2],
      price: row[3], image: row[4], category: row[5]
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
