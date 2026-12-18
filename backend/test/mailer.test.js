const test = require('node:test');
const assert = require('node:assert/strict');
const { sendWithRetry } = require('../utils/mailer');

const failing = (times, code) => {
  let calls = 0;
  const send = async () => { if (++calls <= times) throw Object.assign(new Error('failed'), { code }); return 'sent'; };
  return { send, calls: () => calls };
};

test('retries a notification after a connection problem', async () => {
  const mail = failing(2, 'ETIMEDOUT');
  assert.equal(await sendWithRetry({}, mail.send, [0, 0]), 'sent');
  assert.equal(mail.calls(), 3);
});

test('does not retry other failures, and gives up in the end', async () => {
  const refused = failing(5, 'EAUTH');
  await assert.rejects(sendWithRetry({}, refused.send, [0, 0]));
  assert.equal(refused.calls(), 1);
  const down = failing(5, 'ETIMEDOUT');
  await assert.rejects(sendWithRetry({}, down.send, [0, 0]));
  assert.equal(down.calls(), 3);
});
