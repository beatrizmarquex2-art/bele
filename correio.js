/* correio: cartinhas + recadinhos + cartõezinhos num lugar só */
(function(){
  const {$,LOADERS,loaded}=window.B; const MAP={cartas:"cartas",recados:"recados",cartoes:"cartoes"};
  const vr=document.getElementById("v-recados"), vc=document.getElementById("v-cartas"), vk=document.getElementById("v-cartoes"); if(!vr||!vc||!vk) return;
  const sec=document.createElement("section"); sec.className="view"; sec.id="v-correio";
  sec.innerHTML='<button class="back" data-back>‹ nós duas</button><h2 class="title">correio 💌<small>cartinhas, recadinhos e cartõezinhos</small></h2>'+
   '<div class="seg" id="corSeg"><button data-p="cartas" aria-pressed="true">💌 cartinhas</button><button data-p="recados" aria-pressed="false">📌 recadinhos</button><button data-p="cartoes" aria-pressed="false">🃏 cartõezinhos</button></div>'+
   '<div class="cpane" id="cp-cartas"></div><div class="cpane" id="cp-recados" hidden></div><div class="cpane" id="cp-cartoes" hidden></div>';
  vr.before(sec);
  const mv=(from,to,skip)=>{ [...from.children].slice(skip).forEach(n=>to.append(n)); };
  mv(vc,sec.querySelector("#cp-cartas"),2); mv(vr,sec.querySelector("#cp-recados"),2); mv(vk,sec.querySelector("#cp-cartoes"),2);
  vr.remove(); vc.remove(); vk.remove();
  window.B.PARENT = window.B.PARENT||PARENT; PARENT.correio="nos"; PARENT.cartao="cartoes";
  let cur="cartas";
  const show=p=>{ cur=p; sec.querySelectorAll("#corSeg button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.p===p)));
    sec.querySelectorAll(".cpane").forEach(d=>d.hidden=d.id!=="cp-"+p);
    if(!loaded["p_"+p]){ loaded["p_"+p]=true; try{ (LOADERS[p]||(()=>{}))(); }catch(e){} }
    else if(window.BeleGames&&window.BeleGames.render) try{ window.BeleGames.render(p); }catch(e){} };
  sec.querySelector("#corSeg").addEventListener("click",e=>{ const b=e.target.closest("[data-p]"); if(b) show(b.dataset.p); });
  const _go=go; go=function(v){ if(MAP[v]){ _go("correio"); show(MAP[v]); return; } _go(v); if(v==="correio") show(cur); }; window.B.go=go;
  // badges/loaders antigos não rodam mais por view: marca como carregados
  ["cartas","recados","cartoes"].forEach(k=>loaded[k]=true);
})();
