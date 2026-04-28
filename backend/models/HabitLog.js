// models/HabitLog.js
// Each document records ONE completed day for ONE habit.
// Uniqueness is enforced via compound index (habitId + completedDate).

const mongoose = require('mongoose');

const HabitLogSchema = new mongoose.Schema(
  {
    habitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Habit',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Store only the date portion (YYYY-MM-DD) as a string
    // so we can easily query "completed today"
    completedDate: {
      type: String,   // "2024-06-15"
      required: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate log entries for the same habit on the same day
HabitLogSchema.index({ habitId: 1, completedDate: 1 }, { unique: true });

module.exports = mongoose.model('HabitLog', HabitLogSchema);
