/**
 * Known-answer tests for kernel run-state fixes:
 * A. event budget is per run()/runUntil() call, not kernel lifetime;
 * B. diagnostics reflect only currently frozen loops;
 * C. unfreezing a loop re-evaluates every net in it.
 */
import { describe, expect, test } from 'vitest';
import { DairaError } from '../src/errors.js';
import { DigitalKernel } from '../src/kernel.js';

function codeOf(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (error) {
    return error instanceof DairaError ? error.code : 'NOT_A_DAIRA_ERROR';
  }
  return undefined;
}

describe('run-state: event budget is per run call', () => {
  test('600,000 input toggles on one NOT gate succeed with the default budget', () => {
    const k = new DigitalKernel();
    const a = k.primaryInput('A');
    const y = k.gate('NOT', [a]);
    const runs = 3;
    const togglesPerRun = 200_000;
    let time = 0;
    let toggles = 0;

    for (let r = 0; r < runs; r += 1) {
      for (let i = 0; i < togglesPerRun; i += 1) {
        const value = toggles % 2 === 0 ? 0 : 1;
        k.setInput(a, value, time);
        time += 1;
        toggles += 1;
      }
      k.runUntil(time);
    }

    expect(toggles).toBe(600_000);
    // Toggle 599,999 is odd, so A=1 and NOT(A)=0.
    expect(k.settledValue(a)).toBe(1);
    expect(k.settledValue(y)).toBe(0);
  });

  test('a single runaway run with a tiny eventBudget still throws E_SIM_LIMIT', () => {
    const k = new DigitalKernel({ eventBudget: 5 });
    const a = k.primaryInput('A');
    for (let i = 0; i < 10; i += 1) k.gate('NOT', [a]);
    k.setInput(a, 0, 0);
    expect(codeOf(() => k.run())).toBe('E_SIM_LIMIT');
  });
});

describe('run-state: diagnostics show only current frozen loops', () => {
  function runEnableRing(cycles: number, endOn: boolean): DigitalKernel {
    const k = new DigitalKernel({ deltaCap: 4 });
    const en = k.primaryInput('EN');
    k.gate('NAND', [en, 'Q'], 'Q');
    k.seed('Q', 0);
    let time = 0;

    for (let cycle = 0; cycle < cycles; cycle += 1) {
      k.setInput(en, 1, time);
      k.runUntil(time + 1);
      time += 1;
      if (endOn && cycle === cycles - 1) break;
      k.setInput(en, 0, time);
      k.runUntil(time + 1);
      time += 1;
    }
    return k;
  }

  test('50 on/off cycles ending off leave no diagnostics', () => {
    const k = runEnableRing(50, false);
    expect(k.oscillating).toBe(false);
    expect(k.oscillatingNets()).toEqual([]);
    expect(k.diagnostics).toHaveLength(0);
    // EN=0 forces NAND(0, Q) = 1.
    expect(k.settledValue('Q')).toBe(1);
  });

  test('50 on/off cycles ending on leave exactly one W_OSCILLATION', () => {
    const k = runEnableRing(50, true);
    expect(k.oscillating).toBe(true);
    expect(k.oscillatingNets()).toEqual(['Q']);
    expect(k.settledValue('Q')).toBe('X');
    expect(k.diagnostics.map((d) => d.code)).toEqual(['W_OSCILLATION']);
  });
});

describe('run-state: unfreezing re-evaluates loop nets', () => {
  test('G=OR(EN,B), Q=NAND(G,Q), B=1: EN 1 then 0 gives Q=X and oscillating=true', () => {
    const k = new DigitalKernel({ deltaCap: 4 });
    const en = k.primaryInput('EN');
    const b = k.primaryInput('B');
    const g = k.gate('OR', [en, b], 'G');
    const q = k.gate('NAND', [g, 'Q'], 'Q');
    k.seed('Q', 0);
    k.setInput(b, 1, 0);
    k.setInput(en, 1, 0);
    k.runUntil(1);
    expect(k.settledValue(g)).toBe(1);
    expect(k.settledValue(q)).toBe('X');
    expect(k.oscillating).toBe(true);

    k.setInput(en, 0, 1);
    k.runUntil(2);
    // B=1 keeps G=1, so Q = NAND(1, Q) must re-oscillate after unfreezing.
    expect(k.settledValue(g)).toBe(1);
    expect(k.settledValue(q)).toBe('X');
    expect(k.oscillating).toBe(true);
  });
});
