/* ======== BELE · avatar-bele-plus: risco na sobrancelha, piercing de sobrancelha e de boca, brincos extras ========
   Carregar DEPOIS do avatar-props.js e ANTES do cenas-core.js. Só adiciona: não muda nenhum arquivo nem nenhum visual que já existe.
   Campos novos no visual: scar, pBrow, pLip, pCol/pColX, ear, earC/earCX. Se não tiver nenhum, o desenho sai idêntico ao de antes. */
(function(){
"use strict";
if(typeof avDrawChar!=='function'||window.AVPLUS) return;
const hx=h=>typeof h==='string'&&/^#[0-9a-f]{6}$/i.test(h);
const sh=(h,a)=>{ try{ return avShade(h,a); }catch(e){ return h; } };
const SIDES=[['','sem'],['esq','esquerda'],['dir','direita'],['ambas','as duas']];
const LIPS=[['','sem'],['labret','labret'],['argola','argola'],['snake','snakebite'],['medusa','medusa']];
const EARS=[['','sem'],['gota','gota'],['cristal','cristal'],['trio','3 argolinhas'],['argolag','argola grande']];
const METAL=[['Prata','#d9d9d9'],['Ouro','#e8c07a'],['Rosé','#e0a890'],['Preto','#2a2a2e'],['Bronze','#b07a3a'],['Vinho','#7a1020']];
window.AVPLUS={SIDES,LIPS,EARS,METAL};

const has=L=>!!(L&&(L.scar||L.pBrow||L.pLip||L.ear));
const skinOf=L=>{ try{ return AVX.color(L,'skin','skinX',AVO.skins); }catch(e){ try{ return AVO.skins[L.skin]; }catch(_){ return '#dca681'; } } };
const on=(v,s)=>v==='ambas'||v===s;      /* s: 'esq' (esquerda da tela) ou 'dir' */

function draw(L){
  const c=document.createElement('canvas'); c.width=48; c.height=80; const g=c.getContext('2d');
  const P=(pts,col)=>{ g.fillStyle=col; pts.forEach(([x,y])=>g.fillRect(x,y,1,1)); };
  const both=(pts,col,s)=>P(s==='esq'?pts:pts.map(([x,y])=>[47-x,y]),col);   /* desenha o lado esquerdo e espelha pro direito */
  const skin=skinOf(L);
  const pc=hx(L.pColX)?L.pColX:(hx(L.pCol)?L.pCol:'#d9d9d9'), pd=sh(pc,-.45);
  const ec=hx(L.earCX)?L.earCX:(hx(L.earC)?L.earC:'#d9d9d9'), ed=sh(ec,-.4), el=sh(ec,.35);
  /* risco na sobrancelha: corta a sobrancelha com um traço da cor da pele */
  ['esq','dir'].forEach(s=>{ if(!on(L.scar,s)) return;
    both([[20,13],[20,14]],skin,s); both([[20,15]],sh(skin,.3),s); both([[20,12]],sh(skin,.22),s); });
  /* piercing na sobrancelha: bolinha em cima, pino no meio, bolinha embaixo, na ponta de fora */
  ['esq','dir'].forEach(s=>{ if(!on(L.pBrow,s)) return;
    both([[19,13],[19,15]],pc,s); both([[19,14]],pd,s); });
  /* piercing na boca */
  const open=L.mouth==='aberto';
  if(L.pLip==='labret'){ if(!open) P([[24,23]],pd); P([[24,24]],pc); }
  else if(L.pLip==='argola'){ P([[25,23],[26,24],[25,25],[24,24]],pc); }
  else if(L.pLip==='snake'){ [22,25].forEach(x=>{ if(!open) P([[x,23]],pd); P([[x,24]],pc); }); }
  else if(L.pLip==='medusa'){ P([[24,21]],pc); }
  /* brincos extras (mesma peça nas duas orelhas) */
  const e=L.ear;
  if(e==='gota')    ['esq','dir'].forEach(s=>{ both([[16,19]],ec,s); both([[16,20]],ed,s); both([[16,21],[16,22]],ec,s); both([[16,21]],el,s); });
  if(e==='cristal') ['esq','dir'].forEach(s=>{ both([[16,19]],ec,s); both([[16,20]],ed,s); both([[16,21],[15,22],[16,22],[17,22],[16,23]],'#bfe6ff',s); both([[16,21]],'#ffffff',s); both([[16,23]],'#7fb8f0',s); });
  if(e==='trio')    ['esq','dir'].forEach(s=>{ both([[16,16],[16,18],[16,20]],ec,s); });
  if(e==='argolag') ['esq','dir'].forEach(s=>{ both([[16,19],[15,20],[15,21],[15,22],[16,23],[17,22],[17,21],[17,20]],ec,s); });
  return c; }

/* desenho: por cima de tudo. A altura escala o sprite inteiro no fim da cadeia, então o desenho segue a mesma conta */
const prev=avDrawChar;
avDrawChar=function(L){ const cv=prev(L); if(!has(L)) return cv;
  try{ const ov=draw(L), g=cv.getContext('2d'); g.imageSmoothingEnabled=false;
    if(L.height&&L.height!==165){ const k=Math.max(.8,Math.min(1.035,L.height/178)); const w=Math.round(48*(.9+.1*k)), h=Math.round(80*k); g.drawImage(ov,Math.round((48-w)/2),80-h,w,h); }
    else g.drawImage(ov,0,0);
  }catch(err){ console.error('avatar-plus',err); }
  return cv; };

/* painel: três grupos novos no fim da aba "rosto". usa os mesmos botões data-avx do avatar-ui (clique, desfazer e salvar já funcionam) */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const grp=(t,h)=>'<div class="avg"><div class="label">'+t+'</div>'+h+'</div>';
const chips=(L,path,list)=>{ const cur=L[path]||''; return '<div class="avc">'+list.map(([v,l])=>'<button type="button" data-avx="'+path+'" data-avxv="'+v+'" aria-pressed="'+(cur===v)+'">'+l+'</button>').join('')+'</div>'; };
const metal=(L,path)=>{ const cur=L[path+'X']||L[path]||''; const free=hx(L[path+'X']);
  return '<div class="avsw">'+METAL.map(([n,c])=>'<button type="button" data-avx="'+path+'" data-avxv="'+c+'" style="background:'+c+'" aria-label="'+n+'" aria-pressed="'+(!free&&String(cur).toLowerCase()===c)+'"></button>').join('')
   +'<label class="avcp'+(free?' on':'')+'" style="--c:'+(free?L[path+'X']:'#888')+'" title="cor livre"><input type="color" data-avxc="'+path+'X" value="'+(free?L[path+'X']:'#d9d9d9')+'" aria-label="escolher cor livre"></label></div>'; };
function extra(L){
  return grp('risco na sobrancelha',chips(L,'scar',SIDES))
   +grp('piercing na sobrancelha',chips(L,'pBrow',SIDES))
   +grp('piercing na boca',chips(L,'pLip',LIPS))
   +((L.pBrow||L.pLip)?grp('cor do piercing',metal(L,'pCol')):'')
   +grp('brincos extras',chips(L,'ear',EARS))
   +(L.ear?grp('cor do brinco',metal(L,'earC')):''); }
const U=window.AVUI;
if(U&&U.panel){ const prevPanel=U.panel; U.panel=function(t,L,E,orig){ const r=prevPanel(t,L,E,orig); if(t==='rosto'&&L&&r!=null) return r+extra(L); return r; }; }

/* quando a Lê veste a roupa da Bia (e vice-versa), o rosto de cada uma fica fixo: piercing e brinco fazem parte do rosto */
window.addEventListener('load',()=>{ const add=a=>{ if(!Array.isArray(a)) return; ['scar','pBrow','pLip','pCol','pColX','ear','earC','earCX'].forEach(k=>{ if(!a.includes(k)) a.push(k); }); };
  try{ add(window.BeleCenas&&BeleCenas.Core&&BeleCenas.Core.FACE_KEYS); }catch(e){}
  try{ if(typeof ACE_KEYS!=='undefined') add(ACE_KEYS); }catch(e){} });
})();
