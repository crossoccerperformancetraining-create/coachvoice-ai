/* PRIME 6.12.0 — Inglês com futebol: canais em inglês, expressões do jogo com áudio e prática com o Mentor. */
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IDS=['coaches-en','rio','sky-pl','premierleague'];
// [grupo, expressão, significado, frase de exemplo]
const WORDS=[
['No campo','Man on!','Ladrão! (tem marcador chegando)','Man on! Play it back to me.'],
['No campo','Switch the play','Virar o jogo','The left side is closed, so switch the play.'],
['No campo','Track back','Voltar marcando','Wingers, track back when we lose the ball.'],
['No campo','Hold the line','Segurar a linha','Defenders, hold the line and stay together.'],
['No campo','Close him down','Encurtar, apertar o adversário','Close him down before he turns.'],
['No campo','Pick up your man','Pegar o seu marcador','Pick up your man at every corner.'],
['Na análise','High press','Pressão alta','Their high press leaves space behind the midfield.'],
['Na análise','Low block','Bloco baixo','It is hard to find space against a low block.'],
['Na análise','Between the lines','Entre as linhas','Our number ten receives between the lines.'],
['Na análise','Set piece','Bola parada','We scored two goals from set pieces.'],
['Na análise','Counter-attack','Contra-ataque','They are dangerous on the counter-attack.'],
['Na análise','Overload','Superioridade numérica','We want to create an overload on the right.'],
['Na TV','Clean sheet','Jogo sem sofrer gol','The goalkeeper kept another clean sheet.'],
['Na TV','Stoppage time','Acréscimos','They scored the winner in stoppage time.'],
['Na TV','A brace','Dois gols do mesmo jogador','The striker scored a brace in the second half.'],
['Na TV','To be sent off','Ser expulso','The defender was sent off after a second yellow card.'],
['Na entrevista','We take it one game at a time','Pensamos jogo a jogo','The season is long, so we take it one game at a time.'],
['Na entrevista','Credit to the players','Mérito dos jogadores','Credit to the players, because they worked very hard.'],
['Na entrevista','We need to be more clinical','Precisamos ser mais eficientes na finalização','We created chances, but we need to be more clinical.'],
['Na entrevista','Bounce back','Reagir, dar a volta por cima','It was a difficult result, but we will bounce back.']];
const GROUPS=[...new Set(WORDS.map(w=>w[0]))];
let group=GROUPS[0];
const words=()=>WORDS.filter(w=>w[0]===group);
function watch(){if(!window.cvTVQueue)return window.toast?.('A TV ainda está carregando.');const go=()=>window.cvTVQueue('Inglês com futebol',IDS);if(window.cvTVData?.().items.length)return go();window.cvTVLoad?.().then(go);}
function read(box,segments,titles){window.cvAudioUnlock?.();window.cvUnifiedRead?.('',{container:box.querySelector('.cvi-audio'),language:'en-US',profile:'reading',title:'Inglês com futebol',segments,partTitles:titles});}
function html(){return `<h3>Inglês com futebol</h3><p>Assista com som original e legenda em inglês. Primeiro entenda a situação; não pare em cada palavra.</p><div class="cvb-row"><button type="button" class="cvb-main" data-i="watch">▶ Ligar a TV em inglês</button><button type="button" data-i="notes">Minhas anotações</button></div><p class="cvb-note">Ouviu uma expressão nova? Na TV, toque em Anotar lance e escolha “Inglês”.</p><h4>Expressões do futebol</h4><div class="cvb-tags" role="group" aria-label="Situação">${GROUPS.map(g=>`<button type="button" data-i="group" data-g="${esc(g)}" aria-pressed="${g===group}">${esc(g)}</button>`).join('')}</div><div class="cvi-list">${words().map((w,k)=>`<button type="button" data-i="say" data-k="${k}" aria-label="▶ Ouvir ${esc(w[1])}"><strong>▶ <span lang="en">${esc(w[1])}</span></strong><small>${esc(w[2])}</small><em lang="en">${esc(w[3])}</em></button>`).join('')}</div><div class="cvb-row"><button type="button" data-i="all" aria-label="▶ Ouvir todas as expressões">▶ Ouvir todas</button><button type="button" data-i="mentor">Praticar com o Mentor</button></div><div class="cvi-audio"></div>`;}
function mount(id){const page=document.getElementById(id);if(!page||page.querySelector('.cvi-card'))return;const card=document.createElement('article');card.className='cv611-page cvi-card';card.innerHTML=html();const first=page.firstElementChild;first?first.after(card):page.append(card);
 card.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const w=words();switch(b.dataset.i){
 case'watch':return watch();
 case'notes':return window.cvBoard?.open('clips');
 case'group':window.cvUnifiedStop?.();group=b.dataset.g;card.innerHTML=html();return card.querySelector('[data-g][aria-pressed=true]').focus({preventScroll:true});
 case'say':{const x=w[Number(b.dataset.k)];return read(card,[x[1]+'. '+x[3]],[x[1]]);}
 case'all':return read(card,w.map(x=>x[1]+'. '+x[3]),w.map(x=>x[1]));
 case'mentor':window.cvUnifiedStop?.();return window.coach54OpenSession?.('english',{scenario:'Inglês com futebol: '+group,goal:'Praticar estas expressões em frases curtas, uma por vez: '+w.map(x=>x[1]).join('; ')+'.',lang:'en-US'});}});}
document.addEventListener('DOMContentLoaded',()=>{mount('languages');mount('english');});
window.cvEnglish={IDS,WORDS,watch};
})();
