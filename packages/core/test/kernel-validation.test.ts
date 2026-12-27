/**
 * Known-answer validation tests for the digital kernel: duplicate/colliding
 * names, topology freeze, gate arity, deltaCap, values, and time arguments.
 * Tests assert DairaError codes, never message text.
 */
import { describe, expect, test } from 'vitest';
import { DairaError } from '../src/errors.js';
import { DigitalKernel } from '../src/kernel.js';
import type { Val } from '../src/values.js';

function codeOf(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (error) {
    return error instanceof DairaError ? error.code : 'NOT_A_DAIRA_ERROR';
  }
  return undefined;
}

describe('kernel validation: duplicate and colliding net names', () => {
  test('duplicate primary input is rejected with E_DUPLICATE_NET', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    expect(codeOf(() => k.primaryInput('A'))).toBe('E_DUPLICATE_NET');
  });

  test('explicit gate output name colliding with a primary input is rejected', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    expect(codeOf(() => k.gate('NOT', ['A'], 'A'))).toBe('E_DUPLICATE_NET');
    expect(k.gate('NOT', ['A'], 'Y')).toBe('Y');
    expect(k.gate('NOT', ['Y'])).toBe('U1');
  });

  test('duplicate explicit gate output name is rejected', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    k.gate('NOT', ['A'], 'Y');
    expect(codeOf(() => k.gate('NOT', ['A'], 'Y'))).toBe('E_DUPLICATE_NET');
  });

  test('primary input colliding with an existing gate output is rejected', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    k.gate('NOT', ['A'], 'Y');
    expect(codeOf(() => k.primaryInput('Y'))).toBe('E_DUPLICATE_NET');
  });

  test('auto-generated names skip existing primary inputs and gate outputs', () => {
    const k = new DigitalKernel();
    k.primaryInput('U1');
    expect(k.gate('NOT', ['U1'])).toBe('U2');
    expect(k.gate('NOT', ['U2'], 'U3')).toBe('U3');
    expect(k.gate('NOT', ['U3'])).toBe('U4');
  });
});

describe('kernel validation: gate arity at registration', () => {
  const invalid: Array<['NOT' | 'AND' | 'OR' | 'XOR' | 'NOR' | 'NAND' | 'XNOR', number]> = [
    ['NOT', 0],
    ['NOT', 2],
    ['AND', 1],
    ['AND', 5],
    ['OR', 0],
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
      const k = new DigitalKernel();
      k.primaryInput('A');
      const inputs = Array.from({ length: count }, () => 'A');
      expect(codeOf(() => k.gate(kind, inputs))).toBe('E_BAD_ARITY');
    });
  }

  test('valid gate arities register normally (NOT 1 input, AND 4 inputs)', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    k.primaryInput('B');
    k.primaryInput('C');
    k.primaryInput('D');
    expect(k.gate('NOT', ['A'])).toBe('U1');
    expect(k.gate('AND', ['A', 'B', 'C', 'D'])).toBe('U2');
  });
});

describe('kernel validation: topology freeze', () => {
  test('after runUntil, gate/primaryInput/seed throw E_TOPOLOGY_FROZEN while setInput still works', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    const y = k.gate('NOT', ['A']);
    k.setInput('A', 0, 0);
    k.runUntil(1);

    expect(codeOf(() => k.primaryInput('B'))).toBe('E_TOPOLOGY_FROZEN');
    expect(codeOf(() => k.gate('AND', ['A', 'A']))).toBe('E_TOPOLOGY_FROZEN');
    expect(codeOf(() => k.seed(y, 1))).toBe('E_TOPOLOGY_FROZEN');

    k.setInput('A', 1, 1);
    k.runUntil(2);
    expect(k.settledValue(y)).toBe(0);
  });

  test('after run, topology is frozen too', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    k.run();
    expect(codeOf(() => k.primaryInput('B'))).toBe('E_TOPOLOGY_FROZEN');
    expect(codeOf(() => k.gate('NOT', ['A']))).toBe('E_TOPOLOGY_FROZEN');
    expect(codeOf(() => k.seed('A', 1))).toBe('E_TOPOLOGY_FROZEN');
  });
});

describe('kernel validation: deltaCap', () => {
  const invalidCaps = [0, -1, 1.5, NaN, Infinity, -Infinity];
  for (const cap of invalidCaps) {
    test(`deltaCap=${String(cap)} throws E_BAD_VALUE`, () => {
      expect(codeOf(() => new DigitalKernel({ deltaCap: cap }))).toBe('E_BAD_VALUE');
    });
  }

  test('positive integer deltaCap is accepted', () => {
    expect(() => new DigitalKernel({ deltaCap: 1 })).not.toThrow();
    expect(() => new DigitalKernel()).not.toThrow();
  });
});

describe('kernel validation: values and unknown primary', () => {
  test('setInput rejects values outside 0/1/X/Z with E_BAD_VALUE', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    for (const bad of ['x', 2, null, undefined, true]) {
      expect(codeOf(() => k.setInput('A', bad as unknown as Val, 0))).toBe('E_BAD_VALUE');
    }
  });

  test('seed rejects values outside 0/1/X/Z with E_BAD_VALUE', () => {
    const k = new DigitalKernel();
    expect(codeOf(() => k.seed('A', 'x' as unknown as Val))).toBe('E_BAD_VALUE');
  });

  test('setInput on an unregistered primary throws E_UNKNOWN_NET', () => {
    const k = new DigitalKernel();
    expect(codeOf(() => k.setInput('NOPE', 0, 0))).toBe('E_UNKNOWN_NET');
  });
});

describe('kernel validation: simulation times', () => {
  test('setInput rejects non-finite and negative times with E_BAD_TIME', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    for (const bad of [NaN, Infinity, -Infinity, -1]) {
      expect(codeOf(() => k.setInput('A', 0, bad))).toBe('E_BAD_TIME');
    }
  });

  test('runUntil rejects non-finite, negative, and non-future times with E_BAD_TIME', () => {
    const k = new DigitalKernel();
    for (const bad of [NaN, Infinity, -Infinity, -1, 0]) {
      expect(codeOf(() => k.runUntil(bad))).toBe('E_BAD_TIME');
    }
    // Rejected runUntil must not freeze topology.
    expect(k.primaryInput('A')).toBe('A');
  });

  test('past times are rejected after the simulation advances', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    k.setInput('A', 0, 0);
    k.runUntil(2);
    expect(codeOf(() => k.setInput('A', 1, 1))).toBe('E_BAD_TIME');
    expect(codeOf(() => k.runUntil(1))).toBe('E_BAD_TIME');
    expect(codeOf(() => k.runUntil(2))).toBe('E_BAD_TIME');
  });

  test('time equal to the horizon is allowed for setInput, and runUntil must advance', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    const y = k.gate('NOT', ['A']);
    k.runUntil(2);
    k.setInput('A', 1, 2);
    k.runUntil(3);
    expect(k.settledValue(y)).toBe(0);
  });

  test('run updates the horizon to the last processed event time', () => {
    const k = new DigitalKernel();
    k.primaryInput('A');
    k.setInput('A', 0, 5);
    k.run();
    expect(codeOf(() => k.setInput('A', 1, 4))).toBe('E_BAD_TIME');
    k.setInput('A', 1, 5);
    k.run();
    expect(k.settledValue('A')).toBe(1);
  });
});
