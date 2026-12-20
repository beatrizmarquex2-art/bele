/* ======== BELE · tela de entrada de natal: globo de neve ======== */
(function(){
function go(){ if(!document.body.classList.contains("xm")) return; const a=document.getElementById("auth"); const inner=a&&a.querySelector(".inner"); if(!inner||inner.querySelector(".glb")) return;
  const W=110,H=128,cx=55,cy=50,r=44; const bg=document.createElement("canvas"); bg.width=W; bg.height=H; const g=bg.getContext("2d"); const R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
  let seed=11; const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  const disc=(x,y,rr,k)=>{ for(let j=-rr;j<=rr;j++){ const w=Math.floor(Math.sqrt(rr*rr-j*j)); R(x-w,y+j,w*2+1,1,k); } };
  const tri=(x,top,h,w,k,hi)=>{ for(let i=0;i<h;i++){ const ww=Math.round(w*(i+1)/h); R(x-ww,top+i,ww*2+1,1,k); if(hi&&i%3===1) R(x-ww,top+i,2,1,hi); } };
  const pine=(x,b,h,w)=>{ tri(x,b-h,h,w,"#1c5a3a","#2a7a4a"); R(x-1,b,3,3,"#4a2a18"); for(let i=2;i<h;i+=5){ const ww=Math.round(w*(i+1)/h); R(x-ww,b-h+i,ww*2+1,1,"#ffffffcc"); } };
  disc(cx,cy,r+2,"#cfe4ff"); for(let j=-r;j<=r;j++){ const w=Math.floor(Math.sqrt(r*r-j*j)); R(cx-w,cy+j,w*2+1,1,"rgb("+(30+(j+r)*.2|0)+","+(60+(j+r)*.4|0)+","+(140+(j+r)*.5|0)+")"); }
  for(let j=18;j<=r;j++){ const w=Math.floor(Math.sqrt(r*r-j*j)); R(cx-w,cy+j,w*2+1,1,j<24?"#fff":"#e0ecff"); }
  pine(cx-31,cy+22,16,5); pine(cx+30,cy+24,18,6); pine(cx+22,cy+20,11,4);
  R(cx+11,cy+10,14,12,"#c8863e"); R(cx+11,cy+10,14,2,"#e8a85a"); for(let i=0;i<7;i++) R(cx+18-i-2,cy+10-i,2*i+5,1,"#e0303a"); R(cx+9,cy+9,18,1,"#fff"); R(cx+16,cy+15,4,7,"#4a2a18"); R(cx+13,cy+13,2,2,"#ffd24a"); R(cx+22,cy+13,2,2,"#ffd24a");
  R(cx-33,cy-30,2,12,"#ffffffbb"); R(cx-31,cy-33,7,2,"#ffffffbb"); R(cx-29,cy-31,3,2,"#ffffff66");
  /* base rosa */ R(cx-38,cy+r-4,76,7,"#ff7abb"); R(cx-40,cy+r+2,80,24,"#ff5fa2"); R(cx-40,cy+r+2,80,3,"#ffc0dd"); R(cx-40,cy+r+24,80,3,"#a02e6a"); R(cx-34,cy+r+7,68,13,"#7a1e52"); R(cx-34,cy+r+7,68,1,"#ffe27a"); R(cx-34,cy+r+19,68,1,"#ffe27a");
  const wrap=document.createElement("div"); wrap.className="glb"; wrap.style.cssText="position:relative;width:330px;height:384px;margin:0 auto 6px";
  const cv=document.createElement("canvas"); cv.width=W; cv.height=H; cv.style.cssText="width:330px;height:384px;image-rendering:pixelated;display:block"; wrap.append(cv); const c2=cv.getContext("2d");
  const im=new Image(); im.src=document.getElementById("authCouple").src; im.style.cssText="display:block;width:120px;image-rendering:pixelated"; 
  const cw=document.createElement("div"); cw.style.cssText="position:absolute;left:105px;top:104px;width:120px;height:126px"; cw.append(im);
  const hat=(l,t)=>{ const h=window.BeleSanta?window.BeleSanta():null; if(!h) return; const k=document.createElement("canvas"); k.width=16; k.height=13; k.getContext("2d").drawImage(h,0,0); k.style.cssText="position:absolute;width:38px;height:31px;image-rendering:pixelated;left:"+l+"px;top:"+t+"px"; cw.append(k); };
  hat(9,-11); hat(76,-25); wrap.append(cw);
  const tx=document.createElement("div"); tx.textContent="BELE"; tx.style.cssText="position:absolute;left:0;right:0;top:"+((cy+r+7)*3)+"px;text-align:center;font:800 36px ui-monospace,Menlo,monospace;letter-spacing:.2em;line-height:39px;color:#fff0f8;text-shadow:3px 3px 0 #4a0a30,0 0 10px #ff9ecb;pointer-events:none"; wrap.append(tx);
  const old=inner.querySelector("#authCouple"); old.style.display="none"; const lg=inner.querySelector(".logo"); if(lg) lg.style.display="none"; inner.insertBefore(wrap,inner.firstChild);
  const sub=inner.querySelector(".sub"); if(sub){ sub.textContent="❄ um natal só de vocês duas ❄"; sub.style.margin="10px 0 14px"; }
  /* spinner vira pisca-pisca */ const ld=document.getElementById("authLoading"); if(ld){ ld.className=""; ld.style.cssText="display:flex;gap:14px;justify-content:center;margin:20px auto"; ld.innerHTML=""; ["#ff5fa2","#5ff0ff","#ffd24a","#9aff7a","#ff5fa2"].forEach((c,i)=>{ const b=document.createElement("canvas"); b.width=10; b.height=12; b.style.cssText="width:30px;height:36px;image-rendering:pixelated;animation:glBl 1.2s steps(2) infinite;animation-delay:"+(i*.24)+"s"; const q=b.getContext("2d"),P=(x,y,w,h,k)=>{q.fillStyle=k;q.fillRect(x,y,w,h)}; P(4,0,2,3,"#555");P(3,3,4,6,c);P(2,4,6,4,c);P(3,4,2,2,"#fff");P(4,9,2,1,c); ld.append(b); }); const st=document.createElement("style"); st.textContent="@keyframes glBl{0%{opacity:1}100%{opacity:.25}}"; document.head.append(st); }
  /* neve animada dentro do globo */ const fl=Array.from({length:60},()=>({a:rnd()*6.28,d:rnd()*(r-4),v:2+rnd()*4,p:rnd()*6.28,b:rnd()<.3}));
  function tick(){ if(!document.body.contains(wrap)||getComputedStyle(a).display==="none") { return setTimeout(tick,500); } c2.clearRect(0,0,W,H); c2.drawImage(bg,0,0); const t=performance.now()/1000; c2.fillStyle="#fff";
    fl.forEach(f=>{ let x=cx+Math.cos(f.a)*f.d+Math.sin(t*.8+f.p)*1.5, y=cy-r+4+((t*f.v+f.d*3)%(2*r-6)); const dx=x-cx,dy=y-cy; if(dx*dx+dy*dy>(r-3)*(r-3)) return; c2.globalAlpha=f.b?1:.7; c2.fillRect(Math.round(x),Math.round(y),f.b?2:1,f.b?2:1); }); c2.globalAlpha=1; setTimeout(tick,110); }
  tick(); }
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>setTimeout(go,0)); else setTimeout(go,0);
})();
