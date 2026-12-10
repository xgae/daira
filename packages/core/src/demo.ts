/**
 * R0 demo (Master Brief §11, step 3): build a small AND circuit, drive every
 * two-input combination through the event-driven kernel, and print the
 * resulting AND truth table.
 *
 * The demo never calls a gate evaluator directly — it constructs a netlist
 * and executes it through the real kernel, reading settled values back out.
 */
import { DigitalKernel } from './kernel.js';
import type { Val } from './values.js';

type Bit = 0 | 1;

function main(): void {
  // Two primary inputs feeding a single AND gate.
  const kernel = new DigitalKernel();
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

  // Print the AND truth table.
  console.log('AND truth table (driven through the event-driven kernel):');
  console.log('  A  B  |  AND');
  rows.forEach(([av, bv], i) => {
    const result = String(results[i]);
    console.log(`  ${av}  ${bv}  |  ${result}`);
  });

  const expected: Val[] = [0, 0, 0, 1];
  const ok = expected.every((v, i) => results[i] === v);
  console.log(ok ? '\nOK — all four rows match the expected AND table.' : '\nMISMATCH — see above.');
}

main();
