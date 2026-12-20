/* ======== BELE · escritório: timer, cartões de estudo, post-its, cadernos, checklist ======== */
(function(){
const {S,sb,$,el,toast,nameOf,LOADERS}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const id=u=>"estudo_"+u;
const uidX=()=>Math.random().toString(36).slice(2,10);
const blank=()=>({timer:null,today:{},decks:[{id:uidX(),name:"meu primeiro baralho",cards:[]}],posts:[],books:[{id:uidX(),name:"anotações",text:""}],todo:[]});
let st=null, tab="timer", saveT=null, tick=null, deckSel=null, study=null, bookSel=null;
const today=()=>new Date().toISOString().slice(0,10);
async function get(u){ if(S.games[id(u)]===undefined){ const {data}=await sb.from("games").select("*").eq("id",id(u)).maybeSingle(); S.games[id(u)]=data?data.state:null; } return S.games[id(u)]; }
function save(now){ clearTimeout(saveT); S.games[id(S.me)]=st; const go=()=>sb.from("games").upsert({id:id(S.me),state:st,updated_at:new Date().toISOString()}).then(()=>{},()=>{}); if(now) go(); else saveT=setTimeout(go,700); }
LOADERS.escritorio=async()=>{ const s=await get(S.me); st=s?JSON.parse(JSON.stringify(s)):blank(); ["decks","posts","books","todo"].forEach(k=>st[k]=st[k]||blank()[k]); st.today=st.today||{}; if(S.partner) await get(S.partner); draw(); };
if(window.BeleGames){ const r=window.BeleGames.render, o=window.BeleGames.onRemote; window.BeleGames.render=v=>{ r&&r(v); if(v==="escritorio"&&st) draw(); }; window.BeleGames.onRemote=x=>{ o&&o(x); if(S.view==="escritorio"&&S.partner&&x===id(S.partner)) partnerLine(); }; }
window.BeleEstudo={ timer(){ const t=st&&st.timer; return t?{len:t.len||25,brk:t.brk||5,mode:t.mode||'foco',run:!!(t.end&&!t.paused),paused:!!t.paused}:{len:25,brk:5,mode:'foco',run:false,paused:false}; },
  set(o){ if(!st) return false; const t=st.timer||{mode:'foco',len:25,brk:5,end:null,paused:null}; if(o.len!=null) t.len=Math.max(1,Math.min(300,Math.round(+o.len)||25)); if(o.brk!=null) t.brk=Math.max(1,Math.min(120,Math.round(+o.brk)||5)); if(o.reset){ t.end=null; t.paused=null; } st.timer=t; save(true); if(S.view==='escritorio'&&tab==='timer') draw(); return true; } };
let AC=null; function ding(){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); [784,988,1175,1568].forEach((f,i)=>{ const o=AC.createOscillator(), g=AC.createGain(); o.frequency.value=f; const t=AC.currentTime+i*.18; g.gain.setValueAtTime(.15,t); g.gain.exponentialRampToValueAtTime(.0001,t+.5); o.connect(g).connect(AC.destination); o.start(t); o.stop(t+.55); }); }catch(e){} try{ navigator.vibrate&&navigator.vibrate([200,100,200,100,400]); }catch(e){} }
const fmt=s=>{ s=Math.max(0,Math.round(s)); return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"); };

function draw(){ const box=$("#escritorio-body"); box.innerHTML="";
  /* creator space removido a pedido (código segue em creator.js, sem entrada no app) */
  const pl=el("div","pline"); pl.id="pLine"; box.append(pl); partnerLine();
  const tabs=el("div","ctabs"); [["timer","⏱️ timer"],["cartoes","🗂️ cartões"],["posts","📌 post-its"],["cadernos","📓 cadernos"],["check","✅ checklist"]].forEach(([k,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(tab===k)); b.onclick=()=>{ tab=k; study=null; draw(); }; tabs.append(b); }); box.append(tabs);
  const p=el("div","cpanel"); box.append(p); ({timer:pTimer,cartoes:pCards,posts:pPosts,cadernos:pBooks,check:pCheck})[tab](p); }
function partnerLine(){ const l=$("#pLine"); if(!l||!S.partner) return; const ps=S.games[id(S.partner)]; const t=ps&&ps.timer; const n=nameOf(S.partner);
  if(t&&t.end&&!t.paused&&t.end>Date.now()) l.innerHTML=`<span class="dot"></span> ${n} tá ${t.mode==="foco"?"estudando":"no intervalo"} agora · ${Math.ceil((t.end-Date.now())/60000)} min`;
  else { const m=ps&&ps.today&&ps.today[today()]; l.textContent=m?`${n} já estudou ${m} min hoje ✦`:`${n} ainda não estudou hoje`; } }

/* ---------- timer ---------- */
function pTimer(p){ const t=st.timer||{mode:"foco",len:25,brk:5,end:null,paused:null};
  const big=el("div","tbig2"); big.id="tBig"; p.append(big); const lab=el("div","tmode"); lab.id="tMode"; p.append(lab);
  const ring=el("div","tring"); const bar=el("i"); bar.id="tBar"; ring.append(bar); p.append(ring);
  const ctl=el("div","row"); ctl.style.justifyContent="center"; ctl.style.marginTop="12px";
  const run=()=>t.end&&!t.paused;
  ctl.append(btn(run()?"⏸ pausar":t.paused?"▶ continuar":"▶ começar","hot",()=>{ if(run()){ t.paused=t.end-Date.now(); t.end=null; } else if(t.paused){ t.end=Date.now()+t.paused; t.paused=null; } else { t.end=Date.now()+(t.mode==="foco"?t.len:t.brk)*60000; t.started=Date.now(); } st.timer=t; save(true); draw(); }));
  ctl.append(btn("↺","",()=>{ t.end=null; t.paused=null; st.timer=t; save(true); draw(); })); ctl.append(btn(t.mode==="foco"?"☕ pausa":"📖 foco","",()=>{ t.mode=t.mode==="foco"?"pausa":"foco"; t.end=null; t.paused=null; st.timer=t; save(true); draw(); })); p.append(ctl);
  p.append(el("div","label","tempo de foco")); const c1=el("div","chips"); [15,25,45,60].forEach(m=>{ const b=el("button",null,m+" min"); b.setAttribute("aria-pressed",String(t.len===m)); b.onclick=()=>{ t.len=m; st.timer=t; save(); draw(); }; c1.append(b); }); p.append(c1);
  p.append(el("div","label","pausa")); const c2=el("div","chips"); [5,10,15].forEach(m=>{ const b=el("button",null,m+" min"); b.setAttribute("aria-pressed",String(t.brk===m)); b.onclick=()=>{ t.brk=m; st.timer=t; save(); draw(); }; c2.append(b); }); p.append(c2);
  const done=st.today[today()]||0; p.append(el("p","muted",`hoje você já estudou ${done} min ✦ ${S.partner?nameOf(S.partner)+" vê quando você tá estudando.":""}`));
  clearInterval(tick); const upd=()=>{ const B=$("#tBig"); if(!B){ clearInterval(tick); return; } const total=(t.mode==="foco"?t.len:t.brk)*60; const left=t.end?(t.end-Date.now())/1000:t.paused?t.paused/1000:total;
    B.textContent=fmt(left); $("#tMode").textContent=t.mode==="foco"?(run()?"focando… 📖":"foco"):"pausinha ☕"; $("#tBar").style.width=Math.max(0,Math.min(100,(1-left/total)*100))+"%";
    if(t.end&&left<=0){ const was=t.mode; if(was==="foco"){ st.today[today()]=(st.today[today()]||0)+t.len; const ks=Object.keys(st.today).sort(); ks.slice(0,-30).forEach(k=>delete st.today[k]); if(window.BeleLoja){ const g=window.BeleLoja.earn("estudo",2,8); if(g) toast(`+${g} 🪙 por estudar`); } }
      t.mode=was==="foco"?"pausa":"foco"; t.end=null; t.paused=null; st.timer=t; save(true); ding(); toast(was==="foco"?"acabou o foco! pausinha ☕":"bora voltar 📖"); draw(); } partnerLine(); };
  upd(); tick=setInterval(upd,500); }

/* ---------- cartões de estudo (repetição espaçada) ---------- */
const BOXD=[0,1,2,4,8,16];
function pCards(p){ const D=st.decks; if(!deckSel||!D.find(d=>d.id===deckSel)) deckSel=D[0]&&D[0].id; const d=D.find(x=>x.id===deckSel);
  const ch=el("div","chips"); D.forEach(x=>{ const b=el("button",null,x.name); b.setAttribute("aria-pressed",String(x.id===deckSel)); b.onclick=()=>{ deckSel=x.id; study=null; draw(); }; ch.append(b); }); const nb=el("button",null,"＋ baralho"); nb.onclick=()=>{ const n=prompt("Nome do baralho (ex: inglês, anatomia):"); if(n&&n.trim()){ const x={id:uidX(),name:n.trim().slice(0,30),cards:[]}; D.push(x); deckSel=x.id; save(); draw(); } }; ch.append(nb); p.append(ch);
  if(!d) return;
  if(study){ studyView(p,d); return; }
  const due=d.cards.filter(c=>!c.due||c.due<=Date.now()); p.append(el("p","muted",`${d.cards.length} cartões · ${due.length} pra revisar agora`));
  const go=btn(due.length?`estudar ${due.length} 🧠`:"nada pra revisar agora ✓",due.length?"hot block":"block",()=>{ if(!due.length) return; study={q:due.map(c=>c.id).sort(()=>Math.random()-.5),flip:false,ok:0,bad:0}; draw(); }); go.style.margin="8px 0 12px"; p.append(go);
  const f=el("div","box"); f.append(el("div","label","novo cartão")); const a=el("textarea"); a.rows=2; a.placeholder="Frente (pergunta, palavra…)"; const b=el("textarea"); b.rows=2; b.placeholder="Verso (resposta)"; b.style.marginTop="8px"; f.append(a,b);
  f.append(btn("adicionar","primary block",()=>{ const fr=a.value.trim(), bk=b.value.trim(); if(!fr||!bk) return toast("preenche frente e verso"); d.cards.push({id:uidX(),f:fr,b:bk,box:0,due:0}); save(); a.value=""; b.value=""; a.focus(); draw(); })); f.lastChild.style.marginTop="8px"; p.append(f);
  d.cards.slice().reverse().forEach(c=>{ const it=el("div","fcard"); it.append(el("b",null,c.f)); it.append(el("span",null,c.b)); it.append(el("small",null,"caixa "+(c.box+1))); const x=el("button","x","×"); x.onclick=()=>{ d.cards=d.cards.filter(y=>y.id!==c.id); save(); draw(); }; it.append(x); p.append(it); });
  if(D.length>1){ const del=el("button","link","apagar este baralho"); del.style.marginTop="12px"; del.onclick=()=>{ if(confirm(`Apagar "${d.name}" e os cartões dele?`)){ st.decks=D.filter(x=>x.id!==d.id); deckSel=null; save(); draw(); } }; p.append(del); } }
function studyView(p,d){ const cid=study.q[0]; const c=d.cards.find(x=>x.id===cid);
  if(!c){ p.append(el("p","res",`fim da revisão! ✓ ${study.ok} · ✗ ${study.bad}`)); p.append(btn("voltar","primary block",()=>{ study=null; draw(); })); if(study.ok>=5&&window.BeleLoja&&!study.paid){ study.paid=1; const g=window.BeleLoja.earn("estudo",2,8); if(g) toast(`+${g} 🪙 por estudar`); } return; }
  p.append(el("p","muted",`faltam ${study.q.length}`)); const card=el("button","flash"+(study.flip?" back":""),study.flip?c.b:c.f); card.onclick=()=>{ study.flip=!study.flip; draw(); }; p.append(card);
  if(!study.flip) p.append(el("p","muted","toca no cartão pra virar")); else { const r=el("div","row"); r.style.marginTop="12px"; r.append(btn("✗ errei","",()=>{ c.box=0; c.due=Date.now()+60000; study.q.push(study.q.shift()); study.bad++; study.flip=false; save(); draw(); }),btn("✓ acertei","hot",()=>{ c.box=Math.min(5,c.box+1); c.due=Date.now()+BOXD[c.box]*864e5; study.q.shift(); study.ok++; study.flip=false; save(); draw(); })); r.firstChild.style.flex=r.lastChild.style.flex="1"; p.append(r); } }

/* ---------- post-its ---------- */
const PC=["#fff3a3","#ffc6df","#c9f2c7","#b8e3ff","#e3d0ff","#ffd8b0"];
function pPosts(p){ const r=el("div","row"); const i=el("input"); i.placeholder="Escreve um post-it…"; i.maxLength=160; r.append(i); r.append(btn("＋","primary",()=>{ const t=i.value.trim(); if(!t) return; st.posts.unshift({id:uidX(),t,c:PC[st.posts.length%PC.length],r:(Math.random()-.5)*6}); save(); draw(); })); i.onkeydown=e=>{ if(e.key==="Enter") r.lastChild.click(); }; p.append(r);
  const g=el("div","posts"); st.posts.forEach(x=>{ const n=el("div","postit",x.t); n.style.background=x.c; n.style.transform=`rotate(${x.r}deg)`; n.onclick=()=>{ const v=prompt("Editar (apaga tudo pra remover):",x.t); if(v===null) return; if(!v.trim()) st.posts=st.posts.filter(y=>y.id!==x.id); else x.t=v.trim().slice(0,160); save(); draw(); }; g.append(n); }); p.append(g);
  if(!st.posts.length) p.append(el("p","muted","toca num post-it pra editar ou tirar.")); }

/* ---------- cadernos ---------- */
function pBooks(p){ const B=st.books; if(!bookSel||!B.find(b=>b.id===bookSel)) bookSel=B[0].id; const b=B.find(x=>x.id===bookSel);
  const ch=el("div","chips"); B.forEach(x=>{ const t=el("button",null,"📓 "+x.name); t.setAttribute("aria-pressed",String(x.id===bookSel)); t.onclick=()=>{ bookSel=x.id; draw(); }; ch.append(t); }); const nb=el("button",null,"＋ caderno"); nb.onclick=()=>{ const n=prompt("Tema do caderno:"); if(n&&n.trim()){ const x={id:uidX(),name:n.trim().slice(0,30),text:""}; B.push(x); bookSel=x.id; save(); draw(); } }; ch.append(nb); p.append(ch);
  const ta=el("textarea","notebook"); ta.value=b.text; ta.placeholder="Anota aqui… salva sozinho ✦"; ta.oninput=()=>{ b.text=ta.value; save(); }; p.append(ta);
  if(B.length>1){ const d=el("button","link","apagar este caderno"); d.onclick=()=>{ if(confirm(`Apagar "${b.name}"?`)){ st.books=B.filter(x=>x.id!==b.id); bookSel=null; save(); draw(); } }; p.append(d); } }

/* ---------- checklist ---------- */
function pCheck(p){ const r=el("div","row"); const i=el("input"); i.placeholder="O que precisa estudar/fazer?"; i.maxLength=120; r.append(i); r.append(btn("＋","primary",()=>{ const t=i.value.trim(); if(!t) return; st.todo.push({id:uidX(),t,d:false}); save(); draw(); })); i.onkeydown=e=>{ if(e.key==="Enter") r.lastChild.click(); }; p.append(r);
  const done=st.todo.filter(x=>x.d).length; if(st.todo.length) p.append(el("p","muted",`${done} de ${st.todo.length} feitos`));
  st.todo.slice().sort((a,b)=>a.d-b.d).forEach(x=>{ const it=el("label","chk"+(x.d?" done":"")); const c=el("input"); c.type="checkbox"; c.checked=x.d; c.onchange=()=>{ x.d=c.checked; save(); draw(); }; it.append(c,el("span",null,x.t)); const del=el("button","x","×"); del.onclick=e=>{ e.preventDefault(); st.todo=st.todo.filter(y=>y.id!==x.id); save(); draw(); }; it.append(del); p.append(it); });
  if(done) { const cl=el("button","link","limpar os feitos"); cl.style.marginTop="10px"; cl.onclick=()=>{ st.todo=st.todo.filter(x=>!x.d); save(); draw(); }; p.append(cl); } }
})();
