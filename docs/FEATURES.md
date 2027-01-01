# Feature status

[Master §7](MASTER_PROMPT.md) defines the full requirements. A working engine method does not complete a classroom feature. See the [task index](../tasks/INDEX.md) for the next implementation step.

## Try the offline editor

1. Double-click `dist/DAIRA.html`. It opens in Arabic. Click **EN** for English. **Refreshing or closing loses your edits.** This development preview keeps the circuit in memory.
2. The starting half adder has A on and B off. Expect sum S = 1 and carry C = 0. Click B. The highlighted row should move to 11 with S = 0 and C = 1.
3. Click the wire between AND and C and press Delete. C should become Z, the table should clear and the warning should name C.A. Drag the input of C to the XOR output. Both indicators should now follow XOR. Undo twice to restore the original circuit.
4. Choose **دائرة جديدة**. Click SWITCH and click the grid. Repeat for a second switch, an AND and an LED. Choose the number of inputs before placing a multi-input gate. Use two here.
5. Click the output dot on each switch and a separate AND input. Connect AND to the LED. Read the table from top to bottom. Only 11 should light the LED. Move the gate to check that its wires follow it.
6. Drag the background to pan, use the wheel to zoom and press Fit to recenter. Escape cancels a tool. Ctrl+Z and Ctrl+Y undo and redo. Pause hides measurements until Run.

For developers, run `npm ci` on a clean checkout with Node 22 and then `npm run check`. Use `npm run build` to regenerate the two HTML files. Only the development environment needs packages. The student preview uses just `DAIRA.html`.

## Choose the circuit drawing and panels

A fresh profile opens the **Schematic** drawing with **Glass**, **Lab Bench**, **Studio** and **Soft** corners. The five choices are independent.

Use **رسم الدائرة** (Circuit drawing) above the grid in Studio or below it in Focus. The parts list and command results follow the selected symbols.

| Arabic | English | What changes |
| --- | --- | --- |
| مخطط كهربائي | Schematic | Black square grid, switch blades, rectangular gates, junctions and diode indicators |
| مسارات مضيئة | Signal tracks | High wires have short bright bars at closer zoom |
| غرافيت | Graphite | Neutral lines with signal weight, colour on terminals and value badges |
| بوابات ملوّنة | Colour gates | Each gate family gets its own outline on a star field. Read the wire and terminal for the signal. |
| شاشة فسفورية | Phosphor screen | Green screen, fine scan lines and curved gates |
| شرائح بنفسجية | Violet chips | Raised violet gate packages with input and output pins |
| ورق الرسم | Drawing paper | Pale grid and dark rectangular gates |

Use **نمط الواجهة** (Interface style) beside the colour swatches, or in **الأوامر** (Ctrl+K). Choose **زجاج** (Glass), **شريط جانبي** (Icon rail), **لوحات داكنة** (Sidebar), **طرفية** (Terminal), **أجهزة القياس** (Instruments) or **بسيط** (Plain). Try Instruments with Violet chips, or Icon rail with Signal tracks. Icon rail shows every part and restores the search when returning to a wider panel. Focus hides the side panels.

## Compare the seven gates

1. Open **أمثلة** (Examples) and choose **البوابات السبع** (Seven gates). In Focus or on a small screen, press Ctrl+K or open Commands and search for **البوابات السبع**. Choosing an example replaces the current board. Ctrl+Z brings it back.
2. Click A or B. Each row below shows the seven indicators from top to bottom. Only A drives the inverter. All remaining gates share A and B.
3. Delete an indicator wire. Its reading should become Z and the truth table should disappear until the circuit is complete again. Undo, change the drawing and verify the same readings. Try Focus or zoom in to inspect small details.

| A | B | Q1 NOT | Q2 AND | Q3 NAND | Q4 OR | Q5 NOR | Q6 XOR | Q7 XNOR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 1 | 0 | 1 | 0 | 1 | 0 | 1 |
| 0 | 1 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |
| 1 | 0 | 0 | 0 | 1 | 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 | 0 | 1 | 0 | 0 | 1 |

This example sends a board of 16 parts and 20 wires to the same simulation worker as a circuit built by hand. Diode indicators report logic levels. The drawings do not model analogue currents, resistors, batteries or physical chip pinouts.

## Mix the workspace controls

On a narrow screen, open **الأوامر** (Commands) for colour, corners, panel designs and examples. The drawing picker stays on the board toolbar.

1. Choose a colour swatch for `data-theme` and an outline for `data-shape`. Try **Midnight Navy** with **Round** or **Phosphor** with **Square**. **Daylight Classroom** gives a light background. Shape changes the controls. Gate symbols keep their electrical meaning.
2. In **Studio**, the parts rail starts on the right in Arabic. Results sit on the left. The lower strip plots measured indicator bits in truth-table order. It shows the block of up to 16 rows containing the active row. For the half adder, read S as 0110 and C as 0001. The horizontal axis counts rows, with no time or voltage scale.
3. Set **التركيز** (Focus) for a full canvas. Open **Commands** with Ctrl+K or the button. Enter **و** or **AND**, press Enter, then click a clear space on the grid. **Results** should show unconnected inputs and withhold the table. Undo the placement. Switch back to **Studio**. The table and trace should return.
4. Pause, try other colours and layouts, then resume. Measurements must stay hidden until Run. Try **EN**. The controls mirror while pin coordinates and table bits keep their order.
5. Reload only after finishing your work. The editor saves theme, layout, corner shape, drawing and panel design when local storage works. A storage warning means the preferences could be temporary or unreadable. Language and circuit edits last for the session only.

| Signal | Meaning in every theme and layout |
| --- | --- |
| Green **1** | HIGH, heavier solid wire and filled terminal |
| Blue **0** | LOW, thinner solid wire and open terminal |
| Amber **X** | Unknown, dashed |
| Violet **Z** | Floating, dotted |
| Red **!** | Conflicting drivers on this net, dash-dot. This is a diagnostic on top of the four logic values. Downstream unknowns retain X. |

The editor refuses direct output-to-output joins. The conflict test supplies a shorted net directly to the engine. Agreeing drivers and downstream unknowns must stay distinct from a conflict. A valid table needs one to eight switches, at least one indicator and a fully connected combinational circuit.

## File-by-file audit and plan

| File | Boundary and next responsibility |
| --- | --- |
| [packages/core/src/digital-circuit.ts](../packages/core/src/digital-circuit.ts) and [kernel.ts](../packages/core/src/kernel.ts) | Unchanged. Evaluate connections and derive truth rows. Keep the kernel free of DOM, preferences and host APIs. Use these same compiled functions on every platform. |
| [tsconfig.json](../tsconfig.json) and [vitest.config.ts](../vitest.config.ts) | Unchanged strict core and Node test configuration. Web type checks and separate web tests run through [package.json](../package.json). No lockfile or library changes. |
| [apps/web/board.ts](../apps/web/board.ts) | Unchanged circuit and undo history. The worker uses `measure` to call `evaluateDigital` and `digitalTable` from the public package. |
| [apps/web/editor.ts](../apps/web/editor.ts) | Owns the canvas, DOM, keyboard, profile selection and worker lifecycle. Requests carry only a revision ID and sheet. A five-second watchdog stops a stalled worker. Appearance handlers update attributes and schedule drawing. Resizing can refit the view. |
| [apps/web/workspace.ts](../apps/web/workspace.ts) | Validates theme, layout and shape under `daira.appearance.v1`, defines colour tokens, badges, stroke widths and conflict mapping. The editor uses the same storage interface for drawing and frame choices under `daira.drawing.v1` and `daira.frame.v1`. |
| [apps/web/studio.ts](../apps/web/studio.ts) | Applies root data attributes, six panel designs, profile controls, dock sizes and logical CSS. |
| [apps/web/panel.ts](../apps/web/panel.ts) | Provides the editable seven-gate example and matching palette icons. Builds bilingual panels, Focus styles, native HTML dialog, search results, table and row traces. |
| [apps/web/symbols.ts](../apps/web/symbols.ts) | Draws switches, indicators, gates, chip outlines and compact labels for the seven drawings. Scales stroke patterns to preserve diagnostic gaps. |
| [apps/web/paint.ts](../apps/web/paint.ts) | Combines the selected drawing with measured states and the theme selection accent. Grid spacing changes between 10, 20 and 40 drawing units with zoom. |
| [scripts/workspace.test.mjs](../scripts/workspace.test.mjs) and [panel.test.mjs](../scripts/panel.test.mjs) | Exercise 24 profile combinations, storage faults, contrast, conflicts, traces, bilingual search and layout controls. |
| [scripts/build-offline.mjs](../scripts/build-offline.mjs) | Builds and checks the single file, exercises the real packaged worker and counts worker events from the packaged editor handlers in an instrumented document. |
| [apps/native/hosts.json](../apps/native/hosts.json) and [scripts/host-assets.mjs](../scripts/host-assets.mjs) | Define target languages, views and package types. Stage the same editor per target and check byte equality. Native build projects remain planned. |

Keep the UI and storage interface in `apps/web` while every host uses the same file. A separate `packages/ui` or `packages/platform-storage` would currently have one consumer. Use a persistent app-local origin where available. If host preferences are needed, expose only the three appearance keys through a preloaded cache implementing `ProfileStorage.getItem/setItem`. Report failed writes. Keep file access, printing and lifecycle services outside the worker.

### How the private crops were used

Only the owner's 14 local screenshots informed the visual design. The short identifiers below are filename prefixes. Do not bundle the images.

| Crops | Role |
| --- | --- |
| 53f3d1, 74e9a5, da4807, e0f7ee | Black grid, switch contacts, rectangular symbols, LEDs, wire routing, signal states and comparison board |
| b9c8e8 | Colour gate silhouettes, circular terminals and a star field |
| 8e5c9f, 491143, f3fcb7 | Glass panels, compact navigation rail, inspector proportions and grouped readings |
| 35c048, b020d1 | Collapsed controls and button corners, respectively |
| ecfae4 | Minimal keyboard command interface |
| 748021, e8c39c, 640ca5 | Phosphor display, navy swatches and violet gate packages, respectively |

Keep wiring readable. Confine light effects to the small illuminated indicator and panel edges. Keep banners, imported images and decorative components off the board.

## Native packaging plan

Run the following in the repository root with Node 22 and the locked dependencies. On a fresh checkout start with `npm ci`.

```sh
npm test
npm run check
npm run build
node scripts/host-assets.mjs
```

Check the Vitest count and each Node test summary. The last command must print the same SHA-256 on all four lines. Each host must include only `dist/hosts/<id>/DAIRA.html` from the build output. Keep the engineering report, source material, other targets and any local patches out of the package. The checks compare payloads. Native compilation, signing and installation still require the projects below.

| Target | Planned files | Packaging and device checks |
| --- | --- | --- |
| Windows | `apps/windows/CMakeLists.txt`, `host.cpp`, installer manifest | C++ and WebView2 with a local content mapping. Prepare the portable EXE in a ZIP and a per-user installer EXE. Verify offline runtime availability and launch as a standard user on clean Windows 10 and 11. |
| Linux | `apps/linux/CMakeLists.txt`, `host.cpp`, `debian/control`, `PKGBUILD` | C++ and WebKitGTK. Bind the installed resource directory to a stable local URI. Declare runtime dependencies and build a Debian .deb and an Arch package. Test both distributions from clean offline systems with prerequisites supplied. |
| Android | `apps/android/app/build.gradle.kts`, `src/main/AndroidManifest.xml`, `MainActivity.kt` | Kotlin and WebView. Review local asset loading, bundle the file in app assets, block remote navigation and omit network permission. Test the signed APK in airplane mode, including touch, rotation and resume. |
| iOS | `apps/ios/DAIRA.xcodeproj/project.pbxproj`, `Host.swift` | Swift and WKWebView. Bundle the editor as a resource and scope read access to its folder. Build and sign on macOS with Xcode. Test on a physical device in airplane mode, including safe areas, keyboard and resume. |

The [API references](FACTS.md#appearance-and-native-host-candidates) identify candidate host features. Check the runtime licence, offline size and Blob worker support before committing to each host. Retain the content policy and block external navigation. A worker failure must be visible. Never substitute canned results.

For each installation, compare all four half-adder rows, the disconnected Z case and actual worker diagnostics with the browser build. Switch layouts, themes, corners and language while paused and live. Verify storage after relaunch and upgrade. Record network traffic, memory, touch and keyboard behaviour. Check .daira interchange and A4 printing once implemented. Verify uninstall, signatures and checksums before any release.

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
| E11 | in-progress | [Workspace](../apps/web/workspace.ts) restores the theme, layout, shape, panel design and drawing where supported. Language resets on reload. Scale and power-up settings remain. |
| S1 | in-progress | [Editor](../apps/web/editor.ts) supports live switching, editing, pause and run. Single stepping remains. |
| S2 | in-progress | [Four logic levels](../packages/core/test/values.test.ts), [gate tables](../packages/core/test/gates-tables.test.ts) and [loop tests](../packages/core/test/kernel-feedback.test.ts). Delays, additional power-up modes and sequential elements remain. |
| S3 | todo | Physical DC models for the board. |
| S4 | in-progress | [Wiring diagnostics](../packages/core/src/digital-circuit.ts) identify target pins. The editor refuses two outputs and busy inputs. Fault navigation and supply checks remain. |
| S5 | in-progress | [Bundled worker](../scripts/build-offline.mjs) computes away from drawing. A five-second timeout stops it. Verify restart and responsiveness under device stress. |
| S6 | todo | Clock and time scaling. |
| P1 | todo | Supplies, battery and ground. |
| P2 | in-progress | Binary switch signals. SPDT, SPST, push buttons and keyboard activation remain. |
| P3 | in-progress | Digital indicators only. Physical LEDs, resistors and probe tools remain. |
| P4 | in-progress | [Seven gates](../packages/core/test/gates-tables.test.ts) with a one-input inverter and two to four inputs on the others. Rectangular and curved [gate drawings](../apps/web/symbols.ts) are available. Formal symbol standard checks remain. |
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
| Q1 | in-progress | Arabic RTL and English LTR [controls](../apps/web/panel.ts), logical panel edges and fixed bit order. Classroom language review remains. |
| Q2 | in-progress | [Offline editor](../scripts/build-offline.mjs) checked from disk in Brave and Chrome on Windows. [Device matrix](MANUAL_QA.md) remains. |
| Q3 | todo | Student quick start, tour, teacher guide and help. |
| Q4 | in-progress | Bilingual keyboard palette and [contrast checks](../scripts/workspace.test.mjs). Keyboard-only wiring and a full accessibility audit remain. |
| X1 | todo | Official bilingual releases with verified checksums. Historical archive excluded. |
| X2 | in-progress | [One editor staged for four native hosts](../apps/native/hosts.json). Native projects, packages, signing and device parity remain. |

## Circuit drawing test evidence

- Starting commit `387cc5b` passed 217 tests. [Merged editor 4839e80](https://github.com/xgae/daira/actions/runs/53189365432) passed 180 Vitest, 2 package, 6 offline and 37 editor tests. [Packaged callback checks](../scripts/build-offline.mjs) count worker starts and messages during appearance changes.
- The offline HTML on Windows measured 108,900 bytes with SHA-256 `cc20dfd5131410956646727afe7da2aa5b7778f3f5932d9f6725f820ec1dbdb8`. The four staged host inputs matched the HTML byte for byte. The [browser check](../scripts/visual-review.mjs) and [setup](TOOLBELT.md) are separate from the build.
- Isolated Brave and Chrome on Windows verified the seven-gate rows, switching, keyboard undo, the icon rail search, pause and resume, reload, and the 84 combinations of drawing, panel and language in Studio. Eleven widths from 340 to 1440 CSS pixels were checked for overflow on selected controls. Screenshots include 1× and 2× pixel density. No app HTTP requests were observed. Physical school screens and performance still need testing in Brave, Chrome, Helium and Edge.
- [Paint tests](../scripts/paint.test.mjs) cover indicator states, label bounds for the comparison board at 37.5% zoom and visible wire pattern gaps at six zooms. At extreme zoom levels use Focus and zoom in to see details.

## Workspace test evidence

- On 2027-01-01, the development Windows machine passed 180 Vitest, 2 public package, 6 build and 29 editor checks. [Merged build 683d4cd](https://github.com/xgae/daira/actions/runs/53065653731). The local 85,337-byte editor matched all four staged inputs, SHA-256 `d39215450f4af84806b8b176ed61c6ac4c2b700c26348d74bc313c62f4c2ed28`.
- Storage round trips cover all 24 choices. A direct switch-to-indicator circuit gave identical packaged worker results across eight theme and layout combinations. The instrumented editor started one worker with one request. Switching appearance sent no further messages or restarts. Pause and Run stopped and restarted the worker as expected.
- In Brave on Windows, the file opened from disk. Ctrl+K and the Commands button worked. Searching و selected AND. Placing a third gate exposed U3.A and U3.B warnings. Undo restored 11 → 01. A theme and layout change preserved pause. Run restored the readings. English kept bit order. Reload restored Focus and reset circuit edits. Checked compact controls through 300% browser zoom.
- In a separate Chrome window on Windows, the same file showed S = 1 and C = 0 on startup. Selecting Phosphor and Square kept the readings. Switching B on gave S = 0 and C = 1. Focus, Ctrl+K, Escape and returning to Studio preserved row 4 and both readings.
- Repeat on Helium and Edge with this build and on actual school PCs. Test from USB and a shared folder, capture network traffic and record frame timing. The three teacher reviews, timed exercise and chapter walkthrough are still required under [D-23](DECISIONS.md).

## Editor test evidence

Historical results for the editor before workspace changes follow.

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
