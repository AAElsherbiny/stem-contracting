const projectsService = require('../services/projectsService');

async function list(req, res) {
  res.json(await projectsService.list(req.query));
}

async function filters(req, res) {
  res.json(await projectsService.getFilters());
}

async function getBySlug(req, res) {
  const project = await projectsService.getBySlug(req.params.slug);
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json(project);
}

module.exports = { list, filters, getBySlug };
