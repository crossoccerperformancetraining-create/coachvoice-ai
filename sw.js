const CACHE='coachvoice-v6.12.0-ingles';
const FILES=['/prime-english-v6120.js','/prime-lessons-v6110.js','/prime-mission-v6110.js','/prime-board-v6110.js','/prime-board-v6110.css','/prime-tvset-v6100.js','/prime-tvset-v6100.css','/prime-embed-v692.js','/prime-embed-v692.css','/prime-live-v691.js','/prime-live-v691.css','/prime-panorama-v690.js','/prime-panorama-v690.css','/prime-tv-v670.js','/prime-tv-v670.css','/prime-audio-v663.js','/prime-audio-v663.css','/prime-theme-v662.css','/prime-navigation-v661.js','/prime-navigation-v661.css','/prime-central-v660.js','/prime-central-v660.css','/','/index.html','/manifest.webmanifest','/icon-192.png','/icon-512.png','/studio.css','/studio.js','/studio-framing.js','/coachvoice-v33.js','/coachday.css','/coachday-v40.js','/coachprep.css','/coachprep-v42.js','/mentor-v52.css','/mentor-v52.js','/dashboard-v51.css','/dashboard-v51.js','/languages-v50.css','/languages-v50.js','/today-v52.js','/ui-v52.css','/mobile-v522.css','/mobile-v522.js','/pro-v53.css','/pro-v53.js','/mentor-audio-v531.js','/session-v54.js','/session-v54.css','/voice-unlock.wav','/central-v55.css','/central-v55.js','/conversation-merge-v56.js','/conversation-merge-v56.css','/competitions-v58.js','/competitions-v58.css','/data/competition-a4-2027.json','/study-v56.js','/study-v56.css','/study-library-v56.js','/study-library-v56.json','/growth-v55.js','/growth-v55.css','/staged-response-v5115.js','/staged-response-v5115.css','/coach-dialogue-stages-v5116.js','/coach-dialogue-stages-v5116.css','/study-library-private-v510.js','/market-v511.js','/market-v511.css','/voice-test-v511.js','/stable-speech-v5112.js','/audio-diagnostico-v5113.js','/audio-teste-v5113.wav','/news-nav-v5111.css','/reader-unified-v512.js','/reader-unified-v512.css','/dashboard-mentor-v513.js','/dashboard-mentor-v513.css','/prime-context-v515.js','/prime-news-topics.js','/prime-news-v516.js','/prime-news-v516.css','/data/prime-news-topics.json','/prime-media-v517.js','/prime-media-v517.css','/data/prime-media-channels.json','/prime-ui-v600.js','/prime-ui-v600.css','/prime-daily-v610.js','/prime-daily-v610.css','/prime-knowledge-v620.js','/prime-knowledge-v620.css','/prime-personal-v630.js','/prime-personal-v630.css','/prime-intelligence-v650.js','/prime-intelligence-v650.css'];

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('coachvoice-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
  event.respondWith(
    fetch(event.request,{cache:'no-store'}).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
      return response;
    }).catch(async()=>{
      const cached=await caches.match(event.request) || await caches.match(url.pathname);
      if(cached)return cached;
      if(event.request.mode==='navigate')return caches.match('/index.html');
      return new Response('Offline',{status:503,statusText:'Offline'});
    })
  );
});



self.addEventListener('notificationclick',event=>{
 const id=event.notification.data?.routine;event.notification.close();
 if(!['dev','morning','mission','noon','video','oratory','night','reflection'].includes(id))return;
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{const c=clients.find(x=>new URL(x.url).origin===self.location.origin);if(c)return c.focus().then(()=>c.postMessage({cv64Routine:id}));return self.clients.openWindow('/');}));
});
