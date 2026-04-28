// src/context/HabitContext.jsx
// Global state for habits and logs using Context + useReducer.
// Provides: habits, stats, weeklyData, and all async actions.

import { createContext, useContext, useReducer, useCallback } from 'react';
import API from '../api/axios';

const initialState = {
  habits:     [],
  stats:      { totalHabits: 0, completedToday: 0, progressPercent: 0 },
  weeklyData: [],
  loading:    false,
  error:      null,
};

const habitReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING': return { ...state, loading: action.payload };
    case 'SET_HABITS':  return { ...state, habits: action.payload, loading: false };
    case 'SET_STATS':   return { ...state, stats: action.payload };
    case 'SET_WEEKLY':  return { ...state, weeklyData: action.payload };
    case 'ADD_HABIT':   return { ...state, habits: [action.payload, ...state.habits] };
    case 'UPDATE_HABIT':
      return {
        ...state,
        habits: state.habits.map((h) => (h._id === action.payload._id ? action.payload : h)),
      };
    case 'DELETE_HABIT':
      return { ...state, habits: state.habits.filter((h) => h._id !== action.payload) };
    case 'TOGGLE_HABIT':
      return {
        ...state,
        habits: state.habits.map((h) =>
          h._id === action.payload.habitId
            ? { ...h, completedToday: action.payload.completedToday }
            : h
        ),
      };
    case 'SET_ERROR': return { ...state, error: action.payload, loading: false };
    default:          return state;
  }
};

const HabitContext = createContext();

export const HabitProvider = ({ children }) => {
  const [state, dispatch] = useReducer(habitReducer, initialState);

  const fetchHabits = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { data } = await API.get('/habits');
      dispatch({ type: 'SET_HABITS', payload: data });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.message || 'Failed to fetch habits' });
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await API.get('/logs/dashboard');
      dispatch({ type: 'SET_STATS', payload: data });
    } catch {}
  }, []);

  const fetchWeekly = useCallback(async () => {
    try {
      const { data } = await API.get('/logs/weekly');
      dispatch({ type: 'SET_WEEKLY', payload: data });
    } catch {}
  }, []);

  const createHabit = async (habitData) => {
    try {
      const { data } = await API.post('/habits', habitData);
      dispatch({ type: 'ADD_HABIT', payload: data });
      await fetchStats();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.message };
    }
  };

  const updateHabit = async (id, habitData) => {
    try {
      const { data } = await API.put(`/habits/${id}`, habitData);
      dispatch({ type: 'UPDATE_HABIT', payload: { ...data, completedToday: state.habits.find(h => h._id === id)?.completedToday } });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.message };
    }
  };

  const deleteHabit = async (id) => {
    try {
      await API.delete(`/habits/${id}`);
      dispatch({ type: 'DELETE_HABIT', payload: id });
      await fetchStats();
    } catch {}
  };

  const toggleHabit = async (habitId) => {
    try {
      const { data } = await API.post(`/logs/toggle/${habitId}`);
      dispatch({ type: 'TOGGLE_HABIT', payload: { habitId, completedToday: data.completedToday } });
      await fetchStats();
      await fetchWeekly();
    } catch {}
  };

  return (
    <HabitContext.Provider
      value={{ ...state, fetchHabits, fetchStats, fetchWeekly, createHabit, updateHabit, deleteHabit, toggleHabit }}
    >
      {children}
    </HabitContext.Provider>
  );
};

export const useHabits = () => useContext(HabitContext);
