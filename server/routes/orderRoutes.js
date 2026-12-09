const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { isDatabaseConnected } = require('../config/db');
const { sampleProducts } = require('../data/sampleProducts');
const { protectAdmin } = require('../middleware/authMiddleware');
const { uploadPaymentScreenshot } = require('../middleware/uploadMiddleware');

const router = express.Router();

// Temporary in-memory store used ONLY when MongoDB is not configured yet
const previewOrders = [];

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `MNL-${datePart}-${randomPart}`;
}

// POST /api/orders (Public — no customer login required)
router.post('/', uploadPaymentScreenshot.single('paymentScreenshot'), async (req, res) => {
  try {
    const { customerName = '', mobile = '', address = '', note = '', paymentMethod, items } = req.body;

    const cleanMobile = mobile.replace(/\s+/g, '').trim();
    const cleanName = customerName.trim();
    if (!cleanMobile || cleanMobile.length < 10) {
      return res.status(400).json({ message: 'Please provide a valid mobile number (at least 10 digits).' });
    }
    if (!cleanName) {
      return res.status(400).json({ message: 'Please provide your name.' });
    }

    if (!['PHONEPE_QR', 'COD'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Please select a valid payment method (PhonePe QR or Cash on Delivery).' });
    }

    if (paymentMethod === 'PHONEPE_QR' && !req.file) {
      return res.status(400).json({
        message: 'Please upload your PhonePe payment screenshot to place a PhonePe QR order.',
      });
    }

    let parsedItems = [];
    try {
      parsedItems = typeof items === 'string' ? JSON.parse(items) : items;
    } catch (e) {
      return res.status(400).json({ message: 'Invalid order items format.' });
    }

    if (!Array.isArray(parsedItems) || parsedItems.length === 0) {
      return res.status(400).json({ message: 'Your order must contain at least one fabric item.' });
    }

    const dbConnected = isDatabaseConnected();
    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of parsedItems) {
      const qty = Math.max(1, Number(item.quantity || 1));
      let product = null;

      if (dbConnected && /^[0-9a-fA-F]{24}$/.test(String(item.productId))) {
        product = await Product.findById(item.productId);
      } else if (!dbConnected) {
        product = sampleProducts.find((p) => p._id === item.productId);
      }

      if (!product) {
        return res.status(400).json({ message: `Product not found: ${item.name || item.productId}` });
      }

      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        });
      }

      verifiedItems.push({
        productId: String(product._id),
        name: product.name,
        price: product.price,
        unit: product.unit || 'per meter',
        quantity: qty,
        image: product.image,
      });

      totalAmount += product.price * qty;
    }

    const screenshotPath = req.file ? `/uploads/payments/${req.file.filename}` : '';

    // Never auto-verify PhonePe payments when a screenshot is uploaded; admin verifies manually
    const paymentStatus = paymentMethod === 'PHONEPE_QR' ? 'Pending Verification' : 'Cash on Delivery';

    const orderPayload = {
      orderNumber: generateOrderNumber(),
      customerName: cleanName,
      mobile: cleanMobile,
      address: address.trim(),
      note: note.trim(),
      items: verifiedItems,
      totalAmount,
      paymentMethod,
      paymentScreenshot: screenshotPath,
      paymentStatus,
      orderStatus: 'Pending',
    };

    if (!dbConnected) {
      const previewOrder = {
        ...orderPayload,
        _id: `preview-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      previewOrders.unshift(previewOrder);
      return res.status(201).json({
        order: previewOrder,
        previewMode: true,
        message: 'Order placed in Preview Mode. Connect MongoDB Atlas in server/.env to persist orders.',
      });
    }

    // Deduct stock in MongoDB
    for (const item of verifiedItems) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
    }

    const order = await Order.create(orderPayload);
    return res.status(201).json({ order, previewMode: false });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to place order.' });
  }
});

// GET /api/orders/track/:orderNumber (Public order lookup for confirmation screen)
router.get('/track/:orderNumber', async (req, res) => {
  try {
    const { orderNumber } = req.params;
    if (!isDatabaseConnected()) {
      const found = previewOrders.find((o) => o.orderNumber === orderNumber);
      if (!found) return res.status(404).json({ message: 'Order not found.' });
      return res.json({ order: found, previewMode: true });
    }

    const order = await Order.findOne({ orderNumber });
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    return res.json({ order, previewMode: false });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to retrieve order.' });
  }
});

// GET /api/orders (Admin)
router.get('/', protectAdmin, async (req, res) => {
  try {
    const { paymentStatus = '', orderStatus = '' } = req.query;
    const filter = {};
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    if (orderStatus) filter.orderStatus = orderStatus;

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch orders.' });
  }
});

// PUT /api/orders/:id/verify-payment (Admin manually verifies or rejects PhonePe payment)
router.put('/:id/verify-payment', protectAdmin, async (req, res) => {
  try {
    const { paymentStatus, adminRemarks = '' } = req.body;
    if (!['Verified', 'Rejected', 'Pending Verification'].includes(paymentStatus)) {
      return res.status(400).json({ message: 'Invalid payment verification status.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    order.paymentStatus = paymentStatus;
    order.adminRemarks = adminRemarks.trim();
    order.verifiedAt = paymentStatus === 'Verified' ? new Date() : null;

    if (paymentStatus === 'Verified' && order.orderStatus === 'Pending') {
      order.orderStatus = 'Confirmed';
    }

    await order.save();
    return res.json({ order });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update payment verification status.' });
  }
});

// PUT /api/orders/:id/status (Admin updates order fulfillment status)
router.put('/:id/status', protectAdmin, async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Processing', 'Dispatched', 'Delivered', 'Cancelled'];
    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    return res.json({ order });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update order status.' });
  }
});

module.exports = router;
