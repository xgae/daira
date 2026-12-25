/**
 * Event-driven digital simulation kernel (Master Brief §6.3).
 *
 * Nets carry 4-valued signals (`0`, `1`, `X`, `Z`). Primary inputs are driven
 * by time-stamped events; gate outputs are re-evaluated as delta-cycle events
 * whenever one of their input nets changes. The event queue orders by
 * simulation time, then delta cycle, then insertion sequence.
 *
 * The delta-depth cap measures how deep the delta cycles get at a single
 * timestamp — not how many events there are. When a feedback loop keeps
 * rescheduling events and the depth reaches the cap, oscillation detection
 * (when enabled) freezes the offending loop nets at `X`, records
 * `W_OSCILLATION`, and lets downstream controlling values still resolve
 * (e.g. `AND(X, 0) = 0`).
 */
import { assertGateArity, evaluateGate, type GateKind, type Val } from './values.js';
import { DairaError } from './errors.js';
import { MinHeap, type Compare } from './priority-queue.js';

export type { GateKind } from './values.js';

/** Default delta-depth cap (Master Brief §6.3). */
export const DEFAULT_DELTA_CAP = 1000;

export interface KernelOptions {
  /** Delta-depth cap per timestamp. Defaults to {@link DEFAULT_DELTA_CAP}. */
  deltaCap?: number;
  /** When true (default), exceeding the cap raises W_OSCILLATION. */
  oscillationDetection?: boolean;
}

export interface Diagnostic {
  code: string;
  message: string;
  nets?: string[];
}

type Event =
  | { time: number; delta: number; seq: number; kind: 'input'; net: string; value: Val }
  | { time: number; delta: number; seq: number; kind: 'eval'; net: string };

interface Gate {
  kind: GateKind;
  inputs: string[];
  output: string;
}

const eventCmp: Compare<Event> = (a, b) =>
  a.time - b.time || a.delta - b.delta || a.seq - b.seq;

function assertValidValue(value: unknown): asserts value is Val {
  if (value !== 0 && value !== 1 && value !== 'X' && value !== 'Z') {
    throw new DairaError('E_BAD_VALUE', `invalid digital value: ${String(value)}`);
  }
}

function assertValidTime(time: number, operation: string): void {
  if (!Number.isFinite(time) || time < 0) {
    throw new DairaError(
      'E_BAD_TIME',
      `${operation}: time must be a finite number >= 0; got ${String(time)}`,
    );
  }
}

export class DigitalKernel {
  private readonly values = new Map<string, Val>();
  private readonly seeds = new Map<string, Val>();
  private readonly primaries = new Set<string>();
  private readonly gates = new Map<string, Gate>();
  private readonly dependents = new Map<string, string[]>();
  private readonly oscillatingNetsSet = new Set<string>();
  private readonly diagnosticsList: Diagnostic[] = [];

  private readonly queue = new MinHeap<Event>(eventCmp);
  private seqCounter = 0;
  private gateCounter = 0;
  private inited = false;
  private horizon = 0;
  private oscillationRecorded = false;

  private readonly deltaCap: number;
  private readonly oscillationDetection: boolean;

  constructor(options: KernelOptions = {}) {
    const deltaCap = options.deltaCap ?? DEFAULT_DELTA_CAP;
    if (!Number.isInteger(deltaCap) || deltaCap < 1) {
      throw new DairaError('E_BAD_VALUE', `deltaCap must be a positive integer; got ${String(deltaCap)}`);
    }
    this.deltaCap = deltaCap;
    this.oscillationDetection = options.oscillationDetection ?? true;
  }

  /** Diagnostics recorded during the run (empty until an issue is raised). */
  get diagnostics(): readonly Diagnostic[] {
    return this.diagnosticsList;
  }

  /** True when oscillation detection raised W_OSCILLATION on this kernel. */
  get oscillating(): boolean {
    return this.oscillatingNetsSet.size > 0;
  }

  /** Register a net as a primary input. Returns the net name. */
  primaryInput(name: string): string {
    this.assertTopologyMutable('primaryInput');
    if (this.primaries.has(name) || this.gates.has(name)) {
      throw new DairaError('E_DUPLICATE_NET', `primaryInput: net "${name}" is already defined`);
    }
    this.primaries.add(name);
    return name;
  }

  /**
   * Add a gate. Inputs are net names (they may be defined later, including the
   * gate's own output for a feedback loop). `name` defaults to the next
   * `U<n>` and is returned as the gate's output net.
   */
  gate(kind: GateKind, inputs: readonly string[], name?: string): string {
    this.assertTopologyMutable('gate');
    assertGateArity(kind, inputs.length);
    if (name !== undefined && (this.gates.has(name) || this.primaries.has(name))) {
      throw new DairaError('E_DUPLICATE_NET', `gate: net "${name}" is already defined`);
    }
    const output = name ?? this.nextAutoName();
    this.gates.set(output, { kind, inputs: [...inputs], output });
    for (const input of inputs) {
      const deps = this.dependents.get(input);
      if (deps) deps.push(output);
      else this.dependents.set(input, [output]);
    }
    return output;
  }

  private assertTopologyMutable(operation: string): void {
    if (this.inited) {
      throw new DairaError(
        'E_TOPOLOGY_FROZEN',
        `${operation}: topology is frozen after the first run/runUntil; rebuild the kernel to edit`,
      );
    }
  }

  /**
   * Next free auto-generated net name: `U1`, `U2`, …, skipping any name
   * already taken by a gate output or a primary input. Auto-naming must
   * never clobber an existing net.
   */
  private nextAutoName(): string {
    for (;;) {
      this.gateCounter += 1;
      const name = `U${this.gateCounter}`;
      if (!this.gates.has(name) && !this.primaries.has(name)) return name;
    }
  }

  /** Set the power-up value of a net (before the simulation runs). */
  seed(name: string, value: Val): void {
    this.assertTopologyMutable('seed');
    assertValidValue(value);
    this.seeds.set(name, value);
  }

  /** Schedule a primary input to take `value` at simulation time `time`. */
  setInput(name: string, value: Val, time: number): void {
    if (!this.primaries.has(name)) {
      throw new DairaError('E_UNKNOWN_NET', `setInput: "${name}" is not a registered primary input`);
    }
    assertValidValue(value);
    assertValidTime(time, 'setInput');
    if (time < this.horizon) {
      throw new DairaError(
        'E_BAD_TIME',
        `setInput: time ${time} is before simulation horizon ${this.horizon}`,
      );
    }
    this.queue.push({ kind: 'input', net: name, value, time, delta: 0, seq: this.seqCounter++ });
  }

  /** Run the simulation until the event queue is empty. */
  run(): void {
    this.pump(undefined);
  }

  /** Run the simulation, processing all events with time < `time`. */
  runUntil(time: number): void {
    assertValidTime(time, 'runUntil');
    if (time <= this.horizon) {
      throw new DairaError(
        'E_BAD_TIME',
        `runUntil: time ${time} must be greater than simulation horizon ${this.horizon}`,
      );
    }
    this.pump(time);
  }

  /** The settled value of a net (frozen oscillating nets read `X`). */
  settledValue(net: string): Val {
    return this.currentValue(net);
  }

  /** Nets frozen at `X` because oscillation detection tripped. */
  oscillatingNets(): string[] {
    return [...this.oscillatingNetsSet];
  }

  private currentValue(net: string): Val {
    return this.values.get(net) ?? this.seeds.get(net) ?? 'X';
  }

  private pump(limitTime: number | undefined): void {
    this.ensureInit();
    for (;;) {
      const top = this.queue.peek();
      if (top === undefined) break;
      if (limitTime !== undefined && top.time >= limitTime) break;
      const event = this.queue.pop()!;
      this.process(event);
      if (event.time > this.horizon) this.horizon = event.time;
    }
    if (limitTime !== undefined && limitTime > this.horizon) {
      this.horizon = limitTime;
    }
  }

  private ensureInit(): void {
    if (this.inited) return;
    this.inited = true;
    // Evaluate every gate once from power-up values so the circuit settles.
    for (const output of this.gates.keys()) {
      this.queue.push({ kind: 'eval', net: output, time: 0, delta: 0, seq: this.seqCounter++ });
    }
  }

  private process(event: Event): void {
    if (event.kind === 'input') {
      const old = this.currentValue(event.net);
      if (old === event.value) return;
      this.values.set(event.net, event.value);
      this.scheduleDependents(event.net, event.time, event.delta + 1);
      return;
    }
    const gate = this.gates.get(event.net);
    if (gate === undefined) return;
    // A frozen (oscillating) net keeps its value; do not re-drive it.
    if (this.oscillatingNetsSet.has(event.net)) return;
    const inputValues = gate.inputs.map((n) => this.currentValue(n));
    const out = evaluateGate(gate.kind, inputValues);
    const old = this.currentValue(event.net);
    if (old === out) return;
    this.values.set(event.net, out);
    this.scheduleDependents(event.net, event.time, event.delta + 1);
  }

  private scheduleDependents(net: string, time: number, delta: number): void {
    if (delta >= this.deltaCap) {
      this.onDeltaCapExceeded(net);
      return;
    }
    const deps = this.dependents.get(net);
    if (deps === undefined) return;
    for (const out of deps) {
      this.queue.push({ kind: 'eval', net: out, time, delta, seq: this.seqCounter++ });
    }
  }

  private onDeltaCapExceeded(net: string): void {
    if (!this.oscillationDetection) return; // stop silently; keep last value.
    this.oscillatingNetsSet.add(net);
    this.freezeAndPropagate(net);
    if (!this.oscillationRecorded) {
      this.oscillationRecorded = true;
      this.diagnosticsList.push({
        code: 'W_OSCILLATION',
        message: `Delta-depth cap (${this.deltaCap}) exceeded; net "${net}" is oscillating and was frozen at X.`,
        nets: [...this.oscillatingNetsSet],
      });
    }
  }

  /** Freeze `net` at X, then re-evaluate its dependents so controlling values resolve. */
  private freezeAndPropagate(net: string): void {
    this.values.set(net, 'X');
    const deps = this.dependents.get(net);
    if (deps === undefined) return;
    for (const out of deps) {
      const gate = this.gates.get(out);
      if (gate === undefined) continue;
      if (this.oscillatingNetsSet.has(out)) continue;
      const inputValues = gate.inputs.map((n) => this.currentValue(n));
      const newOut = evaluateGate(gate.kind, inputValues);
      if (newOut === this.currentValue(out)) continue;
      this.values.set(out, newOut);
      this.freezeAndPropagate(out);
    }
  }
}
