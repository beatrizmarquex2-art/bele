/* ======== BELE · joguinhos ======== */
(function(){
const {S,sb,D,$,el,toast,shuffle,nameOf,avatarImg,LOADERS,loaded}=window.B;
const other=id=>S.members.find(x=>x!==id)||null;
const P=()=>S.partner;
const GAMES=["quem","isso","adivinha","velha","forca","memoria","trilha"];
async function loadGame(id,init){ if(S.games[id]===undefined){ const {data}=await sb.from("games").select("*").eq("id",id).maybeSingle(); S.games[id]=data?data.state:null; } if(!S.games[id]||!Object.keys(S.games[id]).length){ S.games[id]=init(); await sb.from("games").upsert({id,state:S.games[id],updated_at:new Date().toISOString()}); } }
async function save(id,state){ S.games[id]=state; render(id); const {error}=await sb.from("games").upsert({id,state,updated_at:new Date().toISOString()}); if(error) toast("Não salvou a jogada"); }
const clone=o=>JSON.parse(JSON.stringify(o));
function waitingPartner(box){ if(P()) return false; box.append(el("p","empty","Quando ela criar a conta, o jogo começa ♥")); return true; }
function scoreLine(parts){ const s=el("div","score"); parts.forEach(([l,v])=>{ const sp=el("span",null,l+" "); sp.append(el("b",null,String(v))); s.append(sp); }); return s; }
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
function nm(id){ return id===S.me?"você":nameOf(id); }

/* ---------- quem de nós ---------- */
function initQuem(){ return {order:shuffle(D.QUEM.map((_,i)=>i)),i:0,ans:{},score:{m:0,t:0},extra:[]}; }
function rQuem(){ const box=$("#g-quem"); box.innerHTML=""; if(waitingPartner(box)) return; const st=S.games.quem; const all=D.QUEM.concat(st.extra||[]);
  if(st.i>=st.order.length){ st.order=shuffle(all.map((_,i)=>i)); st.i=0; }
  box.append(scoreLine([["sintonia ⭐",`${st.score.m}/${st.score.t}`]]));
  const b=el("div","box"); b.append(el("p","q",all[st.order[st.i]]));
  const both=st.ans[S.me]&&st.ans[P()];
  const picks=el("div","picks"); [S.me,P()].forEach(t=>{ const pb=el("button","pickbtn"); pb.setAttribute("aria-pressed",String(st.ans[S.me]===t)); pb.append(avatarImg(t)); pb.append(el("span",null,t===S.me?"eu":nameOf(t))); pb.disabled=!!both; pb.onclick=()=>{ const s=clone(st); s.ans[S.me]=t; save("quem",s); }; picks.append(pb); }); b.append(picks);
  const rv=el("div","reveal");
  if(!st.ans[S.me]) rv.append(el("p","muted","Escolhe em segredo. A resposta dela só aparece quando as duas escolherem."));
  else if(!both) rv.append(el("p","muted",`Esperando ${nameOf(P())} escolher…`));
  else { const match=st.ans[S.me]===st.ans[P()]; const row=el("div","row"); row.style.justifyContent="center"; row.style.gap="22px";
    [[S.me,"sua escolha"],[P(),"escolha dela"]].forEach(([who,l])=>{ const c=el("div"); c.style.textAlign="center"; const im=avatarImg(st.ans[who]); im.style.height="60px"; c.append(im); c.append(el("div","muted",l)); row.append(c); }); rv.append(row);
    rv.append(el("p","res",match?"sintonia! ⭐":"discordaram 👀 bora discutir"));
    rv.append(btn("Próxima pergunta","primary block",()=>{ const s=clone(st); s.score.t++; if(match) s.score.m++; s.i++; s.ans={}; save("quem",s); })); }
  b.append(rv); box.append(b);
  const add=el("div","box"); add.append(el("div","label","criar pergunta")); const i=el("input"); i.placeholder="Quem de nós…?"; i.maxLength=100; add.append(i);
  add.append(btn("Adicionar","sm",()=>{ const t=i.value.trim(); if(!t) return; const s=clone(st); s.extra=s.extra||[]; s.extra.push(t.endsWith("?")?t:t+"?"); s.order.splice(s.i+1,0,D.QUEM.length+s.extra.length-1); save("quem",s); toast("Vai ser a próxima ✦"); }));
  add.lastChild.style.marginTop="8px"; add.append(btn("Pular esta","sm",()=>{ const s=clone(st); s.i++; s.ans={}; save("quem",s); })); add.lastChild.style.margin="8px 0 0 8px"; box.append(add); }

/* ---------- isso ou aquilo ---------- */
function initIsso(){ return {order:shuffle(D.ISSO.map((_,i)=>i)),i:0,ans:{},score:{m:0,t:0}}; }
function rIsso(){ const box=$("#g-isso"); box.innerHTML=""; if(waitingPartner(box)) return; const st=S.games.isso; if(st.i>=st.order.length){ st.order=shuffle(D.ISSO.map((_,i)=>i)); st.i=0; }
  const pair=D.ISSO[st.order[st.i]]; const both=st.ans[S.me]&&st.ans[P()];
  box.append(scoreLine([["combinaram 💞",`${st.score.m}/${st.score.t}`]]));
  const b=el("div","box"); b.append(el("p","q","isso ou aquilo?"));
  const picks=el("div","picks"); ["a","b"].forEach((k,j)=>{ const pb=el("button","pickbtn"); pb.style.minHeight="110px"; pb.style.justifyContent="center"; pb.setAttribute("aria-pressed",String(st.ans[S.me]===k)); const t=el("span",null,pair[j]); t.style.fontSize="20px"; pb.append(t);
    if(both){ const who=el("div","row"); who.style.gap="4px"; [S.me,P()].forEach(u=>{ if(st.ans[u]===k){ const im=avatarImg(u); im.style.height="40px"; who.append(im); } }); pb.append(who); }
    pb.disabled=!!both; pb.onclick=()=>{ const s=clone(st); s.ans[S.me]=k; save("isso",s); }; picks.append(pb); }); b.append(picks);
  const rv=el("div","reveal"); if(!st.ans[S.me]) rv.append(el("p","muted","Escolhe sem pensar muito!")); else if(!both) rv.append(el("p","muted",`Esperando ${nameOf(P())}…`));
  else { const m=st.ans[S.me]===st.ans[P()]; rv.append(el("p","res",m?"combinaram 💞":"opostos se atraem ✦")); rv.append(btn("Próxima","primary block",()=>{ const s=clone(st); s.score.t++; if(m) s.score.m++; s.i++; s.ans={}; save("isso",s); })); }
  b.append(rv); box.append(b); }

/* ---------- adivinha ---------- */
function initAdivinha(){ return {order:shuffle(D.ADIVINHA.map((_,i)=>i)),i:0,turn:S.members[0],answer:"",guess:"",verdict:null,score:{}}; }
function rAdivinha(){ const box=$("#g-adivinha"); box.innerHTML=""; if(waitingPartner(box)) return; const st=S.games.adivinha; if(st.i>=st.order.length){ st.order=shuffle(D.ADIVINHA.map((_,i)=>i)); st.i=0; }
  const ans=st.turn, gs=other(ans), q=D.ADIVINHA[st.order[st.i]], iAns=S.me===ans;
  box.append(scoreLine([[nm(S.me),st.score[S.me]||0],[nameOf(P()),st.score[P()]||0]]));
  const b=el("div","box"); const top=el("div","row"); top.style.justifyContent="center"; const im=avatarImg(ans); im.style.height="56px"; top.append(im); b.append(top);
  {const _n=el("p","muted",iAns?"sua vez de responder sobre você":`sobre ${nameOf(ans)}`); _n.style.textAlign="center"; b.append(_n);};
  b.append(el("p","q",q));
  const both=st.answer&&st.guess;
  if(!both){
    if(iAns){ if(!st.answer){ const t=el("textarea"); t.placeholder="Sua resposta de verdade (ela não vê até chutar)"; t.maxLength=200; b.append(t); b.append(btn("Guardar resposta","primary block",()=>{ if(!t.value.trim()) return; const s=clone(st); s.answer=t.value.trim(); save("adivinha",s); })); b.lastChild.style.marginTop="10px"; }
      else b.append(el("p","muted",st.guess?"":`Resposta guardada. Esperando ${nameOf(gs)} chutar…`)); }
    else { if(!st.guess){ const t=el("textarea"); t.placeholder=`O que você acha que ${nameOf(ans)} respondeu?`; t.maxLength=200; b.append(t); b.append(btn("Chutar","primary block",()=>{ if(!t.value.trim()) return; const s=clone(st); s.guess=t.value.trim(); save("adivinha",s); })); b.lastChild.style.marginTop="10px"; }
      else b.append(el("p","muted",`Chute guardado. Esperando ${nameOf(ans)} responder…`)); }
  } else {
    const g=el("div","qa"); const aa=el("div","aa"); [[`resposta de ${nm(ans)}`,st.answer],[`chute de ${nm(gs)}`,st.guess]].forEach(([l,v])=>{ const d=el("div"); d.append(el("small",null,l)); d.append(document.createTextNode(v)); aa.append(d); }); g.append(aa); b.append(g);
    if(st.verdict==null){ if(iAns){ const r=el("div","row"); r.style.marginTop="12px"; [["acertou ✓",1],["quase",.5],["errou ✗",0]].forEach(([l,v])=>{ const x=btn(l,v===1?"primary":"",()=>{ const s=clone(st); s.verdict=v; s.score[gs]=(s.score[gs]||0)+v; save("adivinha",s); }); x.style.flex="1"; r.append(x); }); b.append(r); } else b.append(el("p","muted",`${nameOf(ans)} tá julgando…`)); }
    else { {const _n=el("p","res",st.verdict===1?"acertou! 🔮":st.verdict===.5?"quase lá ✦":"errou 😅"); _n.className="reveal res"; b.append(_n);}; b.append(btn("Próxima (troca a vez)","primary block",()=>{ const s=clone(st); s.i++; s.turn=gs; s.answer=""; s.guess=""; s.verdict=null; save("adivinha",s); })); }
  }
  box.append(b); }

/* ---------- jogo da velha ---------- */
const sym=id=>S.members.indexOf(id)===1?"★":"♥";
const pickEmo=()=>{ const a=shuffle(D.MEMO.slice()); return {"♥":a[0],"★":a[1]}; }; /* cada partida sorteia 2 emojis do banco */
const emoOf=(st,v)=>((st&&st.emo)||{})[v]||v;
function initVelha(){ return {board:Array(9).fill(""),turn:S.members[0],first:S.members[0],winner:"",line:null,score:{},emo:pickEmo()}; }
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function rVelha(){ const box=$("#g-velha"); box.innerHTML=""; if(waitingPartner(box)) return; const st=S.games.velha;
  box.append(scoreLine([[emoOf(st,sym(S.me))+" "+nm(S.me),st.score[S.me]||0],[emoOf(st,sym(P()))+" "+nameOf(P()),st.score[P()]||0]]));
  const msg=el("p","q"); msg.style.fontSize="20px"; msg.textContent=st.winner==="draw"?"deu velha!":st.winner?(st.winner===S.me?"você ganhou "+emoOf(st,sym(S.me)):`${nameOf(st.winner)} ganhou ${emoOf(st,sym(st.winner))}`):(st.turn===S.me?"sua vez":`vez de ${nameOf(st.turn)}`); box.append(msg);
  const g=el("div","ttt"); st.board.forEach((v,i)=>{ const c=el("button",st.line&&st.line.includes(i)?"win":null,emoOf(st,v)); c.setAttribute("aria-label","casa "+(i+1)); c.onclick=()=>{ if(st.winner||st.turn!==S.me||st.board[i]) return; const s=clone(st); s.board[i]=sym(S.me); const w=LINES.find(l=>l.every(k=>s.board[k]===sym(S.me))); if(w){ s.winner=S.me; s.line=w; s.score[S.me]=(s.score[S.me]||0)+1; } else if(s.board.every(Boolean)) s.winner="draw"; else s.turn=other(S.me); save("velha",s); }; g.append(c); }); box.append(g);
  if(st.winner){ const n=btn("Nova partida","primary block",()=>{ const f=other(st.first); save("velha",{...clone(st),board:Array(9).fill(""),turn:f,first:f,winner:"",line:null,emo:pickEmo()}); }); n.style.marginTop="18px"; box.append(n); } }

/* ---------- forca ---------- */
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase();
function initForca(){ return {setter:S.members[0],word:"",hint:"",guessed:[],status:"setting",score:{}}; }
function rForca(){ const box=$("#g-forca"); box.innerHTML=""; if(waitingPartner(box)) return; const st=S.games.forca; const guesser=other(st.setter);
  box.append(scoreLine([[nm(S.me),st.score[S.me]||0],[nameOf(P()),st.score[P()]||0]]));
  const b=el("div","box");
  if(st.status==="setting"){ if(S.me===st.setter){ b.append(el("div","label","escolha a palavra pra "+nameOf(guesser))); const w=el("input"); w.placeholder="Palavra ou frase curta"; w.maxLength=24; const h=el("input"); h.placeholder="Dica"; h.maxLength=60; h.style.marginTop="8px"; b.append(w,h); b.append(btn("Começar","primary block",()=>{ const word=w.value.trim().replace(/\s+/g," "); if(!/^[A-Za-zÀ-ÿ ]{2,24}$/.test(word)){ toast("Só letras e espaços"); return; } save("forca",{...clone(st),word,hint:h.value.trim(),guessed:[],status:"playing"}); })); b.lastChild.style.marginTop="10px"; }
    else b.append(el("p","empty",`${nameOf(st.setter)} tá escolhendo uma palavra pra você…`)); box.append(b); return; }
  const nw=norm(st.word); const wrong=st.guessed.filter(l=>!nw.includes(l)).length; const letters=[...new Set(nw.replace(/[^A-Z]/g,""))];
  b.append(el("div","lives","♥".repeat(Math.max(0,6-wrong))+"♡".repeat(Math.min(6,wrong))));
  if(st.hint) {const _n=el("p","muted","dica: "+st.hint); _n.style.textAlign="center"; b.append(_n);};
  const wd=el("div","word"); [...st.word].forEach(ch=>{ if(ch===" "){ wd.append(el("span","sp")); return; } const show=st.status!=="playing"||st.guessed.includes(norm(ch)); wd.append(el("span",null,show?ch.toUpperCase():"")); }); b.append(wd);
  if(st.status==="playing"){ if(S.me===guesser){ const k=el("div","keys"); "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(L=>{ const used=st.guessed.includes(L); const x=el("button",used?(nw.includes(L)?"hit":"miss"):null,L); x.disabled=used; x.onclick=()=>{ const s=clone(st); s.guessed.push(L); const wr=s.guessed.filter(l=>!nw.includes(l)).length; if(letters.every(l=>s.guessed.includes(l))){ s.status="won"; s.score[guesser]=(s.score[guesser]||0)+1; } else if(wr>=6){ s.status="lost"; s.score[s.setter]=(s.score[s.setter]||0)+1; } save("forca",s); }; k.append(x); }); b.append(k); }
    else {const _n=el("p","muted",`${nameOf(guesser)} tá tentando adivinhar…`); _n.style.textAlign="center"; b.append(_n);}; }
  else { {const _n=el("p","res",st.status==="won"?`${nm(guesser)} acertou ♥`:"os corações acabaram 💔"); _n.className="reveal res"; b.append(_n);}; b.append(btn("Próxima rodada (troca quem escolhe)","primary block",()=>save("forca",{...clone(st),setter:guesser,word:"",hint:"",guessed:[],status:"setting"}))); }
  box.append(b); }

/* ---------- memória (emojis ou as fotos de vocês) ---------- */
let memoTimer=null, memoKind="emoji", memoPairs=8, memoPool=null, memoSignTried={};
const MEMO_EXTRA=[]; /* banco de 35 emojis em data.js (D.MEMO), sorteado a cada partida */
const isPh=v=>typeof v==="string"&&v.startsWith("p:");
function initMemo(){ return {mode:null}; }
async function memoLoadPool(force){ if(memoPool&&!force) return memoPool; try{ const {data}=await sb.from("album").select("photo_path").eq("kind","puzzle").order("created_at",{ascending:false}).limit(150); memoPool=[...new Set((data||[]).map(x=>x.photo_path).filter(Boolean).concat(window.jogoStaticPaths?window.jogoStaticPaths():[]))]; }catch(e){ memoPool=memoPool||[]; } return memoPool; }
async function memoUpload(files){ toast(files.length>1?`Guardando ${files.length} fotos…`:"Guardando a foto…"); for(const f of files){ try{ const photo_path=await uploadPhoto(f,"puzzle"); await sb.from("album").insert({photo_path,caption:"",kind:"puzzle"}); }catch(e){ toast("Uma foto não subiu 😕"); } } await memoLoadPool(true); toast("Fotos guardadas 📁"); if(S.view==="memoria") rMemo(); }
async function startMemo(mode){ let faces;
  if(memoKind==="foto"){ const pool=await memoLoadPool(); if(pool.length<3){ toast("Guarda pelo menos 3 fotos pra jogar com elas"); return; } const paths=shuffle(pool).slice(0,Math.min(memoPairs,pool.length)); try{ await signed(paths); }catch(e){} faces=paths.map(p=>"p:"+p); }
  else faces=shuffle(D.MEMO.concat(MEMO_EXTRA)).slice(0,memoPairs);
  const old=(S.games.memoria||{}).bests||{}; const key=memoKind+":"+faces.length;
  save("memoria",{mode,kind:memoKind,deck:shuffle(faces.concat(faces)),up:[],got:{},turn:S.me,scores:{},moves:0,t0:Date.now(),t1:null,bests:old,best:old[key]||null}); }
function rMemo(){ const box=$("#g-memoria"); box.innerHTML=""; const st=S.games.memoria; clearInterval(memoTimer);
  const opt=el("div","box"); const k=el("div","chips"); [["emoji","💗 emojis"],["foto","📷 nossas fotos"]].forEach(([v,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(memoKind===v)); b.onclick=()=>{ memoKind=v; rMemo(); }; k.append(b); }); opt.append(k);
  const n=el("div","chips"); n.style.marginTop="8px"; [6,8,12,15].forEach(v=>{ const b=el("button",null,v+" pares"); b.setAttribute("aria-pressed",String(memoPairs===v)); b.onclick=()=>{ memoPairs=v; rMemo(); }; n.append(b); }); opt.append(n);
  if(memoKind==="foto"){ const info=el("p","muted",memoPool===null?"carregando as fotos…":`${memoPool.length} ${memoPool.length===1?"foto guardada":"fotos guardadas"} (só as da pasta dos jogos)`); info.style.margin="10px 0 6px"; opt.append(info);
    if(memoPool===null) memoLoadPool().then(()=>{ if(S.view==="memoria") rMemo(); });
    const up=el("label","btn sm","＋ guardar fotos"); const inp=el("input"); inp.type="file"; inp.accept="image/*"; inp.multiple=true; inp.hidden=true; inp.onchange=e=>{ const fs=[...e.target.files]; inp.value=""; if(fs.length) memoUpload(fs); }; up.append(inp); opt.append(up); }
  box.append(opt);
  const modes=el("div","row"); modes.style.margin="14px 0"; const a=btn("🤝 Juntas","sm",()=>startMemo("juntas")), c=btn("⚔️ Uma contra a outra","sm",()=>{ if(!P()){ toast("Espera ela criar a conta"); return; } startMemo("contra"); }); modes.append(a,c); box.append(modes);
  if(!st.mode){ box.append(el("p","empty","Escolhe o modo pra começar. Juntas: as duas contra o relógio. Contra: quem achar mais pares ganha.")); return; }
  const miss=st.deck.filter(isPh).map(v=>v.slice(2)).filter(p=>!S.urls[p]&&!memoSignTried[p]);
  if(miss.length){ miss.forEach(p=>memoSignTried[p]=1); signed(miss).then(()=>{ if(S.view==="memoria") rMemo(); }); }
  const done=Object.keys(st.got).length===st.deck.length;
  if(st.mode==="juntas"){ const secs=Math.round(((st.t1||Date.now())-st.t0)/1000); const info=scoreLine([["tempo",secs+"s"],["jogadas",st.moves]].concat(st.best?[["recorde",st.best+"s"]]:[])); box.append(info); if(!done) memoTimer=setInterval(()=>{ if(S.view!=="memoria"){ clearInterval(memoTimer); return; } info.firstChild.lastChild.textContent=Math.round((Date.now()-st.t0)/1000)+"s"; },1000); }
  else { box.append(scoreLine([[sym(S.me)+" "+nm(S.me),st.scores[S.me]||0],[sym(P())+" "+nameOf(P()),st.scores[P()]||0]])); if(!done){ const t=el("p","muted",st.turn===S.me?"sua vez":`vez de ${nameOf(st.turn)}`); t.style.textAlign="center"; t.style.marginBottom="10px"; box.append(t); } }
  const g=el("div","memo"); if(st.deck.length>=30){ g.style.gridTemplateColumns="repeat(5,1fr)"; g.classList.add("memo-s"); } st.deck.forEach((v,i)=>{ const up=st.up.includes(i), got=st.got[i]; const b=el("button",got?"got":up?"up":null);
    if(up||got){ if(isPh(v)){ b.classList.add("ph"); const u=S.urls[v.slice(2)]; if(u) b.style.backgroundImage=`url("${u}")`; } else b.textContent=v; } else b.append(el("span","back","✦"));
    b.setAttribute("aria-label",up||got?(isPh(v)?"foto":v):"carta virada"); b.onclick=()=>flip(i); g.append(b); }); box.append(g);
  if(done){ const s=st.mode==="juntas"?`${Math.round((st.t1-st.t0)/1000)}s em ${st.moves} jogadas ✦`:((st.scores[S.me]||0)===(st.scores[P()]||0)?"empate!":((st.scores[S.me]||0)>(st.scores[P()]||0)?"você ganhou ♥":`${nameOf(P())} ganhou ★`)); const r=el("p","res",s); r.className="reveal res"; box.append(r); } }
function flip(i){ const st=S.games.memoria; if(!st.mode||st.t1||st.got[i]||st.up.includes(i)||st.up.length>=2) return; if(st.mode==="contra"&&st.turn!==S.me) return;
  const s=clone(st); s.up.push(i);
  if(s.up.length===2){ s.moves++; const [a,b]=s.up; if(s.deck[a]===s.deck[b]){ s.got[a]=s.got[b]=S.me; if(s.mode==="contra") s.scores[S.me]=(s.scores[S.me]||0)+1; s.up=[]; if(Object.keys(s.got).length===s.deck.length){ s.t1=Date.now(); if(s.mode==="juntas"){ const t=Math.round((s.t1-s.t0)/1000); s.bests=s.bests||{}; const key=(s.kind||"emoji")+":"+(s.deck.length/2); if(!s.bests[key]||t<s.bests[key]) s.bests[key]=t; s.best=s.bests[key]; } } save("memoria",s); }
    else { save("memoria",s); setTimeout(()=>{ const cur=clone(S.games.memoria); if(cur.up.length===2&&cur.up[0]===a&&cur.up[1]===b){ cur.up=[]; if(cur.mode==="contra") cur.turn=other(S.me); save("memoria",cur); } },900); } }
  else save("memoria",s); }

/* ---------- arquivo ---------- */
const THEMES=Object.keys(D.ARQUIVO); let arqTheme=THEMES[0], arqEdit=null;
const qid=(t,i)=>t.slice(0,3)+"-"+i;
async function loadAnswers(){ const {data}=await sb.from("answers").select("*"); S.answers={}; (data||[]).forEach(r=>{ (S.answers[r.user_id]=S.answers[r.user_id]||{})[r.qid]=r.body; }); }
function rArquivo(){ const box=$("#g-arquivo"); box.innerHTML=""; const total=THEMES.reduce((n,t)=>n+D.ARQUIVO[t].length,0); const cnt=id=>Object.keys(S.answers[id]||{}).length;
  box.append(scoreLine([[nm(S.me),`${cnt(S.me)}/${total}`]].concat(P()?[[nameOf(P()),`${cnt(P())}/${total}`]]:[])));
  const seg=el("div","seg"); THEMES.forEach(t=>{ const b=el("button",null,t); b.setAttribute("aria-pressed",String(t===arqTheme)); b.onclick=()=>{ arqTheme=t; arqEdit=null; rArquivo(); }; seg.append(b); }); box.append(seg);
  const b=el("div","box"); D.ARQUIVO[arqTheme].forEach((q,i)=>{ const id=qid(arqTheme,i); const w=el("div","qa"); w.append(el("div","qq",q)); const mine=(S.answers[S.me]||{})[id], hers=P()?(S.answers[P()]||{})[id]:null;
    if(arqEdit===id){ const t=el("textarea"); t.value=mine||""; t.maxLength=1000; w.append(t); const r=el("div","row"); r.style.marginTop="8px"; r.append(btn("Salvar","primary sm",async()=>{ const body=t.value.trim(); if(!body){ arqEdit=null; rArquivo(); return; } const {error}=await sb.from("answers").upsert({user_id:S.me,qid:id,body,updated_at:new Date().toISOString()}); if(error){ toast("Não salvou"); return; } (S.answers[S.me]=S.answers[S.me]||{})[id]=body; arqEdit=null; rArquivo(); })); r.append(btn("Cancelar","sm",()=>{ arqEdit=null; rArquivo(); })); w.append(r); }
    else { const aa=el("div","aa"); const m=el("div",mine?null:"none"); m.append(el("small",null,"você")); m.append(document.createTextNode(mine||"toca pra responder")); m.style.cursor="pointer"; m.onclick=()=>{ arqEdit=id; rArquivo(); }; aa.append(m);
      if(P()){ const h=el("div",hers?null:"none"); h.append(el("small",null,nameOf(P()))); h.append(document.createTextNode(hers||"ainda não respondeu")); aa.append(h); } w.append(aa); }
    b.append(w); }); box.append(b); }

/* ---------- trilha ---------- */
const TH=Object.keys(D.TRILHA.cores);
function initTrilha(){ const cells=[{t:"start"}]; for(let i=1;i<29;i++){ cells.push(i%5===0?{t:"esp",e:Math.floor(Math.random()*D.TRILHA.especiais.length)}:{t:TH[Math.floor(Math.random()*TH.length)]}); } cells.push({t:"fim"}); const pos={}; S.members.forEach(m=>pos[m]=0); return {cells,pos,turn:S.members[0],die:null,card:null,winner:null,used:[]}; }
function pathIndex(i){ const r=Math.floor(i/6), c=i%6; return r*6+(r%2?5-c:c); }
function rTrilha(){ const box=$("#g-trilha"); box.innerHTML=""; if(waitingPartner(box)) return; const st=S.games.trilha; S.members.forEach(m=>{ if(st.pos[m]==null) st.pos[m]=0; });
  const lg=el("div","legend"); TH.forEach(t=>{ const s=el("span"); const i=el("i"); i.style.background=D.TRILHA.cores[t]; s.append(i,document.createTextNode(t)); lg.append(s); }); const se=el("span",null,"✦ especial"); lg.append(se); box.append(lg);
  const board=el("div","board"); const cellsEls=Array(30); for(let i=0;i<30;i++){ const c=st.cells[i]; const d=el("div","cell"); d.style.background=c.t==="start"?"#ffe6f1":c.t==="fim"?"#ff5fa2":c.t==="esp"?"#2e1824":D.TRILHA.cores[c.t]; if(c.t==="esp"){ d.textContent=D.TRILHA.especiais[c.e][0]; d.style.borderColor="#ff9ecb"; } if(c.t==="fim") d.textContent="♥"; if(c.t==="start") d.textContent="▶"; const n=el("span","n",String(i+1)); if(c.t==="esp") n.style.color="#ff9ecb"; d.append(n); const pw=el("div","pawns"); S.members.forEach(m=>{ if(st.pos[m]===i) pw.append(avatarImg(m)); }); d.append(pw); cellsEls[pathIndex(i)]=d; } cellsEls.forEach(d=>board.append(d)); box.append(board);
  const b=el("div","box");
  if(st.winner){ {const _n=el("p","res",st.winner===S.me?"você chegou no coração primeiro ♥":`${nameOf(st.winner)} chegou primeiro ♥`); _n.className="reveal res"; b.append(_n);}; b.append(btn("Jogar de novo","primary block",()=>save("trilha",initTrilha()))); box.append(b); return; }
  if(st.card){ b.append(el("div","muted",`${nm(st.card.by)} caiu na casa ${st.card.cell+1} · ${st.card.kind}`)); b.append(el("p","q",st.card.text));
    if(st.turn===S.me) b.append(btn("Pronto, passa a vez","primary block",()=>{ const s=clone(st); s.card=null; s.die=null; s.turn=other(S.me); save("trilha",s); })); else b.append(el("p","muted",`Responde junto! Quando terminar, ${nameOf(st.turn)} passa a vez.`)); }
  else { b.append(el("div","die",st.die?["⚀","⚁","⚂","⚃","⚄","⚅"][st.die-1]:"🎲")); if(st.turn===S.me) b.append(btn("Rolar o dado","hot block",()=>roll())); else { const _n=el("p","muted",`Vez de ${nameOf(st.turn)} rolar o dado…`); _n.style.textAlign="center"; b.append(_n); } }
  box.append(b); }
function roll(){ const st=clone(S.games.trilha); const d=1+Math.floor(Math.random()*6); let p=Math.min(29,st.pos[S.me]+d); st.die=d; let c=st.cells[p]; let kind, text;
  if(c.t==="esp"){ const [ic,tx]=D.TRILHA.especiais[c.e]; kind="especial "+ic; text=tx; if(tx.startsWith("Volte")) p=Math.max(0,p-2); if(tx.startsWith("Avance")) p=Math.min(29,p+2); if(tx.startsWith("Troquem")){ const o=other(S.me); const op=st.pos[o]; st.pos[o]=p; p=op; } }
  if(p===29){ st.pos[S.me]=29; st.winner=S.me; save("trilha",st); return; }
  c=st.cells[p]; if(c.t!=="esp"){ if(c.t==="start"){ kind="início"; text="Voltou pro começo! Conta uma coisa boa do seu dia."; } else { const pool=D.ARQUIVO[c.t].map((q,i)=>c.t+i).filter(k=>!st.used.includes(k)); const k=pool.length?pool[Math.floor(Math.random()*pool.length)]:c.t+"0"; st.used.push(k); kind=c.t; text=D.ARQUIVO[c.t][+k.slice(c.t.length)]; } }
  st.pos[S.me]=p; st.card={by:S.me,cell:p,kind,text}; save("trilha",st); }

/* ---------- jogo BELE ---------- */
LOADERS.bele=()=>{ const f=el("iframe","game"); f.src="jogo.html"; f.title="Jogo BELE"; $("#beleFrame").append(f); };

/* ---------- registro ---------- */
const R={quem:rQuem,isso:rIsso,adivinha:rAdivinha,velha:rVelha,forca:rForca,memoria:rMemo,trilha:rTrilha,arquivo:rArquivo};
const INIT={quem:initQuem,isso:initIsso,adivinha:initAdivinha,velha:initVelha,forca:initForca,memoria:initMemo,trilha:initTrilha};
GAMES.forEach(g=>{ LOADERS[g]=async()=>{ $("#g-"+g).innerHTML='<div class="spinner"></div>'; await loadGame(g,INIT[g]); render(g); }; });
LOADERS.arquivo=async()=>{ $("#g-arquivo").innerHTML='<div class="spinner"></div>'; await loadAnswers(); rArquivo(); };
function render(id){ if(S.view===id&&R[id]&&(id==="arquivo"||S.games[id])) R[id](); }
window.BeleGames={render,onRemote:id=>render(id),onPresence:()=>{}};
})();
