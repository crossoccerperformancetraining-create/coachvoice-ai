/* PRIME 6.9.0 — Panorama CoachVoice: grade do dia e telejornal com apresentadores virtuais desenhados no próprio app. */
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=k=>{try{return localStorage.getItem(k)||'';}catch{return '';}};
// ── Grade do dia (horário de Brasília) ──
const LIVE=['cazetv','sportynet','getv','goat','xsports','tntsports','sbtsports','nsports','ulissestv','cbf'];
const GRADE=[
 {at:'00:00',name:'Madrugada do futebol',about:'O melhor de todos os canais',ids:null},
 {at:'06:40',name:'Panorama CoachVoice · Manhã',about:'Telejornal com apresentadores virtuais',slot:'Manhã'},
 {at:'07:30',name:'Debate e notícias',about:'As mesas de debate do dia',ids:['espn-br','uol-esporte','jpesportes','bandsports','sbtsports','trivela']},
 {at:'09:00',name:'Sala do treinador',about:'Tática, treino e entrevistas',ids:['footure','coaches-en','coaches-es','tatica-didatica']},
 {at:'12:00',name:'Panorama CoachVoice · Tarde',about:'Telejornal com apresentadores virtuais',slot:'Tarde'},
 {at:'12:45',name:'Mercado da bola',about:'Contratações, propostas e bastidores',ids:['nicola','jpesportes','uol-esporte','espn-br','bandsports'],market:true},
 {at:'14:00',name:'Futebol paulista',about:'Séries A2, A3, A4 e Paulistão',ids:['ulissestv','escanteio','paulistao']},
 {at:'15:30',name:'Jogos e melhores momentos',about:'Transmissões e lances',ids:LIVE},
 {at:'19:30',name:'Panorama CoachVoice · Noite',about:'Telejornal com apresentadores virtuais',slot:'Noite'},
 {at:'20:15',name:'Noite de futebol',about:'Transmissões e pós-jogo',ids:[...LIVE,'libertadores','premierleague']},
 {at:'22:30',name:'Resenha',about:'Humor, entrevistas e bastidores',ids:['desimpedidos','charla','getv','cazetv']}
];
const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const minuteOfDay=(now=new Date())=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]));return Number(p.hour)*60+Number(p.minute);};
const current=(now=new Date())=>{const m=minuteOfDay(now);let i=0;GRADE.forEach((g,k)=>{if(mins(g.at)<=m)i=k;});return i;};
const isMarket=n=>/mercado|refor[cç]|contrat|transfer|negocia|proposta|renova|sa[ií]da|acerto|interessad/i.test(n.title);
function gradeHTML(){const i=current(),g=GRADE[i],n=GRADE[(i+1)%GRADE.length];
 return `<section class="cv690-now"><small><b>NO AR</b> ${esc(g.at)} às ${esc(n.at)}</small><strong>${esc(g.name)}</strong><p>${esc(g.about)}</p><button class="cv680-on" data-tvset>▶ Ligar a TV<small>Todos os canais com controle remoto</small></button><button class="cv6100-news" data-grade="${i}">${g.slot?'Assistir ao telejornal':'Assistir a este programa'}</button><p class="cv690-nextup">Depois, às ${esc(n.at)}: ${esc(n.name)}</p><details class="cv690-grade"><summary>Ver a grade do dia</summary><ol>${GRADE.map((x,k)=>`<li${k===i?' aria-current="true"':''}><button data-grade="${k}"><time>${esc(x.at)}</time><span>${esc(x.name)}<small>${esc(x.about)}</small></span><em>▶</em></button></li>`).join('')}</ol></details></section>`;}
let starting=false;
async function start(i){const g=GRADE[i];if(!g)return;
 if(!g.slot)return window.cvTVQueue?.(g.name,g.ids,g.market?isMarket:null);
 if(starting)return;starting=true;try{const r=await window.cvPanoramaBroadcast?.(g.slot);if(r==='empty')window.toast?.('Ainda não há notícias carregadas. Toque em Atualizar fontes e tente de novo.');else if(r==='plantao')window.toast?.('Esta edição ainda não tem notícias novas. Abrindo o Plantão das últimas 24 horas.');}finally{starting=false;}}
// ── Apresentadores virtuais (personagens originais, desenhados em SVG) ──
const PEOPLE={
 male:{name:'Léo',skin:'#c98f66',shade:'#b47a52',hair:'#2a1d17',suit:'#1d3a5c',lapel:'#162d49',shirt:'#f4f7fb',tie:'#d9b45f',path:'<path d="M66 74c-3-34 16-48 36-48s38 13 35 48c-3-12-7-19-13-23-14 5-31 5-45 0-6 5-10 12-13 23z"/>',extra:'<path d="M78 101c6 17 40 17 47 0 1 22-9 34-23 34s-25-12-24-34z" fill="#2a1d17" opacity=".2"/>'},
 female:{name:'Bia',skin:'#a96f4c',shade:'#94603f',hair:'#1c1412',suit:'#8f2436',lapel:'#751c2b',shirt:'#f8efe6',tie:'',path:'<path d="M62 118c-10-60 8-94 40-94s51 34 40 94c-3 9-14 9-15 0 6-25 3-46-8-60-14 9-32 10-44 5-5 14-3 34 1 55-2 9-12 9-14 0z"/>',extra:'<circle cx="69" cy="104" r="3" fill="#e7c784"/><circle cx="135" cy="104" r="3" fill="#e7c784"/>'}
};
function anchorSVG(who){const p=PEOPLE[who];return `<svg class="cv690-person" viewBox="0 0 204 230" aria-hidden="true" focusable="false">
 <g class="cv690-body"><path d="M14 230c3-46 26-62 62-70h52c36 8 59 24 62 70z" fill="${p.suit}"/><path d="M80 158l22 44 22-44-8-10H88z" fill="${p.shirt}"/><path d="M76 159l26 71H72L58 167zM128 159l-26 71h30l14-63z" fill="${p.lapel}"/>${p.tie?`<path d="M97 170h10l5 34-10 14-10-14z" fill="${p.tie}"/>`:''}<path d="M86 128h32v26c-6 13-26 13-32 0z" fill="${p.shade}"/></g>
 <g class="cv690-head">${who==='female'?`<g fill="${p.hair}">${p.path}</g>`:''}<ellipse cx="67" cy="90" rx="6" ry="10" fill="${p.shade}"/><ellipse cx="137" cy="90" rx="6" ry="10" fill="${p.shade}"/><path d="M68 78c0-30 14-42 34-42s34 12 34 42c0 34-14 58-34 58S68 112 68 78z" fill="${p.skin}"/>${p.extra}
 ${who==='male'?`<g fill="${p.hair}">${p.path}</g>`:`<path d="M67 84c2-26 14-36 32-38-6 12-18 20-32 38zM137 84c-1-24-14-38-40-38 10 14 26 18 40 38z" fill="${p.hair}"/>`}
 <g class="cv690-brows" stroke="${p.hair}" stroke-width="3.4" stroke-linecap="round" fill="none"><path d="M79 76q8-5 16-1"/><path d="M109 75q8-4 16 1"/></g>
 <g class="cv690-eyes"><ellipse cx="87" cy="86" rx="6.6" ry="4.8" fill="#fff"/><ellipse cx="117" cy="86" rx="6.6" ry="4.8" fill="#fff"/><circle cx="87.5" cy="86" r="3.3" fill="#2b1a12"/><circle cx="117.5" cy="86" r="3.3" fill="#2b1a12"/></g>
 <path d="M102 88c-1 8-5 13-4 15 2 3 7 3 9 1" fill="none" stroke="${p.shade}" stroke-width="2.6" stroke-linecap="round"/>
 <g class="cv690-mouth"><ellipse cx="102" cy="117" rx="11" ry="1.6" fill="#5a1f1f"/><path d="M91 117q11 5 22 0" fill="none" stroke="${who==='female'?'#a83a44':'#8f4a3c'}" stroke-width="2.8" stroke-linecap="round"/></g></g></svg>`;}
const EDITORIAS=[['ecus','EC União Suzano'],['a4','Paulista A4'],['grupo2','Futebol paulista'],['mercado','Mercado da bola'],['tecnicos','Treinadores'],['seriea','Brasileirão'],['serieb','Série B'],['europa','Futebol internacional'],['brasil','Futebol brasileiro']];
const editoria=seg=>{if(seg.type!=='news')return {live:'Hoje ao vivo',headlines:'Manchetes',opening:'Abertura',comment:'Comentário · IA',closing:'Encerramento'}[seg.type]||'Panorama';const t=(seg.item?.topics||[]).filter(x=>x!=='ecus'||/suzano|ecus/i.test(seg.item.title));return (EDITORIAS.find(e=>t.includes(e[0]))||[0,'Futebol'])[1];};
const speaker=(seg,duo)=>duo&&(seg.type==='comment'||seg.type==='live'||seg.type==='news'&&seg.number%2===0)?'female':'male';
const solo=()=>get('coachvoice-voice')==='female'?'female':'male';
let set=null,shown='',envelope=null,envUrl='',timer=0,full=false,wasVisible=false;
const PERIOD={Manhã:'Manhã',Tarde:'Tarde',Noite:'Noite',Plantão:'Plantão'};
function stage(el,seg,index,total,b,duo){
 const n=seg.item,who=duo?speaker(seg,true):solo(),img=/^https:/.test(n?.imageUrl||'')?n.imageUrl:'';
 const line=((b?.items||[]).map(x=>x.title).join('  •  ')||'CoachVoice PRIME  •  Panorama CoachVoice')+'  •  ',title=n?.title||{live:'Futebol ao vivo na CoachVoice TV',headlines:'As manchetes desta edição',opening:'Está no ar o Panorama CoachVoice',closing:'Até a próxima edição',comment:'O que isso muda para o treinador'}[seg.type]||'Panorama CoachVoice';
 el.classList.add('cv690');el.querySelector('figure')?.remove();
 set=document.createElement('div');set.className='cv690-set';set.dataset.who=who;shown=who;
 set.innerHTML=`<div class="cv690-studio"><div class="cv690-brand"><b>PANORAMA</b><span>COACHVOICE · ${esc((PERIOD[b?.slot]||'Edição').toUpperCase())}</span></div><div class="cv690-screen">${img?`<img src="${esc(img)}" alt="" referrerpolicy="no-referrer">`:''}<span>${esc(editoria(seg))}</span></div><div class="cv690-anchor">${anchorSVG(who)}</div><div class="cv690-desk"><i></i></div><div class="cv690-lower"><b>${esc(editoria(seg))}</b><strong>${esc(title)}</strong><small>${n?esc(n.publisher||'Fonte')+(img?' · imagem da fonte':''):''}</small></div></div>
 <div class="cv690-ticker" aria-hidden="true"><b>${index+1}/${total}</b><div><p style="animation-duration:${Math.max(18,line.length/6)}s">${esc(line+line)}</p></div></div>
 <div class="cv690-controls"><button type="button" data-set="play">▶ Ouvir</button><button type="button" data-set="next">Próxima ›</button><button type="button" data-set="full">${full?'Fechar':'Tela cheia'}</button></div><p class="cv690-note">Apresentação virtual: <span data-anchor>${PEOPLE[who].name}</span> · voz sintetizada</p>`;
 el.prepend(set);set.querySelectorAll('img').forEach(i=>i.onerror=()=>i.remove());set.onclick=control;setFull(full);if(!timer)timer=setInterval(tick,90);
}
const reader=()=>document.querySelector('#cv61-radio')?.nextElementSibling;
const running=()=>/Em reprodução/.test(reader()?.querySelector('[data-action=play]')?.textContent||'');
function setFull(v){full=v;set?.closest('.cv61-stage')?.classList.toggle('cv690-full',v);document.body.classList.toggle('cv690-lock',v);const b=set?.querySelector('[data-set=full]');if(b)b.textContent=v?'Fechar':'Tela cheia';}
function control(e){const b=e.target.closest('[data-set]');if(!b)return;if(b.dataset.set==='full')return setFull(!full);const r=reader();if(!r?.matches?.('.cv512-reader-controls'))return;r.querySelector(`[data-action=${b.dataset.set==='next'?'next':running()?'stop':'play'}]`)?.click();}
// Volume da fala ao longo do tempo, lido do próprio arquivo de voz (WAV 16 bits): a boca acompanha o som real.
function waveEnvelope(buf,step=.09){const v=new DataView(buf);if(v.byteLength<48||v.getUint32(0)!==0x52494646)return null;let o=12,rate=24000,ch=1,bits=16;while(o+8<=v.byteLength){const id=v.getUint32(o),size=v.getUint32(o+4,true);if(id===0x666d7420){ch=v.getUint16(o+10,true);rate=v.getUint32(o+12,true);bits=v.getUint16(o+22,true);}if(id===0x64617461){o+=8;break;}o+=8+size+(size&1);}if(bits!==16||!rate||!ch)return null;const block=Math.floor(rate*step)*ch,total=Math.floor((v.byteLength-o)/2),out=[];for(let i=0;i<total;i+=block){let s=0,c=0;for(let k=i;k<Math.min(total,i+block);k+=8){const x=v.getInt16(o+k*2,true)/32768;s+=x*x;c++;}out.push(Math.sqrt(s/c));}const top=Math.max(...out,.01);return out.map(x=>Math.min(1,x/top*1.25));}
function tick(){
 if(!set?.isConnected){clearInterval(timer);timer=0;if(full)setFull(false);return;}
 if(document.hidden)return;const vis=visible();if(vis!==wasVisible){wasVisible=vis;window.cvMiniRefresh?.();}const audio=reader()?.querySelector('audio'),device=Boolean(window.speechSynthesis?.speaking&&!window.speechSynthesis.paused);
 const ai=Boolean(audio&&!audio.paused&&!audio.ended&&audio.currentTime>0&&window.cvUnifiedPlaying?.());let open=0;
 if(ai){if(audio.src!==envUrl){envUrl=audio.src;envelope=null;const u=envUrl;fetch(u).then(r=>r.arrayBuffer()).then(b=>{if(u===envUrl)envelope=waveEnvelope(b);}).catch(()=>{});}open=envelope?envelope[Math.floor(audio.currentTime/.09)]||0:Math.random();}
 else if(device&&window.cvUnifiedPlaying?.())open=Math.random()<.2?0:.25+Math.random()*.75;
 // Com a voz do aparelho há uma única voz; mostramos sempre o mesmo apresentador.
 if(device&&!ai&&shown!==solo()){shown=solo();set.querySelector('.cv690-anchor').innerHTML=anchorSVG(shown);set.querySelector('[data-anchor]').textContent=PEOPLE[shown].name;}
 set.classList.toggle('is-talking',ai||device);const pb=set.querySelector('[data-set=play]'),label=running()?'❚❚ Pausar':'▶ Ouvir';if(pb&&pb.textContent!==label)pb.textContent=label;const m=set.querySelector('.cv690-mouth ellipse');if(m){m.setAttribute('ry',(1.6+open*8).toFixed(1));m.setAttribute('rx',(11-open*2.2).toFixed(1));}
 const lip=set.querySelector('.cv690-mouth path');if(lip)lip.setAttribute('d',`M91 ${(117-open*2).toFixed(1)}q11 ${(5+open*13).toFixed(1)} 22 0`);
}
// Fim do telejornal: oferece o programa seguinte (o iPhone pede um toque para iniciar vídeo).
function finished(){if(!set?.isConnected)return;setFull(false);const i=current(),k=GRADE[i].slot?(i+1)%GRADE.length:i;if(set.querySelector('.cv690-after'))return;const box=document.createElement('div');box.className='cv690-after';box.innerHTML=`<small>A seguir na CoachVoice TV</small><button type="button">▶ ${esc(GRADE[k].name)}</button>`;box.querySelector('button').onclick=()=>{window.cvPrimeMediaOpen?.();document.querySelector('#prime-media [data-tab=recent]')?.click();start(k);};set.append(box);}
// O estúdio tem os próprios botões: enquanto ele está na tela, o mini player não precisa aparecer.
const visible=()=>{if(!set?.isConnected||!set.offsetParent&&!full)return false;const r=set.getBoundingClientRect();return r.bottom>140&&r.top<innerHeight-140;};
window.cvPanorama={visible,stage,finished,start,gradeHTML,GRADE,current,isMarket,waveEnvelope,speaker};
})();
