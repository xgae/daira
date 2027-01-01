import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Board, example, measure } from '../apps/web/dist/board.js';
import { branches } from '../apps/web/dist/paint.js';
import * as panel from '../apps/web/dist/panel.js';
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

test('the editable seven-gate example uses the same pair of switches for all four rows', () => {
  const b = new Board(example());
  b.clear(panel.gateSheet());
  const result = () => measure(b.sheet);
  assert.equal(b.sheet.parts.length,16);
  assert.equal(b.sheet.wires.length,20);
  assert.deepEqual(result().issues,[]);
  const expected = [
    ['00','1010101'], ['01','1011010'], ['10','0011010'], ['11','0101001'],
  ];
  const table = result().table;
  assert.deepEqual(table.inputs,['A','B']);
  assert.deepEqual(table.outputs,['Q1','Q2','Q3','Q4','Q5','Q6','Q7']);
  assert.deepEqual(table.rows.map(row=>[row.inputs,row.outputs]),expected);
  const dots = branches(b.sheet);
  assert.equal(dots.filter(d=>d.source==='A.Y').length,6);
  assert.equal(dots.filter(d=>d.source==='B.Y').length,5);
  assert.equal(new Set(dots.map(d=>d.x+','+d.y)).size,11);
  const [a,bInput] = b.sheet.parts;
  assert.ok(!dots.some(d=>d.source==='A.Y' && d.y===bInput.y));
  assert.ok(!dots.some(d=>d.source==='B.Y' && d.y===-20));
  assert.equal(b.move('A',{x:a.x+10,y:a.y}),undefined);
  b.undo();
  assert.equal(result().table.activeRow,2);
  b.toggle('B');
  assert.equal(result().table.activeRow,3);
  assert.equal(b.move('U3',{x:140,y:-140}),undefined);
  assert.equal(result().values['Q3.A'],0);
  b.remove('U3');
  assert.equal(result().values['Q3.A'],'Z');
  assert.equal(result().table,undefined);
  b.undo();
  assert.equal(result().values['Q3.A'],0);
  b.undo(); b.undo(); b.undo();
  assert.deepEqual(b.sheet,example());
});

test('both languages offer the comparison and the library follows the selected drawing', () => {
  for (const lang of [0,1]) {
    assert.match(layout(lang),/value="compare"/);
    for (const query of ['البوابات السبع','Seven gates']) {
      assert.match(commandList(lang,query), /data-command="compare"/);
    }
    const library=palette(lang,'');
    assert.equal(library.match(/class="symbol block"/g)?.length,9);
    assert.equal(library.match(/class="symbol chip"/g)?.length,7);
    assert.equal(library.match(/<text direction="ltr"/g)?.length,7);
    assert.match(library,/>&amp;<\/text>/);
    assert.match(library,/>=1<\/text>/);
    assert.match(library,/>≥1<\/text>/);
    assert.match(commands(lang),/data-drawing=logic/);
    assert.match(commands(lang),/data-drawing=etched/);
  }
});

test('the orbital mark keeps two open rings and its orbit at small sizes', async () => {
  const { runInNewContext } = await import('node:vm');
  const { iconCode } = await import('./export-icons.mjs');
  const { markSpec, drawMark } = runInNewContext(await iconCode()+';DairaMark');
  const { themes } = await import('../apps/web/dist/workspace.js');
  const inks=new Set();
  for (const theme of themes) {
    const tab=markSpec(theme,16), header=markSpec(theme,40), large=markSpec(theme,512);
    assert.deepEqual([tab.detail,header.detail,large.detail],['small','medium','full']);
    assert.equal(tab.paper,theme==='daylight-classroom');
    assert.ok(tab.stroke*16/tab.span>=1,'at least one pixel on the tab');
    assert.ok(tab.stroke>header.stroke && header.stroke>large.stroke);
    assert.ok(tab.span<large.span,'optical sizing at the smallest scale');
    assert.deepEqual(tab.inks,large.inks);
    inks.add(tab.inks.join('/'));
    const calls=[];
    const ctx={
      save(){}, restore(){}, scale(){}, translate(){}, fill(){}, fillRect(){}, beginPath(){}, arc(){},
      moveTo(){}, lineTo(){}, stroke(p){if(p)calls.push(p.d);},
      createLinearGradient(){return {addColorStop(){}};},
    };
    class Path {constructor(d){this.d=d;}}
    drawMark(ctx,theme,16,Path);
    assert.ok(calls.some(s=>s.includes('A282 282')));
    assert.ok(calls.some(s=>s.includes('A195 195')));
    assert.ok(calls.some(s=>s.includes('C')));
    const simple=calls.length;
    calls.length=0;
    drawMark(ctx,theme,512,Path);
    assert.ok(calls.length>simple,'fine circuit tracks are present only at larger sizes');
  }
  assert.equal(inks.size,4);
  for(const size of [0,NaN,Infinity,-1,0.1])assert.throws(()=>markSpec('lab-bench',size),{name:'RangeError'});
});
