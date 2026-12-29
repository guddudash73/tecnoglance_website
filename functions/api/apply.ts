/**
 * Cloudflare Pages Function: POST /api/apply
 * 1. Validates origin, multipart payload, honeypot, size, and CV extension.
 * 2. Saves candidate info + CV permanently ONLY inside TCPL Orbit HRMS (/website_api/apply_candidate).
 * 3. Forwards candidate summary + ephemeral CV attachment to TCPL Trace (/website_cms_api/notify_career),
 *    which emails hr@tecnoglance.com (with CV attached strictly in memory — zero Trace storage!)
 *    and sends a confirmation auto-reply to the candidate via Trace's Gmail/SMTP settings.
 *
 * Required Cloudflare Pages Secrets/Vars:
 *   HRMS_APPLY_API_URL      e.g. https://orbit.tcplgroups.com/website_api/apply_candidate
 *   HRMS_API_KEY            Key from tcpl-orbit application/config/website_api.php
 * For automated HR emails via Trace Gmail/SMTP:
 *   TRACE_INQUIRY_API_URL   Used to derive /website_cms_api/notify_career (or set TRACE_CAREER_NOTIFY_URL)
 *   TRACE_CAREER_NOTIFY_URL Optional explicit override, e.g. https://trace.tcplgroups.com/website_cms_api/notify_career
 *   INQUIRY_API_KEY         Write-only key from Trace -> Settings -> Website CMS
 * Optional:
 *   ALLOWED_ORIGIN          e.g. https://www.tecnoglance.com
 */

interface Env {
  HRMS_APPLY_API_URL?: string;
  HRMS_API_KEY?: string;
  TRACE_INQUIRY_API_URL?: string;
  TRACE_CAREER_NOTIFY_URL?: string;
  INQUIRY_API_KEY?: string;
  ALLOWED_ORIGIN?: string;
}

const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_TOTAL_BYTES = 6 * 1024 * 1024; // 6 MB multipart ceiling
const ALLOWED_EXTS = new Set(['pdf', 'doc', 'docx']);
const UPSTREAM_TIMEOUT_MS = 20000;
const NOTIFY_TIMEOUT_MS = 15000;

function resolveAllowedOrigin(request: Request, env: Env): string | undefined {
  const reqOrigin = request.headers.get('Origin') || '';
  const allowedOrigin = (env.ALLOWED_ORIGIN || '').trim();
  return allowedOrigin && reqOrigin === allowedOrigin ? reqOrigin : undefined;
}

function resolveTraceNotifyUrl(env: Env): string {
  const explicit = (env.TRACE_CAREER_NOTIFY_URL || '').trim();
  if (explicit) return explicit;
  const inq = (env.TRACE_INQUIRY_API_URL || '').trim();
  if (inq.endsWith('/inquiry')) {
    return inq.slice(0, -'/inquiry'.length) + '/notify_career';
  }
  return '';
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
      'Access-Control-Allow-Headers': 'Accept',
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
  if (!contentType.toLowerCase().includes('multipart/form-data')) {
    return jsonRes({ success: false, message: 'Expected multipart form submission.' }, 415, corsOrigin);
  }

  const contentLen = Number(request.headers.get('Content-Length') || '0');
  if (contentLen > MAX_TOTAL_BYTES) {
    return jsonRes({ success: false, message: 'Application payload is too large (CV max 5 MB).' }, 413, corsOrigin);
  }

  let incoming: FormData;
  try {
    incoming = await request.formData();
  } catch {
    return jsonRes({ success: false, message: 'Invalid form submission.' }, 400, corsOrigin);
  }

  // Silent honeypot drop for bots
  const honeypot = String(incoming.get('website') ?? '').trim();
  if (honeypot !== '') {
    return jsonRes({ success: true, message: 'Thank you. Your application has been received.' }, 200, corsOrigin);
  }

  const fullName = String(incoming.get('full_name') ?? '').trim();
  const email = String(incoming.get('email') ?? '').trim();
  const phone = String(incoming.get('phone') ?? '').trim();
  const jobId = String(incoming.get('job_id') ?? '0').trim();
  const experience = String(incoming.get('experience') ?? '').trim();
  const message = String(incoming.get('message') ?? '').trim();
  const resumeEntry = incoming.get('resume');

  if (fullName.length < 2 || fullName.length > 191) {
    return jsonRes({ success: false, message: 'Please enter a valid full name.' }, 400, corsOrigin);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 191) {
    return jsonRes({ success: false, message: 'Please enter a valid email address.' }, 400, corsOrigin);
  }
  const phoneDigits = phone.replace(/[^0-9]/g, '');
  if (phoneDigits.length < 7 || phone.length > 30) {
    return jsonRes({ success: false, message: 'Please enter a valid phone number.' }, 400, corsOrigin);
  }
  if (experience.length > 255 || message.length > 4000) {
    return jsonRes({ success: false, message: 'Input exceeds allowed length.' }, 400, corsOrigin);
  }
  if (!(resumeEntry instanceof File) || resumeEntry.size <= 0) {
    return jsonRes({ success: false, message: 'Please attach your CV (PDF, DOC, or DOCX).' }, 400, corsOrigin);
  }
  if (resumeEntry.size > MAX_RESUME_BYTES) {
    return jsonRes({ success: false, message: 'CV file must be under 5 MB.' }, 413, corsOrigin);
  }

  const dotIdx = resumeEntry.name.lastIndexOf('.');
  const ext = dotIdx >= 0 ? resumeEntry.name.slice(dotIdx + 1).toLowerCase() : '';
  if (!ALLOWED_EXTS.has(ext)) {
    return jsonRes({ success: false, message: 'Only PDF, DOC, and DOCX files are accepted.' }, 400, corsOrigin);
  }

  const applyUrl = (env.HRMS_APPLY_API_URL || '').trim();
  const hrmsKey = (env.HRMS_API_KEY || '').trim();
  if (!applyUrl || !hrmsKey) {
    return jsonRes({ success: false, message: 'Application service is not configured yet.' }, 503, corsOrigin);
  }

  // Buffer CV once so it can be forwarded to BOTH HRMS (stored) AND Trace (emailed in memory only)
  const notifyUrl = resolveTraceNotifyUrl(env);
  const inquiryKey = (env.INQUIRY_API_KEY || '').trim();
  const shouldNotifyTrace = Boolean(notifyUrl && inquiryKey);
  const resumeBuffer = shouldNotifyTrace ? await resumeEntry.arrayBuffer() : null;
  const resumeMime = resumeEntry.type || 'application/octet-stream';

  const outgoing = new FormData();
  outgoing.set('full_name', fullName);
  outgoing.set('email', email);
  outgoing.set('phone', phone);
  outgoing.set('job_id', /^\d+$/.test(jobId) ? jobId : '0');
  outgoing.set('experience', experience);
  outgoing.set('message', message);
  outgoing.set('client_ip', request.headers.get('CF-Connecting-IP') || '');
  outgoing.set(
    'resume',
    resumeBuffer ? new Blob([resumeBuffer], { type: resumeMime }) : resumeEntry,
    resumeEntry.name
  );

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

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

    let payload: {
      success?: boolean;
      message?: string;
      applicationId?: number;
      jobTitle?: string;
    } = {};
    try {
      payload = (await upstream.json()) as {
        success?: boolean;
        message?: string;
        applicationId?: number;
        jobTitle?: string;
      };
    } catch {
      payload = {};
    }

    if (!upstream.ok || payload.success === false) {
      const safeStatus =
        upstream.status === 400 ||
        upstream.status === 404 ||
        upstream.status === 409 ||
        upstream.status === 410 ||
        upstream.status === 413 ||
        upstream.status === 429
          ? upstream.status
          : 502;
      return jsonRes(
        {
          success: false,
          message:
            safeStatus === 502
              ? 'Unable to submit your application right now. Please try again later.'
              : payload.message || 'Unable to submit your application.',
        },
        safeStatus,
        corsOrigin
      );
    }

    // Trigger Trace to email hr@tecnoglance.com with CV attached strictly in memory (zero Trace storage!)
    if (shouldNotifyTrace && resumeBuffer) {
      const notifyForm = new FormData();
      notifyForm.set('full_name', fullName);
      notifyForm.set('email', email);
      notifyForm.set('phone', phone);
      notifyForm.set('job_title', payload.jobTitle || 'General Application');
      notifyForm.set('experience', experience);
      notifyForm.set('message', message);
      notifyForm.set('application_id', String(payload.applicationId ?? 0));
      notifyForm.set('resume', new Blob([resumeBuffer], { type: resumeMime }), resumeEntry.name);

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
        applicationId: payload.applicationId,
        message: payload.message || 'Thank you. Your application has been submitted to our HR team.',
      },
      201,
      corsOrigin
    );
  } catch {
    return jsonRes(
      { success: false, message: 'Unable to reach recruitment server right now. Please try again later.' },
      502,
      corsOrigin
    );
  } finally {
    clearTimeout(timeoutId);
  }
};
