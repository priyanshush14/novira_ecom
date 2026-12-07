import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'novira_dev_jwt_secret_change_in_prod';

/**
 * Generates a signed JWT for an authenticated admin/owner user.
 */
export const signToken = (userId) =>
  jwt.sign({ id: userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

/**
 * Verifies Bearer JWT token and attaches the active user to req.user.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid or inactive account' });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired authentication token' });
  }
};

/**
 * Restricts route access to store owner / admin / staff roles.
 */
export const adminOnly = (req, res, next) => {
  if (!req.user || !['owner', 'admin', 'staff'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Admin privileges required' });
  }
  return next();
};
