const test = require('node:test');
const assert = require('node:assert/strict');
const projectsService = require('../services/projectsService');

test('lists projects using combined case-insensitive filters and search', () => {
  const projects = projectsService.list({
    country: 'egypt',
    category: 'electrical',
    featured: 'true',
    search: 'transformer',
  });
  assert.ok(projects.length > 0);
  assert.ok(projects.every((project) =>
    project.country === 'Egypt' && project.category === 'Electrical' && project.featured &&
    `${project.title} ${project.client} ${project.scope}`.toLowerCase().includes('transformer')
  ));
});

test('returns sorted unique filter values and looks up projects by slug', () => {
  const filters = projectsService.getFilters();
  for (const values of Object.values(filters)) {
    assert.deepEqual(values, [...new Set(values)].sort());
  }
  assert.equal(projectsService.getBySlug('unknown-slug'), null);
  assert.equal(projectsService.getBySlug('service-transformer-1600kva-eco-steel').title,
    'Inspection, Repair and Testing of a 1600 kVA Service Transformer');
});
