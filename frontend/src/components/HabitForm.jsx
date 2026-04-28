// src/components/HabitForm.jsx
// Modal form for creating or editing a habit.
// Props:
//   onClose()          — close the modal
//   editHabit (opt.)   — if provided, pre-fills form for editing

import { useState, useEffect } from 'react';
import { useHabits } from '../context/HabitContext';

const CATEGORIES = ['Health', 'Fitness', 'Learning', 'Mindfulness', 'Productivity', 'Other'];

const HabitForm = ({ onClose, editHabit }) => {
  const { createHabit, updateHabit } = useHabits();

  const [form, setForm] = useState({
    title:        editHabit?.title        || '',
    description:  editHabit?.description  || '',
    category:     editHabit?.category     || 'Other',
    reminderTime: editHabit?.reminderTime || '',
  });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Title is required'); return; }
    setLoading(true);
    setError('');

    const result = editHabit
      ? await updateHabit(editHabit._id, form)
      : await createHabit(form);

    setLoading(false);
    if (result.success) {
      onClose();
    } else {
      setError(result.error || 'Something went wrong');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editHabit ? 'Edit Habit' : '✨ New Habit'}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="habit-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="title">Habit Title *</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g., Read for 30 minutes"
              value={form.title}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              rows={3}
              placeholder="What does this habit involve?"
              value={form.description}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="form-input"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reminderTime">⏰ Reminder Time <span className="label-optional">(optional)</span></label>
            <input
              id="reminderTime"
              name="reminderTime"
              type="time"
              value={form.reminderTime}
              onChange={handleChange}
              className="form-input"
            />
            {form.reminderTime && (
              <span className="reminder-preview">Reminder set for {form.reminderTime}</span>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : editHabit ? 'Update Habit' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HabitForm;
