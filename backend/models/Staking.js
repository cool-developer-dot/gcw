const mongoose = require('mongoose');

const stakingSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan:        { type: String, enum: ['Starter', 'Silver', 'Gold', 'Platinum'], required: true },
  amount:      { type: Number, required: true },
  dailyRate:   { type: Number, required: true }, // percentage e.g. 1.5
  duration:    { type: Number, required: true }, // days
  totalReturn: { type: Number, required: true }, // total expected return
  earnedSoFar: { type: Number, default: 0 },
  dailyReward: { type: Number, required: true }, // $ amount per day
  startDate:   { type: Date, default: Date.now },
  endDate:     { type: Date, required: true },
  lastRewardDate: { type: Date, default: Date.now },
  status:      { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  compounding: { type: Boolean, default: false },
  earlyUnstakePenalty: { type: Number, default: 10 }, // percentage
}, { timestamps: true });

module.exports = mongoose.model('Staking', stakingSchema);
