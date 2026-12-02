'use client';

import { useCallback, useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export interface UseFocusTrapReturn {
  returnFocus: () => void;
}

/**
 * Traps Tab focus inside a dialog container while open and remembers the
 * element that had focus before the dialog opened so it can be restored on
 * close (e.g. after an Escape dismissal).
 */
export function useFocusTrap(
  open: boolean,
  containerRef: React.RefObject<HTMLElement | null>,
): UseFocusTrapReturn {
  const previousActiveRef = useRef<HTMLElement | null>(null);

  const handleKeydown = useCallback(
    (event: KeyboardEvent): void => {
      if (event.key !== 'Tab') return;
      const container = containerRef.current;
      if (!container) return;
      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el): boolean => !el.hasAttribute('disabled'));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (event.shiftKey) {
        if (!active || active === first || !focusable.includes(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [containerRef],
  );

  useEffect(() => {
    if (!open) return;
    previousActiveRef.current = document.activeElement as HTMLElement | null;
    window.addEventListener('keydown', handleKeydown);
    return (): void => {
      window.removeEventListener('keydown', handleKeydown);
    };
  }, [open, handleKeydown]);

  const returnFocus = useCallback((): void => {
    previousActiveRef.current?.focus({ preventScroll: true });
    previousActiveRef.current = null;
  }, []);

  return { returnFocus };
}
