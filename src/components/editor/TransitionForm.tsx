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

const inputBase =
  'block w-full rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] px-3 py-2 h-[var(--size-input-height)] text-[var(--font-size-body-sm)] placeholder-[var(--color-text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]';

const buttonCancel =
  'inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] px-4 py-2 h-[var(--size-button-height)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer hover:text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]';

const buttonSave =
  'inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] text-[var(--color-background)] px-4 py-2 h-[var(--size-button-height)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer hover:bg-[var(--color-accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]';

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

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        returnFocus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, returnFocus]);

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault();
      onSave(label);
    },
    [label, onSave],
  );

  const handleLabelChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setLabel(event.target.value);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-hidden={!open}>
      <div className="fixed inset-0 bg-[var(--color-text-primary)] opacity-20"></div>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="transition-form-title"
        className="fixed left-1/2 top-1/4 -translate-x-1/2 w-full max-w-md p-[var(--space-6)] rounded-[var(--radius-lg)] bg-[var(--color-surface)] border border-solid border-[var(--color-border)] shadow-[var(--shadow-md)]"
      >
        <h2 id="transition-form-title" className="text-[var(--font-size-body-lg)] font-semibold text-[var(--color-text-primary)]">
          Edit Transition
        </h2>
        <form onSubmit={handleSubmit} className="mt-[var(--space-6)] space-y-[var(--space-4)]">
          <div className="grid grid-cols-2 gap-[var(--space-4)]">
            <div className="space-y-[var(--space-3)]">
              <label className="block text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-secondary)]">Source state</label>
              <input type="text" disabled value={sourceId} className={inputBase} />
              {sourceLabel ? (
                <p className="text-[var(--font-size-caption)] text-[var(--color-text-muted)]">{sourceLabel}</p>
              ) : null}
            </div>
            <div className="space-y-[var(--space-3)]">
              <label className="block text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-secondary)]">Target state</label>
              <input type="text" disabled value={targetId} className={inputBase} />
              {targetLabel ? (
                <p className="text-[var(--font-size-caption)] text-[var(--color-text-muted)]">{targetLabel}</p>
              ) : null}
            </div>
          </div>
          <div className="space-y-[var(--space-3)]">
            <label htmlFor="transition-form-label" className="block text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-secondary)]">
              Label
            </label>
            <input
              id="transition-form-label"
              ref={labelRef}
              autoFocus
              value={label}
              onChange={handleLabelChange}
              className={inputBase}
            />
          </div>
          <div className="flex justify-end gap-[var(--space-3)] pt-[var(--space-4)] border-t border-solid border-[var(--color-border)]">
            <button type="button" className={buttonCancel} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={buttonSave}>Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
