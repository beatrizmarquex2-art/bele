/* ======== BELE · palco e beatstar de 2: mesma música, quem fizer mais pontos ganha ======== */
(function(){
"use strict";
const F=window.__FLIP; if(!F||!window.BeleDuo||!F.L||!F.L.rzStart) return;
const L=F.L, gxReg=d=>F.gxReg(d), esc=s=>F.esc(s), PINK="#D4537E";
const duo=()=>window.BeleDuo;
const seatOf=()=>{ const D=duo(); return D?D.seat():-1; };
const pl=s=>{ const D=duo(); return D&&D.state.st&&D.state.st.players[s]; };
const nm=s=>{ const D=duo(),p=pl(s); return p?D.nameOf(p):"ela"; };
const cl=s=>{ const D=duo(),p=pl(s); return p?D.colorOf(p):PINK; };
const st=document.createElement("style"); st.textContent='.rt{display:flex;flex-direction:column;gap:12px;align-items:center}.rt *{border-radius:0}.rt-log{font:600 14px system-ui,sans-serif;text-align:center}.rt-btn{height:48px;padding:0 20px;border:2px solid '+PINK+';background:'+PINK+';color:#fff;font:600 16px system-ui,sans-serif;cursor:pointer}.rt-row{display:flex;gap:10px;align-items:center;font:600 15px system-ui,sans-serif}.rt-b{width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;color:#fff;font:700 12px system-ui,sans-serif}';
document.head.appendChild(st);
const nolive='<div class="rt"><p class="rt-log">esse jogo é de 2 — crie uma sala pra jogar</p><button type="button" class="rt-btn" data-duo="fab">👥 jogar de 2</button></div>';
let pending=null;
function mk(id,game,title,desc){ gxReg({id,cat:"musica",t:title,d:desc+" Precisa de sala (👥).",shared:true,strictTurn:false,noPass:true,free:true,
  rules:"Vocês duas tocam a MESMA música, cada uma no seu celular. Toque em tocar, jogue até o fim e a pontuação vai pra sala. Quem fizer mais pontos ganha.",
  start(lv,diff,r){ const styles=L.RS_STYLES; const style=styles[Math.floor(r()*styles.length)][0]; const i=Math.floor(r()*50); const song=L.rsSong(style,i);
    return {game,style,i,name:song.name,sc:[null,null],acc:[null,null],w:-1}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; const done=S.sc[me]!=null;
    const row=s=>'<div class="rt-row"><span class="rt-b" style="background:'+cl(s)+'">'+esc((nm(s)||"?")[0].toUpperCase())+'</span>'+(s===me?"você":esc(nm(s)))+': <b>'+(S.sc[s]==null?"—":S.sc[s]+" pts · "+S.acc[s]+"%")+'</b></div>';
    const res=S.w>=0?(S.w===2?"empate!":"🏆 "+esc(nm(S.w))+" ganhou"):(done?"esperando "+esc(nm(1-me))+" terminar…":"");
    return '<div class="rt"><div class="rt-log" style="font-size:18px">'+esc(S.name)+'</div>'+row(0)+row(1)+'<div class="rt-log">'+res+'</div>'+(done?"":'<button type="button" class="rt-btn" data-rz="play">▶ tocar</button>')+'</div>'; },
  act(){ return false; },
  art(g){ g.fillStyle="#D4537E"; g.fillRect(8,6,4,20); g.fillRect(16,10,4,16); g.fillRect(24,4,4,22); }}); }
mk("palco2","hero","Palco","Guitarra estilo guitar hero: vocês tocam a mesma música e comparam a pontuação.");
mk("beat2","beat","Beatstar","Toque no tempo da música: mesma música pras duas, ganha quem pontuar mais.");

document.addEventListener("click",ev=>{ const b=ev.target.closest&&ev.target.closest("[data-rz=play]"); if(!b) return; ev.preventDefault(); ev.stopPropagation();
  const D=duo(), S=F.GX.S, me=seatOf(); if(!S||me<0||S.sc[me]!=null) return;
  const R=L.RZ; R.game=S.game; R.style=S.style; R.diff="medio"; R.inst="guitarra"; R.phase="menu"; pending={game:F.GX.cur,me};
  location.hash="ritmo"; setTimeout(()=>{ try{ L.rzStart(L.rsSong(S.style,S.i)); }catch(e){ console.warn("[duo ritmo]",e); } },500); },true);

F.wrap("rzEnd",o=>function(lost){ const r=o.apply(this,arguments); if(pending){ const p=pending; pending=null; const R=L.RZ, S=R.stats||{};
    const score=lost?0:(S.score||0), acc=Math.round((S.acc||0)*100);
    try{ window.BeleDuo.patch(n=>{ if(!n.S||n.game!==p.game) return; n.S.sc[p.me]=score; n.S.acc[p.me]=acc;
      if(n.S.sc[0]!=null&&n.S.sc[1]!=null) n.S.w=n.S.sc[0]===n.S.sc[1]?2:(n.S.sc[0]>n.S.sc[1]?0:1); }); }catch(e){}
    setTimeout(()=>{ if(location.hash.indexOf("ritmo")>=0) location.hash="jogo"; },4000); }
  return r; });
})();
