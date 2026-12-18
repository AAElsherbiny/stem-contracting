const siteContentRepository = require('./siteContentRepository');

// Public API shape of a project stored in MongoDB.
function toProject(project) {
  return {
    id: project.slug,
    slug: project.slug,
    title: project.title,
    client: project.client || '',
    location: project.place || null,
    country: project.country || '',
    category: project.category,
    type: project.type || '',
    scope: project.text || '',
    duration: project.duration || '',
    featured: Boolean(project.featured),
    images: (project.photos || []).map((id) => `/api/media/${id}`),
  };
}

async function list() {
  siteContentRepository.assertConnected();
  return (await siteContentRepository.listAdminProjects()).map(toProject);
}

async function findBySlug(slug) {
  const project = await siteContentRepository.findProject(slug);
  return project ? toProject(project) : null;
}

module.exports = { list, findBySlug };
