const Book = require('../models/Book');

const getInsights = async (req, res) => {
  const [totalReadsResult, top5, bottom5, recentlyAdded, readCountPerBook] = await Promise.all([
    // Total reads across all books
    Book.aggregate([{ $group: { _id: null, total: { $sum: '$readCount' } } }]),

    // Top 5 most-read books
    Book.find().sort({ readCount: -1 }).limit(5).select('title author coverImage readCount'),

    // Bottom 5 least-read books (excluding unread books with 0 reads)
    Book.find({ readCount: { $gt: 0 } })
      .sort({ readCount: 1 })
      .limit(5)
      .select('title author coverImage readCount'),

    // 5 most recently added books
    Book.find().sort({ createdAt: -1 }).limit(5).select('title author coverImage createdAt'),

    // Read count per book
    Book.find().select('title readCount').sort({ readCount: -1 }),
  ]);

  res.json({
    success: true,
    data: {
      totalReads: totalReadsResult[0]?.total ?? 0,
      top5MostRead: top5,
      bottom5LeastRead: bottom5,
      recentlyAdded,
      readCountPerBook: readCountPerBook.map((b) => ({
        bookId: b._id,
        title: b.title,
        readCount: b.readCount,
      })),
    },
  });
};

module.exports = { getInsights };
