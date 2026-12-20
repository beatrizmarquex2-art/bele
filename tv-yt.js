/* ======== BELE · tv-yt: a TV da casinha (canais de youtube, aleatório, continua tocando enquanto vocês navegam) ========
   Toca na TV da casinha. ◀ ▶ trocam de canal (chuvisco). Playlists tocam em modo aleatório. Ao fechar a TV ela continua tocando
   num mini-player; ✕ no mini-player desliga. Lista de canais compartilhada das duas (games "tv_nos"). */
(function(){
"use strict";
const B=window.B; if(!B) return; const {sb,el,toast}=B;
const ID="tv_nos", LS="bele_tv_nos", SH="bele_tv_shuf";
const ytId=u=>{ u=String(u||"").trim(); const m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/|v\/)|music\.youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/); return m?m[1]:(/^[A-Za-z0-9_-]{11}$/.test(u)?u:null); };
const ytRef=u=>{ u=String(u||"").trim(); const m=u.match(/[?&]list=([A-Za-z0-9_-]+)/); const v=ytId(u); if(m&&(/\/playlist/.test(u)||!v)) return {pl:m[1]}; return v?{v}:null; };
const DEFAULT=[
 {name:"🏰 Disney",srcs:[{pl:"PLrkZ_QX_C0GBGXvuVuVVKnl89LroSBhva"}]},
 {name:"🎤 RBD",srcs:[{pl:"PLl5yRiMahWWFXrDLoZOlZkfRbFzh78DqG"},{pl:"PLwk8kEeAD-Q_pJQvSo4ORaFwB-FGvmBIK"}]},
 {name:"🔥 Reggaeton",srcs:[{pl:"PLGQ8pTmtKE3LEy0h9NrVfci89psGTCQH6"},{pl:"PLiZLXoN6S5-zurB6ubBsyYge9qOMdESKq"}]},
 {name:"💌 pra Lê",srcs:[{vs:["v_nKtedCqg0","xVYeCaE_IV4","ICimbh8uoho","p16mOVm81O4"]}]}];   /* canais que já nascem na TV: srcs = playlist {pl}, vídeo {v} ou vários vídeos em sequência {vs} */
let ST=null, ch=0, sub=0, ov=null, scr=null, nz=null, dyn=null, frame=null, player=null, dock=null, apiP=null, on=false;
let shuf=true; try{ shuf=localStorage.getItem(SH)!=="0"; }catch(e){}
async function load(){ let st=null; try{ const {data,error}=await sb.from("games").select("*").eq("id",ID).maybeSingle(); if(!error&&data&&data.state) st=data.state; }catch(e){} if(!st){ try{ st=JSON.parse(localStorage.getItem(LS)||"null"); }catch(e){} }
  ST=Object.assign({list:[]},st||{}); ST.list.forEach(c=>{ if(!c.srcs) c.srcs=[c.pl?{pl:c.pl}:{v:c.v}]; }); if(!ST.list.length) ST.list=DEFAULT.map((d,i)=>Object.assign({id:"d"+i},d)); }
let saveT=null; function save(){ try{ localStorage.setItem(LS,JSON.stringify(ST)); }catch(e){} clearTimeout(saveT); saveT=setTimeout(()=>{ try{ sb.from("games").upsert({id:ID,state:ST,updated_at:new Date().toISOString()}).then(()=>{},()=>{}); }catch(e){} },500); }
const srcUrl=s=>{ const q="autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin="+encodeURIComponent(location.origin); if(s.pl) return "https://www.youtube-nocookie.com/embed/videoseries?list="+s.pl+"&"+q; if(s.vs) return "https://www.youtube-nocookie.com/embed/"+s.vs[0]+"?"+q+(s.vs.length>1?"&playlist="+s.vs.slice(1).join(","):""); return "https://www.youtube-nocookie.com/embed/"+s.v+"?"+q; };
function loadAPI(){ if(apiP) return apiP; apiP=new Promise(res=>{ if(window.YT&&window.YT.Player) return res(); const prev=window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady=()=>{ try{ prev&&prev(); }catch(e){} res(); }; const s=document.createElement("script"); s.src="https://www.youtube.com/iframe_api"; s.onerror=()=>res(); document.head.append(s); setTimeout(res,8000); }); return apiP; }

const css=document.createElement("style"); css.textContent=`
#tvov{position:fixed;inset:0;z-index:9000;background:rgba(14,6,12,.94);display:flex;flex-direction:column;align-items:center;gap:12px;padding:14px;overflow:auto;color:#fff}
#tvov .tvbody{width:min(560px,100%);background:#3a2433;border:4px solid #1a0d15;border-radius:22px;padding:14px 14px 10px;box-shadow:0 8px 0 #1a0d15,inset 0 0 0 3px #5a3a4e}
#tvov .tvscr{position:relative;width:100%;aspect-ratio:16/9;background:#05030a;border-radius:14px;overflow:hidden;border:3px solid #120a10}
#tvov .tvscr iframe,#tvov .tvscr canvas,#tvov .tvscr .tvempty{position:absolute;inset:0;width:100%;height:100%;border:0}
#tvov .tvscr canvas{image-rendering:pixelated;pointer-events:none;z-index:2}
#tvov .tvscr:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.12) 0 2px,transparent 2px 4px);pointer-events:none;border-radius:11px;z-index:3}
#tvov .tvctl{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:12px;flex-wrap:wrap}
#tvov .tvb,#tvmini .tvb{background:#ff5fa2;color:#2a0f1c;border:0;border-radius:12px;padding:10px 16px;font:700 15px 'Pixelify Sans',monospace,sans-serif;box-shadow:0 3px 0 #a02a63;cursor:pointer}
#tvov .tvb.alt,#tvmini .tvb.alt{background:#5a3a4e;color:#ffe6f1;box-shadow:0 3px 0 #1a0d15}
#tvov .tvch{font:700 20px 'Pixelify Sans',monospace,sans-serif;color:#7fe3a0;text-shadow:0 0 6px #7fe3a0;min-width:96px;text-align:center}
#tvov input{background:#1a0d15;color:#fff;border:2px solid #5a3a4e;border-radius:10px;padding:9px 11px;font-size:15px;width:100%;box-sizing:border-box}
#tvov .tvadd{width:min(560px,100%);display:flex;flex-direction:column;gap:8px}
#tvov .tvlist{width:min(560px,100%);display:flex;flex-wrap:wrap;gap:6px}
#tvov .tvlist button{background:#2a1622;color:#ffe6f1;border:2px solid #5a3a4e;border-radius:10px;padding:6px 10px;font-size:13px}
#tvov .tvlist button.on{border-color:#ff5fa2;background:#4a1e36}
#tvmini{position:fixed;left:50%;transform:translateX(-50%);bottom:76px;z-index:8000;display:flex;align-items:center;gap:8px;background:#2a1622;border:3px solid #ff5fa2;border-radius:16px;padding:6px 8px;color:#fff;box-shadow:0 4px 0 #1a0d15;max-width:94vw}
#tvmini .tvb{padding:6px 10px;font-size:14px}
#tvmini span{font:700 13px 'Pixelify Sans',monospace,sans-serif;max-width:34vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`;
document.head.append(css);

function noise(ms){ if(!nz) return; const cv=nz, g=cv.getContext("2d"); cv.width=96; cv.height=54; const t0=performance.now(); (function f(){ if(performance.now()-t0>ms||!cv.isConnected){ g.clearRect(0,0,96,54); return; } const im=g.createImageData(96,54); for(let i=0;i<im.data.length;i+=4){ const v=Math.random()*255|0; im.data[i]=im.data[i+1]=im.data[i+2]=v; im.data[i+3]=255; } g.putImageData(im,0,0); requestAnimationFrame(f); })(); }
function killPlayer(){ try{ if(player&&player.destroy) player.destroy(); }catch(e){} player=null; if(frame){ try{ frame.remove(); }catch(e){} frame=null; } const em=scr&&scr.querySelector(".tvempty"); if(em) em.remove(); }
function curSrc(){ const c=ST&&ST.list[ch]; return c?c.srcs[Math.min(sub,c.srcs.length-1)]:null; }
function loadChannel(){ killPlayer(); if(!ST||!scr) return; if(ch>=ST.list.length) ch=0; const c=ST.list[ch], s=curSrc();
  if(!c||!s){ on=false; const e=el("div","tvempty"); e.style.cssText="display:flex;align-items:center;justify-content:center;text-align:center;padding:14px;color:#ff8fc0;font:700 16px 'Pixelify Sans',monospace,sans-serif;background:repeating-linear-gradient(0deg,#1a1030 0 3px,#241545 3px 6px)"; e.textContent="sem sinal… cola um link do youtube aqui embaixo e a TV pega 📺"; scr.insertBefore(e,nz); drawDyn(); miniUpdate(); return; }
  const fr=document.createElement("iframe"); fr.src=srcUrl(s); fr.allow="autoplay; encrypted-media; picture-in-picture; fullscreen"; fr.allowFullscreen=true; fr.referrerPolicy="strict-origin-when-cross-origin"; fr.title=c.name; scr.insertBefore(fr,nz); frame=fr; on=true;
  if(s.pl) loadAPI().then(()=>{ if(frame!==fr||!(window.YT&&window.YT.Player)) return; let did=false; try{ player=new window.YT.Player(fr,{events:{onStateChange:e=>{ if(did||!shuf) return; try{ const l=player.getPlaylist&&player.getPlaylist(); if(l&&l.length&&(e.data===1||e.data===5||e.data===-1)){ did=true; player.setShuffle(true); player.setLoop(true); player.playVideoAt(Math.floor(Math.random()*l.length)); } }catch(x){} }}}); }catch(x){} });
  else loadAPI().then(()=>{ if(frame!==fr||!(window.YT&&window.YT.Player)) return; try{ player=new window.YT.Player(fr,{}); }catch(x){} });
  drawDyn(); miniUpdate(); }
function drawDyn(){ if(!dyn) return; dyn.innerHTML=""; const list=ST.list, cur=list[ch];
  const lab=ov.querySelector(".tvch"); if(lab) lab.textContent=list.length?("CH "+String(ch+1).padStart(2,"0")):"CH --";
  const nm=ov.querySelector(".tvnm"); if(nm) nm.textContent=cur?cur.name+(cur.srcs.length>1?" · lista "+(Math.min(sub,cur.srcs.length-1)+1):""):"";
  const sr=ov.querySelector(".tvsub"); if(sr){ sr.innerHTML=""; if(cur&&cur.srcs.length>1) cur.srcs.forEach((x,i)=>{ const b=el("button","tvb "+(i===Math.min(sub,cur.srcs.length-1)?"":"alt"),"lista "+(i+1)); b.onclick=()=>{ sub=i; loadChannel(); }; sr.append(b); }); }
  if(list.length>1){ const l=el("div","tvlist"); list.forEach((c,i)=>{ const b=el("button",i===ch?"on":"",(i+1)+". "+c.name); b.onclick=()=>{ ch=i; sub=0; noise(500); loadChannel(); }; l.append(b); }); dyn.append(l); }
  const add=el("div","tvadd"); const ui=el("input"); ui.placeholder="＋ colar link de clipe ou playlist do youtube"; const ni=el("input"); ni.placeholder="nome do canal (opcional)"; ni.maxLength=24;
  const ok=el("button","tvb","colocar na TV"); ok.onclick=()=>{ const rf=ytRef(ui.value); if(!rf){ toast("esse link não parece do youtube 😕"); return; } ST.list.push({id:Math.random().toString(36).slice(2,9),srcs:[rf],name:(ni.value.trim()||"canal "+(ST.list.length+1)).slice(0,24)}); ch=ST.list.length-1; sub=0; save(); noise(500); loadChannel(); };
  add.append(ui,ni,ok); dyn.append(add);
  const row=el("div","tvctl"); const sh=el("button","tvb "+(shuf?"":"alt"),shuf?"🔀 aleatório: ligado":"🔀 aleatório: desligado"); sh.onclick=()=>{ shuf=!shuf; try{ localStorage.setItem(SH,shuf?"1":"0"); }catch(e){} toast(shuf?"playlists em ordem aleatória 🔀":"playlists em ordem normal"); loadChannel(); }; row.append(sh);
  if(cur&&!(cur.id||"").startsWith("d")){ const rm=el("button","tvb alt","🗑 tirar este canal"); rm.onclick=()=>{ ST.list.splice(ch,1); ch=0; sub=0; save(); loadChannel(); }; row.append(rm); }
  dyn.append(row); }
function build(){ ov=el("div"); ov.id="tvov"; ov.append(el("b",null,"📺 tv da casinha"));
  const body=el("div","tvbody"); scr=el("div","tvscr"); nz=document.createElement("canvas"); scr.append(nz); body.append(scr);
  const ctl=el("div","tvctl"); const prev=el("button","tvb","◀"), next=el("button","tvb","canal ▶"), lab=el("div","tvch","CH --"); const go=d=>{ if(!ST.list.length) return; ch=(ch+d+ST.list.length)%ST.list.length; sub=0; noise(520); loadChannel(); }; prev.onclick=()=>go(-1); next.onclick=()=>go(1); ctl.append(prev,lab,next); body.append(ctl);
  const sg=el("div","tvctl"); const nm=el("button","tvb","⏭ próxima música"); nm.onclick=()=>{ try{ if(player&&player.nextVideo){ player.nextVideo(); toast("próxima música ⏭"); } else toast("espera a TV carregar"); }catch(e){} }; sg.append(nm); body.append(sg);
  const hint=el("div",null,"toque em ⏭ pra trocar de música · ◀ ▶ troca de canal"); hint.style.cssText="text-align:center;font-size:12px;opacity:.75;margin-top:6px"; body.append(hint);
  const np=el("div",null,""); np.style.cssText="text-align:center;font-size:13px;margin-top:6px;opacity:.95"; body.append(np);
  setInterval(()=>{ try{ const d=player&&player.getVideoData&&player.getVideoData(); np.textContent=d&&d.title?"🎵 tocando: "+d.title:""; }catch(e){} },3000);
  body.append(Object.assign(el("div",null,""),{className:"tvnm",style:"text-align:center;margin-top:8px;font-size:14px;opacity:.9"})); const sr=el("div","tvctl tvsub"); body.append(sr); ov.append(body);
  dyn=el("div"); dyn.style.cssText="width:min(560px,100%);display:flex;flex-direction:column;gap:12px;align-items:center"; ov.append(dyn);
  const row=el("div","tvctl"); const jam=el("button","tvb alt","📻 abrir o jam"); jam.onclick=()=>{ hide(); try{ B.go("jam"); }catch(e){} }; const x=el("button","tvb alt","fechar (continua tocando)"); x.onclick=hide; const off=el("button","tvb alt","⏻ desligar a TV"); off.onclick=turnOff; row.append(jam,x,off); ov.append(row);
  document.body.append(ov); }
function miniUpdate(){ if(!on||(ov&&ov.style.display!=="none")){ if(dock){ dock.remove(); dock=null; } return; } const c=ST&&ST.list[ch]; if(!c) return;
  if(!dock){ dock=el("div"); dock.id="tvmini"; document.body.append(dock); } dock.innerHTML="";
  const t=el("span",null,"📺 "+c.name); const pp=el("button","tvb","⏯"), nx=el("button","tvb","⏭"), op=el("button","tvb alt","abrir"), xx=el("button","tvb alt","✕");
  let playing=true; pp.onclick=()=>{ try{ if(player&&player.getPlayerState){ if(player.getPlayerState()===1) player.pauseVideo(); else player.playVideo(); } else toast("abre a TV pra pausar"); }catch(e){} };
  nx.onclick=()=>{ try{ if(player&&player.nextVideo) player.nextVideo(); else { ch=(ch+1)%ST.list.length; sub=0; loadChannel(); } }catch(e){} };
  op.onclick=show; xx.onclick=turnOff; dock.append(t,pp,nx,op,xx); }
function show(){ if(!ov) return; ov.style.display="flex"; if(dock){ dock.remove(); dock=null; } }
function hide(){ if(!ov) return; ov.style.display="none"; miniUpdate(); }
function turnOff(){ killPlayer(); on=false; if(ov){ ov.remove(); ov=scr=nz=dyn=null; } if(dock){ dock.remove(); dock=null; } }
async function open(){ if(ov){ show(); return; } if(!ST) await load(); build(); loadChannel(); }
window.BeleTV={open,close:hide,off:turnOff,get on(){ return on; }};
})();
