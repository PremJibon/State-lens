'use client';

import type { MouseEvent, ReactElement } from 'react';
import type { EdgeProps } from 'reactflow';
import { EdgeLabelRenderer, getBezierPath } from 'reactflow';

export interface TransitionEdgeData {
  label: string;
  isActive?: boolean;
  isBidirectional?: boolean;
  hasIssue?: boolean;
  onStartEdit?: (id: string) => void;
}

interface ComputedGeometry {
  path: string;
  labelX: number;
  labelY: number;
  arrowTipX: number;
  arrowTipY: number;
  tangentX: number;
  tangentY: number;
}

function buildArrowhead(tipX: number, tipY: number, dirX: number, dirY: number): string {
  const len = Math.hypot(dirX, dirY);
  if (len === 0) return '';
  const ux = dirX / len;
  const uy = dirY / len;
  const px = -uy;
  const py = ux;
  const arrowLen = 10;
  const halfWidth = 4.5;
  const baseX = tipX - ux * arrowLen;
  const baseY = tipY - uy * arrowLen;
  return `${tipX},${tipY} ${baseX + px * halfWidth},${baseY + py * halfWidth} ${baseX - px * halfWidth},${baseY - py * halfWidth}`;
}

function computeEdgeGeometry(
  source: string,
  target: string,
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  sourcePosition: EdgeProps['sourcePosition'],
  targetPosition: EdgeProps['targetPosition'],
  isBidirectional: boolean,
): ComputedGeometry {
  if (source === target) {
    const loopHeight = 76;
    const loopSpread = 48;
    const c1x = sourceX + loopSpread;
    const c1y = sourceY - loopHeight;
    const c2x = targetX - loopSpread;
    const c2y = targetY - loopHeight;
    const path = `M ${sourceX} ${sourceY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${targetX} ${targetY}`;
    return {
      path,
      labelX: (sourceX + targetX) / 2,
      labelY: sourceY - loopHeight * 0.72,
      arrowTipX: targetX,
      arrowTipY: targetY,
      tangentX: targetX - c2x,
      tangentY: targetY - c2y,
    };
  }

  if (isBidirectional) {
    const dx = targetX - sourceX;
    const dy = targetY - sourceY;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;
    const offset = 36;
    const ctrlX = (sourceX + targetX) / 2 + nx * offset;
    const ctrlY = (sourceY + targetY) / 2 + ny * offset;
    const path = `M ${sourceX} ${sourceY} Q ${ctrlX} ${ctrlY} ${targetX} ${targetY}`;
    const labelX = 0.25 * sourceX + 0.5 * ctrlX + 0.25 * targetX;
    const labelY = 0.25 * sourceY + 0.5 * ctrlY + 0.25 * targetY;
    return {
      path,
      labelX,
      labelY,
      arrowTipX: targetX,
      arrowTipY: targetY,
      tangentX: targetX - ctrlX,
      tangentY: targetY - ctrlY,
    };
  }

  if (targetX < sourceX - 40 && Math.abs(targetY - sourceY) < 90) {
    const dx = Math.abs(targetX - sourceX);
    const arcDrop = Math.min(140, Math.max(64, dx * 0.18));
    const midX = (sourceX + targetX) / 2;
    const midY = Math.max(sourceY, targetY) + arcDrop;
    const c1x = sourceX + 60;
    const c1y = midY;
    const c2x = targetX - 60;
    const c2y = midY;
    const path = `M ${sourceX} ${sourceY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${targetX} ${targetY}`;
    const labelX = midX;
    const labelY = 0.125 * sourceY + 0.375 * c1y + 0.375 * c2y + 0.125 * targetY;
    return {
      path,
      labelX,
      labelY,
      arrowTipX: targetX,
      arrowTipY: targetY,
      tangentX: targetX - c2x,
      tangentY: targetY - c2y,
    };
  }

  const [path, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return {
    path,
    labelX,
    labelY,
    arrowTipX: targetX,
    arrowTipY: targetY,
    tangentX: 1,
    tangentY: 0,
  };
}

/** Smooth transition edge supporting self-loops, bidirectional curves, wide hit targets, and pill labels. */
export function TransitionEdge({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  label,
  data,
  selected,
}: EdgeProps<TransitionEdgeData>): ReactElement {
  const rawLabel = typeof label === 'string' ? label : data?.label ?? '';
  const isActive = data?.isActive === true;
  const isBidirectional = data?.isBidirectional === true;
  const hasIssue = data?.hasIssue === true;
  const isSelected = selected === true;

  const geometry = computeEdgeGeometry(
    source,
    target,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    isBidirectional,
  );

  const strokeClass = isActive
    ? 'stroke-[var(--color-state-current-accent)]'
    : isSelected
      ? 'stroke-[var(--color-accent-primary)]'
      : hasIssue
        ? 'stroke-[var(--color-error)]'
        : 'stroke-[var(--color-transition)]';

  const fillClass = isActive
    ? 'fill-[var(--color-state-current-accent)]'
    : isSelected
      ? 'fill-[var(--color-accent-primary)]'
      : hasIssue
        ? 'fill-[var(--color-error)]'
        : 'fill-[var(--color-transition)]';

  const handleDoubleClick = (event: MouseEvent): void => {
    event.stopPropagation();
    data?.onStartEdit?.(id);
  };

  const displayLabel = rawLabel.trim();
  const showLabelPill = displayLabel.length > 0 || isSelected;

  return (
    <>
      <g
        aria-label={`Transition from ${source} to ${target}${displayLabel ? `: ${displayLabel}` : ''}`}
        onDoubleClick={handleDoubleClick}
      >
        <path
          d={geometry.path}
          fill="none"
          stroke="transparent"
          strokeWidth={18}
          className="cursor-pointer"
        />
        <path
          d={geometry.path}
          fill="none"
          strokeWidth={isActive || isSelected ? 2.5 : 2}
          strokeDasharray={isActive ? '6 4' : undefined}
          className={`${strokeClass} transition-colors duration-200 motion-reduce:transition-none`}
        />
        <polygon
          points={buildArrowhead(
            geometry.arrowTipX,
            geometry.arrowTipY,
            geometry.tangentX,
            geometry.tangentY,
          )}
          className={`${fillClass} transition-colors duration-200 motion-reduce:transition-none`}
        />
      </g>

      {showLabelPill ? (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${geometry.labelX}px, ${geometry.labelY}px)`,
              pointerEvents: 'all',
              zIndex: 10,
            }}
            className="nodrag nopan"
          >
            <button
              type="button"
              onDoubleClick={handleDoubleClick}
              onClick={handleDoubleClick}
              aria-label={`Edit transition label: ${displayLabel || 'unnamed'}`}
              title="Click to edit transition label"
              className={`inline-flex items-center rounded-[var(--radius-full)] border border-solid px-2.5 py-0.5 font-mono text-[var(--font-size-caption)] font-medium shadow-[var(--shadow-sm)] transition-colors cursor-pointer ${
                isActive
                  ? 'border-[var(--color-state-current-accent)] bg-[var(--color-state-current)] text-[var(--color-text-primary)]'
                  : isSelected
                    ? 'border-[var(--color-accent-primary)] bg-[var(--color-surface-elevated)] text-[var(--color-accent-primary)]'
                    : 'border-[var(--color-border-strong)] bg-[var(--color-surface-elevated)] text-[var(--color-transition-label)] hover:border-[var(--color-accent-primary)]'
              }`}
            >
              {displayLabel || 'unnamed'}
            </button>
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}
