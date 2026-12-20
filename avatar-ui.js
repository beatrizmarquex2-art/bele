/* ======== BELE · editor de avatar v9: carrosséis com prévia, cor livre, peso, joias e ateliê (boné / camiseta / tênis).
   Usa window.AVE (exposto pelo avatar.js) e window.AVX (avatar-x.js). Painéis que não são daqui voltam null e o editor antigo cuida. ======== */
(function(){
const U=window.AVUI={sel:{neck:0,brace:0},atel:'bone',grp:{},sl:{}};
const hx=h=>AVX.hexOk(h);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const grp=(t,h)=>'<div class="avg"><div class="label">'+t+'</div>'+h+'</div>';
const PAL=()=>(typeof AVM_COLS!=='undefined'?AVM_COLS:[['Branco','#f4efe6'],['Preto','#1b1719'],['Rosa','#ff5fa2']]).slice(0,24);
const get=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
function setPath(o,path,v){const ks=path.split('.');let c=o;for(let i=0;i<ks.length-1;i++){const k=ks[i];if(c[k]==null||typeof c[k]!=='object')c[k]=/^\d+$/.test(ks[i+1])?[]:{};c=c[k]}const l=ks[ks.length-1];if(v===undefined)delete c[l];else c[l]=v}

/* ---- peças de UI ---- */
const cp=(path,val,on)=>'<label class="avcp'+(on?' on':'')+'" style="--c:'+(hx(val)?val:'#888')+'" title="cor livre"><input type="color" data-avxc="'+path+'" value="'+(hx(val)?val:'#ff5fa2')+'" aria-label="escolher cor livre"></label>';
/* cores de uma lista com índice (pele, cabelo, olhos, roupas...) + seletor livre */
function idxRow(L,key,xk,list,pair){const custom=hx(L[xk]);
  return '<div class="avsw">'+list.map((c,i)=>{const h=pair?c[1]:c;return '<button type="button" data-avk="'+key+'" data-avv="'+i+'" data-num="1" data-avclr="'+xk+'" style="background:'+h+'" aria-label="'+esc(pair?c[0]:'tom '+(i+1))+'" aria-pressed="'+(!custom&&L[key]===i)+'"></button>'}).join('')+cp(xk,L[xk],custom)+'</div>'}
/* cores de um caminho (objetos) */
function hexRow(L,path,def){const cur=get(L,path);const on=hx(cur);
  return '<div class="avsw">'+PAL().map(c=>'<button type="button" data-avx="'+path+'" data-avxv="'+c[1]+'" style="background:'+c[1]+'" aria-label="'+esc(c[0])+'" aria-pressed="'+(on&&cur.toLowerCase()===c[1].toLowerCase())+'"></button>').join('')+cp(path,on?cur:def,on&&!PAL().some(c=>c[1].toLowerCase()===cur.toLowerCase()))+'</div>'}
function pc(L,path,list,def){const cur=get(L,path);const c=cur==null?def:cur;
  return '<div class="avc">'+list.map(([v,l])=>'<button type="button" data-avx="'+path+'" data-avxv="'+v+'" aria-pressed="'+(String(c)===String(v))+'">'+l+'</button>').join('')+'</div>'}
const zoom=(name,w,h)=>'<canvas class="px avzoom" data-avzoom="'+name+'" width="'+w+'" height="'+h+'" style="width:'+Math.round(w*.75)+'px;height:auto" aria-label="prévia ampliada"></canvas>';
const ZR={head:[8,0,32,34],torso:[8,24,32,30],feet:[8,56,32,24],neck:[12,22,24,24],wrist:[6,38,36,22]};
function strip(name,html){return '<div class="avcar"><button type="button" class="avarr" data-avarr="-1" data-for="'+name+'" aria-label="anterior">‹</button><div class="avstrip" data-strip="'+name+'">'+html+'</div><button type="button" class="avarr" data-avarr="1" data-for="'+name+'" aria-label="próximo">›</button></div>'}
function tileGroups(kind,list,cur){const G=AVX.groups[kind]||[];const names=Object.fromEntries(list);const used=new Set();
  const gs=G.map(([id,label,keys])=>({id,label,keys:keys.filter(k=>names[k]&&!used.has(k)&&(used.add(k),true))})).filter(g=>g.keys.length);
  const rest=list.map(x=>x[0]).filter(k=>!used.has(k));if(rest.length)gs.push({id:'outros',label:'outros',keys:rest});
  let cg=U.grp[kind];if(!gs.some(g=>g.id===cg)){const f=gs.find(g=>g.keys.includes(cur));cg=f?f.id:gs[0].id;U.grp[kind]=cg}
  const g=gs.find(x=>x.id===cg);
  const bar='<div class="avc avgbar">'+gs.map(x=>'<button type="button" data-avgrp="'+kind+':'+x.id+'" aria-pressed="'+(x.id===cg)+'">'+x.label+'</button>').join('')+'</div>';
  const tiles=g.keys.map(k=>'<button type="button" class="avtile '+kind+'" data-avk="'+kind+'" data-avv="'+k+'" aria-pressed="'+(cur===k)+'"><canvas class="px" data-avtile="'+kind+'" data-v="'+k+'" width="'+(kind==='hair'?44:36)+'" height="'+(kind==='hair'?60:26)+'"></canvas><span>'+esc(names[k])+'</span></button>').join('');
  return bar+strip(kind,tiles)}

/* ---- painéis ---- */
U.panel=function(t,L,E,orig){
  if(!L)return null;
  if(t==='corpo'){const h=L.height||(L.gender==='homem'?176:165),w=L.weight||0;
    return grp('gênero <span class="muted">(opcional, só pra você se organizar)</span>',E.chips('gender',[['','sem definir']].concat(E.GEN)))
     +grp('altura · <b id="avh">'+h+' cm</b>','<input type="range" min="140" max="205" step="1" value="'+h+'" id="avhr" class="avrange">')
     +grp('peso · <b id="avw">'+(w?w+' kg':'padrão')+'</b>','<input type="range" min="40" max="150" step="1" value="'+(w||62)+'" id="avwr" class="avrange">'+'<div class="avc" style="margin-top:6px"><button type="button" data-avj="noweight">voltar ao padrão</button></div><p class="muted avnote">altura e peso mudam o porte do corpo no desenho.</p>')
     +grp('pele',idxRow(L,'skin','skinX',AVO.skins,false))
     +grp('barba',E.chips('beard',E.BEARD))}
  if(t==='rosto'){return orig()+grp('olhos · cor livre',idxRow(L,'eyes','eyesX',AVO.eyes,true))+grp('batom · cor livre',idxRow(L,'lips','lipsX',AVO.lips,true))}
  if(t==='cabelo'){return grp('estilo',tileGroups('hair',AVO.hair,L.hair))+grp('cor do cabelo',idxRow(L,'hairC','hairCX',AVO.hairC,true))}
  if(t==='roupa'){return grp('parte de cima',E.chips('top',AVO.top))+grp('cor da peça',idxRow(L,'topC','topCX',AVO.cloth,true))
     +grp('por cima',E.chips('outer',AVO.outer))+(L.outer!=='nada'?grp('cor de cima',idxRow(L,'outerC','outerCX',AVO.cloth,true)):'')
     +grp('parte de baixo',E.chips('bottom',AVO.bottom))+grp('cor',idxRow(L,'bottomC','bottomCX',AVO.cloth,true))
     +'<p class="muted avnote">camiseta com estampa, boné e tênis personalizados: aba <b>ateliê</b>.</p>'}
  if(t==='sapato'){const cust=['plataforma','running','skate'].includes(L.shoes);
    return zoom('feet',32*6,24*6)+grp('modelo',tileGroups('shoes',AVO.shoes,L.shoes))+grp('cor do calçado',idxRow(L,'shoesC','shoesCX',AVO.cloth,true))
     +(cust?'<p class="muted avnote">esse modelo aceita mais detalhes: sola, cadarço e cor extra, na aba <b>ateliê › tênis</b>.</p>':'')}
  if(t==='joias')return joias(L);
  if(t==='atelie')return atelie(L);
  return null}

function joias(L){const jw=L.jw||{necks:[],braces:[]};const N=jw.necks||[],B=jw.braces||[];const sn=Math.min(U.sel.neck,Math.max(0,N.length-1)),sb=Math.min(U.sel.brace,Math.max(0,B.length-1));U.sel.neck=sn;U.sel.brace=sb;
  const lens=AVX.neckLens.map(([v,l])=>[v,l]);
  let h='<div class="avzrow">'+zoom('neck',24*6,24*6)+zoom('wrist',36*4,22*4)+'</div><p class="muted avnote">prévia ampliada ao vivo. as camadas se organizam sozinhas: o colar mais longo fica atrás.</p>';
  /* colares */
  h+=grp('colares ('+N.length+'/3)','<div class="avc">'+N.map((n,i)=>'<button type="button" data-avj="selneck" data-i="'+i+'" aria-pressed="'+(i===sn)+'">colar '+(i+1)+'</button>').join('')+(N.length<3?'<button type="button" data-avj="addneck">+ colar</button>':'')+'</div>');
  if(N.length){const p='jw.necks.'+sn;const n=N[sn];
    h+='<div class="box avedit"><div class="label">colar '+(sn+1)+'</div><p class="muted avl">comprimento</p>'+pc(L,p+'.len',lens,'curta')
     +'<p class="muted avl">estilo</p>'+pc(L,p+'.s',AVX.neckStyles,'fina')
     +'<p class="muted avl">pingente</p>'+pc(L,p+'.pend',AVX.pendants,'nenhum')
     +(n.pend==='inicial'?'<p class="muted avl">letra</p><input class="avtxt" maxlength="1" data-avxt="'+p+'.letter" value="'+esc(n.letter||'B')+'" aria-label="letra do pingente">':'')
     +'<p class="muted avl">cor do fio</p>'+hexRow(L,p+'.c','#e0b64f')+'<p class="muted avl">cor 2 (pingente, contas)</p>'+hexRow(L,p+'.c2','#ff4a7d')
     +'<div class="avc" style="margin-top:8px"><button type="button" data-avj="delneck" class="avdanger">remover esse colar</button></div></div>'}
  /* pulseiras */
  h+=grp('pulseiras ('+B.length+'/4)','<div class="avc">'+B.map((n,i)=>'<button type="button" data-avj="selbrace" data-i="'+i+'" aria-pressed="'+(i===sb)+'">pulseira '+(i+1)+'</button>').join('')+(B.length<4?'<button type="button" data-avj="addbrace">+ pulseira</button>':'')+'</div>');
  if(B.length){const p='jw.braces.'+sb;
    h+='<div class="box avedit"><div class="label">pulseira '+(sb+1)+'</div><p class="muted avl">estilo</p>'+pc(L,p+'.s',AVX.braceStyles,'fina')
     +'<p class="muted avl">em qual braço</p>'+pc(L,p+'.hand',AVX.hands,'esq')
     +'<p class="muted avl">cor</p>'+hexRow(L,p+'.c','#e0b64f')+'<p class="muted avl">cor 2 (contas, amizade, pingente)</p>'+hexRow(L,p+'.c2','#ff5fa2')
     +'<div class="avc" style="margin-top:8px"><button type="button" data-avj="delbrace" class="avdanger">remover essa pulseira</button></div></div>'}
  return h}

function atelie(L){const a=U.atel;
  const tabs='<div class="seg avsub">'+[['bone','🧢 boné'],['tee','👕 camiseta'],['tenis','👟 tênis']].map(([k,l])=>'<button type="button" data-avj="atel" data-v="'+k+'" aria-pressed="'+(a===k)+'">'+l+'</button>').join('')+'</div>';
  if(a==='bone'){const on=!!(L.acc&&L.acc.bone&&L.capX);const c=L.capX||{};const em=c.emb||{};
    let h=tabs+zoom('head',32*6,34*6);
    if(!on)return h+'<div class="box avedit"><p class="muted">monte um boné do zero: formato, cores e emblema (letras ou ícone).</p><button type="button" class="btn primary sm" data-avj="capon">criar meu boné</button>'+(L.acc&&L.acc.bone?'<p class="muted avnote">o boné padrão está ligado; criar um personalizado troca ele.</p>':'')+'</div>';
    h+=grp('formato',pc(L,'capX.shape',AVX.capShapes,'curva'))+grp('cor da copa',hexRow(L,'capX.c1','#d92031'))+grp('cor da aba',hexRow(L,'capX.c2','#d92031'));
    if((c.shape||'curva')==='trucker')h+=grp('cor da tela (parte de trás)',hexRow(L,'capX.c4','#f4efe6'));
    if((c.shape||'curva')!=='viseira')h+=grp('emblema',pc(L,'capX.emb.type',[['nenhum','nenhum'],['texto','letras'],['icone','ícone']],'nenhum')
      +(em.type==='texto'?'<p class="muted avl">até 3 letras</p><input class="avtxt" maxlength="3" data-avxt="capX.emb.text" value="'+esc(em.text||'')+'" aria-label="letras do boné">':'')
      +(em.type==='icone'?'<p class="muted avl">ícone</p>'+pc(L,'capX.emb.icon',AVX.iconList,'coracao'):'')
      +(em.type==='texto'||em.type==='icone'?'<p class="muted avl">cor do emblema</p>'+hexRow(L,'capX.emb.color','#f4efe6'):''));
    return h+'<div class="avc" style="margin-top:6px"><button type="button" class="avdanger" data-avj="capoff">tirar o boné</button></div>'}
  if(a==='tee'){const tee=(L.fx&&L.fx.tee)||{},pr=(L.fx&&L.fx.print)||{};
    let h=tabs+zoom('torso',32*6,30*6)+'<p class="muted avnote">a camiseta usa o modelo e a cor da aba <b>roupa</b>. aqui você coloca detalhes e estampa.</p>';
    h+=grp('cor da peça',idxRow(L,'topC','topCX',AVO.cloth,true));
    h+=grp('detalhe em outra cor',pc(L,'fx.tee.trim',[['','sem detalhe'],['mangas','mangas'],['gola','gola'],['barra','barra'],['tudo','mangas + gola']],''))
      +(tee.trim?grp('cor do detalhe',hexRow(L,'fx.tee.c2','#ff5fa2')):'');
    h+=grp('estampa',pc(L,'fx.print.type',[['nenhum','sem estampa'],['icone','ícone'],['texto','texto']],'nenhum'));
    if(pr.type==='icone')h+=grp('ícone',window.AVV2&&AVV2.ICONLIST9?AVV2.iconGrid(pr.icon||'coracao','fx.print.icon',pr.color):pc(L,'fx.print.icon',AVX.iconList,'coracao'));
    if(pr.type==='texto')h+=grp('texto (até 4 letras)','<input class="avtxt" maxlength="4" data-avxt="fx.print.text" value="'+esc(pr.text||'')+'" aria-label="texto da camiseta">');
    if(pr.type==='icone'||pr.type==='texto')h+=grp('posição',pc(L,'fx.print.pos',AVX.printPos,'centro'))+grp('cor da estampa',hexRow(L,'fx.print.color','#f4efe6'));
    if(L.outer&&L.outer!=='nada'&&(pr.type==='icone'||pr.type==='texto'))h+='<p class="muted avnote">⚠ a estampa só aparece sem peça “por cima”. tira a jaqueta/blazer na aba roupa.</p>';
    return h}
  /* tênis */
  const cust=['plataforma','running','skate'].includes(L.shoes);
  let h=tabs+zoom('feet',32*6,24*6)+grp('modelo de tênis','<div class="avc">'+[['plataforma','Plataforma'],['running','Esportivo'],['skate','Skate']].map(([v,l])=>'<button type="button" data-avk="shoes" data-avv="'+v+'" aria-pressed="'+(L.shoes===v)+'">'+l+'</button>').join('')+'</div>');
  if(!cust)return h+'<p class="muted avnote">escolhe um desses modelos pra liberar as cores de detalhe.</p>';
  return h+grp('cor principal',idxRow(L,'shoesC','shoesCX',AVO.cloth,true))+grp('cor do detalhe (faixa, listra)',hexRow(L,'shoesAX','#ff5fa2'))+grp('cor da sola',hexRow(L,'shoesSX','#efe9df'))+grp('cor do cadarço',hexRow(L,'lacesX','#efe9df'))}

/* ---- desenho dos tiles e das prévias ampliadas ---- */
U.after=function(){const E=window.AVE;if(!E||!E.AVS.draft)return;const L=E.AVS.draft;
  document.querySelectorAll('canvas[data-avzoom]').forEach(c=>{const r=ZR[c.dataset.avzoom];if(!r)return;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#2e1824';g.fillRect(0,0,c.width,c.height);try{g.drawImage(avDrawChar(L),r[0],r[1],r[2],r[3],0,0,c.width,c.height)}catch(e){}});
  const cs=[...document.querySelectorAll('canvas[data-avtile]:not([data-done])')];let i=0;
  (function step(){const t0=performance.now();while(i<cs.length&&performance.now()-t0<10){const c=cs[i++];try{const k=c.dataset.avtile,v=c.dataset.v;const LL=Object.assign({},L,{[k]:v,_blink:0});const src=avDrawChar(LL);const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,c.width,c.height);const r=k==='hair'?[2,0,44,60]:[6,54,36,26];g.drawImage(src,r[0],r[1],r[2],r[3],0,0,c.width,c.height);c.dataset.done=1}catch(e){c.dataset.done=1}}
    if(i<cs.length)requestAnimationFrame(step)})();
  document.querySelectorAll('.avstrip').forEach(s=>{const n=s.dataset.strip;if(s.dataset.restored)return;s.dataset.restored=1;if(U.sl[n]!=null)s.scrollLeft=U.sl[n];else{const on=s.querySelector('[aria-pressed="true"]');if(on)s.scrollLeft=Math.max(0,on.offsetLeft-s.clientWidth/2+on.clientWidth/2)}})};

/* ---- eventos ---- */
const A=()=>window.AVE;
const inView=()=>window.B&&window.B.S&&window.B.S.view==='avatar';
function redo(){const m=document.querySelector('#main');const y=m?m.scrollTop:0;A().render();if(m)m.scrollTop=y}
function normFx(L){ /* limpa estruturas vazias pra não pesar nem criar cache à toa */
  if(L.fx){if(L.fx.tee&&!L.fx.tee.trim)delete L.fx.tee;if(L.fx.print&&(!L.fx.print.type||L.fx.print.type==='nenhum'))delete L.fx.print;if(!Object.keys(L.fx).length)delete L.fx}
  if(L.fx&&L.fx.tee&&L.fx.tee.trim&&!hx(L.fx.tee.c2))L.fx.tee.c2='#ff5fa2';
  if(L.fx&&L.fx.print&&!hx(L.fx.print.color)){let c='#f4efe6';try{const t=hx(L.topCX)?L.topCX:AVO.cloth[L.topC][1];const n=parseInt(t.slice(1),16);if(((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11)>150)c='#1b1719'}catch(e){}L.fx.print.color=c}}
document.addEventListener('click',e=>{if(!inView()||!A())return;const E=A(),L=E.AVS.draft;
  const t=e.target.closest('[data-avx],[data-avj],[data-avarr],[data-avgrp]');if(!t||!L)return;
  if(t.dataset.avarr){const s=document.querySelector('[data-strip="'+t.dataset.for+'"]');if(s)s.scrollBy({left:+t.dataset.avarr*s.clientWidth*.8,behavior:'smooth'});return}
  if(t.dataset.avgrp){const [k,g]=t.dataset.avgrp.split(':');U.grp[k]=g;U.sl[k]=0;redo();return}
  if(t.dataset.avx){E.push();let v=t.dataset.avxv;const cur=get(L,t.dataset.avx);
    if(v==='')v=undefined;
    if(cur===v&&/^fx\.|capX\.emb\.(icon)/.test(t.dataset.avx)&&v!==undefined&&false)v=undefined;
    setPath(L,t.dataset.avx,v);
    if(/^capX\.emb\.type$/.test(t.dataset.avx)&&v==='icone'&&!get(L,'capX.emb.icon'))setPath(L,'capX.emb.icon','coracao');
    if(/^fx\.print\.type$/.test(t.dataset.avx)&&v&&v!=='nenhum'){if(!get(L,'fx.print.icon'))setPath(L,'fx.print.icon','coracao');if(!get(L,'fx.print.pos'))setPath(L,'fx.print.pos','centro')}
    if(/^fx\.tee\.trim$/.test(t.dataset.avx)&&v&&!hx(get(L,'fx.tee.c2')))setPath(L,'fx.tee.c2','#ff5fa2');
    if(/^fx\.tee\.trim$/.test(t.dataset.avx)&&!v&&L.fx)delete L.fx.tee;
    normFx(L);redo();return}
  const j=t.dataset.avj;
  if(j==='atel'){U.atel=t.dataset.v;redo();return}
  if(j==='noweight'){E.push();delete L.weight;redo();return}
  E.push();L.jw=L.jw||{necks:[],braces:[]};L.jw.necks=L.jw.necks||[];L.jw.braces=L.jw.braces||[];
  if(j==='addneck'&&L.jw.necks.length<3){L.jw.necks.push({len:'media',s:'fina',c:'#e0b64f',c2:'#ff4a7d',pend:'nenhum'});U.sel.neck=L.jw.necks.length-1}
  if(j==='addbrace'&&L.jw.braces.length<4){L.jw.braces.push({s:'fina',c:'#e0b64f',c2:'#ff5fa2',hand:L.jw.braces.length%2?'dir':'esq'});U.sel.brace=L.jw.braces.length-1}
  if(j==='selneck')U.sel.neck=+t.dataset.i;if(j==='selbrace')U.sel.brace=+t.dataset.i;
  if(j==='delneck'){L.jw.necks.splice(U.sel.neck,1);U.sel.neck=0}
  if(j==='delbrace'){L.jw.braces.splice(U.sel.brace,1);U.sel.brace=0}
  if(j==='capon'){L.acc=L.acc||{};L.acc.bone=true;delete L.acc.fones;L.capX={shape:'curva',c1:'#d92031',c2:'#d92031',c4:'#f4efe6',emb:{type:'texto',text:'BE',color:'#f4efe6'}}}
  if(j==='capoff'){if(L.acc)delete L.acc.bone;delete L.capX}
  redo()},true);
/* seletor de cor livre: ao vivo enquanto arrasta; fecha e redesenha ao soltar */
document.addEventListener('focusin',e=>{if(inView()&&A()&&e.target.matches&&e.target.matches('input[data-avxc],input[data-avxt]'))A().push()});
document.addEventListener('input',e=>{if(!inView()||!A()||!A().AVS.draft)return;const t=e.target,L=A().AVS.draft;
  if(t.matches&&t.matches('input[data-avxc]')){const p=t.dataset.avxc;setPath(L,p,t.value);normFx(L);const w=t.closest('.avcp');if(w){w.style.setProperty('--c',t.value);w.classList.add('on')}A().paint();return}
  if(t.matches&&t.matches('input[data-avxt]')){const p=t.dataset.avxt;let v=t.value;if(/letter|text/.test(p)){v=v.toUpperCase().replace(/[^A-Z0-9!+\- ]/g,'');t.value=v}setPath(L,p,v);A().paint();return}
  if(t.id==='avwr'){L.weight=+t.value;const b=document.querySelector('#avw');if(b)b.textContent=t.value+' kg';A().paint()}});
document.addEventListener('change',e=>{if(!inView()||!A())return;const t=e.target;if(t.matches&&t.matches('input[data-avxc]'))redo()});
document.addEventListener('scroll',e=>{const s=e.target;if(s&&s.classList&&s.classList.contains('avstrip'))U.sl[s.dataset.strip]=s.scrollLeft},true);
/* custom color escolhida num swatch de lista: limpa a cor livre daquele campo (clique nos swatches idx) */
document.addEventListener('click',e=>{if(!inView()||!A())return;const t=e.target.closest('[data-avclr]');if(!t)return;const L=A().AVS.draft;if(L)delete L[t.dataset.avclr]},true);
})();

/* ======== virar adesivo: PNG transparente em alta resolução, guardado numa biblioteca ======== */
(function(){
const B=window.B,S=B.S,sb=B.sb,toast=B.toast;
const key=()=>'adesivos_'+S.me;
let LIB=null;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
async function load(){ if(LIB)return LIB; try{const {data}=await sb.from('games').select('*').eq('id',key()).maybeSingle();LIB=(data&&data.state&&data.state.list)||[]}catch(e){LIB=[]}return LIB }
async function persist(){ const st={list:LIB,at:new Date().toISOString()};const {error}=await sb.from('games').upsert({id:key(),state:st,updated_at:st.at});if(error)toast('não salvou 😕');return !error }
function bbox(cv){const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let x0=cv.width,x1=-1,y0=cv.height,y1=-1;for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(d[(y*cv.width+x)*4+3]>0){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return x1<0?null:[x0,y0,x1-x0+1,y1-y0+1]}
function make(L,part){const src=avDrawChar(Object.assign({},L,{_blink:0}));const bb=bbox(src);if(!bb)return null;let [x,y,w,h]=bb;
  if(part==='meio'){h=Math.min(h,Math.round(h*.58))}
  if(part==='rosto'){const nx=Math.max(x,10),nw=Math.min(x+w,38)-nx;x=nx;w=nw;h=Math.min(h,36)}
  const s=part==='rosto'?14:8,pad=2*s;const o=document.createElement('canvas');o.width=w*s+pad*2;o.height=h*s+pad*2;const g=o.getContext('2d');g.imageSmoothingEnabled=false;
  /* contorno branco de adesivo */
  const tmp=document.createElement('canvas');tmp.width=o.width;tmp.height=o.height;const tg=tmp.getContext('2d');tg.imageSmoothingEnabled=false;tg.drawImage(src,x,y,w,h,pad,pad,w*s,h*s);
  const r=Math.round(s*.9);for(let a=0;a<16;a++){const ang=a/16*Math.PI*2;g.globalCompositeOperation='source-over';g.drawImage(tmp,Math.cos(ang)*r,Math.sin(ang)*r)}
  g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,o.width,o.height);g.globalCompositeOperation='source-over';g.drawImage(tmp,0,0);return o}
function dl(url,name){const a=document.createElement('a');a.href=url;a.download=name+'.png';document.body.append(a);a.click();a.remove()}
async function share(url,name){try{const b=await (await fetch(url)).blob();const f=new File([b],name+'.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(e){if(e&&e.name==='AbortError')return}dl(url,name)}
function overlay(){let o=document.getElementById('avst');if(o)o.remove();o=document.createElement('div');o.id='avst';o.className='avst';o.setAttribute('role','dialog');o.setAttribute('aria-label','virar adesivo');document.body.append(o);return o}
async function open(){const E=window.AVE;const L=E.AVS.draft;if(!L)return;const P=E.AVS.person?((S.games.pessoas||{}).list||[]).find(x=>x.id===E.AVS.person):null;const nm=P?P.name:((S.profiles[S.me]&&S.profiles[S.me].name)||'eu');
  const lib=await load();const o=overlay();
  const parts=[['corpo','corpo inteiro'],['meio','meio corpo'],['rosto','só o rosto']];const imgs={};
  parts.forEach(([k])=>{const c=make(L,k);imgs[k]=c?c.toDataURL('image/png'):null});
  const draw=()=>{o.innerHTML='<div class="avst-in"><div class="avst-top"><b>🎟 virar adesivo</b><button type="button" data-st="close" aria-label="fechar">✕</button></div><p class="muted avnote">fundo transparente, borda branca de adesivo, em alta resolução. guarda na sua biblioteca ou baixa o PNG.</p>'
    +'<div class="avst-grid">'+parts.map(([k,l])=>imgs[k]?'<div class="avst-c"><div class="avst-p"><img src="'+imgs[k]+'" alt="'+l+'"></div><span>'+l+'</span><div class="avc"><button type="button" data-st="save" data-k="'+k+'">guardar</button><button type="button" data-st="get" data-k="'+k+'">baixar</button></div></div>':'').join('')+'</div>'
    +'<div class="label" style="margin-top:14px">minha biblioteca ('+lib.length+')</div>'+(lib.length?'<div class="avst-lib">'+lib.map((x,i)=>'<div class="avst-c"><div class="avst-p"><img src="'+x.png+'" alt="'+esc(x.name)+'"></div><span>'+esc(x.name)+'</span><div class="avc"><button type="button" data-st="share" data-i="'+i+'">enviar</button><button type="button" data-st="dl" data-i="'+i+'">baixar</button><button type="button" data-st="del" data-i="'+i+'" class="avdanger">🗑</button></div></div>').join('')+'</div>':'<p class="muted avnote">ainda não tem nenhum. toca em guardar num dos de cima.</p>')+'</div>'};
  draw();
  o.onclick=async e=>{const t=e.target.closest('[data-st]');if(!t){if(e.target===o)o.remove();return}const a=t.dataset.st;
    if(a==='close'){o.remove();return}
    if(a==='save'){const png=imgs[t.dataset.k];if(!png)return;const lab={corpo:'',meio:' (meio corpo)',rosto:' (rosto)'}[t.dataset.k];LIB.unshift({id:Math.random().toString(36).slice(2,9),name:nm+lab,part:t.dataset.k,png,at:new Date().toISOString()});if(LIB.length>30)LIB.length=30;if(await persist()){toast('adesivo guardado 🎟');draw()}else LIB.shift();return}
    if(a==='get'){dl(imgs[t.dataset.k],'adesivo-'+nm.toLowerCase().replace(/\W+/g,'-'));return}
    const x=LIB[+t.dataset.i];if(!x)return;
    if(a==='dl')dl(x.png,'adesivo-'+x.id);if(a==='share')share(x.png,x.name);
    if(a==='del'){if(!confirm('apagar esse adesivo?'))return;LIB.splice(+t.dataset.i,1);await persist();draw()}}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-avst="open"]');if(t&&window.AVE){e.preventDefault();open()}});
/* injeta o botão na barra de ações do editor */
const U=window.AVUI;const prev=U.after;U.after=function(){prev&&prev();const row=document.querySelector('#avatar-body .avbtns');if(row&&!row.querySelector('[data-avst]')&&window.AVE&&window.AVE.AVS.draft&&(window.AVE.AVS.person||!window.AVE.AVS.who||window.AVE.AVS.who===S.me)){const b=document.createElement('button');b.type='button';b.className='btn sm';b.dataset.avst='open';b.textContent='🎟 virar adesivo';row.append(b)}};
})();
