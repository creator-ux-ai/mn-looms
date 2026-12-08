const mongoose = require('mongoose');

/**
 * Connects to MongoDB if a valid MONGODB_URI is configured.
 * If MONGODB_URI is missing or still has the placeholder value,
 * the server stays running in Sample/Preview Mode so beginners
 * can test the storefront immediately before connecting MongoDB Atlas.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri === 'your_mongodb_connection_string') {
    console.log('------------------------------------------------------------');
    console.log('MongoDB URI not configured yet.');
    console.log('Running in Preview Mode with realistic sample fabrics.');
    console.log('Add your MONGODB_URI in server/.env to enable full database storage.');
    console.log('------------------------------------------------------------');
    return false;
  }

  try {
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    console.log('Continuing in Preview Mode until a valid MONGODB_URI is provided.');
    return false;
  }
}

function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isDatabaseConnected };
