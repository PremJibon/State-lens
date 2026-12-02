'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent, ReactElement } from 'react';
import type { State } from '@/lib/state-machine';
import { useFocusTrap } from '@/components/editor/useFocusTrap';

export interface StateFormPayload {
  label: string;
  x: number;
  y: number;
  isInitial: boolean;
  isFinal: boolean;
}

export interface StateFormProps {
  open: boolean;
  onClose: () => void;
  onSave: (payload: StateFormPayload) => void;
  initialState?: State;
}

const inputBase =
  'block w-full rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] px-3 py-2 h-[var(--size-input-height)] text-[var(--font-size-body-sm)] placeholder-[var(--color-text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]';

const buttonCancel =
  'inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] px-4 py-2 h-[var(--size-button-height)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer hover:text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]';

const buttonSave =
  'inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] text-[var(--color-background)] px-4 py-2 h-[var(--size-button-height)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer hover:bg-[var(--color-accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]';

function FormSwitch({
  checked,
  onChange,
  label,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  ariaLabel: string;
}): ReactElement {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      className={`
        inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] h-12 px-3 text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)]
        ${checked
          ? 'border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] text-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]'
          : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-accent-primary)] hover:text-[var(--color-text-primary)]'}
      `}
      onClick={() => onChange(!checked)}
    >
      {label}
    </button>
  );
}

export function StateForm({
  open,
  onClose,
  onSave,
  initialState,
}: StateFormProps): ReactElement | null {
  const [label, setLabel] = useState(initialState?.label ?? '');
  const [x, setX] = useState(initialState?.x ?? 0);
  const [y, setY] = useState(initialState?.y ?? 0);
  const [isInitial, setIsInitial] = useState(initialState?.isInitial ?? false);
  const [isFinal, setIsFinal] = useState(initialState?.isFinal ?? false);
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
      onSave({ label, x, y, isInitial, isFinal });
    },
    [label, x, y, isInitial, isFinal, onSave],
  );

  const handleLabelChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setLabel(event.target.value);
  }, []);

  const handleXChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setX(Math.max(0, Number(event.target.value) || 0));
  }, []);

  const handleYChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setY(Math.max(0, Number(event.target.value) || 0));
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-hidden={!open}>
      <div className="fixed inset-0 bg-[var(--color-text-primary)] opacity-20"></div>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="state-form-title"
        className="fixed left-1/2 top-1/4 -translate-x-1/2 w-full max-w-md p-[var(--space-6)] rounded-[var(--radius-lg)] bg-[var(--color-surface)] border border-solid border-[var(--color-border)] shadow-[var(--shadow-md)]"
      >
        <h2 id="state-form-title" className="text-[var(--font-size-body-lg)] font-semibold text-[var(--color-text-primary)]">
          {initialState ? 'Edit State' : 'Add State'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-[var(--space-6)] space-y-[var(--space-4)]">
          <div className="space-y-[var(--space-3)]">
            <label htmlFor="state-form-label" className="block text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-secondary)]">
              Label
            </label>
            <input
              id="state-form-label"
              ref={labelRef}
              autoFocus
              value={label}
              onChange={handleLabelChange}
              className={inputBase}
            />
          </div>
          <div className="grid grid-cols-2 gap-[var(--space-4)]">
            <div className="space-y-[var(--space-3)]">
              <label className="block text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-secondary)]">X position</label>
              <input
                type="number"
                min="0"
                value={x}
                onChange={handleXChange}
                className={inputBase}
              />
            </div>
            <div className="space-y-[var(--space-3)]">
              <label className="block text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-secondary)]">Y position</label>
              <input
                type="number"
                min="0"
                value={y}
                onChange={handleYChange}
                className={inputBase}
              />
            </div>
          </div>
          <div className="flex items-center gap-[var(--space-4)]">
            <FormSwitch
              checked={isInitial}
              onChange={setIsInitial}
              label="Initial"
              ariaLabel="Mark as initial state"
            />
            <FormSwitch
              checked={isFinal}
              onChange={setIsFinal}
              label="Final"
              ariaLabel="Mark as final state"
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
