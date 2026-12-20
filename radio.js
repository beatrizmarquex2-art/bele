/* ======== BELE · rádio: estações tocando sem parar (geradas na hora, nada de música de ninguém) + som ambiente junto ======== */
(function(){
const BT_CH={C:[0,4,7],Cmaj7:[0,4,7,11],Dm:[2,5,9],Dm7:[2,5,9,12],Em:[4,7,11],Em7:[4,7,11,14],F:[5,9,12],Fmaj7:[5,9,12,16],G:[7,11,14],G7:[7,11,14,17],Am:[9,12,16],Am7:[9,12,16,19],E:[4,8,11],A:[9,13,16],Bb:[10,14,17],D:[2,6,9]};
function btNoise(c){if(!c._btN){const b=c.createBuffer(1,c.sampleRate*1.5,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;c._btN=b}return c._btN}
function btEnv(c,t,a,d,peak,dest){const g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);g.connect(dest);return g}
function btOsc(c,t,type,f,dur,dest,f2){const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur);o.connect(dest);o.start(t);o.stop(t+dur+.05);return o}
function btNz(c,t,dur,dest,ft,fq,q){const s=c.createBufferSource();s.buffer=btNoise(c);const f=c.createBiquadFilter();f.type=ft;f.frequency.value=fq;if(q) f.Q.value=q;s.connect(f);f.connect(dest);s.start(t,Math.random()*.8);s.stop(t+dur+.05)}
const BT_MID=n=>440*Math.pow(2,(n-69)/12);
function btPlay(c,dest,id,t,chord,vel){vel=vel||1;const root=48;const ch=(BT_CH[chord]||BT_CH.C);
  switch(id){
  case 'kick':{const g=btEnv(c,t,.002,.42,1.1*vel,dest);btOsc(c,t,'sine',150,.45,g,40);const g2=btEnv(c,t,.001,.03,.4*vel,dest);btNz(c,t,.03,g2,'lowpass',3000);break}
  case 'snare':{const g=btEnv(c,t,.001,.2,.55*vel,dest);btNz(c,t,.22,g,'bandpass',1900,.8);const g2=btEnv(c,t,.001,.1,.35*vel,dest);btOsc(c,t,'triangle',220,.12,g2,170);break}
  case 'clap':{[0,.012,.024].forEach(o=>{const g=btEnv(c,t+o,.001,.09,.45*vel,dest);btNz(c,t+o,.1,g,'bandpass',1400,1.2)});const g=btEnv(c,t+.03,.001,.25,.2*vel,dest);btNz(c,t+.03,.26,g,'bandpass',1200,.9);break}
  case 'rim':{const g=btEnv(c,t,.001,.05,.5*vel,dest);btOsc(c,t,'square',1700,.05,g);btNz(c,t,.03,g,'highpass',3000);break}
  case 'hat':{const g=btEnv(c,t,.001,.05,.22*vel,dest);btNz(c,t,.06,g,'highpass',8000);break}
  case 'ohat':{const g=btEnv(c,t,.002,.32,.2*vel,dest);btNz(c,t,.34,g,'highpass',7000);break}
  case 'shaker':{const g=btEnv(c,t,.01,.06,.16*vel,dest);btNz(c,t,.08,g,'bandpass',6500,1.5);break}
  case 'crash':{const g=btEnv(c,t,.003,1.4,.22*vel,dest);btNz(c,t,1.5,g,'highpass',5000);break}
  case 'tom1':{const g=btEnv(c,t,.002,.3,.7*vel,dest);btOsc(c,t,'sine',260,.32,g,170);break}
  case 'tom2':{const g=btEnv(c,t,.002,.4,.75*vel,dest);btOsc(c,t,'sine',150,.42,g,95);break}
  case 'perc':{const g=btEnv(c,t,.001,.18,.25*vel,dest);btOsc(c,t,'square',800,.2,g);btOsc(c,t,'square',540,.2,g);break}
  case 'snap':{const g=btEnv(c,t,.001,.04,.6*vel,dest);btNz(c,t,.05,g,'bandpass',2600,2);break}
  case 'bass':{const f=BT_MID(root-12+ch[0]);const g=btEnv(c,t,.005,.5,.6*vel,dest);const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=600;lp.connect(g);btOsc(c,t,'sawtooth',f,.55,lp);btOsc(c,t,'sine',f/2,.55,g);break}
  case 'keys':{ch.forEach((n,i)=>{const f=BT_MID(root+12+n);const g=btEnv(c,t+i*.008,.008,1.1,.16*vel,dest);btOsc(c,t+i*.008,'sine',f,1.2,g);const g2=btEnv(c,t+i*.008,.002,.25,.06*vel,dest);btOsc(c,t+i*.008,'triangle',f*2,.3,g2)});break}
  case 'gtr':{const notes=ch.concat([ch[0]+12]);notes.forEach((n,i)=>{const f=BT_MID(root+n+(i<2?0:0));const tt=t+i*.018;const g=btEnv(c,tt,.002,.9,.14*vel,dest);const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(3200,tt);lp.frequency.exponentialRampToValueAtTime(700,tt+.6);lp.connect(g);btOsc(c,tt,'sawtooth',f,.95,lp);btOsc(c,tt,'triangle',f*2,.4,g)});break}
  case 'vox':{const f=BT_MID(root+12+ch[0]);const g=btEnv(c,t,.08,.9,.14*vel,dest);const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=4;bp.connect(g);const bp2=c.createBiquadFilter();bp2.type='bandpass';bp2.frequency.value=1300;bp2.Q.value=5;bp2.connect(g);[f,f*1.005].forEach(ff=>{btOsc(c,t,'sawtooth',ff,1,bp);btOsc(c,t,'sawtooth',ff,1,bp2)});break}}}
function btChain(c,lofi,vol){const out=c.createGain();out.gain.value=vol==null?.85:vol;const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;out.connect(comp);let last=comp;
  if(lofi){const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3600;const sat=c.createWaveShaper();const cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cv[i]=Math.tanh(x*1.6)}sat.curve=cv;comp.connect(sat);sat.connect(lp);last=lp}
  last.connect(c.destination);return out}
function btCrackle(c,t,dur,dest){const g=c.createGain();g.gain.value=.05;g.connect(dest);const n=Math.floor(dur*14);for(let i=0;i<n;i++){const tt=t+Math.random()*dur;const gg=btEnv(c,tt,.0005,.008,.4+Math.random()*.5,g);btNz(c,tt,.01,gg,'highpass',2000)}const s=c.createBufferSource();s.buffer=btNoise(c);s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1200;const hg=c.createGain();hg.gain.value=.012;s.connect(f);f.connect(hg);hg.connect(dest);s.start(t);s.stop(t+dur)}
function btStepTime(B,i){const spb=60/B.bpm/4;return i*spb+(i%2?spb*B.swing:0)}
Object.assign(BT_CH,{Gm7:[7,10,14,17],C7:[0,4,7,10],Fmaj7b:[5,9,12,16],Bbmaj7:[10,14,17,21],Ebmaj7:[3,7,10,14],A7:[9,13,16,19],D7:[2,6,9,12],E7:[4,8,11,14],Bm7:[11,14,18,21],Fm7:[5,8,12,15],Abmaj7:[8,12,15,19],Db:[1,5,8],Cm7:[0,3,7,10]});
const {S,$,el,toast}=window.B;
const P=(arr)=>arr.reduce((o,[id,st])=>{o[id]=st;return o},{});
const ST=[
 {id:'lofi',n:'lofi pra estudar',ic:'📚',d:'batida macia, piano elétrico e chiado de vinil',bpm:[74,84],sw:.18,lofi:true,prog:[['Fmaj7','Em7','Dm7','Cmaj7'],['Am7','Dm7','Gm7','C7'],['Ebmaj7','Dm7','Cm7','Bbmaj7'],['Dm7','G7','Cmaj7','Am7'],['Fmaj7','Fm7','Cmaj7','A7']],
   pats:[P([['kick',[0,7,10]],['snare',[4,12]],['hat',[0,2,4,6,8,10,12,14]],['keys',[0]],['bass',[0,10]]]),P([['kick',[0,3,8]],['snare',[4,12]],['hat',[0,2,4,6,8,10,12,14]],['ohat',[14]],['keys',[0,8]],['bass',[0,3,8]]])]},
 {id:'chuva',n:'lofi com chuva',ic:'🌧️',d:'o mesmo lofi, com chuva na janela',bpm:[70,78],sw:.2,lofi:true,amb:'chuva',prog:[['Cmaj7','Am7','Fmaj7','G7'],['Dm7','Em7','Fmaj7','Em7'],['Abmaj7','Gm7','Fm7','Ebmaj7']],
   pats:[P([['kick',[0,10]],['snare',[4,12]],['hat',[0,4,8,12]],['shaker',[2,6,10,14]],['keys',[0]],['bass',[0,8]]])]},
 {id:'boombap',n:'boom bap',ic:'🎧',d:'batida de rap antigo, grave e caixa seca',bpm:[86,94],sw:.12,lofi:true,prog:[['Am7','Dm7','G7','Cmaj7'],['Em7','A7','Dm7','G7'],['Cm7','Fm7','Gm7','Cm7']],
   pats:[P([['kick',[0,3,8,10]],['snare',[4,12]],['hat',[0,2,4,6,8,10,12,14]],['ohat',[14]],['bass',[0,3,8]],['keys',[0]]])]},
 {id:'bossa',n:'bossa na varanda',ic:'🌴',d:'violão de bossa, aro e shaker',bpm:[116,128],sw:.04,lofi:false,prog:[['Dm7','G7','Cmaj7','A7'],['Am7','D7','Gm7','C7'],['Fmaj7','Bbmaj7','Em7','A7']],
   pats:[P([['kick',[0,6,8,14]],['rim',[0,3,6,10,12]],['shaker',[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]],['gtr',[0,3,6,10,12]],['bass',[0,6,8,14]]])]},
 {id:'piano',n:'piano calmo',ic:'🎹',d:'só acordes longos, pra respirar e dormir',bpm:[60,66],sw:0,lofi:true,prog:[['Cmaj7','Am7','Fmaj7','G7'],['Fmaj7','Em7','Dm7','Cmaj7'],['Ebmaj7','Cm7','Abmaj7','Bbmaj7']],
   pats:[P([['keys',[0,8]],['bass',[0]]])]},
 {id:'pop',n:'pop animado',ic:'✨',d:'pra arrumar a casa dançando',bpm:[108,118],sw:0,lofi:false,prog:[['C','G','Am','F'],['F','C','G','Am'],['Am','F','C','G']],
   pats:[P([['kick',[0,4,8,12]],['clap',[4,12]],['hat',[2,6,10,14]],['gtr',[0,8]],['bass',[0,6,8,14]]])]},
 {id:'funk',n:'groove',ic:'🕺',d:'guitarrinha e baixo suingados',bpm:[96,104],sw:.08,lofi:false,prog:[['Em7','A7','Em7','A7'],['Dm7','G7','Dm7','G7']],
   pats:[P([['kick',[0,6,10]],['snare',[4,12]],['hat',[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]],['perc',[3,11]],['gtr',[2,6,10,14]],['bass',[0,3,6,10]]])]}];
const R={st:null,buf:null,next:null,busy:false,n:0};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function mb32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hs(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
/* a faixa k de uma estação com uma semente é sempre a mesma nos dois celulares (bpm, acordes, batida, duração) */
function meta(stn,seed,k){ const r=mb32(hs(stn.id+':'+seed+':'+k)); const bpm=Math.round(stn.bpm[0]+r()*(stn.bpm[1]-stn.bpm[0])); const prog=stn.prog[Math.floor(r()*stn.prog.length)]; const pat=stn.pats[Math.floor(r()*stn.pats.length)]; const bar=60/bpm*4; const bars=Math.max(8,Math.round(26/bar/4)*4); return {bpm,prog,pat,bar,bars,dur:bars*bar,k}; }
async function renderTrack(stn,m){ const SR=22050; m=m||meta(stn,Math.random(),0); const {bpm,prog,pat,bar,bars,dur}=m; const B={bpm,swing:stn.sw};
  const oc=new OfflineAudioContext(1,Math.ceil(dur*SR),SR); const bus=btChain(oc,stn.lofi,.8);
  for(let b=0;b<bars;b++){ const ch=prog[b%4]; const fill=b%8===7; for(let st=0;st<16;st++){ const t=b*bar+btStepTime(B,st); Object.entries(pat).forEach(([id,steps])=>{ let on=steps.includes(st); if(fill&&id==='snare'&&st>=12) on=st%2===0; if(b===0&&['snare','clap'].includes(id)&&st<4) on=false; if(on) btPlay(oc,bus,id,t,ch,st%4===0?1:.8); }); } }
  const buf=await oc.startRendering(); const a=buf.getChannelData(0); const F=Math.floor(SR*.25); for(let i=0;i<F;i++){ a[i]*=i/F; a[a.length-1-i]*=i/F; } if(stn.lofi){ for(let i=0;i<a.length;i++){ if(Math.random()<.0009) a[i]+=(Math.random()*2-1)*.06; a[i]+=(Math.random()*2-1)*.004; } } let pk=0; for(let i=0;i<a.length;i++) pk=Math.max(pk,Math.abs(a[i])); if(pk>0) for(let i=0;i<a.length;i++) a[i]*=.9/pk;
  return {a,sr:SR,info:bpm+' bpm · '+prog.join(' ')}; }
async function play(id){ const stn=ST.find(s=>s.id===id); if(!stn) return; if(window.BeleAmb&&window.BeleAmb.unlock) window.BeleAmb.unlock(); R.sync=null; R.st=stn; R.n++; const my=R.n; paint('preparando a música… (uns segundinhos)'); try{ const tr=await renderTrack(stn); if(my!==R.n) return; R.buf=tr; if(stn.amb&&window.BeleAmb&&!window.BeleAmb.P.on[stn.amb]){ window.BeleAmb.P.on[stn.amb]=true; } window.BeleAmb.apply(); paint(); prep(); }catch(e){ toast('Esse celular não conseguiu gerar a música 😕'); R.st=null; paint(); } }
async function prep(){ if(!R.st) return; const my=R.n; try{ const tr=await renderTrack(R.st); if(my===R.n) R.next=tr; }catch(e){} }
function stop(){ R.sync=null; R.st=null; R.buf=null; R.next=null; R.n++; window.BeleAmb.apply(); paint(); }
function onEnd(){ if(!R.st) return; if(R.sync){ const s=R.sync; const L=locate(R.st,s.seed,s.t0); if(R.next&&R.next.k===L.k){ R.buf=R.next; R.next=null; R.buf.off=L.off; R.buf.offAt=Date.now(); R.k=L.k; window.BeleAmb.apply(true); paint(); prepSync(); } else { R.sync=null; playSynced(s.id,s.seed,s.t0); } return; } if(R.next){ R.buf=R.next; R.next=null; window.BeleAmb.apply(true); paint(); prep(); } else { window.BeleAmb.apply(true); } }
function skip(){ if(!R.st) return; if(R.sync){ toast('tá tocando junto na jam, troca por lá 🎧'); return; } if(R.next){ onEnd(); } else play(R.st.id); }
/* ---------- tocar junto (jam) ---------- */
function locate(stn,seed,t0){ let e=Math.max(0,(Date.now()-t0)/1000); let k=0; for(;;){ const m=meta(stn,seed,k); if(e<m.dur||k>4000) return {k,off:Math.min(e,Math.max(0,m.dur-.3)),m}; e-=m.dur; k++; } }
async function prepSync(){ const s=R.sync; if(!s||!R.st) return; const my=R.n; try{ const m=meta(R.st,s.seed,R.k+1); const tr=await renderTrack(R.st,m); if(my===R.n&&R.sync===s){ tr.k=m.k; R.next=tr; } }catch(e){} }
async function playSynced(id,seed,t0){ const stn=ST.find(s=>s.id===id); if(!stn) return; const key=id+':'+seed+':'+t0; if(R.sync&&R.sync.key===key&&R.st) return;
  if(window.BeleAmb&&window.BeleAmb.unlock) window.BeleAmb.unlock();
  const s={key,id,seed,t0}; R.sync=s; R.st=stn; R.n++; const my=R.n; R.next=null; paint('entrando na mesma música…');
  try{ let L=locate(stn,seed,t0), tr=null; for(let i=0;i<3;i++){ tr=await renderTrack(stn,L.m); if(my!==R.n) return; const L2=locate(stn,seed,t0); if(L2.k===L.k){ L=L2; break; } L=L2; tr=null; }
    if(!tr){ tr=await renderTrack(stn,L.m); if(my!==R.n) return; L=locate(stn,seed,t0); }
    tr.k=L.k; tr.off=L.off; tr.offAt=Date.now(); R.k=L.k; R.buf=tr; if(stn.amb&&window.BeleAmb&&!window.BeleAmb.P.on[stn.amb]){ window.BeleAmb.P.on[stn.amb]=true; } window.BeleAmb.apply(true); paint(); prepSync();
  }catch(e){ toast('Esse celular não conseguiu gerar a música 😕'); R.sync=null; R.st=null; paint(); } }
function stopSynced(){ if(R.sync) stop(); }
window.BeleRadio={get buf(){ return R.buf; },onEnd,R,playSynced,stopSynced,stations:ST.map(s=>({id:s.id,n:s.n,ic:s.ic,d:s.d})),syncKey:()=>R.sync&&R.sync.key};
/* ---------- tela ---------- */
function paint(msg){ const b=$("#radio-now"); if(!b) return; const on=!!R.st; b.innerHTML='<div class="rnow'+(on?' on':'')+'"><div class="req">'+[0,1,2,3,4].map(i=>'<i style="animation-delay:'+(i*.13)+'s"></i>').join('')+'</div><div class="rti"><b>'+(on?R.st.ic+' '+R.st.n:'nada tocando')+'</b><small>'+(msg||(on&&R.buf?R.buf.info+(R.sync?' · junto na jam 🎧':''):'escolhe uma estação ou um som ambiente'))+'</small></div></div>'
  +'<div class="row rctl"><button class="btn'+(on?'':' primary')+'" id="rPlay">'+(on?'⏸ parar':'▶ tocar')+'</button><button class="btn" id="rNext"'+(on?'':' disabled')+'>⏭ outra</button></div>';
  $("#rPlay").onclick=()=>{ if(R.st) stop(); else play((ST.find(s=>s.id===(localStorage.getItem('bele_radio')||''))||ST[0]).id); }; $("#rNext").onclick=skip;
  document.querySelectorAll('.rst').forEach(x=>x.classList.toggle('on',!!R.st&&x.dataset.id===R.st.id)); }
function renderView(){ const box=$("#radio-body"); if(!box) return; box.innerHTML='<div id="radio-now"></div><div class="label">estações</div><div class="rgrid">'+ST.map(s=>'<button class="rst" data-id="'+s.id+'"><span>'+s.ic+'</span><b>'+s.n+'</b><small>'+s.d+'</small></button>').join('')+'</div><div class="label">som ambiente <small>(mistura com a estação ou toca sozinho)</small></div><div id="ambBody"></div><p class="muted" style="font-size:13px;margin-top:10px">as músicas são criadas na hora pelo próprio BeLe, sem copiar música de ninguém. cada vez sai uma versão diferente.</p>';
  box.querySelectorAll('.rst').forEach(b=>b.onclick=()=>{ try{ localStorage.setItem('bele_radio',b.dataset.id); }catch(e){} play(b.dataset.id); }); paint(); window.BeleAmb.render(); }
window.B.LOADERS.radio=renderView;
const _go=go; go=function(v){ _go(v); if(v==="radio"&&window.B.loaded.radio) renderView(); }; window.B.go=go;
PARENT.radio="casa";
})();
/* ---------- rádio · só pra mim: link do youtube ou música do celular (solo, não sincroniza) ---------- */
(function(){
const $=window.B.$, toast=window.B.toast;
let yp=null, au=null, cur=null, ytReady=null;
const vid=u=>{ u=(u||"").trim(); const m=u.match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/); return m?m[1]:(/^[A-Za-z0-9_-]{11}$/.test(u)?u:null); };
function loadYT(){ if(window.YT&&window.YT.Player) return Promise.resolve(); if(ytReady) return ytReady; ytReady=new Promise(res=>{ if(!document.querySelector('script[src*="youtube.com/iframe_api"]')){ const s=document.createElement('script'); s.src='https://www.youtube.com/iframe_api'; document.head.appendChild(s); } const t=setInterval(()=>{ if(window.YT&&window.YT.Player){ clearInterval(t); res(); } },200); }); return ytReady; }
function host(){ let h=document.getElementById('soloYTg'); if(!h){ h=document.createElement('div'); h.style.cssText='position:fixed;left:-9999px;top:0;width:96px;height:54px'; const i=document.createElement('div'); i.id='soloYTg'; h.appendChild(i); document.body.appendChild(h); return i; } return h; }
const keep=()=>localStorage.getItem('bele_keep')!=='0';
function vol(){ const v=+(localStorage.getItem('bele_solo_vol')||80); return v; }
function stopSolo(){ try{ if(yp&&yp.stopVideo) yp.stopVideo(); }catch(e){} if(au){ au.pause(); au.src=''; au=null; } cur=null; paintSolo(); }
async function playYT(id){ if(window.BeleRadio) window.BeleRadio.R.st&&window.BeleRadio.R.st; try{ if(window.BeleRadio&&window.BeleRadio.R.st) document.getElementById('rPlay')&&document.getElementById('rPlay').click(); }catch(e){}
  stopSolo(); cur={k:'yt',n:'youtube'}; paintSolo('carregando…'); await loadYT();
  if(!yp){ yp=await new Promise(res=>{ const p=new YT.Player(host(),{width:'96',height:'54',playerVars:{playsinline:1,controls:0,rel:0},events:{onReady:()=>res(p),onStateChange:e=>{ if(e.data===0) stopSolo(); }}}); }); }
  yp.setVolume(vol()); yp.loadVideoById(id); cur={k:'yt',n:'youtube'}; paintSolo(); }
function playFile(f){ try{ if(window.BeleRadio&&window.BeleRadio.R.st) document.getElementById('rPlay')&&document.getElementById('rPlay').click(); }catch(e){}
  stopSolo(); au=new Audio(URL.createObjectURL(f)); au.volume=vol()/100; au.onended=stopSolo; au.play().then(()=>{ cur={k:'file',n:f.name.replace(/\.[^.]+$/,'')}; paintSolo(); }).catch(()=>toast('não consegui tocar esse arquivo 😕')); }
function paintSolo(msg){ const b=$('#soloNow'); if(!b) return; b.textContent=msg||(cur?'▶ tocando: '+cur.n:'nada tocando'); const st=$('#soloStop'); if(st) st.disabled=!cur; }
window.BeleSolo={stop:stopSolo,get on(){ return !!cur; }};
const _l=window.B.LOADERS.radio;
const addSolo=function(){ const box=$('#radio-body'); if(!box||$('#soloBox')) return; const d=document.createElement('div'); d.id='soloBox';
  d.innerHTML='<div class="label">minha música <small>(só eu escuto, não toca pra ela)</small></div><div class="box" style="border-radius:0"><div class="row"><input id="soloUrl" placeholder="cola o link do youtube" style="border-radius:0"><button class="btn primary" id="soloGo" style="border-radius:0">▶</button></div><div class="row" style="margin-top:8px"><label class="btn" style="border-radius:0;cursor:pointer">🎵 música do celular<input id="soloFile" type="file" accept="audio/*" hidden></label><button class="btn" id="soloStop" style="border-radius:0" disabled>⏹ parar</button></div><div class="row" style="margin-top:8px;align-items:center"><span class="muted" style="font-size:13px">volume</span><input id="soloVol" type="range" min="0" max="100" value="'+vol()+'" class="ambr" style="flex:1"></div><div id="soloNow" class="muted" style="margin-top:8px;font-size:13px">nada tocando</div><label class="row" style="margin-top:10px;align-items:center;gap:8px"><input type="checkbox" id="soloKeep" '+(keep()?'checked':'')+'> <span style="font-size:14px">continuar tocando quando eu sair desta tela</span></label><p class="muted" style="font-size:12px;margin-top:6px">no iPhone o volume do vídeo/arquivo é o dos botões do celular (a Apple não deixa o site mexer).</p></div><p class="muted" style="font-size:13px">pra ouvir junto com a Letícia, usa a <b>Jam 🎧</b>.</p>';
  const lab=[...box.querySelectorAll('.label')].find(x=>/som ambiente/.test(x.textContent)); box.insertBefore(d,lab||null);
  $('#soloGo').onclick=()=>{ const v=vid($('#soloUrl').value); if(!v) return toast('cola um link do youtube 🎵'); playYT(v); };
  $('#soloFile').onchange=e=>{ const f=e.target.files[0]; if(f) playFile(f); };
  $('#soloStop').onclick=stopSolo;
  $('#soloKeep').onchange=e=>{ try{ localStorage.setItem('bele_keep',e.target.checked?'1':'0'); }catch(x){} toast(e.target.checked?'vai continuar tocando 🎶':'vai parar ao sair da tela'); };
  $('#soloVol').oninput=e=>{ const v=+e.target.value; try{ localStorage.setItem('bele_solo_vol',v); }catch(x){} try{ if(yp&&yp.setVolume) yp.setVolume(v); }catch(x){} if(au) au.volume=v/100; };
  paintSolo(); };
window.B.LOADERS.radio=function(){ _l(); addSolo(); };
const _g=go; go=function(v){ _g(v); if(v==='radio'&&window.B.loaded.radio) setTimeout(addSolo,0); }; window.B.go=go;
/* tocar estação para a música solo */
const _p=window.BeleRadio; if(_p){ const op=_p.R; }
const _g2=go; go=function(v){ const was=window.B.S&&window.B.S.view; _g2(v); if(was==='radio'&&v!=='radio'&&!keep()){ stopSolo(); try{ if(window.BeleRadio.R.st&&!window.BeleRadio.R.sync) window.BeleRadio.stopSynced&&0; if(window.BeleRadio.R.st&&!window.BeleRadio.R.sync) document.getElementById('rPlay')&&document.getElementById('rPlay').click(); }catch(e){} } }; window.B.go=go;
document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('.rst')&&cur) stopSolo(); },true);
})();
