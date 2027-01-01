import { drawMark } from './branding.js';
import { css, themes, shapes, tokens } from './workspace.js';

const words = {
  'lab-bench':['طاولة المختبر','Lab Bench'], 'midnight-navy':['أزرق ليلي','Midnight Navy'],
  phosphor:['فسفوري','Phosphor'], 'daylight-classroom':['ضوء الصف','Daylight Classroom'],
  square:['حواف مربعة','Square'], soft:['حواف ناعمة','Soft'], round:['حواف دائرية','Round'],
  style:['المظهر','Appearance'], memory:['التفضيلات لهذه الجلسة فقط','Session preferences only'],
  invalid:['تعذّرت قراءة التفضيلات','Unreadable preferences'],
} as const;
export const frames = ['glass','rail','sidebar','terminal','gauges','plain'] as const;
const frameLabels = {
  glass:['زجاج','Glass'], rail:['شريط جانبي','Icon rail'], sidebar:['لوحات داكنة','Sidebar'],
  terminal:['طرفية','Terminal'], gauges:['أجهزة القياس','Instruments'], plain:['بسيط','Plain'],
} as const;
function framePicker(lang: 0|1) {
  const label=['نمط الواجهة','Interface style'][lang];
  return `<label class="frame" title="${label}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6L12 2L21 6L12 10ZM3 12L12 16L21 12M3 18L12 22L21 18"/></svg>
    <select data-frame-choice aria-label="${label}">${frames.map(k=>'<option value="'+k+'">'+frameLabels[k][lang]+'</option>').join('')}</select></label>`;
}

export function profileBar(lang: 0|1) {
  const choices = (key: 'theme'|'shape') => (key === 'theme' ? themes : shapes).map((v,i)=>{
    const name=words[v][lang];
    const style = key==='theme' ? 'background:'+tokens[themes[i]!].accent : 'border-radius:'+i*i*4+'px';
    return `<button data-${key}-choice="${v}" title="${name}" aria-label="${name}"><i style="${style}"></i></button>`;
  }).join('');
  return `<div class="profiles" aria-label="${words.style[lang]}">${framePicker(lang)}<em></em>${choices('theme')}<em></em>${choices('shape')}</div>`;
}
// Render at twice the display resolution. Layout changes and simulation results
// never regenerate the mark. A language switch replaces the header element.
function updateMark(theme: import('./workspace.js').Profile['theme']) {
  const header=document.getElementById('brandMark')!;
  const tab=document.getElementById('tabIcon')!;
  if (header.dataset.theme===theme && tab.dataset.theme===theme) return;
  function set(target: HTMLElement, attr: 'src'|'href', size: number) {
    if (target.dataset.theme===theme) return;
    const image=document.createElement('canvas');
    image.width=image.height=2*size;
    const ctx=image.getContext('2d')!;
    ctx.scale(2,2);
    drawMark(ctx,theme,size);
    target.setAttribute(attr,image.toDataURL());
    target.dataset.theme=theme;
  }
  set(header,'src',40);
  set(tab,'href',16);
}

export function displayProfile(profile: Readonly<import('./workspace.js').Profile>, status: string, lang: 0|1) {
  const root=document.documentElement;
  Object.assign(root.dataset,profile);
  updateMark(profile.theme);
  document.querySelectorAll<HTMLButtonElement>('.profiles button').forEach(b=>{
    b.setAttribute('aria-pressed', String(b.dataset.themeChoice===profile.theme || b.dataset.shapeChoice===profile.shape));
  });
  const msg=document.getElementById('storage')!;
  msg.textContent = status==='memory' || status==='invalid' ? words[status][lang] : '';
}

export const styles = css + `
*{box-sizing:border-box;scrollbar-width:thin;scrollbar-color:var(--edge) transparent}
:root{--r:9px;--line:1px solid var(--edge);color-scheme:dark}
[data-theme=daylight-classroom]{color-scheme:light}
[data-shape=square]{--r:1px}[data-shape=round]{--r:20px}
body{margin:0;font:14px/1.5 "Segoe UI",Tahoma,Arial,sans-serif;color:var(--ink);background:var(--base);height:100dvh;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:9px;padding:10px 12px 0}
:lang(ar) body{font-family:"Segoe UI",Tahoma,sans-serif;font-size:15px}
button,input,select{color:inherit;font:inherit;background:transparent;border:1px solid transparent;border-radius:var(--r)}
button{cursor:pointer;font-weight:600;padding:7px 9px;white-space:nowrap;justify-content:center;gap:7px}
button:disabled{opacity:.4;cursor:default}button:enabled:is(:hover,[aria-pressed=true]){background:var(--tint);color:var(--accent)}
:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
[hidden]{display:none!important}svg{height:18px;width:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
button,header,.brand,.tools,.bar,.zooms,.hint,footer,.legend,.levels,h2,h3,label,.profiles{display:flex;align-items:center}
header{gap:8px;font-size:14px;padding:0 3px;min-height:43px}
.brand{gap:9px;color:var(--accent);margin-inline-end:14px}.brand b{font-size:23px;color:var(--ink)}
.brand img{inline-size:40px;block-size:40px;border-radius:23%;flex:none}.brand span{display:none}
#clear,.tools,.profiles,#language{background:var(--panel);border:var(--line)}
.tools,.profiles{padding:2px;border-radius:calc(var(--r) + 2px)}.tools button{padding:6px}
#pause{background:var(--accent);color:var(--onAccent);padding-inline:16px;min-width:98px}
#pause:hover{outline:2px solid var(--accent)}#pause:before{content:'';height:12px;width:4px;border-inline:3px solid currentColor}
#pause.stopped:before{border:6px solid transparent;border-left:9px solid;height:0;width:0}
.profiles{gap:1px;margin-inline-start:auto}.profiles button{height:30px;width:30px;padding:0}
.profiles [aria-pressed=true]{border-color:var(--accent)}.profiles em{height:18px;border-inline-end:var(--line);margin-inline:4px}
.profiles i{width:15px;height:15px;border:1px solid currentColor}
[data-theme-choice] i{border-radius:50%;border-color:#515976}
main{display:grid;grid-template-columns:clamp(204px,16vw,244px) minmax(0,1fr) clamp(248px,20vw,320px);gap:9px;min-height:0}
aside,section{background:var(--panel);border:var(--line);border-radius:var(--r);min-width:0;min-height:0;overflow:auto}
aside{padding:14px}#bin{display:flex;flex-direction:column;padding:14px 10px 8px}
h2,h3{gap:8px}h2{font-size:17px;margin:0 4px 12px}h2 svg,h3 svg{color:var(--accent)}
h3{font-size:13px;color:var(--muted);margin:15px 5px 7px}
input,select{padding:7px 10px;border:var(--line);background:var(--canvas);min-width:0}
input{width:100%;font-size:14px}input::placeholder{color:var(--muted)}
#list{flex:1;overflow:auto;min-height:135px;margin-block:4px}
#list button{width:100%;justify-content:start;gap:9px;padding:5px 6px;min-height:40px}
#list b{font:600 13px Consolas,monospace}
#list span{margin-inline-start:auto;white-space:normal;font-weight:400;color:var(--muted);font-size:13px;text-align:end}
#list [aria-pressed=true]{border-color:var(--accent)}
.symbol{width:33px;height:28px;color:var(--accent);stroke-width:5;flex:none}
label{justify-content:space-between;border-block-start:var(--line);padding:9px 3px 2px;font-size:13px}
section{display:grid;grid-template-rows:auto minmax(150px,1fr) auto auto}
.bar{border-block-end:var(--line);padding:5px 12px;gap:13px}
#state{color:var(--high);display:flex;align-items:center;gap:7px;font-size:13px}
#state:before{content:'';width:7px;height:7px;border-radius:50%;background:currentColor}
#state[data-status=paused],#state[data-status=pending]{color:var(--muted)}#state[data-status=error]{color:var(--conflict)}
.zooms{gap:3px}.bar strong{font-size:14px}#state{margin-inline-end:auto}
.zooms b{font:600 13px Consolas,monospace;min-width:40px;text-align:center}.zooms button{padding:5px}
.desk{position:relative;min-height:0}canvas{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none}
.hint{min-height:35px;border-block-start:var(--line);padding:5px 12px;justify-content:space-between;font-size:13px;color:var(--muted)}
#cancel{padding:1px 6px;color:var(--unknown)}.levels{gap:8px;flex-wrap:wrap}
[data-level=high]{--signal:var(--high)}[data-level=low]{--signal:var(--low)}[data-level=unknown]{--signal:var(--unknown)}
[data-level=floating]{--signal:var(--floating)}[data-level=conflict]{--signal:var(--conflict)}
.reading{flex:1;min-width:68px;background:var(--raised);color:var(--signal);border-inline-start:3px solid;border-radius:var(--r);display:flex;align-items:center;justify-content:space-between;padding:8px 12px;font:bold 16px monospace}
.reading b{font-size:23px}
.scroll{overflow:auto;max-height:40vh;border:var(--line);border-radius:var(--r)}
table{border-collapse:collapse;text-align:center;width:100%;font:15px/1.4 Consolas,monospace;font-variant-numeric:tabular-nums}
th,td{padding:7px 4px}th{background:var(--raised);position:sticky;top:0;color:var(--muted)}
td{border-block-start:1px solid var(--major)}tr[aria-current=true]{background:var(--tint);color:var(--accent);font-weight:bold}
tr[aria-current=true] td:first-child{box-shadow:inset 3px 0 var(--accent)}
p{color:var(--muted);line-height:1.7;margin:5px;font-size:14px}.warning,#storage{color:var(--unknown)}.ok{color:var(--high)}
#trace{min-height:104px;max-height:20vh;overflow:auto;background:var(--canvas);border-block-start:var(--line);padding:5px 14px 8px}
.scope h3{justify-content:space-between;margin:0 0 3px}.scope bdi{font:12px monospace}
.scope div[data-level]{display:grid;grid-template-columns:36px minmax(0,1fr) 23px;align-items:center;font:14px monospace;color:var(--signal)}
.scope svg{width:100%;height:28px;background:var(--panel)}
.scope rect{fill:var(--accent);opacity:.15;stroke:none}.scope path{vector-effect:non-scaling-stroke}
.scope strong{text-align:end}.ticks{display:flex;padding-inline:36px 23px;font:11px monospace;color:var(--muted)}
.ticks span{flex:1 1 0;min-inline-size:0;display:grid;justify-content:center}
footer{color:var(--muted);font-size:12px;min-height:28px;padding:0 6px 7px;gap:10px;justify-content:space-between}
.legend{gap:15px}.legend b{color:var(--signal);font:700 14px monospace}
@media(max-height:730px){#list button{min-height:32px;padding-block:1px}#list h3{margin-block:7px 3px}#bin{padding-block:7px}}
@media(max-width:1050px){.bar strong,#demo{display:none}main{grid-template-columns:183px minmax(0,1fr) 214px}aside{padding:9px}header{gap:4px}#list span{font-size:12px}}
@media(max-width:880px){header{flex-wrap:wrap}main{grid-template-columns:140px minmax(0,1fr);grid-template-rows:minmax(360px,1fr) auto;overflow:auto}
#data{grid-column:1/-1;max-height:200px}#list span,.legend{display:none}.bar{flex-wrap:wrap;gap:1px;padding:3px}.hint{font-size:12px}
#bin{padding:6px}.brand b{font-size:19px}header button{padding:4px}.tools button{padding:5px}}

/* Appearance controls in the toolbar and command dialog. */
.frame{position:relative;border:0;padding:0;min-inline-size:0}
.frame select{cursor:pointer;font:inherit;border:0;padding:4px;padding-inline-start:26px;max-inline-size:130px;background:transparent;color:var(--ink)}
.frame option{background:var(--panel);color:var(--ink)}
.frame svg{position:absolute;inset-inline-start:5px;color:var(--accent);pointer-events:none}
dialog .profiles{flex-wrap:wrap}
@media(max-width:1320px){header .profiles .frame select{max-inline-size:42px}}
@media(max-width:1180px){header .profiles .frame,header .profiles em:first-of-type{display:none}}
@media(max-width:550px){dialog .profiles .frame{flex-basis:100%}dialog .profiles em:first-of-type{display:none}}
/* Glass. Use static highlights and a thin illuminated rim around the darker work surface. */
:root{--light:color-mix(in srgb,var(--accent) 25%,transparent);--film:color-mix(in srgb,var(--accent) 9%,transparent);
 --seam:color-mix(in srgb,var(--edge) 82%,var(--panel));--rim:color-mix(in srgb,var(--accent) 65%,var(--edge))}
[data-frame=glass]{--line:1px solid var(--seam)}
[data-frame=glass][data-layout=studio] body{
 padding:clamp(7px,1vw,18px);gap:0}
[data-frame=glass] :is(header,footer,main){border-inline:1px solid var(--rim)}
[data-frame=glass] header{min-height:60px;padding:9px 15px;border-block-start:1px solid var(--accent);border-radius:calc(var(--r)*2) calc(var(--r)*2) 0 0;}
[data-frame=glass] footer{padding:5px 18px 8px;border-block-end:1px solid var(--rim);border-radius:0 0 calc(var(--r)*2) calc(var(--r)*2);
 background:linear-gradient(100deg,transparent,var(--film));box-shadow:inset 0 -2px 4px var(--light)}
[data-frame=glass] main{gap:12px;padding:5px 12px;background:linear-gradient(98deg,var(--film),transparent 31%,transparent 75%,var(--film))}
[data-frame=glass] :is(aside,section,dialog){background:linear-gradient(143deg,var(--film),transparent 43%),var(--panel);
 border-radius:calc(var(--r)*1.8);box-shadow:inset 0 1px var(--light),0 6px 15px #0002}
[data-frame=glass] :is(.tools,.profiles,#clear,#mode,#open,#language,.art select,#inspect){
 background:linear-gradient(125deg,var(--film),transparent),var(--panel);box-shadow:inset 0 1px var(--film)}
[data-frame=glass] #pause{background:linear-gradient(135deg,color-mix(in srgb,var(--accent),white 16%),var(--accent));box-shadow:0 3px 14px var(--light)}
[data-frame=glass] #list button[aria-pressed=true],[data-frame=glass] #list button:hover{
 background:linear-gradient(96deg,var(--film),var(--light));box-shadow:inset 0 0 9px var(--light);border-color:var(--accent)}
[data-frame=glass] .reading{
 border:1px solid color-mix(in srgb,var(--signal) 53%,var(--panel));padding:11px}
[data-frame=glass] .reading b{text-shadow:0 1px 12px color-mix(in srgb,var(--signal) 48%,transparent)}
[data-frame=glass][data-layout=focus] :is(main,footer,section){border:0;border-radius:0;padding:0;box-shadow:none}
/* Icon rail and chart inspector. */
[data-frame=rail] body{background:radial-gradient(ellipse 48% 22% at 3% -5%,var(--accent),transparent),var(--base)}
[data-frame=rail] #data{background:radial-gradient(ellipse 72% 25% at 44% 116%,var(--accent),transparent),var(--panel)}
[data-frame=rail] .reading{border:0;background:radial-gradient(ellipse 80% 75% at 50% 120%,var(--signal),transparent),var(--raised);padding-block:18px}
@media(min-width:881px){
 [data-frame=rail] main{grid-template-columns:80px minmax(0,1fr) clamp(235px,21vw,340px);gap:14px}
 [data-frame=rail] #bin{padding:8px}
 [data-frame=rail] #bin :is(h2,h3,#search,span){display:none}
 [data-frame=rail] #list button{flex-direction:column;gap:0;padding:3px;min-height:44px;margin-block-end:3px}
 [data-frame=rail] #list b{font-size:10px}
 [data-frame=rail] #list [aria-pressed=true]{background:var(--accent);color:var(--onAccent)}
 [data-frame=rail] #list [aria-pressed=true] svg{color:var(--onAccent)}
 [data-frame=rail] #bin label{flex-direction:column;font-size:11px;gap:2px;text-align:center}
 [data-frame=rail] #count{padding:3px}
}
/* Docked sidebar, terminal and instrument variants. */
[data-frame=sidebar] body{padding:0;gap:0}
[data-frame=sidebar] header{padding:8px 14px;border-block-end:var(--line);background:var(--panel)}
[data-frame=sidebar] main{gap:0}
[data-frame=sidebar] :is(aside,section){border-radius:0;border:0}
[data-frame=sidebar] #bin{border-inline-end:var(--line)}
[data-frame=sidebar] #data{border-inline-start:var(--line)}
[data-frame=sidebar] #list [aria-pressed=true]{background:linear-gradient(90deg,var(--tint) 34%,var(--light));box-shadow:inset -4px 0 var(--accent)}
[data-frame=sidebar] footer{padding:5px 12px;background:var(--panel)}
[data-frame=terminal] body{font-family:Consolas,Tahoma,monospace;gap:2px;padding:2px}
[data-frame=terminal] main{gap:2px}
[data-frame=terminal] :is(aside,section,.reading,.scroll,.profiles,.tools){border-radius:0;background:var(--base)}
[data-frame=terminal] #list button[aria-pressed=true]{border-style:dashed;background:var(--base)}
[data-frame=terminal] :is(.brand,h2,.bar strong)::after{content:'_';font:bold 16px monospace;color:var(--accent)}
[data-frame=gauges] .reading{flex-direction:column-reverse;gap:5px;border:0;padding-block:12px;background:linear-gradient(150deg,var(--light),var(--panel))}
[data-frame=gauges] .reading b{display:grid;place-items:center;inline-size:62px;block-size:62px;border-radius:50%;border:2px solid;
 box-shadow:0 0 0 3px var(--panel),0 0 0 4px var(--seam),inset 0 2px 8px var(--light);margin-block:6px}
[data-frame=gauges] #list .symbol{background:var(--raised);border-radius:50%;padding:3px;block-size:34px}
[data-frame=gauges] .bar{background:linear-gradient(109deg,var(--film),var(--light))}
@media(max-width:880px),(max-height:630px){
 [data-frame=glass][data-layout=studio] body{padding:4px}
 [data-frame=glass] header{padding:5px;min-height:42px}
 [data-frame=glass] main{padding:3px;gap:5px}
 [data-frame=glass] footer{padding:3px 8px}
}

[data-frame=glass]{--shine:color-mix(in srgb,var(--accent) 60%,transparent);--edge-light:color-mix(in srgb,var(--accent) 40%,transparent)}
[data-frame=glass][data-theme=lab-bench]{
 --base:#090919;--panel:#101127;--raised:#1b1e3b;--accent:#ccbcff;--edge-light:#857bff6b;--shine:#9885ffbd;--film:#8183ed19;--light:#8176ff49;
}
[data-frame=glass][data-layout=studio] body{
 background:radial-gradient(ellipse 36% 60% at 4% 0%,var(--shine),transparent 72%),
 radial-gradient(ellipse 38% 70% at 85% 108%,var(--edge-light),transparent),
 radial-gradient(ellipse 39% 36% at 42% 75%,var(--light),transparent),var(--base)}
[data-frame=glass] header{
 background:linear-gradient(114deg,var(--light) 0%,transparent 40%,var(--film)),linear-gradient(35deg,transparent 79%,var(--light) 114%);
 box-shadow:inset 0 2px 4px var(--edge-light),0 -2px 16px var(--light)}
[data-frame=glass] :is(aside,dialog){background:
 radial-gradient(ellipse 115% 55% at 10% -12%,var(--edge-light),transparent),
 radial-gradient(ellipse 95% 43% at 103% 106%,var(--light),transparent),
 linear-gradient(148deg,var(--film),transparent 65%),var(--panel);
 box-shadow:inset 0 1px 1px var(--edge-light),inset 1px 0 var(--film),0 5px 18px #0003}
[data-frame=glass] .bar{background:linear-gradient(100deg,transparent,var(--film),transparent)}
[data-frame=glass] .reading{background:radial-gradient(ellipse 120% 110% at 5% 130%,color-mix(in srgb,var(--signal) 45%,transparent),transparent 78%),
 linear-gradient(125deg,var(--film),transparent),var(--raised);box-shadow:inset 0 1px var(--film);padding:12px 14px}
[data-frame=glass] .reading b{font-size:28px}
[data-frame=glass] .reading::before{content:'';background:var(--signal);height:7px;width:7px;border-radius:50%;box-shadow:0 0 9px var(--signal);margin-inline-end:8px}
[data-frame=glass] .reading b{margin-inline-start:auto}
[data-frame=glass] #data .scroll{background:color-mix(in srgb,var(--base) 42%,transparent)}
[data-frame=glass] tr[aria-current=true]{background:linear-gradient(94deg,var(--light),var(--film))}
[data-frame=glass] #list{padding-inline:3px}
[data-frame=glass] #list button{padding-block:6px;min-height:clamp(35px,5.1vh,47px);gap:10px}
[data-frame=glass] .symbol{width:36px;height:30px}
[data-frame=glass] :is(#mode,#open,#clear,.profiles,.tools,#language){background:linear-gradient(140deg,var(--light),var(--film)),var(--base)}
[data-frame=glass] :is(#open,#mode,#clear,#language):hover{background:var(--tint);border-color:var(--accent)}
[data-frame=glass] :is(input,select:not(.frame select)){background-color:color-mix(in srgb,var(--base) 74%,transparent)}
[data-frame=glass] .bar .art select{background-color:var(--raised)}
[data-frame=glass] #trace{
 background:radial-gradient(ellipse 95% 105% at 40% 150%,var(--shine),transparent),var(--panel)}
[data-frame=glass] .scope svg{background:repeating-linear-gradient(90deg,var(--film) 0 1px,transparent 1px 9px)}
[data-frame=glass][data-layout=studio] #bin h2,[data-frame=glass] #data h2{font-size:19px;margin-block:2px 15px}
[data-frame=glass] #data h3{font-size:14px;margin-block-start:20px}
[data-frame=glass] .ok{border-block-start:1px solid var(--seam);padding-block-start:10px}
[data-frame=glass] .brand img{box-shadow:0 0 0 1px var(--edge-light),0 2px 10px var(--light)}
[data-frame=glass] .brand b{font-size:24px}
[data-frame=glass] #list button:is(:hover,[aria-pressed=true]){background:linear-gradient(90deg,var(--edge-light),var(--light));color:var(--ink)}
[data-frame=glass][data-theme=lab-bench] #pause{background:linear-gradient(122deg,#faf5ff,#c8bcff 67%,#b4a3ff)}
[data-frame=glass] :is(.bar,.hint,.scope h3){padding-inline:14px}
[data-frame=glass] .bar{padding-block:8px}
[data-frame=glass] footer{background:linear-gradient(98deg,var(--film),transparent 65%,var(--light))}
[data-frame=glass][data-layout=focus] .bar{background-color:var(--panel)}
[data-frame=glass][data-layout=focus] main{padding:0}
#list b{font-size:14px}#list span{font-size:14px}
#list h3{font-weight:500;color:var(--ink)}
@media(min-width:1280px) and (min-height:750px){
 [data-frame=glass][data-layout=studio] main{gap:16px;padding:8px 16px}
 [data-frame=glass] header{padding:13px 18px}
 [data-frame=glass] #data{padding:17px}
 [data-frame=glass] #bin{padding-inline:12px}
 [data-frame=glass] :is(th,td){padding-block:9px}
}
@media(max-height:730px){
 [data-frame=glass] #list button{min-height:31px;padding-block:2px}
 [data-frame=glass] #list h3{margin-block:7px 3px}
 [data-frame=glass] #bin h2{margin-block:0 6px}
}
@media(max-width:1080px){
 [data-frame=glass] .bar{padding-inline:6px;gap:5px}
 [data-frame=glass] #list button{gap:5px}
 #list span{font-size:12px}
}
`;
