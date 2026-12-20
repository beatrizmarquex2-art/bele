/* ======== BELE · jogos 4: quebra-cabeça com fotos, desenha e adivinha, ritmo (bateria/guitarra) ======== */
(function(){
const {S,sb,$,el,toast,shuffle,nameOf,LOADERS}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const pick=a=>a[Math.floor(Math.random()*a.length)];
const norm=t=>(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z ]/g,"").trim();
function burst(t){ const b=el("div","burst",t); document.body.append(b); setTimeout(()=>b.remove(),1200); }
function earn(label){ const g=window.BeleLoja?window.BeleLoja.earn("game",3,15):0; toast(g?`+${g} 🪙 ${label}`:label); burst("⭐"); }
const J=()=>window.BeleJogos2;
async function st(k,def){ if(!S.me) return def; const p=await J().progOf(S.me); p.j4=p.j4||{}; if(!p.j4[k]) p.j4[k]=def; return p.j4[k]; }
const save=()=>J()&&J().saveProg();
const play=g=>J()&&J().countPlay(g);
const on=v=>S.view===v;
const GAMES=["puzzle","slide","gartic","ritmo"];
GAMES.forEach(g=>PARENT[g]="jogos");
const R={}; GAMES.forEach(g=>LOADERS[g]=()=>R[g]());
if(window.BeleGames){ const r=window.BeleGames.render, o=window.BeleGames.onRemote; window.BeleGames.render=v=>{ r&&r(v); if(R[v]) R[v](); }; window.BeleGames.onRemote=id=>{ o&&o(id); if(id==="gartic"&&on("gartic")) gRemote(); if(id==="puzzle"&&on("puzzle")){ const r=S.games.puzzle; if(r&&r.by!==S.me) pzAdopt(r); } if(id==="slide"&&on("slide")){ const r=S.games.slide; if(r&&r.by!==S.me) slAdopt(r); } }; }

/* =================== 🧩 QUEBRA-CABEÇA COM FOTO =================== */
let pz={n:3,src:null,path:null,order:[],sel:-1,moves:0,done:false,img:null}, pzPhotos=null, pzFolder=null, pzResumed=false;
async function pzLoad(){ pzPhotos=[]; pzFolder=[];
  /* só as fotos da pasta dos jogos (as enviadas aqui + as do pacote em jogos-img/). nada do álbum, diário ou infância */
  try{ const f=await sb.from("album").select("id,photo_path,user_id").eq("kind","puzzle").order("created_at",{ascending:false}).limit(200); pzFolder=(f.data||[]); }catch(e){}
  (window.jogoStaticPaths?window.jogoStaticPaths():[]).forEach(p=>pzFolder.push({id:"s:"+p,photo_path:p,user_id:null}));
  try{ const all=pzFolder.map(x=>x.photo_path); if(all.length) await signed(all); }catch(e){} }
R.puzzle=async()=>{ const box=$("#puzzle-body"); if(pzPhotos===null){ box.innerHTML='<div class="spinner"></div>'; await pzLoad(); }
  if(!pzResumed){ pzResumed=true; try{ const {data}=await sb.from("games").select("*").eq("id","puzzle").maybeSingle(); const sv=data&&data.state; if(sv&&sv.path&&!sv.done){ S.games.puzzle=sv; await pzAdopt(sv); return; } }catch(e){} }
  drawPz(); };
function pzKeep(){ if(!S.me) return; pzPush(); J().progOf(S.me).then(pr=>{ pr.j4=pr.j4||{}; pr.j4.pz=pz.path?{path:pz.path,n:pz.n,order:pz.order,moves:pz.moves,done:pz.done}:null; save(); }); }
function pzStart(path,resume){ const src=S.urls[path]; if(!src){ toast("não achei essa foto"); return; } const img=new Image(); img.onload=()=>{ pz.img=img; pz.src=src; pz.path=path; const N=pz.n*pz.n;
    if(resume&&resume.order&&resume.order.length===N){ pz.order=resume.order; pz.moves=resume.moves||0; pz.done=false; }
    else { let o; do{ o=shuffle(Array.from({length:N},(_,i)=>i)); }while(o.every((v,i)=>v===i)); pz.order=o; pz.moves=0; pz.done=false; play("puzzle"); }
    pz.sel=-1; pzKeep(); drawPz(); }; img.onerror=()=>{ toast("não consegui abrir essa foto"); pz.src=null; drawPz(); }; img.src=src; }
async function pzUpload(files){ const box=$("#puzzle-body"); toast(files.length>1?`Guardando ${files.length} fotos…`:"Guardando a foto…"); let last=null;
  for(const f of files){ try{ const photo_path=await uploadPhoto(f,"puzzle"); const {data}=await sb.from("album").insert({photo_path,caption:"",kind:"puzzle"}).select("id,photo_path,user_id").single(); if(data){ pzFolder.unshift(data); last=photo_path; } }catch(e){ toast("Uma foto não subiu 😕"); } }
  if(pzFolder.length) await signed(pzFolder.map(x=>x.photo_path)); toast("Guardada na pasta 📁"); drawPz(); }
let pzSel=null; /* modo "apagar várias": Set de ids selecionados */
function thumb(path,onDel,selId){ const w=el("div","pzt"); const b=el("button","pzthumb"); b.style.backgroundImage=`url("${S.urls[path]}")`; b.onclick=()=>pzStart(path); w.append(b);
  if(pzSel&&selId!=null){ b.onclick=()=>{ if(pzSel.has(selId)) pzSel.delete(selId); else pzSel.add(selId); drawPz(); }; if(pzSel.has(selId)){ b.style.outline="4px solid var(--pink2)"; b.style.outlineOffset="-4px"; w.append(el("span","pzdel","✓")); } return w; }
  if(onDel){ const x=el("button","pzdel","×"); x.onclick=e=>{ e.stopPropagation(); if(confirm("Tirar essa foto da pasta?")) onDel(); }; w.append(x); } return w; }
function drawPz(){ const box=$("#puzzle-body"); box.innerHTML="";
  const sz=el("div","chips"); [3,4,5,6].forEach(n=>{ const b=el("button",null,`${n}×${n}`); b.setAttribute("aria-pressed",String(pz.n===n)); b.onclick=()=>{ pz.n=n; if(pz.path) pzStart(pz.path); else drawPz(); }; sz.append(b); }); box.append(sz);
  if(!pz.src){
    const fb=el("div","box"); fb.style.marginTop="14px"; fb.append(el("div","label","📁 pasta do quebra-cabeça"));
    fb.append(el("p","muted","só as fotos daqui: o que uma sobe, a outra vê também."));
    const g=el("div","pzpick"); const up=el("label","pzup"); up.innerHTML="<span>＋</span><small>guardar fotos</small>"; const inp=el("input"); inp.type="file"; inp.accept="image/*"; inp.multiple=true; inp.onchange=e=>{ const fs=[...e.target.files]; inp.value=""; if(fs.length) pzUpload(fs); }; up.append(inp); g.append(up);
    (pzFolder||[]).forEach(x=>{ if(!S.urls[x.photo_path]) return; if(pzSel&&x.user_id!==S.me) return; g.append(thumb(x.photo_path,x.user_id===S.me?async()=>{ await sb.from("album").delete().eq("id",x.id); sb.storage.from("fotos").remove([x.photo_path]); pzFolder=pzFolder.filter(y=>y.id!==x.id); drawPz(); }:null,x.id)); }); fb.append(g);
    const mineN=(pzFolder||[]).filter(x=>x.user_id===S.me).length;
    if(mineN){ const bar=el("div","row"); bar.style.marginTop="6px";
      if(!pzSel) bar.append(btn("🗑 apagar várias","sm",()=>{ pzSel=new Set(); drawPz(); }));
      else { bar.append(btn("selecionar todas","sm",()=>{ (pzFolder||[]).filter(x=>x.user_id===S.me).forEach(x=>pzSel.add(x.id)); drawPz(); }));
        bar.append(btn(`apagar ${pzSel.size} foto(s)`,"sm",async()=>{ if(!pzSel.size) return toast("Toca nas fotos que quer tirar"); if(!confirm(`Apagar ${pzSel.size} foto(s) da pasta? Não dá pra desfazer.`)) return; const ids=[...pzSel]; const paths=(pzFolder||[]).filter(x=>pzSel.has(x.id)).map(x=>x.photo_path); try{ const {error}=await sb.from("album").delete().in("id",ids).eq("user_id",S.me); if(error) throw error; sb.storage.from("fotos").remove(paths); pzFolder=pzFolder.filter(x=>!pzSel.has(x.id)); toast(`${ids.length} foto(s) apagada(s)`); }catch(e){ toast("Não consegui apagar agora 😕"); } pzSel=null; drawPz(); }));
        bar.append(btn("cancelar","sm",()=>{ pzSel=null; drawPz(); })); }
      fb.append(bar); }
    box.append(fb);
    if((pzPhotos||[]).length){ const ob=el("div","box"); ob.style.marginTop="14px"; ob.append(el("div","label","outras fotos de vocês")); ob.append(el("p","muted","do álbum, das fotos de infância e do diário.")); const g2=el("div","pzpick"); pzPhotos.forEach(pth=>{ if(S.urls[pth]) g2.append(thumb(pth)); }); ob.append(g2); box.append(ob); }
    return; }
  const top=el("div","gstat"); top.style.marginTop="12px"; const ok=pz.order.filter((v,i)=>v===i).length; top.innerHTML=`<span>no lugar <b>${ok}/${pz.order.length}</b></span><span>trocas <b>${pz.moves}</b></span>`; box.append(top);
  const n=pz.n, W=Math.min(360,(window.innerWidth||390)-36), P=W/n, iw=pz.img.naturalWidth, ih=pz.img.naturalHeight, s=W/Math.min(iw,ih), bw=iw*s, bh=ih*s, ox=(bw-W)/2, oy=(bh-W)/2;
  const g=el("div","pzboard"+(pz.done?" done":"")); g.style.width=W+"px"; g.style.height=W+"px"; g.style.gridTemplateColumns=`repeat(${n},1fr)`;
  pz.order.forEach((v,i)=>{ const c=el("button","pzp"+(i===pz.sel?" sel":"")+(v===i&&!pz.done?" ok":"")); const r=Math.floor(v/n), q=v%n; c.style.backgroundImage=`url("${pz.src}")`; c.style.backgroundSize=`${bw}px ${bh}px`; c.style.backgroundPosition=`${-(ox+q*P)}px ${-(oy+r*P)}px`;
    c.onclick=()=>{ if(pz.done) return; if(pz.sel<0){ pz.sel=i; drawPz(); return; } if(pz.sel===i){ pz.sel=-1; drawPz(); return; } const a=pz.sel; [pz.order[a],pz.order[i]]=[pz.order[i],pz.order[a]]; pz.sel=-1; pz.moves++; if(pz.order.every((v,k)=>v===k)){ pz.done=true; earn("foto montada"); } pzKeep(); drawPz(); }; g.append(c); });
  const wrap=el("div","pzwrap"); wrap.append(g); box.append(wrap);
  const row=el("div","row"); row.style.marginTop="12px"; row.append(btn("Embaralhar","sm",()=>pzStart(pz.path))); row.append(btn("Outra foto","sm",()=>{ pz.src=null; pz.path=null; pzKeep(); drawPz(); }));
  const peek=btn("👁 espiar","sm",()=>{}); peek.onpointerdown=()=>g.classList.add("peek"); peek.onpointerup=peek.onpointerleave=()=>g.classList.remove("peek"); g.style.setProperty("--full",`url("${pz.src}")`); g.style.setProperty("--bw",bw+"px"); g.style.setProperty("--bh",bh+"px"); g.style.setProperty("--ox",-ox+"px"); g.style.setProperty("--oy",-oy+"px"); row.append(peek); box.append(row);
  box.append(el("p","muted",pz.done?"montou! 💗":"toca em duas peças pra trocar de lugar. segura o espiar pra ver a foto inteira. o progresso fica salvo."));
}

/* ---- ao vivo: as duas veem o mesmo tabuleiro ---- */
function pzPush(){ if(!S.me) return; const state=pz.path?{path:pz.path,n:pz.n,order:pz.order,moves:pz.moves,done:pz.done,by:S.me,t:Date.now()}:{path:null,by:S.me,t:Date.now()}; S.games.puzzle=state; sb.from("games").upsert({id:"puzzle",state,updated_at:new Date().toISOString()}).then(()=>{},()=>{}); }
function pzAdopt(r){ return new Promise(res=>{ if(!r||!r.path){ pz.src=null; pz.path=null; pz.sel=-1; drawPz(); res(); return; }
  signed([r.path]).then(()=>{ const src=S.urls[r.path]; if(!src){ res(); return; } const img=new Image(); img.onload=()=>{ pz.n=r.n; pz.img=img; pz.src=src; pz.path=r.path; pz.order=(r.order||[]).slice(); pz.moves=r.moves||0; pz.done=!!r.done; pz.sel=-1; drawPz(); res(); }; img.onerror=()=>res(); img.src=src; },()=>res()); }); }

/* =================== 🔳 QUEBRA-CABEÇA DESLIZANTE (ao vivo, com as mesmas fotos) =================== */
let sl={n:3,path:null,tiles:[],moves:0,done:false,img:null}, slLoaded=false;
function slShuffle(n){ const N=n*n; const t=Array.from({length:N},(_,i)=>i); let b=N-1,prev=-1;
  for(let k=0;k<N*25;k++){ const r=Math.floor(b/n),c=b%n,opts=[]; if(r>0)opts.push(b-n); if(r<n-1)opts.push(b+n); if(c>0)opts.push(b-1); if(c<n-1)opts.push(b+1); const cand=opts.filter(x=>x!==prev); const m=cand[Math.floor(Math.random()*cand.length)]; t[b]=t[m]; t[m]=N-1; prev=b; b=m; }
  return t.every((v,i)=>v===i)?slShuffle(n):t; }
function slPush(){ if(!S.me) return; const state=sl.path?{path:sl.path,n:sl.n,tiles:sl.tiles,moves:sl.moves,done:sl.done,by:S.me,t:Date.now()}:{path:null,by:S.me,t:Date.now()}; S.games.slide=state; sb.from("games").upsert({id:"slide",state,updated_at:new Date().toISOString()}).then(()=>{},()=>{}); }
function slAdopt(r){ return new Promise(res=>{ if(!r||!r.path){ sl.path=null; sl.img=null; drawSl(); res(); return; }
  signed([r.path]).then(()=>{ const src=S.urls[r.path]; if(!src){ res(); return; } const img=new Image(); img.onload=()=>{ sl.n=r.n; sl.img=img; sl.src=src; sl.path=r.path; sl.tiles=(r.tiles||[]).slice(); sl.moves=r.moves||0; sl.done=!!r.done; drawSl(); res(); }; img.onerror=()=>res(); img.src=src; },()=>res()); }); }
R.slide=async()=>{ const box=$("#slide-body"); if(pzPhotos===null){ box.innerHTML='<div class="spinner"></div>'; await pzLoad(); }
  if(!slLoaded){ slLoaded=true; try{ const {data}=await sb.from("games").select("*").eq("id","slide").maybeSingle(); const sv=data&&data.state; if(sv&&sv.path&&!sv.done){ S.games.slide=sv; await slAdopt(sv); return; } }catch(e){} }
  drawSl(); };
function slStart(path){ const src=S.urls[path]; if(!src){ toast("não achei essa foto"); return; } const img=new Image(); img.onload=()=>{ sl.img=img; sl.src=src; sl.path=path; sl.tiles=slShuffle(sl.n); sl.moves=0; sl.done=false; play("slide"); slPush(); drawSl(); }; img.onerror=()=>toast("não consegui abrir essa foto"); img.src=src; }
async function slUpload(files){ toast(files.length>1?`Guardando ${files.length} fotos…`:"Guardando a foto…");
  for(const f of files){ try{ const photo_path=await uploadPhoto(f,"puzzle"); const {data}=await sb.from("album").insert({photo_path,caption:"",kind:"puzzle"}).select("id,photo_path,user_id").single(); if(data){ (pzFolder=pzFolder||[]).unshift(data); } }catch(e){ toast("Uma foto não subiu 😕"); } }
  if(pzFolder&&pzFolder.length) await signed(pzFolder.map(x=>x.photo_path)); toast("Guardada na pasta 📁"); drawSl(); }
function slThumb(path){ const w=el("div","pzt"); const b=el("button","pzthumb"); b.style.backgroundImage=`url("${S.urls[path]}")`; b.onclick=()=>slStart(path); w.append(b); return w; }
function drawSl(){ const box=$("#slide-body"); box.innerHTML="";
  const sz=el("div","chips"); [3,4,5].forEach(n=>{ const b=el("button",null,`${n}×${n}`); b.setAttribute("aria-pressed",String(sl.n===n)); b.onclick=()=>{ sl.n=n; if(sl.path) slStart(sl.path); else drawSl(); }; sz.append(b); }); box.append(sz);
  if(!sl.path){ const fb=el("div","box"); fb.style.marginTop="14px"; fb.append(el("div","label","📁 as mesmas fotos do quebra-cabeça"));
    fb.append(el("p","muted","escolhe uma foto pra começar. as duas veem o mesmo tabuleiro e deslizam as peças juntas."));
    const g=el("div","pzpick"); const up=el("label","pzup"); up.innerHTML="<span>＋</span><small>guardar fotos</small>"; const inp=el("input"); inp.type="file"; inp.accept="image/*"; inp.multiple=true; inp.hidden=true; inp.onchange=e=>{ const fs=[...e.target.files]; inp.value=""; if(fs.length) slUpload(fs); }; up.append(inp); g.append(up);
    (pzFolder||[]).forEach(x=>{ if(S.urls[x.photo_path]) g.append(slThumb(x.photo_path)); }); fb.append(g); box.append(fb);
    if((pzPhotos||[]).length){ const ob=el("div","box"); ob.style.marginTop="14px"; ob.append(el("div","label","outras fotos de vocês")); ob.append(el("p","muted","do álbum, das fotos de infância e do diário.")); const g2=el("div","pzpick"); pzPhotos.forEach(pth=>{ if(S.urls[pth]) g2.append(slThumb(pth)); }); ob.append(g2); box.append(ob); }
    return; }
  const n=sl.n, N=n*n, blank=N-1, top=el("div","gstat"); top.style.marginTop="12px"; const ok=sl.tiles.filter((v,i)=>v===i&&v!==blank).length; top.innerHTML=`<span>no lugar <b>${ok}/${N-1}</b></span><span>movimentos <b>${sl.moves}</b></span>`; box.append(top);
  const W=Math.min(360,(window.innerWidth||390)-36), P=W/n, iw=sl.img.naturalWidth, ih=sl.img.naturalHeight, s=W/Math.min(iw,ih), bw=iw*s, bh=ih*s, ox=(bw-W)/2, oy=(bh-W)/2;
  const g=el("div","pzboard"+(sl.done?" done":"")); g.style.width=W+"px"; g.style.height=W+"px"; g.style.gridTemplateColumns=`repeat(${n},1fr)`;
  sl.tiles.forEach((v,i)=>{ const c=el("button","pzp"+(v===i&&v!==blank&&!sl.done?" ok":""));
    if(v===blank&&!sl.done){ c.style.background="transparent"; c.disabled=true; g.append(c); return; }
    const r=Math.floor(v/n), q=v%n; c.style.backgroundImage=`url("${sl.src}")`; c.style.backgroundSize=`${bw}px ${bh}px`; c.style.backgroundPosition=`${-(ox+q*P)}px ${-(oy+r*P)}px`;
    c.onclick=()=>{ if(sl.done) return; const b=sl.tiles.indexOf(blank); const same=Math.floor(b/n)===Math.floor(i/n), adj=(same&&Math.abs(b-i)===1)||(b%n===i%n&&Math.abs(b-i)===n); if(!adj) return; sl.tiles[b]=sl.tiles[i]; sl.tiles[i]=blank; sl.moves++; if(sl.tiles.every((x,k)=>x===k)){ sl.done=true; earn("foto montada"); } slPush(); drawSl(); }; g.append(c); });
  const wrap=el("div","pzwrap"); wrap.append(g); box.append(wrap);
  const row=el("div","row"); row.style.marginTop="12px"; row.append(btn("Embaralhar","sm",()=>slStart(sl.path))); row.append(btn("Outra foto","sm",()=>{ sl.path=null; sl.img=null; slPush(); drawSl(); }));
  const peek=btn("👁 espiar","sm",()=>{}); peek.onpointerdown=()=>g.classList.add("peek"); peek.onpointerup=peek.onpointerleave=()=>g.classList.remove("peek"); g.style.setProperty("--full",`url("${sl.src}")`); g.style.setProperty("--bw",bw+"px"); g.style.setProperty("--bh",bh+"px"); g.style.setProperty("--ox",-ox+"px"); g.style.setProperty("--oy",-oy+"px"); row.append(peek); box.append(row);
  box.append(el("p","muted",sl.done?"montaram! 💗":"toca numa peça ao lado do espaço vazio pra deslizar. vocês duas mexem no mesmo tabuleiro, ao vivo."));
}

/* =================== 🖍️ DESENHA E ADIVINHA =================== */
const GW=["coração","gato","cachorro","sol","lua","estrela","casa","árvore","flor","bolo","pizza","sorvete","guitarra","bateria","violão","microfone","fone de ouvido","óculos","celular","avião","carro","bicicleta","barco","praia","montanha","chuva","arco-íris","nuvem","fantasma","abóbora","bruxa","vampiro","beijo","anel","presente","balão","vela","livro","lápis","tesoura","chave","cadeado","relógio","cama","sofá","televisão","computador","câmera","pipoca","hambúrguer","batata frita","café","chocolate","morango","banana","melancia","uva","abacaxi","cenoura","ovo","peixe","tubarão","polvo","borboleta","abelha","aranha","cobra","tartaruga","coelho","pato","galinha","vaca","porco","cavalo","girafa","elefante","leão","macaco","urso","pinguim","dinossauro","dragão","sereia","unicórnio","coroa","espada","escudo","castelo","foguete","planeta","robô","alien","palhaço","mágico","esqueleto","zumbi","boneco de neve","guarda-chuva","mochila","sapato","vestido","chapéu","meia","bolsa","batom","escova de dente","sabonete","privada","banheira","geladeira","fogão","garfo","colher","copo","garrafa","vinho","cerveja","bandeira","semáforo","ponte","igreja","hospital","escola","dinheiro","cartas","dado","xadrez","futebol","piscina","tatuagem","selfie","namoradas","abraço","sono","saudade","ciúme","encontro"];
let gStroke=null, gBase=[], gColor="#2a1622", gSize=6, gT=null;
const gst=()=>S.games.gartic||null;
let gMine=null;
async function gSave(state){ S.games.gartic=state; if(state.drawer===S.me) gMine=state; await sb.from("games").upsert({id:"gartic",state,updated_at:new Date().toISOString()}); }
R.gartic=async()=>{ if(S.games.gartic===undefined){ const {data}=await sb.from("games").select("*").eq("id","gartic").maybeSingle(); S.games.gartic=data?data.state:null; } drawG(); };
function gRemote(){ const s=gst(); if(s&&gMine&&s.drawer===S.me&&s.at===gMine.at){ S.games.gartic={...gMine,guesses:s.guesses,status:s.status,winner:s.winner,score:s.score}; gMine=S.games.gartic; if(s.status==="draw"){ renderGuesses(); return; } } drawG(); }
function drawG(){ const box=$("#gartic-body"); if(!box) return; box.innerHTML=""; const s=gst();
  const sc=(s&&s.score)||{}; const top=el("div","gstat"); top.innerHTML=S.members.map(u=>`<span>${nameOf(u)} <b>${sc[u]||0}</b></span>`).join(""); box.append(top);
  if(!s||s.status!=="draw"){ const b=el("div","box");
    if(s&&s.status==="done"){ b.append(el("p","res",s.winner?`${nameOf(s.winner)} acertou: ${s.word} 🎉`:`ninguém acertou, era ${s.word}`)); if(s.strokes&&s.strokes.length){ const cv=gCanvas(false); b.append(cv.wrap); paintG(cv.c,s.strokes); } }
    b.append(el("p","muted",S.partner?"uma desenha, a outra chuta ao vivo. quem acerta ganha 2, quem desenhou ganha 1.":"chama ela pra jogar junto ✦"));
    b.append(el("div","label","escolhe o que você vai desenhar")); const ch=el("div","chips"); shuffle(GW.slice()).slice(0,3).forEach(w=>{ const x=el("button",null,w); x.onclick=()=>gNew(w); ch.append(x); }); b.append(ch);
    box.append(b); return; }
  const me=s.drawer===S.me;
  if(me){ const hd=el("div","gword"); hd.innerHTML=`desenha: <b>${s.word}</b>`; box.append(hd); }
  else { const hd=el("div","gword"); hd.innerHTML=`${nameOf(s.drawer)} tá desenhando · <b>${[...s.word].map(c=>c===" "?"  ":"_").join(" ")}</b> <small>(${s.word.replace(/ /g,"").length} letras)</small>`; box.append(hd); }
  const cv=gCanvas(me); box.append(cv.wrap); paintG(cv.c,s.strokes||[]);
  if(me){ const tools=el("div","gtools"); ["#2a1622","#ff5fa2","#e23b3b","#ff8a3d","#ffd84d","#3aa65a","#3d7bff","#8e5bd6","#8a5a3b","#ffffff"].forEach(c=>{ const t=el("button","gcol"+(c===gColor?" on":"")); t.style.background=c; t.onclick=()=>{ gColor=c; tools.querySelectorAll(".gcol").forEach(z=>z.classList.toggle("on",z===t)); }; tools.append(t); });
    [3,6,14].forEach(z=>{ const t=el("button","gsz"+(z===gSize?" on":"")); t.innerHTML=`<i style="width:${z+2}px;height:${z+2}px"></i>`; t.onclick=()=>{ gSize=z; tools.querySelectorAll(".gsz").forEach(q=>q.classList.toggle("on",q===t)); }; tools.append(t); }); box.append(tools);
    const row=el("div","row"); row.append(btn("↶ desfazer","sm",()=>{ const n=JSON.parse(JSON.stringify(gst())); n.strokes.pop(); gSave(n); paintG(cv.c,n.strokes); })); row.append(btn("limpar","sm",()=>{ const n=JSON.parse(JSON.stringify(gst())); n.strokes=[]; gSave(n); paintG(cv.c,[]); })); row.append(btn("desistir","sm",()=>{ const n=JSON.parse(JSON.stringify(gst())); n.status="done"; n.winner=null; gSave(n).then(drawG); })); box.append(row);
    const gl=el("div","glist"); gl.id="gGuess"; box.append(gl); renderGuesses(); wireDraw(cv.c); }
  else { const row=el("div","row"); row.style.marginTop="10px"; const inp=el("input"); inp.placeholder="Chuta aqui…"; inp.maxLength=40; row.append(inp); const go=btn("➤","primary",()=>gGuess(inp)); row.append(go); inp.onkeydown=e=>{ if(e.key==="Enter") gGuess(inp); }; box.append(row);
    const gl=el("div","glist"); gl.id="gGuess"; box.append(gl); renderGuesses(); }
}
function renderGuesses(){ const gl=$("#gGuess"); const s=gst(); if(!gl||!s) return; gl.innerHTML=""; (s.guesses||[]).slice(-8).reverse().forEach(g=>gl.append(el("div","gg",`${nameOf(g.u)}: ${g.t}`))); if(s.status==="done") drawG(); }
function gCanvas(draw){ const wrap=el("div","gwrap"); const c=el("canvas"); c.width=720; c.height=720; c.className="gcv"+(draw?" draw":""); wrap.append(c); return {wrap,c}; }
function paintG(c,strokes){ const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.lineCap="round"; x.lineJoin="round"; strokes.forEach(st=>drawStroke(x,st,c.width)); }
function drawStroke(x,[col,sz,pts],W){ x.strokeStyle=col; x.lineWidth=sz*W/360; x.beginPath(); for(let i=0;i<pts.length;i+=2){ const a=pts[i]/1000*W, b=pts[i+1]/1000*W; i?x.lineTo(a,b):x.moveTo(a,b); } if(pts.length===2) x.lineTo(pts[0]/1000*W+.1,pts[1]/1000*W); x.stroke(); }
function wireDraw(c){ const pos=e=>{ const r=c.getBoundingClientRect(); return [Math.round((e.clientX-r.left)/r.width*1000),Math.round((e.clientY-r.top)/r.height*1000)]; };
  c.onpointerdown=e=>{ c.setPointerCapture(e.pointerId); gBase=((gst()||{}).strokes||[]).slice(); gStroke=[gColor,gSize,pos(e)]; };
  c.onpointermove=e=>{ if(!gStroke) return; const p=pos(e), q=gStroke[2]; if(Math.abs(p[0]-q[q.length-2])+Math.abs(p[1]-q[q.length-1])<6) return; q.push(...p); const x=c.getContext("2d"); x.lineCap="round"; drawStroke(x,[gStroke[0],gStroke[1],q.slice(-4)],c.width); gQueue(); };
  c.onpointerup=c.onpointercancel=()=>{ if(!gStroke) return; const x=c.getContext("2d"); drawStroke(x,gStroke,c.width); gQueue(true); }; }
function gQueue(end){ const s=gst(); if(!s||!gStroke) return; const n=JSON.parse(JSON.stringify(s)); n.strokes=gBase.concat([JSON.parse(JSON.stringify(gStroke))]); clearTimeout(gT); if(end){ gStroke=null; gSave(n); return; } gT=setTimeout(()=>gSave(n),450); }
async function gNew(word){ const s=gst()||{}; await gSave({word,drawer:S.me,strokes:[],guesses:[],status:"draw",winner:null,score:s.score||{},at:Date.now()}); play("gartic"); drawG(); }
async function gGuess(inp){ const t=inp.value.trim(); if(!t) return; inp.value=""; const {data}=await sb.from("games").select("*").eq("id","gartic").maybeSingle(); const s=data?data.state:gst(); if(!s||s.status!=="draw") { drawG(); return; }
  s.guesses=(s.guesses||[]).concat([{u:S.me,t}]); if(norm(t)===norm(s.word)){ s.status="done"; s.winner=S.me; s.score=s.score||{}; s.score[S.me]=(s.score[S.me]||0)+2; s.score[s.drawer]=(s.score[s.drawer]||0)+1; earn("acertou o desenho"); }
  else { const a=norm(t), b=norm(s.word); if(a.length>2&&(b.includes(a)||a.includes(b))) toast("quase! 🔥"); }
  await gSave(s); drawG(); }

/* =================== 🥁🎸 RITMO =================== */
let RUN=null; const OUT=()=>RUN||ac().destination;
let AC=null; const ac=()=>{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); return AC; };
let NOISE=null; function noise(){ const a=ac(); if(!NOISE){ NOISE=a.createBuffer(1,a.sampleRate,a.sampleRate); const d=NOISE.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; } return NOISE; }
function env(g,t,v,d){ g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+d); }
const DRUM={
  kick(t){ const a=ac(), o=a.createOscillator(), g=a.createGain(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(42,t+.12); env(g,t,.9,.35); o.connect(g).connect(OUT()); o.start(t); o.stop(t+.4); },
  snare(t){ const a=ac(), n=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain(); n.buffer=noise(); f.type="highpass"; f.frequency.value=1200; env(g,t,.5,.18); n.connect(f).connect(g).connect(OUT()); n.start(t); n.stop(t+.2); const o=a.createOscillator(), g2=a.createGain(); o.frequency.value=190; env(g2,t,.35,.09); o.connect(g2).connect(OUT()); o.start(t); o.stop(t+.12); },
  hat(t){ const a=ac(), n=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain(); n.buffer=noise(); f.type="highpass"; f.frequency.value=7000; env(g,t,.25,.05); n.connect(f).connect(g).connect(OUT()); n.start(t); n.stop(t+.06); },
  crash(t){ const a=ac(), n=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain(); n.buffer=noise(); f.type="highpass"; f.frequency.value=4500; env(g,t,.35,1.1); n.connect(f).connect(g).connect(OUT()); n.start(t); n.stop(t+1.2); },
  tom(t){ const a=ac(), o=a.createOscillator(), g=a.createGain(); o.frequency.setValueAtTime(220,t); o.frequency.exponentialRampToValueAtTime(110,t+.2); env(g,t,.6,.3); o.connect(g).connect(OUT()); o.start(t); o.stop(t+.35); } };
let DIST=null; function dist(){ const a=ac(); if(!DIST){ DIST=a.createWaveShaper(); const k=40, c=new Float32Array(1024); for(let i=0;i<1024;i++){ const x=i/512-1; c[i]=(1+k)*x/(1+k*Math.abs(x)); } DIST.curve=c; const lp=a.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=2800; const g=a.createGain(); g.gain.value=.18; DIST.connect(lp).connect(g).connect(OUT()); } return DIST; }
function gtr(t,f,d=.3){ const a=ac(); [1,1.5,2].forEach((m,i)=>{ const o=a.createOscillator(), g=a.createGain(); o.type="sawtooth"; o.frequency.value=f*m; o.detune.value=i?6:-6; env(g,t,i?.25:.5,d); o.connect(g).connect(dist()); o.start(t); o.stop(t+d+.05); }); }
function bass(t,f,d=.25){ const a=ac(), o=a.createOscillator(), g=a.createGain(), lp=a.createBiquadFilter(); o.type="triangle"; o.frequency.value=f; lp.type="lowpass"; lp.frequency.value=600; env(g,t,.35,d); o.connect(lp).connect(g).connect(OUT()); o.start(t); o.stop(t+d+.05); }
const hz=m=>440*Math.pow(2,(m-69)/12);
/* músicas originais: padrões de 16 passos por compasso */
const SONGS=[
 {id:"rock",name:"rockzinho de garagem",bpm:104,bars:20,K:"x.....x.x.......",S:"....x.......x...",H:"x.x.x.x.x.x.x.x.",T:"..............xx",root:40,riff:[0,0,3,0,5,0,3,7,0,0,3,0,5,3,0,-2]},
 {id:"punk",name:"punk de quarto",bpm:168,bars:24,K:"x...x...x...x...",S:"..x...x...x...x.",H:"x.x.x.x.x.x.x.x.",T:"................",root:45,riff:[0,0,0,0,5,5,5,5,3,3,3,3,7,7,5,5]},
 {id:"funk",name:"tamborzinho",bpm:128,bars:20,K:"x..x..x...x..x..",S:"....x.......x...",H:"..x...x...x...x.",T:"...........x....",root:38,riff:[0,-1,0,3,0,-1,0,5,0,-1,0,3,7,5,3,0]},
 {id:"balada",name:"balada das duas",bpm:76,bars:14,K:"x.......x.x.....",S:"....x.......x...",H:"x.x.x.x.x.x.x.x.",T:"............x.x.",root:43,riff:[0,4,7,4,9,7,4,7,5,9,12,9,7,4,2,4]},
 {id:"metal",name:"metal fofo",bpm:150,bars:20,K:"xxxxxxxxxxxxxxxx",S:"....x.......x...",H:"x...x...x...x...",T:"............xxxx",root:40,riff:[0,0,1,0,0,3,0,0,1,0,6,5,3,1,0,0]}];
const LANES={bateria:[["bumbo","kick","#ff5fa2"],["caixa","snare","#ffd84d"],["chimbal","hat","#7ad0ff"],["tom/prato","tom","#7cf29a"]],guitarra:[["1","g0","#ff5fa2"],["2","g1","#ffd84d"],["3","g2","#7ad0ff"],["4","g3","#7cf29a"]],setinhas:[["←","l","#c24bff"],["↓","d","#00e5ff"],["↑","u","#12fa05"],["→","r","#f9393f"]]};
function blip(t,f){ const a=ac(); const o=a.createOscillator(), g=a.createGain(), o2=a.createOscillator(); o.type="square"; o2.type="square"; o.frequency.value=f; o2.frequency.value=f*1.006; env(g,t,.12,.18); o.connect(g); o2.connect(g); g.connect(OUT()); o.start(t); o2.start(t); o.stop(t+.2); o2.stop(t+.2); }
function arrow(x,cx,cy,r,dir,fill,stroke){ const rot={0:Math.PI,1:Math.PI/2,2:-Math.PI/2,3:0}[dir]; x.save(); x.translate(cx,cy); x.rotate(rot); x.beginPath(); x.moveTo(r,0); x.lineTo(0,-r); x.lineTo(0,-r*.45); x.lineTo(-r,-r*.45); x.lineTo(-r,r*.45); x.lineTo(0,r*.45); x.lineTo(0,r); x.closePath(); if(fill){ x.fillStyle=fill; x.fill(); } if(stroke){ x.lineWidth=6; x.strokeStyle=stroke; x.lineJoin="round"; x.stroke(); } x.restore(); }
function chart(song,inst,dif){ const sp=60/song.bpm/4, notes=[]; const keep=dif==="facil"?.45:dif==="normal"?.8:1;
  const r=(()=>{ let a=song.bpm*7+song.bars; return ()=>{ a=(a*16807)%2147483647; return a/2147483647; }; })();
  if(inst==="bateria"){ for(let b=0;b<song.bars;b++) for(let i=0;i<16;i++){ const t=(b*16+i)*sp; const fill=b%4===3;
      if(song.K[i]==="x"&&(dif!=="facil"||i%4===0)) notes.push({t,l:0});
      if(song.S[i]==="x") notes.push({t,l:1});
      if(song.H[i]==="x"&&dif!=="facil"&&r()<keep&&!(fill&&i>=12)) notes.push({t,l:2});
      if((fill&&song.T[i]==="x")||(b%8===0&&i===0&&b>0)) notes.push({t,l:3,crash:i===0}); } }
  else { const rf=song.riff, uniq=[...new Set(rf)].sort((a,b)=>a-b); const lane=v=>Math.min(3,Math.floor(uniq.indexOf(v)/uniq.length*4));
    for(let b=0;b<song.bars;b++){ const tr=(b%8>=4)?(b%8>=6?5:7):0; for(let i=0;i<16;i++){ const step=dif==="facil"?4:dif==="normal"?2:1; if(i%step) continue; if(dif!=="dificil"&&r()>keep&&i%4) continue; const v=rf[i]; notes.push({t:(b*16+i)*sp,l:lane(v),m:song.root+12+v+tr}); } } }
  return notes; }
let rt=null, rSong=SONGS[0], rInst="bateria", rDif="normal", rSpd=(()=>{ try{ return localStorage.getItem("bele_rspd")||"normal"; }catch(e){ return "normal"; } })(), rOff=(()=>{ try{ return +(localStorage.getItem("bele_roff")||0); }catch(e){ return 0; } })();
const SPD={lenta:380,normal:520,rapida:720};
const SPR={}; function noteSprite(col,w,h){ const k=col+w+"x"+h; if(SPR[k]) return SPR[k]; const c=document.createElement("canvas"); c.width=w*2+8; c.height=h*2+8; const x=c.getContext("2d"); const cx=c.width/2, cy=c.height/2; const gr=x.createRadialGradient(cx-w*.3,cy-h*.4,4,cx,cy,w); gr.addColorStop(0,"#fff"); gr.addColorStop(.35,col); gr.addColorStop(1,col+"cc"); x.fillStyle=gr; x.beginPath(); x.ellipse(cx,cy,w,h,0,0,7); x.fill(); x.lineWidth=3; x.strokeStyle="rgba(255,255,255,.6)"; x.stroke(); SPR[k]=c; return c; }
function stopRun(){ if(RUN){ try{ RUN.gain.setValueAtTime(0,ac().currentTime); RUN.disconnect(); }catch(e){} RUN=null; DIST=null; } if(rt){ cancelAnimationFrame(rt.raf); rt.stop=true; } }
R.ritmo=async()=>{ const best=await st("ritmo",{}); const box=$("#ritmo-body"); box.innerHTML="";
  const ins=el("div","chips"); [["bateria","🥁 bateria"],["guitarra","🎸 guitarra"],["setinhas","⬅️ setinhas"]].forEach(([v,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(rInst===v)); b.onclick=()=>{ rInst=v; R.ritmo(); }; ins.append(b); }); box.append(ins);
  const sp=el("div","chips"); sp.style.marginTop="8px"; [["lenta","🐢 lenta"],["normal","notas normais"],["rapida","⚡ rápida"]].forEach(([v,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(rSpd===v)); b.onclick=()=>{ rSpd=v; try{ localStorage.setItem("bele_rspd",v); }catch(e){} R.ritmo(); }; sp.append(b); }); box.append(sp);
  const df=el("div","chips"); df.style.marginTop="8px"; [["facil","fácil"],["normal","normal"],["dificil","difícil"]].forEach(([v,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(rDif===v)); b.onclick=()=>{ rDif=v; R.ritmo(); }; df.append(b); }); box.append(df);
  const list=el("div","songs"); SONGS.forEach(s=>{ const k=`${s.id}_${rInst}_${rDif}`, bs=best[k]; const b=el("button","song"+(rSong===s?" on":"")); b.innerHTML=`<b>${s.name}</b><small>${s.bpm} bpm · ${bs?`recorde ${bs.score} · ${"★".repeat(bs.stars)}${"☆".repeat(3-bs.stars)}`:"ainda não tocou"}</small>`; b.onclick=()=>{ rSong=s; R.ritmo(); }; list.append(b); }); box.append(list);
  const wrap=el("div","rwrap"); const cv=el("canvas"); cv.width=720; cv.height=1000; cv.className="rcv"; wrap.append(cv); box.append(wrap);
  const top=el("div","gstat"); top.id="rStat"; top.innerHTML="<span>toca em começar</span>"; box.insertBefore(top,wrap);
  rIdle(cv); box.append(btn("Começar","hot block",()=>rStart(cv)));
  const cal=el("details","box"); cal.style.marginTop="10px"; cal.append(el("summary",null,`⚙️ ajuste de atraso (${rOff>0?"+":""}${rOff} ms)`)); const sl=el("input"); sl.type="range"; sl.min=-150; sl.max=150; sl.step=5; sl.value=rOff; sl.className="msl"; const lb=el("p","muted",""); const upd=()=>{ lb.textContent=rOff===0?"se as notas parecerem certas, deixa no zero.":rOff>0?`você tá tocando um pouco depois do som: compensando ${rOff} ms`:`compensando ${-rOff} ms adiantado`; }; sl.oninput=()=>{ rOff=+sl.value; try{ localStorage.setItem("bele_roff",rOff); }catch(e){} cal.firstChild.textContent=`⚙️ ajuste de atraso (${rOff>0?"+":""}${rOff} ms)`; upd(); }; upd(); cal.append(sl,lb,el("p","muted","se você sente que acerta no tempo mas o jogo diz \"ops\", arrasta pra direita (fone bluetooth costuma precisar de +100).")); box.append(cal);
  box.append(el("p","muted","as notas descem, toca na faixa quando elas chegarem na linha. dá pra usar vários dedos. músicas originais do BELE ✦")); };
function rIdle(cv){ const x=cv.getContext("2d"); drawLanes(x,cv,null); }
function rStart(cv){ stopRun(); const a=ac(); RUN=a.createGain(); RUN.connect(a.destination); DIST=null; const t0=a.currentTime+.4+4*60/rSong.bpm; const notes=chart(rSong,rInst,rDif).map(n=>({...n,t:n.t+t0}));
  const sp=60/rSong.bpm/4, end=t0+rSong.bars*16*sp+1;
  rt={notes,t0,end,score:0,combo:0,maxc:0,hit:0,perfect:0,good:0,miss:0,flash:[0,0,0,0],fb:null,raf:0,fx:[]}; play("ritmo");
  for(let i=0;i<4;i++) DRUM.hat(t0-(4-i)*sp*4);
  /* acompanhamento: na bateria, baixo + guitarra base; na guitarra, a bateria toca sozinha */
  for(let b=0;b<rSong.bars;b++){ const tr=(b%8>=4)?(b%8>=6?5:7):0; for(let i=0;i<16;i++){ const t=t0+(b*16+i)*sp;
    if(rInst==="bateria"){ if(i%2===0) bass(t,hz(rSong.root+rSong.riff[i]+tr),sp*1.8); if(i%8===0) gtr(t,hz(rSong.root+12+tr),sp*7); }
    else { if(rSong.K[i]==="x") DRUM.kick(t); if(rSong.S[i]==="x") DRUM.snare(t); if(rSong.H[i]==="x") DRUM.hat(t); if(i%4===0) bass(t,hz(rSong.root+tr),sp*3); } } }
  const press=lane=>{ const real=ac().currentTime, now=real-rOff/1000; rt.flash[lane]=real; let best=null; for(const n of rt.notes){ if(n.done||n.l!==lane) continue; const d=Math.abs(n.t-now); if(d<.16&&(!best||d<Math.abs(best.t-now))) best=n; }
    if(rInst==="bateria") (lane===3&&best&&best.crash?DRUM.crash:DRUM[LANES.bateria[lane][1]])(now); else if(rInst==="setinhas") blip(now,hz((best?best.m:rSong.root+12+[0,3,5,7][lane])+12)); else gtr(now,hz(best?best.m:rSong.root+12+[0,3,5,7][lane]),.25);
    if(best){ best.done=true; const d=Math.abs(best.t-now); const pf=d<.045, gd=d<.09; rt.hit++; if(pf) rt.perfect++; else if(gd) rt.good++; rt.combo++; rt.maxc=Math.max(rt.maxc,rt.combo); rt.score+=(pf?100:gd?70:40)*(1+Math.floor(rt.combo/10)); rt.fb=[pf?"PERFEITO":gd?"ÓTIMO":"BOM",real,lane]; for(let i=0;i<10;i++) rt.fx.push({l:lane,a:Math.random()*6.28,v:3+Math.random()*5,life:1}); }
    else { rt.combo=0; rt.fb=["ops",real,lane]; } };
  cv.onpointerdown=e=>{ e.preventDefault(); const r=cv.getBoundingClientRect(); press(Math.max(0,Math.min(3,Math.floor((e.clientX-r.left)/r.width*4)))); };
  document.onkeydown=e=>{ if(!on("ritmo")) return; const k={d:0,f:1,j:2,k:3,ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3}[e.key]; if(k!=null) press(k); };
  const loop=()=>{ if(!on("ritmo")){ stopRun(); return; } const now=ac().currentTime; rt.notes.forEach(n=>{ if(!n.done&&now-rOff/1000-n.t>.16){ n.done=true; n.missed=true; rt.miss++; rt.combo=0; } });
    drawLanes(cv.getContext("2d"),cv,now); const s=$("#rStat"); if(s) s.innerHTML=`<span>⭐ <b>${rt.score}</b></span><span>combo <b>${rt.combo}</b></span><span>${Math.round(rt.hit/Math.max(1,rt.hit+rt.miss)*100)}%</span>`;
    if(now>rt.end) rEnd(cv); else rt.raf=requestAnimationFrame(loop); };
  rt.raf=requestAnimationFrame(loop); }
async function rEnd(cv){ setTimeout(()=>{ if(RUN){ try{ RUN.disconnect(); }catch(e){} RUN=null; } },1500); const acc=rt.hit/Math.max(1,rt.notes.length); const stars=acc>=.95?3:acc>=.8?2:acc>=.55?1:0; const best=await st("ritmo",{}); const k=`${rSong.id}_${rInst}_${rDif}`; const prev=best[k];
  if(!prev||rt.score>prev.score){ best[k]={score:rt.score,stars:Math.max(stars,prev?prev.stars:0)}; save(); }
  if(stars>=2) earn(stars===3?"tocou perfeito":"mandou bem"); const x=cv.getContext("2d"); drawLanes(x,cv,null);
  x.fillStyle="rgba(20,10,16,.86)"; x.fillRect(40,330,640,330); x.fillStyle="#ffe6f1"; x.textAlign="center"; x.font="600 52px system-ui,sans-serif"; x.fillText(["ops 😅","boa!","arrasou!","perfeita 👑"][stars],360,420);
  x.font="44px system-ui"; x.fillStyle="#ffd84d"; x.fillText("★".repeat(stars)+"☆".repeat(3-stars),360,490); x.fillStyle="#ffc6df"; x.font="28px system-ui"; x.fillText(`${rt.score} pontos · ${Math.round(acc*100)}% · combo ${rt.maxc}`,360,550); x.fillText(`${rt.perfect} perfeitos · ${rt.good} ótimos · ${rt.miss} erros`,360,595); x.font="800 64px system-ui"; x.fillStyle="#7cf29a"; x.fillText(acc>=.97?"S":acc>=.9?"A":acc>=.75?"B":acc>=.55?"C":"D",360,650);
 }
function drawLanes(x,cv,now){ const W=cv.width, H=cv.height, lw=W/4, hy=H-150, speed=SPD[rSpd]||520; const L=LANES[rInst];
  const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#140a10"); g.addColorStop(1,"#2e1824"); x.fillStyle=g; x.fillRect(0,0,W,H);
  for(let i=0;i<4;i++){ x.fillStyle=i%2?"rgba(255,255,255,.025)":"rgba(255,255,255,.05)"; x.fillRect(i*lw,0,lw,H); const fl=now&&rt&&now-rt.flash[i]<.12; if(fl){ const gg=x.createLinearGradient(0,hy-260,0,hy); gg.addColorStop(0,"transparent"); gg.addColorStop(1,L[i][2]+"66"); x.fillStyle=gg; x.fillRect(i*lw,hy-260,lw,260); } }
  if(now&&rt){ const sp=60/rSong.bpm; for(let b=Math.ceil((now-rt.t0)/sp); ;b++){ const y=hy-(rt.t0+b*sp-now)*speed; if(y<0) break; x.fillStyle=b%4===0?"rgba(255,198,223,.18)":"rgba(255,198,223,.06)"; x.fillRect(0,y-1,W,2); }
    rt.notes.forEach(n=>{ if(n.done&&!n.missed) return; const y=hy-(n.t-now)*speed; if(y<-40||y>H+40) return; const cx=n.l*lw+lw/2; x.globalAlpha=n.missed?.25:1; if(rInst==="setinhas"){ arrow(x,cx,y,lw*.32,n.l,L[n.l][2],"#140a10"); x.globalAlpha=1; return; } const sp=noteSprite(L[n.l][2],Math.round(lw*.36),Math.round(lw*.2)); x.drawImage(sp,cx-sp.width/2,y-sp.height/2); x.globalAlpha=1; });
    rt.fx=rt.fx.filter(f=>f.life>0); rt.fx.forEach(f=>{ const cx=f.l*lw+lw/2, r=(1-f.life)*f.v*14; x.globalAlpha=f.life; x.fillStyle=L[f.l][2]; x.beginPath(); x.arc(cx+Math.cos(f.a)*r,hy+Math.sin(f.a)*r,6*f.life+2,0,7); x.fill(); f.life-=.05; }); x.globalAlpha=1;
    if(now<rt.t0){ const k=Math.ceil((rt.t0-now)/(60/rSong.bpm)); if(k<=4&&k>0){ x.fillStyle="#fff"; x.font="800 120px system-ui"; x.textAlign="center"; x.fillText(String(k),W/2,H/2); } } }
  for(let i=0;i<4;i++){ const cx=i*lw+lw/2; if(rInst==="setinhas"){ const fl=now&&rt&&now-rt.flash[i]<.12; arrow(x,cx,hy,lw*.34,i,fl?L[i][2]:"rgba(200,200,220,.18)","#cfc7d9"); } else { x.strokeStyle=L[i][2]; x.lineWidth=6; x.beginPath(); x.ellipse(cx,hy,lw*.38,lw*.22,0,0,7); x.stroke(); x.fillStyle=L[i][2]+"22"; x.fill(); } x.fillStyle="#ffe6f1"; x.font="600 26px system-ui,sans-serif"; x.textAlign="center"; x.fillText(L[i][0],cx,H-50); }
  if(now&&rt&&rt.fb&&now-rt.fb[1]<.5){ x.globalAlpha=1-(now-rt.fb[1])/.5; x.fillStyle=rt.fb[0]==="ops"?"#ff7a7a":"#fff"; x.font="700 40px system-ui"; x.fillText(rt.fb[0],rt.fb[2]*lw+lw/2,hy-120-(now-rt.fb[1])*80); x.globalAlpha=1; if(rt.combo>=10){ x.fillStyle="#ffd84d"; x.font="700 34px system-ui"; x.fillText(`combo ×${1+Math.floor(rt.combo/10)}`,W/2,70); } } }
})();
