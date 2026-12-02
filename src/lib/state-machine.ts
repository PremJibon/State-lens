export interface State {
  id: string;
  label: string;
  x: number;
  y: number;
  isInitial: boolean;
  isFinal: boolean;
}

export interface Transition {
  id: string;
  sourceId: string;
  targetId: string;
  label: string;
}

export interface StateMachine {
  id: string;
  name: string;
  states: State[];
  transitions: Transition[];
  initialStateId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface ValidationIssue {
  type: 'missing-initial-state' | 'unreachable-state' | 'invalid-transition' | 'dead-end-state';
  message: string;
  referenceId: string;
}

export function createState(id: string, label: string, x: number, y: number): State {
  return { id, label, x, y, isInitial: false, isFinal: false };
}

export function createTransition(id: string, sourceId: string, targetId: string, label: string): Transition {
  return { id, sourceId, targetId, label };
}

export function createMachine(id: string, name: string): StateMachine {
  const now = Date.now();
  return {
    id,
    name,
    states: [],
    transitions: [],
    initialStateId: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function detectMissingInitialState(machine: StateMachine): ValidationIssue | null {
  if (machine.initialStateId === null || machine.initialStateId === '') {
    return {
      type: 'missing-initial-state',
      message: 'No initial state is defined.',
      referenceId: machine.id,
    };
  }
  const hasInitial = machine.states.some((state) => state.id === machine.initialStateId);
  if (!hasInitial) {
    return {
      type: 'missing-initial-state',
      message: `Initial state "${machine.initialStateId}" does not exist.`,
      referenceId: machine.initialStateId,
    };
  }
  return null;
}

export function detectInvalidTransitions(machine: StateMachine): ValidationIssue[] {
  const stateIds = new Set(machine.states.map((state) => state.id));
  const issues: ValidationIssue[] = [];

  for (const transition of machine.transitions) {
    if (!stateIds.has(transition.sourceId)) {
      issues.push({
        type: 'invalid-transition',
        message: `Transition "${transition.id}" references unknown source state "${transition.sourceId}".`,
        referenceId: transition.id,
      });
    }
    if (!stateIds.has(transition.targetId)) {
      issues.push({
        type: 'invalid-transition',
        message: `Transition "${transition.id}" references unknown target state "${transition.targetId}".`,
        referenceId: transition.id,
      });
    }
  }

  return issues;
}

export function detectUnreachableStates(machine: StateMachine): ValidationIssue[] {
  if (machine.initialStateId === null || machine.initialStateId === '') {
    return [];
  }

  const adjacency = new Map<string, string[]>();
  for (const state of machine.states) {
    adjacency.set(state.id, []);
  }
  for (const transition of machine.transitions) {
    const targets = adjacency.get(transition.sourceId);
    if (targets) {
      targets.push(transition.targetId);
    }
  }

  const reachable = new Set<string>();
  const queue: string[] = [machine.initialStateId];
  reachable.add(machine.initialStateId);

  while (queue.length > 0) {
    const current = queue.shift();
    if (current === undefined) continue;
    const targets = adjacency.get(current);
    if (!targets) continue;
    for (const target of targets) {
      if (!reachable.has(target)) {
        reachable.add(target);
        queue.push(target);
      }
    }
  }

  const issues: ValidationIssue[] = [];
  for (const state of machine.states) {
    if (!reachable.has(state.id)) {
      issues.push({
        type: 'unreachable-state',
        message: `State "${state.label}" is unreachable from the initial state.`,
        referenceId: state.id,
      });
    }
  }

  return issues;
}

export function detectDeadEndStates(machine: StateMachine): ValidationIssue[] {
  const outgoing = new Set<string>();
  for (const transition of machine.transitions) {
    outgoing.add(transition.sourceId);
  }

  const issues: ValidationIssue[] = [];
  for (const state of machine.states) {
    if (state.isFinal) continue;
    if (!outgoing.has(state.id)) {
      issues.push({
        type: 'dead-end-state',
        message: `State "${state.label}" is a dead end with no outgoing transitions.`,
        referenceId: state.id,
      });
    }
  }

  return issues;
}

export function validateMachine(machine: StateMachine): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  const missingInitial = detectMissingInitialState(machine);
  if (missingInitial) {
    issues.push(missingInitial);
  }

  issues.push(...detectInvalidTransitions(machine));
  issues.push(...detectUnreachableStates(machine));
  issues.push(...detectDeadEndStates(machine));

  return issues;
}

export function getStateById(machine: StateMachine, id: string): State | undefined {
  return machine.states.find((state) => state.id === id);
}

export function getInitialState(machine: StateMachine): State | undefined {
  if (machine.initialStateId === null) return undefined;
  return getStateById(machine, machine.initialStateId);
}

export function getOutgoingTransitions(machine: StateMachine, stateId: string): Transition[] {
  return machine.transitions.filter((transition) => transition.sourceId === stateId);
}
