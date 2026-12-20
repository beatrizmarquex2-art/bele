/* ======== BELE · estúdio: afinador, metrônomo, tap tempo, detector de BPM, acordes e escalas ======== */
(function(){
const {S,$,el,toast,LOADERS}=window.B;
function btn(t,cls,fn){ const b=el("button","btn"+(cls?" "+cls:""),t); b.onclick=fn; return b; }
PARENT.estudio="espacos"; LOADERS.estudio=()=>render();
if(window.BeleGames){ const r=window.BeleGames.render; window.BeleGames.render=v=>{ r&&r(v); if(v==="estudio") render(); else stopAll(); }; }
let tab="acordes"; let AC=null; const ac=()=>{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); return AC; };
const NOTES=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"], NOTES_PT={"C":"Dó","C#":"Dó#","D":"Ré","D#":"Ré#","E":"Mi","F":"Fá","F#":"Fá#","G":"Sol","G#":"Sol#","A":"Lá","A#":"Lá#","B":"Si"};
const FLAT={"Db":"C#","Eb":"D#","Gb":"F#","Ab":"G#","Bb":"A#"};
let mic=null; function stopMic(){ if(mic){ try{ mic.stream.getTracks().forEach(t=>t.stop()); }catch(e){} cancelAnimationFrame(mic.raf); clearInterval(mic.iv); mic=null; } }
function stopAll(){ stopMic(); metroStop(); }
async function getMic(){ try{ const a=ac(); const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}); const src=a.createMediaStreamSource(stream); const an=a.createAnalyser(); an.fftSize=4096; src.connect(an); return {stream,an,a}; }catch(e){ toast("precisa deixar usar o microfone 🎤"); return null; } }
/* som de corda (karplus-strong) */
function pluck(f,t,d=1.6,v=.35){ const a=ac(); const sr=a.sampleRate, len=Math.floor(sr*d), buf=a.createBuffer(1,len,sr), out=buf.getChannelData(0); const P=Math.max(2,Math.round(sr/f)); const ring=new Float32Array(P); for(let i=0;i<P;i++) ring[i]=Math.random()*2-1; let k=0; for(let i=0;i<len;i++){ const n=(k+1)%P; const val=(ring[k]+ring[n])*.498; out[i]=ring[k]; ring[k]=val; k=n; }
  const s=a.createBufferSource(); s.buffer=buf; const g=a.createGain(); g.gain.value=v; const lp=a.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=3200; s.connect(lp).connect(g).connect(a.destination); s.start(t||a.currentTime); }
const midiF=m=>440*Math.pow(2,(m-69)/12);

function render(){ const box=$("#estudio-body"); if(!box) return; stopAll(); box.innerHTML="";
  const tabs=el("div","ctabs"); [["acordes","🎸 acordes"],["escalas","🎼 escalas"],["afinador","🎯 afinador"],["metro","⏱️ metrônomo"],["bpm","🥁 bpm"],["piano","🎹 piano"],["bateria","🥁 bateria"]].forEach(([k,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String(tab===k)); b.onclick=()=>{ tab=k; render(); }; tabs.append(b); }); box.append(tabs);
  const p=el("div","cpanel"); box.append(p); if(window.BeleSalaTools) window.BeleSalaTools.unmount();
  ({acordes:pChords,escalas:pScales,afinador:pTuner,metro:pMetro,bpm:pBpm,piano:q=>{ window.BeleSalaTools?window.BeleSalaTools.mount("piano",q):q.append(el("p","muted","carregando…")); },bateria:q=>{ window.BeleSalaTools?window.BeleSalaTools.mount("drums",q):q.append(el("p","muted","carregando…")); }})[tab](p); }

/* =================== ACORDES =================== */
const TUNE=[40,45,50,55,59,64]; // E2 A2 D3 G3 B3 E4
const OPEN={"C":[-1,3,2,0,1,0],"D":[-1,-1,0,2,3,2],"E":[0,2,2,1,0,0],"G":[3,2,0,0,0,3],"A":[-1,0,2,2,2,0],"Am":[-1,0,2,2,1,0],"Dm":[-1,-1,0,2,3,1],"Em":[0,2,2,0,0,0],"C7":[-1,3,2,3,1,0],"D7":[-1,-1,0,2,1,2],"E7":[0,2,0,1,0,0],"G7":[3,2,0,0,0,1],"A7":[-1,0,2,0,2,0],"B7":[-1,2,1,2,0,2],"Am7":[-1,0,2,0,1,0],"Dm7":[-1,-1,0,2,1,1],"Em7":[0,2,0,0,0,0],"Cmaj7":[-1,3,2,0,0,0],"Fmaj7":[-1,-1,3,2,1,0],"Gmaj7":[3,2,0,0,0,2],"Amaj7":[-1,0,2,1,2,0],"Dmaj7":[-1,-1,0,2,2,2],"Emaj7":[0,2,1,1,0,0],"Dsus2":[-1,-1,0,2,3,0],"Dsus4":[-1,-1,0,2,3,3],"Asus2":[-1,0,2,2,0,0],"Asus4":[-1,0,2,2,3,0],"Esus4":[0,2,2,2,0,0],"Cadd9":[-1,3,2,0,3,0],"Gsus4":[3,3,0,0,1,3]};
const QUAL=[["","maior"],["m","menor"],["7","sétima"],["m7","menor com 7"],["maj7","7M"],["sus4","sus4"],["sus2","sus2"],["5","power chord"]];
const ESH={"":[0,2,2,1,0,0],"m":[0,2,2,0,0,0],"7":[0,2,0,1,0,0],"m7":[0,2,0,0,0,0],"maj7":[0,2,1,1,0,0],"sus4":[0,2,2,2,0,0],"5":[0,2,2,-1,-1,-1]};
const ASH={"":[-1,0,2,2,2,0],"m":[-1,0,2,2,1,0],"7":[-1,0,2,0,2,0],"m7":[-1,0,2,0,1,0],"maj7":[-1,0,2,1,2,0],"sus4":[-1,0,2,2,3,0],"sus2":[-1,0,2,2,0,0],"5":[-1,0,2,2,-1,-1]};
function shapes(root,q){ const name=root+q; const out=[]; if(OPEN[name]) out.push({f:OPEN[name],barre:0,label:"aberto"}); const ri=NOTES.indexOf(root);
  const fe=(ri-4+12)%12, fa=(ri-9+12)%12; if(ESH[q]&&fe>0) out.push({f:ESH[q].map(v=>v<0?-1:v+fe),barre:fe,label:`pestana na ${fe}ª (forma de Mi)`}); if(ASH[q]&&fa>0) out.push({f:ASH[q].map(v=>v<0?-1:v+fa),barre:fa,label:`pestana na ${fa}ª (forma de Lá)`});
  if(!out.length&&ESH[q]) out.push({f:ESH[q].map(v=>v<0?-1:v+fe+12*(fe===0?0:0)),barre:fe,label:"forma de Mi"}); return out; }
let chRoot="C", chQ="";
function diagram(sh,w=170){ const ns="http://www.w3.org/2000/svg"; const frets=sh.f.filter(v=>v>0); const min=Math.min(...frets,99), max=Math.max(...frets,0); const start=max<=5?1:min; const H=w*1.25, gx=w*.16, gy=H*.18, sw=(w-gx*2)/5, fh=(H-gy*1.6)/5;
  const s=document.createElementNS(ns,"svg"); s.setAttribute("viewBox",`0 0 ${w} ${H}`); s.setAttribute("class","chd"); const L=(x1,y1,x2,y2,c,wd)=>{ const l=document.createElementNS(ns,"line"); Object.entries({x1,y1,x2,y2,stroke:c,"stroke-width":wd}).forEach(([k,v])=>l.setAttribute(k,v)); s.append(l); }; const T=(x,y,t,sz,c)=>{ const e=document.createElementNS(ns,"text"); e.setAttribute("x",x); e.setAttribute("y",y); e.setAttribute("text-anchor","middle"); e.setAttribute("font-size",sz); e.setAttribute("fill",c); e.setAttribute("font-family","system-ui"); e.textContent=t; s.append(e); };
  for(let i=0;i<6;i++) L(gx+i*sw,gy,gx+i*sw,gy+5*fh,"#ffe6f1",1.5); for(let j=0;j<=5;j++) L(gx,gy+j*fh,gx+5*sw,gy+j*fh,"#ffe6f1",j===0&&start===1?5:1.5);
  if(start>1) T(gx-14,gy+fh*.65,start+"ª",13,"#ffc6df");
  if(sh.barre&&start>0){ const bf=sh.barre-start; if(bf>=0&&bf<5){ const r=document.createElementNS(ns,"rect"); const strs=sh.f.map((v,i)=>v===sh.barre?i:-1).filter(i=>i>=0); const a=Math.min(...strs), b=Math.max(...strs); r.setAttribute("x",gx+a*sw-8); r.setAttribute("y",gy+bf*fh+fh*.25); r.setAttribute("width",(b-a)*sw+16); r.setAttribute("height",fh*.5); r.setAttribute("rx",fh*.25); r.setAttribute("fill","#ff5fa2"); s.append(r); } }
  sh.f.forEach((v,i)=>{ const x=gx+i*sw; if(v<0) T(x,gy-8,"×",15,"#ff8a8a"); else if(v===0) T(x,gy-8,"○",13,"#c9f2c7"); else { const fy=gy+(v-start)*fh+fh/2; const c=document.createElementNS(ns,"circle"); c.setAttribute("cx",x); c.setAttribute("cy",fy); c.setAttribute("r",sw*.32); c.setAttribute("fill","#ff5fa2"); c.setAttribute("stroke","#fff"); c.setAttribute("stroke-width","1.5"); s.append(c); } });
  ["E","A","D","G","B","E"].forEach((n,i)=>T(gx+i*sw,H-6,n,11,"#b88aa6")); return s; }
function strum(sh,dir){ const a=ac(); const t0=a.currentTime+.02; const idx=[0,1,2,3,4,5]; (dir<0?idx.reverse():idx).forEach((i,k)=>{ const v=sh.f[i]; if(v<0) return; pluck(midiF(TUNE[i]+v),t0+k*.035,2.2,.28); }); }
function chordNotes(root,q){ const iv={"":[0,4,7],"m":[0,3,7],"7":[0,4,7,10],"m7":[0,3,7,10],"maj7":[0,4,7,11],"sus4":[0,5,7],"sus2":[0,2,7],"5":[0,7]}[q]; const r=NOTES.indexOf(root); return iv.map(x=>NOTES[(r+x)%12]); }
function pChords(p){ p.append(el("div","label","nota")); const nr=el("div","chips"); NOTES.forEach(n=>{ const b=el("button",null,n); b.setAttribute("aria-pressed",String(n===chRoot)); b.onclick=()=>{ chRoot=n; render(); }; nr.append(b); }); p.append(nr);
  p.append(el("div","label","tipo")); const qr=el("div","chips"); QUAL.forEach(([q,l])=>{ const b=el("button",null,(q||"maior")===q?`${q} · ${l}`:l); b.textContent=l; b.setAttribute("aria-pressed",String(q===chQ)); b.onclick=()=>{ chQ=q; render(); }; qr.append(b); }); p.append(qr);
  const name=chRoot+chQ; const hd=el("div","chhead"); hd.innerHTML=`<b>${name}</b><small>${NOTES_PT[chRoot]} ${QUAL.find(x=>x[0]===chQ)[1]} · notas: ${chordNotes(chRoot,chQ).join(" – ")}</small>`; p.append(hd);
  const g=el("div","chgrid"); const sh=shapes(chRoot,chQ); if(!sh.length) g.append(el("p","muted","esse tipo não tem desenho pronto pra essa nota ainda")); sh.forEach(x=>{ const c=el("button","chcard"); c.append(diagram(x)); c.append(el("small",null,x.label)); c.onclick=()=>strum(x,1); g.append(c); }); p.append(g);
  p.append(el("p","muted","toca no desenho pra ouvir. ○ = corda solta · × = não toca · a faixa rosa é a pestana (dedo deitado)."));
  p.append(el("div","label","sequências pra começar")); const seqs=[["primeira música","G","D","Em","C"],["sertanejo/pop","C","G","Am","F"],["balada","Am","F","C","G"],["rock clássico","E","A","D","A"],["menor triste","Am","Dm","E7","Am"]];
  seqs.forEach(([n,...cs])=>{ const r=el("div","chseq"); r.append(el("b",null,n)); cs.forEach(c=>{ const x=el("button","chip2",c); x.onclick=()=>{ const m=c.match(/^([A-G]#?)(.*)$/); chRoot=m[1]; chQ=m[2]; render(); setTimeout(()=>{ const s=shapes(chRoot,chQ)[0]; if(s) strum(s,1); },50); }; r.append(x); }); const pl=el("button","chip2","▶"); pl.onclick=()=>{ const a=ac(); cs.forEach((c,i)=>{ const m=c.match(/^([A-G]#?)(.*)$/); const s=shapes(m[1],m[2])[0]; if(s) setTimeout(()=>strum(s,1),i*1100); }); }; r.append(pl); p.append(r); }); }

/* =================== ESCALAS =================== */
const SCALES=[["maior",[0,2,4,5,7,9,11]],["menor natural",[0,2,3,5,7,8,10]],["pentatônica maior",[0,2,4,7,9]],["pentatônica menor",[0,3,5,7,10]],["blues",[0,3,5,6,7,10]],["menor harmônica",[0,2,3,5,7,8,11]],["dórica",[0,2,3,5,7,9,10]]];
let scRoot="A", scI=3;
function pScales(p){ p.append(el("div","label","tônica")); const nr=el("div","chips"); NOTES.forEach(n=>{ const b=el("button",null,n); b.setAttribute("aria-pressed",String(n===scRoot)); b.onclick=()=>{ scRoot=n; render(); }; nr.append(b); }); p.append(nr);
  p.append(el("div","label","escala")); const sr=el("div","chips"); SCALES.forEach(([n],i)=>{ const b=el("button",null,n); b.setAttribute("aria-pressed",String(i===scI)); b.onclick=()=>{ scI=i; render(); }; sr.append(b); }); p.append(sr);
  const r=NOTES.indexOf(scRoot), iv=SCALES[scI][1], set=new Set(iv.map(x=>(r+x)%12)); const hd=el("div","chhead"); p.append(hd); hd.innerHTML=`<b>${scRoot} ${SCALES[scI][0]}</b><small>${iv.map(x=>NOTES[(r+x)%12]).join(" – ")}</small>`;
  const fb=el("div","fboard"); const tbl=el("div","fbt"); for(let s=5;s>=0;s--){ const row=el("div","fbr"); row.append(el("span","fbn",["E","A","D","G","B","e"][s])); for(let f=0;f<=12;f++){ const n=(TUNE[s]+f)%12; const c=el("button","fbc"+(f===0?" open":"")+([3,5,7,9].includes(f)&&s===2?" mk":"")+(f===12&&s===2?" mk2":"")); if(set.has(n)){ const d=el("i",n===r?"root":"",NOTES[n]); c.append(d); } c.onclick=()=>pluck(midiF(TUNE[s]+f),0,1.4,.3); row.append(c); } tbl.append(row); } const nums=el("div","fbr nums"); nums.append(el("span","fbn","")); for(let f=0;f<=12;f++) nums.append(el("span","fbc num",f?String(f):"")); tbl.append(nums); fb.append(tbl); p.append(fb);
  p.append(btn("▶ ouvir a escala","hot block",()=>{ const a=ac(); const base=TUNE[1]+((r-9+12)%12); const seq=iv.concat([12]); seq.forEach((x,i)=>pluck(midiF(base+x),a.currentTime+i*.32,1.2,.3)); }));
  p.append(el("p","muted","as bolinhas rosa forte são a tônica. arrasta pro lado pra ver até a casa 12 e toca nas casas pra ouvir.")); }

/* =================== AFINADOR =================== */
function acf(buf,sr){ let n=buf.length, rms=0; for(let i=0;i<n;i++) rms+=buf[i]*buf[i]; rms=Math.sqrt(rms/n); if(rms<.01) return -1; let r1=0,r2=n-1; const th=.2; for(let i=0;i<n/2;i++) if(Math.abs(buf[i])<th){ r1=i; break; } for(let i=1;i<n/2;i++) if(Math.abs(buf[n-i])<th){ r2=n-i; break; } const b=buf.slice(r1,r2); n=b.length; const c=new Float32Array(n); for(let i=0;i<n;i++) for(let j=0;j<n-i;j++) c[i]+=b[j]*b[j+i]; let d=0; while(d<n-1&&c[d]>c[d+1]) d++; let mx=-1,mp=-1; for(let i=d;i<n;i++) if(c[i]>mx){ mx=c[i]; mp=i; } let T0=mp; const x1=c[T0-1],x2=c[T0],x3=c[T0+1]; const a=(x1+x3-2*x2)/2, bb=(x3-x1)/2; if(a) T0=T0-bb/(2*a); return sr/T0; }
const GUITAR=[["E2",40],["A2",45],["D3",50],["G3",55],["B3",59],["E4",64]];
function pTuner(p){ const wrap=el("div","tuner"); wrap.innerHTML=`<div class="tnote" id="tNote">–</div><div class="tfreq" id="tFreq">toca uma corda</div><div class="tmeter"><div class="tscale"><span>-50</span><span>0</span><span>+50</span></div><i id="tNeedle"></i></div><div class="tmsg" id="tMsg"></div>`; p.append(wrap);
  const gs=el("div","chips"); gs.style.justifyContent="center"; GUITAR.forEach(([n,m])=>{ const b=el("button",null,n); b.onclick=()=>pluck(midiF(m),0,2,.35); gs.append(b); }); p.append(el("div","label","violão/guitarra (afinação padrão) · toca pra ouvir a nota")); p.append(gs);
  const go=btn("🎤 ligar afinador","hot block",async()=>{ if(mic){ stopMic(); go.textContent="🎤 ligar afinador"; return; } mic=await getMic(); if(!mic) return; go.textContent="⏹ desligar"; const buf=new Float32Array(mic.an.fftSize); let sm=null;
    const loop=()=>{ if(!mic) return; mic.an.getFloatTimeDomainData(buf); const f=acf(buf,mic.a.sampleRate); if(f>50&&f<1400){ const m=69+12*Math.log2(f/440); const mr=Math.round(m); let cents=(m-mr)*100; sm=sm==null?cents:sm*.75+cents*.25; const nn=NOTES[(mr%12+12)%12], oc=Math.floor(mr/12)-1;
        $("#tNote").textContent=nn+oc; $("#tFreq").textContent=`${f.toFixed(1)} Hz · ${NOTES_PT[nn]}`; const nd=$("#tNeedle"); nd.style.left=`${50+Math.max(-50,Math.min(50,sm))}%`; const ok=Math.abs(sm)<5; nd.classList.toggle("ok",ok); $("#tNote").classList.toggle("ok",ok); $("#tMsg").textContent=ok?"afinada ✓":sm<0?"aperta um pouquinho (tá grave) ↑":"solta um pouquinho (tá aguda) ↓"; }
      mic.raf=requestAnimationFrame(loop); }; loop(); }); go.style.marginTop="12px"; p.append(go);
  p.append(el("p","muted","funciona pra qualquer instrumento: toca uma nota de cada vez, perto do microfone. o ponteiro no meio e verde = afinado.")); }

/* =================== METRÔNOMO =================== */
let met={bpm:90,beats:4,on:false,next:0,beat:0,timer:null,taps:[]};
function click(t,acc){ const a=ac(); const o=a.createOscillator(), g=a.createGain(); o.frequency.value=acc?1600:1000; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(acc?.5:.3,t+.002); g.gain.exponentialRampToValueAtTime(.0001,t+.05); o.connect(g).connect(a.destination); o.start(t); o.stop(t+.06); }
function metroStart(){ const a=ac(); met.on=true; met.next=a.currentTime+.1; met.beat=0; met.timer=setInterval(()=>{ while(met.next<a.currentTime+.12){ const b=met.beat; click(met.next,b===0); const delay=(met.next-a.currentTime)*1000; setTimeout(()=>flash(b),Math.max(0,delay)); met.next+=60/met.bpm; met.beat=(met.beat+1)%met.beats; } },25); }
function metroStop(){ met.on=false; clearInterval(met.timer); }
function flash(b){ const d=document.querySelectorAll(".mdot"); d.forEach((x,i)=>x.classList.toggle("on",i===b)); const big=$("#mBig"); if(big){ big.classList.remove("pulse"); void big.offsetWidth; big.classList.add("pulse"); } }
function tapTempo(){ const n=performance.now(); met.taps=met.taps.filter(t=>n-t<2500); met.taps.push(n); if(met.taps.length>=2){ const iv=[]; for(let i=1;i<met.taps.length;i++) iv.push(met.taps[i]-met.taps[i-1]); const avg=iv.slice(-8).reduce((a,b)=>a+b,0)/Math.min(8,iv.length); met.bpm=Math.max(30,Math.min(260,Math.round(60000/avg))); const v=$("#mBpm"); if(v) v.textContent=met.bpm; const s=$("#mSl"); if(s) s.value=met.bpm; } }
function pMetro(p){ const big=el("div","mbig"); big.id="mBig"; big.innerHTML=`<b id="mBpm">${met.bpm}</b><small>bpm</small>`; p.append(big);
  const dots=el("div","mdots"); for(let i=0;i<met.beats;i++) dots.append(el("i","mdot"+(i===0?" acc":""))); p.append(dots);
  const sl=el("input"); sl.type="range"; sl.min=30; sl.max=260; sl.value=met.bpm; sl.id="mSl"; sl.className="msl"; sl.oninput=()=>{ met.bpm=+sl.value; $("#mBpm").textContent=met.bpm; }; p.append(sl);
  const r=el("div","row"); r.style.justifyContent="center"; [-5,-1,1,5].forEach(d=>r.append(btn((d>0?"+":"")+d,"sm",()=>{ met.bpm=Math.max(30,Math.min(260,met.bpm+d)); sl.value=met.bpm; $("#mBpm").textContent=met.bpm; }))); p.append(r);
  p.append(el("div","label","compasso")); const cb=el("div","chips"); [2,3,4,6].forEach(n=>{ const b=el("button",null,n+"/4"); b.setAttribute("aria-pressed",String(met.beats===n)); b.onclick=()=>{ met.beats=n; const was=met.on; metroStop(); render(); if(was) metroStart(); }; cb.append(b); }); p.append(cb);
  const go=btn(met.on?"⏹ parar":"▶ começar","hot block",()=>{ if(met.on){ metroStop(); go.textContent="▶ começar"; } else { metroStart(); go.textContent="⏹ parar"; } }); go.style.marginTop="14px"; p.append(go);
  const tap=btn("👆 tap tempo: toca no ritmo","block",tapTempo); tap.style.marginTop="8px"; tap.onpointerdown=e=>{ e.preventDefault(); tapTempo(); }; tap.onclick=null; p.append(tap);
  p.append(el("p","muted","o primeiro tempo do compasso é mais agudo. no tap tempo, toca no botão junto com a música que ele descobre o bpm.")); }

/* =================== DETECTOR DE BPM =================== */
function pBpm(p){ const big=el("div","mbig"); big.innerHTML=`<b id="bRes">–</b><small id="bSub">bpm</small>`; p.append(big); const bar=el("div","tring"); const bi=el("i"); bi.id="bBar"; bar.append(bi); p.append(bar);
  const go=btn("🎤 ouvir a música (12s)","hot block",async()=>{ if(mic) return; mic=await getMic(); if(!mic) return; go.disabled=true; const an=mic.an; an.fftSize=1024; const buf=new Float32Array(an.fftSize); const env=[]; const t0=performance.now(); const hop=11.6;
    mic.iv=setInterval(()=>{ an.getFloatTimeDomainData(buf); let e=0; for(let i=0;i<buf.length;i++) e+=buf[i]*buf[i]; env.push(Math.sqrt(e/buf.length)); const k=(performance.now()-t0)/12000; $("#bBar").style.width=Math.min(100,k*100)+"%"; $("#bSub").textContent="ouvindo…"; if(k>=1){ stopMic(); go.disabled=false; const res=estimate(env,hop); $("#bRes").textContent=res||"?"; $("#bSub").textContent=res?"bpm (aproximado)":"não deu pra ouvir a batida, tenta mais perto"; if(res){ met.bpm=res; } } },hop); });
  go.style.marginTop="12px"; p.append(go); p.append(btn("usar no metrônomo","block",()=>{ tab="metro"; render(); })); p.lastChild.style.marginTop="8px";
  p.append(el("p","muted","põe a música tocando perto do celular. ele escuta as batidas e calcula o andamento. se der o dobro ou a metade do certo, é normal: confere no tap tempo.")); }
function estimate(env,hop){ if(env.length<200) return null; const on=[]; for(let i=1;i<env.length;i++) on.push(Math.max(0,env[i]-env[i-1])); const m=on.reduce((a,b)=>a+b,0)/on.length; const o=on.map(v=>Math.max(0,v-m));
  let best=0,bl=0; for(let bpm=70;bpm<=180;bpm+=.5){ const lag=60000/bpm/hop; let s=0; for(let i=0;i+lag*2<o.length;i++){ const a=o[Math.round(i+lag)]||0, b=o[Math.round(i+lag*2)]||0; s+=o[i]*(a+.5*b); } if(s>best){ best=s; bl=bpm; } } return best>0?Math.round(bl):null; }
})();
