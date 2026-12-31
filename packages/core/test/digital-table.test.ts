import { expect, test } from 'vitest';
import { digitalTable, evaluateDigital, type DigitalCircuit, type DigitalPart, type GateKind } from '../src/index.js';

const sw = (id: string, value: 0 | 1 = 1): DigitalPart => ({ id, kind: 'SWITCH', value });
const led = (id: string): DigitalPart => ({ id, kind: 'LED' });
const wire = (source: string, target: string, pin: 'A' | 'B' = 'A') =>
  ({ from: { componentId: source, pin: 'Y' as const }, to: { componentId: target, pin } });

function single(kind: GateKind): DigitalCircuit {
  return {
    parts: [sw('a'), ...(kind === 'NOT' ? [] : [sw('b', 0)]), { kind, id: 'g' }, led('lamp')],
    wires: [wire('a', 'g'), ...(kind === 'NOT' ? [] : [wire('b', 'g', 'B')]), wire('g', 'lamp')],
  };
}

const answers = {
  NOT: '10', AND: '0001', OR: '0111', XOR: '0110', NOR: '1000', NAND: '1110', XNOR: '1001',
} as const;

for (const kind of Object.keys(answers) as GateKind[]) {
  test(kind + ' measured in binary order', () => {
    const table = digitalTable(single(kind), { expected: [...answers[kind]] });
    expect(table.rows.map(row => row.outputs).join('')).toBe(answers[kind]);
    expect(table.mismatches).toEqual([]);
  });
}

test('sum and carry are independent measurements, with named output order', () => {
  const xor = single('XOR');
  const circuit: DigitalCircuit = {
    parts: [...xor.parts, { id: 'and', kind: 'AND' }, led('carry')],
    wires: [...xor.wires, wire('a', 'and'), wire('b', 'and', 'B'), wire('and', 'carry')],
  };
  const table = digitalTable(circuit, { outputs: ['carry', 'lamp'], expected: ['00', '01', '01', '11'] });
  expect(table.inputs).toEqual(['a', 'b']);
  expect(table.outputs).toEqual(['carry', 'lamp']);
  expect(table.rows.map(r => r.outputs)).toEqual(['00', '01', '01', '10']);
  expect(table.mismatches).toEqual([{ inputs: '11', outputs: '10', expected: '11' }]);
  expect(table.activeRow).toBe(2);
});

test('selector S ? A : B supports reordered and fixed switches without changing the drawing', () => {
  const circuit: DigitalCircuit = {
    parts: [sw('A'), sw('B', 0), sw('S'), led('Y'), { kind: 'NOT', id: 'n' },
      { kind: 'AND', id: 'p' }, { kind: 'AND', id: 'q' }, { kind: 'OR', id: 'r' }],
    wires: [wire('S', 'n'), wire('S', 'p'), wire('A', 'p', 'B'), wire('n', 'q'), wire('B', 'q', 'B'),
      wire('p', 'r'), wire('q', 'r', 'B'), wire('r', 'Y')],
  };
  const before = JSON.stringify(circuit);
  const table = digitalTable(circuit, { inputs: ['S', 'A', 'B'] });
  expect(table.rows.map(row => row.outputs).join('')).toBe('01010011');
  expect(table.activeRow).toBe(6);
  expect(table.mismatches).toBeUndefined();
  expect(digitalTable(circuit, { inputs: ['S'] }).rows).toEqual([
    { inputs: '0', outputs: '0' }, { inputs: '1', outputs: '1' },
  ]);
  expect(JSON.stringify(circuit)).toBe(before);
  expect(evaluateDigital(circuit).read({ componentId: 'Y', pin: 'A' })).toBe(1);
});

test('a wire edit invalidates a previously correct AND', () => {
  const c = single('AND');
  const edited = { parts: c.parts, wires: [...c.wires.slice(0, 2), wire('a', 'lamp')] };
  expect(digitalTable(edited, { expected: [...answers.AND] }).mismatches)
    .toEqual([{ inputs: '10', outputs: '1', expected: '0' }]);
});

test('reject invalid columns and answer keys instead of declaring a match', () => {
  for (const options of [{ inputs: [] }, { outputs: [] }, { inputs: ['a', 'a'] }, { inputs: ['lamp'] },
    { outputs: ['a'] }, { expected: ['0'] }, { expected: ['0', '1', 'X', '1'] },
    { expected: ['00', '01', '01', '10'] }]) {
    expect(() => digitalTable(single('AND'), options)).toThrowError(expect.objectContaining({ code: 'E_BAD_VALUE' }));
  }
});

test('reject undriven inputs, tied drivers and even stable feedback', () => {
  const { parts, wires } = single('AND');
  for (const invalid of [wires.slice(1), [...wires, wire('a', 'g', 'B')], [wire('g', 'g'), ...wires.slice(1)]]) {
    expect(() => digitalTable({ parts, wires: invalid })).toThrowError(expect.objectContaining({ code: 'E_BAD_VALUE' }));
  }
});

test('eight varied inputs are allowed, nine stop before the sweep', () => {
  const switches = Array.from({ length: 8 }, (_, i) => sw(String(i)));
  const c = { parts: [...switches, led('out')], wires: [wire('7', 'out')] };
  expect(digitalTable(c).rows).toHaveLength(256);
  expect(() => digitalTable({ ...c, parts: [...c.parts, sw('ninth')] }))
    .toThrowError(expect.objectContaining({ code: 'E_SIM_LIMIT' }));
});

test('64 rewired XOR chains agree with parity on every input, seed 1801', () => {
  let seed = 1801;
  const next = () => String((seed = seed * 16807 % 2147483647) % 3);
  for (let trial = 0; trial < 64; trial++) {
    const taps = [next(), next(), next(), next()];
    const parts: DigitalPart[] = [sw('0'), sw('1'), sw('2'), led('out')];
    const wires = [wire('g3', 'out')];
    for (let i = 1; i <= 3; i++) {
      parts.push({ kind: 'XOR', id: 'g' + i });
      wires.push(wire(i === 1 ? taps[0]! : 'g' + (i - 1), 'g' + i), wire(taps[i]!, 'g' + i, 'B'));
    }
    const table = digitalTable({ parts, wires });
    for (const row of table.rows) {
      const ones = taps.filter(t => row.inputs[Number(t)] === '1').length;
      expect(row.outputs).toBe(String(ones % 2));
    }
  }
});
