const ApiError = require('../utils/ApiError');

module.exports = (err, req, res, next) => {
  const error = err instanceof ApiError ? err : err;
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error.';
  let errors = error.errors;

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Please check the submitted fields.';
    errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'An account with this email already exists.';
    errors = [{ field: Object.keys(error.keyPattern || {})[0] || 'email', message }];
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier.';
  }

  if (statusCode >= 500 && process.env.NODE_ENV === 'production') message = 'Something went wrong.';
  const body = { success: false, message };
  if (errors) body.errors = errors;
  if (statusCode >= 500 && process.env.NODE_ENV !== 'production') body.debug = error.message;
  res.status(statusCode).json(body);
};
