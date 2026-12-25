const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8'),channels=JSON.parse(read('data/prime-media-channels.json'));
test('TV: todos os canais das fileiras existem e nenhum canal automático ficou de fora',()=>{
 const window={};vm.runInNewContext(read('prime-tv-v670.js'),{window,document:{},Date});const t=window.cvTVInternals,ids=t.ROWS.flatMap(r=>[...r[1]]);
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
