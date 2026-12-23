const express = require('express');
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Book = require('../models/Book');
const Enquiry = require('../models/Enquiry');

const router = express.Router();

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// POST /api/enquiries — Enquiry hamesha book ke owner (adminId) ko jayegi
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, bookTitle, bookId, message, adminId } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !message?.trim()
    ) {
      return res.status(400).json({
        message: 'Name, email, phone, and message are required.',
      });
    }

    let bookDoc = null;

    // 1. Pehle book dhoondo (bookId se, warna bookTitle se)
    if (bookId && mongoose.Types.ObjectId.isValid(bookId)) {
      bookDoc = await Book.findById(bookId).select('adminId title');
    } else if (bookTitle?.trim()) {
      bookDoc = await Book.findOne({
        title: new RegExp(`^${escapeRegex(bookTitle.trim())}$`, 'i'),
      }).select('adminId title');
    }

    // 2. Priority: Book ka owner -> body ka adminId -> fallback admin
    let resolvedAdminId = bookDoc?.adminId || null;

    if (!resolvedAdminId && adminId && mongoose.Types.ObjectId.isValid(adminId)) {
      resolvedAdminId = adminId;
    }

    if (resolvedAdminId) {
      const exists = await Admin.exists({ _id: resolvedAdminId });
      if (!exists) resolvedAdminId = null;
    }

    if (!resolvedAdminId) {
      const fallbackAdmin = await Admin.findOne().select('_id');
      if (fallbackAdmin) resolvedAdminId = fallbackAdmin._id;
    }

    const enquiry = await Enquiry.create({
      adminId: resolvedAdminId,
      bookId:
        bookDoc?._id ||
        (bookId && mongoose.Types.ObjectId.isValid(bookId) ? bookId : null),
      bookTitle: bookDoc?.title || bookTitle?.trim() || '',
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      message: message.trim(),
    });

    return res.status(201).json({
      message: 'Enquiry submitted successfully.',
      enquiry,
    });
  } catch (err) {
    console.error('ENQUIRY POST ERROR:', err);
    return res.status(500).json({
      message: 'Failed to submit enquiry',
      error: err.message,
    });
  }
});

// GET /api/enquiries — Sirf us admin ki enquiries jo logged-in hai
router.get('/', async (req, res) => {
  try {
    const adminId =
      req.query.adminId ||
      req.headers['x-admin-id'] ||
      req.user?.id ||
      req.user?._id;

    if (!adminId || !mongoose.Types.ObjectId.isValid(adminId)) {
      return res.status(400).json({ message: 'Valid adminId is required.' });
    }

    const enquiries = await Enquiry.find({ adminId }).sort({ createdAt: -1 });
    return res.json(enquiries);
  } catch (err) {
    console.error('ENQUIRY GET ERROR:', err);
    return res.status(500).json({
      message: 'Failed to fetch enquiries',
      error: err.message,
    });
  }
});

// DELETE /api/enquiries/:id — Optional cleanup
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid enquiry ID.' });
    }

    const deleted = await Enquiry.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Enquiry not found.' });
    }

    return res.json({ message: 'Enquiry deleted.' });
  } catch (err) {
    console.error('ENQUIRY DELETE ERROR:', err);
    return res.status(500).json({
      message: 'Failed to delete enquiry',
      error: err.message,
    });
  }
});

module.exports = router;