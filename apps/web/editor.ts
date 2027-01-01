import { drawings } from './symbols.js';
import { preferences, tokens } from './workspace.js';
import { displayProfile, frames } from './studio.js';
import { Board, example, measure, snap, type Sheet, type Reading, type Kind, type Point, type Pin } from './board.js';
import { paint, fit, hit, zoom, world, type Hit, type Pick } from './paint.js';
import { commands, commandList, gateSheet, layout, instrument, palette, labels, type Label, type Lang } from './panel.js';

if (typeof document === 'undefined') {
  self.onmessage = ({data}: MessageEvent<{ id: number; sheet: Sheet }>) => {
    self.postMessage({ id: data.id, result: measure(data.sheet) });
  };
} else {
  openEditor(document.currentScript!.textContent!);
}

function appearanceChoice<T extends string>(options: readonly T[], initial: T, key: string, access: () => import('./workspace.js').ProfileStorage) {
  let value = initial;
  let error: 'memory'|'invalid'|undefined;
  const valid=(s:string):s is T=>options.some(k=>k===s);
  try {
    const stored=access().getItem(key);
    if (stored!==null) {
      if (valid(stored)) value=stored;
      else error='invalid';
    }
  } catch { error='memory'; }
  return {
    get value(){return value;},
    get error(){return error;},
    choose(name:string) {
      if (!valid(name)) { error='invalid'; return; }
      value=name;
      try { access().setItem(key,name); error=undefined; }
      catch { error='memory'; }
    },
  };
}

function openEditor(script: string) {
  const board = new Board(example());
  const storage = () => window.localStorage;
  const prefs = preferences(storage);
  const art = appearanceChoice(drawings,'schematic','daira.drawing.v1',storage);
  const panels = appearanceChoice(frames,'glass','daira.frame.v1',storage);
  const el = (id: string) => document.getElementById(id)!;
  const btn = (id: string) => el(id) as HTMLButtonElement;
  const t = (id: Label) => labels[id][lang];
  let lang: Lang = 0, canvas: HTMLCanvasElement;
  let view = { x: 0, y: 0, k: 1 };
  let selected: Pick, tool: Kind | undefined, start: Pin | undefined, hover: Pin | undefined;
  let cursor: Point | undefined, preview: Sheet | undefined, note = '';
  let drag: { id: number; origin: Point; view: typeof view; hit: Hit; moved: boolean } | undefined;
  let worker: Worker | undefined, result: Reading | undefined, failed = false, paused = false;
  let revision = 0, timer = 0, frame = 0;
  const observer = new ResizeObserver(() => reframe());

  function draw() {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      paint(canvas, view, preview ?? board.sheet, result, selected, start, cursor, hover, tokens[prefs.value.theme],art.value);
    });
  }
  function reframe() {
    view = fit(board.sheet, canvas.clientWidth, canvas.clientHeight);
    refresh();
  }
  function refresh() {
    btn('undo').disabled = !board.canUndo;
    btn('redo').disabled = !board.canRedo;
    btn('remove').disabled = selected === undefined;
    el('cancel').hidden = !start && !tool;
    el('scale').textContent = Math.round(view.k*100)+'%';
    el('stats').textContent = board.sheet.parts.length+' '+t('parts')+'   ·   '+board.sheet.wires.length+' '+t('wires');
    el('list').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === tool)));
    const choice = typeof selected === 'number' ? t('wire')+' '+(selected+1) : selected;
    document.querySelector<HTMLElement>('.hint')!.dataset.busy=String(!!(note || start || tool || choice));
    el('hint').textContent = note || (start ? t('connect')+' · '+start.key :
      tool ? t('place')+' · '+tool : choice ? t('selected')+' · '+choice : t('tips'));
    draw();
  }
  function readings() {
    const state: Label = paused ? 'paused' : failed ? 'error' : result ? 'live' : 'pending';
    el('state').textContent = t(state);
    el('state').dataset.status = state;
    el('pause').textContent = t(paused ? 'play' : 'pause');
    el('pause').classList.toggle('stopped',paused);
    el('data').innerHTML = failed || paused ? '<p>'+t(state)+'</p>' : instrument(board.sheet,result,lang);
    const scope = el('data').querySelector('.scope');
    el('trace').replaceChildren(scope ?? document.createTextNode(t(result?.reason ?? state)));
    el('data').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
    refresh();
  }
  function stop() {
    clearTimeout(timer);
    worker?.terminate();
    worker = undefined;
  }
  function simulate() {
    const id = ++revision;
    clearTimeout(timer);
    result = undefined; failed = false;
    readings();
    if (paused) { stop(); return; }
    function failure() {
      if (id !== revision) return;
      failed = true; stop(); readings();
    }
    try {
      if (!worker) {
        const local = URL.createObjectURL(new Blob([script], {type:'text/javascript'}));
        try { worker = new Worker(local); } finally { URL.revokeObjectURL(local); }
      }
      worker.onmessage = ({data}: MessageEvent<{id:number;result:Reading}>) => {
        if (data.id !== revision || id !== revision || failed || paused) return;
        clearTimeout(timer); result = data.result; readings();
      };
      worker.onerror = worker.onmessageerror = failure;
      timer = window.setTimeout(failure, 5000);
      worker.postMessage({ id, sheet: board.sheet });
    } catch { failure(); }
  }
  function reset(pick?: Pick) {
    drag = preview = start = hover = tool = undefined;
    selected = pick; note = '';
    canvas.style.cursor = 'default';
  }
  function changed(pick?: Pick) { reset(pick); simulate(); }
  function remove() {
    if (typeof selected === 'number') board.cut(selected);
    else if (selected) board.remove(selected);
    else return;
    changed();
  }
  function history(redo: boolean) {
    if (redo) board.redo(); else board.undo();
    changed(); reframe();
  }
  function magnify(factor: number, at = {x:canvas.clientWidth/2,y:canvas.clientHeight/2}) {
    view = zoom(view,at,view.k*factor); refresh();
  }
  function wire(pin: Pin) {
    if (!start) { reset(); start = pin; cursor = pin; }
    else if (start.key === pin.key) reset();
    else {
      const error = board.join(start,pin);
      if (!error) { changed(board.sheet.wires.length-1); return; }
      note = t(error)+' · '+start.key+' / '+pin.key;
    }
    refresh();
  }
  function click(target: Hit, at: Point) {
    const {pin,part,wire:index} = target;
    if (tool) {
      const n = Number((el('count') as HTMLSelectElement).value) as 2|3|4;
      const error = board.add(tool,at,n);
      if (error) { note = t(error); refresh(); }
      else changed(board.sheet.parts.at(-1)!.id);
    } else if (pin) wire(pin);
    else if (!start && part?.kind === 'SWITCH') { board.toggle(part.id); changed(part.id); }
    else { reset(part?.id ?? index); refresh(); }
  }
  function screen(e: MouseEvent) {
    const box = canvas.getBoundingClientRect();
    return {x:e.clientX-box.left,y:e.clientY-box.top};
  }
  function pointer(e: PointerEvent) {
    if (drag && e.pointerId !== drag.id) return;
    const p = screen(e);
    cursor = world(view,p);
    const target = hit(board.sheet,cursor,view.k);
    hover = target.pin;
    canvas.style.cursor = tool || start || hover ? 'crosshair' : target.part || target.wire !== undefined ? 'pointer' : 'grab';
    if (drag) {
      const dx = p.x-drag.origin.x, dy = p.y-drag.origin.y;
      if (Math.hypot(dx,dy)>4) drag.moved = true;
      const part = drag.hit.part;
      if (drag.moved && !tool && !start && !drag.hit.pin) {
        hover = undefined;
        if (part) {
          const moved = { ...part, x:snap(part.x+dx/view.k), y:snap(part.y+dy/view.k) };
          preview = { ...board.sheet, parts: board.sheet.parts.map(a => a===part ? moved : a) };
          selected = part.id;
        } else if (drag.hit.wire === undefined) view = {x:drag.view.x+dx,y:drag.view.y+dy,k:view.k};
      }
    }
    draw();
  }
  function mount() {
    observer.disconnect();
    document.documentElement.lang = lang ? 'en' : 'ar';
    document.documentElement.dir = lang ? 'ltr' : 'rtl';
    document.body.innerHTML = layout(lang)+commands(lang);
    canvas = document.querySelector('canvas')!;
    const root=document.documentElement;
    const dialog=el('commands') as HTMLDialogElement;
    const query=el('query') as HTMLInputElement;
    const count=el('count') as HTMLSelectElement, inputs=el('inputs') as HTMLSelectElement;
    function setLayout(mode: 'studio'|'focus') {
      root.dataset.inspect='false';
      btn('inspect').setAttribute('aria-expanded','false');
      const parent = document.querySelector(mode==='focus'?'.bar':'header')!;
      parent.insertBefore(el('dock'),parent.querySelector(mode==='focus'?'.zooms':'.profiles'));
      el('mode').querySelector('span')!.textContent=t(mode==='focus'?'studio':'focus');
      if (prefs.value.layout !== mode) prefs.set('layout',mode);
      displayProfile(prefs.value,panels.error ?? art.error ?? prefs.status,lang);
      draw();
    }
    const picker=el('drawing') as HTMLSelectElement;
    const menus=document.querySelectorAll<HTMLSelectElement>('[data-frame-choice]');
    function showArt() {
      root.dataset.frame=panels.value;
      menus.forEach(menu=>{menu.value=panels.value;});
      picker.value=art.value;
      root.dataset.drawing=art.value;
    }
    menus.forEach(menu=>{
      menu.onchange=()=>{
        panels.choose(menu.value);
        el('list').innerHTML=palette(lang,panels.value==='rail' ? '' : search.value);
        showArt();
        displayProfile(prefs.value,panels.error ?? art.error ?? prefs.status,lang);
        refresh();
      };
    });
    picker.onchange=()=>{
      art.choose(picker.value);
      showArt();
      displayProfile(prefs.value,panels.error ?? art.error ?? prefs.status,lang);
      draw();
    };
    showArt();
    setLayout(prefs.value.layout);
    btn('mode').onclick=()=>setLayout(prefs.value.layout==='focus'?'studio':'focus');
    btn('inspect').onclick=()=>{
      const visible=root.dataset.inspect!=='true';
      root.dataset.inspect=String(visible);
      btn('inspect').setAttribute('aria-expanded',String(visible));
      if (visible) el('data').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
    };
    function matches() {
      el('matches').innerHTML=commandList(lang,query.value,paused);
      el('matches').scrollTop=0;
      el('matches').querySelectorAll<HTMLButtonElement>('[data-command]').forEach(b=>{
        const id=b.dataset.command!;
        if (id==='studio' || id==='focus') b.setAttribute('aria-current',String(id===prefs.value.layout));
        if (id==='remove'||id==='undo'||id==='redo') b.disabled=btn(id).disabled;
      });
    }
    function show() {
      if (drag) return;
      if (dialog.open) { dialog.close(); return; }
      inputs.value=count.value; query.value=''; matches(); dialog.showModal(); query.focus();
    }
    btn('open').onclick=show;
    btn('dismiss').onclick=()=>dialog.close();
    query.oninput=matches;
    inputs.onchange=()=>{ count.value=inputs.value; };
    query.onkeydown=e=>{
      if (e.isComposing) return;
      const first=el('matches').querySelector<HTMLButtonElement>('button:enabled');
      if (e.key==='ArrowDown') { e.preventDefault(); first?.focus(); }
      if (e.key==='Enter' && query.value.trim()) { e.preventDefault(); first?.click(); }
    };
    el('matches').onclick=e=>{
      const choice=(e.target as Element).closest('button')?.dataset;
      if (!choice) return;
      const {command,kind}=choice;
      dialog.close();
      if (kind) { reset(); tool=kind as Kind; root.dataset.inspect='false'; btn('inspect').setAttribute('aria-expanded','false'); refresh(); }
      else if (command==='studio'||command==='focus') setLayout(command);
      else if (command==='results') {
        if (btn('inspect').offsetWidth) btn('inspect').click();
        else { el('data').tabIndex=-1; el('data').focus(); }
      }
      else if (command==='demo'||command==='compare') loadExample(command);
      else if (command) btn(command==='play'?'pause':command).click();
    };
    document.querySelectorAll<HTMLButtonElement>('.profiles button').forEach(b => {
      b.onclick = () => {
        const {themeChoice,shapeChoice} = b.dataset;
        if (themeChoice) prefs.set('theme',themeChoice);
        if (shapeChoice) prefs.set('shape',shapeChoice);
        displayProfile(prefs.value,panels.error ?? art.error ?? prefs.status,lang);
        draw();
      };
    });
    reset(); observer.observe(canvas); reframe();
    const search = el('search') as HTMLInputElement;
    search.oninput = () => { reset(); el('list').innerHTML = palette(lang,search.value); refresh(); };
    el('list').onclick = e => {
      const kind = (e.target as Element).closest('button')?.dataset.kind as Kind | undefined;
      if (kind) { const next = tool === kind ? undefined : kind; reset(); tool = next; refresh(); }
    };
    el('undo').onclick = () => history(false);
    el('redo').onclick = () => history(true);
    el('remove').onclick = remove;
    el('cancel').onclick = () => { reset(); refresh(); };
    el('language').onclick = () => { lang = lang ? 0 : 1; mount(); readings(); };
    el('clear').onclick = () => { board.clear(); changed(); reframe(); };
    function loadExample(id:string) {
      board.clear(id==='compare' ? gateSheet() : example());
      changed(); reframe();
    }
    const examples=el('examples') as HTMLSelectElement;
    examples.onchange = () => { loadExample(examples.value); examples.value=''; canvas.focus(); };
    el('pause').onclick = () => { paused = !paused; reset(); simulate(); };
    el('zoomIn').onclick = () => magnify(1.2);
    el('zoomOut').onclick = () => magnify(1/1.2);
    el('fit').onclick = reframe;
    canvas.onwheel = e => { e.preventDefault(); if (!drag) magnify(e.deltaY < 0 ? 1.12 : 1/1.12,screen(e)); };
    canvas.onpointerdown = e => {
      if (drag || e.button !== 0) return;
      const origin = screen(e);
      drag = {id:e.pointerId, origin, view, hit:hit(board.sheet,world(view,origin),view.k), moved:false};
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = pointer;
    canvas.onpointerup = e => {
      if (!drag || drag.id !== e.pointerId) return;
      pointer(e);
      const gesture = drag;
      drag = undefined;
      if (preview && gesture.hit.part) {
        const id = gesture.hit.part.id, point = preview.parts.find(p => p.id===id)!;
        const error = board.move(id,point);
        reset(id); note = error ? t(error) : ''; refresh();
      } else if (gesture.hit.pin && gesture.moved && hover && !tool && !start && hover.key !== gesture.hit.pin.key) {
        start = gesture.hit.pin; wire(hover);
      } else if (!gesture.moved) click(gesture.hit,world(view,screen(e)));
      else refresh();
    };
    canvas.onlostpointercapture = () => { if (drag) { reset(); refresh(); } };
    canvas.onpointerleave = () => { if (!drag) { cursor = hover = undefined; draw(); } };
    document.onkeydown = e => {
      if ((e.ctrlKey||e.metaKey) && (e.code==='KeyK'||e.key.toLowerCase()==='k')) {
        e.preventDefault(); if (!e.repeat) show(); return;
      }
      if (dialog.open) return;
      if (e.key === 'Escape') {
        if (root.dataset.inspect==='true') btn('inspect').click();
        else { reset(); refresh(); }
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || drag) return;
      const k = e.key.toLowerCase();
      if (e.ctrlKey && (k === 'z' || k === 'y')) { e.preventDefault(); history(k === 'y' || e.shiftKey); }
      else if (k === 'delete') remove();
    };
  }
  mount(); simulate();
}
