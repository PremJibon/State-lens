'use client';

import type { ReactElement, ReactNode } from 'react';
import { EXAMPLE_PRESETS } from '@/lib/examples';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  onSelectExample?: (presetId: string) => void;
}

const focusRingClass =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] focus-visible:ring-[var(--color-accent-primary)]';

/** Spatial welcome Bento card shown when the state machine canvas has no states. */
export default function EmptyState({
  title = 'No states yet.',
  description = 'Create your first state or load a curated template to start modeling.',
  action,
  onSelectExample,
}: EmptyStateProps): ReactElement {
  return (
    <div className="flex h-full w-full items-center justify-center p-[var(--space-6)]">
      <div className="w-full max-w-xl flex flex-col items-center gap-[var(--space-6)] rounded-[var(--radius-lg)] border border-solid border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-[var(--space-8)] text-center shadow-[var(--shadow-md)]">
        <div
          aria-hidden="true"
          className="flex h-16 w-28 items-center justify-center rounded-[var(--radius-lg)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]"
        >
          <svg
            className="h-10 w-20 text-[var(--color-accent-primary)]"
            fill="none"
            viewBox="0 0 80 40"
          >
            <rect
              x="4"
              y="12"
              width="22"
              height="16"
              rx="4"
              className="fill-[var(--color-state-initial)] stroke-[var(--color-state-initial-accent)]"
              strokeWidth="1.5"
            />
            <rect
              x="54"
              y="12"
              width="22"
              height="16"
              rx="4"
              className="fill-[var(--color-state-node)] stroke-[var(--color-accent-primary)]"
              strokeWidth="1.5"
            />
            <path
              d="M27 20h23"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M46 16l5 4-5 4"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="flex flex-col gap-[var(--space-2)]">
          <h2 className="text-[var(--font-size-heading-lg)] font-semibold text-[var(--color-text-primary)]">
            {title}
          </h2>
          <p className="text-[var(--font-size-body-sm)] text-[var(--color-text-secondary)] max-w-md">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-[var(--space-3)]">
          {action ?? (
            <button
              type="button"
              className={`h-11 px-[var(--space-6)] rounded-[var(--radius-md)] font-medium bg-[var(--color-accent-primary)] text-[var(--background)] hover:bg-[var(--color-accent-hover)] transition-colors cursor-pointer ${focusRingClass}`}
            >
              Create state
            </button>
          )}
        </div>

        {onSelectExample ? (
          <div className="w-full pt-[var(--space-4)] border-t border-solid border-[var(--color-border)] flex flex-col gap-[var(--space-3)]">
            <span className="text-[var(--font-size-caption)] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Or start from an example
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--space-2)]">
              {EXAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectExample(preset.id)}
                  className={`min-h-11 px-[var(--space-3)] py-[var(--space-2)] rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] text-left hover:border-[var(--color-accent-primary)] hover:bg-[var(--color-accent-soft)] transition-colors cursor-pointer flex items-center justify-between gap-[var(--space-2)] ${focusRingClass}`}
                >
                  <span className="text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-primary)] truncate">
                    {preset.name}
                  </span>
                  <span className="shrink-0 text-[var(--font-size-caption)] font-mono text-[var(--color-accent-primary)]">
                    {preset.machine.states.length}s
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
