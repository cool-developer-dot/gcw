const mongoose = require('mongoose');

// ── Deposit Model ────────────────────────────────
const depositSchema = new mongoose.Schema({
  user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:     { type: Number, required: true },
  network:    { type: String, enum: ['TRC20', 'BEP20'], required: true },
  txnId:      { type: String },
  screenshot: { type: String }, // file path
  method:     { type: String, enum: ['manual', 'auto'], default: 'manual' },
  status:     { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  adminNote:  { type: String },
  approvedAt: { type: Date },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// ── Withdrawal Model ─────────────────────────────
const withdrawalSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:      { type: Number, required: true },
  fee:         { type: Number, default: 2 },
  netAmount:   { type: Number, required: true },
  network:     { type: String, enum: ['TRC20', 'BEP20'], required: true },
  walletAddress: { type: String, required: true },
  txnId:       { type: String },
  status:      { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  adminNote:   { type: String },
  approvedAt:  { type: Date },
  approvedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// ── Transaction Model ────────────────────────────
const transactionSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:    { type: String, enum: ['deposit', 'withdrawal', 'staking_reward', 'referral_bonus', 'stake', 'unstake'], required: true },
  amount:  { type: Number, required: true },
  balance: { type: Number }, // balance after transaction
  note:    { type: String },
  ref:     { type: String }, // reference ID
  status:  { type: String, enum: ['completed', 'pending', 'failed'], default: 'completed' },
}, { timestamps: true });

module.exports = {
  Deposit:     mongoose.model('Deposit', depositSchema),
  Withdrawal:  mongoose.model('Withdrawal', withdrawalSchema),
  Transaction: mongoose.model('Transaction', transactionSchema),
};
