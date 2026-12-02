'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent, ReactElement } from 'react';
import type {
  Connection,
  Edge,
  EdgeTypes,
  Node,
  NodeTypes,
  OnConnect,
  OnNodesChange,
} from 'reactflow';
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from 'reactflow';
import EmptyState from '@/components/empty-state/EmptyState';
import { StateNode, type StateNodeData } from '@/components/graph/StateNode';
import { TransitionEdge, type TransitionEdgeData } from '@/components/graph/TransitionEdge';
import { useUndoRedo } from '@/components/editor/useUndoRedo';
import type { SelectionKind } from '@/components/editor/useSelection';
import type { State, StateMachine, Transition } from '@/lib/state-machine';
import { getStateById } from '@/lib/state-machine';

const NODE_TYPE = 'stateNode';
const EDGE_TYPE = 'transitionEdge';

type MachineUpdater = (prev: StateMachine) => StateMachine;

export interface CanvasProps {
  machine: StateMachine;
  onMachineChange: (machine: StateMachine | MachineUpdater) => void;
  currentStateId: string | null;
  lastTransitionId?: string | null;
  selectedId: string | null;
  selectedType: SelectionKind | null;
  onSelect: (id: string | null, type: SelectionKind | null) => void;
  onRequestAddState: (position?: { x: number; y: number }) => void;
  onRequestEditState?: (stateId: string) => void;
  onRequestEditTransition: (transitionId: string) => void;
  onLoadExample?: (presetId: string) => void;
  onAutoLayout?: () => void;
  issueMap?: Record<string, 'error' | 'warning'>;
  focusTarget?: { id: string; nonce: number } | null;
}

const hudButtonBase =
  'inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface-elevated)] min-h-11 px-3 text-[var(--font-size-body-sm)] font-medium text-[var(--color-text-primary)] shadow-[var(--shadow-sm)] transition-colors motion-reduce:transition-none cursor-pointer hover:border-[var(--color-accent-primary)] hover:bg-[var(--color-accent-soft)] disabled:opacity-45 disabled:pointer-events-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] focus-visible:ring-[var(--color-accent-primary)]';

function stateToNode(
  state: State,
  currentStateId: string | null,
  selectedId: string | null,
  issueSeverity: 'error' | 'warning' | undefined,
  onRename: (id: string, label: string) => void,
  onSelectNode: (id: string) => void,
): Node<StateNodeData> {
  return {
    id: state.id,
    type: NODE_TYPE,
    position: { x: state.x, y: state.y },
    selected: state.id === selectedId,
    data: {
      label: state.label,
      isInitial: state.isInitial,
      isFinal: state.isFinal,
      isCurrent: state.id === currentStateId,
      hasIssue: issueSeverity !== undefined,
      issueSeverity,
      onRename,
      onSelect: onSelectNode,
    },
  };
}

function transitionToEdge(
  transition: Transition,
  selectedId: string | null,
  lastTransitionId: string | null,
  isBidirectional: boolean,
  hasIssue: boolean,
  onStartEdit: (id: string) => void,
): Edge<TransitionEdgeData> {
  return {
    id: transition.id,
    source: transition.sourceId,
    target: transition.targetId,
    label: transition.label,
    selected: transition.id === selectedId,
    type: EDGE_TYPE,
    data: {
      label: transition.label,
      isActive: transition.id === lastTransitionId,
      isBidirectional,
      hasIssue,
      onStartEdit,
    },
  };
}

function CanvasInner({
  machine,
  onMachineChange,
  currentStateId,
  lastTransitionId = null,
  selectedId,
  onSelect,
  onRequestAddState,
  onRequestEditTransition,
  onLoadExample,
  onAutoLayout,
  issueMap,
  focusTarget,
}: CanvasProps): ReactElement {
  const { fitView, setCenter, screenToFlowPosition } = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const lastHandledFocusNonceRef = useRef<number | null>(null);
  const machineRef = useRef<StateMachine>(machine);
  const [dragPositions, setDragPositions] = useState<Record<string, { x: number; y: number }>>({});

  useEffect(() => {
    machineRef.current = machine;
  }, [machine]);

  const { canUndo, canRedo, undo, redo } = useUndoRedo({
    machine,
    onChange: onMachineChange,
  });

  useEffect(() => {
    if (!focusTarget || lastHandledFocusNonceRef.current === focusTarget.nonce) return;
    lastHandledFocusNonceRef.current = focusTarget.nonce;

    const latestMachine = machineRef.current;
    const state = getStateById(latestMachine, focusTarget.id);
    if (state) {
      setCenter(state.x + 112, state.y + 32, { zoom: 1.05, duration: 300 });
      return;
    }
    const transition = latestMachine.transitions.find((item) => item.id === focusTarget.id);
    if (transition) {
      const source = getStateById(latestMachine, transition.sourceId);
      const target = getStateById(latestMachine, transition.targetId);
      if (source && target) {
        setCenter((source.x + target.x) / 2 + 112, (source.y + target.y) / 2 + 32, {
          zoom: 1,
          duration: 300,
        });
      }
    }
  }, [focusTarget, setCenter]);

  const handleRenameNode = useCallback(
    (stateId: string, nextLabel: string): void => {
      onMachineChange((current) => ({
        ...current,
        states: current.states.map((state) =>
          state.id === stateId ? { ...state, label: nextLabel } : state,
        ),
        updatedAt: Date.now(),
      }));
    },
    [onMachineChange],
  );

  const handleSelectNodeById = useCallback(
    (nodeId: string): void => {
      onSelect(nodeId, 'node');
    },
    [onSelect],
  );

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      const activeDragUpdates: Record<string, { x: number; y: number }> = {};
      const endedDragIds = new Set<string>();
      const committedPositions = new Map<string, { x: number; y: number }>();

      for (const change of changes) {
        if (change.type !== 'position' || !change.position) continue;
        if (change.dragging) {
          activeDragUpdates[change.id] = change.position;
        } else {
          endedDragIds.add(change.id);
          committedPositions.set(change.id, change.position);
        }
      }

      if (Object.keys(activeDragUpdates).length > 0 || endedDragIds.size > 0) {
        setDragPositions((prev) => {
          const next = { ...prev, ...activeDragUpdates };
          for (const endedId of endedDragIds) {
            delete next[endedId];
          }
          return next;
        });
      }

      if (committedPositions.size === 0) return;

      onMachineChange((current) => ({
        ...current,
        states: current.states.map((state) => {
          const nextPos = committedPositions.get(state.id);
          return nextPos ? { ...state, x: nextPos.x, y: nextPos.y } : state;
        }),
        updatedAt: Date.now(),
      }));
    },
    [onMachineChange],
  );

  const onConnect: OnConnect = useCallback(
    (connection: Connection) => {
      const { source, target } = connection;
      if (!source || !target) return;
      const id = `t-${Date.now()}`;
      const transition: Transition = {
        id,
        sourceId: source,
        targetId: target,
        label: '',
      };
      onMachineChange((current) => ({
        ...current,
        transitions: [...current.transitions, transition],
        updatedAt: Date.now(),
      }));
      onSelect(id, 'edge');
      onRequestEditTransition(id);
    },
    [onMachineChange, onRequestEditTransition, onSelect],
  );

  const onNodeClick = useCallback(
    (_event: MouseEvent, node: Node<StateNodeData>) => {
      onSelect(node.id, 'node');
    },
    [onSelect],
  );

  const onEdgeClick = useCallback(
    (_event: MouseEvent, edge: Edge<TransitionEdgeData>) => {
      onSelect(edge.id, 'edge');
    },
    [onSelect],
  );

  const onPaneClick = useCallback(() => {
    onSelect(null, null);
  }, [onSelect]);

  const handleWrapperDoubleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>): void => {
      const target = event.target as HTMLElement | null;
      if (!target || !target.classList.contains('react-flow__pane')) {
        return;
      }
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      onRequestAddState({
        x: Math.max(0, Math.round(position.x)),
        y: Math.max(0, Math.round(position.y)),
      });
    },
    [onRequestAddState, screenToFlowPosition],
  );

  const nodes = useMemo<Node<StateNodeData>[]>(
    () =>
      machine.states.map((state) => {
        const dragPos = dragPositions[state.id];
        const positionedState = dragPos ? { ...state, x: dragPos.x, y: dragPos.y } : state;
        return stateToNode(
          positionedState,
          currentStateId,
          selectedId,
          issueMap?.[state.id],
          handleRenameNode,
          handleSelectNodeById,
        );
      }),
    [
      currentStateId,
      dragPositions,
      handleRenameNode,
      handleSelectNodeById,
      issueMap,
      machine.states,
      selectedId,
    ],
  );

  const edges = useMemo<Edge<TransitionEdgeData>[]>(() => {
    const pairCounts = new Set(
      machine.transitions.map((item) => `${item.sourceId}->${item.targetId}`),
    );
    return machine.transitions.map((transition) => {
      const isBidirectional =
        transition.sourceId !== transition.targetId &&
        pairCounts.has(`${transition.targetId}->${transition.sourceId}`);
      return transitionToEdge(
        transition,
        selectedId,
        lastTransitionId,
        isBidirectional,
        issueMap?.[transition.id] !== undefined,
        onRequestEditTransition,
      );
    });
  }, [issueMap, lastTransitionId, machine.transitions, onRequestEditTransition, selectedId]);

  const nodeTypes: NodeTypes = useMemo(() => ({ [NODE_TYPE]: StateNode }), []);
  const edgeTypes: EdgeTypes = useMemo(() => ({ [EDGE_TYPE]: TransitionEdge }), []);

  const isEmpty = machine.states.length === 0;

  return (
    <div
      ref={wrapperRef}
      onDoubleClick={handleWrapperDoubleClick}
      className="relative w-full h-full min-h-0 flex-1 spatial-canvas-bg"
    >
      {isEmpty ? (
        <EmptyState
          title="Design & Simulate Finite State Machines"
          description="Map states and transitions visually, step through execution paths, catch dead-ends, and export to JSON, Mermaid, or XState."
          onSelectExample={onLoadExample}
          action={
            <button
              type="button"
              onClick={() => onRequestAddState()}
              className="inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-accent-primary)] text-[var(--background)] px-5 h-11 text-[var(--font-size-body-sm)] font-medium shadow-[var(--shadow-sm)] transition-colors cursor-pointer hover:bg-[var(--color-accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] focus-visible:ring-[var(--color-accent-primary)]"
            >
              + Create First State
            </button>
          }
        />
      ) : (
        <>
          <div
            role="toolbar"
            aria-label="Canvas quick actions"
            className="absolute top-3 left-3 max-w-[calc(100%-1.5rem)] z-10 flex flex-nowrap items-center gap-1.5 overflow-x-auto rounded-[var(--radius-lg)] border border-solid border-[var(--color-border)] bg-[var(--color-surface-glass)] backdrop-blur-md p-1.5 shadow-[var(--shadow-md)]"
          >
            <button
              type="button"
              onClick={() => onRequestAddState()}
              className="shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-accent-primary)] text-[var(--background)] min-h-11 px-3.5 text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer hover:bg-[var(--color-accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface-elevated)] focus-visible:ring-[var(--color-accent-primary)]"
            >
              + Add State
            </button>

            {onAutoLayout ? (
              <button
                type="button"
                onClick={onAutoLayout}
                aria-label="Auto layout states"
                className={`${hudButtonBase} shrink-0 whitespace-nowrap`}
              >
                Auto-Layout
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => fitView({ padding: 0.22, duration: 250 })}
              aria-label="Fit graph to view"
              className={`${hudButtonBase} shrink-0 whitespace-nowrap`}
            >
              Fit View
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                aria-label="Undo last change"
                title="Undo (Ctrl+Z)"
                className={`${hudButtonBase} whitespace-nowrap`}
              >
                Undo
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={!canRedo}
                aria-label="Redo last change"
                title="Redo (Ctrl+Y)"
                className={`${hudButtonBase} whitespace-nowrap`}
              >
                Redo
              </button>
            </div>
          </div>

          <div className="hidden xl:flex pointer-events-none absolute bottom-3 left-14 z-10 items-center gap-2 whitespace-nowrap rounded-[var(--radius-full)] border border-solid border-[var(--color-border)] bg-[var(--color-surface-glass)] backdrop-blur-md px-3.5 py-1.5 text-[var(--font-size-caption)] text-[var(--color-text-secondary)] shadow-[var(--shadow-sm)]">
            <span>Double-click canvas to add</span>
            <span aria-hidden="true" className="text-[var(--color-border-strong)]">·</span>
            <span>Drag handles to connect</span>
            <span aria-hidden="true" className="text-[var(--color-border-strong)]">·</span>
            <span>Double-click node or edge to rename</span>
          </div>

          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodesChange={onNodesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            onPaneClick={onPaneClick}
            snapToGrid
            snapGrid={[16, 16]}
            deleteKeyCode={null}
            connectionLineType={ConnectionLineType.Bezier}
            connectionLineStyle={{ stroke: 'var(--color-accent-primary)', strokeWidth: 2.5 }}
            fitView
            fitViewOptions={{ padding: 0.22 }}
          >
            <Controls position="bottom-left" />
            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1.25}
              color="var(--color-canvas-grid)"
            />
            <MiniMap
              pannable
              zoomable
              position="bottom-right"
              className="!hidden md:!block"
              nodeColor="var(--color-accent-primary)"
              maskColor="var(--color-surface-glass)"
            />
          </ReactFlow>
        </>
      )}
    </div>
  );
}

/** Spatial React Flow workspace for designing and inspecting finite state machines. */
export function Canvas(props: CanvasProps): ReactElement {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
}
