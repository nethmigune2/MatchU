const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Gmail App Password (not your real password)
  },
});

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send verification email
const sendVerificationEmail = async (toEmail, userName, otp) => {
  const mailOptions = {
    from: `"MatchU Campus" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Verify your MatchU account',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin:0;padding:0;background:#080812;font-family:'Segoe UI',Arial,sans-serif;">
        <div style="max-width:520px;margin:40px auto;background:#0F0F1A;border-radius:20px;overflow:hidden;border:1px solid rgba(124,58,237,0.2);">
          
          <!-- Header -->
          <div style="background:linear-gradient(135deg,#7C3AED,#EC4899);padding:32px;text-align:center;">
            <h1 style="color:#fff;margin:0;font-size:28px;font-weight:800;letter-spacing:-1px;">MatchU</h1>
            <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">Campus Buddy Finder</p>
          </div>

          <!-- Body -->
          <div style="padding:40px 32px;">
            <h2 style="color:#F8F8FF;font-size:22px;font-weight:700;margin:0 0 12px;">Hi ${userName}! 👋</h2>
            <p style="color:rgba(248,248,255,0.6);font-size:15px;line-height:1.6;margin:0 0 32px;">
              Welcome to MatchU! Please verify your email address to complete your registration and start finding event buddies.
            </p>

            <!-- OTP Box -->
            <div style="background:rgba(124,58,237,0.1);border:1px solid rgba(124,58,237,0.3);border-radius:16px;padding:28px;text-align:center;margin:0 0 32px;">
              <p style="color:rgba(248,248,255,0.5);font-size:13px;font-weight:600;letter-spacing:2px;margin:0 0 12px;">YOUR VERIFICATION CODE</p>
              <div style="letter-spacing:12px;font-size:42px;font-weight:800;color:#A78BFA;font-family:'Courier New',monospace;">${otp}</div>
              <p style="color:rgba(248,248,255,0.35);font-size:12px;margin:16px 0 0;">This code expires in <strong style="color:#F59E0B;">10 minutes</strong></p>
            </div>

            <p style="color:rgba(248,248,255,0.4);font-size:13px;line-height:1.6;margin:0;">
              If you didn't create a MatchU account, you can safely ignore this email.
            </p>
          </div>

          <!-- Footer -->
          <div style="padding:20px 32px;border-top:1px solid rgba(255,255,255,0.06);text-align:center;">
            <p style="color:rgba(248,248,255,0.2);font-size:12px;margin:0;">© 2026 MatchU · SLIIT Campus Platform</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};

// Send password reset email
const sendPasswordResetEmail = async (toEmail, userName, otp) => {
  const mailOptions = {
    from: `"MatchU Campus" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Reset your MatchU password',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin:0;padding:0;background:#080812;font-family:'Segoe UI',Arial,sans-serif;">
        <div style="max-width:520px;margin:40px auto;background:#0F0F1A;border-radius:20px;overflow:hidden;border:1px solid rgba(239,68,68,0.2);">
          
          <!-- Header -->
          <div style="background:linear-gradient(135deg,#EF4444,#EC4899);padding:32px;text-align:center;">
            <h1 style="color:#fff;margin:0;font-size:28px;font-weight:800;letter-spacing:-1px;">MatchU</h1>
            <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">Password Reset Request</p>
          </div>

          <!-- Body -->
          <div style="padding:40px 32px;">
            <h2 style="color:#F8F8FF;font-size:22px;font-weight:700;margin:0 0 12px;">Hi ${userName}! 🔐</h2>
            <p style="color:rgba(248,248,255,0.6);font-size:15px;line-height:1.6;margin:0 0 32px;">
              We received a request to reset your MatchU password. Use the code below to set a new password.
            </p>

            <!-- OTP Box -->
            <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.25);border-radius:16px;padding:28px;text-align:center;margin:0 0 32px;">
              <p style="color:rgba(248,248,255,0.5);font-size:13px;font-weight:600;letter-spacing:2px;margin:0 0 12px;">YOUR RESET CODE</p>
              <div style="letter-spacing:12px;font-size:42px;font-weight:800;color:#FCA5A5;font-family:'Courier New',monospace;">${otp}</div>
              <p style="color:rgba(248,248,255,0.35);font-size:12px;margin:16px 0 0;">This code expires in <strong style="color:#F59E0B;">10 minutes</strong></p>
            </div>

            <div style="background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.2);border-radius:10px;padding:16px;margin:0 0 24px;">
              <p style="color:#FCD34D;font-size:13px;margin:0;">⚠️ If you didn't request a password reset, please ignore this email. Your password will not be changed.</p>
            </div>
          </div>

          <!-- Footer -->
          <div style="padding:20px 32px;border-top:1px solid rgba(255,255,255,0.06);text-align:center;">
            <p style="color:rgba(248,248,255,0.2);font-size:12px;margin:0;">© 2026 MatchU · SLIIT Campus Platform</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { generateOTP, sendVerificationEmail, sendPasswordResetEmail };
