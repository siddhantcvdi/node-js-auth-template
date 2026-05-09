import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import { successResponse, errorResponse } from '../utils/response.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

/**
 * POST /api/v1/auth/register
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return errorResponse(res, { statusCode: 409, message: 'Email already in use' });
  }

  const user = await User.create({ name, email, password });
  const token = signToken(user._id);

  return successResponse(res, {
    statusCode: 201,
    message: 'Registered successfully',
    data: { token, user: { id: user._id, name: user.name, email: user.email } },
  });
});

/**
 * POST /api/v1/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return errorResponse(res, { statusCode: 401, message: 'Invalid email or password' });
  }

  const token = signToken(user._id);

  return successResponse(res, {
    message: 'Logged in successfully',
    data: { token, user: { id: user._id, name: user.name, email: user.email } },
  });
});

/**
 * GET /api/v1/auth/me
 * Protected — returns the currently authenticated user.
 */
export const getMe = asyncHandler(async (req, res) => {
  return successResponse(res, {
    message: 'Current user',
    data: { user: req.user },
  });
});
