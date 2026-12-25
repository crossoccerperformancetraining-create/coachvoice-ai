const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8'),channels=JSON.parse(read('data/prime-media-channels.json'));
test('TV: todos os canais das fileiras existem e nenhum canal automático ficou de fora',()=>{
 const window={};vm.runInNewContext(read('prime-tv-v670.js'),{window,document:{},Date});const t=window.cvTVInternals,ids=[...new Set(t.ROWS.flatMap(r=>[...r[1]]))];
 assert.deepEqual([...ids].sort(),channels.filter(c=>c.channelId).map(c=>c.id).sort());
 for(const id of ['escanteio','cazetv','getv'])assert.ok(ids.includes(id));
 const items=[...Array(9)].map((_,i)=>({id:'a'+i,channel:'x'})).concat({id:'b',channel:'y'});
 assert.equal([...t.mix(items,['x','y'],4)].map(n=>n.id).join(),'a0,b,a1,a2');
 assert.ok(t.isShort({title:'Lance #shorts'}));assert.equal(t.title({title:'Gol! #shorts | #ge'}),'Gol!');
 assert.equal(read('data/prime-media-channels.json'),read('prime-media-channels.json'));
});
test('áudio: um só reprodutor, liberado antes de a voz de IA ficar pronta',async()=>{
 let made=0;const log=[],docs={};class Audio{constructor(){made++;this.paused=true;}play(){log.push('play:'+this.src);return Promise.resolve();}pause(){}}
 const node=()=>({isConnected:true,querySelector(k){this.m??=new Map();if(!this.m.has(k))this.m.set(k,node());return this.m.get(k);},append(){},after(){},remove(){}});
 const window={mentor531StopAudioPlayback(){},mentor531PlayAudio:async(t,o)=>{log.push('ia');o.onEnded();}};
 vm.runInNewContext(read('reader-unified-v512.js'),{window,Audio,Blob,Uint8Array,DataView,URL:{createObjectURL:()=>'mudo'},localStorage:{getItem:()=>null,setItem(){}},document:{body:node(),createElement:node,addEventListener:(n,f)=>docs[n]=f}});
 docs.click({isTrusted:true,target:{closest:()=>({textContent:'▷ Ouvir episódio',getAttribute:()=>null})}});assert.deepEqual(log,['play:mudo']);
 for(const x of ['a','b'])await new Promise(r=>window.cvUnifiedRead(x,{container:node(),onComplete:r}));
 assert.equal(made,1);assert.deepEqual(log,['play:mudo','ia','ia']);
});
test('TV: reserva de vídeos válida para todos os canais automáticos',()=>{const seed=JSON.parse(read('data/prime-media-seed.json'));for(const c of channels.filter(c=>c.channelId)){assert.ok(seed[c.id]?.length,c.id);for(const n of seed[c.id]){assert.match(n.id,/^[\w-]{11}$/);assert.equal(n.channel,c.id);}}const v=JSON.parse(read('vercel.json'));assert.ok(v.builds.some(b=>b.src==='prime-media-seed.json'));assert.ok(v.routes.some(r=>r.dest==='/prime-media-seed.json'&&new RegExp(r.src).test('/data/prime-media-seed.json')));assert.equal(read('data/prime-media-seed.json'),read('prime-media-seed.json'));});
test('limite da voz de IA: espera e repete a parte antes de usar a voz do aparelho',async()=>{
 let ai=0,device=0;const node=()=>({isConnected:true,querySelector(k){this.m??=new Map();if(!this.m.has(k))this.m.set(k,node());return this.m.get(k);},append(){},after(){},remove(){}});
 const window={mentor531StopAudioPlayback(){},coach5112Voice:{canSpeak:()=>true,stop(){},speak:async()=>{device++;return 'completed';}},mentor531PlayAudio:async(t,o)=>{if(++ai===1)throw Object.assign(Error('Limite'),{status:429});o.onEnded();}};
 vm.runInNewContext(read('reader-unified-v512.js'),{window,Audio:class{pause(){}},setInterval:f=>setInterval(f,1),clearInterval,localStorage:{getItem:()=>null,setItem(){}},document:{body:node(),createElement:node}});
 await new Promise(r=>window.cvUnifiedRead('a',{container:node(),onComplete:r}));assert.equal(ai,2);assert.equal(device,0);
});
test('feed: tenta a lista de envios quando o feed do canal falha',async()=>{const m=await import('../api/prime-media.js'),old=global.fetch,urls=[],id='UC'+'x'.repeat(22);global.fetch=async u=>{urls.push(String(u));return String(u).includes('playlist_id=UU')?{ok:true,text:async()=>'<feed></feed>'}:{ok:false};};try{const r={setHeader(){},end(v){this.d=JSON.parse(v);}};await m.default({method:'GET',query:{action:'channel',id}},r);assert.equal(r.statusCode,200);assert.equal(urls.length,2);}finally{global.fetch=old;}});
test('TV contínua: fila começa no primeiro vídeo e segue pelos demais',()=>{const window={};vm.runInNewContext(read('prime-tv-v670.js'),{window,document:{},Date});assert.equal(window.cvTVInternals.queueSrc([{id:'a'},{id:'b'},{id:'c'}]),'a?playlist=b,c&autoplay=1&playsinline=1&rel=0');});
