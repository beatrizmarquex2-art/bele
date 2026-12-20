/* ======== BELE · joguinhos solo e contra o bot ======== */
(function(){
const {S,sb,$,el,toast,shuffle,nameOf,LOADERS}=window.B;
const D=window.BELE_DATA;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
const pick=a=>a[Math.floor(Math.random()*a.length)];
const norm=t=>(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"");
function win(label){ const g=window.BeleLoja?window.BeleLoja.earn("game",3,15):0; toast(g?`+${g} 🪙 ${label}`:label); const b=el("div","burst","⭐"); document.body.append(b); setTimeout(()=>b.remove(),1200); }
Object.assign(PARENT,{caca:"jogos",sudoku:"jogos",anagrama:"jogos",colorir:"jogos",vbot:"jogos",fbot:"jogos",mbot:"jogos"});

/* ---------- temas (compartilhados) ---------- */
const DEF_TEMAS={"amor":["BEIJO","ABRACO","CARINHO","SAUDADE","PAIXAO","CORACAO","NAMORO","DESEJO","ALMA","SORRISO","TERNURA","CIUME"],
 "música":["GUITARRA","BATERIA","MELODIA","ACORDE","RITMO","PALCO","SHOW","CANTORA","PIANO","BAIXO","REFRAO","VINIL"],
 "cachorros":["CACA","BETO","PUG","OSSO","COLEIRA","PATINHA","LATIDO","RACAO","PASSEIO","FILHOTE","FOCINHO","BANHO"],
 "terror":["MASCARA","SUSTO","FANTASMA","GRITO","FACA","SOMBRA","PORAO","ZUMBI","BRUXA","MALDICAO","ESCURO","CEMITERIO"],
 "comidas":["PIZZA","BRIGADEIRO","PASTEL","LASANHA","SUSHI","PIPOCA","SORVETE","COXINHA","BOLO","AÇAI","TAPIOCA","HAMBURGUER"],
 "viagem":["PRAIA","MALA","AVIAO","ESTRADA","HOTEL","MAPA","PASSAPORTE","MONTANHA","CIDADE","TREM","MOCHILA","FERIAS"]};
let temasCache=null;
async function temas(){ if(!temasCache){ const {data}=await sb.from("games").select("*").eq("id","temas").maybeSingle(); temasCache=(data&&data.state&&data.state.t)||{}; } const all={}; Object.entries(DEF_TEMAS).forEach(([k,v])=>all[k]=v.map(norm)); Object.entries(temasCache).forEach(([k,v])=>all[k]=v.map(norm).filter(w=>w.length>=3&&w.length<=10)); return all; }
async function addTema(nome,palavras){ temasCache=temasCache||{}; temasCache[nome]=palavras; await sb.from("games").upsert({id:"temas",state:{t:temasCache},updated_at:new Date().toISOString()}); }
async function temaPicker(box,cur,onPick){ const all=await temas(); const c=el("div","chips"); Object.keys(all).forEach(k=>{ const b=el("button",null,k); b.setAttribute("aria-pressed",String(k===cur)); b.onclick=()=>onPick(k); c.append(b); });
  const add=el("button",null,"+ tema"); add.onclick=()=>{ const n=prompt("Nome do tema"); if(!n||!n.trim()) return; const p=prompt("Palavras separadas por vírgula (de 3 a 10 letras)"); if(!p) return; const ws=p.split(",").map(x=>x.trim()).filter(Boolean); if(ws.length<4){ toast("Coloca pelo menos 4 palavras"); return; } addTema(n.trim().toLowerCase(),ws).then(()=>onPick(n.trim().toLowerCase())); }; c.append(add); box.append(c); }

/* ---------- caça-palavras ---------- */
let cc={tema:"amor"};
LOADERS.caca=()=>newCaca(cc.tema);
async function newCaca(tema){ cc.tema=tema; const all=await temas(); const ws=shuffle((all[tema]||all.amor).filter(w=>w.length<=10)).slice(0,8); const N=10;
  const g=Array.from({length:N},()=>Array(N).fill("")); const dirs=[[1,0],[0,1],[1,1],[1,-1]]; const placed=[];
  ws.sort((a,b)=>b.length-a.length).forEach(w=>{ for(let t=0;t<200;t++){ const [dx,dy]=pick(dirs); const x0=Math.floor(Math.random()*N), y0=Math.floor(Math.random()*N); const x1=x0+dx*(w.length-1), y1=y0+dy*(w.length-1); if(x1<0||x1>=N||y1<0||y1>=N) continue; let ok=true; for(let i=0;i<w.length;i++){ const c=g[y0+dy*i][x0+dx*i]; if(c&&c!==w[i]){ ok=false; break; } } if(!ok) continue; const cells=[]; for(let i=0;i<w.length;i++){ g[y0+dy*i][x0+dx*i]=w[i]; cells.push((y0+dy*i)*N+x0+dx*i); } placed.push({w,cells}); break; } });
  const L="ABCDEFGHIJLMNOPRSTUVZ"; for(let y=0;y<N;y++) for(let x=0;x<N;x++) if(!g[y][x]) g[y][x]=pick(L);
  cc={tema,N,g,words:placed,found:[],sel:null,t0:Date.now()}; rCaca(); }
function rCaca(){ const box=$("#caca-body"); box.innerHTML=""; temaPicker(box,cc.tema,newCaca).then(()=>{
  const grid=el("div","ws"); grid.style.gridTemplateColumns=`repeat(${cc.N},1fr)`; const foundCells=new Set(cc.words.filter(w=>cc.found.includes(w.w)).flatMap(w=>w.cells));
  for(let i=0;i<cc.N*cc.N;i++){ const c=el("button",(foundCells.has(i)?"f ":"")+(cc.sel===i?"s":""),cc.g[Math.floor(i/cc.N)][i%cc.N]); c.onclick=()=>tapCaca(i); grid.append(c); }
  box.append(grid); box.append(el("p","hint","toca na primeira e na última letra da palavra ✦"));
  const wl=el("div","wlist"); cc.words.forEach(w=>wl.append(el("span",cc.found.includes(w.w)?"done":"",w.w))); box.append(wl);
  if(cc.found.length===cc.words.length) box.append(el("p","res","achou todas! ⭐"));
  const n=btn("Novo caça-palavras","block",()=>newCaca(cc.tema)); n.style.marginTop="12px"; box.append(n); }); }
function tapCaca(i){ if(cc.sel==null){ cc.sel=i; rCaca(); return; } const a=cc.sel; cc.sel=null; const w=cc.words.find(w=>!cc.found.includes(w.w)&&((w.cells[0]===a&&w.cells[w.cells.length-1]===i)||(w.cells[0]===i&&w.cells[w.cells.length-1]===a)));
  if(w){ cc.found.push(w.w); if(cc.found.length===cc.words.length) win("caça-palavras completo"); else toast("✓ "+w.w); } rCaca(); }

/* ---------- sudoku ---------- */
let sd=null;
LOADERS.sudoku=()=>{ if(!sd) newSudoku("fácil"); else rSudoku(); };
function solveFill(b){ const i=b.indexOf(0); if(i<0) return true; const r=Math.floor(i/9),c=i%9; for(const n of shuffle([1,2,3,4,5,6,7,8,9])){ if(okAt(b,r,c,n)){ b[i]=n; if(solveFill(b)) return true; b[i]=0; } } return false; }
function okAt(b,r,c,n){ for(let k=0;k<9;k++){ if(b[r*9+k]===n||b[k*9+c]===n) return false; } const br=r-r%3, bc=c-c%3; for(let y=0;y<3;y++) for(let x=0;x<3;x++) if(b[(br+y)*9+bc+x]===n) return false; return true; }
function newSudoku(lv){ const sol=Array(81).fill(0); solveFill(sol); const keep={"fácil":42,"médio":34,"difícil":28}[lv]; const puz=sol.slice(); shuffle([...Array(81).keys()]).slice(0,81-keep).forEach(i=>puz[i]=0); sd={lv,sol,puz,cur:puz.slice(),sel:null,err:0}; rSudoku(); }
function rSudoku(){ const box=$("#sudoku-body"); box.innerHTML=""; const lv=el("div","chips"); ["fácil","médio","difícil"].forEach(l=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(sd.lv===l)); b.onclick=()=>newSudoku(l); lv.append(b); }); box.append(lv);
  const g=el("div","sdk"); for(let i=0;i<81;i++){ const r=Math.floor(i/9),c=i%9; const fixed=sd.puz[i]!==0; const v=sd.cur[i]; const bad=v&&!fixed&&v!==sd.sol[i]; const same=sd.sel!=null&&sd.cur[sd.sel]&&v===sd.cur[sd.sel];
    const b=el("button",[fixed?"fx":"",sd.sel===i?"s":"",bad?"bad":"",same?"same":"",c%3===2&&c<8?"br":"",r%3===2&&r<8?"bb":""].join(" "),v?String(v):""); b.onclick=()=>{ sd.sel=i; rSudoku(); }; g.append(b); } box.append(g);
  const pad=el("div","pad"); [1,2,3,4,5,6,7,8,9,"⌫"].forEach(n=>{ const b=el("button",null,String(n)); b.onclick=()=>{ if(sd.sel==null||sd.puz[sd.sel]) return; const v=n==="⌫"?0:n; if(v&&v!==sd.sol[sd.sel]) sd.err++; sd.cur[sd.sel]=v; if(sd.cur.every((x,i)=>x===sd.sol[i])){ rSudoku(); win("sudoku resolvido"); return; } rSudoku(); }; pad.append(b); }); box.append(pad);
  box.append(el("p","muted",`erros: ${sd.err} · número errado fica rosa forte`)); const n=btn("Novo sudoku","block",()=>newSudoku(sd.lv)); n.style.marginTop="10px"; box.append(n); }

/* ---------- anagrama ---------- */
let an={tema:"amor"};
LOADERS.anagrama=()=>newAnagrama(an.tema);
async function newAnagrama(tema){ const all=await temas(); const ws=shuffle((all[tema]||all.amor).slice()).slice(0,6); an={tema,ws,i:0,pts:0,hint:0,cur:null}; nextAn(); }
function scramble(w){ let s=w; for(let t=0;t<20&&s===w;t++) s=shuffle(w.split("")).join(""); return s; }
function nextAn(){ if(an.i<an.ws.length){ an.cur={w:an.ws[an.i],s:scramble(an.ws[an.i])}; an.hint=0; } rAn(); }
function rAn(){ const box=$("#anagrama-body"); box.innerHTML=""; temaPicker(box,an.tema,newAnagrama).then(()=>{
  const b=el("div","box"); if(an.i>=an.ws.length){ b.append(el("p","res",`fim! ${an.pts} de ${an.ws.length} ⭐`)); if(an.pts>=Math.ceil(an.ws.length*.6)) win("anagrama"); b.append(btn("Jogar de novo","primary block",()=>newAnagrama(an.tema))); box.append(b); return; }
  b.append(el("div","label",`palavra ${an.i+1} de ${an.ws.length} · acertos ${an.pts}`)); b.append(el("div","bigq anag",an.cur.s.split("").join(" ")));
  if(an.hint) b.append(el("p","muted","começa com: "+an.cur.w.slice(0,an.hint)));
  const inp=el("input"); inp.placeholder="Sua resposta"; inp.autocapitalize="characters"; b.append(inp);
  const row=el("div","row"); row.style.marginTop="10px"; row.style.flexWrap="wrap";
  const ok=()=>{ if(norm(inp.value)===an.cur.w){ an.pts++; toast("✓ isso!"); an.i++; nextAn(); } else { toast("não é essa…"); inp.select(); } };
  inp.addEventListener("keydown",e=>{ if(e.key==="Enter") ok(); });
  row.append(btn("Responder","primary",ok),btn("💡 dica","sm",()=>{ an.hint=Math.min(an.cur.w.length-1,an.hint+1); rAn(); }),btn("pular","sm",()=>{ toast("era "+an.cur.w); an.i++; nextAn(); })); b.append(row); box.append(b); setTimeout(()=>inp.focus(),50); }); }

/* ---------- colorir (pinta por número) ---------- */
const PICS={
 "coração":{pal:["#ff5fa2","#ffc6df","#ffffff"],m:["..........","..11..11..",".11111111.",".12211111.",".12111111.",".11111111.","..111111..","...1111...","....11...."]},
 "estrela":{pal:["#ffd166","#ff9f1c","#ffffff"],m:["....1.....","....1.....","...121....","1111211111",".11122111.","..112211..","..11..11..",".11....11.","1........1"]},
 "cachorrinho":{pal:["#2a2026","#b88a6a","#ff5fa2","#ffffff"],m:["1......1..","11....11..","1111111...","1411141...","1111111...",".12221....","..111111..","..111111..","..1..1.1.."]},
 "guitarra":{pal:["#ff5fa2","#2a2026","#ffd166"],m:["........22",".......22.","......22..",".....33...","..1113....",".11111....","1112111...","111111....",".1111....."]},
 "cogumelo":{pal:["#ff5a5a","#ffffff","#f4d9b8"],m:["...1111...","..112111..",".12111121.",".11111111.","1121111211","..333333..","...3333...","...3333...","..333333.."]},
 "casinha":{pal:["#ff5fa2","#7a2e55","#ffd166","#8fb3ff"],m:["....22....","...2222...","..222222..",".22222222.","..111111..","..141141..","..111111..","..113311..","..113311.."]}};
let co=null;
LOADERS.colorir=()=>{ if(!co) newColor("coração"); else rColor(); };
function newColor(name){ const p=PICS[name]; const m=p.m.map(r=>r.padEnd(10,".").slice(0,10)); co={name,m,pal:p.pal,paint:m.map(r=>r.split("").map(()=>0)),col:1}; rColor(); }
function rColor(){ const box=$("#colorir-body"); box.innerHTML=""; const ch=el("div","chips"); Object.keys(PICS).forEach(k=>{ const b=el("button",null,k); b.setAttribute("aria-pressed",String(co.name===k)); b.onclick=()=>newColor(k); ch.append(b); }); box.append(ch);
  const g=el("div","pbn"); co.m.forEach((r,y)=>r.split("").forEach((c,x)=>{ const n=c==="."?0:+c; const b=el("button"); if(!n){ b.className="bg"; } else if(co.paint[y][x]===n){ b.style.background=co.pal[n-1]; b.className="ok"; } else { b.textContent=String(n); if(co.paint[y][x]) b.style.background=co.pal[co.paint[y][x]-1]+"88"; }
    b.onclick=()=>{ if(!n) return; co.paint[y][x]=co.col; const done=co.m.every((rr,yy)=>rr.split("").every((cc,xx)=>cc==="."||co.paint[yy][xx]===+cc)); rColor(); if(done) win("desenho pintado"); }; g.append(b); })); box.append(g);
  const pal=el("div","palette"); co.pal.forEach((c,i)=>{ const b=el("button",co.col===i+1?"on":"",String(i+1)); b.style.background=c; b.onclick=()=>{ co.col=i+1; rColor(); }; pal.append(b); }); box.append(pal);
  box.append(el("p","hint","escolhe a cor e pinta os quadradinhos com o mesmo número ✦")); }

/* ---------- jogo da velha contra o bot ---------- */
let vb=null;
LOADERS.vbot=()=>{ if(!vb) newVB("difícil"); else rVB(); };
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function winner(b){ for(const l of LINES){ const [a,c,d]=l; if(b[a]&&b[a]===b[c]&&b[a]===b[d]) return {w:b[a],l}; } return b.every(x=>x)?{w:"draw"}:null; }
function minimax(b,me){ const r=winner(b); if(r) return {s:r.w==="★"?1:r.w==="draw"?0:-1}; let best={s:me?-2:2,i:-1}; b.forEach((v,i)=>{ if(v) return; b[i]=me?"★":"♥"; const s=minimax(b,!me).s; b[i]=""; if(me?s>best.s:s<best.s) best={s,i}; }); return best; }
function newVB(lv){ const a=shuffle(D.MEMO.slice()); vb={lv,b:Array(9).fill(""),res:null,score:(vb&&vb.score)||{v:0,b:0,e:0},em:{"♥":a[0],"★":a[1]}}; rVB(); }
const vem=v=>(vb&&vb.em&&vb.em[v])||v;
function botMove(){ const free=vb.b.map((v,i)=>v?-1:i).filter(i=>i>=0); let i; if(vb.lv==="fácil"||(vb.lv==="médio"&&Math.random()<.4)) i=pick(free); else i=minimax(vb.b.slice(),true).i; vb.b[i]="★"; check(); }
function check(){ const r=winner(vb.b); if(r){ vb.res=r; if(r.w==="♥"){ vb.score.v++; win("ganhou do bot"); } else if(r.w==="★") vb.score.b++; else vb.score.e++; } }
function rVB(){ const box=$("#vbot-body"); box.innerHTML=""; const lv=el("div","chips"); ["fácil","médio","difícil"].forEach(l=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(vb.lv===l)); b.onclick=()=>newVB(l); lv.append(b); }); box.append(lv);
  box.append(el("p","muted",`você ${vem("♥")} ${vb.score.v} · bot ${vem("★")} ${vb.score.b} · velha ${vb.score.e}`));
  const msg=el("p","q",vb.res?(vb.res.w==="♥"?"você ganhou "+vem("♥"):vb.res.w==="★"?"o bot ganhou "+vem("★"):"deu velha!"):"sua vez"); msg.style.fontSize="20px"; box.append(msg);
  const g=el("div","ttt"); vb.b.forEach((v,i)=>{ const c=el("button",vb.res&&vb.res.l&&vb.res.l.includes(i)?"win":null,vem(v)); c.onclick=()=>{ if(vb.res||v) return; vb.b[i]="♥"; check(); if(!vb.res) botMove(); rVB(); }; g.append(c); }); box.append(g);
  if(vb.res){ const n=btn("Nova partida","primary block",()=>{ newVB(vb.lv); if(Math.random()<.5){ botMove(); rVB(); } }); n.style.marginTop="18px"; box.append(n); } }

/* ---------- forca contra o computador ---------- */
let fb={tema:"amor"};
LOADERS.fbot=()=>newFB(fb.tema);
async function newFB(tema){ const all=await temas(); fb={tema,w:pick(all[tema]||all.amor),g:[],lives:6}; rFB(); }
function rFB(){ const box=$("#fbot-body"); box.innerHTML=""; temaPicker(box,fb.tema,newFB).then(()=>{ const b=el("div","box"); const won=fb.w.split("").every(c=>fb.g.includes(c)), lost=fb.lives<=0;
  b.append(el("div","label",`tema: ${fb.tema}`)); b.append(el("p","hearts","♥".repeat(Math.max(0,fb.lives))+"♡".repeat(6-Math.max(0,fb.lives))));
  b.append(el("div","bigq anag",fb.w.split("").map(c=>fb.g.includes(c)||lost?c:"_").join(" ")));
  if(won||lost){ b.append(el("p","res",won?"acertou! ⭐":"era essa 💔")); b.append(btn("Outra palavra","primary block",()=>newFB(fb.tema))); box.append(b); return; }
  const k=el("div","keys"); "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(L=>{ const used=fb.g.includes(L); const x=el("button",used?(fb.w.includes(L)?"hit":"miss"):null,L); x.disabled=used; x.onclick=()=>{ fb.g.push(L); if(!fb.w.includes(L)) fb.lives--; if(fb.w.split("").every(c=>fb.g.includes(c))) win("forca"); rFB(); }; k.append(x); }); b.append(k); box.append(b); }); }

/* ---------- memória contra o bot ---------- */
let mb=null;
let mbKind="emoji", mbPairs=8, mbPool=null;
const mbPh=v=>typeof v==="string"&&v.startsWith("p:");
async function mbLoadPool(force){ if(mbPool&&!force) return mbPool; try{ const {data}=await sb.from("album").select("photo_path").eq("kind","puzzle").order("created_at",{ascending:false}).limit(150); mbPool=[...new Set((data||[]).map(x=>x.photo_path).filter(Boolean).concat(window.jogoStaticPaths?window.jogoStaticPaths():[]))]; }catch(e){ mbPool=mbPool||[]; } return mbPool; }
async function mbUpload(files){ toast(files.length>1?`Guardando ${files.length} fotos…`:"Guardando a foto…"); for(const f of files){ try{ const photo_path=await window.uploadPhoto(f,"puzzle"); await sb.from("album").insert({photo_path,caption:"",kind:"puzzle"}); }catch(e){ toast("Uma foto não subiu 😕"); } } await mbLoadPool(true); toast("Fotos guardadas 📁"); if(S.view==="mbot") rMB(); }
LOADERS.mbot=()=>{ if(!mb) newMB("médio"); else rMB(); };
async function newMB(lv){ let faces;
  if(mbKind==="foto"){ const pool=await mbLoadPool(); if(pool.length<3){ toast("Guarda pelo menos 3 fotos pra jogar com elas"); mb={lv,deck:[],up:[],got:{},turn:"me",sc:{me:0,bot:0},seen:{},lock:false,empty:true}; rMB(); return; } }
  if(mbKind==="foto"){ const paths=shuffle(mbPool).slice(0,Math.min(mbPairs,mbPool.length)); try{ await window.signed(paths); }catch(e){} faces=paths.map(p=>"p:"+p); }
  else faces=shuffle(D.MEMO.slice()).slice(0,mbPairs);
  mb={lv,deck:shuffle(faces.concat(faces)),up:[],got:{},turn:"me",sc:{me:0,bot:0},seen:{},lock:false}; rMB(); }
function rMB(){ const box=$("#mbot-body"); box.innerHTML=""; const lv=el("div","chips"); ["fácil","médio","difícil"].forEach(l=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(mb.lv===l)); b.onclick=()=>newMB(l); lv.append(b); }); box.append(lv);
  const opt=el("div","chips"); opt.style.marginTop="8px"; [["emoji","💗 emojis"],["foto","📷 nossas fotos"]].forEach(([v,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(mbKind===v)); b.onclick=()=>{ mbKind=v; newMB(mb.lv); }; opt.append(b); }); [6,8,12,15].forEach(v=>{ const b=el("button",null,v+" pares"); b.setAttribute("aria-pressed",String(mbPairs===v)); b.onclick=()=>{ mbPairs=v; newMB(mb.lv); }; opt.append(b); }); box.append(opt);
  if(mbKind==="foto"){ const up=el("label","btn sm","＋ guardar fotos"); up.style.marginTop="8px"; up.style.display="inline-block"; const inp=el("input"); inp.type="file"; inp.accept="image/*"; inp.multiple=true; inp.hidden=true; inp.onchange=e=>{ const fs=[...e.target.files]; inp.value=""; if(fs.length) mbUpload(fs); }; up.append(inp); box.append(up);
    const miss=mb.deck.filter(mbPh).map(v=>v.slice(2)).filter(p=>!S.urls[p]); if(miss.length&&!mb._sg){ mb._sg=1; window.signed(miss).then(()=>{ if(S.view==="mbot") rMB(); }); } }
  if(mb.empty){ box.append(el("p","muted",`${(mbPool||[]).length} foto(s) guardada(s) · guarda pelo menos 3 pra começar (você ajusta o zoom antes de subir)`)); return; }
  const done=Object.keys(mb.got).length===mb.deck.length;
  box.append(el("p","q",done?(mb.sc.me>mb.sc.bot?"você ganhou ♥":mb.sc.me<mb.sc.bot?"o bot ganhou ★":"empate!"):(mb.turn==="me"?"sua vez":"vez do bot…")));
  box.append(el("p","muted",`você ${mb.sc.me} · bot ${mb.sc.bot}`));
  const g=el("div","memo"); if(mb.deck.length>=30){ g.style.gridTemplateColumns="repeat(5,1fr)"; g.classList.add("memo-s"); } mb.deck.forEach((e,i)=>{ const up=mb.up.includes(i), got=mb.got[i]; const c=el("button",got?"got":up?"up":""); if(up||got){ if(mbPh(e)){ c.classList.add("ph"); const u=S.urls[e.slice(2)]; if(u) c.style.backgroundImage=`url("${u}")`; } else c.textContent=e; } else c.append(el("span","back","♥")); c.onclick=()=>{ if(mb.turn!=="me"||mb.lock||got||up) return; flipMB(i); }; g.append(c); }); box.append(g);
  if(done) { const n=btn("Jogar de novo","primary block",()=>newMB(mb.lv)); n.style.marginTop="16px"; box.append(n); } }
function flipMB(i){ mb.up.push(i); mb.seen[i]=mb.deck[i]; rMB(); if(mb.up.length<2) return; mb.lock=true; const [a,b]=mb.up; const match=mb.deck[a]===mb.deck[b];
  setTimeout(()=>{ if(match){ mb.got[a]=mb.got[b]=mb.turn; mb.sc[mb.turn]++; } else mb.turn=mb.turn==="me"?"bot":"me"; mb.up=[]; mb.lock=false;
    if(Object.keys(mb.got).length===mb.deck.length){ rMB(); if(mb.sc.me>mb.sc.bot) win("ganhou do bot na memória"); return; }
    rMB(); if(mb.turn==="bot") setTimeout(botMB,700); },match?500:900); }
function botMB(){ const mem={"fácil":.25,"médio":.6,"difícil":.95}[mb.lv]; const left=mb.deck.map((_,i)=>i).filter(i=>!mb.got[i]); const known=left.filter(i=>mb.seen[i]&&Math.random()<mem);
  let a=null,b=null; for(const x of known){ const y=known.find(z=>z!==x&&mb.deck[z]===mb.deck[x]); if(y!=null){ a=x; b=y; break; } }
  if(a==null){ const unk=left.filter(i=>!known.includes(i)); a=unk.length?pick(unk):pick(left); const pair=known.find(z=>z!==a&&mb.deck[z]===mb.deck[a]); b=pair!=null?pair:pick(left.filter(z=>z!==a)); }
  flipMB(a); setTimeout(()=>flipMB(b),600); }

window.BeleSolo={temas};
})();
