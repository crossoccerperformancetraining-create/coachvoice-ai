const cache=new Map(),TTL=10*60*1000;
const STATES={AC:'Acre',AL:'Alagoas',AP:'Amapá',AM:'Amazonas',BA:'Bahia',CE:'Ceará',DF:'Distrito Federal',ES:'Espírito Santo',GO:'Goiás',MA:'Maranhão',MT:'Mato Grosso',MS:'Mato Grosso do Sul',MG:'Minas Gerais',PA:'Pará',PB:'Paraíba',PR:'Paraná',PE:'Pernambuco',PI:'Piauí',RJ:'Rio de Janeiro',RN:'Rio Grande do Norte',RS:'Rio Grande do Sul',RO:'Rondônia',RR:'Roraima',SC:'Santa Catarina',SP:'São Paulo',SE:'Sergipe',TO:'Tocantins'};
function json(res,status,payload){res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(payload));}
function clean(value,max=100){return String(value||'').replace(/[<>\x00-\x1f]/g,'').trim().slice(0,max);}
function safeUrl(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}}
function decode(s){return String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&nbsp;|&#160;|&#xA0;/gi,' ').replace(/&ndash;/g,'–').replace(/&mdash;/g,'—').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&#(\d+);/g,(_,n)=>Number(n)<1114112?String.fromCodePoint(Number(n)):'');}
const PRESS=['futebolpaulista.com.br','futebolinterior.com.br','tudosobrepaulista.com.br','ge.globo.com'];
const SOCIAL=['instagram.com','x.com','twitter.com','threads.net','threads.com'];
const GROUP2=['ECUS','Colorado Caieiras','Desportivo Brasil','Independente de Limeira','Jabaquara','Jacareí','São Caetano','União Suzano'];
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const irrelevant=n=>/grupo[s]? (de|do|no) (whatsapp|telegram)|link (do|de) grupo|palpite[s]?|apostas esportivas|cassino|futemax|assistir online gratis/.test(normalize(n.title));
function publisherUrl(block){return safeUrl(block.match(/<source\b[^>]*\burl=["']([^"']+)["']/i)?.[1]||'');}
function hostOf(value){try{return new URL(value).hostname.toLowerCase();}catch{return '';}}
function matchesDomain(host,domains){return domains.some(d=>host===d||host.endsWith('.'+d));}
function tag(s,t){return decode(s.match(new RegExp('<'+t+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+t+'>','i'))?.[1]||'').trim();}
export function parseFeed(xml){const seen=new Set();return [...String(xml).matchAll(/<item>([\s\S]*?)<\/item>/gi)].map(m=>{const text=m[1],title=tag(text,'title'),url=safeUrl(tag(text,'link')),date=Date.parse(tag(text,'pubDate'));return {title:title.slice(0,260),url,publisher:tag(text,'source').slice(0,100),publisherUrl:publisherUrl(text),publishedAt:Number.isFinite(date)?new Date(date).toISOString():null};}).filter(n=>{const key=n.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');if(!n.title||!n.url||seen.has(key)||irrelevant(n))return false;seen.add(key);return true;}).sort((a,b)=>(Date.parse(b.publishedAt)||0)-(Date.parse(a.publishedAt)||0)).slice(0,24);}
export default async function handler(req,res){
 if(req.method!=='GET'){res.setHeader('Allow','GET');return json(res,405,{error:'Use GET.'});}
 const state=clean(req.query?.state,2).toUpperCase(),season=Number(req.query?.season),competition=clean(req.query?.competition),club=clean(req.query?.club,80),period=clean(req.query?.period,8)||'all',requestedDate=clean(req.query?.date,10),source=clean(req.query?.source,12)||'all',focus=clean(req.query?.focus,12);
 if(!STATES[state]||!Number.isInteger(season)||season<2000||season>2100||!competition)return json(res,400,{error:'Estado, competição ou temporada inválidos.'});
 if(!['press','social','all'].includes(source)||!['','group2'].includes(focus))return json(res,400,{error:'Fonte ou foco inválido.'});
 if(!['today','24h','7d','all','date'].includes(period))return json(res,400,{error:'Período de notícias inválido.'});
 if(period==='date'&&!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate))return json(res,400,{error:'Informe uma data válida.'});
 const key=JSON.stringify([state,season,competition,club,period,requestedDate,source,focus]),old=cache.get(key);if(old&&Date.now()-old.at<TTL)return json(res,200,{...old.data,cached:true});
 // O endereço de consulta é fixo; entradas nunca se tornam URLs de busca no servidor.
 const escQuery=v=>String(v).replace(/["\\]/g,'');
 const isGroup=focus==='group2'&&state==='SP'&&/a4/i.test(competition)&&season===2027;
 const domains=source==='press'?PRESS:source==='social'?SOCIAL:[];
 const siteQuery=domains.length?`(${domains.map(d=>'site:'+d).join(' OR ')})`:'';
 const topic=isGroup?`("Paulista A4" OR "Série A4" OR ${GROUP2.map(c=>'"'+c+'"').join(' OR ')}) (futebol OR elenco OR treinador OR reforços OR contratação)`:`futebol ${STATES[state]} "${escQuery(competition)}" ${season} ${escQuery(club)}`;
 const horizon=period==='today'||period==='24h'?'when:2d':period==='7d'?'when:7d':'when:90d';
 const query=`${topic} ${siteQuery} ${period==='date'?'':horizon}`;

 const url='https://news.google.com/rss/search?'+new URLSearchParams({q:query,hl:'pt-BR',gl:'BR',ceid:'BR:pt-419'});
 try{const response=await fetch(url,{signal:AbortSignal.timeout(12000),headers:{Accept:'application/rss+xml, application/xml'}});if(!response.ok)throw Error('feed');const xml=await response.text();if(xml.length>2000000)throw Error('size');const all=parseFeed(xml),now=Date.now(),day=at=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Maceio',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(at));const items=all.filter(item=>{const at=Date.parse(item.publishedAt);if(period==='all')return true;if(!Number.isFinite(at)||at>now)return false;if(period==='date')return day(at)===requestedDate;if(period==='today')return day(at)===day(now);if(period==='24h')return now-at<=86400000;return now-at<=7*86400000;});const classified=items.filter(n=>!domains.length||matchesDomain(hostOf(n.publisherUrl),domains)||matchesDomain(hostOf(n.url),domains)).map(n=>({...n,kind:matchesDomain(hostOf(n.publisherUrl),['futebolpaulista.com.br'])?'Fonte federativa':matchesDomain(hostOf(n.publisherUrl),SOCIAL)?'Rede social · não verificada':'Manchete · não verificada'}));if(isGroup)classified.sort((a,b)=>Number(/\becus\b/i.test(b.title))-Number(/\becus\b/i.test(a.title))||Date.parse(b.publishedAt)-Date.parse(a.publishedAt));const data={state,season,competition,club,source,focus,period,date:requestedDate||null,fetchedAt:new Date().toISOString(),items:classified,aggregator:'Google Notícias · futebol',cached:false};if(cache.size>=150)cache.delete(cache.keys().next().value);cache.set(key,{at:Date.now(),data});return json(res,200,data);}catch{return json(res,502,{error:'Não foi possível consultar as notícias agora. O conteúdo salvo continua disponível.',code:'news_unavailable'});}
}
