# UConnect Backend Task: MongoDB + Google OAuth University Email Login

## Goal
Build the UConnect backend using MongoDB and Google OAuth login. Only users with university emails should be allowed to log in.

Allowed email domain:

```txt
@chitkara.edu.in
```

Normal Gmail, Yahoo, Outlook, or other personal emails should be rejected.

---

## Final Login Flow

```txt
User clicks "Continue with Google"
↓
Google authenticates the user
↓
Backend receives user profile and email
↓
Backend checks email domain
↓
If email ends with @chitkara.edu.in → allow login
If not → reject login
↓
Allowed user is saved/found in MongoDB
↓
Frontend receives logged-in user session
```

---

## Tech Stack

Use:

```txt
Node.js
Express.js
MongoDB
Mongoose
Passport.js
passport-google-oauth20
express-session
cors
dotenv
React frontend
```

Do not use Prisma/PostgreSQL for this version.

---

## Folder Structure

Create/maintain this backend structure:

```txt
backend/
├── config/
│   ├── db.js
│   └── passport.js
├── models/
│   └── User.js
├── routes/
│   └── authRoutes.js
├── middleware/
│   └── authMiddleware.js
├── server.js
├── .env
└── package.json
```

---

## Phase 1: Clean PostgreSQL/Prisma Setup

If Prisma/PostgreSQL was previously added, do not use it for this version.

Tasks:

```txt
Remove Prisma usage from server code
Do not call PrismaClient anywhere
Do not use PostgreSQL DATABASE_URL in active backend logic
Keep old files only if needed for reference
Use MongoDB as the active database
```

Optional cleanup:

```bash
npm uninstall prisma @prisma/client
```

Only do this if no teammate is using Prisma.

---

## Phase 2: Install Required Packages

Inside backend folder, run:

```bash
npm install express mongoose dotenv cors passport passport-google-oauth20 express-session
npm install nodemon --save-dev
```

Update `package.json` scripts:

```json
"scripts": {
  "dev": "nodemon server.js",
  "start": "node server.js"
}
```

---

## Phase 3: Environment Variables

Create/update `backend/.env`:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

MONGO_URI=mongodb://127.0.0.1:27017/uconnect

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

SESSION_SECRET=uconnect_session_secret
ALLOWED_EMAIL_DOMAIN=@chitkara.edu.in
```

If using MongoDB Atlas, replace `MONGO_URI` with Atlas connection string.

---

## Phase 4: Google Cloud Console Setup

Create Google OAuth credentials.

Steps:

```txt
Go to Google Cloud Console
Create/select a project
Go to APIs & Services
Go to OAuth consent screen
Configure app name: UConnect
Add test users if app is in testing mode
Go to Credentials
Create OAuth Client ID
Select Web Application
```

Authorized JavaScript origins:

```txt
http://localhost:5173
http://localhost:5000
```

Authorized redirect URI:

```txt
http://localhost:5000/auth/google/callback
```

Copy:

```txt
Client ID
Client Secret
```

Paste them into `.env`.

---

## Phase 5: MongoDB Connection

Create `config/db.js`:

```js
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
```

---

## Phase 6: User Model

Create `models/User.js`:

```js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    picture: String,
    role: {
      type: String,
      enum: ["student", "faculty", "admin"],
      default: "student",
    },
    universityId: String,
    group: String,
    subject: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
```

---

## Phase 7: Passport Google OAuth Config

Create `config/passport.js`:

```js
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const allowedDomain = process.env.ALLOWED_EMAIL_DOMAIN;

        if (!email) {
          return done(null, false, { message: "No email found from Google" });
        }

        if (!email.endsWith(allowedDomain)) {
          return done(null, false, {
            message: "Only university email accounts are allowed",
          });
        }

        let user = await User.findOne({ email });

        if (!user) {
          user = await User.create({
            googleId: profile.id,
            name: profile.displayName,
            email,
            picture: profile.photos?.[0]?.value,
            role: "student",
          });
        } else if (!user.googleId) {
          user.googleId = profile.id;
          user.picture = profile.photos?.[0]?.value || user.picture;
          await user.save();
        }

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});
```

---

## Phase 8: Auth Routes

Create `routes/authRoutes.js`:

```js
const router = require("express").Router();
const passport = require("passport");

router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=unauthorized_email`,
  }),
  (req, res) => {
    res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
  }
);

router.get("/me", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: "Not logged in" });
  }

  res.json({
    user: req.user,
  });
});

router.get("/logout", (req, res, next) => {
  req.logout((error) => {
    if (error) return next(error);
    res.json({ message: "Logged out successfully" });
  });
});

module.exports = router;
```

---

## Phase 9: Auth Middleware

Create `middleware/authMiddleware.js`:

```js
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }

  return res.status(401).json({ message: "Unauthorized. Please login first." });
};

module.exports = { isAuthenticated };
```

---

## Phase 10: Server Setup

Create/update `server.js`:

```js
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const session = require("express-session");
const passport = require("passport");
const connectDB = require("./config/db");

require("./config/passport");

const authRoutes = require("./routes/authRoutes");

const app = express();

connectDB();

app.use(express.json());

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use("/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({ message: "UConnect MongoDB + Google Auth backend running" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

---

## Phase 11: Frontend Login Button

On the login page, add a Google login button.

Example:

```js
const handleGoogleLogin = () => {
  window.location.href = "http://localhost:5000/auth/google";
};
```

Button:

```jsx
<button onClick={handleGoogleLogin}>
  Continue with Google
</button>
```

---

## Phase 12: Frontend Check Logged-In User

After login, call:

```txt
GET http://localhost:5000/auth/me
```

Use credentials:

```js
fetch("http://localhost:5000/auth/me", {
  credentials: "include",
});
```

If response is 200, user is logged in.

If response is 401, redirect to login.

---

## Phase 13: Test Cases

Test these cases:

```txt
1. Login with @chitkara.edu.in email
Expected: Login successful, user saved in MongoDB

2. Login with normal Gmail
Expected: Rejected and redirected to login with error

3. Open /auth/me after login
Expected: Logged-in user data returned

4. Open /auth/me without login
Expected: 401 unauthorized

5. Logout
Expected: session destroyed / user logged out
```

---

## Phase 14: MongoDB Verification

Open MongoDB Compass.

Check:

```txt
Database: uconnect
Collection: users
```

Expected document:

```js
{
  name: "Student Name",
  email: "student@chitkara.edu.in",
  picture: "google-profile-image-url",
  role: "student"
}
```

---

## Phase 15: Common Errors and Fixes

### Error: redirect_uri_mismatch

Fix:

```txt
Google Console callback URL must exactly match:
http://localhost:5000/auth/google/callback
```

### Error: Cannot GET /auth/google

Fix:

```txt
Make sure auth routes are mounted:
app.use("/auth", authRoutes)
```

### Error: MongoDB not connected

Fix:

```txt
Check MONGO_URI in .env
Make sure MongoDB server is running
If using Atlas, check username, password, and IP allowlist
```

### Error: Login works but frontend does not know user

Fix:

```txt
Use credentials: "include" in frontend fetch
Use cors credentials: true in backend
```

---

## Final Acceptance Criteria

The task is complete when:

```txt
Backend starts on port 5000
MongoDB connects successfully
Google login opens properly
Only @chitkara.edu.in emails can login
Normal emails are rejected
Logged-in users are saved in MongoDB
/auth/me returns current user
Logout works
Frontend login button redirects to Google OAuth
```

---

## Viva Explanation

Say this:

```txt
In UConnect, we use Google OAuth for authentication. The user logs in with Google, and our backend checks whether the email belongs to the university domain. Only @chitkara.edu.in emails are allowed. MongoDB stores the authenticated user profile, including name, email, profile picture, and role. This avoids manual password handling and keeps authentication secure and simple.
```
