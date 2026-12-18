const mongoose = require('mongoose');

const siteContentSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: 'site' },
  slider: { type: [String], default: [] },
  story: { type: [String], default: [null, null] },
  logo: { type: String, default: null },
  profile: { type: String, default: null },
  stats: { type: mongoose.Schema.Types.Mixed, default: { visible: true, items: [] } },
  services: { type: [mongoose.Schema.Types.Mixed], default: null },
  serviceCategoryPhotos: { type: mongoose.Schema.Types.Mixed, default: {} },
  company: { type: mongoose.Schema.Types.Mixed, default: null },
  copy: { type: mongoose.Schema.Types.Mixed, default: null },
  steps: { type: [mongoose.Schema.Types.Mixed], default: null },
}, { timestamps: true });

module.exports = mongoose.models.SiteContent || mongoose.model('SiteContent', siteContentSchema);
