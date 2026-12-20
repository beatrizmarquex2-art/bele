/* ======== BELE · colorir livre: 69 desenhos, balde, caneta, borracha, conta-gotas, paletas, timelapse, galeria ======== */
(function(){
const B=window.B; if(!B||!window.COLORIR_LIST) return;
const {S,sb,$,el,toast,nameOf,LOADERS}=B;
const LIST=window.COLORIR_LIST, ITEMS=LIST.items, CATS=LIST.cats;
if(typeof PARENT!=="undefined") PARENT.colorir2="atelie";

/* ---------- constantes ---------- */
const BAR=190, DK=45, TOL=90;               // balde: abaixo de BAR é linha; DK = miolo preto da linha
const BASE_PAL=["#1f1b1c","#6b6b6b","#bdbdbd","#ffffff","#ff8fab","#ff5fa2","#e63946","#ff9f43","#ffd166","#f9e27d","#a7e08a","#4cc38a","#2a9d8f","#7fc8ff","#3a86ff","#6a4cff","#b388ff","#d291bc","#8d5a3b","#f2c9a0"];
const SUG={ "pastel":["#ffd6e0","#ffe5b4","#fff7ae","#d4f5c9","#c9ecff","#dcd0ff","#ffcfe9","#e8e8e8"],
  "pôr do sol":["#2b1055","#7a3b8f","#c2457a","#ff6b6b","#ff9a56","#ffc971","#ffe8a3","#ffd1dc"],
  "oceano":["#03045e","#0077b6","#00b4d8","#90e0ef","#caf0f8","#2a9d8f","#e9f5db","#f1faee"],
  "outono":["#582f0e","#9c6644","#bc6c25","#dda15e","#e9c46a","#a68a64","#606c38","#fefae0"],
  "neon":["#ff00e5","#00f0ff","#a2ff00","#fff200","#ff3d00","#7a00ff","#ffffff","#0a0a0a"] };

/* ---------- utilidades ---------- */
const LSget=k=>{ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } };
const LSset=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ return false; } };
const uid=()=>S.me||"local";
const rgb=h=>{ h=h.replace("#",""); if(h.length===3) h=h.split("").map(c=>c+c).join(""); const n=parseInt(h,16); return [(n>>16)&255,(n>>8)&255,n&255]; };
const hex=(r,g,b)=>"#"+[r,g,b].map(v=>v.toString(16).padStart(2,"0")).join("");
const tick=()=>new Promise(r=>setTimeout(r,0));
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const itemOf=id=>ITEMS.find(x=>x.id===id);
const catLabel=k=>(CATS.find(c=>c[0]===k)||[k,k])[1];
const nice=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* ---------- estilo ---------- */
const css=document.createElement("style"); css.textContent=`
#v-colorir2 .cl-tabs,#v-colorir2 .cl-row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px;align-items:center}
.cl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
@media(max-width:380px){.cl-grid{grid-template-columns:repeat(2,1fr)}}
.cl-card{position:relative;padding:0;background:#fff;border:3px solid var(--pink);box-shadow:3px 3px 0 var(--deep);overflow:hidden;display:block;text-align:left}
.cl-card img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;background:#fff}
.cl-card small{display:block;padding:5px 6px;font-size:11px;line-height:1.2;background:var(--panel);color:var(--text,#fff);min-height:34px}
.cl-card i{position:absolute;top:4px;right:4px;font-style:normal;background:var(--black);border:2px solid var(--pink);font-size:11px;padding:1px 5px}
.cl-bar{display:flex;align-items:center;gap:8px;margin:0 0 8px}
.cl-bar b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}
.cl-st{font-size:12px;color:var(--dim)}
.cl-tools{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}
.cl-tools button{color:inherit;min-width:44px;min-height:44px;padding:4px 8px;border:2px solid var(--line);background:var(--black);font-size:19px;line-height:1}
.cl-tools button[aria-pressed="true"]{border-color:var(--pink);background:var(--panel2)}
.cl-tools button:disabled{opacity:.35}
.cl-tools .sp{flex:1}
.cl-tools .zm{font-size:14px}
.cl-sl{display:flex;gap:14px;flex-wrap:wrap;margin:0 0 8px;font-size:13px}
.cl-sl label{display:flex;align-items:center;gap:6px}
.cl-sl input{width:120px}
.cl-stage{overflow:auto;max-height:calc(100vh - 360px);min-height:300px;border:3px solid var(--pink);background:#e9e4ea;-webkit-overflow-scrolling:touch}
.cl-wrap{position:relative;background:#fff;margin:0 auto}
.cl-wrap canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.cl-wrap canvas.ln{touch-action:none;cursor:crosshair}
.cl-wrap.mv canvas.ln{touch-action:auto;cursor:grab}
.cl-dock{margin:10px 0;padding:10px;border:3px solid var(--line);background:var(--panel)}
.cl-sw{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.cl-sw button{width:34px;height:34px;border:2px solid var(--line);padding:0;position:relative}
.cl-sw button.on{outline:3px solid var(--pink2);outline-offset:1px}
.cl-sw button u{position:absolute;right:-4px;top:-6px;background:var(--black);color:#fff;font-size:11px;text-decoration:none;border:1px solid var(--pink);padding:0 3px}
.cl-cur{display:flex;gap:10px;align-items:center}
.cl-cur label{width:46px;height:46px;border:3px solid var(--pink);display:block;position:relative;overflow:hidden;flex:none}
.cl-cur input{position:absolute;inset:-8px;width:80px;height:80px;opacity:0;cursor:pointer}
.cl-tl{position:fixed;inset:0;z-index:99;background:#000d;display:grid;place-items:center;padding:14px}
.cl-tl>div{background:var(--panel);border:3px solid var(--pink);padding:12px;max-width:440px;width:100%;max-height:100%;overflow:auto}
.cl-tl canvas{width:100%;height:auto;display:block;background:#fff;border:2px solid var(--line)}
.cl-gal{display:grid;grid-template-columns:1fr;gap:12px}
.cl-gc{border:3px solid var(--pink);background:var(--panel);padding:8px;box-shadow:3px 3px 0 var(--deep)}
.cl-gc h4{margin:0 0 6px;font-size:13px}
.cl-gp{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.cl-gp figure{margin:0;text-align:center;font-size:12px}
.cl-gp img,.cl-gp .em{width:100%;aspect-ratio:4/5;object-fit:cover;background:#fff;border:2px solid var(--line);display:grid;place-items:center;color:var(--dim)}

#cl2-body.cl-ed{position:fixed;inset:0;z-index:70;background:var(--bg,#1b1222);display:flex;flex-direction:column;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 6px) 6px calc(env(safe-area-inset-bottom,0px) + 6px);height:100vh;height:100dvh;box-sizing:border-box;overscroll-behavior:contain}
.cl-ed .cl-main{flex:1;min-height:0;display:flex;gap:6px;position:relative}
.cl-ed .cl-left{display:flex;flex-direction:column;gap:5px;width:46px;flex:none;overflow-y:auto;scrollbar-width:none}
.cl-ed .cl-left::-webkit-scrollbar{display:none}
.cl-ed .cl-left button{color:inherit;width:44px;min-height:40px;height:40px;padding:0;border:2px solid var(--line);background:var(--black);font-size:19px;line-height:1;flex:none}
.cl-ed .cl-left button.zm{font-size:15px}
.cl-ed .cl-left button[aria-pressed="true"]{border-color:var(--pink);background:var(--panel2)}
.cl-ed .cl-left button:disabled{opacity:.3}
.cl-ed .cl-left hr{width:100%;border:0;border-top:2px solid var(--line);margin:1px 0;flex:none}
.cl-ed .cl-stage{flex:1;min-width:0;max-height:none;min-height:0;display:flex;overflow:auto;border:3px solid var(--pink);background:#e9e4ea;-webkit-overflow-scrolling:touch}
.cl-ed .cl-wrap{flex:none;margin:auto}
.cl-ed .cl-sl{position:absolute;left:52px;right:6px;bottom:6px;display:none;gap:14px;flex-wrap:wrap;margin:0;padding:6px 10px;background:var(--panel);border:2px solid var(--pink);font-size:13px;z-index:3}
.cl-ed .cl-sl input{width:110px}
.cl-ed .cl-dock{margin:0;padding:6px;display:flex;gap:8px;align-items:center;border:3px solid var(--line);background:var(--panel)}
.cl-ed .cl-side{display:flex;flex-direction:column;gap:4px;flex:none}
.cl-ed .cl-curc{width:32px;height:32px;border:3px solid var(--pink);display:block;position:relative;overflow:hidden;flex:none}
.cl-ed .cl-curc input{position:absolute;inset:-8px;width:60px;height:60px;opacity:0;cursor:pointer}
.cl-ed .cl-pm{width:32px;height:28px;padding:0;border:2px solid var(--line);background:var(--black);color:inherit;font-size:15px;line-height:1}
.cl-ed .cl-sw{display:grid;grid-template-rows:repeat(2,30px);grid-auto-flow:column;grid-auto-columns:30px;gap:5px;margin:0;overflow-x:auto;flex:1;min-width:0;padding:3px 3px 6px;scrollbar-width:thin}
.cl-ed .cl-sw button{width:30px;height:30px}
.cl-ed .cl-foot{display:flex;gap:6px;align-items:center}
.cl-ed .cl-foot .btn{padding:8px 10px;font-size:14px;min-height:42px}
.cl-ed .cl-foot .back2{background:var(--pink);color:var(--black);border-color:var(--pink2);font-weight:600}
.cl-ed .cl-st{margin-left:auto;font-size:11px;color:var(--dim);white-space:nowrap}
.cl-pop{position:absolute;left:6px;right:6px;bottom:calc(env(safe-area-inset-bottom,0px) + 118px);z-index:5;background:var(--panel);border:3px solid var(--pink);box-shadow:4px 4px 0 var(--deep);padding:10px;max-height:52vh;overflow:auto}
.cl-pop .cl-pophd{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.cl-pop .cl-pophd button{min-width:40px;min-height:36px;border:2px solid var(--line);background:var(--black);color:inherit}
.cl-pop .cl-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
html.cl-open nav.bottom{display:none}
`; document.head.append(css);

/* ---------- estado ---------- */
let tab="desenhos", catSel="todos", mine={};   // mine[picId]={n,done}
let cur=null;                                   // editor aberto
let pals=null;                                  // {list:[{n,c:[]}], sel:"base"|nome}
const T={tool:"fill",color:"#ff5fa2",size:14,alpha:1,zoom:1,editPal:false};

/* ---------- salvar / carregar ---------- */
const rowId=(u,p)=>`pintura:${u}:${p}`, thId=(u,p)=>`pinturath:${u}:${p}`;
async function dbSet(id,state){ if(!sb||!S.me) return false; try{ const {error}=await sb.from("games").upsert({id,state,updated_at:new Date().toISOString()}); return !error; }catch(e){ return false; } }
async function dbGet(id){ if(!sb||!S.me) return null; try{ const {data}=await sb.from("games").select("*").eq("id",id).maybeSingle(); return data&&data.state||null; }catch(e){ return null; } }

async function loadMine(){ mine={}; const l=LSget("cl2:mine")||{}; Object.assign(mine,l);
  if(sb&&S.me){ try{ const {data}=await sb.from("games").select("id,n:state->>n,done:state->>done").like("id",`pintura:${S.me}:%`); (data||[]).forEach(r=>{ const p=r.id.split(":")[2]; mine[p]={n:+r.n||0,done:r.done==="true"}; }); }catch(e){} } }

/* paletas */
async function loadPals(){ if(pals) return; pals=LSget("cl2:pals:"+uid())||{list:[],sel:"base"};
  const s=await dbGet("paletas:"+uid()); if(s&&Array.isArray(s.list)){ pals=s; LSset("cl2:pals:"+uid(),pals); } }
let palT=null;
function savePals(){ LSset("cl2:pals:"+uid(),pals); clearTimeout(palT); palT=setTimeout(()=>dbSet("paletas:"+uid(),pals),700); }
const palCols=()=>{ if(pals.sel==="base") return BASE_PAL; if(SUG[pals.sel]) return SUG[pals.sel]; const p=pals.list.find(x=>x.n===pals.sel); return p?p.c:BASE_PAL; };
const palMine=()=>pals.list.find(x=>x.n===pals.sel);

/* ---------- motor de pintura ---------- */
function mkCanvas(w,h){ const c=document.createElement("canvas"); c.width=w; c.height=h; return c; }
function loadImg(src){ return new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=src; }); }

async function prepare(pic){
  const img=await loadImg(`colorir/img/${pic.id}.webp`); const W=img.naturalWidth, H=img.naturalHeight;
  const t=mkCanvas(W,H), tc=t.getContext("2d"); tc.drawImage(img,0,0); const id=tc.getImageData(0,0,W,H), d=id.data;
  const gray=new Uint8Array(W*H);
  for(let i=0;i<W*H;i++){ const g=d[i*4]; gray[i]=g; d[i*4]=0; d[i*4+1]=0; d[i*4+2]=0; d[i*4+3]=255-g; }
  const line=mkCanvas(W,H); line.getContext("2d").putImageData(id,0,0);
  const paint=mkCanvas(W,H), pctx=paint.getContext("2d",{willReadFrequently:true}); pctx.fillStyle="#fff"; pctx.fillRect(0,0,W,H);
  return {W,H,gray,line,paint,pctx};
}

function strokePath(ctx,pts,color,w,a){
  ctx.save(); ctx.globalAlpha=a; ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineWidth=w; ctx.lineCap="round"; ctx.lineJoin="round";
  const n=pts.length/2;
  if(n===1){ ctx.beginPath(); ctx.arc(pts[0],pts[1],w/2,0,Math.PI*2); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(pts[0],pts[1]);
    for(let i=1;i<n-1;i++){ const x=pts[i*2],y=pts[i*2+1],nx=(x+pts[i*2+2])/2,ny=(y+pts[i*2+3])/2; ctx.quadraticCurveTo(x,y,nx,ny); }
    ctx.lineTo(pts[(n-1)*2],pts[(n-1)*2+1]); ctx.stroke(); }
  ctx.restore();
}

/* balde: preenche a área clicada (respeitando linha e o que já foi pintado com outra cor).
   Fecha frestas nos traços: as linhas viram "paredes" engordadas (4px → 2px → 0px) pra tinta não vazar por buraquinhos. */
const WALLS=new WeakMap();
function dil(a,W,H,r){ const b=new Uint8Array(W*H);
  for(let y=0;y<H;y++){ const o=y*W; let n=0; for(let x=0;x<=r&&x<W;x++) n+=a[o+x];
    for(let x=0;x<W;x++){ b[o+x]=n>0?1:0; const ad=x+r+1, rm=x-r; if(ad<W) n+=a[o+ad]; if(rm>=0) n-=a[o+rm]; } }
  const c=new Uint8Array(W*H);
  for(let x=0;x<W;x++){ let n=0; for(let y=0;y<=r&&y<H;y++) n+=b[y*W+x];
    for(let y=0;y<H;y++){ c[y*W+x]=n>0?1:0; const ad=y+r+1, rm=y-r; if(ad<H) n+=b[ad*W+x]; if(rm>=0) n-=b[rm*W+x]; } }
  return c; }
function wallFor(c,r){ let m=WALLS.get(c); if(!m){ m={}; WALLS.set(c,m); } if(m[r]) return m[r]; const {gray,W,H}=c; let a=new Uint8Array(W*H); for(let i=0;i<W*H;i++) a[i]=gray[i]<BAR?1:0; m[r]=r>0?dil(a,W,H,r):a; return m[r]; }
function floodFill(c,sx,sy,color){
  const ctx=c.pctx, gray=c.gray, W=c.W, H=c.H;
  let si=sy*W+sx;
  if(gray[si]<BAR){ let f=-1; for(let r=1;r<=8&&f<0;r++) for(let dy=-r;dy<=r&&f<0;dy++) for(let dx=-r;dx<=r;dx++){ const x=sx+dx,y=sy+dy; if(x<0||y<0||x>=W||y>=H) continue; if(gray[y*W+x]>=BAR){ f=y*W+x; break; } } if(f<0) return null; si=f; }
  const img=ctx.getImageData(0,0,W,H), d=img.data; const sr=d[si*4], sg=d[si*4+1], sbl=d[si*4+2]; const [tr,tg,tb]=rgb(color);
  if(Math.abs(sr-tr)+Math.abs(sg-tg)+Math.abs(sbl-tb)<4) return null;
  const region=wall=>{
    const mask=new Uint8Array(W*H); let area=0;
    const ok=i=>{ if(mask[i]||wall[i]) return false; const p=i*4; return Math.abs(d[p]-sr)+Math.abs(d[p+1]-sg)+Math.abs(d[p+2]-sbl)<=TOL; };
    const st=[si]; let minx=W,maxx=0,miny=H,maxy=0;
    while(st.length){ const i=st.pop(); if(!ok(i)) continue; const y=(i/W)|0, x=i-y*W; let l=x; while(l>0&&ok(y*W+l-1)) l--; let r=x; while(r<W-1&&ok(y*W+r+1)) r++;
      for(let xx=l;xx<=r;xx++) mask[y*W+xx]=1; area+=r-l+1;
      if(l<minx) minx=l; if(r>maxx) maxx=r; if(y<miny) miny=y; if(y>maxy) maxy=y;
      for(const ny of [y-1,y+1]){ if(ny<0||ny>=H) continue; let run=false; for(let xx=l;xx<=r;xx++){ const j=ny*W+xx; if(ok(j)){ if(!run){ st.push(j); run=true; } } else run=false; } } }
    return maxx<minx?null:{mask,area,minx,maxx,miny,maxy}; };
  let res=null, ru=0;
  for(const r of [4,2,0]){ const wall=wallFor(c,r); if(r>0&&wall[si]) continue; const m=region(wall); if(!m) continue; if(r>0&&m.area<40) continue; res=m; ru=r; break; }
  if(!res) return null;
  if(res.area>W*H*.35){ const w8=wallFor(c,8); if(!w8[si]){ const m2=region(w8); if(m2&&m2.area>=40&&m2.area<res.area*.6){ res=m2; ru=8; } } }
  const {mask,minx,maxx,miny,maxy}=res; const pad=ru+4;
  /* engorda por baixo da linha (e recupera a faixa comida pela parede) pra não sobrar halo branco */
  const x0=Math.max(0,minx-pad), x1=Math.min(W-1,maxx+pad), y0=Math.max(0,miny-pad), y1=Math.min(H-1,maxy+pad);
  const passes=ru>0?ru+2:2;
  for(let pass=0;pass<passes;pass++){ const add=[]; for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const i=y*W+x; if(mask[i]||gray[i]<DK) continue; if(ru===0&&gray[i]>=BAR) continue;
      if((x>0&&mask[i-1])||(x<W-1&&mask[i+1])||(y>0&&mask[i-W])||(y<H-1&&mask[i+W])) add.push(i); } for(const i of add) mask[i]=1; }
  const bx=x0, by=y0, bw=x1-x0+1, bh=y1-y0+1; const before=ctx.getImageData(bx,by,bw,bh);
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const i=y*W+x; if(mask[i]){ const p=i*4; d[p]=tr; d[p+1]=tg; d[p+2]=tb; d[p+3]=255; } }
  ctx.putImageData(img,0,0,bx,by,bw,bh);
  return {x:bx,y:by,w:bw,h:bh,before};
}

function boxOf(pts,w,W,H){ let a=1e9,b=1e9,c=-1,d=-1; for(let i=0;i<pts.length;i+=2){ a=Math.min(a,pts[i]); c=Math.max(c,pts[i]); b=Math.min(b,pts[i+1]); d=Math.max(d,pts[i+1]); }
  const m=Math.ceil(w/2)+3; const x=Math.max(0,Math.floor(a-m)), y=Math.max(0,Math.floor(b-m)); return {x,y,w:Math.min(W,Math.ceil(c+m))-x,h:Math.min(H,Math.ceil(d+m))-y}; }

/* aplica uma operação e devolve o quadro pra desfazer */
function applyOp(c,op){
  if(op.k==="f") return floodFill(c,op.x,op.y,op.c);
  if(op.k==="p"||op.k==="e"){ const bx=boxOf(op.pts,op.w,c.W,c.H); const before=c.pctx.getImageData(bx.x,bx.y,bx.w,bx.h);
    strokePath(c.pctx,op.pts,op.k==="e"?"#ffffff":op.c,op.w,op.k==="e"?1:op.a); return {x:bx.x,y:bx.y,w:bx.w,h:bx.h,before}; }
  if(op.k==="x"){ const before=c.pctx.getImageData(0,0,c.W,c.H); c.pctx.fillStyle="#fff"; c.pctx.fillRect(0,0,c.W,c.H); return {x:0,y:0,w:c.W,h:c.H,before}; }
  return null;
}
function pushHist(c,op,box){ c.ops.push(op); if(!box) return; c.hist.push({op,box}); c.redo=[]; let bytes=c.hist.reduce((s,h)=>s+h.box.before.data.length,0); while((c.hist.length>60||bytes>90e6)&&c.hist.length>1){ bytes-=c.hist.shift().box.before.data.length; } }
function doOp(op){ const box=applyOp(cur,op); if(op.k==="f"&&!box){ toast("Essa área já tá dessa cor 🙂"); return; } pushHist(cur,op,box||{x:0,y:0,w:1,h:1,before:cur.pctx.getImageData(0,0,1,1)}); changed(); }
function undo(){ const h=cur.hist.pop(); if(!h) return; cur.pctx.putImageData(h.box.before,h.box.x,h.box.y); cur.ops.pop(); cur.redo.push(h.op); changed(); }
function redo(){ const op=cur.redo.pop(); if(!op) return; const box=applyOp(cur,op); cur.ops.push(op); cur.hist.push({op,box}); changed(); }

/* ---------- salvar a pintura ---------- */
let saveT=null;
function changed(){ cur.dirty=true; setStatus("salvando…"); clearTimeout(saveT); saveT=setTimeout(flush,1400); syncBtns(); }
function setStatus(t){ const s=$("#cl2-st"); if(s) s.textContent=t; }
function composite(w){ const c=cur, h=Math.round(w*c.H/c.W); const o=mkCanvas(w,h), x=o.getContext("2d"); x.imageSmoothingQuality="high"; x.drawImage(c.paint,0,0,w,h); x.drawImage(c.line,0,0,w,h); return o; }
async function flush(){ if(!cur||!cur.dirty) return; clearTimeout(saveT); const c=cur; c.dirty=false;
  const ops=c.ops.slice(); const key=c.pic.id;
  const st={ops,n:ops.length,done:c.done,at:Date.now()};
  const empty=!ops.length; mine[key]=empty?undefined:{n:ops.length,done:c.done}; if(empty) delete mine[key];
  LSset("cl2:mine",mine); const okLocal=LSset(`cl2:op:${uid()}:${key}`,st);
  let ok=false;
  if(empty){ if(sb&&S.me){ try{ await sb.from("games").delete().in("id",[rowId(uid(),key),thId(uid(),key)]); ok=true; }catch(e){} } }
  else { const th=composite(400).toDataURL("image/jpeg",.68); ok=await dbSet(rowId(uid(),key),st); if(ok) await dbSet(thId(uid(),key),{th,done:c.done,n:ops.length,at:st.at}); }
  setStatus(ok?"salvo ✓":(okLocal?"salvo neste aparelho":"não consegui salvar")); }

async function loadSaved(pic){ const a=LSget(`cl2:op:${uid()}:${pic.id}`); const b=await dbGet(rowId(uid(),pic.id)); const best=[a,b].filter(Boolean).sort((x,y)=>(y.at||0)-(x.at||0))[0]; return best||{ops:[],done:false}; }

/* ---------- abrir / fechar ---------- */
async function openPic(id){ const pic=itemOf(id); if(!pic) return; const box=$("#cl2-body"); box.innerHTML='<div class="spinner"></div>';
  await loadPals();
  let c; try{ c=await prepare(pic); }catch(e){ toast("Não consegui abrir o desenho 😕"); cur=null; const bx=$("#cl2-body"); if(bx) bx.classList.remove("cl-ed"); document.documentElement.classList.remove("cl-open"); return render(); }
  const sv=await loadSaved(pic); c.pic=pic; c.ops=[]; c.hist=[]; c.redo=[]; c.done=!!sv.done; c.dirty=false; cur=c;
  drawEditor();
  if((sv.ops||[]).length){ setStatus("carregando pintura…"); for(let i=0;i<sv.ops.length;i++){ if(cur!==c) return; const op=sv.ops[i]; applyOp(c,op); c.ops.push(op); if(i%4===3) await tick(); } setStatus("salvo ✓"); }
  syncBtns(); }
async function closePic(){ await flush(); cur=null; const b=$("#cl2-body"); if(b) b.classList.remove("cl-ed"); document.documentElement.classList.remove("cl-open"); render(); }

/* ---------- editor ---------- */
function syncBtns(){ if(!cur) return; const u=$("#cl2-undo"), r=$("#cl2-redo"); if(u) u.disabled=!cur.hist.length; if(r) r.disabled=!cur.redo.length; const d=$("#cl2-done"); if(d) d.textContent=cur.done?"✓ pronto":"✓ terminei"; }
const ZSTEPS=[1,1.5,2,3,4,6,8];
function fitSize(){ const st=$("#cl2-stage"); if(!st||!cur) return [0,0]; const sw=st.clientWidth-6, sh=st.clientHeight-6; const f=Math.min(sw/cur.W,sh/cur.H); return [cur.W*f,cur.H*f]; }
function applyZoom(fx,fy){ const w=$("#cl2-wrap"), st=$("#cl2-stage"); if(!w||!st||!cur) return;
  const ow=w.offsetWidth||1, oh=w.offsetHeight||1; const px=fx==null?.5:fx, py=fy==null?.5:fy;
  const cx=(st.scrollLeft+st.clientWidth*px)/Math.max(ow,st.clientWidth), cy=(st.scrollTop+st.clientHeight*py)/Math.max(oh,st.clientHeight);
  const [fw,fh]=fitSize(); w.style.width=Math.round(fw*T.zoom)+"px"; w.style.height=Math.round(fh*T.zoom)+"px";
  const nw=w.offsetWidth, nh=w.offsetHeight;
  st.scrollLeft=cx*Math.max(nw,st.clientWidth)-st.clientWidth*px; st.scrollTop=cy*Math.max(nh,st.clientHeight)-st.clientHeight*py;
  const z=$("#cl2-zoom"); if(z) z.textContent=(Math.round(T.zoom*10)/10)+"×"; }
function zoomBy(dir){ const i=ZSTEPS.findIndex(v=>v>=T.zoom-.01); let k=i<0?ZSTEPS.length-1:i; k=Math.max(0,Math.min(ZSTEPS.length-1,k+dir)); T.zoom=ZSTEPS[k]; applyZoom(); }
function drawEditor(){
  const box=$("#cl2-body"); box.innerHTML=""; box.classList.add("cl-ed"); const c=cur; document.documentElement.classList.add("cl-open");
  const main=el("div","cl-main");
  const left=el("div","cl-left"); const TL=[["fill","🪣","balde"],["pen","🖊️","caneta"],["erase","🧽","borracha"],["pick","💧","conta-gotas"],["move","✋","mover"]];
  TL.forEach(([k,ic,lb])=>{ const b=el("button",null,ic); b.setAttribute("aria-label",lb); b.title=lb; b.dataset.tool=k; b.setAttribute("aria-pressed",String(T.tool===k)); b.onclick=()=>{ T.tool=k; $$tb(); sliders(); wrapMode(); }; left.append(b); });
  left.append(el("hr"));
  const u=el("button",null,"↶"); u.id="cl2-undo"; u.setAttribute("aria-label","desfazer"); u.onclick=undo; const r=el("button",null,"↷"); r.id="cl2-redo"; r.setAttribute("aria-label","refazer"); r.onclick=redo;
  const zp=el("button","zm","＋"); zp.setAttribute("aria-label","mais zoom"); zp.onclick=()=>zoomBy(1);
  const zl=el("button","zm",T.zoom+"×"); zl.id="cl2-zoom"; zl.setAttribute("aria-label","ajustar à tela"); zl.title="toque: ajustar à tela"; zl.onclick=()=>{ T.zoom=1; applyZoom(); };
  const zm=el("button","zm","－"); zm.setAttribute("aria-label","menos zoom"); zm.onclick=()=>zoomBy(-1);
  left.append(u,r,zp,zl,zm); main.append(left);
  const stage=el("div","cl-stage"); stage.id="cl2-stage"; const wrap=el("div","cl-wrap"); wrap.id="cl2-wrap";
  const live=mkCanvas(c.W,c.H); live.className="lv"; c.live=live; c.lctx=live.getContext("2d"); c.line.className="ln"; c.paint.className="pt";
  wrap.append(c.paint,live,c.line); stage.append(wrap); main.append(stage);
  const sl=el("div","cl-sl"); sl.id="cl2-sl"; main.append(sl);
  box.append(main);
  box.append(dock());
  const foot=el("div","cl-foot");
  foot.append(btn("‹ voltar","sm back2",closePic));
  const d=btn(c.done?"✓ pronto":"✓ terminei","sm",()=>{ c.done=!c.done; c.dirty=true; flush(); syncBtns(); toast(c.done?"Pintura marcada como pronta 💗":"Voltou pra em andamento"); }); d.id="cl2-done";
  const tlb=btn("🎬","sm",timelapse); tlb.setAttribute("aria-label","timelapse");
  const dlb=btn("⬇","sm",download); dlb.setAttribute("aria-label","baixar png");
  const clb=btn("🧹","sm",()=>{ if(!c.ops.length) return; if(confirm("Limpar toda a pintura? Dá pra desfazer logo depois com ↶.")) doOp({k:"x"}); }); clb.setAttribute("aria-label","limpar tudo");
  foot.append(d,tlb,dlb,clb);
  const st=el("span","cl-st","salvo ✓"); st.id="cl2-st"; foot.append(st);
  box.append(foot);
  requestAnimationFrame(()=>{ applyZoom(); wrapMode(); bindDraw(c.line); bindPinch(stage); sliders(); syncBtns(); }); }
const $$tb=()=>document.querySelectorAll("#cl2-body .cl-left [data-tool]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tool===T.tool)));
function wrapMode(){ const w=$("#cl2-wrap"); if(w) w.classList.toggle("mv",T.tool==="move"); }
function sliders(){ const s=$("#cl2-sl"); if(!s) return; s.innerHTML=""; s.style.display=(T.tool==="pen"||T.tool==="erase")?"flex":"none"; if(T.tool!=="pen"&&T.tool!=="erase") return;
  const a=el("label",null,"espessura "); const i=el("input"); i.type="range"; i.min=2; i.max=90; i.value=T.size; i.oninput=()=>{ T.size=+i.value; }; a.append(i); s.append(a);
  if(T.tool==="pen"){ const b=el("label",null,"opacidade "); const j=el("input"); j.type="range"; j.min=10; j.max=100; j.value=Math.round(T.alpha*100); j.oninput=()=>{ T.alpha=+j.value/100; }; b.append(j); s.append(b); } }
/* pinça com dois dedos: zoom e arrastar (a caneta de um dedo continua desenhando) */
function bindPinch(stage){
  const P=new Map(); let d0=0, z0=1, m0=null;
  const mid=()=>{ const v=[...P.values()]; return [(v[0].x+v[1].x)/2,(v[0].y+v[1].y)/2]; }, dist=()=>{ const v=[...P.values()]; return Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y); };
  stage.addEventListener("pointerdown",e=>{ P.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(P.size===2){ cur.pinch=true; if(cur.abortStroke) cur.abortStroke(); d0=dist(); z0=T.zoom; m0=mid(); } },true);
  stage.addEventListener("pointermove",e=>{ if(!P.has(e.pointerId)) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(P.size===2&&cur.pinch){ e.preventDefault(); const nz=Math.max(1,Math.min(8,z0*dist()/d0)); const m=mid(); const r=stage.getBoundingClientRect();
      const dx=m0[0]-m[0], dy=m0[1]-m[1]; m0=m; if(Math.abs(nz-T.zoom)>.02){ T.zoom=nz; applyZoom((m[0]-r.left)/r.width,(m[1]-r.top)/r.height); } stage.scrollLeft+=dx; stage.scrollTop+=dy; } },true);
  const up=e=>{ P.delete(e.pointerId); if(P.size<2) setTimeout(()=>{ if(P.size<2&&cur) cur.pinch=false; },60); };
  stage.addEventListener("pointerup",up,true); stage.addEventListener("pointercancel",up,true);
  stage.addEventListener("wheel",e=>{ if(!(e.ctrlKey||e.metaKey)) return; e.preventDefault(); const r=stage.getBoundingClientRect(); T.zoom=Math.max(1,Math.min(8,T.zoom*(e.deltaY<0?1.15:1/1.15))); applyZoom((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height); },{passive:false});
  window.addEventListener("resize",()=>{ if(cur) applyZoom(); }); }

/* desenho com ponteiro */
function bindDraw(cv){
  let down=false, pts=[], last=null, pid=null;
  const pos=e=>{ const r=cv.getBoundingClientRect(); return [Math.max(0,Math.min(cur.W-1,Math.round((e.clientX-r.left)*cur.W/r.width))),Math.max(0,Math.min(cur.H-1,Math.round((e.clientY-r.top)*cur.H/r.height)))]; };
  cur.abortStroke=()=>{ if(down){ down=false; pts=[]; try{ cur.lctx.clearRect(0,0,cur.W,cur.H); }catch(_){} } };
  cv.addEventListener("pointerdown",e=>{ if(T.tool==="move"||!cur||cur.pinch) return; e.preventDefault(); const [x,y]=pos(e);
    if(T.tool==="fill"){ doOp({k:"f",x,y,c:T.color}); useCol(T.color,true); return; }
    if(T.tool==="pick"){ const p=cur.pctx.getImageData(x,y,1,1).data; setColor(hex(p[0],p[1],p[2])); T.tool="fill"; $$tb(); sliders(); wrapMode(); toast("Cor copiada 💧"); return; }
    down=true; pid=e.pointerId; try{ cv.setPointerCapture(pid); }catch(_){} pts=[x,y]; last=[x,y];
    cur.lctx.clearRect(0,0,cur.W,cur.H); cur.live.style.opacity=T.tool==="pen"?T.alpha:1; strokePath(cur.lctx,pts,T.tool==="erase"?"#ffffff":T.color,T.size,1); });
  cv.addEventListener("pointermove",e=>{ if(!down||e.pointerId!==pid||cur.pinch) return; e.preventDefault(); const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
    for(const ev of (evs.length?evs:[e])){ const [x,y]=pos(ev); if(Math.abs(x-last[0])+Math.abs(y-last[1])<2) continue; pts.push(x,y); strokePath(cur.lctx,[last[0],last[1],x,y],T.tool==="erase"?"#ffffff":T.color,T.size,1); last=[x,y]; } });
  const end=e=>{ if(!down||(e&&e.pointerId!==pid)) return; down=false; cur.lctx.clearRect(0,0,cur.W,cur.H);
    const op=T.tool==="erase"?{k:"e",w:T.size,pts}:{k:"p",c:T.color,w:T.size,a:T.alpha,pts}; pts=[]; doOp(op); if(op.k==="p") useCol(T.color,true); };
  cv.addEventListener("pointerup",end); cv.addEventListener("pointercancel",end);
  cv.addEventListener("contextmenu",e=>e.preventDefault());
}

/* cores e paletas */
function setColor(h){ T.color=h; const sw=$("#cl2-cur"); if(sw) sw.style.background=h; const ci=$("#cl2-ci"); if(ci) ci.value=h; document.querySelectorAll("#cl2-sw button[data-c]").forEach(b=>b.classList.toggle("on",b.dataset.c.toLowerCase()===h.toLowerCase())); }
function useCol(h){ setColor(h); }
function dock(){
  const d=el("div","cl-dock");
  const lab=el("label","cl-curc"); lab.id="cl2-cur"; lab.style.background=T.color; lab.title="escolher qualquer cor"; const ci=el("input"); ci.type="color"; ci.id="cl2-ci"; ci.value=T.color; ci.oninput=()=>setColor(ci.value); lab.append(ci);
  const pm=el("button","cl-pm","🎨"); pm.setAttribute("aria-label","paletas"); pm.onclick=palSheet;
  const side=el("div","cl-side"); side.append(lab,pm); d.append(side);
  const sw=el("div","cl-sw"); sw.id="cl2-sw"; const mp=palMine();
  palCols().forEach((c,i)=>{ const b=el("button"); b.style.background=c; b.dataset.c=c; b.setAttribute("aria-label","cor "+c); if(c.toLowerCase()===T.color.toLowerCase()) b.classList.add("on");
    b.onclick=()=>{ if(mp&&T.editPal){ mp.c.splice(i,1); savePals(); redock(); return; } setColor(c); };
    if(mp&&T.editPal){ b.append(el("u",null,"×")); } sw.append(b); });
  d.append(sw);
  d.id="cl2-dock"; return d; }
function palSheet(){ const old=$("#cl2-pop"); if(old){ old.remove(); return; }
  const pop=el("div","cl-pop"); pop.id="cl2-pop"; const mp=palMine();
  const close=()=>pop.remove();
  const hd=el("div","cl-pophd"); hd.append(el("b",null,"paletas")); const x=el("button",null,"✕"); x.onclick=close; hd.append(x); pop.append(hd);
  const ch=el("div","chips");
  const names=["base"].concat(Object.keys(SUG)).concat(pals.list.map(p=>p.n));
  names.forEach(n=>{ const b=el("button",null,(pals.list.some(p=>p.n===n)?"✦ ":"")+n); b.setAttribute("aria-pressed",String(pals.sel===n)); b.onclick=()=>{ pals.sel=n; T.editPal=false; savePals(); redock(); close(); }; ch.append(b); });
  const nw=el("button",null,"＋ nova paleta"); nw.onclick=()=>{ const n=(prompt("Nome da paleta:")||"").trim().slice(0,24); if(!n) return; if(["base"].concat(Object.keys(SUG)).includes(n)||pals.list.some(p=>p.n===n)){ toast("Já existe uma paleta com esse nome"); return; } pals.list.push({n,c:[T.color]}); pals.sel=n; T.editPal=true; savePals(); redock(); close(); }; ch.append(nw);
  pop.append(ch);
  if(mp){ const row=el("div","cl-row");
    row.append(btn("＋ cor atual","sm",()=>{ if(mp.c.some(x=>x.toLowerCase()===T.color.toLowerCase())) return toast("Essa cor já tá na paleta"); if(mp.c.length>=40) return toast("Máximo de 40 cores"); mp.c.push(T.color); savePals(); redock(); close(); }));
    row.append(btn(T.editPal?"pronto":"tirar cores","sm",()=>{ T.editPal=!T.editPal; redock(); close(); }));
    row.append(btn("renomear","sm",()=>{ const n=(prompt("Novo nome:",mp.n)||"").trim().slice(0,24); if(!n||n===mp.n) return; if(pals.list.some(p=>p.n===n)||n==="base"||SUG[n]) return toast("Já existe uma paleta com esse nome"); mp.n=n; pals.sel=n; savePals(); redock(); close(); }));
    row.append(btn("apagar paleta","sm",()=>{ if(!confirm(`Apagar a paleta "${mp.n}"?`)) return; pals.list=pals.list.filter(p=>p!==mp); pals.sel="base"; T.editPal=false; savePals(); redock(); close(); }));
    pop.append(row); }
  $("#cl2-body").append(pop); }
function redock(){ const o=$("#cl2-dock"); if(o) o.replaceWith(dock()); }

/* baixar png */
function download(){ const o=composite(cur.W); o.toBlob(b=>{ if(!b) return toast("Não consegui gerar a imagem"); const a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download=cur.pic.id+"-"+cur.pic.cat+".png"; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); toast("Imagem salva 🎨"); },"image/png"); }

/* ---------- timelapse ---------- */
async function timelapse(){
  const c=cur; if(!c||!c.ops.length) return toast("Pinta alguma coisa primeiro 🙂");
  const ov=el("div","cl-tl"); const card=el("div"); const CW=540, CH=Math.round(CW*c.H/c.W);
  const comp=mkCanvas(CW,CH), cx=comp.getContext("2d"); card.append(el("p","muted","timelapse da pintura")); card.append(comp);
  const row=el("div","cl-row"); row.style.marginTop="10px"; const rec=typeof MediaRecorder!=="undefined"&&comp.captureStream; let mr=null,chunks=[],mime="",stopped=false,finished=false;
  const bPlay=btn("▶ assistir","sm"), bRec=rec?btn("⬇ baixar vídeo","sm"):null, bX=btn("fechar","sm");
  row.append(bPlay); if(bRec) row.append(bRec); row.append(bX); card.append(row); ov.append(card); document.body.append(ov);
  const t=mkCanvas(c.W,c.H), tctx=t.getContext("2d",{willReadFrequently:true}); const tc={W:c.W,H:c.H,gray:c.gray,pctx:tctx};
  const frame=(src)=>{ cx.fillStyle="#fff"; cx.fillRect(0,0,CW,CH); cx.drawImage(src,0,0,CW,CH); cx.drawImage(c.line,0,0,CW,CH); };
  tctx.fillStyle="#fff"; tctx.fillRect(0,0,c.W,c.H); frame(c.paint);
  let alive=true; bX.onclick=()=>{ alive=false; stopped=true; try{ mr&&mr.state!=="inactive"&&mr.stop(); }catch(e){} ov.remove(); };
  async function play(record){
    bPlay.disabled=true; if(bRec) bRec.disabled=true; finished=false; chunks=[];
    tctx.fillStyle="#fff"; tctx.fillRect(0,0,c.W,c.H); frame(t);
    if(record){ mime=["video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(m=>{ try{ return MediaRecorder.isTypeSupported(m); }catch(e){ return false; } })||""; try{ mr=new MediaRecorder(comp.captureStream(30),mime?{mimeType:mime,videoBitsPerSecond:3e6}:{}); }catch(e){ mr=null; toast("Esse aparelho não grava vídeo 😕"); }
      if(mr){ mr.ondataavailable=e=>{ if(e.data&&e.data.size) chunks.push(e.data); }; mr.onstop=()=>{ if(stopped||!chunks.length) return; const type=(mime||"video/webm").split(";")[0]; const blob=new Blob(chunks,{type}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="timelapse-"+c.pic.id+(type.includes("mp4")?".mp4":".webm"); document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),8000); toast("Vídeo salvo 🎬"); }; mr.start(); } }
    const total=c.ops.reduce((s,o)=>s+(o.k==="f"?25:o.k==="x"?25:o.pts.length/2+3),0); const FR=Math.max(c.ops.length,Math.min(720,Math.max(240,Math.round(total/6)))); const per=total/FR;
    let oi=0, pi=0, budget=0;
    await new Promise(done=>{ const step=()=>{ if(!alive) return done(); budget+=per; let guard=0;
        while(oi<c.ops.length&&budget>0&&guard++<5000){ const op=c.ops[oi];
          if(op.k==="f"||op.k==="x"){ applyOp(tc,op); budget-=25; oi++; pi=0; }
          else { const n=op.pts.length/2; const take=Math.max(1,Math.min(n-pi,Math.floor(budget))); const a=Math.max(0,pi-1), b=pi+take; const seg=op.pts.slice(a*2,b*2); if(seg.length>=2) strokePath(tctx,seg.length===2?[seg[0],seg[1]]:seg,op.k==="e"?"#fff":op.c,op.w,op.k==="e"?1:op.a); pi=b; budget-=take+1; if(pi>=n){ oi++; pi=0; } } }
        frame(t); if(oi<c.ops.length) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
    if(!alive) return; frame(c.paint); await new Promise(r=>setTimeout(r,record?900:200)); finished=true;
    if(mr&&mr.state!=="inactive") mr.stop(); bPlay.disabled=false; if(bRec) bRec.disabled=false; bPlay.textContent="▶ ver de novo"; }
  bPlay.onclick=()=>play(false); if(bRec) bRec.onclick=()=>play(true);
  play(false); }

/* ---------- lista de desenhos e galeria ---------- */
function drawTabs(box){ const t=el("div","chips cl-tabs"); [["desenhos","🎨 desenhos"],["galeria","🖼️ galeria das duas"]].forEach(([k,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(tab===k)); b.onclick=()=>{ tab=k; render(); }; t.append(b); }); box.append(t); }
function drawCats(box){ const ch=el("div","chips cl-tabs"); [["todos","todos"]].concat(CATS).forEach(([k,l])=>{ const n=k==="todos"?ITEMS.length:ITEMS.filter(i=>i.cat===k).length; const b=el("button",null,`${nice(l)} ${n}`); b.setAttribute("aria-pressed",String(catSel===k)); b.onclick=()=>{ catSel=k; render(); }; ch.append(b); }); box.append(ch); }
function drawGrid(box){
  drawCats(box);
  const row=el("div","cl-row"); const doneN=Object.values(mine).filter(m=>m&&m.done).length, startN=Object.values(mine).filter(m=>m&&!m.done&&m.n).length;
  row.append(el("span","muted",`${ITEMS.length} desenhos · ${doneN} prontos · ${startN} em andamento`)); row.append(btn("🎲 surpresa","sm",()=>{ const L=ITEMS.filter(i=>catSel==="todos"||i.cat===catSel); openPic(L[Math.floor(Math.random()*L.length)].id); })); box.append(row);
  const g=el("div","cl-grid"); ITEMS.filter(i=>catSel==="todos"||i.cat===catSel).forEach(i=>{ const b=el("button","cl-card"); const im=el("img"); im.loading="lazy"; im.alt=i.t; im.src=`colorir/th/${i.id}.webp`; b.append(im,el("small",null,nice(i.t))); const m=mine[i.id]; if(m&&m.n) b.append(el("i",null,m.done?"✓":"✎")); b.onclick=()=>openPic(i.id); g.append(b); }); box.append(g); }
async function drawGallery(box){
  drawCats(box); const holder=el("div"); holder.innerHTML='<div class="spinner"></div>'; box.append(holder);
  let rows=[]; try{ const {data,error}=await sb.from("games").select("id,state").like("id","pinturath:%").limit(400); if(error) throw error; rows=data||[]; }catch(e){ holder.innerHTML=""; holder.append(el("p","empty","Não consegui abrir a galeria agora. Tenta de novo daqui a pouco.")); return; }
  const by={}; rows.forEach(r=>{ const [,u,p]=r.id.split(":"); if(!r.state||!r.state.th) return; (by[p]=by[p]||[]).push({u,...r.state}); });
  const ids=Object.keys(by).filter(p=>{ const it=itemOf(p); return it&&(catSel==="todos"||it.cat===catSel); }).sort((a,b)=>Math.max(...by[b].map(x=>x.at||0))-Math.max(...by[a].map(x=>x.at||0)));
  holder.innerHTML=""; if(!ids.length){ holder.append(el("p","empty","Ainda não tem pintura salva nesse tema. Pinta um desenho e ele aparece aqui 💗")); return; }
  const people=[S.me].concat((S.members||[]).filter(m=>m!==S.me)).filter(Boolean).slice(0,2); const gal=el("div","cl-gal");
  ids.forEach(p=>{ const it=itemOf(p), card=el("div","cl-gc"); card.append(el("h4",null,nice(it.t)+" · "+nice(catLabel(it.cat)))); const pr=el("div","cl-gp");
    people.forEach(u=>{ const f=el("figure"); const x=by[p].find(y=>y.u===u); if(x){ const im=el("img"); im.src=x.th; im.alt="pintura de "+nameOf(u); im.onclick=()=>{ if(window.openLight) window.openLight(x.th,`${nameOf(u)} · ${nice(it.t)}`); }; f.append(im); } else f.append(el("div","em","ainda não pintou")); f.append(el("figcaption",null,(u===S.me?"você":nameOf(u))+(x&&x.done?" ✓":""))); pr.append(f); });
    card.append(pr); gal.append(card); });
  holder.append(gal); }

async function render(){ const box=$("#cl2-body"); if(!box) return; if(cur) return drawEditor(); box.innerHTML=""; drawTabs(box); if(tab==="galeria") return drawGallery(box); drawGrid(box); }
LOADERS.colorir2=async()=>{ await loadPals(); await loadMine(); render(); };
document.addEventListener("visibilitychange",()=>{ if(document.hidden) flush(); });
window.addEventListener("pagehide",()=>{ flush(); });
window.BeleColorir2={open:openPic,render,flush,_t:()=>({cur,T,pals,mine}),_doOp:doOp,_undo:undo,_redo:redo};
})();
