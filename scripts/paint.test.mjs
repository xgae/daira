import { test } from 'node:test';
import assert from 'node:assert/strict';
import { example, pins } from '../apps/web/dist/board.js';
import { world, zoom, fit, route, hit, branches } from '../apps/web/dist/paint.js';

test('only shared source branches get a junction, never a crossing', () => {
  const sheet = example();
  assert.deepEqual(branches(sheet).map(p => [p.x,p.y]), [[-140,-90],[-100,90]]);
  assert.deepEqual(branches({ ...sheet, wires: sheet.wires.slice(0,2) }), []);
  const parts = [sheet.parts[0], { id: 'L', kind: 'LED', x: 60, y: 60 },
    { id: 'M', kind: 'LED', x: 60, y: 210 }];
  const wires = ['L','M'].map(componentId => ({
    from: { componentId: 'A', pin: 'Y' }, to: { componentId, pin: 'A' },
  }));
  assert.deepEqual(branches({ parts, wires }).map(p => [p.x,p.y]), [[-120,60]]);
});

test('zoom around the mouse keeps the same pin underneath', () => {
  const view = { x: 300, y: 200, k: 1.5 };
  const mouse = { x: 420, y: 155 };
  assert.deepEqual(world(view, mouse), { x: 80, y: -30 });
  const next = zoom(view, mouse, 2.5);
  assert.deepEqual(next, { x: 220, y: 230, k: 2.5 });
  assert.deepEqual(world(next, mouse), world(view, mouse));
});

test('fit includes the entire diagram on a school PC and a narrow screen', () => {
  const sheet = example();
  for (const [w,h] of [[902,580],[340,280]]) {
    const { x, y, k } = fit(sheet, w, h);
    for (const p of sheet.parts) {
      assert.ok(x + k*(p.x-70) > 0 && x + k*(p.x+70) < w);
      assert.ok(y + k*(p.y-60) > 0 && y + k*(p.y+60) < h);
    }
  }
});

test('minimum horizontal spacing uses a direct lead without folding back', () => {
  const out = pins(example().parts[0])[0];
  const input = { ...out, x: out.x+30, pin: 'A' };
  assert.deepEqual(route(out, input), [out,input]);
});

test('self feedback wire travels around a gate using only square bends', () => {
  const [a, , y] = pins(example().parts[2]);
  const points = route(y, a);
  assert.deepEqual(points[0], y);
  assert.deepEqual(points.at(-1), a);
  assert.ok(points.some(p => Math.abs(p.y - y.y) > 50));
  for (let i=1; i<points.length; i++) {
    const p=points[i-1], q=points[i];
    assert.ok(p.x===q.x || p.y===q.y);
  }
});

test('pin, body, wire and empty space stay distinct', () => {
  const sheet = example();
  assert.equal(hit(sheet, {x:-180,y:-89}, 1).pin.key, 'A.Y');
  assert.equal(hit(sheet, {x:-240,y:-90}, 1).part.id, 'A');
  assert.equal(hit(sheet, {x:110,y:-90}, 1).wire, 4);
  assert.deepEqual(hit(sheet, {x:0,y:0}, 1), {});
});
