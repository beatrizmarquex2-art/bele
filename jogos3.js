/* ======== BELE · jogos 3: docinhos, corrida, ligar as cores, damas, ludo, termo, genius ======== */
(function(){
const {S,$,el,toast,shuffle,LOADERS}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const pick=a=>a[Math.floor(Math.random()*a.length)];
function rng(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function burst(t){ const b=el("div","burst",t); document.body.append(b); setTimeout(()=>b.remove(),1200); }
function earn(label){ const g=window.BeleLoja?window.BeleLoja.earn("game",3,15):0; toast(g?`+${g} 🪙 ${label}`:label); burst("⭐"); }
const J=()=>window.BeleJogos2;
async function st(k,def){ if(!S.me) return def; const p=await J().progOf(S.me); p.j3=p.j3||{}; if(!p.j3[k]) p.j3[k]=def; return p.j3[k]; }
const save=()=>J()&&J().saveProg();
const play=g=>J()&&J().countPlay(g);
const on=v=>S.view===v;
const GAMES=["corrida","cores","damas","ludo","termo","genius"];
GAMES.forEach(g=>PARENT[g]="jogos");
const R={};
GAMES.forEach(g=>LOADERS[g]=()=>R[g]());
if(window.BeleGames){ const r=window.BeleGames.render; window.BeleGames.render=v=>{ r&&r(v); if(R[v]) R[v](); }; }
let AC=null; function tone(f,d=.18,type="square",vol=.08){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.value=f; g.gain.setValueAtTime(vol,AC.currentTime); g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime+d); }catch(e){} }
const buzz=ms=>{ try{ navigator.vibrate&&navigator.vibrate(ms); }catch(e){} };

/* =================== 🍬 DOCINHOS =================== */
const DC={W:7,H:8,T:["🍓","🍬","🍩","🧁","🍫","🍭"]};
let dc=null;
R._docOld=async()=>{ const s=await st("doc",{lvl:1,best:0}); if(!dc||dc.done) newDoc(s.lvl); else drawDoc(); };
function dcMatches(g){ const {W,H}=DC, m=new Set(); for(let y=0;y<H;y++) for(let x=0;x<W-2;x++){ const t=g[y*W+x]; if(t<0) continue; let k=x; while(k<W&&g[y*W+k]===t) k++; if(k-x>=3) for(let i=x;i<k;i++) m.add(y*W+i); x=k-1; }
  for(let x=0;x<W;x++) for(let y=0;y<H-2;y++){ const t=g[y*W+x]; if(t<0) continue; let k=y; while(k<H&&g[k*W+x]===t) k++; if(k-y>=3) for(let i=y;i<k;i++) m.add(i*W+x); y=k-1; } return m; }
function dcHasMove(g){ const {W,H}=DC; for(let i=0;i<W*H;i++){ for(const j of [i+1,i+W]){ if(j>=W*H||(j===i+1&&(i%W)===W-1)) continue; const h=g.slice(); [h[i],h[j]]=[h[j],h[i]]; if(dcMatches(h).size) return true; } } return false; }
function dcFill(){ const {W,H,T}=DC; let g; do{ g=[]; for(let i=0;i<W*H;i++){ let t; do{ t=Math.floor(Math.random()*T.length); }while((i%W>=2&&g[i-1]===t&&g[i-2]===t)||(i>=2*W&&g[i-W]===t&&g[i-2*W]===t)); g.push(t); } }while(!dcHasMove(g)); return g; }
function newDoc(lvl){ dc={lvl,g:dcFill(),score:0,moves:18+Math.min(lvl,10),goal:500+lvl*220,sel:-1,busy:false,done:false,pop:new Set()}; play("docinhos"); drawDoc(); }
function drawDoc(){ const box=$("#docinhos-body"); if(!box) return; box.innerHTML="";
  const top=el("div","gstat"); top.innerHTML=`<span>fase <b>${dc.lvl}</b></span><span>⭐ <b>${dc.score}</b> / ${dc.goal}</span><span>jogadas <b>${dc.moves}</b></span>`; box.append(top);
  const bar=el("div","gbar"); const f=el("i"); f.style.width=Math.min(100,dc.score/dc.goal*100)+"%"; bar.append(f); box.append(bar);
  const grid=el("div","dgrid"); grid.style.gridTemplateColumns=`repeat(${DC.W},1fr)`;
  dc.g.forEach((t,i)=>{ const c=el("button","dcell"+(i===dc.sel?" sel":"")+(dc.pop.has(i)?" pop":""),t<0?"":DC.T[t]); c.dataset.i=i; grid.append(c); });
  let sx=0,sy=0,si=-1;
  grid.onpointerdown=e=>{ const c=e.target.closest(".dcell"); if(!c||dc.busy||dc.done) return; si=+c.dataset.i; sx=e.clientX; sy=e.clientY; };
  grid.onpointerup=e=>{ if(si<0||dc.busy||dc.done) return; const dx=e.clientX-sx, dy=e.clientY-sy; const i=si; si=-1;
    if(Math.max(Math.abs(dx),Math.abs(dy))>18){ const j=Math.abs(dx)>Math.abs(dy)?(dx>0?i+1:i-1):(dy>0?i+DC.W:i-DC.W); if(adj(i,j)) dcSwap(i,j); return; }
    if(dc.sel<0){ dc.sel=i; drawDoc(); } else if(dc.sel===i){ dc.sel=-1; drawDoc(); } else if(adj(dc.sel,i)){ const a=dc.sel; dc.sel=-1; dcSwap(a,i); } else { dc.sel=i; drawDoc(); } };
  box.append(grid);
  if(dc.done){ const b=el("div","box"); b.style.marginTop="16px"; if(dc.won){ b.append(el("p","res",`fase ${dc.lvl} completa 🍓`)); b.append(btn("Próxima fase","primary block",()=>newDoc(dc.lvl+1))); } else { b.append(el("p","res","acabaram as jogadas 😭")); b.append(btn("Tentar de novo","primary block",()=>newDoc(dc.lvl))); } box.append(b); }
  else box.append(el("p","muted","arrasta um docinho pro lado (ou toca em dois vizinhos) pra fazer fileiras de 3 ou mais."));
}
const adj=(a,b)=>b>=0&&b<DC.W*DC.H&&((Math.abs(a-b)===1&&Math.floor(a/DC.W)===Math.floor(b/DC.W))||Math.abs(a-b)===DC.W);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function dcSwap(i,j){ dc.busy=true; const g=dc.g; [g[i],g[j]]=[g[j],g[i]]; drawDoc(); await wait(140);
  if(!dcMatches(g).size){ [g[i],g[j]]=[g[j],g[i]]; buzz(30); drawDoc(); dc.busy=false; return; }
  dc.moves--; let combo=1;
  for(;;){ const m=dcMatches(g); if(!m.size) break; dc.pop=m; drawDoc(); tone(400+combo*120,.12); await wait(220);
    dc.score+=m.size*10*combo; m.forEach(k=>g[k]=-1); dc.pop=new Set();
    for(let x=0;x<DC.W;x++){ const col=[]; for(let y=DC.H-1;y>=0;y--) if(g[y*DC.W+x]>=0) col.push(g[y*DC.W+x]); for(let y=DC.H-1,k=0;y>=0;y--,k++) g[y*DC.W+x]=k<col.length?col[k]:Math.floor(Math.random()*DC.T.length); }
    drawDoc(); await wait(170); combo++; }
  if(combo>3) burst("🍭");
  if(!dcHasMove(g)){ dc.g=dcFill(); toast("sem jogadas, embaralhei 🍬"); }
  if(dc.score>=dc.goal){ dc.done=true; dc.won=true; const s=await st("doc",{lvl:1,best:0}); s.lvl=Math.max(s.lvl,dc.lvl+1); s.best=Math.max(s.best,dc.score); save(); earn("fase completa"); }
  else if(dc.moves<=0){ dc.done=true; dc.won=false; }
  dc.busy=false; drawDoc(); }

/* =================== 🏃‍♀️ CORRIDA =================== */
let cr=null;
R.corrida=async()=>{ const s=await st("run",{best:0}); const box=$("#corrida-body"); box.innerHTML="";
  const top=el("div","gstat"); top.innerHTML=`<span>recorde <b id="crBest">${s.best}</b></span><span>pontos <b id="crScore">0</b></span>`; box.append(top);
  const wrap=el("div","runwrap"); const cv=el("canvas"); cv.width=270; cv.height=420; cv.className="px"; wrap.append(cv); box.append(wrap);
  box.append(el("p","muted","arrasta pro lado pra trocar de pista, arrasta pra cima pra pular os cones. carrinhos não dá pra pular 👀"));
  box.append(btn("Correr","hot block",()=>startRun(cv)));
  drawRun(cv,null); };
function startRun(cv){ cancelAnimationFrame(cr&&cr.raf); cr={lane:1,x:1,jump:0,obs:[],t:0,score:0,hearts:0,speed:3,spawn:0,dead:false,last:performance.now()}; play("corrida");
  let sx=0,sy=0; cv.onpointerdown=e=>{ sx=e.clientX; sy=e.clientY; };
  cv.onpointerup=e=>{ if(!cr||cr.dead) return; const dx=e.clientX-sx, dy=e.clientY-sy; if(Math.abs(dy)>Math.abs(dx)&&dy<-20) jumpRun(); else if(Math.abs(dx)>20) cr.lane=Math.max(0,Math.min(2,cr.lane+(dx>0?1:-1))); else { const r=cv.getBoundingClientRect(); cr.lane=Math.max(0,Math.min(2,cr.lane+(e.clientX-r.left<r.width/2?-1:1))); } };
  document.onkeydown=e=>{ if(!cr||cr.dead||!on("corrida")) return; if(e.key==="ArrowLeft") cr.lane=Math.max(0,cr.lane-1); if(e.key==="ArrowRight") cr.lane=Math.min(2,cr.lane+1); if(e.key==="ArrowUp"||e.key===" ") jumpRun(); };
  const loop=now=>{ if(!on("corrida")){ cr.dead=true; return; } const dt=Math.min(40,now-cr.last)/16.7; cr.last=now; stepRun(dt); drawRun(cv,cr); if(!cr.dead) cr.raf=requestAnimationFrame(loop); else endRun(); };
  cr.raf=requestAnimationFrame(loop); }
function jumpRun(){ if(cr.jump<=0){ cr.jump=34; tone(660,.1); } }
function stepRun(dt){ cr.t+=dt; cr.speed=3+Math.min(6,cr.t/600); cr.x+=(cr.lane-cr.x)*Math.min(1,.35*dt); if(cr.jump>0) cr.jump-=dt;
  cr.score=Math.floor(cr.t/6)+cr.hearts*10; cr.spawn-=dt*cr.speed;
  if(cr.spawn<=0){ cr.spawn=120+Math.random()*90; const lanes=shuffle([0,1,2]); const n=Math.random()<.35?2:1; for(let k=0;k<n;k++){ const r=Math.random(); cr.obs.push({lane:lanes[k],y:-40,kind:r<.45?"cone":r<.8?"car":"heart"}); } if(Math.random()<.3) cr.obs.push({lane:lanes[2],y:-40,kind:"heart"}); }
  const py=350; cr.obs.forEach(o=>o.y+=cr.speed*dt*1.6);
  for(const o of cr.obs){ if(o.hit) continue; if(Math.abs(o.lane-cr.x)<.5&&o.y>py-30&&o.y<py+20){ if(o.kind==="heart"){ o.hit=true; cr.hearts++; tone(880,.08,"triangle"); } else if(o.kind==="cone"&&cr.jump>4){ } else { cr.dead=true; buzz(200); tone(110,.4,"sawtooth"); } } }
  cr.obs=cr.obs.filter(o=>o.y<460&&!(o.hit&&o.kind==="heart")); const sc=$("#crScore"); if(sc) sc.textContent=cr.score; }
async function endRun(){ const s=await st("run",{best:0}); const sc=cr.score; if(sc>s.best){ s.best=sc; save(); const b=$("#crBest"); if(b) b.textContent=sc; toast("recorde novo 🏆 "+sc); } if(sc>=500) earn("corridona"); }
function drawRun(cv,c){ const x=cv.getContext("2d"), W=270, H=420, lw=W/3; x.fillStyle="#3a2232"; x.fillRect(0,0,W,H);
  x.fillStyle="#2a1622"; x.fillRect(0,0,8,H); x.fillRect(W-8,0,8,H);
  const off=c?(c.t*c.speed*1.6)%40:0; x.fillStyle="#ffc6df55"; for(let l=1;l<3;l++) for(let y=-40+off;y<H;y+=40) x.fillRect(l*lw-2,y,4,20);
  if(c) for(const o of c.obs){ const cx=o.lane*lw+lw/2;
    if(o.kind==="cone"){ x.fillStyle="#ff8a3d"; x.beginPath(); x.moveTo(cx,o.y-18); x.lineTo(cx+14,o.y+12); x.lineTo(cx-14,o.y+12); x.fill(); x.fillStyle="#fff"; x.fillRect(cx-8,o.y-2,16,4); }
    else if(o.kind==="car"){ x.fillStyle="#7ad0ff"; x.fillRect(cx-20,o.y-26,40,48); x.fillStyle="#1d2b44"; x.fillRect(cx-15,o.y-18,30,12); x.fillStyle="#111"; x.fillRect(cx-23,o.y-20,5,12); x.fillRect(cx+18,o.y-20,5,12); x.fillRect(cx-23,o.y+6,5,12); x.fillRect(cx+18,o.y+6,5,12); }
    else { x.font="22px serif"; x.textAlign="center"; x.fillText("💗",cx,o.y+8); } }
  const px=(c?c.x:1)*lw+lw/2, jy=c&&c.jump>0?Math.sin((34-c.jump)/34*Math.PI)*30:0, py=350-jy;
  x.fillStyle="#00000055"; x.fillRect(px-12,362,24,6);
  const P=(a,b,w,h,col)=>{ x.fillStyle=col; x.fillRect(px+a,py+b,w,h); };
  P(-9,-30,18,8,"#3a1a10"); P(-7,-24,14,12,"#f2c9a8"); P(-9,-24,4,14,"#3a1a10"); P(5,-24,4,14,"#3a1a10"); P(-4,-20,2,2,"#111"); P(2,-20,2,2,"#111");
  P(-8,-12,16,14,"#ff5fa2"); P(-7,2,6,10,"#2e1824"); P(1,2,6,10,"#2e1824"); P(-12,-10,4,10,"#f2c9a8"); P(8,-10,4,10,"#f2c9a8");
  if(!c){ x.fillStyle="#ffe6f1"; x.font="16px 'Pixelify Sans',monospace"; x.textAlign="center"; x.fillText("toca em correr ✦",W/2,180); }
  else if(c.dead){ x.fillStyle="#000a"; x.fillRect(0,150,W,90); x.fillStyle="#ffe6f1"; x.font="18px 'Pixelify Sans',monospace"; x.textAlign="center"; x.fillText("bateu! "+c.score+" pontos",W/2,192); x.font="13px monospace"; x.fillText("💗 "+c.hearts+" corações",W/2,216); } }

/* =================== 🌈 LIGAR AS CORES =================== */
const FC=["#ff5fa2","#7ad0ff","#ffd84d","#7cf29a","#c48bff","#ff8a3d","#ffffff","#3dd6c6","#ff3b3b","#b0794a","#9aa7ff","#e8ff6b"];
let fl=null;
R.cores=async()=>{ const s=await st("flow",{lvl:1}); if(!fl||fl.done) newFlow(s.lvl); else drawFlow(); };
function flowGen(n,seed){ const r=rng(seed); const N=n*n; const nb=i=>{ const a=[], x=i%n, y=Math.floor(i/n); if(x>0)a.push(i-1); if(x<n-1)a.push(i+1); if(y>0)a.push(i-n); if(y<n-1)a.push(i+n); return a; };
  for(let t=0;t<3000;t++){ const own=Array(N).fill(-1); let P=[]; const order=Array.from({length:N},(_,i)=>i).sort(()=>r()-.5);
    for(const s of order){ if(own[s]>=0) continue; const id=P.length, p=[s]; own[s]=id; let cur=s; const maxL=3+Math.floor(r()*(n*1.6));
      while(p.length<maxL){ const c=nb(cur).filter(q=>own[q]<0&&nb(q).filter(z=>own[z]===id).length===1); if(!c.length) break; cur=c[Math.floor(r()*c.length)]; own[cur]=id; p.push(cur); } P.push(p); }
    let ch=true; while(ch){ ch=false; for(let i=0;i<P.length;i++){ const p=P[i]; if(!p||p.length>=3) continue;
      outer: for(const e of [p[0],p[p.length-1]]) for(const q of nb(e)){ const j=own[q]; if(j===i||j<0||!P[j]) continue; const pj=P[j]; if(pj[0]!==q&&pj[pj.length-1]!==q) continue;
        const A=pj[pj.length-1]===q?pj:pj.slice().reverse(), B=p[0]===e?p:p.slice().reverse(); P[j]=A.concat(B); B.forEach(z=>own[z]=j); P[i]=null; ch=true; break outer; } } }
    P=P.filter(Boolean); if(P.some(p=>p.length<3)||P.length>FC.length||P.length<Math.max(3,n-2)) continue; return P; }
  return null; }
function newFlow(lvl){ const n=Math.min(9,5+Math.floor((lvl-1)/6)); let sol=null, s=lvl*7919+13; while(!sol) sol=flowGen(n,s++);
  fl={lvl,n,sol,ends:sol.map(p=>[p[0],p[p.length-1]]),paths:sol.map(()=>[]),cur:-1,done:false,moves:0}; play("cores"); drawFlow(); }
function endOwner(i){ for(let c=0;c<fl.ends.length;c++) if(fl.ends[c].includes(i)) return c; return -1; }
function cellOwner(i){ for(let c=0;c<fl.paths.length;c++) if(fl.paths[c].includes(i)) return c; return -1; }
const pathDone=c=>{ const p=fl.paths[c], e=fl.ends[c]; return p.length>1&&e.includes(p[0])&&e.includes(p[p.length-1])&&p[0]!==p[p.length-1]; };
function drawFlow(){ const box=$("#cores-body"); if(!box) return; box.innerHTML="";
  const filled=new Set(fl.paths.flat()); const pct=Math.round(filled.size/(fl.n*fl.n)*100); const okN=fl.paths.filter((_,c)=>pathDone(c)).length;
  const top=el("div","gstat"); top.innerHTML=`<span>fase <b>${fl.lvl}</b></span><span>ligadas <b>${okN}/${fl.ends.length}</b></span><span>tela <b>${pct}%</b></span>`; box.append(top);
  const wrap=el("div","flowwrap"); const cv=el("canvas"); const S2=Math.min(340,(window.innerWidth||390)-40); cv.width=S2*2; cv.height=S2*2; cv.style.width=S2+"px"; cv.style.height=S2+"px"; wrap.append(cv); box.append(wrap);
  paintFlow(cv);
  const cellAt=e=>{ const r=cv.getBoundingClientRect(); const x=Math.floor((e.clientX-r.left)/r.width*fl.n), y=Math.floor((e.clientY-r.top)/r.height*fl.n); if(x<0||y<0||x>=fl.n||y>=fl.n) return -1; return y*fl.n+x; };
  const nbr=(a,b)=>Math.abs(a-b)===fl.n||(Math.abs(a-b)===1&&Math.floor(a/fl.n)===Math.floor(b/fl.n));
  cv.onpointerdown=e=>{ if(fl.done) return; cv.setPointerCapture(e.pointerId); const i=cellAt(e); if(i<0) return; const eo=endOwner(i);
    if(eo>=0){ fl.cur=eo; fl.paths[eo]=[i]; } else { const o=cellOwner(i); if(o<0){ fl.cur=-1; return; } fl.cur=o; const p=fl.paths[o]; fl.paths[o]=p.slice(0,p.indexOf(i)+1); } paintFlow(cv); };
  cv.onpointermove=e=>{ if(fl.cur<0||fl.done) return; const i=cellAt(e); const c=fl.cur, p=fl.paths[c]; if(i<0||!p.length) return; const last=p[p.length-1]; if(i===last) return; if(!nbr(i,last)) return;
    const k=p.indexOf(i); if(k>=0){ fl.paths[c]=p.slice(0,k+1); paintFlow(cv); return; }
    if(pathDone(c)) return; const eo=endOwner(i); if(eo>=0&&eo!==c) return; if(eo===c&&i===p[0]) return;
    const o=cellOwner(i); if(o>=0&&o!==c){ const q=fl.paths[o]; fl.paths[o]=q.slice(0,q.indexOf(i)); }
    p.push(i); if(eo===c){ tone(520+c*40,.1,"triangle"); } paintFlow(cv); };
  cv.onpointerup=()=>{ if(fl.cur<0) return; fl.cur=-1; fl.moves++; checkFlow(); };
  const row=el("div","row"); row.style.marginTop="12px"; row.append(btn("Limpar","sm",()=>{ fl.paths=fl.paths.map(()=>[]); drawFlow(); })); row.append(btn("Dica","sm",()=>{ const c=fl.paths.findIndex((_,k)=>!pathDone(k)); if(c<0) return; fl.paths.forEach((q,k)=>{ if(k!==c) fl.paths[k]=q.filter(z=>!fl.sol[c].includes(z)); }); fl.paths[c]=fl.sol[c].slice(); drawFlow(); checkFlow(); }));
  if(fl.lvl>1) row.append(btn("‹ fase","sm",()=>newFlow(fl.lvl-1))); row.append(btn("fase ›","sm",async()=>{ const s=await st("flow",{lvl:1}); if(fl.lvl<s.lvl) newFlow(fl.lvl+1); else toast("passa essa primeiro 👀"); })); box.append(row);
  if(fl.done){ const b=el("div","box"); b.style.marginTop="14px"; b.append(el("p","res","tudo ligadinho 🌈")); b.append(btn("Próxima fase","primary block",()=>newFlow(fl.lvl+1))); box.append(b); }
  else box.append(el("p","muted","liga as bolinhas da mesma cor arrastando o dedo. pra passar, tem que encher a tela inteira."));
}
function paintFlow(cv){ const x=cv.getContext("2d"), n=fl.n, W=cv.width, c=W/n; x.fillStyle="#140a10"; x.fillRect(0,0,W,W); x.strokeStyle="#4a2438"; x.lineWidth=2;
  for(let i=0;i<=n;i++){ x.beginPath(); x.moveTo(i*c,0); x.lineTo(i*c,W); x.stroke(); x.beginPath(); x.moveTo(0,i*c); x.lineTo(W,i*c); x.stroke(); }
  const ctr=i=>[(i%n)*c+c/2,Math.floor(i/n)*c+c/2];
  fl.paths.forEach((p,k)=>{ if(!p.length) return; x.fillStyle=FC[k]+"33"; p.forEach(i=>{ x.fillRect((i%n)*c+2,Math.floor(i/n)*c+2,c-4,c-4); }); x.strokeStyle=FC[k]; x.lineWidth=c*.32; x.lineCap="round"; x.lineJoin="round"; x.beginPath(); p.forEach((i,j)=>{ const [a,b]=ctr(i); j?x.lineTo(a,b):x.moveTo(a,b); }); x.stroke(); });
  fl.ends.forEach((e,k)=>e.forEach(i=>{ const [a,b]=ctr(i); x.fillStyle=FC[k]; x.beginPath(); x.arc(a,b,c*.33,0,7); x.fill(); if(pathDone(k)){ x.strokeStyle="#fff"; x.lineWidth=4; x.stroke(); } })); }
async function checkFlow(){ const all=fl.paths.every((_,c)=>pathDone(c)); const filled=new Set(fl.paths.flat()).size===fl.n*fl.n;
  if(all&&filled&&!fl.done){ fl.done=true; const s=await st("flow",{lvl:1}); s.lvl=Math.max(s.lvl,fl.lvl+1); save(); earn("cores ligadas"); }
  else if(all&&!filled) toast("ligou tudo! mas ainda tem quadradinho vazio 👀"); drawFlow(); }

/* =================== ⚫ DAMAS =================== */
let dm=null;
R.damas=async()=>{ if(!dm) newDamas("medio"); else drawDamas(); };
function newDamas(lv){ const b=Array(64).fill(null); for(let y=0;y<8;y++) for(let x=0;x<8;x++) if((x+y)%2===1){ if(y<3) b[y*8+x]={c:1,k:false}; if(y>4) b[y*8+x]={c:0,k:false}; }
  dm={b,turn:0,sel:-1,step:0,lv,over:null,last:[]}; play("damas"); drawDamas(); }
const inB=(x,y)=>x>=0&&y>=0&&x<8&&y<8;
function dmMoves(b,c){ let caps=[]; for(let i=0;i<64;i++){ const p=b[i]; if(!p||p.c!==c) continue; dmCaps(b,i,p,[i],[],caps); }
  if(caps.length){ const mx=Math.max(...caps.map(m=>m.cap.length)); return caps.filter(m=>m.cap.length===mx); }
  const mv=[]; for(let i=0;i<64;i++){ const p=b[i]; if(!p||p.c!==c) continue; const x=i%8, y=i>>3;
    for(const [dx,dy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){ if(!p.k&&dy!==(c===0?-1:1)) continue; let k=1; while(inB(x+dx*k,y+dy*k)&&!b[(y+dy*k)*8+x+dx*k]){ mv.push({path:[i,(y+dy*k)*8+x+dx*k],cap:[]}); if(!p.k) break; k++; } } } return mv; }
function dmCaps(b,i,p,path,cap,out){ const x=i%8, y=i>>3; let any=false;
  for(const [dx,dy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){ let k=1; if(p.k) while(inB(x+dx*k,y+dy*k)&&!b[(y+dy*k)*8+x+dx*k]) k++;
    const ex=x+dx*k, ey=y+dy*k; if(!inB(ex,ey)) continue; const e=ey*8+ex, q=b[e]; if(!q||q.c===p.c||cap.includes(e)) continue;
    let m=1; while(inB(ex+dx*m,ey+dy*m)&&!b[(ey+dy*m)*8+ex+dx*m]){ const to=(ey+dy*m)*8+ex+dx*m; const nb=b.slice(); nb[to]=nb[i]; nb[i]=null; any=true; dmCaps(nb,to,p,path.concat([to]),cap.concat([e]),out); if(!p.k) break; m++; } }
  if(!any&&cap.length) out.push({path,cap}); }
function dmApply(b,m){ b=b.slice(); const from=m.path[0], to=m.path[m.path.length-1]; const p={...b[from]}; b[from]=null; m.cap.forEach(e=>b[e]=null); if((p.c===0&&to<8)||(p.c===1&&to>=56)) p.k=true; b[to]=p; return b; }
function dmEval(b){ let s=0; b.forEach((p,i)=>{ if(!p) return; const v=p.k?3:1+(p.c===1?(i>>3):(7-(i>>3)))*.05; s+=p.c===1?v:-v; }); return s; }
function dmSearch(b,c,d){ const ms=dmMoves(b,c); if(!ms.length) return c===1?-99:99; if(d===0) return dmEval(b); const vals=ms.map(m=>dmSearch(dmApply(b,m),1-c,d-1)); return c===1?Math.max(...vals):Math.min(...vals); }
function dmBot(){ const ms=dmMoves(dm.b,1); if(!ms.length){ dm.over=0; drawDamas(); return; } const d={facil:0,medio:2,dificil:4}[dm.lv];
  let best=ms[0]; if(d===0) best=pick(ms); else { let bv=-1e9; shuffle(ms).forEach(m=>{ const v=dmSearch(dmApply(dm.b,m),0,d-1)+Math.random()*.1; if(v>bv){ bv=v; best=m; } }); }
  dm.b=dmApply(dm.b,best); dm.last=best.path; tone(300,.08); dm.turn=0; if(!dmMoves(dm.b,0).length) dm.over=1; drawDamas(); }
function drawDamas(){ const box=$("#damas-body"); if(!box) return; box.innerHTML="";
  const lv=el("div","chips"); [["facil","fácil"],["medio","médio"],["dificil","difícil"]].forEach(([v,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(dm.lv===v)); b.onclick=()=>newDamas(v); lv.append(b); }); box.append(lv);
  const cnt=c=>dm.b.filter(p=>p&&p.c===c).length; const top=el("div","gstat"); top.style.marginTop="12px"; top.innerHTML=`<span>você 💗 <b>${cnt(0)}</b></span><span>${dm.over!=null?"fim":dm.turn===0?"sua vez":"bot pensando…"}</span><span>bot 🖤 <b>${cnt(1)}</b></span>`; box.append(top);
  const ms=dm.turn===0&&dm.over==null?dmMoves(dm.b,0):[]; const mine=ms.filter(m=>m.path[0]===dm.sel&&m.path.slice(1,dm.step+1).join()===(dm.part||[]).join());
  const targets=new Set(mine.map(m=>m.path[dm.step+1])); const movable=new Set(ms.map(m=>m.path[0]));
  const g=el("div","board8");
  for(let i=0;i<64;i++){ const x=i%8, y=i>>3; const c=el("button","sq"+((x+y)%2?" dk":"")+(dm.sel===i?" sel":"")+(targets.has(i)?" tg":"")+(dm.last.includes(i)?" lst":"")+(dm.sel<0&&movable.has(i)?" mv":""));
    const p=dm.b[i]; if(p){ const k=el("i","pc "+(p.c?"b":"p")+(p.k?" k":"")); if(p.k) k.textContent="♛"; c.append(k); }
    c.onclick=()=>{ if(dm.turn!==0||dm.over!=null) return;
      if(targets.has(i)){ dm.part=(dm.part||[]).concat([i]); dm.step++; const done=mine.filter(m=>m.path[dm.step]===i&&m.path.length===dm.step+1); if(done.length){ dm.b=dmApply(dm.b,done[0]); dm.last=done[0].path; dm.sel=-1; dm.step=0; dm.part=[]; tone(500,.08); dm.turn=1; if(!dmMoves(dm.b,1).length){ dm.over=0; drawDamas(); dmEnd(); return; } drawDamas(); setTimeout(()=>{ dmBot(); dmEnd(); },450); } else drawDamas(); return; }
      if(movable.has(i)){ dm.sel=i; dm.step=0; dm.part=[]; drawDamas(); } else { dm.sel=-1; dm.step=0; dm.part=[]; drawDamas(); } };
    g.append(c); }
  box.append(g);
  if(dm.over!=null){ const b=el("div","box"); b.style.marginTop="14px"; b.append(el("p","res",dm.over===0?"você ganhou 👑":"o bot ganhou dessa 😤")); b.append(btn("Jogar de novo","primary block",()=>newDamas(dm.lv))); box.append(b); }
  else box.append(el("p","muted","captura é obrigatória (e vale a que come mais). dama anda longe. toca na peça e depois onde ela vai."));
}
let dmPaid=false; function dmEnd(){ if(dm.over===0&&!dmPaid){ dmPaid=true; earn("ganhou nas damas"); } if(dm.over==null) dmPaid=false; }

/* =================== 🎲 LUDO =================== */
const LT=[[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1],[4,0],[5,0],[6,0],[6,1],[6,2],[6,3],[6,4],[7,4],[8,4],[9,4],[10,4],[10,5],[10,6],[9,6],[8,6],[7,6],[6,6],[6,7],[6,8],[6,9],[6,10],[5,10],[4,10],[4,9],[4,8],[4,7],[4,6],[3,6],[2,6],[1,6],[0,6],[0,5]];
const LH=[[[1,5],[2,5],[3,5],[4,5]],[[9,5],[8,5],[7,5],[6,5]]], LB=[[[0,0],[1,0],[0,1],[1,1]],[[9,9],[10,9],[9,10],[10,10]]], LS=[0,20], LCOL=["#ff5fa2","#7ad0ff"];
let ld=null;
R.ludo=()=>{ if(!ld) newLudo(); else drawLudo(); };
function newLudo(){ ld={t:[[-1,-1,-1,-1],[-1,-1,-1,-1]],turn:0,die:0,rolled:false,over:null,msg:"sua vez, joga o dado",sixes:0}; play("ludo"); drawLudo(); }
const lAbs=(p,r)=>(r+LS[p])%40;
function lMoves(p,d){ const res=[]; ld.t[p].forEach((r,k)=>{ let to; if(r<0){ if(d!==6) return; to=0; } else { to=r+d; if(to>43) return; } if(ld.t[p].some((q,j)=>j!==k&&q===to)) return; res.push({k,to}); }); return res; }
function lApply(p,m){ ld.t[p][m.k]=m.to; let cap=false; if(m.to<40){ const a=lAbs(p,m.to); ld.t[1-p]=ld.t[1-p].map(r=>{ if(r>=0&&r<40&&lAbs(1-p,r)===a){ cap=true; return -1; } return r; }); }
  if(cap){ tone(200,.25,"sawtooth"); buzz(80); } else tone(440,.06); if(ld.t[p].every(r=>r>=40)) ld.over=p; return cap; }
function lRoll(){ if(ld.over!=null||ld.turn!==0||ld.rolled) return; ld.die=1+Math.floor(Math.random()*6); ld.rolled=true; tone(300+ld.die*60,.08);
  const ms=lMoves(0,ld.die); if(!ms.length){ ld.msg=`tirou ${ld.die}, sem jogada 😮‍💨`; drawLudo(); setTimeout(()=>lNext(0),900); return; }
  if(ms.length===1){ lDo(0,ms[0]); return; }
  ld.msg=`tirou ${ld.die}! toca na peça que vai andar`; drawLudo(); }
function lDo(p,m){ const cap=lApply(p,m); ld.msg=cap?(p===0?"comeu a peça do bot 😈":"o bot comeu sua peça 😭"):ld.msg; drawLudo(); if(ld.over!=null){ lEnd(); return; } setTimeout(()=>lNext(p,cap),p===0?350:650); }
function lNext(p,cap){ const again=(ld.die===6||cap)&&ld.sixes<2; if(ld.die===6) ld.sixes++; else ld.sixes=0; ld.rolled=false;
  if(again){ ld.turn=p; ld.msg=p===0?"joga de novo!":"o bot joga de novo…"; } else { ld.turn=1-p; ld.sixes=0; ld.msg=ld.turn===0?"sua vez, joga o dado":"vez do bot…"; }
  drawLudo(); if(ld.turn===1) setTimeout(lBot,750); }
function lBot(){ if(ld.over!=null) return; ld.die=1+Math.floor(Math.random()*6); ld.rolled=true; const ms=lMoves(1,ld.die); ld.msg=`bot tirou ${ld.die}`; drawLudo();
  if(!ms.length){ setTimeout(()=>lNext(1),800); return; }
  const score=m=>{ let s=0; if(m.to<40){ const a=lAbs(1,m.to); if(ld.t[0].some(r=>r>=0&&r<40&&lAbs(0,r)===a)) s+=50; } if(ld.t[1][m.k]<0) s+=30; if(m.to>=40) s+=25; s+=m.to*.3+Math.random()*4; return s; };
  const best=ms.sort((a,b)=>score(b)-score(a))[0]; setTimeout(()=>lDo(1,best),600); }
let ldPaid=false; function lEnd(){ ld.msg=ld.over===0?"você ganhou o ludo 👑":"o bot chegou primeiro 😤"; drawLudo(); if(ld.over===0&&!ldPaid){ ldPaid=true; earn("ganhou no ludo"); } }
function drawLudo(){ const box=$("#ludo-body"); if(!box) return; box.innerHTML="";
  const top=el("div","gstat"); top.innerHTML=`<span style="color:${LCOL[0]}">você 💗 ${ld.t[0].filter(r=>r>=40).length}/4</span><span style="color:${LCOL[1]}">bot 🤖 ${ld.t[1].filter(r=>r>=40).length}/4</span>`; box.append(top);
  const ms=ld.turn===0&&ld.rolled&&ld.over==null?lMoves(0,ld.die):[];
  const g=el("div","lboard"); const cell={}; for(let y=0;y<11;y++) for(let x=0;x<11;x++){ const c=el("div","lc"); cell[x+","+y]=c; g.append(c); }
  LT.forEach(([x,y],i)=>{ const c=cell[x+","+y]; c.classList.add("tr"); if(i===LS[0]) c.style.background=LCOL[0]+"66"; if(i===LS[1]) c.style.background=LCOL[1]+"66"; });
  [0,1].forEach(p=>{ LH[p].forEach(([x,y])=>{ const c=cell[x+","+y]; c.classList.add("tr"); c.style.background=LCOL[p]+"44"; }); LB[p].forEach(([x,y])=>{ const c=cell[x+","+y]; c.classList.add("bs"); c.style.borderColor=LCOL[p]; }); });
  cell["5,5"].classList.add("ctr"); cell["5,5"].textContent="🏠";
  [0,1].forEach(p=>ld.t[p].forEach((r,k)=>{ const [x,y]=r<0?LB[p][k]:r>=40?LH[p][r-40]:LT[lAbs(p,r)]; const c=cell[x+","+y]; const m=p===0&&ms.find(q=>q.k===k); const tk=el("button","tok"+(m?" can":"")); tk.style.background=LCOL[p]; tk.textContent=p===0?"♥":"★"; if(m) tk.onclick=()=>{ ld.rolled=false; ld.rolledDone=true; lDo(0,m); }; c.append(tk); }));
  box.append(g);
  const row=el("div","row"); row.style.marginTop="12px"; row.style.alignItems="center"; const die=el("div","die",ld.die?"⚀⚁⚂⚃⚄⚅"[ld.die-1]:"🎲"); row.append(die);
  const rb=btn("Jogar dado","hot",lRoll); rb.disabled=!(ld.turn===0&&!ld.rolled&&ld.over==null); row.append(rb); box.append(row);
  box.append(el("p","muted",ld.msg));
  if(ld.over!=null) box.append(btn("Nova partida","primary block",()=>{ ldPaid=false; newLudo(); }));
  else box.append(el("p","muted","precisa tirar 6 pra sair da base. 6 ou comer peça dá outra jogada. chega nas 4 casinhas coloridas pra ganhar."));
}

/* =================== 🟩 TERMO =================== */
const TW=("ABRIR AMIGO AMORA ANTES APOIO ARDOR AREIA AROMA BAILE BAIXO BANHO BARCO BEIJO BICHO BOLSA BRACO BRISA BRUXA CALMA CALOR CAMPO CANTO CARNE CARTA CASAL CAUSA CEDRO CERTO CHAVE CHUVA CINZA CIUME CLARO COBRA COISA CONTO CORPO COSTA COURO CRAVO CREME CULPA CURVA DANCA DEDOS DENTE DESDE DIABO DOCES DRAMA DURAR ENTRE ERRAR FALAR FAROL FELIZ FESTA FIBRA FILHO FLORA FOLHA FORTE FRASE FRUTA FUGIR GALHO GARRA GATOS GENTE GOSTO GRACA GRITO GRUPO HONRA HOTEL IDEIA ILHAS JANTA JEITO JOGAR JOVEM JUNTO LABIO LAGOA LARGO LEITE LENTO LIMPO LINDA LIVRO LOUCA LUGAR LUZES MAGIA MANGA MARES MEDOS MEIGA MENTE METAL MIMOS MORAR MORNO MUNDO MUSGO NADAR NAVIO NEVOA NINHO NOITE NORTE NOSSA NUVEM OLHAR ONDAS ORDEM OUVIR PALCO PAPEL PARTE PASSO PEDRA PEIXE PERTO PIANO PISTA PLANO PODER POEMA PONTE PORTA PRAIA PRATO PRETA PRIMO PULSO QUASE QUERO RAIVA RAMOS REINO RISCO RITMO ROSTO ROUPA RUBRO SABER SABOR SAMBA SANTO SELVA SENHA SINAL SOMOS SONHO SORTE SUAVE TARDE TECLA TEMPO TERRA TIGRE TOCAR TORTA TRACO TREVO TRIGO TURMA UNHAS URSOS VALSA VENTO VERAO VIDAS VINHO VIRAR VISTA VIVER VOZES ZEBRA ABALO ACASO ACIMA ADEUS AGUDO AJUDA ALEGRE ALTAR ANDAR ANIMO ARCOS ATRIZ AVISO BALAO BANDA BARRO BEBER BOLHA BONDE BURRO CABOS CAIXA CANOA CAPAZ CERCA CESTA CHEFE CICLO CLIMA COLAR COMER CONTA CORAL CORDA CREDO CRISE DADOS DEVER DIZER DOIDO DUPLA ETAPA FACIL FALTA FAMAS FERRO FINAL FOGOS FOTOS FUNDO GANSO GELAR GIRAR GOLPE GRAMA GRAVE HUMOR IGUAL JUSTO LAPIS LEGAL LIMAO LINHA LOBOS MACIO MAIOR MALHA MANSO MARCA MASSA MEIAS MELAO MESMO MILHO MOEDA MOTOR MUITO MUSAS NAMORO NEGAR NOBRE NOTAS OBRAS OSSOS PALHA PARAR PASTA PATIO PENTE PERNA PISAR POBRE PORCO POUCO PRAZO PROVA PUXAR QUEDA RAPAZ RECEM REGRA RESTO RODAR ROLHA SALTO SECAR SERRA SINOS SOBRE SOLAR SUBIR TAMPA TELHA TENIS TEXTO TIROS TOALHA TOPAR TOQUE TRONO UNIAO VAPOR VELHO VERDE VIGOR VOLTA").split(" ").filter(w=>w.length===5);
let tm=null;
const dayIdx=()=>Math.floor((Date.now()-new Date(2026,0,1).getTime())/864e5);
R.termo=async()=>{ const s=await st("termo",{daily:{},wins:0,plays:0,streak:0}); if(!tm) newTermo("dia"); else drawTermo(); };
async function newTermo(mode){ const s=await st("termo",{daily:{},wins:0,plays:0,streak:0}); const key=String(dayIdx());
  const w=mode==="dia"?TW[(dayIdx()*37+11)%TW.length]:pick(TW); tm={mode,w,rows:[],cur:"",done:false,won:false};
  if(mode==="dia"&&s.daily[key]){ tm.rows=s.daily[key].rows; tm.done=true; tm.won=s.daily[key].won; } else play("termo"); drawTermo(); }
function score5(g,w){ const r=Array(5).fill("x"), left={}; for(let i=0;i<5;i++){ if(g[i]===w[i]) r[i]="g"; else left[w[i]]=(left[w[i]]||0)+1; } for(let i=0;i<5;i++) if(r[i]!=="g"&&left[g[i]]){ r[i]="y"; left[g[i]]--; } return r; }
function drawTermo(){ const box=$("#termo-body"); if(!box) return; box.innerHTML="";
  const md=el("div","chips"); [["dia","palavra do dia"],["livre","modo livre"]].forEach(([v,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(tm.mode===v)); b.onclick=()=>newTermo(v); md.append(b); }); box.append(md);
  const g=el("div","tgrid"); for(let r=0;r<6;r++){ const word=tm.rows[r]||(r===tm.rows.length&&!tm.done?tm.cur.padEnd(5," "):"     "); const sc=tm.rows[r]?score5(tm.rows[r],tm.w):null;
    for(let i=0;i<5;i++){ const c=el("div","tc"+(sc?" "+sc[i]:"")+(r===tm.rows.length&&i===tm.cur.length&&!tm.done?" cur":""),word[i].trim()); g.append(c); } } box.append(g);
  const known={}; tm.rows.forEach(w=>{ const sc=score5(w,tm.w); [...w].forEach((ch,i)=>{ const v=sc[i]; if(known[ch]!=="g") known[ch]=v==="g"?"g":(known[ch]==="y"?"y":v); }); });
  if(tm.done){ const b=el("div","box"); b.style.marginTop="14px"; b.append(el("p","res",tm.won?`acertou em ${tm.rows.length} 🟩`:`era ${tm.w} 😭`)); b.append(btn(tm.mode==="dia"?"Jogar no modo livre":"Outra palavra","primary block",()=>newTermo("livre"))); box.append(b); }
  const kb=el("div","kb"); ["QWERTYUIOP","ASDFGHJKL","⌫ZXCVBNM↵"].forEach(line=>{ const r=el("div","kr"); [...line].forEach(ch=>{ const k=el("button","kk "+(known[ch]||""),ch); if(ch==="↵"||ch==="⌫") k.classList.add("wide"); k.onclick=()=>tKey(ch); r.append(k); }); kb.append(r); }); box.append(kb);
  if(!tm.done) box.append(el("p","muted","6 chances pra achar a palavra de 5 letras. 🟩 lugar certo · 🟨 tem mas em outro lugar · sem acento."));
}
async function tKey(ch){ if(tm.done) return; if(ch==="⌫") tm.cur=tm.cur.slice(0,-1); else if(ch==="↵"){ if(tm.cur.length<5){ toast("são 5 letras"); buzz(30); return; } tm.rows.push(tm.cur); tm.cur=""; tone(500,.06);
    if(tm.rows[tm.rows.length-1]===tm.w){ tm.done=true; tm.won=true; } else if(tm.rows.length>=6) tm.done=true;
    if(tm.done){ const s=await st("termo",{daily:{},wins:0,plays:0,streak:0}); s.plays++; if(tm.won){ s.wins++; s.streak++; earn("acertou o termo"); } else s.streak=0; if(tm.mode==="dia") s.daily[String(dayIdx())]={rows:tm.rows,won:tm.won}; const ks=Object.keys(s.daily).sort(); ks.slice(0,-10).forEach(k=>delete s.daily[k]); save(); } }
  else if(tm.cur.length<5) tm.cur+=ch; drawTermo(); }
document.addEventListener("keydown",e=>{ if(!on("termo")||!tm) return; if(e.key==="Enter") tKey("↵"); else if(e.key==="Backspace") tKey("⌫"); else if(/^[a-z]$/i.test(e.key)) tKey(e.key.toUpperCase()); });

/* =================== 🔴 GENIUS =================== */
const GP=[["#ff5fa2",330],["#7ad0ff",392],["#ffd84d",494],["#7cf29a",587]];
let gn=null;
R.genius=async()=>{ const s=await st("genius",{best:0}); const box=$("#genius-body"); box.innerHTML="";
  const top=el("div","gstat"); top.innerHTML=`<span>recorde <b id="gnBest">${s.best}</b></span><span>rodada <b id="gnR">0</b></span>`; box.append(top);
  const g=el("div","gpads"); GP.forEach(([c],i)=>{ const p=el("button","gpad"); p.style.background=c; p.dataset.i=i; p.onpointerdown=()=>gTap(i); g.append(p); }); box.append(g);
  const m=el("p","muted","toca em começar e repete a sequência de luzes. cada rodada fica mais longa."); m.id="gnMsg"; box.append(m);
  box.append(btn("Começar","hot block",gStart)); };
async function flash(i,ms=380){ const p=document.querySelectorAll(".gpad")[i]; if(!p) return; p.classList.add("lit"); tone(GP[i][1],ms/1000,"triangle",.12); await wait(ms); p.classList.remove("lit"); await wait(110); }
function gStart(){ gn={seq:[],i:0,busy:false}; play("genius"); gAdd(); }
async function gAdd(){ gn.seq.push(Math.floor(Math.random()*4)); gn.i=0; gn.busy=true; const r=$("#gnR"); if(r) r.textContent=gn.seq.length; const m=$("#gnMsg"); if(m) m.textContent="olha…"; await wait(500); const sp=Math.max(180,420-gn.seq.length*15); for(const k of gn.seq){ if(!on("genius")) return; await flash(k,sp); } gn.busy=false; if(m) m.textContent="sua vez"; }
async function gTap(i){ if(!gn||gn.busy) return; flash(i,200); if(i!==gn.seq[gn.i]){ gn.busy=true; tone(110,.5,"sawtooth"); buzz(200); const n=gn.seq.length-1; const s=await st("genius",{best:0}); if(n>s.best){ s.best=n; save(); const b=$("#gnBest"); if(b) b.textContent=n; } if(n>=8) earn("memória de elefante"); const m=$("#gnMsg"); if(m) m.textContent=`errou! chegou até ${n}. toca em começar de novo`; gn=null; return; }
  gn.i++; if(gn.i>=gn.seq.length){ gn.busy=true; setTimeout(gAdd,500); } }
})();
