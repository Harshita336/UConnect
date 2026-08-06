# 📧 OTP Email Setup Guide

## Overview

Your backend now supports **real OTP verification via email**. Users will receive a 6-digit code in their email inbox to complete login.

---

## 🔧 Gmail Setup (Required)

To send OTP emails, you need to configure Gmail with an **App Password**.

### Step 1: Enable 2-Step Verification

1. Go to your Google Account: https://myaccount.google.com/
2. Click **Security** in the left sidebar
3. Under "Signing in to Google", click **2-Step Verification**
4. Follow the prompts to enable it (if not already enabled)

### Step 2: Generate App Password

1. Go to: https://myaccount.google.com/apppasswords
2. In the "Select app" dropdown, choose **Mail**
3. In the "Select device" dropdown, choose **Other (Custom name)**
4. Enter a name like "UConnect Backend"
5. Click **Generate**
6. **Copy the 16-character password** (it will look like: `abcd efgh ijkl mnop`)

### Step 3: Update .env File

Open `backend/.env` and update these lines:

```env
EMAIL_USER=your-actual-email@gmail.com
EMAIL_PASS=abcdefghijklmnop
```

**Example:**
```env
EMAIL_USER=harjot.singh@gmail.com
EMAIL_PASS=xyzw abcd efgh ijkl
```

⚠️ **Important:** Use the 16-character App Password, NOT your regular Gmail password!

---

## 🚀 Start the Backend

```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected: 127.0.0.1
📊 Database: uconnect
🚀 Server running on port 5000
```

---

## 🧪 Test OTP Flow

### Option 1: Using the Example Component

1. Start your React app: `npm run dev`
2. Import and use the OTP example component:

```jsx
import OTPLoginExample from './examples/OTPLoginExample';

function App() {
  return <OTPLoginExample />;
}
```

### Option 2: Using API Directly

**Step 1: Check if user exists**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"studentId":"2410991309","email":"harjot1309.becse24@chitkara.edu.in"}'
```

**Step 2: Send OTP**
```bash
curl -X POST http://localhost:5000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"harjot1309.becse24@chitkara.edu.in"}'
```

Check your email inbox for the OTP!

**Step 3: Verify OTP**
```bash
curl -X POST http://localhost:5000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"harjot1309.becse24@chitkara.edu.in","otp":"123456"}'
```

---

## 📋 API Endpoints

### 1. Initiate Login (Check User)
```
POST /api/auth/login
```

**Request:**
```json
{
  "studentId": "2410991309",
  "email": "harjot1309.becse24@chitkara.edu.in"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "User found. Please request OTP to continue.",
  "data": {
    "email": "harjot1309.becse24@chitkara.edu.in",
    "name": "Harjot Singh"
  }
}
```

**Response (User Not Found):**
```json
{
  "success": false,
  "message": "Invalid credentials. User not found."
}
```

### 2. Send OTP
```
POST /api/auth/send-otp
```

**Request:**
```json
{
  "email": "harjot1309.becse24@chitkara.edu.in"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully to your email"
}
```

### 3. Verify OTP
```
POST /api/auth/verify-otp
```

**Request:**
```json
{
  "email": "harjot1309.becse24@chitkara.edu.in",
  "otp": "123456"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "_id": "...",
    "name": "Harjot Singh",
    "studentId": "2410991309",
    "email": "harjot1309.becse24@chitkara.edu.in",
    "group": "G17",
    "subject": "Computer Science",
    "role": "student"
  }
}
```

**Response (Invalid OTP):**
```json
{
  "success": false,
  "message": "Invalid OTP"
}
```

**Response (Expired OTP):**
```json
{
  "success": false,
  "message": "OTP has expired. Please request a new one."
}
```

---

## 🔒 Security Features

✅ **6-digit random OTP** - Cryptographically secure
✅ **5-minute expiration** - OTPs automatically expire
✅ **Auto-deletion** - Expired OTPs are removed from database
✅ **One-time use** - OTP is deleted after successful verification
✅ **Email validation** - Only registered users can receive OTPs

---

## 🗄️ Database Collections

### `users` Collection
Stores user information (name, studentId, email, group, subject, role)

### `otps` Collection (NEW)
Stores temporary OTP codes with expiration:
```json
{
  "email": "user@example.com",
  "otp": "123456",
  "expiresAt": "2024-01-01T12:05:00.000Z",
  "createdAt": "2024-01-01T12:00:00.000Z"
}
```

---

## 🎨 Email Template

Users receive a beautifully formatted HTML email with:
- UConnect branding
- Large, easy-to-read OTP code
- Expiration notice (5 minutes)
- Professional styling

---

## 🐛 Troubleshooting

### "Failed to send OTP"

**Cause:** Email credentials not configured or incorrect

**Solution:**
1. Check `.env` file has correct `EMAIL_USER` and `EMAIL_PASS`
2. Make sure you're using an App Password, not your regular password
3. Verify 2-Step Verification is enabled on your Google Account

### "Invalid OTP"

**Cause:** Wrong OTP entered or OTP already used

**Solution:**
1. Check the OTP in your email carefully
2. Request a new OTP if needed
3. Make sure you're using the most recent OTP

### "OTP has expired"

**Cause:** More than 5 minutes passed since OTP was sent

**Solution:**
1. Click "Resend OTP" to get a new code
2. Enter the new OTP within 5 minutes

### Email not received

**Possible causes:**
1. Check spam/junk folder
2. Email address might be incorrect
3. Gmail App Password might be wrong
4. Backend server might not be running

**Solution:**
1. Check backend console for error messages
2. Verify email configuration in `.env`
3. Test with `curl` commands to see exact error

---

## 📱 Frontend Integration

### Using the API Service

```jsx
import { authAPI } from './services/api';

// Step 1: Check user and send OTP
const handleLogin = async () => {
  try {
    // Check if user exists
    await authAPI.initiateLogin(studentId, email);
    
    // Send OTP
    await authAPI.sendOTP(email);
    
    alert('OTP sent to your email!');
    setShowOTPInput(true);
  } catch (error) {
    alert(error.message);
  }
};

// Step 2: Verify OTP
const handleVerifyOTP = async () => {
  try {
    const response = await authAPI.verifyOTP(email, otp);
    
    if (response.success) {
      // User is now logged in
      // User data is automatically stored in localStorage
      navigate('/dashboard');
    }
  } catch (error) {
    alert(error.message);
  }
};
```

---

## 🎯 Next Steps

1. ✅ Configure Gmail App Password in `.env`
2. ✅ Start backend server
3. ✅ Test OTP flow with example component
4. ✅ Integrate into your existing Login component
5. ✅ Add sample users to MongoDB for testing

---

## 📞 Support

If you encounter issues:
1. Check backend console for error messages
2. Verify MongoDB is running
3. Confirm email credentials are correct
4. Test with the provided curl commands
5. Review the example component for reference

---

**Happy coding! 🚀**
