# Tecnoglance Website

Marketing and corporate website for **Tecnoglance Consulting Pvt. Ltd.**, built with **Next.js 16 (App Router, static export)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, ready for **Cloudflare Pages** deployment with optional build-time CMS sync from TCPL Trace.

## Commands

```bash
npm run dev        # Start local dev server on http://localhost:5473
npm run sync:cms   # Pull latest CMS snapshot into src/data/generated/cms-snapshot.json
npm run build      # Sync CMS snapshot and export static site to out/
npm run start      # Serve static out/ locally on http://localhost:5474
npm run typecheck  # Run TypeScript check (tsc --noEmit)
npm run lint       # Run Oxlint across src/
```

## Architecture

- **`src/app/`** — Next.js App Router pages (static export via `output: 'export'`), dynamic routes for `/services/[slug]`, `/products/[slug]`, and `/blog/[slug]`, plus `sitemap.xml` and `robots.txt`.
- **`src/components/`** — Reusable UI primitives (`src/components/ui/`), page views (`src/components/pages/`), navigation, scroll showcases, and interactive WebGL topography backdrop.
- **`src/lib/cms.ts`** — Typed CMS accessor with fallback defaults, safe URL sanitization, and asset path resolution.
- **`scripts/sync-cms.mjs`** — Server-side build-time CMS sync script (validates schema & URL schemes, writes atomically).
- **`functions/api/contact.ts`** — Cloudflare Pages Function (`POST /api/contact`) with honeypot spam filtering, origin enforcement, size/input validation, and upstream timeout forwarding to Trace.
- **`public/_headers`** — Security headers (HSTS, CSP, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and static asset caching rules for Cloudflare Pages.

## Environment Variables

Copy `.env.example` to `.env.local` for local CMS testing:

```env
CMS_API_URL=http://localhost/perfex_crm/website_cms_api/export
CMS_API_KEY=<export-api-key>
CMS_SYNC_STRICT=0
NEXT_PUBLIC_CONTACT_ENDPOINT=/api/contact
```

## Cloudflare Pages Deployment

- **Build command:** `npm run build`
- **Build output directory:** `out`
- **Production environment variables / secrets:**
  - `CMS_API_URL`
  - `CMS_API_KEY` (secret)
  - `CMS_SYNC_STRICT=1`
  - `TRACE_INQUIRY_API_URL`
  - `INQUIRY_API_KEY` (secret)
  - `ALLOWED_ORIGIN` (e.g. `https://www.tecnoglance.com`)
  - `NEXT_PUBLIC_CONTACT_ENDPOINT=/api/contact`
