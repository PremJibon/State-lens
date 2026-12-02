'use client';

import type { ReactElement } from 'react';
import type { ValidationIssue } from '@/lib/state-machine';

export interface ValidationPanelProps {
  issues: ValidationIssue[];
  onSelectIssue?: (issue: ValidationIssue) => void;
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
      className={`inline-flex items-center gap-[var(--space-1)] rounded-[var(--radius-full)] border border-solid px-[var(--space-2)] py-[var(--space-1)] text-[var(--font-size-caption)] font-semibold flex-shrink-0 ${
        isError
          ? 'border-[var(--color-error)] bg-[var(--color-state-final)] text-[var(--color-error)]'
          : 'border-[var(--color-warning)] bg-[var(--color-surface-elevated)] text-[var(--color-warning)]'
      }`}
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
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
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
      className="flex flex-col items-center gap-[var(--space-2)] p-[var(--space-4)] rounded-[var(--radius-lg)] border border-solid border-[var(--color-success)] bg-[var(--color-surface-elevated)] shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-center gap-[var(--space-2)] text-[var(--color-success)]">
        <svg
          aria-hidden="true"
          className="h-5 w-5 flex-shrink-0"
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
        <p className="text-[var(--font-size-body-sm)] font-medium text-[var(--color-success)]">
          No validation issues found.
        </p>
      </div>
    </section>
  );
}

function IssueContent({
  issue,
  showInspectHint,
}: {
  issue: ValidationIssue;
  showInspectHint: boolean;
}): ReactElement {
  return (
    <div className="flex flex-col gap-[var(--space-2)] w-full">
      <div className="flex items-center justify-between gap-[var(--space-2)]">
        <SeverityBadge issueType={issue.type} />
        {showInspectHint && (
          <span className="inline-flex items-center gap-[var(--space-1)] text-[var(--font-size-caption)] font-medium text-[var(--color-accent-primary)]">
            Inspect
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
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </span>
        )}
      </div>
      <div className="flex flex-col gap-[var(--space-1)]">
        <p className="text-[var(--font-size-body-sm)] text-[var(--color-text-primary)]">
          {issue.message}
        </p>
        <span className="font-mono text-[var(--font-size-caption)] text-[var(--color-text-muted)]">
          Reference: {issue.referenceId}
        </span>
      </div>
    </div>
  );
}

function IssueItem({
  issue,
  onSelectIssue,
}: {
  issue: ValidationIssue;
  onSelectIssue?: (issue: ValidationIssue) => void;
}): ReactElement {
  const rowBase =
    'rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] p-[var(--space-3)]';

  if (onSelectIssue) {
    return (
      <li>
        <button
          type="button"
          onClick={() => onSelectIssue(issue)}
          aria-label={`Inspect ${issueTypeTitle[issue.type]}: ${issue.message}`}
          className={`${rowBase} w-full text-left min-h-11 cursor-pointer transition-colors hover:border-[var(--color-accent-primary)] hover:bg-[var(--color-accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] focus-visible:ring-[var(--color-accent-primary)]`}
        >
          <IssueContent issue={issue} showInspectHint />
        </button>
      </li>
    );
  }

  return (
    <li className={rowBase}>
      <IssueContent issue={issue} showInspectHint={false} />
    </li>
  );
}

/** Displays machine validation status or clickable diagnostics in a Bento card. */
export function ValidationPanel({
  issues,
  onSelectIssue,
}: ValidationPanelProps): ReactElement | null {
  if (issues.length === 0) return <SuccessState />;

  return (
    <section
      role="region"
      aria-label="Validation issues"
      aria-live="polite"
      className="flex flex-col gap-[var(--space-3)] p-[var(--space-4)] rounded-[var(--radius-lg)] border border-solid border-[var(--color-border)] bg-[var(--color-surface-elevated)] shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-center justify-between gap-[var(--space-3)]">
        <h2 className="text-[var(--font-size-heading-md)] font-semibold text-[var(--color-text-primary)]">
          Validation
        </h2>
        <span className="rounded-[var(--radius-full)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] px-[var(--space-2)] py-[var(--space-1)] text-[var(--font-size-caption)] font-medium text-[var(--color-text-secondary)]">
          {issues.length} issue{issues.length !== 1 ? 's' : ''} found
        </span>
      </div>
      <ul className="flex flex-col gap-[var(--space-2)] list-none p-0 m-0">
        {issues.map((issue, index) => (
          <IssueItem
            key={`${issue.type}-${issue.referenceId}-${index}`}
            issue={issue}
            onSelectIssue={onSelectIssue}
          />
        ))}
      </ul>
    </section>
  );
}
