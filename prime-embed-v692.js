/* PRIME 6.9.2 — Vídeos que o dono não deixa tocar em outros apps: pula, avisa e abre no YouTube. */
(()=>{'use strict';
const KEY='cv692-embed-off',TTL=7*86400000,ORIGIN='https://www.youtube-nocookie.com';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function load(){try{const v=JSON.parse(localStorage.getItem(KEY)),now=Date.now(),ids={};for(const [k,x] of Object.entries(v?.ids||{}))if(Array.isArray(x)&&now-x[0]<TTL)ids[k]=x;return {ids,ok:v?.ok||{}};}catch{return {ids:{},ok:{}};}}
let mem=load(),active=null;
const save=()=>{const e=Object.entries(mem.ids).sort((a,b)=>b[1][0]-a[1][0]).slice(0,300);mem.ids=Object.fromEntries(e);try{localStorage.setItem(KEY,JSON.stringify(mem));}catch{}};
// Um canal só é considerado bloqueado com três vídeos recusados e nenhum tocado depois.
const channelOff=c=>{if(!c)return false;const t=Object.values(mem.ids).filter(x=>x[1]===c).map(x=>x[0]);return t.length>=3&&!(mem.ok[c]>=Math.max(...t));};
// Sky Sports libera análises e entrevistas, mas os lances das partidas só tocam no YouTube.
const matchOnly=n=>n.channel==='sky-pl'&&/highlights|\b\d+\s*-\s*\d+\b/i.test(n.title||'');
const off=n=>Boolean(n&&(mem.ids[n.id]||matchOnly(n)||channelOff(n.channel)));
const allowed=list=>list.filter(n=>!off(n));
const itemOf=id=>window.cvTVData?.().items.find(n=>n.id===id);
const watchURL=id=>'https://www.youtube.com/watch?v='+encodeURIComponent(id);
function openOutside(n){if(!off(n))return false;window.open(watchURL(n.id),'_blank','noopener');return true;}
function panel(host,url,name){host.querySelector('.cv692-off')?.remove();const box=document.createElement('div');box.className='cv692-off';box.setAttribute('role','status');box.innerHTML=`<strong>${esc(name)}</strong><p>O dono deste conteúdo só permite assistir no YouTube.</p><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">▶ Abrir no YouTube</a>`;const f=host.querySelector('iframe');if(f){f.after(box);f.remove();}else host.append(box);}
function send(a,func,args=[]){try{a.frame.contentWindow?.postMessage(JSON.stringify({event:'command',func,args,id:'cv692',channel:'widget'}),ORIGIN);}catch{}}
// list: há outros vídeos na sequência; channel: canal ligado; url: endereço para abrir fora do app.
function attach(host,{id='',channel='',list=false,name='',url='',plain=false,on=null,fail=null,accept=null}={}){const frame=host.querySelector('iframe');if(!frame)return;const a=active={host,frame,id,channel,list,name,url,on,fail,accept,skips:0,failed:''};
 const hello=()=>{if(active!==a||!frame.isConnected)return;try{frame.contentWindow?.postMessage(JSON.stringify({event:'listening',id:'cv692',channel:'widget'}),ORIGIN);}catch{}send(a,'addEventListener',['onError']);};frame.addEventListener('load',()=>{hello();setTimeout(hello,1200);});
 const link=document.createElement('a');link.className='cv692-link';link.target='_blank';link.rel='noopener noreferrer';link.href=url||watchURL(id);link.textContent='Não abriu? Assistir no YouTube ↗';if(!plain)frame.after(link);a.link=link;return a;}
window.addEventListener?.('message',e=>{const a=active;if(!a||e.origin!==ORIGIN||!a.frame.isConnected||e.source!==a.frame.contentWindow)return;let d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data;}catch{return;}
 const i=d?.info;if(i&&typeof i==='object'){const v=i.videoData?.video_id;if(/^[\w-]{11}$/.test(v||'')&&(!a.accept||a.accept(v))){a.id=v;if(!a.url)a.link.href=watchURL(v);}if(i.playerState===1&&a.failed!==a.id){a.skips=0;const c=itemOf(a.id)?.channel||a.channel;if(c&&!(Date.now()-mem.ok[c]<60000)){mem.ok[c]=Date.now();save();}}a.on?.(i);}
 if(d?.event==='onError'){const code=Number(i);if(![100,101,150].includes(code)||a.id&&a.failed===a.id)return;a.failed=a.id;const c=itemOf(a.id)?.channel||a.channel;if(code!==100&&a.id){mem.ids[a.id]=[Date.now(),c];save();}
  if(a.fail)return a.fail(a.id);
  if(a.list&&++a.skips<=4&&!(a.channel&&channelOff(a.channel)))return send(a,'nextVideo');
  const url=a.url||watchURL(a.id);active=null;a.link.remove();panel(a.host,url,a.name||itemOf(a.id)?.title||'Vídeo');window.cvTVRender?.(Boolean(document.querySelector('#prime-media.cv670-tv-on')));}
});
window.cvEmbed={attach,off,channelOff,allowed,openOutside,panel,send};
})();
