// routes/authRoutes.js
const express = require('express');
const router  = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);   // Public
router.post('/login',    login);      // Public
router.get('/me',        protect, getMe); // Protected — requires JWT

module.exports = router;
