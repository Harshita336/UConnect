# Quick Test Guide for Google OAuth

## Prerequisites Checklist

Before testing, make sure you have:

- [ ] MongoDB running locally or Atlas connection string
- [ ] Google OAuth credentials (Client ID and Secret)
- [ ] Updated `.env` file with Google credentials
- [ ] Backend dependencies installed (`npm install`)
- [ ] Frontend dependencies installed (`npm install` in root)

---

## Quick Start

### 1. Start MongoDB (if using local)

```bash
# Windows
net start MongoDB

# Or manually
mongod
```

### 2. Start Backend

```bash
cd backend
npm run dev
```

**Expected Output:**
```
✅ MongoDB Connected: localhost
🚀 Server running on port 5000
🔐 Google OAuth endpoints:
   GET  /auth/google (initiate Google login)
   GET  /auth/google/callback (Google callback)
   GET  /auth/me (get current user)
   GET  /auth/logout (logout user)
```

### 3. Start Frontend (in new terminal)

```bash
# From project root
npm run dev
```

**Expected Output:**
```
VITE v... ready in ... ms
➜  Local:   http://localhost:5173/
```

---

## Test Scenarios

### Test 1: Direct OAuth Endpoint

Open browser and navigate to:
```
http://localhost:5000/auth/google
```

**Expected**: Redirected to Google login page

### Test 2: Login with University Email

1. Go to `http://localhost:5173`
2. Navigate to login page
3. Click "Continue with Google"
4. Sign in with `yourname@chitkara.edu.in`

**Expected**: 
- Redirected to `http://localhost:5173/dashboard`
- User saved in MongoDB

### Test 3: Login with Non-University Email

1. Click "Continue with Google"
2. Sign in with `yourname@gmail.com`

**Expected**: 
- Redirected to `http://localhost:5173/login?error=unauthorized_email`
- User NOT saved in MongoDB

### Test 4: Check Current User

Open browser console and run:
```javascript
fetch('http://localhost:5000/auth/me', {
  credentials: 'include'
})
  .then(res => res.json())
  .then(data => console.log(data))
```

**Expected (if logged in)**:
```json
{
  "user": {
    "_id": "...",
    "googleId": "...",
    "name": "Student Name",
    "email": "student@chitkara.edu.in",
    "picture": "https://...",
    "role": "student",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

**Expected (if not logged in)**:
```json
{
  "message": "Not logged in"
}
```

### Test 5: Logout

In browser console:
```javascript
fetch('http://localhost:5000/auth/logout', {
  credentials: 'include'
})
  .then(res => res.json())
  .then(data => console.log(data))
```

**Expected**:
```json
{
  "message": "Logged out successfully"
}
```

### Test 6: Verify in MongoDB

```bash
mongosh
use uconnect
db.users.find().pretty()
```

**Expected**: User document with Google OAuth data

---

## Troubleshooting

### Backend won't start

**Check:**
- Is MongoDB running?
- Is port 5000 available?
- Are all dependencies installed?
- Is `.env` file present?

**Solution:**
```bash
cd backend
npm install
```

### "redirect_uri_mismatch" error

**Check:**
- Google Cloud Console redirect URI: `http://localhost:5000/auth/google/callback`
- No trailing slash
- Exact port number (5000)

### "Cannot GET /auth/google"

**Check:**
- Backend server is running
- Routes are mounted correctly
- Passport is initialized

**Solution:**
- Restart backend server
- Check console for errors

### Session not persisting

**Check:**
- Using `credentials: 'include'` in fetch
- CORS configured with `credentials: true`
- `SESSION_SECRET` set in `.env`

### MongoDB connection error

**Check:**
- MongoDB is running
- `MONGO_URI` in `.env` is correct
- For Atlas: IP whitelist, username, password

---

## Environment Variables Template

Copy this to `backend/.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Local MongoDB
MONGO_URI=mongodb://127.0.0.1:27017/uconnect

# Or MongoDB Atlas
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/uconnect?retryWrites=true&w=majority

# Get these from Google Cloud Console
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

SESSION_SECRET=uconnect_session_secret_change_in_production
ALLOWED_EMAIL_DOMAIN=@chitkara.edu.in
```

---

## Success Indicators

✅ Backend starts without errors  
✅ MongoDB connection successful  
✅ `/auth/google` redirects to Google  
✅ University email login succeeds  
✅ Non-university email is rejected  
✅ User saved in MongoDB  
✅ `/auth/me` returns user data  
✅ Logout works  
✅ Frontend Google button works  

---

## Quick Commands Reference

```bash
# Start MongoDB (Windows)
net start MongoDB

# Start backend
cd backend
npm run dev

# Start frontend (from root)
npm run dev

# Check MongoDB
mongosh
use uconnect
db.users.find().pretty()

# Test OAuth endpoint
curl http://localhost:5000/auth/google

# Test current user
curl http://localhost:5000/auth/me --cookie-jar cookies.txt --cookie cookies.txt
```

---

## Next Steps After Testing

1. ✅ Verify all test scenarios pass
2. ✅ Check MongoDB for user data
3. ✅ Test logout functionality
4. ✅ Test session persistence
5. 📝 Document any issues
6. 🚀 Ready for demo/viva

---

**Happy Testing! 🎉**
