/**
 * Event-driven digital simulation kernel (Master Brief §6.3).
 *
 * Nets carry 4-valued signals (`0`, `1`, `X`, `Z`). Primary inputs are driven
 * by time-stamped events; gate outputs are re-evaluated as delta-cycle events
 * whenever one of their input nets changes. The event queue orders by
 * simulation time, then delta cycle, then insertion sequence.
 *
 * The delta-depth cap measures how deep the delta cycles get at a single
 * timestamp — not how many events there are. When the cap is reached, the
 * kernel lazily checks whether the propagating net lies on a feedback cycle
 * (forward reachability via dependents intersected with backward reachability
 * via gate inputs). Acyclic chains keep propagating; cycle nets are frozen at
 * `X`, `W_OSCILLATION` is recorded, and downstream controlling values still
 * resolve (e.g. `AND(X, 0) = 0`). Detection is always on; when a primary input
 * changes, any frozen loop reachable from it is unfrozen and every net in that
 * loop is re-evaluated. Diagnostics reflect current state, so an unfrozen
 * loop's `W_OSCILLATION` is removed. A per-run event budget throws
 * `E_SIM_LIMIT` if a single `run()`/`runUntil()` call runs away.
 */
import { assertGateArity, evaluateGate, type GateKind, type Val } from './values.js';
import { DairaError } from './errors.js';
import { MinHeap, type Compare } from './priority-queue.js';

export type { GateKind } from './values.js';

/** Default delta-depth cap (Master Brief §6.3). */
export const DEFAULT_DELTA_CAP = 1000;

/** Default per-run event budget for `run()`/`runUntil()`. */
export const DEFAULT_EVENT_BUDGET = 1_000_000;

export interface KernelOptions {
  /** Delta-depth cap per timestamp. Defaults to {@link DEFAULT_DELTA_CAP}. */
  deltaCap?: number;
  /** Maximum processed events in one `run()`/`runUntil()` call. Defaults to {@link DEFAULT_EVENT_BUDGET}. */
  eventBudget?: number;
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

interface FrozenLoop {
  readonly nets: string[];
  readonly savedValues: Map<string, Val>;
  readonly diagnostic: Diagnostic;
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
  private readonly frozenLoops: FrozenLoop[] = [];
  private readonly diagnosticsList: Diagnostic[] = [];

  private readonly queue = new MinHeap<Event>(eventCmp);
  private seqCounter = 0;
  private gateCounter = 0;
  private inited = false;
  private horizon = 0;

  private readonly deltaCap: number;
  private readonly eventBudget: number;

  constructor(options: KernelOptions = {}) {
    const deltaCap = options.deltaCap ?? DEFAULT_DELTA_CAP;
    if (!Number.isInteger(deltaCap) || deltaCap < 1) {
      throw new DairaError('E_BAD_VALUE', `deltaCap must be a positive integer; got ${String(deltaCap)}`);
    }
    const eventBudget = options.eventBudget ?? DEFAULT_EVENT_BUDGET;
    if (!Number.isInteger(eventBudget) || eventBudget < 1) {
      throw new DairaError(
        'E_BAD_VALUE',
        `eventBudget must be a positive integer; got ${String(eventBudget)}`,
      );
    }
    this.deltaCap = deltaCap;
    this.eventBudget = eventBudget;
  }

  /** Current diagnostics; `W_OSCILLATION` is removed when its loop unfreezes. */
  get diagnostics(): readonly Diagnostic[] {
    return this.diagnosticsList;
  }

  /** True when oscillation detection currently has a frozen loop. */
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
    let processed = 0;
    for (;;) {
      const top = this.queue.peek();
      if (top === undefined) break;
      if (limitTime !== undefined && top.time >= limitTime) break;
      const event = this.queue.pop()!;
      processed += 1;
      if (processed > this.eventBudget) {
        throw new DairaError('E_SIM_LIMIT', `run event budget (${this.eventBudget}) exceeded`);
      }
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
      if (this.frozenLoops.length > 0) {
        this.unfreezeReachableFrom(event.net, event.time, event.delta + 1);
      }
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
    if (delta >= this.deltaCap && !this.handleDeltaCap(net)) return;
    const deps = this.dependents.get(net);
    if (deps === undefined) return;
    for (const out of deps) {
      this.queue.push({ kind: 'eval', net: out, time, delta, seq: this.seqCounter++ });
    }
  }

  /**
   * Called when delta depth reaches the cap while propagating from `net`.
   * Acyclic nets keep propagating (returns true). Cycle nets are frozen with
   * their whole strongly connected component at X (returns false).
   */
  private handleDeltaCap(net: string): boolean {
    if (this.oscillatingNetsSet.has(net)) return false;
    const loop = this.findLoop(net);
    if (loop === undefined) return true;
    this.freezeLoop(loop);
    return false;
  }

  /**
   * Lazily find the feedback loop containing `start`: nodes reachable forward
   * from `start` (through dependents) that can also reach `start` backward
   * (through gate inputs). Returns undefined when no cycle returns to `start`.
   */
  private findLoop(start: string): Set<string> | undefined {
    const forward = new Set<string>();
    const forwardStack = [...(this.dependents.get(start) ?? [])];
    while (forwardStack.length > 0) {
      const current = forwardStack.pop()!;
      if (forward.has(current)) continue;
      forward.add(current);
      for (const next of this.dependents.get(current) ?? []) {
        if (!forward.has(next)) forwardStack.push(next);
      }
    }
    if (!forward.has(start)) return undefined;

    const backward = new Set<string>([start]);
    const backwardStack = [start];
    while (backwardStack.length > 0) {
      const current = backwardStack.pop()!;
      const gate = this.gates.get(current);
      if (gate === undefined) continue;
      for (const input of gate.inputs) {
        if (!backward.has(input)) {
          backward.add(input);
          backwardStack.push(input);
        }
      }
    }

    const loop = new Set<string>();
    for (const net of forward) {
      if (backward.has(net)) loop.add(net);
    }
    return loop.size > 0 ? loop : undefined;
  }

  private freezeLoop(loop: Set<string>): void {
    const loopNets = [...loop].sort();
    const savedValues = new Map<string, Val>();
    for (const net of loopNets) {
      savedValues.set(net, this.currentValue(net));
      this.oscillatingNetsSet.add(net);
      this.values.set(net, 'X');
    }
    for (const net of loopNets) {
      this.freezeAndPropagate(net);
    }
    const diagnostic: Diagnostic = {
      code: 'W_OSCILLATION',
      message: `Delta-depth cap (${this.deltaCap}) exceeded; feedback loop [${loopNets.join(', ')}] frozen at X.`,
      nets: [...loopNets],
    };
    this.frozenLoops.push({ nets: loopNets, savedValues, diagnostic });
    this.diagnosticsList.push(diagnostic);
  }

  /**
   * Unfreeze frozen loops reachable from a changed primary input. Each
   * unfrozen loop's warning is removed, its pre-freeze values are restored,
   * and every net in the loop is scheduled for re-evaluation (X is a fixed
   * point, so re-evaluating from X could never detect ongoing oscillation).
   */
  private unfreezeReachableFrom(net: string, time: number, delta: number): void {
    const reachable = new Set<string>();
    const stack = [...(this.dependents.get(net) ?? [])];
    while (stack.length > 0) {
      const current = stack.pop()!;
      if (reachable.has(current)) continue;
      reachable.add(current);
      for (const next of this.dependents.get(current) ?? []) {
        if (!reachable.has(next)) stack.push(next);
      }
    }
    for (let i = this.frozenLoops.length - 1; i >= 0; i -= 1) {
      const frozen = this.frozenLoops[i]!;
      if (!frozen.nets.some((loopNet) => reachable.has(loopNet))) continue;
      for (const loopNet of frozen.nets) {
        this.oscillatingNetsSet.delete(loopNet);
        const saved = frozen.savedValues.get(loopNet);
        if (saved !== undefined) this.values.set(loopNet, saved);
      }
      const diagIndex = this.diagnosticsList.indexOf(frozen.diagnostic);
      if (diagIndex !== -1) this.diagnosticsList.splice(diagIndex, 1);
      this.frozenLoops.splice(i, 1);
      for (const loopNet of frozen.nets) {
        this.queue.push({ kind: 'eval', net: loopNet, time, delta, seq: this.seqCounter++ });
      }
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
