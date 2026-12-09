const projectsService = require('../services/projectsService');

function list(req, res) {
  res.json(projectsService.list(req.query));
}

function filters(req, res) {
  res.json(projectsService.getFilters());
}

function getBySlug(req, res) {
  const project = projectsService.getBySlug(req.params.slug);
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json(project);
}

module.exports = { list, filters, getBySlug };
