// routes/logRoutes.js
const express = require('express');
const router  = express.Router();
const { toggleLog, getWeeklyLogs, getDashboardStats } = require('../controllers/logController');
const { protect } = require('../middleware/authMiddleware');

// All log routes require authentication
router.use(protect);

router.post('/toggle/:habitId',  toggleLog);         // POST   /api/logs/toggle/:habitId
router.get('/weekly',            getWeeklyLogs);     // GET    /api/logs/weekly
router.get('/dashboard',         getDashboardStats); // GET    /api/logs/dashboard

module.exports = router;
