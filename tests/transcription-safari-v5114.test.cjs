'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/../session-v54.js','utf8');
const first=html.indexOf('async function parseTranscriptionJson(');
const last=html.indexOf('async function transcribe(',first);
assert.ok(first>0&&last>first,'transcript parser must exist');
const parse=vm.runInNewContext('('+html.slice(first,last).trim()+')');
const response=(status,content)=>({status,ok:status>=200&&status<300,text:async()=>content});
test('Safari accepts correctly formatted transcription JSON',async()=>{
 const data=await parse(response(200,JSON.stringify({text:'Eu preciso organizar o treino.'})));
 assert.equal(data.text,'Eu preciso organizar o treino.');
});
test('Vercel HTML error becomes actionable Portuguese message',async()=>{
 await assert.rejects(()=>parse(response(502,'<html><title>Bad Gateway</title></html>')),
   /resposta inválida \(HTTP 502\).*pasta api/);
});
test('Empty and unexpected bodies are handled without generic Safari error',async()=>{
 await assert.rejects(()=>parse(response(504,'')),/sem dados \(HTTP 504\)/);
 await assert.rejects(()=>parse(response(200,'"abc"')),/dados inválidos \(HTTP 200\)/);
 await assert.rejects(()=>parse({status:200,json:async()=>{throw new SyntaxError('The string did not match the expected pattern.');}}),/interpretar os dados.*HTTP 200/);
});
test('Retry is a visible button, recording remains preserved and request uses accepted JSON',()=>{
 assert.match(html,/id="cv5114RetryAudio"[^>]*>↻ Reenviar gravação salva/);
 assert.match(html,/\$\('cv5114RetryAudio'\)\.onclick=retryAudio/);
 assert.match(html,/\$\('cv5114RetryAudio'\)\)\$\('cv5114RetryAudio'\)\.hidden=!s\.lastBlob/);
 assert.match(html,/headers=\{'Accept':'application\/json'\}/);
 assert.match(html,/setStatus\(`\$\{message\} A gravação foi preservada/);
});
