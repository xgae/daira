import { expect, test } from 'vitest';
import { DigitalKernel, type GateKind } from '../src/index.js';

// Fixed answers derived by hand, checked against the chapter summary on p. 40.
// Inputs ascend in binary order. Only A is present in exercise 1-1.
const cases: [string, GateKind, string, (a: boolean, b: boolean) => boolean][] = [
  ['1-1', 'NOT',  '10',   (a) => !a],
  ['1-2', 'AND',  '0001', (a, b) => a && b],
  ['1-3', 'OR',   '0111', (a, b) => a || b],
  ['1-4', 'XOR',  '0110', (a, b) => a !== b],
  ['1-5', 'NOR',  '1000', (a, b) => !a && !b],
  ['1-6', 'NAND', '1110', (a, b) => !a || !b],
  ['1-7', 'XNOR', '1001', (a, b) => a === b],
];

test.each(cases)('%s %s agrees with every independent row', (_, kind, expected, rule) => {
  const k = new DigitalKernel();
  const pins = [k.primaryInput('A')];
  if (kind !== 'NOT') pins.push(k.primaryInput('B'));
  const output = k.gate(kind, pins);
  expect(expected).toHaveLength(2 ** pins.length);
  for (let row = 0; row < expected.length; row++) {
    const a = row >= expected.length / 2;
    const b = row % 2 === 1;
    k.setInput('A', a ? 1 : 0, row);
    if (pins.length === 2) k.setInput('B', b ? 1 : 0, row);
    k.runUntil(row + 1);
    expect(Number(rule(a, b))).toBe(Number(expected[row]));
    expect(k.settledValue(output)).toBe(Number(expected[row]));
  }
  expect(k.diagnostics).toEqual([]);
});

test('1-7 two different constructions agree on equality and reject plain XOR', () => {
  const k = new DigitalKernel();
  const a = k.primaryInput('A');
  const b = k.primaryInput('B');
  const unequal = k.gate('XOR', [a, b]);
  const inverted = k.gate('NOT', [unequal]);
  const bothLow = k.gate('AND', [k.gate('NOT', [a]), k.gate('NOT', [b])]);
  const equivalent = k.gate('OR', [bothLow, k.gate('AND', [a, b])]);
  const answers = [[0, 0, 1], [0, 1, 0], [1, 0, 0], [1, 1, 1]] as const;
  for (const [row, [x, y, equal]] of answers.entries()) {
    k.setInput(a, x, row);
    k.setInput(b, y, row);
    k.runUntil(row + 1);
    expect(k.settledValue(inverted)).toBe(equal);
    expect(k.settledValue(equivalent)).toBe(equal);
    expect(k.settledValue(unequal)).toBe(x === y ? 0 : 1);
  }
  expect(k.diagnostics).toEqual([]);
});
