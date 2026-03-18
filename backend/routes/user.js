const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// ── GET /api/user/profile ────────────────────────
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -otp -otpExpire');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/user/profile ────────────────────────
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (phone) user.phone = phone;
    await user.save();
    res.json({ success: true, message: 'Profile updated', user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/user/change-password ────────────────
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is wrong' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/user/wallet ─────────────────────────
router.get('/wallet', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('mainWallet stakingWallet referralWallet withdrawableBalance totalEarned totalDeposited totalWithdrawn');
    res.json({ success: true, wallet: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
// ── GET /api/user/today-stats ─────────────────────
router.get('/today-stats', protect, async (req, res) => {
  try {
    const { Transaction } = require('../models/Finance');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayTxns = await Transaction.find({
      user: req.user._id,
      createdAt: { $gte: today, $lt: tomorrow }
    });

    const todayStakingEarning = todayTxns
      .filter(t => t.type === 'staking_reward')
      .reduce((sum, t) => sum + t.amount, 0);

    const todayReferralEarning = todayTxns
      .filter(t => t.type === 'referral_bonus')
      .reduce((sum, t) => sum + t.amount, 0);

    const todayDeposit = todayTxns
      .filter(t => t.type === 'deposit')
      .reduce((sum, t) => sum + t.amount, 0);

    const todayWithdrawal = todayTxns
      .filter(t => t.type === 'withdrawal')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const todayTotalEarning = todayStakingEarning + todayReferralEarning;

    res.json({
      success: true,
      today: {
        totalEarning: todayTotalEarning,
        stakingEarning: todayStakingEarning,
        referralEarning: todayReferralEarning,
        deposit: todayDeposit,
        withdrawal: todayWithdrawal,
        txnCount: todayTxns.length,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
module.exports = router;
