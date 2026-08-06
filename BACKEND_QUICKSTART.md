# 🚀 Backend Quick Start Guide

## ✅ What's Been Set Up

Your backend now has **real OTP email verification**! Here's what's ready:

### Backend Structure
```
backend/
├── config/
│   └── db.js                    ✅ MongoDB connection
├── controllers/
│   ├── authController.js        ✅ OTP login logic (NEW)
│   └── userController.js        ✅ User CRUD operations
├── models/
│   ├── User.js                  ✅ User schema
│   └── Otp.js                   ✅ OTP schema (NEW)
├── routes/
│   ├── authRoutes.js            ✅ Auth endpoints (NEW)
│   └── userRoutes.js            ✅ User endpoints
├── utils/
│   └── sendEmail.js             ✅ Email service (NEW)
├── .env                         ⚠️ NEEDS CONFIGURATION
├── server.js                    ✅ Main server
└── package.json                 ✅ Dependencies installed
```

### Frontend Integration
```
src/
├── services/
│   └── api.js                   ✅ API helper with OTP methods
└── examples/
    ├── APIUsageExample.jsx      ✅ Basic API usage
    └── OTPLoginExample.jsx      ✅ Complete OTP flow (NEW)
```

---

## 🔧 Setup Steps

### 1. Configure Email (REQUIRED)

Open `backend/.env` and update:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-char-app-password
```

**How to get Gmail App Password:**
1. Go to https://myaccount.google.com/apppasswords
2. Enable 2-Step Verification if not already enabled
3. Generate an App Password for "Mail"
4. Copy the 16-character password
5. Paste it in `.env` (remove spaces)

📖 **Detailed instructions:** See `backend/SETUP_GUIDE.md`

### 2. Start MongoDB

Make sure MongoDB Compass is running and connected to:
```
mongodb://127.0.0.1:27017/uconnect
```

### 3. Start Backend Server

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

### 4. Test the Backend

Open in browser: http://localhost:5000/api/health

You should see:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "..."
}
```

---

## 🎯 How OTP Login Works

### 3-Step Flow:

```
1. User enters studentId + email
   ↓
   POST /api/auth/login (check if user exists)
   ↓
2. Backend sends 6-digit OTP to email
   ↓
   POST /api/auth/send-otp
   ↓
3. User enters OTP from email
   ↓
   POST /api/auth/verify-otp
   ↓
   ✅ Login successful!
```

### Frontend Code Example:

```jsx
import { authAPI } from './services/api';

// Step 1 & 2: Check user and send OTP
const handleSendOTP = async () => {
  try {
    await authAPI.initiateLogin(studentId, email);
    await authAPI.sendOTP(email);
    alert('OTP sent to your email!');
  } catch (error) {
    alert(error.message);
  }
};

// Step 3: Verify OTP
const handleVerifyOTP = async () => {
  try {
    const response = await authAPI.verifyOTP(email, otp);
    if (response.success) {
      // User logged in! Data stored in localStorage
      navigate('/dashboard');
    }
  } catch (error) {
    alert(error.message);
  }
};
```

---

## 📚 API Endpoints

### Authentication (OTP-based)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Check if user exists |
| POST | `/api/auth/send-otp` | Send OTP to email |
| POST | `/api/auth/verify-otp` | Verify OTP and login |

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get user by ID |
| GET | `/api/users/group/:group` | Get users by group |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server status |

---

## 🧪 Testing

### Option 1: Use the Example Component

```jsx
// In your App.jsx or any component
import OTPLoginExample from './examples/OTPLoginExample';

function App() {
  return <OTPLoginExample />;
}
```

This gives you a complete working login form with OTP!

### Option 2: Test with curl

```bash
# Step 1: Check user
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"studentId":"2410991309","email":"test@example.com"}'

# Step 2: Send OTP
curl -X POST http://localhost:5000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'

# Step 3: Verify OTP (use the code from your email)
curl -X POST http://localhost:5000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","otp":"123456"}'
```

---

## 📧 Email Template

Users receive a professional email with:
- UConnect branding
- Large, easy-to-read 6-digit OTP
- 5-minute expiration notice
- Security message

---

## 🔒 Security Features

✅ 6-digit random OTP
✅ 5-minute expiration
✅ Auto-deletion of expired OTPs
✅ One-time use (deleted after verification)
✅ Email validation
✅ User existence check

---

## 🐛 Common Issues

### "Failed to send OTP"
- **Fix:** Configure `EMAIL_USER` and `EMAIL_PASS` in `.env`
- Use Gmail App Password, not regular password

### "User not found"
- **Fix:** Add test users to MongoDB `users` collection
- Make sure studentId and email match exactly

### "Invalid OTP"
- **Fix:** Check the OTP in your email carefully
- Request a new OTP if expired (5 minutes)

### Email not received
- **Fix:** Check spam folder
- Verify email configuration in `.env`
- Check backend console for errors

---

## 📝 Next Steps

1. ✅ Configure Gmail App Password in `.env`
2. ✅ Start backend: `cd backend && npm run dev`
3. ✅ Add test users to MongoDB
4. ✅ Test with OTPLoginExample component
5. ✅ Integrate into your existing Login component

---

## 📖 Documentation

- **Setup Guide:** `backend/SETUP_GUIDE.md` - Detailed email setup
- **Backend README:** `backend/README.md` - API documentation
- **Example Component:** `src/examples/OTPLoginExample.jsx` - Working implementation

---

## 🎉 You're All Set!

Your backend now supports:
- ✅ Real OTP email verification
- ✅ MongoDB user storage
- ✅ Secure authentication
- ✅ Professional email templates
- ✅ Frontend API integration

**Start coding! 🚀**
