const test = require('node:test');
const assert = require('node:assert/strict');
const repository = require('../repositories/siteContentRepository');
const service = require('../services/contentService');
const { createApp } = require('../app');

const req = { protocol: 'http', get: () => 'localhost' };

// Replaces the database with a plain list for one test.
function useProjects(t, projects) {
  t.mock.method(repository, 'listAdminProjects', async () => structuredClone(projects));
  t.mock.method(repository, 'updateProject', async (slug, patch) => {
    const project = projects.find((item) => item.slug === slug);
    return project && Object.assign(project, patch);
  });
}
const slugs = (content) => content.projects.map((project) => project.slug);

test('a hidden project is left out for visitors but kept for admins', async (t) => {
  useProjects(t, [{ slug: 'road', title: 'Road' }, { slug: 'bridge', title: 'Bridge' }]);

  await service.setProjectHidden('road', true);
  assert.deepEqual(slugs(await service.getPublicContent(req)), ['bridge']);
  assert.deepEqual(slugs(await service.getAdminContent(req)), ['road', 'bridge']);

  await service.updateProject('road', { title: 'Road two' });
  assert.deepEqual(slugs(await service.getPublicContent(req)), ['bridge'], 'editing keeps it hidden');

  await service.setProjectHidden('road', false);
  assert.deepEqual(slugs(await service.getPublicContent(req)), ['road', 'bridge']);
});

test('refuses an unknown project or a value that is not true or false', async (t) => {
  useProjects(t, []);
  await assert.rejects(service.setProjectHidden('road', true), { code: 'PROJECT_NOT_FOUND' });
  await assert.rejects(service.setProjectHidden('road', 'yes'), { code: 'INVALID_PROJECT' });
});

test('hidden projects need an admin sign-in', async (t) => {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/admin/content`;
  assert.equal((await fetch(url)).status, 401);
  const change = await fetch(`${url}/projects/road/visibility`, {
    method: 'PUT', headers: { 'content-type': 'application/json' }, body: '{"hidden":true}',
  });
  assert.equal(change.status, 401);
});
