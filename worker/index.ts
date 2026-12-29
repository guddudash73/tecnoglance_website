/**
 * Cloudflare Worker entrypoint for Tecnoglance's static Next.js export (./out).
 * - Public pages and static assets are served directly from Cloudflare's edge asset CDN.
 * - Only /api/* requests run this Worker first (via assets.run_worker_first), routing
 *   straight to the existing handlers in functions/api/*.ts.
 */
import { onRequestGet as jobsGet } from '../functions/api/jobs';
import {
  onRequestOptions as contactOptions,
  onRequestPost as contactPost,
} from '../functions/api/contact';
import {
  onRequestOptions as applyOptions,
  onRequestPost as applyPost,
} from '../functions/api/apply';

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS: AssetsBinding;
  TRACE_INQUIRY_API_URL?: string;
  TRACE_CAREER_NOTIFY_URL?: string;
  INQUIRY_API_KEY?: string;
  HRMS_JOBS_API_URL?: string;
  HRMS_APPLY_API_URL?: string;
  HRMS_API_KEY?: string;
  ALLOWED_ORIGIN?: string;
}

function methodNotAllowed(allowed: string): Response {
  return new Response(
    JSON.stringify({ success: false, message: 'Method not allowed.' }),
    {
      status: 405,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Allow: allowed,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    }
  );
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method.toUpperCase();

    if (path === '/api/jobs') {
      if (method === 'GET') return jobsGet({ request, env });
      return methodNotAllowed('GET');
    }

    if (path === '/api/contact') {
      if (method === 'OPTIONS') return contactOptions({ request, env });
      if (method === 'POST') return contactPost({ request, env });
      return methodNotAllowed('POST, OPTIONS');
    }

    if (path === '/api/apply') {
      if (method === 'OPTIONS') return applyOptions({ request, env });
      if (method === 'POST') return applyPost({ request, env });
      return methodNotAllowed('POST, OPTIONS');
    }

    if (path.startsWith('/api/')) {
      return new Response(
        JSON.stringify({ success: false, message: 'Not found.' }),
        {
          status: 404,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
          },
        }
      );
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
