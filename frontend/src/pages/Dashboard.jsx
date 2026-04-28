// src/pages/Dashboard.jsx
// Main protected page — shows stats, weekly chart, gamification, reminders, and habit list.

import { useEffect, useState, useMemo } from 'react';
import { useHabits } from '../context/HabitContext';
import Navbar             from '../components/Navbar';
import HabitList          from '../components/HabitList';
import HabitForm          from '../components/HabitForm';
import Filters            from '../components/Filters';
import WeeklyChart        from '../components/WeeklyChart';
import GamificationPanel  from '../components/GamificationPanel';
import RemindersPanel     from '../components/RemindersPanel';

const Dashboard = () => {
  const { habits, stats, loading, fetchHabits, fetchStats, fetchWeekly } = useHabits();
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters]   = useState({ search: '', status: 'all', category: 'All' });

  // Fetch data on mount
  useEffect(() => {
    fetchHabits();
    fetchStats();
    fetchWeekly();
  }, []);

  // Client-side filtering
  const filteredHabits = useMemo(() => {
    return habits.filter((h) => {
      const matchSearch   = h.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                            h.description?.toLowerCase().includes(filters.search.toLowerCase());
      const matchStatus   = filters.status === 'all'
        ? true
        : filters.status === 'completed' ? h.completedToday : !h.completedToday;
      const matchCategory = filters.category === 'All' || h.category === filters.category;
      return matchSearch && matchStatus && matchCategory;
    });
  }, [habits, filters]);

  return (
    <div className="dashboard-page">
      <Navbar />

      <main className="dashboard-main">
        {/* ── Stats Cards (now 4 cards) ────────────────────────────────── */}
        <section className="stats-grid">
          <div className="stat-card purple">
            <div className="stat-icon">📋</div>
            <div className="stat-info">
              <span className="stat-value">{stats.totalHabits}</span>
              <span className="stat-label">Total Habits</span>
            </div>
          </div>

          <div className="stat-card green">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <span className="stat-value">{stats.completedToday}</span>
              <span className="stat-label">Completed Today</span>
            </div>
          </div>

          <div className="stat-card blue">
            <div className="stat-icon">📈</div>
            <div className="stat-info">
              <span className="stat-value">{stats.progressPercent}%</span>
              <span className="stat-label">Today's Progress</span>
            </div>
            <div className="progress-bar-container">
              <div className="progress-bar" style={{ width: `${stats.progressPercent}%` }} />
            </div>
          </div>

          {/* Points stat card */}
          <div className="stat-card gold">
            <div className="stat-icon">⭐</div>
            <div className="stat-info">
              <span className="stat-value">{stats?.gamification?.points ?? 0}</span>
              <span className="stat-label">Total Points</span>
            </div>
          </div>
        </section>

        {/* ── Middle Row: Chart  +  Gamification / Reminders sidebar ─────── */}
        <div className="middle-row">
          <WeeklyChart />
          <div className="side-panels">
            <GamificationPanel />
            <RemindersPanel />
          </div>
        </div>

        {/* ── Habits Header ────────────────────────────────────────────── */}
        <div className="habits-header">
          <h2 className="section-title">My Habits</h2>
          <button className="btn-add" onClick={() => setShowForm(true)}>
            + Add Habit
          </button>
        </div>

        {/* ── Filters ──────────────────────────────────────────────────── */}
        <Filters filters={filters} onChange={setFilters} />

        {/* ── Habit List ───────────────────────────────────────────────── */}
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner" />
            <p>Loading habits...</p>
          </div>
        ) : (
          <HabitList habits={filteredHabits} />
        )}
      </main>

      {/* ── New Habit Modal ──────────────────────────────────────────────── */}
      {showForm && <HabitForm onClose={() => setShowForm(false)} />}
    </div>
  );
};

export default Dashboard;
