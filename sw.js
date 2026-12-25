// LapBro: guarda la última versión del juego en el móvil para poder abrirlo sin internet.
// Con internet siempre se usa la de la web; la guardada solo sale si la red falla o tarda demasiado.
const C='lapbro-1',BASE=['./','three.min.js','supabase.js'],ESPERA=6000;
const FONT=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>/^(racelap|lapbro)-/.test(k)&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
let lenta=0; // cuándo se quedó colgada la red: lo demás de esa carga sale ya de lo guardado
const guarda=(k,r)=>caches.open(C).then(c=>c.put(k,r)).catch(()=>{});
// primero la red; si falla, contesta mal o pasa de 6 s, lo guardado
async function red(e,k,pag){const vieja=caches.open(C).then(c=>c.match(k,{ignoreVary:true}));let t;
 if(!pag&&Date.now()-lenta<3e4){const v=await vieja;if(v)return v}
 const nueva=fetch(e.request).then(r=>{if(r.ok&&r.type==='basic')e.waitUntil(guarda(k,r.clone()));return r});
 e.waitUntil(nueva.catch(()=>{}));
 const tarde=new Promise(ok=>{t=setTimeout(()=>vieja.then(v=>{if(v){lenta=Date.now();ok(v)}}),ESPERA)});
 try{const r=await Promise.race([nueva,tarde]);if(r.ok)return r;return(await vieja)||r}
 catch(x){const v=await vieja;if(v)return v;throw x}
 finally{clearTimeout(t)}}
async function fuente(q){const v=await caches.match(q.url,{ignoreVary:true});if(v)return v;const r=await fetch(q);if(r.ok||r.type==='opaque')guarda(q.url,r.clone());return r}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
 if(FONT.test(q.url)){e.respondWith(fuente(q));return}
 const b=new URL('./',self.location),u=new URL(q.url);if(u.origin!==b.origin||!u.pathname.startsWith(b.pathname))return;
 const n=u.pathname.slice(b.pathname.length);
 if(n===''||n==='index.html')e.respondWith(red(e,b.href,1)); // con o sin ?v= y ?codigo=, es la misma página
 else if(BASE.includes(n))e.respondWith(red(e,b.href+n))});
// las letras se piden antes de que este archivo esté en marcha: la página le dice cuáles son y aquí se guardan (solo el alfabeto latino)
const letra=u=>fetch(u,{mode:'cors',credentials:'omit'}).then(r=>r.ok?r:null,()=>null);
self.addEventListener('message',e=>{const L=(e.data&&e.data.letras)||[];e.waitUntil(Promise.all(L.filter(u=>FONT.test(u)).map(async u=>{
 const r=await letra(u);if(!r)return;await guarda(u,r.clone());if(!/googleapis/.test(u))return;
 const F=[...(await r.text()).matchAll(/\/\* latin \*\/[^}]*?url\((https:[^)]+)\)/g)].map(m=>m[1]).filter(f=>FONT.test(f));
 await Promise.all([...new Set(F)].map(async f=>{if(await caches.match(f,{ignoreVary:true}))return;const x=await letra(f);if(x)await guarda(f,x)}))})))});
