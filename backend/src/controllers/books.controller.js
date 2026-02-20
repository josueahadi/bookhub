const Book = require('../models/Book');

const getAllBooks = async (req, res) => {
  const {
    page = 1,
    limit = 12,
    search,
    genre,
    author,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    startDate,
    endDate,
    minRating,
    maxRating,
  } = req.query;

  const query = {};

  // Full-text search on title, author, description
  if (search) {
    query.$text = { $search: search };
  }

  // Genre filter (comma-separated: ?genre=Fiction,Drama)
  if (genre) {
    const genres = genre.split(',').map((g) => g.trim());
    query.genre = { $in: genres };
  }

  // Author filter (case-insensitive partial match)
  if (author) {
    query.author = { $regex: author, $options: 'i' };
  }

  // Date range filter
  if (startDate || endDate) {
    query.publishedDate = {};
    if (startDate) query.publishedDate.$gte = new Date(startDate);
    if (endDate) query.publishedDate.$lte = new Date(endDate);
  }

  // Rating range filter
  if (minRating || maxRating) {
    query.rating = {};
    if (minRating) query.rating.$gte = Number(minRating);
    if (maxRating) query.rating.$lte = Number(maxRating);
  }

  // Whitelist allowed sort fields to prevent NoSQL injection via arbitrary field names
  const allowedSortFields = ['publishedDate', 'rating', 'readCount', 'createdAt', 'title'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  // MongoDB sort direction: 1 = ascending, -1 = descending
  const sortDir = sortOrder === 'asc' ? 1 : -1;

  // Clamp page to minimum 1; clamp limit between 1 and 50 to prevent abuse
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [books, total] = await Promise.all([
    Book.find(query)
      .sort({ [sortField]: sortDir })
      .skip(skip)
      .limit(limitNum),
    Book.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: books,
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
};

const getBookById = async (req, res) => {
  const book = await Book.findByIdAndUpdate(
    req.params.id,
    { $inc: { readCount: 1 } },
    { returnDocument: 'after' }
  );

  if (!book) {
    return res.status(404).json({ success: false, message: 'Book not found.' });
  }

  res.json({ success: true, data: book });
};

const createBook = async (req, res) => {
  const book = await Book.create(req.body);
  res.status(201).json({ success: true, message: 'Book created successfully.', data: book });
};

const updateBook = async (req, res) => {
  const book = await Book.findByIdAndUpdate(
    req.params.id,
    { ...req.body, updatedAt: Date.now() },
    { returnDocument: 'after', runValidators: true }
  );

  if (!book) {
    return res.status(404).json({ success: false, message: 'Book not found.' });
  }

  res.json({ success: true, message: 'Book updated successfully.', data: book });
};

const deleteBook = async (req, res) => {
  const book = await Book.findByIdAndDelete(req.params.id);

  if (!book) {
    return res.status(404).json({ success: false, message: 'Book not found.' });
  }

  res.json({ success: true, message: 'Book deleted successfully.' });
};

module.exports = { getAllBooks, getBookById, createBook, updateBook, deleteBook };
