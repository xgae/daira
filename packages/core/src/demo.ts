/**
 * R0 demo (Master Brief §11, step 3): build a small AND circuit, drive every
 * two-input combination through the event-driven kernel, and report the
 * resulting AND truth table.
 *
 * The demo never calls a gate evaluator directly — it constructs a netlist
 * and executes it through the real kernel, reading settled values back out.
 * Importing this module has no side effects; `demo-main.ts` is the executable
 * entry point and a mismatch throws, exiting the process non-zero.
 */
import { DairaError } from './errors.js';
import { DigitalKernel } from './kernel.js';
import type { Val } from './values.js';

type Bit = 0 | 1;

export interface DemoResult {
  readonly lines: string[];
  readonly ok: boolean;
}

const EXPECTED: readonly Val[] = [0, 0, 0, 1];

/** Build the AND circuit, drive all four rows, and return the report lines. */
export function runAndDemo(kernel: DigitalKernel = new DigitalKernel()): DemoResult {
  const a = kernel.primaryInput('A');
  const b = kernel.primaryInput('B');
  const out = kernel.gate('AND', [a, b]);

  // All four two-input combinations, little-endian (A is the fast bit).
  const rows: Array<[Bit, Bit]> = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ];

  // Drive the circuit one combination per simulation time step and read the
  // settled output. The kernel does all the event scheduling and settling.
  const results: Val[] = [];
  rows.forEach(([av, bv], t) => {
    kernel.setInput(a, av, t);
    kernel.setInput(b, bv, t);
    kernel.runUntil(t + 1);
    results.push(kernel.settledValue(out));
  });

  const lines: string[] = [
    'AND truth table (driven through the event-driven kernel):',
    '  A  B  |  AND',
  ];
  rows.forEach(([av, bv], i) => {
    lines.push(`  ${av}  ${bv}  |  ${String(results[i])}`);
  });
  const ok = EXPECTED.every((value, i) => results[i] === value);
  lines.push(
    ok
      ? '\nOK — all four rows match the expected AND table.'
      : '\nMISMATCH — expected [0, 0, 0, 1].',
  );
  return { lines, ok };
}

/** Print all lines, then throw when the expected table was not reproduced. */
export function printAndCheck(
  result: DemoResult,
  log: (line: string) => void = (line) => console.log(line),
): void {
  for (const line of result.lines) log(line);
  if (!result.ok) {
    throw new DairaError(
      'E_DEMO_MISMATCH',
      'AND demo output does not match the expected [0, 0, 0, 1] table',
    );
  }
}

/** Console demo entry point used by `demo-main.ts` and `npm run demo`. */
export function main(): void {
  printAndCheck(runAndDemo());
}
