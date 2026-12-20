/* ======== BELE · UNO (de 2, em sala) ========
   jogo novo do fliperama, só pra 2 jogadoras em sala (👥 jogar de 2). regras:
   mesma cor ou mesmo número/símbolo · pulo e inverte = joga de novo · +2 e +4 = a outra compra e perde a vez
   coringa muda a cor · sem carta jogável: compra 1. quem esvaziar a mão primeiro ganha.
   arte própria: defina window.UNO_ART = { back:"url", cards:{ R5:"url", WW:"url", ... } } antes deste arquivo e as cartas usam sua imagem. */
(function(){
"use strict";
const F=window.__FLIP; if(!F||!window.BeleDuo) return;
const gxReg=d=>F.gxReg(d), gShuffle=(r,a)=>F.gShuffle(r,a), sfx=(k,n)=>F.sfx(k,n), esc=s=>F.esc(s), gxWin=o=>F.gxWin(o);
const COL={R:"#E23B3B",Y:"#F2C230",G:"#3FAE5A",B:"#3B7DD8",W:"#2b2b2b"};
const SYM={S:"⊘",R:"⇄",D:"+2",W:"★",F:"+4"};
const label=c=>{ const v=c[1]; if(c[0]==="W") return v==="F"?"+4":"★"; return SYM[v]&&/[SRD]/.test(v)?SYM[v]:v; };
function build(){ const d=[]; "RYGB".split("").forEach(c=>{ d.push(c+"0"); for(let n=1;n<=9;n++){ d.push(c+n,c+n); } ["S","R","D"].forEach(s=>d.push(c+s,c+s)); }); for(let i=0;i<4;i++) d.push("WW","WF"); return d; }
const isWild=c=>c[0]==="W";
function playable(S,c){ const top=S.disc[S.disc.length-1]; return isWild(c)||c[0]===S.color||(!isWild(top)&&c[1]===top[1]); }
function refill(S){ if(S.deck.length) return; const top=S.disc.pop(); S.deck=S.disc.sort(()=>Math.random()-.5); S.disc=[top]; }
function draw(S,seat,n){ for(let i=0;i<n;i++){ refill(S); if(!S.deck.length) return; S.hands[seat].push(S.deck.pop()); } }
const art=()=>window.UNO_ART||{};
function cardHTML(c,attrs,cls){ const a=art().cards&&art().cards[c]; const st=a?'background:url('+a+') center/cover;color:transparent;':'background:'+COL[c[0]]+';';
  return '<button type="button" class="uno-c '+(cls||"")+'" style="'+st+'" '+attrs+'>'+(a?"":'<span>'+label(c)+'</span>')+'</button>'; }
function backHTML(small){ const a=art().back; return '<span class="uno-c back" style="'+(small?'width:22px;height:32px;':'')+(a?'background:url('+a+') center/cover;':'')+'"></span>'; }
const CSS='.uno{display:flex;flex-direction:column;gap:12px;align-items:center}.uno *{border-radius:0}'
+'.uno-c{width:52px;height:76px;border:3px solid #fff;color:#fff;font:700 20px/1 system-ui,sans-serif;display:inline-flex;align-items:center;justify-content:center;padding:0;cursor:pointer;flex:none;box-shadow:0 0 0 1px #0004}'
+'.uno-c.back{background:#1b181d;cursor:default;border-color:#D4537E}.uno-c.back span{font-size:13px}.uno-c.dim{opacity:.4}.uno-c.go{transform:translateY(-6px);box-shadow:0 0 0 2px #D4537E}'
+'.uno-c.big{width:78px;height:112px;font-size:30px}.uno-row{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}'
+'.uno-hand{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:100%;padding-top:8px}.uno-opp{display:flex;align-items:center;gap:8px;font:600 13px system-ui,sans-serif}'
+'.uno-pick{display:flex;gap:8px}.uno-pick button{width:52px;height:52px;border:3px solid #fff;padding:0;cursor:pointer}.uno-cur{width:22px;height:22px;border:2px solid #fff;display:inline-block}'
+'.uno-log{min-height:18px;font:600 14px system-ui,sans-serif;text-align:center}.uno-btn{height:40px;padding:0 14px;border:2px solid #D4537E;background:#D4537E;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer}';
const st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
const duo=()=>window.BeleDuo;
const seatOf=()=>{ const D=duo(); return D?D.seat():-1; };
const nm=seat=>{ const D=duo(); const p=D&&D.state.st&&D.state.st.players[seat]; return p?D.nameOf(p):"ela"; };
const cl=seat=>{ const D=duo(); const p=D&&D.state.st&&D.state.st.players[seat]; return p?D.colorOf(p):"#D4537E"; };

gxReg({id:"uno",cat:"classicos",t:"UNO",d:"Jogo de cartas de 2: mesma cor ou número, +2, +4, coringa. Precisa de sala (👥).",shared:true,strictTurn:true,noPass:true,firstTurn:(S,players)=>players[S.turn],
  rules:"Jogue uma carta da mesma cor ou do mesmo número ou símbolo. Pulo e inverte deixam você jogar de novo; +2 e +4 fazem a outra comprar e perder a vez; coringa muda a cor. Sem carta pra jogar? Compre uma. Quem esvaziar a mão primeiro ganha.",
  start(lv,diff,r){ let deck=gShuffle(r,build()); const hands=[deck.splice(0,7),deck.splice(0,7)]; let first=null; const rest=[];
    while(deck.length){ const c=deck.pop(); if(/^[RYGB][0-9]$/.test(c)){ first=c; break; } rest.push(c); } deck=deck.concat(rest);
    return {deck,disc:[first||"R0"],hands,turn:0,color:(first||"R0")[0],drew:false,log:"",w:-1,pick:null}; },
  view(S){ const seat=seatOf();
    if(seat<0) return '<div class="uno"><p class="uno-log">o UNO é de 2 — crie uma sala pra jogar</p><button type="button" class="uno-btn" data-duo="fab">👥 jogar de 2</button></div>';
    const opp=1-seat, mine=S.turn===seat&&S.w<0, top=S.disc[S.disc.length-1];
    const oppRow='<div class="uno-opp"><span class="dp" style="display:inline-flex;width:24px;height:24px;align-items:center;justify-content:center;background:'+cl(opp)+';color:#fff">'+esc((nm(opp)||"?")[0].toUpperCase())+'</span><span>'+esc(nm(opp))+' · '+S.hands[opp].length+' cartas'+(S.hands[opp].length===1?' · UNO!':'')+'</span></div>'
      +'<div class="uno-row">'+S.hands[opp].slice(0,14).map(()=>backHTML(true)).join("")+'</div>';
    const mid='<div class="uno-row"><button type="button" class="uno-c back'+(mine&&!S.drew?" go":"")+'" data-act="gx" data-a="d" aria-label="comprar"><span>'+S.deck.length+'</span></button>'
      +cardHTML(top,'disabled','big')+'<span class="uno-cur" style="background:'+COL[S.color]+'" title="cor atual"></span></div>';
    const log='<div class="uno-log">'+esc(S.log||(mine?"sua vez":"vez de "+nm(S.turn)))+'</div>';
    const pick=S.pick!=null?'<div class="uno-pick">'+"RYGB".split("").map(c=>'<button type="button" style="background:'+COL[c]+'" data-act="gx" data-a="c:'+c+'" aria-label="cor"></button>').join("")+'</div>':"";
    const pass=mine&&S.drew?'<button type="button" class="uno-btn" data-act="gx" data-a="pass">passar a vez</button>':"";
    const hand='<div class="uno-hand">'+S.hands[seat].map((c,i)=>cardHTML(c,'data-act="gx" data-a="p:'+i+'"',mine&&playable(S,c)?"go":(mine?"dim":""))).join("")+'</div>';
    return '<div class="uno">'+oppRow+mid+log+pick+pass+hand+'</div>'; },
  act(S,a){ const seat=seatOf(); if(seat<0||S.w>=0||S.turn!==seat) return false; const opp=1-seat;
    if(a==="d"){ if(S.drew||S.pick!=null) return false; draw(S,seat,1); S.drew=true; const c=S.hands[seat][S.hands[seat].length-1];
      if(!playable(S,c)){ S.turn=opp; S.drew=false; S.log=nm(seat)+" comprou e passou"; } else S.log=nm(seat)+" comprou uma carta"; sfx("tap"); return; }
    if(a==="pass"){ if(!S.drew) return false; S.turn=opp; S.drew=false; S.log=nm(seat)+" passou"; return; }
    let idx=-1, color=null;
    if(a.startsWith("p:")){ idx=+a.slice(2); const c=S.hands[seat][idx]; if(!c||!playable(S,c)){ sfx("nope"); return false; } if(isWild(c)){ S.pick=idx; return; } }
    else if(a.startsWith("c:")){ if(S.pick==null) return false; idx=S.pick; color=a.slice(2); S.pick=null; } else return false;
    const c=S.hands[seat].splice(idx,1)[0]; S.disc.push(c); S.color=color||c[0]; S.drew=false; sfx("tap");
    let again=false, msg=nm(seat)+" jogou";
    if(c[1]==="S"||c[1]==="R"){ again=true; msg=nm(seat)+" jogou "+(c[1]==="S"?"pulo":"inverte")+" e joga de novo"; }
    else if(c[1]==="D"){ draw(S,opp,2); again=true; msg=nm(opp)+" comprou 2 e perdeu a vez"; }
    else if(c==="WF"){ draw(S,opp,4); again=true; msg=nm(opp)+" comprou 4 e perdeu a vez"; }
    if(S.hands[seat].length===0){ S.w=seat; S.log=nm(seat)+" ganhou!"; gxWin({stars:3,msg:nm(seat)+" ganhou o UNO!"}); return; }
    if(S.hands[seat].length===1) msg+=" · UNO!";
    S.log=msg; if(!again) S.turn=opp; },
  art(g){ ["#E23B3B","#F2C230","#3FAE5A","#3B7DD8"].forEach((c,i)=>{ g.fillStyle=c; g.fillRect(6+i*10,6,8,16); }); }});

})();
