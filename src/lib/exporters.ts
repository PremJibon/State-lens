import { StateMachine, Transition } from './state-machine';

function sanitizeMermaidId(rawId: string, usedIds: Set<string>): string {
  const normalized = rawId.replace(/[^a-zA-Z0-9_]/g, '_');
  const base = normalized.length === 0 || /^[0-9]/.test(normalized) ? `s_${normalized}` : normalized;

  let candidate = base;
  let suffix = 1;
  while (usedIds.has(candidate)) {
    candidate = `${base}_${suffix}`;
    suffix += 1;
  }
  usedIds.add(candidate);
  return candidate;
}

function sanitizeMermaidText(text: string): string {
  return text.replace(/["\r\n]/g, ' ').trim();
}

function sanitizeComment(text: string): string {
  return text.replace(/[\r\n]/g, ' ').trim();
}

/** Exports a state machine to Mermaid `stateDiagram-v2` syntax. */
export function exportToMermaid(machine: StateMachine): string {
  const lines: string[] = ['stateDiagram-v2'];

  if (machine.name.trim().length > 0) {
    lines.push(`    %% ${sanitizeComment(machine.name)}`);
  }

  if (machine.states.length === 0) {
    lines.push('    %% Empty state machine');
    return lines.join('\n');
  }

  const usedIds = new Set<string>();
  const idMap = new Map<string, string>();
  for (const state of machine.states) {
    idMap.set(state.id, sanitizeMermaidId(state.id, usedIds));
  }

  if (machine.initialStateId !== null) {
    const initialMermaidId = idMap.get(machine.initialStateId);
    if (initialMermaidId !== undefined) {
      lines.push(`    [*] --> ${initialMermaidId}`);
    }
  }

  for (const state of machine.states) {
    const mermaidId = idMap.get(state.id);
    if (mermaidId === undefined) continue;
    const safeLabel = sanitizeMermaidText(state.label) || mermaidId;
    lines.push(`    state "${safeLabel}" as ${mermaidId}`);
  }

  for (const transition of machine.transitions) {
    const sourceId = idMap.get(transition.sourceId);
    const targetId = idMap.get(transition.targetId);
    if (sourceId === undefined || targetId === undefined) continue;

    const safeLabel = sanitizeMermaidText(transition.label);
    if (safeLabel.length > 0) {
      lines.push(`    ${sourceId} --> ${targetId} : ${safeLabel}`);
    } else {
      lines.push(`    ${sourceId} --> ${targetId}`);
    }
  }

  for (const state of machine.states) {
    if (!state.isFinal) continue;
    const mermaidId = idMap.get(state.id);
    if (mermaidId !== undefined) {
      lines.push(`    ${mermaidId} --> [*]`);
    }
  }

  return lines.join('\n');
}

function getTransitionEventName(transition: Transition): string {
  const trimmed = transition.label.trim();
  return trimmed.length > 0 ? trimmed : 'NEXT';
}

/** Exports a state machine as an XState v5 TypeScript `setup({}).createMachine({})` snippet. */
export function exportToXState(machine: StateMachine): string {
  const stateIds = new Set(machine.states.map((state) => state.id));
  const eventNames = Array.from(
    new Set(
      machine.transitions
        .filter((t) => stateIds.has(t.sourceId) && stateIds.has(t.targetId))
        .map(getTransitionEventName)
    )
  );

  const eventUnion =
    eventNames.length > 0
      ? eventNames.map((event) => `{ type: ${JSON.stringify(event)} }`).join(' | ')
      : '{ type: string }';

  const initialId =
    machine.initialStateId !== null && stateIds.has(machine.initialStateId)
      ? machine.initialStateId
      : machine.states[0]?.id ?? null;

  const lines: string[] = [
    "import { setup } from 'xstate';",
    '',
    'export const machine = setup({',
    '  types: {',
    `    events: {} as ${eventUnion},`,
    '  },',
    '}).createMachine({',
    `  id: ${JSON.stringify(machine.id)},`,
  ];

  if (initialId !== null) {
    lines.push(`  initial: ${JSON.stringify(initialId)},`);
  }

  lines.push('  states: {');

  for (const state of machine.states) {
    const outgoing = machine.transitions.filter(
      (t) => t.sourceId === state.id && stateIds.has(t.targetId)
    );

    const grouped = new Map<string, string[]>();
    for (const transition of outgoing) {
      const eventName = getTransitionEventName(transition);
      const existing = grouped.get(eventName) ?? [];
      existing.push(transition.targetId);
      grouped.set(eventName, existing);
    }

    const labelComment =
      state.label.trim().length > 0 && state.label !== state.id
        ? ` // ${sanitizeComment(state.label)}`
        : '';

    if (!state.isFinal && grouped.size === 0) {
      lines.push(`    ${JSON.stringify(state.id)}: {},${labelComment}`);
      continue;
    }

    lines.push(`    ${JSON.stringify(state.id)}: {${labelComment}`);
    if (state.isFinal) {
      lines.push("      type: 'final',");
    }
    if (grouped.size > 0) {
      lines.push('      on: {');
      for (const [eventName, targets] of grouped.entries()) {
        if (targets.length === 1) {
          lines.push(`        ${JSON.stringify(eventName)}: { target: ${JSON.stringify(targets[0])} },`);
        } else {
          const targetList = targets
            .map((targetId) => `{ target: ${JSON.stringify(targetId)} }`)
            .join(', ');
          lines.push(`        ${JSON.stringify(eventName)}: [${targetList}],`);
        }
      }
      lines.push('      },');
    }
    lines.push('    },');
  }

  lines.push('  },');
  lines.push('});');

  return lines.join('\n');
}
