/* cola2: UM jogo só de colar (nela ou em você) · toca no corpo pra abrir as opções · zoom por parte do corpo */
(function(){
  const {LOADERS,loaded,S}=window.B;
  const ve=document.getElementById("v-enfeitar"), vc=document.getElementById("v-colaem"); if(!ve||!vc) return;
  const sec=document.createElement("section"); sec.className="view"; sec.id="v-cola2";
  sec.innerHTML='<button class="back" data-back>‹ tu y yo</button><h2 class="title">colar na gente 💎<small>toca no corpo onde quer colar · dá zoom no rosto, braços…</small></h2>'+
   '<div class="zbar" id="c2Zoom"></div><div id="c2-cola"></div>';
  ve.before(sec);
  sec.querySelector("#c2-cola").append(vc.querySelector("#cola-body"));
  ve.remove(); vc.remove();
  PARENT.cola2="nos";
  const Z=[["tudo",50,50,1],["🙂 rosto",50,25,3.4],["👕 peito",50,40,2.3],["💪 braço esq.",31,42,3.2],["💪 braço dir.",69,42,3.2],["🦵 pernas",50,72,2.3],["👟 pés",50,92,3]];
  let zi=0, px=0, py=0, zs=1; Z.push(["foco",50,50,1]);
  const bar=sec.querySelector("#c2Zoom");
  function apply(){ const z=Z[zi]; zs=Math.max(1,Math.min(5,zs)); const s=sec.style;
    s.setProperty("--zs",zs); sec.dataset.zoomed=zs>1.01?"1":""; s.setProperty("--ox",z[1]+"%"); s.setProperty("--oy",z[2]+"%");
    s.setProperty("--tx",zs===1?"0%":(50-z[1]+px)+"%"); s.setProperty("--ty",zs===1?"0%":(50-z[2]+py)+"%"); }
  window.__colaCenter=()=>{ const z=Z[zi]; if(zs<=1.01) return {x:.5,y:.4}; return {x:Math.max(.03,Math.min(.97,(z[1]-px/zs)/100)),y:Math.max(.03,Math.min(.97,(z[2]-py/zs)/100))}; };
  function drawBar(){ bar.innerHTML=Z.slice(0,7).map((z,i)=>'<button data-z="'+i+'" aria-pressed="'+(i===zi)+'">'+z[0]+'</button>').join("")+
    '<span class="zctl"><button data-zz="-">－</button><button data-zz="+">＋</button><button data-zp="-6,0">◀</button><button data-zp="0,-6">▲</button><button data-zp="0,6">▼</button><button data-zp="6,0">▶</button></span>'; }
  bar.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return;
    if(b.dataset.z!=null){ zi=+b.dataset.z; zs=Z[zi][3]; px=py=0; }
    else if(b.dataset.zz){ zs=zs*(b.dataset.zz==="+"?1.25:1/1.25); }
    else if(b.dataset.zp){ const [a,c]=b.dataset.zp.split(",").map(Number); px-=a; py-=c; }
    drawBar(); apply(); });
  window.addEventListener("bele-cola-pan",e=>{ const d=e.detail; const lim=(zs-1)*50; px=Math.max(-lim,Math.min(lim,px+d.dx)); py=Math.max(-lim,Math.min(lim,py+d.dy)); apply(); });
  window.addEventListener("bele-cola-zoom",e=>{ const d=e.detail; zi=Z.length-1; Z[zi]=["foco",d.x,d.y,d.z]; zs=d.z; px=py=0; drawBar(); apply(); });
  let first=true;
  function show(){ zi=0; zs=1; px=py=0; drawBar(); apply(); if(first){ first=false; try{ LOADERS.colaem(); }catch(e){} } }
  const _go=go; const AL={enfeitar:1,colaem:1};
  go=function(v){ if(AL[v]){ _go("cola2"); show(); return; } _go(v); if(v==="cola2"&&first) show(); }; window.B.go=go;
  loaded.enfeitar=true; loaded.colaem=true;
})();
