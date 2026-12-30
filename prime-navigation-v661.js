/* PRIME 6.11.0 — uma única arquitetura de navegação, somente interface.
   Mantém as rotas, ouvintes, chaves de armazenamento e ações dos módulos. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const icons={
   home:'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z', calendar:'M4 5h16v16H4z M8 3v5m8-5v5M4 10h16 M8 14h2m4 0h2m-8 3h2',
   football:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 7l5 4-2 6H9l-2-6z M12 7V2m5 9 5-2m-7 8 3 3M9 17l-3 3m1-9-5-2',
   news:'M4 3h13v18H4z M17 7h3v12a2 2 0 0 1-2 2M7 7h7M7 10h7M7 14h3m2 0h2m-7 3h7',
   mic:'M9 5a3 3 0 1 1 6 0v8a3 3 0 1 1-6 0z M5 11v2a7 7 0 0 0 14 0v-2M12 20v2m-4 0h8',
   study:'M2 8l10-5 10 5-10 5z M6 10v7c4 4 8 4 12 0v-7m4-2v8',
   tv:'M3 5h18v13H3z M8 21h8m-4-3v3M10 9l5 3-5 3z',
   headphones:'M3 13v-1a9 9 0 0 1 18 0v1M3 13h4v7H3zm14 0h4v7h-4z',
   coffee:'M3 7h14v7a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z M17 9h2a3 3 0 0 1 0 6h-2M6 3v1m5-1v1',
   heart:'M20 5c-3-3-7-1-8 2-1-3-5-5-8-2C-1 10 6 17 12 21c6-4 13-11 8-16z',
   book:'M12 5C9 3 5 3 2 5v15c3-2 7-2 10 0 3-2 7-2 10 0V5c-3-2-7-2-10 0zM12 5v15',
   check:'M4 12l5 5L20 6', plus:'M12 5v14M5 12h14', play:'M8 4l13 8-13 8z',
   clock:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6v6l4 2',
   chart:'M3 3v18h18M7 16l5-5 4 3 5-8', users:'M16 9a4 4 0 1 0-8 0 4 4 0 0 0 8 0z M4 21v-2a8 8 0 0 1 16 0v2M18 4a4 4 0 0 1 0 8',
   clipboard:'M8 4H5v17h14V4h-3M8 3h8v4H8z M8 11h8M8 15h8M8 18h4',
   globe:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20M12 2c-5 5-5 15 0 20M12 2c5 5 5 15 0 20',
   field:'M3 3h18v18H3zM12 3v18M3 8h4v8H3m18-8h-4v8h4M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
   message:'M4 4h16v12H9l-5 4z M8 8h8M8 12h5',
   video:'M3 6h12v12H3z M15 10l6-4v12l-6-4',
   settings:'M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-8 0v6',
   menu:'M4 6h16M4 12h16M4 18h16', search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M15 15l6 6',
   chevron:'M9 5l7 7-7 7', refresh:'M20 7V3m0 4h-4M20 7a9 9 0 1 0 1 8',
   bookmark:'M6 3h12v18l-6-4-6 4z', stack:'M4 6h16v4H4z M4 12h16v4H4z M4 18h16v3H4z',
   star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
   trophy:'M7 3h10v9a5 5 0 0 1-10 0zM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4m-5 5v4m-4 0h8',
   lightning:'M13 2 4 14h7l-1 8 10-13h-7z', moon:'M20 15A9 9 0 0 1 9 3 9 9 0 1 0 20 15z', sun:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
   close:'M6 6l12 12M18 6 6 18', target:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
   folder:'M3 5h7l2 3h9v12H3z'
 };
 const icon=(name)=>'<svg class="cv661-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[name]||icons.chevron)+'"/></svg>';
 // All entries use the actual retained page IDs; actions only delegate to module public APIs.
 const main=[
 ['prime-home','home','Hoje','home'],
 ['prime-agenda66','calendar','Agenda','agenda'],
 ['prime-games66','football','Futebol','games'],
 ['mentor','mic','Mentor','mentor'],
 ['prime-training','study','Formação','training']
 ];
 const football=[
 ['prime-games66','football','Jogos','games'],
 ['prime-news','news','News','news'],
 ['prime-coffee','coffee','Jornal','coffee'],
 ['prime-media','tv','TV','tv'],
 ['prime-media','headphones','Podcast','podcast']
 ];
 const groups=[
 {title:'Rotina',icon:'calendar',items:[main[0],main[1],['prime-day61','clock','Horários e avisos','day61'],['daily','clipboard','Diário e reflexão','daily'],['devotional','heart','Além dos 90 Minutos','dev']]},
 {title:'Futebol e mídia',icon:'football',items:[...football,['competitions','trophy','Competições','competitions'],['market','chart','Mercado da bola','market']]},
 {title:'Mentoria e equipe',icon:'mic',items:[main[3],['prime-mission611','target','Missão 4 de Janeiro','mission'],['prime-board611','clipboard','Prancheta e Raio-X','board'],['daytoday','message','Conversa do dia','daytoday'],['coachprep','clipboard','CoachPrep','coachprep'],['matchday','field','Dia de jogo','matchday']]},
 {title:'Formação e evolução',icon:'study',items:[main[4],['prime-academy61','book','Football Academy','academy61'],['prime-books61','headphones','Audiobooks','books61'],['prime-wisdom61','star','Mestres do esporte','wisdom61'],['study','book','Study Coach','study'],['practice','target','Práticas e exercícios','practice'],['tracks','study','Cursos e aulas','tracks'],['study','folder','Biblioteca privada','books'],['languages','globe','Idiomas','languages'],['oratory','mic','Oratória','oratory'],['interviews','message','Entrevistas','interviews'],['leadership','users','Liderança','leadership'],['gamemodel','field','Modelo de jogo','gamemodel'],['studio','video','Estúdio de vídeo','studio'],['prime-method','clipboard','Minha metodologia','method'],['library','book','Biblioteca de situações','library'],['progress','chart','Minha evolução','progress']]},
 {title:'Configurações e outros',icon:'settings',items:[['profile','settings','Perfil, voz e backup','profile'],['progress','users','Pessoas','people'],['search','search','Busca geral','search'],['technical','settings','Testes do aparelho','technical'],['central','stack','Central anterior','legacy']]}
 ];
 const areaMap={
 home:['prime-home','home','central'],
 agenda:['prime-agenda66','dashboard','daily','prime-day61'],
 games:['prime-games66','prime-news','prime-coffee','prime-media','competitions','market'],
 mentor:['mentor','conversations','daytoday','coachprep','team','matchday','prime-mission611','prime-board611'],
 training:['prime-training','practice','languages','english','spanish','oratory','interviews','leadership','gamemodel','studio','library','tracks','progress','prime-method','prime-academy61','prime-books61','prime-wisdom61','study','blockDetail','lessonDetail']
 };
 const areaFor=id=>Object.keys(areaMap).find(k=>areaMap[k].includes(id))||'';
 const footballFor=id=>['competitions'].includes(id)?'prime-games66':id==='market'?'prime-news':football.some(x=>x[0]===id)?id:'';
 const titles={'prime-home':'Hoje','prime-agenda66':'Minha agenda','prime-games66':'Jogos e transmissões','prime-news':'PRIME News','prime-coffee':'Café com Futebol','prime-media':'CoachVoice TV','prime-training':'Formação profissional','prime-academy61':'Football Academy','prime-books61':'PRIME AudioBooks','prime-wisdom61':'Mestres do esporte','prime-method':'Minha metodologia','prime-day61':'Horários e avisos','prime-mission611':'Missão 4 de Janeiro','prime-board611':'Prancheta',mentor:'Mentor IA',profile:'Meu CoachVoice',progress:'Minha evolução',competitions:'Competições',market:'Mercado da bola'};
 const entry=([id,i,t,a],cls)=>'<button type="button" class="'+cls+'" data-cv661="'+a+'" data-cv661-page="'+id+'">'+icon(i)+'<span>'+t+'</span></button>';
 // TV e Podcast compartilham a mesma página; a aba aberta define qual das duas está ativa.
 const podcastOn=()=>Boolean($('prime-media')?.classList.contains('cv680-podcast'));
 const rightHalf=b=>b.dataset.cv661Page!=='prime-media'||(b.dataset.cv661==='podcast')===podcastOn();
 let lastRoute='',drawerMenu,nav;
 function displayCurrent(){
   const id=document.querySelector('.page.active')?.id||'prime-home',area=areaFor(id),sub=footballFor(id);
   nav?.querySelectorAll('[data-cv661]').forEach(b=>{const on=b.dataset.cv661===area;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
   document.querySelectorAll('.cv661-football-nav button').forEach(b=>{const on=b.dataset.cv661Page===sub&&rightHalf(b);b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
   const mapped=({home:'prime-home',dashboard:'prime-agenda66',conversations:'mentor',english:'languages',spanish:'languages',blockDetail:'prime-training',lessonDetail:'prime-training'})[id]||id;
   drawerMenu?.querySelectorAll('button[data-cv661-page]').forEach(b=>{const on=b.dataset.cv661Page===mapped&&rightHalf(b)&&!['people','search'].includes(b.dataset.cv661);b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
   if(id!==lastRoute){drawerMenu?.querySelectorAll('details').forEach(d=>{if(d.querySelector('button.active'))d.open=true;});lastRoute=id;}
   if((id==='prime-media'&&podcastOn()?'Podcasts':titles[id])&&$('topSubtitle'))$('topSubtitle').textContent=(id==='prime-media'&&podcastOn()?'Podcasts':titles[id]);
 }
 function activate(key){
   const go=id=>window.go?.(id);
   switch(key){
    case'home':return go('prime-home');
    case'agenda':return go('prime-agenda66');
    case'games':return go('prime-games66');
    case'news':return window.cvPrimeNewsOpen?.();
    case'coffee':return window.cv61Open?.('prime-coffee');
    case'media':case'tv':case'podcast':{window.cvPrimeMediaOpen?.();const pod=key==='podcast',cur=document.querySelector('#prime-media [data-tab][aria-pressed="true"]')?.dataset.tab;if(pod!==['studio','research'].includes(cur))document.querySelector('#prime-media [data-tab='+(pod?'studio':'recent')+']')?.click();return;}
    case'mentor':return go('mentor');
    case'training':return go('prime-training');
    case'day61':return window.cv61Open?.('prime-day61');
    case'academy61':return window.cv61Open?.('prime-academy61');
    case'books61':return window.cv61Open?.('prime-books61');
    case'wisdom61':return window.cv61Open?.('prime-wisdom61');
    case'method':return go('prime-method');
    case'board':return window.cvBoard?.open();
    case'mission':return window.cv64OpenMissionToday?.();
    case'dev':return window.growth55OpenDevotional?.();
    case'study':return window.study56Open?.('study');
    case'books':return window.study56Open?.('library');
    case'legacy':return go('central');
    case'people':return $('cv56People')?.click();
    case'search':return window.today52OpenSearch?.();
    case'close':return window.closeDrawer?.();
    default:return go(key);
   }
 }
 function buttonIcon(el,name,label){if(!el||el.querySelector(':scope > .cv661-icon'))return;const title=label||el.textContent.trim();el.replaceChildren();el.insertAdjacentHTML('afterbegin',icon(name));const span=document.createElement('span');span.textContent=title;el.append(span);el.classList.add('cv661-labeled');}
 function enhanceHome(){
   const root=$('cv66-home');if(!root)return;
   const agenda=root.querySelector(':scope > details.cv66-card'),summary=agenda?.querySelector(':scope > summary');
   if(summary){summary.innerHTML=icon('calendar')+'<span>Agenda de hoje</span>'+icon('chevron');summary.classList.add('cv661-summary');}
   const mission=$('cv66-mission'),task=$('cv66-mission-today'),cont=agenda?.querySelector(':scope > [data-c64-routine="mission"]');
   if(mission&&task&&cont&&agenda){
     const card=document.createElement('section');card.className='cv66-card cv661-mission';card.setAttribute('aria-label','Missão 4 de Janeiro');card.append(mission,task,cont);agenda.after(card);buttonIcon(cont,'target','Continuar missão');
   }
   const status=$('cv66-dev-status');
   if(status&&agenda){
    const card=document.createElement('button');card.type='button';card.className='cv66-card cv661-dev';card.dataset.cv661='dev';card.innerHTML=icon('heart')+'<span class="cv661-dev-copy"><strong>Além dos 90 Minutos</strong></span>'+icon('chevron');card.querySelector('.cv661-dev-copy').append(status);(root.querySelector('.cv661-mission')||agenda).after(card);
   }
   for(const [sel,i,t] of [['[data-cv66="new"]','plus','Novo compromisso'],['[data-cv66="agenda"]','calendar','Agenda completa'],['[data-cv66="brief"]','play','Ouvir meu dia'],['[data-cv66="games"]','football','Ver jogos'],['[data-cv6="mentor"]','mic','Conversar com mentor'],['[data-cv6="progress"]','chart','Histórico'],['[data-cv66="reflect"]','clipboard','Fechamento do dia']]){
     buttonIcon(root.querySelector(sel),i,t);
   }
   const resume=$('cv66-resume-button');buttonIcon(resume,'play','Retomar');const ticker=root.querySelector('.cv66-ticker strong');if(ticker)ticker.innerHTML=icon('news')+'<span>Giro esportivo</span>';
   const evolution=[...root.querySelectorAll('section h3')].find(h=>h.textContent==='Minha evolução');if(evolution)evolution.innerHTML=icon('chart')+'<span>Minha evolução</span>';
   const games=[...root.querySelectorAll('section h3')].find(h=>h.textContent==='Jogos de hoje');if(games)games.innerHTML=icon('football')+'<span>Jogos de hoje</span>';
   const tools=$('cv66-tools');if(tools){const parent=tools.closest('details');if(parent){parent.querySelector('summary').innerHTML=icon('folder')+'<span>Memória e preparação</span>'+icon('chevron');parent.querySelector('summary').classList.add('cv661-summary');const shortcuts=tools.previousElementSibling;if(shortcuts?.classList.contains('cv66-actions'))shortcuts.hidden=true;}}
 }
 function enhanceLocalTabs(){
   const media=$('prime-media'),news=$('prime-news');
   const mapMedia={recent:['tv','TV'],following:['star','Seguindo'],channels:['video','Canais'],saved:['bookmark','Salvos'],collections:['folder','Coleções'],studio:['headphones','Meus episódios'],research:['search','Pesquisar tema']};
   const mapNews={'for-you':['news','Para você'],live:['football','Ao vivo'],following:['star','Seguindo'],market:['chart','Mercado'],saved:['bookmark','Salvas']};
   for(const [p,sel,map] of [[media,'.cv517-tabs',mapMedia],[news,'.cv516-tabs',mapNews]]){
     const bar=p?.querySelector(sel);if(!bar)continue;bar.classList.add('cv661-local-tabs');bar.querySelectorAll('button[data-tab]').forEach(b=>{const info=map[b.dataset.tab];if(info)buttonIcon(b,...info);});
   }
   // Keep all existing media actions, but collapse repeated shortcuts and history into useful context.
   const newsHub=$('cv66-news-hub'),head=news?.querySelector('.cv516-head');
   if(head&&newsHub){const detail=document.createElement('details');detail.className='cv661-news-tools';detail.innerHTML='<summary>'+icon('coffee')+'<span>Edições do jornal e radar profissional</span>'+icon('chevron')+'</summary>';head.after(detail);detail.append(newsHub);newsHub.querySelector('details')?.removeAttribute('open');}
   const hub=$('cv66-media-hub');if(hub){const h=hub.querySelector('h3');if(h)h.hidden=true;const actions=hub.querySelector('.cv66-actions');if(actions)actions.hidden=true;const hero=media?.querySelector('.cv517-hero');if(hero&&!window.cvTVRender)hero.after(hub);}
   for(const [p,sel] of [[news,'.cv516-head small'],[media,'.cv517-hero small']]){const v=p?.querySelector(sel);if(v)v.textContent='COACHVOICE PRIME';}
 }
 function start(){
   if(document.body.classList.contains('cv661-shell'))return;
   nav=document.querySelector('.bottom-nav');const scroll=document.querySelector('.drawer-scroll');if(!nav||!scroll)return;
   document.body.classList.add('cv661-shell');
   nav.classList.add('cv661-nav');nav.setAttribute('aria-label','Navegação principal');nav.innerHTML=main.map(x=>entry(x,'nav cv661-nav-button')).join('');
   // Retain old menu nodes and handlers, but do not display duplicate navigation.
   [...scroll.children].forEach(el=>el.classList.add('cv661-legacy-menu'));
   drawerMenu=document.createElement('nav');drawerMenu.className='cv661-drawer-menu';drawerMenu.setAttribute('aria-label','Menu completo');
   drawerMenu.innerHTML=groups.map((g,i)=>'<details '+(i===0?'open':'')+'><summary>'+icon(g.icon)+'<span>'+g.title+'</span>'+icon('chevron')+'</summary><div class="cv661-drawer-links">'+g.items.map(x=>entry(x,'drawer-link cv661-drawer-link')).join('')+'</div></details>').join('');
   scroll.prepend(drawerMenu);
   const brand=document.querySelector('.pro-brand');if(brand){brand.querySelector('strong').textContent='CoachVoice PRIME';brand.querySelector('small').textContent='6.11.0 · ESTÚDIO DO TREINADOR';const close=document.createElement('button');close.type='button';close.className='cv661-drawer-close';close.dataset.cv661='close';close.setAttribute('aria-label','Fechar menu');close.innerHTML=icon('close');brand.append(close);}
   const menu=document.querySelector('.topbar > button[aria-label="Abrir menu"]');if(menu)menu.innerHTML=icon('menu');
   const subtitle=$('topSubtitle');if(subtitle)subtitle.setAttribute('aria-live','polite');
   const brandh=document.querySelector('.topbar .brand h1');if(brandh)brandh.innerHTML='CoachVoice <span>PRIME</span> <small class="cv6-version">6.11.0</small>';
   const oldFooter=document.querySelector('.drawer-footer');if(oldFooter)oldFooter.classList.add('cv661-legacy-menu');
   ['prime-games66','prime-news','prime-coffee','prime-media','competitions','market'].forEach(id=>{const p=$(id);if(!p)return;const bar=document.createElement('nav');bar.className='cv661-football-nav';bar.setAttribute('aria-label','Áreas de futebol e mídia');bar.innerHTML=football.map(x=>entry(x,'cv661-football-button')).join('');p.prepend(bar);});
   enhanceHome();enhanceLocalTabs();window.cv6ApplyTheme?.();
   // Wrap after every original route wrapper. Never replace the original go() implementation.
   const original=window.go;window.go=function(id){const result=original.apply(this,arguments);displayCurrent();return result;};
   document.addEventListener('click',e=>{const b=e.target.closest('[data-cv661]');if(!b)return;const inDrawer=!!b.closest('.cv661-drawer-menu');if(inDrawer)window.closeDrawer?.();try{activate(b.dataset.cv661);displayCurrent();}catch(err){console.error('PRIME navigation',err);window.toast?.('Não foi possível abrir esta área. Tente novamente.');}});
   displayCurrent();
   const drawer=$('drawer'),desktop=window.matchMedia('(min-width:1100px)');
   if(drawer){const syncDrawer=()=>{const open=desktop.matches||drawer.classList.contains('open')||document.body.classList.contains('drawer-open');drawerMenu?.toggleAttribute('inert',!open);menu?.setAttribute('aria-expanded',String(open));};new MutationObserver(syncDrawer).observe(drawer,{attributes:true,attributeFilter:['class']});desktop.addEventListener('change',syncDrawer);syncDrawer();}
 }
 // Internals are isolated for route mapping tests only.
 window.cv661Refresh=()=>displayCurrent();window.cv661NavigationInternals={areaFor,footballFor,main,football,groups};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
