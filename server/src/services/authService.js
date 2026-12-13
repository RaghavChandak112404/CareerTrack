const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { env } = require('../config/env');
const { ROLES } = require('../utils/constants');
const AppError = require('../utils/AppError');

/**
 * Generates a signed JWT for a user.
 * @param {Object} user
 * @returns {string}
 */
function generateToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

/**
 * Returns HTTP-only cookie options tailored to the current environment.
 * @returns {import('express').CookieOptions}
 */
function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}

/**
 * Registers a new user with the default USER role.
 * @param {{ name: string, email: string, password: string }} data
 */
async function registerUser({ name, email, password }) {
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: ROLES.USER, // Always enforce default role on registration
  });

  const token = generateToken(user);
  return { user, token };
}

/**
 * Authenticates a user by email and password.
 * @param {{ email: string, password: string }} credentials
 */
async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const token = generateToken(user);
  // Convert to safe JSON object without password
  const safeUser = user.toJSON();
  return { user: safeUser, token };
}

module.exports = {
  generateToken,
  getAuthCookieOptions,
  registerUser,
  loginUser,
};
