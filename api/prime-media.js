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
async function load(channel){const key=channel.id,old=cache.get(key);if(old&&Date.now()-old.at<TTL)return {...old.data,cached:true};if(pending.has(key))return pending.get(key);const task=(async()=>{try{const url='https://www.youtube.com/feeds/videos.xml?'+new URLSearchParams({channel_id:channel.channelId});const r=await fetch(url,{signal:AbortSignal.timeout(10000),redirect:'error',headers:{Accept:'application/atom+xml, application/xml, text/xml'}});if(!r.ok)throw Error('source_http');const xml=await r.text();if(xml.length>1800000||!/<feed[\s>]/i.test(xml))throw Error('source_format');const data={channel:key,fetchedAt:new Date().toISOString(),items:parseFeed(xml,channel),cached:false};if(cache.size>=100)cache.delete(cache.keys().next().value);cache.set(key,{at:Date.now(),data});return data;}catch(e){if(old)return {...old.data,cached:true,stale:true};throw e;}})();pending.set(key,task);try{return await task;}finally{pending.delete(key);}}
function send(res,status,data){res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control',status===200&&!data.stale?'public, s-maxage=120, stale-while-revalidate=30':'no-store');res.end(JSON.stringify(data));}
export default async function handler(req,res){
 if(req.method!=='GET'){res.setHeader('Allow','GET');return send(res,405,{error:'Use GET'});}
 const q=req.query||{},action=String(q.action||'feed');
 try{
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
