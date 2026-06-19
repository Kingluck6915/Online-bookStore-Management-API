const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const bookRoutes = require('./routes/books');

const app = express();

// ── Middleware ──────────────────────────────────────────

// JSON parse karne ke liye
app.use(express.json());

// Request logger middleware (har request log hogi)
app.use((req, res, next) => {
  const now = new Date().toLocaleString();
  console.log(`[${now}] ${req.method} ${req.url}`);
  next(); // agle middleware ya route pe bhejo
});

// ── Routes ──────────────────────────────────────────────
app.use('/api/books', bookRoutes);

// ── Global Error Handler (invalid routes) ───────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ── MongoDB Connection ───────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
  });