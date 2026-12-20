/* ======== BELE · duo.js — jogar de 2 (sala por código, tempo real, pausa, vez, cores) ========
   camada por cima dos jogos do fliperama: não muda regra nem visual de nenhum jogo.
   - sala de 4 letras; broadcast do supabase em tempo real + cópia na tabela "games" (id duo_CODE) pra voltar se cair
   - modos: juntas (mesmo tabuleiro, estado sincronizado) / contra (mesma fase, cada uma no seu, barrinha ao vivo)
   - vez: jogada · rodada · livre   |   fase: aprovar · roleta · sorte
   - pausa nas duas telas, passar a vez, voltar pra sala, cores (bea vermelho, lê rosa)
   teste local: abrir com ?duotest=a e ?duotest=b (usa BroadcastChannel no lugar do supabase) */
(function(){
"use strict";
if(window.BeleDuo) return;
const F=window.__FLIP; if(!F) return;
const GBY=F.GBY, GX=F.GX, route=()=>F.route(), render=()=>F.render(), gxArea=()=>F.gxArea(), gxPaint=()=>F.gxPaint(), toast=(m,a)=>F.toast(m,a), gxRng=s=>F.gxRng(s);
const RED="#D01B2F", PINK="#D4537E";
const TEST=(location.search.match(/[?&]duotest=([a-z0-9]+)/)||[])[1]||null;
const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));
const sig=o=>JSON.stringify(o);
const now=()=>Date.now();
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=(s,r)=>(r||document).querySelector(s);
const LS="bele:duo", MAXAGE=8*3600e3;
const E={me:null,sb:null,names:{}};
const D={code:null,st:null,tx:null,online:false,peerOn:false,local:null,lastSig:"",lastS:null,retry:0,dbT:0,resT:0,sheet:{mode:"coop",turn:"jogada",pick:"aprovar"},rouT:0,panel:false};

/* ---------- adaptadores por jogo (só o que cada um precisa pra rodar de 2) ---------- */
const TRANSIENT=new Set(["sel","msg","cur","open","shake","hint","flash","busy","over"]);
function dkey(S){ const o={}; for(const k in S){ if(k[0]==="_"||TRANSIENT.has(k)) continue; o[k]=S[k]; } return sig(o); }
const memAd={ key:S=>S.moves+"|"+S.ok.length, pass:(p,n)=>n.ok.length===p.ok.length, prog:S=>S.ok.length/S.n,
  onRemote:S=>{ if(S.open&&S.open.length>=2) setTimeout(()=>{ if(GX.S===S&&S.open.length>=2){ S.open=[]; try{ gxArea(); }catch(e){} } },900); } };
const AD={
  termo:{ key:S=>S.g.length+"|"+S.solved.join(","), rkey:S=>S.solved.filter(x=>x>=0).length,
    prog:S=>{ const n=S.w.length, s=S.solved.filter(x=>x>=0).length; return Math.min(.95,s/n*.8+S.g.length/S.tries*.2); } },
  cacapalavras:{ key:S=>S.found.length+"|"+S.msg+"|"+(S.sel==null?"n":"s"), mid:S=>S.sel!=null, rkey:S=>S.found.length, prog:S=>S.found.length/S.placed.length,
    stamp:(S,me)=>{ S._by=S._by||{}; S.found.forEach(i=>{ if(!S._by[i]) S._by[i]=me; }); } },
  cruzadas:{ key:S=>S.rows.filter(r=>r.ok).length+"", rkey:S=>S.rows.filter(r=>r.ok).length, prog:S=>S.rows.filter(r=>r.ok).length/S.rows.length },
  quebra:{ key:S=>S.moves+"", mid:S=>S.sel>=0, prog:S=>{ let c=0; S.order.forEach((v,i)=>{ if(v===i) c++; }); return c/S.order.length; } },
  "memoria-fotos":memAd, "memoria-img":memAd, pares:memAd,
  uno:{ nextTurn:(S,players)=>S.w>=0?null:players[S.turn] },
  velha2:{ nextTurn:(S,players)=>S.w>=0?null:players[S.turn] },
  damas2:{ nextTurn:(S,players)=>S.w>=0?null:players[S.turn] },
  forca2:{ nextTurn:(S,players)=>S.wn>=0||S.err>=6?null:players[S.turn] },
  ludo2:{ nextTurn:(S,players)=>S.w>=0?null:players[S.turn] },
  stop2:{ nextTurn:(S,players)=>S.w>=0?null:players[S.turn] },
  desenha2:{ nextTurn:(S,players)=>S.w>=0?null:players[S.turn] },
  combina2:{ nextTurn:(S,players)=>S.w>=0?null:players[S.turn] },
  setas2:{ nextTurn:(S,players)=>S.w>=0?null:players[S.turn] },
  memoria2:{ nextTurn:(S,players)=>S.w>=0?null:players[S.turn] },
  quebra2:{ key:S=>S.moves+"", mid:S=>S.sel>=0, prog:S=>{ let c=0; S.order.forEach((v,i)=>{ if(v===i) c++; }); return c/S.order.length; } },
  sudoku2:{ key:S=>S.v.join(""), prog:S=>{ let a=0,b=0; S.puz.forEach((g,i)=>{ if(!g){ b++; if(S.v[i]===S.sol[i]) a++; } }); return b?a/b:0; } },
  roda2:{ key:S=>S.found.length+"|"+S.bonus.length, mid:S=>S.cur&&S.cur.length>0, rkey:S=>S.found.length, prog:S=>S.found.length/S.goal },
  conexo:{ key:S=>S.done.length+"|"+S.err, rkey:S=>S.done.length, prog:S=>S.done.length/(S.p?S.p.length:4) },
  picross:{ key:S=>S.g.join(""), prog:S=>{ let a=0,b=0; S.sol.forEach((v,i)=>{ if(v===1){ b++; if(S.g[i]===1) a++; } }); return b?a/b:0; } },
  garrafas:{ key:S=>S.moves+"", mid:S=>S.sel>=0, prog:S=>{ const cols=new Set(); S.t.forEach(b=>b.forEach(c=>cols.add(c))); const ok=S.t.filter(b=>b.length===S.cap&&b.every(x=>x===b[0])).length; return cols.size?ok/cols.size:0; } },
  fluxo:{ key:S=>JSON.stringify(S.lines), prog:S=>S.lines.filter(l=>l&&l.length>1).length/S.lines.length },
  cacanum:{ key:S=>S.list.filter(x=>x.ok).length+"|"+S.miss, mid:S=>S.a!=null, rkey:S=>S.list.filter(x=>x.ok).length, prog:S=>S.list.filter(x=>x.ok).length/S.list.length },
  prateleira:{ key:S=>S.moves+"", mid:S=>S.sel!=null, prog:S=>S.total?S.cleared/S.total:0 },
  junta3:{ key:S=>S.moves+"", prog:S=>S.items.length?S.gone.length/S.items.length:0 },
  senha:{ key:S=>S.rows.length+"", rkey:S=>S.rows.length }
};
function ad(id){ return AD[id]||{}; }

/* ---------- identidade e utilidades ---------- */
function nameOf(u){ return (D.st&&D.st.names&&D.st.names[u])||E.names[u]||(u===E.me?"eu":"ela"); }
function myName(){ return (E.names&&E.names[E.me]&&E.names[E.me]!=="você")?E.names[E.me]:(TEST?E.names[E.me]:"eu"); }
function colorOf(u){ const n=nameOf(u)||""; if(/^l[eê]/i.test(n)) return PINK; if(/^(bea|bia)/i.test(n)) return RED;
  const i=D.st?D.st.players.indexOf(u):0; return i===1?PINK:RED; }
function initial(u){ return (nameOf(u)||"?").trim().charAt(0).toUpperCase(); }
function other(st){ return st.players.find(x=>x!==E.me)||E.me; }
function fmt(ms){ const s=Math.floor(ms/1000); return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); }
const route2=()=>{ try{ return route(); }catch(e){ return ""; } };
const roomOn=()=>!!(D.st&&D.code);
const active=()=>roomOn()&&D.st.game&&GX.cur===D.st.game&&GX.S&&route2()==="jogo";
const shared=st=>!!st&&(st.mode==="coop"||!!(GBY[st.game]&&GBY[st.game].shared));

/* ---------- armazenamento local da sala (voltar se cair) ---------- */
function persistLS(){ try{ if(D.code) localStorage.setItem(LS,sig({code:D.code,at:now()})); else localStorage.removeItem(LS); }catch(e){} }
function saveLocalS(){ if(!D.st||!D.local||shared(D.st)||!GX.S) return; try{ localStorage.setItem(LS+":s:"+D.code,sig({round:D.st.round,S:GX.S,ms:elapsed()})); }catch(e){} }

/* ---------- cópia no banco (tabela games) ---------- */
const dbId=c=>"duo_"+c;
async function dbLoad(code){
  if(TEST){ try{ return JSON.parse(localStorage.getItem("duodb_"+code)||"null"); }catch(e){ return null; } }
  try{ const r=await E.sb.from("games").select("*").eq("id",dbId(code)).maybeSingle(); return r&&r.data&&r.data.state||null; }catch(e){ return null; } }
async function dbSaveNow(){ if(!D.st) return;
  if(TEST){ try{ localStorage.setItem("duodb_"+D.code,sig(D.st)); }catch(e){} return; }
  try{ await E.sb.from("games").upsert({id:dbId(D.code),state:D.st,updated_at:new Date().toISOString()}); }catch(e){} }
function dbSaveSoon(){ clearTimeout(D.dbT); D.dbT=setTimeout(dbSaveNow,1200); }

/* ---------- transporte ---------- */
function send(m){ m.from=E.me; try{ D.tx&&D.tx.send(m); }catch(e){} }
function openChannel(code){
  closeChannel();
  if(TEST){ const bc=new BroadcastChannel("duo-"+code); bc.onmessage=e=>onMsg(e.data); D.tx={send:m=>bc.postMessage(m),close:()=>bc.close()}; D.online=true; send({t:"hello"}); send({t:"st",st:D.st}); paintUI(); return; }
  const my=++D.retry;
  const ch=E.sb.channel("duo-"+code,{config:{broadcast:{self:false,ack:false},presence:{key:E.me}}});
  ch.on("broadcast",{event:"m"},({payload})=>onMsg(payload));
  ch.on("presence",{event:"sync"},()=>{ try{ const s=ch.presenceState(); D.peerOn=Object.keys(s).some(k=>k!==E.me); paintUI(); }catch(e){} });
  ch.subscribe(async status=>{
    if(my!==D.retry) return;
    if(status==="SUBSCRIBED"){ D.online=true; try{ ch.track({at:now()}); }catch(e){} send({t:"hello"}); if(D.st) send({t:"st",st:D.st});
      const db=await dbLoad(code); if(db&&D.st&&db.v>D.st.v) adopt(db); paintUI(); }
    else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"||status==="CLOSED"){ D.online=false; paintUI(); if(roomOn()) setTimeout(()=>{ if(my===D.retry&&roomOn()) openChannel(D.code); },1500+Math.random()*1500); }
  });
  D.tx={send:m=>ch.send({type:"broadcast",event:"m",payload:m}),close:()=>{ try{ E.sb.removeChannel(ch); }catch(e){} }};
}
function closeChannel(){ D.retry++; if(D.tx){ try{ D.tx.close(); }catch(e){} } D.tx=null; D.online=false; D.peerOn=false; }
function onMsg(m){ if(!m||m.from===E.me) return; D.lastSeen=now(); if(m.t!=="bye"&&!D.peerOn){ D.peerOn=true; paintUI(); }
  if(m.t==="ping") return;
  if(m.t==="hello"){ D.peerOn=true; if(D.st) send({t:"st",st:D.st}); paintUI(); }
  else if(m.t==="st"&&m.st){ if(!D.st&&D.code!==m.st.code) return; adopt(m.st); }
  else if(m.t==="res"&&D.st){ D.st.res=D.st.res||{}; D.st.res[m.from]=m.r; paintUI(); }
  else if(m.t==="bye"){ D.peerOn=false; paintUI(); } }

/* ---------- documento da sala ---------- */
function patch(fn){ if(!D.st) return; const st=clone(D.st); fn(st); st.v=(D.st.v||0)+1; st.by=E.me; const old=D.st; D.st=st; applyDoc(old,st); send({t:"st",st}); persistLS(); dbSaveSoon(); }
function adopt(n){ const o=D.st;
  if(o){ if(n.v<o.v) return; if(n.v===o.v){ if(sig(n)===sig(o)) return; if(String(n.by)<=String(o.by)) return; } }
  D.st=n; if(!D.code) D.code=n.code; applyDoc(o,n); persistLS(); }
function genState(id,lv,diff){ const d=GBY[id]; const seed=id+"|"+lv+"|"+diff+"|"+now(); const S=(d.start(lv,diff,gxRng(seed))||{}); S._lv=lv; S._diff=diff; S._seed=seed; return S; }
function startRound(id,o){ o=o||{}; const d=GBY[id]; if(!roomOn()||!d) return;
  if(d.persist===false&&D.st.mode==="coop"&&!d.shared){ toast("esse jogo só funciona no modo contra"); return; }
  const lv=o.lv!=null?o.lv:(d.levels?1+Math.floor(Math.random()*Math.min(d.levels,12)):1), diff=o.diff!=null?o.diff:0;
  if(o.direct||D.st.pick==="sorte"||D.st.players.length<2) return launch(id,lv,diff);
  if(D.st.pick==="roleta"){ const opts=[]; if(d.levels){ const pool=[...Array(Math.min(d.levels,12)).keys()].map(i=>i+1); while(opts.length<6&&pool.length) opts.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]); } else opts.push(1);
    const pick=Math.floor(Math.random()*opts.length); patch(s=>{ s.roulette={game:id,opts,pick,diff,at:now(),by:E.me}; }); return; }
  patch(s=>{ s.prop={game:id,lv,diff,by:E.me,ok:{[E.me]:true}}; }); }
function launch(id,lv,diff){ let S; try{ S=genState(id,lv,diff); }catch(e){ console.warn("[duo]",e); toast("não consegui começar esse jogo"); return; }
  patch(s=>{ s.game=id; s.lv=lv; s.diff=diff; s.round=(s.round||0)+1; s.S=clone(S); s.S0=clone(S); s.res={}; s.over=null; s.prop=null; s.roulette=null; s.pause=null;
    s.turn=s.players[(s.round-1)%2]||E.me; if(GBY[id].shared&&GBY[id].firstTurn) s.turn=GBY[id].firstTurn(S,s.players)||s.turn; }); }

/* ---------- aplicar o documento no jogo local ---------- */
function startLocal(n){ const d=GBY[n.game]; if(!d) return;
  D.panel=false; GX.cur=n.game; GX.over=null; GX.undo=[]; GX.hints=0; GX.t0=now();
  let S=clone(shared(n)?n.S:n.S0), ms0=0;
  if(!shared(n)){ try{ const sv=JSON.parse(localStorage.getItem(LS+":s:"+n.code)||"null"); if(sv&&sv.round===n.round&&sv.S){ S=sv.S; ms0=sv.ms||0; } }catch(e){} }
  GX.S=S; D.lastSig=sig(S); D.lastS=clone(S);
  D.local={round:n.round,startAt:now()-ms0,pm0:n.pausedMs||0,done:null,endAt:0};
  const a=ad(n.game); if(a.onRemote&&shared(n)) a.onRemote(GX.S);
  if(n.over) showOver(n);
  if(route2()!=="jogo") location.hash="jogo"; else { try{ render(); }catch(e){} }
}
function applyDoc(p,n){
  try{
    const g=n.game&&GBY[n.game];
    if(g&&(!p||p.round!==n.round||p.game!==n.game)) startLocal(n);
    else if(g&&shared(n)&&n.by!==E.me&&GX.cur===n.game&&sig(n.S)!==D.lastSig){
      GX.S=clone(n.S); D.lastSig=sig(n.S); D.lastS=clone(n.S); GX.undo=[]; const a=ad(n.game); if(a.onRemote) a.onRemote(GX.S);
      if(route2()==="jogo") gxArea(); }
    if(p&&p.pause&&!n.pause){ const dl=(n.pausedMs||0)-(p.pausedMs||0); if(dl>0) GX.t0+=dl; }
    if(n.over&&(!p||!p.over)) showOver(n);
    if(p&&p.roulette!==n.roulette&&n.roulette) spin(n.roulette);
  }catch(e){ console.warn("[duo] apply",e); }
  paintUI();
}
function showOver(n){ const o=n.over; if(!o||!GX.S||GX.cur!==n.game) return; if(o.by===E.me&&GX.over) return;
  if(D.local&&!D.local.endAt) D.local.endAt=now();
  const mine=o.by===E.me; const coopWin=!(GBY[n.game]&&GBY[n.game].shared)&&n.mode==="coop";
  GX.S._done=true; GX.over={win:coopWin?!!o.win:(mine&&!o.draw),msg:o.msg||"",stars:o.stars||(o.win?3:0),score:o.score};
  if(route2()==="jogo"){ try{ gxPaint(); }catch(e){} } }

/* ---------- eventos do jogo (nossas jogadas) ---------- */
function onLocal(){
  const st=D.st; if(!active()) return; const S=GX.S, a=ad(GX.cur);
  if(a.stamp&&shared(st)) a.stamp(S,E.me);
  if(!shared(st)){ pushRes(); saveLocalS(); return; }
  const s=sig(S); if(s===D.lastSig) return;
  const prev=D.lastS||S; D.lastSig=s; D.lastS=clone(S);
  patch(n=>{ n.S=clone(S);
    const sf=(f,x,y)=>{ try{ return f(x,y); }catch(e){ return null; } };
    const kf=a.key?(x=>{ const r=sf(a.key,x); return r==null?dkey(x):r; }):dkey, rk=a.rkey?(x=>sf(a.rkey,x)):(()=>0); let pass=false;
    if(n.turnMode==="jogada") pass=kf(prev)!==kf(S)&&!(a.mid&&sf(a.mid,S))&&(!a.pass||sf(a.pass,prev,S)!==false);
    else if(n.turnMode==="rodada") pass=rk(prev)!==rk(S);
    if(a.nextTurn){ const t=sf(a.nextTurn,S,n.players); if(t){ n.turn=t; pass=false; } }
    if(pass) n.turn=other(n); }); }
function pushRes(){ if(!D.st||D.st.mode!=="vs"||!active()||shared(D.st)) return;
  clearTimeout(D.resT); D.resT=setTimeout(()=>{ if(!D.st||!GX.S) return; const a=ad(GX.cur);
    let p=null; try{ if(a.prog) p=Math.max(0,Math.min(1,a.prog(GX.S))); }catch(e){}
    const r={p,ms:elapsed(),mv:GX.S.moves||0,done:D.local&&D.local.done||null};
    D.st.res=D.st.res||{}; D.st.res[E.me]=r; send({t:"res",r}); paintUI(); dbSaveSoon(); },250); }
function onFinish(win,o){
  const st=D.st; if(!active()||!st) return; o=o||{};
  if(D.local){ D.local.endAt=now(); D.local.done=win?"win":"lose"; }
  if(shared(st)){ const S=GX.S; D.lastSig=sig(S); D.lastS=clone(S);
    patch(n=>{ n.S=clone(S); n.over={win:win,msg:o.msg||"",score:o.score,by:E.me,stars:GX.over&&GX.over.stars}; }); return; }
  const r={p:win?1:null,ms:elapsed(),mv:GX.S.moves||0,done:win?"win":"lose",sc:o.score};
  st.res=st.res||{}; st.res[E.me]=r; send({t:"res",r});
  if(win){ if(!st.over) patch(n=>{ n.res=n.res||{}; n.res[E.me]=r; n.over={win:true,by:E.me,msg:nameOf(E.me)+" ganhou em "+fmt(r.ms),score:o.score,vs:true}; }); }
  else { const oth=st.res[other(st)]; if(oth&&oth.done==="lose"&&!st.over) patch(n=>{ n.over={win:false,draw:true,by:E.me,msg:"empate, as duas perderam",vs:true}; }); }
  paintUI(); }
function elapsed(){ const L=D.local, st=D.st; if(!L||!st) return 0; const end=L.endAt||(st.pause?st.pause.at:now()); return Math.max(0,end-L.startAt-((st.pausedMs||0)-L.pm0)); }

/* ---------- pausa, vez, sair ---------- */
function doPause(){ if(!roomOn()||D.st.pause) return; patch(n=>{ n.pause={by:E.me,at:now()}; }); }
function doResume(){ if(!roomOn()||!D.st.pause) return; patch(n=>{ n.pausedMs=(n.pausedMs||0)+(now()-n.pause.at); n.pause=null; }); }
function doPass(){ if(!roomOn()||D.st.turn!==E.me||D.st.turnMode==="livre") return; patch(n=>{ n.turn=other(n); }); }
function leave(){ try{ send({t:"bye"}); }catch(e){} closeChannel(); D.code=null; D.st=null; D.local=null; D.panel=false; persistLS(); closeModal(); paintUI(); }
function lockReason(){ const st=D.st; if(!st||!st.game) return "";
  if(st.players.length<2) return "wait"; if(st.pause) return "pause"; if(st.prop||st.roulette) return "pick";
  if(st.over) return "over";
  if(shared(st)&&!(GBY[st.game]&&GBY[st.game].free)&&(st.turnMode!=="livre"||(GBY[st.game]&&GBY[st.game].strictTurn))&&st.turn!==E.me) return "turn";
  if(!shared(st)&&D.local&&D.local.done) return "done"; return ""; }

/* ---------- criar / entrar ---------- */
function genCode(){ const L="ABCDEFGHJKLMNPQRSTUVWXYZ"; let c=""; for(let i=0;i<4;i++) c+=L[Math.floor(Math.random()*L.length)]; return c; }
async function createRoom(o){ let code,tries=0; do{ code=genCode(); const ex=await dbLoad(code); if(!ex||now()-(ex.created||0)>MAXAGE*3) break; }while(++tries<8);
  D.code=code; D.st={v:1,code,mode:o.mode,turnMode:o.turn,pick:o.pick,players:[E.me],names:{[E.me]:myName()},turn:E.me,pause:null,pausedMs:0,game:null,round:0,S:null,S0:null,res:{},over:null,prop:null,roulette:null,created:now(),by:E.me};
  openChannel(code); persistLS(); dbSaveNow(); D.panel=true; paintUI(); }
function callName(){ return /b[eê]a|bê|beatriz|bia/i.test(String(myName()||""))?"lê":"bê"; }
async function callLe(){ try{ if(!D.st) await createRoom(D.sheet); const code=D.code; if(!code){ toast("não consegui criar a sala"); return; }
    const r=await E.sb.from("messages").insert({room:"papo",body:"🎮 bora jogar? entra na sala "+code+" (fliperama → 👥 → entrar) 💌"}); if(r&&r.error) throw r.error; toast("convite enviado pra "+callName()); }
  catch(e){ toast("não foi, manda o código por aí: "+(D.code||"")); } }
async function joinRoom(code){ code=String(code||"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,4); if(code.length<4){ toast("o código tem 4 letras"); return false; }
  const st=await dbLoad(code); if(!st){ toast("não achei essa sala"); return false; }
  if(now()-(st.created||0)>MAXAGE*3){ toast("essa sala já expirou"); return false; }
  D.code=code; D.st=st;
  if(!st.players.includes(E.me)){ if(st.players.length>=2){ toast("essa sala já tá cheia"); D.code=null; D.st=null; return false; }
    D.st=clone(st); D.st.players.push(E.me); D.st.names[E.me]=myName(); D.st.v=(st.v||0)+1; D.st.by=E.me; }
  applyDoc(null,D.st); openChannel(code); persistLS(); dbSaveNow(); D.panel=true; paintUI(); return true; }

/* ---------- roleta ---------- */
function spin(r){ clearTimeout(D.rouT); paintUI();
  if(r.by===E.me) D.rouT=setTimeout(()=>{ if(D.st&&D.st.roulette&&D.st.roulette.at===r.at) launch(r.game,r.opts[r.pick],r.diff||0); },2200); }

/* ---------- interface ---------- */
const HEART='<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
function sel(emoji,on,key,label){ return '<button type="button" class="dsel'+(on?" on":"")+'" data-duo="'+key+'" aria-label="'+label+'" aria-pressed="'+!!on+'"><span class="sq"></span>'+HEART+'<b>'+emoji+'</b></button>'; }
function sq(emoji,key,label,cls){ return '<button type="button" class="dsq '+(cls||"")+'" data-duo="'+key+'" aria-label="'+label+'">'+emoji+'</button>'; }
const CSS2='.dstrip{display:flex;flex-direction:column;gap:10px;margin:0 0 12px}.dstrip *{border-radius:0}.dtabs{display:grid;grid-template-columns:1fr 1fr}'
+'.dtabs{background:#ffffff10;border:1px solid #ffffff22;border-radius:999px!important;padding:4px;gap:0}.dtabs button{border-radius:999px!important;height:40px;border:0!important;background:transparent;color:inherit;font:600 14px system-ui,sans-serif;cursor:pointer}.dtabs button.on{background:'+PINK+';border-color:'+PINK+';color:#fff}'
+'.dcr{display:flex;gap:6px;align-items:stretch}.dcr input{flex:1;min-width:0;height:44px;border:2px solid #555;background:#0e0c10;color:#fff;text-align:center;letter-spacing:.35em;font:700 20px system-ui,sans-serif;text-transform:uppercase}'
+'.dcr button{height:44px;padding:0 14px;border:2px solid '+PINK+';background:'+PINK+';color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer}.dcr button.o{background:transparent;color:'+PINK+';padding:0 12px;font-size:20px}'
+'.gc2-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}.dstrip{max-width:100%;min-width:0}.dstrip button{white-space:normal;min-width:0}.dcr input{width:0}'
+'.gc-card .nx{width:56%!important;margin:0 auto 2px!important}.gc-main .small,.gc2-main .small{display:none!important}.gc-main{gap:3px!important;padding:8px!important;text-align:center}.gc2-main canvas,.gc2-main .gc-art{width:56%!important;margin:0 auto}'
+'.dalljogos{border:2px solid #555;background:transparent;color:inherit;height:38px;font:600 13px system-ui,sans-serif;cursor:pointer}';
const CSS='#duo-fab{border-radius:50%!important;position:fixed;left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);z-index:9000;min-width:44px;height:44px;padding:0 8px;border:2px solid '+PINK+';background:#1b181d;color:#fff;font:600 13px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:0;cursor:pointer}'
+'#duo-fab.on{background:'+PINK+'}#duo-fab i{width:8px;height:8px;background:#6a6;display:inline-block}#duo-fab i.off{background:#a66}'
+'#duo-root *{box-sizing:border-box;border-radius:0}'
+'.dsel{position:relative;width:48px;height:48px;padding:0;border:0;background:none;cursor:pointer;flex:none;color:inherit}.dsel .sq{position:absolute;inset:3px;border:2px solid '+PINK+';background:#fff1}.dsel svg{position:absolute;inset:0;width:100%;height:100%;display:none}.dsel svg path{fill:'+PINK+'}'
+'.dsel b{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font-size:21px;font-weight:400}.dsel.on .sq{display:none}.dsel.on svg{display:block}.dsel.on b{top:46%}'
+'.dsq{min-width:42px;height:42px;border:2px solid '+PINK+';background:#fff1;color:inherit;font-size:19px;cursor:pointer;padding:0 8px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-family:inherit}.dsq.fill{background:'+PINK+';color:#fff;font-size:15px;font-weight:600}'
+'.dsq[disabled]{opacity:.4}'
+'#duo-modal{position:fixed;inset:0;z-index:9500;background:rgba(10,6,10,.78);display:flex;align-items:center;justify-content:center;padding:16px}'
+'#duo-modal .pn{width:min(380px,100%);max-height:90vh;overflow:auto;background:#1b181d;color:#f4eef1;border:2px solid '+PINK+';padding:16px;font:14px/1.4 system-ui,sans-serif}'
+'#duo-modal h3{margin:0 0 10px;font-size:17px;font-weight:600}.drow{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0 12px}.dsm{font-size:12px;opacity:.7;margin:8px 0 2px}'
+'.dcode{font-size:34px;font-weight:600;letter-spacing:8px;text-align:center;margin:6px 0}.dinput{flex:1;min-width:0;height:42px;border:2px solid '+PINK+';background:#0d0b0d;color:#fff;font-size:20px;letter-spacing:6px;text-align:center;text-transform:uppercase;padding:0 8px;font-family:inherit}'
+'.dp{width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;font:600 12px system-ui,sans-serif;color:#fff;flex:none}.dp.off{opacity:.4}'
+'#duo-bar{display:flex;flex-direction:column;gap:6px;margin:0 0 8px;padding:8px;border:2px solid '+PINK+';background:#1b181d;color:#f4eef1;font:12px/1.2 system-ui,sans-serif}'
+'#duo-bar .r1{display:flex;align-items:center;gap:6px}#duo-bar .sp{flex:1}#duo-bar .cd{height:34px;padding:0 8px;border:2px solid #555;background:#0d0b0d;color:#fff;font:600 13px system-ui;letter-spacing:2px;cursor:pointer}'
+'#duo-bar .dsq{min-width:34px;height:34px;font-size:15px}'
+'.dturn{display:flex;height:8px;background:#333}.dturn div{flex:1}.dbar{display:flex;align-items:center;gap:6px}.dbar .tr{flex:1;height:10px;background:#333;position:relative}.dbar .tr div{position:absolute;left:0;top:0;bottom:0;transition:width .35s}.dbar .tm{min-width:52px;text-align:right;opacity:.8}'
+'#duo-lock{position:absolute;inset:0;z-index:30;display:flex;align-items:flex-start;justify-content:center;background:rgba(13,11,13,.38)}#duo-lock.hard{background:rgba(13,11,13,.72);align-items:center}'
+'#duo-lock .bn{margin:10px;padding:9px 12px;border:2px solid '+PINK+';background:#1b181d;color:#fff;font:600 13px system-ui,sans-serif;text-align:center}'
+'.gx-stage{position:relative}'
+'.droul{display:flex;gap:6px;justify-content:center;margin:12px 0}.droul div{width:46px;height:46px;border:2px solid '+PINK+';display:flex;align-items:center;justify-content:center;font:600 18px system-ui}.droul div.on{background:'+PINK+';color:#fff}'
+'.dcard{padding:14px;border:2px solid '+PINK+';text-align:center;margin:8px 0 12px}.dcard b{display:block;font-size:17px;margin-bottom:4px}'
+'#duo-rejoin{position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:9400;display:flex;gap:6px;padding:8px;background:#1b181d;border:2px solid '+PINK+';color:#fff;font:13px system-ui,sans-serif;align-items:center}#duo-rejoin span{flex:1}';

function root(){ let r=$("#duo-root"); if(!r){ r=document.createElement("div"); r.id="duo-root"; document.body.appendChild(r); } return r; }
function paintUI(){ try{ fab(); bar(); lock(); modal(); }catch(e){ console.warn("[duo] ui",e); } }
function fab(){ let f=$("#duo-fab"); if(!f){ f=document.createElement("button"); f.id="duo-fab"; f.type="button"; f.setAttribute("data-duo","fab"); f.setAttribute("aria-label","jogar de 2"); root().appendChild(f); }
  const on=roomOn(); f.className=on?"on":""; f.innerHTML=on?('<span>'+D.code+'</span><i class="'+(D.peerOn?"":"off")+'"></i>'):"👥";
  f.style.display=(route2()==="jogo"&&$(".view.gx"))?"none":"flex"; }
function barHTML(st){
  const me=E.me, ot=other(st); const lite=(u)=>'<span class="dp'+(u===me||D.peerOn?"":" off")+'" style="background:'+colorOf(u)+'" title="'+esc(nameOf(u))+'">'+esc(initial(u))+'</span>';
  let h='<div class="r1"><button type="button" class="cd" data-duo="panel">'+st.code+'</button>'+st.players.map(lite).join("")+'<span class="sp"></span>'
   +sq(st.pause?"▶":"⏸",st.pause?"resume":"pause",st.pause?"continuar":"pausar")
   +((st.mode==="coop"||shared(st))&&st.turnMode!=="livre"&&st.turn===me&&!st.pause&&!(GBY[st.game]&&GBY[st.game].noPass)?sq("➜","pass","passar a vez"):"")
   +sq("🚪","panel","sair da sala")+'</div>';
  if(!shared(st)){ h+=st.players.map(u=>{ const r=(st.res||{})[u]||{}; const p=r.done==="win"?1:(r.p||0); const tm=u===me?fmt(elapsed()):(r.done?fmt(r.ms||0):(r.ms!=null?"…":""));
    return '<div class="dbar">'+lite(u)+'<div class="tr"><div style="width:'+Math.round(p*100)+'%;background:'+colorOf(u)+'"></div></div><span class="tm" data-tm="'+u+'">'+(r.done==="lose"?"✖":tm)+'</span></div>'; }).join(""); }
  else if(st.turnMode!=="livre"||(GBY[st.game]&&GBY[st.game].strictTurn)){ h+='<div class="dturn">'+st.players.map(u=>'<div style="background:'+(st.turn===u?colorOf(u):"#333")+'"></div>').join("")+'</div>'; }
  return h; }
function bar(){ const st=D.st; let b=$("#duo-bar"); const v=$(".view.gx");
  if(!v||route2()!=="jogo"||(st&&!st.game)&&false){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement("div"); b.id="duo-bar"; v.insertBefore(b,v.firstChild); } else if(b.parentNode!==v) v.insertBefore(b,v.firstChild);
  b.innerHTML=(st&&st.game)?barHTML(st):'<div class="r1"><button type="button" class="dsq fill" data-duo="fab" style="flex:1">👥 jogar de 2</button><button type="button" class="dsq" data-duo="call" style="flex:1">💌 chamar a '+callName()+'</button></div>'; }
function lock(){ const st=D.st; let l=$("#duo-lock"); const why=lockReason(); const stage=$(".gx-stage");
  if(!st||!why||why==="over"||why==="pause"||why==="pick"||!stage||route2()!=="jogo"){ if(l) l.remove(); return; }
  if(!l){ l=document.createElement("div"); l.id="duo-lock"; stage.appendChild(l); } else if(l.parentNode!==stage) stage.appendChild(l);
  try{ if(getComputedStyle(stage).position==="static") stage.style.position="relative"; }catch(e){}
  let t="";
  if(why==="wait") t='👥 esperando entrar · código <b>'+st.code+'</b><br><button type="button" class="dsq fill" data-duo="copy" style="margin-top:8px">📋 copiar</button>';
  else if(why==="turn") t='vez de '+esc(nameOf(st.turn))+' ♥';
  else if(why==="done") t='terminou! esperando '+esc(nameOf(other(st)))+'…';
  l.className=why==="wait"?"hard":""; l.innerHTML='<div class="bn" style="border-color:'+(why==="turn"?colorOf(st.turn):PINK)+'">'+t+'</div>'; }
function closeModal(){ const m=$("#duo-modal"); if(m) m.remove(); }
function modal(){ const st=D.st; let html="";
  if(st&&st.pause) html=pauseHTML(st);
  else if(st&&st.roulette) html=rouletteHTML(st);
  else if(st&&st.prop) html=propHTML(st);
  else if(D.panel||D.sheetOpen) html=panelHTML();
  let m=$("#duo-modal");
  if(!html){ if(m) m.remove(); return; }
  if(!m){ m=document.createElement("div"); m.id="duo-modal"; root().appendChild(m); }
  if(m.dataset.h!==html){ m.dataset.h=html; m.innerHTML='<div class="pn">'+html+'</div>'; } }
function gname(id){ const d=GBY[id]; return d?d.t:id; }
function pauseHTML(st){ return '<div style="text-align:center"><div style="font-size:40px">⏸</div><h3>pausado por '+esc(nameOf(st.pause.by))+'</h3><div class="drow" style="justify-content:center">'+sq("▶ continuar","resume","continuar","fill")+'</div></div>'; }
function rouletteHTML(st){ const r=st.roulette; const t=Math.min(1,(now()-r.at)/2000);
  return '<div style="text-align:center"><h3>🎲 roleta · '+esc(gname(r.game))+'</h3><div class="droul">'+r.opts.map((o,i)=>'<div id="dr'+i+'">'+(GBY[r.game]&&GBY[r.game].levels?o:"♥")+'</div>').join("")+'</div><p class="dsm">girando…</p></div><script>0</script>'; }
function propHTML(st){ const p=st.prop, d=GBY[p.game]; const mine=p.by===E.me;
  const what=esc(gname(p.game))+(d&&d.levels?" · fase "+p.lv:"");
  if(mine) return '<h3>✅ sugestão</h3><div class="dcard"><b>'+what+'</b>esperando '+esc(nameOf(other(st)))+' aprovar…</div><div class="drow">'+sq("↻","reprop","outra sugestão")+sq("✖","cancel","cancelar")+'</div>';
  return '<h3>'+esc(nameOf(p.by))+' sugeriu</h3><div class="dcard"><b>'+what+'</b>bora?</div><div class="drow" style="justify-content:center">'+sq("✅","okprop","aprovar","fill")+sq("❌","noprop","outra sugestão")+'</div>'; }
function panelHTML(){ const st=D.st;
  if(!st){ const o=D.sheet; const joinBox='<p class="dsm">entrar numa sala</p><div class="drow"><input class="dinput" id="duo-code" maxlength="4" placeholder="ABCD" autocomplete="off" autocapitalize="characters">'+sq("🔑 entrar","join","entrar","fill")+'</div>';
    return '<h3>jogar de 2</h3><p class="dsm">modo</p><div class="drow">'+sel("👥",o.mode==="coop","sm:coop","juntas")+sel("⚔️",o.mode==="vs","sm:vs","contra")+'</div>'
     +'<p class="dsm">vez</p><div class="drow">'+sel("👆",o.turn==="jogada","st:jogada","a cada jogada")+sel("🔁",o.turn==="rodada","st:rodada","por rodada")+sel("🔓",o.turn==="livre","st:livre","livre")+'</div>'
     +'<p class="dsm">fase</p><div class="drow">'+sel("✅",o.pick==="aprovar","sp:aprovar","aprovar juntas")+sel("🎲",o.pick==="roleta","sp:roleta","roleta")+sel("🍀",o.pick==="sorte","sp:sorte","sorte")+'</div>'
     +'<div class="drow">'+sq("➕ criar sala","create","criar sala","fill")+sq("💌 chamar a "+callName(),"call","chamar")+sq("✖","close","fechar")+'</div>'+joinBox; }
  return '<div class="dcode">'+st.code+'</div><div class="drow" style="justify-content:center">'+sq("📋","copy","copiar código")+sq("📤","share","mandar")+sq("💌","call","chamar a "+callName())+'</div>'
   +'<div class="drow" style="justify-content:center">'+st.players.map(u=>'<span class="dp'+(u===E.me||D.peerOn?"":" off")+'" style="background:'+colorOf(u)+'">'+esc(initial(u))+'</span> <span>'+esc(nameOf(u))+'</span>').join(" &nbsp; ")+(st.players.length<2?'<span style="opacity:.6">esperando…</span>':"")+'</div>'
   +'<p class="dsm">modo</p><div class="drow">'+sel("👥",st.mode==="coop","cm:coop","juntas")+sel("⚔️",st.mode==="vs","cm:vs","contra")+'</div>'
   +'<p class="dsm">vez</p><div class="drow">'+sel("👆",st.turnMode==="jogada","ct:jogada","a cada jogada")+sel("🔁",st.turnMode==="rodada","ct:rodada","por rodada")+sel("🔓",st.turnMode==="livre","ct:livre","livre")+'</div>'
   +'<p class="dsm">fase</p><div class="drow">'+sel("✅",st.pick==="aprovar","cp:aprovar","aprovar juntas")+sel("🎲",st.pick==="roleta","cp:roleta","roleta")+sel("🍀",st.pick==="sorte","cp:sorte","sorte")+'</div>'
   +'<div class="drow">'+sq("🎮 escolher jogo","games","escolher jogo","fill")+sq("🚪 sair","leave","sair da sala")+sq("✖","close","fechar")+'</div>'; }

/* ---------- cliques da interface ---------- */
function onDuo(ev){ const b=ev.target.closest&&ev.target.closest("[data-duo]"); if(!b) return false; ev.preventDefault(); ev.stopPropagation();
  const k=b.dataset.duo, st=D.st;
  if(k==="fab"||k==="panel"){ D.panel=true; paintUI(); }
  else if(k==="close"){ D.panel=false; paintUI(); }
  else if(k.startsWith("sm:")){ D.sheet.mode=k.slice(3); D.panel=true; paintUI(); }
  else if(k.startsWith("st:")){ D.sheet.turn=k.slice(3); paintUI(); }
  else if(k.startsWith("sp:")){ D.sheet.pick=k.slice(3); paintUI(); }
  else if(k.startsWith("cm:")){ patch(n=>{ n.mode=k.slice(3); }); }
  else if(k.startsWith("ct:")){ patch(n=>{ n.turnMode=k.slice(3); }); }
  else if(k.startsWith("cp:")){ patch(n=>{ n.pick=k.slice(3); }); }
  else if(k==="create"){ createRoom(D.sheet); }
  else if(k==="call"){ callLe(); }
  else if(k==="join"){ const i=$("#duo-code"); joinRoom(i&&i.value); }
  else if(k==="join2"){ const i=$("#duo-code2"); joinRoom(i&&i.value); }
  else if(k==="tab:solo"||k==="tab:duo"){ D.tab=k.slice(4); D.allGames=false; render(); }
  else if(k==="alljogos"){ D.allGames=!D.allGames; render(); }
  else if(k==="copy"){ try{ navigator.clipboard.writeText(D.code); }catch(e){} toast("código copiado: "+D.code); }
  else if(k==="share"){ const t="vem jogar comigo no bele! código da sala: "+D.code; if(navigator.share) navigator.share({text:t}).catch(()=>{}); else { try{ navigator.clipboard.writeText(t); }catch(e){} toast("texto copiado"); } }
  else if(k==="games"){ D.panel=false; paintUI(); location.hash="fliperama"; }
  else if(k==="leave"){ if(confirm("sair da sala "+D.code+"? dá pra voltar com o código.")) leave(); }
  else if(k==="pause") doPause(); else if(k==="resume") doResume(); else if(k==="pass") doPass();
  else if(k==="okprop"&&st&&st.prop){ const p=st.prop; patch(n=>{ n.prop.ok[E.me]=true; }); launch(p.game,p.lv,p.diff); }
  else if(k==="noprop"&&st&&st.prop){ const p=st.prop, d=GBY[p.game]; const lv=d&&d.levels?1+Math.floor(Math.random()*Math.min(d.levels,12)):1; patch(n=>{ n.prop={game:p.game,lv,diff:p.diff,by:E.me,ok:{[E.me]:true}}; }); }
  else if(k==="reprop"&&st&&st.prop){ const p=st.prop, d=GBY[p.game]; const lv=d&&d.levels?1+Math.floor(Math.random()*Math.min(d.levels,12)):1; patch(n=>{ n.prop.lv=lv; n.prop.ok={[E.me]:true}; }); }
  else if(k==="cancel"){ patch(n=>{ n.prop=null; }); }
  else if(k==="rejoin"){ const r=D.rejoin; $("#duo-rejoin")&&$("#duo-rejoin").remove(); if(r) joinRoom(r); }
  else if(k==="norejoin"){ $("#duo-rejoin")&&$("#duo-rejoin").remove(); try{ localStorage.removeItem(LS); }catch(e){} }
  return true; }

const LOCKACTS=new Set(["gx","gx-hint","gx-undo"]);
const RESETACTS=new Set(["gx-new","gx-again","gx-next","gx-restart","gx-lv","gx-diff"]);
function onClickCapture(ev){
  if(onDuo(ev)) return;
  if(!roomOn()) return;
  const a=ev.target.closest&&ev.target.closest('[data-act^="gx"]'); if(!a) return; const act=a.dataset.act;
  if(act==="gx-open"){ ev.preventDefault(); ev.stopImmediatePropagation(); startRound(a.dataset.id); return; }
  if(route2()==="jogo"&&D.st.game&&GX.cur===D.st.game&&RESETACTS.has(act)){
    ev.preventDefault(); ev.stopImmediatePropagation(); const d=GBY[GX.cur], S=GX.S||{};
    let lv=S._lv||1, diff=S._diff||0;
    if(act==="gx-next") lv=lv+1; else if(act==="gx-lv") lv=+a.dataset.v; else if(act==="gx-diff"){ diff=+a.dataset.v; lv=d.levels?1:1; }
    if(d.levels) lv=Math.min(lv,d.levels);
    startRound(GX.cur,{lv,diff,direct:true}); return; }
  if(LOCKACTS.has(act)&&lockReason()){ ev.preventDefault(); ev.stopImmediatePropagation(); } }
function onKeyCapture(ev){ if(!roomOn()||!active()) return; if(ev.target&&ev.target.closest&&ev.target.closest("#duo-root")) return; if(lockReason()){ ev.stopImmediatePropagation(); ev.preventDefault(); } }

/* ---------- ganchos nas funções do fliperama ---------- */
function hook(){
  const st2=document.createElement("style"); st2.textContent=CSS2; document.head.appendChild(st2);
  const NAT=new Set(["uno","velha2","damas2","ludo2","forca2","stop2","desenha2","sudoku2","roda2","combina2","setas2","quebra2","memoria2","palco2","beat2"]); const OLD2=new Set(["arc-sudoku","arc-roda","arc-combina","rz-setas","rz-hero","rz-beat"]);
  window.BeleDuoTab=()=>D.tab;
  F.wrap("gameCards",o=>function(){ const r=o.apply(this,arguments); return D.tab==="duo"?(D.allGames?r.filter(c=>!OLD2.has(c.id)):r.filter(c=>NAT.has(c.id))):r.filter(c=>!NAT.has(c.id)); });
  F.wrap("viewGameCenter",o=>function(){ const h=o.apply(this,arguments); if(D.tab==null&&roomOn()) D.tab="duo"; const t=D.tab==="duo";
    let s='<div class="dstrip"><div class="dtabs"><button type="button" data-duo="tab:solo" class="'+(t?"":"on")+'">sozinha</button><button type="button" data-duo="tab:duo" class="'+(t?"on":"")+'">juntas</button></div>';
    if(t){ if(roomOn()) s+='<div class="dcr"><button type="button" data-duo="panel" style="flex:1">♥ sala '+esc(D.code||"")+' · abrir</button></div>';
      else s+='<div class="dcr"><input id="duo-code2" maxlength="4" placeholder="CÓDIGO" autocomplete="off" autocapitalize="characters" aria-label="código da sala"><button type="button" data-duo="join2">🔑 entrar</button><button type="button" class="o" data-duo="fab" aria-label="criar sala">➕</button></div>';
      s+='<button type="button" class="dalljogos" data-duo="alljogos">'+(D.allGames?"só os feitos pra 2":"ver todos os jogos")+'</button>'; }
    s+='</div>'; const i=h.indexOf(">")+1; return h.slice(0,i)+s+h.slice(i); });
  F.wrap("gxSave",o=>function(){ if(active()){ onLocal(); return; } return o.apply(this,arguments); });
  F.wrap("gxWin",o=>function(x){ const was=GX.S&&GX.S._done; const r=o.apply(this,arguments); if(!was&&roomOn()) onFinish(true,x); return r; });
  F.wrap("gxLose",o=>function(m){ const was=GX.S&&GX.S._done; const r=o.apply(this,arguments); if(!was&&roomOn()) onFinish(false,{msg:m}); return r; });
  F.wrap("gxArea",o=>function(){ const r=o.apply(this,arguments); try{ if(active()){ paintGame(); paintUI(); } }catch(e){} return r; });
}
function paintGame(){ const S=GX.S; if(GX.cur==="cacapalavras"&&D.st&&D.st.mode==="coop"&&S&&S._by){
  const cells=document.querySelectorAll(".cp-grid .cp-c"); S.found.forEach(i=>{ const p=S.placed[i], col=colorOf(S._by[i]); for(let k=0;k<p.w.length;k++){ const c=cells[(p.y+p.dy*k)*S.size+p.x+p.dx*k]; if(c){ c.style.setProperty("background",col,"important"); c.style.setProperty("color","#fff","important"); } } });
  document.querySelectorAll(".cp-words li").forEach((li,i)=>{ if(S.found.includes(i)) li.style.setProperty("color",colorOf(S._by[i]),"important"); }); } }

/* ---------- partida ---------- */
function ready(){
  const st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
  hook(); paintUI(); try{ if(/fliperama/.test(location.hash)) render(); }catch(e){}
  document.addEventListener("click",onClickCapture,true);
  document.addEventListener("keydown",onKeyCapture,true);
  window.addEventListener("hashchange",()=>setTimeout(paintUI,60));
  new MutationObserver(()=>{ requestAnimationFrame(()=>{ if(!roomOn()){ if(route2()==="jogo"&&$(".view.gx")&&!$("#duo-bar")) paintUI(); return; } const need=(route2()==="jogo"&&$(".view.gx")&&!$("#duo-bar"))||(lockReason()&&$(".gx-stage")&&!$("#duo-lock")&&!["over","pause","pick"].includes(lockReason())); if(need) paintUI(); }); }).observe(document.body,{childList:true,subtree:true});
  setInterval(()=>{ if(!roomOn()) return; send({t:"ping"}); if(TEST&&D.peerOn&&now()-(D.lastSeen||0)>12000){ D.peerOn=false; paintUI(); } },4000);
  setInterval(()=>{ if(!roomOn()||!D.st.game) return; document.querySelectorAll("[data-tm]").forEach(n=>{ if(n.dataset.tm===E.me&&!(D.local&&D.local.endAt)) n.textContent=fmt(elapsed()); });
    const r=D.st.roulette; if(r&&now()-r.at>0){ r.opts.forEach((o,i)=>{ const e=$("#dr"+i); if(e) e.className=(Math.floor((now()-r.at)/160)%r.opts.length===i&&now()-r.at<2100)||(now()-r.at>=2100&&i===r.pick)?"on":""; }); } },200);
  document.addEventListener("visibilitychange",()=>{ if(document.hidden){ dbSaveNow(); } else if(roomOn()&&!D.online) openChannel(D.code); else if(roomOn()) dbLoad(D.code).then(db=>{ if(db&&D.st&&db.v>D.st.v) adopt(db); }); });
  window.addEventListener("beforeunload",e=>{ if(roomOn()&&D.st.game&&route2()==="jogo"&&!TEST){ dbSaveNow(); e.preventDefault(); e.returnValue=""; } });
  try{ const sv=JSON.parse(localStorage.getItem(LS)||"null"); if(sv&&sv.code&&now()-sv.at<MAXAGE){ D.rejoin=sv.code; const b=document.createElement("div"); b.id="duo-rejoin";
    b.innerHTML='<span>sala <b>'+esc(sv.code)+'</b> ainda tá aberta</span>'+sq("↩ voltar","rejoin","voltar pra sala","fill")+sq("✖","norejoin","fechar"); root().appendChild(b); } }catch(e){}
}
function boot(){ const t=setInterval(()=>{
  if(TEST){ clearInterval(t); E.me=TEST; E.names={a:"bea",b:"lê"}; ready(); return; }
  const r=window.BeleRT&&window.BeleRT.state; if(r&&r.sb&&r.me){ clearInterval(t); E.sb=r.sb; E.me=r.me; E.names=r.names; ready(); } },400); }

window.BeleDuo={ state:D, startRound, patch, active, roomOn, me:()=>E.me, seat:()=>D.st?D.st.players.indexOf(E.me):-1, colorOf, nameOf, AD,
  createRoom, joinRoom, leave, doPause, doResume, doPass, lockReason };
boot();
})();
