# 🔄 Switch to Outlook (No 2-Step Verification Needed!)

## Quick Setup (3 Steps)

### Step 1: Update `.env`

Open `backend/.env` and change:

```env
# Use your Outlook/Hotmail email
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-regular-password
```

**Note:** Use your **regular Outlook password**, NOT an app password!

### Step 2: Replace `sendEmail.js`

**Option A: Rename the file (Recommended)**

```bash
cd backend/utils
mv sendEmail.js sendEmail-gmail.js.backup
mv sendEmail-outlook.js sendEmail.js
```

**Option B: Manual edit**

Open `backend/utils/sendEmail.js` and replace this:

```javascript
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};
```

With this:

```javascript
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: 'smtp-mail.outlook.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};
```

### Step 3: Restart Backend

```bash
cd backend
npm run dev
```

## ✅ Done!

Your backend now sends OTP emails via Outlook - no 2-step verification required!

---

## 🧪 Test It

```bash
curl -X POST http://localhost:5000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

Check your email inbox for the OTP!

---

## 📧 Supported Email Providers

| Provider | 2-Step Required? | Setup Difficulty |
|----------|------------------|------------------|
| Gmail | ✅ Yes | Hard |
| Outlook/Hotmail | ❌ No | **Easy** ⭐ |
| Yahoo | ✅ Yes | Medium |
| SendGrid | ❌ No | Medium |
| Mailtrap | ❌ No | Easy (Testing only) |

**Recommendation:** Use Outlook for the easiest setup!

---

## 🐛 Troubleshooting

### "Invalid login" error

**Possible causes:**
1. Wrong email or password
2. Account locked or requires verification
3. Less secure app access disabled

**Solutions:**
1. Double-check your email and password in `.env`
2. Try logging into Outlook web to verify account status
3. Go to Outlook settings and enable "Let apps that use less secure sign-in access your account"

### Email not received

**Check:**
1. Spam/junk folder
2. Backend console for error messages
3. Email address is correct
4. Backend server is running

---

## 🔄 Switch Back to Gmail

If you want to switch back to Gmail later:

```bash
cd backend/utils
mv sendEmail.js sendEmail-outlook.js.backup
mv sendEmail-gmail.js.backup sendEmail.js
```

Then update `.env` with Gmail credentials.

---

## 💡 Alternative: Use Personal Gmail

If you have a **personal Gmail account** (not university):

1. Use your personal Gmail with App Password
2. Students still login with university email
3. OTPs are sent FROM your personal Gmail TO student emails

The sender and recipient emails don't need to match!

---

**You're all set! 🚀**
