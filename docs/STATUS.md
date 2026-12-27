# DAIRA status

**Release:** R0 — private walking skeleton  
**State:** T-0001 kernel verified; T-0001b Node engines + CI; T-0002 values/heap; T-0003 validation; T-0004 loop-aware cap + budget; T-0005 always-on + unfreeze; T-0006 complete gate tables; T-0007 demo exit handling complete (125/125 tests).  
**Last updated:** 2026-12-25

## Baseline
- Environment: Windows, Node **v22.22.0**, npm 10.9.4, git 2.56.1.
- `engines.node` is now `>=22` (D-09); `.npmrc` keeps `engine-strict=true`. `npm ci` succeeds on Node 22.22.0 (38 packages, 0 vulnerabilities).
- Remote: `origin` = `https://github.com/xgae/daira.git`; commit identity `xgae <xgae@users.noreply.github.com>`.

## Done
- [x] R0 rules and skeleton (bootstrap `bb79647` on `main`), Master Brief, first Task Card.
- [x] T-0001 kernel + gates + known-answer tests + AND demo (commit `8596933` on `agent/T-0001-fajer`, PR #1 open):
  - files `values.ts`, `priority-queue.ts`, `kernel.ts`, `demo.ts`, `kernel.test.ts` (32 tests).
  - `npm run check`: typecheck + 32/32 pass.
  - mutation: AND row 10 flipped → exactly 2 tests failed; restored → green.
  - `npm run demo`: prints four-row AND table through real kernel, self-check OK.
- [x] T-0001b Node engines + CI (branch `agent/T-0001b-node-ci`):
  - `package.json` and lockfile root engines `node: ">=22"`; `.github/workflows/ci.yml` runs ubuntu-latest, Node 22, `npm ci`, `npm run check` (actions pinned by full SHA).
  - `npm ci` on Node v22.22.0: 38 packages, 0 vulnerabilities.
  - `npm run check`: typecheck + 32/32 pass.
- [x] T-0002 values + heap comparator (branch `agent/T-0002-values`):
  - new `errors.ts` (`DairaError` with typed codes); `values.ts` adds `resolveDrivers()` and arity validation (`E_BAD_ARITY`); `MinHeap` requires a comparator.
  - new `values.test.ts` (34 tests: hand-written resolution table, arity matrix, wrong-case canary); renamed the two misleading driver tests in `kernel.test.ts` (377 lines, non-replaced assertions kept).
  - `npm run check`: typecheck + **67/67 tests pass** (2 files).
  - mutation: `0+1 → 0` in `resolveDrivers` failed exactly 4 intended tests; restored → green 67/67.
- [x] T-0003 kernel validation (branch `agent/T-0003-kernel-validation`):
  - `kernel.ts`: duplicate/colliding names (`E_DUPLICATE_NET`), topology frozen after first run/runUntil (`E_TOPOLOGY_FROZEN`), gate arity at registration, `deltaCap` positive integer (`E_BAD_VALUE`), time horizon validation (`E_BAD_TIME`), value validation (`E_BAD_VALUE`), unknown primary (`E_UNKNOWN_NET`).
  - new `kernel-validation.test.ts` (37 tests, code-based assertions); all existing tests kept.
  - `npm run check`: typecheck + **104/104 tests pass** (3 files).
  - mutation: disabled topology-freeze guard; exactly 2 intended tests failed; restored → green 104/104.
- [x] T-0004 loop-aware cap + event budget (branch `agent/T-0004-oscillation`):
  - `kernel.ts` lazily finds loop SCC via forward ∩ backward reachability at cap; acyclic chains propagate past cap; loop nets freeze at X and downstream controlling values resolve; `DEFAULT_EVENT_BUDGET = 1_000_000` throws `E_SIM_LIMIT`; invalid budget `E_BAD_VALUE`.
  - new `kernel-oscillation.test.ts` (8 tests incl. reverse-registered 6-NOT chain, 3-inverter ring, downstream AND/OR, budget); all existing tests kept.
  - `npm run check`: typecheck + **112/112 tests pass** (4 files).
  - mutation: bypassed `findLoop` in `handleDeltaCap`; 5 intended tests failed across oscillation+existing kernel tests; restored → green 112/112.
- [x] T-0005 always-on oscillation + unfreeze (branch `agent/T-0005-unfreeze`):
  - removed `oscillationDetection` option; detection always on; frozen loop groups tracked; primary input change unfreezes only reachable frozen loops; diagnostics push per oscillation episode.
  - replaced detection-off test in `kernel.test.ts` (376 lines); added NAND `Q=NAND(EN,Q)` unfreeze flow and unrelated-loop-stays-frozen test in `kernel-oscillation.test.ts`.
  - `npm run check`: typecheck + **114/114 tests pass** (4 files).
  - mutation: disabled `unfreezeReachableFrom` call; NAND unfreeze test failed (1); restored → green 114/114.
- [x] T-0006 complete gate tables (branch `agent/T-0006-gate-tables`):
  - new `gates-tables.test.ts` (8 tests): hand-written AND-2, OR-2, NOR-4, NAND-4, XNOR-4 tables; XNOR = NOT(XOR) cross-check for widths 2, 3, 4 with hand tables.
  - `npm run check`: typecheck + **122/122 tests pass** (5 files).
  - mutation: changed XNOR parity to odd in `values.ts`; `npx vitest run packages/core/test/gates-tables.test.ts` failed exactly 4 intended tests (XNOR-4 + 3 cross-checks); restored; `npm run check` green 122/122.
- [x] T-0007 demo exits non-zero on MISMATCH (branch `agent/T-0007-demo-exit`):
  - refactored `demo.ts` into side-effect-free `runAndDemo(kernel?)`, `printAndCheck(result, log?)` (throws `DairaError('E_DEMO_MISMATCH')` after printing all lines), and `main()`; added `demo-main.ts` entry point; `package.json` demo script runs `dist/demo-main.js`.
  - new `demo.test.ts` (3 tests: real four-row table through kernel, success does not throw, failing `settledValue` subclass triggers `E_DEMO_MISMATCH` and still prints).
  - `npm run check`: typecheck + **125/125 tests pass** (6 files).
  - CLI: `npm run demo` prints table and exits 0; failure subclass and card's inline `printAndCheck({lines:['x'], ok:false})` both exit 1 with `E_DEMO_MISMATCH`.
  - mutation: disabled mismatch throw (`if (false && !result.ok)`); `npx vitest run packages/core/test/demo.test.ts` failed exactly 1 intended test; restored; `npm run check` green 125/125.
- [x] Remediation cards T-0001b, T-0002..T-0007 written in `tasks/` and indexed before implementation.

## In progress
- (none) — remediation sequence T-0001b, T-0002..T-0007 implemented and pushed as stacked PRs; awaiting human merge.

## Next
1. Human merges PR #1..#7 and the T-0007 PR in order (agent never self-merges).

## Known issues / not verified
- CI workflow has run green on GitHub for the T-0001b and T-0002..T-0007 PRs (#2..#8); PR #1 predates the workflow. Local checks also pass.
- `packages/core/package.json` `main` points to missing `dist/index.js` (out of card scope; do not add in R0).
- `kernel.test.ts` is 376 lines (shrunk from 421); do not grow it (new tests go in new files).
- CI emits a non-failing Node 20 deprecation annotation: pinned `actions/checkout@11bd7190` and `actions/setup-node@49933ea5` are forced onto Node 24 by GitHub. Consider a pinned action major bump in a future card.
- Remediation branches are stacked on the previous card until PRs merge in order.

## Needs the human
- Merge PR #1 (`agent/T-0001-fajer`) and each stacked remediation PR in order (agent never self-merges).
