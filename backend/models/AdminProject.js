const mongoose = require('mongoose');

const adminProjectSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  place: { type: String, default: '' },
  text: { type: String, default: '' },
  overview: { type: String, default: '' },
  client: { type: String, default: '' },
  duration: { type: String, default: '' },
  country: { type: String, default: '' },
  type: { type: String, default: '' },
  featured: { type: Boolean, default: false },
  highlights: { type: [String], default: [] },
  photos: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.models.AdminProject || mongoose.model('AdminProject', adminProjectSchema);
