/* BELE · cache leve: sempre tenta a rede primeiro (pra pegar atualização), usa o cache se a internet cair.
   /musicas/ é diferente: guardado de vez no aparelho (offline) e servido com suporte a "range" (precisa pro áudio no iPhone). */
const C="bele-v53", M="bele-musicas";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
async function musica(req){ const c=await caches.open(M); const key=new Request(new URL(req.url).pathname); let hit=await c.match(key);
  if(!hit){ try{ const r=await fetch(key.url); if(r.ok&&r.status===200){ await c.put(key,r.clone()); hit=r; } else return r; }catch(e){ return new Response("",{status:504}); } }
  const rg=req.headers.get("range"); if(!rg) return hit;
  const buf=await hit.arrayBuffer(); const m=/bytes=(\d*)-(\d*)/.exec(rg); let s=m&&m[1]?+m[1]:0, en=m&&m[2]?+m[2]:buf.byteLength-1; en=Math.min(en,buf.byteLength-1);
  return new Response(buf.slice(s,en+1),{status:206,headers:{"Content-Type":hit.headers.get("Content-Type")||"audio/mpeg","Content-Range":"bytes "+s+"-"+en+"/"+buf.byteLength,"Content-Length":String(en-s+1),"Accept-Ranges":"bytes"}}); }
self.addEventListener("fetch",e=>{ const u=new URL(e.request.url); if(e.request.method!=="GET"||u.origin!==location.origin) return;
  if(u.pathname.startsWith("/musicas/")){ e.respondWith(musica(e.request)); return; }
  e.respondWith(fetch(e.request).then(r=>{ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{}); return r; }).catch(()=>caches.match(e.request))); });
