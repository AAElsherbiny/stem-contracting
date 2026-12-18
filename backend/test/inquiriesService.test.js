const test = require('node:test');
const assert = require('node:assert/strict');
const { createInquiriesService } = require('../services/inquiriesService');

const validInquiry = {
  name: 'Test Client',
  email: 'client@example.com',
  phone: '+201028210104',
  serviceType: 'Material Supplies',
  message: 'Please contact me about a project.',
};

test('validates before persistence and returns validation errors', async () => {
  let saved = false;
  const service = createInquiriesService({
    repository: { create: async () => { saved = true; } },
    mailer: { isConfigured: () => false },
  });
  const result = await service.submit({});
  assert.equal(saved, false);
  assert.deepEqual(Object.keys(result.errors).sort(), ['email', 'message', 'name', 'phone', 'serviceType']);
});

test('persists valid data and attempts notification without blocking success', async () => {
  let stored;
  let logged = false;
  const inquiry = { id: 'example-id', ...validInquiry };
  const service = createInquiriesService({
    repository: { create: async (data) => { stored = data; return inquiry; } },
    mailer: {
      isConfigured: () => true,
      sendInquiryNotification: async () => { throw new Error('mail offline'); },
    },
    logger: { error: () => { logged = true; } },
  });

  const result = await service.submit(validInquiry);
  assert.deepEqual(stored, validInquiry);
  assert.equal(result.inquiry, inquiry);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(logged, true);
});

test('skips email when mail configuration is absent', async () => {
  let sent = false;
  const service = createInquiriesService({
    repository: { create: async () => ({ ...validInquiry }) },
    mailer: { isConfigured: () => false, sendInquiryNotification: () => { sent = true; } },
  });
  await service.submit(validInquiry);
  assert.equal(sent, false);
});
