/* ======== BELE · moedinhas, lojinha e surpresas ======== */
(function(){
const {S,sb,$,$$,el,toast,nameOf,openSheet,closeSheets,LOADERS}=window.B;
const clone=o=>JSON.parse(JSON.stringify(o));
const today=()=>ymd(new Date());
const uidX=()=>Math.random().toString(36).slice(2,10);
const wid=u=>"w_"+u;
const winit=()=>({earned:0,spent:0,days:{}});
const OWNER=()=>S.members[0]||null;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const COIN="🪙";
const CAPS={dog:5,guitar:5,game:15};
const LAMPS=[["azul clarinho","#8fd6ff"],["azul escuro","#2f4bd6"],["rosa","#ff78be"],["vermelha","#ff3b3b"],["amarela","#ffd84d"],["roxa","#9b5cff"],["branca","#fff7ee"]];
const FLAGS=[["🇲🇽 México","mx"],["🇧🇷 Brasil","br"],["🇨🇦 Canadá","ca"],["🇵🇷 Porto Rico","pr"],["🇬🇧 Reino Unido","uk"],["🏴 Inglaterra","en"],["🇪🇸 Espanha","es"],["🇦🇷 Argentina","ar"]];
const DECOR=[["luzes","✨","Luzinhas no teto",15],["estrelas","⭐","Estrelinhas que brilham",10],["quadro","🖼️","Quadro na parede",15,[["coração","coracao"],["nós duas","nos"],["lua e estrelas","lua"],["arco-íris","arco"]]],["relogio","🕰️","Relógio de parede",10],["disco","🪩","Globo de discoteca",20],["flores","💐","Vaso de flores na janela",10],["gato","🐈‍⬛","Gatinho dormindo no puff",25],["urso","🧸","Ursinho de pelúcia",15],["tapete","🟪","Tapete novo",10,[["rosa","rosa"],["azul","azul"],["roxo","roxo"],["verde","verde"],["vermelho","vermelho"],["creme","creme"]]]];
const WALLS2=[["vinho (original)","#2a1622"],["rosa queimado","#5a2a3e"],["azul noite","#1c2440"],["verde musgo","#1f3328"],["lilás escuro","#3a2a52"],["terracota","#5a2e22"],["cinza","#2e2c33"]];
const FLOORS2=[["madeira (original)","wood","#4a2e28"],["madeira clara","light","#b98a5a"],["xadrez","check","#ddd"],["carpete rosa","pink","#e48bb0"],["azulejo azul","tile","#7aa6dc"]];
const PLACES=[["no meio da sala","centro"],["sentadinhas no puff","puff"],["perto da janela e dos livros","janela"],["perto do violão","violao"]];
const CLOTHES=[["original",null],["rosa",["#e8679b","#b84a78"]],["preto",["#2a2026","#17111a"]],["azul",["#3d66b3","#2c4c87"]],["roxo",["#7a4fc0","#5b3a91"]],["vermelho",["#c8383f","#972a30"]],["bege",["#d8c3a0","#b8a07c"]],["branco",["#efe9e2","#cfc7bd"]],["verde",["#2f6b50","#245640"]]];
const DEFAULT_VALES=[["Escolher a cor da roupa dela na próxima chamada",25],["Escolher a cor do esmalte dela",30],["Escolher a música que ela vai ouvir hoje",15],["+5 minutos de chamada comigo",20],["Escolher o filme do próximo date",20],["Massagem quando a gente se ver",60]];

/* ---------- estado ---------- */
async function gget(id,init){ if(S.games[id]===undefined){ const {data}=await sb.from("games").select("*").eq("id",id).maybeSingle(); S.games[id]=data?data.state:null; } if(!S.games[id]||!Object.keys(S.games[id]).length) S.games[id]=init(); return S.games[id]; }
async function gput(id,st){ S.games[id]=st; const {error}=await sb.from("games").upsert({id,state:st,updated_at:new Date().toISOString()}); if(error) toast("Não salvou"); return !error; }
const W=u=>S.games[wid(u)]||winit();
function balance(){ return [S.me,S.partner].filter(Boolean).reduce((n,u)=>n+(W(u).earned||0)-(W(u).spent||0),0); }
const decoInit=()=>({lamp:null,swap:false,outfit:{},clean:0,gifts:[],partyAt:0,bathAt:0,vales:[],loja:DEFAULT_VALES.map(([t,p])=>({id:uidX(),t,p}))});
const DECO=()=>S.games.deco||decoInit();

let ready=false;
async function bootLoja(){ if(ready) return; ready=true;
  await gget(wid(S.me),winit); if(S.partner) await gget(wid(S.partner),winit); await gget("deco",decoInit);
  applyDeco(true); renderWallet(); }
const bw=setInterval(()=>{ if(S.me&&S.members.length&&!$("#app").classList.contains("hidden")){ clearInterval(bw); bootLoja(); } },400);

/* ---------- ganhar ---------- */
let saveT=null;
/* regras (moedas por dia): [quanto, máximo no dia] — o que não está aqui não rende moeda */
const RULES={merece:[3,9],falas:[2,6],roleta:[2,6],missao:[5,5],cik:[5,5],ci:[5,5],toque:[0,0],toque2:[0,0],pdia:[2,2],mp:[2,2],top3:[2,2],quem:[2,2],isso:[2,2],adivinha:[2,2],arquivo:[2,2],diario:[5,5],carta:[5,5],recado:[2,6],dog:[2,2],guitar:[2,2],plant:[2,2]};
function earn(kind,amt,cap,label){ if(!ready||!S.me) return 0; const R=RULES[kind]; if(!R) return 0; amt=R[0]; cap=R[1]; const st=S.games[wid(S.me)]=S.games[wid(S.me)]||winit(); const d=st.days[today()]=st.days[today()]||{};
  const got=kind==="ci"?(d.ci?0:amt):Math.max(0,Math.min(amt,cap-(d[kind]||0)));
  if(!got) return 0; if(kind==="ci") d.ci=true; else d[kind]=(d[kind]||0)+got; st.earned=(st.earned||0)+got;
  Object.keys(st.days).sort().slice(0,-30).forEach(k=>delete st.days[k]);
  clearTimeout(saveT); saveT=setTimeout(()=>gput(wid(S.me),S.games[wid(S.me)]),1200);
  renderWallet(); if(label) toast(`+${got} ${COIN} ${label}`); return got; }
window.addEventListener("bele-earn",e=>{ const k=e.detail; const g=earn(k,1); if(g){ const sp=el("div","coinpop",`+${g} ${COIN}`); document.body.append(sp); setTimeout(()=>sp.remove(),900); } });
const _rc2=renderChecks; renderChecks=function(){ _rc2(); const set=S.checks[today()]; if(ready&&set&&set.size>=2) earn("ci",5,null,"vocês duas fizeram o check hoje ♥"); };

/* ---------- carteira na casinha ---------- */
function renderWallet(){ const box=$("#walletBox"); if(!box) return; box.innerHTML="";
  const row=el("div","row"); row.style.justifyContent="space-between"; row.style.alignItems="center";
  const l=el("div"); l.append(el("div","label","nosso cofrinho")); const v=el("div","pts"); v.style.margin="4px 0 0"; v.append(el("b",null,`${balance()}`)); v.append(el("span",null,`${COIN} moedinhas das duas`)); l.append(v); row.append(l);
  row.append(btn("🛍️ lojinha","hot",()=>go("loja"))); box.append(row);
  const sp=[S.me,S.partner].filter(Boolean).reduce((n,u)=>n+(W(u).spent||0),0); const LV=[[0,"kitnet"],[60,"apezinho"],[150,"casinha"],[300,"casa aconchegante"],[500,"casa dos sonhos"],[800,"mansão BELE"]]; let li=0; LV.forEach((x,i)=>{ if(sp>=x[0]) li=i; }); const nx=LV[li+1];
  const lv=el("div","hlv"); lv.innerHTML=`<div class="hlvt">🏠 nível ${li+1}: <b>${LV[li][1]}</b>${nx?`<small> · faltam ${nx[0]-sp} 🪙 gastos pra virar ${nx[1]}</small>`:"<small> · nível máximo 👑</small>"}</div><div class="hlvb"><i style="width:${nx?Math.round((sp-LV[li][0])/(nx[0]-LV[li][0])*100):100}%"></i></div>`; box.append(lv);
  }

/* ---------- decoração da casinha ---------- */
let lastGiftOpen=null;
function myGift(){ return (DECO().gifts||[]).find(g=>g.to===S.me&&!g.opened); }
function photoUrl(d){ if(!d.photo) return null; if(!S.urls[d.photo]){ signed([d.photo]).then(()=>applyDeco()); return null; } return S.urls[d.photo]; }
function applyDeco(first){ const d=DECO(); if(!window.BeleScene||!window.BeleScene.setDeco) return;
  const own=OWNER(); const outfit={}; if(d.outfit){ if(d.outfit[own]) outfit.L=d.outfit[own]; const o2=S.members.find(m=>m!==own); if(o2&&d.outfit[o2]) outfit.R=d.outfit[o2]; }
  window.BeleScene.setDeco({prem:d.prem||{},dogs:d.dogs||{},photoUrl:photoUrl(d),wall:d.wall||null,floor:d.floor||"wood",lamp:d.lamp,flag:d.flag||"pr",pos:d.pos||"centro",items:d.items||{},rug:d.rug||"rosa",swap:!!d.swap,outfit,clean:d.clean||0,gift:!!myGift()});
  const now=Date.now();
  if(!first){ if(d.partyAt&&now-d.partyAt<60000&&d.partyAt!==applyDeco._p){ window.BeleScene.party(); } if(d.bathAt&&now-d.bathAt<60000&&d.bathAt!==applyDeco._b){ window.BeleScene.bath(); } }
  applyDeco._p=d.partyAt; applyDeco._b=d.bathAt; }
window.addEventListener("bele-gift",()=>{ const g=myGift(); if(!g) return; $("#giftBody").innerHTML=""; $("#giftBody").append(el("p","muted",`de ${nameOf(g.from)}, com moedinhas guardadas`)); $("#giftBody").append(el("div","reward",g.msg)); openSheet("shGift"); const st=clone(DECO()); const x=st.gifts.find(y=>y.id===g.id); if(x){ x.opened=new Date().toISOString(); } gput("deco",st).then(()=>applyDeco()); burstFx("🎁"); });
function burstFx(t){ const b=el("div","burst",t); document.body.append(b); setTimeout(()=>b.remove(),1200); }

/* ---------- remoto ---------- */
if(window.BeleGames){ const o=window.BeleGames.onRemote; window.BeleGames.onRemote=id=>{ o&&o(id);
  if(id==="deco"){ const before=applyDeco._gifts||0; applyDeco(); const mine=(DECO().gifts||[]).filter(g=>g.to===S.me&&!g.opened).length; if(mine>before) toast(`🎁 ${nameOf(S.partner)} deixou uma surpresa na casinha!`); applyDeco._gifts=mine; renderWallet(); if(S.view==="loja") renderLoja(); }
  if(id.startsWith("w_")){ renderWallet(); if(S.view==="loja") renderLoja(); } }; }

/* ---------- lojinha ---------- */
Object.assign(PARENT,{loja:"casa"});
LOADERS.loja=renderLoja;
const _go2=go; go=function(v){ _go2(v); if(v==="loja"&&ready) renderLoja(); }; window.B.go=go;
async function spend(price,what){ if(balance()<price){ toast(`Faltam ${price-balance()} ${COIN}`); return false; } const st=clone(W(S.me)); st.spent=(st.spent||0)+price; const ok=await gput(wid(S.me),st); if(ok){ renderWallet(); toast(`-${price} ${COIN} · ${what}`); try{ window.BeleLive&&window.BeleLive.fx({k:"buy",what,price}); }catch(_){} try{ window.BeleAct&&window.BeleAct.log("loja",`comprou na lojinha: ${what} (${price} ${COIN})`,"loja:"+S.me+":"+Date.now()); }catch(_){} } return ok; }
async function decoSet(fn){ const st=clone(DECO()); fn(st); const ok=await gput("deco",st); applyDeco(); return ok; }
function chooser(title,opts,onPick,extra){ $("#buyTitle").textContent=title; const b=$("#buyBody"); b.innerHTML=""; if(extra) b.append(extra); const g=el("div","chips"); opts.forEach(([l,v,sw])=>{ const x=el("button",null,l); if(sw){ const s=el("span","sw"); s.style.background=sw; x.prepend(s); } x.onclick=()=>onPick(v,l); g.append(x); }); b.append(g); openSheet("shBuy"); }
const DOGCOL=[["azul","#7fb8ff"],["rosa","#ff7ab3"],["vermelha","#e23b3b"],["amarela","#ffd84d"],["verde","#5fae7a"],["roxa","#b98cff"],["preta","#2a2026"],["branca","#fff7ee"]];
const DOGFIT=[["suéter listrado","sueter"],["bandana","bandana"],["capa de super-herói","capa"],["lacinho","laco"],["colete","colete"],["fantasia de abelha","abelha"],["sem roupinha",""]];
const PREM=[
 ["bat","🥁","Mini bateria","toca de verdade na casinha",["abrir é grátis só na 1ª vez · depois 4 🪙 por sessão de tocar"]],
 ["neon","💡","Neon de LED","escreve o que quiser, escolhe a cor",["1ª vez grátis · trocar texto 4 🪙 · trocar cor 4 🪙"]],
 ["liv","📚","Estante de leitura","frases, citações e livros de romance",["1ª vez grátis · depois 4 🪙 por frase ou sugestão"]],
 ["acq","🐠","Aquário","peixes, algas, conchas e tartaruga",["4 🪙 por coisinha · 12 🪙 nome/cor, tamanho ou espécie · 20 🪙 tartaruga e outros bichos · 2 🪙 alimentar"]],
 ["cin","🎬","Cinema com telão","pipoca, óculos 3D e o seu filme",["1ª sessão grátis · depois 4 🪙 por sessão"]]];
let lojaTab=localStorage.getItem("bele_lojatab")||"casa";
const owns=k=>!!((DECO().owned||{})[k]);
function decoPhoto(){ const f=el("input"); f.type="file"; f.accept="image/*"; f.onchange=async()=>{ const file=f.files[0]; if(!file) return; toast("subindo a foto…"); try{ const p=await uploadPhoto(file,"quadro"); await decoSet(st=>{ st.photo=p; }); toast("foto no quadro ✦"); }catch(e){ toast("não consegui subir a foto 😕"); } }; f.click(); }
window.addEventListener("bele-quadro",()=>{ if(owns("quadro")) decoPhoto(); });
async function buyOnce(key,price,what,patch){ const go_=async()=>{ if(await spend(price,what)){ await decoSet(st=>{ st.owned=st.owned||{}; st.items=st.items||{}; st.owned[key]=true; patch&&patch(st); }); renderLoja(); return true; } return false; }; return go_(); }
function dogChooser(title,fn){ const who=[["Cacá","caca"],["Beto","beto"],["os dois","ambos"]]; chooser(title,who,(k)=>fn(k)); }
function renderLoja(){ const box=$("#loja-body"); if(!box) return; box.innerHTML="";
  const top=el("div","box"); const v=el("div","pts"); v.append(el("b",null,String(balance()))); v.append(el("span",null,`${COIN} no cofrinho das duas`)); top.append(v);
  top.append(el("p","muted","Moedinha só compra coisa daqui de dentro ✦ como ganhar (por dia): check +5 (+5 se as duas fizerem) · me toquei +5 (dobra com foto única) · diário +5 · cartinha +5 · pergunta do dia e abas do se conhecer +2 · recadinho +2 (até 3) · cachorros, violão e plantinha +2."));
  box.append(top);
  const tabs=el("div","chips"); tabs.style.margin="10px 0"; [["casa","🏠 casinha"],["dogs","🐶 cachorros"],["prem","✨ premium"]].forEach(([k,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(lojaTab===k)); b.onclick=()=>{ lojaTab=k; try{ localStorage.setItem("bele_lojatab",k); }catch(e){} renderLoja(); }; tabs.append(b); }); box.append(tabs);
  const d=DECO(); const own=d.owned||{}, on=d.items||{};
  const row=(ic,t,sub,price,fn,extra)=>{ const it=el("div","item shop"); it.append(el("span","shic",ic)); const tt=el("div"); tt.style.flex="1"; tt.append(el("div","t",t)); if(sub) tt.append(el("div","s",sub)); it.append(tt); if(extra) extra.forEach(x=>it.append(x)); if(fn) it.append(btn(`${price} ${COIN}`,balance()>=price?"sm primary":"sm",fn)); return it; };
  if(lojaTab==="casa"){ const sh=el("div","box"); sh.append(el("div","label","casinha"));
    sh.append(row("💡","Lâmpada","trocar a cor da luz",12,()=>chooser("cor da lâmpada",LAMPS.map(([n,c])=>[n,c,c]),async(c,n)=>{ closeSheets(); if(await spend(12,"lâmpada "+n)) await decoSet(st=>st.lamp=c); go("casa"); })));
    sh.append(row("🏳️","Bandeira","trocar a bandeira da parede",12,()=>chooser("qual bandeira?",FLAGS.map(([n,c])=>[n,c]),async(c,n)=>{ closeSheets(); if(await spend(12,"bandeira "+n)) await decoSet(st=>st.flag=c); go("casa"); })));
    sh.append(row("🔄","Trocar as posições","vocês duas trocam de lado",12,async()=>{ if(await spend(12,"trocaram de lugar")){ await decoSet(st=>st.swap=!st.swap); go("casa"); } }));
    sh.append(row("🎉","Festa + discoteca","confete, globo girando e todo mundo dançando",20,async()=>{ if(await spend(20,"festa com discoteca!")){ await decoSet(st=>st.partyAt=Date.now()); go("casa"); setTimeout(()=>window.BeleScene.party(),400); } }));
    box.append(sh);
    const dv=el("div","box"); dv.append(el("div","label","decoração (compra uma vez, fica de vocês)"));
    { const k="luzes"; const it=el("div","item shop"); it.append(el("span","shic","🎄")); const tt=el("div"); tt.style.flex="1"; tt.append(el("div","t","Pisca-pisca de natal")); tt.append(el("div","s",own[k]?(on[k]?"na casinha ✓ (toca nele pra mudar as cores)":"guardado"):"luzinhas piscando no teto")); it.append(tt);
      if(!own[k]) it.append(btn(`12 ${COIN}`,balance()>=12?"sm primary":"sm",()=>buyOnce(k,12,"pisca-pisca de natal",st=>{ st.items[k]=true; }).then(()=>go("casa")))); else it.append(btn(on[k]?"tirar":"colocar","sm",async()=>{ await decoSet(st=>{ st.items=st.items||{}; st.items[k]=!st.items[k]; }); renderLoja(); })); dv.append(it); }
    { const k="quadro"; const it=el("div","item shop"); it.append(el("span","shic","🖼️")); const tt=el("div"); tt.style.flex="1"; tt.append(el("div","t","Quadro com foto")); tt.append(el("div","s",own[k]?"toca no quadro na casinha pra trocar a foto, de graça":"sobe uma foto na hora e ela aparece na parede")); it.append(tt);
      if(!own[k]) it.append(btn(`20 ${COIN}`,balance()>=20?"sm primary":"sm",async()=>{ const f=el("input"); f.type="file"; f.accept="image/*"; f.onchange=async()=>{ const file=f.files[0]; if(!file) return; if(!(await spend(20,"quadro com foto"))) return; toast("subindo a foto…"); try{ const p=await uploadPhoto(file,"quadro"); await decoSet(st=>{ st.owned=st.owned||{}; st.items=st.items||{}; st.owned[k]=true; st.items[k]="foto"; st.photo=p; }); renderLoja(); go("casa"); }catch(e){ toast("não consegui subir a foto 😕"); } }; f.click(); })); else it.append(btn("trocar foto","sm",decoPhoto)); dv.append(it); }
    box.append(dv); }
  if(lojaTab==="dogs"){ const sh=el("div","box"); sh.append(el("div","label","Cacá e Beto"));
    sh.append(row("🛁","Banho nos cachorros","brilhinho e bolhas",12,async()=>{ if(await spend(12,"banho nos cachorros")){ await decoSet(st=>{ st.clean=Date.now()+24*3600e3; st.bathAt=Date.now(); }); go("casa"); setTimeout(()=>window.BeleScene.bath(),400); } }));
    sh.append(row("🦮","Cor da coleira","escolhe o cachorro e a cor",12,()=>dogChooser("coleira de quem?",k=>chooser("cor da coleira",DOGCOL.map(([n,c])=>[n,c,c]),async(c,n)=>{ closeSheets(); if(await spend(12,"coleira "+n)) await decoSet(st=>{ st.dogs=st.dogs||{}; (k==="ambos"?["caca","beto"]:[k]).forEach(x=>{ st.dogs[x]=Object.assign({},st.dogs[x],{collar:c}); }); }); go("casa"); }))));
    sh.append(row("👕","Roupinha","trocar quantas vezes quiser, 12 🪙 cada troca",12,()=>dogChooser("roupinha de quem?",k=>chooser("qual roupinha?",DOGFIT.map(([n,v])=>[n,v]),(fit)=>{ const pick=async(c)=>{ closeSheets(); if(await spend(12,"roupinha")) await decoSet(st=>{ st.dogs=st.dogs||{}; (k==="ambos"?["caca","beto"]:[k]).forEach(x=>{ st.dogs[x]=Object.assign({},st.dogs[x],{fit:fit||null,fitC:c}); }); }); go("casa"); }; if(!fit) pick("#ff7ab3"); else chooser("cor da roupinha",DOGCOL.map(([n,c])=>[n,c,c]),pick); }))));
    { const k="casinha"; sh.append(row("🏠","Casinha de cachorro","eles vão dormir lá dentro",12,own[k]?null:(()=>buyOnce(k,12,"casinha de cachorro",st=>{ st.items[k]=true; }).then(()=>go("casa"))),own[k]?[el("span","s","já tem ✓")]:null)); }
    { const k="petisco"; sh.append(row("🦴","Petisco que dança","aparece nas ações dos cachorros: eles dançam!",20,own[k]?null:(()=>buyOnce(k,20,"petisco que dança",()=>{}).then(()=>toast("agora tem o petisco dançante no menu dos cachorros 🕺"))),own[k]?[el("span","s","já tem ✓")]:null)); }
    box.append(sh); }
  if(lojaTab==="prem"){ const sh=el("div","box"); sh.append(el("div","label","premium ✨ ficam na casinha, toca neles pra abrir")); sh.append(el("p","muted","40 🪙 cada. Depois de comprar, o item aparece na casinha e você usa tocando nele. A primeira vez é grátis; as próximas custam moedinha."));
    PREM.forEach(([k,ic,t,sub,costs])=>{ const hv=!!(d.prem&&d.prem[k]); const it=el("div","item shop"); it.append(el("span","shic",ic)); const tt=el("div"); tt.style.flex="1"; tt.append(el("div","t",t)); tt.append(el("div","s",hv?"na casinha ✓ — toca nele lá":sub)); tt.append(el("div","s",costs[0])); it.append(tt);
      if(!hv) it.append(btn(`40 ${COIN}`,balance()>=40?"sm primary":"sm",async()=>{ if(await spend(40,t)){ await decoSet(st=>{ st.prem=st.prem||{}; st.prem[k]=true; }); window.dispatchEvent(new CustomEvent("bele-prem-bought",{detail:k})); renderLoja(); go("casa"); toast(`${ic} ${t} agora mora na casinha!`); } })); else it.append(btn("ver","sm",()=>go("casa"))); sh.append(it); });
    box.append(sh); }
}
$("#giftSend").onclick=async()=>{ const msg=$("#giftMsg").value.trim(); if(!msg){ toast("Escreve a surpresa"); return; } if(!S.partner) return; closeSheets(); if(await spend(20,"surpresa deixada")){ await decoSet(st=>{ st.gifts=(st.gifts||[]).concat([{id:uidX(),from:S.me,to:S.partner,msg,at:new Date().toISOString(),opened:null}]).slice(-40); }); toast(`🎁 vai aparecer uma caixinha na casinha de ${nameOf(S.partner)}`); } };

window.BeleLoja={earn,balance,renderWallet,spend,owns,gput,gget,wid};
})();
