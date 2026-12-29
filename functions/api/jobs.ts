/**
 * Cloudflare Pages Function: GET /api/jobs
 * Fetches published, non-expired open job postings directly from TCPL Orbit HRMS
 * while keeping HRMS_API_KEY strictly server-side.
 *
 * Edge-cached for 60s (stale-while-revalidate 300s) so new postings or closures
 * made inside HRMS appear on /careers automatically without rebuilding the site.
 *
 * Required Cloudflare Pages Secrets/Vars:
 *   HRMS_JOBS_API_URL  e.g. https://orbit.tcplgroups.com/website_api/jobs
 *   HRMS_API_KEY       Key from tcpl-orbit application/config/website_api.php
 */

interface Env {
  HRMS_JOBS_API_URL?: string;
  HRMS_API_KEY?: string;
  ALLOWED_ORIGIN?: string;
}

const UPSTREAM_TIMEOUT_MS = 10000;

function resolveAllowedOrigin(request: Request, env: Env): string | undefined {
  const reqOrigin = request.headers.get('Origin') || '';
  const allowedOrigin = (env.ALLOWED_ORIGIN || '').trim();
  return allowedOrigin && reqOrigin === allowedOrigin ? reqOrigin : undefined;
}

function jsonRes(body: Record<string, unknown>, status = 200, cacheControl = 'no-store', origin?: string) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Vary'] = 'Origin';
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export const onRequestGet = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;
  const corsOrigin = resolveAllowedOrigin(request, env);

  const jobsUrl = (env.HRMS_JOBS_API_URL || '').trim();
  const hrmsKey = (env.HRMS_API_KEY || '').trim();

  if (!jobsUrl || !hrmsKey) {
    return jsonRes({ success: true, configured: false, jobs: [] }, 200, 'no-store', corsOrigin);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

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

    const data = (await upstream.json()) as { success?: boolean; jobs?: unknown[] };
    const jobs = Array.isArray(data.jobs) ? data.jobs : [];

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
};
