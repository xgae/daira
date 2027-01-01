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
- D-13: Oscillation detection is always on (`oscillationDetection` option removed). When a primary input changes, frozen loops reachable from that input unfreeze and re-evaluate; unrelated loops stay frozen. Required check: `Q = NAND(EN, Q)` seeded 0 freezes at X for `EN=1`, then resolves to 1 with `oscillating=false` when `EN=0` (T-0005, human decision A2).
- D-14: The AND demo is side-effect-free on import: `runAndDemo(kernel?)` builds the netlist and drives all four rows through the real kernel, `printAndCheck(result, log?)` logs every line then throws `DairaError('E_DEMO_MISMATCH')` when `ok` is false, and `demo-main.ts` calls `main()` so `npm run demo` exits non-zero on mismatch. No `process` reference in source (T-0007).
- D-15: Human approval (2026-12-27): "If #8's CI check is green, merge #8 with a merge commit (not squash, not rebase). If any of #1 to #7 stays open, close it with a comment saying it is included in #8. If #8 is already merged, skip this." PR #8 was green and merged as merge commit `56f5cc9`; PRs #1–#7 were already merged, so no close comments were needed. Git `user.name` in this repo is `Fajer Abedalnabie`, keeping `xgae@users.noreply.github.com`.
- D-16: Kernel run-state fixes (T-0008): `eventBudget` applies per `run()`/`runUntil()` call; unfreezing a loop removes its `W_OSCILLATION` diagnostic, restores pre-freeze net values, and schedules every net in that loop for re-evaluation (X is a fixed point, so re-evaluation must start from the saved state to detect ongoing oscillation). Actions bumped to checkout v7.0.1 (`3d3c42e5…`) and setup-node v7.2.0 (`8fccf151…`), SHAs verified via GitHub release/ref API and git ls-remote.

### D-17 — Official competition build (2026-12-31)

Fajer confirmed “its seprated and standalone from the actual real project” and “OK to begin Step 2”.
R0 ended at PR #9. The competition milestone is the first part of R1. D-02 remains the record of R0.
The standalone prototypes stay local. Use the official TypeScript kernel for every result, including grading and printing.
Ship one offline Arabic HTML file first. Additional targets are portable and installed Windows EXE, Debian .deb, Arch Linux packages and signed Android APK.
Use the same engine across targets. Measure smaller packaging options before choosing a desktop runtime or adding dependencies.

### D-18 — Reviewed merges (2026-12-31)

Fajer requested “CI green” and “merge yourself when you 100% sure about your work”.
This supersedes D-08's human-only merge rule for the lead agent during an active session.
Only merge the exact reviewed commit through a protected PR after independent review, local acceptance checks and required CI pass. Recheck after changes.
The agent must stop on unresolved issues. Review never grants permission to bypass protections or publish a chapter tag.
Each PR gets a screenshot, test instructions and a short explanation for Fajer. Unattended runners cannot merge.

### D-19 — Legacy workflow research (2026-12-31)

Fajer requested “some inspiration and critical ideas” for a complete classroom replacement.
Study observable workflows, error handling and compatible user-owned files under Master §§3 and 21.
Write behaviour specifications separately. Implement original code, wording, art and fixtures from those specifications.
Keep licensed software, private files and screenshots out of distributed material. Preserve licensing and protection boundaries.
Assess instruments in later releases against actual classroom tasks. The competition remains focused on digital logic.

### D-20 — Native applications alongside offline HTML (2026-12-31)

Fajer requested “linux debian and arch. android apk . windows exe, all native with thier native programming launge”.
This supersedes the wrapper option in D-17 and the TypeScript-only scope of D-01 for native development. A packaged web view would fail the native requirement.
Plan C++ with Win32 for Windows, C++ with a Linux desktop UI for Debian and Arch, and Kotlin with Android views. Evaluate toolkit licences, accessibility, Arabic shaping and memory on real devices before adding dependencies.
Keep TypeScript in `packages/core` as the working reference. Prototype one portable C++ core for native targets and a WebAssembly build embedded in the HTML. Keep the public API stable. No engine migration until the same contract tests pass on every target.
Use one circuit schema, bilingual resources, original exercise data and grading rules. Reject releases with differences in outputs, diagnostics, saved circuits, printed values or scoring. No separate simulator per platform.

### D-21 — School machines and browser coverage (2026-12-31)

Fajer specified “brave/helium browser”, “i5 4th gen dell optiplex 3020”, “intel quad or dual core” and “i5 6th gen U , i5 8th gen U, 8gb ram and nvme”.
Keep Edge and Chrome coverage. Include integrated graphics and a separate low-end graphics card where available. No discrete GPU requirement. Hardware descriptions are owner reports, not benchmark results.
Test the same offline file on each browser and record actual versions. Prioritize a dual-core machine and integrated graphics. Record missing machines as unverified.
Use 64 independent oscillating gates as a stress case in addition to ordinary student work. It exercises isolation and recovery with room under the default event budget. It is neither a product limit nor a measure of rendering speed.

### D-22 — Historical demos (2026-12-31)

Fajer authorized “upload those demo/beta versions to the repo but seprated”. This narrow exception updates D-17.
Publish the original verified 0.7.0 beta and 1.1.1 ZIPs with checksums as historical GitHub prerelease assets, separate from the official source and release sequence.
The original 1.1 folder only redirects to its sibling 1.1.1 folder. Preserve that link and explain it. No distinct 1.1 simulator was found.
Keep this archive off Latest. No chapter tag, product endorsement or claim of current test coverage. Never commit the prototype tree, private materials, QA captures, saved work or extracted textbook.

### D-23 — Classroom review timing (2026-12-31)

Fajer instructed “Build the interactive editor now and move the 3 teachers review to before classroom release.”
Teachers are currently unavailable. Use the reviewed design plan for the development build and let Fajer try it now.
Before classroom release, collect three independent reviews from real teachers, record anonymised observations and resolve any blocking feedback.
Preserve the separate timed first-use test and full chapter walkthrough. All teacher evidence remains pending until actually collected.

### D-24 — First editor controls (2026-12-31)

Fajer requested “no heavy new libraries” and delegated current layout decisions.
For the first competition editor, use native HTML controls with strict TypeScript instead of adding React for this small panel set.
Keep the Canvas 2D schematic, worker isolation and offline file from §5. No new runtime dependency or external assets.
Reassess React when the larger instrument and dialog set needs it. This limited exception to §5 D-02 does not change native targets.

### D-25 — One editor in native hosts (2027-01-01)

Fajer requested “the UI/theme system can ship inside native wrappers” and “native installs for iOS, Android, Linux, and Windows”.
This replaces D-20's wrapper prohibition and proposed second engine. Use native install projects with OS controls for integration and bundle the exact offline editor, including its worker, for all four systems. Keep the standalone HTML.
Fajer requested “Do NOT break existing Vitest suites or couple simulation ticks to UI themes/layouts.” Advance the appearance subset of E11 to R1 before the next exercise.
Independently select data-theme (lab-bench, midnight-navy, phosphor, daylight-classroom), data-layout (studio or focus) and control shape. Preferences never enter circuit documents or worker messages.
Only the 14 local crops inform the design. Keep signals, contrast and right-to-left accessibility above decorative effects. Host support remains unverified until packaged and tested on each platform.
