import { test } from 'node:test';
import assert from 'node:assert/strict';
import { viewerRequestInjection, notFoundStatusInjection, NOT_FOUND_CACHE_CONTROL } from './injections.mjs';

const secret = 'a'.repeat(32);
const code = viewerRequestInjection(secret);

/** Runs the injected lines the way SST does: at the top of its CloudFront handler(event). */
function run(uri, headers = {}) {
  const event = { viewer: { ip: '203.0.113.9' }, request: { uri, headers } };
  new Function('event', code)(event);
  return event.request;
}

test('API requests carry the real visitor IP, replacing anything the client sent', () => {
  const request = run('/api/contact', { 'x-viewer-ip': { value: '1.1.1.1' }, 'x-origin-verify': { value: 'x' } });
  assert.equal(request.headers['x-viewer-ip'].value, '203.0.113.9');
  assert.equal(request.headers['x-origin-verify'].value, secret);
});

test('page requests are not touched', () => {
  const request = run('/services/bim');
  assert.deepEqual(request.headers, {});
  assert.equal(request.uri, '/services/bim');
});

test('the request lines fit in the room SST leaves in its function', () => {
  // SST 3.17.25 uses 9,424 of CloudFront's 10,240 bytes when a domain is set.
  assert.ok(code.length < 300, `injection is ${code.length} bytes`);
});

test('the 404 page is answered with status 404', () => {
  const respond = (statusCode, cacheControl) => {
    const event = { response: { statusCode, headers: { 'cache-control': { value: cacheControl } } } };
    new Function('event', notFoundStatusInjection())(event);
    return event.response.statusCode;
  };
  assert.equal(respond(200, NOT_FOUND_CACHE_CONTROL), 404);
  assert.equal(respond(304, NOT_FOUND_CACHE_CONTROL), 304);
  assert.equal(respond(200, 'public,max-age=0,must-revalidate'), 200);
});
