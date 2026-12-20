/* ======== BELE · jogo da velha, damas e ludo de 2 (em sala) ======== */
(function(){
"use strict";
const F=window.__FLIP; if(!F||!window.BeleDuo) return;
const gxReg=d=>F.gxReg(d), sfx=(k,n)=>F.sfx(k,n), esc=s=>F.esc(s), gxWin=o=>F.gxWin(o);
const duo=()=>window.BeleDuo;
const seatOf=()=>{ const D=duo(); return D?D.seat():-1; };
const pl=seat=>{ const D=duo(); return D&&D.state.st&&D.state.st.players[seat]; };
const nm=seat=>{ const D=duo(),p=pl(seat); return p?D.nameOf(p):"ela"; };
const cl=seat=>{ const D=duo(),p=pl(seat); return p?D.colorOf(p):"#D4537E"; };
const CSS='.dj{display:flex;flex-direction:column;gap:12px;align-items:center}.dj *{border-radius:0}.dj-log{min-height:18px;font:600 14px system-ui,sans-serif;text-align:center}'
+'.dj-b{width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;color:#fff;font:700 12px system-ui,sans-serif}.dj-top{display:flex;gap:14px;align-items:center;font:600 13px system-ui,sans-serif}'
+'.dj-v{display:grid;grid-template-columns:repeat(3,84px);gap:6px}.dj-v button{width:84px;height:84px;border:3px solid #444;background:#151317;color:#fff;font:700 44px/1 system-ui,sans-serif;cursor:pointer;padding:0}.dj-v button.go{border-color:#D4537E}.dj-v button.win{border-color:#fff}'
+'.dj-d{display:grid;grid-template-columns:repeat(8,1fr);width:min(92vw,360px);aspect-ratio:1}.dj-d button{border:0;padding:0;background:#e8d9c4;position:relative;cursor:pointer}.dj-d button.dk{background:#6b3f4f}.dj-d button.sel{outline:3px solid #fff;outline-offset:-3px}.dj-d button.tg{outline:3px solid #D4537E;outline-offset:-3px}.dj-d button.mv:after{content:"";position:absolute;inset:40%;background:#fff6}.dj-d button.lst{box-shadow:inset 0 0 0 3px #ffd84d}'
+'.dj-p{position:absolute;inset:12%;display:flex;align-items:center;justify-content:center;color:#fff;font:700 18px system-ui,sans-serif;border:2px solid #fff6}'
+'.dj-l{display:grid;grid-template-columns:repeat(11,1fr);width:min(92vw,360px);aspect-ratio:1;gap:1px}.dj-l div{background:#0000;position:relative}.dj-l div.tr{background:#2a252c}.dj-l div.bs{border:2px solid #555}.dj-l div.ctr{background:#151317;display:flex;align-items:center;justify-content:center;font-size:14px}'
+'.dj-l button{position:absolute;inset:8%;border:2px solid #fff;color:#fff;font:700 11px system-ui,sans-serif;padding:0;cursor:default}.dj-l button.can{cursor:pointer;box-shadow:0 0 0 3px #ffd84d}.dj-die{width:56px;height:56px;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:36px}'
+'.dj-btn{height:44px;padding:0 18px;border:2px solid #D4537E;background:#D4537E;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}.dj-btn:disabled{opacity:.4}';
const stl=document.createElement("style"); stl.textContent=CSS; document.head.appendChild(stl);
const nolive='<div class="dj"><p class="dj-log">esse jogo é de 2 — crie uma sala pra jogar</p><button type="button" class="dj-btn" data-duo="fab">👥 jogar de 2</button></div>';
const top=(S)=>{ const me=seatOf(); return '<div class="dj-top">'+[0,1].map(s=>'<span style="display:inline-flex;gap:6px;align-items:center;opacity:'+(S.turn===s&&S.w<0?1:.55)+'"><span class="dj-b" style="background:'+cl(s)+'">'+esc((nm(s)||"?")[0].toUpperCase())+'</span>'+(s===me?"você":esc(nm(s)))+'</span>').join("")+'</div>'; };
const reg=d=>gxReg(Object.assign({cat:"classicos",shared:true,strictTurn:true,noPass:true,firstTurn:(S,p)=>p[S.turn]},d));

/* ---------- jogo da velha ---------- */
const VL=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const vWin=b=>VL.find(l=>b[l[0]]>=0&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]]);
reg({id:"velha2",t:"Jogo da velha",d:"Clássico de 2: X contra O, uma jogada por vez. Precisa de sala (👥).",
  rules:"Cada uma marca um quadradinho por vez. Quem fizer 3 em linha ganha.",
  start(){ return {b:Array(9).fill(-1),turn:0,w:-1,log:""}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; const mine=S.turn===me&&S.w<0, wl=vWin(S.b)||[];
    return '<div class="dj">'+top(S)+'<div class="dj-v">'+S.b.map((v,i)=>'<button type="button" class="'+(mine&&v<0?"go ":"")+(wl.includes(i)?"win":"")+'" '+(v<0?'data-act="gx" data-a="c:'+i+'"':"disabled")+' style="'+(v>=0?"color:"+cl(v):"")+'">'+(v<0?"":(v===0?"✕":"○"))+'</button>').join("")+'</div><div class="dj-log">'+esc(S.log||(mine?"sua vez":"vez de "+nm(S.turn)))+'</div></div>'; },
  act(S,a){ const me=seatOf(); if(me<0||S.w>=0||S.turn!==me||!a.startsWith("c:")) return false; const i=+a.slice(2); if(S.b[i]>=0) return false;
    S.b[i]=me; sfx("tap"); if(vWin(S.b)){ S.w=me; S.log=nm(me)+" ganhou!"; gxWin({stars:3,msg:nm(me)+" ganhou!"}); return; }
    if(S.b.every(v=>v>=0)){ S.log="deu velha 🫠"; S.turn=1-me; return; } S.turn=1-me; S.log=""; },
  art(g){ g.strokeStyle="#D4537E"; g.lineWidth=2; g.strokeRect(6,6,20,20); }});

/* ---------- damas ---------- */
const inB=(x,y)=>x>=0&&y>=0&&x<8&&y<8;
function dmCaps(b,i,p,path,cap,out){ const x=i%8,y=i>>3; let any=false;
  for(const [dx,dy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){ let k=1; if(p.k) while(inB(x+dx*k,y+dy*k)&&!b[(y+dy*k)*8+x+dx*k]) k++;
    const ex=x+dx*k,ey=y+dy*k; if(!inB(ex,ey)) continue; const e=ey*8+ex,q=b[e]; if(!q||q.c===p.c||cap.includes(e)) continue;
    let m=1; while(inB(ex+dx*m,ey+dy*m)&&!b[(ey+dy*m)*8+ex+dx*m]){ const to=(ey+dy*m)*8+ex+dx*m; const nb=b.slice(); nb[to]=nb[i]; nb[i]=null; any=true; dmCaps(nb,to,p,path.concat([to]),cap.concat([e]),out); if(!p.k) break; m++; } }
  if(!any&&cap.length) out.push({path,cap}); }
function dmMoves(b,c){ const caps=[]; for(let i=0;i<64;i++){ const p=b[i]; if(p&&p.c===c) dmCaps(b,i,p,[i],[],caps); }
  if(caps.length){ const mx=Math.max(...caps.map(m=>m.cap.length)); return caps.filter(m=>m.cap.length===mx); }
  const mv=[]; for(let i=0;i<64;i++){ const p=b[i]; if(!p||p.c!==c) continue; const x=i%8,y=i>>3;
    for(const [dx,dy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){ if(!p.k&&dy!==(c===0?-1:1)) continue; let k=1; while(inB(x+dx*k,y+dy*k)&&!b[(y+dy*k)*8+x+dx*k]){ mv.push({path:[i,(y+dy*k)*8+x+dx*k],cap:[]}); if(!p.k) break; k++; } } } return mv; }
function dmApply(b,m){ b=b.slice(); const from=m.path[0],to=m.path[m.path.length-1]; const p={...b[from]}; b[from]=null; m.cap.forEach(e=>b[e]=null); if((p.c===0&&to<8)||(p.c===1&&to>=56)) p.k=true; b[to]=p; return b; }
reg({id:"damas2",t:"Damas",d:"Damas de 2: captura obrigatória, dama anda longe. Precisa de sala (👥).",
  rules:"Quem joga embaixo anda pra cima, a outra pra baixo (cada uma vê o tabuleiro de baixo). Captura é obrigatória e vale a que come mais. Toque na peça e depois nas casas do caminho. Ganha quem deixar a outra sem jogada.",
  start(){ const b=Array(64).fill(null); for(let y=0;y<8;y++) for(let x=0;x<8;x++) if((x+y)%2===1){ if(y<3) b[y*8+x]={c:1,k:false}; if(y>4) b[y*8+x]={c:0,k:false}; } return {b,turn:0,w:-1,sel:-1,part:[],last:[],log:""}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; const mine=S.turn===me&&S.w<0; const ms=mine?dmMoves(S.b,me):[]; const step=S.part.length;
    const mm=ms.filter(m=>m.path[0]===S.sel&&S.part.every((q,j)=>m.path[j+1]===q)); const tg=new Set(mm.map(m=>m.path[step+1])); const mv=new Set(ms.map(m=>m.path[0]));
    let h=''; for(let n=0;n<64;n++){ const i=me===1?63-n:n; const x=i%8,y=i>>3,p=S.b[i];
      h+='<button type="button" class="'+((x+y)%2?"dk ":"")+(S.sel===i?"sel ":"")+(tg.has(i)?"tg ":"")+(S.last.includes(i)?"lst ":"")+(S.sel<0&&mv.has(i)?"mv":"")+'" '+(mine&&(tg.has(i)||mv.has(i))?'data-act="gx" data-a="s:'+i+'"':"")+'>'+(p?'<span class="dj-p" style="background:'+cl(p.c)+'">'+(p.k?"♛":"")+'</span>':"")+'</button>'; }
    return '<div class="dj">'+top(S)+'<div class="dj-d">'+h+'</div><div class="dj-log">'+esc(S.log||(mine?"sua vez":"vez de "+nm(S.turn)))+'</div></div>'; },
  act(S,a){ const me=seatOf(); if(me<0||S.w>=0||S.turn!==me||!a.startsWith("s:")) return false; const i=+a.slice(2); const ms=dmMoves(S.b,me); const step=S.part.length;
    const mm=ms.filter(m=>m.path[0]===S.sel&&S.part.every((q,j)=>m.path[j+1]===q)); const tg=mm.filter(m=>m.path[step+1]===i);
    if(tg.length){ S.part=S.part.concat([i]); const done=tg.find(m=>m.path.length===S.part.length+1);
      if(done){ S.b=dmApply(S.b,done); S.last=done.path; S.sel=-1; S.part=[]; S.turn=1-me; S.log=""; sfx("tap");
        if(!dmMoves(S.b,1-me).length){ S.w=me; S.log=nm(me)+" ganhou!"; gxWin({stars:3,msg:nm(me)+" ganhou as damas!"}); } }
      return; }
    if(ms.some(m=>m.path[0]===i)){ S.sel=i; S.part=[]; return; } S.sel=-1; S.part=[]; return; },
  art(g){ g.fillStyle="#D4537E"; g.fillRect(6,6,9,9); g.fillStyle="#D01B2F"; g.fillRect(17,17,9,9); }});

/* ---------- ludo ---------- */
const LT=[[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1],[4,0],[5,0],[6,0],[6,1],[6,2],[6,3],[6,4],[7,4],[8,4],[9,4],[10,4],[10,5],[10,6],[9,6],[8,6],[7,6],[6,6],[6,7],[6,8],[6,9],[6,10],[5,10],[4,10],[4,9],[4,8],[4,7],[4,6],[3,6],[2,6],[1,6],[0,6],[0,5]];
const LH=[[[1,5],[2,5],[3,5],[4,5]],[[9,5],[8,5],[7,5],[6,5]]],LB=[[[0,0],[1,0],[0,1],[1,1]],[[9,9],[10,9],[9,10],[10,10]]],LS=[0,20];
const lAbs=(p,r)=>(r+LS[p])%40;
function lMoves(S,p,d){ const res=[]; S.t[p].forEach((r,k)=>{ let to; if(r<0){ if(d!==6) return; to=0; } else { to=r+d; if(to>43) return; } if(S.t[p].some((q,j)=>j!==k&&q===to)) return; res.push({k,to}); }); return res; }
function lApply(S,p,m){ S.t[p][m.k]=m.to; let cap=false; if(m.to<40){ const a=lAbs(p,m.to); S.t[1-p]=S.t[1-p].map(r=>{ if(r>=0&&r<40&&lAbs(1-p,r)===a){ cap=true; return -1; } return r; }); } return cap; }
function lNext(S,p,cap){ const again=(S.die===6||cap)&&S.sixes<2; if(S.die===6) S.sixes++; else S.sixes=0; S.rolled=false; if(again) S.turn=p; else { S.turn=1-p; S.sixes=0; } }
function lDo(S,p,m){ const cap=lApply(S,p,m); S.log=cap?nm(p)+" comeu uma peça 😈":""; sfx("tap");
  if(S.t[p].every(r=>r>=40)){ S.w=p; S.log=nm(p)+" ganhou o ludo!"; gxWin({stars:3,msg:nm(p)+" ganhou o ludo!"}); return; } lNext(S,p,cap); }
reg({id:"ludo2",t:"Ludo",d:"Ludo de 2: tire 6 pra sair, coma a peça da outra. Precisa de sala (👥).",
  rules:"Jogue o dado. Precisa de 6 pra tirar uma peça da base. 6 ou comer peça dá outra jogada. Quem levar as 4 peças até as casinhas finais ganha.",
  start(){ return {t:[[-1,-1,-1,-1],[-1,-1,-1,-1]],turn:0,die:0,rolled:false,sixes:0,w:-1,log:""}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; const mine=S.turn===me&&S.w<0; const ms=mine&&S.rolled?lMoves(S,me,S.die):[];
    const cells={}; let g=''; for(let y=0;y<11;y++) for(let x=0;x<11;x++) cells[x+","+y]={cls:"",st:"",in:""};
    LT.forEach(([x,y],i)=>{ const c=cells[x+","+y]; c.cls="tr"; if(i===LS[0]) c.st="background:"+cl(0)+"66"; if(i===LS[1]) c.st="background:"+cl(1)+"66"; });
    [0,1].forEach(p=>{ LH[p].forEach(([x,y])=>{ const c=cells[x+","+y]; c.cls="tr"; c.st="background:"+cl(p)+"44"; }); LB[p].forEach(([x,y])=>{ const c=cells[x+","+y]; c.cls="bs"; c.st="border-color:"+cl(p); }); });
    cells["5,5"].cls="ctr"; cells["5,5"].in="🏠";
    [0,1].forEach(p=>S.t[p].forEach((r,k)=>{ const [x,y]=r<0?LB[p][k]:r>=40?LH[p][r-40]:LT[lAbs(p,r)]; const can=p===me&&ms.some(q=>q.k===k);
      cells[x+","+y].in+='<button type="button" class="'+(can?"can":"")+'" style="background:'+cl(p)+'" '+(can?'data-act="gx" data-a="m:'+k+'"':"")+'>'+(p===me?"♥":"")+'</button>'; }));
    for(let y=0;y<11;y++) for(let x=0;x<11;x++){ const c=cells[x+","+y]; g+='<div class="'+c.cls+'" style="'+c.st+'">'+c.in+'</div>'; }
    return '<div class="dj">'+top(S)+'<div class="dj-l">'+g+'</div><div style="display:flex;gap:12px;align-items:center"><div class="dj-die">'+(S.die?"⚀⚁⚂⚃⚄⚅"[S.die-1]:"🎲")+'</div><button type="button" class="dj-btn" data-act="gx" data-a="r" '+(mine&&!S.rolled?"":"disabled")+'>🎲 jogar dado</button></div><div class="dj-log">'+esc(S.log||(mine?(S.rolled?"toca na peça que vai andar":"sua vez, joga o dado"):"vez de "+nm(S.turn)))+'</div></div>'; },
  act(S,a){ const me=seatOf(); if(me<0||S.w>=0||S.turn!==me) return false;
    if(a==="r"){ if(S.rolled) return false; S.die=1+Math.floor(Math.random()*6); S.rolled=true; sfx("tap"); const ms=lMoves(S,me,S.die);
      if(!ms.length){ S.log=nm(me)+" tirou "+S.die+", sem jogada"; lNext(S,me,false); return; } if(ms.length===1) lDo(S,me,ms[0]); else S.log=""; return; }
    if(a.startsWith("m:")){ if(!S.rolled) return false; const m=lMoves(S,me,S.die).find(q=>q.k===+a.slice(2)); if(!m) return false; lDo(S,me,m); return; } return false; },
  art(g){ g.fillStyle="#D4537E"; g.fillRect(6,6,9,9); g.fillStyle="#7ad0ff"; g.fillRect(17,17,9,9); }});
/* ---------- forca de 2 (vocês se revezam nas letras) ---------- */
const FW="AMOR BEIJO ABRACO CARINHO NAMORADA SAUDADE CORACAO CHOCOLATE PRAIA VIAGEM MUSICA BATERIA ESTRELA FLORES CAFE PIZZA SORVETE PIJAMA CINEMA DANCA FERIAS ONIBUS COLCHA SORRISO PAIXAO ENCONTRO SEGREDO CIUME FILME VINHO ABRIGO ARTISTA RITMO PALCO".split(" ");
const fDone=S=>[...S.w].every(c=>S.g.includes(c));
reg({id:"forca2",t:"Forca",d:"Forca de 2: vocês se revezam nas letras, 6 erros e perdem juntas. Precisa de sala (👥).",
  rules:"Cada uma escolhe uma letra por vez. Quem acertar a última letra ganha a palavra. Com 6 erros, a forca vence vocês duas.",
  start(lv,diff,r){ const w=FW[Math.floor(r()*FW.length)]; return {w,g:[],err:0,turn:0,w2:-1,log:"",wn:-1}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; const mine=S.turn===me&&S.wn<0&&S.err<6;
    const word=[...S.w].map(c=>'<span style="display:inline-block;width:26px;border-bottom:3px solid #D4537E;text-align:center;font:700 26px system-ui,sans-serif;margin:0 3px">'+((S.g.includes(c)||S.err>=6)?c:"&nbsp;")+'</span>').join("");
    const kb="ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(c=>'<button type="button" class="dj-btn" style="width:36px;height:40px;padding:0;'+(S.g.includes(c)?"opacity:.3;background:#333;border-color:#333":"")+'" '+(mine&&!S.g.includes(c)?'data-act="gx" data-a="l:'+c+'"':"disabled")+'>'+c+'</button>').join("");
    return '<div class="dj">'+top(S)+'<div style="font:700 28px system-ui">'+"💗".repeat(6-S.err)+"🖤".repeat(S.err)+'</div><div>'+word+'</div><div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:340px">'+kb+'</div><div class="dj-log">'+esc(S.log||(mine?"sua vez, escolhe uma letra":"vez de "+nm(S.turn)))+'</div></div>'; },
  act(S,a){ const me=seatOf(); if(me<0||S.wn>=0||S.err>=6||S.turn!==me||!a.startsWith("l:")) return false; const c=a.slice(2); if(S.g.includes(c)) return false; S.g.push(c);
    if(S.w.includes(c)){ sfx("tap"); if(fDone(S)){ S.wn=me; S.log=nm(me)+" acertou a última letra!"; gxWin({stars:3,msg:nm(me)+" completou: "+S.w}); return; } S.log=nm(me)+" acertou "+c; S.turn=1-me; return; }
    S.err++; sfx("nope"); if(S.err>=6){ S.log="a forca venceu 😭 era "+S.w; F.gxLose&&F.gxLose("era "+S.w); return; } S.log=nm(me)+" errou "+c; S.turn=1-me; },
  art(g){ g.strokeStyle="#D4537E"; g.lineWidth=2; g.beginPath(); g.moveTo(8,26); g.lineTo(8,6); g.lineTo(22,6); g.lineTo(22,11); g.stroke(); }});
/* ---------- stop ---------- */
const SC=["nome","animal","cor","comida","lugar","objeto"], SL="ABCDEFGHILMNOPRSTV".split("");
const norm=t=>String(t||"").trim().toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const stTyped={};
function stScore(S){ const t=[0,0]; S.res=SC.map((_,i)=>{ const a=[0,1].map(k=>norm(S.ans[k][i])), ok=a.map(x=>x&&x[0]===S.letter); const row=[0,1].map(k=>!ok[k]?0:(ok[1-k]&&a[0]===a[1]?5:10)); t[0]+=row[0]; t[1]+=row[1]; return row; }); return t; }
reg({id:"stop2",t:"Stop",d:"Stop de 2: uma letra, várias categorias. Respostas iguais valem 5, diferentes 10. Precisa de sala (👥).",strictTurn:true,
  rules:"Sorteia uma letra. Cada uma preenche as categorias começando com ela (uma de cada vez, a segunda não vê as respostas da primeira). Resposta igual vale 5, diferente vale 10, errada ou vazia 0.",
  firstTurn:(S,p)=>p[0],
  start(lv,diff,r){ return {letter:F.gShuffle(r,SL)[0],ans:[null,null],turn:0,w:-1,res:null,tot:null,log:""}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; const mine=S.turn===me&&S.w<0&&!S.ans[me];
    if(S.res){ return '<div class="dj">'+top(S)+'<div class="dj-log">letra '+S.letter+'</div><table style="border-collapse:collapse;font:600 13px system-ui,sans-serif;color:#fff">'+SC.map((c,i)=>'<tr><td style="padding:4px 8px;opacity:.7">'+c+'</td>'+[0,1].map(k=>'<td style="padding:4px 8px;color:'+cl(k)+'">'+esc(S.ans[k][i]||"—")+' <b>'+S.res[i][k]+'</b></td>').join("")+'</tr>').join("")+'<tr><td></td>'+[0,1].map(k=>'<td style="padding:6px 8px;color:'+cl(k)+'">total <b>'+S.tot[k]+'</b></td>').join("")+'</tr></table><div class="dj-log">'+esc(S.log)+'</div></div>'; }
    return '<div class="dj">'+top(S)+'<div style="font:700 56px/1 system-ui,sans-serif;color:'+cl(S.turn)+'">'+S.letter+'</div>'
      +(mine?SC.map((c,i)=>'<input data-stp="'+i+'" value="'+esc(stTyped[i]||"")+'" placeholder="'+c+'" autocomplete="off" style="width:min(86vw,300px);height:42px;border:2px solid #D4537E;background:#151317;color:#fff;padding:0 10px;font:600 16px system-ui,sans-serif">').join("")+'<button type="button" class="dj-btn" data-act="gx" data-a="ok">enviar ✅</button>':'')
      +'<div class="dj-log">'+esc(mine?"sua vez de preencher":"vez de "+nm(S.turn))+'</div></div>'; },
  act(S,a){ const me=seatOf(); if(me<0||S.w>=0||S.turn!==me||S.ans[me]||a!=="ok") return false;
    const v=[...document.querySelectorAll("input[data-stp]")].map(e=>e.value); SC.forEach((_,i)=>stTyped[i]=""); S.ans[me]=SC.map((_,i)=>String(v[i]||"").trim()); sfx("tap");
    if(S.ans[0]&&S.ans[1]){ const t=stScore(S); S.tot=t; if(t[0]===t[1]){ S.w=2; S.log="empate!"; gxWin({stars:2,msg:"empate no stop!"}); } else { const w=t[0]>t[1]?0:1; S.w=w; S.log=nm(w)+" ganhou!"; gxWin({stars:3,msg:nm(w)+" ganhou o stop!"}); } }
    else S.turn=1-me; },
  art(g){ g.fillStyle="#D01B2F"; g.fillRect(8,8,16,16); }});
document.addEventListener("input",e=>{ const t=e.target; if(t&&t.dataset&&t.dataset.stp!=null) stTyped[t.dataset.stp]=t.value; },true);
/* ---------- desenha e adivinha ---------- */
const DW="GATO CASA SOL LUA CORACAO PIZZA BATERIA VIOLAO FLOR ARVORE ESTRELA BOLO SORVETE ONIBUS PRAIA MONTANHA OCULOS CHAPEU GUARDA-CHUVA BORBOLETA PEIXE CARRO LIVRO CAFE FOGUETE BALAO PRESENTE CORUJA ANEL".split(" ");
let dpStrokes=[], dpCur=null;
const poly=a=>'<polyline fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="'+a.map(p=>p[0]+","+p[1]).join(" ")+'"/>';
reg({id:"desenha2",t:"Desenha e adivinha",d:"Uma desenha, a outra adivinha, e depois trocam. Precisa de sala (👥).",strictTurn:true,
  rules:"Quem desenha vê a palavra, faz o desenho e toca em enviar. Aí a outra tenta adivinhar o quanto quiser, ou desiste. Acertou, as duas ganham.",
  firstTurn:(S,p)=>p[S.d],
  start(lv,diff,r){ const d=r()<.5?0:1; return {word:F.gShuffle(r,DW)[0],d,turn:d,sent:false,strokes:[],tries:[],w:-1,log:""}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; const drawer=S.d===me, mine=S.turn===me&&S.w<0;
    const svg=(inner,att)=>'<svg viewBox="0 0 300 300" '+(att||"")+' style="width:min(92vw,340px);height:min(92vw,340px);background:#151317;border:3px solid '+cl(S.d)+';touch-action:none">'+inner+'</svg>';
    let body;
    if(S.w>=0) body=svg(S.strokes.map(poly).join(""))+'<div class="dj-log" style="font-size:18px">'+esc(S.log)+'</div>';
    else if(!S.sent) body=drawer?'<div class="dj-log" style="font-size:18px">desenha: <b>'+esc(S.word)+'</b></div>'+svg("",'data-pad="1"')+'<div style="display:flex;gap:8px"><button type="button" class="dj-btn" data-act="gx" data-a="undo" style="background:#333;border-color:#555">↩</button><button type="button" class="dj-btn" data-act="gx" data-a="send">enviar ✅</button></div>':'<div class="dj-log">'+esc(nm(S.d))+' tá desenhando…</div>'+svg("");
    else body=svg(S.strokes.map(poly).join(""))+'<div class="dj-log">'+S.word.length+' letras'+(S.tries.length?' · tentativas: '+S.tries.map(esc).join(", "):"")+'</div>'
      +(!drawer&&mine?'<input data-gs="1" placeholder="o que é?" autocomplete="off" style="width:min(80vw,260px);height:42px;border:2px solid #D4537E;background:#151317;color:#fff;padding:0 10px;font:600 16px system-ui,sans-serif"><div style="display:flex;gap:8px"><button type="button" class="dj-btn" data-act="gx" data-a="g">chutar</button><button type="button" class="dj-btn" data-act="gx" data-a="giveup" style="background:#333;border-color:#555">desistir</button></div>':'<div class="dj-log">'+(drawer?"ela tá adivinhando…":"")+'</div>');
    return '<div class="dj">'+top(S)+body+'</div>'; },
  act(S,a){ const me=seatOf(); if(me<0||S.w>=0||S.turn!==me) return false;
    if(!S.sent){ if(S.d!==me) return false; if(a==="undo"){ dpStrokes.pop(); const sv=document.querySelector("svg[data-pad]"); if(sv) sv.innerHTML=dpStrokes.map(poly).join(""); return false; }
      if(a!=="send"||!dpStrokes.length){ if(a==="send") F.toast("desenha alguma coisa 😅"); return false; }
      S.strokes=dpStrokes.slice(0,80).map(st=>st.slice(0,400)); dpStrokes=[]; S.sent=true; S.turn=1-me; S.log=""; sfx("tap"); return; }
    if(S.d===me) return false;
    if(a==="giveup"){ S.w=2; S.log="era "+S.word+" 😅"; F.gxLose("era "+S.word); return; }
    if(a==="g"){ const e=document.querySelector("input[data-gs]"); const g=norm(e&&e.value).replace(/[^A-Z]/g,""); if(!g) return false;
      if(g===norm(S.word).replace(/[^A-Z]/g,"")){ S.w=me; S.log=nm(me)+" acertou: "+S.word+"!"; gxWin({stars:3,msg:"acertou "+S.word+"!"}); return; }
      S.tries.push(e.value.trim().slice(0,20)); sfx("nope"); return; } return false; },
  art(g){ g.strokeStyle="#D4537E"; g.lineWidth=3; g.beginPath(); g.moveTo(6,24); g.quadraticCurveTo(14,4,26,12); g.stroke(); }});
(function(){ const pt=(e,sv)=>{ const r=sv.getBoundingClientRect(); return [Math.round((e.clientX-r.left)/r.width*300),Math.round((e.clientY-r.top)/r.height*300)]; };
  document.addEventListener("pointerdown",e=>{ const sv=e.target.closest&&e.target.closest("svg[data-pad]"); if(!sv) return; e.preventDefault(); try{ sv.setPointerCapture(e.pointerId); }catch(x){} dpCur=[pt(e,sv)]; dpStrokes.push(dpCur); sv.innerHTML=dpStrokes.map(poly).join(""); },true);
  document.addEventListener("pointermove",e=>{ if(!dpCur) return; const sv=document.querySelector("svg[data-pad]"); if(!sv) return; dpCur.push(pt(e,sv)); sv.innerHTML=dpStrokes.map(poly).join(""); },true);
  const up=()=>{ dpCur=null; }; document.addEventListener("pointerup",up,true); document.addEventListener("pointercancel",up,true); })();
})();
