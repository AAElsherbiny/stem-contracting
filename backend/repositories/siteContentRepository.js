const mongoose = require('mongoose');
const SiteContent = require('../models/SiteContent');
const AdminProject = require('../models/AdminProject');
const AppError = require('../errors/AppError');

function assertConnected() {
  if (mongoose.connection.readyState !== 1) {
    throw new AppError('Content editing requires a connected database.', 503, 'CONTENT_STORAGE_UNAVAILABLE');
  }
}

async function get() {
  if (mongoose.connection.readyState !== 1) return { ...defaultContent(), configured: false, storageAvailable: false };
  const content = await SiteContent.findOne({ key: 'site' }).lean();
  return content
    ? { ...defaultContent(), ...content, configured: true, storageAvailable: true, stats: content.stats || defaultContent().stats }
    : { ...defaultContent(), configured: false, storageAvailable: true };
}

async function save(patch) {
  assertConnected();
  const content = await SiteContent.findOneAndUpdate({ key: 'site' }, { $set: patch, $setOnInsert: { key: 'site' } }, { new: true, upsert: true, runValidators: true }).lean();
  return { ...defaultContent(), ...content };
}

async function listAdminProjects() {
  if (mongoose.connection.readyState !== 1) return [];
  return AdminProject.find().sort({ createdAt: -1 }).lean();
}

async function findProject(slug) {
  assertConnected();
  return AdminProject.findOne({ slug }).lean();
}

async function createProject(project) {
  assertConnected();
  return AdminProject.create(project);
}

async function updateProject(slug, patch) {
  assertConnected();
  const update = Object.keys(patch).some((key) => key.startsWith('$')) ? patch : { $set: patch };
  return AdminProject.findOneAndUpdate({ slug }, update, { new: true, runValidators: true });
}

async function deleteProject(slug) {
  assertConnected();
  return AdminProject.findOneAndDelete({ slug });
}

function defaultContent() {
  return { logo: null, profile: null, slider: [], story: [null, null], stats: { visible: true, items: [] }, serviceCategoryPhotos: {}, company: null, copy: null, steps: null };
}

async function getServices() {
  if (mongoose.connection.readyState !== 1) return null;
  const content = await SiteContent.findOne({ key: 'site' }).select('services').lean();
  return content?.services ?? null;
}

async function saveServices(services) {
  assertConnected();
  await SiteContent.findOneAndUpdate({ key: 'site' }, { $set: { services }, $setOnInsert: { key: 'site' } }, { upsert: true, runValidators: true });
  return services;
}

module.exports = { assertConnected, get, save, listAdminProjects, findProject, createProject, updateProject, deleteProject, getServices, saveServices, defaultContent };
