// backend/routes/reports.js
const express = require('express');
const mongoose = require('mongoose');
const Issue = require('../models/Issue');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Helper to pick fields to populate to keep payload small
const userProjection = 'name email';
const bookProjection = 'title author isbn';

// GET /api/reports/active-issues
// Query: page, limit, userId, bookId
router.get('/active-issues', protect, adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 50, userId, bookId } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    let lim = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * lim;

    const filter = { status: 'issued' };
    if (userId && isValidId(userId)) filter.user = userId;
    if (bookId && isValidId(bookId)) filter.book = bookId;

    const [data, total] = await Promise.all([
      Issue.find(filter)
        .sort({ issuedAt: -1 })
        .skip(skip)
        .limit(lim)
        .populate('user', userProjection)
        .populate('book', bookProjection)
        .lean(),
      Issue.countDocuments(filter)
    ]);

    return res.json({
      meta: { total, page: pageNum, limit: lim, pages: Math.ceil(total / lim) },
      data
    });
  } catch (err) {
    console.error('active-issues report error:', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

// GET /api/reports/overdue
// Query: page, limit, minDueDate, maxDueDate, userId, bookId
router.get('/overdue', protect, adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 50, minDueDate, maxDueDate, userId, bookId } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    let lim = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * lim;

    const today = new Date();
    const dateFilter = { $lt: today };
    if (minDueDate) dateFilter.$gt = new Date(minDueDate);
    if (maxDueDate) dateFilter.$lt = new Date(maxDueDate);

    const filter = { status: 'issued', dueDate: dateFilter };
    if (userId && isValidId(userId)) filter.user = userId;
    if (bookId && isValidId(bookId)) filter.book = bookId;

    // Get list + total + total fines for this filter
    const [data, total, agg] = await Promise.all([
      Issue.find(filter)
        .sort({ dueDate: 1 })
        .skip(skip)
        .limit(lim)
        .populate('user', userProjection)
        .populate('book', bookProjection)
        .lean(),
      Issue.countDocuments(filter),
      Issue.aggregate([
        { $match: filter },
        { $group: { _id: null, totalFines: { $sum: '$fine' } } }
      ])
    ]);

    const totalFines = agg && agg[0] ? agg[0].totalFines : 0;

    return res.json({
      meta: { total, page: pageNum, limit: lim, pages: Math.ceil(total / lim), totalFines },
      data
    });
  } catch (err) {
    console.error('overdue report error:', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
