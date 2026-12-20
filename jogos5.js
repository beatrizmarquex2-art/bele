/* ======== BELE · jogos 5: blocos, pulo no céu, comidinha, bolo, potinhos, prateleira ======== */
(function(){
const {S,$,el,toast,shuffle,LOADERS}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const pick=a=>a[Math.floor(Math.random()*a.length)];
function rng(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function burst(t){ const b=el("div","burst",t); document.body.append(b); setTimeout(()=>b.remove(),1200); }
function earn(label){ const g=window.BeleLoja?window.BeleLoja.earn("game",3,15):0; toast(g?`+${g} 🪙 ${label}`:label); burst("⭐"); }
const J=()=>window.BeleJogos2;
async function st(k,def){ if(!S.me) return def; const p=await J().progOf(S.me); p.j5=p.j5||{}; if(!p.j5[k]) p.j5[k]=def; return p.j5[k]; }
const save=()=>J()&&J().saveProg();
const play=g=>J()&&J().countPlay(g);
const on=v=>S.view===v;
const GAMES=["blocos","pulo","comidinha","bolo","potinhos","prateleira"];
GAMES.forEach(g=>PARENT[g]="jogos");
const R={}; GAMES.forEach(g=>LOADERS[g]=()=>R[g]());
if(window.BeleGames){ const r=window.BeleGames.render; window.BeleGames.render=v=>{ r&&r(v); if(R[v]) R[v](); }; }
let AC=null; function tone(f,d=.12,type="sine",vol=.08){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.value=f; g.gain.setValueAtTime(vol,AC.currentTime); g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime+d); }catch(e){} }
const buzz=ms=>{ try{ navigator.vibrate&&navigator.vibrate(ms); }catch(e){} };
function rr(x,X,Y,W,H,r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+W,Y,X+W,Y+H,r); x.arcTo(X+W,Y+H,X,Y+H,r); x.arcTo(X,Y+H,X,Y,r); x.arcTo(X,Y,X+W,Y,r); x.closePath(); }
function mkCanvas(box,w,h,cls){ const wrap=el("div","smwrap"+(cls?" "+cls:"")); const c=el("canvas"); c.width=w; c.height=h; c.style.aspectRatio=`${w}/${h}`; wrap.append(c); box.append(wrap); return c; }
function blob(x,cx,cy,r,col,mood){ const g=x.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r); g.addColorStop(0,"#fff"); g.addColorStop(.25,col); g.addColorStop(1,col); x.fillStyle=g; x.beginPath(); x.ellipse(cx,cy,r,r*.92,0,0,7); x.fill();
  x.fillStyle="#fff"; x.beginPath(); x.ellipse(cx-r*.32,cy-r*.15,r*.22,r*.26,0,0,7); x.ellipse(cx+r*.32,cy-r*.15,r*.22,r*.26,0,0,7); x.fill(); x.fillStyle="#2a1622"; x.beginPath(); x.arc(cx-r*.28,cy-r*.1,r*.11,0,7); x.arc(cx+r*.36,cy-r*.1,r*.11,0,7); x.fill();
  x.strokeStyle="#2a1622"; x.lineWidth=r*.08; x.lineCap="round"; x.beginPath(); if(mood==="o"){ x.fillStyle="#7a1d3a"; x.ellipse(cx,cy+r*.35,r*.2,r*.17,0,0,7); x.fill(); } else if(mood==="sad") x.arc(cx,cy+r*.55,r*.2,1.15*Math.PI,1.85*Math.PI); else x.arc(cx,cy+r*.25,r*.22,.15*Math.PI,.85*Math.PI); x.stroke();
  x.fillStyle="#ff9ecb88"; x.beginPath(); x.ellipse(cx-r*.58,cy+r*.18,r*.13,r*.08,0,0,7); x.ellipse(cx+r*.58,cy+r*.18,r*.13,r*.08,0,0,7); x.fill(); }
function overlay(x,W,H,title,sub){ x.fillStyle="rgba(20,10,16,.78)"; x.fillRect(0,0,W,H); x.textAlign="center"; x.fillStyle="#ffe6f1"; x.font=`700 ${W*.075}px system-ui,sans-serif`; x.fillText(title,W/2,H*.44); if(sub){ x.fillStyle="#ffc6df"; x.font=`${W*.045}px system-ui,sans-serif`; x.fillText(sub,W/2,H*.52); } }

/* =================== 🧱 BLOCOS =================== */
const TP={I:[[0,1],[1,1],[2,1],[3,1]],O:[[1,0],[2,0],[1,1],[2,1]],T:[[1,0],[0,1],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
const TC={I:"#5ad8ff",O:"#ffd84d",T:"#c48bff",S:"#7cf29a",Z:"#ff6b8a",J:"#5a8bff",L:"#ff9a4d"};
let tt=null;
R.blocos=async()=>{ const s=await st("tet",{best:0}); const box=$("#blocos-body"); box.innerHTML="";
  const top=el("div","gstat"); top.id="tStat"; box.append(top);
  const c=mkCanvas(box,440,800,"tet"); tDraw(c);
  const pad=el("div","tpad"); [["◀",()=>tMove(-1)],["⟳",()=>tRot()],["▶",()=>tMove(1)],["▼",()=>tDrop(false)],["⤓",()=>tDrop(true)]].forEach(([t,f])=>{ const b=el("button","tbtn",t); b.onpointerdown=e=>{ e.preventDefault(); if(tt&&!tt.over) f(); }; pad.append(b); }); box.append(pad);
  box.append(btn("Jogar","hot block",()=>tStart(c,s))); tStat(s.best);
  box.append(el("p","muted","toca na tela pra girar, arrasta pros lados pra mover, arrasta pra baixo pra largar. ou usa os botões."));
  let sx=0,sy=0,lx=0,moved=false; c.onpointerdown=e=>{ sx=lx=e.clientX; sy=e.clientY; moved=false; }; c.onpointermove=e=>{ if(!tt||tt.over||e.buttons===0&&e.pointerType==="mouse") return; const step=c.getBoundingClientRect().width/10; while(e.clientX-lx>step){ tMove(1); lx+=step; moved=true; } while(lx-e.clientX>step){ tMove(-1); lx-=step; moved=true; } };
  c.onpointerup=e=>{ if(!tt||tt.over) return; if(e.clientY-sy>60&&Math.abs(e.clientY-sy)>Math.abs(e.clientX-sx)) tDrop(true); else if(!moved&&Math.abs(e.clientX-sx)<8) tRot(); };
  document.addEventListener("keydown",e=>{ if(!on("blocos")||!tt||tt.over) return; if(e.key==="ArrowLeft") tMove(-1); if(e.key==="ArrowRight") tMove(1); if(e.key==="ArrowUp") tRot(); if(e.key==="ArrowDown") tDrop(false); if(e.key===" ") tDrop(true); }); };
function tStat(best){ const s=$("#tStat"); if(!s) return; s.innerHTML=`<span>pontos <b>${tt?tt.score:0}</b></span><span>linhas <b>${tt?tt.lines:0}</b></span><span>nível <b>${tt?tt.lvl:1}</b></span><span>recorde <b>${best}</b></span>`; }
function tBag(){ return shuffle(Object.keys(TP)); }
function tStart(c,s){ cancelAnimationFrame(tt&&tt.raf); tt={g:Array(200).fill(null),bag:tBag(),score:0,lines:0,lvl:1,over:false,acc:0,last:performance.now(),c,best:s,clear:null}; tt.next=tt.bag.pop(); tSpawn(); play("blocos");
  const loop=now=>{ if(!on("blocos")){ return; } const dt=now-tt.last; tt.last=now; if(!tt.over&&!tt.clear){ tt.acc+=dt; const sp=Math.max(80,800-(tt.lvl-1)*70); if(tt.acc>sp){ tt.acc=0; tDrop(false); } } tDraw(c); if(!tt.over) tt.raf=requestAnimationFrame(loop); else tEnd(); }; tt.raf=requestAnimationFrame(loop); }
function tSpawn(){ const k=tt.next; if(!tt.bag.length) tt.bag=tBag(); tt.next=tt.bag.pop(); tt.p={k,cells:TP[k].map(a=>a.slice()),x:3,y:0}; if(tHit(tt.p.cells,3,0)) tt.over=true; }
function tHit(cells,ox,oy){ return cells.some(([a,b])=>{ const X=a+ox, Y=b+oy; return X<0||X>=10||Y>=20||(Y>=0&&tt.g[Y*10+X]); }); }
function tMove(d){ if(!tHit(tt.p.cells,tt.p.x+d,tt.p.y)){ tt.p.x+=d; tone(300,.03); } }
function tRot(){ if(tt.p.k==="O") return; const size=tt.p.k==="I"?4:3; const r=tt.p.cells.map(([a,b])=>[size-1-b,a]); for(const k of [0,-1,1,-2,2]) if(!tHit(r,tt.p.x+k,tt.p.y)){ tt.p.cells=r; tt.p.x+=k; tone(500,.04); return; } }
function tDrop(hard){ if(tt.clear) return; if(hard){ let n=0; while(!tHit(tt.p.cells,tt.p.x,tt.p.y+1)){ tt.p.y++; n++; } tt.score+=n*2; tLock(); return; } if(!tHit(tt.p.cells,tt.p.x,tt.p.y+1)) tt.p.y++; else tLock(); }
function tLock(){ tt.p.cells.forEach(([a,b])=>{ const Y=b+tt.p.y; if(Y>=0) tt.g[Y*10+a+tt.p.x]=tt.p.k; }); tone(200,.05,"triangle");
  const full=[]; for(let y=0;y<20;y++) if(tt.g.slice(y*10,y*10+10).every(Boolean)) full.push(y);
  if(full.length){ tt.clear={rows:full,t:performance.now()}; setTimeout(()=>{ full.forEach(y=>{ tt.g.splice(y*10,10); tt.g.unshift(...Array(10).fill(null)); }); tt.lines+=full.length; tt.score+=[0,100,300,500,800][full.length]*tt.lvl; tt.lvl=1+Math.floor(tt.lines/10); tt.clear=null; tStat(tt.best.best); tSpawn(); },220); tone(600+full.length*120,.2); if(full.length===4) burst("💥"); }
  else tSpawn(); tStat(tt.best.best); }
function cell(x,X,Y,s,col,a){ x.globalAlpha=a==null?1:a; const g=x.createLinearGradient(X,Y,X+s,Y+s); g.addColorStop(0,"#fff"); g.addColorStop(.18,col); g.addColorStop(1,col); x.fillStyle=g; rr(x,X+2,Y+2,s-4,s-4,s*.22); x.fill(); x.fillStyle="rgba(0,0,0,.18)"; rr(x,X+2,Y+s*.65,s-4,s*.33,s*.18); x.fill(); x.globalAlpha=1; }
function tDraw(c){ const x=c.getContext("2d"), W=c.width, H=c.height, s=Math.min(W/11,(H-130)/20), bx=(W-10*s)/2, by=H-20*s-14;
  const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#241320"); g.addColorStop(1,"#3a1d30"); x.fillStyle=g; x.fillRect(0,0,W,H);
  x.fillStyle="rgba(0,0,0,.25)"; rr(x,bx-4,by-4,10*s+8,20*s+8,14); x.fill(); x.strokeStyle="rgba(255,255,255,.04)"; for(let i=1;i<10;i++){ x.beginPath(); x.moveTo(bx+i*s,by); x.lineTo(bx+i*s,by+20*s); x.stroke(); }
  if(!tt){ x.fillStyle="#ffc6df"; x.font="600 30px system-ui"; x.textAlign="center"; x.fillText("toca em jogar ✦",W/2,H/2); return; }
  tt.g.forEach((k,i)=>{ if(!k) return; const y=Math.floor(i/10); const fl=tt.clear&&tt.clear.rows.includes(y); cell(x,bx+(i%10)*s,by+y*s,s,fl?"#ffffff":TC[k]); });
  if(!tt.clear&&!tt.over){ let gy=tt.p.y; while(!tHit(tt.p.cells,tt.p.x,gy+1)) gy++; tt.p.cells.forEach(([a,b])=>cell(x,bx+(a+tt.p.x)*s,by+(b+gy)*s,s,TC[tt.p.k],.2)); tt.p.cells.forEach(([a,b])=>{ if(b+tt.p.y>=0) cell(x,bx+(a+tt.p.x)*s,by+(b+tt.p.y)*s,s,TC[tt.p.k]); }); }
  x.fillStyle="#ffc6df"; x.font="22px system-ui"; x.textAlign="left"; x.fillText("próxima",bx,by-s*2.1); TP[tt.next].forEach(([a,b])=>cell(x,bx+s*3.2+a*s*.6,by-s*2.6+b*s*.6,s*.6,TC[tt.next]));
  if(tt.over) overlay(x,W,H,"fim de jogo",`${tt.score} pontos`); }
async function tEnd(){ const s=await st("tet",{best:0}); if(tt.score>s.best){ s.best=tt.score; save(); toast("recorde novo 🏆"); } if(tt.lines>=10) earn("10 linhas!"); tStat(s.best); buzz(150); }

/* =================== ☁️ PULO NO CÉU =================== */
let pj=null;
R.pulo=async()=>{ const s=await st("pulo",{best:0}); const box=$("#pulo-body"); box.innerHTML="";
  const top=el("div","gstat"); top.innerHTML=`<span>altura <b id="pjS">0</b></span><span>recorde <b id="pjB">${s.best}</b></span>`; box.append(top);
  const c=mkCanvas(box,480,760); pjIdle(c);
  box.append(btn("Pular","hot block",()=>pjStart(c)));
  box.append(el("p","muted","segura o dedo do lado esquerdo ou direito da tela pra ir pra lá. mola 🌸 dá superpulo, nuvem marrom quebra. dá pra atravessar a parede.")); };
function pjIdle(c){ const x=c.getContext("2d"); pjSky(x,c.width,c.height,0); blob(x,c.width/2,c.height*.6,40,"#ff7ab8"); x.fillStyle="#fff"; x.font="600 28px system-ui"; x.textAlign="center"; x.fillText("toca em pular ✦",c.width/2,c.height*.35); }
function pjSky(x,W,H,h){ const k=Math.min(1,h/20000); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,`hsl(${210+k*60},70%,${70-k*45}%)`); g.addColorStop(1,`hsl(${330+k*20},80%,${85-k*50}%)`); x.fillStyle=g; x.fillRect(0,0,W,H);
  if(k>.4){ x.fillStyle="#fff"; for(let i=0;i<30;i++){ const sx=(i*137)%W, sy=(i*251+h*.05)%H; x.globalAlpha=(k-.4)*1.5; x.fillRect(sx,sy,2,2); } x.globalAlpha=1; } }
function pjPlat(y,h){ const r=Math.random(), lvl=Math.min(1,h/15000); return {x:20+Math.random()*360,y,w:90,kind:r<.12+lvl*.15?"break":r<.25+lvl*.2?"move":"normal",spring:Math.random()<.08,vx:(Math.random()<.5?-1:1)*(1+lvl*2),broken:false}; }
function pjStart(c){ cancelAnimationFrame(pj&&pj.raf); const W=c.width,H=c.height; pj={x:W/2,y:H-120,vx:0,vy:-14,h:0,score:0,plats:[],dir:0,over:false,last:performance.now()};
  pj.plats.push({x:W/2-45,y:H-60,w:90,kind:"normal"}); for(let y=H-150;y>-60;y-=70) pj.plats.push(pjPlat(y,0)); play("pulo");
  const set=e=>{ const r=c.getBoundingClientRect(); pj.dir=e.clientX-r.left<r.width/2?-1:1; };
  c.onpointerdown=e=>{ c.setPointerCapture(e.pointerId); set(e); }; c.onpointermove=e=>{ if(pj.dir) set(e); }; c.onpointerup=c.onpointercancel=()=>pj.dir=0;
  document.onkeydown=e=>{ if(e.key==="ArrowLeft") pj.dir=-1; if(e.key==="ArrowRight") pj.dir=1; }; document.onkeyup=()=>{ if(pj) pj.dir=0; };
  const loop=now=>{ if(!on("pulo")) return; const dt=Math.min(2,(now-pj.last)/16.7); pj.last=now; pjStep(dt,W,H); pjDraw(c); if(!pj.over) pj.raf=requestAnimationFrame(loop); else pjEnd(c); }; pj.raf=requestAnimationFrame(loop); }
function pjStep(dt,W,H){ pj.vx+=(pj.dir*7-pj.vx)*.18*dt; pj.x+=pj.vx*dt; if(pj.x<-20) pj.x=W+20; if(pj.x>W+20) pj.x=-20; pj.vy+=.42*dt; pj.y+=pj.vy*dt;
  pj.plats.forEach(p=>{ if(p.kind==="move"){ p.x+=p.vx*dt; if(p.x<0||p.x+p.w>W) p.vx*=-1; } if(p.broken) p.y+=6*dt; });
  if(pj.vy>0) for(const p of pj.plats){ if(p.broken) continue; if(pj.x>p.x-14&&pj.x<p.x+p.w+14&&pj.y+30>=p.y&&pj.y+30-pj.vy*dt<=p.y+8){ if(p.kind==="break"){ p.broken=true; tone(180,.15,"triangle"); continue; } pj.vy=p.spring&&pj.x>p.x+p.w/2-22&&pj.x<p.x+p.w/2+22?-24:-14; tone(pj.vy<-20?880:520,.08); break; } }
  if(pj.y<H*.42){ const d=H*.42-pj.y; pj.y+=d; pj.h+=d; pj.plats.forEach(p=>p.y+=d); }
  pj.plats=pj.plats.filter(p=>p.y<H+40); let top=Math.min(...pj.plats.map(p=>p.y)); const gap=70+Math.min(60,pj.h/300); while(top>-40){ top-=gap*(.7+Math.random()*.5); pj.plats.push(pjPlat(top,pj.h)); }
  pj.score=Math.floor(pj.h/10); const s=$("#pjS"); if(s) s.textContent=pj.score; if(pj.y>H+60) pj.over=true; }
function pjDraw(c){ const x=c.getContext("2d"), W=c.width, H=c.height; pjSky(x,W,H,pj.h);
  x.fillStyle="rgba(255,255,255,.5)"; for(let i=0;i<5;i++){ const cy=((i*230+pj.h*.3)%(H+200))-100; const cx=(i*173)%W; x.beginPath(); x.ellipse(cx,cy,70,22,0,0,7); x.ellipse(cx+40,cy-12,50,20,0,0,7); x.fill(); }
  pj.plats.forEach(p=>{ const col=p.kind==="break"?"#b98a6a":p.kind==="move"?"#9ad7ff":"#ffffff"; x.fillStyle=col; x.globalAlpha=p.broken?.5:1; x.beginPath(); x.ellipse(p.x+p.w/2,p.y+8,p.w/2,11,0,0,7); x.ellipse(p.x+p.w*.3,p.y+2,p.w*.22,10,0,0,7); x.ellipse(p.x+p.w*.68,p.y+1,p.w*.24,11,0,0,7); x.fill();
    if(p.kind==="break"&&!p.broken){ x.strokeStyle="#7a5a40"; x.lineWidth=2; x.beginPath(); x.moveTo(p.x+p.w*.5,p.y-4); x.lineTo(p.x+p.w*.45,p.y+10); x.lineTo(p.x+p.w*.55,p.y+16); x.stroke(); }
    if(p.spring&&!p.broken&&p.kind!=="break"){ x.font="26px serif"; x.textAlign="center"; x.fillText("🌸",p.x+p.w/2,p.y-2); } x.globalAlpha=1; });
  const sq=pj.vy<0?1+Math.min(.15,-pj.vy/100):1; x.save(); x.translate(pj.x,pj.y); x.scale(1/sq,sq); blob(x,0,0,30,"#ff7ab8",pj.vy<-18?"o":null); x.restore();
  if(pj.over) overlay(x,W,H,"caiu! 😵",`${pj.score} de altura`); }
async function pjEnd(){ const s=await st("pulo",{best:0}); if(pj.score>s.best){ s.best=pj.score; save(); const b=$("#pjB"); if(b) b.textContent=pj.score; toast("recorde novo 🏆"); } if(pj.score>=1500) earn("lá nas nuvens"); buzz(150); }

/* =================== 🍓 COMIDINHA =================== */
const GOOD=["🍓","🍩","🍕","🍔","🍉","🍪","🧁","🍫","🍒","🍦","🥐","🍟"], BAD=["🌶️","💣","🧦","🪳","🥦"];
let cm=null;
R.comidinha=async()=>{ const s=await st("comida",{best:0}); const box=$("#comidinha-body"); box.innerHTML="";
  const top=el("div","gstat"); top.innerHTML=`<span>comeu <b id="cmS">0</b></span><span id="cmL">❤️❤️❤️</span><span>recorde <b id="cmB">${s.best}</b></span>`; box.append(top);
  const c=mkCanvas(box,480,720); const x=c.getContext("2d"); cmBg(x,480,720); blob(x,240,640,48,"#ff7ab8","o"); x.fillStyle="#2a1622"; x.font="600 28px system-ui"; x.textAlign="center"; x.fillText("toca em comer ✦",240,300);
  box.append(btn("Comer","hot block",()=>cmStart(c)));
  box.append(el("p","muted","arrasta o dedo pra mover a bonequinha. come as gostosuras, foge da pimenta, da bomba, da meia e da barata 🤢")); };
function cmBg(x,W,H){ const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#ffe3ef"); g.addColorStop(1,"#ffc6df"); x.fillStyle=g; x.fillRect(0,0,W,H); x.fillStyle="#f7a8c9"; x.fillRect(0,H-50,W,50); x.fillStyle="#f093bb"; for(let i=0;i<W;i+=40) x.fillRect(i,H-50,20,50); }
function cmStart(c){ cancelAnimationFrame(cm&&cm.raf); const W=c.width,H=c.height; cm={x:W/2,tx:W/2,items:[],score:0,lives:3,t:0,spawn:0,over:false,mood:null,mt:0,last:performance.now(),pops:[]}; play("comidinha");
  const mv=e=>{ const r=c.getBoundingClientRect(); cm.tx=(e.clientX-r.left)/r.width*W; }; c.onpointerdown=e=>{ c.setPointerCapture(e.pointerId); mv(e); }; c.onpointermove=e=>{ if(e.buttons||e.pointerType!=="mouse") mv(e); };
  const loop=now=>{ if(!on("comidinha")) return; const dt=Math.min(2,(now-cm.last)/16.7); cm.last=now; cmStep(dt,W,H); cmDraw(c); if(!cm.over) cm.raf=requestAnimationFrame(loop); else cmEnd(); }; cm.raf=requestAnimationFrame(loop); }
function cmStep(dt,W,H){ cm.t+=dt; cm.x+=(cm.tx-cm.x)*.3*dt; cm.x=Math.max(40,Math.min(W-40,cm.x)); cm.spawn-=dt; const lv=Math.min(1,cm.t/3600);
  if(cm.spawn<=0){ cm.spawn=Math.max(16,48-lv*30)*(.6+Math.random()*.8); const bad=Math.random()<.22+lv*.15; cm.items.push({x:30+Math.random()*(W-60),y:-30,v:3+lv*5+Math.random()*1.5,e:bad?pick(BAD):pick(GOOD),bad,r:Math.random()*6,vr:(Math.random()-.5)*.08}); }
  const my=H-80; cm.items.forEach(it=>{ it.y+=it.v*dt; it.r+=it.vr*dt; if(!it.done&&it.y>my-40&&it.y<my+20&&Math.abs(it.x-cm.x)<52){ it.done=true; if(it.bad){ cm.lives--; cm.mood="sad"; buzz(120); tone(150,.25,"sawtooth"); } else { cm.score++; cm.mood="o"; tone(500+Math.min(600,cm.score*8),.07,"triangle"); cm.pops.push({x:it.x,y:my-50,t:0,txt:"+1"}); } cm.mt=18; } });
  cm.items=cm.items.filter(it=>!it.done&&it.y<H+40); cm.pops.forEach(p=>p.t+=dt); cm.pops=cm.pops.filter(p=>p.t<30); if(cm.mt>0) cm.mt-=dt; else cm.mood=null;
  const s=$("#cmS"); if(s) s.textContent=cm.score; const l=$("#cmL"); if(l) l.textContent="❤️".repeat(Math.max(0,cm.lives))+"🤍".repeat(3-Math.max(0,cm.lives)); if(cm.lives<=0) cm.over=true; }
function cmDraw(c){ const x=c.getContext("2d"), W=c.width, H=c.height; cmBg(x,W,H); x.textAlign="center"; x.textBaseline="middle";
  cm.items.forEach(it=>{ x.save(); x.translate(it.x,it.y); x.rotate(it.r); x.font="44px serif"; x.fillText(it.e,0,0); x.restore(); });
  x.fillStyle="rgba(0,0,0,.12)"; x.beginPath(); x.ellipse(cm.x,H-30,44,10,0,0,7); x.fill(); blob(x,cm.x,H-80,48,"#ff7ab8",cm.mood||"o");
  cm.pops.forEach(p=>{ x.globalAlpha=1-p.t/30; x.fillStyle="#d6337a"; x.font="700 28px system-ui"; x.fillText(p.txt,p.x,p.y-p.t*2); x.globalAlpha=1; }); x.textBaseline="alphabetic";
  if(cm.over) overlay(x,W,H,"barriguinha cheia 🤢",`comeu ${cm.score}`); }
async function cmEnd(){ const s=await st("comida",{best:0}); if(cm.score>s.best){ s.best=cm.score; save(); const b=$("#cmB"); if(b) b.textContent=cm.score; toast("recorde novo 🏆"); } if(cm.score>=60) earn("comilona"); }

/* =================== 🎂 BOLO =================== */
const FL=[["chocolate","#7a4a32","#5c3423"],["morango","#ff8fb5","#e86b96"],["baunilha","#ffe3a3","#f2c97a"],["red velvet","#c9364f","#a32640"],["pistache","#b6d98a","#94bf66"],["blueberry","#9aa4ff","#7a83e6"],["doce de leite","#d9a066","#bf844a"]];
let bl=null;
R.bolo=async()=>{ const s=await st("bolo",{best:0}); const box=$("#bolo-body"); box.innerHTML="";
  const top=el("div","gstat"); top.innerHTML=`<span>andares <b id="blS">0</b></span><span>recorde <b id="blB">${s.best}</b></span>`; box.append(top);
  const c=mkCanvas(box,480,720); blDraw(c,true);
  box.append(btn("Montar bolo","hot block",()=>blStart(c)));
  box.append(el("p","muted","toca pra soltar a camada. o que passar pra fora cai fora. acertou em cheio, a camada fica perfeitinha ✨")); };
function blStart(c){ cancelAnimationFrame(bl&&bl.raf); const W=c.width; bl={layers:[{x:W/2-110,w:220,f:0}],cur:null,dir:1,cam:0,over:false,falling:[],perfect:0,last:performance.now()}; blNext(W); play("bolo");
  c.onpointerdown=e=>{ e.preventDefault(); blDrop(W); }; document.onkeydown=e=>{ if(e.key===" "&&on("bolo")) blDrop(W); };
  const loop=now=>{ if(!on("bolo")) return; const dt=Math.min(2,(now-bl.last)/16.7); bl.last=now; if(bl.cur&&!bl.over){ const sp=3+Math.min(6,bl.layers.length*.25); bl.cur.x+=sp*bl.dir*dt; if(bl.cur.x<-bl.cur.w*.3) bl.dir=1; if(bl.cur.x+bl.cur.w>W+bl.cur.w*.3) bl.dir=-1; }
    bl.falling.forEach(f=>{ f.vy+=.5*dt; f.y+=f.vy*dt; f.rot+=f.vr*dt; }); bl.falling=bl.falling.filter(f=>f.y<2000); const target=Math.max(0,(bl.layers.length-6)*44); bl.cam+=(target-bl.cam)*.1*dt; blDraw(c); if(!bl.over||bl.falling.length) bl.raf=requestAnimationFrame(loop); else blDraw(c); }; bl.raf=requestAnimationFrame(loop); }
function blNext(W){ const t=bl.layers[bl.layers.length-1]; const fromL=bl.layers.length%2===0; bl.cur={x:fromL?-t.w*.3:W-t.w*.7,w:t.w,f:bl.layers.length%FL.length}; bl.dir=fromL?1:-1; }
async function blDrop(W){ if(!bl||bl.over||!bl.cur) return; const t=bl.layers[bl.layers.length-1], c=bl.cur; const L=Math.max(t.x,c.x), Rr=Math.min(t.x+t.w,c.x+c.w), ov=Rr-L; const H=720, y=H-120-bl.layers.length*44;
  if(ov<=0){ bl.falling.push({x:c.x,w:c.w,f:c.f,y,vy:0,rot:0,vr:(Math.random()-.5)*.06}); bl.cur=null; bl.over=true; buzz(200); tone(140,.4,"sawtooth"); blEnd(); return; }
  if(Math.abs(c.x-t.x)<6){ bl.layers.push({x:t.x,w:Math.min(260,t.w+(bl.perfect>=2?8:0)),f:c.f,perfect:true}); bl.perfect++; tone(700+bl.perfect*80,.12,"triangle"); if(bl.perfect>=3) burst("✨"); }
  else { bl.perfect=0; bl.layers.push({x:L,w:ov,f:c.f}); const cutX=c.x<t.x?c.x:Rr, cutW=c.w-ov; bl.falling.push({x:cutX,w:cutW,f:c.f,y,vy:0,rot:0,vr:(c.x<t.x?-1:1)*.04}); tone(420,.08); }
  const s=$("#blS"); if(s) s.textContent=bl.layers.length-1; blNext(W); }
function layer(x,X,Y,w,f,h=44){ const [_,a,b]=FL[f]; const g=x.createLinearGradient(0,Y,0,Y+h); g.addColorStop(0,a); g.addColorStop(1,b); x.fillStyle=g; rr(x,X,Y,w,h,8); x.fill();
  x.fillStyle="#fff7fb"; rr(x,X-2,Y-2,w+4,12,6); x.fill(); x.beginPath(); for(let i=X+8;i<X+w-8;i+=22){ x.ellipse(i,Y+10,6,7+((i*7)%5),0,0,Math.PI); } x.fill(); }
function blDraw(c,idle){ const x=c.getContext("2d"), W=c.width, H=c.height; const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#ffeaf3"); g.addColorStop(1,"#ffd3e6"); x.fillStyle=g; x.fillRect(0,0,W,H);
  x.save(); x.translate(0,bl&&!idle?bl.cam:0); x.fillStyle="#e0e0ea"; x.beginPath(); x.ellipse(W/2,H-72,170,22,0,0,7); x.fill(); x.fillStyle="#c9c9d6"; x.fillRect(W/2-12,H-72,24,40); x.beginPath(); x.ellipse(W/2,H-30,70,12,0,0,7); x.fill();
  if(idle||!bl){ layer(x,W/2-110,H-120,220,1); layer(x,W/2-110,H-164,220,0); x.restore(); x.fillStyle="#7a2e55"; x.font="600 28px system-ui"; x.textAlign="center"; x.fillText("toca em montar ✦",W/2,250); return; }
  bl.layers.forEach((l,i)=>{ if(i===0){ layer(x,l.x,H-120,l.w,1); return; } layer(x,l.x,H-120-i*44,l.w,l.f); });
  bl.falling.forEach(f=>{ x.save(); x.translate(f.x+f.w/2,f.y+22); x.rotate(f.rot); layer(x,-f.w/2,-22,f.w,f.f); x.restore(); });
  if(bl.cur){ const y=H-120-bl.layers.length*44; layer(x,bl.cur.x,y,bl.cur.w,bl.cur.f); }
  if(bl.over){ const t=bl.layers[bl.layers.length-1], ty=H-120-(bl.layers.length-1)*44; const n=Math.min(5,Math.max(1,Math.floor(t.w/40))); for(let i=0;i<n;i++){ const cx=t.x+t.w*(i+1)/(n+1); x.fillStyle=["#7ad0ff","#ffd84d","#ff5fa2"][i%3]; rr(x,cx-4,ty-34,8,32,3); x.fill(); x.fillStyle="#ffb03b"; x.beginPath(); x.ellipse(cx,ty-42,5,9,0,0,7); x.fill(); }
    x.font="30px serif"; x.textAlign="center"; x.fillText("🍒",t.x+t.w/2,ty-6); }
  x.restore();
  if(bl.over&&!bl.falling.length){ x.fillStyle="rgba(255,255,255,.85)"; rr(x,40,40,W-80,110,20); x.fill(); x.fillStyle="#7a2e55"; x.textAlign="center"; x.font="700 34px system-ui"; x.fillText(`bolo de ${bl.layers.length-1} andares 🎂`,W/2,95); x.font="22px system-ui"; x.fillText([...new Set(bl.layers.slice(1).map(l=>FL[l.f][0]))].slice(0,3).join(" · "),W/2,128); } }
async function blEnd(){ const n=bl.layers.length-1; const s=await st("bolo",{best:0}); if(n>s.best){ s.best=n; save(); const b=$("#blB"); if(b) b.textContent=n; toast("recorde novo 🏆"); } if(n>=15) earn("bolo de festa"); }

/* =================== 🧪 POTINHOS (organizar cores) =================== */
const PC=["#ff5fa2","#5ad8ff","#ffd84d","#7cf29a","#c48bff","#ff9a4d","#ff4d4d","#3dd6c6","#8a5a3b","#9aa7ff","#f2f2f2","#2f8a4a"];
let pt=null;
R.potinhos=async()=>{ const s=await st("pot",{lvl:1}); if(!pt||pt.done) ptNew(s.lvl); else ptDraw(); };
function ptSolve(tubes,cap){ const key=t=>t.map(x=>x.join("")).sort().join("|"); const seen=new Set(); let nodes=0;
  const done=t=>t.every(x=>!x.length||(x.length===cap&&x.every(v=>v===x[0])));
  const dfs=t=>{ if(done(t)) return true; if(++nodes>40000) return false; const k=key(t); if(seen.has(k)) return false; seen.add(k);
    for(let i=0;i<t.length;i++){ const a=t[i]; if(!a.length) continue; const c=a[a.length-1]; if(a.length===cap&&a.every(v=>v===c)) continue; let run=0; for(let k2=a.length-1;k2>=0&&a[k2]===c;k2--) run++;
      for(let j=0;j<t.length;j++){ if(i===j) continue; const b=t[j]; if(b.length>=cap) continue; if(b.length&&b[b.length-1]!==c) continue; if(!b.length&&run===a.length) continue;
        const n=Math.min(run,cap-b.length); const nt=t.map(x=>x.slice()); for(let m=0;m<n;m++) nt[j].push(nt[i].pop()); if(dfs(nt)) return true; } } return false; };
  return dfs(tubes); }
function ptNew(lvl){ const k=Math.min(11,3+Math.floor((lvl-1)/3)), cap=4, r=rng(lvl*1301+7); let tubes;
  for(let tr=0;tr<200;tr++){ const balls=[]; for(let c=0;c<k;c++) for(let i=0;i<cap;i++) balls.push(c); for(let i=balls.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [balls[i],balls[j]]=[balls[j],balls[i]]; }
    tubes=[]; for(let c=0;c<k;c++) tubes.push(balls.slice(c*cap,c*cap+cap)); tubes.push([],[]); if(tubes.some(t=>t.length&&t.every(v=>v===t[0]))) continue; if(ptSolve(tubes.map(t=>t.slice()),cap)) break; }
  pt={lvl,cap,tubes,sel:-1,hist:[],done:false,extra:false}; play("potinhos"); ptDraw(); }
function ptDraw(){ const box=$("#potinhos-body"); if(!box) return; box.innerHTML="";
  const top=el("div","gstat"); top.innerHTML=`<span>fase <b>${pt.lvl}</b></span><span>${pt.tubes.filter(t=>t.length===pt.cap&&t.every(v=>v===t[0])).length} prontos</span>`; box.append(top);
  const area=el("div","tubes"); const per=pt.tubes.length>8?Math.ceil(pt.tubes.length/2):pt.tubes.length; area.style.gridTemplateColumns=`repeat(${per},1fr)`;
  pt.tubes.forEach((t,i)=>{ const tb=el("button","tube"+(pt.sel===i?" up":"")+(t.length===pt.cap&&t.every(v=>v===t[0])?" full":"")); for(let k=0;k<pt.cap;k++){ const v=t[k]; const s=el("i",v==null?"":"liq"); if(v!=null){ s.style.background=`linear-gradient(90deg,${PC[v]}cc,${PC[v]} 40%,${PC[v]}dd)`; } tb.append(s); }
    tb.onclick=()=>ptTap(i); area.append(tb); }); box.append(area);
  const row=el("div","row"); row.style.marginTop="14px"; row.append(btn("↶ voltar","sm",()=>{ const h=pt.hist.pop(); if(h){ pt.tubes=h; pt.sel=-1; ptDraw(); } })); row.append(btn("recomeçar","sm",()=>ptNew(pt.lvl)));
  if(!pt.extra) row.append(btn("+ potinho","sm",()=>{ pt.extra=true; pt.tubes.push([]); ptDraw(); })); box.append(row);
  if(pt.done){ const b=el("div","box"); b.style.marginTop="14px"; b.append(el("p","res","tudo organizadinho 🧪")); b.append(btn("Próxima fase","primary block",()=>ptNew(pt.lvl+1))); box.append(b); }
  else box.append(el("p","muted","toca num potinho e depois em outro pra passar a cor de cima. só pode cair em cima da mesma cor ou num potinho vazio. deixa cada um com uma cor só."));
}
async function ptTap(i){ if(pt.done) return; if(pt.sel<0){ if(pt.tubes[i].length){ pt.sel=i; tone(420,.05); } ptDraw(); return; } if(pt.sel===i){ pt.sel=-1; ptDraw(); return; }
  const a=pt.tubes[pt.sel], b=pt.tubes[i], c=a[a.length-1]; if(b.length>=pt.cap||(b.length&&b[b.length-1]!==c)){ buzz(30); pt.sel=b.length?i:-1; ptDraw(); return; }
  pt.hist.push(pt.tubes.map(t=>t.slice())); let n=0; while(a.length&&a[a.length-1]===c&&b.length<pt.cap){ b.push(a.pop()); n++; } pt.sel=-1; tone(300+n*90,.15,"triangle");
  if(b.length===pt.cap&&b.every(v=>v===c)) tone(880,.15,"triangle");
  if(pt.tubes.every(t=>!t.length||(t.length===pt.cap&&t.every(v=>v===t[0])))){ pt.done=true; const s=await st("pot",{lvl:1}); s.lvl=Math.max(s.lvl,pt.lvl+1); save(); earn("potinhos organizados"); }
  ptDraw(); }

/* =================== 🗄️ PRATELEIRA (organizar as coisas) =================== */
const IT=["🧸","💄","🧴","🕯️","📚","🎧","🍵","🌵","🧦","👟","🎀","💍","🪥","🧁","🍓","🍋","🥑","🧃","🎨","🖍️","🐚","🌷","🪞","👓","🎲","🧶","☕","🍯","🫙","🪴"];
let pr=null;
R.prateleira=async()=>{ const s=await st("prat",{lvl:1}); if(!pr||pr.done) prNew(s.lvl); else prDraw(); };
function prNew(lvl){ const r=rng(lvl*977+3); const types=Math.min(14,4+Math.floor(lvl*.8)), shelves=Math.min(9,4+Math.floor(lvl/3)); const pool=[]; const ts=IT.slice().sort(()=>r()-.5).slice(0,types); ts.forEach(t=>{ pool.push(t,t,t); });
  for(let i=pool.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [pool[i],pool[j]]=[pool[j],pool[i]]; }
  const sh=Array.from({length:shelves},()=>({layers:[]})); const slotsFront=shelves*3, free=Math.max(3,Math.min(5,shelves-1)); let k=0;
  const frontN=Math.min(pool.length,slotsFront-free); const front=sh.map(()=>[null,null,null]); const idx=shuffle(Array.from({length:slotsFront},(_,i)=>i)).slice(0,frontN); idx.forEach(i=>{ front[Math.floor(i/3)][i%3]=pool[k++]; });
  sh.forEach((s,i)=>s.layers.push(front[i])); while(k<pool.length){ const s=sh[Math.floor(r()*shelves)]; const L=[null,null,null]; const n=1+Math.floor(r()*3); for(let m=0;m<n&&k<pool.length;m++) L[m]=pool[k++]; s.layers.push(L); }
  sh.forEach((s,si)=>s.layers.forEach(L=>{ if(L[0]&&L[0]===L[1]&&L[1]===L[2]){ const it=L[2]; L[2]=null; sh[(si+1)%shelves].layers.push([it,null,null]); } }));
  pr={lvl,sh,sel:null,done:false,moves:0,combo:0,hist:[],shuf:2,extra:false,par:Math.ceil(pool.length*1.15)}; prCompact(); play("prateleira"); prDraw(); }
function prCompact(){ pr.sh.forEach(s=>{ while(s.layers.length>1&&s.layers[0].every(v=>!v)) s.layers.shift(); }); }
const prSnap=()=>JSON.stringify(pr.sh);
function prDraw(){ const box=$("#prateleira-body"); if(!box) return; box.innerHTML=""; pr.hist=pr.hist||[];
  const left=pr.sh.reduce((n,s)=>n+s.layers.reduce((m,L)=>m+L.filter(Boolean).length,0),0);
  const top=el("div","gstat"); top.innerHTML=`<span>fase <b>${pr.lvl}</b></span><span>faltam <b>${left}</b></span><span>jogadas <b>${pr.moves}</b></span>`; box.append(top);
  const g=el("div","shelves"); pr.sh.forEach((s,si)=>{ const sh=el("div","shelf"); const front=s.layers[0], back=s.layers[1];
    const behind=el("div","behind"); for(let k=0;k<3;k++) behind.append(el("span",null,back&&back[k]?back[k]:"")); sh.append(behind);
    const row=el("div","front"); for(let k=0;k<3;k++){ const v=front[k]; const b=el("button","slot"+(pr.sel&&pr.sel[0]===si&&pr.sel[1]===k?" sel":"")+(v?"":" empty")+(pr.pop&&pr.pop===si?" pop":""),v||""); b.dataset.s=si; b.dataset.k=k; row.append(b); } sh.append(row);
    if(s.layers.length>2) sh.append(el("small","depth","+"+(s.layers.length-1))); g.append(sh); }); box.append(g);
  wireDrag(g);
  const row=el("div","row"); row.style.marginTop="12px"; row.style.flexWrap="wrap";
  row.append(btn("↶ desfazer","sm",()=>{ const h=pr.hist.pop(); if(h){ pr.sh=JSON.parse(h); pr.sel=null; pr.moves++; prDraw(); } }));
  row.append(btn(`🔀 embaralhar (${pr.shuf})`,"sm",()=>{ if(pr.shuf<=0) return toast("acabou 😅"); pr.shuf--; pr.hist.push(prSnap()); prShuffle(); prDraw(); }));
  if(!pr.extra) row.append(btn("➕ prateleira extra","sm",()=>{ pr.extra=true; pr.hist.push(prSnap()); pr.sh.push({layers:[[null,null,null]]}); prDraw(); }));
  row.append(btn("recomeçar","sm",()=>prNew(pr.lvl))); box.append(row);
  if(pr.done){ const st=pr.moves<=pr.par?3:pr.moves<=pr.par*1.4?2:1; const b=el("div","box"); b.style.marginTop="14px"; b.append(el("p","res","tudo no lugar 🗄️✨")); b.append(el("div","cstars","★".repeat(st)+"☆".repeat(3-st))); b.append(btn("Próxima fase","primary block",()=>prNew(pr.lvl+1))); box.append(b); }
  else box.append(el("p","muted","arrasta uma coisinha (ou toca nela e depois num espaço vazio) pra outra prateleira. junta 3 iguais na mesma prateleira e elas somem. o que tá atrás aparece depois."));
}
function prShuffle(){ const items=[]; pr.sh.forEach(s=>s.layers.forEach(L=>L.forEach(v=>{ if(v) items.push(v); }))); for(let i=items.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [items[i],items[j]]=[items[j],items[i]]; } let k=0; pr.sh.forEach(s=>s.layers.forEach(L=>{ for(let i=0;i<3;i++) if(L[i]) L[i]=items[k++]; }));
  pr.sh.forEach(s=>s.layers.forEach(L=>{ if(L[0]&&L[0]===L[1]&&L[1]===L[2]){ const o=pr.sh.find(t=>t!==s&&t.layers[0].some(x=>x&&x!==L[0])); if(o){ const j=o.layers[0].findIndex(x=>x&&x!==L[0]); [L[2],o.layers[0][j]]=[o.layers[0][j],L[2]]; } } })); }
function wireDrag(g){ let drag=null; g.onpointerdown=e=>{ const b=e.target.closest(".slot"); if(!b||pr.done) return; const si=+b.dataset.s, k=+b.dataset.k; const v=pr.sh[si].layers[0][k];
    if(!v){ if(pr.sel) prMove(pr.sel,[si,k]); return; } drag={from:[si,k],v,x0:e.clientX,y0:e.clientY,moved:false,ghost:null,src:b}; try{ g.setPointerCapture(e.pointerId); }catch(er){} };
  g.onpointermove=e=>{ if(!drag) return; const dx=e.clientX-drag.x0, dy=e.clientY-drag.y0; if(!drag.moved&&Math.hypot(dx,dy)>8){ drag.moved=true; drag.ghost=el("div","prghost",drag.v); document.body.append(drag.ghost); drag.src.classList.add("lift"); } if(drag.ghost){ drag.ghost.style.left=e.clientX+"px"; drag.ghost.style.top=e.clientY+"px"; } };
  g.onpointerup=e=>{ if(!drag) return; const d=drag; drag=null; if(d.ghost){ d.ghost.remove(); d.src.classList.remove("lift"); const t=document.elementFromPoint(e.clientX,e.clientY); const tb=t&&t.closest(".slot"); if(tb){ prMove(d.from,[+tb.dataset.s,+tb.dataset.k]); } else prDraw(); return; }
    if(pr.sel&&pr.sel[0]===d.from[0]&&pr.sel[1]===d.from[1]) pr.sel=null; else pr.sel=d.from; tone(500,.04); prDraw(); };
  g.onpointercancel=()=>{ if(drag&&drag.ghost) drag.ghost.remove(); drag=null; }; }
async function prMove(from,to){ const [a,b]=from, [si,k]=to; if(a===si&&b===k){ pr.sel=null; prDraw(); return; } if(pr.sh[si].layers[0][k]){ pr.sel=null; prDraw(); return; }
  pr.hist.push(prSnap()); if(pr.hist.length>40) pr.hist.shift(); const item=pr.sh[a].layers[0][b]; pr.sh[a].layers[0][b]=null; pr.sh[si].layers[0][k]=item; pr.sel=null; pr.moves++; tone(380,.06,"triangle");
  const F=pr.sh[si].layers[0]; if(F[0]&&F[0]===F[1]&&F[1]===F[2]){ pr.pop=si; prDraw(); pr.combo++; tone(700,.1,"triangle"); setTimeout(()=>tone(990,.15,"triangle"),90); if(pr.combo>=3) burst("✨"); await new Promise(r=>setTimeout(r,260)); pr.sh[si].layers[0]=[null,null,null]; pr.pop=null; } else pr.combo=0;
  prCompact();
  if(pr.sh.every(s=>s.layers.every(L=>L.every(x=>!x)))){ pr.done=true; const s=await st("prat",{lvl:1}); s.lvl=Math.max(s.lvl,pr.lvl+1); save(); earn("tudo arrumado"); }
  else if(!pr.sh.some(s=>s.layers[0].some(x=>!x))){ toast("sem espaço! usa embaralhar, prateleira extra ou desfazer 😉"); }
  prDraw(); }
async function prTap(){}
})();
