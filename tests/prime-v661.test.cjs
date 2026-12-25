const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx={window:{},document:{readyState:'loading',addEventListener(){}}};
vm.runInNewContext(fs.readFileSync('prime-navigation-v661.js','utf8'),ctx);
const n=ctx.window.cv661NavigationInternals;
test('cinco áreas principais, cinco áreas de futebol e menu completo',()=>{
 assert.deepEqual(Array.from(n.main,x=>x[2]),['Hoje','Agenda','Futebol','Mentor','Formação']);
 assert.deepEqual(Array.from(n.football,x=>x[2]),['Jogos','News','Jornal','TV','Podcast']);
 assert.equal(n.areaFor('prime-coffee'),'games');
 assert.equal(n.footballFor('competitions'),'prime-games66');
 assert.equal(n.footballFor('market'),'prime-news');
 assert.equal(n.areaFor('prime-agenda66'),'agenda');
 assert.equal(n.areaFor('oratory'),'training');
 const keys=n.groups.flatMap(g=>g.items.map(x=>x[3]));assert.equal(new Set(keys).size,keys.length);
});
test('assets novos versionados no pacote, HTML, service worker e Vercel',()=>{
 const html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),v=JSON.parse(fs.readFileSync('vercel.json','utf8'));
 assert.match(sw,/coachvoice-v6\.10\.0/);
 for(const ext of ['js','css']){const name='prime-navigation-v661.'+ext;assert.ok(html.includes(name));assert.ok(sw.includes(name));assert.ok(v.builds.some(x=>x.src===name));assert.ok(fs.existsSync(name));}
 assert.ok(html.indexOf('prime-navigation-v661.js')>html.indexOf('prime-central-v660.js')); 
});
