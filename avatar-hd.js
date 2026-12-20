(function(root){
const W=96,H=160,CX=48,GROUND=156;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const hex2=h=>{h=h.length===4?'#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]:h;const n=parseInt(h.slice(1),16);return [n>>16,(n>>8)&255,n&255]};
const pack=(r,g,b,a)=>((a===undefined?255:a)<<24)|(b<<16)|(g<<8)|r;
const C=h=>{const [r,g,b]=hex2(h);return pack(r,g,b)};
function shade(h,amt){const [r,g,b]=hex2(h);const t=amt<0?0:255,p=Math.abs(amt);const f=v=>Math.round(v+(t-v)*p);return '#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1)}
const mix=(a,b,t)=>{const A=hex2(a),B=hex2(b);const f=i=>Math.round(A[i]+(B[i]-A[i])*t);return '#'+((1<<24)|(f(0)<<16)|(f(1)<<8)|f(2)).toString(16).slice(1)};
/* máscaras */
const M=()=>new Uint8Array(W*H);
const mg=(m,x,y)=>(x<0||y<0||x>=W||y>=H)?0:m[y*W+x];
const ms=(m,x,y)=>{if(x>=0&&y>=0&&x<W&&y<H)m[y*W+x]=1};
function ell(cx,cy,rx,ry){const m=M();for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)ms(m,x,y)}return m}
function rect(x,y,w,h){const m=M();for(let j=Math.round(y);j<Math.round(y+h);j++)for(let i=Math.round(x);i<Math.round(x+w);i++)ms(m,i,j);return m}
function poly(pts){const m=M();let y0=1e9,y1=-1e9;pts.forEach(p=>{y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
  for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const yy=y+.5,xs=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=yy&&b[1]>yy)||(b[1]<=yy&&a[1]>yy)){xs.push(a[0]+(yy-a[1])/(b[1]-a[1])*(b[0]-a[0]))}}
    xs.sort((p,q)=>p-q);for(let k=0;k+1<xs.length;k+=2){for(let x=Math.round(xs[k]);x<Math.round(xs[k+1]);x++)ms(m,x,y)}}return m}
function cap(x1,y1,x2,y2,r1,r2){const m=M();const minx=Math.floor(Math.min(x1-r1,x2-r2))-1,maxx=Math.ceil(Math.max(x1+r1,x2+r2))+1,miny=Math.floor(Math.min(y1-r1,y2-r2))-1,maxy=Math.ceil(Math.max(y1+r1,y2+r2))+1;
  const dx=x2-x1,dy=y2-y1,L2=dx*dx+dy*dy||1;for(let y=miny;y<=maxy;y++)for(let x=minx;x<=maxx;x++){const px=x+.5-x1,py=y+.5-y1;let t=(px*dx+py*dy)/L2;t=clamp(t,0,1);const cx=x1+dx*t,cy=y1+dy*t,r=r1+(r2-r1)*t;const ex=x+.5-cx,ey=y+.5-cy;if(ex*ex+ey*ey<=r*r)ms(m,x,y)}return m}
const U=(...a)=>{const m=M();for(let i=0;i<m.length;i++){for(const q of a)if(q[i]){m[i]=1;break}}return m};
const SUB=(a,b)=>{const m=M();for(let i=0;i<m.length;i++)m[i]=a[i]&&!b[i]?1:0;return m};
const AND=(a,b)=>{const m=M();for(let i=0;i<m.length;i++)m[i]=a[i]&&b[i]?1:0;return m};
const shiftM=(a,dx,dy)=>{const m=M();for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(a[y*W+x]){ms(m,x+dx,y+dy)}return m};
/* canvas final */
function Img(){this.d=new Uint32Array(W*H)}
/* pinta item: base hex ou função (x,y,sh)->hex ; sh=-2..2 ; outline hex */
function paint(img,m,base,opt){opt=opt||{};const fn=typeof base==='function'?base:null;const b0=fn?null:base;
  const sd=opt.shade===undefined?1:opt.shade; // 0 sem sombra
  const sh1=fn?null:shade(b0,-.2),sh2=fn?null:shade(b0,-.36),hi=fn?null:shade(b0,.2);
  const cs1=C(sh1||'#000000'),cs2=C(sh2||'#000000'),chi=C(hi||'#000000'),cb=C(b0||'#000000');
  if(opt.outline){const oc=C(opt.outline);for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!m[y*W+x]&&(mg(m,x-1,y)||mg(m,x+1,y)||mg(m,x,y-1)||mg(m,x,y+1)))img.d[y*W+x]=oc}}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!m[y*W+x])continue;let s=0;
    if(sd){ if(!mg(m,x+1,y+1)||!mg(m,x+1,y)||!mg(m,x,y+1))s=-1;
      if(sd>=1&&!mg(m,x+2,y+2)&&!mg(m,x+3,y+3)&&!(opt.noCore))s=Math.min(s,-1);
      if(opt.core&&!mg(m,x+4,y+3))s=-1;
      if(!mg(m,x-1,y-1)||!mg(m,x-1,y)||!mg(m,x,y-1))s=(s<0?s:1)}
    if(fn){img.d[y*W+x]=C(fn(x,y,s))}else img.d[y*W+x]=s<0?cs1:s>0?chi:cb}}
/* contorno exterior global */
function outlineAll(img,col){const c=C(col);const o=new Uint32Array(img.d);for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(img.d[y*W+x]>>>24)continue;const n=(x>0&&(img.d[y*W+x-1]>>>24))||(x<W-1&&(img.d[y*W+x+1]>>>24))||(y>0&&(img.d[(y-1)*W+x]>>>24))||(y<H-1&&(img.d[(y+1)*W+x]>>>24));if(n)o[y*W+x]=c}img.d=o}
root.AV2core={W,H,CX,GROUND,clamp,shade,mix,hex2,C,M,mg,ms,ell,rect,poly,cap,U,SUB,AND,shiftM,Img,paint,outlineAll,pack};
})(typeof window!=='undefined'?window:globalThis);

/* AV2 render: look -> Img */
(function(root){
const K=root.AV2core,{W,H,CX,GROUND,clamp,shade,mix,ell,rect,poly,cap,U,SUB,AND,shiftM,Img,paint,outlineAll,M,ms,mg}=K;
const BM={
raio:["...##","..##.",".##..","#####","..##.",".##..","##..."].map(s=>s),
estrela:["....#....","....#....","...###...","#########",".#######.","..#####..",".###.###.","##.....##"],
coracao:[".##.##.","#######","#######",".#####.","..###..","...#..."],
nota:["...####","...#..#","...#...","...#...","...#...",".###...","####..."],
skate:["#.......#","#########",".##...##.","..#...#.."],
caveira:[".#####.","#######","#.###.#","#######",".#####.","..#.#..",".#####."]};
const FONT={A:"010101111101101",B:"110101110101110",C:"011100100100011",D:"110101101101110",E:"111100110100111",F:"111100110100100",G:"011100101101011",H:"101101111101101",I:"111010010010111",J:"001001001101010",K:"101101110101101",L:"100100100100111",M:"101111111101101",N:"110101101101101",O:"010101101101010",P:"110101110100100",Q:"010101101111011",R:"110101110101101",S:"011100010001110",T:"111010010010010",U:"101101101101111",V:"101101101101010",W:"101101111111101",X:"101101010101101",Y:"101101010010010",Z:"111001010100111","0":"111101101101111","1":"010110010010111","2":"110001010100111","3":"110001010001110","4":"101101111001001","5":"111100110001110","6":"011100111101111","7":"111001010010010","8":"111101111101111","9":"111101111001110","!":"010010010000010","♥":"000"};
function bmMask(rows,x,y,sc){const m=M();sc=sc||1;rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#'){for(let a=0;a<sc;a++)for(let b=0;b<sc;b++)ms(m,x+i*sc+a,y+j*sc+b)}});return m}
function textMask(t,cx,y){const m=M();t=t.toUpperCase().slice(0,4);const w=t.length*4-1;let x=Math.round(cx-w/2);for(const ch of t){const g=FONT[ch];if(g){for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(g[j*3+i]==='1')ms(m,x+i,y+j)}x+=4}return m}
const bmW=r=>Math.max(...r.map(s=>s.length));
function printMask(kind,cx,cy,txt,sc){sc=sc||1;if(kind==='letras'){return textMask(txt||'BM',cx,Math.round(cy-2))}const r=BM[kind];if(!r)return M();return bmMask(r,Math.round(cx-bmW(r)*sc/2),Math.round(cy-r.length*sc/2),sc)}
function patFn(pat,c1,c2){if(!pat||pat==='liso')return null;
 if(pat==='listras')return (x,y)=>((y>>1)%2)?c2:c1;
 if(pat==='listrasv')return (x,y)=>((x>>1)%2)?c2:c1;
 if(pat==='xadrez')return (x,y)=>(((x>>2)+(y>>2))%2)?c2:c1;
 if(pat==='bolinhas')return (x,y)=>(((x+((y>>2)&1)*2)%5===0)&&(y%4===0))?c2:c1;
 if(pat==='degrade')return (x,y)=>mix(c1,c2,clamp((y-40)/50,0,1));
 return null}
function geom(L){const h=L.height===undefined?1:L.height;const f=L.sex!=='m';const bodyK={mag:-2,med:0,forte:3}[L.body||'med'];
 const sw=(f?15:19)+bodyK*.6, ww=(f?11:14)+bodyK*.8, hipw=(f?14:14)+bodyK*.8*.8;
 const legLen=54+h*7, torsoH=40, headRy=17, neck=4;
 const total=headRy*2+neck+torsoH+legLen; const top=GROUND-total;
 const hy=top+headRy; const shY=top+headRy*2+neck; const hipY=shY+torsoH; const legBase=hipY+legLen-5;
 return {f,sw,ww,hipw,legLen,torsoH,hy,shY,hipY,legBase,top,bodyK,h}}
function armPts(g,side,pose){const s=side==='l'?-1:1;const sx=CX+s*(g.sw-2),sy=g.shY+4;const pp=pose&&pose[side+'p'];if(pp){return {sx,sy,ex:CX+s*pp.e[0],ey:g.shY+pp.e[1],hx:CX+s*pp.h[0],hy:g.shY+pp.h[1],s}}
 const a1=((pose&&pose[side+'1'])??10)*Math.PI/180,a2=((pose&&pose[side+'2'])??6)*Math.PI/180;
 const lu=19,lf=17;const ex=sx+s*Math.sin(a1)*lu,ey=sy+Math.cos(a1)*lu;const hx=ex+s*Math.sin(a2)*lf,hy2=ey+Math.cos(a2)*lf;return {sx,sy,ex,ey,hx,hy:hy2,s}}
function render(L,pose,opt){opt=opt||{};const img=new Img();const g=geom(L);const ol=x=>shade(x,-.55);const skin=L.skin||'#e8b98f';const skinO=shade(skin,-.55);
 const {f,sw,ww,hipw,hy,shY,hipY,legBase,torsoH}=g;const bw=1+g.bodyK*.05;
 const tee=L.tee||{type:'curta',color:'#2a2a2a'},bot=L.bottom||{type:'calca',color:'#2c3e63'},sh=L.shoes||{color:'#e8e8e8'};
 const hairC=L.hairC||'#2a1a12';
 /* cabelo atrás */
 const hatOn=L.cap&&L.cap.on&&L.cap.type!=='viseira';const hairBack0=hairMasks(L,g).back;const hairBack=hatOn&&hairBack0?SUB(hairBack0,rect(0,0,W,g.hy-12)):hairBack0; if(hairBack){paint(img,hairBack,hairFn(L,hairC),{outline:shade(hairC,-.6)})}
 /* pernas */
 const rl=(g.legBase-hipY);const lw=f?5.8:6.6;const legW=lw+g.bodyK*.35;
 const legL=cap(CX-hipw/2.3,hipY,CX-hipw/2.3-.5,legBase,legW,legW-1.2),legR=cap(CX+hipw/2.3,hipY,CX+hipw/2.3+.5,legBase,legW,legW-1.2);
 const legs=U(legL,legR);
 paint(img,legs,skin,{outline:skinO});
 /* calça */
 const bt=bot.type;let botM=null;
 if(bt==='calca'||bt==='jeans'||bt==='cargo'){botM=legs}
 else if(bt==='bermuda'){botM=AND(legs,rect(0,0,W,hipY+rl*.55))}
 else if(bt==='short'){botM=AND(legs,rect(0,0,W,hipY+rl*.28))}
 else if(bt==='saia'){botM=poly([[CX-hipw-1,hipY-3],[CX+hipw+1,hipY-3],[CX+hipw+6,hipY+rl*.5],[CX-hipw-6,hipY+rl*.5]])}
 const hip=poly([[CX-hipw-1,hipY-6],[CX+hipw+1,hipY-6],[CX+hipw+1.5,hipY+7],[CX-hipw-1.5,hipY+7]]);
 if(botM){const m=bt==='saia'?botM:U(botM,hip);paint(img,m,patFn(bot.pat,bot.color,bot.color2||'#ffffff')||bot.color,{outline:ol(bot.color)});
  if(bt!=='saia'){const mid=rect(CX,hipY+5,1,rl);paint(img,AND(mid,legs),shade(bot.color,-.4),{shade:0})}
  if(bt==='jeans'){const st=rect(CX-hipw,hipY-6,hipw*2,2);paint(img,AND(st,hip),shade(bot.color,-.25),{shade:0})}}
 /* tênis */
 const sy=GROUND-7;const shoeL=U(ell(CX-hipw/2.3-3,GROUND-4.5,8.5,5),rect(CX-hipw/2.3-9,sy+1,12,3)),shoeR=U(ell(CX+hipw/2.3+3,GROUND-4.5,8.5,5),rect(CX+hipw/2.3-3,sy+1,12,3));
 const shoes=SUB(U(AND(shoeL,rect(0,sy,W,H)),AND(shoeR,rect(0,sy,W,H))),M());
 paint(img,shoes,sh.color,{outline:ol(sh.color)});
 const sole=AND(shoes,rect(0,GROUND-1,W,2));paint(img,sole,sh.sole||'#f4f4f4',{shade:0});
 /* pescoço */
 paint(img,rect(CX-4,hy+14,8,g.shY-hy-10),shade(skin,-.12),{shade:0,outline:skinO});
 /* tronco */
 const waistY=hipY-9;
 const torso=poly([[CX-sw,shY+1],[CX-sw+3,shY-1],[CX+sw-3,shY-1],[CX+sw,shY+1],[CX+ww*bw+1,waistY],[CX+hipw,hipY+3],[CX-hipw,hipY+3],[CX-ww*bw-1,waistY]]);
 const torsoRound=U(torso,ell(CX,shY+1,sw-1,4));
 /* braços */
 const A={l:armPts(g,'l',pose),r:armPts(g,'r',pose)};
 const armSeg=a=>({up:cap(a.sx,a.sy,a.ex,a.ey,5.3+g.bodyK*.3,4.7+g.bodyK*.25),fo:cap(a.ex,a.ey,a.hx,a.hy,4.5+g.bodyK*.2,3.7),hand:ell(a.hx+a.s*.3,a.hy+3.2,3.9,4.3)});
 const sgl=armSeg(A.l),sgr=armSeg(A.r);
 const arms={l:U(sgl.up,sgl.fo),r:U(sgr.up,sgr.fo)};
 /* roupa de cima */
 const tt=tee.type;const longSl=(tt==='longa'||tt==='moletom'||tt==='social');
 let upper=torsoRound;
 const lenY=tt==='cropped'?shY+torsoH*.62:(tt==='social'||tt==='moletom'?hipY+8:hipY+4);
 upper=AND(upper,rect(0,0,W,lenY));
 if(tt==='moletom')upper=U(upper,AND(poly([[CX-hipw-2,hipY-12],[CX+hipw+2,hipY-12],[CX+hipw+2,hipY+10],[CX-hipw-2,hipY+10]]),rect(0,0,W,hipY+10)));
 const neckHole=tt==='regata'?ell(CX,shY-1,7,9):ell(CX,shY-2,6,5);
 let top=upper; if(tt==='regata'){top=SUB(top,U(rect(0,0,CX-sw+5,H),rect(CX+sw-5,0,W,H)))}
 top=SUB(top,neckHole);
 const cc=tee.color,pf=patFn(tee.pat,cc,tee.color2||'#f2f2f2');
 paint(img,top,pf||cc,{outline:ol(cc)});
 if(tt==='regata'||tt==='cropped'){/* pele no peito*/}
 paint(img,AND(neckHole,rect(0,shY-4,W,8)),shade(skin,-.1),{shade:0});
 /* braços (pele) */
 const drawArm=sd=>{const a=A[sd],sg=sd==='l'?sgl:sgr;paint(img,U(arms[sd],sg.hand),skin,{outline:skinO});
  let sl=null;
  if(tt==='regata'||tt==='cropped'&&false)sl=null;
  else if(longSl){sl=U(sg.up,cap(a.ex,a.ey,a.ex+(a.hx-a.ex)*.86,a.ey+(a.hy-a.ey)*.86,4.9,4.1))}
  else if(tt==='curta'||tt==='cropped'||tt==='social'){sl=cap(a.sx,a.sy,a.sx+(a.ex-a.sx)*.55,a.sy+(a.ey-a.sy)*.55,5.9,5.6)}
  if(sl){paint(img,sl,pf||cc,{outline:ol(cc)});
   if(longSl||tt==='moletom'){const cuff=cap(a.ex+(a.hx-a.ex)*.8,a.ey+(a.hy-a.ey)*.8,a.ex+(a.hx-a.ex)*.9,a.ey+(a.hy-a.ey)*.9,4.2,4.0);paint(img,AND(cuff,sl),shade(cc,-.18),{shade:0})}}
  if(L.hold&&L.hold.type&&L.hold.type!=='none'&&sd==='r'&&!(pose&&pose.both))propDraw(img,L.hold,a,pose,skin);if(L.hold&&L.hold.type&&L.hold.type!=='none'&&pose&&pose.both&&sd==='r')pendProp=[L.hold,a];
 };
 let pendProp=null;['l','r'].forEach(sd=>{if(!(pose&&pose[sd+'f']))drawArm(sd)});
 /* estampa */
 const pr=tee.print;if(pr&&pr!=='none'&&tt!=='regata'||pr&&pr!=='none'){const pc=tee.printC||'#ffffff';const cy=shY+g.torsoH*.38;const sc=(pr==='skate'||pr==='raio'||pr==='caveira'||pr==='estrela'||pr==='coracao'||pr==='nota')&&(tee.big?2:1)||1;
  const pm=AND(printMask(pr,CX,cy,tee.text,sc),top);paint(img,pm,pc,{shade:0,outline:null})}
 neckDraw(img,L,g);
 /* cabeça */
 const headM=U(ell(CX,hy,15,17),ell(CX,hy+5,13.2,14));
 const earY=hy+3;const ears=U(ell(CX-15,earY,2.8,4),ell(CX+15,earY,2.8,4));
 paint(img,ears,shade(skin,-.05),{outline:skinO,shade:0});
 paint(img,headM,skin,{outline:skinO,core:1});
 face(img,L,g,skin);
 /* barba */
 if(L.beard&&L.beard!=='none')beard(img,L,g,hairC);
 /* cabelo frente */
 const hm=hairMasks(L,g);{let fm=hm.fringe?U(hm.front||M(),hm.fringe):hm.front;if(fm&&hatOn)fm=SUB(fm,rect(0,0,W,hy-19));if(fm)paint(img,fm,hairFn(L,hairC),{outline:shade(hairC,-.6)})}
 /* boné */
 if(L.cap&&L.cap.on)capDraw(img,L,g);
 fonesDraw(img,L,g);
 ['l','r'].forEach(sd=>{if(pose&&pose[sd+'f'])drawArm(sd)});if(pendProp)propDraw(img,pendProp[0],pendProp[1],pose,skin);
 if(!opt.noOutline)outlineAll(img,'#1a1210');
 return img}
function hairFn(L,c){const mc=L.mecha&&L.mecha.on?L.mecha.c:null;const mt=(L.mecha&&L.mecha.type)||'frente';
 return (x,y,s)=>{let b=c;if(mc){let hit=false;if(mt==='frente')hit=((x+(y>>3))%9<2);else if(mt==='pontas')hit=y>geomHairMid&&((x+y)%5<2)&&true;else hit=((x*2+y)%9<2);if(mt==='pontas'&&y<=geomHairMid)hit=false;if(hit)b=mc}
  if(s<0)return shade(b,-.25);if(s>0)return shade(b,.18);return b}}
let geomHairMid=60;
function face(img,L,g,skin){const hy=g.hy;const f=g.f;const eyeC=L.eyes||'#4a2c1a';
 const mk=(m,c,o)=>paint(img,m,c,Object.assign({shade:0},o||{}));
 /* nariz */
 mk(rect(CX-1,hy+5,2,3),shade(skin,-.22));mk(rect(CX-2,hy+8,4,1),shade(skin,-.3));
 /* olhos */
 [-1,1].forEach(s=>{const ex=CX+s*7.5,ey=hy+1;
  if(L._blink){mk(rect(ex-3,ey+1,6,1),'#1a1210')}else{mk(rect(ex-3,ey-1.5,6,5),'#ffffff');mk(rect(ex-1.5,ey-1,3,4),eyeC);mk(rect(ex-1,ey,2,2),'#140c08');mk(rect(ex-1.5+(s<0?0:1),ey-1,1,1),'#ffffff');}
  if(f){mk(rect(ex-3.5,ey-2.5,7,1),'#1a1210');mk(rect(ex+(s<0?-4:3),ey-3,1,1.5),'#1a1210')}else mk(rect(ex-3,ey-2.4,6,1),shade(skin,-.5));
  /* sobrancelha */
  const bt=L.brows||'normal';const bh=bt==='grossa'?3:bt==='fina'?1:2;const hc=L.browC||L.hairC||'#2a1a12';
  const bx=ex-3.5,by=ey-6+(bt==='fina'?1:0);mk(rect(bx,by,7,bh),shade(hc,-.1));mk(rect(bx+(s<0?0:1),by-1,5,1),shade(hc,-.1));
  if(L.scar&&((L.scar==='esq'&&s<0)||(L.scar==='dir'&&s>0)||L.scar==='ambas')){const sc=shade(skin,.3);const px=ex+(s<0?-1:1);
    mk(rect(px,by-2,1,1),sc);mk(rect(px+s*(-1)*-1,by-1,1,1),skin);mk(rect(px,by,1,1),sc);mk(rect(px-s,by+1,1,1),sc);mk(rect(px-s,by+2,1,1),sc);mk(rect(px,by,1,3),sc);mk(rect(px,by,1,bh),skin);mk(rect(px,by-2,1,6),sc)}
 });
 if(L.freckles){[-1,1].forEach(s=>{[[5,6],[8,7],[11,6],[7,9]].forEach(p=>mk(rect(CX+s*p[0],hy+p[1],1,1),shade(skin,-.22)))})}
 /* boca */
 const mY=hy+12;const lip=L.lips;
 if(lip&&lip!=='none'){mk(rect(CX-4,mY,8,3),lip);mk(rect(CX-4,mY+1,8,1),shade(lip,-.3));mk(rect(CX-3,mY,2,1),shade(lip,.25))}
 else{mk(rect(CX-3,mY+1,6,1),shade(skin,-.4));mk(rect(CX-2,mY+2,4,1),shade(skin,-.15))}
 {const pc=L.pCol||'#d9d9d9',pd=shade(pc,-.45);const t=L.pLip;
  if(t==='labret'){mk(rect(CX,mY+4,1,2),pd);mk(rect(CX,mY+4,1,1),pc)}
  else if(t==='argola'){mk(rect(CX+3,mY+2,3,3),pc);mk(rect(CX+4,mY+3,1,1),skin)}
  else if(t==='snake'){mk(rect(CX-4,mY+3,1,2),pc);mk(rect(CX+3,mY+3,1,2),pc)}
  else if(t==='medusa'){mk(rect(CX,mY-2,1,1),pc)}
  const bp=L.pBrow;if(bp){[-1,1].forEach(s=>{if(bp==='ambas'||(bp==='esq'&&s<0)||(bp==='dir'&&s>0)){const ex=CX+s*7.5,bx=s<0?ex-3:ex+2,by=hy-6;mk(rect(bx,by-1,1,1),pc);mk(rect(bx,by+1,1,1),pc);mk(rect(bx,by,1,1),pd)}})}}
 if(L.mouth==='sorriso'){mk(rect(CX-5,mY-1,1,1),shade(skin,-.35));mk(rect(CX+4,mY-1,1,1),shade(skin,-.35))}
 }
function beard(img,L,g,c){const hy=g.hy;const t=L.beard;const bc=shade(c,-.05);let m=null;
 const jaw=SUB(ell(CX,hy+6,14.2,14.5),ell(CX,hy-4,20,17));
 if(t==='sombra'){paint(img,AND(SUB(ell(CX,hy+7,14,13),ell(CX,hy+3,12,9)),rect(0,hy+6,W,40)),mix(L.skin||'#e8b98f',c,.35),{shade:0});return}
 if(t==='barba'||t==='cheia'){m=SUB(AND(U(ell(CX,hy+6,14.6,15),ell(CX,hy+19,10,5)),rect(0,hy+3,W,40)),U(ell(CX,hy+9,8,4)));m=SUB(m,rect(CX-5,hy+10,10,3))}
 if(t==='cavanhaque'){m=U(rect(CX-3,hy+14,6,5),rect(CX-6,hy+11,12,1))}
 if(t==='bigode'){m=U(rect(CX-6,hy+9,12,2),rect(CX-7,hy+10,2,3),rect(CX+5,hy+10,2,3))}
 if(m)paint(img,m,bc,{outline:null,shade:1})}
function fr(hy,y0,amp,swp){const pts=[[CX-14,hy-9],[CX+14,hy-9]];for(let i=0;i<=7;i++){pts.push([CX+14-i*4,hy+y0+((i%2)?amp:0)+(swp?Math.round(i*.35):0)])}return poly(pts)}
function hairMasks(L,g){const hy=g.hy,s=L.hair||'curto',f=g.f;const skull=ell(CX,hy-1.5,17,19);geomHairMid=hy+22;
 const crown=AND(skull,rect(0,0,W,hy+3));
 const faceCut=SUB(crown,U(ell(CX,hy+3,13.4,14.8),rect(CX-13,hy+3,26,10)));
 const sideburn=U(rect(CX-16,hy,3,12),rect(CX+13,hy,3,12));
 const sideShort=U(rect(CX-16,hy-4,3,8),rect(CX+13,hy-4,3,8));
 const R={};
 switch(s){
 case'raspado':R.front=AND(skull,rect(0,0,W,hy-8));R.front=SUB(R.front,ell(CX,hy+3,13.6,15));break;
 case'curto':R.front=U(faceCut,sideShort,rect(CX-12,hy-17,24,4));R.front=SUB(AND(R.front,rect(0,0,W,hy+6)),ell(CX,hy+6,11,9));R.front=U(R.front,poly([[CX-13,hy-9],[CX+6,hy-9],[CX+13,hy-5],[CX+13,hy-8],[CX,hy-14]]));break;
 case'topete':R.front=U(faceCut,sideShort,ell(CX+2,hy-17,13,6),poly([[CX-12,hy-10],[CX+12,hy-12],[CX+14,hy-5],[CX+3,hy-8],[CX-8,hy-6]]));R.front=SUB(R.front,ell(CX,hy+7,11,8));break;
 case'social':R.front=U(faceCut,sideShort,ell(CX,hy-15,15,6),poly([[CX-14,hy-9],[CX+14,hy-9],[CX+14,hy-5],[CX+2,hy-6],[CX-13,hy-5]]));R.front=SUB(R.front,ell(CX,hy+7,11,8));break;
 case'undercut':R.front=U(AND(faceCut,rect(0,0,W,hy-6)),ell(CX,hy-15,14,7),poly([[CX-12,hy-9],[CX+14,hy-9],[CX+15,hy-4],[CX,hy-8]]));R.front=SUB(R.front,ell(CX,hy+7,11,8));break;
 case'cacheado_curto':R.front=U(ell(CX,hy-12,19,13),ell(CX-14,hy-5,6,8),ell(CX+14,hy-5,6,8),ell(CX-9,hy-18,7,5),ell(CX+9,hy-18,7,5));R.front=SUB(R.front,ell(CX,hy+5,12.3,11.5));break;
 case'medio_solto':R.front=U(faceCut,poly([[CX-17,hy-8],[CX-17,hy+16],[CX-11,hy+18],[CX-12,hy-2]]),poly([[CX+17,hy-8],[CX+17,hy+16],[CX+11,hy+18],[CX+12,hy-2]]),poly([[CX-14,hy-8],[CX+10,hy-10],[CX+14,hy-3],[CX+7,hy-6],[CX-3,hy-4],[CX-12,hy-2]]));R.front=SUB(R.front,ell(CX,hy+6,11.5,9));break;
 case'rabo_h':R.front=U(faceCut,sideShort,poly([[CX-13,hy-9],[CX+13,hy-9],[CX+13,hy-3],[CX,hy-6],[CX-13,hy-3]]));R.front=SUB(R.front,ell(CX,hy+6,11,9));R.back=U(ell(CX+17,hy-4,4,5),poly([[CX+14,hy-3],[CX+22,hy-2],[CX+25,hy+22],[CX+19,hy+25],[CX+16,hy+5]]));break;
 case'preso_franja':R.front=U(faceCut,sideburn);R.fringe=fr(hy,-3,2,1);R.front=SUB(R.front,ell(CX,hy+7,11.8,10));
   R.back=U(ell(CX,hy-20,7,5),poly([[CX-4,hy-19],[CX+5,hy-19],[CX+9,hy+14],[CX+3,hy+28],[CX-2,hy+30],[CX-8,hy+12]]),poly([[CX-10,hy+8],[CX-17,hy+10],[CX-16,hy+23],[CX-9,hy+22]]),poly([[CX+10,hy+8],[CX+17,hy+10],[CX+16,hy+23],[CX+9,hy+22]]));break;
 case'medio_liso':R.front=U(faceCut,sideburn);R.fringe=fr(hy,-4,2,0);R.front=SUB(R.front,ell(CX,hy+7,11.8,10));
   R.back=U(poly([[CX-17,hy-4],[CX+17,hy-4],[CX+18,hy+28],[CX+15,hy+32],[CX+10,hy+26],[CX+4,hy+31],[CX-2,hy+25],[CX-8,hy+31],[CX-14,hy+26],[CX-18,hy+30]]));
   R.front=U(R.front,poly([[CX-17,hy-4],[CX-12,hy-2],[CX-12,hy+20],[CX-15,hy+26],[CX-18,hy+30]]),poly([[CX+17,hy-4],[CX+12,hy-2],[CX+12,hy+20],[CX+15,hy+26],[CX+18,hy+30]]));break;
 case'longo_liso':R.front=U(faceCut,poly([[CX-17,hy-4],[CX-11,hy-2],[CX-11,hy+30],[CX-15,hy+38],[CX-19,hy+34]]),poly([[CX+17,hy-4],[CX+11,hy-2],[CX+11,hy+30],[CX+15,hy+38],[CX+19,hy+34]]));R.fringe=fr(hy,-4,2,0);R.front=SUB(R.front,ell(CX,hy+7,11.8,10));R.back=poly([[CX-18,hy-4],[CX+18,hy-4],[CX+19,hy+36],[CX-19,hy+36]]);break;
 case'ondulado':R.front=U(faceCut,ell(CX-16,hy+12,5,17),ell(CX+16,hy+12,5,17),ell(CX-14,hy+30,5,6),ell(CX+14,hy+30,5,6));R.fringe=fr(hy,-5,2,0);R.front=SUB(R.front,ell(CX,hy+7,11.8,10));R.back=U(ell(CX,hy+12,20,26));break;
 case'chanel':R.front=U(faceCut,poly([[CX-17,hy-3],[CX-11,hy-1],[CX-11,hy+14],[CX-18,hy+16]]),poly([[CX+17,hy-3],[CX+11,hy-1],[CX+11,hy+14],[CX+18,hy+16]]));R.fringe=fr(hy,-3,0,0);R.front=SUB(R.front,ell(CX,hy+7,11.8,10));R.back=poly([[CX-18,hy-4],[CX+18,hy-4],[CX+19,hy+17],[CX-19,hy+17]]);break;
 case'coque':R.front=U(faceCut,sideburn);R.fringe=fr(hy,-5,2,0);R.front=SUB(R.front,ell(CX,hy+7,11.8,10));R.back=ell(CX,hy-22,8,7);break;
 default:R.front=faceCut}
 if(R.front&&L.cap&&L.cap.on)R.front=SUB(R.front,M());
 return R}
function line(a,b,c,d,r){return cap(a,b,c,d,r||.55,r||.55)}
function dots(img,pts,col,sz){sz=sz||1;pts.forEach(p=>paint(img,rect(Math.round(p[0]),Math.round(p[1]),sz,sz),col,{shade:0}))}
function capDraw(img,L,g){const hy=g.hy,k=L.cap,c=k.color||'#1b1b1b',c2=k.color2||'#f2f2f2',ty=k.type||'bone';const od=shade(c,-.55);const pf=patFn(k.pat,c,c2);
 let dome,front=null,extra=[];
 if(ty==='touca'){dome=AND(ell(CX,hy-3,17.6,19.5),rect(0,0,W,hy-5));const cuff=rect(CX-17.8,hy-10,35.6,6);
  paint(img,dome,pf||((x,y,s)=>{const b=((x+y)&1)?shade(c,-.08):c;return s<0?shade(b,-.25):s>0?shade(b,.15):b}),{outline:od});
  paint(img,AND(cuff,U(ell(CX,hy-3,18,20),rect(0,0,0,0))),(x,y,s)=>((x>>0)%2)?shade(c,-.22):shade(c,.05),{outline:od,shade:0});
  if(k.pom){paint(img,ell(CX,hy-24,4.5,4.5),c2,{outline:od})}
  frontY=hy-14}
 else if(ty==='gorro'){dome=AND(ell(CX,hy-1.5,16.6,17.6),rect(0,0,W,hy-6));const cuff=AND(ell(CX,hy-1.5,16.9,17.9),rect(0,hy-9,W,3));
  paint(img,dome,pf||c,{outline:od});paint(img,cuff,(x,y,s)=>(x%2)?shade(c,-.25):shade(c,.1),{shade:0});paint(img,rect(CX-1,hy-20,2,2),shade(c,-.3),{shade:0});frontY=hy-13}
 else if(ty==='bucket'){dome=AND(ell(CX,hy-4,14.5,13),rect(0,0,W,hy-5));const brim=poly([[CX-22,hy-4],[CX-14,hy-8],[CX+14,hy-8],[CX+22,hy-4],[CX+20,hy-1],[CX-20,hy-1]]);
  paint(img,dome,pf||c,{outline:od});paint(img,brim,k.visor||shade(c,-.1),{outline:od});paint(img,rect(CX-14,hy-7,28,1),shade(c,-.3),{shade:0});frontY=hy-13}
 else if(ty==='viseira'){const brimV=U(ell(CX,hy-5,16,3.6),poly([[CX-16,hy-6],[CX+16,hy-6],[CX+20,hy-1],[CX-20,hy-1]]));
  paint(img,rect(CX-16.5,hy-9,33,3),c,{outline:od});paint(img,AND(brimV,rect(0,hy-7,W,10)),k.visor||shade(c,-.1),{outline:od});frontY=hy-13}
 else if(ty==='reto'){dome=poly([[CX-16,hy-6],[CX-17,hy-14],[CX-12,hy-19],[CX+12,hy-19],[CX+17,hy-14],[CX+16,hy-6]]);
  paint(img,dome,pf||c,{outline:od});
  const vs=k.back?rect(CX-18,hy-8,36,2):poly([[CX-17,hy-6],[CX+17,hy-6],[CX+20,hy-2],[CX-20,hy-2]]);
  paint(img,vs,k.visor||shade(c,-.12),{outline:od});line(CX,hy-19,CX,hy-7,.5);paint(img,AND(line(CX,hy-19,CX,hy-7,.5),dome),shade(c,-.3),{shade:0});
  paint(img,AND(rect(CX-17,hy-8,34,1),dome),shade(c,-.3),{shade:0});frontY=hy-13}
 else{dome=AND(ell(CX,hy-3,17,17),rect(0,0,W,hy-5));
  const visor=k.back?AND(rect(CX-18,hy-8,36,2),rect(0,0,W,H)):U(ell(CX,hy-5,16,3.6),poly([[CX-16,hy-6],[CX+16,hy-6],[CX+20,hy-1],[CX-20,hy-1]]));
  paint(img,dome,pf||c,{outline:od});
  /* costuras dos gomos */
  [[0,-19,0,-6],[-7,-18,-11,-7],[7,-18,11,-7]].forEach(q=>paint(img,AND(line(CX+q[0],hy+q[1],CX+q[2],hy+q[3],.5),dome),shade(c,-.28),{shade:0}));
  paint(img,AND(rect(CX-17,hy-8,34,1),dome),shade(c,-.28),{shade:0});
  paint(img,AND(visor,rect(0,hy-7,W,10)),k.visor||shade(c,-.1),{outline:od});
  paint(img,rect(CX-1,hy-21,2,2),shade(c,-.25),{shade:0});frontY=hy-13}
 const pr=k.print;if(pr&&pr!=='none'){const base=dome||rect(CX-16,hy-9,32,3);const pm=AND(printMask(pr,CX,frontY,k.text,1),base);paint(img,pm,k.printC||'#ffffff',{shade:0})}}
var frontY;
function fonesDraw(img,L,g){const f=L.fone;if(!f||!f.type||f.type==='none')return;const hy=g.hy,c=f.color||'#f2f2f2',od=shade(c,-.55);const earY=hy+3;
 if(f.type==='grande'){const band=SUB(AND(ell(CX,hy-1,19.5,21),rect(0,0,W,hy+4)),ell(CX,hy-1,17,18.5));paint(img,band,c,{outline:od});
  [-1,1].forEach(s=>{const cx=CX+s*16.5;paint(img,ell(cx,earY,4.6,7),c,{outline:od});paint(img,ell(cx+s*.8,earY,2.8,5),shade(c,-.3),{shade:0})})}
 else{ [-1,1].forEach(s=>{const cx=CX+s*14.6;
   if(f.type==='sem_fio'){paint(img,ell(cx,earY+1,2.4,3),c,{outline:od});paint(img,rect(Math.round(cx+(s>0?.6:-1.6)),earY+3,1,5),c,{outline:od,shade:0})}
   else{paint(img,ell(cx,earY+2,2.2,2.6),c,{outline:od})}});
  if(f.type==='fio'){const wc=shade(c,-.1);[-1,1].forEach(s=>{const pts=[[14.6,earY+4],[13,hy+16],[9,g.shY+4],[7,g.shY+16],[5,g.shY+28],[4,g.shY+34]];for(let i=0;i<pts.length-1;i++)paint(img,line(CX+s*pts[i][0],pts[i][1],CX+s*pts[i+1][0],pts[i+1][1],.7),wc,{shade:0,outline:od})})}}}
const PB={coracao:[".#.#.","#####","#####",".###.","..#.."],estrela:["..#..","..#..","#####",".###.","#.#.#"].map(s=>s),lua:[".##.","#...","#...","#...",".##."],raio:["..##",".##.","####",".##.","##.."],cruz:["..#..","#####","..#..","..#..","..#.."],gota:["..#..","..#..",".###.","#####",".###."],anel:[".###.","#...#","#...#",".###."],nota:["..##","..#.","..#.",".##.","##.."],perola:[".##.","####","####",".##."],chave:["###",".#.",".#.",".##",".#."],borboleta:["#...#","##.##",".###.","##.##","#...#"]};
function neckDraw(img,L,g){const n=L.neck,p=L.pend;const shY=g.shY,sw=g.sw;let low=null;
 if(n&&n.type&&n.type!=='none'){const c=n.color||'#e8c07a',c2=n.color2||'#f2f2f2';
  const curve=(w,top,dep,N)=>{const out=[];for(let i=0;i<=N;i++){const t=i/N,x=CX+(t*2-1)*w,y=shY-top+dep*(1-Math.pow(2*t-1,2));out.push([x,y])}return out};
  const place=(pts,col,sz,alt)=>pts.forEach((q,i)=>paint(img,sz>1?ell(q[0],q[1]+.5,sz/2,sz/2):rect(Math.round(q[0]),Math.round(q[1]),1,1),alt&&i%2?alt:col,{shade:0}));
  const chain=(pts,col)=>{for(let i=0;i<pts.length-1;i++)paint(img,line(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],.6),col,{shade:0})};
  const ty=n.type;
  if(ty==='fina'){const p1=curve(6.5,3,11,10);chain(p1,c);low=[CX,shY+8]}
  else if(ty==='dupla'){chain(curve(6,3,7,8),c);chain(curve(7,3,15,10),c2);low=[CX,shY+12]}
  else if(ty==='choker'){chain(curve(6,3,3,8),c);low=[CX,shY]}
  else if(ty==='miçanga'){place(curve(6.5,3,11,12),c,2);low=[CX,shY+8]}
  else if(ty==='miçanga_color'){const cols=['#c0473f','#e8c07a','#3d7ea6','#2f6a4f','#f2f2f2'];curve(6.5,3,11,12).forEach((q,i)=>paint(img,ell(q[0],q[1]+.5,1,1),cols[i%cols.length],{shade:0}));low=[CX,shY+8]}
  else if(ty==='perola'){curve(6.5,3,11,12).forEach(q=>{paint(img,rect(Math.round(q[0]),Math.round(q[1]),2,2),'#f4efe4',{shade:0});paint(img,rect(Math.round(q[0]),Math.round(q[1]),1,1),'#ffffff',{shade:0})});low=[CX,shY+8]}
  else if(ty==='perola_longa'){curve(8,3,22,18).forEach(q=>{paint(img,rect(Math.round(q[0]),Math.round(q[1]),2,2),'#f4efe4',{shade:0});paint(img,rect(Math.round(q[0]),Math.round(q[1]),1,1),'#ffffff',{shade:0})});low=[CX,shY+19]}
  else if(ty==='fina_longa'){chain(curve(8,3,24,14),c);low=[CX,shY+21]}
  else if(ty==='cordao'){chain(curve(7,3,16,12),c);low=[CX,shY+13]}}
 if(p&&p.type&&p.type!=='none'){const bm=PB[p.type];if(bm){const pc=p.color||'#e8c07a';const lx=low?low[0]:CX,ly=low?low[1]:shY+8;const m=bmMask(bm,Math.round(lx-bmW(bm)/2),Math.round(ly+1),1);paint(img,m,p.type==='perola'?'#f4efe4':pc,{shade:0,outline:null});if(p.type==='perola')paint(img,rect(Math.round(lx-1),Math.round(ly+1),1,1),'#ffffff',{shade:0})}}}
function propDraw(img,H,a,pose,skin){const c=H.color||'#2a2a2a',c2=H.color2||'#f2f2f2';const both=pose&&pose.both;let hx=a.hx,hy=a.hy+2;if(both){hx=CX;hy=a.hy-2}
 const th=()=>paint(img,rect(Math.round(hx-3),Math.round(hy+2),3,3),skin,{shade:0});
 switch(H.type){
 case'celular':paint(img,rect(hx-2.5,hy-5,5,10),'#16161a',{outline:'#000'});paint(img,rect(hx-1.5,hy-4,3,7),(pose&&pose.fl)?'#f2f2f2':'#8ec9e8',{shade:0});th();break;
 case'kindle':paint(img,rect(hx-5,hy-7,10,13),c==='#2a2a2a'?'#2a2a2a':c,{outline:'#000'});paint(img,rect(hx-4,hy-6,8,10),'#e9e4d4',{shade:0});for(let i=0;i<4;i++)paint(img,rect(hx-3,hy-5+i*2,(pose&&pose.fl&&i===3)?3:6,1),'#6b6b6b',{shade:0});if(!both)th();break;
 case'ipad':paint(img,rect(hx-7,hy-9,14,18),c,{outline:'#000'});paint(img,rect(hx-6,hy-8,12,16),'#cfe3f0',{shade:0});paint(img,rect(hx-4,hy-6,8,3),'#c0473f',{shade:0});paint(img,rect(hx-4,hy-2,3,3),'#e8c07a',{shade:0});paint(img,rect(hx,hy-2,3,3),'#3d7ea6',{shade:0});if(!both)th();break;
 case'livro':paint(img,rect(hx-6,hy-7,12,14),c==='#2a2a2a'?'#7a1020':c,{outline:'#000'});paint(img,rect(hx-5,hy-6,10,12),'#efe6cf',{shade:0});paint(img,rect(hx,hy-6,1,12),'#b8a98a',{shade:0});for(let i=0;i<4;i++){paint(img,rect(hx-4,hy-4+i*3,3,1),'#777',{shade:0});paint(img,rect(hx+2,hy-4+i*3,3,1),'#777',{shade:0})}break;
 case'garrafa':{const ang=((pose&&pose.pa)||0)*Math.PI/180,dx=Math.sin(ang),dy=-Math.cos(ang);const b=(t,r,col,o)=>paint(img,cap(hx+dx*t,hy+dy*t,hx+dx*(t+o),hy+dy*(t+o),r,r),col,{outline:'#10202a'});
  b(-3,2.6,c==='#2a2a2a'?'#7fb7d9':c,12);paint(img,cap(hx+dx*9,hy+dy*9,hx+dx*11,hy+dy*11,1.4,1.4),'#dfeaf0',{outline:'#10202a'});paint(img,cap(hx+dx*11,hy+dy*11,hx+dx*13,hy+dy*13,1.8,1.8),c2==='#f2f2f2'?'#222':c2,{outline:'#10202a'});paint(img,cap(hx+dx*2,hy+dy*2,hx+dx*4,hy+dy*4,2.7,2.7),'#f2f2f2',{shade:0});break}
 case'batata':{[[-3,-9],[-1,-11],[1,-8],[3,-10],[0,-7]].forEach(q=>paint(img,rect(hx+q[0],hy+q[1],2,5),'#f2c14e',{outline:'#6b4a12',shade:1}));paint(img,poly([[hx-5,hy-5],[hx+5,hy-5],[hx+4,hy+5],[hx-4,hy+5]]),'#c0392b',{outline:'#4a0e0a'});paint(img,rect(hx-2,hy-2,4,3),'#f2c14e',{shade:0});break}
 case'sorvete':{paint(img,poly([[hx-3,hy-3],[hx+3,hy-3],[hx,hy+8]]),'#d9a45b',{outline:'#4a2f10'});paint(img,ell(hx,hy-5,4,3.4),c==='#2a2a2a'?'#f4e3b8':c,{outline:'#4a2f10'});paint(img,ell(hx,hy-9,3.4,3),c2==='#f2f2f2'?'#6b3b1c':c2,{outline:'#2a1708'});break}
 case'cafe':{paint(img,rect(hx-3,hy-3,7,7),c==='#2a2a2a'?'#f2f2f2':c,{outline:'#000'});paint(img,rect(hx+4,hy-1,2,4),c==='#2a2a2a'?'#f2f2f2':c,{outline:'#000'});paint(img,rect(hx-2,hy-3,5,1),'#6b3b1c',{shade:0});dots(img,[[hx-1,hy-6],[hx+1,hy-8]],'#cfcfcf');break}
 }}

root.AV2={render,geom,BM,FONT,printMask};
})(typeof window!=='undefined'?window:globalThis);


/* ======== BELE · avatar-hd: visualização em HD (96×160) do avatar atual, sem salvar nem trocar nada ========
   Carregar DEPOIS do avatar-pick.js. Só adiciona o botão "ver em HD" na aba corpo do editor. O motor acima é o AV2 do bm. */
(function(){
"use strict";
if(window.AVHD||!window.AV2) return;
const hx=h=>typeof h==='string'&&/^#[0-9a-f]{6}$/i.test(h);
const col=(L,ik,xk,list,fb)=>{ try{ return AVX.color(L,ik,xk,list); }catch(e){ return fb; } };
const HAIR={liso:'longo_liso',chanel:'chanel',cacheado:'cacheado_curto',ondulado:'ondulado',rabo:'rabo_h',coque:'coque',pixie:'curto',trancas:'longo_liso'};
const TOP={tee:'curta',banda:'curta',camisa:'social',moletom:'moletom',golaalta:'longa',regata:'regata'};
const BOT={pantalona:'calca',alfaiataria:'calca',jeans:'jeans',cargo:'cargo',plissada:'saia',mini:'saia',longa:'saia'};
const BROW={retas:'normal',arqueadas:'fina',grossas:'grossa'};
/* look do BeLe -> look do motor HD */
function toV2(L){
  const acc=L.acc||{}, accC=k=>{ try{ return AVO.cloth[(L.accC||{})[k]!=null?L.accC[k]:({bone:0,fones:4})[k]||0][1]; }catch(e){ return '#1b1b1b'; } };
  const v={ skin:col(L,'skin','skinX',AVO.skins,'#dca681'), hairC:col(L,'hairC','hairCX',AVO.hairC,'#3b2418'),
    eyes:col(L,'eyes','eyesX',AVO.eyes,'#6b4226'), lips:col(L,'lips','lipsX',AVO.lips,'#c96b78'),
    hair:HAIR[L.hair]||'medio_solto', brows:BROW[L.brows]||'normal', mouth:L.mouth==='serio'?'':L.mouth,
    freckles:!!L.freckles, sex:L.gender==='homem'?'m':'f' };
  const cm=L.height||(L.gender==='homem'?176:165); v.height=Math.max(.5,Math.min(1.8,1+(cm-165)/40));
  let bk=1; try{ bk=AVX.bodyK(L); }catch(e){} v.body=bk<.95?'mag':bk>1.08?'forte':'med';
  const hasOuter=L.outer&&L.outer!=='nada';   /* o HD ainda não tem jaqueta: usa uma manga longa na cor dela */
  v.tee={type:hasOuter?'social':(TOP[L.top]||'curta'), color:hasOuter?col(L,'outerC','outerCX',AVO.cloth,'#1d1a1f'):col(L,'topC','topCX',AVO.cloth,'#efe9df')};
  v.bottom={type:BOT[L.bottom]||'calca', color:col(L,'bottomC','bottomCX',AVO.cloth,'#1d1a1f')};
  v.shoes={color:col(L,'shoesC','shoesCX',AVO.cloth,'#efe9df')};
  if(acc.fones) v.fone={type:'grande',color:accC('fones')};
  if(acc.bone) v.cap={on:true,type:'bone',color:accC('bone')};
  else if(acc.boina) v.cap={on:true,type:'touca',color:'#1d1a1f'};
  if(acc.colar) v.neck={type:'fio',color:'#e8c07a'};
  ['scar','pBrow','pLip'].forEach(k=>{ if(L[k]) v[k]=L[k]; });
  const pc=hx(L.pColX)?L.pColX:L.pCol; if(hx(pc)) v.pCol=pc;
  return v; }
function hdCanvas(L){
  const im=AV2.render(toV2(L)); const c=document.createElement('canvas'); c.width=96; c.height=160;
  const g=c.getContext('2d'), d=g.createImageData(96,160); new Uint32Array(d.data.buffer).set(im.d); g.putImageData(d,0,0); return c; }
window.AVHD={toV2,canvas:hdCanvas};

/* botão na aba corpo (só visualização) */
const U=window.AVUI;
if(U&&U.panel){ const prev=U.panel; U.panel=function(t,L,E,orig){ const r=prev(t,L,E,orig);
  if(t==='corpo'&&L&&r!=null) return r+'<div class="avg"><div class="label">avatar em HD <span class="muted">(só pra ver, não muda o seu)</span></div><div class="avc"><button type="button" data-avhd="open">ver em HD</button></div></div>';
  return r; }; }
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-avhd]'); if(!t) return;
  const ov=document.getElementById('avhd-ov'); if(t.dataset.avhd==='close'||(ov&&e.target===ov)){ if(ov) ov.remove(); return; }
  const L=window.AVE&&AVE.AVS&&AVE.AVS.draft; if(!L) return;
  let hd,old; try{ hd=hdCanvas(L); old=avDrawChar(L); }catch(err){ console.error('avatar-hd',err); return; }
  hd.style.cssText='width:288px;height:480px;image-rendering:pixelated;background:#0000'; old.style.cssText='width:144px;height:240px;image-rendering:pixelated';
  const o=document.createElement('div'); o.id='avhd-ov'; o.setAttribute('data-avhd','x');
  o.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(20,16,20,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;overflow:auto';
  const row=document.createElement('div'); row.style.cssText='display:flex;align-items:flex-end;gap:20px;color:#efe9df;font:13px sans-serif;text-align:center';
  const a=document.createElement('div'),b=document.createElement('div'); a.append(old,document.createElement('br'),'atual 48×80'); b.append(hd,document.createElement('br'),'HD 96×160');
  row.append(a,b);
  const x=document.createElement('button'); x.type='button'; x.dataset.avhd='close'; x.textContent='fechar'; x.style.cssText='padding:8px 18px;border-radius:10px;border:0;font:14px sans-serif';
  o.append(row,x); document.body.appendChild(o); });
})();
