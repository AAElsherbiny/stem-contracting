const mongoose = require('mongoose');
const logger = require('../utils/logger');

// Fail fast instead of waiting when the database is not connected.
mongoose.set('bufferCommands', false);

async function connectDB() {
  if (!process.env.MONGODB_URI) {
    logger.warn('MONGODB_URI is not set; inquiry storage is unavailable.');
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    logger.info('MongoDB connected');
  } catch (error) {
    throw new Error(`MongoDB connection failed: ${error.message}`, { cause: error });
  }
}

module.exports = connectDB;
