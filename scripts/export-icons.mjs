// Optional developer export. Use the isolated browser setup in docs/TOOLBELT.md.
import { build } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { isAbsolute, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

export async function iconCode() {
  const bundle=await build({
    configFile:false, publicDir:false, envDir:false, logLevel:'error',
    build:{write:false, target:'es2022', minify:false,
      lib:{entry:'apps/web/branding.ts',name:'DairaMark',formats:['iife']}},
  });
  const chunks=[bundle].flat().flatMap(part=>part.output);
  assert.equal(chunks.length,1);
  assert.equal(chunks[0].type,'chunk');
  return chunks[0].code;
}

// A Windows icon directory followed by self-contained PNG images.
function ico(frames) {
  const directory=Buffer.alloc(6+16*frames.length);
  directory.writeUInt16LE(1,2);
  directory.writeUInt16LE(frames.length,4);
  let offset=directory.length;
  frames.forEach(([size,png],i)=>{
    const p=6+16*i;
    directory[p]=directory[p+1]=size===256?0:size;
    directory.writeUInt16LE(1,p+4);
    directory.writeUInt16LE(32,p+6);
    directory.writeUInt32LE(png.length,p+8);
    directory.writeUInt32LE(offset,p+12);
    offset+=png.length;
  });
  return Buffer.concat([directory,...frames.map(([,png])=>png)]);
}

async function run(executablePath) {
  assert.ok(executablePath && isAbsolute(executablePath),'Provide an installed Chromium browser path.');
  const {chromium}=await import('../dist/visual-checks/node_modules/@playwright/test/index.mjs');
  const root=resolve('dist/icons');
  await mkdir(root,{recursive:true});
  process.env.TMPDIR=process.env.TMP=process.env.TEMP=resolve('dist/visual-checks');
  const code=await iconCode();
  const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
  try {
    const page=await browser.newPage({offline:true});
    await page.addScriptTag({content:code});
    for (const theme of ['lab-bench','daylight-classroom','midnight-navy','phosphor']) {
      const folder=join(root,theme);
      await mkdir(folder,{recursive:true});
      const frames=[];
      for (const size of [16,24,32,40,48,64,96,128,180,192,256,512,1024]) {
        const data=await page.evaluate(({theme,size})=>{
          const canvas=document.createElement('canvas');
          canvas.width=canvas.height=size;
          DairaMark.drawMark(canvas.getContext('2d'),theme,size);
          return canvas.toDataURL();
        },{theme,size});
        assert.ok(data.startsWith('data:image/png;base64,'));
        const png=Buffer.from(data.split(',')[1],'base64');
        assert.equal(png.readUInt32BE(16),size);
        assert.equal(png.readUInt32BE(20),size);
        if ([16,24,32,48,64,128,256].includes(size)) frames.push([size,png]);
        await writeFile(join(folder,'daira-'+size+'.png'),png);
      }
      await writeFile(join(folder,'daira.ico'),ico(frames));
      console.log(theme,'13 PNGs, 7 ICO sizes');
    }
  } finally {await browser.close();}
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) await run(process.argv[2]);
