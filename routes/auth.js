const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb, saveDb } = require('../database');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const db = await getDb();
    const existing = db.exec(`SELECT id FROM users WHERE email = '${email}'`);
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);
    db.run(`INSERT INTO users (name, email, password) VALUES ('${name}', '${email}', '${hashed}')`);
    saveDb();

    const user = db.exec(`SELECT * FROM users WHERE email = '${email}'`);
    const userData = user[0].values[0];
    const userId = userData[0];

    req.session.userId = userId;
    req.session.userName = name;

    res.json({ success: true, user: { id: userId, name, email } });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const db = await getDb();
    const result = db.exec(`SELECT * FROM users WHERE email = '${email}'`);
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result[0].values[0];
    const valid = await bcrypt.compare(password, user[3]);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    req.session.userId = user[0];
    req.session.userName = user[1];

    res.json({ success: true, user: { id: user[0], name: user[1], email: user[2] } });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

router.get('/me', (req, res) => {
  if (req.session.userId) {
    res.json({ user: { id: req.session.userId, name: req.session.userName } });
  } else {
    res.status(401).json({ error: 'Not logged in' });
  }
});

module.exports = router;
