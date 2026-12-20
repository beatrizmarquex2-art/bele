/* BELE · volume alto SÓ no "quero agora" e no "jam" (ligação). o resto do app fica normal. */
(function(){
var kJ="bele:vol:jam", last=-1;
function gv(k,d){ try{ var v=localStorage.getItem(k); return v==null?d:+v; }catch(e){ return d; } }
var jam=gv(kJ,100);
function row(){ var b=document.getElementById("jam-body"); if(!b||document.getElementById("jamVolRow")) return;
  var r=document.createElement("div"); r.id="jamVolRow"; r.style.cssText="margin:14px 0;padding:12px;background:#22121b;box-shadow:0 -3px 0 #ff9ecb,0 3px 0 #4a1a38,-3px 0 0 #ff9ecb,3px 0 0 #4a1a38;color:#ffe6f1;font:800 12px ui-monospace,Menlo,monospace";
  r.innerHTML='<div style="display:flex;justify-content:space-between;margin-bottom:8px"><span>🔊 volume da jam</span><span id="jamVolN"></span></div><input id="jamVol" type="range" min="0" max="100" style="width:100%;accent-color:#ff5fa2"><div style="margin-top:6px;font-size:10px;color:#c898b0">100% = bem alto (feito pra ligação). só vale aqui na jam.</div>';
  b.appendChild(r); var i=r.querySelector("#jamVol"),n=r.querySelector("#jamVolN"); i.value=jam; n.textContent=jam+"%";
  i.oninput=function(){ jam=+i.value; n.textContent=jam+"%"; try{ localStorage.setItem(kJ,String(jam)); }catch(e){} apply(true); }; }
function apply(f){ var v=(typeof S!=="undefined"&&S.view)||""; var want=1;
  if(v==="pulse") want=3; else if(v==="jam") want=Math.max(.15,jam/100*3);
  if((f||want!==last)&&window.BeleAudio){ last=want; BeleAudio.setBoost(want); }
  try{ if(window.__jamSetVol) window.__jamSetVol(document.body.classList.contains("jamon")?Math.min(100,jam):100); }catch(e){}
  if(v==="jam") row(); }
setInterval(apply,400); apply(true);
})();
