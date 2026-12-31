# دائرة • Digital laboratory design

## Who uses this bench

A vocational student must be able to find a switch, build a gate circuit and explain its result in Arabic to a classmate sharing the PC. The teacher must see the switch positions and the current row from the back of the room. A student should be able to work with the mouse alone or use keyboard commands. The computer can run entirely offline.

## Five principles

1. Keep the circuit in view. Make the first connected circuit legible before adding more panels.
2. Read instructions right to left and signals left to right. Keep input names, formulas and binary rows in isolated LTR groups.
3. Pair colour with geometry and a value. Preserve all four signal states on the projector and use shape and value on paper.
4. Let students experiment safely. Preserve wiring on moves, offer undo and name both ends of a rejected wire.
5. Give evidence for every result. Editing cancels the previous check. Teacher observations remain blank until provided.

## Surface and type

| Role | Light | Dark |
| --- | --- | --- |
| Paper, panel background | #FFFFFF | #162D37 |
| Work surface | #F2F7F7 | #10232A |
| Ink, primary labels | #142F39 | #EAF6F4 |
| Grid and dividers | #CBDAD9 | #35525A |
| Selected tool | #006B62 | #63D7C2 |
| Pin focus | #955700 | #FFD078 |

Use dark ink on the light surface and light ink on the dark surface. Keep fine dots out of the printed diagram. Signal labels use tabular digits inside solid backgrounds.

| Value | Light / dark | Additional cue |
| --- | --- | --- |
| 0 | #365D80 / #96B9F4 | thin solid line, open terminal and 0 |
| 1 | #00745B / #64E9BE | thick solid line, filled terminal and 1 |
| X | #AC3922 / #FFA38C | dashed line, cross and X |
| Z | #69429B / #CDA6FF | dotted line, hollow diamond and Z |

Target IBM Plex Sans Arabic with IBM Plex Sans for Latin after local font and licence review. Until then use Tahoma, Arial and system sans-serif. No network fonts. Arabic body 16/26 px, labels 14/22, headings 21/32, Latin gate names 14/20 and readings 18/24 with tabular figures. Projector mode scales text and lines together.

## Layout sketches

Physical left is shown at the left. The Arabic toolbar starts on the right. The default keeps the familiar parts bin at the left edge. At 1366 × 768 allow 208 px for parts and 256 for the instrument, leaving 902 for the circuit. At 1024 collapse the instrument into a bottom drawer. At phone width show one drawer at a time and keep the active pin visible.

```text
Main work area
+----------------------------------------------------------------+
| undo  redo    |  run / stop   |    document title     |  DAIRA |
+-------------+-+-----------------------------------+------------+
| find a part |  A ----.                            | truth table|
| switches    |        AND -------- Y               | A  B  | Y  |
| indicators  |  B ----'                            | live row   |
| gates       |           snap grid                 | diagnostics|
+-------------+-------------------------------------+------------+
| zoom, fit    |                         selected pin / next step |
+----------------------------------------------------------------+

Instrument window                    Template gallery
+---------------------------+        +--------------------------------+
| close      table  A,B > Y |        | search            chapter name |
| A    B    |  Y            |        | 1-1   NOT        diagram       |
| selected row + value      |        | 1-2   AND        diagram       |
| compare with attempt      |        | goal / components / open blank |
+---------------------------+        +--------------------------------+
```

Use a 10-unit grid, distinctive gate outlines, a visible inversion bubble, clear pin targets and square wire bends. A crossing alone makes no connection. Start a wire at either pin, preview its end, and cancel with Escape. Select a part before deleting. A click on its switch actuator changes its value. A drag moves the body. Display a missing connection on the pin and in text.

## Design review and evidence

- Replaced floating cards with shared dividers to leave more space for wiring. Removed decorative motion and the background gradient. Use gold only at an active pin and reserve green for meaningful states.
- Kept truth rows beside the output on a wide screen so that the teacher can compare them without scrolling. Use a row pointer as well as a highlight.
- The first tool is a digital indicator. Do not imply that its brightness measures current. Real hardware checks stay separate.
- The sketches describe targets. Only implemented actions belong in the application. Review browser screenshots after implementation, remove an unnecessary decoration and retest keyboard, reduced motion and monochrome printing.
- [Arabic review sheet](teacher-review.html) is a paper design exercise. Collect three independent teacher responses using codes only. Real reviews and the later timed first-use trial remain pending.
