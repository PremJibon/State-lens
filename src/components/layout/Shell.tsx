'use client';

import { type ReactElement, type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import Header from '@/components/layout/Header';

export interface ShellProps {
  children: ReactNode;
  sidebar?: ReactNode;
}

const SIDEBAR_EXPANDED_WIDTH = 'w-96'; // 24rem
const SIDEBAR_COLLAPSED_WIDTH = 'w-64'; // 16rem

export default function Shell({ children, sidebar }: ShellProps): ReactElement {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const reducedMotion = useMemo((): boolean => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    const update = (): void => {
      setIsMobile(typeof window !== 'undefined' && window.innerWidth < 768);
    };
    update();
    window.addEventListener('resize', update);
    return (): void => {
      window.removeEventListener('resize', update);
    };
  }, []);

  const hasSidebar = sidebar != null;
  const showDesktopSidebar = hasSidebar && !isMobile;

  const toggleCollapse = useCallback((): void => {
    setCollapsed((prev) => !prev);
  }, []);
  const openDrawer = useCallback((): void => setDrawerOpen(true), []);
  const closeDrawer = useCallback((): void => setDrawerOpen(false), []);

  return (
    <div className="flex flex-col h-full min-h-[100dvh] bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <Header onMenuToggle={openDrawer} />
      <div className="flex flex-1 relative min-h-0">
        {showDesktopSidebar && (
          <aside
            aria-label="Sidebar navigation"
            className={`z-30 sticky top-[var(--size-header-height)] h-[calc(100dvh-var(--size-header-height))] ${collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_EXPANDED_WIDTH} bg-[var(--color-surface)] border-r-[var(--color-border)] shadow-[var(--shadow-sm)] ${reducedMotion ? '' : 'transition-width duration-200 ease-in-out'} flex-shrink-0`}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b-[var(--color-border)]">
              <button
                type="button"
                onClick={toggleCollapse}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="h-12 w-12 rounded-md flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-[var(--color-border)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  {collapsed ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19h14" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 5H5" />
                  )}
                </svg>
              </button>
            </div>
            <div className="p-4 overflow-y-auto">{sidebar}</div>
          </aside>
        )}
        {hasSidebar && isMobile && (
          <aside
            aria-label="Navigation drawer"
            className={`z-30 fixed left-0 top-[var(--size-header-height)] h-full ${drawerOpen ? 'translate-x-0' : '-translate-x-full'} w-64 bg-[var(--color-surface)] border-r-[var(--color-border)] shadow-[var(--shadow-md)] ${reducedMotion ? '' : 'transition-transform duration-200 ease-in-out'} flex-shrink-0`}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b-[var(--color-border)]">
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation"
                className="h-12 w-12 rounded-md flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-[var(--color-border)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4 overflow-y-auto">{sidebar}</div>
          </aside>
        )}
        <main
          id="main-content"
          className={`flex-1 overflow-auto min-h-0 pt-[var(--size-header-height)] p-6 ${showDesktopSidebar ? `ml-${collapsed ? '64' : '96'}` : ''}`}
        >
          {children}
        </main>
        {hasSidebar && isMobile && drawerOpen && (
          <div
            tabIndex={0}
            role="button"
            aria-label="Close navigation drawer"
            className="fixed inset-0 z-20"
            onClick={closeDrawer}
            onKeyDown={(event): void => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                closeDrawer();
              }
            }}
            style={{ backgroundColor: 'var(--color-text-primary)', opacity: 0.5 }}
          />
        )}
      </div>
    </div>
  );
}
