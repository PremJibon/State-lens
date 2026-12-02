'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, KeyboardEvent, MouseEvent, ReactElement } from 'react';
import type { NodeProps } from 'reactflow';
import { Handle, Position } from 'reactflow';

export interface StateNodeData {
  label: string;
  isInitial: boolean;
  isFinal: boolean;
  isCurrent: boolean;
  hasIssue?: boolean;
  issueSeverity?: 'error' | 'warning';
  onRename?: (id: string, label: string) => void;
  onSelect?: (id: string) => void;
}

/** Spatial state node card with accessible badges, current-state pulse, and inline rename. */
export function StateNode({
  id,
  data,
  selected,
  dragging,
}: NodeProps<StateNodeData>): ReactElement {
  const {
    label,
    isInitial,
    isFinal,
    isCurrent,
    hasIssue = false,
    issueSeverity,
    onRename,
    onSelect,
  } = data;

  const [isEditing, setIsEditing] = useState(false);
  const [draftLabel, setDraftLabel] = useState(label);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const highlighted = Boolean(selected || isCurrent || dragging);

  const surfaceClass = isCurrent
    ? 'bg-[var(--color-state-current)]'
    : isInitial
      ? 'bg-[var(--color-state-initial)]'
      : isFinal
        ? 'bg-[var(--color-state-final)]'
        : 'bg-[var(--color-state-node)]';

  const borderClass = selected
    ? 'border-2 border-[var(--color-accent-primary)]'
    : isCurrent
      ? 'border-2 border-[var(--color-state-current-accent)]'
      : hasIssue
        ? issueSeverity === 'error'
          ? 'border-2 border-dashed border-[var(--color-error)]'
          : 'border-2 border-dashed border-[var(--color-warning)]'
        : isInitial
          ? 'border border-[var(--color-state-initial-accent)]'
          : isFinal
            ? 'border border-[var(--color-state-final-accent)]'
            : 'border border-[var(--color-border-strong)]';

  const shadowClass = isCurrent
    ? 'shadow-[var(--shadow-glow)]'
    : highlighted
      ? 'shadow-[var(--shadow-md)]'
      : 'shadow-[var(--shadow-sm)]';

  const startEditing = useCallback(
    (event?: MouseEvent): void => {
      event?.stopPropagation();
      if (!onRename) return;
      setDraftLabel(label);
      setIsEditing(true);
    },
    [label, onRename],
  );

  const commitRename = useCallback((): void => {
    const trimmed = draftLabel.trim();
    if (onRename && trimmed.length > 0 && trimmed !== label) {
      onRename(id, trimmed);
    }
    setIsEditing(false);
  }, [draftLabel, id, label, onRename]);

  const cancelRename = useCallback((): void => {
    setDraftLabel(label);
    setIsEditing(false);
  }, [label]);

  const handleNodeKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>): void => {
      if (isEditing) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onSelect?.(id);
      } else if (event.key === 'F2' && onRename) {
        event.preventDefault();
        startEditing();
      }
    },
    [id, isEditing, onRename, onSelect, startEditing],
  );

  const handleInputKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>): void => {
      event.stopPropagation();
      if (event.key === 'Enter') {
        event.preventDefault();
        commitRename();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        cancelRename();
      }
    },
    [cancelRename, commitRename],
  );

  const handleInputChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setDraftLabel(event.target.value);
  }, []);

  const ariaSummary = [
    `State: ${label || 'Unnamed state'}`,
    isInitial ? 'initial' : null,
    isFinal ? 'final' : null,
    isCurrent ? 'current' : null,
    hasIssue ? `${issueSeverity ?? 'warning'} issue` : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div
      id={id}
      role="button"
      tabIndex={0}
      aria-label={ariaSummary}
      aria-pressed={Boolean(selected)}
      onKeyDown={handleNodeKeyDown}
      onDoubleClick={startEditing}
      className={`
        relative flex flex-col justify-between gap-[var(--space-1)]
        w-[var(--size-node-width)] min-h-[var(--size-node-height)]
        px-[var(--space-3)] py-[var(--space-2)]
        rounded-[var(--radius-lg)] border-solid
        ${surfaceClass} ${borderClass} ${shadowClass}
        transition-[box-shadow,border-color,background-color] duration-200 motion-reduce:transition-none
        hover:border-[var(--color-accent-primary)] hover:shadow-[var(--shadow-md)]
        cursor-pointer select-none
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
        focus-visible:ring-[var(--color-accent-primary)] ring-offset-[var(--color-background)]
      `}
    >
      <Handle
        type="target"
        position={Position.Left}
        aria-label={`Incoming connection to ${label || id}`}
        className="!h-3.5 !w-3.5 !border-2 !border-[var(--color-surface-elevated)] !bg-[var(--color-accent-primary)] transition-transform hover:!scale-125 motion-reduce:transition-none"
      />
      <Handle
        type="source"
        position={Position.Right}
        aria-label={`Outgoing connection from ${label || id}`}
        className="!h-3.5 !w-3.5 !border-2 !border-[var(--color-surface-elevated)] !bg-[var(--color-accent-primary)] transition-transform hover:!scale-125 motion-reduce:transition-none"
      />

      <div className="flex items-center justify-between gap-[var(--space-1)] min-h-5">
        <div className="flex items-center gap-[var(--space-1)] flex-wrap">
          {isInitial && (
            <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--color-state-initial-accent)] px-1.5 py-0.5 text-[var(--font-size-caption)] font-semibold leading-none text-[var(--background)]">
              Initial
            </span>
          )}
          {isFinal && (
            <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--color-state-final-accent)] px-1.5 py-0.5 text-[var(--font-size-caption)] font-semibold leading-none text-[var(--background)]">
              Final
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {hasIssue && (
            <span
              title={issueSeverity === 'error' ? 'Validation error' : 'Validation warning'}
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-[var(--radius-full)] ${
                issueSeverity === 'error'
                  ? 'bg-[var(--color-error)]'
                  : 'bg-[var(--color-warning)]'
              }`}
            />
          )}
          {isCurrent && (
            <span className="inline-flex items-center gap-1 rounded-[var(--radius-full)] bg-[var(--color-state-current-accent)] px-1.5 py-0.5 text-[var(--font-size-caption)] font-semibold leading-none text-[var(--background)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-[var(--radius-full)] bg-[var(--background)] animate-pulse-ring"
              />
              Active
            </span>
          )}
        </div>
      </div>

      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          aria-label="Rename state"
          value={draftLabel}
          onChange={handleInputChange}
          onBlur={commitRename}
          onKeyDown={handleInputKeyDown}
          onClick={(event): void => event.stopPropagation()}
          maxLength={120}
          className="nodrag nopan w-full rounded-[var(--radius-sm)] border border-solid border-[var(--color-accent-primary)] bg-[var(--color-surface-elevated)] px-2 py-1 text-[var(--font-size-body-sm)] font-semibold text-[var(--color-text-primary)] focus-visible:outline-none"
        />
      ) : (
        <span
          className="text-[var(--font-size-body-sm)] font-semibold text-[var(--color-text-primary)] truncate w-full text-left leading-snug"
          title={`${label || 'Unnamed state'} (double-click to rename)`}
        >
          {label || 'Unnamed state'}
        </span>
      )}
    </div>
  );
}
