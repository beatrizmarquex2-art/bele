/* ======== BELE · quente: verdade ou desafio picante, eu nunca +18, roleta à distância ======== */
(function(){
const {S,sb,$,el,toast,nameOf,LOADERS}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const pick=a=>a[Math.floor(Math.random()*a.length)];
const pn=()=>nameOf(S.partner)||"ela";
async function gread(id){ const {data}=await sb.from("games").select("*").eq("id",id).maybeSingle(); S.games[id]=data?data.state:null; return S.games[id]; }
async function gupd(id,init,fn){ const cur=(await gread(id))||init(); fn(cur); S.games[id]=cur; await sb.from("games").upsert({id,state:cur,updated_at:new Date().toISOString()}); return cur; }
["vdq","nunca","rdist"].forEach(v=>{ PARENT[v]="segredo"; });
const R={};
if(window.BeleGames){ const r=window.BeleGames.render, o=window.BeleGames.onRemote; window.BeleGames.render=v=>{ r&&r(v); if(R[v]) R[v](); }; window.BeleGames.onRemote=id=>{ o&&o(id);  }; }
async function toHot(text){ const {error}=await sb.from("messages").insert({room:"hot",body:text}); toast(error?"não foi 😕":"mandei no chat quente 🔥"); }

/* ---------- verdade ou desafio picante ---------- */
const VQ=["qual foi a primeira vez que você pensou em mim de um jeito safado?","qual parte do meu corpo você mais quer beijar?","o que você imagina que a gente faz na primeira noite juntas?","qual roupa minha te deixa mais louca?","você já se tocou pensando em mim? quando foi a última vez?","qual é a sua fantasia mais secreta comigo?","o que eu faço ou falo que te deixa molhada na hora?","comigo, você prefere mandar ou obedecer?","qual foi o sonho mais quente que você já teve comigo?","onde você queria que eu te beijasse agora?","que lugar inusitado você toparia com a gente?","qual ponto fraco seu eu ainda não descobri?","você já ficou com tesão em público pensando em mim?","que brinquedinho você queria usar comigo?","beijo lento ou beijo com pressa?","qual palavra minha te arrepia?","o que você quer que eu sussurre no seu ouvido?","como você queria que eu te acordasse?","qual mensagem minha mais te deixou com vontade?","luz acesa ou apagada?","o que você faria comigo se eu estivesse aí agora?","qual lingerie você queria me ver usando?","você tem algum fetiche que nunca me contou?","o que você acha mais sexy numa mulher?","qual posição você mais imagina a gente?","quanto tempo você aguenta de provocação antes de implorar?","o que te dá ciúme e tesão ao mesmo tempo?","qual foi a coisa mais ousada que você já pensou em fazer comigo?","qual parte do seu corpo você quer que eu explore primeiro?","que som meu você mais quer ouvir?"];
const VD=["manda um áudio de 15s dizendo o que faria comigo agora","manda uma foto de uma parte do seu corpo que você ama (você escolhe qual)","descreve por mensagem, bem devagar, como tiraria minha roupa","fica 1 minuto em chamada de vídeo só me olhando, sem falar nada","morde o lábio na câmera e manda","manda uma selfie com a roupa que vai dormir hoje","sussurra meu nome num áudio do jeito mais safado que conseguir","escreve 3 lugares do seu corpo onde quer meus beijos","passa batom, deixa um beijo marcado num papel e manda foto","me fala num áudio qual vai ser minha recompensa se eu me comportar","escolhe uma música pra gente ouvir pensando uma na outra hoje à noite","manda uma foto do seu pescoço","me conta em detalhes um sonho quente (pode inventar)","faz 3 minutos de chamada de vídeo à luz de vela","manda um áudio respirando fundo pertinho do microfone","escreve uma mensagem que começa com: hoje eu queria que você…","tira uma peça de roupa e me conta qual foi","manda uma foto da sua lingerie favorita","me dá uma ordem pra eu cumprir até amanhã","faz uma pose bem provocante e manda","manda um vídeo de 5s passando a mão no cabelo e me olhando","deixa eu escolher sua roupa de dormir hoje","fala num áudio três coisas que você ama no meu corpo","conta até 10 sussurrando num áudio","escreve uma cartinha curta e safada e manda foto","fica sem calcinha até a gente se falar de novo e me avisa","manda uma foto só dos seus olhos com a cara que você faz quando tá com vontade","me provoca por mensagem por 5 minutos sem usar nenhum emoji","grava um áudio dizendo 'eu sou sua' do jeito que você quiser","manda uma foto deitada na cama agora"];
let vd=null;
R._vdq=()=>{ const box=$("#vdq-body"); if(!box) return; box.innerHTML="";
  box.append(el("p","muted","só vale o que as duas toparem. a palavra de segurança de vocês continua valendo sempre ✦"));
  const r=el("div","row"); r.style.margin="12px 0"; r.append(btn("verdade 💬","hot",()=>{ vd={t:"verdade",x:pick(VQ)}; R.vdq(); }),btn("desafio 🔥","hot",()=>{ vd={t:"desafio",x:pick(VD)}; R.vdq(); })); r.childNodes.forEach(b=>b.style.flex="1"); box.append(r);
  if(vd){ const c=el("div","hotcard"); c.append(el("small",null,vd.t)); c.append(el("p",null,vd.x)); box.append(c);
    const a=el("div","row"); a.append(btn("mandar pra ela 🔥","primary",()=>toHot(`🔥 ${vd.t} pra você: ${vd.x}`)),btn("outra","",()=>{ vd={t:vd.t,x:pick(vd.t==="verdade"?VQ:VD)}; R.vdq(); })); a.firstChild.style.flex="1"; box.append(a); } };

/* ---------- eu nunca +18 ---------- */
const EN=["eu nunca beijei uma mulher e um homem na mesma semana","eu nunca me apaixonei por uma amiga","eu nunca tive crush em professora","eu nunca mandei nude","eu nunca me toquei pensando em uma celebridade","eu nunca fiz chamada de vídeo safada","eu nunca beijei uma menina escondido","eu nunca fiquei com alguém num banheiro de festa","eu nunca usei brinquedinho","eu nunca transei ao ar livre","eu nunca fingi orgasmo","eu nunca fiquei com duas pessoas na mesma noite","eu nunca voltei pra ex depois de terminar","eu nunca pensei em ménage","eu nunca tive crush numa amiga hétero","eu nunca fiquei com alguém que conheci em app","eu nunca beijei alguém na frente de todo mundo pra provocar","eu nunca sonhei com alguém que eu não deveria","eu nunca assisti pornô lésbico","eu nunca fiz strip pra alguém","eu nunca deixei chupão","eu nunca fiz sexo por telefone","eu nunca me questionei se era bi","eu nunca fiquei com uma pessoa não-binária","eu nunca transei no carro","eu nunca fui pega no flagra","eu nunca usei algema","eu nunca escrevi conto erótico","eu nunca fiquei com tesão lendo livro","eu nunca fiquei com alguém bem mais velha","eu nunca mandei no sexo","eu nunca pedi pra levar tapa","eu nunca transei de manhã antes de sair","eu nunca beijei alguém no primeiro encontro","eu nunca tive crush na namorada de alguém","eu nunca transei no chuveiro","eu nunca mandei mensagem safada pra pessoa errada","eu nunca dormi com a roupa de alguém depois de passar a noite","eu nunca fiquei com alguém só pra esquecer outra pessoa","eu nunca me imaginei com você numa situação bem proibida","eu nunca fiquei com homem e mulher na mesma festa","eu nunca menti sobre o número de pessoas com quem fiquei","eu nunca me apaixonei por alguém pela voz","eu nunca tirei foto sem roupa só pra mim"];
let enI=null;
R._nunca=async()=>{ const st=(await gread("nunca"))||{}; const box=$("#nunca-body"); if(!box) return; box.innerHTML=""; const me=S.me, her=S.partner, mine=st[me]||{}, hers=st[her]||{};
  const yes=Object.values(mine).filter(Boolean).length, ans=Object.keys(mine).length; const gs=el("div","gstat"); gs.innerHTML=`<span>respondidas <b>${ans}/${EN.length}</b></span><span>“eu já” <b>${yes}</b></span>`; box.append(gs);
  if(enI==null||mine[enI]!=null&&false){ const left=EN.map((_,i)=>i).filter(i=>mine[i]==null); const hf=left.filter(i=>hers[i]!=null); const pool=hf.length?hf:left; enI=pool.length?pick(pool):null; }
  if(enI==null){ box.append(el("p","res","respondeu todas 😳")); }
  else { const c=el("div","hotcard"); c.append(el("small",null,"eu nunca…")); c.append(el("p",null,EN[enI].replace(/^eu nunca /,"")+".")); box.append(c);
    if(mine[enI]==null){ const r=el("div","row"); r.append(btn("🙈 nunca","",()=>ans2(false)),btn("😈 eu já","hot",()=>ans2(true))); r.childNodes.forEach(b=>b.style.flex="1"); box.append(r); if(hers[enI]!=null) box.append(el("p","muted",`${pn()} já respondeu essa 👀`)); }
    else { box.append(el("p",null,`você: ${mine[enI]?"eu já 😈":"nunca 🙈"}`)); box.append(el("p","res",hers[enI]==null?`esperando ${pn()}…`:`${pn()}: ${hers[enI]?"já 😈":"nunca 🙈"}${mine[enI]&&hers[enI]?" · as duas já kakakak":""}`)); box.append(btn("próxima ➤","primary block",()=>{ enI=null; R.nunca(); })); } }
  const both=EN.map((t,i)=>[t,i]).filter(([t,i])=>mine[i]!=null&&hers[i]!=null); if(both.length){ const h=el("details"); h.style.marginTop="16px"; h.append(el("summary",null,"as que as duas responderam")); both.forEach(([t,i])=>h.append(el("div","mph",`${t} · você: ${mine[i]?"já":"nunca"} · ${pn()}: ${hers[i]?"já":"nunca"}`))); box.append(h); }
  async function ans2(v){ await gupd("nunca",()=>({}),s=>{ s[me]=s[me]||{}; s[me][enI]=v; }); R.nunca(); } };

window.BeleQuente={VQ,VD,EN};
/* ---------- roleta desafio à distância ---------- */
const RD=["chamada de vídeo assistindo o mesmo filme","mandar um áudio cantando uma música pra ela","trocar 3 fotos de agora, sem filtro","escrever uma cartinha à mão e mandar foto","jantar juntas por chamada","dormir em chamada hoje","montar uma playlist de 5 músicas pra ela","escolher o que a outra vai comer hoje","cada uma desenha a outra em 2 minutos e mostra","fazer a mesma receita ao mesmo tempo","ler um capítulo de livro em voz alta pra ela","skincare juntas por vídeo","mandar uma foto do céu de agora","contar um segredo bobo","fazer uma lista de 10 coisas pro primeiro dia juntas","2 minutos de chamada só se olhando sem rir","dançar uma música na câmera","gravar um áudio de bom dia pra ela ouvir amanhã","áudio sussurrando o que faria se estivesse aí","selfie com a roupa de dormir","foto mordendo o lábio","descrever um beijo em 3 mensagens","chamada de vídeo à luz de vela","foto do pescoço","deixar ela escolher sua roupa de dormir","vídeo de 5 segundos bem provocante","10 minutos sem roupa na chamada (se as duas toparem)","ordem da noite: ela decide uma coisa que você faz antes de dormir","10 minutos de verdade ou desafio picante","mostrar a lingerie favorita","contar a fantasia da semana","sexting de 10 mensagens sem emoji"];
window.BeleQuente.RD=RD;
const ICON=["📞","🎵","📸","💌","🔥","💋","🌙","🎀"];
let rot=0, spin=false, rdLast=null;
R._rdist=()=>{ const box=$("#rdist-body"); if(!box) return; box.innerHTML="";
  const w=el("div","wheelwrap"); const cv=el("canvas"); cv.width=480; cv.height=480; w.append(cv); w.append(el("div","ptr","▼")); box.append(w); wheel(cv);
  const card=el("div","rcard",rdLast||"gira e vê o desafio de vocês hoje…"); box.append(card);
  const b=btn("girar 🎡","hot block",()=>{ if(spin) return; spin=true; b.disabled=true; const pk=pick(RD), s0=rot, tot=Math.PI*2*(4+Math.random()*2), t0=performance.now(); card.textContent="…";
    const f=now=>{ const k=Math.min(1,(now-t0)/2600), e=1-Math.pow(1-k,3); rot=s0+tot*e; wheel(cv); if(k<1) requestAnimationFrame(f); else { spin=false; b.disabled=false; rdLast=pk; card.textContent=pk; try{ navigator.vibrate&&navigator.vibrate([30,40,60]); }catch(e){} } }; requestAnimationFrame(f); }); box.append(b);
  const s=btn("mandar o desafio pra ela 🔥","block",()=>{ if(rdLast) toHot(`🎡 desafio à distância: ${rdLast}`); else toast("gira primeiro"); }); s.style.marginTop="8px"; box.append(s); };
function wheel(cv){ const x=cv.getContext("2d"), W=cv.width, c=W/2, n=ICON.length; x.clearRect(0,0,W,W); for(let i=0;i<n;i++){ const a0=rot+i*2*Math.PI/n, a1=a0+2*Math.PI/n; x.fillStyle=i%2?"#8a1730":"#e8344e"; x.beginPath(); x.moveTo(c,c); x.arc(c,c,c-6,a0,a1); x.fill(); x.strokeStyle="#1a0508"; x.lineWidth=4; x.stroke(); x.save(); x.translate(c,c); x.rotate((a0+a1)/2); x.font=`${W*.09}px serif`; x.textAlign="center"; x.textBaseline="middle"; x.fillText(ICON[i],c*.62,0); x.restore(); } x.fillStyle="#1a0508"; x.beginPath(); x.arc(c,c,W*.1,0,7); x.fill(); x.strokeStyle="#ffb3c0"; x.lineWidth=4; x.stroke(); }
})();

/* ======== roleta de fotos (cada uma sobe as suas, a outra gira) ======== */
(function(){ const {S,sb,$,el,toast,nameOf,LOADERS}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const pn=()=>nameOf(S.partner)||"ela";
PARENT.rfotos="segredo"; LOADERS.rfotos=()=>render();
if(window.BeleGames){ const r=window.BeleGames.render; window.BeleGames.render=v=>{ r&&r(v); if(v==="rfotos") render(); }; }
let tab="girar", list=[], rot=0, spinning=false, shown=null, revealed=false;
const seenKey=()=>"bele_rf_seen_"+S.me;
const seen=()=>{ try{ return JSON.parse(localStorage.getItem(seenKey())||"[]"); }catch(e){ return []; } };
const markSeen=id=>{ try{ const s=seen(); if(!s.includes(id)){ s.push(id); localStorage.setItem(seenKey(),JSON.stringify(s.slice(-500))); } }catch(e){} };
async function load(){ const {data}=await sb.from("album").select("*").eq("kind","roletafoto").order("created_at",{ascending:false}).limit(300); list=data||[]; if(list.length) await signed(list.map(x=>x.photo_path)); }
async function render(){ const box=$("#rfotos-body"); if(!box) return; await load(); box.innerHTML="";
  const t=el("div","chips"); [["girar",`🎡 girar as fotos da ${pn()}`],["minhas","📸 as minhas"]].forEach(([k,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(tab===k)); b.onclick=()=>{ tab=k; shown=null; render(); }; t.append(b); }); box.append(t);
  const hers=list.filter(x=>x.user_id!==S.me), mine=list.filter(x=>x.user_id===S.me);
  if(tab==="girar"){
    if(!hers.length){ const b=el("div","box"); b.style.marginTop="14px"; b.append(el("p","muted",`${pn()} ainda não colocou nenhuma foto aqui 👀`)); box.append(b); return; }
    const sn=seen(), novas=hers.filter(x=>!sn.includes(x.id));
    box.append(el("p","muted",`${hers.length} foto${hers.length>1?"s":""} na roleta · ${novas.length} que você ainda não viu`)); 
    const w=el("div","wheelwrap"); const cv=el("canvas"); cv.width=480; cv.height=480; w.append(cv); w.append(el("div","ptr","▼")); box.append(w); wheel(cv,hers);
    const out=el("div","rfout"); box.append(out); paintOut(out);
    const sp=btn("girar 🔥","hot block",()=>spin(cv,hers,out,sp)); box.append(sp);
  } else {
    const up=el("div","box"); up.style.marginTop="14px"; up.append(el("div","label","subir fotos pra roleta")); up.append(el("p","muted",`só ${pn()} gira. ela vê uma por vez, com um véu que ela toca pra tirar 😏`));
    const cap=el("input"); cap.placeholder="legenda pra próxima foto (opcional)"; cap.maxLength=120; up.append(cap);
    const lb=el("label","btn hot block"); lb.textContent="📷 escolher fotos"; lb.style.marginTop="8px"; const inp=el("input"); inp.type="file"; inp.accept="image/*"; inp.multiple=true; inp.style.display="none";
    inp.onchange=async e=>{ const fs=[...e.target.files]; inp.value=""; toast(fs.length>1?`subindo ${fs.length} fotos…`:"subindo…"); let ok=0; for(const f of fs){ try{ const photo_path=await uploadPhoto(f,"roleta"); await sb.from("album").insert({photo_path,caption:cap.value.trim(),kind:"roletafoto"}); ok++; }catch(er){} } cap.value=""; toast(ok?`${ok} na roleta 🔥`:"não subiu 😕"); render(); };
    lb.append(inp); up.append(lb); box.append(up);
    const g=el("div","pzpick"); mine.forEach(x=>{ const wv=el("div","pzt"); const b=el("button","pzthumb"); b.style.backgroundImage=`url("${S.urls[x.photo_path]}")`; b.onclick=()=>openLight(S.urls[x.photo_path],x.caption||""); wv.append(b); const d=el("button","pzdel","×"); d.onclick=async ev=>{ ev.stopPropagation(); if(!confirm("Tirar essa foto da roleta?")) return; await sb.from("album").delete().eq("id",x.id); sb.storage.from("fotos").remove([x.photo_path]); render(); }; wv.append(d); g.append(wv); });
    if(!mine.length) box.append(el("p","muted","você ainda não colocou nenhuma.")); else { box.append(el("div","label",`as suas (${mine.length})`)); box.append(g); }
  } }
function paintOut(out){ out.innerHTML=""; if(!shown){ out.append(el("div","rcard","gira e vê o que ela separou pra você…")); return; }
  const f=el("button","rfphoto"+(revealed?" on":"")); f.style.backgroundImage=`url("${S.urls[shown.photo_path]}")`; if(!revealed) f.append(el("span",null,"toca pra tirar o véu 🔥")); f.onclick=()=>{ if(!revealed){ revealed=true; markSeen(shown.id); paintOut(out); try{ navigator.vibrate&&navigator.vibrate([40,60,40]); }catch(e){} } else openLight(S.urls[shown.photo_path],shown.caption||""); }; out.append(f);
  if(shown.caption&&revealed) out.append(el("p","rfcap",shown.caption)); }
function spin(cv,hers,out,b){ if(spinning) return; spinning=true; b.disabled=true; const sn=seen(); const pool=hers.filter(x=>!sn.includes(x.id)); const pk=(pool.length?pool:hers)[Math.floor(Math.random()*(pool.length||hers.length))];
  shown=null; revealed=false; paintOut(out); const s0=rot, tot=Math.PI*2*(4+Math.random()*2), t0=performance.now();
  const f=now=>{ const k=Math.min(1,(now-t0)/2600), e=1-Math.pow(1-k,3); rot=s0+tot*e; wheel(cv,hers); if(k<1) requestAnimationFrame(f); else { spinning=false; b.disabled=false; shown=pk; paintOut(out); } }; requestAnimationFrame(f); }
const IC=["📸","🔥","💋","🖤","😈","🍒","💦","🎀"];
function wheel(cv){ const x=cv.getContext("2d"), W=cv.width, c=W/2, n=IC.length; x.clearRect(0,0,W,W); for(let i=0;i<n;i++){ const a0=rot+i*2*Math.PI/n, a1=a0+2*Math.PI/n; x.fillStyle=i%2?"#8a1730":"#e8344e"; x.beginPath(); x.moveTo(c,c); x.arc(c,c,c-6,a0,a1); x.fill(); x.strokeStyle="#1a0508"; x.lineWidth=4; x.stroke(); x.save(); x.translate(c,c); x.rotate((a0+a1)/2); x.font=`${W*.09}px serif`; x.textAlign="center"; x.textBaseline="middle"; x.fillText(IC[i],c*.62,0); x.restore(); } x.fillStyle="#1a0508"; x.beginPath(); x.arc(c,c,W*.1,0,7); x.fill(); x.strokeStyle="#ffb3c0"; x.lineWidth=4; x.stroke(); }
})();
