/* PRIME 6.9.1 — Futebol ao vivo: o que está no ar agora e a programação das próximas transmissões. */
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ZONE='America/Sao_Paulo',AGENDA='coachvoice-agenda-v52';
const read=()=>{try{const v=JSON.parse(localStorage.getItem(AGENDA));return Array.isArray(v)?v:[];}catch{return [];}};
const dayOf=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:ZONE}),hourOf=t=>new Date(t).toLocaleTimeString('pt-BR',{timeZone:ZONE,hour:'2-digit',minute:'2-digit'});
const dayName=(t,now=Date.now())=>dayOf(t)===dayOf(now)?'Hoje':dayOf(t)===dayOf(now+86400000)?'Amanhã':new Date(t).toLocaleDateString('pt-BR',{timeZone:ZONE,weekday:'long',day:'numeric',month:'numeric'});
const clean=s=>String(s).replace(/🔴|\s*#[\p{L}\d_]+/gu,'').replace(/^\s*(?:ao vivo(?: e com imagens)?|live)\s*[:|\-–]\s*/i,'').trim()||s;
let data=null,busy=false,last=0,timer=0;
async function refresh(force=false){if(busy||document.hidden||!force&&Date.now()-last<120000)return;busy=true;last=Date.now();
 try{const r=await fetch('/api/prime-media?action=live',{signal:AbortSignal.timeout(20000)}),d=await r.json();if(!r.ok||!Array.isArray(d.live))throw Error();data=d;}catch{if(data&&Date.now()-Date.parse(data.checkedAt)>900000)data=null;}finally{busy=false;}
 if(home())window.cvTVRender?.(true);}
const home=()=>Boolean(document.querySelector('#prime-media.active.cv670-tv-on'));
const inAgenda=n=>read().some(e=>e.liveId===n.id);
const all=()=>data?[...data.live,...data.upcoming]:[];
const meta=n=>`${esc(n.publisher)}${n.viewers?' · '+Number(n.viewers).toLocaleString('pt-BR')+' assistindo':''}`;
function html(){
 const jogos='<button class="cv691-more" data-live-games>Ver todos os jogos e onde passam ›</button>';
 if(!data)return `<section class="cv691"><h3>Futebol ao vivo</h3><p>${busy?'Procurando transmissões…':'Consulta ao vivo indisponível agora. Veja as transmissões recentes abaixo.'}</p>${jogos}</section>`;
 if(!data.configured)return `<section class="cv691"><h3>Futebol ao vivo</h3><p>Para mostrar o que está no ar e os horários, falta ativar a chave gratuita do YouTube no site. Por enquanto, veja as transmissões recentes abaixo.</p>${jogos}</section>`;
 const live=data.live.length?`<div class="cv670-rail cv691-rail" tabindex="0" role="group" aria-label="Ao vivo agora">${data.live.map(n=>`<article class="cv670-tile"><button data-live="${esc(n.id)}"><span class="cv670-pic"><img src="https://i.ytimg.com/vi/${esc(n.id)}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><b class="cv691-badge">AO VIVO</b>${n.blocked||window.cvEmbed?.off(n)?'<em>Abre no YouTube ↗</em>':''}</span><strong>${esc(clean(n.title))}</strong><small>${meta(n)}</small></button></article>`).join('')}</div>`:'<p>Nenhum canal da TV está transmitindo futebol neste momento.</p>';
 let day='';const list=data.upcoming.map(n=>{const d=dayName(n.startsAt),head=d!==day?`<li class="cv691-day">${esc(day=d)}</li>`:'',saved=inAgenda(n);return head+`<li><time>${hourOf(n.startsAt)}</time><button data-live="${esc(n.id)}"><strong>${esc(clean(n.title))}</strong><small>${meta(n)}${n.game?' · Jogo':''}</small></button><button class="cv691-add" data-live-add="${esc(n.id)}" aria-label="${saved?'Já está na agenda':'Salvar na agenda'}: ${esc(clean(n.title))}"${saved?' disabled':''}>${saved?'✓':'+'}</button></li>`;}).join('');
 return `<section class="cv691"><h3>${data.live.length?'<i></i>':''}Futebol ao vivo</h3>${live}<h4>Programação ao vivo</h4>${list?`<ol>${list}</ol><p class="cv691-tip">Horário de Brasília, informado pelo canal. Toque em + para salvar na Agenda.</p>`:'<p>Nenhuma transmissão agendada pelos canais por enquanto.</p>'}${jogos}</section>`;}
function click(b){
 if(b.dataset.liveGames!==undefined){window.go?.('prime-games66');return true;}
 if(b.dataset.live){const n=all().find(x=>x.id===b.dataset.live);if(!n)return true;if(n.blocked||window.cvEmbed?.off(n))window.open('https://www.youtube.com/watch?v='+n.id,'_blank','noopener');else if(data.live.includes(n)&&window.cvTVSet)window.cvTVSet.open(n.channel,n.id);else window.cvTVPlay?.(clean(n.title),n.id+'?autoplay=1&playsinline=1&rel=0',{id:n.id,channel:n.channel});return true;}
 if(b.dataset.liveAdd){const n=all().find(x=>x.id===b.dataset.liveAdd);if(n&&!inAgenda(n)){try{localStorage.setItem(AGENDA,JSON.stringify([...read(),{id:'live-'+n.id,liveId:n.id,title:clean(n.title).slice(0,160),date:dayOf(n.startsAt),time:hourOf(n.startsAt),duration:n.game?120:60,category:'Jogo',priority:'normal',done:false,person:'',context:'Transmissão: '+n.publisher+' · https://www.youtube.com/watch?v='+n.id,reminderMinutes:15,createdAt:Date.now()}]));window.toast?.('Salvo na Agenda, com lembrete 15 minutos antes enquanto o app estiver aberto.');}catch{window.toast?.('Não foi possível salvar na Agenda.');}window.cvTVRender?.(true);}return true;}
 return false;}
// Quadro "Hoje ao vivo" do telejornal: só jogos anunciados pelos canais, com o horário informado por eles.
const versus=t=>{const p=clean(t).split(/\s*[|–]\s*|\s+-\s+/).find(x=>/\s(?:x|vs\.?)\s/i.test(x))||clean(t);return p.replace(/:?\s*ao vivo.*$/i,'').replace(/\s(?:x|vs\.?)\s/i,' contra ').replace(/\p{L}{4,}/gu,w=>w===w.toUpperCase()?w[0]+w.slice(1).toLowerCase():w).trim();};
const hourSpeech=t=>{const [h,m]=hourOf(t).split(':').map(Number);return (h===1?'à 1 hora':h===0?'à meia-noite':h===12?'ao meio-dia':'às '+h+' horas')+(m?' e '+m:'');};
function speechText(d,now=Date.now()){if(!d?.configured)return '';const live=d.live.filter(n=>n.game).slice(0,4),games=d.upcoming.filter(n=>n.game&&Date.parse(n.startsAt)>now),today=games.filter(n=>dayOf(n.startsAt)===dayOf(now)).slice(0,6),say=n=>`${versus(n.title)}, ${hourSpeech(n.startsAt)}, no canal ${n.publisher.replace(/^canal\s+/i,'').replace(' · Globo','')}`;
 if(!live.length&&!games.length)return '';let t='Hoje ao vivo na CoachVoice TV. ';if(live.length)t+='No ar agora: '+live.map(n=>`${versus(n.title)}, no canal ${n.publisher.replace(/^canal\s+/i,'').replace(' · Globo','')}`).join('. ')+'. ';
 if(today.length)t+='Ainda hoje: '+today.map(say).join('. ')+'. ';else if(!live.length){const n=games[0];t+=`Os canais ainda não agendaram jogos para hoje. O próximo é ${dayName(n.startsAt,now).replace(/,.*$/,'').toLowerCase()}: ${say(n)}. `;}
 return t+'Horários de Brasília, informados pelos canais.';}
async function speech(){if(!data)await Promise.race([refresh(true),new Promise(r=>setTimeout(r,4000))]);return speechText(data);}
const onAir=()=>new Set((data?.live||[]).map(n=>n.channel));
if(!timer)timer=setInterval(()=>{if(home())refresh();},60000);
window.cvLive={speech,speechText,liveOf:c=>(data?.live||[]).filter(n=>n.channel===c),html,click,refresh,home,onAir,clean,dayName,has:id=>all().some(n=>n.id===id)};
})();
