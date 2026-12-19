const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const context={window:{},document:{readyState:'loading',addEventListener(){}},localStorage:{getItem(){return null}},URL,Intl,Date,console};
vm.runInNewContext(fs.readFileSync('prime-daily-v610.js','utf8'),context);
const s=context.window.cvStudioNewsInternals;
const now=new Date('2026-12-18T17:00:00-03:00');
const row=(title,at,topics=[],extra={})=>({title,publisher:'Clube',url:'https://example.org/'+encodeURIComponent(title),publishedAt:at,topics,...extra});
test('automatically selects the three editorial slots in Brasília',()=>{assert.equal(s.autoEdition(new Date('2026-12-18T06:00:00-03:00')),'Manhã');assert.equal(s.autoEdition(now),'Tarde');assert.equal(s.autoEdition(new Date('2026-12-18T20:00:00-03:00')),'Noite');});
test('afternoon includes new reports only, prioritizes ECUS, rejects duplicates, future and prior-edition headlines',()=>{const items=[row('Brasil','2026-12-18T16:00:00-03:00',['brasil']),row('ECUS','2026-12-18T14:00:00-03:00',['ecus']),row('ECUS','2026-12-18T15:00:00-03:00',['ecus']),row('Old','2026-12-18T05:00:00-03:00'),row('Future','2026-12-18T20:00:00-03:00'),row('Repeat','2026-12-18T12:00:00-03:00')];const result=s.studioItems(items,'Tarde',[{slot:'Manhã',day:'2026-12-18',keys:['repeat']}],8,now);assert.deepEqual(Array.from(result,x=>x.title),['ECUS','Brasil']);});
test('script presents headlines, journal opening, individual sources and closing',()=>{const seg=s.studioSegments([row('ECUS','2026-12-18T14:00:00-03:00',['ecus'])],'Manhã');assert.deepEqual(Array.from(seg,x=>x.type),['headlines','opening','news','closing']);assert.match(seg[1].text,/Iniciamos agora o nosso jornal Café com Futebol/);assert.match(seg[2].text,/Segundo Clube/);assert.match(seg[2].text,/Apenas manchete disponível/);});
test('morning archive cannot include afternoon news after the cutoff',()=>{const w=s.studioWindow('Manhã',now);assert.equal(w.end,Date.parse('2026-12-18T12:00:00-03:00'));});
test('no headlines means no invented news',()=>assert.equal(s.studioItems([],'Manhã',[],8,now).length,0));
test('segmented reader aligns individual news to audio and preserves ordinary reader behavior',async()=>{
  const elements=new Map();
  const make=()=>({isConnected:true,children:[],value:'',textContent:'',querySelector(k){if(!this.childMap)this.childMap=new Map();if(!this.childMap.has(k))this.childMap.set(k,make());return this.childMap.get(k);},append(x){this.children.push(x);},after(x){this.children.push(x);},remove(){this.isConnected=false;}});
  const win={mentor531StopAudioPlayback(){},mentor531PlayAudio:async(t,o)=>{o.onStart();o.onEnded();}};
  const cx={window:win,document:{body:make(),createElement:()=>make()},Audio:class{pause(){}},localStorage:{getItem:k=>elements.get(k)||null,setItem:(k,v)=>elements.set(k,v)},console};
  vm.runInNewContext(fs.readFileSync('reader-unified-v512.js','utf8'),cx);
  const box=make(),seen=[];
  await new Promise(resolve=>win.cvUnifiedRead('opening news closing',{container:box,segments:['opening','news','closing'],onPart:i=>seen.push(i),onComplete:resolve}));
  assert.deepEqual(seen,[0,1,2]);
  const old=[];
  await new Promise(resolve=>win.cvUnifiedRead('ordinary reader',{container:box,onComplete:()=>{old.push(true);resolve()}}));
  assert.deepEqual(old,[true]);
});

