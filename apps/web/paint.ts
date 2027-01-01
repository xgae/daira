import { conflicts, level, signals, tokens, type Palette } from './workspace.js';
import { key, pins, snap, type Part, type Point, type Pin, type Sheet, type Reading } from './board.js';

export type View = Point & { k: number };
export type Pick = string | number | undefined;
export type Hit = { pin?: Pin; part?: Part; wire?: number };
export const world = (v: View, p: Point) => ({ x: (p.x - v.x)/v.k, y: (p.y - v.y)/v.k });

export function zoom(v: View, p: Point, scale: number): View {
  const k = Math.max(0.25, Math.min(3, scale));
  const at = world(v, p);
  return { x: p.x - k * at.x, y: p.y - k * at.y, k };
}

export function fit(sheet: Sheet, width: number, height: number): View {
  if (!sheet.parts.length) return { x: width/2, y: height/2, k: 1 };
  const xs = sheet.parts.map(p => p.x), ys = sheet.parts.map(p => p.y);
  const left = Math.min(...xs), right = Math.max(...xs), bottom = Math.max(...ys)+100;
  let top = Math.min(...ys)-100;
  for (const line of paths(sheet, sheet.parts.flatMap(pins))) {
    for (const p of line) top = Math.min(top, p.y-20);
  }
  const k = Math.min(1.4, Math.max(1,width)/(right-left+240), Math.max(1,height)/(bottom-top));
  return { x: (width - k*(left+right))/2, y: (height - k*(top+bottom))/2, k };
}

export function route(out: Pin, dest: Pin, inputs = 2): Point[] {
  const index = 'ABCD'.indexOf(dest.pin);
  if (dest.x - out.x < 30) {
    const clearance = 20 + index*10;
    const x = out.x+clearance, end = dest.x-clearance, y = Math.min(out.y,dest.y)-60-clearance;
    return [out, { x, y: out.y }, { x,y }, { x: end,y }, { x: end,y: dest.y }, dest];
  }
  if (out.y === dest.y) return [out,dest];
  // Divide the channel by input count. In tight spaces snapping could merge distinct traces.
  const spacing = (dest.x-out.x)/(inputs+1);
  const bend = out.x + (index+1)*spacing;
  const x = spacing < 10 ? bend : snap(bend);
  return [out, { x, y: out.y }, { x, y: dest.y }, dest];
}

function paths(sheet: Sheet, terminals: Pin[]) {
  const index = new Map(terminals.map(p => [p.key,p]));
  const counts = new Map(sheet.parts.map(p => [p.id, 'inputs' in p ? p.inputs : 2]));
  return sheet.wires.map(w => {
    const a = index.get(key(w.from))!, b = index.get(key(w.to))!;
    return a.pin === 'Y' ? route(a,b,counts.get(b.componentId)) : route(b,a,counts.get(a.componentId));
  });
}

// Mark forks on a shared output lead. A geometric crossing has no electrical meaning.
export function branches(sheet: Sheet, wires = paths(sheet, sheet.parts.flatMap(pins))) {
  const groups = new Map<string, Point[][]>();
  const dots: (Point & { source: string })[] = [];
  wires.forEach((line,i) => {
    const wire = sheet.wires[i]!;
    const source = key(wire.from.pin === 'Y' ? wire.from : wire.to);
    if (!groups.has(source)) groups.set(source, []);
    groups.get(source)!.push(line);
  });
  for (const [source,lines] of groups) {
    if (lines.length < 2) continue;
    for (const line of lines) {
      if (line.length < 3) continue;
      const { x,y } = line[1]!;
      const dir = Math.sign(line[2]!.y-y);
      const split = lines.some(other => other[1]!.x > x ||
        (other[1]!.x === x && other.length > 2 && Math.sign(other[2]!.y-y) !== dir));
      if (split && !dots.some(d => d.x === x && d.y === y && d.source === source)) dots.push({ x,y,source });
      const turn = line[2]!.y;
      const fork = lines.some(other => other[1]!.x === x && other.length > 2 &&
        dir * (other[2]!.y - turn) > 0);
      if (fork && !dots.some(d => d.x === x && d.y === turn && d.source === source)) {
        dots.push({ x,y:turn,source });
      }
    }
  }
  return dots;
}

export function hit(sheet: Sheet, p: Point, k: number): Hit {
  const terminals = sheet.parts.flatMap(pins);
  const distance = (t: Point) => Math.hypot(t.x-p.x,t.y-p.y);
  const near = terminals.filter(t => distance(t) < Math.min(17, Math.max(10,13/k)));
  if (near.length) return { pin: near.sort((a,b) => distance(a)-distance(b))[0]! };
  const part = sheet.parts.find(t => Math.abs(t.x-p.x) < 46 && Math.abs(t.y-p.y) < 53);
  if (part) return { part };
  const wires = paths(sheet,terminals);
  // Several wires can be inside the pick radius at low zoom. Prefer the closest one.
  const gap = (x: number, a: number, b: number) => Math.max(0, Math.min(a,b)-x, x-Math.max(a,b));
  let closest: Hit = {}, best = (6/k)**2;
  for (let i=wires.length-1; i>=0; i--) {
    const line = wires[i]!;
    for (let j=1; j<line.length; j++) {
      const a = line[j-1]!, b = line[j]!;
      const d = gap(p.x,a.x,b.x)**2 + gap(p.y,a.y,b.y)**2;
      if (d < best) { closest = { wire:i }; best = d; }
    }
  }
  return closest;
}

export const shapes = {
  NOT: 'M-32 -30 L28 0 L-32 30Z',
  AND: 'M-35 -31 H3 A31 31 0 0 1 3 31 H-35Z',
  OR: 'M-36 -31 Q14 -33 35 0 Q14 33 -36 31 Q-15 0 -36 -31Z',
  XOR: 'M-43 -31 Q-22 0 -43 31 M-33 -31 Q14 -33 35 0 Q14 33 -33 31 Q-12 0 -33 -31Z',
};
export function outline(kind: string) {
  const base = kind === 'NOT' ? 'NOT' : kind.includes('AND') ? 'AND' :
    kind.startsWith('X') ? 'XOR' : 'OR';
  return { path: shapes[base], invert: ['NOT','NOR','NAND','XNOR'].includes(kind), base };
}

let pattern: { palette: Palette; dots: CanvasPattern; size: number } | undefined;
function grid(c: CanvasRenderingContext2D, p: Palette, k: number) {
  const size = k < .65 ? 40 : k > 1.6 ? 10 : 20;
  if (pattern?.palette !== p || size !== pattern.size) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = size*5;
    const t = tile.getContext('2d')!;
    for (let i=0; i<5; i++) {
      t.fillStyle = i ? p.grid : p.major;
      t.fillRect(i*size,0,1,tile.height);
      t.fillRect(0,i*size,tile.width,1);
    }
    pattern = { palette:p, dots:c.createPattern(tile,'repeat')!, size };
  }
  return pattern.dots;
}

export function paint(canvas: HTMLCanvasElement, v: View, sheet: Sheet, r: Reading | undefined,
  pick: Pick, start: Pin | undefined, cursor: Point | undefined, hover: Pin | undefined,
  p: Palette = tokens['daylight-classroom']) {
  const {ink,canvas:paper,accent} = p;
  const shorted = conflicts(sheet,r);
  const state = (pin: string) => level(r?.values[pin], shorted.has(pin));
  const colorOf = (pin: string) => p[state(pin) ?? 'muted'];
  const c = canvas.getContext('2d')!;
  const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(2,devicePixelRatio);
  if (canvas.width !== Math.round(w*d) || canvas.height !== Math.round(h*d)) {
    canvas.width = Math.round(w*d);
    canvas.height = Math.round(h*d);
  }
  c.setTransform(d,0,0,d,0,0);
  c.fillStyle = paper; c.fillRect(0,0,w,h);
  c.translate(v.x,v.y); c.scale(v.k,v.k);
  c.fillStyle = grid(c,p,v.k); c.fillRect(-v.x/v.k,-v.y/v.k,w/v.k,h/v.k);
  c.lineJoin = c.lineCap = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const stroke = (points: Point[], color: string, width = 2.5) => {
    c.beginPath(); c.strokeStyle = color; c.lineWidth = width;
    points.forEach(p => c.lineTo(p.x,p.y)); c.stroke();
  };
  const circle = (x: number,y: number,size: number,fill: string,border: string) => {
    c.beginPath(); c.arc(x,y,size,0,Math.PI*2); c.fillStyle = fill; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = border; c.stroke();
  };
  const label = (s: string,x: number,y: number,size=15,color=ink) => {
    c.font = 'bold ' + size + 'px Arial'; c.fillStyle = color; c.fillText(s,x,y);
  };
  // Wire ends must remain continuous right up to a selected pin.
  const selected = typeof pick === 'string' && sheet.parts.find(p => p.id === pick);
  if (selected) {
    c.fillStyle = p.tint; c.strokeStyle = accent; c.lineWidth = 1.6;
    c.beginPath(); c.roundRect(selected.x-70,selected.y-58,140,116,12); c.fill(); c.stroke();
  }
  const wires = paths(sheet, sheet.parts.flatMap(pins));
  wires.forEach((line,i) => {
    const pin = key(sheet.wires[i]!.from), value = state(pin);
    const cue = value && signals[value];
    stroke(line,pick === i ? accent : paper, pick === i ? 10 : 8);
    c.setLineDash(cue?.dash ?? []);
    stroke(line,colorOf(pin),cue?.width ?? 2);
    c.setLineDash([]);
  });
  for (const {x,y,source} of branches(sheet,wires)) {
    const color = colorOf(source);
    circle(x,y,3.5,color,color);
  }
  if (start && cursor) {
    const end = hover ?? cursor;
    c.setLineDash([7,5]); stroke([start,{x:end.x,y:start.y},end],accent); c.setLineDash([]);
  }
  for (const part of sheet.parts) {
    const {x,y,id,kind} = part;
    c.save(); c.translate(x,y);
    const contacts = pins(part);
    for (const t of contacts) {
      const input = t.pin !== 'Y';
      stroke([{x:t.x-x,y:t.y-y},{x:input ? -10 : 10,y:t.y-y}],colorOf(t.key));
    }
    const output = contacts.at(-1)!.key;
    const val = state(output), color = colorOf(output);
    if (kind === 'SWITCH') {
      const on = part.value === 1;
      c.beginPath(); c.roundRect(-39,-21,78,42,21);
      const track = on ? p.high : p.low;
      c.fillStyle = p.raised; c.fill(); c.strokeStyle = track; c.lineWidth = 2; c.stroke();
      circle(on ? 17 : -17,0,13,track,track);
      label(String(part.value),on ? -17 : 17,1,19,track);
      label(id,0,-40,15,p.muted);
    } else if (kind === 'LED') {
      circle(0,0,27,p.panel,color);
      circle(0,0,20,val === 'high' ? p.high : p.raised,color);
      if (val === 'high') for (let i=-1;i<=1;i++) {
        stroke([{x:i*15,y:-32},{x:i*19,y:-41}],color,3);
      }
      label(val ? signals[val].badge : '·',0,1,21,val === 'high' ? paper : color); label(id,0,46,15,p.muted);
    } else {
      const {path,base,invert} = outline(kind);
      c.save();
      if (invert && base !== 'NOT') c.translate(-6,0);
      if (contacts.length === 5) c.scale(1,1.25);
      c.fillStyle = p.raised; c.strokeStyle = accent; c.lineWidth = 2.5;
      const body = new Path2D(path); c.fill(body); c.stroke(body);
      c.restore();
      if (invert) circle(34,0,5.5,p.panel,accent);
      label(kind,base === 'NOT' ? -12 : invert ? -5 : 0,1,base === 'NOT' ? 11 : 13);
      label(id,0,-49,14,p.muted);
    }
    for (const pin of contacts) {
      const value = state(pin.key), tint = colorOf(pin.key);
      const px = pin.x-x, py = pin.y-y;
      if (pin.key === hover?.key || pin.key === start?.key) circle(px,py,11,p.tint,accent);
      if (value === 'floating') {
        c.save(); c.translate(px,py); c.rotate(Math.PI/4);
        c.fillStyle = paper; c.fillRect(-5,-5,10,10); c.strokeStyle = tint;
        c.lineWidth = 2; c.strokeRect(-5,-5,10,10); c.restore();
      } else circle(px,py,5,value === 'high' ? tint : paper,tint);
      if (value === 'conflict') { circle(px,py,7,tint,tint); label('!',px,py,14,paper); }
      if (value === 'unknown') label('×',px,py,15,tint);
    }
    c.restore();
  }
}
