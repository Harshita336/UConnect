// Import express and create router
const express = require('express');
const router = express.Router();

// Import controller functions
const {
  getAllUsers,
  getUserById,
  getUsersByGroup,
} = require('../controllers/userController');

/**
 * User Routes
 */

// GET /api/users - Get all users
router.get('/', getAllUsers);

// GET /api/users/group/:group - Get users by group (must be before /:id)
router.get('/group/:group', getUsersByGroup);

// GET /api/users/:id - Get single user by ID
router.get('/:id', getUserById);

module.exports = router;
