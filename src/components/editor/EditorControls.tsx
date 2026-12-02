'use client';

import { useCallback, useEffect } from 'react';
import type { ReactElement } from 'react';

export type SelectionKind = 'node' | 'edge';

export interface EditorControlsProps {
  selectedId: string | null;
  selectedType: SelectionKind | null;
  isInitialMode: boolean;
  isFinalMode: boolean;
  onAddState: () => void;
  onToggleInitial: (checked: boolean) => void;
  onToggleFinal: (checked: boolean) => void;
  onDeleteSelected: () => void;
  onResetSimulation: () => void;
}

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] px-4 py-2 h-[var(--size-button-height)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)]';

const buttonDefault = `${buttonBase} bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-accent-primary)] hover:text-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]`;
const buttonDanger = `${buttonBase} border-[var(--color-error)] text-[var(--color-error)] hover:bg-[var(--color-error)] hover:text-[var(--color-background)] focus-visible:ring-[var(--color-error)]`;

function ModeToggle({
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

export function EditorControls({
  selectedId,
  selectedType,
  isInitialMode,
  isFinalMode,
  onAddState,
  onToggleInitial,
  onToggleFinal,
  onDeleteSelected,
  onResetSimulation,
}: EditorControlsProps): ReactElement {
  const hasSelection = selectedId !== null;
  const kindLabel =
    selectedType === 'node' ? 'state' : selectedType === 'edge' ? 'transition' : null;
  const selectionText = hasSelection ? `${kindLabel} selected` : 'No selection';

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target.isContentEditable
      ) {
        return;
      }
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        onDeleteSelected();
      }
    },
    [onDeleteSelected],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <nav role="toolbar" aria-label="Editor controls" className="flex flex-wrap items-center justify-between gap-[var(--space-3)] p-[var(--space-3)] border-b border-solid border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        <button type="button" className={buttonDefault} onClick={onAddState}>
          Add State
        </button>
        <ModeToggle
          checked={isInitialMode}
          onChange={onToggleInitial}
          label="Initial"
          ariaLabel="Set initial state"
        />
        <ModeToggle
          checked={isFinalMode}
          onChange={onToggleFinal}
          label="Final"
          ariaLabel="Set final state"
        />
      </div>
      <div className="flex items-center gap-[var(--space-3)]">
        <button type="button" className={buttonDanger} disabled={!hasSelection} onClick={onDeleteSelected}>
          Delete Selected
        </button>
        <button type="button" className={buttonDefault} onClick={onResetSimulation}>
          Reset Simulation
        </button>
      </div>
      <div className="h-[var(--space-6)] w-[1px] bg-[var(--color-border)]"></div>
      <span className="text-[var(--font-size-caption)] text-[var(--color-text-muted)]">
        {selectionText}
      </span>
    </nav>
  );
}
