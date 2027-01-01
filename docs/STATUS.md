# DAIRA status

**Release:** R0 complete. Preparing the official competition build.
**State:** R1 editor preview with selectable drawings and panels. Open `dist/DAIRA.html` from disk. [Controls, file audit and native plan](FEATURES.md).
**Last updated:** 2027-01-01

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

- [x] T-0014 (#15) tested 64 independent loops and a 200-gate switch. [Development measurements](MANUAL_QA.md). Day 3 started at `b0f589a` with 150 tests passing.
- [x] T-0015 (#16) mapped all seven [Chapter 1 exercises](curriculum-map.md), 26 gate rows and checklist roles. [CI](https://github.com/xgae/daira/actions/runs/52962452634).
- [x] T-0016 (#17) added the [design plan](design/DESIGN_PLAN.md) and [Arabic review sheet](design/teacher-review.html). Printed to one A4 page locally. [CI](https://github.com/xgae/daira/actions/runs/52964322526).
- [x] T-0017 (#18) compiled pin connections into kernel nets and resolved shared outputs. Independent review caught the agreeing-driver case. [CI](https://github.com/xgae/daira/actions/runs/52965136518).
- [x] T-0018 (#19) generated truth rows for up to eight selected switches and multiple indicators. The student's switch positions are preserved. [CI](https://github.com/xgae/daira/actions/runs/52965593803).
- [x] T-0019 (#20) packaged the engineering report. Last verified code `b5d2eaa`. Local and [merged CI](https://github.com/xgae/daira/actions/runs/52966352911) passed 180 Vitest, 2 Node package and 2 offline tests.
- [x] T-0020 to T-0021 (#21–22) recorded Day 3 and moved three teacher reviews to the classroom release gate under D-23. Day 4 began with 184 tests passing at `f731d5d`.
- [x] T-0022 to T-0025 (#23–26) added an Arabic and English editor, circuit history, wiring, seven gate types, digital indicators and automatic tables using the real worker. [CI](https://github.com/xgae/daira/actions/runs/52992727563).
- [x] T-0026 (#27) fixed selected wire ends, overlapping gate input lanes and cropped return wires. `npm run check` passed 205 tests locally. [Merged CI at 0285515](https://github.com/xgae/daira/actions/runs/52993551083) passed. [Browser results](FEATURES.md#editor-test-evidence).
- [x] T-0028 to T-0033 (#29–34) added independent themes, shapes, Studio, Focus, bilingual commands, signal traces and native staging. Baseline at `053fb0c` passed 205 tests. `npm run check` passed 217. [Merged build 683d4cd](https://github.com/xgae/daira/actions/runs/53065653731). [Brave and Chrome checks](FEATURES.md#workspace-test-evidence).
- [x] T-0035 to T-0040 (#36–41) added seven drawings, six panel designs, a live seven-gate board and repeatable browser checks. Tests increased from 217 at `387cc5b` to 225 at [4839e80](https://github.com/xgae/daira/actions/runs/53189365432). [Brave and Chrome evidence](FEATURES.md#circuit-drawing-test-evidence).

## In progress
- Preview only. Closing or refreshing loses edits. Table generation requires a complete combinational circuit with one to eight switches and at least one indicator.

## Next
1. Write original exercise 1-1 instructions and independent acceptance tests. Check incorrect wiring, correct work and loss of a pass after editing.
2. Follow with the A4 checklist, then exercises 1-2 to 1-7. Keep teacher scoring separate from automatic rows 2 and 5.

## Known issues / not verified
- Extract cycle detection from the growing kernel in a separate card. The 64-loop stress case is longer than a frame on the development laptop. Keep it off the UI thread.
- `kernel.test.ts` is 376 lines; keep new tests in new files.
- PR #1 predates the CI workflow.
- [School trials](MANUAL_QA.md), this redesign in Helium and Edge, USB, traffic capture and native apps remain unverified. Dense wires may overlap. Manual bends, rotation and group editing remain.
- One local check during T-0016 exceeded five seconds on the 600,000-toggle test. It passed in isolation and on subsequent full checks without timeout or test changes. Monitor on slower machines.

## Needs the human
- Before classroom release, three real teachers should review the working editor. The [teacher worksheet](design/teacher-review.html) can guide the interviews. All three are pending.
- Competition submission date is still unknown. This does not block engineering.
