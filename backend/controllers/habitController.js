// controllers/habitController.js
// Full CRUD for Habits.
// Every operation is scoped to the logged-in user via req.user._id.

const Habit    = require('../models/Habit');
const HabitLog = require('../models/HabitLog');

// ─── Helper: calculate streak from sorted log dates ──────────────────────────
// Streak = how many consecutive days (ending today or yesterday) the habit was done.
const calculateStreak = (sortedDates) => {
  if (!sortedDates.length) return 0;

  // Work backwards from today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  let checkDate = new Date(today);

  // Convert array of "YYYY-MM-DD" strings to a Set for O(1) lookup
  const dateSet = new Set(sortedDates);

  while (true) {
    const dateStr = checkDate.toISOString().split('T')[0];
    if (dateSet.has(dateStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1); // go back one day
    } else {
      break; // chain broken
    }
  }

  return streak;
};

// ─── GET /api/habits ──────────────────────────────────────────────────────────
// Returns all habits for the current user, with streak and today's status
const getHabits = async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.user._id, isActive: true }).sort({ createdAt: -1 });

    const today = new Date().toISOString().split('T')[0];

    // For each habit, attach streak and completedToday
    const habitsWithMeta = await Promise.all(
      habits.map(async (habit) => {
        const logs = await HabitLog.find({ habitId: habit._id }).sort({ completedDate: 1 });
        const dates = logs.map((l) => l.completedDate);
        const streak = calculateStreak(dates);
        const completedToday = dates.includes(today);

        return { ...habit.toObject(), streak, completedToday };
      })
    );

    res.json(habitsWithMeta);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── POST /api/habits ─────────────────────────────────────────────────────────
const createHabit = async (req, res) => {
  try {
    const { title, description, category, reminderTime } = req.body;

    if (!title) return res.status(400).json({ message: 'Title is required' });

    const habit = await Habit.create({
      userId: req.user._id,
      title,
      description,
      category: category || 'Other',
      reminderTime: reminderTime || '',
    });

    res.status(201).json({ ...habit.toObject(), streak: 0, completedToday: false });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── PUT /api/habits/:id ──────────────────────────────────────────────────────
const updateHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const { title, description, category, reminderTime } = req.body;
    if (title)                      habit.title        = title;
    if (description !== undefined)  habit.description  = description;
    if (category)                   habit.category     = category;
    if (reminderTime !== undefined) habit.reminderTime = reminderTime;

    await habit.save();
    res.json(habit);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── DELETE /api/habits/:id ───────────────────────────────────────────────────
const deleteHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    // Soft-delete: mark isActive = false (keeps historical log data)
    habit.isActive = false;
    await habit.save();

    // Also remove all logs so dashboard stats stay clean
    await HabitLog.deleteMany({ habitId: habit._id });

    res.json({ message: 'Habit deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getHabits, createHabit, updateHabit, deleteHabit };
