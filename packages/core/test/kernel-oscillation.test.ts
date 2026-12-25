/**
 * Known-answer tests for loop-aware oscillation detection and the global
 * event budget.
 *
 * Feedback loops are seeded to a known 0/1 so they genuinely toggle; from X
 * every R0 loop would settle (X is a fixed point). Expected frozen loop sets
 * are written by hand from the circuit topology.
 */
import { describe, expect, test } from 'vitest';
import { DairaError } from '../src/errors.js';
import { DEFAULT_EVENT_BUDGET, DigitalKernel } from '../src/kernel.js';

function codeOf(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (error) {
    return error instanceof DairaError ? error.code : 'NOT_A_DAIRA_ERROR';
  }
  return undefined;
}

describe('oscillation: delta cap is loop-aware', () => {
  test('a deep acyclic chain settles past a small deltaCap with no oscillation', () => {
    // Register downstream-first so input changes propagate one gate per delta.
    const k = new DigitalKernel({ deltaCap: 3 });
    k.primaryInput('A');
    const stages = 6;
    for (let i = stages; i >= 1; i -= 1) {
      const input = i === 1 ? 'A' : `N${i - 1}`;
      k.gate('NOT', [input], `N${i}`);
    }
    k.setInput('A', 1, 0);
    k.run();
    // Six inversions of 1: 0,1,0,1,0,1.
    expect(k.settledValue('N6')).toBe(1);
    expect(k.oscillating).toBe(false);
    expect(k.oscillatingNets()).toEqual([]);
    expect(k.diagnostics).toHaveLength(0);
  });

  test('a seeded self-inverting loop with a small cap freezes only the loop net at X', () => {
    const k = new DigitalKernel({ deltaCap: 3 });
    k.primaryInput('P');
    k.gate('NOT', ['L1'], 'L1');
    k.seed('L1', 0);
    const side = k.gate('NOT', ['P']);
    k.setInput('P', 1, 0);
    k.run();
    expect(k.oscillating).toBe(true);
    expect(k.oscillatingNets()).toEqual(['L1']);
    expect(k.settledValue('L1')).toBe('X');
    expect(k.settledValue(side)).toBe(0);
    expect(k.diagnostics.map((d) => d.code)).toContain('W_OSCILLATION');
  });

  test('a seeded 3-inverter ring freezes all three loop nets at X', () => {
    const k = new DigitalKernel({ deltaCap: 4 });
    k.gate('NOT', ['L3'], 'L1');
    k.gate('NOT', ['L1'], 'L2');
    k.gate('NOT', ['L2'], 'L3');
    k.seed('L1', 0);
    k.seed('L2', 0);
    k.seed('L3', 0);
    k.run();
    expect(k.oscillating).toBe(true);
    expect(new Set(k.oscillatingNets())).toEqual(new Set(['L1', 'L2', 'L3']));
    for (const net of ['L1', 'L2', 'L3']) {
      expect(k.settledValue(net)).toBe('X');
    }
  });

  test('downstream controlling values resolve normally when a loop is frozen at X', () => {
    const k = new DigitalKernel({ deltaCap: 3 });
    k.gate('NOT', ['L1'], 'L1');
    k.seed('L1', 0);
    k.primaryInput('C');
    k.primaryInput('D');
    const andOut = k.gate('AND', ['L1', 'C']);
    const orOut = k.gate('OR', ['L1', 'D']);
    k.setInput('C', 0, 0);
    k.setInput('D', 1, 0);
    k.run();
    expect(k.oscillating).toBe(true);
    expect(k.settledValue('L1')).toBe('X');
    expect(k.settledValue(andOut)).toBe(0); // AND(X, 0) = 0
    expect(k.settledValue(orOut)).toBe(1); // OR(X, 1) = 1
  });
});

describe('oscillation: unfreeze on primary input change', () => {
  test('Q = NAND(EN, Q) unfreezes when EN changes from 1 to 0', () => {
    const k = new DigitalKernel({ deltaCap: 4 });
    const en = k.primaryInput('EN');
    const q = k.gate('NAND', [en, 'Q'], 'Q');
    k.seed('Q', 0);
    k.setInput(en, 1, 0);
    k.run();
    expect(k.diagnostics.map((d) => d.code)).toContain('W_OSCILLATION');
    expect(k.settledValue(q)).toBe('X');
    expect(k.oscillating).toBe(true);

    k.setInput(en, 0, 1);
    k.runUntil(2);
    expect(k.settledValue(q)).toBe(1); // NAND(0, X) = 1 and NAND(0, 1) = 1
    expect(k.oscillating).toBe(false);
    expect(k.oscillatingNets()).toEqual([]);
  });

  test('changing an unrelated primary input leaves a frozen loop frozen', () => {
    const k = new DigitalKernel({ deltaCap: 4 });
    k.primaryInput('P');
    k.gate('NOT', ['L1'], 'L1');
    k.seed('L1', 0);
    const side = k.gate('NOT', ['P']);
    k.setInput('P', 1, 0);
    k.run();
    expect(k.oscillating).toBe(true);
    expect(k.oscillatingNets()).toEqual(['L1']);
    expect(k.settledValue(side)).toBe(0);

    k.setInput('P', 0, 1);
    k.runUntil(2);
    expect(k.settledValue(side)).toBe(1);
    expect(k.settledValue('L1')).toBe('X');
    expect(k.oscillating).toBe(true);
    expect(k.oscillatingNets()).toEqual(['L1']);
  });
});

describe('oscillation: global event budget', () => {
  test('DEFAULT_EVENT_BUDGET is 1,000,000', () => {
    expect(DEFAULT_EVENT_BUDGET).toBe(1_000_000);
  });

  test('exceeding a small event budget throws E_SIM_LIMIT', () => {
    const k = new DigitalKernel({ eventBudget: 5 });
    k.primaryInput('A');
    for (let i = 0; i < 10; i += 1) k.gate('NOT', ['A']);
    k.setInput('A', 0, 0);
    expect(codeOf(() => k.run())).toBe('E_SIM_LIMIT');
  });

  test('eventBudget must be a positive integer', () => {
    for (const bad of [0, -1, 1.5, NaN, Infinity, -Infinity]) {
      expect(codeOf(() => new DigitalKernel({ eventBudget: bad }))).toBe('E_BAD_VALUE');
    }
  });

  test('a positive integer eventBudget is accepted', () => {
    expect(() => new DigitalKernel({ eventBudget: 1 })).not.toThrow();
  });
});
