const express = require('express');
const router = express.Router();
const Book = require('../models/Books');
const { verifyToken, isAdmin } = require('../auth/authMiddleware');


router.post('/add', verifyToken, isAdmin, async (req, res) => {
    try {
        const { title, author, isbn, year } = req.body;

        // Check if book with same ISBN already exists
        const existingBook = await Book.findOne({ isbn });
        if (existingBook) {
            return res.status(400).json({ message: "Book with this ISBN already exists" });
        }

        const newBook = new Book({
            title,
            author,
            isbn,
            year
        });

        await newBook.save();

        res.status(201).json({
            message: "Book added successfully!",
            book: newBook
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET - Get all books (All authenticated users)
router.get('/all', verifyToken, async (req, res) => {
    try {
        const books = await Book.find();
        res.json(books);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;