/* BELE · destrava o som no iPhone/Safari (modo silencioso, 1º toque, app voltando do fundo) */
(function(){
var AC=window.AudioContext||window.webkitAudioContext; if(!AC||window.__beleAU) return; window.__beleAU=1;
var all=[], sil=null, ok=false, boosts=[];
var curBoost=1; function getBoost(){ return curBoost; }
function W(o){ var c=o?new AC(o):new AC(); all.push(c);
  try{ var real=c.destination, g=c.createGain(), cp=c.createDynamicsCompressor(); g.gain.value=getBoost(); cp.threshold.value=0; cp.knee.value=0; cp.ratio.value=1; cp.attack.value=.003; cp.release.value=.2; g.connect(cp); cp.connect(real); boosts.push([g,cp]); Object.defineProperty(c,"destination",{get:function(){return g;},configurable:true}); }catch(e){} try{ c.addEventListener("statechange",function(){ if(c.state!=="running") kick(); }); }catch(e){} return c; }
W.prototype=AC.prototype;
try{ window.AudioContext=W; }catch(e){} try{ window.webkitAudioContext=W; }catch(e){}
function wav(){ var n=4000,b=new ArrayBuffer(44+n),v=new DataView(b),s=function(o,t){for(var i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i));};
  s(0,"RIFF");v.setUint32(4,36+n,true);s(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,"data");v.setUint32(40,n,true);
  var u=new Uint8Array(b);for(var i=44;i<44+n;i++)u[i]=128;var bin="";for(var j=0;j<u.length;j++)bin+=String.fromCharCode(u[j]);return "data:audio/wav;base64,"+btoa(bin); }
function kick(){
  try{ if(navigator.audioSession) navigator.audioSession.type="playback"; }catch(e){}
  try{ if(!sil){ sil=new Audio(wav()); sil.loop=true; sil.setAttribute("playsinline",""); sil.setAttribute("webkit-playsinline",""); sil.preload="auto"; }
       if(sil.paused){ var p=sil.play(); if(p&&p.catch) p.catch(function(){}); } }catch(e){}
  all.forEach(function(c){ try{ if(c.state!=="running") c.resume(); }catch(e){} });
  ok=true;
}
["touchend","click","pointerup","keydown"].forEach(function(ev){ document.addEventListener(ev,kick,{capture:true,passive:true}); });
document.addEventListener("visibilitychange",function(){ if(!document.hidden) kick(); });
window.addEventListener("pageshow",function(){ kick(); });
window.addEventListener("focus",function(){ kick(); });
/* vibração no iPhone: o Safari não tem navigator.vibrate, mas um interruptor (input switch) dá um toquinho tátil (iOS 17.4+) */
var hapL=null;
window.BeleHapIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
function hapEl(){ if(hapL&&document.body.contains(hapL)) return hapL; hapL=document.createElement("label"); hapL.setAttribute("aria-hidden","true"); hapL.style.cssText="position:fixed;left:0;top:0;width:44px;height:30px;opacity:.02;z-index:-1;pointer-events:none;overflow:hidden"; var i=document.createElement("input"); i.type="checkbox"; i.setAttribute("switch",""); i.tabIndex=-1; hapL.appendChild(i); document.body.appendChild(hapL); return hapL; }
window.BeleHap=function(n){ n=Math.max(1,Math.min(4,n||1)); try{ if(navigator.vibrate){ navigator.vibrate(n*35); return true; } }catch(e){} if(!window.BeleHapIOS||!document.body) return false; try{ var l=hapEl(); for(var k=0;k<n;k++) setTimeout(function(){ try{ l.click(); }catch(e){} },k*55); return true; }catch(e){ return false; } };
/* teste de som (botão no menu 🎄) */
window.BeleAudio={kick:kick,boost:getBoost,setBoost:function(v){ curBoost=v; boosts.forEach(function(b){ try{ b[0].gain.value=v; b[1].ratio.value=v>1.2?8:1; b[1].threshold.value=v>1.2?-14:0; }catch(e){} }); },test:function(){ kick(); try{ var c=new AC(); c.resume&&c.resume(); [523,659,784,1047].forEach(function(f,i){ var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.12; o.type="square"; o.frequency.value=f; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.12,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.18); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+.2); }); return true; }catch(e){ return false; } }};
})();
