// backend/routes/issues.js
const express = require('express');
const mongoose = require('mongoose');
const Issue = require('../models/Issue');
const Book = require('../models/Book');
const { protect, adminOnly } = require('../middleware/auth');
const router = express.Router();

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Request issue (user)
 * - tries to decrement book.available atomically
 * - creates Issue document
 * - uses a transaction when possible; falls back to safe atomic operations
 */
router.post('/request', protect, async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const userId = req.user && (req.user.id || req.user._id);
    if (!userId) return res.status(401).json({ msg: 'Unauthorized' });

    const { bookId, days = 14 } = req.body;
    if (!bookId || !isValidId(bookId)) return res.status(400).json({ msg: 'Invalid or missing bookId' });

    // compute dueDate
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + Number(days));

    // Attempt a transaction. Transactions require a replica set. If not available, we'll fallback.
    let issue;
    try {
      session.startTransaction();

      // Atomically decrement available only if available > 0
      const book = await Book.findOneAndUpdate(
        { _id: bookId, available: { $gt: 0 } },
        { $inc: { available: -1 } },
        { new: true, session }
      ).lean();

      if (!book) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ msg: 'No copies available or book not found' });
      }

      // Create issue
      issue = await Issue.create([{
        user: userId,
        book: book._id,
        dueDate,
        status: 'issued',
        issuedAt: new Date()
      }], { session });

      // issue is an array from create(...) when using array form
      issue = issue[0];

      await session.commitTransaction();
      session.endSession();

      // Populate user/book minimally for response
      issue = await Issue.findById(issue._id).populate('book', 'title author isbn').populate('user', 'name email').lean();
      return res.status(201).json(issue);
    } catch (txErr) {
      // If transactions are not supported (standalone server) or tx failed, try fallback
      try { await session.abortTransaction(); } catch (e) {}
      session.endSession();
      console.warn('Transaction failed or not supported — attempting fallback:', txErr && txErr.message);

      // Fallback: atomic decrement (without session), then create issue. If create fails, try to increment back.
      const bookAtomic = await Book.findOneAndUpdate(
        { _id: bookId, available: { $gt: 0 } },
        { $inc: { available: -1 } },
        { new: true }
      ).lean();

      if (!bookAtomic) return res.status(400).json({ msg: 'No copies available or book not found' });

      try {
        issue = await Issue.create({
          user: userId,
          book: bookAtomic._id,
          dueDate,
          status: 'issued',
          issuedAt: new Date()
        });

        issue = await Issue.findById(issue._id).populate('book', 'title author isbn').populate('user', 'name email').lean();
        return res.status(201).json(issue);
      } catch (createErr) {
        // rollback decrement if issue creation fails
        await Book.findByIdAndUpdate(bookAtomic._id, { $inc: { available: 1 } });
        console.error('Issue creation failed, rolled back available:', createErr);
        return res.status(500).json({ msg: 'Failed to create issue' });
      }
    }
  } catch (err) {
    console.error('Request issue error:', err);
    try { session.endSession(); } catch (e) {}
    return res.status(500).json({ msg: 'Server error' });
  }
});

/**
 * Return by issue id (user)
 * - sets returnedAt, status and computes fine
 * - increments book.available atomically
 */
router.post('/return/:id', protect, async (req, res) => {
  try {
    const userId = req.user && (req.user.id || req.user._id);
    if (!userId) return res.status(401).json({ msg: 'Unauthorized' });

    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ msg: 'Invalid issue id' });

    const issue = await Issue.findById(id).populate('book');
    if (!issue) return res.status(404).json({ msg: 'Issue not found' });

    // optional: ensure only the issuing user or admin can return
    if (issue.user.toString() !== String(userId) && !(req.user.role === 'admin')) {
      return res.status(403).json({ msg: 'Not allowed to return this issue' });
    }

    if (issue.returnedAt) return res.status(400).json({ msg: 'Already returned' });

    issue.returnedAt = new Date();
    issue.status = 'returned';

    const now = issue.returnedAt;
    if (now > issue.dueDate) {
      const daysLate = Math.ceil((now - issue.dueDate) / (1000 * 60 * 60 * 24));
      issue.fine = (daysLate * 5) || 0; // currency units
    } else {
      issue.fine = 0;
    }

    await issue.save();

    // increment book.available atomically
    if (issue.book && issue.book._id) {
      await Book.findByIdAndUpdate(issue.book._id, { $inc: { available: 1 } });
    }

    const out = await Issue.findById(issue._id).populate('book', 'title author isbn').populate('user', 'name email').lean();
    return res.json(out);
  } catch (err) {
    console.error('Return issue error:', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

/**
 * Admin: list issues (support filters)
 */
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status, userId, bookId, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (userId && isValidId(userId)) filter.user = userId;
    if (bookId && isValidId(bookId)) filter.book = bookId;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const lim = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * lim;

    const [data, total] = await Promise.all([
      Issue.find(filter).populate('user', 'name email').populate('book', 'title author isbn').sort({ issuedAt: -1 }).skip(skip).limit(lim).lean(),
      Issue.countDocuments(filter)
    ]);

    return res.json({ meta: { total, page: pageNum, limit: lim, pages: Math.ceil(total / lim) }, data });
  } catch (err) {
    console.error('List issues error:', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
