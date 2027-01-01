import { signals, tokens, type Level, type Palette } from './workspace.js';
import type { Kind, Part } from './board.js';

export const drawings = ['schematic','traces','graphite','logic','phosphor','etched','paper'] as const;
export type Drawing = typeof drawings[number];
const ink = {
  AND:'#80eee1', OR:'#ff95ca', NOT:'#ffe497', NAND:'#98baff',
  NOR:'#a3f6ba', XOR:'#ffad92', XNOR:'#cea8ff',
};
export function gateArt(kind: Exclude<Kind,'LED'|'SWITCH'>, inputs: number) {
  const mark = kind === 'NOT' ? '1' : kind.includes('AND') ? '&' :
    kind.startsWith('X') ? (inputs>2 ? 'XOR' : '=1') : '≥1';
  return { mark, invert: kind.startsWith('N') || kind==='XNOR', ink:ink[kind] };
}
export const indicator = (v?: Level) => v==='high';
export const lever = (v: number) => v ? {x:21,y:0} : {x:15,y:-20};

const bench = {...tokens['lab-bench'], canvas:'#000000', grid:'#181818', major:'#181818',
  high:'#51ff53', low:'#9494ff', muted:'#b6b7bf', ink:'#e0e1e7'};
const sky = {...tokens['lab-bench'],canvas:'#0c0c18',high:'#76f2b3',low:'#a2b1ed'};
const tube={...bench,canvas:'#091310',grid:'#152723',major:'#233830',muted:'#bdedd3',high:'#83ffc1',low:'#9ad7ff'};
const violet={...bench,canvas:'#05040c',grid:'#0e0b20',major:'#1a1331',muted:'#b1a3ff',ink:'#edeaff'};
export function surface(drawing: Drawing): Palette {
  if (drawing==='paper') return tokens['daylight-classroom'];
  if (drawing==='logic') return sky;
  if (drawing==='phosphor') return tube;
  return drawing==='etched' ? violet : bench;
}
type Context = CanvasRenderingContext2D;
export function stars(c: Context, w: number, h: number) {
  const g=c.createRadialGradient(w*.3,h*.75,0,w*.3,h*.75,Math.max(w,h)*.78);
  g.addColorStop(0,'#36162e'); g.addColorStop(.48,'#1a122b'); g.addColorStop(1,'#090b13');
  c.fillStyle=g; c.fillRect(0,0,w,h);
  // Fixed points, independent of the redraw rate.
  let seed=927;
  const unit=()=>((seed=seed*16807%2147483647)/2147483647);
  for (let i=0;i<Math.min(550,w*h/2200);i++) {
    const x=unit()*w, y=unit()*h, r=unit()+.45;
    c.fillStyle=i%8 ? '#f4eaff55' : '#fff4ffbe';
    c.fillRect(x,y,r,r);
  }
}

// Give thin wires a pixel at classroom zoom without joining neighbouring traces.
export function wireWidth(v: Level|undefined, style: Drawing, zoom: number) {
  const scale = Math.max(style==='logic' ? .85 : .63, Math.min(1.55,.51/zoom));
  return (v ? signals[v].width : 2)*scale;
}

// Two round caps extend into each gap by one combined stroke width.
export function wireDash(v: Level|undefined, width: number, zoom: number) {
  if (!v || !signals[v].dash.length) return [];
  const unit = Math.max(1,.6/zoom);
  return signals[v].dash.map((length,i)=>i%2 ? Math.max(length,width+1.5/zoom) : length*unit);
}

export function symbol(c: Context, part: Part, v: Level|undefined, style: Drawing, p: Palette,
  outline: (kind:string)=>{path:string; base:string; invert:boolean}, zoom=1) {
  const {kind,id}=part;
  const compact = zoom<.75;
  const minimum = Math.min(27,10.2/zoom);
  const stroke = (w:number)=>Math.max(w,Math.min(3,1/zoom));
  const tone=p[v??'muted'], bit=v ? signals[v].badge : '·';
  const line=(d: string, color=p.muted, width=1.55, fill?: string)=>{
    const shape=new Path2D(d);
    if (fill) { c.fillStyle=fill; c.fill(shape); }
    c.lineWidth=stroke(width); c.strokeStyle=color; c.stroke(shape);
  };
  const dot=(x:number,y:number,r:number,col:string,fill=p.canvas)=>{
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle=fill; c.fill();
    c.strokeStyle=col; c.lineWidth=stroke(1.7); c.stroke();
  };
  const text=(s:string,x:number,y:number,size=14,col=p.muted,limit=112)=>{
    const px=Math.max(size,minimum);
    c.fillStyle=col; c.font='500 '+px+'px "Segoe UI",sans-serif';
    c.fillText(s,x,y,limit);
  };
  if (kind==='SWITCH' || kind==='LED') {
    const source=kind==='SWITCH';
    const mark=source ? String(part.value) : bit;
    if (style==='logic') {
      line(source?'M20 0H60':'M-60 0H-20',tone,2);
      dot(0,0,20,tone,tone+'24'); text(mark,0,0,22,tone);
      text(id,source?(compact?-45:-35):0,source?0:39,17,p.ink,source?44:100);
    } else if (source) {
      const tip=lever(part.value);
      line('M-21 0L'+tip.x+' '+tip.y+'M21 0H60',tone,1.9);
      dot(-21,0,4.5,tone); dot(21,0,4.5,tone);
      text(id,0,compact?-43:-37); text(mark,0,compact?30:22,16,tone);
    } else {
      if (indicator(v)) {
        const light=c.createRadialGradient(0,0,0,0,0,34);
        light.addColorStop(0,tone+'ea'); light.addColorStop(.48,tone+'76'); light.addColorStop(1,tone+'00');
        c.fillStyle=light; c.fillRect(-34,-34,68,68);
      }
      line('M-60 0H-13',tone);
      line('M-13 -13L13 0L-13 13ZM13 -13V13',indicator(v)?p.ink:p.muted);
      line('M-5 -17L2 -30M-4 -27L2 -30V-24M5 -14L12 -27M6 -24L12 -27V-21',indicator(v)?tone:p.muted);
      text(id,0,compact?39:33); text(mark,compact?41:32,-15,15,tone);
    }
    return;
  }
  const n='inputs' in part ? part.inputs : kind==='NOT'?1:2;
  const art=gateArt(kind,n);
  if (style==='logic' || style==='phosphor') {
    const shade=style==='phosphor'?p.muted:art.ink;
    const o=outline(kind);
    c.save();
    if (art.invert && kind!=='NOT') c.translate(-6,0);
    if (n===4) c.scale(1,1.25);
    line(o.path,shade,2.7,p.canvas); line(o.path,shade,2.7,shade+'22');
    c.restore();
    if (art.invert) dot(34,0,5.5,shade);
    text(kind,0,-49,15,shade); text(id,0,49,13);
  } else if (style==='etched') {
    c.save();
    if (compact) c.scale(1,.78);
    line('M-39 -23L0 -42L39 -23V23L0 42L-39 23Z',p.muted,1,p.canvas);
    line('M-39 13L0 32L39 13M0 32V42M-39 18L0 37L39 18',p.muted,1);
    line('M-39 -23L0 -4L39 -23L0 -42Z',p.muted,1.5,'#23164e');
    line('M-32 -22L0 -37L32 -22L0 -8Z','#ac76ff',1.2,'#432486');
    for (let i=0;i<5;i++) {
      const x=6+i*6, y=33-i*3;
      line('M'+x+' '+y+'v9l6 3M-'+x+' '+y+'v9l-6 3',p.muted,1.3);
    }
    c.restore();
    if (art.invert) dot(44,0,5,p.muted);
    text(kind,0,compact?51:10,14,p.ink,compact?112:68); text(id,0,compact?-17:-22,13,p.ink,56);
  } else {
    line('M-25 -38H25V38H-25Z',p.muted,1.6,p.canvas);
    if (art.invert) dot(31,0,6,p.muted);
    text(art.mark,0,-18,16,p.ink,44); text(id,0,18,13,p.muted,44);
    text(kind,0,-51,12);
  }
}
