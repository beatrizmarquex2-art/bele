/* ======== BELE · avatar-foto: "foto no cenário" com até 3 pessoas (vocês e amigos) + seletor de cenário com prévia ========= */
(function(){
"use strict";
const B=window.B; if(!B||!window.AVV2||!window.AVE) return; const {S,$,el,toast}=B;
const V=window.AVV2;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const first=u=>((B.nameOf&&B.nameOf(u))||'ela').split(' ')[0];
const F={open:false,scene:'parque',sel:[],frame:true,pop:null};

/* ---------- quem pode sair na foto ---------- */
function people(){ const out=[]; const L=window.BeleLook;
  [S.me,S.partner].filter(Boolean).forEach(u=>{ let look=null; try{ look=(L&&L.get)?L.get(u):null; }catch(e){} out.push({id:'u:'+u,name:u===S.me?'eu':first(u),look}); });
  const list=((S.games.pessoas||{}).list)||[]; list.forEach(p=>{ out.push({id:'p:'+p.id,name:p.name||'amigo',look:p.look||null,emoji:p.emoji}); });
  return out; }
function sprite(p){ try{ if(window.BeleLook&&BeleLook.charOf) return BeleLook.charOf(p.look||null); }catch(e){} return avDrawChar(AVE.norm(p.look||null)); }

/* ---------- monta a foto ---------- */
function compose(sel,sceneId,frame,opt){
  const n=Math.max(1,sel.length); const W=n===1?64:(n===2?104:150), H=80;
  const sc=document.createElement('canvas'); sc.width=W; sc.height=H; const g=sc.getContext('2d'); g.imageSmoothingEnabled=false;
  const Lsc=Object.assign({},AVE.norm(null),{scene:sceneId,plainC:0}); try{ V.drawSceneWide(g,W,H,Lsc); }catch(e){ g.fillStyle='#48151F'; g.fillRect(0,0,W,H); }
  const cs=sel.map(sprite);
  /* personagens: espalhados, o do meio um tiquinho mais à frente */
  const order=cs.map((c,i)=>i).sort((a,b)=>Math.abs(a-(n-1)/2)>Math.abs(b-(n-1)/2)?-1:1);
  order.forEach(i=>{ const cx=Math.round(W*(i+1)/(n+1)); const dy=(n===3&&i===1)?0:(n>1?1:0); g.save(); g.fillStyle='rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(cx,78,15,2.4,0,0,7); g.fill(); g.restore(); g.drawImage(cs[i],Math.round(cx-24),dy); });
  if(!frame) return sc;
  const P=5,Bm=18; const out=document.createElement('canvas'); out.width=W+P*2; out.height=H+P+Bm; const o=out.getContext('2d'); o.imageSmoothingEnabled=false;
  o.fillStyle='#f6efe6'; o.fillRect(0,0,out.width,out.height); o.fillStyle='rgba(0,0,0,.08)'; o.fillRect(0,out.height-1,out.width,1);
  o.drawImage(sc,P,P);
  if(window.AVX&&AVX.pixText&&opt&&opt.cap){ const F2={P:(pts,c)=>{ o.fillStyle=c; pts.forEach(([x,y])=>o.fillRect(x,y,1,1)); },R:(x,y,w,h,c)=>{ o.fillStyle=c; o.fillRect(x,y,w,h); }}; try{ AVX.pixText(F2,String(opt.cap).slice(0,24),P+1,H+P+6,'#6a5560'); }catch(e){} }
  /* coraçãozinho */ o.fillStyle='#e0508a'; [[0,0],[2,0],[-1,1],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[1,3]].forEach(([x,y])=>o.fillRect(out.width-P-8+x+1,H+P+5+y,1,1));
  return out; }
function exportCanvas(){ const src=compose(F.sel.map(id=>people().find(p=>p.id===id)).filter(Boolean),F.scene,F.frame,{cap:F.cap}); const k=src.width>140?6:8; const c=document.createElement('canvas'); c.width=src.width*k; c.height=src.height*k; const g=c.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(src,0,0,c.width,c.height); return c; }

/* ---------- interface ---------- */
function css(){ if($('#fotoCss')) return; const s=document.createElement('style'); s.id='fotoCss'; s.textContent=`
#fotoOv{position:fixed;inset:0;z-index:95;background:rgba(10,4,12,.92);display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px calc(env(safe-area-inset-bottom,0px) + 10px);overflow-y:auto;gap:8px}
#fotoOv .fh{display:flex;align-items:center;justify-content:space-between;gap:8px}#fotoOv .fh b{font-size:17px}
#fotoOv .fprev{background:#241420;border:3px solid var(--pink2,#ff8fab);box-shadow:4px 4px 0 var(--deep,#000);display:flex;justify-content:center;padding:8px;min-height:160px}
#fotoOv canvas.fp{image-rendering:pixelated;max-width:100%;max-height:44vh;height:auto}
#fotoOv .fsec{font-size:12px;color:var(--dim,#c9a9b8);text-transform:uppercase;letter-spacing:.08em;margin-top:2px}
#fotoOv .fstrip{display:flex;gap:8px;overflow-x:auto;padding:3px 2px 8px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}
#fotoOv .fp-p{flex:0 0 auto;width:74px;border:2px solid var(--line,#4a3555);background:var(--black,#120c18);padding:4px;display:flex;flex-direction:column;align-items:center;gap:3px;position:relative;font-size:11px}
#fotoOv .fp-p canvas{width:58px;height:76px;image-rendering:pixelated;background:#2e1824}
#fotoOv .fp-p[aria-pressed="true"]{border-color:var(--pink,#ff5fa2);background:var(--panel2,#3a2848)}
#fotoOv .fp-p .nn{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:var(--pink,#ff5fa2);color:#000;font-size:11px;font-weight:700;display:none;align-items:center;justify-content:center}
#fotoOv .fp-p[aria-pressed="true"] .nn{display:flex}
#fotoOv .fs-s{flex:0 0 auto;width:76px;border:2px solid var(--line,#4a3555);background:var(--black,#120c18);padding:3px;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10.5px;line-height:1.1;text-align:center}
#fotoOv .fs-s canvas{width:66px;height:66px;image-rendering:pixelated;object-fit:cover}
#fotoOv .fs-s[aria-pressed="true"]{border-color:var(--pink,#ff5fa2);background:var(--panel2,#3a2848)}
#fotoOv .frow{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#fotoOv input.fcap{flex:1;min-width:120px;font-size:16px;padding:8px;background:var(--panel,#2a1c33);color:inherit;border:2px solid var(--line,#4a3555)}
`; document.head.append(s); }

function thumbScene(id){ const t=document.createElement('canvas'); t.width=64; t.height=80; const g=t.getContext('2d'); try{ V.drawSceneWide(g,64,80,Object.assign({},AVE.norm(null),{scene:id})); }catch(e){} const c=document.createElement('canvas'); c.width=44; c.height=44; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(t,0,16,64,48,0,0,44,44); return c; }

function render(){ const ov=$('#fotoOv'); if(!ov) return; const ppl=people();
  F.sel=F.sel.filter(id=>ppl.some(p=>p.id===id));
  ov.innerHTML='';
  const hd=el('div','fh'); hd.append(el('b',null,'📸 foto no cenário')); const x=el('button','btn sm','✕ fechar'); x.onclick=close; hd.append(x); ov.append(hd);
  const pv=el('div','fprev'); const cv=document.createElement('canvas'); cv.className='fp'; pv.append(cv); ov.append(pv);
  const draw=()=>{ const sel=F.sel.map(id=>ppl.find(p=>p.id===id)).filter(Boolean); const out=compose(sel.length?sel:[ppl[0]].filter(Boolean),F.scene,F.frame,{cap:F.cap}); cv.width=out.width; cv.height=out.height; const g=cv.getContext('2d'); g.drawImage(out,0,0); const k=Math.max(2,Math.floor(Math.min(window.innerWidth-60,420)/out.width)); cv.style.width=(out.width*k)+'px'; };
  ov.append(el('div','fsec','quem sai na foto · toca até 3 (a ordem é da esquerda pra direita)'));
  const ps=el('div','fstrip'); ppl.forEach(p=>{ const b=el('button','fp-p'); b.type='button'; const n=F.sel.indexOf(p.id); b.setAttribute('aria-pressed',String(n>=0)); const c=document.createElement('canvas'); c.width=48; c.height=80; const sp=sprite(p); c.getContext('2d').drawImage(sp,0,0); b.append(c); const nn=el('i','nn',String(n+1)); b.append(nn); b.append(el('span',null,p.name));
    b.onclick=()=>{ const i=F.sel.indexOf(p.id); if(i>=0) F.sel.splice(i,1); else { if(F.sel.length>=3){ toast('máximo 3 pessoas na foto'); return; } F.sel.push(p.id); } render(); }; ps.append(b); }); ov.append(ps);
  ov.append(el('div','fsec','cenário'));
  const ss=el('div','fstrip'); (AVO.scenes||[]).filter(s=>s[0]!=='liso').forEach(([id,nm])=>{ const b=el('button','fs-s'); b.type='button'; b.setAttribute('aria-pressed',String(F.scene===id)); b.append(thumbScene(id)); b.append(el('span',null,nm)); b.onclick=()=>{ F.scene=id; [...ss.children].forEach(c=>c.setAttribute('aria-pressed','false')); b.setAttribute('aria-pressed','true'); draw(); }; ss.append(b); }); ov.append(ss);
  const fr=el('div','frow'); const mb=el('button','btn sm',F.frame?'🖼 moldura: polaroide':'🖼 moldura: sem'); mb.onclick=()=>{ F.frame=!F.frame; mb.textContent=F.frame?'🖼 moldura: polaroide':'🖼 moldura: sem'; draw(); }; fr.append(mb);
  const ci=document.createElement('input'); ci.className='fcap'; ci.maxLength=24; ci.placeholder='legenda (opcional, só na polaroide)'; ci.value=F.cap||''; ci.oninput=()=>{ F.cap=ci.value.replace(/[^A-Za-z0-9!+\- ]/g,'').toUpperCase(); draw(); }; fr.append(ci); ov.append(fr);
  const act=el('div','frow'); const dl=el('button','btn hot','⬇ baixar foto'); dl.onclick=()=>{ if(!F.sel.length) return toast('escolhe pelo menos 1 pessoa'); exportCanvas().toBlob(b=>{ if(!b) return toast('não consegui gerar a foto'); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='foto-bele.png'; document.body.append(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500); toast('foto salva 💗'); }); }; act.append(dl);
  if(navigator.share){ const sh=el('button','btn','↗ compartilhar'); sh.onclick=()=>{ if(!F.sel.length) return toast('escolhe pelo menos 1 pessoa'); exportCanvas().toBlob(async b=>{ if(!b) return; try{ const f=new File([b],'foto-bele.png',{type:'image/png'}); if(navigator.canShare&&navigator.canShare({files:[f]})) await navigator.share({files:[f],title:'foto no cenário'}); else toast('seu aparelho não compartilha arquivo, baixa a foto'); }catch(e){} }); }; act.append(sh); }
  ov.append(act);
  draw(); }
function close(){ const o=$('#fotoOv'); if(o) o.remove(); document.documentElement.style.overflow=''; F.open=false; }
function open(pre){ css(); if($('#fotoOv')) $('#fotoOv').remove(); const ov=el('div'); ov.id='fotoOv'; document.body.append(ov); F.open=true; document.documentElement.style.overflow='hidden';
  if(pre&&pre.scene) F.scene=pre.scene; if(!F.sel.length){ F.sel=['u:'+S.me]; if(S.partner) F.sel.push('u:'+S.partner); }
  render(); }
V.openFoto=open;

/* ---------- ganchos: pessoas e aba cenário do editor ---------- */
function btnHtml(){ return '<button type="button" class="btn hot block" data-avfoto="1" style="margin:6px 0">📸 foto no cenário com amigos</button>'; }
new MutationObserver(()=>{ const b=$('#pessoas-body'); if(b&&!b.querySelector('[data-avfoto]')&&b.children.length){ const w=document.createElement('div'); w.innerHTML=btnHtml(); b.prepend(w.firstChild); } }).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-avfoto]'); if(!t) return; e.preventDefault(); e.stopPropagation(); const L=window.AVE&&AVE.AVS&&AVE.AVS.draft; open(L&&L.scene&&L.scene!=='liso'?{scene:L.scene}:null); },true);
V.fotoBtnHtml=btnHtml;
})();
