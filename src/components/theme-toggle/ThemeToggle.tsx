'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ReactElement } from 'react';

type Theme = 'light' | 'dark';

export function ThemeToggle(): ReactElement | null {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'light';
    const stored = window.localStorage.getItem('state-lens:theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return stored === 'light' || stored === 'dark' ? stored : prefersDark ? 'dark' : 'light';
  });

  const applyTheme = useCallback((next: Theme): void => {
    const html = document.documentElement;
    if (next === 'dark') {
      html.setAttribute('data-theme', 'dark');
      html.classList.add('dark');
    } else {
      html.setAttribute('data-theme', 'light');
      html.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    applyTheme(theme);
    window.localStorage.setItem('state-lens:theme', theme);
  }, [theme, applyTheme]);

  const toggle = useCallback((): void => {
    setTheme((prev): Theme => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  if (typeof window === 'undefined') return null;

  return (
    <button
      type="button"
      aria-label="Toggle theme"
      aria-pressed={theme === 'dark'}
      onClick={toggle}
      className="h-12 w-12 rounded-md flex items-center justify-center bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-accent-primary)] hover:text-[var(--color-background)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]"
    >
      {theme === 'light' ? (
        <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ) : (
        <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21c3.59 0 6.603-2.207 8.354-5.646z" />
        </svg>
      )}
      <span className="sr-only">
        {theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
      </span>
    </button>
  );
}
