/* ======== BELE · casita+: missão do dia de casal, contagem pro próximo encontro, mural de fotos e carinho nos pets ========
   Só ADICIONA um cartão logo abaixo da casinha. Estado compartilhado das duas na tabela games (id "casita_nos"); se não der, guarda no aparelho. */
(function(){
"use strict";
const B=window.B; if(!B) return; const {S,sb,$,el}=B;
const MISSOES=["manda uma foto sua agora, sem pose","fala 3 coisas que você ama nela, por áudio","manda um áudio cantando um pedacinho de música pra ela","pergunta: qual foi o melhor momento da semana dela?","escreve um recado e esconde onde ela vai achar","manda um meme que lembrou dela","descreve o beijo perfeito com 3 palavras","manda a música que está tocando na sua cabeça hoje","conta uma coisa que você nunca contou pra ela","manda uma foto do que você está vendo agora","elogia uma coisa que ninguém percebe nela","combina um lugar pra ir juntas no próximo encontro","faz uma carta curtinha na aba de cartas","manda um bom dia criativo (nada de só 'bom dia')","pergunta qual é o sonho dela pra daqui 5 anos","manda uma foto de infância sua","conta como você estava se sentindo no dia em que se conheceram","escolhe uma playlist pra ouvirem juntas hoje à noite","manda um 'pensei em você quando…'","pede pra ela te ensinar uma coisa pequena","faz ela rir com a pior piada que você sabe","manda um print da última coisa linda que você viu","diz o que mais te dá saudade dela","desenha algo rápido (feio vale) e manda","inventa um apelido novo pra ela","pergunta o que ela quer comer no próximo encontro e pede pra descrever","manda uma foto do seu lugar favorito hoje","fala algo que ela fez essa semana que te deixou orgulhosa","propõe um desafio: 1 minuto olhando nos olhos na chamada","conta o que você mais admira na forma como ela pensa","manda uma foto dos pets fazendo graça","faz uma lista de 5 motivos pra você querer ela perto","escolhe um filme pra verem juntas por chamada","manda uma mensagem de boa noite que dê vontade de sonhar","pergunta qual foi a primeira impressão dela sobre você","agradece por algo pequeno que ela fez","descreve o abraço dela como se fosse uma música","marca uma data no calendário pra surpresa","manda um 'te escolheria de novo' com um motivo","compartilha um medo bobo seu e ouve o dela","manda um vídeo curto dizendo o que você está fazendo","escreve três desejos pra vocês duas esse mês","manda uma foto do seu look de hoje e pede nota","conta o que ela faz que ninguém mais faz","faz um pedido fofo pra ela realizar hoje","escolhe uma palavra que descreve ela hoje e explica","manda um áudio só respirando perto do celular kkkk","pergunta qual música é a cara de vocês duas","manda um convite pra um encontro imaginário bem detalhado","diz algo que te fez sorrir sozinha pensando nela"];
const ymd=d=>{ d=d||new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const dayN=()=>Math.floor(new Date(ymd()+"T12:00:00").getTime()/864e5);
const ID="casita_nos", LS="bele_casita_nos";
let ST=null;
const init=()=>({days:{},next:null,pets:{}});
async function load(){ let st=null; try{ const {data,error}=await sb.from("games").select("*").eq("id",ID).maybeSingle(); if(!error&&data&&data.state) st=data.state; }catch(e){}
  if(!st){ try{ st=JSON.parse(localStorage.getItem(LS)||"null"); }catch(e){} }
  ST=Object.assign(init(),st||{}); S.games=S.games||{}; S.games[ID]=ST; }
let saveT=null;
function save(){ try{ localStorage.setItem(LS,JSON.stringify(ST)); }catch(e){} clearTimeout(saveT); saveT=setTimeout(()=>{ try{ sb.from("games").upsert({id:ID,state:ST,updated_at:new Date().toISOString()}).then(()=>{},()=>{}); }catch(e){} },600); }
const me=()=>S.me, other=()=>S.partner;
const name=u=>{ try{ return B.nameOf(u); }catch(e){ return "ela"; } };

/* ---- pets: registra quando alguém faz carinho/brinca com os cachorros ---- */
function petTick(){ if(!ST||!me()) return; const now=Date.now(); ST.pets[me()]=now; save(); }
(function hook(){ const t=setInterval(()=>{ const SC=window.BeleScene; if(!SC||!SC.dogAction||SC.__cp) return; SC.__cp=1; clearInterval(t); const o=SC.dogAction; SC.dogAction=function(){ try{ petTick(); }catch(e){} return o.apply(this,arguments); }; },1500); })();

/* ---- cartão ---- */
const css=document.createElement("style"); css.textContent=`
#casitaPlus{display:flex;flex-direction:column;gap:12px}
#casitaPlus .cpr{display:flex;align-items:center;gap:10px;justify-content:space-between}
#casitaPlus .cpm{font-size:15px;line-height:1.35;margin:4px 0 8px}
#casitaPlus .cpbig{font-size:30px;font-weight:800;line-height:1}
#casitaPlus .cpw{display:flex;gap:6px;overflow-x:auto}
#casitaPlus .cpw img,#casitaPlus .cpw span{width:62px;height:78px;object-fit:cover;border-radius:6px;border:3px solid #ff8fc0;background:#3a1c2e;flex:0 0 auto;image-rendering:auto}
#casitaPlus .cpbar{height:8px;border-radius:5px;background:#3a1c2e;overflow:hidden}
#casitaPlus .cpbar i{display:block;height:100%;background:linear-gradient(90deg,#ff5fa2,#ffd84d)}
#casitaPlus .cphr{border:0;border-top:1px dashed #ff8fc055;margin:0}
`; document.head.append(css);

function daysTo(d){ const a=new Date(ymd()+"T12:00:00"), b=new Date(d+"T12:00:00"); return Math.round((b-a)/864e5); }
function streak(){ let n=0; const d=new Date(); const has=k=>ST.days[k]&&Object.keys(ST.days[k]).length; if(!has(ymd(d))) d.setDate(d.getDate()-1); while(n<400&&has(ymd(d))){ n++; d.setDate(d.getDate()-1); } return n; }


/* ---- sugestões dos cachorros (aparecem pras duas): fixas + as que ainda não foram feitas hoje ---- */
const GO=v=>()=>{ try{ B.go(v); }catch(e){} };
const ESPECIAIS=[
  {t:"ouvir nossas músicas",e:"🎵",a:()=>{ if(window.BeleRadioOff&&window.BeleRadioOff.open) window.BeleRadioOff.open(); else GO("radio")(); },b:"ouvir"},
  {t:"assistir a estreia de “mundo bele”",e:"🎬",a:()=>{ if(window.BelePremiere) window.BelePremiere(); },b:"abrir o cinema"},
  {t:"colocar adesivos na gente",e:"🏷️",a:GO("cola2"),b:"adesiiiivos"}];
const TAREFAS={diario:["📸","escrever no diário de hoje",GO("diario")],carta:["💌","escrever uma carta pra ela",GO("correio")],recado:["📝","deixar um recado na geladeira",GO("recados")],pdia:["☀️","responder a pergunta do dia",GO("dia")],mp:["🤭","jogar “quem é mais provável?”",GO("mp")],top3:["🥇","montar um top 3 juntas",GO("top3")],quem:["👉","jogar “quem de nós?”",GO("quem")],isso:["⚖️","decidir um isto ou aquilo",GO("isso")],adivinha:["🔮","jogar “adivinha minha resposta”",GO("adivinha")],arquivo:["🗂️","abrir o arquivo de nós",GO("arquivo")],dog:["🐶","fazer carinho em mim e no outro cachorro",null],guitar:["🎸","tocar o violão rosa",null],plant:["🪴","regar a planta",null]};
const EXTRAS=[["🧩","montar o quebra-cabeça com uma foto de vocês",GO("puzzle")],["🃏","achar os pares no jogo da memória",GO("memoria")],["🖌️","fazer um desenho junto",GO("desenho")],["🎧","ouvir uma música juntas no jam",GO("jam")],["🎯","tentar a trilha",GO("trilha")],["🎸","aprender um acorde novo no estúdio",GO("estudio")],["💎","colar pedrinhas na gente",GO("cola2")],["🎬","ver o que querem assistir juntas na lista “queremos”",GO("listas")]];
const DOGS=["caca","beto"]; let sugI=null;
function sugestoes(){ let done={}; try{ const L=window.BeleLoja; const w=S.games[L.wid(S.me)]; done=(w&&w.days&&w.days[ymd()])||{}; }catch(e){}
  const dyn=[]; Object.keys(TAREFAS).forEach(k=>{ if(!done[k]){ const [e,t,a]=TAREFAS[k]; dyn.push({t,e,a:a||(()=>{ try{ window.scrollTo({top:0,behavior:"smooth"}); }catch(x){} try{ B.toast&&B.toast("toca nos cachorros ali em cima 🐶"); }catch(x){} }),b:"bora"}); } });
  EXTRAS.forEach(([e,t,a])=>dyn.push({t,e,a,b:"bora"}));
  return ESPECIAIS.concat(dyn); }
function sugBlock(box){ const L=sugestoes(); if(sugI==null){ const h=String(me()||"").split("").reduce((a,c)=>a+c.charCodeAt(0),0); sugI=(dayN()+h)%L.length; } sugI%=L.length; const x=L[sugI]; const dog=DOGS[(dayN()+sugI)%2];
  const w=el("div"); w.append(el("div","label","💭 "+dog+" teve uma ideia")); w.append(el("div","cpm",x.e+" que tal "+x.t+"?")); const r=el("div","cpr"); const go=el("button","btn hot",x.b||"bora"); go.onclick=()=>{ try{ x.a&&x.a(); }catch(e){ console.error(e); } }; const nx=el("button","btn sm","outra ideia ↻"); nx.onclick=()=>{ sugI=(sugI+1)%L.length; draw(box); }; r.append(go,nx); w.append(r); box.append(w); box.append(el("hr","cphr")); }

function draw(box){ if(!ST) return; box.innerHTML="";
  const H=window.BeleHome||{}, today=ymd(), td=ST.days[today]=ST.days[today]||{};
  sugBlock(box);
  /* missão */
  const m=MISSOES[dayN()%MISSOES.length];
  const a=el("div"); a.append(el("div","label","💌 missão do dia de casal")); const p=el("div","cpm",m); a.append(p);
  const r=el("div","cpr"); const done=td[me()];
  const b=el("button","btn "+(done?"":"hot"),done?"feita ✓":"fiz! +5 🪙"); b.disabled=!!done; b.onclick=()=>{ td[me()]=Date.now(); save(); try{ window.dispatchEvent(new CustomEvent("bele-earn",{detail:"missao"})); }catch(e){} draw(box); };
  const info=el("small","muted",(other()&&td[other()]?name(other())+" já fez ✓":"")+(streak()>0?(td[other()]?" · ":"")+"🔥 "+streak()+(streak()>1?" dias seguidos":" dia seguido"):"")); r.append(b,info); a.append(r); box.append(a);
  /* próximo encontro */
  box.append(el("hr","cphr")); const c=el("div"); c.append(el("div","label","⏳ próximo encontro")); const cr=el("div","cpr");
  const n=ST.next&&ST.next.date?daysTo(ST.next.date):null;
  const left=el("div"); if(n==null){ left.append(el("div","cpm","ainda não tem data. marca a próxima vez que vocês vão se ver 💗")); } else if(n>0){ left.append(el("div","cpbig",String(n)),el("small","muted","dia"+(n>1?"s":"")+" pra "+(ST.next.label||"vocês se verem")+" 💗")); } else if(n===0){ left.append(el("div","cpbig","hoje!"),el("small","muted",(ST.next.label||"é o dia")+" 💗")); } else { left.append(el("div","cpm","passou 💗 marca a próxima?")); }
  const ed=el("button","btn sm",n==null?"marcar data":"mudar"); ed.onclick=()=>{ const w=el("div","cpr"); w.style.cssText="margin-top:8px;flex-wrap:wrap"; const di=el("input"); di.type="date"; di.min=today; di.value=(ST.next&&ST.next.date)||""; const la=el("input"); la.placeholder="o que vai ser? (opcional)"; la.value=(ST.next&&ST.next.label)||""; la.maxLength=40; la.style.flex="1"; const ok=el("button","btn sm hot","salvar"); ok.onclick=()=>{ if(!di.value) return; ST.next={date:di.value,label:la.value.trim()}; save(); draw(box); }; w.append(di,la,ok); c.append(w); ed.disabled=true; };
  cr.append(left,ed); c.append(cr); box.append(c);
  /* mural */
  const ph=(H.photos||[]).filter(i=>i&&i.src); if(ph.length){ box.append(el("hr","cphr")); const w=el("div"); w.append(el("div","label","🖼️ nosso mural")); const row=el("div","cpw"); ph.forEach(im=>{ const x=new Image(); x.src=im.src; x.alt="foto nossa"; x.onclick=()=>{ try{ B.go("juntas"); }catch(e){} }; row.append(x); }); w.append(row); box.append(w); }
  /* pets */
  box.append(el("hr","cphr")); const pe=el("div"); pe.append(el("div","label","🐶 caca e beto")); const last=Math.max(ST.pets[me()]||0,(other()&&ST.pets[other()])||0); const hrs=last?(Date.now()-last)/36e5:999; const lv=Math.max(0,Math.min(1,1-hrs/30));
  const bar=el("div","cpbar"); bar.append(el("i")); bar.firstChild.style.width=Math.round(lv*100)+"%"; pe.append(bar);
  pe.append(el("small","muted",hrs<4?"felizes, acabaram de ganhar carinho 💗":hrs<16?"tranquilos. que tal um carinho? toca neles na casinha":"com saudade 🥺 faz tempo que ninguém brinca com eles")); box.append(pe);
}

async function mount(){ const sc=$(".box.scene"); if(!sc||!S.me) return false; let box=$("#casitaPlus"); if(box) return true;
  box=el("div","box"); box.id="casitaPlus"; const jb=$("#jamBanner"); (jb&&jb.parentNode===sc.parentNode?jb:sc).after(box); await load(); draw(box); return true; }
let busy=false; setInterval(async()=>{ if(busy) return; busy=true; try{ const ok=await mount(); const box=$("#casitaPlus"); if(ok&&box&&box.offsetParent&&ST&&Date.now()-(box._t||0)>45000){ box._t=Date.now(); await load(); draw(box); } }catch(e){} busy=false; },2500);
window.BeleCasita={draw:()=>{ const b=$("#casitaPlus"); if(b) draw(b); }};
})();
