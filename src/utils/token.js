const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');

const signToken = (payload, type = 'access') => {
  const secret = type === 'refresh' ? authConfig.jwtRefreshSecret : authConfig.jwtSecret;
  const expiresIn = type === 'refresh' ? authConfig.jwtRefreshExpire : authConfig.jwtExpire;

  return jwt.sign(payload, secret, { expiresIn });
};

const verifyToken = (token, type = 'access') => {
  const secret = type === 'refresh' ? authConfig.jwtRefreshSecret : authConfig.jwtSecret;
  return jwt.verify(token, secret);
};

module.exports = { signToken, verifyToken };
