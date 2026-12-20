/* ======== BELE · cartinhas (correio) ======== */
(function(){
const {S,sb,$,el,toast,go}=window.B;
const ID="sn_cartas", FRASE="Tu y Yo, sempre juntas 🩷";
const uid=()=>Math.random().toString(36).slice(2,9);
const isBea=()=>{ try{ return window.B.roleOf(S.me)==="bea"; }catch(e){ return false; } };
const dkey=t=>{ const d=new Date(t||Date.now()); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); };
async function rd(){ const {data}=await sb.from("games").select("*").eq("id",ID).maybeSingle(); const st=(data&&data.state)||{}; st.items=st.items||[]; st.dv=st.dv||{}; st.seen=st.seen||{}; st.pend=st.pend||{}; S.games[ID]=st; return st; }
async function wr(st){ S.games[ID]=st; const {error}=await sb.from("games").upsert({id:ID,state:st,updated_at:new Date().toISOString()}); if(error) toast("não salvou 😕"); return !error; }
async function url(p){ if(!S.urls[p]) await window.signed([p]); return S.urls[p]||""; }

/* ---------- css ---------- */
const css=document.createElement("style"); css.textContent=`
.ctEnv{position:fixed;right:14px;bottom:86px;z-index:60;background:#fff4f8;border:3px solid var(--hot);border-radius:14px;padding:8px 12px;font:600 12px var(--px,monospace);color:var(--deep);box-shadow:0 6px 18px #ff5fa288;cursor:pointer;animation:ctBob 2s ease-in-out infinite;display:flex;gap:8px;align-items:center}
.ctEnv b{font-size:26px}
@keyframes ctBob{50%{transform:translateY(-6px) rotate(-2deg)}}
.ctOv{position:fixed;inset:0;z-index:200;background:var(--paper,#fff4f8);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;overflow:auto;animation:ctIn .35s ease}
@keyframes ctIn{from{opacity:0;transform:translateY(30px) scale(.96)}}
.ctOv .hd{font:600 13px var(--px,monospace);color:var(--hot);margin-bottom:18px}
.ctOv .x{position:absolute;top:12px;right:14px;background:none;border:0;font-size:26px;color:var(--deep);cursor:pointer}
.pol{position:relative;background:#fff;padding:12px 12px 52px;box-shadow:0 10px 26px #7a2e5555;transform:rotate(-2.5deg);max-width:92vw}
.pol .tape{position:absolute;top:-11px;left:50%;width:64px;height:22px;background:#ffc6dfcc;transform:translateX(-50%) rotate(4deg)}
.pol img,.pol video{display:block;max-width:min(80vw,380px);max-height:56vh;background:#ffe4ef}
.pol img{cursor:zoom-in}
.pol .cap{position:absolute;bottom:14px;left:0;right:0;text-align:center;color:var(--deep);font:italic 600 16px Georgia,serif}
.ctOv .hint{margin-top:22px;font:11px var(--px,monospace);color:var(--deep);opacity:.7}
.ctZ{position:fixed;inset:0;z-index:300;background:#000e;touch-action:none;overflow:hidden}
.ctZ img{position:absolute;left:50%;top:50%;max-width:96vw;max-height:90vh;transform-origin:0 0;user-select:none;-webkit-user-drag:none;touch-action:none}
.ctZ .bar{position:absolute;bottom:18px;left:0;right:0;display:flex;justify-content:center;gap:10px}
.ctZ .bar button,.ctZ .cl{background:#fff4f8;border:2px solid var(--hot);border-radius:10px;font:700 18px var(--px,monospace);color:var(--deep);padding:6px 14px;cursor:pointer}
.ctZ .cl{position:absolute;top:12px;right:12px}
.ctUp{border:2px dashed var(--hot);border-radius:12px;padding:12px;margin:0 0 14px;text-align:center;font:12px var(--px,monospace);color:var(--deep);background:#fff}
.ctUp .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px}
.ctG{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ctG .th{position:relative;aspect-ratio:1;background:#fff;padding:4px 4px 12px;box-shadow:0 3px 8px #7a2e5533;cursor:pointer;transform:rotate(var(--r,0deg))}
.ctG .th img,.ctG .th video{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
.ctG .th i{position:absolute;right:6px;top:6px;font-style:normal;background:#000a;color:#fff;border-radius:6px;padding:0 5px;font-size:11px}
.ctG .th u{position:absolute;left:4px;bottom:-1px;font:9px var(--px,monospace);color:var(--deep);text-decoration:none}
.ctQ{font:11px var(--px,monospace);color:var(--deep);margin:4px 0 10px}
`; document.head.append(css);

/* ---------- zoom viewer (pinch, arrastar, duplo toque, roda) ---------- */
function zoomView(src){
  const z=el("div","ctZ"); const im=new Image(); im.src=src; z.append(im);
  let sc=1,tx=0,ty=0; const pts=new Map(); let d0=0,s0=1,last=null,tap=0;
  const ap=()=>{ im.style.transform=`translate(-50%,-50%) translate(${tx}px,${ty}px) scale(${sc})`; };
  const lim=()=>{ sc=Math.min(8,Math.max(1,sc)); if(sc===1){ tx=0; ty=0; } };
  ap();
  z.addEventListener("pointerdown",e=>{ if(e.target.closest(".bar,.cl")) return; z.setPointerCapture(e.pointerId); pts.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(pts.size===2){ const [a,b]=[...pts.values()]; d0=Math.hypot(a.x-b.x,a.y-b.y); s0=sc; } last={x:e.clientX,y:e.clientY};
    const n=Date.now(); if(pts.size===1&&n-tap<300){ sc=sc>1?1:2.5; lim(); ap(); } tap=n; });
  z.addEventListener("pointermove",e=>{ if(!pts.has(e.pointerId)) return; const p=pts.get(e.pointerId); const px=p.x,py=p.y; p.x=e.clientX; p.y=e.clientY;
    if(pts.size===2){ const [a,b]=[...pts.values()]; sc=s0*Math.hypot(a.x-b.x,a.y-b.y)/d0; lim(); ap(); }
    else if(sc>1){ tx+=e.clientX-px; ty+=e.clientY-py; ap(); } });
  const up=e=>{ pts.delete(e.pointerId); if(pts.size===1){ const p=[...pts.values()][0]; last=p; } };
  z.addEventListener("pointerup",up); z.addEventListener("pointercancel",up);
  z.addEventListener("wheel",e=>{ e.preventDefault(); sc*=e.deltaY<0?1.15:1/1.15; lim(); ap(); },{passive:false});
  const bar=el("div","bar"); const b=(t,f)=>{ const x=el("button",null,t); x.onclick=f; bar.append(x); };
  b("−",()=>{ sc/=1.4; lim(); ap(); }); b("＋",()=>{ sc*=1.4; lim(); ap(); }); b("↺",()=>{ sc=1; lim(); ap(); });
  const cl=el("button","cl","✕"); cl.onclick=()=>z.remove();
  z.append(bar,cl); document.body.append(z);
}

/* ---------- carta (polaroid) ---------- */
async function showLetter(it,onClose){
  const ov=el("div","ctOv"); ov.innerHTML=`<button class="x">✕</button><div class="hd">💌 cartinha pra você</div>`;
  const pol=el("div","pol"); pol.innerHTML=`<div class="tape"></div>`;
  const src=await url(it.path); let m;
  if(it.type==="vid"){ m=document.createElement("video"); m.src=src; m.controls=true; m.playsInline=true; m.setAttribute("playsinline",""); m.preload="metadata"; }
  else { m=new Image(); m.src=src; m.alt="nós"; m.onclick=()=>zoomView(src); }
  pol.append(m); pol.append(el("div","cap",FRASE)); ov.append(pol);
  ov.append(el("div","hint",it.type==="vid"?"toque no ▶ — tela cheia no botão do vídeo":"toque na foto pra ampliar · pinça pra dar zoom"));
  ov.querySelector(".x").onclick=()=>{ ov.remove(); onClose&&onClose(); };
  document.body.append(ov); try{ window.BeleGiro&&window.BeleGiro.nudge(); }catch(e){}
}

/* ---------- entrega ---------- */
let envBtn=null;
async function check(){
  if(!S.me||isBea()||$("#app").classList.contains("hidden")) return;
  let st; try{ st=await rd(); }catch(e){ return; }
  let pid=st.pend[S.me]; let it=pid&&st.items.find(i=>i.id===pid);
  if(!it){
    const mine=st.items.filter(i=>i.by!==S.me); if(!mine.length){ hideEnv(); return; }
    const dv=(st.dv[S.me]||[]); const hoje=dv.filter(t=>dkey(t)===dkey()).length; const ult=dv.length?Math.max(...dv):0;
    if(hoje>=2||Date.now()-ult<2*3600e3){ hideEnv(); return; }
    const seen=new Set((st.seen[S.me]||[]).map(x=>x.id)); let fila=mine.filter(i=>!seen.has(i.id));
    if(!fila.length){ st.seen[S.me]=[]; fila=mine.slice(); } // recomeça ciclo (álbum mantém histórico em 'alb')
    it=fila[Math.floor(Math.random()*fila.length)];
    st.pend[S.me]=it.id; st.dv[S.me]=dv.concat([Date.now()]).slice(-40); await wr(st);
  }
  showEnv(it);
}
function hideEnv(){ if(envBtn){ envBtn.remove(); envBtn=null; } }
function showEnv(it){
  hideEnv(); envBtn=el("div","ctEnv"); envBtn.innerHTML=`<b>💌</b><span>chegou uma<br>cartinha</span>`;
  envBtn.onclick=()=>{ hideEnv(); showLetter(it,()=>open_(it)); open_(it,true); };
  document.body.append(envBtn);
}
async function open_(it,mark){
  if(!mark) return;
  const st=await rd(); delete st.pend[S.me];
  st.seen[S.me]=(st.seen[S.me]||[]).concat([{id:it.id,at:Date.now()}]);
  st.alb=st.alb||{}; st.alb[S.me]=(st.alb[S.me]||[]).filter(x=>x.id!==it.id).concat([{id:it.id,at:Date.now()}]);
  await wr(st);
}

/* ---------- aba / álbum ---------- */
const host=document.getElementById("v-hot")&&document.getElementById("v-hot").parentNode;
if(host){ const s=document.createElement("section"); s.className="view snview"; s.id="v-cartinhas"; s.innerHTML=`<button class="back" data-back>‹ só nós duas</button><div class="snx snv" id="ctBox"></div>`; host.append(s); try{ PARENT.cartinhas="segredo"; }catch(e){} }

async function render(){
  const box=$("#ctBox"); if(!box) return; box.innerHTML=`<div class="sign">CARTINHAS<small>♥ nossas ♥</small></div>`;
  const st=await rd();
  if(isBea()){
    const up=el("div","ctUp"); up.innerHTML=`só você vê isto 🔐<br>suba fotos e vídeos — elas chegam pra lê, 2x por dia no máx.<div class="ctQ" id="ctQ"></div>`;
    const row=el("div","row"); const inp=document.createElement("input"); inp.type="file"; inp.multiple=true; inp.accept="image/*,video/*"; inp.style.display="none";
    const bt=el("button","btn","＋ subir fotos e vídeos"); bt.onclick=()=>inp.click();
    inp.onchange=async()=>{ const fs=[...inp.files]; inp.value=""; if(!fs.length) return; bt.disabled=true; let ok=0;
      for(const f of fs){ toast(`subindo ${ok+1}/${fs.length}… 🔐`);
        try{ let path,type; if(f.type.startsWith("video")){ if(f.size>48*1024*1024){ toast("vídeo grande demais (máx ~48 MB)"); continue; } const ext=(f.name.split(".").pop()||"mp4").toLowerCase(); path=`${S.me}/cartinha/${uid()}.${ext}`; const {error}=await sb.storage.from("fotos").upload(path,f,{contentType:f.type||"video/mp4",upsert:false}); if(error) throw error; type="vid"; }
          else { path=await window.uploadPhoto(f,"cartinha"); type="img"; }
          const cur=await rd(); cur.items.push({id:uid(),path,type,by:S.me,at:Date.now()}); await wr(cur); ok++; }
        catch(e){ toast("falhou 1 arquivo 😕"); } }
      bt.disabled=false; toast(`${ok} cartinha(s) na fila 💌`); render(); };
    row.append(bt,inp); up.append(row); box.append(up);
    const mine=st.items.filter(i=>i.by===S.me); const ent=new Set(Object.keys(st.alb||{}).filter(k=>k!==S.me).flatMap(k=>(st.alb[k]||[]).map(x=>x.id)));
    up.querySelector("#ctQ").textContent=`${mine.length} no total · ${mine.filter(i=>ent.has(i.id)).length} já entregues · ${mine.filter(i=>!ent.has(i.id)).length} na fila`;
  }
  // álbum: o que ela já abriu
  const recs=Object.keys(st.alb||{}).filter(k=>k!==undefined&&(isBea()?k!==S.me:k===S.me));
  const lista=recs.flatMap(k=>st.alb[k]||[]).sort((a,b)=>b.at-a.at);
  const its=lista.map(x=>({x,it:st.items.find(i=>i.id===x.id)})).filter(o=>o.it);
  if(!its.length){ box.append(el("div","ctQ","o álbum começa quando a primeira cartinha for aberta 💌")); return; }
  await window.signed(its.map(o=>o.it.path));
  const g=el("div","ctG"); its.forEach((o,i)=>{ const t=el("div","th"); t.style.setProperty("--r",((i%5)-2)*1.2+"deg");
    const m=o.it.type==="vid"?Object.assign(document.createElement("video"),{src:S.urls[o.it.path]+"#t=0.1",preload:"metadata",muted:true,playsInline:true}):Object.assign(new Image(),{src:S.urls[o.it.path],loading:"lazy"});
    t.append(m); if(o.it.type==="vid") t.append(el("i",null,"▶")); t.append(el("u",null,new Date(o.x.at).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})));
    t.onclick=()=>showLetter(o.it); g.append(t); });
  box.append(g);
}
window.BeleCartas={open:()=>{ go("cartinhas"); render(); },check};

/* ---------- gatilhos ---------- */
const bt=setInterval(()=>{ if(S.me&&!$("#app").classList.contains("hidden")){ clearInterval(bt); setTimeout(check,3500); } },700);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) setTimeout(check,800); });
if(window.BeleGames){ const o=window.BeleGames.onRemote; window.BeleGames.onRemote=id=>{ o&&o(id); if(id===ID&&S.view==="cartinhas") render(); }; }
})();
