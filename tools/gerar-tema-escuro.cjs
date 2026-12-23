/* Gera prime-theme-v662.css: espelho escuro das folhas de estilo antigas (que só tinham tema claro).
   Uso: node tools/gerar-tema-escuro.cjs   (requer Playwright; não faz parte do site publicado) */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sheets=[...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>|<link rel="stylesheet" href="\/([^"?]+)/g)].map(m=>m[1]!==undefined?m[1]:/^prime-/.test(m[2])?null:fs.readFileSync(path.join(root,m[2]),'utf8')).filter(Boolean);
(async()=>{const b=await chromium.launch(),p=await b.newPage();
const out=await p.evaluate(sheets=>{
 const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return[h,s,l];};
 const cv=document.createElement('canvas').getContext('2d');
 const parse=c=>{cv.clearRect(0,0,1,1);const n=c.match(/^rgba?\(([^)]+)\)/);if(n){const v=n[1].split(/[\s,\/]+/).map(Number);return[v[0],v[1],v[2],v[3]??1];}cv.fillStyle='#010203';cv.fillStyle=c;const h=cv.fillStyle;if(h==='#010203')return null;return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).concat(1);};
 const css=(h,s,l,a)=>{const v='hsl('+Math.round(h)+' '+Math.round(s*100)+'% '+Math.round(l*100)+'%';return v+(a<1?' / '+a:'')+')';};
 const map=(c,role)=>{const v=parse(c);if(!v||v[3]===0)return c;const[h,s,l]=hsl(v[0],v[1],v[2]);
  if(role==='text'){if(l>.66)return c;const neutral=s<.45;return css(neutral?208:h,neutral?.28:Math.min(s,.62),l<.3?.94:neutral?.77:.72,v[3]);}
  if(v[3]<.5)return c; // véus translúcidos
  if(role==='line')return l>.62?css(s<.35?207:h,.28,.29,v[3]):c;
  if(l<.8)return c;if(l>.985)return css(207,.5,.16,v[3]);
  const neutral=Math.max(...v.slice(0,3))-Math.min(...v.slice(0,3))<26;return neutral?css(207,.44,.125+(1-l)*.5,v[3]):css(h,Math.min(s,.38),.2,v[3]);};
 const each=(val,role)=>val.replace(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b|\bwhite\b|\bblack\b/gi,c=>map(c,role));
 const roleOf=n=>n==='color'||n==='fill'||n==='stroke'||n==='-webkit-text-fill-color'?'text':/^border|^outline/.test(n)?'line':/^background/.test(n)?'bg':null;
 const walk=rules=>{let o='';for(const r of rules){
  if(r.type===4){const x=walk(r.cssRules);if(x)o+='@media '+r.conditionText+'{'+x+'}\n';continue;}
  if(r.type!==1||/cv6-dark|::backdrop/.test(r.selectorText))continue;
  const st=r.style;const d=[];const own=st.getPropertyValue('background-color')||'';const bg=own&&parse(own);const L=bg&&bg[3]>.5?hsl(...bg)[2]:null;const keepText=L!==null&&L<.8&&L>.45;
  for(let i=0;i<st.length;i++){const n=st[i];let v=st.getPropertyValue(n),role=roleOf(n);
   if(n.startsWith('--')){if(!/#|rgb/.test(v))continue;role=/text|ink|muted/.test(n)?'text':/line|border/.test(n)?'line':/bg|card|soft|paper/.test(n)?'bg':null;if(!role)continue;}
   if(!role||!v||/-(style|width|image-|position|size|repeat|attachment|origin|clip|offset|blend)/.test(n)&&n!=='background-image')continue;if(/border-(image|radius|collapse|spacing)|radius$/.test(n))continue;
   if(/^(initial|none|inherit)$/.test(v)&&n!=='background-image')continue;
   if(role==='text'&&keepText&&n==='color'){d.push([n,v,st.getPropertyPriority(n)]);continue;}
   d.push([n,each(v,role),st.getPropertyPriority(n)]);}
  // propriedades abreviadas com var() não aparecem como longhand
  for(const n of ['background','border-color'])if(/var\(/.test(st.getPropertyValue(n)))d.push([n,st.getPropertyValue(n),st.getPropertyPriority(n)]);
  const m=new Map(d.map(x=>[x[0],x]));const s4=['top','right','bottom','left'].map(x=>m.get('border-'+x+'-color'));
  if(s4.every(x=>x&&x[1]===s4[0][1]&&x[2]===s4[0][2])){for(const x of['top','right','bottom','left'])m.delete('border-'+x+'-color');m.set('border-color',['border-color',s4[0][1],s4[0][2]]);}
  if(!m.size)continue;
  // :where mantém a especificidade original: a cascata clara e a escura ficam idênticas.
  const sel=r.selectorText.split(/,(?![^(]*\))/).map(x=>x.trim()).map(x=>/^(html|:root)$/.test(x)?':root:has(body.cv6-dark)':/^body/.test(x)?x.replace(/^body/,'body:where(.cv6-dark)'):/^\.(cv55-shell|coach522-focus)/.test(x)?x.replace(/^(\.[\w-]+)/,'$1:where(.cv6-dark)'):':where(.cv6-dark) '+x).join(',');
  o+=sel+'{'+[...m.values()].map(x=>x[0]+':'+x[1]+(x[2]?'!important':'')).join(';')+'}\n';}return o;};
 let o='';for(const t of sheets){const s=document.createElement('style');s.textContent=t;document.head.append(s);o+=walk(s.sheet.cssRules);s.remove();}return o;},sheets);
await b.close();
const extra=fs.readFileSync(path.join(__dirname,'tema-escuro-ajustes.css'),'utf8');
fs.writeFileSync(path.join(root,'prime-theme-v662.css'),'/* GERADO por tools/gerar-tema-escuro.cjs. Não edite à mão: ajustes em tools/tema-escuro-ajustes.css */\n'+out+extra);
console.log('ok',out.length);})();
