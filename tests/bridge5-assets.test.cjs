const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const manifest=JSON.parse(readFileSync('public/manifest.json','utf8'));

test('install icons and shortcuts reference real Bridge5 assets',()=>{
  const icons=[...manifest.icons,...manifest.shortcuts.flatMap(item=>item.icons)];
  for(const {src,sizes} of icons){
    assert.match(src,/^\/icons\/[\w-]+\.png$/);
    const bytes=readFileSync('public'+src);
    assert.equal(bytes.readUInt32BE(0),0x89504e47,src);
    assert.equal(bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20),sizes,src);
  }
  assert.equal(manifest.start_url,'/');
  assert.deepEqual(new Set(manifest.shortcuts.map(s=>s.url)),new Set(['/','/stakeholders','/manifests']));
  for(const path of ['app/page.tsx','app/stakeholders/page.tsx','app/(admin)/manifests/page.tsx']){
    assert.ok(readFileSync(path).length,path);
  }
  const layout=readFileSync('app/layout.tsx','utf8');
  for(const [,url] of layout.matchAll(/url: '(\/[^']+)'/g))assert.ok(readFileSync('public'+url).length,url);
});

test('service worker precache paths exist with exact case',()=>{
  const worker=readFileSync('public/sw.js','utf8');
  const block=worker.match(/const PRECACHE_URLS = \[([\s\S]*?)\];/);
  assert.ok(block,'Explicit precache allowlist missing');
  for(const [,url] of block[1].matchAll(/'(\/[^']+)'/g))assert.ok(readFileSync('public'+url).length,url);
});
