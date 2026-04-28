// middleware/authMiddleware.js
// Protects routes by verifying the JWT token sent in the Authorization header.
// Usage: add `protect` as middleware to any route that requires authentication.

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // Token arrives as: "Authorization: Bearer <token>"
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorised — no token provided' });
  }

  try {
    // Verify the token signature and expiry using our secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the authenticated user (without password) to req.user
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }

    next(); // Token is valid — continue to the route handler
  } catch (error) {
    return res.status(401).json({ message: 'Not authorised — invalid token' });
  }
};

module.exports = { protect };
