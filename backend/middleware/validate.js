const { body, validationResult } = require('express-validator');

// Validation error handler
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg
    });
  }
  next();
};

// Register validation rules
const registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters')
    .matches(/^[a-zA-Z\s]+$/).withMessage('Name can only contain letters')
    .escape(),

  body('email')
    .trim()
    .isEmail().withMessage('Valid email required')
    .normalizeEmail()
    .isLength({ max: 100 }).withMessage('Email too long'),

  body('phone')
    .trim()
    .notEmpty().withMessage('Phone is required')
    .isLength({ min: 10, max: 15 }).withMessage('Valid phone required')
    .matches(/^[0-9+\-\s]+$/).withMessage('Invalid phone format'),

  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .isLength({ max: 128 }).withMessage('Password too long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must have uppercase, lowercase and number'),

  body('referralCode')
    .optional()
    .trim()
    .isLength({ max: 20 }).withMessage('Invalid referral code')
    .escape(),
];

// Login validation rules
const loginRules = [
  body('email')
    .trim()
    .isEmail().withMessage('Valid email required')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ max: 128 }).withMessage('Invalid password'),
];

// Withdrawal validation rules
const withdrawalRules = [
  body('amount')
    .isFloat({ min: 20, max: 100000 }).withMessage('Amount must be between $20 and $100,000'),

  body('walletAddress')
    .trim()
    .notEmpty().withMessage('Wallet address required')
    .isLength({ min: 20, max: 100 }).withMessage('Invalid wallet address')
    .matches(/^0x[a-fA-F0-9]{40}$/).withMessage('Invalid BEP20 wallet address format'),

  body('network')
    .optional()
    .isIn(['BEP20']).withMessage('Only BEP20 network supported'),
];

// Change password validation
const changePasswordRules = [
  body('currentPassword')
    .notEmpty().withMessage('Current password required'),

  body('newPassword')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
    .isLength({ max: 128 }).withMessage('Password too long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must have uppercase, lowercase and number'),
];

// Deposit validation
const depositRules = [
  body('amount')
    .isFloat({ min: 10, max: 1000000 }).withMessage('Amount must be between $10 and $1,000,000'),

  body('network')
    .optional()
    .isIn(['BEP20']).withMessage('Only BEP20 network supported'),

  body('txnId')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Transaction ID too long')
    .escape(),
];

module.exports = {
  validate,
  registerRules,
  loginRules,
  withdrawalRules,
  changePasswordRules,
  depositRules,
};