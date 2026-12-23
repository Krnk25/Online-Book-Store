const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Book = require('../models/Book');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET /api/books?search=&category=
router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    const adminId = req.header('x-admin-id');
    const query = {};

    if (adminId) {
      if (!isValidId(adminId)) {
        return res.status(400).json({ message: 'Invalid x-admin-id header.' });
      }
      query.adminId = adminId;
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
      ];
    }

    const books = await Book.find(query).sort({ createdAt: -1 });
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch books', error: err.message });
  }
});

// POST /api/books (requires valid x-admin-id)
router.post('/', async (req, res) => {
  try {
    const adminId = req.header('x-admin-id') || req.body.adminId;
    if (!adminId || !isValidId(adminId)) {
      return res
        .status(401)
        .json({ message: 'Valid admin authentication required to add books.' });
    }

    const { _id, adminId: _bodyAdminId, ...safeBody } = req.body;
    const newBook = new Book({ ...safeBody, adminId });
    const savedBook = await newBook.save();
    res.status(201).json(savedBook);
  } catch (err) {
    res.status(400).json({ message: 'Invalid book data', error: err.message });
  }
});

// PUT /api/books/:id (only owner admin can update)
router.put('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid book ID.' });
    }

    const adminId = req.header('x-admin-id');
    if (!adminId || !isValidId(adminId)) {
      return res
        .status(401)
        .json({ message: 'Admin authentication required to update books.' });
    }

    const { _id, adminId: _bodyAdminId, ...safeUpdate } = req.body;
    const updated = await Book.findOneAndUpdate(
      { _id: req.params.id, adminId },
      safeUpdate,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res
        .status(404)
        .json({ message: 'Book not found or not owned by this admin.' });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update book', error: err.message });
  }
});

// DELETE /api/books/:id (only owner admin can delete)
router.delete('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid book ID.' });
    }

    const adminId = req.header('x-admin-id');
    if (!adminId || !isValidId(adminId)) {
      return res
        .status(401)
        .json({ message: 'Admin authentication required to delete books.' });
    }

    const deleted = await Book.findOneAndDelete({ _id: req.params.id, adminId });
    if (!deleted) {
      return res
        .status(404)
        .json({ message: 'Book not found or not owned by this admin.' });
    }
    res.json({ message: 'Book deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete book', error: err.message });
  }
});

module.exports = router;