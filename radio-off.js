/* ======== BELE · rádio offline: "nossas músicas" (arquivos da casa, guardados no aparelho pra tocar sem internet) ======== */
(function(){
"use strict";
const B=window.B; if(!B) return; const {$,el,toast}=B;
const FAIXAS=[{f:"musicas/lisboa.mp3",t:"Lisboa",a:"Anavitória & Lenine"},{f:"musicas/aperture.mp3",t:"Aperture",a:"Harry Styles"},{f:"musicas/ojitos-lindos.mp3",t:"Ojitos Lindos",a:"Bad Bunny & Bomba Estéreo"},{f:"musicas/casamiento.m4a",t:"Casamiento",a:"da gente 💗"},{f:"musicas/raple.m4a",t:"Raple",a:"da gente 💗"}];
const LS="bele_musicas_off";
let au=null, cur=-1;
const saved=()=>{ try{ return localStorage.getItem(LS)==="1"; }catch(e){ return false; } };
async function salvar(btn){ if(!("caches" in window)){ toast("esse navegador não guarda offline 😕"); return; } btn.disabled=true; let n=0;
  try{ const c=await caches.open("bele-musicas"); for(const x of FAIXAS){ btn.textContent="baixando "+(n+1)+"/"+FAIXAS.length+"…"; const key="/"+x.f; if(!(await c.match(key))){ const r=await fetch(x.f); if(!r.ok) throw new Error("x"); await c.put(key,r); } n++; } try{ localStorage.setItem(LS,"1"); }catch(e){} toast("pronto, tocam sem internet 🎧"); }
  catch(e){ toast("não consegui baixar tudo. tenta de novo com internet"); }
  btn.disabled=false; draw(); }
function stopRadioGen(){ try{ if(window.BeleRadio&&window.BeleRadio.R.st&&!window.BeleRadio.R.sync){ const p=document.getElementById("rPlay"); if(p) p.click(); } }catch(e){} }
function play(i){ stopRadioGen(); if(!au){ au=new Audio(); au.preload="auto"; au.onended=()=>play((cur+1)%FAIXAS.length); au.ontimeupdate=upd; au.onplay=au.onpause=draw; } if(cur!==i){ cur=i; au.src=FAIXAS[i].f; } au.play().catch(()=>toast("toca de novo pra liberar o som 🎵")); draw(); }
function upd(){ const b=$("#roffBar"); if(b&&au&&au.duration) b.value=Math.round(au.currentTime/au.duration*1000); }
function draw(){ const box=$("#roffBox"); if(!box) return; box.innerHTML="";
  const h=el("div","label"); h.innerHTML='💿 nossas músicas <small>(tocam sem internet)</small>'; box.append(h);
  const w=el("div","box"); w.style.borderRadius="0";
  FAIXAS.forEach((x,i)=>{ const r=el("div","row"); r.style.cssText="align-items:center;gap:10px;padding:6px 0"; const b=el("button","btn "+(cur===i&&au&&!au.paused?"hot":"sm"),cur===i&&au&&!au.paused?"⏸":"▶"); b.style.minWidth="44px"; b.onclick=()=>{ if(cur===i&&au&&!au.paused) au.pause(); else play(i); }; const t=el("div"); t.innerHTML="<b>"+x.t+"</b><br><small class='muted'>"+x.a+"</small>"; r.append(b,t); w.append(r); });
  if(au&&cur>=0){ const bar=el("input"); bar.type="range"; bar.min=0; bar.max=1000; bar.value=0; bar.id="roffBar"; bar.style.width="100%"; bar.oninput=()=>{ if(au.duration) au.currentTime=bar.value/1000*au.duration; }; w.append(bar); upd(); }
  const s=el("button","btn "+(saved()?"sm":"primary")+" block",saved()?"✓ guardadas no aparelho (baixar de novo)":"⬇️ guardar pra ouvir offline"); s.style.marginTop="8px"; s.onclick=()=>salvar(s); w.append(s);
  box.append(w); }
function mount(){ const box=$("#radio-body"); if(!box||$("#roffBox")) return; const d=el("div"); d.id="roffBox"; const lab=[...box.querySelectorAll(".label")].find(x=>/estações/.test(x.textContent)); box.insertBefore(d,lab||box.firstChild); draw(); }
const prev=B.LOADERS.radio; B.LOADERS.radio=function(){ if(prev) prev.apply(this,arguments); mount(); };
window.BeleRadioOff={open(){ try{ B.go("radio"); }catch(e){} setTimeout(()=>{ mount(); const b=$("#roffBox"); if(b&&b.scrollIntoView) b.scrollIntoView({behavior:"smooth",block:"start"}); },350); }, play};
})();
