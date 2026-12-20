/* ======== BELE · docinhos (match-3 com especiais, combos e animação) ======== */
(function(){
const {S,$,el,toast,LOADERS}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const J=()=>window.BeleJogos2;
async function prog(){ if(!S.me) return {lvl:1,stars:{}}; const p=await J().progOf(S.me); p.j6=p.j6||{}; p.j6.candy=p.j6.candy||{lvl:1,stars:{},best:{}}; return p.j6.candy; }
const save=()=>J()&&J().saveProg();
const N=8, C=64, PAD=10, CW=N*C+PAD*2;
const COL=[["#ff4d5e","#c41e33"],["#ffa62b","#d66a00"],["#ffe14d","#d9a400"],["#4fdc6c","#1e9e3c"],["#45a8ff","#1663c7"],["#c266ff","#7b22c9"]];
const NAMES=["vermelhos","laranjas","amarelos","verdes","azuis","roxos"];
let g=null, cv=null, ctx=null, raf=0, state="idle", swapA=null, swapB=null, swapT=0, swapBack=false, selC=null, parts=[], floats=[], combo=0, lvl=1, L=null, moves=0, score=0, collected=[0,0,0,0,0,0], lastAct=0, hint=null, done=false, won=false, popT=0, nid=1, finale=false;
LOADERS.docinhos=()=>open();
if(window.BeleGames){ const r=window.BeleGames.render; window.BeleGames.render=v=>{ r&&r(v); if(v==="docinhos") open(); }; }
let AC=null; function snd(f,d=.09,type="triangle",v=.07){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); const o=AC.createOscillator(), gn=AC.createGain(); o.type=type; o.frequency.value=f; gn.gain.setValueAtTime(v,AC.currentTime); gn.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d); o.connect(gn).connect(AC.destination); o.start(); o.stop(AC.currentTime+d); }catch(e){} }
const vib=ms=>{ try{ navigator.vibrate&&navigator.vibrate(ms); }catch(e){} };

function level(n){ const colors=n<4?5:6; const kind=n%3===2?"collect":"score"; const target=1200+n*600; const mv=Math.max(16,26-Math.floor(n/4))+(kind==="collect"?2:0);
  const c1=n%colors, c2=(n*3+1)%colors===c1?(c1+2)%colors:(n*3+1)%colors; return {n,colors,kind,target,moves:mv,goal:kind==="collect"?[[c1,14+n*2],[c2,14+n*2]]:null}; }
const rnd=k=>Math.floor(Math.random()*k);
function cell(t,s){ return {t,s:s||null,id:nid++,oy:0,vy:0,ox:0,sc:1,pop:0}; }
function inB(x,y){ return x>=0&&y>=0&&x<N&&y<N; }

/* ---------- regras ---------- */
function runs(){ const out=[]; for(let y=0;y<N;y++){ let x=0; while(x<N){ const c=g[y][x]; if(!c||c.s==="b"){ x++; continue; } let k=x+1; while(k<N&&g[y][k]&&g[y][k].s!=="b"&&g[y][k].t===c.t) k++; if(k-x>=3) out.push({d:"h",t:c.t,cells:Array.from({length:k-x},(_,i)=>[x+i,y])}); x=k; } }
  for(let x=0;x<N;x++){ let y=0; while(y<N){ const c=g[y][x]; if(!c||c.s==="b"){ y++; continue; } let k=y+1; while(k<N&&g[k][x]&&g[k][x].s!=="b"&&g[k][x].t===c.t) k++; if(k-y>=3) out.push({d:"v",t:c.t,cells:Array.from({length:k-y},(_,i)=>[x,y+i])}); y=k; } } return out; }
function hasMatchAt(){ return runs().length>0; }
function wouldMatch(a,b){ const A=g[a[1]][a[0]], B=g[b[1]][b[0]]; if(!A||!B) return false; if(A.s==="b"||B.s==="b") return true; if(A.s&&B.s) return true; g[a[1]][a[0]]=B; g[b[1]][b[0]]=A; const ok=hasMatchAt(); g[a[1]][a[0]]=A; g[b[1]][b[0]]=B; return ok; }
function findMove(){ for(let y=0;y<N;y++) for(let x=0;x<N;x++){ if(x<N-1&&wouldMatch([x,y],[x+1,y])) return [[x,y],[x+1,y]]; if(y<N-1&&wouldMatch([x,y],[x,y+1])) return [[x,y],[x,y+1]]; } return null; }
function fill(){ g=[]; for(let y=0;y<N;y++){ g.push([]); for(let x=0;x<N;x++){ let t; do{ t=rnd(L.colors); }while((x>=2&&g[y][x-1].t===t&&g[y][x-2].t===t)||(y>=2&&g[y-1][x].t===t&&g[y-2][x].t===t)); g[y].push(cell(t)); } } if(!findMove()) fill(); }
function shuffleBoard(){ const all=[]; for(let y=0;y<N;y++) for(let x=0;x<N;x++) all.push(g[y][x]); for(let tries=0;tries<50;tries++){ all.sort(()=>Math.random()-.5); for(let y=0;y<N;y++) for(let x=0;x<N;x++) g[y][x]=all[y*N+x]; if(!hasMatchAt()&&findMove()) break; } floatTxt("embaralhando…",CW/2,CW/2); }
function effect(x,y,c,add){ const s=c.s; if(s==="h") for(let i=0;i<N;i++) add(i,y); else if(s==="v") for(let i=0;i<N;i++) add(x,i); else if(s==="w"){ for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++) add(x+i,y+j); } else if(s==="b"){ const cnt={}; for(const r of g) for(const k of r) if(k&&k.s!=="b") cnt[k.t]=(cnt[k.t]||0)+1; const t=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]; for(let j=0;j<N;j++) for(let i=0;i<N;i++) if(g[j][i]&&g[j][i].t===t) add(i,j); } }
function blast(set,creates){ /* set: Map "x,y"->true ; ativa especiais em cadeia */ const q=[...set.keys()], seen=new Set(); const add=(x,y)=>{ if(!inB(x,y)) return; const k=x+","+y; if(!set.has(k)){ set.set(k,true); q.push(k); } };
  while(q.length){ const k=q.shift(); if(seen.has(k)) continue; seen.add(k); const [x,y]=k.split(",").map(Number); const c=g[y][x]; if(c&&c.s&&!(creates&&creates.has(k))){ effect(x,y,c,add); if(c.s==="h"||c.s==="v"){ parts.push({x:PAD+x*C+C/2,y:PAD+y*C+C/2,beam:c.s,life:1,col:COL[c.t]?COL[c.t][0]:"#fff"}); snd(880,.15,"sawtooth",.04); } if(c.s==="w"){ parts.push({x:PAD+x*C+C/2,y:PAD+y*C+C/2,ring:1,life:1}); snd(220,.2,"square",.06); } if(c.s==="b") snd(1200,.3,"sine",.06); } }
  return set; }
function resolveSwapCombo(a,b){ const A=g[a[1]][a[0]], B=g[b[1]][b[0]]; const set=new Map(); const add=(x,y)=>{ if(inB(x,y)) set.set(x+","+y,true); };
  const bomb=A.s==="b"?A:B.s==="b"?B:null, other=bomb===A?B:A, op=bomb===A?b:a, bp=bomb===A?a:b;
  if(bomb){ if(other.s==="b"){ for(let y=0;y<N;y++) for(let x=0;x<N;x++) add(x,y); floatTxt("DIVINO!",CW/2,CW/2,1.6); }
    else if(other.s==="h"||other.s==="v"||other.s==="w"){ const t=other.t; for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const c=g[y][x]; if(c&&c.t===t&&!c.s){ c.s=other.s==="w"?"w":(Math.random()<.5?"h":"v"); } if(c&&c.t===t) add(x,y); } add(...bp); add(...op); }
    else { const t=other.t; for(let y=0;y<N;y++) for(let x=0;x<N;x++) if(g[y][x]&&g[y][x].t===t) add(x,y); bomb.s=null; add(...bp); }
    vib(60); return blast(set); }
  if(A.s&&B.s){ const st=s=>s==="h"||s==="v"; const [x,y]=b;
    if(st(A.s)&&st(B.s)){ A.s=null; B.s=null; for(let i=0;i<N;i++){ add(i,y); add(x,i); } parts.push({x:PAD+x*C+C/2,y:PAD+y*C+C/2,beam:"h",life:1,col:"#fff"},{x:PAD+x*C+C/2,y:PAD+y*C+C/2,beam:"v",life:1,col:"#fff"}); }
    else if(A.s==="w"&&B.s==="w"){ A.s=null; B.s=null; for(let j=-2;j<=2;j++) for(let i=-2;i<=2;i++) add(x+i,y+j); parts.push({x:PAD+x*C+C/2,y:PAD+y*C+C/2,ring:2,life:1}); }
    else { A.s=null; B.s=null; for(let d=-1;d<=1;d++) for(let i=0;i<N;i++){ add(i,y+d); add(x+d,i); } }
    add(...a); add(...b); vib(60); return blast(set); }
  return null; }
function resolveMatches(focus){ const rs=runs(); if(!rs.length) return null; const groups=[]; const idx=new Map();
  rs.forEach(r=>{ const hit=new Set(); r.cells.forEach(([x,y])=>{ const k=x+","+y; if(idx.has(k)) hit.add(idx.get(k)); }); let G; if(hit.size){ const ids=[...hit]; G=groups[ids[0]]; ids.slice(1).forEach(id=>{ const o=groups[id]; if(o&&o!==G){ o.runs.forEach(rr=>G.runs.push(rr)); o.cells.forEach(c=>G.cells.add(c)); groups[id]=G; } }); } else { G={runs:[],cells:new Set()}; groups.push(G); } G.runs.push(r); r.cells.forEach(([x,y])=>{ const k=x+","+y; G.cells.add(k); idx.set(k,groups.indexOf(G)); }); });
  const uniq=[...new Set(groups)]; const set=new Map(), creates=new Map();
  uniq.forEach(G=>{ const long=Math.max(...G.runs.map(r=>r.cells.length)); const hv=new Set(G.runs.map(r=>r.d)); let sp=null; if(long>=5) sp="b"; else if(hv.size>1) sp="w"; else if(long===4) sp=G.runs[0].d==="h"?"v":"h";
    let at=null; if(sp){ const fk=(focus||[]).map(p=>p.join(",")).find(k=>G.cells.has(k)); if(fk) at=fk; else if(sp==="w"){ const cnt={}; G.runs.forEach(r=>r.cells.forEach(([x,y])=>{ const k=x+","+y; cnt[k]=(cnt[k]||0)+1; })); at=Object.keys(cnt).find(k=>cnt[k]>1); } if(!at){ const r=G.runs.reduce((a,b)=>b.cells.length>a.cells.length?b:a); at=r.cells[Math.floor(r.cells.length/2)].join(","); } }
    G.cells.forEach(k=>set.set(k,true)); if(at){ const [x,y]=at.split(",").map(Number); creates.set(at,{s:sp,t:g[y][x].t}); } });
  blast(set,creates); return {set,creates}; }
function applyClear(set,creates){ let n=0; combo++; const mult=Math.min(6,combo);
  set.forEach((_,k)=>{ const [x,y]=k.split(",").map(Number); const c=g[y][x]; if(!c) return; if(creates&&creates.has(k)){ return; } c.pop=1; n++; if(c.t>=0&&c.t<6) collected[c.t]++; for(let i=0;i<5;i++) parts.push({x:PAD+x*C+C/2,y:PAD+y*C+C/2,vx:(Math.random()-.5)*7,vy:(Math.random()-.8)*7,life:1,col:COL[c.t]?COL[c.t][0]:"#fff",r:3+Math.random()*4}); });
  if(creates) creates.forEach((v,k)=>{ const [x,y]=k.split(",").map(Number); const old=g[y][x]; g[y][x]=cell(v.s==="b"?6:v.t,v.s); g[y][x].sc=1.5; score+=v.s==="b"?400:v.s==="w"?200:120; snd(v.s==="b"?1320:990,.18,"sine",.08); });
  score+=n*20*mult; snd(380+combo*90,.12); if(combo===3) floatTxt("Doce!",CW/2,CW*.45); if(combo===5) floatTxt("Delícia!",CW/2,CW*.45,1.2); if(combo===7) floatTxt("Divino!",CW/2,CW*.45,1.4); if(n>=12) floatTxt("Sensacional!",CW/2,CW*.55,1.3);
  state="pop"; popT=performance.now(); }
function gravity(){ for(let x=0;x<N;x++){ const col=[]; for(let y=N-1;y>=0;y--){ const c=g[y][x]; if(c&&!c.pop) col.push({c,y}); } let y=N-1; col.forEach(({c,y:oy})=>{ g[y][x]=c; c.oy+=(oy-y)*C; y--; }); let k=1; while(y>=0){ const c=cell(rnd(L.colors)); c.oy=-(k*C)-((N-1-y)>0?0:0)-k*6; g[y][x]=c; y--; k++; } } state="fall"; }
function floatTxt(t,x,y,s=1){ floats.push({t,x,y,life:1,s}); }

/* ---------- loop ---------- */
function frame(){ if(S.view!=="docinhos"){ raf=0; return; } raf=requestAnimationFrame(frame); const now=performance.now();
  if(state==="swap"){ const k=Math.min(1,(now-swapT)/140); const [ax,ay]=swapA,[bx,by]=swapB; const A=g[ay][ax], B=g[by][bx]; if(A){ A.ox=(bx-ax)*C*k; A.oyS=(by-ay)*C*k; } if(B){ B.ox=(ax-bx)*C*k; B.oyS=(ay-by)*C*k; }
    if(k>=1){ if(A){ A.ox=0; A.oyS=0; } if(B){ B.ox=0; B.oyS=0; } g[ay][ax]=B; g[by][bx]=A; if(swapBack){ state="idle"; } else afterSwap(); } }
  else if(state==="pop"){ if(now-popT>170){ gravity(); } }
  else if(state==="fall"){ let moving=false; for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const c=g[y][x]; if(c&&c.oy<0){ c.vy+=1.6; c.oy=Math.min(0,c.oy+c.vy); if(c.oy<0) moving=true; else { c.vy=0; } } } if(!moving) settle(); }
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const c=g[y][x]; if(c&&c.sc>1) c.sc=Math.max(1,c.sc-.04); if(c&&c.pop) c.pop=Math.min(2,c.pop+.15); }
  if(state==="idle"&&!done&&now-lastAct>5000&&!hint) hint=findMove();
  draw(now); }
function afterSwap(){ const a=swapA,b=swapB; combo=0; const comboSet=resolveSwapCombo(b,a);
  if(comboSet){ moves--; applyClear(comboSet,null); hud(); return; }
  const r=resolveMatches([a,b]); if(!r){ swapBack=true; state="swap"; swapT=performance.now(); snd(150,.12,"square",.05); vib(30); return; }
  moves--; applyClear(r.set,r.creates); hud(); }
function settle(){ const r=resolveMatches(null); if(r){ applyClear(r.set,r.creates); hud(); return; }
  combo=0; hud();
  if(!done&&goalMet()){ if(!finale&&moves>0){ finale=true; floatTxt("chuva de doces! 🍬",CW/2,CW/2,1.2); const set=new Map(); let k=Math.min(moves,10); score+=moves*120; moves=0; while(k-->0){ const x=rnd(N), y=rnd(N); const c=g[y][x]; if(c&&!c.s){ c.s=Math.random()<.5?"h":"v"; set.set(x+","+y,true); } } setTimeout(()=>{ blast(set); applyClear(set,null); hud(); },500); state="wait"; return; } win(); return; }
  if(!done&&moves<=0){ lose(); return; }
  if(!findMove()) shuffleBoard(); state="idle"; lastAct=performance.now(); hint=null; }
function goalMet(){ if(L.kind==="collect") return L.goal.every(([t,n])=>collected[t]>=n)&&score>=0; return score>=L.target; }
function starsOf(){ const t=L.kind==="collect"?L.target*.6:L.target; return score>=t*1.8?3:score>=t*1.35?2:1; }
async function win(){ done=true; won=true; state="end"; const st=starsOf(); const p=await prog(); p.lvl=Math.max(p.lvl,lvl+1); p.stars[lvl]=Math.max(p.stars[lvl]||0,st); p.best[lvl]=Math.max(p.best[lvl]||0,score); save(); snd(660,.2); setTimeout(()=>snd(990,.3),150); vib([50,40,80]); if(window.BeleLoja){ const gg=window.BeleLoja.earn("game",3,15); if(gg) toast(`+${gg} 🪙 fase ${lvl}`); } endBox(); }
function lose(){ done=true; won=false; state="end"; endBox(); }

/* ---------- desenho ---------- */
function shape(x,t,r){ x.beginPath(); if(t===0){ x.ellipse(0,0,r*1.05,r*.78,-.5,0,7); } else if(t===1){ for(let i=0;i<6;i++){ const a=Math.PI/6+i*Math.PI/3; i?x.lineTo(Math.cos(a)*r,Math.sin(a)*r):x.moveTo(Math.cos(a)*r,Math.sin(a)*r); } x.closePath(); } else if(t===2){ x.moveTo(0,-r*1.05); x.bezierCurveTo(r*1.1,-r*.1,r*.9,r*.95,0,r*.95); x.bezierCurveTo(-r*.9,r*.95,-r*1.1,-r*.1,0,-r*1.05); } else if(t===3){ const q=r*.85, R=r*.28; x.moveTo(-q+R,-q); x.arcTo(q,-q,q,q,R); x.arcTo(q,q,-q,q,R); x.arcTo(-q,q,-q,-q,R); x.arcTo(-q,-q,q,-q,R); x.closePath(); } else if(t===4){ x.arc(0,0,r*.92,0,7); } else { x.moveTo(0,-r*1.05); x.lineTo(r*.95,0); x.lineTo(0,r*1.05); x.lineTo(-r*.95,0); x.closePath(); } }
function candy(x,c,cx,cy,now){ const r=C*.38*c.sc*(c.pop?Math.max(0,1-c.pop*.5):1); if(r<=0) return; x.save(); x.translate(cx,cy); if(c.pop) x.globalAlpha=Math.max(0,1-c.pop*.5);
  if(c.s==="b"){ const gr=x.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r); gr.addColorStop(0,"#8a5a3b"); gr.addColorStop(1,"#3a2016"); x.fillStyle=gr; x.beginPath(); x.arc(0,0,r,0,7); x.fill(); const sp=["#ff4d5e","#ffe14d","#45a8ff","#4fdc6c","#ffffff","#c266ff"]; for(let i=0;i<14;i++){ const a=i*2.4+now/900, d=r*(.25+(i%5)/7); x.fillStyle=sp[i%6]; x.save(); x.rotate(a); x.fillRect(d,-1.5,6,3); x.restore(); } x.restore(); return; }
  const [a,b]=COL[c.t]; if(c.s==="w"){ x.fillStyle=b; [-1,1].forEach(s=>{ x.beginPath(); x.moveTo(s*r*.7,0); x.lineTo(s*r*1.25,-r*.45); x.lineTo(s*r*1.25,r*.45); x.closePath(); x.fill(); }); }
  const gr=x.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.15); gr.addColorStop(0,"#ffffff"); gr.addColorStop(.18,a); gr.addColorStop(1,b); x.fillStyle=gr; shape(x,c.t,c.s==="w"?r*.8:r); x.fill(); x.lineWidth=2; x.strokeStyle="rgba(0,0,0,.18)"; x.stroke();
  if(c.s==="h"||c.s==="v"){ x.save(); shape(x,c.t,r); x.clip(); x.fillStyle="rgba(255,255,255,.85)"; for(let i=-3;i<=3;i++){ if(c.s==="h") x.fillRect(-r*1.2,i*r*.34-2,r*2.4,5); else x.fillRect(i*r*.34-2,-r*1.2,5,r*2.4); } x.restore(); }
  if(c.s==="w"){ x.strokeStyle="rgba(255,255,255,"+(.4+.3*Math.sin(now/180))+")"; x.lineWidth=3; shape(x,c.t,r*.9); x.stroke(); }
  x.fillStyle="rgba(255,255,255,.55)"; x.beginPath(); x.ellipse(-r*.32,-r*.38,r*.22,r*.12,-.6,0,7); x.fill(); x.restore(); }
function draw(now){ const x=ctx; x.clearRect(0,0,CW,CW); const bg=x.createLinearGradient(0,0,0,CW); bg.addColorStop(0,"#3b1d4d"); bg.addColorStop(1,"#22102e"); x.fillStyle=bg; x.fillRect(0,0,CW,CW);
  for(let y=0;y<N;y++) for(let i=0;i<N;i++){ x.fillStyle=(i+y)%2?"rgba(255,255,255,.07)":"rgba(255,255,255,.12)"; x.fillRect(PAD+i*C+1,PAD+y*C+1,C-2,C-2); }
  if(selC){ x.strokeStyle="#fff"; x.lineWidth=3; x.strokeRect(PAD+selC[0]*C+3,PAD+selC[1]*C+3,C-6,C-6); }
  x.save(); x.beginPath(); x.rect(PAD,PAD,N*C,N*C); x.clip();
  for(let y=0;y<N;y++) for(let i=0;i<N;i++){ const c=g[y][i]; if(!c) continue; let cx=PAD+i*C+C/2+(c.ox||0), cy=PAD+y*C+C/2+c.oy+(c.oyS||0); if(hint&&state==="idle"&&hint.some(([hx,hy])=>hx===i&&hy===y)){ const k=Math.sin(now/150)*3; cy+=k; } candy(x,c,cx,cy,now); }
  x.restore();
  parts=parts.filter(p=>p.life>0); parts.forEach(p=>{ if(p.beam){ x.globalAlpha=p.life; x.fillStyle=p.col; if(p.beam==="h") x.fillRect(0,p.y-8*p.life,CW,16*p.life); else x.fillRect(p.x-8*p.life,0,16*p.life,CW); p.life-=.06; } else if(p.ring){ x.globalAlpha=p.life; x.strokeStyle="#fff"; x.lineWidth=6; x.beginPath(); x.arc(p.x,p.y,(1-p.life)*C*(1.5+p.ring),0,7); x.stroke(); p.life-=.05; } else { p.x+=p.vx; p.y+=p.vy; p.vy+=.35; p.life-=.035; x.globalAlpha=Math.max(0,p.life); x.fillStyle=p.col; x.beginPath(); x.arc(p.x,p.y,p.r,0,7); x.fill(); } x.globalAlpha=1; });
  floats=floats.filter(f=>f.life>0); floats.forEach(f=>{ x.globalAlpha=Math.min(1,f.life*2); x.font=`800 ${Math.round(46*f.s)}px system-ui,sans-serif`; x.textAlign="center"; x.lineWidth=8; x.strokeStyle="#7b22c9"; x.strokeText(f.t,f.x,f.y-(1-f.life)*40); x.fillStyle="#fff3a3"; x.fillText(f.t,f.x,f.y-(1-f.life)*40); f.life-=.012; x.globalAlpha=1; }); }

/* ---------- tela ---------- */
async function open(){ const p=await prog(); if(!g){ lvl=p.lvl; start(lvl); } else ui(); }
function start(n){ lvl=n; L=level(n); moves=L.moves; score=0; collected=[0,0,0,0,0,0]; done=false; won=false; finale=false; parts=[]; floats=[]; selC=null; hint=null; fill(); state="idle"; J()&&J().countPlay("docinhos"); ui(); }
function ui(){ const box=$("#docinhos-body"); if(!box) return; box.innerHTML="";
  const top=el("div","chud"); top.id="cHud"; box.append(top);
  const wrap=el("div","cwrap2"); cv=el("canvas","ccv2"); cv.width=CW; cv.height=CW; wrap.append(cv); box.append(wrap); ctx=cv.getContext("2d");
  const end=el("div"); end.id="cEnd"; box.append(end);
  const row=el("div","row"); row.style.marginTop="10px"; row.style.justifyContent="center"; row.append(btn("‹ fase","sm",async()=>{ if(lvl>1) start(lvl-1); }),btn("recomeçar","sm",()=>start(lvl)),btn("fase ›","sm",async()=>{ const p=await prog(); if(lvl<p.lvl) start(lvl+1); else toast("passa essa primeiro 🍬"); })); box.append(row);
  box.append(el("p","muted","arrasta um doce pro lado. 4 iguais = listrado (limpa a linha), em L ou T = embrulhado (explode em volta), 5 em linha = bomba de chocolate (some com uma cor inteira). junta especiais um com o outro pra combos 😮"));
  wire(); hud(); if(done) endBox(); if(!raf) raf=requestAnimationFrame(frame); }
function hud(){ const h=$("#cHud"); if(!h) return; const t=L.kind==="collect"?L.target*.6:L.target; const pct=Math.min(100,score/(t*1.8)*100);
  const goal=L.kind==="collect"?L.goal.map(([c,n])=>`<span class="cg"><i style="background:${COL[c][0]}"></i>${Math.min(collected[c],n)}/${n}</span>`).join(""):`<span class="cg">⭐ ${score}/${L.target}</span>`;
  h.innerHTML=`<div class="chr"><div class="cbox"><small>fase</small><b>${lvl}</b></div><div class="cbox"><small>jogadas</small><b class="${moves<=5?"low":""}">${moves}</b></div><div class="cbox wide"><small>${L.kind==="collect"?"colete":"pontos"}</small><div class="cgs">${goal}</div></div></div><div class="cbar"><i style="width:${pct}%"></i><s style="left:${100/1.8}%">★</s><s style="left:${1.35/1.8*100}%">★</s><s style="left:99%">★</s></div><div class="cscore">${score}</div>`; }
function endBox(){ const e=$("#cEnd"); if(!e) return; e.innerHTML=""; const b=el("div","box cend"); if(won){ const st=starsOf(); b.append(el("p","res",`fase ${lvl} completa!`)); b.append(el("div","cstars","★".repeat(st)+"☆".repeat(3-st))); b.append(el("p","muted",`${score} pontos`)); b.append(btn(`fase ${lvl+1} ➤`,"hot block",()=>start(lvl+1))); } else { b.append(el("p","res","acabaram as jogadas 😭")); b.append(el("p","muted",L.kind==="collect"?"faltou coletar os doces":`faltaram ${Math.max(0,L.target-score)} pontos`)); b.append(btn("tentar de novo","hot block",()=>start(lvl))); } e.append(b); }
function wire(){ let sx=0,sy=0,sc=null; const pos=e=>{ const r=cv.getBoundingClientRect(); return [Math.floor(((e.clientX-r.left)/r.width*CW-PAD)/C),Math.floor(((e.clientY-r.top)/r.height*CW-PAD)/C)]; };
  cv.onpointerdown=e=>{ e.preventDefault(); if(state!=="idle"||done) return; const p=pos(e); if(!inB(...p)) return; sc=p; sx=e.clientX; sy=e.clientY; lastAct=performance.now(); hint=null; };
  cv.onpointermove=e=>{ if(!sc||state!=="idle") return; const dx=e.clientX-sx, dy=e.clientY-sy; const th=cv.getBoundingClientRect().width/N*.35; if(Math.max(Math.abs(dx),Math.abs(dy))<th) return; const t=Math.abs(dx)>Math.abs(dy)?[sc[0]+(dx>0?1:-1),sc[1]]:[sc[0],sc[1]+(dy>0?1:-1)]; const a=sc; sc=null; selC=null; if(inB(...t)) doSwap(a,t); };
  cv.onpointerup=e=>{ if(!sc) return; const p=sc; sc=null; if(selC&&Math.abs(selC[0]-p[0])+Math.abs(selC[1]-p[1])===1){ const a=selC; selC=null; doSwap(a,p); } else if(selC&&selC[0]===p[0]&&selC[1]===p[1]) selC=null; else selC=p; }; }
window.BeleCandy={hint:()=>findMove(),swap:(a,b)=>doSwap(a,b),st:()=>({state,moves,score,done,won,sp:g.flat().filter(c=>c&&c.s).map(c=>c.s).join("")}),restart:()=>start(lvl),rand:()=>{ const ms=[]; for(let y=0;y<N;y++) for(let x=0;x<N;x++){ if(x<N-1&&wouldMatch([x,y],[x+1,y])) ms.push([[x,y],[x+1,y]]); if(y<N-1&&wouldMatch([x,y],[x,y+1])) ms.push([[x,y],[x,y+1]]); } const sp=ms.filter(([a,b])=>g[a[1]][a[0]].s||g[b[1]][b[0]].s); const m=(sp.length?sp:ms)[Math.floor(Math.random()*(sp.length||ms.length))]; if(m) doSwap(m[0],m[1]); }};
function doSwap(a,b){ if(state!=="idle"||done) return; swapA=a; swapB=b; swapBack=false; swapT=performance.now(); state="swap"; snd(520,.05); }
})();
