/* ======== BELE · bele-rt.js (v9 · fase 1) ========
   camada única de tempo real, carregada em TODAS as páginas (index, habla, fliperama):
   - canal de mensagens com reconexão (backoff) + catch-up por created_at (nada se perde, nada duplica)
   - presença + "digitando" num canal só, que sobrevive à troca de página
   - recibos: enviado / entregue / lido (colunas delivered_at / read_at; se ainda não existirem, degrada pra só "enviado")
   - banner no topo (4s) + contador + botão flutuante + mini-chat por cima da página atual
   - preferências: som, vibração e modo privacidade (sem prévia)
   Nada aqui usa polling de banco: só realtime, e um catch-up único quando a conexão volta. */
(function(){
"use strict";
if(window.BeleRT) return;
const URL_="https://nmtqcsfwpfdtodrffsau.supabase.co";
const KEY_="sb_publishable_HNT6ItiCrmmjmxoVpKanJA_QP7yMsYn";
const MAIN=!!(window.B&&window.B.S);
const ROOMS=["papo","hot"];
const CONTROL=new Set(["react","vote","seen"]);

/* ---------- utilidades ---------- */
const dec=b=>{ if(typeof b!=="string"||b[0]!=="§") return null; try{ return JSON.parse(b.slice(1)); }catch(e){ return null; } };
const hhmm=t=>{ try{ return new Date(t).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}); }catch(e){ return ""; } };
const $id=id=>document.getElementById(id);
function mk(tag,cls,txt){ const n=document.createElement(tag); if(cls) n.className=cls; if(txt!=null) n.textContent=txt; return n; }
const store={ get(k,d){ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} } };
const prefs=Object.assign({sound:true,vib:true,privacy:false},store.get("bele_rt_prefs",{}));
const savePrefs=()=>store.set("bele_rt_prefs",prefs);

/* ---------- estado ---------- */
const R={ sb:null, me:null, partner:null, names:{}, connected:false, partnerOnline:false, receipts:null,
  seen:new Set(), lastTs:new Date().toISOString(), unread:0, mini:{papo:[]}, miniLoaded:false, typingT:0, lastTypingSent:0 };
const nameOf=id=>R.names[id]||(MAIN&&window.B.nameOf?window.B.nameOf(id):"")||(id===R.me?"você":"ela");
const emit=(n,d)=>{ try{ window.dispatchEvent(new CustomEvent(n,{detail:d})); }catch(e){} };

/* ---------- cliente supabase ---------- */
function loadLib(){ return new Promise(res=>{ if(window.supabase) return res(true); const s=document.createElement("script"); s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"; s.onload=()=>res(!!window.supabase); s.onerror=()=>res(false); document.head.append(s); }); }
async function getClient(){ if(MAIN&&window.B.sb) return window.B.sb; if(!(await loadLib())) return null;
  return window.supabase.createClient(URL_,KEY_,{auth:{persistSession:true,autoRefreshToken:true}}); }

/* ---------- canal de mensagens (com reconexão) ---------- */
let msgCh=null, msgGen=0, msgRetry=0, msgTimer=0;
function backoff(fn,retry){ return setTimeout(fn,Math.min(30000,800*Math.pow(2,retry))+Math.random()*500); }
function setConn(v){ if(R.connected===v) return; R.connected=v; emit("bele-conn",v); paintMini(); }
function connectMsgs(){
  clearTimeout(msgTimer); const gen=++msgGen;
  if(msgCh){ try{ R.sb.removeChannel(msgCh); }catch(e){} msgCh=null; }
  const ch=R.sb.channel("bele-rt-msg-"+gen);
  const tbl=(t,ev,fn)=>ch.on("postgres_changes",{event:ev,schema:"public",table:t},fn);
  tbl("messages","INSERT",p=>onInsert(p.new));
  tbl("messages","UPDATE",p=>onUpdate(p.new));
  tbl("messages","DELETE",p=>{ if(p.old&&p.old.id) R.mini.papo=R.mini.papo.filter(m=>m.id!==p.old.id); emit("bele-msg-del",p.old); paintMini(); });
  if(!MAIN){ /* no app principal esses avisos já existem; nas outras páginas viram banner */
    tbl("letters","INSERT",p=>{ if(p.new&&p.new.user_id!==R.me) notify({kind:"letter",title:nameOf(p.new.user_id),text:"chegou uma cartinha pra você 💌",room:null}); });
    tbl("notes","INSERT",p=>{ if(p.new&&p.new.user_id!==R.me) notify({kind:"note",title:nameOf(p.new.user_id),text:"recadinho novo 📌",room:null}); });
    tbl("diary","INSERT",p=>{ if(p.new&&p.new.user_id!==R.me) notify({kind:"diary",title:nameOf(p.new.user_id),text:"postou no diário 📸",room:null}); });
    tbl("day_checks","INSERT",p=>{ if(p.new&&p.new.user_id!==R.me) notify({kind:"check",title:nameOf(p.new.user_id),text:"deu check hoje ♥",room:null}); });
  }
  ch.subscribe(st=>{ if(gen!==msgGen) return;
    if(st==="SUBSCRIBED"){ msgRetry=0; setConn(true); catchUp(); }
    else if(st==="CHANNEL_ERROR"||st==="TIMED_OUT"||st==="CLOSED"){ setConn(false); msgTimer=backoff(connectMsgs,msgRetry++); } });
  msgCh=ch; }

/* busca só o que perdemos enquanto estava desconectado */
let catching=false;
async function catchUp(){ if(catching||!R.sb) return; catching=true;
  try{ const since=new Date(new Date(R.lastTs).getTime()-5000).toISOString();
    const {data,error}=await R.sb.from("messages").select("*").in("room",ROOMS).gte("created_at",since).order("created_at",{ascending:true}).limit(200);
    if(!error&&data) data.forEach(onInsert);
  }catch(e){} catching=false; }

function onInsert(row){ if(!row||!row.id||R.seen.has(row.id)) return; R.seen.add(row.id);
  if(row.created_at>R.lastTs) R.lastTs=row.created_at;
  glueIn(row);
  if(ROOMS.includes(row.room)) pushMini(row);
  emit("bele-msg",row);
  if(row.user_id===R.me) return;
  ackDelivered(row);
  const o=dec(row.body); if(o&&CONTROL.has(o.t)) return;
  if(chatVisible(row.room)){ scheduleRead(); return; }
  notify(describe(row,o)); }
function onUpdate(row){ if(!row||!row.id) return; emit("bele-msg-upd",row);
  if(MAIN){ const l=window.B.S.msgs[row.room]; const m=l&&l.find(x=>x.id===row.id); if(m){ m.delivered_at=row.delivered_at; m.read_at=row.read_at; paintTicks(row.room); } }
  const mm=R.mini.papo.find(x=>x.id===row.id); if(mm){ mm.delivered_at=row.delivered_at; mm.read_at=row.read_at; paintMini(); } }

/* no app principal: garante que a mensagem entre na lista mesmo que o handler antigo tenha perdido */
function glueIn(row){ if(!MAIN) return; const B=window.B; const l=B.S.msgs[row.room]; if(!l) return; if(row.room==="hot"&&!B.loaded.hot) return;
  if(!l.find(x=>x.id===row.id)){ (window.BeleChan?BeleChan.put(l,row,R.me):l.push(row)); if(window.renderChat) window.renderChat(row.room); } }

/* ---------- recibos ---------- */
async function detectReceipts(){ if(R.receipts!==null) return R.receipts;
  try{ const {error}=await R.sb.from("messages").select("delivered_at,read_at").limit(1); R.receipts=!error; }catch(e){ R.receipts=false; } return R.receipts; }
async function ackDelivered(row){ if(!(await detectReceipts())||row.delivered_at) return;
  try{ await R.sb.from("messages").update({delivered_at:new Date().toISOString()}).eq("id",row.id).is("delivered_at",null); }catch(e){} }
let readT=0;
function scheduleRead(){ clearTimeout(readT); readT=setTimeout(markRead,500); }
async function markRead(){ if(document.hidden||!(await detectReceipts())) return;
  const rooms=ROOMS.filter(chatVisible); if(!rooms.length) return;
  try{ await R.sb.from("messages").update({read_at:new Date().toISOString()}).in("room",rooms).neq("user_id",R.me).is("read_at",null); }catch(e){} }
function chatVisible(room){ if(document.hidden) return false;
  if(R.miniOpen&&room==="papo") return true;
  if(!MAIN) return false; const v=window.B.S.view; return (room==="papo"&&v==="chat")||(room==="hot"&&v==="hot"); }
/* tiques ✓ enviado · ✓✓ entregue · ✓✓ rosa lido */
function tickOf(m){ if(String(m.id).startsWith("tmp")) return ["…","tmp"]; if(m.read_at) return ["✓✓","read"]; if(m.delivered_at) return ["✓✓","dlv"]; return ["✓","snt"]; }
function paintTicks(room){ if(!MAIN) return; const l=window.B.S.msgs[room]||[]; const map=new Map(l.map(m=>[String(m.id),m]));
  document.querySelectorAll("#chat-"+room+" .bubble.me[data-mid]").forEach(b=>{ const m=map.get(b.dataset.mid); if(!m) return; const [t,c]=tickOf(m);
    let s=b.querySelector(".rt-tick"); if(!s){ s=mk("span","rt-tick"); b.append(s); } if(s.textContent!==t) s.textContent=t; s.className="rt-tick "+c; s.title=c==="read"?"lida":c==="dlv"?"entregue":"enviada"; }); }

/* ---------- presença + digitando (um canal só) ---------- */
let liveCh=null, liveGen=0, liveRetry=0, liveTimer=0;
function connectLive(){ clearTimeout(liveTimer); const gen=++liveGen;
  if(liveCh){ try{ R.sb.removeChannel(liveCh); }catch(e){} liveCh=null; }
  const ch=R.sb.channel("bele-live",{config:{presence:{key:R.me},broadcast:{self:false}}});
  ch.on("presence",{event:"sync"},()=>{ const st=ch.presenceState(); const on=!!(R.partner&&st[R.partner]&&st[R.partner].length); setPartnerOnline(on); });
  ch.on("broadcast",{event:"t"},({payload})=>onTyping(payload));
  ch.subscribe(async st=>{ if(gen!==liveGen) return;
    if(st==="SUBSCRIBED"){ liveRetry=0; if(!document.hidden) try{ await ch.track({at:Date.now(),page:location.pathname.split("/").pop()||"index"}); }catch(e){} }
    else if(st==="CHANNEL_ERROR"||st==="TIMED_OUT"||st==="CLOSED"){ setPartnerOnline(false); liveTimer=backoff(connectLive,liveRetry++); } });
  liveCh=ch; }
function setPartnerOnline(on){ R.partnerOnline=on; if(MAIN){ window.B.S.online=on; try{ window.B.renderHeader&&window.B.renderHeader(); }catch(e){} window.BeleGames&&window.BeleGames.onPresence&&window.BeleGames.onPresence(); } emit("bele-presence",on); paintMini(); }
function onTyping(p){ if(!p||p.u===R.me) return; emit("bele-typing",p);
  if(typeof window.__beleShowTyping==="function") window.__beleShowTyping(p);
  if(p.room==="papo"){ R.partnerTyping=true; clearTimeout(R.typingT); R.typingT=setTimeout(()=>{ R.partnerTyping=false; paintMini(); },3500); paintMini(); } }
function sendTyping(room){ const n=Date.now(); if(n-R.lastTypingSent<2500||!liveCh) return; R.lastTypingSent=n; try{ liveCh.send({type:"broadcast",event:"t",payload:{u:R.me,room}}); }catch(e){} }
function setTracking(on){ if(!liveCh) return; try{ if(on) liveCh.track({at:Date.now(),page:location.pathname.split("/").pop()||"index"}); else liveCh.untrack(); }catch(e){} }

/* ---------- revive: volta do segundo plano / rede ---------- */
function revive(){ if(!R.sb||!R.me) return;
  if(!msgCh||msgCh.state!=="joined") connectMsgs(); else catchUp();
  if(!liveCh||liveCh.state!=="joined") connectLive(); else setTracking(true);
  /* canais antigos do app (jogos compartilhados etc.) que tenham ficado mortos */
  try{ R.sb.getChannels().forEach(c=>{ if(c.state==="errored"||c.state==="closed") { try{ c.subscribe(); }catch(e){} } }); }catch(e){}
  scheduleRead(); }
document.addEventListener("visibilitychange",()=>{ if(document.hidden){ setTracking(false); } else revive(); });
window.addEventListener("online",revive);
window.addEventListener("pageshow",e=>{ if(e.persisted) revive(); });
window.addEventListener("pagehide",()=>setTracking(false));
setInterval(()=>{ if(!document.hidden&&R.sb&&R.me&&((msgCh&&msgCh.state!=="joined")||(liveCh&&liveCh.state!=="joined"))) revive(); },20000);

/* ---------- notificações ---------- */
function describe(row,o){ const hot=row.room==="hot"; const who=nameOf(row.user_id); let text;
  if(!o) text=row.body; else switch(o.t){
    case "txt": text=o.x; break; case "img": text="📷 mandou uma foto"; break; case "vid": text="🎬 mandou um vídeo"; break; case "aud": text="🎙️ mandou um áudio"; break;
    case "stkp": case "stkf": case "stk": text="🎟 mandou uma figurinha"; break; case "gift": text="🎁 te mandou um presente"; break;
    case "inv": text="💌 convite: "+(o.l||"vem jogar"); break; case "buzz": text="📳 te cutucou"; break;
    case "act": return {kind:"act",title:who,text:o.x||"fez algo novo",room:row.room,emoji:o.e};
    case "poll": text="📊 enquete: "+(o.q||""); break; case "mood": text=(o.e||"🫧")+" tá se sentindo diferente"; break;
    default: text="mandou algo pra você"; }
  const kind=o&&o.t==="inv"?"invite":o&&o.t==="gift"?"gift":"msg";
  return {kind,title:who,text:String(text||"").slice(0,90),room:row.room,hot}; }

let banner=null, bannerT=0, soundCtx=null;
function ding(){ if(!prefs.sound) return; try{ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; soundCtx=soundCtx||new A(); if(soundCtx.state==="suspended") soundCtx.resume();
  const t=soundCtx.currentTime, o=soundCtx.createOscillator(), g=soundCtx.createGain(); o.type="sine"; o.frequency.setValueAtTime(880,t); o.frequency.exponentialRampToValueAtTime(1320,t+.12);
  g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.08,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.3); o.connect(g).connect(soundCtx.destination); o.start(t); o.stop(t+.32); }catch(e){} }
function notify(n){ R.unread++; paintFab(); ding(); if(prefs.vib){ try{ navigator.vibrate&&navigator.vibrate([40,30,40]); }catch(e){} }
  ensureUI(); const priv=prefs.privacy||n.hot; const title=n.hot?"só nós":n.title; const text=priv?(n.kind==="msg"||n.kind==="act"?"nova mensagem":"novidade pra você"):n.text;
  banner.querySelector(".rt-bt").textContent=(n.emoji?n.emoji+" ":"")+title; banner.querySelector(".rt-bp").textContent=text;
  banner.dataset.room=n.room||""; banner.classList.add("on"); clearTimeout(bannerT); bannerT=setTimeout(()=>banner.classList.remove("on"),4000); }

/* ---------- UI ---------- */
let uiReady=false, fab=null, mini=null;
function ensureUI(){ if(uiReady) return; uiReady=true;
  const st=mk("style"); st.textContent=`
  .rt-banner{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 8px);transform:translate(-50%,-140%);width:min(440px,calc(100vw - 20px));z-index:99990;background:rgba(34,18,27,.96);color:#ffe6f1;border:1px solid #7a2e55;border-radius:16px;padding:10px 14px;box-shadow:0 8px 28px rgba(0,0,0,.5);transition:transform .28s cubic-bezier(.2,.9,.3,1);cursor:pointer;font:14px/1.3 system-ui,-apple-system,sans-serif;pointer-events:none;-webkit-tap-highlight-color:transparent}
  .rt-banner.on{transform:translate(-50%,0);pointer-events:auto}
  .rt-banner .rt-bt{font-weight:700;color:#ff9ecb;font-size:13px}.rt-banner .rt-bp{opacity:.92;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .rt-fab{position:fixed;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 82px);z-index:99980;width:48px;height:48px;border-radius:50%;border:1px solid #7a2e55;background:#2e1824;color:#ffe6f1;font-size:21px;box-shadow:0 6px 18px rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;touch-action:manipulation}
  .rt-fab.show{display:flex}.rt-fab i{position:absolute;top:-4px;right:-4px;min-width:19px;height:19px;border-radius:10px;background:#ff5fa2;color:#fff;font:700 11px/19px system-ui;text-align:center;padding:0 5px;font-style:normal}.rt-fab i:empty,.rt-fab i.z{display:none}
  .rt-mini{position:fixed;left:0;right:0;bottom:0;z-index:99995;display:none;flex-direction:column;max-width:520px;margin:0 auto;height:min(72vh,560px);background:#1b0d14;color:#ffe6f1;border:1px solid #7a2e55;border-bottom:0;border-radius:20px 20px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.6);font:15px/1.35 system-ui,-apple-system,sans-serif;overscroll-behavior:contain}
  .rt-mini.on{display:flex}
  .rt-mh{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #4a2438}.rt-mh b{flex:1;font-size:15px}.rt-mh small{display:block;font-weight:400;color:#b98aa3;font-size:11px;min-height:13px}
  .rt-mh button{background:none;border:0;color:#ffc6df;font-size:19px;padding:6px 8px;touch-action:manipulation}
  .rt-dot{width:9px;height:9px;border-radius:50%;background:#6b5560;flex:none}.rt-dot.on{background:#5be28a}
  .rt-prefs{display:none;gap:6px;padding:8px 14px;border-bottom:1px solid #4a2438;flex-wrap:wrap}.rt-prefs.on{display:flex}
  .rt-prefs button{font-size:12px!important;border:1px solid #4a2438!important;border-radius:14px;padding:5px 10px!important;color:#b98aa3!important}.rt-prefs button[aria-pressed=true]{color:#ffe6f1!important;background:#5a1430!important;border-color:#ff5fa2!important}
  .rt-ml{flex:1;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:6px;-webkit-overflow-scrolling:touch}
  .rt-m{max-width:80%;padding:8px 11px;border-radius:15px;background:#2e1824;align-self:flex-start;word-break:break-word;white-space:pre-wrap}.rt-m.me{align-self:flex-end;background:#7a2e55}
  .rt-m small{display:block;font-size:10px;opacity:.65;margin-top:2px;text-align:right}.rt-m.media{font-style:italic;opacity:.85}
  .rt-st{font-size:11px;color:#b98aa3;padding:0 14px 4px;min-height:15px}
  .rt-mc{display:flex;gap:8px;padding:8px 10px calc(env(safe-area-inset-bottom,0px) + 10px);border-top:1px solid #4a2438}
  .rt-mc textarea{flex:1;resize:none;height:42px;max-height:100px;border-radius:20px;border:1px solid #4a2438;background:#22121b;color:#ffe6f1;padding:10px 14px;font:16px/1.2 system-ui;outline:0}
  .rt-mc button{border:0;border-radius:20px;background:#ff5fa2;color:#fff;padding:0 16px;font-weight:700;font-size:15px;touch-action:manipulation}
  .rt-tick{font-size:10px;margin-left:5px;opacity:.7}.rt-tick.read{color:#ffc6df;opacity:1}.rt-tick.dlv{opacity:.85}
  @media (prefers-reduced-motion:reduce){.rt-banner{transition:none}}`;
  document.head.append(st);
  banner=mk("div","rt-banner"); banner.setAttribute("role","status"); banner.setAttribute("aria-live","polite"); banner.append(mk("div","rt-bt"),mk("div","rt-bp"));
  banner.onclick=()=>{ banner.classList.remove("on"); openMini(); };
  fab=mk("button","rt-fab","💬"); fab.type="button"; fab.setAttribute("aria-label","abrir conversa"); fab.append(mk("i")); fab.onclick=openMini;
  mini=mk("div","rt-mini"); mini.setAttribute("role","dialog"); mini.setAttribute("aria-label","conversa");
  mini.innerHTML=`<div class="rt-mh"><span class="rt-dot"></span><b><span class="rt-nm">conversa</span><small class="rt-sub"></small></b><button type="button" class="rt-gear" aria-label="ajustes">⚙︎</button><button type="button" class="rt-full" aria-label="abrir chat completo">⤢</button><button type="button" class="rt-x" aria-label="fechar">✕</button></div>
  <div class="rt-prefs"><button type="button" data-p="sound">som</button><button type="button" data-p="vib">vibração</button><button type="button" data-p="privacy">esconder prévia</button></div>
  <div class="rt-ml" aria-live="polite"></div><div class="rt-st"></div>
  <form class="rt-mc"><textarea rows="1" placeholder="escreve aqui…" aria-label="mensagem" enterkeyhint="send"></textarea><button type="submit">enviar</button></form>`;
  document.body.append(banner,fab,mini);
  mini.querySelector(".rt-x").onclick=closeMini;
  mini.querySelector(".rt-gear").onclick=()=>mini.querySelector(".rt-prefs").classList.toggle("on");
  mini.querySelector(".rt-full").onclick=()=>{ closeMini(); if(MAIN) window.B.go("chat"); else location.href="index.html#chat"; };
  mini.querySelectorAll(".rt-prefs button").forEach(b=>{ b.setAttribute("aria-pressed",String(!!prefs[b.dataset.p])); b.onclick=()=>{ prefs[b.dataset.p]=!prefs[b.dataset.p]; b.setAttribute("aria-pressed",String(!!prefs[b.dataset.p])); savePrefs(); }; });
  const ta=mini.querySelector("textarea");
  ta.addEventListener("input",()=>{ ta.style.height="42px"; ta.style.height=Math.min(100,ta.scrollHeight)+"px"; sendTyping("papo"); });
  ta.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); mini.querySelector("form").requestSubmit(); } });
  mini.querySelector("form").onsubmit=e=>{ e.preventDefault(); const t=ta.value.trim(); if(!t) return; ta.value=""; ta.style.height="42px"; sendMini(t); };
  if(window.visualViewport){ const fit=()=>{ if(!R.miniOpen) return; const vv=window.visualViewport; const kb=Math.max(0,window.innerHeight-vv.height-vv.offsetTop); mini.style.bottom=kb+"px"; mini.style.height=Math.min(Math.round(vv.height*.9),560)+"px"; }; visualViewport.addEventListener("resize",fit); visualViewport.addEventListener("scroll",fit); }
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&R.miniOpen) closeMini(); });
  setInterval(paintFab,1500); paintFab(); }

function paintFab(){ if(!uiReady||!fab) return; const inChat=MAIN&&(window.B.S.view==="chat"||window.B.S.view==="hot"); const vk=MAIN?window.B.S.view:""; if(vk!==R.vk){ R.vk=vk; if(inChat){ R.unread=0; scheduleRead(); } } const show=!R.miniOpen&&!inChat&&!!R.me;
  fab.classList.toggle("show",show); const i=fab.querySelector("i"); i.textContent=R.unread>9?"9+":(R.unread||""); i.classList.toggle("z",!R.unread); }

function pushMini(row){ if(row.room!=="papo") return; const o=dec(row.body); if(o&&CONTROL.has(o.t)) return;
  const l=R.mini.papo; if(l.find(m=>m.id===row.id)) return; l.push(row); l.sort((a,b)=>a.created_at<b.created_at?-1:1); if(l.length>80) l.splice(0,l.length-80); paintMini(); }
function plain(row){ const o=dec(row.body); if(!o) return [row.body,false]; switch(o.t){
  case "txt": return [o.x,false]; case "img": return ["📷 foto",true]; case "vid": return ["🎬 vídeo",true]; case "aud": return ["🎙️ áudio",true];
  case "stkp": case "stkf": case "stk": return ["🎟 figurinha",true]; case "gift": return ["🎁 presente",true]; case "inv": return ["💌 convite: "+(o.l||""),true];
  case "buzz": return ["📳 cutucada",true]; case "act": return ["✦ "+(o.x||""),true]; default: return ["(abra o chat completo pra ver)",true]; } }
function paintMini(){ if(!uiReady||!R.miniOpen) return; const ml=mini.querySelector(".rt-ml"); const stick=ml.scrollHeight-ml.scrollTop-ml.clientHeight<80;
  mini.querySelector(".rt-nm").textContent=nameOf(R.partner); mini.querySelector(".rt-dot").classList.toggle("on",R.partnerOnline);
  mini.querySelector(".rt-sub").textContent=R.connected?(R.partnerOnline?"online agora":"offline"):"reconectando…";
  mini.querySelector(".rt-st").textContent=R.partnerTyping?nameOf(R.partner)+" tá digitando…":"";
  const frag=document.createDocumentFragment();
  R.mini.papo.forEach(m=>{ const [t,media]=plain(m); const me=m.user_id===R.me; const d=mk("div","rt-m"+(me?" me":"")+(media?" media":""),t); const s=mk("small",null,hhmm(m.created_at)); if(me&&R.receipts){ const [tk,c]=tickOf(m); const k=mk("span","rt-tick "+c,tk); s.append(k); } d.append(s); frag.append(d); });
  ml.replaceChildren(frag); if(stick) ml.scrollTop=ml.scrollHeight; }

async function openMini(){ ensureUI(); R.miniOpen=true; R.unread=0; paintFab(); mini.classList.add("on"); banner.classList.remove("on");
  if(!R.miniLoaded){ R.miniLoaded=true; try{ const {data}=await R.sb.from("messages").select("*").eq("room","papo").order("created_at",{ascending:false}).limit(40);
      (data||[]).reverse().forEach(r=>{ R.seen.add(r.id); pushMini(r); }); }catch(e){ R.miniLoaded=false; } }
  paintMini(); const ml=mini.querySelector(".rt-ml"); ml.scrollTop=ml.scrollHeight; detectReceipts().then(paintMini); scheduleRead(); }
function closeMini(){ R.miniOpen=false; if(mini){ mini.classList.remove("on"); mini.style.bottom=""; mini.style.height=""; } paintFab(); }

async function sendMini(text){ const tmp={id:"tmp"+Date.now()+Math.random(),user_id:R.me,room:"papo",body:text,created_at:new Date().toISOString()};
  R.mini.papo.push(tmp); paintMini();
  const {data,error}=await R.sb.from("messages").insert({room:"papo",body:text}).select().single();
  R.mini.papo=R.mini.papo.filter(m=>m.id!==tmp.id);
  if(error){ const ta=mini.querySelector("textarea"); if(!ta.value) ta.value=text; mini.querySelector(".rt-st").textContent="não foi 😕 tenta de novo"; paintMini(); return; }
  R.seen.add(data.id); if(data.created_at>R.lastTs) R.lastTs=data.created_at; pushMini(data); glueIn(data); }

/* ---------- boot ---------- */
async function init(){
  R.sb=await getClient(); if(!R.sb) return;
  const go=async session=>{ if(!session||R.me===session.user.id) return; R.me=session.user.id;
    try{ const {data}=await R.sb.from("profiles").select("*"); (data||[]).forEach(p=>{ R.names[p.id]=p.name; if(p.id!==R.me&&!R.partner) R.partner=p.id; }); }catch(e){}
    if(MAIN&&window.B.S.partner) R.partner=window.B.S.partner;
    if(!R.partner) return;
    ensureUI(); connectMsgs(); connectLive(); detectReceipts(); paintFab(); };
  const {data}=await R.sb.auth.getSession(); await go(data.session);
  R.sb.auth.onAuthStateChange((ev,s)=>{ if(ev==="SIGNED_IN") go(s); if(ev==="SIGNED_OUT"){ R.me=null; closeMini(); } }); }

/* o app principal só chama quando já tem usuária/parceira carregadas */
function start(){ if(MAIN){ const w=setInterval(()=>{ const S=window.B.S; if(S.me&&S.partner&&!document.getElementById("app").classList.contains("hidden")){ clearInterval(w); init(); } },300); } else init(); }

/* ganchos do app principal */
if(MAIN){
  const rc=window.renderChat; if(typeof rc==="function") window.renderChat=function(room){ const r=rc.apply(this,arguments); try{ paintTicks(room); }catch(e){} return r; };
  const _go=window.B.go; window.B.go=function(v){ const r=_go.apply(this,arguments); setTimeout(()=>{ paintFab(); scheduleRead(); if(v==="chat"||v==="hot") R.unread=0; },60); return r; };
}

window.BeleRT={ start, typing:sendTyping, open:openMini, close:closeMini, state:R, prefs, markRead:scheduleRead, paintTicks };
start();
})();
