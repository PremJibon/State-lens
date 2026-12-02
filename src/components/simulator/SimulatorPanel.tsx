'use client';

import type { ReactElement } from 'react';
import type { State, Transition } from '@/lib/state-machine';

export interface SimulatorPanelProps {
  currentState: State | null;
  availableTransitions: Transition[];
  canTransition: boolean;
  isAtFinalState: boolean;
  onTriggerTransition: (transitionId: string) => void;
  onReset: () => void;
}

const buttonBase =
  'inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] h-12 px-4 py-2 text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)]';

const buttonAccent = `${buttonBase} bg-[var(--color-accent-primary)] text-[var(--color-background)] hover:bg-[var(--color-accent-secondary)] focus-visible:ring-[var(--color-accent-secondary)]`;

const stateBadge = 'inline-flex items-center gap-[var(--space-2)] rounded-[var(--radius-sm)] px-4 py-2 bg-[var(--color-state-current)] text-[var(--color-background)] text-[var(--font-size-body-sm)] font-medium';

export function SimulatorPanel({
  currentState,
  availableTransitions,
  canTransition,
  isAtFinalState,
  onTriggerTransition,
  onReset,
}: SimulatorPanelProps): ReactElement {
  const noState = currentState === null;
  const hasTransitions = availableTransitions.length > 0;

  return (
    <section
      role="region"
      aria-label="State simulator"
      className="flex flex-col gap-[var(--space-4)] p-[var(--space-6)] rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-md)]"
    >
      <div className="flex flex-col gap-[var(--space-3)]">
        <h2 className="text-[var(--font-size-heading-md)] font-semibold text-[var(--color-text-primary)]">
          Simulator
        </h2>

        {noState ? (
          <p role="status" aria-live="polite" className="text-[var(--font-size-body)] text-[var(--color-text-secondary)]">
            No simulation active. Set an initial state.
          </p>
        ) : isAtFinalState ? (
          <div className="flex flex-col items-center gap-[var(--space-3)]">
            <span
              aria-label={`Current state: ${currentState.label}`}
              className={stateBadge}
            >
              {currentState.label}
            </span>
            <p className="text-[var(--font-size-body-sm)] text-[var(--color-text-secondary)]">
              Reached final state.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-[var(--space-2)]">
              <span aria-label={`Current state: ${currentState.label}`} className={stateBadge}>
                {currentState.label}
              </span>
              <span className="text-[var(--font-size-caption)] text-[var(--color-text-muted)]">
                Available transitions
              </span>
            </div>
            <div className="flex flex-col gap-[var(--space-2)] w-full">
              {availableTransitions.map((transition) => (
                <button
                  key={transition.id}
                  type="button"
                  role="button"
                  aria-label={`Trigger transition: ${transition.label}`}
                  className={buttonAccent}
                  disabled={!canTransition}
                  onClick={() => onTriggerTransition(transition.id)}
                >
                  {transition.label}
                </button>
              ))}
              {!hasTransitions && (
                <p className="text-[var(--font-size-body-sm)] text-[var(--color-text-muted)]">
                  No outgoing transitions.
                </p>
              )}
            </div>
          </>
        )}

        <button
          type="button"
          role="button"
          aria-label="Reset simulation to initial state"
          className={buttonAccent}
          disabled={noState}
          onClick={onReset}
        >
          Reset
        </button>
      </div>
    </section>
  );
}
