/* ======== BELE · chat3: mais coisas pra mandar no chat (meus adesivos, enquete, sorteio, humor, bilhete, combinado).
   Tudo vai como mensagem "§{...}" igual às outras; o chat2.js chama BeleChatX.label / .bubble / .tray. ======== */
(function(){
const {S,sb,el,toast,nameOf}=window.B;
const X=window.BeleChatX={};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const hhmm=t=>{try{return new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}catch(e){return''}};
const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
const BG=['#5a1430','#3a1f5c','#14425a','#1f4a2c','#5a3a14','#4a1f3a'];
const MOODS=['🥰','😍','🤪','😋','😠','😮‍💨','😵‍💫','🤤','😴','🤒','🤔','😭','🩷','💍','🌟','🧩','🪫','🔋'];
const DICE={moeda:['cara','coroa'],dado:['1','2','3','4','5','6']};
X.label=o=>{ if(!o) return ''; switch(o.t){ case 'stkp': case 'stkf': return '🎟 figurinha'; case 'poll': return '📊 enquete: '+(o.q||''); case 'vote': return ''; case 'dice': return '🎲 sorteio: '+(o.r||''); case 'mood': return (o.e||'🫧')+' me sentindo'+(o.x?': '+o.x:''); case 'card': return '💌 '+(o.x||'bilhete'); case 'plan': return '📅 combinado: '+(o.x||''); } return ''; };
/* votos chegam como mensagens {t:"vote",id,i}; chat2 agrupa e passa aqui */
X.pm=''; X.takeMode=()=>{ const v=X.pm; X.pm=''; document.querySelectorAll('.vmrow').forEach(()=>{}); return v; };
X.isHidden=o=>!!(o&&o.t==='vote');
function urlOfP(p){ return new Promise(res=>{ if(S.urls[p]) return res(S.urls[p]); try{ signed([p]).then(()=>res(S.urls[p]||''),()=>res('')); }catch(e){ res(''); } }); }
function who(u){ return u===S.me?'você':nameOf(u); }
function votersTxt(vt,i){ return Object.entries(vt||{}).filter(([,v])=>v===i).map(([u])=>who(u)).join(', '); }
X.bubble=function(o,m,me,room,vt,send){
  if(o.t==='stkp'){ const d=el('div','stkb stkp'+(me?' me':'')); const i=el('img'); i.alt='adesivo'; i.loading='lazy'; i.decoding='async'; urlOfP(o.p).then(u=>{ i.src=u; }); d.append(i,el('small',null,hhmm(m.created_at))); return d; }
  if((o.t==='img'||o.t==='vid'||o.t==='aud')&&o.vm){ const allowed=o.vm==='once'?1:2; const seen=Object.entries((vt&&vt._s)||{}).filter(([u])=>u!==m.user_id).reduce((t,[,n])=>t+n,0); const d=el('div','cx cx-view'+(me?' me':'')); const nm=o.t==='img'?'foto':o.t==='aud'?'áudio':'vídeo'; const ic=o.t==='img'?'📷':o.t==='aud'?'🎤':'🎬';
    if(me){ d.innerHTML='<span class="cx-k">'+ic+' '+nm+(o.vm==='once'?' de visualização única':' que pode rever')+'</span><b>'+(seen>=allowed?'✓ já foi vista':seen>0?'👁 aberta '+seen+'x':'ainda não abriram')+'</b><small>você mandou · '+hhmm(m.created_at)+'</small>'; return d; }
    const left=allowed-seen; const open=left>0;
    d.innerHTML='<span class="cx-k">'+ic+' '+nm+(o.vm==='once'?' de visualização única':' · dá pra rever 1 vez')+'</span>'+(open?'<button type="button" class="btn hot sm" data-view="1">toca pra ver'+(o.vm==='rep'&&seen===1?' de novo':'')+'</button><small>'+(o.vm==='once'?'só dá pra ver 1 vez':left+' '+(left>1?'vezes':'vez')+' restante'+(left>1?'s':''))+'</small>':'<b>✓ já foi vista</b>')+'<small>'+esc(nameOf(m.user_id))+' · '+hhmm(m.created_at)+'</small>';
    const b=d.querySelector('[data-view]'); if(b) b.onclick=async e=>{ e.stopPropagation(); b.disabled=true; const u=await urlOfP(o.p); if(!u){ toast('não consegui abrir 😕'); b.disabled=false; return; } viewer(o.t,u,async()=>{ await send(room,{t:'seen',id:m.id}); if(left-1<=0){ try{ sb.storage.from('fotos').remove([o.p]); }catch(e){} } }); };
    return d; }
  if(o.t==='stkf'){ const d=el('div','stkb stkp'+(me?' me':'')); const i=el('img'); i.alt='figurinha'; i.loading='lazy'; i.src=o.f; d.append(i,el('small',null,hhmm(m.created_at))); return d; }
  if(o.t==='dice'){ const d=el('div','cx cx-dice'+(me?' me':'')); d.innerHTML='<span class="cx-k">🎲 '+esc(o.k==='moeda'?'moeda':o.k==='dado'?'dado':'sorteio')+'</span>'+(o.q?'<span class="cx-q">'+esc(o.q)+'</span>':'')+'<b class="cx-r">'+esc(o.r)+'</b><small>'+(me?'você sorteou':esc(nameOf(m.user_id))+' sorteou')+' · '+hhmm(m.created_at)+'</small>'; return d; }
  if(o.t==='mood'){ const d=el('div','cx cx-mood'+(me?' me':'')); d.innerHTML='<span class="cx-e">'+esc(o.e||'🫧')+'</span><div><b>'+(me?'você tá':esc(nameOf(m.user_id))+' tá')+' se sentindo assim</b>'+(o.x?'<p>'+esc(o.x)+'</p>':'')+'<small>'+hhmm(m.created_at)+'</small></div>'; return d; }
  if(o.t==='card'){ const d=el('div','cx cx-card'+(me?' me':'')); d.style.background='linear-gradient(135deg,'+(BG[o.bg|0]||BG[0])+',#1b0d14)'; d.innerHTML=(o.e?'<span class="cx-e">'+esc(o.e)+'</span>':'')+'<p>'+esc(o.x)+'</p><small>'+(me?'você':esc(nameOf(m.user_id)))+' · '+hhmm(m.created_at)+'</small>'; return d; }
  if(o.t==='poll'){ const d=el('div','cx cx-poll'+(me?' me':'')); const tot=Object.keys(vt||{}).length; const mine=vt&&vt[S.me];
    d.innerHTML='<span class="cx-k">📊 enquete</span><b class="cx-q">'+esc(o.q)+'</b>'+(o.o||[]).map((t,i)=>{ const n=Object.values(vt||{}).filter(v=>v===i).length; const pc=tot?Math.round(n/tot*100):0; const vs=votersTxt(vt,i);
      return '<button type="button" class="cx-opt'+(mine===i?' on':'')+'" data-vi="'+i+'"><i style="width:'+pc+'%"></i><span>'+esc(t)+'</span><em>'+(vs?esc(vs):'')+'</em></button>'; }).join('')+'<small>'+(me?'você perguntou':esc(nameOf(m.user_id))+' perguntou')+' · '+hhmm(m.created_at)+'</small>';
    d.addEventListener('click',e=>{ const b=e.target.closest('[data-vi]'); if(!b) return; e.stopPropagation(); send(room,{t:'vote',id:m.id,i:+b.dataset.vi}); }); return d; }
  if(o.t==='plan'){ const d=el('div','cx cx-plan'+(me?' me':'')); let when=''; try{ when=new Date(o.d).toLocaleString('pt-BR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}); }catch(e){}
    const mine=vt&&vt[S.me]; const yes=votersTxt(vt,1),no=votersTxt(vt,0);
    d.innerHTML='<span class="cx-k">📅 combinado</span><b class="cx-q">'+esc(o.x)+'</b><div class="cx-when">'+esc(when)+'</div><div class="cx-btns"><button type="button" class="cx-opt'+(mine===1?' on':'')+'" data-vi="1"><span>bora ✓</span><em>'+esc(yes)+'</em></button><button type="button" class="cx-opt'+(mine===0?' on':'')+'" data-vi="0"><span>nem rola</span><em>'+esc(no)+'</em></button></div><small>'+(me?'você combinou':esc(nameOf(m.user_id))+' combinou')+' · '+hhmm(m.created_at)+'</small>';
    d.addEventListener('click',e=>{ const b=e.target.closest('[data-vi]'); if(!b) return; e.stopPropagation(); send(room,{t:'vote',id:m.id,i:+b.dataset.vi}); }); return d; }
  return null; };

function viewer(kind,url,onClose){ const o=el('div','avst cxv'); o.setAttribute('role','dialog'); o.setAttribute('aria-label','ver mídia'); o.innerHTML='<div class="cxv-in"><button type="button" class="cxv-x" aria-label="fechar">✕ fechar</button>'+(kind==='img'?'<img alt="foto">':'<video controls playsinline autoplay></video>')+'</div>'; const m=o.querySelector(kind==='img'?'img':'video'); m.src=url; document.body.append(o); const close=()=>{ if(!o.isConnected) return; o.remove(); onClose&&onClose(); }; o.querySelector('.cxv-x').onclick=close; o.addEventListener('click',e=>{ if(e.target===o) close(); }); }
/* ---- criação: janelinhas simples ---- */
function modal(title,html,onOk,okTxt){ let o=document.getElementById('cxm'); if(o) o.remove(); o=el('div','avst'); o.id='cxm'; o.setAttribute('role','dialog'); o.setAttribute('aria-label',title);
  o.innerHTML='<div class="avst-in"><div class="avst-top"><b>'+title+'</b><button type="button" data-x="close" aria-label="fechar">✕</button></div>'+html+'<div class="row" style="margin-top:14px"><button type="button" class="btn primary block" data-x="ok">'+(okTxt||'mandar')+'</button></div></div>'; document.body.append(o);
  o.addEventListener('click',e=>{ if(e.target===o||e.target.closest('[data-x="close"]')){ o.remove(); return; } if(e.target.closest('[data-x="ok"]')){ if(onOk(o)!==false) o.remove(); } }); return o; }
const val=(o,s)=>(o.querySelector(s)||{}).value||'';
function pickable(o,sel,cls){ o.addEventListener('click',e=>{ const b=e.target.closest(sel); if(!b) return; o.querySelectorAll(sel).forEach(x=>x.setAttribute('aria-pressed',String(x===b))); }); }
const sel=(o,s)=>{ const b=o.querySelector(s+'[aria-pressed="true"]'); return b?b.dataset.v:''; };

function newPoll(room,send){ modal('📊 enquete',
  '<p class="muted avnote">pergunta rápida pra vocês duas decidirem. toca numa opção no chat pra votar.</p><input class="avtxt" style="text-transform:none;letter-spacing:0;font-size:16px" id="cx-q" maxlength="80" placeholder="ex.: o que a gente come hoje?">'
  +[1,2,3,4].map(i=>'<input class="avtxt cx-o" style="text-transform:none;letter-spacing:0;font-size:15px;margin-top:6px" maxlength="40" placeholder="opção '+i+(i>2?' (opcional)':'')+'">').join(''),
  o=>{ const q=val(o,'#cx-q').trim(); const opts=[...o.querySelectorAll('.cx-o')].map(x=>x.value.trim()).filter(Boolean); if(!q||opts.length<2){ toast('coloca a pergunta e pelo menos 2 opções'); return false; } send(room,{t:'poll',q,o:opts}); }); }
function newDice(room,send){ const o=modal('🎲 sorteio',
  '<p class="muted avnote">deixa a sorte decidir por vocês.</p><div class="avc"><button type="button" class="cx-m" data-v="moeda" aria-pressed="true">🪙 cara ou coroa</button><button type="button" class="cx-m" data-v="dado" aria-pressed="false">🎲 dado</button><button type="button" class="cx-m" data-v="escolha" aria-pressed="false">🎯 escolher entre opções</button></div>'
  +'<div id="cx-opts" class="hidden"><input class="avtxt cx-o" style="text-transform:none;letter-spacing:0;font-size:15px;margin-top:8px" maxlength="30" placeholder="opção 1"><input class="avtxt cx-o" style="text-transform:none;letter-spacing:0;font-size:15px;margin-top:6px" maxlength="30" placeholder="opção 2"><input class="avtxt cx-o" style="text-transform:none;letter-spacing:0;font-size:15px;margin-top:6px" maxlength="30" placeholder="opção 3 (opcional)"></div>'
  +'<input class="avtxt" style="text-transform:none;letter-spacing:0;font-size:15px;margin-top:10px" id="cx-q" maxlength="60" placeholder="sobre o quê? (opcional)">',
  o=>{ const k=sel(o,'.cx-m')||'moeda'; let list=DICE[k]; if(k==='escolha'){ list=[...o.querySelectorAll('.cx-o')].map(x=>x.value.trim()).filter(Boolean); if(list.length<2){ toast('coloca pelo menos 2 opções'); return false; } }
    const buf=new Uint32Array(1); (crypto||window.crypto).getRandomValues(buf); const r=list[buf[0]%list.length]; send(room,{t:'dice',k,r:k==='dado'?r:r,q:val(o,'#cx-q').trim().slice(0,60)||undefined}); },'sortear e mandar');
  pickable(o,'.cx-m'); o.addEventListener('click',e=>{ if(e.target.closest('.cx-m')) o.querySelector('#cx-opts').classList.toggle('hidden',sel(o,'.cx-m')!=='escolha'); }); }
function newMood(room,send){ const o=modal('🫧 como eu tô',
  '<p class="muted avnote">manda como você tá se sentindo agora.</p><div class="avc cx-moods">'+MOODS.map((e,i)=>'<button type="button" class="cx-me" data-v="'+e+'" aria-pressed="'+(i===0)+'">'+e+'</button>').join('')+'</div><input class="avtxt" style="text-transform:none;letter-spacing:0;font-size:15px;margin-top:10px" id="cx-x" maxlength="80" placeholder="quer explicar? (opcional)">',
  o=>{ send(room,{t:'mood',e:sel(o,'.cx-me')||'🥰',x:val(o,'#cx-x').trim()||undefined}); }); pickable(o,'.cx-me'); }
function newCard(room,send){ const o=modal('💌 bilhete',
  '<p class="muted avnote">um recadinho em cartão colorido.</p><textarea class="avtxt" style="text-transform:none;letter-spacing:0;font-size:16px;min-height:90px" id="cx-x" maxlength="200" placeholder="escreve aqui…"></textarea><div class="avsw" style="margin-top:8px">'+BG.map((c,i)=>'<button type="button" class="cx-bg" data-v="'+i+'" style="background:'+c+'" aria-label="cor '+(i+1)+'" aria-pressed="'+(i===0)+'"></button>').join('')+'</div><div class="avc cx-moods" style="margin-top:8px">'+['','💗','✨','🌹','🥺','🔥','🦋','🍓'].map((e,i)=>'<button type="button" class="cx-ce" data-v="'+e+'" aria-pressed="'+(i===1)+'">'+(e||'sem')+'</button>').join('')+'</div>',
  o=>{ const x=val(o,'#cx-x').trim(); if(!x){ toast('escreve o bilhete'); return false; } send(room,{t:'card',x,bg:+sel(o,'.cx-bg')||0,e:sel(o,'.cx-ce')||undefined}); }); pickable(o,'.cx-bg'); pickable(o,'.cx-ce'); }
function newPlan(room,send){ const d=new Date(Date.now()+864e5); d.setHours(20,0,0,0); const iso=new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
  modal('📅 combinado','<p class="muted avnote">marca um encontro, call ou qualquer plano. a outra responde "bora" ou "nem rola".</p><input class="avtxt" style="text-transform:none;letter-spacing:0;font-size:16px" id="cx-x" maxlength="80" placeholder="ex.: jantar e filme"><input type="datetime-local" class="avtxt" style="text-transform:none;letter-spacing:0;font-size:16px;margin-top:8px" id="cx-d" value="'+iso+'">',
  o=>{ const x=val(o,'#cx-x').trim(),dd=val(o,'#cx-d'); if(!x||!dd){ toast('coloca o que e quando'); return false; } send(room,{t:'plan',x,d:dd}); }); }

const ACTS=[['mp','🙋','quem é mais provável?'],['isso','⚖️','isto ou aquilo'],['top3','🏆','top 3'],['adivinha','🔮','adivinha minha resposta'],['quem','👀','quem de nós?'],['dia','💭','pergunta do dia'],['stop','✋','stop'],['memoria','🧠','memória'],['gartic','🎨','gartic'],['desenho','✏️','desenho junto'],['velha','⭕','jogo da velha'],['trilha','🛤️','trilha'],['puzzle','🧩','quebra-cabeça'],['espio','🕵️','espio & pinto'],['colorir2','🖍️','colorir'],['jam','🥁','jam'],['cola2','💎','colar na gente'],['avatar','👗','closet'],['listas','📝','queremos'],['correio','💌','correio']];
function newInvite(room,send){ const o=modal('🎮 chamar pra uma atividade',
  '<p class="muted avnote">escolhe o que você quer fazer. ela recebe o convite e entra com um toque.</p><div class="avc cx-acts">'+ACTS.map(([g,e,l],i)=>'<button type="button" class="cx-ac" data-v="'+g+'" aria-pressed="'+(i===0)+'">'+e+' '+l+'</button>').join('')+'</div><input class="avtxt" style="text-transform:none;letter-spacing:0;font-size:15px;margin-top:10px" id="cx-x" maxlength="80" placeholder="recadinho (opcional) ex.: tô entediada 🥺">',
  o=>{ const g=sel(o,'.cx-ac')||'mp'; const a=ACTS.find(x=>x[0]===g)||ACTS[0]; const note=val(o,'#cx-x').trim(); send(room,{t:'inv',g,l:'bora '+a[2]+'? '+a[1]+(note?' — '+note:'')}); },'chamar'); pickable(o,'.cx-ac'); }
/* ---- meus adesivos (biblioteca do avatar) ---- */
async function libOf(){ try{ const {data}=await sb.from('games').select('*').eq('id','adesivos_'+S.me).maybeSingle(); return (data&&data.state&&data.state.list)||[]; }catch(e){ return []; } }
function dataBlob(u){ return fetch(u).then(r=>r.blob()); }
async function sendSticker(room,send,png){ try{ toast('mandando adesivo…'); const blob=await dataBlob(png); const path=S.me+'/chat/'+rid()+'.png'; const {error}=await sb.storage.from('fotos').upload(path,blob,{contentType:'image/png',upsert:false}); if(error) throw error; await send(room,{t:'stkp',p:path}); }catch(e){ toast('não consegui mandar o adesivo 😕'); } }
X.tray=function(tray,room,send,close){
  tray.append(el('div','label','meus adesivos 🎟'));
  const row=el('div','trow wrap cxstk'); tray.append(row);
  const fill=async()=>{ row.innerHTML=''; const lib=await libOf(); if(!lib.length){ const p=el('p','muted','nenhum ainda. no closet, toca em “🎟 virar adesivo” e guarda o seu.'); p.style.fontSize='12px'; row.append(p); return; }
    lib.forEach(x=>{ const b=el('button','cxstkb'); b.type='button'; b.setAttribute('aria-label','mandar '+x.name); const i=el('img'); i.src=x.png; i.alt=x.name; b.append(i); b.onclick=()=>{ close(); sendSticker(room,send,x.png); }; row.append(b); }); };
  const old=tray.classList; const obs=new MutationObserver(()=>{ if(!tray.classList.contains('hidden')) fill(); }); obs.observe(tray,{attributes:true,attributeFilter:['class']});
  /* figurinhas do pacote (stickers/stickers.json, se existir) */
  fetch('stickers/stickers.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{ const L=j&&j.list; if(!L||!L.length) return; const lab=el('div','label','figurinhas 🧷'); const rw=el('div','trow wrap cxstk'); L.forEach(x=>{ const b=el('button','cxstkb'); b.type='button'; b.setAttribute('aria-label',x.n||'figurinha'); const i=el('img'); i.src='stickers/t/'+x.f; i.alt=x.n||''; i.loading='lazy'; b.append(i); b.onclick=()=>{ close(); send(room,{t:'stkf',f:'stickers/'+x.f}); }; rw.append(b); }); const ref=tray.children[1]||null; tray.insertBefore(lab,ref); tray.insertBefore(rw,ref); }).catch(()=>{});
  tray.append(el('div','label','como mandar a próxima foto/vídeo 📸'));
  const vr=el('div','avc'); const OPTS=[['','normal'],['once','1️⃣ visualização única'],['rep','🔁 pode rever 1 vez']];
  const paintV=()=>{ vr.innerHTML=''; OPTS.forEach(([v,l])=>{ const b=el('button',null,l); b.type='button'; b.setAttribute('aria-pressed',String(X.pm===v)); b.onclick=()=>{ X.pm=v; paintV(); }; vr.append(b); }); };
  paintV(); tray.append(vr); const vn=el('p','muted','vale só pra foto e vídeo, e só pra próxima que você mandar (depois volta pra normal). o resto sempre é normal.'); vn.style.fontSize='12px'; tray.append(vn);
  tray.append(el('div','label','criar e mandar ✨'));
  const g=el('div','trow wrap'); [['📊','enquete',newPoll],['🎲','sorteio',newDice],['🫧','como eu tô',newMood],['🎮','chamar pra jogar',newInvite]].forEach(([e,l,fn])=>{ const b=el('button','tbuzz'); b.type='button'; b.innerHTML='<span>'+e+'</span>'+l; b.onclick=()=>{ close(); fn(room,send); }; g.append(b); }); tray.append(g); };
})();
