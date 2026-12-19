const contentService = require('../services/contentService');

async function get(req, res) { res.json(await contentService.getPublicContent(req)); }
async function getAdmin(req, res) { res.json(await contentService.getAdminContent(req)); }
async function stats(req, res) { await contentService.saveStats(req.body); res.json({ ok: true }); }
async function site(req, res) { await contentService.saveSite(req.body); res.json({ ok: true }); }
async function logoUpload(req, res) { await contentService.uploadAsset(req, { type: 'logo' }); res.json({ ok: true }); }
async function logoRemove(req, res) { await contentService.removeAsset(req.params.id, { type: 'logo' }); res.json({ ok: true }); }
async function profileUpload(req, res) { await contentService.uploadAsset(req, { type: 'profile' }); res.json({ ok: true }); }
async function profileRemove(req, res) { await contentService.removeAsset(req.params.id, { type: 'profile' }); res.json({ ok: true }); }
async function sliderUpload(req, res) { await contentService.uploadAsset(req, { type: 'slider' }); res.json({ ok: true }); }
async function sliderRemove(req, res) { await contentService.removeAsset(req.params.id, { type: 'slider' }); res.json({ ok: true }); }
async function storyUpload(req, res) {
  if (!['1', '2'].includes(req.params.slot)) return res.status(400).json({ success: false, message: 'Story slot must be 1 or 2.' });
  await contentService.uploadAsset(req, { type: 'story', number: Number(req.params.slot) }); res.json({ ok: true });
}
async function storyRemove(req, res) {
  if (!['1', '2'].includes(req.params.slot)) return res.status(400).json({ success: false, message: 'Story slot must be 1 or 2.' });
  await contentService.removeAsset(req.params.id, { type: 'story', number: Number(req.params.slot) }); res.json({ ok: true });
}
async function serviceCategoryPhotoAdd(req, res) {
  if (!req.params.category?.trim()) return res.status(400).json({ success: false, message: 'Service category is required.' });
  await contentService.uploadAsset(req, { type: 'service-category', category: req.params.category }); res.json({ ok: true });
}
async function serviceCategoryPhotoRemove(req, res) {
  await contentService.removeAsset(req.params.id, { type: 'service-category', category: req.params.category }); res.json({ ok: true });
}
async function projectCreate(req, res) { res.status(201).json(await contentService.createProject(req.body)); }
async function projectUpdate(req, res) { res.json(await contentService.updateProject(req.params.slug, req.body)); }
async function projectVisibility(req, res) { await contentService.setProjectHidden(req.params.slug, req.body.hidden); res.json({ ok: true }); }
async function projectDelete(req, res) { await contentService.deleteProject(req.params.slug); res.json({ ok: true }); }
async function projectPhotoAdd(req, res) { await contentService.uploadAsset(req, { type: 'project', slug: req.params.slug }); res.json({ ok: true }); }
async function projectPhotoRemove(req, res) {
  await contentService.removeAsset(req.params.id, { type: 'project', slug: req.params.slug, req });
  res.json({ ok: true });
}
async function media(req, res) { await contentService.serveMedia(req.params.id, res); }

module.exports = { get, getAdmin, stats, site, logoUpload, logoRemove, profileUpload, profileRemove, sliderUpload, sliderRemove, storyUpload, storyRemove, serviceCategoryPhotoAdd, serviceCategoryPhotoRemove, projectCreate, projectUpdate, projectVisibility, projectDelete, projectPhotoAdd, projectPhotoRemove, media };
