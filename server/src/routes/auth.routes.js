const express = require('express');
const rateLimit = require('express-rate-limit');
const validate = require('../middleware/validate');
const validators = require('../validators/auth.validators');

module.exports = (controller, auth) => {
  const router = express.Router();
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message: 'Too many attempts. Please try again later.' },
  });
  router.post('/register', authLimiter, validators.register, validate, controller.register);
  router.post('/login', authLimiter, validators.login, validate, controller.login);
  router.post(
    '/forgot-password',
    authLimiter,
    validators.forgotPassword,
    validate,
    controller.forgotPassword,
  );
  router.post(
    '/reset-password',
    authLimiter,
    validators.resetPassword,
    validate,
    controller.resetPassword,
  );
  router.post('/logout', controller.logout);
  router.get('/me', auth, controller.me);
  return router;
};
