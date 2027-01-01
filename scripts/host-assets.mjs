import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

// Staging inputs only. Native host build systems consume one named file, never the dist directory.
export async function stage(entry = 'DAIRA.html') {
  const config=JSON.parse(await readFile(new URL('../apps/native/hosts.json',import.meta.url),'utf8'));
  assert.equal(config.version,1);
  assert.ok(entry==='DAIRA.html' && config.entry===entry,'Invalid editor entry');
  assert.deepEqual(config.platforms.map(p=>p.id),['windows','linux','android','ios']);
  const html=await readFile(new URL('../dist/'+entry,import.meta.url));
  const source=html.toString('utf8');
  assert.ok(source.includes('daira.appearance.v1') && source.includes('worker-src blob:') &&
    source.includes("connect-src 'none'") && source.includes('data-layout=focus'),'Build the offline editor first');
  const results=[];
  for (const host of config.platforms) {
    const folder=new URL('../dist/hosts/'+host.id+'/',import.meta.url);
    const path=new URL(entry,folder);
    await mkdir(folder,{recursive:true});
    await writeFile(path,html);
    const copy=await readFile(path);
    assert.deepEqual(copy,html);
    results.push({...host,path,sha256:createHash('sha256').update(copy).digest('hex')});
  }
  return results;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  for (const host of await stage()) console.log(host.id,host.view,host.sha256);
}
