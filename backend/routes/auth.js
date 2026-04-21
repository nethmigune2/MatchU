const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { generateOTP, sendVerificationEmail, sendPasswordResetEmail } = require('../utils/emailService');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// ─── REGISTER ────────────────────────────────────────────────────────────────
// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, interests, faculty, year } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required' });

    if (name.trim().length < 2)
      return res.status(400).json({ message: 'Name must be at least 2 characters' });

    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      // If already registered but not verified — resend OTP
      if (!existingUser.isVerified) {
        const otp = generateOTP();
        existingUser.verificationOTP = otp;
        existingUser.verificationOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
        await existingUser.save();
        await sendVerificationEmail(email, existingUser.name, otp);
        return res.status(400).json({ message: 'Email already registered but not verified. A new code has been sent to your email.' });
      }
      return res.status(400).json({ message: 'Email already registered. Please login.' });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const user = await User.create({
      name,
      email,
      password,
      interests: interests || [],
      faculty,
      year,
      isVerified: false,
      verificationOTP: otp,
      verificationOTPExpiry: otpExpiry,
    });

    // Send verification email
    await sendVerificationEmail(email, name, otp);

    res.status(201).json({
      message: 'Registration successful! Please check your email for the verification code.',
      email: user.email,
      requiresVerification: true,
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ─── VERIFY EMAIL ─────────────────────────────────────────────────────────────
// POST /api/auth/verify-email
router.post('/verify-email', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp)
      return res.status(400).json({ message: 'Email and verification code are required' });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: 'User not found' });

    if (user.isVerified)
      return res.status(400).json({ message: 'Email already verified. Please login.' });

    // Check OTP
    if (user.verificationOTP !== otp)
      return res.status(400).json({ message: 'Invalid verification code. Please check your email.' });

    // Check expiry
    if (new Date() > user.verificationOTPExpiry)
      return res.status(400).json({ message: 'Verification code has expired. Please register again.' });

    // Mark as verified
    user.isVerified = true;
    user.verificationOTP = null;
    user.verificationOTPExpiry = null;
    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      interests: user.interests,
      profilePhoto: user.profilePhoto,
      token: generateToken(user._id),
      message: 'Email verified successfully! Welcome to MatchU 🎉',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── RESEND VERIFICATION OTP ──────────────────────────────────────────────────
// POST /api/auth/resend-verification
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Email already verified' });

    const otp = generateOTP();
    user.verificationOTP = otp;
    user.verificationOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendVerificationEmail(email, user.name, otp);
    res.json({ message: 'New verification code sent to your email' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── LOGIN ────────────────────────────────────────────────────────────────────
// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });

    // Check if email is verified
    if (!user.isVerified) {
      // Resend OTP
      const otp = generateOTP();
      user.verificationOTP = otp;
      user.verificationOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();
      await sendVerificationEmail(email, user.name, otp);

      return res.status(403).json({
        message: 'Please verify your email first. A new code has been sent.',
        requiresVerification: true,
        email: user.email,
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      interests: user.interests,
      profilePhoto: user.profilePhoto,
      isAdmin: user.isAdmin,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── FORGOT PASSWORD ──────────────────────────────────────────────────────────
// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const user = await User.findOne({ email });
    // Always return success to prevent email enumeration
    if (!user) {
      return res.json({ message: 'If this email exists, a reset code has been sent.' });
    }

    const otp = generateOTP();
    user.resetPasswordOTP = otp;
    user.resetPasswordOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendPasswordResetEmail(email, user.name, otp);
    res.json({ message: 'Password reset code sent to your email.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── VERIFY RESET OTP ─────────────────────────────────────────────────────────
// POST /api/auth/verify-reset-otp
router.post('/verify-reset-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.resetPasswordOTP !== otp)
      return res.status(400).json({ message: 'Invalid reset code' });
    if (new Date() > user.resetPasswordOTPExpiry)
      return res.status(400).json({ message: 'Reset code has expired. Please request a new one.' });

    res.json({ message: 'Code verified. You can now set a new password.', valid: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── RESET PASSWORD ───────────────────────────────────────────────────────────
// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.resetPasswordOTP !== otp)
      return res.status(400).json({ message: 'Invalid reset code' });
    if (new Date() > user.resetPasswordOTPExpiry)
      return res.status(400).json({ message: 'Reset code has expired. Please request a new one.' });

    user.password = newPassword;
    user.resetPasswordOTP = null;
    user.resetPasswordOTPExpiry = null;
    await user.save();

    res.json({ message: 'Password reset successful! You can now login.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

