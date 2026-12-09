const logger = require('../utils/logger');

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = getStatus(error);

  if (status >= 500) {
    logger.error('Request failed', { method: req.method, path: req.originalUrl, error: error.message });
  }

  const payload = {
    success: false,
    message: status >= 500 && !error.code ? 'Something went wrong. Please try again later.' : error.message,
  };
  if (error.code) payload.code = error.code;
  res.status(status).json(payload);
}

function getStatus(error) {
  if (error.name === 'ValidationError') return 400;
  return error.status || 500;
}

module.exports = errorHandler;
