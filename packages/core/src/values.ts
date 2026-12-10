/**
 * 4-valued digital logic values and gate evaluation (Master Brief §6.3, §9).
 *
 * Values: `0`, `1`, `X` (unknown), `Z` (high-impedance).
 *
 * Controlling values apply even in the presence of `X`/`Z`:
 *   AND(..., 0) = 0, OR(..., 1) = 1, NAND(..., 0) = 1, NOR(..., 1) = 0.
 * XOR and XNOR are unknown (`X`) for any `X` or `Z` input.
 *
 * These evaluators are independent of the simulation kernel: they take a
 * snapshot of input values and return the output value. The kernel drives
 * them through events only — callers never invoke a gate evaluator directly
 * to produce a demo result.
 */

export type Val = 0 | 1 | 'X' | 'Z';

export type GateKind = 'NOT' | 'AND' | 'OR' | 'XOR' | 'NOR' | 'NAND' | 'XNOR';

function not(v: Val): Val {
  switch (v) {
    case 0:
      return 1;
    case 1:
      return 0;
    default:
      // X or Z: inverting an unknown value is unknown.
      return 'X';
  }
}

/** AND: any 0 controls the result; otherwise any X/Z makes it unknown. */
function and(inp: readonly Val[]): Val {
  let unknown = false;
  for (const v of inp) {
    if (v === 0) return 0;
    if (v === 'X' || v === 'Z') unknown = true;
  }
  return unknown ? 'X' : 1;
}

/** OR: any 1 controls the result; otherwise any X/Z makes it unknown. */
function or(inp: readonly Val[]): Val {
  let unknown = false;
  for (const v of inp) {
    if (v === 1) return 1;
    if (v === 'X' || v === 'Z') unknown = true;
  }
  return unknown ? 'X' : 0;
}

/** NAND = NOT(AND): any 0 forces 1; otherwise any X/Z makes it unknown. */
function nand(inp: readonly Val[]): Val {
  let unknown = false;
  for (const v of inp) {
    if (v === 0) return 1;
    if (v === 'X' || v === 'Z') unknown = true;
  }
  return unknown ? 'X' : 0;
}

/** NOR = NOT(OR): any 1 forces 0; otherwise any X/Z makes it unknown. */
function nor(inp: readonly Val[]): Val {
  let unknown = false;
  for (const v of inp) {
    if (v === 1) return 0;
    if (v === 'X' || v === 'Z') unknown = true;
  }
  return unknown ? 'X' : 1;
}

/** XOR: any X/Z input is unknown; otherwise odd parity of 1s. */
function xor(inp: readonly Val[]): Val {
  for (const v of inp) if (v === 'X' || v === 'Z') return 'X';
  let ones = 0;
  for (const v of inp) if (v === 1) ones += 1;
  return ones % 2 === 1 ? 1 : 0;
}

/** XNOR: any X/Z input is unknown; otherwise even parity of 1s. */
function xnor(inp: readonly Val[]): Val {
  for (const v of inp) if (v === 'X' || v === 'Z') return 'X';
  let ones = 0;
  for (const v of inp) if (v === 1) ones += 1;
  return ones % 2 === 0 ? 1 : 0;
}

/**
 * Evaluate a gate of the given kind on a snapshot of its input values.
 *
 * The number of inputs must match the gate (NOT takes 1; the rest take 2–4).
 * This is a pure function of the inputs and is used by the kernel on each
 * event — it is not called directly to drive a demo.
 */
export function evaluateGate(kind: GateKind, inputs: readonly Val[]): Val {
  switch (kind) {
    case 'NOT':
      return not(inputs[0] ?? 'X');
    case 'AND':
      return and(inputs);
    case 'OR':
      return or(inputs);
    case 'NAND':
      return nand(inputs);
    case 'NOR':
      return nor(inputs);
    case 'XOR':
      return xor(inputs);
    case 'XNOR':
      return xnor(inputs);
  }
}
