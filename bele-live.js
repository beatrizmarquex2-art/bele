/* ======== BELE · bele-live.js — jogos e casinha em tempo real, sem precisar atualizar ========
   1) toda gravação na tabela "games" também é transmitida por broadcast (não depende de config do banco);
   2) vigia leve (4s, só com a tela aberta) busca o que mudou em "games" — garante mesmo se o realtime do banco estiver fora;
   3) BeleLive.fx({k:"buy",what}) : quando uma de vocês compra algo, a outra vê a animação se estiver na aba Lar. */
(function(){
"use strict";
const B=window.B; if(!B||!B.sb||window.BeleLive) return; const {S,sb,toast,nameOf}=B;
const SKIP=/^(pintura|pinturath|paletas):/, BIG=40000;
let ch=null, gen=0, ready=false, since=Date.now(), polling=false, last=0;
const apply=(id,state)=>{ if(!id||SKIP.test(id)) return; if(JSON.stringify(S.games[id])===JSON.stringify(state)) return; S.games[id]=state; try{ window.BeleGames&&window.BeleGames.onRemote(id); }catch(e){ console.warn("[BeleLive]",e); } };

/* ---- 1) broadcast de cada gravação ---- */
const send=(ev,payload)=>{ try{ if(ch&&ready) ch.send({type:"broadcast",event:ev,payload}); }catch(e){} };
const of=sb.from.bind(sb);
sb.from=function(t){ const q=of(t); if(t!=="games") return q; const up=q.upsert;
  q.upsert=function(row,...r){ try{ if(row&&!Array.isArray(row)&&row.id&&!SKIP.test(row.id)){ const s=JSON.stringify(row.state); if(s&&s.length<BIG) send("g",{id:row.id,state:row.state,by:S.me}); else send("g",{id:row.id,ping:1,by:S.me}); } }catch(e){} return up.call(q,row,...r); };
  return q; };
function open(){ const my=++gen; ready=false; try{ if(ch) sb.removeChannel(ch); }catch(e){}
  ch=sb.channel("bele-live-games",{config:{broadcast:{self:false}}});
  ch.on("broadcast",{event:"g"},({payload:p})=>{ if(!p||p.by===S.me) return; if(p.ping){ setTimeout(()=>pull(p.id),1500); } else apply(p.id,p.state); });
  ch.on("broadcast",{event:"fx"},({payload:p})=>{ if(p&&p.by!==S.me) onFx(p); });
  ch.subscribe(st=>{ if(my!==gen) return; if(st==="SUBSCRIBED"){ ready=true; } else if(st==="CHANNEL_ERROR"||st==="TIMED_OUT"||st==="CLOSED"){ ready=false; setTimeout(()=>{ if(my===gen) open(); },3000); } }); }
async function pull(id){ try{ const {data}=await of("games").select("id,state").eq("id",id).maybeSingle(); if(data) apply(data.id,data.state); }catch(e){} }

/* ---- 2) vigia leve ---- */
async function poll(){ if(polling||document.hidden||navigator.onLine===false||!S.me) return; polling=true;
  try{ const from=new Date(since-30000).toISOString();
    const {data,error}=await of("games").select("id,state,updated_at").gt("updated_at",from).not("id","like","pintura%").not("id","like","paletas:%").order("updated_at",{ascending:true}).limit(40);
    if(!error&&data){ data.forEach(r=>{ const t=Date.parse(r.updated_at); if(t>since) since=t; apply(r.id,r.state); }); } }
  catch(e){} polling=false; }
setInterval(poll,4000);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden){ if(!ready) open(); poll(); } });
window.addEventListener("online",()=>{ open(); poll(); });

/* ---- 3) animação de compra pra outra ---- */
function onFx(p){
  if(p.k!=="buy") return;
  const who=nameOf(p.by).split(" ")[0]||"ela"; const what=String(p.what||"algo").slice(0,60);
  const home=S.view==="casa";
  toast(`🛍️ ${who} comprou: ${what}`);
  if(!home) return;
  const BS=window.BeleScene, BV=window.BeleVida;
  const w=what.toLowerCase();
  if(/festa|discoteca/.test(w)||/banho/.test(w)) return;   /* festa e banho já tocam pelo estado compartilhado da casinha */
  try{ if(BS){ const ic=["♥","✦","★","$"], cs=["#ff7fb5","#ffe066","#8fe3b0","#8fb3ff"]; for(let k=0;k<4;k++) setTimeout(()=>BS.burst(60+Math.random()*80,56+Math.random()*10,ic[k%4],6,cs[k%4]),k*220); BS.say&&BS.say(100,40,"compras!","#ffe066"); } }catch(e){}
  try{ BV&&BV.react&&BV.react("happy"); }catch(e){}
}
const fx=o=>send("fx",Object.assign({by:S.me,at:Date.now()},o));

window.BeleLive={fx,poll,open,status:()=>({ready,since:new Date(since).toISOString()})};
const w=setInterval(()=>{ if(S.me&&S.members&&S.members.length){ clearInterval(w); since=Date.now(); open(); } },400);
})();
