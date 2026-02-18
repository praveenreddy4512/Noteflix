// middleware/auth.js
const jwt = require('jsonwebtoken');
const config = require('../../config');

const auth = (req, res, next) => {
  try {
    // read Authorization header and remove "Bearer "
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token provided, authorization denied' });
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);
    req.user = decoded; // decoded payload (e.g., { id, role, iat, exp })
    return next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({ message: 'Token is not valid' });
  }
};

const adminAuth = (req, res, next) => {
  // ensure req.user exists (auth middleware should run first)
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
  }
  next();
};

module.exports = { auth, adminAuth };
