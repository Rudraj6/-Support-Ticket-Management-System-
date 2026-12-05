const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { tokenCookieOptions, createToken } = require('../utils/token');

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

function createAuthController(config) {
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
