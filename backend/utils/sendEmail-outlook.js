// Import nodemailer for sending emails
const nodemailer = require('nodemailer');

/**
 * Create email transporter using Outlook/Hotmail SMTP
 * NO 2-STEP VERIFICATION REQUIRED!
 */
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: 'smtp-mail.outlook.com',
    port: 587,
    secure: false, // Use TLS
    auth: {
      user: process.env.EMAIL_USER, // your-email@outlook.com
      pass: process.env.EMAIL_PASS, // your regular Outlook password
    },
  });
};

/**
 * Send OTP email to user
 * @param {string} email - Recipient email address
 * @param {string} otp - 6-digit OTP code
 * @returns {Promise} Email send result
 */
const sendOTPEmail = async (email, otp) => {
  try {
    const transporter = createTransporter();

    // Email content
    const mailOptions = {
      from: `"UConnect Portal" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'UConnect Login OTP',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f9f9f9;
            }
            .header {
              background-color: #1976d2;
              color: white;
              padding: 20px;
              text-align: center;
              border-radius: 5px 5px 0 0;
            }
            .content {
              background-color: white;
              padding: 30px;
              border-radius: 0 0 5px 5px;
            }
            .otp-box {
              background-color: #e3f2fd;
              border: 2px dashed #1976d2;
              padding: 20px;
              text-align: center;
              margin: 20px 0;
              border-radius: 5px;
            }
            .otp-code {
              font-size: 32px;
              font-weight: bold;
              color: #1976d2;
              letter-spacing: 5px;
            }
            .footer {
              text-align: center;
              margin-top: 20px;
              font-size: 12px;
              color: #666;
            }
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

    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ OTP email sent successfully via Outlook:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending OTP email:', error);
    throw new Error('Failed to send OTP email');
  }
};

module.exports = { sendOTPEmail };
