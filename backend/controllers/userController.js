// Import User model
const User = require('../models/User');

/**
 * @desc    Get all users
 * @route   GET /api/users
 * @access  Public
 */
const getAllUsers = async (req, res) => {
  try {
    // Fetch all users from database
    const users = await User.find({});
    
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message,
    });
  }
};

/**
 * @desc    Get single user by ID
 * @route   GET /api/users/:id
 * @access  Public
 */
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    // Check if user exists
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message,
    });
  }
};

/**
 * @desc    Get users by group
 * @route   GET /api/users/group/:group
 * @access  Public
 */
const getUsersByGroup = async (req, res) => {
  try {
    const { group } = req.params;
    
    // Find all users in the specified group
    const users = await User.find({ group: group });

    res.status(200).json({
      success: true,
      count: users.length,
      group: group,
      data: users,
    });
  } catch (error) {
    console.error('Error fetching users by group:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users by group',
      error: error.message,
    });
  }
};

// Export all controller functions
module.exports = {
  getAllUsers,
  getUserById,
  getUsersByGroup,
};
