const express = require('express');
const Enquiry = require('../models/Enquiry');
const { isDatabaseConnected } = require('../config/db');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

const previewEnquiries = [];

// POST /api/enquiries (Public — no login required)
router.post('/', async (req, res) => {
  try {
    const { mobile = '', name = '', subject = '', message = '' } = req.body;
    const cleanMobile = mobile.replace(/\s+/g, '').trim();

    if (!cleanMobile || cleanMobile.length < 10) {
      return res.status(400).json({ message: 'Please enter a valid mobile number (at least 10 digits).' });
    }
    if (!message.trim()) {
      return res.status(400).json({ message: 'Please enter your enquiry message.' });
    }

    const payload = {
      mobile: cleanMobile,
      name: name.trim(),
      subject: subject.trim() || 'General Textile Enquiry',
      message: message.trim(),
      status: 'New',
    };

    if (!isDatabaseConnected()) {
      const previewItem = {
        ...payload,
        _id: `preview-enq-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      previewEnquiries.unshift(previewItem);
      return res.status(201).json({
        enquiry: previewItem,
        previewMode: true,
        message: 'Enquiry received in Preview Mode. Connect MongoDB Atlas in server/.env to save permanently.',
      });
    }

    const enquiry = await Enquiry.create(payload);
    return res.status(201).json({ enquiry, previewMode: false });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to submit enquiry.' });
  }
});

// GET /api/enquiries (Admin)
router.get('/', protectAdmin, async (req, res) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });
    return res.json({ enquiries });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load enquiries.' });
  }
});

// PUT /api/enquiries/:id (Admin)
router.put('/:id', protectAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['New', 'Contacted', 'Resolved'].includes(status)) {
      return res.status(400).json({ message: 'Invalid enquiry status.' });
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
    return res.json({ enquiry });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update enquiry.' });
  }
});

// DELETE /api/enquiries/:id (Admin)
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
    return res.json({ message: 'Enquiry deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete enquiry.' });
  }
});

module.exports = router;
