/**
 * JWT authentication middleware
 * Reads token from Authorization header and verifies it
 */
const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  try {
    // Expect header like: Authorization: Bearer <token>
    const authHeader = req.headers.authorization || '';

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authorization token is missing',
      });
    }

    // Extract the token after "Bearer "
    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authorization token is missing',
      });
    }

    // Ensure JWT secret is configured
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: 'JWT secret is not configured on the server',
      });
    }

    // Verify token and attach decoded payload to req.user
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }
};

module.exports = protect;
