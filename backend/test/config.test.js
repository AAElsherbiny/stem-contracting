const test = require('node:test');
const assert = require('node:assert/strict');
const { loadConfig } = require('../config/env');

test('accepts comma-separated HTTP origins and explicit proxy setting', () => {
  const config = loadConfig({
    PORT: '8080',
    CLIENT_ORIGIN: 'https://example.com, http://localhost:3000',
    TRUST_PROXY: '1',
  });
  assert.equal(config.port, 8080);
  assert.equal(config.trustProxy, true);
  assert.deepEqual(config.allowedOrigins, ['https://example.com', 'http://localhost:3000']);
});

test('rejects invalid port, origin, proxy and partial mail settings', () => {
  for (const env of [
    { PORT: '70000' },
    { CLIENT_ORIGIN: 'ftp://example.com' },
    { TRUST_PROXY: 'true' },
    { SMTP_HOST: 'smtp.example.com' },
  ]) {
    assert.throws(() => loadConfig(env), { code: 'INVALID_CONFIGURATION' });
  }
});
