// backend/routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs'); // keep the library you used already
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// helper to get JWT secret
const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    console.error('Missing JWT_SECRET in environment');
    // do not throw here — but we will return null so callers can handle it
    return null;
  }
  return process.env.JWT_SECRET;
};

// POST /api/auth/register

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ msg: 'Name, email and password are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ msg: 'Email already registered' });

    // DO NOT hash here: let User model's pre('save') hook hash the password once.
    const user = new User({ name, email, password, role: role || 'user' });
    await user.save();

    const secret = getJwtSecret();
    if (!secret) return res.status(500).json({ msg: 'Server configuration error' });

    const token = jwt.sign({ id: user._id }, secret, { expiresIn: '7d' });

    return res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token
    });
  } catch (err) {
    console.error('Register error:', err);
    if (err.code === 11000) return res.status(409).json({ msg: 'Email already registered' });
    return res.status(500).json({ msg: 'Server error' });
  }
});


// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: 'Email and password are required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ msg: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ msg: 'Invalid credentials' });

    const secret = getJwtSecret();
    if (!secret) return res.status(500).json({ msg: 'Server configuration error' });

    const token = jwt.sign({ id: user._id }, secret, { expiresIn: '7d' });

    return res.json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
