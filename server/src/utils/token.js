const jwt = require('jsonwebtoken');

function tokenCookieOptions(nodeEnv) {
  return {
    httpOnly: true,
    secure: nodeEnv === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

function createToken(user, secret, expiresIn) {
  return jwt.sign({ sub: user._id.toString() }, secret, { expiresIn });
}

module.exports = { tokenCookieOptions, createToken };
