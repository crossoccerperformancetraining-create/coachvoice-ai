'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.join(__dirname,'..');
const source=(n)=>fs.readFileSync(path.join(root,n),'utf8');
const response=()=>({headers:{},setHeader(k,v){this.headers[k]=v;},end(s){this.body=s;}});
test('voz Gemini: masculino Orus, feminino Kore e automático Gacrux',async()=>{
 const {default:handler,voiceInternals}=await import(pathToFileURL(path.join(root,'api/mentor-voice.js')).href+'?v=511');
 assert.equal(voiceInternals.selectVoice('male'),'Orus');assert.equal(voiceInternals.selectVoice('female'),'Kore');assert.equal(voiceInternals.selectVoice('auto'),'Gacrux');
 assert.equal(voiceInternals.selectVoice('invalid'),'Gacrux');
 process.env.GEMINI_API_KEY='mock-key';
 const wav=Buffer.alloc(100);wav.write('RIFF');wav.write('WAVE',8);
 const oldFetch=global.fetch;let lastBody,lastHeaders;
 global.fetch=async(_url,opts)=>{lastBody=JSON.parse(opts.body);lastHeaders=opts.headers;return{ok:true,status:200,json:async()=>({steps:[{type:'model_output',content:[{type:'audio',mime_type:'audio/wav',data:wav.toString('base64')}]}]})};};
 try{for(const [pref,expected] of [['male','Orus'],['female','Kore'],['auto','Gacrux']]){
   const res=response();await handler({method:'POST',body:{text:'Bom dia',voice:pref,language:'pt-BR'}},res);assert.equal(res.statusCode,200);assert.equal(res.headers['X-CoachVoice-Voice'],expected);assert.equal(lastBody.generation_config.speech_config[0].voice,expected);
   assert.equal(lastHeaders['x-goog-api-key'],'mock-key');
 }const r=response();await handler({method:'POST',body:{text:'x'.repeat(4000)}},r);assert.equal(r.statusCode,400);
 }finally{global.fetch=oldFetch;delete process.env.GEMINI_API_KEY;}
});
test('mercado valida consulta e não atribui registro oficial',async()=>{
 const {default:handler,marketInternal}=await import(pathToFileURL(path.join(root,'api/market.js')).href+'?v=511');
 const rss='<rss><channel><item><title>Comercial anuncia jogador &amp; comissão</title><link>https://news.google.com/rss/articles/id1</link><pubDate>Tue, 03 Nov 2026 09:00:00 GMT</pubDate><source>Jornal Local</source></item><item><title>Site estranho</title><link>https://example.net/x</link></item></channel></rss>';
 assert.equal(marketInternal.parseRSS(rss).length,1);
 const old=global.fetch;let url;
 global.fetch=async(u)=>{url=String(u);return{ok:true,text:async()=>rss};};
 try{let r=response();await handler({method:'GET',query:{competition:'a4',club:'Comercial'}},r);const data=JSON.parse(r.body);assert.equal(r.statusCode,200);assert.equal(data.articles.length,1);assert.equal(data.articles[0].status,'noticia-nao-verificada');assert.match(url,/news\.google\.com\/rss\/search/);assert.match(decodeURIComponent(url),/Comercial/);
 r=response();await handler({method:'GET',query:{competition:'abc'}},r);assert.equal(r.statusCode,400);
 r=response();await handler({method:'GET',query:{competition:'estadual',state:'zz'}},r);assert.equal(r.statusCode,400);
 }finally{global.fetch=old;}
});
test('estúdio v5.10 está preservado e nova central v5.11 está conectada',()=>{
 const html=source('index.html'),scripts=source('market-v511.js');
 assert.ok(html.includes('study-library-private-v510.js'));assert.ok(html.includes('competitions-v58.js'));
 assert.ok(html.includes('market-v511.js'));assert.ok(html.includes('voice-test-v511.js'));
 assert.ok(scripts.includes('coach54OpenSession'));assert.ok(scripts.includes('renderFavorites'));assert.ok(scripts.includes('boletim'));
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,new Set(ids).size);
 assert.ok(!html.includes('Study_Coach_Biblioteca_Privada_Importar.json'));
 assert.match(source('sw.js'),/coachvoice-v(?:5\.(?:11\.[1-7]|13\.0|14\.[01]|15\.0|16\.0|17\.[01])|6\.[123456]\.\d+)-/);
 const v=JSON.parse(source('vercel.json'));assert.ok(v.routes.some(r=>r.dest?.endsWith('cv6route=market')&&r.dest.includes('prime6-football.mjs')));
});
test('cache de voz depende do perfil e o cancelamento interrompe o áudio',async()=>{
 const src=source('mentor-audio-v531.js');let calls=[],paused=0,playCount=0;let gender='male';
 const player={src:'',currentTime:0,onended:null,onplay:null,onerror:null,pause(){paused++;},play(){playCount++;this.onplay?.();return Promise.resolve();}};
 const cacheBox={hidden:true,classList:{remove(){}}};const ctx={AbortController,Map,JSON,Number,String,Math,Error,setTimeout,clearTimeout,console,window:null,document:{getElementById:()=>null},URL:{createObjectURL:()=>`blob:${calls.length}`,revokeObjectURL(){}},localStorage:{getItem:k=>k==='coachvoice-voice'?gender:null},fetch:async(_,opts)=>{calls.push(JSON.parse(opts.body));return{ok:true,blob:async()=>({type:'audio/wav',size:110})};}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(src,ctx);
 await ctx.mentor531PlayAudio('Olá',{player,box:cacheBox});assert.equal(calls[0].voice,'male');
 await ctx.mentor531PlayAudio('Olá',{player,box:cacheBox});assert.equal(calls.length,1,'cache reutilizado');
 gender='female';await ctx.mentor531PlayAudio('Olá',{player,box:cacheBox});assert.equal(calls[1].voice,'female');
 ctx.mentor531StopAudioPlayback();assert.equal(player.onended,null);assert.ok(paused>=3);assert.equal(playCount,3);
});
