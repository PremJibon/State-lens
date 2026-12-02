import { useCallback, useEffect, useRef, useState } from 'react';
import type { StateMachine } from '@/lib/state-machine';

export interface UseUndoRedoOptions {
  machine: StateMachine;
  onChange: (machine: StateMachine) => void;
  maxHistory?: number;
}

export interface UseUndoRedoReturn {
  current: StateMachine;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  clearHistory: () => void;
}

function isEqualMachine(a: StateMachine, b: StateMachine): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function useUndoRedo({
  machine,
  onChange,
  maxHistory = 50,
}: UseUndoRedoOptions): UseUndoRedoReturn {
  const [state, setState] = useState<{ history: StateMachine[]; index: number }>({
    history: [machine],
    index: 0,
  });
  const { history, index } = state;
  const current = history[index];
  const canUndo = index > 0;
  const canRedo = index < history.length - 1;
  const ignoringRef = useRef(false);

  useEffect(() => {
    if (ignoringRef.current) return;
    setState((s) => {
      const truncated = s.history.slice(0, s.index + 1);
      const last = truncated[truncated.length - 1];
      if (last.id === machine.id && isEqualMachine(last, machine)) {
        return s;
      }
      if (last.id !== machine.id) {
        return { history: [machine], index: 0 };
      }
      const next = [...truncated, machine];
      if (next.length > maxHistory) {
        next.shift();
      }
      return { history: next, index: next.length - 1 };
    });
  }, [machine, maxHistory]);

  useEffect(() => {
    ignoringRef.current = false;
  });

  const undo = useCallback(() => {
    if (!canUndo) return;
    const previous = history[index - 1];
    ignoringRef.current = true;
    setState((s) => ({ ...s, index: s.index - 1 }));
    onChange(previous);
  }, [canUndo, history, index, onChange]);

  const redo = useCallback(() => {
    if (!canRedo) return;
    const nextState = history[index + 1];
    ignoringRef.current = true;
    setState((s) => ({ ...s, index: s.index + 1 }));
    onChange(nextState);
  }, [canRedo, history, index, onChange]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target.isContentEditable
      ) {
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
      }
      if ((event.ctrlKey || event.metaKey) && event.key === 'y') {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const clearHistory = useCallback(() => {
    setState({ history: [machine], index: 0 });
  }, [machine]);

  return { current, canUndo, canRedo, undo, redo, clearHistory };
}
