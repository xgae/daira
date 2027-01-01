import { css, themes, shapes, tokens } from './workspace.js';

const words = {
  'lab-bench':['طاولة المختبر','Lab Bench'], 'midnight-navy':['أزرق ليلي','Midnight Navy'],
  phosphor:['فسفوري','Phosphor'], 'daylight-classroom':['ضوء الصف','Daylight Classroom'],
  square:['حواف مربعة','Square'], soft:['حواف ناعمة','Soft'], round:['حواف دائرية','Round'],
  style:['المظهر','Appearance'], memory:['التفضيلات لهذه الجلسة فقط','Session preferences only'],
  invalid:['تعذّرت قراءة التفضيلات','Unreadable preferences'],
} as const;
export function profileBar(lang: 0|1) {
  const choices = (key: 'theme'|'shape') => (key === 'theme' ? themes : shapes).map((v,i)=>{
    const name=words[v][lang];
    const style = key==='theme' ? 'background:'+tokens[themes[i]!].accent : 'border-radius:'+i*i*4+'px';
    return `<button data-${key}-choice="${v}" title="${name}" aria-label="${name}"><i style="${style}"></i></button>`;
  }).join('');
  return `<div class="profiles" aria-label="${words.style[lang]}">${choices('theme')}<em></em>${choices('shape')}</div>`;
}
export function displayProfile(profile: Readonly<import('./workspace.js').Profile>, status: string, lang: 0|1) {
  const root=document.documentElement;
  Object.assign(root.dataset,profile);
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
:lang(ar) body{font-family:Tahoma,"Segoe UI",sans-serif;font-size:15px}
button,input,select{color:inherit;font:inherit;background:transparent;border:1px solid transparent;border-radius:var(--r)}
button{cursor:pointer;font-weight:600;padding:7px 9px;white-space:nowrap;justify-content:center;gap:7px}
button:disabled{opacity:.4;cursor:default}button:enabled:is(:hover,[aria-pressed=true]){background:var(--tint);color:var(--accent)}
:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
[hidden]{display:none!important}svg{height:18px;width:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
button,header,.brand,.tools,.bar,.zooms,.hint,footer,.legend,.levels,h2,h3,label,.profiles{display:flex;align-items:center}
header{gap:8px;font-size:14px;padding:0 3px;min-height:43px}
.brand{gap:9px;color:var(--accent);margin-inline-end:14px}.brand b{font-size:23px;color:var(--ink)}
.brand svg{height:32px;width:32px;stroke-width:2.2}.brand span{display:none}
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
`;
