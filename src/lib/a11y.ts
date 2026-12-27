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
  dark: false,
  textSize: 'default',
  highContrast: false,
  readableSpacing: false,
  highlightLinks: false,
  reduceMotion: false,
};

export function loadA11yState(): A11yState {
  if (typeof window === 'undefined') return DEFAULT_A11Y_STATE;
  try {
    const raw = window.localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return DEFAULT_A11Y_STATE;
    return { ...DEFAULT_A11Y_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_A11Y_STATE;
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
