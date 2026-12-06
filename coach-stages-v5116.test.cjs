'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..');
class El{
  constructor(tag='div'){this.tag=tag;this.id='';this.hidden=false;this.textContent='';this.children=[];this.listeners={};}
  append(...kids){this.children.push(...kids);}
  setAttribute(name,value){this[name]=value;}
  addEventListener(name,fn){this.listeners[name]=fn;}
  click(){this.listeners.click?.();}
}
const parent=new El('div');parent.id='cv57VoicePanel';
const document={getElementById(id){function find(node){if(node.id===id)return node;for(const child of node.children){const out=find(child);if(out)return out;}return null;}return find(parent);},createElement(tag){return new El(tag);}};
const ctx={window:{},document};vm.runInNewContext(fs.readFileSync(path.join(root,'coach-dialogue-stages-v5116.js'),'utf8'),ctx);
const stage=ctx.window.coach5116Stages;
assert.equal(stage.split('Olá, coach.').length,1);
const long='Uma resposta profissional completa para o treinador. '.repeat(29);
const parts=stage.present(long);
assert.equal(parts.length,3,'texto extenso em três partes');
assert.equal(parts.join(' '),long.trim(),'não elimina partes do conteúdo');
assert.equal(document.getElementById('cv5116CoachStages').hidden,false);
assert.match(document.getElementById('cv5116StageTitle').textContent,/parte 1 de 3/);
stage.onAudioSegment(parts[1],1);assert.match(document.getElementById('cv5116StageTitle').textContent,/parte 2 de 3/);
document.getElementById('cv5116NextStage').click();assert.match(document.getElementById('cv5116StageTitle').textContent,/parte 3 de 3/);
stage.revealAll();assert.equal(document.getElementById('cv5116StageText').textContent,long.trim());
stage.reset();assert.equal(document.getElementById('cv5116CoachStages').hidden,true);
const client=fs.readFileSync(path.join(root,'session-v54.js'),'utf8');
assert.match(client,/coach5116Stages\?\.present\(reply\)/);
assert.match(client,/stageParts\.map\(text=>/);
assert.match(client,/lastQuotaAt/);
assert.match(client,/Tentar quando a cota voltar/);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(const name of ['coach-dialogue-stages-v5116.js','coach-dialogue-stages-v5116.css']){assert.ok(html.includes(name));assert.ok(sw.includes(name));}
(async()=>{
  const src=fs.readFileSync(path.join(root,'api/coach-ai.js'),'utf8');
  const handler=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).default;
  process.env.GEMINI_API_KEY='test-only';
  let calls=0,observedBody;
  const old=global.fetch;
  const response=()=>({statusCode:0,setHeader(){},end(str){this.body=JSON.parse(str);}});
  try{
    global.fetch=async(url,opts)=>{calls++;observedBody=JSON.parse(opts.body);return{ok:false,status:429,json:async()=>({error:{status:'RESOURCE_EXHAUSTED',message:'Quota exceeded'}})}};
    let r=response();await handler({method:'POST',body:{mode:'session-dialogue',payload:{}}},r);
    assert.equal(r.statusCode,429);assert.equal(calls,1,'não repete 429');
    assert.match(r.body.error,/limite/i);
    global.fetch=async(url,opts)=>{observedBody=JSON.parse(opts.body);return{ok:true,status:200,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify({spoken:'Tudo bem, podemos continuar.',spokenLanguage:'pt-BR',feedback:'',model:'',nextQuestion:'',nextAttempt:''})}]},finishReason:'STOP'}]})}};
    r=response();await handler({method:'POST',body:{mode:'session-dialogue',payload:{shortReply:true}}},r);
    assert.equal(r.statusCode,200);
    assert.match(observedBody.contents[0].parts[0].text,/90 palavras/);
    console.log('PASS: Coach dividido em 2-3 etapas, áudio progressivo, texto completo, 429 sem repetição e recuperação curta.');
  }finally{global.fetch=old;}
})().catch(error=>{console.error(error);process.exitCode=1});
