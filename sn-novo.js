/* ======== BELE · só nós (motel retrô neon) ======== */
(function(){
const {S,sb,$,el,toast,nameOf,LOADERS,go}=window.B;
const L=()=>window.BeleLoja||{};
const uid=()=>Math.random().toString(36).slice(2,9);
const gold=()=>{ try{ return !!(L().owns&&L().owns("suite")); }catch(e){ return false; } };
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const today=()=>{ const d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); };
async function rd(id){ const {data}=await sb.from("games").select("*").eq("id",id).maybeSingle(); S.games[id]=data?data.state:null; return S.games[id]; }
async function wr(id,st){ S.games[id]=st; const {error}=await sb.from("games").upsert({id,state:st,updated_at:new Date().toISOString()}); if(error) toast("não salvou 😕"); return !error; }
const hot=body=>sb.from("messages").insert({room:"hot",body});
const other=()=>S.partner;
function earn(k){ window.dispatchEvent(new CustomEvent("bele-earn",{detail:k})); }
/* bônus de uma vez (20 🪙) — 1x por dia por pessoa */
function bonus(label){
  try{ const key="bele_sn_bonus_"+S.me; if(localStorage.getItem(key)===today()) return false; localStorage.setItem(key,today()); }catch(e){}
  const l=L(); if(!l.gput||!l.wid) return false;
  const id=l.wid(S.me); const st=S.games[id]; if(!st) return false;
  st.earned=(st.earned||0)+20; l.gput(id,st); l.renderWallet&&l.renderWallet();
  const sp=el("div","coinpop","+20 🪙"); document.body.append(sp); setTimeout(()=>sp.remove(),1200);
  toast("+20 🪙 de bônus "+label); return true; }

/* ---------- CSS ---------- */
const css=document.createElement("style"); css.textContent=`
.snx{--n1:#ff1f3d;--n2:#ff6b7f;--g:#ff1f3d;background:radial-gradient(120% 80% at 50% 0%,#2a0309,#0c0102 70%);border:2px solid var(--n1);border-radius:16px;padding:14px;box-shadow:0 0 18px #ff1f3d66,inset 0 0 30px #ff1f3d22;margin-bottom:14px}
.snx.gold{--n1:#ffc94a;--n2:#fff0b0;border-color:#ffc94a;box-shadow:0 0 22px #ffc94a77,inset 0 0 30px #ffc94a22;background:radial-gradient(120% 80% at 50% 0%,#33240a,#0c0802 70%)}
.snx .sign{text-align:center;font:900 30px/1.1 Georgia,serif;letter-spacing:4px;color:#fff;text-shadow:0 0 6px var(--n1),0 0 16px var(--n1),0 0 34px var(--n1);animation:snflk 4s infinite}
.snx .sign small{display:block;font:600 11px/1.4 system-ui;letter-spacing:3px;color:var(--n2);text-shadow:0 0 8px var(--n2);margin-top:4px}
@keyframes snflk{0%,92%,100%{opacity:1}93%{opacity:.5}95%{opacity:1}97%{opacity:.6}}
.snx .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0 10px}
.snx .tl{border:2px solid var(--n1);border-radius:14px;padding:14px 8px;text-align:center;background:#0008;color:#fff;box-shadow:0 0 12px #2ee6ff44;font-weight:700;cursor:pointer;position:relative}
.snx .tl .ic{display:block;font-size:30px;filter:drop-shadow(0 0 8px var(--n1))}
.snx .tl small{display:block;font-weight:400;opacity:.8;margin-top:3px;font-size:11px}
.snx .tl.wide{grid-column:1/3;border-color:var(--n1);box-shadow:0 0 12px #ff2e9355}
.snx .tl .dot{position:absolute;top:6px;right:8px;background:var(--n1);color:#fff;border-radius:99px;padding:1px 7px;font-size:11px;box-shadow:0 0 10px var(--n1);animation:snpulse 1.2s infinite}
@keyframes snpulse{50%{transform:scale(1.25)}}
.snx .big{width:100%;border:0;border-radius:99px;padding:16px;font:900 18px system-ui;color:#fff;background:linear-gradient(180deg,#ff3b5c,#c4102f);box-shadow:0 0 20px #ff2e5caa,inset 0 -4px 0 #7a0a1d;cursor:pointer}
.snx .big small{display:block;font-weight:500;font-size:11px;opacity:.9}
.snx .big:active{transform:translateY(2px)}
.snv h3{margin:0 0 8px;color:#fff;text-shadow:0 0 10px var(--n1)}
.mer-ph{width:100%;max-height:60vh;object-fit:contain;border-radius:12px;border:2px solid var(--n1);background:#000;transition:filter .5s}
.mer-ph.bl{filter:blur(28px) brightness(.8)}
.mer-q{text-align:center;font:800 20px Georgia,serif;margin:10px 0;color:#fff;text-shadow:0 0 12px var(--n1)}
.mer-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:8px 0}
.mer-item{display:flex;gap:10px;align-items:center;padding:8px;border:1px solid #ff2e9355;border-radius:12px;margin-bottom:8px;background:#0006}
.mer-item img{width:56px;height:56px;object-fit:cover;border-radius:8px}
.fala{border-radius:4px;background:transparent;border:1px solid #ff1f3d55;padding:30px 20px;margin:18px 0 6px;text-align:center;cursor:default;color:#ffe4e8;font:italic 500 21px/1.45 Georgia,serif;text-shadow:0 0 8px #ff1f3d77}
.fala small{display:block;margin-top:18px;font:600 10px system-ui;letter-spacing:5px;text-transform:uppercase;color:#ff1f3d;text-shadow:none;font-style:normal}
.ftabs{display:flex;justify-content:center;gap:26px;margin:14px 0 4px;font:600 12px system-ui;letter-spacing:3px;text-transform:uppercase}
.ftabs span{color:#ffffff66;cursor:pointer;padding:4px 0;border-bottom:1px solid transparent}.ftabs span.on{color:#ff1f3d;border-bottom-color:#ff1f3d}
.rxs{display:flex;justify-content:center;gap:18px;margin:6px 0 4px}.rxs span{font-size:15px;cursor:pointer;opacity:.55;transition:all .2s}.rxs span.hit{opacity:1;transform:scale(1.5)}
.slot2{margin:18px 0 6px;position:relative;cursor:pointer}
.slot2 .fala{margin:0;min-height:150px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center}
.reel{height:150px;overflow:hidden;position:relative;border:1px solid #ff1f3d55;border-radius:4px;background:#050001}
.reel:before,.reel:after{content:"";position:absolute;left:0;right:0;height:34px;z-index:2;pointer-events:none}
.reel:before{top:0;background:linear-gradient(#050001,transparent)}.reel:after{bottom:0;background:linear-gradient(transparent,#050001)}
.reel .ri{height:150px;box-sizing:border-box;padding:0 22px;display:flex;align-items:center;justify-content:center;text-align:center;font:italic 500 20px/1.4 Georgia,serif;color:#ffe4e8;text-shadow:0 0 8px #ff1f3d77;filter:blur(.4px)}
.souSua{position:relative;width:200px;margin:18px auto 4px;padding:15px 0;text-align:center;border:1px solid #ff1f3d;border-radius:2px;overflow:hidden;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;--p:0}
.souSua b{position:relative;z-index:1;font:600 14px system-ui;letter-spacing:6px;text-transform:uppercase;color:#fff;margin-right:-6px}
.souSua .fill{position:absolute;left:0;top:0;bottom:0;width:calc(var(--p)*100%);background:linear-gradient(90deg,#7a0a1d,#ff1f3d);box-shadow:0 0 20px #ff1f3d}
.souSua.on{box-shadow:0 0 calc(10px + var(--p)*30px) #ff1f3d}
.slot2.tense .fala,.slot2.tense .reel{animation:sntense var(--pulse,1.4s) ease-in-out infinite}
@keyframes sntense{50%{box-shadow:0 0 28px #ff1f3daa,inset 0 0 30px #ff1f3d44;border-color:#ff1f3d}}
.spinhint{text-align:center;margin:10px 0 2px;font:600 10px system-ui;letter-spacing:5px;text-transform:uppercase;color:#ff1f3d99}
.sugb{width:max-content;max-width:80%;margin:14px 0 4px 6px;padding:9px 14px;background:#1d0509;color:#ffd5db;border-radius:16px 16px 16px 3px;font:14px system-ui;border:1px solid #ff1f3d33;animation:snpop .4s ease-out}
.fala.pop{animation:snpop .45s ease-out}
@keyframes snpop{0%{transform:scale(.9);opacity:0;filter:brightness(2.5)}60%{transform:scale(1.03);opacity:1}100%{transform:scale(1)}}
.fala:active{box-shadow:inset 0 0 60px #ff1f3d55}
.rbx{text-align:center}
.rbx .wheel{font-size:64px;display:inline-block}
.rbx .wheel.spin{animation:snspin .9s cubic-bezier(.2,.8,.2,1)}
@keyframes snspin{from{transform:rotate(0)}to{transform:rotate(1080deg)}}
.rbx .card{margin:14px 0;padding:18px;border:2px solid var(--n1);border-radius:16px;background:#150818;color:#fff;font:700 18px/1.4 Georgia,serif;box-shadow:0 0 18px #ff2e9355;min-height:90px}
.rbx .card small{display:block;color:var(--n2);font:600 11px system-ui;letter-spacing:2px;margin-bottom:6px;text-transform:uppercase}
.vt{display:flex;border-radius:10px;background:linear-gradient(135deg,var(--n1),#8a1060);position:relative;overflow:hidden;box-shadow:0 0 22px #ff2e9377;margin:8px 0;color:#fff}
.snx.gold .vt{background:linear-gradient(135deg,#ffc94a,#8a5a10)}
.vt .m{flex:1;padding:8px 12px;display:flex;align-items:center;gap:8px;min-width:0}.vt .m .tx{flex:1;min-width:0}.vt .m .btn{padding:4px 12px;font-size:12px;flex:none}.vt small{font:600 8px system-ui;letter-spacing:2px;opacity:.85}
.vt b{display:block;font:800 15px/1.15 Georgia;margin:2px 0 0;text-shadow:0 0 10px #0006}
.vt .s{width:64px;border-left:3px dashed #fff9;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#0003;font:900 20px Georgia}
.vt .s span{font:600 7px system-ui;letter-spacing:2px}
.vt:before,.vt:after{content:"";position:absolute;right:54px;width:14px;height:14px;border-radius:50%;background:#0c0108}.vt:before{top:-7px}.vt:after{bottom:-7px}
.vt.used{filter:grayscale(1) brightness(.55)}
.snx .btn{border-radius:99px;border:2px solid var(--n1);background:#12010f;color:#fff;box-shadow:0 0 10px #ff1f3d66;font-weight:700;padding:8px 18px}
.snx .btn.hot{background:linear-gradient(#ff3b5c,#c4102f);border-color:#ff6b7f}
.snx textarea{width:100%;box-sizing:border-box;border-radius:14px;border:2px solid var(--n1);background:#12010f;color:#fff;padding:12px;box-shadow:inset 0 0 14px #ff1f3d33,0 0 10px #ff1f3d44;font:15px system-ui}
.snx .tl{box-shadow:0 0 12px #ff1f3d55}.snx .tl.wide{border-color:var(--n1)}
.snx .mer-q{text-shadow:0 0 12px var(--n1)}
.deckst{position:relative;width:240px;height:340px;margin:22px auto 18px;perspective:1000px}
.deckst .dk{position:absolute;inset:0;border-radius:14px;background:#0b0102;border:1px solid #ff1f3d66}
.deckst .d2{transform:translate(8px,8px) rotate(2deg)}.deckst .d3{transform:translate(-8px,12px) rotate(-3deg)}
.flip{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .8s cubic-bezier(.3,.7,.2,1)}
.flip.on{transform:rotateY(180deg)}
.flip .face{position:absolute;inset:0;border-radius:14px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 18px 40px #000c,0 0 0 1px #ff1f3d88}
.flip .back{background:radial-gradient(circle at 50% 35%,#2a0309,#050001 75%);border:6px solid #050001;outline:1px solid #ff1f3d99;outline-offset:-12px}
.flip .back span{font:700 30px Georgia,serif;letter-spacing:12px;margin-right:-12px;color:#ff1f3d;text-shadow:0 0 14px #ff1f3d88}
.flip .back em{margin-top:14px;font-style:normal;color:#ff6b7f;font-size:18px;opacity:.8}
.flip .front{transform:rotateY(180deg);background:linear-gradient(170deg,#170307,#050001);padding:30px 24px;text-align:center;border:1px solid #ff1f3d;outline:1px solid #ff1f3d55;outline-offset:-10px}
.flip .front small{font:600 10px system-ui;letter-spacing:5px;text-transform:uppercase;color:#ff6b7f;margin-bottom:22px}
.flip .front i{font:italic 600 21px/1.45 Georgia,serif;color:#fff}
.snx .pull{display:block;margin:0 auto;background:transparent;border:1px solid #ff1f3d;color:#fff;padding:13px 34px;border-radius:2px;font:600 13px system-ui;letter-spacing:5px;text-transform:uppercase;cursor:pointer;box-shadow:0 0 18px #ff1f3d44}
.snx .pull:active{background:#ff1f3d33}
.rans{max-width:300px;margin:18px auto 0}.rans .pull{margin-top:10px}
.rcard{margin:12px 0;padding:18px 16px;border:1px solid #ff1f3d88;border-radius:4px;background:#070001;color:#fff;text-align:left}
.rcard small{display:block;color:var(--n2);font:600 10px system-ui;letter-spacing:4px;text-transform:uppercase;margin-bottom:8px}
.rcard i{display:block;font:italic 600 18px/1.4 Georgia}.rcard p{margin:12px 0 0;padding-top:10px;border-top:1px solid #ff1f3d55;font:15px/1.45 system-ui;color:#ffd5db}
.mebn{display:flex;align-items:center;gap:10px;background:linear-gradient(90deg,#3a0610,#12010f);border:2px solid #ff1f3d;border-radius:14px;padding:10px 12px;margin:0 0 12px;color:#fff;box-shadow:0 0 14px #ff2e9377;cursor:pointer;animation:snpulse2 1.8s infinite}
@keyframes snpulse2{50%{box-shadow:0 0 24px #ff2e93}}
.mebn b{text-shadow:0 0 8px #ff2e93}
.snv{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 14px);-webkit-text-size-adjust:100%;max-width:100%;overflow-x:hidden}
.snx{padding:clamp(10px,3.4vw,14px)}
.snx .grid{grid-template-columns:repeat(auto-fit,minmax(min(150px,44%),1fr));gap:clamp(8px,2.6vw,10px)}
.snx .tl{padding:clamp(10px,3vw,14px) 6px;font-size:clamp(12px,3.6vw,14px);min-width:0;overflow:hidden}
.snx .tl small{overflow-wrap:anywhere}
.snx .big{font-size:clamp(14px,4.2vw,17px)}
.snx .rcard,.snx .fala,.snx .mer-q{max-width:100%;overflow-wrap:anywhere}
.snx img{max-width:100%;height:auto}
`; document.head.append(css);

/* ---------- views ---------- */
const host=document.getElementById("v-hot")&&document.getElementById("v-hot").parentNode;
function mkView(id,back,html){ const s=document.createElement("section"); s.className="view snview"; s.id="v-"+id; s.innerHTML=`<button class="back" data-back>‹ ${back}</button>`+html; host.append(s); return s; }
if(host){
  mkView("merece","só nós duas",`<div class="snx snv" id="merBox"></div>`);
  mkView("falas","só nós duas",`<div class="snx snv" id="falBox"></div>`);
  mkView("vales","só nós duas",`<div class="snx snv" id="valBox"></div>`);
  mkView("rbele","só nós duas",`<div class="snx snv" id="rbBox"></div>`);
}
const NEWV=["merece","falas","rbele","vales"];
function setParents(){ // PARENT é o mesmo objeto usado pelo app
  try{ NEWV.forEach(v=>{ PARENT[v]="segredo"; }); }catch(e){} }
setParents();

/* ---------- hub ---------- */
function hubNovo(){
  const seg=$("#segBody"); if(!seg) return;
  const old=$("#snHub"); if(old) old.style.display="none";
  let box=$("#snNovo"); if(!box){ box=el("div"); box.id="snNovo"; seg.prepend(box); }
  const pend=pendentes().length;
  box.innerHTML="";
  const w=el("div","snx"+(gold()?" gold":""));
  w.innerHTML=`<div class="sign">SÓ NÓS<small>♥ só a gente ♥</small></div>`;
  const g=el("div","grid");
  const tl=(ic,t,s,fn,dot,cls)=>{ const d=el("div","tl"+(cls?" "+cls:"")); d.innerHTML=`<span class="ic">${ic}</span>${t}<small>${s}</small>${dot?`<span class="dot">${dot}</span>`:""}`; d.onclick=fn; g.append(d); };
  tl("📱","chat quente","só a gente",()=>go("hot"));
  tl("📸","está merecendo?","galeria privada",()=>go("merece"),pend?"novo!":"");
  tl("💌","só eu sei o que você gosta","frases bê · frases lê",()=>go("falas"));
  tl("🎟️","vales","100 🪙 cada",()=>go("vales"));
  tl("💌","cartinhas","nossas fotos",()=>window.BeleCartas&&window.BeleCartas.open());
  tl("◉","QUERO AGORA","sinta o ritmo.",()=>go("pulse"));
  w.append(g);
  const b=el("button","big"); b.innerHTML="🔴 gozei pra você<small>ela ganha 20 🪙 e você 10 · juntas em 1h = 50 cada 💦</small>";
  b.onclick=gozei;
  w.append(b);
  const r=el("div","tl wide"); r.style.marginTop="10px"; r.innerHTML=`<span class="ic">🎰</span>roleta dos cards bele<small>gira e cumpre</small>`; r.onclick=()=>go("rbele"); w.append(r);
  box.append(w);
}

/* ---------- gozei pra você (pontos + combo) ---------- */
const GID="sn_goz";
function addCoins(n,label){ const l=L(); const id=l.wid&&l.wid(S.me); const w=id&&S.games[id]; if(!w) return; w.earned=(w.earned||0)+n; l.gput(id,w); l.renderWallet&&l.renderWallet(); const sp=el("div","coinpop","+"+n+" 🪙"); document.body.append(sp); setTimeout(()=>sp.remove(),1200); if(label) toast("+"+n+" 🪙 "+label); }
function comboAnim(){ const o=el("div"); o.style.cssText="position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(circle,#ff2e93cc,#000d);color:#fff;font:900 34px Georgia,serif;text-shadow:0 0 20px #ff2e93;text-align:center;animation:snpulse2 .6s 3"; o.innerHTML="💦🔥💦<br>gozaram juntas!<br><span style='font-size:22px'>+50 🪙 cada</span>"; document.body.append(o); for(let i=0;i<5;i++) setTimeout(()=>burst(["💦","🔥","❤️","✨","🤤"][i]),i*350); try{ navigator.vibrate&&navigator.vibrate([100,60,100,60,300]); }catch(e){} setTimeout(()=>o.remove(),3200); }
async function claimGoz(){ if(!S.me) return; const cur=S.games[GID]; if(!cur||!(cur.credit||{})[S.me]||!cur.credit[S.me].length) return; const c2=(await rd(GID))||{}; const mine=((c2.credit||{})[S.me])||[]; if(!mine.length) return; c2.credit[S.me]=[]; await wr(GID,c2);
  mine.forEach(c=>{ addCoins(c.n,c.l); if(c.combo) comboAnim(); }); }
async function gozei(){
  const cur=(await rd(GID))||{ev:[],credit:{}}; cur.credit=cur.credit||{}; const now=Date.now();
  const p=other(); const pe=(cur.ev||[]).slice().reverse().find(e=>e.by===p&&!e.used&&now-e.at<3600e3);
  const ev={id:uid(),by:S.me,at:now,used:false}; cur.ev=(cur.ev||[]).concat([ev]).slice(-40);
  addCoins(10,"💦"); (cur.credit[p]=cur.credit[p]||[]).push({n:20,l:nameOf(S.me)+" gozou pra você 💦"});
  if(pe){ pe.used=true; ev.used=true; addCoins(20); (cur.credit[p]=cur.credit[p]||[]).push({n:20,combo:true,l:"juntas! 🔥"}); comboAnim(); }
  await wr(GID,cur);
  if(window.BeleToque) window.BeleToque.click(); }

/* ---------- está merecendo? ---------- */
const MID="sn_merece";
const st=()=>S.games[MID]||{items:[]};
function pendentes(){ return (st().items||[]).filter(i=>i.by!==S.me&&!i.ans); }
function novasResp(){ return (st().items||[]).filter(i=>i.by===S.me&&i.ans&&!(i.seen||{})[S.me]); }
async function pathsSigned(items){ try{ await window.signed(items.map(i=>i.path)); }catch(e){} }
async function renderMer(){
  const box=$("#merBox"); if(!box) return; await rd(MID); const s=st();
  const items=(s.items||[]).slice().reverse(); await pathsSigned(items);
  box.className="snx snv"+(gold()?" gold":""); box.innerHTML=`<div class="sign" style="font-size:22px">está merecendo? 📸<small>galeria privada · só vocês duas</small></div>`;
  const send=btn("📸 mandar foto: tô merecendo?","big"); send.style.margin="12px 0";
  send.onclick=()=>{ const f=el("input"); f.type="file"; f.accept="image/*"; f.onchange=async()=>{ const file=f.files[0]; if(!file) return;
    toast("subindo… 🔐"); try{ const path=await window.uploadPhoto(file,"merece"); const cur=(await rd(MID))||{items:[]}; cur.items=(cur.items||[]).concat([{id:uid(),by:S.me,path,at:Date.now(),ans:null,seen:{}}]).slice(-60);
      await wr(MID,cur); hot("§"+JSON.stringify({t:"buzz",k:"merece"})); earn("merece"); try{ window.BeleGiro&&window.BeleGiro.up(); }catch(_){} toast("mandei 💌 ela vai ver na tela inicial"); renderMer(); }catch(e){ toast("não subiu 😕"); } }; f.click(); };
  if(window.BeleGiro) window.BeleGiro.mount(box);
  box.append(send);
  const pend=pendentes();
  if(pend.length){ const it=pend[pend.length-1]; box.append(cardResp(it)); }
  const hist=items.filter(i=>!pend.includes(i));
  if(hist.length){ const h=el("div"); h.innerHTML=`<div class="mer-q" style="font-size:14px">galeria</div>`; hist.forEach(i=>{ const d=el("div","mer-item"); const im=el("img"); im.src=S.urls[i.path]||""; im.onclick=()=>{ if(im.src) window.open(im.src,"_blank"); };
      const t=el("div"); t.style.flex="1"; t.style.color="#fff"; const mine=i.by===S.me;
      t.innerHTML=`<b>${mine?"você":nameOf(i.by)}</b> mandou<br>${i.ans?`reagiu ${i.ans.v}`:"⏳ esperando reação"}`;
      d.append(im,t); h.append(d); }); box.append(h); }
  if(!items.length) box.append(el("p","muted","ainda não tem nada aqui. manda a primeira 😏"));
  // marca respostas vistas + bônus
  const nr=novasResp(); if(nr.length){ const cur=await rd(MID); (cur.items||[]).forEach(i=>{ if(i.by===S.me&&i.ans){ i.seen=i.seen||{}; i.seen[S.me]=true; } }); await wr(MID,cur); bonus("pela resposta 🔥"); }
}
function cardResp(it){
  const w=el("div"); const im=el("img","mer-ph bl"); im.src=S.urls[it.path]||"";
  const q=el("div","mer-q",`${nameOf(it.by)} mandou: tá merecendo? 😏`);
  const ops=el("div","mer-row"); ops.style.display="none";
  const reveal=el("div","souSua"); reveal.innerHTML='<span class="fill"></span><b>segura pra revelar</b>'; reveal.style.width="240px";
  let h0=0,hr=0,hv=0,hold=false;
  const hend=()=>{ hold=false; cancelAnimationFrame(hr); clearInterval(hv); reveal.classList.remove("on"); reveal.style.setProperty("--p","0"); im.style.filter=""; };
  const hstart=e=>{ if(hold) return; hold=true; h0=performance.now(); reveal.classList.add("on"); hv=setInterval(()=>{ try{ navigator.vibrate&&navigator.vibrate(25); }catch(_){} },420);
    const st=()=>{ if(!hold) return; const p=Math.min(1,(performance.now()-h0)/4000); reveal.style.setProperty("--p",p); im.classList.remove("bl"); im.style.filter="blur("+(28*(1-p)).toFixed(1)+"px) brightness("+(0.8+0.2*p).toFixed(2)+")"; if(p>=1){ hold=false; clearInterval(hv); im.style.filter=""; try{ window.BeleGiro&&window.BeleGiro.nudge(); }catch(_){} reveal.remove(); ops.style.display=""; try{ navigator.vibrate&&navigator.vibrate([60,40,120]); }catch(_){} } else hr=requestAnimationFrame(st); }; hr=requestAnimationFrame(st); };
  reveal.addEventListener("pointerdown",hstart); ["pointerup","pointerleave","pointercancel"].forEach(ev=>reveal.addEventListener(ev,()=>{ if(hold){ hend(); im.classList.add("bl"); } })); reveal.addEventListener("contextmenu",e=>e.preventDefault());
  const resp=async v=>{ const cur=await rd(MID); const t=(cur.items||[]).find(i=>i.id===it.id); if(!t||t.ans) return; t.ans={v,by:S.me,at:Date.now()}; await wr(MID,cur);
    hot(`reagiu à foto: ${v}`); hot("§"+JSON.stringify({t:"buzz",k:"merece"})); earn("merece"); bonus("🔥"); burst(v); renderMer(); homeBn(); };
  ["⭐️","🔥","🤤","💦","🪨"].forEach(v=>{ const bt=btn(v,"hot",()=>resp(v)); bt.style.fontSize="26px"; ops.append(bt); });
  w.append(q,im,reveal,ops);
  return w; }
window.addEventListener("bele-grant",e=>{ try{ addCoins(e.detail,"tô merecendo 🔥"); }catch(_){} });
function burst(e){ for(let i=0;i<14;i++){ const s=el("div",null,e); s.style.cssText=`position:fixed;left:${10+Math.random()*80}%;top:70%;font-size:${20+Math.random()*24}px;z-index:99;pointer-events:none;transition:all 1.2s ease-out;opacity:1`; document.body.append(s); requestAnimationFrame(()=>{ s.style.top=(10+Math.random()*30)+"%"; s.style.opacity="0"; }); setTimeout(()=>s.remove(),1300); } }

/* ---------- só eu sei o que você gosta ---------- */
const FID="sn_falas";
let fTab="be";
async function renderFal(){
  const box=$("#falBox"); if(!box) return; const cur=(await rd(FID))||{be:[],le:[]};
  box.className="snx snv"+(gold()?" gold":""); box.innerHTML=`<div class="sign" style="font-size:19px;letter-spacing:2px">só eu sei o que você gosta</div>`;
  const tabs=el("div","ftabs"); [["be","frases bê"],["le","frases lê"]].forEach(([k,l])=>{ const b=el("span",fTab===k?"on":"",l); b.onclick=()=>{ fTab=k; renderFal(); }; tabs.append(b); }); box.append(tabs);
  const list=cur[fTab]||[];
  const seenK="bele_falas_seen_"+fTab; let seen=[]; try{ seen=JSON.parse(localStorage.getItem(seenK)||"[]"); }catch(e){}
  const card=el("div","fala"); const sm=el("small",null,fTab==="be"?"bê":"lê");
  const rx=el("div","rxs"); rx.style.visibility="hidden"; const sg=el("div","sugb"); sg.style.display="none";
  let curF=null;
  const SUG=["toca pra mim?","vc vai gemer meu nome?","goza pra mim agr?","me manda um áudio gemendo?","tá molhada agora?","tá pensando em mim?","me conta o que você quer que eu faça?","manda uma foto pra eu ver como você tá?","tira a roupa pra mim?"];
  const show=f=>{ curF=f; card.textContent=f?f.t:"toca em “nova” pra ver uma frase"; card.append(sm); card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop"); rx.style.visibility=f?"visible":"hidden"; };
  ["⭐️","🔥","🤤","💦","🪨"].forEach(e=>{ const b=el("span",null,e); b.onclick=async()=>{ if(!curF) return; const c2=(await rd(FID))||{be:[],le:[]}; c2.react=(c2.react||[]).concat([{fid:curF.id,by:S.me,e,at:Date.now()}]).slice(-300); await wr(FID,c2); hot("reagiu "+e+" à frase: \""+curF.t+"\""); hot("§"+JSON.stringify({t:"buzz",k:"cutuca"})); b.classList.add("hit"); setTimeout(()=>b.classList.remove("hit"),500); }; rx.append(b); });
  const sugShow=()=>{};
  clearTimeout(window.__sugT); if(Math.random()<0.5){ window.__sugT=setTimeout(()=>{ if(S.view!=="falas") return; sg.textContent=SUG[Math.floor(Math.random()*SUG.length)]; sg.style.display=""; setTimeout(()=>{ sg.style.display="none"; },25000); },20000+Math.random()*50000); }
  show(null);
  const slot=el("div","slot2"); const reel=el("div","reel"); const strip=el("div","strip"); reel.append(strip); reel.style.display="none";
  const hold_=el("div","souSua"); hold_.innerHTML='<span class="fill"></span><b>sou sua</b>'; const hint=el("div","spinhint","segura 4 segundos");
  slot.append(card,reel); box.append(slot); box.append(rx); box.append(hold_); box.append(hint);
  let busy=false; const H=150;
  const roll=()=>{ if(busy) return; if(!list.length){ toast("ainda sem frases aqui"); return; } busy=true; rx.style.visibility="hidden"; hold_.style.visibility="hidden"; hint.style.visibility="hidden";
    let pool=list.filter(f=>!seen.includes(f.id)); if(!pool.length){ seen=[]; pool=list.slice(); } const f=pool[Math.floor(Math.random()*pool.length)]; seen.push(f.id); try{ localStorage.setItem(seenK,JSON.stringify(seen)); }catch(e){}
    const N=13; strip.innerHTML=""; for(let i=0;i<N;i++){ const t=i===N-1?f.t:list[Math.floor(Math.random()*list.length)].t; const d=el("div","ri"); d.textContent=t; strip.append(d); }
    card.style.display="none"; reel.style.display=""; strip.style.transition="none"; strip.style.transform="translateY(0)"; void strip.offsetHeight;
    strip.style.transition="transform 2.6s cubic-bezier(.15,.75,.2,1)"; strip.style.transform="translateY(-"+((N-1)*H)+"px)";
    try{ navigator.vibrate&&navigator.vibrate([15,30,15,30,15,30,40]); }catch(e){}
    setTimeout(()=>{ reel.style.display="none"; card.style.display=""; show(f); hold_.style.visibility=""; hint.style.visibility=""; earn("falas"); busy=false; },2700); };
  let t0=0, raf=0, vib=0, holding=false;
  const stopHold=()=>{ holding=false; cancelAnimationFrame(raf); clearInterval(vib); hold_.classList.remove("on"); hold_.style.setProperty("--p","0"); slot.classList.remove("tense"); slot.style.setProperty("--pulse","1.6s"); };
  const startHold=e=>{ if(busy||holding) return; if(!list.length){ toast("ainda sem frases aqui"); return; } e.preventDefault&&e.preventDefault(); holding=true; t0=performance.now(); hold_.classList.add("on"); slot.classList.add("tense");
    vib=setInterval(()=>{ try{ navigator.vibrate&&navigator.vibrate(25); }catch(_){} },420);
    const step=()=>{ if(!holding) return; const p=Math.min(1,(performance.now()-t0)/4000); hold_.style.setProperty("--p",p); slot.style.setProperty("--pulse",(1.4-p*1.1).toFixed(2)+"s"); if(p>=1){ stopHold(); roll(); } else raf=requestAnimationFrame(step); }; raf=requestAnimationFrame(step); };
  hold_.addEventListener("pointerdown",startHold); ["pointerup","pointerleave","pointercancel"].forEach(ev=>hold_.addEventListener(ev,stopHold)); hold_.addEventListener("contextmenu",e=>e.preventDefault());
  box.append(sg);

  const adm=el("div"); adm.style.display="none"; adm.style.marginTop="18px";
  const ta=el("textarea"); ta.rows=5; ta.placeholder="cola as frases aqui, uma por linha"; adm.append(ta);
  const addb=(btn("＋ adicionar em "+(fTab==="be"?"frases bê":"frases lê"),"",async()=>{ const ls=ta.value.split("\n").map(x=>x.trim()).filter(Boolean); if(!ls.length) return; const c2=(await rd(FID))||{be:[],le:[]}; c2[fTab]=(c2[fTab]||[]).concat(ls.map(t=>({id:uid(),t,by:S.me}))).slice(-300); await wr(FID,c2); toast(ls.length+" no cartão 💌"); renderFal(); }));
  addb.style.marginTop="8px"; adm.append(addb); box.append(adm);
  const sgn=box.querySelector(".sign"); let lp=null; const hold=()=>{ lp=setTimeout(()=>{ adm.style.display=""; toast("modo adicionar"); },800); }, rel=()=>clearTimeout(lp);
  if(sgn){ sgn.addEventListener("touchstart",hold,{passive:true}); sgn.addEventListener("touchend",rel); sgn.addEventListener("mousedown",hold); sgn.addEventListener("mouseup",rel); }

}

/* ---------- roleta bele ---------- */
const RID="sn_rbele"; let rbTab="girar"; let rbRot=0, rbCard=null;
async function renderRb(){
  const box=$("#rbBox"); if(!box) return; box.className="snx snv"+(gold()?" gold":"");
  box.innerHTML=`<div class="sign" style="font-size:22px">roleta dos cards<small>gira · lê · responde</small></div>`;
  const tabs=el("div","mer-row"); [["girar","girar"],["resp","respostas"]].forEach(([k,l])=>tabs.append(btn(l,rbTab===k?"hot":"",()=>{ rbTab=k; renderRb(); }))); box.append(tabs);
  if(rbTab==="resp"){ const cur=(await rd(RID))||{items:[]}; const l=(cur.items||[]).slice().reverse();
    if(!l.length) box.append(el("p","muted","nenhuma resposta ainda"));
    l.forEach(x=>{ const d=el("div","rcard"); d.innerHTML=`<small>${x.k||"card"} · ${nameOf(x.by)||""}</small><i></i><p></p>`; d.querySelector("i").textContent=x.card; d.querySelector("p").textContent=x.text; box.append(d); }); return; }
  const st_=el("div","deckst"); st_.innerHTML=`<div class="dk d3"></div><div class="dk d2"></div><div class="flip" id="rbF"><div class="face back"><span>BELE</span><em>♥</em></div><div class="face front" id="rbFront"></div></div>`; box.append(st_);
  const sp=btn("puxar um card","pull"); box.append(sp);
  const cd=el("div","rans"); cd.id="rbC"; cd.style.display="none"; box.append(cd);
  const F=$("#rbF");
  const showCard=(c,flip)=>{ $("#rbFront").innerHTML=`<small></small><i></i>`; $("#rbFront").querySelector("small").textContent=c.k; $("#rbFront").querySelector("i").textContent=c.t; F.classList.add("on");
    cd.style.display=""; cd.innerHTML="";
    const ta=el("textarea"); ta.rows=3; ta.placeholder="responde aqui…"; cd.append(ta);
    const send=btn("enviar resposta","pull"); send.onclick=async()=>{ const t=ta.value.trim(); if(!t){ toast("escreve a resposta"); return; } const c2=(await rd(RID))||{items:[]}; c2.items=(c2.items||[]).concat([{id:uid(),k:c.k,card:c.t,text:t,by:S.me,at:Date.now()}]).slice(-120); await wr(RID,c2); hot("🎰 respondeu o card: \""+c.t+"\" → "+t); earn("roleta"); toast("enviado"); ta.value=""; };
    cd.append(send); };
  if(rbCard) showCard(rbCard);
  let deck=[]; try{ deck=window.BeleSN2?await window.BeleSN2.build():[]; }catch(e){}
  sp.onclick=()=>{ if(!deck.length){ toast("o deck ainda não carregou"); return; } F.classList.remove("on"); cd.style.display="none"; try{ navigator.vibrate&&navigator.vibrate([20,40,40]); }catch(e){}
    const c=deck[Math.floor(Math.random()*deck.length)]; rbCard=c; setTimeout(()=>{ showCard(c); earn("roleta"); },450); };
}

/* ---------- aviso na tela inicial ---------- */
function homeBn(){
  const casa=$("#v-casa"); if(!casa) return; let b=$("#meBn");
  const pend=pendentes(), nr=novasResp();
  if(!pend.length&&!nr.length){ if(b) b.remove(); return; }
  if(!b){ b=el("div","mebn"); b.id="meBn"; const jb=$("#jamBanner"); (jb&&jb.parentNode?jb.parentNode:casa).insertBefore(b,jb?jb.nextSibling:null); }
  b.onclick=()=>go("merece");
  b.innerHTML=pend.length?`<span style="font-size:26px">📸</span><div><b>${nameOf(pend[pend.length-1].by)} mandou uma foto</b><br><small>tá merecendo? toca pra ver 😏 (+20 🪙 de bônus)</small></div>`
    :`<span style="font-size:26px">🔥</span><div><b>${nameOf(other())||"ela"} respondeu!</b><br><small>toca pra ver (+20 🪙 de bônus)</small></div>`;
}

/* ---------- ligações ---------- */
NEWV.forEach(v=>{ LOADERS[v]=()=>{}; });
const VID="sn_vales";
const VALES=["Te comer de máscara","Silêncio enquanto eu maceto","Ser amarrada no sexo","Ficar de joelhos até mandar levantar","Escolher roupa e ações (obedecer)","Tapa na cara e na bunda, contando e xingando","Usar coleira de cadelinha","Cena: nega e depois é convencida","Acordar pra transar","Venda nos olhos","Gemer alto"];
async function renderVal(){
  const box=$("#valBox"); if(!box) return; const cur=(await rd(VID))||{items:[]}; box.className="snx snv"+(gold()?" gold":"");
  box.innerHTML=`<div class="sign" style="font-size:22px">vales<small>100 moedinhas cada · usa quando quiser</small></div>`;
  const tk=(t,n,small,btnEl,used)=>{ const d=el("div","vt"+(used?" used":"")); const m=el("div","m"); const tx=el("div","tx"); tx.innerHTML=`<small>${small}</small><b>${t}</b>`; m.append(tx); if(btnEl) m.append(btnEl); const s=el("div","s"); s.innerHTML=`${n}<span>MOEDINHAS</span>`; d.append(m,s); return d; };
  box.append(el("div","mer-q","disponíveis"));
  VALES.forEach(t=>{ const b=btn("comprar","hot",async()=>{ const l=L(); if(!l.spend||!(await l.spend(100,"vale: "+t))) return; const c2=(await rd(VID))||{items:[]}; c2.items=(c2.items||[]).concat([{id:uid(),t,by:S.me,at:Date.now(),used:false}]); await wr(VID,c2); toast("vale guardado 🎟️"); renderVal(); }); box.append(tk(t,100,"VALE",b)); });
  const mine=(cur.items||[]).filter(v=>!v.used);
  box.append(el("div","mer-q","guardados"));
  if(!mine.length) box.append(el("p","muted","nenhum ainda"));
  mine.forEach(v=>{ const b=btn("usar","hot",async()=>{ const c2=(await rd(VID))||{items:[]}; const x=(c2.items||[]).find(y=>y.id===v.id); if(!x||x.used) return; x.used=true; x.usedAt=Date.now(); x.usedBy=S.me; await wr(VID,c2); hot("🎟️ usou o vale: "+v.t); toast("avisei no chat quente 🔥"); burst("🎟️"); renderVal(); }); box.append(tk(v.t,100,"GUARDADO · comprado por "+(nameOf(v.by)||""),b)); });
  const us=(cur.items||[]).filter(v=>v.used).slice(-5).reverse(); if(us.length){ box.append(el("div","mer-q","já usados")); us.forEach(v=>box.append(tk(v.t,100,"USADO",null,true))); }
}
const rn={merece:renderMer,falas:renderFal,rbele:renderRb,vales:renderVal};
["merece","falas","rbele","vales"].forEach(v=>{ const o=LOADERS[v]; LOADERS[v]=()=>{ o&&o(); rn[v](); }; });
if(window.BeleGames){ const r=window.BeleGames.render, o=window.BeleGames.onRemote;
  window.BeleGames.render=v=>{ r&&r(v); if(rn[v]) rn[v](); if(v==="segredo") hubNovo(); };
  window.BeleGames.onRemote=id=>{ o&&o(id); if(id===MID){ homeBn(); if(S.view==="merece") renderMer(); if(S.view==="segredo") hubNovo(); } if(id===FID&&S.view==="falas") renderFal(); if(id===GID) claimGoz(); if(id===VID&&S.view==="vales") renderVal(); if(id===RID&&S.view==="rbele"&&rbTab==="resp") renderRb(); }; }
const _LS=LOADERS.segredo; LOADERS.segredo=()=>{ _LS&&_LS(); hubNovo(); };
// primeira carga e checagem periódica (traz o aviso mesmo sem realtime)
const boot=setInterval(()=>{ if(S.me&&S.partner&&!$("#app").classList.contains("hidden")){ clearInterval(boot); setParents(); rd(MID).then(()=>{ homeBn(); }); rd(GID).then(claimGoz); setInterval(()=>rd(GID).then(claimGoz),20000); setInterval(()=>rd(MID).then(()=>{ homeBn(); if(S.view==="segredo") hubNovo(); }),20000); } },600);
window.BeleSNNovo={hub:hubNovo,home:homeBn};
})();
