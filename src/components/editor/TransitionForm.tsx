'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent, ReactElement } from 'react';
import { useFocusTrap } from '@/components/editor/useFocusTrap';

export interface TransitionFormProps {
  open: boolean;
  onClose: () => void;
  onSave: (label: string) => void;
  initialTransition?: { sourceId: string; targetId: string; label: string };
  sourceLabel?: string;
  targetLabel?: string;
}

const focusRingClass =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] focus-visible:ring-[var(--color-accent-primary)]';

const inputBase =
  `block w-full rounded-[var(--radius-md)] border border-solid border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)] px-3 py-2 h-[var(--size-input-height)] text-[var(--font-size-body-sm)] placeholder-[var(--color-text-muted)] ${focusRingClass}`;

const buttonCancel =
  `inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] px-4 py-2 h-[var(--size-button-height)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer hover:text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)] ${focusRingClass}`;

const buttonSave =
  `inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] text-[var(--background)] px-4 py-2 h-[var(--size-button-height)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer hover:bg-[var(--color-accent-hover)] ${focusRingClass}`;

/** Modal dialog for editing a transition event label. */
export function TransitionForm({
  open,
  onClose,
  onSave,
  initialTransition,
  sourceLabel,
  targetLabel,
}: TransitionFormProps): ReactElement | null {
  const [label, setLabel] = useState(initialTransition?.label ?? '');
  const sourceId = initialTransition?.sourceId ?? '';
  const targetId = initialTransition?.targetId ?? '';
  const labelRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const { returnFocus } = useFocusTrap(open, dialogRef);

  const handleClose = useCallback((): void => {
    onClose();
    returnFocus();
  }, [onClose, returnFocus]);

  useEffect(() => {
    if (!open) return;
    labelRef.current?.focus();
    labelRef.current?.select();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, handleClose]);

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault();
      onSave(label.trim());
    },
    [label, onSave],
  );

  const handleLabelChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setLabel(event.target.value);
  }, []);

  if (!open) return null;

  const displaySource = sourceLabel?.trim() || sourceId || 'Unknown';
  const displayTarget = targetLabel?.trim() || targetId || 'Unknown';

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
        aria-labelledby="transition-form-title"
        className="relative z-10 w-full max-w-md p-[var(--space-6)] rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-solid border-[var(--color-border)] shadow-[var(--shadow-lg)]"
      >
        <h2
          id="transition-form-title"
          className="text-[var(--font-size-heading-md)] font-semibold text-[var(--color-text-primary)]"
        >
          Edit Transition
        </h2>
        <form onSubmit={handleSubmit} className="mt-[var(--space-4)] space-y-[var(--space-4)]">
          <div className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-[var(--font-size-body-sm)]">
            <span className="truncate font-semibold text-[var(--color-text-primary)]">
              {displaySource}
            </span>
            <span aria-hidden="true" className="text-[var(--color-accent-primary)] font-mono shrink-0">
              -&gt;
            </span>
            <span className="truncate font-semibold text-[var(--color-text-primary)]">
              {displayTarget}
            </span>
          </div>

          <div className="space-y-[var(--space-2)]">
            <label
              htmlFor="transition-form-label"
              className="block text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-secondary)]"
            >
              Event / Trigger Label
            </label>
            <input
              id="transition-form-label"
              ref={labelRef}
              autoFocus
              maxLength={120}
              placeholder="e.g. SUBMIT, TIMER_EXPIRED"
              value={label}
              onChange={handleLabelChange}
              className={`${inputBase} font-mono`}
            />
          </div>

          <div className="flex justify-end gap-[var(--space-3)] pt-[var(--space-4)] border-t border-solid border-[var(--color-border)]">
            <button type="button" className={buttonCancel} onClick={handleClose}>
              Cancel
            </button>
            <button type="submit" className={buttonSave}>
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
