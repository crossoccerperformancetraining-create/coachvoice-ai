const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
function reader(extra){
 const make=()=>({isConnected:true,value:'',textContent:'',querySelector(k){this.m??=new Map();if(!this.m.has(k))this.m.set(k,make());return this.m.get(k);},append(){},after(){},remove(){this.isConnected=false;}});
 const store=new Map(),win={mentor531StopAudioPlayback(){},...extra};
 vm.runInNewContext(read('reader-unified-v512.js'),{window:win,document:{body:make(),createElement:()=>make()},Audio:class{pause(){}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},console});
 return {win,box:make()};
}
test('leitor prepara somente a próxima parte, com a voz dela',async()=>{
 const pre=[];const {win,box}=reader({mentor531PlayAudio:async(t,o)=>{o.onStart();o.onEnded();},mentor531PrefetchAudio:(t,o)=>pre.push([t,o.voice])});
 await new Promise(r=>win.cvUnifiedRead('',{container:box,segments:['a','b','c'],segmentVoices:['male','female','male'],onComplete:r}));
 assert.deepEqual(pre,[['b','female'],['c','male']]);
});
test('falha da voz de IA continua com a voz do aparelho até o fim',async()=>{
 const device=[];const {win,box}=reader({mentor531PlayAudio:async()=>{throw Error('Limite temporário');},coach5112Voice:{canSpeak:()=>true,stop(){},speak:async t=>{device.push(t);return 'completed';}}});
 await new Promise(r=>win.cvUnifiedRead('',{container:box,segments:['a','b'],onComplete:r}));
 assert.deepEqual(device,['a','b']);
});
test('preparo antecipado e reprodução usam uma única chamada paga',async()=>{
 let calls=0;const audio={pause(){},play(){this.onplay?.();this.onended?.();return Promise.resolve();}};
 const ctx={console,AbortController,setTimeout,clearTimeout,document:{getElementById:()=>null},localStorage:{getItem:()=>null},URL:{createObjectURL:()=>'blob:1',revokeObjectURL(){}},fetch:async()=>{calls++;await new Promise(r=>setTimeout(r,10));return {ok:true,blob:async()=>({type:'audio/wav',size:200})};}};ctx.window=ctx;
 vm.runInNewContext(read('mentor-audio-v531.js'),ctx);
 ctx.mentor531PrefetchAudio('Oi',{profile:'podcast'});await ctx.mentor531PlayAudio('Oi',{player:audio,profile:'podcast'});assert.equal(calls,1);
});
test('títulos sem a fonte repetida; datas faladas de forma natural',()=>{
 const window={cvPrimeNewsTopics:[]};vm.runInNewContext(read('prime-news-v516.js'),{window,document:{addEventListener(){}},localStorage:{getItem:()=>null},URL,Date,console});
 const n=window.cvPrimeNewsInternals,row=(title,publisher,url)=>({title,publisher,url,publishedAt:new Date().toISOString(),topics:[]});
 assert.equal(n.cleanTitle('América anuncia reforços para a Série A4 - ge','ge'),'América anuncia reforços para a Série A4');
 assert.equal(n.cleanTitle('Palmeiras 2 - 1 Santos','ge'),'Palmeiras 2 - 1 Santos');
 assert.equal(n.merge([row('América anuncia reforços - ge','ge','https://a.com/1'),row('América anuncia reforços','ge','https://a.com/2')]).length,1);
 assert.equal(n.merge([row('O Diário Interativo Online','O Diário Interativo','https://a.com/3')]).length,0);
 assert.match(n.spokenDate(new Date().toISOString()),/^hoje, às \d+ horas/);
});
test('voz do aparelho bloqueada: o próximo toque não volta à IA indisponível',async()=>{
 let ai=0,ok=false;const {win,box}=reader({mentor531PlayAudio:async()=>{ai++;throw Error('Limite');},coach5112Voice:{canSpeak:()=>true,stop(){},speak:async()=>ok?'completed':'blocked'}});
 const r=await win.cvUnifiedRead('',{container:box,segments:['a','b'],autoplay:false});const again=r?.play||win.cvUnifiedToggle;
 win.cvReaderState=s=>{if(s?.api)win.api=s.api;};
 const second=await win.cvUnifiedRead('',{container:box,segments:['a','b']});await new Promise(r=>setTimeout(r,20));
 assert.equal(ai,1);ok=true;await win.api.play();assert.equal(ai,1);
});
test('podcast em blocos curtos, sem perder texto, com vozes alternadas',()=>{
 const ctx={document:{readyState:'loading'},localStorage:{getItem:()=>null},addEventListener(){}};ctx.window=ctx;vm.runInNewContext(read('prime-audio-v663.js'),ctx);
 const script=Array.from({length:12},(_,i)=>`Parágrafo ${i} `+'treino '.repeat(35)).join('\n\n');const o=ctx.cvPodcastOptions('Título',script);
 assert.ok(o.segments.length>3&&o.segments.every(x=>x.length<900));for(let i=0;i<12;i++)assert.equal(o.segments.join('\n').split(`Parágrafo ${i} `).length,2);
 assert.equal(o.segmentVoices.slice(0,3).join(),'male,female,male');
});
test('boletim do mercado usa o leitor em partes, nunca um pedido único',()=>{const s=read('market-v511.js');assert.match(s,/cvUnifiedRead\('',\{[^}]*segments/);assert.doesNotMatch(s,/mentor531PlayAudio/);});
test('motivo da falha da IA continua visível durante a voz do aparelho',async()=>{
 const seen=[];const {win,box}=reader({mentor531PlayAudio:async()=>{throw Object.assign(Error('x'),{code:'missing_gemini_api_key'});},coach5112Voice:{canSpeak:()=>true,stop(){},speak:async(t,o)=>{o.onStatus('Voz do iPhone reproduzindo…');seen.push(win.st?.device);return 'completed';}}});
 win.cvReaderState=s=>{if(s)win.st=s;};let status='';const q=box;
 await new Promise(r=>win.cvUnifiedRead('',{container:q,segments:['a'],onComplete:r}));
 assert.deepEqual(seen,[true]);assert.match(read('reader-unified-v512.js'),/sem a chave do Gemini/);
});
