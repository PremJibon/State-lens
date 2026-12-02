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
  defaultPosition?: { x: number; y: number };
}

const focusRingClass =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] focus-visible:ring-[var(--color-accent-primary)]';

const inputBase =
  `block w-full rounded-[var(--radius-md)] border border-solid border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)] px-3 py-2 h-[var(--size-input-height)] text-[var(--font-size-body-sm)] placeholder-[var(--color-text-muted)] ${focusRingClass}`;

const buttonCancel =
  `inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] px-4 py-2 h-[var(--size-button-height)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer hover:text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)] ${focusRingClass}`;

const buttonSave =
  `inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] text-[var(--background)] px-4 py-2 h-[var(--size-button-height)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer hover:bg-[var(--color-accent-hover)] ${focusRingClass}`;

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
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid min-h-11 px-4 text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer ${focusRingClass} ${
        checked
          ? 'border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] text-[var(--background)]'
          : 'border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-accent-primary)] hover:text-[var(--color-text-primary)]'
      }`}
      onClick={() => onChange(!checked)}
    >
      {label}
    </button>
  );
}

/** Modal dialog for creating or editing a state with optional advanced coordinates. */
export function StateForm({
  open,
  onClose,
  onSave,
  initialState,
  defaultPosition,
}: StateFormProps): ReactElement | null {
  const [label, setLabel] = useState(initialState?.label ?? '');
  const [x, setX] = useState(initialState?.x ?? defaultPosition?.x ?? 120);
  const [y, setY] = useState(initialState?.y ?? defaultPosition?.y ?? 120);
  const [isInitial, setIsInitial] = useState(initialState?.isInitial ?? false);
  const [isFinal, setIsFinal] = useState(initialState?.isFinal ?? false);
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
      const trimmed = label.trim() || 'Untitled State';
      onSave({ label: trimmed, x, y, isInitial, isFinal });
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
        aria-labelledby="state-form-title"
        className="relative z-10 w-full max-w-md p-[var(--space-6)] rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)] border border-solid border-[var(--color-border)] shadow-[var(--shadow-lg)]"
      >
        <h2
          id="state-form-title"
          className="text-[var(--font-size-heading-md)] font-semibold text-[var(--color-text-primary)]"
        >
          {initialState ? 'Edit State' : 'Add State'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-[var(--space-4)] space-y-[var(--space-4)]">
          <div className="space-y-[var(--space-2)]">
            <label
              htmlFor="state-form-label"
              className="block text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-secondary)]"
            >
              Label
            </label>
            <input
              id="state-form-label"
              ref={labelRef}
              autoFocus
              maxLength={120}
              placeholder="e.g. Loading, Authenticated"
              value={label}
              onChange={handleLabelChange}
              className={inputBase}
            />
          </div>

          <div className="flex items-center gap-[var(--space-3)]">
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

          <details className="rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] p-[var(--space-3)]">
            <summary className="cursor-pointer text-[var(--font-size-caption)] font-medium text-[var(--color-text-secondary)] select-none">
              Advanced position ({Math.round(x)}, {Math.round(y)})
            </summary>
            <div className="grid grid-cols-2 gap-[var(--space-3)] mt-[var(--space-3)]">
              <div className="space-y-[var(--space-1)]">
                <label
                  htmlFor="state-form-x"
                  className="block text-[var(--font-size-caption)] font-medium text-[var(--color-text-secondary)]"
                >
                  X position
                </label>
                <input
                  id="state-form-x"
                  type="number"
                  min="0"
                  value={x}
                  onChange={handleXChange}
                  className={inputBase}
                />
              </div>
              <div className="space-y-[var(--space-1)]">
                <label
                  htmlFor="state-form-y"
                  className="block text-[var(--font-size-caption)] font-medium text-[var(--color-text-secondary)]"
                >
                  Y position
                </label>
                <input
                  id="state-form-y"
                  type="number"
                  min="0"
                  value={y}
                  onChange={handleYChange}
                  className={inputBase}
                />
              </div>
            </div>
          </details>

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
