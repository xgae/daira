import { expect, test } from 'vitest';
import { DigitalKernel } from '../src/index.js';

test('64 independent feedback loops isolate faults and recover in two groups', () => {
  const k = new DigitalKernel();
  const zero = k.primaryInput('zero');
  const a = k.primaryInput('A');
  const b = k.primaryInput('B');
  const healthy = k.gate('AND', [a, b]);
  k.setInput(zero, 0, 0);
  k.setInput(b, 1, 0);
  const loops = Array.from({ length: 64 }, (_, i) => {
    const enable = k.primaryInput(`enable-${i}`);
    const q = k.gate('NAND', [enable, `Q${i}`], `Q${i}`);
    k.seed(q, i % 2 === 0 ? 0 : 1);
    const inverted = k.gate('NOT', [q]);
    const masked = k.gate('AND', [q, zero]);
    k.setInput(enable, 1, 0);
    // Split consecutive pairs to ensure both groups contain both seed values.
    const stop = i % 4 < 2 ? 1 : 2;
    k.setInput(enable, 0, stop);
    return { q, inverted, masked, stop };
  });

  for (const time of [0, 1, 2]) {
    k.setInput(a, time === 1 ? 0 : 1, time);
    k.runUntil(time + 1);
    // NAND(1,Q) inverts Q indefinitely. NAND(0,Q) forces 1.
    const active = loops.filter(({ stop }) => time < stop).map(({ q }) => q);
    expect(new Set(k.oscillatingNets())).toEqual(new Set(active));
    expect(k.oscillating).toBe(time < 2);
    expect(k.diagnostics).toHaveLength(active.length);
    expect(k.diagnostics.map((d) => [d.code, d.nets])).toEqual(
      expect.arrayContaining(active.map((q) => ['W_OSCILLATION', [q]])),
    );
    expect(k.settledValue(healthy)).toBe(time === 1 ? 0 : 1);
    for (const { q, stop, inverted, masked } of loops) {
      expect(k.settledValue(q)).toBe(time < stop ? 'X' : 1);
      expect(k.settledValue(inverted)).toBe(time < stop ? 'X' : 0);
      expect(k.settledValue(masked)).toBe(0);
    }
  }
});

test('a classroom switch can drive 200 gates without a false loop warning', () => {
  const k = new DigitalKernel();
  const a = k.primaryInput('A');
  const indicators = Array.from({ length: 200 }, () => k.gate('NOT', [a]));
  for (const [time, input, expected] of [[0, 0, 1], [1, 1, 0], [2, 0, 1]] as const) {
    k.setInput(a, input, time);
    k.runUntil(time + 1);
    for (const y of indicators) expect(k.settledValue(y)).toBe(expected);
    expect(k.diagnostics).toEqual([]);
    expect(k.oscillating).toBe(false);
  }
});
