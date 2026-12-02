'use client';

import type { ReactElement } from 'react';
import type { ValidationIssue } from '@/lib/state-machine';

export interface ValidationPanelProps {
  issues: ValidationIssue[];
}

type ValidationSeverity = 'error' | 'warning';

const severityByIssueType: Record<ValidationIssue['type'], ValidationSeverity> = {
  'missing-initial-state': 'error',
  'invalid-transition': 'error',
  'unreachable-state': 'warning',
  'dead-end-state': 'warning',
};

const severityTitle: Record<ValidationSeverity, string> = {
  error: 'Error',
  warning: 'Warning',
};

const issueTypeTitle: Record<ValidationIssue['type'], string> = {
  'missing-initial-state': 'Missing initial state',
  'invalid-transition': 'Invalid transition',
  'unreachable-state': 'Unreachable state',
  'dead-end-state': 'Dead end state',
};

function SeverityBadge({ issueType }: { issueType: ValidationIssue['type'] }): ReactElement {
  const severity = severityByIssueType[issueType];
  const isError = severity === 'error';

  return (
    <span
      aria-label={`${severityTitle[severity]}: ${issueTypeTitle[issueType]}`}
      className={`inline-flex items-center gap-[var(--space-1)] rounded-[var(--radius-sm)] px-[var(--space-2)] py-[var(--space-1)] text-[var(--font-size-caption)] font-medium text-[var(--color-background)] ${isError ? 'bg-[var(--color-error)]' : 'bg-[var(--color-warning)]'}`}
    >
      {isError ? (
        <svg
          aria-hidden="true"
          className="h-3 w-3 flex-shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          className="h-3 w-3 flex-shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        >
          <path d="m10.29 3.86 1.82 3.6a2 2 0 0 0 1.16 1.16l3.6 1.82a2 2 0 0 0 2.4 0l3.6-1.82a2 2 0 0 0 1.16-1.16l1.82-3.6a2 2 0 0 0-2.4-3.2l-3.6 1.82a2 2 0 0 0-1.16 1.16l-1.82-3.6a2 2 0 0 0-2.4 0l-3.6 1.82a2 2 0 0 0-1.16-1.16l-1.82-3.6a2 2 0 0 0-2.4 3.2z" />
          <line x1="12" y1="9" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      )}
      {issueTypeTitle[issueType]}
    </span>
  );
}

function SuccessState(): ReactElement {
  return (
    <section
      role="region"
      aria-label="Validation result"
      aria-live="polite"
      className="flex flex-col items-center gap-[var(--space-3)] p-[var(--space-6)] rounded-[var(--radius-md)] border border-solid border-[var(--color-success)] bg-[var(--color-success)]/10 shadow-[var(--shadow-sm)]"
    >
      <svg
        aria-hidden="true"
        className="h-8 w-8 flex-shrink-0 text-[var(--color-success)]"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M20 6L9 17l-5-5" />
      </svg>
      <p className="text-[var(--font-size-body)] font-medium text-[var(--color-success)]">
        No validation issues found.
      </p>
    </section>
  );
}

function IssueItem({ issue }: { issue: ValidationIssue }): ReactElement {
  return (
    <li
      className="flex flex-col gap-[var(--space-2)] p-[var(--space-3)] rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-start gap-[var(--space-3)]">
        <SeverityBadge issueType={issue.type} />
        <div className="flex flex-col gap-[var(--space-1)]">
          <p className="text-[var(--font-size-body)] text-[var(--color-text-primary)]">
            {issue.message}
          </p>
          <span className="text-[var(--font-size-caption)] text-[var(--color-text-muted)]">
            Reference: {issue.referenceId}
          </span>
        </div>
      </div>
    </li>
  );
}

export function ValidationPanel({ issues }: ValidationPanelProps): ReactElement | null {
  if (issues.length === 0) return <SuccessState />;

  return (
    <section
      role="region"
      aria-label="Validation issues"
      aria-live="polite"
      className="flex flex-col gap-[var(--space-4)] p-[var(--space-6)] rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-md)]"
    >
      <div className="flex items-center justify-between gap-[var(--space-3)]">
        <h2 className="text-[var(--font-size-heading-md)] font-semibold text-[var(--color-text-primary)]">
          Validation
        </h2>
        <span className="text-[var(--font-size-body-sm)] text-[var(--color-text-secondary)]">
          {issues.length} issue{issues.length !== 1 ? 's' : ''} found
        </span>
      </div>
      <ul className="flex flex-col gap-[var(--space-2)] list-none p-0 m-0">
        {issues.map((issue) => (
          <IssueItem key={`${issue.type}-${issue.referenceId}`} issue={issue} />
        ))}
      </ul>
    </section>
  );
}
