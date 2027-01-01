import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Board, example, measure } from '../apps/web/dist/board.js';
import { commands, commandList, labels, layout, instrument, palette } from '../apps/web/dist/panel.js';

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

test('scope steps are the measured rows, with the active sample and no fake time axis', () => {
  const b = new Board(example());
  const html=instrument(b.sheet,measure(b.sheet),1);
  assert.match(html,/data-samples="0110"/);
  assert.match(html,/data-samples="0001"/);
  assert.match(html,/data-active="2"/);
  b.toggle('B');
  assert.match(instrument(b.sheet,measure(b.sheet),0),/data-active="3"/);
  b.cut(4);
  assert.doesNotMatch(instrument(b.sheet,measure(b.sheet),1),/data-samples/);
});

test('conflict at an indicator differs from unknown and floating', () => {
  const b=new Board(example());
  b.cut(4);
  const html=()=>instrument(b.sheet,measure(b.sheet),1);
  assert.match(html(),/data-level="floating"/);
  b.sheet.wires.push(...['A','B'].map(componentId=>({
    from:{componentId,pin:'Y'},to:{componentId:'S',pin:'A'},
  })));
  assert.match(html(),/data-level="conflict">S<b>!<\/b>/);
  assert.match(html(),/data-level="unknown">C<b>X<\/b>/);
});

test('last 16 rows of an eight switch sweep keep equal slots and sparse labels', () => {
  const b = new Board();
  for (let i=0;i<8;i++) {
    b.add('SWITCH',{x:0,y:150*i});
    b.toggle('I'+(i+1));
  }
  b.add('LED',{x:220,y:0});
  b.join({componentId:'I8',pin:'Y'},{componentId:'L1',pin:'A'});
  const html = instrument(b.sheet,measure(b.sheet),0);
  assert.match(html,/data-active="255"/);
  assert.match(html,/data-samples="0101010101010101"/);
  const ticks = html.split('class="ticks"')[1].split('</div>')[0];
  assert.equal(ticks.match(/<span>/g).length,16);
  assert.deepEqual(ticks.match(/\d+/g),['241','245','249','253']);
});

test('command search uses both languages and every profile control has an accessible name', () => {
  for (const lang of [0,1]) {
    assert.match(commandList(lang,'عاكس'),/data-kind="NOT"/);
    assert.match(commandList(lang,'zorxyz'),new RegExp(labels.none[lang]));
    assert.match(commandList(lang,'حذف'),/data-command="remove"/);
    assert.match(commandList(lang,'fit'),/data-command="fit"/);
    assert.doesNotMatch(commandList(lang,'<img>'),/<img>/);
    for (const html of [layout(lang),commands(lang)]) {
      assert.equal((html.match(/data-theme-choice=/g)??[]).length,4);
      assert.equal((html.match(/data-shape-choice=/g)??[]).length,3);
      assert.equal((html.match(/data-(?:theme|shape)-choice="[^"]+" title="[^"]+" aria-label="[^"]+"/g)??[]).length,7);
    }
    assert.match(commands(lang),/Ctrl\+K/);
    assert.match(commands(lang),/<dialog/);
  }
});

test('exact gate name wins over command and gate substrings in both languages', () => {
  for (const [q,kind] of [['و','AND'],['OR','OR'],['عاكس','NOT'],['XNOR','XNOR']]) {
    for (const lang of [0,1]) {
      assert.equal(commandList(lang,q).match(/<button data-[a-z]+="([^"]+)"/)?.[1],kind);
    }
  }
});
