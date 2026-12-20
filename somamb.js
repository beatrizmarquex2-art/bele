/* ======== BELE · som ambiente: chuva, mar, lareira, café, vento, grilos, vinil, ruídos — vários juntos, volume que funciona no iPhone ======== */
(function(){
const {$,el,toast}=window.B;
const KINDS=[['chuva','🌧️','chuva'],['oceano','🌊','mar'],['fogo','🔥','lareira'],['cafe','☕','café'],['vento','🍃','vento'],['grilos','🦗','noite com grilos'],['vinil','💿','vinil'],['marrom','🟤','ruído marrom'],['rosa','🌸','ruído rosa'],['branco','⚪','ruído branco']];
const SR=22050,N=SR*24,F=SR*2;const RAW={};
let P={on:{},vol:{},master:.6,timer:0};try{ Object.assign(P,JSON.parse(localStorage.getItem("bele_amb")||"{}")); }catch(e){}
const saveP=()=>{ try{ localStorage.setItem("bele_amb",JSON.stringify({on:P.on,vol:P.vol,master:P.master})); }catch(e){} };
function gen(kind){ if(RAW[kind]) return RAW[kind]; const T=N+F;const a=new Float32Array(T);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,br=0,lp=0;const rnd=Math.random;
  const pink=()=>{const w=rnd()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;const p=b0+b1+b2+b3+b4+b5+b6+w*.5362;b6=w*.115926;return p*.11};
  const brown=()=>{br=(br+.02*(rnd()*2-1))/1.02;return br*3.5};let ev=0,evA=0,evF=0,ph=0;
  for(let i=0;i<T;i++){const t=i/SR;let v=0;
    if(kind==='branco') v=(rnd()*2-1)*.5;else if(kind==='rosa') v=pink();else if(kind==='marrom') v=brown();
    else if(kind==='chuva'){v=pink()*.7;lp+=(v-lp)*.35;v=v-lp*.6;if(rnd()<.004){ev=SR*.03;evA=.25+rnd()*.4}if(ev>0){v+=(rnd()*2-1)*evA*(ev/(SR*.03));ev--}}
    else if(kind==='oceano'){const w=Math.pow(Math.sin(Math.PI*t/8),2);const b=brown();lp+=(pink()-lp)*(.05+w*.25);v=b*(.35+.65*w)+lp*.9*w}
    else if(kind==='fogo'){const b=brown();lp+=(b-lp)*.1;v=lp*.9;if(rnd()<.0025){ev=Math.floor(SR*(.004+rnd()*.02));evA=.3+rnd()*.6}if(ev>0){v+=(rnd()*2-1)*evA*Math.exp(-3*(1-ev/(SR*.02)));ev--}if(rnd()<.00015){ev=SR*.09;evA=.25}}
    else if(kind==='vinil'){v=pink()*.18;if(rnd()<.0009) v+=(rnd()*2-1)*.8;if(rnd()<.00006){ev=SR*.01;evA=.6}if(ev>0){v+=(rnd()*2-1)*evA;ev--}}
    else if(kind==='cafe'){const m=.6+.4*Math.sin(t*.7+Math.sin(t*.23)*3);lp+=(pink()-lp)*.08;v=lp*2.4*m;if(rnd()<.00012){ev=SR*.6;evF=2400+rnd()*1800;ph=0}if(ev>0){ph+=2*Math.PI*evF/SR;v+=Math.sin(ph)*.12*Math.exp(-6*(1-ev/(SR*.6)));ev--}}
    else if(kind==='vento'){const m=.4+.6*Math.pow(Math.sin(t*.35+Math.sin(t*.11)*2),2);lp+=(pink()-lp)*(.02+.08*m);v=lp*3*m}
    else if(kind==='grilos'){v=brown()*.12;const c=(Math.floor(t*3.1)%2===0)&&((t*3.1)%1<.35);if(c){ph+=2*Math.PI*4300/SR;v+=Math.sin(ph)*.08*(.5+.5*Math.sin(t*180))}}
    a[i]=v}
  for(let i=0;i<F;i++){const k=i/F;a[i]=a[i]*k+a[N+i]*(1-k)}let pk=0;for(let i=0;i<N;i++) pk=Math.max(pk,Math.abs(a[i]));const gn=pk>0?.85/pk:1;const out=new Float32Array(N);for(let i=0;i<N;i++) out[i]=a[i]*gn;RAW[kind]=out;return out}
/* o iPhone ignora audio.volume: o volume vai "assado" dentro do arquivo */
function bake(){ const act=KINDS.map(k=>k[0]).filter(k=>P.on[k]); const rb=window.BeleRadio&&window.BeleRadio.buf; if(!act.length&&!rb) return null; const L=rb?rb.a.length:N; const mix=new Float32Array(L);
  if(rb){ const rv=(P.rvol!=null?P.rvol:.8); for(let i=0;i<L;i++) mix[i]=rb.a[i]*rv; }
  act.forEach(k=>{const r=gen(k),v=(P.vol[k]!=null?P.vol[k]:.7)*(rb?.6:1);for(let i=0;i<L;i++) mix[i]+=r[i%N]*v});
  const n0=act.length+(rb?1:0); const m=P.master*(n0>1?1/Math.sqrt(n0):1);const N2=L;const b=new ArrayBuffer(44+N2*2),dv=new DataView(b);const w=(o,s)=>{for(let i=0;i<s.length;i++) dv.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');dv.setUint32(4,36+N2*2,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,SR,true);dv.setUint32(28,SR*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,N2*2,true);
  for(let i=0;i<N2;i++){const s=Math.max(-1,Math.min(1,mix[i]*m));dv.setInt16(44+i*2,s<0?s*32768:s*32767,true)}return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
let A=null,url=null,timerT=0;
function audio(){ if(!A){ A=document.createElement('audio'); A.loop=true; A.addEventListener('ended',()=>{ if(window.BeleRadio) window.BeleRadio.onEnd(); }); A.preload='auto'; A.setAttribute('playsinline',''); A.setAttribute('webkit-playsinline',''); document.body.appendChild(A); } return A; }
function apply(fresh){ const a=audio(); const rb=window.BeleRadio&&window.BeleRadio.buf; a.loop=!rb; const u=bake(); const o0=(rb&&rb.off!=null)?rb.off:null, at0=rb&&rb.offAt; if(rb) rb.off=null; const t=fresh?0:(a.currentTime||0); const was=url; if(!u){ a.pause(); url=null; if(was) setTimeout(()=>URL.revokeObjectURL(was),1000); paint(); return; }
  url=u; a.src=u; const seek=()=>{ try{ a.currentTime=rb?Math.min((fresh&&o0!=null)?o0+(Date.now()-at0)/1000:t,(rb.a.length/SR)-.3):t%24; }catch(e){} }; seek(); if(rb&&fresh&&o0!=null&&a.readyState<1) a.addEventListener('loadedmetadata',seek,{once:true}); a.play().catch(()=>{}); if(was) setTimeout(()=>URL.revokeObjectURL(was),1500);
  try{ if('mediaSession' in navigator) navigator.mediaSession.metadata=new MediaMetadata({title:'som ambiente',artist:'BELE ♥'}); }catch(e){} paint(); }
let deb=0; function applySoon(){ clearTimeout(deb); deb=setTimeout(apply,220); }
function any(){ return KINDS.some(k=>P.on[k[0]]); }
function paint(){ const b=$("#ambBtn"); if(b) b.classList.toggle("on",any()&&A&&!A.paused); const box=$("#ambBody"); if(!box||!box.offsetParent) return; render(); }
function render(){ const box=$("#ambBody"); if(!box) return; box.innerHTML="";
  const grid=el("div","ambgrid"); KINDS.forEach(([k,ic,l])=>{ const on=!!P.on[k]; const c=el("div","ambk"+(on?" on":"")); const t=el("button","ambt"); t.innerHTML=`<span>${ic}</span>${l}`; t.setAttribute("aria-pressed",String(on));
    t.onclick=()=>{ P.on[k]=!P.on[k]; saveP(); apply(); }; const r=el("input"); r.type="range"; r.min=0; r.max=100; r.value=Math.round((P.vol[k]!=null?P.vol[k]:.7)*100); r.className="ambr"; r.disabled=!on; r.setAttribute("aria-label","volume de "+l);
    r.oninput=()=>{ P.vol[k]=r.value/100; saveP(); applySoon(); }; c.append(t,r); grid.append(c); }); box.append(grid);
  if(window.BeleRadio&&window.BeleRadio.buf){ const rr=el("div","ambm"); rr.append(el("span",null,"volume da música")); const rs=el("input"); rs.type="range"; rs.min=0; rs.max=100; rs.value=Math.round((P.rvol!=null?P.rvol:.8)*100); rs.className="ambr"; rs.oninput=()=>{ P.rvol=rs.value/100; applySoon(); }; rr.append(rs); box.append(rr); }
  const mrow=el("div","ambm"); mrow.append(el("span",null,"volume geral")); const mr=el("input"); mr.type="range"; mr.min=0; mr.max=100; mr.value=Math.round(P.master*100); mr.className="ambr"; mr.oninput=()=>{ P.master=mr.value/100; saveP(); applySoon(); }; mrow.append(mr); box.append(mrow);
  const tr=el("div","chips ambtm"); [[0,"sem timer"],[15,"15 min"],[30,"30 min"],[60,"1 hora"]].forEach(([m,l])=>{ const b=el("button",null,l); b.setAttribute("aria-pressed",String((P.timer||0)===m)); b.onclick=()=>{ P.timer=m; clearTimeout(timerT); if(m) timerT=setTimeout(()=>{ KINDS.forEach(k=>P.on[k[0]]=false); saveP(); apply(); toast("Som ambiente desligado 🌙"); },m*60000); render(); toast(m?`Desliga sozinho em ${l}`:"Sem timer"); }; tr.append(b); }); box.append(el("div","label","desligar sozinho")); box.append(tr);
  const st=el("button","btn block","desligar os sons ambiente"); st.onclick=()=>{ KINDS.forEach(k=>P.on[k[0]]=false); saveP(); apply(); }; box.append(st);
  box.append(el("p","muted ambnote","toca junto com o resto do BeLe, inclusive com a tela bloqueada. dá pra misturar quantos quiser.")); }
/* botão no topo + folha */
const hb=document.querySelector("header.top .hbtns"); if(hb){ const b=el("button","ibtn amb"); b.id="ambBtn"; b.setAttribute("aria-label","Som ambiente"); b.textContent="📻"; b.setAttribute("aria-label","Rádio e som ambiente"); b.onclick=()=>go("radio"); hb.insertBefore(b,hb.firstChild); }

/* volta a tocar o que estava ligado no primeiro toque (o iPhone só deixa tocar depois de um toque) */
if(any()){ const go=()=>{ document.removeEventListener("pointerdown",go,true); apply(); }; document.addEventListener("pointerdown",go,true); }
/* no iPhone o som só libera dentro de um toque: toca um silêncio curtinho pra "destravar" o player antes de gerar a música */
let SIL=null; function unlock(){ const a=audio(); if(a.src&&!a.paused) return; if(!SIL){ const n=2205,b=new ArrayBuffer(44+n*2),dv=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++) dv.setUint8(o+i,s.charCodeAt(i))}; w(0,'RIFF');dv.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,SR,true);dv.setUint32(28,SR*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,n*2,true); SIL=URL.createObjectURL(new Blob([b],{type:'audio/wav'})); } if(!a.src) a.src=SIL; a.play().catch(()=>{}); }
window.BeleAmb={apply,P,render,unlock};
})();
