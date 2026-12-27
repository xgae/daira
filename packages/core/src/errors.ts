/**
 * Typed error for the core engine (Master Brief §21: fail loudly, never fall
 * back silently). Callers and tests branch on `code`, not on message text.
 */
export type DairaErrorCode =
  | 'E_BAD_ARITY'
  | 'E_DUPLICATE_NET'
  | 'E_BAD_TIME'
  | 'E_BAD_VALUE'
  | 'E_SIM_LIMIT'
  | 'E_UNKNOWN_NET'
  | 'E_TOPOLOGY_FROZEN'
  | 'E_DEMO_MISMATCH';

export class DairaError extends Error {
  readonly code: DairaErrorCode;

  constructor(code: DairaErrorCode, message: string) {
    super(message);
    this.name = 'DairaError';
    this.code = code;
  }
}
