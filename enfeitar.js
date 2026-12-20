/* ======== BELE · enfeitar: uma cola adesivos, pedrinhas e coisinhas no avatar da outra ======== */
(function(){
const {S,sb,$,el,toast,nameOf}=window.B;
const GEMS=['#ff5fa2','#9fe3ff','#b98cff','#ffd84d','#8fe3a0','#ff3b5c','#ffffff','#ffb454'];
const EMO=['💖','✨','⭐','🌸','🦋','🎀','👑','💋','🍓','🌈','💫','🫧','🌷','🍒','🧸','😘','🥰','💅','🔥','🌙','🍀','🎧','🥁','💌'];
const KIT=['a-coracao','a-estrela','a-flor','a-laco','a-borboleta','a-cristal','a-cereja','a-labios','a-sorriso','a-amo','a-nota','r-brilho','r-estrela'];
const KINDS=[].concat(GEMS.map(c=>'g:'+c),['p:'],EMO.map(e=>'e:'+e),KIT.map(k=>'s:'+k));
const ITEMS={}; const IMG={}; const key=u=>'enfeite_'+u;
function kimg(k){ if(IMG[k]) return IMG[k]; const im=new Image(); im.onload=()=>{ paint(); refreshAv(); }; im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.CLK.clSvg(k.slice(2),null,'en'+k.replace(/\W/g,''),240)); IMG[k]=im; return im; }
function drawOne(g,it,ox,oy,k){ const cx=ox+it.x*k, cy=oy+it.y*k, w=it.s*k; g.save(); g.translate(cx,cy); g.rotate(it.r||0);
  if(it.k.startsWith('g:')){ const c=it.k.slice(2); const r=w/2; const gr=g.createRadialGradient(-r*.3,-r*.35,r*.05,0,0,r); gr.addColorStop(0,'#fff'); gr.addColorStop(.35,c); gr.addColorStop(1,shade(c,-.35)); g.fillStyle=gr; g.beginPath(); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.closePath(); g.fill(); g.strokeStyle='rgba(255,255,255,.7)'; g.lineWidth=Math.max(.5,r*.08); g.beginPath(); g.moveTo(-r*.5,0); g.lineTo(0,-r*.5); g.lineTo(r*.5,0); g.lineTo(0,r*.5); g.closePath(); g.stroke(); g.fillStyle='#fff'; g.beginPath(); g.arc(-r*.35,-r*.35,r*.16,0,7); g.fill(); }
  else if(it.k==='p:'){ const r=w/2; const gr=g.createRadialGradient(-r*.3,-r*.3,r*.05,0,0,r); gr.addColorStop(0,'#fff'); gr.addColorStop(.6,'#f3e9f0'); gr.addColorStop(1,'#cbb8c6'); g.fillStyle=gr; g.beginPath(); g.arc(0,0,r,0,7); g.fill(); }
  else if(it.k.startsWith('e:')){ g.font=Math.round(w)+'px "Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(it.k.slice(2),0,w*.06); }
  else if(it.k.startsWith('s:')&&window.CLK){ const d=window.CLK.CLA[it.k.slice(2)]; const im=kimg(it.k); if(im.complete&&im.naturalWidth){ const h=w*(d?d.H/d.W:1); g.drawImage(im,-w/2,-h/2,w,h); } }
  g.restore(); }
function shade(hex,a){ return window.CLK?window.CLK.clShade(hex,a):hex; }
function conv(c){ const [t,a,col]=String(c.a||'').split('|'); let k; if(t==='g') k=a==='perola'?'p:':'g:'+(col||'#ff5fa2'); else if(t==='k') k='s:'+a; else if(t==='e') k='e:'+a; else return null; return {k,x:c.x*64-8,y:c.y*80,s:c.s*64,r:(c.r||0)*Math.PI/180}; }
function eff(u){ const cs=S.games['cola_'+u]; const mine=((cs&&cs.items)||[]).map(conv).filter(Boolean); return (cs&&cs.mig)?mine:(ITEMS[u]||[]).concat(mine); }
window.BeleEnf={ items:u=>eff(u), draw(g,u,ox,oy,k){ eff(u).forEach(it=>drawOne(g,it,ox,oy,k)); }, sync(u){ refreshAv(); } };
async function load(u){ const {data}=await sb.from('games').select('*').eq('id',key(u)).maybeSingle(); const st=data&&data.state; S.games[key(u)]=st||null; ITEMS[u]=(st&&st.items)||[]; try{ const c=await sb.from('games').select('*').eq('id','cola_'+u).maybeSingle(); if(c.data&&c.data.state) S.games['cola_'+u]=c.data.state; }catch(_){} }
function refreshAv(){ [S.me,S.partner].filter(Boolean).forEach(u=>{ if(window.BeleLook) window.BeleLook.refresh(u); }); }
/* mudou do outro lado */
const sig={}; setInterval(()=>{ [S.me,S.partner].filter(Boolean).forEach(u=>{ const st=S.games[key(u)]; if(st===undefined) return; const j=JSON.stringify([st&&st.items||[],(S.games['cola_'+u]||{}).items||[]]); if(sig[u]===undefined){ sig[u]=j; return; } if(j!==sig[u]){ sig[u]=j; if(!(E.dirty&&E.target===u)){ ITEMS[u]=(st&&st.items)||[]; refreshAv(); paint(); if(u===S.me&&st&&st.by&&st.by!==S.me){ toast(`${nameOf(st.by)} te enfeitou ✨ vai ver em Tu y Yo → enfeitar`); try{ navigator.vibrate&&navigator.vibrate([40,30,40]); }catch(e){} } } } }); },1500);
/* ---------- tela ---------- */
const E={target:null,sel:-1,dirty:false,ptr:new Map(),g:null,K:5,saveT:0};
const CW=48*5,CH=80*5;
function cv(){ return $("#enf-cv"); }
function paint(){ const c=cv(); if(!c||!E.target) return; const g=c.getContext('2d'); const d=Math.min(2,window.devicePixelRatio||1); if(c.width!==CW*d){ c.width=CW*d; c.height=CH*d; } g.setTransform(d,0,0,d,0,0);
  const bg=g.createLinearGradient(0,0,0,CH); bg.addColorStop(0,'#ffe3ef'); bg.addColorStop(1,'#ffc6df'); g.fillStyle=bg; g.fillRect(0,0,CW,CH);
  for(let i=0;i<26;i++){ g.fillStyle='rgba(255,255,255,.55)'; g.beginPath(); g.arc((i*67)%CW,(i*113)%CH,2+(i%3),0,7); g.fill(); }
  const L=window.BeleLook&&window.BeleLook.look(E.target); const ch=avDrawChar(L||Object.assign(defaultLook(),{scene:'rosa',acc:{}})); g.imageSmoothingEnabled=false; g.drawImage(ch,0,0,CW,CH); g.imageSmoothingEnabled=true;
  (ITEMS[E.target]||[]).forEach((it,i)=>{ drawOne(g,it,0,0,E.K); if(i===E.sel){ g.save(); g.translate(it.x*E.K,it.y*E.K); g.rotate(it.r||0); g.setLineDash([5,4]); g.strokeStyle='#ff5fa2'; g.lineWidth=2; const w=it.s*E.K+10; g.strokeRect(-w/2,-w/2,w,w); g.restore(); } }); }
function render(){ const box=$("#enfeitar-body"); if(!box) return; if(!E.target) E.target=S.partner||S.me; const her=S.partner; const t=E.target;
  box.innerHTML='<div class="chips enf-who">'+[[her,`enfeitar a ${nameOf(her)||'ela'}`],[S.me,'eu enfeitada']].filter(x=>x[0]).map(([u,l])=>'<button data-enfu="'+u+'" aria-pressed="'+(u===t)+'">'+l+'</button>').join('')+'</div>'
   +'<div class="enf-stage"><canvas id="enf-cv" style="width:'+CW+'px;max-width:100%;aspect-ratio:48/80"></canvas></div>'
   +'<div class="row enf-tools"><button class="sbtn" data-enf="mn">－</button><button class="sbtn" data-enf="pl">＋</button><button class="sbtn" data-enf="rl">↺</button><button class="sbtn" data-enf="rr">↻</button><button class="sbtn" data-enf="del">🗑</button><button class="btn sm" data-enf="clear">limpar tudo</button></div>'
   +'<p class="muted enf-tip">toca numa coisinha embaixo pra colar. arrasta pra mudar de lugar; com dois dedos aumenta e gira. salva sozinho e '+(t===S.me?'aparece pra ela também':`ela recebe um aviso na hora`)+'.</p>'
   +'<div class="label">pedrinhas e pérola</div><div class="enf-pal">'+KINDS.filter(k=>k.startsWith('g:')||k==='p:').map(k=>'<button data-enfk="'+k+'"><canvas width="44" height="44" data-enfprev="'+k+'"></canvas></button>').join('')+'</div>'
   +'<div class="label">coisinhas</div><div class="enf-pal">'+EMO.map(e=>'<button data-enfk="e:'+e+'" class="emo">'+e+'</button>').join('')+'</div>'
   +(window.CLK?'<div class="label">adesivos</div><div class="enf-pal">'+KIT.map(k=>'<button data-enfk="s:'+k+'" class="kit">'+window.CLK.clSvg(k,null,'ep'+k.replace(/\W/g,''))+'</button>').join('')+'</div>':'');
  box.querySelectorAll('[data-enfprev]').forEach(c=>{ const g=c.getContext('2d'); drawOne(g,{k:c.dataset.enfprev,x:22,y:22,s:30,r:0},0,0,1); });
  paint(); wire(); }
function save(){ E.dirty=true; clearTimeout(E.saveT); E.saveT=setTimeout(async()=>{ const u=E.target; const st={items:ITEMS[u]||[],by:S.me,at:new Date().toISOString()}; S.games[key(u)]=st; sig[u]=JSON.stringify(st.items); const {error}=await sb.from('games').upsert({id:key(u),state:st,updated_at:st.at}); E.dirty=false; if(error) toast('não salvou 😕'); refreshAv(); },700); }
function pt(e){ const c=cv(); const r=c.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*48,(e.clientY-r.top)/r.height*80]; }
function hit(p){ const L=ITEMS[E.target]||[]; for(let i=L.length-1;i>=0;i--){ const it=L[i]; if(Math.hypot(it.x-p[0],it.y-p[1])<Math.max(3,it.s*.65)) return i; } return -1; }
function wire(){ const c=cv(); if(!c) return;
  c.addEventListener('pointerdown',e=>{ e.preventDefault(); try{ c.setPointerCapture(e.pointerId); }catch(_){ } const p=pt(e); E.ptr.set(e.pointerId,p); const L=ITEMS[E.target]||[];
    if(E.ptr.size===2&&E.g){ const [a,b]=[...E.ptr.values()]; const it=L[E.sel]; if(it){ E.g={mode:'pinch',it,d0:Math.hypot(b[0]-a[0],b[1]-a[1])||1,a0:Math.atan2(b[1]-a[1],b[0]-a[0]),s0:it.s,r0:it.r||0}; } return; }
    const i=hit(p); E.sel=i; if(i>=0){ const it=L[i]; E.g={mode:'move',it,p0:p,x0:it.x,y0:it.y}; } else E.g=null; paint(); });
  c.addEventListener('pointermove',e=>{ if(!E.g||!E.ptr.has(e.pointerId)) return; e.preventDefault(); E.ptr.set(e.pointerId,pt(e)); const G=E.g;
    if(G.mode==='pinch'&&E.ptr.size>=2){ const [a,b]=[...E.ptr.values()]; G.it.s=Math.max(1.5,Math.min(40,G.s0*Math.hypot(b[0]-a[0],b[1]-a[1])/G.d0)); G.it.r=G.r0+(Math.atan2(b[1]-a[1],b[0]-a[0])-G.a0); }
    else if(G.mode==='move'){ const p=E.ptr.get(e.pointerId); G.it.x=Math.max(0,Math.min(48,G.x0+p[0]-G.p0[0])); G.it.y=Math.max(0,Math.min(80,G.y0+p[1]-G.p0[1])); } paint(); },{passive:false});
  const end=e=>{ E.ptr.delete(e.pointerId); if(!E.ptr.size){ if(E.g) save(); E.g=null; } }; c.addEventListener('pointerup',end); c.addEventListener('pointercancel',end); }
document.addEventListener('click',e=>{ if(S.view!=='enfeitar'&&S.view!=='cola2') return; const u=e.target.closest('[data-enfu]'); if(u){ E.target=u.dataset.enfu; E.sel=-1; render(); return; }
  const k=e.target.closest('[data-enfk]'); if(k){ const L=ITEMS[E.target]=ITEMS[E.target]||[]; if(L.length>=80){ toast('já tem coisinha demais 😅'); return; } const kk=k.dataset.enfk; const base=kk.startsWith('g:')||kk==='p:'?2.6:kk.startsWith('e:')?6:8; L.push({k:kk,x:20+Math.random()*8,y:34+Math.random()*10,s:base,r:(Math.random()-.5)*.4}); E.sel=L.length-1; paint(); save(); try{ navigator.vibrate&&navigator.vibrate(15); }catch(_){ } return; }
  const t=e.target.closest('[data-enf]'); if(!t) return; const L=ITEMS[E.target]||[]; const it=L[E.sel]; const a=t.dataset.enf;
  if(a==='clear'){ if(!L.length||!confirm('tirar todas as coisinhas?')) return; ITEMS[E.target]=[]; E.sel=-1; paint(); save(); return; }
  if(!it){ toast('toca numa coisinha primeiro'); return; }
  if(a==='mn') it.s=Math.max(1.5,it.s/1.2); if(a==='pl') it.s=Math.min(40,it.s*1.2); if(a==='rl') it.r=(it.r||0)-.26; if(a==='rr') it.r=(it.r||0)+.26; if(a==='del'){ L.splice(E.sel,1); E.sel=-1; }
  paint(); save(); });
window.B.LOADERS.enfeitar=async()=>{ await Promise.all([S.me,S.partner].filter(Boolean).map(load)); render(); };
const _go=go; go=function(v){ _go(v); if(v==='enfeitar'&&window.B.loaded.enfeitar) render(); }; window.B.go=go;
PARENT.enfeitar='nos';
const wait=setInterval(()=>{ if(S.me&&S.members.length){ clearInterval(wait); Promise.all([S.me,S.partner].filter(Boolean).map(load)).then(()=>{ [S.me,S.partner].filter(Boolean).forEach(u=>sig[u]=JSON.stringify([ITEMS[u]||[],(S.games['cola_'+u]||{}).items||[]])); refreshAv(); }); } },500);
})();
