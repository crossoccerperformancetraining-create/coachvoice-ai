const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),src=n=>fs.readFileSync(path.join(root,n),'utf8');
(async()=>{
 const ctx={window:{}};vm.runInNewContext(src('reader-unified-v512.js'),ctx);const {chunks}=ctx.window.cvUnifiedReaderInternals;const input=('Primeira frase. Segunda frase? Terceira frase! ').repeat(150).trim();const split=chunks(input);assert.equal(split.join(' '),input);assert.ok(split.every(p=>p.length<=900));assert.equal(chunks('A'.repeat(3300)).join(''),'A'.repeat(3300));
 const news=await import('data:text/javascript;base64,'+Buffer.from(src('api/competition-news.js')).toString('base64'));
 const date=new Date().toUTCString();const item=(title,domain,id)=>`<item><title>${title}</title><link>https://news.google.com/${id}</link><pubDate>${date}</pubDate><source url="https://${domain}">Fonte</source></item>`;
 const xml='<rss><channel>'+item('ECUS&nbsp; anuncia reforço','futebolinterior.com.br','1')+item('Grupo de WhatsApp ECUS','futebolinterior.com.br','2')+item('Jabaquara treina','instagram.com','3')+'</channel></rss>';
 let query;global.fetch=async u=>{query=decodeURIComponent(String(u));return{ok:true,text:async()=>xml};};const r={setHeader(){},end(s){this.body=JSON.parse(s);}};await news.default({method:'GET',query:{state:'SP',season:'2027',competition:'Paulista A4',period:'7d',source:'press',focus:'group2'}},r);assert.equal(r.statusCode,200);assert.equal(r.body.items.length,1);assert.match(r.body.items[0].title,/ECUS +anuncia/);assert.match(query,/ECUS/);assert.match(query,/site%3A|site:/);
 const html=src('index.html'),sw=src('sw.js');for(const n of ['dashboard-mentor-v513.js','dashboard-mentor-v513.css','reader-unified-v512.js','reader-unified-v512.css']){assert.ok(html.includes(n));assert.ok(sw.includes(n));}
 for(const [,f] of sw.matchAll(/'\/(.*?)'/g))if(f&&f.includes('.'))assert.ok(fs.existsSync(path.join(root,f)),f);
 console.log('PASS: limites e continuidade de texto, fontes e foco, remoção de ruído, assets integrados e disponíveis.');
})().catch(e=>{console.error(e);process.exitCode=1;});
