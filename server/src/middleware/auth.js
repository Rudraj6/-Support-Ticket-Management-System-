const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

module.exports = (secret) =>
  asyncHandler(async (req, res, next) => {
    const token = req.cookies && req.cookies.token;
    if (!token) throw new ApiError(401, 'Please log in to continue.');
    let payload;
    try {
      payload = jwt.verify(token, secret);
    } catch {
      throw new ApiError(401, 'Your session has expired. Please log in again.');
    }
    const user = await User.findById(payload.sub);
    if (!user) throw new ApiError(401, 'Your session is no longer valid. Please log in again.');
    req.user = user;
    next();
  });
