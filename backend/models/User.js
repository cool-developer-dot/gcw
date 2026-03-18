const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  email:         { type: String, required: true, unique: true, lowercase: true },
  phone:         { type: String, required: true, unique: true },
  password:      { type: String, required: true, minlength: 8 },
  role:          { type: String, enum: ['user', 'admin'], default: 'user' },
  status:        { type: String, enum: ['active', 'blocked', 'pending'], default: 'pending' },
  isEmailVerified: { type: Boolean, default: false },

  // Wallet
  mainWallet:       { type: Number, default: 0 },
  stakingWallet:    { type: Number, default: 0 },
  referralWallet:   { type: Number, default: 0 },
  withdrawableBalance: { type: Number, default: 0 },
  totalEarned:      { type: Number, default: 0 },
  totalDeposited:   { type: Number, default: 0 },
  totalWithdrawn:   { type: Number, default: 0 },

  // Referral
  referralCode:     { type: String, unique: true },
  referredBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  referralLevel:    { type: Number, default: 0 },

  // OTP
  otp:           { type: String },
  otpExpire:     { type: Date },

  // 2FA
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret:  { type: String },

  // Security
  loginAttempts:  { type: Number, default: 0 },
  lockUntil:      { type: Date },
  lastLogin:      { type: Date },
  lastLoginIP:    { type: String },

}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Generate referral code
userSchema.pre('save', function(next) {
  if (!this.referralCode) {
    this.referralCode = 'GWC' + Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  next();
});

// Compare password
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Check if account is locked
userSchema.methods.isLocked = function() {
  return this.lockUntil && this.lockUntil > Date.now();
};

module.exports = mongoose.model('User', userSchema);
