// Load environment variables from .env file
require('dotenv').config();

// Import app and database connection
const app = require('./app');
const connectDB = require('./config/db');

// Socket.IO + HTTP
const http = require('http');
const { Server } = require('socket.io');

/**
 * Start Server
 */

const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 5000;

// Store online users
const onlineUsers = new Map();

// Try to start server on a port, fall back if in use
const startServer = (port, attempts = 5) => {

  // Create HTTP server
  const server = http.createServer(app);

  // Initialize Socket.IO
  const io = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
        if (!origin) return callback(null, true);
        if (origin === allowedOrigin) return callback(null, true);
        if (/^http:\/\/(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(origin)) {
          return callback(null, true);
        }
        if (/^http:\/\/localhost/.test(origin)) return callback(null, true);
        callback(new Error('Not allowed by CORS'));
      },
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Socket Connection
  io.on('connection', (socket) => {

    console.log('🟢 User connected:', socket.id);

    // User comes online
    socket.on('user-online', (userId) => {

      onlineUsers.set(userId, socket.id);

      console.log('📡 Online users:', [...onlineUsers.keys()]);

      // Send updated users list to everyone
      io.emit('online-users', [...onlineUsers.keys()]);
    });

    // Disconnect
    socket.on('disconnect', () => {

      console.log('🔴 User disconnected:', socket.id);

      // Remove disconnected user
      for (const [userId, socketId] of onlineUsers.entries()) {

        if (socketId === socket.id) {
          onlineUsers.delete(userId);
        }
      }

      // Broadcast updated users list
      io.emit('online-users', [...onlineUsers.keys()]);
    });
  });

  // IMPORTANT:
  // use server.listen instead of app.listen
  server.listen(port, '0.0.0.0');

  server.on('listening', () => {

    console.log(`\n🚀 Server running on port ${port}`);
    console.log(`📍 Health check: http://localhost:${port}/api/health`);
    console.log(`📍 API Base URL: http://localhost:${port}/api`);

    console.log(`\n📚 Available endpoints:`);
    console.log(`   GET  /api/users`);
    console.log(`   GET  /api/users/:id`);
    console.log(`   GET  /api/users/group/:group`);
    console.log(`   POST /api/auth/signup (register user)`);
    console.log(`   POST /api/auth/login-password (email/password login)`);
    console.log(`   POST /api/auth/login (check user)`);
    console.log(`   POST /api/auth/send-otp (send OTP email)`);
    console.log(`   POST /api/auth/verify-otp (verify OTP)`);
    console.log(`   GET  /api/auth/profile (protected profile)`);

    console.log(`\n🔐 Google OAuth endpoints:`);
    console.log(`   GET  /auth/google (initiate Google login)`);
    console.log(`   GET  /auth/google/callback (Google callback)`);
    console.log(`   GET  /auth/me (get current user)`);
    console.log(`   GET  /auth/logout (logout user)\n`);

    console.log(`⚡ Socket.IO server ready`);
  });

  server.on('error', (err) => {

    if (err.code === 'EADDRINUSE' && attempts > 0) {

      console.warn(`Port ${port} in use, trying ${port + 1}...`);

      setTimeout(() => startServer(port + 1, attempts - 1), 200);

    } else {

      console.error('Server error:', err);
      process.exit(1);
    }
  });
};

// Connect to MongoDB first, then start server
connectDB().then(() => startServer(DEFAULT_PORT));