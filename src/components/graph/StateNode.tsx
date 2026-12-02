'use client';

import { useCallback, type KeyboardEvent, type ReactElement } from 'react';
import type { NodeProps } from 'reactflow';
import { Handle, Position } from 'reactflow';

interface NodeData {
  label: string;
  isInitial: boolean;
  isFinal: boolean;
  isCurrent: boolean;
}

export function StateNode({
  id,
  data,
  selected,
  dragging,
  onSelect,
}: NodeProps<NodeData> & { onSelect?: (id: string) => void }): ReactElement {
  const { label, isInitial, isFinal, isCurrent } = data;
  const highlighted = selected || isCurrent || dragging;

  const background = isCurrent
    ? 'bg-[var(--color-state-current)]'
    : isInitial
      ? 'bg-[var(--color-state-initial)]'
      : isFinal
        ? 'bg-[var(--color-state-final)]'
        : 'bg-[var(--color-state-node)]';

  const border = highlighted
    ? 'border-[var(--color-accent-primary)]'
    : 'border-[var(--color-border)]';

  const shadow = highlighted ? 'shadow-[var(--shadow-md)]' : 'shadow-[var(--shadow-sm)]';

  const handleKeyDown = useCallback(
    (event: KeyboardEvent): void => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onSelect?.(id);
      }
    },
    [id, onSelect],
  );

  return (
    <div
      id={id}
      role="button"
      tabIndex={0}
      aria-label={
        [`State: ${label}`, isInitial ? 'initial' : null, isFinal ? 'final' : null, isCurrent ? 'current' : null]
          .filter(Boolean)
          .join(', ')
      }
      onKeyDown={handleKeyDown}
      className={`
        flex flex-col items-center justify-center gap-[var(--space-1)]
        w-[var(--size-node-width)] h-[var(--size-node-height)]
        rounded-[var(--radius-md)] border border-solid
        ${background} ${border} ${shadow}
        transition-colors duration-200 cursor-pointer select-none
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
        focus-visible:ring-[var(--color-accent-primary)] ring-offset-[var(--color-background)]
      `}
    >
      <Handle type="source" position={Position.Right} />
      <Handle type="target" position={Position.Left} />
      <div className="flex items-center gap-[var(--space-1)] mb-[var(--space-1)]">
        {isInitial && (
          <span
            role="badge"
            aria-label="Initial state"
            className="flex h-[var(--space-2)] w-[var(--space-2)] items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-accent-primary)] text-[var(--color-background)] text-[var(--font-size-caption)] font-bold"
          >
            I
          </span>
        )}
        {isFinal && (
          <span
            role="badge"
            aria-label="Final state"
            className="flex h-[var(--space-2)] w-[var(--space-2)] items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-error)] text-[var(--color-background)] text-[var(--font-size-caption)] font-bold"
          >
            F
          </span>
        )}
      </div>
      <span
        className="text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-primary)] truncate w-full text-center leading-none"
        title={label}
      >
        {label}
      </span>
      {isCurrent && (
        <span
          role="status"
          aria-label="Current state"
          className="mt-[var(--space-1)] h-[var(--space-1)] w-[var(--space-1)] rounded-[var(--radius-full)] bg-[var(--color-accent-primary)]"
        />
      )}
    </div>
  );
}
