const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
// Minimal DOM fixture tests the actual control wiring without microphone or providers.
class El{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.attrs={};this.dataset={};this.hidden=false;this.value='';this.disabled=false;this.events={};this._text='';this.classList={contains:c=>this.className.split(/\s+/).includes(c),add:c=>{if(!this.classList.contains(c))this.className+=' '+c;},toggle:(c,on)=>{on=on??!this.classList.contains(c);this.className=this.className.split(/\s+/).filter(x=>x!==c).join(' ');if(on)this.className+=' '+c;return on;}};}
 get id(){return this.attrs.id;}set id(v){this.attrs.id=v;}get className(){return this.attrs.class||'';}set className(v){this.attrs.class=v;}
 setAttribute(k,v){this.attrs[k]=String(v);}getAttribute(k){return this.attrs[k];}
 append(...els){for(const el of els){el.remove();el.parentElement=this;this.children.push(el);}}prepend(...els){for(const el of [...els].reverse()){el.remove();el.parentElement=this;this.children.unshift(el);}}
 remove(){if(this.parentElement){const a=this.parentElement.children;a.splice(a.indexOf(this),1);this.parentElement=null;}}
 after(el){const p=this.parentElement,i=p.children.indexOf(this);el.remove();el.parentElement=p;p.children.splice(i+1,0,el);}insertBefore(el,ref){el.remove();el.parentElement=this;this.children.splice(this.children.indexOf(ref),0,el);}
 replaceChildren(...els){this.children.forEach(c=>c.parentElement=null);this.children=[];this.append(...els);}
 matches(s){return s[0]==='#'?this.id===s.slice(1):s[0]==='.'?this.classList.contains(s.slice(1)):this.tagName===s;}
 querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}querySelector(s){return this.querySelectorAll(s)[0]||null;}closest(s){return this.matches(s)?this:this.parentElement?.closest(s);}
 addEventListener(k,f){(this.events[k]??=[]).push(f);}focus(){}
 set textContent(t){this._text=String(t);this.replaceChildren();}get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}
 get outerHTML(){return '<'+this.tagName+'>'+this.children.map(x=>x.outerHTML).join('')+this._text+'</'+this.tagName+'>';}
 set innerHTML(html){this.replaceChildren();this._text='';const stack=[this];for(const token of html.match(/<[^>]+>|[^<]+/g)||[]){if(token.startsWith('</')){stack.pop();continue;}if(token.startsWith('<')){const m=token.match(/^<(\w+)/);if(!m)continue;const el=new El(m[1]);for(const a of token.matchAll(/([\w-]+)="([^"]*)"/g))el.setAttribute(a[1],a[2]);if(/\shidden[\s>]/.test(token))el.hidden=true;stack.at(-1).append(el);if(!token.endsWith('/>')&&!['input','img'].includes(el.tagName))stack.push(el);}else stack.at(-1)._text+=token;}}
}
const document=new El('document');document.createElement=t=>new El(t);document.getElementById=id=>document.querySelector('#'+id);document.readyState='complete';document.innerHTML=`<dialog id="cv54Session"><div class="cv54-body"><div id="cv55SessionOptions"><div class="cv54-grid"></div></div><div id="cv54LiveContext" hidden></div><div id="cv54Status"></div><div id="cv54Log"></div><div id="cv54PlaybackBox"><audio id="cv54Audio"></audio></div><div class="cv55-composer"><div class="cv54-tools"><button id="cv54Repeat"></button><button id="cv54HearExample"></button><button id="cv54RetryAudio"></button><button id="cv54RetryAI"></button></div><label><textarea id="cv54Text"></textarea></label><div class="cv54-actions"><button id="cv54SendText"></button><button id="cv54SendAudio"></button></div></div><div class="cv54-controls"><button id="cv54Start"></button><button id="cv54Pause"></button><button id="cv54End"></button></div></div></dialog><select id="cv54Capture"></select><div class="topbar-actions"></div><div class="drawer-scroll"></div>`;
const $=document.getElementById,events={},values=new Map();let state={area:'mentor',phase:'ready',started:false,capture:'manual'},start=0,pause=0,interrupt=0,sendText=0;
$('cv54Start').onclick=()=>start++;$('cv54Pause').onclick=()=>pause++;$('cv54SendText').onclick=()=>sendText++;$('cv54Capture').value='manual';Object.assign($('cv54Audio'),{paused:true,play:()=>Promise.resolve()});
const ctx={document,console,Number,String,JSON,Object,localStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)},MutationObserver:class{observe(){}},coach56State:()=>state,coach56SetSpeed(){},coach56Interrupt:()=>interrupt++,coach54OpenSession:area=>{state={area,phase:'ready',started:false,capture:'manual'};},addEventListener:(e,f)=>events[e]=f,getCoachIdentity:()=>({name:'Adriano'}),go(){}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/../conversation-merge-v56.js','utf8'),ctx);
const sync=()=>events['coachvoice:voice-player']();const label=()=>$('cv56Interrupt').querySelector('span').textContent;
assert.equal($('cv54Session').children.at(-1).className,'cv54-controls','dock is outside the scroll body');assert.equal($('cv54Start').hidden,true);assert.equal($('cv54SendAudio').hidden,true);
assert.equal(label(),'Iniciar conversa');$('cv56Interrupt').onclick();assert.equal(start,1);
for(const area of ['mentor','english','spanish','studio']){ctx.coach54OpenSession(area);assert.equal(label(),'Iniciar conversa');assert.equal($('cv54Session').classList.contains('cv56-hide-text'),true);}
state={...state,started:true,phase:'idle'};sync();assert.equal(label(),'Falar');$('cv56Interrupt').onclick();assert.equal(interrupt,1);
state.phase='recording';sync();assert.equal(label(),'Encerrar fala e enviar');$('cv56Interrupt').onclick();assert.equal(interrupt,2);
state.phase='thinking';sync();assert.equal($('cv56Interrupt').disabled,true);
state.phase='speaking';sync();assert.equal(label(),'Interromper e falar');$('cv56Interrupt').onclick();assert.equal(interrupt,3);
state.phase='paused';sync();assert.equal(label(),'Continuar conversa');assert.equal($('cv54Pause').disabled,false);$('cv54Pause').onclick();assert.equal(start,2);
state.phase='idle';$('cv54Pause').onclick();assert.equal(pause,1);
state.capture='text';sync();assert.equal(label(),'Enviar mensagem');assert.equal($('cv57Write').open,true);$('cv56Interrupt').onclick();assert.equal(sendText,1);
state.capture='manual';state.phase='speaking';state.blockedSpeech=true;sync();assert.equal(label(),'Ouvir resposta');assert.equal($('cv57Options').open,true);
state.finished=true;state.phase='finished';sync();assert.equal($('cv56Interrupt').disabled,true);assert.equal($('cv54Session').classList.contains('cv56-hide-text'),false);
console.log('PASS: shared control wiring, dock outside scroll, one primary action, recording/send/interrupt/pause/resume, text-only mode and blocked-audio recovery.');
