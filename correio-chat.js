/* correio dentro do chat: 💌 abre as opções; bolinha = cartas não lidas */
(function(){
  const btn=document.getElementById("corBtn"); if(!btn) return;
  const unread=()=>(S.letters||[]).filter(l=>l.user_id!==S.me&&!l.opened_at).length;
  async function paint(){ try{ if(!S.me) return; if(!S.letters||!S.letters.length){ const {data}=await sb.from("letters").select("*").order("created_at",{ascending:false}); S.letters=data||[]; }
    const n=unread(); const d=document.getElementById("corDot"); d.textContent=n; d.classList.toggle("hidden",!n); const k=document.getElementById("corN"); if(k) k.textContent=n?"("+n+" nova"+(n>1?"s":"")+")":""; }catch(e){} }
  btn.onclick=async()=>{ await paint(); openSheet("shCorreio"); };
  document.querySelectorAll("[data-cor]").forEach(b=>b.onclick=()=>{ const v=b.dataset.cor; closeSheets();
    if(v==="recados"||v==="cartoes"||v==="lembretes"){ go(v); return; }
    go("cartas"); cartMode=v; document.querySelectorAll("#cartSeg button").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===v))); setTimeout(()=>{ try{ renderCartas(); }catch(e){} },60); });
  setInterval(paint,25000); setTimeout(paint,2500);
})();

/* coração subindo (diário salvo, etc.) */
window.heartBurst=function(){ try{ if(!document.getElementById("hbCss")){ const st=document.createElement("style"); st.id="hbCss"; st.textContent="@keyframes hbUp{0%{transform:translate(0,0) scale(.4);opacity:0}15%{opacity:1}100%{transform:translate(var(--dx),-52vh) scale(1.3);opacity:0}}.hb{position:fixed;bottom:90px;left:50%;z-index:99999;pointer-events:none;font-size:26px;animation:hbUp 1.6s ease-out forwards}"; document.head.appendChild(st); }
  const E=["❤️","💗","💖","💕","🩷"]; for(let i=0;i<14;i++){ const h=document.createElement("span"); h.className="hb"; h.textContent=E[i%E.length]; h.style.setProperty("--dx",(Math.random()*160-80)+"px"); h.style.animationDelay=(i*70)+"ms"; h.style.fontSize=(18+Math.random()*18)+"px"; document.body.appendChild(h); setTimeout(()=>h.remove(),2400+i*70); } }catch(e){} };
/* carta nova: balão no chat + caixinha na home */
(function(){
  const css=document.createElement("style"); css.textContent=".corBal{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 8px;padding:10px 14px;border:0;border-radius:18px;background:linear-gradient(135deg,#ff7ab8,#c2307a);color:#fff;font:inherit;font-size:14px;text-align:left;box-shadow:0 4px 0 #8a1f55}.corBal b{font-size:22px;animation:corW 1.2s ease-in-out infinite}@keyframes corW{50%{transform:rotate(-12deg) scale(1.12)}}.corBal.hidden{display:none}"; document.head.appendChild(css);
  function mk(id,where,mode){ let b=document.getElementById(id); if(b) return b; if(!where) return null; b=document.createElement("button"); b.id=id; b.type="button"; b.className="corBal hidden"; b.innerHTML="<b>💌</b><span></span>"; b.onclick=()=>{ document.getElementById("corBtn").click(); }; if(mode==="after") where.after(b); else if(mode==="before") where.before(b); else where.prepend(b); return b; }
  function upd(){ const n=(S.letters||[]).filter(l=>l.user_id!==S.me&&!l.opened_at).length;
    const a=mk("corBalChat",document.getElementById("chat-papo"),"before"); const h=mk("corBalHome",document.getElementById("v-casa"),"prepend");
    [[a,"carta nova pra você, toca pra ler"],[h,"caixinha de correio: "+n+" carta"+(n>1?"s":"")+" pra ler"]].forEach(([x,t])=>{ if(!x) return; x.classList.toggle("hidden",!n); x.lastChild.textContent=t; }); }
  setInterval(upd,3000); setTimeout(upd,3000);
})();
