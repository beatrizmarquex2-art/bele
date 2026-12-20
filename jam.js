/* ======== BELE · jam (ouvir junto) + jogos favoritos ======== */
(function(){
const {S,sb,$,el,toast,nameOf,LOADERS}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const uidX=()=>Math.random().toString(36).slice(2,10);
const pn=()=>nameOf(S.partner)||"ela";

/* =================== FAVORITOS =================== */
const favId=()=>"fav_"+S.me;
let favs=null;
async function loadFav(){ if(!S.me) return; if(S.games[favId()]===undefined){ const {data}=await sb.from("games").select("*").eq("id",favId()).maybeSingle(); S.games[favId()]=data?data.state:null; } favs=(S.games[favId()]&&S.games[favId()].list)||[]; paintFav(); }
async function saveFav(){ S.games[favId()]={list:favs}; await sb.from("games").upsert({id:favId(),state:{list:favs},updated_at:new Date().toISOString()}); }
function tileOf(g){ return document.querySelector(`#v-jg-conhecer [data-go="${g}"],#v-jg-juntas [data-go="${g}"],#v-atelie [data-go="${g}"]`); }
function paintFav(){ if(!favs) return;
  document.querySelectorAll("#v-jg-conhecer .tiles > [data-go],#v-jg-juntas .tiles > [data-go],#v-atelie .tiles > [data-go]").forEach(t=>{ let s=t.querySelector(".favstar"); if(!s){ s=el("span","favstar"); s.onclick=e=>{ e.stopPropagation(); e.preventDefault(); toggle(t.dataset.go); }; t.append(s); } const on=favs.includes(t.dataset.go); s.textContent=on?"★":"☆"; s.classList.toggle("on",on); });
  const box=$("#favRow"); if(!box) return; box.innerHTML="";
  box.append(el("div","label","⭐ favoritos"));
  if(!favs.length){ box.append(el("p","muted","toca na ☆ de um jogo (até 3)")); return; }
  const g=el("div","tiles"); favs.forEach(k=>{ const t=tileOf(k); if(!t) return; const c=t.cloneNode(true); c.querySelectorAll(".favstar").forEach(x=>x.remove()); c.classList.remove("wide"); g.append(c); }); box.append(g); }
async function toggle(g){ if(!favs) return; if(favs.includes(g)) favs=favs.filter(x=>x!==g); else { if(favs.length>=3){ toast("só cabem 3 favoritos ⭐ tira um primeiro"); return; } favs.push(g); toast("favoritado ⭐"); } paintFav(); saveFav(); }
const fw=setInterval(()=>{ if(S.me&&S.members.length){ clearInterval(fw); loadFav(); } },800);

/* =================== JAM =================== */
PARENT.jam="casa"; LOADERS.jam=()=>renderJam();
let videoMode=false;
function setVideo(on){ videoMode=on; const d=dock(); d.classList.toggle("video",on); document.body.classList.toggle("jamvideo",on); try{ if(player&&player.setSize){ const w=on?Math.min(window.innerWidth-16,560):96; player.setSize(w,on?Math.round(w*9/16):54); } }catch(e){} const v=$("#jamVid"); if(v) v.textContent=on?"🔽":"📺"; }
window.__jamSetVol=v=>{ try{ player&&player.setVolume&&player.setVolume(v); }catch(e){} };
let joined=false, player=null, ytLoading=null, curVid=null, applying=false, lastSync=0;
const J=()=>S.games.jam||{queue:[],cur:0,playing:false,pos:0,at:0};
async function getJam(){ if(S.games.jam===undefined){ const {data}=await sb.from("games").select("*").eq("id","jam").maybeSingle(); S.games.jam=data?data.state:null; } return J(); }
async function putJam(fn){ const {data}=await sb.from("games").select("*").eq("id","jam").maybeSingle(); const st=(data&&data.state)||{queue:[],cur:0,playing:false,pos:0,at:0}; fn(st); st.by=S.me; S.games.jam=st; await sb.from("games").upsert({id:"jam",state:st,updated_at:new Date().toISOString()}); afterChange(); return st; }
function vidOf(u){ u=(u||"").trim(); let m=u.match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/); if(m) return m[1]; if(/^[A-Za-z0-9_-]{11}$/.test(u)) return u; return null; }
async function titleOf(v){ try{ const r=await fetch("https://noembed.com/embed?url=https://www.youtube.com/watch?v="+v); const j=await r.json(); return j.title||null; }catch(e){ return null; } }
const nowTarget=st=>(st.pos||0)+(st.playing?Math.max(0,(Date.now()-(st.at||Date.now()))/1000):0);
function loadYT(){ if(window.YT&&window.YT.Player) return Promise.resolve(); if(ytLoading) return ytLoading; ytLoading=new Promise(res=>{ window.onYouTubeIframeAPIReady=()=>res(); const s=document.createElement("script"); s.src="https://www.youtube.com/iframe_api"; document.head.append(s); }); return ytLoading; }
function dock(){ let d=$("#jamDock"); if(d) return d; d=el("div","jamdock hidden"); d.id="jamDock"; d.innerHTML=`<div class="jdp"><div id="jamPlayer"></div></div><div class="jdt"><b id="jamT">—</b><small id="jamS"></small></div><button class="jdb" id="jamVid">📺</button><button class="jdb" id="jamPP">⏯</button><button class="jdb" id="jamNx">⏭</button><button class="jdb" id="jamX">✕</button>`; document.body.append(d);
  d.querySelector(".jdt").onclick=()=>go("jam"); $("#jamPP").onclick=()=>playPause(); $("#jamVid").onclick=()=>setVideo(!videoMode); $("#jamNx").onclick=()=>next(); $("#jamX").onclick=()=>leave(); return d; }
const radOf=st=>(st&&st.src==="radio"&&st.rad)?st.rad:null;
const stnOf=id=>((window.BeleRadio&&window.BeleRadio.stations)||[]).find(x=>x.id===id);
function stopRadio(){ try{ window.BeleRadio&&window.BeleRadio.stopSynced(); }catch(e){} }
function applyRadio(){ const rad=radOf(J()); if(!rad||!rad.on){ stopRadio(); return; } if(window.BeleRadio) window.BeleRadio.playSynced(rad.st,rad.seed,rad.t0); }
async function join(){ try{ window.BeleAmb&&window.BeleAmb.unlock(); }catch(e){} const st=await getJam(); const rad=radOf(st); if(!rad&&!st.queue.length){ toast("põe uma música ou escolhe uma rádio primeiro 🎵"); return; } joined=true; dock().classList.remove("hidden"); document.body.classList.add("jamon"); if(!rad) await ensurePlayer();
  curVid=null; sync(true); renderJam(); }
async function ensurePlayer(){ await loadYT();
  if(!player){ player=await new Promise(res=>{ const p=new YT.Player("jamPlayer",{width:"96",height:"54",playerVars:{playsinline:1,controls:0,disablekb:1,rel:0,modestbranding:1},events:{onReady:()=>res(p),onStateChange:onState,onError:()=>{ toast("esse vídeo não deixa tocar fora do youtube 😕 pulando"); next(); }}}); }); }
  }
function leave(){ stopRadio(); setVideo(false); joined=false; try{ player&&player.pauseVideo(); }catch(e){} dock().classList.add("hidden"); document.body.classList.remove("jamon"); renderJam(); banner(); }
function sync(force){ if(!joined) return; const st0=J(); if(radOf(st0)){ try{ player&&player.pauseVideo&&player.pauseVideo(); }catch(e){} curVid=null; applyRadio(); paintDock(); return; } stopRadio(); if(!player||!player.loadVideoById){ if(!player) ensurePlayer().then(()=>{ if(joined) sync(true); }); return; } const st=st0; const it=st.queue[st.cur]; if(!it){ try{ player.stopVideo(); }catch(e){} paintDock(); return; }
  const target=nowTarget(st); applying=true;
  if(curVid!==it.vid){ curVid=it.vid; if(st.playing) player.loadVideoById({videoId:it.vid,startSeconds:target}); else player.cueVideoById({videoId:it.vid,startSeconds:target}); }
  else { const t=player.getCurrentTime?player.getCurrentTime():0; if(force||Math.abs(t-target)>2.5) player.seekTo(target,true); const s=player.getPlayerState(); if(st.playing&&s!==1&&s!==3) player.playVideo(); if(!st.playing&&s===1) player.pauseVideo(); }
  setTimeout(()=>applying=false,800); paintDock(); }
function onState(e){ if(e.data===0){ const st=J(); const endedCur=st.cur; setTimeout(()=>{ if(J().cur===endedCur) next(true); },300); }
  if(e.data===1&&!J().playing&&!applying){ /* alguém deu play pelo celular */ } }
async function playPause(){ if(radOf(J())){ await putJam(st=>{ st.rad.on=!st.rad.on; if(st.rad.on){ st.rad.t0=Date.now(); st.rad.seed=Math.floor(Math.random()*1e9); } }); return; } const t=player&&player.getCurrentTime?player.getCurrentTime():nowTarget(J()); await putJam(st=>{ st.pos=st.playing?t:(t||nowTarget(st)); st.playing=!st.playing; st.at=Date.now(); }); }
async function next(auto){ if(radOf(J())){ await putJam(st=>{ st.rad.seed=Math.floor(Math.random()*1e9); st.rad.t0=Date.now(); st.rad.on=true; }); return; } await putJam(st=>{ if(st.cur<st.queue.length-1){ st.cur++; st.pos=0; st.at=Date.now(); st.playing=true; } else if(auto){ st.playing=false; st.pos=0; st.at=Date.now(); } else { st.cur=0; st.pos=0; st.at=Date.now(); st.playing=true; } }); }
async function setRadio(id){ try{ window.BeleAmb&&window.BeleAmb.unlock(); }catch(e){} const rad={st:id,seed:Math.floor(Math.random()*1e9),t0:Date.now(),on:true}; const cur=S.games.jam||{queue:[],cur:0,playing:false,pos:0,at:0}; if(joined){ try{ player&&player.pauseVideo&&player.pauseVideo(); }catch(e){} } S.games.jam=Object.assign({},cur,{src:"radio",rad,by:S.me,playing:false}); if(!joined) join(); await putJam(st=>{ st.src="radio"; st.rad=rad; st.playing=false; st.pos=0; st.at=Date.now(); }); }
async function backYT(){ await putJam(st=>{ st.src="yt"; }); }
async function playAt(i){ await putJam(st=>{ st.src="yt"; st.cur=i; st.pos=0; st.at=Date.now(); st.playing=true; }); if(!joined) join(); }
function afterChange(){ if(joined) sync(true); paintDock(); if(S.view==="jam") renderJam(); banner(); }
function paintDock(){ const st=J(), it=st.queue[st.cur], rad=radOf(st); const t=$("#jamT"), s=$("#jamS"); const sn=rad&&stnOf(rad.st); const pl=rad?rad.on:st.playing; if(t) t.textContent=rad?(sn?sn.ic+" "+sn.n:"rádio"):(it?it.title:"fila vazia"); if(s) s.textContent=(rad||it)?(pl?"tocando juntas 🎧":"pausado"):""; const pp=$("#jamPP"); if(pp) pp.textContent=pl?"⏸":"▶"; const vb=$("#jamVid"); if(vb) vb.style.display=rad?"none":""; }
function banner(){ const b=$("#jamBanner"); if(!b) return; const st=J(), it=st.queue[st.cur], rad=radOf(st); const sn=rad&&stnOf(rad.st); const active=rad?(rad.on&&Date.now()-rad.t0<6*3600e3):(it&&st.playing&&st.at&&Date.now()-st.at<6*3600e3);
  if(!active||joined){ b.classList.add("hidden"); return; } b.classList.remove("hidden"); b.innerHTML=""; b.append(el("span",null,`🎧 ${st.by&&st.by!==S.me?nameOf(st.by)+" tá ouvindo":"tocando"}: ${rad?(sn?sn.ic+" "+sn.n:"rádio"):it.title}`)); const j=btn("entrar na jam","sm hot",join); b.append(j); }
async function addLink(v){ const vid=vidOf(v); if(!vid){ toast("cola um link do youtube 🎵"); return false; } toast("colocando na fila…"); const title=(await titleOf(vid))||"música"; await putJam(st=>{ st.queue.push({id:uidX(),vid,title,by:S.me}); if(st.queue.length===1){ st.cur=0; st.pos=0; st.at=Date.now(); st.playing=false; } st.queue=st.queue.slice(-80); }); return true; }
async function renderJam(){ const box=$("#jam-body"); if(!box) return; const st=await getJam(); box.innerHTML=""; const rad=radOf(st); const sn=rad&&stnOf(rad.st); const it=rad?null:st.queue[st.cur];
  const now=el("div","jamnow"); now.append(el("div","jamart",rad?(sn?sn.ic:"📻"):(it?"":"🎵"))); if(it) now.firstChild.style.backgroundImage=`url("https://i.ytimg.com/vi/${it.vid}/hqdefault.jpg")`; const tx=el("div"); tx.append(el("small",null,rad?(rad.on?"rádio tocando agora":"rádio pausada"):it?(st.playing?"tocando agora":"pausado"):"nada tocando")); tx.append(el("h3",null,rad?(sn?sn.n:"rádio lofi"):it?it.title:"põe uma música aí ✦")); if(rad) tx.append(el("small",null,"as mesmas músicas pras duas, geradas na hora")); else if(it) tx.append(el("small",null,`por ${it.by===S.me?"você":nameOf(it.by)}`)); now.append(tx); box.append(now);
  const ctl=el("div","row"); ctl.style.justifyContent="center"; ctl.style.margin="12px 0";
  if(!joined){ ctl.append(btn("🎧 entrar na jam","hot",join)); if(!rad) ctl.append(btn("📺 assistir juntas","",async()=>{ await join(); setVideo(true); })); } else { ctl.append(btn((rad?rad.on:st.playing)?"⏸ pausar":"▶ tocar","hot",playPause)); ctl.append(btn(rad?"⏭ outra":"⏭ próxima","",()=>next())); if(!rad) ctl.append(btn(videoMode?"🔽 só áudio":"📺 ver vídeo","",()=>{ setVideo(!videoMode); renderJam(); })); ctl.append(btn("sair","",leave)); }
  box.append(ctl);
  const rb=el("div","box"); rb.append(el("div","label","📻 rádio lofi juntas")); const rg=el("div","rgrid"); ((window.BeleRadio&&window.BeleRadio.stations)||[]).forEach(s=>{ const b=el("button","rst"+(rad&&rad.st===s.id?" on":"")); b.innerHTML=`<span>${s.ic}</span><b>${s.n}</b>`; b.onclick=()=>setRadio(s.id); rg.append(b); }); rb.append(rg);
  if(rad&&st.queue.length) rb.append(btn("🎵 voltar pros vídeos do youtube","",backYT));
  rb.append(el("p","muted",`escolhe uma estação e a mesma música toca pras duas, quem pausar ou trocar muda pras duas. se você não entrar na jam, a rádio do seu celular (no 📻 do topo) continua só sua.`)); box.append(rb);
  box.append(el("p","muted","dá pra usar com música ou com vídeo: põe o link de qualquer vídeo do youtube e assistam juntas, quem der play ou pausar muda pras duas."));
  box.append(el("p","muted",joined?`o que você faz aqui toca pra ${pn()} também, se ela estiver na jam.`:`quando você entra, a música toca sincronizada com ${pn()}. no iphone é preciso tocar em "entrar na jam" pra liberar o som.`));
  const add=el("div","box"); add.append(el("div","label","pôr na fila")); const r=el("div","row"); const inp=el("input"); inp.placeholder="cola o link do youtube"; r.append(inp); r.append(btn("＋","primary",async()=>{ if(await addLink(inp.value)) inp.value=""; })); add.append(r);
  const yt=el("a","link","abrir o youtube pra procurar ↗"); yt.href="https://m.youtube.com/"; yt.target="_blank"; yt.rel="noopener"; yt.style.display="inline-block"; yt.style.marginTop="8px"; add.append(yt);
  add.append(el("p","muted","no app do youtube: compartilhar → copiar link, e cola aqui.")); box.append(add);
  const q=el("div","box"); q.append(el("div","label",`fila (${st.queue.length})`)); if(!st.queue.length) q.append(el("p","muted","vazia"));
  st.queue.forEach((x,i)=>{ const row=el("div","jq"+(i===st.cur&&!rad?" on":"")); const th=el("div","jqt"); th.style.backgroundImage=`url("https://i.ytimg.com/vi/${x.vid}/default.jpg")`; row.append(th); const t=el("div"); t.style.flex="1"; t.append(el("b",null,x.title)); t.append(el("small",null,x.by===S.me?"você":nameOf(x.by))); row.append(t); row.onclick=()=>playAt(i);
    const d=el("button","x","×"); d.onclick=async e=>{ e.stopPropagation(); await putJam(s=>{ const k=s.queue.findIndex(y=>y.id===x.id); if(k<0) return; s.queue.splice(k,1); if(k<s.cur) s.cur--; if(s.cur>=s.queue.length) s.cur=Math.max(0,s.queue.length-1); if(k===s.cur){ s.pos=0; s.at=Date.now(); } }); }; row.append(d); q.append(row); });
  if(st.queue.length>1){ const cl=el("button","link","limpar a fila"); cl.style.marginTop="10px"; cl.onclick=async()=>{ if(confirm("Limpar a fila toda?")) await putJam(s=>{ s.queue=s.queue.slice(s.cur,s.cur+1); s.cur=0; }); }; q.append(cl); }
  box.append(q);
  box.insertBefore(jamChat(),add); }
function jamChat(){ const c=el("div","box jamchat"); c.append(el("div","label",`💬 conversando com ${pn()}`)); const L=el("div","jcl"); L.id="jamChatList"; c.append(L); const r=el("div","row"); const i=el("input"); i.placeholder="fala com ela sem sair da jam…"; i.maxLength=500; const send=async()=>{ const t=i.value.trim(); if(!t) return; i.value=""; const tmp={id:"tmp"+Date.now(),user_id:S.me,room:"papo",body:t,created_at:new Date().toISOString()}; S.msgs.papo=S.msgs.papo||[]; S.msgs.papo.push(tmp); paintJamChat(); const {data}=await sb.from("messages").insert({room:"papo",body:t}).select().single(); S.msgs.papo=S.msgs.papo.filter(x=>x.id!==tmp.id); if(data&&!S.msgs.papo.find(x=>x.id===data.id)) S.msgs.papo.push(data); paintJamChat(); }; i.onkeydown=e=>{ if(e.key==="Enter") send(); }; r.append(i,btn("➤","primary",send)); c.append(r); setTimeout(()=>{ if((!S.msgs.papo||!S.msgs.papo.length)&&window.loadMsgs) loadMsgs("papo").then(paintJamChat); else paintJamChat(); },0); return c; }
let jcLen=-1;
function paintJamChat(){ const L=$("#jamChatList"); if(!L) return; const all=(S.msgs.papo||[]); jcLen=all.length; const ms=all.filter(m=>!(m.body||"").startsWith('§{"t":"react"')).slice(-14); L.innerHTML=""; if(!ms.length) L.append(el("p","muted","nenhuma mensagem ainda")); ms.forEach(m=>{ let b=m.body||""; if(b[0]==="§"){ try{ const o=JSON.parse(b.slice(1)); b=o.t==="img"?"📷 foto":o.t==="vid"?"🎬 vídeo":o.t==="aud"?"🎤 áudio":o.t==="buzz"?"📳 cutucada":"…"; }catch(e){} } const d=el("div","jcm"+(m.user_id===S.me?" me":"")); d.append(el("span",null,b)); L.append(d); }); L.scrollTop=L.scrollHeight; }
setInterval(()=>{ if(S.view==="jam"&&(S.msgs.papo||[]).length!==jcLen) paintJamChat(); },1200);
if(window.BeleGames){ const o=window.BeleGames.onRemote, r=window.BeleGames.render; window.BeleGames.onRemote=id=>{ o&&o(id); if(id==="jam"){ afterChange(); if(!joined&&S.games.jam&&S.games.jam.by!==S.me&&(S.games.jam.playing||(radOf(S.games.jam)&&radOf(S.games.jam).on))){ const rd0=radOf(S.games.jam), it=rd0?{title:"a rádio lofi 📻"}:S.games.jam.queue[S.games.jam.cur]; if(it&&Date.now()-lastSync>15000){ lastSync=Date.now(); toast(`🎧 ${nameOf(S.games.jam.by)} tá ouvindo ${it.title}`); } } } if(id===favId()){ favs=(S.games[favId()]||{}).list||[]; paintFav(); } }; window.BeleGames.render=v=>{ r&&r(v); if(v==="jam") renderJam(); if(v==="jogos") paintFav(); }; }
setInterval(()=>{ if(joined&&player&&player.getPlayerState) { const st=J(); if(st.playing&&Date.now()-st.at>3000) sync(false); } },5000);
const bw=setInterval(()=>{ if(S.me&&S.members.length){ clearInterval(bw); getJam().then(banner); } },900);
window.BeleJam={now:()=>{ const st=S.games.jam; if(!st) return null; const rd=radOf(st); if(rd){ const sn=stnOf(rd.st); return {title:"📻 "+(sn?sn.n:"rádio"),playing:!!rd.on&&Date.now()-(rd.t0||0)<6*3600e3}; } const it=st.queue&&st.queue[st.cur]; return it?{title:it.title,playing:!!st.playing&&Date.now()-(st.at||0)<6*3600e3}:null; }};
window.addEventListener("bele-tv",()=>{ if(window.BeleTV&&window.BeleTV.open) window.BeleTV.open(); else go("jam"); });
})();
