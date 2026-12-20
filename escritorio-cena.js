/* ======== BELE · escritório: "modo cena" do timer — cenários pixel/HD, relógio em vários modelos, música do YouTube e sons de fundo ========= */
(function(){
"use strict";
const B=window.B; if(!B) return; const {S,$,el,toast}=B;
const W=256,H=144,SX=156,DESK=101;
let ov=null,raf=0,last=0,hideT=0,wl=null,clock=0; const BG={};
const rnd=(()=>{ let s=7; return ()=>{ s=(s*16807)%2147483647; return s/2147483647; }; })();

function mk(){ const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); g.imageSmoothingEnabled=false; return [c,g]; }
const R=(g,x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(x|0,y|0,w|0,h|0); };
function grad(g,y0,y1,a,b){ const gr=g.createLinearGradient(0,y0,0,y1); gr.addColorStop(0,a); gr.addColorStop(1,b); g.fillStyle=gr; g.fillRect(0,y0,W,y1-y0); }
function desk(){}
function bricks(g,x,y,w,h,base,line,hi){ R(g,x,y,w,h,base); for(let j=0;j<h;j+=8){ R(g,x,y+j,w,1,line); const off=(j/8)%2?8:0; for(let i=-off;i<w;i+=16) if(x+i>=x) R(g,x+i,y+j,1,8,line); }
  for(let k=0;k<(w*h)/90;k++){ const bx=x+((rnd()*w)|0), by=y+((rnd()*h)|0); R(g,bx,by,3,1,hi); } }

/* ---------- cenários estáticos ---------- */
const ARCH=[[34,12],[96,12],[158,12]];
function archPath(g){ g.beginPath(); ARCH.forEach(([x,y])=>{ g.moveTo(x,y+80); g.lineTo(x,y+22); g.arc(x+24,y+22,24,Math.PI,0); g.lineTo(x+48,y+80); g.closePath(); }); }
function bgMedieval(){ const [c,g]=mk(); bricks(g,0,0,W,DESK+8,'#3c3a40','#201e24','#4c4a52');
  R(g,0,DESK+8,W,H,'#2e2420'); for(let x=0;x<W;x+=24) R(g,x,DESK+8,1,H,'#201814');
  /* paisagem nas janelas góticas */ g.save(); archPath(g); g.clip();
  grad(g,0,95,'#a9b6b2','#7c8d88');
  g.fillStyle='#8a9c96'; g.beginPath(); g.moveTo(20,92); g.lineTo(60,44); g.lineTo(98,70); g.lineTo(140,36); g.lineTo(190,66); g.lineTo(220,50); g.lineTo(230,92); g.fill();
  g.fillStyle='#5a7466'; g.beginPath(); g.moveTo(20,92); g.lineTo(54,62); g.lineTo(90,80); g.lineTo(130,56); g.lineTo(176,78); g.lineTo(230,60); g.lineTo(230,92); g.fill();
  /* castelo no pico */ R(g,128,40,22,22,'#4e5458'); R(g,126,36,5,8,'#4e5458'); R(g,147,34,5,10,'#4e5458'); R(g,136,30,8,12,'#565c60'); R(g,137,26,6,4,'#6a3030'); for(let i=0;i<4;i++) R(g,127+i*7,38,3,2,'#3e4448'); R(g,138,48,3,5,'#2a2e32');
  R(g,0,60,W,40,'#a9b6b244'); g.fillStyle='#233f31'; g.fillRect(20,76,210,20);
  for(let i=0;i<30;i++){ const tx=22+i*7+((rnd()*4)|0), ty=60+((rnd()*18)|0), hh=12+((rnd()*10)|0); for(let j=0;j<4;j++) R(g,tx-1-j,ty+j*(hh/4),3+j*2,hh/4+1,i%3?'#1f3a2c':'#2a4c38'); R(g,tx,ty+hh,1,3,'#1a2a20'); }
  R(g,0,0,W,95,'#b8c4c022'); g.restore();
  /* pedra: pilares e arcos */ for(const [x,y] of ARCH){ g.strokeStyle='#15131a'; g.lineWidth=3; g.beginPath(); g.moveTo(x,y+80); g.lineTo(x,y+22); g.arc(x+24,y+22,24,Math.PI,0); g.lineTo(x+48,y+80); g.stroke(); R(g,x+23,y-3,2,6,'#15131a'); }
  R(g,24,92,196,6,'#4a484e'); R(g,24,92,196,1,'#6a6870'); R(g,24,98,196,2,'#15131a');
  /* tochas */ [[14],[238]].forEach(([x])=>{ R(g,x,64,3,26,'#3a2a1a'); R(g,x-3,60,9,5,'#5a4a3a'); });
  /* tapete */ R(g,14,DESK+22,120,14,'#6a1c28'); R(g,14,DESK+22,120,2,'#8a2a3c'); R(g,18,DESK+27,112,2,'#c8a048');
  desk(g,'#4e3220','#6e4a2c','#33200f'); return c; }
function bgOutono(){ const [c,g]=mk(); R(g,0,0,W,H,'#2e1c12'); for(let y=0;y<DESK+8;y+=7){ R(g,0,y,W,1,'#241408'); } for(let k=0;k<200;k++) R(g,(rnd()*W)|0,(rnd()*(DESK+8))|0,4,1,'#3a2416');
  R(g,0,DESK+8,W,H,'#241810'); for(let x=0;x<W;x+=26) R(g,x,DESK+8,1,H,'#180e08');
  const wx=72,wy=10,ww=176,wh=84; R(g,wx-5,wy-5,ww+10,wh+10,'#160c06'); grad(g,wy,wy+wh,'#8a8478','#5a5a50');
  /* montanhas/lago/vila */ g.fillStyle='#6a6458'; g.beginPath(); g.moveTo(wx,wy+50); g.lineTo(wx+40,wy+30); g.lineTo(wx+90,wy+48); g.lineTo(wx+140,wy+28); g.lineTo(wx+ww,wy+46); g.lineTo(wx+ww,wy+60); g.lineTo(wx,wy+60); g.fill();
  R(g,wx,wy+58,ww,26,'#4a5a58'); for(let i=0;i<8;i++) R(g,wx+8+i*22,wy+66+(i%3)*4,12,1,'#7a8a86');
  for(let i=0;i<5;i++){ const hx=wx+96+i*15, hy=wy+44+(i%2)*3; R(g,hx,hy+5,12,9,'#5a3a2a'); g.fillStyle='#3a2a22'; g.beginPath(); g.moveTo(hx-2,hy+5); g.lineTo(hx+6,hy-2); g.lineTo(hx+14,hy+5); g.fill(); R(g,hx+4,hy+8,2,3,'#ffcf7a'); R(g,hx+8,hy+8,2,3,'#ffcf7a'); }
  /* árvores de outono */ [[wx+10,wy+30,22],[wx+42,wy+36,20],[wx+72,wy+30,18],[wx+150,wy+36,22],[wx+ww-14,wy+24,20],[wx+24,wy+10,26],[wx+120,wy+6,24]].forEach(([x,y,r])=>{ R(g,x-2,y+r*0.5,4,r,'#3a2418'); for(let k=0;k<r*6;k++){ const a=rnd()*6.28,d=Math.sqrt(rnd())*r; R(g,x+Math.cos(a)*d,y+Math.sin(a)*d*.8,3,2,['#d8741c','#e8962a','#b8481c','#c8602a','#f0b040'][(rnd()*5)|0]); } });
  R(g,wx+ww/2,wy,2,wh,'#160c06'); R(g,wx,wy+wh-2,ww,2,'#160c06'); R(g,wx-8,wy+wh+5,ww+16,5,'#3a2616');
  /* luzes pendentes */ for(let x=0;x<W;x+=10){ const y=4+Math.round(Math.sin(x/12)*3); R(g,x,y,10,1,'#3a2a1a'); R(g,x+4,y+1,2,2,'#ffd27a'); }
  /* lareira */ R(g,6,58,52,52,'#4a3a34'); for(let y=58;y<110;y+=8) R(g,6,y,52,1,'#2e221e'); R(g,16,72,32,38,'#120a08'); R(g,2,54,60,6,'#2e221e'); R(g,2,54,60,1,'#6a564c'); R(g,14,44,10,10,'#8a3a2a'); R(g,34,40,8,14,'#3a5a6a');
  /* poltrona + manta */ R(g,36,86,40,24,'#7a2a1c'); R(g,32,80,12,30,'#8a3422'); R(g,70,80,10,30,'#8a3422'); R(g,40,92,30,8,'#c8801c'); for(let x=40;x<70;x+=6) R(g,x,92,3,8,'#e8a030');
  desk(g,'#4a2e1a','#6a4426','#2e1a0c'); return c; }
function bgNeve(){ const [c,g]=mk(); R(g,0,0,W,H,'#6a4426'); for(let y=0;y<DESK+8;y+=10){ R(g,0,y,W,1,'#4a2e18'); for(let x=((y/10)%2)*20;x<W;x+=40) R(g,x,y,1,10,'#4a2e18'); }
  for(let k=0;k<160;k++) R(g,(rnd()*W)|0,(rnd()*(DESK+8))|0,4,1,'#7a5430');
  R(g,0,DESK+8,W,H,'#3e2816'); for(let x=0;x<W;x+=32) R(g,x,DESK+8,1,H,'#2a1a0e');
  /* janela grande */ const wx=70,wy=12,ww=116,wh=70; R(g,wx-5,wy-5,ww+10,wh+10,'#2e1c0e'); grad(g,wy,wy+wh,'#0e1a3c','#34507c');
  for(let i=0;i<22;i++) R(g,wx+((rnd()*ww)|0),wy+((rnd()*30)|0),1,1,'#ffffff');
  R(g,wx+ww-26,wy+8,9,9,'#fff8dc'); R(g,wx+ww-23,wy+8,6,9,'#16244c'); R(g,wx+ww-25,wy+9,6,7,'#fff8dc');
  /* montanhas e pinheiros */ g.fillStyle='#3a5a8a'; g.beginPath(); g.moveTo(wx,wy+50); g.lineTo(wx+30,wy+28); g.lineTo(wx+54,wy+46); g.lineTo(wx+80,wy+24); g.lineTo(wx+ww,wy+48); g.lineTo(wx+ww,wy+wh); g.lineTo(wx,wy+wh); g.fill();
  g.fillStyle='#eaf4ff'; g.beginPath(); g.moveTo(wx+22,wy+34); g.lineTo(wx+30,wy+28); g.lineTo(wx+38,wy+36); g.lineTo(wx+30,wy+34); g.fill(); g.beginPath(); g.moveTo(wx+72,wy+30); g.lineTo(wx+80,wy+24); g.lineTo(wx+90,wy+34); g.lineTo(wx+80,wy+31); g.fill();
  R(g,wx,wy+58,ww,wh-58,'#dfeaf8'); for(let i=0;i<7;i++){ const tx=wx+8+i*17+(i%2)*4,ty=wy+34+(i%3)*4; for(let j=0;j<4;j++){ R(g,tx-3-j*2,ty+j*5,7+j*4,5,'#1c4a3a'); R(g,tx-3-j*2,ty+j*5,7+j*4,1,'#eaf4ff'); } R(g,tx-1,ty+20,3,5,'#4a2e18'); }
  R(g,wx+ww/2-1,wy,2,wh,'#2e1c0e'); R(g,wx,wy+34,ww,2,'#2e1c0e'); R(g,wx-8,wy+wh+5,ww+16,4,'#7a5430'); R(g,wx-8,wy+wh+9,ww+16,1,'#2e1c0e');
  /* lareira */ R(g,8,50,46,58,'#5a5058'); for(let y=50;y<108;y+=8) R(g,8,y,46,1,'#3a3238'); R(g,16,66,30,42,'#16100e'); R(g,4,46,54,6,'#3a3238'); R(g,4,46,54,1,'#7a6e76');
  /* cachecol na parede */ R(g,60,30,3,14,'#c0392b'); R(g,60,30,9,3,'#c0392b');
  desk(g,'#6a4426','#8a5c34','#3a2412'); return c; }
function bgBib(){ const [c,g]=mk(); R(g,0,0,W,H,'#2e1c12'); const cols=['#8a2a30','#2a4f7a','#2f6a48','#c08a2a','#6a3a7a','#b0502a','#3a6a78','#7a2a50','#d8c8a0'];
  for(let sx=0;sx<W;sx+=64){ R(g,sx,0,64,DESK+8,'#4a2c18'); R(g,sx,0,3,DESK+8,'#2a1a0c'); for(let sy=4;sy<DESK;sy+=24){ R(g,sx+3,sy+20,61,3,'#6a4020'); let x=sx+4; while(x<sx+62){ const w=3+((rnd()*4)|0), h=12+((rnd()*8)|0); const cc=cols[(rnd()*cols.length)|0]; R(g,x,sy+20-h,w,h,cc); R(g,x,sy+20-h,w,1,'#ffffff22'); R(g,x+1,sy+20-h+3,w-2,1,'#e8d890'); x+=w+((rnd()*2)|0); if(rnd()<.08) x+=4; } } }
  R(g,0,DESK+8,W,H,'#3a2214'); for(let x=0;x<W;x+=28) R(g,x,DESK+8,1,H,'#25150a');
  /* escada */ R(g,18,30,3,90,'#8a5a30'); R(g,40,30,3,90,'#8a5a30'); for(let y=44;y<110;y+=14) R(g,18,y,25,3,'#a87440');
  /* globo */ R(g,100,DESK-14,14,14,'#2a6a9a'); R(g,100,DESK-14,5,14,'#3a8a58'); R(g,106,DESK,2,6,'#c08a2a'); R(g,102,DESK+5,10,2,'#c08a2a');
  desk(g,'#5a3418','#80502a','#33200e'); /* abajur */ R(g,SX+96,DESK-26,12,8,'#e8c050'); R(g,SX+101,DESK-18,2,18,'#3a2a1a'); R(g,SX+97,DESK-1,10,2,'#3a2a1a'); return c; }
function bgChuva(){ const [c,g]=mk(); R(g,0,0,W,H,'#1e3038'); for(let k=0;k<260;k++) R(g,(rnd()*W)|0,(rnd()*(DESK+8))|0,((rnd()*6)|0)+2,1,'#26404a');
  R(g,0,DESK+8,W,H,'#2a2420'); for(let x=0;x<W;x+=26) R(g,x,DESK+8,1,H,'#1c1814');
  const wx=50,wy=10,ww=150,wh=82; R(g,wx-5,wy-5,ww+10,wh+10,'#12181c'); grad(g,wy,wy+wh,'#16223a','#2a3a5a');
  /* prédios e luzes (bokeh) */ for(let i=0;i<9;i++){ const bw=12+((rnd()*10)|0), bh=24+((rnd()*40)|0), bx=wx+i*17-2; R(g,Math.max(wx,bx),wy+wh-bh,Math.min(bw,wx+ww-Math.max(wx,bx)),bh,'#0e1626'); for(let k=0;k<6;k++) if(rnd()<.6) R(g,bx+2+((rnd()*(bw-4))|0),wy+wh-bh+3+((rnd()*(bh-6))|0),2,2,['#ffd27a','#ff9a5a','#fff0b0'][(rnd()*3)|0]); }
  for(let i=0;i<14;i++){ const bx=wx+4+((rnd()*(ww-8))|0), by=wy+30+((rnd()*(wh-34))|0), cc=['#ff8a5a66','#ffd27a66','#8ad0ff55','#ff6aa055'][(rnd()*4)|0]; R(g,bx-2,by-2,5,5,cc); R(g,bx-1,by-1,3,3,cc); }
  R(g,wx+ww/2-1,wy,2,wh,'#12181c'); R(g,wx-8,wy+wh+5,ww+16,4,'#4a4440'); R(g,wx-8,wy+wh+9,ww+16,1,'#12181c');
  /* planta */ R(g,18,DESK-12,16,14,'#7a4a30'); for(let i=0;i<6;i++){ R(g,20+i*2,DESK-34+Math.abs(i-3)*3,3,24-Math.abs(i-3)*3,'#2f7a4a'); R(g,20+i*2,DESK-34+Math.abs(i-3)*3,3,2,'#4aa062'); }
  /* luminária de parede */ R(g,214,40,16,8,'#e8b45a'); R(g,220,48,4,10,'#2a2018'); R(g,206,38,32,24,'#ffcf7a22');
  desk(g,'#3e3228','#5a4636','#241a12'); return c; }
function bgSakura(){ const [c,g]=mk(); grad(g,0,DESK+8,'#ffc2da','#ffe8d8');
  /* sol */ R(g,176,18,26,26,'#ffb09a'); R(g,178,16,22,2,'#ffb09a'); R(g,178,44,22,2,'#ffb09a');
  /* fuji */ g.fillStyle='#8a7aa8'; g.beginPath(); g.moveTo(10,DESK+8); g.lineTo(100,38); g.lineTo(190,DESK+8); g.fill(); g.fillStyle='#f4eefc'; g.beginPath(); g.moveTo(80,52); g.lineTo(100,38); g.lineTo(120,52); g.lineTo(111,49); g.lineTo(100,56); g.lineTo(90,49); g.fill();
  g.fillStyle='#a090bc'; g.beginPath(); g.moveTo(150,DESK+8); g.lineTo(200,70); g.lineTo(256,DESK+8); g.fill();
  R(g,0,DESK+8,W,H,'#6a8a5a'); R(g,0,DESK+8,W,2,'#88aa70'); for(let k=0;k<120;k++) R(g,(rnd()*W)|0,DESK+10+((rnd()*40)|0),2,1,'#587a4a');
  /* torii */ R(g,24,60,5,60,'#c0302c'); R(g,60,60,5,60,'#c0302c'); R(g,16,54,58,6,'#d03a34'); R(g,20,64,50,3,'#c0302c'); R(g,12,52,66,2,'#1c1c24');
  /* árvore cerejeira */ R(g,214,60,9,60,'#5a3a2a'); R(g,206,86,20,5,'#5a3a2a'); R(g,198,50,6,50,'#5a3a2a'); R(g,203,66,14,4,'#5a3a2a');
  [[216,52,34],[196,46,24],[236,64,20],[200,72,20],[226,40,22],[246,50,14]].forEach(([x,y,r])=>{ for(let k=0;k<r*5;k++){ const a=rnd()*6.28,d=Math.sqrt(rnd())*r; R(g,x+Math.cos(a)*d,y+Math.sin(a)*d*0.8,3,2,['#ffb8d0','#ff9ec0','#ffd0e0','#f08ab0'][(rnd()*4)|0]); } });
  desk(g,'#8a5c3a','#b07c50','#5a3a22'); return c; }
const MK={outono:bgOutono,medieval:bgMedieval,neve:bgNeve,biblioteca:bgBib,chuva:bgChuva,sakura:bgSakura};
/* ================= cenários HD (desenhados por código) + natal pixel ================= */
const HW=1280,HH=720,DY=504;
function hdc(){ const c=document.createElement('canvas'); c.width=HW; c.height=HH; return [c,c.getContext('2d')]; }
function glow(g,x,y,r,c0,c1){ const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,c0); gr.addColorStop(1,c1||'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2); }
function vgr(g,x,y,w,h,stops){ const gr=g.createLinearGradient(0,y,0,y+h); stops.forEach(([o,c])=>gr.addColorStop(o,c)); g.fillStyle=gr; g.fillRect(x,y,w,h); }
function vign(g,a){ const gr=g.createRadialGradient(HW/2,HH*.46,HH*.28,HW/2,HH*.5,HW*.72); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,'+a+')'); g.fillStyle=gr; g.fillRect(0,0,HW,HH); }
function grain(g,a){ const n=document.createElement('canvas'); n.width=n.height=128; const x=n.getContext('2d'),id=x.createImageData(128,128); for(let i=0;i<id.data.length;i+=4){ const v=(rnd()*255)|0; id.data[i]=id.data[i+1]=id.data[i+2]=v; id.data[i+3]=a; } x.putImageData(id,0,0); g.globalCompositeOperation='overlay'; g.fillStyle=g.createPattern(n,'repeat'); g.fillRect(0,0,HW,HH); g.globalCompositeOperation='source-over'; }
const rr=(a,b)=>a+rnd()*(b-a);
function clipRect(g,x,y,w,h){ g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); }
function star5(g,x,y,R,r,fill){ g.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rad=i%2?r:R; g.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad); } g.closePath(); g.fillStyle=fill; g.fill(); }
function ball(g,x,y,r,col){ const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r); gr.addColorStop(0,'#fff'); gr.addColorStop(.25,col); gr.addColorStop(1,'rgba(0,0,0,.55)'); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); g.fillStyle='#d8b050'; g.fillRect(x-r*.22,y-r-3,r*.44,4); }
function bow(g,x,y,s,col,dk){ g.save(); g.translate(x,y); g.scale(s,s);
  g.fillStyle=dk; g.beginPath(); g.moveTo(-2,4); g.lineTo(-15,28); g.lineTo(-8,25); g.lineTo(-3,32); g.lineTo(2,8); g.fill(); g.beginPath(); g.moveTo(2,4); g.lineTo(15,28); g.lineTo(8,25); g.lineTo(3,32); g.lineTo(-2,8); g.fill();
  g.fillStyle=col; g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(-8,-19,-31,-17,-27,-2); g.bezierCurveTo(-25,11,-8,9,0,2); g.fill(); g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(8,-19,31,-17,27,-2); g.bezierCurveTo(25,11,8,9,0,2); g.fill();
  g.globalAlpha=.32; g.fillStyle=dk; g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(-8,-11,-21,-11,-21,-2); g.bezierCurveTo(-19,5,-8,6,0,2); g.fill(); g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(8,-11,21,-11,21,-2); g.bezierCurveTo(19,5,8,6,0,2); g.fill(); g.globalAlpha=1;
  g.fillStyle=col; g.beginPath(); g.ellipse(0,1,6.5,6,0,0,7); g.fill(); g.fillStyle='rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-2,-1.4,2.6,1.7,-.4,0,7); g.fill(); g.restore(); }
function flames(g,cx,by,n,sp,h,t,wd){ g.globalCompositeOperation='lighter'; for(let i=0;i<n;i++){ const x=cx+(i-(n-1)/2)*sp, f=h*(.65+.35*Math.sin(t*6.3+i*1.9))*(1-Math.abs(i-(n-1)/2)/(n*.8)), sway=Math.sin(t*4+i*2.3)*8;
  const gr=g.createLinearGradient(0,by,0,by-f); gr.addColorStop(0,'rgba(255,230,140,.95)'); gr.addColorStop(.35,'rgba(255,140,40,.8)'); gr.addColorStop(1,'rgba(200,40,10,0)'); g.fillStyle=gr; g.beginPath(); g.moveTo(x-wd,by); g.quadraticCurveTo(x-wd*.9,by-f*.55,x+sway,by-f); g.quadraticCurveTo(x+wd*.9,by-f*.55,x+wd,by); g.fill(); } g.globalCompositeOperation='source-over'; }
function sparks(g,cx,by,t,spread,n){ g.globalCompositeOperation='lighter'; for(let i=0;i<n;i++){ const p=((t*.35+i/n)%1), x=cx+Math.sin(i*12.9+t*.9)*spread*(.3+p), y=by-p*320; g.fillStyle='rgba(255,'+(180+((i*37)%60))+',90,'+(1-p)*.9+')'; g.fillRect(x,y,2.5,2.5); } g.globalCompositeOperation='source-over'; }

/* ---------- chuva na janela (noite na cidade) ---------- */
const WIN1={x:190,y:56,w:900,h:414}; const RS=[],DR=[]; for(let i=0;i<300;i++) RS.push({x:rnd(),y:rnd(),s:480+rnd()*520,l:10+rnd()*26,a:.16+rnd()*.34}); for(let i=0;i<34;i++) DR.push({x:rnd(),y:rnd(),s:5+rnd()*16,r:2.5+rnd()*4});
function hdChuva(){ const [c,g]=hdc(); g.fillStyle='#090d16'; g.fillRect(0,0,HW,HH); const {x:wx,y:wy,w:ww,h:wh}=WIN1;
  vgr(g,wx,wy,ww,wh,[[0,'#0b1330'],[.55,'#1a2a4c'],[1,'#35405f']]); clipRect(g,wx,wy,ww,wh);
  for(let l=0;l<3;l++){ let x=wx-30; const base=wy+wh+4, col=['#121c32','#0b1424','#060a14'][l]; while(x<wx+ww){ const w=rr(36,96),h=rr(80,200)+l*60; g.fillStyle=col; g.fillRect(x,base-h,w,h); for(let k=0;k<(w*h)/820;k++) if(rnd()<.55){ g.globalAlpha=.85; g.fillStyle=['#ffd88a','#ffb870','#fff1c0','#9fd0ff'][(rnd()*4)|0]; g.fillRect(x+rr(5,w-8),base-h+rr(6,h-8),3,5); g.globalAlpha=1; } x+=w+rr(0,8); } }
  g.globalCompositeOperation='lighter'; for(let i=0;i<54;i++) glow(g,wx+rr(0,ww),wy+rr(150,wh),rr(16,70),['rgba(255,170,90,.32)','rgba(255,215,130,.26)','rgba(120,190,255,.24)','rgba(255,110,160,.22)'][(rnd()*4)|0]); g.globalCompositeOperation='source-over';
  const rf=g.createLinearGradient(wx,wy,wx+ww*.6,wy+wh); rf.addColorStop(0,'rgba(255,255,255,.07)'); rf.addColorStop(.4,'rgba(255,255,255,0)'); g.fillStyle=rf; g.fillRect(wx,wy,ww,wh); g.restore();
  g.strokeStyle='#120d09'; g.lineWidth=24; g.strokeRect(wx-12,wy-12,ww+24,wh+24); g.fillStyle='#1a130e'; g.fillRect(wx+ww/2-9,wy,18,wh); g.fillRect(wx,wy+wh*.46,ww,13);
  vgr(g,wx-46,wy+wh+6,ww+92,46,[[0,'#43332a'],[.12,'#2a1f18'],[1,'#120c08']]);
  glow(g,1170,250,420,'rgba(255,190,110,.20)'); g.fillStyle='#e9bd72'; g.beginPath(); g.moveTo(1130,230); g.lineTo(1210,230); g.lineTo(1230,300); g.lineTo(1110,300); g.fill(); g.fillStyle='#2a1c10'; g.fillRect(1166,300,8,150);
  /* planta */ g.fillStyle='#4a3022'; g.fillRect(64,420,76,84); for(let i=0;i<9;i++){ g.fillStyle=['#245a3a','#2f7a4c','#1b4a2e'][i%3]; g.beginPath(); g.ellipse(102+Math.sin(i*1.4)*46,380-i*10,16,56,Math.sin(i*1.4)*.6,0,7); g.fill(); }
  vign(g,.6); grain(g,22); return c; }
function animChuva(g,t){ const {x:wx,y:wy,w:ww,h:wh}=WIN1; clipRect(g,wx,wy,ww,wh); g.lineCap='round';
  RS.forEach(r=>{ const y=((r.y*(wh+60)+t*r.s)%(wh+60))-30, x=wx+r.x*ww-(y*.12); g.strokeStyle='rgba(205,228,255,'+r.a+')'; g.lineWidth=1.3; g.beginPath(); g.moveTo(x,wy+y); g.lineTo(x-r.l*.14,wy+y+r.l); g.stroke(); });
  DR.forEach((d,i)=>{ const cyc=wh+80, y=((d.y*cyc+t*d.s)%cyc)-30, x=wx+d.x*ww+Math.sin(y*.05+i)*5; const gr=g.createRadialGradient(x-d.r*.3,wy+y-d.r*.3,0,x,wy+y,d.r*1.6); gr.addColorStop(0,'rgba(255,255,255,.55)'); gr.addColorStop(.5,'rgba(190,215,255,.18)'); gr.addColorStop(1,'rgba(190,215,255,0)'); g.fillStyle=gr; g.beginPath(); g.ellipse(x,wy+y,d.r,d.r*1.35,0,0,7); g.fill(); g.strokeStyle='rgba(200,225,255,.12)'; g.lineWidth=d.r*.5; g.beginPath(); g.moveTo(x,wy+y-d.r); g.lineTo(x,wy+y-d.r-22-d.s); g.stroke(); });
  g.restore(); glow(g,1170,250,360,'rgba(255,190,110,'+(.05+.015*Math.sin(t*2.3))+')'); }

/* ---------- lareira aconchegante ---------- */
const FP={x:250,w:540,y:170};
function hdLareira(){ const [c,g]=hdc(); g.fillStyle='#140d09'; g.fillRect(0,0,HW,HH);
  for(let x=0;x<HW;x+=70){ g.fillStyle=(x/70)%2?'#1d140f':'#19110c'; g.fillRect(x,0,70,HH); g.fillStyle='rgba(0,0,0,.38)'; g.fillRect(x,0,2,HH); g.fillStyle='rgba(255,220,170,.03)'; g.fillRect(x+3,0,2,HH); }
  const {x:fx,w:fw,y:fy}=FP; vgr(g,fx,fy,fw,DY-fy,[[0,'#5d4c44'],[1,'#2b201b']]);
  for(let y=fy;y<DY;y+=38){ const off=((y-fy)/38)%2?48:0; for(let x=fx-off;x<fx+fw;x+=96){ const xx=Math.max(fx,x), ww=Math.min(96,fx+fw-xx); g.strokeStyle='rgba(0,0,0,.5)'; g.lineWidth=2; g.strokeRect(xx,y,ww,38); g.fillStyle='rgba(255,255,255,'+rr(.02,.07)+')'; g.fillRect(xx+4,y+4,ww-8,11); g.fillStyle='rgba(0,0,0,'+rr(0,.12)+')'; g.fillRect(xx+2,y+20,ww-4,16); } }
  g.fillStyle='#070302'; g.beginPath(); g.moveTo(fx+120,DY); g.lineTo(fx+120,fy+175); g.quadraticCurveTo(fx+120,fy+88,fx+270,fy+88); g.quadraticCurveTo(fx+420,fy+88,fx+420,fy+175); g.lineTo(fx+420,DY); g.fill();
  g.save(); g.translate(fx+270,DY-26); [[-70,-6,.2],[10,-14,-.12],[-20,-34,.04]].forEach(([dx,dy,a])=>{ g.save(); g.translate(dx,dy); g.rotate(a); vgr(g,-90,-20,180,40,[[0,'#4a2e1a'],[.5,'#2a180c'],[1,'#120905']]); g.fillStyle='#6a4a2e'; g.beginPath(); g.ellipse(90,0,10,20,0,0,7); g.fill(); g.restore(); }); g.restore();
  vgr(g,fx-44,fy-36,fw+88,38,[[0,'#8a6648'],[.4,'#5a402c'],[1,'#2a1c12']]);
  /* guirlanda e meias rosa */ g.strokeStyle='#1f5a34'; g.lineWidth=11; g.lineCap='round'; g.beginPath(); g.moveTo(fx-30,fy-34); g.quadraticCurveTo(fx+fw/2,fy+16,fx+fw+30,fy-34); g.stroke(); for(let i=0;i<46;i++){ const u=i/45,x=fx-30+u*(fw+60),y=(1-u)*(1-u)*(fy-34)+2*u*(1-u)*(fy+16)+u*u*(fy-34); g.fillStyle=['#e8445a','#f0d070','#ff9ec0'][i%3]; g.beginPath(); g.arc(x+rr(-4,4),y+rr(-5,5),3.4,0,7); g.fill(); }
  [[fx+70,'#ff8fb8'],[fx+fw/2,'#fff0f4'],[fx+fw-70,'#ff6aa0']].forEach(([x,col],i)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(x-20,fy-30); g.lineTo(x+20,fy-30); g.lineTo(x+20,fy+44); g.quadraticCurveTo(x+22,fy+80,x+52,fy+82); g.quadraticCurveTo(x+60,fy+98,x+30,fy+100); g.quadraticCurveTo(x-20,fy+102,x-20,fy+54); g.fill(); g.fillStyle='#fff'; g.fillRect(x-24,fy-36,48,18); bow(g,x,fy-34,.7,'#ff4f8f','#c02a68'); });
  [[fx-12,'#f4e4c4'],[fx+fw+12,'#f4e4c4']].forEach(([x,col])=>{ vgr(g,x-9,fy-92,18,56,[[0,'#fff4d8'],[1,'#d8c090']]); g.fillStyle='#2a1c10'; g.fillRect(x-1,fy-100,2,10); });
  /* quadro */ g.fillStyle='#2a1a10'; g.fillRect(fx+fw/2-100,34,200,100); vgr(g,fx+fw/2-90,44,180,80,[[0,'#1c2f4a'],[1,'#3d3a52']]); g.fillStyle='#e8d8b0'; g.beginPath(); g.arc(fx+fw/2+40,76,14,0,7); g.fill();
  /* foto nossa no quadro (se já tiver foto no álbum) */ { const H=window.BeleHome||{}, ph=(H.photos||[]).find(i=>i&&i.complete&&i.naturalWidth); if(ph){ const bx=fx+fw/2-90,by=44,bw=180,bh=80; const r=Math.max(bw/ph.naturalWidth,bh/ph.naturalHeight), sw=bw/r, sh=bh/r; try{ g.drawImage(ph,(ph.naturalWidth-sw)/2,(ph.naturalHeight-sh)/2,sw,sh,bx,by,bw,bh); }catch(err){} } }
  vign(g,.62); grain(g,24); return c; }
const SP=[];
function animLareira(g,t){ const {x:fx,y:fy}=FP, cx=fx+270, by=DY-34; const fl=.5+.5*Math.sin(t*9)*Math.sin(t*5.3);
  g.globalCompositeOperation='lighter'; glow(g,cx,DY-90,640,'rgba(255,140,50,'+(.20+.07*fl)+')'); glow(g,cx,DY-70,260,'rgba(255,190,90,'+(.22+.08*fl)+')'); g.globalCompositeOperation='source-over';
  clipRect(g,fx+118,fy+86,306,DY-fy-86); flames(g,cx,by,9,28,190,t,26); g.restore(); sparks(g,cx,by-30,t,90,16);
  g.globalCompositeOperation='lighter'; [[fx-12],[fx+FP.w+12]].forEach(([x],i)=>{ const f=Math.sin(t*8+i*3)*.5+.5; glow(g,x,FP.y-104,26+f*5,'rgba(255,200,110,.7)'); }); g.globalCompositeOperation='source-over'; }

/* ---------- aurora boreal ---------- */
const STARS=[]; for(let i=0;i<420;i++) STARS.push({x:rnd()*HW,y:rnd()*400,r:rnd()*1.3+.3,o:rnd()*6.28,s:.6+rnd()*2});
function ridge(g,y0,amp,col,rough,seed,snow){ g.fillStyle=col; g.beginPath(); g.moveTo(0,HH); let r2=seed; const pts=[]; for(let x=0;x<=HW;x+=8){ r2=(r2*9301+49297)%233280; const n=Math.sin(x*.004+seed)*amp+Math.sin(x*.011+seed*2)*amp*.45+(r2/233280-.5)*rough; pts.push([x,y0-n]); g.lineTo(x,y0-n); } g.lineTo(HW,HH); g.fill(); if(snow){ g.strokeStyle='rgba(210,230,255,.55)'; g.lineWidth=2; g.beginPath(); pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.stroke(); } }
function hdAurora(){ const [c,g]=hdc(); vgr(g,0,0,HW,DY,[[0,'#01030a'],[.5,'#06182a'],[.85,'#0d3a46'],[1,'#164a52']]);
  STARS.forEach(s=>{ g.fillStyle='rgba(255,255,255,'+(.4+s.r*.4)+')'; g.beginPath(); g.arc(s.x,s.y,s.r,0,7); g.fill(); });
  ridge(g,430,60,'#0b1a26',10,3,0); ridge(g,470,46,'#06111a',26,7,0); vgr(g,0,480,HW,60,[[0,'#0a1d2c'],[1,'#07131d']]);
  for(let i=0;i<30;i++){ const x=rr(0,HW),h=rr(30,80); g.fillStyle='#04090f'; g.beginPath(); g.moveTo(x,470); g.lineTo(x-h*.22,470); g.lineTo(x,470-h); g.lineTo(x+h*.22,470); g.fill(); }
  vign(g,.45); return c; }
const AUS=[];
function auSprite(r,gg,bl){ const c=document.createElement('canvas'); c.width=1; c.height=256; const x=c.getContext('2d'); const gr=x.createLinearGradient(0,0,0,256); gr.addColorStop(0,'rgba('+r+','+gg+','+bl+',0)'); gr.addColorStop(.72,'rgba('+r+','+gg+','+bl+',.95)'); gr.addColorStop(1,'rgba('+r+','+gg+','+bl+',0)'); x.fillStyle=gr; x.fillRect(0,0,1,256); return c; }
function animAurora(g,t){ if(!AUS.length) [[70,255,170],[60,225,210],[150,90,255]].forEach(c=>AUS.push(auSprite(...c)));
  g.globalCompositeOperation='lighter';
  STARS.forEach((s,i)=>{ if(i%4) return; const a=.25+.55*(.5+.5*Math.sin(t*s.s+s.o)); g.fillStyle='rgba(255,255,255,'+a+')'; g.fillRect(s.x-s.r,s.y-s.r,s.r*2.4,s.r*2.4); });
  for(let b=0;b<3;b++){ for(let x=0;x<HW;x+=12){ const y0=150+b*58+Math.sin(x*.0042+t*.22+b*2.1)*70+Math.sin(x*.012+t*.4+b)*24, h=150+Math.sin(x*.006+t*.3+b*1.7)*55; g.globalAlpha=Math.max(0,.22+.2*Math.sin(x*.01+t*.5+b)); g.drawImage(AUS[b],0,0,1,256,x,y0-h,13,h*1.25); } }
  g.globalAlpha=1; glow(g,640,500,700,'rgba(60,220,170,.07)'); g.globalCompositeOperation='source-over';
  if((t%11)<1.1){ const u=(t%11)/1.1; g.strokeStyle='rgba(255,255,255,'+(1-u)+')'; g.lineWidth=2; g.beginPath(); g.moveTo(300+u*380,40+u*150); g.lineTo(300+u*380-70,40+u*150-28); g.stroke(); } }

/* ---------- praia ao entardecer ---------- */
function hdPraia(){ const [c,g]=hdc(); vgr(g,0,0,HW,372,[[0,'#241a4c'],[.35,'#7a3a6a'],[.7,'#e0607a'],[1,'#ffb870']]); glow(g,820,372,520,'rgba(255,200,120,.65)'); glow(g,820,372,180,'rgba(255,240,200,.9)');
  for(let i=0;i<24;i++){ const x=rr(0,HW),y=rr(40,300),w=rr(140,360); const gr=g.createRadialGradient(x,y,0,x,y,w); gr.addColorStop(0,'rgba(255,170,150,.20)'); gr.addColorStop(1,'rgba(255,170,150,0)'); g.fillStyle=gr; g.save(); g.translate(x,y); g.scale(1,.18); g.translate(-x,-y); g.fillRect(x-w,y-w,w*2,w*2); g.restore(); }
  g.fillStyle='#ffe3a8'; g.beginPath(); g.arc(820,380,64,Math.PI,0); g.fill();
  vgr(g,0,372,HW,132,[[0,'#d8607a'],[.08,'#a04a74'],[.5,'#3a3a78'],[1,'#202a5c']]);
  vgr(g,0,470,HW,40,[[0,'rgba(255,230,190,.0)'],[1,'rgba(235,205,170,.8)']]);
  g.fillStyle='#1a1018'; [[70,300],[170,270]].forEach(([x,y],k)=>{ g.beginPath(); g.moveTo(x,DY); g.quadraticCurveTo(x+10-k*6,y+120,x+(k?-12:12),y+16); g.lineTo(x+(k?-8:16),y+22); g.quadraticCurveTo(x+22,y+130,x+14,DY); g.fill(); for(let i=0;i<9;i++){ const a=-.9+i*.24+k*.1; g.beginPath(); g.moveTo(x+(k?-10:14),y+18); g.quadraticCurveTo(x+(k?-10:14)+Math.cos(a)*70,y+18+Math.sin(a)*60-30,x+(k?-10:14)+Math.cos(a)*120,y+18+Math.sin(a)*110+14); g.lineWidth=4; g.strokeStyle='#1a1018'; g.stroke(); } });
  vign(g,.4); grain(g,16); return c; }
function animPraia(g,t){ for(let i=0;i<26;i++){ const y=382+Math.pow(i/25,1.5)*100, a=.1+.12*(i/25); g.strokeStyle='rgba(255,230,200,'+a+')'; g.lineWidth=1.2+i*.04; g.beginPath(); for(let x=0;x<=HW;x+=24){ const yy=y+Math.sin(x*.012+t*(.8+i*.03)+i)*(1+i*.18); x?g.lineTo(x,yy):g.moveTo(x,yy); } g.stroke(); }
  g.globalCompositeOperation='lighter'; for(let i=0;i<46;i++){ const y=384+((i*37)%110), w=24+((i*53)%90)*(y-380)/110, x=820+Math.sin(t*1.3+i*2.1)*(10+(y-380)*.8)-w/2; g.fillStyle='rgba(255,225,170,'+(.18+.22*Math.abs(Math.sin(t*2.2+i)))+')'; g.fillRect(x,y,w,2); } g.globalCompositeOperation='source-over';
  const fy=478+Math.sin(t*.7)*8; vgr(g,0,fy,HW,10,[[0,'rgba(255,255,255,0)'],[.5,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']]); }

/* ---------- floresta com névoa ---------- */
const FF=[]; for(let i=0;i<34;i++) FF.push({x:rnd(),y:rnd(),o:rnd()*6.28,s:.3+rnd()});
function pine(g,x,y,h,w,col){ g.fillStyle=col; for(let i=0;i<5;i++){ const yy=y-h+i*h*.2, hw=w*(.25+i*.19); g.beginPath(); g.moveTo(x,yy); g.lineTo(x-hw,yy+h*.34); g.lineTo(x+hw,yy+h*.34); g.fill(); } g.fillRect(x-w*.04,y-h*.1,w*.08,h*.1); }
function hdFloresta(){ const [c,g]=hdc(); vgr(g,0,0,HW,DY,[[0,'#dcefe6'],[.5,'#a9cdbc'],[1,'#78a090']]);
  const L=[['#9cbfae',250,.55,90],['#7ea993',320,.7,110],['#4c7a68',400,.85,140],['#27493d',480,1,180],['#102a22',560,1.2,230]];
  L.forEach(([col,gy,sc,hh],li)=>{ for(let x=-40;x<HW+60;x+=rr(46,78)/sc*1.1){ pine(g,x,gy+rr(0,40)+li*8,hh*rr(.8,1.2),hh*.5*rr(.8,1.1),col); } const fg=g.createLinearGradient(0,gy-60,0,gy+120); fg.addColorStop(0,'rgba(220,240,232,0)'); fg.addColorStop(.6,'rgba(220,240,232,'+(.34-li*.05)+')'); fg.addColorStop(1,'rgba(220,240,232,0)'); g.fillStyle=fg; g.fillRect(0,gy-60,HW,180); });
  vgr(g,0,DY-30,HW,60,[[0,'rgba(12,30,22,0)'],[1,'#0c1e16']]); vign(g,.4); grain(g,14); return c; }
function animFloresta(g,t){ g.globalCompositeOperation='lighter'; for(let i=0;i<5;i++){ const x=180+i*230+Math.sin(t*.25+i)*30, a=.07+.035*Math.sin(t*.6+i*1.7); const gr=g.createLinearGradient(x,0,x+160,DY); gr.addColorStop(0,'rgba(255,248,215,'+a*2+')'); gr.addColorStop(1,'rgba(255,248,215,0)'); g.fillStyle=gr; g.beginPath(); g.moveTo(x-30,0); g.lineTo(x+40,0); g.lineTo(x+240,DY); g.lineTo(x+60,DY); g.fill(); }
  g.globalCompositeOperation='source-over'; for(let i=0;i<4;i++){ const x=((t*(8+i*5)+i*400)%(HW+700))-350, y=300+i*55, gr=g.createRadialGradient(x,y,0,x,y,330); gr.addColorStop(0,'rgba(232,246,240,.22)'); gr.addColorStop(1,'rgba(232,246,240,0)'); g.save(); g.translate(x,y); g.scale(1,.28); g.translate(-x,-y); g.fillStyle=gr; g.fillRect(x-330,y-330,660,660); g.restore(); }
  g.globalCompositeOperation='lighter'; FF.forEach(f=>{ const x=f.x*HW+Math.sin(t*f.s+f.o)*40, y=250+f.y*250+Math.cos(t*f.s*.8+f.o)*24, a=.5+.5*Math.sin(t*2*f.s+f.o); glow(g,x,y,10+a*8,'rgba(255,240,150,'+(.35+a*.5)+')'); }); g.globalCompositeOperation='source-over'; }

/* ---------- espaço ---------- */
const STARS2=[]; for(let i=0;i<520;i++) STARS2.push({x:rnd()*HW,y:rnd()*HH,r:rnd()*1.5+.2,o:rnd()*6.28,s:.5+rnd()*2.4});
function hdEspaco(){ const [c,g]=hdc(); vgr(g,0,0,HW,HH,[[0,'#02020a'],[1,'#0a0620']]); g.globalCompositeOperation='lighter';
  [[260,200,520,'rgba(110,50,255,.34)'],[760,150,460,'rgba(255,60,160,.26)'],[1060,380,520,'rgba(40,190,255,.24)'],[520,420,420,'rgba(140,60,255,.22)'],[1150,100,320,'rgba(255,130,80,.18)']].forEach(([x,y,r,col])=>{ for(let k=0;k<4;k++) glow(g,x+rr(-90,90),y+rr(-60,60),r*rr(.5,1),col); }); g.globalCompositeOperation='source-over';
  STARS2.forEach(s=>{ g.fillStyle='rgba(255,255,255,'+(.35+s.r*.35)+')'; g.beginPath(); g.arc(s.x,s.y,s.r,0,7); g.fill(); });
  const px=900,py=250,pr=130; const pg=g.createRadialGradient(px-pr*.4,py-pr*.4,pr*.1,px,py,pr); pg.addColorStop(0,'#ffd9b0'); pg.addColorStop(.45,'#d8805a'); pg.addColorStop(1,'#2a1030'); g.fillStyle=pg; g.beginPath(); g.arc(px,py,pr,0,7); g.fill();
  for(let i=0;i<7;i++){ g.strokeStyle='rgba(120,40,40,'+rr(.05,.14)+')'; g.lineWidth=rr(5,12); g.beginPath(); g.arc(px,py,pr*rr(.4,.98),rr(3.6,4.2),rr(5.4,6.2)); g.stroke(); }
  g.save(); g.translate(px,py); g.rotate(-.35); g.scale(1,.28); g.strokeStyle='rgba(255,230,200,.55)'; g.lineWidth=16; g.beginPath(); g.arc(0,0,pr*1.7,Math.PI,2*Math.PI); g.stroke(); g.restore();
  g.fillStyle=pg; g.beginPath(); g.arc(px,py,pr,0,7); g.globalAlpha=.0; g.fill(); g.globalAlpha=1;
  g.save(); g.translate(px,py); g.rotate(-.35); g.scale(1,.28); g.strokeStyle='rgba(255,230,200,.75)'; g.lineWidth=16; g.beginPath(); g.arc(0,0,pr*1.7,0,Math.PI); g.stroke(); g.restore();
  vign(g,.5); return c; }
function animEspaco(g,t){ g.globalCompositeOperation='lighter'; STARS2.forEach((s,i)=>{ if(i%2) return; const a=.15+.6*(.5+.5*Math.sin(t*s.s+s.o)); g.fillStyle='rgba(220,230,255,'+a+')'; g.beginPath(); g.arc(s.x,s.y,s.r*1.2,0,7); g.fill(); }); g.globalCompositeOperation='source-over';
  const k=(t%9)/1.2; if(k<1){ g.strokeStyle='rgba(255,255,255,'+(1-k)+')'; g.lineWidth=2.4; g.beginPath(); g.moveTo(1000-k*600,20+k*240); g.lineTo(1000-k*600+120,20+k*240-52); g.stroke(); } }

/* ---------- natal HD: lareira, árvore com laços rosa ---------- */
const NLIGHT=[];
function tree(g,cx,top,bottom,scale){ const tiers=6, th=(bottom-top)/(tiers-.6);
  g.fillStyle='#3a2414'; g.fillRect(cx-16*scale,bottom-20,32*scale,24);
  for(let i=0;i<tiers;i++){ const y0=top+i*th*.82, hw=(40+i*40)*scale, h=th*1.35; const gr=g.createLinearGradient(cx-hw,0,cx+hw,0); gr.addColorStop(0,'#0a3220'); gr.addColorStop(.45,'#1f7a46'); gr.addColorStop(.6,'#1a6a3c'); gr.addColorStop(1,'#08281a'); g.fillStyle=gr; g.beginPath(); g.moveTo(cx,y0); g.quadraticCurveTo(cx+hw*.3,y0+h*.4,cx+hw,y0+h); for(let k=0;k<6;k++){ const u=1-(k+1)/6; g.quadraticCurveTo(cx+hw*(u+.08),y0+h+10,cx+hw*u,y0+h-4); } g.quadraticCurveTo(cx-hw*.3,y0+h*.4,cx,y0); g.fill();
    g.strokeStyle='rgba(120,220,150,.18)'; g.lineWidth=2; for(let k=0;k<70;k++){ const yy=y0+rr(.1,.95)*h, w=(yy-y0)/h*hw, xx=cx+rr(-1,1)*w*.9; g.beginPath(); g.moveTo(xx,yy); g.lineTo(xx+rr(-9,9),yy+rr(6,12)); g.stroke(); } }
  /* guirlanda dourada */ g.strokeStyle='rgba(235,200,110,.85)'; g.lineWidth=4; g.beginPath(); for(let i=0;i<=90;i++){ const u=i/90, y=top+u*(bottom-top-30), w=(10+u*(40+(tiers-1)*40-10)*1.0)*scale*.95; const x=cx+Math.sin(u*18)*w; i?g.lineTo(x,y):g.moveTo(x,y); } g.stroke();
  NLIGHT.length=0; for(let i=0;i<70;i++){ const u=rnd(), y=top+20+u*(bottom-top-50), w=(14+u*(40+(tiers-1)*40))*scale*.9; NLIGHT.push({x:cx+rr(-1,1)*w,y,c:['#ffd27a','#ff9ec0','#9fd8ff','#ffffff','#ffb060'][(rnd()*5)|0],o:rnd()*6.28,s:1+rnd()*2}); }
  const cols=['#ff8fc0','#f2d070','#ffffff','#e8506a','#c8d4e0'];
  for(let i=0;i<34;i++){ const u=.1+rnd()*.85, y=top+u*(bottom-top-40), w=(14+u*(40+(tiers-1)*40))*scale*.8; ball(g,cx+rr(-1,1)*w,y,rr(7,11),cols[(rnd()*5)|0]); }
  for(let i=0;i<tiers;i++){ const y0=top+i*th*.82, h=th*1.35, hw=(40+i*40)*scale; [[.0,.78],[-.5,.62],[.5,.66],[-.28,.9],[.3,.92]].forEach(([dx,dy],j)=>{ if(i===0&&j>0) return; bow(g,cx+dx*hw*.92,y0+h*dy,.82+i*.07,j%2?'#ff8fc0':'#ff6aa6','#c4326e'); }); }
  star5(g,cx,top-4,34*scale,15*scale,'#ffd86a'); star5(g,cx,top-4,24*scale,10*scale,'#fff2b0'); }
function hdNatal(){ const [c,g]=hdc(); vgr(g,0,0,HW,HH,[[0,'#3c1018'],[1,'#240a10']]);
  g.fillStyle='rgba(255,215,140,.045)'; for(let x=0;x<HW;x+=56) g.fillRect(x,0,3,DY);
  g.strokeStyle='rgba(255,215,140,.06)'; g.lineWidth=2; for(let y=60;y<DY;y+=120){ g.beginPath(); g.moveTo(0,y); g.lineTo(HW,y); g.stroke(); }
  const fx=70,fw=340,fy=210; vgr(g,fx,fy,fw,DY-fy,[[0,'#5a4a44'],[1,'#2a201c']]); for(let y=fy;y<DY;y+=34){ const off=((y-fy)/34)%2?42:0; for(let x=fx-off;x<fx+fw;x+=84){ const xx=Math.max(fx,x), ww=Math.min(84,fx+fw-xx); g.strokeStyle='rgba(0,0,0,.5)'; g.lineWidth=2; g.strokeRect(xx,y,ww,34); g.fillStyle='rgba(255,255,255,'+rr(.02,.07)+')'; g.fillRect(xx+4,y+4,ww-8,10); } }
  g.fillStyle='#080302'; g.beginPath(); g.moveTo(fx+70,DY); g.lineTo(fx+70,fy+150); g.quadraticCurveTo(fx+70,fy+84,fx+fw/2,fy+84); g.quadraticCurveTo(fx+fw-70,fy+84,fx+fw-70,fy+150); g.lineTo(fx+fw-70,DY); g.fill();
  g.save(); g.translate(fx+fw/2,DY-22); [[-50,-4,.2],[10,-10,-.12],[-14,-26,.04]].forEach(([dx,dy,a])=>{ g.save(); g.translate(dx,dy); g.rotate(a); vgr(g,-70,-16,140,32,[[0,'#4a2e1a'],[.5,'#2a180c'],[1,'#120905']]); g.restore(); }); g.restore();
  vgr(g,fx-34,fy-30,fw+68,32,[[0,'#8a6648'],[.4,'#5a402c'],[1,'#2a1c12']]);
  g.strokeStyle='#1f5a34'; g.lineWidth=10; g.lineCap='round'; g.beginPath(); g.moveTo(fx-24,fy-28); g.quadraticCurveTo(fx+fw/2,fy+16,fx+fw+24,fy-28); g.stroke(); for(let i=0;i<32;i++){ const u=i/31,x=fx-24+u*(fw+48),y=(1-u)*(1-u)*(fy-28)+2*u*(1-u)*(fy+16)+u*u*(fy-28); g.fillStyle=['#e8445a','#f0d070','#ff9ec0'][i%3]; g.beginPath(); g.arc(x+rr(-4,4),y+rr(-4,4),3.2,0,7); g.fill(); }
  [[fx+60,'#ff8fb8'],[fx+fw-60,'#fff0f4']].forEach(([x,col])=>{ g.fillStyle=col; g.beginPath(); g.moveTo(x-17,fy-26); g.lineTo(x+17,fy-26); g.lineTo(x+17,fy+36); g.quadraticCurveTo(x+19,fy+66,x+44,fy+68); g.quadraticCurveTo(x+50,fy+82,x+26,fy+84); g.quadraticCurveTo(x-17,fy+86,x-17,fy+44); g.fill(); g.fillStyle='#fff'; g.fillRect(x-21,fy-32,42,15); bow(g,x,fy-30,.6,'#ff4f8f','#c02a68'); });
  tree(g,700,96,DY-8,1);
  /* presentes */ [[520,64,'#ff8fc0','#fff'],[590,46,'#f4e8d0','#e8506a'],[820,70,'#c04a6a','#f2d070'],[900,48,'#8ec8d8','#ff8fc0'],[470,38,'#f2d070','#ff6aa0']].forEach(([x,h,col,rb])=>{ const w=h*1.25,y=DY-h; vgr(g,x,y,w,h,[[0,col],[1,'rgba(0,0,0,.4)']]); g.fillStyle=rb; g.fillRect(x+w/2-6,y,12,h); g.fillRect(x,y+h*.4,w,10); bow(g,x+w/2,y+2,.5,rb,'rgba(0,0,0,.35)'); });
  vign(g,.55); grain(g,20); return c; }
function animNatal(g,t){ const fx=70,fw=340,fy=210, cx=fx+fw/2, by=DY-28; const fl=.5+.5*Math.sin(t*9)*Math.sin(t*5.3);
  g.globalCompositeOperation='lighter'; glow(g,cx,DY-80,520,'rgba(255,140,50,'+(.18+.06*fl)+')'); glow(g,cx,DY-60,200,'rgba(255,190,90,'+(.2+.07*fl)+')'); g.globalCompositeOperation='source-over';
  clipRect(g,fx+68,fy+82,fw-136,DY-fy-82); flames(g,cx,by,7,26,150,t,22); g.restore(); sparks(g,cx,by-20,t,60,10);
  g.globalCompositeOperation='lighter'; NLIGHT.forEach(l=>{ const a=.35+.65*(.5+.5*Math.sin(t*l.s*2+l.o)); glow(g,l.x,l.y,11+a*7,l.c.replace('#','').length===6?hex2rgba(l.c,.18+a*.5):l.c); }); glow(g,700,86,90+8*Math.sin(t*3),'rgba(255,225,130,.5)'); g.globalCompositeOperation='source-over'; }
function hex2rgba(h,a){ const n=parseInt(h.slice(1),16); return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'; }

/* ---------- natal pixel ---------- */
const BOWPX=['.XX.XX.','XXKKKXX','XXKKKXX','.XX.XX.','..T.T..','.T...T.'];
function pxBow(g,x,y){ BOWPX.forEach((row,j)=>{ for(let i=0;i<7;i++){ const ch=row[i]; if(ch==='.') continue; R(g,x+i,y+j,1,1,ch==='X'?(j===0||(i<3&&j===1)?'#ffc0dc':'#ff8fc0'):ch==='K'?'#e0407a':'#d0306a'); } }); }
const NP=[];
function bgNatal(){ const [c,g]=mk(); R(g,0,0,W,H,'#3a1018'); for(let x=0;x<W;x+=16){ R(g,x,0,2,DESK+8,'#4a1722'); R(g,x+8,0,1,DESK+8,'#44141d'); } R(g,0,DESK+8,W,H,'#2a1810'); for(let x=0;x<W;x+=26) R(g,x,DESK+8,1,H,'#1c100a');
  /* lareira */ R(g,6,58,52,52,'#4a3a34'); for(let y=58;y<110;y+=8) R(g,6,y,52,1,'#2e221e'); R(g,16,72,32,38,'#120a08'); R(g,2,54,60,6,'#2e221e'); R(g,2,54,60,1,'#6a564c'); for(let x=2;x<62;x+=4) R(g,x,52+((x/4)%2),3,2,x%12?'#1f5a34':'#e8445a');
  [[14,'#ff8fb8'],[46,'#fff0f4']].forEach(([x,col])=>{ R(g,x,60,7,11,col); R(g,x+3,69,6,3,col); R(g,x-1,59,9,2,'#fff'); R(g,x+2,60,3,1,'#ff4f8f'); });
  /* janela com neve */ R(g,170,18,60,56,'#241410'); grad2(g,174,22,52,48,'#0e1a3c','#34507c'); R(g,199,22,2,48,'#241410'); R(g,174,45,52,2,'#241410'); R(g,166,74,68,4,'#5a3a24');
  /* árvore */ const cx=112,by=106; R(g,cx-3,by-6,7,8,'#5a3a24');
  for(let i=0;i<5;i++){ const y0=34+i*14, hh=22, hw=8+i*6; for(let r=0;r<hh;r++){ const half=Math.round(r*hw/hh); const col=r%5===0?'#0f4a2a':(i%2?'#1c7040':'#18683a'); R(g,cx-half,y0+r,half*2+1,1,col); if(half>2){ R(g,cx-half,y0+r,2,1,'#0a3420'); R(g,cx+half-1,y0+r,2,1,'#0a3420'); R(g,cx-half+3,y0+r,1,1,'#2c9a58'); } } }
  R(g,cx-1,26,3,8,'#ffd86a'); R(g,cx-3,29,7,3,'#ffd86a'); R(g,cx-2,28,5,5,'#ffe89a');
  NP.length=0; for(let i=0;i<40;i++){ const u=rnd(), y=40+Math.floor(u*60), half=Math.round(3+u*28); NP.push({x:cx+Math.round((rnd()*2-1)*half*.9),y,c:['#ffd27a','#ff9ec0','#9fd8ff','#ffffff','#ff7a3a'][(rnd()*5)|0],o:rnd()*6.28}); }
  [[0,0],[1,1],[-1,2],[1,3],[-1,4],[0,4]].forEach(([dx,i],j)=>{ const y0=34+i*14+8; const half=Math.round(8+i*6)*.5; pxBow(g,cx+Math.round(dx*half*.85)-3,y0); });
  [[-10,0],[9,0]].forEach(([dx])=>{ pxBow(g,cx+dx-3,92); });
  for(let i=0;i<22;i++){ const u=rnd(), y=42+Math.floor(u*58), half=Math.round(3+u*26); const x=cx+Math.round((rnd()*2-1)*half*.85); R(g,x,y,2,2,['#e8445a','#ffd86a','#ffffff','#ff8fc0'][(rnd()*4)|0]); }
  /* presentes */ [[68,'#ff8fc0'],[84,'#f4e8d0'],[140,'#c04a6a'],[154,'#8ec8d8']].forEach(([x,col],k)=>{ const h=k%2?8:11; R(g,x,DESK+8-h,12,h,col); R(g,x+5,DESK+8-h,2,h,'#fff'); R(g,x,DESK+8-h+4,12,2,'#fff'); R(g,x+4,DESK+8-h-2,4,2,'#fff'); });
  return c; }
function grad2(g,x,y,w,h,a,b){ const gr=g.createLinearGradient(0,y,0,y+h); gr.addColorStop(0,a); gr.addColorStop(1,b); g.fillStyle=gr; g.fillRect(x,y,w,h); }

/* ================= motor: temas, animação, config ================= */
const THS=[
 {id:'outono',t:'px',nm:'🍂 café de outono',fg:'#ffe6c0',sh:'#3a1a08',bar:'#e8903a',desk:['#4a2e1a','#6a4426','#2e1a0c']},
 {id:'medieval',t:'px',nm:'🏰 castelo na chuva',fg:'#ffd9a0',sh:'#4a1a08',bar:'#e8a23a',desk:['#4e3220','#6e4a2c','#33200f']},
 {id:'natal',t:'px',nm:'🎄 natal na lareira',fg:'#ffeef4',sh:'#5a1022',bar:'#ff8fc0',desk:['#4a2a1a','#6a4028','#2a160c']},
 {id:'neve',t:'px',nm:'❄️ cabana na neve',fg:'#e8f6ff',sh:'#1d3a5c',bar:'#8fd0ff',desk:['#6a4426','#8a5c34','#3a2412']},
 {id:'biblioteca',t:'px',nm:'📚 biblioteca',fg:'#ffe2b0',sh:'#3a1d0c',bar:'#d98a3a',desk:['#5a3418','#80502a','#33200e']},
 {id:'chuva',t:'px',nm:'🌧️ janela com chuva',fg:'#d8f3ff',sh:'#0b2330',bar:'#5cc8e8',desk:['#3e3228','#5a4636','#241a12']},
 {id:'sakura',t:'px',nm:'🌸 jardim sakura',fg:'#fff0f6',sh:'#6a2244',bar:'#ff8fb8',desk:['#8a5c3a','#b07c50','#5a3a22']},
 {id:'hdchuva',t:'hd',nm:'🌃 noite de chuva na cidade',fg:'#e6f4ff',sh:'#050a14',bar:'#7cc8ff',desk:['#2a1e16','#43322a','#120c08']},
 {id:'hdlareira',t:'hd',nm:'🔥 lareira aconchegante',fg:'#ffe8c8',sh:'#1a0a04',bar:'#ff9a3a',desk:['#3a2418','#5a3c28','#1a0e08']},
 {id:'hdnatal',t:'hd',nm:'🎄 natal · laços rosa',fg:'#fff0f6',sh:'#3a0a1c',bar:'#ff8fc0',desk:['#3a2216','#5a3a26','#1a0e08']},
 {id:'hdaurora',t:'hd',nm:'🌌 aurora boreal',fg:'#e8fff6',sh:'#04161a',bar:'#5cf0b8',desk:['#14232c','#243a46','#08121a']},
 {id:'hdpraia',t:'hd',nm:'🌅 praia ao entardecer',fg:'#fff4e6',sh:'#4a1a2a',bar:'#ffb070',desk:['#5a3a2a','#7a5440','#2e1c14']},
 {id:'hdfloresta',t:'hd',nm:'🌲 floresta com névoa',fg:'#f2fff4',sh:'#0c2a1c',bar:'#9ae8b0',desk:['#2a2418','#403624','#14100a']},
 {id:'hdespaco',t:'hd',nm:'🪐 espaço sideral',fg:'#f2ecff',sh:'#10083a',bar:'#b890ff',desk:['#1c1a30','#2e2a4a','#0a0818']},
 {id:'meu',t:'my',nm:'📷 meu fundo (foto/vídeo)',fg:'#ffffff',sh:'#000000',bar:'#ff9ac8',desk:['#3a2a20','#5a4232','#1a100a']}
];
const HDF={hdchuva:[hdChuva,animChuva],hdlareira:[hdLareira,animLareira],hdnatal:[hdNatal,animNatal],hdaurora:[hdAurora,animAurora],hdpraia:[hdPraia,animPraia],hdfloresta:[hdFloresta,animFloresta],hdespaco:[hdEspaco,animEspaco]};
MK.natal=bgNatal;
const HDB={};
const ph=()=>Math.min(innerWidth,innerHeight)<640;
const DEF={ver:2,theme:'hdchuva',clk:{m:'digital',s:85,p:'auto',c:'',bar:1,st:1},ch:{s:100,p:'dir',nm:0,who:'ambas'},vol:60,noise:{},yt:{mode:'mini',vol:70},last:null};
function loadCfg(){ let c={}; try{ c=JSON.parse(localStorage.getItem('bele_ec_cfg')||'{}')||{}; }catch(e){} const o=JSON.parse(JSON.stringify(DEF)); for(const k in c){ if(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])&&c[k]&&typeof c[k]==='object') Object.assign(o[k],c[k]); else o[k]=c[k]; } if(!c.ver){ o.theme='hdchuva'; o.ver=2; } if(!THS.find(t=>t.id===o.theme)) o.theme='hdchuva'; return o; }
let CFG=loadCfg(); function saveCfg(){ try{ localStorage.setItem('bele_ec_cfg',JSON.stringify(CFG)); }catch(e){} }
const TH=()=>THS.find(t=>t.id===CFG.theme)||THS[0];
const PERF={q:1,ema:16,n:0,fps:40,lite:false};
try{ PERF.lite=localStorage.getItem('bele_ec_lite')==='1'; if(PERF.lite){ PERF.q=.6; PERF.fps=60; } }catch(e){}
const CUS={img:null,vid:null};
try{ const d=localStorage.getItem('bele_ec_bg'); if(d){ const i=new Image(); i.onload=()=>{ CUS.img=i; }; i.src=d; } }catch(e){}

/* ---------- animação px (256x144) ---------- */
const P=[]; for(let i=0;i<70;i++) P.push({x:rnd()*W,y:rnd()*H,s:.4+rnd()*1.2,o:rnd()*6.28});
function anim(g,id,t){
  if(id==='medieval'){ g.save(); archPath(g); g.clip(); P.forEach((p,i)=>{ const x=(p.x*0.8+i*5)%220+20, y=((p.y*1.3+t*(70+p.s*40))%92); R(g,x,y,1,5,'#d8ecf0aa'); }); R(g,0,50,W,30,'#c0d0cc'+(Math.sin(t*.6)>0?'10':'0c')); g.restore();
    [14,238].forEach((x,i)=>{ const f=Math.sin(t*9+i*2)*.5+.5; R(g,x,54-f*2,3,7+f*2,'#ff9a2a'); R(g,x+1,56-f*2,1,5+f*2,'#ffe27a'); R(g,x-14,44,32,34,'#ff9a2a0c'); }); }
  if(id==='outono'){ g.save(); g.beginPath(); g.rect(72,10,176,84); g.clip(); P.forEach((p,i)=>{ const x=(p.x*0.7+i*4)%176, y=((p.y*1.4+t*(75+p.s*40))%88); R(g,72+x,10+y,1,4,'#d0e0e8aa'); }); g.restore();
    const f=Math.sin(t*8)*.5+.5; R(g,18,98-f*3,28,12+f*3,'#ff7a1a'); R(g,24,102-f*3,16,8+f*3,'#ffc23a'); R(g,30,106,5,4,'#fff2a0'); R(g,0,50,110,70,'#ff8a2a'+(f>.5?'14':'0d'));
    for(let x=0;x<W;x+=10){ const y=4+Math.round(Math.sin(x/12)*3); if(Math.sin(t*2+x)>.2) R(g,x+3,y,4,4,'#ffd27a30'); } }
  if(id==='natal'){ const f=Math.sin(t*8)*.5+.5; R(g,18,98-f*3,28,12+f*3,'#ff7a1a'); R(g,24,102-f*3,16,8+f*3,'#ffc23a'); R(g,30,106,5,4,'#fff2a0'); R(g,0,50,70,70,'#ff8a2a'+(f>.5?'14':'0d'));
    NP.forEach(l=>{ const a=Math.sin(t*3+l.o); if(a>-.3){ R(g,l.x,l.y,1,1,l.c); if(a>.55){ R(g,l.x-1,l.y,3,1,l.c+'88'); R(g,l.x,l.y-1,1,3,l.c+'88'); } } });
    g.save(); g.beginPath(); g.rect(174,22,52,48); g.clip(); P.forEach(p=>{ const x=(p.x*0.4+Math.sin(t*.8+p.o)*4)%52, y=((p.y*0.4+t*10*p.s)%48); R(g,174+(x+52)%52,22+y,1,1,'#fff'); }); g.restore(); }
  if(id==='neve'){ g.save(); g.beginPath(); g.rect(70,12,116,70); g.clip(); P.forEach(p=>{ const x=(p.x*0.45+Math.sin(t*.8+p.o)*5+t*6*p.s*0.2)%116, y=((p.y*0.5+t*14*p.s)%70); R(g,70+(x+116)%116,12+y,p.s>1?2:1,p.s>1?2:1,'#fff'); }); g.restore();
    const f=Math.sin(t*8)*.5+.5; R(g,16,86-f*3,30,22+f*3,'#ff7a1a'); R(g,22,92-f*3,18,16+f*3,'#ffc23a'); R(g,28,98,6,10,'#fff2a0'); R(g,0,40,120,100,'#ff8a2a'+(f>.5?'12':'0b')); }
  if(id==='biblioteca'){ const f=Math.sin(t*3)*.5+.5; R(g,SX+60,DESK-60,90,60,'#ffcf6a'+(f>.5?'0e':'0b')); }
  if(id==='chuva'){ g.save(); g.beginPath(); g.rect(50,10,150,82); g.clip(); P.forEach((p,i)=>{ const x=(p.x*0.6+i*3)%150, y=((p.y*1.4+t*(80+p.s*40))%86); R(g,50+x,10+y,1,4,'#bfe4ffcc'); if(i%4===0) R(g,50+x+1,10+((y*0.5+i*9)%80),1,1,'#bfe4ff'); }); g.restore(); R(g,206,38,32,40,'#ffcf7a'+((Math.sin(t*2)>0)?'0c':'09')); }
  if(id==='sakura'){ P.forEach(p=>{ const x=(p.x+t*10*p.s+Math.sin(t*1.5+p.o)*8)%W, y=(p.y*0.9+t*14*p.s)%(DESK+30); R(g,x,y,2,1,'#ffb0cc'); R(g,x+1,y+1,1,1,'#ff8ab4'); }); } }

/* ---------- personagens ---------- */
function sprite(u){ let look=null; try{ look=BeleLook.look(u); }catch(e){} const L=Object.assign({},look||BeleLook.norm(null)); L.acc=Object.assign({},L.acc||{},{livro:true}); L._blink=(Math.floor(clock*1.3)%5===0&&((clock*10)|0)%4===0)?1:0; try{ return BeleLook.charOf(L); }catch(e){ return null; } }
let spr={t:-9,a:null,b:null};
const shade=(h,k)=>{ const n=parseInt(h.slice(1),16); let r=n>>16,g=(n>>8)&255,b=n&255; const f=k<0?0:255,p=Math.abs(k); r=Math.round(r+(f-r)*p); g=Math.round(g+(f-g)*p); b=Math.round(b+(f-b)*p); return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1); };
function drawFg(g,dw,dh,deskY,t,th){ const cu=Math.max(2,Math.min(Math.round(dh/144*CFG.ch.s/100),Math.floor(dh*.8/80))); const who=CFG.ch.who;
  if(t-spr.t>.22){ spr.t=t; spr.a=sprite(S.me); spr.b=S.partner?sprite(S.partner):null; }
  const list=[]; if(who!=='ela') list.push(['me',spr.a,S.me]); if(who!=='eu'&&S.partner) list.push(['ela',spr.b,S.partner]); if(who==='ela'&&!S.partner) list.push(['me',spr.a,S.me]);
  const n=list.length, gw=(n>1?94:48)*cu; let x0=CFG.ch.p==='esq'?dw*.04:CFG.ch.p==='centro'?(dw-gw)/2:dw-gw-dw*.035; x0=Math.max(4,Math.min(x0,dw-gw-4));
  const bob=Math.round(Math.sin(t*1.4)*.6*cu); g.imageSmoothingEnabled=false;
  const pos=list.map((it,i)=>[it,x0+(n>1?(i?46:0):0)*cu]);
  pos.slice().reverse().forEach(([it,x],k)=>{ if(!it[1]) return; const up=it[0]==='ela'&&partnerRun()?2*cu:0; const y=deskY-(it[0]==='ela'?66:68)*cu+bob-up; g.fillStyle='rgba(0,0,0,.25)'; g.drawImage(it[1],Math.round(x),Math.round(y),48*cu,80*cu); });
  /* mesa */ const [wood,top,edge]=th.desk; const gr=g.createLinearGradient(0,deskY,0,dh); gr.addColorStop(0,top); gr.addColorStop(.035,wood); gr.addColorStop(1,shade(wood,-.4)); g.fillStyle=gr; g.fillRect(0,deskY,dw,dh-deskY); g.fillStyle=top; g.fillRect(0,deskY,dw,Math.max(2,cu)); g.fillStyle=edge; g.fillRect(0,deskY+Math.max(2,cu),dw,Math.max(1,Math.round(cu/2)));
  g.fillStyle='rgba(0,0,0,.22)'; for(let x=(((x0|0)%(26*cu))-26*cu);x<dw;x+=26*cu) g.fillRect(x,deskY+5*cu,Math.max(1,Math.round(cu/3)),dh);
  g.fillStyle='rgba(255,255,255,.05)'; g.fillRect(0,deskY+Math.max(2,cu)*2,dw,Math.max(1,cu));
  /* livros abertos na frente de cada uma */ pos.forEach(([it,x])=>{ const bx=Math.round(x+12*cu), by=Math.round(deskY-1.5*cu); g.fillStyle='rgba(0,0,0,.28)'; g.fillRect(bx+cu,by+3*cu,22*cu,cu); g.fillStyle='#f4ecdc'; g.fillRect(bx,by,22*cu,3*cu); g.fillStyle='#cdbfa4'; g.fillRect(bx+10*cu,by,2*cu,3*cu); g.fillStyle='#9a8e78'; g.fillRect(bx+2*cu,by+cu,6*cu,Math.max(1,cu/2)); g.fillRect(bx+13*cu,by+cu,7*cu,Math.max(1,cu/2)); });
  /* caneca, pilha de livros e vela */ const left=x0>34*cu, bx=left?x0-26*cu:x0+gw+6*cu; const ud=Math.round(deskY);
  g.fillStyle='#e8e0d0'; g.fillRect(bx,ud-5*cu,5*cu,5*cu); g.fillStyle='#d8caa0'; g.fillRect(bx-cu,ud-7*cu,7*cu,2*cu); g.fillStyle='#fff'; g.fillRect(bx+5*cu,ud-4*cu,cu,3*cu);
  g.fillStyle='#c0392b'; g.fillRect(bx+9*cu,ud-6*cu,11*cu,6*cu); g.fillStyle='#e8604c'; g.fillRect(bx+9*cu,ud-6*cu,11*cu,cu); g.fillStyle='#2f6fb0'; g.fillRect(bx+11*cu,ud-9*cu,7*cu,3*cu);
  const cx=bx+24*cu, f=Math.sin(t*7)*.5+.5; g.fillStyle='#f4ecdc'; g.fillRect(cx,ud-8*cu,2*cu,8*cu); g.fillStyle='#ffd05a'; g.fillRect(cx,Math.round(ud-8*cu-(3+f)*cu),2*cu,Math.round((3+f)*cu)); g.fillStyle='#fff3b0'; g.fillRect(cx+(cu>2?Math.round(cu/2):0),Math.round(ud-8*cu-2*cu),Math.max(1,Math.round(cu)),Math.round(2*cu));
  g.globalCompositeOperation='lighter'; const rg=g.createRadialGradient(cx+cu,ud-10*cu,0,cx+cu,ud-10*cu,34*cu); rg.addColorStop(0,'rgba(255,190,100,'+(.2+.06*f)+')'); rg.addColorStop(1,'rgba(255,190,100,0)'); g.fillStyle=rg; g.fillRect(cx-34*cu,ud-44*cu,70*cu,70*cu); g.globalCompositeOperation='source-over';
  /* nomes */ if(CFG.ch.nm){ g.font='700 '+Math.round(3.4*cu)+'px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; pos.forEach(([it,x])=>{ const nm=it[0]==='me'?(B.nameOf&&B.nameOf(S.me)||'eu').split(' ')[0]:(B.nameOf&&B.nameOf(S.partner)||'ela').split(' ')[0]; const w=g.measureText(nm).width+7*cu, y=deskY-70*cu+bob; g.fillStyle='rgba(10,6,16,.55)'; const rx=x+24*cu-w/2; g.beginPath(); (g.roundRect?g.roundRect(rx,y-3*cu,w,6*cu,3*cu):g.rect(rx,y-3*cu,w,6*cu)); g.fill(); g.fillStyle='#fff'; g.fillText(nm,x+24*cu,y+.2*cu); }); } }
function partnerRun(){ const p=S.partner&&S.games['estudo_'+S.partner]; const t=p&&p.timer; return !!(t&&t.end&&!t.paused&&t.end>Date.now()); }

/* ---------- apresentação ---------- */
const IC=(()=>{ const c=document.createElement('canvas'); c.width=W; c.height=H; return c; })(), UP=document.createElement('canvas'), SG=(()=>{ const c=document.createElement('canvas'); c.width=HW; c.height=HH; return c; })();
function present(g,dw,dh,src,sw,sh,px){ const sc=Math.max(dw/sw,dh/sh), ox=(dw-sw*sc)*.78, oy=dh-sh*sc; let img=src;
  if(px){ const m=Math.max(2,Math.min(6,Math.ceil(sc))); if(UP.width!==sw*m||UP.height!==sh*m){ UP.width=sw*m; UP.height=sh*m; } const ug=UP.getContext('2d'); ug.imageSmoothingEnabled=false; ug.drawImage(src,0,0,UP.width,UP.height); img=UP; }
  g.imageSmoothingEnabled=true; g.imageSmoothingQuality='medium'; g.drawImage(img,0,0,img.width,img.height,ox,oy,sw*sc,sh*sc); return {sc,ox,oy}; }
function frame(ts){ raf=requestAnimationFrame(frame); const th=TH(); if(ts-last<(th.t==='px'?66:PERF.fps)) return; last=ts; clock=ts/1000; if(!ov) return; const t0=performance.now();
  try{ draw1(th); }catch(e){ if(!frame.err){ frame.err=1; console.error('[modo cena]',e); } }
  const dt=performance.now()-t0; PERF.ema=PERF.ema*.9+dt*.1; PERF.n++;
  if(PERF.n>20&&PERF.ema>(th.t==='px'?30:26)){ if(PERF.q>.5){ PERF.q=Math.max(.5,PERF.q-.125); PERF.n=0; PERF.ema=16; if(!PERF.warned){ PERF.warned=1; toast('deixei o cenário mais leve pra não travar 💗'); } } else if(PERF.fps<80){ PERF.fps=80; PERF.n=0; } } }
function draw1(th){ const cv=$('#ecCv'); if(!cv) return; sizeCv(cv); const g=cv.getContext('2d'), dw=cv.width, dh=cv.height; const bgYT=YT.on&&YT.mode==='bg';
  let deskY=dh*.7;
  if(bgYT){ g.clearRect(0,0,dw,dh); }
  else if(th.t==='px'){ if(!BG[th.id]) BG[th.id]=MK[th.id](); const ig=IC.getContext('2d'); ig.imageSmoothingEnabled=false; ig.drawImage(BG[th.id],0,0); anim(ig,th.id,clock); const r=present(g,dw,dh,IC,W,H,true); deskY=r.oy+(DESK/H)*H*r.sc; }
  else if(th.t==='hd'){ if(!HDB[th.id]) HDB[th.id]=HDF[th.id][0](); const q=PERF.q, sw=Math.round(HW*q), sh=Math.round(HH*q); if(SG.width!==sw){ SG.width=sw; SG.height=sh; } const sg=SG.getContext('2d'); sg.setTransform(q,0,0,q,0,0); sg.globalCompositeOperation='source-over'; sg.globalAlpha=1; sg.drawImage(HDB[th.id],0,0,HW,HH); HDF[th.id][1](sg,clock); sg.setTransform(1,0,0,1,0,0); const r=present(g,dw,dh,SG,sw,sh,false); deskY=r.oy+(DY/HH)*sh*r.sc; }
  else { const v=CUS.vid&&CUS.vid.readyState>=2?CUS.vid:CUS.img; if(v){ const sw=v.videoWidth||v.naturalWidth||v.width, sh=v.videoHeight||v.naturalHeight||v.height; if(sw){ const sc=Math.max(dw/sw,dh/sh); g.drawImage(v,(dw-sw*sc)/2,(dh-sh*sc)/2,sw*sc,sh*sc); } else { g.fillStyle='#120a1a'; g.fillRect(0,0,dw,dh); } const gr=g.createLinearGradient(0,0,0,dh); gr.addColorStop(0,'rgba(0,0,0,.28)'); gr.addColorStop(1,'rgba(0,0,0,.1)'); g.fillStyle=gr; g.fillRect(0,0,dw,dh); } else { const gr=g.createLinearGradient(0,0,dw,dh); gr.addColorStop(0,'#2a1238'); gr.addColorStop(1,'#0e1a38'); g.fillStyle=gr; g.fillRect(0,0,dw,dh); g.fillStyle='rgba(255,255,255,.7)'; g.font='600 '+Math.round(dh/30)+'px system-ui'; g.textAlign='center'; g.fillText('abre 🎨 cenário e escolhe uma foto ou vídeo seu',dw/2,dh*.35); } }
  drawFg(g,dw,dh,deskY,clock,th); tick(); }
function sizeCv(cv){ const d=Math.min(window.devicePixelRatio||1,1.5)*(PERF.lite?.7:1)*Math.max(.6,PERF.q), w=Math.round(innerWidth*d), h=Math.round(innerHeight*d); if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; } }

/* ---------- relógio ---------- */
const fmt=s=>{ s=Math.max(0,Math.round(s)); return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); };
const SEG={0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',4:'bcfg',5:'acdfg',6:'acdefg',7:'abc',8:'abcdefg',9:'abcdfg'}, SL={a:[12,8,48,8],b:[54,14,54,44],c:[54,56,54,86],d:[12,92,48,92],e:[6,56,6,86],f:[6,14,6,44],g:[12,50,48,50]};
const PXD={0:'111101101101111',1:'010110010010111',2:'111001111100111',3:'111001111001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001001001001',8:'111101111101111',9:'111101111001111'};
function lcd(ch){ if(ch===':') return '<svg class="ecd ecc" viewBox="0 0 24 100"><circle cx="12" cy="34" r="6.5" fill="currentColor"/><circle cx="12" cy="68" r="6.5" fill="currentColor"/></svg>'; let s='<svg class="ecd" viewBox="-2 0 64 100">'; for(const k in SL){ const on=SEG[ch].includes(k), [a,b,c,d]=SL[k]; s+='<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="currentColor" stroke-width="9" stroke-linecap="round" opacity="'+(on?1:.09)+'"/>'; } return s+'</svg>'; }
function pxd(ch){ if(ch===':') return '<svg class="ecd ecc" viewBox="0 0 1.8 5.6" shape-rendering="crispEdges"><rect x=".3" y=".3" width="1" height="1" fill="var(--ecsh)"/><rect x=".3" y="2.3" width="1" height="1" fill="var(--ecsh)"/><rect x="0" y="1" width="1" height="1" fill="currentColor"/><rect x="0" y="3" width="1" height="1" fill="currentColor"/></svg>'; const m=PXD[ch]; let a='',b=''; for(let i=0;i<15;i++) if(m[i]==='1'){ const x=i%3,y=Math.floor(i/3); a+='<rect x="'+(x+.3)+'" y="'+(y+.3)+'" width="1.02" height="1.02"/>'; b+='<rect x="'+x+'" y="'+y+'" width="1.02" height="1.02"/>'; } return '<svg class="ecd p" viewBox="0 0 3.6 5.6" shape-rendering="crispEdges"><g fill="var(--ecsh)">'+a+'</g><g fill="currentColor">'+b+'</g></svg>'; }
function clockHtml(str,m,pct){ if(m==='lcd') return '<span class="tx lcd">'+[...str].map(lcd).join('')+'</span>'; if(m==='pixel') return '<span class="tx pxl">'+[...str].map(pxd).join('')+'</span>';
  if(m==='flip') return '<span class="tx flp">'+[...str].map(c=>c===':'?'<i class="ecfc">:</i>':'<i class="fl">'+c+'</i>').join('')+'</span>';
  if(m==='anel') return '<span class="ring"><svg viewBox="0 0 200 200"><circle r="90" cx="100" cy="100" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="9"/><circle r="90" cx="100" cy="100" fill="none" stroke="var(--ecbar)" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+(565*Math.max(0,Math.min(1,pct)))+' 600" transform="rotate(-90 100 100)"/></svg><b>'+str+'</b></span>';
  return '<span class="tx m-'+m+'">'+str+'</span>'; }
const MODELS=[['digital','digital'],['lcd','LCD retrô'],['pixel','pixel'],['flip','flip'],['anel','anel'],['serif','elegante'],['redondo','fofo']];
let lastKey='';
function tick(){ const st=S.games['estudo_'+S.me]; const t=(st&&st.timer)||{mode:'foco',len:25,brk:5,end:null,paused:null};
  const run=t.end&&!t.paused; const total=(t.mode==='foco'?t.len:t.brk)*60; const left=t.end?Math.max(0,(t.end-Date.now())/1000):t.paused?t.paused/1000:total; const str=fmt(left), pct=1-left/total;
  const n=$('#ecNum'); const key=CFG.clk.m+'|'+str+'|'+(CFG.clk.m==='anel'?Math.round(pct*300):0); if(n&&key!==lastKey){ lastKey=key; n.innerHTML=clockHtml(str,CFG.clk.m,pct); } if(run) document.title=str+' · BELE';
  const dn=(st&&st.today&&st.today[new Date().toISOString().slice(0,10)])||0; const pn=Math.floor(dn/(t.len||25))+1; const m=$('#ecMode'); if(m) m.textContent=t.mode==='foco'?('Pomodoro #'+pn+' · '+(run?'focando… 📖':t.paused?'em pausa':'bora estudar?')):'pausinha ☕';
  const b=$('#ecBar'); if(b) b.style.width=Math.max(0,Math.min(100,pct*100))+'%';
  const pb=$('#ecPlay'); if(pb){ const v=run?'⏸':'▶'; if(pb.dataset.v!==v){ pb.dataset.v=v; pb.querySelector('b').textContent=v; pb.querySelector('span').textContent=run?'pausar':'começar'; } }
  const pl=$('#ecPart'); if(pl){ if(!S.partner) pl.textContent=''; else { const ps=S.games['estudo_'+S.partner]; const pt=ps&&ps.timer; const nm=(B.nameOf&&B.nameOf(S.partner)||'ela').split(' ')[0];
    if(pt&&pt.end&&!pt.paused&&pt.end>Date.now()) pl.textContent=nm+' tá '+(pt.mode==='foco'?'estudando':'no intervalo')+' agora · '+Math.ceil((pt.end-Date.now())/60000)+' min';
    else { const mm=ps&&ps.today&&ps.today[new Date().toISOString().slice(0,10)]; pl.textContent=mm?nm+' já estudou '+mm+' min hoje ✦':nm+' ainda não estudou hoje'; } } } }

/* ---------- sons (ruído gerado no aparelho) ---------- */
const NZ={ctx:null,master:null,ch:{},NB:{}}; const NCH=[['chuva','🌧️','chuva',1],['vento','💨','vento',.9],['lareira','🔥','lareira crepitando',.9],['ondas','🌊','ondas do mar',1],['grilos','🦗','grilos à noite',.12],['branco','⚪','ruído branco',.32],['marrom','🟤','ruído marrom (grave)',.9]];
function actx(){ if(!NZ.ctx){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return null; NZ.ctx=new A(); NZ.master=NZ.ctx.createGain(); NZ.master.gain.value=(CFG.vol/100)**2; NZ.master.connect(NZ.ctx.destination); } if(NZ.ctx.state==='suspended') NZ.ctx.resume(); return NZ.ctx; }
function nbuf(type){ const c=NZ.ctx, len=c.sampleRate*6, b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0); let l=0,b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0; for(let i=0;i<len;i++){ const w=Math.random()*2-1; if(type==='white') d[i]=w; else if(type==='brown'){ l=(l+.02*w)/1.02; d[i]=l*3.5; } else { b0=.99886*b0+w*.0555179; b1=.99332*b1+w*.0750759; b2=.969*b2+w*.153852; b3=.8665*b3+w*.3104856; b4=.55*b4+w*.5329522; b5=-.7616*b5-w*.016898; d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11; b6=w*.115926; } const f=Math.min(1,i/2400,(len-i)/2400); d[i]*=f; } return b; }
function nsrc(t){ const c=NZ.ctx, s=c.createBufferSource(); s.buffer=NZ.NB[t]||(NZ.NB[t]=nbuf(t)); s.loop=true; s.start(0,Math.random()*3); return s; }
function bq(type,f,q){ const b=NZ.ctx.createBiquadFilter(); b.type=type; b.frequency.value=f; if(q) b.Q.value=q; return b; }
function gn(v){ const g=NZ.ctx.createGain(); g.gain.value=v; return g; }
function chan(k){ if(NZ.ch[k]) return NZ.ch[k]; const c=NZ.ctx, out=gn(0); out.connect(NZ.master);
  if(k==='chuva'){ nsrc('white').connect(bq('highpass',900)).connect(bq('lowpass',9500)).connect(gn(.5)).connect(out); nsrc('pink').connect(bq('lowpass',1500)).connect(gn(.6)).connect(out); }
  else if(k==='vento'){ const s=nsrc('brown').connect(bq('bandpass',420,.5)); const g=gn(.6); s.connect(g); g.connect(out); const lfo=c.createOscillator(); lfo.frequency.value=.11; const lg=gn(.45); lfo.connect(lg); lg.connect(g.gain); lfo.start(); }
  else if(k==='lareira'){ nsrc('brown').connect(bq('lowpass',340)).connect(gn(.7)).connect(out); }
  else if(k==='ondas'){ const s=nsrc('brown').connect(bq('lowpass',520)); const g=gn(.5); s.connect(g); g.connect(out); const lfo=c.createOscillator(); lfo.frequency.value=.13; const lg=gn(.45); lfo.connect(lg); lg.connect(g.gain); lfo.start(); nsrc('white').connect(bq('highpass',2500)).connect(gn(.04)).connect(out); }
  else if(k==='grilos'){ [4300,4700].forEach((f,i)=>{ const o=c.createOscillator(); o.frequency.value=f; const g=gn(.5); o.connect(g); const lfo=c.createOscillator(); lfo.type='square'; lfo.frequency.value=i?6.1:5.3; const lg=gn(.5); lfo.connect(lg); lg.connect(g.gain); g.connect(out); o.start(); lfo.start(); }); }
  else if(k==='branco') nsrc('white').connect(bq('lowpass',12000)).connect(out);
  else nsrc('brown').connect(out);
  NZ.ch[k]=out; return out; }
function setNoise(k,v){ CFG.noise[k]=v; saveCfg(); const base=(NCH.find(x=>x[0]===k)||[0,0,0,1])[3]; if(v>0){ if(!actx()) return; const o=chan(k); o.gain.setTargetAtTime((v/100)**2*base,NZ.ctx.currentTime,.12); } else if(NZ.ch[k]&&NZ.ctx) NZ.ch[k].gain.setTargetAtTime(0,NZ.ctx.currentTime,.12); }
function setMaster(v){ CFG.vol=v; saveCfg(); if(NZ.master) NZ.master.gain.setTargetAtTime((v/100)**2,NZ.ctx.currentTime,.1); }
function crack(){ if(!ov) return; const lvl=CFG.noise.lareira||0; if(lvl>0&&NZ.ctx&&NZ.ctx.state==='running'){ const c=NZ.ctx, len=Math.floor(c.sampleRate*(.008+Math.random()*.03)), b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2); const s=c.createBufferSource(); s.buffer=b; const hp=bq('highpass',1400+Math.random()*2800), g=gn((lvl/100)*(.3+Math.random()*.9)); s.connect(hp); hp.connect(g); g.connect(NZ.master); s.start(); } setTimeout(crack,50+Math.random()*340); }
function noiseStart(){ if(Object.values(CFG.noise).some(v=>v>0)){ if(actx()) for(const k in CFG.noise) if(CFG.noise[k]>0) setNoise(k,CFG.noise[k]); } crack(); }
function noiseStop(){ try{ NZ.ctx&&NZ.ctx.close(); }catch(e){} NZ.ctx=null; NZ.master=null; NZ.ch={}; NZ.NB={}; }

/* ---------- música (YouTube) ---------- */
const YT={on:false,id:null,list:null,title:'',playing:false,mode:'mini'};
const PRE=[
 {k:'lofi',e:'🎧',n:'lofi',q:'lofi hip hop radio study',it:[['jfKfPfyJRdk','lofi hip hop radio · beats to relax/study'],['rUxyKA_-grg','lofi hip hop radio · beats to sleep/chill'],['P1uVV4WoAHw','lofi hip hop radio · relax / study / focus'],['PsL_rU_hlkA','lofi hip hop radio (live)']]},
 {k:'cowboy',e:'🤠',n:'cowboy / western',q:'western cowboy music relaxing',it:[['zFlioaV2isc','Western & Country Music Radio · 24/7'],['so3LhsjFSlc','Western Swing & Cowboy Classics · 24/7'],['oAdR1gNnLjg','Wild West ambience'],['pGhRFkjmFYE','Old country campfire songs'],['dPMIByKoOm4','Cozy campfire ambience']]},
 {k:'fantasia',e:'🧙',n:'fantasia / taverna',q:'medieval fantasy tavern music',it:[['UaIi7BHE0C8','Medieval tavern radio · live 24/7'],['78HUyq7o0nc','Medieval fantasy tavern music · 24/7'],['bLS17DI-d8g','Cozy fantasy tavern night · D&D ambience'],['FKW6pb50LKg','Medieval fantasy tavern vibes · study & chill'],['5MvqRqxnzgU','Celtic medieval fantasy tavern']]},
 {k:'violao',e:'🪕',n:'violão / acústico',q:'acoustic guitar instrumental study',it:[['Prjk9hV3ils','Relaxing guitar music · live 24/7'],['ZcqN5yiXZDg','Autumn coffee time · acoustic guitar live'],['c6JAn-IGX6o','Indie folk · 24/7 coffeehouse radio'],['xJ6ds_YcT6U','Acoustic guitar · deep focus & study'],['1jKpiGpNm-E','Cozy coffee shop fingerstyle guitar']]},
 {k:'guitarra',e:'🎸',n:'guitarra / blues / rock',q:'blues rock guitar instrumental focus',it:[]},
 {k:'jazz',e:'🎷',n:'jazz café',q:'jazz coffee shop study music live',it:[]},
 {k:'piano',e:'🎹',n:'piano / clássica',q:'calm piano classical study music',it:[]},
 {k:'synth',e:'🌆',n:'synthwave',q:'synthwave radio beats to chill',it:[['4xDzrJKXOOY','synthwave radio · beats to chill/game to']]},
 {k:'natal',e:'🎄',n:'natal',q:'christmas jazz fireplace cozy',it:[]}
];
let MT='achar', MCAT='lofi', FAV=[], PFAV=[];
function ytParse(u){ u=String(u||'').trim(); let id=null,list=null; try{ if(/^[\w-]{11}$/.test(u)) id=u; else { const x=new URL(/^https?:/.test(u)?u:'https://'+u); const h=x.hostname.replace(/^www\.|^m\.|^music\./,''); if(h==='youtu.be') id=x.pathname.slice(1).split('/')[0]; else if(h.includes('youtube.com')){ id=x.searchParams.get('v'); const m=x.pathname.match(/\/(live|shorts|embed)\/([\w-]{11})/); if(!id&&m) id=m[2]; } list=x.searchParams.get('list'); } }catch(e){} if(id&&!/^[\w-]{11}$/.test(id)) id=null; if(list&&!/^[\w-]+$/.test(list)) list=null; return (id||list)?{id,list}:null; }
function ytSrc(p){ const q=['autoplay=1','playsinline=1','rel=0','modestbranding=1','enablejsapi=1']; try{ if(/^https?:/.test(location.origin)) q.push('origin='+encodeURIComponent(location.origin)); }catch(e){} if(p.list) q.push('list='+p.list); else q.push('loop=1','playlist='+p.id); return 'https://www.youtube.com/embed/'+(p.id||'videoseries')+'?'+q.join('&'); }
function ytCmd(f,a){ const fr=$('#ecYT iframe'); try{ fr&&fr.contentWindow.postMessage(JSON.stringify({event:'command',func:f,args:a||[]}),'*'); }catch(e){} }
function ytPlay(p,title){ const box=$('#ecYT'); if(!box) return; YT.on=true; YT.id=p.id; YT.list=p.list; YT.title=title||''; YT.playing=true; box.innerHTML='<iframe title="música" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>'; const fr=box.querySelector('iframe'); fr.onload=()=>setTimeout(()=>ytCmd('setVolume',[CFG.yt.vol]),700); fr.src=ytSrc(p); CFG.last={id:p.id,list:p.list,title:title||''}; saveCfg(); applyCfg(); if(!title&&p.id){ fetch('https://noembed.com/embed?url='+encodeURIComponent('https://www.youtube.com/watch?v='+p.id)).then(r=>r.json()).then(j=>{ if(j&&j.title&&YT.id===p.id){ YT.title=j.title; CFG.last.title=j.title; saveCfg(); if(SH==='mus') panel(); } }).catch(()=>{}); } }
function ytStop(){ const box=$('#ecYT'); if(box) box.innerHTML=''; YT.on=false; YT.playing=false; YT.id=null; YT.list=null; applyCfg(); }
function ytToggle(){ if(!YT.on&&CFG.last){ ytPlay({id:CFG.last.id,list:CFG.last.list},CFG.last.title); return; } YT.playing=!YT.playing; ytCmd(YT.playing?'playVideo':'pauseVideo'); }
const FK=()=>'ecmusic_'+S.me;
async function favLoad(){ try{ const l=JSON.parse(localStorage.getItem('bele_ec_favs')||'null'); if(Array.isArray(l)) FAV=l; }catch(e){} try{ if(!B.sb) return; const ids=[FK()]; if(S.partner) ids.push('ecmusic_'+S.partner); const {data}=await B.sb.from('games').select('*').in('id',ids); (data||[]).forEach(r=>{ const f=(r.state&&r.state.favs)||[]; if(r.id===FK()){ if(f.length||!FAV.length) FAV=f; } else PFAV=f; }); if(SH==='mus') panel(); }catch(e){} }
function favSave(){ try{ localStorage.setItem('bele_ec_favs',JSON.stringify(FAV)); }catch(e){} try{ B.sb&&B.sb.from('games').upsert({id:FK(),state:{favs:FAV},updated_at:new Date().toISOString()}).then(()=>{},()=>{}); }catch(e){} }

/* ---------- interface ---------- */
let SH=null;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function css(){ if($('#ecCss')) return; const s=document.createElement('style'); s.id='ecCss'; s.textContent=`
#ecOv{position:fixed;inset:0;z-index:97;background:#05030a;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;--ecb:min(17vw,30vh);--ecs:1;--acc:#ff7ab8;--glass:rgba(18,11,30,.74);user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
@media(orientation:portrait){#ecOv{--ecb:min(27vw,17vh)}}
#ecCv{position:absolute;inset:0;width:100%;height:100%;z-index:1}
#ecYT{position:absolute;z-index:2;overflow:hidden;background:#000;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.55);transition:opacity .3s}
#ecYT:empty{display:none}#ecYT iframe{width:100%;height:100%;border:0;display:block}
#ecYT.m-mini{left:14px;bottom:104px;width:min(270px,46vw);aspect-ratio:16/9;z-index:4}
#ecYT.m-big{left:50%;top:46%;width:min(76vw,980px);aspect-ratio:16/9;transform:translate(-50%,-50%);z-index:6}
#ecYT.m-bg{inset:0;border-radius:0;box-shadow:none;z-index:0;pointer-events:none}
#ecYT.m-bg iframe{position:absolute;left:50%;top:50%;width:max(100vw,177.78vh);height:max(56.25vw,100vh);transform:translate(-50%,-50%)}
#ecYT.m-hid{left:-9999px;top:0;width:240px;aspect-ratio:16/9}
#ecOv .ecT{position:absolute;z-index:3;top:9vh;pointer-events:none;color:var(--ecfg);text-align:center;max-width:94vw}
#ecOv .ecT[data-p=esq]{left:4vw}#ecOv .ecT[data-p=centro]{left:50%;transform:translateX(-50%)}#ecOv .ecT[data-p=dir]{right:4vw}#ecOv .ecT[data-p=topo]{left:50%;transform:translateX(-50%);top:3vh}
#ecOv .ecN{font-size:calc(var(--ecb)*var(--ecs));line-height:1;display:flex;justify-content:center;align-items:center;min-height:.9em}
#ecOv .tx{display:inline-flex;align-items:center;text-shadow:0 .035em 0 var(--ecsh),0 .07em 0 var(--ecsh),0 0 .5em rgba(0,0,0,.45)}
#ecOv .tx.m-digital{font:800 1em/1 ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-variant-numeric:tabular-nums;letter-spacing:.02em}
#ecOv .tx.m-serif{font:400 1.05em/1 "Playfair Display",Georgia,"Times New Roman",serif;font-variant-numeric:lining-nums tabular-nums;letter-spacing:.03em;font-style:italic}
#ecOv .tx.m-redondo{font:800 1em/1 ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold","Nunito",system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.02em;text-shadow:0 .04em 0 var(--ecsh),0 .08em .04em var(--ecsh),0 0 .6em rgba(0,0,0,.4)}
#ecOv .ecd{height:.82em;width:auto;margin:0 .018em;overflow:visible}#ecOv .ecd.ecc{margin:0 .01em}
#ecOv .lcd{transform:skewX(-6deg);filter:drop-shadow(0 .03em 0 var(--ecsh)) drop-shadow(0 0 .09em currentColor)}
#ecOv .pxl .ecd{height:.78em;margin:0 .03em}#ecOv .pxl{filter:drop-shadow(0 .02em .03em rgba(0,0,0,.4))}
#ecOv .flp{gap:.06em}#ecOv .fl{font:800 .8em/1 ui-monospace,Menlo,Consolas,monospace;font-style:normal;width:.66em;height:1.02em;display:flex;align-items:center;justify-content:center;border-radius:.1em;background:linear-gradient(#2a2430 0 49%,#16121c 50% 100%);color:var(--ecfg);position:relative;box-shadow:0 .05em .14em rgba(0,0,0,.55),inset 0 0 0 .012em rgba(255,255,255,.12);text-shadow:none}
#ecOv .fl:after{content:"";position:absolute;left:0;right:0;top:50%;height:.014em;background:rgba(0,0,0,.7)}#ecOv .ecfc{font:800 .7em/1 monospace;font-style:normal;padding:0 .04em}
#ecOv .ring{position:relative;width:1.35em;height:1.35em;display:inline-flex;align-items:center;justify-content:center}#ecOv .ring svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 .02em .04em rgba(0,0,0,.5))}
#ecOv .ring b{font:800 .34em/1 ui-monospace,Menlo,Consolas,monospace;position:relative;text-shadow:0 .05em 0 var(--ecsh),0 0 .5em rgba(0,0,0,.45)}
#ecOv .ecM{font:700 min(3.6vw,4.6vh)/1.2 system-ui,sans-serif;margin-top:.5em;opacity:.95;text-shadow:0 2px 0 var(--ecsh),0 0 14px rgba(0,0,0,.45)}
#ecOv .ecB{width:min(42vw,520px);height:11px;margin:1.8vh auto 0;border:2.5px solid var(--ecsh);background:rgba(0,0,0,.35);border-radius:8px;overflow:hidden}
#ecOv .ecB i{display:block;height:100%;width:0;background:var(--ecbar);transition:width .5s linear}
#ecOv .ecP{margin-top:1.4vh;font:600 min(2.7vw,2.6vh)/1.2 system-ui,sans-serif;opacity:.92;text-shadow:0 1px 8px rgba(0,0,0,.6)}
#ecOv.nobar .ecB{display:none}#ecOv.nost .ecM,#ecOv.nost .ecP{display:none}
@media(max-width:700px){#ecOv .ecT{top:6vh}#ecOv .ecB{width:70vw}#ecOv .ecM{font-size:4.4vw}#ecOv .ecP{font-size:3.2vw}}
.ecDock{position:absolute;z-index:10;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;gap:4px;padding:7px;border-radius:24px;background:var(--glass);backdrop-filter:blur(18px) saturate(1.4);-webkit-backdrop-filter:blur(18px) saturate(1.4);border:1px solid rgba(255,255,255,.16);box-shadow:0 14px 44px rgba(0,0,0,.5);max-width:calc(100vw - 16px);overflow-x:auto;scrollbar-width:none;transition:opacity .4s}
.ecDock::-webkit-scrollbar{display:none}
.ecDock button{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:58px;padding:7px 9px 6px;border-radius:17px;border:0;background:transparent;color:#fff;font:600 11px/1 system-ui,sans-serif;cursor:pointer;transition:background .2s,transform .15s}
.ecDock button b{font-size:21px;line-height:1;font-weight:400}.ecDock button:hover{background:rgba(255,255,255,.1)}.ecDock button:active{transform:scale(.94)}
.ecDock button[aria-pressed=true]{background:rgba(255,122,184,.26);box-shadow:inset 0 0 0 1.5px var(--acc)}
.ecDock .go{background:linear-gradient(135deg,#ff86bf,#ff4f93);box-shadow:0 4px 14px rgba(255,79,147,.45)}.ecDock .sep{flex:0 0 1px;background:rgba(255,255,255,.16);margin:6px 4px}
.ecBk{position:absolute;z-index:10;left:14px;top:calc(env(safe-area-inset-top,0px) + 12px);transition:opacity .4s}.ecBk button{font:700 15px system-ui,sans-serif;padding:10px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:var(--glass);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff;cursor:pointer}.ecBk button:hover{background:rgba(255,122,184,.4)}
.ecSheet .stp{display:flex;gap:8px;align-items:center}.ecSheet .stp button{flex:0 0 auto;min-width:46px;height:46px;border-radius:14px;border:0;background:rgba(255,255,255,.12);color:#fff;font:700 16px system-ui;cursor:pointer}.ecSheet .stp label{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;background:rgba(0,0,0,.35);border-radius:14px;height:46px;border:1.5px solid rgba(255,255,255,.2)}.ecSheet .stp input{width:64px;background:transparent;border:0;color:#fff;font:700 24px ui-monospace,Menlo,monospace;text-align:center;outline:none;-moz-appearance:textfield}.ecSheet .stp input::-webkit-outer-spin-button,.ecSheet .stp input::-webkit-inner-spin-button{-webkit-appearance:none}.ecSheet .stp span{font:600 12px system-ui;opacity:.7}
.ecX{position:absolute;z-index:10;right:14px;top:calc(env(safe-area-inset-top,0px) + 12px);display:flex;gap:8px;transition:opacity .4s}
.ecX button{font:600 14px system-ui,sans-serif;padding:9px 13px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:var(--glass);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff;cursor:pointer}.ecX button:hover{background:rgba(255,122,184,.4)}
#ecOv.idle:not(.ecopen) .ecDock,#ecOv.idle:not(.ecopen) .ecX,#ecOv.idle:not(.ecopen) .ecBk{opacity:0}#ecOv.idle:not(.ecopen){cursor:none}
.ecSheet{position:absolute;z-index:11;right:16px;top:64px;bottom:104px;width:min(410px,calc(100vw - 32px));display:none;flex-direction:column;border-radius:22px;background:var(--glass);backdrop-filter:blur(22px) saturate(1.4);-webkit-backdrop-filter:blur(22px) saturate(1.4);border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 60px rgba(0,0,0,.55);overflow:hidden}
#ecOv.ecopen .ecSheet{display:flex}
.ecSheet header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 8px;font:700 16px system-ui}.ecSheet header button{border:0;background:rgba(255,255,255,.12);color:#fff;width:32px;height:32px;border-radius:50%;font-size:15px;cursor:pointer}
.ecSheet .bd{padding:4px 16px 18px;overflow-y:auto;-webkit-overflow-scrolling:touch;flex:1;user-select:text;-webkit-user-select:text}
.ecSheet h4{margin:16px 0 8px;font:700 11px system-ui;letter-spacing:.09em;text-transform:uppercase;opacity:.65}
.ecSheet .tg{display:grid;grid-template-columns:repeat(2,1fr);gap:9px}
.ecSheet .tt{border:0;padding:0;background:rgba(255,255,255,.07);border-radius:13px;overflow:hidden;color:#fff;cursor:pointer;text-align:left;font:600 12px/1.2 system-ui;box-shadow:inset 0 0 0 1.5px transparent;transition:transform .15s,box-shadow .2s}
.ecSheet .tt canvas{display:block;width:100%;aspect-ratio:16/9;background:#150c1e}.ecSheet .tt span{display:block;padding:7px 9px 8px}.ecSheet .tt:hover{transform:translateY(-1px)}
.ecSheet .tt[aria-pressed=true]{box-shadow:inset 0 0 0 2.5px var(--acc),0 0 0 1px rgba(255,122,184,.4)}
.ecSheet .chs{display:flex;flex-wrap:wrap;gap:7px}.ecSheet .chs button,.ecSheet .btn2{border:0;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.1);color:#fff;font:600 13px system-ui;cursor:pointer;text-decoration:none;display:inline-block}
.ecSheet .chs button[aria-pressed=true]{background:var(--acc);color:#2a0a18}.ecSheet .btn2.hot{background:linear-gradient(135deg,#ff86bf,#ff4f93)}
.ecSheet .rg{display:block;margin:10px 0}.ecSheet .rg span{display:flex;justify-content:space-between;font:600 13px system-ui;margin-bottom:6px}.ecSheet input[type=range]{width:100%;accent-color:var(--acc);height:26px}
.ecSheet .sw{display:flex;gap:9px;flex-wrap:wrap}.ecSheet .sw button{width:30px;height:30px;border-radius:50%;border:2px solid rgba(255,255,255,.35);cursor:pointer;padding:0}.ecSheet .sw button[aria-pressed=true]{outline:3px solid var(--acc);outline-offset:2px}
.ecSheet .tog{display:flex;justify-content:space-between;align-items:center;padding:9px 0;font:600 14px system-ui;border-bottom:1px solid rgba(255,255,255,.08)}.ecSheet .tog button{width:46px;height:26px;border-radius:999px;border:0;background:rgba(255,255,255,.2);position:relative;cursor:pointer}.ecSheet .tog button:after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .2s}.ecSheet .tog button[aria-pressed=true]{background:var(--acc)}.ecSheet .tog button[aria-pressed=true]:after{left:23px}
.ecSheet .mclk{display:grid;grid-template-columns:repeat(2,1fr);gap:9px}.ecSheet .mclk .tt{display:flex;flex-direction:column}.ecSheet .mclk .pv{height:64px;display:flex;align-items:center;justify-content:center;font-size:36px;background:#150c1e;color:var(--ecfg);overflow:hidden}
.ecSheet .np{background:linear-gradient(135deg,rgba(255,122,184,.28),rgba(120,90,255,.22));border-radius:16px;padding:12px;margin:2px 0 6px}.ecSheet .np b{display:block;font:700 14px/1.25 system-ui;margin-bottom:8px}.ecSheet .np .row{display:flex;gap:8px;align-items:center}
.ecSheet .trk{display:flex;gap:8px;align-items:center;padding:10px 12px;margin:6px 0;border-radius:13px;background:rgba(255,255,255,.07);font:600 13px/1.25 system-ui}.ecSheet .trk>button.pl{flex:0 0 auto;width:34px;height:34px;border-radius:50%;border:0;background:var(--acc);color:#2a0a18;font-size:14px;cursor:pointer}.ecSheet .trk span{flex:1;min-width:0}.ecSheet .trk .mi{border:0;background:transparent;color:#fff;opacity:.7;font-size:16px;cursor:pointer;padding:6px;text-decoration:none}
.ecSheet input[type=text]{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1.5px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);color:#fff;font:16px system-ui;user-select:text;-webkit-user-select:text}
.ecSheet .hint{font:500 12px/1.4 system-ui;opacity:.7;margin:8px 0}
@media(max-width:700px){.ecSheet{left:8px;right:8px;width:auto;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);max-height:58vh}#ecYT.m-mini{bottom:auto;top:12px;left:12px;width:40vw}.ecDock button{min-width:52px}}
`; document.head.append(s); }

const THUMB={}; let thQ=null;
function thumbBuild(th){ const c=document.createElement('canvas'); c.width=224; c.height=126; const g=c.getContext('2d'); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='medium'; try{
  if(th.t==='px'){ if(!BG[th.id]) BG[th.id]=MK[th.id](); g.imageSmoothingEnabled=false; g.drawImage(BG[th.id],0,0,224,126); }
  else if(th.t==='hd'){ if(!HDB[th.id]) HDB[th.id]=HDF[th.id][0](); g.drawImage(HDB[th.id],0,0,224,126); }
  else { const v=CUS.img; if(v){ const sc=Math.max(224/v.width,126/v.height); g.drawImage(v,(224-v.width*sc)/2,(126-v.height*sc)/2,v.width*sc,v.height*sc); } else { const gr=g.createLinearGradient(0,0,224,126); gr.addColorStop(0,'#3a1a4a'); gr.addColorStop(1,'#12204a'); g.fillStyle=gr; g.fillRect(0,0,224,126); g.fillStyle='#fff'; g.font='34px system-ui'; g.textAlign='center'; g.fillText('📷',112,76); } } }catch(e){} return c; }
function thumbsFill(){ if(thQ) clearTimeout(thQ); const todo=[...document.querySelectorAll('#ecSheet canvas[data-th]:not([data-ok])')]; const one=()=>{ const cnv=todo.shift(); if(!cnv||!ov||SH!=='cena'){ thQ=null; return; } const id=cnv.dataset.th; if(!document.body.contains(cnv)){ one(); return; } const th=THS.find(x=>x.id===id); if(!THUMB[id]||id==='meu') THUMB[id]=thumbBuild(th); cnv.getContext('2d').drawImage(THUMB[id],0,0); cnv.dataset.ok=1; thQ=setTimeout(one,40); }; thQ=setTimeout(one,30); }
const chip=(k,v,l,on)=>'<button type="button" data-ec="'+k+'" data-v="'+esc(v)+'" aria-pressed="'+(!!on)+'">'+l+'</button>';
const rg=(path,l,min,max,step,val,suf)=>'<label class="rg"><span>'+l+'<b>'+val+(suf||'%')+'</b></span><input type="range" data-rg="'+path+'" data-suf="'+(suf||'%')+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>';
const tog=(k,l,on)=>'<div class="tog">'+l+'<button type="button" data-ec="tog" data-v="'+k+'" aria-pressed="'+(!!on)+'" aria-label="'+esc(l)+'"></button></div>';
function panel(){ const sh=$('#ecSheet'); if(!sh||!ov) return; ov.classList.toggle('ecopen',!!SH); document.querySelectorAll('.ecDock [data-ec=sh]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===SH))); if(!SH) return;
  const titles={tmp:'⏳ tempo',cena:'🎨 cenário',rel:'⏱️ relógio',nos:'👯 nós duas',mus:'🎵 música',som:'🔊 sons de fundo'}; let h='';
  if(SH==='tmp'){ const E=window.BeleEstudo, T=E?E.timer():{len:25,brk:5,run:false}; const nb=(k,l,min,max,val,chips)=>'<h4>'+l+'</h4><div class="stp"><button type="button" data-ec="stp" data-k="'+k+'" data-v="-5" aria-label="menos 5">−5</button><button type="button" data-ec="stp" data-k="'+k+'" data-v="-1" aria-label="menos 1">−</button><label><input type="number" inputmode="numeric" id="ec_'+k+'" data-nb="'+k+'" min="'+min+'" max="'+max+'" value="'+val+'"><span>min</span></label><button type="button" data-ec="stp" data-k="'+k+'" data-v="1" aria-label="mais 1">+</button><button type="button" data-ec="stp" data-k="'+k+'" data-v="5" aria-label="mais 5">+5</button></div><div class="chs" style="margin-top:10px">'+chips.map(c=>chip('tm'+k,c,c+' min',val===c)).join('')+'</div>';
    h=(E?'':'<p class="hint">abre o escritório primeiro pra eu carregar o timer.</p>')+nb('len','tempo de foco',1,300,T.len,[10,15,25,30,45,50,60,90,120])+nb('brk','tempo da pausa',1,120,T.brk,[3,5,10,15,20,30])+'<div class="chs" style="margin-top:16px"><button type="button" data-ec="tmreset">↺ aplicar e zerar o timer agora</button></div><p class="hint">'+(T.run?'o timer está rodando: o novo tempo vale a partir da próxima rodada (ou aperta “aplicar e zerar”).':'o novo tempo já vale quando você apertar começar.')+' o que você escolhe aqui fica salvo pras duas.</p>'; }
  if(SH==='cena'){ const grp=(t,ty)=>'<h4>'+t+'</h4><div class="tg">'+THS.filter(x=>x.t===ty).map(x=>'<button type="button" class="tt" data-ec="theme" data-v="'+x.id+'" aria-pressed="'+(CFG.theme===x.id)+'"><canvas data-th="'+x.id+'" width="224" height="126"></canvas><span>'+x.nm+'</span></button>').join('')+'</div>';
    h=grp('HD realista (desenhado por código)','hd')+grp('pixel art caprichado','px')+'<h4>seu próprio fundo</h4><div class="tg">'+THS.filter(x=>x.t==='my').map(x=>'<button type="button" class="tt" data-ec="theme" data-v="'+x.id+'" aria-pressed="'+(CFG.theme===x.id)+'"><canvas data-th="'+x.id+'" width="224" height="126"></canvas><span>'+x.nm+'</span></button>').join('')+'</div><div class="chs" style="margin-top:10px"><button type="button" data-ec="pickbg">📷 escolher foto ou vídeo</button>'+(CUS.img||CUS.vid?'<button type="button" data-ec="clearbg">🗑 tirar</button>':'')+'</div>'+tog('lite','modo leve (se o seu computador estiver lento)',PERF.lite)+'<p class="hint">dica: a música do YouTube também pode virar o fundo (aba 🎵 → modo “fundo”), igual os vídeos de study with me ✨</p>'; }
  if(SH==='rel'){ h='<h4>modelo</h4><div class="mclk">'+MODELS.map(([k,l])=>'<button type="button" class="tt" data-ec="clkm" data-v="'+k+'" aria-pressed="'+(CFG.clk.m===k)+'"><div class="pv">'+clockHtml('25:00',k,.62)+'</div><span>'+l+'</span></button>').join('')+'</div>'
    +'<h4>tamanho e lugar</h4>'+rg('clk.s','tamanho',40,200,5,CFG.clk.s)+'<div class="chs">'+[['auto','automático'],['esq','esquerda'],['centro','centro'],['dir','direita'],['topo','no topo']].map(([k,l])=>chip('clkp',k,l,CFG.clk.p===k)).join('')+'</div>'
    +'<h4>cor</h4><div class="sw"><button type="button" data-ec="clkc" data-v="" style="background:conic-gradient(#ffd9a0,#ff8fc0,#8fd0ff,#9af0b0,#ffd9a0)" aria-pressed="'+(!CFG.clk.c)+'" aria-label="cor do cenário"></button>'+['#ffffff','#ffd9a0','#ff9ec8','#8fd8ff','#9af0b8','#d8b8ff','#ffe066'].map(c=>'<button type="button" data-ec="clkc" data-v="'+c+'" style="background:'+c+'" aria-pressed="'+(CFG.clk.c===c)+'"></button>').join('')+'</div>'
    +'<h4>mostrar</h4>'+tog('bar','barra de progresso',CFG.clk.bar)+tog('st','frase e status da Lê',CFG.clk.st); }
  if(SH==='nos'){ h='<h4>quem aparece</h4><div class="chs">'+[['ambas','as duas'],['eu','só eu'],['ela','só ela']].map(([k,l])=>chip('chw',k,l,CFG.ch.who===k)).join('')+'</div>'+'<h4>tamanho e lugar</h4>'+rg('ch.s','tamanho das bonecas',50,180,5,CFG.ch.s)+'<div class="chs">'+[['esq','esquerda'],['centro','centro'],['dir','direita']].map(([k,l])=>chip('chp',k,l,CFG.ch.p===k)).join('')+'</div>'+'<h4>extras</h4>'+tog('nm','mostrar nomes',CFG.ch.nm)+'<p class="hint">elas usam o visual que vocês montaram no closet, lendo um livrinho ✦</p>'; }
  if(SH==='som'){ h='<p class="hint">sons gerados no próprio aparelho (não precisa de internet). misture à vontade — dá pra usar junto com a música.</p>'+rg('vol','volume geral dos sons',0,100,1,CFG.vol)+'<h4>ambiente</h4>'+NCH.map(([k,e,l])=>rg('noise.'+k,e+' '+l,0,100,1,CFG.noise[k]||0)).join('')+'<div class="chs" style="margin-top:12px"><button type="button" data-ec="mixrain">🌧️ chuva + lareira</button><button type="button" data-ec="mixsea">🌊 mar + vento</button><button type="button" data-ec="mixnight">🦗 noite + grilos</button><button type="button" data-ec="mixoff">🔇 zerar tudo</button></div>'; }
  if(SH==='mus'){ const np=YT.on||CFG.last;
    h='<div class="np"><b>'+(np?esc(YT.title||(CFG.last&&CFG.last.title)||'tocando…'):'nada tocando ainda')+'</b><div class="row">'+(np?'<button type="button" class="btn2 hot" data-ec="ytt">'+(YT.on&&YT.playing?'⏸ pausar':'▶ '+(YT.on?'continuar':'retomar'))+'</button>':'<span class="hint" style="margin:0">escolhe um estilo abaixo ou cola um link 🔗</span>')+(YT.on?'<button type="button" class="btn2" data-ec="yts">⏹ parar</button>':'')+(YT.on&&YT.id?'<button type="button" class="btn2" data-ec="favadd">⭐ salvar</button>':'')+'</div></div>'
     +rg('yt.vol','volume da música',0,100,1,CFG.yt.vol)+'<h4>onde mostrar o vídeo</h4><div class="chs">'+[['mini','miniatura'],['big','grande'],['bg','como fundo'],['hid','só áudio']].map(([k,l])=>chip('ytm',k,l,CFG.yt.mode===k)).join('')+'</div>'
     +'<div class="chs" style="margin:14px 0 4px">'+[['achar','🔎 achar'],['fav','⭐ favoritas'],['link','🔗 colar link']].map(([k,l])=>chip('mt',k,l,MT===k)).join('')+'</div>';
    if(MT==='achar'){ const c=PRE.find(x=>x.k===MCAT)||PRE[0]; h+='<h4>estilo</h4><div class="chs">'+PRE.map(x=>chip('mcat',x.k,x.e+' '+x.n,MCAT===x.k)).join('')+'</div><h4>'+c.e+' '+c.n+'</h4>'+(c.it.length?c.it.map(([id,t])=>'<div class="trk"><button type="button" class="pl" data-ec="ytp" data-id="'+id+'" data-t="'+esc(t)+'">▶</button><span>'+esc(t)+'</span><a class="mi" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+id+'" title="abrir no YouTube">↗</a></div>').join(''):'<p class="hint">ainda não tenho uma sugestão fixa pra esse estilo — toca em “procurar no YouTube”, escolhe o que gostar, copia o link e cola na aba 🔗.</p>')
       +'<div class="chs" style="margin-top:12px"><a class="btn2 hot" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query='+encodeURIComponent(c.q)+'">🔎 procurar no YouTube</a></div><p class="hint">se algum vídeo não tocar aqui, o dono bloqueou — usa o ↗ pra abrir no YouTube ou escolhe outro.</p>'; }
    if(MT==='fav'){ const row=(a,mine)=>a.map((f,i)=>'<div class="trk"><button type="button" class="pl" data-ec="ytp" data-id="'+(f.id||'')+'" data-l="'+(f.list||'')+'" data-t="'+esc(f.title||'')+'">▶</button><span>'+esc(f.title||'sem nome')+'</span>'+(mine?'<button type="button" class="mi" data-ec="favdel" data-i="'+i+'" title="tirar">🗑</button>':'<button type="button" class="mi" data-ec="favcopy" data-i="'+i+'" title="salvar nas minhas">⭐</button>')+'</div>').join('');
       h+='<h4>minhas favoritas</h4>'+(FAV.length?row(FAV,1):'<p class="hint">nada ainda. toca algo e aperta ⭐ salvar.</p>')+(S.partner?'<h4>favoritas de '+esc((B.nameOf&&B.nameOf(S.partner)||'ela').split(' ')[0])+'</h4>'+(PFAV.length?row(PFAV,0):'<p class="hint">ela ainda não salvou nenhuma.</p>'):''); }
    if(MT==='link'){ h+='<h4>cole um link do YouTube</h4><input type="text" id="ecLink" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://www.youtube.com/watch?v=…"><div class="chs" style="margin-top:10px"><button type="button" class="btn2 hot" data-ec="linkgo">▶ tocar</button><button type="button" class="btn2" data-ec="linkpaste">📋 colar</button></div><p class="hint">funciona com vídeo, live e playlist (link com “list=”). dica: no YouTube toque em compartilhar → copiar link.</p>'; } }
  sh.querySelector('.ttl').textContent=titles[SH]; sh.querySelector('.bd').innerHTML=h;
  if(SH==='cena'){ sh.querySelectorAll('canvas[data-th]').forEach(c=>{ const id=c.dataset.th; if(THUMB[id]&&id!=='meu'){ c.getContext('2d').drawImage(THUMB[id],0,0); c.dataset.ok=1; } else { const g=c.getContext('2d'); g.fillStyle='#22142e'; g.fillRect(0,0,224,126); } }); thumbsFill(); } }
function applyCfg(){ if(!ov) return; const th=TH(); ov.style.setProperty('--ecfg',CFG.clk.c||th.fg); ov.style.setProperty('--ecsh',th.sh); ov.style.setProperty('--ecbar',th.bar); ov.style.setProperty('--ecs',CFG.clk.s/100);
  const T=$('#ecT'); if(T) T.dataset.p=CFG.clk.p==='auto'?(ph()?'centro':'esq'):CFG.clk.p; ov.classList.toggle('nobar',!CFG.clk.bar); ov.classList.toggle('nost',!CFG.clk.st);
  const y=$('#ecYT'); if(y){ YT.mode=CFG.yt.mode; y.className='m-'+CFG.yt.mode; }
  const v=CUS.vid; if(v){ v.style.display='none'; } lastKey=''; }
function setPath(path,val){ const p=path.split('.'); let o=CFG; for(let i=0;i<p.length-1;i++) o=o[p[i]]; o[p[p.length-1]]=val; }
function poke(){ if(!ov) return; ov.classList.remove('idle'); clearTimeout(hideT); hideT=setTimeout(()=>{ if(ov) ov.classList.add('idle'); },4500); }
function click(which){ const bs=[...document.querySelectorAll('#escritorio-body .cpanel .row .btn')]; const b=which==='play'?bs[0]:bs[1]; if(b) b.click(); }
function onKey(e){ if(!ov) return; const typing=e.target&&/INPUT|TEXTAREA/.test(e.target.tagName); if(e.key==='Escape'){ if(SH){ SH=null; panel(); } else close(); } else if(e.key===' '&&!typing){ e.preventDefault(); click('play'); } poke(); }
function pickBg(){ let i=$('#ecFile'); if(!i){ i=document.createElement('input'); i.type='file'; i.id='ecFile'; i.accept='image/*,video/*'; i.style.display='none'; i.onchange=()=>{ const f=i.files&&i.files[0]; if(!f) return; if(/^video/.test(f.type)){ const v=document.createElement('video'); v.src=URL.createObjectURL(f); v.loop=true; v.muted=true; v.playsInline=true; v.autoplay=true; v.play().catch(()=>{}); CUS.vid=v; CFG.theme='meu'; toast('vídeo carregado (vale só até fechar)'); } else { const im=new Image(); im.onload=()=>{ const sc=Math.min(1,1600/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*sc); c.height=Math.round(im.height*sc); c.getContext('2d').drawImage(im,0,0,c.width,c.height); const d=c.toDataURL('image/jpeg',.82); try{ localStorage.setItem('bele_ec_bg',d); }catch(e){ toast('foto grande demais pra guardar, vale só agora'); } const i2=new Image(); i2.onload=()=>{ CUS.img=i2; CUS.vid=null; CFG.theme='meu'; saveCfg(); applyCfg(); panel(); }; i2.src=d; }; im.src=URL.createObjectURL(f); } saveCfg(); applyCfg(); panel(); i.value=''; }; document.body.append(i); } i.click(); }
function open(){ if(ov) return; try{ open1(); }catch(e){ console.error('[modo cena]',e); try{ close(); }catch(_){} toast('não consegui abrir o modo cena, tenta de novo'); } }
function open1(){ css(); favLoad(); ov=el('div'); ov.id='ecOv';
  const dock=(k,i,l)=>'<button type="button" data-ec="sh" data-v="'+k+'" aria-pressed="false"><b>'+i+'</b>'+l+'</button>';
  ov.innerHTML='<canvas id="ecCv"></canvas><div id="ecYT" class="m-mini"></div><div class="ecT" id="ecT" data-p="esq"><div class="ecN" id="ecNum"></div><div class="ecM" id="ecMode"></div><div class="ecB"><i id="ecBar"></i></div><div class="ecP" id="ecPart"></div></div>'
   +'<div class="ecBk"><button type="button" data-ec="back">‹ voltar</button></div><div class="ecX"><button type="button" data-ec="fs">⛶ tela cheia</button><button type="button" data-ec="x">✕ sair</button></div>'
   +'<div class="ecSheet" id="ecSheet"><header><span class="ttl"></span><button type="button" data-ec="closesh" aria-label="fechar">✕</button></header><div class="bd"></div></div>'
   +'<div class="ecDock"><button type="button" class="go" id="ecPlay" data-ec="play" data-v="▶"><b>▶</b><span>começar</span></button><button type="button" data-ec="reset"><b>↺</b>zerar</button><i class="sep"></i>'+dock('tmp','⏳','tempo')+dock('cena','🎨','cenário')+dock('rel','⏱️','relógio')+dock('nos','👯','nós duas')+dock('mus','🎵','música')+dock('som','🔊','sons')+'</div>';
  document.body.append(ov); document.documentElement.style.overflow='hidden'; applyCfg(); poke();
  try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(l=>{ wl=l; }).catch(()=>{}); }catch(e){}
  ov.addEventListener('click',e=>{ const t=e.target.closest('[data-ec]'); if(!t){ poke(); return; } const k=t.dataset.ec, v=t.dataset.v;
    if(k==='x') close(); else if(k==='play') click('play'); else if(k==='reset') click('reset');
    else if(k==='back'){ close(); } else if(k==='stp'){ const E=window.BeleEstudo; if(E){ const T=E.timer(), key=t.dataset.k, cur=T[key], nv=Math.max(1,Math.min(key==='len'?300:120,cur+(+v))); E.set({[key]:nv}); panel(); } } else if(k==='tmlen'||k==='tmbrk'){ const E=window.BeleEstudo; if(E){ E.set({[k==='tmlen'?'len':'brk']:+v}); panel(); } } else if(k==='tmreset'){ const E=window.BeleEstudo; if(E){ E.set({reset:1}); toast('timer zerado com o novo tempo'); panel(); } }
    else if(k==='sh'){ SH=SH===v?null:v; panel(); } else if(k==='closesh'){ SH=null; panel(); }
    else if(k==='fs'){ try{ if(document.fullscreenElement) document.exitFullscreen(); else (ov.requestFullscreen||ov.webkitRequestFullscreen).call(ov); }catch(err){ toast('seu navegador não deixou entrar em tela cheia'); } }
    else if(k==='theme'){ CFG.theme=v; saveCfg(); applyCfg(); panel(); } else if(k==='pickbg') pickBg(); else if(k==='clearbg'){ CUS.img=null; CUS.vid=null; try{ localStorage.removeItem('bele_ec_bg'); }catch(e){} if(CFG.theme==='meu') CFG.theme='outono'; saveCfg(); applyCfg(); panel(); }
    else if(k==='clkm'){ CFG.clk.m=v; saveCfg(); lastKey=''; panel(); } else if(k==='clkp'){ CFG.clk.p=v; saveCfg(); applyCfg(); panel(); } else if(k==='clkc'){ CFG.clk.c=v; saveCfg(); applyCfg(); panel(); }
    else if(k==='chw'){ CFG.ch.who=v; saveCfg(); panel(); } else if(k==='chp'){ CFG.ch.p=v; saveCfg(); panel(); }
    else if(k==='tog'){ if(v==='lite'){ PERF.lite=!PERF.lite; PERF.q=PERF.lite?.6:1; PERF.fps=PERF.lite?60:40; PERF.n=0; PERF.ema=16; try{ localStorage.setItem('bele_ec_lite',PERF.lite?'1':'0'); }catch(e){} } else if(v==='nm') CFG.ch.nm=CFG.ch.nm?0:1; else CFG.clk[v]=CFG.clk[v]?0:1; saveCfg(); applyCfg(); panel(); }
    else if(k==='mixrain'||k==='mixsea'||k==='mixnight'||k==='mixoff'){ const mix={mixrain:{chuva:60,lareira:35},mixsea:{ondas:60,vento:30},mixnight:{grilos:50,vento:15},mixoff:{}}[k]; NCH.forEach(([n])=>setNoise(n,mix[n]||0)); panel(); }
    else if(k==='ytm'){ CFG.yt.mode=v; saveCfg(); applyCfg(); panel(); } else if(k==='mt'){ MT=v; panel(); } else if(k==='mcat'){ MCAT=v; panel(); }
    else if(k==='ytp'){ const id=t.dataset.id, l=t.dataset.l; ytPlay({id:id||null,list:l||null},t.dataset.t); panel(); } else if(k==='ytt'){ ytToggle(); panel(); } else if(k==='yts'){ ytStop(); panel(); }
    else if(k==='favadd'){ if(YT.id||YT.list){ if(!FAV.find(f=>f.id===YT.id&&f.list===YT.list)){ FAV.unshift({id:YT.id,list:YT.list,title:YT.title||'minha música'}); favSave(); toast('salvei nas favoritas ⭐'); } else toast('já tá nas favoritas'); } }
    else if(k==='favdel'){ FAV.splice(+t.dataset.i,1); favSave(); panel(); } else if(k==='favcopy'){ const f=PFAV[+t.dataset.i]; if(f&&!FAV.find(x=>x.id===f.id&&x.list===f.list)){ FAV.unshift(f); favSave(); toast('salvei nas suas ⭐'); panel(); } }
    else if(k==='linkgo'){ const p=ytParse(($('#ecLink')||{}).value); if(!p) return toast('esse link não parece ser do YouTube'); ytPlay(p,''); MT='achar'; panel(); }
    else if(k==='linkpaste'){ try{ navigator.clipboard.readText().then(x=>{ const i=$('#ecLink'); if(i){ i.value=x; if(ytParse(x)){ ytPlay(ytParse(x),''); MT='achar'; panel(); } else toast('não achei um link do YouTube na área de transferência'); } }).catch(()=>toast('cola manualmente no campo (segura o dedo)')); }catch(err){ toast('cola manualmente no campo'); } }
    poke(); });
  ov.addEventListener('input',e=>{ const r=e.target.closest&&e.target.closest('[data-rg]'); if(!r) return; const p=r.dataset.rg, v=+r.value; r.parentNode.querySelector('b').textContent=v+(r.dataset.suf||'');
    if(p==='vol') setMaster(v); else if(p.startsWith('noise.')) setNoise(p.slice(6),v); else if(p==='yt.vol'){ CFG.yt.vol=v; saveCfg(); ytCmd('setVolume',[v]); } else { setPath(p,v); saveCfg(); applyCfg(); } poke(); });
  ov.addEventListener('change',e=>{ const n=e.target.closest&&e.target.closest('[data-nb]'); if(!n) return; const E=window.BeleEstudo; if(E){ E.set({[n.dataset.nb]:+n.value}); panel(); } });
  ov.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.nb){ e.target.blur(); } if(e.key==='Enter'&&e.target.id==='ecLink'){ const p=ytParse(e.target.value); if(p){ ytPlay(p,''); MT='achar'; panel(); } } });
  ov.addEventListener('mousemove',poke); ov.addEventListener('touchstart',poke,{passive:true}); document.addEventListener('keydown',onKey);
  noiseStart(); last=0; cancelAnimationFrame(raf); raf=requestAnimationFrame(frame); }
function close(){ if(!ov) return; cancelAnimationFrame(raf); clearTimeout(hideT); document.removeEventListener('keydown',onKey); try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){} try{ wl&&wl.release(); }catch(e){} wl=null; noiseStop(); YT.on=false; YT.playing=false; ov.remove(); ov=null; SH=null; document.documentElement.style.overflow=''; document.title='BELE'; }
window.BeleTimerScene={open,close,cfg:()=>CFG,set:id=>{ CFG.theme=id; applyCfg(); },sh:k=>{ SH=k; panel(); },redraw:applyCfg};

/* botão dentro da aba timer */
new MutationObserver(()=>{ const m=document.getElementById('tMode'); if(m&&!document.getElementById('ecBtn')){ const b=document.createElement('button'); b.id='ecBtn'; b.type='button'; b.className='btn hot block'; b.style.cssText='margin:4px 0 12px'; b.textContent='🖥️ modo cena · cenários, música e sons'; b.onclick=open; m.parentNode.insertBefore(b,m.nextSibling); } }).observe(document.documentElement,{childList:true,subtree:true});
})();
