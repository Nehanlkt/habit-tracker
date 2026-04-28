// models/Habit.js
// Each Habit belongs to a User (via userId).
// Supports CRUD and filtering by category / status.

const mongoose = require('mongoose');

const HabitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Habit title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      // e.g. Health, Fitness, Learning, Mindfulness, Productivity, Other
      default: 'Other',
      trim: true,
    },
    // Optional reminder time stored as "HH:MM" string (e.g. "18:00")
    reminderTime: {
      type: String,
      default: '',
      trim: true,
    },
    // Computed on each request — not stored, calculated from HabitLogs
    // streak: Number  ← derived field, returned by controller
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Habit', HabitSchema);
