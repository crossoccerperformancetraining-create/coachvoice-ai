const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8'),window={};vm.runInNewContext(read('prime-panorama-v690.js'),{window,document:{},localStorage:{getItem:()=>null},Date,Intl});
const P=window.cvPanorama,ids=new Set(JSON.parse(read('prime-media-channels.json')).filter(c=>c.channelId).map(c=>c.id));
test('grade: começa à meia-noite, em ordem, com três telejornais e canais existentes',()=>{
 const t=Array.from(P.GRADE,g=>g.at);assert.equal(t[0],'00:00');assert.deepEqual(t,[...t].sort());assert.equal(new Set(t).size,t.length);
 assert.deepEqual(Array.from(P.GRADE).filter(g=>g.slot).map(g=>g.slot),['Manhã','Tarde','Noite']);
 for(const g of P.GRADE)for(const id of g.ids||[])assert.ok(ids.has(id),g.name+': '+id);
});
test('grade: programa certo pelo horário de Brasília',()=>{const at=h=>P.GRADE[P.current(new Date('2026-12-25T'+h+':00-03:00'))].name;
 assert.match(at('06:39'),/Madrugada/);assert.match(at('06:40'),/Manhã/);assert.match(at('12:05'),/Tarde/);assert.match(at('13:00'),/Mercado/);assert.match(at('19:30'),/Noite/);assert.match(at('23:59'),/Resenha/);});
test('apresentadores alternam nas notícias e a boca segue o volume real do áudio',()=>{
 assert.equal(P.speaker({type:'news',number:2},true),'female');assert.equal(P.speaker({type:'news',number:1},true),'male');assert.equal(P.speaker({type:'news',number:2},false),'male');
 const n=24000,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,24000,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 for(let i=n/2;i<n;i++)v.setInt16(44+i*2,i%2?12000:-12000,true);const e=P.waveEnvelope(b);assert.ok(e[1]<.05);assert.ok(e.at(-2)>.9);assert.equal(P.waveEnvelope(new ArrayBuffer(60)),null);
});
test('pacote: arquivos novos no HTML, service worker e Vercel',()=>{const v=JSON.parse(read('vercel.json'));for(const f of ['prime-panorama-v690.js','prime-panorama-v690.css']){assert.ok(read('index.html').includes('/'+f+'?v='));assert.ok(read('sw.js').includes('/'+f));assert.ok(v.builds.some(b=>b.src===f));assert.ok(v.routes.some(r=>r.src&&new RegExp(r.src).test('/'+f)));}});
