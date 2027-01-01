import { drawings, gateArt } from './symbols.js';
import { styles, profileBar } from './studio.js';
import { conflicts, level, signals } from './workspace.js';
import { outline } from './paint.js';
import { key, type Kind, type Reading, type Sheet } from './board.js';

export type Lang = 0 | 1;
export const labels = {
  commands:['الأوامر','Commands'], query:['ابحث عن أمر أو مكوّن','Find a command or part'],
  studio:['الاستوديو','Studio'], focus:['التركيز','Focus'], close:['إغلاق','Close'],
  brand:['دائرة','DAIRA'], title:['مختبر المنطق الرقمي','Digital logic lab'],
  library:['المكوّنات','Components'], search:['بحث عن مكوّن','Find a component'],
  gates:['البوابات المنطقية','Logic gates'], ports:['المداخل والمخارج','Input and output'],
  arity:['عدد المداخل','Gate inputs'], none:['لا توجد نتائج','No matches'],
  SWITCH:['مفتاح','Switch'], LED:['مؤشر رقمي','Digital LED'],
  NOT:['عاكس','Inverter'], AND:['و','And'], OR:['أو','Or'], XOR:['أو الحصرية','Exclusive or'],
  NAND:['نفي و','Not and'], NOR:['نفي أو','Not or'], XNOR:['التكافؤ','Equivalence'],
  examples:['أمثلة','Examples'], compare:['البوابات السبع','Seven gates'],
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
  const svg = (name:string, body:string, ink?:string) =>
    `<svg class="symbol ${name}" aria-hidden="true" viewBox="-56 -48 112 96"${ink?' style="--gate:'+ink+'"':''}>${body}</svg>`;
  if (k==='SWITCH'||k==='LED') {
    const source = k==='SWITCH';
    return svg('block',source
      ? '<path d="M-49 7H-28M-21 5L19 -21M28 7H49"/><circle cx="-23" cy="7" r="6"/><circle cx="23" cy="7" r="6"/>'
      : '<path d="M-52 7H-24V-17L22 7L-24 31V7M22 -17V31M22 7H52M-5 -18L5 -37M-5 -31L5 -37V-25M16 -15L26 -34M16 -28L26 -34V-22"/>')+
      svg('curve',`<circle r="32"/><path d="${source?'M32 0H54':'M-54 0H-32'}"/>`);
  }
  const o=outline(k), art=gateArt(k,2);
  const input=k==='NOT' ? 'M-54 0H-26' : 'M-54 -18H-26M-54 18H-26';
  const bubble=(cx:number)=>art.invert ? `<circle cx="${cx}" r="6" fill="var(--panel)"/>` : '';
  const mark=`<text direction="ltr" x="0" y="12" text-anchor="middle" fill="currentColor" stroke="none" font-size="34" font-weight="bold">${safe(art.mark)}</text>`;
  return svg('block',`<path d="${input}M26 0H54M-26 -36H26V36H-26Z"/>${bubble(32)}${mark}`)+
    svg('curve',`<path d="${input}M27 0H54"/><path fill="var(--panel)" d="${o.path}"/>${bubble(k==='NOT'?34:41)}`,art.ink)+
    svg('chip',`<path d="${input}M33 0H54"/><path fill="var(--panel)" d="M-34 -19L0 -38L34 -19V19L0 38L-34 19ZM-34 -19L0 0L34 -19M0 0V38"/>${bubble(40)}`);
}

// An editable comparison board. Inputs and positions only, the worker computes every reading.
export function gateSheet(): Sheet {
  const sheet: Sheet = {
    parts:[
      {id:'A',kind:'SWITCH',value:1,x:-420,y:-70},
      {id:'B',kind:'SWITCH',value:0,x:-420,y:70},
    ],
    wires:[],
  };
  const connect = (source: string, target: string, pin: 'A'|'B') => {
    sheet.wires.push({from:{componentId:source,pin:'Y'},to:{componentId:target,pin}});
  };
  const kinds = ['NOT','AND','NAND','OR','NOR','XOR','XNOR'] as const;
  for (const [i,kind] of kinds.entries()) {
    const y = (i-3)*140, id = 'U'+(i+1), led = 'Q'+(i+1);
    sheet.parts.push({id,kind,x:40,y},{id:led,kind:'LED',x:320,y});
    connect('A',id,'A');
    if (kind!=='NOT') connect('B',id,'B');
    connect(id,led,'A');
  }
  return sheet;
}

export function palette(lang: Lang, term: string, exact?: Kind) {
  const group = (title: Label, kinds: Kind[]) => {
    const items = kinds.filter(k => exact ? k===exact : (k+' '+labels[k].join(' ')).toLowerCase().includes(term.trim().toLowerCase()));
    return items.length ? '<h3>'+labels[title][lang]+'</h3>'+items.map(k =>
      `<button data-kind="${k}" aria-pressed="false">${symbol(k)}<b>${k}</b><span>${labels[k][lang]}</span></button>`).join('') : '';
  };
  return group('ports',['SWITCH','LED']) + group('gates',['NOT','AND','OR','XOR','NAND','NOR','XNOR']) ||
    '<p>'+labels.none[lang]+'</p>';
}

export const drawingLabels = {
  schematic:['مخطط كهربائي','Schematic'], traces:['مسارات مضيئة','Signal tracks'],
  graphite:['غرافيت','Graphite'], logic:['بوابات ملوّنة','Colour gates'],
  phosphor:['شاشة فسفورية','Phosphor screen'], etched:['شرائح بنفسجية','Violet chips'],
  paper:['ورق الرسم','Drawing paper'],
} as const;
function drawingPicker(lang: Lang) {
  const name=['رسم الدائرة','Circuit drawing'][lang];
  return `<label class="art" title="${name}">${glyph('M3 5H10V12H3ZM14 12H21V19H14ZM10 8H18V12M6 12V16H14')}
    <select id="drawing" aria-label="${name}">${drawings.map(v=>'<option value="'+v+'">'+drawingLabels[v][lang]+'</option>').join('')}</select></label>`;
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
  return `<h2>${glyph('M2 13H7L10 4L14 20L17 13H22')}${t('results')}</h2><div class="levels" dir="ltr">${lights}</div>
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
    <button id="clear">${glyph(icons.clear)}${t('clear')}</button>
    <select id="examples" aria-label="${t('examples')}">
      <option value="" disabled selected>${t('examples')}</option>
      <option value="demo">${t('demo')}</option><option value="compare">${t('compare')}</option>
    </select>
    <div class="tools" dir="ltr">${button('undo')}${button('redo')}${button('remove')}</div>
    ${profileBar(lang)}<button id="language" title="${t('language')}">${lang?'العربية':'EN'}</button>
    <button id="pause">${t('pause')}</button></header>
    <main><aside id="bin"><h2>${glyph(icons.library)}${t('library')}</h2>
    <input id="search" type="search" placeholder="${t('search')}" aria-label="${t('search')}">
    <div id="list">${palette(lang,'')}</div>
    <label>${t('arity')} <select id="count"><option>2</option><option>3</option><option>4</option></select></label></aside>
    <section><div class="bar"><strong>${t('board')}</strong><span id="state" role="status"></span>
    ${drawingPicker(lang)}
    <div class="zooms" dir="ltr">${button('zoomOut')}<b id="scale"></b>${button('zoomIn')}${button('fit')}</div></div>
    <div class="desk"><canvas dir="ltr" tabindex="0" aria-label="${t('board')}"></canvas></div>
    <div class="hint"><span id="hint" role="status"></span><button hidden id="cancel">${t('cancel')} ×</button></div><div id="trace"></div></section>
    <aside id="data"></aside></main>
    <footer><span id="stats"></span><span role="status" id="storage"></span><div class="legend">${(['high','low','unknown','floating','conflict'] as const).map(id=>
      '<span data-level="'+id+'"><b>'+signals[id].badge+'</b> '+t(id)+'</span>').join('')}</div>
    <span>${t('local')} · ${t('transient')}</span></footer>`;
}

export function commandList(lang: Lang, term: string, paused = false) {
  const q = term.trim().toLowerCase();
  const exact = (['SWITCH','LED','NOT','AND','OR','XOR','NAND','NOR','XNOR'] as const)
    .find(k=>[k,...labels[k]].some(name=>name.toLowerCase()===q));
  if (exact) return palette(lang,exact,exact);
  const actions = (['studio','focus','results',paused?'play':'pause','fit','zoomIn','zoomOut',
    'undo','redo','remove','language','demo','compare','clear'] as const)
    .filter(k => (k+' '+labels[k].join(' ')).toLowerCase().includes(q))
    .map(k => `<button data-command="${k}">${labels[k][lang]}</button>`).join('');
  const parts = palette(lang,term);
  return (actions ? '<nav>'+actions+'</nav>' : '') +
    (actions && !parts.includes('data-kind') ? '' : parts);
}

export function commands(lang: Lang) {
  const t = (id: Label) => labels[id][lang];
  return `<style>${compact}</style>
    <dialog id="commands" aria-label="${t('commands')}">
    <div class="query">${glyph('M17 17L22 22M19 11A8 8 0 1 0 3 11A8 8 0 1 0 19 11')}
      <input id="query" type="search" autofocus placeholder="${t('query')}" aria-label="${t('query')}">
      <button id="dismiss" aria-label="${t('close')}">×</button></div>
    <div class="choices">${profileBar(lang)}
    <label>${t('arity')} <select id="inputs"><option>2</option><option>3</option><option>4</option></select></label></div>
    <div id="matches"></div></dialog>
    <div id="dock">
      <button id="open" title="${t('commands')}" aria-keyshortcuts="Control+k">${glyph(icons.library)}<span>${t('commands')}</span><kbd dir="ltr">Ctrl+K</kbd></button>
      <button id="mode">${glyph('M3 3H21V21H3ZM9 3V21')}<span></span></button>
      <button id="inspect">${glyph(icons.table)}${t('results')}</button>
    </div>`;
}

const compact = `
#examples{font:inherit;padding:7px;cursor:pointer;max-inline-size:122px}
@media(max-width:1050px){#examples{display:none}}
.symbol:is(.chip,.curve),[data-drawing=logic] .symbol.block,
:is([data-drawing=etched],[data-drawing=phosphor]) .block:has(~ .chip){display:none}
[data-drawing=logic] .symbol.curve,[data-drawing=phosphor] .symbol.curve:has(~ .chip),[data-drawing=etched] .symbol.chip{display:inline}
[data-drawing=logic]:not([data-theme=daylight-classroom]) .symbol.curve{color:var(--gate,var(--accent))}
.levels:has(:nth-child(3)) .reading{min-inline-size:78px;padding-inline:7px}
[data-frame=glass] .levels:has(:nth-child(3)) .reading::before{display:none}
.levels:has(:nth-child(3)) .reading b{font-size:20px}
table:has(th:nth-child(8)) :is(td,th){padding-inline:2px;font-size:13px}
.scope:has([data-samples]:nth-child(5)) svg{block-size:clamp(15px,2vh,24px)}
.scope:has([data-samples]:nth-child(5)) div[data-level]{font-size:12px}
.art{position:relative;padding:0;border:0;min-inline-size:0}
.art svg{position:absolute;inset-inline-start:9px;color:var(--accent);pointer-events:none}
.art select{color:var(--ink);font:inherit;padding-block:5px;padding-inline:30px 6px;cursor:pointer;max-inline-size:100%}
.art option{background:var(--panel);color:var(--ink)}
[data-layout=focus] .art{order:1}
@media(max-width:1180px){.bar strong{display:none}}
@media(max-width:980px){.art svg{display:none}.art select{padding-inline:3px;font-size:12px}}
@media(max-width:680px){.art{flex:1;min-inline-size:90px}.art select{inline-size:100%}.bar{flex-wrap:wrap}}
@media(max-width:430px){.bar{row-gap:3px}#state{font-size:11px}.zooms b{font-size:11px;min-width:24px}}

#dock,.query,.choices,#matches nav{display:flex;align-items:center;gap:6px}
#open,#mode,#inspect{border:var(--line);font-size:13px;background:var(--panel);color:var(--accent);padding:7px 10px}
#open:hover,#mode:hover,#inspect:hover{background:var(--tint)}
kbd{font:12px monospace;color:var(--muted)}#inspect{display:none}
dialog{padding:15px;border-radius:var(--r);border:var(--line);background:var(--panel);color:var(--ink);width:min(524px,96vw);max-height:88dvh}
dialog::backdrop{background:#02051699}.query svg{width:24px}.query input{font-size:16px}#dismiss{font-size:24px;padding:0 8px}
.choices{justify-content:space-between;flex-wrap:wrap;margin-block:10px}.choices .profiles{margin:0}.choices label{padding:0;border:0;gap:8px}
#matches{max-height:51dvh;overflow:auto;padding-inline-end:5px}#matches nav{flex-wrap:wrap}
#matches nav button{border:var(--line);font-size:13px}#matches [data-kind]{width:100%;justify-content:start;padding-block:4px}
#matches [data-kind] span{margin-inline-start:auto;color:var(--muted)}
#matches [data-kind] b{font:600 14px monospace}#matches [aria-current=true]{background:var(--tint);color:var(--accent)}
#storage:empty{display:none}
[data-layout=focus] body{padding:0;gap:0;grid-template-rows:minmax(0,1fr) auto}
[data-layout=focus] :is(header,#bin,#trace,.bar strong,.legend,#stats,footer>span:last-child){display:none}
[data-layout=focus] main{display:block;overflow:visible}
[data-layout=focus] section{height:100%;border:0;border-radius:0;grid-template-rows:minmax(0,1fr) auto}
[data-layout=focus] .bar{grid-row:2;grid-column:1;border-block:var(--line);padding:4px 10px;font-size:12px}
[data-layout=focus] .desk{grid-row:1;grid-column:1}
[data-layout=focus] .hint{grid-area:1/1;place-self:end start;z-index:1;pointer-events:none;margin:10px;background:var(--panel);border:var(--line);border-radius:var(--r);gap:8px;max-width:90vw}
[data-layout=focus] .hint:not([data-busy=true]){display:none}
[data-layout=focus] #cancel{pointer-events:auto}[data-layout=focus] footer{padding:0;min-height:0}[data-layout=focus] #storage:not(:empty){padding:4px 10px}
[data-layout=focus] #inspect{display:flex}
[data-layout=focus] .zooms{margin-inline:10px}
[data-layout=focus] #dock{margin-inline-end:auto}
[data-layout=focus] #data{position:fixed;inset-inline-end:8px;inset-block-end:58px;width:min(330px,94vw);max-height:75dvh;z-index:2}
[data-layout=focus]:not([data-inspect=true]) #data{display:none}
#inspect[aria-expanded=true]{border-color:var(--accent);background:var(--tint)}
@media(max-width:1250px){header #open span,header .brand b{display:none}}
@media(max-width:1100px){header>.profiles{display:none}header #dock{margin-inline:auto}header .brand b{display:block}}
@media(max-width:880px){
  body{padding:5px 5px 0;gap:5px}header .brand b,header #clear,header .tools,#open span,#bin,.bar strong,#stats{display:none}
  #inspect{display:flex}header .brand{margin:0}header{justify-content:space-between}
  #data{position:fixed;inset-inline-end:6px;inset-block-start:62px;width:min(330px,94vw);max-height:65dvh;z-index:2}
  :root:not([data-inspect=true]) #data{display:none}main{display:block;overflow:visible}section{height:100%}
  [data-layout=focus] #data{inset-block-start:auto}
  .bar{gap:5px}#open,#mode,#inspect{padding:7px;font-size:12px}
  [data-layout=focus] .bar{flex-wrap:wrap}[data-layout=focus] .zooms{display:none}
  #trace{max-height:25dvh}footer{min-height:20px}.hint{min-height:30px}
}
@media(max-width:550px){
 header .brand,#dock kbd,#mode svg,#inspect svg,#language{display:none}#open span{display:inline}
 #dock{gap:4px}#open,#mode,#inspect{padding:7px 5px}#pause{padding-inline:5px;min-width:0;font-size:12px}
 [data-layout=focus] .bar{flex-wrap:wrap}#state{font-size:11px}.choices .profiles{width:100%;justify-content:space-around}
 .profiles button{width:28px}#matches{max-height:47dvh}
}
`;
