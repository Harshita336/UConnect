# 📧 Alternative Email Services (No 2-Step Verification Required)

Since your university email has 2-Step Verification disabled, here are alternative solutions:

---

## ✅ Option 1: Use Personal Gmail (Recommended)

If you have a **personal Gmail account** (not university), you can use that:

1. Use your personal Gmail for sending OTPs
2. Students still login with their university email
3. OTPs are sent FROM your personal Gmail TO student university emails

**Setup:**
```env
EMAIL_USER=your-personal-gmail@gmail.com
EMAIL_PASS=your-app-password
```

**Note:** The sender email doesn't need to match the recipient email!

---

## ✅ Option 2: Outlook/Hotmail (No App Password Needed)

Microsoft Outlook/Hotmail works without App Passwords!

### Setup Steps:

1. Create a free Outlook account at https://outlook.com (if you don't have one)
2. Update `backend/.env`:

```env
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-regular-password
```

3. Update `backend/utils/sendEmail.js`:

Replace the transporter configuration with:

```javascript
const createTransporter = () => {
  return nodemailer.createTransport({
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

**That's it!** No 2-Step Verification needed.

---

## ✅ Option 3: SendGrid (Free Tier - 100 emails/day)

SendGrid is a professional email service with a free tier.

### Setup Steps:

1. **Sign up:** https://signup.sendgrid.com/
2. **Verify your email**
3. **Create API Key:**
   - Go to Settings > API Keys
   - Click "Create API Key"
   - Name it "UConnect Backend"
   - Select "Full Access"
   - Copy the API key

4. **Install SendGrid package:**
```bash
cd backend
npm install @sendgrid/mail
```

5. **Update `backend/.env`:**
```env
SENDGRID_API_KEY=your-api-key-here
EMAIL_FROM=your-verified-email@example.com
```

6. **Replace `backend/utils/sendEmail.js`:**

```javascript
const sgMail = require('@sendgrid/mail');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendOTPEmail = async (email, otp) => {
  try {
    const msg = {
      to: email,
      from: process.env.EMAIL_FROM,
      subject: 'UConnect Login OTP',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #1976d2; color: white; padding: 20px; text-align: center; }
            .otp-box { background-color: #e3f2fd; border: 2px dashed #1976d2; padding: 20px; text-align: center; margin: 20px 0; }
            .otp-code { font-size: 32px; font-weight: bold; color: #1976d2; letter-spacing: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎓 UConnect Portal</h1>
            </div>
            <div style="padding: 30px; background-color: white;">
              <h2>Login Verification Code</h2>
              <p>Your OTP code is:</p>
              <div class="otp-box">
                <div class="otp-code">${otp}</div>
              </div>
              <p><strong>Valid for 5 minutes.</strong></p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await sgMail.send(msg);
    console.log('✅ OTP email sent via SendGrid');
    return { success: true };
  } catch (error) {
    console.error('❌ SendGrid error:', error);
    throw new Error('Failed to send OTP email');
  }
};

module.exports = { sendOTPEmail };
```

---

## ✅ Option 4: Mailtrap (Development/Testing Only)

Perfect for testing without sending real emails!

### Setup Steps:

1. **Sign up:** https://mailtrap.io/
2. **Get credentials:**
   - Go to Email Testing > Inboxes
   - Click on your inbox
   - Copy SMTP credentials

3. **Update `backend/.env`:**
```env
MAILTRAP_HOST=smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USER=your-username
MAILTRAP_PASS=your-password
```

4. **Update `backend/utils/sendEmail.js`:**

```javascript
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.MAILTRAP_HOST,
    port: process.env.MAILTRAP_PORT,
    auth: {
      user: process.env.MAILTRAP_USER,
      pass: process.env.MAILTRAP_PASS,
    },
  });
};
```

**Note:** Emails won't actually be delivered - they'll appear in your Mailtrap inbox for testing.

---

## ✅ Option 5: Ethereal Email (Instant Testing - No Signup)

Perfect for quick testing without any signup!

### Setup:

1. **Update `backend/utils/sendEmail.js`:**

```javascript
const nodemailer = require('nodemailer');

const sendOTPEmail = async (email, otp) => {
  try {
    // Create test account automatically
    let testAccount = await nodemailer.createTestAccount();

    const transporter = nodemailer.createTransporter({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const info = await transporter.sendMail({
      from: '"UConnect Portal" <noreply@uconnect.edu>',
      to: email,
      subject: 'UConnect Login OTP',
      html: `
        <h2>Your OTP Code</h2>
        <p style="font-size: 32px; font-weight: bold; color: #1976d2;">${otp}</p>
        <p>Valid for 5 minutes.</p>
      `,
    });

    console.log('✅ Preview URL:', nodemailer.getTestMessageUrl(info));
    return { success: true };
  } catch (error) {
    console.error('❌ Error:', error);
    throw new Error('Failed to send OTP email');
  }
};

module.exports = { sendOTPEmail };
```

**Note:** Check the console for a preview URL to see the email!

---

## 🎯 Recommended Solution

### For Development/Testing:
**Use Outlook** (Option 2) - Easiest, no signup needed if you have Outlook

### For Production:
**Use SendGrid** (Option 3) - Professional, reliable, free tier available

---

## 📝 Quick Setup: Outlook (Easiest)

1. **Update `backend/.env`:**
```env
EMAIL_USER=your-outlook-email@outlook.com
EMAIL_PASS=your-outlook-password
```

2. **Update `backend/utils/sendEmail.js`:**

Find this line:
```javascript
service: 'gmail',
```

Replace with:
```javascript
host: 'smtp-mail.outlook.com',
port: 587,
secure: false,
```

3. **Restart backend:**
```bash
cd backend
npm run dev
```

**Done!** No 2-Step Verification needed.

---

## 🔧 Complete Outlook Configuration

Here's the complete updated `sendEmail.js` for Outlook:

```javascript
const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransporter({
    host: 'smtp-mail.outlook.com',
    port: 587,
    secure: false, // Use TLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendOTPEmail = async (email, otp) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"UConnect Portal" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'UConnect Login OTP',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; }
            .header { background-color: #1976d2; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background-color: white; padding: 30px; border-radius: 0 0 5px 5px; }
            .otp-box { background-color: #e3f2fd; border: 2px dashed #1976d2; padding: 20px; text-align: center; margin: 20px 0; border-radius: 5px; }
            .otp-code { font-size: 32px; font-weight: bold; color: #1976d2; letter-spacing: 5px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎓 UConnect Portal</h1>
            </div>
            <div class="content">
              <h2>Login Verification Code</h2>
              <p>Hello,</p>
              <p>You have requested to login to UConnect Portal. Please use the following OTP to complete your login:</p>
              
              <div class="otp-box">
                <div class="otp-code">${otp}</div>
              </div>
              
              <p><strong>This OTP is valid for 5 minutes.</strong></p>
              <p>If you did not request this code, please ignore this email.</p>
              
              <div class="footer">
                <p>This is an automated email. Please do not reply.</p>
                <p>&copy; ${new Date().getFullYear()} UConnect Portal. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        UConnect Portal - Login Verification
        
        Your OTP code is: ${otp}
        
        This OTP is valid for 5 minutes.
        
        If you did not request this code, please ignore this email.
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ OTP email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending OTP email:', error);
    throw new Error('Failed to send OTP email');
  }
};

module.exports = { sendOTPEmail };
```

---

## 🐛 Troubleshooting

### Outlook: "Invalid login"
- Make sure you're using your regular Outlook password (not an app password)
- Check if your account is locked or requires verification

### SendGrid: "Sender not verified"
- You need to verify your sender email in SendGrid dashboard
- Go to Settings > Sender Authentication

### Mailtrap: Emails not showing
- Check the correct inbox in Mailtrap dashboard
- Emails appear instantly, no delay

---

## ✅ My Recommendation

**Use Outlook** - It's the easiest solution that works immediately without any special setup!

Just update your `.env` and `sendEmail.js` as shown above, and you're good to go! 🚀
