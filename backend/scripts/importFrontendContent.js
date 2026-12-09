require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const SiteContent = require('../models/SiteContent');

async function main() {
  if (!process.env.MONGODB_URI?.trim()) throw new Error('Set MONGODB_URI in backend/.env before initializing site content.');
  await connectDB();
  const content = await SiteContent.findOne({ key: 'site' });
  if (content) {
    process.stdout.write('Site settings already exist; nothing was changed.\n');
    return;
  }
  await SiteContent.create({ key: 'site', stats: { visible: false, items: [] } });
  process.stdout.write('Initialized empty site settings. Add approved content through the admin panel.\n');
}

main().catch((error) => {
  process.stderr.write(`Site content initialization failed: ${error.message}\n`);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
