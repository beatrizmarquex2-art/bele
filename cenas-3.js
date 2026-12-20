/* ======== BELE · cenas — lote 3 ========
   fone dividido · almoço · abraço e beijo · bandeiras */
(function(){
"use strict";
const BC=window.BeleCenas; if(!BC) return;
const C=BC.Core, {W,H,R,P,line,disc,ring,shade,mix,clamp,ease,T,glyph,put,reach,handPos}=C;
const sin=Math.sin, cos=Math.cos, PI=Math.PI;
const blink=(t,k)=>{ const u=(t*0.9+(k||0)*1.7)%3.4; return u>3.2; };
const skinOf=rig=>{ try{ return AVO.skins[rig.L.skin]; }catch(e){ return "#dca681"; } };
function ell(g,cx,cy,rx,ry,c){ g.fillStyle=c; for(let y=-ry;y<=ry;y++){ const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.01)))); g.fillRect(Math.round(cx)-w,Math.round(cy)+y,w*2+1,1); } }
function hand(g,x,y,sk){ R(g,x-1,y-1,3,3,"#0d0b0d"); R(g,x-1,y-1,3,2,sk); P(g,x,y+1,shade(sk,-.15)); }
const worldHand=(x0,y0,pose,side)=>{ const a=side==="L"?pose.aL:pose.aR; const h=handPos(side,a[0],a[1]); let hx=h[0],hy=h[1]; if(hy<55) hx+=Math.round((pose.lean||0)*(55-hy)); return [x0+hx,y0+hy]; };
function floor(g,y,c1,c2){ R(g,0,y,W,H-y,c1); for(let yy=y;yy<H;yy+=6) R(g,0,yy,W,1,c2); }

/* ================= FONE DIVIDIDO ================= */
function city(g,t,M){ C.skyGrad(g,M,70); C.stars(g,18,t,"#fff");
  const cols=["#2b2145","#37285a","#241a3c"]; for(let i=0;i<14;i++){ const x=i*11-4, h=22+((i*37)%26); R(g,x,70-h,10,h,cols[i%3]); for(let y=70-h+3;y<66;y+=5) for(let xx=x+2;xx<x+9;xx+=4) if(((xx*7+y*3+Math.floor(t*.4+i))%5)>1) P(g,xx,y,"#ffd98a"); }
  R(g,0,70,W,4,"#0d0b0d"); R(g,0,74,W,H-74,"#2a2036"); for(let x=0;x<W;x+=12) R(g,x,74,1,H-74,"#221a2d"); }
BC.add("fone",{name:"fone dividido",emoji:"🎧",desc:"um fone pra duas, a cidade lá embaixo",len:30,
 story:[
  {at:0, text:"terraço, fim de tarde. {a} tirou um fone do bolso e entregou o outro."},
  {at:6, text:"“ouve essa. escolhi pensando em você.” {b} colocou o fone sem pensar duas vezes."},
  {at:12,text:"o fio é curto, então as duas precisaram chegar mais perto. ninguém reclamou."},
  {at:19,text:"o refrão veio e as duas balançaram juntas, no mesmo tempo."},
  {at:25,text:"{b} encostou a cabeça. a música acabou. nenhuma das duas trocou de faixa."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const tt=t%30;
  city(g,t,M);
  R(g,10,72,124,8,"#0d0b0d"); R(g,11,73,122,6,"#4a3f5c"); R(g,11,73,122,1,"#6a5d80");
  const come=ease(clamp((tt-11)/3,0,1)), close=ease(clamp((tt-24)/2.5,0,1));
  const beat=(tt>=6)?Math.sin((tt-6)*PI*2*(1.7*M.spd)):0; const bob=beat>.3?1:0;
  const ax0=30+Math.round(come*10), bx0=72-Math.round(come*8); const y0=16;
  const A={legs:"sit",lean:.02+close*.01,headLean:.03+(tt>12?beat*.04:0)+close*.04,headDy:tt>=6?bob:0,
    aL:reach("L",ax0,y0,ax0+8,y0+44,"down"),aR:tt<6?reach("R",ax0,y0,ax0+36+Math.round(T(0,6,ease(clamp(tt/3,0,1)))),y0+30,"out"):reach("R",ax0,y0,ax0+22,y0+46,"down"),
    eyes:(tt>14&&blink(tt,0)||tt>17&&tt<20||close>.5)?"closed":null,mouth:tt>19?"grin":"smile",lookX:tt<6?1:0};
  const B={legs:"sit",lean:-.02-close*.01,headLean:-.03-(tt>12?beat*.04:0)-close*.1,headDx:-close*2,headDy:tt>=6?bob:0,
    aL:reach("L",bx0,y0,bx0+8-6,y0+44,"down"),aR:reach("R",bx0,y0,bx0+40,y0+46,"down"),
    eyes:(tt<7?(blink(tt,1)?"closed":null):(tt>17&&tt<22||close>.2)?"closed":null),mouth:tt>19?"open":"smile",lookX:tt<6?-1:0};
  put(g,rigs.a,A,ax0,y0,false); put(g,rigs.b,B,bx0,y0,false);
  const sk=skinOf(rigs.a);
  /* ouvidos (aprox.) e fio compartilhado */
  const ea=[ax0+34+Math.round(A.headLean*9)+0,y0+16+A.headDy], eb=[bx0+14+Math.round(B.headLean*9)+(B.headDx||0),y0+16+B.headDy];
  if(tt>=3){ const sh=tt>=6; const ex=sh?eb:[ea[0]+14,ea[1]-10];
    const seg=14; let px=ea[0],py=ea[1]; for(let i=1;i<=seg;i++){ const k=i/seg; const x=T(ea[0],ex[0],k), y=T(ea[1],ex[1],k)+sin(k*PI)*(sh?8-close*5:3); line(g,px,py,x,y,"#efe9df",1); px=x; py=y; }
    R(g,ea[0]-1,ea[1],3,3,"#efe9df"); P(g,ea[0],ea[1]+1,"#9a8f80"); if(sh){ R(g,ex[0]-1,ex[1],3,3,"#efe9df"); P(g,ex[0],ex[1]+1,"#9a8f80"); } }
  /* celular com barras de som */
  const ph=[ax0+14,y0+44]; if(tt>=3){ R(g,ph[0]-5,ph[1]-1,11,16,"#0d0b0d"); R(g,ph[0]-4,ph[1],9,14,"#1b1730"); for(let i=0;i<5;i++){ const h=2+Math.round((tt>=6?(.5+.5*sin(t*7*M.spd+i*1.7)):0)*7); R(g,ph[0]-3+i*2,ph[1]+12-h,1,h,M.accent); } hand(g,ph[0]+5,ph[1]+9,sk); }
  if(tt>=6&&E.f%7===0) fx.add({x:(ax0+bx0)/2+24+((E.f*5)%14-7),y:12,g:E.f%14===0?"note":"heart",c:E.f%14===0?"#fff":M.accent,life:2.6,vy:-8,sway:4});
  fx.draw(g); }});

/* ================= ALMOÇO ================= */
function plate(g,cx,cy,food,t){ ell(g,cx,cy,12,4,"#0d0b0d"); ell(g,cx,cy,11,3,"#efe9df"); ell(g,cx,cy,8,2,"#d8d1c4");
  if(food>0){ ell(g,cx,cy-1,Math.round(6*food)+1,2,"#e9a53b"); for(let i=0;i<3;i++) P(g,cx-4+i*3,cy-2,"#c9362e"); P(g,cx+1,cy-3,"#3a8a4a"); } }
BC.add("almoco",{name:"almoçando",emoji:"🍝",desc:"domingo, macarronada e muita conversa",len:28,
 story:[
  {at:0, text:"domingo, meio-dia. {a} fez a macarronada, {b} só provou “pra ver se tá bom”."},
  {at:6, text:"primeira garfada. {b} fechou os olhos: “tá… muito bom, tá?”"},
  {at:12,text:"conversa vai, conversa vem. as duas rindo de uma história velha."},
  {at:19,text:"{a} limpou o molho do queixo de {b} com o guardanapo. sem pressa."},
  {at:24,text:"um brinde com suco. à mesa, ao domingo, a nós."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const tt=t%28;
  R(g,0,0,W,72,mix("#f2d9a8",M.sky[0],.25)); for(let y=0;y<72;y+=2) R(g,0,y,W,1,mix("#f2d9a8",M.sky[0],.2+y*.001));
  R(g,100,10,34,34,"#0d0b0d"); R(g,102,12,30,30,"#cfe8ff"); R(g,116,12,2,30,"#0d0b0d"); R(g,102,26,30,2,"#0d0b0d"); g.globalAlpha=.25; R(g,0,0,100,2,"#fff"); g.globalAlpha=1;
  R(g,12,18,24,16,"#0d0b0d"); R(g,14,20,20,12,"#e9a53b"); glyph(g,"heart",21,23,"#c9362e");
  floor(g,72,"#b98a5a","#a37548");
  const ax0=22, bx0=74, y0=14;
  const eat=(k)=>{ const u=((tt-k)%5)/5; return u>0&&u<1?u:0; };
  const eatA=tt>=5&&tt<22?eat(5):0, eatB=tt>=7&&tt<22?((tt-7)%6)/6:0;
  const toast=tt>=24, up=toast?ease(clamp((tt-24.2)/1,0,1)):0, clink=toast&&tt>26?ease(clamp((tt-26)/.4,0,1)):0;
  const talk=tt>=10&&tt<19; const lau=(tt>=14&&tt<17);
  const mouthPos=(x0)=>[x0+24,y0+27];
  const fkA=reach("R",ax0,y0,T(ax0+44,mouthPos(ax0)[0]+4,Math.sin(eatA*PI)),T(y0+52,mouthPos(ax0)[1]+3,Math.sin(eatA*PI)),"down");
  const fkB=reach("L",bx0,y0,T(bx0+6,mouthPos(bx0)[0]-4,Math.sin(eatB*PI)),T(y0+52,mouthPos(bx0)[1]+3,Math.sin(eatB*PI)),"down");
  const wipe=tt>=19&&tt<22.5?ease(clamp((tt-19)/1,0,1))*(1-ease(clamp((tt-21.5)/1,0,1))):0;
  const A={legs:"sit",lean:.02,headLean:.04+lau*.05,headDy:lau&&((tt*8)%1<.5)?1:0,
    aL:toast?reach("L",ax0,y0,ax0+50-clink*12,T(y0+48,y0+32,up),"up"):reach("L",ax0,y0,ax0+4,y0+54,"down"),aR:toast?[8,-20]:(wipe>0?reach("R",ax0,y0,bx0-2,y0+30,"out"):fkA),
    eyes:blink(tt,0)||lau?"closed":null,mouth:eatA>.4&&eatA<.7?"open":(talk&&((tt*3)%1)<.5?"open":(lau?"grin":"smile")),lookX:1};
  const B={legs:"sit",lean:-.02,headLean:-.04-lau*.05,headDy:lau&&((tt*8)%1<.5)?0:(lau?1:0),
    aL:toast?[8,-20]:fkB,aR:toast?reach("R",bx0,y0,bx0-2+clink*12,T(y0+48,y0+32,up),"up"):reach("R",bx0,y0,bx0+44,y0+54,"down"),
    eyes:(tt>=6&&tt<9)||blink(tt,1)||lau?"closed":null,mouth:eatB>.4&&eatB<.7?"open":(talk&&((tt*3+.5)%1)<.5?"open":(lau?"grin":"smile")),lookX:-1};
  put(g,rigs.a,A,ax0,y0,false); put(g,rigs.b,B,bx0,y0,false);
  /* mesa na frente */
  R(g,6,76,132,6,"#0d0b0d"); R(g,7,77,130,4,"#f4ecdc"); for(let x=8;x<136;x+=8){ R(g,x,77,4,4,"#e0a6b6"); } R(g,7,81,130,3,"#0d0b0d"); R(g,8,82,128,12,"#d86a82"); for(let x=8;x<136;x+=8) R(g,x,82,4,12,"#c9566e");
  plate(g,ax0+26,79,1-.5*(tt>=5?clamp((tt-5)/17,0,1):0)); plate(g,bx0+24,79,1-.5*(tt>=7?clamp((tt-7)/15,0,1):0));
  R(g,60,70,7,10,"#0d0b0d"); R(g,61,71,5,8,"#c9362e"); /* travessa de molho */
  R(g,60,66,7,3,"#0d0b0d"); R(g,61,67,5,2,"#efe9df"); if(E.f%7===0) fx.add({x:63,y:66,g:"dot",c:"rgba(255,255,255,.8)",life:1.5,vy:-6,sway:1.5});
  const sk=skinOf(rigs.a), sk2=skinOf(rigs.b);
  const hA=worldHand(ax0,y0,A,"R"), hB=worldHand(bx0,y0,B,"L");
  if(!toast){ line(g,hA[0],hA[1],hA[0]+3,hA[1]-3,"#c9c3b8",1); P(g,hA[0]+4,hA[1]-4,"#e9a53b"); hand(g,Math.round(hA[0]),Math.round(hA[1]),sk);
    line(g,hB[0],hB[1],hB[0]-3,hB[1]-3,"#c9c3b8",1); P(g,hB[0]-4,hB[1]-4,"#e9a53b"); hand(g,Math.round(hB[0]),Math.round(hB[1]),sk2); }
  else { const gl=(h,s)=>{ R(g,h[0]-2,h[1]-6,6,9,"#0d0b0d"); R(g,h[0]-1,h[1]-5,4,7,"#ffb347"); R(g,h[0]-1,h[1]-5,4,1,"#ffe0a0"); hand(g,Math.round(h[0]),Math.round(h[1]),s); };
    gl(worldHand(ax0,y0,A,"L"),sk); gl(worldHand(bx0,y0,B,"R"),sk2); if(clink>.9&&E.f%2===0){ fx.add({x:(ax0+bx0)/2+30,y:50,g:"spark",c:"#fff6a8",life:.6,vy:-6,sway:2}); } }
  if(tt>6&&tt<12&&E.f%10===0) fx.add({x:bx0+20,y:10,g:"heart",c:M.accent,life:2,vy:-7,sway:3});
  if(lau&&E.f%6===0) fx.add({x:ax0+38+((E.f*3)%16),y:12,g:"spark",c:"#fff6a8",life:1,vy:-5,sway:2});
  if(toast&&E.f%8===0) fx.add({x:60+((E.f*5)%22),y:30,g:"heart",c:M.accent,life:2.4,vy:-8,sway:3});
  fx.draw(g); }});

/* ================= ABRAÇO E BEIJO ================= */
BC.add("abraco",{name:"abraço e beijo",emoji:"💞",desc:"um abraço que demora, um beijinho que fica",len:28,
 story:[
  {at:0, text:"fim de noite, luzinhas acesas. {a} chegou perto sem dizer nada."},
  {at:6, text:"o abraço veio devagar. {b} escondeu o rosto no pescoço de {a}."},
  {at:13,text:"ficaram assim, balançando de leve, no ritmo de uma música que ninguém tava tocando."},
  {at:19,text:"{a} deu um beijo na bochecha de {b}. depois outro, bem pertinho do sorriso."},
  {at:24,text:"testa com testa, olhos fechados. o resto do mundo podia esperar."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const tt=t%28;
  R(g,0,0,W,74,mix("#241638",M.sky[1],.30)); for(let y=0;y<74;y+=2) R(g,0,y,W,1,mix("#241638",M.sky[1],.22+y*.001)); C.stars(g,22,t,"#fff");
  for(let i=0;i<16;i++){ const x=4+i*9, y=8+Math.round(4*sin(i*.8+t*.6)); const on=Math.floor(t*1.6+i*1.3)%5!==0; R(g,x,y,2,2,on?"#fff0b8":"#8a7a50"); if(on){ g.globalAlpha=.16; disc(g,x+1,y+1,5,"#ffe0a0"); g.globalAlpha=1; } }
  R(g,0,74,W,H-74,"#2f2340"); for(let y=74;y<H;y+=6) R(g,0,y,W,1,"#271c36");
  g.globalAlpha=.16; disc(g,72,70,50,M.accent); g.globalAlpha=1;
  const near=ease(clamp((tt-1)/4,0,1)); const sway=tt>=13&&tt<24?Math.sin((tt-13)*1.5):0;
  const ax0=Math.round(T(20,38,near)), bx0=Math.round(T(84,64,near)); const y0=16;
  const hugA=ease(clamp((tt-5)/2,0,1)), kiss=tt>=19&&tt<23.5, k2=kiss?Math.sin((tt-19)*PI/2.2):0, fore=ease(clamp((tt-23.8)/1.5,0,1));
  /* braços: A abraça por cima, B por baixo/pela cintura */
  const A={legs:"stand",lean:.03*hugA+sway*.012,headLean:.04+(.06*k2)+.07*fore,headDx:Math.round(hugA*4),
    aL:tt<5?[4,-8]:reach("L",ax0,y0,bx0+8,y0+34,"in"),aR:tt<5?[4,-8]:reach("R",ax0,y0,bx0+30,y0+28,"out"),
    eyes:(tt>6||blink(tt,0))?"closed":null,mouth:kiss&&k2>.5?"kiss":"smile",lookX:1};
  const B={legs:"stand",lean:-.03*hugA-sway*.012,headLean:-.06-.05*k2-.08*fore,headDx:-Math.round(hugA*3),headDy:fore>.5?1:0,
    aL:tt<5?[4,-8]:reach("L",bx0,y0,ax0+16,y0+36,"in"),aR:tt<5?[4,-8]:reach("R",bx0,y0,ax0+22,y0+42,"in"),
    eyes:(tt>7||blink(tt,1))?"closed":null,mouth:"smile",lookX:-1};
  /* B fica atrás do abraço de A */
  put(g,rigs.b,B,bx0,y0,false); put(g,rigs.a,A,ax0,y0,false);
  if(tt>=5){ const sk=skinOf(rigs.a), sk2=skinOf(rigs.b); const h1=worldHand(bx0,y0,B,"L"), h2=worldHand(bx0,y0,B,"R"); hand(g,Math.round(h1[0]),Math.round(h1[1]),sk2); hand(g,Math.round(h2[0]),Math.round(h2[1]),sk2);
    const h3=worldHand(ax0,y0,A,"L"), h4=worldHand(ax0,y0,A,"R"); hand(g,Math.round(h3[0]),Math.round(h3[1]),sk); hand(g,Math.round(h4[0]),Math.round(h4[1]),sk); }
  if(tt>=6&&E.f%9===0) fx.add({x:60+((E.f*7)%24),y:22,g:"heart",c:M.accent,life:2.6,vy:-7,sway:3});
  if(kiss&&k2>.85&&E.f%3===0) fx.add({x:(ax0+bx0)/2+24,y:22,g:"heart2",c:"#fff",life:1.4,vy:-9,sway:2});
  if(fore>.6&&E.f%7===0) fx.add({x:(ax0+bx0)/2+22+((E.f*3)%10-5),y:18,g:"spark",c:"#fff6a8",life:1.2,vy:-5,sway:2});
  fx.draw(g); }});

/* ================= BANDEIRAS ================= */
const FLAGS={
 br:{n:"Brasil",draw(g,x,y,w,h,col){ for(let i=0;i<w;i++){ const o=col(i); for(let j=0;j<h;j++){ const yy=y+j+o; let c="#1fa04b"; const cx=(w-1)/2, cy=(h-1)/2; if(Math.abs(i-cx)/(w*.42)+Math.abs(j-cy)/(h*.4)<1) c="#f5d21a"; if((i-cx)*(i-cx)+(j-cy)*(j-cy)<(h*.27)*(h*.27)) c="#1f4da0"; if(Math.abs(j-cy-(i-cx)*-.12-h*.05)<.7&&(i-cx)*(i-cx)+(j-cy)*(j-cy)<(h*.27)*(h*.27)) c="#f4f1e6"; P(g,x+i,yy,c); } } }},
 pr:{n:"Porto Rico",draw(g,x,y,w,h,col){ for(let i=0;i<w;i++){ const o=col(i); for(let j=0;j<h;j++){ const yy=y+j+o; let c=(Math.floor(j*5/h)%2===0)?"#d62839":"#f4f1e6"; const tri=Math.abs(j-(h-1)/2)<(w*.45-i)*(h/w)*1.1; if(tri) c="#1f4da0"; if(i===Math.floor(w*.14)&&j===Math.floor((h-1)/2)) c="#fff"; if(i===Math.floor(w*.14)+1&&Math.abs(j-(h-1)/2)<1.5) c="#fff"; P(g,x+i,yy,c); } } }},
 ca:{n:"Canadá",draw(g,x,y,w,h,col){ for(let i=0;i<w;i++){ const o=col(i); for(let j=0;j<h;j++){ const yy=y+j+o; let c=(i<w*.26||i>w*.74)?"#d62839":"#f4f1e6"; if(c==="#f4f1e6"){ const cx=(w-1)/2,cy=(h-1)/2; const dx=Math.abs(i-cx),dy=j-cy; if((dx<w*.12&&Math.abs(dy)<h*.26)||(dx<w*.06&&dy>=0&&dy<h*.4)||(Math.abs(dy)<h*.14&&dx<w*.17)||(dx+Math.abs(dy+h*.1)*.6<w*.17&&dy<0)) c="#d62839"; } P(g,x+i,yy,c); } } }},
 mx:{n:"México",draw(g,x,y,w,h,col){ for(let i=0;i<w;i++){ const o=col(i); for(let j=0;j<h;j++){ const yy=y+j+o; let c=i<w/3?"#1e8a4a":i<w*2/3?"#f4f1e6":"#d62839"; if(c==="#f4f1e6"){ const cx=(w-1)/2,cy=(h-1)/2; const d=(i-cx)*(i-cx)+(j-cy)*(j-cy); if(d<(h*.2)*(h*.2)) c="#8a5a2a"; if(d<(h*.11)*(h*.11)) c="#1e8a4a"; } P(g,x+i,yy,c); } } }},
 gay:{n:"orgulho",draw(g,x,y,w,h,col){ const cs=["#e3262e","#f58a1f","#f5d21a","#1fa04b","#2a64c8","#7a3a9e"]; for(let i=0;i<w;i++){ const o=col(i); for(let j=0;j<h;j++){ P(g,x+i,y+j+o,cs[Math.min(5,Math.floor(j*6/h))]); } } }}
};
function flagAt(g,id,px,py,dir,t,seed){ /* mastro vertical em px (de py até py-44); bandeira sai pra dir (+1 direita / -1 esquerda) */
  const w=26,h=17; line(g,px,py,px,py-40,"#0d0b0d",3); line(g,px,py,px,py-40,"#cbb27a",1); disc(g,px,py-41,2,"#d9b457");
  const x=dir>0?px+1:px-w; const wave=i=>{ const k=dir>0?i:(w-1-i); return Math.round(Math.sin(t*5+k*.55+seed)*Math.min(2.2,k*.12)); };
  const fx0=x; /* contorno */ R(g,x-1,py-40,w+2,1,"#0d0b0d"); FLAGS[id].draw(g,fx0,py-39,w,h,wave);
  for(let i=0;i<w;i++){ const o=wave(i); P(g,x+i,py-40+o,"#0d0b0d"); P(g,x+i,py-39+h+o,"#0d0b0d"); } }
const SEQ=[["br","pr"],["ca","mx"],["pr","br"],["mx","ca"],["gay","gay"]];
BC.add("bandeiras",{name:"bandeiras",emoji:"🏳️‍🌈",desc:"Brasil, Porto Rico, Canadá, México e o orgulho de ser quem a gente é",len:30,
 story:[
  {at:0, text:"as duas com as bandeiras de casa: Brasil de um lado, Porto Rico do outro."},
  {at:6, text:"Canadá e México entraram na roda. ninguém aqui tem um lugar só."},
  {at:12,text:"trocaram as bandeiras. tudo é um pouco de todo mundo."},
  {at:18,text:"e a que sobrou foi a mais importante: a das duas juntas."},
  {at:24,text:"orgulho de onde veio, orgulho de quem é, orgulho de se ter."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const tt=t%30;
  C.skyGrad(g,M,76); C.cloud(g,14+Math.round((t*2)%150)-10,12,"rgba(255,255,255,.8)"); C.cloud(g,90-Math.round((t*1.4)%100)+20,28,"rgba(255,255,255,.6)");
  R(g,0,76,W,H-76,"#4fa05a"); for(let y=76;y<H;y+=4) for(let x=((y/4|0)%2)*3;x<W;x+=6) P(g,x,y+1,"#3d8a49");
  const idx=Math.min(4,Math.floor(tt/6)); const pair=SEQ[idx]; const sw=(tt%6)<.7&&idx>0?ease((tt%6)/.7):1;
  const ax0=34, bx0=64, y0=20;
  const wv=Math.sin(t*3);
  const pa=[ax0-1,y0+56], pb=[bx0+49,y0+56];
  const A={legs:"stand",lean:-.01,headLean:.02*wv,headDy:wv>.7?1:0,
    aL:reach("L",ax0,y0,pa[0]+1,pa[1]-4,"out"),aR:idx===4?reach("R",ax0,y0,ax0+50,y0+36,"in"):[Math.round(5+sin(t*4)*3),-14],
    eyes:blink(tt,0)?"closed":null,mouth:idx===4?"grin":"smile",lookX:0};
  const B={legs:"stand",lean:.01,headLean:-.02*wv,headDy:wv>.7?0:1,
    aL:idx===4?reach("L",bx0,y0,bx0-2,y0+36,"in"):[Math.round(5+sin(t*4+1)*3),-14],aR:reach("R",bx0,y0,pb[0]-1,pb[1]-4,"out"),
    eyes:blink(tt,1)?"closed":null,mouth:idx===4?"open":"grin",lookX:0};
  put(g,rigs.a,A,ax0,y0,false); put(g,rigs.b,B,bx0,y0,false);
  const sk=skinOf(rigs.a), sk2=skinOf(rigs.b);
  const dy=Math.round((1-sw)*30); flagAt(g,pair[0],pa[0],pa[1]-6+dy,-1,t,0); flagAt(g,pair[1],pb[0],pb[1]-6+dy,1,t,2);
  hand(g,pa[0],pa[1]-6,sk); hand(g,pb[0],pb[1]-6,sk2);
  if(idx===4){ const h1=worldHand(ax0,y0,A,"R"), h2=worldHand(bx0,y0,B,"L"); hand(g,Math.round(h1[0]),Math.round(h1[1]),sk); hand(g,Math.round(h2[0]),Math.round(h2[1]),sk2); }
  /* nome da bandeira */
  if(idx<4&&(tt%6)>.9){ g.font="bold 7px monospace"; }
  if(idx===4&&E.f%5===0) fx.add({x:30+((E.f*13)%90),y:60,g:"heart",c:["#e3262e","#f58a1f","#f5d21a","#1fa04b","#2a64c8","#7a3a9e"][E.f%6],life:2.8,vy:-9,sway:4});
  if(idx<4&&E.f%11===0) fx.add({x:70+((E.f*7)%10),y:20,g:"spark",c:"#fff6a8",life:1,vy:-4,sway:2});
  fx.draw(g); }});
})();
