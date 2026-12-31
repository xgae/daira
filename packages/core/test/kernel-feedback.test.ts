import { expect, test } from 'vitest';
import { DigitalKernel } from '../src/kernel.js';

test('tied NAND inputs act like one inverter without multiplying queued events', () => {
  const k = new DigitalKernel({ deltaCap: 2, eventBudget: 80 });
  k.gate('NAND', ['A', 'A'], 'A');
  k.seed('A', 1);
  k.run();
  expect(k.oscillatingNets()).toEqual(['A']);
  expect(k.settledValue('A')).toBe('X');
});

test.each([false, true])('a forced loop settles with feedback registered first = %s', (first) => {
  const k = new DigitalKernel({ deltaCap: 2 });
  k.primaryInput('A');
  const feedback = () => k.gate('AND', ['N', 'Q'], 'Q');
  if (first) feedback();
  k.gate('NOT', ['A'], 'N');
  if (!first) feedback();
  k.setInput('A', 1, 0);
  k.run();
  // NOT(1) = 0 and AND(0, anything) = 0, even for an unknown initial Q.
  expect([k.settledValue('N'), k.settledValue('Q')]).toEqual([0, 0]);
  expect(k.diagnostics).toEqual([]);
});

test('the default depth cap allows a late controlling input into a two-gate loop', () => {
  const k = new DigitalKernel();
  k.primaryInput('N0');
  k.gate('NOT', ['Q'], 'R');
  k.gate('AND', ['N999', 'R'], 'Q');
  for (let i = 999; i > 0; i--) k.gate('NOT', [`N${i - 1}`], `N${i}`);
  k.setInput('N0', 1, 0);
  k.run();
  // 999 inversions of 1 give 0. This forces Q to 0 and R to 1.
  expect(['N999', 'Q', 'R'].map((n) => k.settledValue(n))).toEqual([0, 0, 1]);
  expect(k.oscillatingNets()).toEqual([]);
  expect(k.diagnostics).toEqual([]);
});

for (const seed of [0, 1] as const) {
  test.each([1, 2, 3, 1000])(`a stopped oscillator updates both inverters (seed ${seed}, cap %i)`, (deltaCap) => {
    const k = new DigitalKernel({ deltaCap });
    k.primaryInput('EN');
    k.gate('NAND', ['EN', 'Q'], 'Q');
    k.seed('Q', seed);
    k.gate('NOT', ['Q'], 'N');
    k.gate('NOT', ['N'], 'Y');
    const values = () => ['Q', 'N', 'Y'].map((n) => k.settledValue(n));
    k.setInput('EN', 1, 0);
    k.setInput('EN', 0, 1);
    k.runUntil(1);
    // NAND(1, Q) inverts either binary seed indefinitely.
    expect(values()).toEqual(['X', 'X', 'X']);
    expect(k.oscillatingNets()).toEqual(['Q']);
    expect(k.diagnostics.map((d) => d.code)).toEqual(['W_OSCILLATION']);
    k.runUntil(2);
    // NAND(0, anything) = 1. The two inverters must see the restored value.
    expect(values()).toEqual([1, 0, 1]);
    expect(k.oscillating).toBe(false);
    expect(k.diagnostics).toEqual([]);
  });
}

// An initially high path can let the loop freeze before the stop arrives.
// Two identical pulses on the path are external activity, not sustained feedback.
test.each(['11111111', '11001100'])('a delayed enable settles after initial bits %s', (bits) => {
  const k = new DigitalKernel({ deltaCap: 2 });
  k.primaryInput('A');
  k.gate('NAND', ['E8', 'Q'], 'Q');
  k.seed('Q', 0);
  k.gate('NOT', ['Q'], 'Y');
  for (let i = 8; i > 0; i--) {
    k.gate('AND', [i === 1 ? 'A' : `E${i - 1}`, 'B'], `E${i}`);
    k.seed(`E${i}`, bits[i - 1] === '1' ? 1 : 0);
  }
  k.primaryInput('B');
  k.setInput('A', 0, 0);
  k.setInput('B', 1, 0);
  k.run();
  // The 0 propagates one stage per delta until E8 = 0.
  expect(['E8', 'Q', 'Y'].map((n) => k.settledValue(n))).toEqual([0, 1, 0]);
  expect(k.diagnostics).toEqual([]);
});

test('freezing an odd ring clears a downstream oscillator that now settles at X', () => {
  const k = new DigitalKernel();
  k.gate('NOR', ['A0', 'B'], 'B');
  k.seed('B', 0);
  for (let i = 4; i >= 0; i--) {
    k.gate('NOT', [`A${(i + 4) % 5}`], `A${i}`);
    k.seed(`A${i}`, i % 2 ? 1 : 0);
  }
  k.run();
  // Five inversions cannot settle at a binary value. Once A0 = X,
  // B follows NOR(X, 1) = 0, NOR(X, 0) = X, then NOR(X, X) = X.
  expect(k.settledValue('B')).toBe('X');
  expect(k.oscillatingNets()).toEqual(['A0', 'A1', 'A2', 'A3', 'A4']);
  expect(k.diagnostics).toHaveLength(1);
});

test('a controlling input can hold part of a feedback network steady', () => {
  const k = new DigitalKernel();
  k.primaryInput('C');
  k.gate('AND', ['C', 'B'], 'A');
  k.gate('NOR', ['A', 'B'], 'B');
  k.seed('B', 0);
  k.gate('NOT', ['A'], 'Y');
  k.setInput('C', 0, 0);
  k.run();
  // A = 0 blocks the return path. Only B = NOR(0, B) inverts itself.
  expect(['A', 'B', 'Y'].map((n) => k.settledValue(n))).toEqual([0, 'X', 1]);
  expect(k.oscillatingNets()).toEqual(['B']);
});
