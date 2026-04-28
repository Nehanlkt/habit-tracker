// src/components/Navbar.jsx
// Top navigation bar shown on all protected pages.
// Shows user name and a logout button.

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">🔥</span>
        <Link to="/dashboard" className="brand-name">HabitFlow</Link>
      </div>

      <div className="navbar-right">
        {user && (
          <>
            <span className="user-greeting">👋 {user.name}</span>
            <button className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
