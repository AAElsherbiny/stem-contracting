const AppError = require('../errors/AppError');
const logger = require('../utils/logger');

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = getStatus(error);

  if (status >= 500) {
    logger.error('Request failed', { method: req.method, path: req.originalUrl, error: error.message });
  }

  // Only our own messages are shown to visitors, never database or system details.
  const hidden = status >= 500 && !(error instanceof AppError);
  const payload = {
    success: false,
    message: hidden ? 'Something went wrong. Please try again later.' : error.message,
  };
  if (error.code && !hidden) payload.code = error.code;
  res.status(status).json(payload);
}

function getStatus(error) {
  if (error.name === 'ValidationError') return 400;
  return error.status || 500;
}

module.exports = errorHandler;
