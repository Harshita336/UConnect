// Import models and utilities
const User = require('../models/User');
const Otp = require('../models/Otp');
const { sendOTPEmail } = require('../utils/sendEmail');

// Import security utilities
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * Generate a random 6-digit OTP
 * @returns {string} 6-digit OTP code
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * @desc    Register a new user (signup)
 * @route   POST /api/auth/signup
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    // Ensure JWT secret is configured
    if (!process.env.JWT_SECRET) {
      const error = new Error('JWT secret is not configured on the server');
      error.statusCode = 500;
      return next(error);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered',
      });
    }

    // Hash the password before saving
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create the user
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
    });

    // Create a JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Signup successful',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
        },
      },
    });
  } catch (error) {
    console.error('Error during signup:', error);

    // Handle duplicate key errors (unique indexes)
    if (error.code === 11000) {
      error.statusCode = 409;
    }

    return next(error);
  }
};

/**
 * @desc    Login with email and password
 * @route   POST /api/auth/login-password
 * @access  Public
 */
const loginWithPassword = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // Ensure JWT secret is configured
    if (!process.env.JWT_SECRET) {
      const error = new Error('JWT secret is not configured on the server');
      error.statusCode = 500;
      return next(error);
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user and include password for comparison
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Compare provided password with stored hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Create a JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          studentId: user.studentId,
          group: user.group,
          subject: user.subject,
          role: user.role,
        },
      },
    });
  } catch (error) {
    console.error('Error during password login:', error);
    return next(error);
  }
};

/**
 * @desc    Check if user exists and initiate login
 * @route   POST /api/auth/login
 * @access  Public
 */
const initiateLogin = async (req, res, next) => {
  try {
    const { studentId, email } = req.body;

    // Validate input
    if (!studentId || !email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both studentId and email',
      });
    }

    // Find user with matching studentId and email
    const user = await User.findOne({ 
      studentId: studentId, 
      email: email.toLowerCase() 
    });

    // Check if user exists
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
    }

    // User found - ready to send OTP
    res.status(200).json({
      success: true,
      message: 'User found. Please request OTP to continue.',
      data: {
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    console.error('Error during login initiation:', error);
    return next(error);
  }
};

/**
 * @desc    Generate and send OTP to user's email
 * @route   POST /api/auth/send-otp
 * @access  Public
 */
const sendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    // Validate input
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Generate 6-digit OTP
    const otp = generateOTP();

    // Save OTP to database
    await Otp.create({
      email: email.toLowerCase(),
      otp: otp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
    });

    // Send OTP via email
    await sendOTPEmail(email, otp);

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully to your email',
    });
  } catch (error) {
    console.error('Error sending OTP:', error);
    return next(error);
  }
};

/**
 * @desc    Verify OTP and complete login
 * @route   POST /api/auth/verify-otp
 * @access  Public
 */
const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    // Validate input
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required',
      });
    }

    // Find OTP record
    const otpRecord = await Otp.findOne({
      email: email.toLowerCase(),
      otp: otp,
    });

    // Check if OTP exists
    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP',
      });
    }

    // Check if OTP is expired
    if (new Date() > otpRecord.expiresAt) {
      // Delete expired OTP
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.',
      });
    }

    // OTP is valid - delete it
    await Otp.deleteOne({ _id: otpRecord._id });

    // Get user data
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Login successful
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        _id: user._id,
        name: user.name,
        studentId: user.studentId,
        email: user.email,
        group: user.group,
        subject: user.subject,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return next(error);
  }
};

/**
 * @desc    Get current user profile (protected)
 * @route   GET /api/auth/profile
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    // req.user is set by auth middleware after JWT verification
    if (!req.user || !req.user.userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: user information missing from token',
      });
    }

    // Fetch user details from database
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile fetched successfully',
      data: user,
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return next(error);
  }
};

/**
 * @desc    Set or update password for an already-logged-in user (Google OAuth users)
 * @route   POST /auth/set-password
 * @access  Private (requires active session)
 */
const setPassword = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not logged in' });
    }

    const { password, confirmPassword } = req.body;

    if (!password || !confirmPassword) {
      return res.status(400).json({ success: false, message: 'Password and confirmation are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    await User.findByIdAndUpdate(req.user._id, { password: hashedPassword });

    res.status(200).json({ success: true, message: 'Password set successfully. You can now log in with email & password.' });
  } catch (error) {
    console.error('Error setting password:', error);
    return next(error);
  }
};

// Export all controller functions
module.exports = {
  registerUser,
  loginWithPassword,
  initiateLogin,
  sendOTP,
  verifyOTP,
  getProfile,
  setPassword,
};
