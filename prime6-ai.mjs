/* PRIME 6.0: allowlisted API dispatcher, original implementations preserved. */
import h0 from './api/coach-ai.js';
import h1 from './api/mentor.js';
import h2 from './api/english-coach.js';
const handlers=Object.freeze({'coach-ai':h0, 'mentor':h1, 'english-coach':h2});
export default async function handler(req,res){
 const original=String(req.url||'').split('?')[0].replace(/\/$/,'').split('/').pop();
 const chosen=Object.hasOwn(handlers,original)?original:String(req.query?.cv6route||'coach-ai');
 if(!Object.hasOwn(handlers,chosen)){res.statusCode=404;res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({error:'Rota desconhecida.'}));}
 return handlers[chosen](req,res);
}
