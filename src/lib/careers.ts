export const JOBS_ENDPOINT = process.env.NEXT_PUBLIC_JOBS_ENDPOINT || '/api/jobs';
export const APPLY_ENDPOINT = process.env.NEXT_PUBLIC_APPLY_ENDPOINT || '/api/apply';
export const MAX_CV_BYTES = 4 * 1024 * 1024;
export const ALLOWED_CV_EXTS = ['pdf', 'doc', 'docx'];

export interface HrmsJob {
  id: number;
  role: string;
  team: string;
  designation?: string;
  jobType?: string;
  location: string;
  vacancies?: number;
  experience?: string;
  gender?: string;
  closingDate?: string;
  summary: string;
  description?: string;
}

const EXPERIENCE_LABELS: Record<string, string> = {
  '0': 'Fresher',
  '1': '1 Year',
  '2': '2 Years',
  '3': '3 Years',
  '4': '4 Years',
  '5': '5 Years',
  '6': '6 Years',
  '7': '7 Years',
  '8': '8 Years',
  '9': '9 Years',
  '10': '10 Years',
  '11': '10+ Years',
};

const GENDER_LABELS: Record<string, string> = {
  '0': 'Male',
  '1': 'Female',
  '2': 'No Preference',
};

export function formatExperience(raw?: string): string {
  const val = String(raw ?? '').trim();
  if (!val) return '';
  return EXPERIENCE_LABELS[val] ?? val;
}

export function formatGender(raw?: string): string {
  const val = String(raw ?? '').trim();
  if (!val) return '';
  return GENDER_LABELS[val] ?? val;
}

export function formatVacancies(n?: number): string {
  const count = Number(n);
  if (!Number.isFinite(count) || count <= 0) return '';
  return count === 1 ? '1 Opening' : `${count} Openings`;
}

export function formatClosingDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

const ALLOWED_HTML_TAGS = new Set([
  'p',
  'br',
  'ul',
  'ol',
  'li',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'del',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'blockquote',
]);

const DROPPED_HTML_TAGS = new Set(['script', 'style', 'iframe', 'object', 'embed', 'svg']);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function serializeCleanNode(node: Node): string {
  if (node.nodeType === 3) {
    return escapeHtml(node.textContent ?? '');
  }
  if (node.nodeType !== 1) {
    return '';
  }
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  if (DROPPED_HTML_TAGS.has(tag)) {
    return '';
  }
  let inner = '';
  el.childNodes.forEach((child) => {
    inner += serializeCleanNode(child);
  });
  if (tag === 'span') {
    const style = (el.getAttribute('style') ?? '').toLowerCase();
    let wrapped = inner;
    if (/font-weight\s*:\s*(bold|bolder|[6-9]00)/.test(style)) wrapped = `<strong>${wrapped}</strong>`;
    if (/font-style\s*:\s*italic/.test(style)) wrapped = `<em>${wrapped}</em>`;
    if (/text-decoration(?:-line)?\s*:[^;]*underline/.test(style)) wrapped = `<u>${wrapped}</u>`;
    if (/text-decoration(?:-line)?\s*:[^;]*line-through/.test(style)) wrapped = `<s>${wrapped}</s>`;
    return wrapped;
  }
  if (!ALLOWED_HTML_TAGS.has(tag)) {
    return inner;
  }
  if (tag === 'br') {
    return '<br />';
  }
  return `<${tag}>${inner}</${tag}>`;
}

/**
 * Safely render Orbit HRMS rich-text job descriptions or multi-paragraph plain text
 * using a strict tag whitelist with all attributes stripped.
 */
export function sanitizeJobHtml(raw?: string): string {
  const input = String(raw ?? '').trim();
  if (!input) return '';

  if (!/<[a-z][\s\S]*>/i.test(input)) {
    return input
      .split(/\n{2,}/)
      .map((para) => `<p>${escapeHtml(para).replace(/\n/g, '<br />')}</p>`)
      .join('');
  }

  if (typeof DOMParser === 'undefined') {
    return `<p>${escapeHtml(input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())}</p>`;
  }

  const doc = new DOMParser().parseFromString(input, 'text/html');
  let out = '';
  doc.body.childNodes.forEach((child) => {
    out += serializeCleanNode(child);
  });
  return out.trim() || `<p>${escapeHtml(input)}</p>`;
}
