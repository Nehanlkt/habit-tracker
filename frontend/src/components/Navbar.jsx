// src/components/Navbar.jsx
// Top navigation bar shown on all protected pages.
// Includes: logo, user level badge, dark/light mode toggle, logout.

import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useHabits } from '../context/HabitContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { stats } = useHabits();
  const navigate  = useNavigate();

  // ── Dark mode ──────────────────────────────────────────────────────────────
  const [isDark, setIsDark] = useState(() => {
    // Read from localStorage on first render; default to dark
    return localStorage.getItem('habitTheme') !== 'light';
  });

  useEffect(() => {
    // Apply theme to <html> element so CSS [data-theme="light"] selectors work
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('habitTheme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const level = stats?.gamification?.currentLevel;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">🔥</span>
        <Link to="/dashboard" className="brand-name">HabitFlow</Link>
      </div>

      <div className="navbar-right">
        {/* Level chip */}
        {level && (
          <span className="level-chip" title="Your current level">
            {level.emoji} {level.name}
          </span>
        )}

        {user && (
          <span className="user-greeting">👋 {user.name}</span>
        )}

        {/* Dark / Light mode toggle */}
        <button
          className="theme-toggle"
          onClick={() => setIsDark((d) => !d)}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
        >
          {isDark ? '☀️' : '🌙'}
        </button>

        {user && (
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

