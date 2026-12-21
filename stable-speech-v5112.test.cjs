'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'stable-speech-v5112.js'),'utf8');
function harness({blocked=false,neverStart=false}={}){
 let spoken=[],cancelled=0,active=null;
 const synth={speaking:false,paused:false,cancel(){cancelled++;this.speaking=false;if(active){active.onend=null;active.onerror=null;active=null;}},resume(){this.paused=false;},pause(){this.paused=true;},speak(u){spoken.push(u.text);this.speaking=true;active=u;if(blocked){queueMicrotask(()=>{this.speaking=false;u.onerror?.({error:'not-allowed'});});return;}if(!neverStart){queueMicrotask(()=>{u.onstart?.();this.speaking=false;u.onend?.();});}}};
 function Utterance(text){this.text=text;}
 const values=new Map();
 const window={speechSynthesis:synth,SpeechSynthesisUtterance:Utterance,addEventListener(){},dispatchEvent(){}};
 const doc={addEventListener(){}};
 const ctx={window,document:doc,localStorage:{getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)},Event:class Event{},setTimeout,clearTimeout,Date,Math,Number,String,JSON,Promise,console};
 vm.createContext(ctx);vm.runInContext(src,ctx);
 return {engine:window.coach5112Voice,spoken,values,gets:()=>({cancelled,active})};
}
test('modo estável é padrão e Gemini fica como opção separada',()=>{
 const h=harness();assert.equal(h.engine.getMode(),'gemini');assert.equal(h.engine.setMode('gemini'),'gemini');assert.equal(h.engine.getMode(),'gemini');assert.equal(h.engine.setMode('other'),'stable');
});
test('texto longo é dividido e só encerra após todos os trechos, sem reabrir microfone',async()=>{
 const h=harness();let starts=0,ends=0;
 const text='Este é um teste da conversa natural. '.repeat(32);
 const chunks=h.engine.chunks(text);
 assert.ok(chunks.length>3);assert.ok(chunks.every(s=>s.length<=185));
 const status=await h.engine.speak(text,{onStart:()=>starts++,onEnded:()=>ends++});
 assert.equal(status,'completed');assert.equal(starts,1);assert.equal(ends,1);assert.equal(h.spoken.length,chunks.length);
});
test('bloqueio do Safari preserva resposta para ser ouvida no toque',async()=>{
 const h=harness({blocked:true});let notified=0;
 const status=await h.engine.speak('Uma resposta importante.',{onBlocked:()=>notified++});
 assert.equal(status,'blocked');assert.equal(notified,1);
});
test('sessões mantêm voz escolhida e oferecem alternativa explícita',()=>{
 const session=fs.readFileSync(path.join(root,'session-v54.js'),'utf8');
 const mentor=fs.readFileSync(path.join(root,'mentor-v52.js'),'utf8');
 const conv=fs.readFileSync(path.join(root,'conversation-merge-v56.js'),'utf8');
 const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert.ok(session.includes("s.voiceMode==='device'"));
 assert.ok(session.includes("window.coach5112Voice.speak(segment.text"));
 assert.ok(session.includes('s.blockedSpeech={segments:segments.slice(i)'));
 assert.ok(session.includes('showVoiceChoice()'));
 assert.ok(!session.includes('Voz do aparelho (alternativa):'));
 assert.ok(mentor.includes("getMode()==='stable'"));
 assert.ok(conv.includes('cv5111HearReply'));
 assert.ok(index.includes('id="cv5112VoiceMode"'));
 assert.ok(index.indexOf('stable-speech-v5112.js')<index.indexOf('mentor-v52.js'));
});
