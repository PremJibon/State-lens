'use client';

import { useCallback, useEffect, useId, useRef } from 'react';
import type { ReactElement } from 'react';
import { useFocusTrap } from '@/components/editor/useFocusTrap';
import { EXAMPLE_PRESETS } from '@/lib/examples';

export interface ExamplesModalProps {
  open: boolean;
  onClose: () => void;
  onSelectExample: (presetId: string) => void;
}

const focusRingClass =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] focus-visible:ring-[var(--color-accent-primary)]';

export function ExamplesModal({
  open,
  onClose,
  onSelectExample,
}: ExamplesModalProps): ReactElement | null {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  const { returnFocus } = useFocusTrap(open, dialogRef);

  const handleClose = useCallback((): void => {
    onClose();
    returnFocus();
  }, [onClose, returnFocus]);

  const handleSelect = useCallback(
    (presetId: string): void => {
      onSelectExample(presetId);
      onClose();
      returnFocus();
    },
    [onClose, onSelectExample, returnFocus],
  );

  useEffect(() => {
    if (!open) return;

    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return (): void => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, handleClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="fixed inset-0 bg-[var(--color-text-primary)]/35 backdrop-blur-xs"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="relative z-10 w-full max-w-3xl max-h-[calc(100dvh-2rem)] flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] shadow-[var(--shadow-lg)] overflow-hidden"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface-elevated)] shrink-0">
          <div className="flex flex-col gap-1">
            <h2
              id={titleId}
              className="text-[var(--font-size-heading-md)] font-semibold text-[var(--color-text-primary)]"
            >
              Example State Machines
            </h2>
            <p
              id={descriptionId}
              className="text-[var(--font-size-body-sm)] text-[var(--color-text-secondary)]"
            >
              Start quickly with a curated state machine preset.
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Close examples modal"
            className={`h-11 w-11 shrink-0 rounded-[var(--radius-md)] inline-flex items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] transition-colors motion-reduce:transition-none cursor-pointer ${focusRingClass}`}
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 overflow-y-auto">
          {EXAMPLE_PRESETS.map((preset) => {
            const stateCount = preset.machine.states.length;
            const transitionCount = preset.machine.transitions.length;

            return (
              <article
                key={preset.id}
                className="flex flex-col justify-between gap-4 p-5 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] hover:border-[var(--color-border-strong)] transition-colors motion-reduce:transition-none"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[var(--font-size-body)] font-semibold text-[var(--color-text-primary)]">
                      {preset.name}
                    </h3>
                    <span className="inline-flex items-center shrink-0 px-2.5 py-0.5 rounded-[var(--radius-full)] bg-[var(--color-accent-soft)] text-[var(--color-accent-primary)] text-[var(--font-size-caption)] font-medium">
                      {preset.category}
                    </span>
                  </div>

                  <p className="text-[var(--font-size-body-sm)] text-[var(--color-text-secondary)] leading-relaxed">
                    {preset.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-text-muted)] text-[var(--font-size-caption)] font-mono">
                      {stateCount} {stateCount === 1 ? 'state' : 'states'}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-text-muted)] text-[var(--font-size-caption)] font-mono">
                      {transitionCount}{' '}
                      {transitionCount === 1 ? 'transition' : 'transitions'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(): void => handleSelect(preset.id)}
                  className={`w-full h-11 px-4 rounded-[var(--radius-md)] inline-flex items-center justify-center bg-[var(--color-accent-primary)] text-[var(--color-background)] hover:bg-[var(--color-accent-hover)] text-[var(--font-size-body-sm)] font-medium transition-colors motion-reduce:transition-none cursor-pointer ${focusRingClass}`}
                >
                  Load Template
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ExamplesModal;
