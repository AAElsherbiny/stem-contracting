const test = require('node:test');
const assert = require('node:assert/strict');
const { createProjectsService } = require('../services/projectsService');

const projects = [
  { slug: 'transformer', title: 'Service Transformer', client: 'Eco Steel', location: 'Sadat City', country: 'Egypt', category: 'Electrical', type: 'Maintenance', scope: 'Testing', featured: true },
  { slug: 'fuses', title: 'Low-Voltage Fuses', client: 'SIDPEC', location: null, country: 'Egypt', category: 'Electrical', type: 'Supply', scope: 'Supply of fuses', featured: false },
  { slug: 'villa', title: 'Residential Villa', client: '', location: 'Jeddah', country: 'Saudi Arabia', category: 'Civil & Architectural', type: '', scope: 'Transformer room and finishing', featured: true },
];
const service = createProjectsService({
  list: async () => projects,
  findBySlug: async (slug) => projects.find((project) => project.slug === slug) || null,
});

test('lists projects using combined case-insensitive filters and search', async () => {
  const found = await service.list({ country: 'egypt', category: 'electrical', featured: 'true', search: 'TRANSFORMER' });
  assert.deepEqual(found.map((project) => project.slug), ['transformer']);
  assert.equal((await service.list()).length, 3);
});

test('returns sorted unique filter values and looks up projects by slug', async () => {
  assert.deepEqual(await service.getFilters(), {
    categories: ['Civil & Architectural', 'Electrical'],
    countries: ['Egypt', 'Saudi Arabia'],
    types: ['Maintenance', 'Supply'],
  });
  assert.equal(await service.getBySlug('unknown-slug'), null);
  assert.equal((await service.getBySlug('fuses')).title, 'Low-Voltage Fuses');
});
