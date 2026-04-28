// routes/habitRoutes.js
const express = require('express');
const router  = express.Router();
const { getHabits, createHabit, updateHabit, deleteHabit } = require('../controllers/habitController');
const { protect } = require('../middleware/authMiddleware');

// All habit routes require authentication
router.use(protect);

router.get('/',     getHabits);         // GET    /api/habits
router.post('/',    createHabit);       // POST   /api/habits
router.put('/:id',  updateHabit);       // PUT    /api/habits/:id
router.delete('/:id', deleteHabit);     // DELETE /api/habits/:id

module.exports = router;
