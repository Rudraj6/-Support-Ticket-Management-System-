const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { tokenCookieOptions, createToken } = require('../utils/token');
const { createResetToken, hashResetToken } = require('../utils/resetToken');
const sendPasswordResetEmail = require('../utils/passwordResetEmail');

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

function createAuthController(config, sendEmail = sendPasswordResetEmail) {
  return {
    register: asyncHandler(async (req, res) => {
      const user = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        role: 'user',
      });
      res.status(201).json({ success: true, data: { user: publicUser(user) } });
    }),
    forgotPassword: asyncHandler(async (req, res) => {
      const user = await User.findOne({ email: req.body.email });
      if (user) {
        const { token, tokenHash } = createResetToken();
        user.passwordResetToken = tokenHash;
        user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();
        const resetUrl = `${config.clientUrl}/reset-password/${token}`;
        await sendEmail({ email: user.email, resetUrl, config });
      }
      // Keep the response identical for known and unknown emails to protect account privacy.
      res.json({
        success: true,
        data: { message: 'If an account exists for that email, a reset link has been sent.' },
      });
    }),
    resetPassword: asyncHandler(async (req, res) => {
      const user = await User.findOne({
        passwordResetToken: hashResetToken(req.body.token),
        passwordResetExpires: { $gt: new Date() },
      }).select('+passwordResetToken +passwordResetExpires');
      if (!user) throw new ApiError(400, 'This password reset link is invalid or has expired.');
      user.password = req.body.password;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
      res.json({ success: true, data: { message: 'Password updated. You can now sign in.' } });
    }),
    login: asyncHandler(async (req, res) => {
      const user = await User.findOne({ email: req.body.email }).select('+password');
      if (!user || !(await user.comparePassword(req.body.password)))
        throw new ApiError(401, 'Invalid email or password.');
      const token = createToken(user, config.jwtSecret, config.jwtExpiresIn);
      res.cookie('token', token, tokenCookieOptions(config.nodeEnv));
      res.json({ success: true, data: { user: publicUser(user) } });
    }),
    logout: asyncHandler(async (req, res) => {
      const options = tokenCookieOptions(config.nodeEnv);
      delete options.maxAge;
      res.clearCookie('token', options);
      res.json({ success: true, data: { message: 'You have been logged out.' } });
    }),
    me: asyncHandler(async (req, res) =>
      res.json({ success: true, data: { user: publicUser(req.user) } }),
    ),
  };
}

module.exports = { createAuthController, publicUser };
