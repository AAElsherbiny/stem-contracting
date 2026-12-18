const repository = require('../repositories/siteContentRepository');
const media = require('../repositories/mediaRepository');
const AppError = require('../errors/AppError');
const defaultCompany = require('../data/company');
const defaultSteps = [
  { title: 'Understand', text: 'We listen, ask the right questions and define success together.' },
  { title: 'Plan', text: 'We turn the brief into a clear, buildable plan.' },
  { title: 'Build', text: 'Our team delivers with care, coordination and quality.' },
  { title: 'Support', text: 'We stay accountable through handover and beyond.' },
];

const MAX_STATS = 12;
const allowedMime = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'application/pdf']);

async function getPublicContent(req) {
  const content = await repository.get();
  const projects = (await repository.listAdminProjects()).map((project) => toPublicProject(project, content, req));
  return {
    configured: content.configured,
    storageAvailable: content.storageAvailable,
    logo: assetUrl(req, content.logo),
    profile: assetUrl(req, content.profile),
    slider: content.slider.map((id) => assetUrl(req, id)).filter(Boolean),
    story: [1, 2].map((slot) => assetUrl(req, content.story[slot - 1])),
    stats: content.stats || { visible: true, items: [] },
    serviceCategoryPhotos: Object.fromEntries(Object.entries(content.serviceCategoryPhotos || {}).map(([category, ids]) => [category, (ids || []).slice(0, 1).map((id) => assetUrl(req, id)).filter(Boolean)])),
    company: { ...defaultCompany, ...(content.company || {}) },
    copy: content.copy || {},
    steps: content.steps || defaultSteps,
    projects,
  };
}

function assetUrl(req, id) {
  if (!id) return null;
  return `${req.protocol}://${req.get('host')}/api/media/${id}`;
}

function toPublicProject({ _id, __v, ...project }, content, req) {
  return {
    ...project,
    id: project.slug,
    editable: content.storageAvailable,
    photos: (project.photos || []).map((id) => assetUrl(req, id)),
  };
}

async function saveStats(input) {
  const items = (Array.isArray(input?.items) ? input.items : []).slice(0, MAX_STATS).map((item) => ({
    value: String(item?.value ?? '').trim().slice(0, 32),
    label: String(item?.label ?? '').trim().slice(0, 80),
  })).filter((item) => item.value || item.label);
  return repository.save({ stats: { visible: Boolean(input?.visible), items } });
}

async function saveSite(input = {}) {
  const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
  if (!isObject(input.company) || !isObject(input.copy) || !Array.isArray(input.steps)) throw new AppError('Company and copy must be JSON objects, and steps must be an array.', 400, 'INVALID_SITE_CONTENT');
  if (JSON.stringify(input).length > 100000) throw new AppError('Site content must be under 100 KB.', 413, 'SITE_CONTENT_TOO_LARGE');
  const steps = input.steps.slice(0, 8).map((step) => ({ title: String(step?.title || '').trim().slice(0, 100), text: String(step?.text || '').trim().slice(0, 500) })).filter((step) => step.title || step.text);
  await repository.save({ company: input.company, copy: input.copy, steps });
}

async function uploadAsset(req, slot = null) {
  const contentType = req.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (!allowedMime.has(contentType)) throw new AppError('Use a JPG, PNG, WEBP, GIF, AVIF image or PDF.', 415, 'UNSUPPORTED_MEDIA_TYPE');
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) throw new AppError('The image is empty.', 400, 'EMPTY_UPLOAD');
  if (req.body.length > 25 * 1024 * 1024) throw new AppError('Image must be 25 MB or smaller.', 413, 'UPLOAD_TOO_LARGE');
  const created = await media.create(req.body, `${Date.now()}.${extension(contentType)}`, contentType);
  if (slot?.type === 'slider') {
    const content = await repository.get();
    await repository.save({ slider: [...content.slider, created.id] });
  } else if (slot?.type === 'story') {
    const content = await repository.get();
    const story = [...content.story];
    const index = slot.number - 1;
    const oldId = story[index];
    story[index] = created.id;
    await repository.save({ story });
    if (oldId) await media.remove(oldId);
  } else if (slot?.type === 'logo' || slot?.type === 'profile') {
    const content = await repository.get();
    const oldId = content[slot.type];
    await repository.save({ [slot.type]: created.id });
    if (oldId) await media.remove(oldId);
  } else if (slot?.type === 'project') {
    const project = await repository.updateProject(slot.slug, { $push: { photos: created.id } });
    if (!project) { await media.remove(created.id); throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND'); }
  } else if (slot?.type === 'service-category') {
    const content = await repository.get();
    const photoMap = content.serviceCategoryPhotos || {};
    const photos = photoMap[slot.category] || [];
    await repository.save({ serviceCategoryPhotos: { ...photoMap, [slot.category]: [created.id] } });
    await Promise.all(photos.map((id) => media.remove(id)));
  }
  return created.id;
}

async function removeAsset(id, context = {}) {
  if (context.type === 'slider') {
    const content = await repository.get();
    await repository.save({ slider: content.slider.filter((item) => item !== id) });
  } else if (context.type === 'story') {
    const content = await repository.get();
    const story = [...content.story];
    story[context.number - 1] = null;
    await repository.save({ story });
  } else if (context.type === 'logo' || context.type === 'profile') {
    const content = await repository.get();
    await repository.save({ [context.type]: null });
  } else if (context.type === 'project') {
    const current = await repository.findProject(context.slug);
    if (!current) throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND');
    if (!current.photos.includes(id)) throw new AppError('Image not found.', 404, 'MEDIA_NOT_FOUND');
    await repository.updateProject(context.slug, { $pull: { photos: id } });
    return media.remove(id);
  } else if (context.type === 'service-category') {
    const content = await repository.get();
    const photoMap = { ...(content.serviceCategoryPhotos || {}) };
    const photos = photoMap[context.category] || [];
    if (!photos.includes(id)) throw new AppError('Photo not found.', 404, 'MEDIA_NOT_FOUND');
    delete photoMap[context.category];
    await repository.save({ serviceCategoryPhotos: photoMap });
    return Promise.all(photos.map((photo) => media.remove(photo)));
  }
  return media.remove(id);
}

function cleanProject(input = {}) {
  const text = (key, max = 4000) => String(input[key] ?? '').trim().slice(0, max);
  const title = text('title', 160);
  if (!title) throw new AppError('A project name is required.', 400, 'INVALID_PROJECT');
  const slug = title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || `project-${Date.now()}`;
  return {
    slug, title, category: text('category', 100) || 'Other', place: text('place', 180), text: text('text'),
    overview: text('overview'), client: text('client', 180), duration: text('duration', 80),
    highlights: Array.isArray(input.highlights) ? input.highlights.map((item) => String(item).trim().slice(0, 120)).filter(Boolean).slice(0, 30) : [],
  };
}

async function createProject(input) {
  const project = cleanProject(input);
  if (await repository.findProject(project.slug)) {
    throw new AppError('A project with this name already exists.', 409, 'PROJECT_ALREADY_EXISTS');
  }
  let saved;
  try { saved = await repository.createProject(project); }
  catch (error) {
    if (error.code === 11000) throw new AppError('A project with this name already exists.', 409, 'PROJECT_ALREADY_EXISTS');
    throw error;
  }
  return { id: saved.slug };
}

async function updateProject(slug, input) {
  const project = cleanProject(input);
  delete project.slug;
  const saved = await repository.updateProject(slug, project);
  if (!saved) throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND');
  return saved;
}

async function deleteProject(slug) {
  const project = await repository.deleteProject(slug);
  if (!project) throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND');
  await Promise.all((project.photos || []).map((id) => media.remove(id)));
}

async function serveMedia(id, res) {
  const details = await media.metadata(id);
  if (!details) throw new AppError('Image not found.', 404, 'MEDIA_NOT_FOUND');
  const extension = pathExtension(details.filename);
  const contentType = details.metadata?.contentType || details.contentType || ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif' })[extension];
  res.set('Content-Type', contentType || 'application/octet-stream');
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  media.openReadStream(id).on('error', () => {
    if (!res.headersSent) res.status(404).end();
  }).pipe(res);
}

function extension(type) {
  return ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'application/pdf': 'pdf' })[type];
}

function pathExtension(filename = '') {
  return filename.split('.').pop().toLowerCase();
}

module.exports = { getPublicContent, saveStats, saveSite, uploadAsset, removeAsset, createProject, updateProject, deleteProject, serveMedia };
