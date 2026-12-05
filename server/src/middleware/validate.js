const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result
      .array()
      .map(({ path, param, msg }) => ({ field: path || param, message: msg }));
    return next(new ApiError(400, 'Please check the submitted fields.', errors));
  }
  next();
};
