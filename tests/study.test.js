import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/study.js';

async function status(method, headers = {}) {
  const response = {
    setHeader() {},
    status(code) { this.code = code; return this; },
    end() {},
  };
  await handler({ method, headers }, response);
  return response.code;
}

test('accepts only POST requests', async () => {
  assert.equal(await status('GET'), 405);
});
test('requires a signed-in user', async () => {
  assert.equal(await status('POST'), 401);
});
test('fails closed when the server key is missing', async () => {
  delete process.env.GEMINI_API_KEY;
  assert.equal(await status('POST', { authorization: 'Bearer invalid' }), 503);
});
test('rejects malformed identity tokens before generation', async () => {
  process.env.FIREBASE_PROJECT_ID = 'local-test';
  process.env.GEMINI_API_KEY = 'unused';
  process.env.GEMINI_MODEL = 'unused';
  assert.equal(await status('POST', { authorization: 'Bearer invalid' }), 401);
});
