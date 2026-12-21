const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('research consults allowlisted providers, with real metadata and no invented excerpts',async()=>{
 const {researchSources}=await import('../api/prime-media.js');
 const calls=[],fetcher=async u=>{calls.push(u);if(u.includes('youtube/v3/search'))return {ok:true,json:async()=>({items:[{id:{videoId:'Abcdef12345'},snippet:{title:'Exercício demonstrado',description:'Descrição publicada',channelTitle:'Clube'}}]})};if(u.includes('books/v1/volumes'))return {ok:true,json:async()=>({items:[{id:'123',volumeInfo:{title:'Livro de futebol',authors:['Autor'],description:'Descrição do catálogo'}}]})};return {ok:true,text:async()=>'<rss><channel><item><title>Notícia da equipe</title><link>https://news.google.com/rss/articles/abc</link><source>Portal</source><description>Não é matéria integral</description></item></channel></rss>'};};
 const d=await researchSources('tema de teste 650',{fetcher,env:{YOUTUBE_API_KEY:'fake'}});
 assert.equal(d.items.length,3);assert.equal(d.items.find(x=>x.kind==='news').description,'');assert.equal(d.items.find(x=>x.kind==='video').videoId,'Abcdef12345');assert.ok(calls.every(x=>/^https:\/\/(www.googleapis.com|news.google.com)\//.test(x)));assert.ok(!JSON.stringify(d).includes('fake'));
 const d2=await researchSources('tema sem chave 650',{fetcher:async()=>{throw Error('offline')},env:{}});assert.deepEqual(d2.providers.map(x=>x.status),['not_configured','unavailable','unavailable']);assert.deepEqual(d2.items,[]);
});
test('podcast normalizes speaker and rejects invented references',()=>{
 const ctx={window:{},document:{addEventListener(){}},localStorage:{getItem(){return null}},JSON,URL,Set,Date,Math};vm.runInNewContext(fs.readFileSync('prime-intelligence-v650.js','utf8'),ctx);const f=ctx.window.cv65ResearchInternals.normalized;
 const d=f({title:'Estudo',segments:[{title:'Aplicação',speaker:'B',text:'Uma ideia prática',sourceIds:['real','inventado']}],limitations:'metadados'},[{id:'real'}],'duo');
 assert.equal(d.segments[0].speaker,'B');assert.equal(JSON.stringify(d.segments[0].sourceIds),'["real"]');assert.equal(f({title:'Estudo',segments:[{speaker:'B',text:'texto'}]},[],'solo').segments[0].speaker,'A');
});
test('home polling, explicit voice selection, and preserved history are wired',()=>{
 const news=fs.readFileSync('prime-news-v516.js','utf8'),session=fs.readFileSync('session-v54.js','utf8'),reader=fs.readFileSync('reader-unified-v512.js','utf8'),home=fs.readFileSync('prime-intelligence-v650.js','utf8');
 assert.match(news,/homeActive\(\)/);assert.match(news,/60000/);assert.match(session,/s\.voiceMode==='device'/);assert.match(session,/s\.history\.at\(-1\)\?\.role!=='user'/);assert.match(session,/resumeSavedDraft/);assert.match(reader,/segmentVoices/);assert.match(home,/youtube-nocookie\.com\/embed/);assert.match(home,/contextChoice:"general"/);
});
