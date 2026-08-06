# UConnect Backend

Simple Node.js + Express backend for UConnect portal with MongoDB integration.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

The `.env` file is already configured with:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/uconnect
```

### 4. Configure Email (for OTP)

**Important:** You need to set up Gmail App Password for OTP emails to work.

1. Open `backend/.env`
2. Update these values:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-char-app-password
```

**How to get Gmail App Password:**
1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Enable **2-Step Verification** (Security section)
3. Go to **Security** → **App passwords**
4. Generate a new app password for "Mail"
5. Copy the 16-character password (no spaces)
6. Paste it in `.env` as `EMAIL_PASS`

### 5. Start MongoDB

Make sure MongoDB Compass is running and connected to `mongodb://127.0.0.1:27017`

### 6. Start the Server

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000`

## 📚 API Endpoints

### Health Check
```
GET /api/health
```
Returns server status

### Get All Users
```
GET /api/users
```
Returns all users from the database

### Get User by ID
```
GET /api/users/:id
```
Returns a single user by MongoDB ID

### Get Users by Group
```
GET /api/users/group/:group
```
Example: `GET /api/users/group/G17`
Returns all users in the specified group

### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "studentId": "2410991309",
  "email": "harjot1309.becse24@chitkara.edu.in"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "User found. Please request OTP.",
  "data": {
    "email": "harjot1309.becse24@chitkara.edu.in",
    "name": "Harjot Singh"
  }
}
```

### Send OTP
```
POST /api/auth/send-otp
Content-Type: application/json

{
  "email": "harjot1309.becse24@chitkara.edu.in"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully to your email"
}
```

### Verify OTP
```
POST /api/auth/verify-otp
Content-Type: application/json

{
  "email": "harjot1309.becse24@chitkara.edu.in",
  "otp": "123456"
}
```

**Success Response:**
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

## 📁 Project Structure

```
backend/
├── config/
│   └── db.js              # MongoDB connection
├── controllers/
│   ├── userController.js  # User business logic
│   └── authController.js  # OTP authentication logic
├── models/
│   ├── User.js            # User schema
│   └── Otp.js             # OTP schema
├── routes/
│   └── userRoutes.js      # API routes
├── utils/
│   └── sendEmail.js       # Email service (Nodemailer)
├── .env                   # Environment variables
├── .gitignore            # Git ignore file
├── server.js             # Main server file
├── package.json          # Dependencies
└── README.md             # This file
```

## 🗄️ Database Schema

**Collection:** `users`

**Fields:**
- `name` (String, required)
- `studentId` (String, required, unique)
- `email` (String, required, unique)
- `group` (String)
- `subject` (String)
- `role` (String: 'student' or 'faculty')
- `createdAt` (Date, auto-generated)
- `updatedAt` (Date, auto-generated)

## 🔧 Testing the API

### Using curl:

```bash
# Health check
curl http://localhost:5000/api/health

# Get all users
curl http://localhost:5000/api/users

# Get users by group
curl http://localhost:5000/api/users/group/G17

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"studentId":"2410991309","email":"harjot1309.becse24@chitkara.edu.in"}'
```

### Using Browser:
- Open `http://localhost:5000/api/health`
- Open `http://localhost:5000/api/users`

## 🔗 Frontend Integration

The backend is configured to accept requests from `http://localhost:5173` (Vite default port).

If your frontend runs on a different port, update the CORS configuration in `server.js`:

```javascript
app.use(cors({
  origin: 'http://localhost:YOUR_PORT',
  credentials: true,
}));
```

## 📝 Notes

- Make sure MongoDB is running before starting the server
- The server uses nodemon in development for auto-restart on file changes
- All API responses follow a consistent format with `success`, `message`, and `data` fields
- Errors are logged to the console for debugging

## Local development improvements (added)

- If `MONGO_URI` is not set and `NODE_ENV=development`, the server will start an in-memory MongoDB (mongodb-memory-server) automatically so you can run the backend without a local Mongo installation.
- Google OAuth registration is skipped when `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` are not provided to avoid startup crashes.
- The server will attempt nearby ports if the configured port is already in use to reduce EADDRINUSE crashes during development.
- See `.env.example` for recommended environment variables.
