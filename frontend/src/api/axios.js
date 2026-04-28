// src/api/axios.js
// Central Axios instance — automatically attaches the JWT from localStorage
// to every outgoing request header.
// baseURL is relative (/api) so the Vite dev proxy forwards it to the backend
// on port 5000, completely avoiding CORS issues.

import axios from 'axios';

const API = axios.create({
  baseURL: '/api',   // Vite proxy: /api → http://localhost:5000/api
});

// Request interceptor: inject Authorization header if token exists
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('habitToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;

