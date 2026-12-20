/* ======== BELE · chat 2: foto, vídeo, áudio, cutucadas, reação, som e vibração ======== */
(function(){
const {S,sb,$,el,nameOf}=window.B;
const ROOMS=["papo","hot"];
const enc=o=>"§"+JSON.stringify(o);
const dec=b=>{ if(typeof b!=="string"||b[0]!=="§") return null; try{ return JSON.parse(b.slice(1)); }catch(e){ return null; } };
const BUZZ={cutuca:["👉","te cutucou",[60,60,60]],saudade:["🥺","tá com saudade",[200,100,200]],beijo:["😘","te mandou um beijo",[40,40,40,40,120]],abraco:["🫂","te mandou um abraço apertado",[400]],vem:["🔥","quer você agora",[80,50,80,50,300]],pensando:["💭","tá pensando em você",[120,80,120]],toque:["💦","gozou pra você",[80,60,80,60,300]],merece:["📸","mandou uma foto: tá merecendo?",[80,60,80]]};
const pref=()=>{ try{ return localStorage.getItem("bele_ping")!=="off"; }catch(e){ return true; } };
const setPref=v=>{ try{ localStorage.setItem("bele_ping",v?"on":"off"); }catch(e){} };
function label(o){ if(!o) return ""; if(window.BeleChatX){ const lx=BeleChatX.label(o); if(lx) return lx; } if(o.t==="gift") return "🎁 presente"; if(o.t==="txt") return o.x||""; if(o.t==="stk") return o.e+" sticker"; if(o.t==="inv") return "💌 "+(o.l||"convite"); if(o.t==="img") return o.vm?"📷 foto "+(o.vm==="once"?"única":"que repete"):"📷 foto"; if(o.t==="vid") return "🎬 vídeo"; if(o.t==="aud") return "🎤 áudio"; if(o.t==="buzz"){ const b=BUZZ[o.k]; return b?`${b[0]} ${b[1]}`:"📳"; } if(o.t==="react") return `reagiu ${o.e}`; if(o.t==="act") return `${o.e||"✦"} ${o.x||""}`.trim(); return ""; }
/* toasts que vêm do núcleo mostram "§{...}": deixa bonitinho */
const _toast=window.toast; window.toast=m=>{ if(typeof m==="string"&&m.includes("§{")){ const i=m.indexOf("§{"); const o=dec(m.slice(i)); m=m.slice(0,i)+(o?label(o):"mensagem nova"); } return _toast(m); };
window.B.toast=window.toast;

/* ---------- som e vibração ---------- */
let AC=null; function ac(){ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); return AC; }
document.addEventListener("pointerdown",()=>{ try{ ac(); }catch(e){} },{once:true});
function ding(kind){ if(!pref()) return; try{ const a=ac(), t=a.currentTime; const notes=kind==="buzz"?[523,659,784,1047]:[880,1320]; notes.forEach((f,i)=>{ const o=a.createOscillator(), g=a.createGain(); o.type="sine"; o.frequency.value=f; const s=t+i*.09; g.gain.setValueAtTime(.0001,s); g.gain.exponentialRampToValueAtTime(.18,s+.015); g.gain.exponentialRampToValueAtTime(.0001,s+.35); o.connect(g).connect(a.destination); o.start(s); o.stop(s+.4); }); }catch(e){} }
function vib(p){ if(!pref()) return; try{ if(navigator.vibrate) navigator.vibrate(p); else { const h=$("#hap"); if(h) h.click(); } }catch(e){} }
function shake(){ document.body.classList.remove("shake"); void document.body.offsetWidth; document.body.classList.add("shake"); setTimeout(()=>document.body.classList.remove("shake"),700); }
function bigEmoji(e){ const b=el("div","buzzpop",e); document.body.append(b); setTimeout(()=>b.remove(),1600); }

/* ---------- render ---------- */
const urlCache={};
const uq={paths:new Set(),t:0,waiters:[]};
function flushU(){ const ps=[...uq.paths]; uq.paths.clear(); uq.t=0; const ws=uq.waiters; uq.waiters=[]; signed(ps).catch(()=>{}).then(()=>ws.forEach(w=>w())); }
async function urlOf(p){ if(!p) return ""; if(S.urls[p]) return S.urls[p]; if(urlCache[p]) return urlCache[p]; urlCache[p]=new Promise(res=>{ uq.paths.add(p); uq.waiters.push(()=>res(S.urls[p]||"")); if(!uq.t) uq.t=setTimeout(flushU,40); }); return urlCache[p]; }
function fmt(s){ s=Math.max(0,Math.round(s||0)); return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); }
function audioEl(o){ const w=el("div","aud"); const b=el("button","aplay","▶"); const bar=el("div","abar"); const f=el("i"); bar.append(f); const tm=el("span","atime",fmt(o.d)); w.append(b,bar,tm);
  const a=new Audio(); a.preload="none"; let ready=false;
  b.onclick=async e=>{ e.stopPropagation(); if(!ready){ a.src=await urlOf(o.p); ready=true; } if(a.paused){ document.querySelectorAll("audio.__bele").forEach(x=>x!==a&&x.pause()); a.play().catch(()=>{}); } else a.pause(); };
  a.className="__bele"; a.onplay=()=>b.textContent="❚❚"; a.onpause=a.onended=()=>{ b.textContent="▶"; }; a.onended=()=>{ b.textContent="▶"; f.style.width="0%"; tm.textContent=fmt(o.d); };
  a.ontimeupdate=()=>{ const d=isFinite(a.duration)?a.duration:o.d||1; f.style.width=Math.min(100,a.currentTime/d*100)+"%"; tm.textContent=fmt(a.currentTime); };
  bar.onclick=e=>{ e.stopPropagation(); if(!ready) return; const r=bar.getBoundingClientRect(); const d=isFinite(a.duration)?a.duration:o.d; a.currentTime=(e.clientX-r.left)/r.width*d; };
  w.append(a); return w; }
function mediaEl(o){ if(o.t==="img"){ const i=el("img","cimg ld"); i.alt="foto"; i.loading="lazy"; i.decoding="async"; i.onload=()=>{ i.classList.remove("ld"); window.__chatKeep&&window.__chatKeep(i); }; urlOf(o.p).then(u=>{ i.src=u||""; i.onclick=e=>{ e.stopPropagation(); openLight(u,o.c||""); }; }); return i; }
  if(o.t==="vid"){ const b=el("button","cimg vidph"); b.type="button"; b.innerHTML='<span class="vplay">▶</span><small>vídeo · toca pra ver</small>'; b.onclick=async e=>{ e.stopPropagation(); const v=el("video","cimg"); v.controls=true; v.playsInline=true; v.setAttribute("playsinline",""); v.preload="auto"; const u=await urlOf(o.p); v.src=u||""; b.replaceWith(v); v.play().catch(()=>{}); }; return b; }
  if(o.t==="aud") return audioEl(o); return null; }
const _render=window.renderChat;
const cache={papo:new Map(),hot:new Map()};
const MAXSHOW=250;
function buildBubble(room,m,rx,vt){ const o=dec(m.body), me=m.user_id===S.me;
  if(o&&window.BeleChatX){ const xn=BeleChatX.bubble(o,m,me,room,vt,send); if(xn) return xn; }
  if(o&&o.t==="inv"){ const d=el("div","invline"); d.append(el("span",null,`💌 ${me?"você convidou":nameOf(m.user_id)+" te convidou"}: ${o.l||""}`)); if(!me){ const b=el("button","btn sm hot","aceitar"); b.onclick=()=>go(o.g||"segredo"); d.append(b); } return d; }
  if(o&&o.t==="buzz"){ const bz=BUZZ[o.k]||["📳","cutucou",[100]]; return el("div","buzzline",`${bz[0]} ${me?"você mandou: "+({cutuca:"cutucada",saudade:"saudade",beijo:"beijo",abraco:"abraço",vem:"vem cá",pensando:"pensando em você",toque:"gozei pra você",merece:"mandei uma foto: tá merecendo?"})[o.k]:nameOf(m.user_id)+" "+bz[1]} · ${hhmm(m.created_at)}`); }
  if(o&&o.t==="act"){ const d=el("div","actline"+(me?" me":"")); d.setAttribute("role","status"); d.append(el("span","ae",o.e||"✦")); d.append(el("span","at",`${me?"você":nameOf(m.user_id)} ${o.x||""}`)); d.append(el("small",null,hhmm(m.created_at))); return d; }
  if(o&&o.t==="gift"){ const g=el("button","giftb"+(me?" me":"")); g.innerHTML=`<span class="gbx">🎁</span><small>${me?"você mandou um presente":"toca pra abrir"}</small>`; g.onclick=()=>{ g.classList.add("open"); g.innerHTML=`<span class="gin">${o.e}</span><b>${esc2(o.l)}</b>${o.m?`<small>${esc2(o.m)}</small>`:""}`; try{ navigator.vibrate&&navigator.vibrate(30); }catch(e){} }; return g; }
  if(o&&o.t==="stk"){ const b=el("div","stkb"+(me?" me":""),o.e); b.append(el("small",null,hhmm(m.created_at))); return b; }
  const b=el("div","bubble"+(me?" me":"")+(o&&o.t!=="txt"?" media":"")); b.dataset.mid=m.id;
  if(o&&o.t==="txt"){ if(o.re){ const q=el("div","rq"); q.append(el("b",null,o.re.u===S.me?"você":nameOf(o.re.u))); q.append(el("span",null,o.re.s)); b.append(q); } b.append(document.createTextNode(o.x)); }
  else if(o){ const md=mediaEl(o); if(md) b.append(md); if(o.c) b.append(el("div","ccap",o.c)); } else b.append(document.createTextNode(m.body));
  b.append(el("small",null,hhmm(m.created_at)));
  if(rx&&Object.keys(rx).length) b.append(el("span","react",Object.values(rx).join("")));
  let lt=0; b.addEventListener("click",e=>{ if(e.target.closest("button,video,.abar")) return; const n=Date.now(); if(n-lt<320){ react(room,m,rx&&rx[S.me]); lt=0; } else lt=n; });
  let pt; b.addEventListener("pointerdown",()=>{ pt=setTimeout(()=>menu(room,m,me),550); }); ["pointerup","pointerleave","pointercancel","pointermove"].forEach(ev=>b.addEventListener(ev,()=>clearTimeout(pt)));
  b.oncontextmenu=e=>{ e.preventDefault(); };
  return b; }
const VIEWN={papo:40,hot:40}; const older={papo:false,hot:false}; const fixed=new Map();
function fixedNode(key,make){ let n=fixed.get(key); if(!n){ n=make(); fixed.set(key,n); } return n; }
function boxOf(room){ return $("#chat-"+room); }
function nearBottom(c){ return c.scrollHeight-c.scrollTop-c.clientHeight<140; }
window.renderChat=function(room){ const c=boxOf(room); if(!c||!ROOMS.includes(room)) return _render&&_render(room);
  const all=S.msgs[room]||[]; const reacts={}; const votes={}; const list=[];
  all.forEach(m=>{ const o=dec(m.body); if(o&&o.t==="react"){ (reacts[o.id]=reacts[o.id]||{})[m.user_id]=o.e||"❤️"; if(o.e==="") delete reacts[o.id][m.user_id]; return; } if(o&&o.t==="vote"){ (votes[o.id]=votes[o.id]||{})[m.user_id]=o.i; return; } if(o&&o.t==="seen"){ const v=votes[o.id]=votes[o.id]||{}; v._s=v._s||{}; v._s[m.user_id]=(v._s[m.user_id]||0)+1; return; } list.push(m); });
  const atBottom=c.childElementCount===0||nearBottom(c);
  if(!list.length){ c.replaceChildren(el("p","empty",room==="hot"?"Ninguém começou ainda… 👀":"Manda o primeiro oi ♥")); return; }
  const n=Math.min(list.length,VIEWN[room]); const show=list.slice(-n); const C=cache[room]; const keep=new Set(); const nodes=[];
  if(list.length>n||!older[room]) nodes.push(fixedNode(room+":more",()=>{ const b=el("button","chatmore","carregar mensagens antigas"); b.type="button"; b.onclick=()=>moreOf(room); return b; }));
  let lastDay="";
  show.forEach(m=>{ const dl=dayLabel(m.created_at); if(dl!==lastDay){ nodes.push(fixedNode(room+":d:"+dl,()=>el("div","dayline","— "+dl+" —"))); lastDay=dl; }
    const rx=reacts[m.id]; const vt=votes[m.id]; const sig=m.body+"|"+(rx?JSON.stringify(rx):"")+"|"+(vt?JSON.stringify(vt):""); let hit=C.get(m.id);
    if(!hit||hit.sig!==sig){ hit={sig,el:buildBubble(room,m,rx,vt)}; C.set(m.id,hit); }
    keep.add(m.id); nodes.push(hit.el); });
  for(const k of C.keys()) if(!keep.has(k)) C.delete(k);
  const cur=c.children; let same=cur.length<=nodes.length; for(let i=0;same&&i<cur.length;i++) if(cur[i]!==nodes[i]) same=false;
  const prevH=c.scrollHeight, prevTop=c.scrollTop;
  if(same){ for(let i=cur.length;i<nodes.length;i++) c.append(nodes[i]); } else c.replaceChildren(...nodes);
  const last=show[show.length-1]; const mine=last&&last.user_id===S.me;
  if(c._keepTop){ c.scrollTop=c.scrollHeight-(prevH-prevTop); c._keepTop=false; }
  else if(atBottom||mine) scrollChat(room);
  else if(last&&c._lastId&&c._lastId!==last.id&&!mine) window.__chatPill&&window.__chatPill(room,true);
  c._lastId=last&&last.id; };
async function moreOf(room){ const c=boxOf(room); if(!c||c._loading) return; const list=(S.msgs[room]||[]); const real=list.filter(m=>{ const o=dec(m.body); return !(o&&o.t==="react"); });
  if(real.length>VIEWN[room]){ VIEWN[room]+=40; c._keepTop=true; renderChat(room); return; }
  if(older[room]) return; c._loading=true; const b=fixed.get(room+":more"); if(b) b.textContent="carregando…";
  const first=list.find(m=>!String(m.id).startsWith("tmp")); let q=sb.from("messages").select("*").eq("room",room).order("created_at",{ascending:false}).limit(150); if(first) q=q.lt("created_at",first.created_at);
  const {data}=await q; c._loading=false; if(b) b.textContent="carregar mensagens antigas"; const rows=(data||[]).reverse(); if(rows.length<150) older[room]=true;
  if(rows.length){ const ids=new Set(list.map(m=>m.id)); S.msgs[room]=rows.filter(r=>!ids.has(r.id)).concat(list); VIEWN[room]+=40; c._keepTop=true; }
  else if(b) b.remove(); renderChat(room); }
window.__chatMore=moreOf;window.__chatOlderDone=r=>{ older[r]=true; };
async function react(room,m,cur){ const e=cur?"":"❤️"; const body=enc({t:"react",id:m.id,e}); const {data}=await sb.from("messages").insert({room,body}).select().single(); if(data&&!S.msgs[room].find(x=>x.id===data.id)) S.msgs[room].push(data); if(e){ const p=el("div","buzzpop sm","❤️"); document.body.append(p); setTimeout(()=>p.remove(),900); } renderChat(room); }
function menu(room,m,me){ const sh=$("#shMsg"); const body=$("#msgBody"); body.innerHTML="";
  ["❤️","😂","🥺","🔥","😳","👀"].forEach(e=>{ const b=el("button","remo",e); b.onclick=async()=>{ closeSheets(); const {data}=await sb.from("messages").insert({room,body:enc({t:"react",id:m.id,e})}).select().single(); if(data&&!S.msgs[room].find(x=>x.id===data.id)) S.msgs[room].push(data); renderChat(room); }; body.append(b); });
  const row=el("div","actions"); row.style.marginTop="14px"; const o=dec(m.body);
  const rp=el("button","btn","↩ responder"); rp.onclick=()=>{ closeSheets(); const txt=o?(o.t==="txt"?o.x:label(o)):m.body; replyTo[room]={id:m.id,s:(txt||"").slice(0,80),u:m.user_id}; replyUI(room); const ta=$("#in-"+room); ta&&ta.focus(); }; row.append(rp);
  const fv=el("button","btn","♡"); fv.onclick=async()=>{ closeSheets(); const txt=o?(o.t==="txt"?o.x:label(o)):m.body; const {data}=await sb.from("games").select("*").eq("id","sn_favs").maybeSingle(); const st=(data&&data.state)||{list:[]}; st.list=st.list||[]; st.list.unshift({id:Math.random().toString(36).slice(2),k:"mensagens",t:txt,by:S.me,at:Date.now()}); await sb.from("games").upsert({id:"sn_favs",state:st,updated_at:new Date().toISOString()}); toast("♡ mensagem favoritada"); }; row.append(fv);
  if(!o){ const cp=el("button","btn","Copiar"); cp.onclick=()=>{ try{ navigator.clipboard.writeText(m.body); toast("Copiado"); }catch(e){} closeSheets(); }; row.append(cp); }
  if(me){ const d=el("button","btn","Apagar"); d.onclick=async()=>{ closeSheets(); await sb.from("messages").delete().eq("id",m.id); if(o&&o.p) sb.storage.from("fotos").remove([o.p]); S.msgs[room]=S.msgs[room].filter(x=>x.id!==m.id); renderChat(room); }; row.append(d); }
  body.append(row); sh.classList.add("on"); }

const replyTo={papo:null,hot:null};
window.__bReply=room=>{ const r=replyTo[room]; if(!r) return null; replyTo[room]=null; replyUI(room); return r; };
function replyUI(room){ let b=$("#reply-"+room); const comp=$("#in-"+room)?.closest(".composer"); if(!comp) return; if(!b){ b=el("div","replybar"); b.id="reply-"+room; comp.prepend(b); } const r=replyTo[room]; if(!r){ b.classList.add("hidden"); return; } b.classList.remove("hidden"); b.innerHTML=""; b.append(el("span",null,`↩ ${r.u===S.me?"você":nameOf(r.u)}: ${r.s}`)); const x=el("button","x","×"); x.onclick=()=>{ replyTo[room]=null; replyUI(room); }; b.append(x); }
const esc2=t=>(t||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const GIFTS=[["🌹","uma rosa"],["🍫","chocolate"],["🍷","uma taça de vinho"],["🕯️","uma vela acesa"],["💋","um beijo marcado"],["🧸","um ursinho"],["💐","um buquê"],["🎟️","um vale-tudo (combinado)"]];
const STK=["😘","🥺","🔥","💋","🫦","😈","🙈","💗","🫠","😳","🤭","💦","🍑","🌹","🎀","🖤","✨","🫶"];
/* ---------- envio ---------- */
async function send(room,o){ const body=enc(o); const tmp={id:"tmp"+Date.now(),user_id:S.me,room,body,created_at:new Date().toISOString()}; S.msgs[room].push(tmp); renderChat(room);
  const {data,error}=await sb.from("messages").insert({room,body}).select().single(); S.msgs[room]=S.msgs[room].filter(x=>x.id!==tmp.id); if(error){ toast("Não foi 😕"); renderChat(room); return; } if(!S.msgs[room].find(x=>x.id===data.id)) S.msgs[room].push(data); renderChat(room); }
const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
async function upBlob(blob,ext,type){ const path=`${S.me}/chat/${rid()}.${ext}`; const {error}=await sb.storage.from("fotos").upload(path,blob,{contentType:type,upsert:false}); if(error) throw error; return path; }
async function sendFile(room,f){ const vm=window.BeleChatX&&BeleChatX.takeMode?BeleChatX.takeMode():""; try{
    if(f.type.startsWith("image/")){ toast("Mandando foto…"); const p=await uploadPhoto(f,"chat"); await send(room,Object.assign({t:"img",p},vm?{vm}:{})); return true; }
    else if(f.type.startsWith("video/")){ if(f.size>48*1024*1024){ toast("Vídeo muito grande (máx ~48MB)"); return; } toast("Mandando vídeo…"); const ext=(f.name.split(".").pop()||"mp4").toLowerCase().slice(0,4); const p=await upBlob(f,ext,f.type); await send(room,Object.assign({t:"vid",p},vm?{vm}:{})); return true; }
    else toast("Só foto ou vídeo por aqui"); return false; }catch(e){ toast("Não consegui mandar 😕"); return false; } }
if(window.BeleChatX) window.BeleChatX.sendFile=sendFile;
/* gravação de áudio */
let rec=null;
function mime(){ const c=["audio/mp4","audio/aac","audio/webm;codecs=opus","audio/webm"]; for(const m of c) try{ if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m)) return m; }catch(e){} return ""; }
async function startRec(room){ if(rec) return; if(!navigator.mediaDevices||!window.MediaRecorder){ toast("Esse navegador não grava áudio 😕"); return; }
  let stream; try{ stream=await navigator.mediaDevices.getUserMedia({audio:true}); }catch(e){ toast("Precisa deixar usar o microfone"); return; }
  const m=mime(); const mr=new MediaRecorder(stream,m?{mimeType:m}:undefined); const chunks=[]; mr.ondataavailable=e=>{ if(e.data.size) chunks.push(e.data); };
  rec={room,mr,stream,chunks,t0:Date.now(),cancel:false}; mr.onstop=async()=>{ stream.getTracks().forEach(t=>t.stop()); const r=rec; rec=null; recUI(room); if(r.cancel) return; const d=(Date.now()-r.t0)/1000; if(d<.8){ toast("Áudio muito curtinho"); return; }
    const type=(mr.mimeType||m||"audio/mp4").split(";")[0]; const ext=type.includes("webm")?"webm":type.includes("aac")?"aac":"m4a"; const blob=new Blob(r.chunks,{type});
    try{ const p=await upBlob(blob,ext,type); const vm=window.BeleChatX&&BeleChatX.takeMode?BeleChatX.takeMode():""; await send(room,Object.assign({t:"aud",p,d:Math.round(d)},vm?{vm}:{})); }catch(e){ toast("Não consegui mandar o áudio 😕"); } };
  mr.start(250); recUI(room); vib(30); }
function stopRec(cancel){ if(!rec) return; rec.cancel=!!cancel; try{ rec.mr.stop(); }catch(e){} }
let recT=null;
function recUI(room){ const bar=$("#recbar-"+room); if(!bar) return; clearInterval(recT); if(!rec||rec.room!==room){ bar.classList.add("hidden"); return; } bar.classList.remove("hidden"); const t=bar.querySelector(".rtime"); const tick=()=>{ if(rec) t.textContent=fmt((Date.now()-rec.t0)/1000); }; tick(); recT=setInterval(tick,250); }

/* ---------- interface do compositor ---------- */
function setup(room){ const comp=$("#in-"+room)?.closest(".composer"); if(!comp||comp.dataset.c2) return; comp.dataset.c2="1";
  const plus=el("button","btn cplus","＋"); plus.setAttribute("aria-label","Mais"); comp.prepend(plus);
  const mic=el("button","btn "+(room==="hot"?"hot":"primary")+" cmic","🎤"); mic.setAttribute("aria-label","Gravar áudio");
  const sendB=comp.querySelector("[data-send]"); comp.append(mic);
  const ta=$("#in-"+room); const sync=()=>{ const has=ta.value.trim().length>0; sendB.style.display=has?"":"none"; mic.style.display=has?"none":""; }; ta.addEventListener("input",sync); sendB.addEventListener("click",()=>setTimeout(sync,0)); sync();
  ta.addEventListener("input",()=>{ ta.style.height="46px"; ta.style.height=Math.min(130,ta.scrollHeight)+"px"; typing(room); });
  const tray=el("div","ctray hidden"); tray.id="tray-"+room;
  const fi=el("input"); fi.type="file"; fi.accept="image/*,video/*"; fi.multiple=true; fi.style.display="none"; fi.onchange=async e=>{ const fs=[...e.target.files]; fi.value=""; tray.classList.add("hidden"); for(const f of fs) await sendFile(room,f); };
  const cam=el("input"); cam.type="file"; cam.accept="image/*"; cam.capture="environment"; cam.style.display="none"; cam.onchange=async e=>{ const f=e.target.files[0]; cam.value=""; tray.classList.add("hidden"); if(f) await sendFile(room,f); };
  const r1=el("div","trow"); const b1=el("button","tbig"); b1.innerHTML="<span>🖼️</span>galeria"; b1.onclick=()=>fi.click(); const b2=el("button","tbig"); b2.innerHTML="<span>📷</span>câmera"; b2.onclick=()=>cam.click(); r1.append(b1,b2,fi,cam); tray.append(r1);
  tray.append(el("div","label","presentes 🎁")); const gr=el("div","trow wrap stkrow"); GIFTS.forEach(([e,l])=>{ const b=el("button","stkbtn",e); b.title=l; b.onclick=()=>{ tray.classList.add("hidden"); const m=prompt(`${e} ${l} — quer escrever um bilhetinho junto? (opcional)`)||""; send(room,{t:"gift",e,l,m:m.slice(0,140)}); }; gr.append(b); }); tray.append(gr);
  tray.append(el("div","label","stickers")); const sr=el("div","trow wrap stkrow"); STK.forEach(e=>{ const b=el("button","stkbtn",e); b.onclick=()=>{ tray.classList.add("hidden"); send(room,{t:"stk",e}); }; sr.append(b); }); tray.append(sr);
  tray.append(el("div","label","cutucadas 📳")); const r2=el("div","trow wrap");
  Object.entries(BUZZ).forEach(([k,[e,txt]])=>{ if((k==="vem"||k==="toque")&&room!=="hot") return; const b=el("button","tbuzz"); b.innerHTML=`<span>${e}</span>${({cutuca:"cutucar",saudade:"saudade",beijo:"beijo",abraco:"abraço",vem:"vem cá",pensando:"pensando em você",toque:"gozei pra você"})[k]}`; b.onclick=()=>{ tray.classList.add("hidden"); send(room,{t:"buzz",k}); bigEmoji(e); vib(40); }; r2.append(b); }); tray.append(r2);
  const r3=el("label","tpref"); const ck=el("input"); ck.type="checkbox"; ck.checked=pref(); ck.onchange=()=>{ setPref(ck.checked); toast(ck.checked?"Som e vibração ligados 🔔":"Som e vibração desligados 🔕"); if(ck.checked) ding(); }; r3.append(ck,document.createTextNode(" som e vibração quando chegar mensagem")); tray.append(r3);
  if(window.BeleChatX) BeleChatX.tray(tray,room,send,()=>tray.classList.add("hidden"));
  comp.prepend(tray); plus.onclick=()=>tray.classList.toggle("hidden");
  const rb=el("div","recbar hidden"); rb.id="recbar-"+room; rb.innerHTML=`<span class="rdot"></span><span class="rtime">0:00</span><span class="rhint">gravando…</span>`; const cx=el("button","btn sm","✕ cancelar"); cx.onclick=()=>stopRec(true); const ok=el("button","btn sm "+(room==="hot"?"hot":"primary"),"enviar ➤"); ok.onclick=()=>stopRec(false); rb.append(cx,ok); comp.prepend(rb);
  mic.onclick=()=>{ if(rec) stopRec(false); else startRec(room); };
  const ty=el("div","typing hidden"); ty.id="typing-"+room; comp.prepend(ty); }

/* ---------- digitando… (sem guardar nada) ---------- */
let tch=null, lastTy=0; const tyT={};
function typingChan(){ if(tch!==null) return tch; try{ tch=sb.channel("bele-typing",{config:{broadcast:{self:false}}}); tch.on("broadcast",{event:"t"},({payload})=>showTyping(payload)); tch.subscribe(); }catch(e){ tch=false; } return tch; }
function typing(room){ if(window.BeleRT){ window.BeleRT.typing(room); return; } const n=Date.now(); if(n-lastTy<2500) return; lastTy=n; const c=typingChan(); try{ c&&c.send({type:"broadcast",event:"t",payload:{u:S.me,room}}); }catch(e){} }
window.__beleShowTyping=p=>showTyping(p);
function showTyping(p){ if(!p||p.u===S.me) return; const t=$("#typing-"+p.room); if(!t) return; t.textContent=`${nameOf(p.u)} tá digitando…`; t.classList.remove("hidden"); clearTimeout(tyT[p.room]); tyT[p.room]=setTimeout(()=>t.classList.add("hidden"),3500); }

/* ---------- chegou mensagem dela ---------- */
const seen=new Set(), primed={};
const lastLen={}; function scan(){ ROOMS.forEach(r=>{ const arr=S.msgs[r]; if(!arr) return; if(!primed[r]){ arr.forEach(m=>seen.add(m.id)); primed[r]=true; lastLen[r]=arr.length; return; } const tail=arr.slice(-8); tail.forEach(onNew); }); }
function onNew(m){ if(!m||seen.has(m.id)) return; seen.add(m.id); if(m.user_id===S.me||String(m.id).startsWith("tmp")) return; if(Date.now()-new Date(m.created_at).getTime()>60000) return;
  const o=dec(m.body); const t=$("#typing-"+m.room); if(t) t.classList.add("hidden");
  if(o&&o.t==="buzz"){ const b=BUZZ[o.k]||["📳","cutucou",[150]]; vib(b[2]); ding("buzz"); shake(); bigEmoji(b[0]); toast(`${nameOf(m.user_id)} ${b[1]} ${b[0]}`); return; }
  if(o&&o.t==="react"){ if(o.e) vib(30); return; }
  if(o&&o.t==="act"){ vib(25); ding(); return; }
  if(o&&(o.t==="vote"||o.t==="seen")){ return; }
  if(o&&o.t==="inv"){ vib([60,40,60]); ding("buzz"); toast(`💌 ${nameOf(m.user_id)}: ${o.l||"convite"}`); return; }
  vib([70,40,70]); ding(); }
setInterval(()=>{ scan(); ROOMS.forEach(setup); },900);
ROOMS.forEach(setup);
})();

/* ---------- avisos de atividade no chat (diário / lojinha) ----------
   mensagem do tipo {t:"act"} gravada em "papo": aparece como linha de sistema, sem conteúdo privado,
   chave "id" evita duplicar; fica salva no banco, então a outra pessoa vê ao abrir de novo. */
(function(){ const {S,sb,$}=window.B; const pend=new Set();
  const enc=o=>"§"+JSON.stringify(o); const dec=b=>{ if(typeof b!=="string"||b[0]!=="§") return null; try{ return JSON.parse(b.slice(1)); }catch(e){ return null; } };
  const has=key=>(S.msgs.papo||[]).some(m=>{ const o=dec(m.body); return o&&o.t==="act"&&o.id===key; });
  window.BeleAct={ async log(kind,text,key){ try{
      if(!S.me||!key||pend.has(key)||has(key)) return false; pend.add(key); setTimeout(()=>pend.delete(key),8000);
      const o={t:"act",k:kind,e:kind==="loja"?"🛍️":"📓",x:text,id:key};
      const {data,error}=await sb.from("messages").insert({room:"papo",body:enc(o)}).select().single();
      if(error||!data){ console.warn("[BeleAct]",error&&error.message); return false; }
      S.msgs.papo=S.msgs.papo||[]; if(!S.msgs.papo.find(x=>x.id===data.id)) S.msgs.papo.push(data);
      if(typeof window.renderChat==="function") window.renderChat("papo"); return true; }catch(e){ console.warn("[BeleAct]",e); return false; } } };
})();
/* envio otimista: a mensagem aparece na hora, sem esperar o servidor */
(function(){ const {S,sb,$,toast}=window.B;
  window.sendMsg=async function(room){ const t=$("#in-"+room); if(!t) return; const body=t.value.trim(); if(!body) return; t.value=""; t.style.height="46px"; t.dispatchEvent(new Event("input"));
    const rp=window.__bReply&&window.__bReply(room); const body2=rp?"§"+JSON.stringify({t:"txt",x:body,re:rp}):body; const body_=body2;
    const tmp={id:"tmp"+Date.now()+Math.random(),user_id:S.me,room,body:body_,created_at:new Date().toISOString(),_tmp:true}; S.msgs[room]=S.msgs[room]||[]; S.msgs[room].push(tmp); renderChat(room);
    const {data,error}=await sb.from("messages").insert({room,body:body_}).select().single();
    S.msgs[room]=S.msgs[room].filter(x=>x.id!==tmp.id);
    if(error){ t.value=body; toast("Não foi 😕 tenta de novo"); renderChat(room); return; }
    if(!S.msgs[room].find(x=>x.id===data.id)) S.msgs[room].push(data); renderChat(room); };
})();
