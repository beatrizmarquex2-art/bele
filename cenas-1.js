/* ======== BELE · cenas — lote 1 ========
   de mãos dadas · sorvete juntas  (as outras ficam em cenas-2.js e cenas-3.js) */
(function(){
"use strict";
const BC=window.BeleCenas; if(!BC) return;
const C=BC.Core, {W,H,R,P,line,disc,ring,shade,mix,clamp,ease,T,rad,glyph,put,handPos,OX,OY}=C;
const G=92;                                           /* chão das cenas em pé */
const TOP=G-78;                                       /* y do topo do sprite 48x80 em pé */
const blink=(t,k)=>{ const u=(t*0.9+(k||0)*1.7)%3.2; return u>3.0; };   /* piscar de vez em quando */
const sin=Math.sin, cos=Math.cos, PI=Math.PI;
/* posição de uma mão no cenário, considerando a inclinação do tronco */
function handAt(x0,y0,pose,side){ const ar=side==="L"?pose.aL:pose.aR; const h=handPos(side,ar[0],ar[1]); let hx=h[0],hy=h[1]; const lean=pose.lean||0; if(hy<55) hx+=Math.round(lean*(55-hy)); return [x0+hx,y0+hy]; }
/* mão de pele (para "segurar" um prop por cima dele) */
function fingers(g,x,y,sk){ R(g,x-1,y-1,3,3,"#0d0b0d"); R(g,x-1,y-1,3,2,sk); P(g,x,y+1,sk); }
const skinOf=rig=>{ try{ return AVO.skins[rig.L.skin]; }catch(e){ return "#dca681"; } };
function bgSunset(E,sunY){ const {g,M,t}=E; C.skyGrad(g,M,84); const sy=sunY==null?52:sunY;
  for(let r=26;r>=12;r-=4){ g.globalAlpha=.10; disc(g,72,sy,r,"#fff6d8"); } g.globalAlpha=1; disc(g,72,sy,11,"#fff3c4"); disc(g,72,sy,9,"#ffe38f");
  C.stars(g,18,t,"#ffffff");
  /* nuvens que passam devagar */
  [[(t*1.2)%190-30,14,"#ffffffcc"],[(t*0.8+70)%190-30,28,"#ffffffaa"]].forEach(([x,y,c])=>C.cloud(g,x,y,c)); }
function hills(g,col1,col2){ g.fillStyle=col1; for(let x=0;x<W;x++){ const y=68+Math.round(5*sin(x*.05)+3*sin(x*.13)); g.fillRect(x,y,1,H-y); }
  g.fillStyle=col2; for(let x=0;x<W;x++){ const y=76+Math.round(3*sin(x*.07+2)+2*sin(x*.19)); g.fillRect(x,y,1,H-y); } }
function tree(g,x,y,s,c1,c2){ R(g,x-1,y-s*2,2,s*2+2,"#3a2418"); disc(g,x,y-s*2-s,s+2,c1); disc(g,x-s,y-s*2,s,c2); disc(g,x+s,y-s*2+1,s,c2); }
function lamp(g,x,y,on,t){ R(g,x,y-34,2,34,"#2b2230"); R(g,x-3,y-37,8,3,"#2b2230"); R(g,x-2,y-34,6,2,"#3a2e40");
  if(on){ g.globalAlpha=.22; disc(g,x+1,y-34,13,"#ffd98a"); g.globalAlpha=.20; disc(g,x+1,y-34,8,"#ffe9b0"); g.globalAlpha=1; R(g,x-1,y-36,5,2,"#fff0b8"); } else R(g,x-1,y-36,5,2,"#7a6f66"); }
function grass(g,t,col,col2){ for(let x=0;x<W;x+=3){ const h=2+((x*7)%3), sw=Math.round(sin(t*2+x*.4)); R(g,x+sw,G+2-h,1,h,(x%2)?col:col2); } }

/* ================= 1) DE MÃOS DADAS ================= */
BC.add("maos",{name:"de mãos dadas",emoji:"🤝",desc:"pôr do sol, mãos que se encontram sem pedir licença",len:26,
 story:[
  {at:0, text:"o sol tava indo embora e a gente nem percebeu a hora passar."},
  {at:5, text:"{a} procurou a mão de {b} sem nem olhar. {b} deixou."},
  {at:10,text:"dedos entrelaçados. nenhuma das duas falou nada."},
  {at:15,text:"{b} olhou de lado… {a} já tava olhando."},
  {at:20,text:"e ficaram assim, só se olhando, até as luzes da rua acenderem."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const len=26, tt=t%len;
  const lampsOn=tt>19.5;
  bgSunset(E,T(46,62,clamp(tt/len,0,1)));
  hills(g,mix(M.sky[1],"#3a1f4a",.55),mix(M.sky[1],"#2a1538",.75));
  tree(g,12,76,5,"#2c4a3a","#35604a"); tree(g,128,74,6,"#2c4a3a","#35604a"); tree(g,112,78,4,"#2f5440","#3a6a52");
  /* chão */
  R(g,0,G-6,W,H-G+6,M.ground); R(g,0,G-6,W,2,shade(M.ground,.18)); for(let x=0;x<W;x+=12) R(g,x+(((x/12)|0)%2)*6,G+6,6,1,shade(M.ground,-.12));
  lamp(g,20,G-4,lampsOn,t); lamp(g,124,G-4,lampsOn,t);
  /* fases */
  const reach=ease(clamp((tt-4)/2.8,0,1)), hold=tt>=7, face=ease(clamp((tt-13)/2.2,0,1));
  const swing=hold?0:sin(tt*3)*3, sq=(tt>18.6&&tt<19.4)?1:0;
  const aA=T(3,36,reach)+(hold?sin(tt*1.9)*1.2:swing), aB=T(3,36,reach)+(hold?sin(tt*1.9)*1.2:-swing);
  const bob=Math.round(sin(tt*1.7)*.5+.5);
  const A={legs:"stand",lean:.03*face,headLean:.11*face,headDy:bob,aL:[3-swing*.4,0],aR:[aA,0],eyes:blink(tt,0)?"closed":null,mouth:face>.5?"smile":null,lookX:face>.5?1:0};
  const B={legs:"stand",lean:-.03*face,headLean:-.11*face,headDy:Math.round(sin(tt*1.7+1)*.5+.5),aR:[3+swing*.4,0],aL:[aB,0],eyes:blink(tt,1)?"closed":null,mouth:face>.5?"smile":null,lookX:face>.5?-1:0};
  const ax=22, bx=72+(hold?0:0);
  put(g,rigs.a,A,ax,TOP+bob*0,false); put(g,rigs.b,B,bx,TOP,false);
  /* mãos juntas */
  if(hold){ const h1=handAt(ax,TOP,A,"R"), h2=handAt(bx,TOP,B,"L"); const mx=Math.round((h1[0]+h2[0])/2), my=Math.round((h1[1]+h2[1])/2);
    R(g,mx-4,my-2,8,5,"#0d0b0d"); R(g,mx-3,my-1,4,3,skinOf(rigs.a)); R(g,mx,my-1,3,3,skinOf(rigs.b)); P(g,mx,my,shade(skinOf(rigs.a),-.2)); P(g,mx-1,my+1,shade(skinOf(rigs.b),-.18));
    if(sq){ fx.add({x:mx-3,y:my-8,g:"heart2",c:M.accent,life:2.2,vy:-9,sway:2}); }
    /* coração a cada pouco */
    if(Math.floor(tt*2)%5===0&&E.f%6===0&&tt>9) fx.add({x:mx-3+((E.f*7)%9-4),y:my-10,g:"heart",c:Math.random()>.5?M.accent:"#ffffff",life:2.6,vy:-7,sway:2.5});
  }
  grass(g,t,"#5a8f5a","#4a7a4c");
  /* pétalas */
  for(let i=0;i<7;i++){ const px=(t*9*(.6+i*.13)+i*37)%(W+20)-10, py=(20+i*11+sin(t*.8+i)*5+t*3)%90; R(g,px,py,2,1,i%2?"#ffd0e4":"#ffffff"); }
  fx.draw(g);
  if(lampsOn){ g.fillStyle="rgba(20,10,40,.16)"; g.fillRect(0,0,W,H); disc(g,21,G-38,12,"rgba(255,220,140,.12)"); }
 }});

/* ================= 2) SORVETE JUNTAS ================= */
function cone(g,x,y,flavor,t,tilt){ /* (x,y) = ponta de baixo do cone ; sorvete em cima */
  const wf="#d9a55f", wd="#b9823f";
  for(let i=0;i<9;i++){ const w=1+Math.floor(i*.55); R(g,x-w+Math.round(tilt*i*.4),y-i,w*2+1,1,i%3===0?wd:wf); }
  const cx=x+Math.round(tilt*4), cy=y-13;
  disc(g,cx,cy,5,"#0d0b0d"); disc(g,cx,cy,4,flavor); P(g,cx-2,cy-2,shade(flavor,.35)); P(g,cx-1,cy-3,shade(flavor,.35));
  disc(g,cx-1,cy-6,3,"#0d0b0d"); disc(g,cx-1,cy-6,2,shade(flavor,.12)); P(g,cx-2,cy-7,shade(flavor,.4));
  R(g,cx-4,cy+2,9,2,shade(flavor,-.12)); }
function bench(g){ /* banco de ripas visto de frente */
  R(g,16,50,112,3,"#6b4a30"); for(let i=0;i<3;i++) R(g,16,55+i*6,112,4,i%2?"#7a5738":"#6b4a30"); R(g,16,49,112,1,"#9a7249");
  R(g,20,50,4,40,"#4a3322"); R(g,120,50,4,40,"#4a3322");
  R(g,12,70,120,4,"#8a6440"); R(g,12,70,120,1,"#b08856"); R(g,12,74,120,2,"#4a3322"); R(g,18,76,4,14,"#4a3322"); R(g,122,76,4,14,"#4a3322"); }
function sea(g,t,M){ const y0=52; R(g,0,y0,W,H-y0,mix(M.sky[1],"#2a6a8a",.6)); for(let y=0;y<14;y++){ const k=y/14; R(g,0,y0+y,W,1,mix(mix(M.sky[1],"#7fb8d8",.55),mix(M.sky[1],"#1f5a7a",.7),k)); }
  for(let i=0;i<22;i++){ const x=(i*29+Math.floor(t*10*((i%3)+1)*.4))%W, y=y0+3+(i*7)%12; R(g,x,y,5+(i%3)*2,1,"rgba(255,255,255,.55)"); } }
BC.add("sorvete",{name:"sorvete juntas",emoji:"🍦",desc:"banco da orla, dois sabores, uma lambuzada",len:28,
 story:[
  {at:0, text:"parada obrigatória: o carrinho de sorvete da orla."},
  {at:5, text:"{a} de morango. {b} de pistache. ninguém discute."},
  {at:10,text:"primeira lambida… e o mundo ficou em silêncio."},
  {at:15,text:"{b} derrubou um pouquinho na blusa. {a} quase morreu de rir."},
  {at:20,text:"trocaram de sabor sem avisar. como sempre."},
  {at:24,text:"brindaram com os cones. tim-tim de sorvete. melhor tarde da vida."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const len=28, tt=t%len;
  C.skyGrad(g,M,56); disc(g,100,34,10,"#fff3c4"); g.globalAlpha=.14; disc(g,100,34,18,"#fff6d8"); g.globalAlpha=1;
  [[(t*1.1)%190-30,12,"#ffffffcc"],[(t*.7+90)%190-30,24,"#ffffffaa"]].forEach(([x,y,c])=>C.cloud(g,x,y,c));
  sea(g,t,M); R(g,0,66,W,H-66,"#8f7a62"); for(let x=0;x<W;x+=8) R(g,x,88,1,H-88,"#7a6650"); R(g,0,66,W,2,"#b5a088");
  /* gaivota */
  const gx=(t*8)%190-20, gy=20+sin(t*2)*3; P(g,gx,gy,"#fff"); P(g,gx+1,gy-1,"#fff"); P(g,gx+2,gy,"#fff"); P(g,gx+3,gy-1,"#fff"); P(g,gx+4,gy,"#fff");
  bench(g);
  /* cena */
  const lick=(k)=>{ const u=((tt-k)%3.6+3.6)%3.6; return u<1.5?ease(u<.75?u/.75:(1.5-u)/.75):0; };
  const lA=tt>=8.5&&tt<14.5?lick(9):0, lB=tt>=9.4&&tt<17?lick(10.2):0;
  const swap=ease(clamp((tt-19.5)/2.2,0,1))*(tt<23?1:0);       /* cones se cruzam e trocam de cor */
  const swapped=tt>=20.7;
  const raise=ease(clamp((tt-4.6)/1.4,0,1));
  const laugh=(tt>15.4&&tt<19)?1:0;
  const cheers=ease(clamp((tt-23.2)/1.1,0,1))*(tt<27.2?1:ease(clamp((28-tt)/.8,0,1)));
  const hb=Math.round(sin(tt*1.9)*.5+.5), hb2=Math.round(sin(tt*1.9+1.2)*.5+.5);
  const idleA=raise<.5?[5,-20]:[24-swap*14,-80];                /* segurando o cone na frente */
  const cA=T(idleA[0],-6,cheers), cE=T(idleA[1],-168,cheers);
  const A={legs:"sit",lean:.03+cheers*.03,headLean:.04+lA*.05+cheers*.07+(laugh?sin(tt*14)*.012:0),headDy:hb,
    aL:[6,-10],aR:lA>0?[45,-173]:[cA,cE],
    eyes:(lA>.4||blink(tt,0)||laugh||cheers>.6)?"closed":null,mouth:lA>.3?"o":(cheers>.4?"grin":(laugh?"grin":"smile")),lookX:0};
  const B={legs:"sit",lean:-.03-cheers*.03,headLean:-.04-lB*.05-cheers*.07+(laugh?-sin(tt*14)*.012:0),headDy:hb2,
    aR:[6,-10],aL:lB>0?[45,-173]:[cA,cE],
    eyes:(lB>.4||blink(tt,1)||cheers>.6)?"closed":null,mouth:lB>.3?"o":(laugh||cheers>.4?"grin":"smile"),lookX:0};
  const ax=32, bx=64, ty=14;
  put(g,rigs.a,A,ax,ty,false); put(g,rigs.b,B,bx,ty,false);
  /* sorvetes */
  const skA=skinOf(rigs.a), skB=skinOf(rigs.b);
  const fa="#ff7fa8", fb="#9fd68a";
  const ha=handAt(ax,ty,A,"R"), hb_=handAt(bx,ty,B,"L");
  const tA=swapped?fb:fa, tB=swapped?fa:fb;
  cone(g,Math.round(ha[0]),Math.round(ha[1]+4),tA,t,lA>0?.9:cheers*1.2); fingers(g,Math.round(ha[0]),Math.round(ha[1]),skA);
  cone(g,Math.round(hb_[0]),Math.round(hb_[1]+4),tB,t,lB>0?-.9:-cheers*1.2); fingers(g,Math.round(hb_[0]),Math.round(hb_[1]),skB);
  /* gota derretendo na blusa dela */
  if(tt>14.6&&tt<24){ const dy=Math.min(12,(tt-14.6)*6); R(g,Math.round(hb_[0])+3,Math.round(hb_[1]-3+dy),1,2,fb); }
  if(tt>15.2) R(g,bx+22,ty+41,3,2,fb);
  if(cheers>.95&&E.f%4===0) fx.add({x:Math.round((ha[0]+hb_[0])/2)-2+((E.f*5)%7-3),y:ty+6,g:"spark",c:"#fff6a8",life:1,vy:-10,sway:2});
  if(laugh&&E.f%5===0) fx.add({x:ax+30+((E.f*3)%12),y:ty+4,g:"spark",c:"#fff6a8",life:1.2,vy:-10,sway:3});
  if(tt>9.5&&E.f%18===0) fx.add({x:W/2-3+((E.f*5)%11-5),y:44,g:"heart",c:M.accent,life:2.4,vy:-8,sway:3});
  if(tt>24&&E.f%7===0) fx.add({x:ax+34+((E.f*5)%13),y:ty+2,g:"heart",c:"#ffffff",life:1.8,vy:-9,sway:3});
  fx.draw(g);
 }});
})();
