// src/components/ProtectedRoute.jsx
// Wraps any route that requires authentication.
// If no token in context → redirect to /login.

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
