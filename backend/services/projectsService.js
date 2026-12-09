const projectsRepository = require('../repositories/projectsRepository');

const asText = (value) => (typeof value === 'string' && value.trim() ? value.trim() : null);
const matches = (field, wanted) =>
  !wanted || (typeof field === 'string' && field.toLowerCase() === wanted.toLowerCase());

function list(filters = {}) {
  const category = asText(filters.category);
  const country = asText(filters.country);
  const type = asText(filters.type);
  const search = asText(filters.search)?.toLowerCase();
  const featuredOnly = filters.featured === 'true';

  return projectsRepository.list().filter((project) =>
    matches(project.category, category) &&
    matches(project.country, country) &&
    matches(project.type, type) &&
    (!featuredOnly || project.featured) &&
    (!search || [project.title, project.client, project.location, project.scope].join(' ').toLowerCase().includes(search))
  );
}

function getFilters() {
  const projects = projectsRepository.list();
  const unique = (key) => [...new Set(projects.map((project) => project[key]))].sort();
  return { categories: unique('category'), countries: unique('country'), types: unique('type') };
}

function getBySlug(slug) {
  return projectsRepository.findBySlug(slug);
}

module.exports = { list, getFilters, getBySlug };
