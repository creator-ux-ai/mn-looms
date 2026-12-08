const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

/**
 * Protects admin-only API routes using a Bearer JWT token.
 */
async function protectAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized. Please log in as admin.' });
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET;

    if (!secret || secret === 'your_secret_key') {
      return res.status(500).json({ message: 'JWT_SECRET is not configured on the server.' });
    }

    const decoded = jwt.verify(token, secret);
    const admin = await Admin.findById(decoded.id).select('-password');

    if (!admin) {
      return res.status(401).json({ message: 'Admin account not found or token invalid.' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Session expired or invalid token. Please log in again.' });
  }
}

module.exports = { protectAdmin };
