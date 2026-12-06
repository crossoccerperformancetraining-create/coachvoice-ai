/* PRIME: compatibility adapter. All AI narration uses the same provider route. */
import * as voiceModule from './api/mentor-voice.js';
let voiceHandler=voiceModule;
for(let i=0;i<8&&typeof voiceHandler!=='function'&&voiceHandler&&typeof voiceHandler==='object';i++)voiceHandler=voiceHandler.default;
export default async function handler(req,res){
 if(req.method==='GET'){res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.statusCode=200;return res.end(JSON.stringify({ok:true,configured:Boolean(process.env.GEMINI_API_KEY),routeVersion:'5.15.0-prime-rc1'}));}
 let body;try{body=typeof req.body==='string'?JSON.parse(req.body):req.body||{};}catch{body={};}
 if(req.method==='POST'&&String(body.text||'').trim().length>420){res.statusCode=400;res.setHeader('Content-Type','application/json; charset=utf-8');return res.end(JSON.stringify({error:'Trecho muito longo para o leitor legado (420 caracteres).',code:'text_too_long'}));}
 const mapped={Orus:'male',Kore:'female',Gacrux:'auto',male:'male',female:'female',auto:'auto'};
 const headers={};const proxy={statusCode:200,setHeader(k,v){headers[k]=v;},end(value){res.statusCode=this.statusCode;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');if(this.statusCode===200&&Buffer.isBuffer(value))return res.end(JSON.stringify({ok:true,audio:value.toString('base64'),mimeType:'audio/wav',modelUsed:headers['X-CoachVoice-Model'],voice:headers['X-CoachVoice-Voice'],profile:headers['X-CoachVoice-Profile'],routeVersion:'5.15.0-prime-rc1'}));return res.end(value);}};
 if(typeof voiceHandler!=='function'){res.statusCode=500;res.setHeader('Content-Type','application/json; charset=utf-8');return res.end(JSON.stringify({error:'Falha de integração da voz.',code:'voice_handler_export'}));}
 return voiceHandler({...req,body:{...body,voice:mapped[body.voice]||'auto'}},proxy);
}
