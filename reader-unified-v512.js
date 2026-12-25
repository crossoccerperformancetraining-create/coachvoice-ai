/* v5.13 — unified reader: a single cancellable playback generation, explicit completion. */
(() => {
 'use strict';
 const MODE_KEY='coachvoice-audio-mode-v512',POS_KEY='coachvoice-audio-position-v512';
 let active=null;
 const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
 const get=(k,f='')=>{try{return localStorage.getItem(k)??f;}catch{return f;}};
 const put=(k,v)=>{try{localStorage.setItem(k,String(v));}catch{}};
 const keyFor=text=>{let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);return `cv512:${(h>>>0).toString(16)}`;};
 function chunks(value,max=900){
   let remaining=clean(value),out=[];
   while(remaining.length>max){let cut=0;for(let i=Math.floor(max*.55);i<=max;i++)if(/\s/.test(remaining[i]||'')&&/[.!?;:]/.test(remaining[i-1]||''))cut=i;
     if(!cut)cut=remaining.lastIndexOf(' ',max);if(cut<=0)cut=max;
     out.push(remaining.slice(0,cut).trim());remaining=remaining.slice(cut).trim();}
   if(remaining)out.push(remaining);return out;
 }
 // O iPhone só libera som iniciado no toque, e a voz de IA demora alguns segundos. Por isso usamos um único
 // reprodutor e o liberamos com um trecho mudo no próprio toque; depois ele pode trocar de áudio sozinho.
 let shared=null,silentUrl='',unlocked=false;
 const sharedPlayer=()=>shared||(shared=new Audio());
 const silence=()=>{if(silentUrl)return silentUrl;const n=2400,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),t=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);return silentUrl=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));};
 const unlock=()=>{if(unlocked)return;try{const p=sharedPlayer();if(!p.paused&&p.src)return;p.src=silence();const r=p.play();r?.then?.(()=>{unlocked=true;window.coach5113Diagnostics?.record?.('som-liberado');},e=>{if(e?.name==='NotAllowedError')window.coach5113Diagnostics?.record?.('som-nao-liberado',e.name);else unlocked=true;});}catch{}};
 window.cvAudioUnlock=unlock;
 globalThis.document?.addEventListener?.('click',e=>{const b=e.isTrusted&&e.target?.closest?.('button,[role=button]');if(b&&/ouvir|escutar|iniciar jornal|jornal \+|tocar|▷|▶|🔊/i.test((b.textContent||'')+' '+(b.getAttribute('aria-label')||''))&&!/assistir/i.test(b.textContent||''))unlock();},true);
 window.cvUnifiedReaderInternals={chunks,keyFor};
 window.cvUnifiedStop=()=>active?.stop();
 // Ao trocar de aba, a leitura em andamento continua no mini player; as demais são encerradas.
 window.cvUnifiedLeave=()=>{if(!(window.cvReaderState&&active?.isPlaying()))active?.stop();};
 window.cvUnifiedPlaying=()=>Boolean(active?.isPlaying());
 window.cvUnifiedRead=async function(text,options={}){
   const segments=Array.isArray(options.segments)?options.segments.map(clean).filter(Boolean):null;
   const full=segments?.length?segments.join(' '):clean(text),box=options.container||document.body,profile=options.profile||'reading';if(!full)return;
   if(active?.box===box&&active.full===full&&active.profile===profile&&active.controls.isConnected){if(options.autoplay!==false)active.play();return active;}
   active?.dispose();
   const partSegments=[];const list=segments?.length?segments.flatMap((segment,i)=>chunks(segment).map(chunk=>{partSegments.push(i);return chunk;})):chunks(full);
   const position=POS_KEY+':'+keyFor(full),positionV2=position+(segments?.length?':studio-v1':':v513');
   const notifyPart=()=>{try{options.onPart?.(partSegments[index]??index,index,list.length);}catch{}};
   let fallback=false,keepDevice=false,lastFailure='',pausedInPlace=false,mediaStarted=false;let index=Math.max(0,Math.min(Number(get(positionV2,0))||0,list.length-1)),completed=false,playing=false,epoch=0,settle=null,blocked=false,selected=get(MODE_KEY,'gemini');
   const player=options.player||sharedPlayer();player.preload='auto';player.controls=true;
   const controls=document.createElement('div');controls.className='cv512-reader-controls';controls.innerHTML=`<div class="cv512-reader-buttons"><button type="button" data-action="play">▶ Ouvir</button><button type="button" data-action="prev">‹ Anterior</button><button type="button" data-action="next">Próxima ›</button><button type="button" data-action="stop">■ Pausar</button></div><label>Voz <select data-action="mode"><option value="gemini">Voz de IA · Gemini</option><option value="device">Voz do aparelho</option></select></label><label>Velocidade <select data-action="speed" aria-label="Velocidade"><option value="0.85">0,85×</option><option value="0.92">0,9×</option><option value="1">1×</option><option value="1.15">1,15×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option></select></label><progress max="${list.length}" value="${index}" aria-label="Progresso da leitura"></progress><p data-status role="status"></p><button type="button" class="cv670-help" data-action="help">Sem som? Testar o iPhone</button>`;
   const select=controls.querySelector('[data-action="mode"]');select.value=selected;
   // Velocidade para qualquer leitura; jornal e textos guardam preferências separadas.
   const RATES=[.85,.92,1,1.15,1.25,1.5],RATE_KEY=segments?.length?'cv512-studio-rate':'cv512-reading-rate';let studioRate=Number(get(RATE_KEY,''));
   if(!RATES.includes(studioRate)){studioRate=1;if(!segments?.length){let v=.92;try{v=Number(JSON.parse(get('coachvoice-v52-settings','{}')).voiceRate)||.92;}catch{}studioRate=RATES.reduce((x,y)=>Math.abs(y-v)<Math.abs(x-v)?y:x);}}
   const speedSelect=controls.querySelector('[data-action="speed"]');speedSelect.value=String(studioRate);speedSelect.onchange=()=>{studioRate=Number(speedSelect.value)||1;put(RATE_KEY,studioRate);player.playbackRate=studioRate;};player.playbackRate=studioRate;
   if(!options.player){player.hidden=true;controls.append(player);}
   if(box===document.body)box.append(controls);else box.after(controls);
   const update=message=>{controls.querySelector('[data-status]').textContent=message||`Parte ${index+1} de ${list.length}`;controls.querySelector('progress').value=completed?list.length:index;controls.querySelector('[data-action="play"]').textContent=pausedInPlace?'▶ Retomar do ponto atual':playing&&!blocked?'▶ Em reprodução':completed?'↻ Ouvir novamente':blocked?'▶ Liberar áudio':'▶ Ouvir / retomar';report();};
   // Estado para o mini player e a tela de bloqueio.
   const report=()=>window.cvReaderState?.({api:active?.controls===controls?active:null,title:options.title||'',part:options.partTitles?.[partSegments[index]??index]||'',index,total:list.length,device:selected==='device'||fallback,playing:playing&&!pausedInPlace&&!blocked,paused:pausedInPlace||blocked,completed,box,controls,player});
   const persist=()=>put(positionV2,index);
   function stop(){epoch++;playing=false;blocked=false;pausedInPlace=false;mediaStarted=false;const pending=settle;settle=null;pending?.('cancelled');player.pause();window.mentor531StopAudioPlayback?.();window.coach5112Voice?.stop();window.speechSynthesis?.cancel();persist();update(`Pausada na parte ${index+1} de ${list.length}.`);}
   function pause(){if(selected==='gemini'&&playing&&mediaStarted&&!blocked){player.pause();pausedInPlace=true;persist();update(`Voz de IA pausada · parte ${index+1} de ${list.length}.`);return;}stop();}
   function dispose(){stop();controls.remove();if(active?.controls===controls)active=null;window.cvReaderState?.(null);}
   async function part(turn){
     notifyPart();
     if(selected==='device'||fallback){
       if(window.coach5112Voice?.canSpeak?.())return window.coach5112Voice.speak(list[index],{lang:options.language||'pt-BR',rate:studioRate*.95,onStatus:m=>{if(turn===epoch)update((fallback&&lastFailure?lastFailure+' ':'')+m+' Sem som? Desative o modo Silencioso e aumente o volume.');}});
       return new Promise(resolve=>{if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return resolve('error');settle=resolve;const u=new SpeechSynthesisUtterance(list[index]);u.lang=options.language||'pt-BR';u.rate=.95*studioRate;u.onend=()=>resolve('completed');u.onerror=()=>resolve('error');window.speechSynthesis.speak(u);});
     }
     if(!window.mentor531PlayAudio)return 'error';
     return new Promise(resolve=>{let done=false;const finish=result=>{if(done)return;done=true;resolve(result);};settle=finish;
       window.mentor531PlayAudio(list[index],{timeout:22000,player,box:controls,language:options.language||'pt-BR',profile,voice:options.segmentVoices?.[partSegments[index]??index],onStatus:m=>{if(turn===epoch)update(`Parte ${index+1}/${list.length} · ${m}`);},onStart:()=>{if(turn===epoch){blocked=false;pausedInPlace=false;mediaStarted=true;player.playbackRate=studioRate;update();if(index+1<list.length)window.mentor531PrefetchAudio?.(list[index+1],{language:options.language||'pt-BR',profile,voice:options.segmentVoices?.[partSegments[index+1]??index+1]});}},onEnded:()=>finish('completed'),onError:()=>finish('error'),onCancelled:()=>{if(turn!==epoch)return;epoch++;playing=false;blocked=false;pausedInPlace=false;mediaStarted=false;settle=null;persist();update('Pausada: outro áudio começou.');finish('cancelled');},onBlocked:()=>{if(turn===epoch){blocked=true;player.hidden=false;update('Safari bloqueou o início. Toque em Liberar áudio para continuar esta parte.');}}}).catch(e=>{if(turn===epoch)lastFailure=e?.code==='missing_gemini_api_key'?'Voz de IA desligada: este endereço está sem a chave do Gemini.':e?.message||'Voz de IA indisponível.';finish(e?.status===429?'limit':'error');});
     });
   }
   async function play(){
     if(playing){if(blocked||pausedInPlace){try{await player.play();}catch{update('Toque novamente para liberar o áudio.');}}return;}
     if(completed){index=0;completed=false;persist();}
     lastFailure='';if(!keepDevice)fallback=false;keepDevice=false;playing=true;let limitTries=0;const turn=++epoch;update();
     while(turn===epoch&&index<list.length){const result=await part(turn);if(turn!==epoch)return;settle=null;blocked=false;pausedInPlace=false;mediaStarted=false;
       // Limite de uso da voz de IA: aguarda e repete a mesma parte antes de trocar de voz.
       if(result==='limit'&&limitTries<2){limitTries++;const wait=limitTries===1?15:25;await new Promise(done=>{settle=()=>{clearInterval(tick);done();};let left=wait;const show=()=>update(`A voz de IA atingiu o limite de uso. Nova tentativa em ${left} s…`);show();const tick=setInterval(()=>{if(--left<=0||turn!==epoch){clearInterval(tick);done();}else show();},1000);});if(turn!==epoch)return;settle=null;continue;}
       // Se a voz de IA falhar, a leitura segue com a voz do aparelho em vez de parar.
       if((result==='error'||result==='limit')&&selected==='gemini'&&!fallback&&window.coach5112Voice?.canSpeak?.()){fallback=true;update('Voz de IA indisponível agora. Continuando com a voz do aparelho.');continue;}
       if(result!=='completed'){playing=false;persist();
         // O iPhone pode exigir um toque para liberar a voz do aparelho: o próximo toque já usa essa voz.
         if(fallback&&result==='blocked'){keepDevice=true;update('A voz de IA está indisponível. Toque em ▶ para ouvir com a voz do aparelho.');return;}
         update((lastFailure?lastFailure+' ':'')+'Áudio interrompido nesta parte. Retome ou altere a voz.');return;}
       if(index===list.length-1){completed=true;playing=false;index=0;persist();update('Leitura concluída.');options.onComplete?.();return;}
       index++;limitTries=0;persist();update();
     }
   }
   const help=controls.querySelector('[data-action="help"]');if(help)help.onclick=()=>window.cvAudioHelp?.();
   controls.querySelector('[data-action="play"]').onclick=play;
   controls.querySelector('[data-action="stop"]').onclick=pause;
   for(const [action,delta] of [['prev',-1],['next',1]])controls.querySelector(`[data-action="${action}"]`).onclick=()=>{const was=playing&&!blocked&&!pausedInPlace;stop();completed=false;index=Math.min(list.length-1,Math.max(0,index+delta));persist();update();if(was)play();else notifyPart();};
   select.onchange=()=>{stop();selected=select.value;put(MODE_KEY,selected);update('Voz alterada. Retome a leitura.');};
   active={box,full,profile,controls,stop,dispose,play,pause,step:d=>controls.querySelector(`[data-action="${d<0?'prev':'next'}"]`).onclick(),isPlaying:()=>playing,parts:list.length};update();if(options.autoplay!==false)play();else notifyPart();return active;
 };
})();


