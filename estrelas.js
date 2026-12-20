/* ======== BELE · estrelinhas (recompensa animada), voltar arrastando, sheets vivos ======== */
(function(){
const B=window.B; if(!B) return; const {S,$,$$,el,toast}=B;
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const vib=p=>{ try{ navigator.vibrate&&navigator.vibrate(p); }catch(e){} };

/* ---------- CSS ---------- */
const css=`
.fxl{position:fixed;inset:0;pointer-events:none;z-index:80;overflow:hidden}
.fxs{position:fixed;left:0;top:0;font-size:15px;line-height:1;color:#ffe9a6;will-change:transform,opacity;filter:drop-shadow(0 0 5px rgba(255,216,77,.75))}
.fxp{position:fixed;left:0;top:0;font-size:12px;line-height:1;color:#ffe9a6;will-change:transform,opacity;filter:drop-shadow(0 0 3px rgba(255,216,77,.6))}
.fxr{position:fixed;width:8px;height:8px;border:1px solid #ffd84d;will-change:transform,opacity}
.cpill{display:flex;align-items:center;gap:4px;height:44px;padding:0 8px;font-family:inherit;background:var(--panel);border:3px solid var(--pink);color:#ffe066;font-size:15px;box-shadow:3px 3px 0 var(--deep);margin-right:2px}
.cpill:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--deep)}
;header.top{gap:6px}header.top>div:first-child{min-width:0;flex:1 1 auto}header.top .status{max-width:100%}header.top .status span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}header.top .hbtns{flex:none;gap:6px}
.cpill b{font-weight:400;min-width:1ch}
.cpill.pulse{animation:cpulse .6s cubic-bezier(.2,1.6,.4,1)}
@keyframes cpulse{0%{transform:scale(1)}35%{transform:scale(1.28) rotate(-3deg);background:#4a3a14;border-color:#ffd84d}100%{transform:scale(1)}}
.shback{display:inline-flex;align-items:center;gap:6px;background:none;border:0;color:var(--dim);font-size:15px;padding:2px 0 10px;margin:-6px 0 0}
.shgrip{width:54px;height:5px;background:var(--line);margin:-12px auto 14px;touch-action:none}
.sheet{transition:background .28s ease}
.sheet.on{animation:shfade .28s ease both}
.sheet.on .panel{animation:shup .46s cubic-bezier(.2,.9,.25,1.12) both}
.sheet.closing .panel{animation:shdown .22s ease-in both}
@keyframes shfade{from{background:rgba(10,5,8,0)}to{background:rgba(10,5,8,.78)}}
@keyframes shup{from{transform:translateY(60%);opacity:0}to{transform:none;opacity:1}}
@keyframes shdown{to{transform:translateY(70%);opacity:0}}
.sheet.on .tiles>.tile{animation:tpop .5s cubic-bezier(.2,1.5,.4,1) both;animation-delay:calc(var(--i,0)*45ms + 120ms)}
@keyframes tpop{from{transform:translateY(18px) scale(.86);opacity:0}to{transform:none;opacity:1}}
.tile.fxt{position:relative;overflow:hidden;transition:transform .15s,box-shadow .15s,background .25s,border-color .25s}
.tile.fxt .ic{display:inline-block;transition:transform .3s cubic-bezier(.2,1.8,.4,1)}
.tile.fxt:active .ic{transform:scale(1.35) rotate(-8deg)}
.tile.fxt.go{background:linear-gradient(135deg,#4a2038,#7a2e55);border-color:var(--hot)}
.tile.fxt.go .ic{animation:icjump .6s cubic-bezier(.2,1.8,.4,1)}
@keyframes icjump{0%{transform:scale(1)}40%{transform:scale(1.7) translateY(-8px) rotate(-10deg)}100%{transform:scale(1.2)}}
.tile.fxt .rip{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:rgba(255,198,223,.55);transform:scale(0);animation:rip .6s ease-out forwards;pointer-events:none}
@keyframes rip{to{transform:scale(22);opacity:0}}
.edgeg{position:fixed;left:0;top:0;bottom:0;width:0;z-index:70;pointer-events:none;background:linear-gradient(90deg,rgba(255,158,203,.55),rgba(255,158,203,0));transition:width .12s}
.edgeg i{position:absolute;left:8px;top:50%;transform:translateY(-50%);color:#fff;font-style:normal;font-size:28px;text-shadow:2px 2px 0 #000;opacity:0}
.ci8-btn.pop{animation:cipop .7s cubic-bezier(.2,1.6,.4,1)}
@keyframes cipop{0%{transform:scale(1)}30%{transform:scale(.94)}60%{transform:scale(1.07)}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.sheet.on,.sheet.on .panel,.sheet.on .tiles>.tile{animation:none}}
#dblq{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);z-index:90;background:var(--panel);border:3px solid var(--hot);box-shadow:5px 5px 0 var(--deep);padding:14px;display:flex;flex-direction:column;gap:8px;animation:shup .45s cubic-bezier(.2,.9,.25,1.12) both}
#dblq b{color:var(--pink2);font-size:18px;font-weight:400}#dblq span{color:var(--dim);font-size:14px}
`;
const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

/* ---------- camada de efeitos ---------- */
let lay=null; const layer=()=>{ if(!lay){ lay=document.createElement('div'); lay.className='fxl'; document.body.appendChild(lay); } return lay; };
const rand=(a,b)=>a+Math.random()*(b-a);
function anim(node,frames,opt,done){ layer().appendChild(node); if(!node.animate){ setTimeout(()=>node.remove(),opt.duration); return; } const a=node.animate(frames,Object.assign({fill:'forwards'},opt)); a.onfinish=()=>{ node.remove(); done&&done(); }; }
/* partículas (emoji) saindo de um ponto */
function burst(x,y,emoji,n,spread){ if(RM) return; n=n||8; spread=spread||90; for(let i=0;i<n;i++){ const p=document.createElement('span'); p.className='fxp'; p.textContent=Array.isArray(emoji)?emoji[i%emoji.length]:emoji; const ang=rand(-Math.PI,0)+rand(-.4,.4), d=rand(spread*.5,spread), dx=Math.cos(ang)*d, dy=Math.sin(ang)*d-rand(10,50);
  anim(p,[{transform:`translate(${x}px,${y}px) scale(.3)`,opacity:1},{transform:`translate(${x+dx}px,${y+dy}px) scale(${rand(.9,1.5)}) rotate(${rand(-40,40)}deg)`,opacity:1,offset:.55},{transform:`translate(${x+dx*1.15}px,${y+dy+60}px) scale(.8)`,opacity:0}],{duration:rand(800,1300),easing:'cubic-bezier(.2,.7,.3,1)'}); } }
/* onda (quadrado que cresce — tudo reto) */
function ring(x,y,color){ if(RM) return; const r=document.createElement('i'); r.className='fxr'; if(color) r.style.borderColor=color; anim(r,[{transform:`translate(${x-4}px,${y-4}px) scale(1) rotate(45deg)`,opacity:.9},{transform:`translate(${x-4}px,${y-4}px) scale(12) rotate(45deg)`,opacity:0}],{duration:650,easing:'ease-out'}); }
function pillEl(){ return $('#coinPill'); }
function pillPos(){ const p=pillEl(); if(p){ const r=p.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; } return [innerWidth-40,40]; }
function pulsePill(){ const p=pillEl(); if(!p) return; p.classList.remove('pulse'); void p.offsetWidth; p.classList.add('pulse'); }
function setPill(){ const p=pillEl(); if(!p||!window.BeleLoja) return; const b=p.querySelector('b'); if(b) b.textContent=String(window.BeleLoja.balance()); }
/* estrelinhas voando até o cofrinho */
function star(from,n,label){ n=Math.max(1,Math.min(n||1,3)); let x,y; if(from&&from.getBoundingClientRect){ const r=from.getBoundingClientRect(); x=r.left+r.width/2; y=r.top+r.height/2; } else if(from&&from.x!=null){ x=from.x; y=from.y; } else { x=innerWidth/2; y=innerHeight*.42; }
  vib([25,40,25]); ring(x,y,'#ffd84d'); burst(x,y,['✦','✧','·'],5,44);
  const [tx,ty]=pillPos();
  for(let i=0;i<n;i++){ const s=document.createElement('span'); s.className='fxs'; s.textContent='✦'; const ox=rand(-26,26), oy=rand(-40,-16), delay=i*160;
    anim(s,[{transform:`translate(${x}px,${y}px) scale(.2) rotate(0)`,opacity:0},{transform:`translate(${x+ox}px,${y+oy}px) scale(1.15) rotate(60deg)`,opacity:1,offset:.28},{transform:`translate(${x+ox}px,${y+oy-6}px) scale(1.05) rotate(80deg)`,opacity:1,offset:.42},{transform:`translate(${tx}px,${ty}px) scale(.5) rotate(200deg)`,opacity:1,offset:.95},{transform:`translate(${tx}px,${ty}px) scale(.2) rotate(220deg)`,opacity:0}],{duration:1500,delay,easing:'cubic-bezier(.4,.1,.2,1)'},()=>{ if(i===n-1){ pulsePill(); setPill(); burst(tx,ty+8,'🪙',2,22); } }); }
  if(label){ const t=document.createElement('span'); t.className='fxp'; t.style.cssText='font-size:17px;color:#ffe066;text-shadow:2px 2px 0 #000;white-space:nowrap'; t.textContent=label; anim(t,[{transform:`translate(${x-40}px,${y+12}px)`,opacity:0},{transform:`translate(${x-40}px,${y-24}px)`,opacity:1,offset:.25},{transform:`translate(${x-40}px,${y-60}px)`,opacity:0}],{duration:1400,easing:'ease-out'}); } }

/* ---------- pílula do cofrinho no topo ---------- */
function mkPill(){ if($('#coinPill')) return; const hb=document.querySelector('header.top .hbtns'); if(!hb) return; const b=document.createElement('button'); b.className='cpill'; b.id='coinPill'; b.type='button'; b.setAttribute('aria-label','cofrinho'); b.innerHTML='<span>🪙</span><b>0</b>'; b.onclick=()=>B.go('loja'); hb.prepend(b); setPill(); }
setInterval(()=>{ mkPill(); setPill(); },1500); mkPill();

/* ---------- recompensas: qualquer moeda ganha vira estrelinha ---------- */
const QUIET={chat:1,ci:1}; /* conversar não solta chuva de estrelas a cada msg */
let lastFx=0;
function hook(){ const L=window.BeleLoja; if(!L||L._fx) return false; const o=L.earn; L.earn=function(kind,amt,cap,label){ const g=o.apply(this,arguments); if(g){ setPill(); if(QUIET[kind]){ pulsePill(); } else { const now=Date.now(); if(now-lastFx>3500){ lastFx=now; const sr=L._src; L._src=null; star(sr||null,Math.min(g,5)); } } } return g; }; L._fx=true; return true; }
const hi=setInterval(()=>{ if(hook()) clearInterval(hi); },300);
/* check-in: +2 estrelinhas no dia, uma vez */
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('#checkBtn'); if(b){ b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); vib(30); const r=b.getBoundingClientRect(); if(window.BeleLoja) window.BeleLoja._src={x:r.left+r.width/2,y:r.top+r.height/2}; } },true);
let chkWait=0;
const _rc=window.renderChecks; if(typeof _rc==='function'){ window.renderChecks=renderChecks=function(){ _rc.apply(this,arguments); try{ const d=new Date(); const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); const set=S.checks&&S.checks[k]; if(set&&set.has(S.me)&&window.BeleLoja&&!chkWait){ chkWait=1; setTimeout(()=>{ const g=window.BeleLoja.earn('cik',2,2); chkWait=0; if(g){ /* hook já animou a partir do centro; refaz a partir do botão */ } },250); } }catch(e){} }; }
/* me toquei: +5 e dá pra dobrar mandando foto de visualização única */
function offerDouble(){ if(document.getElementById('dblq')) return; const d=document.createElement('div'); d.id='dblq'; d.innerHTML='<b>dobrar as moedas? ✨</b><span>manda uma foto de visualização única pra ela e ganha +5 🪙</span><div class="row"><label class="btn primary">📸 escolher foto<input type="file" accept="image/*" hidden></label><button class="btn" type="button">agora não</button></div>';
  document.body.appendChild(d); const inp=d.querySelector('input'); const no=d.querySelector('button'); const close=()=>d.remove(); no.onclick=close;
  inp.onchange=async()=>{ const f=inp.files[0]; if(!f){ return; } close(); const X=window.BeleChatX; if(!X||!X.sendFile){ toast('não deu pra mandar agora'); return; } X.pm='once'; const ok=await X.sendFile('hot',f); if(ok&&window.BeleLoja){ const g=window.BeleLoja.earn('toque2',5,15); if(g) toast('dobrou! +'+g+' 🪙'); else toast('foto enviada 📸 (limite do dia já batido)'); } }; setTimeout(()=>{ if(document.getElementById('dblq')===d) close(); },20000); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.toque-btn'); if(!b) return; const r=b.getBoundingClientRect(); setTimeout(()=>{ const L=window.BeleLoja; if(!L) return; L._src={x:r.left+r.width/2,y:r.top+r.height/2}; const g=L.earn('toque',5,15); if(g) setTimeout(offerDouble,1700); },500); },true);

/* ---------- voltar: botão em todas as sheets + arrastar da borda + arrastar pra baixo ---------- */
function closeSheet(s){ if(!s.classList.contains('on')) return; if(RM){ s.classList.remove('on'); return; } s.classList.add('closing'); setTimeout(()=>{ s.classList.remove('on','closing'); },200); }
function injectBack(){ $$('.sheet .panel').forEach(p=>{ if(p.querySelector(':scope > .shgrip')) return; const g=document.createElement('div'); g.className='shgrip'; const b=document.createElement('button'); b.type='button'; b.className='shback'; b.textContent='‹ voltar'; b.onclick=()=>closeSheet(p.closest('.sheet')); p.prepend(b); p.prepend(g);
  let y0=null,dy=0; const ts=e=>{ if(p.scrollTop>0) return; y0=e.touches[0].clientY; dy=0; }; const tm=e=>{ if(y0==null) return; dy=e.touches[0].clientY-y0; if(dy>0){ p.style.transition='none'; p.style.transform=`translateY(${dy}px)`; } }; const te=()=>{ if(y0==null) return; p.style.transition=''; p.style.transform=''; if(dy>110) closeSheet(p.closest('.sheet')); y0=null; dy=0; };
  p.addEventListener('touchstart',ts,{passive:true}); p.addEventListener('touchmove',tm,{passive:true}); p.addEventListener('touchend',te); }); }
injectBack(); setTimeout(injectBack,800);
/* toca fora = fecha (com animação) */
document.addEventListener('click',e=>{ const s=e.target; if(s&&s.classList&&s.classList.contains('sheet')&&s.classList.contains('on')) closeSheet(s); },true);

let eg=null; const edge=()=>{ if(!eg){ eg=document.createElement('div'); eg.className='edgeg'; eg.innerHTML='<i>‹</i>'; document.body.appendChild(eg); } return eg; };
function goBack(){ const px=document.querySelector('.pmx:not(.out)'); if(px){ px.querySelector('.pmx-back').click(); return true; } const sh=$$('.sheet.on'); if(sh.length){ closeSheet(sh[sh.length-1]); return true; }
  const ovs=$$('.avst'); const ov=ovs[ovs.length-1]; if(ov){ const c=ov.querySelector('[data-x],.cxv-x,[data-close]'); if(c){ c.click(); return true; } }
  const lb=document.querySelector('.lightbox.on'); if(lb){ lb.click(); return true; }
  const v=document.getElementById('v-'+S.view); const bb=v&&v.querySelector(':scope > .back, :scope .back[data-back]'); if(bb){ bb.click(); return true; } return false; }
window.BeleBack=goBack;
let tx0=null,ty0=null,tdx=0,live=false;
document.addEventListener('touchstart',e=>{ const t=e.touches[0]; if(t.clientX<26){ tx0=t.clientX; ty0=t.clientY; tdx=0; live=true; } else live=false; },{passive:true});
document.addEventListener('touchmove',e=>{ if(!live) return; const t=e.touches[0]; tdx=t.clientX-tx0; const dy=Math.abs(t.clientY-ty0); if(dy>70&&dy>tdx){ live=false; edge().style.width='0'; return; } if(tdx>6){ const g=edge(); g.style.width=Math.min(tdx,90)+'px'; g.firstChild.style.opacity=Math.min(1,tdx/60); } },{passive:true});
document.addEventListener('touchend',()=>{ if(!live) return; live=false; const g=edge(); g.style.width='0'; g.firstChild.style.opacity=0; if(tdx>70){ vib(15); goBack(); } tdx=0; });

/* ---------- sheets "vocês duas" e cachorros: toque vivo ---------- */
const HEARTS={beijo:['💋','💗','💖'],abraco:['🫂','💗','✨'],cafune:['🤲','💞','✨'],dancar:['💃','🎶','✨','🎵'],cocegas:['😂','🤭','✨'],beijo_testa:['😚','💗','✨'],girar:['🔄','✨'],carinho:['🤲','💗','🐶'],bolinha:['🎾','✨','🐶'],petisco:['🦴','😋','✨'],sentar:['🪑','✨'],pular:['🦘','✨','🐾'],rolar:['🔄','🐾','✨'],dormir:['😴','💤','💤'],passear:['🦮','🐾','🐾'],latir:['🗣️','🐶','🐾'],briga:['🤼','🐾','💥']};
function enhance(grid){ if(!grid) return; [...grid.children].forEach((t,i)=>{ if(t.classList.contains('fxt')) return; t.classList.add('fxt'); t.style.setProperty('--i',i); const orig=t.onclick; const label=(t.querySelector('b')||{}).textContent||''; const icon=(t.querySelector('.ic')||{}).textContent||'💗';
  t.onclick=ev=>{ const r=t.getBoundingClientRect(); const px=(ev&&ev.clientX!=null&&ev.clientX>0)?ev.clientX:r.left+r.width/2, py=(ev&&ev.clientY>0)?ev.clientY:r.top+r.height/2;
    const rp=document.createElement('i'); rp.className='rip'; rp.style.left=(px-r.left)+'px'; rp.style.top=(py-r.top)+'px'; t.appendChild(rp); setTimeout(()=>rp.remove(),650); t.classList.add('go'); vib(35);
    const key=Object.keys(HEARTS).find(k=>HEARTS[k][0]===icon)||'', list=HEARTS[key]||[icon,'💗','✨']; ring(px,py,'#ff9ecb'); burst(px,py,list,9,110);
    setTimeout(()=>{ t.classList.remove('go'); const s=t.closest('.sheet'); if(s) closeSheet(s); setTimeout(()=>{ orig&&orig.call(t,ev); const sc=document.querySelector('#v-casa canvas')||document.querySelector('#v-casa'); if(sc){ const q=sc.getBoundingClientRect(); const cx=q.left+q.width/2, cy=q.top+q.height*.55; burst(cx,cy,list,10,130); } },RM?0:120); },RM?0:380); }; }); }
['cplActs','dogActs'].forEach(id=>{ const g=document.getElementById(id); if(!g) return; new MutationObserver(()=>enhance(g)).observe(g,{childList:true}); enhance(g); });

window.BeleFX={star,burst,ring,pulsePill,setPill};
})();
