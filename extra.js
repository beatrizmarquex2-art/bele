/* ======== BELE · atualização 1 ======== */
(function(){
const {S,sb,D,$,$$,el,toast,shuffle,nameOf,LOADERS,loaded,openSheet,closeSheets}=window.B;
const Q=D.QUARTO;
const X={todos:[],checkins:[],rewards:[],stash:[],ready:false};
const OWNER=()=>S.members.find(m=>window.B.roleOf(m)==="bea")||S.members[0]||null;      // bea: define as recompensas
const CIU=()=>S.members.find(m=>window.B.roleOf(m)==="leticia")||S.members[1]||null;     // letícia: recebe
const isOwner=()=>S.me&&S.me===OWNER();
const needsCI=()=>S.me&&S.me===CIU();
const today=()=>ymd(new Date());
const norm=t=>(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const clone=o=>JSON.parse(JSON.stringify(o));
const uidX=()=>Math.random().toString(36).slice(2,10);
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
function chips(box,opts,cur,fn){ box.innerHTML=""; opts.forEach(([v,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(v===cur)); b.onclick=()=>{ [...box.children].forEach(x=>x.setAttribute("aria-pressed",String(x===b))); fn(v); }; box.append(b); }); }
function segWire(sel,fn){ $$(sel+" button").forEach(b=>b.onclick=()=>{ $$(sel+" button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); fn(b.dataset.v); }); }

/* ---------- ganchos no núcleo ---------- */
Object.assign(PARENT,{quarto:"segredo",cantinho:"segredo"});
const _sub=subscribe; let extraBooted=false; subscribe=function(){ _sub(); bootExtra(); };
const bootWait=setInterval(()=>{ if(S.me&&S.members.length&&!$("#app").classList.contains("hidden")){ clearInterval(bootWait); bootExtra(); } },300);
if(window.BeleGames){ const r=window.BeleGames.render, o=window.BeleGames.onRemote;
  window.BeleGames.render=v=>{ r&&r(v); if(v==="quarto") renderQuarto(); if(v==="cantinho") renderCant(); if(v==="segredo"||v==="toque"){ segTiles(); renderToque(); } };
  window.BeleGames.onRemote=id=>{ o&&o(id); if(id.startsWith("q_")&&S.view==="quarto") renderQuarto(); if(id==="config") renderCI(); if(id.startsWith("q_toque_")) tqRemote(id); }; }
const _go=go; go=function(v){ _go(v); if(v==="segredo"||v==="toque") segTiles(); }; LOADERS.toque=()=>{ if(X.ready) renderToque(); }; window.B.go=go;
function segTiles(){ if(X.ready) renderToque(); }
$("#unlock").addEventListener("click",segTiles);

async function bootExtra(){
  if(extraBooted) return; extraBooted=true; clearInterval(bootWait);
  segTiles();
  const [t,c,cfg]=await Promise.all([
    sb.from("todos").select("*").order("created_at",{ascending:true}),
    sb.from("checkins").select("*").order("day",{ascending:false}).limit(400),
    sb.from("games").select("*").eq("id","config").maybeSingle()]);
  X.todos=t.data||[]; X.checkins=c.data||[]; S.games.config=(cfg.data&&cfg.data.state)||{};
  X.ready=true; await tqLoad(S.me); if(S.partner) await tqLoad(S.partner); renderTodos(); renderCI();
  const xb=[]; const on=(table,fn)=>xb.push({table,fn});
  on("todos",p=>{ if(p.eventType==="DELETE") X.todos=X.todos.filter(x=>x.id!==p.old.id); else { const i=X.todos.findIndex(x=>x.id===p.new.id); if(i>=0) X.todos[i]=p.new; else { X.todos.push(p.new); if(p.new.user_id!==S.me) toast(`${nameOf(p.new.user_id)} anotou: ${p.new.body.slice(0,40)}`); } } renderTodos(); });
  on("checkins",p=>{ if(p.new&&p.new.user_id){ const i=X.checkins.findIndex(x=>x.user_id===p.new.user_id&&x.day===p.new.day); if(i>=0) X.checkins[i]=p.new; else { X.checkins.unshift(p.new); if(p.new.user_id!==S.me) toast(`${nameOf(p.new.user_id)} fez o check-in de hoje 💗`); } renderCI(); } });
  on("rewards",()=>{ if(isOwner()&&$("#shRewards").classList.contains("on")) loadRewards(); });
  BeleChan.group(sb,"bele-extra",xb);
  document.addEventListener("visibilitychange",async()=>{ if(!document.hidden&&S.me){ const {data}=await sb.from("checkins").select("*").order("day",{ascending:false}).limit(400); X.checkins=data||[]; renderCI(); } });
}

/* ---------- checklist ---------- */
let todoWho="nos";
function whoOpts(){ return [["nos","nós duas"],[S.me,"pra mim"]].concat(S.partner?[[S.partner,"pra "+nameOf(S.partner)]]:[]); }
function whoLabel(w){ if(w==="nos") return "nós"; return w===S.me?"eu":nameOf(w); }
function renderTodos(){ chips($("#todoWho"),whoOpts(),todoWho,v=>todoWho=v);
  const box=$("#todoList"); box.innerHTML=""; const open=X.todos.filter(x=>!x.done), done=X.todos.filter(x=>x.done).slice(-5);
  if(!X.todos.length){ box.append(el("p","muted","Nada anotado. Tudo que vocês não podem esquecer vem pra cá.")); return; }
  open.concat(done).forEach(x=>{ const r=el("div","item"+(x.done?" done":"")); const ck=el("button","ck",x.done?"✓":""); ck.setAttribute("aria-label","marcar");
    ck.onclick=async()=>{ const nv=!x.done; const {error}=await sb.from("todos").update({done:nv}).eq("id",x.id); if(error){ toast("Não salvou"); return; } x.done=nv; renderTodos(); };
    const t=el("div"); const tt=el("div","t"); tt.append(el("span","todo-who",whoLabel(x.who))); tt.append(document.createTextNode(x.body)); t.append(tt); t.append(el("div","s",`anotado por ${x.user_id===S.me?"você":nameOf(x.user_id)}`));
    r.append(ck,t); if(x.user_id===S.me){ const d=el("button","x","apagar"); d.onclick=async()=>{ await sb.from("todos").delete().eq("id",x.id); X.todos=X.todos.filter(y=>y.id!==x.id); renderTodos(); }; r.append(d); } box.append(r); });
  if(X.todos.filter(x=>x.done).length>5) box.append(el("p","muted","(mostrando só os 5 últimos feitos)")); }
async function addTodo(){ const body=$("#todoIn").value.trim(); if(!body) return; const {data,error}=await sb.from("todos").insert({body,who:todoWho}).select().single(); if(error){ toast("Não salvou"); return; } $("#todoIn").value=""; if(!X.todos.find(x=>x.id===data.id)) X.todos.push(data); renderTodos(); }
$("#todoAdd").onclick=addTodo; $("#todoIn").addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); addTodo(); } });

/* ---------- check-in diário (botão de um toque; o registro em si vive no app.js / day_checks) ---------- */
function ciOf(uid,day){ return X.checkins.find(x=>x.user_id===uid&&x.day===day); }
function streakOf(uid){ return window.B.checkStreak?window.B.checkStreak(uid):0; }
function renderCI(){ const box=$("#ciBox"); if(!box||!X.ready) return; box.innerHTML="";
  const u=CIU(); if(!u){ box.classList.add("hidden"); return; }
  box.classList.remove("hidden");
  const row=el("div","row"); row.style.flexWrap="wrap";
  if(needsCI()){ row.append(btn("🧺 meu baú de recompensas","sm",openBau)); }
  else { box.classList.add("hidden"); rwLowCheck(); }
  box.append(row); }
/* aviso: só aparece quando restam 3 ou menos recompensas na rodada (depois elas voltam sozinhas pro sorteio) */
async function rwLowCheck(){ try{ const {data}=await sb.from("rewards").select("milestone,used_on").eq("user_id",S.me); const n=(data||[]).filter(r=>!r.milestone); if(!n.length) return; const left=n.filter(r=>!r.used_on).length;
  if(left>3) return; const box=$("#ciBox"); if(!box) return; box.classList.remove("hidden"); box.innerHTML=""; const row=el("div","row"); row.append(btn(`⚠️ só ${left} ${left===1?"recompensa":"recompensas"} pra acabar · adicionar`,"sm primary",openRewards)); box.append(row); }catch(e){} }
/* recompensa da leitora: acontece quando ELA faz o check-in (evento disparado pelo app.js, uma vez por dia) */
window.addEventListener("bele-checkin",async()=>{
  if(!needsCI()) return; if(!X.ready) await new Promise(r=>setTimeout(r,800));
  const day=today(); if(ciOf(S.me,day)) return;
  const ins=await sb.from("checkins").insert({day,a1:"sou da bê",a2:"",a3:""}).select().single();
  if(ins.data&&!X.checkins.find(x=>x.user_id===ins.data.user_id&&x.day===ins.data.day)) X.checkins.unshift(ins.data);
  if(ins.error&&!String(ins.error.message||"").includes("duplicate")) return;
  const st=streakOf(S.me); const {data:rw,error:e2}=await sb.rpc("draw_reward",{p_streak:st});
  const r=Array.isArray(rw)?rw[0]:rw;
  if(!e2&&r&&r.id){ await sb.from("checkins").update({reward_id:r.id}).eq("user_id",S.me).eq("day",day); const ci=ciOf(S.me,day); if(ci) ci.reward_id=r.id; setTimeout(()=>showReward(r,st),900); }
});
function burst(t){ const b=el("div","burst",t||"💗"); document.body.append(b); setTimeout(()=>b.remove(),1200); }

/* recompensas: mostrar */
async function mediaURL(p){ if(!p) return null; await signed([p]); return S.urls[p]; }
async function rewardNode(r){ const c=el("div","reward"); const u=await mediaURL(r.media_path);
  if(u){ if(r.kind==="foto"){ const i=el("img"); i.src=u; i.alt="recompensa"; c.append(i); } else if(r.kind==="video"){ const v=el("video"); v.src=u; v.controls=true; v.playsInline=true; c.append(v); } else if(r.kind==="audio"){ const a=el("audio"); a.src=u; a.controls=true; c.append(a); } }
  if(r.body) c.append(document.createTextNode(r.body)); if(!r.body&&!u) c.append(document.createTextNode("♥")); return c; }
async function showReward(r,st){ $("#rwTitle").textContent=r.milestone?`🏆 ${r.milestone} dias seguidos!`:"🎁 sua recompensa de hoje"; const b=$("#rwBody"); b.innerHTML=""; b.append(el("p","muted",`de ${nameOf(r.user_id)}, pra você`)); b.append(await rewardNode(r)); openSheet("shReward"); burst(r.milestone?"🏆":"🎁"); }
async function showRewardById(id){ const {data}=await sb.from("rewards").select("*").eq("id",id).maybeSingle(); if(data) showReward(data); else toast("Não achei essa recompensa"); }
async function openBau(){ const {data}=await sb.from("rewards").select("*").eq("seen",true).order("created_at",{ascending:false}); $("#rwTitle").textContent="🧺 meu baú"; const b=$("#rwBody"); b.innerHTML="";
  if(!data||!data.length) b.append(el("p","empty","Ainda vazio. Cada check-in pode trazer uma surpresa."));
  else { b.append(el("p","muted",`${data.length} ${data.length===1?"recompensa ganha":"recompensas ganhas"}`)); for(const r of data) b.append(await rewardNode(r)); }
  openSheet("shReward"); }

/* recompensas: a dona cadastra */
let rwKind="msg",rwMile="",rwFile=null,rwBlob=null,rec=null,recChunks=[];
segWire("#rwKind",v=>{ rwKind=v; rwFile=null; rwBlob=null; $("#rwFile").value=""; resetPick($("#rwPick"),"Toca pra escolher o arquivo"); $("#rwPick").classList.toggle("hidden",v==="msg"); $("#rwRec").classList.toggle("hidden",v!=="audio"); $("#rwRecMsg").textContent=""; $("#rwFile").accept=v==="foto"?"image/*":v==="video"?"video/*":"audio/*"; });
segWire("#rwMile",v=>rwMile=v);
$("#rwFile").onchange=e=>{ rwFile=e.target.files[0]||null; rwBlob=null; if(!rwFile) return; const pk=$("#rwPick"); if(rwKind==="foto") previewInto(pk,rwFile); else { pk.querySelector("span")&&(pk.querySelector("span").textContent="✓ "+rwFile.name); } };
$("#rwRecBtn").onclick=async()=>{ const b=$("#rwRecBtn");
  if(rec&&rec.state==="recording"){ rec.stop(); return; }
  try{ const stream=await navigator.mediaDevices.getUserMedia({audio:true}); recChunks=[]; rec=new MediaRecorder(stream);
    rec.ondataavailable=e=>{ if(e.data.size) recChunks.push(e.data); };
    rec.onstop=()=>{ stream.getTracks().forEach(t=>t.stop()); rwBlob=new Blob(recChunks,{type:rec.mimeType||"audio/mp4"}); rwFile=null; b.textContent="⏺ gravar de novo"; $("#rwRecMsg").textContent="✓ áudio gravado"; };
    rec.start(); b.textContent="⏹ parar"; $("#rwRecMsg").textContent="gravando…"; }
  catch(e){ toast("Não consegui usar o microfone"); } };
async function uploadMedia(fileOrBlob,area){ const type=fileOrBlob.type||"application/octet-stream"; const ext=(type.split("/")[1]||"bin").split(";")[0].replace("quicktime","mov").replace("mpeg","mp3").replace("x-m4a","m4a"); const path=`${S.me}/${area}/${uidX()}${uidX()}.${ext}`; const {error}=await sb.storage.from("fotos").upload(path,fileOrBlob,{contentType:type,upsert:false}); if(error) throw error; return path; }
$("#rwSave").onclick=async()=>{ const body=$("#rwText").value.trim(); const media=rwBlob||rwFile; if(rwKind==="msg"&&!body){ toast("Escreve a mensagem"); return; } if(rwKind!=="msg"&&!media){ toast("Escolhe o arquivo"); return; }
  const b=$("#rwSave"); b.disabled=true; b.textContent="Guardando…";
  try{ let media_path=null; if(media){ if(media.size>48*1024*1024) throw new Error("grande"); media_path=rwKind==="foto"?await uploadPhoto(media,"premios"):await uploadMedia(media,"premios"); }
    const {error}=await sb.from("rewards").insert({kind:rwKind,body,media_path,milestone:rwMile?Number(rwMile):null}); if(error) throw error;
    $("#rwText").value=""; rwFile=null; rwBlob=null; $("#rwFile").value=""; resetPick($("#rwPick"),"Toca pra escolher o arquivo"); $("#rwRecMsg").textContent=""; toast("Recompensa guardada 🎁"); loadRewards(); }
  catch(e){ toast(e.message==="grande"?"Arquivo grande demais (máx. ~48MB)":"Não salvou. Tenta de novo."); } finally{ b.disabled=false; b.textContent="Guardar recompensa"; } };
$("#rwEx").onclick=async()=>{ const rows=D.PREMIOS.map(body=>({kind:"msg",body})); const {error}=await sb.from("rewards").insert(rows); if(error){ toast("Não salvou"); return; } toast("10 exemplos guardados. Edita do seu jeito ✦"); loadRewards(); };
function openRewards(){ openSheet("shRewards"); loadRewards(); }
async function loadRewards(){ const {data}=await sb.from("rewards").select("*").eq("user_id",S.me).order("created_at",{ascending:false}); X.rewards=data||[]; renderRewards(); }
function renderRewards(){ const box=$("#rwList"); box.innerHTML=""; $("#rwEx").classList.toggle("hidden",X.rewards.length>0); const n=X.rewards.filter(r=>!r.milestone), left=n.filter(r=>!r.used_on).length;
  $("#rwCount").textContent=X.rewards.length?`${n.length} normais (${left} ainda não saíram nessa rodada) · ${X.rewards.length-n.length} de sequência. Quando todas saírem, elas voltam pro sorteio.`:"Nenhuma ainda. Ela ganha uma surpresa sua a cada check-in.";
  const ic={msg:"💬",foto:"📸",video:"🎥",audio:"🎙️"};
  X.rewards.forEach(r=>{ const it=el("div","item"); const t=el("div"); t.style.flex="1"; const tt=el("div","t",`${ic[r.kind]||"🎁"} ${r.body||(r.kind==="foto"?"foto":r.kind==="video"?"vídeo":"áudio")}`); tt.style.whiteSpace="pre-wrap"; t.append(tt);
    const tags=el("div","s"); if(r.milestone) tags.append(el("span","pill on",`${r.milestone} dias`)); tags.append(el("span","pill"+(r.used_on?" on":""),r.used_on?`saiu em ${new Date(r.used_on+"T12:00").toLocaleDateString("pt-BR")}`:"guardada")); t.append(tags);
    if(r.kind==="msg"){ const e=el("button","link","editar"); e.onclick=async()=>{ const nv=prompt("Editar recompensa",r.body); if(nv==null||!nv.trim()) return; const {error}=await sb.from("rewards").update({body:nv.trim()}).eq("id",r.id); if(!error){ r.body=nv.trim(); renderRewards(); } }; t.append(e); }
    it.append(t); const d=el("button","x","apagar"); d.onclick=async()=>{ if(!confirm("Apagar essa recompensa?")) return; await sb.from("rewards").delete().eq("id",r.id); if(r.media_path) await sb.storage.from("fotos").remove([r.media_path]); X.rewards=X.rewards.filter(x=>x.id!==r.id); renderRewards(); }; it.append(d); box.append(it); }); }

/* ---------- nosso quarto ---------- */
let qMode="dados";
segWire("#qSeg",v=>{ qMode=v; renderQuarto(); });
async function qGame(id,init){ const k="q_"+id; if(S.games[k]===undefined){ const {data}=await sb.from("games").select("*").eq("id",k).maybeSingle(); S.games[k]=data?data.state:null; } if(!S.games[k]||!Object.keys(S.games[k]).length){ S.games[k]=init(); await sb.from("games").upsert({id:k,state:S.games[k],updated_at:new Date().toISOString()}); } return S.games[k]; }
async function qSave(id,st){ S.games["q_"+id]=st; renderQuarto(); const {error}=await sb.from("games").upsert({id:"q_"+id,state:st,updated_at:new Date().toISOString()}); if(error) toast("Não salvou"); }
const pick=a=>a[Math.floor(Math.random()*a.length)];
const nm=id=>id===S.me?"você":nameOf(id);
LOADERS.quarto=renderQuarto;
async function renderQuarto(){ const box=$("#qBody"); if(!box) return; const mode=qMode;
  if(!S.partner){ box.innerHTML=""; box.append(el("p","empty","Quando ela criar a conta, o quarto abre ♥")); return; }
  if(mode==="dados") return rDados(box, await qGame("dados",()=>({roll:null,by:null,turn:S.me,n:0})));
  if(mode==="desejos") return rDesejos(box, await qGame("desejos",()=>({ans:{},extra:[]})));
  if(mode==="vd") return rVD(box, await qGame("vd",()=>({turn:S.me,card:null,kind:null,n:0,usedV:[],usedD:[]})));
  if(mode==="historia") return rHist(box, await qGame("historia",()=>({start:pick(Q.historias),lines:[],turn:S.me})));
  if(mode==="castigos") return rCast(box, await qGame("castigos",()=>({items:[],safe:"",drawn:null})));
}
function rDados(box,st){ box.innerHTML=""; const b=el("div","box"); b.append(el("div","label","dados do desejo"));
  const d=el("div","dice"); [["o que",st.roll?st.roll.a:"?"],["onde",st.roll?st.roll.l:"?"],["como",st.roll?st.roll.j:"?"]].forEach(([k,v])=>{ const r=el("div","r"); r.append(el("div","k",k)); const vv=el("div","v",v); vv.className="v"; r.append(vv); d.append(r); }); b.append(d);
  if(st.roll) b.append(el("p","muted",`${nm(st.by)} tirou isso pra fazer em ${nm(st.by===S.me?S.partner:S.me)}. Descreve com detalhes no chat quente ou manda um áudio.`)); 
  const my=st.turn===S.me; const r=btn(my?"🎲 Rolar os dados":`vez de ${nameOf(st.turn)}`,"hot block",async()=>{ if(!my) return; const roll={a:pick(Q.acoes),l:pick(Q.lugares),j:pick(Q.jeitos)}; const vs=$$("#qBody .dice .v"); let n=0; r.disabled=true; const iv=setInterval(()=>{ vs[0].textContent=pick(Q.acoes); vs[1].textContent=pick(Q.lugares); vs[2].textContent=pick(Q.jeitos); if(++n>12){ clearInterval(iv); qSave("dados",{roll,by:S.me,turn:S.partner,n:(st.n||0)+1}); } },80); });
  r.disabled=!my; r.style.marginTop="14px"; b.append(r); box.append(b); box.append(el("p","hint","vocês se revezam: uma rola, a outra rola depois ✦")); }
function rDesejos(box,st){ box.innerHTML=""; const all=Q.desejos.concat(st.extra||[]); const mine=st.ans[S.me]||{}, hers=st.ans[S.partner]||{};
  const b=el("div","box"); b.append(el("div","label","o que a gente topa")); 
  const both=all.map((t,i)=>[t,mine[i],hers[i]]).filter(([_,a,c])=>a&&c&&a!=="nao"&&c!=="nao");
  const nh=Object.keys(hers).length, nmn=Object.keys(mine).length;
  b.append(el("p","muted",`Cada uma marca sim, talvez ou não, em segredo. Aqui só aparece o que as duas toparam, e o "não" de ninguém é mostrado. Você marcou ${nmn} de ${all.length}, ${nameOf(S.partner)} marcou ${nh}.`));
  if(both.length){ const w=el("div"); w.style.marginTop="12px"; both.forEach(([t,a,c])=>w.append(el("span","match"+(a==="sim"&&c==="sim"?"":" maybe"),(a==="sim"&&c==="sim"?"🔥 ":"👀 ")+t))); b.append(w); b.append(el("p","muted","🔥 as duas disseram sim · 👀 pelo menos uma disse talvez")); }
  else b.append(el("p","muted","Ainda nenhuma combinação. Marquem as duas ✦"));
  box.append(b);
  const l=el("div","box"); l.append(el("div","label","minhas respostas (só eu vejo)"));
  all.forEach((t,i)=>{ const r=el("div","wish"); r.append(el("div","t",t)); const o=el("div","opts"); [["sim","sim"],["talvez","talvez"],["nao","não"]].forEach(([v,lb])=>{ const x=el("button",null,lb); x.setAttribute("aria-pressed",String(mine[i]===v)); x.onclick=()=>{ const s=clone(st); s.ans[S.me]=s.ans[S.me]||{}; if(s.ans[S.me][i]===v) delete s.ans[S.me][i]; else s.ans[S.me][i]=v; qSave("desejos",s); }; o.append(x); }); r.append(o); l.append(r); });
  const row=el("div","row"); row.style.marginTop="12px"; const inp=el("input"); inp.placeholder="Adicionar uma vontade nova"; inp.maxLength=60; row.append(inp); row.append(btn("+","sm",()=>{ const t=inp.value.trim(); if(!t) return; const s=clone(st); s.extra=(s.extra||[]).concat([t]); qSave("desejos",s); })); l.append(row); box.append(l); }
function rVD(box,st){ box.innerHTML=""; const b=el("div","box"); const my=st.turn===S.me;
  b.append(el("div","label",st.card?`${st.kind==="v"?"verdade":"desafio"} pra ${nm(st.for)}`:"verdade ou desafio"));
  b.append(el("div","bigq",st.card||(my?"Sua vez de escolher ✦":`Vez de ${nameOf(st.turn)} escolher…`)));
  const draw=kind=>{ const src=kind==="v"?Q.verdades:Q.desafios; const usedK=kind==="v"?"usedV":"usedD"; let used=(st[usedK]||[]); if(used.length>=src.length) used=[]; const left=src.map((_,i)=>i).filter(i=>!used.includes(i)); const i=pick(left); const s=clone(st); s[usedK]=used.concat([i]); s.card=src[i]; s.kind=kind; s.for=S.me; s.turn=S.partner; s.n=(s.n||0)+1; qSave("vd",s); };
  const row=el("div","row"); row.style.justifyContent="center"; row.style.marginTop="6px";
  const v=btn("🗣️ Verdade","primary",()=>draw("v")), d=btn("🔥 Desafio","hot",()=>draw("d")); v.disabled=d.disabled=!my; row.append(v,d); b.append(row);
  if(st.card) b.append(el("p","muted",`Responde no chat quente. Depois é a vez de ${nm(st.turn)}.`));
  box.append(b); }
function rHist(box,st){ box.innerHTML=""; const b=el("div","box"); b.append(el("div","label","história a quatro mãos"));
  const s=el("div","story"); s.append(el("p",null,st.start)); st.lines.forEach(l=>{ const p=el("p",null,l.t); p.prepend(el("span","by",nm(l.u))); s.append(p); }); b.append(s);
  const my=st.turn===S.me;
  if(my){ const ta=el("textarea"); ta.placeholder="Continua a história… (umas linhas)"; ta.maxLength=600; ta.style.marginTop="12px"; b.append(ta); const sv=btn("Continuar ➤","hot block",()=>{ const t=ta.value.trim(); if(!t) return; const n=clone(st); n.lines.push({u:S.me,t}); n.turn=S.partner; qSave("historia",n); }); sv.style.marginTop="10px"; b.append(sv); }
  else b.append(el("p","muted",`Vez de ${nameOf(st.turn)} escrever o próximo pedaço…`));
  const nw=btn("Começar outra história","sm",()=>{ if(st.lines.length&&!confirm("Começar uma nova? Essa some.")) return; qSave("historia",{start:pick(Q.historias.filter(x=>x!==st.start)),lines:[],turn:S.me}); }); nw.style.marginTop="12px"; b.append(nw); box.append(b); }
function rCast(box,st){ box.innerHTML=""; const items=st.items||[]; const ok=x=>x.ok&&x.ok.includes(S.me)&&x.ok.includes(S.partner); const valendo=items.filter(ok);
  const sf=el("div","box"); sf.append(el("div","label","palavra de segurança"));
  sf.append(el("p","muted","Se qualquer uma falar essa palavra, para tudo, sem perguntas. Vale pro jogo todo."));
  const si=el("input"); si.value=st.safe||""; si.placeholder="ex.: abacaxi"; si.maxLength=30; si.style.marginTop="8px"; sf.append(si); const ss=btn("Salvar palavra","sm",()=>{ const s=clone(st); s.safe=si.value.trim(); qSave("castigos",s); toast("Salvo ✓"); }); ss.style.marginTop="8px"; sf.append(ss); box.append(sf);
  const v=el("div","box"); v.append(el("div","label",`valendo (${valendo.length})`));
  v.append(el("p","muted","Só entra aqui o castigo que as duas aceitaram. Qualquer uma pode tirar o aceite quando quiser."));
  if(st.drawn) v.append(el("div","bigq","⛓️ "+st.drawn));
  const dr=btn("🎲 Sortear um castigo","hot block",()=>{ if(!valendo.length) return; const s=clone(st); s.drawn=pick(valendo).t; qSave("castigos",s); }); dr.disabled=!valendo.length; dr.style.marginTop="10px"; v.append(dr); box.append(v);
  const l=el("div","box"); l.append(el("div","label","lista de vocês"));
  if(!items.length) l.append(el("p","muted","Nenhum castigo proposto ainda."));
  items.forEach(x=>{ const it=el("div","item"+(ok(x)?"":"")); const t=el("div"); t.style.flex="1"; t.append(el("div","t",x.t));
    const s=el("div","s"); [S.me,S.partner].forEach(u=>s.append(el("span","pill"+(x.ok&&x.ok.includes(u)?" on":""),`${nm(u)} ${x.ok&&x.ok.includes(u)?"aceitou ✓":"ainda não"}`))); t.append(s);
    const mineOk=x.ok&&x.ok.includes(S.me); const a=el("button","link",mineOk?"tirar meu aceite":"aceitar"); a.onclick=()=>{ const n=clone(st); const y=n.items.find(z=>z.id===x.id); y.ok=y.ok||[]; y.ok=mineOk?y.ok.filter(z=>z!==S.me):y.ok.concat([S.me]); qSave("castigos",n); }; t.append(a); it.append(t);
    if(x.by===S.me){ const d=el("button","x","apagar"); d.onclick=()=>{ const n=clone(st); n.items=n.items.filter(z=>z.id!==x.id); qSave("castigos",n); }; it.append(d); } l.append(it); });
  const row=el("div","row"); row.style.marginTop="12px"; const inp=el("input"); inp.placeholder="Propor um castigo"; inp.maxLength=120; row.append(inp); const add=t=>{ const n=clone(st); n.items=(n.items||[]).concat([{id:uidX(),t,by:S.me,ok:[S.me]}]); qSave("castigos",n); };
  row.append(btn("+","sm",()=>{ const t=inp.value.trim(); if(t) add(t); })); l.append(row);
  const sug=el("div","chips"); sug.style.marginTop="10px"; Q.castigos.filter(c=>!items.some(x=>x.t===c)).slice(0,6).forEach(c=>{ const x=el("button",null,"+ "+c); x.onclick=()=>add(c); sug.append(x); }); if(sug.children.length){ l.append(el("div","muted","ideias pra propor:")); l.lastChild.style.marginTop="12px"; l.append(sug); } box.append(l); }

/* ---------- cantinho só meu ---------- */
let cMode="frase",cFile=null;
segWire("#cSeg",v=>{ cMode=v; renderCant(); });
LOADERS.cantinho=async()=>{ const {data}=await sb.from("stash").select("*").eq("user_id",S.me).order("created_at",{ascending:false}); X.stash=data||[]; renderCant(); };
async function stashNode(x){ const c=el("div","stash-card"); if(x.photo_path){ await signed([x.photo_path]); const i=el("img"); i.src=S.urls[x.photo_path]||""; i.alt="print"; i.loading="lazy"; c.append(i); if(x.body){ const p=el("div",null,x.body); p.style.marginTop="10px"; c.append(p); } } else c.append(document.createTextNode(x.body)); c.append(el("small",null,new Date(x.created_at).toLocaleDateString("pt-BR",{day:"numeric",month:"short",year:"numeric"}))); return c; }
async function renderCant(){ const f=$("#cForm"); f.innerHTML=""; cFile=null;
  const lbl={frase:"guardar uma frase dela",print:"guardar um print",carta:"criar uma carta minha"}[cMode]; f.append(el("div","label",lbl));
  let pk=null; if(cMode==="print"){ pk=el("div","pick"); pk.append(el("span",null,"Toca pra escolher o print")); const inp=el("input"); inp.type="file"; inp.accept="image/*"; inp.onchange=e=>{ cFile=e.target.files[0]||null; if(cFile) previewInto(pk,cFile); }; pk.append(inp); f.append(pk); }
  const ta=el("textarea"); ta.maxLength=800; ta.placeholder={frase:"A frase que não sai da sua cabeça…",print:"Contexto (opcional)",carta:"Ex.: lê a última frase dela bem devagar e…"}[cMode]; ta.style.marginTop="10px"; f.append(ta);
  const sv=btn("Guardar","primary block",async()=>{ const body=ta.value.trim(); if(cMode==="print"&&!cFile){ toast("Escolhe o print"); return; } if(cMode!=="print"&&!body) return; sv.disabled=true; sv.textContent="Guardando…";
    try{ let photo_path=null; if(cFile) photo_path=await uploadPhoto(cFile,"cofre"); const {data,error}=await sb.from("stash").insert({kind:cMode,body,photo_path}).select().single(); if(error) throw error; X.stash.unshift(data); renderCant(); toast("Guardado 🗝️"); }
    catch(e){ toast("Não salvou. Tenta de novo."); sv.disabled=false; sv.textContent="Guardar"; } }); sv.style.marginTop="10px"; f.append(sv);
  const box=$("#cList"); box.innerHTML=""; const list=X.stash.filter(x=>x.kind===cMode);
  if(!list.length){ box.append(el("p","empty",{frase:"Nenhuma frase ainda. Guarda aquelas que te deixam maluca.",print:"Nenhum print ainda.",carta:"Nenhuma carta sua ainda. No modo pensando nela, elas se misturam com as cartas do Sozinha."}[cMode])); return; }
  for(const x of list){ const n=await stashNode(x); const d=el("button","link","apagar"); d.style.marginTop="8px"; d.onclick=async()=>{ if(!confirm("Apagar?")) return; await sb.from("stash").delete().eq("id",x.id); if(x.photo_path) await sb.storage.from("fotos").remove([x.photo_path]); X.stash=X.stash.filter(y=>y.id!==x.id); renderCant(); }; n.append(d); box.append(n); } }
$("#cSurp").onclick=async()=>{ const pool=X.stash.filter(x=>x.kind!=="carta"); const out=$("#cSurpOut"); out.innerHTML=""; if(!pool.length){ out.append(el("p","muted","Guarda umas frases ou prints primeiro ✦")); return; } out.append(await stashNode(pick(pool))); };
/* modo pensando nela */
let fDeck=[],fI=0;
async function fShow(){ const x=fDeck[fI]; const b=$("#fcBody"); b.innerHTML=""; if(!x) return; if(x.photo_path){ await signed([x.photo_path]); const i=el("img"); i.src=S.urls[x.photo_path]||""; i.alt="print"; b.append(i); } else b.textContent=x.body; }
$("#cFocus").onclick=()=>{ const frases=X.stash.filter(x=>x.kind!=="carta"); const cartas=X.stash.filter(x=>x.kind==="carta").map(x=>({body:x.body})).concat((D.SOLO18||[]).map(t=>({body:t}))); const f=shuffle(frases), c=shuffle(cartas); fDeck=[]; let i=0,j=0; while(i<f.length||j<c.length){ if(i<f.length) fDeck.push(f[i++]); if(j<c.length) fDeck.push(c[j++]); if(j<c.length&&i%2===0) fDeck.push(c[j++]); } if(!fDeck.length){ toast("Guarda algo primeiro ✦"); return; } fI=0; $("#focus").classList.add("on"); fShow(); };
$("#fcNext").onclick=()=>{ fI=(fI+1)%fDeck.length; fShow(); };
$("#fcPrev").onclick=()=>{ fI=(fI-1+fDeck.length)%fDeck.length; fShow(); };
$("#fcClose").onclick=()=>$("#focus").classList.remove("on");
document.addEventListener("visibilitychange",()=>{ if(document.hidden) $("#focus").classList.remove("on"); });
const _lock=lockSeg; lockSeg=function(){ _lock(); $("#focus").classList.remove("on"); };

/* ---------- vídeos: sortear + já vimos ---------- */
let ytF="fila";
segWire("#ytFilter",v=>{ ytF=v; renderLinks(); });
const _rl=renderLinks; renderLinks=function(){ const all=S.links; const list=ytF==="todos"?all:all.filter(l=>ytF==="vistos"?l.watched:!l.watched); S.links=list; try{ _rl(); } finally{ S.links=all; }
  const box=$("#ytList"); const ids=list.map(l=>l.id); let k=0;
  box.querySelectorAll(".yt").forEach(card=>{ const l=list[k++]; if(!l) return; const w=el("button","link",l.watched?"✓ já vimos (desmarcar)":"marcar como visto"); w.style.margin="-10px 0 18px 0"; w.style.display="block"; w.onclick=async e=>{ e.stopPropagation(); const {error}=await sb.from("links").update({watched:!l.watched}).eq("id",l.id); if(!error){ l.watched=!l.watched; renderLinks(); } else toast("Não salvou"); }; card.after(w); });
  if(!list.length&&all.length) { box.innerHTML=""; box.append(el("p","empty",ytF==="vistos"?"Nenhum marcado como visto ainda.":"Vocês viram tudo! Cola mais vídeos ▶")); } };
$("#ytRand").onclick=()=>{ const pool=S.links.filter(l=>!l.watched); if(!pool.length){ toast(S.links.length?"Já viram todos 🎉":"Cola uns vídeos primeiro"); return; } const l=pick(pool); const id=ytId(l.url); const f=$("#vFrame"); f.innerHTML="";
  if(id){ const ifr=el("iframe"); ifr.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`; ifr.allow="autoplay; encrypted-media; picture-in-picture; fullscreen"; ifr.allowFullscreen=true; ifr.title="vídeo"; f.append(ifr); } else f.append(el("p","empty","Esse link não é do YouTube, abre direto."));
  $("#vNote").textContent="🎲 o sorteio escolheu"+(l.note?": "+l.note:"!"); $("#vOpen").href=l.url; openSheet("shVideo"); burst("🎲"); };


/* ---------- me toquei pensando em você ---------- */
const TQ_PTS=12, TQ_MAX=4, TQ_PRIZE=50;
const tqId=u=>"q_toque_"+u;
const tqInit=()=>({days:{},pts:0,total:0,resg:[],last:null});
const tqPrev={};
async function tqLoad(u){ const id=tqId(u); if(S.games[id]===undefined){ const {data}=await sb.from("games").select("*").eq("id",id).maybeSingle(); S.games[id]=data?data.state:null; } if(!S.games[id]) S.games[id]=tqInit(); tqPrev[id]=clone(S.games[id]); return S.games[id]; }
async function tqSave(u,st){ const id=tqId(u); S.games[id]=st; tqPrev[id]=clone(st); renderToque(); const {error}=await sb.from("games").upsert({id,state:st,updated_at:new Date().toISOString()}); if(error) toast("Não salvou"); }
const kindName={foto:"uma fotinha",audio:"um áudio",pedido:"um pedido especial",jeito:"escolher como você se toca pra ela"};
async function renderToque(){ const box=$("#toqueBox"); if(!box||!S.me) return; const me=await tqLoad(S.me); const her=S.partner?await tqLoad(S.partner):null; box.innerHTML="";
  box.append(el("div","label","pensei em você 💦"));
  box.append(btn("💦 gozei pra você","hot block toque-btn",tqClick));
  box.append(el("p","muted",`toca quando acontecer 😏 ${nameOf(S.partner)||"ela"} recebe na hora no chat quente, com vibração e tudo.`));
  const n=me.days[today()]||0; box.append(el("p",null,`você: ${n} ${n===1?"vez":"vezes"} hoje · ${me.total||0} no total`));
  if(her){ const hn=her.days[today()]||0; const w=el("p",null,`${nameOf(S.partner)}: ${hn} ${hn===1?"vez":"vezes"} hoje · ${her.total||0} no total`); if(her.last&&her.last.at) w.append(el("small","s",` · última ${new Date(her.last.at).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}`)); box.append(w); } }
async function tqClick(){ const st=clone(await tqLoad(S.me)); const n=st.days[today()]||0;
  st.days[today()]=n+1; Object.keys(st.days).sort().slice(0,-40).forEach(k=>delete st.days[k]); st.total=(st.total||0)+1; st.last={at:new Date().toISOString()};
  await tqSave(S.me,st); try{ navigator.vibrate&&navigator.vibrate(80); }catch(e){} burst("💦");
  sb.from("messages").insert({room:"hot",body:"§"+JSON.stringify({t:"buzz",k:"toque"})}).then(()=>{}); toast(`avisei ${nameOf(S.partner)||"ela"} 💦`); }

let rgKind="foto"; segWire("#rgKind",v=>rgKind=v);
$("#rgGo").onclick=async()=>{ const pedido=$("#rgText").value.trim(); if((rgKind==="pedido"||rgKind==="jeito")&&!pedido){ toast(rgKind==="jeito"?"Escreve como você quer":"Escreve o pedido"); return; } const st=clone(await tqLoad(S.me)); if(st.pts<TQ_PRIZE) return; st.pts-=TQ_PRIZE; st.resg=(st.resg||[]).concat([{id:uidX(),kind:rgKind,pedido,at:new Date().toISOString(),sent:false}]).slice(-30); await tqSave(S.me,st); $("#rgText").value=""; closeSheets(); burst("🎁"); toast(`Pronto! ${nameOf(S.partner)} vai te mandar ${kindName[rgKind]} no WhatsApp 💚`); };
function tqRemote(id){ if(!S.partner||id!==tqId(S.partner)) { if(id===tqId(S.me)){ tqPrev[id]=clone(S.games[id]); if(S.view==="segredo") renderToque(); } return; }
  const prev=tqPrev[id]||tqInit(), cur=S.games[id]||tqInit();
  if((cur.total||0)>(prev.total||0)) toast(`💦 ${nameOf(S.partner)} gozou pra você`);
  if((cur.resg||[]).length>(prev.resg||[]).length){ const r=cur.resg[cur.resg.length-1]; toast(`🎁 ${nameOf(S.partner)} trocou pontos por ${kindName[r.kind]}. Manda no WhatsApp!`); }
  tqPrev[id]=clone(cur); if(S.view==="segredo") renderToque(); }

window.BeleExtra={X,renderCI,renderTodos,streakOf};
window.BeleToque={click:tqClick};
})();
