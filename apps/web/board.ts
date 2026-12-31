import { DairaError, digitalTable, evaluateDigital, type DigitalPart, type PinRef, type Val } from '@daira/core';

export type Point = { x: number; y: number };
export type Part = DigitalPart & Point;
export type Kind = Part['kind'];
export type Pin = PinRef & Point & { key: string };
export type Wire = { from: PinRef; to: PinRef };
export type Sheet = { parts: Part[]; wires: Wire[] };
export const key = (p: PinRef) => p.componentId + '.' + p.pin;
export const snap = (v: number) => Math.round(v / 10) * 10;

export function pins(p: Part): Pin[] {
  function pin(name: PinRef['pin'], dx: number, dy = 0): Pin {
    const ref = { componentId: p.id, pin: name };
    return { ...ref, x: p.x + dx, y: p.y + dy, key: key(ref) };
  }
  if (p.kind === 'SWITCH') return [pin('Y', 60)];
  if (p.kind === 'LED') return [pin('A', -60)];
  const count = p.kind === 'NOT' ? 1 : 'inputs' in p ? p.inputs : 2;
  const names = ['A','B','C','D'] as const;
  const inputs = names.slice(0, count).map((name, i) =>
    pin(name, -60, (2 * i - count + 1) * (count === 2 ? 20 : 10)));
  return [...inputs, pin('Y', 60)];
}

export function example(): Sheet {
  const wire = (id: string, dest: string, pin: 'A' | 'B'): Wire =>
    ({ from: { componentId: id, pin: 'Y' }, to: { componentId: dest, pin } });
  return {
    parts: [
      { id: 'A', kind: 'SWITCH', value: 1, x: -240, y: -90 },
      { id: 'B', kind: 'SWITCH', value: 0, x: -240, y: 90 },
      { id: 'U1', kind: 'XOR', x: 0, y: -90 },
      { id: 'U2', kind: 'AND', x: 0, y: 90 },
      { id: 'S', kind: 'LED', x: 220, y: -90 },
      { id: 'C', kind: 'LED', x: 220, y: 90 },
    ],
    wires: [wire('A', 'U1', 'A'), wire('B', 'U1', 'B'), wire('A', 'U2', 'A'),
      wire('B', 'U2', 'B'), wire('U1', 'S', 'A'), wire('U2', 'C', 'A')],
  };
}

export class Board {
  private past: Sheet[] = [];
  private future: Sheet[] = [];
  constructor(public sheet: Sheet = { parts: [], wires: [] }) {}
  get canUndo() { return !!this.past.length; }
  get canRedo() { return !!this.future.length; }
  private commit(next: Sheet) {
    this.past.push(this.sheet);
    this.sheet = next;
    this.future = [];
  }
  undo() {
    if (this.canUndo) { this.future.push(this.sheet); this.sheet = this.past.pop()!; }
  }
  redo() {
    if (this.canRedo) { this.past.push(this.sheet); this.sheet = this.future.pop()!; }
  }
  clear(next: Sheet = { parts: [], wires: [] }) { this.commit(next); }
  private place(part: Part, point: Point) {
    const moved = { ...part, x: snap(point.x), y: snap(point.y) };
    if (!Number.isSafeInteger(moved.x) || !Number.isSafeInteger(moved.y)) {
      throw new DairaError('E_BAD_VALUE', 'position');
    }
    const { parts, wires } = this.sheet;
    if (parts.some(p => p.id !== part.id && Math.abs(p.x - moved.x) < 150 &&
      Math.abs(p.y - moved.y) < 130)) return 'overlap';
    this.commit({ wires, parts: parts.includes(part) ? parts.map(p => p === part ? moved : p) : [...parts, moved] });
    return undefined;
  }
  add(kind: Kind, point: Point, inputs: 2 | 3 | 4 = 2) {
    const prefix = kind === 'SWITCH' ? 'I' : kind === 'LED' ? 'L' : 'U';
    let i = 1;
    while (this.sheet.parts.some(p => p.id === prefix + i)) i++;
    const id = prefix + i;
    const base = { x: point.x, y: point.y, id };
    if (kind === 'SWITCH') return this.place({ ...base, kind, value: 0 }, point);
    if (kind === 'NOT' || kind === 'LED') return this.place({ ...base, kind }, point);
    if (![2, 3, 4].includes(inputs)) throw new DairaError('E_BAD_ARITY', 'inputs');
    return this.place({ ...base, kind, inputs }, point);
  }
  move(id: string, at: Point) {
    const part = this.sheet.parts.find(p => p.id === id);
    if (!part) throw new DairaError('E_UNKNOWN_NET', 'move');
    if (part.x === snap(at.x) && part.y === snap(at.y)) return undefined;
    return this.place(part, at);
  }
  toggle(id: string) {
    const { parts, wires } = this.sheet;
    if (!parts.some(p => p.id === id && p.kind === 'SWITCH')) throw new DairaError('E_UNKNOWN_NET', 'toggle');
    this.commit({ wires, parts: parts.map(p =>
      p.id === id && p.kind === 'SWITCH' ? { ...p, value: p.value ? 0 : 1 } : p) });
  }
  remove(id: string) {
    if (!this.sheet.parts.some(p => p.id === id)) throw new DairaError('E_UNKNOWN_NET', 'remove');
    this.commit({ parts: this.sheet.parts.filter(p => p.id !== id),
      wires: this.sheet.wires.filter(w => w.from.componentId !== id && w.to.componentId !== id) });
  }
  cut(index: number) {
    if (!Number.isInteger(index) || !this.sheet.wires[index]) throw new DairaError('E_UNKNOWN_NET', 'cut');
    this.commit({ parts: this.sheet.parts, wires: this.sheet.wires.filter((_, i) => i !== index) });
  }
  join(a: PinRef, b: PinRef) {
    const [from, to] = a.pin === 'Y' ? [a, b] : [b, a];
    if (from.pin !== 'Y' || to.pin === 'Y') return 'direction';
    const { parts, wires } = this.sheet;
    const valid = new Set(parts.flatMap(pins).map(key));
    if (!valid.has(key(from)) || !valid.has(key(to))) throw new DairaError('E_UNKNOWN_NET', 'join');
    if (wires.some(w => key(w.to) === key(to) || key(w.from) === key(to))) return 'occupied';
    const ref = ({ componentId, pin }: PinRef) => ({ componentId, pin });
    this.commit({ parts, wires: [...wires, { from: ref(from), to: ref(to) }] });
    return undefined;
  }
}

export type Reading = ReturnType<typeof measure>;
export function measure(sheet: Sheet) {
  const result = evaluateDigital(sheet);
  const values: Record<string, Val> = {};
  for (const p of sheet.parts.flatMap(pins)) values[p.key] = result.read(p);
  let table: ReturnType<typeof digitalTable> | undefined;
  let reason: 'incomplete' | 'limit' | 'feedback' | undefined;
  if (!sheet.parts.some(p => p.kind === 'LED') || !sheet.parts.some(p => p.kind === 'SWITCH') ||
      result.issues.some(i => i.code === 'W_FLOATING_INPUT' || i.code === 'E_SHORTED_OUTPUTS' ||
        i.code === 'W_TIED_OUTPUTS')) reason = 'incomplete';
  else {
    try { table = digitalTable(sheet); }
    catch (e) {
      if (!(e instanceof DairaError)) throw e;
      if (e.code === 'E_SIM_LIMIT') reason = 'limit';
      else if (e.code === 'E_BAD_VALUE') reason = 'feedback';
      else throw e;
    }
  }
  return { values, issues: result.issues, table, reason };
}
