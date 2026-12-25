const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
const boot=store=>{const w={addEventListener(){}};vm.runInNewContext(read('prime-embed-v692.js'),{window:w,document:{},localStorage:{getItem:()=>JSON.stringify(store),setItem(){}},Date,JSON,Object,Math});return w.cvEmbed;};
test('bloqueio: vídeo recusado sai da fila; canal só com três recusas; expira e volta se tocar',()=>{const t=Date.now()-1000;
 let e=boot({ids:{a:[t,'cazetv']},ok:{}});assert.equal(e.off({id:'a',channel:'cazetv'}),true);assert.equal(e.off({id:'z',channel:'cazetv'}),false);assert.equal(e.allowed([{id:'a'},{id:'b'}]).length,1);
 e=boot({ids:{a:[t,'cazetv'],b:[t,'cazetv'],c:[t,'cazetv']},ok:{}});assert.equal(e.channelOff('cazetv'),true);assert.equal(e.channelOff('getv'),false);
 e=boot({ids:{a:[t,'cazetv'],b:[t,'cazetv'],c:[t,'cazetv']},ok:{cazetv:t+500}});assert.equal(e.channelOff('cazetv'),false);
 e=boot({ids:{a:[t-8*86400000,'cazetv']},ok:{}});assert.equal(e.off({id:'a'}),false);});
test('pacote: arquivos do player publicados',()=>{const v=JSON.parse(read('vercel.json'));for(const f of ['prime-embed-v692.js','prime-embed-v692.css']){assert.ok(read('index.html').includes('/'+f+'?v='));assert.ok(read('sw.js').includes('/'+f));assert.ok(v.builds.some(b=>b.src===f));assert.ok(v.routes.some(r=>r.src&&new RegExp(r.src).test('/'+f)));}});
