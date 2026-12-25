/* CoachVoice v5.11: reliable playback, cancel-safe callbacks and selection-aware cache. */
(()=>{
 'use strict';
 let sequence=0,controller=null,active=null,cancelled=null;
 const pending=new Map();
 const cache=new Map();
 const defaultPlayer=()=>document.getElementById('mentor531Player');
 const recovery=()=>{let button=document.getElementById('cv5111GlobalHear');if(button)return button;
   button=document.createElement('button');button.type='button';button.id='cv5111GlobalHear';button.className='cv5111-voice-recovery';button.textContent='🔊 Ouvir resposta (toque para liberar no iPhone)';
   button.setAttribute('aria-label','Ouvir resposta do Mentor');button.onclick=()=>active?.play().catch(()=>{});
   document.body.append(button);return button;};
 const showRecovery=visible=>{const b=visible?recovery():document.getElementById('cv5111GlobalHear');b?.classList.toggle('is-visible',Boolean(visible));};
 const stop=()=>{
   const notifyCancel=cancelled;cancelled=null;
   sequence++;controller?.abort();controller=null;showRecovery(false);
   for(const a of [active,defaultPlayer()])if(a){try{a.pause();a.currentTime=0;}catch{}a.onended=null;a.onerror=null;a.onplay=null;}
   notifyCancel?.();
 };
 const settings=options=>[['male','female','auto'].includes(options.voice)?options.voice:(localStorage.getItem('coachvoice-voice')||'auto'),options.language||'pt-BR',options.profile||'conversation'];
 const remember=(id,blob)=>{const url=URL.createObjectURL(blob);cache.set(id,url);while(cache.size>8){const first=cache.keys().next().value,old=cache.get(first);cache.delete(first);URL.revokeObjectURL(old);}return url;};
 // Prepara um único trecho seguinte enquanto o atual toca. Falhas são silenciosas: o trecho é pedido de novo na sua vez.
 window.mentor531PrefetchAudio=(text,options={})=>{
   const value=String(text||'').trim();if(!value||value.length>3000||pending.size)return;
   const [voice,language,profile]=settings(options),id=JSON.stringify([voice,language,profile,value]);if(cache.has(id))return;
   const task=(async()=>{const request=new AbortController(),timeout=setTimeout(()=>request.abort(),20000);
     try{const r=await fetch('/api/mentor-voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:value,voice,language,profile}),signal:request.signal});if(!r.ok)return;const blob=await r.blob();if(blob.size&&/^audio\//.test(blob.type))remember(id,blob);}
     catch{}finally{clearTimeout(timeout);pending.delete(id);}})();
   pending.set(id,task);return task;
 };
 window.mentor531StopAudioPlayback=stop;
 window.mentor531PlayAudio=async(text,options={})=>{
   stop();const thisTurn=sequence,audio=options.player||defaultPlayer();active=audio;
   if(!audio)throw Error('Reprodutor indisponível.');
   const value=String(text||'').trim();if(!value)throw Error('Resposta vazia.');if(value.length>3000)throw Error('Texto longo: use o leitor por partes para não cortar a resposta.');
   cancelled=options.onCancelled||null;
   const [voice,language,profile]=settings(options);
   const id=JSON.stringify([voice,language,profile,value]);const notify=options.onStatus||(()=>{});
   try{
     if(pending.has(id)){notify('Preparando a próxima parte…');await pending.get(id);if(thisTurn!==sequence)return;}
     let url=cache.get(id);
     if(url){cache.delete(id);cache.set(id,url);}else{
       notify('Gerando voz '+(voice==='male'?'masculina':voice==='female'?'feminina':'selecionada')+'…');
       const request=new AbortController();controller=request;
       const timeout=setTimeout(()=>request.abort(),options.timeout||52000);
       let response;
       try{response=await fetch('/api/mentor-voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:value,voice,language,profile}),signal:request.signal});}
       catch(e){if(e?.name==='AbortError'&&thisTurn===sequence){const slow=Error('A voz de IA demorou demais para responder.');slow.code='timeout';throw slow;}throw e;}
       finally{clearTimeout(timeout);}
       if(!response.ok){const data=await response.json().catch(()=>({}));const error=Error(data.error||'Falha do Gemini TTS ('+response.status+').');error.status=response.status;error.code=data.code||String(response.status);throw error;}
       const blob=await response.blob();if(thisTurn!==sequence)return;
       if(!blob.size||!/^audio\//.test(blob.type))throw Error('Resposta de áudio inválida.');
       url=remember(id,blob);
     }
     if(thisTurn!==sequence)return;
     controller=null;audio.src=url;
     let speed=.92;try{const prefs=JSON.parse(localStorage.getItem('coachvoice-v52-settings')||'{}');speed=Number(prefs.voiceRate)||.92;}catch{}
     audio.playbackRate=Math.min(1.25,Math.max(.75,speed));
     const box=options.box||document.getElementById('mentor531PlayerBox');if(box){box.hidden=false;box.classList.remove('hidden');}
     audio.onplay=()=>{if(thisTurn!==sequence)return;showRecovery(false);notify('Reproduzindo voz de IA…');options.onStart?.();};
     audio.onended=()=>{if(thisTurn!==sequence)return;cancelled=null;showRecovery(false);notify('Resposta concluída.');options.onEnded?.();};
     audio.onerror=()=>{if(thisTurn!==sequence)return;if(!options.player)showRecovery(true);notify('Erro de reprodução. Toque em ouvir novamente.');options.onError?.();};
     try{await audio.play();}catch{if(thisTurn===sequence){if(!options.player)showRecovery(true);notify('Toque em ▶ para ouvir a resposta no iPhone.');options.onBlocked?.();}}
   }catch(e){if(thisTurn!==sequence)return;controller=null;cancelled=null;notify(e.message||'Áudio indisponível.');window.coach5113Diagnostics?.record?.('prime-tts',`${e.status||'rede'} ${e.code||''}`);throw e;}
 };
})();
