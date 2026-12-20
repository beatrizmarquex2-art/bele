/* ======== BELE · cartõezinhos com colagem ======== */
(function(){
const {S,sb,$,el,toast,nameOf,LOADERS}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
PARENT.cartoes="nos"; PARENT.cartao="cartoes";
const W=900,H=1200;
const FONTS=[["Caveat","manuscrito"],["Pacifico","fofinha"],["Playfair Display","elegante"],["Amatic SC","fininha"],["Patrick Hand","caderno"],["Pixelify Sans","pixel"],["system-ui","normal"]];
const COLORS=["#2a1622","#ffffff","#ff5fa2","#d6336c","#e23b3b","#ff8a3d","#ffd84d","#3aa65a","#3d7bff","#7a4bd6","#8a5a3b","#ffc6df"];
const STK={amor:"💗 💖 💘 💝 💞 💕 💓 ❤️‍🔥 🫶 😘 😍 🥰 💋 🌹 💐 💌 🔐 🗝️ 💍 👩‍❤️‍👩 👭",fofos:"🐶 🐕 🐱 🐰 🐻 🧸 🐥 🦋 🐝 🐞 🦄 🌈 ☁️ ⭐ ✨ 🌙 ☀️ 🍀 🌸 🌷 🌻",comidinha:"🍓 🍒 🧁 🍰 🍩 🍪 🍫 🍦 🍕 🍿 ☕ 🧋 🍷 🥂 🍉 🍑",coisinhas:"🎀 🎁 🎈 🎉 🕯️ 📸 🎧 🎸 🥁 📚 ✏️ 💄 👑 💎 🔮 🪩"};
const WORDS=["te amo","saudade","minha","sua","bom dia ☀️","boa noite 🌙","pra você","linda","xoxo","obrigada","desculpa 🥺","feliz aniversário","volta logo","orgulho de você","você é tudo"];
const TAPES=["#ffb3cf","#b8e3ff","#fff1a8","#c9f2c7","#e3d0ff"];
const BGS=[["rosa","rosinha"],["ceu","céu"],["papel","papel de carta"],["coracoes","coraçõezinhos"],["xadrez","xadrez"],["estrelas","noite"],["kraft","kraft"],["menta","menta"],["lilas","lilás"]];
let card=null, sel=-1, tab="fundo", mode="move", inkColor="#ff5fa2", inkSize=10, history=[];
const imgs={};
function blank(){ return {bg:"rosa",bgImg:null,items:[]}; }
function snap(){ history.push(JSON.stringify(card,(k,v)=>k==="_img"?undefined:v)); if(history.length>30) history.shift(); }

/* ---------- desenho ---------- */
function paintBg(x,c){ const g=(a,b)=>{ const gr=x.createLinearGradient(0,0,0,H); gr.addColorStop(0,a); gr.addColorStop(1,b); x.fillStyle=gr; x.fillRect(0,0,W,H); };
  if(c.bg==="foto"&&c.bgImg&&imgs[c.bgImg]&&imgs[c.bgImg].complete){ const im=imgs[c.bgImg], s=Math.max(W/im.naturalWidth,H/im.naturalHeight); x.drawImage(im,(W-im.naturalWidth*s)/2,(H-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s); return; }
  switch(c.bg){
    case "ceu": g("#bfe3ff","#fff0f7"); x.fillStyle="rgba(255,255,255,.8)"; [[150,180],[650,320],[300,900],[760,1050]].forEach(([a,b])=>{ x.beginPath(); x.ellipse(a,b,110,36,0,0,7); x.ellipse(a+60,b-24,70,34,0,0,7); x.ellipse(a-50,b-14,60,28,0,0,7); x.fill(); }); break;
    case "papel": x.fillStyle="#fffaf0"; x.fillRect(0,0,W,H); x.strokeStyle="#bcd6f2"; x.lineWidth=2; for(let y=180;y<H;y+=60){ x.beginPath(); x.moveTo(0,y); x.lineTo(W,y); x.stroke(); } x.strokeStyle="#f2a0a8"; x.beginPath(); x.moveTo(110,0); x.lineTo(110,H); x.stroke(); break;
    case "coracoes": x.fillStyle="#ffe3ee"; x.fillRect(0,0,W,H); x.fillStyle="#ffc2d8"; x.font="38px serif"; x.textAlign="center"; for(let y=40;y<H;y+=110) for(let i=0;i<9;i++) x.fillText("♥",i*110+((y/110)%2?55:0),y); break;
    case "xadrez": x.fillStyle="#fff"; x.fillRect(0,0,W,H); x.fillStyle="rgba(255,120,170,.28)"; for(let i=0;i<W;i+=60) x.fillRect(i,0,30,H); for(let j=0;j<H;j+=60) x.fillRect(0,j,W,30); break;
    case "estrelas": g("#1f1640","#4a2a6b"); x.fillStyle="#fff"; for(let i=0;i<140;i++){ const a=(i*7919)%W, b=(i*104729)%H, r=(i%5)/2+.6; x.globalAlpha=.4+(i%3)/4; x.beginPath(); x.arc(a,b,r,0,7); x.fill(); } x.globalAlpha=1; x.fillStyle="#fff6c8"; x.beginPath(); x.arc(720,180,70,0,7); x.fill(); x.fillStyle="#2a1d50"; x.beginPath(); x.arc(750,160,62,0,7); x.fill(); break;
    case "kraft": x.fillStyle="#d8b48a"; x.fillRect(0,0,W,H); x.fillStyle="rgba(90,60,30,.12)"; for(let i=0;i<900;i++){ x.fillRect((i*7919)%W,(i*104729)%H,2,2); } break;
    case "menta": g("#d9f5e8","#f6fffb"); x.fillStyle="rgba(80,190,150,.18)"; for(let y=30;y<H;y+=70) for(let i=0;i<W;i+=70) { x.beginPath(); x.arc(i+((y/70)%2?35:0),y,6,0,7); x.fill(); } break;
    case "lilas": g("#e8dcff","#fff0fb"); break;
    default: g("#ffd1e3","#fff1f7"); x.fillStyle="rgba(255,255,255,.55)"; for(let y=30;y<H;y+=70) for(let i=0;i<W;i+=70){ x.beginPath(); x.arc(i+((y/70)%2?35:0),y,7,0,7); x.fill(); } } }
function rr(x,X,Y,w,h,r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+w,Y,X+w,Y+h,r); x.arcTo(X+w,Y+h,X,Y+h,r); x.arcTo(X,Y+h,X,Y,r); x.arcTo(X,Y,X+w,Y,r); x.closePath(); }
function size(x,it){ if(it.t==="stk") return [130*it.s,130*it.s];
  if(it.t==="txt"){ x.font=`${it.f==="Pacifico"||it.f==="Playfair Display"?"":"600 "}${70*it.s}px "${it.f}",cursive`; const lines=it.v.split("\n"); const w=Math.max(...lines.map(l=>x.measureText(l).width),20); return [w+(it.bgc?50*it.s:10),lines.length*86*it.s+(it.bgc?30*it.s:0)]; }
  if(it.t==="lbl"){ x.font=`700 ${44*it.s}px "Patrick Hand",system-ui`; return [x.measureText(it.v).width+60*it.s,78*it.s]; }
  if(it.t==="tape") return [260*it.s,58*it.s];
  if(it.t==="img"){ const im=imgs[it.src]; const ar=im&&im.naturalWidth?im.naturalHeight/im.naturalWidth:1; const w=380*it.s; if(it.fr==="round") return [w,w]; return it.fr==="polaroid"?[w+40*it.s,w*ar+110*it.s]:[w,w*ar]; }
  return [0,0]; }
function drawItem(x,it){ if(it.t==="ink"){ x.strokeStyle=it.c; x.lineWidth=it.w; x.lineCap="round"; x.lineJoin="round"; x.beginPath(); for(let i=0;i<it.p.length;i+=2) i?x.lineTo(it.p[i],it.p[i+1]):x.moveTo(it.p[i],it.p[i+1]); if(it.p.length===2) x.lineTo(it.p[0]+.1,it.p[1]); x.stroke(); return; }
  const [w,h]=size(x,it); x.save(); x.translate(it.x,it.y); x.rotate(it.r||0);
  if(it.t==="stk"){ x.font=`${120*it.s}px serif`; x.textAlign="center"; x.textBaseline="middle"; x.fillText(it.v,0,4*it.s); }
  else if(it.t==="txt"){ const lines=it.v.split("\n"), lh=86*it.s; if(it.bgc){ x.fillStyle=it.bgc; rr(x,-w/2,-h/2,w,h,24*it.s); x.fill(); } x.fillStyle=it.c; x.textAlign="center"; x.textBaseline="middle"; x.font=`${it.f==="Pacifico"||it.f==="Playfair Display"?"":"600 "}${70*it.s}px "${it.f}",cursive`;
    lines.forEach((l,i)=>{ const y=(i-(lines.length-1)/2)*lh; if(it.ol){ x.lineWidth=10*it.s; x.strokeStyle=it.ol; x.lineJoin="round"; x.strokeText(l,0,y); } x.fillText(l,0,y); }); }
  else if(it.t==="lbl"){ x.shadowColor="rgba(0,0,0,.18)"; x.shadowBlur=10; x.shadowOffsetY=4; x.fillStyle=it.bgc||"#ff5fa2"; rr(x,-w/2,-h/2,w,h,h/2); x.fill(); x.shadowColor="transparent"; x.fillStyle=it.c||"#fff"; x.font=`700 ${44*it.s}px "Patrick Hand",system-ui`; x.textAlign="center"; x.textBaseline="middle"; x.fillText(it.v,0,3*it.s); }
  else if(it.t==="tape"){ x.globalAlpha=.82; x.fillStyle=it.c; x.beginPath(); const z=8*it.s; x.moveTo(-w/2,-h/2); for(let i=0;i<=6;i++) x.lineTo(-w/2+(i%2?z:0),-h/2+i*h/6); x.lineTo(w/2,h/2); for(let i=6;i>=0;i--) x.lineTo(w/2-(i%2?z:0),-h/2+i*h/6); x.closePath(); x.fill(); x.fillStyle="rgba(255,255,255,.35)"; for(let i=-w/2+20;i<w/2;i+=36) x.fillRect(i,-h/2,12,h); x.globalAlpha=1; }
  else if(it.t==="img"){ const im=imgs[it.src]; if(im&&im.complete&&im.naturalWidth){ const iw=380*it.s;
      if(it.fr==="polaroid"){ x.shadowColor="rgba(0,0,0,.25)"; x.shadowBlur=18; x.shadowOffsetY=8; x.fillStyle="#fff"; x.fillRect(-w/2,-h/2,w,h); x.shadowColor="transparent"; const ih=h-110*it.s; x.drawImage(im,-iw/2,-h/2+20*it.s,iw,ih); if(it.cap){ x.fillStyle="#3a2a33"; x.font=`${40*it.s}px "Caveat",cursive`; x.textAlign="center"; x.textBaseline="middle"; x.fillText(it.cap,0,h/2-45*it.s); } }
      else if(it.fr==="round"){ x.save(); x.beginPath(); x.arc(0,0,w/2,0,7); x.clip(); const s=Math.max(w/im.naturalWidth,w/im.naturalHeight); x.drawImage(im,-im.naturalWidth*s/2,-im.naturalHeight*s/2,im.naturalWidth*s,im.naturalHeight*s); x.restore(); x.strokeStyle="#fff"; x.lineWidth=12*it.s; x.beginPath(); x.arc(0,0,w/2,0,7); x.stroke(); }
      else { x.save(); rr(x,-w/2,-h/2,w,h,24*it.s); x.clip(); x.drawImage(im,-w/2,-h/2,w,h); x.restore(); }
      if(it.tp){ x.globalAlpha=.8; x.fillStyle=it.tp; x.save(); x.translate(0,-h/2); x.rotate(-.05); x.fillRect(-80*it.s,-22*it.s,160*it.s,44*it.s); x.restore(); x.globalAlpha=1; } }
    else { x.fillStyle="rgba(255,255,255,.6)"; x.fillRect(-w/2,-h/2,w,h); } }
  x.restore(); }
function render(cv,withSel){ const x=cv.getContext("2d"); paintBg(x,card); card.items.forEach(it=>drawItem(x,it));
  if(withSel&&sel>=0&&card.items[sel]&&card.items[sel].t!=="ink"){ const it=card.items[sel], [w,h]=size(x,it); x.save(); x.translate(it.x,it.y); x.rotate(it.r||0); x.setLineDash([14,10]); x.strokeStyle="#ff5fa2"; x.lineWidth=4; x.strokeRect(-w/2-12,-h/2-12,w+24,h+24); x.restore(); } }
function hit(cv,px,py){ const x=cv.getContext("2d"); for(let i=card.items.length-1;i>=0;i--){ const it=card.items[i]; if(it.t==="ink") continue; const [w,h]=size(x,it); const dx=px-it.x, dy=py-it.y, c=Math.cos(-(it.r||0)), s=Math.sin(-(it.r||0)); const lx=dx*c-dy*s, ly=dx*s+dy*c; if(Math.abs(lx)<=w/2+16&&Math.abs(ly)<=h/2+16) return i; } return -1; }
function loadImg(src){ if(imgs[src]) return imgs[src]; const im=new Image(); if(!src.startsWith("blob:")&&!src.startsWith("data:")) im.crossOrigin="anonymous"; im.onload=()=>redraw(); im.src=src; imgs[src]=im; return im; }
let CV=null; const redraw=()=>{ if(CV) render(CV,true); };

/* ---------- galeria ---------- */
let gal=null;
LOADERS.cartoes=()=>renderGal(); if(window.BeleGames){ const r=window.BeleGames.render; window.BeleGames.render=v=>{ r&&r(v); if(v==="cartoes") renderGal(); if(v==="cartao") renderEd(); }; }
LOADERS.cartao=()=>renderEd();
const dec=b=>{ try{ return b&&b[0]==="§"?JSON.parse(b.slice(1)):null; }catch(e){ return null; } };
async function renderGal(){ const box=$("#cartoes-body"); box.innerHTML="";
  box.append(btn("✨ fazer um cartãozinho","hot block",()=>{ card=card||blank(); go("cartao"); }));
  const {data}=await sb.from("messages").select("*").eq("room","cartoes").order("created_at",{ascending:false}).limit(120); gal=(data||[]).map(m=>({...m,o:dec(m.body)})).filter(m=>m.o&&m.o.p);
  const paths=gal.map(m=>m.o.p); if(paths.length) await signed(paths);
  const got=gal.filter(m=>m.user_id!==S.me), mine=gal.filter(m=>m.user_id===S.me);
  [["recebidos 💌",got,"ela ainda não te mandou nenhum. manda um primeiro que ela entende o recado kakakak"],["que eu fiz",mine,"nenhum ainda ✦"]].forEach(([t,list,empty])=>{ const b=el("div","box"); b.style.marginTop="16px"; b.append(el("div","label",t));
    if(!list.length) b.append(el("p","muted",empty)); const g=el("div","cgal");
    list.forEach(m=>{ const u=S.urls[m.o.p]; const c=el("button","cthumb"); c.style.backgroundImage=`url("${u}")`; const cap=(m.user_id===S.me?"pra ":"de ")+nameOf(m.user_id===S.me?S.partner:m.user_id)+" · "+new Date(m.created_at).toLocaleDateString("pt-BR")+(m.o.msg?"\n"+m.o.msg:"");
      c.onclick=()=>openLight(u,cap,m.user_id===S.me?async()=>{ await sb.from("messages").delete().eq("id",m.id); sb.storage.from("fotos").remove([m.o.p]); closeSheets(); renderGal(); }:null); g.append(c); }); b.append(g); box.append(b); }); }

/* ---------- editor ---------- */
function renderEd(){ if(!card) card=blank(); const box=$("#cartao-body"); box.innerHTML="";
  const wrap=el("div","cwrap"); const cv=el("canvas","ccv"); cv.width=W; cv.height=H; wrap.append(cv); box.append(wrap); CV=cv;
  FONTS.forEach(([f])=>{ try{ document.fonts.load(`40px "${f}"`).then(redraw); }catch(e){} });
  card.items.forEach(it=>{ if(it.t==="img") loadImg(it.src); }); if(card.bgImg) loadImg(card.bgImg);
  render(cv,true); wire(cv);
  const selBar=el("div","selbar"); selBar.id="selBar"; box.append(selBar); renderSel();
  const tabs=el("div","ctabs"); [["fundo","🎨 fundo"],["adesivo","😍 adesivos"],["texto","🔤 texto"],["foto","📷 fotos"],["pincel","🖊️ pincel"],["modelo","✨ modelos"]].forEach(([k,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(tab===k)); b.onclick=()=>{ tab=k; mode=k==="pincel"?"ink":"move"; renderEd(); }; tabs.append(b); }); box.append(tabs);
  const p=el("div","cpanel"); box.append(p); panel(p);
  const row=el("div","row"); row.style.marginTop="14px"; row.append(btn("↶ desfazer","sm",()=>{ const h=history.pop(); if(h){ card=JSON.parse(h); sel=-1; renderEd(); } })); row.append(btn("começar do zero","sm",()=>{ if(confirm("Apagar esse cartão e começar outro?")){ snap(); card=blank(); sel=-1; renderEd(); } })); box.append(row);
  const msg=el("input"); msg.placeholder="Recadinho junto (opcional)"; msg.maxLength=140; msg.style.marginTop="14px"; box.append(msg);
  const sd=btn(`💌 mandar pra ${nameOf(S.partner)||"ela"}`,"hot block",()=>sendCard(msg.value.trim())); sd.style.marginTop="10px"; box.append(sd);
  const sv=btn("⬇ salvar no celular","block",()=>saveLocal()); sv.style.marginTop="8px"; box.append(sv); }
function renderSel(){ const b=$("#selBar"); if(!b) return; b.innerHTML=""; const it=card.items[sel]; if(!it||it.t==="ink"){ b.append(el("span","muted",mode==="ink"?"desenhando: arrasta o dedo no cartão":"toca num adesivo pra mexer. com dois dedos aumenta e gira.")); return; }
  const mk=(t,f)=>{ const x=el("button","sbtn",t); x.onclick=()=>{ snap(); f(); redraw(); renderSel(); }; b.append(x); };
  mk("－",()=>it.s=Math.max(.2,it.s/1.15)); mk("＋",()=>it.s=Math.min(6,it.s*1.15)); mk("⟲",()=>it.r=(it.r||0)-.15); mk("⟳",()=>it.r=(it.r||0)+.15);
  mk("⬆",()=>{ card.items.splice(sel,1); card.items.push(it); sel=card.items.length-1; }); mk("⬇",()=>{ card.items.splice(sel,1); card.items.unshift(it); sel=0; });
  mk("⧉",()=>{ const c=JSON.parse(JSON.stringify(it)); c.x+=40; c.y+=40; card.items.push(c); sel=card.items.length-1; });
  if(it.t==="txt"||it.t==="lbl") mk("✏️",()=>{ const v=prompt("Texto:",it.v); if(v!=null&&v.trim()) it.v=v; });
  if(it.t==="img") mk("🖼",()=>{ it.fr=({polaroid:"round",round:"plain",plain:"polaroid"})[it.fr||"plain"]; });
  if(it.t==="img"&&it.fr==="polaroid") mk("✍️",()=>{ const v=prompt("Legenda da polaroid:",it.cap||""); if(v!=null) it.cap=v.slice(0,30); });
  const d=el("button","sbtn del","🗑"); d.onclick=()=>{ snap(); card.items.splice(sel,1); sel=-1; redraw(); renderSel(); }; b.append(d); }
function add(it){ snap(); it.x=it.x??W/2+(Math.random()-.5)*160; it.y=it.y??H/2+(Math.random()-.5)*220; it.s=it.s??1; it.r=it.r??(Math.random()-.5)*.3; card.items.push(it); sel=card.items.length-1; mode="move"; redraw(); renderSel(); }
function panel(p){
  if(tab==="fundo"){ const g=el("div","bgrid"); BGS.forEach(([k,l])=>{ const b=el("button","bgb"+(card.bg===k?" on":"")); const c=el("canvas"); c.width=90; c.height=120; const x=c.getContext("2d"); x.scale(.1,.1); paintBg(x,{bg:k}); b.append(c,el("small",null,l)); b.onclick=()=>{ snap(); card.bg=k; redraw(); renderEd(); }; g.append(b); });
    const up=el("label","bgb up"); up.innerHTML="<span>＋</span><small>foto de fundo</small>"; const fi=el("input"); fi.type="file"; fi.accept="image/*"; fi.onchange=e=>{ const f=e.target.files[0]; if(!f) return; snap(); const u=URL.createObjectURL(f); card.bg="foto"; card.bgImg=u; loadImg(u); renderEd(); }; up.append(fi); g.append(up); p.append(g); }
  if(tab==="adesivo"){ Object.entries(STK).forEach(([k,v])=>{ p.append(el("div","label",k)); const g=el("div","sgrid"); v.split(" ").forEach(e=>{ const b=el("button","sb",e); b.onclick=()=>add({t:"stk",v:e,s:.9+Math.random()*.4}); g.append(b); }); p.append(g); });
    p.append(el("div","label","palavrinhas")); const w=el("div","wgrid"); WORDS.forEach((t,i)=>{ const b=el("button","wb",t); const bg=["#ff5fa2","#ffffff","#ffd84d","#b8e3ff","#2a1622","#c9f2c7"][i%6]; const fg=["#fff","#d6336c","#2a1622","#2a1622","#ffc6df","#2a1622"][i%6]; b.style.background=bg; b.style.color=fg; b.onclick=()=>add({t:"lbl",v:t,bgc:bg,c:fg}); w.append(b); }); p.append(w);
    p.append(el("div","label","fitinhas (washi)")); const tp=el("div","sgrid"); TAPES.forEach(c=>{ const b=el("button","sb tp"); b.style.background=c; b.onclick=()=>add({t:"tape",c}); tp.append(b); }); p.append(tp); }
  if(tab==="texto"){ const ta=el("textarea"); ta.placeholder="Escreve aqui… (dá pra pular linha)"; ta.rows=3; ta.maxLength=300; p.append(ta);
    let f=FONTS[0][0], c="#d6336c", bgc=null, ol=null;
    p.append(el("div","label","letra")); const fr=el("div","fgrid"); FONTS.forEach(([k,l])=>{ const b=el("button","fb"+(k===f?" on":""),l); b.style.fontFamily=`"${k}",cursive`; b.onclick=()=>{ f=k; fr.querySelectorAll(".fb").forEach(z=>z.classList.toggle("on",z===b)); }; fr.append(b); }); p.append(fr);
    p.append(el("div","label","cor")); const cr=el("div","sgrid"); COLORS.forEach(k=>{ const b=el("button","cb"+(k===c?" on":"")); b.style.background=k; b.onclick=()=>{ c=k; cr.querySelectorAll(".cb").forEach(z=>z.classList.toggle("on",z===b)); }; cr.append(b); }); p.append(cr);
    const ex=el("div","row"); ex.style.marginTop="8px"; const o1=el("label","tpref"); const k1=el("input"); k1.type="checkbox"; k1.onchange=()=>ol=k1.checked?"#ffffff":null; o1.append(k1,document.createTextNode(" contorno branco")); const o2=el("label","tpref"); const k2=el("input"); k2.type="checkbox"; k2.onchange=()=>bgc=k2.checked?"rgba(255,255,255,.85)":null; o2.append(k2,document.createTextNode(" balãozinho")); ex.append(o1,o2); p.append(ex);
    const a=btn("colocar no cartão","primary block",()=>{ const v=ta.value.trim(); if(!v) return; add({t:"txt",v,f,c,bgc,ol,r:0,s:v.length>40?.7:1}); ta.value=""; }); a.style.marginTop="10px"; p.append(a);
    if(card.items[sel]&&card.items[sel].t==="txt"){ const it=card.items[sel]; p.append(el("p","muted","dica: com um texto selecionado, toca numa letra ou cor aqui pra mudar ele:")); fr.querySelectorAll(".fb").forEach((b,i)=>b.addEventListener("click",()=>{ snap(); it.f=FONTS[i][0]; redraw(); })); cr.querySelectorAll(".cb").forEach((b,i)=>b.addEventListener("click",()=>{ snap(); it.c=COLORS[i]; redraw(); })); } }
  if(tab==="foto"){ let fr="polaroid";
    const ch=el("div","chips"); [["polaroid","polaroid"],["round","redondinha"],["plain","simples"]].forEach(([k,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(k===fr)); b.onclick=()=>{ fr=k; ch.querySelectorAll("button").forEach(z=>z.setAttribute("aria-pressed",String(z===b))); }; ch.append(b); }); p.append(ch);
    const g=el("div","pzpick"); const up=el("label","pzup"); up.innerHTML="<span>＋</span><small>do celular</small>"; const fi=el("input"); fi.type="file"; fi.accept="image/*"; fi.multiple=true; fi.onchange=e=>{ [...e.target.files].forEach(f=>{ const u=URL.createObjectURL(f); loadImg(u); add({t:"img",src:u,fr,tp:Math.random()<.6?TAPES[Math.floor(Math.random()*TAPES.length)]:null,s:.9}); }); }; up.append(fi); g.append(up); p.append(g);
    (async()=>{ try{ const [a,d]=await Promise.all([sb.from("album").select("photo_path,kind").order("created_at",{ascending:false}).limit(40),sb.from("diary").select("photo_path").not("photo_path","is",null).order("created_at",{ascending:false}).limit(20)]); const ps=[...(a.data||[]).filter(x=>!x.kind||x.kind==="juntas"||x.kind==="criancas"),...(d.data||[])].map(x=>x.photo_path).filter(Boolean); if(!ps.length) return; await signed(ps);
      ps.forEach(pp=>{ const u=S.urls[pp]; if(!u) return; const b=el("button","pzthumb"); b.style.backgroundImage=`url("${u}")`; b.onclick=()=>{ loadImg(u); add({t:"img",src:u,fr,tp:Math.random()<.6?pickTape():null,s:.9}); }; g.append(b); }); }catch(e){} })();
    p.append(el("p","muted","depois de colocar, o botão 🖼 troca a moldura e o ✍️ escreve legenda na polaroid.")); }
  if(tab==="pincel"){ p.append(el("div","label","cor do pincel")); const cr=el("div","sgrid"); COLORS.forEach(k=>{ const b=el("button","cb"+(k===inkColor?" on":"")); b.style.background=k; b.onclick=()=>{ inkColor=k; cr.querySelectorAll(".cb").forEach(z=>z.classList.toggle("on",z===b)); }; cr.append(b); }); p.append(cr);
    p.append(el("div","label","grossura")); const sz=el("div","chips"); [[5,"fininho"],[10,"médio"],[22,"grossão"]].forEach(([v,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(v===inkSize)); b.onclick=()=>{ inkSize=v; sz.querySelectorAll("button").forEach(z=>z.setAttribute("aria-pressed",String(z===b))); }; sz.append(b); }); p.append(sz);
    p.append(el("p","muted","desenha direto no cartão. pra voltar a mexer nos adesivos, toca em outra aba.")); }
  if(tab==="modelo"){ const g=el("div","wgrid"); TEMPLATES.forEach(([n,f])=>{ const b=el("button","wb",n); b.style.background="var(--panel2)"; b.style.color="var(--ink)"; b.onclick=()=>{ if(card.items.length&&!confirm("Trocar pelo modelo? (dá pra desfazer)")) return; snap(); card=f(); sel=-1; tab="adesivo"; renderEd(); }; g.append(b); }); p.append(g); p.append(el("p","muted","escolhe um modelo e depois muda o que quiser ✦")); } }
const pickTape=()=>TAPES[Math.floor(Math.random()*TAPES.length)];
const T=(v,x,y,o={})=>({t:"txt",v,x,y,f:"Caveat",c:"#d6336c",s:1,r:0,...o}), K=(v,x,y,s=1,r=0)=>({t:"stk",v,x,y,s,r}), L=(v,x,y,bgc,c,r=0,s=1)=>({t:"lbl",v,x,y,bgc,c,r,s});
const TEMPLATES=[
 ["te amo 💗",()=>({bg:"coracoes",items:[T("eu te amo",450,420,{f:"Pacifico",s:1.6,c:"#d6336c",ol:"#fff"}),T("muito.\nmuito mesmo.",450,640,{s:1.1,c:"#7a2e55"}),K("💗",210,250,1.3,-.3),K("💞",700,880,1.4,.2),K("🌹",200,950,1.2,.1),L("sua",640,240,"#ff5fa2","#fff",.15)]})],
 ["saudade 🥺",()=>({bg:"ceu",items:[T("tô com\nsaudade",450,470,{f:"Pacifico",s:1.4,c:"#3d7bff",ol:"#fff"}),K("🥺",450,780,2.2),K("☁️",200,1000,1.4),K("✈️",700,220,1.2,-.4),L("volta logo",450,1010,"#ffffff","#3d7bff",-.05,1.2)]})],
 ["bom dia ☀️",()=>({bg:"menta",items:[T("bom dia,\nmeu amor",450,420,{f:"Pacifico",s:1.3,c:"#2f8a4a"}),K("☀️",720,200,1.6),K("☕",260,760,1.6,-.2),K("🌻",640,820,1.5,.2),T("já pensei em você hoje",450,1040,{s:.8,c:"#2f8a4a"})]})],
 ["boa noite 🌙",()=>({bg:"estrelas",items:[T("boa noite,\nlinda",450,520,{f:"Pacifico",s:1.3,c:"#fff6c8"}),K("🌙",200,240,1.4,-.2),K("✨",700,700,1.2),K("🧸",450,860,1.8),T("sonha comigo",450,1060,{s:.9,c:"#e3d0ff"})]})],
 ["parabéns 🎂",()=>({bg:"xadrez",items:[T("feliz\naniversário!",450,380,{f:"Pacifico",s:1.3,c:"#d6336c",ol:"#fff"}),K("🎂",450,720,2.4),K("🎈",170,640,1.6,-.2),K("🎈",740,600,1.5,.25),K("🎉",720,980,1.4),K("🎁",180,1000,1.4)]})],
 ["desculpa 🥺",()=>({bg:"lilas",items:[T("desculpa?",450,420,{f:"Pacifico",s:1.6,c:"#7a4bd6"}),K("🥺",450,680,2.2),K("💐",240,950,1.5,-.15),T("fica bem comigo",560,1000,{s:.9,c:"#7a4bd6"})]})],
 ["carta 💌",()=>({bg:"papel",items:[T("meu amor,",300,240,{f:"Caveat",s:1.1,c:"#2a1622",r:0}),T("escreve aqui o que\nvocê quer dizer pra ela…",470,520,{f:"Caveat",s:.9,c:"#2a1622",r:0}),T("com amor, ",560,1000,{f:"Caveat",s:.9,c:"#2a1622",r:0}),K("💌",760,170,1.1,.2),{t:"tape",c:"#ffb3cf",x:450,y:40,s:1.2,r:-.04}]})],
 ["orgulho ⭐",()=>({bg:"kraft",items:[T("orgulho\nde você",450,440,{f:"Pacifico",s:1.4,c:"#fff",ol:"#7a4a32"}),K("⭐",200,220,1.5,-.2),K("🏆",450,770,2),K("✨",720,960,1.3),L("você consegue",450,1040,"#ffd84d","#2a1622",0,1.2)]})]];

/* ---------- toque ---------- */
function wire(cv){ const pts=new Map(); let drag=null, pinch=null, ink=null;
  const pos=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]; };
  cv.onpointerdown=e=>{ e.preventDefault(); cv.setPointerCapture(e.pointerId); const p=pos(e); pts.set(e.pointerId,p);
    if(mode==="ink"){ snap(); ink={t:"ink",c:inkColor,w:inkSize,p:[Math.round(p[0]),Math.round(p[1])]}; card.items.push(ink); redraw(); return; }
    if(pts.size===2&&sel>=0){ const [a,b]=[...pts.values()]; const it=card.items[sel]; pinch={d:Math.hypot(b[0]-a[0],b[1]-a[1]),ang:Math.atan2(b[1]-a[1],b[0]-a[0]),s:it.s,r:it.r||0}; drag=null; return; }
    const i=hit(cv,p[0],p[1]); sel=i; if(i>=0){ snap(); const it=card.items[i]; drag={dx:it.x-p[0],dy:it.y-p[1]}; } else drag=null; redraw(); renderSel(); };
  cv.onpointermove=e=>{ if(!pts.has(e.pointerId)) return; const p=pos(e); pts.set(e.pointerId,p);
    if(ink){ const q=ink.p; if(Math.abs(p[0]-q[q.length-2])+Math.abs(p[1]-q[q.length-1])>4){ q.push(Math.round(p[0]),Math.round(p[1])); redraw(); } return; }
    if(pinch&&pts.size>=2&&sel>=0){ const [a,b]=[...pts.values()]; const it=card.items[sel]; it.s=Math.max(.2,Math.min(6,pinch.s*Math.hypot(b[0]-a[0],b[1]-a[1])/pinch.d)); it.r=pinch.r+Math.atan2(b[1]-a[1],b[0]-a[0])-pinch.ang; redraw(); return; }
    if(drag&&sel>=0){ const it=card.items[sel]; it.x=p[0]+drag.dx; it.y=p[1]+drag.dy; redraw(); } };
  const up=e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; if(!pts.size){ drag=null; ink=null; } };
  cv.onpointerup=up; cv.onpointercancel=up; }

/* ---------- salvar / mandar ---------- */
function exportBlob(){ return new Promise((res,rej)=>{ const c=document.createElement("canvas"); c.width=W; c.height=H; const s=sel; sel=-1; try{ render(c,false); c.toBlob(b=>b?res(b):rej(new Error("x")),"image/jpeg",.92); }catch(e){ rej(e); } sel=s; }); }
let sending=false;
async function sendCard(msg){ if(sending) return; if(!card.items.length&&!confirm("O cartão tá vazio, mandar assim mesmo?")) return; sending=true; toast("Montando o cartãozinho…");
  try{ const blob=await exportBlob(); const file=new File([blob],"cartao.jpg",{type:"image/jpeg"}); const p=await uploadPhoto(file,"cartoes");
    await sb.from("messages").insert({room:"cartoes",body:"§"+JSON.stringify({t:"card",p,to:S.partner,msg})});
    await sb.from("messages").insert({room:"papo",body:"§"+JSON.stringify({t:"img",p,c:"💌 fiz um cartãozinho pra você"+(msg?": "+msg:"")})});
    toast("Cartão enviado 💌"); try{ navigator.vibrate&&navigator.vibrate([40,40,80]); }catch(e){} card=blank(); history=[]; sel=-1; go("cartoes"); }
  catch(e){ toast("Não consegui montar 😕 (tenta com foto do celular)"); }
  sending=false; }
async function saveLocal(){ try{ const blob=await exportBlob(); const file=new File([blob],"cartao-bele.jpg",{type:"image/jpeg"});
    if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file],title:"cartãozinho"}); return; }
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="cartao-bele.jpg"; a.click(); }catch(e){ if(e&&e.name!=="AbortError") toast("Não consegui salvar 😕"); } }
})();
