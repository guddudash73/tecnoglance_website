/**
 * AWS Lambda Function URL handler for Tecnoglance's /api/* endpoints:
 *   - GET  /api/jobs     -> Proxies open postings from TCPL Orbit HRMS
 *   - POST /api/contact  -> Validates & forwards inquiries to TCPL Trace
 *   - POST /api/apply    -> Validates & forwards CV + candidate to HRMS, then notifies Trace HR
 *
 * Runtime: Node.js 20+ (uses built-in fetch, Request, FormData, Blob — zero npm dependencies).
 *
 * Required Lambda Environment Variables:
 *   TRACE_INQUIRY_API_URL   e.g. https://trace.tcplgroups.com/website_cms_api/inquiry
 *   TRACE_CAREER_NOTIFY_URL e.g. https://trace.tcplgroups.com/website_cms_api/notify_career
 *   INQUIRY_API_KEY         Write-only key from Trace -> Settings -> Website CMS
 *   HRMS_JOBS_API_URL       e.g. https://test.tcplgroups.com/website_api/jobs
 *   HRMS_APPLY_API_URL      e.g. https://test.tcplgroups.com/website_api/apply_candidate
 *   HRMS_API_KEY            Key from tcpl-orbit application/config/website_api.php
 * Optional:
 *   ORIGIN_VERIFY_SECRET    set by sst.config.ts; rejects requests that skip CloudFront
 *   ALLOWED_ORIGIN          e.g. https://www.tecnoglance.com (comma-separated allowed)
 */

const MAX_CONTACT_BYTES = 16384;
const MAX_RESUME_BYTES = 4 * 1024 * 1024; // 4 MB (stays safely under AWS Lambda 6 MB payload ceiling after base64)
const MAX_APPLY_TOTAL_BYTES = 5 * 1024 * 1024; // 5 MB multipart ceiling
const ALLOWED_EXTS = new Set(['pdf', 'doc', 'docx']);
const JOBS_TIMEOUT_MS = 10000;
const CONTACT_TIMEOUT_MS = 15000;
const APPLY_TIMEOUT_MS = 20000;
const NOTIFY_TIMEOUT_MS = 15000;

function getHeader(headers, name) {
  if (!headers) return '';
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower && typeof v === 'string') return v;
  }
  return '';
}

function getAllowedOrigins() {
  return (process.env.ALLOWED_ORIGIN || '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

function resolveCorsOrigin(reqOrigin) {
  if (!reqOrigin) return undefined;
  const clean = reqOrigin.trim().replace(/\/+$/, '');
  const allowed = getAllowedOrigins();
  if (allowed.length === 0) return undefined;
  return allowed.includes(clean) ? clean : undefined;
}

function isOriginBlocked(reqOrigin) {
  if (!reqOrigin) return false;
  const allowed = getAllowedOrigins();
  if (allowed.length === 0) return false;
  const clean = reqOrigin.trim().replace(/\/+$/, '');
  return !allowed.includes(clean);
}

// x-viewer-ip is written by the CloudFront function, replacing anything the client sent.
// x-forwarded-for is not used: its first entry is whatever the client chose to write.
function getClientIp(event) {
  return getHeader(event.headers, 'x-viewer-ip') || event.requestContext?.http?.sourceIp || '';
}

function jsonRes(body, status = 200, cacheControl = 'no-store', corsOrigin) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
  };
  if (corsOrigin) {
    headers['Access-Control-Allow-Origin'] = corsOrigin;
    headers.Vary = 'Origin';
  }
  return {
    statusCode: status,
    headers,
    body: JSON.stringify(body),
  };
}

function optionsRes(methods, allowHeaders, corsOrigin) {
  const headers = {
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': allowHeaders,
  };
  if (corsOrigin) {
    headers['Access-Control-Allow-Origin'] = corsOrigin;
    headers.Vary = 'Origin';
  }
  return { statusCode: 204, headers, body: '' };
}

function getBodyBuffer(event) {
  if (!event.body) return Buffer.alloc(0);
  return Buffer.from(event.body, event.isBase64Encoded ? 'base64' : 'utf8');
}

function resolveTraceNotifyUrl() {
  const explicit = (process.env.TRACE_CAREER_NOTIFY_URL || '').trim();
  if (explicit) return explicit;
  const inq = (process.env.TRACE_INQUIRY_API_URL || '').trim();
  if (inq.endsWith('/inquiry')) {
    return inq.slice(0, -'/inquiry'.length) + '/notify_career';
  }
  return '';
}

async function handleJobs(corsOrigin) {
  const jobsUrl = (process.env.HRMS_JOBS_API_URL || '').trim();
  const hrmsKey = (process.env.HRMS_API_KEY || '').trim();

  if (!jobsUrl || !hrmsKey) {
    return jsonRes({ success: true, configured: false, jobs: [] }, 200, 'no-store', corsOrigin);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), JOBS_TIMEOUT_MS);

  try {
    const upstream = await fetch(jobsUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'X-HRMS-API-Key': hrmsKey,
      },
      signal: controller.signal,
    });

    if (!upstream.ok) {
      return jsonRes(
        { success: false, message: 'Unable to load current openings right now.', jobs: [] },
        502,
        'no-store',
        corsOrigin
      );
    }

    const data = await upstream.json();
    const jobs = Array.isArray(data?.jobs) ? data.jobs : [];

    return jsonRes(
      { success: true, count: jobs.length, jobs },
      200,
      'public, max-age=30, s-maxage=60, stale-while-revalidate=300',
      corsOrigin
    );
  } catch {
    return jsonRes(
      { success: false, message: 'Unable to reach recruitment server right now.', jobs: [] },
      502,
      'no-store',
      corsOrigin
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

async function handleContact(event, reqOrigin, corsOrigin) {
  if (isOriginBlocked(reqOrigin)) {
    return jsonRes({ success: false, message: 'Forbidden origin.' }, 403, 'no-store');
  }

  const contentType = getHeader(event.headers, 'content-type');
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonRes({ success: false, message: 'Expected JSON request.' }, 415, 'no-store', corsOrigin);
  }

  const rawBuf = getBodyBuffer(event);
  if (rawBuf.length > MAX_CONTACT_BYTES) {
    return jsonRes({ success: false, message: 'Payload too large.' }, 413, 'no-store', corsOrigin);
  }

  let body;
  try {
    body = JSON.parse(rawBuf.toString('utf8'));
  } catch {
    return jsonRes({ success: false, message: 'Invalid JSON body.' }, 400, 'no-store', corsOrigin);
  }

  if (typeof body?.website === 'string' && body.website.trim() !== '') {
    return jsonRes(
      { success: true, message: 'Thank you. Your message has been received.' },
      200,
      'no-store',
      corsOrigin
    );
  }

  const name = String(body?.name ?? '').trim();
  const email = String(body?.email ?? '').trim();
  const phone = String(body?.phone ?? '').trim();
  const message = String(body?.message ?? '').trim();
  const sourcePage = String(body?.sourcePage ?? '/contact').trim();

  if (name.length < 2 || name.length > 191) {
    return jsonRes({ success: false, message: 'Please enter a valid full name.' }, 400, 'no-store', corsOrigin);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 191) {
    return jsonRes({ success: false, message: 'Please enter a valid email address.' }, 400, 'no-store', corsOrigin);
  }
  if (phone.length > 60 || message.length > 5000) {
    return jsonRes({ success: false, message: 'Input exceeds allowed length.' }, 400, 'no-store', corsOrigin);
  }

  const traceUrl = (process.env.TRACE_INQUIRY_API_URL || '').trim();
  const inquiryKey = (process.env.INQUIRY_API_KEY || '').trim();
  if (!traceUrl || !inquiryKey) {
    return jsonRes({ success: false, message: 'Inquiry service is not configured yet.' }, 503, 'no-store', corsOrigin);
  }

  const clientIp = getClientIp(event);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CONTACT_TIMEOUT_MS);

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
        'no-store',
        corsOrigin
      );
    }

    return jsonRes(
      { success: true, message: 'Thank you. Your inquiry has been received.' },
      201,
      'no-store',
      corsOrigin
    );
  } catch {
    return jsonRes(
      { success: false, message: 'Unable to reach inquiry server right now. Please email us directly.' },
      502,
      'no-store',
      corsOrigin
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

async function handleApply(event, reqOrigin, corsOrigin) {
  if (isOriginBlocked(reqOrigin)) {
    return jsonRes({ success: false, message: 'Forbidden origin.' }, 403, 'no-store');
  }

  const contentType = getHeader(event.headers, 'content-type');
  if (!contentType.toLowerCase().includes('multipart/form-data')) {
    return jsonRes({ success: false, message: 'Expected multipart form submission.' }, 415, 'no-store', corsOrigin);
  }

  const rawBuf = getBodyBuffer(event);
  if (rawBuf.length > MAX_APPLY_TOTAL_BYTES) {
    return jsonRes(
      { success: false, message: 'Application payload is too large (CV max 4 MB).' },
      413,
      'no-store',
      corsOrigin
    );
  }

  let incoming;
  try {
    const req = new Request('http://localhost/api/apply', {
      method: 'POST',
      headers: { 'content-type': contentType },
      body: rawBuf,
    });
    incoming = await req.formData();
  } catch {
    return jsonRes({ success: false, message: 'Invalid form submission.' }, 400, 'no-store', corsOrigin);
  }

  const honeypot = String(incoming.get('website') ?? '').trim();
  if (honeypot !== '') {
    return jsonRes(
      { success: true, message: 'Thank you. Your application has been received.' },
      200,
      'no-store',
      corsOrigin
    );
  }

  const fullName = String(incoming.get('full_name') ?? '').trim();
  const email = String(incoming.get('email') ?? '').trim();
  const phone = String(incoming.get('phone') ?? '').trim();
  const jobId = String(incoming.get('job_id') ?? '0').trim();
  const experience = String(incoming.get('experience') ?? '').trim();
  const message = String(incoming.get('message') ?? '').trim();
  const resumeEntry = incoming.get('resume');

  if (fullName.length < 2 || fullName.length > 191) {
    return jsonRes({ success: false, message: 'Please enter a valid full name.' }, 400, 'no-store', corsOrigin);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 191) {
    return jsonRes({ success: false, message: 'Please enter a valid email address.' }, 400, 'no-store', corsOrigin);
  }
  const phoneDigits = phone.replace(/[^0-9]/g, '');
  if (phoneDigits.length < 7 || phone.length > 30) {
    return jsonRes({ success: false, message: 'Please enter a valid phone number.' }, 400, 'no-store', corsOrigin);
  }
  if (experience.length > 255 || message.length > 4000) {
    return jsonRes({ success: false, message: 'Input exceeds allowed length.' }, 400, 'no-store', corsOrigin);
  }
  if (!resumeEntry || typeof resumeEntry === 'string' || resumeEntry.size <= 0) {
    return jsonRes(
      { success: false, message: 'Please attach your CV (PDF, DOC, or DOCX).' },
      400,
      'no-store',
      corsOrigin
    );
  }
  if (resumeEntry.size > MAX_RESUME_BYTES) {
    return jsonRes({ success: false, message: 'CV file must be under 4 MB.' }, 413, 'no-store', corsOrigin);
  }

  const fileName = resumeEntry.name || 'resume';
  const dotIdx = fileName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? fileName.slice(dotIdx + 1).toLowerCase() : '';
  if (!ALLOWED_EXTS.has(ext)) {
    return jsonRes(
      { success: false, message: 'Only PDF, DOC, and DOCX files are accepted.' },
      400,
      'no-store',
      corsOrigin
    );
  }

  const applyUrl = (process.env.HRMS_APPLY_API_URL || '').trim();
  const hrmsKey = (process.env.HRMS_API_KEY || '').trim();
  if (!applyUrl || !hrmsKey) {
    return jsonRes({ success: false, message: 'Application service is not configured yet.' }, 503, 'no-store', corsOrigin);
  }

  const notifyUrl = resolveTraceNotifyUrl();
  const inquiryKey = (process.env.INQUIRY_API_KEY || '').trim();
  const shouldNotifyTrace = Boolean(notifyUrl && inquiryKey);
  const resumeBuffer = await resumeEntry.arrayBuffer();
  const resumeMime = resumeEntry.type || 'application/octet-stream';
  const clientIp = getClientIp(event);

  const outgoing = new FormData();
  outgoing.set('full_name', fullName);
  outgoing.set('email', email);
  outgoing.set('phone', phone);
  outgoing.set('job_id', /^\d+$/.test(jobId) ? jobId : '0');
  outgoing.set('experience', experience);
  outgoing.set('message', message);
  outgoing.set('client_ip', clientIp);
  outgoing.set('resume', new Blob([resumeBuffer], { type: resumeMime }), fileName);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), APPLY_TIMEOUT_MS);

  try {
    const upstream = await fetch(applyUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'X-HRMS-API-Key': hrmsKey,
      },
      body: outgoing,
      signal: controller.signal,
    });

    let payload = {};
    try {
      payload = await upstream.json();
    } catch {
      payload = {};
    }

    if (!upstream.ok || payload?.success === false) {
      const safeStatus = [400, 404, 409, 410, 413, 429].includes(upstream.status) ? upstream.status : 502;
      return jsonRes(
        {
          success: false,
          message:
            safeStatus === 502
              ? 'Unable to submit your application right now. Please try again later.'
              : payload?.message || 'Unable to submit your application.',
        },
        safeStatus,
        'no-store',
        corsOrigin
      );
    }

    if (shouldNotifyTrace) {
      const notifyForm = new FormData();
      notifyForm.set('full_name', fullName);
      notifyForm.set('email', email);
      notifyForm.set('phone', phone);
      notifyForm.set('job_title', payload?.jobTitle || 'General Application');
      notifyForm.set('experience', experience);
      notifyForm.set('message', message);
      notifyForm.set('application_id', String(payload?.applicationId ?? 0));
      notifyForm.set('resume', new Blob([resumeBuffer], { type: resumeMime }), fileName);

      const nCtrl = new AbortController();
      const nTimer = setTimeout(() => nCtrl.abort(), NOTIFY_TIMEOUT_MS);
      try {
        await fetch(notifyUrl, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'X-CRM-API-Key': inquiryKey,
          },
          body: notifyForm,
          signal: nCtrl.signal,
        });
      } catch {
        // Non-fatal: candidate & CV are already safely stored in HRMS
      } finally {
        clearTimeout(nTimer);
      }
    }

    return jsonRes(
      {
        success: true,
        applicationId: payload?.applicationId,
        message: payload?.message || 'Thank you. Your application has been submitted to our HR team.',
      },
      201,
      'no-store',
      corsOrigin
    );
  } catch {
    return jsonRes(
      { success: false, message: 'Unable to reach recruitment server right now. Please try again later.' },
      502,
      'no-store',
      corsOrigin
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function handler(event) {
  const rawPath = event?.rawPath || event?.path || '/';
  const path = rawPath.replace(/\/+$/, '') || '/';
  const method = (event?.requestContext?.http?.method || event?.httpMethod || 'GET').toUpperCase();
  const reqOrigin = getHeader(event?.headers, 'origin');
  const corsOrigin = resolveCorsOrigin(reqOrigin);

  // The Function URL is public. Only CloudFront knows this value, so direct calls are refused.
  const originSecret = process.env.ORIGIN_VERIFY_SECRET || '';
  if (originSecret && getHeader(event?.headers, 'x-origin-verify') !== originSecret) {
    return jsonRes({ success: false, message: 'Forbidden.' }, 403, 'no-store');
  }

  if (path === '/api/jobs') {
    if (method === 'GET') return handleJobs(corsOrigin);
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8', Allow: 'GET', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ success: false, message: 'Method not allowed.' }),
    };
  }

  if (path === '/api/contact') {
    if (method === 'OPTIONS') return optionsRes('POST, OPTIONS', 'Content-Type, Accept', corsOrigin);
    if (method === 'POST') return handleContact(event, reqOrigin, corsOrigin);
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8', Allow: 'POST, OPTIONS', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ success: false, message: 'Method not allowed.' }),
    };
  }

  if (path === '/api/apply') {
    if (method === 'OPTIONS') return optionsRes('POST, OPTIONS', 'Accept', corsOrigin);
    if (method === 'POST') return handleApply(event, reqOrigin, corsOrigin);
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8', Allow: 'POST, OPTIONS', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ success: false, message: 'Method not allowed.' }),
    };
  }

  return jsonRes({ success: false, message: 'Not found.' }, 404, 'no-store', corsOrigin);
}
