'use client';

import type { ReactElement } from 'react';
import type { EdgeProps } from 'reactflow';

interface EdgeData {
  label: string;
}

function arrowPoints(x1: number, y1: number, x2: number, y2: number): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len === 0) return '';
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const arrowLen = 10;
  const halfWidth = 4;
  const bx = x2 - ux * arrowLen;
  const by = y2 - uy * arrowLen;
  return `${x2},${y2} ${bx + px * halfWidth},${by + py * halfWidth} ${bx - px * halfWidth},${by - py * halfWidth}`;
}

export function TransitionEdge({
  sourceX,
  sourceY,
  targetX,
  targetY,
  label,
  data,
  selected,
  source,
  target,
}: EdgeProps<EdgeData>): ReactElement {
  const edgeLabel = label ?? data?.label ?? '';
  const cx = (sourceX + targetX) / 2;
  const cy = (sourceY + targetY) / 2;
  const isSelected = selected === true;

  const sourceId = source;
  const targetId = target;

  return (
    <g
      aria-label={`Transition from ${sourceId} to ${targetId}${edgeLabel ? `: ${edgeLabel}` : ''}`}
    >
      <line
        x1={sourceX}
        y1={sourceY}
        x2={targetX}
        y2={targetY}
        className={
          isSelected
            ? 'stroke-2 stroke-[var(--color-accent-primary)]'
            : 'stroke-2 stroke-[var(--color-transition)]'
        }
      />
      <polygon
        points={arrowPoints(sourceX, sourceY, targetX, targetY)}
        className={
          isSelected
            ? 'fill-[var(--color-accent-primary)]'
            : 'fill-[var(--color-transition)]'
        }
      />
      {edgeLabel && (
        <text
          x={cx}
          y={cy - 10}
          textAnchor="middle"
          className={`
            ${isSelected ? 'fill-[var(--color-accent-primary)]' : 'fill-[var(--color-transition-label)]'}
            pointer-events-none text-[var(--font-size-caption)] font-medium
          `}
        >
          {edgeLabel}
        </text>
      )}
    </g>
  );
}
