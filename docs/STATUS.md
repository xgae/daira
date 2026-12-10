# DAIRA status

**Release:** R0 — private walking skeleton  
**State:** T-0001 kernel implemented and verified on Fajer's machine; demo prints the AND truth table through the real kernel.  
**Last updated:** 2026-12-10

## Baseline
- Environment on Fajer's Windows machine: Node **v22.22.0**, npm 10.9.4, git 2.56.1.
- **Engine mismatch (recorded, not changed):** the repo pins `engines: node >=22.23.5 <23` and `.npmrc` sets `engine-strict=true`, so plain `npm install` fails with EBADENGINE on Node 22.22.0. Workaround used: `npm install --engine-strict=false` (38 packages, 0 vulnerabilities). `package-lock.json` was committed in the bootstrap commit; use `npm ci` for later installs. Do not change `engines`/`.npmrc` without an ADR.
- Baseline `npm run check` was green before implementation (typecheck + vitest, no tests yet).

## Done
- [x] R0 repository rules and minimal package skeleton prepared (bootstrap commit `bb79647` on `main`).
- [x] Master Brief copied to `docs/MASTER_PROMPT.md`.
- [x] First R0 Task Card drafted.
- [x] `packages/core/src/values.ts` — 4-valued gate evaluators (NOT/AND/OR/XOR/NOR/NAND/XNOR) with controlling-value and X/Z semantics.
- [x] `packages/core/src/priority-queue.ts` — `MinHeap` with caller-supplied comparator; event key `(time, delta, seq)` gives deterministic insertion-order tiebreak.
- [x] `packages/core/src/kernel.ts` — event-driven `DigitalKernel`: `primaryInput`, `gate` (auto- or explicit naming, collision-safe), `setInput`, `seed` (gate-output power-up value), `run`/`runUntil`, `settledValue`, `oscillating`, `oscillatingNets`, `diagnostics`. Delta cap counts **delta depth**, not event count; cap exceeded + detection on → freeze loop nets at `X`, record `W_OSCILLATION`, downstream controlling values still resolve (`AND(X,0)=0`).
- [x] `packages/core/test/kernel.test.ts` — 32 known-answer tests written **before** implementation: hand-derived tables for all 7 gates (2/3/4-input), X/Z and controlling-value cases, mutation canary (`WRONG_AND_4X`, row 10 flipped), oscillation/delta-cap tests, MinHeap ordering tests, determinism tests, demo-shaped API test.
- [x] `packages/core/src/demo.ts` — builds an AND netlist and drives all four two-input rows through the kernel one per time step; prints the table. No direct gate-evaluator calls.
- [x] `npm run check` green: typecheck + **32/32 tests pass**.
- [x] Mutation run: deliberately broke AND (4-input row `[0,1,0,1]` → wrongly 1, matching `WRONG_AND_4X[10]`), `npx vitest run` failed exactly 2 tests (`AND, 4 inputs` table + mutation canary) for the intended reason; restored, re-ran green (32/32).
- [x] `npm run demo` prints the AND truth table and self-checks it:
  ```
  AND truth table (driven through the event-driven kernel):
    A  B  |  AND
    0  0  |  0
    0  1  |  0
    1  0  |  0
    1  1  |  1

  OK — all four rows match the expected AND table.
  ```

## In progress
- [ ] Push T-0001 work to the GitHub remote and complete the human commit step.

## Next
1. Commit T-0001 on `agent/T-0001-fajer` as `xgae <xgae@users.noreply.github.com>`; open the pull request (a human merges, not the agent).
2. Later sessions: decide the Node 22 EOL ADR; probe FreeLLMAPI/OpenCode tool-calling.

## Known issues / not verified
- Engine mismatch: local Node 22.22.0 < pinned 22.23.5; install required `--engine-strict=false`. `npm ci` on this machine would hit the same EBADENGINE; use the same flag or bump the local Node.
- `packages/core/package.json` `main` points to `dist/index.js`, but no `index.ts` exists in R0 (out of card scope; do not add).
- No GitHub Actions workflow exists; do not require a CI status check until one does.
- Node 22 is Maintenance LTS (EOL 2027-04-30); team must decide by ADR whether to move before the v1.0 window.
- Remote/repository creation status: see "Needs the human" below and the commit/push step in In progress.

## Needs the human
- Confirm the GitHub remote to push to (public `xgae/daira` was agreed) and merge the T-0001 pull request.
