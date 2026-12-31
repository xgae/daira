import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Board, example, measure, pins } from '../apps/web/dist/board.js';

test('half adder measures real sum and carry, including all switch positions', () => {
  const b = new Board(example());
  assert.deepEqual(measure(b.sheet).table.rows.map(r => r.outputs), ['00', '10', '10', '01']);
  assert.equal(measure(b.sheet).values['S.A'], 1);
  b.toggle('B');
  const result = measure(b.sheet);
  assert.equal(result.table.activeRow, 3);
  assert.equal(result.values['C.A'], 1);
  assert.equal(result.values['S.A'], 0);
  b.undo();
  assert.equal(measure(b.sheet).table.activeRow, 2);
  b.redo();
  assert.equal(measure(b.sheet).table.activeRow, 3);
});

test('dragging snaps and preserves wires, overlapping parts are refused', () => {
  const b = new Board(example());
  const initial = b.sheet;
  const a = b.sheet.parts[0];
  const c = b.sheet.parts[1];
  assert.equal(b.move(a.id, c), 'overlap');
  assert.equal(b.sheet, initial);
  b.move(a.id, { x: -432, y: 129 });
  assert.equal(b.sheet.parts[0].x, -430);
  assert.equal(b.sheet.parts[0].y, 130);
  assert.deepEqual(measure(b.sheet).table, measure(initial).table);
  b.undo();
  assert.deepEqual(b.sheet, initial);
  b.clear();
  assert.equal(b.canRedo, false);
  b.undo();
  assert.deepEqual(b.sheet, initial);
});

test('from an empty sheet, reverse a wire, disconnect, repair, and remove a part', () => {
  const b = new Board();
  for (const [i, kind] of ['SWITCH', 'NOT', 'LED'].entries()) b.add(kind, { x: 200 * i, y: 0 });
  const [s, g, l] = b.sheet.parts.map(pins);
  assert.equal(b.join(g[0], s[0]), undefined);
  b.join(g[1], l[0]);
  assert.equal(measure(b.sheet).values[l[0].key], 1);
  b.cut(1);
  const result = measure(b.sheet);
  assert.equal(result.values[l[0].key], 'Z');
  assert.equal(result.table, undefined);
  assert.ok(result.issues.some(i => i.code === 'W_FLOATING_INPUT'));
  b.join(s[0], l[0]);
  assert.deepEqual(measure(b.sheet).table.rows.map(r => r.outputs), ['0','1']);
  b.remove(b.sheet.parts[0].id);
  assert.equal(b.sheet.wires.length, 0);
  b.undo();
  assert.equal(b.sheet.wires.length, 2);
});

test('invalid wiring neither changes state nor creates an undo entry', () => {
  const b = new Board(example());
  const [a, c, xor, and] = b.sheet.parts.map(pins);
  const initial = b.sheet;
  assert.equal(b.join(a[0], c[0]), 'direction');
  assert.equal(b.join(xor[0], and[1]), 'direction');
  assert.equal(b.join(c[0], xor[0]), 'occupied');
  assert.equal(b.join(a[0], xor[0]), 'occupied');
  assert.equal(b.canUndo, false);
  assert.equal(b.sheet, initial);
});

test('reversed stored wires still occupy their input and shorts are not feedback', () => {
  const sheet = example();
  const { from, to } = sheet.wires[0];
  sheet.wires[0] = { from: to, to: from };
  const source = sheet.wires[1].from;
  assert.equal(new Board(sheet).join(source, to), 'occupied');
  sheet.wires.push({ from: source, to });
  const r = measure(sheet);
  assert.equal(r.reason, 'incomplete');
  assert.ok(r.issues.some(i => i.code === 'E_SHORTED_OUTPUTS'));
});

test('an oscillating feedback loop has no stale truth table', () => {
  const b = new Board();
  b.add('NOT', { x: 0, y: 0 });
  const [input, output] = pins(b.sheet.parts[0]);
  b.join(output, input);
  const r = measure(b.sheet);
  assert.equal(r.values[output.key], 'X');
  assert.equal(r.issues[0].code, 'W_OSCILLATION');
  assert.equal(r.table, undefined);
});

test('a 4-input AND uses all four separate pins and changing any one turns it off', () => {
  const b = new Board();
  b.add('AND', { x: 0, y: 0 }, 4);
  b.add('LED', { x: 200, y: 0 });
  const gate = pins(b.sheet.parts[0]);
  assert.deepEqual(gate.map(p => p.pin), ['A', 'B', 'C', 'D', 'Y']);
  assert.deepEqual(gate.map(p => p.y), [-30, -10, 10, 30, 0]);
  b.join(gate[4], pins(b.sheet.parts[1])[0]);
  for (let i = 0; i < 4; i++) {
    b.add('SWITCH', { x: -200, y: 150 * i });
    b.join(pins(b.sheet.parts.at(-1))[0], gate[i]);
  }
  const rows = measure(b.sheet).table.rows;
  assert.equal(rows.map(row => row.outputs).join(''), '0000000000000001');
});

test('invalid edits preserve history and the currently displayed circuit', () => {
  const b = new Board(example());
  const initial = b.sheet;
  for (const edit of [() => b.cut(77), () => b.toggle('S'), () => b.remove('missing'),
    () => b.add('OR', { x: NaN, y: 0 }), () => b.move('A', { x: 100, y: Infinity })]) {
    assert.throws(edit, { name: 'DairaError' });
    assert.equal(b.sheet, initial);
    assert.equal(b.canUndo, false);
  }
});
