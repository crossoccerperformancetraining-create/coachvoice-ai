const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
function load(file,initial={}){
 const storage=new Map(Object.entries(initial)),window={addEventListener(){}},ctx={window,document:{readyState:'loading',addEventListener(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},Date,Intl,URL,console};
 vm.runInNewContext(read(file),ctx);return {window,storage};
}
const {window:sw}=load('session-v54.js'),g=sw.cv632Study;
test('guided by default in teaching areas; free mentor and explicit choice are respected',()=>{
 for(const a of ['english','spanish','languages','lessonDetail','oratory','studio','interviews','leadership','gamemodel','library','tracks','practice','coachprep','matchday'])assert.equal(g.mode(a),'guided',a);
 for(const a of ['mentor','daytoday','dashboard','daily'])assert.equal(g.mode(a),'free',a);
 assert.equal(g.mode('mentor',{studyContext:{purpose:'study'}}),'guided');
 assert.equal(g.mode('mentor',{studyContext:{purpose:'simulation'}}),'free');
 assert.equal(g.mode('english',{conversationMode:'free'}),'free');
});
test('opening is personalized, relevant and has a focused exercise',()=>{
 const segments=g.opening({area:'gamemodel',scenario:'Transição defensiva',language:'pt-BR',options:{}},'Adriano');
 assert.match(segments[0].text,/Olá, Adriano!/);assert.match(segments[0].text,/Transição defensiva/);assert.match(segments[0].text,/comportamento observável/);
 assert.equal(segments[0].lang,'pt-BR');
});
test('language practice begins in Portuguese followed by target sentence in selected accent',()=>{
 for(const lang of ['en-US','es-MX']){
  const segments=g.opening({area:'languages',scenario:'Aula atual',language:lang,options:{target:'Frase de teste'}},'Adriano');
  assert.equal(segments.length,2);assert.equal(segments[0].lang,'pt-BR');assert.equal(segments[1].lang,lang);assert.equal(segments[1].text,'Frase de teste');
 }
});
test('mission explicit exercises override generic opening',()=>{
 const parts=g.opening({area:'mentor',scenario:'[PC:missao-040127]',language:'pt-BR',options:{guidedStudy:{title:'Dicção e pausas',opening:'Faça uma pausa entre as frases.'}}},'Adriano');
 assert.match(parts[0].text,/Dicção e pausas/);assert.match(parts[0].text,/Faça uma pausa entre as frases/);
});
const {window:pw}=load('prime-personal-v630.js'),p=pw.cv63Internals;
test('25 unique stages securely scheduled between 19 December and 3 January, no false completions',()=>{
 const m=p.mission(),tasks=m.tasks;
 assert.equal(tasks.length,25);assert.equal(new Set(tasks.map(x=>x.id)).size,25);assert.equal(tasks[0].date,'2026-12-19');assert.equal(tasks.at(-1).date,'2027-01-03');assert.ok(tasks.every(x=>!x.done&&x.opening&&x.detail));assert.equal(m.target,'2027-01-04');
 const per=new Map();for(const t of tasks)per.set(t.date,(per.get(t.date)||0)+1);assert.equal(per.size,16);assert.ok([...per.values()].every(n=>n===1||n===2));assert.equal(per.get('2026-12-25'),1);
});
test('migration preserves old checked task, notes, practice, custom tasks, active and other projects; is idempotent',()=>{
 const old={active:'other',projects:[{id:'missao-040127',title:'Minha missão',target:'2027-01-04',tasks:[{id:'m6',title:'Comunicação com o elenco',detail:'Ensaiar critérios de titularidade, valorização dos reservas e competição interna honesta.',mode:'lead',date:'2026-12-19',done:true},{id:'custom',title:'Notícia',date:'2026-12-19',done:true}],notes:[{text:'Decisão'}],practice:[{text:'Fala'}]},{id:'other',title:'Outro'}]};
 const m=p.migrateMission(old),a=m.projects[0];assert.equal(a.legacyTasks[0].id,'m6');assert.equal(a.legacyTasks[0].done,true);assert.equal(a.tasks.length,26);assert.ok(a.tasks.find(x=>x.id==='custom').done);assert.equal(a.notes[0].text,'Decisão');assert.equal(a.practice[0].text,'Fala');assert.equal(m.active,'other');assert.equal(m.projects[1],old.projects[1]);assert.equal(p.migrateMission(m),m);assert.equal(old.projects[0].tasks.length,2);
});
test('migration leaves edited deadlines and non-mission projects alone',()=>{const v={projects:[{id:'missao-040127',target:'2027-02-01',tasks:[]}]};assert.equal(p.migrateMission(v),v)});
test('guidance reaches server, existing speech engine unchanged, explicit mode and source restrictions present',()=>{
 const api=read('api/coach-ai.js'),session=read('session-v54.js'),ui=read('conversation-merge-v56.js'),study=read('study-v56.js');
 assert.match(api,/payload.conversationMode==='guided'/);assert.match(api,/APENAS UMA pergunta/);assert.match(api,/\$\{guidedDialogue\}/);assert.match(session,/guidedStudy:s.conversationMode==='guided'/);assert.match(session,/speakSequence\(segments,true\)/);assert.match(ui,/Estudo guiado · o Coach inicia/);assert.match(study,/sourceMode==='library'/);assert.match(study,/study632PracticeResult/);
});
test('real API handler adds guided directions only when requested; no network calls',async()=>{
 const handler=(await import('data:text/javascript;base64,'+Buffer.from(read('api/coach-ai.js')).toString('base64'))).default;
 const previous=global.fetch,old=process.env.GEMINI_API_KEY,backup=process.env.OPENAI_API_KEY;
 const calls=[];process.env.GEMINI_API_KEY='mock-test';delete process.env.OPENAI_API_KEY;
 try{
  global.fetch=async (u,o)=>{calls.push(JSON.parse(o.body));return {ok:true,status:200,json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({spoken:'Vamos continuar.',spokenLanguage:'pt-BR',feedback:'',model:'',nextQuestion:'',nextAttempt:'Uma ação'})}]}}]})};};
  const send=async conversationMode=>{const response={setHeader(){},end(t){this.body=JSON.parse(t);}};await handler({method:'POST',body:{mode:'session-dialogue',payload:{area:'mentor',language:'pt-BR',conversationMode,history:[{role:'user',text:'Minha resposta'}],guidedStudy:{title:'Modelo de jogo'}}}},response);assert.equal(response.statusCode,200);assert.equal(response.body.spoken,'Vamos continuar.');};
  await send('guided');await send('free');
  assert.match(JSON.stringify(calls[0]),/ESTUDO GUIADO/);assert.doesNotMatch(JSON.stringify(calls[1]),/ESTUDO GUIADO/);
 }finally{global.fetch=previous;if(old===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=old;if(backup===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=backup;}
});
