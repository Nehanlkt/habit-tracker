// server.js — Entry point for Habit Tracker Backend
// Loads environment variables, connects to MongoDB, and starts the Express server

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
// Allow cross-origin requests from the React frontend (port 5173 by default)
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));

// Parse incoming JSON request bodies
app.use(express.json());

// ─── Routes ──────────────────────────────────────────────────────────────────
const authRoutes    = require('./routes/authRoutes');
const habitRoutes   = require('./routes/habitRoutes');
const logRoutes     = require('./routes/logRoutes');

app.use('/api/auth',   authRoutes);    // POST /api/auth/register  POST /api/auth/login
app.use('/api/habits', habitRoutes);   // CRUD habits
app.use('/api/logs',   logRoutes);     // Mark complete, get logs

// Health-check endpoint
app.get('/', (req, res) => res.json({ message: 'Habit Tracker API is running ✅' }));

// ─── MongoDB Connection ───────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });
