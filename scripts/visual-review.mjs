// Developer acceptance check. See docs/TOOLBELT.md for the isolated installation.
import { chromium } from '../dist/visual-checks/node_modules/@playwright/test/index.mjs';
import { mkdtemp } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const executablePath=process.argv[2];
assert.ok(executablePath && path.isAbsolute(executablePath),'Pass an absolute path to an installed Chromium browser.');
const root=path.resolve('dist/visual-checks');
const output=await mkdtemp(path.join(root,'screens-'));
console.log('Screenshots',output);
process.env.TEMP=process.env.TMP=process.env.TMPDIR=root;
const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
try {
  const errors=[],external=[];
  async function open(width,height,deviceScaleFactor) {
    const page=await browser.newPage({viewport:{width,height},offline:true,deviceScaleFactor});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
    page.setDefaultTimeout(15000);
    await page.goto(pathToFileURL(path.resolve('dist/DAIRA.html')).href);
    await page.locator('table tr[aria-current=true]').waitFor();
    return page;
  }
  const p=await open(1440,850,1);
  const painted=(page=p)=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
  const shot=async name=>p.screenshot({path:path.join(output,name+'.png')});
  const choose=async (frame,drawing)=>{
    if(frame)await p.locator('header [data-frame-choice]').selectOption(frame);
    await p.locator('#drawing').selectOption(drawing);
    await p.mouse.move(1,1);
  };
  assert.equal(await p.locator('tr[aria-current=true]').textContent(),'1010');
  console.log(browser.version(),'half adder 10->10');
  const row = async expected => {
    await p.locator('tr[aria-current=true]').filter({hasText:expected}).waitFor({state:'attached'});
    assert.equal(await p.locator('tr[aria-current=true]').textContent(),expected);
  };
  await painted();
  await shot('startup');
  await p.locator('#search').fill('zzz');
  await choose('rail','logic');
  assert.equal(await p.locator('#list button').count(),9);
  await choose('glass','schematic');
  assert.equal(await p.locator('#list button').count(),0);
  await p.locator('#search').fill('');
  await p.locator('#examples').focus();
  await p.locator('#examples').selectOption('compare');
  await row('100011010');
  assert.equal(await p.locator('tbody tr').count(),4);
  assert.deepEqual(await p.locator('tbody tr').allTextContents(),['001010101','011011010','100011010','110101001']);
  assert.equal(await p.locator('canvas:focus').count(),1);
  await p.keyboard.press('Control+z');
  await row('1010');
  await p.keyboard.press('Control+y');
  await row('100011010');
  assert.equal(await p.locator('#list text').first().evaluate(el=>getComputedStyle(el).direction),'ltr');
  await p.setViewportSize({width:1610,height:1180});
  await painted();
  await shot('gates');
  const flip=async (side)=>{
    // Independent click coordinates for the fitted comparison sheet.
    const box=await p.locator('canvas').boundingBox();
    const k=Math.min(1.4,box.width/980,box.height/1040);
    await p.mouse.click(box.x+box.width/2-370*k,box.y+box.height/2+side*70*k);
    await p.keyboard.press('Escape');
  };
  await flip(1);
  await row('110101001');
  await p.locator('#mode').click();
  await p.setViewportSize({width:1140,height:1280});
  await painted();
  await flip(-1);
  await row('011011010');
  await p.mouse.move(1,1);
  await painted();
  await shot('gate-sheet');
  await choose(null,'logic');
  await painted();
  await shot('gate-colour');
  await p.keyboard.press('Control+k');
  await p.locator('dialog [data-command=demo]').click();
  await row('1010');
  await p.keyboard.press('Control+k');
  await p.locator('dialog [data-command=compare]').click();
  await row('100011010');
  await p.locator('#mode').click();
  await p.setViewportSize({width:1366,height:768});
  await painted();
  await shot('school');
  assert.equal(await p.locator('html').getAttribute('dir'),'rtl');
  for (const drawing of ['schematic','etched','phosphor']) {
    await choose('glass',drawing);
    await painted();
    await shot('school-'+drawing);
  }
  const frames=['glass','rail','terminal','sidebar','plain','gauges'];
  const drawings=['logic','schematic','etched','phosphor','graphite','paper','traces'];
  for (const lang of ['ar','en']) {
    if(lang==='en') {await p.setViewportSize({width:1440,height:850});await p.locator('#language').click();}
    for (const frame of frames) {
      await p.setViewportSize({width:1440,height:850});
      assert.equal(await p.locator('html').getAttribute('lang'),lang);
      for(const drawing of drawings) {
        await choose(frame,drawing);
        assert.equal(await p.locator('html').getAttribute('data-frame'),frame);
        assert.equal(await p.locator('html').getAttribute('data-drawing'),drawing);
        assert.equal(await p.locator('#list button .symbol:visible').count(),9);
        await row('100011010');
        if (lang==='ar' && frame==='glass') { await painted(); await shot('glass-'+drawing); }
      }
      for (const width of [1440,1366,1280,1181,1120,1051,1024,896,768,390,340]) {
        await p.setViewportSize({width,height:768});
        if(width<=880 && !await p.locator('#data').isVisible()) await p.locator('#inspect').click();
        if(width<=880) {
          await p.locator('#data').waitFor({state:'visible'});
          await p.locator('#data tr[aria-current=true]').filter({hasText:'100011010'}).waitFor({state:'visible'});
          if(width===390 && frame==='glass') {
            await painted();
            await shot('narrow-'+lang);
          }
        }
        const issues=await p.evaluate(()=>{
          const elements=document.querySelectorAll('header,.bar,#data,.reading,.levels,section,body,header .profiles');
          return [...elements].filter(el=>el.scrollWidth-el.clientWidth>1)
            .map(el=>[el.className||el.tagName,el.scrollWidth-el.clientWidth]);
        });
        assert.deepEqual(issues,[],lang+' '+frame+' '+width+' overflow: '+JSON.stringify(issues));
      }
    }
  }
  await p.setViewportSize({width:1440,height:850});
  await choose('glass','logic');
  await p.locator('#pause').click();
  await p.locator('#mode').click();
  for(const drawing of drawings) {
    await choose(null,drawing);
    assert.equal(await p.locator('#state').getAttribute('data-status'),'paused');
  }
  await p.keyboard.press('Control+k');
  await p.locator('dialog [data-command=play]').click();
  await row('100011010');
  await p.locator('#mode').click();
  await choose('gauges','paper');
  await p.locator('[data-theme-choice=daylight-classroom]:visible').click();
  await painted();
  await shot('daylight-en');
  await p.reload();
  await row('1010');
  assert.equal(await p.locator('#drawing').inputValue(),'paper');
  assert.equal(await p.locator('header [data-frame-choice]').inputValue(),'gauges');
  assert.equal(await p.locator('html').getAttribute('data-theme'),'daylight-classroom');
  await painted();
  await shot('daylight');
  // A second pixel density checks the backing bitmap independently of CSS layout.
  const hidpi=await open(1366,768,2);
  await hidpi.locator('tr[aria-current=true]').filter({hasText:'1010'}).waitFor();
  for (const theme of ['lab-bench','daylight-classroom']) {
    if(theme==='daylight-classroom') {
      await hidpi.locator('#language').click();
      await hidpi.locator('[data-theme-choice=daylight-classroom]:visible').click();
      await hidpi.locator('#drawing').selectOption('paper');
    }
    await painted(hidpi);
    assert.equal(await hidpi.locator('canvas').evaluate(c=>c.width/c.clientWidth),2);
    await hidpi.screenshot({path:path.join(output,theme+'-2x.png')});
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log('seven gates, 28 values, switches in Studio and Focus, 84 paired views, 0 external HTTP requests');
} finally { await browser.close(); }
