const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx={window:{},document:{addEventListener(){}},localStorage:{getItem(){return null}},Date,Intl,URL,JSON,Math,Set};
vm.runInNewContext(fs.readFileSync('prime-central-v660.js','utf8'),ctx);
const f=ctx.window.cv66Internals;
test('agenda: voz exige revisão e interpreta datas relativas',()=>{
 const x=f.parseSpeech('Amanhã às 15h30, reunião com a diretoria','2026-12-21');
 assert.equal(x.date,'2026-12-22');assert.equal(x.time,'15:30');assert.equal(x.category,'Reunião');
 assert.equal(f.parseSpeech('entrevista','2026-12-21').date,'');
 assert.equal(f.parseSpeech('hoje às 3 da tarde','2026-12-21').time,'15:00');
 assert.equal(f.validDate('2026-02-30'),false);
 assert.equal(f.shift('2026-12-31',1),'2027-01-01');
});
test('agenda: conflito de horários, preserva eventos concluídos',()=>{
 let r=f.conflicts({id:'1',date:'2026-12-22',time:'15:00',duration:30},[{id:'2',date:'2026-12-22',time:'15:15',duration:60},{id:'3',date:'2026-12-22',time:'15:30',duration:30},{id:'4',date:'2026-12-22',time:'15:10',done:true}]);
 assert.equal(r.length,1);assert.equal(r[0].id,'2');assert.equal(Object.keys(f.UFS).length,27);
});
test('estado sem resultado não recebe placar fictício',async()=>{
 const {parseStateFixtures}=await import('../api/prime-news.js');
 const rows=parseStateFixtures([{fixture:{id:1,date:'2026-12-21T20:00:00Z',status:{short:'NS',long:'Not Started'}},teams:{home:{name:'A'},away:{name:'B'}},goals:{home:null,away:null}}]);
 assert.equal(rows[0].state,'pre');assert.equal(rows[0].homeScore,null);assert.deepEqual(rows[0].broadcasts,[]);
});
test('assets, backup and edition completion wired',()=>{
 const sw=fs.readFileSync('sw.js','utf8'),html=fs.readFileSync('index.html','utf8'),today=fs.readFileSync('today-v52.js','utf8');
 assert.match(sw,/coachvoice-v6\.[6-9]\.\d+/);assert.match(sw,/prime-central-v660\.js/);assert.match(html,/prime-central-v660\.js/);assert.match(today,/\^cv\\d/);assert.match(fs.readFileSync('prime-daily-v610.js','utf8'),/cv66MarkRoutine/);
});
