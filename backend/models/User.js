// Import mongoose
const mongoose = require('mongoose');

/**
 * User Schema Definition
 * Defines the structure of user documents in MongoDB
 */
const userSchema = new mongoose.Schema(
  {
    // Google OAuth ID
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    // Student/Faculty name
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    // Optional student ID (can be used for university-specific logins)
    studentId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    // University email address
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Hashed password (never store plain text) - now optional for Google OAuth users
    password: {
      type: String,
      minlength: 6,
      select: false,
    },
    // Profile picture from Google
    picture: {
      type: String,
    },
    // Group/Section (e.g., G17, G18)
    group: {
      type: String,
      trim: true,
    },
    // Subject/Course
    subject: {
      type: String,
      trim: true,
    },
    // Role: student, faculty, or admin
    role: {
      type: String,
      enum: ['student', 'faculty', 'admin'],
      default: 'student',
    },
    // University ID
    universityId: {
      type: String,
      trim: true,
    },
  },
  {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// Create and export the User model
const User = mongoose.model('User', userSchema);

module.exports = User;
