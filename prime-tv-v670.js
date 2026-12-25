/* PRIME 6.7.0 — CoachVoice TV: destaque, canais e fileiras de futebol. */
(()=>{'use strict';
const ROWS=[
 ['Jogos e melhores momentos',['cazetv','sportynet','getv','goat','xsports','tntsports','sbtsports','nsports']],
 ['Debate e notícias',['espn-br','jpesportes','uol-esporte','bandsports','trivela']],
 ['Mercado da bola',['nicola','jpesportes','uol-esporte','espn-br','bandsports'],true],
 ['Futebol paulista · A2, A3 e A4',['ulissestv','escanteio','paulistao']],
 ['Entretenimento e bastidores',['desimpedidos','charla']],
 ['Seleção e competições',['cbf','libertadores','premierleague']],
 ['Para o treinador',['footure','coaches-en','coaches-es','tatica-didatica']]
];
const ALL=[...new Set(ROWS.flatMap(r=>r[1]))];
// Vídeo publicado como transmissão. O feed público não informa se ainda está no ar, por isso o texto não promete.
const isBroadcast=n=>/ao vivo/i.test(n.title)&&Date.now()-Date.parse(n.publishedAt)<48*3600000;
const pick=(items,[,ids,market])=>mix(market?items.filter(n=>window.cvPanorama?.isMarket(n)):items,ids);
const COLORS={xsports:'#b02a5b',ulissestv:'#1c4e9c',premierleague:'#4a1a5c',tntsports:'#7a1f6b',goat:'#1f5a3a',sportynet:'#a3231f',sbtsports:'#1c4e9c',nsports:'#24506d',cbf:'#0b6b3a',libertadores:'#6b5212',jpesportes:'#a02a1c',bandsports:'#1f4f8a',nicola:'#3a4a5c',desimpedidos:'#6a3fa0',cazetv:'#8a5a00',getv:'#0b6b3a','escanteio':'#8f2f1c',paulistao:'#9c1f2e','espn-br':'#b3202a','uol-esporte':'#8a4b00',charla:'#5b3fa0',trivela:'#1f5fa8',footure:'#23725c','coaches-en':'#2c4f8f','coaches-es':'#7a3b78','tatica-didatica':'#4a5c6b'};
const SHORT={xsports:'X',ulissestv:'ULI',premierleague:'PL',tntsports:'TNT',goat:'GOAT',sportynet:'SPY',sbtsports:'SBT',nsports:'NSP',cbf:'CBF',libertadores:'LIB',jpesportes:'JP',bandsports:'BAND',nicola:'NIC',desimpedidos:'DES',cazetv:'CAZÉ',getv:'ge',escanteio:'ESC',paulistao:'FPF','espn-br':'ESPN','uol-esporte':'UOL',charla:'CHA',trivela:'TRI',footure:'FTR','coaches-en':'CV',"coaches-es":'CV es','tatica-didatica':'TD'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isShort=n=>/#shorts?\b/i.test(n.title+' '+(n.description||''));
const title=n=>String(n.title).replace(/\s*#[\p{L}\d_]+/gu,'').replace(/\s*\|\s*$/,'').trim()||n.title;
const ago=s=>{const h=Math.max(0,(Date.now()-Date.parse(s))/3600000);return !Number.isFinite(h)?'':h<1?'agora há pouco':h<24?`há ${Math.floor(h)} h`:h<48?'ontem':h<24*30?`há ${Math.floor(h/24)} dias`:new Date(s).toLocaleDateString('pt-BR',{month:'short',year:'numeric'});};
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const thumb=id=>`<img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer">`;
let station='',root=null,drawn='';
// Destaque: o vídeo recente mais novo que não seja curto, alternando para não repetir sempre o mesmo canal.
function pickFeatured(items){const fresh=items.filter(n=>!isShort(n)&&!window.cvEmbed?.off(n)&&Date.now()-Date.parse(n.publishedAt)<3*86400000);const pool=[...new Map(fresh.map(n=>[n.channel,n]).reverse()).values()];if(!pool.length)return items.find(n=>!isShort(n))||null;return pool[new Date().getHours()%pool.length];}
// Mistura os canais de uma fileira para um canal muito ativo não esconder os outros.
function mix(items,ids,limit=12){const by=ids.map(id=>items.filter(n=>n.channel===id)),out=[];for(let i=0;out.length<limit&&by.some(x=>x[i]);i++)for(const list of by)if(list[i]&&out.length<limit)out.push(list[i]);return out;}
const tile=(n,pos)=>`<article class="cv670-tile" data-video="${esc(n.id)}"><button data-act="watch"><span class="cv670-pic">${thumb(n.id)}${window.cvEmbed?.off(n)?'<em>Abre no YouTube ↗</em>':pos?`<em>▶ ${clock(pos)}</em>`:''}</span><strong>${esc(title(n))}</strong><small>${esc(n.publisher)}${pos?'':' · '+esc(ago(n.publishedAt))}</small></button></article>`;
const row=(name,html,i)=>html?`<section class="cv670-row"><div class="cv680-head"><h3>${esc(name)}</h3>${i===undefined?'':`<button data-queue="${i}">▶ Tocar tudo</button>`}</div><div class="cv670-rail" tabindex="0" role="group" aria-label="${esc(name)}">${html}</div></section>`:'';
function render(home=true){
 const d=window.cvTVData?.();if(!d?.page)return;
 if(!root){root=document.createElement('div');root.id='cv670-tv';d.page.querySelector('#cv517-feed').before(root);root.addEventListener('click',click);}
 root.hidden=!home;if(!home)return;
 window.cvLive?.refresh();const air=window.cvLive?.onAir()||new Set();
 const {items,channels}=d,live=channels.filter(c=>c.channelId),order=ALL;
 const strip='<div class="cv670-stations" role="group" aria-label="Escolher canal"><button data-station="" aria-pressed="'+!station+'"><i style="background:#1f6f58">TV</i>Todos</button>'+[...live].sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id)).map(c=>`<button data-station="${esc(c.id)}"${air.has(c.id)?' class="is-live"':''} aria-pressed="${station===c.id}"><i style="background:${COLORS[c.id]||'#35506a'}">${esc(SHORT[c.id]||c.name.slice(0,3))}</i>${esc(c.name.replace(' · Globo','').replace("Coaches' Voice en español","Coaches' es").replace("The Coaches' Voice","Coaches' Voice"))}</button>`).join('')+'</div>';
 let body='';
 const on=window.cvPanorama?.gradeHTML()||'';
 if(station){const c=live.find(x=>x.id===station),list=items.filter(n=>n.channel===station);body=`<section class="cv670-row"><h3>${esc(c?.name||'')}</h3><p>${esc(c?.description||'')}</p><div class="cv680-actions"><button data-tune="${esc(station)}">▶ Ligar este canal</button><a href="https://www.youtube.com/channel/${esc(c?.channelId||'')}/live" target="_blank" rel="noopener noreferrer">Ver se está ao vivo ↗</a></div><div class="cv670-grid">${list.map(n=>tile(n,d.position(n.id))).join('')||'<p>Nenhum vídeo carregado deste canal. Toque em Atualizar canais.</p>'}</div></section>`;}
 else if(!items.length)body='<p class="cv670-empty">Sintonizando os canais… Se demorar, toque em Atualizar canais.</p>';
 else{const f=pickFeatured(items),rest=items.filter(n=>n.id!==f?.id);
  body=(window.cvLive?.html()||'')+on+(f?`<article class="cv670-hero" data-video="${esc(f.id)}"><button data-act="watch">${thumb(f.id)}<span><b>EM DESTAQUE</b><strong>${esc(title(f))}</strong><small>${esc(f.publisher)} · ${esc(ago(f.publishedAt))}</small><em>▶ Assistir</em></span></button></article>`:'')
  +row('Continuar assistindo',d.again.map(n=>tile(n,n.seconds)).join(''))
  +row('Transmissões recentes',mix(rest.filter(n=>isBroadcast(n)&&!window.cvLive?.has(n.id)),ALL).map(n=>tile(n,0)).join(''))
  +ROWS.map((r,i)=>row(r[0],pick(rest.filter(n=>!isShort(n)),r).map(n=>tile(n,0)).join(''),i)).join('')
  +row('Podcasts CoachVoice',d.episodes.slice(0,10).map((e,i)=>`<article class="cv670-tile"><button data-episode="${i}"><span class="cv670-pic cv670-cover"><b>${esc(e.topic||'Futebol')}</b><em>▶ Ouvir</em></span><strong>${esc(e.title)}</strong><small>Episódio original · IA</small></button></article>`).join(''))
  +row('Lances rápidos',rest.filter(isShort).slice(0,12).map(n=>tile(n,0)).join(''));}
 const html=strip+body;if(html===drawn)return;
 const keep=[...root.querySelectorAll('.cv670-stations,.cv670-rail')].map(x=>x.scrollLeft);const gradeOpen=root.querySelector('.cv690-grade')?.open;drawn=html;root.innerHTML=html;if(gradeOpen&&root.querySelector('.cv690-grade'))root.querySelector('.cv690-grade').open=true;
 [...root.querySelectorAll('.cv670-stations,.cv670-rail')].forEach((x,i)=>{if(keep[i])x.scrollLeft=keep[i];});
 root.querySelectorAll('img').forEach(i=>i.onerror=()=>i.remove());
}
// Fila contínua: o player oficial passa sozinho para o próximo vídeo.
const queueSrc=list=>`${list[0].id}?playlist=${list.slice(1).map(n=>n.id).join(',')}&autoplay=1&playsinline=1&rel=0`;
window.cvTVQueue=(name,ids,filter)=>{const d=window.cvTVData?.();if(!d)return;const items=d.items.filter(n=>!isShort(n)&&!window.cvEmbed?.off(n)),from=ids||ALL;let list=mix(filter?items.filter(filter):items,from,20);if(!list.length)list=mix(items,from,20);if(!list.length)return window.toast?.('Ainda não há vídeos carregados.');window.cvTVPlay?.(name,queueSrc(list),{id:list[0].id,list:list.length>1});};
const queue=i=>window.cvTVQueue(ROWS[i][0],ROWS[i][1],ROWS[i][2]?window.cvPanorama?.isMarket:null);
function tune(id){const live=ALL.map(x=>window.cvTVData().channels.find(c=>c.id===x)).filter(c=>c?.channelId),i=live.findIndex(c=>c.id===id),c=live[i];if(!c)return;station=id;render();
 const host=window.cvTVPlay?.(c.name,`videoseries?list=UU${c.channelId.slice(2)}&autoplay=1&playsinline=1&rel=0`,{channel:id,list:true,url:'https://www.youtube.com/channel/'+c.channelId});if(!host)return;if(window.cvEmbed?.channelOff(id)){host.querySelector('.cv692-link')?.remove();window.cvEmbed.panel(host,'https://www.youtube.com/channel/'+c.channelId,c.name);}const next=live[(i+1)%live.length],prev=live[(i-1+live.length)%live.length];
 const bar=document.createElement('div');bar.className='cv680-zap';bar.innerHTML=`<button data-zap="${esc(prev.id)}" aria-label="Canal anterior: ${esc(prev.name)}">‹ ${esc(prev.name)}</button><button data-zap="${esc(next.id)}" aria-label="Próximo canal: ${esc(next.name)}">${esc(next.name)} ›</button>`;host.append(bar);bar.onclick=e=>{const b=e.target.closest('[data-zap]');if(b)tune(b.dataset.zap);};}
function click(e){const b=e.target.closest('button');if(!b||window.cvLive?.click(b))return;if(b.dataset.grade!==undefined)return window.cvPanorama.start(Number(b.dataset.grade));if(b.dataset.queue!==undefined)return queue(Number(b.dataset.queue));if(b.dataset.tune)return tune(b.dataset.tune);if(b.dataset.station!==undefined){station=b.dataset.station===station?'':b.dataset.station;render();}else if(b.dataset.episode!==undefined)window.cvTVListen?.(Number(b.dataset.episode));}
// Abaixo do vídeo aberto: o próximo do mesmo canal.
window.cvTVNow=(n,host)=>{const d=window.cvTVData?.();const next=d?.items.filter(x=>!window.cvEmbed?.off(x)&&x.channel===n.channel&&x.id!==n.id&&!isShort(x)&&Date.parse(x.publishedAt)<=Date.parse(n.publishedAt))[0]||d?.items.find(x=>x.id!==n.id&&!isShort(x));if(!next)return;const box=document.createElement('div');box.className='cv670-next';box.innerHTML=`<small>A seguir</small><div data-video="${esc(next.id)}"><button data-act="watch">${thumb(next.id)}<span>${esc(title(next))}</span></button></div>`;host.append(box);box.querySelectorAll('img').forEach(i=>i.onerror=()=>i.remove());};
window.cvTVRender=render;window.cvTVInternals={isBroadcast,queueSrc,isShort,title,mix,pickFeatured,ROWS};
// Atalho do leitor para o teste de som que já existe no Perfil.
window.cvAudioHelp=()=>{window.cvUnifiedStop?.();window.cvMiniDismiss?.();window.growth55CloseModal?.();window.go?.('profile');setTimeout(()=>{const t=document.getElementById('cv5113Diagnostics');if(!t)return;for(let p=t.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;t.scrollIntoView({block:'start'});},250);};
})();
