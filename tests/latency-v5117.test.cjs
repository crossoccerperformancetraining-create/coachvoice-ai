'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
(async()=>{
  const src=fs.readFileSync(path.join(root,'api/coach-ai.js'),'utf8');
  const handler=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).default;
  process.env.GEMINI_API_KEY='test-only';
  const makeResponse=()=>({statusCode:0,setHeader(){},end(str){this.body=JSON.parse(str);}});
  const jsonSuccess=()=>({ok:true,status:200,json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({spoken:'Uma resposta clara e completa.',spokenLanguage:'pt-BR',feedback:'',model:'',nextQuestion:'',nextAttempt:''})}]}}]})});
  const previous=global.fetch;
  try{
    // A falha temporária não deve disparar seis tentativas seguidas enquanto o usuário aguarda.
    let calls=0;
    global.fetch=async()=>{calls++;return {ok:false,status:503,json:async()=>({error:{status:'UNAVAILABLE',message:'Temporarily unavailable'}})}};
    let r=makeResponse();await handler({method:'POST',body:{mode:'session-dialogue',payload:{area:'mentor'}}},r);
    assert.equal(calls,1,'503 não deve repetir com vários modelos/autenticações');assert.equal(r.statusCode,502);
    // A estratégia de fallback autenticada deve acontecer somente após 401 real.
    calls=0;let lastPrompt='';
    global.fetch=async(_url,options)=>{calls++;lastPrompt=JSON.parse(options.body).contents[0].parts[0].text;return calls===1?{ok:false,status:401,json:async()=>({error:{message:'Unauthenticated'}})}:jsonSuccess()};
    r=makeResponse();await handler({method:'POST',body:{mode:'session-dialogue',payload:{area:'mentor'}}},r);
    assert.equal(calls,2);assert.equal(r.statusCode,200);
    assert.match(lastPrompt,/CONVERSA COM ÁUDIO ÁGIL/);
    assert.match(lastPrompt,/resposta completa e coerente/);
    // Falha de rede não deve abrir sequência prolongada de modelos.
    calls=0;global.fetch=async()=>{calls++;throw new Error('offline');};
    r=makeResponse();await handler({method:'POST',body:{mode:'session-dialogue',payload:{area:'mentor'}}},r);
    assert.equal(calls,1);assert.equal(r.statusCode,502);
    // A opção recuperadora não perde a orientação anterior de respostas curtas.
    calls=0;global.fetch=async(_url,options)=>{lastPrompt=JSON.parse(options.body).contents[0].parts[0].text;calls++;return jsonSuccess();};
    r=makeResponse();await handler({method:'POST',body:{mode:'session-dialogue',payload:{area:'mentor',shortReply:true}}},r);
    assert.equal(r.statusCode,200);assert.match(lastPrompt,/90 palavras/);
    assert.doesNotMatch(lastPrompt,/CONVERSA COM ÁUDIO ÁGIL/);
    const client=fs.readFileSync(path.join(root,'session-v54.js'),'utf8');
    assert.match(client,/tempo-transcricao/);assert.match(client,/tempo-coach-ia/);assert.match(client,/tempo-inicio-voz/);
    console.log('PASS: resposta ágil, 503/401/rede, retomada curta e diagnósticos de tempo.');
  }finally{global.fetch=previous;}
})().catch(err=>{console.error(err);process.exitCode=1;});
