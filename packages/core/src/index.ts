/** Public simulation API. Consumers construct circuits through DigitalKernel. */
export {
  DEFAULT_DELTA_CAP,
  DEFAULT_EVENT_BUDGET,
  DigitalKernel,
  type Diagnostic,
  type KernelOptions,
} from './kernel.js';
export { resolveDrivers, type GateKind, type Val } from './values.js';
export { DairaError, type DairaErrorCode } from './errors.js';
export * from './digital-circuit.js';
