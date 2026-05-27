const express = require('express');
const { getDb } = require('../database');

const router = express.Router();

function getCart(req) {
  return req.session.cart || [];
}

function saveCart(req, cart) {
  req.session.cart = cart;
}

router.get('/', (req, res) => {
  res.json(getCart(req));
});

router.post('/add', async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const db = await getDb();
    const result = db.exec(`SELECT * FROM products WHERE id = ${parseInt(productId)}`);
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const row = result[0].values[0];
    const cart = getCart(req);
    const existing = cart.find(item => item.productId === parseInt(productId));

    if (existing) {
      existing.quantity += parseInt(quantity);
    } else {
      cart.push({
        productId: row[0],
        name: row[1],
        price: row[3],
        image: row[4],
        quantity: parseInt(quantity)
      });
    }

    saveCart(req, cart);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/update', (req, res) => {
  const { productId, quantity } = req.body;
  const cart = getCart(req);
  const item = cart.find(item => item.productId === parseInt(productId));
  if (item) {
    if (quantity <= 0) {
      const idx = cart.indexOf(item);
      cart.splice(idx, 1);
    } else {
      item.quantity = parseInt(quantity);
    }
  }
  saveCart(req, cart);
  res.json(cart);
});

router.delete('/remove/:productId', (req, res) => {
  const cart = getCart(req).filter(item => item.productId !== parseInt(req.params.productId));
  saveCart(req, cart);
  res.json(cart);
});

router.delete('/clear', (req, res) => {
  saveCart(req, []);
  res.json([]);
});

module.exports = router;
