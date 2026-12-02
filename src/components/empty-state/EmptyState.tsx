import type { ReactElement, ReactNode } from 'react';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: ReactNode;
}

export default function EmptyState({
  title = 'No states yet.',
  description = 'Create your first state.',
  action,
}: EmptyStateProps): ReactElement {
  return (
    <div className="flex flex-col items-center justify-center gap-4 min-h-[calc(6 * var(--space-16))] p-[var(--space-16)] text-center">
      <div className="flex h-[var(--size-node-height)] w-[var(--size-node-width)] items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-surface)] border-[var(--color-border)] shadow-[var(--shadow-sm)]">
        <svg className="h-10 w-10 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </div>
      <h2 className="text-[var(--font-size-heading-lg)] font-semibold text-[var(--color-text-primary)]">{title}</h2>
      <p className="text-[var(--font-size-body-sm)] text-[var(--color-text-secondary)]">{description}</p>
      {action ? (
        <div className="mt-[var(--space-6)]">{action}</div>
      ) : (
        <button
          type="button"
          className="h-12 px-6 rounded-md font-medium bg-[var(--color-accent-primary)] text-[var(--color-background)] hover:bg-[var(--color-accent-secondary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]"
        >
          Create state
        </button>
      )}
    </div>
  );
}
