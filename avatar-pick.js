/* ======== BELE · avatar-pick: seletor de acessórios e roupas com prévia real no seu avatar + esconder o que não usa ========
   Carregado depois do avatar-ui.js. Troca os painéis "acess" e "roupa". Esconder = só some da lista (não mexe no visual que já tá montado). */
(function(){
"use strict";
const B=window.B; if(!B||!window.AVUI||!window.AVE) return; const {S,sb}=B; const U=window.AVUI;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const grp=(t,h)=>'<div class="avg"><div class="label">'+t+'</div>'+h+'</div>';

/* ---------- itens escondidos (neste aparelho + guardado no banco pra acompanhar) ---------- */
const HK=()=>'bele_avhide_'+(S.me||'x');
let HID=null, showHid=false, syncT=0;
function hid(){ if(HID) return HID; try{ HID=JSON.parse(localStorage.getItem(HK())||'null'); }catch(e){} if(!HID||typeof HID!=='object') HID={}; return HID; }
function isHid(kind,k){ return !!(hid()[kind]||[]).includes(k); }
function setHid(kind,k,on){ const h=hid(); const a=h[kind]=h[kind]||[]; const i=a.indexOf(k); if(on&&i<0) a.push(k); if(!on&&i>=0) a.splice(i,1); try{ localStorage.setItem(HK(),JSON.stringify(h)); }catch(e){}
  clearTimeout(syncT); syncT=setTimeout(()=>{ try{ if(sb&&S.me) sb.from('games').upsert({id:'avhide_'+S.me,state:h,updated_at:new Date().toISOString()}).then(()=>{},()=>{}); }catch(e){} },900); }
(async function loadRemote(){ const w=setInterval(async()=>{ if(!(S.me&&sb)) return; clearInterval(w); try{ const {data}=await sb.from('games').select('*').eq('id','avhide_'+S.me).maybeSingle(); if(data&&data.state&&typeof data.state==='object'){ const loc=hid(); const m={}; new Set([...Object.keys(loc),...Object.keys(data.state)]).forEach(k=>{ m[k]=[...new Set([...(loc[k]||[]),...(data.state[k]||[])])]; }); HID=m; try{ localStorage.setItem(HK(),JSON.stringify(m)); }catch(e){} } }catch(e){} },500); })();

/* ---------- categorias de acessórios ---------- */
const CATS=[
 ['cabeca','cabeça',['boina','bone','gorro','chapeu','cowboy','coroa','orelhas','tiara','flor','bandana','laco','presilhas'],[8,0,32,34]],
 ['rosto','rosto e orelha',['redondos','escuros','gatinho','oculosgrandes','oculoscoracao','argolas','brincoestrela','perolinha','septo','piercing'],[10,6,28,24]],
 ['som','fones e tech',['fones','fonefio','airpods','camera','kindle','celular','batonmao','microfone','ipad','notebook'],[6,4,40,54]],
 ['pescoco','pescoço',['colar','choker','gargantilha','perolas','corrente','cachecol','gravata'],[10,20,28,28]],
 ['corpo','corpo e roupa',['suspensorio','cinto','pulseiras','luvas','relogio','meias','tatuagem'],[4,26,40,46]],
 ['mao','pra segurar',['baquetas','livro','skate','guitarra','buque','caneca','garrafa','batata','lapis','caneta','estojo','papeis'],[0,22,48,50]],
 ['levar','bolsas e pets',['mochila','bolsa','pochete','ecobag','shoulder','mala','cachorro'],[0,22,48,58]]
];
const ZONE={}; CATS.forEach(c=>c[2].forEach(k=>ZONE[k]=c[3]));
const catOf=k=>{ const c=CATS.find(x=>x[2].includes(k)); return c?c[0]:'outros'; };
U.pickGrp=U.pickGrp||{};

function tilesAcc(L){
  const list=AVO.acc; const names=Object.fromEntries(list); const worn=k=>!!(L.acc&&L.acc[k]);
  const gs=CATS.map(([id,label,keys])=>({id,label,keys:keys.filter(k=>names[k])}));
  const used=new Set(CATS.flatMap(c=>c[2])); const rest=list.map(x=>x[0]).filter(k=>!used.has(k)); if(rest.length) gs.push({id:'outros',label:'outros',keys:rest});
  const vis=k=>showHid?true:(!isHid('acc',k)||worn(k));
  const gl=gs.map(g=>Object.assign({},g,{show:g.keys.filter(vis)})).filter(g=>g.show.length||showHid);
  let cg=U.pickGrp.acc; if(!gl.some(g=>g.id===cg)) cg=(gl.find(g=>g.show.some(worn))||gl[0]||{id:'cabeca'}).id; U.pickGrp.acc=cg;
  const g=gl.find(x=>x.id===cg)||gl[0]; if(!g) return '<p class="muted">nenhum acessório visível. toca em “mostrar escondidos” pra trazer de volta.</p>';
  const nWorn=Object.keys(L.acc||{}).filter(k=>L.acc[k]).length;
  const bar='<div class="avc avgbar">'+gl.map(x=>{const n=x.keys.filter(worn).length;return '<button type="button" data-avgrp2="acc:'+x.id+'" aria-pressed="'+(x.id===cg)+'">'+x.label+(n?' <b>'+n+'</b>':'')+'</button>'}).join('')+'</div>';
  const z=ZONE[g.keys[0]]||[8,0,32,34]; const cw=92, ch=Math.round(cw*(z[3]/z[2]));
  const tiles=g.show.map(k=>{ const h=isHid('acc',k);
    return '<div class="avtw'+(h?' dim':'')+'"><button type="button" class="avtile acc" data-avacc="'+k+'" aria-pressed="'+worn(k)+'"><canvas class="px" data-avpv="'+k+'" width="'+(z[2]*3)+'" height="'+(z[3]*3)+'" style="width:'+cw+'px;height:'+ch+'px"></canvas><span>'+esc(names[k])+'</span></button>'
      +'<i class="avtx" data-avhide="acc:'+k+'" role="button" aria-label="'+(h?'trazer de volta ':'esconder ')+esc(names[k])+'" title="'+(h?'trazer de volta':'esconder da lista')+'">'+(h?'↩':'×')+'</i></div>'; }).join('');
  const nHid=(hid().acc||[]).length;
  return '<p class="muted avnote">'+(nWorn?nWorn+' ligado'+(nWorn>1?'s':''):'nenhum ligado')+' · toca pra ligar/desligar · o <b>×</b> esconde da lista (não apaga o seu visual)</p>'+bar
    +'<div class="avcar"><button type="button" class="avarr" data-avarr="-1" data-for="acc" aria-label="anterior">‹</button><div class="avstrip avgrid" data-strip="acc">'+tiles+'</div><button type="button" class="avarr" data-avarr="1" data-for="acc" aria-label="próximo">›</button></div>'
    +(nHid||showHid?'<div class="avc" style="margin-top:8px"><button type="button" data-avshowhid="1">'+(showHid?'✓ voltar pra lista limpa':'mostrar escondidos ('+nHid+')')+'</button>'+(showHid&&nHid?'<button type="button" data-avrestore="acc">trazer todos de volta</button>':'')+'</div>':'')
    +(nWorn?'<div class="avc" style="margin-top:8px"><button type="button" class="avdanger" data-avclearacc="1">tirar todos os acessórios</button></div>':''); }

/* ---------- roupa: peças com prévia ---------- */
const PARTS=[['top','parte de cima',[6,24,36,34],'topC','topCX'],['outer','por cima',[6,24,36,34],'outerC','outerCX'],['bottom','parte de baixo',[8,44,32,36],'bottomC','bottomCX']];
function tilesPart(L,kind){ const p=PARTS.find(x=>x[0]===kind); const list=AVO[kind]; const cur=L[kind]; const z=p[2];
  const vis=v=>v==='nada'||v===cur||showHid||!isHid(kind,v);
  const items=list.filter(x=>vis(x[0])); const cw=84, ch=Math.round(cw*(z[3]/z[2]));
  const tiles=items.map(([v,l])=>{ const h=isHid(kind,v);
    return '<div class="avtw'+(h?' dim':'')+'"><button type="button" class="avtile part" data-avk="'+kind+'" data-avv="'+v+'" aria-pressed="'+(cur===v)+'"><canvas class="px" data-avpp="'+kind+'" data-v="'+v+'" width="'+(z[2]*3)+'" height="'+(z[3]*3)+'" style="width:'+cw+'px;height:'+ch+'px"></canvas><span>'+esc(l)+'</span></button>'
      +(v==='nada'||v===cur?'':'<i class="avtx" data-avhide="'+kind+':'+v+'" role="button" aria-label="'+(h?'trazer de volta':'esconder')+'">'+(h?'↩':'×')+'</i>')+'</div>'; }).join('');
  return '<div class="avcar"><button type="button" class="avarr" data-avarr="-1" data-for="p'+kind+'" aria-label="anterior">‹</button><div class="avstrip avgrid" data-strip="p'+kind+'">'+tiles+'</div><button type="button" class="avarr" data-avarr="1" data-for="p'+kind+'" aria-label="próximo">›</button></div>'; }

const prevPanel=U.panel;
U.panel=function(t,L,E,orig){
  if(L&&t==='cena'){ const tiles=(AVO.scenes||[]).map(([v,l])=>'<div class="avtw"><button type="button" class="avtile" data-avk="scene" data-avv="'+v+'" aria-pressed="'+(String(L.scene||'')===String(v))+'"><canvas class="px" data-avsc="'+v+'" width="64" height="80"></canvas><span>'+esc(l)+'</span></button></div>').join('');
    return grp('cenário',tiles?'<div class="avgrid2">'+tiles+'</div>':'')+(L.scene==='liso'?grp('cor do fundo',E.sws('plainC',AVO.plain)):'')+'<div class="avg"><button type="button" class="btn hot block" data-avfoto="1">📸 foto no cenário com amigos</button></div>'; }
  if(L&&t==='acess') return grp('acessórios',tilesAcc(L));
  if(L&&t==='roupa'){
    const idx=(k,xk,list)=>{ const hx=v=>/^#[0-9a-f]{6}$/i.test(v||''); const custom=hx(L[xk]); return '<div class="avsw">'+list.map((c,i)=>'<button type="button" data-avk="'+k+'" data-avv="'+i+'" data-num="1" data-avclr="'+xk+'" style="background:'+c[1]+'" aria-label="'+esc(c[0])+'" aria-pressed="'+(!custom&&L[k]===i)+'"></button>').join('')+'<label class="avcp'+(custom?' on':'')+'" style="--c:'+(custom?L[xk]:'#888')+'" title="cor livre"><input type="color" data-avxc="'+xk+'" value="'+(custom?L[xk]:'#ff5fa2')+'" aria-label="escolher cor livre"></label></div>'; };
    const nHid=PARTS.reduce((n,p)=>n+(hid()[p[0]]||[]).length,0);
    return grp('parte de cima',tilesPart(L,'top'))+grp('cor da peça',idx('topC','topCX',AVO.cloth))
      +grp('por cima',tilesPart(L,'outer'))+(L.outer!=='nada'?grp('cor de cima',idx('outerC','outerCX',AVO.cloth)):'')
      +grp('parte de baixo',tilesPart(L,'bottom'))+grp('cor',idx('bottomC','bottomCX',AVO.cloth))
      +(nHid||showHid?'<div class="avc" style="margin-top:8px"><button type="button" data-avshowhid="1">'+(showHid?'✓ voltar pra lista limpa':'mostrar escondidos ('+nHid+')')+'</button></div>':'')
      +'<p class="muted avnote">o <b>×</b> esconde a peça da lista. camiseta com estampa, boné e tênis personalizados: aba <b>ateliê</b>.</p>'; }
  return prevPanel(t,L,E,orig); };

/* ---------- desenho das prévias (no próprio avatar) ---------- */
const prevAfter=U.after;
U.after=function(){ try{ prevAfter&&prevAfter(); }catch(e){ console.error(e); }
  const E=window.AVE; if(!E||!E.AVS.draft) return; const L=E.AVS.draft;
  document.querySelectorAll('canvas[data-avico]:not([data-done])').forEach(c=>{ c.dataset.done=1; try{ const pr=(L.fx&&L.fx.print)||{}; const col=/^#[0-9a-f]{6}$/i.test(pr.color||'')?pr.color:'#f4efe6'; const g=c.getContext('2d'); g.clearRect(0,0,9,9); AVV2.drawIcon9((x,y,w,h,cc)=>{g.fillStyle=cc;g.fillRect(x,y,w,h)},c.dataset.avico,0,0,col,1); }catch(e){} });
  document.querySelectorAll('canvas[data-avsc]:not([data-done])').forEach(c=>{ c.dataset.done=1; try{ const g=c.getContext('2d'); g.imageSmoothingEnabled=false; const id=c.dataset.avsc; const LL=Object.assign({},L,{scene:id,_blink:0}); if(id==='liso'){ g.fillStyle=(AVO.plain&&AVO.plain[L.plainC||0])||'#48151F'; g.fillRect(0,0,64,80); } else AVV2.drawSceneWide(g,64,80,LL); g.drawImage(avDrawChar(Object.assign({},L,{_blink:0})),8,0); }catch(e){} });
  const cs=[...document.querySelectorAll('canvas[data-avpv]:not([data-done]),canvas[data-avpp]:not([data-done])')]; let i=0;
  (function step(){ const t0=performance.now(); while(i<cs.length&&performance.now()-t0<10){ const c=cs[i++]; c.dataset.done=1;
      try{ let LL, z;
        if(c.dataset.avpv){ const k=c.dataset.avpv; LL=Object.assign({},L,{acc:Object.assign({},L.acc||{},{[k]:true}),_blink:0}); z=ZONE[k]||[8,0,32,34];
          if(k==='fones'||k==='boina'||k==='bone'){ LL.acc=Object.assign({},LL.acc); if(k==='fones'){ delete LL.acc.boina; delete LL.acc.bone; } else delete LL.acc.fones; } }
        else { const k=c.dataset.avpp; LL=Object.assign({},L,{[k]:c.dataset.v,_blink:0}); z=PARTS.find(x=>x[0]===k)[2]; }
        const src=avDrawChar(LL); const g=c.getContext('2d'); g.imageSmoothingEnabled=false; g.clearRect(0,0,c.width,c.height);
        const bg=g.createLinearGradient(0,0,0,c.height); bg.addColorStop(0,'#3a2236'); bg.addColorStop(1,'#241420'); g.fillStyle=bg; g.fillRect(0,0,c.width,c.height);
        g.drawImage(src,z[0],z[1],z[2],z[3],0,0,c.width,c.height);
      }catch(e){} }
    if(i<cs.length) requestAnimationFrame(step); })(); };

/* ---------- cliques ---------- */
function redo(){ const m=document.querySelector('#main'); const y=m?m.scrollTop:0; const st=[...document.querySelectorAll('.avstrip')].map(s=>[s.dataset.strip,s.scrollLeft]); window.AVE.render(); if(m) m.scrollTop=y; st.forEach(([n,x])=>{ const s=document.querySelector('[data-strip="'+n+'"]'); if(s) s.scrollLeft=x; }); }
document.addEventListener('click',e=>{ if(!(S.view==='avatar')) return; const E=window.AVE; if(!E) return; const L=E.AVS.draft;
  const t=e.target.closest('[data-avhide],[data-avgrp2],[data-avshowhid],[data-avrestore],[data-avclearacc]'); if(!t) return; e.stopPropagation(); e.preventDefault();
  if(t.dataset.avhide){ const [kind,k]=t.dataset.avhide.split(':'); setHid(kind,k,!isHid(kind,k)); redo(); return; }
  if(t.dataset.avgrp2){ const [k,g]=t.dataset.avgrp2.split(':'); U.pickGrp[k]=g; redo(); return; }
  if(t.dataset.avshowhid){ showHid=!showHid; redo(); return; }
  if(t.dataset.avrestore){ hid()[t.dataset.avrestore]=[]; setHid(t.dataset.avrestore,'__',false); showHid=false; redo(); return; }
  if(t.dataset.avclearacc&&L){ E.push(); L.acc={}; delete L.capX; redo(); return; } },true);
})();
