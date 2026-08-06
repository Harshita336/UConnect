// Import express and create router
const express = require('express');
const router = express.Router();
const passport = require('passport');

// Import auth controller functions
const {
  registerUser,
  loginWithPassword,
  initiateLogin,
  sendOTP,
  verifyOTP,
  getProfile,
  setPassword,
} = require('../controllers/authController');

// Import middleware
const validateSignup = require('../middleware/validateSignup');
const protect = require('../middleware/authMiddleware');

/**
 * Authentication Routes
 */

// Google OAuth Routes
// GET /auth/google - Initiate Google OAuth login
// Force account picker every time to prevent session carryover
router.get('/google', (req, res, next) => {
  if (process.env.DISABLE_GOOGLE_AUTH === 'true') {
    return res.redirect(`${process.env.FRONTEND_URL}/login?error=google_disabled`);
  }
  // Logout any existing session before starting a new OAuth flow
  req.logout((err) => {
    // Proceed even if logout has a minor error
    passport.authenticate('google', {
      scope: ['profile', 'email'],
      prompt: 'select_account', // Force Google account picker every time
    })(req, res, next);
  });
});

// GET /auth/google/callback - Google OAuth callback
router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=unauthorized_email`,
    failureMessage: true,
  }),
  (req, res) => {
    // Only allow chitkara.edu.in emails - double check after passport
    const allowedDomain = process.env.ALLOWED_EMAIL_DOMAIN || '@chitkara.edu.in';
    if (!req.user || !req.user.email || !req.user.email.endsWith(allowedDomain)) {
      req.logout((err) => {
        console.log('Blocked non-university email login attempt:', req.user?.email);
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=unauthorized_email`);
      });
      return;
    }
    console.log('✅ Google OAuth success for:', req.user.email);
    res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
  }
);

// GET /auth/dev-login - Dev-only bypass login (no Google OAuth needed)
// ONLY works when DEV_MODE=true in .env — disabled automatically in production
router.get('/dev-login', async (req, res) => {
  if (process.env.DEV_MODE !== 'true') {
    return res.status(403).json({ message: 'Dev login is disabled in production' });
  }

  const User = require('../models/User');

  // Use query param to pick persona: ?role=faculty or ?email=xxx@chitkara.edu.in
  const role = req.query.role === 'faculty' ? 'faculty' : 'student';
  const customEmail = req.query.email;

  const devEmail = customEmail || (
    role === 'faculty'
      ? 'devfaculty@chitkara.edu.in'
      : 'devstudent1314.becse24@chitkara.edu.in'
  );

  try {
    // Find or create the dev user in MongoDB
    let user = await User.findOne({ email: devEmail });
    if (!user) {
      user = await User.create({
        email: devEmail,
        name: role === 'faculty' ? 'Dev Faculty' : 'Dev Student',
        role,
        group: role === 'student' ? 'G17' : undefined,
        subject: role === 'student' ? 'Discrete Mathematics' : undefined,
      });
    }

    // Log them into the session (same as real Google OAuth)
    req.login(user, (err) => {
      if (err) return res.status(500).json({ message: 'Session error' });
      console.log(`🧪 Dev login as: ${user.email} (${user.role})`);
      res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
    });
  } catch (err) {
    console.error('Dev login error:', err);
    res.status(500).json({ message: 'Dev login failed', error: err.message });
  }
});

// GET /auth/me - Get current logged-in user (session-based)
router.get('/me', (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not logged in' });
  }

  res.json({
    user: req.user,
  });
});

// GET /auth/logout - Logout user
router.get('/logout', (req, res, next) => {
  req.logout((error) => {
    if (error) return next(error);
    res.json({ message: 'Logged out successfully' });
  });
});

// POST /api/auth/signup - Register a new user
router.post('/signup', validateSignup, registerUser);

// POST /auth/login-password - Email + password login (creates session)
router.post('/login-password', async (req, res, next) => {
  const { email, password } = req.body;
  const bcrypt = require('bcryptjs');
  const User = require('../models/User');

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !user.password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password. If you signed up via Google, please set a password first from your profile.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Create a Passport session (same as Google OAuth — makes /auth/me work)
    req.login(user, (err) => {
      if (err) return next(err);
      console.log(`✅ Password login for: ${user.email}`);
      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            group: user.group,
            subject: user.subject,
            studentId: user.studentId,
          }
        }
      });
    });
  } catch (err) {
    return next(err);
  }
});

// POST /auth/set-password - Set/update password for session-logged-in users
router.post('/set-password', setPassword);

// POST /api/auth/login - Check if user exists
router.post('/login', initiateLogin);

// POST /api/auth/send-otp - Generate and send OTP
router.post('/send-otp', sendOTP);

// POST /api/auth/verify-otp - Verify OTP and complete login
router.post('/verify-otp', verifyOTP);

// GET /api/auth/profile - Get current user profile (protected)
router.get('/profile', protect, getProfile);

module.exports = router;
