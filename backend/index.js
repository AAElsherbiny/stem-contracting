require('dotenv').config();
const { loadConfig } = require('./config/env');
const logger = require('./utils/logger');
const connectDB = require('./config/db');
const { createApp } = require('./app');

let config;
try {
  config = loadConfig();
} catch (error) {
  logger.error('Invalid server configuration', { error: error.message, code: error.code });
  process.exit(1);
}

const app = createApp({
  allowedOrigins: config.allowedOrigins,
  trustProxy: config.trustProxy,
});

app.listen(config.port, () => {
  logger.info('Server started', { port: config.port });
});

async function connectWithRetry() {
  if (!config.mongodbUri) {
    logger.warn('MONGODB_URI is not set; inquiry and content storage are unavailable.');
    return;
  }

  let delayMs = 1000;
  while (true) {
    try {
      await connectDB();
      return;
    } catch (error) {
      logger.error('MongoDB connection failed; retrying', { error: error.message, retryInMs: delayMs });
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      delayMs = Math.min(delayMs * 2, 30000);
    }
  }
}

connectWithRetry().catch((error) => {
  logger.error('Database connection monitor failed', { error: error.message });
});
