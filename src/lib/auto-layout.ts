import { StateMachine } from './state-machine';

const ORIGIN_X = 60;
const ORIGIN_Y = 80;
const LAYOUT_COL_GAP = 340;
const LAYOUT_ROW_GAP = 150;

const SLOT_COL_STEP = 260;
const SLOT_ROW_STEP = 120;
const SLOT_COLUMNS = 4;
const NODE_BOX_WIDTH = 240;
const NODE_BOX_HEIGHT = 90;

interface BfsEntry {
  id: string;
  depth: number;
}

function buildAdjacency(machine: StateMachine): Map<string, string[]> {
  const stateIds = new Set(machine.states.map((state) => state.id));
  const adjacency = new Map<string, string[]>();

  for (const state of machine.states) {
    adjacency.set(state.id, []);
  }

  for (const transition of machine.transitions) {
    if (!stateIds.has(transition.sourceId) || !stateIds.has(transition.targetId)) continue;
    const targets = adjacency.get(transition.sourceId);
    if (targets && !targets.includes(transition.targetId)) {
      targets.push(transition.targetId);
    }
  }

  return adjacency;
}

function assignLayersFromSeed(
  seedId: string,
  adjacency: Map<string, string[]>,
  visited: Set<string>,
  layers: string[][]
): void {
  const queue: BfsEntry[] = [{ id: seedId, depth: 0 }];
  visited.add(seedId);

  while (queue.length > 0) {
    const entry = queue.shift();
    if (!entry) continue;

    while (layers.length <= entry.depth) {
      layers.push([]);
    }
    layers[entry.depth].push(entry.id);

    const neighbors = adjacency.get(entry.id) ?? [];
    for (const neighborId of neighbors) {
      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        queue.push({ id: neighborId, depth: entry.depth + 1 });
      }
    }
  }
}

/**
 * Computes a deterministic left-to-right layered BFS layout starting from the
 * initial state, followed by any disconnected components.
 */
export function autoLayoutMachine(machine: StateMachine): StateMachine {
  const now = Date.now();
  if (machine.states.length === 0) {
    return { ...machine, states: [], updatedAt: now };
  }

  const adjacency = buildAdjacency(machine);
  const visited = new Set<string>();
  const layers: string[][] = [];

  if (machine.initialStateId !== null && adjacency.has(machine.initialStateId)) {
    assignLayersFromSeed(machine.initialStateId, adjacency, visited, layers);
  }

  for (const state of machine.states) {
    if (!visited.has(state.id)) {
      assignLayersFromSeed(state.id, adjacency, visited, layers);
    }
  }

  const positions = new Map<string, { x: number; y: number }>();
  for (let col = 0; col < layers.length; col += 1) {
    const column = layers[col];
    for (let row = 0; row < column.length; row += 1) {
      positions.set(column[row], {
        x: ORIGIN_X + col * LAYOUT_COL_GAP,
        y: ORIGIN_Y + row * LAYOUT_ROW_GAP,
      });
    }
  }

  return {
    ...machine,
    states: machine.states.map((state) => {
      const pos = positions.get(state.id);
      if (!pos) return { ...state };
      return { ...state, x: pos.x, y: pos.y };
    }),
    updatedAt: now,
  };
}

function overlapsExisting(x: number, y: number, machine: StateMachine): boolean {
  return machine.states.some(
    (state) =>
      Math.abs(x - state.x) < NODE_BOX_WIDTH && Math.abs(y - state.y) < NODE_BOX_HEIGHT
  );
}

/**
 * Finds the first grid slot (stepped by 260x120) that does not overlap any
 * existing state's 240x90 bounding box.
 */
export function findNextNodePosition(machine: StateMachine): { x: number; y: number } {
  const maxRows = machine.states.length + 4;

  for (let row = 0; row < maxRows; row += 1) {
    for (let col = 0; col < SLOT_COLUMNS; col += 1) {
      const x = ORIGIN_X + col * SLOT_COL_STEP;
      const y = ORIGIN_Y + row * SLOT_ROW_STEP;
      if (!overlapsExisting(x, y, machine)) {
        return { x, y };
      }
    }
  }

  return {
    x: ORIGIN_X,
    y: ORIGIN_Y + maxRows * SLOT_ROW_STEP,
  };
}
