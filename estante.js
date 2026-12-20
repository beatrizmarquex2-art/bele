/* ======== BELE · estante: "livros favoritos da Bê" (toca na estante da casinha) ========
   Capas ficam no site. Os arquivos: o domínio público (O Espelho) vai junto; os outros ficam no storage PRIVADO, enviados por vocês aqui mesmo. */
(function(){
"use strict";
const B=window.B; if(!B) return; const {S,sb,el,toast}=B;
const LIVROS=[
 {id:"agua-viva",t:"Água viva",a:"Clarice Lispector"},
 {id:"roube-como-um-artista",t:"Roube como um artista",a:"Austin Kleon"},
 {id:"cartas-jovem-poeta",t:"Cartas a um jovem poeta",a:"Rainer Maria Rilke"},
 {id:"ato-criativo",t:"O ato criativo: uma forma de ser",a:"Rick Rubin"},
 {id:"essencialismo",t:"Essencialismo",a:"Greg McKeown"},
 {id:"morte-mesopotamia",t:"Morte na Mesopotâmia",a:"Agatha Christie"},
 {id:"o-espelho",t:"O espelho",a:"Machado de Assis",pub:"estante/o-espelho.pdf"}];
const ID="estante_bia", LS="bele_estante_bia";
let ST=null, ov=null;
async function load(){ let st=null; try{ const {data,error}=await sb.from("games").select("*").eq("id",ID).maybeSingle(); if(!error&&data&&data.state) st=data.state; }catch(e){} if(!st){ try{ st=JSON.parse(localStorage.getItem(LS)||"null"); }catch(e){} } ST=Object.assign({files:{}},st||{}); }
function save(){ try{ localStorage.setItem(LS,JSON.stringify(ST)); }catch(e){} try{ sb.from("games").upsert({id:ID,state:ST,updated_at:new Date().toISOString()}).then(()=>{},()=>{}); }catch(e){} }
const css=document.createElement("style"); css.textContent=`
#estov{position:fixed;inset:0;z-index:9000;background:rgba(20,10,16,.95);overflow:auto;padding:16px 14px 30px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:14px}
#estov h2{margin:4px 0 0;font:700 20px 'Pixelify Sans',monospace,sans-serif;color:#ffc6df;text-align:center}
#estov .esg{width:min(640px,100%);display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
#estov .esc{background:#2a1622;border:3px solid #5a3a4e;border-radius:8px;padding:5px;display:flex;flex-direction:column;gap:4px;box-shadow:0 4px 0 #1a0d15}
#estov .esc img{width:100%;height:auto;border-radius:5px;background:#1a0d15}
#estov .esc b{font-size:11px;line-height:1.2}#estov .esc small{opacity:.75;font-size:10px}
#estov .esb{border:0;border-radius:9px;padding:8px 6px;font:700 13px sans-serif;cursor:pointer;background:#ff5fa2;color:#2a0f1c;text-align:center}
#estov .esb.alt{background:#5a3a4e;color:#ffe6f1}
#estov .esx{border:0;border-radius:10px;padding:10px 20px;background:#5a3a4e;color:#fff;font:700 14px sans-serif}
#estov input[type=file]{display:none}`;
document.head.append(css);
async function baixar(l){ const f=ST.files[l.id]; try{ if(l.pub){ const a=document.createElement("a"); a.href=l.pub; a.download=l.t+".pdf"; document.body.append(a); a.click(); a.remove(); return; }
  if(!f){ return; } const {data,error}=await sb.storage.from("fotos").createSignedUrl(f.path,300,{download:f.name||l.t}); if(error||!data) throw error; const a=document.createElement("a"); a.href=data.signedUrl; a.download=f.name||l.t; document.body.append(a); a.click(); a.remove(); }
  catch(e){ toast("não consegui baixar agora 😕"); } }
async function enviar(l,file){ if(!file) return; if(file.size>48*1024*1024){ toast("arquivo grande demais (máx ~48 MB)"); return; } const ext=((file.name.split(".").pop()||"pdf").toLowerCase()).replace(/[^a-z0-9]/g,"").slice(0,5)||"pdf"; toast("enviando… 📚");
  try{ const path=`${S.me}/livros/${l.id}.${ext}`; const {error}=await sb.storage.from("fotos").upload(path,file,{contentType:file.type||(ext==="epub"?"application/epub+zip":"application/pdf"),upsert:true}); if(error) throw error; ST.files[l.id]={path,name:l.t+"."+ext,by:S.me,at:Date.now()}; save(); toast("guardado só pra vocês duas 🔒"); draw(); }
  catch(e){ toast("não consegui enviar 😕"); } }
function draw(){ if(!ov) return; ov.innerHTML="";
  ov.append(Object.assign(el("h2",null,"📚 livros favoritos da Bê"),{}));
  const g=el("div","esg"); LIVROS.forEach(l=>{ const c=el("div","esc"); const im=new Image(); im.src="estante/"+l.id+".jpg"; im.alt=l.t; c.append(im); c.append(el("b",null,l.t)); c.append(el("small",null,l.a));
    const has=l.pub||ST.files[l.id];
    if(has){ const b=el("button","esb","⬇️ baixar"); b.onclick=()=>baixar(l); c.append(b); }
    const up=el("label","esb alt",has&&!l.pub?"trocar arquivo":(l.pub?"":"📤 enviar o arquivo")); if(up.textContent){ const fi=el("input"); fi.type="file"; fi.accept=".pdf,.epub,application/pdf,application/epub+zip"; fi.onchange=()=>enviar(l,fi.files[0]); up.append(fi); c.append(up); }
    g.append(c); }); ov.append(g);
  ov.append(el("small",null,"os arquivos enviados ficam no armazenamento privado do BeLe, só vocês duas acessam 🔒"));
  const x=el("button","esx","fechar"); x.onclick=close; ov.append(x); }
function close(){ if(ov){ ov.remove(); ov=null; } }
async function open(){ if(ov) return; ov=el("div"); ov.id="estov"; document.body.append(ov); if(!ST) await load(); draw(); }
window.BeleEstante={open,close};
window.addEventListener("bele-estante",open);
})();
