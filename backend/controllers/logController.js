// controllers/logController.js
// Handles marking habits as complete/incomplete for a given day,
// fetching logs for weekly chart data, and dashboard stats.

const HabitLog = require('../models/HabitLog');
const Habit    = require('../models/Habit');

// ─── Helper: today's date as "YYYY-MM-DD" ────────────────────────────────────
const todayStr = () => new Date().toISOString().split('T')[0];

// ─── POST /api/logs/toggle/:habitId ──────────────────────────────────────────
// Toggle: if already logged today → delete (unmark), else → create (mark complete)
const toggleLog = async (req, res) => {
  try {
    const { habitId } = req.params;

    // Verify habit belongs to user
    const habit = await Habit.findOne({ _id: habitId, userId: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const date = todayStr();
    const existing = await HabitLog.findOne({ habitId, completedDate: date });

    if (existing) {
      await existing.deleteOne();
      return res.json({ completedToday: false, message: 'Habit unmarked for today' });
    }

    await HabitLog.create({ habitId, userId: req.user._id, completedDate: date });
    res.status(201).json({ completedToday: true, message: 'Habit marked complete!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── GET /api/logs/weekly ─────────────────────────────────────────────────────
// Returns completion counts for the last 7 days (for the weekly chart)
const getWeeklyLogs = async (req, res) => {
  try {
    // Build an array of the last 7 date strings
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }

    // Fetch all logs for this user in the last 7 days
    const logs = await HabitLog.find({
      userId: req.user._id,
      completedDate: { $in: dates },
    });

    // Count completions per day
    const countsByDate = {};
    dates.forEach((d) => (countsByDate[d] = 0));
    logs.forEach((log) => {
      if (countsByDate[log.completedDate] !== undefined) {
        countsByDate[log.completedDate]++;
      }
    });

    // Format for Recharts: [{ date: "Mon", count: 3 }, ...]
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = dates.map((d) => ({
      date: dayNames[new Date(d + 'T00:00:00').getDay()],
      fullDate: d,
      count: countsByDate[d],
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── GET /api/logs/dashboard ──────────────────────────────────────────────────
// Returns quick stats + gamification data for the Dashboard
const getDashboardStats = async (req, res) => {
  try {
    const today = todayStr();

    // Total active habits
    const totalHabits = await Habit.countDocuments({ userId: req.user._id, isActive: true });

    // Habits completed today
    const completedToday = await HabitLog.countDocuments({
      userId: req.user._id,
      completedDate: today,
    });

    // Progress percentage (avoid division by zero)
    const progressPercent = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;

    // ── Gamification ─────────────────────────────────────────────────────────
    // Points: every habit completion = 10 points
    const totalLogs = await HabitLog.countDocuments({ userId: req.user._id });
    const points    = totalLogs * 10;

    // Level system
    const LEVELS = [
      { name: 'Beginner',  emoji: '🌱', min: 0,    max: 99   },
      { name: 'Explorer',  emoji: '🚀', min: 100,  max: 249  },
      { name: 'Warrior',   emoji: '⚔️', min: 250,  max: 499  },
      { name: 'Champion',  emoji: '🏆', min: 500,  max: 999  },
      { name: 'Legend',    emoji: '👑', min: 1000, max: Infinity },
    ];
    const currentLevel = LEVELS.find((l) => points >= l.min && points <= l.max) || LEVELS[0];
    const nextLevel    = LEVELS[LEVELS.indexOf(currentLevel) + 1] || null;
    const pointsToNext = nextLevel ? nextLevel.min - points : 0;

    // Badge system — check achievements dynamically
    const habits = await Habit.find({ userId: req.user._id, isActive: true });
    const badges = [];

    // Badge 1: First Step — created at least 1 habit
    if (totalHabits >= 1) badges.push({ id: 'first_step', name: 'First Step', emoji: '🎯', desc: 'Created your first habit' });

    // Badge 2: On Fire — completed at least 1 habit ever
    if (totalLogs >= 1) badges.push({ id: 'on_fire', name: 'On Fire', emoji: '🔥', desc: 'Completed a habit!' });

    // Badge 3: Consistent — 10+ total completions
    if (totalLogs >= 10) badges.push({ id: 'consistent', name: 'Consistent', emoji: '💎', desc: '10+ total completions' });

    // Badge 4: Centurion — 100+ points
    if (points >= 100) badges.push({ id: 'centurion', name: 'Centurion', emoji: '💯', desc: '100+ points earned' });

    // Badge 5: Power User — 5+ active habits
    if (totalHabits >= 5) badges.push({ id: 'power_user', name: 'Power User', emoji: '⚡', desc: '5+ habits created' });

    res.json({
      totalHabits, completedToday, progressPercent,
      gamification: { points, currentLevel, nextLevel, pointsToNext, badges },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { toggleLog, getWeeklyLogs, getDashboardStats };
