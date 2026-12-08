const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Enquiry = require('../models/Enquiry');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/admin/dashboard
router.get('/', protectAdmin, async (req, res) => {
  try {
    const [
      totalProducts,
      lowStockProducts,
      totalCategories,
      totalOrders,
      pendingVerifications,
      newEnquiries,
      recentOrders,
      allNonCancelledOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ stock: { $lte: 20 } }),
      Category.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ paymentMethod: 'PHONEPE_QR', paymentStatus: 'Pending Verification' }),
      Enquiry.countDocuments({ status: 'New' }),
      Order.find().sort({ createdAt: -1 }).limit(6),
      Order.find({ orderStatus: { $ne: 'Cancelled' } }).select('totalAmount paymentMethod paymentStatus'),
    ]);

    const verifiedRevenue = allNonCancelledOrders.reduce((sum, order) => {
      if (order.paymentMethod === 'COD' || order.paymentStatus === 'Verified') {
        return sum + order.totalAmount;
      }
      return sum;
    }, 0);

    return res.json({
      stats: {
        totalProducts,
        lowStockProducts,
        totalCategories,
        totalOrders,
        pendingVerifications,
        newEnquiries,
        verifiedRevenue,
      },
      recentOrders,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load dashboard overview.' });
  }
});

module.exports = router;
