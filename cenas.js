/* ======== BELE · aba "nós duas" (cenas animadas em pixel art) ======== */
(function(){
"use strict";
const B=window.B; if(!B||!window.BeleCenas) return;
const {S,sb,$,el,nameOf}=B; const BC=window.BeleCenas, C=BC.Core;
const FPS=12;
const ST={scene:null,mood:"fofa",swap:false,pick:{},rigs:null,rafId:0,t0:0,cache:{},state:null,built:false,lastCap:-1,cap:{text:"",shown:0,at:0},paused:false};
const rm=()=>{ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };

function css(){ if($("#cenasCss")) return; const s=document.createElement("style"); s.id="cenasCss";
 s.textContent=`#v-cenas .cn-stage{position:relative;border:3px solid var(--pink2);box-shadow:4px 4px 0 var(--deep);background:#000;line-height:0}
#v-cenas canvas{display:block;width:100%;image-rendering:pixelated;image-rendering:crisp-edges}
#v-cenas .cn-cap{min-height:68px;margin:10px 0;padding:10px 12px;background:var(--panel);border:3px solid var(--line);box-shadow:3px 3px 0 var(--deep);font-size:15px;line-height:1.35}
#v-cenas .cn-cap small{display:block;color:var(--dim);font-size:11px;margin-bottom:3px;letter-spacing:.06em;text-transform:uppercase}
#v-cenas .cn-bar{height:5px;background:var(--panel2);margin-top:8px}#v-cenas .cn-bar i{display:block;height:100%;width:0;background:var(--pink)}
#v-cenas .cn-row{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
#v-cenas .cn-chip{padding:7px 11px;border:3px solid var(--line);background:var(--panel);font-size:14px;box-shadow:2px 2px 0 var(--deep)}
#v-cenas .cn-chip.on{border-color:var(--pink2);background:var(--pink);color:var(--black)}
#v-cenas .cn-sec{font-size:12px;color:var(--dim);text-transform:uppercase;letter-spacing:.08em;margin:14px 0 2px}
#v-cenas .cn-looks{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#v-cenas .cn-looks label{min-width:0;display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--dim)}
#v-cenas .cn-looks select{width:100%;min-width:0;box-sizing:border-box;font-size:16px;padding:8px;background:var(--panel);color:var(--text,inherit);border:3px solid var(--line)}
#v-cenas .cn-scenes{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}
#v-cenas .cn-sc{flex:0 0 auto;padding:5px 9px;text-align:left;border:3px solid var(--line);background:var(--panel);box-shadow:2px 2px 0 var(--deep);display:flex;align-items:center;gap:5px;white-space:nowrap}
#v-cenas .cn-sc.on{border-color:var(--pink2);background:var(--pink);color:var(--black)}#v-cenas .cn-sc b{font-size:12px;font-weight:600}#v-cenas .cn-sc span{font-size:16px}
#v-cenas .cn-stage{max-width:min(100%,calc(40vh*4/3),520px);margin-left:auto;margin-right:auto}
`;
 document.head.append(s); }

const uidA=()=>ST.swap?S.partner:S.me, uidB=()=>ST.swap?S.me:S.partner;
const first=u=>(nameOf(u)||"ela").split(" ")[0];

async function loadStores(){ for(const u of [S.me,S.partner].filter(Boolean)){ try{ const {data}=await sb.from("games").select("*").eq("id","look_"+u).maybeSingle(); if(data&&data.state) S.games["look_"+u]=data.state; }catch(e){} } }

function itemsFor(u){ const w=[]; [u,u===S.me?S.partner:S.me].forEach(owner=>{ if(!owner) return; C.wardrobe(owner).forEach(it=>w.push({of:owner,it,label:(owner===u?"":"👗 de "+first(owner)+": ")+it.name})); }); return w; }
function lookFor(u){ const L=window.BeleLook; const sel=ST.pick[u]; const items=itemsFor(u);
  if(sel!=null&&items[sel]) return C.dress(u,items[sel].it);
  const mine=items.find(x=>x.of===u); if(mine) return C.dress(u,mine.it);
  return L.get(u)||L.norm(null); }
function rigFor(u){ const L=L2(lookFor(u)); const k=JSON.stringify(L); if(!ST.cache[u]||ST.cache[u].k!==k) ST.cache[u]={k,rig:C.rigOf(L)}; return ST.cache[u].rig; }
const L2=L=>window.BeleLook.norm(L);
function rebuildRigs(){ ST.rigs={a:rigFor(uidA()),b:rigFor(uidB())}; }

function fill(s,names){ return String(s).replace(/\{a\}/g,names.a).replace(/\{b\}/g,names.b); }
function startCap(text){ ST.cap={text,shown:0,at:performance.now()}; }

function frame(now){
  ST.rafId=requestAnimationFrame(frame);
  if(S.view!=="cenas"){ ST.away=true; return; }
  if(ST.away){ ST.away=false; ST.t0=performance.now()-(ST.paused?(ST.pausedAt||0):0); refresh(); }
  if(document.hidden||ST.paused) return;
  if(now-(ST.last||0)<1000/FPS-2) return; ST.last=now;
  const d=BC.byId[ST.scene]; if(!d||!ST.rigs) return;
  const t=rm()?3:(now-ST.t0)/1000; const tt=t%d.len;
  const M=BC.MOODS[ST.mood]; const names=ST.names;
  const cv=BC.renderScene(ST.scene,t,ST.rigs,M,ST.state); if(!cv) return;
  const out=$("#cnCv"); const g=out.getContext("2d"); g.imageSmoothingEnabled=false; g.drawImage(cv,0,0);
  /* legenda da história: aparece letra por letra */
  let idx=-1; (d.story||[]).forEach((s,i)=>{ if(tt>=s.at) idx=i; });
  if(idx!==ST.lastCap){ ST.lastCap=idx; if(idx>=0) startCap(fill(d.story[idx].text,names)); }
  const capEl=$("#cnCap"); if(capEl&&ST.cap.text){ const n=Math.min(ST.cap.text.length,Math.floor((now-ST.cap.at)/28)); if(n!==ST.cap.shown){ ST.cap.shown=n; capEl.textContent=ST.cap.text.slice(0,n); } }
  const bar=$("#cnBar"); if(bar) bar.style.width=(tt/d.len*100)+"%"; }

function pick(id){ const d=BC.byId[id]; if(!d) return; ST.scene=id; ST.state={names:ST.names}; ST.t0=performance.now(); ST.lastCap=-2; ST.cap={text:"",shown:0,at:0}; const c=$("#cnCap"); if(c) c.textContent="";
  $("#cnName").textContent=d.emoji+" "+d.name; $("#cnDesc").textContent=fill(d.desc,ST.names);
  document.querySelectorAll("#v-cenas .cn-sc").forEach(b=>b.classList.toggle("on",b.dataset.id===id)); }

function paintControls(){
  const ms=$("#cnMoods"); ms.innerHTML=""; Object.keys(BC.MOODS).forEach(k=>{ const b=el("button","cn-chip"+(k===ST.mood?" on":""),BC.MOODS[k].label); b.type="button"; b.onclick=()=>{ ST.mood=k; paintControls(); }; ms.append(b); });
  const sc=$("#cnScenes"); sc.innerHTML=""; BC.SCENES.forEach(d=>{ const b=el("button","cn-sc"+(d.id===ST.scene?" on":"")); b.type="button"; b.dataset.id=d.id; b.innerHTML=`<span>${d.emoji}</span><b>${d.name}</b>`; b.onclick=()=>pick(d.id); sc.append(b); });
  const lk=$("#cnLooks"); lk.innerHTML="";
  [[uidA(),"a"],[uidB(),"b"]].forEach(([u])=>{ if(!u) return; const lab=el("label"); lab.append(el("span","","visual de "+first(u))); const sel=el("select"); const items=itemsFor(u);
    if(!items.length){ const o=el("option","","visual padrão"); o.value=""; sel.append(o); }
    items.forEach((x,i)=>{ const o=el("option","",x.label); o.value=i; sel.append(o); });
    const cur=ST.pick[u]!=null?ST.pick[u]:(items.findIndex(x=>x.of===u)); sel.value=cur<0?"":cur;
    sel.onchange=()=>{ ST.pick[u]=sel.value===""?null:+sel.value; rebuildRigs(); }; lab.append(sel); lk.append(lab); });
  const sw=$("#cnSwap"); if(sw) sw.textContent="🔁 trocar lugares ("+first(uidA())+" à esquerda)"; }

function build(){ const v=$("#v-cenas"); if(!v||ST.built) return; css(); ST.built=true;
  v.innerHTML=`<button class="back" data-back>‹ tu y yo</button><h2 class="title">nós duas<small>historinhas animadas com os visuais de vocês</small></h2>
<div class="cn-stage"><canvas id="cnCv" width="${BC.W}" height="${BC.H}"></canvas></div>
<div class="cn-scenes" id="cnScenes"></div>
<div class="cn-cap"><small id="cnName"></small><div id="cnCap"></div><div class="cn-bar"><i id="cnBar"></i></div></div>
<div class="cn-row"><button class="btn sm" id="cnPlay" type="button">⏸ pausar</button><button class="btn sm" id="cnRestart" type="button">↺ do começo</button><button class="btn sm" id="cnSwap" type="button"></button></div>
<p class="muted" id="cnDesc" style="margin:0"></p>
<div class="cn-sec">humor</div><div class="cn-row" id="cnMoods"></div>
<div class="cn-sec">looks (dá pra vestir a roupa da outra, o rosto fica)</div><div class="cn-looks" id="cnLooks"></div>`;
  $("#cnPlay").onclick=()=>{ ST.paused=!ST.paused; if(!ST.paused) ST.t0=performance.now()-(ST.pausedAt||0); else ST.pausedAt=performance.now()-ST.t0; $("#cnPlay").textContent=ST.paused?"▶ continuar":"⏸ pausar"; };
  $("#cnRestart").onclick=()=>pick(ST.scene);
  $("#cnSwap").onclick=()=>{ ST.swap=!ST.swap; ST.names={a:first(uidA()),b:first(uidB())}; rebuildRigs(); paintControls(); pick(ST.scene); };
  if(!ST.rafId) ST.rafId=requestAnimationFrame(frame); }

async function refresh(){ await loadStores(); ST.names={a:first(uidA()),b:first(uidB())}; ST.cache={}; rebuildRigs(); paintControls(); }
B.LOADERS.cenas=async function(){ build(); await loadStores(); ST.names={a:first(uidA()),b:first(uidB())}; ST.cache={}; if(!window.BeleLook.has(S.me)) { /* sem avatar ainda: usa padrão */ } rebuildRigs(); paintControls(); pick(ST.scene||BC.SCENES[0].id); ST.paused=false; };
})();
