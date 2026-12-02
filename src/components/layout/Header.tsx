import type { ReactElement } from 'react';
import { ThemeToggle } from '@/components/theme-toggle/ThemeToggle';

export interface HeaderProps {
  onMenuToggle?: () => void;
}

export default function Header({ onMenuToggle }: HeaderProps): ReactElement {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 h-[var(--size-header-height)] bg-[var(--color-surface)] border-b-[var(--color-border)] shadow-[var(--shadow-sm)] flex items-center justify-between gap-2 px-4"
    >
      <div className="flex items-center gap-3">
        {onMenuToggle ? (
          <button
            type="button"
            aria-label="Toggle navigation"
            onClick={onMenuToggle}
            className="h-12 w-12 rounded-md flex items-center justify-center bg-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-text-muted)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span className="sr-only">Menu</span>
          </button>
        ) : null}
        <h1 className="font-bold text-[var(--font-size-heading-xl)] tracking-tight text-[var(--color-text-primary)]">
          State Lens
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
      </div>
    </header>
  );
}
