(function(){ if(!document.getElementById('espCv')) return;
const WINS=[];const g=document.getElementById('espCv').getContext('2d');const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
/* céu em faixas */
['#1a0f3a','#241448','#2e1a58','#3a2068','#4a2878'].forEach((c,i)=>R(0,i*22,130,22,c));
for(let i=0;i<34;i++)R((i*47)%130,(i*29)%80,1,1,i%4?'#fff6':'#ffe9a0');
/* lua */ R(104,10,10,10,'#ffe9a0');R(106,10,8,10,'#fff3c2');R(101,12,6,6,'#2e1a58');R(102,10,5,3,'#2e1a58');
/* nuvens */ R(8,30,14,3,'#5a3a8a');R(12,28,8,3,'#5a3a8a');R(70,44,16,3,'#5a3a8a');R(74,42,8,3,'#5a3a8a');
/* chão */ R(0,150,130,68,'#2a4a2c');for(let i=0;i<40;i++)R((i*31)%130,152+(i*13)%60,1,2,'#3a6a3a');
function bld(x,y,w,h,wall,dark,light,door){
  R(x,y,w,h,wall);for(let j=3;j<h;j++)for(let i=0;i<w;j++,i++){}for(let j=4;j<h;j++)for(let i=0;i<w;i++){if((i*7+j*13)%9===0)R(x+i,y+j,1,1,'#00000022');if((i+j*5)%17===0)R(x+i,y+j,1,1,'#ffffff12')}R(x,y,w,3,light);R(x,y+h-4,w,4,'#00000022');R(x-1,y-4,w+2,5,dark);R(x-1,y-4,w+2,1,light);
  for(let wx=0;wx<2;wx++)for(let wy=0;wy<2;wy++){const X=x+4+wx*(w-14),Y=y+9+wy*14;WINS.push([X,Y,1]);R(X,Y,6,8,'#12080f');R(X+1,Y+1,4,6,'#ffd96a');R(X+1,Y+1,4,1,'#fff3c2');R(X+3,Y+1,1,6,'#c89a2a');R(X-1,Y+8,8,1,light);R(X-1,Y+9,8,1,'#00000033');R(X-1,Y-1,8,1,dark)}
  const dx=x+Math.floor(w/2)-4,dy=y+h-16; R(dx-1,dy-1,10,17,dark);R(dx,dy+2,8,14,door);R(dx+1,dy,6,2,door);R(dx+3,dy+2,2,14,'#00000033');R(dx+6,dy+9,1,2,'#ffd96a');
  R(dx-2,y+h,12,2,'#00000044')}
/* ícones */
function sign(x,y){R(x,y,15,15,'#12080f');R(x+1,y+1,13,13,'#2a1230');R(x,y,15,1,'#ffd96a');R(x,y+14,15,1,'#ffd96a');R(x,y,1,15,'#ffd96a');R(x+14,y,1,15,'#ffd96a')}
function globe(x,y){const m=["...00000...",".0bbggbbb0.","0bgggbbbgb0","0bgggbbggb0","0bbgbbbgbb0","0bbbbbbbbb0","0bbbgbbbbb0","0bbgggbbbb0",".0bggbbbbb0.",".0bbbbbbb0.","...00000..."];const P={0:'#0b2a3a',b:'#3fb6e8',g:'#7bd36b'};m.forEach((r,j)=>[...r].forEach((c,i)=>{if(P[c])R(x+i,y+j,1,1,P[c])}));R(x+3,y+2,2,1,'#fff')}
function guitar(x,y){for(let i=0;i<7;i++){R(x+6+i,y+6-i,1,1,'#a56a34');R(x+6+i,y+7-i,1,1,'#7a4a24')}R(x+11,y-1,3,2,'#2a1230');
  R(x+2,y+6,5,3,'#ff7ab8');R(x+1,y+9,8,5,'#ff7ab8');R(x+2,y+14,6,1,'#ff7ab8');R(x+3,y+5,3,1,'#ff7ab8');R(x+3,y+11,3,3,'#2a1230');R(x+4,y+12,1,1,'#5a2a50');R(x+2,y+9,1,3,'#ffc0de');R(x+3,y+7,2,1,'#ffc0de');R(x+4,y+14,4,1,'#c2307a');R(x+6,y+8,3,1,'#2a1230')}
function books(x,y){R(x+1,y+10,12,4,'#6a45d8');R(x+1,y+10,12,1,'#9a85ff');R(x+11,y+10,1,4,'#3a2590');R(x+2,y+6,10,4,'#ff7ab8');R(x+2,y+6,10,1,'#ffc0de');R(x+4,y+2,9,4,'#3fb6e8');R(x+4,y+2,9,1,'#a0e0ff');R(x+11,y+2,1,4,'#1f6f9a');R(x+3,y+11,2,2,'#ffd96a');R(x+5,y+7,2,2,'#ffd96a')}

function frame(x,y,w,h,col){R(x,y,w,h,'#12080f');R(x+1,y+1,w-2,h-2,'#2a1230');R(x,y,w,1,col);R(x,y+h-1,w,1,col);R(x,y,1,h,col);R(x+w-1,y,1,h,col)}
function flagPR(x,y){for(let j=0;j<10;j++)R(x,y+j,12,1,Math.floor(j/2)%2?'#fff':'#e0303a');for(let j=0;j<10;j++){const w=Math.min(j,9-j)+1;R(x,y+j,Math.min(6,w+1),1,'#2a4fb0')}R(x+1,y+4,1,2,'#fff')}
function flagParis(x,y){R(x,y,6,10,'#2a4fb0');R(x+6,y,6,10,'#e0303a');R(x+4,y+3,4,4,'#ffd96a');R(x+5,y+4,2,2,'#fff6c0');R(x+4,y+7,4,1,'#b8902a')}
function flagsSign(x,y){frame(x,y,31,16,'#ffd96a');flagPR(x+3,y+3);flagParis(x+16,y+3)}
function logoSign(x,y){frame(x,y,21,21,'#d9b87a');const cx=x+10,cy=y+10,G='#d9b87a',K='#1f2024';
  for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){const d=Math.hypot(i,j);if(d>9.3) continue;let c;
    if(d>8.3) c=G; else if(d>7.3) c=K; else if(j<-3) c=G; else if(j<=2) c=K; else c=G;
    if(d<=7.3){ if(j===-6&&Math.abs(i)<=4) c=K; if(j===-5&&Math.abs(i)<=5) c=K; if(j===-1&&Math.abs(i)<=5) c=G; if(j===0&&Math.abs(i)<=2) c=G; if(j===1&&Math.abs(i)<=4&&i%2) c=G; if(j===5||j===7) c=K }
    R(cx+i,cy+j,1,1,c)}
  R(cx-1,cy+3,3,3,K);R(cx-2,cy+4,5,1,K)}
function shelfSign(x,y){frame(x,y,26,22,'#ff9ecb');
  R(x+2,y+2,22,18,'#3a2590');
  const rows=[[y+3,['#ff7ab8','#3fb6e8','#ffd96a','#ff7ab8','#7bd36b','#3fb6e8']],[y+9,['#6a45d8','#9a85ff','#6a45d8','#b8a8ff','#6a45d8','#9a85ff']],[y+15,['#3fb6e8','#ff7ab8','#ffd96a','#3fb6e8','#ff7ab8','#7bd36b']]];
  rows.forEach(([ry,cols],r)=>{cols.forEach((c,i)=>{const h=4+((i*5+r*3)%3);R(x+3+i*3,ry+5-h,3,h,c);R(x+3+i*3,ry+5-h,1,h,'#ffffff44')});R(x+2,ry+5,22,1,'#c2307a')})}

function eiffel(cx,base){const top=base-46,L='#f0c878',M='#c9a05a',D='#8a6a3a';
  const W=r=>r<=3?0:r<=14?1+Math.floor((r-4)*.3):r<=27?4+Math.floor((r-15)*.2):6+Math.floor((r-28)*.27);
  for(let r=0;r<46;r++){const w=W(r),y=top+r;
    if(r<4){R(cx,y,1,1,L);if(r===0) R(cx,y-2,1,2,M)} else {
      R(cx-w,y,2,1,L);R(cx+w-1,y,2,1,M);R(cx-w+2,y,1,1,D);R(cx+w-2,y,1,1,D);
      if(r>=30){R(cx-w,y,3,1,L);R(cx+w-2,y,3,1,M);R(cx-w+3,y,1,1,D);R(cx+w-3,y,1,1,D)}
      if(r<34){ if(r%3===0&&w>1) for(let i=-w+3;i<=w-3;i+=2) R(cx+i,y,1,1,M); if(w>2){const k=(r*2)%(2*w-3);R(cx-w+2+k,y,1,1,D)} }}
    if(r===15||r===28){R(cx-W(r)-1,y,2*W(r)+3,2,L);R(cx-W(r)-1,y+2,2*W(r)+3,1,D);R(cx-W(r)+1,y-1,2*W(r)-1,1,M)}
    if(r===9||r===22) R(cx-w,y,2*w+1,1,M)}
  /* arco */ const aw=W(34);R(cx-aw+3,top+34,2*aw-5,2,L);R(cx-aw+3,top+36,1,1,L);R(cx+aw-4,top+36,1,1,L);R(cx-aw+4,top+35,2*aw-7,1,M)}

function drums(cx,base){const R1='#e0303a',Rl='#ff7070',Rd='#8a1a22',K='#1f2024',W='#f4ecd8',S='#9a9aa6',Gl='#f4dca0',G='#d9b87a',Gd='#8a6a3a';
  R(cx-13,base-14,1,14,S);R(cx-16,base-15,6,1,Gl);R(cx-15,base-14,4,1,Gd);R(cx-15,base-17,4,1,G);
  R(cx+12,base-19,1,19,S);R(cx+9,base-20,7,1,Gl);R(cx+10,base-19,5,1,G);R(cx+11,base-21,3,1,Gl);
  /* caixa */ R(cx-11,base-7,6,4,R1);R(cx-11,base-8,6,2,W);R(cx-11,base-4,6,1,Rd);R(cx-6,base-7,1,3,Rd);R(cx-10,base-3,1,3,S);R(cx-6,base-3,1,3,S);
  /* surdo de chão */ R(cx+6,base-9,6,6,R1);R(cx+6,base-10,6,2,W);R(cx+6,base-4,6,1,Rd);R(cx+11,base-9,1,5,Rd);R(cx+7,base-3,1,3,S);R(cx+10,base-3,1,3,S);
  /* toms */ [-6,1].forEach(o=>{R(cx+o,base-17,6,4,R1);R(cx+o,base-18,6,2,W);R(cx+o,base-14,6,1,Rd);R(cx+o+5,base-17,1,3,Rd)});R(cx-1,base-13,2,3,S);
  /* bumbo */ for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){const d=Math.hypot(i,j);if(d>7.2) continue;let c;
    if(d>6) c=Rd; else if(d>4.6) c=(i<0&&j<0)?Rl:R1; else {c=K; if(i<-1&&j<-1) c='#3a3d46'} R(cx+i,base-7+j,1,1,c)}
  R(cx-1,base-8,3,3,R1);R(cx,base-7,1,1,Rl);R(cx-6,base,13,1,'#00000044')}
/* prédios */
eiffel(27,96);bld(4,96,36,54,'#1f6f8a','#154a60','#3aa0c0','#0f3a4a');R(3,79,1,17,'#ddd');flagPR(4,79);R(3,78,2,1,'#ffd96a');
bld(47,80,36,70,'#2a2c32','#16171b','#d9b87a','#0b0b0d');drums(65,77);
bld(90,106,36,44,'#d85098','#8a1f55','#ff9ecb','#4a1030');shelfSign(95,80);
/* postes */ [43,86].forEach(x=>{R(x,126,1,24,'#333');R(x-2,124,5,3,'#ffd96a');R(x-3,123,7,1,'#ffd96a55')});
/* rua */ R(0,166,130,22,'#2a2a38');R(0,166,130,1,'#4a4a60');for(let i=0;i<9;i++)R(i*15+3,177,8,2,'#ffd96a');R(0,188,130,2,'#4a4a60');
/* cinema */ (function(){const X=26,Y=182;
R(X,Y+8,78,26,'#3a1840');R(X,Y+8,78,1,'#5a2860');R(X+2,Y+10,74,22,'#4a2050');
R(X+4,Y,70,9,'#c2307a');R(X+4,Y,70,1,'#ff8fc0');R(X+4,Y+8,70,1,'#7a1a4a');
R(X+8,Y+2,62,5,'#2a0a2a');for(let i=0;i<16;i++){R(X+9+i*4,Y+3,2,2,'#ffd96a');}
R(X+22,Y-5,34,6,'#2a0a2a');R(X+22,Y-5,34,1,'#ff5fa2');R(X+24,Y-3,30,2,'#ffd96a');
R(X+10,Y+13,10,14,'#ffe9a0');R(X+12,Y+15,6,10,'#c2307a');R(X+13,Y+17,4,2,'#fff');
R(X+34,Y+14,10,16,'#1a0a1c');R(X+35,Y+15,8,14,'#6a2a5a');R(X+38,Y+15,2,14,'#1a0a1c');
R(X+58,Y+13,10,14,'#ffe9a0');R(X+60,Y+15,6,10,'#4aa0c0');R(X+61,Y+17,4,2,'#fff');
R(X+6,Y+31,66,3,'#a8527a');
for(let i=0;i<4;i++)R(X+20+i*10,Y+27,2,2,'#ffd96a');
R(X+30,Y+10,18,3,'#1f6f8a');})();
/* árvores */ if(0) [[10,138],[122,140]].forEach(([x,y])=>{R(x,y+8,3,12,'#5a3a22');R(x-5,y,13,10,'#2f7a3a');R(x-3,y-4,9,6,'#3a9a48');R(x-1,y+1,3,2,'#6adb74')});

/* estrelas que piscam */
const SKY=['#1a0f3a','#241448','#2e1a58','#3a2068','#4a2878'];
const STARS=[[6,8,1],[24,16,0],[40,10,1],[56,22,0],[70,8,1],[88,24,0],[96,42,1],[121,30,0],[120,52,1],[9,44,0],[46,40,1],[78,36,0],[34,34,1],[110,66,0],[18,64,1]];
function drawStar(x,y,big,ph){for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const yy=y+j;if(yy<0||yy>=150) continue;R(x+i,yy,1,1,SKY[Math.min(4,Math.floor(yy/22))])}
  const on=ph%3; const c=on===0?'#fffbe0':on===1?'#ffe9a0':'#c8b878';
  R(x,y,1,1,c);if(on<2){R(x-1,y,1,1,'#ffe9a0cc');R(x+1,y,1,1,'#ffe9a0cc');R(x,y-1,1,1,'#ffe9a0cc');R(x,y+1,1,1,'#ffe9a0cc')}
  if(big&&on===0){R(x-2,y,1,1,'#ffe9a088');R(x+2,y,1,1,'#ffe9a088');R(x,y-2,1,1,'#ffe9a088');R(x,y+2,1,1,'#ffe9a088')}}
let tk=0;function twinkle(){if(!document.getElementById('espCv')) return;STARS.forEach(([x,y,b],i)=>drawStar(x,y,b,tk+i*2));tk++}
twinkle();setInterval(()=>{ if(document.getElementById('v-espacos')&&document.getElementById('v-espacos').classList.contains('on')) twinkle() },700);

/* janelas que acendem e apagam + estrela cadente */
function drawWin(w){const [X,Y,on]=w;if(on){R(X+1,Y+1,4,6,'#ffd96a');R(X+1,Y+1,4,1,'#fff3c2');R(X+3,Y+1,1,6,'#c89a2a')}else{R(X+1,Y+1,4,6,'#1b2a3c');R(X+1,Y+1,4,1,'#2a3d52');R(X+3,Y+1,1,6,'#0e1a26')}}
setInterval(()=>{ const v=document.getElementById('v-espacos'); if(!v||!v.classList.contains('on')) return;
  const w=WINS[Math.floor(Math.random()*WINS.length)]; w[2]=(w[2]&&Math.random()<.45)?0:1; drawWin(w); },1100);
const cv=document.getElementById('espCv'),ov=document.createElement('canvas');ov.width=130;ov.height=218;ov.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated';cv.after(ov);
const og=ov.getContext('2d');let shoot=null;
function frameShoot(){og.clearRect(0,0,130,218);if(!shoot) return;const s=shoot;s.t++;
  for(let k=0;k<9;k++){const t=s.t-k;if(t<0) continue;const x=Math.round(s.x0-t*2.4),y=Math.round(s.y0+t*1.2);if(y>66||x<0) continue;og.fillStyle=k===0?'#ffffff':'rgba(255,240,180,'+(0.8-k*.09)+')';og.fillRect(x,y,k<2?2:1,1)}
  if(s.t>38) shoot=null}
setInterval(frameShoot,45);
function launch(){const v=document.getElementById('v-espacos');if(v&&v.classList.contains('on')&&!shoot){shoot={x0:128+Math.random()*10,y0:2+Math.random()*14,t:0}}setTimeout(launch,5000+Math.random()*6000)}
setTimeout(launch,2500);
})();
