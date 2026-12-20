/* ======== BELE · PULSE · motor de áudio (Web Audio, tudo sintetizado na hora, sem arquivos) ======== */
(function(){
const mf=n=>440*Math.pow(2,(n-69)/12);
const P={
  ctx:null, playing:false, style:"triphop", bpm:70, vol:.7, spatial:true, phones:false, depth:.5, eqLow:0, eqHigh:0,
  beatT0:0, stepI:0, timer:null, bars:0
};
const STY={
  triphop:{ key:[[57,60,64,67],[53,57,60,64],[48,52,55,59],[55,59,62,65]], bass:[33,29,36,31] },
  ambient:{ key:[[57,60,64,66],[53,57,60,64],[50,53,57,60],[52,55,59,62]], bass:[33,29,26,28] },
  rnb:{ key:[[48,51,55,58,62],[44,48,51,55,58],[41,48,51,56,60],[43,47,50,53,56]], bass:[36,32,29,31] },
  rnb2:{ key:[[50,53,57,60],[46,50,53,57],[43,46,50,53],[45,48,52,55]], bass:[38,34,31,33] },
  reggaeton:{ key:[[52,55,59],[48,52,55],[45,48,52],[47,50,54]], bass:[40,36,33,35] },
  seis8:{ key:[[45,48,52,55],[41,45,48,52],[43,47,50,53],[40,44,47,50]], bass:[33,29,31,28] }
};
const BUSES=["triphop","ambient","rnb","rnb2","reggaeton","seis8","aperture"];
const FILE_BPM=64;
let noiseBuf=null, nodes={};
function mkNoise(c){ const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return b; }
function mkIR(c,sec,decay){ const n=c.sampleRate*sec, b=c.createBuffer(2,n,c.sampleRate); for(let ch=0;ch<2;ch++){ const d=b.getChannelData(ch); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay); } return b; }

P.init=function(){
  if(P.ctx){ if(P.ctx.state==="suspended") P.ctx.resume(); return P.ctx; }
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null;
  const c=P.ctx=new AC({latencyHint:"interactive"}); noiseBuf=mkNoise(c);
  const N=nodes;
  N.sum=c.createGain(); N.sum.gain.value=.5;
  N.lo=c.createBiquadFilter(); N.lo.type="lowshelf"; N.lo.frequency.value=160;
  N.hi=c.createBiquadFilter(); N.hi.type="highshelf"; N.hi.frequency.value=5000;
  N.dist=c.createBiquadFilter(); N.dist.type="lowpass"; N.dist.frequency.value=9000; N.dist.Q.value=.3;
  N.pan=c.createStereoPanner?c.createStereoPanner():c.createGain();
  N.panLfo=c.createOscillator(); N.panLfo.frequency.value=.07; N.panAmt=c.createGain(); N.panAmt.gain.value=0;
  if(N.pan.pan){ N.panLfo.connect(N.panAmt); N.panAmt.connect(N.pan.pan); } N.panLfo.start();
  N.dLfo=c.createOscillator(); N.dLfo.frequency.value=.045; N.dAmt=c.createGain(); N.dAmt.gain.value=0; N.dLfo.connect(N.dAmt); N.dAmt.connect(N.dist.frequency); N.dLfo.start();
  N.rev=c.createConvolver(); N.rev.buffer=mkIR(c,2.6,2.6); N.revG=c.createGain(); N.revG.gain.value=.2;
  N.dl=c.createDelay(1); N.dr=c.createDelay(1); N.fbl=c.createGain(); N.fbr=c.createGain(); N.fbl.gain.value=N.fbr.gain.value=.35; N.pw=c.createGain(); N.pw.gain.value=0;
  N.merge=c.createChannelMerger(2);
  N.master=c.createGain(); N.master.gain.value=0;
  N.comp=c.createDynamicsCompressor(); N.comp.threshold.value=-16; N.comp.ratio.value=3.5; N.comp.attack.value=.01; N.comp.release.value=.25;
  N.an=c.createAnalyser(); N.an.fftSize=512; N.an.smoothingTimeConstant=.82;
  N.sum.connect(N.lo); N.lo.connect(N.hi); N.hi.connect(N.dist); N.dist.connect(N.pan);
  N.pan.connect(N.master); N.pan.connect(N.rev); N.rev.connect(N.revG); N.revG.connect(N.master);
  /* ping-pong p/ modo fones */
  N.pan.connect(N.pw); N.pw.connect(N.dl); N.dl.connect(N.fbr); N.fbr.connect(N.dr); N.dr.connect(N.fbl); N.fbl.connect(N.dl); N.dl.delayTime.value=.3; N.dr.delayTime.value=.45;
  N.dl.connect(N.merge,0,0); N.dr.connect(N.merge,0,1); N.merge.connect(N.master);
  N.master.connect(N.comp); N.comp.connect(N.an); N.an.connect(c.destination);
  /* um barramento por ambiente (para a troca sem corte) */
  BUSES.forEach(k=>{ const g=c.createGain(); g.gain.value=0; g.connect(N.sum); N["b_"+k]=g; });
  fileInit(c);
  N.fx=c.createGain(); N.fx.connect(N.sum);
  P.apply(); return c;
};

P.apply=function(){ const c=P.ctx; if(!c) return; const N=nodes, t=c.currentTime;
  N.master.gain.cancelScheduledValues(t); N.master.gain.setTargetAtTime(P.playing?P.vol:0,t,.25);
  N.lo.gain.setTargetAtTime(P.eqLow,t,.1); N.hi.gain.setTargetAtTime(P.eqHigh,t,.1);
  N.revG.gain.setTargetAtTime(.06+P.depth*.5,t,2.6);
  const sp=P.spatial?1:0;
  N.panAmt.gain.setTargetAtTime(sp*(P.phones?.95:.5)*(.4+P.depth*.6),t,2.8);
  N.dAmt.gain.setTargetAtTime(sp*(2000+P.depth*5500),t,3);
  N.pw.gain.setTargetAtTime(P.phones&&P.spatial?.3:0,t,2.6);
  BUSES.forEach(k=>nodes["b_"+k].gain.setTargetAtTime(k===P.style&&P.playing?1:0,t,1.4));
  const a=P.fileEl; if(a){ a.playbackRate=Math.max(.6,Math.min(1.5,P.bpm/FILE_BPM)); if(P.style==="aperture"&&P.playing){ if(a.paused){ const pr=a.play(); if(pr&&pr.catch) pr.catch(()=>{}); } } else if(!a.paused){ clearTimeout(P.fp); P.fp=setTimeout(()=>{ if(!(P.style==="aperture"&&P.playing)) a.pause(); },1800); } } };
function fileInit(c){ if(P.fileEl) return; const a=new Audio("musicas/aperture.mp3"); a.loop=true; a.preload="auto"; a.setAttribute("playsinline",""); try{ a.preservesPitch=true; a.webkitPreservesPitch=true; }catch(e){} P.fileEl=a; try{ c.createMediaElementSource(a).connect(nodes.b_aperture); }catch(e){} }

/* ------- instrumentos ------- */
function env(g,t,a,d,pk,end){ g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(pk,t+a); g.gain.exponentialRampToValueAtTime(Math.max(.0001,end||.0002),t+a+d); }
function bus(){ return nodes["b_"+P.style]; }
function kick(t,v,deep){ const c=P.ctx,o=c.createOscillator(),g=c.createGain(); o.frequency.setValueAtTime(deep?95:130,t); o.frequency.exponentialRampToValueAtTime(40,t+.14); env(g,t,.003,deep?.5:.32,v); o.connect(g); g.connect(bus()); o.start(t); o.stop(t+.7); }
function snare(t,v,soft){ const c=P.ctx,n=c.createBufferSource(); n.buffer=noiseBuf; n.playbackRate.value=1; const f=c.createBiquadFilter(); f.type="bandpass"; f.frequency.value=soft?1500:2100; f.Q.value=.7; const g=c.createGain(); env(g,t,.002,soft?.2:.14,v); n.connect(f); f.connect(g); g.connect(bus()); n.start(t,Math.random()); n.stop(t+.3);
  const o=c.createOscillator(),og=c.createGain(); o.frequency.value=185; env(og,t,.002,.09,v*.5); o.connect(og); og.connect(bus()); o.start(t); o.stop(t+.15); }
function hat(t,v){ const c=P.ctx,n=c.createBufferSource(); n.buffer=noiseBuf; const f=c.createBiquadFilter(); f.type="highpass"; f.frequency.value=7500; const g=c.createGain(); env(g,t,.001,.045,v); n.connect(f); f.connect(g); g.connect(bus()); n.start(t,Math.random()); n.stop(t+.1); }
function sub(t,m,dur,v,glide){ const c=P.ctx,o=c.createOscillator(),g=c.createGain(); o.type="sine"; const f=mf(m); o.frequency.setValueAtTime(glide?f*1.5:f,t); if(glide) o.frequency.exponentialRampToValueAtTime(f,t+.09);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.02); g.gain.setTargetAtTime(0,t+dur*.6,dur*.18); o.connect(g); g.connect(bus()); o.start(t); o.stop(t+dur+.6); }
function pad(t,notes,dur,v,bright){ const c=P.ctx; const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.Q.value=.8; lp.frequency.setValueAtTime(400,t); lp.frequency.linearRampToValueAtTime(bright||1100,t+dur*.5); lp.frequency.linearRampToValueAtTime(500,t+dur);
  const g=c.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+dur*.35); g.gain.linearRampToValueAtTime(0,t+dur+.6); lp.connect(g); g.connect(bus());
  notes.forEach((m,i)=>{ [-6,6].forEach(dt=>{ const o=c.createOscillator(); o.type=i%2?"sawtooth":"triangle"; o.frequency.value=mf(m); o.detune.value=dt; const og=c.createGain(); og.gain.value=.16; o.connect(og); og.connect(lp); o.start(t); o.stop(t+dur+.8); }); }); }
function epiano(t,m,dur,v){ const c=P.ctx,f=mf(m),o=c.createOscillator(),mo=c.createOscillator(),mg=c.createGain(),g=c.createGain(); o.frequency.value=f; mo.frequency.value=f*2; mg.gain.setValueAtTime(f*1.6,t); mg.gain.exponentialRampToValueAtTime(f*.1,t+dur*.6); mo.connect(mg); mg.connect(o.frequency);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.006); g.gain.exponentialRampToValueAtTime(.0002,t+dur); o.connect(g); g.connect(bus()); o.start(t); mo.start(t); o.stop(t+dur+.1); mo.stop(t+dur+.1); }
function bell(t,m,v){ const c=P.ctx; [1,2.76,5.4].forEach((r,i)=>{ const o=c.createOscillator(),g=c.createGain(); o.frequency.value=mf(m)*r; env(g,t,.004,2.8/(i+1),v/(i+1.6)); o.connect(g); g.connect(bus()); o.start(t); o.stop(t+3); }); }
function crackle(t){ const c=P.ctx,n=c.createBufferSource(); n.buffer=noiseBuf; const f=c.createBiquadFilter(); f.type="bandpass"; f.frequency.value=3000+Math.random()*3000; const g=c.createGain(); env(g,t,.001,.012,.05+Math.random()*.05); n.connect(f); f.connect(g); g.connect(bus()); n.start(t,Math.random()); n.stop(t+.04); }

/* ------- sequenciador ------- */
function chordAt(bar,per){ const s=STY[P.style]; const i=Math.floor(bar/per)%4; return {ch:s.key[i],bs:s.bass[i],first:bar%per===0}; }
function step(t,i){ const st=P.style, bar=Math.floor(i/16), s16=i%16, bd=60/P.bpm, sd=bd/4, sw=(s16%2?sd*.14:0);
  if(st==="triphop"){ const {ch,bs,first}=chordAt(bar,2);
    if(s16===0&&first) pad(t,ch,sd*32,.5,1000); if(s16===0&&bar%8===0) crackle(t);
    if(s16===0||s16===10) kick(t,.95,true); if(s16===4||s16===12) snare(t,.5,true);
    if(s16%2===0) hat(t+sw,s16%4===0?.07:.04); if(s16===0||s16===10) sub(t,bs,bd*1.8,.55,false);
    if(Math.random()<.12) crackle(t+Math.random()*sd);
    if(s16===14&&bar%4===3) epiano(t,ch[3]+12,bd*1.5,.07); }
  else if(st==="ambient"){ const {ch,bs,first}=chordAt(bar,4);
    if(s16===0&&first){ pad(t,ch,sd*64,.62,1500); sub(t,bs,sd*60,.4,false); }
    if(s16===0&&bar%2===0) kick(t,.22,true);
    if(s16%4===0&&Math.random()<.22) bell(t,ch[Math.floor(Math.random()*ch.length)]+24,.1); }
  else if(st==="rnb2"){ const {ch,bs,first}=chordAt(bar,2);
    if(s16===0&&first) pad(t,ch.slice(0,3),sd*32,.3,800);
    if(s16===0||s16===10) kick(t,.7,true); if(s16===8) snare(t,.4,true);
    if(s16%4===2) hat(t+sw,.03); if(s16===0||s16===10) sub(t,bs,bd*1.8,.5,false);
    if(s16===0) ch.forEach((m,k)=>epiano(t+k*.02,m+12,bd*2.4,.07)); if(s16===6||s16===14) epiano(t,ch[(s16>>3)+1]+12,bd,.055); }
  else if(st==="reggaeton"){ const {ch,bs,first}=chordAt(bar,2);
    if(s16===0&&first) pad(t,ch,sd*32,.24,900);
    if(s16%4===0) kick(t,.8,true); if(s16===3||s16===6||s16===11||s16===14) snare(t,.42,true);
    if(s16%2===0) hat(t+sw,.035); if(s16===0||s16===6||s16===10) sub(t,bs,bd*1.4,.6,true);
    if(s16===8||s16===14) epiano(t,ch[s16===8?1:2]+12,bd*.8,.06); }
  else if(st==="seis8"){ const b12=Math.floor(i/12), s=i%12, k=Math.floor(b12/2)%4, sy=STY.seis8, ch=sy.key[k], bs=sy.bass[k];
    if(s===0&&b12%2===0) pad(t,ch.slice(0,3),sd*24,.3,900);
    if(s===0) kick(t,.75,true); if(s===6) snare(t,.38,true);
    if(s%2===0) hat(t+(s%4===2?sd*.12:0),s%6===0?.05:.03);
    if(s===0||s===6) sub(t,bs,bd*2,.55,false);
    if(s%2===0) epiano(t,ch[(s/2)%ch.length]+12,bd*1.2,s===0?.085:.05); }
  else if(st==="rnb"){ const {ch,bs,first}=chordAt(bar,2);
    if(s16===0&&first) pad(t,ch.slice(0,3),sd*32,.28,900);
    if(s16===0||s16===7||s16===10) kick(t,.9,true); if(s16===4||s16===12) snare(t,.55,false);
    if(s16%2===0) hat(t+sw,.045); if(s16%4===3) hat(t+sw,.03);
    if(s16===0||s16===10) sub(t,bs,bd*1.6,.6,true);
    if(s16===0) ch.forEach((m,k)=>epiano(t+k*.012,m+12,bd*2.2,.09)); if(s16===6) epiano(t,ch[2]+12,bd,.07); if(s16===10) epiano(t,ch[3]+12,bd*1.4,.07); } }
function tick(){ const c=P.ctx; if(!c||!P.playing) return; const sd=60/P.bpm/4;
  while(P.beatT0+P.stepI*sd < c.currentTime+.14){ const t=P.beatT0+P.stepI*sd; if(t>=c.currentTime-.02) step(Math.max(t,c.currentTime),P.stepI); P.stepI++; } }

/* ------- controle público ------- */
P.start=function(){ const c=P.init(); if(!c) return false; if(P.playing) return true; P.playing=true; P.beatT0=c.currentTime+.1; P.stepI=0; clearInterval(P.timer); P.timer=setInterval(tick,25); P.apply(); return true; };
P.stop=function(){ if(!P.ctx) return; P.playing=false; clearInterval(P.timer); P.apply(); };
P.pause=function(){ if(!P.ctx||!P.playing) return; P.paused=true; P.playing=false; clearInterval(P.timer); P.pauseAt=P.ctx.currentTime; P.apply(); };
P.resume=function(){ if(!P.ctx||!P.paused) return; P.paused=false; const gap=P.ctx.currentTime-P.pauseAt; P.beatT0+=gap; P.playing=true; P.timer=setInterval(tick,25); P.apply(); };
function setBpm(nb){ const c=P.ctx; if(c&&P.playing){ const now=c.currentTime, b=(now-P.beatT0)/(60/P.bpm); P.beatT0=now-b*(60/nb); P.stepI=Math.ceil(b*4); } P.bpm=nb; if(P.fileEl) P.fileEl.playbackRate=Math.max(.6,Math.min(1.5,nb/FILE_BPM)); }
function glide(){ if(P.gl) return; P.gl=setInterval(()=>{ if(!P.ctx||!P.playing){ clearInterval(P.gl); P.gl=0; P.bpm=P.tgt; return; } const d=P.tgt-P.bpm; if(Math.abs(d)<.3){ setBpm(P.tgt); clearInterval(P.gl); P.gl=0; if(P.afterGlide) P.afterGlide(); return; } setBpm(P.bpm+Math.max(-.9,Math.min(.9,d))); },100); }
P.set=function(o){ if(!o) return; const c=P.ctx;
  if(o.bpm!=null){ const nb=Math.max(60,Math.min(90,o.bpm)); if(P.tgt==null) P.tgt=P.bpm; if(nb!==P.tgt){ P.tgt=nb; if(c&&P.playing) glide(); else P.bpm=nb; } }
  ["vol","spatial","phones","depth","eqLow","eqHigh"].forEach(k=>{ if(o[k]!=null) P[k]=o[k]; });
  if(o.style&&o.style!==P.style){ P.style=o.style; }
  P.apply(); };
P.level=function(){ if(!P.ctx) return 0; const d=new Uint8Array(nodes.an.fftSize); nodes.an.getByteTimeDomainData(d); let s=0; for(let i=0;i<d.length;i++){ const v=(d[i]-128)/128; s+=v*v; } return Math.min(1,Math.sqrt(s/d.length)*3.2); };
P.phase=function(){ const c=P.ctx; if(!c||!P.playing) return 0; const b=(c.currentTime-P.beatT0)/(60/P.bpm); return ((b%1)+1)%1; };
P.beatPos=function(){ const c=P.ctx; if(!c) return 0; return (c.currentTime-P.beatT0)/(60/P.bpm); };
/* alinha a batida com um instante comum (epoch ms) para os dois celulares baterem juntos */
P.alignTo=function(refEpochMs,offsetMs){ const c=P.ctx; if(!c||P.gl) return; const fa=P.fileEl; if(P.style==="aperture"&&fa&&fa.duration&&!fa.paused){ const pos=(((Date.now()+(offsetMs||0)-refEpochMs)/1000)*fa.playbackRate)%fa.duration; if(Math.abs(fa.currentTime-pos)>.45){ try{ fa.currentTime=pos; }catch(e){} } } const bd=60/P.bpm, el=(Date.now()+(offsetMs||0)-refEpochMs)/1000; const ph=((el/bd)%1+1)%1; const now=c.currentTime; P.beatT0=now-ph*bd; P.stepI=Math.ceil((now-P.beatT0)/(bd/4)); };
window.PulseAudio=P;
})();
