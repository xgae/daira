import { DairaError } from './errors.js';
import { DigitalKernel } from './kernel.js';
import { assertGateArity, type GateKind, type Val } from './values.js';

/** Electrical subset of the drawing. LED is a digital probe, without a current model. */
export type DigitalPart = { id: string } & (
  | { kind: 'SWITCH'; value: 0 | 1 }
  | { kind: 'LED' | 'NOT' }
  | { kind: Exclude<GateKind, 'NOT'>; inputs?: 2 | 3 | 4 }
);
export interface PinRef { componentId: string; pin: 'A' | 'B' | 'C' | 'D' | 'Y' }
export interface DigitalCircuit {
  parts: readonly DigitalPart[];
  wires: readonly { from: PinRef; to: PinRef }[];
}

const messages = {
  W_FLOATING_INPUT: ['warning', 'المدخل عائم. يُوصَل بمخرج واحد.', 'Floating input. Connect one source.'],
  W_UNCONNECTED_PIN: ['warning', 'المخرج غير موصول. يُوصَل بمدخل.', 'Unused output. Connect an input.'],
  E_SHORTED_OUTPUTS: ['error', 'المخارج متصلة معًا. يجب فصلها.', 'Shorted outputs. Separate the sources.'],
  W_TIED_OUTPUTS: ['warning', 'يُفضّل فصل المخارج المتصلة معًا.', 'Separate the connected outputs.'],
  W_OSCILLATION: ['warning', 'الإشارة غير مستقرة. يُراجع مسار التغذية الراجعة.', 'Unstable signal. Check the feedback path.'],
} as const;

function issue(code: keyof typeof messages, targets: PinRef[]) {
  const [severity, ar, en] = messages[code];
  return { code, severity, targets: targets.map(p => ({ ...p })), message: { ar, en } };
}

function terminals(part: DigitalPart): PinRef[] {
  const names: PinRef['pin'][] = ['A', 'B', 'C', 'D'];
  const ref = (pin: PinRef['pin']) => ({ componentId: part.id, pin });
  switch (part.kind) {
    case 'SWITCH':
      if (part.value !== 0 && part.value !== 1) throw new DairaError('E_BAD_VALUE', 'invalid switch');
      return [ref('Y')];
    case 'LED': return [ref('A')];
    case 'NOT': return [ref('A'), ref('Y')];
    case 'AND': case 'OR': case 'NAND': case 'NOR': case 'XOR': case 'XNOR': {
      const count = part.inputs === undefined ? 2 : part.inputs;
      if (!Number.isInteger(count)) throw new DairaError('E_BAD_ARITY', 'invalid pin count');
      assertGateArity(part.kind, count);
      return [...names.slice(0, count).map(ref), ref('Y')];
    }
    default: throw new DairaError('E_BAD_VALUE', 'unknown part kind');
  }
}

/** Compile a fresh topology after edits. Pin direction and drawing order do not affect connectivity. */
function connect({ parts, wires }: DigitalCircuit) {
  const byId = new Map<string, PinRef[]>();
  const parent = new Map<PinRef, PinRef>();
  for (const part of parts) {
    if (typeof part.id !== 'string' || !part.id.trim()) throw new DairaError('E_BAD_VALUE', 'empty id');
    if (byId.has(part.id)) throw new DairaError('E_DUPLICATE_NET', 'duplicate id');
    const pins = terminals(part);
    byId.set(part.id, pins);
    for (const pin of pins) parent.set(pin, pin);
  }
  function root(ref: PinRef): PinRef {
    const start = byId.get(ref.componentId)?.find(p => p.pin === ref.pin);
    if (!start) throw new DairaError('E_UNKNOWN_NET', 'unknown pin');
    let pin: PinRef = start;
    while (parent.get(pin) !== pin) {
      const next = parent.get(parent.get(pin)!)!;
      parent.set(pin, next);
      pin = next;
    }
    return pin;
  }
  for (const { from, to } of wires) parent.set(root(from), root(to));

  const nets = new Map<PinRef, PinRef[]>();
  for (const pin of parent.keys()) {
    const key = root(pin);
    const group = nets.get(key) ?? [];
    group.push(pin);
    nets.set(key, group);
  }
  return { nets, byId, root };
}

export function evaluateDigital(circuit: DigitalCircuit) {
  const { nets, byId, root } = connect(circuit);
  const kernel = new DigitalKernel();
  const issues: ReturnType<typeof issue>[] = [];
  const sources = new Map<PinRef, string>();
  const targets = new Map<string, PinRef[]>();
  const buses: PinRef[][] = [];
  const driver = (p: PinRef) => 'd:' + p.componentId;
  const signal = (pin: PinRef) => sources.get(root(pin))!;

  for (const [key, group] of nets) {
    const outputs = group.filter(p => p.pin === 'Y');
    for (const p of outputs) targets.set(driver(p), [p]);
    const name = 'net-' + sources.size;
    if (!outputs.length) {
      kernel.setInput(kernel.primaryInput(name), 'Z', 0);
      issues.push(issue('W_FLOATING_INPUT', group));
    } else if (outputs.length > 1) {
      kernel.gate('RESOLVE', outputs.map(driver), name);
      buses.push(outputs);
      targets.set(name, outputs);
    } else {
      if (group.length === 1) issues.push(issue('W_UNCONNECTED_PIN', outputs));
    }
    sources.set(key, outputs.length === 1 ? driver(outputs[0]!) : name);
  }

  for (const part of circuit.parts) {
    if (part.kind === 'LED') continue;
    const pins = byId.get(part.id)!;
    const output = driver(pins.at(-1)!);
    if (part.kind === 'SWITCH') kernel.setInput(kernel.primaryInput(output), part.value, 0);
    else {
      kernel.gate(part.kind, pins.slice(0, -1).map(signal), output);
      kernel.seed(output, 0); // beginner power-up (§6.3), so an inverter loop cannot hide at X
    }
  }
  kernel.run();
  for (const pins of buses) {
    const levels = new Set(pins.map(p => kernel.settledValue(driver(p))));
    issues.push(issue(levels.has(0) && levels.has(1) ? 'E_SHORTED_OUTPUTS' : 'W_TIED_OUTPUTS', pins));
  }
  for (const diagnostic of kernel.diagnostics) {
    issues.push(issue('W_OSCILLATION', [...new Set(diagnostic.nets!.flatMap(net => targets.get(net)!))]));
  }
  return { issues, read: (pin: PinRef): Val => kernel.settledValue(signal(pin)) };
}
