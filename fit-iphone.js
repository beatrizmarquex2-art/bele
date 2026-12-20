/* ======== BELE · tamanho normal de iPhone em todas as abas (sem zoom/travar) ======== */
(function(){
const c=document.createElement("style"); c.textContent=`
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;max-width:100%;overflow-x:hidden}
body{max-width:100vw;overflow-x:hidden;touch-action:manipulation}
input,textarea,select{font-size:16px!important;max-width:100%;box-sizing:border-box}
input[type=range],input[type=checkbox],input[type=radio],input[type=file]{font-size:inherit!important}
img,video,canvas{max-width:100%}
.view{max-width:100vw;overflow-x:hidden}
`; document.head.append(c);
const vp=document.querySelector('meta[name=viewport]'); const base=vp&&vp.content;
const reset=()=>{ if(!vp) return; vp.content=base.replace(/maximum-scale=[^,]*/,"maximum-scale=1.0"); try{ window.scrollTo(window.scrollX,window.scrollY); }catch(e){} };
document.addEventListener("focusout",()=>{ setTimeout(reset,60); setTimeout(()=>{ if(window.visualViewport&&window.visualViewport.scale>1.01){ vp.content=base.replace("maximum-scale=1","maximum-scale=1.01"); setTimeout(reset,80); } },250); });
["gesturestart","gesturechange"].forEach(e=>document.addEventListener(e,ev=>ev.preventDefault(),{passive:false}));
window.addEventListener("pageshow",reset);
})();
