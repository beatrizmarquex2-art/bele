/* ======== BELE · avatar-scenes: cenários novos em pixel art (largura livre: serve pro avatar sozinho e pra foto com amigos) ========
   cada cenário é uma função (g, W, H). o chão fica em y≈62 e os personagens ficam em pé nele. */
(function(){
"use strict";
const V=window.AVV2=window.AVV2||{};
const rnd=(i,s)=>{ let h=(i*374761393+(s||1)*668265263)|0; h=(h^(h>>>13))*1274126177|0; return ((h^(h>>>16))>>>0)/4294967296; };
const toolkit=g=>{
  const R=(x,y,w,h,c)=>{ if(w>0&&h>0){ g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); } };
  const circ=(cx,cy,r,c)=>{ g.fillStyle=c; for(let y=-Math.ceil(r);y<=Math.ceil(r);y++){ const w=Math.floor(Math.sqrt(Math.max(0,r*r-y*y)+.25)); if(w>=0) g.fillRect(Math.round(cx-w),Math.round(cy+y),w*2+1,1); } };
  const ring=(cx,cy,r,c)=>{ g.fillStyle=c; for(let a=0;a<360;a+=3){ g.fillRect(Math.round(cx+Math.cos(a*Math.PI/180)*r),Math.round(cy+Math.sin(a*Math.PI/180)*r),1,1); } };
  const line=(x0,y0,x1,y1,c)=>{ g.fillStyle=c; const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0)); for(let i=0;i<=n;i++){ g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,1); } };
  const grad=(y0,y1,stops)=>{ for(let y=y0;y<y1;y++){ const t=(y-y0)/Math.max(1,y1-y0-1); const k=Math.min(stops.length-2,Math.floor(t*(stops.length-1))); const lt=t*(stops.length-1)-k; const a=stops[k],b=stops[k+1]; const mix=(i)=>Math.round(a[i]+(b[i]-a[i])*lt); g.fillStyle='rgb('+mix(0)+','+mix(1)+','+mix(2)+')'; g.fillRect(0,y,10000,1); } };
  return {R,circ,ring,line,grad}; };
const hexRGB=h=>{ const n=parseInt(h.slice(1),16); return [n>>16,(n>>8)&255,n&255]; };
const GR=(...hs)=>hs.map(hexRGB);

const SC={};
SC.parque=(g,W,H)=>{ const {R,circ,line,grad}=toolkit(g);
  grad(0,50,GR('#6ec6ff','#bfe9ff','#f2fbff'));
  [[8,10,10],[30,6,14],[52,14,9],[78,8,12],[104,12,10],[126,6,14]].forEach(([x,y,w])=>{ if(x<W+14){ circ(x,y+3,w*.38,'#ffffff'); circ(x+w*.4,y+4,w*.3,'#ffffff'); circ(x-w*.35,y+5,w*.28,'#eaf6ff'); } });
  for(let x=0;x<W;x++){ const h=Math.round(Math.sin(x*.07)*3+Math.sin(x*.19)*1.5); R(x,40+h,1,30,'#7cc46a'); R(x,40+h,1,1,'#a0dc8a'); }
  R(0,52,W,30,'#5fae4a'); for(let x=0;x<W;x+=3) for(let y=54;y<64;y+=4){ if(rnd(x*7+y,4)>.55) R(x+((y>>2)%2),y,1,2,'#4b9a3a'); }
  R(0,62,W,18,'#c9b087'); R(0,62,W,1,'#a98f66'); for(let x=0;x<W;x+=5) R(x,70+(x%7)%3,2,1,'#b49a70');
  const tree=(x,s)=>{ R(x-1,36+s,3,26-s,'#6b4a2e'); R(x,36+s,1,26-s,'#82603c'); circ(x,30+s,9-s*.2,'#3f9a46'); circ(x-5,34+s,6,'#4ca853'); circ(x+5,34+s,6,'#379040'); circ(x-2,26+s,5,'#5cba62'); };
  for(let x=10;x<W+10;x+=Math.max(34,W/3|0)) tree(x,x%2?0:3);
  const bench=x=>{ R(x,56,14,2,'#8a5a32'); R(x,52,14,1,'#8a5a32'); R(x,54,14,1,'#7a4c28'); R(x+1,58,1,5,'#2a2a2e'); R(x+12,58,1,5,'#2a2a2e'); R(x,50,1,8,'#2a2a2e'); R(x+13,50,1,8,'#2a2a2e'); };
  bench(W>100?W-26:46);
  for(let i=0;i<Math.floor(W/6);i++){ const x=4+i*6+rnd(i,2)*3,y=63+rnd(i,3)*14; R(x,y,2,2,['#ff6b8a','#ffd23f','#ffffff','#b48bff','#ff9a3d'][i%5]); R(x,y+2,1,2,'#3f8a3a'); }
  R(4,24,1,38,'#2a2a2e'); circ(4,22,3,'#fff7c2'); R(2,25,5,1,'#2a2a2e'); };

SC.rodagigante=(g,W,H)=>{ const {R,circ,ring,line,grad}=toolkit(g);
  grad(0,64,GR('#2a1e5a','#a8397a','#ff9a5a','#ffd28a'));
  for(let i=0;i<28;i++) R(rnd(i,9)*W,rnd(i,5)*34,1,1,i%3?'#ffe9c4':'#ffffff');
  const cx=Math.round(W*.52), cy=34, r=26;
  ring(cx,cy,r,'#4a3a7a'); ring(cx,cy,r-1,'#6a5aa0'); ring(cx,cy,r-12,'#4a3a7a');
  for(let a=0;a<360;a+=30){ const rad=a*Math.PI/180; line(cx,cy,cx+Math.cos(rad)*r,cy+Math.sin(rad)*r,'#4a3a7a'); const gx=Math.round(cx+Math.cos(rad)*r),gy=Math.round(cy+Math.sin(rad)*r); R(gx-2,gy,5,4,['#ff5a7a','#ffd23f','#5ad2ff','#8aff9a','#ff9a3d','#c08aff'][(a/30)%6]); R(gx-2,gy,5,1,'#ffffff'); R(gx,gy-1,1,1,'#4a3a7a'); }
  circ(cx,cy,3,'#ffd23f'); R(cx-1,cy+3,3,32,'#3a2a60'); line(cx,cy,cx-14,62,'#3a2a60'); line(cx,cy,cx+14,62,'#3a2a60');
  R(0,62,W,18,'#2a1c3e'); R(0,62,W,1,'#4a3a6a');
  for(let x=0;x<W;x+=4){ const y=58+Math.round(Math.sin(x*.4)*1.2); R(x,y,2,2,['#ffd23f','#ff5a7a','#5ad2ff','#8aff9a'][(x/4|0)%4]); } line(0,58,W,58,'rgba(255,255,255,.2)'); };

SC.estudiobat=(g,W,H)=>{ const {R,circ,ring,line,grad}=toolkit(g);
  R(0,0,W,H,'#1d1822');
  for(let y=4;y<50;y+=6) for(let x=((y/6|0)%2)*5;x<W;x+=10){ R(x,y,9,5,'#2b2431'); R(x,y,9,1,'#3a3142'); R(x+1,y+2,7,1,'#241d2a'); }
  R(0,0,W,3,'#0f0c12'); R(0,50,W,12,'#241c1a'); R(0,62,W,18,'#3a2a22'); for(let x=0;x<W;x+=9) R(x,62,1,18,'#2a1e18'); R(0,62,W,1,'#5a4232');
  const kx=W>100?W-34:40;
  R(kx-12,50,1,12,'#9aa0a8'); R(kx-12,30,1,20,'#9aa0a8'); circ(kx-12,29,7,'#e0b64f'); R(kx-19,29,14,1,'#a98a2f'); circ(kx-12,29,2,'#a98a2f');
  R(kx+14,48,1,14,'#9aa0a8'); circ(kx+14,34,8,'#e0b64f'); R(kx+6,34,16,1,'#a98a2f'); circ(kx+14,34,2,'#a98a2f');
  circ(kx+2,56,9,'#2a2a2e'); circ(kx+2,56,8,'#d92031'); circ(kx+2,56,3,'#f4efe6'); R(kx-7,64,18,2,'#2a2a2e');
  circ(kx-6,46,5,'#2a2a2e'); circ(kx-6,46,4,'#e8e0d0'); circ(kx+9,45,5,'#2a2a2e'); circ(kx+9,45,4,'#e8e0d0'); R(kx-8,50,4,1,'#9aa0a8'); R(kx+7,49,4,1,'#9aa0a8');
  circ(kx-17,58,6,'#2a2a2e'); circ(kx-17,58,5,'#e8e0d0'); R(kx-18,63,2,6,'#9aa0a8');
  for(let i=0;i<6;i++){ R(kx-22,50+i,5,1,'#9aa0a8'); }
  R(4,36,13,26,'#1b1418'); R(5,37,11,10,'#2b2128'); circ(10,42,3,'#3a2f38'); R(5,50,11,10,'#2b2128'); circ(10,55,3,'#3a2f38'); R(7,34,7,2,'#d92031');
  R(2,40,1,22,'#3a363d'); R(1,40,3,2,'#1b1418'); R(36,5,18,7,'#d92031'); R(38,7,14,3,'#f4efe6'); };

SC.show=(g,W,H)=>{ const {R,circ,line,grad}=toolkit(g);
  R(0,0,W,H,'#0b0a14'); grad(0,60,GR('#140a24','#2a1038','#0b0a14'));
  R(W*.12,6,W*.76,26,'#06050c'); for(let i=0;i<Math.floor(W*.76/3);i++){ const h=3+Math.round(rnd(i,3)*18); const x=W*.12+1+i*3; R(x,6+26-h-1,2,h,['#ff4fb0','#5ad2ff','#ffd23f','#9aff8a'][i%4]); }
  R(W*.12-1,5,W*.76+2,1,'#4a3a6a'); R(W*.12-1,32,W*.76+2,1,'#4a3a6a');
  R(0,3,W,2,'#6a6a7a'); for(let x=2;x<W;x+=6){ R(x,5,3,3,['#ff4fb0','#5ad2ff','#ffd23f'][(x/6|0)%3]); }
  const beams=[['rgba(255,80,160,.28)',.1],['rgba(80,200,255,.26)',.4],['rgba(255,230,90,.24)',.62],['rgba(190,120,255,.26)',.88]];
  beams.forEach(([c,p],i)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(W*p,6); g.lineTo(W*p-16-(i%2?4:0),64); g.lineTo(W*p+18,64); g.closePath(); g.fill(); });
  R(0,60,W,20,'#120d1c'); R(0,62,W,1,'#3a2a52');
  for(let x=0;x<W;x+=3){ const hh=5+Math.round(rnd(x,2)*5); circ(x+1,70-hh+3,2,'#07050c'); R(x,70,3,10,'#07050c'); if(rnd(x,7)>.62){ R(x+((x%2)?1:0),62-Math.round(rnd(x,9)*5),1,7,'#07050c'); } }
  for(let i=0;i<10;i++) R(rnd(i,1)*W,60+rnd(i,4)*4,1,1,i%2?'#ffd23f':'#ff4fb0'); };

SC.biblioteca=(g,W,H)=>{ const {R,circ,line,grad}=toolkit(g);
  R(0,0,W,H,'#3b2a20'); const cols=['#c0392b','#2c5a8a','#3f7a4a','#e0b64f','#7a3a8a','#d9ccb6','#8a4a2a','#2a2a2e','#e07a5f','#4a8a8a'];
  for(let s=0;s<4;s++){ const y=3+s*15; R(0,y+13,W,2,'#6a4a30'); R(0,y+13,W,1,'#8a6240'); let x=1,k=s*5; while(x<W-1){ const w=2+Math.floor(rnd(k,s)*3),h=8+Math.floor(rnd(k,s+9)*5); const c=cols[Math.floor(rnd(k,3)*cols.length)]; R(x,y+13-h,w,h,c); R(x,y+13-h,w,1,'rgba(255,255,255,.25)'); R(x+w-1,y+13-h,1,h,'rgba(0,0,0,.25)'); if(rnd(k,6)>.7) R(x,y+13-h+3,w,1,'#e0d2a8'); x+=w; if(rnd(k,8)>.86) x+=3; k++; } }
  R(0,62,W,18,'#6a4a30'); for(let x=0;x<W;x+=8) R(x,62,1,18,'#503620'); R(0,62,W,1,'#8a6240'); R(W>100?W-16:48,16,3,50,'#7a5636'); R(W>100?W-8:56,16,3,50,'#7a5636'); for(let y=20;y<62;y+=6) R(W>100?W-16:48,y,11,1,'#7a5636');
  const lx=W>100?10:8; R(lx,45,1,17,'#2a2a2e'); R(lx-4,43,9,3,'#2f6a4a'); g.fillStyle='rgba(255,220,130,.22)'; g.beginPath(); g.moveTo(lx-4,46); g.lineTo(lx-14,66); g.lineTo(lx+14,66); g.lineTo(lx+5,46); g.closePath(); g.fill(); };

SC.cinema=(g,W,H)=>{ const {R,circ,line,grad}=toolkit(g);
  R(0,0,W,H,'#14080c'); R(0,0,W,3,'#2a0c14'); for(let x=3;x<W;x+=8) R(x,0,2,50,'#220a12');
  R(W*.1,8,W*.8,30,'#f4efe6'); grad(10,36,GR('#ffcf7a','#ff7a8a','#7a5aff')); R(0,0,W*.1,40,'#14080c'); R(W*.9,0,W*.1,40,'#14080c'); R(0,36,W,26,'#14080c'); R(0,0,W,8,'#14080c');
  for(let x=W*.1;x<W*.9;x+=1) { const hgt=Math.round(Math.sin(x*.25)*3+Math.sin(x*.07)*5); R(x,28-hgt,1,8+hgt,'#3a2a6a'); }
  circ(W*.3,18,5,'#fff2b0'); R(W*.1-1,7,W*.8+2,1,'#6a1c2a'); R(W*.1-1,38,W*.8+2,1,'#6a1c2a');
  R(0,62,W,18,'#2a0c14'); for(let x=0;x<W;x+=10){ R(x,56,9,14,'#8a1c2a'); R(x,56,9,2,'#b02a3a'); R(x+1,70,7,10,'#6a1420'); R(x,58,1,12,'#6a1420'); }
  g.fillStyle='rgba(255,240,200,.1)'; g.beginPath(); g.moveTo(W/2,0); g.lineTo(W*.2,36); g.lineTo(W*.8,36); g.closePath(); g.fill(); };

SC.fliperama=(g,W,H)=>{ const {R,circ,line,grad}=toolkit(g);
  R(0,0,W,H,'#120a24'); for(let y=4;y<40;y+=8) R(0,y,W,1,'#2a1648'); for(let i=0;i<Math.ceil(W/22);i++){ const x=i*22+3; R(x,14,18,48,['#d92e8a','#2e7ad9','#2ed99a','#d9a52e'][i%4]); R(x,14,18,3,'rgba(255,255,255,.35)'); R(x+2,19,14,18,'#06040f'); const sc=['#ff5aa0','#5ad2ff','#9aff8a','#ffd23f'][i%4]; for(let k=0;k<8;k++) R(x+3+((k*5+i)%11),20+((k*7+i*3)%15),2,2,sc); R(x+2,40,14,5,'#1b1418'); circ(x+5,43,1,'#d92031'); R(x+9,42,2,2,'#ffd23f'); R(x+12,42,2,2,'#5ad2ff'); R(x+2,47,14,15,'rgba(0,0,0,.25)'); }
  for(let x=0;x<W;x+=8) for(let y=62;y<80;y+=4) R(x+((y/4|0)%2?4:0),y,4,4,((x/8|0)+(y/4|0))%2?'#2a1c40':'#1a1030'); R(0,62,W,1,'#d92e8a');
  R(0,2,W,3,'#d92e8a'); for(let x=2;x<W;x+=6) R(x,2,3,3,'#ffd23f'); };

SC.camping=(g,W,H)=>{ const {R,circ,line,grad}=toolkit(g);
  grad(0,60,GR('#070a22','#1a2255','#2c3a7a')); for(let i=0;i<40;i++) R(rnd(i,3)*W,rnd(i,8)*40,1,1,i%4?'#cfd8ff':'#ffffff'); circ(W*.8,12,6,'#f4edc8'); circ(W*.8+2,11,5,'#e8e0b0');
  for(let x=0;x<W;x+=1){ const h=Math.round(Math.sin(x*.09)*3+Math.sin(x*.23)*2); R(x,46+h,1,20,'#0f1a2a'); }
  const pine=(x,s)=>{ for(let k=0;k<5;k++) R(x-(k*2+2)-s,28+k*7,(k*2+2)*2+1+s*2,8,k%2?'#0f2a22':'#12332a'); R(x-1,63,3,6,'#2a1a10'); };
  [6,24,W-10,W-28].forEach((x,i)=>{ if(x>0&&x<W) pine(x,i%2); });
  R(0,62,W,18,'#1c2a1c'); for(let x=0;x<W;x+=3) R(x,64+(x%5),2,1,'#2a3c26');
  const tx=W>100?W-34:34; g.fillStyle='#e0703a'; g.beginPath(); g.moveTo(tx,40); g.lineTo(tx-14,64); g.lineTo(tx+14,64); g.closePath(); g.fill(); g.fillStyle='#f08a50'; g.beginPath(); g.moveTo(tx,40); g.lineTo(tx-14,64); g.lineTo(tx-2,64); g.closePath(); g.fill(); g.fillStyle='#2a1208'; g.beginPath(); g.moveTo(tx,48); g.lineTo(tx-5,64); g.lineTo(tx+5,64); g.closePath(); g.fill();
  const fx=W>100?18:10; g.fillStyle='rgba(255,170,60,.28)'; g.beginPath(); g.arc(fx,66,18,0,7); g.fill(); R(fx-5,68,11,2,'#4a2a14'); R(fx-3,66,7,2,'#5a3418'); g.fillStyle='#ff7a1a'; g.beginPath(); g.moveTo(fx,56); g.lineTo(fx-4,67); g.lineTo(fx+4,67); g.closePath(); g.fill(); g.fillStyle='#ffd23f'; g.beginPath(); g.moveTo(fx,60); g.lineTo(fx-2,67); g.lineTo(fx+2,67); g.closePath(); g.fill(); };

SC.praiadia=(g,W,H)=>{ const {R,circ,line,grad}=toolkit(g);
  grad(0,44,GR('#3aa8ff','#8fd4ff','#d8f2ff')); circ(W*.78,12,7,'#fff2a0'); circ(W*.78,12,5,'#ffe45a');
  [[10,10,12],[42,6,14],[84,12,12]].forEach(([x,y,w])=>{ if(x<W){ circ(x,y+3,w*.38,'#fff'); circ(x+w*.4,y+4,w*.3,'#fff'); } });
  R(0,44,W,16,'#1e8ad2'); for(let x=0;x<W;x+=1){ const y=46+Math.round(Math.sin(x*.45)*1); R(x,y,1,1,'#7fd0ff'); R(x,52+((x*3)%5),1,1,'#4aa8e8'); } R(0,43,W,1,'#cbeeff');
  R(0,58,W,22,'#f0d9a0'); R(0,58,W,3,'#fff2c8'); for(let x=0;x<W;x+=2) R(x,64+((x*7)%12),1,1,'#d8be82');
  const um=W>100?W-22:48; R(um,40,1,26,'#6b4a2e'); g.fillStyle='#e03a4a'; g.beginPath(); g.moveTo(um,34); g.lineTo(um-14,44); g.lineTo(um+14,44); g.closePath(); g.fill(); g.fillStyle='#f4efe6'; g.beginPath(); g.moveTo(um,34); g.lineTo(um-4,44); g.lineTo(um+4,44); g.closePath(); g.fill();
  const px=8; R(px,36,2,28,'#7a5432'); [[-8,-2],[-6,-6],[2,-7],[7,-3],[0,2]].forEach(([dx,dy],i)=>line(px+1,36,px+1+dx*1.4,36+dy*1.4+4,i%2?'#2f8a3a':'#3fae4a')); };

SC.escola=(g,W,H)=>{ const {R,circ,line,grad}=toolkit(g);
  R(0,0,W,62,'#d9d2a8'); R(0,0,W,3,'#b8b088'); R(0,44,W,18,'#c4bc92'); R(0,60,W,2,'#8a7a50');
  R(W*.08,6,W*.5,28,'#2f5a46'); R(W*.08-2,4,W*.5+4,2,'#8a5a32'); R(W*.08-2,34,W*.5+4,3,'#8a5a32'); R(W*.12,12,18,1,'#e8e8dc'); R(W*.12,16,24,1,'#e8e8dc'); R(W*.12,20,10,1,'#e8e8dc'); R(W*.12+2,26,3,1,'#f4a8c0'); circ(W*.4,22,3,'#e8e8dc');
  const wx=W>100?W-34:42; R(wx,8,18,22,'#8fd4ff'); R(wx,8,18,2,'#8a5a32'); R(wx,28,18,2,'#8a5a32'); R(wx+8,8,2,22,'#8a5a32'); R(wx,18,18,2,'#8a5a32'); R(wx+2,12,4,2,'#fff'); circ(wx+14,14,2,'#ffe45a');
  const ck=W>100?W*.62:26; circ(ck,8,5,'#f4efe6'); ring2(g,ck,8,5,'#2a2a2e'); R(ck,5,1,3,'#2a2a2e'); R(ck,8,3,1,'#2a2a2e');
  R(0,62,W,18,'#b0804a'); for(let x=0;x<W;x+=10) R(x,62,1,18,'#8a6238'); R(0,62,W,1,'#d4a468');
  for(let i=0;i<Math.max(2,Math.floor(W/32));i++){ const x=4+i*32; R(x,50,18,2,'#c9a06a'); R(x+2,52,2,10,'#6a6a72'); R(x+14,52,2,10,'#6a6a72'); } };
function ring2(g,cx,cy,r,c){ g.fillStyle=c; for(let a=0;a<360;a+=12) g.fillRect(Math.round(cx+Math.cos(a*Math.PI/180)*r),Math.round(cy+Math.sin(a*Math.PI/180)*r),1,1); }

V.SCENES_NEW=[['parque','Parque'],['rodagigante','Roda-gigante'],['estudiobat','Estúdio com bateria'],['show','Show lotado'],['biblioteca','Biblioteca'],['cinema','Cinema'],['fliperama','Fliperama'],['camping','Camping'],['praiadia','Praia de dia'],['escola','Sala de aula']];
V.drawSceneNew=function(g,W,H,id){ const f=SC[id]; if(!f) return false; g.save(); g.imageSmoothingEnabled=false; f(g,W,H||80); g.restore(); return true; };
/* cenário largo (foto com amigos): os novos desenham na largura certa; os antigos são espelhados lado a lado */
V.drawSceneWide=function(g,W,H,L){ const id=L.scene; if(V.drawSceneNew(g,W,H,id)) return;
  const t=document.createElement('canvas'); t.width=64; t.height=80; const tg=t.getContext('2d'); try{ avDrawScene(tg,Object.assign({},L)); }catch(e){}
  for(let x=0,i=0;x<W;x+=64,i++){ g.save(); if(i%2){ g.translate(x+64,0); g.scale(-1,1); g.drawImage(t,0,0); } else g.drawImage(t,x,0); g.restore(); } };

V.registerScenes=function(){ const add=(arr,it)=>{ const i=arr.findIndex(a=>a[0]===it[0]); if(i<0) arr.push(it); else arr[i]=it; };
  V.SCENES_NEW.forEach(s=>add(AVO.scenes,s));
  const prev=avDrawScene; avDrawScene=function(g,L){ if(L&&V.SCENES_NEW.some(s=>s[0]===L.scene)&&SC[L.scene]){ V.drawSceneNew(g,64,80,L.scene); return; } return prev(g,L); }; };
if(window.AVO!==undefined||typeof AVO!=='undefined'){ try{ if(typeof avDrawScene==='function') V.registerScenes(); }catch(e){ console.error(e); } }
})();
