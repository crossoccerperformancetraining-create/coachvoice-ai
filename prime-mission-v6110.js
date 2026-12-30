/* PRIME 6.11.0 — Missão em páginas: uma aba por etapa, com áudio, texto e situação do estudo. */
(()=>{'use strict';
const $=id=>document.getElementById(id),PAGE='prime-mission611',HEARD='cv6110-missao-ouvidas';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??f;}catch{return f;}};
const M=()=>window.cv63Mission,fmt=d=>String(d||'').split('-').reverse().slice(0,2).join('/');
let at=-1,playingId='';
const tasks=()=>(M()?.tasks()||[]).slice().sort((a,b)=>(a.stage||99)-(b.stage||99)||String(a.date).localeCompare(String(b.date)));
const heard=()=>read(HEARD,{});
const state=t=>t.done?['done','Estudada','✓']:heard()[t.id]?['heard','Ouvida','◐']:t.date===M().today()?['today','Para hoje','•']:t.date<M().today()?['late','Ainda não estudada','']:['next','Próxima',''];
const lesson=t=>t.stage&&window.cvMissionLessons?.[t.stage-1]||null;
// Partes do áudio e da tela na mesma ordem, para destacar o trecho que está sendo lido.
function parts(t){const l=lesson(t);if(!l)return [['',t.detail||t.title],...(t.opening?[['Para pensar',t.opening]]:[])];return [['A ideia',l[0]],...l[1].map((x,i)=>['Ponto '+(i+1),x]),['Frase pronta para usar',l[2]],['Exercício de hoje',l[3]]];}
function mount(){if($(PAGE))return;const p=document.createElement('section');p.id=PAGE;p.className='page cv6-page cv611-page';p.innerHTML=`<header class="cv611-head"><small id="cv611-days"></small><h2>Missão 4 de Janeiro</h2><progress id="cv611-bar" max="1" value="0" aria-label="Etapas estudadas"></progress><p id="cv611-count"></p></header><div class="cv611-tabs" id="cv611-tabs" role="group" aria-label="Etapas da missão"></div><article id="cv611-card"></article>`;document.querySelector('main').insertBefore(p,document.querySelector('.bottom-nav'));p.addEventListener('click',click);}
function render(){const list=tasks();if(!list.length){$('cv611-card').innerHTML='<p>Não encontrei as etapas da missão neste aparelho.</p>';return;}
 if(at<0||at>=list.length)at=firstOpen(list);const done=list.filter(t=>t.done).length,left=M().daysLeft();
 $('cv611-days').textContent=left>1?`Faltam ${left} dias para a apresentação`:left===1?'A apresentação é amanhã':left===0?'A apresentação é hoje':'Apresentação em 04/01';
 $('cv611-bar').max=list.length;$('cv611-bar').value=done;$('cv611-count').textContent=`${done} de ${list.length} estudadas · ${list.filter(t=>!t.done&&heard()[t.id]).length} só ouvida(s)`;
 const tabs=$('cv611-tabs'),x=tabs.scrollLeft;tabs.innerHTML=list.map((t,i)=>{const s=state(t);return `<button type="button" data-step="${i}" class="is-${s[0]}" aria-pressed="${i===at}" aria-label="▶ Ouvir etapa ${i+1}: ${esc(t.title)}. ${s[1]}"><b>${i+1}</b><i aria-hidden="true">${s[2]}</i></button>`;}).join('');tabs.scrollLeft=x;
 const t=list[at],s=state(t);
 $('cv611-card').innerHTML=`<div class="cv611-meta"><span class="cv611-state is-${s[0]}">${s[2]} ${s[1]}</span><small>Etapa ${at+1} de ${list.length} · ${esc(fmt(t.date))}</small></div><h3>${esc(t.title)}</h3><p class="cv611-goal">${esc(t.detail)}</p><button type="button" class="cv611-play" data-act="play">▶ Ouvir esta etapa</button><div id="cv611-audio"></div><div class="cv611-text">${parts(t).map(([h,x],i)=>`<section data-part="${i}">${h?`<h4>${esc(h)}</h4>`:''}<p>${esc(x)}</p></section>`).join('')}</div><div class="cv611-actions"><button type="button" data-act="done" class="${t.done?'':'cv611-main'}">${t.done?'Marcar como não estudada':'✓ Marcar como estudada'}</button><button type="button" data-act="practice">Praticar com o Mentor</button></div><nav class="cv611-nav" aria-label="Trocar de etapa"><button type="button" data-go="-1"${at?'':' disabled'}>‹ Anterior</button><button type="button" data-go="1"${at<list.length-1?'':' disabled'} aria-label="▶ Ouvir próxima etapa">Próxima ›</button></nav><button type="button" class="cv611-link" data-act="plan">Abrir o plano completo, notas e gravações</button>`;
 tabs.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});}
const firstOpen=list=>{const today=list.findIndex(t=>!t.done&&t.date===M().today()),i=today>=0?today:list.findIndex(t=>!t.done);return i<0?0:i;};
function mark(i){document.querySelectorAll('#cv611-card [data-part]').forEach(x=>x.classList.toggle('is-reading',Number(x.dataset.part)===i));}
function play(){const t=tasks()[at];if(!t)return;window.cvAudioUnlock?.();playingId=t.id;const p=parts(t),here=()=>tasks()[at]?.id===t.id;$('cv611-card').querySelector('.cv611-play').hidden=true;
 window.cvUnifiedRead?.('',{container:$('cv611-audio'),language:'pt-BR',profile:'reading',title:'Missão · '+t.title,segments:[`Etapa ${at+1}. ${t.title}. ${p[0][1]}`,...p.slice(1).map(([h,x])=>(h?h+'. ':'')+x)],partTitles:p.map(x=>x[0]||t.title),onPart:i=>{if(here())mark(i);},onComplete:()=>{const h=heard();h[t.id]=M().today();try{localStorage.setItem(HEARD,JSON.stringify(h));}catch{}if(!here())return;mark(-1);refreshState();$('cv611-card').querySelector('[data-act=done]')?.scrollIntoView({block:'center'});}});}
// Atualiza só as marcas, sem recriar o leitor.
function refreshState(){const list=tasks(),s=state(list[at]),el=$('cv611-card').querySelector('.cv611-state');if(el){el.className='cv611-state is-'+s[0];el.textContent=s[2]+' '+s[1];}const b=$('cv611-tabs').querySelector(`[data-step="${at}"]`);if(b){b.className='is-'+s[0];b.querySelector('i').textContent=s[2];}$('cv611-count').textContent=`${list.filter(t=>t.done).length} de ${list.length} estudadas · ${list.filter(t=>!t.done&&heard()[t.id]).length} só ouvida(s)`;}
function step(i){window.cvUnifiedStop?.();at=i;render();play();$('cv611-tabs').scrollIntoView({block:'start'});}
function click(e){const b=e.target.closest('button');if(!b)return;if(b.dataset.step!==undefined)return step(Number(b.dataset.step));if(b.dataset.go)return step(at+Number(b.dataset.go));const t=tasks()[at];
 switch(b.dataset.act){case'play':return play();case'done':{if(!M().setDone(t.id,!t.done))return;const on=!t.done;refreshState();$('cv611-bar').value=tasks().filter(x=>x.done).length;b.textContent=on?'Marcar como não estudada':'✓ Marcar como estudada';b.classList.toggle('cv611-main',!on);window.toast?.(on?'Etapa marcada como estudada.':'Etapa reaberta.');return;}case'practice':window.cvUnifiedStop?.();return M().practice(t.id);case'plan':window.cvUnifiedStop?.();return M().panel();}}
function open(){mount();window.go?.(PAGE);at=-1;render();}
document.addEventListener('DOMContentLoaded',()=>{mount();if(M())window.cv64OpenMissionToday=open;});
window.cvMission={open,parts,state};
})();
