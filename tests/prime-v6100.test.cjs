const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
test('Hoje ao vivo: fala só jogos de hoje; sem jogos hoje fala o próximo; sem chave não fala',()=>{const w={};vm.runInNewContext(read('prime-live-v691.js'),{window:w,document:{hidden:true,querySelector(){}},localStorage:{getItem(){}},setInterval(){return 1;},Date,Intl});
 const now=Date.parse('2026-12-31T12:00:00Z'),g=(title,startsAt,publisher='Canal GOAT')=>({title,startsAt,publisher,game:true}),f=d=>w.cvLive.speechText({configured:true,live:[],upcoming:[],...d},now);
 assert.match(f({upcoming:[g('AL ETTFIAQ X AL FAYHA | AO VIVO E COM IMAGENS | SAUDI','2026-12-31T13:10:00Z'),g('A x B','2027-01-01T13:10:00Z')]}),/Ainda hoje: AL Ettfiaq contra AL Fayha, às 10 horas e 10, no canal GOAT\. Hor/);
 assert.match(f({upcoming:[g('NEOM X AL AHLI | AO VIVO','2027-01-02T15:00:00Z')]}),/não agendaram jogos para hoje\. O próximo é sábado: Neom contra AL Ahli, ao meio-dia/);
 assert.match(f({live:[g('Time x Outro','2026-12-31T11:00:00Z','ge tv · Globo')]}),/No ar agora: Time contra Outro, no canal ge tv\./);assert.equal(f({}),'');assert.equal(w.cvLive.speechText({configured:false,live:[],upcoming:[]},now),'');});
test('pacote: modo TV publicado, com controles nomeados',()=>{const v=JSON.parse(read('vercel.json')),s=read('prime-tvset-v6100.js');for(const f of ['prime-tvset-v6100.js','prime-tvset-v6100.css']){assert.ok(read('index.html').includes('/'+f+'?v='));assert.ok(read('sw.js').includes('/'+f));assert.ok(v.builds.some(b=>b.src===f));assert.ok(v.routes.some(r=>r.src&&new RegExp(r.src).test('/'+f)));}
 for(const t of ['Próximo canal','Canal anterior','Próximo vídeo','Vídeo anterior','Desligar a TV'])assert.ok(s.includes(t));});
