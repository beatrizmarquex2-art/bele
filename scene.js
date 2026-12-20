/* casinha em pixel · desenhada em canvas */
(function(){
const LW=200, LH=132, SC=3;
function makeGrid(w,h){ return {w,h,g:Array.from({length:h},()=>Array(w).fill(null))}; }
function gset(G,x,y,c){ if(x>=0&&y>=0&&x<G.w&&y<G.h) G.g[y][x]=c; }
function grect(G,x,y,w,h,c){ for(let j=0;j<h;j++) for(let i=0;i<w;i++) gset(G,x+i,y+j,c); }
function outlineGrid(G,oc){ const out=G.g.map(r=>r.slice()); for(let y=0;y<G.h;y++) for(let x=0;x<G.w;x++){ if(G.g[y][x]) continue; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const X=x+dx,Y=y+dy; if(X>=0&&Y>=0&&X<G.w&&Y<G.h&&G.g[Y][X]&&G.g[Y][X]!==oc){ out[y][x]=oc; break; } } } G.g=out; return G; }
function toCanvas(G){ const c=document.createElement("canvas"); c.width=G.w; c.height=G.h; const x=c.getContext("2d"); for(let j=0;j<G.h;j++) for(let i=0;i<G.w;i++){ const v=G.g[j][i]; if(v){ x.fillStyle=v; x.fillRect(i,j,1,1); } } return c; }
function fromEnc(enc){ const ch="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"; const h=enc.r.length,w=enc.r[0].length; const G=makeGrid(w,h); enc.r.forEach((row,y)=>[...row].forEach((c,x)=>{ if(c!==".") G.g[y][x]=enc.p[ch.indexOf(c)]; })); return G; }
function flipCanvas(src){ const c=document.createElement("canvas"); c.width=src.width; c.height=src.height; const x=c.getContext("2d"); x.translate(src.width,0); x.scale(-1,1); x.drawImage(src,0,0); return c; }

/* ---------- sprites ---------- */
const OUT="#0a0608";
function dog(kind,pose,leg,opt){
  opt=opt||{};
  const G=makeGrid(20,14);
  const isCaca=kind==="caca";
  const body=isCaca?"#2b2328":"#d8b07a", hi=isCaca?"#463a41":"#e8c894", dark=isCaca?"#1b1519":"#2a1f1f";
  if(pose==="sleep"){
    grect(G,2,8,12,5,body); grect(G,3,8,10,1,hi); grect(G,11,6,7,6,body);
    if(isCaca){ gset(G,12,4,dark);gset(G,12,5,body);gset(G,16,4,dark);gset(G,16,5,body); grect(G,12,10,2,2,"#f1ebe6"); }
    else { grect(G,13,9,5,3,dark); gset(G,11,6,dark); gset(G,17,6,dark); gset(G,1,8,body); gset(G,1,7,body); gset(G,2,7,hi); }
    gset(G,13,8,OUT); gset(G,14,8,OUT); gset(G,16,8,OUT); gset(G,17,8,OUT);
    dogFinish(G,kind,pose,body,hi,dark); dogGear(G,pose,5,opt,isCaca);
    return toCanvas(outlineGrid(G,OUT));
  }
  if(pose==="eat"){
    grect(G,2,5,11,5,body); grect(G,3,5,9,1,hi); grect(G,12,7,7,6,body); grect(G,13,7,5,1,hi);
    if(isCaca){ gset(G,12,5,dark); gset(G,12,6,dark); grect(G,17,5,2,3,body); gset(G,18,5,dark); grect(G,16,10,3,3,"#f1ebe6"); gset(G,13,9,"#ffffff"); gset(G,13,10,OUT); gset(G,1,5,body); }
    else { grect(G,12,7,1,3,dark); grect(G,18,7,1,3,dark); grect(G,15,10,4,3,dark); gset(G,14,9,"#ffffff"); gset(G,14,10,OUT); gset(G,1,4,body); gset(G,0,3,body); gset(G,1,3,hi); }
    grect(G,3,10,2,3,body); grect(G,6,10,2,3,body); grect(G,9,10,2,3,body); grect(G,11,10,2,3,body);
    dogFinish(G,kind,pose,body,hi,dark); dogGear(G,"walk",5,opt,isCaca);
    return toCanvas(outlineGrid(G,OUT)); }
  const by=pose==="sit"?6:5;
  grect(G,2,by,11,5,body); grect(G,3,by,9,1,hi);
  grect(G,11,2,7,7,body); grect(G,12,2,5,1,hi);
  if(isCaca){ grect(G,11,0,2,2,body); gset(G,11,0,dark); grect(G,16,0,2,2,body); gset(G,17,0,dark); gset(G,12,1,"#ff9fb8"); gset(G,16,1,"#ff9fb8");
    grect(G,12,7,3,3,"#f1ebe6"); }
  else { gset(G,11,2,dark); gset(G,11,3,dark); gset(G,17,2,dark); gset(G,17,3,dark); grect(G,13,5,5,4,dark); gset(G,15,4,dark);
    gset(G,1,by-1,body); gset(G,0,by-2,body); gset(G,1,by-2,hi); }
  if(isCaca){ gset(G,1,by,body); }
  gset(G,13,4,"#ffffff"); gset(G,16,4,"#ffffff"); gset(G,13,5,OUT); gset(G,16,5,OUT);
  gset(G,18,6,OUT); if(pose==="happy"){ gset(G,17,8,"#ff7aa2"); gset(G,17,9,"#ff7aa2"); }
  if(pose==="sit"){ grect(G,3,11,3,2,body); grect(G,10,11,2,2,body); grect(G,13,9,1,3,body); }
  else { const a=leg?1:0; grect(G,3+a,10,2,3,body); grect(G,6-a,10,2,3,body); grect(G,9+a,10,2,3,body); grect(G,12-a,10,2,3,body); }
  dogFinish(G,kind,pose,body,hi,dark); dogGear(G,pose,by,opt,isCaca);
  return toCanvas(outlineGrid(G,OUT));
}

/* acabamento dos cachorros: sombra embaixo, brilho em cima, textura de pelo e detalhes do rosto (só pinta por cima do corpo, não mexe na roupinha) */
function dogFinish(G,kind,pose,body,hi,dark){
  const isC=kind==="caca";
  const lo1=isC?"#231c20":shade(body,-.17), lo2=isC?"#151013":shade(body,-.32), rim=isC?"#5e4d59":shade(body,.3), fur=isC?"#352b31":shade(body,-.08);
  const src=G.g.map(r=>r.slice()); const at=(x,y)=>(x<0||y<0||x>=G.w||y>=G.h)?null:src[y][x];
  for(let y=0;y<G.h;y++) for(let x=0;x<G.w;x++){ const c=src[y][x]; if(c!==body&&c!==hi) continue;
    if(!at(x,y+1)) G.g[y][x]=lo2;
    else if(!at(x,y+2)&&at(x,y+1)===body) G.g[y][x]=lo1;
    else if(!at(x,y-1)&&c===body) G.g[y][x]=rim;
    else if(c===body&&((x*3+y*5)%7===0)) G.g[y][x]=fur; }
  const P=(x,y,c)=>{ if(x>=0&&y>=0&&x<G.w&&y<G.h&&G.g[y][x]) G.g[y][x]=c; };
  if(pose==="sleep"){ if(!isC){ P(14,10,"#3a2c2c"); P(15,10,"#3a2c2c"); } return; }
  if(pose==="eat") return;
  if(isC){ P(13,3,rim); P(16,3,rim); P(13,7,"#ffffff"); P(14,8,"#ffffff"); P(12,8,"#e9e1dc"); P(18,7,"#ff9fb8"); }
  else { P(13,3,lo1); P(14,3,lo1); P(15,3,lo1); P(16,3,lo1); P(14,2,lo1); P(15,2,lo1); P(12,6,"#e6a37a"); P(12,5,"#e6a37a"); P(16,9,"#4a3b3b"); P(14,6,"#4a3b3b"); P(15,6,"#4a3b3b"); }
}

/* coleira e roupinha dos cachorros (cores e modelos vêm da lojinha) */
function dogGear(G,pose,by,o,isCaca){
  const fit=o.fit, fc=o.fitC||"#ff7ab3", fd=shade(fc,-.3), fl=shade(fc,.35);
  if(pose==="sleep"){
    if(fit==="sueter"||fit==="abelha"||fit==="colete"){ grect(G,4,8,7,4,fc); for(let x=4;x<11;x+=2) grect(G,x,8,1,4,fit==="abelha"?"#1b1519":fd); if(fit==="colete") gset(G,6,10,fl); }
    if(fit==="capa"){ grect(G,3,8,9,3,fc); grect(G,1,9,3,3,fd); gset(G,11,8,fl); }
    if(fit==="bandana"){ grect(G,11,10,4,1,fc); grect(G,12,11,2,1,fc); gset(G,13,12,fc); }
    if(fit==="laco"){ grect(G,13,5,2,2,fc); gset(G,12,5,fl); gset(G,15,5,fl); gset(G,13,5,fd); }
    if(o.collar){ grect(G,11,8,1,4,o.collar); gset(G,11,12,"#ffe066"); }
    return; }
  const top=by, bot=by+4; const hy=pose==="sit"?7:6;
  if(fit==="sueter"||fit==="abelha"||fit==="colete"){ grect(G,3,top+1,8,4,fc); for(let x=3;x<11;x+=2) grect(G,x,top+1,1,4,fit==="abelha"?"#1b1519":fd); if(fit==="colete"){ grect(G,3,top+1,8,1,fd); gset(G,6,top+3,fl); gset(G,7,top+3,fl); } if(fit==="abelha"){ gset(G,4,top,"#fff"); gset(G,5,top-1,"#fff"); gset(G,8,top,"#fff"); gset(G,9,top-1,"#fff"); } }
  if(fit==="capa"){ grect(G,3,top+1,8,2,fc); grect(G,0,top+1,3,4,fd); grect(G,1,top+4,2,2,fd); gset(G,3,top+1,fl); gset(G,4,top+1,fl); gset(G,11,hy,fc); }
  if(fit==="bandana"){ grect(G,11,hy+1,5,1,fc); grect(G,12,hy+2,3,1,fc); gset(G,13,hy+3,fc); gset(G,12,hy+1,fl); }
  if(fit==="laco"){ const bx=isCaca?14:15, byy=1; grect(G,bx,byy,2,2,fc); gset(G,bx-1,byy,fl); gset(G,bx+2,byy,fl); gset(G,bx,byy,fd); gset(G,bx+1,byy+1,fd); }
  if(o.collar){ grect(G,10,hy,2,3,o.collar); gset(G,10,hy+3,"#ffe066"); gset(G,11,hy+3,shade(o.collar,.4)); }
}
function ghost(){
  const G=makeGrid(14,17); const W="#fbf6f8", S="#e6d9df";
  grect(G,3,2,8,12,W); grect(G,2,4,10,10,W); grect(G,1,7,12,7,W); grect(G,4,1,6,1,W);
  for(let x=1;x<13;x++){ if(x%3!==0) gset(G,x,14,W); }
  grect(G,10,5,2,8,S); gset(G,5,6,OUT); gset(G,5,7,OUT); gset(G,8,6,OUT); gset(G,8,7,OUT);
  gset(G,4,9,"#ff9fc0"); gset(G,9,9,"#ff9fc0"); gset(G,6,9,OUT); gset(G,7,9,OUT);
  gset(G,9,0,"#ff5fa2"); gset(G,10,0,"#ff5fa2"); gset(G,11,1,"#ff5fa2"); gset(G,8,1,"#ff5fa2"); gset(G,9,1,"#ff8fc0"); gset(G,10,1,"#ff8fc0");
  return toCanvas(outlineGrid(G,OUT));
}
function hatSprite(){ const G=makeGrid(16,7); const P="#ff7fb5", p="#e0609a"; grect(G,4,1,8,4,P); grect(G,0,4,16,2,P); grect(G,4,3,8,1,p); gset(G,5,1,"#ffb3d4"); gset(G,6,1,"#ffb3d4"); return toCanvas(outlineGrid(G,OUT)); }
const SPR={};
const OUTFIT_KEYS={L:["#2f6b50","#245640"],R:["#4d3c35","#6e5a51"]};
function coupleCanvas(){ const S=window.BELE_SPRITES; const enc={p:S.couple.p.slice(),r:S.couple.r};
  ["L","R"].forEach(k=>{ const o=deco.outfit&&deco.outfit[k]; if(!o) return; const [a,b]=OUTFIT_KEYS[k]; enc.p=enc.p.map(c=>c===a?o[0]:c===b?o[1]:c); });
  const c=toCanvas(fromEnc(enc)); SPR.couple=c; SPR.couple_f=flipCanvas(c); }
const deco={dogs:{},prem:{},pdata:{},wall:null,floor:"wood",lamp:null,swap:false,outfit:{},clean:0,gift:false,flag:"pr",pos:"centro",items:{},rug:"rosa"};
function build(){
  const S=window.BELE_SPRITES;
  coupleCanvas();
  ["caca","beto"].forEach(k=>{ SPR[k]={}; const go_=(deco.dogs&&deco.dogs[k])||{}; ["walk0","walk1","sit","sleep","happy","eat"].forEach(p=>{ const c=dog(k,p.startsWith("walk")?"walk":p,p==="walk1",go_); SPR[k][p]=c; SPR[k][p+"_f"]=flipCanvas(c); }); });
  SPR.ghost=ghost(); SPR.hat=hatSprite();
}

/* ---------- estado da cena ---------- */
const st={
  t:0, lamp: localStorage.getItem("bele:lamp")!=="off", plant: +(localStorage.getItem("bele:plant")||1), hatOn:false,
  flash:0, flagWave:0, shake:0, puff:0, doodles:[], parts:[],
  drops: Array.from({length:26},()=>({x:Math.random()*44,y:Math.random()*44,v:40+Math.random()*30})),
  dogs:[ {k:"caca",name:"Cacá",x:40,y:114,dir:1,mode:"walk",until:3,jump:0,target:null},
         {k:"beto",name:"Beto",x:150,y:118,dir:-1,mode:"sit",until:4,jump:0,target:null} ],
  boo:{x:66,y:40,vis:1,mode:"float",until:0,tx:null,ty:null,hidden:false,flower:0},
  coupleBounce:0, mess:[], food:1, eating:0
};

/* ---------- movimento: tweens com easing, mola e squash/stretch (em pixels inteiros pra não borrar) ---------- */
const EZ={out:t=>1-Math.pow(1-t,3),inout:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,back:t=>{ const c1=1.9,c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); },lin:t=>t,bounce:t=>{ const n=7.5625,d=2.75; if(t<1/d) return n*t*t; if(t<2/d) return n*(t-=1.5/d)*t+.75; if(t<2.5/d) return n*(t-=2.25/d)*t+.9375; return n*(t-=2.625/d)*t+.984375; }};
const CM={ll:0,rl:0,ly:0,ry:0,ls:0,rs:0,sx:0,fx:1};   /* lean esq/dir (px), subida, squash (linhas), tremida, escala x */
st.tw=[]; st.seq=[];
function tw(o,k,to,dur,ez,delay){ st.tw.push({o,k,from:null,to,dur:Math.max(.001,dur),ez:EZ[ez||"out"],t:-(delay||0)}); }
function later(sec,fn){ st.seq.push({t:-sec,fn}); }
function cmReset(d){ d=d||.35; ["ll","rl","ly","ry","ls","rs"].forEach(k=>tw(CM,k,0,d,"back")); tw(CM,"fx",1,d,"out"); }
function stepTw(dt){ st.tw.forEach(w=>{ w.t+=dt; if(w.t<0) return; if(w.from==null) w.from=w.o[w.k]; const p=Math.min(1,w.t/w.dur); w.o[w.k]=w.from+(w.to-w.from)*w.ez(p); if(p>=1) w.done=true; }); st.tw=st.tw.filter(w=>!w.done); st.seq.forEach(q=>{ q.t+=dt; if(q.t>=0&&!q.d){ q.d=1; try{ q.fn(); }catch(e){} } }); st.seq=st.seq.filter(q=>!q.d); }
function say(x,y,text,color){ st.parts.push({x,y,text,color:color||"#ffe6f1",life:1.8,max:1.8,vy:-10,kind:"text"}); }
function burst(x,y,icon,n,color){ for(let i=0;i<n;i++) st.parts.push({x:x+(Math.random()*16-8),y:y+(Math.random()*6-3),text:icon,color:color||"#ff7fb5",life:1.2+Math.random()*.8,vy:-12-Math.random()*10,vx:(Math.random()-.5)*10,kind:"icon"}); }

/* ---------- som ---------- */
let AC=null;
function ac(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(AC&&AC.state==="suspended") AC.resume(); return AC; }
function pluck(freq,when,vol){ const a=ac(); if(!a) return; const o=a.createOscillator(), g=a.createGain(), f=a.createBiquadFilter(); o.type="sawtooth"; o.frequency.value=freq; f.type="lowpass"; f.frequency.setValueAtTime(2800,when); f.frequency.exponentialRampToValueAtTime(500,when+.6); g.gain.setValueAtTime(0,when); g.gain.linearRampToValueAtTime(vol||.12,when+.005); g.gain.exponentialRampToValueAtTime(.0008,when+1.1); o.connect(f); f.connect(g); g.connect(a.destination); o.start(when); o.stop(when+1.2); }
function strum(){ const a=ac(); if(!a) return; const chords=[[220,277.2,329.6,440],[174.6,220,261.6,349.2],[261.6,329.6,392,523.3],[196,246.9,293.7,392]]; const ch=chords[Math.floor(Math.random()*chords.length)]; const t=a.currentTime+.02; ch.forEach((f,i)=>pluck(f,t+i*.07)); }
function thunder(){ const a=ac(); if(!a) return; const len=a.sampleRate*1.6, b=a.createBuffer(1,len,a.sampleRate), d=b.getChannelData(0); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2); const s=a.createBufferSource(); s.buffer=b; const f=a.createBiquadFilter(); f.type="lowpass"; f.frequency.value=260; const g=a.createGain(); g.gain.value=.5; s.connect(f); f.connect(g); g.connect(a.destination); s.start(); }
function meow(){ const a=ac(); if(!a) return; const t=a.currentTime, o=a.createOscillator(), g=a.createGain(); o.type="triangle"; o.frequency.setValueAtTime(700,t); o.frequency.linearRampToValueAtTime(1000,t+.12); o.frequency.linearRampToValueAtTime(600,t+.35); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.15,t+.04); g.gain.exponentialRampToValueAtTime(.0001,t+.4); o.connect(g).connect(a.destination); o.start(t); o.stop(t+.42); }
function bark(pitch){ const a=ac(); if(!a) return; const t=a.currentTime; [0,.16].forEach(dt=>{ const o=a.createOscillator(), g=a.createGain(); o.type="square"; o.frequency.setValueAtTime(pitch,t+dt); o.frequency.exponentialRampToValueAtTime(pitch*.6,t+dt+.09); g.gain.setValueAtTime(.06,t+dt); g.gain.exponentialRampToValueAtTime(.001,t+dt+.11); o.connect(g); g.connect(a.destination); o.start(t+dt); o.stop(t+dt+.12); }); }
function boo(){ const a=ac(); if(!a) return; const t=a.currentTime, o=a.createOscillator(), g=a.createGain(); o.type="triangle"; o.frequency.setValueAtTime(180,t); o.frequency.exponentialRampToValueAtTime(700,t+.25); g.gain.setValueAtTime(.12,t); g.gain.exponentialRampToValueAtTime(.001,t+.4); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+.4); }
let SOUND = localStorage.getItem("bele:som")!=="off";

/* ---------- desenho ---------- */
let cv,ctx,raf,last=0;
function R(x,y,w,h,c){ ctx.fillStyle=c; ctx.fillRect(Math.round(x),Math.round(y),w,h); }
function ell(cx,cy,rx,ry,c){ for(let y=-ry;y<=ry;y++){ const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/((ry+.5)*(ry+.5))))+.5); R(cx-w,cy+y,2*w+1,1,c); } }
function shd(x,y,w,a){ const c="rgba(0,0,0,"+(a||.3)+")"; R(x+1,y,w-2,1,c); R(x,y+1,w,1,c); R(x+1,y+2,w-2,1,c); }
const G3={M:["#...#","##.##","#.#.#","#...#","#...#"],T:["###",".#.",".#.",".#.",".#."],V:["#...#","#...#",".#.#.",".#.#.","..#.."]};
function glyph3(ch,x,y,c){ G3[ch].forEach((r,j)=>[...r].forEach((v,i)=>{ if(v==="#") R(x+i,y+j,1,1,c); })); }
function drawRoom(){
  // parede
  const wc=deco.wall||"#2a1622"; R(0,0,LW,98,wc);
  for(let y=6;y<96;y+=12) for(let x=(y/12%2?10:4);x<LW;x+=14){ R(x,y,1,1,shade(wc,.18)); }
  R(0,96,LW,2,"#1a0d15");
  // chão
  const fl=deco.floor||"wood";
  if(fl==="check"){ for(let y=98;y<LH;y+=6) for(let x=0;x<LW;x+=6) R(x,y,6,6,((x+y)/6)%2?"#e8e2da":"#2a2026"); }
  else if(fl==="pink"){ R(0,98,LW,LH-98,"#c96a92"); for(let i=0;i<120;i++) R((i*37)%LW,98+(i*53)%(LH-98),1,1,"#e48bb0"); }
  else if(fl==="tile"){ R(0,98,LW,LH-98,"#6a8fbf"); for(let y=98;y<LH;y+=8) R(0,y,LW,1,"#4a6a99"); for(let x=0;x<LW;x+=8) R(x,98,1,LH-98,"#4a6a99"); }
  else { const base=fl==="light"?"#b98a5a":"#4a2e28", ln=fl==="light"?"#9a6f45":"#3a231f"; R(0,98,LW,LH-98,base); for(let y=102;y<LH;y+=6) R(0,y,LW,1,ln); for(let y=98,i=0;y<LH;y+=6,i++) for(let x=(i%2?20:0);x<LW;x+=40) R(x,y,1,6,ln); }
  // tapete
  const RUG={rosa:["#ff8fc0","#1a0d15","#ffb3d4"],azul:["#7fb8ff","#16203a","#bcd9ff"],roxo:["#b98cff","#1e1430","#dcc6ff"],verde:["#8fe3a0","#13261a","#c8f5d2"],vermelho:["#ff5a5a","#2a0d0d","#ffa3a3"],creme:["#f3e2c7","#5a4030","#fff4e2"]}[deco.rug||"rosa"]||["#ff8fc0","#1a0d15","#ffb3d4"];
  for(let y=110;y<128;y+=3) for(let x=58;x<142;x+=3){ R(x,y,3,3,((x+y)/3)%2?RUG[0]:RUG[1]); }
  R(58,110,84,1,RUG[2]); R(58,127,84,1,RUG[2]);
  [[6,114],[148,114]].forEach(([rx,ry])=>{ for(let y=0;y<14;y++) R(rx,ry+y,27,1,(y%4===1)?"#ff8fc0":(y%4===2)?"#e0607f":"#c41e30"); R(rx,ry,27,1,"#e84a5e"); R(rx,ry+13,27,1,"#8a1220"); R(rx,ry,1,14,"#e84a5e"); R(rx+26,ry,1,14,"#8a1220"); for(let k=0;k<14;k+=2){ R(rx-1,ry+k,1,1,"#ffc2dc"); R(rx+27,ry+k,1,1,"#ffc2dc"); } });
}
function drawWindow(){
  const X=12,Y=14,W=46,H=46;
  R(X-3,Y-3,W+6,H+6,"#f6d7e2");
  const t_=st.t; const base=Y+H-10;
  /* noite chuvosa com trânsito ao fundo */
  R(X,Y,W,H,"#10142b"); R(X,Y+8,W,10,"#161a38"); R(X,Y+18,W,12,"#1d2147"); R(X,Y+30,W,H-30,"#2a2256"); R(X,base-6,W,6,"#3a2a62");
  const B=[[0,7,16],[7,5,10],[12,8,21],[20,6,13],[26,9,18],[35,5,9],[40,6,15]];
  B.forEach(([bx,bw,bh],bi)=>{ const top=base-bh; R(X+bx,top,bw,bh+1,bi%2?"#0c0e22":"#0f1228"); R(X+bx,top,bw,1,"#1c2046");
    for(let wy=top+2;wy<base-1;wy+=3) for(let wx=X+bx+1;wx<X+bx+bw-1;wx+=2){ const k=(wx*7+wy*13+bi)%11; if(k<4){ const fl=Math.sin(t_*.7+k*3+wy)>-.82; if(fl) R(wx,wy,1,1,k%2?"#ffd978":"#ffe9a6"); } } });
  R(X+31,base-24,1,8,"#0c0e22"); if(Math.floor(t_*1.4)%2) R(X+31,base-25,1,1,"#ff5a5a");
  R(X,base,W,H-(base-Y),"#090a16"); R(X,base,W,1,"#1c2046"); for(let dx=0;dx<W;dx+=8) R(X+((dx+Math.round(t_*3))%W),base+5,4,1,"#2a2a44");
  /* faróis (branco-amarelo) pra um lado e lanternas vermelhas pro outro, com brilho borrado */
  [[0,22,0,7,1],[1,15,3,5,1],[2,19,1,8,-1],[3,13,4,6,-1],[4,26,2,4,1]].forEach(([i,sp,off,ly,dir])=>{ const xx=((t_*sp*dir+off*17+i*23)%(W+10)+(W+10))%(W+10)-5; const yy=base+1+ly%6; const c1=dir>0?"#fff1b8":"#ff4a4a", c2=dir>0?"rgba(255,230,150,.28)":"rgba(255,60,60,.28)";
    R(X+xx-2,yy-2,5,5,c2); R(X+xx-1,yy-1,3,3,dir>0?"rgba(255,240,180,.45)":"rgba(255,90,90,.45)"); R(X+xx,yy,2,1,c1); R(X+xx+(dir>0?-4:3),yy,1,1,dir>0?"#fff7d0":"#ff7a7a"); });
  [[6,base-3],[18,base-5],[27,base-2],[38,base-4]].forEach(([bx,by],i)=>{ const a=.12+.1*Math.sin(t_*1.5+i*2); R(X+bx-2,by-2,5,5,`rgba(255,210,120,${a})`); });
  /* neve: flocos caindo devagar no vidro */
  for(let i=0;i<36;i++){ const big=i%4===0, sz=big?2:1, fx=X+((((i*47)%W)+Math.round(Math.sin(t_*.9+i)*3))%W+W)%W, fy=Y+((t_*(7+(i%5)*3)+i*19)%(H+4))-2; if(fy<Y||fy>Y+H-sz||fx>X+W-sz) continue; R(fx,fy,sz,sz,big?"rgba(255,255,255,.95)":(i%2?"rgba(235,244,255,.75)":"rgba(255,255,255,.55)")); }
  R(X,Y+H-2,W,2,"rgba(255,255,255,.35)"); R(X+3,Y+H-3,6,1,"rgba(255,255,255,.5)"); R(X+W-12,Y+H-3,8,1,"rgba(255,255,255,.5)");
  if(st.flash>0){ R(X,Y,W,H,`rgba(255,255,255,${Math.min(.85,st.flash)})`); }
  R(X+W/2-1,Y,2,H,"#f6d7e2"); R(X,Y+H/2-1,W,2,"#f6d7e2");
  R(X-3,Y+H+3,W+6,3,"#e7bccb"); R(X-2,Y+H+1,W+4,2,"#ffffff"); R(X+2,Y+H,8,1,"#ffffff"); R(X+W-10,Y+H,7,1,"#ffffff");

}
function flagPx(f,x,y,W,H){
  if(f==="br"){ const cx=W/2-.5, cy=H/2-.5; if(Math.abs(x-cx)/(W/2-2)+Math.abs(y-cy)/(H/2-2)<=1){ return ((x-cx)**2+(y-cy)**2<=22)?((y===Math.round(cy)&&Math.abs(x-cx)<5)?"#ffffff":"#002776"):"#ffdf00"; } return "#009c3b"; }
  if(f==="mx"){ if(x<W/3) return "#006847"; if(x>=2*W/3) return "#ce1126"; const cx=W/2, cy=H/2; if((x-cx)**2+(y-cy)**2<=6) return (y<cy)?"#8a5a2b":"#3f8a3f"; return "#ffffff"; }
  if(f==="ca"){ if(x<W/4||x>=3*W/4) return "#d52b1e"; const cx=W/2-.5, cy=H/2; const dx=Math.abs(x-cx), dy=y-cy; if((dy>=-6&&dy<=3&&dx<=3-Math.max(0,dy)*.3+(dy<-2?0:2))||(dy>3&&dy<=6&&dx<1)) return "#d52b1e"; return "#ffffff"; }
  if(f==="es"){ if(y<H/4||y>=3*H/4) return "#aa151b"; if(x>=7&&x<=10&&y>=7&&y<=12) return (y<9)?"#aa151b":"#c8a400"; return "#f1bf00"; }
  if(f==="ar"){ if(y<H/3||y>=2*H/3) return "#74acdf"; const cx=W/2-.5, cy=H/2-.5; if((x-cx)**2+(y-cy)**2<=5) return "#f6b40e"; return "#ffffff"; }
  if(f==="en"){ const cx=W/2, cy=H/2; if(Math.abs(x-cx+.5)<2.5||Math.abs(y-cy+.5)<2.5) return "#ce1124"; return "#ffffff"; }
  if(f==="uk"){ const cx=W/2-.5, cy=H/2-.5; if(Math.abs(x-cx)<2||Math.abs(y-cy)<2) return "#c8102e"; if(Math.abs(x-cx)<3.5||Math.abs(y-cy)<3.5) return "#ffffff"; const d1=Math.abs(y-x*H/W), d2=Math.abs(y-(H-1-x*H/W)); if(d1<1||d2<1) return "#c8102e"; if(d1<2.2||d2<2.2) return "#ffffff"; return "#012169"; }
  /* porto rico */
  const w=Math.round(14*(1-Math.abs(y-(H-1)/2)/((H-1)/2))); if(x<w){ if((x===4&&y>=8&&y<=10)||(y===9&&x>=3&&x<=5)) return "#ffffff"; return "#0050f0"; } return Math.floor(y/4)%2?"#ffffff":"#d52b1e"; }
function drawFlag(){
  const X=128,Y=16,W=24,H=14, f=deco.flag||"pr";
  R(X-2,Y-2,1,H+16,"#caa07a");
  for(let x=0;x<W;x++){ const off=st.flagWave>0?Math.round(Math.sin((x/5)+st.t*10)*1.5):0; for(let y=0;y<H;y++) R(X+x,Y+y+off,1,1,flagPx(f,x,y,W,H)); }
}
function drawLamp(){
  const X=184;
  R(X,40,2,58,"#1a0d15"); R(X-5,96,12,3,"#1a0d15");
  const lc=deco.lamp||"#ff8fc0"; R(X-7,30,16,11,st.lamp?lc:shade(lc,-.45)); R(X-8,40,18,2,st.lamp?shade(lc,-.18):shade(lc,-.55)); R(X-5,29,12,1,shade(lc,.3));
}
function hexRgb(h){ const n=parseInt(h.slice(1),16); return [n>>16&255,n>>8&255,n&255]; }
function shade(h,f){ const [r,g,b]=hexRgb(h); const m=v=>Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f))); return "#"+[m(r),m(g),m(b)].map(v=>v.toString(16).padStart(2,"0")).join(""); }
function drawGlow(){ if(!st.lamp) return; const [r,gg,b]=hexRgb(deco.lamp||"#ff78be"); const g=ctx.createRadialGradient(185,38,2,185,38,90); g.addColorStop(0,`rgba(${r},${gg},${b},.38)`); g.addColorStop(1,`rgba(${r},${gg},${b},0)`); ctx.fillStyle=g; ctx.fillRect(0,0,LW,LH); }
function drawGuitar(){
  const X=164,Y=22;
  const part=(dx,dy,sh_)=>{ const C=c=>sh_?"rgba(0,0,0,.28)":c;
    R(X+3+dx,Y-5+dy,1,6,C("#caa07a")); R(X+9+dx,Y-5+dy,1,6,C("#caa07a")); R(X+3+dx,Y-5+dy,7,1,C("#caa07a"));
    R(X+4+dx,Y+dy,4,6,C("#2a1d26")); R(X+3+dx,Y+1+dy,1,1,C("#d8d2c0")); R(X+3+dx,Y+3+dy,1,1,C("#d8d2c0")); R(X+8+dx,Y+1+dy,1,1,C("#d8d2c0")); R(X+8+dx,Y+3+dy,1,1,C("#d8d2c0"));
    R(X+5+dx,Y+6+dy,3,22,C("#5a3a22")); if(!sh_){ R(X+5,Y+6,1,22,"#7a5232"); for(let i=0;i<5;i++) R(X+5,Y+9+i*4,3,1,"#e8d7b0"); }
    ell(X+6+dx,Y+29+dy,5,5,C("#2a1d26")); ell(X+6+dx,Y+38+dy,8,8,C("#2a1d26"));
    ell(X+6+dx,Y+29+dy,4,4,C("#ff5fa2")); ell(X+6+dx,Y+38+dy,7,7,C("#ff5fa2"));
    if(!sh_){ ell(X+6,Y+38,5,5,"#ff7ab3"); R(X+1,Y+34,2,6,"#ffb3d4"); R(X+10,Y+40,2,5,"#c43f7d"); ell(X+6,Y+36,2,2,"#1a0d15"); ell(X+6,Y+36,3,3,"#ffd9ea"); ell(X+6,Y+36,2,2,"#1a0d15"); R(X+3,Y+44,7,2,"#2a1d26"); R(X+4,Y+44,5,1,"#caa07a"); R(X+6,Y+6,1,38,"#e8d7b0"); } };
  part(2,2,true); part(0,0,false); }
function drawHook(){ const X=76,Y=58; R(X,Y,3,2,"#caa07a"); R(X,Y+1,3,1,"#9a7552"); if(!st.hatOn){ R(X+1,Y+2,1,3,"#caa07a"); R(X-9,Y+11,19,1,"rgba(0,0,0,.2)"); ctx.drawImage(SPR.hat,X-7,Y+4); } }
function drawShelf(){ const X=94,Y=27,t=st.t;
  R(X+1,Y+3,22,2,"rgba(0,0,0,.25)");
  R(X,Y,24,3,"#6b3f35"); R(X,Y,24,1,"#8a5448"); R(X+2,Y+3,2,3,"#4e2c25"); R(X+20,Y+3,2,3,"#4e2c25");
  const bk=[["#ff5fa2",10],["#7fb8ff",9],["#ffd84d",11],["#8fe3a0",9],["#c48bff",10]]; let x=X+2;
  bk.forEach(([c,h],i)=>{ const w=2+(i%2); R(x,Y-h,w,h,c); R(x,Y-h,1,h,shade(c,.3)); R(x+w-1,Y-h,1,h,shade(c,-.3)); R(x,Y-h+2,w,1,"#fff6e0"); x+=w; });
  R(x+1,Y-8,2,8,"#e8e2da"); R(x+1,Y-8,1,8,"#fff"); R(x+2,Y-6,1,1,"#ff5fa2");
  /* vela */ const cx=X+17; R(cx,Y-6,3,6,"#fff4e8"); R(cx,Y-6,1,6,"#fff"); R(cx+2,Y-6,1,6,"#e0d2bc"); R(cx+1,Y-7,1,1,"#3a2a20");
  const fl=Math.round(Math.sin(t*9)*.5+.5); R(cx+1,Y-9-fl,1,2+fl,"#ffd84d"); R(cx+1,Y-8,1,1,"#ff8a3d"); if(fl) R(cx+1,Y-10-fl+1,1,1,"#fff6b0");
  R(cx-2,Y-11,7,8,"rgba(255,214,120,.10)");
  /* vasinho com flor seca */ const vx=X+21; R(vx,Y-4,3,4,"#7fb8ff"); R(vx,Y-4,3,1,"#bcd9ff"); R(vx+1,Y-8,1,4,"#8a6a4a"); R(vx,Y-9,1,2,"#e8c8a0"); R(vx+2,Y-8,1,2,"#ff8fc0"); }
function _unusedGuitar(){ const X=164,Y=56;
  R(X+4,Y,3,24,"#3b2016"); R(X+3,Y-4,5,5,"#1a0d15");
  for(let i=0;i<4;i++) R(X+5,Y+i*5,1,1,"#e8d7b0");
  R(X,Y+20,11,9,"#ff5fa2"); R(X-1,Y+29,13,12,"#ff5fa2"); R(X+1,Y+21,9,1,"#ff8fc0");
  R(X+3,Y+31,5,5,"#1a0d15"); R(X+3,Y+38,5,1,"#1a0d15"); R(X+5,Y+20,1,20,"#e8d7b0"); }
function drawPlant(){
  const X=54,Y=86, t=st.t; shd(X-3,Y+12,18,.32);
  /* vaso */
  R(X-1,Y,14,3,"#ff5fa2"); R(X-1,Y,14,1,"#ff9fc8"); R(X+1,Y+3,10,8,"#ff8fc0"); R(X+2,Y+11,8,1,"#e86aa4"); R(X+9,Y+3,2,8,"#e86aa4"); R(X+2,Y+4,1,6,"#ffc2dc"); R(X,Y+1,12,1,"#4a2e20"); R(X+3,Y+6,6,1,"#ffb3d4"); R(X+3,Y+7,1,1,"#ffb3d4"); R(X+8,Y+7,1,1,"#ffb3d4");
  const s_=st.plant; const L="#5fae7a", l="#3f8a5d", hi="#8fe3a0";
  const h=6+s_*5; R(X+5,Y-h,2,h,"#2f7a4d"); R(X+5,Y-h,1,h,l);
  for(let i=0;i<s_+1;i++){ const yy=Y-4-i*5, sw=Math.round(Math.sin(t*1.3+i*1.7)*.6);
    R(X+0+sw,yy,5,2,L); R(X+1+sw,yy+1,4,1,l); R(X+1+sw,yy,2,1,hi); R(X-1+sw,yy+1,1,1,l);
    R(X+7-sw,yy-2,5,2,L); R(X+7-sw,yy-1,4,1,l); R(X+8-sw,yy-2,2,1,hi); R(X+12-sw,yy-1,1,1,l); }
  if(s_>=4){ const fx=X+4, fy=Y-h-3; R(fx,fy,4,3,"#ff5fa2"); R(fx+1,fy-1,2,1,"#ff8fc0"); R(fx+1,fy+3,2,1,"#d6336c"); R(fx+1,fy+1,2,1,"#ffd166"); } }
function drawTable(){
  const X=1,Y=87; shd(0,98,38,.32);
  R(X,Y,36,3,"#6b3f35"); R(X,Y,36,1,"#8a5448"); R(X,Y+2,36,1,"#4e2c25");
  R(X+1,Y+3,34,8,"#3e231d"); R(X+12,Y+3,1,8,"#6b3f35"); R(X+23,Y+3,1,8,"#6b3f35"); R(X+1,Y+3,34,1,"#2a1612");
  /* console + luzinha */ R(X+3,Y+6,8,3,"#1a0d15"); R(X+3,Y+6,8,1,"#3a2a30"); R(X+9,Y+7,1,1,(Math.floor(st.t*1.3)%2)?"#ff5fa2":"#7a2a4a");
  /* jogos/livros */ ["#ff5fa2","#7fb8ff","#ffd84d","#c48bff"].forEach((c,k)=>{ R(X+14+k*2,Y+5,2,5,c); R(X+14+k*2,Y+5,1,5,shade(c,.3)); });
  /* cesto */ R(X+25,Y+5,9,5,"#c9a27a"); R(X+25,Y+5,9,1,"#e0bd96"); for(let k=0;k<9;k+=2) R(X+25+k,Y+7,1,3,"#a8825c");
  R(X+3,Y+11,2,2,"#4e2c25"); R(X+31,Y+11,2,2,"#4e2c25");
  /* caneca e potinho em cima */ R(X+29,Y-6,5,6,"#ff8fc0"); R(X+29,Y-6,5,1,"#ffc2dc"); R(X+34,Y-5,2,3,"#ff8fc0"); R(X+30,Y-5,3,1,"#5a3520");
  ["#ff5fa2","#5fae7a","#5c6fa8"].forEach((c,k)=>R(X+27+k,Y-4+k%2,1,4,c)); }
/* mesa gamer com cadeira (canto direito): monitor com cena retrô, teclado e luz RGB mudando de cor */
function drawGamer(){ const t=st.t, X0=154, Y0=88; const rgb=(o,l)=>"hsl("+Math.round((t*55+o)%360)+",100%,"+(l||62)+"%)";
  shd(X0-1,100,46,.32);
  /* mesa */ R(X0,Y0,44,3,"#2a2430"); R(X0,Y0,44,1,"#4a4152"); R(X0,Y0+2,44,1,"#17131c");
  R(X0+2,Y0+3,3,10,"#1d1922"); R(X0+39,Y0+3,3,10,"#1d1922"); R(X0+27,Y0+3,12,8,"#241f2b"); R(X0+27,Y0+3,12,1,"#3a3342"); R(X0+31,Y0+6,4,1,"#6b6475");
  R(X0+6,Y0+3,20,1,rgb(0)); R(X0+6,Y0+4,20,1,"rgba(255,95,162,.25)");
  /* monitor */ R(X0+16,Y0-4,4,4,"#15121a"); R(X0+12,Y0-1,12,1,"#2b2530");
  R(X0+6,Y0-18,26,14,"#15121a"); R(X0+6,Y0-18,26,1,"#2d2835");
  const sx=X0+7, sy=Y0-17; const sky=["#2a0f4a","#3d1565","#5a1a78","#8a2488","#c23a8a","#ff6aa0"];
  sky.forEach((c,i)=>R(sx,sy+i,24,1,c)); R(sx,sy+6,24,6,"#1a0b2e");
  for(let y=0;y<4;y++){ const w=[8,10,10,8][y]; R(sx+12-Math.floor(w/2),sy+1+y,w,1,["#ffd84d","#ffb347","#ff8f5a","#ff6a8a"][y]); } R(sx+8,sy+4,8,1,"#8a2488"); 
  for(let i=0;i<4;i++){ const gy=sy+7+((i+Math.floor(t*2))%4); R(sx,gy,24,1,"#ff5fa2"); }
  for(let i=-6;i<=6;i+=2) R(sx+12+i*2,sy+6,1,6,"rgba(255,95,162,.55)");
  R(sx+1,sy+1,3,1,"rgba(255,255,255,.35)");
  /* teclado e mouse */ R(X0+9,Y0-2,17,2,"#0e0c12"); for(let i=0;i<8;i++) R(X0+10+i*2,Y0-2,1,1,rgb(i*40,58)); R(X0+9,Y0-1,17,1,"#1d1922");
  R(X0+29,Y0-2,3,2,"#0e0c12"); R(X0+30,Y0-2,1,1,rgb(200));
  /* headset */ R(X0+36,Y0-8,1,6,"#1d1922"); R(X0+40,Y0-8,1,6,"#1d1922"); R(X0+36,Y0-9,5,1,"#1d1922"); R(X0+35,Y0-5,2,3,"#ff5fa2"); R(X0+40,Y0-5,2,3,"#ff5fa2"); R(X0+35,Y0-5,1,3,"#ffb3d4");
  /* bateria vermelha no lugar da cadeira */ const CX=166, K="#1f2024", R1="#e0303a", Rl="#ff7070", Rd="#8a1a22", W="#f4ecd8", S="#9a9aa6";
  shd(CX-14,121,28,.34);
  R(CX-13,108,1,13,S); R(CX-16,107,6,1,"#f4dca0"); R(CX+12,104,1,17,S); R(CX+9,103,7,1,"#f4dca0"); R(CX+10,102,5,1,"#d9b87a");
  R(CX-11,113,6,4,R1); R(CX-11,112,6,2,W); R(CX+6,112,6,6,R1); R(CX+6,111,6,2,W);
  [-6,1].forEach(o=>{ R(CX+o,105,6,4,R1); R(CX+o,104,6,2,W); R(CX+o,108,6,1,Rd); });
  for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){ const d=Math.hypot(i,j); if(d>7.2) continue; R(CX+i,114+j,1,1,d>6?Rd:d>4.6?((i<0&&j<0)?Rl:R1):((i<-1&&j<-1)?"#3a3d46":K)); }
  R(CX-1,106,3,3,R1); R(CX-6,121,13,1,"rgba(0,0,0,.3)"); }
function drawBowls(){ const X=38,Y=119; shd(X-1,Y+4,20,.28); const f=st.food==null?1:st.food;
  R(X,Y,9,1,"#ff5a6a"); R(X+1,Y+1,7,3,"#d92031"); R(X+1,Y+1,1,3,"#ff6a78"); R(X+1,Y+3,7,1,"#8a1220"); R(X+4,Y+2,1,1,"#ffd9ea");
  const hgt=Math.ceil(f*2); if(f>.05){ R(X+1,Y-hgt,7,hgt,"#8a5a32"); R(X+2,Y-hgt,2,1,"#b9824a"); R(X+5,Y-hgt+(hgt>1?1:0),2,1,"#a06c3a"); }
  const W2=48; R(W2,Y,9,1,"#ffc2dc"); R(W2+1,Y+1,7,3,"#ff8fc0"); R(W2+1,Y+1,1,3,"#ffc2dc"); R(W2+1,Y+3,7,1,"#d9609a"); R(W2+4,Y+2,1,1,"#fff");
  R(W2+1,Y,7,1,"#7fc8ff"); if(st.eating>0||Math.floor(st.t*2)%5===0) R(W2+2+(Math.floor(st.t*4)%4),Y,2,1,"#d9f0ff"); }
const MESS=[(x,y)=>{ R(x,y,5,2,"#fff4e8"); R(x,y,5,1,"#ff5fa2"); R(x+4,y-1,1,2,"#fff4e8"); },(x,y)=>{ R(x+1,y,4,1,"#f4efe6"); R(x,y-1,2,3,"#f4efe6"); R(x+4,y-1,2,3,"#f4efe6"); },(x,y)=>{ R(x,y,3,3,"#c8f75a"); R(x+1,y,1,3,"#9ac43a"); },(x,y)=>{ R(x,y,4,3,"#fffdf6"); R(x+1,y-1,2,1,"#e8e2da"); R(x+1,y+1,2,1,"#cfc6b4"); },(x,y)=>{ R(x,y,6,3,"#efe9df"); R(x,y+2,6,1,"#c43f7d"); R(x+4,y-1,2,2,"#efe9df"); },(x,y)=>{ R(x,y,6,4,"#ff7ab3"); R(x,y,6,1,"#ffb3d4"); R(x+1,y-1,1,1,"#fff"); R(x+4,y-2,1,1,"#fff"); }];
function drawMess(){ (st.mess||[]).forEach(m=>{ ctx.globalAlpha=Math.min(1,m.life/2); MESS[m.t%MESS.length](Math.round(m.x),Math.round(m.y)); ctx.globalAlpha=1; }); }
function drawPuff(){ const cx=140, sq=st.puff>0?2:0; const P="#ff5fa2", Pl="#ff9fc8", Pd="#c43f7d", Pk="#d6336c", K="#1b1b20";
  shd(cx-11,97,24,.34);
  R(cx-7,95,14,2,K); R(cx-7,95,14,1,"#3a3a44"); [-8,-1,5].forEach(o=>{ R(cx+o,97,3,2,"#0e0e12"); R(cx+o+1,97,1,1,"#9aa0aa"); }); R(cx-1,90,2,5,"#3a3a44"); R(cx-1,90,1,5,"#5a5a66");
  R(cx-6,68+sq,12,2,P); R(cx-7,70+sq,14,17-sq,P); R(cx-7,70+sq,1,17-sq,Pl); R(cx+6,70+sq,1,17-sq,Pd);
  R(cx-9,74+sq,2,11-sq,Pk); R(cx+7,74+sq,2,11-sq,Pk); R(cx-9,74+sq,1,11-sq,P);
  R(cx-1,70+sq,3,16-sq,"#ffe6f1"); R(cx,70+sq,1,16-sq,"#2a1d26");
  for(let y=73+sq;y<85;y+=4){ R(cx-5,y,2,1,Pd); R(cx+3,y,2,1,Pd); }
  R(cx-5,63+sq,10,6,"#ff7ab3"); R(cx-5,63+sq,10,1,"#ffc2dc"); R(cx-5,68+sq,10,1,Pd); R(cx-5,66+sq,10,1,"#2a1d26"); R(cx-4,64+sq,2,1,"#fff");
  R(cx-8,86+sq,16,4-sq,P); R(cx-7,85+sq,14,1,Pl); R(cx-8,89,16,1,Pd); R(cx-1,86+sq,3,4-sq,"#ffe6f1"); R(cx,86+sq,1,4-sq,"#2a1d26");
  [-12,9].forEach(o=>{ R(cx+o,81+sq,3,2,K); R(cx+o+1,83+sq,1,5,"#2a2a32"); R(cx+o,81+sq,3,1,"#5a5a66"); }); }
function drawDoodles(){ st.doodles.forEach(d=>{ ctx.globalAlpha=Math.min(1,d.life); const H=[".xx.xx.","xxxxxxx",".xxxxx.","..xxx..","...x..."]; H.forEach((r,y)=>[...r].forEach((c,x)=>{ if(c==="x") R(d.x+x,d.y+y,1,1,d.c); })); ctx.globalAlpha=1; }); }
const POS={centro:[78,0],puff:[116,-4],janela:[18,0],violao:[132,0]};
function coupleX(){ return st.wx!=null?st.wx:(POS[deco.pos]||POS.centro)[0]; }
function stripHalf(img,x0,x1,dx,dy,lean,sq){ const H=img.height, W=x1-x0; const sqr=Math.round(sq||0); let prev=Math.round(dy+sqr);
  for(let y=0;y<H;y++){ const off=Math.round(lean*Math.pow((H-1-y)/(H-1),1.1)); const nx=Math.round(dy+sqr+(y+1)*(H-sqr)/H); const h=Math.max(1,nx-prev); ctx.drawImage(img,x0,y,W,1,dx+x0+off,prev,W,h); prev=nx; } }
function drawCouple(){ const P=POS[deco.pos]||POS.centro; const X=coupleX(); const base=80+(st.wy!=null?st.wy:P[1]);
  const flipped=(!!deco.swap)!==(!!st.face); const img=flipped?SPR.couple_f:SPR.couple; const W=img.width, mid=21;
  const t=st.t; const bounce=st.coupleBounce>0?-Math.round(Math.abs(Math.sin(st.t*14))*3):0;
  const br=(ph)=>Math.sin(t*1.7+ph)>.55?-1:0;   /* respiração: sobe 1px devagar */
  const shk=Math.round(CM.sx*Math.sin(t*60));
  if(Math.abs(CM.fx-1)>.02){ ctx.save(); ctx.translate(Math.round(X+W/2),0); ctx.scale(Math.max(.08,CM.fx),1); ctx.translate(-Math.round(X+W/2),0); }
  stripHalf(img,0,mid,X+shk,base+bounce+br(0)+CM.ly,CM.ll,CM.ls);
  stripHalf(img,mid,W,X+shk,base+bounce+br(1.3)+CM.ry,-CM.rl,CM.rs);
  if(Math.abs(CM.fx-1)>.02) ctx.restore();
  if(st.hatOn) ctx.drawImage(SPR.hat,X+26,base+bounce-4);
  if(window.BeleXmas&&BeleXmas()){ const H=BeleSanta(),hh=base+bounce+br(0)-4; ctx.drawImage(H,Math.round(X+shk+(flipped?W-22-16:2)),hh+CM.ly); ctx.drawImage(H,Math.round(X+shk+(flipped?W-2-16:22)),hh-1+CM.ry); } }
function drawDogs(){ st.dogs.slice().sort((a,b)=>a.y-b.y).forEach(d=>{ const S=SPR[d.k]; const dn=d.dance>0; let key=dn?"happy":d.mode==="walk"||d.mode==="run"?("walk"+(Math.floor(st.t*(d.mode==="run"?10:6))%2)):d.mode==="sleep"?"sleep":d.mode==="happy"?"happy":d.mode==="eat"?"eat":"sit"; let dir=d.dir; if(dn&&Math.floor(st.t*5)%2) dir=-dir; if(dir<0) key+="_f"; const img=S[key];
  const z=Math.round(d.z||0)+(dn?-Math.round(Math.abs(Math.sin(st.t*10))*4):0); const sq=d.sq||0; const w=img.width+Math.round(sq*2), h=img.height-Math.round(sq*2.4); const bx=Math.round(d.x-w/2)+(d.shake>0?Math.round(Math.sin(st.t*55)*1):0), by=Math.round(d.y)+z;
  ctx.drawImage(img,bx,by-h,w,h); if(window.BeleSanta&&window.BeleXmas&&BeleXmas()){ const H=BeleSanta(), fr=dir<0; const sl=d.mode==="sleep"; ctx.drawImage(H,Math.round(bx+(fr?w*.12:w*.88-16)),by-h-(sl?-2:7)); } if(d.mode==="sleep" && Math.floor(st.t*2)%2===0) txt("z",d.x+8,d.y-16,"#c9b3ff",7); if(dn&&Math.floor(st.t*6)%3===0) txt(["♪","♫"][Math.floor(st.t*3)%2],d.x+(dir>0?-10:10),d.y-18+z,"#ffc6df",8); }); }
function houseBack(){ if(!(deco.items&&deco.items.casinha)) return; const X=174,Y=104; R(X+3,Y+8,20,14,"#1b1019"); }
function houseFront(){ if(!(deco.items&&deco.items.casinha)) return; const X=174,Y=104; const w="#b9875a", wd="#8a5f3a", rf="#d6336c", rfd="#a8285a";
  R(X,Y+8,4,14,w); R(X+22,Y+8,4,14,w); R(X+4,Y+8,18,4,w); R(X,Y+21,26,2,wd); for(let i=0;i<6;i++) R(X-2+i*2,Y+6-i,30-i*4,2,i%2?rf:rfd); R(X+9,Y-1,8,2,rf); R(X+11,Y+13,4,1,"#ffe066"); R(X+10,Y+10,6,2,"#ffe6f1"); txt("♥",X+13,Y+11,"#ff5fa2",5); }
function drawTV(){ const X=6,Y=67, t=st.t; R(X+5,Y+19,12,1,"#2a2026"); R(X+7,Y+18,8,1,"#3a3036"); const j=window.BeleJam&&window.BeleJam.now&&window.BeleJam.now(); R(X+10,Y+16,2,3,"#2a2026"); R(X,Y,22,16,"#2a2026"); 
  const tvOn=window.BeleTV&&window.BeleTV.on; if((j&&j.playing)||tvOn){ for(let x=0;x<20;x++) for(let y=0;y<12;y++){ const v=Math.sin(x*.7+t*3)+Math.cos(y*.8-t*2); R(X+1+x,Y+2+y,1,1,v>1?"#ff5fa2":v>0?"#7fb8ff":v>-1?"#c48bff":"#2a1d50"); } for(let i=0;i<5;i++){ const h=2+Math.round((Math.sin(t*8+i*1.3)+1)*3); R(X+3+i*4,Y+14-h,2,h,"#ffe066"); } if(Math.floor(t*1.5)%3===0) txt("♪",X+18,Y-2,"#ffc6df",7); }
  else { R(X+1,Y+2,20,12,"#1a1030"); for(let k=0;k<12;k+=2) R(X+1,Y+2+k,20,1,"#241545"); const gl=Math.floor(t*2)%9===0?1:0; glyph3("M",X+3+gl,Y+5,"#ff5fa2"); glyph3("T",X+9+gl,Y+5,"#ff5fa2"); glyph3("V",X+13+gl,Y+5,"#ff5fa2"); glyph3("M",X+2+gl,Y+4,"#ffffff"); glyph3("T",X+8+gl,Y+4,"#ffffff"); glyph3("V",X+12+gl,Y+4,"#ffffff"); for(let b=0;b<5;b++){ const hh=1+Math.round((Math.sin(t*5+b*1.3)+1)*1.2); R(X+3+b*3,Y+13-hh,2,hh,["#ff5fa2","#7fb8ff","#ffd84d","#8fe3a0","#c48bff"][b]); } R(X+2,Y+3,3,1,"#ffffff33"); } R(X+19,Y+14,2,1,(j&&j.playing)||tvOn?"#7fe3a0":"#ff5a5a"); }
function drawHome(){ const H=window.BeleHome||{}, t=st.t;
  /* molduras de foto: 2 rosa + 2 vermelhas */ { const X=62,Y=36; const ph=H.photos||[]; const fc=["#ff8fc0","#d92031","#ff8fc0","#d92031"], fd=["#d9609a","#9a1422","#d9609a","#9a1422"], fl=["#ffc2dc","#ff6a78","#ffc2dc","#ff6a78"];
    [0,1,2,3].forEach(i=>{ const px=X+Math.round(i*8.4), py=Y+(i%2?1:0); R(px+1,py+1,7,10,"rgba(0,0,0,.28)"); R(px,py,7,10,fc[i]); R(px,py,7,1,fl[i]); R(px,py+9,7,1,fd[i]); R(px+6,py,1,10,fd[i]);
      const im=ph[i]; if(im&&im.complete&&im.naturalWidth){ try{ ctx.drawImage(im,px+1,py+1,5,8); }catch(e){ R(px+1,py+1,5,8,"#ffd9ea"); } } else { R(px+1,py+1,5,8,["#ffe0ee","#ffd0d6","#f6e6ff","#ffe9c8"][i]); R(px+2,py+5,3,3,fd[i]); R(px+3,py+3,1,1,fd[i]); }
      R(px+3,py-1,1,1,"#caa07a"); }); }
  /* estações */ const d=new Date(), mo=d.getMonth(), dd=d.getDate();
  if(mo===11){ const X=64,Y=82; for(let r=0;r<5;r++){ const w=3+r*2; R(X+6-Math.floor(w/2),Y+r*3,w,3,"#2f8a4a"); } R(X+5,Y+15,2,3,"#6b4a3a"); R(X+5,Y-2,2,2,"#ffe066"); [[4,5],[8,8],[3,10],[9,12],[6,7]].forEach(([a,b],i)=>R(X+a,Y+b,1,1,(Math.floor(t*3)+i)%3?["#ff5a5a","#ffe066","#7fb8ff"][i%3]:"#2f8a4a"));
    for(let x=0;x<LW;x+=3){ const y=1+Math.round(Math.sin(x/12)*1); R(x,y,3,1,["#e23b3b","#2f8a4a","#ffd84d"][Math.floor(x/3)%3]); } }
  if(mo===9){ const X=150,Y=104; const hr=d.getHours(); if(hr>=19||hr<6){ const bx=12+((t*8)%46), by=24+Math.round(Math.sin(t*4)*4); R(bx,by,5,1,"#111"); R(bx+2,by-1,1,1,"#111"); } }
  if(mo===5){ for(let i=0;i<20;i++){ const x=i*10+2, c=["#ff5a5a","#ffd84d","#7fb8ff","#7fe3a0","#ff8fc0"][i%5]; for(let k=0;k<4;k++) R(x+k,4+k,7-2*k,1,c); } for(let x=0;x<LW;x++) R(x,3+Math.round(Math.sin(x/10)),1,1,"#caa07a"); }
  if((mo===1&&dd===14)||(mo===5&&dd===12)){ if(Math.random()<.02) st.parts.push({x:20+Math.random()*160,y:100,text:"♥",color:"#ff5fa2",life:2.4,vy:-10,kind:"icon"}); }
}

/* ===== árvore de natal (dentro da casinha) ===== */
let TREE=null;
function buildTree(){ const c=document.createElement("canvas"); c.width=40; c.height=74; const q=c.getContext("2d"); const P=(x,y,w,h,col)=>{ q.fillStyle=col; q.fillRect(x,y,w,h); };
  const CX=20, GR=["#5ad070","#2f9a4c","#1f7a3e","#136232"], OUT="#0a3a20";
  P(CX-2,66,5,5,"#6a3a1e"); P(CX-2,66,1,5,"#8a5230"); P(CX+2,66,1,5,"#4a2812");
  const T=[[12,27,6],[21,39,9],[32,53,12],[44,67,15]];
  T.forEach(([top,bot,hw])=>{ for(let y=top;y<=bot;y++){ const fr=(y-top)/(bot-top), h=fr*hw+1.5; const e=bot-((Math.floor((CX)/1)%2)?0:0);
      for(let x=Math.ceil(CX-h);x<=Math.floor(CX+h);x++){ const sx=(x-CX)/h; if(y>bot-((x+y)%4<2?0:1)) continue;
        let k=sx<-.5?0:sx<-.05?1:sx<.45?2:3; if((x*3+y*5)%7===0) k=Math.min(3,k+1); if((x+y*2)%11===0) k=Math.max(0,k-1);
        let col=GR[k]; if(Math.abs(sx)>.93||y>=bot-1) col=OUT; else if(y===top) col="#7ddc86"; P(x,y,1,1,col); } } });
  /* festão rosa e vermelho */
  const sw=(top,bot,hw,fr,dip,ph)=>{ const v=top+fr*(bot-top), h1=fr*hw+1.5; for(let x=-Math.floor(h1)+1;x<=Math.floor(h1)-1;x++){ const sx=x/h1, y=Math.round(v+dip*(1-sx*sx)); const a=Math.floor((x+ph+30)/3)%2===0; P(CX+x,y-1,1,1,a?"#ffc0de":"#ff8a8a"); P(CX+x,y,1,1,a?"#ff6fae":"#e0303a"); P(CX+x,y+1,1,1,a?"#c2307a":"#8a1a22"); } };
  sw(...T[0],.55,2,0); sw(...T[1],.45,3,1); sw(...T[2],.36,4,0); sw(...T[2],.8,4,2); sw(...T[3],.3,5,1); sw(...T[3],.7,5,0);
  /* bolas */
  const B={p:["#ff6fae","#ffc0de","#b02a70"],r:["#e0303a","#ff8a8a","#7a1018"],g:["#ffd24a","#fff6b0","#b8860b"]};
  [[-2,22,"r"],[3,23,"p"],[0,17,"g"],[-5,34,"g"],[5,35,"r"],[0,29,"p"],[-8,46,"p"],[7,47,"g"],[0,41,"r"],[-3,56,"r"],[4,57,"p"],[-11,60,"g"],[10,61,"r"],[-7,52,"r"],[8,52,"p"]].forEach(([dx,y,k])=>{ const x=CX+dx, b=B[k]; P(x-1,y,3,3,b[0]); P(x-1,y,1,1,b[1]); P(x+1,y+2,1,1,b[2]); P(x,y-1,1,1,"#ffd24a"); });
  /* presentes */
  P(5,66,9,6,"#ff6fae"); P(5,66,2,6,"#ffa8cf"); P(5,71,9,1,"#c2307a"); P(9,66,1,6,"#ffd24a"); P(5,68,9,1,"#ffd24a"); P(7,64,2,2,"#ffd24a"); P(10,64,2,2,"#ffd24a");
  P(28,65,9,7,"#d02838"); P(28,65,2,7,"#ff6a6a"); P(28,71,9,1,"#8a1a22"); P(32,65,1,7,"#fff3a0"); P(28,68,9,1,"#fff3a0"); P(30,63,2,2,"#fff3a0"); P(33,63,2,2,"#fff3a0");
  TREE=c; }
function drawTree(){ const m=new Date().getMonth(); if(!(m===10||m===11||m===0)||deco.xmas===false) return; if(!TREE) buildTree();
  const X0=40, Y0=31, t=st.t; shd(X0+8,Y0+70,26,.3); ctx.drawImage(TREE,X0,Y0);
  const cx=X0+20, cy=Y0+4, p=.5+.5*Math.sin(t*3.2);
  const g=ctx.createRadialGradient(cx,cy,1,cx,cy,16); g.addColorStop(0,"rgba(255,226,120,"+(.5+.3*p)+")"); g.addColorStop(1,"rgba(255,200,80,0)"); ctx.save(); ctx.globalCompositeOperation="lighter"; ctx.fillStyle=g; ctx.fillRect(cx-18,cy-18,36,36); ctx.restore();
  ["....y....","....y....","...yyy...","yyyyyyyyy",".yyyyyyy.","..yyyyy..","..yyyyy..",".yyy.yyy.",".yy...yy."].forEach((r,j)=>[...r].forEach((c,i)=>{ if(c==="y") R(cx-4+i,cy-4+j,1,1,(i+j<5)?"#fff6b0":(i+j>10?"#e8a820":"#ffd24a")); }));
  const L=Math.round(4+3*p); R(cx-L,cy,L*2+1,1,"rgba(255,246,176,.8)"); R(cx,cy-L,1,L*2+1,"rgba(255,246,176,.8)");
  for(let i=0;i<5;i++){ const k=Math.floor(t*2.2+i*1.7)%9; if(k<3){ const xs=[-5,3,-9,8,0][i], ys=[18,24,36,38,50][i]; R(X0+20+xs,Y0+ys,1,1,"#fff"); R(X0+19+xs,Y0+ys,3,1,"rgba(255,255,255,.7)"); R(X0+20+xs,Y0+ys-1,1,3,"rgba(255,255,255,.7)"); } } }

function drawXmasLights(){ const m=new Date().getMonth(); if(!(m===10||m===11||m===0)||deco.xmas===false) return; const t=st.t, I=deco.items||{};
  const C=["#ff6fae","#e0303a","#ffd24a","#fff6b0"];
  const bulb=(x,y,i)=>{ const b=.5+.5*Math.sin(t*3.1+i*1.9), on=b>.12, c=C[i%4]; R(x,y,2,2,on?c:"#4a3340"); if(on){ R(x,y,1,1,"#ffffff"); ctx.fillStyle="rgba(255,214,110,"+(.07+.12*b)+")"; ctx.fillRect(x-2,y-1,5,5); ctx.fillStyle="rgba(255,236,160,"+(.08+.1*b)+")"; ctx.fillRect(x-1,y,3,3); } };
  /* varal no topo da sala (se não houver o varal comprado) */
  if(!I.luzes){ let n=0; for(let x=0;x<LW;x++){ const y=3+Math.round(Math.sin(x/LW*Math.PI*5)*2+2); R(x,y,1,1,"#2a3a2a"); if(x%8===3){ bulb(x,y+1,n++); } } }
  /* pisca-pisca na árvore */
  const X0=40,Y0=31; [[-5,22],[4,24],[-1,18],[-6,35],[6,36],[0,30],[-9,47],[8,48],[-1,42],[-4,57],[5,58],[-12,61],[11,62],[-8,53],[9,53],[-3,26],[2,40],[-7,41],[7,43],[0,50]].forEach(([dx,y],i)=>bulb(X0+20+dx,Y0+y,i)); }
function drawDecor(){ const I=deco.items||{}, t=st.t; drawHome(); drawTV(); drawTree(); drawXmasLights();
  if(I.estrelas){ [[72,6],[90,10],[112,4],[160,8],[176,5],[66,30],[104,40]].forEach(([x,y],i)=>{ const on=(Math.sin(t*2+i*1.7)+1)/2; R(x,y,1,1,on>.5?"#fff6b0":"#a89a5a"); if(on>.75){ R(x-1,y,1,1,"#fff6b0"); R(x+1,y,1,1,"#fff6b0"); R(x,y-1,1,1,"#fff6b0"); R(x,y+1,1,1,"#fff6b0"); } }); if(st.shoot>0){ const k=1-st.shoot; R(Math.round(70+k*100),Math.round(4+k*16),3,1,"#fff"); R(Math.round(66+k*100),Math.round(3+k*16),3,1,"#fff6b099"); } }
  if(I.luzes){ const warm=!st.lightMode; const cs=st.lightMode===1?["#ff5fa2","#ff5fa2","#ffb3d4"]:st.lightMode===2?["#8fd6ff","#fff7ee","#8fd6ff"]:["#fff0b0","#ffd978","#ffe9a6"]; for(let x=0;x<LW;x+=2){ const y=3+Math.round(Math.sin(x/LW*Math.PI*4)*1.5+1.5); R(x,y,2,1,"#3b2a33"); if(x%10===0){ const i=x/10, base=cs[i%cs.length]; if(warm){ const b=.5+.5*Math.sin(t*2.4+i*1.9)*Math.sin(t*.9+i*.7+1); const on=b>.28; R(x,y+1,2,3,on?shade(base,(b-.6)*.5):shade(base,-.62)); if(on){ R(x-2,y,6,6,`rgba(255,214,110,${.05+.1*b})`); R(x-1,y+1,4,4,`rgba(255,226,140,${.07+.1*b})`); R(x,y+1,1,1,"#fffbe6"); } } else { const on=Math.floor(t*3+i)%3!==0; R(x,y+1,2,3,on?base:shade(base,-.5)); } } } }
  if(I.quadro&&I.quadro!=="lua"){ const X=72,Y=14; R(X,Y,18,15,"#caa07a"); R(X+1,Y+1,16,13,"#8a6a4a"); const a=I.quadro;
    if(a==="lua"){ R(X+2,Y+2,14,11,"#1b1f3d"); R(X+10,Y+4,4,4,"#fff6c8"); R(X+11,Y+4,3,3,"#1b1f3d"); R(X+4,Y+5,1,1,"#fff"); R(X+7,Y+9,1,1,"#fff"); R(X+5,Y+10,1,1,"#fff"); }
    else if(a==="foto"){ R(X+2,Y+2,14,11,"#fff4e8"); const im=deco._img; if(im&&im.complete&&im.naturalWidth){ try{ ctx.drawImage(im,X+2,Y+2,14,11); }catch(e){} } else { R(X+5,Y+5,8,6,"#ffb3d4"); R(X+7,Y+4,2,2,"#ffd0e4"); } }
    else if(a==="nos"){ R(X+2,Y+2,14,11,"#ffe6f1"); R(X+5,Y+5,3,3,"#3a1a10"); R(X+5,Y+8,3,4,"#2f6b50"); R(X+10,Y+5,3,3,"#5c3a28"); R(X+10,Y+8,3,4,"#e8e2da"); R(X+8,Y+4,2,2,"#ff5fa2"); }
    else if(a==="arco"){ R(X+2,Y+2,14,11,"#dff3ff"); ["#ff5a5a","#ffae6b","#ffe27a","#8fe3a0","#7fb8ff","#b98cff"].forEach((c,i)=>R(X+3,Y+4+i,12,1,c)); }
    else { R(X+2,Y+2,14,11,"#fff4e8"); const H=[".xx.xx.","xxxxxxx",".xxxxx.","..xxx..","...x..."]; H.forEach((r,y)=>[...r].forEach((c,x)=>{ if(c==="x") R(X+5+x,Y+4+y,1,1,"#ff5fa2"); })); } }
  if(I.relogio){ const X=94,Y=30; R(X,Y+1,11,9,"#fff4e8"); R(X+1,Y,9,11,"#fff4e8"); R(X+5,Y+5,1,1,"#2a1622"); const d=new Date(); const hA=((d.getHours()%12)+d.getMinutes()/60)/12*Math.PI*2, mA=d.getMinutes()/60*Math.PI*2; for(let k=1;k<=3;k++) R(X+5+Math.round(Math.sin(mA)*k),Y+5-Math.round(Math.cos(mA)*k),1,1,"#2a1622"); for(let k=1;k<=2;k++) R(X+5+Math.round(Math.sin(hA)*k),Y+5-Math.round(Math.cos(hA)*k),1,1,"#d6336c"); R(X+5,Y+1,1,1,"#ff5fa2"); }
  if(I.disco||st.disco>0){ const X=100,Y=0; R(X+3,Y,1,8,"#888"); const cs=["#e9e9f2","#b8b8c8","#8fd6ff","#ffffff"]; for(let y=0;y<7;y++) for(let x=0;x<7;x++){ if((x-3)**2+(y-3)**2>11) continue; R(X+x,Y+8+y,1,1,cs[(x+y+Math.floor(t*4))%cs.length]); } if(st.disco>0){ for(let i=0;i<14;i++){ const a=t*1.5+i*.9; R(Math.round(100+Math.cos(a)*(40+i*5)),Math.round(60+Math.sin(a*1.3)*30),2,2,["#ff5fa2","#7fb8ff","#ffd84d","#8fe3a0"][i%4]); } } }
  if(I.flores){ const X=44,Y=55; R(X,Y,6,8,"#7fb8ff"); R(X+1,Y+1,4,1,"#bcd9ff"); R(X+2,Y-5,1,5,"#3f8a5d"); R(X+4,Y-4,1,4,"#3f8a5d"); R(X,Y-4,1,4,"#3f8a5d"); [[X+1,Y-7,"#ff5fa2"],[X+4,Y-6,"#ffd84d"],[X-1,Y-6,"#ff8fc0"]].forEach(([a,b,c])=>{ R(a,b,3,2,c); R(a+1,b-1,1,1,c); R(a+1,b,1,1,"#fff6b0"); }); }
  if(I.urso){ const X=166,Y=100, j=st.bear>0?-Math.round(Math.abs(Math.sin(t*12))*2):0; R(X,Y+j,9,7,"#b9875a"); R(X+1,Y-5+j,7,6,"#b9875a"); R(X,Y-6+j,2,2,"#b9875a"); R(X+7,Y-6+j,2,2,"#b9875a"); R(X+3,Y-3+j,1,1,"#2a1622"); R(X+5,Y-3+j,1,1,"#2a1622"); R(X+3,Y-1+j,3,1,"#e8c8a8"); R(X+2,Y+1+j,5,3,"#e8c8a8"); R(X+1,Y-2+j,1,1,"#ff8fc0"); }
  if(I.gato){ const X=133,Y=79, sl=st.cat>0?0:1; R(X,Y+2,12,4,"#2a2026"); R(X+9,Y-1,5,5,"#2a2026"); R(X+9,Y-2,1,1,"#2a2026"); R(X+13,Y-2,1,1,"#2a2026"); R(X-3,Y+3,4,1,"#2a2026"); R(X+2,Y+3,6,2,"#f2f2f2"); if(sl){ R(X+10,Y+1,1,1,"#666"); R(X+12,Y+1,1,1,"#666"); if(Math.floor(t)%3===0) txt("z",X+15,Y-3,"#c9d6ff",6); } else { R(X+10,Y+1,1,1,"#ffd84d"); R(X+12,Y+1,1,1,"#ffd84d"); } }
}

/* ---------- itens premium desenhados na casinha (clica e abre a tela) ---------- */
function drawPrem(){ const P=deco.prem||{}, D=deco.pdata||{}, t=st.t;
  if(P.liv){ const X=18,Y=68; R(X,Y+11,25,2,"#6b3f35"); R(X-1,Y+13,27,1,"#3e231d"); const bk=["#ff5fa2","#7fb8ff","#ffd84d","#8fe3a0","#c48bff","#ff8a3d","#f6d7e2","#5c6fa8"]; let x=X+1; for(let i=0;i<8;i++){ const h=7+((i*5)%4), w=2+(i%2); const lean=(i===5&&Math.floor(t/3)%4===0)?1:0; R(x+lean,Y+11-h,w,h,bk[i]); R(x+lean,Y+11-h,w,1,shade(bk[i],.35)); x+=w; } if(Math.floor(t*2)%9===0) R(X+22,Y+2,1,1,"#fff6b0"); }
  if(P.neon){ const N=D.neon||{text:"BELE",color:"#ff5fa2"}, X=120,Y=50,W=36,H=13; const fl=(N.anim==="flicker")?(Math.sin(t*23)*Math.sin(t*7.3)>-.55?1:.35):(N.anim==="pulse"?.75+.25*Math.sin(t*3):1);
    R(X,Y,W,H,"#140a10"); R(X,Y,W,1,"#3a2430"); R(X,Y+H-1,W,1,"#3a2430"); R(X,Y,1,H,"#3a2430"); R(X+W-1,Y,1,H,"#3a2430");
    ctx.save(); ctx.beginPath(); ctx.rect(X+1,Y+1,W-2,H-2); ctx.clip(); ctx.font='7px "Pixelify Sans", monospace'; ctx.textAlign="left"; const tx=(N.text||"BELE").slice(0,18); const tw_=ctx.measureText(tx).width; let px=X+(W-tw_)/2; if(tw_>W-4) px=X+W-((t*14)%(tw_+W)); ctx.globalAlpha=fl; ctx.shadowColor=N.color||"#ff5fa2"; ctx.shadowBlur=7; ctx.fillStyle=N.color||"#ff5fa2"; ctx.fillText(tx,px,Y+9); ctx.fillText(tx,px,Y+9); ctx.shadowBlur=0; ctx.fillStyle="#fff"; ctx.globalAlpha=fl*.55; ctx.fillText(tx,px,Y+9); ctx.restore(); ctx.globalAlpha=1;
    const g=ctx.createRadialGradient(X+W/2,Y+H/2,2,X+W/2,Y+H/2,34); const rc=hexRgb(N.color||"#ff5fa2"); g.addColorStop(0,`rgba(${rc[0]},${rc[1]},${rc[2]},${.28*fl})`); g.addColorStop(1,`rgba(${rc[0]},${rc[1]},${rc[2]},0)`); ctx.fillStyle=g; ctx.fillRect(X-30,Y-26,W+60,H+52); }
  if(P.bat){ const X=146,Y=106, hit=(st.batHit||0)>0; const sq=hit?1:0; R(X+2,Y+20,2,3,"#444"); R(X+20,Y+20,2,3,"#444");
    R(X+7,Y+9,10,12,"#e8e2da"); R(X+7,Y+9,10,1,"#fff"); R(X+9,Y+12,6,6,"#ff5fa2"); R(X+10,Y+13,4,4,"#d6336c"); R(X+8,Y+21,2,2,"#aaa"); R(X+14,Y+21,2,2,"#aaa");
    R(X+1,Y+8-sq,7,4,"#ff5fa2"); R(X+1,Y+8-sq,7,1,"#ffb3d4"); R(X+16,Y+8,7,4,"#ff5fa2"); R(X+16,Y+8,7,1,"#ffb3d4");
    R(X+11,Y,1,10,"#888"); R(X+5,Y-1,14,2,"#ffd166"); R(X+6,Y-2,12,1,"#ffe9a0");
    R(X-2,Y+3,1,18,"#888"); R(X-5,Y+2,9,1,"#ffd166"); R(X+25,Y+6,1,15,"#888"); R(X+22,Y+5,7,1,"#ffd166");
    if(hit){ txt("✦",X+11,Y-3,"#fff",7); } }
  if(P.acq){ const X=18,Y=104,W=26,H=22, fish=D.fish||[]; R(X-1,Y-1,W+2,H+2,"#cfe6ee"); R(X,Y,W,H,"#0e3a52"); const wg=ctx.createLinearGradient(0,Y,0,Y+H); wg.addColorStop(0,"#3a9fc4"); wg.addColorStop(1,"#0e4a66"); ctx.fillStyle=wg; ctx.fillRect(X,Y+2,W,H-2); R(X,Y+H-4,W,4,"#e8c88a"); for(let i=0;i<5;i++) R(X+2+i*5,Y+H-5+(i%2),2,1,"#caa86a");
    [[4,7],[18,9],[11,5]].forEach(([ax,ah],i)=>{ if(i>=Math.max(1,(D.alga||1))) return; for(let k=0;k<ah;k++) R(X+ax+Math.round(Math.sin(t*2+k*.6+i)*1),Y+H-5-k,1,1,"#2fae6a"); });
    fish.slice(0,5).forEach((f,i)=>{ const fx=X+3+((Math.sin(t*(.5+i*.13)+i*2)+1)/2)*(W-9), fy=Y+4+((Math.sin(t*.7+i*1.9)+1)/2)*(H-12), dir=Math.cos(t*(.5+i*.13)+i*2)>0?1:-1, c=f.c||"#ff8a3d"; const sz=Math.max(1,Math.round(f.z||1)); R(fx,fy,3+sz,2+sz,c); R(fx+(dir>0?-1:3+sz),fy+(sz>1?1:0),1,2,shade(c,-.25)); R(fx+(dir>0?2+sz:0),fy,1,1,"#fff"); });
    if(Math.floor(t*3)%4===0) R(X+6+((t*7)|0)%14,Y+3+((t*9)|0)%6,1,1,"rgba(255,255,255,.7)"); R(X-1,Y-1,W+2,1,"#e9f6fb"); }
  if(P.cin){ const X=62,Y=0; R(X,Y+1,32,6,"#f4efe8"); R(X,Y+1,32,1,"#fff"); R(X+1,Y+6,30,1,"#bdb5ab"); R(X-2,Y,2,8,"#a8285a"); R(X+32,Y,2,8,"#a8285a"); if(Math.floor(t*1.2)%6===0) R(X+14,Y+3,4,1,"#ff5fa2"); } }
function drawExtras(){ drawDecor(); if(deco.clean>Date.now()){ st.dogs.forEach(d=>{ if(Math.floor(st.t*3+d.x)%5===0) txt("✦",d.x+(d.k==="caca"?-8:8),d.y-14,"#c9f1ff",6); }); }
  if(deco.gift){ const X=20,Y=104,bb=Math.round(Math.abs(Math.sin(st.t*3))*2); R(X,Y-bb,14,11,"#ff5fa2"); R(X-1,Y-3-bb,16,4,"#ff8fc0"); R(X+6,Y-3-bb,2,14,"#ffe066"); R(X-1,Y-bb,16,2,"#ffe066"); R(X+3,Y-6-bb,3,3,"#ffe066"); R(X+8,Y-6-bb,3,3,"#ffe066"); if(Math.floor(st.t*2)%2===0) txt("!",X+7,Y-9-bb,"#fff",8); } }
function bath(){ st.dogs.forEach((d,i)=>{ d.mode="happy"; d.until=3; d.jump=.5; for(let k=0;k<14;k++) setTimeout(()=>st.parts.push({x:d.x+(Math.random()*20-10),y:d.y-8-Math.random()*8,text:"o",color:"#bfefff",life:1.4,vy:-12-Math.random()*8,kind:"icon"}),k*90); }); say(100,70,"banho!","#bfefff"); if(SOUND) setTimeout(()=>bark(600),300); }
function party(){ const cs=["#ff5fa2","#ffe066","#8fe3b0","#8fb3ff","#ffffff"]; for(let k=0;k<50;k++) setTimeout(()=>st.parts.push({x:Math.random()*LW,y:-4,text:"■",color:cs[k%cs.length],life:2.6,vy:30+Math.random()*30,vx:(Math.random()-.5)*20,kind:"icon"}),k*30); st.coupleBounce=2; st.disco=30; st.dogs.forEach(d=>{ d.mode="happy"; d.until=4; d.jump=.5; }); coupleAction("dancar",true); }
function setDeco(d){ const o=JSON.stringify(deco.outfit), od=JSON.stringify(deco.dogs); Object.assign(deco,d||{}); if(JSON.stringify(deco.outfit)!==o&&SPR.couple) coupleCanvas(); if(JSON.stringify(deco.dogs)!==od&&SPR.caca) build(); if(deco.photoUrl&&deco.photoUrl!==st._pu){ st._pu=deco.photoUrl; const im=new Image(); im.crossOrigin="anonymous"; im.src=deco.photoUrl; deco._img=im; } }
function drawAmbient(){ const g=ctx.createRadialGradient(LW/2,LH*.55,LH*.35,LW/2,LH*.55,LW*.62); g.addColorStop(0,"rgba(10,4,12,0)"); g.addColorStop(1,"rgba(10,4,12,.34)"); ctx.fillStyle=g; ctx.fillRect(0,0,LW,LH); }
function drawBoo(){ return; }
function _drawBoo0(){ const b=st.boo; if(b.vis<=0) return; ctx.globalAlpha=b.vis; let x=b.x,y=b.y+Math.sin(st.t*3)*2; if(b.mode==="dance") x+=Math.sin(st.t*12)*4; ctx.drawImage(SPR.ghost,Math.round(x-7),Math.round(y-8)); if(b.flower>0){ R(x+7,y,1,5,"#3f8a5d"); R(x+6,y-2,3,2,"#ff5fa2"); R(x+7,y-3,1,1,"#ffd166"); } ctx.globalAlpha=1; }
function txt(s,x,y,c,size){ ctx.font=`${size||8}px "Pixelify Sans", monospace`; ctx.textAlign="center"; ctx.fillStyle="#0a0608"; ctx.fillText(s,x+.5,y+.5); ctx.fillStyle=c; ctx.fillText(s,x,y); }
function drawParts(){ st.parts.forEach(p=>{ const life=Math.max(0,p.life); const a=Math.min(1,life*2.2); const age=(p.max||1.6)-life; const pop=age<.14?EZ.back(Math.min(1,age/.14)):1; ctx.globalAlpha=a; const sz=(p.kind==="text"?8:9)*(0.55+.45*pop); if(p.kind==="text") txt(p.text,p.x,p.y,p.color,sz); else txt(p.text,p.x,p.y,p.color,sz); ctx.globalAlpha=1; }); }

function frame(ts){
  raf=requestAnimationFrame(frame);
  const dt=Math.min(.05,(ts-last)/1000||0); last=ts; st.t+=dt;
  update(dt);
  ctx.setTransform(SC,0,0,SC,0,0); ctx.imageSmoothingEnabled=false;
  if(st.shake>0){ ctx.translate(Math.round((Math.random()-.5)*4),Math.round((Math.random()-.5)*3)); }
  drawRoom(); drawBowls(); drawWindow(); drawFlag(); drawHook(); drawShelf(); drawDoodles(); drawLamp(); if(!(window.BeleVida&&window.BeleVida.hideGuitar())) drawGuitar(); drawPlant(); drawTable(); drawGamer(); drawPuff(); if(!(window.BeleVida&&window.BeleVida.draw(ctx,SC))) drawCouple(); houseBack(); drawMess(); drawDogs(); houseFront(); drawExtras(); drawPrem(); drawGlow(); drawAmbient(); drawParts();
}
function update(dt){
  st.mess.forEach(m=>m.life-=dt); st.mess=st.mess.filter(m=>m.life>0); st.eating=Math.max(0,st.eating-dt); st.food=Math.min(1,(st.food==null?1:st.food)+dt*.012);
  stepTw(dt); st.flash2=Math.max(0,(st.flash2||0)-dt*2);
  st.drops.forEach(d=>{ d.y+=d.v*dt; d.x-=d.v*dt*.18; if(d.y>46){ d.y=-3; d.x=Math.random()*50; } if(d.x<-2) d.x=46; });
  if(Math.random()<dt*.03) { st.flash=1; }
  st.flash=Math.max(0,st.flash-dt*3); st.batHit=Math.max(0,(st.batHit||0)-dt); st.shoot=Math.max(0,(st.shoot||0)-dt); st.disco=Math.max(0,(st.disco||0)-dt); st.cat=Math.max(0,(st.cat||0)-dt); st.bear=Math.max(0,(st.bear||0)-dt); st.flagWave=Math.max(0,st.flagWave-dt); st.shake=Math.max(0,st.shake-dt); st.puff=Math.max(0,st.puff-dt); st.coupleBounce=Math.max(0,st.coupleBounce-dt);
  st.doodles.forEach(d=>d.life-=dt*.25); st.doodles=st.doodles.filter(d=>d.life>0);
  st.parts.forEach(p=>{ if(!p.max) p.max=p.life; p.vy*=Math.pow(.35,dt); p.vx=(p.vx||0)*Math.pow(.5,dt); p.y+=p.vy*dt; p.x+=p.vx*dt; p.life-=dt; }); st.parts=st.parts.filter(p=>p.life>0);
  st.dogs.forEach(d=>{
    d.until-=dt; d.dance=Math.max(0,(d.dance||0)-dt); d.shake=Math.max(0,(d.shake||0)-dt); if(d.mode==="sleep"&&Math.random()<dt*.7) st.parts.push({x:d.x+7,y:d.y-14,text:"z",color:"#c9d6ff",life:1.8,vy:-8,kind:"icon"});
    /* pulo com mola: agacha (antecipação) → sobe esticando → cai e amassa */
    if(d.jump>0&&!d.air&&d.ant==null){ d.ant=.09; d.jump=0; }
    if(d.ant!=null){ d.ant-=dt; d.sq=.6; if(d.ant<=0){ d.ant=null; d.air=true; d.vy=-78; d.z=0; } }
    if(d.air){ d.vy+=300*dt; d.z+=d.vy*dt; d.sq=Math.max(-.7,Math.min(-.2,d.vy/-110)); if(d.z>=0){ d.z=0; d.air=false; d.sq=.9; } }
    else if(d.ant==null) d.sq=(d.sq||0)*Math.max(0,1-dt*14);
    if(d.target!=null){ d.mode="run"; d.dir=d.target>d.x?1:-1; d.x+=d.dir*38*dt; if(Math.abs(d.target-d.x)<3){ d.target=null; if(d.onArr){ const f=d.onArr; d.onArr=null; d.mode="happy"; d.until=2; f(); } else { d.mode=d.sleepHouse?"sleep":"happy"; d.until=d.sleepHouse?9:2; } } return; }
    if(d.mode==="walk"){ d.x+=d.dir*12*dt; if(d.x<14){ d.x=14; d.dir=1; } if(d.x>190){ d.x=190; d.dir=-1; } }
    if(d.until<=0){ d.sleepHouse=false; const r=Math.random(); d.mode=r<.5?"walk":r<.8?"sit":"sleep"; if(d.mode==="sleep"&&deco.items&&deco.items.casinha&&!st.dogs.some(o=>o!==d&&o.sleepHouse)){ d.sleepHouse=true; d.target=186; d.mode="walk"; } if(d.mode==="walk"&&Math.random()<.4) d.dir*=-1; d.until=2+Math.random()*5; }
  });
  const b=st.boo; b.until-=dt;
  if(b.tx!=null){ b.x+=(b.tx-b.x)*dt*2.2; b.y+=(b.ty-b.y)*dt*2.2; if(Math.abs(b.tx-b.x)<1&&Math.abs(b.ty-b.y)<1){ b.tx=null; if(b.onArrive){ const f=b.onArrive; b.onArrive=null; f(); } } }
  if(b.mode==="hide"){ b.vis=Math.max(0,b.vis-dt*1.5); } else if(b.vis<1) b.vis=Math.min(1,b.vis+dt*1.5);
  if(b.mode==="dance"&&b.until<=0) b.mode="float";
  b.flower=Math.max(0,b.flower-dt*.2);
  if(b.mode==="float" && b.tx==null && b.until<=0){ b.tx=30+Math.random()*140; b.ty=24+Math.random()*30; b.until=5+Math.random()*5; }
}

/* ---------- interações ---------- */
const hits=[
  {name:"tree", test:(x,y)=>{ const m=new Date().getMonth(); return (m===10||m===11||m===0)&&deco.xmas!==false&&x>38&&x<70&&y>32&&y<106; }},
  {name:"p_liv", test:(x,y)=>deco.prem&&deco.prem.liv&&x>16&&x<44&&y>64&&y<82},
  {name:"p_neon", test:(x,y)=>deco.prem&&deco.prem.neon&&x>118&&x<158&&y>48&&y<65},
  {name:"p_bat", test:(x,y)=>deco.prem&&deco.prem.bat&&x>140&&x<176&&y>102&&y<130},
  {name:"p_acq", test:(x,y)=>deco.prem&&deco.prem.acq&&x>15&&x<46&&y>100&&y<128},
  {name:"p_cin", test:(x,y)=>deco.prem&&deco.prem.cin&&x>58&&x<98&&y>=0&&y<14},
  {name:"casinha", test:(x,y)=>deco.items&&deco.items.casinha&&x>170&&x<202&&y>100&&y<128},
  {name:"gift", test:(x,y)=>deco.gift&&x>16&&x<38&&y>92&&y<118},
  {name:"tv", test:(x,y)=>x>4&&x<30&&y>64&&y<87},
  {name:"mural", test:(x,y)=>x>60&&x<94&&y>33&&y<50},
  {name:"gato", test:(x,y)=>deco.items&&deco.items.gato&&x>128&&x<150&&y>74&&y<88},
  {name:"urso", test:(x,y)=>deco.items&&deco.items.urso&&x>163&&x<178&&y>92&&y<110},
  {name:"disco", test:(x,y)=>deco.items&&deco.items.disco&&x>94&&x<110&&y>4&&y<18},
  {name:"relogio", test:(x,y)=>deco.items&&deco.items.relogio&&x>92&&x<107&&y>28&&y<43},
  {name:"quadro", test:(x,y)=>deco.items&&deco.items.quadro&&x>70&&x<92&&y>12&&y<31},
  {name:"flores", test:(x,y)=>deco.items&&deco.items.flores&&x>40&&x<52&&y>46&&y<64},
  {name:"luzes", test:(x,y)=>deco.items&&deco.items.luzes&&y<9},
  {name:"estrelas", test:(x,y)=>deco.items&&deco.items.estrelas&&y<14&&x>60&&x<185},
  {name:"couple2", test:(x,y)=>{ const X=coupleX(); return deco.pos!=="centro"&&x>X+2&&x<X+42&&y>68&&y<136; }},
  {name:"dog", test:(x,y)=>st.dogs.find(d=>x>d.x-11&&x<d.x+11&&y>d.y-16&&y<d.y+2)},
  {name:"shelf", test:(x,y)=>x>92&&x<119&&y>14&&y<33},
  {name:"bowls", test:(x,y)=>x>36&&x<58&&y>114&&y<125},
  {name:"couple", test:(x,y)=>{ const X=coupleX(); return x>X+2&&x<X+42&&y>68&&y<136; }},
  {name:"mugs", test:(x,y)=>x>28&&x<36&&y>80&&y<88},
  {name:"markers", test:(x,y)=>x>36&&x<40&&y>80&&y<88},
  {name:"puff", test:(x,y)=>x>128&&x<152&&y>60&&y<100},
  {name:"plant", test:(x,y)=>x>50&&x<70&&y>56&&y<100},
  {name:"guitar", test:(x,y)=>x>160&&x<178&&y>16&&y<70},
  {name:"lamp", test:(x,y)=>x>174&&x<196&&y>26&&y<100},
  {name:"hat", test:(x,y)=>!st.hatOn&&x>70&&x<90&&y>58&&y<74},
  {name:"flag", test:(x,y)=>x>124&&x<154&&y>12&&y<36},
  {name:"window", test:(x,y)=>x>6&&x<64&&y>8&&y<66},
];
function onTap(e){
  ac();
  const r=cv.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width*LW, y=(e.clientY-r.top)/r.height*LH;
  for(const h of hits){ const v=h.test(x,y); if(v){ act(h.name,v,x,y); return; } }
}
function act(name,v,x,y,remote){
  if(name==="tree"){ if(!remote) window.dispatchEvent(new CustomEvent("bele-tree")); return; }
  if(!remote) window.dispatchEvent(new CustomEvent("bele-act",{detail:{name,x,y}}));
  if(remote&&(name==="dog"||name==="gift")) return;
  if(name.startsWith("p_")){ if(remote) return; if(name==="p_bat") st.batHit=.25; window.dispatchEvent(new CustomEvent("bele-prem",{detail:name.slice(2)})); return; }
  if(name==="casinha"){ st.dogs.forEach(d=>{ if(d.mode!=="sleep"){ d.sleepHouse=true; d.target=186; } }); say(186,98,"cama das duas ♥","#ffc6df"); return; }
  if(name==="gift"){ window.dispatchEvent(new CustomEvent("bele-gift")); return; }
  if(!remote&&(name==="dog"||name==="guitar"||name==="plant")) window.dispatchEvent(new CustomEvent("bele-earn",{detail:name}));
  if(name==="dog"){ window.dispatchEvent(new CustomEvent("bele-dog",{detail:v.k})); say(v.x,v.y-18,v.name,"#ffc6df"); if(SOUND) bark(v.k==="caca"?520:680); v.mode="happy"; v.until=2; return; }
  if(name==="dogOld"){ const d=v; const r=Math.floor(Math.random()*5);
    say(d.x,d.y-18,d.name,"#ffc6df");
    if(r===0){ d.mode="happy"; d.until=2; setTimeout(()=>say(d.x,d.y-10,"au au!","#fff"),250); if(SOUND) bark(d.k==="caca"?520:680); }
    else if(r===1){ d.jump=.5; d.mode="happy"; d.until=1.5; if(SOUND) bark(d.k==="caca"?520:680); }
    else if(r===2){ d.mode="sleep"; d.until=6; }
    else if(r===3){ burst(d.x,d.y-12,"♥",4); d.mode="happy"; d.until=2.5; }
    else { d.target=d.x<100?170:30; if(SOUND) bark(d.k==="caca"?520:680); }
    return; }
  if(name==="shelf"){ st.cand=1; say(106,20,"📚","#ffe6f1"); burst(106,24,"✦",4,"#ffd84d"); if(!remote) window.dispatchEvent(new CustomEvent("bele-estante")); return; }
  if(name==="bowls"){ if(!remote) dogAction("ambos","comer"); return; }
  if(name==="boo"){ window.dispatchEvent(new CustomEvent("bele-boo")); return; }
  if(name==="fridge"||name==="mail"||name==="mural"){ if(!remote) window.dispatchEvent(new CustomEvent("bele-"+name)); return; }
  if(name==="tv"){ if(!remote) window.dispatchEvent(new CustomEvent("bele-tv")); return; }
  if(name==="gato"){ st.cat=3; say(140,70,"miau ♥","#fff"); if(SOUND) meow(); burst(140,78,"♥",3); return; }
  if(name==="urso"){ st.bear=1.2; burst(170,96,"♥",5); say(170,86,"abraço!","#ffc6df"); return; }
  if(name==="disco"){ st.disco=5; say(103,26,"🪩 dança!","#fff"); st.coupleBounce=3; st.dogs.forEach(d=>{ d.mode="happy"; d.until=3; d.jump=.5; }); return; }
  if(name==="relogio"){ const d=new Date(); say(100,50,d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),"#ffe6f1"); return; }
  if(name==="quadro"){ if(deco.items.quadro==="foto"&&!remote){ window.dispatchEvent(new CustomEvent("bele-quadro")); return; } say(81,36,({lua:"boa noite ♥",nos:"nós duas ♥",arco:"orgulho 🏳️‍🌈"})[deco.items.quadro]||"te amo ♥","#ffc6df"); burst(81,22,"♥",3); return; }
  if(name==="flores"){ for(let i=0;i<6;i++) st.parts.push({x:46+Math.random()*6,y:50,text:"·",color:["#ff5fa2","#ffd84d","#ff8fc0"][i%3],life:1.4,vy:-6,vx:(Math.random()-.5)*12,kind:"icon"}); say(47,42,"cheirinho","#ffe6f1"); return; }
  if(name==="luzes"){ st.lightMode=((st.lightMode||0)+1)%3; say(100,16,["coloridas","rosinha","friozinho"][st.lightMode],"#fff"); return; }
  if(name==="estrelas"){ st.shoot=1; say(120,20,"faz um pedido ✦","#fff6b0"); return; }
  if(name==="couple"||name==="couple2"){ if(!remote){ window.dispatchEvent(new CustomEvent("bele-couple")); } else { st.coupleBounce=1.2; burst(coupleX()+22,84,"♥",7); } return; }
  if(name==="mugs"){ for(let i=0;i<4;i++) setTimeout(()=>st.parts.push({x:22+Math.random()*10,y:82,text:"~",color:"#fff",life:1.4,vy:-8,kind:"icon"}),i*180); say(28,76,"cafézinho","#ffe6f1"); return; }
  if(name==="markers"){ const cs=["#ff5fa2","#5fae7a","#5c6fa8","#ffd166","#ff8fc0"]; st.doodles.push({x:70+Math.random()*100,y:48+Math.random()*30,c:cs[Math.floor(Math.random()*cs.length)],life:4}); return; }
  if(name==="puff"){ st.puff=.35; st.dogs.forEach(d=>{ d.target=138+Math.random()*10; }); say(140,80,"puff!","#ffe6f1"); return; }
  if(name==="plant"){ for(let i=0;i<6;i++) st.parts.push({x:56+Math.random()*10,y:70,text:"·",color:"#8fb3ff",life:.9,vy:18,kind:"icon"}); if(st.plant<4){ st.plant++; localStorage.setItem("bele:plant",st.plant); say(60,58,st.plant===4?"floresceu!":"cresceu!","#b6f0c8"); } else say(60,58,"regadinha ♥","#b6f0c8"); return; }
  if(name==="guitar"){ if(SOUND) strum(); ["♪","♫","♪"].forEach((n,i)=>setTimeout(()=>st.parts.push({x:170+(i-1)*6,y:58,text:n,color:"#ffc6df",life:1.6,vy:-14,vx:(i-1)*4,kind:"icon"}),i*120)); return; }
  if(name==="lamp"){ st.lamp=!st.lamp; localStorage.setItem("bele:lamp",st.lamp?"on":"off"); return; }
  if(name==="hat"){ st.hatOn=true; say(110,74,"chapéu rebelde!","#ffc6df"); return; }
  if(name==="flag"){ st.flagWave=2.5; say(135,46,"🐰 ♥","#fff"); return; }
  if(name==="window"){ st.flash=1.2; if(SOUND) setTimeout(thunder,250); st.dogs.forEach(d=>{ if(d.mode!=="sleep"){ d.jump=.5; } }); return; }
}
function booAction(a,remote){
  if(!remote) window.dispatchEvent(new CustomEvent("bele-act",{detail:{name:"boo:"+a}}));
  const b=st.boo; ac();
  if(a==="dançar"){ b.mode="dance"; b.until=4; b.tx=null; [0,1,2,3].forEach(i=>setTimeout(()=>st.parts.push({x:b.x+(i%2?8:-8),y:b.y-8,text:i%2?"♫":"♪",color:"#ffc6df",life:1.4,vy:-12,kind:"icon"}),i*400)); }
  if(a==="susto"){ b.mode="float"; b.tx=100; b.ty=70; b.onArrive=()=>{ say(100,58,"BU!","#fff"); st.shake=.5; if(SOUND) boo(); st.dogs.forEach(d=>{ d.jump=.5; d.mode="happy"; d.until=2; }); if(SOUND) setTimeout(()=>bark(600),200); }; }
  if(a==="flor"){ b.mode="float"; b.flower=3; b.tx=104; b.ty=74; b.onArrive=()=>{ burst(100,82,"♥",8); say(100,70,"pra vocês","#ffc6df"); b.until=3; }; }
  if(a==="esconder"){ b.tx=140; b.ty=92; b.onArrive=()=>{ b.mode="hide"; b.hidden=true; say(140,74,"cadê?","#ffe6f1"); setTimeout(()=>{ b.mode="float"; b.hidden=false; b.tx=150; b.ty=40; say(150,32,"achou!","#ffe6f1"); },4500); }; }
  if(a==="cachorros"){ b.mode="float"; const tx=b.x<100?170:30; b.tx=tx; b.ty=96; st.dogs.forEach(d=>{ d.target=tx+(d.k==="caca"?-10:10); }); b.onArrive=()=>{ burst(tx,90,"♥",5); if(SOUND) bark(620); b.until=2; }; }
}
function dogAction(k,a,remote){ try{ window.BeleVida&&window.BeleVida.react("dog:"+a); }catch(e){} if(!remote) window.dispatchEvent(new CustomEvent("bele-act",{detail:{name:"dog:"+a,k}})); const ds=k==="ambos"?st.dogs:st.dogs.filter(d=>d.k===k); ac(); const B=d=>{ if(SOUND) bark(d.k==="caca"?520:680); };
  ds.forEach((d,i)=>{ const dl=i*250; d.onArr=null;
    if(a==="carinho"){ d.mode="happy"; d.until=4; d.target=null; setTimeout(()=>{ burst(d.x,d.y-12,"♥",6); say(d.x,d.y-22,"rrrr ♥","#ffc6df"); },dl); }
    if(a==="bolinha"){ const tx=d.x<100?175:25; st.parts.push({x:d.x,y:d.y-14,text:"●",color:"#c8f75a",life:1.2,vy:-30,vx:(tx-d.x)*.9,kind:"icon"}); setTimeout(()=>{ d.target=tx; B(d); },300+dl); setTimeout(()=>{ d.target=coupleX()+22+(d.k==="caca"?-14:14); say(d.x,d.y-20,"trouxe!","#fff"); },2600+dl); }
    if(a==="petisco"){ d.target=coupleX()+22+(d.k==="caca"?-12:12); setTimeout(()=>{ d.jump=.5; d.mode="happy"; d.until=3; say(d.x,d.y-20,"nhac!","#ffe066"); burst(d.x,d.y-10,"✦",4,"#ffe066"); },1400+dl); }
    if(a==="petiscoD"){ d.target=coupleX()+22+(d.k==="caca"?-12:12); setTimeout(()=>{ d.target=null; d.mode="happy"; d.until=4; d.dance=3.6; say(d.x,d.y-24,"nhac!","#ffe066"); burst(d.x,d.y-10,"✦",5,"#ffe066"); if(SOUND) bark(d.k==="caca"?520:680); },1300+dl); setTimeout(()=>{ [0,1,2,3,4,5].forEach(i=>setTimeout(()=>{ burst(d.x,d.y-16,i%2?"♪":"♫",2,"#ffc6df"); if(SOUND&&d.k==="caca"&&i%2===0) pluck([392,440,494][i/2%3|0],ac().currentTime+.01,.04); },i*500)); },1300+dl); }
    if(a==="sentar"){ d.target=null; d.mode="sit"; d.until=5; setTimeout(()=>say(d.x,d.y-20,"senta! ✓","#b6f0c8"),dl); }
    if(a==="pular"){ d.target=null; [0,600,1200].forEach(t=>setTimeout(()=>{ d.jump=.5; d.mode="happy"; d.until=1; },t+dl)); setTimeout(()=>B(d),dl); }
    if(a==="rolar"){ d.target=null; d.mode="sleep"; d.until=1.2; setTimeout(()=>{ d.mode="happy"; d.until=2; d.jump=.4; say(d.x,d.y-20,"rolou!","#fff"); },1200+dl); }
    if(false){ d.target=st.dogs.indexOf(d)?150:138; setTimeout(()=>{ d.mode="sleep"; d.until=12; [0,1,2].forEach(z=>setTimeout(()=>st.parts.push({x:d.x+4,y:d.y-12,text:"z",color:"#c9d6ff",life:1.6,vy:-8,kind:"icon"}),z*500)); },1500+dl); }
    if(a==="passear"){ d.target=d.x<100?185:15; setTimeout(()=>{ d.target=d.x<100?185:15; },2500+dl); setTimeout(()=>B(d),dl); }
    if(a==="latir"){ [0,520,1040].forEach((tm,n)=>setTimeout(()=>{ B(d); d.jump=.3; say(d.x,d.y-22,["AU!","AU AU!","AUUU!"][n],"#fff"); burst(d.x+(d.dir>0?10:-10),d.y-12,")))",1,"#ffffff"); },tm+dl)); }
    if(a==="dormir"||a==="soninho"){ d.target=d.k==="caca"?19:161; d.onArr=()=>{ d.dir=d.k==="caca"?1:-1; d.mode="sleep"; d.until=9; }; setTimeout(()=>say(d.x,d.y-20,"hora do soninho","#c9d6ff"),dl); }
    if(a==="bagunca"){ let n=0; const iv=setInterval(()=>{ n++; d.target=24+Math.random()*150; d.jump=.4; st.mess.push({x:d.x+(Math.random()*16-8),y:106+Math.random()*18,t:Math.floor(Math.random()*6),life:16}); if(n%3===0){ B(d); say(d.x,d.y-18,["opa!","cadê?","UAU","rrr!"][n%4],"#fff"); } burst(d.x,d.y-10,"✦",2,"#ffe066"); if(n>=9){ clearInterval(iv); setTimeout(()=>{ d.target=null; d.mode="sit"; d.until=4; say(d.x,d.y-20,"foi sem querer 🙈","#ffc6df"); },900); } },460+dl); }
    if(a==="susto"){ if(i===0){ st.flash=1; st.flash2=1; if(SOUND) thunder(); } d.shake=2.4; d.jump=.6; setTimeout(()=>{ say(d.x,d.y-22,"!?","#ffe066"); burst(d.x,d.y-14,"!",3,"#ffe066"); B(d); },150+dl); setTimeout(()=>{ d.target=coupleX()+22+(d.k==="caca"?-17:17); d.onArr=()=>{ d.mode="sit"; d.until=4; d.shake=1.6; burst(d.x,d.y-14,"♥",3); say(d.x,d.y-20,"mamãe, tive medo","#ffc6df"); }; },700+dl); }
    if(a==="mamae"){ d.target=coupleX()+22+(d.k==="caca"?-14:14); d.onArr=()=>{ d.mode="happy"; d.until=3.5; d.jump=.5; st.coupleBounce=1; burst(coupleX()+22,80,"♥",8); burst(d.x,d.y-14,"✦",3,"#ffffff"); say(coupleX()+22,68,"carinho na mamãe ♥","#ffc6df"); [1,2].forEach(k=>setTimeout(()=>{ d.jump=.4; burst(d.x,d.y-14,"♥",2); },k*600)); }; }
    if(a==="comer"){ if(i===0) st.food=1; d.target=d.k==="caca"?28:66; d.onArr=()=>{ d.dir=d.k==="caca"?1:-1; d.mode="eat"; d.until=3.6; st.eating=3.4; let n=0; const iv=setInterval(()=>{ n++; say(d.x+(d.dir>0?10:-10),d.y-14,n%2?"nhac":"nhac nhac","#ffe066"); st.food=Math.max(.2,st.food-.12); if(n>=4){ clearInterval(iv); burst(d.x,d.y-14,"♥",3); } },780); }; setTimeout(()=>say(d.x,d.y-20,"hora de comer!","#ffe066"),dl); }
    if(a==="pegar"){ d.target=coupleX()+22+(d.k==="caca"?-6:6); setTimeout(()=>{ st.coupleBounce=1; burst(coupleX()+22,86,"♥",8); say(coupleX()+22,70,"no colinho","#ffc6df"); d.mode="happy"; d.until=4; },1500+dl); }
  });
  if(a==="irmaos"){ const [c,b2]=st.dogs; c.onArr=b2.onArr=null; let n=0; const iv=setInterval(()=>{ n++; const left=n%2===0; const px=left?40:150; c.target=px; setTimeout(()=>{ b2.target=px+(left?14:-14); },350); c.jump=.3; if(n%2===1){ if(SOUND){ bark(520); setTimeout(()=>bark(680),140); } say((c.x+b2.x)/2,92,["rrr!","te peguei!","grrr ♥","me pega!"][n%4],"#fff"); burst((c.x+b2.x)/2,96,"✦",4,"#ffe066"); b2.jump=.4; } if(n>=6){ clearInterval(iv); setTimeout(()=>{ c.target=90; b2.target=106; c.onArr=()=>{ c.mode="sit"; c.until=4; }; b2.onArr=()=>{ b2.mode="sit"; b2.until=4; burst(98,100,"♥",8); say(98,86,"irmãos ♥","#ffc6df"); }; },800); } },1050); }
  if(a==="briga"){ const [c,b]=st.dogs; c.target=90; b.target=110; setTimeout(()=>{ [c,b].forEach(d=>{ d.jump=.5; d.mode="happy"; d.until=2; }); say(100,94,"rrr! brincadeira","#fff"); if(SOUND){ bark(520); setTimeout(()=>bark(680),150); } },1500); }
}
function start(canvas){
  cv=canvas; ctx=cv.getContext("2d"); cv.width=LW*SC; cv.height=LH*SC; build();
  let dn=null; cv.addEventListener("pointerdown",e=>{ dn={x:e.clientX,y:e.clientY}; });
  cv.addEventListener("pointerup",e=>{ if(dn&&!st.zG&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<8) onTap(e); dn=null; });
  cv.addEventListener("pointercancel",()=>{ dn=null; });
  setupZoom();
  if(!raf) raf=requestAnimationFrame(frame);
}
/* zoom da cena: botão 🔍 (aproxima nas duas), pinça com dois dedos e arrastar quando aproximado */
function setupZoom(){
  const box=cv.parentElement; if(!box||box._scz) return; box._scz=1; box.style.position="relative";
  const z={s:1,tx:0,ty:0}; st.zoom=z; let pinch=null, pan=null;
  const btn=document.createElement("button"); btn.type="button"; btn.className="sczoom"; btn.setAttribute("aria-label","aproximar nas duas"); btn.textContent="🔍";
  btn.style.cssText="position:absolute;right:8px;bottom:8px;width:42px;height:42px;border-radius:50%;border:2px solid #ff8fc0;background:rgba(26,13,21,.82);color:#fff;font-size:19px;line-height:1;padding:0;z-index:5;display:flex;align-items:center;justify-content:center;cursor:pointer";
  box.appendChild(btn);
  const clamp=()=>{ const W=cv.offsetWidth,H=cv.offsetHeight; z.s=Math.max(1,Math.min(3.4,z.s)); z.tx=Math.min(0,Math.max(W*(1-z.s),z.tx)); z.ty=Math.min(0,Math.max(H*(1-z.s),z.ty)); };
  const apply=an=>{ cv.style.transformOrigin="0 0"; cv.style.transition=an?"transform .28s ease":"none"; cv.style.transform=z.s>1.001?`translate(${z.tx}px,${z.ty}px) scale(${z.s})`:""; btn.textContent=z.s>1.05?"↩":"🔍"; btn.setAttribute("aria-label",z.s>1.05?"voltar ao normal":"aproximar nas duas"); };
  const zoomAt=(ns,fx,fy)=>{ const k=ns/z.s; z.tx=fx-(fx-z.tx)*k; z.ty=fy-(fy-z.ty)*k; z.s=ns; clamp(); };
  btn.addEventListener("click",e=>{ e.stopPropagation(); if(z.s>1.05){ z.s=1; z.tx=0; z.ty=0; } else { const W=cv.offsetWidth,H=cv.offsetHeight, fx=(coupleX()+22)/LW*W, fy=98/LH*H; z.s=2.4; z.tx=W/2-fx*2.4; z.ty=H/2-fy*2.4; clamp(); } apply(true); });
  btn.addEventListener("pointerdown",e=>e.stopPropagation());
  const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  cv.addEventListener("touchstart",e=>{ if(e.touches.length===2){ st.zG=true; pinch={d:dist(e.touches),s:z.s}; pan=null; } else if(e.touches.length===1&&z.s>1.02){ pan={x:e.touches[0].clientX,y:e.touches[0].clientY,tx:z.tx,ty:z.ty,m:false}; } },{passive:true});
  cv.addEventListener("touchmove",e=>{
    if(pinch&&e.touches.length===2){ e.preventDefault(); const r=box.getBoundingClientRect(); const mx=(e.touches[0].clientX+e.touches[1].clientX)/2-r.left, my=(e.touches[0].clientY+e.touches[1].clientY)/2-r.top; zoomAt(Math.max(1,Math.min(3.4,pinch.s*dist(e.touches)/pinch.d)),mx,my); apply(false); }
    else if(pan&&e.touches.length===1&&z.s>1.02){ const dx=e.touches[0].clientX-pan.x, dy=e.touches[0].clientY-pan.y; if(Math.hypot(dx,dy)>6) pan.m=true; if(pan.m){ e.preventDefault(); st.zG=true; z.tx=pan.tx+dx; z.ty=pan.ty+dy; clamp(); apply(false); } } },{passive:false});
  const end=e=>{ if(e.touches.length<2) pinch=null; if(e.touches.length===0){ pan=null; setTimeout(()=>{ st.zG=false; },90); } };
  cv.addEventListener("touchend",end,{passive:true}); cv.addEventListener("touchcancel",end,{passive:true});
}
function stop(){ if(raf){ cancelAnimationFrame(raf); raf=null; } }
function resume(){ if(!raf && cv) raf=requestAnimationFrame(frame); }
function setSound(on){ SOUND=on; localStorage.setItem("bele:som",on?"on":"off"); }
function coupleAction(a,remote){ try{ window.BeleVida&&window.BeleVida.react("couple:"+a); }catch(e){} if(!remote) window.dispatchEvent(new CustomEvent("bele-act",{detail:{name:"couple:"+a}})); const X=coupleX()+22; ac(); cmReset(.05);
  if(a==="beijo"){ /* antecipa (afasta), aproxima com overshoot, segura, volta */
    tw(CM,"ll",-1,.12,"out"); tw(CM,"rl",-1,.12,"out"); tw(CM,"ll",4,.28,"back",.12); tw(CM,"rl",4,.28,"back",.12); tw(CM,"ly",1,.1,"out",.12); tw(CM,"ry",1,.1,"out",.12); tw(CM,"ly",0,.2,"back",.3); tw(CM,"ry",0,.2,"back",.3);
    later(.38,()=>{ say(X,70,"mwah 💋","#ffc6df"); burst(X,78,"♥",9,"#ff5fa2"); st.flash2=1; if(SOUND) pluck(880,ac().currentTime+.01,.05); });
    later(.95,()=>cmReset(.4)); }
  if(a==="abraco"){ tw(CM,"ll",-1.2,.1,"out"); tw(CM,"rl",-1.2,.1,"out"); tw(CM,"ll",4,.35,"back",.1); tw(CM,"rl",4,.35,"back",.1); tw(CM,"ls",1,.4,"out",.2); tw(CM,"rs",1,.4,"out",.2);
    [.5,1.1,1.7].forEach(t=>later(t,()=>{ burst(X,82,"♥",4); tw(CM,"ls",2,.12,"out"); tw(CM,"rs",2,.12,"out"); tw(CM,"ls",1,.3,"back",.12); tw(CM,"rs",1,.3,"back",.12); }));
    later(.45,()=>say(X,70,"abraço apertado","#ffe6f1")); later(2.3,()=>cmReset(.5)); }
  if(a==="cafune"){ tw(CM,"rl",2,.4,"inout"); [0,1,2,3,4,5].forEach(i=>later(.3+i*.35,()=>{ tw(CM,"ll",i%2?1:3,.35,"inout"); st.parts.push({x:X+(Math.random()*14-7),y:74,text:"~",color:"#ffe6f1",life:1.3,vy:-8,kind:"icon"}); })); say(X,64,"cafuné","#ffe6f1"); later(2.6,()=>cmReset(.6)); }
  if(a==="dancar"){ st.dogs.forEach(d=>{ d.mode="happy"; d.until=4; d.jump=.5; }); const beat=.36; for(let i=0;i<8;i++){ const L=i%2===0; later(i*beat,()=>{ const A=L?"ly":"ry", B=L?"ry":"ly"; tw(CM,L?"ll":"rl",L?-2:-2,.12,"out"); tw(CM,A,-3,.14,"out"); tw(CM,A,0,.2,"bounce",.14); tw(CM,B,0,.1,"out"); tw(CM,L?"ls":"rs",-1,.08,"out"); tw(CM,L?"ls":"rs",0,.2,"back",.14); st.parts.push({x:X+(L?-14:14),y:78,text:i%2?"♫":"♪",color:"#ffc6df",life:1.4,vy:-14,kind:"icon"}); if(SOUND&&i%2===0) pluck([262,330,392,330][i/2%4|0],ac().currentTime+.01,.04); }); } later(8*beat+.2,()=>cmReset(.4)); }
  if(a==="cocegas"){ tw(CM,"sx",1.2,.05,"out"); tw(CM,"sx",0,1.4,"out",.6); [0,.15,.3,.45,.6,.75,.9].forEach((t,i)=>later(t,()=>{ tw(CM,"ls",i%2?0:1,.07,"out"); tw(CM,"rs",i%2?1:0,.07,"out"); })); say(X,66,"kakakak","#fff"); later(1.4,()=>cmReset(.3)); }
  if(a==="girar"){ tw(CM,"ly",-2,.1,"out"); tw(CM,"ry",-2,.1,"out"); tw(CM,"fx",.08,.22,"inout",.1); later(.32,()=>{ deco.swap=!deco.swap; }); tw(CM,"fx",1,.26,"back",.32); tw(CM,"ly",0,.2,"bounce",.35); tw(CM,"ry",0,.2,"bounce",.35); burst(X,82,"✦",6,"#ffe066"); }
  if(a==="beijo_testa"){ tw(CM,"rl",-.5,.12,"out"); tw(CM,"ry",-1,.2,"back",.1); tw(CM,"ll",3,.3,"back",.12); tw(CM,"ls",1,.25,"out",.15); later(.4,()=>{ say(X,68,"beijinho na testa","#ffc6df"); burst(X,72,"♥",4); }); later(1.2,()=>cmReset(.45)); }
  if(a==="selfie"){ tw(CM,"ll",3,.3,"back"); tw(CM,"rl",3,.3,"back"); tw(CM,"rs",2,.3,"out",.1); say(X,66,"olha o passarinho!","#ffe6f1"); later(1,()=>{ st.flash2=1; st.flash=.5; burst(X,72,"📸",1); burst(X,76,"✦",6,"#fff"); if(SOUND) pluck(1200,ac().currentTime+.01,.04); say(X,64,"clic! ficou linda","#ffc6df"); }); later(1.8,()=>cmReset(.4)); }
  if(a==="pular"){ [0,.5,1].forEach((t,i)=>later(t,()=>{ tw(CM,"ly",-4,.16,"out"); tw(CM,"ry",-4,.16,"out"); tw(CM,"ly",0,.22,"bounce",.16); tw(CM,"ry",0,.22,"bounce",.16); tw(CM,"ls",2,.12,"out"); tw(CM,"rs",2,.12,"out"); tw(CM,"ls",0,.2,"back",.16); tw(CM,"rs",0,.2,"back",.16); burst(X,84,"✦",4,"#ffe066"); if(i===2) say(X,64,"eeee!","#fff"); st.dogs.forEach(d=>{ d.jump=.4; }); })); later(1.6,()=>cmReset(.3)); }
  if(a==="valsa"){ for(let i=0;i<6;i++){ const L=i%2===0; later(i*.6,()=>{ tw(CM,"sx",L?1.4:-1.4,.5,"inout"); tw(CM,"ly",L?-1:0,.3,"inout"); tw(CM,"ry",L?0:-1,.3,"inout"); tw(CM,"ls",L?2:0,.4,"inout"); tw(CM,"rs",L?0:2,.4,"inout"); st.parts.push({x:X+(L?-12:12),y:76,text:"♪",color:"#ffc6df",life:1.6,vy:-12,kind:"icon"}); }); } say(X,64,"valsinha","#ffe6f1"); later(3.8,()=>cmReset(.5)); }
  if(a==="cabecinha"){ tw(CM,"sx",-1.2,.6,"inout"); tw(CM,"ll",3,.5,"inout"); tw(CM,"rl",2,.5,"inout"); later(.5,()=>{ burst(X,70,"♥",4); say(X,64,"cabecinha no ombro","#ffc6df"); }); later(1.8,()=>burst(X,72,"♥",3)); later(2.4,()=>cmReset(.5)); }
  if(a==="aplauso"){ [0,.25,.5,.75,1,1.25].forEach((t,i)=>later(t,()=>{ tw(CM,"ls",i%2?0:2,.1,"out"); tw(CM,"rs",i%2?0:2,.1,"out"); tw(CM,"ly",-1,.08,"out"); tw(CM,"ly",0,.12,"back",.08); burst(X+(i%2?-8:8),70,"✦",2,"#ffe066"); })); say(X,64,"parabéns pra nós!","#fff"); st.dogs.forEach(d=>{ d.mode="happy"; d.until=2.4; d.jump=.4; }); later(1.7,()=>cmReset(.3)); }
  if(a==="bobeira"){ [0,.2,.4,.6,.8,1,1.2].forEach((t,i)=>later(t,()=>{ tw(CM,"sx",i%2?1:-1,.1,"out"); tw(CM,"ls",i%2?1:0,.08,"out"); tw(CM,"rs",i%2?0:1,.08,"out"); if(i%3===0) st.parts.push({x:X+(Math.random()*16-8),y:70,text:"kk",color:"#fff",life:1,vy:-10,kind:"icon"}); })); say(X,62,"kakakakak","#fff"); later(1.6,()=>cmReset(.3)); }
}
function walk(dx,dy){ const P=POS[deco.pos]||POS.centro; if(st.wx==null){ st.wx=P[0]; st.wy=P[1]; }
  st.wx=Math.max(2,Math.min(154,st.wx+dx)); st.wy=Math.max(-8,Math.min(10,st.wy+dy)); if(dx) st.face=dx<0; st.coupleBounce=Math.max(st.coupleBounce,.12); }
function come(){ ac(); st.dogs.forEach((d,i)=>{ d.target=coupleX()+22+(i?16:-16); }); say(coupleX()+22,70,"vem aqui!","#fff"); }
function remoteAct(d){ if(!d||!d.name) return; if(d.name.startsWith("couple:")) return coupleAction(d.name.slice(7),true); if(d.name.startsWith("boo:")) return booAction(d.name.slice(4),true); if(d.name.startsWith("dog:")) return dogAction(d.k,d.name.slice(4),true); act(d.name,true,d.x,d.y,true); }

window.BeleTreeDraw=(c,X0,Y0,t)=>{ if(!TREE) buildTree(); const P=(x,y,w,h,col)=>{ c.fillStyle=col; c.fillRect(Math.round(x),Math.round(y),w,h); };
  c.drawImage(TREE,X0,Y0); const cx=X0+20, cy=Y0+4, p=.5+.5*Math.sin(t*3.2);
  const g=c.createRadialGradient(cx,cy,1,cx,cy,16); g.addColorStop(0,"rgba(255,226,120,"+(.5+.3*p)+")"); g.addColorStop(1,"rgba(255,200,80,0)"); c.save(); c.globalCompositeOperation="lighter"; c.fillStyle=g; c.fillRect(cx-18,cy-18,36,36); c.restore();
  ["....y....","....y....","...yyy...","yyyyyyyyy",".yyyyyyy.","..yyyyy..","..yyyyy..",".yyy.yyy.",".yy...yy."].forEach((r,j)=>[...r].forEach((ch,i)=>{ if(ch==="y") P(cx-4+i,cy-4+j,1,1,(i+j<5)?"#fff6b0":(i+j>10?"#e8a820":"#ffd24a")); }));
  const L=Math.round(4+3*p); P(cx-L,cy,L*2+1,1,"rgba(255,246,176,.8)"); P(cx,cy-L,1,L*2+1,"rgba(255,246,176,.8)");
  const C=["#ff6fae","#e0303a","#ffd24a","#fff6b0"];
  [[-5,22],[4,24],[-1,18],[-6,35],[6,36],[0,30],[-9,47],[8,48],[-1,42],[-4,57],[5,58],[-12,61],[11,62],[-8,53],[9,53],[-3,26],[2,40],[-7,41],[7,43],[0,50]].forEach(([dx,y],i)=>{ const b=.5+.5*Math.sin(t*3.1+i*1.9); if(b>.12){ const x=cx+dx, yy=Y0+y; P(x,yy,2,2,C[i%4]); P(x,yy,1,1,"#ffffff"); c.fillStyle="rgba(255,214,110,"+(.07+.12*b)+")"; c.fillRect(x-2,yy-1,6,5); } else P(cx+dx,Y0+y,2,2,"#4a3340"); }); };
window.BeleDog=(k,p)=>{ if(!SPR[k]){ try{ build(); }catch(e){} } return (SPR[k]&&SPR[k][p])||null; };
window.BeleScene={head:()=>{ const P=POS[deco.pos]||POS.centro; const X=coupleX(); const base=80+(st.wy!=null?st.wy:P[1]); const fl=(!!deco.swap)!==(!!st.face); const W=SPR.couple?SPR.couple.width:42; return {x:fl?X+W-11:X+10,y:base,W:LW,H:LH}; },dogs:()=>st.dogs,say:(x,y,t,c)=>say(x,y,t,c),burst:(x,y,i,n,c)=>burst(x,y,i,n,c),start,stop,resume,booAction,dogAction,coupleAction,remoteAct,setSound,setDeco,bath,party,walk,come,get sound(){return SOUND}, sprites:()=>SPR, build};
})();
