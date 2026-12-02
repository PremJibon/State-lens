'use client';

import Shell from "@/components/layout/Shell";
import { Canvas } from "@/components/graph/Canvas";
import { EditorControls } from "@/components/editor/EditorControls";
import { StateForm } from "@/components/editor/StateForm";
import { TransitionForm } from "@/components/editor/TransitionForm";
import { ImportExportPanel } from "@/components/import-export/ImportExportPanel";
import { useSimulation } from "@/components/simulator/useSimulation";
import { SimulatorPanel } from "@/components/simulator/SimulatorPanel";
import { ValidationPanel } from "@/components/validation/ValidationPanel";
import { getStateById, validateMachine } from "@/lib/state-machine";
import type { State, StateMachine } from "@/lib/state-machine";
import type { StateFormPayload } from "@/components/editor/StateForm";
import { load, save } from "@/lib/persistence";
import { useCallback, useEffect, useState } from "react";
import type { ReactElement } from "react";

const MACHINE_ID = 'default';

export default function Page(): ReactElement {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<'node' | 'edge' | null>(null);
  const [isInitialMode, setIsInitialMode] = useState(false);
  const [isFinalMode, setIsFinalMode] = useState(false);
  const [machine, setMachine] = useState<StateMachine>(() => {
    const loaded = load(MACHINE_ID);
    if (loaded) return loaded;
    return {
      id: MACHINE_ID,
      name: 'Untitled Machine',
      states: [],
      transitions: [],
      initialStateId: null,
      createdAt: 0,
      updatedAt: 0,
    };
  });

  const [stateFormOpen, setStateFormOpen] = useState(false);
  const [transitionFormOpen, setTransitionFormOpen] = useState(false);
  const [editingStateId, setEditingStateId] = useState<string | null>(null);
  const [editingTransitionId, setEditingTransitionId] = useState<string | null>(null);

  const simulation = useSimulation(machine);
  const validationIssues = validateMachine(machine);

  // Persist the machine to localStorage whenever it changes.
  useEffect(() => {
    save(machine);
  }, [machine]);

  const handleSave = useCallback((nextMachine: StateMachine): void => {
    save(nextMachine);
    setMachine(nextMachine);
  }, []);

  const onAddState = useCallback((): void => {
    setEditingStateId(null);
    setStateFormOpen(true);
  }, []);

  const onDeleteSelected = useCallback((): void => {
    if (selectedId === null) return;
    setMachine((prev) => {
      const stateIndex = prev.states.findIndex((state) => state.id === selectedId);
      if (stateIndex >= 0) {
        return {
          ...prev,
          states: prev.states.filter((state) => state.id !== selectedId),
          transitions: prev.transitions.filter(
            (transition) => transition.sourceId !== selectedId && transition.targetId !== selectedId
          ),
          initialStateId: prev.initialStateId === selectedId ? null : prev.initialStateId,
          updatedAt: Date.now(),
        };
      }
      return {
        ...prev,
        transitions: prev.transitions.filter((transition) => transition.id !== selectedId),
        updatedAt: Date.now(),
      };
    });
    setSelectedId(null);
    setSelectedType(null);
  }, [selectedId]);

  const onToggleInitial = useCallback((checked: boolean): void => {
    setIsInitialMode(checked);
    if (selectedId === null) return;
    setMachine((prev) => ({
      ...prev,
      states: prev.states.map((state) =>
        state.id === selectedId ? { ...state, isInitial: checked } : state
      ),
      updatedAt: Date.now(),
    }));
  }, [selectedId]);

  const onToggleFinal = useCallback((checked: boolean): void => {
    setIsFinalMode(checked);
    if (selectedId === null) return;
    setMachine((prev) => ({
      ...prev,
      states: prev.states.map((state) =>
        state.id === selectedId ? { ...state, isFinal: checked } : state
      ),
      updatedAt: Date.now(),
    }));
  }, [selectedId]);

  const onSetInitialState = useCallback((stateId: string): void => {
    setMachine((prev) => ({
      ...prev,
      initialStateId: stateId,
      states: prev.states.map((state) =>
        state.id === stateId ? { ...state, isInitial: true } : { ...state, isInitial: false }
      ),
      updatedAt: Date.now(),
    }));
    setIsInitialMode(false);
  }, []);

  const onSetFinalState = useCallback((stateId: string): void => {
    setMachine((prev) => ({
      ...prev,
      states: prev.states.map((state) =>
        state.id === stateId ? { ...state, isFinal: !state.isFinal } : state
      ),
      updatedAt: Date.now(),
    }));
    setIsFinalMode(false);
  }, []);

  const handleStateSave = useCallback((payload: StateFormPayload): void => {
    const id = editingStateId ?? `s-${Date.now()}`;
    const now = Date.now();
    const nextState: State = { id, ...payload };
    setMachine((prev) => {
      if (editingStateId) {
        return {
          ...prev,
          states: prev.states.map((state) => (state.id === id ? nextState : state)),
          updatedAt: now,
        };
      }
      return {
        ...prev,
        states: [...prev.states, nextState],
        updatedAt: now,
      };
    });
    setStateFormOpen(false);
    setEditingStateId(null);
  }, [editingStateId]);

  const handleTransitionSave = useCallback((label: string): void => {
    if (editingTransitionId === null) return;
    setMachine((prev) => ({
      ...prev,
      transitions: prev.transitions.map((transition) =>
        transition.id === editingTransitionId ? { ...transition, label } : transition
      ),
      updatedAt: Date.now(),
    }));
    setTransitionFormOpen(false);
    setEditingTransitionId(null);
  }, [editingTransitionId]);

  const editingState = editingStateId ? getStateById(machine, editingStateId) : undefined;

  return (
    <Shell
      sidebar={
        <>
          <EditorControls
            selectedId={selectedId}
            selectedType={selectedType}
            isInitialMode={isInitialMode}
            isFinalMode={isFinalMode}
            onAddState={onAddState}
            onToggleInitial={onToggleInitial}
            onToggleFinal={onToggleFinal}
            onDeleteSelected={onDeleteSelected}
            onResetSimulation={() => simulation.resetSimulation()}
          />
          <SimulatorPanel
            currentState={simulation.currentState ?? null}
            availableTransitions={simulation.availableTransitions}
            canTransition={simulation.canTransition}
            isAtFinalState={simulation.isAtFinalState}
            onTriggerTransition={simulation.triggerTransition}
            onReset={simulation.resetSimulation}
          />
          <ImportExportPanel machine={machine} onSave={handleSave} />
        </>
      }
    >
      <Canvas
        machine={machine}
        onMachineChange={setMachine}
        currentStateId={simulation.currentStateId}
        isInitialMode={isInitialMode}
        isFinalMode={isFinalMode}
        onSetInitialState={onSetInitialState}
        onSetFinalState={onSetFinalState}
      />
      <ValidationPanel issues={validationIssues} />
      {stateFormOpen && (
        <StateForm
          open={stateFormOpen}
          onClose={() => setStateFormOpen(false)}
          onSave={handleStateSave}
          initialState={editingState}
        />
      )}
      {transitionFormOpen && (
        <TransitionForm
          open={transitionFormOpen}
          onClose={() => setTransitionFormOpen(false)}
          onSave={handleTransitionSave}
        />
      )}
    </Shell>
  );
}
