const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// GET /api/books - Sab books lao (with search & pagination)
router.get('/', async (req, res) => {
  try {
    const { author, genre, page = 1, limit = 10 } = req.query;
    
    // Search filter banana
    let filter = {};
    if (author) filter.author = { $regex: author, $options: 'i' };
    if (genre)  filter.genre  = { $regex: genre,  $options: 'i' };

    const skip = (page - 1) * limit;

    const books = await Book.find(filter).skip(skip).limit(Number(limit));
    const total = await Book.countDocuments(filter);

    res.status(200).json({
      total,
      page: Number(page),
      books
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/books/:id - Ek book lao ID se
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.status(200).json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/books - Nai book add karo
router.post('/', async (req, res) => {
  try {
    const { title, author, price } = req.body;

    // Required fields check
    if (!title || !author || !price) {
      return res.status(400).json({ error: 'title, author, and price are required' });
    }

    const book = new Book(req.body);
    await book.save();
    res.status(201).json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/books/:id - Book update karo
router.put('/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.status(200).json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/books/:id - Book delete karo
router.delete('/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.status(200).json({ message: 'Book deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;