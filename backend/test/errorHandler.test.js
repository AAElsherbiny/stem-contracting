const test = require('node:test');
const assert = require('node:assert/strict');
const AppError = require('../errors/AppError');
const errorHandler = require('../middleware/errorHandler');

function respond(error) {
  const res = { headersSent: false, status(code) { this.code = code; return this; }, json(body) { this.body = body; } };
  errorHandler(error, { method: 'GET', originalUrl: '/test' }, res, () => {});
  return res;
}

test('shows our own messages but hides system details', () => {
  const own = respond(new AppError('Not available.', 503, 'UNAVAILABLE'));
  assert.deepEqual([own.code, own.body.message, own.body.code], [503, 'Not available.', 'UNAVAILABLE']);
  const system = respond(Object.assign(new Error('connect ECONNREFUSED db.internal'), { code: 'ECONNREFUSED' }));
  assert.equal(system.code, 500);
  assert.ok(!JSON.stringify(system.body).includes('ECONNREFUSED'));
});
