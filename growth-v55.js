(() => {
'use strict';

const DEV_KEY='coachvoice-growth-devotional-v55';
const INSIGHT_KEY='coachvoice-growth-insight-v55';
const HISTORY_KEY='coachvoice-growth-history-v55';
const LIBRARY_KEY='coachvoice-growth-library-v55';
const currentDisplayed={devotional:null,insight:null};
const DEV_ARCHIVE='coachvoice-devotional-archive-v514', DEV_NOTES='coachvoice-devotional-notes-v514', DEV_BOOK='coachvoice-devotional-book-v514';
let devotionalDate=null, devotionalRequest=0;
const devFields=['title','reference','passage','reflection','athleteReflection','coachReflection','practice','prayer','question'];
const isCompleteDev=d=>!!d&&devFields.every(k=>typeof d[k]==='string'&&d[k].trim());
const validDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T12:00:00'))&&dayKey(new Date(v+'T12:00:00'))===v;
const dayOfYear=v=>Math.floor((Date.parse(v+'T00:00:00Z')-Date.UTC(Number(v.slice(0,4)),0,1))/86400000)+1;
function devBookKey(date){return date.slice(5)==='02-29'?'02-28':date.slice(5);}
function devArchive(){return read(DEV_ARCHIVE,{});}
function storedDev(date){return devArchive()[date]||(date===dayKey()?cacheForToday(DEV_KEY)?.data:null);}
function saveDev(date,data){const all=devArchive();all[date]=data;save(DEV_ARCHIVE,all);if(date===dayKey()&&!data.__localExample)save(DEV_KEY,{date,data,source:'ai'});}
function devotionalText(d){return [['Passagem',`${d.reference}. ${d.passage}`],['Reflexão bíblica',d.reflection],['Para o atleta',d.athleteReflection],['Para o treinador',d.coachReflection],['Aplicação prática',d.practice],['Oração',d.prayer],['Pergunta para refletir',d.question]].map(([label,value])=>`${label}. ${value||''}`).join('\n\n');}


const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(f));}catch{return f;}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));

const fallbackDevotionals=[
 {title:'Confiança antes da resposta',reference:'Provérbios 3:5–6',passage:'A passagem convida a confiar em Deus de todo o coração, sem tratar a própria compreensão como única referência, e a reconhecê-lo no caminho.',reflection:'Nem toda decisão precisa nascer da pressa de ter certeza. Há momentos em que sabedoria é reconhecer o limite da própria visão, agir com responsabilidade e deixar espaço para a direção de Deus. Confiar não significa abandonar critérios ou deixar de pensar. Significa não transformar controle em segurança. Hoje, diante do que ainda não está claro, você pode fazer sua parte com honestidade e não carregar a obrigação de prever tudo. Uma decisão madura pode juntar reflexão, escuta, oração e coragem para avançar sem ter todas as respostas.',prayer:'Deus, dá-me sabedoria para fazer minha parte com clareza e humildade. Ajuda-me a confiar em Ti sem agir por ansiedade e a escolher o que é correto mesmo quando eu não consigo enxergar todo o caminho. Amém.',practice:'Antes de uma decisão importante hoje, reserve dois minutos: reconheça o que você sabe, o que ainda não sabe e entregue a Deus aquilo que não está sob seu controle.'},
 {title:'Força que não precisa provar nada',reference:'Isaías 40:31',passage:'O texto aponta para uma esperança renovada em Deus, capaz de sustentar quem precisa continuar caminhando mesmo quando as próprias forças diminuem.',reflection:'Existem dias em que perseverar não parece heroico. É apenas continuar com fidelidade, sem espetáculo. A esperança bíblica não exige fingir que você nunca se cansa; ela permite admitir limites sem entregar o rumo. Renovar forças pode significar parar um pouco, reorganizar prioridades, pedir ajuda ou simplesmente fazer com atenção o próximo passo possível. A confiança em Deus não elimina o peso do dia, mas muda a forma de carregá-lo: você não precisa provar valor pela quantidade de coisas que consegue suportar sozinho.',prayer:'Senhor, quando minhas forças forem pequenas, sustenta meu coração. Ensina-me a não confundir pressa com compromisso e a caminhar com constância, confiança e humildade. Amém.',practice:'Escolha hoje uma coisa importante para fazer com presença e constância, sem tentar resolver tudo de uma vez.'},
 {title:'Paz para o que ainda está aberto',reference:'Filipenses 4:6–9',passage:'Paulo orienta a levar preocupações a Deus em oração e a dirigir a mente ao que é verdadeiro, justo e digno, em vez de alimentar continuamente a ansiedade.',reflection:'Preocupação costuma pedir repetição: pensar outra vez, imaginar outra possibilidade, revisar a mesma conversa. A passagem não trata oração como técnica para controlar o resultado. Ela aponta para uma forma diferente de permanecer diante da incerteza. Você pode apresentar a Deus aquilo que pesa e, depois, escolher conscientemente onde colocar sua atenção. Nem todo pensamento merece permanência. Nem toda possibilidade precisa ser ensaiada. A mente também precisa de direção. Hoje, talvez a prática de fé seja simples: reconhecer a preocupação, orar com sinceridade e voltar ao que é verdadeiro e necessário agora.',prayer:'Deus, recebe aquilo que hoje ocupa minha mente. Dá-me discernimento para não alimentar medos sem base e serenidade para cuidar do que está diante de mim. Guarda meus pensamentos e minhas decisões. Amém.',practice:'Quando perceber que voltou pela terceira vez ao mesmo pensamento, pare, faça uma oração curta e escolha uma ação concreta que pertence ao presente.'}
];
const fallbackApplications=[
 {athleteReflection:'Antes de reagir a uma decisão da comissão, escute a orientação, peça clareza com respeito e concentre-se no que pode melhorar no treino. Confiar em Deus não substitui o trabalho responsável.',coachReflection:'Antes de definir a escalação ou conversar com um atleta, confronte suas impressões com fatos e escute a comissão. Decida com critério e humildade, sem prometer um resultado que não controla.',question:'Que decisão no futebol posso tomar hoje com mais humildade e menos ansiedade?'},
 {athleteReflection:'Se o cansaço estiver afetando seu rendimento, converse com a comissão e respeite a recuperação. Perseverar também é cuidar do corpo e manter constância no processo.',coachReflection:'Observe a carga e a disposição do elenco antes de exigir mais intensidade. Liderar com sabedoria inclui escutar a equipe, respeitar limites e reorganizar o trabalho.',question:'Onde preciso trocar a pressa pela constância?'},
 {athleteReflection:'Depois de um erro em campo, reconheça o que aconteceu, aprenda com a orientação e volte sua atenção para a próxima jogada, sem transformar o erro em identidade.',coachReflection:'Após uma derrota ou crítica, separe fatos de suposições. Ore, avalie o jogo com calma e escolha uma prioridade de trabalho para a equipe.',question:'Qual preocupação posso entregar a Deus e transformar em uma ação responsável?'}
];
function localDev(date){const i=Number(date.replaceAll('-',''))%fallbackDevotionals.length;return {...fallbackDevotionals[i],...fallbackApplications[i],__localExample:true};}
const fallbackInsights=[
 {title:'Critério antes da conversa',topic:'Gestão de grupo',idea:'Conversas difíceis ficam mais claras quando o treinador separa três coisas: o fato observado, o critério usado e o próximo passo esperado.',why:'Sem essa separação, a conversa pode virar opinião sobre a pessoa. Com um critério claro, o foco volta ao comportamento e à decisão.',example:'Em vez de “você não está comprometido”, é mais útil partir de algo observável, explicar o padrão esperado e combinar o que precisa acontecer a seguir.',practice:'Antes de uma conversa importante hoje, escreva em uma linha: fato → critério → próximo passo.'},
 {title:'Nem toda informação precisa chegar hoje',topic:'Comunicação',idea:'Uma equipe pode receber melhor uma mensagem quando a informação é distribuída de acordo com o momento em que será usada.',why:'Acumular orientação cedo demais aumenta ruído e reduz o que realmente será lembrado perto da ação.',example:'Em uma semana de jogo, alguns princípios podem aparecer no primeiro treino, enquanto detalhes de bola parada ou gatilhos específicos ficam mais próximos do momento em que serão executados.',practice:'Revise uma comunicação de hoje e retire tudo que não precisa ser usado ainda.'},
 {title:'Decisão forte, porta aberta para revisão',topic:'Tomada de decisão',idea:'Coerência não significa nunca revisar uma decisão. Significa saber por que ela foi tomada e quais evidências justificariam mudá-la.',why:'Quando o critério é explícito, revisar deixa de parecer fraqueza e passa a ser parte do processo.',example:'Uma escolha de função ou estratégia pode permanecer enquanto o comportamento esperado aparece; se os sinais definidos mudarem, a decisão também pode mudar.',practice:'Pegue uma decisão atual e escreva: “Eu mantenho enquanto…” e “Eu reviso se…”.'}
];

function dailyFallback(list){
  const d=new Date();
  const seed=Number(`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`);
  return {...list[seed%list.length]};
}
function history(){return read(HISTORY_KEY,[])}
function setHistory(items){save(HISTORY_KEY,items.slice(0,800))}
function record(type,data,extra={},date=dayKey()){
  const h=history();
  const id=`${type}:${date}`;
  const existing=h.find(x=>x.id===id);
  const item={id,type,date,title:data.title||'',topic:data.topic||'',reference:data.reference||'',completed:true,important:existing?.important||false,application:data.practice||data.application||'',...extra,updatedAt:Date.now()};
  setHistory([item,...h.filter(x=>x.id!==id)]);window.dispatchEvent(new Event('cv513-routine-change'));
  renderToday();renderEvolutionPreview();
  return item;
}

async function ai(mode,payload={}){
  if(typeof window.callCoachAI==='function')return window.callCoachAI(mode,payload);
  const r=await fetch('/api/coach-ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,payload})});
  const data=await r.json().catch(()=>({}));
  if(!r.ok)return {__error:true,__message:data.error||'A IA não respondeu.'};
  return data;
}

function cacheForToday(key){
  const x=read(key,null);return x?.date===dayKey()?x:null;
}
async function getDevotional(force=false,date=dayKey()){
  const book=read(DEV_BOOK,{}),fixed=book[devBookKey(date)];
  if(isCompleteDev(fixed))return {...fixed,__fixedBook:true};
  const old=storedDev(date);
  if(!force&&isCompleteDev(old)&&!old.__localExample)return old;
  const identity=typeof window.getCoachIdentity==='function'?window.getCoachIdentity():{};
  let result;try{result=await ai('growth-devotional',{date,coachName:identity.name||'',language:'pt-BR',series:'Além dos 90 Minutos',recentThemes:Object.entries(devArchive()).filter(([k,v])=>k<date&&isCompleteDev(v)).sort(([a],[b])=>b.localeCompare(a)).slice(0,14).map(([date,v])=>({date,title:v.title,reference:v.reference})),previousReading:old&&!force?{title:old.title,reference:old.reference,passage:old.passage,reflection:old.reflection,practice:old.practice,prayer:old.prayer}:undefined});}catch{result={__error:true};}
  if(!result?.__error&&isCompleteDev(result)){try{if(old&&!isCompleteDev(old)){const legacy=read('coachvoice-devotional-legacy-v514',{});if(!legacy[date]){legacy[date]=old;save('coachvoice-devotional-legacy-v514',legacy);}}saveDev(date,result);}catch{window.toast?.('Leitura disponível, mas não foi possível salvá-la neste navegador.');}return result;}
  if(isCompleteDev(old)&&!old.__localExample)return old;
  // Preserve the previous incomplete reading unchanged; do not present invented fields as its original content.
  return {...localDev(date),__quota:result?.__status===429||/quota|limite/i.test(String(result?.__message||''))};
}
async function getInsight(force=false){
  if(!force){const c=cacheForToday(INSIGHT_KEY);if(c)return c.data;}
  const recent=history().filter(x=>x.type==='insight').slice(0,7).map(x=>x.topic).filter(Boolean);
  // Use only retrieved private excerpts when the reader explicitly opens today's reading.
  try{
    const themes=['liderança gestão de jogadores','comunicação e feedback','modelo de jogo organização tática','treinamento aprendizagem','cultura e tomada de decisão'];
    const topic=themes[Math.floor(Date.now()/86400000)%themes.length];
    const excerpts=await window.study510Retrieve?.(topic,{limit:3})||[];
    if(excerpts.length){
      const grounded=await ai('growth-study-sources',{question:'Leitura diária de desenvolvimento do treinador: '+topic,sources:excerpts.map(({title,location,text})=>({title,location,text}))});
      if(!grounded?.__error&&grounded.answer&&grounded.sources?.length){
        const data={title:'Leitura diária · '+topic,topic,idea:grounded.answer,why:grounded.synthesis,example:'Síntese das referências selecionadas; confira a aplicação no seu contexto.',practice:grounded.application,libraryRefs:grounded.sources};
        save(INSIGHT_KEY,{date:dayKey(),data,source:'biblioteca'});return data;
      }
    }
  }catch{}
  const result=await ai('growth-daily-insight',{date:dayKey(),avoidRecentTopics:recent,libraryConnected:false,libraryMode:'catalog-only'});
  const data=result?.__error?{...dailyFallback(fallbackInsights),__localExample:true,__quota:result.__status===429||/quota|limite/i.test(String(result.__message||''))}:result;
  if(!result?.__error)save(INSIGHT_KEY,{date:dayKey(),data,source:'ai'});
  return data;
}

function modal(title,eyebrow,body){
  const root=document.getElementById('growth55Modal');if(!root)return;
  window.cvUnifiedStop?.();
  document.getElementById('growth55ModalTitle').textContent=title;
  document.getElementById('growth55ModalEyebrow').textContent=eyebrow;
  document.getElementById('growth55ModalBody').innerHTML=body;
  root.classList.remove('hidden');document.body.classList.add('growth55-modal-open');
}
window.growth55CloseModal=function(){devotionalRequest++;window.cvUnifiedStop?.();document.getElementById('growth55Modal')?.classList.add('hidden');document.body.classList.remove('growth55-modal-open');try{speechSynthesis.cancel();}catch{}};

function speak(text,container){
  if(window.cvUnifiedRead){
    const article=container||document.getElementById('growth55Readable');
    cvUnifiedRead(text,{container:article,language:'pt-BR',profile:document.getElementById('growth55Readable')?.classList.contains('devotional-reading')?'devotional':'reading'});
    return;
  }
  if(window.coach5112Voice?.speak){window.coach5112Voice.speak(text,{lang:'pt-BR'});return;}
  if(!('speechSynthesis' in window))return;
  try{speechSynthesis.cancel();}catch{}
  const u=new SpeechSynthesisUtterance(String(text||''));u.lang='pt-BR';
  try{const p=JSON.parse(localStorage.getItem('coachvoice-v52-settings')||'{}');u.rate=Number(p.voiceRate)||1;}catch{u.rate=1;}
  speechSynthesis.speak(u);
}
window.growth55SpeakCurrent=function(){const el=document.getElementById('growth55Readable');if(el?.classList.contains('devotional-reading')&&currentDisplayed.devotional){speak(currentDisplayed.devotional.title+'\n\n'+devotionalText(currentDisplayed.devotional),document.getElementById('cv5141AudioAnchor'));return;}if(el)speak(el.textContent)};

function devotionalToolbar(date){
  const done=history().some(x=>x.id===`devotional:${date}`&&x.completed),fav=history().some(x=>x.id===`devotional:${date}`&&x.important);
  return `<div class="cv514-dev-tools"><label>Calendário anual <input type="date" id="cv514DevDate" value="${esc(date)}" aria-label="Data do devocional"></label><button type="button" onclick="growth55OpenDevotional(false,document.getElementById('cv514DevDate').value)">Abrir data</button><button type="button" onclick="growth55OpenDevotional()">Hoje</button><button type="button" onclick="growth55DevArchive()">Histórico</button><small id="cv514DevStatus">Dia ${dayOfYear(date)} do ano · ${done?'Concluído':'A ler'}${fav?' · Favorito':''}</small></div>`;
}
const devIcons=['<path d="M12 7c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V6c-4-1-7-1-10 1v14"/>','<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>','<circle cx="12" cy="7" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2"/>','<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6M9 15h6M9 19h6"/>','<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>','<path d="M3 13l4 4 5-5m-8 9 4-4 4 4 9-9m-8-7 3 3 3-3a2 2 0 0 1 3 3l-6 6-6-6a2 2 0 0 1 3-3Z"/>','<path d="M21 11.5a9 9 0 0 1-9.5 9 10 10 0 0 1-4-.9L3 21l1.4-4.5a9 9 0 1 1 16.6-5Z"/>'];
function devotionalRows(d){return [
 ['PASSAGEM BÍBLICA',d.passage,d.reference],['REFLEXÃO BÍBLICA',d.reflection],['REFLEXÃO PARA O ATLETA',d.athleteReflection],['REFLEXÃO PARA O TREINADOR',d.coachReflection],['APLICAÇÃO PRÁTICA NO FUTEBOL',d.practice],['ORAÇÃO DIÁRIA',d.prayer],['PERGUNTA PARA REFLEXÃO',d.question]
];}
function devotionalMarkup(d){return devotionalRows(d).map(([label,value,reference],i)=>`<section class="cv5141-section" data-dev-section="${i}"><svg class="cv5141-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${devIcons[i]}</svg><div><h3>${label.charAt(0)+label.slice(1).toLocaleLowerCase('pt-BR')}</h3>${reference?`<strong class="cv5141-reference">${esc(reference)} · paráfrase</strong>`:''}<p>${esc(value)}</p><button type="button" class="cv5141-section-audio" onclick="growth55DevListenSection(${i})" aria-label="Ouvir ${esc(label.toLowerCase())}">▷ Ouvir esta seção</button></div></section>`).join('');}
let devotionalStage=-1;
window.growth55DevListenSection=function(i){const d=currentDisplayed.devotional,row=d&&devotionalRows(d)[i];if(!row)return;speak([row[0],row[2],row[1]].filter(Boolean).join('. '),document.getElementById('cv5141AudioAnchor'));};
window.growth55DevSetStage=function(stage){
 const article=document.getElementById('growth55Readable');if(!article?.classList.contains('devotional-reading'))return;
 devotionalStage=stage<0?-1:Math.max(0,Math.min(6,stage));
 article.querySelectorAll('[data-dev-section]').forEach(el=>{el.hidden=devotionalStage>=0&&Number(el.dataset.devSection)!==devotionalStage;});
 document.getElementById('cv5141StageNav').hidden=devotionalStage<0;
 document.getElementById('cv5141StageStatus').textContent=devotionalStage<0?'Leitura completa · 7 seções':`Seção ${devotionalStage+1} de 7`;
 document.getElementById('cv5141Prev').disabled=devotionalStage<=0;document.getElementById('cv5141Next').disabled=devotionalStage>=6;
};
window.growth55DevMove=function(delta){window.cvUnifiedStop?.();window.growth55DevSetStage(Math.max(0,Math.min(6,devotionalStage+delta)));};
window.growth55DevListenStage=function(){if(devotionalStage>=0)window.growth55DevListenSection(devotionalStage);};
window.growth55OpenDevotional=async function(force=false,date=dayKey()){
  if(!validDate(date)){window.toast?.('Selecione uma data válida.');return;}
  const request=++devotionalRequest;devotionalDate=date;
  modal('Preparando seu momento…','ALÉM DOS 90 MINUTOS','<div class="growth55-loading"><span></span><p>Preparando a leitura para a data selecionada.</p></div>');
  const d=await getDevotional(force,date);if(request!==devotionalRequest)return;currentDisplayed.devotional=d;
  const note=read(DEV_NOTES,{})[date]||'';
  modal('Além dos 90 Minutos','DEVOCIONAL DIÁRIO · '+date.split('-').reverse().join('/'),`
    <div class="cv5141-hero"><span>DEVOCIONAL DIÁRIO</span><h2>Além dos 90 Minutos</h2><p>Fé, caráter, liderança e propósito.</p></div>
    <div class="cv5141-theme"><small>LEITURA DE ${esc(date.split('-').reverse().join('/'))}</small><h2>${esc(d.title||'Devocional')}</h2></div>
    <div class="cv5141-mode"><button type="button" onclick="growth55SpeakCurrent()">▷ Ouvir tudo</button><button type="button" onclick="growth55DevSetStage(-1)">Leitura completa</button><button type="button" onclick="growth55DevSetStage(0)">Por etapas</button><small id="cv5141StageStatus">Leitura completa · 7 seções</small></div>
    <div id="cv5141AudioAnchor"></div>
    <div id="cv5141StageNav" class="cv5141-mode" hidden><button id="cv5141Prev" onclick="growth55DevMove(-1)">Anterior</button><button onclick="growth55DevListenStage()">▷ Ouvir etapa</button><button id="cv5141Next" onclick="growth55DevMove(1)">Próxima</button></div>
    <p class="growth55-source-note" role="status">${d.__fixedBook?'Texto da obra importada.':d.__localExample?'IA indisponível ou resposta incompleta. Exemplo local de apoio; não é uma nova leitura da obra.':'Leitura gerada por IA para esta data; não é texto da obra autoral fixa.'}</p>
    <article id="growth55Readable" class="growth55-reading devotional-reading cv5141-reading">${devotionalMarkup(d)}</article>
    ${devotionalToolbar(date)}
    <div class="growth55-actions">
      <button onclick="growth55SpeakCurrent()">Ouvir tudo</button>
      <button onclick="growth55Talk('devotional')">Conversar com mentor</button>
      <button class="primary" onclick="growth55Complete('devotional')">Concluir leitura</button>
      <button onclick="growth55DevFavorite()">Favoritar / desfavoritar</button>
      <button onclick="growth55DevShare()">Compartilhar reflexão</button>
      ${d.__fixedBook?'':'<button onclick="growth55OpenDevotional(true,devotionalDateValue())">Gerar nova leitura</button>'}
    </div>
    <div class="cv514-dev-note"><label for="cv514DevNote">Minhas anotações (privadas neste navegador)</label><textarea id="cv514DevNote" rows="3" placeholder="O que aprendi hoje?">${esc(note)}</textarea><button type="button" onclick="growth55DevSaveNote()">Salvar anotação</button></div>
    <details class="cv514-dev-note"><summary>Obra fixa · importar as 365 leituras</summary><p>Importe um JSON com 365 textos autorais completos, indexados por mês e dia (MM-DD). A obra importada tem prioridade sobre a IA. Em 29/02, a leitura de 28/02 é usada novamente.</p><input type="file" accept=".json,application/json" aria-label="Importar obra em JSON" onchange="growth55DevImport(this.files[0])"></details>`);
  window.growth55DevSetStage(-1);
};
window.devotionalDateValue=()=>devotionalDate||dayKey();
window.growth55DevSaveNote=function(){const notes=read(DEV_NOTES,{});notes[devotionalDate]=document.getElementById('cv514DevNote').value;try{save(DEV_NOTES,notes);window.toast?.('Anotação salva neste navegador.');}catch{window.toast?.('Não foi possível salvar a anotação.');}};
window.growth55DevFavorite=function(){const d=currentDisplayed.devotional;if(!d)return;const date=devotionalDate,h=history(),id=`devotional:${date}`,old=h.find(x=>x.id===id);const item={id,type:'devotional',date,title:d.title,reference:d.reference,application:d.practice,completed:!!old?.completed,important:!old?.important};if(!isCompleteDev(storedDev(date))&&!d.__fixedBook&&!storedDev(date))saveDev(date,d);setHistory([{...old,...item},...h.filter(x=>x.id!==id)]);renderToday();renderEvolutionPreview();const status=document.getElementById('cv514DevStatus');if(status)status.textContent=`Dia ${dayOfYear(date)} do ano · ${item.completed?'Concluído':'A ler'}${item.important?' · Favorito':''}`;window.toast?.(item.important?'Adicionado aos favoritos.':'Removido dos favoritos.');};
window.growth55DevShare=async function(){const d=currentDisplayed.devotional;if(!d)return;const text=`Além dos 90 Minutos — ${d.title}\n${devotionalDate.split('-').reverse().join('/')}\n\n${devotionalText(d)}`;try{if(navigator.share){await navigator.share({title:d.title,text});return;}if(navigator.clipboard){await navigator.clipboard.writeText(text);window.toast?.('Reflexão copiada.');return;}}catch(e){if(e?.name==='AbortError')return;}window.prompt('Copie a reflexão:',text);};
window.growth55DevArchive=function(){devotionalRequest++;const h=history(),a=devArchive(),book=read(DEV_BOOK,{});const dates=[...new Set([...Object.keys(a),...h.filter(x=>x.type==='devotional').map(x=>x.date)])].filter(validDate).sort().reverse();modal('Histórico de leituras','ALÉM DOS 90 MINUTOS',`<div class="cv514-dev-tools"><button onclick="growth55OpenDevotional()">Hoje</button><label>Escolher data <input id="cv514DevDate" type="date" value="${dayKey()}"></label><button onclick="growth55OpenDevotional(false,document.getElementById('cv514DevDate').value)">Abrir</button></div><div class="growth55-learning-list">${dates.length?dates.map(date=>{const x=h.find(y=>y.id===`devotional:${date}`),d=a[date]||book[devBookKey(date)]||x;return `<article><button onclick="growth55OpenDevotional(false,'${date}')">›</button><div><span>${esc(date)} · ${x?.completed?'Concluído':'A ler'} ${x?.important?'★':''}</span><strong>${esc(d?.title||'Devocional')}</strong><small>${esc(d?.reference||'')}</small></div></article>`;}).join(''):'<p>Nenhuma leitura registrada ainda.</p>'}</div>`);};
function validateBook(book){const keys=Array.from({length:365},(_,i)=>new Date(Date.UTC(2025,0,i+1)).toISOString().slice(5,10));return !!book&&typeof book==='object'&&!Array.isArray(book)&&Object.keys(book).length===365&&keys.every(k=>isCompleteDev(book[k]));}
window.growth55DevImport=async function(file){if(!file)return;try{if(file.size>4000000)throw Error('Arquivo muito grande.');const raw=JSON.parse(await file.text());if(!validateBook(raw))throw Error('O JSON precisa conter exatamente 365 datas MM-DD com todos os nove campos de texto.');if(!window.confirm('Importar esta obra fixa? A obra anterior, se existente, será substituída.'))return;const book=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,Object.fromEntries(devFields.map(f=>[f,v[f]]))]));save(DEV_BOOK,book);window.toast?.('Obra importada: 365 leituras.');window.growth55OpenDevotional(false,devotionalDate);}catch(e){window.toast?.(e.message||'Não foi possível importar.');}};

window.growth55OpenInsight=async function(force=false){
  devotionalRequest++;
  modal('Preparando insight…','INSIGHT DO TREINADOR','<div class="growth55-loading"><span></span><p>Escolhendo uma ideia curta para desenvolver hoje.</p></div>');
  const d=await getInsight(force);currentDisplayed.insight=d;
  modal(d.title||'Insight do treinador','INSIGHT DO TREINADOR · 3–5 MIN',`
    ${d.__localExample?`<div class="growth55-source-note" role="status">${d.__quota?"Limite temporário da IA atingido.":"IA temporariamente indisponível."} Este é um exemplo local, não uma nova resposta do Gemini.</div>`:""}
    <article id="growth55Readable" class="growth55-reading insight-reading">
      <div class="growth55-reference"><span>TEMA</span><strong>${esc(d.topic||'Desenvolvimento')}</strong></div>
      <section><span>IDEIA CENTRAL</span><p>${esc(d.idea||'')}</p></section>
      <section><span>POR QUE IMPORTA</span><p>${esc(d.why||'')}</p></section>
      <section><span>EXEMPLO</span><p>${esc(d.example||'')}</p></section>
      <section class="practice"><span>PRÁTICA</span><strong>${esc(d.practice||'')}</strong></section>
      ${d.libraryRefs?.length?`<section><span>REFERÊNCIAS DA BIBLIOTECA</span>${d.libraryRefs.map(x=>`<p><strong>${esc(x.title)}</strong> · ${esc(x.location)} — ${esc(x.idea)}</p>`).join('')}</section>`:'<div class="growth55-source-note">Este insight é desenvolvimento geral. Para estudar com suas referências catalogadas, abra o Study Coach.</div>'}
    </article>
    <div class="growth55-actions">
      <button onclick="growth55SpeakCurrent()">Ouvir tudo</button>
      <button onclick="growth55Talk('insight')">Discutir com Mentor</button>
      <button class="primary" onclick="growth55Complete('insight')">Aprendi</button>
    </div>
    <button class="growth55-regenerate" onclick="growth55OpenInsight(true)">Gerar outro insight hoje</button>`);
  window.coach5115Stages?.growth();
};

window.growth55Complete=async function(type){
  const data=currentDisplayed[type]||(type==='devotional'?await getDevotional():await getInsight());
  if(type==='devotional'&&!data.__fixedBook&&!storedDev(devotionalDate||dayKey()))saveDev(devotionalDate||dayKey(),data);
  record(type,data,{source:data.__fixedBook?'obra-importada':data.__localExample?'exemplo-local':data.libraryRefs?.length?'biblioteca':'ia'},type==='devotional'?(devotionalDate||dayKey()):dayKey());
  if(typeof window.toast==='function')toast(type==='devotional'?'Devocional concluído.':'Insight registrado no seu aprendizado.');
  growth55CloseModal();
};

window.growth55Talk=async function(type){
  const data=currentDisplayed[type]||(type==='devotional'?await getDevotional():await getInsight());
  const body=type==='devotional'
    ?devotionalText(data)
    :[data.idea,data.why,data.example,data.practice].filter(Boolean).join(' ');
  growth55CloseModal();
  if(typeof window.go==='function')go('mentor');
  window.coach54OpenSession?.('mentor',{scenario:data.title||'Reflexão',goal:'Conversar sobre a reflexão selecionada.',useTeam:false,conversationMode:'guided',studyContext:{purpose:'study',title:data.title,body:body.slice(0,10000),date:type==='devotional'?devotionalDate:dayKey(),source:data.__fixedBook?'obra importada':data.__localExample?'exemplo local':'leitura gerada por IA'}});
};

window.growth55OpenLibrarySetup=function(){
  growth55CloseModal();
  setTimeout(()=>window.study56Open?.('library'),80);
};
window.growth55SetLibraryOrganized=function(value){save(LIBRARY_KEY,{...read(LIBRARY_KEY,{}),organized:Boolean(value),updatedAt:Date.now()});renderToday();};

window.growth55OpenLearning=function(){
  const h=history();
  const dev=h.filter(x=>x.type==='devotional'&&x.completed).length;
  const ins=h.filter(x=>x.type==='insight').length;
  const important=h.filter(x=>x.important).length;
  const recent=h.slice(0,20);
  modal('Revisar aprendizados','MEMÓRIA DE APRENDIZADO',`
    <div class="growth55-learning-metrics"><div><strong>${dev}</strong><span>devocionais</span></div><div><strong>${ins}</strong><span>insights</span></div><div><strong>${important}</strong><span>importantes</span></div></div>
    <div class="growth55-learning-list">${recent.length?recent.map(x=>`<article><button onclick="growth55ToggleImportant('${esc(x.id)}')">${x.important?'★':'☆'}</button><div><span>${x.type==='devotional'?'DEVOCIONAL':'INSIGHT'} · ${esc(x.date)}</span><strong>${esc(x.title)}</strong><small>${esc(x.reference||x.topic||x.application||'')}</small></div></article>`).join(''):'<p class="growth55-empty">Conclua seu primeiro devocional ou insight para começar esta memória.</p>'}</div>`);
};
window.growth55ToggleImportant=function(id){const h=history();const x=h.find(i=>i.id===id);if(x)x.important=!x.important;setHistory(h);growth55OpenLearning();};

function renderToday(){
  const host=document.getElementById('growth55TodayCards');if(!host)return;
  const d=cacheForToday(DEV_KEY)?.data;
  const i=cacheForToday(INSIGHT_KEY)?.data;
  const h=history();
  const doneDev=h.some(x=>x.id===`devotional:${dayKey()}`&&x.completed);
  const doneIns=h.some(x=>x.id===`insight:${dayKey()}`);
  host.innerHTML=`
    <button class="growth55-today-card devotional ${doneDev?'done':''}" onclick="growth55OpenDevotional()"><i>♡</i><div><span>ALÉM DOS 90 MINUTOS · 3–5 MIN</span><strong>${esc(d?.title||'Seu momento de hoje')}</strong><small>${doneDev?'Concluído hoje':'Passagem, atleta, treinador e oração'}</small></div><b>${doneDev?'✓':'›'}</b></button>
    <button class="growth55-today-card insight ${doneIns?'done':''}" onclick="growth55OpenInsight()"><i>✦</i><div><span>INSIGHT DO TREINADOR</span><strong>${esc(i?.title||'Uma ideia para desenvolver')}</strong><small>${doneIns?'Registrado no aprendizado':'3–5 minutos de estudo'}</small></div><b>${doneIns?'✓':'›'}</b></button>`;
}
function renderEvolutionPreview(){
  const h=history();
  const el=document.getElementById('growth55LearningPreview');
  if(el)el.textContent=h.length?`${h.length} momento(s) registrados · ${h.filter(x=>x.important).length} marcado(s) como importante.`:'Devocionais, insights e ideias importantes ficam organizados para revisão.';
  const d=cacheForToday(DEV_KEY)?.data;if(d){const t=document.getElementById('growth55DevotionalTitle');const p=document.getElementById('growth55DevotionalPreview');if(t)t.textContent=d.title||'Seu momento de hoje';if(p)p.textContent=d.reference?`${d.reference} · pronto para ler.`:'Pronto para ler.';}
  const i=cacheForToday(INSIGHT_KEY)?.data;if(i){const t=document.getElementById('growth55InsightTitle');const p=document.getElementById('growth55InsightPreview');if(t)t.textContent=i.title||'Insight do treinador';if(p)p.textContent=i.topic?`${i.topic} · pronto para estudar.`:'Pronto para estudar.';}
}

window.cv514DevotionalInternals={isCompleteDev,validDate,dayOfYear,devBookKey,validateBook,devotionalText,localDev,getDevotional};
// Warm the daily cache only after page load; failure falls back locally.
document.addEventListener('DOMContentLoaded',()=>{renderToday();renderEvolutionPreview();;});
window.addEventListener('storage',()=>{renderToday();renderEvolutionPreview();});
})();

