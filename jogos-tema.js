/* ======== BELE · jogos: tema claro/escuro (rosinha) + imagens fixas dos jogos ======== */
(function(){
const B=window.B; if(!B) return; const {S}=B;
const KEY="bele:gtheme";
const get=()=>{ try{ return localStorage.getItem(KEY)==="light"?"light":"dark"; }catch(e){ return "dark"; } };
const rootOf=v=>{ let k=v,n=0; while(typeof PARENT!=="undefined"&&PARENT[k]&&n<10){ k=PARENT[k]; n++; } return k; };
/* jogos que moram fora da aba de jogos */
const OUT=new Set(["desenho","bele","vdq","nunca","rdist","toque","rfotos","trilha"]);
document.body.dataset.gtheme=get();
const btn=document.createElement("button"); btn.id="gthemeBtn"; btn.type="button"; btn.hidden=true; btn.setAttribute("aria-label","trocar fundo claro/escuro");
const paint=()=>{ btn.textContent=document.body.dataset.gtheme==="light"?"🌙":"☀️"; };
btn.onclick=()=>{ const n=document.body.dataset.gtheme==="light"?"dark":"light"; document.body.dataset.gtheme=n; try{ localStorage.setItem(KEY,n); }catch(e){} paint(); };
paint(); document.body.append(btn);
function sync(){ const v=S.view; const on=!!v&&(rootOf(v)==="jogos"||OUT.has(v)); document.body.classList.toggle("gv",on); btn.hidden=!on; }
sync(); setInterval(sync,350);
/* imagens fixas: entram como "static:arquivo" e valem pras duas */
window.jogoStaticPaths=function(){ const L=window.JOGO_IMGS||[]; L.forEach(f=>{ S.urls["static:"+f]="jogos-img/"+f; }); return L.map(f=>"static:"+f); };
})();
