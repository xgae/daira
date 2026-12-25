/**
 * Known-answer tests for the R0 AND demo: success output and the loud
 * mismatch failure path. Tests import the demo functions without executing
 * the console entry point.
 */
import { describe, expect, test } from 'vitest';
import { printAndCheck, runAndDemo } from '../src/demo.js';
import { DairaError } from '../src/errors.js';
import { DigitalKernel } from '../src/kernel.js';
import type { Val } from '../src/values.js';

class FailingKernel extends DigitalKernel {
  override settledValue(): Val {
    return 'X';
  }
}

describe('demo: AND table through the real kernel', () => {
  test('runAndDemo produces the four AND rows and ok=true', () => {
    const result = runAndDemo();
    expect(result.ok).toBe(true);
    expect(result.lines).toContain('  A  B  |  AND');
    expect(result.lines).toContain('  0  0  |  0');
    expect(result.lines).toContain('  0  1  |  0');
    expect(result.lines).toContain('  1  0  |  0');
    expect(result.lines).toContain('  1  1  |  1');
  });

  test('printAndCheck logs every successful line and does not throw', () => {
    const printed: string[] = [];
    const result = runAndDemo();
    expect(() => printAndCheck(result, (line) => printed.push(line))).not.toThrow();
    expect(printed).toEqual(result.lines);
  });
});

describe('demo: mismatch fails loudly', () => {
  test('a wrong result prints the lines then throws E_DEMO_MISMATCH', () => {
    const result = runAndDemo(new FailingKernel());
    expect(result.ok).toBe(false);

    const printed: string[] = [];
    let caught: unknown;
    try {
      printAndCheck(result, (line) => printed.push(line));
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(DairaError);
    expect((caught as DairaError).code).toBe('E_DEMO_MISMATCH');
    expect(printed).toEqual(result.lines);
    expect(printed[printed.length - 1]).toContain('MISMATCH');
  });
});
