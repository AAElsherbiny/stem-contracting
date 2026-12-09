const repository = require('../repositories/siteContentRepository');
const media = require('../repositories/mediaRepository');
const projectsRepository = require('../repositories/projectsRepository');
const AppError = require('../errors/AppError');

const MAX_STATS = 12;
const allowedMime = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

async function getPublicContent(req) {
  const content = await repository.get();
  const savedProjects = await repository.listAdminProjects();
  const catalog = projectsRepository.list().map((project) => ({
    ...project,
    id: project.slug,
    editable: false,
    photos: project.images || [],
    place: project.location || project.country || '',
    text: project.scope || '',
    overview: project.scope || '',
    highlights: [],
  }));
  const editableProjects = savedProjects.map(({ _id, __v, ...project }) => ({
    ...project,
    id: project.slug,
    editable: true,
    photos: (project.photos || []).map((id) => assetUrl(req, id)),
  }));
  return {
    configured: content.configured,
    storageAvailable: content.storageAvailable,
    logo: assetUrl(req, content.logo),
    profile: assetUrl(req, content.profile),
    slider: content.slider.map((id) => assetUrl(req, id)).filter(Boolean),
    story: [1, 2].map((slot) => assetUrl(req, content.story[slot - 1])),
    stats: content.stats || { visible: true, items: [] },
    projects: [...editableProjects, ...catalog],
  };
}

function assetUrl(req, id) {
  return id ? `${req.protocol}://${req.get('host')}/api/media/${id}` : null;
}

async function saveStats(input) {
  const items = (Array.isArray(input?.items) ? input.items : []).slice(0, MAX_STATS).map((item) => ({
    value: String(item?.value ?? '').trim().slice(0, 32),
    label: String(item?.label ?? '').trim().slice(0, 80),
  })).filter((item) => item.value || item.label);
  return repository.save({ stats: { visible: Boolean(input?.visible), items } });
}

async function uploadAsset(req, slot = null) {
  const contentType = req.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (!allowedMime.has(contentType)) throw new AppError('Use a JPG, PNG, WEBP, GIF or AVIF image.', 415, 'UNSUPPORTED_MEDIA_TYPE');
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
  } else if (slot?.type === 'project') {
    const project = await repository.updateProject(slot.slug, { $push: { photos: created.id } });
    if (!project) { await media.remove(created.id); throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND'); }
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
  } else if (context.type === 'project') {
    const project = await repository.updateProject(context.slug, { $pull: { photos: id } });
    if (!project) throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND');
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
  return project;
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
  return ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' })[type];
}

function pathExtension(filename = '') {
  return filename.split('.').pop().toLowerCase();
}

module.exports = { getPublicContent, saveStats, uploadAsset, removeAsset, createProject, updateProject, deleteProject, serveMedia };
