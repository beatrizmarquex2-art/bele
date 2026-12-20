/* ======== BELE · premium: mini bateria + aquário ======== */
(function(){
const PR=window.BelePrem; if(!PR) return; const B=window.B, {S,el,toast,nameOf}=B;
const {P,pput,charge,pay,chip,bx,uidx,overlay}=PR;
const rnd=(a,b)=>a+Math.random()*(b-a);
const ez=t=>1-Math.pow(1-t,3);

/* =========================== BATERIA =========================== */
let AC=null; const ac=()=>{ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(AC&&AC.state==="suspended") AC.resume(); return AC; };
function noiseBuf(a,d){ const n=Math.floor(a.sampleRate*d), b=a.createBuffer(1,n,a.sampleRate), x=b.getChannelData(0); for(let i=0;i<n;i++) x[i]=Math.random()*2-1; return b; }
let NB=null;
function env(a,g,t,at,dec,peak){ g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+at); g.gain.exponentialRampToValueAtTime(0.0001,t+at+dec); }
function sound(id,vel){ const a=ac(); if(!a) return; const t=a.currentTime+.005, v=.55+.45*(vel||1); if(!NB) NB=noiseBuf(a,1.5);
  const out=a.createGain(); out.gain.value=.9; out.connect(a.destination);
  const tone=(f0,f1,dec,type,peak)=>{ const o=a.createOscillator(), g=a.createGain(); o.type=type||"sine"; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dec); env(a,g,t,.003,dec,peak*v); o.connect(g); g.connect(out); o.start(t); o.stop(t+dec+.05); };
  const noise=(type,freq,q,dec,peak)=>{ const s=a.createBufferSource(); s.buffer=NB; const f=a.createBiquadFilter(); f.type=type; f.frequency.value=freq; f.Q.value=q||1; const g=a.createGain(); env(a,g,t,.002,dec,peak*v); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t+dec+.05); };
  if(id==="kick"){ tone(150,42,.28,"sine",1); noise("lowpass",900,.7,.03,.35); }
  else if(id==="snare"){ tone(210,150,.12,"triangle",.5); noise("bandpass",2200,.8,.2,.8); }
  else if(id==="hat"){ noise("highpass",7500,.7,.06,.5); }
  else if(id==="tom1"){ tone(230,120,.28,"sine",.9); noise("lowpass",1500,.7,.02,.2); }
  else if(id==="tom2"){ tone(180,95,.32,"sine",.9); noise("lowpass",1500,.7,.02,.2); }
  else if(id==="floor"){ tone(120,62,.42,"sine",1); noise("lowpass",1200,.7,.02,.2); }
  else if(id==="crash"){ noise("highpass",3200,.6,1.3,.55); noise("bandpass",6500,1.2,.9,.3); }
  else if(id==="ride"){ noise("bandpass",7000,2,.5,.28); tone(1400,1250,.45,"triangle",.12); } }
const PADS=[ /* ordem de desenho (trás → frente) */
 {id:"crash",x:30,y:24,rx:15,ry:5,c:"#ffd166",cym:1,key:"1"},{id:"ride",x:130,y:28,rx:17,ry:5,c:"#f4b942",cym:1,key:"2"},
 {id:"tom1",x:62,y:42,rx:12,ry:9,c:"#ff5fa2",key:"3"},{id:"tom2",x:98,y:42,rx:12,ry:9,c:"#ff5fa2",key:"4"},
 {id:"hat",x:22,y:62,rx:13,ry:4,c:"#ffe08a",cym:1,key:"5"},{id:"floor",x:124,y:76,rx:16,ry:12,c:"#d6336c",key:"6"},
 {id:"snare",x:58,y:80,rx:15,ry:8,c:"#e8e2da",key:"7"},{id:"kick",x:82,y:98,rx:22,ry:18,c:"#ff5fa2",key:"8",front:1}];
const GUIDE=[["hat","kick"],["hat"],["hat","snare"],["hat"],["hat","kick"],["hat","kick"],["hat","snare"],["hat"]];
function openBat(){ let session=false, raf=0, bpm=90, guide=false, step=-1, nextT=0, metro=false; const hit={}; const sparks=[]; let cv=null, x=null, lw=160, lh=120;
  overlay("🥁 mini bateria",api=>{
    const draw=ts=>{ raf=requestAnimationFrame(draw); if(!x) return; const t=performance.now()/1000; x.imageSmoothingEnabled=false; x.clearRect(0,0,lw,lh);
      const bg=x.createLinearGradient(0,0,0,lh); bg.addColorStop(0,"#1d0f17"); bg.addColorStop(1,"#3a2030"); x.fillStyle=bg; x.fillRect(0,0,lw,lh); x.fillStyle="#2a1622"; x.fillRect(0,100,lw,20); for(let i=0;i<10;i++){ x.fillStyle="#1d0f17"; x.fillRect(i*18,100,1,20); }
      /* luzes de palco */ for(let i=0;i<6;i++){ const on=(Math.sin(t*2+i)+1)/2; x.fillStyle=`rgba(255,95,162,${.08+on*.12})`; x.beginPath(); x.moveTo(15+i*26,0); x.lineTo(5+i*26,100); x.lineTo(35+i*26,100); x.closePath(); x.fill(); }
      const gl=guide?GUIDE[(step<0?0:step)%8]:[];
      PADS.forEach(p=>{ const h=hit[p.id]||0, bnc=1+.1*h, ry=p.ry*bnc, rx=p.rx*(1+.05*h), tilt=p.cym?Math.sin(t*20)*h*1.2:0;
        /* suporte */ x.fillStyle="#6a6a78"; if(p.cym){ x.fillRect(p.x-1,p.y,2,p.id==="hat"?38:78-p.y+10); } else if(p.id!=="kick"&&p.id!=="snare"){ x.fillRect(p.x-1,p.y+ry,2,12); }
        if(p.id==="kick"){ x.fillStyle="#12090e"; x.beginPath(); x.ellipse(p.x,p.y,rx+3,ry+3,0,0,7); x.fill(); x.fillStyle=p.c; x.beginPath(); x.ellipse(p.x,p.y,rx,ry,0,0,7); x.fill(); x.fillStyle="#f6e9ee"; x.beginPath(); x.ellipse(p.x,p.y,rx-4,ry-4,0,0,7); x.fill(); x.fillStyle="#ff5fa2"; x.font="bold 9px 'Pixelify Sans',monospace"; x.textAlign="center"; x.fillText("♥",p.x,p.y+3); }
        else if(p.cym){ x.fillStyle="#7a5a10"; x.beginPath(); x.ellipse(p.x,p.y+tilt+1.5,rx,ry,0,0,7); x.fill(); x.fillStyle=p.c; x.beginPath(); x.ellipse(p.x,p.y+tilt,rx,ry,0,0,7); x.fill(); x.fillStyle="#fff6c8"; x.beginPath(); x.ellipse(p.x-3,p.y+tilt-1,rx*.4,ry*.3,0,0,7); x.fill(); }
        else { x.fillStyle="#12090e"; x.fillRect(p.x-rx-1,p.y,rx*2+2,ry+4); x.fillStyle=p.c; x.fillRect(p.x-rx,p.y,rx*2,ry+2); x.fillStyle="#12090e"; x.beginPath(); x.ellipse(p.x,p.y,rx+1,ry*bnc+1,0,0,7); x.fill(); x.fillStyle="#f6e9ee"; x.beginPath(); x.ellipse(p.x,p.y,rx,ry*bnc,0,0,7); x.fill(); x.strokeStyle=p.c; x.lineWidth=1.5; x.beginPath(); x.ellipse(p.x,p.y,rx-1,ry*bnc-1,0,0,7); x.stroke(); }
        if(gl.includes(p.id)){ x.strokeStyle="#ffe066"; x.lineWidth=2; x.globalAlpha=.55+.45*Math.sin(t*14); x.beginPath(); x.ellipse(p.x,p.y,p.rx+4,p.ry+4,0,0,7); x.stroke(); x.globalAlpha=1; }
        if(h>0){ x.fillStyle=`rgba(255,255,255,${h*.45})`; x.beginPath(); x.ellipse(p.x,p.y,p.rx,p.ry,0,0,7); x.fill(); hit[p.id]=Math.max(0,h-.07); } });
      sparks.forEach(s=>{ s.l-=.04; s.x+=s.vx; s.y+=s.vy; s.vy+=.08; x.globalAlpha=Math.max(0,s.l); x.fillStyle=s.c; x.fillRect(Math.round(s.x),Math.round(s.y),2,2); }); x.globalAlpha=1; while(sparks.length&&sparks[0].l<=0) sparks.shift();
      if(guide||metro){ const a=ac(); if(a){ while(nextT<a.currentTime+.1){ step++; if(metro&&step%2===0){ const o=a.createOscillator(), g=a.createGain(); o.frequency.value=step%8===0?1500:1000; g.gain.setValueAtTime(.08,nextT); g.gain.exponentialRampToValueAtTime(.0001,nextT+.04); o.connect(g); g.connect(a.destination); o.start(nextT); o.stop(nextT+.05); } nextT+=60/bpm/2; } } } };
    const strike=(p,vel)=>{ hit[p.id]=1; sound(p.id,vel); for(let i=0;i<6;i++) sparks.push({x:p.x+rnd(-p.rx,p.rx),y:p.y,vx:rnd(-1,1),vy:rnd(-1.6,-.4),l:1,c:["#ffe066","#ff9ecb","#fff"][i%3]}); try{ navigator.vibrate&&navigator.vibrate(12); }catch(e){} if(window.BeleScene) window.BeleScene.burst&&0; };
    const pick=(px,py)=>{ for(let i=PADS.length-1;i>=0;i--){ const p=PADS[i]; const dx=(px-p.x)/(p.rx+3), dy=(py-p.y)/(p.ry+3); if(dx*dx+dy*dy<=1) return p; } return null; };
    const render=()=>{ const b=api.body; b.innerHTML=""; if(!session){ const d=bx("antes de tocar"); const first=!PR.myUse("bat"); d.append(el("p",null,first?"a primeira sessão é grátis ✦ depois cada sessão custa 4 🪙 (vale até você sair daqui).":"cada sessão custa 4 🪙 e vale até você sair daqui.")); const go_=el("button","btn primary block",first?"começar a tocar (grátis)":"começar a tocar · 4 🪙"); go_.onclick=async()=>{ if(!(await charge("bat",4,"sessão de bateria"))) return; session=true; ac(); render(); }; d.append(go_); b.append(d); return; }
      const w=bx(); cv=el("canvas"); cv.width=lw; cv.height=lh; cv.style.cssText="width:100%;image-rendering:pixelated;image-rendering:crisp-edges;touch-action:none;display:block;border:3px solid var(--line);background:#12090e"; x=cv.getContext("2d"); w.append(cv); b.append(w);
      cv.addEventListener("pointerdown",e=>{ e.preventDefault(); const r=cv.getBoundingClientRect(); const p=pick((e.clientX-r.left)/r.width*lw,(e.clientY-r.top)/r.height*lh); if(p) strike(p,1); });
      const c=bx("ritmo"); const row=el("div","chips"); const gb=chip(guide?"⏹ parar o guia":"🎯 guia: rock básico",()=>{ guide=!guide; step=-1; nextT=ac()?ac().currentTime+.1:0; render(); },guide); const mb=chip(metro?"🔔 metrônomo ligado":"🔕 metrônomo",()=>{ metro=!metro; if(metro){ step=-1; nextT=ac()?ac().currentTime+.1:0; } render(); },metro); row.append(gb,mb); c.append(row); const sl=el("div","row"); sl.style.cssText="display:flex;align-items:center;gap:10px;margin-top:10px"; const bl=el("span",null,bpm+" bpm"); const rg=el("input"); rg.type="range"; rg.min=50; rg.max=160; rg.value=bpm; rg.style.flex="1"; rg.oninput=()=>{ bpm=+rg.value; bl.textContent=bpm+" bpm"; }; sl.append(el("span","hint","andamento"),rg,bl); c.append(sl); c.append(el("p","hint","toca nos tambores e pratos (dá pra tocar com vários dedos). o guia acende onde bater: chimbal sempre, bumbo e caixa alternando.")); b.append(c); };
    api.rerender=()=>{}; render(); raf=requestAnimationFrame(draw); api.cleanup=()=>cancelAnimationFrame(raf); },()=>{ cancelAnimationFrame(raf); if(AC){ try{ AC.suspend(); }catch(e){} } }); }

/* =========================== AQUÁRIO =========================== */
const COLORS=["#ff8a3d","#ffd84d","#7fb8ff","#ff5fa2","#8fe3a0","#c48bff","#ffffff","#2de2e6","#e23b3b"];
const SPECIES=[["palhaco","🐠 palhaço"],["tetra","🐟 neon"],["baiacu","🐡 baiacu"],["dourado","🐟 dourado"],["anjo","🔺 peixe-anjo"],["betta","🎀 betta"]];
const PETS=[["tartaruga","🐢 tartaruga"],["estrela","⭐ estrela-do-mar"],["caranguejo","🦀 caranguejo"],["agua-viva","🪼 água-viva"],["cavalo","🐴 cavalo-marinho"]];
const FC={};
function shade(h,f){ const n=parseInt(h.slice(1),16); let r=n>>16&255,g=n>>8&255,b=n&255; const m=v=>Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f))); return "rgb("+m(r)+","+m(g)+","+m(b)+")"; }
function fishCanvas(sp,col){ const key=sp+col; if(FC[key]) return FC[key]; const L=sp==="baiacu"?9:sp==="anjo"?9:11, H=sp==="anjo"?11:sp==="baiacu"?9:sp==="tetra"?4:sp==="betta"?5:6, tl=sp==="betta"?6:sp==="dourado"?4:3; const W=L+tl+2, Hh=H+(sp==="betta"?5:sp==="anjo"?4:2)+2; const c=document.createElement("canvas"); c.width=W; c.height=Hh; const g=c.getContext("2d"); const cy=Math.floor(Hh/2); const R=(x,y,w,h,col2)=>{ g.fillStyle=col2; g.fillRect(x,y,w,h); }; const dk=shade(col,-.3), lt=shade(col,.35);
  const ox=tl+1; /* corpo */
  for(let x=0;x<L;x++){ const u=(x+.5)/L; let hh=Math.sqrt(Math.max(0,1-Math.pow(u*2-1+(sp==="tetra"?0:-.12),2)))*H/2; if(sp==="anjo") hh=Math.max(1,(1-Math.abs(u-.45)*1.7)*H/2.6+1); hh=Math.max(1,Math.round(hh)); for(let y=-hh;y<=hh;y++){ R(ox+x,cy+y,1,1,y>hh*.35?dk:(y<-hh*.4?lt:col)); } }
  /* cauda */ for(let i=0;i<tl;i++){ const th=Math.round((i+1)*(sp==="betta"?1.1:sp==="dourado"?.9:.7)); for(let y=-th;y<=th;y++) R(ox-1-(tl-1-i),cy+y,1,1,(y+i)%2?dk:col); }
  /* nadadeiras */ if(sp==="anjo"){ for(let i=0;i<5;i++){ R(ox+3+i,cy-5-(4-Math.abs(i-2)),1,1+(4-Math.abs(i-2)),dk); R(ox+3+i,cy+5,1,1+(4-Math.abs(i-2)),dk); } } else if(sp==="betta"){ for(let i=0;i<4;i++){ R(ox+3+i,cy-H/2-2+i%2,1,2,lt); R(ox+2+i,cy+H/2+1,1,3-i%2,lt); } } else if(sp!=="baiacu"){ R(ox+3,cy-Math.ceil(H/2)-1,3,1,dk); R(ox+4,cy+Math.floor(H/2)+1,2,1,dk); }
  /* padrões */ if(sp==="palhaco"){ [3,7].forEach(x=>{ R(ox+x,cy-3,1,7,"#fff"); R(ox+x-1,cy-2,1,5,"#222"); R(ox+x+1,cy-2,1,5,"#222"); }); }
  if(sp==="tetra"){ R(ox+1,cy,L-3,1,"#2de2e6"); R(ox+L-5,cy+1,4,1,"#e23b3b"); }
  if(sp==="baiacu"){ for(let i=0;i<5;i++){ R(ox+1+i*2,cy-5,1,1,"#fff"); R(ox+1+i*2,cy+5,1,1,"#fff"); } R(ox+3,cy+1,4,2,"#fff3c4"); R(ox+L-2,cy+2,2,1,"#a33"); }
  if(sp==="anjo"){ [3,6].forEach(x=>R(ox+x,cy-3,1,7,"rgba(0,0,0,.55)")); }
  /* olho */ R(ox+L-3,cy-1,2,2,"#fff"); R(ox+L-2,cy-1,1,1,"#111");
  FC[key]=c; return c; }
function petDraw(g,t,type,x,y,dir,tt){ const R=(a,b,w,h,c)=>{ g.fillStyle=c; g.fillRect(Math.round(a),Math.round(b),w,h); };
  if(type==="tartaruga"){ const f=Math.sin(tt*5)>0?1:0; R(x-9,y-5,17,10,"#2f8a4a"); R(x-8,y-6,15,2,"#3fae62"); for(let i=0;i<3;i++) R(x-6+i*5,y-4,3,3,"#1f6a38"); R(x+7,y-3,5,4,"#8fd38f"); R(x+10,y-3,1,1,"#111"); R(x-3,y+5,5,2+f,"#8fd38f"); R(x+3,y+4,4,2+(1-f),"#8fd38f"); R(x-11,y,3,2,"#8fd38f"); R(x-4,y-8-f,5,2,"#8fd38f"); }
  else if(type==="estrela"){ R(x-1,y-5,3,11,"#ff8a6b"); R(x-5,y-1,11,3,"#ff8a6b"); R(x-4,y-4,2,2,"#ff8a6b"); R(x+3,y-4,2,2,"#ff8a6b"); R(x-4,y+3,2,2,"#ff8a6b"); R(x+3,y+3,2,2,"#ff8a6b"); R(x,y,1,1,"#ffd0b8"); }
  else if(type==="caranguejo"){ const w=Math.floor(tt*6)%2; R(x-5,y-2,11,5,"#e23b3b"); R(x-6,y-6-w,2,4,"#e23b3b"); R(x+5,y-6-(1-w),2,4,"#e23b3b"); R(x-3,y-4,1,2,"#111"); R(x+3,y-4,1,2,"#111"); for(let i=0;i<3;i++){ R(x-7,y+1+i,2,1,"#b52a2a"); R(x+6,y+1+i,2,1,"#b52a2a"); } }
  else if(type==="agua-viva"){ const p=Math.sin(tt*3); R(x-6,y-5,13,5,"rgba(255,160,230,.85)"); R(x-5,y-7,11,2,"rgba(255,200,240,.85)"); for(let i=0;i<5;i++){ for(let k=0;k<7;k++) R(x-5+i*2+Math.round(Math.sin(tt*4+k*.7+i)*1),y+k,1,1,"rgba(255,170,230,.7)"); } R(x-3,y-4,1,1,"#a35"); R(x+3,y-4,1,1,"#a35"); void p; }
  else if(type==="cavalo"){ const b=Math.sin(tt*3)>0?1:0; R(x-2,y-8,5,5,"#ffd84d"); R(x+3,y-7,3,2,"#ffd84d"); R(x-3,y-3,5,8,"#f4b942"); R(x-1,y+5,3,4+b,"#e0a02a"); R(x-3,y+8+b,3,2,"#e0a02a"); R(x-5,y-3,2,5,"#ffe08a"); R(x,y-7,1,1,"#111"); } }
function openAcq(){ let sel=null, raf=0; const E={}; const flakes=[]; const bub=[]; const food={t:0}; let cv,x; const LW=160,LH=120;
  const SAND=100, TOP=6;
  overlay("🐠 aquário",api=>{
    const sim=()=>{ const A=P().acq; (A.fish||[]).forEach(f=>{ if(!E[f.id]) E[f.id]={x:rnd(20,140),y:-8,vx:rnd(-.3,.3)||.2,vy:.6,tx:rnd(14,146),ty:rnd(14,SAND-18),w:0}; });
      Object.keys(E).forEach(id=>{ if(!(A.fish||[]).some(f=>f.id===id)&&!(A.pets||[]).some(f=>f.id===id)) delete E[id]; });
      (A.pets||[]).forEach(p=>{ if(!E[p.id]) E[p.id]={x:rnd(30,130),y:p.t==="estrela"||p.t==="caranguejo"?SAND+4:rnd(20,70),vx:.1,vy:0,tx:rnd(20,140),ty:rnd(20,70),w:0}; }); };
    const draw=ts=>{ raf=requestAnimationFrame(draw); if(!x) return; const t=ts/1000, A=P().acq; sim(); x.imageSmoothingEnabled=false; x.clearRect(0,0,LW,LH);
      const wg=x.createLinearGradient(0,0,0,LH); wg.addColorStop(0,"#4fc3e6"); wg.addColorStop(.6,"#1d7aa6"); wg.addColorStop(1,"#0e3f5c"); x.fillStyle=wg; x.fillRect(0,0,LW,LH);
      for(let i=0;i<4;i++){ x.fillStyle=`rgba(255,255,255,${.05+.03*Math.sin(t+i)})`; x.beginPath(); x.moveTo(20+i*40+Math.sin(t*.5+i)*6,0); x.lineTo(5+i*40,SAND); x.lineTo(35+i*40,SAND); x.closePath(); x.fill(); }
      x.fillStyle="rgba(255,255,255,.35)"; for(let i=0;i<LW;i+=4){ x.fillRect(i,1+Math.round(Math.sin(t*2+i*.4)),3,1); }
      /* algas atrás */ const na=Math.max(1,A.alga||0); for(let i=0;i<na;i++){ const bx=10+((i*47)%140), h=18+((i*13)%16); for(let k=0;k<h;k++){ const sway=Math.round(Math.sin(t*1.6+k*.35+i)*(1+k/10)); x.fillStyle=k%3?"#2fae6a":"#3fcf86"; x.fillRect(bx+sway,SAND-k,2,1); } }
      /* peixes */ const flk=flakes.slice();
      (A.fish||[]).forEach((f,idx)=>{ const e=E[f.id]; if(!e) return; let near=null,nd=1e9; flk.forEach(fl=>{ const d=Math.hypot(fl.x-e.x,fl.y-e.y); if(d<nd){ nd=d; near=fl; } });
        if(near&&nd<70){ e.tx=near.x; e.ty=near.y; } else if(Math.hypot(e.tx-e.x,e.ty-e.y)<4||Math.random()<.004){ e.tx=rnd(12,148); e.ty=rnd(14,SAND-16); }
        const sp=(near&&nd<70?.9:.38)*(f.sp==="baiacu"?.7:f.sp==="betta"?.8:1.1); const dx=e.tx-e.x, dy=e.ty-e.y, d=Math.hypot(dx,dy)||1; e.vx+=(dx/d*sp-e.vx)*.04; e.vy+=(dy/d*sp-e.vy)*.04; e.x+=e.vx; e.y+=e.vy; if(Math.abs(e.vx)>.05) e.dir=e.vx>0?1:-1; e.dir=e.dir||1; if(near&&nd<4){ const i=flakes.indexOf(near); if(i>=0) flakes.splice(i,1); bub.push({x:e.x,y:e.y,r:1,v:.3}); }
        const c=fishCanvas(f.sp||"palhaco",f.c||"#ff8a3d"); const z=f.z||1, w=Math.round(c.width*z), h=Math.round(c.height*z); const bob=Math.sin(t*5+idx)*.6; x.save(); x.translate(Math.round(e.x),Math.round(e.y+bob)); if(e.dir<0) x.scale(-1,1); x.drawImage(c,-Math.round(w/2),-Math.round(h/2),w,h); x.restore(); e.w=w; e.h=h;
        if(sel===f.id){ x.strokeStyle="#ffe066"; x.lineWidth=1; x.strokeRect(Math.round(e.x-w/2)-2,Math.round(e.y-h/2)-2,w+4,h+4); x.fillStyle="#ffe066"; x.font="8px 'Pixelify Sans',monospace"; x.textAlign="center"; x.fillText(f.n||"peixe",e.x,e.y-h/2-5); } });
      /* bichos */ (A.pets||[]).forEach(p=>{ const e=E[p.id]; if(!e) return; if(p.t==="tartaruga"||p.t==="agua-viva"||p.t==="cavalo"){ if(Math.hypot(e.tx-e.x,e.ty-e.y)<4||Math.random()<.003){ e.tx=rnd(18,142); e.ty=p.t==="tartaruga"?rnd(24,70):rnd(16,64); } const dx=e.tx-e.x,dy=e.ty-e.y,d=Math.hypot(dx,dy)||1; const sp=p.t==="tartaruga"?.2:p.t==="cavalo"?.12:.15; e.x+=dx/d*sp; e.y+=dy/d*sp; if(Math.abs(dx)>1) e.dir=dx>0?1:-1; } else if(p.t==="caranguejo"){ if(Math.abs(e.tx-e.x)<3||Math.random()<.004) e.tx=rnd(14,146); e.x+=Math.sign(e.tx-e.x)*.22; } e.dir=e.dir||1; x.save(); x.translate(0,0); if(p.t==="tartaruga"&&e.dir<0){ x.translate(Math.round(e.x)*2,0); x.scale(-1,1); } petDraw(x,t,p.t,e.x,e.y,e.dir,t); x.restore(); if(p.t==="tartaruga"&&Math.random()<.01) bub.push({x:e.x+(e.dir>0?10:-10),y:e.y-4,r:1,v:.35}); });
      /* areia e conchas */ x.fillStyle="#e8c88a"; x.fillRect(0,SAND,LW,LH-SAND); x.fillStyle="#d4ad6a"; for(let i=0;i<30;i++) x.fillRect((i*37)%LW,SAND+2+(i*11)%16,2,1); x.fillStyle="#f4e0b0"; x.fillRect(0,SAND,LW,1);
      for(let i=0;i<(A.shells||0);i++){ const sx=14+((i*53)%130), sy=SAND+5+((i*7)%10); x.fillStyle=i%2?"#ff9ecb":"#fff3e0"; x.fillRect(sx,sy,6,4); x.fillRect(sx+1,sy-1,4,1); x.fillStyle=i%2?"#d6609a":"#d8c9b0"; x.fillRect(sx+2,sy,1,4); x.fillRect(sx+4,sy,1,3); }
      for(let i=0;i<Math.max(1,(A.alga||0)-1);i++){ const bx=24+((i*61)%120), h=10+((i*7)%12); for(let k=0;k<h;k++){ const sway=Math.round(Math.sin(t*1.9+k*.4+i*2)*(1+k/12)); x.fillStyle=k%3?"#1f9a5a":"#2fbf78"; x.fillRect(bx+sway,SAND+8-k,2,1); } }
      /* comida e bolhas */ flakes.forEach(fl=>{ fl.y+=.22; fl.x+=Math.sin(t*3+fl.s)*.12; x.fillStyle="#ffcf70"; x.fillRect(Math.round(fl.x),Math.round(fl.y),2,1); if(fl.y>SAND+2) fl.dead=true; }); for(let i=flakes.length-1;i>=0;i--) if(flakes[i].dead) flakes.splice(i,1);
      if(Math.random()<.04) bub.push({x:rnd(10,150),y:SAND,r:1,v:rnd(.15,.35)}); bub.forEach(b=>{ b.y-=b.v; b.x+=Math.sin(b.y*.2)*.15; x.strokeStyle="rgba(255,255,255,.6)"; x.strokeRect(Math.round(b.x),Math.round(b.y),b.r+1,b.r+1); }); for(let i=bub.length-1;i>=0;i--) if(bub[i].y<TOP) bub.splice(i,1);
      x.fillStyle="rgba(255,255,255,.12)"; x.fillRect(0,0,3,LH); };
    const pickFish=(px,py)=>{ const A=P().acq; for(const f of (A.fish||[]).slice().reverse()){ const e=E[f.id]; if(e&&Math.abs(px-e.x)<(e.w||12)/2+3&&Math.abs(py-e.y)<(e.h||8)/2+3) return f.id; } return null; };
    const render=()=>{ const b=api.body; const A=P().acq; const keepScroll=b.scrollTop; b.innerHTML=""; const w=bx(); cv=el("canvas"); cv.width=LW; cv.height=LH; cv.style.cssText="width:100%;image-rendering:pixelated;image-rendering:crisp-edges;display:block;border:4px solid #cfe6ee;background:#1d7aa6;touch-action:manipulation"; x=cv.getContext("2d"); w.append(cv); b.append(w);
      cv.addEventListener("pointerdown",e=>{ const r=cv.getBoundingClientRect(); const id=pickFish((e.clientX-r.left)/r.width*LW,(e.clientY-r.top)/r.height*LH); sel=id; render(); });
      const add=bx("colocar no aquário"); const r1=el("div","chips"); const lim=(n,max,fn)=>{ if(n>=max){ toast("já tá cheio por aqui 🐠"); return; } fn(); };
      r1.append(chip("🐠 peixe · 4 🪙",()=>lim((A.fish||[]).length,8,()=>{ const p=el("div","chips"); p.style.marginTop="8px"; SPECIES.forEach(([k,l])=>p.append(chip(l,async()=>{ if(!(await pay(4,"peixe novo"))) return; const f={id:uidx(),sp:k,c:COLORS[Math.floor(Math.random()*COLORS.length)],z:1,n:"peixe "+((A.fish||[]).length+1)}; await pput(s=>{ s.acq.fish=(s.acq.fish||[]).concat([f]); }); sel=f.id; if(window.BeleFX) window.BeleFX.burst(innerWidth/2,innerHeight*.3,["💦","🫧"],8,90); }))); r1.after(p); })));
      r1.append(chip("🌿 alga · 4 🪙",()=>lim(A.alga||0,6,async()=>{ if(!(await pay(4,"alga"))) return; await pput(s=>{ s.acq.alga=(s.acq.alga||0)+1; }); })),chip("🐚 concha · 4 🪙",()=>lim(A.shells||0,6,async()=>{ if(!(await pay(4,"concha"))) return; await pput(s=>{ s.acq.shells=(s.acq.shells||0)+1; }); })),chip("🍤 alimentar · 2 🪙",async()=>{ if(!(await pay(2,"ração"))) return; for(let i=0;i<14;i++) setTimeout(()=>flakes.push({x:rnd(20,140),y:TOP,s:Math.random()*9}),i*70); }));
      add.append(r1); const r2=el("div","chips"); r2.style.marginTop="10px"; r2.append(chip("🐢 tartaruga e outros bichos · 20 🪙",()=>lim((A.pets||[]).length,5,()=>{ const p=el("div","chips"); p.style.marginTop="8px"; PETS.forEach(([k,l])=>p.append(chip(l,async()=>{ if(!(await pay(20,"bichinho novo"))) return; await pput(s=>{ s.acq.pets=(s.acq.pets||[]).concat([{id:uidx(),t:k}]); }); if(window.BeleFX) window.BeleFX.burst(innerWidth/2,innerHeight*.3,["✨","🫧"],8,90); }))); r2.after(p); }))); add.append(r2); add.append(el("p","hint","se não alimentar não acontece nada, os peixes ficam bem do mesmo jeito ✦")); b.append(add);
      const fl=bx("seus peixes (toca no peixe lá em cima ou aqui)"); const chips=el("div","chips"); (A.fish||[]).forEach(f=>{ const c=chip((f.n||"peixe"),()=>{ sel=f.id; render(); },sel===f.id); chips.append(c); }); if(!(A.fish||[]).length) chips.append(el("span","hint","nenhum peixe ainda")); fl.append(chips); b.append(fl);
      const f=(A.fish||[]).find(y=>y.id===sel); if(f){ const d={n:f.n,c:f.c,z:f.z||1,sp:f.sp}; const ed=bx("editar "+(f.n||"peixe")); const ni=el("input"); ni.value=f.n||""; ni.maxLength=14; ni.placeholder="nome"; ed.append(ni); const sw=el("div","psw"); sw.style.marginTop="10px"; COLORS.forEach(hx=>{ const bt=el("button"); bt.type="button"; bt.style.background=hx; bt.setAttribute("aria-pressed",String(hx===d.c)); bt.onclick=()=>{ d.c=hx; [...sw.children].forEach(y=>y.setAttribute("aria-pressed",String(y===bt))); upd(); }; sw.append(bt); }); ed.append(sw);
        const sz=el("div","chips"); sz.style.marginTop="10px"; [[1,"pequeno"],[1.5,"médio"],[2,"grande"]].forEach(([v,l])=>sz.append(chip(l,()=>{ d.z=v; [...sz.children].forEach(y=>y.setAttribute("aria-pressed","false")); sz.children[[1,1.5,2].indexOf(v)].setAttribute("aria-pressed","true"); upd(); },d.z===v))); ed.append(el("div","lbl","tamanho")); ed.lastChild.style.marginTop="12px"; ed.append(sz);
        const spc=el("div","chips"); spc.style.marginTop="6px"; SPECIES.forEach(([k,l],i)=>spc.append(chip(l,()=>{ d.sp=k; [...spc.children].forEach(y=>y.setAttribute("aria-pressed","false")); spc.children[i].setAttribute("aria-pressed","true"); upd(); },d.sp===k))); ed.append(el("div","lbl","espécie")); ed.lastChild.style.marginTop="12px"; ed.append(spc);
        const ok=el("button","btn primary block"); ok.style.marginTop="12px"; const cost=()=>{ const a1=(ni.value.trim()!==(f.n||"")||d.c!==f.c)?12:0, a2=d.z!==(f.z||1)?12:0, a3=d.sp!==f.sp?12:0; return a1+a2+a3; }; const upd=()=>{ const c=cost(); ok.textContent=c?`salvar · ${c} 🪙`:"nada pra salvar"; ok.disabled=!c; }; ni.oninput=upd; upd();
        ok.onclick=async()=>{ const c=cost(); if(!c) return; if(!(await pay(c,"cuidar do "+(f.n||"peixe")))) return; await pput(s=>{ const t2=(s.acq.fish||[]).find(y=>y.id===f.id); if(t2){ t2.n=ni.value.trim()||t2.n; t2.c=d.c; t2.z=d.z; t2.sp=d.sp; } }); toast("pronto ✦"); }; ed.append(ok); ed.append(el("p","hint","nome + cor = 12 🪙 · tamanho = 12 🪙 · espécie = 12 🪙 (cada grupo que mudar)")); const rm=chip("devolver o peixinho pro mar",async()=>{ await pput(s=>{ s.acq.fish=(s.acq.fish||[]).filter(y=>y.id!==f.id); }); sel=null; }); ed.append(rm); b.append(ed); }
      b.scrollTop=keepScroll; };
    api.rerender=render; render(); raf=requestAnimationFrame(draw); },()=>cancelAnimationFrame(raf)); }

/* ao comprar o aquário já vem com 2 peixinhos */
window.addEventListener("bele-prem-bought",e=>{ if(e.detail!=="acq") return; setTimeout(()=>pput(s=>{ if(!(s.acq.fish||[]).length){ s.acq.fish=[{id:uidx(),sp:"palhaco",c:"#ff8a3d",z:1,n:"Nemo"},{id:uidx(),sp:"tetra",c:"#7fb8ff",z:1,n:"Tetra"}]; s.acq.alga=Math.max(2,s.acq.alga||0); } }),1200); });
PR.OPEN.bat=openBat; PR.OPEN.acq=openAcq;
})();
