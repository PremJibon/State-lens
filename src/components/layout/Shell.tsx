'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactElement, ReactNode } from 'react';
import Header from '@/components/layout/Header';
import type { HeaderProps } from '@/components/layout/Header';

export interface ShellProps {
  children: ReactNode;
  sidebar?: ReactNode;
  headerProps?: Omit<HeaderProps, 'onMenuToggle'>;
  footerPanel?: ReactNode;
}

const focusRingClass =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]';

export default function Shell({
  children,
  sidebar,
  headerProps,
  footerPanel,
}: ShellProps): ReactElement {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const hasSidebar = sidebar != null;

  const toggleCollapse = useCallback((): void => {
    setCollapsed((prev) => !prev);
  }, []);

  const openDrawer = useCallback((): void => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback((): void => {
    setDrawerOpen(false);
    previousFocusRef.current?.focus({ preventScroll: true });
    previousFocusRef.current = null;
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;

    mobileCloseRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return (): void => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [drawerOpen, closeDrawer]);

  const handleBackdropKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>): void => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
        event.preventDefault();
        closeDrawer();
      }
    },
    [closeDrawer],
  );

  return (
    <div className="flex flex-col h-[100dvh] min-h-[100dvh] bg-[var(--color-background)] text-[var(--color-text-primary)] overflow-hidden">
      <Header
        {...headerProps}
        onMenuToggle={hasSidebar ? openDrawer : undefined}
      />

      <div className="flex flex-1 min-h-0 pt-[var(--size-header-height)]">
        {hasSidebar ? (
          <aside
            aria-label="Workspace sidebar"
            className={`hidden md:flex flex-col shrink-0 ${
              collapsed ? 'w-14' : 'w-80 lg:w-96'
            } bg-[var(--color-surface)] border-r border-[var(--color-border)] shadow-[var(--shadow-sm)] transition-[width] duration-200 ease-in-out motion-reduce:transition-none overflow-hidden`}
          >
            <div
              className={`flex items-center ${
                collapsed ? 'justify-center px-1.5' : 'justify-between px-4'
              } py-2.5 border-b border-[var(--color-border)] shrink-0`}
            >
              {!collapsed ? (
                <span className="text-[var(--font-size-caption)] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Inspector &amp; Controls
                </span>
              ) : null}
              <button
                type="button"
                onClick={toggleCollapse}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-expanded={!collapsed}
                className={`h-11 w-11 shrink-0 rounded-[var(--radius-md)] inline-flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text-primary)] border border-transparent hover:border-[var(--color-border)] transition-colors motion-reduce:transition-none cursor-pointer ${focusRingClass}`}
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  {collapsed ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 5l7 7-7 7M5 5l7 7-7 7"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
                    />
                  )}
                </svg>
              </button>
            </div>

            <div
              className={
                collapsed
                  ? 'hidden'
                  : 'flex-1 min-h-0 overflow-y-auto p-4 flex flex-col gap-4'
              }
            >
              {sidebar}
            </div>
          </aside>
        ) : null}

        <div className="flex-1 min-w-0 flex flex-col min-h-0 overflow-hidden">
          <main
            id="main-content"
            className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden relative"
          >
            {children}
          </main>

          {footerPanel != null ? (
            <div className="shrink-0 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
              {footerPanel}
            </div>
          ) : null}
        </div>
      </div>

      {hasSidebar && drawerOpen ? (
        <div
          role="button"
          tabIndex={0}
          aria-label="Close workspace sidebar"
          onClick={closeDrawer}
          onKeyDown={handleBackdropKeyDown}
          className="md:hidden fixed inset-0 top-[var(--size-header-height)] z-20 bg-[var(--color-text-primary)]/40 backdrop-blur-[1px]"
        />
      ) : null}

      {hasSidebar ? (
        <aside
          aria-label="Mobile workspace sidebar"
          aria-hidden={!drawerOpen}
          className={`md:hidden fixed left-0 top-[var(--size-header-height)] bottom-0 z-30 w-80 max-w-[calc(100vw-2rem)] flex flex-col bg-[var(--color-surface)] border-r border-[var(--color-border)] shadow-[var(--shadow-lg)] transition-transform duration-200 ease-in-out motion-reduce:transition-none ${
            drawerOpen
              ? 'translate-x-0 visible'
              : '-translate-x-full invisible pointer-events-none'
          }`}
        >
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--color-border)] shrink-0">
            <span className="text-[var(--font-size-caption)] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Inspector &amp; Controls
            </span>
            <button
              ref={mobileCloseRef}
              type="button"
              onClick={closeDrawer}
              aria-label="Close workspace sidebar"
              className={`h-11 w-11 shrink-0 rounded-[var(--radius-md)] inline-flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text-primary)] border border-transparent hover:border-[var(--color-border)] transition-colors motion-reduce:transition-none cursor-pointer ${focusRingClass}`}
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col gap-4">
            {sidebar}
          </div>
        </aside>
      ) : null}
    </div>
  );
}
