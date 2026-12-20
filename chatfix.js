/* ======== BELE · chat fluido: lista com rolagem própria, teclado do iPhone, carrega antigas ao subir, aviso de mensagem nova ======== */
(function(){
const {S,sb,$}=window.B;
const ROOMS=["papo","hot"];
const box=r=>$("#chat-"+r);
const curRoom=()=>S.view==="hot"?"hot":S.view==="chat"?"papo":null;
const near=c=>c.scrollHeight-c.scrollTop-c.clientHeight<140;
window.scrollChat=function(room){ room=room||curRoom(); if(!room) return; const c=box(room); if(!c) return; const go=()=>{ c.scrollTop=c.scrollHeight; c._stick=true; pill(room,false); }; go(); requestAnimationFrame(go); setTimeout(go,120); };
window.__chatKeep=function(img){ const c=img.closest(".chat"); if(c&&c._stick) c.scrollTop=c.scrollHeight; };
/* busca só o que chegou de novo, em vez de recarregar 300 mensagens toda vez */
window.loadMsgs=async function(room){ const cur=S.msgs[room]||[]; const real=cur.filter(m=>!String(m.id).startsWith("tmp"));
  if(!real.length){ const {data}=await sb.from("messages").select("*").eq("room",room).order("created_at",{ascending:false}).limit(150); const rows=(data||[]).reverse(); S.msgs[room]=rows.concat(cur.filter(m=>String(m.id).startsWith("tmp"))); if(rows.length<150&&window.__chatOlderDone) window.__chatOlderDone(room); renderChat(room); return; }
  const last=real[real.length-1]; const since=new Date(new Date(last.created_at).getTime()-60000).toISOString();
  const {data}=await sb.from("messages").select("*").eq("room",room).gte("created_at",since).order("created_at",{ascending:true}).limit(300);
  const ids=new Set(cur.map(m=>m.id)); const add=(data||[]).filter(r=>!ids.has(r.id)); if(add.length){ S.msgs[room]=cur.concat(add); renderChat(room); } };
/* pílula "nova mensagem" quando você está lendo lá em cima */
function pill(room,on){ const c=box(room); if(!c) return; const w=c.closest(".chatwrap"); let p=w&&w.querySelector(".newpill"); if(!p&&on&&w){ p=document.createElement("button"); p.type="button"; p.className="newpill"; p.textContent="↓ mensagem nova"; p.onclick=()=>scrollChat(room); w.append(p); } if(p) p.classList.toggle("on",!!on); }
window.__chatPill=pill;
/* tamanho do chat = espaço visível de verdade (encolhe quando o teclado abre) */
let raf=0; function size(){ raf=0; const room=curRoom(); document.body.classList.toggle("chat-on",!!room); if(!room){ document.body.classList.remove("kb-open"); return; }
  const wrap=$("#v-"+S.view+" .chatwrap"); if(!wrap) return; const vv=window.visualViewport; const vh=vv?vv.height:window.innerHeight; const off=vv?vv.offsetTop:0;
  const kb=vv?(window.innerHeight-vv.height>140):false; document.body.classList.toggle("kb-open",kb);
  const nav=document.querySelector("nav.bottom"); const navH=kb||!nav?0:nav.getBoundingClientRect().height;
  const top=wrap.getBoundingClientRect().top-off; const h=Math.max(240,Math.floor(vh-top-navH-4)); if(Math.abs((parseFloat(wrap.style.height)||0)-h)>1){ const c=box(room); const st=c&&near(c); wrap.style.height=h+"px"; if(st) scrollChat(room); } }
function sizeSoon(){ if(!raf) raf=requestAnimationFrame(size); }
if(window.visualViewport){ visualViewport.addEventListener("resize",sizeSoon); visualViewport.addEventListener("scroll",()=>{ if(curRoom()&&document.body.classList.contains("kb-open")&&window.scrollY) window.scrollTo(0,0); sizeSoon(); }); }
window.addEventListener("resize",sizeSoon); window.addEventListener("orientationchange",()=>setTimeout(sizeSoon,300));
document.addEventListener("focusin",e=>{ if(e.target.matches&&e.target.matches(".composer textarea")){ setTimeout(()=>{ window.scrollTo(0,0); size(); scrollChat(); },60); setTimeout(()=>{ window.scrollTo(0,0); size(); },350); } });
document.addEventListener("focusout",e=>{ if(e.target.matches&&e.target.matches(".composer textarea")) setTimeout(()=>{ window.scrollTo(0,0); size(); },120); });
/* ao trocar de tela */
const _go=window.B.go; const wrapGo=v=>{ _go(v); setTimeout(()=>{ size(); if(curRoom()) scrollChat(); },30); };
window.B.go=wrapGo; try{ go=wrapGo; }catch(e){}
window.addEventListener("hashchange",sizeSoon); setInterval(()=>{ if(curRoom()) size(); else if(document.body.classList.contains("chat-on")) size(); },1000);
/* bandeja do ＋: fecha ao tocar fora */
document.addEventListener("pointerdown",e=>{ if(!curRoom()) return; document.querySelectorAll(".composer .ctray:not(.hidden)").forEach(t=>{ if(!t.closest(".composer").contains(e.target)) t.classList.add("hidden"); }); },true);
/* rolagem: lembra se está no fim; perto do topo carrega as antigas */
ROOMS.forEach(r=>{ const c=box(r); if(!c) return; let t=0; c.addEventListener("scroll",()=>{ c._stick=near(c); if(c._stick) pill(r,false); if(c.scrollTop<120&&!t){ t=setTimeout(()=>{ t=0; if(c.scrollTop<120&&window.__chatMore) window.__chatMore(r); },160); } },{passive:true}); });
setTimeout(()=>{ ROOMS.forEach(r=>{ if(S.msgs[r]&&S.msgs[r].length) renderChat(r); }); size(); if(curRoom()) scrollChat(); },0);
})();
