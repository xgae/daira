import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { test } from 'node:test';
import { Worker } from 'node:worker_threads';
import { build, version } from 'vite';

const file = 'dist/DAIRA-engine-check.html';
const policy = "default-src 'none'; connect-src 'none'; img-src data:; worker-src blob:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";

function inspect(html) {
  assert.ok(html.includes('<html lang="ar" dir="rtl">'));
  assert.ok(html.includes('<meta http-equiv="Content-Security-Policy" content="' + policy + '">'));
  assert.doesNotMatch(html, /\b(?:src|href|srcset|action)\s*=|@import|\burl\s*\(|https?:\/\//i);
  assert.doesNotMatch(html, /\b(?:fetch|import|importScripts|sendBeacon|WebSocket|XMLHttpRequest|EventSource)\s*\(/);
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  assert.ok(scripts[0][1].length);
  return scripts[0][1];
}

test('reject external resources, network calls and missing code', () => {
  const page = '<html lang="ar" dir="rtl"><meta http-equiv="Content-Security-Policy" content="' + policy + '">';
  assert.doesNotThrow(() => inspect(page + '<script>1</script>'));
  for (const bad of ['', '<script>fetch("/data")</script>', '<img src="a.png"><script>1</script>']) {
    assert.throws(() => inspect(page + bad));
  }
});

async function compile(entry) {
  // Already present in the reviewed lockfile. Do not pick up unrelated project files.
  assert.equal(version, '8.4.2');
  const result = await build({
    configFile: false, publicDir: false, envDir: false, logLevel: 'error',
    build: {
      target: 'es2022', write: false, minify: false, sourcemap: false,
      lib: { name: 'DairaCheck', entry, formats: ['iife'] },
    },
  });
  const chunks = [result].flat().flatMap(part => part.output);
  assert.equal(chunks.length, 1);
  const [chunk] = chunks;
  assert.equal(chunk.type, 'chunk');
  assert.deepEqual([...chunk.imports, ...chunk.dynamicImports], []);
  assert.equal(chunk.viteMetadata?.importedAssets.size ?? 0, 0);
  assert.equal(chunk.viteMetadata?.importedCss.size ?? 0, 0);
  assert.doesNotMatch(chunk.code, /<\/script/i);
  return chunk.code;
}

async function bundle() {
  const chunk = { code: await compile('apps/web/engine-check.ts') };
  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>دائرة | فحص محرّك المحاكاة</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#edf2f1;color:#112f3c;font:16px/1.65 Tahoma,Arial,sans-serif}
main{width:min(760px,96%);margin:3vh auto;background:white;border-top:5px solid #07685e;padding:clamp(15px,4vw,34px)}
header{display:flex;justify-content:space-between;align-items:center;color:#07685e;font-size:14px}
strong{letter-spacing:.16em;font:700 18px monospace}h1{margin:8px 0;font-size:26px}p{margin:9px 0;color:#3b5963}
output{display:block;padding:9px 14px;background:#edf2f1;font-weight:bold}.pass{background:#d9f3e9;color:#04534a}
.error{background:#ffefea;color:#922512}table{border-collapse:collapse;width:100%;margin-top:16px;text-align:center}
th,td{border-bottom:1px solid #d2dfdd;padding:6px 2px}th{font-size:14px}td{direction:ltr;font:16px/1.4 monospace}
td:first-child{font-weight:bold;color:#066059}footer{margin-top:16px;color:#47646d;font-size:14px}
</style>
<main>
<header><b>دائرة · تقرير فني</b><strong dir="ltr">DAIRA</strong></header>
<h1>فحص محرّك المحاكاة</h1>
<output>جارٍ تشغيل الدوائر محليًا…</output>
<p>تظهر النتائج من اليسار إلى اليمين بترتيب المدخلات <bdi dir="ltr">00، 01، 10، 11</bdi>،
وللبوابة <bdi>NOT</bdi> بترتيب <bdi dir="ltr">0، 1</bdi>.</p>
<table><thead><tr><th>البوابة</th><th>المحاكاة</th><th>المتوقّع</th><th>التطابق</th></tr></thead>
<tbody></tbody></table>
<footer>فحص هندسي للبوابات السبع. محرّر الدوائر غير مضمّن في هذا الملف.</footer>
</main>
<script>${chunk.code}</script>
</html>`;
  inspect(html);
  await mkdir('dist', { recursive: true });
  await writeFile(file, html);
}

function workerClient(t, code) {
  const bridge = `
    const { parentPort } = require('node:worker_threads');
    globalThis.self = globalThis;
    globalThis.postMessage = value => parentPort.postMessage(value);
    parentPort.on('message', data => self.onmessage({ data }));
  `;
  const worker = new Worker(bridge + code, { eval: true });
  t.after(() => worker.terminate());
  const run = request => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('worker timed out')), 5000);
    worker.once('error', reject);
    worker.once('message', message => {
      clearTimeout(timer);
      worker.off('error', reject);
      resolve(message);
    });
    worker.postMessage(request);
  });
  return run;
}

test('the actual embedded worker computes 26 results and responds to rewiring', async t => {
  await bundle();
  const run = workerClient(t, inspect(await readFile(file, 'utf8')));
  const results = await run('gates');
  assert.deepEqual(results.map(r => [r.name, r.bits]), [
    ['NOT', '10'], ['AND', '0001'], ['OR', '0111'], ['XOR', '0110'],
    ['NOR', '1000'], ['NAND', '1110'], ['XNOR', '1001'],
  ]);
  assert.equal(results.reduce((sum, r) => sum + r.correct, 0), 26);
  const wire = { from: { componentId: 's', pin: 'Y' }, to: { componentId: 'lamp', pin: 'A' } };
  const circuit = { parts: [{ id: 's', kind: 'SWITCH', value: 0 }, { id: 'lamp', kind: 'LED' }], wires: [wire] };
  assert.deepEqual(await run({ circuit, expected: '10' }), { bits: '01', correct: 0 });
  circuit.parts.push({ id: 'n', kind: 'NOT' });
  circuit.wires = [
    { from: wire.from, to: { componentId: 'n', pin: 'A' } },
    { from: { componentId: 'n', pin: 'Y' }, to: wire.to },
  ];
  assert.deepEqual(await run({ circuit, expected: '10' }), { bits: '10', correct: 2 });
  circuit.wires.pop();
  assert.deepEqual(await run({ circuit, expected: '10' }), { error: 'E_BAD_VALUE' });
});

test('the interactive editor contains the real worker and responds to live edits', async t => {
  const code = await compile('apps/web/editor.ts');
  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>DAIRA — by Fajer Abedalnabie · دائرة</title>
<link id="tabIcon" rel="icon" type="image/png" sizes="32x32">
<body><script>${code}</script></body></html>`;
  inspect(html);
  await mkdir('dist', { recursive: true });
  await writeFile('dist/DAIRA.html', html);
  assert.match(html,/<link id="tabIcon" rel="icon" type="image\/png" sizes="32x32">/);
  const run = workerClient(t, inspect(await readFile('dist/DAIRA.html', 'utf8')));
  const sheet = { parts: [{ id: 'A', kind: 'SWITCH', value: 1, x: 0, y: 0 },
    { id: 'L', kind: 'LED', x: 200, y: 0 }],
    wires: [{ from: { componentId: 'A', pin: 'Y' }, to: { componentId: 'L', pin: 'A' } }] };
  const first = await run({ id: 11, sheet });
  assert.equal(first.id, 11);
  assert.equal(first.result.values['L.A'], 1);
  sheet.parts[0].value = 0;
  assert.equal((await run({ id: 12, sheet })).result.values['L.A'], 0);
  sheet.wires = [];
  const last = (await run({ id: 13, sheet })).result;
  assert.equal(last.values['L.A'], 'Z');
  assert.equal(last.table, undefined);
});

test('host payloads keep one editor and its packaged worker on all four systems', async () => {
  const { stage } = await import('./host-assets.mjs');
  const entry = await readFile('dist/DAIRA.html');
  const plans = await stage();
  assert.deepEqual(plans.map(p=>p.id), ['windows','linux','android','ios']);
  assert.deepEqual(plans.map(p=>[p.language,p.view,...p.packages]), [
    ['C++','WebView2','portable-exe','installer-exe'], ['C++','WebKitGTK','deb','arch'],
    ['Kotlin','WebView','apk'], ['Swift','WKWebView','signed-app'],
  ]);
  for (const plan of plans) assert.deepEqual(await readFile(plan.path),entry);
  await assert.rejects(stage('DAIRA-engine-check.html'), /entry/);
});

test('the packaged kernel ignores presentation metadata across all eight modes', async t => {
  const html = await readFile('dist/DAIRA.html','utf8');
  const code = inspect(html);
  const run = workerClient(t,code);
  const sheet = {parts:[{id:'i',kind:'SWITCH',value:1,x:0,y:0},{id:'o',kind:'LED',x:300,y:0}],
    wires:[{from:{componentId:'i',pin:'Y'},to:{componentId:'o',pin:'A'}}]};
  const expected=await run({id:1,sheet});
  assert.equal(expected.result.values['o.A'],1);
  for (const theme of ['lab-bench','midnight-navy','phosphor','daylight-classroom']) {
    for (const layout of ['studio','focus']) {
      assert.deepEqual(await run({id:1,sheet,theme,layout}),expected);
    }
  }
});

test('real editor callbacks never restart or message the worker for appearance changes', async () => {
  const { runInNewContext } = await import('node:vm');
  const code = inspect(await readFile('dist/DAIRA.html','utf8'));
  // Exercise the packaged event handlers with a minimal document. Observe requests only.
  // No measurement is returned here. The worker tests above compute the answers.
  const events = [];
  class Worker {
    constructor() { events.push('start'); }
    postMessage(message) { events.push(JSON.stringify(message)); }
    terminate() { events.push('stop'); }
  }
  const nodes = new Map();
  function element(id) {
    if (!nodes.has(id)) nodes.set(id, {
      dataset:{}, style:{}, classList:{toggle(){}}, clientWidth:800, clientHeight:520,
      setAttribute(){}, insertBefore(){}, replaceChildren(){}, querySelectorAll:()=>[],
      querySelector:q=>id==='data'?null:element(id+q),
    });
    return nodes.get(id);
  }
  const choices = [
    ...['lab-bench','midnight-navy','phosphor','daylight-classroom'].map(themeChoice=>({dataset:{themeChoice}})),
    ...['square','soft','round'].map(shapeChoice=>({dataset:{shapeChoice}})),
  ];
  for (const button of choices) button.setAttribute=(key,value)=>{button[key]=value;};
  const frames=[element('toolbar'),element('palette')];
  // Observe canvas writes in this DOM harness. Browser acceptance separately decodes the real images.
  const renders=[];
  class Path2D {}
  const surface={
    save(){},restore(){},scale(){},translate(){},fillRect(){},stroke(){},arc(){},beginPath(){},fill(){},
    createLinearGradient(){return {addColorStop(){}};},
  };
  const createElement=tag=>{
    assert.equal(tag,'canvas');
    return {getContext:()=>surface,toDataURL(){renders.push(this.width); return 'canvas-write-'+renders.length;}};
  };
  for(const id of ['brandMark','tabIcon']) element(id).setAttribute=(key,value)=>{element(id)[key]=value;};
  const document = {
    createElement,
    currentScript:{textContent:code}, documentElement:element('root'), body:element('body'),
    getElementById:element, querySelector:element, createTextNode:String,
    querySelectorAll:q=>q==='.profiles button'?choices:q==='[data-frame-choice]'?frames:[],
  };
  const store=new Map([['daira.drawing.v1','etched']]);
  const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  runInNewContext(code, {
    document, Blob, URL, Worker, Path2D, ResizeObserver:class { observe(){} disconnect(){} },
    requestAnimationFrame:()=>1, clearTimeout(){}, window:{ localStorage, setTimeout:()=>1 },
  });
  assert.equal(events.length,2);
  assert.equal(events[0],'start');
  const initial = JSON.parse(events[1]);
  assert.deepEqual(Object.keys(initial).sort(),['id','sheet']);
  const root=document.documentElement.dataset;
  assert.match(document.body.innerHTML,/id="brandMark"/);
  assert.equal(element('brandMark').dataset.theme,'lab-bench');
  assert.equal(element('tabIcon').dataset.theme,'lab-bench');
  assert.deepEqual(renders,[80,32]);
  assert.equal(root.drawing,'etched');
  for (const layout of ['focus','studio']) {
    element('mode').onclick();
    assert.equal(root.layout,layout);
    for (const choice of choices) {
      const previous=root.theme, before=renders.length;
      const oldTab=element('tabIcon').href, oldHeader=element('brandMark').src;
      choice.onclick();
      const changed=root.theme!==previous;
      assert.equal(renders.length,before+(changed?2:0));
      assert.equal(element('tabIcon').href!==oldTab,changed);
      assert.equal(element('brandMark').src!==oldHeader,changed);
      assert.equal(element('brandMark').dataset.theme,root.theme);
      assert.equal(element('tabIcon').dataset.theme,root.theme);
      assert.equal(choice['aria-pressed'],'true');
      const {themeChoice,shapeChoice}=choice.dataset;
      if (themeChoice) assert.equal(root.theme,themeChoice);
      if (shapeChoice) assert.equal(root.shape,shapeChoice);
    }
  }
  const afterThemes=renders.length;
  assert.equal(root.frame,'glass');
  element('search').value='zzz';
  element('search').oninput();
  assert.doesNotMatch(element('list').innerHTML,/data-kind=/);
  for(const panel of ['rail','sidebar','terminal','gauges','plain','glass']) {
    frames[0].value=panel;
    frames[0].onchange();
    assert.equal(root.frame,panel);
    assert.equal((element('list').innerHTML.match(/data-kind=/g)??[]).length,panel==='rail'?9:0);
    assert.equal(element('search').value,'zzz');
    assert.equal(frames[1].value,panel);
    assert.equal(root.drawing,'etched');
    assert.equal(root.theme,'daylight-classroom');
    assert.equal(events.length,2);
  }
  const drawing=element('drawing');
  for (const name of ['logic','phosphor','traces','graphite','etched','paper','schematic']) {
    drawing.value=name;
    drawing.onchange();
    assert.equal(root.drawing,name);
    assert.equal(store.get('daira.drawing.v1'),name);
    assert.equal(root.layout,'studio');
    assert.equal(root.theme,'daylight-classroom');
    assert.equal(events.length,2);
  }
  drawing.value='unexpected';
  drawing.onchange();
  assert.equal(root.drawing,'schematic');
  assert.equal(events.length,2);
  element('pause').onclick();
  assert.equal(events[2],'stop');
  drawing.value='logic';
  drawing.onchange();
  assert.equal(root.drawing,'logic');
  assert.equal(store.get('daira.drawing.v1'),'logic');
  assert.deepEqual([...store.keys()].sort(),['daira.appearance.v1','daira.drawing.v1','daira.frame.v1']);
  assert.equal(store.get('daira.frame.v1'),'glass');
  frames[1].value='rail';
  frames[1].onchange();
  assert.equal(frames[0].value,'rail');
  assert.equal(store.get('daira.frame.v1'),'rail');
  element('mode').onclick();
  assert.equal(events.length,3);
  for (const name of ['paper','schematic','traces','phosphor','logic','graphite','etched']) {
    drawing.value=name;
    drawing.onchange();
    assert.equal(root.drawing,name);
    assert.equal(root.layout,'focus');
    assert.equal(events.length,3);
  }
  element('pause').onclick();
  assert.equal(renders.length,afterThemes);
  assert.equal(events[3],'start');
  assert.deepEqual(JSON.parse(events[4]).sheet,initial.sheet);
});
