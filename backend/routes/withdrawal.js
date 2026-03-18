const { validate, withdrawalRules } = require('../middleware/validate');
const express = require('express');
const router = express.Router();
const { Withdrawal, Transaction } = require('../models/Finance');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const WITHDRAWAL_FEE = 2;
const MIN_WITHDRAWAL = 20;

// ── POST /api/withdrawal/request ─────────────────
router.post('/request', protect, withdrawalRules, validate, async (req, res) => {
  try {
    const { amount, network, walletAddress } = req.body;
    if (!amount || amount < MIN_WITHDRAWAL) return res.status(400).json({ success: false, message: `Minimum withdrawal is $${MIN_WITHDRAWAL}` });
    if (!walletAddress) return res.status(400).json({ success: false, message: 'Wallet address is required' });

    const user = await User.findById(req.user._id);
    if (user.withdrawableBalance < amount) return res.status(400).json({ success: false, message: 'Insufficient withdrawable balance' });

    const netAmount = amount - WITHDRAWAL_FEE;
    const withdrawal = await Withdrawal.create({
      user: user._id, amount, fee: WITHDRAWAL_FEE, netAmount, network, walletAddress
    });

    // Hold funds
    user.withdrawableBalance -= amount;
    await user.save();

    await Transaction.create({ user: user._id, type: 'withdrawal', amount: -amount, note: `Withdrawal request - net: $${netAmount}`, ref: withdrawal._id.toString(), status: 'pending' });

    res.status(201).json({ success: true, message: 'Withdrawal request submitted. Processing in 24-48 hours.', withdrawal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/withdrawal/history ──────────────────
router.get('/history', protect, async (req, res) => {
  try {
    const withdrawals = await Withdrawal.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, withdrawals });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
