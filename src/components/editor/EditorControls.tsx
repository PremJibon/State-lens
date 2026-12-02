'use client';

import { useCallback, useEffect } from 'react';
import type { ChangeEvent, ReactElement } from 'react';
import type { SelectionKind } from '@/components/editor/useSelection';
import type { State, StateMachine } from '@/lib/state-machine';
import { getStateById } from '@/lib/state-machine';

export interface EditorControlsProps {
  machine: StateMachine;
  selectedId: string | null;
  selectedType: SelectionKind | null;
  onAddState: () => void;
  onUpdateState: (
    stateId: string,
    patch: Partial<Pick<State, 'label' | 'isInitial' | 'isFinal'>>,
  ) => void;
  onUpdateTransition: (transitionId: string, label: string) => void;
  onEditDetails: () => void;
  onDeleteSelected: () => void;
  onAutoLayout: () => void;
}

const focusRingClass =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] focus-visible:ring-[var(--color-accent-primary)]';

const buttonBase =
  `inline-flex items-center justify-center gap-[var(--space-2)] rounded-[var(--radius-md)] border border-solid min-h-11 h-[var(--size-button-height)] px-[var(--space-3)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed ${focusRingClass}`;

const primaryButton = `${buttonBase} border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] text-[var(--background)] hover:bg-[var(--color-accent-hover)]`;
const secondaryButton = `${buttonBase} border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)] hover:bg-[var(--color-accent-soft)]`;
const dangerButton = `${buttonBase} border-[var(--color-error)] bg-[var(--color-surface)] text-[var(--color-error)] hover:bg-[var(--color-error)] hover:text-[var(--background)] focus-visible:ring-[var(--color-error)]`;

const inputClass =
  `block w-full rounded-[var(--radius-md)] border border-solid border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)] px-3 h-[var(--size-input-height)] text-[var(--font-size-body-sm)] placeholder-[var(--color-text-muted)] ${focusRingClass}`;

function InspectorSwitch({
  checked,
  onChange,
  label,
  ariaLabel,
  activeToneClass,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  ariaLabel: string;
  activeToneClass: string;
}): ReactElement {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`flex-1 inline-flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-solid min-h-11 px-3 text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer ${focusRingClass} ${
        checked
          ? activeToneClass
          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)]'
      }`}
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className={`h-2.5 w-2.5 rounded-[var(--radius-full)] ${
          checked ? 'bg-current' : 'bg-[var(--color-border-strong)]'
        }`}
      />
    </button>
  );
}

/** Context-aware Bento Inspector for editing the selected state/transition or running quick actions. */
export function EditorControls({
  machine,
  selectedId,
  selectedType,
  onAddState,
  onUpdateState,
  onUpdateTransition,
  onEditDetails,
  onDeleteSelected,
  onAutoLayout,
}: EditorControlsProps): ReactElement {
  const selectedState =
    selectedType === 'node' && selectedId !== null
      ? getStateById(machine, selectedId)
      : undefined;

  const selectedTransition =
    selectedType === 'edge' && selectedId !== null
      ? machine.transitions.find((item) => item.id === selectedId)
      : undefined;

  const handleGlobalKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable
      ) {
        return;
      }
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedId !== null) {
        event.preventDefault();
        onDeleteSelected();
      }
    },
    [onDeleteSelected, selectedId],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [handleGlobalKeyDown]);

  const sourceState = selectedTransition
    ? getStateById(machine, selectedTransition.sourceId)
    : undefined;
  const targetState = selectedTransition
    ? getStateById(machine, selectedTransition.targetId)
    : undefined;

  return (
    <section
      role="region"
      aria-label="Inspector and editor controls"
      className="flex flex-col gap-[var(--space-4)] p-[var(--space-4)] rounded-[var(--radius-lg)] border border-solid border-[var(--color-border)] bg-[var(--color-surface-elevated)] shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-center justify-between gap-[var(--space-2)]">
        <h2 className="text-[var(--font-size-heading-md)] font-semibold text-[var(--color-text-primary)]">
          Inspector
        </h2>
        <span className="rounded-[var(--radius-full)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-0.5 text-[var(--font-size-caption)] font-medium text-[var(--color-text-secondary)]">
          {selectedState ? 'State' : selectedTransition ? 'Transition' : 'Canvas'}
        </span>
      </div>

      {selectedState ? (
        <div className="flex flex-col gap-[var(--space-3)]">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="inspector-state-label"
              className="text-[var(--font-size-caption)] font-medium text-[var(--color-text-secondary)]"
            >
              State name
            </label>
            <input
              id="inspector-state-label"
              type="text"
              value={selectedState.label}
              maxLength={120}
              placeholder="State name"
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                onUpdateState(selectedState.id, { label: event.target.value })
              }
              className={inputClass}
            />
          </div>

          <div className="flex items-center gap-[var(--space-2)]">
            <InspectorSwitch
              checked={selectedState.isInitial}
              onChange={(checked) => onUpdateState(selectedState.id, { isInitial: checked })}
              label="Initial"
              ariaLabel="Mark selected state as initial"
              activeToneClass="border-[var(--color-state-initial-accent)] bg-[var(--color-state-initial)] text-[var(--color-state-initial-accent)]"
            />
            <InspectorSwitch
              checked={selectedState.isFinal}
              onChange={(checked) => onUpdateState(selectedState.id, { isFinal: checked })}
              label="Final"
              ariaLabel="Mark selected state as final"
              activeToneClass="border-[var(--color-state-final-accent)] bg-[var(--color-state-final)] text-[var(--color-state-final-accent)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-[var(--space-2)] pt-1">
            <button type="button" onClick={onEditDetails} className={secondaryButton}>
              Coordinates
            </button>
            <button type="button" onClick={onDeleteSelected} className={dangerButton}>
              Delete
            </button>
          </div>
        </div>
      ) : selectedTransition ? (
        <div className="flex flex-col gap-[var(--space-3)]">
          <div className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[var(--font-size-caption)] text-[var(--color-text-secondary)]">
            <span className="truncate font-semibold text-[var(--color-text-primary)]">
              {sourceState?.label ?? selectedTransition.sourceId}
            </span>
            <span aria-hidden="true" className="text-[var(--color-accent-primary)] font-mono">
              -&gt;
            </span>
            <span className="truncate font-semibold text-[var(--color-text-primary)]">
              {targetState?.label ?? selectedTransition.targetId}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="inspector-transition-label"
              className="text-[var(--font-size-caption)] font-medium text-[var(--color-text-secondary)]"
            >
              Event / trigger label
            </label>
            <input
              id="inspector-transition-label"
              type="text"
              value={selectedTransition.label}
              maxLength={120}
              placeholder="e.g. SUBMIT, TIMER_EXPIRED"
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                onUpdateTransition(selectedTransition.id, event.target.value)
              }
              className={`${inputClass} font-mono`}
            />
          </div>

          <div className="grid grid-cols-2 gap-[var(--space-2)] pt-1">
            <button type="button" onClick={onEditDetails} className={secondaryButton}>
              Modal Editor
            </button>
            <button type="button" onClick={onDeleteSelected} className={dangerButton}>
              Delete
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-[var(--space-3)]">
          <div className="grid grid-cols-2 gap-[var(--space-2)]">
            <button type="button" onClick={onAddState} className={primaryButton}>
              + Add State
            </button>
            <button
              type="button"
              onClick={onAutoLayout}
              disabled={machine.states.length === 0}
              className={secondaryButton}
            >
              Auto-Layout
            </button>
          </div>
          <p className="text-[var(--font-size-caption)] text-[var(--color-text-muted)] leading-relaxed rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-[var(--space-3)]">
            Click a state or transition to inspect it. Double-click the canvas to add a state, or drag from a node handle to connect.
          </p>
        </div>
      )}
    </section>
  );
}
