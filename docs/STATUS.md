# DAIRA status

**Release:** R0 complete. Preparing the official competition build.
**State:** R1 in development. PRs #1–#14 merged. The historical archive is separate from all official builds.
**Last updated:** 2026-12-31

## Baseline
- Windows, Node v22.24.0, npm 10.9.9, git 2.56.1; `engines.node` `>=22`; `.npmrc` `engine-strict=true`.
- Commit identity: Fajer Abedalnabie <xgae@users.noreply.github.com>; remote `origin` = `https://github.com/xgae/daira.git`.

## Done
- [x] R0 skeleton (`bb79647`).
- [x] T-0001 + T-0001b + T-0002..T-0007 (PRs #1–#8, merged as merge commit `56f5cc9`): kernel, 4-valued gates, validation, loop-aware cap/budget, always-on oscillation/unfreeze, complete gate tables, demo mismatch exit, Ubuntu CI.
- [x] T-0008 kernel run-state fixes (`agent/T-0008-kernel-run-state`):
  - A: `eventBudget` applies per `run()`/`runUntil()` call; 600,000 toggles succeed; tiny-budget runaway still throws `E_SIM_LIMIT`.
  - B: unfreeze removes that loop's `W_OSCILLATION`; NAND enable ring, 50 on/off cycles: end off = 0 diagnostics, end on = 1.
  - C: unfreeze restores pre-freeze values and re-evaluates every loop net; `G=OR(EN,B)`, `Q=NAND(G,Q)`, `B=1`, `EN` 1→0 gives `Q=X`, `oscillating=true`.
  - new `kernel-run-state.test.ts` (5 tests); `npm run check`: typecheck + **130/130 pass** (7 files).
  - mutations: lifetime budget failed 1 test; keep stale warning failed 2; skip loop re-eval failed 1; all restored green.
  - CI actions pinned to checkout v7.0.1 (`3d3c42e5…`) and setup-node v7.2.0 (`8fccf151…`); `AGENTS.md` adds `Simple words for Fajer` report header.
- [x] T-0008 merged via #9 (`80afcae`). Local `npm run check` passed 125/125 before sync and 130/130 after sync. [CI](https://github.com/xgae/daira/actions/runs/52316235922) passed 130/130.

- [x] T-0009 (#10) excludes standalone demos and private files. CI checks the Git index. Main requires a PR and passing CI.
- [x] T-0010 (#11) records the independent competition build, reviewed merges and platform plan in D-17 to D-19.

- [x] T-0011 (#12) corrected false oscillation warnings and stale outputs. Baseline for Day 2 was `f2348cd`, 146 tests passed.
- [x] T-0012 (#13) made `@daira/core` importable. [Merged CI](https://github.com/xgae/daira/actions/runs/52959935863) passed 146 Vitest and 2 Node tests.
- [x] T-0013 (#14) set the native targets, classroom devices and browser matrix in D-20 to D-22. [Merged CI](https://github.com/xgae/daira/actions/runs/52960360713) passed.
- [x] [Standalone archive](https://github.com/xgae/daira/releases/tag/archive-standalone-demos) contains unchanged 0.7.0 beta and 1.1.1 ZIPs, the 1.1 redirect and checksums. All four GitHub asset hashes matched. Prerelease, excluded from Latest.

## In progress
- T-0014 verifies 64 independent loops and a 200-gate switch. Both targeted tests passed. See [device checks and measured Node results](MANUAL_QA.md).

## Next
1. Map Chapter 1 exercises and the checklist to the private textbook. Only independently written data may enter Git.
2. Plan the Arabic editor and test the official offline artifact on the §18.1 device matrix.

## Known issues / not verified
- Extract cycle detection from the growing kernel in a separate card. The 64-loop stress case is longer than a frame on the development laptop. Keep it off the UI thread.
- `kernel.test.ts` is 376 lines; keep new tests in new files.
- PR #1 predates the CI workflow.
- The official app has no HTML or native release yet. Brave, Helium, Edge, Chrome, native parity and school device performance remain unverified.

## Needs the human
- Competition submission date is still unknown. This does not block engineering.
