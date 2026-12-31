# Feature status

[Master §7](MASTER_PROMPT.md) defines the full requirements. A working engine method does not complete a classroom feature. See the [task index](../tasks/INDEX.md) for the next implementation step.

## Try the Day 3 build

1. From a clean checkout with Node 22 and npm, run `npm ci` and `npm run check`. Only development setup needs packages.
2. Copy just `dist/DAIRA-engine-check.html`. Open the file in a browser. It runs simulations and compares measurements with independently checked answers.
3. Read the two result columns left to right within each cell. Look for 26/26, AND 0001, XOR 0110 and XNOR 1001. This is an engineering report. Student work cannot be edited or graded here.

## Requirement register

| ID | Status | Scope and evidence |
| --- | --- | --- |
| E1 | in-progress | [Canvas plan](design/DESIGN_PLAN.md) awaits three teacher reviews. |
| E2 | todo | Part search, placement, alignment and transforms. |
| E3 | in-progress | [Pin connectivity](../packages/core/test/digital-circuit.test.ts) runs. Editor wiring, routing and junctions remain. |
| E4 | todo | Selection, clipboard and undo history. |
| E5 | todo | Properties and shortcut editing. |
| E6 | todo | File save, open, backups, autosave and crash recovery. |
| E7 | todo | Three local student profiles. |
| E8 | todo | Export drawings and print an A4 circuit. |
| E9 | todo | Projector contrast and scaling. |
| E10 | todo | Multiple tabs, notes and title block. |
| E11 | todo | Settings, languages, symbols and power-up options. |
| S1 | in-progress | [Input changes](../packages/core/test/public-entry.test.mjs) work. Run, pause, step and live editor controls remain. |
| S2 | in-progress | [Four logic levels](../packages/core/test/values.test.ts), [gate tables](../packages/core/test/gates-tables.test.ts) and [loop tests](../packages/core/test/kernel-feedback.test.ts). Delays, additional power-up modes and sequential elements remain. |
| S3 | todo | Physical DC models for the board. |
| S4 | in-progress | [Wiring diagnostics](../packages/core/src/digital-circuit.ts) include Arabic, English and target pins. Editor highlighting and supply checks remain. |
| S5 | in-progress | [Worker check](../scripts/build-offline.mjs) uses a timeout. Editor restart and responsiveness remain. |
| S6 | todo | Clock and time scaling. |
| P1 | todo | Supplies, battery and ground. |
| P2 | in-progress | Binary switch signals. SPDT, SPST, push buttons and keyboard activation remain. |
| P3 | in-progress | Digital indicators only. Physical LEDs, resistors and probe tools remain. |
| P4 | in-progress | [Seven gate functions](../packages/core/test/gates-tables.test.ts). Both drawing standards remain. |
| P5 | todo | Verified, data-driven IC packages. |
| P6 | todo | Flip-flops and ICs. |
| P7 | todo | Verify whether a seven-segment display is required. |
| T1 | in-progress | [Measured tables and row comparisons](../packages/core/test/digital-table.test.ts). Student instrument remains. |
| T2 | todo | Logic conversion. |
| T3 | todo | Karnaugh maps. |
| T4 | todo | Timing diagrams. |
| L1 | in-progress | [Seven exercise objectives](curriculum-map.md) and [known answers](../packages/core/test/chapter-one.test.ts). Exercise data and checking remain. |
| L2 | in-progress | [Checklist rules mapped](curriculum-map.md). Named form, verified row 2, measured row 5 and A4 printing remain. |
| L3 | todo | Printable student report. |
| L4 | todo | End-of-chapter questions. |
| L5 | todo | Automated curriculum coverage. |
| Q1 | in-progress | [Arabic worksheet](design/teacher-review.html) and RTL technical check only. Product localisation remains. |
| Q2 | in-progress | [Single-file build](../scripts/build-offline.mjs) tested with the engine. [Full acceptance](MANUAL_QA.md) remains. |
| Q3 | todo | Student quick start, tour, teacher guide and help. |
| Q4 | todo | Keyboard and accessibility review. |
| X1 | todo | Official bilingual releases with verified checksums. Historical archive excluded. |
| X2 | todo | Native Windows, Debian, Arch and Android apps sharing the circuit and grading contract. |

## Test evidence

- `npm test -- packages/core/test/digital-circuit.test.ts` checks wiring including 200 generated networks. Changing a floating pin from Z to 0 caused a failure. Restored Z.
- `npm test -- packages/core/test/digital-table.test.ts` includes 64 generated parity circuits. Reversing the equality check failed nine tests. Restored the correct comparison.
- `npm run check:offline` after the core build runs the bundled code against a direct wire, then an inverter, then a disconnected output. It checks static resources and rejects a sample network call.
- On the development PC, Brave 159.1.101.68 and Chrome 159.0.8154.113 each showed 26/26 via `file://`. Tested file size 32,791 bytes, SHA-256 `c76db5a548deda0a4787cc8b95399952b3eeac68870995f6c4ff5bb73e2c1903`. No claim of a network trace, offline school trial or release readiness.
