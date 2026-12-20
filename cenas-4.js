/* ======== BELE · cenas — lote 4 ========
   sofá com Cacá e Beto · carro · live com ring light */
(function(){
"use strict";
const BC=window.BeleCenas; if(!BC) return;
const C=BC.Core, {W,H,R,P,line,disc,ring,shade,mix,clamp,ease,T,glyph,put,reach,handPos,mk,OX,OY}=C;
const sin=Math.sin, cos=Math.cos, PI=Math.PI;
const blink=(t,k)=>{ const u=(t*0.9+(k||0)*1.7)%3.4; return u>3.2; };
const skinOf=rig=>{ try{ return AVO.skins[rig.L.skin]; }catch(e){ return "#dca681"; } };
function ell(g,cx,cy,rx,ry,c){ g.fillStyle=c; for(let y=-ry;y<=ry;y++){ const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.01)))); g.fillRect(Math.round(cx)-w,Math.round(cy)+y,w*2+1,1); } }
function hand(g,x,y,sk){ R(g,x-1,y-1,3,3,"#0d0b0d"); R(g,x-1,y-1,3,2,sk); P(g,x,y+1,shade(sk,-.15)); }

/* ---------- fonte 3x5 (pra comentários e contador) ---------- */
const FONT={A:"010101111101101",B:"110101110101110",C:"011100100100011",D:"110101101101110",E:"111100110100111",F:"111100110100100",G:"011100101101011",H:"101101111101101",I:"111010010010111",J:"001001001101010",K:"101101110101101",L:"100100100100111",M:"101111111101101",N:"110101101101101",O:"010101101101010",P:"110101110100100",Q:"010101101111011",R:"110101110101101",S:"011100010001110",T:"111010010010010",U:"101101101101111",V:"101101101101010",W:"101101111111101",X:"101101010101101",Y:"101101010010010",Z:"111001010100111","0":"111101101101111","1":"010110010010111","2":"110001010100111","3":"110001010001110","4":"101101111001001","5":"111100110001110","6":"011100111101111","7":"111001010010010","8":"111101111101111","9":"111101111001110",":":"000010000010000","!":"010010010000010",".":"000000000000010","+":"000010111010000","-":"000000111000000"," ":"000000000000000"};
function txt(g,s,x,y,c,sh){ s=String(s).toUpperCase(); for(let i=0;i<s.length;i++){ const d=FONT[s[i]]||FONT[" "]; for(let k=0;k<15;k++) if(d[k]==="1"){ if(sh) P(g,x+i*4+(k%3)+1,y+((k/3)|0)+1,sh); } for(let k=0;k<15;k++) if(d[k]==="1") P(g,x+i*4+(k%3),y+((k/3)|0),c); } return s.length*4; }

/* ---------- cachorros ---------- */
function dog(g,x,y,kind,t,mode){ /* corpo deitado olhando pra direita; x,y = centro do corpo */
  const br=Math.round(Math.sin(t*2.2+(kind==="beto"?1.3:0))*.6); const caca=kind==="caca";
  const body=caca?"#1d1b22":"#c99a5b", dark=caca?"#0d0b0d":"#8a6234", chest=caca?"#f2eee6":"#e6c28c", ear=caca?"#e8a0b4":"#6b4524", muz=caca?"#2a2830":"#4a3220";
  /* sombra */ ell(g,x+1,y+6,11,2,"rgba(0,0,0,.25)");
  ell(g,x,y+br,11,6,"#0d0b0d"); ell(g,x,y+br,10,5,body); ell(g,x+2,y+3+br,7,2,shade(body,-.14));
  ell(g,x+6,y+1+br,4,4,chest);                                /* peito */
  /* rabo balançando */ const w=Math.round(Math.sin(t*(mode==="happy"?14:4)));
  line(g,x-10,y-1+br,x-14,y-4+w*2,"#0d0b0d",3); line(g,x-10,y-1+br,x-14,y-4+w*2,body,1);
  /* patinhas */ R(g,x+4,y+5,6,3,"#0d0b0d"); R(g,x+5,y+5,4,2,caca?"#f2eee6":chest);
  /* cabeça */ const hx=x+11, hy=y-1+br+(mode==="sleep"?3:0);
  disc(g,hx,hy,6,"#0d0b0d"); disc(g,hx,hy,5,body);
  ell(g,hx+4,hy+2,3,2,muz); P(g,hx+6,hy+1,"#0d0b0d");           /* focinho e nariz */
  /* orelhas */ if(caca){ R(g,hx-4,hy-8,3,5,"#0d0b0d"); R(g,hx-3,hy-7,1,3,ear); R(g,hx,hy-8,3,5,"#0d0b0d"); R(g,hx+1,hy-7,1,3,ear); }
  else { R(g,hx-5,hy-4,3,7,"#0d0b0d"); R(g,hx-4,hy-3,2,5,ear); }
  /* olhos */ if(mode==="sleep"||(Math.floor(t*.6+(caca?0:2))%7===0)) R(g,hx+1,hy-1,2,1,"#0d0b0d"); else { P(g,hx+1,hy-1,"#fff"); P(g,hx+2,hy-1,"#0d0b0d"); }
  if(mode==="sleep"&&Math.floor(t*.9)%2===0) glyph(g,"z",hx-2,hy-12,"#fff"); }

/* =================== SOFÁ + CACÁ E BETO =================== */
function lie(g,rig,pose,cx,cy,dir){ const tmp=mk(64,104); put(tmp.getContext("2d"),rig,pose,OX,OY); g.save(); g.translate(cx,cy); g.rotate(dir*PI/2); g.drawImage(tmp,-(OX+24),-(OY+40)); g.restore(); }
BC.add("sofa",{name:"sofá com Cacá e Beto",emoji:"🐶",desc:"cobertor, filme e dois cachorros no colo",len:32,
 story:[
  {at:0, text:"noite de chuva. sofá, cobertor, filme e nenhuma vontade de levantar."},
  {at:6, text:"Cacá subiu primeiro e se acomodou na barriga de {a}, como se fosse dele."},
  {at:12,text:"Beto não quis ficar de fora. deu duas voltinhas e se jogou em {b}."},
  {at:19,text:"cafuné pra um, cafuné pro outro. os dois rabinhos batendo no sofá."},
  {at:26,text:"o filme passou do meio e todo mundo apagou: as duas, o Cacá e o Beto."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const tt=t%32;
  R(g,0,0,W,72,mix("#1a1428",M.sky[1],.14)); for(let y=0;y<72;y+=2) R(g,0,y,W,1,mix("#1a1428",M.sky[1],.1+y*.0006));
  R(g,10,10,34,28,"#0d0b0d"); R(g,12,12,30,24,"#26314f"); R(g,26,12,2,24,"#0d0b0d"); R(g,12,23,30,2,"#0d0b0d");
  for(let i=0;i<26;i++){ const x=13+(i*11)%28, y=12+((i*23+Math.floor(t*40*(1+(i%3)*.3)))%24); R(g,x,y,1,3,"rgba(180,200,255,.7)"); }
  if(Math.floor(t*.4)%9===8&&(t*9)%1<.15){ g.fillStyle="rgba(255,255,255,.14)"; g.fillRect(0,0,W,H); }
  R(g,106,24,2,46,"#0d0b0d"); R(g,100,16,14,10,"#0d0b0d"); R(g,101,17,12,8,"#ffd98a"); g.globalAlpha=.16; disc(g,107,30,24,"#ffd98a"); g.globalAlpha=1;
  R(g,0,72,W,H-72,"#3b2b21"); for(let y=72;y<H;y+=6) R(g,0,y,W,1,"#2f2119");
  /* sofá de frente */
  const sf=mix("#6a3b8a",M.accent,.14);
  R(g,4,46,136,46,"#0d0b0d"); R(g,6,48,132,42,sf); R(g,6,48,132,4,shade(sf,.2)); R(g,2,54,12,40,"#0d0b0d"); R(g,3,55,10,38,shade(sf,-.1)); R(g,130,54,12,40,"#0d0b0d"); R(g,131,55,10,38,shade(sf,-.1));
  R(g,14,56,116,30,shade(sf,.06)); for(let x=14;x<130;x+=29) R(g,x,56,1,30,shade(sf,-.2));
  /* almofadas */
  R(g,15,50,16,10,"#0d0b0d"); R(g,16,51,14,8,"#ffd36b"); R(g,113,50,16,10,"#0d0b0d"); R(g,114,51,14,8,"#7ad0b8");
  /* meninas deitadas, cabeças nas pontas */
  const br=Math.round(sin(t*1.6)*.6), sleep=tt>=26?ease(clamp((tt-26)/3,0,1)):0;
  const petA=tt>=19&&tt<26, pet=Math.sin(t*5);
  const A={legs:"stand",lean:0,headLean:.04,headDy:sleep>.5?1:0,aL:[3,-6],aR:[4,-4],eyes:(sleep>.4||blink(tt,0))?"closed":null,mouth:sleep>.4?"flat":"smile",lookX:1};
  const B={legs:"stand",lean:0,headLean:-.04,headDy:sleep>.7?1:0,aL:[3,-6],aR:[4,-4],eyes:(sleep>.7||blink(tt,1))?"closed":null,mouth:sleep>.7?"flat":"smile",lookX:-1};
  const ya=62+br, yb=70+br*0;
  lie(g,rigs.b,B,106,yb,1);  /* Lê: cabeça à direita */
  lie(g,rigs.a,A,38,ya,-1);   /* Bia: cabeça à esquerda */
  /* cobertor por cima das pernas */
  const cv=mix("#d86a82",M.accent,.2); R(g,52,60,50,28,"#0d0b0d"); R(g,53,61,48,26,cv); for(let x=54;x<100;x+=6) R(g,x,61,3,26,shade(cv,.12)); R(g,53,61,48,2,shade(cv,.3));
  /* cachorros */
  const jumpA=ease(clamp((tt-5)/1.2,0,1)), jumpB=ease(clamp((tt-11)/1.4,0,1));
  if(tt>=5){ const dy=(1-jumpA)*-18-Math.abs(Math.sin(clamp((tt-5)/1.2,0,1)*PI))*10; dog(g,52,52+Math.round(dy),"caca",t,petA?"happy":(sleep>.5?"sleep":"")); }
  if(tt>=11){ const dy=(1-jumpB)*-18-Math.abs(Math.sin(clamp((tt-11)/1.4,0,1)*PI))*10; dog(g,92,56+Math.round(dy),"beto",t,petA?"happy":(sleep>.5?"sleep":"")); }
  /* cafuné: mãos sobre os cachorros */
  if(petA){ const sk=skinOf(rigs.a), sk2=skinOf(rigs.b); const hxA=50+Math.round(pet*3), hxB=94-Math.round(pet*3); line(g,34,44,hxA,48,sk,3); line(g,34,44,hxA,48,"#0d0b0d",1); hand(g,hxA,48,sk); line(g,114,50,hxB,52,sk2,3); hand(g,hxB,52,sk2); }
  /* brilho da tv no rosto */
  g.globalAlpha=.07+.05*sin(t*7+sin(t*2)); g.fillStyle="#9ec8ff"; g.fillRect(0,0,W,H); g.globalAlpha=1;
  if(tt>=19&&tt<26&&E.f%6===0) fx.add({x:52+((E.f*7)%40),y:40,g:"heart",c:M.accent,life:2.2,vy:-8,sway:3});
  if(sleep>.7&&E.f%12===0) fx.add({x:40+((E.f*9)%60),y:42,g:"z",c:"#fff",life:2.6,vy:-6,sway:3});
  fx.draw(g); }});

/* =================== CARRO =================== */
function scenery(g,t,M,x0,y0,x1,y1,sp){
  const cx=(x0+x1)/2, hor=y0+Math.round((y1-y0)*.45);
  const sky=g.createLinearGradient(0,y0,0,hor); sky.addColorStop(0,M.sky[0]); sky.addColorStop(1,M.sky[1]); g.fillStyle=sky; g.fillRect(x0,y0,x1-x0,hor-y0);
  disc(g,cx+16,hor-8,9,"#fff0b8"); g.globalAlpha=.3; disc(g,cx+16,hor-8,14,"#ffe08a"); g.globalAlpha=1;
  for(let i=0;i<7;i++){ const hx=x0+i*22-((t*1.5)%22); R(g,hx,hor-9-((i*5)%6),24,10+((i*5)%6),"#6b4a88"); }
  R(g,x0,hor,x1-x0,y1-hor,"#4fa05a"); for(let y=hor;y<y1;y+=3) for(let x=x0+((y/3|0)%2)*3;x<x1;x+=6) P(g,x,y+1,"#3d8a49");
  /* estrada em perspectiva */
  for(let y=hor;y<y1;y++){ const k=(y-hor)/(y1-hor); const hw=Math.round(3+k*46); R(g,cx-hw,y,hw*2,1,"#3a3640"); R(g,cx-hw-1,y,1,1,"#e6e0d0"); R(g,cx+hw,y,1,1,"#e6e0d0"); }
  const N=9; for(let i=0;i<N;i++){ const d=((i/N)+t*sp*.12)%1; const s=Math.pow(1-d,2.2); const y=Math.round(hor+s*(y1-hor)); if(y>=y1||y<=hor+1) continue; const w=Math.max(1,Math.round(1+s*3)), h=Math.max(1,Math.round(1+s*6)); R(g,Math.round(cx)-Math.floor(w/2),y,w,h,"#f2d95a"); }
  /* árvores e postes passando pros lados */
  for(let i=0;i<6;i++){ const d=((i/6)+t*sp*.12)%1; const s=Math.pow(1-d,2.2); const y=Math.round(hor+s*(y1-hor)); const side=i%2?1:-1; const ox=Math.round(10+s*70); const x=Math.round(cx+side*(ox+6)); const sz=Math.max(2,Math.round(2+s*16)); if(y>y1+4||y<=hor) continue;
    R(g,x-1,y-sz,2,sz,"#4a2e1c"); disc(g,x,y-sz-Math.round(sz*.5),Math.max(2,Math.round(sz*.7)),i%3===0?"#2f7a46":"#3d9456"); } }
BC.add("carro",{name:"andando de carro",emoji:"🚗",desc:"estrada, música alta e a janela aberta",len:32,
 story:[
  {at:0, text:"sábado de manhã. {a} dirigindo, {b} no comando da playlist."},
  {at:6, text:"a estrada abriu na frente e a música ficou mais alta."},
  {at:12,text:"{b} tirou a mão pela janela e deixou o vento brincar."},
  {at:18,text:"as duas cantando errado, de propósito, e rindo de si mesmas."},
  {at:25,text:"sem tirar os olhos da estrada, {a} procurou a mão de {b}. achou."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const tt=t%32;
  /* vista pelo vidro traseiro */
  R(g,0,0,W,H,"#15111c"); scenery(g,t,M,10,8,134,66,1+M.spd*.6);
  R(g,6,4,132,64,"rgba(0,0,0,0)"); g.fillStyle="#0d0b0d"; g.fillRect(0,0,W,8); g.fillRect(0,0,10,70); g.fillRect(134,0,10,70); g.fillRect(0,66,W,4);
  g.globalAlpha=.10; g.fillStyle="#fff"; g.beginPath(); g.moveTo(16,8); g.lineTo(48,8); g.lineTo(26,66); g.lineTo(10,66); g.closePath(); g.fill(); g.globalAlpha=1;
  /* espelho retrovisor com pendurico */
  R(g,62,9,20,6,"#0d0b0d"); R(g,63,10,18,4,"#8fb2c9"); line(g,72,15,72+Math.round(sin(t*3)*2),21,"#efe9df",1); glyph(g,"heart",69+Math.round(sin(t*3)*2),21,M.accent);
  /* bancos */
  R(g,14,32,56,52,"#0d0b0d"); R(g,15,33,54,50,"#3a2a30"); R(g,22,26,40,10,"#0d0b0d"); R(g,23,27,38,8,"#4a3540");
  R(g,76,32,56,52,"#0d0b0d"); R(g,77,33,54,50,"#3a2a30"); R(g,84,26,40,10,"#0d0b0d"); R(g,85,27,38,8,"#4a3540");
  const ax0=20, bx0=84, y0=22;
  const road=Math.sin(t*9)*0.5; const sway=Math.sin(t*1.1);
  const arm=tt>=12&&tt<18, hold=tt>=25;
  const wv=Math.sin(t*6);
  const sing=tt>=18&&tt<25;
  const wheelX=ax0+24, wheelY=76;
  const A={legs:"sit",lean:sway*.012,headLean:sway*.03+(sing?Math.sin(t*3)*.04:0),headDy:road>.3?1:0,
    aL:reach("L",ax0,y0,wheelX-12,wheelY-2,"out"),aR:hold?reach("R",ax0,y0,bx0+8,y0+50,"out"):reach("R",ax0,y0,wheelX+12,wheelY-2,"out"),
    eyes:blink(tt,0)?"closed":null,mouth:sing?(((t*4)%1)<.5?"open":"grin"):"smile",lookX:tt>=25?1:0};
  const B={legs:"sit",lean:sway*.01,headLean:-sway*.03+(sing?-Math.sin(t*3)*.05:0),headDy:road>.3?0:1,
    aL:hold?reach("L",bx0,y0,ax0+40,y0+50,"out"):[8,-10],aR:arm?reach("R",bx0,y0,bx0+56,y0+30+Math.round(wv*3),"out"):reach("R",bx0,y0,bx0+40,y0+50,"down"),
    eyes:(sing&&((t*2)%1)<.4)||blink(tt,1)?"closed":null,mouth:sing?(((t*4+.5)%1)<.5?"open":"grin"):"smile",lookX:tt>=25?-1:0};
  put(g,rigs.a,A,ax0,y0,false); put(g,rigs.b,B,bx0,y0,false);
  /* painel + volante */
  R(g,0,74,W,H-74,"#0d0b0d"); R(g,0,76,W,H-76,"#2a2630"); R(g,0,76,W,2,"#4a4552");
  for(let x=4;x<W;x+=12) R(g,x,80,6,1,"#3a3544");
  ell(g,wheelX,wheelY+2,14,6,"#0d0b0d"); ell(g,wheelX,wheelY+2,12,4,"#2a2630"); ell(g,wheelX,wheelY+2,12,4,"#2a2630"); R(g,wheelX-3,wheelY,7,3,"#0d0b0d"); R(g,wheelX-1,wheelY+1,3,1,M.accent);
  /* rádio com ondas */
  R(g,62,80,22,12,"#0d0b0d"); R(g,63,81,20,10,"#15111c"); for(let i=0;i<8;i++){ const h=1+Math.round((.5+.5*sin(t*8*M.spd+i*1.3))*6); R(g,65+i*2,89-h,1,h,M.accent); }
  /* braço pra fora da janela do passageiro e vento */
  const sk=skinOf(rigs.a), sk2=skinOf(rigs.b);
  const hA=reach("R",ax0,y0,wheelX+12,wheelY-2,"out");
  hand(g,wheelX-12,wheelY-1,sk); if(!hold) hand(g,wheelX+12,wheelY-1,sk);
  if(arm){ for(let i=0;i<3;i++) R(g,128+((E.f*5+i*9)%16),28+i*4+Math.round(wv),6,1,"rgba(255,255,255,.5)"); }
  if(hold){ hand(g,bx0+10,y0+52,sk); }
  if(E.f%8===0) fx.add({x:60+((E.f*7)%24),y:36,g:E.f%16===0?"note":"heart",c:E.f%16===0?"#fff":M.accent,life:2.2,vy:-8,sway:4});
  if(tt>=25&&E.f%9===0) fx.add({x:70,y:50,g:"heart",c:M.accent,life:2.4,vy:-7,sway:3});
  fx.draw(g); }});

/* =================== LIVE COM RING LIGHT =================== */
const COMM=[["MARI","AMEI AS DUAS"],["JU","QUE LINDAS"],["ANA","CASAL DEMAIS"],["LU","TOCA MAIS"],["BIA FA","SO AMOR"],["CAH","MANDA BEIJO"],["PAT","ESSA DANCA"],["LELE","TO CHORANDO"],["DUDA","VOLTA SEMPRE"],["TAT","FOFAS DEMAIS"]];
BC.add("live",{name:"live com ring light",emoji:"🔴",desc:"ring light ligada, comentários chegando e muita dancinha",len:30,
 story:[
  {at:0, text:"ring light ligada, celular no tripé. {a} respirou fundo: “vamos entrar ao vivo?”"},
  {at:6, text:"os primeiros curiosos entraram. {b} acenou pra todo mundo como se conhecesse cada um."},
  {at:12,text:"o chat começou a encher de coração. as duas só riam."},
  {at:18,text:"hora da dancinha. errou o passo, fez de novo, errou de novo, ninguém ligou."},
  {at:25,text:"mandaram um coração só pra elas. fizeram um coração de volta, com as mãos."}],
 draw(E){
  const {g,t,rigs,M,fx}=E; const tt=t%30;
  R(g,0,0,W,H,mix("#241636",M.sky[1],.18)); for(let y=0;y<H;y+=2) R(g,0,y,W,1,mix("#241636",M.sky[1],.12+y*.0005));
  /* quarto: fita de luzes e planta */
  for(let i=0;i<12;i++){ const x=6+i*12, y=10+Math.round(3*sin(i)); const on=Math.floor(t*2+i)%4!==0; R(g,x,y,2,2,on?"#fff0b8":"#8a7a50"); }
  R(g,0,80,W,H-80,"#3b2b21"); for(let y=80;y<H;y+=6) R(g,0,y,W,1,"#2f2119");
  R(g,118,56,16,28,"#0d0b0d"); R(g,119,57,14,26,"#2a8a4a"); for(let i=0;i<5;i++) line(g,126,60+i*4,119+((i*7)%14),54+i*3,"#3dbf6a",1);
  const lau=tt>=12&&tt<18, dance=tt>=18&&tt<25, heart=tt>=25;
  const bt=Math.sin(t*2*PI*(1.8*M.spd)), bt2=Math.sin(t*2*PI*(1.8*M.spd)+PI);
  const ax0=28, bx0=70, y0=24;
  const wave=tt>=6&&tt<12?Math.sin(t*8):0;
  const A={legs:"stand",lean:dance?bt*.02:0,headLean:dance?bt*.05:.02,headDy:dance&&bt>0?1:0,
    aL:dance?[Math.round(30+bt*18),-20]:(heart?reach("L",ax0,y0,ax0+30,y0-2,"in"):[6,-6]),aR:dance?[Math.round(30-bt*18),-20]:(heart?reach("R",ax0,y0,ax0+18,y0-2,"in"):[Math.round(10+wave*5),-8]),
    eyes:blink(tt,0)?"closed":null,mouth:(dance||heart||lau)?"grin":"smile",lookX:0};
  const B={legs:"stand",lean:dance?bt2*.02:0,headLean:dance?bt2*.05:-.02,headDy:dance&&bt2>0?1:0,
    aL:dance?[Math.round(30+bt2*18),-20]:(heart?reach("L",bx0,y0,bx0+14,y0-2,"in"):[6,-6]),aR:dance?[Math.round(30-bt2*18),-20]:(heart?reach("R",bx0,y0,bx0+30,y0-2,"in"):(tt>=6&&tt<12?reach("R",bx0,y0,bx0+42,y0+14+Math.round(wave*3),"out"):[6,-6])),
    eyes:(lau&&((tt*7)%1)<.5)||blink(tt,1)?"closed":null,mouth:(dance||heart||lau)?"open":"smile",lookX:0};
  put(g,rigs.a,A,ax0,y0,false); put(g,rigs.b,B,bx0,y0,false);
  if(tt>=6&&tt<12){ const sk=skinOf(rigs.b), h=reach("R",bx0,y0,bx0+42,y0+14,"out"); }
  /* ring light: anel branco ao redor da câmera + brilho */
  const flick=1+(Math.floor(t*30)%9===0?-.15:0);
  g.globalAlpha=.12*flick; g.fillStyle="#fff"; g.fillRect(0,0,W,H); g.globalAlpha=1;
  const rc="#fffdf4", rs="#d9d2c2";
  for(let i=0;i<720;i+=2){ const a=i*PI/360; const x=Math.round(72+Math.cos(a)*70), y=Math.round(54+Math.sin(a)*52); if(x>=1&&x<W-1&&y>=1&&y<H-1){ R(g,x-2,y-2,5,5,"#0d0b0d"); } }
  for(let i=0;i<720;i+=2){ const a=i*PI/360; const x=Math.round(72+Math.cos(a)*70), y=Math.round(54+Math.sin(a)*52); if(x>=1&&x<W-1&&y>=1&&y<H-1){ R(g,x-1,y-1,3,3,rs); R(g,x-1,y-1,2,2,rc); } }
  g.globalAlpha=.10; for(let k=1;k<4;k++){ for(let i=0;i<360;i+=6){ const a=i*PI/180; const x=Math.round(72+Math.cos(a)*(70-k*3)), y=Math.round(54+Math.sin(a)*(52-k*3)); if(x>=0&&x<W&&y>=0&&y<H) R(g,x,y,2,2,"#fff"); } } g.globalAlpha=1;
  /* interface de live (sem marca de rede social) */
  R(g,5,5,31,9,"#0d0b0d"); R(g,6,6,29,7,Math.floor(t*2)%2?"#e0245e":"#b3173f"); txt(g,"AO VIVO",8,8,"#fff");
  const viewers=Math.floor(12+Math.min(tt,29)*7+tt*tt*.4*(1+(M.spd-1)*.3)); R(g,38,5,24,9,"#0d0b0d"); R(g,39,6,22,7,"rgba(40,30,60,.9)"); txt(g,String(viewers),41,8,"#fff");
  /* comentários subindo */
  const n=Math.floor(tt/2.3); for(let k=0;k<4;k++){ const idx=n-k; if(idx<1||tt<5) continue; const c=COMM[idx%COMM.length]; const age=tt-idx*2.3; const y=Math.round(T(100,78,clamp(age/1.2,0,1))-k*0); const row=94-k*8; R(g,5,row-1,60,7,"rgba(13,11,13,.72)"); txt(g,c[0],7,row,M.accent); txt(g,c[1],7+c[0].length*4+3,row,"#f4efe4"); }
  /* corações subindo à direita */
  if(tt>=6&&E.f%(tt>12?3:7)===0) fx.add({x:124+((E.f*7)%12),y:96,g:"heart",c:["#ff5fa2","#ff9ec0","#ffd36b","#7ad0ff"][E.f%4],life:3,vy:-16,sway:5});
  if(heart&&E.f%4===0) fx.add({x:66+((E.f*5)%14),y:24,g:"heart2",c:"#ff5fa2",life:1.6,vy:-9,sway:2});
  if(dance&&E.f%9===0) fx.add({x:30+((E.f*13)%80),y:30,g:"note",c:"#fff",life:1.6,vy:-7,sway:3});
  fx.draw(g); }});
})();
