import { fireEvent, render, screen } from '@testing-library/react';
import React, { useRef } from 'react';
import type { StateMachine } from '@/lib/state-machine';
import { useSimulation } from '../useSimulation';

function buildMachine(): StateMachine {
  const stateA = { id: 'a', label: 'State A', x: 0, y: 0, isInitial: true, isFinal: false };
  const stateB = { id: 'b', label: 'State B', x: 100, y: 0, isInitial: false, isFinal: false };
  const stateC = { id: 'c', label: 'State C', x: 200, y: 0, isInitial: false, isFinal: true };
  return {
    id: 'machine-1',
    name: 'Test Machine',
    states: [stateA, stateB, stateC],
    transitions: [
      { id: 't1', sourceId: 'a', targetId: 'b', label: 'A to B' },
      { id: 't2', sourceId: 'b', targetId: 'c', label: 'B to C' },
    ],
    initialStateId: 'a',
    createdAt: 1000,
    updatedAt: 1000,
  };
}

function SimulationHarness({ machine }: { machine: StateMachine }) {
  const {
    currentStateId,
    canTransition,
    canStep,
    history,
    lastTransitionId,
    isAtFinalState,
    availableTransitions,
    triggerTransition,
    stepNext,
    resetSimulation,
  } = useSimulation(machine);
  const inputRef = useRef<HTMLInputElement>(null);
  const manualValue = useRef('');

  const handleManualTrigger = (): void => {
    triggerTransition(manualValue.current);
  };

  return (
    <div>
      <span data-testid="current-state">{currentStateId ?? 'null'}</span>
      <span data-testid="can-transition">{String(canTransition)}</span>
      <span data-testid="can-step">{String(canStep)}</span>
      <span data-testid="history-count">{String(history.length)}</span>
      <span data-testid="last-transition">{lastTransitionId ?? 'null'}</span>
      <span data-testid="is-final">{String(isAtFinalState)}</span>
      <span data-testid="available-count">{String(availableTransitions.length)}</span>
      {availableTransitions.map((transition) => (
        <button
          key={transition.id}
          data-testid={`trigger-${transition.id}`}
          onClick={() => triggerTransition(transition.id)}
        >
          {transition.label}
        </button>
      ))}
      <input
        data-testid="transition-id"
        ref={inputRef}
        onChange={(e) => {
          manualValue.current = e.target.value;
        }}
      />
      <button data-testid="trigger-manual" onClick={handleManualTrigger}>
        Trigger Manual
      </button>
      <button data-testid="step-next" onClick={stepNext}>
        Step
      </button>
      <button data-testid="reset" onClick={resetSimulation}>
        Reset
      </button>
    </div>
  );
}

describe('useSimulation', () => {
  test('initializes currentStateId to machine.initialStateId', () => {
    render(<SimulationHarness machine={buildMachine()} />);
    expect(screen.getByTestId('current-state').textContent).toBe('a');
  });

  test('triggerTransition moves to target state when transition exists and source matches current', () => {
    render(<SimulationHarness machine={buildMachine()} />);
    fireEvent.click(screen.getByTestId('trigger-t1'));
    expect(screen.getByTestId('current-state').textContent).toBe('b');
  });

  test('triggerTransition no-ops when transition is not found', () => {
    render(<SimulationHarness machine={buildMachine()} />);
    fireEvent.change(screen.getByTestId('transition-id'), { target: { value: 'nonexistent' } });
    fireEvent.click(screen.getByTestId('trigger-manual'));
    expect(screen.getByTestId('current-state').textContent).toBe('a');
  });

  test('triggerTransition no-ops when transition source does not match current', () => {
    render(<SimulationHarness machine={buildMachine()} />);
    fireEvent.change(screen.getByTestId('transition-id'), { target: { value: 't2' } });
    fireEvent.click(screen.getByTestId('trigger-manual'));
    expect(screen.getByTestId('current-state').textContent).toBe('a');
  });

  test('resetSimulation returns to machine.initialStateId', () => {
    render(<SimulationHarness machine={buildMachine()} />);
    fireEvent.click(screen.getByTestId('trigger-t1'));
    expect(screen.getByTestId('current-state').textContent).toBe('b');
    fireEvent.click(screen.getByTestId('reset'));
    expect(screen.getByTestId('current-state').textContent).toBe('a');
  });

  test('availableTransitions returns outgoing transitions from current state', () => {
    const { rerender } = render(<SimulationHarness machine={buildMachine()} />);
    expect(screen.getByTestId('available-count').textContent).toBe('1');
    fireEvent.click(screen.getByTestId('trigger-t1'));
    expect(screen.getByTestId('available-count').textContent).toBe('1');
    rerender(<SimulationHarness machine={buildMachine()} />);
    expect(screen.getByTestId('available-count').textContent).toBe('1');
  });

  test('canTransition is true when there are outgoing transitions, false otherwise', () => {
    const machine = buildMachine();
    render(<SimulationHarness machine={machine} />);
    expect(screen.getByTestId('can-transition').textContent).toBe('true');
    fireEvent.click(screen.getByTestId('trigger-t1'));
    expect(screen.getByTestId('can-transition').textContent).toBe('true');
    fireEvent.click(screen.getByTestId('trigger-t2'));
    expect(screen.getByTestId('can-transition').textContent).toBe('false');
  });

  test('isAtFinalState is true when current state is final', () => {
    const machine = buildMachine();
    render(<SimulationHarness machine={machine} />);
    expect(screen.getByTestId('is-final').textContent).toBe('false');
    fireEvent.click(screen.getByTestId('trigger-t1'));
    expect(screen.getByTestId('is-final').textContent).toBe('false');
    fireEvent.click(screen.getByTestId('trigger-t2'));
    expect(screen.getByTestId('is-final').textContent).toBe('true');
  });

  test('stepNext advances along outgoing transition and records history', () => {
    render(<SimulationHarness machine={buildMachine()} />);
    expect(screen.getByTestId('can-step').textContent).toBe('true');
    fireEvent.click(screen.getByTestId('step-next'));
    expect(screen.getByTestId('current-state').textContent).toBe('b');
    expect(screen.getByTestId('history-count').textContent).toBe('1');
    expect(screen.getByTestId('last-transition').textContent).toBe('t1');
  });

  test('syncs currentStateId when machine switches or initial state is set', () => {
    const emptyMachine: StateMachine = {
      ...buildMachine(),
      id: 'machine-2',
      initialStateId: null,
    };
    const { rerender } = render(<SimulationHarness machine={emptyMachine} />);
    expect(screen.getByTestId('current-state').textContent).toBe('null');

    rerender(<SimulationHarness machine={{ ...emptyMachine, initialStateId: 'b' }} />);
    expect(screen.getByTestId('current-state').textContent).toBe('b');

    rerender(<SimulationHarness machine={buildMachine()} />);
    expect(screen.getByTestId('current-state').textContent).toBe('a');
  });
});
