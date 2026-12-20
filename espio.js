/* ======== BELE · espio & pinto (nerd): cenas escondidas, variantes, sequências, formas, legenda de cores · 9999 fases ======== */
(function(){
const B=window.B; if(!B) return;
const {S,sb,$,el,toast,LOADERS}=B;
const MAXL=9999, INK="#3b1f2f";
const LSget=k=>{ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } };
const LSset=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
const uid=()=>S.me||"local";
const COLORS=["#ff6fa5","#ff9f68","#ffd25e","#7fd99a","#5fc7e8","#8c8bff","#c07bff","#f26b6b","#3dbd9a","#b98a5e"];

/* ---------- desenhos ---------- */
const poly=(n,r=42,rot=-90)=>Array.from({length:n},(_,i)=>{ const a=(rot+360/n*i)*Math.PI/180; return (50+r*Math.cos(a)).toFixed(1)+" "+(50+r*Math.sin(a)).toFixed(1); }).join(" ");
const starP=(n,r1=44,r2=19,rot=-90)=>Array.from({length:n*2},(_,i)=>{ const r=i%2?r2:r1, a=(rot+180/n*i)*Math.PI/180; return (50+r*Math.cos(a)).toFixed(1)+" "+(50+r*Math.sin(a)).toFixed(1); }).join(" ");
function svg(inner,size,rot,fill){ return `<svg viewBox="0 0 100 100" width="${size}" height="${size}"${rot?` style="transform:rotate(${rot}deg)"`:""}><g class="sh" fill="${fill||"#fff"}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`; }
const W0=' fill="#fff"', N0=' fill="none"';
/* formas geométricas */
const GEO=[
 {n:"círculo",d:'<circle cx="50" cy="50" r="40"/>'},{n:"quadrado",d:'<rect x="14" y="14" width="72" height="72" rx="3"/>'},{n:"elipse",d:'<ellipse cx="50" cy="50" rx="43" ry="26"/>'},
 {n:"pentágono",d:`<polygon points="${poly(5)}"/>`},{n:"hexágono",d:`<polygon points="${poly(6,42,0)}"/>`},{n:"octógono",d:`<polygon points="${poly(8,42,22.5)}"/>`},
 {n:"triângulo",d:`<polygon points="${poly(3,46)}"/>`},{n:"cruz",d:'<path d="M36 10H64V36H90V64H64V90H36V64H10V36H36Z"/>'},{n:"estrela",d:`<polygon points="${starP(5,46,19)}"/>`},
 {n:"coração",d:'<path d="M50 88 C10 58 6 30 28 20 C40 15 48 22 50 30 C52 22 60 15 72 20 C94 30 90 58 50 88Z"/>'},{n:"lua",d:'<path d="M62 10 C30 14 14 40 20 64 C28 90 62 98 84 78 C58 80 42 56 50 34 C54 24 58 16 62 10Z"/>'},
 {n:"seta",d:'<path d="M8 38 H54 V14 L94 50 L54 86 V62 H8Z"/>'},{n:"gota",d:'<path d="M50 8 C50 8 18 46 18 64 C18 82 32 92 50 92 C68 92 82 82 82 64 C82 46 50 8 50 8Z"/>'},{n:"trapézio",d:'<path d="M28 22 H72 L94 78 H6Z"/>'},
 {n:"losango",d:'<path d="M50 8 L92 50 L50 92 L8 50Z"/>'},{n:"anel",d:'<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="17"'+W0+'/>'},{n:"semicírculo",d:'<path d="M8 70 A42 42 0 0 1 92 70Z"/>'},
 {n:"paralelogramo",d:'<path d="M30 24 H94 L70 76 H6Z"/>'},{n:"sol",d:`<polygon points="${starP(12,46,36)}"/>`},{n:"trevo",d:'<circle cx="34" cy="34" r="22"/><circle cx="66" cy="34" r="22"/><circle cx="34" cy="66" r="22"/><circle cx="66" cy="66" r="22"/>'}
];
/* objetos pra cena escondida */
const ICONS=[
 {n:"peixe",d:'<path d="M10 50 C26 22 62 22 78 50 C62 78 26 78 10 50Z"/><path d="M76 50 L94 30 L94 70Z"/><circle cx="32" cy="46" r="3.5" fill="#3b1f2f" stroke="none"/>'},
 {n:"pato",d:'<path d="M16 62 C16 84 68 88 80 64 C88 50 70 44 64 48 C68 32 56 18 42 24 C32 30 36 46 44 52 C28 50 16 52 16 62Z"/><path d="M36 30 L24 34 L36 38"/>'},
 {n:"garfo",d:'<path d="M32 8 V30 C32 42 68 42 68 30 V8 M50 8 V44 M50 44 V94"'+N0+'/>'},
 {n:"bola",d:'<circle cx="50" cy="50" r="40"/><path d="M14 38 C36 52 64 52 86 38 M14 62 C36 48 64 48 86 62"'+N0+'/>'},
 {n:"estrela",d:`<polygon points="${starP(5,46,19)}"/>`},
 {n:"passarinho",d:'<path d="M10 56 C22 34 52 26 70 40 C84 36 92 44 92 48 L80 52 C74 78 36 84 10 56Z"/><circle cx="76" cy="42" r="2.5" fill="#3b1f2f" stroke="none"/>'},
 {n:"bola de rugby",d:'<ellipse cx="50" cy="50" rx="44" ry="26" transform="rotate(-25 50 50)"/><path d="M38 56 L62 44 M44 46 L48 54 M52 42 L56 50"'+N0+'/>'},
 {n:"rosquinha",d:'<circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="14"'+W0+'/><path d="M26 30 L32 36 M70 28 L64 36 M24 62 L32 60 M72 66 L66 62"'+N0+'/>'},
 {n:"uvas",d:'<circle cx="36" cy="40" r="12"/><circle cx="60" cy="40" r="12"/><circle cx="48" cy="58" r="12"/><circle cx="26" cy="60" r="12"/><circle cx="70" cy="60" r="12"/><circle cx="48" cy="78" r="12"/><path d="M48 28 C48 18 54 12 62 10"'+N0+'/>'},
 {n:"pão",d:'<path d="M12 62 C6 30 40 18 50 26 C60 18 94 30 88 62 V84 H12Z"/><path d="M34 40 V56 M50 40 V56 M66 40 V56"'+N0+'/>'},
 {n:"cola",d:'<path d="M34 42 H66 L70 92 H30Z"/><path d="M42 42 V22 H58 V42"/><circle cx="50" cy="68" r="8"'+W0+'/>'},
 {n:"carinha",d:'<circle cx="50" cy="50" r="42"/><circle cx="36" cy="42" r="4" fill="#3b1f2f" stroke="none"/><circle cx="64" cy="42" r="4" fill="#3b1f2f" stroke="none"/><path d="M30 60 C40 78 60 78 70 60"'+N0+'/>'},
 {n:"banana",d:'<path d="M14 24 C16 64 52 90 90 78 C92 70 88 66 84 68 C54 72 36 48 30 20Z"/>'},
 {n:"vela",d:'<rect x="38" y="42" width="24" height="50"/><path d="M50 12 C58 24 60 30 50 38 C40 30 42 24 50 12Z"/>'},
 {n:"carrinho",d:'<path d="M8 66 V50 L24 46 L34 30 H66 L78 46 L94 50 V66Z"/><circle cx="28" cy="68" r="11"'+W0+'/><circle cx="72" cy="68" r="11"'+W0+'/>'},
 {n:"caneca",d:'<path d="M16 24 H70 L66 84 H20Z"/><path d="M70 36 C94 36 94 64 68 62"'+N0+'/>'},
 {n:"martelo",d:'<path d="M18 22 H66 V42 H18Z"/><path d="M42 42 V92 H54 V42"/>'},
 {n:"colher",d:'<ellipse cx="50" cy="26" rx="20" ry="22"/><path d="M50 48 V94"'+N0+'/>'},
 {n:"tigela",d:'<path d="M8 40 H92 C92 72 72 88 50 88 C28 88 8 72 8 40Z"/>'},
 {n:"escova de dentes",d:'<rect x="6" y="42" width="62" height="16" rx="6"/><path d="M68 40 H92 V60 H68Z"/><path d="M74 40 V32 M80 40 V32 M86 40 V32"'+N0+'/>'},
 {n:"muffin",d:'<path d="M22 54 H78 L70 90 H30Z"/><path d="M16 54 C10 24 40 10 50 16 C60 10 90 24 84 54Z"/>'},
 {n:"cenoura",d:'<path d="M32 28 L68 36 L40 92Z"/><path d="M30 28 C20 14 28 8 38 18 M40 24 C40 8 52 6 52 22"'+N0+'/>'},
 {n:"anel",d:'<circle cx="50" cy="62" r="26"/><polygon points="38 28 50 10 62 28 50 40"'+W0+'/>'},
 {n:"livro",d:'<path d="M12 18 H50 V84 H12Z"/><path d="M50 18 H88 V84 H50Z"/><path d="M20 32 H42 M20 44 H42 M58 32 H80 M58 44 H80"'+N0+'/>'},
 {n:"lanterna",d:'<rect x="8" y="40" width="46" height="22" rx="4"/><path d="M54 36 L86 22 V80 L54 66Z"/>'},
 {n:"chave",d:'<circle cx="28" cy="50" r="18"/><circle cx="28" cy="50" r="6"'+W0+'/><path d="M46 50 H92 M78 50 V64 M88 50 V60"'+N0+'/>'},
 {n:"guarda-chuva",d:'<path d="M8 52 C8 20 92 20 92 52 C82 44 74 44 66 52 C58 44 42 44 34 52 C26 44 18 44 8 52Z"/><path d="M50 40 V82 C50 94 34 94 34 82"'+N0+'/>'},
 {n:"pirulito",d:'<circle cx="50" cy="34" r="26"/><path d="M50 34 m-14 0 a14 14 0 1 1 14 14"'+N0+'/><path d="M50 60 V94"'+N0+'/>'},
 {n:"sorvete",d:'<path d="M26 54 H74 L50 94Z"/><circle cx="50" cy="38" r="22"/>'},
 {n:"sino",d:'<path d="M18 74 C26 66 28 56 28 44 C28 24 72 24 72 44 C72 56 74 66 82 74Z"/><circle cx="50" cy="82" r="7"/>'},
 {n:"maçã",d:'<path d="M50 30 C26 14 6 42 20 70 C28 88 42 90 50 84 C58 90 72 88 80 70 C94 42 74 14 50 30Z"/><path d="M50 30 C50 20 56 12 64 10"'+N0+'/>'},
 {n:"cereja",d:'<circle cx="30" cy="72" r="16"/><circle cx="68" cy="72" r="16"/><path d="M30 56 C34 36 48 20 62 14 M68 56 C66 40 62 26 62 14"'+N0+'/>'},
 {n:"pipa",d:'<path d="M50 6 L82 40 L50 74 L18 40Z"/><path d="M50 6 V74 M18 40 H82 M50 74 C44 82 56 88 48 94"'+N0+'/>'},
 {n:"balão",d:'<ellipse cx="50" cy="38" rx="28" ry="32"/><path d="M50 70 L44 78 H56Z"/><path d="M50 78 C42 86 58 88 50 96"'+N0+'/>'},
 {n:"coroa",d:'<path d="M10 80 L16 30 L36 54 L50 22 L64 54 L84 30 L90 80Z"/>'},
 {n:"cogumelo",d:'<path d="M10 56 C10 22 90 22 90 56Z"/><path d="M36 56 H64 V86 H36Z"/>'},
 {n:"casinha",d:'<path d="M50 12 L90 46 H10Z"/><rect x="18" y="46" width="64" height="42"/><rect x="42" y="62" width="16" height="26"'+W0+'/>'},
 {n:"lua",d:GEO[10].d},{n:"coração",d:GEO[9].d},{n:"raio",d:'<path d="M58 6 L20 56 L46 56 L38 94 L80 40 L54 40Z"/>'},{n:"folha",d:'<path d="M14 86 C8 40 40 10 88 12 C92 62 60 92 14 86Z"/>'}
];
/* famílias de variantes (formato "casas") */
const FAM=[
 {n:"casas",base:'<path d="M50 12 L90 46 H10Z"/><rect x="18" y="46" width="64" height="42"/>',v:['','<rect x="42" y="60" width="16" height="14"'+W0+'/>','<rect x="40" y="56" width="20" height="32"'+W0+'/>','<rect x="24" y="58" width="18" height="30"'+W0+'/><rect x="54" y="58" width="18" height="16"'+W0+'/>']},
 {n:"relógios",base:'<circle cx="50" cy="50" r="42"/>',v:['<path d="M50 50 V20 M50 50 H76"'+N0+'/>','<path d="M50 50 V20 M50 50 V80"'+N0+'/>','<path d="M50 50 V20 M50 50 H24"'+N0+'/>','<path d="M50 50 H24 M50 50 H76"'+N0+'/>']},
 {n:"garrafas",base:'<path d="M32 44 C32 36 40 32 42 28 V16 H58 V28 C60 32 68 36 68 44 V88 C68 94 32 94 32 88Z"/>',v:['','<path d="M40 16 H60"'+N0+'/>','<circle cx="50" cy="64" r="10"'+W0+'/>','<path d="M36 52 H64"'+N0+'/>']},
 {n:"flores",base:'',v:[4,5,6,8].map(k=>Array.from({length:k},(_,i)=>{ const a=(360/k*i-90)*Math.PI/180; return `<circle cx="${(50+27*Math.cos(a)).toFixed(1)}" cy="${(50+27*Math.sin(a)).toFixed(1)}" r="${k>6?11:15}"/>`; }).join("")+'<circle cx="50" cy="50" r="9" fill="#ffe28a"/>')}
];
const SYMS=[{d:`<polygon points="${starP(5,46,19)}"/>`},{d:'<path d="M50 8 L92 50 L50 92 L8 50Z"/>'},{d:`<polygon points="${starP(8,46,28)}"/>`},{d:'<circle cx="50" cy="50" r="38"/>'},{d:`<polygon points="${poly(3,46)}"/>`},{d:'<path d="M50 88 C10 58 6 30 28 20 C40 15 48 22 50 30 C52 22 60 15 72 20 C94 30 90 58 50 88Z"/>'}];

/* ---------- aleatório determinístico ---------- */
function rng(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const shuf=(a,R)=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
function scatter(n,R,minD,W,H,pad){ const pts=[]; for(let k=0;k<n;k++){ let best=null; for(let t=0;t<90;t++){ const x=pad+R()*(W-2*pad), y=pad+R()*(H-2*pad); const f=t<60?1:t<80?.75:.55; if(pts.every(p=>Math.hypot(p.x-x,p.y-y)>=minD*f)){ best={x,y}; break; } best=best||{x,y}; } pts.push(best); } return pts; }

/* ---------- fundos das cenas (rabiscos pra esconder os objetos) ---------- */
function clutter(theme,R){ const P=[]; const ln=(d,w)=>P.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w||.8}" stroke-linecap="round" stroke-linejoin="round"/>`); const rc=(x,y,w,h,f)=>P.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f||"none"}" stroke="${INK}" stroke-width=".8"/>`);
  const r=(a,b)=>a+R()*(b-a);
  if(theme==="praia"){ P.push(`<circle cx="${r(15,85)}" cy="${r(10,20)}" r="${r(7,10)}" fill="none" stroke="${INK}" stroke-width=".8"/>`);
    for(let y=34;y<106;y+=r(5,8)){ let d=`M0 ${y}`; for(let x=0;x<100;x+=14) d+=` q 3.5 ${r(-4,-1)} 7 0 t 7 0`; ln(d); }
    for(let i=0;i<5;i++){ const x=r(5,85), y=r(12,40); ln(`M${x} ${y} q 4 -6 9 -2 q 5 -6 10 0 q 6 0 4 5 H${x}Z`); }
    for(let i=0;i<4;i++){ const x=r(8,88), y=r(60,100); ln(`M${x} ${y} q 8 -12 16 0Z`); ln(`M${x+8} ${y} V${y+9}`); }
    for(let i=0;i<30;i++) P.push(`<circle cx="${r(2,98)}" cy="${r(40,114)}" r=".5" fill="${INK}"/>`); }
  else if(theme==="cidade"){ for(let x=-2;x<100;x+=r(9,14)){ const w=r(8,13), h=r(30,80), y=114-h; rc(x,y,w,h); for(let wy=y+4;wy<112;wy+=6) for(let wx=x+2;wx<x+w-2;wx+=4) rc(wx,wy,2,3); if(R()<.6) ln(`M${x} ${y} L${x+w/2} ${y-6} L${x+w} ${y}`); }
    for(let i=0;i<5;i++){ const x=r(5,95), y=r(70,108); P.push(`<circle cx="${x}" cy="${y-6}" r="${r(4,6)}" fill="none" stroke="${INK}" stroke-width=".8"/>`); ln(`M${x} ${y-1} V${y+6}`); } ln("M0 108 H100"); }
  else if(theme==="jardim"){ for(let i=0;i<9;i++){ const x=r(4,96), y=r(20,90), c=r(7,12); P.push(`<circle cx="${x}" cy="${y}" r="${c}" fill="none" stroke="${INK}" stroke-width=".8"/>`); P.push(`<circle cx="${x+c*.5}" cy="${y-c*.3}" r="${c*.6}" fill="none" stroke="${INK}" stroke-width=".8"/>`); ln(`M${x} ${y+c} V${y+c+10}`); }
    for(let i=0;i<22;i++){ const x=r(3,97), y=r(30,112); ln(`M${x} ${y} q -2 -4 0 -7 M${x} ${y} q 2 -4 3 -6 M${x} ${y} q 0 -5 -3 -6`,.6); }
    for(let x=2;x<100;x+=5) ln(`M${x} 98 V112`,.7); ln("M0 102 H100"); ln("M0 108 H100"); }
  else { /* biblioteca */ for(let y=8;y<112;y+=19){ ln(`M0 ${y+16} H100`,1); let x=1; while(x<98){ const w=r(3,6), h=r(9,15); rc(x,y+16-h,w,h); if(R()<.4) ln(`M${x+1} ${y+16-h+3} H${x+w-1}`,.5); x+=w+.4; } } }
  return `<svg class="es-bg" viewBox="0 0 100 114" preserveAspectRatio="none">${P.join("")}</svg>`; }

/* ---------- construtores de fase ---------- */
const FORMATS=["casas","formas","pinte","seq"];
function chooseFormat(L,R){ if(L<=4) return FORMATS[(L-1)%4]; const w=["casas","casas","casas","formas","formas","formas","seq","seq","seq","pinte"]; return w[Math.floor(R()*w.length)]; }
const BUILD={
 casas(L,R,t){ const fam=FAM[Math.floor(R()*FAM.length)]; const V=Math.min(fam.v.length,t>.55?4:3); const K=1+Math.floor(R()*V); const cols=7+Math.floor(t*4), rows=5+Math.floor(t*4); const n=cols*rows; const targets=Math.max(3,Math.round(n*(.14+R()*.08)));
   const cells=Array(n).fill(0).map(()=>{ let v; do{ v=1+Math.floor(R()*V); }while(v===K); return v; }); shuf([...Array(n).keys()],R).slice(0,targets).forEach(i=>cells[i]=K); return {fam,V,K,cols,rows,cells,total:targets}; },
 seq(L,R,t){ const len=15+Math.floor(R()*3), rows=3+Math.floor(t*3); const kinds=Math.min(SYMS.length,4+(t>.5?1:0)+(t>.8?1:0)); const trip=shuf([...Array(kinds).keys()],R).slice(0,3);
   const g=Array.from({length:rows},()=>Array.from({length:len},()=>Math.floor(R()*kinds)));
   const plant=2+Math.floor(R()*3); for(let k=0;k<plant;k++){ const r=Math.floor(R()*rows), c=Math.floor(R()*(len-2)); trip.forEach((s,j)=>g[r][c+j]=s); }
   const occ=[]; g.forEach((row,r)=>{ for(let c=0;c<=len-3;c++) if(row[c]===trip[0]&&row[c+1]===trip[1]&&row[c+2]===trip[2]) occ.push({r,c,done:false}); }); return {trip,g,len,rows,occ,total:occ.length}; },
 formas(L,R,t){ const K=5+Math.floor(t*6); const types=shuf(GEO.map((_,i)=>i),R).slice(0,K); const size=Math.round(46-14*t); const counts={}; let N=0; types.forEach(ty=>{ const c=2+Math.floor(R()*(4+t*4)); counts[ty]=c; N+=c; });
   while(N>62){ const ty=types[Math.floor(R()*K)]; if(counts[ty]>2){ counts[ty]--; N--; } }
   const list=[]; types.forEach(ty=>{ for(let k=0;k<counts[ty];k++) list.push({ty}); }); const sh=shuf(list,R); const pts=scatter(sh.length,R,size*.9,100*3.6,114*3.6,size*.55); sh.forEach((it,i)=>{ it.x=pts[i].x/3.6; it.y=pts[i].y/3.6; it.rot=Math.round(R()*360); });
   return {types,counts:{...counts},orig:{...counts},items:sh,size,total:N,sel:types[0]}; },
 pinte(L,R,t){ const T=4+Math.floor(t*4); const types=shuf(GEO.map((_,i)=>i),R).slice(0,T); const cols=7+Math.floor(R()*2), rows=3+Math.floor(t*5); const colr=shuf(COLORS.map((_,i)=>i),R).slice(0,T).map(i=>COLORS[i]);
   const cells=[]; for(let r=0;r<rows;r++){ const off=Math.floor(R()*T); for(let c=0;c<cols;c++) cells.push((c+off)%T); } return {types,colr,cols,rows,cells,total:cols*rows,sel:0}; }
};

/* ---------- jogo ---------- */
let G=null, lv=1, maxLv=1, color="auto", saving=null, ready=false;
async function loadProg(){ const a=LSget("espio:"+uid()); let s=a; if(sb&&S.me){ try{ const {data}=await sb.from("games").select("*").eq("id","espio:"+uid()).maybeSingle(); if(data&&data.state&&(!a||(data.state.at||0)>(a.at||0))) s=data.state; }catch(e){} } if(s){ lv=Math.min(MAXL,Math.max(1,s.lv||1)); maxLv=Math.max(lv,s.max||1); } ready=true; }
function saveProg(){ const st={lv,max:maxLv,at:Date.now()}; LSset("espio:"+uid(),st); clearTimeout(saving); saving=setTimeout(()=>{ if(sb&&S.me) sb.from("games").upsert({id:"espio:"+uid(),state:st,updated_at:new Date().toISOString()}).then(()=>{},()=>{}); },800); }
const pickColor=()=>color==="auto"?COLORS[Math.floor(Math.random()*COLORS.length)]:color;

function start(L){ lv=Math.min(MAXL,Math.max(1,L)); const R=rng(lv*7919+13); const t=Math.min(1,Math.log10(lv+9)/4); const fmt=chooseFormat(lv,R); const g=BUILD[fmt](lv,R,t); G={fmt,lv,t,errs:0,hint:0,done:false,found:0,painted:new Set(),...g}; if(lv>maxLv) maxLv=lv; saveProg(); draw(); }
const NAMES={casas:"variantes",formas:"caça-formas",pinte:"pinte pela legenda",seq:"sequência"};
const ICON_SZ=34;
const geo=(i,s,f)=>svg(GEO[i].d,s,0,f);

/* objetivo / legenda de cada formato */
function goalHtml(){ const g=G;
  if(g.fmt==="casas"){ return `<div class="es-leg">`+g.fam.v.slice(0,g.V).map((d,i)=>`<i class="${i+1===g.K?"now":""}">${svg(g.fam.base+(typeof d==="string"?d:""),ICON_SZ)}<em>${i+1}</em></i>`).join("")+`</div><p class="es-line">ache todas as ${g.fam.n} nº <b>${g.K}</b> · <b>${g.found}/${g.total}</b></p>`; }
  if(g.fmt==="seq"){ return `<div class="es-leg"><i class="box">${g.trip.map(s=>svg(SYMS[s].d,28)).join("")}</i></div><p class="es-line">ache essa sequência, nessa ordem · <b>${g.found}/${g.total}</b></p>`; }
  if(g.fmt==="formas"){ return `<div class="es-leg es-chips">`+g.types.map(ty=>{ const c=g.counts[ty]; return `<button class="es-chip${g.sel===ty?" now":""}${c===0?" ok":""}" data-ty="${ty}">${geo(ty,26)}<b>${c===0?"✓":c}</b></button>`; }).join("")+`</div>`; }
  if(g.fmt==="pinte"){ return `<p class="es-line">pinte cada figura com a cor da legenda · <b>${g.found}/${g.total}</b></p><div class="es-leg es-chips">`+g.types.map((ty,i)=>`<button class="es-chip${g.sel===i?" now":""}" data-ci="${i}">${geo(ty,28,g.colr[i])}</button>`).join("")+`</div>`; }
  return `<p class="es-line">ache os objetos escondidos · <b>${g.found}/${g.total}</b></p><div class="es-list">`+g.items.map((it,i)=>`<span class="${g.painted.has(i)?"ok":""}">${svg(ICONS[it.ic].d,24)}<em>${ICONS[it.ic].n}</em></span>`).join("")+`</div>`; }
function refreshGoal(){ const e=$("#es-goal"); if(e){ e.innerHTML=goalHtml(); bindGoal(); } }
function bindGoal(){ const g=G; document.querySelectorAll("#es-goal [data-ty]").forEach(b=>b.onclick=()=>{ g.sel=+b.dataset.ty; refreshGoal(); }); document.querySelectorAll("#es-goal [data-ci]").forEach(b=>b.onclick=()=>{ g.sel=+b.dataset.ci; refreshGoal(); }); }

/* ações em comum */
function paintEl(w,col){ const sh=w.querySelector(".sh"); if(sh){ sh.setAttribute("fill",col||pickColor()); sh.setAttribute("fill-opacity","1"); } w.classList.add("pop","done"); const sp=el("span","es-sp","✦"); w.append(sp); setTimeout(()=>sp.remove(),700); }
function wrong(w){ G.errs++; w.classList.remove("shake"); void w.offsetWidth; w.classList.add("shake"); try{ navigator.vibrate&&navigator.vibrate(40); }catch(e){} }
function good(n){ G.found+=n||1; refreshGoal(); if(G.found>=G.total) finish(); }

function mkItem(cls,html){ const b=el("button",cls); b.innerHTML=html; return b; }
const RENDER={
 casas(stage){ const g=G; stage.classList.add("grid"); stage.style.gridTemplateColumns=`repeat(${g.cols},1fr)`;
   g.cells.forEach((v,i)=>{ const d=g.fam.v[v-1]; const b=mkItem("es-cell",svg(g.fam.base+(typeof d==="string"?d:""),"100%")); b.dataset.i=i; b.onclick=()=>{ if(g.done||g.painted.has(i)) return; if(v===g.K){ g.painted.add(i); paintEl(b); good(); } else wrong(b); }; stage.append(b); }); },
 seq(stage){ const g=G; stage.classList.add("seqs"); g.g.forEach((row,r)=>{ const rr=el("div","es-row"); row.forEach((s,c)=>{ const b=mkItem("es-sym",svg(SYMS[s].d,"100%")); b.dataset.k=r+"_"+c; b.onclick=()=>{ if(g.done) return; const o=g.occ.find(o=>!o.done&&o.r===r&&c>=o.c&&c<o.c+3); if(!o){ wrong(b); return; } o.done=true; const col=pickColor(); for(let j=0;j<3;j++){ const cb=stage.querySelector(`[data-k="${r}_${o.c+j}"]`); if(cb){ paintEl(cb,col); } } good(); }; rr.append(b); }); stage.append(rr); }); },
 formas(stage){ const g=G; stage.classList.add("scene"); g.items.forEach((it,i)=>{ const b=mkItem("es-it",svg(GEO[it.ty].d,g.size,it.rot)); b.style.left=it.x+"%"; b.style.top=(it.y/1.14)+"%"; b.dataset.i=i; b.onclick=()=>{ if(g.done||g.painted.has(i)) return; if(it.ty===g.sel){ g.painted.add(i); g.counts[it.ty]--; paintEl(b); if(g.counts[g.sel]===0){ const nx=g.types.find(ty=>g.counts[ty]>0); if(nx!=null) g.sel=nx; } good(); } else wrong(b); }; stage.append(b); }); },
 pinte(stage){ const g=G; stage.classList.add("grid"); stage.style.gridTemplateColumns=`repeat(${g.cols},1fr)`; g.cells.forEach((ti,i)=>{ const ty=g.types[ti]; const b=mkItem("es-cell",svg(GEO[ty].d,"100%")); b.dataset.i=i; b.onclick=()=>{ if(g.done||g.painted.has(i)) return; if(g.sel===ti){ g.painted.add(i); paintEl(b,g.colr[ti]); good(); } else wrong(b); }; stage.append(b); }); }
};
function draw(){
  const box=$("#espio-body"); if(!box||!G) return; const g=G; box.innerHTML="";
  const top=el("div","es-top"); const lvb=el("button","es-lv",`fase ${g.lv}`); lvb.title="ir pra outra fase"; lvb.onclick=()=>{ const n=parseInt(prompt(`ir pra qual fase? (1 a ${MAXL})`,g.lv),10); if(n>=1&&n<=MAXL) start(n); }; top.append(lvb,el("span","es-fmt",NAMES[g.fmt])); box.append(top);
  const goal=el("div","es-goalbox"); goal.id="es-goal"; goal.innerHTML=goalHtml(); box.append(goal); bindGoal();
  const stage=el("div","es-stage"); stage.id="es-stage"; RENDER[g.fmt](stage); box.append(stage);
  if(g.fmt!=="pinte"){ const row=el("div","es-colors"); const mk=(c,l)=>{ const b=el("button",c==="auto"?"es-auto":"es-c",c==="auto"?"🎲":""); if(c!=="auto") b.style.background=c; b.setAttribute("aria-label",l||"cor"); b.setAttribute("aria-pressed",String(color===c)); b.onclick=()=>{ color=c; row.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed","false")); b.setAttribute("aria-pressed","true"); }; return b; };
    row.append(mk("auto","cor aleatória")); COLORS.forEach(c=>row.append(mk(c))); const ci=el("label","es-c es-pick","＋"); const inp=el("input"); inp.type="color"; inp.value="#ff6fa5"; inp.oninput=()=>{ color=inp.value; row.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed","false")); }; ci.append(inp); row.append(ci); box.append(row); }
  const act=el("div","es-act"); const hb=el("button","btn sm","💡 dica"); hb.onclick=hint; const sk=el("button","btn sm","pular ›"); sk.onclick=()=>start(g.lv+1); const pv=el("button","btn sm","‹ voltar"); pv.onclick=()=>start(g.lv-1); pv.disabled=g.lv<=1; act.append(pv,hb,sk); box.append(act); }
function hint(){ const g=G; if(!g||g.done) return; let w=null;
  if(g.fmt==="seq"){ const o=g.occ.find(o=>!o.done); if(o) w=$(`#es-stage [data-k="${o.r}_${o.c}"]`); }
  else if(g.fmt==="casas"){ const i=g.cells.findIndex((v,i)=>v===g.K&&!g.painted.has(i)); if(i>=0) w=$(`#es-stage [data-i="${i}"]`); }
  else if(g.fmt==="formas"){ const i=g.items.findIndex((it,i)=>it.ty===g.sel&&!g.painted.has(i)); if(i>=0) w=$(`#es-stage [data-i="${i}"]`); }
  else if(g.fmt==="pinte"){ const i=g.cells.findIndex((ti,i)=>ti===g.sel&&!g.painted.has(i)); if(i>=0) w=$(`#es-stage [data-i="${i}"]`); }
  else { const i=g.items.findIndex((it,i)=>!g.painted.has(i)); if(i>=0) w=$(`#es-stage [data-i="${i}"]`); }
  if(w){ w.classList.remove("hintp"); void w.offsetWidth; w.classList.add("hintp"); } g.hint++; }
function finish(){ const g=G; g.done=true; const stars=g.errs===0&&g.hint===0?3:g.errs<=3?2:1; maxLv=Math.max(maxLv,g.lv+1); lv=Math.min(MAXL,g.lv+1); saveProg();
  const stage=$("#es-stage"); const ov=el("div","es-win"); ov.innerHTML=`<div><h3>fase ${g.lv} ✓</h3><p class="es-st">${"⭐".repeat(stars)}${"☆".repeat(3-stars)}</p><p class="muted">${g.errs?g.errs+" toque(s) errado(s)":"sem errar nenhum!"}</p></div>`;
  const nx=el("button","btn primary","próxima fase ›"); nx.onclick=()=>start(g.lv+1); const rp=el("button","btn sm","ver de novo"); rp.onclick=()=>start(g.lv); ov.firstChild.append(nx,rp); (stage||$("#espio-body")).append(ov); }

/* só pra teste automático */
function autoSolve(){ const g=G; let n=0; const click=sel=>{ const e=$(sel); if(e){ e.click(); n++; } };
  if(g.fmt==="casas") g.cells.forEach((v,i)=>{ if(v===g.K) click(`#es-stage [data-i="${i}"]`); });
  else if(g.fmt==="seq") g.occ.forEach(o=>click(`#es-stage [data-k="${o.r}_${o.c}"]`));
  else if(g.fmt==="formas"){ g.types.slice().forEach(ty=>{ g.sel=ty; g.items.forEach((it,i)=>{ if(it.ty===ty&&!g.painted.has(i)) click(`#es-stage [data-i="${i}"]`); }); }); }
  else if(g.fmt==="pinte") g.cells.forEach((ti,i)=>{ g.sel=ti; click(`#es-stage [data-i="${i}"]`); });
  else g.items.forEach((it,i)=>click(`#es-stage [data-i="${i}"]`));
  return n; }

const css=document.createElement("style"); css.textContent=`
.es-top{display:flex;align-items:center;gap:8px;margin:0 0 8px}
.es-lv{padding:6px 10px;border:2px solid var(--pink);background:var(--panel2);font-size:15px;white-space:nowrap;color:var(--pink2)}
.es-fmt{font-size:12px;color:var(--dim);text-transform:uppercase;letter-spacing:.5px}
.es-goalbox{margin:0 0 8px;padding:8px;border:2px solid var(--line);background:var(--panel);border-radius:10px}
.es-line{font-size:13px;margin:6px 0 0}.es-line b{color:var(--pink2)}
.es-leg{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.es-leg i{font-style:normal;position:relative;background:#fff;border:2px solid #3b1f2f;padding:3px;display:flex;flex-direction:column;align-items:center}
.es-leg i svg{display:block}.es-leg i.box{flex-direction:row;gap:4px;padding:5px 8px}
.es-leg i em{font-style:normal;font-size:12px;color:#3b1f2f;line-height:1}
.es-leg i.now{outline:3px solid var(--hot);outline-offset:1px}
.es-chip{position:relative;display:flex;align-items:center;gap:4px;padding:3px 6px;background:#fff;border:2px solid #3b1f2f;color:#3b1f2f;border-radius:8px}
.es-chip b{font-size:14px}.es-chip.now{outline:3px solid var(--hot);outline-offset:1px}.es-chip.ok{opacity:.4}
.es-chip svg{display:block}
.es-list{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.es-list span{display:flex;align-items:center;gap:3px;background:#fff;border:2px solid #3b1f2f;color:#3b1f2f;padding:1px 6px 1px 2px;border-radius:8px;font-size:11px}
.es-list span svg{display:block}.es-list span em{font-style:normal}.es-list span.ok{opacity:.35;text-decoration:line-through}
.es-stage{position:relative;width:100%;background:#fff;border:3px solid var(--pink);box-shadow:4px 4px 0 var(--deep);overflow:hidden}
.es-stage.scene{aspect-ratio:100/114}
.es-stage .es-bg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.es-stage.grid{display:grid;gap:2px;padding:6px;background:#fff}
.es-stage.seqs{padding:6px;background:#fff;display:flex;flex-direction:column;gap:6px}
.es-row{display:flex;gap:2px;border:2px solid #3b1f2f;padding:3px}
.es-sym{flex:1;min-width:0;padding:1px;line-height:0;background:none;border:0;touch-action:manipulation}
.es-sym svg,.es-cell svg{display:block;width:100%;height:auto}
.es-cell{padding:2px;line-height:0;background:none;border:0;touch-action:manipulation}
.es-it{position:absolute;transform:translate(-50%,-50%);padding:0;line-height:0;background:none;border:0;touch-action:manipulation}
.es-it svg{display:block;overflow:visible}
.pop svg{animation:espop .35s ease-out}
.done svg{filter:drop-shadow(0 0 3px #fff8)}
.shake svg{animation:esshake .3s}
.hintp svg{animation:eshint .9s 2}
.es-sp{position:absolute;left:50%;top:-6px;transform:translateX(-50%);font-size:20px;color:#ffb300;pointer-events:none;animation:esup .7s ease-out forwards;line-height:1}
@keyframes espop{0%{transform:scale(1)}40%{transform:scale(1.3)}100%{transform:scale(1)}}
@keyframes esshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@keyframes eshint{0%,100%{filter:none}50%{filter:drop-shadow(0 0 7px #ff2f8f)}}
@keyframes esup{to{opacity:0;top:-26px}}
.es-colors{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
.es-colors button,.es-colors label{width:32px;height:32px;border:2px solid var(--line);padding:0;position:relative;display:grid;place-items:center;font-size:15px}
.es-colors [aria-pressed="true"]{outline:3px solid var(--pink2);outline-offset:1px}
.es-pick input{position:absolute;inset:0;opacity:0;width:100%;height:100%}
.es-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.es-win{position:absolute;inset:0;background:#ffffffe6;display:grid;place-items:center;text-align:center;color:#5a1f42;animation:espop .4s;z-index:3}
.es-win h3{font-size:24px;margin:0 0 6px}.es-win .es-st{font-size:26px;margin:0 0 6px}.es-win .btn{margin:6px 4px 0}
`; document.head.append(css);

LOADERS.espio=async()=>{ if(!ready) await loadProg(); start(lv); };
window.BeleEspio={start,_g:()=>G,_solve:autoSolve,FORMATS};
})();
