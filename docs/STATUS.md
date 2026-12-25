# DAIRA status

**Release:** R0 — private walking skeleton  
**State:** T-0001 kernel verified (32/32 tests); T-0001b relaxed Node engines to `>=22` and added Ubuntu CI; remediation cards T-0002..T-0007 queued.  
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
- [x] Remediation cards T-0001b, T-0002..T-0007 written in `tasks/` and indexed before implementation.

## In progress
- [ ] Remediation sequence T-0002..T-0007 (next: T-0002 values arity / resolution / heap comparator).

## Next
1. Execute T-0002, T-0003, T-0004, T-0005, T-0006, T-0007 in order (branches stacked until merged).
2. Human merges PR #1 and each remediation PR (agent never self-merges).

## Known issues / not verified
- CI workflow has not run on GitHub yet (it will on push/PR); local checks pass.
- `packages/core/package.json` `main` points to missing `dist/index.js` (out of card scope; do not add in R0).
- `kernel.test.ts` is 421 lines; do not grow it (new tests go in new files).
- Remediation branches are stacked on the previous card until PRs merge in order.

## Needs the human
- Merge PR #1 (`agent/T-0001-fajer`), then the remediation PRs as they open.
