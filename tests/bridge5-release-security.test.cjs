const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync,readdirSync}=require('node:fs');
const {join,extname}=require('node:path');

const patterns=[
  ['private key',/-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['GitHub token',/\bgh[pous]_[A-Za-z0-9]{36,}\b/],
  ['hardcoded bearer',/['"\x60]Bearer\s+[A-Za-z0-9\-_=]{20,}['"\x60]/],
  ['AWS access key',/\bAKIA[0-9A-Z]{16}\b/],
  ['Google API key',/\bAIza[0-9A-Za-z_-]{35}\b/],
  ['Paystack live key',/\bsk_live_[A-Za-z0-9]{20,}\b/],
  ['Slack token',/\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
  ['literal secret assignment',/(?:^|[^a-zA-Z0-9_])(?:api_secret|client_secret|private_key|db_password|jwt_secret|secret_key|supabase_service_role(?:_key)?)\s*[:=]\s*['"\x60][A-Za-z0-9_./\-+=]{16,}['"\x60]/i],
];
const extensions=new Set(['.js','.ts','.tsx','.mjs','.cjs','.json','.yaml','.yml','.sql','.html','.svg']);
function* files(dir){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const p=join(dir,entry.name);
    if(entry.isDirectory())yield* files(p);
    else if(entry.isFile()&&extensions.has(extname(p)))yield p;
  }
}
test('server secrets, private keys and privileged JWTs are absent from tracked source surfaces',()=>{
  const findings=[];
  for(const path of ['app','components','lib','public','scripts','db','.github'].flatMap(dir=>[...files(dir)]).concat(['next.config.ts','vite.config.ts','vercel.json'])){
    const source=readFileSync(path,'utf8');
    for(const [kind,pattern] of patterns)if(pattern.test(source))findings.push(path+': '+kind);
    for(const token of source.matchAll(/\beyJ[A-Za-z0-9_-]{8,}\.([A-Za-z0-9_-]{8,})\.[A-Za-z0-9_-]{8,}\b/g)){
      let payload;
      try{payload=JSON.parse(Buffer.from(token[1],'base64url').toString('utf8'));}catch{continue;}
      if(payload?.role==='service_role')findings.push(path+': service-role JWT');
    }
  }
  assert.deepEqual(findings,[]);
  assert.match(readFileSync('.gitignore','utf8'),/^\.env\*$/m);
});
