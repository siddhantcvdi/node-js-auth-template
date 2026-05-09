import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import { errorResponse } from '../utils/response.js';

/**
 * protect — verifies the Bearer JWT and attaches the user to req.user.
 * Usage: router.post('/', protect, controller)
 */
export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return errorResponse(res, { statusCode: 401, message: 'Not authenticated — provide a Bearer token' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return errorResponse(res, { statusCode: 401, message: 'User no longer exists' });
    }
    next();
  } catch {
    return errorResponse(res, { statusCode: 401, message: 'Invalid or expired token' });
  }
});
