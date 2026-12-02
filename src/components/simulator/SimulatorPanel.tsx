'use client';

import type { ReactElement } from 'react';
import type { State, Transition } from '@/lib/state-machine';
import type { SimulationStep } from './useSimulation';

export interface SimulatorPanelProps {
  currentState: State | null;
  availableTransitions: Transition[];
  targetLabelsById?: Record<string, string>;
  history?: SimulationStep[];
  canTransition: boolean;
  isAtFinalState: boolean;
  onTriggerTransition: (transitionId: string) => void;
  onStepNext?: () => void;
  onReset: () => void;
}

const controlButtonBase =
  'inline-flex items-center justify-center gap-[var(--space-2)] rounded-[var(--radius-md)] border border-solid min-h-11 h-[var(--size-button-height)] px-[var(--space-4)] py-[var(--space-2)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] active:scale-[0.99]';

const primaryControlButton = `${controlButtonBase} border-[var(--color-accent-primary)] bg-[var(--color-accent-primary)] text-[var(--background)] hover:bg-[var(--color-accent-hover)] focus-visible:ring-[var(--color-accent-primary)]`;

const secondaryControlButton = `${controlButtonBase} border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-accent-soft)] hover:border-[var(--color-accent-primary)] focus-visible:ring-[var(--color-accent-primary)]`;

const transitionChipButton =
  'inline-flex items-center justify-between gap-[var(--space-2)] rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] min-h-11 px-[var(--space-3)] py-[var(--space-2)] text-left text-[var(--font-size-body-sm)] transition-colors cursor-pointer hover:border-[var(--color-accent-primary)] hover:bg-[var(--color-accent-soft)] disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] focus-visible:ring-[var(--color-accent-primary)]';

/** Interactive Bento card for stepping through and resetting state machine simulations. */
export function SimulatorPanel({
  currentState,
  availableTransitions,
  targetLabelsById,
  history = [],
  canTransition,
  isAtFinalState,
  onTriggerTransition,
  onStepNext,
  onReset,
}: SimulatorPanelProps): ReactElement {
  const noState = currentState === null;
  const hasTransitions = availableTransitions.length > 0;
  const canStepNow = !noState && !isAtFinalState && canTransition && onStepNext !== undefined;

  return (
    <section
      role="region"
      aria-label="State simulator"
      className="flex flex-col gap-[var(--space-3)] p-[var(--space-3)] rounded-[var(--radius-lg)] border border-solid border-[var(--color-border)] bg-[var(--color-surface-elevated)] shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-center justify-between gap-[var(--space-2)]">
        <h2 className="text-[var(--font-size-heading-md)] font-semibold text-[var(--color-text-primary)]">
          Simulator
        </h2>
        {history.length > 0 && (
          <span className="rounded-[var(--radius-full)] bg-[var(--color-surface)] border border-solid border-[var(--color-border)] px-[var(--space-2)] py-[var(--space-1)] text-[var(--font-size-caption)] font-medium text-[var(--color-text-secondary)]">
            {history.length} step{history.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div aria-live="polite" className="flex flex-col gap-[var(--space-2)]">
        {noState ? (
          <p
            role="status"
            className="text-[var(--font-size-caption)] text-[var(--color-text-secondary)] rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-[var(--space-3)] py-[var(--space-2)]"
          >
            No simulation active. Set an initial state.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-[var(--space-2)]">
              <span className="text-[var(--font-size-caption)] font-medium text-[var(--color-text-muted)]">
                Current state
              </span>
              <span
                aria-label={`Current state: ${currentState.label}`}
                className="inline-flex items-center gap-[var(--space-2)] rounded-[var(--radius-full)] border border-solid border-[var(--color-state-current-accent)] bg-[var(--color-state-current)] px-[var(--space-3)] py-[var(--space-1)] text-[var(--font-size-body-sm)] font-semibold text-[var(--color-text-primary)]"
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-[var(--radius-full)] bg-[var(--color-state-current-accent)]"
                />
                {currentState.label}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-[var(--space-2)]">
              <button
                type="button"
                aria-label="Step simulation"
                className={`${primaryControlButton} flex-1`}
                disabled={!canStepNow}
                onClick={() => onStepNext?.()}
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                >
                  <polygon points="5 4 15 12 5 20 5 4" />
                  <line x1="19" y1="5" x2="19" y2="19" />
                </svg>
                Step
              </button>
              <button
                type="button"
                aria-label="Reset simulation to initial state"
                className={`${secondaryControlButton} flex-1`}
                disabled={noState}
                onClick={onReset}
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                >
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                Reset
              </button>
            </div>

            {isAtFinalState ? (
              <div className="flex items-center gap-[var(--space-2)] rounded-[var(--radius-md)] border border-solid border-[var(--color-state-final-accent)] bg-[var(--color-state-final)] px-[var(--space-3)] py-[var(--space-2)] text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-primary)]">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 flex-shrink-0 text-[var(--color-state-final-accent)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                <span>Reached final state.</span>
              </div>
            ) : (
              <div className="flex flex-col gap-[var(--space-2)]">
                <span className="text-[var(--font-size-caption)] font-medium text-[var(--color-text-muted)]">
                  Available transitions
                </span>
                {hasTransitions ? (
                  <div className="flex flex-col gap-[var(--space-1)]">
                    {availableTransitions.map((transition) => {
                      const displayLabel = transition.label || 'unnamed';
                      const targetLabel =
                        targetLabelsById?.[transition.targetId] ?? transition.targetId;
                      return (
                        <button
                          key={transition.id}
                          type="button"
                          aria-label={`Trigger transition: ${displayLabel} -> ${targetLabel}`}
                          className={transitionChipButton}
                          disabled={!canTransition}
                          onClick={() => onTriggerTransition(transition.id)}
                        >
                          <span className="font-medium text-[var(--color-text-primary)] truncate">
                            {displayLabel}
                          </span>
                          <span className="text-[var(--font-size-caption)] text-[var(--color-text-muted)] shrink-0">
                            -&gt; {targetLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[var(--font-size-body-sm)] text-[var(--color-text-muted)]">
                    No outgoing transitions.
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {noState ? (
        <div className="flex flex-col sm:flex-row gap-[var(--space-2)]">
          <button
            type="button"
            aria-label="Step simulation"
            className={`${primaryControlButton} flex-1`}
            disabled
          >
            Step
          </button>
          <button
            type="button"
            aria-label="Reset simulation to initial state"
            className={`${secondaryControlButton} flex-1`}
            disabled
            onClick={onReset}
          >
            Reset
          </button>
        </div>
      ) : null}

      {history.length > 0 && (
        <div className="flex flex-col gap-[var(--space-2)] pt-[var(--space-3)] border-t border-solid border-[var(--color-border)]">
          <h3 className="text-[var(--font-size-caption)] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            Execution History
          </h3>
          <ol
            aria-label="Execution history"
            className="flex flex-col gap-[var(--space-1)] max-h-36 overflow-y-auto list-none p-0 m-0"
          >
            {history.map((step, index) => (
              <li
                key={`${step.transitionId}-${index}`}
                className="flex items-center gap-[var(--space-2)] rounded-[var(--radius-sm)] bg-[var(--color-surface)] px-[var(--space-2)] py-[var(--space-1)] text-[var(--font-size-caption)] text-[var(--color-text-secondary)]"
              >
                <span className="font-mono text-[var(--color-text-muted)]">{index + 1}.</span>
                <span className="truncate font-medium text-[var(--color-text-primary)]">
                  {step.fromLabel}
                </span>
                <span className="truncate text-[var(--color-accent-primary)] font-mono">
                  [{step.label || 'unnamed'}]
                </span>
                <span aria-hidden="true" className="text-[var(--color-text-muted)]">
                  -&gt;
                </span>
                <span className="truncate font-medium text-[var(--color-text-primary)]">
                  {step.toLabel}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
