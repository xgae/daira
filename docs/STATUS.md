# DAIRA status

**Release:** R0 complete. Preparing the official competition build.
**State:** PRs #1–#9 merged. Standalone prototypes remain local.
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

## In progress
- T-0009 now excludes standalone demos, private drafts and classroom material. CI checks the index before installing dependencies.

## Next
1. Record the approved competition scope and platform roadmap.
2. Cover feedback order and output recovery with failing tests before correcting the kernel.

## Known issues / not verified
- `packages/core/package.json` `main` points to missing `dist/index.js` (out of card scope; do not add in R0).
- `kernel.test.ts` is 376 lines; keep new tests in new files.
- PR #1 predates the CI workflow.
- The official app has no browser build or platform releases yet. Demo builds and tests are separate.

## Needs the human
- Competition submission date is still unknown. This does not block engineering.
