# DAIRA status

**Release:** R0 — private walking skeleton  
**State:** PRs #1–#8 merged; T-0008 kernel run-state fixes done locally (130/130 tests), PR pending.  
**Last updated:** 2026-12-27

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

## In progress
- T-0008 PR awaiting human review/merge (agent will not self-merge).

## Next
1. Human reviews and merges the T-0008 PR once its CI check is green.
2. Next R0/R1 card after merge.

## Known issues / not verified
- `packages/core/package.json` `main` points to missing `dist/index.js` (out of card scope; do not add in R0).
- `kernel.test.ts` is 376 lines; keep new tests in new files.
- PR #1 predates the CI workflow.
- T-0008 GitHub Actions run is green on PR #9 (checkout v7.0.1 + setup-node v7.2.0); local checks are green.

## Needs the human
- Review and merge the T-0008 PR; no action needed on PR #1–#8.
