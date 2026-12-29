/**
 * Cloudflare Pages Function: POST /api/contact
 * Keeps INQUIRY_API_KEY strictly server-side (never shipped to the browser).
 * Validates input, drops honeypot spam silently, forwards strictly to TCPL Trace's
 * isolated Website Inquiries endpoint (/website_cms_api/inquiry), which saves the
 * inquiry AND sends automated Gmail/SMTP emails configured in Trace Settings.
 *
 * Required Cloudflare Pages Secrets/Vars:
 *   TRACE_INQUIRY_API_URL  e.g. https://trace.tcplgroups.com/website_cms_api/inquiry
 *   INQUIRY_API_KEY        Write-only key from Trace -> Settings -> Website CMS
 * Optional:
 *   ALLOWED_ORIGIN         e.g. https://www.tecnoglance.com
 */

interface Env {
  TRACE_INQUIRY_API_URL?: string;
  INQUIRY_API_KEY?: string;
  ALLOWED_ORIGIN?: string;
}

const MAX_BODY_BYTES = 16384;
const UPSTREAM_TIMEOUT_MS = 15000;
const encoder = new TextEncoder();

function resolveAllowedOrigin(request: Request, env: Env): string | undefined {
  const reqOrigin = request.headers.get('Origin') || '';
  const allowedOrigin = (env.ALLOWED_ORIGIN || '').trim();
  return allowedOrigin && reqOrigin === allowedOrigin ? reqOrigin : undefined;
}

function jsonRes(body: Record<string, unknown>, status = 200, origin?: string) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Vary'] = 'Origin';
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export const onRequestOptions = async (context: { request: Request; env: Env }) => {
  const origin = resolveAllowedOrigin(context.request, context.env);
  return new Response(null, {
    status: 204,
    headers: {
      ...(origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}),
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept',
    },
  });
};

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;
  const reqOrigin = request.headers.get('Origin') || '';
  const allowedOrigin = (env.ALLOWED_ORIGIN || '').trim();
  const corsOrigin = resolveAllowedOrigin(request, env);
  if (allowedOrigin && reqOrigin && reqOrigin !== allowedOrigin) {
    return jsonRes({ success: false, message: 'Forbidden origin.' }, 403);
  }

  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonRes({ success: false, message: 'Expected JSON request.' }, 415, corsOrigin);
  }

  const rawText = await request.text();
  if (encoder.encode(rawText).length > MAX_BODY_BYTES) {
    return jsonRes({ success: false, message: 'Payload too large.' }, 413, corsOrigin);
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(rawText) as Record<string, unknown>;
  } catch {
    return jsonRes({ success: false, message: 'Invalid JSON body.' }, 400, corsOrigin);
  }

  // Silent honeypot drop for bots
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return jsonRes({ success: true, message: 'Thank you. Your message has been received.' }, 200, corsOrigin);
  }

  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const message = String(body.message ?? '').trim();
  const sourcePage = String(body.sourcePage ?? '/contact').trim();

  if (name.length < 2 || name.length > 191) {
    return jsonRes({ success: false, message: 'Please enter a valid full name.' }, 400, corsOrigin);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 191) {
    return jsonRes({ success: false, message: 'Please enter a valid email address.' }, 400, corsOrigin);
  }
  if (phone.length > 60 || message.length > 5000) {
    return jsonRes({ success: false, message: 'Input exceeds allowed length.' }, 400, corsOrigin);
  }

  const traceUrl = (env.TRACE_INQUIRY_API_URL || '').trim();
  const inquiryKey = (env.INQUIRY_API_KEY || '').trim();
  if (!traceUrl || !inquiryKey) {
    return jsonRes({ success: false, message: 'Inquiry service is not configured yet.' }, 503, corsOrigin);
  }

  const clientIp = request.headers.get('CF-Connecting-IP') || '';
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(traceUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-CRM-API-Key': inquiryKey,
      },
      body: JSON.stringify({
        name,
        email,
        phone,
        message,
        sourcePage: sourcePage.startsWith('/') ? sourcePage : '/contact',
        clientIp,
      }),
      signal: controller.signal,
    });

    if (!upstream.ok) {
      return jsonRes(
        {
          success: false,
          message:
            upstream.status === 429
              ? 'Too many submissions. Please try again later.'
              : 'Unable to submit your inquiry right now. Please email us directly.',
        },
        upstream.status === 429 ? 429 : 502,
        corsOrigin
      );
    }

    return jsonRes({ success: true, message: 'Thank you. Your inquiry has been received.' }, 201, corsOrigin);
  } catch {
    return jsonRes(
      { success: false, message: 'Unable to reach inquiry server right now. Please email us directly.' },
      502,
      corsOrigin
    );
  } finally {
    clearTimeout(timeoutId);
  }
};
