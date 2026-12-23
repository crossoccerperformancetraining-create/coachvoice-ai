const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..'), read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('12 APIs reais e arquivos duplicados excluídos, sem renomear rotas',()=>{
 const c=JSON.parse(read('vercel.json')), actual=fs.readdirSync(path.join(root,'api')).filter(f=>f.endsWith('.js')).sort();
 assert.equal(actual.length,12); assert.deepEqual(actual,Object.keys(c.functions).map(f=>f.split('/').pop()).sort());
 const ignore=new Set(read('.vercelignore').split(/\r?\n/));
 const extra=['index.html','mentor-v52.js','sw.js','package.json','LEIA-V5.7.3-AUDIO-IPHONE.txt'];
 for(const f of extra)assert.ok(ignore.has('/api/'+f));
 for(const f of actual)assert.ok(!ignore.has('/api/'+f));
});
test('catálogos da raiz equivalem aos originais; URLs antigas mantidas',()=>{
 const c=JSON.parse(read('vercel.json'));
 for(const file of ['competition-a4-2027.json','prime-media-channels.json','prime-news-topics.json']){
  assert.equal(read(file),read('data/'+file));assert.ok(c.rewrites.some(r=>r.source==='/data/'+file&&r.destination==='/'+file));
 }
 assert.match(read('api/prime-media.js'),/from '\.\.\/prime-media-channels\.json'/);
 assert.match(read('sw.js'),/coachvoice-v5\.17\.1/);
});
