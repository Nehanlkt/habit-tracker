// src/context/AuthContext.jsx
// Global authentication state using React Context + useReducer.
// Provides: user, token, login(), register(), logout()

import { createContext, useContext, useReducer, useEffect } from 'react';
import API from '../api/axios';

// ─── Initial State ────────────────────────────────────────────────────────────
const initialState = {
  user:    JSON.parse(localStorage.getItem('habitUser')) || null,
  token:   localStorage.getItem('habitToken') || null,
  loading: false,
  error:   null,
};

// ─── Reducer ──────────────────────────────────────────────────────────────────
const authReducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_START':    return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, loading: false, user: action.payload.user, token: action.payload.token, error: null };
    case 'AUTH_FAIL':     return { ...state, loading: false, error: action.payload };
    case 'LOGOUT':        return { ...state, user: null, token: null };
    default:              return state;
  }
};

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Persist to localStorage whenever user/token changes
  useEffect(() => {
    if (state.token) {
      localStorage.setItem('habitToken', state.token);
      localStorage.setItem('habitUser',  JSON.stringify(state.user));
    } else {
      localStorage.removeItem('habitToken');
      localStorage.removeItem('habitUser');
    }
  }, [state.token, state.user]);

  // ── register ──────────────────────────────────────────────────────────────
  const register = async (name, email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await API.post('/auth/register', { name, email, password });
      dispatch({ type: 'AUTH_SUCCESS', payload: { user: data.user, token: data.token } });
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      dispatch({ type: 'AUTH_FAIL', payload: msg });
      return { success: false, error: msg };
    }
  };

  // ── login ─────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await API.post('/auth/login', { email, password });
      dispatch({ type: 'AUTH_SUCCESS', payload: { user: data.user, token: data.token } });
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      dispatch({ type: 'AUTH_FAIL', payload: msg });
      return { success: false, error: msg };
    }
  };

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = () => dispatch({ type: 'LOGOUT' });

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for easy access
export const useAuth = () => useContext(AuthContext);
