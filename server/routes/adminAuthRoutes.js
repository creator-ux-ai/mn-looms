const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { isDatabaseConnected, getDbError } = require('../config/db');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

function signToken(adminId) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === 'your_secret_key') {
    throw new Error('Please configure a secure JWT_SECRET in server/.env before creating or logging into admin accounts.');
  }
  return jwt.sign({ id: adminId }, secret, { expiresIn: '7d' });
}

// GET /api/admin/auth/setup-status
router.get('/setup-status', async (req, res) => {
  try {
    const dbConnected = isDatabaseConnected();
    if (!dbConnected) {
      return res.json({
        dbConnected: false,
        adminExists: false,
        reason: getDbError() || 'Database not connected.',
      });
    }
    const count = await Admin.countDocuments();
    return res.json({ dbConnected: true, adminExists: count > 0 });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to check admin setup status.' });
  }
});

// POST /api/admin/auth/setup (One-time secure creation of the first admin)
router.post('/setup', async (req, res) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({
        message: 'MongoDB is not connected. Add your MONGODB_URI in server/.env first.',
      });
    }

    const existingAdminCount = await Admin.countDocuments();
    if (existingAdminCount > 0) {
      return res.status(403).json({
        message: 'Admin setup is already complete. Please log in with your admin credentials.',
      });
    }

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await Admin.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    });

    const token = signToken(admin._id);

    return res.status(201).json({
      message: 'First admin account created successfully.',
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create admin account.' });
  }
});

// POST /api/admin/auth/login
router.post('/login', async (req, res) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({
        message: 'MongoDB is not connected. Add your MONGODB_URI in server/.env to enable admin login.',
      });
    }

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter both email and password.' });
    }

    const admin = await Admin.findOne({ email: email.trim().toLowerCase() });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(admin._id);

    return res.json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Login failed.' });
  }
});

// GET /api/admin/auth/me
router.get('/me', protectAdmin, (req, res) => {
  return res.json({ admin: req.admin });
});

module.exports = router;
