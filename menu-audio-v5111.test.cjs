'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const {pathToFileURL}=require('node:url');
const root=path.join(__dirname,'..');const text=name=>fs.readFileSync(path.join(root,name),'utf8');
test('menu inferior oferece Notícias diretamente e mantém seis opções acessíveis',()=>{
 const menu=text('central-v55.js'),css=text('news-nav-v5111.css'),competitions=text('competitions-v58.js');
 for(const key of ['Central','Equipe','Praticar','Conversas','Notícias','Evolução'])assert.ok(menu.includes(`'${key}'`),key);
 assert.ok(menu.includes('data-cv58-open-news'));
 assert.ok(menu.includes("['competitions','market','prime-news','prime-media'].includes(id)"));
 assert.ok(menu.includes("['prime-news','▤','Notícias']"));
 assert.ok(competitions.includes('window.coach58OpenNews'));
 assert.match(css,/repeat\(6,minmax\(0,1fr\)\)/);
});
test('sessões mantêm recuperação visível, sem abrir automaticamente microfone',()=>{
 const s=text('session-v54.js'),c=text('conversation-merge-v56.js');
 assert.ok(s.includes('window.coach5111HearReply'));
 assert.ok(s.includes('window.coach5111DeviceReply'));
 assert.ok(s.includes('allowDeviceAnyVoice'));
 assert.ok(s.includes('segmentSpeech('));
 assert.ok(c.includes('cv5111HearReply'));
 assert.ok(c.includes('cv5111DeviceReply'));
 assert.ok(c.includes('s.blockedSpeech'));
 assert.ok(s.includes("setPhase('idle');setStatus(ok?"));
 assert.ok(text('index.html').includes("voicePreference!=='auto'&&typeof window.mentor531PlayAudio"));
});
test('TTS PRIME aceita PCM sem cabeçalho e usa entrada estruturada documentada',async()=>{
 const mod=await import(pathToFileURL(path.join(root,'api/mentor-voice.js')).href+'?v=5111');
 const pcm=Buffer.alloc(480);const audio=mod.voiceInternals.audioBuffer({mime_type:'audio/pcm;rate=24000',data:pcm.toString('base64')});
 assert.equal(audio.toString('ascii',0,4),'RIFF');assert.equal(audio.length,524);
 const pcmWavLabel=mod.voiceInternals.audioBuffer({mime_type:'audio/wav',data:pcm.toString('base64')});
 assert.equal(pcmWavLabel.length,524);
 const oldFetch=global.fetch,oldKey=process.env.GEMINI_API_KEY;process.env.GEMINI_API_KEY='mock-key';let payload;
 global.fetch=async(url,opts)=>{payload=JSON.parse(opts.body);return {ok:true,status:200,json:async()=>({output_audio:{mime_type:'audio/pcm;rate=24000',data:pcm.toString('base64')}})};};
 try{
  const res={statusCode:0,headers:{},setHeader(k,v){this.headers[k]=v;},end(data){this.body=data;}};
  await mod.default({method:'POST',body:{text:'Olá treinador',voice:'male'}},res);
  assert.equal(res.statusCode,200);assert.equal(payload.response_format.type,'audio');assert.equal(payload.input[0].content[0].text,'Olá treinador');assert.equal(payload.input[0].content[0].annotations[0].type,'speech_metadata');assert.equal(payload.generation_config.speech_config[0].voice,'Orus');
 }finally{global.fetch=oldFetch;if(oldKey===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=oldKey;}
});
test('bloqueio de autoplay libera áudio no toque sem perder a resposta',async()=>{
 const src=text('mentor-audio-v531.js');let blocked=0,ended=0,played=0,attempt=0;
 const player={src:'',currentTime:0,paused:true,play(){attempt++;if(attempt===1)return Promise.reject(Error('NotAllowedError'));played++;this.paused=false;this.onplay?.();return Promise.resolve();},pause(){this.paused=true;}};
 const box={hidden:true,classList:{remove(){}}};
 const ctx={AbortController,Map,JSON,Number,String,Math,Error,setTimeout,clearTimeout,console,window:null,document:{getElementById:()=>null},URL:{createObjectURL:()=>`blob:test`,revokeObjectURL(){}},localStorage:{getItem:()=> 'male'},fetch:async()=>({ok:true,blob:async()=>({type:'audio/wav',size:600})})};ctx.window=ctx;
 vm.createContext(ctx);vm.runInContext(src,ctx);
 await ctx.mentor531PlayAudio('Uma resposta importante',{player,box,onBlocked:()=>blocked++,onEnded:()=>ended++});
 assert.equal(blocked,1);assert.ok(player.src.startsWith('blob:'));
 await player.play();player.onended?.();assert.equal(played,1);assert.equal(ended,1);
});
