const Inquiry = require('../models/Inquiry');
const mongoose = require('mongoose');
const AppError = require('../errors/AppError');

async function create(data) {
  if (mongoose.connection.readyState !== 1) {
    throw new AppError(
      'Inquiry submission is temporarily unavailable. Please try again later.',
      503,
      'INQUIRY_STORAGE_UNAVAILABLE'
    );
  }
  return Inquiry.create(data);
}

module.exports = { create };
