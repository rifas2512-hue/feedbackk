const express = require('express');
const bcrypt = require('bcryptjs');
const { signToken, verifyToken } = require('../utils/token');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

const createTokenPair = async (user) => {
  const accessToken = signToken({ id: user.id, email: user.email, role: user.role }, 'access');
  const refreshToken = signToken({ id: user.id, email: user.email, role: user.role }, 'refresh');

  await User.update({ refreshToken }, { where: { id: user.id } });

  return { accessToken, refreshToken };
};

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters long' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await User.findOne({ where: { email: normalizedEmail } });

  if (existing) {
    return res.status(409).json({ message: 'User already exists' });
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password,
    role: 'user',
  });

  const tokens = await createTokenPair(user);

  return res.status(201).json({
    message: 'User registered successfully',
    user: user.toJSON(),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ where: { email: normalizedEmail } });

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const isValid = await user.comparePassword(password);

  if (!isValid) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const tokens = await createTokenPair(user);

  return res.json({
    message: 'Login successful',
    user: user.toJSON(),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  });
});

router.post('/refresh-token', async (req, res) => {
  const { refreshToken } = req.body || {};

  if (!refreshToken) {
    return res.status(400).json({ message: 'Refresh token required' });
  }

  try {
    const decoded = verifyToken(refreshToken, 'refresh');
    const user = await User.findByPk(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const tokens = await createTokenPair(user);
    return res.json({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    return res.status(401).json({ message: 'Refresh token expired or invalid' });
  }
});

router.get('/me', protect, async (req, res) => {
  return res.json({ user: req.user });
});

router.post('/logout', protect, async (req, res) => {
  await User.update({ refreshToken: null }, { where: { id: req.user.id } });
  return res.json({ message: 'Logged out successfully' });
});

module.exports = router;
