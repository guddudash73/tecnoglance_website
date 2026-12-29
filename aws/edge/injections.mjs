/**
 * Lines injected into the CloudFront Functions of the SST Router.
 *
 * Keep the request part tiny: CloudFront caps a function at 10 KB and SST's own
 * router code already uses about 9.4 KB of it. Page addresses and old-URL
 * redirects are handled in the build output instead (scripts/static-aliases.mjs).
 */

/** Cache-Control given to 404.html only, so the response function can recognise it. */
export const NOT_FOUND_CACHE_CONTROL = 'public,max-age=0,must-revalidate,s-maxage=0';

/** API calls: pass the real visitor IP, and a value proving the call came through CloudFront. */
export function viewerRequestInjection(originSecret) {
  return `if(event.request.uri.indexOf('/api')===0){event.request.headers['x-viewer-ip']={value:event.viewer.ip};event.request.headers['x-origin-verify']={value:'${originSecret}'};}`;
}

/** SST serves the 404 page with status 200. Correct the status. */
export function notFoundStatusInjection() {
  return `
  var cache = event.response.headers['cache-control'];
  if (event.response.statusCode === 200 && cache && cache.value === '${NOT_FOUND_CACHE_CONTROL}') {
    event.response.statusCode = 404;
    event.response.statusDescription = 'Not Found';
  }`;
}
