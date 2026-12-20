/* ======== BELE · avatar-v2: olhares (anime/japonês), sobrancelhas e bocas novas, sem batom, blush anime ======== */
(function(){
"use strict";
const V=window.AVV2={};
const hex2=h=>{const n=parseInt(h.slice(1),16);return [n>>16,(n>>8)&255,n&255]};
const sh=(h,a)=>{const n=parseInt(h.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const t=a<0?0:255,p=Math.abs(a);r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)};
V.shade=sh;

/* ---------- olhares ---------- */
V.EYES=[['padrao','Padrão'],['anime','Anime (olhão)'],['brilho','Anime com brilho'],['doce','Doce e redondo'],['gato','Gatinho (delineado)'],['cilios','Cílios longos'],['sonolho','Sonolhos'],['afiado','Afiado'],['feliz','Felizes ^ ^'],['tracinho','Tracinho japonês'],['pontinho','Pontinho kawaii'],['sonhador','Olhão fofo (chibi)']];
/* olho esquerdo (x cresce pro centro do rosto). letras: l=traço escuro · i=íris · d=íris escura · h=íris clara · w=brilho branco · s=pálpebra (pele escura) */
const MAP={
 anime:[[18,14,'l'],[19,14,'l'],[20,14,'l'],[21,14,'l'],[22,14,'l'],[17,13,'l'],
        [19,15,'d'],[20,15,'d'],[21,15,'d'],[19,16,'i'],[20,16,'w'],[21,16,'i'],[19,17,'i'],[20,17,'i'],[21,17,'i'],[19,18,'h'],[20,18,'i'],[21,18,'h']],
 brilho:[[18,14,'l'],[19,14,'l'],[20,14,'l'],[21,14,'l'],[22,14,'l'],[17,13,'l'],
        [19,15,'d'],[20,15,'d'],[21,15,'d'],[19,16,'w'],[20,16,'w'],[21,16,'i'],[19,17,'i'],[20,17,'i'],[21,17,'i'],[19,18,'h'],[20,18,'h'],[21,18,'w']],
 doce:[[19,14,'l'],[20,14,'l'],[21,14,'l'],[19,15,'i'],[20,15,'i'],[21,15,'i'],[19,16,'i'],[20,16,'w'],[21,16,'i'],[19,17,'i'],[20,17,'i'],[21,17,'h']],
 gato:[[16,13,'l'],[17,14,'l'],[18,15,'l'],[19,15,'l'],[20,15,'l'],[21,15,'l'],[22,15,'l'],[19,16,'d'],[20,16,'d'],[21,16,'d'],[19,17,'i'],[20,17,'w'],[21,17,'i']],
 cilios:[[18,16,'l'],[19,16,'l'],[20,16,'l'],[21,16,'l'],[22,16,'l'],[17,15,'l'],[18,15,'l'],[20,17,'d'],[21,17,'d'],[20,18,'i'],[21,18,'i'],[20,17,'w']],
 sonolho:[[18,16,'l'],[19,16,'l'],[20,16,'l'],[21,16,'l'],[22,16,'l'],[19,15,'s'],[20,15,'s'],[21,15,'s'],
        [20,17,'d'],[21,17,'i'],[19,17,'i'],[20,18,'h']],
 afiado:[[18,17,'l'],[19,17,'l'],[20,16,'l'],[21,16,'l'],[22,15,'l'],[20,17,'i'],[21,17,'i'],[21,18,'i']],
 feliz:[[18,17,'l'],[19,16,'l'],[20,16,'l'],[21,16,'l'],[22,17,'l']],
 tracinho:[[17,16,'l'],[18,17,'l'],[19,17,'l'],[20,17,'l'],[21,17,'l'],[22,16,'l']],
 pontinho:[[20,16,'l'],[21,16,'l'],[20,17,'l'],[21,17,'l'],[20,18,'l'],[21,18,'l'],[20,16,'w']],
 sonhador:[[19,15,'i'],[20,15,'w'],[21,15,'i'],[19,16,'i'],[20,16,'i'],[21,16,'i'],[19,17,'i'],[20,17,'i'],[21,17,'w'],[19,18,'i'],[20,18,'i'],[21,18,'i']],
};
const BIG=new Set(['anime','brilho','doce','gato','sonhador']);
V.has=L=>!!(L.eyeStyle&&MAP[L.eyeStyle]);
V.big=L=>BIG.has(L.eyeStyle);
V.eyes=function(g,L,c){ /* devolve true se desenhou */
  const st=L.eyeStyle; if(!st||st==='padrao'||!MAP[st]) return false;
  const col={l:c.lash,i:c.E,d:sh(c.E,-.38),h:sh(c.E,.4),w:'#fffaf2',s:sh(c.S,-.22)};
  if(st==='pontinho'||st==='tracinho'||st==='feliz') col.l=c.lash;
  const put=(x,y,k)=>{g.fillStyle=col[k];g.fillRect(x,y,1,1);g.fillRect(47-x,y,1,1)};
  /* anime/brilho: o branco do olho mais discreto no olho direito (brilho do mesmo lado) */
  MAP[st].forEach(([x,y,k])=>{ if(k==='w'){ g.fillStyle=col.w; g.fillRect(x,y,1,1); g.fillRect(47-x,y,1,1); } else put(x,y,k); });
  return true; };
/* limpa a região dos olhos (piscar com olhão) */
V.eyeClear=(g,S)=>{ g.fillStyle=S; g.fillRect(17,14,6,6); g.fillRect(25,14,6,6); };

/* ---------- sobrancelhas ---------- */
V.BROWS=[['finas','Finas'],['altas','Altas e arqueadinhas'],['bravas','Bravas'],['tristes','Tristes'],['curtas','Curtinhas (anime)'],['sem','Sem sobrancelha']];
V.brows=function(g,L,brow){ let b=L.brows; const up=BIG.has(L.eyeStyle)?1:0; const P=(pts)=>{g.fillStyle=brow;pts.forEach(([x,y])=>{g.fillRect(x,y-up,1,1);g.fillRect(47-x,y-up,1,1)})};
  if(up&&(b==='retas'||!b)){ P([[19,13],[20,13],[21,13]]); return true; }
  if(up&&b==='arqueadas'){ P([[19,13],[20,12],[21,12]]); return true; }
  if(up&&b==='grossas'){ P([[19,13],[20,13],[21,13],[19,14],[20,14],[21,14]].filter(p=>p[1]===13||true).slice(0,3)); g.fillRect(19,12,3,1); g.fillRect(26,12,3,1); return true; }
  if(b==='finas'){ g.globalAlpha=.8; P([[19,14],[20,14],[21,14]]); g.globalAlpha=1; return true; }
  if(b==='altas'){ P([[19,13],[20,12],[21,12],[22,13]]); return true; }
  if(b==='bravas'){ P([[19,13],[20,13],[21,14],[22,14]]); return true; }
  if(b==='tristes'){ P([[19,14],[20,14],[21,13],[22,13]]); return true; }
  if(b==='curtas'){ P([[20,13],[21,13]]); return true; }
  if(b==='sem') return true;
  return false; };

/* ---------- bocas ---------- */
V.MOUTHS=[['gatinho','Gatinho (ω)'],['dentes','Sorrisão com dentes'],['lingua','Língua de fora'],['tristeza','Tristinha'],['boquinha','Boquinha'],['raiva','Raiva']];
V.mouth=function(g,L,LIP){ const m=L.mouth; const P=(pts,c)=>{g.fillStyle=c||LIP;pts.forEach(([x,y])=>g.fillRect(x,y,1,1))};
  if(m==='gatinho'){ P([[21,22],[22,23],[23,22],[24,22],[25,23],[26,22]]); return true; }
  if(m==='dentes'){ P([[21,21],[26,21],[21,22],[26,22],[22,23],[23,23],[24,23],[25,23]]); g.fillStyle='#f6efe6'; g.fillRect(22,22,4,1); P([[22,21],[23,21],[24,21],[25,21]]); return true; }
  if(m==='lingua'){ P([[22,21],[25,21],[23,22],[24,22]]); P([[23,23],[24,23]],'#e8708a'); P([[23,24]],sh('#e8708a',-.2)); return true; }
  if(m==='tristeza'){ P([[22,23],[23,22],[24,22],[25,23]]); return true; }
  if(m==='boquinha'){ P([[23,22],[24,22]],sh(LIP,-.1)); return true; }
  if(m==='raiva'){ P([[22,21],[23,21],[24,21],[25,21],[22,23],[23,23],[24,23],[25,23]]); g.fillStyle='#f6efe6'; g.fillRect(22,22,4,1); P([[22,22],[25,22]],sh(LIP,-.3)); return true; }
  return false; };

/* ---------- sem batom: cor natural da boca, derivada da pele ---------- */
V.lip=function(L){ const lp=AVO.lips[L.lips]; if(lp&&lp[2]==='natural'){ const S=AVO.skins[L.skin]||'#dca681'; const a=hex2(sh(S,-.2)), r=hex2('#b86a64'); const m=.25; return '#'+((1<<24)|(Math.round(a[0]+(r[0]-a[0])*m)<<16)|(Math.round(a[1]+(r[1]-a[1])*m)<<8)|Math.round(a[2]+(r[2]-a[2])*m)).toString(16).slice(1); } return lp?lp[1]:'#b8706a'; };

/* ---------- bochecha anime (tracinhos) ---------- */
V.blushAnime=function(g){ g.fillStyle='rgba(232,98,112,.75)'; [[17,20],[18,21],[19,20]].forEach(([x,y])=>{g.fillRect(x,y,1,1);g.fillRect(47-x,y,1,1)}); };


/* ======================== acessórios novos (camada própria, com contorno) ======================== */
const NEWACC=[['camera','Câmera fotográfica'],['livro','Livro na mão'],['kindle','Kindle'],['fonefio','Fone com fio'],['airpods','Fone sem fio (pequeno)'],['skate','Skate'],['guitarra','Guitarra elétrica']];
V.NEWACC=NEWACC;
const mk=()=>{const c=document.createElement('canvas');c.width=48;c.height=80;return c};
function outlineOf(src,under){ const W=48,H=80; const sd=src.getContext('2d').getImageData(0,0,W,H).data; const o=mk(),og=o.getContext('2d'); const out=og.createImageData(W,H),d=out.data;
  const on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&sd[(y*W+x)*4+3]>40;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){ if(on(x,y)) continue; if(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)){ const k=(y*W+x)*4; d[k]=13;d[k+1]=11;d[k+2]=13;d[k+3]=235; } }
  og.putImageData(out,0,0); return o; }
function mkGuitar(c1){ /* guitarra em pé (neck pra cima), 14x38 — depois é girada sem suavizar */
  const g=mk(),x=g.getContext('2d'); const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)}; const P=(a,b,col)=>R(a,b,1,1,col);
  const C=c1||'#c41e30', CD=sh(C,-.35), CL=sh(C,.3);
  const ox=16, oy=2;
  /* braço */
  R(ox+5,oy+6,2,19,'#5a3a22'); R(ox+5,oy+6,1,19,'#6e4a2e'); for(let y=oy+9;y<oy+24;y+=3) R(ox+5,y,2,1,'#d8d2c0');
  /* mão (cabeça) */
  R(ox+4,oy,4,6,'#2a1d16'); R(ox+4,oy,4,1,'#3a2a20'); P(ox+3,oy+1,'#c9c4b6');P(ox+3,oy+3,'#c9c4b6');P(ox+8,oy+1,'#c9c4b6');P(ox+8,oy+3,'#c9c4b6');
  /* corpo (double cutaway) */
  const body=[[0,5,6],[1,3,8],[2,1,10],[3,0,11],[4,0,11],[5,1,11],[6,0,11],[7,0,11],[8,0,11],[9,0,11],[10,0,11],[11,1,10],[12,1,10],[13,2,9],[14,3,8]];
  body.forEach(([dy,a,b])=>R(ox+a,oy+25+dy-2,b-a+1,1,C));
  /* sombra/brilho */
  for(let dy=0;dy<15;dy++){ P(ox+11- (dy>11?1:0),oy+23+dy,CD); P(ox+(dy<2||dy>12?2:0),oy+23+dy,CL); }
  R(ox+2,oy+36,8,1,CD);
  /* escudo, captadores, ponte, knobs */
  R(ox+3,oy+27,6,10,'#efe6d6'); R(ox+3,oy+27,6,1,'#cfc6b4');
  R(ox+3,oy+29,6,2,'#1b1416'); R(ox+3,oy+33,6,2,'#1b1416'); P(ox+4,oy+29,'#9aa0a8');P(ox+7,oy+29,'#9aa0a8');P(ox+4,oy+33,'#9aa0a8');P(ox+7,oy+33,'#9aa0a8');
  R(ox+3,oy+37,6,1,'#9aa0a8'); R(ox+9,oy+30,2,2,'#9aa0a8'); R(ox+9,oy+34,2,2,'#c9c4b6');
  return g; }
V.accLayer=function(L,cv){
  const ac=L.acc||{}; if(!(ac.camera||ac.livro||ac.kindle||ac.fonefio||ac.airpods||ac.skate||ac.guitarra)) return cv;
  const S=(window.AVO&&AVO.skins[L.skin])||'#dca681', S2=sh(S,-.16);
  const accC=(k,d)=>{ const i=(L.accC||{})[k]; return (i!=null&&AVO.cloth[i])?AVO.cloth[i][1]:d; };
  const out=cv.getContext('2d');
  const layer=(fn,under)=>{ const c=mk(),g=c.getContext('2d'); const R=(x,y,w,h,col)=>{if(w>0&&h>0){g.fillStyle=col;g.fillRect(x,y,w,h)}}; const P=(pts,col)=>{g.fillStyle=col;pts.forEach(([x,y])=>g.fillRect(x,y,1,1))}; fn(g,R,P);
    const ol=outlineOf(c); if(under){ out.save(); out.globalCompositeOperation='destination-over'; out.drawImage(c,0,0); out.drawImage(ol,0,0); out.restore(); } else { out.drawImage(ol,0,0); out.drawImage(c,0,0); } };
  /* guitarra: pendurada na frente, braço pra direita-cima; correia no ombro */
  if(ac.guitarra) layer((g,R,P)=>{
    const C=accC('guitarra','#c41e30');
    /* correia */
    g.strokeStyle='#2a1d16'; g.lineWidth=2; g.beginPath(); g.moveTo(31.5,29.5); g.lineTo(20.5,52); g.stroke(); g.strokeStyle='#6e4a2e'; g.lineWidth=1; g.beginPath(); g.moveTo(31.5,29.5); g.lineTo(20.5,52); g.stroke();
    const gt=mkGuitar(C); const w=gt.width,h=gt.height;
    g.save(); g.imageSmoothingEnabled=false; g.translate(21,55); g.rotate(.88); g.drawImage(gt,-22,-33,48,80); g.restore();
    /* mão que segura o braço (esq. do violonista = direita da tela) */
    R(36,36,3,3,S); P([[36,36],[38,38]],S2);
    /* mão que dedilha */
    R(26,51,3,3,S); });
  if(ac.camera) layer((g,R,P)=>{ const cc=accC('camera','#2b2b30');
    R(20,29,1,12,'#8b1e2d'); R(27,29,1,12,'#8b1e2d'); P([[21,29],[26,29]],'#8b1e2d');
    R(18,40,12,8,cc); R(18,40,12,1,sh(cc,.3)); R(18,47,12,1,sh(cc,-.3)); R(21,38,4,2,sh(cc,.1)); R(27,39,2,1,'#c9c4b6'); P([[19,42]],'#d92031');
    R(21,42,6,5,'#0e0e12'); R(22,43,4,3,'#2a4a7a'); P([[22,43],[23,43]],'#9fc4f0'); P([[25,45]],'#4a7aa8'); R(28,42,1,2,'#c9c4b6'); });
  if(ac.livro) layer((g,R,P)=>{ const bc=accC('livro','#7a2433');
    R(33,41,8,11,bc); R(33,41,8,1,sh(bc,.28)); R(33,41,1,11,sh(bc,-.3)); R(40,42,1,9,'#efe6d0'); P([[40,42],[40,50]],'#cfc6b4'); R(35,44,4,1,'#e0b64f'); R(35,46,3,1,'#e0b64f'); R(35,48,4,1,sh(bc,.4));
    R(32,50,3,3,S); P([[32,52],[34,52]],S2); });
  if(ac.kindle) layer((g,R,P)=>{
    R(33,42,8,11,'#2a2a2e'); R(34,43,6,8,'#dcd9cc'); for(let y=44;y<50;y+=2) R(35,y,4-(y===48?2:0),1,'#6a675e'); R(34,51,6,1,'#2a2a2e'); P([[37,52]],'#4a4a52');
    R(32,50,3,3,S); P([[32,52],[34,52]],S2); });
  if(ac.fonefio) layer((g,R,P)=>{
    const W='#f2f0ec',WD='#b9b6b0'; [[16,20],[31,20]].forEach(([x,y])=>{R(x,y,2,2,W);P([[x+ (x<24?0:1),y+1]],WD)});
    const path=[[17,22],[17,23],[17,24],[18,25],[18,26],[19,27],[20,28],[21,30],[21,31],[22,33],[22,36],[23,40],[23,44],[23,47]];
    P(path,WD); P(path.map(([x,y])=>[47-x,y]),WD); P([[23,47],[24,47],[23,48],[24,48]],'#8a8780'); R(22,48,4,3,'#c9c4b6'); });
  if(ac.airpods) layer((g,R,P)=>{ const W='#f6f4f0',WD='#c4c1ba'; [[15,20],[31,20]].forEach(([x,y],i)=>{ R(x,y,2,2,W); R(i?x+1:x+1,y+2,1,3,W); P([[x+(i?1:1),y+4]],WD); P([[x+(i?0:1),y+1]],WD) }); });
  if(ac.skate) layer((g,R,P)=>{ const dc=accC('skate','#e0b64f');
    g.fillStyle=dc; [[36,34,2],[35,35,4]].forEach(([x,y,w])=>g.fillRect(x,y,w,1)); R(35,36,5,26,dc); R(36,62,3,1,dc); R(36,34,3,1,dc); R(35,36,1,26,sh(dc,.25)); R(39,36,1,26,sh(dc,-.3));
    R(36,40,3,6,'#d92031'); R(37,41,1,4,'#f4efe6'); R(33,40,2,3,'#9aa0a8'); R(33,55,2,3,'#9aa0a8'); R(40,40,2,3,'#f4efe6'); R(40,55,2,3,'#f4efe6'); R(32,41,1,1,'#f4efe6'); R(32,56,1,1,'#f4efe6');
    R(33,50,3,3,S); }); /* mão segurando */
  return cv; };
V.wrap=function(prev){ return function(L){ const cv=prev(L); if(!L||!L.acc) return cv; try{ return V.accLayer(L,cv); }catch(e){ console.error(e); return cv; } }; };


/* ======================== acabamento: contorno colorido (selective outline) ======================== */
V.polish=function(cv){
  const W=cv.width,H=cv.height; if(W!==48||H<80) return cv;
  const g=cv.getContext('2d'); const img=g.getImageData(0,0,W,H),d=img.data; const o=new Uint8ClampedArray(d);
  const isOut=i=>d[i+3]>=200&&d[i]===13&&d[i+1]===11&&d[i+2]===13;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){ const i=(y*W+x)*4; if(!isOut(i)) continue;
    let r=0,gg=0,b=0,n=0; [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{ const X=x+dx,Y=y+dy; if(X<0||Y<0||X>=W||Y>=H) return; const j=(Y*W+X)*4; if(d[j+3]>=200&&!isOut(j)){ r+=d[j];gg+=d[j+1];b+=d[j+2];n++; } });
    if(!n) continue; r/=n;gg/=n;b/=n; const k=.34; o[i]=Math.round(r*k+8*(1-k));o[i+1]=Math.round(gg*k+6*(1-k));o[i+2]=Math.round(b*k+12*(1-k)); }
  img.data.set(o); g.putImageData(img,0,0); return cv; };
V.polishWrap=function(prev){ return function(L){ const cv=prev(L); try{ return V.polish(cv); }catch(e){ return cv; } }; };

/* ---------- registro das tabelas (depois do AVX.extend, pra não mexer em índices antigos) ---------- */
V.register=function(){
  const add=(arr,list)=>list.forEach(it=>{ if(!arr.some(a=>a[0]===it[0])) arr.push(it); });
  add(AVO.brows,V.BROWS); add(AVO.mouth,V.MOUTHS);
  if(!AVO.lips.some(l=>l[2]==='natural')) AVO.lips.push(['Sem batom','#c99486','natural']);
  AVO.eyeStyles=V.EYES; add(AVO.acc,V.NEWACC);
};
})();
