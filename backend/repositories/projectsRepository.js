const projects = require('../data/projects');

function list() {
  return projects;
}

function findBySlug(slug) {
  return projects.find((project) => project.slug === slug) || null;
}

module.exports = { list, findBySlug };
