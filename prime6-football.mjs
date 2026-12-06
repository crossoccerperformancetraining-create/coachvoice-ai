/* PRIME 6.0: allowlisted API dispatcher, original implementations preserved. */
import h0 from './api/prime-news.js';
import h1 from './api/competition-news.js';
import h2 from './api/competition-research.js';
import h3 from './api/market.js';
const handlers=Object.freeze({'prime-news':h0, 'competition-news':h1, 'competition-research':h2, 'market':h3});
export default async function handler(req,res){
 const original=String(req.url||'').split('?')[0].replace(/\/$/,'').split('/').pop();
 const chosen=Object.hasOwn(handlers,original)?original:String(req.query?.cv6route||'prime-news');
 if(!Object.hasOwn(handlers,chosen)){res.statusCode=404;res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({error:'Rota desconhecida.'}));}
 return handlers[chosen](req,res);
}
