/* RC3: fixed allowlisted public channel feeds; no video download or transcription. */
import channels from '../prime-media-channels.json' with { type: 'json' };
const TTL=900000,cache=new Map(),pending=new Map();
const tag=(s,k)=>s.match(new RegExp('<'+k+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+k+'>','i'))?.[1]||'';
const clean=s=>String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&apos;|&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();
export function parseFeed(xml,channel,now=Date.now()){
 const map=new Map();for(const m of String(xml).matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi)){
  const b=m[1],id=clean(tag(b,'yt:videoId')),owner=clean(tag(b,'yt:channelId')),title=clean(tag(b,'title')).slice(0,300),date=Date.parse(clean(tag(b,'published')));
  if(!/^[\w-]{11}$/.test(id)||owner!==channel.channelId||!title||!Number.isFinite(date)||date>now+60000)continue;
  map.set(id,{id,title,channel:channel.id,publisher:channel.name||clean(tag(tag(b,'author'),'name'))||'YouTube',category:channel.category,language:channel.language,publishedAt:new Date(date).toISOString(),url:'https://www.youtube.com/watch?v='+id,imageUrl:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',description:clean(tag(b,'media:description')).slice(0,700)});
 }return [...map.values()].sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,15);
}
async function load(channel){const key=channel.id,old=cache.get(key);if(old&&Date.now()-old.at<TTL)return {...old.data,cached:true};if(pending.has(key))return pending.get(key);const task=(async()=>{try{const ask=q=>fetch('https://www.youtube.com/feeds/videos.xml?'+new URLSearchParams(q),{signal:AbortSignal.timeout(6000),redirect:'error',headers:{Accept:'application/atom+xml, application/xml, text/xml'}});let r=await ask({channel_id:channel.channelId}).catch(()=>null);if(!r?.ok)r=await ask({playlist_id:'UU'+channel.channelId.slice(2)});if(!r.ok)throw Error('source_http');const xml=await r.text();if(xml.length>1800000||!/<feed[\s>]/i.test(xml))throw Error('source_format');const data={channel:key,fetchedAt:new Date().toISOString(),items:parseFeed(xml,channel),cached:false};if(cache.size>=100)cache.delete(cache.keys().next().value);cache.set(key,{at:Date.now(),data});return data;}catch(e){if(old)return {...old.data,cached:true,stale:true};throw e;}})();pending.set(key,task);try{return await task;}finally{pending.delete(key);}}
// Ao vivo e agendados: API oficial do YouTube (videos.list, 1 unidade da cota gratuita a cada 50 vídeos).
const LIVE_TTL=240000;let liveCache=null,livePending=null;
const OTHER=/basquete|v[ôo]lei|\bnba\b|\bnfl\b|\bnbb\b|\bufc\b|f[óo]rmula 1|\bf1\b|t[êe]nis|corrida|handebol|\bgames?\b|e-?sports|xadrez|surfe?|skate|boxe|\bmma\b/i;
export function parseLive(rows,byId,now=Date.now()){
 const live=[],upcoming=[];for(const v of rows||[]){const base=byId.get(v?.id),state=v?.snippet?.liveBroadcastContent,d=v?.liveStreamingDetails||{};if(!base||OTHER.test(base.title)||!['live','upcoming'].includes(state)||d.actualEndTime)continue;
  const t=Date.parse(state==='live'?d.actualStartTime||d.scheduledStartTime:d.scheduledStartTime);if(!Number.isFinite(t)||state==='upcoming'&&(t<now-1800000||t>now+8*86400000))continue;
  const region=v.contentDetails?.regionRestriction||{},title=clean(v.snippet.title||base.title).slice(0,300);
  const n={id:v.id,title,channel:base.channel,publisher:base.publisher,startsAt:new Date(t).toISOString(),game:/\s(?:x|vs\.?)\s/i.test(title),viewers:Number(d.concurrentViewers)||0,blocked:v.status?.embeddable===false||Boolean(region.blocked?.includes('BR'))||Array.isArray(region.allowed)&&!region.allowed.includes('BR')};
  (state==='live'?live:upcoming).push(n);}
 live.sort((a,b)=>b.game-a.game||b.viewers-a.viewers);upcoming.sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt));return {live:live.slice(0,20),upcoming:upcoming.slice(0,30)};
}
export async function liveNow({env=process.env,now=Date.now()}={}){
 const key=String(env.YOUTUBE_API_KEY||'').trim();if(!key)return {configured:false,live:[],upcoming:[],checkedAt:new Date(now).toISOString()};
 if(liveCache&&now-liveCache.at<LIVE_TTL)return liveCache.data;if(livePending)return livePending;
 livePending=(async()=>{const feeds=await Promise.all(channels.filter(c=>c.channelId).map(c=>load(c).catch(()=>({items:[]})))),byId=new Map(feeds.flatMap(f=>f.items).filter(n=>now-Date.parse(n.publishedAt)<21*86400000||/ao vivo|24 ?h/i.test(n.title)).map(n=>[n.id,n])),ids=[...byId.keys()];if(!ids.length)throw Error('feeds');
  const pages=await Promise.all(Array.from({length:Math.ceil(ids.length/50)},(_,i)=>fetch('https://www.googleapis.com/youtube/v3/videos?'+new URLSearchParams({part:'snippet,liveStreamingDetails,status,contentDetails',id:ids.slice(i*50,i*50+50).join(','),maxResults:'50',key}),{signal:AbortSignal.timeout(9000),redirect:'error'}).then(r=>{if(!r.ok)throw Error('youtube_'+r.status);return r.json();})));
  const data={configured:true,...parseLive(pages.flatMap(p=>p.items||[]),byId,now),checkedAt:new Date(now).toISOString()};liveCache={at:now,data};return data;})();
 try{return await livePending;}finally{livePending=null;}
}
// V6.5: source metadata only, no downloading, transcription or arbitrary URL fetch.
const researchCache=new Map();
const cap=(v,n=700)=>clean(v).slice(0,n);
const https=v=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}};
export function parseResearchNews(xml){return [...String(xml).matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].slice(0,8).map((m,i)=>{const b=m[1];return {id:'news-'+i,kind:'news',title:cap(tag(b,'title'),300),publisher:cap(tag(b,'source'),120)||'Google News',url:https(clean(tag(b,'link'))),publishedAt:cap(tag(b,'pubDate'),100),description:''};}).filter(x=>x.title&&x.url);}
export async function researchSources(topic,{fetcher=fetch,env=process.env}={}){
 const query=topic.trim().slice(0,160),key=query.toLowerCase(),old=researchCache.get(key);
 if(old&&Date.now()-old.at<TTL)return old.data;
 const get=async(url,json=true)=>{const r=await fetcher(url,{signal:AbortSignal.timeout(8500),redirect:'error'});if(!r.ok)throw Error('source');return json?r.json():r.text();};
 const providers=[
 ['youtube',env.YOUTUBE_API_KEY?async()=>{const d=await get('https://www.googleapis.com/youtube/v3/search?'+new URLSearchParams({part:'snippet',type:'video',videoEmbeddable:'true',maxResults:'8',q:query,key:env.YOUTUBE_API_KEY}));return (d.items||[]).filter(x=>/^[\w-]{11}$/.test(x.id?.videoId||'')).map(x=>({id:'yt-'+x.id.videoId,kind:'video',videoId:x.id.videoId,title:cap(x.snippet?.title,300),publisher:cap(x.snippet?.channelTitle,120),description:cap(x.snippet?.description),publishedAt:cap(x.snippet?.publishedAt,100),url:'https://www.youtube.com/watch?v='+x.id.videoId,imageUrl:'https://i.ytimg.com/vi/'+x.id.videoId+'/hqdefault.jpg'}));}:null],
 ['books',async()=>{const params=new URLSearchParams({q:query,maxResults:'8',printType:'books'});if(env.GOOGLE_BOOKS_API_KEY)params.set('key',env.GOOGLE_BOOKS_API_KEY);const d=await get('https://www.googleapis.com/books/v1/volumes?'+params);return (d.items||[]).filter(x=>/^[\w-]+$/.test(x.id||'')).map(x=>{const v=x.volumeInfo||{};return {id:'book-'+x.id,kind:'book',title:cap(v.title,300),publisher:cap((v.authors||[]).join(', ')||v.publisher,160),description:cap(v.description),publishedAt:cap(v.publishedDate,100),url:'https://books.google.com/books?id='+x.id,imageUrl:https(String(v.imageLinks?.thumbnail||'').replace(/^http:/,'https:'))};});}],
 ['news',async()=>parseResearchNews(await get('https://news.google.com/rss/search?'+new URLSearchParams({q:query,hl:'pt-BR',gl:'BR',ceid:'BR:pt-419'}),false))]
 ];
 const batches=await Promise.all(providers.map(async([name,fn])=>{if(!fn)return{name,status:'not_configured',items:[]};try{const items=(await fn()).filter(x=>x.title&&x.url).slice(0,8);return{name,status:items.length?'ok':'empty',items};}catch{return{name,status:'unavailable',items:[]};}}));
 const data={query,checkedAt:new Date().toISOString(),providers:batches.map(({name,status})=>({name,status})),items:batches.flatMap(x=>x.items)};
 if(researchCache.size>=60)researchCache.delete(researchCache.keys().next().value);researchCache.set(key,{at:Date.now(),data});return data;
}
function send(res,status,data){res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control',status===200&&!data.stale?'public, s-maxage=120, stale-while-revalidate=30':'no-store');res.end(JSON.stringify(data));}
export default async function handler(req,res){
 if(req.method!=='GET'){res.setHeader('Allow','GET');return send(res,405,{error:'Use GET'});}
 const q=req.query||{},action=String(q.action||'feed');
 try{
  if(action==='live')return send(res,200,await liveNow());
  if(action==='research'){const topic=String(q.topic||'').trim();if(topic.length<2||topic.length>160)return send(res,400,{error:'Informe um tema entre 2 e 160 caracteres.'});return send(res,200,await researchSources(topic));}
  if(action==='video'){
   const id=String(q.id||'');if(!/^[\w-]{11}$/.test(id))return send(res,400,{error:'Vídeo inválido.'});
   const url='https://www.youtube.com/watch?v='+id;const r=await fetch('https://www.youtube.com/oembed?'+new URLSearchParams({url,format:'json'}),{signal:AbortSignal.timeout(8000),redirect:'error'});if(!r.ok)throw Error('metadata');
   const d=await r.json();return send(res,200,{id,title:String(d.title||'').slice(0,300),publisher:String(d.author_name||'YouTube').slice(0,120),url,imageUrl:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',description:''});
  }
  if(action==='resolve'){
   const handle=String(q.handle||'');if(!/^@[\w.-]{2,50}$/.test(handle))return send(res,400,{error:'Identificador inválido.'});
   const key=process.env.YOUTUBE_API_KEY;if(!key)return send(res,400,{error:'Para @canal, configure YOUTUBE_API_KEY ou use o endereço /channel/UC… do canal.',code:'not_configured'});
   const r=await fetch('https://www.googleapis.com/youtube/v3/channels?'+new URLSearchParams({part:'id,snippet',forHandle:handle,key}),{signal:AbortSignal.timeout(8000),redirect:'error'});if(!r.ok)throw Error('channel');
   const c=(await r.json()).items?.[0];if(!/^UC[\w-]{22}$/.test(c?.id||''))return send(res,404,{error:'Canal não encontrado.'});return send(res,200,{id:c.id,name:String(c.snippet?.title||handle).slice(0,120)});
  }
  if(action==='channel'){
   const id=String(q.id||'');if(!/^UC[\w-]{22}$/.test(id))return send(res,400,{error:'Use o ID oficial do canal UC…'});
   return send(res,200,await load({id:'custom:'+id,channelId:id,name:'',category:'Coleção',language:''}));
  }
  const channel=channels.find(x=>x.id===String(q.channel||'')&&x.channelId);
  if(!channel)return send(res,400,{error:'Canal não cadastrado para consulta automática.'});
  return send(res,200,await load(channel));
 }catch{return send(res,502,{error:'Fonte indisponível. Abra o canal original ou consulte os itens salvos.'});}
}
