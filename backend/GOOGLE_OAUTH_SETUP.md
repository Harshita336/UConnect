# Google OAuth Setup Guide for UConnect

This guide will help you set up Google OAuth authentication for UConnect.

## Prerequisites

- Node.js and npm installed
- MongoDB running locally or MongoDB Atlas account
- Google Cloud Console account

---

## Step 1: Install Dependencies

All required packages are already installed:
- `passport`
- `passport-google-oauth20`
- `express-session`

---

## Step 2: Google Cloud Console Setup

### 2.1 Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown at the top
3. Click "New Project"
4. Enter project name: **UConnect**
5. Click "Create"

### 2.2 Configure OAuth Consent Screen

1. In the left sidebar, go to **APIs & Services** → **OAuth consent screen**
2. Select **External** user type (or Internal if you have a Google Workspace)
3. Click "Create"
4. Fill in the required fields:
   - **App name**: UConnect
   - **User support email**: Your email
   - **Developer contact email**: Your email
5. Click "Save and Continue"
6. Skip the Scopes section (click "Save and Continue")
7. Add test users if your app is in testing mode:
   - Click "Add Users"
   - Add your @chitkara.edu.in email addresses
8. Click "Save and Continue"

### 2.3 Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click "Create Credentials" → "OAuth client ID"
3. Select **Web application**
4. Enter name: **UConnect Web Client**
5. Add **Authorized JavaScript origins**:
   ```
   http://localhost:5173
   http://localhost:5000
   ```
6. Add **Authorized redirect URIs**:
   ```
   http://localhost:5000/auth/google/callback
   ```
7. Click "Create"
8. **Copy the Client ID and Client Secret** (you'll need these next)

---

## Step 3: Configure Environment Variables

Update your `backend/.env` file with the credentials from Google Cloud Console:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

MONGO_URI=mongodb://127.0.0.1:27017/uconnect

# Replace these with your actual Google OAuth credentials
GOOGLE_CLIENT_ID=your_actual_client_id_here
GOOGLE_CLIENT_SECRET=your_actual_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

SESSION_SECRET=uconnect_session_secret
ALLOWED_EMAIL_DOMAIN=@chitkara.edu.in
```

**Important**: Replace `your_actual_client_id_here` and `your_actual_client_secret_here` with the actual values from Google Cloud Console.

---

## Step 4: Start MongoDB

Make sure MongoDB is running:

### Local MongoDB:
```bash
# Windows (if MongoDB is installed as a service)
net start MongoDB

# Or start manually
mongod
```

### MongoDB Atlas:
If using MongoDB Atlas, update `MONGO_URI` in `.env` with your Atlas connection string.

---

## Step 5: Start the Backend Server

```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost
🚀 Server running on port 5000
🔐 Google OAuth endpoints:
   GET  /auth/google (initiate Google login)
   GET  /auth/google/callback (Google callback)
   GET  /auth/me (get current user)
   GET  /auth/logout (logout user)
```

---

## Step 6: Test Google OAuth

### Test in Browser:

1. Open your browser and go to:
   ```
   http://localhost:5000/auth/google
   ```

2. You should be redirected to Google's login page

3. Sign in with a **@chitkara.edu.in** email address

4. After successful authentication, you'll be redirected to:
   ```
   http://localhost:5173/dashboard
   ```

5. Check if user is logged in:
   ```
   http://localhost:5000/auth/me
   ```
   
   Should return your user data if logged in.

### Test Email Domain Restriction:

1. Try logging in with a regular Gmail account (not @chitkara.edu.in)
2. You should be redirected to:
   ```
   http://localhost:5173/login?error=unauthorized_email
   ```

---

## Step 7: Verify in MongoDB

Open MongoDB Compass or use MongoDB shell:

```bash
mongosh
use uconnect
db.users.find().pretty()
```

You should see a user document like:
```json
{
  "_id": ObjectId("..."),
  "googleId": "1234567890",
  "name": "Student Name",
  "email": "student@chitkara.edu.in",
  "picture": "https://lh3.googleusercontent.com/...",
  "role": "student",
  "createdAt": ISODate("..."),
  "updatedAt": ISODate("...")
}
```

---

## Common Issues and Solutions

### Issue 1: redirect_uri_mismatch

**Error**: The redirect URI in the request does not match

**Solution**: 
- Make sure the callback URL in Google Cloud Console exactly matches:
  ```
  http://localhost:5000/auth/google/callback
  ```
- No trailing slash
- Exact port number (5000)

### Issue 2: Cannot GET /auth/google

**Error**: 404 Not Found

**Solution**:
- Make sure the server is running
- Check that routes are properly mounted in `app.js`
- Verify passport configuration is loaded

### Issue 3: MongoDB Connection Error

**Error**: MongooseServerSelectionError

**Solution**:
- Make sure MongoDB is running
- Check `MONGO_URI` in `.env`
- For Atlas, verify IP whitelist and credentials

### Issue 4: Session Not Persisting

**Error**: User not found after redirect

**Solution**:
- Make sure `credentials: true` is set in CORS config
- Use `credentials: 'include'` in frontend fetch requests
- Check that `SESSION_SECRET` is set in `.env`

### Issue 5: "Only university email accounts are allowed"

**Error**: Login rejected

**Solution**:
- Make sure you're using an email ending with `@chitkara.edu.in`
- Check `ALLOWED_EMAIL_DOMAIN` in `.env`
- If testing, add your email as a test user in Google Cloud Console

---

## Frontend Integration

### Login Button

Add this to your login page:

```jsx
const handleGoogleLogin = () => {
  window.location.href = 'http://localhost:5000/auth/google';
};

<button onClick={handleGoogleLogin}>
  Continue with Google
</button>
```

### Check Login Status

```jsx
useEffect(() => {
  fetch('http://localhost:5000/auth/me', {
    credentials: 'include',
  })
    .then(res => res.json())
    .then(data => {
      if (data.user) {
        setUser(data.user);
      }
    })
    .catch(err => console.error(err));
}, []);
```

### Logout

```jsx
const handleLogout = async () => {
  await fetch('http://localhost:5000/auth/logout', {
    credentials: 'include',
  });
  window.location.href = '/login';
};
```

---

## Security Notes

1. **Never commit `.env` file** - It contains sensitive credentials
2. **Use HTTPS in production** - Set `cookie.secure: true` in session config
3. **Rotate SESSION_SECRET** - Use a strong, random secret in production
4. **Limit OAuth scopes** - Only request 'profile' and 'email'
5. **Validate email domain** - Always check email domain on the backend

---

## Production Deployment

When deploying to production:

1. Update authorized origins and redirect URIs in Google Cloud Console
2. Set `NODE_ENV=production` in `.env`
3. Use HTTPS and set `cookie.secure: true`
4. Use a strong `SESSION_SECRET`
5. Use MongoDB Atlas or a production MongoDB instance
6. Consider using a session store like `connect-mongo` for production

---

## Testing Checklist

- [ ] Backend server starts without errors
- [ ] MongoDB connects successfully
- [ ] `/auth/google` redirects to Google login
- [ ] Login with @chitkara.edu.in email succeeds
- [ ] Login with regular Gmail is rejected
- [ ] User is saved in MongoDB
- [ ] `/auth/me` returns logged-in user
- [ ] `/auth/logout` logs out user
- [ ] Frontend can check login status
- [ ] Session persists across page refreshes

---

## Support

If you encounter issues:
1. Check the console logs for error messages
2. Verify all environment variables are set correctly
3. Make sure MongoDB is running
4. Check Google Cloud Console configuration
5. Review the Common Issues section above
