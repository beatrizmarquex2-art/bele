/* ======== BELE · cola em mim: o avatar de uma vira mural pra outra colar pedrinhas, adesivos e coisinhas ======== */
(function(){
const {S,sb,$,el,toast,nameOf}=window.B;
const C={who:null,items:[],sel:-1,drag:null,tab:'adesivos',sig:'',saveT:0};
const GCOL=[['#ff5fa2','rosa'],['#ffb3d1','rosinha'],['#b98cff','lilás'],['#7fd3ff','azul'],['#8fe3a0','verde'],['#ffd84d','dourado'],['#e8e8f0','prata'],['#ff3b5c','vermelho'],['#2a2026','preto']];
const GEMS=[['strass','strass'],['coracao','coração'],['estrela','estrela'],['perola','pérola'],['gota','gota'],['diamante','diamante'],['flor','florzinha'],['laco','lacinho']];
function sh(hex,a){ const n=parseInt(hex.slice(1),16); let r=n>>16,g=n>>8&255,b=n&255; const f=v=>Math.max(0,Math.min(255,Math.round(a<0?v*(1+a):v+(255-v)*a))); return '#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join(''); }
function gemSVG(k,c,u){ const L=sh(c,.55),D=sh(c,-.35),id='g'+u; const grad='<defs><radialGradient id="'+id+'" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="'+L+'"/><stop offset=".7" stop-color="'+c+'"/><stop offset="1" stop-color="'+D+'"/></radialGradient></defs>'; const spark='<path d="M70 18l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff"/>';
  let body='';
  if(k==='strass') body='<circle cx="50" cy="50" r="36" fill="url(#'+id+')" stroke="'+D+'" stroke-width="2"/><path d="M50 14L64 36 86 50 64 64 50 86 36 64 14 50 36 36Z" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/><circle cx="50" cy="50" r="12" fill="#fff" opacity=".35"/>';
  if(k==='coracao') body='<path d="M50 86C20 64 8 44 16 28 24 12 44 12 50 28 56 12 76 12 84 28 92 44 80 64 50 86Z" fill="url(#'+id+')" stroke="'+D+'" stroke-width="2"/><path d="M30 30q8-6 14 2" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>';
  if(k==='estrela'){ let p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?18:40;p.push((50+Math.cos(a)*r).toFixed(1)+' '+(54+Math.sin(a)*r).toFixed(1))} body='<path d="M'+p.join('L')+'Z" fill="url(#'+id+')" stroke="'+D+'" stroke-width="2" stroke-linejoin="round"/>'; }
  if(k==='perola') body='<circle cx="50" cy="50" r="32" fill="url(#'+id+')"/><circle cx="40" cy="38" r="9" fill="#fff" opacity=".85"/>';
  if(k==='gota') body='<path d="M50 10C64 34 80 50 80 64A30 30 0 0 1 20 64C20 50 36 34 50 10Z" fill="url(#'+id+')" stroke="'+D+'" stroke-width="2"/><ellipse cx="40" cy="56" rx="6" ry="10" fill="#fff" opacity=".6"/>';
  if(k==='diamante') body='<path d="M26 26H74L90 44 50 90 10 44Z" fill="url(#'+id+')" stroke="'+D+'" stroke-width="2"/><path d="M10 44H90M26 26 38 44 50 90 62 44 74 26M38 44 50 26 62 44" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>';
  if(k==='flor') body=[0,1,2,3,4].map(i=>{const a=i*Math.PI*2/5-Math.PI/2;return '<circle cx="'+(50+Math.cos(a)*22).toFixed(1)+'" cy="'+(50+Math.sin(a)*22).toFixed(1)+'" r="18" fill="url(#'+id+')"/>'}).join('')+'<circle cx="50" cy="50" r="12" fill="#ffd84d"/>';
  if(k==='laco') body='<path d="M50 50C34 24 10 24 12 42 14 60 36 60 50 50ZM50 50C66 24 90 24 88 42 86 60 64 60 50 50Z" fill="url(#'+id+')" stroke="'+D+'" stroke-width="2"/><path d="M44 54L34 84 46 78 50 88 54 56Z" fill="'+c+'"/><circle cx="50" cy="50" r="8" fill="'+D+'"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+grad+body+(k==='perola'?'':spark)+'</svg>'; }
const EMO=['💋','✨','💗','⭐','🌸','🦋','🎀','🍓','🌈','🔥','👑','💅','😘','🥺','💌','🌙','💖','💫','🫧','🌷','🍒','🧸','🥰','🍀','🎧','🥁'];
const PEARL='#f3e9f0';
function fromLegacy(it){ const k=it.k||''; let a; if(k.startsWith('g:')) a='g|strass|'+k.slice(2); else if(k==='p:') a='g|perola|'+PEARL; else if(k.startsWith('e:')) a='e|'+k.slice(2); else if(k.startsWith('s:')) a='k|'+k.slice(2); else return null; return {a,x:Math.max(0,Math.min(1,(8+it.x)/64)),y:Math.max(0,Math.min(1,it.y/80)),s:Math.max(.03,it.s/64),r:Math.round((it.r||0)*180/Math.PI),by:'legacy',at:new Date().toISOString()}; }
function itemHTML(it,i){ const [t,a,c]=it.a.split('|'); let inner=''; if(t==='g') inner=gemSVG(a,c||'#ff5fa2','i'+i+Math.random().toString(36).slice(2,5)); else if(t==='k'&&window.CLK) inner=CLK.clSvg(a,c||null,'c'+i); else if(t==='t'){ const f=it.a.split('|')[3]||'m'; inner='<span class="ctx f'+f+'" style="color:'+(c||'#ff5fa2')+';font-size:'+(it.s*100*.42).toFixed(2)+'cqw">'+esc(decodeURIComponent(a))+'</span>'; } else inner='<span class="ce" style="font-size:'+(it.s*100*.8).toFixed(2)+'cqw">'+a+'</span>';
  return '<div class="cit'+(C.sel===i?' sel':'')+'" data-i="'+i+'" style="left:'+(it.x*100)+'%;top:'+(it.y*100)+'%;width:'+(it.s*100)+'%;transform:translate(-50%,-50%) rotate('+(it.r||0)+'deg)">'+inner+'</div>'; }
const key=u=>'cola_'+u;
async function load(u){ const {data}=await sb.from('games').select('*').eq('id',key(u)).maybeSingle(); let st=(data&&data.state)||{items:[]};
  if(!st.mig){ try{ const lg=await sb.from('games').select('*').eq('id','enfeite_'+u).maybeSingle(); const li=((lg.data&&lg.data.state&&lg.data.state.items)||[]).map(fromLegacy).filter(Boolean);
    st={items:(st.items||[]).concat(li),mig:true,at:new Date().toISOString()}; sb.from('games').upsert({id:key(u),state:st,updated_at:st.at}).then(()=>{ if(window.BeleEnf&&BeleEnf.sync) BeleEnf.sync(u); }); }catch(e){} }
  S.games[key(u)]=st; C.items=JSON.parse(JSON.stringify(st.items||[])); C.sig=JSON.stringify(st.items||[]); }
function save(){ clearTimeout(C.saveT); C.saveT=setTimeout(()=>{ const st={items:C.items,at:new Date().toISOString()}; S.games[key(C.who)]=st; C.sig=JSON.stringify(C.items); st.mig=true; sb.from('games').upsert({id:key(C.who),state:st,updated_at:st.at}).then(({error})=>{ if(error) toast('não salvou 😕'); if(window.BeleEnf&&BeleEnf.sync) BeleEnf.sync(C.who); }); },400); }
function stage(){ const b=$("#cola-stage"); if(!b) return; b.querySelector('.citems').innerHTML=C.items.map(itemHTML).join('')+(C.at&&C.sel<0?'<div class="cmark" style="left:'+(C.at.x*100)+'%;top:'+(C.at.y*100)+'%" aria-hidden="true"></div>':''); b.classList.toggle('editing',C.sel>=0); bar(); if(C.sel>=0&&!stage._did){ stage._did=1; setTimeout(()=>{ stage._did=0; const m=document.getElementById('main'), r=b.getBoundingClientRect(); const room=innerHeight-260-66; if(m&&(r.top<56||r.bottom>room+56)){ m.scrollBy({top:r.top-64,behavior:'smooth'}); } },30); } }
function zsNow(){ const sec=document.getElementById('v-cola2'); const v=sec&&parseFloat(sec.style.getPropertyValue('--zs')); return v>0?v:1; }
function paint(i){ const it=C.items[i], n=document.querySelector('#cola-stage .cit[data-i="'+i+'"]'); if(!it||!n) return; n.style.left=(it.x*100)+'%'; n.style.top=(it.y*100)+'%'; n.style.width=(it.s*100)+'%'; n.style.transform='translate(-50%,-50%) rotate('+(it.r||0)+'deg)'; const c=n.querySelector('.ctx'); if(c) c.style.fontSize=(it.s*100*.42).toFixed(2)+'cqw'; const e2=n.querySelector('.ce'); if(e2) e2.style.fontSize=(it.s*100*.8).toFixed(2)+'cqw'; }
function pick(i){ if(C.sel===i) return; commitSel(); C.sel=i; C.snap={i,it:JSON.parse(JSON.stringify(C.items[i])),isNew:false}; }
function commitSel(){ if(C.sel>=0&&C.snap){ save(); } C.snap=null; }
function cancelSel(){ const sn=C.snap; if(!sn){ C.sel=-1; return; } if(sn.isNew){ C.items.splice(sn.i,1); } else if(C.items[sn.i]){ C.items[sn.i]=sn.it; } C.snap=null; C.sel=-1; save(); }
function bar(){ const t=$("#cola-sel"); if(!t) return; const it=C.items[C.sel]; t.classList.toggle('fixed',!!it); const bx=$('#cola-body'); if(bx) bx.classList.toggle('editing',!!it);
  if(!it){ t.innerHTML='<button class="btn hot csadd" data-ca="open">＋ adesivo</button><p class="muted csmini">toca no corpo pra marcar o lugar (✛) e depois em ＋ adesivo. toca numa coisinha pra mexer nela.</p>'; return; }
  const pct=Math.round(it.s*100); const rot=Math.round(((it.r||0)+540)%360-180);
  t.innerHTML='<div class="ced"><div class="ced-main"><div class="cdpad" role="group" aria-label="Mover com setas"><button type="button" data-nx="0,-1" aria-label="Subir">▲</button><button type="button" data-nx="-1,0" aria-label="Esquerda">◀</button><button type="button" data-nx="1,0" aria-label="Direita">▶</button><button type="button" data-nx="0,1" aria-label="Descer">▼</button></div>'
   +'<div class="ced-sl"><label>tamanho <b id="ced-sv">'+pct+'%</b></label><input type="range" data-sl="s" min="3" max="80" step="1" value="'+pct+'" aria-label="Tamanho"><label>giro <b id="ced-rv">'+rot+'°</b></label><input type="range" data-sl="r" min="-180" max="180" step="1" value="'+rot+'" aria-label="Giro"></div></div>'
   +'<div class="ced-act"><button type="button" data-ca="cancel">✕ cancelar</button><button type="button" data-ca="zoomto">🔍 aproximar</button><button type="button" data-ca="front">⤒ frente</button><button type="button" data-ca="del" class="del">🗑 tirar</button><button type="button" data-ca="ok" class="ok">✓ pronto</button></div></div>'; }
const KT=[['adesivos','💗 adesivos',d=>d.cat==='adesivo'],['brilhos','⚡ brilhos',d=>d.cat==='raio'],['rabiscos','〰 rabiscos',d=>d.cat==='rabisco'],['fitas','🎀 fitas',d=>d.cat==='fita'],['bilhetes','💌 bilhetes',d=>d.cat==='nota']];
const TCOL=[['#ff5fa2','rosa'],['#d92031','vermelho'],['#1b1719','preto'],['#ffffff','branco'],['#b48cf0','lilás'],['#2f6fd6','azul'],['#ffd84d','amarelo'],['#4e9a52','verde']];
const TFONT=[['m','marcador'],['s','fofinha'],['c','carimbo']];
function tray(){ const b=$("#cola-tray"); if(!b) return; const tabs=KT.map(x=>[x[0],x[1]]).concat([['escrever','✍️ escrever'],['pedras','💎 pedrinhas'],['emojis','✨ coisinhas']]); let h='<div class="seg ctabs cscroll">'+tabs.map(([k,l])=>'<button data-ct="'+k+'" aria-pressed="'+(C.tab===k)+'">'+l+'</button>').join('')+'</div>';
  if(C.tab==='pedras'){ h+='<div class="label">cor</div><div class="avsw">'+GCOL.map(([c,n],i)=>'<button data-cc="'+c+'" style="background:'+c+'" aria-label="'+n+'" aria-pressed="'+((C.gc||GCOL[0][0])===c)+'"></button>').join('')+'</div><div class="cgrid">'+GEMS.map(([k,n])=>'<button data-add="g|'+k+'|'+(C.gc||GCOL[0][0])+'" title="'+n+'">'+gemSVG(k,C.gc||GCOL[0][0],'t'+k)+'</button>').join('')+'</div>'; }
  const kt=KT.find(x=>x[0]===C.tab);
  if(kt&&window.CLK){ const kc=C.kc||''; h+='<div class="label">cor do adesivo</div><div class="avsw"><button data-kc="" aria-pressed="'+(!kc)+'" style="background:#fff;color:#000;font-size:14px" aria-label="cor original">↺</button>'+GCOL.map(([c,n])=>'<button data-kc="'+c+'" style="background:'+c+'" aria-label="'+n+'" aria-pressed="'+(kc===c)+'"></button>').join('')+'</div>'
    +'<div class="cgrid">'+CLK.CLA_L.filter(kt[2]).map(d=>'<button data-add="k|'+d.id+(kc?'|'+kc:'')+'" title="'+d.n+'">'+CLK.clSvg(d.id,kc||null,'tk'+d.id+kc.slice(1))+'</button>').join('')+'</div>'; }
  if(C.tab==='escrever'){ const tc=C.tc||TCOL[0][0],tf=C.tf||'m'; h+='<input id="cola-txt" class="field" maxlength="40" placeholder="escreve um recadinho (ex.: minha 💗)" value="'+esc(C.tx||'')+'" style="margin-top:8px">'
    +'<div class="label">cor</div><div class="avsw">'+TCOL.map(([c,n])=>'<button data-tc="'+c+'" style="background:'+c+'" aria-label="'+n+'" aria-pressed="'+(tc===c)+'"></button>').join('')+'</div>'
    +'<div class="label">letra</div><div class="chips">'+TFONT.map(([k,n])=>'<button data-tf="'+k+'" aria-pressed="'+(tf===k)+'">'+n+'</button>').join('')+'</div><button class="btn" data-ca="txt" style="margin-top:10px">colar esse recado</button>'; }
  if(C.tab==='emojis') h+='<div class="cgrid emo">'+EMO.map(e=>'<button data-add="e|'+e+'">'+e+'</button>').join('')+'</div>';
  b.innerHTML=h; }
async function render(){ const box=$("#cola-body"); if(!box) return; if(!C.who) C.who=S.partner||S.me; await load(C.who); const her=C.who!==S.me;
  box.innerHTML='<div class="chips" style="margin-bottom:10px">'+[[S.partner,'colar na '+(nameOf(S.partner)||'ela')],[S.me,'colar em mim']].filter(x=>x[0]).map(([u,l])=>'<button data-cw="'+u+'" aria-pressed="'+(u===C.who)+'">'+l+'</button>').join('')+'</div>'
   +'<div class="cstage" id="cola-stage"><canvas id="cola-cv" class="px" width="64" height="80"></canvas><div class="citems"></div></div><div class="cname">'+(her?esc(nameOf(C.who)):'você')+' · '+C.items.length+' coisinha'+(C.items.length===1?'':'s')+'</div>'
   +'<div class="selbar csel" id="cola-sel"></div><div class="csheet" id="cola-sheet" hidden><div class="csh-top"><b>colar aqui</b><button data-ca="close">fechar ✕</button></div><div id="cola-tray"></div></div><div class="row" style="gap:8px;margin-top:12px"><button class="btn sm" data-ca="clear">limpar tudo</button><button class="btn sm" data-ca="foto">📸 salvar foto</button></div>';
  const cv=$("#cola-cv"); try{ const L=window.BeleLook&&window.BeleLook.get(C.who); const g=cv.getContext('2d'); g.imageSmoothingEnabled=false; const sc=L?L.scene:'rosa'; window.avRender?avRender(cv,Object.assign({},L||window.BeleLook.norm(null),{scene:sc})):g.drawImage(window.BeleLook.char(C.who),8,0); }catch(e){ try{ cv.getContext('2d').drawImage(window.BeleLook.char(C.who),8,0); }catch(_){} }
  C.sel=-1; stage(); tray(); wire(); }
function esc(s){ return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]); }
function wire(){ const st=$("#cola-stage"); if(!st||st._w) return; st._w=1;
  const P=new Map(); let pinch=null, pan=null;
  const R=()=>(st.querySelector('.citems')||st).getBoundingClientRect();
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  st.addEventListener('pointerdown',e=>{ if(e.button>0) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(P.size===2&&C.sel>=0&&C.items[C.sel]){ const [a,b]=[...P.values()]; const it=C.items[C.sel]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,ang:Math.atan2(b.y-a.y,b.x-a.x),s:it.s,r:it.r||0}; C.drag=null; pan=null; e.preventDefault(); try{ st.setPointerCapture(e.pointerId); }catch(_){} return; }
    const it=e.target.closest('.cit');
    if(!it){ pan={x:e.clientX,y:e.clientY,moved:false,z:zsNow()>1.01}; return; }
    e.preventDefault(); const i=+it.dataset.i; if(C.sel!==i){ pick(i); stage(); } const r=R(); const cur=C.items[i];
    C.drag={i,ox:(e.clientX-r.left)/r.width-cur.x,oy:(e.clientY-r.top)/r.height-cur.y,moved:false}; try{ st.setPointerCapture(e.pointerId); }catch(_){} });
  st.addEventListener('pointermove',e=>{ if(P.has(e.pointerId)) P.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&P.size>=2&&C.items[C.sel]){ const [a,b]=[...P.values()]; const it=C.items[C.sel]; const d=Math.hypot(a.x-b.x,a.y-b.y)||1; it.s=clamp(pinch.s*d/pinch.d,.03,.8); it.r=Math.round(pinch.r+(Math.atan2(b.y-a.y,b.x-a.x)-pinch.ang)*180/Math.PI); paint(C.sel); syncSliders(); pinch.moved=true; return; }
    const D=C.drag; if(D){ const r=R(); const it=C.items[D.i]; if(!it) return; it.x=clamp((e.clientX-r.left)/r.width-D.ox,0,1); it.y=clamp((e.clientY-r.top)/r.height-D.oy,0,1); D.moved=true; paint(D.i); return; }
    if(pan&&pan.z){ const dx=e.clientX-pan.x, dy=e.clientY-pan.y; if(!pan.moved&&Math.hypot(dx,dy)<6) return; pan.moved=true; const sr=st.getBoundingClientRect(); pan.x=e.clientX; pan.y=e.clientY; window.dispatchEvent(new CustomEvent('bele-cola-pan',{detail:{dx:dx/sr.width*100,dy:dy/sr.height*100}})); } });
  const up=e=>{ const had=P.delete(e.pointerId);
    if(pinch&&P.size<2){ if(pinch.moved) save(); pinch=null; }
    if(C.drag&&!P.size){ if(C.drag.moved) save(); C.drag=null; }
    if(pan&&!P.size){ const p=pan; pan=null; if(!p.moved&&e.type==='pointerup'&&had){ if(C.sel>=0){ commitSel(); C.sel=-1; } const r=R(); C.at={x:clamp((e.clientX-r.left)/r.width,.02,.98),y:clamp((e.clientY-r.top)/r.height,.02,.98)}; stage(); } } };
  st.addEventListener('pointerup',up); st.addEventListener('pointercancel',up); }
function syncSliders(){ const it=C.items[C.sel]; if(!it) return; const a=$('#ced-sv'), b=$('#ced-rv'); if(a) a.textContent=Math.round(it.s*100)+'%'; if(b) b.textContent=Math.round(((it.r||0)+540)%360-180)+'°'; const s1=document.querySelector('#cola-sel [data-sl="s"]'), s2=document.querySelector('#cola-sel [data-sl="r"]'); if(s1&&document.activeElement!==s1) s1.value=Math.round(it.s*100); if(s2&&document.activeElement!==s2) s2.value=Math.round(((it.r||0)+540)%360-180); }
/* setas (com repetição ao segurar) e controles deslizantes — registrados uma vez só */
if(!window.__colaEd){ window.__colaEd=1; let rep=0, dl=0;
  const nudge=(dx,dy)=>{ const it=C.items[C.sel]; if(!it) return; const k=.005/Math.max(1,zsNow()); it.x=Math.max(0,Math.min(1,it.x+dx*k)); it.y=Math.max(0,Math.min(1,it.y+dy*k)); paint(C.sel); };
  const stop=()=>{ clearTimeout(dl); clearInterval(rep); if(rep||dl){ rep=0; dl=0; save(); } };
  document.addEventListener('pointerdown',e=>{ const b=e.target.closest&&e.target.closest('[data-nx]'); if(!b||(S.view!=='colaem'&&S.view!=='cola2')) return; e.preventDefault(); const [dx,dy]=b.dataset.nx.split(',').map(Number); nudge(dx,dy); stop(); dl=setTimeout(()=>{ rep=setInterval(()=>nudge(dx*2,dy*2),70); },380); });
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>document.addEventListener(ev,e=>{ if(e.target.closest&&e.target.closest('[data-nx]')||ev!=='pointerleave') stop(); }));
  document.addEventListener('input',e=>{ const r=e.target.closest&&e.target.closest('[data-sl]'); if(!r||(S.view!=='colaem'&&S.view!=='cola2')) return; const it=C.items[C.sel]; if(!it) return; if(r.dataset.sl==='s') it.s=(+r.value)/100; else it.r=+r.value; paint(C.sel); const a=$('#ced-sv'), b=$('#ced-rv'); if(a) a.textContent=Math.round(it.s*100)+'%'; if(b) b.textContent=Math.round(it.r)+'°'; });
  document.addEventListener('change',e=>{ if(e.target.closest&&e.target.closest('[data-sl]')) save(); }); }
document.addEventListener('click',e=>{ if(S.view!=='colaem'&&S.view!=='cola2') return; const t=e.target.closest('[data-add],[data-ct],[data-cc],[data-kc],[data-tc],[data-tf],[data-cw],[data-ca]'); if(!t) return;
  if(t.dataset.cw){ C.who=t.dataset.cw; render(); return; }
  if(t.dataset.ct){ C.tab=t.dataset.ct; tray(); return; }
  if(t.dataset.cc){ C.gc=t.dataset.cc; tray(); return; }
  if(t.dataset.kc!=null){ C.kc=t.dataset.kc; tray(); return; }
  if(t.dataset.tc){ C.tx=($("#cola-txt")||{}).value||''; C.tc=t.dataset.tc; tray(); return; }
  if(t.dataset.tf){ C.tx=($("#cola-txt")||{}).value||''; C.tf=t.dataset.tf; tray(); return; }
  if(t.dataset.add){ const a=t.dataset.add; const isG=a[0]==='g'; const P=C.at||(window.__colaCenter&&window.__colaCenter())||{x:.5,y:.4}; C.items.push({a,x:Math.max(0,Math.min(1,P.x+(Math.random()-.5)*.02)),y:Math.max(0,Math.min(1,P.y+(Math.random()-.5)*.02)),s:isG?.09:a[0]==='e'?.12:.16,r:Math.round((Math.random()-.5)*30),by:S.me,at:new Date().toISOString()}); commitSel(); C.sel=C.items.length-1; C.snap={i:C.sel,it:null,isNew:true}; C.at=null; stage(); save(); const sh=$('#cola-sheet'); if(sh) sh.hidden=true; try{ navigator.vibrate&&navigator.vibrate(15); }catch(_){} const n=$(".cname"); if(n) n.textContent=(C.who!==S.me?nameOf(C.who):'você')+' · '+C.items.length+' coisinhas'; return; }
  const it=C.items[C.sel]; const A=t.dataset.ca;
  if(A==='clear'){ if(!confirm('tirar todas as coisinhas?')) return; C.items=[]; C.sel=-1; stage(); save(); return; }
  if(A==='open'){ const sh=$('#cola-sheet'); if(sh){ sh.hidden=false; } return; }
  if(A==='ok'){ commitSel(); C.sel=-1; stage(); return; }
  if(A==='cancel'){ cancelSel(); stage(); const n=$(".cname"); if(n) n.textContent=(C.who!==S.me?nameOf(C.who):'você')+' · '+C.items.length+' coisinha'+(C.items.length===1?'':'s'); return; }
  if(A==='zoomto'){ const cur=C.items[C.sel]; if(cur) window.dispatchEvent(new CustomEvent('bele-cola-zoom',{detail:{x:cur.x*100,y:cur.y*100,z:3.4}})); return; }
  if(A==='close'){ const sh=$('#cola-sheet'); if(sh) sh.hidden=true; return; }
  if(A==='foto'){ foto(); return; }
  if(A==='txt'){ const v=(($("#cola-txt")||{}).value||'').trim().slice(0,40); if(!v){ toast('escreve alguma coisa primeiro'); return; } C.tx=''; C.items.push({a:'t|'+encodeURIComponent(v).replace(/\|/g,'%7C')+'|'+(C.tc||TCOL[0][0])+'|'+(C.tf||'m'),x:(C.at||{x:.5}).x,y:(C.at||{y:.4}).y,s:.3,r:Math.round((Math.random()-.5)*16),by:S.me,at:new Date().toISOString()}); C.sel=C.items.length-1; stage(); save(); tray(); { const sh=$('#cola-sheet'); if(sh) sh.hidden=true; } return; }
  if(!it) return;
  if(A==='m') it.s=Math.max(.03,it.s/1.18); if(A==='p') it.s=Math.min(.8,it.s*1.18); if(A==='rl') it.r=(it.r||0)-15; if(A==='rr') it.r=(it.r||0)+15;
  if(A==='front'){ C.items.splice(C.sel,1); C.items.push(it); if(C.snap) C.snap.i=C.items.length-1; C.sel=C.items.length-1; }
  if(A==='del'){ C.items.splice(C.sel,1); C.sel=-1; C.snap=null; }
  stage(); save(); });
async function foto(){ const st=$("#cola-stage"); const cv=$("#cola-cv"); const W=640,H=800; const o=document.createElement('canvas'); o.width=W; o.height=H; const g=o.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(cv,0,0,W,H);
  for(const it of C.items){ const n=st.querySelector('.cit[data-i="'+C.items.indexOf(it)+'"]'); if(!n) continue; const svg=n.querySelector('svg'); const w=it.s*W; g.save(); g.translate(it.x*W,it.y*H); g.rotate((it.r||0)*Math.PI/180);
    if(svg){ const im=new Image(); await new Promise(r=>{ im.onload=r; im.onerror=r; im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML); }); const ar=(svg.viewBox&&svg.viewBox.baseVal&&svg.viewBox.baseVal.width)?svg.viewBox.baseVal.height/svg.viewBox.baseVal.width:1; g.drawImage(im,-w/2,-w*ar/2,w,w*ar); }
    else if(it.a[0]==='t'){ const q=it.a.split('|'); const f=q[3]||'m'; g.font=(f==='c'?'900 ':f==='s'?'italic 700 ':'800 ')+(w*.42)+'px '+(f==='s'?'Georgia,serif':f==='c'?'Impact,Arial Black,sans-serif':'"Comic Sans MS","Marker Felt",cursive'); g.textAlign='center'; g.textBaseline='middle'; g.lineWidth=w*.06; g.strokeStyle='#fff'; const tx=decodeURIComponent(q[1]); g.strokeText(tx,0,0); g.fillStyle=q[2]||'#ff5fa2'; g.fillText(tx,0,0); }
    else { g.font=(w*.8)+'px serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(it.a.split('|')[1],0,0); } g.restore(); }
  o.toBlob(b=>{ const u=URL.createObjectURL(b); const l=document.createElement('a'); l.href=u; l.download='cola-em-mim.png'; document.body.append(l); l.click(); l.remove(); toast('foto salva 📸'); },'image/png'); }
/* aviso quando a outra cola algo em você */
let mine=-1; setInterval(()=>{ if(!S.me) return; const st=S.games[key(S.me)]; const n=st&&st.items?st.items.length:null; if(n==null) return; if(mine>=0&&n>mine){ const last=st.items[st.items.length-1]; if(last&&last.by&&last.by!==S.me){ toast((nameOf(last.by)||'ela')+' colou '+(last.a.split('|')[0]==='e'?last.a.split('|')[1]:'💎')+' em você · toca em “cola em mim”'); try{ navigator.vibrate&&navigator.vibrate([40,30,40]); }catch(_){} } } mine=n;
  if((S.view==='colaem'||S.view==='cola2')&&C.who&&!C.drag){ const s2=S.games[key(C.who)]; const sig=JSON.stringify((s2&&s2.items)||[]); if(sig!==C.sig&&s2){ C.items=JSON.parse(sig); C.sig=sig; stage(); } } },1500);
const w=setInterval(()=>{ if(S.me&&S.members.length){ clearInterval(w); sb.from('games').select('*').eq('id',key(S.me)).maybeSingle().then(({data})=>{ S.games[key(S.me)]=(data&&data.state)||{items:[]}; mine=((data&&data.state&&data.state.items)||[]).length; }); } },600);
window.B.LOADERS.colaem=render; PARENT.colaem='nos';
const _go=go; go=function(v){ _go(v); if(v==='colaem'&&window.B.loaded.colaem) render(); }; window.B.go=go;
})();
