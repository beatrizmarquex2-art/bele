/* ======== BELE · cenas — lote 2 ========
   ensaio (bateria + guitarra) · violão e voz · lendo juntas */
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
function wall(g,E,pal){ const {M}=E; R(g,0,0,W,70,pal[0]); for(let y=2;y<62;y+=8) for(let x=((y/8|0)%2)*4;x<W;x+=8){ R(g,x,y,7,7,pal[1]); R(g,x+1,y+1,5,5,pal[2]); P(g,x+3,y+3,pal[3]); }
  R(g,0,64,W,6,"#1a1018"); }
function floor(g,c1,c2){ R(g,0,70,W,H-70,c1); for(let y=70;y<H;y+=6){ R(g,0,y,W,1,c2); } for(let x=0;x<W;x+=18) R(g,x,70,1,H-70,c2); }

/* ================= ENSAIO: bateria + guitarra ================= */
function eguitar(g,bx,by,ang,body,t,sk){ const dx=cos(ang), dy=-sin(ang);
  const nx=bx+dx*7, ny=by+dy*7, ex=bx+dx*35, ey=by+dy*35;
  line(g,nx,ny,ex,ey,"#0d0b0d",6); line(g,nx,ny,ex,ey,"#6b4226",4); line(g,nx,ny,ex,ey,"#b98a52",2);
  for(let i=1;i<7;i++){ const k=7+i*3.6; P(g,bx+dx*k,by+dy*k-1,"#efe9df"); }
  R(g,Math.round(ex)-2,Math.round(ey)-5,6,5,"#0d0b0d"); R(g,Math.round(ex)-1,Math.round(ey)-4,4,3,"#3a2418");
  disc(g,bx,by+2,10,"#0d0b0d"); disc(g,bx-2,by+4,9,"#0d0b0d"); disc(g,bx+2,by-3,7,"#0d0b0d");
  disc(g,bx,by+2,9,body); disc(g,bx-2,by+4,8,body); disc(g,bx+2,by-3,6,body);
  disc(g,bx+3,by-5,2,shade(body,.35)); R(g,bx-5,by+1,10,3,"#efe9df"); R(g,bx-4,by+3,8,1,shade("#efe9df",-.2)); R(g,bx-1,by-2,6,2,"#1b1416"); R(g,bx-3,by+6,6,2,"#1b1416"); R(g,bx-6,by+9,10,1,"#c9c3b8"); }
function drumHead(g,cx,cy,rx,ry,h,col,rim,hit){ R(g,cx-rx,cy,rx*2+1,h,shade(col,-.28)); R(g,cx-rx,cy+h-1,rx*2+1,1,shade(col,-.45)); R(g,cx-rx,cy+1,1,h-2,rim); R(g,cx+rx,cy+1,1,h-2,rim);
  for(let i=-rx+2;i<rx;i+=4) R(g,cx+i,cy+2,1,h-3,rim);
  ell(g,cx,cy,rx+1,ry+1,"#0d0b0d"); ell(g,cx,cy,rx,ry,rim); ell(g,cx,cy,rx-1,ry-(ry>2?1:0),hit?"#fffbea":"#efe9df"); }
function cymbal(g,cx,cy,rx,wob,t,glint){ const y=cy+Math.round(wob); line(g,cx,y,cx,y+30,"#3a363d",1);
  ell(g,cx,y,rx+1,2,"#0d0b0d"); ell(g,cx,y,rx,1,"#d9b457"); R(g,cx-rx+2,y,rx*2-3,1,"#f2de8a"); P(g,cx,y-1,"#fff6c0"); if(glint) P(g,cx+rx-2,y-1,"#ffffff"); }
BC.add("ensaio",{name:"ensaio: bateria e guitarra",emoji:"🥁",desc:"{a} na bateria, {b} na guitarra, a sala tremendo",len:26,
 story:[
  {at:0, text:"ensaio das seis. {a} chegou primeiro e já montou a bateria."},
  {at:5, text:"{b} afinou a guitarra, riu de nada e mandou: “bora, conta pra gente.”"},
  {at:9, text:"1… 2… 3… 4!"},
  {at:13,text:"a música virou bagunça, depois virou música de novo."},
  {at:19,text:"no refrão elas se olharam. foi o melhor ensaio da vida."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const len=26, tt=t%len;
  const bpm=104*M.spd, play=tt>=9, bt=play?(tt-9)*bpm/60:0, chorus=tt>=19;
  const kick=play&&((bt%2)<.12||(bt%2>1.48&&bt%2<1.6)), snare=play&&(((bt+1)%2)<.12);
  const flash=kick?0.10:0;
  wall(g,E,["#1d1119","#2a1621","#3a1a2a","#5a2438"]); floor(g,"#3b2b21","#2f2119");
  /* neon e pôster */
  const neon=Math.floor(t*2)%11!==0; R(g,88,10,40,10,"#0d0b0d"); if(neon){ glyph(g,"heart",94,12,M.accent); glyph(g,"heart",101,12,M.accent); R(g,109,13,14,2,M.accent); R(g,109,13,14,1,"#ffffff"); g.globalAlpha=.16; R(g,84,6,48,18,M.accent); g.globalAlpha=1; }
  R(g,10,10,16,22,"#0d0b0d"); R(g,12,12,12,18,"#2a1621"); glyph(g,"spark",16,18,"#d92031"); R(g,12,27,12,1,"#9a8f80");
  /* amp */
  R(g,118,46,22,26,"#0d0b0d"); R(g,119,47,20,24,"#241c26"); R(g,121,49,16,12,"#15101a"); for(let i=0;i<4;i++) disc(g,123+i*4,66,1,"#d9b457"); R(g,121,49,16,1,"#3a2e40");
  /* Bia na bateria */
  const bx0=12, by0=16; const hit=(p)=>.5+.5*cos(2*PI*p);
  const hatLift=play?hit(bt*2):.8, snLift=play?hit((bt-1)/2):.8; const crash=play&&((bt%16)<1.2);
  const hatT=[11,T(48,36,hatLift)], snT=[41,T(60,46,snLift)], crT=[58,T(32,25,(bt%16)/1.2)];
  const rA=crash?crT:snT;
  const pa={legs:"sit",lean:play?sin(bt*PI)*.01:0,headLean:play?sin(bt*PI*.5)*.03:0,headDy:play&&(bt*2%1<.5)?1:0,
    aL:reach("L",bx0,by0,hatT[0]+bx0-bx0,hatT[1],"down"),aR:reach("R",bx0,by0,rA[0],rA[1],"down"),
    eyes:blink(tt,0)?"closed":null,mouth:play?(chorus?"grin":"smile"):"smile",lookX:play&&chorus?1:0};
  /* cenário do kit: atrás da Bia */
  const wob=(k)=>Math.sin(t*38)*Math.max(0,1-(tt-k)*3);
  cymbal(g,58,32,11,crash?wob(Math.floor(bt/16)*16/bpm*60/60+9):0,t,crash&&E.f%2); cymbal(g,11,46,8,hatLift<.3?1:0,t,false); R(g,6,48,10,1,"#b99a3c");
  put(g,rigs.a,pa,bx0,by0,false);
  /* frente do kit: caixa, tons, bumbo */
  drumHead(g,27,58,6,2,6,"#2b4a8a","#c9c3b8",false); drumHead(g,49,58,6,2,6,"#2b4a8a","#c9c3b8",false);
  drumHead(g,38,63,9,2,5,"#7a2433","#d4cfc6",snare);
  const pulse=kick?1:0; ell(g,38,80,11+pulse,11+pulse,"#0d0b0d"); ell(g,38,80,10+pulse,10+pulse,"#8a1c2e"); ell(g,38,80,8,8,"#efe9df"); ell(g,38,80,5,5,kick?"#ffffff":"#e5dcc9"); glyph(g,"spark",35,77,"#d92031");
  /* baquetas + mãos */
  const hL=worldHand(bx0,by0,pa,"L"), hR=worldHand(bx0,by0,pa,"R"); const sk=skinOf(rigs.a);
  [[hL,-1,hatLift],[hR,1,snLift]].forEach(([h,dir,lift])=>{ const ang=T(.2,.9,lift); const ex=h[0]+dir*Math.cos(ang)*10-dir*2, ey=h[1]-Math.sin(ang)*10+3; line(g,h[0],h[1]+1,ex,ey,"#0d0b0d",3); line(g,h[0],h[1]+1,ex,ey,"#d9b88a",1); hand(g,Math.round(h[0]),Math.round(h[1]),sk); });
  /* Lê na guitarra */
  const lx0=84, ly0=14; const strum=play?(Math.floor(bt*4)%2?1:0):0; const sx=104+(strum?1:0), sy=63+(strum?5:0);
  const slide=play?(.28+.2*(.5+.5*sin(bt*.7))):.3; const gAng=PI*.17;
  const nxs=108+cos(gAng)*7, nys=66-sin(gAng)*7; const fx_=nxs+cos(gAng)*28*slide-0, fy_=nys-sin(gAng)*28*slide-0;
  const pb={legs:"stand",lean:-.02+(chorus&&play?sin(bt*PI)*.01:0),headLean:play?sin(bt*PI)*.05:0,headDy:play&&((bt*2)%1<.5)?1:0,
    aL:reach("L",lx0,ly0,sx,sy,"down"),aR:reach("R",lx0,ly0,fx_+1,fy_+2,"out"),
    eyes:blink(tt,1)?"closed":null,mouth:play?(chorus?"open":"grin"):"smile",lookX:-1};
  put(g,rigs.b,pb,lx0,ly0-(chorus&&play&&((bt*2)%1<.2)?1:0),false);
  eguitar(g,108,66,gAng,"#2f6fb5",t,skinOf(rigs.b));
  hand(g,Math.round(sx),Math.round(sy),skinOf(rigs.b)); hand(g,Math.round(fx_+1),Math.round(fy_+2),skinOf(rigs.b));
  /* efeitos */
  if(play){ if(kick) { g.fillStyle="rgba(255,255,255,"+flash+")"; g.fillRect(0,0,W,H); }
    if(E.f%5===0) fx.add({x:112+((E.f*7)%14),y:50,g:"note",c:M.accent,life:2.2,vy:-9,sway:4});
    if(snare&&E.f%2===0) fx.add({x:44,y:56,g:"spark",c:"#fff6a8",life:.5,vy:-6,sway:1});
    if(crash&&E.f%3===0) fx.add({x:58+((E.f*5)%9-4),y:28,g:"spark",c:"#fff6a8",life:.8,vy:-4,sway:2}); }
  if(chorus&&E.f%9===0) fx.add({x:70+((E.f*11)%9-4),y:30,g:"heart",c:M.accent,life:2.4,vy:-7,sway:3});
  /* holofote que respira */
  g.globalAlpha=.10+.04*sin(t*3); g.fillStyle=M.accent; g.beginPath(); g.moveTo(70,0); g.lineTo(40,H); g.lineTo(100,H); g.closePath(); g.fill(); g.globalAlpha=1;
  fx.draw(g);
 }});

/* ================= VIOLÃO E VOZ ================= */
function acoustic(g,bx,by,ang,t){ const dx=cos(ang), dy=-sin(ang);
  const ex=bx+dx*42, ey=by+dy*42; const nx=bx+dx*9, ny=by+dy*9;
  line(g,nx,ny,ex,ey,"#0d0b0d",6); line(g,nx,ny,ex,ey,"#4a2e1c",4); line(g,nx,ny,ex,ey,"#8a5a34",2);
  for(let i=1;i<8;i++){ const k=10+i*4; P(g,bx+dx*k,by+dy*k-1,"#d9cdb4"); }
  R(g,Math.round(ex)-2,Math.round(ey)-6,6,7,"#0d0b0d"); R(g,Math.round(ex)-1,Math.round(ey)-5,4,5,"#4a2e1c"); P(g,Math.round(ex),Math.round(ey)-3,"#d9cdb4");
  disc(g,bx+4,by-4,8,"#0d0b0d"); disc(g,bx,by+4,11,"#0d0b0d");
  disc(g,bx+4,by-4,7,"#d9a55f"); disc(g,bx,by+4,10,"#d9a55f"); disc(g,bx+3,by-2,5,"#e7bd7a");
  disc(g,bx+1,by+1,3,"#1b1416"); ring(g,bx+1,by+1,4,"#6b4226",1); R(g,bx-5,by+9,10,2,"#5a3a20"); P(g,bx-3,by+9,"#d9cdb4"); P(g,bx+3,by+9,"#d9cdb4");
  for(let i=0;i<3;i++) line(g,bx+dx*8,by+dy*8-1+i*0,ex,ey-1,"rgba(255,255,255,.45)",1); }
function lights(g,t,M){ for(let i=0;i<14;i++){ const x=4+i*10, y=6+Math.round(3*sin(i*.9)); const on=Math.floor(t*2+i*1.7)%4!==0; P(g,x,y-1,"#0d0b0d"); R(g,x,y,2,2,on?"#fff0b8":"#8a7a50"); if(on){ g.globalAlpha=.18; disc(g,x+1,y+1,4,"#ffe8a0"); g.globalAlpha=1; } }
  g.fillStyle="#0d0b0d"; for(let x=0;x<W;x+=2){ g.fillRect(x,5+Math.round(3*sin(x/10*.9)),2,1); } }
BC.add("violao",{name:"violão e voz",emoji:"🎸",desc:"{a} no violão, {b} cantando só pra ela",len:28,
 story:[
  {at:0, text:"luzinhas ligadas, casa quieta. {a} tirou o violão da capa."},
  {at:5, text:"{b} sentou perto e pediu: “toca aquela. a nossa.”"},
  {at:10,text:"os primeiros acordes. {b} fechou os olhos."},
  {at:15,text:"{a} nem precisava olhar o braço do violão. olhava só pra {b}."},
  {at:21,text:"a voz de {b} encheu a sala inteira. {a} sorriu sem parar."},
  {at:26,text:"o último acorde ficou no ar. ninguém quis quebrar o silêncio."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const len=28, tt=t%len;
  /* quarto à noite */
  R(g,0,0,W,72,mix("#1c1430",M.sky[1],.18)); for(let y=0;y<72;y+=2) R(g,0,y,W,1,mix("#1c1430",M.sky[1],.14+y*.0008));
  R(g,98,14,30,30,"#0d0b0d"); R(g,100,16,26,26,"#14213f"); R(g,112,16,2,26,"#0d0b0d"); R(g,100,28,26,2,"#0d0b0d"); disc(g,106,24,4,"#fff3c4"); disc(g,105,24,3,"#14213f"); C.stars(g,12,t,"#fff");
  R(g,0,70,W,H-70,"#4a2f24"); for(let y=70;y<H;y+=7) R(g,0,y,W,1,"#3b261d"); R(g,28,88,90,8,"#6a2f45"); R(g,28,88,90,1,"#8a4560");
  lights(g,t,M);
  const play=tt>=9.5, bt=play?(tt-9.5)*(86*M.spd)/60:0, strum=play?Math.floor(bt*2)%2:0;
  const sing=tt>=10.5&&tt<26.2;
  /* mouth syllables */
  const syl=[ "open","o","open","grin","o","open" ]; const mth=sing?(((tt*3.4)%1)<.18?"smile":syl[Math.floor(tt*3.4)%syl.length]):(tt>26.2?"smile":"smile");
  const aoh=!sing?false:(Math.floor(tt*1.1)%3!==0);
  /* Bia no banquinho */
  const bx0=18, by0=20;
  const gAng=PI*.19, gbx=46, gby=64; const hx=gbx+cos(gAng)*10+cos(gAng)*28*(.45+(play?.1*sin(bt*.5):0)), hy=gby-sin(gAng)*10-sin(gAng)*28*(.45+(play?.1*sin(bt*.5):0));
  const sx=gbx-2+(strum?1:0), sy=gby+(strum?6:2);
  const pa={legs:"sit",lean:.04,headLean:.05*ease(clamp((tt-5)/2,0,1)),headDy:play&&((bt*2)%1<.5)?1:0,
    aL:reach("L",bx0,by0,sx,sy,"down"),aR:reach("R",bx0,by0,hx,hy+1,"out"),
    eyes:blink(tt,0)?"closed":null,mouth:"smile",lookX:tt>5?1:0};
  /* banquinho */
  R(g,24,78,46,3,"#0d0b0d"); R(g,24,77,46,2,"#7a4b2a"); R(g,30,80,3,12,"#4a2e1c"); R(g,62,80,3,12,"#4a2e1c");
  put(g,rigs.a,pa,bx0,by0,false); acoustic(g,gbx,gby,gAng,t);
  hand(g,Math.round(sx),Math.round(sy),skinOf(rigs.a)); hand(g,Math.round(hx),Math.round(hy+1),skinOf(rigs.a));
  /* Lê cantando com o microfone */
  const lx0=82, ly0=14; const mic=[101,40];
  const bob=sing&&((tt*3.4)%1)<.5?1:0;
  const arrive=ease(clamp((tt-3)/2.2,0,1)); const lxx=lx0+Math.round((1-arrive)*36);
  const heart=tt>15&&tt<22;
  const pb={legs:"stand",lean:-.02-(sing?.015*sin(tt*1.4):0),headLean:sing?-.04+.03*sin(tt*1.4):0,headDy:bob,
    aL:tt<5?[4,-8]:reach("L",lxx,ly0,lxx+16,40,"down"),aR:heart?reach("R",lxx,ly0,lxx+25,44,"in"):[5,-10],
    eyes:(sing&&aoh)||blink(tt,1)?"closed":null,mouth:mth,lookX:sing?0:-1};
  put(g,rigs.b,pb,lxx,ly0,false);
  if(tt>=5){ const mxp=lxx+16, myp=40; R(g,mxp-1,myp-2,5,4,"#0d0b0d"); R(g,mxp,myp-1,3,2,"#9a9aa5"); line(g,mxp+1,myp+2,mxp-2,myp+10,"#0d0b0d",3); line(g,mxp+1,myp+2,mxp-2,myp+10,"#2e2a31",1); hand(g,mxp,myp+4,skinOf(rigs.b)); if(heart) hand(g,lxx+25,44,skinOf(rigs.b)); }
  /* música no ar */
  if(sing&&E.f%4===0) fx.add({x:lxx+28+((E.f*7)%10),y:30,g:E.f%8===0?"note":"heart",c:E.f%8===0?"#fff6a8":M.accent,life:2.6,vy:-8,sway:4});
  if(play&&E.f%7===0) fx.add({x:gbx+4+((E.f*5)%12),y:gby-12,g:"note",c:"#ffffff",life:2,vy:-9,sway:3});
  /* vinheta quente */
  g.globalAlpha=.10; disc(g,70,60,60,"#ffcf8a"); g.globalAlpha=1;
  fx.draw(g);
 }});

/* ================= LENDO JUNTAS ================= */
function book(g,cx,cy,flip,t,M){ const w=17, h=21;
  R(g,cx-w-1,cy-h/2,w*2+3,h+2,"#0d0b0d"); R(g,cx-w,cy-h/2+1,w-.5,h,"#efe9df"); R(g,cx+1,cy-h/2+1,w,h,"#efe9df"); R(g,cx-1,cy-h/2+1,2,h,"#c9bfa8");
  R(g,cx-w-1,cy+h/2+1,w*2+3,2,M.accent);
  for(let i=0;i<7;i++){ R(g,cx-w+2,cy-h/2+4+i*2,w-5-(i%3),1,"#9a8f80"); R(g,cx+3,cy-h/2+4+i*2,w-5-((i+1)%3),1,"#9a8f80"); }
  if(flip>0&&flip<1){ const k=flip<.5?flip*2:(1-flip)*2; const pw=Math.max(1,Math.round(k*(w-1))); const px=flip<.5?cx+1+Math.round((w-pw)*0):cx-pw; R(g,flip<.5?cx+1:cx-pw,cy-h/2-1,pw,h,"#fff8ea"); R(g,flip<.5?cx+1:cx-pw,cy-h/2-1,pw,1,"#c9bfa8"); } }
BC.add("lendo",{name:"lendo juntas",emoji:"📖",desc:"um livro, duas cabeças, chuva lá fora",len:30,
 story:[
  {at:0, text:"domingo de chuva. cobertor, chá e um livro só pras duas."},
  {at:6, text:"{a} lia em voz baixa. {b} fingia que não tava sorrindo."},
  {at:12,text:"na parte boa, as duas viraram a página ao mesmo tempo."},
  {at:18,text:"{b} encostou a cabeça no ombro de {a}. a leitura ficou mais lenta."},
  {at:25,text:"já nem sabiam em que página estavam. e tudo bem."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const len=30, tt=t%len;
  /* sala aconchegante com janela chovendo */
  R(g,0,0,W,74,mix("#2a2036",M.sky[1],.16)); for(let y=0;y<74;y+=2) R(g,0,y,W,1,mix("#2a2036",M.sky[1],.12+y*.0007));
  R(g,18,10,46,38,"#0d0b0d"); R(g,20,12,42,34,"#27324e"); R(g,40,12,2,34,"#0d0b0d"); R(g,20,28,42,2,"#0d0b0d");
  for(let i=0;i<30;i++){ const x=21+(i*13)%40, y=12+((i*29+Math.floor(t*42*(1+(i%3)*.3)))%34); R(g,x,y,1,3,"rgba(180,200,255,.7)"); }
  if(Math.floor(t*.5)%7===6&&(t*8)%1<.2){ g.fillStyle="rgba(255,255,255,.14)"; g.fillRect(0,0,W,H); }
  /* abajur */
  R(g,118,32,2,38,"#0d0b0d"); R(g,112,26,14,10,"#0d0b0d"); R(g,113,27,12,8,"#ffd98a"); g.globalAlpha=.16; disc(g,119,40,26,"#ffd98a"); g.globalAlpha=1;
  R(g,0,74,W,H-74,"#4a2f24"); for(let y=74;y<H;y+=7) R(g,0,y,W,1,"#3b261d");
  /* sofá */
  R(g,6,52,132,36,"#0d0b0d"); R(g,8,54,128,32,mix("#7a3a52",M.accent,.2)); R(g,8,54,128,3,shade(mix("#7a3a52",M.accent,.2),.2));
  R(g,4,60,10,32,"#0d0b0d"); R(g,5,61,8,30,shade(mix("#7a3a52",M.accent,.2),-.12)); R(g,130,60,10,32,"#0d0b0d"); R(g,131,61,8,30,shade(mix("#7a3a52",M.accent,.2),-.12));
  /* A e B */
  const ax0=30, bx0=66, y0=16;
  const turn=((tt-12)>0&&(tt-12)<2.6)?ease(clamp((tt-12)/1,0,1))*(tt<14.2?1:ease(clamp((14.6-tt)/.6,0,1))):0;
  const flipP=turn>0?clamp((tt-12.6)/1.2,0,1):0;
  const rest=ease(clamp((tt-18)/2,0,1));
  const sip=Math.floor(tt/9)%2===0&&((tt%9)>6&&(tt%9)<8);
  const bookY=60, bookX=75;
  const swell=(1+sin(tt*1.6))*.5>.5?1:0;
  const A={legs:"sit",lean:.03+rest*.02,headLean:.05+rest*.04,headDy:swell,
    aL:sip?reach("L",ax0,y0,ax0+15,y0+27,"in"):reach("L",ax0,y0,ax0+10,y0+62-14,"down"),aR:reach("R",ax0,y0,bookX-17,bookY+7,"down"),
    eyes:blink(tt,0)?"closed":null,mouth:(tt>6&&tt<12)?"smile":"smile",lookX:1};
  const B={legs:"sit",lean:-.03-rest*.04,headLean:-.05-rest*.10,headDy:swell?0:1,headDx:rest*-1,
    aL:reach("L",bx0,y0,bookX+17,bookY+7,"down"),aR:turn>0?reach("R",bx0,y0,bookX+T(14,-9,flipP),bookY-4,"out"):reach("R",bx0,y0,bx0+36,y0+40,"down"),
    eyes:(blink(tt,1)||rest>.7)?"closed":null,mouth:rest>.5?"smile":"smile",lookX:-1};
  put(g,rigs.a,A,ax0,y0,false); put(g,rigs.b,B,bx0,y0,false);
  book(g,bookX,bookY,flipP,t,M);
  const sk=skinOf(rigs.a), sk2=skinOf(rigs.b);
  hand(g,bookX-16,bookY+8,sk); hand(g,bookX+16,bookY+8,sk2); if(turn>0) hand(g,Math.round(bookX+T(14,-9,flipP)),bookY-4,sk2);
  /* caneca com vapor */
  if(!sip){ const h=worldHandRef(ax0,y0,A); }
  function worldHandRef(x0,yy,pose){ return worldHand(x0,yy,pose,"L"); }
  const hm=worldHand(ax0,y0,A,"L"); R(g,Math.round(hm[0])-3,Math.round(hm[1])-1,7,7,"#0d0b0d"); R(g,Math.round(hm[0])-2,Math.round(hm[1]),5,5,"#efe9df"); R(g,Math.round(hm[0])-2,Math.round(hm[1]),5,1,"#c9936a"); R(g,Math.round(hm[0])+3,Math.round(hm[1])+1,2,3,"#0d0b0d"); hand(g,Math.round(hm[0]),Math.round(hm[1])+1,sk);
  if(E.f%6===0) fx.add({x:Math.round(hm[0])-1+((E.f*3)%3),y:Math.round(hm[1])-3,g:"dot",c:"rgba(255,255,255,.8)",life:1.6,vy:-7,sway:1.5});
  /* cobertor por cima das pernas */
  R(g,28,76,86,14,"#0d0b0d"); R(g,29,77,84,12,mix("#4a8fa8",M.accent,.2)); for(let x=30;x<112;x+=6) R(g,x,77,3,12,shade(mix("#4a8fa8",M.accent,.2),.14)); R(g,29,77,84,1,shade(mix("#4a8fa8",M.accent,.2),.3));
  if(rest>.5&&E.f%14===0) fx.add({x:bx0+10+((E.f*7)%8),y:y0+4,g:"heart",c:M.accent,life:2.4,vy:-7,sway:3});
  fx.draw(g);
 }});
})();
