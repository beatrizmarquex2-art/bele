/* ======== BELE · itens premium da casinha: base (estado, cobrança, telas) + neon + estante ======== */
(function(){
const B=window.B; if(!B) return; const {S,sb,$,$$,el,toast,nameOf}=B;
const PID="prem";
const clone=o=>JSON.parse(JSON.stringify(o));
const uidx=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const initP=()=>({used:{},neon:{text:"BELE",color:"#ff5fa2",anim:"flicker"},acq:{fish:[],alga:0,shells:0,pets:[],fed:0},liv:{marks:[]},cin:{vids:[],credits:[],live:null},glasses:{}});
const LJ=()=>window.BeleLoja;
const P=()=>{ const p=S.games[PID]; if(!p) return initP(); const d=initP(); Object.keys(d).forEach(k=>{ if(p[k]===undefined) p[k]=d[k]; }); return p; };
let ready=false;
async function boot(){ if(ready||!S.me||!LJ()||!LJ().gget) return; ready=true; await LJ().gget(PID,initP); pushScene(); }
setInterval(boot,500);
async function pput(fn){ const st=clone(P()); fn(st); const ok=await LJ().gput(PID,st); pushScene(); refresh(); return ok; }
function pushScene(){ if(!window.BeleScene||!window.BeleScene.setDeco) return; const p=P(); window.BeleScene.setDeco({pdata:{neon:p.neon,fish:(p.acq.fish||[]).map(f=>({c:f.c,z:f.z})),alga:Math.max(1,p.acq.alga||0)}}); }
const has=k=>{ const d=S.games.deco; return !!(d&&d.prem&&d.prem[k]); };
const myUse=k=>((P().used||{})[S.me]||{})[k]||0;
/* primeira vez de cada uma é grátis; depois custa */
async function charge(k,price,what){ if(!myUse(k)){ await pput(st=>{ st.used[S.me]=st.used[S.me]||{}; st.used[S.me][k]=1; }); return true; } const ok=await LJ().spend(price,what); if(ok) await pput(st=>{ st.used[S.me]=st.used[S.me]||{}; st.used[S.me][k]=(st.used[S.me][k]||1)+1; }); return ok; }
async function pay(price,what){ return LJ().spend(price,what); }
window.BelePrem={P,pput,charge,pay,has,myUse,esc,uidx,overlay:null,refresh:null};

/* ---------- CSS ---------- */
const css=`
.pmx{position:fixed;inset:0;z-index:120;background:rgba(10,5,8,.96);display:flex;justify-content:center;animation:pmxin .38s cubic-bezier(.2,.9,.25,1.08) both;overflow:hidden}
@keyframes pmxin{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
.pmx.out{animation:pmxout .2s ease-in both}@keyframes pmxout{to{transform:translateY(40px);opacity:0}}
.pmx-in{width:100%;max-width:560px;display:flex;flex-direction:column;height:100%;padding-top:env(safe-area-inset-top)}
.pmx-top{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:3px solid var(--pink);background:var(--panel)}
.pmx-top b{flex:1;font-weight:400;font-size:20px;color:var(--pink2);text-align:center}
.pmx-back{background:none;border:0;color:var(--dim);font-size:16px;padding:6px 2px;min-width:70px;text-align:left}
.pmx-coin{min-width:70px;text-align:right;color:#ffe066;font-size:16px}
.pmx-body{flex:1;overflow-y:auto;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 24px);-webkit-overflow-scrolling:touch}
.pmx .bx{background:var(--panel);border:3px solid var(--pink);box-shadow:4px 4px 0 var(--deep);padding:12px;margin:0 4px 14px 0}
.pmx .lbl{color:var(--dim);font-size:13px;letter-spacing:.06em;text-transform:uppercase;margin:0 0 8px}
.pmx .psw{display:flex;flex-wrap:wrap;gap:8px}
.pmx .psw button{width:38px;height:38px;border:3px solid var(--line);padding:0;transition:transform .15s}
.pmx .psw button[aria-pressed=true]{border-color:#fff;transform:scale(1.12)}
.pmx .chips{display:flex;flex-wrap:wrap;gap:8px}
.pmx .cost{color:#ffe066;font-size:13px}
.pmx .hint{color:var(--dim);font-size:13px;margin:6px 0 0}
/* neon */
.nwall{position:relative;height:210px;display:grid;place-items:center;overflow:hidden;border:3px solid var(--line);background:
 linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.35)),
 repeating-linear-gradient(0deg,#2a1622 0 22px,#1d0f17 22px 24px),
 repeating-linear-gradient(90deg,transparent 0 46px,#1d0f17 46px 48px)}
.nneon{position:relative;text-align:center;line-height:1.1;padding:14px 22px;border:4px solid currentColor;max-width:92%;word-break:break-word;letter-spacing:.04em;text-shadow:0 0 4px #fff,0 0 10px currentColor,0 0 22px currentColor,0 0 44px currentColor;box-shadow:0 0 8px currentColor,inset 0 0 8px currentColor,0 0 38px currentColor}
.nneon.flicker{animation:nflk 3.4s infinite}.nneon.pulse{animation:npul 2.4s ease-in-out infinite}
@keyframes nflk{0%,18%,22%,25%,53%,57%,100%{opacity:1}20%,24%,55%{opacity:.35}}
@keyframes npul{0%,100%{filter:brightness(1)}50%{filter:brightness(1.6)}}
/* estante */
.shelf{display:flex;align-items:flex-end;gap:3px;height:92px;padding:0 10px;border-bottom:8px solid #6b3f35;background:linear-gradient(#1d0f17,#2a1622);margin-bottom:14px;overflow:hidden}
.shelf i{display:block;width:16px;border:2px solid #0a0508;transform-origin:bottom center;animation:bkin .5s cubic-bezier(.2,1.6,.4,1) both;position:relative}
.shelf i.on{animation:bkpull .9s ease-in-out infinite alternate}
@keyframes bkin{from{transform:translateY(60px) scaleY(.5);opacity:0}to{transform:none;opacity:1}}
@keyframes bkpull{from{transform:translateY(0)}to{transform:translateY(-8px) rotate(-3deg)}}
.book{perspective:1100px;margin:6px auto 14px;width:100%;max-width:420px;height:260px}
.book .bk{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.3,.8,.2,1);transform:rotateY(-18deg) scale(.9)}
.book.open .bk{transform:rotateY(0) scale(1)}
.book .pg{position:absolute;inset:0;background:#f8efe3;color:#2a1622;border:3px solid #6b3f35;padding:22px 20px;display:flex;flex-direction:column;justify-content:center;gap:12px;box-shadow:6px 6px 0 var(--deep)}
.book .pg:before{content:"";position:absolute;left:0;top:0;bottom:0;width:10px;background:linear-gradient(90deg,#d8c3a8,transparent)}
.book .bq{font-size:20px;line-height:1.35;min-height:110px}
.book .ba{font-size:14px;color:#8a4a62;text-align:right}
.book .cur{display:inline-block;width:2px;height:1em;background:#2a1622;margin-left:2px;animation:bl 1s steps(2) infinite;vertical-align:-2px}
@keyframes bl{50%{opacity:0}}
.rib{position:absolute;right:26px;top:-6px;width:18px;height:64px;clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%);animation:ribin .6s cubic-bezier(.2,1.5,.4,1) both}
@keyframes ribin{from{transform:translateY(-50px)}to{transform:none}}
.marks{display:flex;flex-direction:column;gap:8px}
.mk{display:flex;gap:10px;align-items:center;border:3px solid var(--line);padding:8px;background:var(--panel2)}
.mk i{width:14px;height:34px;flex:none;clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%)}
.mk span{flex:1;font-size:14px}.mk small{display:block;color:var(--dim)}
`;
const stl=document.createElement('style'); stl.textContent=css; document.head.appendChild(stl);

/* ---------- tela por cima (não é aba, não é sala) ---------- */
let cur=null;
function overlay(title,build,onClose){ if(cur) cur.close(); const o=el("div","pmx"); o.innerHTML='<div class="pmx-in"><div class="pmx-top"><button type="button" class="pmx-back">‹ voltar</button><b></b><span class="pmx-coin">🪙 <i></i></span></div><div class="pmx-body"></div></div>'; o.querySelector("b").textContent=title; document.body.appendChild(o);
  const api={el:o,body:o.querySelector(".pmx-body"),rerender:null,close(){ if(cur!==api) return; cur=null; clearInterval(api.ti); try{ onClose&&onClose(); }catch(e){} o.classList.add("out"); setTimeout(()=>o.remove(),190); },title};
  o.querySelector(".pmx-back").onclick=()=>api.close();
  const coin=()=>{ const i=o.querySelector(".pmx-coin i"); if(i&&LJ()) i.textContent=LJ().balance(); }; coin(); api.ti=setInterval(coin,800);
  cur=api; build(api); return api; }
function refresh(){ if(cur&&cur.rerender) cur.rerender(); }
window.BelePrem.overlay=overlay; window.BelePrem.refresh=refresh; window.BelePrem.cur=()=>cur;
function chip(t,fn,pressed){ const b=el("button","btn sm",t); b.type="button"; if(pressed!=null) b.setAttribute("aria-pressed",String(pressed)); b.onclick=fn; return b; }
function bx(label){ const d=el("div","bx"); if(label) d.append(el("div","lbl",label)); return d; }
window.BelePrem.chip=chip; window.BelePrem.bx=bx;
if(window.BeleGames){ const o=window.BeleGames.onRemote; window.BeleGames.onRemote=id=>{ o&&o(id); if(id===PID){ pushScene(); refresh(); } }; }

/* ---------- NEON ---------- */
const NEON=[["#ff5fa2","rosa"],["#ff2d55","vermelho"],["#ff9f0a","laranja"],["#ffe066","amarelo"],["#39ff88","verde"],["#2de2e6","ciano"],["#4d7cff","azul"],["#b45cff","roxo"],["#ffffff","branco"]];
function openNeon(){ overlay("💡 neon de LED",api=>{ let draft=null;
  const render=()=>{ const n=P().neon; if(!draft) draft={text:n.text,color:n.color,anim:n.anim||"flicker"}; const first=!myUse("neon"); const ch=(draft.text!==n.text?1:0)+(draft.color!==n.color?1:0); const price=first?0:ch*4; const b=api.body; b.innerHTML="";
    const w=bx("o letreiro da casinha"); const wall=el("div","nwall"); const ne=el("div","nneon "+draft.anim); ne.textContent=draft.text||" "; ne.style.color=draft.color; const fit=()=>{ const len=(draft.text||"").length; ne.style.fontSize=Math.max(22,Math.min(58,Math.round(300/Math.max(4,len)*1.5)))+"px"; }; fit(); wall.append(ne); w.append(wall); b.append(w);
    const t=bx("texto"); const inp=el("input"); inp.value=draft.text; inp.maxLength=18; inp.placeholder="o que vai brilhar? (até 18)"; inp.oninput=()=>{ draft.text=inp.value.toUpperCase(); ne.textContent=draft.text||" "; fit(); upd(); }; t.append(inp); b.append(t);
    const c=bx("cor"); const sw=el("div","psw"); NEON.forEach(([hx,nm])=>{ const x=el("button"); x.type="button"; x.title=nm; x.style.background=hx; x.setAttribute("aria-pressed",String(draft.color===hx)); x.onclick=()=>{ draft.color=hx; ne.style.color=hx; [...sw.children].forEach(y=>y.setAttribute("aria-pressed",String(y===x))); upd(); }; sw.append(x); }); c.append(sw); b.append(c);
    const a=bx("jeito de brilhar (grátis)"); const ac=el("div","chips"); [["flicker","✨ piscando"],["pulse","💗 respirando"],["steady","▪ fixo"]].forEach(([k,l])=>{ ac.append(chip(l,()=>{ draft.anim=k; ne.className="nneon "+k; [...ac.children].forEach(y=>y.setAttribute("aria-pressed","false")); ac.children[["flicker","pulse","steady"].indexOf(k)].setAttribute("aria-pressed","true"); upd(); },draft.anim===k)); }); a.append(ac); b.append(a);
    const sv=el("button","btn primary block"); const info=el("p","hint"); const upd=()=>{ const ch2=(draft.text!==n.text?1:0)+(draft.color!==n.color?1:0); const same=!ch2&&draft.anim===(n.anim||"flicker"); const pr=first?0:ch2*4; sv.textContent=same?"nada pra salvar":(pr?`aplicar · ${pr} 🪙`:"aplicar (grátis)"); sv.disabled=same; info.textContent=first?"a primeira mudança é grátis ✦ depois: trocar texto 4 🪙, trocar cor 4 🪙":"trocar texto = 4 🪙 · trocar cor = 4 🪙 · o jeito de brilhar é grátis"; }; upd();
    sv.onclick=async()=>{ const ch3=(draft.text!==n.text?1:0)+(draft.color!==n.color?1:0); const text=(draft.text||"").trim()||"BELE"; if(ch3){ if(first){ await pput(s=>{ s.used[S.me]=s.used[S.me]||{}; s.used[S.me].neon=1; }); } else if(!(await pay(ch3*4,"neon"))) return; } await pput(s=>{ s.neon={text,color:draft.color,anim:draft.anim}; }); draft=null; toast("o neon acendeu ✦"); if(window.BeleFX){ const r=sv.getBoundingClientRect(); window.BeleFX.burst(r.left+r.width/2,r.top,["✨","💡"],8,90); } render(); };
    b.append(sv,info); };
  api.rerender=()=>{ draft=null; render(); }; render(); }); }

/* ---------- ESTANTE ---------- */
const QUOTES_LIVRO=[
["O essencial é invisível aos olhos.","O Pequeno Príncipe · Saint-Exupéry"],["Tu te tornas eternamente responsável por aquilo que cativas.","O Pequeno Príncipe · Saint-Exupéry"],["Foi o tempo que dedicaste à tua rosa que a fez tão importante.","O Pequeno Príncipe · Saint-Exupéry"],
["Você me enfeitiçou de corpo e alma, e eu te amo, te amo, te amo.","Orgulho e Preconceito · Jane Austen (trecho)"],["Eu não sou um pássaro, e nenhuma rede me prende.","Jane Eyre · Charlotte Brontë"],
["O mundo era tão recente que muitas coisas careciam de nome.","Cem Anos de Solidão · García Márquez"],["Viver é muito perigoso.","Grande Sertão: Veredas · Guimarães Rosa"],["O correr da vida embrulha tudo: a vida é assim, esquenta e esfria, aperta e daí afrouxa.","Grande Sertão: Veredas · Guimarães Rosa"],
["Quando você quer alguma coisa, todo o universo conspira para que você consiga.","O Alquimista · Paulo Coelho"],["Não tive filhos, não transmiti a nenhuma criatura o legado da nossa miséria.","Memórias Póstumas de Brás Cubas · Machado de Assis"],
["Os olhos de Capitu eram de ressaca.","Dom Casmurro · Machado de Assis (ideia central)"],["Somos feitos da matéria dos sonhos.","A Tempestade · Shakespeare"],["Uma mulher precisa de dinheiro e de um teto todo seu para escrever ficção.","Um Teto Todo Seu · Virginia Woolf (ideia central)"],
["Se você não sabe para onde ir, qualquer caminho serve.","Alice no País das Maravilhas · Lewis Carroll (ideia central)"]];
const QUOTES_CITA=[
["Tudo vale a pena se a alma não é pequena.","Fernando Pessoa"],["Amor é fogo que arde sem se ver.","Camões"],["Que seja eterno enquanto dure.","Vinicius de Moraes"],["Liberdade é pouco. O que eu desejo ainda não tem nome.","Clarice Lispector (atribuída)"],
["Liberdade, essa palavra que o sonho humano alimenta.","Cecília Meireles"],["Os poemas são pássaros que chegam não se sabe de onde e pousam no livro que lês.","Mario Quintana"],["Todos esses que aí estão atravancando o meu caminho, eles passarão… eu passarinho!","Mario Quintana"],
["Feliz aquele que transfere o que sabe e aprende o que ensina.","Cora Coralina"],["No meio do caminho tinha uma pedra.","Carlos Drummond de Andrade"],["Amar a si mesmo é o começo de um romance para toda a vida.","Oscar Wilde (ideia central)"],
["Navegar é preciso; viver não é preciso.","Fernando Pessoa (de um verso antigo)"],["O amor é a única coisa que cresce quando a gente reparte.","dito popular, atribuído a Saint-Exupéry"]];
const ROMANCES=[
["Orgulho e Preconceito","Jane Austen","o clássico dos olhares atravessados e das provocações que viram amor"],["Carol (O Preço do Sal)","Patricia Highsmith","amor entre duas mulheres nos anos 50, lindo e tenso"],["Os Sete Maridos de Evelyn Hugo","Taylor Jenkins Reid","uma estrela de Hollywood e o grande amor da vida dela"],
["A Cor Púrpura","Alice Walker","dor, amizade e um amor que cura"],["Tomates Verdes Fritos","Fannie Flagg","amizade e carinho que viram família"],["Orlando","Virginia Woolf","uma vida atravessando séculos e gêneros, poético e leve"],
["Persuasão","Jane Austen","segundas chances e cartas de amor que ficam na memória"],["Jane Eyre","Charlotte Brontë","uma mulher que não abre mão de si por ninguém"],["Um Dia","David Nicholls","vinte anos de um mesmo dia, de amizade a algo maior"],
["Pessoas Normais","Sally Rooney","dois jovens que se desencontram e se acham"],["O Amor nos Tempos do Cólera","Gabriel García Márquez","esperar a vida inteira por quem se ama"],["Como Eu Era Antes de Você","Jojo Moyes","pra chorar, mas com muito afeto"],
["O Beijo da Mulher-Aranha","Manuel Puig","dois presos, uma cela e uma ligação improvável"],["Mulherzinhas","Louisa May Alcott","irmãs, sonhos e primeiros amores, aconchegante"]];
const MARKC=["#ff5fa2","#ffd84d","#7fb8ff","#8fe3a0","#c48bff","#ff8a3d"];
function openLiv(){ let book=null, typing=0;
  overlay("📚 estante de leitura",api=>{ const render=()=>{ const b=api.body; b.innerHTML="";
    const sh=el("div","shelf"); const bc=["#ff5fa2","#7fb8ff","#ffd84d","#8fe3a0","#c48bff","#ff8a3d","#f6d7e2","#5c6fa8","#e23b3b","#2fae6a","#ffb3d4","#9a7bff"]; for(let i=0;i<20;i++){ const x=el("i"); x.style.height=(50+((i*17)%34))+"px"; x.style.background=bc[i%bc.length]; x.style.animationDelay=(i*35)+"ms"; if(book&&book.shelf===i) x.classList.add("on"); sh.append(x); } b.append(sh);
    const bk=el("div","book"+(book?" open":"")); const inner=el("div","bk"); const pg=el("div","pg"); const q=el("div","bq"); const a=el("div","ba"); pg.append(q,a); if(book&&book.mark){ const r=el("i","rib"); r.style.background=book.mark.c; pg.append(r); } inner.append(pg); bk.append(inner); b.append(bk);
    if(book){ clearInterval(typing); let n=0; const full=book.t; q.innerHTML='<span></span><i class="cur"></i>'; const sp=q.firstChild; typing=setInterval(()=>{ n+=2; sp.textContent=full.slice(0,n); if(n>=full.length){ clearInterval(typing); q.querySelector(".cur")&&q.querySelector(".cur").remove(); a.textContent=book.a?"— "+book.a:""; } },28); }
    else { q.textContent="escolhe uma opção aí embaixo e um livro sai da estante pra você ✦"; q.style.color="#8a4a62"; }
    const f=myUse("liv")===0; const cost=el("p","hint",f?"a primeira é grátis ✦ depois cada frase ou sugestão custa 4 🪙":"cada frase ou sugestão custa 4 🪙"); b.append(cost);
    const go_=async(kind)=>{ const ok=await charge("liv",4,"estante"); if(!ok) return; let t,au; if(kind==="livro"){ const x=QUOTES_LIVRO[Math.floor(Math.random()*QUOTES_LIVRO.length)]; t=x[0]; au=x[1]; } else if(kind==="cita"){ const x=QUOTES_CITA[Math.floor(Math.random()*QUOTES_CITA.length)]; t=x[0]; au=x[1]; } else { const x=ROMANCES[Math.floor(Math.random()*ROMANCES.length)]; t="“"+x[0]+"” — "+x[1]+". "+x[2]+"."; au="sugestão de romance"; } book={t,a:au,kind,shelf:Math.floor(Math.random()*20),mark:null}; if(window.BeleFX){ window.BeleFX.burst(innerWidth/2,innerHeight*.45,["✨","📖"],8,100); } render(); };
    const row=el("div","chips"); row.append(chip("📖 frase de livro",()=>go_("livro")),chip("💬 citação",()=>go_("cita")),chip("💞 sugestão de romance",()=>go_("rom"))); b.append(row);
    if(book){ const mkb=el("div","chips"); mkb.style.marginTop="10px"; mkb.append(chip("🔖 guardar num marca-página",()=>mkEdit(book)),chip("🔗 mandar pro chat",()=>{ const txt=book.t+(book.a?" — "+book.a:""); sb.from("messages").insert({room:"papo",body:"📚 "+txt}).then(()=>toast("mandei no chat 💬"),()=>toast("não consegui mandar")); })); b.append(mkb); }
    const ms=bx("nossos marca-páginas"); const list=P().liv.marks||[]; if(!list.length) ms.append(el("p","hint","ainda não tem nenhum. guarda uma frase que você gostou e escreve um recadinho na fita 🔖")); else { const w=el("div","marks"); list.slice().reverse().forEach(m=>{ const r=el("div","mk"); const i=el("i"); i.style.background=m.c; r.append(i); const s=el("span"); s.textContent=m.q; const sm=el("small"); sm.textContent=(m.t?"“"+m.t+"” · ":"")+nameOf(m.by); s.append(sm); r.append(s); if(m.by===S.me){ const x=chip("✕",async()=>{ await pput(st=>{ st.liv.marks=(st.liv.marks||[]).filter(y=>y.id!==m.id); }); }); r.append(x); } w.append(r); }); ms.append(w); } b.append(ms);
    ms.style.marginTop="14px"; };
    const mkEdit=(bookx)=>{ const b=api.body; b.innerHTML=""; const d=bx("novo marca-página"); let c=MARKC[0]; const prev=el("div","mk"); const pi=el("i"); pi.style.background=c; prev.append(pi); const ps=el("span"); ps.textContent=bookx.t.slice(0,90); prev.append(ps); d.append(prev); const inp=el("input"); inp.maxLength=40; inp.placeholder="recadinho na fita (opcional, até 40)"; inp.style.marginTop="10px"; d.append(inp); const sw=el("div","psw"); sw.style.marginTop="10px"; MARKC.forEach(hx=>{ const x=el("button"); x.type="button"; x.style.background=hx; x.setAttribute("aria-pressed",String(hx===c)); x.onclick=()=>{ c=hx; pi.style.background=hx; [...sw.children].forEach(y=>y.setAttribute("aria-pressed",String(y===x))); }; sw.append(x); }); d.append(sw); const ok=el("button","btn primary block","guardar 🔖"); ok.style.marginTop="12px"; ok.onclick=async()=>{ const m={id:uidx(),by:S.me,c,t:inp.value.trim(),q:bookx.t.slice(0,140),at:Date.now()}; await pput(st=>{ st.liv.marks=(st.liv.marks||[]).concat([m]).slice(-30); }); bookx.mark=m; toast("marca-página guardado 🔖"); render(); }; d.append(ok,chip("cancelar",render)); b.append(d); };
    api.rerender=()=>{ if(!api.el.querySelector(".nwall")) render(); }; render(); },()=>clearInterval(typing)); }

const OPEN={neon:openNeon,liv:openLiv};
window.BelePrem.OPEN=OPEN;
window.addEventListener("bele-prem",e=>{ const k=e.detail; if(!has(k)) return; (OPEN[k]||(()=>toast("em breve ✦")))(); });
})();
