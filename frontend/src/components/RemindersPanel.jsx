// src/components/RemindersPanel.jsx
// Shows habits that have a reminderTime set, sorted by time.
// This is display-only — no browser push notifications required.

import { useHabits } from '../context/HabitContext';

// Convert "HH:MM" 24h to "H:MM AM/PM"
const to12h = (time) => {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour   = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${period}`;
};

const RemindersPanel = () => {
  const { habits } = useHabits();

  // Only show habits with a reminder time set
  const habitsWithReminder = habits
    .filter((h) => h.reminderTime && h.reminderTime.trim() !== '')
    .sort((a, b) => a.reminderTime.localeCompare(b.reminderTime));

  if (!habitsWithReminder.length) {
    return (
      <div className="reminders-panel empty">
        <span className="reminders-icon">⏰</span>
        <p>No reminders set — add a time to any habit!</p>
      </div>
    );
  }

  return (
    <div className="reminders-panel">
      <div className="reminders-header">
        <span>⏰</span>
        <h3>Today's Reminders</h3>
        <span className="reminder-count">{habitsWithReminder.length}</span>
      </div>

      <ul className="reminders-list">
        {habitsWithReminder.map((habit) => (
          <li key={habit._id} className={`reminder-item ${habit.completedToday ? 'done' : ''}`}>
            <div className="reminder-time">{to12h(habit.reminderTime)}</div>
            <div className="reminder-info">
              <span className="reminder-title">{habit.title}</span>
              <span className="reminder-category">{habit.category}</span>
            </div>
            <div className="reminder-status">
              {habit.completedToday ? '✅' : '⭕'}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RemindersPanel;
