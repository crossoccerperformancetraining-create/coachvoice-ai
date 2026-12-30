/* PRIME 6.10.0 — Modo TV: tela cheia com controle remoto (canal, play/pausa, voltar e passar). */
(()=>{'use strict';
const LAST='cv6100-tv-canal',HOST='https://www.youtube-nocookie.com/embed/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico=(d,fill)=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${fill?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'}><path d="${d}"/></svg>`;
const I={up:ico('M5 15l7-7 7 7'),down:ico('M5 9l7 7 7-7'),play:ico('M7 4.5v15l12.5-7.5z',1),pause:ico('M6.5 5h4v14h-4zM13.5 5h4v14h-4z',1),prev:ico('M6 5h2.6v14H6zM19 5v14l-9.5-7z',1),next:ico('M15.4 5H18v14h-2.6zM5 5v14l9.5-7z',1),power:ico('M12 3v8M6.5 6.8a8 8 0 1 0 11 0'),sound:ico('M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11'),mute:ico('M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5')};
let el=null,api=null,frame=null,channels=[],at=0,list=[],pos=0,program=null,playing=false,muted=false,skips=0,dir=0,hops=0,time=0,subs='',ready=false,timer=0,back=null,want=0;
const $=s=>el?.querySelector(s);
const data=()=>window.cvTVData?.()||{items:[],channels:[]};
const T=()=>window.cvTVInternals||{};
function build(){const d=data(),order=T().ALL||[];channels=[{id:'',name:'CoachVoice TV',short:'TV',color:'#1f6f58'},...order.map(id=>d.channels.find(c=>c.id===id)).filter(c=>c?.channelId).map(c=>({id:c.id,name:c.name,yt:c.channelId,short:T().SHORT?.[c.id]||c.name.slice(0,3),color:T().COLORS?.[c.id]||'#35506a'}))];}
// Canal 1: programa do horário (ou a fila escolhida). Demais canais: ao vivo primeiro, depois os vídeos recentes.
function videosOf(ch){const d=data(),off=n=>window.cvEmbed?.off(n);
 if(!ch.id)return (program?.list||T().programme?.()||[]).filter(n=>!off(n));
 const live=(window.cvLive?.liveOf?.(ch.id)||[]).filter(n=>!n.blocked&&!off(n)),ids=new Set(live.map(n=>n.id));
 return [...live.map(n=>({...n,live:true})),...d.items.filter(n=>n.channel===ch.id&&!ids.has(n.id)&&!T().isShort?.(n)&&!off(n))];}
const status=t=>{const s=$('.cvt-status');if(s&&s.textContent!==t)s.textContent=t;};
const cmd=(f,a)=>api&&window.cvEmbed.send(api,f,a);
function paint(){if(!el)return;const ch=channels[at],n=list[pos];
 $('.cvt-num').textContent=String(at+1).padStart(2,'0');$('.cvt-name').textContent=!ch.id&&program?.name||ch.name.replace(' · Globo','');
 $('.cvt-title').textContent=n?(T().title?.(n)||n.title):'';$('.cvt-live').hidden=!n?.live;
 const nx=list[pos+1];$('.cvt-after').textContent=n?.note?'Anotação: '+n.note:nx?'A seguir: '+(T().title?.(nx)||nx.title):'';
 const p=$('[data-r=play]');p.innerHTML=playing?I.pause:I.play;p.setAttribute('aria-label',playing?'Pausar':'Tocar');
 const m=$('[data-r=mute]');m.innerHTML=(muted?I.mute:I.sound)+`<span>${muted?'Ligar som':'Sem som'}</span>`;m.setAttribute('aria-pressed',String(muted));
 $('.cvt-yt').href=n?'https://www.youtube.com/watch?v='+encodeURIComponent(n.id):ch.yt?'https://www.youtube.com/channel/'+encodeURIComponent(ch.yt):'https://www.youtube.com';
 for(const k of ['prev','next','play','note'])$(`[data-r=${k}]`).disabled=!n;
 el.querySelectorAll('[data-ch]').forEach((b,i)=>{b.setAttribute('aria-current',String(i===at));});}
function message(t,sub){const m=$('.cvt-msg');m.hidden=!t;m.innerHTML=t?`<strong>${esc(t)}</strong><p>${esc(sub||'')}</p>`:'';if(frame)frame.hidden=Boolean(t);}
const source=()=>{const ids=[...list.slice(pos),...list.slice(0,pos)].map(n=>n.id);return HOST+ids[0]+'?'+(list[pos].start?'start='+Math.floor(list[pos].start)+'&':'')+(ids.length>1?'playlist='+ids.slice(1).join(',')+'&':'')+'autoplay=1&playsinline=1&rel=0'+(english(list[pos])?'&cc_load_policy=1&cc_lang_pref=en':'')+'&enablejsapi=1&origin='+encodeURIComponent(location.origin);};
function mount(){frame?.remove();ready=false;frame=document.createElement('iframe');frame.title='CoachVoice TV';frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.src=source();subs='';$('.cvt-screen').prepend(frame);
 api=window.cvEmbed.attach($('.cvt-screen'),{id:list[pos].id,list:true,plain:true,accept:id=>list.some(n=>n.id===id),on:info,fail:failed});}
// Trocar de canal reaproveita o mesmo player: no iPhone e iPad, isso mantém o som já liberado pelo toque.
function load(i){clearTimeout(timer);pos=i;const n=list[pos];if(!n){playing=false;cmd('stopVideo');const ch=channels[at],off=ch.yt&&data().items.some(x=>x.channel===ch.id);message(off?'Este canal só toca no YouTube':'Sem vídeos agora',off?'Use o botão “YouTube” ou passe para outro canal.':'Passe para outro canal ou tente de novo em instantes.');status('');paint();return;}
 message('');playing=false;time=n.start||0;status('Sintonizando…');const turn=++want;
 if(!frame||!ready)mount();else{api.id=n.id;api.channel=n.channel;api.failed='';cmd('loadPlaylist',[list.map(x=>x.id),pos,n.start||0]);}
 paint();timer=setTimeout(()=>{if(turn===want&&el&&!playing)status('Toque no vídeo para começar.');},6000);}
// Canais em inglês: pede a legenda em inglês ao player. Se o vídeo não tiver legenda, nada muda.
const english=n=>data().channels.find(c=>c.id===n?.channel)?.language==='en';
function captions(){const n=list[pos],on=english(n);if(!n||subs===n.id)return;if(on){cmd('loadModule',['captions']);cmd('setOption',['captions','track',{languageCode:'en'}]);}else if(subs)cmd('unloadModule',['captions']);subs=on?n.id:'';}
function info(i){ready=true;const v=i.videoData?.video_id,k=list[pos]?.id===v?pos:list.findIndex(n=>n.id===v);let changed=false;if(Number.isFinite(i.currentTime)&&(!v||k===pos))time=i.currentTime;if(k>=0&&i.videoData?.title&&list[k].title==='Vídeo do YouTube'){list[k].title=i.videoData.title;changed=true;}if(k>=0&&k!==pos){pos=k;changed=true;}
 if(typeof i.muted==='boolean'&&i.muted!==muted){muted=i.muted;changed=true;}
 if(Number.isInteger(i.playerState)){const now=i.playerState===1||i.playerState===3;if(i.playerState===1){captions();skips=0;hops=0;status('');clearTimeout(timer);}else if(i.playerState===2)status('Pausado');if(now!==playing){playing=now;changed=true;}if(i.playerState===0&&pos===list.length-1&&list.length>1)return load(0);}
 if(changed)paint();}
function failed(id){const k=list.findIndex(n=>n.id===id);if(k>=0)list.splice(k,1);else list.splice(pos,1);if(!list.length||++skips>4){if(dir&&++hops<=6)return zap(dir);list=[];return load(0);}status('Este vídeo só toca no YouTube. Passando para o próximo…');load(Math.min(Math.max(k,0),list.length-1)%list.length);}
function channel(i,first){at=(i+channels.length)%channels.length;skips=0;list=videosOf(channels[at]).slice(0,30);const k=first?list.findIndex(typeof first==='function'?first:n=>n.id===first):0;load(Math.max(0,k));if(!program)try{localStorage.setItem(LAST,channels[at].id);}catch{}
 const b=el.querySelectorAll('[data-ch]')[at];b?.scrollIntoView({block:'nearest',inline:'center'});}
const step=d=>{if(list.length)load((pos+d+list.length)%list.length);};
// As setas pulam canais sem nada para tocar no app; pela lista ainda dá para abrir qualquer um.
const zap=d=>{for(let k=1;k<channels.length;k++){const i=(at+d*k+channels.length*k)%channels.length;if(videosOf(channels[i]).length){dir=d;return channel(i);}}};
const act={up:()=>zap(1),down:()=>zap(-1),prev:()=>step(-1),next:()=>step(1),play:()=>{if(!list.length)return;if(playing){cmd('pauseVideo');playing=false;status('Pausado');}else{cmd('playVideo');status('');}paint();},mute:()=>{muted=!muted;cmd(muted?'mute':'unMute');paint();},note:()=>{const n=list[pos];if(!n||!window.cvBoard)return;const was=playing;cmd('pauseVideo');playing=false;paint();window.cvBoard.annotate(el,{id:n.id,title:T().title?.(n)||n.title,channel:n.channel,publisher:n.publisher,live:n.live,time},ok=>{if(was){cmd('playVideo');playing=true;}paint();const b=$('[data-r=note]');b.focus({preventScroll:true});if(ok){b.textContent='✓ Lance salvo';setTimeout(()=>{if(b.isConnected)b.textContent='✎ Anotar lance';},2500);}});},power:close};
function close(){if(!el)return;clearTimeout(timer);want++;document.removeEventListener('keydown',keys);el.remove();el=frame=api=null;program=null;list=[];playing=false;document.body.classList.remove('cvt-lock');document.querySelectorAll('[data-cvt-inert]').forEach(x=>{x.inert=false;x.removeAttribute('data-cvt-inert');});back?.focus?.({preventScroll:true});}
function keys(e){if(el?.querySelector('.cvb-sheet'))return;const k={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'prev',ArrowRight:'next',Escape:'power',m:'mute',M:'mute'}[e.key]||(e.key===' '&&!e.target.closest?.('button,a')?'play':'');if(!k)return;e.preventDefault();act[k]();}
const btn=(k,label,icon,text='')=>`<button type="button" data-r="${k}" aria-label="${label}">${icon}${text?`<span>${text}</span>`:''}</button>`;
function open(id,first){window.cvUnifiedStop?.();window.cvTVStop?.();if(el&&!program)close();const prog=program;close();program=prog;build();if(!window.cvEmbed||channels.length<2)return window.toast?.('Os canais ainda estão carregando. Tente de novo em instantes.');
 back=document.activeElement;const air=window.cvLive?.onAir?.()||new Set();el=document.createElement('div');el.id='cvt';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','CoachVoice TV');
 el.innerHTML=`<div class="cvt-main"><header><b class="cvt-num"></b><div><strong class="cvt-name"></strong><small class="cvt-status" role="status"></small></div>${btn('power','Desligar a TV',I.power,'Desligar')}</header>
 <div class="cvt-screen"><div class="cvt-msg" hidden></div></div>
 <div class="cvt-info"><b class="cvt-live" hidden>AO VIVO</b><strong class="cvt-title"></strong><small class="cvt-after"></small></div></div>
 <div class="cvt-remote" role="group" aria-label="Controle remoto"><div class="cvt-pad">${btn('up','Próximo canal',I.up,'Canal +')}${btn('prev','Vídeo anterior',I.prev)}${btn('play','Tocar',I.play)}${btn('next','Próximo vídeo',I.next)}${btn('down','Canal anterior',I.down,'Canal −')}</div>
 <div class="cvt-extra">${btn('note','Anotar lance','','✎ Anotar lance')}${btn('mute','Som',I.sound,'Sem som')}<a class="cvt-yt" target="_blank" rel="noopener noreferrer">YouTube ↗</a></div></div>
 <div class="cvt-guide" role="group" aria-label="Lista de canais">${channels.map((c,i)=>`<button type="button" data-ch="${i}"><i style="background:${c.color}">${esc(c.short)}</i><span>${String(i+1).padStart(2,'0')} · ${esc(c.name.replace(' · Globo',''))}</span>${air.has(c.id)?'<em>AO VIVO</em>':window.cvEmbed.channelOff(c.id)?'<small>YouTube ↗</small>':''}</button>`).join('')}</div>`;
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r)act[b.dataset.r]();else if(b.dataset.ch){dir=0;channel(Number(b.dataset.ch));}});
 [...document.body.children].forEach(x=>{if(!x.inert&&!/^(SCRIPT|STYLE|LINK)$/.test(x.tagName)){x.inert=true;x.setAttribute('data-cvt-inert','');}});document.body.append(el);document.body.classList.add('cvt-lock');document.addEventListener('keydown',keys);
 let start=id;if(start===undefined){try{start=localStorage.getItem(LAST)||'';}catch{start='';}}dir=0;hops=0;const i=channels.findIndex(c=>c.id===start);channel(i<0?0:i,first);$('[data-r=play]').focus({preventScroll:true});}
// Uma fila com nome (programa da grade, "Tocar tudo") entra como canal 01.
const play=(name,items,first)=>{program={name,list:items};open('',first);};
window.cvTVSet={open,play,close,isOpen:()=>Boolean(el)};
})();
