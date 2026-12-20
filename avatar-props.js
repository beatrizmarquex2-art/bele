/* BELE · props de mão / bolsas / pets redesenhados (vetor 4x → pixel nítido, com contorno) */
(function(){
if(typeof avDrawChar!=='function'||window.AVPROPS) return;
const W=48,H=80,SS=4;
const sh=window.avShade||((h)=>h);
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* chaves antigas que este módulo redesenha (o desenho antigo é suprimido) */
const OLD=['guitarra','camera','celular','caneca','batonmao','mochila','bolsa'];
const NEW=[['microfone','Microfone com pedestal'],['garrafa','Garrafa d’água'],['batata','Batata frita'],['ipad','iPad'],['notebook','Notebook'],['lapis','Lápis'],['caneta','Caneta'],['estojo','Estojo'],['papeis','Papéis'],['pochete','Pochete'],['ecobag','Ecobag'],['shoulder','Shoulder bag'],['mala','Mala de rodinha'],['cachorro','Cachorrinho']];
const HAND=['guitarra','camera','celular','caneca','batonmao','garrafa','batata','ipad','notebook','lapis','caneta','estojo','papeis','mala'];
window.AVPROPS={NEW,HAND,OLD};
if(window.AVO&&AVO.acc) NEW.forEach(([k,n])=>{ if(!AVO.acc.some(a=>a[0]===k)) AVO.acc.push([k,n]); });

/* ---- helpers de desenho (coords em px do sprite 48x80, sub-pixel ok) ---- */
const rr=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const ci=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const el=(g,x,y,rx,ry,c,rot)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot||0,0,7);g.fill()};
const ln=(g,a,b,c,d,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
const qc=(g,a,b,cx,cy,c,d,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(cx,cy,c,d);g.stroke()};
const pg=(g,pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
const px=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};

/* rasteriza o desenho vetorial em 48x80 com bordas duras (amostra no centro do pixel) */
function raster(fn){
  const big=mkc(W*SS,H*SS),g=big.getContext('2d'); g.scale(SS,SS); fn(g);
  const d=g.getImageData(0,0,W*SS,H*SS).data, c=mkc(W,H), cg=c.getContext('2d'), im=cg.createImageData(W,H), o=im.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){ const i=((y*SS+SS/2)*W*SS+(x*SS+SS/2))*4; if(d[i+3]>127){ const k=(y*W+x)*4; o[k]=d[i];o[k+1]=d[i+1];o[k+2]=d[i+2];o[k+3]=255; } }
  cg.putImageData(im,0,0); return c; }
function outlineOf(src){ const sd=src.getContext('2d').getImageData(0,0,W,H).data, o=mkc(W,H), og=o.getContext('2d'), im=og.createImageData(W,H), d=im.data;
  const on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&sd[(y*W+x)*4+3]>40;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){ if(on(x,y)) continue; if(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)){ const k=(y*W+x)*4; d[k]=24;d[k+1]=15;d[k+2]=22;d[k+3]=240; } }
  og.putImageData(im,0,0); return o; }
function put(out,fn,under){ const c=raster(fn), ol=outlineOf(c);
  if(under){ out.save(); out.globalCompositeOperation='destination-over'; out.drawImage(c,0,0); out.drawImage(ol,0,0); out.restore(); }
  else { out.drawImage(ol,0,0); out.drawImage(c,0,0); } }

/* mão fechada (frente) */
const fist=(g,x,y,w,h,S,S2)=>{ rr(g,x,y,w,h,Math.min(w,h)/2.4,S); for(let i=1;i<3;i++) px(g,x+1,y+h*i/3-.3,w-1.6,.6,S2); };

const PROPS={
  guitarra:(g,C,S,S2)=>{
    const CD=sh(C,-.38),CL=sh(C,.34);
    /* correia */
    ln(g,31.5,29.5,20.5,53,2.2,'#2a1d16'); ln(g,31.5,29.5,20.5,53,1,'#7a4f30');
    g.save(); g.translate(21,55); g.rotate(.9);
    /* braço + mão */
    rr(g,-1.6,-28,3.2,19,.4,'#5a3a22'); px(g,-1.6,-28,.9,19,'#7a5232');
    for(let y=-26;y<-10;y+=3) px(g,-1.6,y,3.2,.55,'#e0d9c4');
    ci(g,-.1,-27,.1,'#fff');
    pg(g,[[-2.7,-33],[2.7,-33],[3.2,-27.6],[-3.2,-27.6]],'#2a1d16'); px(g,-2.7,-33,5.4,1,'#43301f');
    [[-3.4,-32],[-3.4,-30],[3.4,-32],[3.4,-30]].forEach(([x,y])=>ci(g,x,y,.6,'#d8d2c0'));
    /* corpo */
    const body=()=>{ g.beginPath(); g.ellipse(0,3.2,8.3,7.4,0,0,7); g.ellipse(0,-5.2,6.6,5.8,0,0,7); };
    g.fillStyle=C; body(); g.fill();
    pg(g,[[-6,-9],[-4.2,-14.5],[-2.4,-9]],C); pg(g,[[6,-9],[4.2,-14.5],[2.4,-9]],C);
    g.save(); g.beginPath(); g.ellipse(0,3.2,8.3,7.4,0,0,7); g.ellipse(0,-5.2,6.6,5.8,0,0,7); g.clip();
    g.fillStyle=CD; g.beginPath(); g.ellipse(2.4,5.4,8.4,7.4,0,0,7); g.ellipse(2,-3.4,6.4,5.8,0,0,7); g.fill();
    g.globalCompositeOperation='source-atop';
    g.fillStyle=C; g.beginPath(); g.ellipse(-.9,2.2,7.1,6.4,0,0,7); g.ellipse(-.9,-5.6,5.8,5,0,0,7); g.fill();
    g.fillStyle=CL; g.beginPath(); g.ellipse(-3.6,-.2,2.2,6,0.1,0,7); g.fill();
    g.restore();
    /* escudo, captadores, ponte, knobs */
    pg(g,[[-4.6,-3],[4.8,-3.4],[5.4,8],[-1,9.4],[-5.2,5]],'#efe6d6');
    px(g,-4,-1.2,7.8,1.7,'#1b1416'); px(g,-4,3.2,7.8,1.7,'#1b1416'); [[-3,-1],[0,-1],[2.4,-1],[-3,3.4],[0,3.4],[2.4,3.4]].forEach(([x,y])=>px(g,x,y,.6,.7,'#a6acb6'));
    px(g,-4.2,7,8.6,1,'#a6acb6'); ci(g,6,3,1,'#b7bcc6'); ci(g,6.2,6.4,1,'#d8d2c0'); px(g,-.4,9.6,1,1,'#7a7f88');
    g.restore();
    /* mãos */
    fist(g,35.2,35.6,4,3.6,S,S2); fist(g,25.2,50.6,4,3.6,S,S2); },
  camera:(g,C,S,S2)=>{
    const st=sh('#d92031',0);
    ln(g,17.5,41,20,29,1.3,st); ln(g,30.5,41,28,29,1.3,st);
    rr(g,15.5,40,17,10.5,1.6,C);
    pg(g,[[15.5,42.4],[15.5,40],[32.5,40],[32.5,42.4]],sh(C,.5)); rr(g,15.5,40,17,3,1.4,'#b9bec8'); px(g,16.5,40.3,15,.6,'#e6e9ee');
    rr(g,18.5,37.8,5,2.6,.8,'#aab0ba'); px(g,19.5,38.2,3,.6,'#dde1e6'); rr(g,27.5,38.6,3,1.8,.6,'#8f95a0'); ci(g,29,39.2,.7,'#d92031');
    for(let i=0;i<7;i++) px(g,16.5+i*2.2,47.8+(i%2)*.9,.6,.6,sh(C,.28));
    ci(g,24,46,5.1,'#101015'); ci(g,24,46,4.3,'#3a3f48'); ci(g,24,46,3.5,'#171a20'); ci(g,24,46,2.4,'#27456f'); ci(g,24,46,1.3,'#0c1420');
    ci(g,22.9,44.6,.9,'#b9d9ff'); px(g,25,47.2,.9,.9,'#6a9ad6'); g.strokeStyle='#9aa0ac'; g.lineWidth=.35; g.beginPath(); g.arc(24,46,4.3,0,7); g.stroke();
    fist(g,13,45.8,3.8,4.2,S,S2); fist(g,31.2,45.8,3.8,4.2,S,S2); },
  celular:(g,C,S,S2)=>{
    rr(g,33,39.5,7.4,12.5,1.5,C); px(g,39.6,41,.8,10,sh(C,-.25)); px(g,33.4,41,.7,9,sh(C,.3));
    rr(g,34,40.4,3.9,3.9,1,'#1c1c24'); ci(g,35.1,41.5,.85,'#3a4a68'); ci(g,36.8,41.5,.85,'#3a4a68'); ci(g,35.1,43.2,.85,'#3a4a68'); px(g,36.8,43,.7,.7,'#f6e7a8');
    pg(g,[[35,48],[39,44.5],[39.6,45.6],[35.6,49.2]],sh(C,.4)); ci(g,36.7,47,.9,sh(C,-.3));
    fist(g,31.2,46.4,3.6,4.8,S,S2); rr(g,39.6,44.2,2,3.4,1,S); },
  caneca:(g,C,S,S2)=>{
    rr(g,33,46,6.4,6.2,1.1,C); px(g,38.2,47,1.2,5,sh(C,-.2)); px(g,33.4,47,.8,4,sh(C,.4));
    el(g,36.2,46.3,3.2,1,'#5a3520'); el(g,35.6,46.1,1.6,.45,'#8a5a3a');
    g.strokeStyle=C; g.lineWidth=1.3; g.beginPath(); g.arc(39.6,49,2,-1.57,1.57); g.stroke();
    pg(g,[[35,48.2],[36,47.6],[37,48.2],[36,50]],'#e8627a');
    fist(g,38.4,47.6,3.4,3.6,S,S2); },
  batonmao:(g,C,S,S2)=>{
    ln(g,34.5,52,36.4,40,2.8,'#26262c'); ln(g,34.2,52,35.9,41,1.1,'#5a5a64');
    px(g,35.2,43,2.5,1,'#c9ccd4');
    ci(g,36.8,37.8,3.1,'#7a7a86'); ci(g,36.8,37.8,2.5,'#4a4a54');
    g.strokeStyle='#9aa0ae'; g.lineWidth=.35; g.beginPath(); g.moveTo(34.2,37.8); g.lineTo(39.4,37.8); g.moveTo(36.8,35.2); g.lineTo(36.8,40.4); g.stroke();
    ci(g,35.7,36.6,.8,'#d8dce6');
    fist(g,32.6,46.6,3.8,4.2,S,S2); },
  garrafa:(g,C,S,S2)=>{
    rr(g,33,39,5.6,13,1.8,'#a9dcf5'); rr(g,33,43.5,5.6,8.5,1.7,'#5db6ea'); px(g,34,44.4,1,6.4,'#cfeeff');
    rr(g,34.1,35.6,3.4,3.6,.8,C); px(g,34.5,36,.8,2.4,sh(C,.35)); px(g,34.8,38.4,2.6,.8,'#cfeaf9');
    px(g,33,46.6,5.6,3,'#f4efe6'); px(g,34,47.5,3.6,1.1,C); px(g,34,49.4,.1,.1,C);
    px(g,37.6,40,.7,10,'rgba(0,0,0,.14)');
    fist(g,31.4,48,3.6,4.2,S,S2); rr(g,38.4,45.8,2,3.2,1,S); },
  batata:(g,C,S,S2)=>{
    const f=[[34,47,33.2,41.6],[35.2,47,35,40.8],[36.4,47,37.2,41.2],[37.6,47,39,43],[34.7,47,34,43.4],[36.9,47,36.2,42.4]];
    f.forEach(([a,b,c,d],i)=>ln(g,a,b,c,d,1.4,i%2?'#f6cf47':'#e3a92b'));
    pg(g,[[33,47],[39.6,47],[38.6,53.2],[34,53.2]],C); pg(g,[[33,47],[34.2,47],[34.8,53.2],[34,53.2]],sh(C,.25));
    pg(g,[[33,47],[39.6,47],[39.5,47.9],[33,47.9]],sh(C,-.3));
    pg(g,[[35,49.4],[36.2,50.6],[37.4,49.4],[37.4,51.2],[35,51.2]],'#f6d14a');
    fist(g,31.4,49,3.4,4.2,S,S2); rr(g,38.8,48.4,2,3.2,1,S); },
  ipad:(g,C,S,S2)=>{
    rr(g,31,37.5,10.4,13.6,1.4,C); rr(g,32.1,38.7,8.2,11.2,.6,'#e3f1ff');
    pg(g,[[32.1,38.7],[40.3,38.7],[40.3,41.5],[32.1,45]],'#ffd9ec');
    px(g,33,39.8,5,1.1,'#fff'); [[33,42.6,'#7ec8ff'],[36,42.6,'#ffb36b'],[33,45.6,'#9be8a8'],[36,45.6,'#e8627a'],[39,42.6,'#c8a2f2']].forEach(([x,y,c])=>rr(g,x,y,2.2,2.2,.6,c));
    px(g,33,48.2,6,.7,'#9aa6b8'); ci(g,36.2,38.1,.3,'#0c0c10');
    fist(g,29.4,47.6,3.6,4.2,S,S2); rr(g,39.2,44.4,2.4,3.4,1,S); },
  notebook:(g,C,S,S2)=>{
    rr(g,31,37.5,11.6,14.4,1.2,'#c7ccd5'); px(g,31,37.8,11.6,1.2,'#e9edf2'); px(g,31,50.2,11.6,1.2,'#9ea3ad'); px(g,41.4,38.5,1.2,12,'#a9aeb8');
    ci(g,36.4,44.4,1.9,'#eef0f4'); ci(g,36.4,44.4,1.1,'#c7ccd5'); rr(g,32.8,39.6,3.4,3.2,.8,C); px(g,33.4,40.2,1.4,.5,sh(C,.5));
    fist(g,29.4,48.4,3.6,4.4,S,S2); },
  lapis:(g,C,S,S2)=>{
    ln(g,35.2,50,39.6,36.4,2.4,C); ln(g,34.8,50,39.1,36.6,.7,sh(C,.4)); ln(g,36,50,40.3,36.3,.7,sh(C,-.3));
    pg(g,[[38.6,37],[40.8,36.2],[40.2,33.2]],'#e8cfa0'); pg(g,[[40,34.6],[40.6,34.4],[40.2,33.1]],'#3a3a40');
    ln(g,34.5,51.2,35.2,49.4,2.4,'#ea7a96'); px(g,34.4,48.6,2.4,.7,'#c9ccd4');
    fist(g,32.4,45.6,3.8,4.2,S,S2); },
  caneta:(g,C,S,S2)=>{
    ln(g,35.2,50,38.8,37.6,1.9,C); ln(g,34.9,50,38.4,37.8,.6,sh(C,.4));
    ln(g,38.6,38.4,39.6,35.8,1.2,'#d7dbe2'); px(g,39.3,34.8,.7,1.4,'#1b1416');
    px(g,36.7,43,.8,5,'#c9ccd4');
    fist(g,32.4,46,3.8,4.2,S,S2); },
  estojo:(g,C,S,S2)=>{
    ln(g,34,46,33.2,41.4,1.7,'#f2c230'); ln(g,36.3,46,36.6,40.4,1.7,'#4aa3e8'); ln(g,38.6,46,40,41.4,1.7,'#e8627a');
    [[33.2,41.1,'#e8cfa0'],[36.6,40.1,'#e8cfa0'],[40,41.1,'#e8cfa0']].forEach(([x,y,c])=>ci(g,x,y,.7,c));
    rr(g,30.8,45,10.4,6.6,2.4,C); px(g,31.6,47.6,8.8,.8,sh(C,-.35)); px(g,31.6,47.2,8.8,.5,sh(C,.4)); rr(g,38.6,46.8,1.3,2.2,.5,'#d4a437');
    pg(g,[[33,49.2],[33.9,50.3],[34.8,49.2],[34.8,50.6],[33,50.6]],'#fff4f8');
    fist(g,29,48.6,3.4,3.8,S,S2); rr(g,39,43.2,2.4,3,1,S); },
  papeis:(g,C,S,S2)=>{
    rr(g,33.4,39,9,12.2,.5,'#d9d3c3'); rr(g,32.6,39.4,9,12.2,.5,'#ece7da'); rr(g,31.8,39.8,9,12.2,.5,'#fffdf6');
    px(g,33,41.4,3.6,1.1,C); [43.8,45.6,47.4,49.2].forEach((y,i)=>px(g,33,y,i===3?3.4:6,.7,'#a4abbe'));
    rr(g,37.6,38.3,1.5,3.8,.7,'#c9a84a');
    fist(g,30.2,48.6,3.4,4,S,S2); rr(g,39.6,45.6,2.2,3.2,1,S); }
};

function pochete(g,C,S,S2){ px(g,13.2,46.6,22,2,sh(C,-.12)); px(g,13.2,46.6,22,.6,sh(C,.28)); rr(g,15,45.8,2.8,3.6,.5,'#c9ccd4');
  rr(g,23.2,46.4,11.4,7.4,3,C); pg(g,[[24,47],[33.8,47],[33.8,48],[24,48]],sh(C,.25)); ln(g,25,49.4,33,49.4,.8,'#d4d4d8'); px(g,31.6,48.6,1.2,2.6,'#d4a437'); px(g,24.2,51.4,10,.7,sh(C,-.3)); }
function ecobag(g,C,S,S2){ const t='#efe3c8',td='#d4c5a2';
  qc(g,36,44.2,36,35,33.8,29.4,1.5,t); qc(g,41.6,44.2,40.6,34,33.8,29.4,1.5,td);
  rr(g,33.2,44,10.6,14.4,.8,t); px(g,42.8,44.6,1,13.6,td); px(g,33.2,57.4,10.6,1,td); px(g,33.2,44,10.6,.9,'#fffaf0');
  pg(g,[[38.4,50.4],[36.9,48.9],[37.1,47.4],[38.4,48],[39.7,47.4],[39.9,48.9]],C); px(g,35.4,53.4,6,.8,C); px(g,36.4,55,4,.7,sh(C,.3)); }
function shoulder(g,C,S,S2){ qc(g,33.6,29.6,35.4,40,36.4,46,1.2,'#2a1d16');
  rr(g,30.6,46,12.6,8.4,1.7,C); pg(g,[[30.6,47.4],[30.6,46],[43.2,46],[43.2,47.4],[37.2,51.8],[30.6,48.6]],sh(C,-.14)); px(g,31.4,46.4,11,.6,sh(C,.3));
  rr(g,36,50,2.4,2.4,.6,'#d4a437'); ci(g,37.2,51.2,.5,'#8a6a1c'); px(g,30.6,53.2,12.6,1.2,sh(C,-.3)); }
function mochilaBack(g,C){ rr(g,9.6,26.6,28.8,27.6,5.2,C); px(g,9.8,30,1,20,sh(C,.25)); rr(g,9.4,40.5,3.4,9.5,1.2,sh(C,-.22)); rr(g,35.2,40.5,3.4,9.5,1.2,sh(C,-.22)); px(g,9.6,52.6,28.8,1.6,sh(C,-.35)); }
function mochilaFront(g,C){ const sd=sh(C,-.26); ln(g,17.2,28.4,16.6,46.4,2.6,sd); ln(g,30.8,28.4,31.4,46.4,2.6,sd);
  px(g,16.4,28.4,.7,17,sh(C,.1)); px(g,30.4,28.4,.7,17,sh(C,.1)); ln(g,17.2,37.6,30.8,37.6,.9,sd); rr(g,22.9,36.9,2.2,1.5,.3,'#c9ccd4');
  rr(g,15.6,45.8,2.4,1.5,.4,'#c9ccd4'); rr(g,30,45.8,2.4,1.5,.4,'#c9ccd4'); }
function mala(g,C,S,S2){ const d=sh(C,-.3);
  ln(g,41.6,56,41.6,48.2,1.3,'#a6acb6'); rr(g,39.6,46.4,4.4,2.2,.9,'#2a2a30');
  rr(g,35.8,55.4,11.4,19.6,2,C); px(g,36.2,56.4,1,17,sh(C,.35)); px(g,46,56.4,.9,17,d);
  [39.2,41.8,44.4].forEach(x=>px(g,x,58,.7,14.6,d)); px(g,35.8,55.4,11.4,1.2,sh(C,.3)); px(g,35.8,73.6,11.4,1.4,d);
  ci(g,38.6,76.2,1.3,'#2a2a30'); ci(g,45,76.2,1.3,'#2a2a30'); ci(g,38.6,76.2,.5,'#9aa0aa'); ci(g,45,76.2,.5,'#9aa0aa');
  rr(g,43.6,59.4,2.4,2.8,.6,'#f6d14a'); fist(g,39.4,45.2,4.6,3.4,S,S2); }
function mic(g,S,S2){ [[35.5,77.6],[45.5,77.6],[40.5,78.8]].forEach(([x,y])=>ln(g,40.5,72.4,x,y,1.4,'#3a3a44'));
  ln(g,40.5,73,40.5,35,1.7,'#4c4c58'); px(g,39.8,36,.6,36,'#9a9aa8'); rr(g,39.2,60,2.6,2.4,.5,'#2a2a30');
  qc(g,40.5,35,40.5,28.4,35.4,27.6,1.5,'#4c4c58'); el(g,34.2,26.2,1.8,3.2,'#26262c',-.5);
  ci(g,32.4,23.2,2.7,'#8a8a96'); ci(g,32.4,23.2,2.1,'#4e4e5a'); g.strokeStyle='#a6acba'; g.lineWidth=.35; g.beginPath(); g.moveTo(30.2,23.2); g.lineTo(34.6,23.2); g.moveTo(32.4,21); g.lineTo(32.4,25.4); g.stroke(); ci(g,31.5,22.2,.7,'#e0e4ee'); }
function cachorro(g,C){ const dk=sh(C,-.35),cr='#f1d9b8';
  rr(g,.6,62.6,3.6,7.4,1.7,dk); rr(g,10.6,62.6,3.6,7.4,1.7,dk);
  rr(g,3.4,70,8,7.4,2.8,C); el(g,7.4,73.6,2,2.6,cr); rr(g,3.6,76,2.8,2,1,cr); rr(g,8.4,76,2.8,2,1,cr);
  ci(g,7.4,66.6,4.4,C); el(g,7.4,69,2.6,1.9,cr); px(g,6.3,68,2.2,1.3,'#1b1416'); px(g,6.9,70.4,1,1.5,'#ff7a9a');
  ci(g,5.5,65.4,.7,'#1b1416'); ci(g,9.3,65.4,.7,'#1b1416'); px(g,5.8,64.9,.3,.3,'#fff'); px(g,9.6,64.9,.3,.3,'#fff');
  px(g,4.5,70.2,5.8,1,'#d92031'); ci(g,7.4,71.8,.7,'#f6d14a'); }

/* ---- orquestra: tira os props antigos, desenha os novos por cima do personagem ---- */
const prev=avDrawChar;
avDrawChar=function(L){
  const ac=(L&&L.acc)||{};
  const mine=OLD.concat(NEW.map(x=>x[0])).filter(k=>ac[k]);
  if(!mine.length) return prev(L);
  const L2=Object.assign({},L,{acc:Object.assign({},ac)}); mine.forEach(k=>{ delete L2.acc[k]; });
  const cv=prev(L2), out=cv.getContext('2d');
  const S=(window.AVO&&AVO.skins&&AVO.skins[L.skin])||'#dca681', S2=sh(S,-.16);
  const accC=(k,d)=>{ const i=(L.accC||{})[k]; return (i!=null&&window.AVO&&AVO.cloth&&AVO.cloth[i])?AVO.cloth[i][1]:d; };
  const D={guitarra:'#c41e30',camera:'#2b2b32',celular:'#d92031',caneca:'#f4efe6',batonmao:'#2a2a30',garrafa:'#2a6fb0',batata:'#d92031',ipad:'#2c2c32',notebook:'#ff5fa2',lapis:'#f2c230',caneta:'#2a6fb0',estojo:'#ff8ac0',papeis:'#e8627a',pochete:'#8a5a3c',ecobag:'#ff5fa2',shoulder:'#7a2433',mochila:'#5a3a7a',bolsa:'#7a2433',mala:'#2fa5a0',cachorro:'#c98a4b',microfone:'#4c4c58'};
  const C=k=>accC(k,D[k]);
  try{
    if(mine.includes('mochila')){ put(out,g=>mochilaBack(g,C('mochila')),true); }
    if(mine.includes('cachorro')) put(out,g=>cachorro(g,C('cachorro')));
    if(mine.includes('mala')) put(out,g=>mala(g,C('mala'),S,S2));
    if(mine.includes('microfone')) put(out,g=>mic(g,S,S2));
    if(mine.includes('bolsa')){ const bc=C('bolsa'); put(out,g=>{ qc(g,31.4,29,28,40,15.4,46,1.3,'#2a1d16'); rr(g,9.6,45.6,9.6,8.2,1.6,bc); pg(g,[[9.6,47],[9.6,45.6],[19.2,45.6],[19.2,47],[14.4,50.6],[9.6,48]],sh(bc,-.14)); rr(g,13.4,49.2,2,2,.5,'#d4a437'); px(g,9.6,52.6,9.6,1.2,sh(bc,-.3)); }); }
    if(mine.includes('shoulder')) put(out,g=>shoulder(g,C('shoulder'),S,S2));
    if(mine.includes('ecobag')) put(out,g=>ecobag(g,C('ecobag'),S,S2));
    if(mine.includes('pochete')) put(out,g=>pochete(g,C('pochete'),S,S2));
    if(mine.includes('mochila')) put(out,g=>mochilaFront(g,C('mochila')));
    ['guitarra','camera','celular','caneca','batonmao','garrafa','batata','ipad','notebook','lapis','caneta','estojo','papeis'].forEach(k=>{ if(mine.includes(k)) put(out,g=>PROPS[k](g,C(k),S,S2)); });
    if(mine.includes('caneca')){ out.save(); out.fillStyle='rgba(255,255,255,.55)'; [[35,43],[36,41],[35,39],[37,42]].forEach(([x,y])=>out.fillRect(x,y,1,1)); out.restore(); }
  }catch(e){ console.error('props',e); }
  return cv; };
if(window.AVV2&&AVV2.polishWrap&&false) avDrawChar=AVV2.polishWrap(avDrawChar);
})();
