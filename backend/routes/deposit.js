const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { Deposit, Transaction } = require('../models/Finance');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// ── Cloudinary Config ────────────────────────────
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ── Multer + Cloudinary Storage ──────────────────
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'gwc-deposits',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 1000, crop: 'limit' }],
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'));
  },
});

// ── POST /api/deposit/manual ─────────────────────
router.post('/manual', protect, upload.single('screenshot'), async (req, res) => {
  try {
    const { amount, network, txnId } = req.body;
    if (!amount || amount < 10) return res.status(400).json({ success: false, message: 'Minimum deposit is $10' });

    const deposit = await Deposit.create({
      user: req.user._id,
      amount: parseFloat(amount),
      network,
      txnId,
      screenshot: req.file ? req.file.path : null,  // Cloudinary URL
      method: 'manual'
    });

    res.status(201).json({ success: true, message: 'Deposit submitted. Waiting for admin approval.', deposit });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/deposit/history ─────────────────────
router.get('/history', protect, async (req, res) => {
  try {
    const deposits = await Deposit.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, deposits });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;