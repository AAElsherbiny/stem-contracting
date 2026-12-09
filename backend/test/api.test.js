const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../app');

test('serves catalog endpoints and handles inquiry request cases', async (t) => {
  const server = createApp().listen(0);
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const get = async (path) => {
    const response = await fetch(`${baseUrl}${path}`);
    return { response, body: await response.json() };
  };

  const health = await get('/api/health');
  assert.equal(health.response.status, 200);
  assert.deepEqual(health.body, { status: 'ok' });

  const projects = await get('/api/projects?country=Egypt&featured=true');
  assert.equal(projects.response.status, 200);
  assert.ok(projects.body.length > 0);
  assert.ok(projects.body.every((project) => project.country === 'Egypt' && project.featured));

  const services = await get('/api/services?category=electrical');
  assert.equal(services.response.status, 200);
  assert.ok(services.body.length > 0);
  assert.ok(services.body.every((service) => service.category === 'Electrical'));

  const company = await get('/api/company');
  assert.equal(company.response.status, 200);
  assert.ok(company.body.name);

  const filters = await get('/api/projects/filters');
  assert.equal(filters.response.status, 200);
  assert.ok(filters.body.categories.includes('Electrical'));

  const missing = await get('/api/projects/not-a-real-project');
  assert.equal(missing.response.status, 404);
  assert.deepEqual(missing.body, { message: 'Project not found' });

  const invalidInquiry = await fetch(`${baseUrl}/api/inquiries`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
  });
  assert.equal(invalidInquiry.status, 400);
  assert.ok((await invalidInquiry.json()).errors.name);

  const botInquiry = await fetch(`${baseUrl}/api/inquiries`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ website: 'filled by bot' }),
  });
  assert.equal(botInquiry.status, 201);

  const validButUnstoredInquiry = await fetch(`${baseUrl}/api/inquiries`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Client',
      email: 'client@example.com',
      phone: '+201028210104',
      serviceType: 'Material Supplies',
      message: 'Please contact me about a project.',
      website: '',
    }),
  });
  assert.equal(validButUnstoredInquiry.status, 503);
  assert.equal((await validButUnstoredInquiry.json()).code, 'INQUIRY_STORAGE_UNAVAILABLE');

  for (let requestNumber = 4; requestNumber <= 5; requestNumber += 1) {
    const withinLimit = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
    });
    assert.equal(withinLimit.status, 400);
  }
  const rateLimited = await fetch(`${baseUrl}/api/inquiries`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
  });
  assert.equal(rateLimited.status, 429);
});
