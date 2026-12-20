/* ======== BELE · núcleo ======== */
const SUPABASE_URL = "https://nmtqcsfwpfdtodrffsau.supabase.co";
const SUPABASE_KEY = "sb_publishable_HNT6ItiCrmmjmxoVpKanJA_QP7yMsYn";
const D = window.BELE_DATA;

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const el = (tag, cls, text) => { const e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; };
let tt; function toast(m){ const t=$("#toast"); t.textContent=m; t.classList.add("on"); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove("on"),2600); }
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const hhmm=iso=>new Date(iso).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
function ago(iso){ const s=(Date.now()-new Date(iso).getTime())/1000; if(s<60) return "agora mesmo"; if(s<3600) return `há ${Math.floor(s/60)} min`; if(s<86400) return `há ${Math.floor(s/3600)} h`; if(s<172800) return "ontem"; return new Date(iso).toLocaleDateString("pt-BR",{day:"numeric",month:"short"}); }
function dayLabel(iso){ const d=new Date(iso),t=new Date(),y=new Date(); y.setDate(t.getDate()-1); if(ymd(d)===ymd(t)) return "hoje"; if(ymd(d)===ymd(y)) return "ontem"; return d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"}); }
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const uid4=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
async function compress(file,max=1600,q=.82){ try{ const bmp=await createImageBitmap(file); const s=Math.min(1,max/Math.max(bmp.width,bmp.height)); const c=document.createElement("canvas"); c.width=Math.round(bmp.width*s); c.height=Math.round(bmp.height*s); c.getContext("2d").drawImage(bmp,0,0,c.width,c.height); return await new Promise(r=>c.toBlob(b=>r(b||file),"image/jpeg",q)); }catch(e){ return file; } }

const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true}}) : null;
const S = { me:null, partner:null, members:[], profiles:{}, online:false, tab:"casa", view:"casa", urls:{}, checks:{}, calMonth:new Date(),
  now:{}, diary:[], notes:[], letters:[], album:[], mem:[], plans:[], culture:[], links:[], dateOpts:[], msgs:{papo:[],hot:[]}, unread:0,
  answers:{}, games:{}, boards:[], strokes:[], board:null };
const loaded = {};
const nameOf=id=>(S.profiles[id]&&S.profiles[id].name)||(id===S.me?"você":"ela");
const colorOf=id=>(S.profiles[id]&&S.profiles[id].color)||"#ff9ecb";
/* quem é quem: a Bea e a Letícia (pelo nome; se não bater, pela ordem de entrada na casinha) */
function roleOf(id){ const n=((S.profiles[id]&&S.profiles[id].name)||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  if(/^le(t|l|$|\s)/.test(n)) return "leticia"; if(/^(be|bi)/.test(n)) return "bea";
  return S.members.indexOf(id)===1?"leticia":"bea"; }
function avatarKind(id){ const p=S.profiles[id]; if(p&&p.avatar) return p.avatar; const i=S.members.indexOf(id); return i===1?"jaqueta":"bone"; }

/* ---- sprites como imagem ---- */
const spriteURL={};
function encToURL(enc,scale=1){ const ch="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"; const h=enc.r.length,w=enc.r[0].length; const c=document.createElement("canvas"); c.width=w*scale; c.height=h*scale; const x=c.getContext("2d"); enc.r.forEach((row,j)=>[...row].forEach((k,i)=>{ if(k!=="."){ x.fillStyle=enc.p[ch.indexOf(k)]; x.fillRect(i*scale,j*scale,scale,scale); } })); return c.toDataURL(); }
function avatarImg(id,cls){ if(window.BeleLook&&window.BeleLook.has(id)){ const im=window.BeleLook.img(id,cls); if(im) return im; } const k=avatarKind(id)==="jaqueta"?"ela":"eu"; if(!spriteURL[k]) spriteURL[k]=encToURL(window.BELE_SPRITES[k],4); const i=el("img","px"+(cls?" "+cls:"")); i.src=spriteURL[k]; i.alt=nameOf(id); return i; }
$("#authCouple").src=encToURL(window.BELE_SPRITES.couple,4);

/* ---- fotos ---- */
async function signed(paths){ const need=[...new Set(paths.filter(p=>p&&!S.urls[p]))]; if(!need.length) return; const {data}=await sb.storage.from("fotos").createSignedUrls(need,60*60*6); (data||[]).forEach(x=>{ if(x.signedUrl) S.urls[x.path]=x.signedUrl; }); }
async function uploadPhoto(file,area){ const blob=await compress(file); const path=`${S.me}/${area}/${uid4()}.jpg`; const {error}=await sb.storage.from("fotos").upload(path,blob,{contentType:"image/jpeg",upsert:false}); if(error) throw error; return path; }
function previewInto(pick,file){ pick.querySelector("span")&&pick.querySelector("span").remove(); let img=pick.querySelector("img"); if(!img){ img=el("img"); pick.prepend(img); } img.src=URL.createObjectURL(file); }
function resetPick(pick,text){ pick.querySelectorAll("img").forEach(i=>i.remove()); if(!pick.querySelector("span")) pick.prepend(el("span",null,text)); }

/* ---- login ---- */
let signup=false;
$("#aToggle").onclick=()=>{ signup=!signup; $("#aName").classList.toggle("hidden",!signup); $("#aSubmit").textContent=signup?"Criar conta":"Entrar"; $("#aToggle").textContent=signup?"Já tenho conta. Entrar":"Primeira vez aqui? Criar conta"; $("#aPass").autocomplete=signup?"new-password":"current-password"; $("#aMsg").textContent=""; };
$("#authForm").onsubmit=async e=>{ e.preventDefault(); const email=$("#aEmail").value.trim(), password=$("#aPass").value; $("#aMsg").textContent="…"; $("#aSubmit").disabled=true;
  try{ if(signup){ const name=$("#aName").value.trim(); if(!name){ $("#aMsg").textContent="Coloca seu nome ou apelido."; return; } const {data,error}=await sb.auth.signUp({email,password,options:{data:{name}}}); if(error) throw error; if(!data.session) $("#aMsg").textContent="Conta criada! Confirma pelo link do email e depois entra aqui."; }
       else { const {error}=await sb.auth.signInWithPassword({email,password}); if(error) throw error; } }
  catch(err){ const m=(err.message||"").toLowerCase(); $("#aMsg").textContent=m.includes("invalid login")?"Email ou senha errados.":m.includes("not confirmed")?"Falta confirmar o email.":m.includes("not allowed")?"Novas contas estão fechadas.":m.includes("password")?"A senha precisa ter pelo menos 6 caracteres.":"Não deu certo: "+err.message; }
  finally{ $("#aSubmit").disabled=false; } };
$("#nmOut").onclick=()=>sb.auth.signOut();
$("#logout").onclick=async()=>{ await sb.auth.signOut(); location.reload(); };

async function boot(session){
  if(!session){ $("#app").classList.add("hidden"); $("#auth").classList.remove("hidden"); $("#authLoading").classList.add("hidden"); $("#authForm").classList.remove("hidden"); $("#notMember").classList.add("hidden"); return; }
  S.me=session.user.id;
  const {data:mem}=await sb.from("members").select("user_id,created_at").order("created_at",{ascending:true});
  S.members=(mem||[]).map(m=>m.user_id);
  if(!S.members.includes(S.me)){ $("#authLoading").classList.add("hidden"); $("#authForm").classList.add("hidden"); $("#notMember").classList.remove("hidden"); return; }
  S.partner=S.members.find(x=>x!==S.me)||null;
  await loadProfiles();
  $("#auth").classList.add("hidden"); $("#app").classList.remove("hidden");
  renderHeader();
  window.BeleScene.start($("#sceneCanvas"));
  setTimeout(()=>{ try{ toast("✨ tudo combinado e atualizado, interaja com a sala"); }catch(e){} },700);
  await Promise.all([loadChecks(),loadNow(),loadMsgs("papo")]);
  renderChecks(); renderMoods();
  subscribe();
  go(location.hash.replace("#","")||"casa");
}
let booted=false;
if(!sb){ $("#authLoading").classList.add("hidden"); $("#aMsg").textContent="Sem conexão com o servidor."; $("#authForm").classList.remove("hidden"); }
else { sb.auth.getSession().then(({data})=>{ booted=true; boot(data.session); }); sb.auth.onAuthStateChange((ev,session)=>{ if(!booted) return; if(ev==="SIGNED_IN"&&!S.me) boot(session); if(ev==="SIGNED_OUT"){ S.me=null; boot(null); } }); }

async function loadProfiles(){ const {data}=await sb.from("profiles").select("*"); S.profiles={}; (data||[]).forEach(p=>S.profiles[p.id]=p); }
function renderHeader(){ const s=$("#status"); s.classList.toggle("on",S.online); s.querySelector("span").textContent=S.partner?(S.online?`${nameOf(S.partner)} tá aqui agora`:`${nameOf(S.partner)} não tá online`):"esperando ela chegar"; const cs=$("#chatStatus"); if(cs) cs.textContent=S.partner?(S.online?`${nameOf(S.partner)} tá online ✦`:`${nameOf(S.partner)} vê quando entrar`):""; }

/* ---- navegação ---- */
const PARENT={avatar:"nos",cenas:"nos",diario:"nos",recados:"nos",cartas:"nos",juntas:"nos",criancas:"nos",listas:"nos",cultura:"nos",youtube:"nos",date:"nos",desenho:"nos","memoria-al":"nos",
  "jg-conhecer":"nos",dia:"nos",mp:"nos",top3:"nos",quem:"nos",isso:"nos",adivinha:"nos",arquivo:"nos",velha:"jogos",forca:"jogos",memoria:"jogos",bele:"jogos",trilha:"jogos", hot:"segredo",solo:"segredo"};
const LOADERS={};
let segOpen=true;
function go(v){
  if(!document.getElementById("v-"+v)) v="casa";
  const tab=PARENT[v]||v;
  if(tab==="segredo" && v!=="segredo" && !segOpen) v="segredo";
  if(S.tab==="segredo" && tab!=="segredo") lockSeg();
  S.tab=tab; S.view=v; history.replaceState(null,"","#"+v);
  $$(".view").forEach(x=>x.classList.toggle("on",x.id==="v-"+v));
  $$("nav.bottom button").forEach(b=>b.setAttribute("aria-current",String(b.dataset.tab===tab)));
  if(v==="casa") window.BeleScene.resume(); else window.BeleScene.stop();
  if(v==="chat"){ S.unread=0; renderBadge(); scrollChat(); }
  if(v==="hot") scrollChat();
  if(!loaded[v]){ loaded[v]=true; (LOADERS[v]||(()=>{}))(); } else if(window.BeleGames&&window.BeleGames.render) window.BeleGames.render(v);
  if(v==="desenho") requestAnimationFrame(sizeCanvas);
  if(v!=="hot"&&v!=="chat") $("#main").scrollTop=0;
}
$$("nav.bottom button").forEach(b=>b.onclick=()=>{ if(b.dataset.fl){ location.href="fliperama.html#fliperama"; return; } go(b.dataset.tab); });
document.addEventListener("click",e=>{ const g=e.target.closest("[data-go]"); if(g){ go(g.dataset.go); return; } const b=e.target.closest("[data-back]"); if(b){ go(PARENT[S.view]||"casa"); } });
function openSheet(id){ $("#"+id).classList.add("on"); }
function closeSheets(){ $$(".sheet").forEach(s=>s.classList.remove("on")); const f=$("#vFrame"); if(f) f.innerHTML=""; }
$$("[data-close]").forEach(b=>b.addEventListener("click",closeSheets));
$$(".sheet").forEach(s=>s.addEventListener("click",e=>{ if(e.target===s) closeSheets(); }));
let lbDel=null;
function openLight(src,cap,del){ if(!src) return; $("#lbImg").src=src; $("#lbCap").textContent=cap||""; lbDel=del; $("#lbDel").classList.toggle("hidden",!del); $("#lightbox").classList.add("on"); }
function closeLight(){ $("#lightbox").classList.remove("on"); }
$("#lbClose").onclick=closeLight; $("#lbDel").onclick=()=>lbDel&&lbDel();

/* ---- som e perfil ---- */
function renderSound(){ $("#soundWave").style.display=window.BeleScene.sound?"":"none"; }
$("#soundBtn").onclick=()=>{ window.BeleScene.setSound(!window.BeleScene.sound); renderSound(); toast(window.BeleScene.sound?"Som ligado ♪":"Som desligado"); };
renderSound();
const PCOLORS=["#ff9ecb","#ff5fa2","#9d8df1","#6fd3a8","#ffd166","#7fc8ff","#0a0508"];
let pColor=null,pAv=null;
$("#profileBtn").onclick=()=>{ const p=S.profiles[S.me]||{}; $("#pName").value=p.name||""; pColor=p.color||"#ff9ecb"; pAv=avatarKind(S.me); drawProfile(); openSheet("shProfile"); };
function drawProfile(){ const r=$("#pColors"); r.innerHTML=""; PCOLORS.forEach(c=>{ const b=el("button","sw"); b.style.background=c; b.setAttribute("aria-label","cor"); b.setAttribute("aria-pressed",String(c===pColor)); b.onclick=()=>{ pColor=c; drawProfile(); }; r.append(b); }); $$("#pAvatar button").forEach(b=>{ b.setAttribute("aria-pressed",String(b.dataset.v===pAv)); b.onclick=()=>{ pAv=b.dataset.v; drawProfile(); }; }); }
{const pg=document.getElementById("pAvGo"); if(pg) pg.onclick=()=>{ closeSheets(); go("avatar"); };}
$("#pSave").onclick=async()=>{ const name=$("#pName").value.trim(); const {error}=await sb.from("profiles").update({name,color:pColor,avatar:pAv}).eq("id",S.me); if(error){ toast("Não salvou"); return; } S.profiles[S.me]={...S.profiles[S.me],name,color:pColor,avatar:pAv}; closeSheets(); renderHeader(); renderMoods(); renderChecks(); };

/* ---- casinha: status e check ---- */
async function loadNow(){ const {data}=await sb.from("now_status").select("*"); S.now={}; (data||[]).forEach(n=>S.now[n.user_id]=n); }
function renderMoods(){ const r=$("#moodRow"); r.innerHTML=""; try{ renderPins(); }catch(_){} [S.me,S.partner].filter(Boolean).forEach(id=>{ const n=S.now[id]||{}; const m=el("div","mood"); m.append(avatarImg(id)); const t=el("div","t"); if(n.mood_emoji||n.mood_text){ const e=el("span","e",n.mood_emoji||""); t.append(e); t.append(el("div",null,n.mood_text||"")); } else t.append(el("div",null,"—")); t.append(el("small",null,nameOf(id)+(n.updated_at&&(n.mood_emoji||n.mood_text)?" · "+ago(n.updated_at):""))); m.append(t); r.append(m); }); }
/* ---- me sentindo: emojis fixos à mão + seletor de qualquer emoji (com busca) ---- */
const PINNED=["🥰","😍","🤪","😋","😠","😮‍💨","😵‍💫","🤤","😴","🤒","🤔","😭","🩷","💍","🌟","🧩","🪫","🔋"];
let moodE="", emoData=null, emoCat=0, emoShown=0;
const noAcc=t=>(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function loadEmoji(){ if(window.BELE_EMOJI) return Promise.resolve(window.BELE_EMOJI); return new Promise(res=>{ const sc=document.createElement("script"); sc.src="emoji-pt.js"; sc.onload=()=>res(window.BELE_EMOJI); sc.onerror=()=>res(null); document.head.append(sc); }); }
function pinRow(box,cur,onPick){ if(!box) return; box.innerHTML=""; PINNED.forEach(e=>{ const b=el("button","emob",e); b.type="button"; b.setAttribute("aria-label","emoji "+e); b.setAttribute("aria-pressed",String(e===cur)); b.onclick=()=>onPick(e); box.append(b); }); }
let pinPg=0; const PIN_N=6;
function renderPins(){ const n=S.now[S.me]||{}; const pages=Math.ceil(PINNED.length/PIN_N); pinPg=((pinPg%pages)+pages)%pages;
  const box=$("#moodPin"); if(box){ box.innerHTML=""; PINNED.slice(pinPg*PIN_N,pinPg*PIN_N+PIN_N).forEach(e=>{ const b=el("button","emob",e); b.type="button"; b.setAttribute("aria-label","emoji "+e); b.setAttribute("aria-pressed",String(e===(n.mood_emoji||""))); b.onclick=()=>quickMood(e); box.append(b); }); }
  const pg=$("#moodPg"); if(pg) pg.textContent=(pinPg+1)+"/"+pages;
  const mi=$("#moodInline"); if(mi&&document.activeElement!==mi) mi.value=n.mood_text||""; }
$("#moodPrev").onclick=()=>{ pinPg--; renderPins(); }; $("#moodNext").onclick=()=>{ pinPg++; renderPins(); };
$("#moodSend").onclick=async()=>{ const t=$("#moodInline").value.trim(); const n=S.now[S.me]||{}; if(!t&&!n.mood_emoji){ toast("Escolhe um emoji ou escreve algo"); return; } if(await saveMood(n.mood_emoji||"",t)) toast("compartilhado 💗"); };
$("#moodInline").addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); $("#moodSend").click(); } });
async function saveMood(emoji,text){ const row={...(S.now[S.me]||{}),user_id:S.me,mood_emoji:emoji,mood_text:text,updated_at:new Date().toISOString()}; const {error}=await sb.from("now_status").upsert(row); if(error){ toast("Não salvou"); return false; } S.now[S.me]=row; renderMoods(); renderNow(); return true; }
async function quickMood(e){ const n=S.now[S.me]||{}; if(n.mood_emoji===e) return; if(await saveMood(e,"")){ toast(e+" compartilhado"); try{ navigator.vibrate&&navigator.vibrate(15); }catch(_){} } }
function paintMoodSheet(){ const cur=$("#moodCur"); cur.innerHTML=""; if(moodE){ cur.append(el("span","big",moodE)); const nm=emoName(moodE); if(nm) cur.append(el("small",null,nm)); } else cur.append(el("small",null,"escolhe um emoji ✦")); pinRow($("#moodPin2"),moodE,e=>{ moodE=e; paintMoodSheet(); }); }
function emoName(e){ if(!emoData) return ""; const r=emoData.d.find(x=>x[0]===e); return r?r[1].split("|")[0]:""; }
function pickEmo(e){ moodE=e; paintMoodSheet(); }
function emoCats(){ const c=$("#emoCats"); c.innerHTML=""; if(!emoData) return; emoData.g.forEach(([n],i)=>{ const b=el("button",null,n); b.type="button"; b.setAttribute("aria-pressed",String(i===emoCat&&!$("#emoSearch").value.trim())); b.onclick=()=>{ emoCat=i; emoShown=0; $("#emoSearch").value=""; emoGrid(); emoCats(); }; c.append(b); }); }
function emoList(){ const q=noAcc($("#emoSearch").value.trim()); if(!emoData) return []; const d=emoData.d;
  if(q){ const toks=q.split(/\s+/).filter(Boolean); const direct=[]; try{ const seg=[...(new Intl.Segmenter(undefined,{granularity:"grapheme"})).segment($("#emoSearch").value)].map(x=>x.segment).filter(x=>/\p{Extended_Pictographic}/u.test(x)); seg.forEach(x=>{ if(!direct.includes(x)) direct.push(x); }); }catch(_){}
    const hits=d.filter(r=>{ const t=noAcc(r[1]); return toks.every(k=>t.includes(k)); }).map(r=>r[0]); return direct.concat(hits.filter(x=>!direct.includes(x))); }
  const g=emoData.g, a=g[emoCat][1], b=g[emoCat+1]?g[emoCat+1][1]:d.length; return d.slice(a,b).map(r=>r[0]); }
function emoGrid(more){ const grid=$("#emoGrid"); const list=emoList(); if(!more){ grid.innerHTML=""; emoShown=0; }
  const next=list.slice(emoShown,emoShown+96); next.forEach(e=>{ const b=el("button","emob",e); b.type="button"; b.setAttribute("role","option"); b.setAttribute("aria-label",emoName(e)||"emoji"); b.setAttribute("aria-pressed",String(e===moodE)); b.onclick=()=>{ pickEmo(e); grid.querySelectorAll("[aria-pressed=true]").forEach(x=>x.setAttribute("aria-pressed","false")); b.setAttribute("aria-pressed","true"); }; grid.append(b); }); emoShown+=next.length;
  const old=grid.querySelector(".emomore"); if(old) old.remove();
  if(emoShown<list.length){ const m=el("button","emomore","mostrar mais ("+(list.length-emoShown)+")"); m.type="button"; m.onclick=()=>emoGrid(true); grid.append(m); }
  if(!list.length) grid.append(el("p","muted","nenhum emoji com esse nome. dica: dá pra colar ou digitar um emoji aí em cima.")); }
let emoT=0; $("#emoSearch").addEventListener("input",()=>{ clearTimeout(emoT); emoT=setTimeout(()=>{ emoGrid(); emoCats(); },120); });
$("#moodEdit").onclick=async()=>{ const n=S.now[S.me]||{}; moodE=n.mood_emoji||""; $("#moodText").value=n.mood_text||""; $("#emoSearch").value=""; paintMoodSheet(); openSheet("shMood");
  emoData=await loadEmoji(); paintMoodSheet(); emoCats(); emoGrid(); };
$("#moodSave").onclick=async()=>{ const t=$("#moodText").value.trim(); if(!moodE&&!t){ toast("Escolhe um emoji ou escreve algo"); return; } if(await saveMood(moodE,t)) closeSheets(); };

async function loadChecks(){ const from=new Date(); from.setMonth(from.getMonth()-14); const {data}=await sb.from("day_checks").select("day,user_id").gte("day",ymd(from)); S.checks={}; (data||[]).forEach(c=>{ (S.checks[c.day]=S.checks[c.day]||new Set()).add(c.user_id); }); }
const CI_LABEL={leticia:"sou da bê",bea:"lê é minha"};
function checkStreak(uid){ let n=0; const d=new Date(); if(!(S.checks[ymd(d)]||new Set()).has(uid)) d.setDate(d.getDate()-1); while((S.checks[ymd(d)]||new Set()).has(uid)){ n++; d.setDate(d.getDate()-1); } return n; }
function renderChecks(){
  const today=ymd(new Date()); const set=S.checks[today]||new Set(); const mine=set.has(S.me);
  const btn=$("#checkBtn"), done=$("#ci8Done"); if(btn&&done){ $("#ci8Label").textContent=CI_LABEL[roleOf(S.me)]||"mais um dia com você"; btn.classList.toggle("hidden",mine); done.classList.toggle("hidden",!mine); btn.disabled=false; $("#ciTop").classList.toggle("is-done",mine); }
  const w=$("#whoChecked"); if(w){ w.innerHTML=""; 
    if(set.size>=2) w.append(el("span","ok","✦ dia completo")); const st=checkStreak(S.me); if(st>1) w.append(el("span",null,`🔥 ${st} dias seguidos`)); }
  const m=S.calMonth,y=m.getFullYear(),mo=m.getMonth(); const ct=$("#calTitle"); if(ct) ct.textContent=m.toLocaleDateString("pt-BR",{month:"long"})+" "+y;
  const g=$("#calGrid"); if(g){ g.innerHTML=""; ["D","S","T","Q","Q","S","S"].forEach(x=>g.append(el("div","wd",x)));
    const first=new Date(y,mo,1).getDay(),days=new Date(y,mo+1,0).getDate(); for(let i=0;i<first;i++) g.append(el("div"));
    for(let d=1;d<=days;d++){ const k=`${y}-${pad(mo+1)}-${pad(d)}`; const n=(S.checks[k]||new Set()).size; g.append(el("div","d"+(n>=2?" full":n===1?" half":"")+(k===today?" today":""),String(d))); }
    const c=Object.values(S.checks).filter(s=>s.size>=2).length; const cs=$("#calStat"); if(cs) cs.textContent=c?`${c} ${c===1?"dia completo":"dias completos"} juntas ♥`:"O dia só enche quando as duas dão check."; }
}
$("#calPrev").onclick=()=>{ S.calMonth=new Date(S.calMonth.getFullYear(),S.calMonth.getMonth()-1,1); renderChecks(); };
$("#calNext").onclick=()=>{ S.calMonth=new Date(S.calMonth.getFullYear(),S.calMonth.getMonth()+1,1); renderChecks(); };
$("#calOpen").onclick=()=>{ S.calMonth=new Date(); renderChecks(); openSheet("shCal"); };
/* check-in de 1 toque: grava uma vez por pessoa e por dia (não desfaz, não duplica) */
let ciBusy=false;
$("#checkBtn").onclick=async()=>{ if(ciBusy) return; const today=ymd(new Date()); const set=S.checks[today]=S.checks[today]||new Set(); if(set.has(S.me)){ renderChecks(); return; }
  ciBusy=true; $("#checkBtn").disabled=true;
  try{ const {data:ex}=await sb.from("day_checks").select("day").eq("day",today).eq("user_id",S.me);
    if(!(ex&&ex.length)){ const {error}=await sb.from("day_checks").insert({day:today}); if(error&&!/duplicate|unique/i.test(error.message||"")){ toast("Não salvou. Tenta de novo."); return; } }
    set.add(S.me); try{ window.dispatchEvent(new CustomEvent("bele-checkin",{detail:{day:today}})); }catch(e){}
    try{ navigator.vibrate&&navigator.vibrate([40,30,60]); }catch(e){} toast(set.size>=2?"Mais um dia com você ♥ dia completo!":"Mais um dia com você 🩷"); }
  finally{ ciBusy=false; $("#checkBtn").disabled=false; renderChecks(); try{ if(S.checks[today]&&S.checks[today].has(S.me)) window.heartBurst&&window.heartBurst(); }catch(_){} } };

/* ---- chat ---- */
async function loadMsgs(room){ const {data}=await sb.from("messages").select("*").eq("room",room).order("created_at",{ascending:false}).limit(300); S.msgs[room]=(data||[]).reverse(); renderChat(room); }
function renderChat(room){ const c=$("#chat-"+room); if(!c) return; c.innerHTML=""; const list=S.msgs[room]; if(!list.length) c.append(el("p","empty",room==="hot"?"Ninguém começou ainda… 👀":"Manda o primeiro oi ♥"));
  let lastDay=""; list.forEach(m=>{ const dl=dayLabel(m.created_at); if(dl!==lastDay){ c.append(el("div","dayline","— "+dl+" —")); lastDay=dl; } const b=el("div","bubble"+(m.user_id===S.me?" me":""),m.body); b.append(el("small",null,hhmm(m.created_at))); if(m.user_id===S.me){ b.oncontextmenu=async e=>{ e.preventDefault(); if(confirm("Apagar essa mensagem?")){ await sb.from("messages").delete().eq("id",m.id); S.msgs[room]=S.msgs[room].filter(x=>x.id!==m.id); renderChat(room); } }; } c.append(b); });
  scrollChat(); }
function scrollChat(){ if(S.view==="chat"||S.view==="hot") requestAnimationFrame(()=>{ $("#main").scrollTop=$("#main").scrollHeight; }); }
async function sendMsg(room){ const t=$("#in-"+room); const body=t.value.trim(); if(!body) return; t.value=""; const {data,error}=await sb.from("messages").insert({room,body}).select().single(); if(error){ t.value=body; toast("Não foi"); return; } if(!S.msgs[room].find(x=>x.id===data.id)) S.msgs[room].push(data); renderChat(room); }
$$("[data-send]").forEach(b=>b.onclick=()=>sendMsg(b.dataset.send));
["papo","hot"].forEach(r=>$("#in-"+r).addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.shiftKey&&matchMedia("(pointer:fine)").matches){ e.preventDefault(); sendMsg(r); } }));
function renderBadge(){ const b=$("#chatBadge"); b.textContent=S.unread>9?"9+":S.unread; b.classList.toggle("hidden",!S.unread); }
LOADERS.hot=()=>loadMsgs("hot");

/* ---- só nós ---- */
function lockSeg(){ /* só nós fica sempre aberto */ segOpen=true; }
$("#unlock").onclick=()=>{ segOpen=true; $("#lock").classList.add("hidden"); $("#segBody").classList.remove("hidden"); };
$("#relock").onclick=()=>{ lockSeg(); };

let soloDeck=[],soloI=0;
function soloNext(){ if(soloI>=soloDeck.length){ soloDeck=shuffle(D.SOLO18); soloI=0; } $("#soloText").textContent=soloDeck[soloI]; soloI++; $("#soloCount").textContent=`${soloI} de ${soloDeck.length}`; }
LOADERS.solo=soloNext; $("#soloNext").onclick=soloNext;

/* ---- diário ---- */
const KINDS=[["rosto","meu rosto hoje"],["comi","o que eu comi"],["fui","onde eu fui"],["lembrei","lembrei de você"],["dia","meu dia"]];
let dKind="rosto",dFile=null;
KINDS.forEach(([k,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(k===dKind)); b.onclick=()=>{ dKind=k; $$("#dKinds button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); }; $("#dKinds").append(b); });
$("#dFile").onchange=e=>{ dFile=e.target.files[0]||null; if(dFile) previewInto($("#dPick"),dFile); };
$("#diaryAdd").onclick=()=>{ dFile=null; $("#dFile").value=""; $("#dCap").value=""; resetPick($("#dPick"),"Toca pra escolher ou tirar foto"); openSheet("shDiary"); };
$("#dSave").onclick=async()=>{ if(!dFile&&!$("#dCap").value.trim()){ toast("Coloca uma foto ou legenda"); return; } const b=$("#dSave"); b.disabled=true; b.textContent="Postando…";
  try{ let photo_path=null; if(dFile) photo_path=await uploadPhoto(dFile,"diario"); const {data,error}=await sb.from("diary").insert({kind:dKind,caption:$("#dCap").value.trim(),photo_path}).select().single(); if(error) throw error; if(!S.diary.find(x=>x.id===data.id)) S.diary.unshift(data); closeSheets(); renderDiary(); try{ window.heartBurst&&window.heartBurst(); }catch(_){} try{ window.BeleAct&&window.BeleAct.log("diario","escreveu no diário","diario:"+data.id); }catch(_){} }
  catch(e){ toast("Não postou. Tenta de novo."); } finally{ b.disabled=false; b.textContent="Postar"; } };
LOADERS.diario=async()=>{ $("#diaryList").innerHTML='<div class="spinner"></div>'; const {data}=await sb.from("diary").select("*").order("created_at",{ascending:false}).limit(150); S.diary=data||[]; renderDiary(); };
async function renderDiary(){ const box=$("#diaryList"); await signed(S.diary.map(x=>x.photo_path)); box.innerHTML=""; if(!S.diary.length){ box.append(el("p","empty","Nada ainda. Posta a primeira foto do dia ✦")); return; }
  let last=""; S.diary.forEach(x=>{ const lab=dayLabel(x.created_at); if(lab!==last){ box.append(el("h3","day-h","✦ "+lab)); last=lab; } const p=el("article","polaroid");
    if(x.photo_path){ const img=el("img"); img.loading="lazy"; img.alt=x.caption||"foto"; img.src=S.urls[x.photo_path]||""; img.onclick=()=>openLight(S.urls[x.photo_path],x.caption,x.user_id===S.me?()=>delRow("diary",x,S.diary,renderDiary):null); p.append(img); }
    const meta=el("div","meta"); meta.append(el("span","kind",(KINDS.find(k=>k[0]===x.kind)||[0,x.kind])[1])); meta.append(el("span",null,`${nameOf(x.user_id)} · ${hhmm(x.created_at)}`)); p.append(meta);
    if(x.caption) p.append(el("p","cap",x.caption)); if(x.user_id===S.me){ const d=el("button","del","apagar"); d.onclick=()=>delRow("diary",x,S.diary,renderDiary); p.append(d); } box.append(p); }); }
async function delRow(table,x,arr,rerender){ if(!confirm("Apagar?")) return; await sb.from(table).delete().eq("id",x.id); if(x.photo_path) await sb.storage.from("fotos").remove([x.photo_path]); const i=arr.findIndex(y=>y.id===x.id); if(i>=0) arr.splice(i,1); closeLight(); rerender(); }

/* ---- recados ---- */
LOADERS.recados=async()=>{ const {data}=await sb.from("notes").select("*").order("created_at",{ascending:false}).limit(200); S.notes=data||[]; renderNotes(); };
function renderNotes(){ const box=$("#noteList"); box.innerHTML=""; if(!S.notes.length){ box.append(el("p","empty","Nenhum recadinho ainda.")); return; }
  S.notes.forEach(n=>{ const c=el("article","note"); c.append(el("p",null,n.body)); const m=el("div","meta"); m.append(el("span",null,`${nameOf(n.user_id)} · ${ago(n.created_at)}`)); if(n.user_id===S.me){ const d=el("button",null,"apagar"); d.onclick=()=>delRow("notes",n,S.notes,renderNotes); m.append(d); } c.append(m); box.append(c); }); }
$("#noteSend").onclick=async()=>{ const body=$("#noteText").value.trim(); if(!body) return; const {data,error}=await sb.from("notes").insert({body}).select().single(); if(error){ toast("Não foi"); return; } $("#noteText").value=""; if(!S.notes.find(x=>x.id===data.id)) S.notes.unshift(data); renderNotes(); };

/* ---- cartinhas ---- */
let cartMode="pramim";
$$("#cartSeg button").forEach(b=>b.onclick=()=>{ cartMode=b.dataset.v; $$("#cartSeg button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); renderCartas(); });
LOADERS.cartas=async()=>{ const {data}=await sb.from("letters").select("*").order("created_at",{ascending:false}); S.letters=data||[]; renderCartas(); };
let lMood=D.MOODS[0];
function renderCartas(){ const box=$("#cartBody"); box.innerHTML="";
  if(cartMode==="pramim"){ const list=S.letters.filter(l=>l.user_id!==S.me); if(!list.length){ box.append(el("p","empty",`Nenhuma cartinha de ${nameOf(S.partner)} ainda. Quando chegar, ela aparece aqui fechadinha ✉`)); return; }
    const g=el("div","envs"); list.forEach(l=>{ const b=el("button","env"+(l.opened_at?" read":"")); b.append(el("span","seal",l.opened_at?"♡":"♥")); b.append(el("small",null,"abra quando estiver")); b.append(el("b",null,l.mood)); b.onclick=()=>openLetter(l); g.append(b); }); box.append(g); return; }
  if(cartMode==="minhas"){ const list=S.letters.filter(l=>l.user_id===S.me); if(!list.length){ box.append(el("p","empty","Você ainda não escreveu nenhuma.")); return; }
    list.forEach(l=>{ const r=el("div","item"); const t=el("div"); t.append(el("div","t",`abra quando estiver ${l.mood}`)); t.append(el("div","s",(l.title?l.title+" · ":"")+(l.opened_at?`lida ${ago(l.opened_at)}`:"ainda fechada"))); r.append(el("span","ck",l.opened_at?"✓":"")); r.append(t); const x=el("button","x","apagar"); x.onclick=()=>delRow("letters",l,S.letters,renderCartas); r.append(x); r.onclick=e=>{ if(e.target!==x) openLetter(l,true); }; box.append(r); }); return; }
  const wrap=el("div","box"); wrap.append(el("div","label","abra quando estiver…")); const ch=el("div","chips"); D.MOODS.forEach(m=>{ const b=el("button",null,m); b.setAttribute("aria-pressed",String(m===lMood)); b.onclick=()=>{ lMood=m; $("#lMoodOther").value=""; renderCartas(); }; ch.append(b); }); wrap.append(ch);
  const o=el("input"); o.id="lMoodOther"; o.placeholder="ou escreve outro: com vontade de…"; o.maxLength=40; o.style.marginTop="10px"; wrap.append(o);
  const ti=el("input"); ti.id="lTitleIn"; ti.placeholder="Título (opcional)"; ti.maxLength=60; ti.style.marginTop="10px"; wrap.append(ti);
  const ta=el("textarea"); ta.id="lBodyIn"; ta.placeholder="Escreve com carinho…"; ta.maxLength=4000; ta.style.marginTop="10px"; ta.style.minHeight="180px"; wrap.append(ta);
  const sv=el("button","btn primary block","Lacrar e guardar ✉"); sv.style.marginTop="12px"; sv.onclick=async()=>{ const body=ta.value.trim(); if(!body){ toast("Escreve a cartinha"); return; } const mood=o.value.trim()||lMood; const {data,error}=await sb.from("letters").insert({mood,title:ti.value.trim(),body}).select().single(); if(error){ toast("Não salvou"); return; } if(!S.letters.find(x=>x.id===data.id)) S.letters.unshift(data); toast("Cartinha guardada ✉"); cartMode="minhas"; $$("#cartSeg button").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v==="minhas"))); renderCartas(); }; wrap.append(sv); box.append(wrap); }
async function openLetter(l,own){ $("#lMood").textContent="abra quando estiver "+l.mood; $("#lTitle").textContent=l.title||"pra você"; $("#lBody").textContent=l.body; $("#lFrom").textContent="com amor, "+nameOf(l.user_id)+" · "+new Date(l.created_at).toLocaleDateString("pt-BR"); openSheet("shLetter");
  if(!own&&!l.opened_at){ const at=new Date().toISOString(); const {error}=await sb.from("letters").update({opened_at:at}).eq("id",l.id); if(!error){ l.opened_at=at; renderCartas(); } } }

/* ---- álbuns ---- */
let alKind="juntas",alFile=null;
$$("[data-album-add]").forEach(b=>b.onclick=()=>{ alKind=b.dataset.albumAdd; alFile=null; $("#alFile").value=""; $("#alCap").value=""; $("#alTitle").textContent=alKind==="criancas"?"foto de infância":"foto nossa"; resetPick($("#aPick"),"Toca pra escolher a foto"); openSheet("shAlbum"); });
$("#alFile").onchange=e=>{ alFile=e.target.files[0]||null; if(alFile) previewInto($("#aPick"),alFile); };
$("#alSave").onclick=async()=>{ if(!alFile){ toast("Escolhe a foto"); return; } const b=$("#alSave"); b.disabled=true; b.textContent="Guardando…";
  try{ const photo_path=await uploadPhoto(alFile,"album"); const {data,error}=await sb.from("album").insert({photo_path,caption:$("#alCap").value.trim(),kind:alKind}).select().single(); if(error) throw error; if(!S.album.find(x=>x.id===data.id)) S.album.unshift(data); closeSheets(); renderAlbums(); }
  catch(e){ toast("Não guardou. Tenta de novo."); } finally{ b.disabled=false; b.textContent="Guardar"; } };
async function loadAlbum(){ if(loaded._album) return renderAlbums(); loaded._album=true; const {data}=await sb.from("album").select("*").order("created_at",{ascending:false}); S.album=data||[]; renderAlbums(); }
LOADERS.juntas=loadAlbum; LOADERS.criancas=loadAlbum;
async function renderAlbums(){ await signed(S.album.map(x=>x.photo_path)); ["juntas","criancas"].forEach(k=>{ const g=$("#album-"+k); g.innerHTML=""; const list=S.album.filter(x=>(x.kind||"juntas")===k);
  if(!list.length){ g.style.display="block"; g.append(el("p","empty",k==="criancas"?"As fotinhas de quando vocês eram pequenas moram aqui 🧸":"As fotos de vocês duas juntas moram aqui ♥")); return; } g.style.display="";
  list.forEach(x=>{ const t=el("button","thumb"); const img=el("img"); img.loading="lazy"; img.alt=x.caption||"foto"; img.src=S.urls[x.photo_path]||""; t.append(img); t.onclick=()=>openLight(S.urls[x.photo_path],x.caption,x.user_id===S.me?()=>delRow("album",x,S.album,renderAlbums):null); g.append(t); }); }); }

/* ---- memória aleatória ---- */
let mFile=null,lastMem=null;
LOADERS["memoria-al"]=async()=>{ const {data}=await sb.from("memories").select("*").order("created_at",{ascending:false}); S.mem=data||[]; renderMemCount(); };
function renderMemCount(){ $("#memCount").textContent=S.mem.length?`${S.mem.length} ${S.mem.length===1?"lembrança guardada":"lembranças guardadas"} ✦`:"Ainda não tem nenhuma. Guarda prints, fotos do começo, piadas internas…"; }
$("#memDraw").onclick=async()=>{ const box=$("#memShow"); if(!S.mem.length){ toast("Guarda uma lembrança primeiro"); return; } let pick; do{ pick=S.mem[Math.floor(Math.random()*S.mem.length)]; }while(S.mem.length>1&&pick===lastMem); lastMem=pick;
  if(pick.photo_path) await signed([pick.photo_path]); box.innerHTML=""; const c=el("div","memcard"); if(pick.photo_path){ const i=el("img"); i.src=S.urls[pick.photo_path]||""; i.alt=pick.caption||"lembrança"; i.onclick=()=>openLight(S.urls[pick.photo_path],pick.caption,null); c.append(i); } if(pick.caption) c.append(el("p",null,pick.caption)); const s=el("small",null,`guardada por ${nameOf(pick.user_id)} · ${new Date(pick.created_at).toLocaleDateString("pt-BR")}`); c.append(s);
  if(pick.user_id===S.me){ const d=el("button","link","apagar essa"); d.style.color="var(--rose)"; d.onclick=async()=>{ await delRow("memories",pick,S.mem,()=>{ box.innerHTML=""; renderMemCount(); }); }; c.append(d); } box.append(c); };
$("#memAdd").onclick=()=>{ mFile=null; $("#mFile").value=""; $("#mCap").value=""; resetPick($("#mPick"),"Toca pra escolher um print ou foto (opcional)"); openSheet("shMem"); };
$("#mFile").onchange=e=>{ mFile=e.target.files[0]||null; if(mFile) previewInto($("#mPick"),mFile); };
$("#mSave").onclick=async()=>{ const caption=$("#mCap").value.trim(); if(!mFile&&!caption){ toast("Coloca uma foto ou escreve"); return; } const b=$("#mSave"); b.disabled=true; b.textContent="Guardando…";
  try{ let photo_path=null; if(mFile) photo_path=await uploadPhoto(mFile,"memorias"); const {data,error}=await sb.from("memories").insert({photo_path,caption}).select().single(); if(error) throw error; S.mem.unshift(data); closeSheets(); renderMemCount(); toast("Lembrança guardada 🎁"); }
  catch(e){ toast("Não guardou"); } finally{ b.disabled=false; b.textContent="Guardar"; } };

/* ---- queremos ---- */
const LISTK=[["filme","Filmes","Qual filme?"],["serie","Séries","Qual série?"],["livro","Livros","Qual livro?"],["show","Shows","Qual show?"],["cidade","Cidades","Qual cidade?"],["outro","Outros","O que vocês querem fazer?"]];
let listKind="filme";
LISTK.forEach(([k,l])=>{ const b=el("button",null,l); b.dataset.v=k; b.setAttribute("aria-pressed",String(k===listKind)); b.onclick=()=>{ listKind=k; $$("#listSeg button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); renderList(); }; $("#listSeg").append(b); });
async function loadPlans(){ if(loaded._plans) return; loaded._plans=true; const {data}=await sb.from("plans").select("*").order("created_at",{ascending:true}); S.plans=data||[]; }
LOADERS.listas=async()=>{ await loadPlans(); renderList(); };
function renderList(){ $("#listTitle").placeholder=LISTK.find(x=>x[0]===listKind)[2]; const box=$("#listBody"); box.innerHTML=""; const list=S.plans.filter(p=>p.kind===listKind).sort((a,b)=>a.done-b.done); if(!list.length){ box.append(el("p","empty","Nada nessa lista ainda.")); return; }
  list.forEach(p=>{ const r=el("div","item"+(p.done?" done":"")); const ck=el("button","ck",p.done?"✓":""); ck.setAttribute("aria-label","marcar"); ck.onclick=async()=>{ const {error}=await sb.from("plans").update({done:!p.done}).eq("id",p.id); if(!error){ p.done=!p.done; renderList(); if(p.done) toast("Feito juntas ♥"); } }; const t=el("div"); t.append(el("div","t",p.title)); t.append(el("div","s",(p.detail?p.detail+" · ":"")+"ideia de "+nameOf(p.user_id))); r.append(ck,t); if(p.user_id===S.me){ const x=el("button","x","apagar"); x.onclick=()=>delRow("plans",p,S.plans,renderList); r.append(x); } box.append(r); }); }
$("#listAdd").onclick=async()=>{ const title=$("#listTitle").value.trim(); if(!title) return; const {data,error}=await sb.from("plans").insert({kind:listKind,title,detail:$("#listDetail").value.trim()}).select().single(); if(error){ toast("Não salvou"); return; } $("#listTitle").value=""; $("#listDetail").value=""; if(!S.plans.find(x=>x.id===data.id)) S.plans.push(data); renderList(); };

/* ---- livros & músicas ---- */
let culMode="agora";
$$("#culSeg button").forEach(b=>b.onclick=()=>{ culMode=b.dataset.v; $$("#culSeg button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); renderCultura(); });
LOADERS.cultura=async()=>{ const {data}=await sb.from("culture").select("*").order("created_at",{ascending:false}); S.culture=data||[]; renderCultura(); };
const CATS=[["livro","📚 livro"],["filme","🎬 filme"],["serie","📺 série"],["musica","🎵 música"],["pessoa","⭐ pessoa"],["frase","💬 frase"],["outro","✦ outro"]];
function renderNow(){ if(S.view!=="cultura"||culMode!=="agora") return; renderCultura(); }
function field(ph,max,type){ const i=el(type==="ta"?"textarea":"input"); i.placeholder=ph; i.maxLength=max||120; i.style.marginTop="8px"; if(type==="ta") i.style.minHeight="70px"; return i; }
function catPicker(cur,onPick){ const c=el("div","chips"); CATS.forEach(([k,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(k===cur.v)); b.onclick=()=>{ cur.v=k; [...c.children].forEach(x=>x.setAttribute("aria-pressed",String(x===b))); onPick&&onPick(k); }; c.append(b); }); return c; }
function starPicker(cur){ const w=el("div","starpick row"); w.style.gap="0"; for(let i=1;i<=5;i++){ const b=el("button",null,"★"); b.onclick=()=>{ cur.v=i; [...w.children].forEach((x,j)=>x.classList.toggle("on",j<i)); }; w.append(b); } return w; }
async function addCulture(row){ const {data,error}=await sb.from("culture").insert(row).select().single(); if(error){ toast("Não salvou"); return false; } if(!S.culture.find(x=>x.id===data.id)) S.culture.unshift(data); renderCultura(); return true; }
function culItem(x,extra){ const r=el("div","item"+(x.status==="feito"?" done":"")); const t=el("div"); if(x.photo_path){ const im=el("img"); im.alt=x.title||"foto"; im.style.cssText="width:100%;max-width:260px;display:block;border:3px solid var(--pink);margin-bottom:8px;cursor:zoom-in"; const setSrc=()=>{ im.src=S.urls[x.photo_path]||""; }; if(S.urls[x.photo_path]) setSrc(); else signed([x.photo_path]).then(setSrc); im.onclick=()=>openLight(S.urls[x.photo_path],x.title); t.append(im); } const title=el("div","t",x.title+(x.by_text?" — "+x.by_text:"")); t.append(title); const sub=[]; if(x.rating) sub.push("★".repeat(x.rating)+"☆".repeat(5-x.rating)); if(x.status&&x.status!=="feito") sub.push(x.status); if(x.note) sub.push(x.note); if(sub.length) t.append(el("div","s",sub.join(" · ")));
  if(x.link){ const a=el("a","link","abrir link ↗"); a.href=x.link; a.target="_blank"; a.rel="noopener"; t.append(a); } if(extra) extra(r,t); r.append(t); if(x.user_id===S.me){ const d=el("button","x","apagar"); d.onclick=()=>delRow("culture",x,S.culture,renderCultura); r.append(d); } return r; }
function renderCultura(){ const box=$("#culBody"); box.innerHTML="";
  if(culMode==="agora"){ const b=el("div","box"); b.append(el("div","label","agora")); const g=el("div","nowgrid"); [S.me,S.partner].filter(Boolean).forEach(id=>{ const n=S.now[id]||{}; const col=el("div","nowcol"); const h=el("h4"); h.append(avatarImg(id)); h.append(document.createTextNode(nameOf(id))); col.append(h); [["lendo",n.book,n.book_author],["ouvindo",n.song,n.song_artist]].forEach(([k,v,a])=>{ const it=el("div","nowitem"); it.append(el("div","k",k)); const vv=el("div","v",v||"—"); if(a) vv.append(el("i",null,a)); it.append(vv); col.append(it); }); g.append(col); }); b.append(g);
    const e=el("button","btn sm","Atualizar o meu"); e.onclick=()=>{ const n=S.now[S.me]||{}; $("#nBook").value=n.book||""; $("#nBookA").value=n.book_author||""; $("#nSong").value=n.song||""; $("#nSongA").value=n.song_artist||""; openSheet("shNow"); }; b.append(e); box.append(b); return; }
  if(culMode==="estante"||culMode==="disco"){ const isB=culMode==="estante"; const f=el("div","box"); f.append(el("div","label",isB?"adicionar livro":"adicionar música")); const ti=field(isB?"Título do livro":"Música, álbum ou produção"), by=field(isB?"Autora ou autor":"Artista"); f.append(ti,by);
    const status={v:isB?"lendo":"ouvindo"}; const sc=el("div","chips"); sc.style.marginTop="10px"; (isB?["lendo","lido","quero ler"]:["ouvindo","favorita","minha produção","indico"]).forEach(s=>{ const b=el("button",null,s); b.setAttribute("aria-pressed",String(s===status.v)); b.onclick=()=>{ status.v=s; [...sc.children].forEach(x=>x.setAttribute("aria-pressed",String(x===b))); }; sc.append(b); }); f.append(sc);
    const rating={v:0}; if(isB){ const l=el("div","muted","nota"); l.style.marginTop="10px"; f.append(l,starPicker(rating)); }
    const note=field(isB?"Resenha curtinha":"Por que essa?",240,"ta"), link=field(isB?"Link do TikTok (opcional)":"Link (Spotify, YouTube…)",300); f.append(note,link);
    const sv=el("button","btn primary block","Guardar"); sv.style.marginTop="10px"; sv.onclick=async()=>{ if(!ti.value.trim()) return; await addCulture({section:culMode,title:ti.value.trim(),by_text:by.value.trim(),status:status.v,rating:rating.v,note:note.value.trim(),link:link.value.trim()}); }; f.append(sv); box.append(f);
    const list=S.culture.filter(x=>x.section===culMode); if(!list.length){ box.append(el("p","empty",isB?"A estante tá vazia. Bora encher 📚":"A discoteca tá em silêncio 🎸")); return; }
    list.forEach(x=>box.append(culItem(x,(r,t)=>{ t.prepend(el("div","s",nameOf(x.user_id))); }))); return; }
  if(culMode==="fav"){ const f=el("div","box"); f.append(el("div","label","meus favoritos")); const cat={v:"livro"}; f.append(catPicker(cat)); const ti=field("Título ou a frase",300), by=field("De quem (autora, artista, pessoa)"); const pk=el("div","pick"); pk.style.cssText="margin-top:10px;min-height:90px"; pk.append(el("span",null,"📸 foto (opcional)")); let fFile=null; const fi=el("input"); fi.type="file"; fi.accept="image/*"; fi.onchange=e=>{ fFile=e.target.files[0]||null; if(fFile) previewInto(pk,fFile); }; pk.append(fi); f.append(ti,by,pk); const sv=el("button","btn primary block","Adicionar favorito"); sv.style.marginTop="10px"; sv.onclick=async()=>{ if(!ti.value.trim()&&!fFile) return; sv.disabled=true; sv.textContent="Guardando…"; try{ let photo_path=null; if(fFile) photo_path=await uploadPhoto(fFile,"favoritos"); await addCulture({section:"fav",cat:cat.v,title:ti.value.trim()||"📸",by_text:by.value.trim(),photo_path}); }catch(e){ toast("Não salvou a foto"); } finally{ sv.disabled=false; sv.textContent="Adicionar favorito"; } }; f.append(sv); box.append(f);
    [S.me,S.partner].filter(Boolean).forEach(id=>{ const b=el("div","box"); const h=el("div","label","favoritos de "+nameOf(id)); b.append(h); const mine=S.culture.filter(x=>x.section==="fav"&&x.user_id===id); if(!mine.length) b.append(el("p","muted","Nada ainda.")); CATS.forEach(([k,l])=>{ const items=mine.filter(x=>x.cat===k); if(!items.length) return; b.append(el("div","s",l)); items.forEach(x=>b.append(culItem(x))); }); box.append(b); }); return; }
  if(culMode==="indica"){ const f=el("div","box"); f.append(el("div","label",`indicar pra ${nameOf(S.partner)}`)); const cat={v:"livro"}; f.append(catPicker(cat)); const ti=field("Título"), by=field("De quem"), note=field("Por que você acha que ela vai amar?",240,"ta"), link=field("Link (opcional)",300); f.append(ti,by,note,link); const sv=el("button","btn primary block","Indicar ✦"); sv.style.marginTop="10px"; sv.onclick=async()=>{ if(!ti.value.trim()) return; await addCulture({section:"indica",cat:cat.v,title:ti.value.trim(),by_text:by.value.trim(),note:note.value.trim(),link:link.value.trim()}); }; f.append(sv); box.append(f);
    const forMe=S.culture.filter(x=>x.section==="indica"&&x.user_id!==S.me), mine=S.culture.filter(x=>x.section==="indica"&&x.user_id===S.me);
    const b1=el("div","box"); b1.append(el("div","label","pra mim")); if(!forMe.length) b1.append(el("p","muted","Nenhuma indicação ainda.")); forMe.forEach(x=>b1.append(culItem(x,(r,t)=>{ const ck=el("button","ck",x.status==="feito"?"✓":""); ck.onclick=async()=>{ const ns=x.status==="feito"?"":"feito"; const {error}=await sb.from("culture").update({status:ns}).eq("id",x.id); if(!error){ x.status=ns; renderCultura(); if(ns) toast("Conferido ✦"); } }; r.append(ck); t.prepend(el("div","s",(CATS.find(c=>c[0]===x.cat)||["",""])[1])); }))); box.append(b1);
    const b2=el("div","box"); b2.append(el("div","label","que eu indiquei")); if(!mine.length) b2.append(el("p","muted","Você ainda não indicou nada.")); mine.forEach(x=>b2.append(culItem(x,(r,t)=>{ t.prepend(el("div","s",(CATS.find(c=>c[0]===x.cat)||["",""])[1]+(x.status==="feito"?" · ela já conferiu ✓":""))); }))); box.append(b2); }
}
$("#nSave").onclick=async()=>{ const row={...(S.now[S.me]||{}),user_id:S.me,book:$("#nBook").value.trim(),book_author:$("#nBookA").value.trim(),song:$("#nSong").value.trim(),song_artist:$("#nSongA").value.trim(),updated_at:new Date().toISOString()}; const {error}=await sb.from("now_status").upsert(row); if(error){ toast("Não salvou"); return; } S.now[S.me]=row; closeSheets(); renderCultura(); };

/* ---- vídeos ---- */
function ytId(u){ try{ const url=new URL(u.trim()); if(url.hostname.includes("youtu.be")) return url.pathname.slice(1).split("/")[0]; if(url.searchParams.get("v")) return url.searchParams.get("v"); const m=url.pathname.match(/\/(shorts|embed|live)\/([^/?]+)/); if(m) return m[2]; }catch(e){} return null; }
LOADERS.youtube=async()=>{ const {data}=await sb.from("links").select("*").order("created_at",{ascending:false}); S.links=data||[]; renderLinks(); };
function renderLinks(){ const box=$("#ytList"); box.innerHTML=""; if(!S.links.length){ box.append(el("p","empty","Nenhum vídeo ainda. Cola o primeiro ▶")); return; }
  S.links.forEach(l=>{ const id=ytId(l.url); const c=el("button","yt"); if(id){ const i=el("img"); i.src=`https://i.ytimg.com/vi/${id}/hqdefault.jpg`; i.alt="vídeo"; i.loading="lazy"; c.append(i); } const d=el("div","c"); if(l.note) d.append(el("div",null,l.note)); d.append(el("div","muted",`${nameOf(l.user_id)} · ${ago(l.created_at)}`)); c.append(d);
    c.onclick=()=>{ const f=$("#vFrame"); f.innerHTML=""; if(id){ const ifr=el("iframe"); ifr.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`; ifr.allow="autoplay; encrypted-media; picture-in-picture; fullscreen"; ifr.allowFullscreen=true; ifr.title="vídeo"; f.append(ifr); } else f.append(el("p","empty","Esse link não é do YouTube, abre direto.")); $("#vNote").textContent=l.note||""; $("#vOpen").href=l.url; openSheet("shVideo"); };
    box.append(c); if(l.user_id===S.me){ const x=el("button","link","apagar esse"); x.style.margin="-10px 0 18px"; x.onclick=()=>delRow("links",l,S.links,renderLinks); box.append(x); } }); }
$("#ytAdd").onclick=async()=>{ const url=$("#ytUrl").value.trim(); if(!url) return; if(!/^https?:\/\//.test(url)){ toast("Cola o link completo"); return; } const {data,error}=await sb.from("links").insert({url,note:$("#ytNote").value.trim()}).select().single(); if(error){ toast("Não salvou"); return; } $("#ytUrl").value=""; $("#ytNote").value=""; if(!S.links.find(x=>x.id===data.id)) S.links.unshift(data); renderLinks(); };

/* ---- gerador de date ---- */
const DK=[["assistir","🎬 pra assistir"],["comer","🍕 pra comer ou beber"],["fazer","✦ pra fazer"]];
let dateResult=null;
LOADERS.date=async()=>{ await loadPlans(); const {data}=await sb.from("date_options").select("*").order("created_at",{ascending:true}); S.dateOpts=data||[]; renderDate(); };
function datePool(k){ let p=S.dateOpts.filter(o=>o.kind===k).map(o=>o.body); if(k==="assistir") p=p.concat(S.plans.filter(x=>(x.kind==="filme"||x.kind==="serie")&&!x.done).map(x=>x.title)); return p; }
function renderDate(){ const sl=$("#dateSlot"); sl.innerHTML=""; DK.forEach(([k,l])=>{ const r=el("div","r"); r.append(el("span","k",l.split(" ").slice(1).join(" "))); const v=el("span","v",dateResult?dateResult[k]:"?"); v.id="slot-"+k; r.append(v); sl.append(r); });
  const cols=$("#dateCols"); cols.innerHTML=""; DK.forEach(([k,l])=>{ const b=el("div","box"); b.append(el("div","label",l)); const ch=el("div","chips"); S.dateOpts.filter(o=>o.kind===k).forEach(o=>{ const s=el("span","opt"); const x=el("button",null,o.body+(o.user_id===S.me?"  ×":"")); x.onclick=async()=>{ if(o.user_id!==S.me) return; await sb.from("date_options").delete().eq("id",o.id); S.dateOpts=S.dateOpts.filter(y=>y.id!==o.id); renderDate(); }; s.append(x); ch.append(s); });
    if(k==="assistir"){ S.plans.filter(x=>(x.kind==="filme"||x.kind==="serie")&&!x.done).forEach(p=>{ const x=el("button",null,"🎬 "+p.title); x.disabled=true; x.title="vem da lista Queremos"; ch.append(x); }); }
    b.append(ch); const row=el("div","row"); row.style.marginTop="10px"; const i=el("input"); i.placeholder="Adicionar opção"; i.maxLength=60; const add=el("button","btn sm","+"); add.onclick=async()=>{ const body=i.value.trim(); if(!body) return; const {data,error}=await sb.from("date_options").insert({kind:k,body}).select().single(); if(error){ toast("Não salvou"); return; } S.dateOpts.push(data); renderDate(); }; row.append(i,add); b.append(row);
    if(!S.dateOpts.some(o=>o.kind===k)){ const sg=el("button","link","usar sugestões"); sg.style.marginTop="10px"; sg.onclick=async()=>{ const rows=D.DATE_SUGGEST[k].map(body=>({kind:k,body})); const {data,error}=await sb.from("date_options").insert(rows).select(); if(!error){ S.dateOpts=S.dateOpts.concat(data); renderDate(); } }; b.append(sg); }
    cols.append(b); }); }
$("#dateSpin").onclick=()=>{ const pools={}; for(const [k] of DK){ pools[k]=datePool(k); if(!pools[k].length){ toast("Coloca opções nas três colunas"); return; } } const final={}; DK.forEach(([k])=>final[k]=pools[k][Math.floor(Math.random()*pools[k].length)]);
  let n=0; const b=$("#dateSpin"); b.disabled=true; const iv=setInterval(()=>{ DK.forEach(([k])=>{ const v=$("#slot-"+k); if(v) v.textContent=pools[k][Math.floor(Math.random()*pools[k].length)]; }); if(++n>14){ clearInterval(iv); dateResult=final; DK.forEach(([k])=>{ const v=$("#slot-"+k); if(v) v.textContent=final[k]; }); b.disabled=false; b.textContent="🎲 Sortear de novo"; toast("Date marcado ♥"); } },90); };

/* ---- desenho ---- */
const COLORS=["#ff5fa2","#ff9ecb","#0a0508","#9d8df1","#6fd3a8","#ffd166","#7fc8ff","#8a2e5a"];
const PROMPTS=["desenha metade de um rosto, a outra completa","um lugar onde vocês queriam estar agora","começa um bicho, a outra termina","o Cacá e o Beto do seu jeito","o nosso primeiro encontro","uma casa nossa","desenha a outra com cinco traços","um céu, e a outra coloca o que tem nele"];
let penColor=null,penSize=4,cur=null;
const cv=$("#canvas"), cx=cv.getContext("2d");
function sizeCanvas(){ const w=$("#cWrap").clientWidth; if(!w) return; const dpr=window.devicePixelRatio||1; cv.width=Math.round(w*dpr); cv.height=Math.round(w*dpr); redraw(); }
window.addEventListener("resize",()=>{ if(S.view==="desenho") sizeCanvas(); });
function drawStroke(s){ const W=cv.width,p=s.points; if(!p||!p.length) return; cx.strokeStyle=s.color; cx.fillStyle=s.color; cx.lineWidth=s.width*W/400; cx.lineCap="round"; cx.lineJoin="round"; if(p.length===1){ cx.beginPath(); cx.arc(p[0][0]*W,p[0][1]*W,cx.lineWidth/2,0,Math.PI*2); cx.fill(); return; } cx.beginPath(); cx.moveTo(p[0][0]*W,p[0][1]*W); for(let i=1;i<p.length-1;i++){ cx.quadraticCurveTo(p[i][0]*W,p[i][1]*W,(p[i][0]+p[i+1][0])/2*W,(p[i][1]+p[i+1][1])/2*W); } const l=p[p.length-1]; cx.lineTo(l[0]*W,l[1]*W); cx.stroke(); }
function redraw(){ cx.fillStyle="#fff"; cx.fillRect(0,0,cv.width,cv.height); S.strokes.forEach(drawStroke); if(cur) drawStroke(cur); }
function ptOf(e){ const r=cv.getBoundingClientRect(); return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.width))].map(v=>Math.round(v*10000)/10000); }
cv.addEventListener("pointerdown",e=>{ if(!S.board) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); cur={color:penColor||colorOf(S.me),width:penSize,points:[ptOf(e)]}; redraw(); });
cv.addEventListener("pointermove",e=>{ if(!cur) return; e.preventDefault(); const p=ptOf(e),l=cur.points[cur.points.length-1]; if(Math.hypot(p[0]-l[0],p[1]-l[1])>.003){ cur.points.push(p); redraw(); } });
async function endStroke(){ if(!cur) return; const s=cur; cur=null; if(s.points.length>900) s.points=s.points.filter((_,i)=>i%2===0); const tmp={...s,id:"tmp"+Date.now(),user_id:S.me}; S.strokes.push(tmp); redraw(); const {data,error}=await sb.from("strokes").insert({board_id:S.board,color:s.color,width:s.width,points:s.points}).select().single(); const i=S.strokes.indexOf(tmp); if(error){ S.strokes.splice(i,1); redraw(); toast("Traço não salvou"); return; } if(S.strokes.find(x=>x.id===data.id)) S.strokes.splice(i,1); else S.strokes[i]=data; }
cv.addEventListener("pointerup",endStroke); cv.addEventListener("pointercancel",endStroke);
function buildTools(){ const sw=$("#swatches"); sw.innerHTML=""; COLORS.forEach(c=>{ const b=el("button","sw"); b.style.background=c; b.setAttribute("aria-label","cor"); b.setAttribute("aria-pressed",String(c===(penColor||colorOf(S.me)))); b.onclick=()=>{ penColor=c; buildTools(); }; sw.append(b); }); const sz=$("#sizes"); sz.innerHTML=""; [2,4,9].forEach(n=>{ const b=el("button"); b.setAttribute("aria-label","espessura"); b.setAttribute("aria-pressed",String(n===penSize)); const i=el("i"); i.style.width=i.style.height=(n+3)+"px"; b.append(i); b.onclick=()=>{ penSize=n; buildTools(); }; sz.append(b); }); }
LOADERS.desenho=async()=>{ buildTools(); const {data}=await sb.from("boards").select("*").order("created_at",{ascending:false}); S.boards=data||[]; if(!S.boards.length){ await newBoard(); return; } renderBoardSel(); await openBoard(S.boards[0].id); };
function renderBoardSel(){ const s=$("#boardSel"); s.innerHTML=""; S.boards.forEach(b=>{ const o=el("option",null,`${new Date(b.created_at).toLocaleDateString("pt-BR",{day:"numeric",month:"short"})}${b.title?" · "+b.title:""}`); o.value=b.id; s.append(o); }); if(S.board) s.value=S.board; }
$("#boardSel").onchange=e=>openBoard(e.target.value);
async function openBoard(id){ S.board=id; const b=S.boards.find(x=>x.id===id); $("#boardPrompt").textContent=b&&b.title?b.title:""; const {data}=await sb.from("strokes").select("*").eq("board_id",id).order("created_at",{ascending:true}); S.strokes=data||[]; sizeCanvas(); }
async function newBoard(){ const title=PROMPTS[Math.floor(Math.random()*PROMPTS.length)]; const {data,error}=await sb.from("boards").insert({title}).select().single(); if(error){ toast("Não criou a folha"); return; } if(!S.boards.find(x=>x.id===data.id)) S.boards.unshift(data); renderBoardSel(); await openBoard(data.id); }
$("#boardNew").onclick=newBoard;
$("#undo").onclick=async()=>{ const mine=[...S.strokes].reverse().find(s=>s.user_id===S.me&&!String(s.id).startsWith("tmp")); if(!mine) return; await sb.from("strokes").delete().eq("id",mine.id); S.strokes=S.strokes.filter(s=>s.id!==mine.id); redraw(); };

/* ---- fantasminha ---- */
const BOO_ACTS=[["💃","dançar"],["😱","susto"],["🌷","flor"],["🙈","esconder"],["🐶","cachorros"]];
const BOO_LBL={"dançar":"Dançar","susto":"Dar um susto","flor":"Trazer uma flor","esconder":"Brincar de esconder","cachorros":"Brincar com o Cacá e o Beto"};
BOO_ACTS.forEach(([ic,a])=>{ const b=el("button","tile"); b.append(el("span","ic",ic)); b.append(el("b",null,BOO_LBL[a])); b.onclick=()=>{ closeSheets(); window.BeleScene.booAction(a); }; $("#booActs").append(b); });
window.addEventListener("bele-boo",()=>openSheet("shBoo"));

/* ---- tempo real ---- */
function upsertArr(arr,row,front){ const i=arr.findIndex(x=>x.id===row.id); if(i>=0) arr[i]=row; else front?arr.unshift(row):arr.push(row); }
let casalGrp=null;
async function casalResync(){ try{ await Promise.all([loadChecks(),loadNow(),loadMsgs("papo"),loaded.hot?loadMsgs("hot"):null]); renderChecks(); renderMoods();
  const {data}=await sb.from("games").select("*"); (data||[]).forEach(r=>{ if(JSON.stringify(S.games[r.id])!==JSON.stringify(r.state)){ S.games[r.id]=r.state; window.BeleGames&&window.BeleGames.onRemote(r.id); } }); }catch(e){} }
function subscribe(){
  /* canais: bele-chan.js (status, reconexão, isola tabela recusada pelo servidor) */
  const bindings=[];
  const on=(table,fn)=>bindings.push({table,fn});
  const mine=p=>(p.new&&p.new.user_id===S.me);
  on("messages",p=>{ if(p.eventType==="INSERT"){ const r=p.new.room; if(!S.msgs[r]) return; if(r==="hot"&&!loaded.hot) return; if(!S.msgs[r].find(x=>x.id===p.new.id)){ BeleChan.put(S.msgs[r],p.new,S.me); if(p.new.user_id!==S.me&&r==="papo"&&S.view!=="chat"){ S.unread++; renderBadge(); toast(`${nameOf(p.new.user_id)}: ${p.new.body.slice(0,40)}`); } } renderChat(r); } else if(p.eventType==="DELETE"){ ["papo","hot"].forEach(r=>{ S.msgs[r]=S.msgs[r].filter(x=>x.id!==p.old.id); renderChat(r); }); } });
  on("day_checks",p=>{ const r=p.eventType==="DELETE"?p.old:p.new; if(!r||!r.day) return; const set=S.checks[r.day]=S.checks[r.day]||new Set(); if(p.eventType==="DELETE") set.delete(r.user_id); else { set.add(r.user_id); if(r.user_id!==S.me) toast(`${nameOf(r.user_id)} deu check hoje ♥`); } renderChecks(); });
  on("now_status",p=>{ if(p.new&&p.new.user_id){ S.now[p.new.user_id]=p.new; renderMoods(); renderNow(); } });
  on("profiles",async()=>{ await loadProfiles(); renderHeader(); });
  on("notes",p=>{ if(p.eventType==="INSERT"&&!mine(p)){ upsertArr(S.notes,p.new,true); toast(`Recadinho novo de ${nameOf(p.new.user_id)} 📌`); } else if(p.eventType==="DELETE") S.notes=S.notes.filter(x=>x.id!==p.old.id); if(loaded.recados) renderNotes(); });
  on("diary",p=>{ if(p.eventType==="INSERT"&&!mine(p)){ upsertArr(S.diary,p.new,true); toast(`${nameOf(p.new.user_id)} postou no diário 📸`); } else if(p.eventType==="DELETE") S.diary=S.diary.filter(x=>x.id!==p.old.id); if(loaded.diario) renderDiary(); });
  on("letters",p=>{ if(p.eventType==="INSERT"&&!mine(p)){ upsertArr(S.letters,p.new,true); toast("Chegou uma cartinha pra você 💌"); } else if(p.eventType==="UPDATE") upsertArr(S.letters,p.new); else if(p.eventType==="DELETE") S.letters=S.letters.filter(x=>x.id!==p.old.id); if(loaded.cartas) renderCartas(); });
  on("album",p=>{ if(p.eventType==="INSERT") upsertArr(S.album,p.new,true); else if(p.eventType==="DELETE") S.album=S.album.filter(x=>x.id!==p.old.id); if(loaded._album) renderAlbums(); });
  on("memories",p=>{ if(p.eventType==="INSERT") upsertArr(S.mem,p.new,true); else if(p.eventType==="DELETE") S.mem=S.mem.filter(x=>x.id!==p.old.id); if(loaded["memoria-al"]) renderMemCount(); });
  on("plans",p=>{ if(p.eventType==="DELETE") S.plans=S.plans.filter(x=>x.id!==p.old.id); else upsertArr(S.plans,p.new); if(loaded.listas) renderList(); if(loaded.date) renderDate(); });
  on("culture",p=>{ if(p.eventType==="DELETE") S.culture=S.culture.filter(x=>x.id!==p.old.id); else upsertArr(S.culture,p.new,true); if(loaded.cultura) renderCultura(); });
  on("links",p=>{ if(p.eventType==="DELETE") S.links=S.links.filter(x=>x.id!==p.old.id); else upsertArr(S.links,p.new,true); if(loaded.youtube) renderLinks(); });
  on("date_options",p=>{ if(p.eventType==="DELETE") S.dateOpts=S.dateOpts.filter(x=>x.id!==p.old.id); else upsertArr(S.dateOpts,p.new); if(loaded.date) renderDate(); });
  on("boards",p=>{ if(p.eventType==="INSERT"){ upsertArr(S.boards,p.new,true); if(loaded.desenho) renderBoardSel(); } });
  on("strokes",p=>{ if(p.eventType==="INSERT"){ if(p.new.board_id===S.board&&!S.strokes.find(x=>x.id===p.new.id)&&p.new.user_id!==S.me){ S.strokes.push(p.new); redraw(); } } else if(p.eventType==="DELETE"){ const n=S.strokes.length; S.strokes=S.strokes.filter(x=>x.id!==p.old.id); if(S.strokes.length!==n) redraw(); } });
  on("games",p=>{ if(p.new&&p.new.id){ S.games[p.new.id]=p.new.state; window.BeleGames&&window.BeleGames.onRemote(p.new.id); } });
  on("answers",p=>{ const r=p.new&&p.new.qid?p.new:null; if(r){ (S.answers[r.user_id]=S.answers[r.user_id]||{})[r.qid]=r.body; window.BeleGames&&window.BeleGames.onRemote("arquivo"); } });
  if(casalGrp) casalGrp.stop(); casalGrp=BeleChan.group(sb,"bele-casal",bindings,{onResync:casalResync});
  /* presença e "digitando" agora vivem em bele-rt.js (sobrevivem à troca de página) */
  if(!subscribe._v){ subscribe._v=1; document.addEventListener("visibilitychange",()=>{ if(!document.hidden&&S.me) casalResync(); }); window.addEventListener("online",()=>{ if(S.me) casalResync(); }); }
}
window.B={S,sb,D,$,$$,el,toast,shuffle,nameOf,avatarImg,LOADERS,loaded,go,openSheet,closeSheets,roleOf,checkStreak,renderHeader};

/* cinema na aba espaços */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cinema]');if(!b)return;e.preventDefault();try{window.BelePrem.OPEN.cin();}catch(_){try{window.BelePremiere&&window.BelePremiere();}catch(__){}}});
