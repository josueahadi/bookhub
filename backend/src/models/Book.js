const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
    },
    genre: {
      type: [String],
      required: [true, 'At least one genre is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    coverImage: {
      type: String,
      default: '',
    },
    publishedDate: {
      type: Date,
      required: [true, 'Published date is required'],
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    readCount: {
      type: Number,
      default: 0,
    },
    isbn: {
      type: String,
      default: '',
      trim: true,
    },
    pages: {
      type: Number,
      default: 0,
    },
    language: {
      type: String,
      default: 'English',
    },
  },
  { timestamps: true }
);

// Text index for full-text search on title, author, description
bookSchema.index({ title: 'text', author: 'text', description: 'text' });

module.exports = mongoose.model('Book', bookSchema);
