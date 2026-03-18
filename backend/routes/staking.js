const express = require('express');
const router = express.Router();
const Staking = require('../models/Staking');
const User = require('../models/User');
const { Transaction } = require('../models/Finance');
const { protect } = require('../middleware/auth');

// Staking plans config
const PLANS = {
  Starter:  { min: 50,   max: 499,   dailyRate: 1.5, duration: 30 },
  Silver:   { min: 500,  max: 1999,  dailyRate: 2.0, duration: 45 },
  Gold:     { min: 2000, max: 4999,  dailyRate: 2.5, duration: 60 },
  Platinum: { min: 5000, max: 99999, dailyRate: 3.0, duration: 80 },
};

// ── POST /api/staking/stake ──────────────────────
router.post('/stake', protect, async (req, res) => {
  try {
    const { plan, amount, compounding } = req.body;
    const planConfig = PLANS[plan];
    if (!planConfig) return res.status(400).json({ success: false, message: 'Invalid plan' });
    if (amount < planConfig.min || amount > planConfig.max) {
      return res.status(400).json({ success: false, message: `Amount must be between $${planConfig.min} and $${planConfig.max}` });
    }

    const user = await User.findById(req.user._id);
    if (user.mainWallet < amount) return res.status(400).json({ success: false, message: 'Insufficient wallet balance' });

    const dailyReward = (amount * planConfig.dailyRate) / 100;
    const endDate = new Date(Date.now() + planConfig.duration * 24 * 60 * 60 * 1000);

    const staking = await Staking.create({
      user: user._id, plan, amount,
      dailyRate: planConfig.dailyRate,
      duration: planConfig.duration,
      totalReturn: dailyReward * planConfig.duration,
      dailyReward, endDate, compounding: compounding || false
    });

    // Deduct from wallet
    user.mainWallet -= amount;
    user.stakingWallet += amount;
    await user.save();

    // Log transaction
    await Transaction.create({ user: user._id, type: 'stake', amount, note: `Staked on ${plan} plan`, ref: staking._id.toString() });

    res.status(201).json({ success: true, message: 'Staked successfully', staking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/staking/my-stakes ───────────────────
router.get('/my-stakes', protect, async (req, res) => {
  try {
    const stakes = await Staking.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, stakes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/staking/unstake/:id ────────────────
router.post('/unstake/:id', protect, async (req, res) => {
  try {
    const staking = await Staking.findOne({ _id: req.params.id, user: req.user._id });
    if (!staking) return res.status(404).json({ success: false, message: 'Stake not found' });
    if (staking.status !== 'active') return res.status(400).json({ success: false, message: 'Stake is not active' });

    const isCompleted = new Date() >= staking.endDate;
    const penalty = isCompleted ? 0 : (staking.amount * staking.earlyUnstakePenalty) / 100;
    const refund = staking.amount - penalty;

    staking.status = 'cancelled';
    await staking.save();

    const user = await User.findById(req.user._id);
    user.mainWallet += refund;
    user.stakingWallet -= staking.amount;
    await user.save();

    await Transaction.create({ user: user._id, type: 'unstake', amount: refund, note: `Early unstake - penalty: $${penalty}` });

    res.json({ success: true, message: `Unstaked. Received: $${refund}`, penalty, refund });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/staking/plans ───────────────────────
router.get('/plans', (req, res) => {
  res.json({ success: true, plans: PLANS });
});

module.exports = router;
