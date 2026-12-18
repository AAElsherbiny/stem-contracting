const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../app');

test('serves the site content and handles inquiry request cases', async (t) => {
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

  // Projects live in MongoDB, which these tests run without.
  const content = await get('/api/content');
  assert.equal(content.response.status, 200);
  assert.equal(content.body.storageAvailable, false);
  assert.deepEqual(content.body.projects, []);
  assert.ok(content.body.company.name);

  const services = await get('/api/services');
  assert.equal(services.response.status, 200);
  assert.ok(services.body.length > 0);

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
