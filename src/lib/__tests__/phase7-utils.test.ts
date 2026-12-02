import { describe, expect, test } from '@jest/globals';
import { autoLayoutMachine, findNextNodePosition } from '../auto-layout';
import { EXAMPLE_PRESETS, instantiateExample } from '../examples';
import { exportToMermaid, exportToXState } from '../exporters';
import { MAX_LABEL_LENGTH, createBlankMachine, validateMachineShape } from '../persistence';
import { createState, createTransition, validateMachine } from '../state-machine';

describe('examples presets', () => {
  test('all built-in presets pass validateMachine with zero issues', () => {
    expect(EXAMPLE_PRESETS.length).toBeGreaterThanOrEqual(4);
    for (const preset of EXAMPLE_PRESETS) {
      const issues = validateMachine(preset.machine);
      expect(issues).toEqual([]);
    }
  });

  test('instantiateExample clones preset with fresh id and returns null for unknown id', () => {
    const clone = instantiateExample('traffic-light');
    expect(clone).not.toBeNull();
    expect(clone?.id).not.toBe('preset-traffic-light');
    expect(clone?.states).toHaveLength(3);
    expect(instantiateExample('missing-preset')).toBeNull();
  });
});

describe('autoLayoutMachine & findNextNodePosition', () => {
  test('autoLayoutMachine spaces connected states without overlaps', () => {
    const s1 = createState('s1', 'Start', 0, 0);
    s1.isInitial = true;
    const s2 = createState('s2', 'Middle', 0, 0);
    const s3 = createState('s3', 'End', 0, 0);
    s3.isFinal = true;

    const machine = {
      ...createBlankMachine('m-layout', 'Layout Test'),
      initialStateId: 's1',
      states: [s1, s2, s3],
      transitions: [
        createTransition('t1', 's1', 's2', 'NEXT'),
        createTransition('t2', 's2', 's3', 'DONE'),
      ],
    };

    const laidOut = autoLayoutMachine(machine);
    const [n1, n2, n3] = laidOut.states;
    expect(n1.x).toBeLessThan(n2.x);
    expect(n2.x).toBeLessThan(n3.x);
  });

  test('findNextNodePosition avoids existing node bounding boxes', () => {
    const machine = createBlankMachine('m-pos', 'Pos Test');
    machine.states.push(createState('s1', 'First', 80, 80));

    const nextPos = findNextNodePosition(machine);
    const overlaps =
      Math.abs(nextPos.x - 80) < 240 && Math.abs(nextPos.y - 80) < 90;
    expect(overlaps).toBe(false);
  });
});

describe('exporters', () => {
  test('exportToMermaid outputs stateDiagram-v2 with initial, transitions, and final', () => {
    const machine = instantiateExample('async-request');
    expect(machine).not.toBeNull();
    if (!machine) return;

    const mermaid = exportToMermaid(machine);
    expect(mermaid).toContain('stateDiagram-v2');
    expect(mermaid).toContain('[*] --> idle');
    expect(mermaid).toContain('idle --> loading : FETCH');
    expect(mermaid).toContain('success --> [*]');
  });

  test('exportToXState outputs XState v5 setup().createMachine() snippet', () => {
    const machine = instantiateExample('traffic-light');
    expect(machine).not.toBeNull();
    if (!machine) return;

    const xstate = exportToXState(machine);
    expect(xstate).toContain("import { setup } from 'xstate';");
    expect(xstate).toContain('createMachine({');
    expect(xstate).toContain('initial: "red"');
    expect(xstate).toContain('"TIMER_EXPIRED": { target: "green" }');
  });
});

describe('persistence bounds', () => {
  test('validateMachineShape rejects oversized labels exceeding MAX_LABEL_LENGTH', () => {
    const oversized = 'x'.repeat(MAX_LABEL_LENGTH + 1);
    const invalid = {
      ...createBlankMachine('m1', 'Valid'),
      states: [createState('s1', oversized, 0, 0)],
    };
    expect(validateMachineShape(invalid)).toBe(false);
  });
});
