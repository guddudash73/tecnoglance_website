import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { handler } from './index.mjs';

const realFetch = globalThis.fetch;
let sent;

beforeEach(() => {
  sent = null;
  process.env.TRACE_INQUIRY_API_URL = 'https://trace.invalid/website_cms_api/inquiry';
  process.env.INQUIRY_API_KEY = 'test-key';
  delete process.env.ORIGIN_VERIFY_SECRET;
  // Stand-in for Trace: the only external system on this path.
  globalThis.fetch = async (_url, init) => {
    sent = JSON.parse(init.body);
    return new Response('{}', { status: 201 });
  };
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

const contact = (headers = {}) =>
  handler({
    rawPath: '/api/contact',
    requestContext: { http: { method: 'POST', sourceIp: '198.51.100.7' } },
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify({ name: 'Test Person', email: 'test@example.com', message: 'hi' }),
  });

test('uses the visitor IP set by CloudFront, not one the client wrote', async () => {
  await contact({ 'x-viewer-ip': '203.0.113.9', 'x-forwarded-for': '1.1.1.1' });
  assert.equal(sent.clientIp, '203.0.113.9');
});

test('without that header, uses the connection IP and ignores x-forwarded-for', async () => {
  await contact({ 'x-forwarded-for': '1.1.1.1' });
  assert.equal(sent.clientIp, '198.51.100.7');
});

test('refuses calls that skip CloudFront', async () => {
  process.env.ORIGIN_VERIFY_SECRET = 's3cret';
  const res = await contact({ 'x-viewer-ip': '203.0.113.9' });
  assert.equal(res.statusCode, 403);
  assert.equal(sent, null);
});

test('accepts calls that came through CloudFront', async () => {
  process.env.ORIGIN_VERIFY_SECRET = 's3cret';
  const res = await contact({ 'x-origin-verify': 's3cret' });
  assert.equal(res.statusCode, 201);
});
