# Task index

| ID | Task | Owner | Status | Branch |
| --- | --- | --- | --- | --- |
| T-0001 | R0 event-driven kernel, four-state logic, gates, and console demo | Fajer | merged via PR #8 | `agent/T-0001-fajer` |
| T-0001b | Relax Node engine to `>=22` and add minimal CI fast check | Fajer | merged via PR #8 | `agent/T-0001b-node-ci` |
| T-0002 | Value arity validation, driver resolution, required heap comparator | Fajer | merged via PR #8 | `agent/T-0002-values` |
| T-0003 | Kernel validation, duplicate names, topology freeze | Fajer | merged via PR #8 | `agent/T-0003-kernel-validation` |
| T-0004 | Loop-aware delta cap and global event budget | Fajer | merged via PR #8 | `agent/T-0004-oscillation` |
| T-0005 | Always-on oscillation and unfreeze on primary input change | Fajer | merged via PR #8 | `agent/T-0005-unfreeze` |
| T-0006 | Complete gate truth-table known-answer tests | Fajer | merged via PR #8 | `agent/T-0006-gate-tables` |
| T-0007 | Demo exits non-zero on MISMATCH | Fajer | merged via PR #8 | `agent/T-0007-demo-exit` |
| T-0008 | Kernel run-state fixes | Fajer | merged via PR #9 | `agent/T-0008-kernel-run-state` |
| T-0009 | Separate demos and guard private files | Fajer | merged via PR #10 | `agent/T-0009-project-boundary` |
| T-0010 | Official competition scope and release rules | Fajer | merged via PR #11 | `agent/T-0010-competition-scope` |
| T-0011 | Stable feedback and downstream recovery | Fajer | merged via PR #12 | `agent/T-0011-feedback` |
| T-0012 | Public core entry point | Fajer | merged via PR #13 | `agent/T-0012-core-entry` |
| T-0013 | Native apps, school PCs and standalone archive | Fajer | merged via PR #14 | `agent/T-0013-native-plan` |
| T-0014 | Classroom circuit stress and device checks | Fajer | merged via PR #15, device trials pending | `agent/T-0014-classroom-checks` |
| T-0015 | Chapter 1 evidence and checklist map | Fajer | merged via PR #16 | `agent/T-0015-chapter-map` |
| T-0016 | Editor design and teacher review sheet | Fajer | merged via PR #17, interviews pending | `agent/T-0016-editor-plan` |
| T-0017 | Compile digital wiring | Fajer | merged via PR #18 | `agent/T-0017-digital-wiring` |
| T-0018 | Truth tables from connected circuits | Fajer | merged via PR #19 | `agent/T-0018-circuit-tables` |
| T-0019 | Single-file offline engine check | Fajer | merged via PR #20 | `agent/T-0019-offline-check` |
| T-0020 | Day 3 evidence and remaining work | Fajer | merged via PR #21 | `agent/T-0020-day-three` |
| T-0021 | Move teacher feedback to the release gate | Fajer | merged via PR #22 | `agent/T-0021-teacher-review` |
| T-0022 | Circuit editor operations and readings | Fajer | merged via PR #23 | `agent/T-0022-editor-model` |
| T-0023 | Canvas and wire geometry | Fajer | merged via PR #24 | `agent/T-0023-schematic` |
| T-0024 | Bilingual editor controls and live instrument | Fajer | merged via PR #25 | `agent/T-0024-editor-panels` |
| T-0025 | Interactive offline circuit editor | Fajer | merged via PR #26 | `agent/T-0025-interactive-editor` |
| T-0026 | Readable pin connections and editing feedback | Fajer | merged via PR #27 | `agent/T-0026-selection-polish` |
| T-0027 | Day 4 editor checks and release notes | Fajer | merged via PR #28 | `agent/T-0027-editor-evidence` |
| T-0028 | Shared editor and native host requirements | Fajer | merged via PR #29 | `agent/T-0028-workspace-rules` |
| T-0029 | Appearance preferences and signal meanings | Fajer | merged via PR #30 | `agent/T-0029-workspace-contract` |
| T-0030 | Theme-aware symbols and signal scope | Fajer | merged via PR #31 | `agent/T-0030-schematic` |
| T-0031 | Docked Studio and selectable visual profiles | Fajer | merged via PR #32 | `agent/T-0031-studio` |
| T-0032 | Full canvas and floating command palette | Fajer | merged via PR #33 | `agent/T-0032-focus` |
| T-0033 | Native asset configuration and preflight | Fajer | merged via PR #34 | `agent/T-0033-host-contract` |
| T-0034 | Workspace guide and platform audit | Fajer | merged via PR #35 | `agent/T-0034-profile-notes` |
| T-0035 | Schematic contacts, diodes and gate drawings | Fajer | merged via PR #36 | `agent/T-0035-circuit-art` |
| T-0036 | Independent circuit drawing picker | Fajer | merged via PR #37 | `agent/T-0036-drawing-picker` |
| T-0037 | Selectable workspace panel designs | Fajer | merged via PR #38 | `agent/T-0037-panel-designs` |
| T-0038 | Live seven-gate comparison board | Fajer | merged via PR #39 | `agent/T-0038-gate-board` |
| T-0039 | Readable labels at classroom zoom | Fajer | merged via PR #40 | `agent/T-0039-school-zoom` |
| T-0040 | Repeatable offline appearance checks | Fajer | merged via PR #41 | `agent/T-0040-visual-review` |
| T-0041 | Circuit drawing guide and release status | Fajer | merged via PR #42 | `agent/T-0041-drawing-guide` |
| T-0042 | DAIRA circuit ring and icon exports | Fajer | merged via PR #43 | `agent/T-0042-orbital-mark` |
| T-0043 | Live toolbar and tab icons | Fajer | merged via PR #44 | `agent/T-0043-theme-icons` |
| T-0044 | Bilingual GitHub introduction and adaptive mark | Fajer | merged via PR #45 | `agent/T-0044-readme` |
| T-0045 | Show the working editor on GitHub | Fajer | merged via PR #46 | `agent/T-0045-editor-views` |
| T-0046 | Record icon sources and export checks | Fajer | in progress | `agent/T-0046-identity-notes` |

## R1 competition sequence

The first open item is the next card to write and claim. Split any item exceeding the file or line budget before implementation. Record each test result on its card.

| Order | Requirement | Work | Acceptance example |
| --- | --- | --- | --- |
| 1 | S2, S4 | Covered by T-0011 | Stable loops work in either order. When a NAND loop stops at 1, a following inverter reads 0. |
| 2 | S2 | Covered by T-0012 | A clean build can import the package and run all four AND rows with no DOM. |
| 2a | X2, Q2, S2 | Covered by T-0013 and T-0014 | Engine checks are separate from pending real device checks in `docs/MANUAL_QA.md`. |
| 3 | L1, L2 | Mapped in T-0015 | Seven exercises with page references and independently calculated answers. Implementation and teacher sign-off pending. |
| 4 | Q1, E1 | Design T-0016 and working preview T-0025 | Three teacher reviews remain mandatory before classroom release under D-23. |
| 4a | E3, S2, S4, T1 | Engine covered in T-0017 and T-0018 | Rearranging the connections changes actual outputs. Disconnecting a pin produces a diagnostic. |
| 5 | Q2 | T-0019 engineering report and T-0025 editor | Tested from disk in Brave and Chrome. Helium, Edge, USB, shared folders, traffic capture and school hardware remain. |
| 5a | Q2, S2, T1 | T-0020 records the evidence in docs/FEATURES.md | Rebuild locally, check the post-merge runs and verify the technical report is separate from the editor. |
| 5b | E1, Q1 | T-0021 updates review timing | See D-23 and Master §§11 and 18.5. |
| 6 | E1, E2 | T-0022 to T-0026 cover placement, selection and movement | Drag a connected gate. Wires follow. Rotation and flip remain. |
| 7 | E3, S1 | T-0022 to T-0026 connect the editor to the kernel | Removing the wire to an indicator changes its reading to Z. Manual bend editing remains. |
| 8 | P4, S4 | T-0022 to T-0026 cover the digital palette and initial diagnostics | Select any of seven gates. Floating inputs are identified, invalid joins refused. Additional symbols and fault navigation remain. |
| 9 | T1 | T-0018 and T-0022 to T-0025 cover live tables | Changing a circuit changes its measured rows while preserving switches. Input selection and answer comparison controls remain. |
| 9a | E11, X2 | T-0028 to T-0034 cover workspace controls, boundaries and documentation | Independent themes, shapes and layouts, fixed signal cues, row traces and native payload checks. Host builds and trials remain. |
| 9b | E11, P4, T1 | T-0035 to T-0041 add independent drawing and panel choices | Compare seven real gates. Profiles preserve live results. Check classroom devices before release. |
| 9c | E11, X2 | T-0042 onward cover the owner’s icon and repository presentation | Switch themes without a simulation request. Check the offline icon, export sizes and public instructions. |
| 10 | L1–L3 | Deliver the first checked exercise and A4 checklist in separate cards | A wrong circuit fails. A corrected circuit passes. Editing it invalidates the pass. Print student name and rows 2 and 5. |

Continue with 1-2 through 1-7, save and recovery, competition evidence and native platform work in Master §11. Use separate cards for the shared core parity tests, Windows C++ app, Linux C++ app, Debian and Arch packaging, Kotlin Android app, Swift iOS app and release verification.
