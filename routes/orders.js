const express = require('express');
const { getDb, saveDb } = require('../database');

const router = express.Router();

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Please login first' });
  }
  next();
}

router.post('/', requireAuth, async (req, res) => {
  try {
    const cart = req.session.cart || [];
    if (cart.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    const db = await getDb();
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    db.run(`INSERT INTO orders (user_id, total) VALUES (${req.session.userId}, ${total})`);
    saveDb();

    const orderResult = db.exec(`SELECT MAX(id) as id FROM orders`);
    const orderId = orderResult[0].values[0][0];

    for (const item of cart) {
      db.run(`INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (${orderId}, ${item.productId}, ${item.quantity}, ${item.price})`);
    }
    saveDb();

    req.session.cart = [];

    res.json({ success: true, orderId });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const orders = db.exec(`SELECT * FROM orders WHERE user_id = ${req.session.userId} ORDER BY created_at DESC`);

    if (orders.length === 0) {
      return res.json([]);
    }

    const result = await Promise.all(orders[0].values.map(async (row) => {
      const items = db.exec(`SELECT oi.*, p.name, p.image FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ${row[0]}`);
      const orderItems = items.length > 0 ? items[0].values.map(i => ({
        id: i[0], productId: i[2], quantity: i[3],
        price: i[4], name: i[5], image: i[6]
      })) : [];

      return {
        id: row[0],
        total: row[2],
        status: row[3],
        createdAt: row[4],
        items: orderItems
      };
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
