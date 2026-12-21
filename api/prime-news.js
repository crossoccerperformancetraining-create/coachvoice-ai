/* PRIME RC2 — fixed-source RSS reader, with bounded public article metadata and scoreboard. Never generates facts. */
const TOPICS={"ecus": "\"ECUS\" OR \"Esporte Clube União Suzano\"", "a4": "\"Paulista A4\" OR \"Série A4\"", "grupo2": "\"Colorado Caieiras\" OR \"Desportivo Brasil\" OR \"Independente de Limeira\" OR \"Jabaquara\" OR \"Jacareí\" OR \"São Caetano\" OR \"União Suzano\"", "a3": "\"Paulista A3\"", "a2": "\"Paulista A2\"", "a1": "Paulistão OR \"Paulista A1\"", "bezinha": "\"Paulista Segunda Divisão\" OR \"Bezinha\"", "alagoas": "\"Campeonato Alagoano\" OR CSA OR CRB OR ASA", "nordeste": "\"Copa do Nordeste\" OR \"futebol nordestino\"", "estaduais": "\"campeonatos estaduais\" futebol", "seriea": "\"Brasileirão Série A\" OR \"Campeonato Brasileiro Série A\"", "serieb": "\"Brasileirão Série B\" OR \"Campeonato Brasileiro Série B\"", "seriec": "\"Brasileirão Série C\"", "seried": "\"Brasileirão Série D\"", "copabrasil": "\"Copa do Brasil\"", "liberta": "Libertadores", "sula": "\"Copa Sul-Americana\"", "selecao": "\"Seleção Brasileira\" OR \"Copa do Mundo\"", "europa": "\"Champions League\" OR \"Premier League\" OR \"La Liga\" OR Bundesliga OR \"Serie A italiana\"", "america": "\"futebol sul-americano\" OR \"Campeonato Argentino\"", "mundo": "\"futebol internacional\"", "mercado": "contratação OR reforços OR transferência OR renovação OR dispensa", "tecnicos": "\"novo treinador\" OR \"novo técnico\" OR \"treinador contratado\" OR \"demissão do técnico\"", "staff": "\"comissão técnica\" OR \"auxiliar técnico\" OR \"preparador físico\"", "pretemporada": "pré-temporada OR amistoso OR reapresentação", "base": "\"categorias de base\" OR \"sub-20\" OR \"Copinha\"", "feminino": "\"futebol feminino\"", "tatica": "\"análise tática\" OR \"modelo de jogo\" OR \"análise de desempenho\"", "treino": "\"treinamento de futebol\" OR \"metodologia de treinamento\"", "performance": "\"performance esportiva\" OR \"ciência do esporte\" OR \"fisiologia do futebol\"", "saude": "\"lesão muscular\" OR \"recuperação de atletas\" OR \"medicina esportiva\"", "scout": "scouting OR \"dados no futebol\" OR \"análise de mercado\"", "gestao": "\"gestão de futebol\" OR \"licença de treinador\" OR \"curso de treinadores\"", "arbitragem": "VAR OR arbitragem OR \"regras do futebol\"", "infra": "estádio OR \"centro de treinamento\"", "negocios": "SAF OR \"finanças do futebol\" OR \"patrocínio no futebol\"", "entrevistas": "\"coletiva de imprensa\" OR \"entrevista do treinador\"", "brasil": "\"futebol brasileiro\" OR Brasileirão"};
const PRESS=['ge.globo.com','futebolpaulista.com.br','futebolinterior.com.br','tudosobrepaulista.com.br','lance.com.br','uol.com.br','gazetaesportiva.com','cbf.com.br','espn.com.br','trivela.com.br','futebolalagoano.com.br','theguardian.com','learning.coachesvoice.com','es.coachesvoice.com'];
const SOCIAL=['instagram.com','x.com','twitter.com','threads.net','threads.com','youtube.com'];
const TTL=60000, cache=new Map(),pending=new Map();
const clean=s=>String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();
const norm=s=>clean(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const safe=v=>{try{let u=new URL(clean(v));return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}};
const host=v=>{try{return new URL(v).hostname;}catch{return '';}};
const domain=(v,ds)=>ds.some(d=>host(v)===d||host(v).endsWith('.'+d));
const tag=(s,k)=>s.match(new RegExp('<'+k+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+k+'>','i'))?.[1]||'';
const attr=(s,k)=>s.match(new RegExp('(?:^|\\s)'+k+'\\s*=\\s*["\']([^"\']+)["\']','i'))?.[1]||'';
const junk=s=>/grupo[s]? (de|do|no) (whatsapp|telegram)|link (do|de) grupo|palpite[s]?|apostas esportivas|cassino|futemax|assistir online gratis/.test(norm(s));
function image(block){for(const m of block.matchAll(/<(media:thumbnail|media:content|enclosure)\b([^>]+)>/gi)){const a=m[2],type=attr(a,'type'),medium=attr(a,'medium'),url=safe(attr(a,'url'));if(url&&(m[1].toLowerCase()==='media:thumbnail'||medium==='image'||/^image\//i.test(type)))return url;}return '';}
function textWords(v){return norm(v).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(x=>x.length>2);}
export function titleSimilarity(a,b){const A=new Set(textWords(a)),B=new Set(textWords(b));if(!A.size||!B.size)return 0;return [...A].filter(x=>B.has(x)).length/Math.max(A.size,B.size);}
function usefulDescription(raw,title,publisher){
 const d=clean(raw).slice(0,550);
 if(d.length<70||textWords(d).length<11||titleSimilarity(d,title)>.75||/^<ol|^<ul|<a\b/i.test(String(raw).trim())||norm(d)===norm(title+' '+publisher))return '';
 return d;
}
function mediaVideo(block){for(const m of block.matchAll(/<(media:content|enclosure)\b([^>]+)>/gi)){const a=m[2],url=safe(attr(a,'url'));if(url&&(/^video\//i.test(attr(a,'type'))||attr(a,'medium')==='video'))return url;}return '';}
export function parseRSS(xml,source='Google Notícias',topic='brasil',now=Date.now()){
 const items=[];for(const m of String(xml).matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)){let b=m[1],title=clean(tag(b,'title')).slice(0,300),url=safe(tag(b,'link')),published=Date.parse(clean(tag(b,'pubDate'))),publisher=clean(tag(b,'source'))||source,publisherUrl=safe(attr(b.match(/<source\b[^>]*>/i)?.[0]||'','url'))||(source==='ge'?'https://ge.globo.com/':source==='The Guardian'?'https://www.theguardian.com/football':'');if(!title||!url||junk(title)||!Number.isFinite(published)||published>now+60000||now-published>7*86400000)continue;
 let desc=usefulDescription(tag(b,'description'),title,publisher);if(source==='Google Notícias'&&/<a\b|<ol\b|<ul\b/i.test(tag(b,'description')))desc='';if(source==='ge'&&!/futebol|brasileir|copa|paulist|libertadores|campeonato|serie [abcd]|gol|clube|elenco|treinador|atacante|goleiro|flamengo|palmeiras|corinthians|vasco|botafogo|fluminense|santos|sao paulo|gremio|cruzeiro|atletico|futebol/i.test(norm(title+' '+desc+' '+url)))continue;
 if(publisher!=='ge'&&title.endsWith(' - '+publisher))title=title.slice(0,-publisher.length-3);
 items.push({title,url,publisher,publisherUrl,publishedAt:new Date(published).toISOString(),imageUrl:image(b)||(source==='ge'?safe(attr(tag(b,'description').match(/<img\b[^>]*>/i)?.[0]||'','src')):''),excerpt:desc,videoUrl:mediaVideo(b),topics:[topic],kind:domain(publisherUrl,['futebolpaulista.com.br','cbf.com.br'])?'Fonte oficial · conferir conteúdo':domain(publisherUrl,SOCIAL)?'Rede indexada · não verificada':'Publicação jornalística · conferir fonte'});}
 return items;
}
export function merge(items){const seen=new Map();for(const n of items){const key=n.escanteio?'escanteio:'+n.url:norm(n.title).replace(/[^a-z0-9]/g,'');if(!key)continue;let old=seen.get(key);if(old){const best=n.imageUrl&&!old.imageUrl?n:old,other=best===n?old:n;seen.set(key,{...best,excerpt:best.excerpt||other.excerpt||'',contextPublisher:best.excerpt?(best.contextPublisher||best.publisher):(other.contextPublisher||other.publisher),contextSource:best.excerpt?(best.contextSource||best.url):(other.contextSource||other.url),imageUrl:best.imageUrl||other.imageUrl||'',videoUrl:best.videoUrl||other.videoUrl||'',topics:[...new Set([...old.topics,...n.topics])],relatedSources:[...new Map([...(old.relatedSources||[]),{url:old.url,publisher:old.publisher},{url:n.url,publisher:n.publisher},...(n.relatedSources||[])].filter(x=>safe(x.url)).map(x=>[x.url,x])).values()].slice(0,8)});}else seen.set(key,n);}return [...seen.values()].sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,100);}
async function fetchRSS(url){const r=await fetch(url,{signal:AbortSignal.timeout(10000),headers:{Accept:'application/rss+xml, application/xml, text/xml'}});if(!r.ok)throw Error('source_http');const body=await r.text();if(body.length>2500000)throw Error('source_size');return body;}
/* Escanteio SP: official handle resolution or administrator-confirmed channel ID.
   Public metadata only, no audio, video or transcript downloads. */
const ESC_TOPICS=new Set(['ecus','a4','grupo2','a3','a2','bezinha','mercado','tecnicos','pretemporada','entrevistas']);
const ESC_CHANNEL='https://www.youtube.com/@escanteiosp';
let escCache=null,escPending=null,resolvedId=null;
export function parseEscanteioFeed(xml,channelId,now=Date.now()){
 const items=[];if(!/^UC[\w-]{22}$/.test(channelId))return items;
 for(const m of String(xml).matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi)){
  const b=m[1],id=clean(tag(b,'yt:videoId')),owner=clean(tag(b,'yt:channelId')),title=clean(tag(b,'title')).slice(0,300),published=Date.parse(clean(tag(b,'published')));
  if(!/^[\w-]{11}$/.test(id)||owner!==channelId||!title||junk(title)||!Number.isFinite(published)||published>now+60000||now-published>7*86400000)continue;
  const desc=clean(tag(b,'media:description')).split(/(?:Seja membro|Palpite na|Palpite no|Jogue com responsabilidade|18\+)/i)[0].trim().slice(0,220);
  const text=norm(title+' '+desc),topics=['a4','a3','a2'].filter(t=>new RegExp('\\b'+t+'\\b').test(text));
  if(/\becus\b|esporte clube uniao suzano/.test(text))topics.push('ecus');
  if(/contrat|reforc|transfer|mercado|renova|dispens/.test(text))topics.push('mercado');
  if(/treinador|tecnico|comissao/.test(text))topics.push('tecnicos');
  if(/pre.temporada|preparacao|amistoso|reapresentacao/.test(text))topics.push('pretemporada');
  if(/entrevista|coletiva/.test(text))topics.push('entrevistas');
  items.push({title,url:'https://www.youtube.com/watch?v='+id,publisher:'Escanteio SP',publisherUrl:ESC_CHANNEL,publishedAt:new Date(published).toISOString(),imageUrl:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',videoUrl:'https://www.youtube.com/watch?v='+id,excerpt:desc?'Descrição pública do vídeo (não é transcrição): '+desc:'Somente título do vídeo disponível; conteúdo não assistido.',topics:topics.length?topics:['futebol paulista'],kind:'Vídeo / debate — informação a conferir na fonte; não é notícia confirmada',escanteio:true});
 }
 return [...new Map(items.map(n=>[n.url,n])).values()].sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,15);
}
async function escanteio(){
 const configured=String(process.env.ESCANTEIO_SP_CHANNEL_ID||'').trim(),apiKey=String(process.env.YOUTUBE_API_KEY||'').trim();
 if(!/^UC[\w-]{22}$/.test(configured)&&!apiKey)return {status:'not_configured',items:[]};
 if(escCache&&Date.now()-escCache.at<300000)return escCache.data;if(escPending)return escPending;
 escPending=(async()=>{try{
  let id=/^UC[\w-]{22}$/.test(configured)?configured:resolvedId;
  if(!id){const url='https://www.googleapis.com/youtube/v3/channels?'+new URLSearchParams({part:'id',forHandle:'@escanteiosp',key:apiKey});const r=await fetch(url,{signal:AbortSignal.timeout(6000),redirect:'error'});if(!r.ok)throw Error('channel_resolution');const d=await r.json();id=d.items?.length===1?d.items[0].id:'';if(!/^UC[\w-]{22}$/.test(id))throw Error('channel_resolution');resolvedId=id;}
  const xml=await fetchRSS('https://www.youtube.com/feeds/videos.xml?'+new URLSearchParams({channel_id:id}));if(!/<feed[\s>]/i.test(xml)||clean(tag(xml,'yt:channelId'))!==id)throw Error('invalid_feed');
  const data={status:'ok',items:parseEscanteioFeed(xml,id)};escCache={at:Date.now(),data};return data;
 }catch{const data={status:'unavailable',items:escCache?.data?.items||[]};escCache={at:Date.now(),data};return data;}})();try{return await escPending;}finally{escPending=null;}
}

async function load(topic,source){const key=topic+'|'+source,old=cache.get(key);if(old&&Date.now()-old.at<TTL)return {...old.data,cached:true};if(pending.has(key))return pending.get(key);const task=(async()=>{let q='('+TOPICS[topic]+') futebol when:7d';const ds=source==='press'?PRESS:source==='social'?SOCIAL:[];if(ds.length)q+=' ('+ds.map(d=>'site:'+d).join(' OR ')+')';const url='https://news.google.com/rss/search?'+new URLSearchParams({q,hl:'pt-BR',gl:'BR',ceid:'BR:pt-419'});const calls=[fetchRSS(url).then(xml=>parseRSS(xml,'Google Notícias',topic).filter(n=>!ds.length||domain(n.publisherUrl,ds)||domain(n.url,ds)))];if(['brasil','seriea'].includes(topic)&&source!=='social')calls.push(fetchRSS('https://pox.globo.com/rss/ge/').then(xml=>parseRSS(xml,'ge',topic).filter(n=>topic==='brasil'||/brasileir|série a|serie a/i.test(n.title+' '+n.excerpt))));if(['mundo','europa'].includes(topic)&&source!=='social')calls.push(fetchRSS('https://feeds.theguardian.com/theguardian/football').then(xml=>parseRSS(xml,'The Guardian',topic)));const escPromise=source!=='press'&&ESC_TOPICS.has(topic)?escanteio():Promise.resolve(null);const results=await Promise.allSettled(calls),esc=await escPromise,ok=results.filter(x=>x.status==='fulfilled');if(!ok.length&&!esc?.items.length){if(old)return {...old.data,stale:true,cached:true};throw Error('sources_unavailable');}const data={topic,source,fetchedAt:new Date().toISOString(),items:merge([...ok.flatMap(x=>x.value),...(esc?.items||[]).filter(x=>x.topics.includes(topic)||topic==='a4')]),escanteioStatus:esc?.status||null,partial:ok.length!==results.length,cached:false};if(cache.size>150)cache.delete(cache.keys().next().value);cache.set(key,{at:Date.now(),data});return data;})();pending.set(key,task);try{return await task;}finally{pending.delete(key);}}
const SCORE_LEAGUES=Object.freeze({'eng.1':'Premier League','bra.1':'Brasileirão Série A','bra.2':'Brasileirão Série B','esp.1':'La Liga','ita.1':'Serie A italiana','ger.1':'Bundesliga','fra.1':'Ligue 1','uefa.champions':'Champions League','conmebol.libertadores':'Libertadores'});
const scoresCache=new Map(),scorePending=new Map(),articleCache=new Map(),articlePending=new Map();
const dayBR=now=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
const clip=(v,n=180)=>clean(v).slice(0,n);
export function parseScores(data,league,now=Date.now(),requestedDate=dayBR(now)){
 if(!Object.hasOwn(SCORE_LEAGUES,league)||!Array.isArray(data?.events))throw Error('score_format');
 const matches=[];for(const event of data.events.slice(0,80)){
  const c=event.competitions?.[0],teams=c?.competitors||[],home=teams.find(t=>t.homeAway==='home'),away=teams.find(t=>t.homeAway==='away'),status=c?.status||event.status||{},type=status.type||{};
  if(!home||!away||!/^\d+$/.test(String(event.id||''))||!Number.isFinite(Date.parse(event.date)))continue;
  const hn=clip(home.team?.displayName||home.team?.shortDisplayName||home.team?.name,100),an=clip(away.team?.displayName||away.team?.shortDisplayName||away.team?.name,100);if(!hn||!an)continue;
  const state=['pre','in','post'].includes(type.state)?type.state:'unknown',number=t=>/^\d{1,2}$/.test(String(t?.score??''))?Number(t.score):null;
  const display=state==='pre'?null:number(home),other=state==='pre'?null:number(away);
  matches.push({id:String(event.id),date:event.date,home:hn,away:an,homeScore:display,awayScore:other,state,detail:clip(type.shortDetail||type.detail||type.description,70),clock:clip(status.displayClock,20),broadcasts:[...new Set([...(c.broadcasts||[]).flatMap(b=>b.names||[]),...(c.geoBroadcasts||[]).map(b=>b.media?.shortName)].filter(Boolean).map(x=>clip(x,80)))],url:'https://www.espn.com.br/futebol/partida/_/jogoId/'+event.id});
 }
 return {league,label:SCORE_LEAGUES[league],source:'ESPN · placar público',date:requestedDate,checkedAt:new Date(now).toISOString(),matches};
}
async function scores(league,date=dayBR(Date.now())){
 const key=league+'|'+date,old=scoresCache.get(key);if(old&&Date.now()-old.at<60000)return old.data;if(scorePending.has(key))return scorePending.get(key);
 const task=(async()=>{try{
 const url='https://site.api.espn.com/apis/site/v2/sports/soccer/'+league+'/scoreboard?'+new URLSearchParams({dates:date.replace(/-/g,''),limit:'100'});
 const r=await fetch(url,{signal:AbortSignal.timeout(8000),redirect:'error',headers:{Accept:'application/json'}});if(!r.ok)throw Error('score_http');const d=parseScores(await r.json(),league,Date.now(),date);
 scoresCache.set(key,{data:d,at:Date.now()});if(scoresCache.size>30)scoresCache.delete(scoresCache.keys().next().value);return d;
 }catch(e){if(old)return {...old.data,stale:true};throw e;}})();scorePending.set(key,task);try{return await task;}finally{scorePending.delete(key);}
}
const ARTICLE_HOSTS=new Set(PRESS.flatMap(h=>[h,'www.'+h]));
export function publicArticleURL(value){
 try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port||!ARTICLE_HOSTS.has(u.hostname)||u.pathname==='/'||u.pathname.length>650||/\.(?:xml|json|zip|pdf|jpg|png|js|css|mp4|svg)$/i.test(u.pathname))return '';u.search='';u.hash='';return u.href;}catch{return '';}
}
function metadata(html,name){for(const m of String(html).matchAll(/<meta\b([^>]+)>/gi)){const a=m[1];if((attr(a,'property')||attr(a,'name')).toLowerCase()===name)return clean(attr(a,'content'));}return '';}
export function articleMetadata(html,title,publisher){
 const actual=metadata(html,'og:title')||clean(tag(html,'title'));
 if(!actual||titleSimilarity(actual,title)<.55)return {};
 const desc=metadata(html,'og:description')||metadata(html,'description')||metadata(html,'twitter:description');
 const excerpt=usefulDescription(desc,title,publisher),imageUrl=safe(metadata(html,'og:image')),videoUrl=safe(metadata(html,'og:video:secure_url')||metadata(html,'og:video'));
 return {excerpt,imageUrl,videoUrl};
}
async function limitedText(r,max=950000){
 const len=Number(r.headers?.get?.('content-length'));if(Number.isFinite(len)&&len>max)throw Error('size');
 if(!r.body?.getReader){const t=await r.text();if(t.length>max)throw Error('size');return t;}
 const reader=r.body.getReader(),decoder=new TextDecoder();let bytes=0,out='';try{while(true){const {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>max)throw Error('size');out+=decoder.decode(value,{stream:true});if(out.includes('</head>'))break;}out+=decoder.decode();return out;}finally{try{await reader.cancel();}catch{}}
}
async function articleContext(url,title,publisher){
 let allowed=publicArticleURL(url);
 // A Google News RSS link is an opaque identifier; only follow a direct, allowlisted publisher redirect.
 if(!allowed){try{const u=new URL(url);if(u.protocol==='https:'&&u.hostname==='news.google.com'&&!u.username&&!u.password&&!u.port&&/^\/rss\/articles\/[\w-]{8,1500}$/.test(u.pathname)){const r=await fetch(u.origin+u.pathname,{redirect:'manual',signal:AbortSignal.timeout(4500)});if(r.status>=300&&r.status<400)allowed=publicArticleURL(r.headers?.get?.('location'));}}catch{}}
 if(!allowed)return {status:'headline_only',excerpt:'',imageUrl:'',videoUrl:''};
 const key=allowed+'|'+norm(title),old=articleCache.get(key);if(old&&Date.now()-old.at<3600000)return old.data;if(articlePending.has(key))return articlePending.get(key);
 const task=(async()=>{let d;try{const r=await fetch(allowed,{redirect:'error',signal:AbortSignal.timeout(7000),headers:{Accept:'text/html,application/xhtml+xml'}});if(!r.ok||!String(r.headers?.get?.('content-type')||'text/html').includes('text/html'))throw Error('article_http');
 const m=articleMetadata(await limitedText(r),title,publisher);d={status:m.excerpt?'source_description':'headline_only',excerpt:m.excerpt||'',imageUrl:m.imageUrl||'',videoUrl:m.videoUrl||'',contextSource:allowed,contextPublisher:publisher};
 }catch{d={status:'unavailable',excerpt:'',imageUrl:'',videoUrl:''};}articleCache.set(key,{data:d,at:Date.now()});if(articleCache.size>120)articleCache.delete(articleCache.keys().next().value);return d;})();articlePending.set(key,task);try{return await task;}finally{articlePending.delete(key);}
}
const validGameDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const stateCache=new Map(),statePending=new Map();
async function stateProvider(endpoint,params,ttl){
 const key=process.env.API_FOOTBALL_KEY||process.env.API_SPORTS_KEY;if(!key)throw Error('Estaduais: chave API-Football não configurada no servidor.');
 const cacheKey=endpoint+'?'+new URLSearchParams(params),old=stateCache.get(cacheKey);if(old&&Date.now()-old.at<ttl)return old.value;
 if(statePending.has(cacheKey))return statePending.get(cacheKey);
 const task=(async()=>{try{const r=await fetch('https://v3.football.api-sports.io/'+cacheKey,{signal:AbortSignal.timeout(12000),redirect:'error',headers:{'x-apisports-key':key,Accept:'application/json'}});if(!r.ok)throw Error('Fonte estadual indisponível.');const j=await r.json();if(j.errors&&Object.keys(j.errors).length)throw Error('Fonte estadual recusou a consulta ou atingiu o limite.');if(!Array.isArray(j.response))throw Error('Resposta estadual inválida.');const value={rows:j.response,checkedAt:new Date().toISOString(),stale:false};stateCache.set(cacheKey,{value,at:Date.now()});if(stateCache.size>100)stateCache.delete(stateCache.keys().next().value);return value;}catch(e){if(old)return {...old.value,stale:true};throw e;}})();statePending.set(cacheKey,task);try{return await task;}finally{statePending.delete(cacheKey);}
}
export function parseStateFixtures(rows){
 return rows.flatMap(r=>{const f=r.fixture,t=r.teams,code=f?.status?.short;if(!f?.id||!Number.isFinite(Date.parse(f.date))||!t?.home?.name||!t.away?.name)return [];const state=['1H','HT','2H','ET','P','BT','LIVE'].includes(code)?'in':['FT','AET','PEN'].includes(code)?'post':['NS','TBD'].includes(code)?'pre':'unknown';const score=v=>state==='pre'||v===null||v===undefined||!Number.isFinite(Number(v))?null:Number(v);return [{id:String(f.id),home:clip(t.home.name,100),away:clip(t.away.name,100),date:f.date,state,detail:clip(f.status.long,70),homeScore:score(r.goals?.home),awayScore:score(r.goals?.away),broadcasts:[]}];});
}
async function stateAction(req,res,action){
 const season=String(req.query?.season||'');if(!/^20[2-3]\d$/.test(season))return send(res,400,{error:'Temporada inválida.'});
 const league=String(req.query?.league||''),date=String(req.query?.date||'');
 if(action!=='state-leagues'&&!/^\d{1,7}$/.test(league))return send(res,400,{error:'Competição inválida.'});
 if(action==='state-fixtures'&&(!validGameDate(date)||!date.startsWith(season)))return send(res,400,{error:'Data inválida para a temporada.'});
 try{const source='API-Football · cobertura da fonte';
 if(action==='state-leagues'){const d=await stateProvider('leagues',{country:'Brazil',season},21600000);return send(res,200,{source,checkedAt:d.checkedAt,stale:d.stale,leagues:d.rows.filter(r=>r.league?.id&&r.league?.name).map(r=>({id:r.league.id,name:clip(r.league.name,100)}))});}
 if(action==='state-fixtures'){const d=await stateProvider('fixtures',{league,season,date,timezone:'America/Maceio'},60000);return send(res,200,{source,date,checkedAt:d.checkedAt,stale:d.stale,label:clip(d.rows[0]?.league?.name||'Estadual',100),matches:parseStateFixtures(d.rows)});}
 const d=await stateProvider('standings',{league,season},3600000);return send(res,200,{source,checkedAt:d.checkedAt,stale:d.stale,groups:d.rows.flatMap(r=>(r.league?.standings||[]).map(g=>({name:clip(g[0]?.group||r.league?.name||'Classificação',100),rows:g.map(t=>({rank:t.rank,team:clip(t.team?.name,100),points:t.points}))})))});
 }catch(e){return send(res,503,{error:clip(e.message||'Fonte estadual indisponível.',200)});}
}
function send(res,status,data){res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control',status===200&&!data.stale&&!data.partial?'public, s-maxage=60, stale-while-revalidate=30':'no-store');res.end(JSON.stringify(data));}
export default async function handler(req,res){if(req.method!=='GET'){res.setHeader('Allow','GET');return send(res,405,{error:'Use GET'});}const action=String(req.query?.action||'feed');
 if(['state-leagues','state-fixtures','state-standings'].includes(action))return stateAction(req,res,action);
 if(action==='scores'){const league=String(req.query?.league||'eng.1');if(!Object.hasOwn(SCORE_LEAGUES,league))return send(res,400,{error:'Competição não disponível'});const date=String(req.query?.date||dayBR(Date.now()));if(!validGameDate(date))return send(res,400,{error:'Data inválida'});try{return send(res,200,await scores(league,date));}catch{return send(res,503,{error:'Placar indisponível na fonte. Não há resultados simulados.'});}}
 if(action==='context'){const title=clip(req.query?.title,300),url=String(req.query?.url||'').slice(0,1800),publisher=clip(req.query?.publisher,100);if(!title||!safe(url))return send(res,400,{error:'Matéria inválida'});
 try{let d=await articleContext(url,title,publisher);if(!d.excerpt){
 // Prefer a directly related, dated entry already in the catalog; title matching must be strong.
 const rows=[...cache.values()].flatMap(x=>x.data.items||[]).filter(n=>!n.escanteio&&n.url!==url&&titleSimilarity(n.title,title)>=.82&&n.excerpt);
 const n=rows.sort((a,b)=>titleSimilarity(b.title,title)-titleSimilarity(a.title,title))[0];if(n)d={status:'related_source',excerpt:n.excerpt,imageUrl:n.imageUrl||d.imageUrl||'',videoUrl:n.videoUrl||d.videoUrl||'',contextSource:n.url,contextPublisher:n.publisher};}
 return send(res,200,d);}catch{return send(res,200,{status:'unavailable',excerpt:''});}}
 if(action!=='feed')return send(res,400,{error:'Ação inválida'});const topic=String(req.query?.topic||'brasil'),source=String(req.query?.source||'all');if(!Object.hasOwn(TOPICS,topic)||!['all','press','social'].includes(source))return send(res,400,{error:'Tema ou fonte inválida'});try{return send(res,200,await load(topic,source));}catch{return send(res,502,{error:'Fontes indisponíveis; mantenha as notícias já salvas.'});}}

