/* ======== BELE · um jogo de cada: troca entre contra ela e contra o bot ======== */
(function(){
const {el,go}=window.B;
const PAIRS=[["velha","vbot"],["forca","fbot"],["memoria","mbot"]];
PAIRS.forEach(([a,b])=>{ PARENT[b]="jogos";
  [[a,"ela"],[b,"bot"]].forEach(([v,cur])=>{ const sec=document.getElementById("v-"+v); if(!sec) return; const h=sec.querySelector("h2.title"); const c=el("div","chips vsw");
    [["ela","contra ela",a],["bot","contra o bot",b]].forEach(([k,l,to])=>{ const x=el("button",null,l); x.setAttribute("aria-pressed",String(k===cur)); x.onclick=()=>{ if(k!==cur) (window.B.go||go)(to); }; c.append(x); });
    h.after(c); const back=sec.querySelector(".back"); if(back) back.textContent="‹ jogos"; }); });
[["vbot","jogo da velha"],["fbot","forca de corações"],["mbot","memória"]].forEach(([v,t])=>{ const h=document.querySelector("#v-"+v+" h2.title"); if(h) h.firstChild.textContent=t; });
})();
