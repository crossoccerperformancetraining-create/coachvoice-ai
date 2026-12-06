/* PRIME 6.0: allowlisted API dispatcher, original implementations preserved. */
import h0 from './api/transcribe.js';
export { config } from './api/transcribe.js';
const handlers=Object.freeze({'transcribe':h0});
export default async function handler(req,res){
 const original=String(req.url||'').split('?')[0].replace(/\/$/,'').split('/').pop();
 const chosen=Object.hasOwn(handlers,original)?original:String(req.query?.cv6route||'transcribe');
 if(!Object.hasOwn(handlers,chosen)){res.statusCode=404;res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({error:'Rota desconhecida.'}));}
 return handlers[chosen](req,res);
}
