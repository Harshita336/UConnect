# 🚀 Quick Start Checklist - Google OAuth Setup

Use this checklist to get Google OAuth working in UConnect.

---

## ⚡ Prerequisites

- [ ] Node.js installed
- [ ] MongoDB installed (or Atlas account)
- [ ] Google account
- [ ] Code editor (VS Code recommended)

---

## 📝 Step-by-Step Setup

### 1️⃣ Google Cloud Console Setup (15 minutes)

- [ ] Go to [Google Cloud Console](https://console.cloud.google.com/)
- [ ] Create new project named "UConnect"
- [ ] Go to **APIs & Services** → **OAuth consent screen**
- [ ] Select **External** user type
- [ ] Fill in app name: **UConnect**
- [ ] Add your email as support and developer contact
- [ ] Add test users (your @chitkara.edu.in emails)
- [ ] Go to **Credentials** → **Create Credentials** → **OAuth client ID**
- [ ] Select **Web application**
- [ ] Add authorized JavaScript origins:
  ```
  http://localhost:5173
  http://localhost:5000
  ```
- [ ] Add authorized redirect URI:
  ```
  http://localhost:5000/auth/google/callback
  ```
- [ ] Click **Create**
- [ ] **Copy Client ID** (save it somewhere)
- [ ] **Copy Client Secret** (save it somewhere)

---

### 2️⃣ Update Environment Variables (2 minutes)

- [ ] Open `UConnect/backend/.env`
- [ ] Replace `your_google_client_id` with your actual Client ID
- [ ] Replace `your_google_client_secret` with your actual Client Secret
- [ ] Save the file

**Your .env should look like:**
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

MONGO_URI=mongodb://127.0.0.1:27017/uconnect

GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwx
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

SESSION_SECRET=uconnect_session_secret
ALLOWED_EMAIL_DOMAIN=@chitkara.edu.in
```

---

### 3️⃣ Start MongoDB (1 minute)

**Windows:**
- [ ] Open Command Prompt as Administrator
- [ ] Run: `net start MongoDB`
- [ ] Or manually: `mongod`

**Mac/Linux:**
- [ ] Run: `brew services start mongodb-community`
- [ ] Or manually: `mongod`

**MongoDB Atlas:**
- [ ] Update `MONGO_URI` in `.env` with your Atlas connection string

---

### 4️⃣ Install Dependencies (2 minutes)

**Backend:**
- [ ] Open terminal in `UConnect/backend`
- [ ] Run: `npm install`
- [ ] Wait for installation to complete

**Frontend:**
- [ ] Open terminal in `UConnect` (root)
- [ ] Run: `npm install`
- [ ] Wait for installation to complete

---

### 5️⃣ Start Backend Server (1 minute)

- [ ] Open terminal in `UConnect/backend`
- [ ] Run: `npm run dev`
- [ ] Wait for success messages:
  ```
  ✅ MongoDB Connected: localhost
  🚀 Server running on port 5000
  🔐 Google OAuth endpoints:
     GET  /auth/google (initiate Google login)
     GET  /auth/google/callback (Google callback)
     GET  /auth/me (get current user)
     GET  /auth/logout (logout user)
  ```

**If you see errors:**
- Check MongoDB is running
- Check `.env` file exists and has correct values
- Check port 5000 is not in use

---

### 6️⃣ Start Frontend (1 minute)

- [ ] Open NEW terminal in `UConnect` (root)
- [ ] Run: `npm run dev`
- [ ] Wait for success message:
  ```
  VITE v... ready in ... ms
  ➜  Local:   http://localhost:5173/
  ```

---

### 7️⃣ Test Google OAuth (5 minutes)

#### Test 1: Direct OAuth Endpoint
- [ ] Open browser
- [ ] Go to: `http://localhost:5000/auth/google`
- [ ] Should redirect to Google login page
- [ ] ✅ If yes, OAuth is working!

#### Test 2: Login with University Email
- [ ] Go to: `http://localhost:5173`
- [ ] Navigate to login page
- [ ] Click **"Continue with Google"** button
- [ ] Sign in with `yourname@chitkara.edu.in`
- [ ] Should redirect to dashboard
- [ ] ✅ If yes, login is working!

#### Test 3: Check Current User
- [ ] Open browser console (F12)
- [ ] Run:
  ```javascript
  fetch('http://localhost:5000/auth/me', {
    credentials: 'include'
  })
    .then(res => res.json())
    .then(data => console.log(data))
  ```
- [ ] Should see your user data
- [ ] ✅ If yes, session is working!

#### Test 4: Verify in MongoDB
- [ ] Open MongoDB Compass or terminal
- [ ] Connect to `mongodb://localhost:27017`
- [ ] Open database: `uconnect`
- [ ] Open collection: `users`
- [ ] Should see your user with Google data
- [ ] ✅ If yes, database is working!

#### Test 5: Login with Non-University Email
- [ ] Logout if logged in
- [ ] Click **"Continue with Google"**
- [ ] Sign in with `yourname@gmail.com`
- [ ] Should redirect to `/login?error=unauthorized_email`
- [ ] ✅ If yes, email restriction is working!

---

## ✅ Success Indicators

You're ready to go if you see:

- ✅ Backend running on port 5000
- ✅ Frontend running on port 5173
- ✅ MongoDB connected
- ✅ Google login redirects properly
- ✅ University email login succeeds
- ✅ Non-university email is rejected
- ✅ User saved in MongoDB
- ✅ `/auth/me` returns user data

---

## 🐛 Common Issues

### Issue: "redirect_uri_mismatch"

**Fix:**
- [ ] Go to Google Cloud Console
- [ ] Check redirect URI is exactly: `http://localhost:5000/auth/google/callback`
- [ ] No trailing slash, exact port

### Issue: "Cannot GET /auth/google"

**Fix:**
- [ ] Check backend is running
- [ ] Restart backend server
- [ ] Check console for errors

### Issue: MongoDB connection error

**Fix:**
- [ ] Check MongoDB is running: `net start MongoDB`
- [ ] Check `MONGO_URI` in `.env`
- [ ] Try: `mongod` in terminal

### Issue: Session not persisting

**Fix:**
- [ ] Check `SESSION_SECRET` in `.env`
- [ ] Clear browser cookies
- [ ] Restart backend server

### Issue: "Only university email accounts are allowed"

**Fix:**
- [ ] Use email ending with `@chitkara.edu.in`
- [ ] Add email as test user in Google Cloud Console
- [ ] Check `ALLOWED_EMAIL_DOMAIN` in `.env`

---

## 📚 Documentation

For more details, see:

1. **GOOGLE_OAUTH_SETUP.md** - Complete setup guide
2. **TEST_OAUTH.md** - Detailed testing guide
3. **GOOGLE_OAUTH_IMPLEMENTATION.md** - Implementation overview
4. **IMPLEMENTATION_SUMMARY.md** - What was implemented

---

## 🎓 Viva Quick Points

**How does Google OAuth work?**
- User clicks "Continue with Google"
- Redirected to Google for authentication
- Google sends user profile to our backend
- We check email domain (@chitkara.edu.in)
- If valid, save user in MongoDB
- Create session and redirect to dashboard

**Why use Google OAuth?**
- No password management
- Secure authentication
- Easy for users
- University email verification
- Profile data from Google

**What happens if non-university email tries to login?**
- Backend checks email domain
- Rejects if not @chitkara.edu.in
- Redirects to login with error
- User not saved in database

---

## 🎉 You're All Set!

Once all checkboxes are ticked, you're ready to:
- ✅ Demo the application
- ✅ Present in viva
- ✅ Deploy to production (with HTTPS)

---

## 📞 Need Help?

1. Check console logs for errors
2. Review documentation files
3. Verify all environment variables
4. Check MongoDB connection
5. Verify Google Cloud Console setup

---

**Total Setup Time: ~25 minutes**

**Good luck! 🚀**
