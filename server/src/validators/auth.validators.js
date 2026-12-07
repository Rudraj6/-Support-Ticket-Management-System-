const { body } = require('express-validator');

const register = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('password')
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be between 8 and 72 characters.'),
];

const forgotPassword = [
  body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
];

const resetPassword = [
  body('token')
    .isString()
    .isLength({ min: 64, max: 64 })
    .withMessage('Reset link is invalid or expired.'),
  body('password')
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be between 8 and 72 characters.'),
];

const login = [
  body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required.'),
];

module.exports = { register, login, forgotPassword, resetPassword };
