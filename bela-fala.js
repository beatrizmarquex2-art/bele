/* ======== BELE · pensamentos em balão na cena (Bê, Cacá e Beto) ======== */
(function(){
const {S,el,go,roleOf}=window.B;
const BE=[["💭 mereço fotinha?","merece"],["💭 vamos pro chat quente?","hot"],["💭 goza pra mim lá no quarto","segredo"],["💭 queria uma fotinha sua…","merece"],["💬 chegou uma msg","hot"],["💬 1 nova mensagem","hot"]];
const DG=[["💭 vamos fazer um desenho?","desenho"],["💭 ouvir música juntas?","jam"],["💭 monta um quebra-cabeça?","puzzle"],["💭 escreve no diário hoje?","diario"],["💭 deixa um recado na geladeira?","recados"],["💭 acha os pares comigo?","memoria"],["💭 manda uma cartinha pra ela?","correio"],["💭 responde a pergunta do dia?","dia"],["💭 escreve no diário hoje?","diario"],["💭 vamos ver um filme no cinema?","cinema"],["💭 e se a gente trocasse de look?","avatar"],["💭 bora escolher um filme juntas?","cinema"],["💭 que tal mexer no avatar de vocês?","avatar"]];
const css=document.createElement("style"); css.textContent=`
.scene{position:relative}
#casitaPlus{display:none!important}
.belaBn{position:absolute;transform:translate(-50%,-100%);margin-top:-16px;display:flex;align-items:center;gap:8px;padding:9px 18px;background:var(--paper);border:3px solid var(--pink);border-radius:999px;box-shadow:0 4px 0 var(--deep);color:var(--black);font:600 13px var(--px);cursor:pointer;z-index:5;animation:belaIn .5s ease-out;white-space:nowrap}
.belaBn:before,.belaBn:after{content:"";position:absolute;border-radius:50%;background:var(--paper);border:3px solid var(--pink)}
.belaBn:before{width:10px;height:10px;left:calc(50% - 4px);bottom:-19px}.belaBn:after{width:5px;height:5px;left:calc(50% - 13px);bottom:-27px;border-width:2px}
.belaBn i{font-style:normal;color:var(--hot);font-size:15px;animation:belaArr 1s ease-in-out infinite}
@keyframes belaIn{from{opacity:0;transform:translate(-50%,-90%) scale(.85)}to{opacity:1;transform:translate(-50%,-100%)}}
@keyframes belaArr{50%{transform:translateX(4px)}}
.belaRed{padding:6px 12px!important;border-color:#ff1f3d!important;background:#12010f!important;color:#ff6b7f!important;box-shadow:0 0 14px #ff1f3d88!important;font-size:18px!important}
.belaRed:before,.belaRed:after{background:#12010f!important;border-color:#ff1f3d!important}
.belaOpen{white-space:normal!important;max-width:78%!important;font:500 11px/1.45 var(--px)!important;color:#fff!important;text-shadow:none!important;text-align:center}
.fraseOv{position:fixed;inset:0;z-index:90;background:#000c;display:flex;align-items:center;justify-content:center;padding:24px;animation:belaIn2 .3s}
@keyframes belaIn2{from{opacity:0}to{opacity:1}}
.fraseOv .fc{max-width:340px;width:100%;border:1px solid #ff1f3d;background:#0a0102;padding:34px 22px 22px;text-align:center;color:#ffe4e8;font:italic 500 21px/1.45 Georgia,serif;text-shadow:0 0 8px #ff1f3d77;box-shadow:0 0 30px #ff1f3d55}
.fraseOv .fc small{display:block;margin-top:20px;font:600 10px system-ui;letter-spacing:5px;text-transform:uppercase;color:#ff1f3d;font-style:normal;text-shadow:none}
.fraseOv .go{margin:22px auto 0;width:max-content;padding:12px 26px;border:1px solid #ff1f3d;border-radius:2px;color:#fff;font:600 12px system-ui;letter-spacing:4px;text-transform:uppercase;cursor:pointer;font-style:normal;text-shadow:none}
.dgCorner{position:fixed;left:8px;bottom:calc(var(--nav) + env(safe-area-inset-bottom,0px) + 14px);z-index:40;display:flex;flex-direction:column;align-items:flex-start;gap:30px;cursor:pointer;animation:dgIn .5s ease-out}
.dgCorner img{width:54px;image-rendering:pixelated}.dgE{font-size:36px}
.dgCorner .dgB{position:relative;transform:none;margin:0;left:0;animation:none;max-width:78vw;white-space:normal}
.dgCorner .dgB:before{left:22px}.dgCorner .dgB:after{left:12px}
@keyframes dgIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
`; document.head.append(css);
let cur=null, hideT=null, getPos=null; let nextCorner=Date.now()+(50+Math.random()*70)*1000;
const t0=Date.now(); let nextBe=Date.now()+(40+Math.random()*80)*1000, nextDg=Date.now()+(60+Math.random()*90)*1000;
function hide(){ if(cur){ cur.remove(); cur=null; } clearTimeout(hideT); getPos=null; }
function place(){ if(!cur||!getPos) return; const cv=document.getElementById("sceneCanvas"); const p=getPos(); if(!cv||!p) return; const k=cv.clientWidth/p.W; const w=cur.offsetWidth, W=cur.parentNode.clientWidth; let L=cv.offsetLeft+p.x*k; L=Math.max(w/2+6,Math.min(L,W-w/2-6)); cur.style.left=L+"px"; cur.style.top=(cv.offsetTop+p.y*k)+"px"; }
function show(m,gp){ const sc=document.querySelector(".box.scene"); if(!sc||cur) return; const b=el("div","belaBn"); b.innerHTML=`<span>${m[0]}</span><i>➜</i>`; b.onclick=()=>{ hide(); goTo(m[1]); }; sc.append(b); cur=b; getPos=gp; place(); hideT=setTimeout(hide,5500); }

/* cachorro no cantinho quando estão em outras abas */
let cd=null, cdT=null;
function cornerHide(){ if(cd){ cd.remove(); cd=null; } clearTimeout(cdT); }
function cornerShow(){ if(cd) return; const sp=window.BeleScene&&window.BeleScene.sprites&&window.BeleScene.sprites(); const i=Math.floor(Math.random()*2); const k=["caca","beto"][i]; let src=""; try{ const c=sp&&sp[k]&&(sp[k].sit||sp[k].happy); if(c&&c.toDataURL) src=c.toDataURL(); }catch(e){}
  const m=DG[Math.floor(Math.random()*DG.length)]; const w=el("div","dgCorner"); w.innerHTML=`<div class="belaBn dgB"><span>${m[0]}</span><i>➜</i></div>${src?`<img src="${src}" alt="">`:`<span class="dgE">🐶</span>`}`; w.onclick=()=>{ cornerHide(); goTo(m[1]); }; document.body.append(w); cd=w; cdT=setTimeout(cornerHide,5500); }
const NOV=[["💭 ligue a tv","tv"],["💭 vamos ler um livro da bê?","livro"],["💭 você quer agora? teste o novo jogo sensorial","pulse"],["💭 avatar atualizado, tira minha roupa?","avatar"]];
DG.push(...NOV);
const goTo=t=>{ if(t==="tv"){ try{ window.BeleTV.open(); }catch(e){ go("casa"); } return; } if(t==="livro"){ try{ window.BeleEstante.open(); }catch(e){ go("casa"); } return; } if(t==="cinema"){ try{ window.BelePrem.OPEN.cin(); return; }catch(e){ go("casa"); return; } } go(t); };
async function showBe(openNow){ let list=[]; try{ const {data}=await window.B.sb.from("games").select("*").eq("id","sn_falas").maybeSingle(); list=((data&&data.state&&data.state.be)||[]).map(x=>x.t); }catch(e){}
  const headPos=()=>{ const h=BS()&&BS().head&&BS().head(); return h&&{x:h.x,y:h.y-2,W:h.W}; };
  if(!list.length){ show(BE[Math.floor(Math.random()*BE.length)],headPos); return; }
  const phrase=list[Math.floor(Math.random()*list.length)];
  show(["💭 ...",null],headPos); if(!cur) return; cur.classList.add("belaRed"); cur.querySelector("i").remove(); const openIt=()=>{ clearTimeout(hideT); cur.classList.add("belaOpen"); cur.innerHTML=`<span></span><i>➜</i>`; cur.firstChild.textContent=phrase; cur.onclick=()=>{ hide(); go("segredo"); }; place(); hideT=setTimeout(hide,15000); }; cur.onclick=openIt; if(openNow) openIt(); }
const BS=()=>window.BeleScene;
window.addEventListener("bele-checkin",()=>{ if(!S.me||roleOf(S.me)!=="leticia") return; setTimeout(()=>{ hide(); showBe(true); },900); });
setInterval(()=>{ place(); },300);
setInterval(()=>{ if(!S.me) return; const now=Date.now(); if(S.view!=="casa"){ hide(); if(!cd&&!document.querySelector("#app.hidden")&&now>=nextCorner&&!/^(hot|chat)$/.test(S.view||"")){ nextCorner=now+(2+Math.random()*3)*60000; cornerShow(); } return; } cornerHide(); if(cur) return;
  if(roleOf(S.me)==="leticia"&&now>=nextBe){ nextBe=now+(4+Math.random()*4)*60000; nextDg=Math.max(nextDg,now+60000); showBe(); return; }
  if(now>=nextDg){ nextDg=now+(3+Math.random()*3)*60000; const i=Math.floor(Math.random()*2); show(DG[Math.floor(Math.random()*DG.length)],()=>{ const d=BS()&&BS().dogs&&BS().dogs()[i]; return d&&{x:d.x,y:d.y-14,W:200}; }); } },5000);

/* novidades: ao entrar no app, os cachorros sugerem as coisas novas (1 por vez, espaçadas) */
(function(){ let k=0; const t=setInterval(()=>{ try{ if(!S.me||document.getElementById("app").classList.contains("hidden")) return; if(S.view!=="casa"||cur) return; if(k===0&&!window.__novT){ window.__novT=Date.now(); } if(Date.now()-window.__novT<8000+k*45000) return; const m=NOV[k++]; const i=Math.floor(Math.random()*2); show(m,()=>{ const d=BS()&&BS().dogs&&BS().dogs()[i]; return d&&{x:d.x,y:d.y-14,W:200}; }); if(k>=NOV.length) clearInterval(t); }catch(e){} },3000); })();
})();