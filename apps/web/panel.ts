import { styles, profileBar } from './studio.js';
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
      `<path d="M-54 -18H-27M-54 18H-27M35 0H54"/><path fill="var(--panel)" d="${o.path}"/>${o.invert ? '<circle cx="41" r="6" fill="var(--panel)"/>' : ''}`;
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
    <button id="clear">${glyph(icons.clear)}${t('clear')}</button><button id="demo">${t('demo')}</button>
    <div class="tools" dir="ltr">${button('undo')}${button('redo')}${button('remove')}</div>
    ${profileBar(lang)}<button id="language" title="${t('language')}">${lang?'العربية':'EN'}</button>
    <button id="pause">${t('pause')}</button></header>
    <main><aside id="bin"><h2>${glyph(icons.library)}${t('library')}</h2>
    <input id="search" type="search" placeholder="${t('search')}" aria-label="${t('search')}">
    <div id="list">${palette(lang,'')}</div>
    <label>${t('arity')} <select id="count"><option>2</option><option>3</option><option>4</option></select></label></aside>
    <section><div class="bar"><strong>${t('board')}</strong><span id="state" role="status"></span>
    <div class="zooms" dir="ltr">${button('zoomOut')}<b id="scale"></b>${button('zoomIn')}${button('fit')}</div></div>
    <div class="desk"><canvas dir="ltr" tabindex="0" aria-label="${t('board')}"></canvas></div>
    <div class="hint"><span id="hint" role="status"></span><button hidden id="cancel">${t('cancel')} ×</button></div><div id="trace"></div></section>
    <aside id="data"></aside></main>
    <footer><span id="stats"></span><span role="status" id="storage"></span><div class="legend">${(['high','low','unknown','floating','conflict'] as const).map(id=>
      '<span data-level="'+id+'"><b>'+signals[id].badge+'</b> '+t(id)+'</span>').join('')}</div>
    <span>${t('local')} · ${t('transient')}</span></footer>`;
}
