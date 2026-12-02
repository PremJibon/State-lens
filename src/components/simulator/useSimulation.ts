import { useCallback, useMemo, useState } from 'react';
import type { State, StateMachine, Transition } from '@/lib/state-machine';
import { getOutgoingTransitions, getStateById } from '@/lib/state-machine';

export interface SimulationStep {
  transitionId: string;
  label: string;
  fromId: string;
  fromLabel: string;
  toId: string;
  toLabel: string;
}

export interface UseSimulationReturn {
  currentStateId: string | null;
  currentState: State | undefined;
  availableTransitions: Transition[];
  history: SimulationStep[];
  lastTransitionId: string | null;
  canTransition: boolean;
  canStep: boolean;
  isAtFinalState: boolean;
  triggerTransition: (transitionId: string) => void;
  stepNext: () => void;
  resetSimulation: () => void;
}

interface SimulationState {
  machineId: string;
  sessionKey: number | string;
  stateId: string | null;
  history: SimulationStep[];
  lastTransitionId: string | null;
}

function resolveSimulationState(
  simState: SimulationState,
  machine: StateMachine,
  sessionKey: number | string,
): SimulationState {
  if (simState.machineId !== machine.id || simState.sessionKey !== sessionKey) {
    return {
      machineId: machine.id,
      sessionKey,
      stateId: machine.initialStateId,
      history: [],
      lastTransitionId: null,
    };
  }

  // Before any transition has executed, stay synchronized with the machine's initial state.
  if (simState.history.length === 0) {
    if (simState.stateId !== machine.initialStateId) {
      return {
        machineId: machine.id,
        sessionKey,
        stateId: machine.initialStateId,
        history: [],
        lastTransitionId: null,
      };
    }
    return simState;
  }

  const stateStillExists =
    simState.stateId !== null && machine.states.some((state) => state.id === simState.stateId);

  if (!stateStillExists) {
    return {
      machineId: machine.id,
      sessionKey,
      stateId: machine.initialStateId,
      history: [],
      lastTransitionId: null,
    };
  }

  return simState;
}

function applyTransition(
  resolved: SimulationState,
  machine: StateMachine,
  transition: Transition,
  sessionKey: number | string,
): SimulationState {
  if (resolved.stateId === null || transition.sourceId !== resolved.stateId) {
    return resolved;
  }

  const fromState = getStateById(machine, transition.sourceId);
  const toState = getStateById(machine, transition.targetId);
  if (!toState) {
    return resolved;
  }

  const step: SimulationStep = {
    transitionId: transition.id,
    label: transition.label,
    fromId: transition.sourceId,
    fromLabel: fromState?.label ?? transition.sourceId,
    toId: transition.targetId,
    toLabel: toState.label,
  };

  return {
    machineId: machine.id,
    sessionKey,
    stateId: transition.targetId,
    history: [...resolved.history, step],
    lastTransitionId: transition.id,
  };
}

/** Manages deterministic state machine simulation state, step history, and machine sync. */
export function useSimulation(
  machine: StateMachine,
  sessionKey: number | string = 0,
): UseSimulationReturn {
  const [simState, setSimState] = useState<SimulationState>(() => ({
    machineId: machine.id,
    sessionKey,
    stateId: machine.initialStateId,
    history: [],
    lastTransitionId: null,
  }));

  const resolvedState = useMemo<SimulationState>(
    () => resolveSimulationState(simState, machine, sessionKey),
    [simState, machine, sessionKey],
  );

  const currentStateId = resolvedState.stateId;

  const currentState = useMemo<State | undefined>(
    () => (currentStateId === null ? undefined : getStateById(machine, currentStateId)),
    [machine, currentStateId],
  );

  const availableTransitions = useMemo<Transition[]>(
    () => (currentStateId === null ? [] : getOutgoingTransitions(machine, currentStateId)),
    [machine, currentStateId],
  );

  const canTransition = useMemo<boolean>(() => availableTransitions.length > 0, [
    availableTransitions,
  ]);

  const canStep = canTransition;

  const isAtFinalState = useMemo<boolean>(() => currentState?.isFinal === true, [
    currentState,
  ]);

  const triggerTransition = useCallback(
    (transitionId: string): void => {
      const transition = machine.transitions.find((t) => t.id === transitionId);
      if (!transition) return;
      setSimState((prev) => {
        const resolved = resolveSimulationState(prev, machine, sessionKey);
        return applyTransition(resolved, machine, transition, sessionKey);
      });
    },
    [machine, sessionKey],
  );

  const stepNext = useCallback((): void => {
    setSimState((prev) => {
      const resolved = resolveSimulationState(prev, machine, sessionKey);
      if (resolved.stateId === null) return resolved;
      const outgoing = getOutgoingTransitions(machine, resolved.stateId);
      const firstTransition = outgoing[0];
      if (!firstTransition) return resolved;
      return applyTransition(resolved, machine, firstTransition, sessionKey);
    });
  }, [machine, sessionKey]);

  const resetSimulation = useCallback((): void => {
    setSimState({
      machineId: machine.id,
      sessionKey,
      stateId: machine.initialStateId,
      history: [],
      lastTransitionId: null,
    });
  }, [machine.id, machine.initialStateId, sessionKey]);

  return {
    currentStateId,
    currentState,
    availableTransitions,
    history: resolvedState.history,
    lastTransitionId: resolvedState.lastTransitionId,
    canTransition,
    canStep,
    isAtFinalState,
    triggerTransition,
    stepNext,
    resetSimulation,
  };
}
