// backend/routes/users.js
const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// ----------------------------------------------
// GET /api/users  (admin only)
// Supports: search (q), pagination, role filter
// ----------------------------------------------
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { q, role, page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    let lim = Math.min(200, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * lim;

    const filter = {};
    if (q) {
      const rx = new RegExp(q, 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }
    if (role) filter.role = role;

    const [users, total] = await Promise.all([
      User.find(filter).select('-password').skip(skip).limit(lim).lean(),
      User.countDocuments(filter)
    ]);

    return res.json({
      meta: {
        total,
        page: pageNum,
        limit: lim,
        pages: Math.ceil(total / lim)
      },
      data: users
    });
  } catch (err) {
    console.error('List users error:', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

// ----------------------------------------------
// PUT /api/users/:id/role   (admin only)
// ----------------------------------------------
router.put('/:id/role', protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!isValidId(id)) return res.status(400).json({ msg: 'Invalid user id' });

    if (!role || !['admin', 'user'].includes(role)) {
      return res.status(400).json({ msg: 'Invalid role (allowed: admin, user)' });
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true }
    ).select('-password').lean();

    if (!updated) return res.status(404).json({ msg: 'User not found' });

    return res.json(updated);
  } catch (err) {
    console.error('Update role error:', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
