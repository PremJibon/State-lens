import { describe, expect, test } from '@jest/globals';
import {
  createState,
  createTransition,
  detectDeadEndStates,
  detectInvalidTransitions,
  detectMissingInitialState,
  detectUnreachableStates,
  validateMachine,
  type State,
  type StateMachine,
  type Transition,
  type ValidationIssue,
} from '../state-machine';

function buildMachine(overrides: Partial<StateMachine> = {}): StateMachine {
  const stateA: State = createState('a', 'State A', 0, 0);
  const stateB: State = createState('b', 'State B', 100, 0);
  const stateC: State = createState('c', 'State C', 200, 0);
  stateA.isInitial = true;
  stateC.isFinal = true;
  const transitionAB: Transition = createTransition('t1', 'a', 'b', 'A to B');
  const transitionBC: Transition = createTransition('t2', 'b', 'c', 'B to C');

  return {
    id: 'machine-1',
    name: 'Test Machine',
    states: [stateA, stateB, stateC],
    transitions: [transitionAB, transitionBC],
    initialStateId: 'a',
    createdAt: 1000,
    updatedAt: 1000,
    ...overrides,
  };
}

describe('detectMissingInitialState', () => {
  test('returns issue when initialStateId is null', () => {
    const machine: StateMachine = buildMachine({ initialStateId: null });
    const issue: ValidationIssue | null = detectMissingInitialState(machine);
    expect(issue).not.toBeNull();
    expect(issue?.type).toBe('missing-initial-state');
    expect(issue?.message).toBe('No initial state is defined.');
    expect(issue?.referenceId).toBe(machine.id);
  });

  test('returns issue when initialStateId does not exist', () => {
    const machine: StateMachine = buildMachine({ initialStateId: 'missing' });
    const issue: ValidationIssue | null = detectMissingInitialState(machine);
    expect(issue).not.toBeNull();
    expect(issue?.type).toBe('missing-initial-state');
    expect(issue?.message).toBe('Initial state "missing" does not exist.');
    expect(issue?.referenceId).toBe('missing');
  });

  test('returns null when valid initial state is set', () => {
    const machine: StateMachine = buildMachine();
    const issue: ValidationIssue | null = detectMissingInitialState(machine);
    expect(issue).toBeNull();
  });
});

describe('detectInvalidTransitions', () => {
  test('returns issue for unknown source state id', () => {
    const machine: StateMachine = buildMachine({
      transitions: [createTransition('t1', 'unknown', 'b', 'x')],
    });
    const issues: ValidationIssue[] = detectInvalidTransitions(machine);
    expect(issues).toHaveLength(1);
    expect(issues[0].type).toBe('invalid-transition');
    expect(issues[0].message).toContain('unknown source state "unknown"');
    expect(issues[0].referenceId).toBe('t1');
  });

  test('returns issue for unknown target state id', () => {
    const machine: StateMachine = buildMachine({
      transitions: [createTransition('t1', 'a', 'unknown', 'x')],
    });
    const issues: ValidationIssue[] = detectInvalidTransitions(machine);
    expect(issues).toHaveLength(1);
    expect(issues[0].type).toBe('invalid-transition');
    expect(issues[0].message).toContain('unknown target state "unknown"');
    expect(issues[0].referenceId).toBe('t1');
  });

  test('returns empty when all transitions are valid', () => {
    const machine: StateMachine = buildMachine();
    const issues: ValidationIssue[] = detectInvalidTransitions(machine);
    expect(issues).toEqual([]);
  });
});

describe('detectUnreachableStates', () => {
  test('returns issue for states not reachable from initial', () => {
    const stateD: State = createState('d', 'State D', 300, 0);
    const machine: StateMachine = buildMachine({
      states: [createState('a', 'State A', 0, 0), stateD],
      transitions: [],
      initialStateId: 'a',
    });
    machine.states[0].isInitial = true;
    const issues: ValidationIssue[] = detectUnreachableStates(machine);
    expect(issues).toHaveLength(1);
    expect(issues[0].type).toBe('unreachable-state');
    expect(issues[0].message).toBe('State "State D" is unreachable from the initial state.');
    expect(issues[0].referenceId).toBe('d');
  });

  test('returns empty when all states are reachable', () => {
    const machine: StateMachine = buildMachine();
    const issues: ValidationIssue[] = detectUnreachableStates(machine);
    expect(issues).toEqual([]);
  });

  test('returns empty when initialStateId is null', () => {
    const machine: StateMachine = buildMachine({
      initialStateId: null,
      states: [createState('a', 'State A', 0, 0)],
      transitions: [],
    });
    const issues: ValidationIssue[] = detectUnreachableStates(machine);
    expect(issues).toEqual([]);
  });
});

describe('detectDeadEndStates', () => {
  test('returns issue for non-final state with no outgoing transitions', () => {
    const stateB: State = createState('b', 'State B', 100, 0);
    const machine: StateMachine = buildMachine({
      states: [createState('a', 'State A', 0, 0), stateB],
      transitions: [],
      initialStateId: 'a',
    });
    machine.states[0].isInitial = true;
    const issues: ValidationIssue[] = detectDeadEndStates(machine);
    // Both state A and state B are non-final with no outgoing transitions → both are dead ends
    expect(issues).toHaveLength(2);
    expect(issues.some((issue) => issue.referenceId === 'b')).toBe(true);
    expect(issues.some((issue) => issue.referenceId === 'a')).toBe(true);
  });

  test('does not flag final state with no outgoing transitions', () => {
    const stateC: State = createState('c', 'State C', 200, 0);
    stateC.isFinal = true;
    const machine: StateMachine = buildMachine({
      states: [createState('a', 'State A', 0, 0), stateC],
      transitions: [],
      initialStateId: 'a',
    });
    machine.states[0].isInitial = true;
    const issues: ValidationIssue[] = detectDeadEndStates(machine);
    // State A is non-final with no transitions → dead end. State C is final → not flagged.
    expect(issues).toHaveLength(1);
    expect(issues[0].referenceId).toBe('a');
  });

  test('does not flag state with outgoing transitions', () => {
    const machine: StateMachine = buildMachine();
    const issues: ValidationIssue[] = detectDeadEndStates(machine);
    expect(issues).toEqual([]);
  });
});

describe('validateMachine', () => {
  test('returns empty array for valid machine', () => {
    const machine: StateMachine = buildMachine();
    const issues: ValidationIssue[] = validateMachine(machine);
    expect(issues).toEqual([]);
  });

  test('returns issues for invalid machine', () => {
    const machine: StateMachine = buildMachine({
      initialStateId: null,
      transitions: [createTransition('t1', 'unknown', 'b', 'x')],
    });
    const issues: ValidationIssue[] = validateMachine(machine);
    expect(issues.length).toBeGreaterThan(0);
    expect(issues.some((issue) => issue.type === 'missing-initial-state')).toBe(true);
    expect(issues.some((issue) => issue.type === 'invalid-transition')).toBe(true);
  });
});
