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

test('aligned switches feeding four gate pins keep individually selectable vertical wires', () => {
  // All traces cross y=-100. There is 200px of clear space from x=60 to x=260.
  const sources = [0,1,2,3].map(i => ({
    id:'I'+i, kind:'SWITCH', value:0, x:0, y:-640+i*140,
  }));
  const parts = [...sources, { id:'G', kind:'AND', inputs:4, x:320, y:0 }];
  const wires = ['A','B','C','D'].map((pin,i) => ({
    from:{ componentId:'I'+i, pin:'Y' }, to:{ componentId:'G', pin },
  }));
  for (const [i,x] of [100,140,180,220].entries()) {
    assert.equal(hit({parts,wires}, {x,y:-100}, 1).wire, i);
  }
  assert.deepEqual(branches({parts,wires}), []);
});

test('three adjacent wires stay separately selectable at the minimum spacing', () => {
  const sources = [0,1,2].map(i => ({
    id:'S'+i, kind:'SWITCH', value:0, x:0, y:-500+i*140,
  }));
  const parts = [...sources, { id:'U', kind:'OR', inputs:3, x:150, y:0 }];
  const wires = ['A','B','C'].map((pin,i) => ({
    from:{ componentId:'S'+i, pin:'Y' }, to:{ componentId:'U', pin },
  }));
  for (const [i,x] of [67.5,75,82.5].entries()) {
    assert.equal(hit({parts,wires}, {x,y:-100}, 1).wire, i);
    assert.equal(hit({parts,wires}, {x,y:-100}, 0.5).wire, i);
  }
});

test('backward wires from two aligned switches separate on both sides of a gate', () => {
  const parts = [
    { id:'S1', kind:'SWITCH', x:220, y:0, value:1 },
    { id:'S2', kind:'SWITCH', x:220, y:150, value:0 },
    { id:'G', kind:'AND', x:0, y:0 },
  ];
  const wires = ['A','B'].map((pin,i) => ({
    from:{ componentId:'S'+(i+1), pin:'Y' }, to:{ componentId:'G', pin },
  }));
  for (const [i,xs] of [[300,-80],[310,-90]].entries()) {
    for (const x of xs) assert.equal(hit({parts,wires}, {x,y:-40}, 1).wire, i);
  }
});

test('fit keeps the outermost return wire inside a short canvas', () => {
  const src = { id:'S', kind:'SWITCH', x:220, y:0, value:1 };
  const dest = { id:'G', kind:'AND', inputs:4, x:0, y:150 };
  const wires = [{ from:{ componentId:'S', pin:'Y' }, to:{ componentId:'G', pin:'D' } }];
  const {x,y,k} = fit({parts:[src,dest],wires}, 902, 400);
  for (const p of route(pins(src)[0],pins(dest)[3],4)) {
    assert.ok(x+k*p.x >= 5 && x+k*p.x <= 897);
    assert.ok(y+k*p.y >= 5 && y+k*p.y <= 395);
  }
});

test('schematic gates have the right mark, output bubble and independent gate colour', async () => {
  const { gateArt } = await import('../apps/web/dist/symbols.js');
  const types = ['NOT','AND','OR','XOR','NAND','NOR','XNOR'];
  const art = types.map(k=>gateArt(k,2));
  assert.deepEqual(art.map(a=>a.mark),['1','&','≥1','=1','&','≥1','=1']);
  assert.deepEqual(art.map(a=>a.invert),[true,false,false,false,true,true,true]);
  assert.equal(new Set(art.map(a=>a.ink)).size,7);
  // Three highs have odd parity. "=1" would incorrectly promise exactly one.
  assert.equal(gateArt('XOR',3).mark,'XOR');
  assert.equal(gateArt('XNOR',4).mark,'XOR');
});

test('the diode emits only for a measured high, and switch contacts follow the actual source', async () => {
  const { indicator, lever } = await import('../apps/web/dist/symbols.js');
  assert.deepEqual(['high','low','unknown','floating','conflict',undefined].map(indicator),
    [true,false,false,false,false,false]);
  assert.equal(lever(1).y,0);
  assert.ok(lever(0).y<0);
  for (const part of example().parts) for (const pin of pins(part)) {
    assert.equal(Math.abs(pin.x%10)+Math.abs(pin.y%10),0);
    assert.equal(hit(example(),pin,1).pin.key,pin.key);
  }
});

test('each drawing has a distinct signal colours against its background', async () => {
  const { drawings, surface } = await import('../apps/web/dist/symbols.js');
  assert.deepEqual(drawings,['schematic','traces','graphite','logic','phosphor','etched','paper']);
  for (const drawing of drawings) {
    const p=surface(drawing);
    assert.equal(new Set([p.high,p.low,p.floating,p.conflict,p.unknown,p.canvas]).size,6);
  }
  assert.equal(surface('schematic').canvas,'#000000');
  assert.equal(surface('traces').grid,'#181818');
});

test('every drawing renders real high, low, paused and disconnected indicators', async t => {
  const {paint} = await import('../apps/web/dist/paint.js');
  const {measure, Board} = await import('../apps/web/dist/board.js');
  const {drawings} = await import('../apps/web/dist/symbols.js');
  const labels=[], paths=[];
  const context={
    arc(){},beginPath(){},createPattern(){return {};},fill(){},lineTo(){},fillRect(){},strokeRect(){},
    createRadialGradient(){return {addColorStop(){}};},translate(){},rotate(){},scale(){},
    setLineDash(){},save(){},restore(){},setTransform(){},stroke(){},fillText(s){labels.push(s);},
  };
  const canvas={clientWidth:900,clientHeight:500,getContext:()=>context};
  const env={document:{createElement:()=>({getContext:()=>context})}, devicePixelRatio:1,
    Path2D:class {constructor(d){paths.push(d);}}};
  for (const [k,v] of Object.entries(env)) {
    const old=Object.getOwnPropertyDescriptor(globalThis,k);
    Object.defineProperty(globalThis,k,{value:v,configurable:true});
    t.after(()=>{if(old) Object.defineProperty(globalThis,k,old); else delete globalThis[k];});
  }
  for (const style of drawings) {
    const b=new Board(example());
    const render=(reading)=>{
      labels.length=paths.length=0;
      paint(canvas,fit(b.sheet,900,500),b.sheet,reading,undefined,undefined,undefined,undefined,undefined,style);
      assert.ok(!paths.some(d=>/NaN|undefined/.test(d)));
      assert.ok(labels.includes('S') && labels.includes('C'));
      return labels.filter(v=>['1','0','·','Z'].includes(v)).slice(-2);
    };
    assert.deepEqual(render(measure(b.sheet)),['1','0'],style);
    b.toggle('B');
    assert.deepEqual(render(measure(b.sheet)),['0','1'],style);
    assert.deepEqual(render(undefined),['·','·'],style);
    b.cut(4);
    assert.deepEqual(render(measure(b.sheet)),['Z','1'],style);
  }
});

test('fitting seven gates in a 390-pixel pane keeps wire weights and labels readable', async t => {
  const { symbol, surface, drawings, wireWidth } = await import('../apps/web/dist/symbols.js');
  const { outline } = await import('../apps/web/dist/paint.js');
  const { gateSheet } = await import('../apps/web/dist/panel.js');
  const sheet=gateSheet(), {k}=fit(sheet,780,390);
  assert.equal(k,.375);
  const labels=[];
  const context={
    arc(){},beginPath(){},fill(){},fillRect(){},stroke(){},save(){},restore(){},translate(){},scale(){},
    createRadialGradient(){return {addColorStop(){}};},
    fillText(s,x,y){ labels.push({s,size:Number(this.font.match(/([.0-9]+)px/)[1]),x,y}); },
  };
  const old=Object.getOwnPropertyDescriptor(globalThis,'Path2D');
  Object.defineProperty(globalThis,'Path2D',{value:class {},configurable:true});
  t.after(()=>{if(old) Object.defineProperty(globalThis,'Path2D',old); else delete globalThis.Path2D;});
  for (const style of drawings) {
    for (const part of sheet.parts) {
      labels.length=0;
      symbol(context,part,'low',style,surface(style),outline,k);
      const targets=part.kind==='SWITCH' ? [part.id,String(part.value)] :
        part.kind==='LED' ? [part.id,'0'] : [part.kind];
      for (const s of targets) {
        const label=labels.find(l=>l.s===s);
        assert.ok(label && label.size*k>=10, style+' '+s);
        assert.ok(Math.abs(label.y)+label.size/2<=65,style+' '+s);
      }
    }
    assert.ok(wireWidth('low',style,k)*k>=1);
    assert.ok(wireWidth('high',style,k)*k>=1.6);
    for (const scale of [.1,.25,k,.6,1,1.4,3]) {
      assert.ok(wireWidth('high',style,scale)>wireWidth('low',style,scale));
      assert.ok(wireWidth('conflict',style,scale)>wireWidth('unknown',style,scale));
    }
  }
  labels.length=0;
  symbol(context,sheet.parts[0],'high','schematic',surface('schematic'),outline,1.4);
  assert.equal(labels.find(l=>l.s==='A').size,14);
});

test('round stroke ends leave open gaps on dashed, dotted and dash-dot wires', async () => {
  const { wireDash, wireWidth, drawings } = await import('../apps/web/dist/symbols.js');
  for (const drawing of drawings) for (const zoom of [.25,.375,.65,1,1.4,3]) {
    for (const [state,n] of [['unknown',2],['floating',2],['conflict',4],['high',0],['low',0]]) {
      const width=wireWidth(state,drawing,zoom), dash=wireDash(state,width,zoom);
      assert.equal(dash.length,n);
      for (let i=1;i<n;i+=2) assert.ok((dash[i]-width)*zoom>=1.25,drawing+' '+state);
      if (n===4) assert.ok((dash[0]-dash[2])*zoom>=2);
    }
  }
});
