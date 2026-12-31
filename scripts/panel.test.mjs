import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Board, example, measure } from '../apps/web/dist/board.js';
import { labels, layout, instrument, palette } from '../apps/web/dist/panel.js';

test('labels come in pairs, Arabic and English searches use the same library', () => {
  for (const [id, pair] of Object.entries(labels)) {
    assert.equal(pair.length, 2, id);
    assert.match(pair[0], /[\u0600-\u06ff]/, id);
    assert.ok(pair[1].trim(), id);
  }
  for (const lang of [0,1]) {
    for (const k of ['SWITCH','LED','NOT','OR','AND','NAND','NOR','XNOR','XOR']) {
      assert.match(palette(lang,''), new RegExp('data-kind="'+k+'"'));
    }
    assert.match(palette(lang,'عاكس'), /data-kind="NOT"/);
    assert.match(palette(lang,'xor'), /data-kind="XOR"/);
    assert.match(layout(lang), /<canvas/);
  }
});

test('current row, output columns and warning state follow the measured circuit', () => {
  const b = new Board(example());
  const first = instrument(b.sheet,measure(b.sheet),0);
  assert.match(first, /<table dir="ltr"/);
  assert.match(first, /<th>A<\/th><th>B<\/th><th>S<\/th><th>C<\/th>/);
  assert.match(first, /aria-current="true"><td>1<\/td><td>0<\/td><td>1<\/td><td>0<\/td>/);
  b.cut(4);
  const broken = instrument(b.sheet,measure(b.sheet),0);
  assert.doesNotMatch(broken, /<table/);
  assert.match(broken,/S\.A/);
  assert.match(broken,/عائم/);
  assert.doesNotMatch(instrument(b.sheet,undefined,0), /<table/);
  b.clear();
  assert.doesNotMatch(instrument(b.sheet,measure(b.sheet),0), /<table/);
});
