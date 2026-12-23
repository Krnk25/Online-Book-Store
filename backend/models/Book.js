const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Fiction', 'Education', 'Technology', 'Business'],
    },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, required: true },
    coverImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=500&q=80',
    },
    isbn: { type: String, default: '978-0-00-000000-0' },
    pages: { type: Number, default: 250 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', bookSchema);