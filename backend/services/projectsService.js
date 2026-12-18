const projectsRepository = require('../repositories/projectsRepository');

const asText = (value) => (typeof value === 'string' && value.trim() ? value.trim() : null);
const matches = (field, wanted) =>
  !wanted || (typeof field === 'string' && field.toLowerCase() === wanted.toLowerCase());

function createProjectsService(repository = projectsRepository) {
  async function list(filters = {}) {
    const category = asText(filters.category);
    const country = asText(filters.country);
    const type = asText(filters.type);
    const search = asText(filters.search)?.toLowerCase();
    const featuredOnly = filters.featured === 'true';

    return (await repository.list()).filter((project) =>
      matches(project.category, category) &&
      matches(project.country, country) &&
      matches(project.type, type) &&
      (!featuredOnly || project.featured) &&
      (!search || [project.title, project.client, project.location, project.scope].join(' ').toLowerCase().includes(search))
    );
  }

  async function getFilters() {
    const projects = await repository.list();
    const unique = (key) => [...new Set(projects.map((project) => project[key]).filter(Boolean))].sort();
    return { categories: unique('category'), countries: unique('country'), types: unique('type') };
  }

  async function getBySlug(slug) {
    return repository.findBySlug(slug);
  }

  return { list, getFilters, getBySlug };
}

module.exports = { ...createProjectsService(), createProjectsService };
