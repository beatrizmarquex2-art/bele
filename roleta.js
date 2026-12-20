/* ======== BELE · roleta do cantinho (só a dona vê) ======== */
(function(){
const {S,sb,$,el,toast,nameOf,LOADERS}=window.B;
const FRASES=[
"eu sou sua. inteira. faz o que quiser comigo.",
"me fala o que fazer que eu obedeço.",
"eu fico quietinha esperando você mandar.",
"me chama de sua boa menina?",
"pode me segurar pelo cabelo. eu gosto.",
"eu me ajoelho pra você.",
"tô molhadinha só de imaginar você mandando em mim.",
"me usa do jeito que você quiser, eu deixo.",
"eu peço por favor quantas vezes você quiser ouvir.",
"fala no meu ouvido que eu sou sua.",
"eu esqueço até meu nome quando você me olha assim.",
"me prende na cama e não me solta.",
"me deixa implorar só mais um pouquinho.",
"você manda. eu só sei dizer sim.",
"me marca. quero lembrar de você amanhã inteira.",
"meu corpo é seu, minha boca é sua, eu sou sua.",
"eu faço manha só pra você me colocar no meu lugar.",
"me provoca até eu não aguentar mais.",
"quero ser a sua obediente favorita.",
"tô pensando em você me puxando pela cintura sem pedir licença.",
"hoje você decide tudo. eu só obedeço.",
"fala comigo daquele jeito firme que eu derreto.",
"me beija até eu esquecer de respirar.",
"se você mandar eu tirar, eu tiro.",
"quero sentar no seu colo e pedir permissão pra tudo.",
"eu sou boazinha pra você e pra mais ninguém.",
"me olha nos olhos enquanto me dá ordem.",
"eu me arrepio inteira só de ouvir sua voz.",
"toma conta de mim. não quero pensar em nada, só em você.",
"me deixa sem roupa e sem desculpa.",
"fico vermelhinha quando você me elogia assim.",
"você sabe exatamente onde me tocar, né?",
"pede que eu faço. manda que eu faço mais rápido.",
"me chama de minha e o resto do mundo some.",
"quero ouvir você dizendo boa menina de novo.",
"pode me provocar. eu prometo que vou implorar.",
"minha vontade hoje é a sua vontade.",
"eu sou a sua menina, a sua bagunça, a sua.",
"me segura firme e não pede licença.",
"faz eu repetir que sou sua até minha voz falhar.",
"eu só paro quando você deixar.",
"tô aqui de joelhinhos no pensamento faz tempo.",
"me puxa pra perto e me fala o que você quer.",
"eu gosto quando você manda e eu não discuto.",
"me deixa sem fôlego e depois me pergunta de quem eu sou.",
"tô esperando sua ordem pra respirar de novo.",
"me vira do jeito que você quiser.",
"fala devagar o que vai fazer comigo. eu quero ouvir tudo.",
"eu adoro ser sua.",
"me cobra. eu gosto de ser cobrada por você."
];
const ICONS=["💋","🖤","🔥","⛓️","🫦","💦","🎀","🥀"];
let forMe=[], mine=[], last=null, rot=0, spinning=false, showMine=false;
const dec=b=>{ try{ return b&&b[0]==="§"?JSON.parse(b.slice(1)):null; }catch(e){ return null; } };
async function load(){ const {data}=await sb.from("messages").select("*").eq("room","roleta").order("created_at",{ascending:false}).limit(400); const rows=(data||[]).map(m=>({...m,o:dec(m.body)})).filter(m=>m.o&&m.o.text);
  forMe=rows.filter(m=>m.o.to===S.me&&m.user_id!==S.me); mine=rows.filter(m=>m.user_id===S.me); draw(); }
if(window.BeleGames){ const r=window.BeleGames.render; window.BeleGames.render=v=>{ r&&r(v); if(v==="solo") load(); }; }
const _L=LOADERS.solo; LOADERS.solo=async()=>{ _L&&await _L(); load(); };
function wheel(cv){ const x=cv.getContext("2d"), W=cv.width, c=W/2, n=ICONS.length; x.clearRect(0,0,W,W);
  for(let i=0;i<n;i++){ const a0=rot+i*2*Math.PI/n, a1=a0+2*Math.PI/n; x.fillStyle=i%2?"#7a2e55":"#ff5fa2"; x.beginPath(); x.moveTo(c,c); x.arc(c,c,c-6,a0,a1); x.fill(); x.strokeStyle="#140a10"; x.lineWidth=4; x.stroke();
    x.save(); x.translate(c,c); x.rotate((a0+a1)/2); x.font=`${W*.09}px serif`; x.textAlign="center"; x.textBaseline="middle"; x.fillText(ICONS[i],c*.62,0); x.restore(); }
  x.fillStyle="#140a10"; x.beginPath(); x.arc(c,c,W*.1,0,7); x.fill(); x.strokeStyle="#ffc6df"; x.lineWidth=4; x.stroke(); }
function draw(){ const box=$("#cRoleta"); if(!box) return; box.innerHTML="";
  const pn=nameOf(S.partner)||"ela";
  box.append(el("div","label","roleta da boa menina 🎀"));
  const w=el("div","wheelwrap"); const cv=el("canvas"); cv.width=480; cv.height=480; w.append(cv); w.append(el("div","ptr","▼")); box.append(w); wheel(cv);
  const card=el("div","rcard",last?last.t:"gira e vê o que vem pra você…"); if(last&&last.from){ card.append(el("small","rfrom",`✍️ ${pn} escreveu pra você`)); } box.append(card);
  const b=el("button","btn hot block","girar 💋"); b.onclick=()=>spin(cv,card,b); box.append(b);
  box.append(el("p","muted",forMe.length?`${forMe.length} frase${forMe.length>1?"s":""} escrita${forMe.length>1?"s":""} por ${pn} tão na roleta 💗`:`quando ${pn} escrever frases pra você, elas entram aqui também.`));
  const tg=el("button","link",showMine?"fechar":`✍️ escrever frases pra ${pn} (${mine.length})`); tg.style.marginTop="10px"; tg.style.display="block"; tg.onclick=()=>{ showMine=!showMine; draw(); }; box.append(tg);
  if(showMine){ const row=el("div","row"); row.style.marginTop="10px"; const inp=el("input"); inp.placeholder=`Uma frase pra ${pn} girar…`; inp.maxLength=220; row.append(inp);
    const add=el("button","btn sm","+"); add.onclick=async()=>{ const t=inp.value.trim(); if(!t||!S.partner) return; add.disabled=true; const {data,error}=await sb.from("messages").insert({room:"roleta",body:"§"+JSON.stringify({to:S.partner,text:t})}).select().single(); add.disabled=false; if(error){ toast("Não salvou"); return; } mine.unshift({...data,o:{to:S.partner,text:t}}); draw(); toast(`Entrou na roleta de ${pn} 🎀`); }; row.append(add); box.append(row);
    mine.forEach(m=>{ const r=el("div","row"); r.style.cssText="justify-content:space-between;margin-top:8px;gap:10px"; r.append(el("span",null,m.o.text)); const d=el("button","link","apagar"); d.onclick=async()=>{ await sb.from("messages").delete().eq("id",m.id); mine=mine.filter(y=>y.id!==m.id); draw(); }; r.append(d); box.append(r); }); } }
function spin(cv,card,b){ if(spinning) return; spinning=true; b.disabled=true; const pool=FRASES.map(t=>({t})).concat(forMe.map(m=>({t:m.o.text,from:true})), forMe.map(m=>({t:m.o.text,from:true})));
  let pk; do{ pk=pool[Math.floor(Math.random()*pool.length)]; }while(pool.length>1&&last&&pk.t===last.t);
  const start=rot, total=Math.PI*2*(4+Math.random()*2), t0=performance.now(), dur=2600; card.textContent="…";
  const f=now=>{ const k=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-k,3); rot=start+total*e; wheel(cv); if(k<1) requestAnimationFrame(f); else { spinning=false; b.disabled=false; last=pk; draw(); try{ navigator.vibrate&&navigator.vibrate([30,40,60]); }catch(e){} } };
  requestAnimationFrame(f); }
})();
