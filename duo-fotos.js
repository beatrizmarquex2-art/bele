/* ======== BELE · quebra-cabeça e memória com as fotos de vocês (álbum compartilhado: pasta album/) ======== */
(function(){
"use strict";
const F=window.__FLIP; if(!F||!window.BeleDuo) return;
const gxReg=d=>F.gxReg(d), sfx=(k,n)=>F.sfx(k,n), esc=s=>F.esc(s), gxWin=o=>F.gxWin(o);
const duo=()=>window.BeleDuo, PINK="#D4537E";
const IMGS=[...Array(11).keys()].map(i=>"album/f"+String(i+1).padStart(2,"0")+".jpg");
const seatOf=()=>{ const D=duo(); return D?D.seat():-1; };
const pl=s=>{ const D=duo(); return D&&D.state.st&&D.state.st.players[s]; };
const nm=s=>{ const D=duo(),p=pl(s); return p?D.nameOf(p):"ela"; };
const cl=s=>{ const D=duo(),p=pl(s); return p?D.colorOf(p):PINK; };
const CSS='.ft{display:flex;flex-direction:column;gap:10px;align-items:center}.ft *{border-radius:0}.ft-log{min-height:18px;font:600 14px system-ui,sans-serif;text-align:center}.ft-top{display:flex;gap:14px;align-items:center;font:600 13px system-ui,sans-serif}'
+'.ft-b{width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;color:#fff;font:700 12px system-ui,sans-serif}'
+'.fq{display:grid;width:min(94vw,360px);aspect-ratio:1;gap:2px}.fq button{border:0;padding:0;cursor:pointer;min-width:0;background-color:#222}.fq button.ok{box-shadow:inset 0 0 0 2px #ffd84d}.fq button.s{outline:3px solid #fff;outline-offset:-3px}'
+'.fm{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:min(94vw,360px)}.fm button{aspect-ratio:1;border:3px solid '+PINK+';padding:0;cursor:pointer;background:#1b181d center/cover;color:#fff;font-size:26px;min-width:0}.fm button.up{border-color:#fff}.fm button.ok{border-color:#ffd84d}'
+'.ft-btn{height:42px;padding:0 14px;border:2px solid '+PINK+';background:'+PINK+';color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}';
const st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
const nolive='<div class="ft"><p class="ft-log">esse jogo é de 2 — crie uma sala pra jogar</p><button type="button" class="ft-btn" data-duo="fab">👥 jogar de 2</button></div>';
const top=S=>'<div class="ft-top">'+[0,1].map(s=>'<span style="display:inline-flex;gap:6px;align-items:center;opacity:'+(S.turn==null||(S.turn===s&&S.w<0)?1:.55)+'"><span class="ft-b" style="background:'+cl(s)+'">'+esc((nm(s)||"?")[0].toUpperCase())+'</span>'+(s===seatOf()?"você":esc(nm(s)))+(S.sc?' <b>'+S.sc[s]+'</b>':'')+'</span>').join("")+'</div>';

/* quebra-cabeça: coop = mesmo tabuleiro, contra = corrida com a mesma foto */
gxReg({id:"quebra2",cat:"observacao",t:"Quebra-cabeça de vocês",d:"Monte uma foto de vocês duas, juntas ou numa corrida. Precisa de sala (👥).",
  rules:"Toque em duas peças pra trocar de lugar. A borda dourada mostra peça no lugar certo. Juntas: vocês dividem o mesmo quebra-cabeça. Contra: cada uma monta o seu, quem terminar primeiro ganha.",
  start(lv,diff,r){ const n=4; let order; do{ order=F.gShuffle(r,[...Array(n*n).keys()]); }while(order.every((v,i)=>v===i)); return {n,img:F.gShuffle(r,IMGS)[0],order,sel:-1,moves:0}; },
  view(S){ if(seatOf()<0) return nolive; const n=S.n;
    return '<div class="ft">'+top({})+'<div class="fq" style="grid-template-columns:repeat('+n+',1fr)">'+S.order.map((p,i)=>'<button type="button" class="'+(p===i?"ok ":"")+(S.sel===i?"s":"")+'" data-act="gx" data-a="t:'+i+'" style="background-image:url('+S.img+');background-size:'+n*100+'% '+n*100+'%;background-position:'+((p%n)/(n-1)*100)+'% '+(((p/n)|0)/(n-1)*100)+'%"></button>').join("")+'</div><div class="ft-log">'+S.moves+' trocas</div></div>'; },
  act(S,a){ if(!a.startsWith("t:")) return false; const i=+a.slice(2); if(S.sel<0){ S.sel=i; sfx("tap"); return; } if(S.sel===i){ S.sel=-1; return; }
    const t=S.order[i]; S.order[i]=S.order[S.sel]; S.order[S.sel]=t; S.sel=-1; S.moves++; sfx("tap");
    if(S.order.every((v,k)=>v===k)) gxWin({stars:3,msg:"montado em "+S.moves+" trocas!"}); },
  art(g){ for(let i=0;i<4;i++){ g.fillStyle=["#D4537E","#D01B2F","#F3E7D4","#7fb7ff"][i]; g.fillRect(8+(i%2)*9,8+((i/2)|0)*9,8,8); } }});

/* memória: vez alternada, cada par vale 1 ponto, acertou joga de novo */
gxReg({id:"memoria2",cat:"memoria",t:"Memória de vocês",d:"Jogo da memória com as fotos de vocês: quem achar mais pares ganha. Precisa de sala (👥).",shared:true,strictTurn:true,noPass:true,firstTurn:(S,p)=>p[S.turn],
  rules:"Vire duas cartas. Se forem iguais, o par é seu e você joga de novo. Se errar, passa a vez e as cartas viradas ficam à mostra até a outra jogar. Quem juntar mais pares ganha.",
  start(lv,diff,r){ const pics=F.gShuffle(r,IMGS).slice(0,8); const cards=F.gShuffle(r,pics.flatMap((p,i)=>[{p,id:i},{p,id:i}])); return {cards,open:[],ok:[],sc:[0,0],turn:0,w:-1,log:""}; },
  view(S){ const me=seatOf(); if(me<0) return nolive; const mine=S.turn===me&&S.w<0;
    return '<div class="ft">'+top(S)+'<div class="fm">'+S.cards.map((c,i)=>{ const up=S.open.includes(i)||S.ok.includes(c.id); return '<button type="button" class="'+(S.ok.includes(c.id)?"ok ":up?"up":"")+'" '+(up||!mine?"disabled ":"")+'data-act="gx" data-a="c:'+i+'" style="'+(up?"background-image:url("+c.p+")":"")+'">'+(up?"":"♥")+'</button>'; }).join("")+'</div><div class="ft-log">'+esc(S.log||(mine?"sua vez":"vez de "+nm(S.turn)))+'</div></div>'; },
  act(S,a){ const me=seatOf(); if(me<0||S.w>=0||S.turn!==me||!a.startsWith("c:")) return false; const i=+a.slice(2);
    if(S.open.length>=2) S.open=[]; if(S.open.includes(i)||S.ok.includes(S.cards[i].id)) return false;
    S.open.push(i); sfx("tap");
    if(S.open.length===2){ const [x,y]=S.open.map(j=>S.cards[j]);
      if(x.id===y.id){ S.ok.push(x.id); S.sc[me]++; S.open=[]; S.log=nm(me)+" achou um par!"; sfx("match");
        if(S.ok.length===S.cards.length/2){ const w=S.sc[0]===S.sc[1]?2:(S.sc[0]>S.sc[1]?0:1); S.w=w; S.log=w===2?"empate!":nm(w)+" ganhou!"; gxWin({stars:w===2?2:3,msg:w===2?"empate na memória!":nm(w)+" ganhou a memória!"}); } }
      else { S.log=nm(me)+" errou"; S.turn=1-me; } } },
  art(g){ g.fillStyle="#D4537E"; g.fillRect(6,8,9,12); g.fillRect(17,8,9,12); }});
})();
