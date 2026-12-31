# Feature status

[Master §7](MASTER_PROMPT.md) defines the full requirements. A working engine method does not complete a classroom feature. See the [task index](../tasks/INDEX.md) for the next implementation step.

## Try the Day 4 editor

1. Double-click `dist/DAIRA.html`. It opens in Arabic. Click **EN** for English. **Refreshing or closing loses your edits.** This development preview keeps the circuit in memory.
2. The starting half adder has A on and B off. Expect sum S = 1 and carry C = 0. Click B. The highlighted row should move to 11 with S = 0 and C = 1.
3. Click the wire between AND and C and press Delete. C should become Z, the table should clear and the warning should name C.A. Drag the input of C to the XOR output. Both indicators should now follow XOR. Undo twice to restore the original circuit.
4. Choose **دائرة جديدة**. Click SWITCH and click the grid. Repeat for a second switch, an AND and an LED. Choose the number of inputs before placing a multi-input gate. Use two here.
5. Click the output dot on each switch and a separate AND input. Connect AND to the LED. Read the table from top to bottom. Only 11 should light the LED. Move the gate to check that its wires follow it.
6. Drag the background to pan, use the wheel to zoom and press Fit to recenter. Escape cancels a tool. Ctrl+Z and Ctrl+Y undo and redo. Pause hides measurements until Run.

For developers, run `npm ci` on a clean checkout with Node 22 and then `npm run check`. Use `npm run build` to regenerate the two HTML files. Only the development environment needs packages. The student preview uses just `DAIRA.html`.

## Separate Day 3 engineering report

Open `dist/DAIRA-engine-check.html` to compare 26 measurements against independently checked answers. Look for AND 0001, XOR 0110 and XNOR 1001. This file has no editor or grading controls.

## Requirement register

| ID | Status | Scope and evidence |
| --- | --- | --- |
| E1 | in-progress | [Canvas](../apps/web/paint.ts) supports pan, zoom, grid snap and fit. Validate on school PCs. |
| E2 | in-progress | [Components](../apps/web/panel.ts) have Arabic and English search, placement, move and delete. Rotation and flip remain. |
| E3 | in-progress | [Wire tests](../scripts/paint.test.mjs) cover square bends, independent traces, branches and crossings. Click or drag between pins. Draggable bends and dense routing remain. |
| E4 | in-progress | [Board](../apps/web/board.ts) supports single selection and undo/redo for the current session. Box selection, groups and clipboard remain. |
| E5 | todo | Properties and shortcut editing. |
| E6 | todo | File save, open, backups, autosave and crash recovery. |
| E7 | todo | Three local student profiles. |
| E8 | todo | Export drawings and print an A4 circuit. |
| E9 | todo | Projector contrast and scaling. |
| E10 | todo | Multiple tabs, notes and title block. |
| E11 | in-progress | Arabic and English controls switch in memory. Persistent settings, alternate symbols and power-up options remain. |
| S1 | in-progress | [Editor](../apps/web/editor.ts) supports live switching, editing, pause and run. Single stepping remains. |
| S2 | in-progress | [Four logic levels](../packages/core/test/values.test.ts), [gate tables](../packages/core/test/gates-tables.test.ts) and [loop tests](../packages/core/test/kernel-feedback.test.ts). Delays, additional power-up modes and sequential elements remain. |
| S3 | todo | Physical DC models for the board. |
| S4 | in-progress | [Wiring diagnostics](../packages/core/src/digital-circuit.ts) identify target pins. The editor refuses two outputs and busy inputs. Fault navigation and supply checks remain. |
| S5 | in-progress | [Bundled worker](../scripts/build-offline.mjs) computes away from drawing. A five-second timeout stops it. Verify restart and responsiveness under device stress. |
| S6 | todo | Clock and time scaling. |
| P1 | todo | Supplies, battery and ground. |
| P2 | in-progress | Binary switch signals. SPDT, SPST, push buttons and keyboard activation remain. |
| P3 | in-progress | Digital indicators only. Physical LEDs, resistors and probe tools remain. |
| P4 | in-progress | [Seven gates](../packages/core/test/gates-tables.test.ts) with a one-input inverter and two to four inputs on the others. A second symbol standard remains. |
| P5 | todo | Verified, data-driven IC packages. |
| P6 | todo | Flip-flops and ICs. |
| P7 | todo | Verify whether a seven-segment display is required. |
| T1 | in-progress | [Live table](../scripts/panel.test.mjs) uses all switches and indicators on eligible circuits. Input subset controls and expected answer comparisons in the editor remain. |
| T2 | todo | Logic conversion. |
| T3 | todo | Karnaugh maps. |
| T4 | todo | Timing diagrams. |
| L1 | in-progress | [Seven exercise objectives](curriculum-map.md) and [known answers](../packages/core/test/chapter-one.test.ts). Exercise data and checking remain. |
| L2 | in-progress | [Checklist rules mapped](curriculum-map.md). Named form, verified row 2, measured row 5 and A4 printing remain. |
| L3 | todo | Printable student report. |
| L4 | todo | End-of-chapter questions. |
| L5 | todo | Automated curriculum coverage. |
| Q1 | in-progress | [Bilingual panels](../apps/web/panel.ts) open in Arabic RTL with a left-to-right schematic. Classroom language review remains. |
| Q2 | in-progress | [Single-file editor](../scripts/build-offline.mjs) opened locally in Brave and Chrome. [Full acceptance](MANUAL_QA.md) remains. |
| Q3 | todo | Student quick start, tour, teacher guide and help. |
| Q4 | todo | Keyboard and accessibility review. |
| X1 | todo | Official bilingual releases with verified checksums. Historical archive excluded. |
| X2 | todo | Native Windows, Debian, Arch and Android apps sharing the circuit and grading contract. |

## Editor test evidence

- On 2026-12-31, `npm run check` passed 180 engine, 2 package, 3 packaged HTML and 20 editor tests. [Merged build 0285515](https://github.com/xgae/daira/actions/runs/52993551083). The packaged worker is exercised directly. Browser controls were checked by hand.
- The Windows preview measured 66,439 bytes, SHA-256 `67ad26db0393f050ab31bbd81e237ff47c717ebfc582707c1b95afade9915074`. Verify with `Get-FileHash dist/DAIRA.html`. Both Brave 159.1.101.68 and Chrome 159.0.8154.113 opened this file from disk and produced 10 → 10 and 11 → 01 in A,B → S,C order.
- Brave showed continuous lines at the selected gate. In Chrome, cutting C cleared the table and showed Z. Rewiring C to XOR changed both output columns to 0110. Undo twice restored 11 → 01. Switching to English retained the readings.
- In the preceding interactive build (PR #26), manual Brave checks also covered building AND from blank, moving it, deleting a wire, undo, pause and resume.
- No classroom or network isolation claim. Dense layouts can still overlap. The three interviews, timed exercise and chapter walkthrough in [D-23](DECISIONS.md) are pending before classroom release.

## Engine test evidence

- `npm test -- packages/core/test/digital-circuit.test.ts` checks wiring including 200 generated networks. Changing a floating pin from Z to 0 caused a failure. Restored Z.
- `npm test -- packages/core/test/digital-table.test.ts` includes 64 generated parity circuits. Reversing the equality check failed nine tests. Restored the correct comparison.
- `npm run check:offline` after the core build runs the bundled code against a direct wire, then an inverter, then a disconnected output. It checks static resources and rejects a sample network call.
- On the development PC, Brave 159.1.101.68 and Chrome 159.0.8154.113 each showed 26/26 via `file://`. Tested file size 32,791 bytes, SHA-256 `c76db5a548deda0a4787cc8b95399952b3eeac68870995f6c4ff5bb73e2c1903`. No claim of a network trace, offline school trial or release readiness.
