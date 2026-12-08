const mongoose = require('mongoose');

let lastConnectionError = '';

/**
 * Connects to MongoDB if a valid MONGODB_URI is configured.
 * If MONGODB_URI is missing or still has the placeholder value,
 * the server stays running in Sample/Preview Mode so beginners
 * can test the storefront immediately before connecting MongoDB Atlas.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri === 'your_mongodb_connection_string') {
    lastConnectionError = 'MONGODB_URI environment variable is not set.';
    console.log('------------------------------------------------------------');
    console.log('MongoDB URI not configured yet.');
    console.log('Running in Preview Mode with realistic sample sarees.');
    console.log('Add your MONGODB_URI in server/.env (or hosting Environment Variables).');
    console.log('------------------------------------------------------------');
    return false;
  }

  try {
    await mongoose.connect(uri);
    lastConnectionError = '';
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    lastConnectionError = error.message || 'Failed to connect to MongoDB.';
    console.error('MongoDB connection error:', error.message);
    console.log('Continuing in Preview Mode until a valid MONGODB_URI is reachable.');
    return false;
  }
}

function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

function getDbError() {
  return lastConnectionError;
}

module.exports = { connectDB, isDatabaseConnected, getDbError };
