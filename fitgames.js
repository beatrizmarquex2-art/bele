/* fitgames: o tabuleiro/canvas do jogo ocupa o máximo que cabe na tela (sem passar do fim, sem ficar miúdo à toa) */
(function(){
  const {S,$}=window.B; const IDS=["blocos","pulo","comidinha","bolo","corrida","cores","carrinho","sudoku","palavras","trilha","desenho","ritmo","genius","damas","ludo","puzzle","slide","mbot","memoria","termo","caca","objetos"];
  const SEL="canvas,.sdk,.wheel,.board,.memo,.qb-grid,.pzgrid,.slgrid";
  let busy=false, raf=0;
  function fit(){ raf=0; const v=S.view; if(!IDS.includes(v)) return; const sec=document.getElementById("v-"+v), main=document.getElementById("main"); if(!sec||!main) return;
    const nav=document.querySelector("nav.bottom"); const bottom=Math.min(innerHeight-(nav?nav.getBoundingClientRect().height:0), main.getBoundingClientRect().bottom)-8;
    busy=true;
    sec.querySelectorAll(SEL).forEach(b=>{
      if(b.closest(".csheet")||b.offsetParent===null) return;
      const isC=b.tagName==="CANVAS";
      b.style.maxHeight=""; b.style.maxWidth=""; b.style.marginLeft=""; b.style.marginRight="";
      const r=b.getBoundingClientRect(); if(r.height<120) return;
      // espaço ocupado pelo que vem depois do tabuleiro (botões/teclado)
      let mb=r.bottom; sec.querySelectorAll('*').forEach(x=>{ if(b.contains(x)||x===b||x.closest('.csheet')) return; const q=x.getBoundingClientRect(); if(q.height<2||q.top<r.bottom-2) return; if(getComputedStyle(x).position==='fixed') return; if(q.bottom>mb) mb=q.bottom; }); const after=Math.min(mb-r.bottom+10,300);
      const avail=bottom-r.top-after;
      if(avail>=r.height-2) return;                      // já cabe
      if(avail<r.height*.62) return;                      // não adianta encolher demais: deixa no tamanho natural
      const h=avail;
      if(isC){ b.style.height="auto"; b.style.width="auto"; b.style.maxHeight=h+"px"; b.style.maxWidth="100%"; b.style.marginLeft="auto"; b.style.marginRight="auto"; b.style.display="block"; }
      else { const k=h/r.height; b.style.maxWidth=Math.floor(r.width*k)+"px"; b.style.marginLeft="auto"; b.style.marginRight="auto"; }
    });
    setTimeout(()=>{ busy=false; },0); }
  const sched=()=>{ if(busy||raf) return; raf=requestAnimationFrame(fit); };
  new MutationObserver(sched).observe(document.getElementById("main"),{childList:true,subtree:true});
  window.addEventListener("resize",sched);
  const _go=go; go=function(v){ _go(v); document.body.classList.toggle('gfit',IDS.includes(v)); setTimeout(sched,60); setTimeout(sched,400); }; window.B.go=go;
})();
