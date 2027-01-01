import { test } from 'node:test';
import assert from 'node:assert/strict';
import { measure, example } from '../apps/web/dist/board.js';
import { defaults, preferences, themes, layouts, shapes, tokens, signals, conflicts, level, css } from '../apps/web/dist/workspace.js';

test('all 24 choices round trip independently and never persist circuit data', () => {
  assert.deepEqual(themes, ['lab-bench','midnight-navy','phosphor','daylight-classroom']);
  assert.deepEqual(layouts, ['studio','focus']);
  assert.deepEqual(shapes, ['square','soft','round']);
  const store = new Map();
  const open = () => preferences(() => ({ getItem:k=>store.get(k)??null, setItem:(k,v)=>store.set(k,v) }));
  const p = open();
  for (const theme of themes) for (const layout of layouts) for (const shape of shapes) {
    const expected = {theme,layout,shape};
    p.set('theme',theme); p.set('layout',layout); p.set('shape',shape);
    assert.deepEqual(open().value,expected);
    assert.deepEqual(JSON.parse([...store.values()][0]),expected);
    assert.equal(store.size,1);
    assert.equal(p.status,'saved');
  }
  assert.throws(()=>p.set('layout','other'), RangeError);
  assert.throws(()=>p.set('worker','focus'), RangeError);
});

test('refused access and invalid data leave an operable in-memory profile', () => {
  const denied = () => { throw new Error('unavailable'); };
  for (const get of [denied, ()=>({getItem:denied,setItem:denied}), ()=>({getItem:()=>null,setItem:denied})]) {
    const p = preferences(get);
    assert.deepEqual(p.value,defaults);
    p.set('layout','focus');
    assert.equal(p.value.layout,'focus');
    assert.equal(p.status,'memory');
  }
  for (const raw of ['{','null','[]','{"theme":"constructor"}','{"theme":"<body>","layout":"focus","shape":"round"}']) {
    const p=preferences(()=>({ getItem:()=>raw, setItem:denied }));
    assert.deepEqual(p.value,defaults);
    assert.equal(p.status,'invalid');
  }
});

function brightness(hex) {
  assert.match(hex,/^#[0-9a-f]{6}$/i);
  return [0.2126,0.7152,0.0722].reduce((sum,w,i)=>{
    const s=parseInt(hex.slice(1+2*i,3+2*i),16)/255;
    return sum+w*(s<=0.04045?s/12.92:((s+0.055)/1.055)**2.4);
  },0);
}
function ratio(a,b) {
  const l=brightness(a), r=brightness(b);
  return (Math.max(l,r)+0.05)/(Math.min(l,r)+0.05);
}

test('signals and their non-colour cues stay stable and readable in every theme', () => {
  assert.deepEqual([0,1,'X','Z'].map(v=>level(v,false)),['low','high','unknown','floating']);
  assert.equal(level('X',true),'conflict');
  assert.equal(level(undefined,false),undefined);
  assert.deepEqual(Object.values(signals).map(s=>s.badge),['0','1','X','Z','!']);
  assert.equal(new Set(Object.values(signals).map(s=>JSON.stringify([s.width,s.dash]))).size,5);
  for(const theme of themes) {
    const t=tokens[theme];
    for(const role of [...Object.keys(signals),'ink','muted','accent']) {
      for(const bg of ['canvas','panel','raised','tint']) {
        assert.ok(ratio(t[role],t[bg])>=4.5,theme+' '+role+' on '+bg);
      }
      assert.ok(css.includes('--'+role+':'+t[role]));
    }
    assert.ok(ratio(t.edge,t.panel)>=3);
    assert.ok(ratio(t.onAccent,t.accent)>=4.5);
  }
});

test('only the actual shorted net is a conflict, not downstream X or agreeing outputs', () => {
  const sheet=example();
  sheet.wires.push({from:{componentId:'A',pin:'Y'},to:{componentId:'B',pin:'Y'}});
  const reading=measure(sheet);
  assert.equal(reading.values['S.A'],'X');
  assert.deepEqual([...conflicts(sheet,reading)].sort(),['A.Y','B.Y','U1.A','U1.B','U2.A','U2.B']);
  sheet.parts[1].value=1;
  assert.equal(conflicts(sheet,measure(sheet)).size,0);
  assert.equal(conflicts(sheet,undefined).size,0);
});
