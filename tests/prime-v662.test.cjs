const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8'),html=read('index.html');
test('tema escuro publicado, em cache e entre as folhas antigas e as PRIME',()=>{
 assert.ok(read('sw.js').includes('/prime-theme-v662.css'));
 assert.ok(JSON.parse(read('vercel.json')).builds.some(b=>b.src==='prime-theme-v662.css'));
 const at=html.indexOf('/prime-theme-v662.css');
 assert.ok(at>html.indexOf('/dashboard-mentor-v513.css')&&at<html.indexOf('/prime-news-v516.css'));
});
test('Continuar missão move somente o botão do cartão, não o item da jornada',()=>{
 assert.match(read('prime-navigation-v661.js'),/:scope > \[data-c64-routine="mission"\]/);
});
test('ações de leitura sem conteúdo avisam o treinador',()=>{
 assert.equal(read('prime-daily-v610.js').split('Gere uma leitura primeiro.').length-1,3);
});
test('versão única no pacote, no cache e no menu',()=>{
 const v=JSON.parse(read('package.json')).version;assert.equal(v,'6.10.0');
 for(const f of ['sw.js','prime-navigation-v661.js'])assert.ok(read(f).includes(v));
});
