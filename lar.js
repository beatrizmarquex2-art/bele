/* ======== BELE · lar: cachorros, moedinhas extras, pastas dos jogos ======== */
(function(){
const {S,sb,$,el,toast,openSheet,closeSheets}=window.B;

/* ---------- pastas dos jogos ---------- */
const FOLD={"jg-conhecer":["dia","mp","top3","quem","isso","adivinha","arquivo"],"jg-juntas":["stop","memoria","mbot","gartic","desenho","velha","vbot","forca","fbot","trilha"],"atelie":["puzzle","slide","espio","colorir","colorir2"]};
const LBL={"jg-conhecer":"‹ bele","jg-juntas":"‹ juntas","atelie":"‹ ateliê"};
Object.keys(FOLD).forEach(f=>{ PARENT[f]="jogos"; });
function applyParents(){ Object.entries(FOLD).forEach(([f,gs])=>gs.forEach(g=>{ PARENT[g]=f; const b=document.querySelector(`#v-${g} > .back`); if(b) b.textContent=LBL[f]; })); PARENT.bele="segredo"; PARENT.cantinho="solo"; PARENT.youtube="listas"; PARENT.bau="cultura"; PARENT.deco="espacos"; PARENT.escritorio="espacos"; PARENT.estudio="espacos"; PARENT.sala="espacos"; PARENT.carrinho="jogos"; PARENT.perfil="nos"; PARENT.fcasa="nos"; ["vdq","nunca","rdist","toque","rfotos"].forEach(v=>PARENT[v]="segredo");
  const bb=document.querySelector("#v-bele > .back"); if(bb) bb.textContent="‹ só nós"; const yb=document.querySelector("#v-youtube > .back"); if(yb) yb.textContent="‹ queremos"; const ba=document.querySelector("#v-bau > .back"); if(ba) ba.textContent="‹ tudo que amamos"; }
applyParents(); setTimeout(applyParents,500); setTimeout(applyParents,2000);
const db=document.querySelector("#v-dia > .back"); if(db) db.textContent="‹ voltar";
/* tema por aba */
function rootOf(v){ let k=v, n=0; while(PARENT[k]&&n<10){ k=PARENT[k]; n++; } return k; }
function setTheme(){ if(!S.view) return; const t=rootOf(S.view); if(document.body.dataset.tab!==t) document.body.dataset.tab=t; if(document.body.dataset.view!==S.view) document.body.dataset.view=S.view; }
const _g=window.B.go; window.B.go=go=function(v){ _g(v); setTheme(); };
setInterval(setTheme,1500);

/* ---------- cachorros ---------- */
const DOG_ACTS=[["🤲","carinho","Fazer carinho"],["🎾","bolinha","Jogar bolinha"],["🦴","petisco","Dar petisco"],["🪑","sentar","Mandar sentar"],["🦘","pular","Pular"],["🔄","rolar","Rolar"],["😴","dormir","Soninho"],["🧦","bagunca","Bagunça"],["😱","susto","Susto"],["🤼","irmaos","Irmãos brincam"],["💗","mamae","Carinho na mamãe"],["🍖","comer","Comer"],["🦮","passear","Passear pela sala"],["🗣️","latir","Latir"],["🫂","pegar","Pegar no colo"]];
let dogWho="caca";
function renderDog(){ const n={caca:"Cacá",beto:"Beto",ambos:"Cacá e Beto"}; $("#dogTitle").textContent="🐶 "+n[dogWho];
  const w=$("#dogWho"); w.innerHTML=""; [["caca","Cacá"],["beto","Beto"],["ambos","os dois"]].forEach(([k,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(k===dogWho)); b.onclick=()=>{ dogWho=k; renderDog(); }; w.append(b); });
  const g=$("#dogActs"); g.innerHTML=""; DOG_ACTS.concat(dogWho==="ambos"?[["🤼","briga","Brincar de brigar"]]:[]).concat(window.BeleLoja&&window.BeleLoja.owns&&window.BeleLoja.owns("petisco")?[["🕺","petiscoD","Petisco que dança"]]:[]).forEach(([ic,a,l])=>{ const b=el("button","tile"); b.append(el("span","ic",ic)); b.append(el("b",null,l)); b.onclick=()=>{ closeSheets(); window.BeleScene.dogAction(dogWho,a); }; g.append(b); }); }
const CPL=[["💋","beijo","Beijo"],["🫂","abraco","Abraço"],["🤲","cafune","Cafuné"],["💃","dancar","Dançar juntas"],["😂","cocegas","Cócegas"],["😚","beijo_testa","Beijo na testa"],["🔄","girar","Trocar de lado"],["🤳","selfie","Selfie"],["🦘","pular","Pular juntas"],["🎶","valsa","Valsinha"],["🥰","cabecinha","Cabecinha no ombro"],["👏","aplauso","Aplauso"],["🤭","bobeira","Bobeira"]];
window.addEventListener("bele-couple",()=>{ const g=$("#cplActs"); g.innerHTML=""; CPL.forEach(([ic,a,l])=>{ const b=el("button","tile"); b.append(el("span","ic",ic)); b.append(el("b",null,l)); b.onclick=()=>{ closeSheets(); window.BeleScene.coupleAction(a); }; g.append(b); }); openSheet("shCouple"); });
window.addEventListener("bele-dog",e=>{ dogWho=e.detail==="beto"?"beto":"caca"; renderDog(); openSheet("shDog"); });

/* ---------- moedinhas por carinho escrito ---------- */
const RW={notes:["recado",2,6,"recadinho"],letters:["carta",5,5,"cartinha"],diary:["diario",5,5,"diário"],answers:["arquivo",2,2,"resposta no arquivo"]};
const _from=sb.from.bind(sb);
sb.from=function(t){ const q=_from(t); if(q&&typeof q.insert==="function"){ const ins=q.insert.bind(q); q.insert=function(row,...rest){ try{ reward(t,row); }catch(e){} return ins(row,...rest); }; } if(q&&typeof q.upsert==="function"&&t==="games"){ const up=q.upsert.bind(q); q.upsert=function(row,...rest){ try{ gameStep(row); }catch(e){} return up(row,...rest); }; } return q; };
const LASTI={}; setInterval(()=>{ try{ ['quem','isso','adivinha'].forEach(k=>{ const g=window.B.S.games[k]; if(g&&LASTI[k]==null) LASTI[k]=g.i|0; }); }catch(e){} },1200); function gameStep(row){ const r=Array.isArray(row)?row[0]:row; if(!r||!/^(quem|isso|adivinha)$/.test(r.id)||!r.state) return; const i=r.state.i|0; const prev=LASTI[r.id]; LASTI[r.id]=i; if(prev!=null&&i>prev&&window.BeleLoja){ setTimeout(()=>{ const g=window.BeleLoja.earn(r.id,2,2); if(g) setTimeout(()=>toast(`+${g} 🪙 por jogar`),1200); },300); } }
function reward(t,row){ if(!window.BeleLoja) return; const r=Array.isArray(row)?row[0]:row; let k=RW[t];
  
  if(!k) return; setTimeout(()=>{ const g=window.BeleLoja.earn(k[0],k[1],k[2]); if(g){ window.BeleLoja.renderWallet&&window.BeleLoja.renderWallet(); setTimeout(()=>toast(`+${g} 🪙 por ${k[3]}`),1200); } },300); }
})();

/* ======== ver o que ela faz na casinha, ao vivo ======== */
(function(){ const {S,sb,toast,nameOf}=window.B;
const LBL={guitar:"tocou o violão 🎸",lamp:"mexeu na luminária 💡",window:"fez trovão na janela ⛈️",plant:"regou a plantinha 🪴",puff:"pulou no puff",mugs:"fez um cafézinho ☕",markers:"rabiscou a parede 🖍️",couple:"abraçou vocês 💗",couple2:"abraçou vocês 💗",hat:"pegou o chapéu 🤠",flag:"balançou a bandeira",gato:"fez carinho no gatinho 🐈‍⬛",urso:"abraçou o ursinho 🧸",disco:"ligou o globo 🪩",relogio:"olhou a hora 🕰️",quadro:"olhou o quadro 🖼️",flores:"cheirou as flores 💐",luzes:"trocou as luzinhas ✨",estrelas:"viu uma estrela cadente 🌠"};
const DOG={carinho:"fez carinho",bolinha:"jogou bolinha pro",petisco:"deu petisco pro",sentar:"mandou sentar o",pular:"fez pular o",rolar:"fez rolar o",dormir:"botou pra dormir o",passear:"levou pra passear o",latir:"fez latir o",pegar:"pegou no colo o",briga:"fez os cachorros brincarem de brigar"};
const CPLL={beijo:"te deu um beijo 💋",abraco:"te deu um abraço apertado 🫂",cafune:"fez cafuné em você 🤲",dancar:"chamou pra dançar 💃",cocegas:"fez cócegas em você 😂",beijo_testa:"deu um beijinho na sua testa 😚",girar:"trocou vocês de lado 🔄",selfie:"chamou pra selfie 🤳",pular:"pulou com você 🦘",valsa:"chamou pra valsinha 🎶",cabecinha:"encostou a cabecinha em você 🥰",aplauso:"aplaudiu vocês 👏",bobeira:"tá de bobeira com você 🤭"};
const BOO={"dançar":"fez o boo dançar 👻","susto":"mandou o boo dar um susto 👻","flor":"pediu uma flor pro boo 🌷","esconder":"brincou de esconder com o boo","cachorros":"mandou o boo brincar com os cachorros"};
let ch=null, lastT=0;
function chan(){ if(ch!==null) return ch; try{ ch=sb.channel("bele-casa",{config:{broadcast:{self:false}}}); ch.on("broadcast",{event:"a"},({payload})=>recv(payload)); ch.subscribe(); }catch(e){ ch=false; } return ch; }
window.addEventListener("bele-act",e=>{ const c=chan(); if(!c||!S.me) return; try{ c.send({type:"broadcast",event:"a",payload:{...e.detail,u:S.me}}); }catch(er){} });
function label(d){ const n=d.name; if(n.startsWith("dog:")){ const a=n.slice(4); const dn=d.k==="ambos"?"Cacá e o Beto":d.k==="beto"?"Beto":"Cacá"; return a==="briga"?DOG.briga:`${DOG[a]||"brincou com o"} ${dn} 🐶`; } if(n.startsWith("boo:")) return BOO[n.slice(4)]||"brincou com o boo 👻"; if(n.startsWith("couple:")) return CPLL[n.slice(7)]; return LBL[n]; }
function recv(d){ if(!d||d.u===S.me) return; try{ window.BeleScene&&window.BeleScene.remoteAct(d); }catch(e){} const l=label(d); const now=Date.now(); if(l&&now-lastT>1200){ lastT=now; toast(`${nameOf(d.u)} ${l}`); } }
setTimeout(chan,2500);
})();
/* lembretes no tu y yo */
(function(){ const mv=()=>{ const box=document.getElementById("todoBox"), dst=document.getElementById("lembretes-body"); if(box&&dst&&box.parentNode!==dst) dst.append(box); }; mv(); setTimeout(mv,800); PARENT.lembretes="nos"; })();
/* ======== casinha: geladeira, mural, correio, presença ======== */
(function(){ const {S,sb,toast,nameOf}=window.B;
window.BeleHome={notes:[],photos:[],mail:false};
const seenK=()=>"bele_cardseen_"+S.me;
async function loadHome(){ if(!S.me) return; const H=window.BeleHome;
  try{ const {data}=await sb.from("notes").select("*").order("created_at",{ascending:false}).limit(4); H.notes=data||[]; }catch(e){}
  try{ const {data}=await sb.from("album").select("photo_path,kind").order("created_at",{ascending:false}).limit(40); const ps=(data||[]).filter(x=>!x.kind||x.kind==="juntas"||x.kind==="criancas").slice(0,4).map(x=>x.photo_path); if(ps.length){ await signed(ps); const key=ps.join("|"); if(H._pk!==key){ H._pk=key; H.photos=ps.map(p=>{ const im=new Image(); im.crossOrigin="anonymous"; im.src=S.urls[p]; return im; }); } } }catch(e){}
  try{ const {data:L}=await sb.from("letters").select("id,user_id,opened_at").is("opened_at",null).limit(20); const unreadL=(L||[]).filter(x=>x.user_id!==S.me).length; const {data:C}=await sb.from("messages").select("id,user_id,created_at").eq("room","cartoes").order("created_at",{ascending:false}).limit(5); const lastC=(C||[]).find(x=>x.user_id!==S.me); const seen=+(localStorage.getItem(seenK())||0); H.unreadL=unreadL; H.newCard=lastC&&new Date(lastC.created_at).getTime()>seen?lastC:null; H.mail=!!(unreadL||H.newCard); }catch(e){} }
window.addEventListener("bele-fridge",()=>go("recados"));
window.addEventListener("bele-mural",()=>go("juntas"));
window.addEventListener("bele-mail",()=>{ const H=window.BeleHome; if(H.unreadL){ go("cartas"); toast("tem cartinha nova pra você 💌"); } else if(H.newCard){ try{ localStorage.setItem(seenK(),String(Date.now())); }catch(e){} H.mail=false; H.newCard=null; go("cartoes"); toast("chegou cartãozinho 💌"); } else toast("nada novo na caixinha 📭"); setTimeout(loadHome,3000); });
const w=setInterval(()=>{ if(S.me&&S.members.length){ clearInterval(w); loadHome(); setInterval(loadHome,45000); } },900);
})();
