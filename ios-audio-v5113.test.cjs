'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');const text=f=>fs.readFileSync(path.join(root,f),'utf8');
function speechPhone(){
 const spoken=[],routes=[],log=[];let active=null;
 const synth={speaking:false,cancel(){this.speaking=false;active=null;},resume(){},speak(u){spoken.push(u.text);active=u;this.speaking=true;queueMicrotask(()=>{this.speaking=false;u.onstart?.();u.onend?.();});}};
 const audioSession={_type:'auto',get type(){return this._type;},set type(v){this._type=v;routes.push(v);}};
 const window={speechSynthesis:synth,SpeechSynthesisUtterance:function(t){this.text=t;},addEventListener(){},dispatchEvent(){},coach5113Diagnostics:{record:(...x)=>log.push(x)}};
 const context={window,navigator:{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)',audioSession},document:{addEventListener(){}},localStorage:{getItem(){return null;},setItem(){}},Event:class{},Date,Math,Number,String,JSON,Promise,console,setTimeout,clearTimeout};
 vm.createContext(context);vm.runInContext(text('stable-speech-v5112.js'),context);
 return {engine:window.coach5112Voice,spoken,routes,log};
}
test('preparação no iPhone não enfileira fala vazia',()=>{
 const h=speechPhone();assert.equal(h.engine.prime(),true);assert.deepEqual(h.spoken,[]);assert.equal(h.log.some(x=>x[0]==='preparo-iphone'),true);
});
test('o áudio volta ao modo playback na resposta e auto ao capturar',async()=>{
 const h=speechPhone();h.engine.prepareForCapture();const result=await h.engine.speak('Olá, Coach.',{lang:'pt-BR'});
 assert.equal(result,'completed');assert.equal(h.spoken.at(-1),'Olá, Coach.');assert.deepEqual(h.routes,['auto','playback']);
});
test('o áudio de recuperação não reinicia IA ao receber toque',()=>{
 const session=text('session-v54.js');
 assert.match(session,/s\.audioFallback && \$\('cv54Audio'\)/);
 assert.match(session,/audio\.play\(\)\.then/);
 assert.match(session,/mediaAttempted=true/);
 assert.match(session,/playServerSegment\(segment,session,turn\)/);
 assert.match(session,/s\.blockedSpeech=\{segments:segments\.slice\(i\),continueListening\}/);
 assert.match(session,/prepareForCapture/);assert.ok(session.includes('window.coach5113AlternateReply'));assert.ok(session.includes('Não chama a IA de conversa novamente')); 
});
test('exibe opção ouvir mesmo se o Safari concluir sem som perceptível',()=>{
 assert.ok(text('conversation-merge-v56.js').includes("window.coach5112Voice?.isIPhone?.()&&s.hasReply"));assert.ok(text('conversation-merge-v56.js').includes('cv5113AlternateReply'));
});
test('diagnóstico disponível, teste de som local e nenhum envio automático de logs',()=>{
 const script=text('audio-diagnostico-v5113.js'),html=text('index.html'),sw=text('sw.js');
 for(const name of ['cv5113TestSound','cv5113TestSpeech','cv5113TestGemini','cv5113Copy'])assert.ok(script.includes(name));
 assert.ok(script.includes('audio-teste-v5113.wav'));assert.ok(html.includes('/audio-diagnostico-v5113.js?v=5113'));
 assert.ok(sw.includes("'/audio-teste-v5113.wav'"));
 assert.equal(fs.readFileSync(path.join(root,'audio-teste-v5113.wav')).toString('ascii',0,4),'RIFF');
 assert.ok(!script.includes("fetch('/api/diagnostic"));
});
