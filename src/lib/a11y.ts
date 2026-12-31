export interface A11yState {
  dark: boolean;
  textSize: 'default' | 'lg' | 'xl';
  highContrast: boolean;
  readableSpacing: boolean;
  highlightLinks: boolean;
  reduceMotion: boolean;
}

export const A11Y_STORAGE_KEY = 'tc_a11y_prefs_v1';
export const A11Y_SYNC_EVENT = 'tc-a11y-sync';

export const DEFAULT_A11Y_STATE: A11yState = {
  dark: true,
  textSize: 'default',
  highContrast: false,
  readableSpacing: false,
  highlightLinks: false,
  reduceMotion: false,
};

/**
 * Resolves the visitor's OS/browser color scheme when available.
 * Falls back to dark mode whenever the system preference cannot be fetched
 * or reports neither light nor dark (`no-preference`).
 */
export function resolveSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  try {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    if (prefersDark) return true;
    if (prefersLight) return false;
    return true;
  } catch {
    return true;
  }
}

export function hasExplicitThemePreference(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<A11yState> | null;
    return Boolean(parsed && typeof parsed.dark === 'boolean');
  } catch {
    return false;
  }
}

export function loadA11yState(): A11yState {
  const fallbackDark = resolveSystemPrefersDark();
  if (typeof window === 'undefined') {
    return { ...DEFAULT_A11Y_STATE, dark: fallbackDark };
  }
  try {
    const raw = window.localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_A11Y_STATE, dark: fallbackDark };
    const parsed = JSON.parse(raw) as Partial<A11yState> | null;
    const resolvedDark =
      parsed && typeof parsed.dark === 'boolean' ? parsed.dark : fallbackDark;
    return { ...DEFAULT_A11Y_STATE, ...(parsed || {}), dark: resolvedDark };
  } catch {
    return { ...DEFAULT_A11Y_STATE, dark: fallbackDark };
  }
}

export function applyA11yState(state: A11yState): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const root = document.documentElement;
  const themeChanged = root.classList.contains('dark') !== state.dark;

  if (themeChanged) {
    root.classList.add('tc-theme-switching');
  }

  root.classList.toggle('dark', state.dark);
  root.classList.toggle('a11y-text-lg', state.textSize === 'lg');
  root.classList.toggle('a11y-text-xl', state.textSize === 'xl');
  root.classList.toggle('a11y-contrast', state.highContrast);
  root.classList.toggle('a11y-readable', state.readableSpacing);
  root.classList.toggle('a11y-links', state.highlightLinks);
  root.classList.toggle('a11y-reduce-motion', state.reduceMotion);

  if (themeChanged) {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        root.classList.remove('tc-theme-switching');
      });
    });
  }

  try {
    window.localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function broadcastA11yState(state: A11yState): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(A11Y_SYNC_EVENT, { detail: state }));
}

export function toggleThemeMode(): boolean {
  const current = loadA11yState();
  const next: A11yState = { ...current, dark: !current.dark };
  applyA11yState(next);
  broadcastA11yState(next);
  return next.dark;
}
