const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);



const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { connectDB, isDatabaseConnected } = require('./config/db');
const { seedIfEmpty } = require('./scripts/seedSampleData');

const adminAuthRoutes = require('./routes/adminAuthRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded product images & PhonePe payment screenshots
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    brand: 'MN Looms',
    databaseConnected: isDatabaseConnected(),
  });
});

// API Routes
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/enquiries', enquiryRoutes);

// Global error handler (including multer file upload errors)
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  if (err.name === 'MulterError' || err.message.includes('image files')) {
    return res.status(400).json({ message: err.message });
  }
  return res.status(500).json({ message: err.message || 'Internal server error.' });
});

async function startServer() {
  const dbConnected = await connectDB();
  if (dbConnected) {
    await seedIfEmpty();
  }

  app.listen(PORT, () => {
    console.log(`MN Looms backend running on http://localhost:${PORT}`);
  });
}

startServer();
