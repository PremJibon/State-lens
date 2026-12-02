import { useCallback, useMemo, useState } from 'react';
import type { State, StateMachine, Transition } from '@/lib/state-machine';
import { getOutgoingTransitions, getStateById } from '@/lib/state-machine';

export interface UseSimulationReturn {
  currentStateId: string | null;
  currentState: State | undefined;
  availableTransitions: Transition[];
  canTransition: boolean;
  isAtFinalState: boolean;
  triggerTransition: (transitionId: string) => void;
  resetSimulation: () => void;
}

export function useSimulation(machine: StateMachine): UseSimulationReturn {
  const [currentStateId, setCurrentStateId] = useState<string | null>(
    machine.initialStateId,
  );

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

  const isAtFinalState = useMemo<boolean>(() => currentState?.isFinal === true, [
    currentState,
  ]);

  const triggerTransition = useCallback(
    (transitionId: string) => {
      const transition = machine.transitions.find((t) => t.id === transitionId);
      if (!transition) return;
      setCurrentStateId((previousStateId) => {
        if (previousStateId === null || transition.sourceId !== previousStateId) {
          return previousStateId;
        }
        return transition.targetId;
      });
    },
    [machine],
  );

  const resetSimulation = useCallback(() => {
    setCurrentStateId(machine.initialStateId);
  }, [machine.initialStateId]);

  return {
    currentStateId,
    currentState,
    availableTransitions,
    canTransition,
    isAtFinalState,
    triggerTransition,
    resetSimulation,
  };
}
