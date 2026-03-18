const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Commission rates for 10 levels
const fs = require('fs');
const path = require('path');
const commissionFile = path.join(__dirname, '../level-commissions.json');
const LEVEL_COMMISSIONS = fs.existsSync(commissionFile)
  ? JSON.parse(fs.readFileSync(commissionFile, 'utf8'))
  : [10, 1, 0.7, 0.6, 0.5, 0.4, 0.3, 0.3, 0.2, 0.1];

// ── GET /api/referral/team ───────────────────────
router.get('/team', protect, async (req, res) => {
  try {
    // Direct team (level 1)
    const directTeam = await User.find({ referredBy: req.user._id })
      .select('name email referralCode status mainWallet stakingWallet createdAt');

    res.json({ success: true, directTeam, totalDirect: directTeam.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/referral/stats ──────────────────────
router.get('/stats', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const directCount = await User.countDocuments({ referredBy: req.user._id });
    const activeDirectCount = await User.countDocuments({ referredBy: req.user._id, status: 'active' });

    res.json({
      success: true,
      referralCode: user.referralCode,
      referralLink: `${process.env.CLIENT_URL}/register?ref=${user.referralCode}`,
      directReferrals: directCount,
      activeDirectReferrals: activeDirectCount,
      totalReferralEarned: user.referralWallet,
      levelCommissions: LEVEL_COMMISSIONS.map((rate, i) => ({ level: i + 1, rate: `${rate}%` }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Helper: Distribute referral commission up 10 levels
const distributeReferralCommission = async (userId, rewardAmount) => {
  try {
    let currentUserId = userId;
    for (let level = 0; level < 10; level++) {
      const currentUser = await User.findById(currentUserId);
      if (!currentUser || !currentUser.referredBy) break;

      const referrer = await User.findById(currentUser.referredBy);
      if (!referrer) break;

      const commission = (rewardAmount * LEVEL_COMMISSIONS[level]) / 100;
      referrer.referralWallet += commission;
      referrer.withdrawableBalance += commission;
      referrer.totalEarned += commission;
      await referrer.save();

      currentUserId = referrer._id;
    }
  } catch (err) {
    console.error('Referral commission error:', err.message);
  }
};

module.exports = router;
module.exports.distributeReferralCommission = distributeReferralCommission;
