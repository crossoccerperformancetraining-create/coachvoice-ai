/* PRIME 6.0.1: Vercel ESM/CommonJS interoperability; original implementations preserved. */
import * as h0 from './api/coach-ai.js';
import * as h1 from './api/mentor.js';
import * as h2 from './api/english-coach.js';
// Vercel may wrap transpiled CommonJS exports inside one or more default objects.
function callable(module){
 let value=module; const seen=new Set();
 for(let i=0;i<8;i++){
  if(typeof value==='function')return value;
  if(!value||typeof value!=='object'||seen.has(value)||!Object.hasOwn(value,'default'))break;
  seen.add(value);value=value.default;
 }
 return null;
}
const handlers=Object.freeze({'coach-ai':callable(h0), 'mentor':callable(h1), 'english-coach':callable(h2)});
export default async function handler(req,res){
 const original=String(req.url||'').split('?')[0].replace(/\/$/,'').split('/').pop();
 const chosen=Object.hasOwn(handlers,original)?original:String(req.query?.cv6route||'coach-ai');
 if(!Object.hasOwn(handlers,chosen)){res.statusCode=404;res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({error:'Rota desconhecida.'}));}
 const target=handlers[chosen];
 if(typeof target!=='function'){
  console.error('PRIME API handler export inválido:',chosen);
  res.statusCode=500;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');return res.end(JSON.stringify({error:'Falha de integração da API.',code:'api_handler_export'}));
 }
 return target(req,res);
}
