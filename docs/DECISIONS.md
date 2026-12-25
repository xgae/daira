# Decision log

One-line index of decisions. The controlling specification is `docs/MASTER_PROMPT.md`; change a decision only through a documented ADR as required by that brief.

- D-01: Strict TypeScript, Node.js 22 LTS, npm workspaces, Vitest, and Vite are the approved project stack (Master Brief §5).
- D-02: R0 is limited to the event-driven digital kernel, gates, tests, and console demo (Master Brief §11).
- D-03: `packages/core` stays independent of browser and DOM APIs (Master Brief §6.1 and §5).
- D-04: Human commits use each contributor's own GitHub noreply identity; no AI co-author trailer by default (Master Brief §16.5).
- D-05: Oscillation tests use a **seeded** self-inverting loop (`gate('NOT', ['U1'], 'U1')` + `seed('U1', 0)`). From X power-up every R0 loop settles (X is a fixed point of all gates), so a genuine oscillator requires a known 0/1 seed. The kernel therefore exposes `seed(net, value)` as the power-up value of a gate-output net (T-0001).
- D-06: The "deliberately wrong table" requirement is satisfied by the `WRONG_AND_4X` fixture (4-input AND, row 10 flipped to 1) embedded in the test file as a mutation canary, plus a real break/restore run recorded in `docs/STATUS.md`. No separate TEST_PLAN.md in R0 (T-0001).
- D-07: Auto-generated gate net names (`U1`, `U2`, …) must never collide with existing gate outputs or primary inputs; the kernel skips taken names (T-0001 bug found and fixed by the known-answer tests).
- D-08: The public GitHub remote is `xgae/daira` (created via `gh repo create`), agreed by the human; agent branches are pushed there and merged by a human (T-0001 session).
- D-09: Node `engines` relaxed to `>=22` (no patch pin or upper bound) and a minimal Ubuntu CI workflow runs `npm ci` + `npm run check` with actions pinned by full SHA; replaces the temporary T-0001 patch-pin workaround (T-0001b, human decision A5).
- D-10: Multi-driver resolution is `resolveDrivers`: Z neutral, empty/all-Z → Z, `0+1` → X, and X with any non-Z driver → X; R0 kernel nets stay single-driver (tied outputs deferred to R1). Gate arity is validated in `evaluateGate`/`gate()` (`NOT`=1, others 2–4) throwing `DairaError('E_BAD_ARITY')`; `MinHeap` requires an explicit comparator (T-0002, human decisions A1/A4).
- D-11: Kernel topology is mutable only before the first `run`/`runUntil` (`gate`/`primaryInput`/`seed` then throw `E_TOPOLOGY_FROZEN`; `setInput` is the only runtime mutation). Duplicate/colliding net names throw `E_DUPLICATE_NET`; invalid `deltaCap`/values throw `E_BAD_VALUE`; non-finite, negative, or past times throw `E_BAD_TIME`; unknown primary throws `E_UNKNOWN_NET` (T-0003, human decisions A3/A4).
- D-12: Reaching `deltaCap` lazily tests whether the propagating net is on a feedback cycle (forward reachability via dependents ∩ backward reachability via gate inputs; no precomputed SCCs). Acyclic chains keep propagating past the cap; cycle nets are frozen at X with downstream controlling values re-evaluated. A global `eventBudget` (default 1,000,000 processed events) throws `E_SIM_LIMIT` (T-0004, human decision A2).
