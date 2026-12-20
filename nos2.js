/* ======== BELE · baú de nós + pessoas da nossa vida ======== */
(function(){
const {S,sb,$,$$,el,toast,nameOf,LOADERS,openSheet,closeSheets}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const uidX=()=>Math.random().toString(36).slice(2,10);
Object.assign(PARENT,{bau:"nos",pessoas:"nos"});

/* ---------- baú ---------- */
const KINDS=[["foto","📸 foto"],["video","🎥 vídeo"],["audio","🎙️ áudio"],["print","📱 print"],["msg","💬 mensagem"],["link","🔗 link"]];
const KIC={foto:"📸",video:"🎥",audio:"🎙️",print:"📱",msg:"💬",link:"🔗"};
let bau=[],bFolder="todas",bKind="todos",nk="foto",nf="geral",nFile=null;
LOADERS.bau=async()=>{ const {data}=await sb.from("vault").select("*").order("created_at",{ascending:false}); bau=data||[]; await signed(bau.map(x=>x.media_path).filter(Boolean)); rBau(); };
function folders(){ const f=new Set(["geral"]); bau.forEach(x=>f.add(x.folder)); return [...f]; }
function chipRow(opts,cur,fn){ const c=el("div","chips"); opts.forEach(([v,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(v===cur)); b.onclick=()=>fn(v); c.append(b); }); return c; }
function rBau(){ const box=$("#bau-body"); box.innerHTML="";
  box.append(btn("+ guardar no baú","hot block",openNew));
  const fs=[["todas","todas as pastas"]].concat(folders().map(f=>[f,"📁 "+f])); const fr=chipRow(fs,bFolder,v=>{ bFolder=v; rBau(); }); fr.style.marginTop="14px"; box.append(fr);
  box.append(chipRow([["todos","tudo"]].concat(KINDS),bKind,v=>{ bKind=v; rBau(); }));
  const list=bau.filter(x=>(bFolder==="todas"||x.folder===bFolder)&&(bKind==="todos"||x.kind===bKind));
  if(!list.length){ box.append(el("p","empty",bau.length?"Nada aqui nesse filtro.":"O baú tá vazio. Guarda aqui o que vocês amam: prints, fotos, vídeos, áudios, links, mensagens.")); return; }
  list.forEach(x=>{ const c=el("div","vcard"); const u=x.media_path?S.urls[x.media_path]:null;
    if(u&&(x.kind==="foto"||x.kind==="print")){ const i=el("img"); i.src=u; i.alt=x.title||"foto"; i.loading="lazy"; i.onclick=()=>openLight(u,x.title); c.append(i); }
    if(u&&x.kind==="video"){ const v=el("video"); v.src=u; v.controls=true; v.playsInline=true; v.preload="metadata"; c.append(v); }
    if(u&&x.kind==="audio"){ const a=el("audio"); a.src=u; a.controls=true; c.append(a); }
    const t=el("div","vt"); if(x.title) t.append(el("b",null,x.title)); if(x.body) t.append(el("p",null,x.body));
    if(x.url){ const a=el("a",null,"abrir link ↗"); a.href=x.url; a.target="_blank"; a.rel="noopener"; t.append(a); }
    t.append(el("small",null,`${KIC[x.kind]||""} 📁 ${x.folder} · ${x.user_id===S.me?"você":nameOf(x.user_id)} · ${new Date(x.created_at).toLocaleDateString("pt-BR",{day:"numeric",month:"short",year:"numeric"})}`));
    if(x.user_id===S.me){ const d=el("button","link","apagar"); d.onclick=async()=>{ if(!confirm("Apagar do baú?")) return; await sb.from("vault").delete().eq("id",x.id); if(x.media_path) await sb.storage.from("fotos").remove([x.media_path]); bau=bau.filter(y=>y.id!==x.id); rBau(); }; t.append(d); }
    c.append(t); box.append(c); }); }
function openNew(){ nFile=null; nf=bFolder==="todas"?"geral":bFolder; renderNew(); openSheet("shVault"); }
function renderNew(){ const b=$("#vaultForm"); b.innerHTML="";
  b.append(chipRow(KINDS,nk,v=>{ nk=v; nFile=null; renderNew(); }));
  b.append(el("label",null,"Pasta")); const fr=chipRow(folders().map(f=>[f,f]),nf,v=>{ nf=v; renderNew(); }); const np=el("button",null,"+ nova pasta"); np.onclick=()=>{ const n=prompt("Nome da pasta"); if(n&&n.trim()){ nf=n.trim().toLowerCase().slice(0,30); if(!folders().includes(nf)) bau.push({folder:nf,_tmp:true}); renderNew(); } }; fr.append(np); b.append(fr);
  if(["foto","video","audio","print"].includes(nk)){ const pk=el("div","pick"); pk.style.minHeight="100px"; pk.append(el("span",null,nFile?"✓ "+nFile.name:"Toca pra escolher o arquivo")); const i=el("input"); i.type="file"; i.accept=nk==="video"?"video/*":nk==="audio"?"audio/*":"image/*"; i.onchange=e=>{ nFile=e.target.files[0]||null; if(nFile&&(nk==="foto"||nk==="print")) previewInto(pk,nFile); else if(nFile) pk.querySelector("span").textContent="✓ "+nFile.name; }; pk.append(i); b.append(pk); }
  const ti=el("input"); ti.id="vTitle"; ti.placeholder="Título (opcional)"; ti.maxLength=80; ti.style.marginTop="10px"; b.append(ti);
  const ta=el("textarea"); ta.id="vBody"; ta.placeholder=nk==="msg"?"Cola aqui a mensagem":"Um comentário (opcional)"; ta.maxLength=2000; ta.style.marginTop="10px"; b.append(ta);
  if(nk==="link"){ const li=el("input"); li.id="vUrl"; li.placeholder="https://…"; li.maxLength=500; li.style.marginTop="10px"; b.append(li); }
  const sv=btn("Guardar no baú","primary block",saveNew); sv.id="vSave"; sv.style.marginTop="12px"; b.append(sv);
  bau=bau.filter(x=>!x._tmp||x.folder===nf); }
async function uploadAny(f){ if(f.type.startsWith("image/")) return uploadPhoto(f,"bau"); const type=f.type||"application/octet-stream"; const ext=(f.name.split(".").pop()||"bin").toLowerCase().slice(0,5); const path=`${S.me}/bau/${uidX()}${uidX()}.${ext}`; const {error}=await sb.storage.from("fotos").upload(path,f,{contentType:type,upsert:false}); if(error) throw error; return path; }
async function saveNew(){ const title=$("#vTitle").value.trim(), body=$("#vBody").value.trim(), url=$("#vUrl")?$("#vUrl").value.trim():null; const needsFile=["foto","video","audio","print"].includes(nk);
  if(needsFile&&!nFile){ toast("Escolhe o arquivo"); return; } if(nk==="msg"&&!body){ toast("Cola a mensagem"); return; } if(nk==="link"&&!/^https?:\/\//.test(url||"")){ toast("Cola um link começando com https://"); return; }
  if(nFile&&nFile.size>48*1024*1024){ toast("Arquivo grande demais (máx. ~48MB)"); return; }
  const b=$("#vSave"); b.disabled=true; b.textContent="Guardando…";
  try{ const media_path=nFile?await uploadAny(nFile):null; const {data,error}=await sb.from("vault").insert({folder:nf,kind:nk,title,body,url,media_path}).select().single(); if(error) throw error; if(media_path) await signed([media_path]); bau=bau.filter(x=>!x._tmp); bau.unshift(data); closeSheets(); rBau(); toast("Guardado no baú ♥"); }
  catch(e){ toast("Não salvou. Tenta de novo."); b.disabled=false; b.textContent="Guardar no baú"; } }

/* ---------- pessoas da nossa vida ---------- */
const own=()=>S.members[0], her=()=>S.members[1];
function seed(){ const A=own(), B=her(); const P=(name,role,of,emoji)=>({id:uidX(),name,role,of,emoji,note:""});
  return {list:[P("Camila","psicóloga",A,"🧠"),P("Paul","ChatGPT",A,"🤖"),P("Lívia","amiga",A,"💛"),P("Bianca","amiga",A,"💛"),P("Pepê","amigo",A,"💛"),
    P("Fabi","psicóloga",B,"🧠"),P("Babi","ChatGPT",B,"🤖"),P("Nayla","amiga",B,"💜"),P("Ruan","amigo",B,"💜"),P("Marcos (Runior)","amigo",B,"💜")]}; }
async function pget(){ if(S.games.pessoas===undefined){ const {data}=await sb.from("games").select("*").eq("id","pessoas").maybeSingle(); S.games.pessoas=data?data.state:null; } if(!S.games.pessoas||!S.games.pessoas.list){ S.games.pessoas=seed(); await pput(S.games.pessoas); } return S.games.pessoas; }
async function pput(st){ S.games.pessoas=st; const {error}=await sb.from("games").upsert({id:"pessoas",state:st,updated_at:new Date().toISOString()}); if(error) toast("Não salvou"); }
LOADERS.pessoas=async()=>{ await pget(); rPes(); };
let editing=null;
function ofLabel(o){ return o==="nos"?"das duas":o===S.me?"minhas":`da ${nameOf(o)}`; }
window.__rPesFn=()=>rPes();
function rPes(){ const box=$("#pessoas-body"); box.innerHTML=""; const st=S.games.pessoas;
  box.append(btn("+ adicionar pessoa","hot block",()=>openPes(null)));
  [S.me,S.partner,"nos"].filter(Boolean).forEach(o=>{ const list=st.list.filter(p=>p.of===o); if(!list.length&&o==="nos") return; const b=el("div","box"); b.append(el("div","label",`pessoas ${ofLabel(o)}`));
    if(!list.length) b.append(el("p","muted","Ninguém ainda."));
    list.forEach(p=>{ const it=el("div","item person"); if(p.look&&window.BeleLook){ const im=el("img","px pav"); im.src=window.BeleLook.url(p.look); im.alt=p.name; it.append(im); } else it.append(el("span","pem",p.emoji||"✦")); const t=el("div"); t.style.flex="1"; t.append(el("div","t",p.name)); t.append(el("div","s",p.role+(p.note?" · "+p.note:""))); it.append(t);
      const v=el("button","link","visual"); v.onclick=()=>window.BeleLook&&window.BeleLook.editPerson(p.id); it.append(v); const e=el("button","link","editar"); e.onclick=()=>openPes(p); it.append(e); b.append(it); }); box.append(b); }); }
function openPes(p){ editing=p; $("#pesTitle").textContent=p?"editar pessoa":"nova pessoa"; $("#pesName").value=p?p.name:""; $("#pesRole").value=p?p.role:""; $("#pesEmoji").value=p?p.emoji||"":""; $("#pesNote").value=p?p.note||"":"";
  const c=$("#pesOf"); c.innerHTML=""; const cur=p?p.of:S.me; [[S.me,"minha"],[S.partner,`da ${nameOf(S.partner)}`],["nos","das duas"]].filter(x=>x[0]).forEach(([v,l])=>{ const b=el("button",null,l); b.dataset.v=v; b.setAttribute("aria-pressed",String(v===cur)); b.onclick=()=>[...c.children].forEach(x=>x.setAttribute("aria-pressed",String(x===b))); c.append(b); });
  let rc=document.getElementById("pesRoles"); if(!rc){ rc=el("div","chips"); rc.id="pesRoles"; rc.style.margin="6px 0"; $("#pesRole").after(rc); } rc.innerHTML="";
  [["amiga","💛"],["amigo","💛"],["família","🏡"],["psicóloga","🧠"],["ChatGPT","🤖"],["personagem","🎭"],["pet","🐾"],["crush","💘"],["colega","🤝"]].forEach(([r,e])=>{ const bt=el("button",null,e+" "+r); bt.type="button"; bt.onclick=()=>{ $("#pesRole").value=r; if(!$("#pesEmoji").value) $("#pesEmoji").value=e; }; rc.append(bt); });
  $("#pesDel").classList.toggle("hidden",!p); openSheet("shPessoa"); }
$("#pesSave").onclick=async()=>{ const name=$("#pesName").value.trim(); if(!name){ toast("Coloca o nome"); return; } const of=($("#pesOf [aria-pressed=true]")||{}).dataset?.v||S.me; const st=JSON.parse(JSON.stringify(S.games.pessoas));
  const data={name,role:$("#pesRole").value.trim()||"pessoa querida",emoji:$("#pesEmoji").value.trim().slice(0,4),note:$("#pesNote").value.trim(),of};
  let newId=null; if(editing){ const x=st.list.find(y=>y.id===editing.id); Object.assign(x,data); } else { newId=uidX(); st.list.push({id:newId,...data}); }
  await pput(st); closeSheets(); rPes(); if(newId&&window.BeleLook) setTimeout(()=>{ toast("agora monta o visual de "+name+" ✨"); window.BeleLook.editPerson(newId); },250); };
$("#pesDel").onclick=async()=>{ if(!editing||!confirm(`Tirar ${editing.name} da lista?`)) return; const st=JSON.parse(JSON.stringify(S.games.pessoas)); st.list=st.list.filter(y=>y.id!==editing.id); await pput(st); closeSheets(); rPes(); };
if(window.BeleGames){ const o=window.BeleGames.onRemote; window.BeleGames.onRemote=id=>{ o&&o(id); if(id==="pessoas"&&S.view==="pessoas") rPes(); }; }
})();
