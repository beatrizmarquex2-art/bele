/* ======== BELE · PULSE · telas, visuais, painel e BELE DUO ======== */
(function(){
const {S,sb,$,toast,nameOf,go}=window.B;
const PA=window.PulseAudio;
const h=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; };
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const reduceSys=()=>{ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };
const COL={deep:"#8E142B",vivid:"#FF355E",rose:"#FF7099",light:"#FFB3CA",wine:"#210912",black:"#090609"};

/* ---------- estado ---------- */
const PS={ mode:"you", sub:"auto", visual:"pulso", style:"triphop", bpm:72, intensity:70, cap:70, depth:50, vol:70, spatial:true, phones:true,
  minutes:0, autoTrans:false, reduce:false, haptic:false, src:"frase", text:"", line:"", lineAt:0, deck:"todos", every:9, fs:14, echo:true, touch:"ondas", hist:[], min:false, paused:false, tspeed:.4,photo:true,pick:"",font:"elegante", role:"solo", remoteOK:false, t0:0, elapsed:0 };
const STYLES=[["triphop","trip-hop"],["ambient","ambient"],["rnb","dark r&b"],["rnb2","r&b slow jam"],["reggaeton","reggaeton lento"],["seis8","6/8 sensual"],["aperture","aperture · harry styles"]];
const SRCS=[["frase","minha frase"],["quente","chat quente"]];
const FONTS=[["classica","clássica","italic 400 {s}px Georgia,serif"],["fina","fina","200 {s}px 'Helvetica Neue',system-ui,sans-serif"],["manuscrita","manuscrita","italic 400 {s}px 'Snell Roundhand','Segoe Script','Brush Script MT',cursive"],["maquina","máquina","400 {s}px 'Courier New',monospace"],["elegante","elegante","italic 500 {s}px Didot,'Bodoni 72','Playfair Display',serif"],["negrito","negrito","800 {s}px system-ui,sans-serif"],["redonda","arredondada","700 {s}px 'Arial Rounded MT Bold','Trebuchet MS',sans-serif"],["caps","maiúsculas","300 {s}px system-ui,sans-serif"]];
const fontCss=(s)=>{ const f=FONTS.find(x=>x[0]===PS.font)||FONTS[0]; return f[2].replace("{s}",s); };
const VIS=[["pulso","pulso"],["tunel","túnel"],["ambos","ambos"]];
const BASE=["pulso","tunel"], EXTRA=["espiral","aurora","chuva","mar","orbitas","respiro"];

/* ---------- háptico: camada independente ---------- */
const Haptics={ supported:()=>(("vibrate" in navigator)&&typeof navigator.vibrate==="function")||!!window.BeleHapIOS, enabled:false,
  pulse(i){ if(!this.enabled||!this.supported()) return; try{ if(navigator.vibrate) navigator.vibrate(Math.round(8+i*18)); else if(window.BeleHap) BeleHap(i>.66?3:i>.33?2:1); }catch(e){} } };
Haptics.tap=function(n){ if(!PS.haptic||!this.supported()) return; n=n||2; try{ if(navigator.vibrate) navigator.vibrate(n>2?[20,30,20,30,20]:n===2?[18,40,18]:14); else if(window.BeleHap) BeleHap(n); }catch(e){} };
window.PulseHaptics=Haptics;

/* ---------- CSS ---------- */
const css=h("style"); css.textContent=`
#v-pulse{background:radial-gradient(120% 90% at 50% 0%,#3a0b1c,${COL.black} 70%);min-height:100%}
.pl-home{display:flex;flex-direction:column;align-items:center;text-align:center;padding:34px 20px calc(30px + env(safe-area-inset-bottom,0px));color:#fff;font-family:system-ui,-apple-system,sans-serif}
.pl-t{font:300 46px/1 Georgia,serif;letter-spacing:14px;margin:30px 0 6px -14px;background:linear-gradient(${COL.light},${COL.rose} 55%,${COL.vivid});-webkit-background-clip:text;background-clip:text;color:transparent}
.pl-s{font:300 13px system-ui;letter-spacing:5px;color:${COL.rose};opacity:.9;margin-bottom:38px}
.pl-opt{width:100%;max-width:340px;margin:8px 0;padding:26px 20px;border:1px solid ${COL.vivid}88;border-radius:22px;background:linear-gradient(160deg,#2a0a17aa,#12060ccc);backdrop-filter:blur(8px);color:#fff;cursor:pointer;text-align:center}
.pl-opt b{display:block;font:300 18px system-ui;letter-spacing:7px;margin-right:-7px}.pl-opt small{display:block;margin-top:8px;font:300 12px system-ui;color:${COL.light};opacity:.75;letter-spacing:.5px}
.pl-opt:active{border-color:${COL.rose};box-shadow:0 0 24px ${COL.vivid}55}
.pl-h{font:300 11px system-ui;letter-spacing:5px;color:${COL.rose};margin:26px 0 10px;text-transform:uppercase}
.pl-ch{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.pl-ch span{padding:10px 18px;border:1px solid ${COL.deep};border-radius:99px;font:300 13px system-ui;letter-spacing:2px;color:${COL.light};cursor:pointer;transition:.2s}
.pl-ch span.on{border-color:${COL.rose};background:${COL.vivid}33;color:#fff;box-shadow:0 0 16px ${COL.vivid}44}
.pl-go{margin-top:34px;padding:16px 46px;border:0;border-radius:99px;background:linear-gradient(${COL.vivid},${COL.deep});color:#fff;font:400 14px system-ui;letter-spacing:7px;box-shadow:0 8px 30px ${COL.vivid}55;cursor:pointer}
.pl-back{background:none;border:0;color:${COL.rose};font:300 12px system-ui;letter-spacing:3px;padding:10px;margin-top:16px;cursor:pointer}
.pl-rng{width:100%;max-width:320px;margin:4px 0}
input.pl-r{-webkit-appearance:none;appearance:none;width:100%;height:28px;background:transparent!important;margin:0;border:0!important;padding:0!important;box-shadow:none!important;outline:0}
input.pl-r::-webkit-slider-runnable-track{height:2px;background:linear-gradient(90deg,${COL.vivid} var(--p,50%),${COL.deep} var(--p,50%))}
input.pl-r::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:${COL.light};margin-top:-10px;box-shadow:0 0 14px ${COL.vivid}}
input.pl-r::-moz-range-track{height:2px;background:${COL.deep}}input.pl-r::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:${COL.light};border:0}
#pulseStage{position:fixed;inset:0;z-index:200;background:${COL.black};touch-action:manipulation;overscroll-behavior:none;font-family:system-ui,-apple-system,sans-serif;color:#fff;-webkit-user-select:none;user-select:none}
#pulseStage canvas{position:absolute;inset:0;width:100%;height:100%}
.pl-top{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 12px) 16px 0;z-index:3}
.pl-ind{font:300 11px system-ui;letter-spacing:3px;color:${COL.light};opacity:.8;min-height:14px}
.pl-btns{display:flex;gap:10px}.pl-btns button{width:50px;height:50px;border-radius:50%;border:1px solid ${COL.rose}88;background:#12060ccc;backdrop-filter:blur(8px);color:#fff;font-size:17px;cursor:pointer}
.pl-btns .end{border-color:${COL.vivid};color:${COL.light}}
.pl-time{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 70px);text-align:center;font:200 12px system-ui;letter-spacing:5px;color:${COL.light};opacity:.6;z-index:2}
.pl-tog{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 16px);z-index:3;padding:12px 30px;border:1px solid ${COL.rose}88;border-radius:99px;background:#12060ccc;backdrop-filter:blur(8px);color:${COL.light};font:300 12px system-ui;letter-spacing:5px;cursor:pointer}
.pl-panel{position:absolute;left:0;right:0;bottom:0;max-height:70%;overflow:auto;padding:18px 20px calc(env(safe-area-inset-bottom,0px) + 20px);background:linear-gradient(#210912ee,#090609f5);backdrop-filter:blur(16px);border-top:1px solid ${COL.deep};border-radius:24px 24px 0 0;z-index:4;transform:translateY(105%);transition:transform .35s ease}
.pl-panel.open{transform:none}
.pl-row{margin:12px 0}.pl-row label{display:flex;justify-content:space-between;font:300 11px system-ui;letter-spacing:3px;color:${COL.rose};text-transform:uppercase}
.pl-row label em{font-style:normal;color:${COL.light}}
.pl-sw{display:flex;justify-content:space-between;align-items:center;margin:14px 0;font:300 13px system-ui;letter-spacing:1px;color:${COL.light}}
.pl-sw i{width:46px;height:26px;border-radius:99px;background:${COL.deep};position:relative;transition:.2s}.pl-sw i:after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:${COL.light};transition:.2s}
.pl-sw.on i{background:${COL.vivid}}.pl-sw.on i:after{left:23px}.pl-sw.off{opacity:.4}
.pl-note{font:300 11px/1.5 system-ui;color:${COL.rose};opacity:.7;margin:4px 0}
.pl-code-in{width:100%;max-width:300px;text-align:center;font:300 30px system-ui;letter-spacing:12px;color:#fff;background:transparent;border:0;border-bottom:1px solid ${COL.rose};padding:10px 0;margin:6px 0 10px;outline:0;text-transform:uppercase}
.pl-codebox{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);text-align:center;z-index:2;cursor:pointer}
.pl-codebox small{display:block;font:300 11px system-ui;letter-spacing:6px;color:${COL.rose}}.pl-codebox b{display:block;font:300 44px system-ui;letter-spacing:12px;margin:10px -12px 8px 0;color:#fff;text-shadow:0 0 24px ${COL.vivid}}.pl-codebox em{font:300 11px system-ui;letter-spacing:3px;color:${COL.light};opacity:.6;font-style:normal}
.pl-inv{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:300;padding:14px 16px;border:1px solid ${COL.vivid};border-radius:18px;background:#210912f2;backdrop-filter:blur(10px);color:#fff;font:300 14px system-ui;box-shadow:0 0 24px ${COL.vivid}55}
.pl-inv div{display:flex;gap:10px;margin-top:12px}.pl-inv button{flex:1;padding:11px;border-radius:99px;border:1px solid ${COL.rose};background:none;color:#fff;font:300 13px system-ui;letter-spacing:3px}
.pl-inv button.y{background:${COL.vivid}}
`; document.head.append(css);

/* ---------- view ---------- */
const host=document.getElementById("v-hot")&&document.getElementById("v-hot").parentNode;
if(host){ const s=h("section","view"); s.id="v-pulse"; host.append(s); }
try{ PARENT.pulse="segredo"; }catch(e){}
let step="home";
function chips(list,cur,fn){ const w=h("div","pl-ch"); list.forEach(([k,l])=>{ const c=h("span",cur===k?"on":"",l); c.onclick=()=>fn(k); w.append(c); }); return w; }
function rng(label,min,max,val,fmt,fn){ const r=h("div","pl-row"); const lb=h("label"); lb.append(h("span",null,label)); const em=h("em",null,fmt(val)); lb.append(em); const i=h("input","pl-r"); i.type="range"; i.min=min; i.max=max; i.value=val; const pc=()=>i.style.setProperty("--p",((i.value-min)/(max-min)*100)+"%"); pc(); i.oninput=()=>{ pc(); em.textContent=fmt(+i.value); fn(+i.value); }; r.append(lb,i); return r; }
function sw(label,val,fn,disabled,note){ const w=h("div","pl-sw"+(val?" on":"")+(disabled?" off":"")); w.append(h("span",null,label),h("i")); if(!disabled) w.onclick=()=>{ val=!val; w.classList.toggle("on",val); fn(val); }; const box=h("div"); box.append(w); if(note) box.append(h("div","pl-note",note)); return box; }

function render(){ const v=$("#v-pulse"); if(!v) return; v.innerHTML=""; const w=h("div","pl-home"); v.append(w);
  if(stage){ const rb=h("button",null,"↩ voltar pra sala (sessão ativa)"); rb.style.cssText="width:100%;margin:0 0 16px;padding:16px;border:0;border-radius:99px;background:#e0102e;color:#fff;font:700 14px system-ui;letter-spacing:2px;box-shadow:0 0 20px #ff1f3d88"; rb.onclick=()=>restoreStage(); w.append(rb); }
  w.append(h("div","pl-t","QUERO AGORA"),h("div","pl-s","sinta o ritmo."));
  const back=()=>{ const bk=h("button","pl-back","‹ voltar"); bk.onclick=()=>{ step="home"; render(); }; return bk; };
  if(step==="home"){
    const a=h("div","pl-opt"); a.innerHTML="<b>EU CONTROLO</b><small>cola o código dela e comanda o ritmo</small>"; a.onclick=()=>{ step="paste"; render(); };
    const b=h("div","pl-opt"); b.innerHTML="<b>VOCÊ ME CONTROLA</b><small>gera um código pra ela te controlar</small>"; b.onclick=()=>{ step="recvSetup"; render(); };
    const c=h("button","pl-back","só pra mim"); c.onclick=()=>{ PS.mode="you"; step="setup"; render(); };
    w.append(a,b,c); }
  else if(step==="paste"){ w.append(h("div","pl-h","código dela"));
    const inp=h("input","pl-code-in"); inp.placeholder="______"; inp.maxLength=12; inp.autocapitalize="characters"; inp.autocomplete="off"; inp.spellcheck=false; w.append(inp);
    const pb=h("button","pl-back","colar"); pb.onclick=async()=>{ try{ inp.value=(await navigator.clipboard.readText()).trim().toUpperCase(); }catch(e){ toast("cola manualmente no campo"); } }; w.append(pb);
    const go_=h("button","pl-go","CONECTAR"); go_.onclick=()=>duoJoin(inp.value); w.append(go_); w.append(back()); }
  else if(step==="recvSetup"){ w.append(h("div","pl-note","ela vai poder comandar o ritmo, a música e os efeitos. você sempre pode pausar, baixar o volume ou encerrar."));
    const rr=h("div","pl-rng"); rr.append(rng("meu limite de intensidade",10,100,PS.cap,v=>v+"%",v=>{ PS.cap=v; PS.intensity=Math.min(PS.intensity,v); })); w.append(rr);
    const go_=h("button","pl-go","GERAR CÓDIGO"); go_.onclick=()=>duoGenerate(); w.append(go_); w.append(back()); }
  else { w.append(h("div","pl-h","experiência"),chips(VIS,PS.visual,k=>{ PS.visual=k; render(); }));
    w.append(h("div","pl-h","música"),chips(STYLES,PS.style,k=>{ PS.style=k; render(); }));
    w.append(h("div","pl-h","como"),chips([["you","eu mesma"],["auto","guia automático"]],PS.mode==="help"?"auto":"you",k=>{ PS.mode=k==="auto"?"help":"you"; PS.sub="auto"; render(); }));
    const rr=h("div","pl-rng"); rr.append(rng("intensidade máxima",10,100,PS.cap,v=>v+"%",v=>{ PS.cap=v; PS.intensity=Math.min(PS.intensity,v); })); w.append(rr);
    const go_=h("button","pl-go","INICIAR"); go_.onclick=()=>startSession(PS.mode==="help"?"auto":"solo"); w.append(go_); w.append(back()); } }

/* ---------- palco, visuais ---------- */
let stage=null, cv=null, cx=null, raf=0, parts=[], sm={R:0,lv:0}, tunnelT=0, lastT=0, visMix={pulso:1,tunel:0,espiral:0,aurora:0,chuva:0,mar:0,orbitas:0,respiro:0}, vt=0, sDepth=50, sTs=.4, timerEnd=0, panel=null;
function openStage(){ closeStage(true); stage=h("div"); stage.id="pulseStage"; cv=h("canvas"); stage.append(cv); cx=cv.getContext("2d");
  const top=h("div","pl-top"); const ind=h("div","pl-ind"); ind.id="plInd"; const bt=h("div","pl-btns");
  const pb=h("button",null,"❚❚"); pb.id="plPause"; pb.onclick=()=>pauseToggle(); const eb=h("button","end","✕"); eb.title="encerrar sessão"; let eT=0; eb.onclick=()=>{ if(Date.now()-eT<3000){ endSession(true); return; } eT=Date.now(); toast("toque de novo pra encerrar a sessão"); };
  if(PS.role==="recv"){ pb.style.display="none"; eb.title="encerrar"; }
  const hb=h("button",null,"📳"); hb.style.opacity=PS.haptic?"1":".4"; hb.onclick=()=>{ PS.haptic=!PS.haptic; Haptics.enabled=PS.haptic&&Haptics.supported(); hb.style.opacity=PS.haptic?"1":".4"; toast(PS.haptic?"vibração ligada":"vibração desligada"); if(PS.haptic) Haptics.tap(); buildPanel(); }; bt.append(hb,pb,eb); top.append(ind,bt); stage.append(top);
  const tm=h("div","pl-time"); tm.id="plTime"; stage.append(tm);
  const tg=h("div","pl-tog","controles"); tg.onclick=()=>panel.classList.toggle("open"); stage.append(tg);
  const fb=h("div","pl-feedb","feed"); fb.onclick=openFeed; stage.append(fb); const cb=h("div","pl-feedb","chat"); cb.style.left="104px"; cb.style.borderColor="#e0102e"; cb.style.background="#e0102e"; cb.style.color="#fff"; cb.onclick=openChat; stage.append(cb);
  const sg=h("div","pl-feedb","sinais"); sg.style.cssText+=";bottom:calc(env(safe-area-inset-bottom,0px) + 70px);border-color:#ff355e;color:#fff"; sg.onclick=()=>sigToggle(); stage.append(sg);
  const ex=h("div","pl-exit","↙ minimizar"); ex.onclick=()=>minimizeStage(); stage.append(ex);
  if(PS.role!=="recv"){ const hn=h("div","pl-hint","toque na tela: só vibração e imagem"); stage.append(hn); setTimeout(()=>{ hn.style.opacity="0"; setTimeout(()=>hn.remove(),1600); },5000);
    }
  let lastFx=0;
  cv.addEventListener("pointerdown",e=>{ if(panel&&panel.classList.contains("open")){ panel.classList.remove("open"); return; } touchHeld=true; touchFx(e,true); });
  cv.addEventListener("pointermove",e=>{ if(!touchHeld) return; const n=performance.now(); if(PS.touch==="rastro"||n-lastFx>130){ lastFx=n; touchFx(e,false); } });
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>cv.addEventListener(ev,()=>{ touchHeld=false; }));
  try{ history.pushState({pulse:1},"",location.href); }catch(e){} window.addEventListener("popstate",popEnd); document.addEventListener("keydown",escEnd);
  panel=h("div","pl-panel"); stage.append(panel); buildPanel(); document.body.append(stage); resize(); window.addEventListener("resize",resize);
  try{ if(stage.requestFullscreen&&!document.fullscreenElement) stage.requestFullscreen().catch(()=>{}); }catch(e){}
  document.addEventListener("visibilitychange",vis); parts=[]; for(let i=0;i<46;i++) parts.push({a:Math.random()*6.28,r:1.15+Math.random()*1.1,s:.4+Math.random()*.8,z:Math.random()}); lastT=performance.now(); raf=requestAnimationFrame(frame); }
/* ---- feed: frases e fotos que já foram (fotos embaçadas, senha 0708) ---- */
let feedOpen=false;
(function(){ const c=document.createElement("style"); c.textContent=`
.pl-exit{position:absolute;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);z-index:3;padding:12px 18px;border:1px solid #ff1f3d;border-radius:99px;background:#12060ccc;backdrop-filter:blur(8px);color:#fff;font:600 11px system-ui;letter-spacing:3px;text-transform:uppercase;cursor:pointer}
.pl-hint{position:absolute;left:0;right:0;top:50%;text-align:center;z-index:2;pointer-events:none;font:300 12px system-ui;letter-spacing:4px;text-transform:uppercase;color:#ffd5e6;opacity:.8;transition:opacity 1.5s}
.pl-feedb{position:absolute;left:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);z-index:3;padding:12px 18px;border:1px solid #ff9ecb88;border-radius:99px;background:#12060ccc;backdrop-filter:blur(8px);color:#ffd5e6;font:600 11px system-ui;letter-spacing:3px;text-transform:uppercase;cursor:pointer}
.pl-feedov{position:fixed;left:0;top:0;width:100%;max-width:100vw;height:100vh;height:100dvh;z-index:9999;background:#050001fa;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 8px) 16px calc(env(safe-area-inset-bottom,0px) + 40px);color:#fff;font-family:system-ui}
.pl-feedov .fh{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;position:sticky;top:0;z-index:2;background:#050001;padding:6px 0}
.pl-feedov .fh b{font:italic 400 22px Georgia,serif}.pl-feedov .fh span{font-size:26px;cursor:pointer;min-width:48px;min-height:48px;display:grid;place-items:center;border:1px solid #ff1f3d;border-radius:50%}
.pl-feedov .big{border:1px solid #ff1f3d;border-radius:4px;padding:22px 18px;margin:0 0 18px;text-align:center;background:#12010f;box-shadow:0 0 24px #ff1f3d44}
.pl-feedov .big div{font:700 28px/1.2 Georgia,serif;margin-bottom:10px}.pl-feedov .big p{font:16px/1.5 system-ui;color:#ffd5db;margin:0 0 14px}
.pl-feedov .big b{font-size:34px;letter-spacing:6px;color:#fff;text-shadow:0 0 14px #ff1f3d;display:block;margin:6px 0 14px}
.pl-feedov button{background:transparent;border:1px solid #ff1f3d;color:#fff;padding:11px 26px;border-radius:2px;font:600 12px system-ui;letter-spacing:4px;text-transform:uppercase;cursor:pointer}
.pl-feedov input{width:130px;text-align:center;font:700 22px system-ui;letter-spacing:8px;background:#050001;border:1px solid #ff1f3d;color:#fff;padding:10px;border-radius:2px;margin-right:8px}
.pl-feedov .pk{display:block;margin:8px 0 0;padding:9px 16px!important;font-size:10px!important}.pl-feedov .it{margin:0 0 14px}.pl-feedov .tx{border-left:2px solid #ff1f3d;padding:6px 12px;font:italic 15px/1.5 Georgia,serif;color:#ffd5db}
.pl-feedov .tx small{display:block;font:600 9px system-ui;letter-spacing:4px;color:#ff5d73;text-transform:uppercase;margin-bottom:3px;font-style:normal}
.pl-feedov img{display:block;width:100%;max-height:60vh;object-fit:contain;border:1px solid #ff1f3d55;border-radius:3px;transition:filter .5s}
.pl-feedov img.bl{filter:blur(22px) brightness(.8)}
`; document.head.append(c); })();
async function feedData(){ const out=[]; const g=async id=>{ try{ const {data}=await sb.from("games").select("*").eq("id",id).maybeSingle(); return data&&data.state; }catch(e){ return null; } };
  const f=await g("sn_falas")||{}; ["be","le"].forEach(k=>{ let seen=[]; try{ seen=JSON.parse(localStorage.getItem("bele_falas_seen_"+k)||"[]"); }catch(e){} (f[k]||[]).forEach(x=>{ if(seen.includes(x.id)||seen.includes(x.t)) out.push({k:"t",t:x.t,who:k==="be"?"bê":"lê"}); }); });
  const m=await g("sn_merece")||{}; (m.items||[]).forEach(i=>{ if(i.ans) out.push({k:"p",path:i.path}); });
  const c=await g("sn_cartas")||{}; const al=(c.alb&&c.alb[S.me])||[]; al.forEach(a=>{ const it=(c.items||[]).find(x=>x.id===a.id); if(it&&it.type==="img") out.push({k:"p",path:it.path}); });
  try{ ((S.msgs&&S.msgs.hot)||[]).forEach(m=>{ const b=m&&m.body; if(typeof b!=="string"||b[0]!=="§") return; let o; try{ o=JSON.parse(b.slice(1)); }catch(e){ return; } if(!o||o.vm||!o.p) return; if(o.t==="img") out.push({k:"p",path:o.p}); else if(o.t==="vid") out.push({k:"v",path:o.p}); else if(o.t==="aud") out.push({k:"a",path:o.p}); }); }catch(e){}
  const ps=out.filter(x=>x.k==="p"||x.k==="v"||x.k==="a"); if(ps.length) try{ await window.signed(ps.map(x=>x.path)); }catch(e){}
  for(let i=out.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [out[i],out[j]]=[out[j],out[i]]; } return out; }
async function openFeed(){ if(!stage||stage.querySelector(".pl-feedov")) return; const ov=h("div","pl-feedov"); const hd=h("div","fh"); hd.append(h("b",null,"feed"));
  const x=h("span",null,"✕"); x.onclick=()=>ov.remove(); hd.append(x); ov.append(hd); stage.append(ov);
  let intro=true; try{ intro=!localStorage.getItem("pulse_feed_intro"); }catch(e){}
  const body=h("div"); ov.append(body);
  const draw=async()=>{ body.innerHTML=""; if(intro){ const b=h("div","big"); b.innerHTML="<div>🔒 as fotos ficam embaçadas</div><p>pra ver nítido, digite a senha:</p><b>0708</b>"; const ok=h("button",null,"entendi"); ok.onclick=()=>{ intro=false; try{ localStorage.setItem("pulse_feed_intro","1"); }catch(e){} draw(); }; b.append(ok); body.append(b); return; }
    if(!feedOpen){ const row=h("div","big"); row.style.padding="14px"; const inp=h("input"); inp.type="tel"; inp.inputMode="numeric"; inp.maxLength=4; inp.placeholder="••••"; const go2=h("button",null,"abrir"); go2.onclick=()=>{ if(inp.value.trim()==="0708"){ feedOpen=true; draw(); } else { inp.value=""; toast("senha errada 😈"); } }; row.append(inp,go2); body.append(row); }
    const nf=h("button",null,"＋ nova frase"); nf.style.margin="0 0 14px"; nf.onclick=async()=>{ try{ const {data}=await sb.from("games").select("*").eq("id","sn_falas").maybeSingle(); const f=(data&&data.state)||{}; const all=[]; ["be","le"].forEach(k=>(f[k]||[]).forEach(x=>all.push({k,x}))); if(!all.length){ toast("sem frases ainda"); return; } const p=all[Math.floor(Math.random()*all.length)]; const key="bele_falas_seen_"+p.k; let sn=[]; try{ sn=JSON.parse(localStorage.getItem(key)||"[]"); }catch(e){} if(!sn.includes(p.x.id)){ sn.push(p.x.id); try{ localStorage.setItem(key,JSON.stringify(sn)); }catch(e){} } const d=h("div","it tx"); d.append(h("small",null,p.k==="be"?"bê":"lê"),document.createTextNode(p.x.t)); nf.after(d); }catch(e){} }; body.append(nf);
    const items=await feedData(); if(!items.length){ body.append(h("p",null,"ainda não tem nada no feed. conforme vocês forem vendo frases e fotos, elas aparecem aqui 😏")); return; }
    items.forEach(it=>{ const d=h("div","it"); if(it.k==="t"){ d.className="it tx"; const sm=h("small",null,it.who); d.append(sm,document.createTextNode(it.t)); const pk=h("button","pk","colocar na tela"); pk.onclick=()=>{ PS.src="frase"; PS.text=it.t; setLine(it.t); if(PS.role==="ctrl") sendState(); toast("na tela"); ov.remove(); }; d.append(pk); }
      else if(it.k==="p"){ const im=new Image(); im.src=S.urls[it.path]||""; im.className=feedOpen?"":"bl"; d.append(im); const pk=h("button","pk",PS.pick&&PS.pick===S.urls[it.path]?"tirar da tela":"colocar na tela"); pk.onclick=()=>{ const u=S.urls[it.path]||""; PS.pick=PS.pick===u?"":u; PS.photo=true; if(PS.role==="ctrl") sendState(); toast(PS.pick?"foto na tela":"foto tirada"); ov.remove(); }; d.append(pk); }
      else if(it.k==="v"){ const v=document.createElement("video"); v.controls=true; v.playsInline=true; v.preload="metadata"; v.src=S.urls[it.path]||""; v.style.cssText="width:100%;max-height:60vh;border-radius:3px"; d.append(v); }
      else if(it.k==="a"){ const a=document.createElement("audio"); a.controls=true; a.preload="none"; a.src=S.urls[it.path]||""; a.style.width="100%"; d.append(a); }
      body.append(d); }); };
  draw(); }
const popEnd=()=>{ if(stage&&!PS.min){ minimizeStage(); try{ history.pushState({pulse:1},"",location.href); }catch(e){} } };
const escEnd=e=>{ if(e.key==="Escape"&&stage&&!PS.min) minimizeStage(); };
function hidePill(){ const o=document.getElementById("plPill"); if(o) o.remove(); }
function closeStage(quiet){ closeChat(); PS.dark=false; pressHeld=false; pressMine=0; pressRemote=0; sigEl=null; hidePill(); PS.min=false; window.removeEventListener("popstate",popEnd); document.removeEventListener("keydown",escEnd); cancelAnimationFrame(raf); window.removeEventListener("resize",resize); document.removeEventListener("visibilitychange",vis); if(stage){ stage.remove(); stage=null; } try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){} }
function resize(){ if(!cv) return; const d=Math.min(window.devicePixelRatio||1,2); cv.width=Math.round(cv.clientWidth*d); cv.height=Math.round(cv.clientHeight*d); cx.setTransform(d,0,0,d,0,0); }
function vis(){ if(document.hidden){ cancelAnimationFrame(raf); } else if(stage){ lastT=performance.now(); raf=requestAnimationFrame(frame); if(PA.ctx&&PA.ctx.state==="suspended") PA.ctx.resume(); } }
const effInt=()=>Math.min(PS.intensity,PS.role==="recv"?PS.cap:PS.cap)/100;
function minimizeStage(){ if(!stage||PS.min) return; PS.min=true; stage.style.display="none"; try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){}
  hidePill(); const b=h("button",null,"↩ voltar pra sala"); b.id="plPill"; b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 78px);z-index:190;padding:13px 22px;border:0;border-radius:99px;background:#e0102e;color:#fff;font:700 13px system-ui;letter-spacing:2px;box-shadow:0 0 22px #ff1f3daa,0 4px 14px #000a;animation:plPill 1.6s ease-in-out infinite"; b.onclick=()=>restoreStage();
  if(!document.getElementById("plPillCss")){ const c=document.createElement("style"); c.id="plPillCss"; c.textContent="@keyframes plPill{50%{box-shadow:0 0 36px #ff1f3d,0 4px 14px #000a}}"; document.head.append(c); }
  document.body.append(b); toast("a sala continua aberta pra ela"); }
function restoreStage(){ if(!stage) return; PS.min=false; stage.style.display=""; hidePill(); lastT=performance.now(); resize(); try{ if(stage.requestFullscreen&&!document.fullscreenElement) stage.requestFullscreen().catch(()=>{}); }catch(e){} try{ history.pushState({pulse:1},"",location.href); }catch(e){} if(PA.ctx&&PA.ctx.state==="suspended") PA.ctx.resume(); }
let touchHeld=false, ripples=[], fx=[];
const TOUCHES=[["ondas","ondas"],["faiscas","faíscas"],["rastro","rastro"],["estouro","estouro"]];
const rnd=(a,b)=>a+Math.random()*(b-a);
function touchFx(e,first){ const r=cv.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top; let k=PS.touch; if(k==="aleatorio") k=["ondas","faiscas","coracoes","fogo","estouro","estrelas"][Math.random()*6|0];
  const add=o=>{ fx.push(o); if(fx.length>320) fx.splice(0,fx.length-320); };
  if(k==="ondas"){ ripples.push({x,y,t:0}); if(ripples.length>14) ripples.shift(); }
  else if(k==="faiscas"){ for(let i=0;i<(first?18:6);i++){ const a=rnd(0,6.283),v=rnd(70,230); add({k:"s",x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,max:rnd(.5,1.1),c:Math.random()<.5?"255,210,120":"255,112,153"}); } }
  else if(k==="coracoes"){ for(let i=0;i<(first?6:2);i++) add({k:"h",x:x+rnd(-24,24),y:y+rnd(-6,6),vx:rnd(-22,22),vy:-rnd(50,120),t:0,max:rnd(1.4,2.2),sz:rnd(14,30)}); }
  else if(k==="fogo"){ for(let i=0;i<(first?16:7);i++) add({k:"f",x:x+rnd(-16,16),y:y+rnd(-6,10),vx:rnd(-26,26),vy:-rnd(70,170),t:0,max:rnd(.7,1.4),sz:rnd(7,18)}); }
  else if(k==="rastro"){ add({k:"t",x,y,t:0,max:1.1,sz:rnd(12,22)}); }
  else if(k==="estouro"){ ripples.push({x,y,t:0}); add({k:"fl",x,y,t:0,max:.5}); for(let i=0;i<(first?34:8);i++){ const a=rnd(0,6.283),v=rnd(120,380); add({k:"s",x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,max:rnd(.6,1.3),c:"255,53,94"}); } }
  else if(k==="estrelas"){ for(let i=0;i<(first?8:3);i++){ const a=rnd(0,6.283),v=rnd(30,130); add({k:"st",x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,t:0,max:rnd(1,1.9),sz:rnd(10,24),rot:rnd(0,6.28)}); } }
  if(first) Haptics.tap(k==="estouro"?4:k==="fogo"?3:k==="rastro"?1:2); else if(k==="rastro"||Math.random()<.4) Haptics.tap(1); }
function drawFx(W,H,dt){ if(!fx.length) return; cx.save(); cx.textAlign="center"; cx.textBaseline="middle";
  for(let i=fx.length-1;i>=0;i--){ const p=fx[i]; p.t+=dt; if(p.t>=p.max){ fx.splice(i,1); continue; } const k=p.t/p.max, a=1-k;
    if(p.k==="s"){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=260*dt; p.vx*=.985; cx.strokeStyle="rgba("+p.c+","+a+")"; cx.lineWidth=2.4*a+.6; cx.beginPath(); cx.moveTo(p.x,p.y); cx.lineTo(p.x-p.vx*.035,p.y-p.vy*.035); cx.stroke(); }
    else if(p.k==="h"){ p.x+=p.vx*dt+Math.sin(p.t*5+i)*.6; p.y+=p.vy*dt; cx.font=p.sz+"px system-ui"; cx.globalAlpha=Math.min(1,a*1.6); cx.shadowColor="#ff355e"; cx.shadowBlur=14; cx.fillStyle="#ff5f87"; cx.fillText("♥",p.x,p.y); cx.globalAlpha=1; cx.shadowBlur=0; }
    else if(p.k==="f"){ p.x+=p.vx*dt+Math.sin(p.t*14+i)*1.1; p.y+=p.vy*dt; p.vy*=.985; const r=p.sz*(1-k*.7); const g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,r); g.addColorStop(0,"rgba(255,235,160,"+a+")"); g.addColorStop(.45,"rgba(255,120,30,"+(a*.8)+")"); g.addColorStop(1,"rgba(200,20,40,0)"); cx.fillStyle=g; cx.beginPath(); cx.arc(p.x,p.y,r,0,6.283); cx.fill(); }
    else if(p.k==="t"){ const r=p.sz*(1-k*.6); const g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,r); g.addColorStop(0,"rgba(255,200,220,"+(a*.9)+")"); g.addColorStop(1,"rgba(255,53,94,0)"); cx.fillStyle=g; cx.beginPath(); cx.arc(p.x,p.y,r,0,6.283); cx.fill(); }
    else if(p.k==="fl"){ const g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,260*(.3+k)); g.addColorStop(0,"rgba(255,230,240,"+(a*.55)+")"); g.addColorStop(1,"rgba(255,53,94,0)"); cx.fillStyle=g; cx.fillRect(0,0,W,H); }
    else if(p.k==="st"){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=40*dt; p.rot+=dt*3; cx.save(); cx.translate(p.x,p.y); cx.rotate(p.rot); cx.font=p.sz+"px system-ui"; cx.globalAlpha=a; cx.shadowColor="#ffd27a"; cx.shadowBlur=12; cx.fillStyle="#ffe6a8"; cx.fillText("✦",0,0); cx.restore(); } }
  cx.restore(); }
function addRipple(e){ const r=cv.getBoundingClientRect(); ripples.push({x:e.clientX-r.left,y:e.clientY-r.top,t:0}); if(ripples.length>14) ripples.shift(); }
function drawRipples(W,H,dt){ for(let i=ripples.length-1;i>=0;i--){ const p=ripples[i]; p.t+=dt; if(p.t>1.6){ ripples.splice(i,1); continue; } const k=p.t/1.6; cx.beginPath(); cx.arc(p.x,p.y,16+k*150,0,6.2832); cx.strokeStyle="rgba(255,112,153,"+(.55*(1-k))+")"; cx.lineWidth=3*(1-k)+1; cx.stroke(); cx.beginPath(); cx.arc(p.x,p.y,8+k*70,0,6.2832); cx.fillStyle="rgba(255,53,94,"+(.18*(1-k))+")"; cx.fill(); } }
const QS=()=>{ const q=window.BeleQuente||{}; return [].concat(q.VQ||[],q.VD||[],q.EN||[],q.RD||[]); };
const DECKS=[["todos","todas"],["vq","verdade"],["vd","desafio"],["en","eu nunca"],["rd","roleta"]];
const DK=()=>{ const q=window.BeleQuente||{}; const m={vq:q.VQ,vd:q.VD,en:q.EN,rd:q.RD}; return PS.deck==="todos"?QS():(m[PS.deck]||[]); };
const HOTS=()=>{ const l=(S.msgs&&S.msgs.hot)||[]; return l.map(m=>m&&m.body).filter(b=>typeof b==="string"&&b[0]!=="§"&&b.trim().length>1&&b.length<140).slice(-30); };
const pickR=a=>a.length?a[Math.floor(Math.random()*a.length)]:"";
let lineRot=0, lineNext=0;
function setLine(t){ if(PS.line&&PS.line!==t){ PS.hist.push(PS.line); if(PS.hist.length>40) PS.hist.shift(); } PS.line=t||""; PS.lineAt=performance.now(); }
function nextLine(){ let t=""; if(PS.src==="frase") t=PS.text; else t=pickR(HOTS())||PS.text; setLine(t); lineNext=performance.now()+(PS.every||0)*1000; }
function prevLine(){ const t=PS.hist.pop(); if(t==null) return; PS.line=t; PS.lineAt=performance.now(); lineNext=performance.now()+(PS.every||0)*1000; }
function lineTick(now){ if(PS.role==="recv"||PS.paused) return; const snd=()=>{ if(PS.role==="ctrl") sendState(); };
  if(PS.src==="frase"){ if(!PS.line&&PS.text){ nextLine(); snd(); } return; }
  if(!PS.every){ if(!PS.line){ nextLine(); snd(); } return; }
  if(!lineNext||now>lineNext){ nextLine(); snd(); } }
function wrap(t,mw){ const w=t.split(/\s+/),L=[]; let c=""; w.forEach(x=>{ const n=c?c+" "+x:x; if(cx.measureText(n).width>mw&&c){ L.push(c); c=x; } else c=n; }); if(c) L.push(c); return L.slice(0,6); }
function drawLine(W,H,be,now){ const t=PS.line; if(!t) return; const age=(now-(PS.lineAt||now))/1000; const fi=Math.min(1,age/1.4);
  cx.save(); cx.textAlign="center"; cx.textBaseline="middle";
  /* eco repetido ao fundo, mascarado dentro da animação */
  if(PS.echo!==false){ cx.font=fontCss(12); const hot=PS.src==="quente"?HOTS().slice(-9):null; for(let r=0;r<9;r++){ const tx=(hot&&hot.length?hot[r%hot.length]:t)+"   ✦   "; const tw=cx.measureText(tx).width||200, y=H*(.08+.1*r), dir=r%2?1:-1, off=((now/1000*(hot?10:18)*dir)%tw+tw)%tw; cx.fillStyle="rgba(255,150,185,"+(((hot?.09:.05)+.09*be)*fi)+")"; for(let x=-tw+off;x<W+tw;x+=tw) cx.fillText(tx,x+tw/2,y); } }
  /* frase principal pulsando com a batida */
  const fs=Math.max(10,Math.min(40,PS.fs||18))*(1+.04*be); cx.font=fontCss(fs); const tt=PS.font==="caps"?t.toUpperCase():t; const L=wrap(tt,W*.82), lh=fs*1.35, y0=H*.45-(L.length-1)*lh/2;
  cx.shadowColor="rgba(255,53,94,"+(.9*be)+")"; cx.shadowBlur=8+22*be; cx.fillStyle="rgba(255,225,238,"+((.16+.7*be)*fi)+")"; L.forEach((ln,i)=>cx.fillText(ln,W/2,y0+i*lh)); cx.restore(); }
function phaseNow(){ if(PS.role==="ctrl"){ const bd=60000/PS.bpm; return (((Date.now()-PS.t0)/bd)%1+1)%1; } return PA.phase(); }
const bEnv=p=>.5+.5*Math.cos(p*6.2832);
function frame(now){ if(!stage) return; if(PS.min){ lastT=now; raf=requestAnimationFrame(frame); return; } if(PS.dark){ lastT=now; if(PS.role==="ctrl"&&PS.haptic){ const ph=phaseNow(); if(ph<lastPh) Haptics.pulse(effInt()); lastPh=ph; } pressTick(now); raf=requestAnimationFrame(frame); return; } const dt=Math.min(.05,(now-lastT)/1000); lastT=now; const W=cv.clientWidth, H=cv.clientHeight, I=effInt(), rm=PS.reduce?.4:1;
  cx.clearRect(0,0,W,H); const g=cx.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.7); g.addColorStop(0,COL.wine); g.addColorStop(1,COL.black); cx.fillStyle=g; cx.fillRect(0,0,W,H);
  const ph=PS.paused?0:phaseNow(); const lv=PS.role==="ctrl"?bEnv(ph)*.6:PA.level(); sm.lv+=(lv-sm.lv)*.12; const be=bEnv(ph);
  const V=PS.visual; const tgt={pulso:(V==="pulso"||V==="ambos")?1:0,tunel:(V==="tunel"||V==="ambos"||V==="tunelq"||V==="tunelz"||V==="tunelf")?1:0}; EXTRA.forEach(k=>tgt[k]=V===k?1:0); Object.keys(visMix).forEach(k=>visMix[k]+=(tgt[k]-visMix[k])*Math.min(1,dt*1.6));
  sDepth+=(PS.depth-sDepth)*Math.min(1,dt*.8); sTs+=(PS.tspeed-sTs)*Math.min(1,dt*.8); if(!PS.paused) vt+=dt*(PS.bpm/60)*(PS.reduce?.35:1)*(.3+sTs);
  drawPhoto(W,H,be,I,dt,now);
  if(visMix.tunel>.02) drawTunnel(W,H,I,rm,be,dt,ph); if(visMix.pulso>.02) drawPulse(W,H,I,rm,be,dt,V==="ambos"); EXTRA.forEach(k=>{ if(visMix[k]>.02) drawExtra(k,W,H,I,rm,be,dt); });
  if(PS.haptic&&!PS.paused){ if(ph<lastPh) Haptics.pulse(I); } lastPh=ph; lineTick(now); drawLine(W,H,be,now); drawRipples(W,H,dt); drawFx(W,H,dt); drawPress(W,H,dt); pressTick(now); hud(); raf=requestAnimationFrame(frame); }
let lastPh=0;
function drawPulse(W,H,I,rm,be,dt,small){ const cxp=W/2, cyp=H/2, base=Math.min(W,H)*(small?.14:.22), e=(.62*be+.38*sm.lv), tgt=base*(1+.28*I*rm*e)*(.75+.25*I); sm.R+=(tgt-sm.R)*.18; const R=sm.R, A=visMix.pulso*(small?.9:1);
  cx.globalAlpha=A; for(let k=5;k>=0;k--){ const rr=R*(1+k*.34+.04*Math.sin(be*3+k)), gr=cx.createRadialGradient(cxp,cyp,rr*.05,cxp,cyp,rr); const a=(.5/(k+1))*(.5+I*.6);
    gr.addColorStop(0,k?`rgba(255,112,153,${a})`:COL.light); gr.addColorStop(.45,`rgba(255,53,94,${a})`); gr.addColorStop(.85,`rgba(142,20,43,${a*.7})`); gr.addColorStop(1,"rgba(142,20,43,0)"); cx.fillStyle=gr; cx.beginPath(); cx.arc(cxp,cyp,rr,0,6.2832); cx.fill(); }
  const glow=cx.createRadialGradient(cxp,cyp,R*.6,cxp,cyp,R*3.4); glow.addColorStop(0,`rgba(255,53,94,${.25*I*(.4+e)})`); glow.addColorStop(1,"rgba(255,53,94,0)"); cx.fillStyle=glow; cx.fillRect(0,0,W,H);
  if(!PS.reduce&&!small){ const sp=(PS.bpm/60)*.18; parts.forEach(p=>{ p.a+=dt*sp*p.s; const rr=R*p.r*(1+.06*be), x=cxp+Math.cos(p.a)*rr, y=cyp+Math.sin(p.a)*rr*.82; cx.globalAlpha=A*(.15+.55*be)*I*(.4+.6*p.z); cx.fillStyle=COL.light; cx.beginPath(); cx.arc(x,y,1+p.z*2,0,6.2832); cx.fill(); }); }
  cx.globalAlpha=1; }

/* ---- foto do feed ao fundo, pulsando com a batida ---- */
let phImg=null, phPrev=null, phUrl="", phAt=0, phFade=1, phSmall=null;
function phSet(u,now){ if(u===phUrl) return; phUrl=u||""; if(!u){ phPrev=phImg; phImg=null; phFade=0; return; } const im=new Image(); im.onload=()=>{ if(phUrl!==u) return; phPrev=phImg; phImg=im; phFade=0; phSmall=null; }; im.src=u; }
function cover(im,W,H){ const r=Math.max(W/im.width,H/im.height), w=im.width*r, h2=im.height*r; return [(W-w)/2,(H-h2)/2,w,h2]; }
function blurred(im){ if(feedOpen) return im; if(phSmall&&phSmall.src===im) return phSmall.c; const c=document.createElement("canvas"); c.width=28; c.height=Math.max(8,Math.round(28*im.height/im.width)); try{ c.getContext("2d").drawImage(im,0,0,c.width,c.height); }catch(e){ return im; } phSmall={src:im,c}; return c; }
function drawPhoto(W,H,be,I,dt,now){ phSet(PS.photo?PS.pick:"",now); if(!phImg&&!phPrev) return; phFade=Math.min(1,phFade+dt/1.8);
  const base=.12+.34*be*(.4+.6*I); const one=(im,a)=>{ if(!im||a<=0) return; const s=blurred(im), w=s.width||im.width, hh=s.height||im.height, r=Math.max(W/w,H/hh), dw=w*r*(1+.04*be), dh=hh*r*(1+.04*be); cx.globalAlpha=a; cx.drawImage(s,(W-dw)/2,(H-dh)/2,dw,dh); };
  one(phPrev,base*(1-phFade)); one(phImg,base*phFade); cx.globalAlpha=1; }
const sn=(x)=>Math.sin(x);
function drawExtra(k,W,H,I,rm,be,dt){ const m=visMix[k], t=vt, cxp=W/2, cyp=H/2, R=Math.min(W,H); cx.save();
  if(k==="espiral"){ const arms=3, N=46; for(let a=0;a<arms;a++) for(let i=0;i<N;i++){ const q=i/N, ang=a*6.2832/arms+t*.35+q*5.2, rr=q*R*.62*(1+.06*be); const x=cxp+Math.cos(ang)*rr, y=cyp+Math.sin(ang)*rr*.9; cx.globalAlpha=m*(.15+.6*(1-q)*(.5+.5*be))*(.4+.6*I); cx.fillStyle=q<.5?COL.light:COL.rose; cx.beginPath(); cx.arc(x,y,1.2+3.2*(1-q)*(1+.4*be),0,6.2832); cx.fill(); } }
  else if(k==="aurora"){ for(let i=0;i<4;i++){ const x=cxp+sn(t*.18+i*1.7)*W*.3, y=cyp+sn(t*.14+i*2.3)*H*.28, r=R*(.42+.06*i)*(1+.1*be); const g=cx.createRadialGradient(x,y,0,x,y,r); const c=[ "255,53,94","255,112,153","142,20,43","255,179,202"][i]; g.addColorStop(0,"rgba("+c+","+(m*(.22+.2*be)*(.4+.6*I))+")"); g.addColorStop(1,"rgba("+c+",0)"); cx.fillStyle=g; cx.fillRect(0,0,W,H); } }
  else if(k==="chuva"){ if(!drawExtra.p){ drawExtra.p=[]; for(let i=0;i<70;i++) drawExtra.p.push({x:Math.random(),y:Math.random(),s:.4+Math.random(),z:Math.random()}); }
    drawExtra.p.forEach(p=>{ p.y-=dt*.05*p.s*(.5+(PS.bpm/60)*.5); p.x+=sn(t*.3+p.z*9)*dt*.01; if(p.y<-.05){ p.y=1.05; p.x=Math.random(); } const x=p.x*W, y=p.y*H, r=1.5+p.z*3.5*(1+.5*be); const g=cx.createRadialGradient(x,y,0,x,y,r*3); g.addColorStop(0,"rgba(255,200,150,"+(m*(.4+.4*be)*(.3+.7*I))+")"); g.addColorStop(.4,"rgba(255,70,60,"+(m*.3*I)+")"); g.addColorStop(1,"rgba(255,53,94,0)"); cx.fillStyle=g; cx.beginPath(); cx.arc(x,y,r*3,0,6.2832); cx.fill(); }); }
  else if(k==="mar"){ for(let l=0;l<9;l++){ cx.beginPath(); const y0=H*(.28+l*.065); for(let x=0;x<=W;x+=12){ const y=y0+sn(x*.012+t*.5+l*.7)*H*.025*(1+.5*be+(sDepth/100))+sn(x*.027-t*.3+l)*H*.01; x?cx.lineTo(x,y):cx.moveTo(x,y); } cx.strokeStyle=l%2?COL.rose:COL.vivid; cx.globalAlpha=m*(.18+.4*(l/9))*(.4+.6*I); cx.lineWidth=1.2+1.4*be; cx.shadowColor=COL.vivid; cx.shadowBlur=PS.reduce?0:8; cx.stroke(); } }
  else if(k==="orbitas"){ for(let i=0;i<5;i++){ const rr=R*(.12+i*.1)*(1+.05*be), ang=t*(.25+.12*i)*(i%2?-1:1); cx.globalAlpha=m*.22; cx.strokeStyle=COL.rose; cx.lineWidth=1; cx.beginPath(); cx.ellipse(cxp,cyp,rr,rr*.55,0.5*i,0,6.2832); cx.stroke(); const x=cxp+Math.cos(ang)*rr*Math.cos(.5*i)-Math.sin(ang)*rr*.55*Math.sin(.5*i), y=cyp+Math.cos(ang)*rr*Math.sin(.5*i)+Math.sin(ang)*rr*.55*Math.cos(.5*i); cx.globalAlpha=m*(.5+.4*be); cx.fillStyle=COL.light; cx.shadowColor=COL.vivid; cx.shadowBlur=PS.reduce?0:14; cx.beginPath(); cx.arc(x,y,3+3*be,0,6.2832); cx.fill(); } }
  else if(k==="respiro"){ const e=.5+.5*sn(t*.45), r=R*(.22+.28*e)*(1+.1*be); const g=cx.createRadialGradient(cxp,cyp,r*.1,cxp,cyp,r*1.7); g.addColorStop(0,"rgba(255,112,153,"+(m*(.45+.2*be)*(.4+.6*I))+")"); g.addColorStop(.5,"rgba(255,53,94,"+(m*.25*I)+")"); g.addColorStop(1,"rgba(142,20,43,0)"); cx.fillStyle=g; cx.fillRect(0,0,W,H); }
  cx.restore(); }
function drawTunnel(W,H,I,rm,be,dt,ph){ const n=14, mx=Math.max(W,H)*.75; const sp=(PS.bpm/60)/n*sTs*.55*(PS.reduce?.35:1); if(!PS.paused) tunnelT+=dt*sp; const t=tunnelT;
  const ox=Math.sin(performance.now()/5200)*W*.05*rm, oy=Math.cos(performance.now()/6800)*H*.04*rm; cx.globalAlpha=visMix.tunel;
  for(let i=0;i<n;i++){ const z=((i/n)+t)%1, s=Math.pow(z,1.6+sDepth/100*1.4), r=Math.max(2,s*mx), x=W/2+ox*(1-z), y=H/2+oy*(1-z);
    const a=clamp((.1+.8*z)*(.35+.65*I)*(1+.35*be*z),0,1), col=z<.5?COL.deep:z<.8?COL.vivid:COL.rose; cx.strokeStyle=col; cx.globalAlpha=visMix.tunel*a; cx.lineWidth=1+5*z*(.5+I); cx.shadowColor=COL.vivid; cx.shadowBlur=PS.reduce?0:10*z*I; cx.beginPath(); if(PS.visual==="tunelq"){ cx.rect(x-r,y-r*.82,r*2,r*1.64); } else cx.ellipse(x,y,r,r*.82,0,0,6.2832); cx.stroke(); }
  if(PS.visual==="tunelz"||PS.visual==="tunelf"){ const lr=Math.min(W,H)*(.07+.05*be)*(PS.visual==="tunelf"?1.6:1); const g=cx.createRadialGradient(W/2+ox,H/2+oy,0,W/2+ox,H/2+oy,lr*3); g.addColorStop(0,"rgba(255,235,245,"+(.95*visMix.tunel)+")"); g.addColorStop(.3,"rgba(255,112,153,"+(.5*visMix.tunel)+")"); g.addColorStop(1,"rgba(255,53,94,0)"); cx.globalAlpha=1; cx.fillStyle=g; cx.beginPath(); cx.arc(W/2+ox,H/2+oy,lr*3,0,6.2832); cx.fill();
    if(PS.visual==="tunelf"&&phImg){ cx.save(); cx.beginPath(); cx.ellipse(W/2+ox,H/2+oy,lr,lr*.82,0,0,6.2832); cx.clip(); const s=blurred(phImg), w=s.width||phImg.width, hh=s.height||phImg.height, rr=Math.max(lr*2/w,lr*1.7/hh); cx.globalAlpha=.55+.4*be; cx.drawImage(s,W/2+ox-w*rr/2,H/2+oy-hh*rr/2,w*rr,hh*rr); cx.restore(); } }
  cx.shadowBlur=0; cx.globalAlpha=1; }
function hud(){ const ind=$("#plInd"), tm=$("#plTime"); if(!ind) return; let s=""; if(PS.role==="ctrl") s=PS.remoteOK?"conectadas":duo.peer?"esperando permissão…":"conectando…"; else if(PS.role==="recv") s=PS.remoteOK?"ela está controlando":duo.sid?(duo.peer?"aguardando você permitir":"esperando ela entrar"):""; else s=PS.paused?"pausado":((STYLES.find(x=>x[0]===PS.style)||[0,"ambient"])[1]); ind.textContent=s;
  if(timerEnd&&PS.role!=="ctrl"){ const left=Math.max(0,timerEnd-Date.now()); const m=Math.floor(left/60000), sc=Math.floor(left/1000)%60; tm.textContent=m+":"+String(sc).padStart(2,"0"); if(left<=0&&!PS._ending){ PS._ending=true; fadeEnd(); } } else tm.textContent=PS.bpm+" bpm"; }
function fadeEnd(){ PA.set({vol:0}); toast("sessão concluída"); setTimeout(()=>endSession(true),2200); }

/* ---------- painel ---------- */
function applyAudio(){ PS.bpm=clamp(Math.round(PS.bpm),60,90); PS.phones=true; const vol=PS.vol/100; PA.set({bpm:PS.bpm,style:PS.style,vol,spatial:PS.spatial,phones:PS.phones,depth:PS.depth/100}); }
let panelPend=false;
function buildPanel(){ const ae=document.activeElement; if(panel&&ae&&ae.tagName==="INPUT"&&ae.type==="text"&&panel.contains(ae)){ if(!panelPend){ panelPend=true; ae.addEventListener("blur",()=>{ panelPend=false; buildPanel(); },{once:true}); } return; } panel.innerHTML=""; const rec=PS.role==="recv", ctrl=PS.role==="ctrl";
  { const cl=h("button","pl-back","✕ fechar controles"); cl.onclick=()=>panel.classList.remove("open"); panel.append(cl); }
  if((rec||ctrl)&&PS.remoteOK){ const sb2=h("button",null,rec?"deixa eu te controlar?":"me controla agora?"); sb2.style.cssText="width:100%;margin:6px 0 10px;padding:14px;border:0;border-radius:99px;background:#e0102e;color:#fff;font:700 14px system-ui;letter-spacing:2px;box-shadow:0 0 18px #ff1f3d88"; sb2.onclick=()=>swapAsk(); panel.append(sb2); }
  if(!rec){ panel.append(h("div","pl-h","na tela"),chips(SRCS,PS.src,k=>{ PS.src=k; PS.line=""; nextLine(); if(ctrl) sendState(); buildPanel(); }));
    const ti=document.createElement("input"); ti.type="text"; ti.maxLength=80; ti.placeholder="escreve uma frase…"; ti.value=PS.text; ti.style.cssText="width:100%;margin:8px 0 4px;padding:12px;border-radius:12px;border:1px solid #ff709966;background:#12060c;color:#ffd5e6;font:16px system-ui"; ti.oninput=()=>{ PS.text=ti.value; if(PS.src==="frase"){ setLine(PS.text); if(ctrl) sendState(); } }; panel.append(ti);
    if(PS.src==="quente"){ panel.append(h("div","pl-h","trocar a cada"),chips([[0,"manual"],[5,"5s"],[9,"9s"],[15,"15s"],[30,"30s"],[60,"1min"]],PS.every,k=>{ PS.every=+k; lineNext=performance.now()+PS.every*1000; buildPanel(); }));
      const nb=h("div"); nb.style.cssText="display:flex;gap:8px;margin:8px 0"; const bp=h("button","pl-back","◀ anterior"), bn=h("button","pl-back","próxima ▶"); [bp,bn].forEach(b=>b.style.flex="1"); bp.onclick=()=>{ prevLine(); if(ctrl) sendState(); }; bn.onclick=()=>{ nextLine(); if(ctrl) sendState(); }; nb.append(bp,bn); panel.append(nb); }
    panel.append(rng("tamanho do texto",10,40,PS.fs,v=>v+"px",v=>{ PS.fs=v; if(ctrl) sendState(); }));
    panel.append(sw("eco repetido ao fundo",PS.echo,v=>{ PS.echo=v; if(ctrl) sendState(); }));
    panel.append(sw("foto escolhida na tela",PS.photo,v=>{ PS.photo=v; if(ctrl) sendState(); }));
    panel.append(h("div","pl-h","toque na tela"),chips(TOUCHES,PS.touch,k=>{ PS.touch=k; if(ctrl) sendState(); buildPanel(); })); }
  if(!rec){ panel.append(h("div","pl-h","ambiente"),chips(STYLES,PS.style,k=>{ PS.style=k; chg(); buildPanel(); }));
    panel.append(h("div","pl-h","visual"),chips(VIS,PS.visual,k=>{ PS.visual=k; if(ctrl) sendState(); buildPanel(); }));
    panel.append(rng("velocidade",60,90,PS.bpm,v=>v+" bpm",v=>{ PS.bpm=v; if(ctrl) PS.t0=Date.now(); chg(); }));
    panel.append(rng("intensidade visual",0,100,PS.intensity,v=>v+"%",v=>{ PS.intensity=Math.min(v,PS.cap); chg(); }));
    panel.append(rng("velocidade da animação",1,15,Math.round(PS.tspeed*10),v=>(v/10).toFixed(1)+"x",v=>{ PS.tspeed=v/10; if(ctrl) sendState(); }));
    panel.append(rng("profundidade",0,100,PS.depth,v=>v<34?"suave":v<67?"média":"imersiva",v=>{ PS.depth=v; chg(); })); }
  panel.append(rng(ctrl?"seu volume":"volume",0,100,PS.vol,v=>v+"%",v=>{ PS.vol=v; applyAudio(); }));
  if(rec||ctrl===false) panel.append(rng("limite de intensidade",10,100,PS.cap,v=>v+"%",v=>{ PS.cap=v; PS.intensity=Math.min(PS.intensity,v); }));
  panel.append(sw("efeito espacial",PS.spatial,v=>{ PS.spatial=v; applyAudio(); }));
  if(!ctrl&&!rec&&PS.mode==="help"&&PS.sub==="auto") panel.append(sw("transição automática",PS.autoTrans,v=>{ PS.autoTrans=v; }));
  { const sup=Haptics.supported(); panel.append(sw("vibração",PS.haptic&&sup,v=>{ PS.haptic=v; Haptics.enabled=v; },!sup,sup?"":"seu aparelho não permite vibração pelo navegador.")); }
  if(rec){ const rv=h("button","pl-back","retirar consentimento e encerrar"); rv.onclick=()=>endSession(true); panel.append(rv); } }
function closeChat(){ const o=document.getElementById("plChat"); if(!o) return; const v=document.getElementById("v-hot"); if(v&&v._pp){ v.classList.remove("on"); const bk=v.querySelector("[data-back]"); if(bk) bk.style.display=""; v._pp.insertBefore(v,v._ns||null); } o.remove(); }
function openChat(){ if(!stage||document.getElementById("plChat")) return; const v=document.getElementById("v-hot"); if(!v) return; const o=h("div"); o.id="plChat"; o.style.cssText="position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;z-index:9998;display:flex;flex-direction:column;background:rgba(5,0,3,.82);backdrop-filter:blur(3px)";
  const x=h("button",null,"✕ voltar pra animação"); x.style.cssText="margin:calc(env(safe-area-inset-top,0px) + 8px) 12px 6px;padding:12px;border:1px solid #ff1f3d;border-radius:99px;background:#12060c;color:#fff;font:600 12px system-ui;letter-spacing:2px;flex:none"; x.onclick=closeChat; const box=h("div"); box.style.cssText="flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;position:relative"; o.append(x,box);
  v._pp=v.parentNode; v._ns=v.nextSibling; box.append(v); v.classList.add("on"); const bk=v.querySelector("[data-back]"); if(bk) bk.style.display="none"; stage.append(o);
  if(!window.B.loaded.hot){ window.B.loaded.hot=true; try{ window.B.LOADERS.hot(); }catch(e){} } setTimeout(()=>{ box.scrollTop=box.scrollHeight; },400); }

/* ---------- sinais: feedback entre as duas + botão de pressão + tela apagada ---------- */
const SIGS=["isso, assim","tá mt bom","calma","eu vou jaja","eu vou agora","eu tô gozando","gozei caralho","te amo"];
let sigEl=null, pressMine=0, pressHeld=false, pressRemote=0, pressRemoteAt=0, lastTickAt=0, lastSend=0, sigSm=0;
function sigSend(ev,pl){ if(duo.ch&&duo.peer){ try{ duo.ch.send({type:"broadcast",event:ev,payload:pl}); }catch(e){} } }
function sigShow(t){ if(!stage) return; const d=h("div",null,t); d.style.cssText="position:absolute;left:0;right:0;top:34%;text-align:center;z-index:9997;pointer-events:none;font:italic 600 30px/1.2 Georgia,serif;color:#fff;text-shadow:0 0 18px #ff1f3d,0 0 40px #ff1f3d;padding:0 20px;animation:plSig 2.6s ease-out forwards"; if(!document.getElementById("plSigCss")){ const c=document.createElement("style"); c.id="plSigCss"; c.textContent="@keyframes plSig{0%{opacity:0;transform:scale(.8)}12%{opacity:1;transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:translateY(-30px)}}"; document.head.append(c); } stage.append(d); setTimeout(()=>d.remove(),2700); Haptics.tap(t==="calma"?1:3); }
function onSig(p){ if(p&&p.t) sigShow(p.t); }
function onPress(p){ pressRemote=clamp((p&&p.v)||0,0,1); pressRemoteAt=performance.now(); }
function pressTick(now){ if(pressRemote>0&&now-pressRemoteAt>900) pressRemote=0;
  if(pressHeld){ pressMine=Math.min(1,pressMine+.0028); } else pressMine=Math.max(0,pressMine-.012);
  if(now-lastSend>140&&(pressHeld||pressMine>0)){ lastSend=now; sigSend("press",{v:pressMine}); if(sigEl){ const f=sigEl.querySelector(".pp i"); if(f) f.style.width=(pressMine*100)+"%"; } }
  const v=Math.max(pressRemote,0); if(v>.02&&now-lastTickAt>(900-780*v)){ lastTickAt=now; Haptics.tap(v>.66?3:v>.33?2:1); } }
function drawPress(W,H,dt){ sigSm+=(Math.max(pressRemote,pressMine*.6)-sigSm)*Math.min(1,dt*6); if(sigSm<.02) return; const v=sigSm, be=bEnv(phaseNow()); const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*(.45-.2*v),W/2,H/2,Math.max(W,H)*.75); g.addColorStop(0,"rgba(255,31,61,0)"); g.addColorStop(1,"rgba(255,31,61,"+(.15+.6*v*(.7+.3*be))+")"); cx.fillStyle=g; cx.fillRect(0,0,W,H); }
function sigToggle(){ if(sigEl){ sigEl.remove(); sigEl=null; return; } if(!stage) return; const d=h("div"); d.style.cssText="position:absolute;left:0;right:0;bottom:0;z-index:9996;background:#12060cf2;backdrop-filter:blur(8px);border-top:1px solid #ff1f3d;padding:12px 12px calc(env(safe-area-inset-bottom,0px) + 12px)"; sigEl=d;
  const pp=h("div","pp"); pp.style.cssText="position:relative;height:64px;border-radius:99px;border:1px solid #ff1f3d;overflow:hidden;margin-bottom:10px;touch-action:none;user-select:none;-webkit-user-select:none;display:grid;place-items:center;color:#fff;font:700 13px system-ui;letter-spacing:3px"; const fill=h("i"); fill.style.cssText="position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#8e142b,#ff1f3d)"; const lb=h("span",null,"SEGURA PRA ELA SENTIR"); lb.style.position="relative"; pp.append(fill,lb);
  pp.addEventListener("pointerdown",e=>{ e.preventDefault(); pressHeld=true; try{ pp.setPointerCapture(e.pointerId); }catch(x){} }); ["pointerup","pointercancel"].forEach(ev=>pp.addEventListener(ev,()=>{ pressHeld=false; })); d.append(pp);
  const g=h("div"); g.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:8px"; SIGS.forEach(t=>{ const b=h("button",null,t); b.style.cssText="padding:13px 6px;border:1px solid #ff355e88;border-radius:14px;background:#2a0a17;color:#fff;font:600 13px system-ui"; if(t==="gozei caralho"||t==="eu tô gozando") b.style.background="#8e142b"; b.onclick=()=>{ if(!duo.peer){ toast("sem ela conectada"); return; } sigSend("sig",{t}); toast("enviado: "+t); }; g.append(b); }); d.append(g);
  const row=h("div"); row.style.cssText="display:flex;gap:8px;margin-top:10px"; const dk=h("button",null,"apagar a tela (só som)"); dk.style.cssText="flex:2;padding:12px;border:0;border-radius:99px;background:#e0102e;color:#fff;font:700 12px system-ui;letter-spacing:1px"; dk.onclick=()=>darkOn(); const cl=h("button",null,"fechar"); cl.style.cssText="flex:1;padding:12px;border:1px solid #ff709966;border-radius:99px;background:transparent;color:#ffd5e6;font:600 12px system-ui"; cl.onclick=()=>sigToggle(); row.append(dk,cl); d.append(row); stage.append(d); }
function darkOn(){ if(!stage) return; if(sigEl) sigToggle(); PS.dark=true; const o=h("div"); o.id="plDark"; o.style.cssText="position:absolute;inset:0;z-index:9995;background:#000;touch-action:none"; const sun=h("button",null,"☀"); sun.style.cssText="position:absolute;right:16px;top:calc(env(safe-area-inset-top,0px) + 14px);width:48px;height:48px;border-radius:50%;border:1px solid #ffffff22;background:#000;color:#ffffff44;font-size:20px"; sun.onclick=()=>darkOff(); const hint=h("div",null,"só som · segura em qualquer lugar pra ela sentir"); hint.style.cssText="position:absolute;left:0;right:0;bottom:34px;text-align:center;font:300 11px system-ui;letter-spacing:3px;color:#ffffff33;text-transform:uppercase;pointer-events:none"; o.append(sun,hint);
  o.addEventListener("pointerdown",e=>{ if(e.target===sun) return; pressHeld=true; }); ["pointerup","pointercancel"].forEach(ev=>o.addEventListener(ev,()=>{ pressHeld=false; })); stage.append(o); }
function darkOff(){ PS.dark=false; const o=document.getElementById("plDark"); if(o) o.remove(); lastT=performance.now(); }
function pauseToggle(){ PS.paused=!PS.paused; if(PS.paused) PA.pause(); else PA.resume(); const b=$("#plPause"); if(b) b.textContent=PS.paused?"▶":"❚❚"; if(PS.role==="ctrl") sendState(); }
let rampT=null; function ramp_old(){ clearInterval(rampT); const from=PS.bpm, to=Math.min(160,from+20), t0=Date.now(); rampT=setInterval(()=>{ const p=Math.min(1,(Date.now()-t0)/90000); PS.bpm=Math.round(from+(to-from)*p); if(PS.role==="ctrl"){ PS.t0=Date.now(); sendState(); } applyAudio(); if(p>=1) clearInterval(rampT); buildPanel(); },5000); toast("subindo devagar"); }

/* ---------- guia automático ---------- */
let guideT=null,guideStart=0;
function guideReset(){ guideStart=Date.now(); }
function guideRun(){ clearInterval(guideT); guideStart=Date.now(); const lo=PS.bpm; guideT=setInterval(()=>{ if(PS.paused) return; const tot=10*60000, p=clamp((Date.now()-guideStart)/tot,0,1), cap=PS.cap/100; const bp=Math.round(clamp(lo+(Math.min(90,lo+18)-lo)*Math.sin(p*3.1416*.5),60,90)); PS.bpm=bp; PS.intensity=Math.round(clamp(30+(PS.cap-30)*p,10,PS.cap));
    if(PS.autoTrans&&p>.33&&p<.34+.02&&PS.style==="ambient") PS.style="triphop"; if(PS.autoTrans&&p>.66&&p<.68&&PS.style==="triphop") PS.style="rnb"; applyAudio(); buildPanel(); },20000); }

/* ---------- sessão local ---------- */
function startSession(role){ PS.role=role; PS.paused=false; PS._ending=false; PS.remoteOK=false; PS.listen=true; if(!PS._hi){ PS._hi=1; PS.haptic=Haptics.supported(); } Haptics.enabled=PS.haptic&&Haptics.supported(); PS.intensity=Math.min(PS.intensity,PS.cap);
  if(!PA.init()){ toast("seu navegador não toca áudio"); return false; } applyAudio(); PA.start(); PS.t0=Date.now(); timerEnd=PS.minutes&&role!=="ctrl"?Date.now()+PS.minutes*60000:0; openStage(); if(role==="auto") guideRun(); return true; }
function endSession(notify){ clearInterval(guideT); clearInterval(rampT); if(duo.ch&&notify) { try{ duo.ch.send({type:"broadcast",event:"end",payload:{by:S.me}}); }catch(e){} }
  if(duo.sid&&notify) setInv({status:"ended"}); duoClose(); PA.stop(); closeStage(); PS.role="solo"; PS.remoteOK=false; PS.allowed=false; timerEnd=0; step="home"; try{ if(S.view==="pulse") render(); }catch(e){} }

/* ---------- BELE DUO (código de pareamento) ---------- */
const duo={ sid:null, ch:null, off:0, peer:false, role:null };
const INV="pulse_inv";
async function rdInv(){ const {data}=await sb.from("games").select("*").eq("id",INV).maybeSingle(); S.games[INV]=data?data.state:null; return S.games[INV]; }
async function setInv(patch){ const cur=(await rdInv())||{}; const st=Object.assign({},cur,patch,{upd:Date.now()}); S.games[INV]=st; await sb.from("games").upsert({id:INV,state:st,updated_at:new Date().toISOString()}); }
const mkCode=()=>{ const a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let c=""; for(let i=0;i<6;i++) c+=a[Math.floor(Math.random()*a.length)]; return c; };
async function duoGenerate(){ if(!S.partner){ toast("sem parceira conectada"); return; } const code=mkCode(), sid=Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)+Date.now().toString(36);
  await setInv({code,sid,recv:S.me,ctrl:null,status:"waiting",at:Date.now()}); PS.allowed=false; PS.mode="help"; PS.sub="duo"; if(!startSession("recv")) return; PA.stop(); duoOpen(sid,"recv"); showCode(code); }
async function duoJoin(raw){ const code=String(raw||"").toUpperCase().replace(/[^A-Z0-9]/g,""); if(code.length<6){ toast("cola o código de 6 letras"); return; }
  const inv=await rdInv(); if(!inv||!["waiting","linked"].includes(inv.status)||String(inv.code)!==code||inv.recv===S.me||Date.now()-inv.at>45*60000){ toast("código não confere ou expirou"); return; }
  await setInv({status:"linked",ctrl:S.me}); PS.allowed=false; PS.mode="help"; PS.sub="duo"; if(!startSession("ctrl")) return; duoOpen(inv.sid,"ctrl"); toast("conectando…"); }
function showCode(code){ if(!stage) return; hideCode(); const c=h("div","pl-codebox"); c.id="plCode"; c.innerHTML=`<small>código</small><b></b><em>toque pra copiar</em>`; c.querySelector("b").textContent=code; c.onclick=()=>{ try{ navigator.clipboard.writeText(code); toast("copiado"); }catch(e){ toast(code); } }; stage.append(c); }
function hideCode(){ const c=$("#plCode"); if(c) c.remove(); }
function consentCard(name){ const old=$(".pl-inv"); if(old) old.remove(); const b=h("div","pl-inv"); b.innerHTML=`<b></b> quer controlar o ritmo, a música e os efeitos no seu celular. você permite? dá pra retirar a qualquer momento.`; b.querySelector("b").textContent=name||"ela"; const r=h("div"); const n=h("button",null,"negar"), y=h("button","y","permitir");
  n.onclick=()=>{ b.remove(); try{ duo.ch.send({type:"broadcast",event:"consent",payload:{ok:false}}); }catch(e){} endSession(true); };
  y.onclick=()=>{ b.remove(); PS.allowed=true; PS.remoteOK=true; hideCode(); PA.start(); applyAudio(); PS.t0=Date.now(); try{ duo.ch.send({type:"broadcast",event:"consent",payload:{ok:true}}); }catch(e){} buildPanel(); };
  r.append(n,y); b.append(r); (stage||document.body).append(b); }
function duoOpen(sid,role){ duo.sid=sid; duo.role=role; duo.peer=false;
  const ch=duo.ch=sb.channel("pulse-"+sid,{config:{broadcast:{self:false,ack:false},presence:{key:S.me}}});
  ch.on("broadcast",{event:"state"},({payload})=>onState(payload))
    .on("broadcast",{event:"end"},()=>{ toast("sessão encerrada"); endLocal(); })
    .on("broadcast",{event:"sig"},({payload})=>onSig(payload))
    .on("broadcast",{event:"press"},({payload})=>onPress(payload))
    .on("broadcast",{event:"swapreq"},()=>swapCard())
    .on("broadcast",{event:"swapok"},()=>doSwap())
    .on("broadcast",{event:"swapno"},()=>toast("ela não quis trocar agora"))
    .on("broadcast",{event:"consent"},({payload})=>{ if(duo.role!=="ctrl") return; if(payload&&payload.ok){ PS.allowed=true; PS.remoteOK=true; toast("conectadas"); sendState(); } else { toast("ela não permitiu"); endLocal(); } })
    .on("broadcast",{event:"ping"},({payload})=>ch.send({type:"broadcast",event:"pong",payload:{c0:payload.c0,r:Date.now()}}))
    .on("broadcast",{event:"pong"},({payload})=>{ const rtt=Date.now()-payload.c0; duo.off=(payload.r+rtt/2)-Date.now(); })
    .on("presence",{event:"sync"},()=>{ const peer=Object.keys(ch.presenceState()||{}).some(k=>k!==S.me); const was=duo.peer; duo.peer=peer;
      if(peer&&!was){ if(duo.role==="recv"){ ch.send({type:"broadcast",event:"ping",payload:{c0:Date.now()}}); if(!PS.allowed) consentCard(nameOf(S.partner)); else ch.send({type:"broadcast",event:"consent",payload:{ok:true}}); } }
      if(!peer&&was){ PS.remoteOK=false; toast("conexão interrompida"); if(duo.role==="recv"){ PS.allowed=false; } } })
    .subscribe(st=>{ if(st==="SUBSCRIBED") ch.track({role,at:Date.now()}); if(st==="CHANNEL_ERROR"||st==="TIMED_OUT") toast("conexão instável"); });
  clearInterval(duo.pt); duo.pt=setInterval(()=>{ if(duo.ch&&duo.peer) duo.ch.send({type:"broadcast",event:"ping",payload:{c0:Date.now()}}); },15000); }
function duoClose(){ clearInterval(duo.pt); if(duo.ch){ try{ duo.ch.untrack(); sb.removeChannel(duo.ch); }catch(e){} } duo.ch=null; duo.sid=null; duo.peer=false; const o=$(".pl-inv"); if(o) o.remove(); }
function endLocal(){ clearInterval(guideT); clearInterval(rampT); duoClose(); PA.stop(); closeStage(); PS.role="solo"; PS.remoteOK=false; PS.allowed=false; timerEnd=0; step="home"; try{ if(S.view==="pulse") render(); }catch(e){} }
let sendT=null; function sendState(){ if(!duo.ch||!duo.peer||!PS.allowed) return; clearTimeout(sendT); sendT=setTimeout(()=>{ duo.ch.send({type:"broadcast",event:"state",payload:{bpm:PS.bpm,style:PS.style,visual:PS.visual,intensity:PS.intensity,depth:PS.depth,tspeed:PS.tspeed,paused:PS.paused,t0:PS.t0,line:PS.line,touch:PS.touch,fs:PS.fs,echo:PS.echo,photo:PS.photo,pick:PS.pick,ts:Date.now()}}); },70); }
function swapAsk(){ if(!duo.ch||!duo.peer||!PS.remoteOK){ toast("conecta primeiro"); return; } try{ duo.ch.send({type:"broadcast",event:"swapreq",payload:{}}); toast("pedido de troca enviado"); }catch(e){} }
function swapCard(){ const old=$(".pl-inv"); if(old) old.remove(); const b=h("div","pl-inv"); const toCtrl=duo.role==="recv"; b.innerHTML=toCtrl?`<b></b> pediu: <u>deixa eu te controlar?</u> você passa a controlar e ela recebe som e ritmo.`:`<b></b> pediu: <u>deixa eu te controlar?</u> ela passa a controlar o ritmo, a música e os efeitos no seu celular.`; b.querySelector("b").textContent=nameOf(S.partner)||"ela"; const r=h("div"); const n=h("button",null,"agora não"); const y=h("button","y"); y.style.cssText="position:relative;overflow:hidden;flex:2;touch-action:none;user-select:none;-webkit-user-select:none"; const fill=h("i"); fill.style.cssText="position:absolute;left:0;top:0;bottom:0;width:0;background:#ff355e;opacity:.85"; const lb=h("span",null,"segure 4s pra permitir"); lb.style.cssText="position:relative"; y.append(fill,lb);
  n.onclick=()=>{ b.remove(); try{ duo.ch.send({type:"broadcast",event:"swapno",payload:{}}); }catch(e){} };
  let t0=0,rf=0; const done=()=>{ cancelAnimationFrame(rf); b.remove(); try{ duo.ch.send({type:"broadcast",event:"swapok",payload:{}}); }catch(e){} doSwap(); };
  const tick=()=>{ const k=Math.min(1,(performance.now()-t0)/4000); fill.style.width=(k*100)+"%"; if(k>=1){ t0=0; done(); } else rf=requestAnimationFrame(tick); };
  const down=e=>{ e.preventDefault(); if(t0) return; t0=performance.now(); try{ if(navigator.vibrate) navigator.vibrate(15); }catch(x){} rf=requestAnimationFrame(tick); };
  const up=()=>{ if(!t0) return; t0=0; cancelAnimationFrame(rf); fill.style.transition="width .25s"; fill.style.width="0"; setTimeout(()=>{ fill.style.transition=""; },300); };
  y.addEventListener("pointerdown",down); ["pointerup","pointercancel","pointerleave"].forEach(ev=>y.addEventListener(ev,up));
  r.append(n,y); b.append(r); (stage||document.body).append(b); }
function doSwap(){ if(!duo.ch||(duo.role!=="ctrl"&&duo.role!=="recv")) return; const nr=duo.role==="ctrl"?"recv":"ctrl"; duo.role=nr; PS.role=nr; PS.allowed=true; PS.remoteOK=true; PS.paused=false; PS.listen=true; PS.t0=Date.now(); timerEnd=0;
  PA.start(); applyAudio(); if(nr==="ctrl") setTimeout(()=>PA.alignTo(PS.t0,0),250);
  const o=$(".pl-inv"); if(o) o.remove(); buildPanel(); hud(); toast(nr==="ctrl"?"agora você controla":"agora você recebe"); if(nr==="ctrl") setTimeout(sendState,300); }
let lastSt=null; PA.afterGlide=()=>{ if(duo.role==="recv"&&lastSt) PA.alignTo(lastSt.t0,duo.off); else if(PS.role==="ctrl"&&PS.listen) PA.alignTo(PS.t0,0); };
function onState(p){ if(duo.role!=="recv"||!p||!PS.allowed) return; const was=PS.paused;
  PS.bpm=clamp(p.bpm,60,90); PS.style=p.style; PS.visual=p.visual; PS.intensity=Math.min(p.intensity,PS.cap); PS.depth=p.depth; PS.tspeed=p.tspeed; if(p.line!==undefined&&p.line!==PS.line){ PS.line=p.line||""; PS.lineAt=performance.now(); } if(p.touch) PS.touch=p.touch; if(p.fs) PS.fs=p.fs; if(p.echo!==undefined) PS.echo=p.echo; if(p.photo!==undefined) PS.photo=p.photo; if(p.pick!==undefined) PS.pick=p.pick; lastSt=p;
  if(p.paused&&!was){ PS.paused=true; PA.pause(); } else if(!p.paused&&was){ PS.paused=false; PA.resume(); }
  applyAudio(); PA.alignTo(p.t0,duo.off); }
if(window.BeleGames){ const r=window.BeleGames.render; window.BeleGames.render=v=>{ r&&r(v); if(v==="pulse") render(); }; }
window.B.LOADERS.pulse=()=>{ step="home"; render(); };
window.BelePulse={open:()=>go("pulse"),state:PS,dbg:{photos:l=>{ PS.pick=l[0]; }}};
})();
