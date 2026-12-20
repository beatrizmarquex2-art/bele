/* ======== BELE · cenas (nós duas) — motor ========
   Cenas animadas em pixel art com os avatares REAIS de vocês (roupa, rosto, cabelo), cada uma com historinha.
   Este arquivo: rig (fatia o sprite do avatar em cabeça / tronco / braços / pernas e pousa de novo),
   utilidades de desenho, partículas, humores, tela e seletor de looks. As cenas ficam em cenas-1.js, cenas-2.js…
   Cena nova: BeleCenas.add(id,{name,emoji,desc,len,story:[{at,text}],draw(E){…}}) */
(function(){
"use strict";
const SCENES=[]; const byId={};
const W=144, H=108;                                   /* tamanho lógico da cena (pixel art) */
const PI=Math.PI, rad=d=>d*PI/180, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const mk=(w,h)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; const g=c.getContext("2d"); g.imageSmoothingEnabled=false; return c; };
const R=(g,x,y,w,h,c)=>{ if(w<=0||h<=0) return; g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); };
const P=(g,x,y,c)=>{ g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),1,1); };
function line(g,x0,y0,x1,y1,c,wd){ x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1); wd=wd||1; g.fillStyle=c;
  const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1; let er=dx+dy;
  for(;;){ g.fillRect(x0,y0,wd,wd); if(x0===x1&&y0===y1) break; const e2=2*er; if(e2>=dy){ er+=dy; x0+=sx; } if(e2<=dx){ er+=dx; y0+=sy; } } }
function disc(g,cx,cy,r,c){ g.fillStyle=c; for(let y=-r;y<=r;y++) for(let x=-r;x<=r;x++) if(x*x+y*y<=r*r+r*.6) g.fillRect(Math.round(cx+x),Math.round(cy+y),1,1); }
function ring(g,cx,cy,r,c,th){ th=th||1; g.fillStyle=c; for(let y=-r-1;y<=r+1;y++) for(let x=-r-1;x<=r+1;x++){ const d=Math.sqrt(x*x+y*y); if(d<=r+.5&&d>r-th+.5) g.fillRect(Math.round(cx+x),Math.round(cy+y),1,1); } }
const hexRgb=h=>{ const n=parseInt(h.slice(1),16); return [n>>16,(n>>8)&255,n&255]; };
const shade=(hex,amt)=>{ const [r,g,b]=hexRgb(hex),t=amt<0?0:255,p=Math.abs(amt); const f=v=>Math.round(v+(t-v)*p); return "#"+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1); };
const mix=(a,b,k)=>{ const A=hexRgb(a),B2=hexRgb(b); const f=i=>Math.round(A[i]+(B2[i]-A[i])*k); return "#"+((1<<24)|(f(0)<<16)|(f(1)<<8)|f(2)).toString(16).slice(1); };
const rnd=(()=>{ let s=1337; return ()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }; })();

/* ---------- humores (clima da cena) ---------- */
const MOODS={
  fofa:     {label:"fofa 🥰",     sky:["#ffd6e8","#ffb3d1"], ground:"#f4a9c0", tint:null,                    accent:"#ff5fa2", spd:1,   fx:"heart"},
  animada:  {label:"animada 🔥",  sky:["#ffd36e","#ff8a5c"], ground:"#e9965f", tint:"rgba(255,170,60,.06)",  accent:"#ff4d6d", spd:1.35,fx:"spark"},
  calma:    {label:"calma 😴",    sky:["#bfd4ff","#e6d8ff"], ground:"#9fb4e8", tint:"rgba(80,100,200,.10)",  accent:"#7a8cff", spd:.7,  fx:"note"},
  romantica:{label:"romântica 💗",sky:["#ff9ec0","#7a3d8f"], ground:"#6b2f6e", tint:"rgba(120,20,90,.14)",   accent:"#ff7aa8", spd:.85, fx:"heart"}
};

/* ---------- partículas (corações, notas, brilhos, zzz, vapor) ---------- */
const GLYPH={
  heart:["01010","11111","11111","01110","00100"],
  heart2:["0110110","1111111","1111111","0111110","0011100","0001000"],
  note:["00110","00101","00100","11100","11100"],
  spark:["00100","00100","11111","00100","00100"],
  z:["11110","00100","01000","11110"],
  dot:["010","111","010"]
};
function glyph(g,name,x,y,c){ const m=GLYPH[name]; g.fillStyle=c; m.forEach((row,j)=>{ for(let i=0;i<row.length;i++) if(row[i]==="1") g.fillRect(Math.round(x)+i,Math.round(y)+j,1,1); }); }
class Fx{ constructor(){ this.a=[]; }
  add(o){ this.a.push(Object.assign({t:0,life:2,vx:0,vy:-8,sway:0,g:"heart",c:"#ff5fa2"},o)); }
  step(dt){ this.a.forEach(p=>p.t+=dt); this.a=this.a.filter(p=>p.t<p.life); }
  draw(g){ this.a.forEach(p=>{ const k=p.t/p.life; if(k>.82&&Math.floor(p.t*14)%2) return; const x=p.x+p.vx*p.t+Math.sin(p.t*3+p.x)*p.sway, y=p.y+p.vy*p.t; glyph(g,p.g,x,y,p.c); }); } }

/* ---------- rig: fatia o avatar e pousa de novo ---------- */
const STRIP=["baquetas","celular","bolsa","relogio","garrafa","batata","ipad","notebook","lapis","caneta","estojo","papeis","mala","camera","batonmao"];  /* acessórios que a cena troca por props próprios */
const FACE_KEYS=["gender","height","weight","skin","beard","eyes","eyeStyle","blushA","brows","mouth","expr","lips","blush","freckles","liner","mark","hair","hairC","hairFx","hairFxC","scene","plainC"];
const OX=8, OY=8;                                         /* origem do sprite dentro do canvas do corpo */
function skinOf(L){ try{ return AVO.skins[L.skin]; }catch(e){ return "#dca681"; } }
function rigOf(L){
  const LL=JSON.parse(JSON.stringify(L)); LL.acc=Object.assign({},LL.acc||{}); STRIP.forEach(k=>delete LL.acc[k]);
  const full=window.BeleLook.charOf(LL);
  const cut=(x,y,w,h)=>{ const c=mk(w,h); c.getContext("2d").drawImage(full,x,y,w,h,0,0,w,h); return c; };
  const rig={L:LL,full,head:cut(0,0,48,28),torso:cut(15,26,18,30),legs:cut(0,52,48,28),aL:cut(7,28,8,28),aR:cut(33,28,8,28),hv:{},up:{}};
  const sk=skinOf(LL), skRgb=hexRgb(sk);
  const hcol=(()=>{ try{ const H=AVO.hairC[LL.hairC][1]; return [H,shade(H,-.28),shade(H,.22)].map(hexRgb); }catch(e){ return []; } })();
  const near=(d,c,tol)=>Math.abs(d[0]-c[0])<=tol&&Math.abs(d[1]-c[1])<=tol&&Math.abs(d[2]-c[2])<=tol;
  ["aL","aR"].forEach(k=>{ const pc=rig[k], pg=pc.getContext("2d"), cx=k==="aL"?4:3; const id=pg.getImageData(0,0,8,28), d=id.data; const at=(x,y)=>{ const i=(y*8+x)*4; return [d[i],d[i+1],d[i+2],d[i+3]]; };
    /* manga: cor mais frequente do pedaço (sem contorno, pele nem cabelo); comprimento = última linha em que ela aparece */
    const tally={}, lastRow={}; for(let y=1;y<27;y++)for(let x=(k==="aL"?0:1);x<(k==="aL"?7:8);x++){ const q=at(x,y); if(q[3]<200) continue; if(q[0]===13&&q[1]===11&&q[2]===13) continue; if(near(q,skRgb,22)||near(q,hexRgb(shade(sk,-.16)),10)) continue; if(hcol.some(c=>near(q,c,2))) continue; const key=q[0]+","+q[1]+","+q[2]; tally[key]=(tally[key]||0)+1; lastRow[key]=y; }
    let best=null, bn=0; Object.keys(tally).forEach(key=>{ if(tally[key]>bn){ bn=tally[key]; best=key; } });
    try{ const oc=LL.outer&&LL.outer!=='none'&&AVO.cloth[LL.outerC]; if(oc){ const ok=hexRgb(oc[1]).join(','); if(tally[ok]>=4){ best=ok; bn=tally[ok]; } } }catch(e){}
    const len=best&&bn>=6?Math.max(0,lastRow[best]-2):0, col=best&&bn>=6?best.split(",").map(Number):null;
    rig[k+"m"]={len:len,col:col?`rgb(${col[0]},${col[1]},${col[2]})`:sk};
    /* manga estampada (xadrez, listras…): guarda a textura da manga do sprite parado pra reaplicar no braço em movimento */
    if(col&&len>3){ const sd=k==="aL"?"L":"R", sx0=ARM.SX[sd]-3, TW=6, TH=26; const td=rig.full.getContext("2d").getImageData(sx0,ARM.SY,TW,TH).data; const cnt={}; let tot=0; const raw=[];
      for(let i=0;i<TW*TH;i++){ const q=[td[i*4],td[i*4+1],td[i*4+2],td[i*4+3]]; const ok=q[3]>200&&!(q[0]===13&&q[1]===11&&q[2]===13)&&!near(q,skRgb,22)&&!near(q,hexRgb(shade(sk,-.16)),10)&&!hcol.some(c=>near(q,c,2)); raw.push(ok?q:null); if(ok){ const kk=q[0]+","+q[1]+","+q[2]; cnt[kk]=(cnt[kk]||0)+1; tot++; } }
      const top=Object.values(cnt).sort((a,b)=>b-a); if(tot>=12){ const fb=col; rig[k+"m"].tex=raw.map(q=>q?`rgb(${q[0]},${q[1]},${q[2]})`:`rgb(${fb[0]},${fb[1]},${fb[2]})`); rig[k+"m"].tw=TW; rig[k+"m"].th=TH; } }
    /* cabelo que cai por cima do ombro: fica parado, desenhado depois dos braços */
    const hc=mk(8,28), hg=hc.getContext("2d"); for(let y=0;y<28;y++)for(let x=0;x<8;x++){ const q=at(x,y); if(q[3]>200&&hcol.some(c=>near(q,c,2))){ hg.fillStyle=`rgb(${q[0]},${q[1]},${q[2]})`; hg.fillRect(x,y,1,1); } }
    rig[k+"h"]=hc; });
  return rig; }
/* cabeça com olhos/boca/olhar alterados (cache) */
function headFor(rig,eyes,mouth,lookX){
  const key=(eyes||"o")+"|"+(mouth||"-")+"|"+(lookX||0); if(rig.hv[key]) return rig.hv[key];
  if(!eyes&&!mouth&&!lookX) return rig.head;
  const c=mk(48,28), g=c.getContext("2d"); g.drawImage(rig.head,0,0);
  const S=skinOf(rig.L), LIP=(()=>{ try{ return window.AVV2?AVV2.lip(rig.L):AVO.lips[rig.L.lips][1]; }catch(e){ return "#c96b78"; } })(), E=(()=>{ try{ return AVO.eyes[rig.L.eyes][1]; }catch(e){ return "#6b4226"; } })(), lash="#1b1416";
  const shades=rig.L.acc&&rig.L.acc.escuros;
  if(!shades){
    if(eyes==="closed"){ [[20,17],[26,17]].forEach(([x,y])=>{ R(g,x-1,y,4,2,S); R(g,x-1,y,3,1,lash); P(g,x-1,y+1,lash); P(g,x+2,y+1,S); }); }
    else if(lookX){ [[20,17],[26,17]].forEach(([x,y])=>{ R(g,x,y,2,2,S); R(g,x+lookX,y,2,2,E); }); }
  }
  if(mouth){ R(g,22,21,4,3,S);
    if(mouth==="smile"){ R(g,23,22,2,1,LIP); P(g,22,21,LIP); P(g,25,21,LIP); }
    if(mouth==="grin"){ R(g,22,22,4,1,"#f3e7d4"); R(g,22,21,1,1,LIP); R(g,25,21,1,1,LIP); R(g,22,23,4,1,LIP); P(g,21,21,LIP); P(g,26,21,LIP); }
    if(mouth==="o"){ R(g,23,22,2,2,"#4a1420"); R(g,23,21,2,1,LIP); R(g,22,22,1,2,LIP); R(g,25,22,1,2,LIP); R(g,23,24,2,1,LIP); }
    if(mouth==="open"){ R(g,22,22,4,2,"#4a1420"); R(g,23,22,2,1,"#f3e7d4"); R(g,22,21,4,1,LIP); R(g,22,24,4,1,LIP); R(g,23,23,2,1,"#d4606e"); }
    if(mouth==="kiss"){ R(g,23,22,2,2,LIP); P(g,23,21,shade(LIP,.25)); }
    if(mouth==="flat"){ R(g,23,22,2,1,LIP); }
  }
  rig.hv[key]=c; return c; }

/* braço em duas partes, desenhado com carimbos (contorno + manga + pele) — limpo em qualquer ângulo.
   ângulos em graus: a = braço, e = antebraço relativo; + = para fora do corpo, 0 = pendurado */
const ARM={U:10,F:11,SX:{L:12,R:35},SY:30};
function armPts(side,a,e){ const s=side==="L"?1:-1; const A=s*rad(a), E=s*rad(a+e);
  const sx=ARM.SX[side], sy=ARM.SY; const ex=sx-Math.sin(A)*ARM.U, ey=sy+Math.cos(A)*ARM.U; const wx=ex-Math.sin(E)*ARM.F, wy=ey+Math.cos(E)*ARM.F;
  const hx=wx-Math.sin(E)*2.6, hy=wy+Math.cos(E)*2.6; return {s:[sx,sy],e:[ex,ey],w:[wx,wy],h:[hx,hy],dirA:[-Math.sin(A),Math.cos(A)],dirE:[-Math.sin(E),Math.cos(E)]}; }
function handPos(side,a,e){ const q=armPts(side,a,e); return [q.h[0],q.h[1],q.e[0],q.e[1]]; }
function drawArm(g,rig,side,a,e){
  const q=armPts(side,a,e), m=rig[(side==="L"?"aL":"aR")+"m"], sk=skinOf(rig.L), OUT="#0d0b0d";
  const path=[]; const seg=(p0,p1,n)=>{ for(let i=0;i<n;i++){ const k=i/n; path.push([p0[0]+(p1[0]-p0[0])*k,p0[1]+(p1[1]-p0[1])*k]); } };
  seg(q.s,q.e,ARM.U*2); seg(q.e,q.w,ARM.F*2);
  const stamp=(x,y,w,c)=>{ g.fillStyle=c; g.fillRect(Math.round(x-w/2),Math.round(y-w/2),w,w); };
  const sl=Math.max(0,m.len), wS=5, wK=4;
  path.forEach((pt,i)=>{ const d=i/2; stamp(pt[0],pt[1],(d<sl?wS:wK)+2,OUT); });
  disc(g,q.h[0],q.h[1],2.4,OUT);
  path.forEach((pt,i)=>{ const d=i/2; if(d<sl){ const cuff=d>sl-2&&sl>14;
      if(m.tex){ for(let jy=0;jy<wS;jy++)for(let jx=0;jx<wS;jx++){ const ty=Math.min(m.th-1,Math.max(0,Math.round(d)+jy-2)), tx=Math.min(m.tw-1,Math.max(0,jx+(m.tw-wS)>>1)); g.fillStyle=m.tex[ty*m.tw+Math.min(m.tw-1,jx)]; g.fillRect(Math.round(pt[0]-wS/2)+jx,Math.round(pt[1]-wS/2)+jy,1,1); } }
      else stamp(pt[0],pt[1],wS,cuff?shade(m.col,-.25):m.col); } else stamp(pt[0],pt[1],wK,sk); });
  disc(g,q.h[0],q.h[1],1.6,sk);
  if(sl>3){ g.fillStyle=shade(m.col,.18); const s0=path[2]; g.fillRect(Math.round(s0[0]+(side==="L"?1:-2)),Math.round(s0[1]),1,3); } }

/* cinemática inversa de 2 ossos: devolve [a,e] para a mão (centro) chegar em (wx,wy) no cenário.
   (x0,y0) = canto do sprite; elbow: "down" | "up" | "out" | "in" escolhe para onde o cotovelo vai */
function reach(side,x0,y0,wx,wy,elbow,lean){
  const L=side==="L", s=L?1:-1, U=ARM.U, F=ARM.F+2.6; const sx=ARM.SX[side], sy=ARM.SY;
  let tx=wx-x0, ty=wy-y0; if(lean&&ty<55) tx-=Math.round(lean*(55-ty));          /* desfaz a inclinação do tronco */
  let dx=tx-sx, dy=ty-sy, d=Math.sqrt(dx*dx+dy*dy); const dmax=U+F-.15, dmin=Math.abs(U-F)+.6; const dd=Math.max(dmin,Math.min(dmax,d));
  if(d>0){ dx=dx/d*dd; dy=dy/d*dd; d=dd; } else { dx=0; dy=dd; d=dd; }
  const cosA=Math.max(-1,Math.min(1,(U*U+d*d-F*F)/(2*U*d))), al=Math.acos(cosA), base=Math.atan2(dy,dx);
  const cands=[base+al,base-al].map(phi=>({phi,ex:sx+Math.cos(phi)*U,ey:sy+Math.sin(phi)*U}));
  const pick=(f)=>cands.reduce((m,c)=>f(c)>f(m)?c:m);
  const c=elbow==="up"?pick(q=>-q.ey):elbow==="out"?pick(q=>L?-q.ex:q.ex):elbow==="in"?pick(q=>L?q.ex:-q.ex):pick(q=>q.ey);
  const toAng=(vx,vy)=>Math.atan2(-vx,vy);                                         /* mesma convenção de drawArm */
  const A=toAng(Math.cos(c.phi),Math.sin(c.phi)); const ex=c.ex, ey=c.ey; const E=toAng(sx+dx-ex,sy+dy-ey);
  const wrap=v=>{ while(v>PI) v-=2*PI; while(v<-PI) v+=2*PI; return v; };
  const a=wrap(A)/s*180/PI; const e=wrap(E/1-A)/s*180/PI; return [a,wrap(e*PI/180)*180/PI]; }
const POSE0={legs:"stand",lean:0,headLean:0,headDx:0,headDy:0,aL:[0,0],aR:[0,0],eyes:null,mouth:null,lookX:0};
function bodyCanvas(rig,p){
  p=Object.assign({},POSE0,p||{});
  const c=mk(64,104), g=c.getContext("2d"); g.imageSmoothingEnabled=false;
  /* pernas */
  if(p.legs==="sit"){ g.drawImage(rig.legs,0,0,48,7,OX,OY+52,48,7); g.drawImage(rig.legs,0,16,48,12,OX,OY+59,48,12); }
  else if(p.legs==="kneel"){ g.drawImage(rig.legs,0,0,48,6,OX,OY+52,48,6); g.drawImage(rig.legs,0,19,48,9,OX,OY+58,48,9); }
  else if(p.legs==="walk"){ const s=p.step||0, hl=Math.round(Math.max(0,s)*3), hr=Math.round(Math.max(0,-s)*3), sx=Math.round(s*2);
    g.drawImage(rig.legs,0,0,24,28,OX+sx,OY+52-hl,24,28); g.drawImage(rig.legs,24,0,24,28,OX+24-sx,OY+52-hr,24,28); }
  else if(p.legs!=="none") g.drawImage(rig.legs,OX,OY+52);
  /* tronco + braços + cabeça (num canvas à parte para poder inclinar tudo junto) */
  const u=mk(64,104), ug=u.getContext("2d"); ug.imageSmoothingEnabled=false;
  ug.drawImage(rig.torso,OX+15,OY+26);
  ug.save(); ug.translate(OX,OY); drawArm(ug,rig,"L",p.aL[0],p.aL[1]); drawArm(ug,rig,"R",p.aR[0],p.aR[1]); ug.restore();
  ug.drawImage(rig.aLh,OX+7,OY+28); ug.drawImage(rig.aRh,OX+33,OY+28);
  const hd=headFor(rig,p.eyes,p.mouth,p.lookX);
  for(let y=0;y<28;y++){ const dx=Math.round(p.headLean*(25-y)); ug.drawImage(hd,0,y,48,1,OX+p.headDx+dx,OY+y+p.headDy,48,1); }
  const hip=OY+55;
  for(let y=0;y<104;y++){ const dx=y<hip?Math.round(p.lean*(hip-y)):0; g.drawImage(u,0,y,64,1,dx,y,64,1); }
  return c; }
/* desenha um personagem: (x,y) = onde fica o canto superior esquerdo do sprite 48x80 */
function put(g,rig,pose,x,y,flip){
  const c=bodyCanvas(rig,pose);
  if(flip){ g.save(); g.translate(Math.round(x)+48+OX,Math.round(y)-OY); g.scale(-1,1); g.drawImage(c,0,0); g.restore(); }
  else g.drawImage(c,Math.round(x)-OX,Math.round(y)-OY); }

/* ---------- fundo/ambiente básicos ---------- */
function skyGrad(g,M,h){ const gr=g.createLinearGradient(0,0,0,h||H); gr.addColorStop(0,M.sky[0]); gr.addColorStop(1,M.sky[1]); g.fillStyle=gr; g.fillRect(0,0,W,h||H); }
function stars(g,n,t,c){ for(let i=0;i<n;i++){ const x=(i*53+7)%W, y=(i*31+5)%50; if(Math.floor(t*2+i)%3) P(g,x,y,c||"#fff"); } }
function cloud(g,x,y,c){ R(g,x+2,y+2,14,4,c); R(g,x,y+4,18,3,c); R(g,x+5,y,7,3,c); }
const T=(a,b,k)=>a+(b-a)*k;

/* ---------- looks: de quem é cada visual ---------- */
function lookStore(uid){ const st=(window.B.S.games||{})["look_"+uid]; return st||null; }
function wardrobe(uid){ const st=lookStore(uid); const out=[]; if(!st) return out; if(st.look) out.push({name:"visual de agora",look:st.look,of:uid}); (st.slots||[]).forEach((s,i)=>{ if(s&&s.look) out.push({name:s.name||("visual "+(i+1)),look:s.look,of:uid}); }); return out; }
function faceOf(uid){ const st=lookStore(uid); return (st&&st.base)||(st&&st.look)||null; }
/* vestir: se o look é de OUTRA pessoa, ela veste a roupa e mantém o próprio rosto fixo */
function dress(wearerUid,item){
  const L=JSON.parse(JSON.stringify(item.look)); if(item.of===wearerUid) return L;
  const f=faceOf(wearerUid); if(!f) return L; FACE_KEYS.forEach(k=>{ if(f[k]===undefined) delete L[k]; else L[k]=JSON.parse(JSON.stringify(f[k])); }); return L; }

/* ---------- registro e renderização ---------- */
function add(id,def){ def.id=id; def.len=def.len||24; byId[id]=def; SCENES.push(def); }
const Core={reach,W,H,mk,R,P,line,disc,ring,shade,mix,rnd,clamp,ease,T,rad,glyph,Fx,MOODS,rigOf,bodyCanvas,put,headFor,drawArm,handPos,skyGrad,stars,cloud,FACE_KEYS,wardrobe,dress,faceOf,POSE0,OX,OY};
/* uma cena é desenhada com E = {g,t,f,rigs:{a,b},names:{a,b},M,fx,put,…}; devolve o canvas W×H */
function renderScene(id,t,rigs,M,state){
  const d=byId[id]; if(!d) return null; state=state||{}; if(!state.cv){ state.cv=mk(W,H); state.fx=new Fx(); state.last=t; }
  const g=state.cv.getContext("2d"); g.imageSmoothingEnabled=false; const dt=Math.max(0,Math.min(.1,t-state.last)); state.last=t; state.fx.step(dt);
  const E={g,t,dt,f:Math.floor(t*12),rigs,M,fx:state.fx,st:state,Core,names:state.names||{a:"ela",b:"ela"},ph:t*M.spd};
  g.clearRect(0,0,W,H); d.draw(E);
  if(M.tint){ g.fillStyle=M.tint; g.fillRect(0,0,W,H); }
  return state.cv; }
window.BeleCenas={add,SCENES,byId,Core,renderScene,MOODS,W,H};
})();
