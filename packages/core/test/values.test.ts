/**
 * Known-answer tests for 4-valued driver resolution and gate arity.
 *
 * Expected values are hand-written from the IEEE-style resolution table:
 * Z is neutral, fighting 0/1 drivers give X, X with any other non-Z driver
 * gives X, and an undriven net (empty or all-Z) reads Z.
 */
import { describe, expect, test } from 'vitest';
import { DairaError } from '../src/errors.js';
import { evaluateGate, resolveDrivers, type GateKind, type Val } from '../src/values.js';

function codeOf(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (error) {
    return error instanceof DairaError ? error.code : 'NOT_A_DAIRA_ERROR';
  }
  return undefined;
}

describe('resolveDrivers: hand-written IEEE-style resolution table', () => {
  const cases: Array<[label: string, drivers: Val[], expected: Val]> = [
    ['empty drivers (no drivers) -> Z', [], 'Z'],
    ['single Z -> Z', ['Z'], 'Z'],
    ['all Z -> Z', ['Z', 'Z', 'Z'], 'Z'],
    ['single 0 -> 0', [0], 0],
    ['single 1 -> 1', [1], 1],
    ['0 with Z -> 0', [0, 'Z'], 0],
    ['Z with 1 -> 1', ['Z', 1], 1],
    ['reinforced 0 -> 0', [0, 0], 0],
    ['reinforced 1 -> 1', [1, 1, 1], 1],
    ['fighting 0 and 1 -> X', [0, 1], 'X'],
    ['fighting 1 and 0 -> X', [1, 0], 'X'],
    ['fighting 0, 1, Z -> X', [0, 'Z', 1], 'X'],
    ['X alone -> X', ['X'], 'X'],
    ['X with Z -> X', ['X', 'Z'], 'X'],
    ['X with 0 -> X', ['X', 0], 'X'],
    ['X with 1 -> X', ['X', 1], 'X'],
    ['X with 0 and 1 -> X', ['X', 0, 1], 'X'],
  ];

  for (const [label, drivers, expected] of cases) {
    test(label, () => {
      expect(resolveDrivers(drivers)).toBe(expected);
    });
  }

  test('deliberately wrong case: a fighting pair must not resolve to 0', () => {
    // Mutation canary: if 0+1 wrongly resolves to 0, this test fails.
    expect(resolveDrivers([0, 1])).not.toBe(0);
  });
});

describe('evaluateGate: arity validation with DairaError', () => {
  const invalid: Array<[GateKind, number]> = [
    ['NOT', 0],
    ['NOT', 2],
    ['AND', 0],
    ['AND', 1],
    ['AND', 5],
    ['OR', 1],
    ['OR', 5],
    ['XOR', 1],
    ['XOR', 5],
    ['NOR', 1],
    ['NOR', 5],
    ['NAND', 1],
    ['NAND', 5],
    ['XNOR', 1],
    ['XNOR', 5],
  ];

  for (const [kind, count] of invalid) {
    test(`${kind} with ${count} input(s) throws E_BAD_ARITY`, () => {
      const inputs = Array.from({ length: count }, () => 0) as Val[];
      expect(codeOf(() => evaluateGate(kind, inputs))).toBe('E_BAD_ARITY');
    });
  }

  test('valid boundary arities still evaluate: NOT(0)=1 and 4-input AND(1,1,1,1)=1', () => {
    expect(evaluateGate('NOT', [0])).toBe(1);
    expect(evaluateGate('AND', [1, 1, 1, 1])).toBe(1);
    expect(evaluateGate('NAND', [1, 1, 1, 1])).toBe(0);
  });
});
