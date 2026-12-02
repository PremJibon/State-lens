'use client';

import { useCallback, useMemo } from 'react';
import type { MouseEvent, ReactElement } from 'react';
import type {
  Connection,
  Edge,
  EdgeTypes,
  Node,
  NodeProps,
  NodeTypes,
  OnConnect,
  OnNodesChange,
} from 'reactflow';
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
} from 'reactflow';
import EmptyState from '@/components/empty-state/EmptyState';
import { StateNode } from '@/components/graph/StateNode';
import { TransitionEdge } from '@/components/graph/TransitionEdge';
import { useSelection } from '@/components/editor/useSelection';
import { useUndoRedo } from '@/components/editor/useUndoRedo';
import {
  State,
  StateMachine,
  Transition,
  createState,
  getStateById,
} from '@/lib/state-machine';

const NODE_TYPE = 'stateNode';
const EDGE_TYPE = 'transitionEdge';

interface NodeData {
  label: string;
  isInitial: boolean;
  isFinal: boolean;
  isCurrent: boolean;
}

interface EdgeData {
  label: string;
}

function stateToNode(state: State, currentStateId: string | null): Node<NodeData> {
  return {
    id: state.id,
    type: NODE_TYPE,
    position: { x: state.x, y: state.y },
    data: {
      label: state.label,
      isInitial: state.isInitial,
      isFinal: state.isFinal,
      isCurrent: state.id === currentStateId,
    },
  };
}

function transitionToEdge(transition: Transition): Edge<EdgeData> {
  return {
    id: transition.id,
    source: transition.sourceId,
    target: transition.targetId,
    label: transition.label,
    data: { label: transition.label },
    type: EDGE_TYPE,
  };
}

type MachineUpdater = (prev: StateMachine) => StateMachine;

interface CanvasProps {
  machine: StateMachine;
  onMachineChange: (machine: StateMachine | MachineUpdater) => void;
  currentStateId: string | null;
  isInitialMode?: boolean;
  isFinalMode?: boolean;
  onSetInitialState?: (stateId: string) => void;
  onSetFinalState?: (stateId: string) => void;
}

export function Canvas({
  machine,
  onMachineChange,
  currentStateId,
  isInitialMode = false,
  isFinalMode = false,
  onSetInitialState,
  onSetFinalState,
}: CanvasProps): ReactElement {
  const { select, clear } = useSelection();
  useUndoRedo({
    machine,
    onChange: onMachineChange,
  });

  const onAddState = useCallback(() => {
    const id = `s-${Date.now()}`;
    const state = createState(id, 'New State', 120, 120);
    onMachineChange((current) => ({
      ...current,
      states: [...current.states, state],
      updatedAt: Date.now(),
    }));
  }, [onMachineChange]);

  const onNodesChange: OnNodesChange = useCallback((changes) => {
    onMachineChange((current) => {
      let next = current;
      for (const change of changes) {
        if (change.type !== 'position') continue;
        const position = change.position;
        if (!position) continue;
        const state = getStateById(next, change.id);
        if (state) {
          next = {
            ...next,
            states: next.states.map((item) =>
              item.id === change.id ? { ...item, x: position.x, y: position.y } : item
            ),
            updatedAt: Date.now(),
          };
        }
      }
      return next;
    });
  }, [onMachineChange]);

  const onConnect: OnConnect = useCallback((connection: Connection) => {
    const { source, target } = connection;
    if (!source || !target || source === target) return;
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
  }, [onMachineChange]);

  const onNodeClick = useCallback(
    (_event: MouseEvent, node: Node<NodeData>) => {
      if (isInitialMode) {
        onSetInitialState?.(node.id);
        return;
      }
      if (isFinalMode) {
        onSetFinalState?.(node.id);
        return;
      }
      select(node.id, 'node');
    },
    [select, isInitialMode, isFinalMode, onSetInitialState, onSetFinalState],
  );

  const onEdgeClick = useCallback(
    (_event: MouseEvent, edge: Edge<EdgeData>) => {
      select(edge.id, 'edge');
    },
    [select],
  );

  const onPaneClick = useCallback(() => {
    clear();
  }, [clear]);

  const nodes = useMemo<Node[]>(
    () => machine.states.map((state) => stateToNode(state, currentStateId)),
    [machine.states, currentStateId],
  );

  const edges = useMemo<Edge[]>(
    () => machine.transitions.map(transitionToEdge),
    [machine.transitions],
  );

  const nodeTypes: NodeTypes = useMemo(
    () => ({
      [NODE_TYPE]: (props: NodeProps<NodeData>) => (
        <StateNode {...props} onSelect={(nodeId) => select(nodeId, 'node')} />
      ),
    }),
    [select],
  );
  const edgeTypes: EdgeTypes = useMemo(() => ({ [EDGE_TYPE]: TransitionEdge }), []);

  const isEmpty = machine.states.length === 0;

  return (
    <div className="relative w-full h-full min-h-[20rem] bg-[var(--color-background)]">
      {isEmpty ? (
        <EmptyState
          title="No states yet."
          description="Create your first state to begin designing your state machine."
          action={
            <button
              type="button"
              onClick={onAddState}
              className="inline-flex items-center justify-center rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] px-4 py-2 h-[var(--size-button-height)] text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer hover:bg-[var(--color-accent-primary)] hover:text-[var(--color-background)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-background)] focus-visible:ring-[var(--color-accent-primary)]"
            >
              Create state
            </button>
          }
        />
      ) : (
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
          fitView={true}
        >
          <Controls />
          <Background />
          <MiniMap />
        </ReactFlow>
      )}
    </div>
  );
}
