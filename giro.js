/* ======== BELE · roleta "tô merecendo?" ======== */
(function(){
const {S,sb,$,el,toast}=window.B;
const GID="sn_giro";
const KINDS=new Set(["falas","roleta","pdia","mp","top3","quem","isso","adivinha","arquivo","recado","carta","missao","cik","diario","merece"]);
const day=()=>{ try{ return ymd(new Date()); }catch(e){ const d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); } };
const me=u=>({giros:(()=>{ try{ return window.B.roleOf(u||S.me)==="leticia"?2:0; }catch(e){ return 0; } })(),n:0,first:false,act:0,actDay:"",actGiros:0,upDay:"",revDay:"",rev:[]});
async function rd(){ const {data}=await sb.from("games").select("*").eq("id",GID).maybeSingle(); const s=(data&&data.state)||{}; s.u=s.u||{}; S.games[GID]=s; return s; }
async function wr(s){ S.games[GID]=s; const {error}=await sb.from("games").upsert({id:GID,state:s,updated_at:new Date().toISOString()}); if(error) toast("não salvou 😕"); return !error; }
const mine=s=>{ const m=s.u[S.me]=Object.assign(me(S.me),s.u[S.me]||{}); return m; };
const isBea=()=>{ try{ return window.B.roleOf(S.me)==="bea"; }catch(e){ return false; } };
const hasCheck=()=>{ try{ const set=S.checks&&S.checks[day()]; return !!(set&&set.has(S.me)); }catch(e){ return false; } };

const css=document.createElement("style"); css.textContent=`
.gr{margin:14px 0 18px;padding:26px 18px 20px;border:1px solid #ff1f3d55;border-radius:3px;background:radial-gradient(ellipse at 50% 0%,#1c0409 0%,#050001 70%);color:#fff;text-align:center}
.gr h3{font:italic 400 22px Georgia,serif;letter-spacing:1px;color:#fff;margin:0 0 4px}
.gr .sub{font:600 9px system-ui;letter-spacing:5px;text-transform:uppercase;color:#ff5d73;margin-bottom:18px}
.gr .wh{position:relative;width:210px;height:210px;margin:0 auto 6px}
.gr .wh svg{width:100%;height:100%;display:block;transition:transform 3.4s cubic-bezier(.12,.7,.08,1)}
.gr .ptr{position:absolute;left:50%;top:-8px;width:0;height:0;margin-left:-7px;border-left:7px solid transparent;border-right:7px solid transparent;border-top:15px solid #fff;filter:drop-shadow(0 0 6px #ff1f3d)}
.gr .res{height:34px;font:italic 400 24px Georgia,serif;letter-spacing:3px;margin:10px 0 2px;color:#ff7fb8;text-shadow:0 0 16px #ff5fa2}
.gr .res.nao{color:#ff3b4f;text-shadow:0 0 12px #ff1f3d88}
.gr .n{font:600 10px system-ui;letter-spacing:4px;text-transform:uppercase;color:#c9a0a8;margin-bottom:16px}.gr .n b{color:#fff}
.gr .rule{font:12px/1.6 system-ui;color:#9d7e86;margin-top:18px;padding-top:14px;border-top:1px solid #ff1f3d33;text-align:left}
.gr .rule b{color:#ffb3bd;font-weight:600}
.gr img{display:block;margin:16px auto 0;max-width:100%;max-height:50vh;border:1px solid #ff1f3d88;border-radius:2px}
.gr button.go{background:transparent;border:1px solid #ff1f3d;color:#fff;padding:12px 34px;border-radius:2px;font:600 11px system-ui;letter-spacing:6px;text-transform:uppercase;cursor:pointer;box-shadow:0 0 18px #ff1f3d33}
.gr button.go:disabled{opacity:.4;box-shadow:none;letter-spacing:3px}
`; document.head.append(css);

async function hasBank(){ try{ const {data}=await sb.from("games").select("*").eq("id","sn_merece").maybeSingle(); const it=(data&&data.state&&data.state.items)||[]; return it.some(x=>x.by!==S.me); }catch(e){ return false; } }
let spinning=false;
function mount(box){
  const w=el("div","gr"); box.append(w); paint(w); return w;
}
function wheelSvg(){ const R=96,C=100; const pt=(a)=>{ const r=(a-90)*Math.PI/180; return [C+R*Math.cos(r),C+R*Math.sin(r)]; };
  const sl=(a0,a1,f)=>{ const [x0,y0]=pt(a0),[x1,y1]=pt(a1); return `<path d="M${C} ${C} L${x0} ${y0} A${R} ${R} 0 ${a1-a0>180?1:0} 1 ${x1} ${y1} Z" fill="${f}" stroke="#050001" stroke-width="1"/>`; };
  let t=""; for(let a=0;a<360;a+=10){ const [x0,y0]=pt(a); const r=(a-90)*Math.PI/180; const x1=C+(R-5)*Math.cos(r),y1=C+(R-5)*Math.sin(r); t+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#ff1f3d99" stroke-width=".6"/>`; }
  const tx=(a,s)=>{ const r=(a-90)*Math.PI/180; const x=C+60*Math.cos(r),y=C+60*Math.sin(r); return `<text x="${x}" y="${y}" fill="#fff" font-family="Georgia,serif" font-style="italic" font-size="14" letter-spacing="2" text-anchor="middle" dominant-baseline="middle" transform="rotate(${a} ${x} ${y})">${s}</text>`; };
  return `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="99" fill="none" stroke="#ff1f3d" stroke-width="1"/>${sl(0,108,"#ff5fa2")}${sl(108,360,"#9c0f26")}${t}${tx(54,"SIM")}${tx(234,"NÃO")}<circle id="grHub" cx="100" cy="100" r="22" fill="#050001" stroke="#ff1f3d" stroke-width="1"/><text id="grHubT" x="100" y="101" fill="#ff9ecb" font-family="Georgia,serif" font-style="italic" font-size="13" text-anchor="middle" dominant-baseline="middle">+1</text></svg>`; }
let rot=0;
async function paint(w){
  const s=await rd(); const m=mine(s); const ok=hasCheck(); const tot=m.giros;
  if((isBea()&&tot<=0)||(!isBea()&&!(await hasBank()))){ w.remove(); return; }
  w.innerHTML=`<h3>tô merecendo?</h3><div class="sub">roleta · só nós duas</div><div class="wh"><div class="ptr"></div>${wheelSvg()}</div><div class="res" id="grRes"></div><div class="n">giros · <b>${tot}</b></div>`;
  const wh=w.querySelector(".wh svg"); wh.style.transition="none"; wh.style.transform=`rotate(${rot%360}deg)`;
  const b=el("button","go",!ok?"🔒 check-in primeiro":tot<=0?"sem giros":"girar"); b.disabled=!ok||spinning||tot<=0;
  b.onclick=()=>spin(w); w.append(b);
  const r=el("div","rule"); r.innerHTML=`<b>como funciona.</b> 70% das vezes cai <b>NÃO</b>, e os giros acumulam. só gira depois do check-in do dia. giro novo: fazendo atividades do site, principalmente as de nós duas (perguntas, figurinhas, jogos), e quando ela sobe uma foto. se cair <b>SIM</b>, aparece 1 foto do banco por dia. e todo giro tem 5% de chance de o <b>+1</b> do meio acender: giro grátis.`;
  w.append(r);
}
async function spin(w){
  if(spinning||!hasCheck()) return; spinning=true;
  let s=await rd(); let m=mine(s);
  if(m.giros<=0){ spinning=false; paint(w); return; }
  m.giros--; m.n=(m.n||0)+1;
  const sim=(!isBea()&&m.n<=2)?true:Math.random()<0.3;
  await wr(s);
  const phi=sim?(12+Math.random()*84):(122+Math.random()*226); // ângulo sob o ponteiro
  const svg=w.querySelector(".wh svg"); const b=w.querySelector("button.go"); b.disabled=true;
  const target=Math.ceil(rot/360)*360+360*5+(360-phi); rot=target;
  svg.style.transition="transform 3.4s cubic-bezier(.12,.7,.08,1)"; svg.style.transform=`rotate(${target}deg)`;
  await new Promise(r=>setTimeout(r,3500));
  const res=$("#grRes"); res.className="res"+(sim?"":" nao"); res.textContent=sim?"SIM ♥":"não, dessa vez";
  spinning=false; { const nb=w.querySelector(".n b"); if(nb) nb.textContent=m.giros; b.disabled=m.giros<=0; b.textContent=m.giros<=0?"sem giros":"girar"; }
  if(Math.random()<0.05){ try{ const s2=await rd(); const m2=mine(s2); m2.giros++; await wr(s2); const hb=$("#grHub"); if(hb){ hb.setAttribute("fill","#ff5fa2"); hb.setAttribute("stroke","#fff"); } const ht=$("#grHubT"); if(ht) ht.setAttribute("fill","#fff"); const nb=w.querySelector(".n b"); if(nb) nb.textContent=m2.giros; b.disabled=false; b.textContent="girar"; toast("giro grátis! 🎰 +1"); m.giros=m2.giros; }catch(_){} }
  if(!sim){ toast("não caiu 😈"); setTimeout(()=>paint(w),1800); return; }
  try{ navigator.vibrate&&navigator.vibrate([60,40,60]); }catch(e){}
  try{ await sb.from("messages").insert({room:"hot",body:"🎰 caiu SIM no tô merecendo? 🔥"}); }catch(e){}
  window.dispatchEvent(new CustomEvent("bele-grant",{detail:10}));
  s=await rd(); m=mine(s); let foto=null;
  if(m.revDay!==day()){
    const g=S.games["sn_merece"]||await (async()=>{ const {data}=await sb.from("games").select("*").eq("id","sn_merece").maybeSingle(); return data&&data.state; })();
    const bank=((g&&g.items)||[]).filter(x=>x.by!==S.me); const fresh=bank.filter(x=>!m.rev.includes(x.id));
    const pool=fresh.length?fresh:bank; if(pool.length){ foto=pool[Math.floor(Math.random()*pool.length)]; m.rev=(fresh.length?m.rev:[]).concat([foto.id]); m.revDay=day(); await wr(s); }
  }
  if(foto){ await window.signed([foto.path]); const im=new Image(); im.src=S.urls[foto.path]||""; w.append(im); toast("hoje é essa foto 🔥"); }
  else toast(m.revDay===day()?"hoje já saiu sua foto, volta amanhã 😏":"o banco ainda tá vazio, mas o SIM valeu 😏");
}
async function addGiro(uidv,n){ const s=await rd(); const m=Object.assign(me(uidv),s.u[uidv]||{}); m.giros+=n; s.u[uidv]=m; await wr(s); }
/* sobe foto: 1x por dia dá giro pra outra */
async function up(){ if(!S.partner) return; const s=await rd(); const m=mine(s); if(m.upDay===day()) return; m.upDay=day(); const p=Object.assign(me(S.partner),s.u[S.partner]||{}); p.giros+=1; s.u[S.partner]=p; await wr(s); }
/* atividades do site: 3 atividades = 1 giro (máx 2 giros por dia por atividade) */
window.addEventListener("bele-earn",async e=>{ if(!S.me||isBea()||!KINDS.has(e.detail)) return; try{ const s=await rd(); const m=mine(s); if(m.actDay!==day()){ m.actDay=day(); m.act=0; m.actGiros=0; } m.act++; if(m.act%3===0&&m.actGiros<2){ m.giros++; m.actGiros++; toast("+1 giro 🎰"); } await wr(s); }catch(_){} });
/* botão da roleta ao lado do check-in (home) */
function homeBtn(){ const cal=document.getElementById("calOpen"); if(!cal||document.getElementById("giroBtn")) return;
  const wrap=document.createElement("div"); wrap.style.cssText="display:flex;gap:8px;align-items:center"; cal.parentNode.insertBefore(wrap,cal);
  const b=document.createElement("button"); b.id="giroBtn"; b.type="button"; b.className=cal.className; b.title="tô merecendo?"; b.style.cssText="position:relative;font-size:22px;line-height:1;background:#0a0508;color:#fff;border-color:#ff1f3d;box-shadow:0 0 12px #ff1f3d88;cursor:pointer";
  b.innerHTML='<span style="font-size:18px;line-height:1">🎰</span><small style="display:block;font-size:9px;letter-spacing:.5px">giro</small><span id="giroN" style="position:absolute;top:-8px;right:-8px;min-width:18px;height:18px;border-radius:9px;background:#ff1f3d;color:#fff;font:700 11px system-ui;display:none;align-items:center;justify-content:center;padding:0 4px"></span>';
  b.onclick=()=>{ window.B.go("merece"); };
  wrap.append(b,cal); badge(); }
async function badge(){ const n=document.getElementById("giroN"); if(!n||!S.me) return; try{ const s=await rd(); const m=mine(s); const t=m.giros; const bk=isBea()?true:await hasBank(); const gb=document.getElementById("giroBtn"); if(gb) gb.style.display=((isBea()&&t<=0)||!bk)?"none":""; n.textContent=t; n.style.display=t>0&&hasCheck()&&bk?"flex":"none"; document.getElementById("giroBtn").style.opacity=hasCheck()?"1":".6"; }catch(_){} }
const bt=setInterval(()=>{ if(S.me&&!document.getElementById("app").classList.contains("hidden")){ homeBtn(); badge(); } },1500);
setTimeout(()=>clearInterval(bt),60000);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) badge(); });
window.addEventListener("bele-checkin",()=>setTimeout(badge,1200)); window.addEventListener("bele-earn",()=>setTimeout(badge,1500));
const NUD=["pensa em mim, deixa uma fotinha 🩷","você sabe que te quero, fotinha hoje?","pra você tem todo dia, deixa eu te ver, tô com saudade","me manda uma fotinha pra eu aguentar até te ver?","hoje tá faltando uma foto sua pra mim 😏"];
let nudT=0;
function nudge(){ try{ if(window.B.roleOf(S.me)!=="leticia") return; if(Date.now()-nudT<40000) return; nudT=Date.now(); setTimeout(()=>{ document.querySelectorAll(".gNudge").forEach(x=>x.remove()); const d=document.createElement("div"); d.className="gNudge"; d.textContent="💭 "+NUD[Math.floor(Math.random()*NUD.length)];
  d.onclick=()=>{ d.remove(); document.querySelectorAll(".ctOv,.ctZ").forEach(x=>x.remove()); window.B.go("merece"); }; document.body.append(d); setTimeout(()=>d.remove(),9000); },1500); }catch(e){} }
const nc=document.createElement("style"); nc.textContent=".gNudge{position:fixed;left:50%;bottom:104px;transform:translateX(-50%);z-index:400;max-width:84vw;background:#fff;color:#7a2e55;border:3px solid #ff5fa2;border-radius:22px;padding:9px 16px;font:12px/1.4 var(--px,monospace);box-shadow:0 6px 18px #ff5fa288;text-align:center;cursor:pointer;animation:gnIn .4s ease}@keyframes gnIn{from{opacity:0;transform:translate(-50%,12px)}}"; document.head.append(nc);
window.BeleGiro={mount,up,addGiro,nudge};
})();
