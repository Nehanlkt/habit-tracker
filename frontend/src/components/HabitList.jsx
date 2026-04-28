// src/components/HabitList.jsx
// Renders the filtered list of habit cards.
// Each card shows streak, category, complete toggle, edit, delete.

import { useState } from 'react';
import { useHabits } from '../context/HabitContext';
import HabitForm from './HabitForm';

const categoryColors = {
  Health:        '#10b981',
  Fitness:       '#f59e0b',
  Learning:      '#6366f1',
  Mindfulness:   '#ec4899',
  Productivity:  '#3b82f6',
  Other:         '#8b5cf6',
};

const categoryEmoji = {
  Health:       '💚',
  Fitness:      '💪',
  Learning:     '📚',
  Mindfulness:  '🧘',
  Productivity: '⚡',
  Other:        '✨',
};

const HabitList = ({ habits }) => {
  const { toggleHabit, deleteHabit } = useHabits();
  const [editingHabit, setEditingHabit] = useState(null);

  if (!habits.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🌱</div>
        <h3>No habits found</h3>
        <p>Create your first habit to start building streaks!</p>
      </div>
    );
  }

  return (
    <>
      <div className="habit-grid">
        {habits.map((habit) => (
          <div
            key={habit._id}
            className={`habit-card ${habit.completedToday ? 'completed' : ''}`}
          >
            {/* Category badge */}
            <div
              className="category-badge"
              style={{ backgroundColor: categoryColors[habit.category] || '#8b5cf6' }}
            >
              {categoryEmoji[habit.category] || '✨'} {habit.category}
            </div>

            {/* Habit info */}
            <div className="habit-info">
              <h3 className="habit-title">{habit.title}</h3>
              {habit.description && (
                <p className="habit-description">{habit.description}</p>
              )}
            </div>

            {/* Streak + Reminder row */}
            <div className="card-meta-row">
              <div className="streak-badge">
                🔥 {habit.streak} day{habit.streak !== 1 ? 's' : ''} streak
              </div>
              {habit.reminderTime && (
                <div className="card-reminder-badge">
                  ⏰ {habit.reminderTime}
                </div>
              )}
            </div>

            {/* Points earned chip */}
            <div className="card-points">
              ⭐ +10 pts per completion
            </div>

            {/* Actions */}
            <div className="habit-actions">
              <button
                className={`btn-toggle ${habit.completedToday ? 'done' : ''}`}
                onClick={() => toggleHabit(habit._id)}
                title={habit.completedToday ? 'Mark incomplete' : 'Mark complete'}
              >
                {habit.completedToday ? '✅ Done!' : '⭕ Mark Done'}
              </button>

              <div className="icon-actions">
                <button
                  className="icon-btn edit"
                  onClick={() => setEditingHabit(habit)}
                  title="Edit"
                >
                  ✏️
                </button>
                <button
                  className="icon-btn delete"
                  onClick={() => {
                    if (window.confirm(`Delete "${habit.title}"?`)) deleteHabit(habit._id);
                  }}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit modal */}
      {editingHabit && (
        <HabitForm
          editHabit={editingHabit}
          onClose={() => setEditingHabit(null)}
        />
      )}
    </>
  );
};

export default HabitList;
