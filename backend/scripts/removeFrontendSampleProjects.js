require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const AdminProject = require('../models/AdminProject');
const SiteContent = require('../models/SiteContent');
const media = require('../repositories/mediaRepository');

const sampleSlugs = [
  'al-noor-residence-towers',
  'construction-projects',
  'corniche-business-hub',
  'delta-secondary-school',
  'electrical-services',
  'harbor-substation-upgrade',
  'school',
  'smouha-clinic-fit-out',
  'solar-yard-phase-1',
  'villa',
];

async function main() {
  if (!process.env.MONGODB_URI?.trim()) throw new Error('Set MONGODB_URI in backend/.env.');
  await connectDB();

  const samples = await AdminProject.find({ slug: { $in: sampleSlugs } }).lean();
  const ids = samples.map((project) => project._id);
  if (ids.length) await AdminProject.deleteMany({ _id: { $in: ids } });

  const remainingProjects = await AdminProject.find({}, 'photos').lean();
  const content = await SiteContent.findOne({ key: 'site' }, 'logo profile slider story').lean();
  const referencedMedia = new Set([
    ...(content ? [content.logo, content.profile, ...(content.slider || []), ...(content.story || [])] : []),
    ...remainingProjects.flatMap((project) => project.photos || []),
  ].filter(Boolean).map(String));
  let removedMedia = 0;
  for (const project of samples) {
    for (const id of project.photos || []) {
      if (!referencedMedia.has(String(id)) && await media.remove(id)) removedMedia += 1;
    }
  }

  const updated = await SiteContent.updateOne({ key: 'site' }, { $set: { stats: { visible: false, items: [] } } });
  process.stdout.write(`Removed ${ids.length} sample projects and ${removedMedia} unreferenced sample photos; cleared imported sample statistics${updated.matchedCount ? '' : ' (no site settings record found)'}.\n`);
}

main().catch((error) => {
  process.stderr.write(`Sample content cleanup failed: ${error.message}\n`);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
