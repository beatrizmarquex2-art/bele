/* árvore de natal (toca na árvore do lar) */
(function(){
const GP=[[2,200,26,26],[28,214,18,18],[90,200,26,26],[108,214,20,18],[48,218,18,14],[68,218,18,14]];
function paint(cv){
const g=cv.getContext('2d');const R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x|0,y|0,w|0,h|0)};
let seed=5;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
function disc(cx,cy,r,k){for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y+.5));R(cx-w,cy+y,w*2+1,1,k)}}
/* parede vermelha texturizada */
for(let y=0;y<282;y++)R(0,y,130,1,y<200?'#b8483c':'#9a3a2e');
for(let i=0;i<420;i++){const x=rnd()*130,y=rnd()*190;R(x,y,3+rnd()*3,1,rnd()<.5?'#c85a4a':'#a83a30');}
for(let i=0;i<120;i++){const x=rnd()*130,y=rnd()*190;R(x,y,1,3,'#d06a58')}
R(0,0,130,190,'#ffd27a08');
/* porta à esquerda */ R(0,10,6,180,'#5a2018');R(5,10,3,180,'#e0b078');R(5,10,1,180,'#f0c898');R(0,10,8,2,'#e0b078');
/* janela à direita */ R(100,18,30,100,'#e0b078');R(103,22,27,92,'#0a1030');for(let y=22;y<114;y++){R(103,y,27,1,`rgb(${10+(y-22)*.15|0},${16+(y-22)*.2|0},${48+(y-22)*.4|0})`)}
for(let i=0;i<14;i++)R(104+rnd()*25,24+rnd()*50,1,1,'#ffe9a0');
R(114,22,2,92,'#e0b078');R(103,66,27,2,'#e0b078');
for(let i=0;i<9;i++){const x=105+rnd()*22|0,y=80+rnd()*30|0;R(x,y,2,3,'#ffd27a')}R(106,92,4,8,'#3a3a5a');R(120,86,5,14,'#3a3a5a');
R(98,114,32,4,'#e0b078');R(98,114,32,1,'#f0c898');
/* cortina de renda */ for(let y=14;y<108;y++){const w=y<30?12:(y<80?10:7);for(let x=0;x<w;x++){R(98+x,y,1,1,((x+y)%3===0)?'#fff1d8':'#f0dcc0')}}for(let x=98;x<112;x+=2)R(x,106+(x%4?0:2),2,2,'#fff1d8');R(96,12,36,2,'#8a5a30');
/* prateleira + hera */ g.save();g.translate(-24,22);R(36,22,28,2,'#8a5a30');R(36,22,28,1,'#c08a50');R(42,12,16,10,'#b8603a');R(42,12,16,2,'#d8804a');R(44,8,12,5,'#4a6a2a');
for(let k=0;k<5;k++){let x=40+k*5,y=24;const len=18+k*7%20;for(let i=0;i<len;i+=1){const xx=x+Math.round(Math.sin(i/4+k)*1.5);R(xx,y+i,1,1,'#3a5a24');if(i%5===2){R(xx-1,y+i,3,2,'#5a7a30');R(xx,y+i,1,1,'#7a9a40')}}}
g.restore();/* rodapé + piso */ R(0,188,130,4,'#e0b078');R(0,188,130,1,'#f0c898');
R(0,192,130,90,'#b0602a');for(let y=192;y<282;y+=8){R(0,y,130,1,'#8a4418');R(0,y+1,130,1,'#c87a3a')}for(let i=0;i<22;i++){const y=194+rnd()*86;R(rnd()*130,y,10+rnd()*20,1,'#9a5020')}
/* reflexos de luz no piso */ for(let i=0;i<40;i++){R(46+rnd()*76,200+rnd()*40,1+rnd()*2,1,'#ffe7a8aa')}R(40,196,90,30,'#ffd27a14');
/* tapete */ (function(){const x0=3,x1=127,y0=196,y1=238;const cut=(x,y)=>{const dx=Math.min(x-x0,x1-x),dy=Math.min(y-y0,y1-y);return dx+dy<3};
for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){if(cut(x,y))continue;const dx=Math.min(x-x0,x1-x-1),dy=Math.min(y-y0,y1-y-1),d=Math.min(dx,dy);let c='#a81828';
if(d<1)c='#5a0814';else if(d<3)c='#e8c878';else if(d<4)c='#7a0c1c';else if(d<6){c=((x+y)%4<2)?'#d8304a':'#8a1020'}else if(d<7)c='#e8c878';else{c='#b01c2c';const px=(x-x0)%12,py=(y-y0)%10;const m=Math.abs(px-6)+Math.abs(py-5);if(m<=2)c='#e8a0b0';else if(m<=3)c='#d03a48';if(m===0)c='#fff1d8';if((x+y)%7===0&&m>4)c='#a01424'}
R(x,y,1,1,c)}
for(let x=x0+2;x<x1-2;x+=2){R(x,y0-1,1,1,'#f0dca0');R(x,y1-1,1,2,'#f0dca0')}R(x0,y0+2,x1-x0,1,'#00000000')})();
/* ÁRVORE */ const cx=66;g.save();g.translate(0,14);
const GR=['#1a3a22','#234a2a','#2e5a32','#3c6a3a','#4a7a44'];
const T=[[34,30,17],[52,34,27],[72,38,37],[96,42,47],[122,48,58]];
function branch(x,y,len,dir){for(let i=0;i<len;i++){const yy=y+Math.round(i*.35*(i/len)*3)+Math.round(i*.2);const c=GR[(i/len<.5)?3:2];R(x+dir*i,yy,1,2,c);if(i%3===0)R(x+dir*i,yy+2,1,1,GR[1]);if(i%4===1)R(x+dir*i,yy-1,1,1,GR[4])}}
T.forEach(([top,h,w],ti)=>{for(let i=0;i<h;i++){let ww=Math.round(w*(i+1)/h);for(let x=-ww;x<=ww;x++){const f=x/ww;let c=f<-.5?GR[3]:f<0?GR[2]:f<.55?GR[1]:GR[0];const n=((x*5+i*11+ti*3)%9);if(n===0)c=GR[(f<0)?4:1];if(n===4)c=GR[0];R(cx+x,top+i,1,1,c)}}
  /* galhos caídos */ for(let k=0;k<7;k++){const yy=top+h-4-(k%3)*5,ww=Math.round(w*(yy-top+1)/h);branch(cx-ww+2,yy,6+rnd()*6|0,-1);branch(cx+ww-2,yy,6+rnd()*6|0,1)}});
for(let i=0;i<90;i++){const t=T[rnd()*5|0],y=t[0]+rnd()*t[1]|0,ww=Math.round(t[2]*(y-t[0]+1)/t[1]);const x=cx+(rnd()*2-1)*ww|0;R(x,y,2,1,rnd()<.5?GR[4]:GR[0])}
/* luzes quentes */ for(let i=0;i<110;i++){const t=T[rnd()*5|0],y=t[0]+3+rnd()*(t[1]-3)|0,ww=Math.round(t[2]*(y-t[0]+1)/t[1])-1;const x=cx+(rnd()*2-1)*ww|0;R(x-1,y-1,3,3,'#ffd27a40');R(x,y,1,1,'#fff6d0')}
/* estrela */ (function(x,y){R(x-1,y-8,3,16,'#e0b040');R(x-8,y-1,16,3,'#e0b040');R(x-5,y-4,10,8,'#e0b040');R(x-4,y-5,8,10,'#e0b040');R(x-1,y-8,1,5,'#fff3a8');R(x-8,y-1,5,1,'#fff3a8');R(x-3,y-3,2,2,'#fff3a8');R(x+1,y+2,3,3,'#b07a20');R(x,y,1,1,'#fffbe0')})(cx,26);disc(cx,26,16,'#ffd27a10');
/* laços de veludo */ function bow(x,y,c,hi,lo,s){const w=s?1:0;R(x-6,y-3,5,7+w,c);R(x-6,y-3,5,1,hi);R(x-6,y+3+w,5,1,lo);R(x-5,y-2,1,5,hi);R(x+2,y-3,5,7+w,c);R(x+2,y-3,5,1,hi);R(x+2,y+3+w,5,1,lo);R(x+5,y-2,1,5,lo);R(x-1,y-2,3,5+w,lo);R(x-1,y-2,3,1,c);R(x-3,y+4+w,3,6,c);R(x+1,y+4+w,3,6,c);R(x-3,y+4+w,1,6,hi);R(x+3,y+4+w,1,6,lo);R(x-3,y+9+w,3,1,lo);R(x+1,y+9+w,3,1,lo)}
const RED=['#b01828','#e03a48','#6a0c18'],PNK=['#d8a0a8','#f4cccc','#a86a78'];
[[cx+8,42,PNK],[cx-14,56,RED],[cx+2,80,RED,1],[cx+22,96,PNK],[cx-22,114,RED],[cx-4,128,PNK],[cx+30,132,RED]].forEach(([x,y,c,s])=>bow(x,y,c[0],c[1],c[2],s));
/* bolas douradas filigrana, vermelhas e gotas */ function fil(x,y){disc(x,y+2,4,'#c89028');disc(x,y+2,3,'#e0b040');for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if((a+b)%2===0&&a*a+b*b<10)R(x+a,y+2+b,1,1,'#7a5010');R(x-2,y,2,1,'#fff3a8');R(x,y-3,1,2,'#8a6a20')}
function ball(x,y){disc(x,y+2,3,'#b01828');R(x-1,y+1,1,1,'#fff');R(x,y-1,1,2,'#c8a040');R(x+1,y+3,2,1,'#6a0c18')}
function drop(x,y){R(x,y-3,1,3,'#8a6a20');R(x-1,y,3,2,'#e0b040');R(x-2,y+2,5,4,'#e0b040');R(x-1,y+6,3,2,'#c89028');R(x-1,y+2,1,3,'#fff3a8')}
fil(cx+20,72);fil(cx+8,118);[[cx-30,100],[cx-12,132],[cx+34,78],[cx+14,142],[cx-34,126],[cx-18,60],[cx+30,112]].forEach(([x,y])=>ball(x,y));[[cx-6,100],[cx+26,126],[cx-26,84],[cx+36,102]].forEach(([x,y])=>drop(x,y));
function mini(x,y,c,hi,rb){R(x+3,y-4,1,4,'#e0b040');R(x,y,8,7,c);R(x,y,8,1,hi);R(x,y+6,8,1,'#00000055');R(x+3,y,2,7,rb);R(x,y+3,8,1,rb);R(x+1,y-2,3,2,rb);R(x+4,y-2,3,2,rb)}
const MC=[['#b01828','#e03a48','#f4cccc'],['#e8a0b0','#ffd0d8','#b01828'],['#e0607a','#ff90a8','#fff1d8'],['#7a0c20','#b01828','#e8a0b0']];
/* festões */ [[58,6],[92,8],[126,9],[158,10]].forEach(([yy,sag],gi)=>{const hw=Math.round(.36*(yy-30))-1;for(let i=0;i<=hw*2;i+=2){const t=i/(hw*2),x=cx-hw+i,y=yy+Math.sin(t*Math.PI)*sag|0;const c=['#e0b040','#e03a48','#f4cccc','#e0b040'][(i/2+gi)%4];R(x,y,2,2,c);R(x,y,1,1,'#fffbe0')}});
/* bengalas */ function cane(x,y){for(let i=0;i<10;i++)R(x,y+i,2,1,i%2?'#fff':'#d02838');R(x+2,y-1,2,1,'#d02838');R(x+3,y,1,2,'#fff');R(x+2,y-2,2,1,'#fff');R(x,y-1,2,1,'#d02838');R(x-1,y+9,1,1,'#00000044')}
[[cx-12,50],[cx+16,74],[cx-30,96],[cx+4,92],[cx+30,116],[cx-10,120],[cx-44,140],[cx+14,142],[cx+44,150]].forEach(([x,y])=>cane(x,y));
/* biscoitos */ function cookie(x,y){const k='#c07a38',h='#e0a860';R(x+2,y,3,3,k);R(x+2,y,3,1,h);R(x,y+3,7,2,k);R(x,y+3,7,1,h);R(x+1,y+5,2,3,k);R(x+4,y+5,2,3,k);R(x+3,y+1,1,1,'#fff');R(x+3,y+4,1,1,'#fff');R(x+3,y+6,1,1,'#b01828');R(x+1,y+3,5,1,'#fff6e0')}
[[cx+2,46],[cx-22,78],[cx+24,100],[cx-26,130],[cx+30,134],[cx-2,134],[cx-38,152],[cx+38,160],[cx-12,160]].forEach(([x,y])=>cookie(x,y));
/* mais bolas */ function bola(x,y,c,h){disc(x,y+2,3,c);R(x-1,y+1,1,1,h);R(x,y-1,1,2,'#c8a040')}
[[cx-18,68,'#e0607a','#fff'],[cx+14,50,'#e8a0b0','#fff'],[cx+8,88,'#e0b040','#fff3a8'],[cx-8,104,'#e0607a','#fff'],[cx+34,140,'#e8a0b0','#fff'],[cx-34,118,'#b01828','#fff'],[cx+20,158,'#e0b040','#fff3a8'],[cx-22,150,'#e8a0b0','#fff'],[cx+4,152,'#b01828','#fff'],[cx-46,156,'#e0b040','#fff3a8']].forEach(([x,y,c,h])=>bola(x,y,c,h));
g.restore();/* base da árvore */ R(cx-4,186,8,6,'#5a3018');R(cx-4,186,2,6,'#7a4a28');
/* presentes */
function gift(x,y,w,h,c,hi,lo,rb,kind,state){const ly=state==='open'?-5:0;R(x+1,y+h,w,1,'#00000066');R(x,y+3,w,h-3,c);R(x,y+3,w,1,hi);R(x,y+3,1,h-3,hi);R(x,y+h-1,w,1,lo);R(x+w-1,y+3,1,h-3,lo);
 if(state==='open'){R(x+1,y+3,w-2,2,'#2a0a08');R(x+2,y+1,w-4,3,'#fff6c0');R(x+w/2-2,y-2,4,3,'#fffbe0')}
 R(x-1,y+ly,w+2,4,c);R(x-1,y+ly,w+2,1,hi);R(x-1,y+ly+3,w+2,1,lo);const mx=x+(w>>1);R(mx-1,y+ly,2,h-ly,rb);R(x,y+3+(h-3)/2|0,w,2,rb);R(mx-3,y+ly-2,3,3,rb);R(mx+1,y+ly-2,3,3,rb);R(mx-1,y+ly-1,2,2,hi);
 const ix=x+2,iy=y+h-6;
 if(kind==='film'){R(ix,iy,5,4,'#2a0a08');R(ix+1,iy+1,1,1,'#ffd24a');R(ix+3,iy+1,1,1,'#ffd24a');R(ix+1,iy+2,3,1,'#ffd24a')}
 if(kind==='aud'){R(ix,iy+1,1,3,'#2a0a08');R(ix+4,iy+1,1,3,'#2a0a08');R(ix+1,iy,3,1,'#2a0a08');R(ix-1,iy+3,2,2,'#2a0a08');R(ix+4,iy+3,2,2,'#2a0a08')}
 if(kind==='book'){R(ix+1,iy,3,5,'#b01828');R(ix+2,iy+4,1,1,c)}
 if(kind==='snow'){R(ix+2,iy,1,5,'#fff');R(ix,iy+2,5,1,'#fff');R(ix+1,iy+1,1,1,'#fff');R(ix+3,iy+1,1,1,'#fff');R(ix+1,iy+3,1,1,'#fff');R(ix+3,iy+3,1,1,'#fff')}
 if(kind==='pdf'){R(ix,iy,4,5,'#fff');R(ix+3,iy,1,1,'#c8c8d8');R(ix+1,iy+1,2,1,'#b01828');R(ix+1,iy+3,2,1,'#b01828')}
 if(kind==='link'){R(ix,iy+1,3,2,'#fff');R(ix+2,iy+2,3,2,'#fff');R(ix+1,iy+2,1,1,c);R(ix+3,iy+3,1,1,c)}
 if(state==='lock'){const lx=x+w-6,ly2=y+h-7;R(lx+1,ly2,3,2,'#c8c8d4');R(lx,ly2+2,5,4,'#ffd24a');R(lx,ly2+2,5,1,'#fff3a8');R(lx+2,ly2+3,1,2,'#6a4a10')}
 if(state==='open'){R(x+1,y-6,1,1,'#fff');R(x+w-2,y-8,1,2,'#ffd24a');R(mx,y-9,1,1,'#fff');R(x-2,y-3,1,1,'#f4cccc');R(x+w+1,y-4,1,1,'#ffd24a')}}
/* cesto */ (function(){const x0=54,x1=78,y0=184,y1=204;R(x0-2,y0-2,x1-x0+4,3,'#e8b860');R(x0-2,y0-2,x1-x0+4,1,'#f8d890');R(x0-2,y0+1,x1-x0+4,1,'#8a5a20');
for(let y=y0+1;y<y1;y++){const inset=Math.floor((y-y0)*.12);for(let x=x0+inset;x<x1-inset;x++){const wv=((x>>1)+(y>>1))%2;R(x,y,1,1,wv?'#b87a30':'#8e5a1e');if(y%4===0)R(x,y,1,1,'#d89a48');}}
R(x0+3,y1-1,x1-x0-6,2,'#5a3410');R(x0,y0+6,x1-x0,2,'#d8a850');R(x0+3,y0+14,x1-x0-6,2,'#d8a850');

bow(66,y0+3,'#e8a0b0','#ffd0d8','#a86a78',1)})();
const G=[['#a01828','#d03a48','#600c18','#f4cccc','film','open'],['#e8a0b0','#ffd0d8','#a86a78','#b01828','aud','lock'],['#b01828','#e03a48','#5a0814','#ffd0d8','book','lock'],['#e0607a','#ff90a8','#8a2a44','#fff1d8','snow','lock'],['#f4c0cc','#fff0f2','#b87a88','#a01828','pdf','lock'],['#8a1020','#c8304a','#48040e','#e8a0b0','link','lock']];
[[2,200,26,26],[28,214,18,18],[90,200,26,26],[108,214,20,18],[48,218,18,14],[68,218,18,14]].forEach(([x,y,w,h],i)=>{const q=G[i];gift(x,y,w,h,q[0],q[1],q[2],q[3],q[4],q[5])});
/* neve na janela */ for(let i=0;i<30;i++){R(104+rnd()*25,22+rnd()*90,1,1,'#ffffffaa')}
/* vinheta quente */ const gr=g.createRadialGradient(95,110,10,65,141,170);gr.addColorStop(0,'rgba(255,190,90,.10)');gr.addColorStop(1,'rgba(30,6,10,.45)');g.fillStyle=gr;g.fillRect(0,0,130,282);

}
let ov=null;
function css(){ if(document.getElementById("natArvCss")) return; const s=document.createElement("style"); s.id="natArvCss"; s.textContent=`
#natArv{position:fixed;inset:0;z-index:99990;background:#2a0a10;display:flex;align-items:center;justify-content:center;touch-action:manipulation}
#natArv .ph{position:relative;height:100dvh;width:min(100vw,calc(100dvh*130/282));overflow:hidden}
#natArv canvas.bg{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
#natArv .top{position:absolute;left:0;right:0;top:4.5%;text-align:center;font-family:var(--px,monospace);pointer-events:none}
#natArv .top b{display:block;font-size:clamp(15px,5.4vw,22px);letter-spacing:5px;color:#fff1d8;text-shadow:0 0 4px #ffb84a,0 0 14px #ff8a2a}
#natArv .top small{display:block;margin-top:6px;font-size:11px;color:#f0c8a0;letter-spacing:1px}
#natArv .x{position:absolute;left:10px;top:10px;height:40px;padding:0 12px;border:0;background:#3a1210;color:#fff1d8;font:800 18px var(--px,monospace);box-shadow:0 -2px 0 #e0b040,0 2px 0 #6a3a10,-2px 0 0 #e0b040,2px 0 0 #6a3a10;z-index:3}
#natArv .g{position:absolute;border:0;background:transparent;padding:0;z-index:2}
#natArv .tag{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);background:#2a0a10e8;color:#ffd24a;font:800 8px var(--px,monospace);letter-spacing:0;padding:2px 3px;white-space:nowrap;box-shadow:0 0 0 1px #e0b040;pointer-events:none}
#natArv .g.open{animation:natPulse 1.1s ease-in-out infinite}
@keyframes natPulse{50%{transform:translateY(-4px) scale(1.04)}}
#natArv .g.no{animation:natNo .35s}
@keyframes natNo{20%{transform:translateX(-4px)}60%{transform:translateX(4px)}}
#natArv .arrow{position:absolute;z-index:3;font:900 22px var(--px,monospace);color:#ffd24a;text-shadow:0 2px 0 #6a3a10,0 0 10px #ffd24a;animation:natArr .8s ease-in-out infinite;pointer-events:none;text-align:center}
#natArv .arrow small{display:block;font-size:10px;letter-spacing:1px;color:#fff1d8}
@keyframes natArr{50%{transform:translateY(7px)}}
#natArv .hint{position:absolute;left:6%;right:6%;bottom:2.5%;padding:12px;text-align:center;font:800 12px var(--px,monospace);background:#3a1210;color:#fff1d8;box-shadow:0 -3px 0 #e0b040,0 3px 0 #6a3a10,-3px 0 0 #e0b040,3px 0 0 #6a3a10}
#natArv .hint em{font-style:normal;color:#ffd24a}
#natArv .pips{display:flex;gap:7px;justify-content:center;margin:0 0 9px}#natArv .pips i{width:16px;height:16px;background:#5a2018;box-shadow:0 -2px 0 #8a4a30,0 2px 0 #2a0a08,-2px 0 0 #8a4a30,2px 0 0 #2a0a08}#natArv .pips i.on{background:#ffd24a;box-shadow:0 -2px 0 #fff3a8,0 2px 0 #a06a00,-2px 0 0 #fff3a8,2px 0 0 #a06a00,0 0 10px #ffd24a}
#natArv .toast{position:absolute;left:50%;top:44%;transform:translate(-50%,0);background:#3a1210;color:#fff1d8;font:800 13px var(--px,monospace);padding:10px 14px;box-shadow:0 -3px 0 #e0b040,0 3px 0 #6a3a10,-3px 0 0 #e0b040,3px 0 0 #6a3a10;z-index:4;animation:natT 1.6s forwards;white-space:nowrap}
@keyframes natT{0%{opacity:0;transform:translate(-50%,10px)}12%,80%{opacity:1;transform:translate(-50%,0)}100%{opacity:0}}
#natCard{position:fixed;inset:0;z-index:99995;background:#1a0608ee;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;gap:14px;animation:natIn .35s}
@keyframes natIn{from{opacity:0;transform:scale(.8)}}
#natCard h2{margin:0;font:900 30px var(--px,monospace);letter-spacing:8px;color:#fff1d8;text-shadow:0 0 6px #ffb84a,0 0 18px #ff8a2a;text-transform:lowercase}
#natCard .fr{background:#fff6ee;padding:12px;box-shadow:0 0 0 4px #e0b040,0 0 0 8px #8a1020,0 12px 30px #000a;max-width:min(92vw,520px)}
#natCard img{display:block;width:100%;height:auto}
#natCard button{border:0;background:#ffd24a;color:#3a1210;font:900 14px var(--px,monospace);padding:12px 22px;box-shadow:0 4px 0 #a06a00}
#natCard .sp{position:absolute;pointer-events:none;font-size:20px;animation:natSp 2.4s ease-out forwards}
@keyframes natSp{from{opacity:1;transform:translateY(0) scale(.6)}to{opacity:0;transform:translateY(-120px) scale(1.2)}}
`; document.head.appendChild(s); }
function toast(ph,t){ const o=document.createElement("div"); o.className="toast"; o.textContent=t; ph.appendChild(o); setTimeout(()=>o.remove(),1700); }
function chime(){ try{ if(window.BeleAudio) BeleAudio.kick(); const A=new (window.AudioContext||window.webkitAudioContext)(); if(A.resume) A.resume(); [659,784,988,1319].forEach((f,i)=>{ const o=A.createOscillator(),g=A.createGain(); o.type="square"; o.frequency.value=f; g.gain.setValueAtTime(.0001,A.currentTime+i*.09); g.gain.exponentialRampToValueAtTime(.08,A.currentTime+i*.09+.02); g.gain.exponentialRampToValueAtTime(.0001,A.currentTime+i*.09+.16); o.connect(g); g.connect(A.destination); o.start(A.currentTime+i*.09); o.stop(A.currentTime+i*.09+.2); }); }catch(e){} }
function card(i){ chime(); const c=document.createElement("div"); c.id="natCard"; c.innerHTML='<div class="fr"><img src="natal/presente'+(i+1)+'.gif" alt="presente"></div><button>← voltar pra sala</button>'; for(let i=0;i<14;i++){ const s=document.createElement("span"); s.className="sp"; s.textContent=["✦","♥","❄","✨"][i%4]; s.style.left=(8+Math.random()*84)+"%"; s.style.top=(50+Math.random()*40)+"%"; s.style.animationDelay=(Math.random()*.8)+"s"; c.appendChild(s); } c.querySelector("button").onclick=()=>c.remove(); document.body.appendChild(c); }
function open(){ if(ov) return; css(); ov=document.createElement("div"); ov.id="natArv";
  const ph=document.createElement("div"); ph.className="ph"; const cv=document.createElement("canvas"); cv.className="bg"; cv.width=130; cv.height=282; paint(cv); ph.appendChild(cv);
  ph.insertAdjacentHTML("beforeend",'<div class="top"><b>🎄 NATAL DA LÊ</b><small>seus presentes estão te esperando</small></div><button class="x">← lar</button><div class="hint"><div class="pips"><i class="on"></i><i class="on"></i><i></i><i></i><i></i><i></i></div>toca nos <em>2 presentes brilhando</em> ✦<br>os outros chegam <em>em breve</em></div>');
  GP.forEach((p,i)=>{ const b=document.createElement("button"); b.className="g "+(i<2?"open":""); b.style.left=(p[0]-1)/130*100+"%"; b.style.top=(p[1]-6)/282*100+"%"; b.style.width=(p[2]+2)/130*100+"%"; b.style.height=(p[3]+6)/282*100+"%";
    if(i>1) b.innerHTML='<span class="tag">EM BREVE</span>';
    b.onclick=()=>{ if(i<2){ card(i); } else { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); toast(ph,"🔒 em breve ✦"); } };
    ph.appendChild(b); });
  [0,1].forEach(k=>{ const ar=document.createElement("div"); ar.className="arrow"; ar.innerHTML="▼<small>abre!</small>"; ar.style.left=(GP[k][0]+GP[k][2]/2)/130*100+"%"; ar.style.top=(GP[k][1]-22)/282*100+"%"; ar.style.transform="translateX(-50%)"; ph.appendChild(ar); });
  ph.querySelector(".x").onclick=()=>{ ov.remove(); ov=null; };
  ov.appendChild(ph); document.body.appendChild(ov); }
window.addEventListener("bele-tree",open); window.BeleArvore={open};
})();
