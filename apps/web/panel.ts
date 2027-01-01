import { conflicts, level, signals } from './workspace.js';
import { outline } from './paint.js';
import { key, type Kind, type Reading, type Sheet } from './board.js';

export type Lang = 0 | 1;
export const labels = {
  brand:['دائرة','DAIRA'], title:['مختبر المنطق الرقمي','Digital logic lab'],
  library:['المكوّنات','Components'], search:['بحث عن مكوّن','Find a component'],
  gates:['البوابات المنطقية','Logic gates'], ports:['المداخل والمخارج','Input and output'],
  arity:['عدد المداخل','Gate inputs'], none:['لا توجد نتائج','No matches'],
  SWITCH:['مفتاح','Switch'], LED:['مؤشر رقمي','Digital LED'],
  NOT:['عاكس','Inverter'], AND:['و','And'], OR:['أو','Or'], XOR:['أو الحصرية','Exclusive or'],
  NAND:['نفي و','Not and'], NOR:['نفي أو','Not or'], XNOR:['التكافؤ','Equivalence'],
  clear:['دائرة جديدة','New circuit'], demo:['نصف جامع','Half adder'], remove:['حذف','Delete'],
  undo:['تراجع','Undo'], redo:['إعادة','Redo'], fit:['احتواء','Fit'], pause:['إيقاف مؤقت','Pause'],
  play:['تشغيل','Run'], paused:['المحاكاة متوقفة مؤقتًا','Simulation paused'],
  live:['محاكاة مباشرة','Live simulation'], results:['النتائج','Results'], table:['جدول الحقيقة','Truth table'],
  alerts:['فحص التوصيلات','Connections'], ok:['التوصيلات مكتملة','Connections complete'],
  limit:['الحد الأقصى للجدول ثمانية مفاتيح.','Tables support up to eight switches.'],
  feedback:['لا يمكن إنشاء جدول لدائرة بتغذية راجعة.','Feedback prevents a combinational table.'],
  incomplete:['يلزم مفتاح ومؤشر رقمي مع توصيل جميع المداخل.','Add a switch and an LED, then wire all inputs.'],
  error:['تعذّر الحساب. يمكن التراجع أو إعادة التشغيل.','Calculation failed. Undo or pause and run again.'],
  pending:['جارٍ الحساب…','Computing…'], empty:['لبدء دائرة، اختر مكوّنًا ثم موضعه على الشبكة.','Choose a part and click the grid to place it.'],
  overlap:['هذا الموضع مشغول. اختر مساحة خالية.','Parts overlap. Choose an open space.'],
  direction:['التوصيل بين مخرج ومدخل فقط.','Connect an output to an input.'],
  occupied:['هذا المدخل مشغول. احذف السلك أولًا.','Input already in use. Remove the existing wire first.'],
  place:['اختر موضع المكوّن على الشبكة','Click the grid to place the part'],
  connect:['اختر طرف السلك الآخر','Choose the second pin'], cancel:['إلغاء','Cancel'],
  tips:['انقر على مفتاح لتبديله أو على طرفين للتوصيل','Click a switch to toggle it or two pins to wire them'],
  selected:['المحدّد','Selected'], board:['لوحة الدائرة','Circuit board'], zoomIn:['تكبير','Zoom in'], zoomOut:['تصغير','Zoom out'],
  scope:['الإشارات حسب صفوف الجدول','Signals by table row'], conflict:['تعارض','Conflict'],
  legend:['الإشارات','Signals'], high:['مرتفع','High'], low:['منخفض','Low'], unknown:['مجهول','Unknown'], floating:['عائم','Floating'],
  wire:['سلك','Wire'], parts:['مكوّنات','Parts'], wires:['أسلاك','Wires'], local:['يعمل محليًا','Offline'],
  language:['اللغة','Language'], transient:['العمل غير محفوظ','Unsaved session'],
} as const;
export type Label = keyof typeof labels;
const safe = (s: string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const glyph = (path: string) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
const icons = {
  undo:'M9 5 3 11 9 17M4 11H14Q21 11 21 19', redo:'M15 5 21 11 15 17M20 11H10Q3 11 3 19',
  remove:'M3 6H21M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17',
  fit:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15', clear:'M12 4V20M4 12H20',
  zoomIn:'M5 12H19M12 5V19', zoomOut:'M5 12H19', table:'M3 4H21V20H3ZM3 9H21M3 14H21M12 4V20',
  library:'M3 4H10V11H3ZM14 4H21V11H14ZM3 15H10V21H3ZM14 15H21V21H14Z',
};

function symbol(k: Kind) {
  const o = outline(k);
  const body = k === 'SWITCH' ? '<rect x="-38" y="-21" width="76" height="42" rx="21"/><circle cx="16" r="11"/>' :
    k === 'LED' ? '<circle r="27"/><path d="M-36 -29l-8 -9M0 -39v-8M36 -29l8 -9"/>' :
      `<path d="M-54 -18H-27M-54 18H-27M35 0H54"/><path fill="white" d="${o.path}"/>${o.invert ? '<circle cx="41" r="6" fill="white"/>' : ''}`;
  return `<svg class="symbol" aria-hidden="true" viewBox="-56 -48 112 96">${k === 'NOT' ? '<path d="M-54 0H-32M35 0H54"/><path d="'+o.path+'"/><circle cx="34" r="6"/>' : body}</svg>`;
}

export function palette(lang: Lang, term: string) {
  const group = (title: Label, kinds: Kind[]) => {
    const items = kinds.filter(k => (k+' '+labels[k].join(' ')).toLowerCase().includes(term.trim().toLowerCase()));
    return items.length ? '<h3>'+labels[title][lang]+'</h3>'+items.map(k =>
      `<button data-kind="${k}" aria-pressed="false">${symbol(k)}<b>${k}</b><span>${labels[k][lang]}</span></button>`).join('') : '';
  };
  return group('ports',['SWITCH','LED']) + group('gates',['NOT','AND','OR','XOR','NAND','NOR','XNOR']) ||
    '<p>'+labels.none[lang]+'</p>';
}

function scope(table: NonNullable<Reading['table']>, title: string) {
  const start = Math.floor(table.activeRow/16)*16;
  const rows = table.rows.slice(start,start+16);
  const step = 192/rows.length;
  const lines = table.outputs.map((id,i) => {
    const bits = rows.map(row=>row.outputs[i]).join('');
    const path = [...bits].map((bit,j)=>(j?'V':'M0 ')+(bit==='1'?5:23)+'H'+(j+1)*step).join('');
    const sample = bits[table.activeRow-start]!;
    return `<div dir="ltr" data-samples="${bits}" data-level="${sample==='1'?'high':'low'}">
      <b>${safe(id)}</b><svg aria-hidden="true" viewBox="0 0 192 28" preserveAspectRatio="none">
      <rect x="${(table.activeRow-start)*step}" width="${step}" height="28"/>
      <path d="${path}"/></svg><strong>${sample}</strong></div>`;
  });
  return `<div class="scope" data-active="${table.activeRow}"><h3>${title}
    <bdi dir="ltr">${table.activeRow+1} / ${table.rows.length}</bdi></h3>${lines.join('')}
    <div class="ticks" dir="ltr">${rows.map((_,i)=>'<span>'+(rows.length>8 && i%4 ? '' : String(i+start+1))+'</span>').join('')}</div></div>`;
}

export function instrument(sheet: Sheet, result: Reading | undefined, lang: Lang) {
  const t = (id: Label) => labels[id][lang];
  if (!result) return '<p>'+t('pending')+'</p>';
  const {table, values, issues, reason} = result;
  const shorted = conflicts(sheet,result);
  const lights = sheet.parts.filter(p => p.kind === 'LED').map(p => {
    const pin = p.id+'.A', v = level(values[pin],shorted.has(pin))!;
    return `<span class="reading" data-level="${v}">${safe(p.id)}<b>${signals[v].badge}</b></span>`;
  }).join('');
  const rows = table ? `<div class="scroll"><table dir="ltr"><thead><tr>${
    [...table.inputs,...table.outputs].map(id => '<th>'+safe(id)+'</th>').join('')
  }</tr></thead><tbody>${table.rows.map(({inputs,outputs},i) =>
    `<tr aria-current="${i===table.activeRow}">${[...inputs+outputs].map(bit => '<td>'+bit+'</td>').join('')}</tr>`
  ).join('')}</tbody></table></div>` : '<p>'+t(reason ?? 'incomplete')+'</p>';
  const warnings = issues.map(i => `<p class="warning"><bdi>${safe(i.targets.map(key).join(', '))}</bdi> ${safe(lang ? i.message.en : i.message.ar)}</p>`).join('');
  return `<h2>${t('results')}</h2><div class="levels" dir="ltr">${lights}</div>
    <h3>${glyph(icons.table)}${t('table')}</h3>${rows}${table ? scope(table,t('scope')) : ''}<h3>${t('alerts')}</h3>
    ${warnings || (sheet.parts.length ? '<p class="ok">✓ '+t('ok')+'</p>' : '<p>'+t('empty')+'</p>')}`;
}

export function layout(lang: Lang) {
  const t = (id: Label) => labels[id][lang];
  const button = (id: keyof typeof icons,write=false) =>
    `<button id="${id}" title="${t(id)}" aria-label="${t(id)}">${glyph(icons[id])}${write?t(id):''}</button>`;
  return `<style>${styles}</style><header>
    <div class="brand">${glyph('M17 4A9 9 0 1 0 21 12L16 8M21 12H11M11 12a2 2 0 1 0-4 0a2 2 0 1 0 4 0')}
      <b>${t('brand')}</b><span>${t('title')}</span></div>
    <button id="clear">${glyph(icons.clear)}${t('clear')}</button><button id="demo">${t('demo')}</button>
    <div class="tools" dir="ltr">${button('undo')}${button('redo')}${button('remove')}</div>
    <button id="language" title="${t('language')}">${lang?'العربية':'EN'}</button>
    <button id="pause">${t('pause')}</button></header>
    <main><aside id="bin"><h2>${t('library')}</h2>
    <input id="search" type="search" placeholder="${t('search')}" aria-label="${t('search')}">
    <div id="list">${palette(lang,'')}</div>
    <label>${t('arity')} <select id="count"><option>2</option><option>3</option><option>4</option></select></label></aside>
    <section><div class="bar"><strong>${t('board')}</strong><span id="state" role="status"></span>
    <div class="zooms" dir="ltr">${button('zoomOut')}<b id="scale"></b>${button('zoomIn')}${button('fit')}</div></div>
    <div class="desk"><canvas dir="ltr" tabindex="0" aria-label="${t('board')}"></canvas></div>
    <div class="hint"><span id="hint" role="status"></span><button hidden id="cancel">${t('cancel')} ×</button></div></section>
    <aside id="data"></aside></main>
    <footer><span id="stats"></span><div class="legend">${(['high','low','unknown','floating','conflict'] as const).map((id,i)=>
      '<span><b>'+['1','0','X','Z','!'][i]+'</b> '+t(id)+'</span>').join('')}</div>
    <span>${t('local')} · ${t('transient')}</span></footer>`;
}

const styles = `
*{box-sizing:border-box}
:root{--ink:#142f39;--green:#006b62;--edge:#d3e1e2;--sub:#526d77;--soft:#eff6f5}
body{margin:0;color:var(--ink);font:15px/1.55 Tahoma,Arial,sans-serif;background:white;height:100dvh;display:grid;grid-template-rows:auto minmax(0,1fr) auto}
button,input,select{font:inherit;color:inherit;border:1px solid transparent;background:transparent;border-radius:7px}
button{display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;padding:7px 10px;font-weight:bold;white-space:nowrap}
button:disabled{opacity:.38;cursor:default}button:enabled:hover{background:#e4f2ef}
:focus-visible{outline:3px solid #d49727;outline-offset:-2px}
[hidden]{display:none!important}svg{height:19px;width:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
header,.tools,.bar,.zooms,.hint,footer,.legend,.brand,.levels,h3,label{display:flex;align-items:center}
header{padding:11px 20px;gap:9px;background:#10373d;color:white}
header button{font-size:14px}header button:enabled:hover{background:#30575b}
.brand{gap:10px;margin-inline-end:auto}.brand b{font-size:24px}.brand svg{height:34px;width:34px;color:#73e4bc}
.brand span{padding-inline-start:16px;border-inline-start:1px solid #55777b;color:#dbedec;font-size:15px}
#clear,.tools{border:1px solid #527279;border-radius:8px}
.tools button{padding:9px}#pause{background:#89edc7;color:#083a33;padding-inline:16px;min-width:105px}
#pause:hover{background:#bbf5dd}#pause:before{content:'';height:12px;width:4px;border-inline:3px solid currentColor}
#pause.stopped:before{border:6px solid transparent;border-left:9px solid;height:0;width:0}
main{display:grid;direction:ltr;grid-template-columns:clamp(192px,16vw,238px) minmax(0,1fr) clamp(226px,20vw,310px);min-height:0}
html[dir=rtl] main>*{direction:rtl}
aside{overflow:auto;padding:18px 16px;scrollbar-width:thin}
#bin{border-right:1px solid var(--edge);padding:18px 12px}
#data{border-left:1px solid var(--edge)}
h2{font-size:19px;margin:0 4px 13px}h3{font-size:14px;gap:8px;color:var(--sub);margin:17px 5px 8px}
input,select{padding:7px 10px;border-color:var(--edge);background:#f8fbfb}input{width:100%;font-size:14px}
#list button{width:100%;justify-content:start;direction:ltr;text-align:start;padding:4px 7px;gap:7px;min-height:42px}
#list b{font:700 13px Arial}#list span{margin-left:auto;font-weight:400;font-size:13px;color:var(--sub);white-space:normal;text-align:right}
#list [aria-pressed=true]{background:#d9f3eb;border-color:var(--green)}
.symbol{width:36px;height:32px;color:var(--green);stroke-width:6;flex-shrink:0}
label{justify-content:space-between;border-top:1px solid var(--edge);padding:12px 4px 0;margin-top:12px;font-size:14px}
section{min-height:0;display:grid;grid-template-rows:auto 1fr auto;min-width:0}
.bar{border-bottom:1px solid var(--edge);padding:7px 14px;gap:15px}
#state{color:var(--green);display:flex;align-items:center;gap:6px;font-size:13px}
#state:before{content:'';width:8px;height:8px;border-radius:50%;background:currentColor}
.zooms{margin-inline-start:0;margin-left:0;gap:2px}html[dir=rtl] .zooms{margin-right:auto}html[dir=ltr] .zooms{margin-left:auto}
.zooms b{font:600 13px Arial;min-width:43px;text-align:center}.zooms button{padding:6px}
.desk{position:relative;min-height:0}canvas{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none}
.hint{min-height:46px;border-top:1px solid var(--edge);padding:6px 15px;justify-content:space-between;font-size:14px}
#cancel{padding:4px;color:#8b381d}.levels{gap:8px;flex-wrap:wrap}
.reading{flex:1;min-width:70px;background:#edf3fa;color:#365d80;border-radius:7px;display:flex;align-items:center;justify-content:space-between;padding:9px 13px;font:bold 16px Arial}
.reading[data-level="high"]{color:#006451;background:#d9f5e9}.reading b{font:700 23px monospace}
.reading[data-level="unknown"]{color:#932f17;background:#ffebe0}.reading[data-level="floating"]{color:#653799;background:#f1e9fc}
.scroll{overflow:auto;max-height:42vh;border:1px solid var(--edge);border-radius:8px}
table{border-collapse:collapse;text-align:center;width:100%;font:16px/1.45 monospace}
th,td{padding:8px 5px}th{background:var(--soft);position:sticky;top:0;color:var(--sub)}
td{border-top:1px solid #e6eeee}tr[aria-current=true]{background:#d4f4e8;color:#005747;font-weight:bold}
tr[aria-current=true] td:first-child{box-shadow:inset 4px 0 var(--green)}
p{color:var(--sub);line-height:1.7;margin:5px;font-size:14px}.warning{color:#924013}.ok{color:var(--green)}
footer{border-top:1px solid var(--edge);background:#f7faf9;color:var(--sub);font-size:13px;min-height:36px;padding:6px 18px;justify-content:space-between}
.legend{gap:16px}.legend b{color:var(--green);font:700 15px monospace}
.legend span:nth-child(2) b{color:#365d80}.legend span:nth-child(3) b{color:#ac3922}.legend span:nth-child(4) b{color:#69429b}
.reading[data-level="conflict"],.legend span:last-child b{color:#a51738}
.scope{border-block-start:1px solid var(--edge);margin-block-start:16px}
.scope h3{justify-content:space-between}.scope bdi{font:12px monospace}
.scope div[data-level]{display:grid;grid-template-columns:34px 1fr 18px;align-items:center;font:14px monospace}
.scope svg{width:100%;height:33px;color:var(--green);background:var(--soft)}
.scope rect{fill:currentColor;opacity:.13;stroke:none}.scope path{vector-effect:non-scaling-stroke}
.scope strong{text-align:end}.ticks{display:flex;padding-inline:34px 18px;font:11px monospace}
.ticks span{flex:1 1 0;min-inline-size:0;display:grid;justify-content:center}
@media(max-height:760px){
  #bin{padding-block:10px}#bin h2{margin-bottom:6px}#list h3{margin-block:9px 3px}
  #list button{min-height:38px;padding-block:2px}label{margin-top:6px;padding-top:6px}
}
@media(max-height:660px){
  header{padding-block:6px}.hint{min-height:36px}footer{min-height:30px;padding-block:3px}
  #list button{min-height:32px;padding-block:0}.symbol{height:28px}
  #bin input,select{padding-block:4px}
}
@media(max-width:1050px){.brand span,.bar strong{display:none}main{grid-template-columns:184px minmax(0,1fr) 212px}aside{padding:12px 9px}header{padding:9px;gap:4px}}
@media(max-width:800px){header{flex-wrap:wrap}main{grid-template-columns:150px 1fr;grid-template-rows:minmax(320px,1fr) auto;overflow:auto}
#data{grid-column:1/-1;max-height:205px;border-top:1px solid var(--edge)}#list span,.legend{display:none}
.bar{flex-wrap:wrap;gap:0;padding:4px}.hint{font-size:12px}#bin{padding:7px}.brand b{font-size:18px}header button{padding:5px}.tools button{padding:6px}}
`;
