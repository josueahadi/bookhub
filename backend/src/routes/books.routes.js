const express = require('express');
const { body } = require('express-validator');
const {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} = require('../controllers/books.controller');
const { getInsights } = require('../controllers/insights.controller');
const verifyToken = require('../middleware/auth.middleware');
const requireAdmin = require('../middleware/admin.middleware');

const router = express.Router();

// Public routes
router.get('/', getAllBooks);

// Admin-only insights
router.get('/insights', verifyToken, requireAdmin, getInsights);

// Public book detail (increments readCount)
router.get('/:id', getBookById);

// Admin-only CRUD
router.post(
  '/',
  verifyToken,
  requireAdmin,
  [
    body('title').trim().notEmpty().withMessage('Title is required.'),
    body('author').trim().notEmpty().withMessage('Author is required.'),
    body('genre').isArray({ min: 1 }).withMessage('At least one genre is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
    body('publishedDate').notEmpty().withMessage('Published date is required.'),
  ],
  createBook
);

router.put('/:id', verifyToken, requireAdmin, updateBook);
router.delete('/:id', verifyToken, requireAdmin, deleteBook);

module.exports = router;
