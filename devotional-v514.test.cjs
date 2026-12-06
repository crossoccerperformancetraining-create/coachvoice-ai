const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),src=n=>fs.readFileSync(path.join(root,n),'utf8');
const store=new Map(), window={addEventListener(){}};
const ctx={window,document:{addEventListener(){}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}};
vm.runInNewContext(src('growth-v55.js'),ctx);
const d=window.cv514DevotionalInternals;
for(const date of ['2026-11-26','2026-11-27','2026-11-28']){const x=d.localDev(date);assert.ok(d.isCompleteDev(x));assert.notEqual(x.athleteReflection,x.coachReflection);assert.ok(d.devotionalText(x).includes(x.athleteReflection));assert.ok(d.devotionalText(x).includes(x.coachReflection));assert.ok(x.__localExample);}
assert.equal(d.validDate('2026-02-29'),false);assert.equal(d.validDate('2028-02-29'),true);assert.equal(d.devBookKey('2028-02-29'),'02-28');assert.equal(d.dayOfYear('2026-12-31'),365);
const book=Object.fromEntries(Array.from({length:365},(_,i)=>[new Date(Date.UTC(2025,0,i+1)).toISOString().slice(5,10),d.localDev('2026-11-26')]));assert.ok(d.validateBook(book));delete book['03-01'];assert.equal(d.validateBook(book),false);assert.equal(d.isCompleteDev({title:'incompleto'}),false);
const api=src('api/coach-ai.js');assert.match(api,/"athleteReflection":"\.\.\.","coachReflection":"\.\.\."/);assert.match(src('staged-response-v5115.js'),/devotional\?\[0,0,1,1,2,2,2\]/);assert.match(src('growth-v55.js'),/REFLEXÃO PARA O ATLETA/);assert.match(src('growth-v55.js'),/REFLEXÃO PARA O TREINADOR/);
console.log('PASS: reflexões distintas, áudio completo, calendário, validação de obra fixa, campos obrigatórios e etapas.');

(async()=>{let calls=0;window.callCoachAI=async()=>{calls++;return {__error:true};};const date='2026-11-26';const example=await d.getDevotional(false,date);assert.ok(example.__localExample);assert.equal(store.has('coachvoice-devotional-archive-v514'),false);window.callCoachAI=async()=>{calls++;const x={...d.localDev(date)};delete x.__localExample;return x;};const generated=await d.getDevotional(false,date);assert.ok(!generated.__localExample);assert.ok(store.has('coachvoice-devotional-archive-v514'));await d.getDevotional(false,date);assert.equal(calls,2);console.log('PASS: exemplos não entram automaticamente no cache; leitura válida é reutilizada.');})().catch(e=>{console.error(e);process.exitCode=1;});
