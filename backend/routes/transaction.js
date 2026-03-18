const express = require('express');
const router = express.Router();
const { Transaction } = require('../models/Finance');
const { protect } = require('../middleware/auth');

// ── GET /api/transaction/history ─────────────────
router.get('/history', protect, async (req, res) => {
  try {
    const { type, page = 1, limit = 20, startDate, endDate } = req.query;
    let query = { user: req.user._id };
    if (type) query.type = type;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    const transactions = await Transaction.find(query).sort({ createdAt: -1 }).limit(parseInt(limit)).skip((page - 1) * limit);
    const total = await Transaction.countDocuments(query);
    res.json({ success: true, transactions, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
