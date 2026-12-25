/* PRIME 6.6.3 — mini player: a leitura continua ao trocar de aba e responde à tela de bloqueio. */
(()=>{'use strict';
// Nestas áreas o treinador fala ou ouve exercícios: a leitura é encerrada para não competir com o microfone.
const PRACTICE=new Set(['mentor','conversations','daytoday','coachprep','matchday','team','practice','languages','english','spanish','oratory','interviews','leadership','gamemodel','studio','lessonDetail','technical']);
const ICON={play:'M8 4l13 8-13 8z',pause:'M8 5v14M16 5v14',prev:'M18 5l-9 7 9 7zM6 5v14',next:'M6 5l9 7-9 7zM18 5v14',close:'M6 6l12 12M18 6 6 18'};
const svg=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+ICON[n]+'"/></svg>';
let bar,state=null,seen=false,observer=null,watched=null,dismissed=false;
const el=k=>bar.querySelector('[data-mini="'+k+'"]');
const pageOf=box=>box?.closest?.('.page');
const titleOf=s=>s.title||pageOf(s.box)?.querySelector('h2')?.textContent?.trim()||'Leitura';
function build(){
 bar=document.createElement('section');bar.id='cv663-mini';bar.hidden=true;bar.setAttribute('aria-label','Áudio em reprodução');
 bar.innerHTML='<button type="button" data-mini="open"><strong></strong><small></small></button><button type="button" data-mini="prev" aria-label="Parte anterior">'+svg('prev')+'</button><button type="button" data-mini="toggle"></button><button type="button" data-mini="next" aria-label="Próxima parte">'+svg('next')+'</button><button type="button" data-mini="close" aria-label="Encerrar áudio">'+svg('close')+'</button><i></i>';
 document.body.append(bar);
 el('open').onclick=()=>{const p=pageOf(state?.box);if(!p)return;if(!p.classList.contains('active'))window.go?.(p.id);state.controls.scrollIntoView({block:'center'});};
 el('toggle').onclick=toggle;el('prev').onclick=()=>state?.api?.step(-1);el('next').onclick=()=>state?.api?.step(1);
 el('close').onclick=()=>{dismissed=true;window.cvUnifiedStop?.();draw();};
}
function toggle(){if(!state?.api)return;dismissed=false;state.playing?state.api.pause():state.api.play();}
function watch(controls){if(watched===controls)return;watched=controls;observer?.disconnect();seen=false;if(!controls||!window.IntersectionObserver)return;observer=new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;draw();},{threshold:.4});observer.observe(controls);}
function draw(){
 if(!bar)return;const live=state&&(state.playing||state.paused||state.started)&&!state.completed&&!dismissed&&pageOf(state.box)&&!PRACTICE.has(document.querySelector('.page.active')?.id);
 bar.hidden=!live||seen||Boolean(window.cvPanorama?.visible?.());document.body.classList.toggle('cv663-has-mini',!bar.hidden);if(!live)return;
 el('open').querySelector('strong').textContent=state.part||titleOf(state);
 el('open').querySelector('small').textContent=(state.part?titleOf(state)+' · ':'')+(state.total>1?(state.index+1)+' de '+state.total:state.playing?'Tocando':'Pausado');
 el('toggle').innerHTML=svg(state.playing?'pause':'play');el('toggle').setAttribute('aria-label',state.playing?'Pausar':'Continuar');
 el('prev').hidden=el('next').hidden=state.total<2;el('prev').disabled=!state.index;el('next').disabled=state.index>=state.total-1;
 bar.querySelector('i').style.width=((state.index+(state.playing?.5:0))/state.total*100)+'%';
}
function lockScreen(){
 const m=navigator.mediaSession;if(!m)return;
 try{
  // A voz do aparelho não passa pelo reprodutor de mídia; anunciar uma sessão poderia disputar o som.
  if(!state||state.completed||state.device){m.playbackState='none';m.metadata=null;return;}
  m.metadata=new MediaMetadata({title:state.part||titleOf(state),artist:'CoachVoice PRIME',album:titleOf(state),artwork:[{src:'/icon-512.png',sizes:'512x512',type:'image/png'}]});
  m.playbackState=state.playing?'playing':'paused';
  const set=(n,f)=>{try{m.setActionHandler(n,f);}catch{}};
  set('play',()=>state?.api?.play());set('pause',()=>state?.api?.pause());
  set('previoustrack',state.index?()=>state?.api?.step(-1):null);set('nexttrack',state.index<state.total-1?()=>state?.api?.step(1):null);
 }catch{}
}
// Divide um roteiro em blocos de fala e alterna as vozes; a escolha é a mesma do jornal.
window.cvPodcastOptions=(title,script,options={})=>{
 const blocks=[];for(const p of String(script||'').split(/\n+/).map(x=>x.replace(/[*#_]{1,3}/g,'').trim()).filter(Boolean)){const last=blocks.at(-1);if(last&&last.length+p.length<620)blocks[blocks.length-1]=last+'\n'+p;else blocks.push(p);}
 const segments=[title+'.'+(blocks.length?'\n'+blocks.shift():''),...blocks];let duo=true;try{duo=JSON.parse(localStorage.getItem('cv663-duo')??'true')!==false;}catch{}
 return {language:'pt-BR',profile:'podcast',title,segments,segmentVoices:duo?segments.map((_,i)=>i%2?'female':'male'):undefined,...options};
};
window.cvMiniRefresh=()=>draw();window.cvMiniDismiss=()=>{dismissed=true;draw();};
window.cvReaderState=next=>{
 const same=next&&state&&next.controls===state.controls;
 // A primeira notificação ocorre antes de o leitor existir; mantemos o controle já conhecido.
 state=next?{...next,api:next.api||(same?state.api:null),started:next.playing||next.paused||(same&&state.started)}:null;
 if(state?.playing)dismissed=false;watch(state?.controls||null);draw();lockScreen();
};
// TV: os vídeos vêm primeiro; séries ficam em Podcast IA e o histórico completo no fim da página.
function arrangeTV(){const p=document.getElementById('prime-media'),s=document.getElementById('cv62-media'),studio=document.getElementById('cv517-studio'),hub=document.getElementById('cv66-media-hub');if(!p)return;if(s&&studio&&s.parentElement!==studio)studio.append(s);if(hub&&p.lastElementChild!==hub)p.append(hub);}
function start(){
 build();arrangeTV();
 const go=window.go;window.go=function(id){const r=go.apply(this,arguments);if(id==='prime-media')arrangeTV();if(PRACTICE.has(id))window.cvUnifiedStop?.();draw();return r;};
 const open=window.coach54OpenSession;if(open)window.coach54OpenSession=function(){window.cvUnifiedStop?.();return open.apply(this,arguments);};
 const media=navigator.mediaDevices;if(media?.getUserMedia){const get=media.getUserMedia.bind(media);media.getUserMedia=c=>{window.cvUnifiedStop?.();return get(c);};}
}
if(document.readyState==='complete')start();else window.addEventListener('load',start);
})();
