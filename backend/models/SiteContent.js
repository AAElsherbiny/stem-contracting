const mongoose = require('mongoose');

const siteContentSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: 'site' },
  slider: { type: [String], default: [] },
  story: { type: [String], default: [null, null] },
  logo: { type: String, default: null },
  profile: { type: String, default: null },
  hiddenProjects: { type: [String], default: [] },
  stats: { type: mongoose.Schema.Types.Mixed, default: { visible: true, items: [] } },
}, { timestamps: true });

module.exports = mongoose.models.SiteContent || mongoose.model('SiteContent', siteContentSchema);
