/* ======== BELE · carrinho: corrida pseudo-3D estilo fliperama ======== */
(function(){
const {S,$,el,toast,LOADERS}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const J=()=>window.BeleJogos2;
async function best(){ if(!S.me) return {best:0}; const p=await J().progOf(S.me); p.j5=p.j5||{}; p.j5.car=p.j5.car||{best:0}; return p.j5.car; }
const W=480,H=360, SEG=200, ROADW=2000, LANES=3, CAMH=1000, DEPTH=1/Math.tan(50*Math.PI/180), DRAW=160, RUMBLE=3;
const MAXS=SEG/(1/60)*0.9, ACC=MAXS/5, BRK=-MAXS, DEC=-MAXS/5, OFFDEC=-MAXS/2, OFFLIMIT=MAXS/4, CENT=0.3;
let segs=[], trackLen=0, g=null;
const ease={in:(a,b,p)=>a+(b-a)*Math.pow(p,2),out:(a,b,p)=>a+(b-a)*(1-Math.pow(1-p,2)),io:(a,b,p)=>a+(b-a)*((-Math.cos(p*Math.PI)/2)+.5)};
function lastY(){ return segs.length?segs[segs.length-1].p2.y:0; }
function addSeg(curve,y){ const n=segs.length; segs.push({i:n,p1:{z:n*SEG,y:lastY(),x:0},p2:{z:(n+1)*SEG,y,x:0},curve,cars:[],dark:Math.floor(n/RUMBLE)%2}); }
function addRoad(enter,hold,leave,curve,y){ const sy=lastY(), ey=sy+(y||0)*SEG, tot=enter+hold+leave; for(let n=0;n<enter;n++) addSeg(ease.in(0,curve,n/enter),ease.io(sy,ey,n/tot)); for(let n=0;n<hold;n++) addSeg(curve,ease.io(sy,ey,(enter+n)/tot)); for(let n=0;n<leave;n++) addSeg(ease.io(curve,0,n/leave),ease.io(sy,ey,(enter+hold+n)/tot)); }
function build(){ segs=[]; const L=25,M=50,Lg=100;
  addRoad(L,L,L,0,0); addRoad(M,M,M,0,20); addRoad(L,L,L,-2,0); addRoad(M,M,M,4,-10); addRoad(Lg,Lg,Lg,0,0); addRoad(M,M,M,-4,40); addRoad(L,L,L,2,-20); addRoad(M,M,M,-6,0); addRoad(M,M,M,3,30);
  addRoad(L,L,L,0,-30); addRoad(Lg,M,Lg,5,0); addRoad(M,M,M,-3,-20); addRoad(L,L,L,-5,10); addRoad(M,M,M,0,0); addRoad(Lg,Lg,Lg,-2,-10); addRoad(M,M,M,4,20); addRoad(Lg,L,Lg,0,-lastY()/SEG);
  trackLen=segs.length*SEG; }
function seg(z){ return segs[Math.floor(z/SEG)%segs.length]; }
function project(p,cx,cy,cz,loop){ const tx=(p.x||0)-cx, ty=p.y-cy, tz=p.z-(cz-(loop?trackLen:0)); p.scale=DEPTH/tz; p.sx=Math.round(W/2+p.scale*tx*W/2); p.sy=Math.round(H/2-p.scale*ty*H/2); p.sw=Math.round(p.scale*ROADW*W/2); }
const CARC=["#7ad0ff","#ffd84d","#8fe3a0","#c48bff","#ff8a3d","#ffffff","#3d7bff"];
function newGame(){ build(); g={pos:0,x:0,speed:0,cars:[],time:45,dist:0,over:false,started:false,keyL:false,keyR:false,keyB:false,shake:0,cp:1,lap:0,last:performance.now(),msg:null};
  for(let i=0;i<40;i++){ const z=Math.floor(Math.random()*segs.length)*SEG; if(z<SEG*40) continue; const c={z,off:[-.66,0,.66][Math.floor(Math.random()*3)],speed:MAXS/4+Math.random()*MAXS/3,col:CARC[i%CARC.length]}; g.cars.push(c); seg(z).cars.push(c); } }
LOADERS.carrinho=()=>render();
if(window.BeleGames){ const r=window.BeleGames.render; window.BeleGames.render=v=>{ r&&r(v); if(v==="carrinho") render(); }; }
let CV=null, raf=0;
async function render(){ const b=await best(); const box=$("#carrinho-body"); box.innerHTML="";
  const top=el("div","gstat"); top.innerHTML=`<span>⏱ <b id="crT">45</b></span><span>km <b id="crK">0</b></span><span>recorde <b id="crB">${b.best}</b> km</span>`; box.append(top);
  const wrap=el("div","smwrap"); const cv=el("canvas"); cv.width=W; cv.height=H; cv.style.aspectRatio=`${W}/${H}`; cv.style.maxWidth="420px"; wrap.append(cv); box.append(wrap); CV=cv;
  const pad=el("div","carpad"); const L=el("button","cpb","◀"), Bk=el("button","cpb brk","freio"), Rr=el("button","cpb","▶");
  const hold=(b,k)=>{ b.onpointerdown=e=>{ e.preventDefault(); g&&(g[k]=true); }; b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{ g&&(g[k]=false); }; }; hold(L,"keyL"); hold(Bk,"keyB"); hold(Rr,"keyR"); pad.append(L,Bk,Rr); box.append(pad);
  box.append(btn("Acelerar 🏎️","hot block",start));
  box.append(el("p","muted","segura ◀ ▶ pra virar (ou o lado da tela). o carro acelera sozinho. desvia dos carrinhos, não sai da pista e passa nos postos pra ganhar mais tempo."));
  cv.onpointerdown=e=>{ if(!g||!g.started) return; const r=cv.getBoundingClientRect(); const k=e.clientX-r.left<r.width/2?"keyL":"keyR"; g[k]=true; cv.onpointerup=cv.onpointercancel=cv.onpointerleave=()=>{ g.keyL=g.keyR=false; }; };
  document.onkeydown=e=>{ if(!g) return; if(e.key==="ArrowLeft") g.keyL=true; if(e.key==="ArrowRight") g.keyR=true; if(e.key==="ArrowDown") g.keyB=true; }; document.onkeyup=e=>{ if(!g) return; if(e.key==="ArrowLeft") g.keyL=false; if(e.key==="ArrowRight") g.keyR=false; if(e.key==="ArrowDown") g.keyB=false; };
  if(!g) newGame(); paint(); }
function start(){ cancelAnimationFrame(raf); newGame(); g.started=true; g.last=performance.now(); J()&&J().countPlay("carrinho"); const loop=now=>{ if(S.view!=="carrinho"){ return; } const dt=Math.min(.05,(now-g.last)/1000); g.last=now; if(!g.over) step(dt); paint(); if(!g.over) raf=requestAnimationFrame(loop); else end(); }; raf=requestAnimationFrame(loop); }
function step(dt){ const ps=seg(g.pos+CAMH*0+SEG*3); const sp=g.speed/MAXS; const dx=dt*2*sp;
  if(g.keyL) g.x-=dx; if(g.keyR) g.x+=dx; g.x-=dx*sp*ps.curve*CENT;
  g.speed+=(g.keyB?BRK:ACC)*dt; if((g.x<-1||g.x>1)&&g.speed>OFFLIMIT) g.speed+=OFFDEC*dt;
  g.x=Math.max(-2.2,Math.min(2.2,g.x)); g.speed=Math.max(0,Math.min(MAXS,g.speed));
  g.cars.forEach(c=>{ const old=seg(c.z); c.z=(c.z+c.speed*dt)%trackLen; const nw=seg(c.z); if(old!==nw){ old.cars.splice(old.cars.indexOf(c),1); nw.cars.push(c); } });
  const pz=g.pos+SEG*3; for(const c of ps.cars){ const rel=((c.z-pz)%trackLen+trackLen)%trackLen; if(rel<SEG*.9&&Math.abs(g.x-c.off)<.42&&g.speed>c.speed){ g.speed=c.speed*.4; g.pos=(c.z-SEG*3-SEG*.9+trackLen)%trackLen; g.shake=.4; try{ navigator.vibrate&&navigator.vibrate(120); }catch(e){} break; } }
  const before=g.pos; g.pos=(g.pos+g.speed*dt)%trackLen; if(g.pos<before){ g.lap++; }
  g.dist+=g.speed*dt; const cpEvery=trackLen/3; const cpi=Math.floor(g.dist/cpEvery); if(cpi>=g.cp){ g.cp=cpi+1; g.time+=15; g.msg=["+15s ⏱",performance.now()]; }
  g.time-=dt; g.shake=Math.max(0,g.shake-dt); if(g.time<=0){ g.time=0; g.over=true; }
  const t=$("#crT"); if(t) t.textContent=Math.ceil(g.time); const k=$("#crK"); if(k) k.textContent=(g.dist/SEG/50).toFixed(1); }
function poly(x,a,b,c,d,col){ x.fillStyle=col; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.lineTo(c[0],c[1]); x.lineTo(d[0],d[1]); x.closePath(); x.fill(); }
function car(x,sx,sy,sc,col,me){ const w=sc*ROADW*W/2*.55, h=w*.55; if(w<2) return; x.fillStyle="rgba(0,0,0,.25)"; x.fillRect(sx-w/2,sy-h*.12,w,h*.18);
  x.fillStyle="#1b1418"; x.fillRect(sx-w*.48,sy-h*.35,w*.16,h*.35); x.fillRect(sx+w*.32,sy-h*.35,w*.16,h*.35);
  x.fillStyle=col; x.beginPath(); x.moveTo(sx-w*.46,sy-h*.25); x.lineTo(sx+w*.46,sy-h*.25); x.lineTo(sx+w*.42,sy-h*.7); x.lineTo(sx+w*.26,sy-h); x.lineTo(sx-w*.26,sy-h); x.lineTo(sx-w*.42,sy-h*.7); x.closePath(); x.fill();
  x.fillStyle="rgba(30,40,70,.85)"; x.beginPath(); x.moveTo(sx-w*.3,sy-h*.72); x.lineTo(sx+w*.3,sy-h*.72); x.lineTo(sx+w*.22,sy-h*.95); x.lineTo(sx-w*.22,sy-h*.95); x.closePath(); x.fill();
  x.fillStyle="#ff3b3b"; x.fillRect(sx-w*.42,sy-h*.5,w*.14,h*.1); x.fillRect(sx+w*.28,sy-h*.5,w*.14,h*.1); if(me){ x.fillStyle="#fff"; x.font=`${Math.max(8,h*.22)}px system-ui`; x.textAlign="center"; x.fillText("♥",sx,sy-h*.32); } }
function paint(){ if(!CV) return; const x=CV.getContext("2d"); x.save(); if(g&&g.shake>0) x.translate((Math.random()-.5)*6,(Math.random()-.5)*4);
  const sky=x.createLinearGradient(0,0,0,H*.6); sky.addColorStop(0,"#5b8cff"); sky.addColorStop(1,"#ffc2dd"); x.fillStyle=sky; x.fillRect(0,0,W,H);
  const off=g?(g.pos/trackLen)*W*3+g.x*20:0; x.fillStyle="#b07ac9"; for(let i=-1;i<5;i++){ const bx=((i*160-off*.3)%(W+160)+W+160)%(W+160)-160; x.beginPath(); x.moveTo(bx,H*.5); x.lineTo(bx+80,H*.28); x.lineTo(bx+160,H*.5); x.fill(); }
  x.fillStyle="#8f5bb0"; for(let i=-1;i<6;i++){ const bx=((i*120-off*.6)%(W+120)+W+120)%(W+120)-120; x.beginPath(); x.moveTo(bx,H*.52); x.lineTo(bx+60,H*.38); x.lineTo(bx+120,H*.52); x.fill(); }
  if(!g){ x.restore(); return; }
  const base=seg(g.pos), bp=(g.pos%SEG)/SEG, pseg=seg(g.pos+SEG*3), py=pseg.p1.y+(pseg.p2.y-pseg.p1.y)*((g.pos+SEG*3)%SEG/SEG), camY=py+CAMH;
  let maxy=H, xo=0, dx=-(base.curve*bp); const drawn=[];
  for(let n=0;n<DRAW;n++){ const s=segs[(base.i+n)%segs.length], loop=s.i<base.i; s.p1.x=xo-g.x*ROADW; s.p2.x=xo+dx-g.x*ROADW;
    project(s.p1,0,camY,g.pos,loop); project(s.p2,0,camY,g.pos,loop); xo+=dx; dx+=s.curve; s.clip=maxy;
    if(s.p1.scale<=0||s.p2.sy>=maxy||s.p2.sy>=s.p1.sy) continue;
    const a=s.p1, b=s.p2, rw1=a.sw/6, rw2=b.sw/6;
    x.fillStyle=s.dark?"#6fbf6a":"#7fcf78"; x.fillRect(0,b.sy,W,a.sy-b.sy);
    poly(x,[a.sx-a.sw-rw1,a.sy],[a.sx-a.sw,a.sy],[b.sx-b.sw,b.sy],[b.sx-b.sw-rw2,b.sy],s.dark?"#ff5fa2":"#ffffff");
    poly(x,[a.sx+a.sw+rw1,a.sy],[a.sx+a.sw,a.sy],[b.sx+b.sw,b.sy],[b.sx+b.sw+rw2,b.sy],s.dark?"#ff5fa2":"#ffffff");
    poly(x,[a.sx-a.sw,a.sy],[a.sx+a.sw,a.sy],[b.sx+b.sw,b.sy],[b.sx-b.sw,b.sy],s.dark?"#5a5560":"#625d68");
    if(!s.dark){ const lw1=a.sw/40, lw2=b.sw/40; for(let l=1;l<LANES;l++){ const la=a.sx-a.sw+a.sw*2*l/LANES, lb=b.sx-b.sw+b.sw*2*l/LANES; poly(x,[la-lw1,a.sy],[la+lw1,a.sy],[lb+lw2,b.sy],[lb-lw2,b.sy],"#f2f2f2"); } }
    maxy=b.sy; drawn.push(s); }
  for(let n=drawn.length-1;n>=0;n--){ const s=drawn[n]; s.cars.forEach(c=>{ const p=((c.z%SEG)/SEG); const sc=s.p1.scale+(s.p2.scale-s.p1.scale)*p; const sx=s.p1.sx+(s.p2.sx-s.p1.sx)*p+sc*c.off*ROADW*W/2; const sy=s.p1.sy+(s.p2.sy-s.p1.sy)*p; if(sy>s.clip+2) return; car(x,sx,sy,sc,c.col,false); }); }
  const bounce=g.speed>0?Math.round(Math.sin(performance.now()/60)*g.speed/MAXS*1.5):0; car(x,W/2,H-12+bounce,120/(ROADW*W/2*.55),"#ff5fa2",true);
  if(g.msg&&performance.now()-g.msg[1]<1400){ x.fillStyle="#fff"; x.font="700 26px system-ui"; x.textAlign="center"; x.fillText(g.msg[0],W/2,70); }
  x.fillStyle="rgba(0,0,0,.35)"; x.fillRect(W-110,H-30,100,20); x.fillStyle="#ffd84d"; x.fillRect(W-108,H-28,96*g.speed/MAXS,16); x.fillStyle="#fff"; x.font="12px system-ui"; x.textAlign="right"; x.fillText(Math.round(g.speed/MAXS*240)+" km/h",W-14,H-36);
  if(!g.started){ x.fillStyle="rgba(20,10,16,.55)"; x.fillRect(0,0,W,H); x.fillStyle="#fff"; x.textAlign="center"; x.font="700 26px system-ui"; x.fillText("toca em acelerar 🏁",W/2,H/2); }
  if(g.over){ x.fillStyle="rgba(20,10,16,.7)"; x.fillRect(0,0,W,H); x.fillStyle="#fff"; x.textAlign="center"; x.font="700 30px system-ui"; x.fillText("acabou o tempo!",W/2,H/2-10); x.font="18px system-ui"; x.fillText(`${(g.dist/SEG/50).toFixed(1)} km rodados`,W/2,H/2+22); }
  x.restore(); }
async function end(){ const km=+(g.dist/SEG/50).toFixed(1); const b=await best(); if(km>b.best){ b.best=km; J().saveProg(); const e=$("#crB"); if(e) e.textContent=km; toast("recorde novo 🏆"); } if(km>=12&&window.BeleLoja){ const gg=window.BeleLoja.earn("game",3,15); if(gg) toast(`+${gg} 🪙 piloto(a) brabo`); } }
})();
