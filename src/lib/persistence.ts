import { createMachine, State, StateMachine, Transition } from './state-machine';

const STORAGE_KEY_PREFIX = 'state-lens:';
const MACHINES_INDEX_KEY = 'state-lens:index';

export const MAX_ID_LENGTH = 128;
export const MAX_LABEL_LENGTH = 256;

export interface StoredMachineMeta {
  id: string;
  name: string;
  updatedAt: number;
}

function keyFor(id: string): string {
  return `${STORAGE_KEY_PREFIX}${id}`;
}

function logStorageError(operation: string, error: unknown): void {
  if (process.env.NODE_ENV === 'production' || typeof console === 'undefined') return;
  console.error(`[state-lens:storage] ${operation} failed:`, error);
}

function isBoundedString(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.length <= maxLength;
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

function isState(value: unknown): value is State {
  return (
    typeof value === 'object' &&
    value !== null &&
    isBoundedString((value as State).id, MAX_ID_LENGTH) &&
    isBoundedString((value as State).label, MAX_LABEL_LENGTH) &&
    isNumber((value as State).x) &&
    isNumber((value as State).y) &&
    isBoolean((value as State).isInitial) &&
    isBoolean((value as State).isFinal)
  );
}

function isTransition(value: unknown): value is Transition {
  return (
    typeof value === 'object' &&
    value !== null &&
    isBoundedString((value as Transition).id, MAX_ID_LENGTH) &&
    isBoundedString((value as Transition).sourceId, MAX_ID_LENGTH) &&
    isBoundedString((value as Transition).targetId, MAX_ID_LENGTH) &&
    isBoundedString((value as Transition).label, MAX_LABEL_LENGTH)
  );
}

/** Validates an unknown value against the bounded StateMachine schema. */
export function validateMachineShape(machine: unknown): machine is StateMachine {
  if (typeof machine !== 'object' || machine === null) return false;
  const m = machine as StateMachine;
  return (
    isBoundedString(m.id, MAX_ID_LENGTH) &&
    isBoundedString(m.name, MAX_LABEL_LENGTH) &&
    Array.isArray(m.states) &&
    m.states.every(isState) &&
    Array.isArray(m.transitions) &&
    m.transitions.every(isTransition) &&
    (m.initialStateId === null || isBoundedString(m.initialStateId, MAX_ID_LENGTH)) &&
    isNumber(m.createdAt) &&
    isNumber(m.updatedAt)
  );
}

function isValidIndex(value: unknown): value is StoredMachineMeta[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      isBoundedString((item as StoredMachineMeta).id, MAX_ID_LENGTH) &&
      isBoundedString((item as StoredMachineMeta).name, MAX_LABEL_LENGTH) &&
      isNumber((item as StoredMachineMeta).updatedAt)
  );
}

function readIndex(): StoredMachineMeta[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(MACHINES_INDEX_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    if (!isValidIndex(parsed)) return [];
    return parsed;
  } catch (error) {
    logStorageError('readIndex', error);
    return [];
  }
}

function writeIndex(metas: StoredMachineMeta[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MACHINES_INDEX_KEY, JSON.stringify(metas));
  } catch (error) {
    logStorageError('writeIndex', error);
  }
}

/** Creates a new empty state machine ready for editing and persistence. */
export function createBlankMachine(id: string, name = 'Untitled Machine'): StateMachine {
  return createMachine(id, name);
}

/** Persists a state machine and updates its metadata entry in localStorage. */
export function save(machine: StateMachine): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(machine);
    window.localStorage.setItem(keyFor(machine.id), serialized);

    const metas = readIndex();
    const existingIndex = metas.findIndex((meta) => meta.id === machine.id);
    const meta: StoredMachineMeta = {
      id: machine.id,
      name: machine.name,
      updatedAt: machine.updatedAt,
    };
    if (existingIndex >= 0) {
      metas[existingIndex] = meta;
    } else {
      metas.push(meta);
    }
    writeIndex(metas);
  } catch (error) {
    logStorageError('save', error);
  }
}

/** Loads and validates a stored state machine by ID from localStorage. */
export function load(id: string): StateMachine | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(keyFor(id));
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    if (!validateMachineShape(parsed)) return null;
    return parsed;
  } catch (error) {
    logStorageError('load', error);
    return null;
  }
}

/** Lists stored machine metadata sorted by most recently updated first. */
export function list(): StoredMachineMeta[] {
  return [...readIndex()].sort((a, b) => b.updatedAt - a.updatedAt);
}

/** Removes a stored state machine and its index entry from localStorage. */
export function remove(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(keyFor(id));
    const metas = readIndex().filter((meta) => meta.id !== id);
    writeIndex(metas);
  } catch (error) {
    logStorageError('remove', error);
  }
}

/** Clears all State Lens entries from localStorage. */
export function clear(): void {
  if (typeof window === 'undefined') return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key !== null && key.startsWith(STORAGE_KEY_PREFIX)) {
        keys.push(key);
      }
    }
    for (const key of keys) {
      window.localStorage.removeItem(key);
    }
    window.localStorage.removeItem(MACHINES_INDEX_KEY);
  } catch (error) {
    logStorageError('clear', error);
  }
}
