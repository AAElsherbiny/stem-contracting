const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const inquiriesRepository = require('../repositories/inquiriesRepository');

test('returns a service unavailable error when MongoDB is disconnected', async () => {
  if (mongoose.connection.readyState === 1) return;
  await assert.rejects(
    () => inquiriesRepository.create({ name: 'Test' }),
    { status: 503, code: 'INQUIRY_STORAGE_UNAVAILABLE' }
  );
});
