const { validate, registerRules, loginRules } = require('../middleware/validate');
const express = require('express');
const nodemailer = require('nodemailer').default || require('nodemailer');
const router = express.Router();
const User = require('../models/User');
const { generateToken, generateOTP, protect } = require('../middleware/auth');

// Email sender helper
const sendEmail = async (to, subject, html) => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });
  await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, html });
};

// ── POST /api/auth/register ──────────────────────
router.post('/register', registerRules, validate, async (req, res) => {
  try {
    const { name, email, phone, password, referralCode } = req.body;

    // Check existing
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res.status(400).json({ success: false, message: existingUser.email === email ? 'Email already registered' : 'Phone already registered' });
    }

    // Find referrer
    let referredBy = null;
    if (referralCode) {
      const referrer = await User.findOne({ referralCode });
      if (referrer) referredBy = referrer._id;
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    const user = await User.create({ name, email, phone, password, referredBy, otp, otpExpire, status: 'pending' });

    // Send OTP email
    try {
      await sendEmail(email, 'GWC - Email Verification OTP', `
        <div style="font-family:Arial;max-width:500px;margin:0 auto;background:#0a0f1e;padding:30px;border-radius:12px;">
          <h2 style="color:#1a6fd4;">Global Wealth Community</h2>
          <p style="color:#fff;">Your OTP verification code is:</p>
          <div style="background:#1a6fd4;color:#fff;font-size:32px;font-weight:bold;text-align:center;padding:20px;border-radius:8px;letter-spacing:8px;">${otp}</div>
          <p style="color:#999;font-size:12px;">This OTP expires in 10 minutes.</p>
        </div>
      `);
    } catch (emailErr) {
      console.log('Email error (check .env settings):', emailErr.message);
    }

    res.status(201).json({ success: true, message: 'OTP sent to email', userId: user._id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/auth/verify-otp ────────────────────
router.post('/verify-otp', async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.otp !== otp) return res.status(400).json({ success: false, message: 'Invalid OTP' });
    if (user.otpExpire < Date.now()) return res.status(400).json({ success: false, message: 'OTP expired' });

    user.isEmailVerified = true;
    user.status = 'active';
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();

    const token = generateToken(user._id);
    res.json({ success: true, message: 'Email verified successfully', token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/auth/login ─────────────────────────
router.post('/login', loginRules, validate, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    if (user.isLocked()) return res.status(423).json({ success: false, message: 'Account temporarily locked. Try again later.' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      if (user.loginAttempts >= 5) { user.lockUntil = new Date(Date.now() + 30 * 60 * 1000); }
      await user.save();
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isEmailVerified) return res.status(401).json({ success: false, message: 'Please verify your email first' });
    if (user.status === 'blocked') return res.status(403).json({ success: false, message: 'Account is blocked. Contact support.' });

    user.loginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLogin = new Date();
    user.lastLoginIP = req.ip;
    await user.save();

    const token = generateToken(user._id);
    res.json({
      success: true, token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, referralCode: user.referralCode, mainWallet: user.mainWallet, withdrawableBalance: user.withdrawableBalance }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/auth/forgot-password ──────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: 'Email not found' });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpire = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    try {
      await sendEmail(email, 'GWC - Password Reset OTP', `<p>Your password reset OTP: <strong>${otp}</strong> (expires in 10 min)</p>`);
    } catch (e) { console.log('Email error:', e.message); }

    res.json({ success: true, message: 'Password reset OTP sent to email' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/auth/reset-password ───────────────
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user || user.otp !== otp || user.otpExpire < Date.now()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }
    user.password = newPassword;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/auth/me ─────────────────────────────
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;
