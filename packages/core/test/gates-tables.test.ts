/**
 * Complete known-answer gate truth tables for 2-, 3-, and 4-input forms.
 *
 * Every expected table below is hand-written from Boolean theory (little-endian
 * row order: first input changes fastest), never derived from the implementation.
 * All gate values are observed through the real event-driven kernel.
 */
import { describe, expect, test } from 'vitest';
import { DigitalKernel, type GateKind } from '../src/kernel.js';
import type { Val } from '../src/values.js';

type Bit = 0 | 1;

/** All 2^n combinations of n bits, 000.. first, 111.. last (little-endian). */
function combos(n: number): Bit[][] {
  const out: Bit[][] = [];
  for (let i = 0; i < 2 ** n; i += 1) {
    const row: Bit[] = [];
    for (let b = 0; b < n; b += 1) row.push(((i >> b) & 1) as Bit);
    out.push(row);
  }
  return out;
}

const bits = (n: number) => Array.from({ length: n }, (_, i) => `I${i}`);

/** Drive one gate through the kernel for every input combination. */
function observedOutputs(kind: GateKind, inputs: string[]): Val[] {
  const k = new DigitalKernel();
  for (const name of inputs) k.primaryInput(name);
  const out = k.gate(kind, inputs);
  const seen: Val[] = [];
  combos(inputs.length).forEach((row, t) => {
    row.forEach((value, i) => k.setInput(inputs[i]!, value, t));
    k.runUntil(t + 1);
    seen.push(k.settledValue(out));
  });
  return seen;
}

const AND_2X: Bit[] = [0, 0, 0, 1];
const OR_2X: Bit[] = [0, 1, 1, 1];
const NOR_4X: Bit[] = [
  1, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
];
const NAND_4X: Bit[] = [
  1, 1, 1, 1, 1, 1, 1, 1,
  1, 1, 1, 1, 1, 1, 1, 0,
];
const XNOR_4X: Bit[] = [
  1, 0, 0, 1, 0, 1, 1, 0,
  0, 1, 1, 0, 1, 0, 0, 1,
];

// Hand-written XNOR tables (1 on even parity of ones) used by the XOR+NOT check.
const XNOR_HAND: Record<2 | 3 | 4, Bit[]> = {
  2: [1, 0, 0, 1],
  3: [1, 0, 0, 1, 0, 1, 1, 0],
  4: XNOR_4X,
};

describe('gates: previously missing hand-written tables', () => {
  test('AND, 2 inputs', () => {
    expect(observedOutputs('AND', bits(2))).toEqual(AND_2X as Val[]);
  });

  test('OR, 2 inputs', () => {
    expect(observedOutputs('OR', bits(2))).toEqual(OR_2X as Val[]);
  });

  test('NOR, 4 inputs', () => {
    expect(observedOutputs('NOR', bits(4))).toEqual(NOR_4X as Val[]);
  });

  test('NAND, 4 inputs', () => {
    expect(observedOutputs('NAND', bits(4))).toEqual(NAND_4X as Val[]);
  });

  test('XNOR, 4 inputs', () => {
    expect(observedOutputs('XNOR', bits(4))).toEqual(XNOR_4X as Val[]);
  });
});

describe('gates: XNOR built from XOR plus NOT matches XNOR and hand tables', () => {
  for (const width of [2, 3, 4] as const) {
    test(`width ${width}: NOT(XOR) equals XNOR and hand table`, () => {
      const inputs = bits(width);
      const xnor = observedOutputs('XNOR', inputs);

      const k = new DigitalKernel();
      for (const name of inputs) k.primaryInput(name);
      const xorOut = k.gate('XOR', inputs);
      const notXor = k.gate('NOT', [xorOut]);
      const viaGates: Val[] = [];
      combos(width).forEach((row, t) => {
        row.forEach((value, i) => k.setInput(inputs[i]!, value, t));
        k.runUntil(t + 1);
        viaGates.push(k.settledValue(notXor));
      });

      expect(xnor).toEqual(XNOR_HAND[width] as Val[]);
      expect(viaGates).toEqual(xnor);
    });
  }
});
