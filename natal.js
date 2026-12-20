/* ======== BELE · música de natal (chiptune): uma por aba, volume e mudo ======== */
(function(){
const NM={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const n=s=>{const m=s.match(/^([A-G])(#|b)?(\d)$/);return 12*(+m[3]+1)+NM[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0)};
const P=(bpm,str,bass)=>({bpm,notes:str.split(/\s+/).filter(Boolean).map(x=>{const[a,b]=x.split(":");return[a==="r"?null:n(a),+b]}),bass});
const SONGS={
 silent:P(66,"G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:3 r:3",["C3",12,"G2",12,"C3",12,"F3",12,"C3",12,"G2",12,"C3",12,"G2",6,"C3",6]),
 jingle:P(150,"E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 r:2",["C3",8,"C3",8,"F3",8,"C3",4,"G2",4]),
 joy:P(110,"C5:1.5 B4:.5 A4:2 G4:1.5 F4:.5 E4:2 D4:2 C4:2 G4:1 A4:1 A4:1.5 B4:.5 B4:1 C5:1 C5:2 C5:1 C5:1 B4:1 A4:1 G4:1.5 G4:.5 F4:1 E4:1 C5:1 C5:1 B4:1 A4:1 G4:1.5 G4:.5 F4:1 E4:1 E4:1 E4:1 E4:1 E4:1 E4:.5 F4:.5 G4:2 r:2",["C3",8,"G2",8,"C3",8,"F3",4,"G2",4]),
 wish:P(132,"D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 r:2",["G2",6,"C3",6,"D3",6,"G2",6]),
 bells:P(170,"A4:.5 G4:.5 A4:.5 E4:.5 A4:.5 G4:.5 A4:.5 E4:.5 A4:.5 G4:.5 A4:.5 E4:.5 A4:.5 G4:.5 A4:.5 E4:.5 C5:.5 B4:.5 C5:.5 G4:.5 C5:.5 B4:.5 C5:.5 G4:.5 C5:.5 B4:.5 C5:.5 G4:.5 C5:.5 B4:.5 C5:.5 G4:.5 A4:.5 G4:.5 A4:.5 E4:.5 A4:.5 G4:.5 A4:.5 E4:.5 A4:.5 G4:.5 A4:.5 E4:.5 A4:.5 G4:.5 A4:.5 E4:.5",["A2",16,"C3",8,"A2",8]),
 faithful:P(96,"G4:1 G4:1 D4:1 G4:1 A4:1 D4:2 D4:1 G4:1 A4:1 B4:1 G4:2 G4:1 r:1 G4:1 A4:1 B4:1 G4:1 A4:1 G4:2 F#4:1 G4:1 D4:2 G4:1 G4:1 G4:1 F#4:1 G4:1 A4:1 G4:2 r:2",["G2",8,"D3",8,"G2",8,"D3",8,"G2",4]),
};
const BYTAB={casa:"silent",chat:"jingle",nos:"joy",espacos:"wish",jogos:"bells",segredo:"faithful"};
let ctx=null,master=null,song=null,timer=0,idx=0,t0=0,cur=null,vol=+(localStorage.getItem("bele:natVol2")||.35),on=localStorage.getItem("bele:natOn")!=="off",started=false;
const hz=m=>440*Math.pow(2,(m-69)/12);
function ensure(){ if(ctx) return true; try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); master=ctx.createGain(); master.gain.value=on?vol:0; master.connect(ctx.destination); return true; }catch(e){ return false; } }
function tone(f,t,d,type,g){ const o=ctx.createOscillator(),e=ctx.createGain(); o.type=type; o.frequency.value=f; e.gain.setValueAtTime(0,t); e.gain.linearRampToValueAtTime(g,t+.015); e.gain.exponentialRampToValueAtTime(.0008,t+Math.max(.06,d)); o.connect(e); e.connect(master); o.start(t); o.stop(t+d+.05); }
function sched(){ if(!song||!ctx) return; const s=SONGS[song],spb=60/s.bpm; while(t0<ctx.currentTime+.4){ const [m,b]=s.notes[idx]; const d=b*spb; if(m!=null){ tone(hz(m),t0,d*.92,"square",.07); tone(hz(m+12),t0,d*.6,"triangle",.03); } t0+=d; idx++; if(idx>=s.notes.length){ idx=0; bt=0; } }
  /* baixo acompanha pelo tempo decorrido */ }
let bt=0;
function bass(){ /* baixo simples: segue o compasso do início da música */ }
function start(k){ if(!ensure()) return; if(cur===k&&timer) return; cur=k; clearInterval(timer); song=k; idx=0; t0=ctx.currentTime+.15; const s=SONGS[k]; /* baixo pré-agendado */ let tb=t0,spb=60/s.bpm; for(let r=0;r<40;r++) for(let i=0;i<s.bass.length;i+=2){ const m=n(s.bass[i]),d=s.bass[i+1]*spb; if(tb>t0+400) break; tone(hz(m),tb,d*.9,"triangle",.09); tb+=d; }
  timer=setInterval(sched,100); sched(); }
function stop(){ clearInterval(timer); timer=0; cur=null; }
function tabSong(){ return BYTAB[(typeof S!=="undefined"&&S.tab)||"casa"]||"silent"; }
function sync(){ if(!started||!on){ return; } if(ctx&&ctx.state==="suspended") ctx.resume(); const k=tabSong(); if(k!==cur){ if(ctx&&master){ const g=master.gain; g.cancelScheduledValues(ctx.currentTime); g.setValueAtTime(g.value,ctx.currentTime); g.linearRampToValueAtTime(0,ctx.currentTime+.25); setTimeout(()=>{ stop(); if(!ensure()) return; start(k); master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0,ctx.currentTime); master.gain.linearRampToValueAtTime(on?vol:0,ctx.currentTime+.4); },280); } else start(k); } }
function apply(){ try{ localStorage.setItem("bele:natVol2",String(vol)); localStorage.setItem("bele:natOn",on?"on":"off"); }catch(e){}
  if(ctx&&master) master.gain.setTargetAtTime(on?vol:0,ctx.currentTime,.05); if(on&&!started) first(); else if(on) sync(); if(!on&&ctx) ctx.suspend&&0; paint(); }
function first(){ started=true; if(!ensure()) return; if(ctx.state==="suspended") ctx.resume(); start(tabSong()); }
/* controle */
let btn,pop;
function paint(){ if(btn) btn.querySelector(".nIc").textContent=on&&vol>0?"🎄":"🔇"; if(pop){ pop.querySelector("#natOn").textContent=on?"♪ ligada":"♪ desligada"; pop.querySelector("#natVol").value=String(Math.round(vol*100)); } }
function mount(){ const sb=document.getElementById("soundBtn"); if(!sb||document.getElementById("natBtn")) return; btn=document.createElement("button"); btn.className="ibtn"; btn.id="natBtn"; btn.type="button"; btn.setAttribute("aria-label","Música de natal"); btn.innerHTML='<span class="nIc" style="font-size:18px;line-height:1">🎄</span>'; sb.parentNode.insertBefore(btn,sb);
  pop=document.createElement("div"); pop.id="natPop"; pop.style.cssText="position:fixed;z-index:9999;display:none;background:#22121b;padding:12px 14px;min-width:200px;box-shadow:0 -3px 0 #ff9ecb,0 3px 0 #4a1a38,-3px 0 0 #ff9ecb,3px 0 0 #4a1a38;color:#ffe6f1;font:800 12px ui-monospace,Menlo,monospace"; pop.innerHTML='<div style="letter-spacing:2px;color:#ff9ecb;font-size:10px;margin-bottom:8px">🎄 MÚSICA DE NATAL</div><button id="natOn" type="button" style="width:100%;padding:9px;background:#ff5fa2;color:#2a0a1c;border:0;font:800 12px ui-monospace,monospace;margin-bottom:10px"></button><div style="display:flex;align-items:center;gap:8px"><span>🔈</span><input id="natVol" type="range" min="0" max="100" style="flex:1;accent-color:#ff5fa2"><span>🔊</span></div><div id="natNm" style="margin-top:8px;font-size:10px;color:#c898b0"></div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px"><button id="natTest" type="button" style="flex:1 1 40%;padding:8px 4px;background:#3a1a2e;color:#ffe6f1;border:0;box-shadow:0 0 0 2px #ff9ecb;font:800 11px ui-monospace,monospace">🔔 testar som</button><button id="natSaf" type="button" style="flex:1 1 100%;padding:8px 4px;background:#3a1a2e;color:#ffe6f1;border:0;box-shadow:0 0 0 2px #ff9ecb;font:800 11px ui-monospace,monospace">🧭 safari</button></div><div id="natMsg" style="margin-top:8px;font-size:10px;line-height:1.5;color:#ffd24a;display:none"></div>'; document.body.append(pop);
  btn.onclick=e=>{ e.stopPropagation(); const r=btn.getBoundingClientRect(); pop.style.top=(r.bottom+10)+"px"; pop.style.right="10px"; pop.style.display=pop.style.display==="none"?"block":"none"; if(!started&&on) first(); const nm={silent:"Noite Feliz",jingle:"Jingle Bells",joy:"Joy to the World",wish:"We Wish You a Merry Christmas",bells:"Carol of the Bells",faithful:"Adeste Fideles"}; pop.querySelector("#natNm").textContent="tocando: "+(nm[cur||tabSong()]||""); };
  const msg=t=>{ const m=pop.querySelector("#natMsg"); m.innerHTML=t; m.style.display="block"; };
  pop.querySelector("#natTest").onclick=()=>{ if(window.BeleAudio) BeleAudio.test(); if(ctx&&ctx.state!=="running") ctx.resume(); if(!started&&on) first(); msg("tocou o bipinho? se não: 1) tira o celular do modo silencioso (botão do lado) 2) sobe o volume 3) fecha e abre o app de novo"); };
  pop.querySelector("#natSaf").onclick=()=>{ const u=location.origin+location.pathname; try{ navigator.clipboard&&navigator.clipboard.writeText(u); }catch(e){} msg("link copiado ✓<br>abre o <b>Safari</b>, cola na barra e vai. lá o app abre como aba normal (com barra), bom pra ajustar.<br><span style='color:#c898b0'>o iPhone não deixa o app abrir o Safari sozinho</span>"); };
  pop.querySelector("#natOn").onclick=()=>{ on=!on; if(!on&&ctx) master.gain.setTargetAtTime(0,ctx.currentTime,.05); apply(); };
  pop.querySelector("#natVol").oninput=e=>{ vol=e.target.value/100; if(vol>0&&!on) on=true; apply(); };
  document.addEventListener("click",e=>{ if(pop.style.display!=="none"&&!pop.contains(e.target)&&e.target!==btn&&!btn.contains(e.target)) pop.style.display="none"; });
  paint(); }
mount();
/* primeiro toque libera o áudio do navegador */
const kick=()=>{ if(on&&!started) first(); };
document.addEventListener("pointerdown",kick,{once:false,passive:true});["touchend","click"].forEach(ev=>document.addEventListener(ev,()=>{ if(on&&!started) first(); else if(ctx&&on&&ctx.state!=="running") ctx.resume(); },{passive:true}));
const _go=window.go; if(typeof _go==="function"){ window.go=function(v){ const r=_go.apply(this,arguments); setTimeout(sync,60); return r; }; try{ go=window.go; }catch(e){} }
})();
