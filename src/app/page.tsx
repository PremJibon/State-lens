'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import type { ReactElement } from 'react';
import Shell from '@/components/layout/Shell';
import { Canvas } from '@/components/graph/Canvas';
import { EditorControls } from '@/components/editor/EditorControls';
import { StateForm } from '@/components/editor/StateForm';
import type { StateFormPayload } from '@/components/editor/StateForm';
import { TransitionForm } from '@/components/editor/TransitionForm';
import type { SelectionKind } from '@/components/editor/useSelection';
import { ExamplesModal } from '@/components/examples/ExamplesModal';
import { ImportExportPanel } from '@/components/import-export/ImportExportPanel';
import { useSimulation } from '@/components/simulator/useSimulation';
import { SimulatorPanel } from '@/components/simulator/SimulatorPanel';
import { ValidationPanel } from '@/components/validation/ValidationPanel';
import { autoLayoutMachine, findNextNodePosition } from '@/lib/auto-layout';
import { instantiateExample } from '@/lib/examples';
import { createBlankMachine, list, load, remove, save } from '@/lib/persistence';
import type { StoredMachineMeta } from '@/lib/persistence';
import { getStateById, validateMachine } from '@/lib/state-machine';
import type { State, StateMachine, ValidationIssue } from '@/lib/state-machine';

const DEFAULT_MACHINE_ID = 'default';

const SSR_BLANK_MACHINE: StateMachine = {
  id: DEFAULT_MACHINE_ID,
  name: 'Untitled Machine',
  states: [],
  transitions: [],
  initialStateId: null,
  createdAt: 0,
  updatedAt: 0,
};

const emptySubscribe = (): (() => void) => () => {};
const getClientMounted = (): boolean => true;
const getServerMounted = (): boolean => false;

function getInitialMachine(): StateMachine {
  if (typeof window === 'undefined') {
    return SSR_BLANK_MACHINE;
  }
  const metas = list();
  for (const meta of metas) {
    const existing = load(meta.id);
    if (existing) return existing;
  }
  const defaultSaved = load(DEFAULT_MACHINE_ID);
  if (defaultSaved) return defaultSaved;
  return instantiateExample('auth-flow') ?? createBlankMachine(DEFAULT_MACHINE_ID, 'Untitled Machine');
}

type SidebarTab = 'studio' | 'export';

export default function Page(): ReactElement {
  const isMounted = useSyncExternalStore(emptySubscribe, getClientMounted, getServerMounted);

  const [machine, setMachine] = useState<StateMachine>(getInitialMachine);
  const [simSessionKey, setSimSessionKey] = useState<number>(0);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('studio');
  const [savedList, setSavedList] = useState<StoredMachineMeta[]>(() =>
    typeof window === 'undefined' ? [] : list(),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<SelectionKind | null>(null);

  const [stateFormOpen, setStateFormOpen] = useState(false);
  const [transitionFormOpen, setTransitionFormOpen] = useState(false);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [validationDrawerOpen, setValidationDrawerOpen] = useState(false);
  const [editingStateId, setEditingStateId] = useState<string | null>(null);
  const [editingTransitionId, setEditingTransitionId] = useState<string | null>(null);
  const [pendingPosition, setPendingPosition] = useState<{ x: number; y: number } | undefined>(
    undefined,
  );
  const [focusTarget, setFocusTarget] = useState<{ id: string; nonce: number } | null>(null);

  const displayMachine = isMounted ? machine : SSR_BLANK_MACHINE;
  const simulation = useSimulation(displayMachine, simSessionKey);
  const validationIssues = useMemo<ValidationIssue[]>(
    () => validateMachine(displayMachine),
    [displayMachine],
  );

  const validationErrorCount = useMemo<number>(
    () =>
      validationIssues.filter(
        (issue) =>
          issue.type === 'missing-initial-state' || issue.type === 'invalid-transition',
      ).length,
    [validationIssues],
  );

  const issueMap = useMemo<Record<string, 'error' | 'warning'>>(() => {
    const map: Record<string, 'error' | 'warning'> = {};
    for (const issue of validationIssues) {
      const severity =
        issue.type === 'missing-initial-state' || issue.type === 'invalid-transition'
          ? 'error'
          : 'warning';
      if (map[issue.referenceId] !== 'error') {
        map[issue.referenceId] = severity;
      }
    }
    return map;
  }, [validationIssues]);

  const targetLabelsById = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const state of machine.states) {
      map[state.id] = state.label;
    }
    return map;
  }, [machine.states]);

  const mergedSavedMachines = useMemo<StoredMachineMeta[]>(() => {
    if (!isMounted) return [];
    const others = savedList.filter((item) => item.id !== machine.id);
    const activeMeta: StoredMachineMeta = {
      id: machine.id,
      name: machine.name,
      updatedAt: machine.updatedAt,
    };
    return [activeMeta, ...others].sort((a, b) => b.updatedAt - a.updatedAt);
  }, [isMounted, machine.id, machine.name, machine.updatedAt, savedList]);

  useEffect(() => {
    if (!isMounted || machine.createdAt === 0) return;
    save(machine);
  }, [isMounted, machine]);

  const handleSelect = useCallback((id: string | null, type: SelectionKind | null): void => {
    setSelectedId(id);
    setSelectedType(type);
  }, []);

  const handleImportSave = useCallback((nextMachine: StateMachine): void => {
    save(nextMachine);
    setMachine(nextMachine);
    setSimSessionKey((prev) => prev + 1);
    setSavedList(list());
    setSelectedId(null);
    setSelectedType(null);
  }, []);

  const handleRenameMachine = useCallback((name: string): void => {
    setMachine((prev) => ({
      ...prev,
      name,
      updatedAt: Date.now(),
    }));
  }, []);

  const handleSelectMachine = useCallback((id: string): void => {
    const loaded = load(id);
    if (!loaded) return;
    setMachine(loaded);
    setSimSessionKey((prev) => prev + 1);
    setSavedList(list());
    setSelectedId(null);
    setSelectedType(null);
  }, []);

  const handleNewMachine = useCallback((): void => {
    const next = createBlankMachine(`machine-${Date.now()}`, 'Untitled Machine');
    save(next);
    setMachine(next);
    setSimSessionKey((prev) => prev + 1);
    setSavedList(list());
    setSelectedId(null);
    setSelectedType(null);
  }, []);

  const handleDeleteMachine = useCallback((id: string): void => {
    remove(id);
    setSavedList(list());
  }, []);

  const handleLoadExample = useCallback((presetId: string): void => {
    const next = instantiateExample(presetId);
    if (!next) return;
    save(next);
    setMachine(next);
    setSimSessionKey((prev) => prev + 1);
    setSavedList(list());
    setSelectedId(null);
    setSelectedType(null);
  }, []);

  const handleRequestAddState = useCallback(
    (position?: { x: number; y: number }): void => {
      setEditingStateId(null);
      setPendingPosition(position ?? findNextNodePosition(machine));
      setStateFormOpen(true);
    },
    [machine],
  );

  const handleRequestEditState = useCallback((stateId: string): void => {
    setEditingStateId(stateId);
    setPendingPosition(undefined);
    setStateFormOpen(true);
  }, []);

  const handleRequestEditTransition = useCallback((transitionId: string): void => {
    setEditingTransitionId(transitionId);
    setTransitionFormOpen(true);
  }, []);

  const handleEditSelectedDetails = useCallback((): void => {
    if (selectedId === null) return;
    if (selectedType === 'node') {
      handleRequestEditState(selectedId);
    } else if (selectedType === 'edge') {
      handleRequestEditTransition(selectedId);
    }
  }, [handleRequestEditState, handleRequestEditTransition, selectedId, selectedType]);

  const handleUpdateState = useCallback(
    (stateId: string, patch: Partial<Pick<State, 'label' | 'isInitial' | 'isFinal'>>): void => {
      setMachine((prev) => {
        const nextInitialId =
          patch.isInitial === true
            ? stateId
            : patch.isInitial === false && prev.initialStateId === stateId
              ? null
              : prev.initialStateId;

        return {
          ...prev,
          initialStateId: nextInitialId,
          states: prev.states.map((state) => {
            if (state.id === stateId) {
              return { ...state, ...patch };
            }
            if (patch.isInitial === true && state.isInitial) {
              return { ...state, isInitial: false };
            }
            return state;
          }),
          updatedAt: Date.now(),
        };
      });
    },
    [],
  );

  const handleUpdateTransition = useCallback((transitionId: string, label: string): void => {
    setMachine((prev) => ({
      ...prev,
      transitions: prev.transitions.map((transition) =>
        transition.id === transitionId ? { ...transition, label } : transition,
      ),
      updatedAt: Date.now(),
    }));
  }, []);

  const handleDeleteSelected = useCallback((): void => {
    if (selectedId === null) return;
    setMachine((prev) => {
      const isState = prev.states.some((state) => state.id === selectedId);
      if (isState) {
        return {
          ...prev,
          states: prev.states.filter((state) => state.id !== selectedId),
          transitions: prev.transitions.filter(
            (transition) =>
              transition.sourceId !== selectedId && transition.targetId !== selectedId,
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

  const handleAutoLayout = useCallback((): void => {
    setMachine((prev) => autoLayoutMachine(prev));
  }, []);

  const handleStateSave = useCallback(
    (payload: StateFormPayload): void => {
      const id = editingStateId ?? `s-${Date.now()}`;
      const now = Date.now();
      const nextState: State = { id, ...payload };

      setMachine((prev) => {
        const nextInitialId = payload.isInitial
          ? id
          : prev.initialStateId === id
            ? null
            : prev.initialStateId;

        const baseStates = editingStateId
          ? prev.states.map((state) => (state.id === id ? nextState : state))
          : [...prev.states, nextState];

        const syncedStates = payload.isInitial
          ? baseStates.map((state) =>
              state.id === id ? state : state.isInitial ? { ...state, isInitial: false } : state,
            )
          : baseStates;

        return {
          ...prev,
          initialStateId: nextInitialId,
          states: syncedStates,
          updatedAt: now,
        };
      });

      setSelectedId(id);
      setSelectedType('node');
      setStateFormOpen(false);
      setEditingStateId(null);
      setPendingPosition(undefined);
    },
    [editingStateId],
  );

  const handleTransitionSave = useCallback(
    (label: string): void => {
      if (editingTransitionId === null) return;
      handleUpdateTransition(editingTransitionId, label);
      setTransitionFormOpen(false);
      setEditingTransitionId(null);
    },
    [editingTransitionId, handleUpdateTransition],
  );

  const handleSelectValidationIssue = useCallback(
    (issue: ValidationIssue): void => {
      const stateMatch = getStateById(machine, issue.referenceId);
      if (stateMatch) {
        setSelectedId(stateMatch.id);
        setSelectedType('node');
        setFocusTarget({ id: stateMatch.id, nonce: Date.now() });
        return;
      }

      const transitionMatch = machine.transitions.find(
        (transition) => transition.id === issue.referenceId,
      );
      if (transitionMatch) {
        setSelectedId(transitionMatch.id);
        setSelectedType('edge');
        setFocusTarget({ id: transitionMatch.id, nonce: Date.now() });
        return;
      }

      if (issue.type === 'missing-initial-state' && machine.states.length > 0) {
        const first = machine.states[0];
        setSelectedId(first.id);
        setSelectedType('node');
        setFocusTarget({ id: first.id, nonce: Date.now() });
      }
    },
    [machine],
  );

  const editingState = editingStateId ? getStateById(machine, editingStateId) : undefined;
  const editingTransition = editingTransitionId
    ? machine.transitions.find((transition) => transition.id === editingTransitionId)
    : undefined;
  const editingTransitionSource = editingTransition
    ? getStateById(machine, editingTransition.sourceId)?.label
    : undefined;
  const editingTransitionTarget = editingTransition
    ? getStateById(machine, editingTransition.targetId)?.label
    : undefined;

  return (
    <Shell
      headerProps={{
        machineName: displayMachine.name,
        onRenameMachine: handleRenameMachine,
        stateCount: displayMachine.states.length,
        validationIssueCount: validationIssues.length,
        validationErrorCount,
        onOpenValidation: () => setValidationDrawerOpen((prev) => !prev),
        onOpenExamples: () => setExamplesOpen(true),
        savedMachines: mergedSavedMachines,
        activeMachineId: displayMachine.id,
        onSelectMachine: handleSelectMachine,
        onNewMachine: handleNewMachine,
        onDeleteMachine: handleDeleteMachine,
      }}
      sidebar={
        isMounted ? (
          <div className="flex flex-col gap-3">
            <div
              role="tablist"
              aria-label="Workspace mode"
              className="grid grid-cols-2 gap-1 rounded-[var(--radius-md)] border border-solid border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-1 shadow-[var(--shadow-sm)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={sidebarTab === 'studio'}
                onClick={() => setSidebarTab('studio')}
                className={`min-h-11 rounded-[var(--radius-sm)] px-3 text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)] ${
                  sidebarTab === 'studio'
                    ? 'bg-[var(--color-accent-primary)] text-[var(--background)] shadow-[var(--shadow-sm)]'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface)]'
                }`}
              >
                Studio
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sidebarTab === 'export'}
                onClick={() => setSidebarTab('export')}
                className={`min-h-11 rounded-[var(--radius-sm)] px-3 text-[var(--font-size-body-sm)] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)] ${
                  sidebarTab === 'export'
                    ? 'bg-[var(--color-accent-primary)] text-[var(--background)] shadow-[var(--shadow-sm)]'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface)]'
                }`}
              >
                Code &amp; JSON
              </button>
            </div>

            {sidebarTab === 'studio' ? (
              <>
                <EditorControls
                  machine={machine}
                  selectedId={selectedId}
                  selectedType={selectedType}
                  onAddState={() => handleRequestAddState()}
                  onUpdateState={handleUpdateState}
                  onUpdateTransition={handleUpdateTransition}
                  onEditDetails={handleEditSelectedDetails}
                  onDeleteSelected={handleDeleteSelected}
                  onAutoLayout={handleAutoLayout}
                />
                <SimulatorPanel
                  currentState={simulation.currentState ?? null}
                  availableTransitions={simulation.availableTransitions}
                  targetLabelsById={targetLabelsById}
                  history={simulation.history}
                  canTransition={simulation.canTransition}
                  isAtFinalState={simulation.isAtFinalState}
                  onTriggerTransition={simulation.triggerTransition}
                  onStepNext={simulation.stepNext}
                  onReset={simulation.resetSimulation}
                />
              </>
            ) : (
              <ImportExportPanel machine={machine} onSave={handleImportSave} />
            )}
          </div>
        ) : (
          <div
            role="status"
            aria-label="Loading controls"
            className="flex flex-col gap-4"
          >
            <div className="h-32 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] animate-pulse" />
            <div className="h-44 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] animate-pulse" />
          </div>
        )
      }
      footerPanel={
        isMounted && validationDrawerOpen ? (
          <div className="max-h-64 overflow-y-auto p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[var(--font-size-caption)] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Diagnostics
              </span>
              <button
                type="button"
                onClick={() => setValidationDrawerOpen(false)}
                aria-label="Collapse diagnostics drawer"
                className="min-h-11 px-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--font-size-caption)] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-primary)]"
              >
                Hide
              </button>
            </div>
            <ValidationPanel
              issues={validationIssues}
              onSelectIssue={handleSelectValidationIssue}
            />
          </div>
        ) : null
      }
    >
      {isMounted ? (
        <Canvas
          machine={machine}
          onMachineChange={setMachine}
          currentStateId={simulation.currentStateId}
          lastTransitionId={simulation.lastTransitionId}
          selectedId={selectedId}
          selectedType={selectedType}
          onSelect={handleSelect}
          onRequestAddState={handleRequestAddState}
          onRequestEditState={handleRequestEditState}
          onRequestEditTransition={handleRequestEditTransition}
          onLoadExample={handleLoadExample}
          onAutoLayout={handleAutoLayout}
          issueMap={issueMap}
          focusTarget={focusTarget}
        />
      ) : (
        <div
          role="status"
          aria-label="Loading workspace"
          className="flex flex-1 items-center justify-center bg-[var(--color-background)] p-6"
        >
          <span className="text-[var(--font-size-body-sm)] text-[var(--color-text-muted)]">
            Loading State Lens workspace...
          </span>
        </div>
      )}

      {stateFormOpen && (
        <StateForm
          key={editingStateId ?? `new-${pendingPosition?.x ?? 0}-${pendingPosition?.y ?? 0}`}
          open={stateFormOpen}
          onClose={() => {
            setStateFormOpen(false);
            setEditingStateId(null);
            setPendingPosition(undefined);
          }}
          onSave={handleStateSave}
          initialState={editingState}
          defaultPosition={pendingPosition}
        />
      )}

      {transitionFormOpen && (
        <TransitionForm
          key={editingTransitionId ?? 'transition'}
          open={transitionFormOpen}
          onClose={() => {
            setTransitionFormOpen(false);
            setEditingTransitionId(null);
          }}
          onSave={handleTransitionSave}
          initialTransition={editingTransition}
          sourceLabel={editingTransitionSource}
          targetLabel={editingTransitionTarget}
        />
      )}

      {examplesOpen && (
        <ExamplesModal
          open={examplesOpen}
          onClose={() => setExamplesOpen(false)}
          onSelectExample={handleLoadExample}
        />
      )}
    </Shell>
  );
}
