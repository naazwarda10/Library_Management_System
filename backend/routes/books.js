// backend/routes/books.js
const express = require('express');
const mongoose = require('mongoose');
const Book = require('../models/Book');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// simple validator for ObjectId
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Create book (admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, author, publishedYear, isbn, genre } = req.body;
    if (!title) return res.status(400).json({ msg: 'Title is required' });

    const book = await Book.create({ title, author, publishedYear, isbn, genre });
    return res.status(201).json(book);
  } catch (err) {
    console.error('Create book error:', err);
    if (err.name === 'ValidationError') return res.status(400).json({ msg: err.message });
    return res.status(500).json({ msg: 'Server error' });
  }
});

// Update book (admin)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ msg: 'Invalid book id' });

    const updated = await Book.findByIdAndUpdate(id, req.body, { new: true, runValidators: true }).lean();
    if (!updated) return res.status(404).json({ msg: 'Book not found' });
    return res.json(updated);
  } catch (err) {
    console.error('Update book error:', err);
    if (err.name === 'ValidationError') return res.status(400).json({ msg: err.message });
    return res.status(500).json({ msg: 'Server error' });
  }
});

// Delete book (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ msg: 'Invalid book id' });

    const deleted = await Book.findByIdAndDelete(id).lean();
    if (!deleted) return res.status(404).json({ msg: 'Book not found' });
    return res.json({ msg: 'Book deleted' });
  } catch (err) {
    console.error('Delete book error:', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

// Get list / search
router.get('/', protect, async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    let lim = Math.max(1, parseInt(limit, 10) || 20);
    const MAX_LIMIT = 100;
    if (lim > MAX_LIMIT) lim = MAX_LIMIT;

    const filter = {};
    if (q) {
      const rx = new RegExp(q, 'i');
      filter.$or = [{ title: rx }, { author: rx }, { isbn: rx }, { genre: rx }];
    }

    const skip = (pageNum - 1) * lim;
    const [books, total] = await Promise.all([
      Book.find(filter).skip(skip).limit(lim).lean(),
      Book.countDocuments(filter)
    ]);

    return res.json({
      meta: { total, page: pageNum, limit: lim, pages: Math.ceil(total / lim) },
      data: books
    });
  } catch (err) {
    console.error('List books error:', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

// Get one
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ msg: 'Invalid book id' });

    const book = await Book.findById(id).lean();
    if (!book) return res.status(404).json({ msg: 'Book not found' });
    return res.json(book);
  } catch (err) {
    console.error('Get book error:', err);
    return res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
