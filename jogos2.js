/* ======== BELE · jogos 2: palavras na roda, objetos perdidos, stop, quiz, colorir ======== */
(function(){
const {S,sb,$,$$,el,toast,shuffle,nameOf,LOADERS,openSheet,closeSheets}=window.B;
const D=window.BELE_DATA;
const clone=o=>JSON.parse(JSON.stringify(o));
const today=()=>ymd(new Date());
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
function rng(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const rpick=(r,a)=>a[Math.floor(r()*a.length)];
function rshuffle(r,a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const norm=t=>(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"");
const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
function burst(t){ const b=el("div","burst",t); document.body.append(b); setTimeout(()=>b.remove(),1200); }
function earn(label){ const g=window.BeleLoja?window.BeleLoja.earn("game",3,15):0; toast(g?`+${g} 🪙 ${label}`:label); burst("⭐"); }
Object.assign(PARENT,{palavras:"jogos",objetos:"jogos",stop:"jogos",quiz:"jogos"});

/* ---------- progresso e contagem (por pessoa) ---------- */
const pid=u=>"prog_"+u;
async function progOf(u){ const id=pid(u); if(S.games[id]===undefined){ const {data}=await sb.from("games").select("*").eq("id",id).maybeSingle(); S.games[id]=data?data.state:null; } if(!S.games[id]) S.games[id]={plays:{},pal:{lvl:1},obj:{lvl:1},quiz:{seen:[],ok:0,tot:0},col:{},custom:[]}; return S.games[id]; }
let progT=null;
function saveProg(){ clearTimeout(progT); progT=setTimeout(()=>sb.from("games").upsert({id:pid(S.me),state:S.games[pid(S.me)],updated_at:new Date().toISOString()}),1200); }
async function countPlay(g){ if(!S.me) return; const p=await progOf(S.me); p.plays=p.plays||{}; const x=p.plays[g]=p.plays[g]||{t:0,d:{}}; x.t++; x.d[today()]=(x.d[today()]||0)+1; Object.keys(x.d).sort().slice(0,-14).forEach(k=>delete x.d[k]); saveProg(); renderStats(); }
const GNAME={palavras:"palavras na roda",objetos:"objetos perdidos",stop:"stop",quiz:"quiz",colorir:"colorir",caca:"caça-palavras",sudoku:"sudoku",anagrama:"anagrama rápido",cores:"ligar as cores",damas:"damas",ludo:"ludo",termo:"termo",genius:"genius",vbot:"velha × bot",fbot:"forca × bot",mbot:"memória × bot",docinhos:"docinhos",corrida:"corrida"};
const _go=go; go=function(v){ _go(v); if(["caca","sudoku","anagrama","vbot","fbot","mbot"].includes(v)) countPlay(v); if(v==="jogos") renderStats(); }; window.B.go=go;
async function renderStats(){ const box=$("#statsBox"); if(!box||!S.me) return; const me=await progOf(S.me), her=S.partner?await progOf(S.partner):null; box.innerHTML="";
  const sum=(p,d)=>Object.values(p.plays||{}).reduce((n,x)=>n+(d?(x.d[d]||0):x.t),0);
  box.append(el("div","label","nossas partidas"));
  const row=el("div","statrow"); const c=(t,a,b)=>{ const k=el("div","stat"); k.append(el("b",null,String(a))); k.append(el("span",null,t)); if(b!=null) k.append(el("small",null,b)); return k; };
  row.append(c("você hoje",sum(me,today()),`${sum(me)} no total`)); if(her) row.append(c(`${nameOf(S.partner)} hoje`,sum(her,today()),`${sum(her)} no total`)); box.append(row);
  const fav=Object.entries(me.plays||{}).sort((a,b)=>b[1].t-a[1].t).slice(0,3).map(([g,x])=>`${GNAME[g]||g} (${x.t})`); if(fav.length) box.append(el("p","muted","seus mais jogados: "+fav.join(" · "))); }
const sw=setInterval(()=>{ if(S.me&&S.members.length&&!$("#app").classList.contains("hidden")){ clearInterval(sw); renderStats(); } },500);

/* ---------- modos: sozinha, contra ela, contra o bot ---------- */
const MODES=[["solo","sozinha"],["ela","contra ela"],["bot","contra o bot"]];
function modeBar(box,cur,fn){ const c=el("div","chips modebar"); MODES.forEach(([v,l])=>{ if(v==="ela"&&!S.partner) return; const b=el("button",null,l); b.setAttribute("aria-pressed",String(v===cur)); b.onclick=()=>fn(v); c.append(b); }); box.append(c); }
async function duelGet(g){ const id="duel_"+g; if(S.games[id]===undefined){ const {data}=await sb.from("games").select("*").eq("id",id).maybeSingle(); S.games[id]=data?data.state:null; } return S.games[id]; }
async function duelNew(g){ const st={seed:Math.floor(Math.random()*1e9),at:new Date().toISOString(),by:S.me,res:{}}; S.games["duel_"+g]=st; await sb.from("games").upsert({id:"duel_"+g,state:st,updated_at:new Date().toISOString()}); return st; }
async function duelSave(g,res){ const st=clone(await duelGet(g)); st.res=st.res||{}; st.res[S.me]=res; S.games["duel_"+g]=st; await sb.from("games").upsert({id:"duel_"+g,state:st,updated_at:new Date().toISOString()}); }
function duelBox(box,g,st,fmt,cmp,onPlay,onNew){ const b=el("div","box"); b.append(el("div","label","desafio contra "+nameOf(S.partner)));
  if(!st){ b.append(el("p","muted","Nenhum desafio ainda. Cria um: vocês duas jogam exatamente a mesma partida e o app compara.")); b.append(btn("Criar desafio","hot block",onNew)); box.append(b); return; }
  const me=st.res&&st.res[S.me], her=st.res&&st.res[S.partner];
  b.append(el("p",null,`você: ${me?fmt(me):"ainda não jogou"}`)); b.append(el("p",null,`${nameOf(S.partner)}: ${her?fmt(her):"ainda não jogou"}`));
  if(me&&her){ const w=cmp(me,her); b.append(el("p","res",w>0?"você ganhou 👑":w<0?`${nameOf(S.partner)} ganhou 👑`:"empate!")); }
  if(!me) { const p=btn("Jogar o desafio","hot block",onPlay); p.style.marginTop="10px"; b.append(p); }
  const n=btn("Novo desafio","sm",onNew); n.style.marginTop="10px"; b.append(n); box.append(b); }
if(window.BeleGames){ const o=window.BeleGames.onRemote; window.BeleGames.onRemote=id=>{ o&&o(id);
  if(id.startsWith("duel_")){ const g=id.slice(5); const st=S.games[id]; if(st&&st.by!==S.me&&st.res&&!st.res[S.me]&&Object.keys(st.res).length===0) toast(`⚔️ ${nameOf(S.partner)} criou um desafio de ${GNAME[g]||g}`); if(st&&st.res&&st.res[S.partner]&&st.res[S.me]) toast(`⚔️ desafio de ${GNAME[g]||g} terminou!`); if(S.view===g) LOADERS[g]&&LOADERS[g](); }
  if((id==="stop"||id.startsWith("stop_"))&&S.view==="stop") rStop();
  if(id.startsWith("prog_")&&S.view==="jogos") renderStats(); }; }

/* =========================================================
   PALAVRAS NA RODA
   ========================================================= */
const POOL=new Set(D.POOL); const POOLA=D.POOL;
function canMake(w,letters){ const c={}; for(const ch of letters) c[ch]=(c[ch]||0)+1; for(const ch of w){ if(!c[ch]) return false; c[ch]--; } return true; }
let BASES=null;
function bases(){ if(!BASES){ BASES=POOLA.filter(w=>w.length>=5&&w.length<=7).map(b=>[b,POOLA.filter(w=>w!==b&&canMake(w,b))]).filter(([b,s])=>s.length>=4); } return BASES; }
function levelData(lvl,seedOverride){ if(!seedOverride&&lvl<=D.PALAVRAS.length){ const [b,ws]=D.PALAVRAS[lvl-1]; return {letters:b,words:ws.slice()}; }
  const r=rng(seedOverride||lvl*7919+13); const bs=bases(); const hard=lvl>80; const cand=bs.filter(([b])=>hard?b.length>=6:true); const [b,s]=rpick(r,cand.length?cand:bs);
  const words=[b].concat(rshuffle(r,s)).sort((x,y)=>y.length-x.length).slice(0,9); return {letters:b,words}; }
function crossword(words,r){ const order=words.slice().sort((a,b)=>b.length-a.length); let best=null;
  for(let attempt=0;attempt<6;attempt++){ const ws=attempt?[order[0]].concat(rshuffle(r,order.slice(1))):order; const grid=new Map(); const placed=[];
    const get=(x,y)=>grid.get(x+","+y);
    const fits=(w,x,y,dir)=>{ const dx=dir==="h"?1:0, dy=dir==="h"?0:1; if(get(x-dx,y-dy)||get(x+dx*w.length,y+dy*w.length)) return -1; let cross=0;
      for(let i=0;i<w.length;i++){ const cx=x+dx*i, cy=y+dy*i, c=get(cx,cy); if(c){ if(c.ch!==w[i]||c.dirs.includes(dir)) return -1; cross++; } else { if(get(cx+dy,cy+dx)||get(cx-dy,cy-dx)) return -1; } } return cross; };
    const put=(w,x,y,dir)=>{ const dx=dir==="h"?1:0, dy=dir==="h"?0:1; for(let i=0;i<w.length;i++){ const k=(x+dx*i)+","+(y+dy*i); const c=grid.get(k)||{ch:w[i],dirs:[]}; c.dirs.push(dir); grid.set(k,c); } placed.push({w,x,y,dir}); };
    put(ws[0],0,0,"h");
    for(const w of ws.slice(1)){ let opts=[]; for(const [k,c] of grid){ const [gx,gy]=k.split(",").map(Number); for(let i=0;i<w.length;i++){ if(w[i]!==c.ch) continue; const dir=c.dirs.includes("h")?"v":"h"; const x=dir==="h"?gx-i:gx, y=dir==="v"?gy-i:gy; const f=fits(w,x,y,dir); if(f>0) opts.push({x,y,dir,f}); } }
      if(opts.length){ const xs=[...grid.keys()].map(k=>+k.split(",")[0]), ys=[...grid.keys()].map(k=>+k.split(",")[1]); const span=o=>{ const dx=o.dir==="h"?w.length-1:0, dy=o.dir==="v"?w.length-1:0; return Math.max(...xs,o.x+dx)-Math.min(...xs,o.x)+Math.max(...ys,o.y+dy)-Math.min(...ys,o.y); };
        opts.sort((a,b)=>(b.f-a.f)||(span(a)-span(b))||(r()-.5)); const o=opts[0]; const dx=o.dir==="h"?w.length-1:0, dy=o.dir==="v"?w.length-1:0; if(Math.max(...xs,o.x+dx)-Math.min(...xs,o.x)<12&&Math.max(...ys,o.y+dy)-Math.min(...ys,o.y)<12) put(w,o.x,o.y,o.dir); } }
    if(!best||placed.length>best.placed.length) best={grid,placed}; if(placed.length===ws.length) break; }
  const ks=[...best.grid.keys()].map(k=>k.split(",").map(Number)); const mx=Math.min(...ks.map(k=>k[0])), my=Math.min(...ks.map(k=>k[1]));
  const W=Math.max(...ks.map(k=>k[0]))-mx+1, H=Math.max(...ks.map(k=>k[1]))-my+1;
  const placed=best.placed.map(p=>{ const cells=[]; for(let i=0;i<p.w.length;i++) cells.push((p.x-mx+(p.dir==="h"?i:0))+","+(p.y-my+(p.dir==="v"?i:0))); return {w:p.w,cells}; });
  const cells={}; best.grid.forEach((c,k)=>{ const [x,y]=k.split(",").map(Number); cells[(x-mx)+","+(y-my)]=c.ch; }); return {W,H,cells,placed}; }
let pw={mode:"solo"};
LOADERS.palavras=async()=>{ const p=await progOf(S.me); pw.hard=!!p.pal.hard; if(pw.mode==="solo"&&!pw.cur) startPal(p.pal.lvl||1); else rPal(); };
function startPal(lvl,seed){ const d=levelData(lvl,seed); const r=rng((seed||lvl)*31+7); const cw=crossword(d.words,r); const inGrid=new Set(cw.placed.map(p=>p.w));
  const bonus=new Set(POOLA.filter(w=>w.length>=3&&canMake(w,d.letters)&&!inGrid.has(w))); d.words.forEach(w=>{ if(!inGrid.has(w)) bonus.add(w); });
  pw.cur={lvl,seed,letters:rshuffle(Math.random,d.letters.split("")),cw,found:[],bonus,bfound:[],reveal:[],hints:3,t0:Date.now(),done:false}; countPlay("palavras"); rPal(); }
function rPal(){ const box=$("#palavras-body"); if(!box) return; box.innerHTML="";
  modeBar(box,pw.mode,async m=>{ pw.mode=m; pw.cur=null; if(m==="solo"){ const p=await progOf(S.me); startPal(p.pal.lvl||1); } else rPal(); });
  if(pw.mode==="ela"&&!pw.cur){ duelGet("palavras").then(st=>{ duelBox(box,"palavras",st,r=>`${fmtT(r.time)}`,(a,b)=>b.time-a.time,()=>startPal(999,st.seed),async()=>{ await duelNew("palavras"); rPal(); toast("Desafio criado. Ela recebe um aviso ⚔️"); }); }); return; }
  if(pw.mode==="bot"&&!pw.cur){ const b=el("div","box"); b.append(el("div","label","contra o bot")); b.append(el("p","muted","O bot tem um tempo pra bater. Termina a fase antes dele.")); b.append(btn("Começar","hot block",()=>{ const seed=Math.floor(Math.random()*1e9); startPal(999,seed); pw.cur.bot=40+pw.cur.cw.placed.reduce((n,p)=>n+p.w.length*3,0); rPal(); })); box.append(b); return; }
  const c=pw.cur; if(!c) return;
  const head=el("div","palhead"); head.append(el("b",null,pw.mode==="solo"?`fase ${c.lvl}`:pw.mode==="ela"?"desafio":"contra o bot")); const tm=el("span","pt"); head.append(tm); box.append(head);
  if(c.bot) box.append(el("p","muted",`o bot faz em ${fmtT(c.bot)}`));
  const found=new Set(c.found), rev=new Set(c.reveal); const filled=new Set(); c.cw.placed.forEach(p=>{ if(found.has(p.w)) p.cells.forEach(k=>filled.add(k)); });
  const hd=el("div","chips"); hd.style.margin="0 0 10px"; [[false,"cruzadinha"],[true,"difícil: só as palavras"]].forEach(([v,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(!!pw.hard===v)); b.onclick=async()=>{ pw.hard=v; const p=await progOf(S.me); p.pal.hard=v; saveProg(); rPal(); }; hd.append(b); }); box.append(hd);
  if(pw.hard){ const L=el("div","pslots"); c.cw.placed.slice().sort((a,b)=>a.w.length-b.w.length||a.w.localeCompare(b.w)).forEach(p=>{ const r=el("div","pslot"); [...p.w].forEach((ch,i)=>{ const k=p.cells[i]; const on=found.has(p.w); r.append(el("i",on?"on":(rev.has(k)?"hint":""),on||rev.has(k)?ch:"")); }); L.append(r); }); box.append(L); }
  const cs=Math.max(18,Math.min(36,Math.floor((Math.min(window.innerWidth,520)-40)/c.cw.W))); const g=el("div","cw"); if(pw.hard) g.style.display="none"; g.style.gridTemplateColumns=`repeat(${c.cw.W},${cs}px)`; g.style.gridAutoRows=cs+"px"; g.style.fontSize=Math.round(cs*.55)+"px";
  for(let y=0;y<c.cw.H;y++) for(let x=0;x<c.cw.W;x++){ const k=x+","+y, ch=c.cw.cells[k]; const d=el("div",ch?("cell"+(filled.has(k)?" on":"")+(rev.has(k)&&!filled.has(k)?" hint":"")):"void",ch&&(filled.has(k)||rev.has(k))?ch:""); d.dataset.k=k; g.append(d); }
  box.append(g);
  const cur=el("div","palcur"," "); cur.id="palCur"; box.append(cur);
  const wheel=el("div","wheel"); wheel.id="wheel"; const n=c.letters.length; const R=n<=5?78:n<=6?88:96; const size=R*2+70; wheel.style.width=wheel.style.height=size+"px";
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg"); svg.setAttribute("width",size); svg.setAttribute("height",size); svg.classList.add("wl"); wheel.append(svg);
  const pos=[]; c.letters.forEach((L,i)=>{ const a=-Math.PI/2+i*2*Math.PI/n; const x=size/2+R*Math.cos(a), y=size/2+R*Math.sin(a); pos.push([x,y]); const b=el("div","wlet",L); b.dataset.i=i; b.style.left=(x-27)+"px"; b.style.top=(y-27)+"px"; wheel.append(b); });
  box.append(wheel); wireWheel(wheel,svg,pos);
  const row=el("div","row"); row.style.justifyContent="center"; row.style.gap="8px"; row.style.flexWrap="wrap";
  row.append(btn("🔀","sm",()=>{ c.letters=shuffle(c.letters); rPal(); }),btn(`💡 dica (${c.hints})`,"sm",()=>hintPal()),btn(`🧳 baú ${c.bfound.length}`,"sm",()=>{ const b=$("#palBau"); if(b) b.scrollIntoView({behavior:"smooth"}); })); box.append(row);
  const bau=el("div","box"); bau.id="palBau"; bau.style.marginTop="14px"; bau.append(el("div","label","🧳 baú de palavras")); bau.append(el("p","muted","palavras que existem mas não fazem parte da fase vêm pra cá. cada 4 dá +1 dica."));
  const bc=el("div","chips"); if(!c.bfound.length) bc.append(el("span","muted","nenhuma nessa fase ainda")); c.bfound.forEach(w=>bc.append(el("span","opt",w))); bau.append(bc);
  progOf(S.me).then(p=>{ const all=p.pal.bau||[]; if(all.length){ const t=el("details"); t.style.marginTop="10px"; t.append(el("summary",null,`coleção inteira: ${all.length} palavras`)); const cc=el("div","chips"); all.slice().sort().forEach(w=>cc.append(el("span","opt",w))); t.append(cc); bau.append(t); } }); box.append(bau);
  if(c.done){ const ok=el("div","box"); ok.append(el("p","res",`fase completa em ${fmtT(c.time)} ⭐`)); if(pw.mode==="solo") ok.append(btn(`Fase ${c.lvl+1} ➤`,"hot block",()=>startPal(c.lvl+1))); else ok.append(btn("Voltar","primary block",()=>{ pw.cur=null; rPal(); })); box.append(ok); }
  clearInterval(pw.tick); if(!c.done) pw.tick=setInterval(()=>{ if(!document.body.contains(tm)) return clearInterval(pw.tick); tm.textContent=fmtT((Date.now()-c.t0)/1000); },500); else tm.textContent=fmtT(c.time);
}
function wireWheel(wheel,svg,pos){ let path=[],down=false; const c=pw.cur;
  const draw=(px,py)=>{ svg.innerHTML=""; const pts=path.map(i=>pos[i]); if(px!=null&&path.length) pts.push([px,py]); if(pts.length<2) return; const pl=document.createElementNS("http://www.w3.org/2000/svg","polyline"); pl.setAttribute("points",pts.map(p=>p.join(",")).join(" ")); svg.append(pl); };
  const word=()=>path.map(i=>c.letters[i]).join("");
  const upd=()=>{ $$("#wheel .wlet").forEach(b=>b.classList.toggle("on",path.includes(+b.dataset.i))); $("#palCur").textContent=word()||" "; };
  const hit=(x,y)=>{ const r=wheel.getBoundingClientRect(); const lx=x-r.left, ly=y-r.top; let best=-1; pos.forEach(([px,py],i)=>{ if(Math.hypot(px-lx,py-ly)<30) best=i; }); return [best,lx,ly]; };
  wheel.addEventListener("pointerdown",e=>{ if(c.done) return; const [i]=hit(e.clientX,e.clientY); if(i<0) return; e.preventDefault(); down=true; path=[i]; try{ wheel.setPointerCapture(e.pointerId); }catch(_){} upd(); draw(); });
  wheel.addEventListener("pointermove",e=>{ if(!down) return; const [i,lx,ly]=hit(e.clientX,e.clientY); if(i>=0){ if(path.length>1&&path[path.length-2]===i) path.pop(); else if(!path.includes(i)) path.push(i); upd(); } draw(lx,ly); });
  const end=()=>{ if(!down) return; down=false; const w=word(); path=[]; draw(); upd(); if(w.length>=3) submitPal(w); else $("#palCur").textContent=" "; };
  wheel.addEventListener("pointerup",end); wheel.addEventListener("pointercancel",end); }
function submitPal(w){ const c=pw.cur; const p=c.cw.placed.find(x=>x.w===w);
  if(p){ if(c.found.includes(w)){ toast("já achou essa"); return; } c.found.push(w); if(c.found.length===c.cw.placed.length) finishPal(); else { rPal(); flashCur("ok"); } return; }
  if(c.bonus.has(w)){ if(c.bfound.includes(w)){ toast("bônus já achado"); return; } c.bfound.push(w); progOf(S.me).then(p=>{ p.pal.bau=p.pal.bau||[]; if(!p.pal.bau.includes(w)){ p.pal.bau.push(w); p.pal.bau=p.pal.bau.slice(-600); saveProg(); } }); if(c.bfound.length%4===0){ c.hints++; toast(`⭐ bônus! +1 dica`); } else toast(`⭐ ${w}: palavra bônus`); rPal(); return; }
  const cur=$("#palCur"); cur.textContent=w; cur.classList.add("shake"); setTimeout(()=>{ cur.classList.remove("shake"); cur.textContent=" "; },500); }
function flashCur(){ const cur=$("#palCur"); if(cur){ cur.classList.add("good"); setTimeout(()=>cur.classList.remove("good"),400); } }
function hintPal(){ const c=pw.cur; if(c.done) return; if(c.hints<=0){ toast("Sem dicas. Ache palavras bônus pra ganhar mais ⭐"); return; } const found=new Set(c.found); const rev=new Set(c.reveal); const opts=[]; c.cw.placed.forEach(p=>{ if(!found.has(p.w)) p.cells.forEach(k=>{ if(!rev.has(k)) opts.push(k); }); }); if(!opts.length) return; c.reveal.push(pick(opts)); c.hints--; rPal(); }
const pick=a=>a[Math.floor(Math.random()*a.length)];
async function finishPal(){ const c=pw.cur; c.done=true; c.time=Math.round((Date.now()-c.t0)/1000); burst("⭐");
  if(pw.mode==="solo"){ const p=await progOf(S.me); p.pal.lvl=Math.max(p.pal.lvl||1,c.lvl+1); saveProg(); earn(`fase ${c.lvl} completa`); }
  else if(pw.mode==="ela"){ await duelSave("palavras",{time:c.time}); toast("Tempo enviado ⚔️"); }
  else { if(c.time<=c.bot) earn("ganhou do bot"); else toast(`o bot ganhou por ${c.time-c.bot}s`); }
  rPal(); }

/* =========================================================
   OBJETOS PERDIDOS
   ========================================================= */
const OBJ={casa:["🛋️","🪑","🛏️","🚪","🪟","🪴","🕯️","🧸","🖼️","📚","🧺","🧹","🪞","⏰","💡","🎈","🎁","🧦","👟","🎒","☂️","🔑","📦","🧴","🧼","🧽","🪣","🛁"],
 comida:["🍕","🍔","🍟","🌭","🍩","🍪","🧁","🍰","🍫","🍬","🍭","🍿","🥐","🥨","🧀","🍓","🍒","🍉","🍌","🍇","🍍","🥝","🥑","🍋","🥕","🌽","🍦","🍯"],
 musica:["🎸","🥁","🎹","🎺","🎷","🎻","🪕","🎤","🎧","📻","🎼","🎵","🪘","💿","📀","🔊","🎶","📯"],
 natureza:["🌸","🌻","🌹","🌷","🍄","🌵","🌲","🍁","🍀","🐚","🌙","⭐","☀️","🌈","❄️","🔥","💧","🦋","🐞","🐝","🐌","🐢","🐸","🦔","🐿️","🌊"],
 fofuras:["💖","🎀","👑","💍","💄","💅","👛","👜","🕶️","🧢","👒","🧣","🧤","🦄","🐱","🐶","🐰","🐻","🐼","🐨","🌟","✨","🧁","🍓"]};
const ALLOBJ=[...new Set(Object.values(OBJ).flat())];
let ob={mode:"solo"};
LOADERS.objetos=async()=>{ const p=await progOf(S.me); if(ob.mode==="solo"&&!ob.cur) startObj((p.obj&&p.obj.lvl)||1); else rObj(); };
function startObj(lvl,seed){ const r=rng(seed||lvl*104729+3); const nT=Math.min(8,5+Math.floor(lvl/6)); const nItems=Math.min(120,38+lvl*4);
  const targets=rshuffle(r,ALLOBJ).slice(0,nT); const distract=ALLOBJ.filter(e=>!targets.includes(e));
  const items=[]; targets.forEach(e=>items.push({e,t:true})); for(let i=items.length;i<nItems;i++) items.push({e:rpick(r,distract),t:false});
  const minS=Math.max(16,30-lvl), maxS=Math.max(24,40-Math.floor(lvl/2));
  const list=rshuffle(r,items).map(it=>({...it,x:4+r()*88,y:3+r()*90,s:Math.round(minS+r()*(maxS-minS)),rot:Math.round((r()-.5)*80),z:Math.floor(r()*5)}));
  list.forEach(it=>{ if(it.t){ it.z=Math.floor(r()*3); it.s=Math.max(it.s,minS+2); } });
  ob.cur={lvl,seed,targets,list,found:[],miss:0,hints:2,t0:Date.now(),pen:0,done:false}; countPlay("objetos"); rObj(); }
function rObj(){ const box=$("#objetos-body"); if(!box) return; box.innerHTML="";
  modeBar(box,ob.mode,async m=>{ ob.mode=m; ob.cur=null; if(m==="solo"){ const p=await progOf(S.me); startObj((p.obj&&p.obj.lvl)||1); } else rObj(); });
  if(ob.mode==="ela"&&!ob.cur){ duelGet("objetos").then(st=>duelBox(box,"objetos",st,r=>`${fmtT(r.time)}`,(a,b)=>b.time-a.time,()=>startObj(12,st.seed),async()=>{ await duelNew("objetos"); rObj(); toast("Desafio criado ⚔️"); })); return; }
  if(ob.mode==="bot"&&!ob.cur){ const b=el("div","box"); b.append(el("div","label","contra o bot")); b.append(el("p","muted","Ache tudo antes do tempo do bot. Errar o toque custa 3 segundos.")); b.append(btn("Começar","hot block",()=>{ startObj(10,Math.floor(Math.random()*1e9)); ob.cur.bot=55+ob.cur.targets.length*4; rObj(); })); box.append(b); return; }
  const c=ob.cur; if(!c) return;
  const head=el("div","palhead"); head.append(el("b",null,ob.mode==="solo"?`fase ${c.lvl}`:ob.mode==="ela"?"desafio":"contra o bot")); const tm=el("span","pt"); head.append(tm); box.append(head);
  if(c.bot) box.append(el("p","muted",`o bot faz em ${fmtT(c.bot)}`));
  const tl=el("div","targets"); c.targets.forEach(e=>tl.append(el("span",c.found.includes(e)?"got":"",e))); box.append(tl);
  const area=el("div","hidden-area"); c.list.forEach((it,i)=>{ const s=el("span","hobj",it.e); s.style.cssText=`left:${it.x}%;top:${it.y}%;font-size:${it.s}px;transform:translate(-50%,-50%) rotate(${it.rot}deg);z-index:${it.z}`; if(it.t&&c.found.includes(it.e)) s.classList.add("found");
    s.onclick=e=>{ e.stopPropagation(); if(c.done) return; if(it.t&&!c.found.includes(it.e)){ c.found.push(it.e); s.classList.add("found"); tl.querySelectorAll("span").forEach(x=>{ if(x.textContent===it.e) x.classList.add("got"); }); try{ navigator.vibrate&&navigator.vibrate(30); }catch(_){} if(c.found.length===c.targets.length) finishObj(); } else if(!(it.t&&c.found.includes(it.e))) missObj(area); }; area.append(s); });
  area.onclick=()=>{ if(!c.done) missObj(area); }; box.append(area);
  const row=el("div","row"); row.style.justifyContent="center"; row.style.marginTop="10px"; row.append(btn(`💡 dica (${c.hints})`,"sm",()=>{ if(c.hints<=0||c.done) return; const t=c.targets.find(e=>!c.found.includes(e)); const idx=c.list.findIndex(it=>it.t&&it.e===t); const node=area.children[idx]; if(node){ node.classList.add("hintpulse"); setTimeout(()=>node.classList.remove("hintpulse"),1800); } c.hints--; row.firstChild.textContent=`💡 dica (${c.hints})`; })); box.append(row);
  box.append(el("p","muted",`erros: ${c.miss} (cada um custa 3s)`));
  if(c.done){ const ok=el("div","box"); ok.append(el("p","res",`achou tudo em ${fmtT(c.time)} ⭐`)); if(ob.mode==="solo") ok.append(btn(`Fase ${c.lvl+1} ➤`,"hot block",()=>startObj(c.lvl+1))); else ok.append(btn("Voltar","primary block",()=>{ ob.cur=null; rObj(); })); box.append(ok); }
  clearInterval(ob.tick); if(!c.done) ob.tick=setInterval(()=>{ if(!document.body.contains(tm)) return clearInterval(ob.tick); tm.textContent=fmtT((Date.now()-c.t0)/1000+c.pen); },500); else tm.textContent=fmtT(c.time); }
function missObj(area){ const c=ob.cur; c.miss++; c.pen+=3; area.classList.add("shake"); setTimeout(()=>area.classList.remove("shake"),300); }
async function finishObj(){ const c=ob.cur; c.done=true; c.time=Math.round((Date.now()-c.t0)/1000+c.pen); burst("🔎");
  if(ob.mode==="solo"){ const p=await progOf(S.me); p.obj=p.obj||{}; p.obj.lvl=Math.max(p.obj.lvl||1,c.lvl+1); saveProg(); earn(`fase ${c.lvl} completa`); }
  else if(ob.mode==="ela"){ await duelSave("objetos",{time:c.time}); toast("Tempo enviado ⚔️"); }
  else { if(c.time<=c.bot) earn("ganhou do bot"); else toast(`o bot ganhou por ${c.time-c.bot}s`); }
  rObj(); }

/* =========================================================
   QUIZ
   ========================================================= */
const QCATS=[...new Set(D.QUIZ.map(q=>q.c))];
let qz={mode:"solo",cat:"tudo"};
LOADERS.quiz=()=>{ if(!qz.cur) rQuiz(); else rQuiz(); };
async function startQuiz(seed){ const p=await progOf(S.me); p.quiz=p.quiz||{seen:[],ok:0,tot:0}; const r=seed?rng(seed):Math.random;
  let idx=D.QUIZ.map((q,i)=>i).filter(i=>qz.cat==="tudo"||D.QUIZ[i].c===qz.cat);
  if(!seed){ const fresh=idx.filter(i=>!p.quiz.seen.includes(i)); if(fresh.length>=10) idx=fresh; }
  const qs=rshuffle(r,idx).slice(0,10).map(i=>({i,ord:rshuffle(r,[0,1,2,3])}));
  qz.cur={qs,k:0,ok:0,ans:null,botOk:0,t0:Date.now(),done:false}; countPlay("quiz"); rQuiz(); }
function rQuiz(){ const box=$("#quiz-body"); if(!box) return; box.innerHTML="";
  modeBar(box,qz.mode,m=>{ qz.mode=m; qz.cur=null; rQuiz(); });
  const c=qz.cur;
  if(!c){ const b=el("div","box"); b.append(el("div","label","rodada de 10 perguntas"));
    const ch=el("div","chips"); [["tudo","tudo misturado"]].concat(QCATS.map(x=>[x,x])).forEach(([v,l])=>{ const x=el("button",null,l); x.setAttribute("aria-pressed",String(qz.cat===v)); x.onclick=()=>{ qz.cat=v; rQuiz(); }; ch.append(x); }); b.append(ch);
    progOf(S.me).then(p=>{ const q=p.quiz||{ok:0,tot:0}; if(q.tot) b.append(el("p","muted",`você já respondeu ${q.tot} perguntas e acertou ${Math.round(q.ok/q.tot*100)}%`)); });
    if(qz.mode==="solo") b.append(btn("Começar","hot block",()=>startQuiz()));
    if(qz.mode==="bot") { b.append(el("p","muted","O bot acerta umas 7 de 10. Ganha dele?")); b.append(btn("Começar","hot block",()=>startQuiz())); }
    box.append(b);
    if(qz.mode==="ela") duelGet("quiz").then(st=>duelBox(box,"quiz",st,r=>`${r.ok}/10 em ${fmtT(r.time)}`,(a,b)=>(a.ok-b.ok)||(b.time-a.time),()=>startQuiz(st.seed),async()=>{ await duelNew("quiz"); rQuiz(); toast("Desafio criado ⚔️"); }));
    return; }
  if(c.done){ const b=el("div","box"); b.append(el("p","res",`${c.ok} de 10 ${c.ok>=8?"🧠✨":c.ok>=5?"👏":"📚"}`)); if(qz.mode==="bot") b.append(el("p",null,`o bot fez ${c.botOk} · ${c.ok>c.botOk?"você ganhou 👑":c.ok<c.botOk?"o bot ganhou":"empate"}`)); b.append(btn("Outra rodada","hot block",()=>{ qz.cur=null; if(qz.mode==="ela") rQuiz(); else startQuiz(); })); box.append(b); return; }
  const it=c.qs[c.k], q=D.QUIZ[it.i]; const b=el("div","box quizq");
  b.append(el("div","label",`${c.k+1}/10 · ${q.c}`)); b.append(el("p","qq",q.q));
  it.ord.forEach(oi=>{ const o=btn(q.a[oi],"block qopt",()=>answerQuiz(oi)); if(c.ans!=null){ o.disabled=true; if(oi===0) o.classList.add("right"); else if(oi===c.ans) o.classList.add("wrong"); } b.append(o); });
  if(c.ans!=null){ b.append(el("p","qx",(c.ans===0?"✓ ":"✗ ")+q.x)); if(qz.mode==="bot") b.append(el("p","muted",c.lastBot?"🤖 o bot acertou":"🤖 o bot errou")); const n=btn(c.k<9?"Próxima ➤":"Ver resultado","hot block",()=>{ c.k++; c.ans=null; if(c.k>=10) finishQuiz(); else rQuiz(); }); n.style.marginTop="12px"; b.append(n); }
  box.append(b); }
async function answerQuiz(oi){ const c=qz.cur; if(c.ans!=null) return; c.ans=oi; if(oi===0) c.ok++; if(qz.mode==="bot"){ c.lastBot=Math.random()<.7; if(c.lastBot) c.botOk++; }
  const p=await progOf(S.me); p.quiz.tot++; if(oi===0) p.quiz.ok++; p.quiz.seen=(p.quiz.seen||[]).concat([c.qs[c.k].i]).slice(-80); saveProg(); rQuiz(); }
async function finishQuiz(){ const c=qz.cur; c.done=true; c.time=Math.round((Date.now()-c.t0)/1000);
  if(qz.mode==="ela") await duelSave("quiz",{ok:c.ok,time:c.time});
  if((qz.mode==="solo"&&c.ok>=7)||(qz.mode==="bot"&&c.ok>c.botOk)) earn("mandou bem no quiz"); rQuiz(); }

/* =========================================================
   STOP (ao vivo, uma contra a outra)
   ========================================================= */
const SCATS=["Nome","Animal","Palavra","CEP","Filme/série/anime","Comida","Meu amor é…"];
const SLETTERS="ABCDEFGHIJLMNOPRSTUV";
const STOP_SECS=180;
async function sget(id){ if(S.games[id]===undefined){ const {data}=await sb.from("games").select("*").eq("id",id).maybeSingle(); S.games[id]=data?data.state:null; } return S.games[id]; }
async function sput(id,st){ S.games[id]=st; await sb.from("games").upsert({id,state:st,updated_at:new Date().toISOString()}); }
LOADERS.stop=async()=>{ await sget("stop"); await sget("stop_"+S.me); if(S.partner) await sget("stop_"+S.partner); rStop(); };
let stopSaveT=null;
async function newRound(){ const st=clone((await sget("stop"))||{results:{}}); st.rid=Math.random().toString(36).slice(2,8); st.letter=pick(SLETTERS.split("")); st.at=Date.now(); st.status="jogando"; st.stopBy=null; await sput("stop",st); await sput("stop_"+S.me,{rid:st.rid,ans:{},val:{},ok:false}); countPlay("stop"); rStop(); }
function myRow(st){ const r=S.games["stop_"+S.me]; return r&&r.rid===st.rid?r:{rid:st.rid,ans:{},val:{},ok:false}; }
function herRow(st){ const r=S.games["stop_"+S.partner]; return r&&r.rid===st.rid?r:{rid:st.rid,ans:{},val:{},ok:false}; }
const startsOk=(t,L)=>norm(t).startsWith(L)&&norm(t).length>=2;
function score(mine,hers,valOfMine,L){ let pts=0; const per={}; SCATS.forEach(k=>{ const a=norm(mine.ans[k]), b=norm(hers.ans[k]); const v=valOfMine[k]!==undefined?valOfMine[k]:startsOk(mine.ans[k],L); let p=0; if(a&&v) p=a===b?5:10; per[k]=p; pts+=p; }); return {pts,per}; }
async function doStop(){ const st=clone(await sget("stop")); if(st.status!=="jogando") return; const r=myRow(st); await sput("stop_"+S.me,r); st.status="parou"; st.stopBy=S.me; await sput("stop",st); burst("✋"); }
function rStop(){ const box=$("#stop-body"); if(!box) return; const st=S.games.stop; box.innerHTML="";
  if(!S.partner){ box.append(el("p","empty","O stop é contra ela, ao vivo. Quando ela criar a conta, libera ♥")); return; }
  const tot={}; Object.values((st&&st.results)||{}).forEach(r=>Object.entries(r).forEach(([u,p])=>tot[u]=(tot[u]||0)+p));
  const sc=el("div","statrow"); [S.me,S.partner].forEach(u=>{ const k=el("div","stat"); k.append(el("b",null,String(tot[u]||0))); k.append(el("span",null,u===S.me?"você":nameOf(u))); sc.append(k); }); box.append(sc);
  if(st&&st.status==="fim"&&st.rid&&rStop.aw!==st.rid){ rStop.aw=st.rid; progOf(S.me).then(p=>{ if(p.stopAw===st.rid) return; p.stopAw=st.rid; saveProg(); const r=(st.results||{})[st.rid]||{}; if((r[S.me]||0)>(r[S.partner]||0)) earn("ganhou o stop"); }); }
  if(!st||!st.status||st.status==="fim"){ const b=el("div","box"); b.append(el("p","muted",`Sorteia uma letra e as duas preenchem: ${SCATS.join(", ")}. Quem completar tudo pode gritar STOP. Resposta única vale 10, igual vale 5.`));
    if(st&&st.status==="fim"&&st.last) b.append(el("p",null,`última rodada (${st.letter}): ${st.last}`)); b.append(btn("🎲 Nova rodada","hot block",newRound)); box.append(b); return; }
  const L=st.letter; const me=myRow(st), her=herRow(st);
  const top=el("div","stoptop"); top.append(el("div","sletter",L)); const tm=el("div","pt"); top.append(tm); box.append(top);
  if(st.status==="jogando"){ const f=el("div","box"); SCATS.forEach(k=>{ const lab=el("label",null,k); const i=el("input"); i.value=me.ans[k]||""; i.maxLength=40; i.placeholder=`com ${L}…`; i.autocomplete="off";
      i.oninput=()=>{ me.ans[k]=i.value; S.games["stop_"+S.me]=me; i.classList.toggle("bad",!!i.value.trim()&&!startsOk(i.value,L)); clearTimeout(stopSaveT); stopSaveT=setTimeout(()=>sput("stop_"+S.me,me),600); stopBtn.disabled=!SCATS.every(c=>startsOk(me.ans[c],L)); };
      f.append(lab,i); });
    const stopBtn=btn("✋ STOP!","hot block",doStop); stopBtn.style.marginTop="14px"; stopBtn.disabled=!SCATS.every(c=>startsOk(me.ans[c],L)); f.append(stopBtn); f.append(el("p","muted","o STOP libera quando você preencher tudo com a letra certa")); box.append(f);
    clearInterval(rStop.t); rStop.t=setInterval(()=>{ if(!document.body.contains(tm)) return clearInterval(rStop.t); const left=Math.max(0,STOP_SECS-(Date.now()-st.at)/1000); tm.textContent=fmtT(left); if(left<=0){ clearInterval(rStop.t); doStop(); } },500); return; }
  clearInterval(rStop.t);
  if(st.status==="parou"){ box.append(el("p","res",st.stopBy===S.me?"você gritou STOP ✋":`${nameOf(st.stopBy)} gritou STOP ✋`));
    const b=el("div","box"); b.append(el("div","label",`confere as respostas de ${nameOf(S.partner)}`)); b.append(el("p","muted","marca ✗ se não valer. As suas, ela confere."));
    const tbl=el("div","stbl"); SCATS.forEach(k=>{ const r=el("div","strow"); r.append(el("div","sk",k)); const hv=her.ans[k]||"—"; const def=startsOk(her.ans[k],L); const cur=me.val[k]!==undefined?me.val[k]:def;
      r.append(el("div","sv mine",me.ans[k]||"—")); const hb=el("button","sv hers"+(cur?"":" no"),hv+(her.ans[k]?(cur?" ✓":" ✗"):"")); hb.disabled=me.ok||!her.ans[k]; hb.onclick=()=>{ me.val[k]=!cur; S.games["stop_"+S.me]=me; sput("stop_"+S.me,me); rStop(); }; r.append(hb); tbl.append(r); });
    b.append(tbl);
    if(!me.ok){ const ok=btn("Confirmar ✓","primary block",async()=>{ SCATS.forEach(k=>{ if(me.val[k]===undefined) me.val[k]=startsOk(her.ans[k],L); }); me.ok=true; await sput("stop_"+S.me,me); maybeFinish(); rStop(); }); ok.style.marginTop="12px"; b.append(ok); }
    else b.append(el("p","muted",her.ok?"calculando…":`esperando ${nameOf(S.partner)} conferir…`));
    box.append(b); maybeFinish(); }
}
async function maybeFinish(){ const st=S.games.stop; if(!st||st.status!=="parou") return; const me=myRow(st), her=herRow(st); if(!me.ok||!her.ok) return;
  const a=score(me,her,her.val||{},st.letter), b=score(her,me,me.val||{},st.letter); const n=clone(st); n.results=n.results||{}; n.results[st.rid]={[S.me]:a.pts,[S.partner]:b.pts};
  const keys=Object.keys(n.results); if(keys.length>60) keys.slice(0,keys.length-60).forEach(k=>delete n.results[k]);
  n.status="fim"; n.last=`${nameOf(S.me)} ${a.pts} × ${b.pts} ${nameOf(S.partner)}`; await sput("stop",n); rStop(); }

/* =========================================================
   COLORIR (novo): desenhos, foto vira pixel, progresso, galeria
   ========================================================= */
let cl={name:null,col:1,zoom:0};
function picOf(name,p){ if(D.PICS[name]) return D.PICS[name]; const c=(p.custom||[]).find(x=>x.name===name); return c; }
LOADERS.colorir=async()=>{ await progOf(S.me); if(cl.name) rPaint(); else rGallery(); };
function thumb(pic,size){ const w=Math.max(...pic.m.map(r=>r.length)), h=pic.m.length; const s=Math.max(2,Math.floor(size/Math.max(w,h))); const c=document.createElement("canvas"); c.width=w*s; c.height=h*s; const x=c.getContext("2d"); pic.m.forEach((r,yy)=>r.split("").forEach((ch,xx)=>{ if(ch==="."||ch===" ") return; x.fillStyle=pic.pal[+ch-1]; x.fillRect(xx*s,yy*s,s,s); })); return c; }
function rGallery(){ const box=$("#colorir-body"); box.innerHTML=""; const p=S.games[pid(S.me)];
    const names=Object.keys(D.PICS); const g=el("div","gal");
  names.forEach(n=>{ const pic=picOf(n,p); if(!pic) return; const t=el("button","gitem"); const cv=thumb(pic,90); t.append(cv); const pr=progressOf(n,pic); t.append(el("span",null,n)); if(pr>0) t.append(el("small",null,pr>=1?"✓ pintado":`${Math.round(pr*100)}%`)); t.onclick=()=>{ cl.name=n; cl.col=1; countPlay("colorir"); rPaint(); }; g.append(t); }); box.append(g); }
function paintOf(n,pic){ const p=S.games[pid(S.me)]; const s=(p.col||{})[n]; const w=Math.max(...pic.m.map(r=>r.length)); const rows=pic.m.map(r=>r.padEnd(w,".")); return rows.map((r,y)=>r.split("").map((_,x)=>s?+(s[y*w+x]||0):0)); }
function progressOf(n,pic){ const pt=paintOf(n,pic); let tot=0,ok=0; pic.m.forEach((r,y)=>r.split("").forEach((c,x)=>{ if(c==="."||c===" ") return; tot++; if(pt[y][x]===+c) ok++; })); return tot?ok/tot:0; }
function savePaint(n,pt){ const p=S.games[pid(S.me)]; p.col=p.col||{}; p.col[n]=pt.map(r=>r.join("")).join(""); saveProg(); }
function rPaint(){ const box=$("#colorir-body"); box.innerHTML=""; const p=S.games[pid(S.me)]; const n=cl.name, pic=picOf(n,p); if(!pic){ cl.name=null; return rGallery(); }
  const w=Math.max(...pic.m.map(r=>r.length)), h=pic.m.length; const rows=pic.m.map(r=>r.padEnd(w,".")); const pt=paintOf(n,pic);
  const top=el("div","row"); top.style.justifyContent="space-between"; top.append(btn("‹ desenhos","sm",()=>{ cl.name=null; rGallery(); })); const zr=el("div","row"); zr.append(btn("−","sm",()=>{ cl.zoom=Math.max(-2,cl.zoom-1); rPaint(); }),btn("+","sm",()=>{ cl.zoom=Math.min(4,cl.zoom+1); rPaint(); })); top.append(zr); box.append(top);
  box.append(el("h3","ptitle",n));
  const base=Math.floor((Math.min(window.innerWidth,520)-36)/w); const cs=Math.max(12,Math.min(40,base+cl.zoom*6));
  const wrap=el("div","pbnwrap"); const g=el("div","pbn2"); g.style.gridTemplateColumns=`repeat(${w},${cs}px)`; g.style.gridAutoRows=cs+"px"; g.style.fontSize=Math.max(8,Math.round(cs*.42))+"px";
  rows.forEach((r,y)=>r.split("").forEach((c,x)=>{ const need=c==="."?0:+c; const b=el("div","pc"); if(!need) b.classList.add("bg"); else if(pt[y][x]===need){ b.style.background=pic.pal[need-1]; b.classList.add("ok"); } else { if(pt[y][x]) b.style.background=pic.pal[pt[y][x]-1]+"77"; b.textContent=cs>=14?String(need):""; if(need===cl.col) b.classList.add("cur"); }
    b.dataset.x=x; b.dataset.y=y; g.append(b); }));
  let painting=false; const paintAt=(e)=>{ const t=document.elementFromPoint(e.clientX,e.clientY); if(!t||!t.classList.contains("pc")||t.classList.contains("bg")) return; const x=+t.dataset.x,y=+t.dataset.y; const need=+rows[y][x]; if(pt[y][x]===cl.col) return; pt[y][x]=cl.col; if(cl.col===need){ t.style.background=pic.pal[need-1]; t.classList.add("ok"); t.classList.remove("cur"); t.textContent=""; } else { t.style.background=pic.pal[cl.col-1]+"77"; } };
  g.addEventListener("pointerdown",e=>{ painting=true; paintAt(e); }); g.addEventListener("pointermove",e=>{ if(painting&&e.pointerType!=="touch") paintAt(e); }); 
  const stopP=()=>{ if(!painting) return; painting=false; savePaint(n,pt); if(progressOf(n,pic)>=1&&!cl.doneShown){ cl.doneShown=true; earn("desenho pintado"); } };
  g.addEventListener("pointerup",stopP); g.addEventListener("pointerleave",stopP);
  wrap.append(g); box.append(wrap);
  const pal=el("div","palette"); pic.pal.forEach((c,i)=>{ const b=el("button",cl.col===i+1?"on":"",String(i+1)); b.style.background=c; const lum=(()=>{ const v=parseInt(c.slice(1),16); return ((v>>16)*.3+((v>>8)&255)*.59+(v&255)*.11); })(); b.style.color=lum<110?"#fff":"#000"; b.onclick=()=>{ cl.col=i+1; rPaint(); }; pal.append(b); }); box.append(pal);
  const pr=progressOf(n,pic); box.append(el("p","muted",`${Math.round(pr*100)}% pintado · o progresso fica salvo`));
  const act=el("div","row"); act.style.justifyContent="center"; act.style.flexWrap="wrap"; act.append(btn("💾 salvar na galeria","primary",()=>exportPic(n,pic,pt)),btn("recomeçar","sm",()=>{ if(!confirm("Apagar a pintura desse desenho?")) return; const p=S.games[pid(S.me)]; delete p.col[n]; saveProg(); cl.doneShown=false; rPaint(); }));
  if(!D.PICS[n]) act.append(btn("apagar desenho","sm",()=>{ if(!confirm("Apagar esse desenho da foto?")) return; const p=S.games[pid(S.me)]; p.custom=p.custom.filter(c=>c.name!==n); delete (p.col||{})[n]; saveProg(); cl.name=null; rGallery(); }));
  box.append(act); }
async function exportPic(n,pic,pt){ const w=Math.max(...pic.m.map(r=>r.length)), h=pic.m.length, s=24, pad=24; const c=document.createElement("canvas"); c.width=w*s+pad*2; c.height=h*s+pad*2+28; const x=c.getContext("2d"); x.fillStyle="#120a10"; x.fillRect(0,0,c.width,c.height);
  pic.m.forEach((r,yy)=>r.split("").forEach((ch,xx)=>{ if(ch==="."||ch===" ") return; const v=pt[yy][xx]; x.fillStyle=v?pic.pal[v-1]:"#f6e8ef"; x.fillRect(pad+xx*s,pad+yy*s,s,s); }));
  x.fillStyle="#ff9ec7"; x.font="16px monospace"; x.fillText("BELE ♥ "+n,pad,c.height-14);
  c.toBlob(async blob=>{ const file=new File([blob],`bele-${norm(n).toLowerCase()||"desenho"}.png`,{type:"image/png"});
    try{ if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file],title:"BELE"}); return; } }catch(e){ if(e&&e.name==="AbortError") return; }
    const url=URL.createObjectURL(blob); openLight(url,"segura o dedo na imagem e toca em salvar"); },"image/png"); }
function photoToPic(file){ const img=new Image(); const url=URL.createObjectURL(file); img.onload=()=>{ const W=cl.pw||28; const H=Math.min(Math.round(W*1.4),Math.max(8,Math.round(W*img.height/img.width))); const c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d"); x.drawImage(img,0,0,W,H); const data=x.getImageData(0,0,W,H).data; URL.revokeObjectURL(url);
    const px=[]; for(let i=0;i<data.length;i+=4) px.push([data[i],data[i+1],data[i+2]]); const K=W<=20?6:8;
    let cent=[]; for(let k=0;k<K;k++) cent.push(px[Math.floor((k+.5)*px.length/K)].slice());
    let asg=new Array(px.length).fill(0); for(let it=0;it<10;it++){ px.forEach((p,i)=>{ let b=0,bd=1e9; cent.forEach((c,k)=>{ const d=(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2; if(d<bd){ bd=d; b=k; } }); asg[i]=b; }); cent=cent.map((c,k)=>{ const m=px.filter((_,i)=>asg[i]===k); if(!m.length) return c; return [0,1,2].map(j=>Math.round(m.reduce((s,p)=>s+p[j],0)/m.length)); }); }
    const used=[...new Set(asg)].sort((a,b)=>a-b); const remap={}; used.forEach((k,i)=>remap[k]=i+1);
    const pal=used.map(k=>"#"+cent[k].map(v=>v.toString(16).padStart(2,"0")).join(""));
    const m=[]; for(let y=0;y<H;y++){ let r=""; for(let xx=0;xx<W;xx++) r+=remap[asg[y*W+xx]]; m.push(r); }
    const p=S.games[pid(S.me)]; p.custom=p.custom||[]; const name=`foto ${new Date().toLocaleDateString("pt-BR")} ${(p.custom.length+1)}`; p.custom.unshift({name,pal,m}); p.custom=p.custom.slice(0,8); saveProg(); cl.name=name; cl.col=1; cl.doneShown=false; countPlay("colorir"); toast("Pronto! Agora é só pintar 🎨"); rPaint(); };
  img.onerror=()=>toast("Não consegui abrir essa foto"); img.src=url; }

window.BeleJogos2={countPlay,progOf,saveProg};
})();
