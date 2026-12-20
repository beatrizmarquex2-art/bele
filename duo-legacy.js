/* ======== BELE · sudoku, roda de palavras, combina e setinhas de 2 (em sala) ======== */
(function(){
"use strict";
const F=window.__FLIP; if(!F||!window.BeleDuo||!F.L) return;
const L=F.L, gxReg=d=>F.gxReg(d), sfx=(k,n)=>F.sfx(k,n), esc=s=>F.esc(s), gxWin=o=>F.gxWin(o);
const duo=()=>window.BeleDuo;
const seatOf=()=>{ const D=duo(); return D?D.seat():-1; };
const pl=s=>{ const D=duo(); return D&&D.state.st&&D.state.st.players[s]; };
const nm=s=>{ const D=duo(),p=pl(s); return p?D.nameOf(p):"ela"; };
const cl=s=>{ const D=duo(),p=pl(s); return p?D.colorOf(p):"#D4537E"; };
const PINK="#D4537E";
const CSS='.lg{display:flex;flex-direction:column;gap:10px;align-items:center}.lg *{border-radius:0}.lg-log{min-height:18px;font:600 14px system-ui,sans-serif;text-align:center}.lg-top{display:flex;gap:14px;align-items:center;font:600 13px system-ui,sans-serif}'
+'.lg-b{width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;color:#fff;font:700 12px system-ui,sans-serif}'
+'.lg-btn{height:42px;min-width:42px;padding:0 12px;border:2px solid '+PINK+';background:'+PINK+';color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}.lg-btn.o{background:transparent;color:'+PINK+'}.lg-btn:disabled{opacity:.35}'
+'.sd{display:grid;grid-template-columns:repeat(9,1fr);width:min(94vw,360px);aspect-ratio:1;border:3px solid #fff}.sd button{border:1px solid #444;background:#151317;color:#9ad;font:600 17px system-ui,sans-serif;padding:0;cursor:pointer;min-width:0}'
+'.sd button.g{color:#fff;font-weight:700;background:#201c24}.sd button.sel{background:'+PINK+'66}.sd button.bad{color:#ff6b6b}.sd button.r3{border-right:3px solid #fff}.sd button.b3{border-bottom:3px solid #fff}'
+'.sdp{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;width:min(94vw,360px)}'
+'.m3{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;width:min(94vw,350px);aspect-ratio:1}.m3 button{border:3px solid #0000;color:#fff;font:700 20px system-ui,sans-serif;padding:0;cursor:pointer;min-width:0}.m3 button.sel{border-color:#fff}'
+'.ww-c{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:340px}.ww-c button{width:50px;height:50px;border:3px solid '+PINK+';background:#151317;color:#fff;font:700 22px system-ui,sans-serif;cursor:pointer;padding:0}.ww-c button.u{background:'+PINK+';opacity:.5}'
+'.ww-f{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:350px}.ww-f span{padding:2px 8px;border:2px solid #555;font:600 13px system-ui,sans-serif}'
+'.sa{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;width:min(70vw,220px)}.sa button{height:70px;border:3px solid #fff;color:#fff;font:700 34px system-ui,sans-serif;cursor:pointer;padding:0}';
const stl=document.createElement("style"); stl.textContent=CSS; document.head.appendChild(stl);
const nolive='<div class="lg"><p class="lg-log">esse jogo é de 2 — crie uma sala pra jogar</p><button type="button" class="lg-btn" data-duo="fab">👥 jogar de 2</button></div>';
const top=S=>'<div class="lg-top">'+[0,1].map(s=>'<span style="display:inline-flex;gap:6px;align-items:center;opacity:'+(S.turn==null||(S.turn===s&&S.w<0)?1:.55)+'"><span class="lg-b" style="background:'+cl(s)+'">'+esc((nm(s)||"?")[0].toUpperCase())+'</span>'+(s===seatOf()?"você":esc(nm(s)))+(S.sc?' <b>'+S.sc[s]+'</b>':'')+'</span>').join("")+'</div>';

/* ---------- sudoku ---------- */
const SDK=L.SDKE;
const conf=(v,sol,i)=>v[i]&&v[i]!==sol[i];
gxReg({id:"sudoku2",cat:"logica",t:"Sudoku",d:"Sudoku de 2: juntas no mesmo tabuleiro ou corrida pra terminar primeiro. Precisa de sala (👥).",
  rules:"Preencha todos os números de 1 a 9 sem repetir na linha, coluna e quadrado. Juntas: vocês alternam e dividem o mesmo tabuleiro. Contra: cada uma no seu, quem terminar primeiro ganha. Número errado fica vermelho.",
  start(lv,diff,r){ const g=SDK.generate("facil",Math.floor(r()*4294967295)); return {puz:g.puz,sol:g.sol,v:g.puz.slice(),sel:-1}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; let h='';
    for(let i=0;i<81;i++){ const x=i%9,y=(i/9)|0; h+='<button type="button" data-act="gx" data-a="c:'+i+'" class="'+(S.puz[i]?"g ":"")+(S.sel===i?"sel ":"")+(conf(S.v,S.sol,i)?"bad ":"")+(x%3===2&&x<8?"r3 ":"")+(y%3===2&&y<8?"b3":"")+'">'+(S.v[i]||"")+'</button>'; }
    const cnt=S.v.filter((x,i)=>x&&x===S.sol[i]).length; 
    return '<div class="lg">'+top({})+'<div class="sd">'+h+'</div><div class="sdp">'+[1,2,3,4,5,6,7,8,9].map(n=>'<button type="button" class="lg-btn" data-act="gx" data-a="n:'+n+'">'+n+'</button>').join("")+'<button type="button" class="lg-btn o" data-act="gx" data-a="n:0">⌫</button></div><div class="lg-log">'+cnt+'/81</div></div>'; },
  act(S,a){ if(a.startsWith("c:")){ S.sel=+a.slice(2); return; }
    if(a.startsWith("n:")){ const i=S.sel; if(i<0||S.puz[i]) return false; const n=+a.slice(2); if(S.v[i]===n) return false; S.v[i]=n; sfx("tap");
      if(S.v.every((x,j)=>x===S.sol[j])) gxWin({stars:3,msg:"sudoku completo!"}); return; } return false; },
  art(g){ g.strokeStyle="#fff"; g.lineWidth=1; g.strokeRect(6,6,20,20); g.beginPath(); g.moveTo(13,6); g.lineTo(13,26); g.moveTo(19,6); g.lineTo(19,26); g.stroke(); }});

/* ---------- roda de palavras ---------- */
gxReg({id:"roda2",cat:"palavras",t:"Roda de palavras",d:"Roda de palavras de 2: ache palavras com as letras da roda. Precisa de sala (👥).",
  rules:"Toque nas letras da roda pra formar palavras de 3 letras ou mais e toque em ✔. Juntas: vocês alternam a cada palavra achada. Contra: cada uma na sua roda, quem achar 10 palavras primeiro ganha. Palavras extras valem só de bônus.",
  start(lv,diff,r){ L.wwInit(); const bases=L.WW_DATA.bases[6].split(" "); const base=bases[Math.floor(r()*bases.length)]; const order=F.gShuffle(r,[...base].map((_,i)=>i));
    const t=L.wwSubs(base); return {base,order,goal:Math.min(10,t.length),found:[],bonus:[],cur:[],msg:""}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; L.wwInit(); const word=S.cur.map(i=>S.base[i].toUpperCase()).join("");
    return '<div class="lg">'+top({})+'<div class="lg-log" style="font-size:20px;min-height:26px;letter-spacing:.2em">'+esc(word)+'</div><div class="ww-c">'+S.order.map(i=>'<button type="button" class="'+(S.cur.includes(i)?"u":"")+'" data-act="gx" data-a="l:'+i+'">'+esc(S.base[i].toUpperCase())+'</button>').join("")+'</div>'
      +'<div style="display:flex;gap:8px"><button type="button" class="lg-btn o" data-act="gx" data-a="b">⌫</button><button type="button" class="lg-btn" data-act="gx" data-a="ok">✔ enviar</button></div><div class="lg-log">'+esc(S.msg||"")+'</div>'
      +'<div class="lg-log">'+S.found.length+'/'+S.goal+' palavras</div><div class="ww-f">'+S.found.map(k=>'<span>'+esc((L.WWG().dict.get(k)||{w:k}).w)+'</span>').join("")+'</div></div>'; },
  act(S,a){ if(a.startsWith("l:")){ const i=+a.slice(2); if(S.cur.includes(i)) return false; S.cur.push(i); S.msg=""; return; }
    if(a==="b"){ S.cur.pop(); return; }
    if(a==="ok"){ const k=S.cur.map(i=>S.base[i]).join("").toLowerCase(); S.cur=[]; const G=L.WWG();
      if(k.length<3){ S.msg="mínimo 3 letras"; return; }
      if(S.found.includes(k)||S.bonus.includes(k)){ S.msg="já achou essa"; return; }
      if(G.tc.has(k)){ S.found.push(k); S.msg="achou! ✨"; sfx("tap"); if(S.found.length>=S.goal) gxWin({stars:3,msg:"achou "+S.goal+" palavras!"}); return; }
      if(G.dict.has(k)){ S.bonus.push(k); S.msg="bônus! (não conta pra meta)"; sfx("tap"); return; }
      S.msg="essa não tem"; sfx("nope"); return; } return false; },
  art(g){ g.strokeStyle="#e8c07a"; g.lineWidth=2; g.beginPath(); g.arc(16,16,9,0,7); g.stroke(); }});

/* ---------- combina (turnos) ---------- */
const COLS=["#E23B3B","#F2C230","#3FAE5A","#3B7DD8","#B24ED8"], GL=["●","■","▲","◆","★"], N=7, MOVES=8;
function matches(g){ const s=new Set(); for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const t=g[y*N+x]; if(t<0) continue;
  if(x<N-2&&g[y*N+x+1]===t&&g[y*N+x+2]===t){ s.add(y*N+x); s.add(y*N+x+1); s.add(y*N+x+2); }
  if(y<N-2&&g[(y+1)*N+x]===t&&g[(y+2)*N+x]===t){ s.add(y*N+x); s.add((y+1)*N+x); s.add((y+2)*N+x); } } return s; }
function hasMove(g){ for(let i=0;i<N*N;i++){ for(const j of [i+1,i+N]){ if(j>=N*N||(j===i+1&&(i%N)===N-1)) continue; const h=g.slice(); [h[i],h[j]]=[h[j],h[i]]; if(matches(h).size) return true; } } return false; }
function fresh(r){ let g; do{ g=Array.from({length:N*N},()=>Math.floor(r()*5)); }while(matches(g).size||!hasMove(g)); return g; }
function resolve(g){ let total=0,casc=0; for(;;){ const m=matches(g); if(!m.size) break; casc++; total+=m.size*10*casc; m.forEach(i=>g[i]=-1);
  for(let x=0;x<N;x++){ const col=[]; for(let y=N-1;y>=0;y--) if(g[y*N+x]>=0) col.push(g[y*N+x]); while(col.length<N) col.push(Math.floor(Math.random()*5)); for(let y=N-1,k=0;y>=0;y--,k++) g[y*N+x]=col[k]; } }
  let guard=0; while(!hasMove(g)&&guard++<20) for(let i=0;i<g.length;i++) g[i]=Math.floor(Math.random()*5); return total; }
gxReg({id:"combina2",cat:"classicos",t:"Combina",d:"Combina de 2: troque peças, faça trincas e ganhe mais pontos que ela. Precisa de sala (👥).",shared:true,strictTurn:true,noPass:true,firstTurn:(S,p)=>p[S.turn],
  rules:"Cada uma tem 8 jogadas, alternando. Toque numa peça e depois numa vizinha pra trocar; a troca precisa formar 3 iguais ou mais. Quem tiver mais pontos no fim ganha. Combos valem mais.",
  start(lv,diff,r){ return {g:fresh(r),turn:0,sc:[0,0],mv:[0,0],sel:-1,w:-1,log:""}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; const mine=S.turn===me&&S.w<0;
    return '<div class="lg">'+top(S)+'<div class="lg-log">jogadas: você '+(MOVES-S.mv[me])+' · ela '+(MOVES-S.mv[1-me])+'</div><div class="m3">'+S.g.map((t,i)=>'<button type="button" class="'+(S.sel===i?"sel":"")+'" style="background:'+COLS[t]+'" '+(mine?'data-act="gx" data-a="c:'+i+'"':"disabled")+'>'+GL[t]+'</button>').join("")+'</div><div class="lg-log">'+esc(S.log||(mine?"sua vez":"vez de "+nm(S.turn)))+'</div></div>'; },
  act(S,a){ const me=seatOf(); if(me<0||S.w>=0||S.turn!==me||!a.startsWith("c:")) return false; const i=+a.slice(2);
    if(S.sel<0){ S.sel=i; return; } const j=S.sel; if(j===i){ S.sel=-1; return; }
    const adj=(Math.abs(i-j)===1&&((i/N|0)===(j/N|0)))||Math.abs(i-j)===N; if(!adj){ S.sel=i; return; }
    const h=S.g.slice(); [h[i],h[j]]=[h[j],h[i]]; if(!matches(h).size){ S.sel=-1; S.log="essa troca não faz trinca"; sfx("nope"); return; }
    const pts=resolve(h); S.g=h; S.sel=-1; S.sc[me]+=pts; S.mv[me]++; S.log=nm(me)+" fez "+pts+" pontos"; sfx("tap");
    if(S.mv[0]>=MOVES&&S.mv[1]>=MOVES){ const w=S.sc[0]===S.sc[1]?2:(S.sc[0]>S.sc[1]?0:1); S.w=w; S.log=w===2?"empate!":nm(w)+" ganhou!"; gxWin({stars:w===2?2:3,msg:w===2?"empate no combina!":nm(w)+" ganhou o combina!"}); return; }
    S.turn=S.mv[1-me]<MOVES?1-me:me; },
  art(g){ COLS.slice(0,4).forEach((c,i)=>{ g.fillStyle=c; g.fillRect(6+(i%2)*10,6+((i/2)|0)*10,8,8); }); }});

/* ---------- setinhas (repete a sequência) ---------- */
const AR=["⬅","⬆","⬇","➡"], ARC=["#E23B3B","#F2C230","#3FAE5A","#3B7DD8"];
let showUntil=0, showKey="";
reg2();
function reg2(){ gxReg({id:"setas2",cat:"musica",t:"Setinhas",d:"Setinhas de 2: repita a sequência da outra e adicione uma seta nova. Precisa de sala (👥).",shared:true,strictTurn:true,noPass:true,firstTurn:(S,p)=>p[S.turn],
  rules:"A sequência de setas aparece uns segundos. Na sua vez, repita tudo na ordem e depois adicione UMA seta nova pra outra repetir. Quem errar perde.",
  start(){ return {seq:[],i:0,add:true,turn:0,w:-1,log:""}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; const mine=S.turn===me&&S.w<0; const k=S.seq.length+"|"+S.turn+"|"+S.add;
    if(mine&&k!==showKey){ showKey=k; showUntil=Date.now()+700+S.seq.length*650; setTimeout(()=>{ try{ F.gxArea(); }catch(e){} },showUntil-Date.now()+30); }
    const showing=mine&&Date.now()<showUntil&&!S.add; const sh=S.seq.map((a,j)=>'<span style="font:700 26px system-ui,sans-serif;color:'+ARC[a]+';'+(!mine?"":"")+'">'+(S.w>=0||showing?AR[a]:(j<S.i?"✓":"•"))+'</span>').join(" ");
    return '<div class="lg">'+top(S)+'<div class="lg-log" style="min-height:40px;letter-spacing:.1em">'+(S.seq.length?sh:"—")+'</div><div class="sa">'+AR.map((a,i)=>'<button type="button" style="background:'+ARC[i]+'" '+(mine&&!showing?'data-act="gx" data-a="a:'+i+'"':"disabled")+'>'+a+'</button>').join("")+'</div><div class="lg-log">'+esc(S.log||(mine?(showing?"decora a sequência…":(S.add?"agora adiciona uma seta nova":"repete a sequência")):"vez de "+nm(S.turn)))+'</div></div>'; },
  act(S,a){ const me=seatOf(); if(me<0||S.w>=0||S.turn!==me||!a.startsWith("a:")) return false; const n=+a.slice(2);
    if(S.add){ S.seq.push(n); S.add=false; S.i=0; S.turn=1-me; S.log=nm(me)+" adicionou uma seta ("+S.seq.length+")"; sfx("tap"); return; }
    if(S.seq[S.i]!==n){ S.w=1-me; S.log=nm(me)+" errou! "+nm(1-me)+" ganhou"; sfx("nope"); gxWin({stars:3,msg:nm(1-me)+" ganhou as setinhas!"}); return; }
    S.i++; sfx("tap"); if(S.i>=S.seq.length){ S.add=true; S.log="certo! agora adiciona uma"; } },
  art(g){ g.fillStyle="#3B7DD8"; g.fillRect(6,6,8,8); g.fillStyle="#E23B3B"; g.fillRect(18,18,8,8); }}); }
})();
