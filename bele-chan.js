/* ======== BELE · bele-chan.js — canais de grupo resilientes + inserção ordenada ========
   BeleChan.group(sb,nome,[{table,fn}],{onResync}) : canal com status, reconexão (backoff 1s→30s) e vigia local.
     se o servidor recusar o grupo (tabela fora da publication / inexistente) em 2 tentativas seguidas, cada tabela
     vira um canal próprio: a tabela ruim fica tentando devagar (até 5 min) e as boas funcionam normalmente.
   BeleChan.put(lista,linha,meuId) : insere por created_at, sem duplicar, e troca o balão "tmp" do eco da própria mensagem.
   BeleChan.status() / debug() : estado dos canais (console). Sem polling de banco. */
(function(){
"use strict";
if(window.BeleChan) return;
const LOG=(...a)=>console.log("[BeleChan]",...a), WARN=(...a)=>console.warn("[BeleChan]",...a);
const isTmp=m=>String(m.id).startsWith("tmp");
const cmp=(a,b)=>{ const ta=Date.parse(a.created_at), tb=Date.parse(b.created_at); if(ta!==tb) return ta-tb; return String(a.id)<String(b.id)?-1:1; };
function put(list,row,me){
  if(!Array.isArray(list)||!row||row.id==null) return false;
  if(list.some(x=>x.id===row.id)) return false;
  if(me&&row.user_id===me){ for(let i=list.length-1;i>=0;i--){ const t=list[i]; if(isTmp(t)&&t.user_id===me&&t.body===row.body){ list.splice(i,1); break; } } }
  let i=list.length; while(i>0){ const p=list[i-1]; if(isTmp(p)||cmp(p,row)>0) i--; else break; }
  list.splice(i,0,row); return true; }

const all=[];
function managed(sb,name,bindings,opts){
  opts=opts||{};
  const m={name,bindings,opts,state:"idle",ch:null,tries:0,timer:0,gen:0,stopped:false,since:0,wasDown:false};
  const teardown=()=>{ const old=m.ch; m.ch=null; if(old){ try{ sb.removeChannel(old); }catch(e){} } };
  const schedule=()=>{ if(m.stopped||m.timer) return;
    const d=Math.min(opts.maxDelay||30000,1000*Math.pow(2,Math.min(m.tries,8)))+Math.floor(Math.random()*400); m.tries++;
    m.timer=setTimeout(()=>{ m.timer=0; if(navigator.onLine===false){ m.state="down"; return; } m.open(); },d); };
  m.open=function(){
    if(m.stopped) return; clearTimeout(m.timer); m.timer=0; teardown();
    const ch=sb.channel(`${name}:${++m.gen}`); m.ch=ch; m.state="joining"; m.since=Date.now();
    bindings.forEach(b=>ch.on("postgres_changes",{event:b.event||"*",schema:"public",table:b.table},p=>{ if(m.ch===ch) b.fn(p); }));
    ch.subscribe((st,err)=>{
      if(m.ch!==ch||m.stopped) return;
      LOG(name,st,err?(err.message||String(err)):"");
      if(st==="SUBSCRIBED"){ clearTimeout(m.timer); m.timer=0; const re=m.wasDown; m.state="joined"; m.tries=0; m.wasDown=false; if(re&&opts.onResync){ try{ opts.onResync(); }catch(e){} } }
      else if(st==="CHANNEL_ERROR"||st==="TIMED_OUT"||st==="CLOSED"){
        m.state="down"; m.wasDown=true;
        if(opts.split&&st==="CHANNEL_ERROR"&&m.tries>=1&&bindings.length>1){ split(sb,m); return; }
        schedule(); } }); };
  m.stop=()=>{ m.stopped=true; clearTimeout(m.timer); m.timer=0; teardown(); m.state="stopped"; };
  m.reopenNow=()=>{ if(!m.stopped){ m.tries=0; m.open(); } };
  all.push(m); return m; }

function split(sb,g){
  g.stop(); const i=all.indexOf(g); if(i>=0) all.splice(i,1);
  WARN(`o servidor recusou o grupo "${g.name}" → isolando cada tabela:`,g.bindings.map(b=>b.table).join(", "));
  g.bindings.forEach(b=>{ const t=managed(sb,`${g.name}-${b.table}`,[b],{maxDelay:300000,onResync:g.opts.onResync});
    const open=t.open; t.open=function(){ if(t.tries===1&&t.state==="down") WARN(`tabela "${b.table}" sem realtime (confira publication/RLS)`); return open(); };
    t.open(); }); }

function group(sb,name,bindings,opts){
  const m=managed(sb,name,bindings,Object.assign({split:true,maxDelay:30000},opts)); m.open();
  return { stop(){ all.filter(x=>x.name===name||x.name.startsWith(name+"-")).forEach(x=>x.stop()); } }; }

function reconnect(){ all.forEach(m=>{ if(!m.stopped&&(m.state!=="joined"||(m.ch&&m.ch.state!=="joined"))) m.reopenNow(); }); }
setInterval(()=>{ if(navigator.onLine===false) return;
  all.forEach(m=>{ if(m.stopped) return;
    if(m.state==="joined"&&m.ch&&m.ch.state&&m.ch.state!=="joined"){ WARN(m.name,"estado local",m.ch.state,"→ reabrindo"); m.wasDown=true; m.tries=0; m.open(); }
    else if(m.state==="joining"&&Date.now()-m.since>25000){ WARN(m.name,"preso entrando → reabrindo"); m.open(); }
    else if(m.state==="down"&&!m.timer){ m.tries=Math.min(m.tries,4); m.open(); } }); },15000);
window.addEventListener("online",reconnect);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) reconnect(); });
window.addEventListener("pageshow",e=>{ if(e.persisted) reconnect(); });
const status=()=>all.map(m=>({canal:m.name,estado:m.state,socket:m.ch&&m.ch.state,tentativas:m.tries,tabelas:m.bindings.map(b=>b.table).join(",")}));
window.BeleChan={group,put,reconnect,status,debug(){ console.table(status()); return status(); }};
})();
