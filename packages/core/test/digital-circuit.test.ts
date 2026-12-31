import { expect, test } from 'vitest';
import { DigitalKernel } from '../src/kernel.js';
import { evaluateDigital, type DigitalPart, type PinRef } from '../src/digital-circuit.js';

const pin = (componentId: string, pin: PinRef['pin']): PinRef => ({ componentId, pin });
const link = (a: string, b: string, input: PinRef['pin'] = 'A') =>
  ({ from: pin(a, 'Y'), to: pin(b, input) });
const parts: DigitalPart[] = [
  { id: 'lamp', kind: 'LED' }, { id: 'g', kind: 'AND' },
  { id: 'x', kind: 'SWITCH', value: 1 }, { id: 'y', kind: 'SWITCH', value: 0 },
];
const wires = [link('g', 'lamp'), link('x', 'g'), link('y', 'g', 'B')];

test('switch and wire edits change the measured signal, including backwards wiring', () => {
  const circuit = { parts, wires };
  expect(evaluateDigital(circuit).read(pin('lamp', 'A'))).toBe(0);
  const high: DigitalPart = { id: 'y', kind: 'SWITCH', value: 1 };
  const on = evaluateDigital({ parts: [...parts.slice(0, 3), high], wires });
  expect(on.read(pin('lamp', 'A'))).toBe(1);
  expect(on.issues).toEqual([]);
  const bypass = evaluateDigital({ parts, wires: [
    ...wires.slice(1), { from: pin('lamp', 'A'), to: pin('g', 'A') },
  ] });
  expect(bypass.read(pin('lamp', 'A'))).toBe(1);
  expect(bypass.read(pin('g', 'Y'))).toBe(0);
  expect(bypass.issues[0]?.code).toBe('W_UNCONNECTED_PIN');
});

test('a floating input reads Z while the other input can still force AND low', () => {
  const r = evaluateDigital({ parts, wires: [wires[0]!, wires[2]!] });
  expect(r.read(pin('g', 'A'))).toBe('Z');
  expect(r.read(pin('lamp', 'A'))).toBe(0);
  expect(r.issues).toContainEqual(expect.objectContaining({
    code: 'W_FLOATING_INPUT', targets: [pin('g', 'A')],
  }));
  const unpowered = evaluateDigital({ parts, wires: wires.slice(0, 2) });
  expect(unpowered.read(pin('lamp', 'A'))).toBe('X');
});

test('shorting two drivers through inputs affects every pin on the joined net', () => {
  const r = evaluateDigital({ parts, wires: [...wires, link('y', 'g')] });
  for (const p of [pin('x', 'Y'), pin('y', 'Y'), pin('g', 'A'), pin('g', 'B')]) {
    expect(r.read(p)).toBe('X');
  }
  expect(r.issues).toMatchObject([{ code: 'E_SHORTED_OUTPUTS', severity: 'error',
    targets: [pin('x', 'Y'), pin('y', 'Y')] }]);
  expect(r.read(pin('lamp', 'A'))).toBe('X');
});

test.each([0, 1] as const)('a switch and a gate can agree on a tied bus at %i', value => {
  const r = evaluateDigital({
    parts: [parts[0]!, { id: 'x', kind: 'SWITCH', value },
      { id: 'y', kind: 'SWITCH', value: value ? 0 : 1 }, { id: 'g', kind: 'NOT' }],
    wires: [link('x', 'lamp'), link('g', 'lamp'), link('y', 'g')],
  });
  expect(r.read(pin('lamp', 'A'))).toBe(value);
  expect(r.issues).toMatchObject([{ code: 'W_TIED_OUTPUTS', severity: 'warning' }]);
});

test('a shared net resolves again after changes and controls a following gate', () => {
  const k = new DigitalKernel();
  const bus = k.gate('RESOLVE', ['x', 'y', 'z']);
  const out = k.gate('NOT', [bus]);
  k.setInput(k.primaryInput('x'), 1, 0);
  k.setInput(k.primaryInput('y'), 1, 0);
  k.setInput(k.primaryInput('z'), 'Z', 0);
  k.run();
  expect(k.settledValue(out)).toBe(0);
  k.setInput('y', 0, 1);
  k.run();
  expect(k.settledValue(out)).toBe('X');
  k.setInput('x', 0, 2);
  k.run();
  expect(k.settledValue(out)).toBe(1);
});

test('four input NAND, chaining and fan-out work with arbitrary IDs and wire order', () => {
  const r = evaluateDigital({
    parts: [...parts.slice(0, 1), { id: 'g', kind: 'NAND', inputs: 4 },
      { id: '__proto__', kind: 'SWITCH', value: 1 }, { id: 'Z', kind: 'NOT' }],
    wires: [link('Z', 'lamp'), link('g', 'Z'), link('__proto__', 'g', 'C'),
      link('__proto__', 'g', 'D'), link('__proto__', 'g', 'B'), link('__proto__', 'g')],
  });
  expect(r.read(pin('g', 'Y'))).toBe(0);
  expect(r.read(pin('lamp', 'A'))).toBe(1);
  expect(r.issues).toEqual([]);
});

test('a self-inverting output oscillates from zero while a downstream AND stays low', () => {
  const r = evaluateDigital({
    parts: [...parts.slice(0, 2), parts[3]!, { id: 'n', kind: 'NOT' }],
    wires: [wires[0]!, wires[2]!, link('n', 'n'), link('n', 'g')],
  });
  expect(r.read(pin('n', 'Y'))).toBe('X');
  expect(r.read(pin('lamp', 'A'))).toBe(0);
  expect(r.issues).toMatchObject([{ code: 'W_OSCILLATION', targets: [pin('n', 'Y')] }]);
});

test('invalid circuits and requests fail before producing plausible results', () => {
  for (const wire of [link('lamp', 'x'), link('x', 'missing'), link('x', 'g', 'D')]) {
    expect(() => evaluateDigital({ parts, wires: [wire] })).toThrowError(expect.objectContaining({ code: 'E_UNKNOWN_NET' }));
  }
  expect(() => evaluateDigital({ parts: parts.concat(parts), wires })).toThrowError(/duplicate/i);
  expect(() => evaluateDigital({ parts: [{ id: 'a', kind: 'BAD' } as unknown as DigitalPart], wires: [] })).toThrowError(/kind/i);
  expect(() => evaluateDigital({ parts: [{ id: 'a', kind: 'SWITCH', value: 2 as 0 }], wires: [] })).toThrowError(/switch/i);
  expect(() => evaluateDigital({ parts, wires }).read(pin('lamp', 'B'))).toThrowError(/pin/i);
});

test('200 generated networks agree with Boolean expressions, seed 1701', () => {
  let seed = 1701;
  const pick = (n: number) => ((seed = (seed * 16807) % 2147483647) % n);
  const gates = ['NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'] as const;
  for (let trial = 0; trial < 200; trial++) {
    const nodes: DigitalPart[] = [];
    const edges: ReturnType<typeof link>[] = [];
    const bits: boolean[] = [];
    for (let i = 0; i < 24; i++) {
      const id = String(i);
      if (i < 4) {
        const value = pick(2) ? 1 : 0;
        nodes.push({ id, kind: 'SWITCH', value });
        bits.push(Boolean(value));
      } else {
        const kind = gates[pick(gates.length)]!;
        const x = pick(i), y = pick(i);
        const a = bits[x]!, b = bits[y]!;
        nodes.push({ kind, id });
        edges.push(link(String(x), id));
        if (kind !== 'NOT') edges.push(link(String(y), id, 'B'));
        bits.push({ NOT: !a, AND: a && b, OR: a || b, NAND: !(a && b),
          NOR: !(a || b), XOR: a !== b, XNOR: a === b }[kind]);
      }
    }
    const result = evaluateDigital({ parts: nodes.reverse(), wires: edges.reverse() });
    bits.forEach((bit, i) => expect(result.read(pin(String(i), 'Y'))).toBe(Number(bit)));
  }
});
