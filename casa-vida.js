/* ======== BELE · casinha com vida ========
   Na tela principal as duas (com os avatares de verdade) andam pela casa:
   tocam o violão rosa, uma busca uma flor pra outra, regam a planta, passeiam de mãos dadas e dançam.
   Desenha por cima da cena antiga (que continua sendo o fundo, os cachorros, o boo etc.). */
(function(){
"use strict";
const B=window.B, BC=window.BeleCenas; if(!B||!BC) return;
const C=BC.Core, {R,P,line,disc,shade,mix,clamp,ease,T,glyph,put,reach,handPos,mk,Fx}=C;
const {S,$,el}=B;
const VW=300, VH=198;                    /* 1 pixel daqui = 2 pixels reais = 2/3 de pixel da cena */
const SPD=34, FY=172;                    /* velocidade de caminhada e linha do chão (pés) */
const PI=Math.PI, sin=Math.sin, cos=Math.cos;
const vc=mk(VW,VH), vg=vc.getContext("2d"); vg.imageSmoothingEnabled=false;
const fx=new Fx();
const lsGet=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, lsSet=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };

const TS=1.35;                           /* animações um pouco mais curtas */
const V={rigs:null,sig:"",chk:0,on:false,auto:false,phase:"idle",wait:3,happy:0,homeA:118,homeB:152,act:null,T:0,D:0,hist:[],drops:[],hideG:false,clock:0,lastTs:0,
  A:null,B:null,post:[],say:{} };
const mkCh=(k,x)=>({k,x,fy:FY,sit:false,walk:0,pose:null,hold:null,lx:0});
V.A=mkCh("a",118); V.B=mkCh("b",152);
const role=u=>{ try{ return B.roleOf(u); }catch(e){ return ""; } };

/* ---------- rigs a partir dos visuais atuais ---------- */
function refreshRigs(force){
  const L=window.BeleLook; if(!L||!S.me||!S.partner||!L.has(S.me)||!L.has(S.partner)){ V.on=false; return; }
  const lm=L.get(S.me), lp=L.get(S.partner); const sig=JSON.stringify([lm,lp]);
  if(!force&&sig===V.sig&&V.rigs) return;
  try{
    const rm=C.rigOf(lm), rp=C.rigOf(lp);
    const meIsA=role(S.me)!=="leticia";           /* Bia sempre à esquerda; Lê à direita */
    V.rigs={a:meIsA?rm:rp,b:meIsA?rp:rm}; V.sig=sig; V.on=lsGet("bele-vida")!=="off";
  }catch(e){ console.warn("[vida]",e); V.on=false; } }

/* ---------- peças de cena ---------- */
function flower(g,x,y,k){ line(g,x,y,x-1,y+9,"#0d0b0d",3); line(g,x,y,x-1,y+9,"#3f8a5d",1); R(g,x-3,y+4,3,2,"#5fae7a"); disc(g,x,y-1,4,"#0d0b0d"); disc(g,x,y-1,3,k||"#ff5fa2"); P(g,x,y-1,"#ffd166"); P(g,x-1,y-3,shade(k||"#ff5fa2",.35)); }
function acoustic(g,bx,by,ang,col){ const dx=cos(ang), dy=-sin(ang); const ex=bx+dx*40, ey=by+dy*40, nx=bx+dx*9, ny=by+dy*9;
  line(g,nx,ny,ex,ey,"#0d0b0d",6); line(g,nx,ny,ex,ey,"#4a2e1c",4); line(g,nx,ny,ex,ey,"#8a5a34",2);
  for(let i=1;i<8;i++){ const k=10+i*4; P(g,bx+dx*k,by+dy*k-1,"#d9cdb4"); }
  R(g,Math.round(ex)-2,Math.round(ey)-6,6,7,"#0d0b0d"); R(g,Math.round(ex)-1,Math.round(ey)-5,4,5,"#4a2e1c");
  disc(g,bx+4,by-4,8,"#0d0b0d"); disc(g,bx,by+4,11,"#0d0b0d"); disc(g,bx+4,by-4,7,col); disc(g,bx,by+4,10,col); disc(g,bx+3,by-2,5,shade(col,.2));
  disc(g,bx+1,by+1,3,"#1b1416"); R(g,bx-5,by+9,10,2,shade(col,-.45)); }
function can(g,x,y,tilt){ /* regador: corpo + alça + bico que desce quando inclina */
  R(g,x-5,y-3,11,8,"#0d0b0d"); R(g,x-4,y-2,9,6,"#7fb8ff"); R(g,x-4,y-2,9,1,"#bcd9ff"); R(g,x-4,y+3,9,1,"#4f7ec0");
  line(g,x+5,y+1,x+9+Math.round(tilt*4),y-5+Math.round(tilt*9),"#0d0b0d",3); line(g,x+5,y+1,x+9+Math.round(tilt*4),y-5+Math.round(tilt*9),"#7fb8ff",1);
  line(g,x-6,y-3,x-9,y-8,"#0d0b0d",1); line(g,x-9,y-8,x-3,y-8,"#0d0b0d",1);
  return [x+9+Math.round(tilt*4),y-5+Math.round(tilt*9)]; }
const bolo=(t,k)=>.5+.5*sin(t*k);

/* ---------- poses ---------- */
const blink=(t,k)=>((t*.9+k*1.7)%3.4)>3.2;
function idle(c,t){ const k=c.k==="a"?0:1; return {legs:"stand",lean:0,headLean:.02*sin(t*1.1+k),headDy:sin(t*1.7+k)>.55?1:0,aL:[3,-6],aR:[3,-6],eyes:blink(t,k)?"closed":null,mouth:"smile",lookX:c.lx||0}; }
function walking(c,t,dir){ const s=sin(t*9+(c.k==="a"?0:1.2)); return {legs:"walk",step:s,lean:dir*.012,headLean:0,headDy:Math.abs(s)>.8?1:0,aL:[Math.round(5+6*s*dir),-4],aR:[Math.round(5-6*s*dir),-4],eyes:blink(t,1)?"closed":null,mouth:"smile",lookX:dir}; }
const org=c=>[c.x-24,c.fy-(c.sit?71:c.kneel?67:80)];
const wh=(c,side)=>{ const p=c.pose; const a=side==='L'?p.aL:p.aR; const h=handPos(side,a[0],a[1]); const [x0,y0]=org(c); let hx=h[0],hy=h[1]; if(hy<55) hx+=Math.round((p.lean||0)*(55-hy)); return [x0+hx,y0+hy]; };
const hnd=(g,x,y,sk)=>{ R(g,x-1,y-1,3,3,"#0d0b0d"); R(g,x-1,y-1,3,2,sk); P(g,x,y+1,shade(sk,-.15)); };
const skin=rig=>{ try{ return AVO.skins[rig.L.skin]; }catch(e){ return "#dca681"; } };
const sayAt=(c,txt,col)=>{ try{ window.BeleScene&&window.BeleScene.say(Math.round(c.x/1.5),Math.round((c.fy-86)/1.5),txt,col||"#ffe6f1"); }catch(e){} };
const once=(key,fn)=>{ if(V.say[key]) return; V.say[key]=1; fn(); };

/* ---------- atividades ---------- */
const ACTS={
 violao:{emoji:"🎸",label:"violão rosa",dur:20,stage:{x:240,y:198},
  run(t,e){ const {X,Y}=e; const rx=e.rig(X), ry=e.rig(Y);
   X.hold="guitar"; V.hideG=t<19.4; const play=t>1.4&&t<18.5;
   const bpm=100, bt=play?(t-1.4)*bpm/60:0, strum=Math.floor(bt*2)%2, chorus=t>9&&t<17;
   Y.sit=true; Y.fy=158;
   const [x0,y0]=org(X); const gbx=x0+30, gby=y0+46, gAng=PI*.19; const sx=gbx-2+(strum?1:0), sy=gby+(strum?6:2); const sl=.42+(play?.1*sin(bt*.5):0);
   const hx=gbx+cos(gAng)*9+cos(gAng)*30*sl, hy=gby-sin(gAng)*9-sin(gAng)*30*sl;
   X.pose={legs:"stand",lean:-.01,headLean:.04+(play?sin(bt*PI*.5)*.03:0),headDy:play&&((bt*2)%1<.5)?1:0,
    aL:t<1.4?reach("L",x0,y0,x0-4,y0+46,"down"):reach("L",x0,y0,sx,sy,"down"),aR:t<1.4?[4,-6]:reach("R",x0,y0,hx,hy+1,"out"),
    eyes:blink(t,0)?"closed":null,mouth:chorus?"grin":"smile",lookX:-1};
   const sw=sin(t*2.2), clap=chorus&&sin(t*8)>0;
   const [yx,yy]=org(Y);
   Y.pose={legs:"sit",lean:.02*sw,headLean:.05*sw,headDy:play&&sin(t*5)>.4?1:0,aL:clap?reach("L",yx,yy,Y.x+3,yy+34,"in"):[6,-8],aR:clap?reach("R",yx,yy,Y.x-1,yy+34,"in"):[6,-8],
    eyes:(chorus&&sin(t*1.3)>.2||blink(t,1))?"closed":null,mouth:chorus?"open":"smile",lookX:1};
   if(t>.3) once("v1",()=>sayAt(Y,"toca aquela! 🎸")); if(t>9) once("v2",()=>sayAt(X,"agora o refrão ♪","#ffd6e8"));
   e.post.push(g=>{ if(t<19.4){ if(t>.9) acoustic(g,gbx,gby,gAng,"#ff5fa2"); const sk=skin(rx); if(t>.9){ hnd(g,Math.round(sx),Math.round(sy),sk); hnd(g,Math.round(hx),Math.round(hy+1),sk); } }
     if(clap&&E_f%4===0) fx.add({x:Y.x,y:yy+30,g:"spark",c:"#fff6a8",life:.5,vy:-6,sway:1}); });
   if(play&&E_f%6===0) fx.add({x:gbx+10+((E_f*7)%14),y:gby-20,g:E_f%12===0?"note":"heart",c:E_f%12===0?"#fff":"#ff5fa2",life:2.4,vy:-9,sway:4});
   if(t>=19.4&&t<19.5) X.x=232; } },
 flor:{emoji:"🌸",label:"buscar flor",dur:16.5,stage:{x:-34,y:150},
  run(t,e){ const {X,Y}=e; const rx=e.rig(X), ry=e.rig(Y); Y.sit=false;
   const inT=ease(clamp((t-1.8)/4.6,0,1)); X.x=T(-34,Y.x-34,inT); const walk=t>1.8&&t<6.4;
   const give=ease(clamp((t-6.8)/1.4,0,1)), tuck=ease(clamp((t-10)/1.4,0,1)), hug=ease(clamp((t-12.5)/1.6,0,1));
   const [xx,xy]=org(X), [yx,yy]=org(Y);
   if(walk){ X.pose=walking(X,t,1); X.pose.aR=reach("R",xx,xy,X.x+14,xy+46,"out"); X.pose.mouth="grin"; }
   else if(t<=1.8) X.pose=idle(X,t);
   else { X.pose={legs:"stand",lean:.01*give,headLean:.03+.04*hug,headDy:0,aL:hug>.1?reach("L",xx,xy,Y.x+8,xy+36,"in"):[5,-6],aR:t<10?reach("R",xx,xy,T(X.x+14,Y.x-10,give),T(xy+46,yy+36,give),"out"):(hug>.1?reach("R",xx,xy,Y.x+14,xy+30,"out"):[5,-6]),eyes:hug>.4?"closed":null,mouth:"grin",lookX:1}; }
   const smell=t>8.8&&t<10.2;
   Y.pose={legs:"stand",lean:-.01*give,headLean:-.03-.04*hug-.03*smell,headDy:0,aL:give>.2&&t<8.9?reach("L",yx,yy,T(Y.x-8,X.x+16,give),T(yy+46,xy+38,give),"in"):(smell?reach("L",yx,yy,Y.x-4,yy+23,"in"):(tuck>.1&&tuck<.9?reach("L",yx,yy,Y.x-17,yy+10,"out"):[5,-6])),aR:hug>.1?reach("R",yx,yy,X.x-8,yy+36,"in"):[5,-6],
    eyes:(smell||hug>.4||blink(t,1))?"closed":null,mouth:t>6.8?"smile":"smile",lookX:-1};
   if(t<1.4) once("f1",()=>sayAt(X,"já volto! 🏃","#ffe6f1")); if(t>6.9) once("f2",()=>sayAt(X,"pra você 🌸","#ffc6df")); if(t>10.3) once("f3",()=>sayAt(Y,"ai, que lindo ♥","#ffc6df"));
   e.post.push(g=>{ const sk=skin(rx), sk2=skin(ry);
     if(t>1.8&&t<10){ let fx_,fy_; if(t<6.8){ fx_=X.x+14; fy_=xy+43; } else if(t<8.9){ const k=give; fx_=T(X.x+14,Y.x-10,k)+2; fy_=T(xy+43,yy+34,k); } else { fx_=Y.x-4; fy_=yy+24; } flower(g,Math.round(fx_),Math.round(fy_)-10,"#ff5fa2"); }
     if(t>=10){ const px=Y.x-17+Math.round(tuck*0), py=yy+8; flower(g,Y.x-16,yy+4,"#ff5fa2"); }
     if(t>10.3&&E_f%6===0) fx.add({x:Y.x+((E_f*7)%16-8),y:yy+10,g:"heart",c:"#ff5fa2",life:2.2,vy:-8,sway:3});
     if(hug>.7&&E_f%5===0) fx.add({x:(X.x+Y.x)/2+((E_f*5)%10-5),y:yy,g:"heart2",c:"#fff",life:1.6,vy:-8,sway:2}); }); } },
 regar:{emoji:"🪴",label:"regar a planta",dur:21,stage:{x:20,y:208},
  run(t,e){ const {X,Y}=e; const rx=e.rig(X), ry=e.rig(Y); Y.sit=true; Y.fy=158;
   const go=ease(clamp((t-2)/4.5,0,1)); X.x=T(20,64,go); const walk=t>2&&t<6.5; const pour=t>8&&t<16;
   const tilt=ease(clamp((t-7.5)/1.2,0,1))*(t<16?1:ease(clamp((17-t)/1,0,1)));
   const [xx,xy]=org(X), [yx,yy]=org(Y);
   const cx=X.x+16, cy=xy+44-Math.round(tilt*8);
   if(walk) { X.pose=walking(X,t,1); X.pose.aR=reach("R",xx,xy,cx,cy,"down"); }
   else if(t<=2) { X.pose=idle(X,t); X.pose.aR=t>.6?reach("R",xx,xy,cx,cy,"down"):[5,-6]; }
   else X.pose={legs:"stand",lean:-.01*tilt,headLean:-.03*tilt,headDy:0,aL:[5,-6],aR:reach("R",xx,xy,cx,cy,"down"),eyes:blink(t,0)?"closed":null,mouth:pour?"grin":"smile",lookX:-1};
   const cheer=pour&&sin(t*3)>.5;
   Y.pose={legs:"sit",lean:.02*sin(t*2),headLean:.04*sin(t*2),headDy:0,aL:cheer?reach("L",yx,yy,Y.x-6,yy-6,"up"):[6,-8],aR:cheer?reach("R",yx,yy,Y.x+6,yy-6,"up"):[6,-8],eyes:blink(t,1)?"closed":null,mouth:cheer?"open":"smile",lookX:-1};
   if(t>.4) once("r1",()=>sayAt(X,"hora de regar 🪴","#cfe8ff")); if(t>8.5) once("r2",()=>sayAt(Y,"cresce, plantinha! 🌱","#d6ffd9")); if(t>17) once("r3",()=>sayAt(X,"olha como cresceu! ✨","#ffe6f1"));
   const grow=ease(clamp((t-9)/6,0,1));
   e.post.push(g=>{ const sk=skin(rx); const sp=can(g,cx,cy,tilt); hnd(g,Math.round(cx-2),Math.round(cy+2),sk);
     if(pour){ if(E_f%2===0) V.drops.push({x:sp[0],y:sp[1],vy:20+Math.random()*10,vx:-3-Math.random()*5}); }
     /* planta: folhas e flor extras que crescem com a rega */
     if(grow>0){ const px=90, py=128; const h=Math.round(grow*14); line(g,px,py,px,py-h,"#0d0b0d",3); line(g,px,py,px,py-h,"#3f8a5d",1);
       for(let i=0;i<Math.floor(grow*4);i++){ const yyy=py-3-i*4; R(g,px-6,yyy,5,2,"#0d0b0d"); R(g,px-5,yyy,4,1,"#5fae7a"); R(g,px+2,yyy-2,5,2,"#0d0b0d"); R(g,px+2,yyy-2,4,1,"#5fae7a"); }
       if(grow>.85) { disc(g,px,py-h-3,4,"#0d0b0d"); disc(g,px,py-h-3,3,"#ff5fa2"); P(g,px,py-h-3,"#ffd166"); } }
     if(grow>.9&&E_f%6===0) fx.add({x:84+((E_f*7)%14),y:112,g:"spark",c:"#fff6a8",life:1.2,vy:-6,sway:2}); }); } },
 passear:{emoji:"🚶",label:"passear",dur:19,stage:{x:60,y:94},
  run(t,e){ const {X,Y}=e; const rx=e.rig(X), ry=e.rig(Y); Y.sit=false;
   const seg=(a,b,x0,x1)=>T(x0,x1,ease(clamp((t-a)/(b-a),0,1)));
   let x; if(t<7) x=seg(0,7,60,236); else if(t<9) x=236; else if(t<16) x=seg(9,16,236,150); else x=150;
   const mv=(t<7)||(t>=9&&t<16); const dir=(t<7)?1:(t<16?-1:0);
   X.x=x; Y.x=x+34; const [xx,xy]=org(X), [yx,yy]=org(Y);
   const hold=t>1;
   const hold_pt=[ (X.x+Y.x)/2+1, xy+52 ];
   const hugT=t>=16;
   const mk=(c,sideL)=>{ const p=mv?walking(c,t,dir||1):idle(c,t); if(hold&&!hugT){ if(sideL) p.aL=reach("L",yx,yy,hold_pt[0],hold_pt[1],"down"); else p.aR=reach("R",xx,xy,hold_pt[0],hold_pt[1],"down"); } return p; };
   X.pose=mk(X,false); Y.pose=mk(Y,true);
   if(t>=7&&t<9){ X.pose.lookX=1; Y.pose.lookX=1; X.pose.headLean=.04; Y.pose.headLean=-.04; X.pose.mouth=Y.pose.mouth="smile"; }
   if(hugT){ const k=ease(clamp((t-16)/1.5,0,1)); X.x=150-Math.round(k*0); Y.x=184-Math.round(k*10); const [xx2,xy2]=org(X), [yx2,yy2]=org(Y);
     X.pose.aR=reach("R",xx2,xy2,Y.x+10,xy2+34,"out"); X.pose.aL=reach("L",xx2,xy2,Y.x+2,xy2+40,"in"); Y.pose.aL=reach("L",yx2,yy2,X.x+8,yy2+38,"in"); Y.pose.aR=[5,-6];
     X.pose.headLean=.05*k; Y.pose.headLean=-.07*k; X.pose.eyes=Y.pose.eyes="closed"; }
   if(t>.5) once("p1",()=>sayAt(X,"vem, vamos andar ♥")); if(t>7.2) once("p2",()=>sayAt(Y,"que vista linda ✨","#ffe6f1")); if(t>16.4) once("p3",()=>sayAt(X,"te amo 💗","#ffc6df"));
   e.post.push(g=>{ if(hold&&!hugT){ const sk=skin(rx); hnd(g,Math.round(hold_pt[0]),Math.round(hold_pt[1]),sk); } });
   if(t>3&&E_f%9===0) fx.add({x:(X.x+Y.x)/2,y:xy+30,g:"heart",c:"#ff5fa2",life:2,vy:-8,sway:3});
   if(hugT&&E_f%5===0) fx.add({x:(X.x+Y.x)/2+((E_f*5)%10-5),y:xy+10,g:"heart",c:"#ff5fa2",life:2,vy:-8,sway:3}); } },
 abraco:{emoji:"🤗",label:"abraço",dur:14,stage:{x:96,y:160},
  run(t,e){ const {X,Y}=e; const rx=e.rig(X), ry=e.rig(Y); Y.sit=false; Y.fy=FY-1; X.fy=FY;
   const near=ease(clamp((t-.5)/2.2,0,1)); X.x=T(96,Y.x-27,near); const walk=t>.5&&t<2.7;
   const hug=ease(clamp((t-2.7)/1.5,0,1)), sway=t>5&&t<12?sin((t-5)*1.5):0, k=hug;
   const [xx,xy]=org(X), [yx,yy]=org(Y);
   if(walk){ X.pose=walking(X,t,1); Y.pose=idle(Y,t); Y.pose.lookX=-1; Y.pose.aL=reach("L",yx,yy,Y.x-16,yy+40,"out"); }
   else if(t<=.5){ X.pose=idle(X,t); Y.pose=idle(Y,t); }
   else { X.pose={legs:"stand",lean:.03*k+sway*.012,headLean:.04+.03*k,headDy:0,aL:reach("L",xx,xy,Y.x+8,xy+34,"in"),aR:reach("R",xx,xy,Y.x+30,xy+28,"out"),eyes:t>4?"closed":null,mouth:"smile",lookX:1};
     Y.pose={legs:"stand",lean:-.03*k-sway*.012,headLean:-.06*k,headDy:0,aL:reach("L",yx,yy,X.x+16,yy+36,"in"),aR:reach("R",yx,yy,X.x+22,yy+42,"in"),eyes:t>4.5?"closed":null,mouth:"smile",lookX:-1}; }
   if(t>.3) once("a1",()=>sayAt(X,"vem cá, vem 🤗","#ffe6f1")); if(t>6) once("a2",()=>sayAt(Y,"fica mais um pouquinho ♥","#ffc6df"));
   e.post.push(g=>{ if(t>2.7){ const sk=skin(ry), sk2=skin(rx); [wh(Y,"L"),wh(Y,"R")].forEach(h=>hnd(g,Math.round(h[0]),Math.round(h[1]),sk)); [wh(X,"L"),wh(X,"R")].forEach(h=>hnd(g,Math.round(h[0]),Math.round(h[1]),sk2)); } });
   if(t>3&&E_f%8===0) fx.add({x:(X.x+Y.x)/2+((E_f*7)%14-7),y:xy+6,g:"heart",c:"#ff5fa2",life:2.4,vy:-8,sway:3}); } },
 beijo:{emoji:"💋",label:"beijinho",dur:15,stage:{x:110,y:152},
  run(t,e){ const {X,Y}=e; const rx=e.rig(X), ry=e.rig(Y); Y.sit=false; Y.fy=FY-1; X.fy=FY;
   const near=ease(clamp((t-.5)/2,0,1)); X.x=T(110,Y.x-26,near); const walk=t>.5&&t<2.5;
   const hug=ease(clamp((t-2.5)/1.4,0,1)); const k1=t>6&&t<8.6?sin((t-6)*PI/2.6):0, k2=t>9&&t<11.4?sin((t-9)*PI/2.4):0, fore=ease(clamp((t-11.8)/1.4,0,1));
   const [xx,xy]=org(X), [yx,yy]=org(Y);
   if(walk){ X.pose=walking(X,t,1); Y.pose=idle(Y,t); Y.pose.lookX=-1; }
   else if(t<=.5){ X.pose=idle(X,t); Y.pose=idle(Y,t); }
   else { X.pose={legs:"stand",lean:.02*hug,headLean:.04+.06*k1+.05*fore,headDy:0,aL:reach("L",xx,xy,Y.x+6,xy+34,"in"),aR:reach("R",xx,xy,Y.x+28,xy+30,"out"),eyes:(t>5.6||fore>.3)?"closed":null,mouth:(k1>.5)?"kiss":"smile",lookX:1};
     Y.pose={legs:"stand",lean:-.02*hug,headLean:-.05*hug-.04*k2-.07*fore,headDy:0,aL:reach("L",yx,yy,X.x+16,yy+36,"in"),aR:reach("R",yx,yy,X.x+20,yy+42,"in"),eyes:(t>5.8||fore>.3)?"closed":null,mouth:(k2>.5)?"kiss":"smile",lookX:-1}; }
   if(t>.3) once("b1",()=>sayAt(X,"vem aqui, vem 💕","#ffe6f1")); if(t>6.4) once("b2",()=>sayAt(X,"mwah 💋","#ffc6df")); if(t>9.4) once("b3",()=>sayAt(Y,"mwah! agora é minha vez 💋","#ffc6df")); if(t>12.5) once("b4",()=>sayAt(X,"testa com testa ♥","#ffe6f1"));
   e.post.push(g=>{ if(t>2.5){ const sk=skin(ry), sk2=skin(rx); [wh(Y,"L"),wh(Y,"R")].forEach(h=>hnd(g,Math.round(h[0]),Math.round(h[1]),sk)); [wh(X,"L"),wh(X,"R")].forEach(h=>hnd(g,Math.round(h[0]),Math.round(h[1]),sk2)); } });
   if((k1>.9||k2>.9)&&E_f%3===0) fx.add({x:(X.x+Y.x)/2+(k1>.9?6:8),y:xy+16,g:"heart2",c:"#fff",life:1.4,vy:-9,sway:2});
   if(t>3&&E_f%9===0) fx.add({x:(X.x+Y.x)/2+((E_f*7)%14-7),y:xy+4,g:"heart",c:"#ff5fa2",life:2.4,vy:-8,sway:3}); } },
 trocar:{emoji:"🔄",label:"trocar de lugar",dur:11,stage:{x:112,y:158},
  run(t,e){ const {X,Y}=e; const rx=e.rig(X), ry=e.rig(Y); Y.sit=false; const cx=135, r=23;
   const k=ease(clamp((t-2.2)/5.2,0,1)); const th=k*PI; const left=t<2.2, done=t>7.4;
   X.x=cx-r*cos(th); Y.x=cx+r*cos(th); X.fy=FY+Math.round(sin(th)*6); Y.fy=FY-Math.round(sin(th)*6);
   const spin=!left&&!done; const [xx,xy]=org(X), [yx,yy]=org(Y);
   const mid=[(X.x+Y.x)/2+1, xy+46-Math.round(sin(th)*0)];
   const bob=spin?Math.round(Math.abs(sin(t*7))):0;
   const mk=(c,sideX,o,ox,oy)=>{ const p=spin?walking(c,t,1):idle(c,t); if(spin){ p.legs="walk"; p.step=sin(t*8+(c.k==="a"?0:PI)); p.headLean=.04*sin(t*6); p.mouth="grin"; p.lookX=0; } if(t>1.3&&!done){ if(sideX) p.aR=reach("R",ox,oy,mid[0],mid[1],"down"); else p.aL=reach("L",ox,oy,mid[0],mid[1],"down"); } if(left&&t<1.3){ p.mouth="grin"; } return p; };
   if(X.x<Y.x){ X.pose=mk(X,true,0,xx,xy); Y.pose=mk(Y,false,0,yx,yy); } else { X.pose=mk(X,false,0,xx,xy); Y.pose=mk(Y,true,0,yx,yy); }
   if(done){ X.pose=idle(X,t); Y.pose=idle(Y,t); X.pose.mouth=Y.pose.mouth="grin"; X.pose.headLean=.03; }
   if(t>.3) once("t1",()=>sayAt(X,"troca comigo? 🔄","#ffe6f1")); if(t>3) once("t2",()=>sayAt(Y,"uuuh, rodou! 💫","#ffd6e8")); if(t>7.6) once("t3",()=>sayAt(X,"agora é minha vista ✨","#ffc6df"));
   e.post.push(g=>{ if(t>1.3&&!done){ const a=skin(rx), b=skin(ry); hnd(g,Math.round(mid[0]),Math.round(mid[1]),a); } });
   if(spin&&E_f%5===0) fx.add({x:cx+((E_f*7)%36-18),y:org(X)[1]+30,g:"spark",c:"#fff6a8",life:1,vy:-6,sway:2}); } },
 cachorros:{emoji:"🐶",label:"brincar com os cachorros",dur:24,stage:{x:92,y:148},
  run(t,e){ const {X,Y}=e; const rx=e.rig(X), ry=e.rig(Y); Y.sit=false; X.sit=false;
   const ds=(window.BeleScene&&window.BeleScene.dogs&&window.BeleScene.dogs())||[]; const sc=window.BeleScene;
   once("c0",()=>{ sayAt(X,"Cacá! Beto! vem! 🐶","#ffe6f1"); ds.forEach((d,i)=>{ d.target=((i?Y:X).x+(i?-24:24))/1.5; }); });
   const throwT=(tt)=>t>=tt&&t<tt+1.1; const thr1=throwT(5), thr2=throwT(11.5);
   if(t>5) once("c1",()=>{ sayAt(Y,"vai buscar! 🎾","#d6ffd9"); try{ sc.dogAction("ambos","bolinha",true); }catch(er){} });
   if(t>11.5) once("c2",()=>{ sayAt(X,"agora eu jogo! 🎾","#d6ffd9"); try{ sc.dogAction("ambos","bolinha",true); }catch(er){} });
   if(t>16) once("c3",()=>{ ds.forEach((d,i)=>{ d.target=((i?Y:X).x+(i?-24:24))/1.5; }); });
   const kneel=t>17.5; X.kneel=Y.kneel=kneel; if(t>18.5) once("c4",()=>{ sayAt(Y,"quem é o cachorro mais lindo? ♥","#ffc6df"); try{ sc.dogAction("ambos","carinho",true); }catch(er){} });
   if(t>21) once("c5",()=>{ try{ sc.dogAction("ambos","carinho",true); }catch(er){} sayAt(X,"os dois! 💗","#ffe6f1"); });
   X.x=92+Math.round(ease(clamp(t/2,0,1))*0); Y.x=148;
   const [xx,xy]=org(X), [yx,yy]=org(Y);
   const dogH=i=>{ const d=ds[i]; return d?[d.x*1.5,d.y*1.5-14]:[150,150]; };
   const base=(c,k)=>({legs:kneel?"kneel":"stand",lean:kneel?.02:0,headLean:kneel?(c.k==="a"?.04:-.04):.02*sin(t*2+k),headDy:sin(t*1.7+k)>.55?1:0,aL:[4,-6],aR:[4,-6],eyes:blink(t,k)?"closed":null,mouth:"grin",lookX:0});
   X.pose=base(X,0); Y.pose=base(Y,1);
   if(thr1||thr2){ const who2=thr1?Y:X; const sw=sin((t-(thr1?5:11.5))*PI/1.1); const [ox,oy]=org(who2); const arm=who2===Y?"L":"R"; const tgt=[who2.x+(who2===Y?-26:26),oy+8-Math.round(sw*12)]; who2.pose[arm==="L"?"aL":"aR"]=reach(arm,ox,oy,tgt[0],tgt[1],"up"); who2.pose.mouth="open"; }
   if(kneel){ const dx=dogH(0), dy=dogH(1); X.pose.aR=reach("R",xx,xy,dx[0]-2,dx[1]+Math.round(sin(t*8)*2),"down"); Y.pose.aL=reach("L",yx,yy,dy[0]+2,dy[1]+Math.round(sin(t*8+1)*2),"down"); }
   else if(t>1.5&&t<4.5){ X.pose.aR=[Math.round(30+sin(t*8)*10),-20]; Y.pose.aL=[Math.round(30+sin(t*8+1)*10),-20]; }
   e.post.push(g=>{ if(kneel){ const sk=skin(rx), sk2=skin(ry); const dx=dogH(0), dy=dogH(1); hnd(g,Math.round(wh(X,"R")[0]),Math.round(wh(X,"R")[1]),sk); hnd(g,Math.round(wh(Y,"L")[0]),Math.round(wh(Y,"L")[1]),sk2); } });
   if(kneel&&t<23&&E_f%7===0) fx.add({x:(X.x+Y.x)/2+((E_f*7)%24-12),y:xy+30,g:"heart",c:"#ff5fa2",life:2,vy:-8,sway:3}); } },
 danca:{emoji:"💃",label:"dançar",dur:12,stage:{x:116,y:184},
  run(t,e){ const {X,Y}=e; Y.sit=false; const bt=sin(t*2*PI*1.8), bt2=-bt; const play=t>.6&&t<11.4;
   const mk=(c,b)=>({legs:"walk",step:play?b:0,lean:play?b*.025:0,headLean:play?b*.05:0,headDy:play&&b>0?1:0,aL:play?[Math.round(40+b*20),-20]:[5,-6],aR:play?[Math.round(40-b*20),-20]:[5,-6],eyes:blink(t,c.k==="a"?0:1)?"closed":null,mouth:play?"grin":"smile",lookX:0});
   X.pose=mk(X,bt); Y.pose=mk(Y,bt2);
   if(t>.8) once("d1",()=>sayAt(X,"toca a nossa! 🎶","#ffd6e8"));
   if(t<.7) once("dd",()=>{ try{ window.BeleScene&&window.BeleScene.coupleAction&&window.BeleScene.coupleAction("dancar",true); }catch(e){} });
   if(play&&E_f%7===0) fx.add({x:X.x+((E_f*13)%70),y:90,g:"note",c:"#fff",life:1.8,vy:-8,sway:3});
   if(play&&E_f%9===0) fx.add({x:X.x+((E_f*11)%60),y:100,g:"heart",c:"#ff5fa2",life:2,vy:-8,sway:3}); } }
};
const ORDER=["abraco","beijo","trocar","cachorros","violao","flor","regar","passear","danca"];
let E_f=0;

/* ---------- motor ---------- */
function pickNext(){ const pool=ORDER.filter(k=>k!==V.hist[V.hist.length-1]); return pool[Math.floor(Math.random()*pool.length)]; }
function start(id){ if(!ACTS[id]||!V.rigs) return; const a=ACTS[id]; const swap=(id==="violao"||id==="flor")&&Math.random()<.5;
  V.act={id,def:a,swap}; V.phase="approach"; V.T=0; V.say={}; V.post=[]; V.hist.push(id); if(V.hist.length>6) V.hist.shift(); V.hideG=false; V.A.hold=V.B.hold=null; V.A.sit=V.B.sit=V.A.kneel=V.B.kneel=false; V.A.fy=V.B.fy=FY; paintBar(); }
const who=()=>{ const a=V.act; const X=a.swap?V.B:V.A, Y=a.swap?V.A:V.B; return {X,Y}; };
function step(dt){
  V.clock+=dt; E_f=Math.floor(V.clock*12); fx.step(dt);
  if(V.clock-V.chk>3){ V.chk=V.clock; refreshRigs(); }
  V.drops.forEach(d=>{ d.y+=d.vy*dt; d.x+=d.vx*dt; d.vy+=40*dt; }); V.drops=V.drops.filter(d=>d.y<146);
  const A=V.A, Bc=V.B;
  if(V.phase==="idle"){ A.sit=Bc.sit=A.kneel=Bc.kneel=false; const hx=[V.homeA,V.homeB]; let arrived=true; if(!V.post||V.post.length>1) V.post=[];
    [[A,hx[0]],[Bc,hx[1]]].forEach(([c,tx])=>{ const d=tx-c.x; c.fy=FY; if(Math.abs(d)>1){ arrived=false; const dir=Math.sign(d); c.x+=dir*SPD*dt; c.pose=walking(c,V.clock,dir); } else c.x=tx; });
    V.happy=Math.max(0,V.happy-dt);
    if(arrived){ const t=V.clock, hp=[(A.x+Bc.x)/2+1,org(A)[1]+52], h=V.happy>0; const [ax,ay]=org(A),[bx,by]=org(Bc);
      const bob=h?Math.round(Math.abs(sin(t*11))*3):0; A.fy=FY-bob; Bc.fy=FY-(h?Math.round(Math.abs(sin(t*11+.8))*3):0);
      A.pose=idle(A,t); Bc.pose=idle(Bc,t); A.pose.lookX=.6; Bc.pose.lookX=-.6; A.pose.headLean=.03+(h?.04*sin(t*9):0); Bc.pose.headLean=-.03-(h?.04*sin(t*9+1):0);
      const [ax2,ay2]=org(A),[bx2,by2]=org(Bc); hp[1]=ay2+52;
      A.pose.aR=reach("R",ax2,ay2,hp[0],hp[1],"down"); Bc.pose.aL=reach("L",bx2,by2,hp[0],hp[1],"down");
      if(h){ A.pose.mouth=Bc.pose.mouth="grin"; A.pose.eyes=Bc.pose.eyes=(sin(t*6)>.6?"closed":null); if(E_f%4===0) fx.add({x:(A.x+Bc.x)/2+((E_f*7)%24-12),y:ay2+4,g:"heart",c:"#ff5fa2",life:1.8,vy:-10,sway:3}); }
      V.post=[g=>{ hnd(g,Math.round(hp[0]),Math.round(hp[1]),skin(V.rigs.a)); }]; }
    return; }
  const {X,Y}=who(); const st=V.act.def.stage;
  if(V.phase==="approach"){ let all=true; [[X,st.x],[Y,st.y]].forEach(([c,tx])=>{ const d=tx-c.x; if(Math.abs(d)>1){ all=false; const dir=Math.sign(d); c.x+=dir*SPD*dt; c.pose=walking(c,V.clock,dir); } else { c.x=tx; c.pose=idle(c,V.clock); } });
    if(all){ V.phase="run"; V.T=0; } return; }
  if(V.phase==="run"){ V.T+=dt*TS; V.post=[]; const e={X,Y,post:V.post,rig:c=>c===V.A?V.rigs.a:V.rigs.b}; V.act.def.run(V.T,e);
    if(V.T>=V.act.def.dur){ V.phase="idle"; V.post=[]; V.hideG=false; A.hold=Bc.hold=null; A.sit=Bc.sit=A.kneel=Bc.kneel=false; A.fy=Bc.fy=FY; paintBar(); } } }

function drawCh(c,rig){ const [x0,y0]=org(c); const pz=c.pose||idle(c,V.clock); put(vg,rig,pz,Math.round(x0),Math.round(y0),false); if(window.BeleXmas&&BeleXmas()){ const H=BeleSanta(); vg.drawImage(H,Math.round(x0+17+(pz.lookX||0)),Math.round(y0-1+(pz.headDy||0)+(c.sit?2:0)+(c.kneel?3:0))); } }
function render(){
  vg.clearRect(0,0,VW,VH);
  const list=[[V.A,V.rigs.a],[V.B,V.rigs.b]].sort((p,q)=>p[0].fy-q[0].fy);
  list.forEach(([c,r])=>{ if(c.x>-30&&c.x<VW+30) drawCh(c,r); });
  (V.post||[]).forEach(f=>{ try{ f(vg); }catch(e){} });
  V.drops.forEach(d=>{ R(vg,Math.round(d.x),Math.round(d.y),1,2,"#9fd0ff"); });
  fx.draw(vg); }
function react(kind){ if(!V.on||!V.rigs||V.phase!=="idle") return false; kind=String(kind||"happy");
  const map={"couple:abraco":"abraco","couple:beijo":"beijo","couple:beijo_testa":"beijo","couple:dancar":"danca","couple:girar":"trocar"};
  if(map[kind]){ start(map[kind]); return true; }
  V.happy=kind.indexOf("dog:pegar")===0?3.4:2.6; return true; }
let lastTs=0;
function draw(ctx,SC){ if(!V.on||!V.rigs) return false;
  const now=performance.now(); const dt=lastTs?Math.min(.05,(now-lastTs)/1000):0; lastTs=now;
  step(dt); render();
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.imageSmoothingEnabled=false; ctx.drawImage(vc,0,0,VW*2,VH*2); ctx.restore(); return true; }

/* ---------- barra de atividades ---------- */
const VSP={
abraco:R=>{R(2,3,5,5,'#ffd9b0');R(13,3,5,5,'#ffd9b0');R(2,2,5,2,'#5a2a18');R(13,2,5,2,'#8a4a2a');R(3,5,1,1,'#2a0a1c');R(5,5,1,1,'#2a0a1c');R(14,5,1,1,'#2a0a1c');R(16,5,1,1,'#2a0a1c');R(1,9,18,3,'#ff5fa2');R(2,8,6,8,'#ff5fa2');R(12,8,6,8,'#5fa2ff');R(3,9,5,1,'#ffa0cc');R(8,5,4,3,'#e0303a');R(9,4,2,1,'#e0303a');R(8,12,4,5,'#ffd9b0')},
beijo:R=>{R(2,5,16,9,'#e0303a');R(3,4,6,2,'#e0303a');R(11,4,6,2,'#e0303a');R(4,14,12,2,'#e0303a');R(3,5,14,2,'#ff6a78');R(5,4,3,1,'#ff9aa8');R(12,4,3,1,'#ff9aa8');R(2,9,16,1,'#8a1422');R(5,11,10,1,'#c02030');R(14,1,1,3,'#ffd24a');R(13,2,3,1,'#ffd24a');R(0,2,1,1,'#ff9ecb')},
trocar:R=>{R(2,5,12,3,'#ff5fa2');R(2,4,12,1,'#ffa0cc');R(14,2,2,9,'#ff5fa2');R(16,4,2,5,'#ff5fa2');R(18,6,1,1,'#ff5fa2');R(6,12,12,3,'#5ff0ff');R(6,15,12,1,'#20a0c0');R(4,10,2,9,'#5ff0ff');R(2,12,2,5,'#5ff0ff');R(1,14,1,1,'#5ff0ff')},
cachorros:R=>{R(4,4,12,11,'#d9a060');R(3,5,2,8,'#8a5a30');R(15,5,2,8,'#8a5a30');R(3,4,3,3,'#8a5a30');R(14,4,3,3,'#8a5a30');R(6,7,2,2,'#2a0a1c');R(12,7,2,2,'#2a0a1c');R(6,7,1,1,'#fff');R(12,7,1,1,'#fff');R(8,10,4,4,'#fff0d8');R(9,10,2,2,'#2a0a1c');R(9,14,2,2,'#ff7a9a');R(1,2,2,2,'#ffd24a');R(17,2,2,2,'#ffd24a')},
violao:R=>{R(9,0,3,3,'#4a2a18');R(10,3,2,8,'#6a3a20');R(10,3,1,8,'#8a5a30');R(5,9,10,3,'#ff7abb');R(4,11,12,6,'#ff5fa2');R(5,17,10,1,'#c43f7d');R(5,12,3,3,'#ffa0cc');R(8,12,4,4,'#3a1228');R(9,13,2,2,'#1a0a14');R(16,3,1,1,'#ffd24a')},
flor:R=>{R(9,9,2,10,'#3ab058');R(5,13,4,2,'#3ab058');R(11,12,4,2,'#3ab058');R(7,2,6,3,'#ff5fa2');R(7,8,6,3,'#ff5fa2');R(3,5,4,5,'#ff5fa2');R(13,5,4,5,'#ff5fa2');R(8,5,4,4,'#ffd24a');R(8,5,2,1,'#fff3a8');R(8,2,2,1,'#ffa0cc')},
regar:R=>{R(3,8,9,9,'#5fa2ff');R(3,8,9,1,'#a0c8ff');R(3,16,9,1,'#3a70c0');R(12,6,2,4,'#5fa2ff');R(14,4,3,3,'#5fa2ff');R(16,3,2,1,'#a0c8ff');R(1,7,2,8,'#3a70c0');R(2,6,5,1,'#3a70c0');R(15,9,1,2,'#9ff0ff');R(17,10,1,2,'#9ff0ff');R(16,13,1,2,'#9ff0ff')},
passear:R=>{R(7,10,7,6,'#8a5a30');R(7,10,7,1,'#b8845a');R(3,7,3,4,'#8a5a30');R(7,4,3,4,'#8a5a30');R(11,4,3,4,'#8a5a30');R(15,7,3,4,'#8a5a30');R(1,1,2,2,'#e0303a');R(2,2,3,1,'#e0303a');R(4,3,2,2,'#e0303a')},
danca:R=>{R(8,3,2,11,'#ffd24a');R(8,3,7,2,'#ffd24a');R(13,5,2,3,'#ffd24a');R(4,12,6,4,'#ff5fa2');R(5,11,4,1,'#ffa0cc');R(16,2,1,3,'#fff');R(15,3,3,1,'#fff');R(2,5,1,1,'#5ff0ff');R(3,4,1,3,'#5ff0ff');R(1,5,3,1,'#5ff0ff')},
vida:R=>{R(9,1,2,18,'#ffd24a');R(1,9,18,2,'#ffd24a');R(7,7,6,6,'#fff3a8');R(4,4,1,1,'#ff5fd2');R(15,4,1,1,'#5ff0ff');R(4,15,1,1,'#5ff0ff');R(15,15,1,1,'#ff5fd2')},
casa:R=>{for(let i=0;i<6;i++)R(9-i,3+i,2+i*2,1,'#e0303a');R(4,9,12,9,'#d9a060');R(4,9,12,1,'#ffd9a0');R(8,12,4,6,'#6a3a20');R(13,11,2,2,'#9ad8ff')}};
const VCOL=[["#ff9ecb","#c43f7d"],["#9ff0ff","#20a0c0"],["#ffe27a","#a06a00"],["#c8ff9a","#5a9a20"],["#e0c0ff","#8a50c0"],["#ffb87a","#c06a20"]];
const VSH={abraco:"abraço",beijo:"beijinho",trocar:"trocar lugar",cachorros:"cachorros",violao:"violão",flor:"flor",regar:"regar",passear:"passear",danca:"dançar"};
function vSpr(k){ const a=document.createElement("canvas"); a.width=a.height=20; const g=a.getContext("2d"); (VSP[k]||VSP.vida)((x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}); const d=g.getImageData(0,0,20,20).data,t=document.createElement("canvas"); t.width=t.height=22; const h=t.getContext("2d"); h.fillStyle="#2a0a1c"; for(let y=0;y<20;y++)for(let x=0;x<20;x++) if(d[(y*20+x)*4+3]>150) for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]) h.fillRect(x+1+dx,y+1+dy,1,1); h.drawImage(a,1,1); t.className="vd-ic"; return t; }
function paintBar(){ const bar=$("#vidaBar"); if(!bar) return; bar.innerHTML="";
  const mk=(txt,cls,fn,k,i)=>{ const b=el("button","vd-chip"+(cls?" "+cls:"")); b.type="button"; b.onclick=fn; const c=VCOL[i%VCOL.length]; b.style.setProperty("--bg",c[0]); b.style.setProperty("--d",c[1]); b.append(vSpr(k)); b.append(el("span",null,txt)); bar.append(b); return b; };
  ORDER.forEach((k,i)=>{ mk(VSH[k]||ACTS[k].label,V.act&&V.act.id===k&&V.phase!=="idle"?"on":"",()=>{ V.auto=true; start(k); },k,i); });
  mk(V.on?"casal clássico":"com vida","alt",()=>{ lsSet("bele-vida",V.on?"off":"on"); refreshRigs(true); if(!V.on&&lsGet("bele-vida")!=="off") V.on=false; else V.on=lsGet("bele-vida")!=="off"&&!!V.rigs; paintBar(); },V.on?"casa":"vida",ORDER.length); }
function css(){ if($("#vidaCss")) return; const s=document.createElement("style"); s.id="vidaCss";
  s.textContent=`#vidaBar{display:flex;gap:8px;overflow-x:auto;padding:4px 4px 10px;margin:-2px 0 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#vidaBar::-webkit-scrollbar{display:none}
#vidaBar .vd-chip{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:5px 12px 5px 6px;border:0!important;background:var(--bg)!important;color:#2a0a1c!important;font:800 11px ui-monospace,Menlo,monospace;white-space:nowrap;box-shadow:0 -2px 0 #fff,0 2px 0 var(--d),-2px 0 0 #fff,2px 0 0 var(--d)!important}
#vidaBar .vd-chip .vd-ic{width:26px;height:26px;image-rendering:pixelated;flex:none}
#vidaBar .vd-chip.on{filter:brightness(1.12);transform:translateY(1px);box-shadow:0 -2px 0 #fff,0 2px 0 var(--d),-2px 0 0 #fff,2px 0 0 var(--d),0 0 10px var(--bg)!important}
#vidaBar .vd-chip.alt{opacity:.85}`;
  document.head.append(s); }
function mount(){ const cv=$("#sceneCanvas"); if(!cv||$("#vidaBar")) return; css(); const bar=el("div"); bar.id="vidaBar"; const hint=cv.closest(".box")&&cv.closest(".box").nextElementSibling; (hint&&hint.classList.contains("hint")?hint:cv.closest(".box")).after(bar); paintBar();
  cv.addEventListener("pointerdown",ev=>{ if(!V.on||!V.rigs||V.phase!=="idle") return; const r=cv.getBoundingClientRect(); const x=(ev.clientX-r.left)/r.width*VW, y=(ev.clientY-r.top)/r.height*VH; if([V.A,V.B].some(c=>Math.abs(x-c.x)<22&&y>c.fy-84&&y<c.fy+4)) react("happy"); }); }

refreshRigs(true);
window.addEventListener("load",()=>{ mount(); setTimeout(()=>{ refreshRigs(true); paintBar(); },1500); setInterval(()=>{ if(!V.rigs) refreshRigs(); },4000); });
window.BeleVida={react,on:()=>V.on&&!!V.rigs,draw,hideGuitar:()=>V.on&&V.hideG,start,acts:()=>ORDER.slice(),state:()=>V,refresh:()=>refreshRigs(true)};
})();
