(() => {
'use strict';
const K={projects:'coachvoice-projects-v54',prefs:'coachvoice-session-prefs-v54',sessions:'coachvoice-sessions-v54',draft:'coachvoice-session-draft-v54',examples:'coachvoice-examples-v54'};
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??f;}catch{return f;}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{notify('O armazenamento está cheio. Exporte seu backup antes de continuar.');return false;}};
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>window.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
const day=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const notify=t=>window.toast?.(t),identity=()=>window.getCoachIdentity?.()||{name:'Coach'};
const projects=()=>read(K.projects,{active:'',items:[]});
const activeProject=()=>{const db=projects();return db.items.find(p=>p.id===db.active)||null;};
window.coach54Context=()=>{const p=activeProject();if(!p)return null;return {id:p.id,name:p.name,season:p.season,competition:p.competition,competitionWatch:p.competitionWatch||null,division:p.division,group:p.group,competitionStart:p.competitionStart,preseasonStart:p.preseasonStart,stage:p.stage,objective:p.objective,model:p.model,squad:p.squad,staff:p.staff,structure:p.structure,process:p.process,source:p.source,verifiedAt:p.verifiedAt,dataStatus:p.dataStatus,memory:(p.memory||[]).slice(-10).map(m=>({text:m.text,day:m.day}))};};
const AREAS={
  mentor:{title:'Mentor IA',goal:'Organizar uma decisão e conversar com continuidade.',scenarios:['Conversa livre','Decisão difícil','Conversa com capitão','Reunião com diretoria']},
  daytoday:{title:'Dia a Dia',goal:'Conversar sobre sua rotina, com espaço para concluir.',scenarios:['Conversa do dia','Planejar uma prioridade','Retomar uma pendência']},
  english:{title:'Inglês do treinador',goal:'Falar com clareza em situações reais do futebol.',lang:'en-US',scenarios:['Apresentação ao elenco','Orientar um exercício','Conversar com jogador','Entrevista pós-jogo']},
  spanish:{title:'Espanhol do treinador',goal:'Praticar espanhol em situações do campo e da gestão.',lang:'es-ES',scenarios:['Apresentação ao elenco','Orientar um exercício','Conversar com jogador','Entrevista pós-jogo']},
  oratory:{title:'Oratória',goal:'Treinar uma ideia principal, pausas e um fechamento claro.',scenarios:['Mensagem antes do treino','Fala de intervalo','Apresentação profissional','Explicar uma decisão']},
  studio:{title:'Estúdio de vídeo',goal:'Revisar enquadramento, postura visível e estrutura da fala.',video:true,scenarios:['Apresentação profissional','Entrevista','Explicação tática','Mensagem ao elenco']},
  interviews:{title:'Entrevistas',goal:'Responder diretamente, proteger o grupo e explicar o próximo passo.',scenarios:['Pós-jogo','Chegada ao clube','Resultados negativos','Planejamento da temporada']},
  leadership:{title:'Liderança',goal:'Praticar escuta, critérios claros e um acordo revisável.',scenarios:['Reserva insatisfeito','Conversa com capitão','Alinhar a comissão','Reunião com diretoria']},
  gamemodel:{title:'Modelo de jogo',goal:'Traduzir sua ideia em ações observáveis para os jogadores.',scenarios:['Pressão e recuperação','Organização defensiva','Transição ofensiva','Saída de bola']},
  library:{title:'Biblioteca de situações',goal:'Ensaiar situações e guardar exemplos do seu trabalho.',scenarios:['Pressão e recuperação','Gestão do grupo','Comunicação de uma decisão','Conversa difícil']},
  daily:{title:'CoachDay',goal:'Preparar uma prioridade respeitando os horários do seu dia.',scenarios:['Antes do treino','Preparar reunião','Organizar o dia','Revisão pós-treino']},
  dashboard:{title:'Preparação rápida',goal:'Preparar o próximo compromisso em poucos minutos.',scenarios:['Próximo compromisso','Treino','Reunião','Jogo']},
  coachprep:{title:'CoachPrep',goal:'Ensaiar uma fala alinhada à fase e ao objetivo da equipe.',scenarios:['Pré-temporada','Apresentação ao elenco','Reunião técnica','Pré-jogo']},
  matchday:{title:'Dia de jogo',goal:'Escolher poucas mensagens ligadas ao plano da partida.',scenarios:['Pré-jogo','Intervalo','Pós-jogo','Entrevista']},
  tracks:{title:'Formação completa',goal:'Praticar o objetivo da semana e comparar tentativas.',scenarios:['Identidade de trabalho','Comunicação','Gestão de conflitos','Simulação profissional']},
  languages:{title:'Idiomas',goal:'Praticar uma situação real em inglês ou espanhol.',lang:'en-US',scenarios:['Apresentação ao elenco','Orientar um exercício','Entrevista pós-jogo']},
  practice:{title:'Treino guiado',goal:'Treinar uma fala e refazer com uma melhoria concreta.',scenarios:['Oratória','Entrevista','Liderança','Modelo de jogo']},
  lessonDetail:{title:'Prática da aula',goal:'Praticar o objetivo desta aula.',scenarios:['Prática da aula','Repetição orientada']}
};
// V6.3.2: guided study is opt-in by context, never a hidden change to free mentoring.
const GUIDED_AREAS=new Set(['english','spanish','languages','lessonDetail','oratory','studio','interviews','leadership','gamemodel','library','tracks','practice','coachprep','matchday']);
function studyMode(area,options={}){
  if(['guided','free','mentor','questions'].includes(options.conversationMode))return options.conversationMode;
  if(options.studyContext?.purpose==='simulation')return 'free';
  return options.guidedStudy||GUIDED_AREAS.has(area)||options.studyContext?.purpose==='study'?'guided':'free';
}
const topicText=(value,max=180)=>String(value||'').replace(/\s+/g,' ').trim().slice(0,max);
function guidedOpening({area,scenario,goal,language,level,options={}},name='Coach'){
  const meta=options.guidedStudy||{},topic=topicText(meta.title||options.studyContext?.title||scenario||goal||'desenvolvimento profissional'),target=topicText(options.target,240);
  const lang=String(language||'pt-BR');
  const intro=`Olá, ${!name||name==='Coach'?'professor Adriano':name}! Estudo de hoje: ${topic}. `;
  if(lang.startsWith('en')||lang.startsWith('es')){
    const en=lang.startsWith('en');
    const exercise=target||(en?(scenario?.toLowerCase().includes('exercício')?'Keep the ball moving.':scenario?.toLowerCase().includes('entrevista')?'We will improve as a team.':'I want us to play as a team.'):(scenario?.toLowerCase().includes('exercício')?'Mantenemos el balón en movimiento.':scenario?.toLowerCase().includes('entrevista')?'Vamos a mejorar como equipo.':'Quiero que juguemos como equipo.'));
    return [{text:intro+'Hoje vamos praticar uma frase útil do futebol, entender seu significado e depois aplicá-la. Ouça e repita a frase abaixo; vamos corrigir uma coisa por vez.',lang:'pt-BR'},{text:exercise,lang}];
  }
  const focus=(topic+' '+area+' '+(meta.kind||'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  let lesson='Vamos aplicar uma ideia de cada vez. Primeira pergunta: em uma situação concreta do seu trabalho, como você aplicaria '+topic+'?';
  if(/oratoria|diccao|comunicacao|discurso|apresentacao|studio|audiovisual|video.*fala/.test(focus))lesson='Vamos trabalhar dicção, pausas e clareza. Imagine sua apresentação oficial no ECUS. Primeira pergunta: o que o torcedor pode esperar da sua equipe nesta temporada? Responda em até 60 segundos.';
  else if(/entrevista|imprensa|coletiva|media training/.test(focus))lesson='Vamos praticar uma resposta direta, com responsabilidade e uma ação concreta. Eu serei o jornalista e depois darei uma melhoria. Primeira pergunta: qual identidade de jogo você deseja transmitir nesta temporada?';
  else if(/elenco|lideranca|gestao|comissao/.test(focus))lesson='Vamos trabalhar critérios claros, escuta e compromisso coletivo. Para começar: como você explicaria ao grupo uma decisão relacionada a esse tema, de maneira justa e objetiva?';
  else if(/fisic|carga|microciclo|pre.temporada|amistoso/.test(focus))lesson='Vamos relacionar o objetivo do treino com carga, recuperação e calendário real da equipe. Primeira pergunta: qual seria a prioridade na primeira semana da pré-temporada e como você acompanharia a resposta do elenco?';
  else if(/adversario|serie a4|radar|noticia/.test(focus))lesson='Em análise de futebol, vamos separar observação, hipótese e confirmação. Escolha uma equipe ou informação que tenha fonte e data; qual comportamento ou dado você quer verificar primeiro?';
  else if(/tatica|jogo|transicao|pressao|bolas paradas|metodologia|treino|ofensiva|defensiva/.test(focus))lesson='Vamos traduzir o princípio em comportamento observável, exercício e critério de avaliação. Qual ação dos jogadores você quer ver no campo quando esse princípio aparecer?';
  else if(/livro|leitura|audiobook|mestre|reflexao|devocional|podcast/.test(focus))lesson='Vamos extrair uma ideia do material selecionado sem atribuir ao autor o que não está disponível. Se houver trecho ou anotação, use-o como referência. Qual ideia do tema você considera mais aplicável ao seu trabalho?';
  if(meta.opening){const original=topicText(meta.opening,450);if(original.includes('?'))lesson=original;else if(/diccao|oratoria|comunicacao|discurso|apresentacao|studio/.test(focus))lesson=original+' Primeira pergunta: o que o torcedor pode esperar da sua equipe nesta temporada?';else lesson=original+' Primeira atividade: responda com um exemplo concreto do seu trabalho.';}
  return [{text:intro+lesson,lang:'pt-BR'}];
}
window.cv632Study={mode:studyMode,opening:guidedOpening};
let s=null,rec=null,stream=null,audioCtx=null,analyser=null,vadTimer=null,maxTimer=null,clock=null,wake=null,mediaUrls=[],mediaBlobs=[],recordSeconds=0,recordStart=0,pauseStart=0,pausedMillis=0,recordKind='audio',audioRecorder=null,audioChunks=[],generation=0,visualFrames=[],frameTimer=null,lastFocus=null;
function mediaDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('coachvoice-sessions-media-v54',1);req.onupgradeneeded=()=>req.result.createObjectStore('media',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function mediaPut(record){const db=await mediaDB();try{await new Promise((resolve,reject)=>{const tx=db.transaction('media','readwrite');tx.objectStore('media').put(record);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}finally{db.close();}}
async function mediaGet(id){const db=await mediaDB();try{return await new Promise((resolve,reject)=>{const req=db.transaction('media').objectStore('media').get(id);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}finally{db.close();}}
function template(){
  const el=document.createElement('dialog');el.id='cv54Session';el.className='cv54-dialog';el.setAttribute('aria-labelledby','cv54Title');
  el.innerHTML=`<header class="cv54-head"><div><span class="cv54-kicker">SESSÃO DO TREINADOR</span><h2 id="cv54Title"></h2><small id="cv54Identity"></small></div><button type="button" id="cv54Close">Fechar</button></header><div class="cv54-body"><div class="cv54-setup" id="cv54Setup"><div class="cv54-grid"><label class="cv54-field">Situação<select id="cv54Scenario"></select></label><label class="cv54-field">Forma de conversar<select id="cv54Capture"><option value="continuous">Contínua · envio após uma pausa na fala</option><option value="manual">Manual · você escolhe quando enviar</option><option value="text">Texto · sem microfone</option></select></label><label class="cv54-field">Idioma da prática<select id="cv54Language"><option value="pt-BR">Português</option><option value="en-US">Inglês americano</option><option value="en-GB">Inglês britânico</option><option value="es-ES">Espanhol da Espanha</option><option value="es-MX">Espanhol latino-americano</option></select></label><label class="cv54-field">Voz da sessão<select id="cv65SessionVoice"><option value="gemini">IA · Gemini</option><option value="device">Voz do aparelho</option><option value="text">Somente texto</option></select></label><label class="cv54-field">Nível / pressão<select id="cv54Level"></select></label><label class="cv54-field cv54-full">Objetivo desta sessão<textarea id="cv54Goal" maxlength="700"></textarea></label></div><div class="cv54-tools"><label><input type="checkbox" id="cv54UseTeam">Usar projeto da equipe</label><label><input type="checkbox" id="cv54Video">Gravar vídeo</label><label><input type="checkbox" id="cv54Autovoice" checked>Resposta automática em áudio</label></div><p class="cv54-muted" id="cv54SetupNote">A conversa contínua envia a fala após cerca de 2 segundos de silêncio. Em campo barulhento, prefira o modo manual.</p><div id="cv54ProjectLine" class="cv54-project-line"></div></div><div id="cv54LiveContext" class="cv54-project-line" hidden></div><div id="cv54Status" class="cv54-status" role="status" aria-live="polite"><span class="cv54-dot"></span><span id="cv54StatusText">Pronto para iniciar.</span><strong id="cv54Time" style="margin-left:auto">00:00</strong></div><button id="cv5116ResumeCoach" class="outline cv5116-resume" type="button" hidden>↻ Continuar resposta do Coach</button><button id="cv5114RetryAudio" class="outline cv5114-retry" type="button" hidden>↻ Reenviar gravação salva</button><div id="cv54VideoWrap" class="cv54-video-wrap hidden"><video id="cv54Preview" muted playsinline autoplay></video><div class="cv54-video-guide"></div></div><div id="cv54Log" class="cv54-log" aria-live="polite" aria-label="Conversa da sessão"></div><div id="cv65VoiceChoice" class="cv54-tools" hidden><button id="cv65RetryVoice" class="outline">Tentar mesma voz</button><button id="cv65SwitchVoice" class="outline">Usar voz do aparelho</button><button id="cv65TextVoice" class="outline">Continuar por texto</button></div><div id="cv54PlaybackBox" hidden><audio id="cv54Audio" class="cv54-player" controls playsinline preload="metadata"></audio></div><div class="cv54-tools"><button class="outline" id="cv54Repeat">Repetir resposta</button><button class="outline" id="cv54HearExample">Ouvir exemplo</button><button class="outline" id="cv54RetryAudio" hidden>Reenviar gravação</button><button class="outline" id="cv54RetryAI" hidden>Tentar resposta novamente</button></div><label class="cv54-field">Escrever ou corrigir sua fala<textarea id="cv54Text" placeholder="Você também pode conversar por texto." maxlength="3000"></textarea></label><div class="cv54-actions"><button class="secondary" id="cv54SendText">Enviar texto</button><button class="outline" id="cv54SendAudio">Enviar fala</button></div><div class="cv54-controls"><button class="primary" id="cv54Start">Iniciar sessão</button><button class="secondary" id="cv54Pause" disabled>Pausar</button><button class="cv54-end" id="cv54End" disabled>Finalizar</button></div><div id="cv54Review" class="cv54-review" hidden></div></div>`;
  document.body.append(el);el.addEventListener('cancel',e=>{e.preventDefault();close();});
  $('cv65RetryVoice').onclick=()=>changeVoice(s?.voiceMode||'gemini');$('cv65SwitchVoice').onclick=()=>changeVoice(s?.voiceMode==='device'?'gemini':'device');$('cv65TextVoice').onclick=()=>changeVoice('text');$('cv54Close').onclick=close;$('cv54Start').onclick=start;$('cv54Pause').onclick=pause;$('cv54End').onclick=finish;$('cv54SendAudio').onclick=()=>stopRecording(true);$('cv54SendText').onclick=sendText;$('cv54Repeat').onclick=()=>repeat(false);$('cv54HearExample').onclick=()=>repeat(true);$('cv54RetryAudio').onclick=retryAudio;$('cv5114RetryAudio').onclick=retryAudio;$('cv54RetryAI').onclick=()=>respond();$('cv5116ResumeCoach').onclick=()=>respond();
  $('cv54Audio').addEventListener('play',()=>{if(s?.blockedSpeech){s.blockedSpeech=null;setStatus('IA respondendo…','speaking');}});
  $('cv54UseTeam').onchange=projectLine;$('cv54Video').onchange=()=>{if($('cv54Video').checked)$('cv54Capture').value='manual';};
}
function setStatus(text,state='ready'){if(!s)return;$('cv54StatusText').textContent=text;$('cv54Status').dataset.state=state;}
function setPhase(phase){if(!s)return;s.phase=phase;const busy=['opening','processing','thinking','speaking','finishing'].includes(phase);$('cv54Start').disabled=!['ready','idle','paused','error'].includes(phase)||s.finished;$('cv54Start').textContent=phase==='paused'?'Continuar':s.started?'Continuar':'Iniciar sessão';$('cv54Pause').disabled=!s.started||s.finished||phase==='paused'||phase==='ready';$('cv54End').disabled=!s.started||s.finished||phase==='finishing';$('cv54SendAudio').disabled=phase!=='recording';$('cv54SendText').disabled=busy||phase==='recording'||s.finished;$('cv54Repeat').disabled=!s.lastResponse||busy||phase==='recording';$('cv54HearExample').disabled=!s.lastExample||busy||phase==='recording';$('cv54Setup').querySelectorAll('input,select,textarea').forEach(e=>e.disabled=s.started);}
function projectLine(){const p=activeProject(),use=$('cv54UseTeam').checked;$('cv54ProjectLine').textContent=use&&p?`${p.name} · ${p.season||'temporada a definir'} · ${p.stage||'fase a definir'} · ${p.dataStatus==='confirmed'?'Dados confirmados por você':'Dados em elaboração'}`:'Prática geral: o contexto da equipe não será enviado.';}
function currentRoute(){return document.querySelector('section.page.active')?.id||'mentor';}
window.coach54OpenSession=function(area=currentRoute(),options={}){
  if(s&&!s.finished&&s.started){$('cv54Session').showModal?.();setStatus('Há uma sessão em andamento. Finalize antes de abrir outra.');return;}
  if(!options.cv65Restoring&&read(K.draft,null)?.history?.length){if(confirm('Há uma sessão interrompida. Deseja retomar do ponto em que parou?'))return resumeSavedDraft();if(!confirm('Iniciar outra sessão? O rascunho anterior ficará arquivado nos estudos interrompidos.'))return;const d=read(K.draft,null),arch=read('cv65-archived-drafts',[]);if(!write('cv65-archived-drafts',[d,...arch.filter(x=>x.id!==d.id)]))return;localStorage.removeItem(K.draft);}
  if($('mentor531StopAudio')&&!$('mentor531StopAudio').disabled){notify('Encerre a gravação atual do Mentor antes de abrir outra sessão.');return;}
  options={...options,conversationMode:studyMode(area,options)};lastFocus=document.activeElement;cleanup();window.coach5116Stages?.reset();mediaBlobs=[];visualFrames=[];
  const conf=AREAS[area]||AREAS.mentor,prefs=read(K.prefs,{capture:'manual',autoVoice:true,useTeam:true});
  s={id:uid(),area,title:conf.title,phase:'ready',started:false,finished:false,history:[],metrics:[],mediaIds:[],lastResponse:'',lastExample:'',options,seconds:0};
  $('cv54Title').textContent=conf.title;$('cv54Identity').textContent=`${identity().name||'Coach'} · ${identity().teamName||activeProject()?.name||'Seu espaço de trabalho'}`;
  $('cv54Scenario').innerHTML=conf.scenarios.map(v=>`<option>${esc(v)}</option>`).join('');if(options.scenario){const op=document.createElement('option');op.textContent=options.scenario;op.selected=true;$('cv54Scenario').append(op);}
  const learning=['english','spanish','languages'].includes(area);
  $('cv54Language').value=options.lang||(area==='english'?localStorage.getItem('coachvoice-accent'):area==='spanish'?localStorage.getItem('coachvoice-spanish-accent-v50'):null)||conf.lang||(area==='studio'?$('studioLanguage')?.value:'')||'pt-BR';
  $('cv54Level').innerHTML=(learning?['Iniciante','Intermediário','Avançado']:area==='interviews'?['Neutra','Colaborativa','Insistente','Provocativa']:['Prática guiada','Simulação realista']).map(v=>`<option>${v}</option>`).join('');
  if(options.level&&[...$('cv54Level').options].some(x=>x.value===options.level))$('cv54Level').value=options.level;
  $('cv54Goal').value=options.goal||conf.goal;$('cv54Capture').value=(options.video??conf.video)?'manual':prefs.capture;$('cv54Autovoice').checked=prefs.autoVoice!==false;$('cv54UseTeam').checked=!!activeProject()&&prefs.useTeam!==false;$('cv54Video').checked=options.video??!!conf.video;if(options.useTeam!==undefined)$('cv54UseTeam').checked=!!activeProject()&&options.useTeam;
  $('cv65SessionVoice').value=prefs.voiceMode||'gemini';if($('cv65VoiceChoice'))$('cv65VoiceChoice').hidden=true;
  $('cv54SetupNote').textContent=conf.video?'Confira câmera na altura dos olhos e mãos no enquadramento. O vídeo só começa em Iniciar sessão. Ao finalizar, você escolhe enviar quadros à análise visual.':'A conversa contínua envia a fala após cerca de 2 segundos de silêncio. Em campo barulhento, prefira o modo manual.';
  $('cv54Setup').hidden=false;$('cv54LiveContext').hidden=true;$('cv54Log').replaceChildren();$('cv54Text').value='';$('cv54Review').hidden=true;$('cv54PlaybackBox').hidden=true;$('cv54VideoWrap').classList.add('hidden');$('cv54RetryAudio').hidden=true;$('cv5114RetryAudio').hidden=true;$('cv54RetryAI').hidden=true;if($('cv5116ResumeCoach'))$('cv5116ResumeCoach').hidden=true;$('cv54Time').textContent='00:00';projectLine();setPhase('ready');setStatus('Pronto para iniciar.');
  document.body.classList.add('cv54-no-scroll');$('cv54Session').showModal();$('cv54Start').focus();
};
function persistDraft(){if(s?.started&&!s.finished)return write(K.draft,{id:s.id,area:s.area,title:s.title,goal:s.goal,scenario:s.scenario,language:s.language,projectId:s.project?.id||'',projectName:s.project?.name||'',history:s.history,metrics:s.metrics,seconds:s.seconds,startedAt:s.startedAt,mediaIds:s.mediaIds,conversationMode:s.conversationMode,guidedStudy:s.conversationMode==='guided'?s.options.guidedStudy||null:null,options:{scenario:s.scenario,goal:s.goal,lang:s.language,level:s.level,conversationMode:s.conversationMode,guidedStudy:s.options.guidedStudy||null,studyContext:s.options.studyContext||null,competitionContext:s.options.competitionContext||null,dailyContext:s.options.dailyContext||null,target:s.options.target||'',useTeam:!!s.project},voiceMode:s.voiceMode,voiceGender:s.voiceGender,autoVoice:s.autoVoice,capture:s.capture,video:s.video,level:s.level,lastReply:s.lastReply,lastResponse:s.lastResponse,lastExample:s.lastExample});}
function append(role,text,extra={}){s.history.push({role,text:String(text).slice(0,5000),at:Date.now(),...extra});renderLog();persistDraft();}
function renderLog(){const el=$('cv54Log');el.innerHTML=s.history.map(h=>`<div class="cv54-message ${h.role==='user'?'user':''}"><small>${h.role==='user'?'VOCÊ':'COACHVOICE'}</small>${esc(h.text)}</div>`).join('');el.scrollTop=el.scrollHeight;}
function elapsed(){if(!s?.startedAt)return 0;return Math.max(0,Math.round((Date.now()-s.startedAt-(s.pauseTotal||0)-(s.pausedAt?Date.now()-s.pausedAt:0))/1000));}
async function acquireWake(){try{if(navigator.wakeLock?.request&&document.visibilityState==='visible')wake=await navigator.wakeLock.request('screen');}catch{}}
async function start(){
  if(!s||s.finished||!['ready','idle','paused','error'].includes(s.phase))return;
  if(s.phase==='paused')return resume();
  if(s.phase==='error'&&!rec)s.capture=$('cv54Capture').value;
  if(!s.started){const audio=$('cv54Audio');audio.onended=null;audio.onerror=null;audio.muted=true;audio.src='/voice-unlock.wav';audio.play().then(()=>{audio.pause();audio.muted=false;}).catch(()=>{audio.muted=false;});}
  setPhase('opening');setStatus('Preparando sua sessão…','processing');
  if(!s.started){s.started=true;s.startedAt=Date.now();s.goal=$('cv54Goal').value.trim();s.scenario=$('cv54Scenario').value;s.language=$('cv54Language').value;s.level=$('cv54Level').value;s.conversationMode=$('cv56Mode')?.value||s.options.conversationMode||'free';s.capture=$('cv54Capture').value;s.video=$('cv54Video').checked;s.voiceMode=$('cv65SessionVoice')?.value||'gemini';s.voiceGender=localStorage.getItem('coachvoice-voice')||'auto';s.autoVoice=$('cv54Autovoice').checked&&s.voiceMode!=='text';s.project=$('cv54UseTeam').checked?window.coach54Context():null;s.pauseTotal=0;write(K.prefs,{capture:s.capture,autoVoice:s.autoVoice,useTeam:!!s.project,voiceMode:s.voiceMode});
    clock=setInterval(()=>{if(s){s.seconds=elapsed();$('cv54Time').textContent=`${String(Math.floor(s.seconds/60)).padStart(2,'0')}:${String(s.seconds%60).padStart(2,'0')}`;}},1000);
    $('cv54Setup').hidden=true;$('cv54LiveContext').hidden=false;$('cv54LiveContext').textContent=`${s.scenario} · ${s.project?.name||'Prática geral'} · ${s.level} — ${s.goal}`;
    await acquireWake();
    const guided=s.conversationMode==='guided',segments=guided?nextGuidedOpening(s,identity().name):[{text:initialPrompt(),lang:s.conversationMode==='free'&&GUIDED_AREAS.has(s.area)&&!s.options.prompt&&s.options.studyContext?.purpose!=='simulation'?'pt-BR':s.language}],phrase=segments.map(x=>x.text).join('\n\n');s.lastResponse=phrase;s.lastReply={spoken:phrase,spokenLanguage:segments[0].lang};append('assistant',phrase,{kind:'prompt'});
    if(s.autoVoice&&(!s.video||guided)){await speakSequence(segments,true);return;}
    if(guided&&s.video){setPhase('idle');setStatus('Leia a orientação e toque em Falar para gravar sua tentativa.');return;}
  }
  if(s.capture==='text'){setPhase('idle');setStatus('Escreva sua resposta para começar.');$('cv54Text').focus();return;}
  await beginRecording();
}
function pastExercises(session){const title=topicText(session.options?.guidedStudy?.title||session.options?.studyContext?.title||session.scenario).toLowerCase();return read(K.sessions,[]).filter(x=>x.area===session.area&&(x.projectId||'')===(session.project?.id||'')&&x.conversationMode==='guided'&&topicText(x.guidedStudy?.title||x.scenario).toLowerCase()===title).slice(0,3).flatMap(x=>x.history.filter(h=>h.role==='assistant').slice(-4).map(h=>String(h.text).slice(0,400)));}
function nextGuidedOpening(session,name){const prior=pastExercises(session),base=guidedOpening(session,name);if(!prior.length||session.options.review||session.options.target||session.options.guidedStudy?.kind==='agenda')return base;const topic=topicText(session.options.guidedStudy?.title||session.scenario);if(/^(en|es)-/.test(session.language)){return [{text:'Vamos avançar no estudo de '+topic+'. Agora responda a uma nova situação, sem decorar a frase anterior.',lang:'pt-BR'},{text:session.language.startsWith('en')?'How would you encourage a player after a difficult match?':'¿Cómo animarías a un jugador después de un partido difícil?',lang:session.language}];}const prompts=['Imagine que um jornalista questiona a execução do seu plano depois de uma derrota. Como você explicaria uma mudança concreta sem perder sua essência?','Como você explicaria este conceito a um atleta que ainda não o compreendeu? Dê um exemplo de campo e uma instrução objetiva.','Imagine uma reunião com sua comissão. Que decisão tomaria a partir deste conceito e como avaliaria se funcionou?','Qual dificuldade prática você prevê neste tema e qual ajuste faria para superá-la?'];const prompt=prompts.find(q=>!prior.some(p=>p.includes(q)))||prompts[prior.length%prompts.length];return [{text:'Olá, '+(name||'Coach')+'! Vamos avançar no estudo de '+topic+'. '+prompt,lang:'pt-BR'}];}
function initialPrompt(){if(['mentor','daytoday'].includes(s.area)&&s.conversationMode==='questions')return `Olá, ${identity().name||'Coach'}. Qual situação você quer examinar hoje?`;if(['mentor','daytoday'].includes(s.area)&&s.conversationMode==='mentor')return `Olá, ${identity().name||'Coach'}. Conte a situação e a decisão que você precisa trabalhar.`;if(s.options.prompt)return s.options.prompt;if(s.conversationMode==='free'&&GUIDED_AREAS.has(s.area)&&s.options.studyContext?.purpose!=='simulation')return `Olá, ${identity().name||'Coach'}. Pode falar. O que você quer conversar ou praticar hoje?`;const a=s.area,scene=s.scenario;if(a==='english'||(a==='languages'&&s.language.startsWith('en')))return scene.includes('exercício')?'Explain one training exercise to your players.':scene.includes('Entrevista')?'What will your team improve in the next match?':scene.includes('jogador')?'A player wants more playing time. What would you say?':'Introduce yourself to your new team. What is your main goal?';if(a==='spanish'||(a==='languages'&&s.language.startsWith('es')))return scene.includes('exercício')?'Explica un ejercicio a tus jugadores.':scene.includes('Entrevista')?'¿Qué va a mejorar tu equipo en el próximo partido?':scene.includes('jogador')?'Un jugador quiere jugar más. ¿Qué le dirías?':'Preséntate a tu nuevo equipo. ¿Cuál es tu objetivo principal?';if(s.options.studyContext?.purpose==='simulation')return 'Você está diante de uma simulação. Apresente sua primeira fala à pessoa envolvida.';if(a==='mentor'||a==='daytoday')return `Olá, ${identity().name||'Coach'}. Pode falar. Qual assunto você quer trazer hoje?`;if(a==='interviews')return 'O que sua equipe precisa melhorar e qual será a próxima ação do seu trabalho?';if(a==='leadership')return `Vamos praticar: ${scene.toLowerCase()}. Comece a conversa com a pessoa.`;return `Vamos trabalhar ${scene.toLowerCase()}. ${s.goal} Faça sua primeira tentativa.`;}
function mime(video=false){return(video?['video/mp4','video/webm;codecs=vp8,opus','video/webm']:['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg']).find(x=>MediaRecorder.isTypeSupported(x))||'';}
async function beginRecording(){
  if(!s||s.finished||s.pausedAt||s.finishing||rec)return;
  const turn=++generation;setPhase('opening');setStatus(s.video?'Abrindo câmera e microfone…':'Abrindo microfone…');
  try{
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Este navegador não oferece gravação. Use o modo texto.');
    window.coach5112Voice?.prepareForCapture?.();window.mentor42StopVoice?.();window.cancelUniversalVoiceCapture?.();if(typeof stopStudioCamera==='function')stopStudioCamera();
    const input=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:s.video?{facingMode:'user',width:{ideal:640},height:{ideal:480}}:false});
    if(turn!==generation||!s||s.pausedAt||s.finished||s.finishing){input.getTracks().forEach(t=>t.stop());return;}
    stream=input;recordKind=s.video?'video':'audio';mediaBlobs=[];recordStart=Date.now();pausedMillis=0;pauseStart=0;
    const preferred=mime(s.video);rec=new MediaRecorder(stream,preferred?{mimeType:preferred}:{});
    s.heardVoice=false;const captured=rec;captured.ondataavailable=e=>{if(e.data?.size)mediaBlobs.push(e.data);};captured.onerror=()=>{setStatus('A gravação foi interrompida. Finalize para recuperar o que foi gravado.','error');};
    captured.start(500);audioRecorder=null;audioChunks=[];if(s.video){try{const audioMime=mime(false);audioRecorder=new MediaRecorder(new MediaStream(stream.getAudioTracks()),audioMime?{mimeType:audioMime}:{});audioRecorder.ondataavailable=e=>{if(e.data?.size)audioChunks.push(e.data);};audioRecorder.start(500);}catch{audioRecorder=null;}}setPhase('recording');setStatus(s.video?'Gravando vídeo. Confira o enquadramento e faça uma ideia por vez.':s.capture==='continuous'?'Ouvindo… faça uma pausa na fala para enviar.':'Gravando. Toque em Encerrar fala e enviar quando terminar.','recording');
    if(s.video){$('cv54VideoWrap').classList.remove('hidden');$('cv54Preview').srcObject=stream;await $('cv54Preview').play().catch(()=>{});visualFrames=[];captureFrame();frameTimer=setInterval(captureFrame,15000);}
    else if(s.capture==='continuous')await startVAD();
    maxTimer=setTimeout(()=>{if(s.capture==='continuous'&&!s.video&&!s.heardVoice){stopRecording(false).then(()=>setStatus('Nenhuma fala detectada. Toque em Falar ou use o modo manual.'));}else stopRecording(true);},s.video?90000:s.capture==='manual'?180000:60000);
    window.coach522InteractionStart?.('session54');persistDraft();
  }catch(error){if(turn!==generation)return;releaseCapture();setPhase('error');setStatus(error.name==='NotAllowedError'?'Permissão não concedida. Libere o microfone/câmera ou use texto.':error.message||'Não foi possível abrir o microfone.','error');$('cv54Capture').disabled=false;}
}
async function startVAD(){
  try{const C=window.AudioContext||window.webkitAudioContext;if(!C)throw new Error('AudioContext');audioCtx=new C();await audioCtx.resume();analyser=audioCtx.createAnalyser();analyser.fftSize=1024;audioCtx.createMediaStreamSource(stream).connect(analyser);let heard=0,lastSound=Date.now();const data=new Uint8Array(analyser.fftSize);
    vadTimer=setInterval(()=>{if(!s||s.phase!=='recording'||rec?.state!=='recording')return;analyser.getByteTimeDomainData(data);let sum=0;for(const v of data)sum+=((v-128)/128)**2;const rms=Math.sqrt(sum/data.length);if(rms>.025){heard+=120;lastSound=Date.now();if(heard>=600)s.heardVoice=true;}if(heard>=600&&Date.now()-lastSound>2000)stopRecording(true);},120);
  }catch{setStatus('A detecção de pausas não está disponível. Use Enviar fala para continuar.','recording');}
}
function captureFrame(){const v=$('cv54Preview');if(!s||!['recording','finishing'].includes(s.phase)||!v.videoWidth)return;const c=document.createElement('canvas');c.width=480;c.height=Math.round(480*v.videoHeight/v.videoWidth);c.getContext('2d').drawImage(v,0,0,c.width,c.height);const frame={seconds:Math.round((Date.now()-recordStart-pausedMillis)/1000),data:c.toDataURL('image/jpeg',.65).split(',')[1]};if(visualFrames.length<4)visualFrames.push(frame);else visualFrames[3]=frame;}
function releaseCapture(){clearInterval(vadTimer);clearTimeout(maxTimer);clearInterval(frameTimer);vadTimer=null;maxTimer=null;frameTimer=null;stream?.getTracks().forEach(t=>t.stop());stream=null;audioCtx?.close().catch(()=>{});audioCtx=null;analyser=null;const v=$('cv54Preview');if(v)v.srcObject=null;}
async function stopRecording(send=true){
  if(!rec)return false;const recorder=rec;rec=null;
  if(s.video)captureFrame();clearInterval(vadTimer);clearTimeout(maxTimer);clearInterval(frameTimer);
  recordSeconds=Math.max(1,Math.round((Date.now()-recordStart-pausedMillis-(pauseStart?Date.now()-pauseStart:0))/1000));
  if(!s.finishing)setPhase('processing');setStatus('Finalizando sua gravação…','processing');
  const speechRecorder=audioRecorder;audioRecorder=null;await Promise.all([new Promise(resolve=>{recorder.onstop=resolve;if(recorder.state!=='inactive')recorder.stop();else resolve();}),speechRecorder?new Promise(resolve=>{speechRecorder.onstop=resolve;if(speechRecorder.state!=='inactive')speechRecorder.stop();else resolve();}):Promise.resolve()]);
  const blob=new Blob(mediaBlobs,{type:recorder.mimeType||mediaBlobs[0]?.type||'audio/webm'});const speechBlob=speechRecorder&&audioChunks.length?new Blob(audioChunks,{type:speechRecorder.mimeType||audioChunks[0]?.type||'audio/webm'}):blob;releaseCapture();s.lastBlob=speechBlob;s.lastMediaBlob=blob;s.lastBlobSeconds=recordSeconds;s.lastBlobKind=recordKind;s.frames=[...visualFrames];
  if(!s.video&&s.capture==='continuous'&&!s.heardVoice&&!send){if(!s.finishing)setPhase('idle');return false;}
  if(!blob.size){if(!s.finishing)setPhase('idle');setStatus('A gravação ficou vazia. Toque em Falar para tentar novamente.','error');return false;}
  const mediaId=uid();try{await mediaPut({id:mediaId,sessionId:s.id,blob,kind:recordKind,seconds:recordSeconds,createdAt:Date.now()});s.mediaIds.push(mediaId);persistDraft();}catch{setStatus('Gravação disponível nesta sessão; não foi possível salvá-la no aparelho.','error');}
  if(send)return transcribe(speechBlob,recordSeconds,recordKind);if(!s.finishing)setPhase('idle');return true;
}
async function retryAudio(){if(!s?.lastBlob||['processing','thinking','recording','speaking','finishing'].includes(s.phase))return;await transcribe(s.lastBlob,s.lastBlobSeconds,s.lastBlobKind);}
// v5.11.4: o Safari pode transformar um retorno HTML/erro em uma SyntaxError genérica.
// Ler o status e verificar o JSON permite mostrar o problema sem perder o áudio gravado.
async function parseTranscriptionJson(response){
  const status=Number(response?.status)||0;
  const http=status?`HTTP ${status}`:'sem código HTTP';
  let data;
  if(typeof response?.text==='function'){
    let raw;
    try{raw=await response.text();}
    catch{throw new Error(`Não foi possível ler o retorno da transcrição (${http}).`);}
    if(!raw||!raw.trim())throw new Error(`O servidor de transcrição respondeu sem dados (${http}).`);
    try{data=JSON.parse(raw);}
    catch{throw new Error(`O servidor devolveu uma resposta inválida (${http}), em vez dos dados da transcrição. Verifique a publicação da pasta api.`);}
  }else{
    // Compatibilidade com testes/implementações que só expõem response.json().
    try{data=await response.json();}
    catch{throw new Error(`Não foi possível interpretar os dados da transcrição (${http}).`);}
  }
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error(`O servidor devolveu dados inválidos (${http}).`);
  return data;
}
async function transcribe(blob,seconds,kind){
  if(!s)return false;
  const session=s,turn=++generation,transcribeStartedAt=Date.now();
  $('cv54RetryAudio').hidden=true;
  if($('cv5114RetryAudio'))$('cv5114RetryAudio').hidden=true;
  setStatus('Transcrevendo sua fala…','processing');
  if(!s.finishing)setPhase('processing');
  let stage='preparacao',httpStatus=0;
  try{
    if(!blob||!blob.size)throw new Error('Sua gravação está vazia. Grave novamente.');
    if(blob.size>3.8*1024*1024)throw new Error('O arquivo ficou grande. Sua gravação está salva; escreva a fala para continuar.');
    const controller=new AbortController();s.controller=controller;
    const timer=setTimeout(()=>controller.abort(),43000);
    let response;
    const headerType=String(blob.type||'').toLowerCase().split(';')[0].trim();
    const headers={'Accept':'application/json'};
    if(/^(audio|video)\/[a-z0-9.+-]+$/.test(headerType))headers['Content-Type']=headerType;
    try{
      stage='envio';
      response=await fetch(`/api/transcribe?lang=${encodeURIComponent(s.language||'pt-BR')}`,{
        method:'POST',headers,body:blob,signal:controller.signal,cache:'no-store'
      });
      httpStatus=Number(response.status)||0;
      stage='resposta';
    }finally{clearTimeout(timer);}
    const result=await parseTranscriptionJson(response);
    if(s===session)s.controller=null;
    if(turn!==generation||s!==session)return false;
    if(!response.ok){
      const message=httpStatus===429?'O serviço de transcrição está temporariamente ocupado.':
        httpStatus===413?'O áudio ficou grande demais. Tente uma fala menor.':
        `A transcrição falhou no servidor (HTTP ${httpStatus||'?'}).`;
      throw new Error(message);
    }
    if(typeof result.text!=='string'||!result.text.trim())throw new Error('O servidor não devolveu uma transcrição.');
    window.coach5113Diagnostics?.record?.('tempo-transcricao',`${Math.round((Date.now()-transcribeStartedAt)/100)/10}s`);
    $('cv54RetryAudio').hidden=true;
    if($('cv5114RetryAudio'))$('cv5114RetryAudio').hidden=true;
    $('cv54Text').value='';
    const metric=textMetrics(result.text,seconds);s.metrics.push({...metric,kind});append('user',result.text,{metric});
    if(s.options.onText)s.options.onText(result.text);
    if(s.finishing)return true;
    await respond();return true;
  }catch(error){
    if(s===session)s.controller=null;
    if(turn!==generation||s!==session)return false;
    const timeout=error?.name==='AbortError';
    const message=timeout?'A transcrição demorou mais que o permitido.':
      stage==='envio'?'Falha ao enviar sua gravação. Verifique a conexão e tente novamente.':
      error?.message||'Não foi possível transcrever a gravação.';
    window.coach5113Diagnostics?.record?.('transcricao-erro',`${stage}; ${timeout?'tempo':error?.name||'erro'}; HTTP ${httpStatus||0}`);
    setPhase(s.pausedAt?'paused':'error');
    setStatus(`${message} A gravação foi preservada. Toque em Reenviar gravação salva ou digite sua fala.`,'error');
    $('cv54RetryAudio').hidden=false;
    if($('cv5114RetryAudio'))$('cv5114RetryAudio').hidden=!s.lastBlob;
    return false;
  }
}

function textMetrics(text,seconds=0){const words=String(text).trim().split(/\s+/).filter(Boolean).length;return{words,seconds,wpm:seconds?Math.round(words/seconds*60):null,fillers:(String(text).match(/\b(né|tipo|assim|basicamente|you know|like|o sea|este)\b/gi)||[]).length};}
async function sendText(){if(!s||s.finished||!['ready','idle','paused','error'].includes(s.phase))return;const value=$('cv54Text').value.trim();if(!value)return;if(!s.started){$('cv54Capture').value='text';const guided=($('cv56Mode')?.value||s.options.conversationMode)==='guided';await start();if(guided)return;}if(s.phase==='speaking'||s.finished)return;append('user',value,{metric:textMetrics(value)});s.metrics.push(textMetrics(value));$('cv54Text').value='';if(s.options.onText)s.options.onText(value);await respond();}
function agendaContext(){return {tasks:read('coachvoice-dashboard-tasks-v50',[]).filter(t=>t.day===day()&&!t.done).slice(0,5).map(t=>({title:t.title,time:t.time})),events:read('coachvoice-agenda-v52',[]).filter(e=>e.date===day()).slice(0,5).map(e=>({title:e.title,time:e.time,duration:e.duration}))};}
function payload(){return {area:s.area,title:s.title,scenario:s.scenario,goal:s.goal,language:s.language,level:s.level,conversationMode:s.conversationMode||'free',recentExercises:s.conversationMode==='guided'?[...pastExercises(s),...s.history.filter(h=>h.role==='assistant').map(h=>h.text.slice(0,400))].slice(-12):[],guidedStudy:s.conversationMode==='guided'?{title:topicText(s.options.guidedStudy?.title||s.options.studyContext?.title||s.scenario),kind:topicText(s.options.guidedStudy?.kind||s.area,80),turn:s.history.filter(h=>h.role==='user').length}:null,target:s.options.target||'',studyContext:s.options.studyContext||null,competitionContext:s.options.competitionContext||(s.project?.competitionWatch?window.coach58ProjectStudyContext?.(s.project.competitionWatch):null)||null,coachPreferences:read('coachvoice-v52-settings',{}),teamContext:s.project,contextChoice:s.project?'team':'general',history:s.history.slice(-10).map((h,i,a)=>({role:h.role,text:h.text.slice(0,i===a.length-1?5000:1100)})),dailyContext:s.project?null:s.options.dailyContext||null,shortReply:!!s.shortReply,metrics:s.metrics.slice(-2),agenda:['dashboard','daily','coachprep','matchday'].includes(s.area)?agendaContext():undefined};}
async function respond(){if(!s||s.finished||s.finishing||s.phase==='thinking'||s.history.at(-1)?.role!=='user')return;
  // Evita repetir imediatamente solicitações quando a própria API já confirmou cota esgotada.
  if(s.lastQuotaAt&&Date.now()-s.lastQuotaAt<45000){setPhase('error');setStatus('O limite do Gemini foi atingido há pouco. Sua conversa e suas falas estão salvas. Aguarde a liberação da cota antes de tentar novamente.','error');$('cv54RetryAI').hidden=false;return;}
  const turn=++generation;setPhase('thinking');setStatus('Fala recebida. Preparando resposta do Coach…','processing');$('cv54RetryAI').hidden=true;if($('cv5116ResumeCoach'))$('cv5116ResumeCoach').hidden=true;
  const session=s,aiStartedAt=Date.now();session.aiPending=true;let result;try{result=await window.callCoachAI('session-dialogue',payload());}catch{result={__error:true,__message:'A IA não respondeu. Sua fala está salva.'};}finally{session.aiPending=false;}if(turn!==generation||s!==session||s.finished)return;
  window.coach5113Diagnostics?.record?.('tempo-coach-ia',`${Math.round((Date.now()-aiStartedAt)/100)/10}s`);
  if(result.__error){
    const quota=result.__status===429||/resource_exhausted|quota/i.test(String(result.__code||''));
    const truncated=result.__code==='output_truncated';
    if(quota){s.lastQuotaAt=Date.now();s.shortReply=false;}
    if(truncated)s.shortReply=true;
    setPhase(s.pausedAt?'paused':'error');
    setStatus(quota?'O Gemini atingiu o limite de uso. A sessão continua aberta e sua fala está salva. As etapas dividem respostas recebidas, mas não removem a cota. Tente novamente quando o serviço estiver disponível.':truncated?'A resposta ultrapassou o tamanho permitido. Sua fala está salva. Toque em Tentar resposta curta para continuar.':result.__message||'A IA não respondeu. Sua fala está salva.','error');
    $('cv54RetryAI').textContent=quota?'Tentar quando a cota voltar':truncated?'Tentar resposta curta':'Tentar resposta novamente';
    $('cv54RetryAI').hidden=false;
    if(['mentor','daytoday'].includes(s.area)){
      if($('cv5116ResumeCoach'))$('cv5116ResumeCoach').textContent=quota?'↻ Tentar quando a cota voltar':truncated?'↻ Tentar resposta mais curta':'↻ Continuar resposta do Coach';
      if($('cv5116ResumeCoach'))$('cv5116ResumeCoach').hidden=false;
    }
    return;
  }
  s.lastQuotaAt=0;s.shortReply=false;
  const reply=String(result.spoken||result.feedback||'').trim();if(!reply){setPhase('error');setStatus('A IA devolveu uma resposta vazia. Tente novamente.','error');$('cv54RetryAI').hidden=false;return;}
  const natural=['mentor','daytoday'].includes(s.area)&&!(s.conversationMode==='guided'&&/^(en|es)-/.test(s.language)),feedback=natural?'':String(result.feedback||'').trim(),model=natural?'':String(result.model||'').trim(),question=natural?'':String(result.nextQuestion||'').trim();s.lastResponse=[reply,feedback&&feedback!==reply?feedback:'',model?`Exemplo: ${model}`:'',question].filter(Boolean).join('\n\n');s.lastExample=model;s.lastReply={...result,feedback,model,nextQuestion:question};
  if(s.conversationMode==='guided'&&!/repet|revis|refa[cç]|de novo/i.test(s.history.at(-1)?.text||'')&&s.history.some(h=>h.role==='assistant'&&h.text.trim().toLowerCase()===s.lastResponse.trim().toLowerCase())){s.lastResponse=s.history.filter(h=>h.role==='assistant').at(-1)?.text||'';s.lastReply={spoken:s.lastResponse,spokenLanguage:s.language};setPhase('error');setStatus('A resposta repetiu uma etapa anterior. Toque em Tentar novamente para avançar.','error');$('cv54RetryAI').hidden=false;return;}
  append('assistant',s.lastResponse,{kind:'feedback',feedback,model,nextAttempt:String(result.nextAttempt||'')});
  const stageParts=natural?window.coach5116Stages?.present(reply)||[reply]:[reply];
  if(s.pausedAt){setPhase('paused');setStatus('Sessão pausada. A resposta está pronta; toque em Continuar.');return;}
  if(s.autoVoice){const segments=stageParts.map(text=>({text,lang:result.spokenLanguage||s.language}));if(feedback&&feedback!==reply)segments.push({text:feedback,lang:'pt-BR'});if(model&&!reply.toLowerCase().includes(model.toLowerCase()))segments.push({text:model,lang:s.language});if(question)segments.push({text:question,lang:s.language});await speakSequence(segments,true);}
  else afterResponse();
}
async function speakNative(text,lang,allowDeviceAnyVoice=false){
  // A experiência estável é o mecanismo da v4.6.1, com divisão de falas longas.
  // allowDeviceAnyVoice preserva a ação explícita de ouvir pela voz do aparelho.
  if(window.coach5112Voice?.canSpeak()){
    const status=await window.coach5112Voice.speak(text,{lang,rate:voiceRate(),onStatus:message=>setStatus(message,'speaking')});
    return status==='completed';
  }
  setStatus('O navegador não disponibilizou voz neste aparelho. A resposta continua no texto.','error');
  return false;
}

function segmentSpeech(parts,maxChars=850){
 const result=[];
 for(const part of parts){let remaining=String(part.text||'').trim();
   while(remaining.length){if(remaining.length<=maxChars){result.push({...part,text:remaining});break;}
     let point=Math.max(remaining.lastIndexOf('. ',maxChars),remaining.lastIndexOf('? ',maxChars),remaining.lastIndexOf('! ',maxChars),remaining.lastIndexOf('; ',maxChars));
     if(point<Math.round(maxChars*.38))point=remaining.lastIndexOf(' ',maxChars);
     if(point<Math.round(maxChars*.38))point=maxChars;
     const chunk=remaining.slice(0,point).trim();if(chunk)result.push({...part,text:chunk});
     remaining=remaining.slice(point).trim();
   }
 }
 return result;
}
async function playServerSegment(segment,session,turn){
  try{
    return await new Promise((resolve,reject)=>{
      let done=false;
      const settle=value=>{if(done)return;done=true;resolve(value);};
      s.resolveSpeech=()=>settle('cancelled');
      window.mentor531PlayAudio(segment.text,{
        player:$('cv54Audio'),box:$('cv54PlaybackBox'),language:segment.lang,profile:'conversation',voice:session.voiceGender,
        onStatus:text=>{if(turn===generation&&s===session)setStatus(text,'speaking');},
        onEnded:()=>settle('completed'),onBlocked:()=>settle('blocked'),onError:()=>settle('error')
      }).catch(reject);
    });
  }catch(error){window.coach5113Diagnostics?.record('gemini-falha',error?.message||'erro');return 'error';}
}
async function speakSequence(segments,continueListening=false){
  segments=segmentSpeech(segments);
  if(!s||s.pausedAt||s.finishing)return;
  const session=s,turn=++generation,voiceStartedAt=Date.now();
  let voiceStartRecorded=false;
  const noteVoiceStart=()=>{if(voiceStartRecorded||turn!==generation||s!==session)return;voiceStartRecorded=true;window.coach5113Diagnostics?.record?.('tempo-inicio-voz',`${Math.round((Date.now()-voiceStartedAt)/100)/10}s`);};
  s.audioFailed=false;s.blockedSpeech=null;s.audioFallback=null;
  setPhase('speaking');s.pendingSpeech=segments;s.continueAfterSpeech=continueListening;
  if($('cv65VoiceChoice'))$('cv65VoiceChoice').hidden=true;
  if(s.voiceMode==='text'){s.pendingSpeech=null;s.blockedSpeech=null;if(continueListening)afterResponse();else setPhase(s.finished?'finished':'idle');return;}
  const stable=s.voiceMode==='device';
  for(let i=0;i<segments.length;i++){
    if(turn!==generation||s!==session||s.pausedAt||s.finishing)return;
    const segment=segments[i];if(!segment.text)continue;
    if(['mentor','daytoday'].includes(s.area))window.coach5116Stages?.onAudioSegment(segment.text,i);
    let result='error';
    let mediaAttempted=false;
    if(stable && window.coach5112Voice?.canSpeak()){
      result=await window.coach5112Voice.speak(segment.text,{
        lang:segment.lang,rate:voiceRate(),onStart:noteVoiceStart,
        onStatus:text=>{if(turn===generation&&s===session)setStatus(text,'speaking');}
      });
    }else if(!stable){
      mediaAttempted=true;
      result=await playServerSegment(segment,session,turn);
    }
    if(turn!==generation||s!==session||s.pausedAt||s.finishing)return;
    if(result==='cancelled')return;
    if(result==='blocked'){
      s.audioFallback=mediaAttempted && $('cv54Audio')?.src?.startsWith('blob:') ? {segments:segments.slice(i),continueListening} : null;
      s.blockedSpeech={segments:segments.slice(i),continueListening};
      s.pendingSpeech=segments.slice(i);
      setPhase('idle');
      showVoiceChoice();setStatus('Resposta pronta. Toque em 🔊 Ouvir resposta para liberar o áudio no iPhone, ou escolha outra voz. Microfone fechado.','error');
      return;
    }
    if(result!=='completed'){
      window.mentor531StopAudioPlayback?.();
      s.audioFailed=true;s.pendingSpeech=segments.slice(i);s.blockedSpeech={segments:segments.slice(i),continueListening};setPhase('idle');showVoiceChoice();
      setStatus('Voz escolhida indisponível. A resposta está salva. Escolha tentar novamente, trocar a voz ou seguir em texto.','error');return;
    }
  }
  if(turn!==generation||s!==session)return;
  s.resolveSpeech=null;s.pendingSpeech=null;s.blockedSpeech=null;s.audioFallback=null;s.voicePaused=false;
  if(['mentor','daytoday'].includes(s.area))window.coach5116Stages?.revealAll();
  if(continueListening)afterResponse();
  else{setPhase(s.finished?'finished':s.pausedAt?'paused':'idle');setStatus(s.finished?'Resumo concluído. Confira seu registro.':'Resposta concluída. Toque em Falar para continuar.');}
}
function showVoiceChoice(){const box=$('cv65VoiceChoice');if(!box)return;box.hidden=false;$('cv65SwitchVoice').textContent=s.voiceMode==='device'?'Usar voz de IA':'Usar voz do aparelho';}
async function changeVoice(mode){if(!s||s.finished||['speaking','recording','thinking','processing','finishing'].includes(s.phase))return;const pending=s.blockedSpeech||{segments:[{text:s.lastResponse,lang:s.language}],continueListening:false};s.voiceMode=mode;s.autoVoice=mode!=='text';persistDraft();if($('cv65VoiceChoice'))$('cv65VoiceChoice').hidden=true;if(mode==='text'){s.pendingSpeech=null;s.blockedSpeech=null;s.audioFallback=null;setPhase('idle');setStatus('Sua vez. A sessão continuará por texto.');return;}await speakSequence(pending.segments,pending.continueListening);}
function afterResponse(){if(!s||s.finished||s.pausedAt||s.finishing)return;setPhase('idle');setStatus('Sua vez.');if(s.capture==='continuous'&&!s.video)beginRecording();else if(s.video)setStatus(s.history.some(h=>h.role==='user')?'Tentativa concluída. Toque em Falar para gravar outra.':'Toque em Falar para gravar sua primeira tentativa.');else if(s.capture==='manual')setStatus('Sua vez. Toque em Falar para gravar.');}
async function repeat(example=false){if(!s)return;if(rec)await stopRecording(false);if(s.pausedAt){s.pauseTotal+=Date.now()-s.pausedAt;s.pausedAt=0;}await speakSequence(example?[{text:s.lastExample,lang:s.language}]:s.lastReply?[{text:s.lastReply.spoken,lang:s.lastReply.spokenLanguage||s.language},...(s.lastReply.feedback&&s.lastReply.feedback!==s.lastReply.spoken?[{text:s.lastReply.feedback,lang:'pt-BR'}]:[]),...(s.lastReply.model?[{text:s.lastReply.model,lang:s.language}]:[]),...(s.lastReply.nextQuestion?[{text:s.lastReply.nextQuestion,lang:s.language}]:[])]:[{text:s.lastResponse,lang:s.language}],false);}
function pause(){if(!s||!s.started||s.finished||s.pausedAt)return;s.pausedAt=Date.now();if(rec?.state==='recording'){rec.pause();if(audioRecorder?.state==='recording')audioRecorder.pause();pauseStart=Date.now();stream?.getTracks().forEach(t=>t.enabled=false);clearTimeout(maxTimer);}if(s.phase==='speaking'){s.voicePaused=false;generation++;window.mentor531StopAudioPlayback?.();window.coach5112Voice?.stop();window.speechSynthesis?.cancel();s.resolveSpeech?.();s.nativeCancel?.();}if(s.phase==='opening'){generation++;releaseCapture();}setPhase('paused');setStatus('Sessão pausada. Microfone e voz interrompidos.');persistDraft();wake?.release().catch(()=>{});wake=null;}
async function resume(){if(!s?.pausedAt)return;s.pauseTotal+=Date.now()-s.pausedAt;s.pausedAt=0;await acquireWake();if(rec?.state==='paused'){pausedMillis+=Date.now()-pauseStart;pauseStart=0;stream?.getTracks().forEach(t=>t.enabled=true);rec.resume();if(audioRecorder?.state==='paused')audioRecorder.resume();setPhase('recording');setStatus('Ouvindo novamente…','recording');maxTimer=setTimeout(()=>stopRecording(true),Math.max(1000,(s.video?90000:s.capture==='manual'?180000:60000)-(Date.now()-recordStart-pausedMillis)));return;}if(s.pendingSpeech){await speakSequence(s.pendingSpeech,s.continueAfterSpeech);return;}if(s.controller||s.aiPending){setPhase(s.aiPending?'thinking':'processing');setStatus('Aguardando a operação em andamento…');return;}setPhase('idle');if(s.capture!=='text')await beginRecording();else setStatus('Escreva para continuar.');}
async function finish(){
  if(!s||!s.started||s.finished||s.finishing)return;s.finishing=true;generation++;s.controller?.abort();s.controller=null;window.mentor531StopAudioPlayback?.();window.coach5112Voice?.stop();window.speechSynthesis?.cancel();s.resolveSpeech?.();s.nativeCancel?.();setPhase('finishing');
  if(s.pausedAt){s.pauseTotal+=Date.now()-s.pausedAt;s.pausedAt=0;}s.seconds=elapsed();clearInterval(clock);clock=null;
  if(rec)await stopRecording(true);releaseCapture();wake?.release().catch(()=>{});wake=null;
  setStatus('Preparando o resumo da sessão…','processing');
  let result={};if(s.history.some(h=>h.role==='user')){try{result=await window.callCoachAI('session-summary',payload());}catch{result={__error:true};}}
  s.summary=result.__error||!result.summary?'Sessão registrada. Confira abaixo as falas e escolha o que deseja guardar.':String(result.summary);
  s.candidates=Array.isArray(result.memoryCandidates)?result.memoryCandidates.slice(0,5).map(x=>String(x).slice(0,700)):[];s.taskCandidates=Array.isArray(result.tasks)?result.tasks.slice(0,5).map(x=>String(x).slice(0,500)):[];s.nextAttempt=String(result.nextAttempt||s.lastReply?.nextAttempt||'');
  s.finished=true;s.finishing=false;s.endedAt=Date.now();saveSession();localStorage.removeItem(K.draft);setPhase('finished');setStatus(result.__error?'Sessão salva. A IA não conseguiu gerar o resumo; suas falas foram preservadas.':'Sessão finalizada e salva neste aparelho.');s.lastResponse=s.summary;s.lastReply={spoken:s.summary,spokenLanguage:'pt-BR'};renderReview();setPhase('finished');renderProgress();renderProjects();if(s.autoVoice)await speakSequence([{text:s.summary,lang:'pt-BR'}],false);
}
function serialSession(){return {id:s.id,area:s.area,title:s.title,startedAt:s.startedAt,endedAt:s.endedAt,day:day(),seconds:s.seconds,goal:s.goal,scenario:s.scenario,language:s.language,projectId:s.project?.id||'',projectName:s.project?.name||'',history:s.history,metrics:s.metrics,mediaIds:s.mediaIds,conversationMode:s.conversationMode||'free',guidedStudy:s.conversationMode==='guided'?s.options.guidedStudy||null:null,summary:s.summary,nextAttempt:s.nextAttempt,candidates:s.candidates,taskCandidates:s.taskCandidates,visual:s.visual||null};}
function saveSession(){const list=read(K.sessions,[]),record=serialSession(),at=list.findIndex(x=>x.id===s.id);if(at>=0)list[at]=record;else list.unshift(record);write(K.sessions,list);}
function guidedReview(history,metrics=[]){const answers=history.filter(h=>h.role==='user').map(h=>String(h.text||'')).filter(Boolean),all=answers.join(' '),words=all.trim().split(/\s+/).filter(Boolean).length,ne=(all.match(/(?:^|[^\p{L}])né(?=$|[^\p{L}])/giu)||[]).length,recorded=metrics.filter(x=>Number.isFinite(x.wpm)&&x.seconds>0);return {responses:answers.length,words,ne,wpm:recorded.length?Math.round(recorded.reduce((a,x)=>a+x.words,0)/recorded.reduce((a,x)=>a+x.seconds,0)*60):null};}
window.cv64GuidedReview=guidedReview;
function renderReview(){const box=$('cv54Review');box.hidden=false;const r=guidedReview(s.history,s.metrics);box.innerHTML=`<h3>Seu registro da sessão</h3><p>${esc(s.summary)}</p>${s.conversationMode==='guided'&&r.responses?`<p class="cv54-muted">Prática: ${r.responses} resposta(s) · ${r.words} palavras na transcrição/texto · ${r.ne} ocorrência(s) de “né”${r.wpm?' · ritmo estimado '+r.wpm+' palavras/min.':''}. Não mede pronúncia ou pausas reais.</p>`:''}${s.nextAttempt?`<div class="cv54-next"><strong>Próxima tentativa</strong><br>${esc(s.nextAttempt)}</div>`:''}<div class="cv54-actions"><button class="outline" id="cv54SaveExample">Guardar como exemplo</button><button class="outline" id="cv54NewTry">Refazer a prática</button>${s.mediaIds.length?'<button class="outline" id="cv54ShowMedia">Ouvir / assistir minha tentativa</button>':''}${s.frames?.length?'<button class="outline" id="cv54Visual">Analisar postura e enquadramento</button>':''}</div><div id="cv54ReviewMedia"></div><div id="cv54VisualResult"></div>${s.project?'<h4>O que guardar na memória da equipe?</h4><p class="cv54-muted">Nada entra na memória sem sua confirmação. Corrija o texto antes de guardar.</p>':''}<div id="cv54MemoryChoices">${s.project?s.candidates.map((v,i)=>`<div class="cv54-memory-row"><label><input type="checkbox" data-memory="${i}">Guardar este ponto</label><textarea id="cv54Memory${i}" maxlength="700">${esc(v)}</textarea></div>`).join(''):''}</div>${s.taskCandidates.length?'<h4>Possíveis tarefas</h4><p class="cv54-muted">Selecione apenas o que você decidiu fazer.</p>':''}${s.taskCandidates.map((v,i)=>`<div class="cv54-memory-row"><label><input type="checkbox" data-task="${i}">Adicionar à agenda de hoje</label><textarea id="cv54Task${i}" maxlength="500">${esc(v)}</textarea></div>`).join('')}<div class="cv54-actions">${s.project||s.taskCandidates.length?'<button class="primary" id="cv54ConfirmChoices">Confirmar itens selecionados</button>':''}<button class="secondary" id="cv54Done">Concluir e fechar</button></div><p id="cv54SavedMessage" class="cv54-form-message" role="status"></p>`;
  $('cv54SaveExample').onclick=()=>saveExample();$('cv54NewTry').onclick=()=>{const opts={...s.options,scenario:s.scenario,goal:s.nextAttempt||s.goal,lang:s.language,conversationMode:s.conversationMode};const area=s.area;close();window.coach54OpenSession(area,opts);};$('cv54ShowMedia')?.addEventListener('click',()=>showMedia(s.mediaIds,$('cv54ReviewMedia')));$('cv54Visual')?.addEventListener('click',analyzeVisual);$('cv54ConfirmChoices')?.addEventListener('click',confirmChoices);$('cv54Done').onclick=close;
}
function confirmChoices(){const memories=[...$('cv54Review').querySelectorAll('[data-memory]:checked')].map(e=>$(`cv54Memory${e.dataset.memory}`).value.trim()).filter(Boolean),tasks=[...$('cv54Review').querySelectorAll('[data-task]:checked')].map(e=>$(`cv54Task${e.dataset.task}`).value.trim()).filter(Boolean);if(memories.length&&s.project){const db=projects(),p=db.items.find(x=>x.id===s.project.id);if(p){p.memory=p.memory||[];for(const text of memories)if(!p.memory.some(m=>m.sessionId===s.id&&m.text===text))p.memory.push({id:uid(),text,day:day(),sessionId:s.id});write(K.projects,db);}}if(tasks.length){const key='coachvoice-dashboard-tasks-v50',list=read(key,[]);for(const title of tasks)if(!list.some(t=>t.sessionId===s.id&&t.title===title))list.push({id:uid(),day:day(),title,time:'',category:'Trabalho',priority:'normal',done:false,note:'',createdAt:Date.now(),sessionId:s.id});write(key,list);window.today52Render?.();window.dashboardOpen?.();}$('cv54SavedMessage').textContent=memories.length||tasks.length?'Itens confirmados e salvos.':'Nenhum item selecionado.';renderProjects();}
function saveExample(){const list=read(K.examples,[]);if(!list.some(x=>x.sessionId===s.id)){list.unshift({id:uid(),sessionId:s.id,title:s.scenario,area:s.area,tag:s.area==='gamemodel'?'Tática':s.area==='leadership'?'Gestão do grupo':'Comunicação',text:s.history.filter(h=>h.role==='user').map(h=>h.text).join('\n\n'),feedback:s.lastResponse,createdAt:Date.now()});write(K.examples,list);}$('cv54SavedMessage').textContent='Exemplo guardado na Biblioteca de situações.';renderExamples();}
async function analyzeVisual(){const button=$('cv54Visual'),box=$('cv54VisualResult');button.disabled=true;box.textContent='Analisando os quadros selecionados…';try{const response=await fetch('/api/session-vision',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({frames:s.frames,context:s.goal,transcript:s.history.filter(h=>h.role==='user').map(h=>h.text).join('\n')})});const result=await response.json();if(!response.ok)throw new Error(result.error);s.visual=result;saveSession();box.innerHTML=`<h4>Observações visuais</h4>${result.observations.map(o=>`<p><strong>${esc(o.evidence)}</strong><br>${esc(o.suggestion)}</p>`).join('')}<p class="cv54-muted">${esc(result.limits)}</p><div class="cv54-next">${esc(result.nextAttempt)}</div>`;}catch(e){box.textContent=e.message||'Não foi possível analisar. Seu vídeo está salvo.';}finally{button.disabled=false;}}
async function showMedia(ids,container){container.replaceChildren();for(const id of ids){try{const item=await mediaGet(id);if(!item)continue;const url=URL.createObjectURL(item.blob);mediaUrls.push(url);const media=document.createElement(item.kind==='video'?'video':'audio');media.controls=true;media.setAttribute('playsinline','');media.style.width='100%';media.style.maxHeight='300px';media.src=url;container.append(media);const a=document.createElement('a');a.href=url;a.download=`coachvoice-${item.id}.${item.blob.type.includes('mp4')?'mp4':item.blob.type.includes('ogg')?'ogg':'webm'}`;a.textContent='Baixar esta gravação';container.append(a);}catch{container.append(document.createTextNode('Não foi possível recuperar esta mídia.'));}}}
function cleanup(){generation++;clearInterval(clock);clock=null;window.mentor531StopAudioPlayback?.();window.coach5112Voice?.stop();window.speechSynthesis?.cancel();s?.controller?.abort();s?.resolveSpeech?.();s?.nativeCancel?.();if(rec){rec.onstop=null;try{rec.stop();}catch{}rec=null;}if(audioRecorder){audioRecorder.onstop=null;try{audioRecorder.stop();}catch{}audioRecorder=null;}releaseCapture();wake?.release().catch(()=>{});wake=null;mediaUrls.forEach(u=>URL.revokeObjectURL(u));mediaUrls=[];}
async function close(){if(s?.started&&!s.finished){if(!confirm('Pausar e guardar a sessão para continuar depois? Cancelar mantém a sessão aberta. Use Finalizar para concluir.'))return;if(rec){setStatus('Envie ou encerre a gravação antes de fechar a sessão.','error');return;}s.seconds=elapsed();if(!persistDraft()){setStatus('Não foi possível guardar o rascunho. A sessão permanece aberta. Exporte um backup.','error');return;}cleanup();s=null;$('cv54Session').close();document.body.classList.remove('cv54-no-scroll');window.dispatchEvent(new Event('cv65-draft-updated'));return;}cleanup();$('cv54Session').close();document.body.classList.remove('cv54-no-scroll');lastFocus?.focus?.();}
const projectFields=[['name','Equipe','text'],['season','Temporada','text'],['competition','Competição','text'],['division','Divisão','text'],['group','Grupo','text'],['preseasonStart','Início da pré-temporada','date'],['competitionStart','Início da competição','date'],['stage','Momento da temporada','select'],['objective','Objetivo da equipe','textarea'],['model','Modelo de jogo e princípios','textarea'],['squad','Perfil do elenco e necessidades','textarea'],['staff','Comissão e responsabilidades','textarea'],['structure','Estrutura e recursos disponíveis','textarea'],['process','Processo atual e dificuldades','textarea'],['source','Fontes do calendário e regulamento','textarea'],['verifiedAt','Data da conferência','date'],['dataStatus','Situação dos dados','select']];
function projectForm(){const article=document.createElement('article');article.id='cv54ProjectCard';article.className='card';article.innerHTML=`<span class="label">PROJETO DA TEMPORADA</span><h3>O contexto que acompanha suas conversas</h3><p class="cv54-muted">Cadastre os fatos da equipe. Calendário, grupo e regulamento são informados e conferidos por você; a IA não busca nem inventa esses dados.</p><label class="cv54-field">Projeto ativo<select id="cv54ProjectSelect"></select></label><div class="cv54-actions"><button class="outline" id="cv54NewProject">Novo projeto</button></div><form id="cv54ProjectForm"><div class="cv54-grid" style="margin-top:18px">${projectFields.map(([key,label,type])=>`<label class="cv54-field ${type==='textarea'?'cv54-full':''}">${label}${type==='textarea'?`<textarea name="${key}" maxlength="${key==='source'?900:1200}"></textarea>`:type==='select'?`<select name="${key}">${(key==='stage'?['Pré-temporada','Competição','Transição','Planejamento']:['draft','confirmed']).map(v=>`<option value="${v}">${v==='draft'?'Em elaboração':v==='confirmed'?'Conferidos por mim':v}</option>`).join('')}</select>`:`<input name="${key}" type="${type}" maxlength="120" ${key==='name'?'required':''}>`}</label>`).join('')}</div><div class="cv54-actions"><button class="primary" type="submit">Salvar projeto e ativar</button><button class="outline" type="button" id="cv54General">Usar prática geral</button></div></form><p id="cv54ProjectMessage" class="cv54-form-message" role="status"></p><h4>Memória revisável da equipe</h4><p class="cv54-muted">Apenas pontos que você confirmou nas sessões. Você pode corrigir ou remover um ponto da memória ativa.</p><div id="cv54ProjectMemory"></div>`;
  $('profile').insertBefore(article,$('profile').children[2]||null);$('cv54ProjectForm').onsubmit=e=>{e.preventDefault();saveProject();};$('cv54ProjectSelect').onchange=e=>{const db=projects();db.active=e.target.value;write(K.projects,db);renderProjects();};$('cv54NewProject').onclick=()=>{ $('cv54ProjectForm').reset();$('cv54ProjectForm').dataset.editId='';$('cv54ProjectForm').elements.name.focus();};$('cv54General').onclick=()=>{const db=projects();db.active='';write(K.projects,db);renderProjects();};renderProjects();
}
function renderProjects(){if(!$('cv54ProjectSelect'))return;const db=projects(),p=activeProject(),form=$('cv54ProjectForm');$('cv54ProjectSelect').innerHTML='<option value="">Prática geral · sem projeto ativo</option>'+db.items.map(x=>`<option value="${esc(x.id)}">${esc(x.name)} · ${esc(x.season||'temporada')}</option>`).join('');$('cv54ProjectSelect').value=db.active;form.reset();form.dataset.editId=p?.id||'';if(p)for(const [key] of projectFields)form.elements[key].value=p[key]||'';$('cv54ProjectMemory').innerHTML=p?.memory?.length?p.memory.map(m=>`<div class="cv54-memory-row"><small>${esc(m.day)}</small><textarea data-edit-memory="${esc(m.id)}" maxlength="700">${esc(m.text)}</textarea><div class="cv54-actions"><button class="outline" data-save-memory="${esc(m.id)}">Salvar correção</button><button class="outline" data-remove-memory="${esc(m.id)}">Remover da memória ativa</button></div></div>`).join(''):'<p class="cv54-muted">Nenhum ponto confirmado neste projeto.</p>';
  $('cv54ProjectMemory').querySelectorAll('[data-save-memory]').forEach(b=>b.onclick=()=>{const db=projects(),p=db.items.find(x=>x.id===db.active),m=p?.memory.find(m=>m.id===b.dataset.saveMemory);if(m){m.text=$('cv54ProjectMemory').querySelector(`[data-edit-memory="${CSS.escape(m.id)}"]`).value.trim();write(K.projects,db);$('cv54ProjectMessage').textContent='Memória corrigida.';}});$('cv54ProjectMemory').querySelectorAll('[data-remove-memory]').forEach(b=>b.onclick=()=>{const db=projects(),p=db.items.find(x=>x.id===db.active);if(p){p.memory=p.memory.filter(m=>m.id!==b.dataset.removeMemory);write(K.projects,db);renderProjects();}});
  document.querySelectorAll('.cv54-team-status').forEach(e=>e.textContent=p?`${p.name} · ${p.stage||'fase a definir'}`:'Escolha um projeto na engrenagem ou faça uma prática geral.');
}
function saveProject(){const form=$('cv54ProjectForm'),db=projects(),data=Object.fromEntries(new FormData(form));data.name=data.name.trim();if(!data.name)return;let p=db.items.find(x=>x.id===form.dataset.editId);if(!p){p={id:uid(),memory:[]};db.items.push(p);}Object.assign(p,data,{updatedAt:Date.now()});db.active=p.id;if(write(K.projects,db)){$('cv54ProjectMessage').textContent='Projeto salvo. Ele estará disponível nas próximas sessões.';renderProjects();}}
function entries(){for(const [area,conf]of Object.entries(AREAS)){const page=$(area);if(!page)continue;const card=document.createElement('article');card.className='cv54-entry';card.innerHTML=`<div><small>SESSÃO COM VOZ E CONTEXTO</small><h3>${esc(conf.title)}</h3><p>${esc(conf.goal)}</p><p class="cv54-muted cv54-team-status" style="margin-top:8px"></p></div><button class="primary">${conf.video?'Abrir sessão de vídeo':'Abrir sessão'}</button>`;card.querySelector('button').onclick=()=>window.coach54OpenSession(area,area==='lessonDetail'?lessonStudyOptions():{});page.prepend(card);}
  document.querySelector('.mentor531-voice-panel')?.classList.add('hidden');
}
function evolution(){const article=document.createElement('article');article.className='card';article.id='cv54Evolution';article.innerHTML='<span class="label">EVOLUÇÃO DAS SESSÕES</span><h3>Seu trabalho, com exemplos concretos</h3><div class="cv54-grid"><label class="cv54-field">Período<select id="cv54ProgressPeriod"><option value="7">7 dias</option><option value="30" selected>30 dias</option><option value="90">90 dias</option><option value="0">Todo o histórico</option></select></label><label class="cv54-field">Área<select id="cv54ProgressArea"><option value="">Todas as áreas</option>'+Object.entries(AREAS).map(([k,v])=>`<option value="${k}">${esc(v.title)}</option>`).join('')+'</select></label></div><div id="cv54ProgressStats"></div><div id="cv54ProgressChart" class="cv54-chart" role="img" aria-label="Sessões concluídas nos últimos sete dias"></div><h4>Comparar duas tentativas</h4><p class="cv54-muted">Compare tempo gravado, palavras e marcadores textuais. A transcrição não mede qualidade da pronúncia, emoção ou tom de voz.</p><div class="cv54-grid"><label class="cv54-field">Primeira tentativa<select id="cv54CompareA"></select></label><label class="cv54-field">Segunda tentativa<select id="cv54CompareB"></select></label></div><div id="cv54Compare" class="cv54-grid cv54-compare" style="margin-top:15px"></div><div id="cv54SessionHistory"></div>';
  $('progress').prepend(article);$('cv54ProgressPeriod').onchange=renderProgress;$('cv54ProgressArea').onchange=renderProgress;$('cv54CompareA').onchange=renderCompare;$('cv54CompareB').onchange=renderCompare;renderProgress();
}
function renderProgress(){if(!$('cv54ProgressStats'))return;const all=read(K.sessions,[]),period=Number($('cv54ProgressPeriod').value),area=$('cv54ProgressArea').value,cut=period?Date.now()-period*86400000:0,list=all.filter(x=>x.startedAt>=cut&&(!area||x.area===area));$('cv54ProgressStats').innerHTML=`<div class="cv54-stats"><div class="cv54-stat"><strong>${list.length}</strong><small>Sessões concluídas</small></div><div class="cv54-stat"><strong>${Math.round(list.reduce((n,x)=>n+(x.seconds||0),0)/60)}</strong><small>Minutos em sessão</small></div><div class="cv54-stat"><strong>${new Set(list.map(x=>x.area)).size}</strong><small>Áreas praticadas</small></div></div>`;const bars=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;bars.push({label:d.toLocaleDateString('pt-BR',{weekday:'short'}),count:list.filter(x=>x.day===key).length});}const max=Math.max(1,...bars.map(b=>b.count));$('cv54ProgressChart').innerHTML=bars.map(b=>`<div class="cv54-bar" title="${esc(b.label)}: ${b.count} sessões"><i style="height:${Math.max(2,b.count/max*90)}%"></i><span>${esc(b.label)} · ${b.count}</span></div>`).join('');const opts='<option value="">Escolha uma sessão</option>'+list.map(x=>`<option value="${esc(x.id)}">${esc(x.title)} · ${esc(x.scenario)} · ${new Date(x.startedAt).toLocaleDateString('pt-BR')}</option>`).join('');for(const id of ['cv54CompareA','cv54CompareB']){const v=$(id).value;$(id).innerHTML=opts;if(list.some(x=>x.id===v))$(id).value=v;}$('cv54SessionHistory').innerHTML=list.length?list.slice(0,30).map(x=>`<article class="cv54-record"><span class="cv54-tag">${esc(x.title)}</span><span class="cv54-tag">${esc(x.day)}</span><strong>${esc(x.scenario)}</strong><p>${esc(x.summary)}</p>${x.nextAttempt?`<p class="cv54-next">${esc(x.nextAttempt)}</p>`:''}<button class="outline" data-open-session="${esc(x.id)}">Ver falas e gravações</button></article>`).join(''):'<p class="cv54-muted">Finalize uma sessão para começar seu histórico. Os registros antigos continuam disponíveis nas áreas originais.</p>';$('cv54SessionHistory').querySelectorAll('[data-open-session]').forEach(b=>b.onclick=()=>openSaved(b.dataset.openSession));renderCompare();}
function sessionMetrics(x){const m=x.metrics||[],seconds=m.reduce((v,a)=>v+(a.seconds||0),0),words=m.reduce((v,a)=>v+(a.words||0),0);return{seconds,words,wpm:seconds?Math.round(words/seconds*60):null,fillers:m.reduce((v,a)=>v+(a.fillers||0),0)};}
async function renderCompare(){if(!$('cv54Compare'))return;const a=$('cv54CompareA').value,b=$('cv54CompareB').value,box=$('cv54Compare');box.replaceChildren();if(!a||!b||a===b){box.textContent='Selecione duas sessões diferentes.';return;}const list=read(K.sessions,[]);for(const id of [a,b]){const x=list.find(x=>x.id===id);if(!x)continue;const m=sessionMetrics(x),el=document.createElement('article');el.className='cv54-review';el.innerHTML=`<h4>${esc(x.title)} · ${esc(x.scenario)}</h4><p>${esc(x.day)} · ${esc(x.projectName||'Prática geral')}</p><p>Gravação: ${m.seconds}s · ${m.words} palavras · ${m.wpm??'—'} palavras/min · ${m.fillers} marcadores textuais</p><p>${esc(x.nextAttempt||x.summary)}</p><div class="cv54-media"></div>`;box.append(el);await showMedia(x.mediaIds||[],el.querySelector('.cv54-media'));}const first=list.find(x=>x.id===a),second=list.find(x=>x.id===b);if(first&&second&&(first.area!==second.area||first.scenario!==second.scenario)){const p=document.createElement('p');p.className='cv54-muted cv54-full';p.textContent='Estas sessões têm atividades diferentes. Use a comparação para revisar exemplos; os números não indicam melhora por si só.';box.append(p);}}
async function openSaved(id){const record=read(K.sessions,[]).find(x=>x.id===id);if(!record)return;window.coach54OpenSession(record.area);Object.assign(s,record,{started:true,finished:true,phase:'finished',candidates:[],taskCandidates:[]});renderLog();setPhase('finished');setStatus('Registro salvo. Microfone e câmera desligados.');renderReview();}
function examples(){const article=document.createElement('article');article.id='cv54Examples';article.className='card';article.innerHTML='<span class="label">SEUS EXEMPLOS</span><h3>Situações do seu trabalho</h3><label class="cv54-field">Filtrar exemplos<input id="cv54ExampleSearch" placeholder="Pressão, gestão, comunicação…"></label><div id="cv54ExampleList"></div>';$('library').prepend(article);$('cv54ExampleSearch').oninput=renderExamples;renderExamples();}
function renderExamples(){if(!$('cv54ExampleList'))return;const query=$('cv54ExampleSearch').value.toLowerCase(),list=read(K.examples,[]).filter(x=>`${x.title} ${x.tag} ${x.text}`.toLowerCase().includes(query));$('cv54ExampleList').innerHTML=list.length?list.map(x=>`<article class="cv54-record"><span class="cv54-tag">${esc(x.tag)}</span><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p><details><summary>Feedback da tentativa</summary><p>${esc(x.feedback)}</p></details><div class="cv54-actions"><button class="outline" data-practice-example="${esc(x.id)}">Praticar novamente</button></div></article>`).join(''):'<p class="cv54-muted">Ao finalizar uma sessão, use Guardar como exemplo. Seus materiais existentes continuam abaixo.</p>';$('cv54ExampleList').querySelectorAll('[data-practice-example]').forEach(b=>b.onclick=()=>{const x=list.find(x=>x.id===b.dataset.practiceExample);if(x)window.coach54OpenSession(x.area,{scenario:x.title,goal:'Refaça esta situação: '+x.text.slice(0,650)});});}
function resumeSavedDraft(id){if(s?.started&&!s.finished){$('cv54Session').showModal?.();return;}const current=read(K.draft,null),arch=read('cv65-archived-drafts',[]),draft=id&&id!==current?.id?arch.find(x=>x.id===id):current;if(!draft?.history?.length)return;if(draft!==current){if(current&&!write('cv65-archived-drafts',[current,...arch.filter(x=>x.id!==draft.id)]))return;else if(!current)write('cv65-archived-drafts',arch.filter(x=>x.id!==draft.id));}window.coach54OpenSession(draft.area,{...(draft.options||{}),scenario:draft.scenario,goal:draft.goal,lang:draft.language,guidedStudy:draft.guidedStudy,conversationMode:draft.conversationMode,cv65Restoring:true});if(!s)return;const opts=s.options;Object.assign(s,draft,{options:opts,started:true,finished:false,startedAt:Date.now()-(draft.seconds||0)*1000,pauseTotal:0,capture:draft.capture||'manual',autoVoice:draft.autoVoice!==false,voiceMode:draft.voiceMode||'gemini',voiceGender:draft.voiceGender||'auto',language:draft.language||'pt-BR',project:projects().items.find(p=>p.id===draft.projectId)||null,phase:'idle',lastResponse:draft.lastResponse||draft.history.filter(h=>h.role==='assistant').at(-1)?.text||''});$('cv54Setup').hidden=true;$('cv54LiveContext').hidden=false;$('cv54LiveContext').textContent=s.scenario+' · '+(s.project?.name||'Prática geral')+' · Sessão retomada';renderLog();const pending=s.history.at(-1)?.role==='user';setPhase(pending?'error':'idle');$('cv54RetryAI').hidden=!pending;if(pending)$('cv54RetryAI').textContent='Continuar resposta do Coach';setStatus(pending?'Sua última fala foi salva. Toque em Continuar resposta do Coach.':'Retomada no último exercício. Responda ou toque em Repetir resposta.');clock=setInterval(()=>{if(s){s.seconds=elapsed();$('cv54Time').textContent=String(Math.floor(s.seconds/60)).padStart(2,'0')+':'+String(s.seconds%60).padStart(2,'0');}},1000);persistDraft();}
window.cv65StudyDrafts=()=>[read(K.draft,null),...read('cv65-archived-drafts',[])].filter(x=>x?.history?.length);
window.cv65ResumeStudy=resumeSavedDraft;
function restoreDraft(){if(!window.cv65StudyDrafts().length)return;const card=document.createElement('article');card.className='cv54-entry';card.innerHTML='<div><small>SESSÃO INTERROMPIDA</small><h3>Continue de onde parou</h3><p>Suas falas e o último exercício foram preservados.</p></div><button class="primary">Retomar sessão</button>';$('dashboard').prepend(card);card.querySelector('button').onclick=()=>resumeSavedDraft();}

function lessonStudyOptions(){
  const title=$('lessonTitle')?.textContent?.trim()||'Praticar a aula atual';
  const lesson=typeof currentLesson!=='undefined'&&typeof findLesson==='function'?findLesson(currentLesson)?.lesson:null;
  const lang=lesson?.[5]||'pt-BR';
  return {scenario:title,goal:'Praticar o objetivo da aula: '+title,lang,conversationMode:'guided',guidedStudy:{title,kind:'Aula'},studyContext:{purpose:'study',title,body:String(lesson?.[4]||$('lessonContent')?.textContent||'').slice(0,5000),source:'Aula aberta no CoachVoice'}};
}
function wireSessionEntries(){
  if(typeof window.spanishSpeakBasic==='function')window.spanishSpeakBasic=()=>{const target=$('spanishBasicPhrase')?.textContent?.trim()||'';window.coach54OpenSession('spanish',{scenario:'Repetição da aula',goal:'Ouça e repita esta frase: '+target,prompt:target,target,lang:localStorage.getItem('coachvoice-spanish-accent-v50')||'es-ES'});};
  const originalDictate=window.dictateTo;if(typeof originalDictate==='function')window.dictateTo=(id,lang,options={})=>{const area=currentRoute();if(['english','spanish','oratory','interviews','leadership','gamemodel','daily','coachprep','lessonDetail'].includes(area)){window.coach54OpenSession(area,{lang,onText:text=>{const field=$(id);if(field)field.value=text;},goal:options.label||AREAS[area]?.goal});}else originalDictate(id,lang,options);};
  document.querySelectorAll('[onclick="mentor42StartCall()"]').forEach(b=>b.onclick=()=>window.coach54OpenSession('mentor'));
  document.querySelectorAll('[onclick="mentor43StartVideoCall()"]').forEach(b=>b.onclick=()=>{window.coach54OpenSession('mentor');$('cv54Video').checked=true;$('cv54Capture').value='manual';});
  document.querySelectorAll('[onclick^="mentor48StartDayPrompt"]').forEach(b=>{const label=b.textContent.trim().replace(/\s+/g,' ');b.onclick=()=>window.coach54OpenSession('daytoday',{scenario:label,goal:label});});
  $('beginnerMicBtn')?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();const target=$('beginnerPhrase')?.textContent?.trim();window.coach54OpenSession('english',{scenario:'Repetição da aula',goal:'Ouça e repita esta frase: '+target,prompt:target,target,lang:typeof englishAccent==='string'?englishAccent:'en-US'});},true);
  $('lessonMicBtn')?.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();window.coach54OpenSession('lessonDetail',lessonStudyOptions());},true);
}
function init(){template();entries();wireSessionEntries();projectForm();evolution();examples();renderProjects();restoreDraft();}
document.addEventListener('visibilitychange',()=>{if(s?.started&&!s.finished){if(document.hidden){pause();setStatus('Sessão pausada porque o aplicativo ficou em segundo plano. Suas falas anteriores estão salvas.');}else if(!s.pausedAt)acquireWake();}});
window.addEventListener('pagehide',()=>{persistDraft();cleanup();});window.addEventListener('coachvoice:identity',renderProjects);
window.coach54OpenProject=()=>{window.go('profile');$('cv54ProjectCard')?.scrollIntoView({behavior:'smooth',block:'start'});};

function voiceRate(){const saved=read('coachvoice-conversation-v54',{});return [1,1.15,1.25].includes(Number(saved.speed))?Number(saved.speed):1;}
function stopSpeech(){if(!s)return;generation++;window.mentor531StopAudioPlayback?.();window.coach5112Voice?.stop();window.speechSynthesis?.cancel();s.resolveSpeech?.();s.nativeCancel?.();s.resolveSpeech=null;s.pendingSpeech=null;s.blockedSpeech=null;s.audioFallback=null;s.voicePaused=false;setPhase(s.finished?'finished':s.pausedAt?'paused':'idle');setStatus('Voz interrompida. Sua resposta continua salva.');}
window.coach56StopSpeech=stopSpeech;
window.coach5111HearReply=()=>{
  if(!s||(!s.lastResponse&&!s.blockedSpeech))return;
  // A ação vem de um toque real; reinicia o trecho bloqueado sem chamar a IA.
  if(s.audioFallback && $('cv54Audio')?.src?.startsWith('blob:')){
    const recovery=s.audioFallback,session=s,audio=$('cv54Audio');
    s.audioFallback=null;
    audio.onended=()=>{
      if(s!==session)return;
      s.blockedSpeech=null;s.pendingSpeech=null;
      const rest=recovery.segments.slice(1);
      if(rest.length)speakSequence(rest,recovery.continueListening);
      else if(recovery.continueListening)afterResponse();
      else{setPhase('idle');setStatus('Resposta concluída. Toque em Falar quando quiser.');}
    };
    audio.onerror=()=>{if(s===session){setPhase('idle');setStatus('O arquivo de voz falhou. Tente o teste de áudio no Perfil.','error');}};
    audio.play().then(()=>{if(s===session){setPhase('speaking');setStatus('Reproduzindo áudio alternativo…','speaking');}})
      .catch(error=>{if(s===session){s.audioFallback=recovery;setPhase('idle');setStatus('iPhone bloqueou o som: '+(error?.name||'erro')+'. Abra Perfil → Diagnóstico de áudio.','error');}});
    return;
  }
  if(s.blockedSpeech){const pending=s.blockedSpeech;s.blockedSpeech=null;speakSequence(pending.segments,pending.continueListening);return;}
  repeat(false);
};
window.coach5113AlternateReply=async()=>{
  if(!s?.lastResponse)return;
  // Alternativa explícita caso Safari marque 'concluído' mas o iPhone não emita som.
  // Não chama a IA de conversa novamente: solicita apenas áudio da resposta salva.
  s.voiceMode='gemini';s.autoVoice=true;persistDraft();stopSpeech();const session=s,turn=generation;
  const text=String(s.lastReply?.spoken||s.lastResponse||'').slice(0,3000),audio=$('cv54Audio');
  setPhase('speaking');setStatus('Preparando a mesma resposta pela voz Gemini…','processing');
  try{
    await window.mentor531PlayAudio(text,{
      player:audio,box:$('cv54PlaybackBox'),language:s.lastReply?.spokenLanguage||s.language,
      onStatus:message=>{if(s===session&&turn===generation)setStatus(message,'speaking');},
      onEnded:()=>{if(s===session&&turn===generation){setPhase('idle');setStatus('Resposta concluída. Microfone fechado.');}},
      onBlocked:()=>{if(s===session&&turn===generation){setPhase('idle');setStatus('Áudio preparado. Toque em ▶ no reprodutor para ouvir no iPhone.','error');}},
      onError:()=>{if(s===session&&turn===generation){setPhase('idle');setStatus('Falha no reprodutor. Veja Perfil → Diagnóstico de áudio.','error');}}
    });
  }catch(error){if(s===session&&turn===generation){setPhase('idle');setStatus('Gemini indisponível: '+(error?.message||'falha')+'. A resposta permanece no texto.','error');}}
};
window.coach5111DeviceReply=async()=>{if(!s?.lastResponse)return;
  if(!window.coach5112Voice?.canSpeak()){setStatus('Não há voz do aparelho disponível neste navegador.','error');return;}
  s.voiceMode='device';s.autoVoice=true;persistDraft();stopSpeech();setPhase('speaking');setStatus('Voz do aparelho (pode ser diferente da voz escolhida)…','speaking');
  const session=s,text=String(s.lastReply?.spoken||s.lastResponse||''),lang=s.lastReply?.spokenLanguage||s.language;
  const ok=await speakNative(text.slice(0,3000),lang,true);
  if(s===session&&s?.phase==='speaking'){setPhase('idle');setStatus(ok?'Voz do aparelho concluída. Microfone fechado.':'A voz do aparelho não respondeu. A resposta continua disponível em texto.',ok?'ready':'error');}
};
window.coach56Interrupt=async()=>{if(!s||s.finished||s.finishing||s.controller||s.aiPending)return;if(rec?.state==='recording'){await stopRecording(true);return;}stopSpeech();s.capture='manual';if(s.pausedAt){await resume();return;}await start();};
window.coach56PauseSpeech=()=>{if(!s||s.phase!=='speaking')return;const audio=$('cv54Audio');if(s.voicePaused){if(s.voicePauseNative){s.nativePauseTimer?.(false);window.coach5112Voice?.resume();window.speechSynthesis?.resume();}else audio.play().catch(()=>setStatus('Toque no reprodutor para continuar.','error'));s.voicePaused=false;setStatus('Mentor respondendo…','speaking');}else if(window.speechSynthesis?.speaking||!audio.paused){s.voicePauseNative=!!window.speechSynthesis?.speaking;if(s.voicePauseNative){s.nativePauseTimer?.(true);window.coach5112Voice?.pause();}else audio.pause();s.voicePaused=true;setStatus('Resposta pausada. Continue para ouvir do mesmo ponto.');}window.dispatchEvent(new Event('coachvoice:voice-player'));};
window.coach56SetSpeed=rate=>{const old=read('coachvoice-conversation-v54',{});write('coachvoice-conversation-v54',{...old,speed:rate});const prefs=read('coachvoice-v52-settings',{});write('coachvoice-v52-settings',{...prefs,voiceRate:rate});$('cv54Audio').playbackRate=rate;if(s?.nativeUtterance&&s.phase==='speaking'){stopSpeech();repeat(false);}return rate;};
window.coach56State=()=>({area:s?.area,conversationMode:s?.conversationMode||s?.options?.conversationMode,phase:s?.phase,voicePaused:!!s?.voicePaused,finished:!!s?.finished,capture:s?.capture,started:!!s?.started,blockedSpeech:!!s?.blockedSpeech,audioFailed:!!s?.audioFailed,hasReply:!!s?.lastResponse,video:!!s?.video});

window.coach54OpenSaved=openSaved;window.coach54RefreshProgress=renderProgress;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

