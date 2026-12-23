import { useCallback, useEffect, useState } from 'react';

export type ThemePreference = 'system' | 'light' | 'dark';

const THEME_STORAGE_KEY = 'karticky_theme';

function readStoredTheme(): ThemePreference {
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    if (val === 'light' || val === 'dark') return val;
  } catch {}
  return 'system';
}

function applyThemeToDocument(pref: ThemePreference) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolvedDark = pref === 'dark' || (pref === 'system' && prefersDark);

  if (meta) {
    meta.setAttribute('content', pref === 'system' ? 'light dark' : pref);
  }
  document.documentElement.classList.toggle('dark', resolvedDark);
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemePreference>(() => readStoredTheme());

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (theme === 'system') applyThemeToDocument('system');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  const setTheme = useCallback((next: ThemePreference) => {
    setThemeState(next);
    try {
      if (next === 'system') {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      }
    } catch {}
  }, []);

  return { theme, setTheme };
}
