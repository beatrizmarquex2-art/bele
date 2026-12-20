/* casa2: andar com as setas do teclado (sem botões na tela; ações só tocando nos personagens) */
(function(){
  if(!window.BeleScene) return;
  const SC=()=>window.BeleScene;
  window.addEventListener("keydown",e=>{ if(!document.getElementById("v-casa").classList.contains("on")) return; if(/INPUT|TEXTAREA/.test((e.target.tagName||""))) return;
    const m={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-1.5],ArrowDown:[0,1.5]}[e.key]; if(m){ e.preventDefault(); SC().walk(m[0],m[1]); } });
})();
