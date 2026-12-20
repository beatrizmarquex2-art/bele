/* ======== BELE · área privada da Bê (v9 · prioridade 9) ========
   - a interface só existe para a Bê (roleOf==="bea"); mas a proteção de verdade é no servidor (RLS + bucket privado, ver sql/02).
   - nada daqui entra em notificação, realtime, chat ou estado compartilhado.
   - tudo é ficção entre adultos; sem trauma real nem abandono erotizado. */
(function(){
const B=window.B; if(!B) return;
const {S,sb,$,el,toast}=B;
const BUCKET="bea-private";
const TRAITS=["ousadia","rebeldia brincalhona","flerte","confiança","timidez","entrega consensual","vulnerabilidade emocional","mistério","humor","ciúme leve"];
const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
const fmt=t=>{ try{ return new Date(t).toLocaleString("pt-BR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}); }catch(e){ return ""; } };
const st={tab:"personagens",chars:[],texts:[],audios:[],acts:[],filter:"",ready:false,denied:false,rec:null};
const btn=(t,cls,fn)=>{ const b=el("button",cls||"btn",t); b.type="button"; b.onclick=fn; return b; };
const isBea=()=>S.me&&B.roleOf&&B.roleOf(S.me)==="bea";

function css(){ if($("#beaCss")) return; const s=el("style"); s.id="beaCss"; s.textContent=`
#v-bea{--bx:#8c1c3a;--bx2:#3a0a18;background:radial-gradient(120% 80% at 50% 0,#2a0713 0,#0d0307 70%)}
#v-bea .bcard{background:linear-gradient(160deg,#2b0b17,#150509);border:1px solid #6b1a33;border-radius:16px;padding:14px;margin-bottom:12px;color:#ffe6ee}
#v-bea .bcard h3{margin:0 0 2px;font-size:17px;color:#ff9bb8}#v-bea .bcard small{color:#c98a9c}
#v-bea .btr{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#v-bea .btr span{font-size:12px;padding:3px 9px;border:1px solid #8c1c3a;border-radius:12px;color:#ffc2d3}
#v-bea .brow{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}#v-bea .brow button{font-size:13px;padding:6px 10px}
#v-bea textarea,#v-bea input[type=text],#v-bea select{width:100%;background:#12040a;color:#ffe6ee;border:1px solid #6b1a33;border-radius:12px;padding:10px;font:16px system-ui;margin:4px 0 8px;box-sizing:border-box}
#v-bea textarea{min-height:110px}#v-bea .note{font-size:12px;color:#c98a9c;line-height:1.4}
#v-bea .fav{color:#ff5f87}#v-bea audio{width:100%;margin-top:8px}`; document.head.append(s); }

function build(){ if($("#v-bea")) return; css();
  const seg=$("#v-segredo"); const v=el("section","view"); v.id="v-bea";
  v.innerHTML='<button class="back" data-back>‹ só nós duas</button><h2 class="title">meu canto 🖤<small>só você entra aqui</small></h2><div class="seg" id="beaSeg"></div><div id="beaBody"></div>';
  seg.parentNode.insertBefore(v,seg.nextSibling);
  if(typeof PARENT!=="undefined") PARENT.bea="segredo";
  B.LOADERS.bea=load; }

function entry(){ const body=$("#segBody"); if(!body||$("#beaEntry")) return;
  const b=btn("🖤 meu canto (só eu)","btn hot block",()=>B.go("bea")); b.id="beaEntry"; b.style.marginBottom="14px"; body.prepend(b); }

async function load(){ renderTabs(); const body=$("#beaBody"); body.replaceChildren(el("p","muted","abrindo…"));
  const q=t=>sb.from(t).select("*").order("created_at",{ascending:false}).limit(300);
  const [c,t,a,h]=await Promise.all([q("bea_characters"),q("bea_texts"),q("bea_audios"),q("bea_activity").limit(60)]);
  if(c.error){ st.denied=true; body.replaceChildren(el("p","muted","essa área ainda não foi liberada no servidor. (rode o sql 02 no supabase)")); return; }
  st.chars=c.data||[]; st.texts=t.data||[]; st.audios=a.data||[]; st.acts=h.data||[]; st.ready=true; render(); }

function renderTabs(){ const seg=$("#beaSeg"); seg.replaceChildren();
  [["personagens","🎭 personagens"],["textos","✍️ textos"],["audios","🎙️ áudios"],["favoritos","♥ favoritos"],["historico","🕰 histórico"]].forEach(([k,l])=>{
    const b=el("button",null,l); b.setAttribute("aria-pressed",String(st.tab===k)); b.onclick=()=>{ st.tab=k; renderTabs(); if(st.ready) render(); }; seg.append(b); }); }

async function log(kind,ref,label){ try{ const {data}=await sb.from("bea_activity").insert({kind,ref,label}).select().single(); if(data) st.acts.unshift(data); }catch(e){} }
const charName=id=>{ const c=st.chars.find(x=>x.id===id); return c?c.name:""; };

function render(){ const body=$("#beaBody"); body.replaceChildren();
  if(st.tab==="personagens") return rChars(body);
  if(st.tab==="textos") return rTexts(body,st.texts,true);
  if(st.tab==="audios") return rAudios(body,st.audios,true);
  if(st.tab==="favoritos"){ body.append(el("h3",null,"textos")); rTexts(body,st.texts.filter(x=>x.favorite),false); body.append(el("h3",null,"áudios")); rAudios(body,st.audios.filter(x=>x.favorite),false); return; }
  rHist(body); }

/* ---- personagens ---- */
function rChars(body){ body.append(btn("+ nova personagem","btn hot block",()=>formChar()));
  body.append(el("p","note","personagens são fictícias e adultas. nada de trauma real ou abandono erotizado."));
  if(!st.chars.length) body.append(el("p","muted","nenhuma ainda."));
  st.chars.forEach(c=>{ const d=el("div","bcard"); d.append(el("h3",null,(c.favorite?"♥ ":"")+c.name)); if(c.tagline) d.append(el("small",null,c.tagline));
    if(c.traits&&c.traits.length){ const t=el("div","btr"); c.traits.forEach(x=>t.append(el("span",null,x))); d.append(t); }
    if(c.notes) d.append(el("p",null,c.notes));
    const r=el("div","brow"); r.append(btn(c.favorite?"♥ favorita":"♡ favoritar","btn",async()=>{ c.favorite=!c.favorite; await sb.from("bea_characters").update({favorite:c.favorite}).eq("id",c.id); render(); }),
      btn("editar","btn",()=>formChar(c)),
      btn("apagar","btn",async()=>{ if(!confirm("apagar "+c.name+"? os textos dela ficam, sem personagem.")) return; await sb.from("bea_characters").delete().eq("id",c.id); st.chars=st.chars.filter(x=>x.id!==c.id); render(); }));
    d.append(r); body.append(d); }); }
function formChar(c){ const body=$("#beaBody"); body.replaceChildren(); const d=el("div","bcard"); const sel=new Set((c&&c.traits)||[]);
  d.append(el("h3",null,c?"editar personagem":"nova personagem"));
  const n=el("input"); n.type="text"; n.placeholder="nome"; n.value=c?c.name:""; n.maxLength=60;
  const t=el("input"); t.type="text"; t.placeholder="uma frase que resume ela"; t.value=(c&&c.tagline)||""; t.maxLength=140;
  const ch=el("div","chips"); const draw=()=>{ ch.replaceChildren(); TRAITS.concat([...sel].filter(x=>!TRAITS.includes(x))).forEach(x=>{ const b=el("button",null,x); b.type="button"; b.setAttribute("aria-pressed",String(sel.has(x))); b.onclick=()=>{ sel.has(x)?sel.delete(x):sel.add(x); draw(); }; ch.append(b); });
    const add=el("button",null,"+ traço"); add.type="button"; add.onclick=()=>{ const v=(prompt("novo traço")||"").trim().toLowerCase().slice(0,30); if(v){ sel.add(v); draw(); } }; ch.append(add); }; draw();
  const no=el("textarea"); no.placeholder="notas, voz, jeito de falar…"; no.value=(c&&c.notes)||"";
  const r=el("div","brow"); r.append(btn("salvar","btn hot",async()=>{ const name=n.value.trim(); if(!name){ toast("dá um nome"); return; }
      const row={name,tagline:t.value.trim()||null,traits:[...sel],notes:no.value.trim()||null,updated_at:new Date().toISOString()};
      const res=c?await sb.from("bea_characters").update(row).eq("id",c.id).select().single():await sb.from("bea_characters").insert(row).select().single();
      if(res.error){ toast("não salvou 😕"); return; } if(c) Object.assign(c,res.data); else { st.chars.unshift(res.data); log("personagem",res.data.id,name); } render(); }),
    btn("cancelar","btn",render));
  d.append(n,t,ch,no,r); body.append(d); }

/* ---- textos ---- */
function rTexts(body,list,withNew){ if(withNew){ body.append(btn("+ novo texto","btn hot block",()=>formText()));
    if(st.chars.length){ const s=el("select"); s.append(new Option("todas as personagens","")); st.chars.forEach(c=>s.append(new Option(c.name,c.id))); s.value=st.filter; s.onchange=()=>{ st.filter=s.value; render(); }; body.append(s); }
    if(st.filter) list=list.filter(x=>x.character_id===st.filter); }
  if(!list.length) body.append(el("p","muted","nada aqui ainda."));
  list.forEach(x=>{ const d=el("div","bcard"); d.append(el("h3",null,(x.favorite?"♥ ":"")+(x.title||"sem título"))); d.append(el("small",null,[charName(x.character_id),fmt(x.created_at)].filter(Boolean).join(" · ")));
    const p=el("p",null,x.body); p.style.whiteSpace="pre-wrap"; d.append(p);
    const r=el("div","brow"); r.append(btn(x.favorite?"♥":"♡","btn",async()=>{ x.favorite=!x.favorite; await sb.from("bea_texts").update({favorite:x.favorite}).eq("id",x.id); render(); }),
      btn("copiar","btn",()=>{ try{ navigator.clipboard.writeText(x.body); toast("copiado"); }catch(e){} }),
      btn("editar","btn",()=>formText(x)),
      btn("apagar","btn",async()=>{ if(!confirm("apagar?")) return; await sb.from("bea_texts").delete().eq("id",x.id); st.texts=st.texts.filter(y=>y.id!==x.id); render(); }));
    d.append(r); body.append(d); }); }
function formText(x){ const body=$("#beaBody"); body.replaceChildren(); const d=el("div","bcard"); d.append(el("h3",null,x?"editar texto":"novo texto"));
  const ti=el("input"); ti.type="text"; ti.placeholder="título (opcional)"; ti.value=(x&&x.title)||""; ti.maxLength=100;
  const s=el("select"); s.append(new Option("sem personagem","")); st.chars.forEach(c=>s.append(new Option(c.name,c.id))); s.value=(x&&x.character_id)||st.filter||"";
  const tx=el("textarea"); tx.placeholder="escreve…"; tx.value=(x&&x.body)||"";
  const r=el("div","brow"); r.append(btn("salvar","btn hot",async()=>{ const b=tx.value.trim(); if(!b){ toast("escreve algo"); return; }
      const row={title:ti.value.trim()||null,body:b,character_id:s.value||null};
      const res=x?await sb.from("bea_texts").update(row).eq("id",x.id).select().single():await sb.from("bea_texts").insert(row).select().single();
      if(res.error){ toast("não salvou 😕"); return; } if(x) Object.assign(x,res.data); else { st.texts.unshift(res.data); log("texto",res.data.id,row.title||"texto"); } render(); }),
    btn("cancelar","btn",render)); d.append(ti,s,tx,r); body.append(d); }

/* ---- áudios ---- */
function rAudios(body,list,withNew){ if(withNew){ const r=el("div","brow"); const rb=btn(st.rec?"⏹ parar e salvar":"🎙️ gravar","btn hot",()=>st.rec?stopRec():startRec()); r.append(rb);
    const f=el("input"); f.type="file"; f.accept="audio/*"; f.hidden=true; f.onchange=()=>{ if(f.files[0]) saveAudio(f.files[0],0); }; r.append(btn("⬆ enviar arquivo","btn",()=>f.click()),f); body.append(r); }
  if(!list.length) body.append(el("p","muted","nada aqui ainda."));
  list.forEach(a=>{ const d=el("div","bcard"); d.append(el("h3",null,(a.favorite?"♥ ":"")+(a.title||"áudio"))); d.append(el("small",null,[charName(a.character_id),fmt(a.created_at),a.duration?a.duration+"s":""].filter(Boolean).join(" · ")));
    const au=el("audio"); au.controls=true; au.preload="none"; sb.storage.from(BUCKET).createSignedUrl(a.path,3600).then(({data})=>{ if(data) au.src=data.signedUrl; }); au.onplay=()=>log("áudio",a.id,a.title||"áudio"); d.append(au);
    const r=el("div","brow"); r.append(btn(a.favorite?"♥":"♡","btn",async()=>{ a.favorite=!a.favorite; await sb.from("bea_audios").update({favorite:a.favorite}).eq("id",a.id); render(); }),
      btn("renomear","btn",async()=>{ const v=prompt("nome do áudio",a.title||""); if(v==null) return; a.title=v.trim()||null; await sb.from("bea_audios").update({title:a.title}).eq("id",a.id); render(); }),
      btn("apagar","btn",async()=>{ if(!confirm("apagar o áudio?")) return; await sb.storage.from(BUCKET).remove([a.path]); await sb.from("bea_audios").delete().eq("id",a.id); st.audios=st.audios.filter(y=>y.id!==a.id); render(); }));
    d.append(r); body.append(d); }); }
async function startRec(){ if(!navigator.mediaDevices||!window.MediaRecorder){ toast("esse navegador não grava áudio"); return; }
  let stream; try{ stream=await navigator.mediaDevices.getUserMedia({audio:true}); }catch(e){ toast("libera o microfone"); return; }
  const mt=["audio/mp4","audio/webm;codecs=opus","audio/webm"].find(m=>{ try{ return MediaRecorder.isTypeSupported(m); }catch(e){ return false; } })||""; const mr=new MediaRecorder(stream,mt?{mimeType:mt}:undefined); const ch=[];
  mr.ondataavailable=e=>{ if(e.data.size) ch.push(e.data); }; const t0=Date.now();
  mr.onstop=()=>{ stream.getTracks().forEach(t=>t.stop()); st.rec=null; const type=(mr.mimeType||mt||"audio/mp4").split(";")[0]; const secs=Math.round((Date.now()-t0)/1000); if(secs<1){ render(); return; } saveAudio(new File([new Blob(ch,{type})],"gravacao."+(type.includes("webm")?"webm":"m4a"),{type}),secs); };
  st.rec=mr; mr.start(250); render(); }
function stopRec(){ try{ st.rec&&st.rec.stop(); }catch(e){} }
async function saveAudio(file,secs){ const ext=(file.name.split(".").pop()||"m4a").toLowerCase().slice(0,4); const path=`${S.me}/audio/${rid()}.${ext}`;
  toast("salvando…"); const up=await sb.storage.from(BUCKET).upload(path,file,{contentType:file.type||"audio/mp4",upsert:false}); if(up.error){ toast("não consegui salvar o áudio"); render(); return; }
  const {data,error}=await sb.from("bea_audios").insert({path,duration:secs||null,title:null,character_id:st.filter||null}).select().single();
  if(error){ await sb.storage.from(BUCKET).remove([path]); toast("não salvou 😕"); render(); return; } st.audios.unshift(data); log("áudio",data.id,"novo áudio"); render(); }

/* ---- histórico + backup ---- */
function rHist(body){ const b=btn("baixar backup (json)","btn block",()=>{ const blob=new Blob([JSON.stringify({exportado:new Date().toISOString(),personagens:st.chars,textos:st.texts,audios:st.audios.map(({path,...r})=>r)},null,2)],{type:"application/json"}); const a=el("a"); a.href=URL.createObjectURL(blob); a.download="meu-canto-backup.json"; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); }); body.append(b);
  if(!st.acts.length) body.append(el("p","muted","sem histórico ainda."));
  st.acts.forEach(a=>{ const d=el("div","bcard"); d.append(el("small",null,fmt(a.created_at)+" · "+a.kind)); d.append(el("p",null,a.label||"")); body.append(d); });
  body.append(btn("limpar histórico","btn",async()=>{ if(!confirm("limpar o histórico?")) return; await sb.from("bea_activity").delete().eq("owner",S.me); st.acts=[]; render(); })); }

/* ---- boot: só monta se for a Bê ---- */
const w=setInterval(()=>{ if(S.me&&S.members.length&&!$("#app").classList.contains("hidden")){ clearInterval(w); if(!isBea()) return; build(); entry(); new MutationObserver(entry).observe($("#segBody"),{childList:true}); } },500);
})();
