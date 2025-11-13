const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Import Models
const User = require('./models/User');
const Book = require('./models/Books');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log("MongoDB is connected Successfully!");
        
        // Create static admin account if it doesn't exist
        try {
            const adminExists = await User.findOne({ email: 'admin@library.com' });
            
            if (!adminExists) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash('admin123', salt);
                
                const admin = new User({
                    name: 'Admin',
                    email: 'admin@library.com',
                    password: hashedPassword,
                    role: 'admin'
                });
                
                await admin.save();
                console.log("✅ Static admin account created!");
                console.log("📧 Email: admin@library.com");
                console.log("🔑 Password: admin123");
            } else {
                console.log("✅ Admin account already exists");
            }
        } catch (err) {
            console.error("Error creating admin account:", err);
        }
    })
    .catch(err => console.error("MongoDB connection failed", err));

// Sample Route
app.get('/', (req, res) => res.send('Library API is running...'));

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));