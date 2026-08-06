// Import mongoose
const mongoose = require('mongoose');

/**
 * OTP Schema Definition
 * Stores OTP codes with expiration for email verification
 */
const otpSchema = new mongoose.Schema(
  {
    // Email address for which OTP is generated
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    // 6-digit OTP code
    otp: {
      type: String,
      required: [true, 'OTP is required'],
    },
    // Expiration timestamp (5 minutes from creation)
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
    },
  },
  {
    timestamps: true,
  }
);

// Create TTL index to automatically delete expired OTPs
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Create and export the OTP model
const Otp = mongoose.model('Otp', otpSchema);

module.exports = Otp;
