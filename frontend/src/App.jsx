// src/App.jsx
// Root component: wraps the app in context providers and defines routes.

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider }    from './context/AuthContext';
import { HabitProvider }   from './context/HabitContext';
import ProtectedRoute      from './components/ProtectedRoute';
import Login               from './pages/Login';
import Register            from './pages/Register';
import Dashboard           from './pages/Dashboard';

function App() {
  return (
    <AuthProvider>
      <HabitProvider>
        <Router>
          <Routes>
            {/* Public routes */}
            <Route path="/login"    element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Default redirect */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </HabitProvider>
    </AuthProvider>
  );
}

export default App;
