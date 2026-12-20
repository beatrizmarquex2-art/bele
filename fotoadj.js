window.__ADJ_SEL='#g-memoria input[type=file],.pzpick input[type=file],#mbot-body input[type=file]';
/* ajustar foto antes de subir: zoom, mover, girar, proporção, tirar da lista */
(function(){
  if(window.__fotoAdj) return; window.__fotoAdj=1;
  var SEL=window.__ADJ_SEL||'input[type=file][accept^="image"]';
  var css='.fadj{position:fixed;inset:0;z-index:99999;background:rgba(10,6,12,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px;color:#fff;font:14px system-ui,sans-serif}'+
  '.fadj b{font-size:15px}.fadj .fa-st{touch-action:none;background:#000;border:2px solid #fff3;border-radius:8px;overflow:hidden;position:relative}.fadj canvas{display:block;width:100%;height:100%;touch-action:none}'+
  '.fadj .fa-row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:420px}.fadj button{border:0;border-radius:12px;padding:9px 12px;background:#ffffff1f;color:#fff;font:inherit}'+
  '.fadj button[aria-pressed=true]{background:#ff5fa2}.fadj .fa-ok{background:#ff5fa2;font-weight:700;padding:11px 20px}.fadj .fa-no{background:#ffffff12;color:#ffb3c8}.fadj input[type=range]{width:min(320px,80vw)}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
  function load(f){ return new Promise(function(res){ var u=URL.createObjectURL(f), im=new Image(); im.onload=function(){ res({im:im,u:u}); }; im.onerror=function(){ res(null); }; im.src=u; }); }
  function edit(f,i,n){ return load(f).then(function(L){ if(!L) return f; return new Promise(function(done){
    var im=L.im, rot=0, zoom=1, ox=0, oy=0, ar=0; // ar: 0=original, 1=1:1, 1.333=4:3, .75=3:4
    var W=Math.min(innerWidth-24,380), maxH=innerHeight-250;
    var box=document.createElement('div'); box.className='fadj';
    box.innerHTML='<b>ajustar foto'+(n>1?' '+(i+1)+'/'+n:'')+'</b><div class="fa-st"><canvas></canvas></div><input type="range" min="1" max="4" step="0.01" value="1" aria-label="zoom">'+
      '<div class="fa-row" data-ar><button data-a="0" aria-pressed="true">original</button><button data-a="1">quadrado</button><button data-a="1.3333">4:3</button><button data-a="0.75">3:4</button><button data-r>↻ girar</button></div>'+
      '<div class="fa-row"><button class="fa-no" data-x="skip">tirar essa</button><button class="fa-no" data-x="all">cancelar tudo</button><button class="fa-ok" data-x="ok">usar ✓</button></div>';
    document.body.appendChild(box); var stg=box.querySelector('.fa-st'), cv=box.querySelector('canvas'), g=cv.getContext('2d'), rg=box.querySelector('input');
    function dims(){ var iw=rot%2?im.naturalHeight:im.naturalWidth, ih=rot%2?im.naturalWidth:im.naturalHeight; var a=ar||iw/ih; var w=W,h=W/a; if(h>maxH){ h=maxH; w=h*a; } return {iw:iw,ih:ih,w:Math.round(w),h:Math.round(h)}; }
    function draw(c,w,h,k){ var d=dims(); var s=Math.max(w/d.iw,h/d.ih)*zoom*(k||1); c.fillStyle='#000'; c.fillRect(0,0,w,h); c.save(); c.translate(w/2+ox*w*(k?1:1),h/2+oy*h); c.rotate(rot*Math.PI/2); c.scale(s,s); c.drawImage(im,-im.naturalWidth/2,-im.naturalHeight/2); c.restore(); }
    function clamp(){ var d=dims(); var s=Math.max(d.w/d.iw,d.h/d.ih)*zoom; var mx=Math.max(0,(d.iw*s-d.w)/2)/d.w, my=Math.max(0,(d.ih*s-d.h)/2)/d.h; ox=Math.max(-mx,Math.min(mx,ox)); oy=Math.max(-my,Math.min(my,oy)); }
    function paint(){ var d=dims(); stg.style.width=d.w+'px'; stg.style.height=d.h+'px'; cv.width=d.w; cv.height=d.h; clamp(); draw(g,d.w,d.h,1); }
    paint();
    var ptr={}, last=null, d0=0, z0=1;
    cv.addEventListener('pointerdown',function(e){ cv.setPointerCapture(e.pointerId); ptr[e.pointerId]=[e.clientX,e.clientY]; var k=Object.keys(ptr); if(k.length===2){ var a=ptr[k[0]],b=ptr[k[1]]; d0=Math.hypot(a[0]-b[0],a[1]-b[1])||1; z0=zoom; } });
    cv.addEventListener('pointermove',function(e){ var p=ptr[e.pointerId]; if(!p) return; var k=Object.keys(ptr); var d=dims();
      if(k.length>=2){ ptr[e.pointerId]=[e.clientX,e.clientY]; var a=ptr[k[0]],b=ptr[k[1]]; zoom=Math.max(1,Math.min(4,z0*Math.hypot(a[0]-b[0],a[1]-b[1])/d0)); rg.value=zoom; }
      else { ox+=(e.clientX-p[0])/d.w; oy+=(e.clientY-p[1])/d.h; ptr[e.pointerId]=[e.clientX,e.clientY]; } paint(); });
    function up(e){ delete ptr[e.pointerId]; } cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
    rg.addEventListener('input',function(){ zoom=+rg.value; paint(); });
    box.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return;
      if(b.hasAttribute('data-r')){ rot=(rot+1)%4; ox=oy=0; paint(); return; }
      if(b.dataset.a!=null){ ar=+b.dataset.a; ox=oy=0; box.querySelectorAll('[data-a]').forEach(function(x){ x.setAttribute('aria-pressed',String(x===b)); }); paint(); return; }
      var x=b.dataset.x; if(!x) return;
      function fin(v){ box.remove(); URL.revokeObjectURL(L.u); done(v); }
      if(x==='skip') return fin(null); if(x==='all') return fin(false);
      var d=dims(); var k=Math.min(1,1600/Math.max(d.w,d.h)); var big=Math.round(1600/Math.max(d.w,d.h)*1); var s=Math.max(1,big);
      var o=document.createElement('canvas'); var K=Math.min(4,Math.max(1,1280/Math.max(d.w,d.h))); o.width=Math.round(d.w*K); o.height=Math.round(d.h*K); var c=o.getContext('2d'); c.imageSmoothingQuality='high';
      var sc=Math.max(o.width/d.iw,o.height/d.ih)*zoom; c.fillStyle='#000'; c.fillRect(0,0,o.width,o.height); c.save(); c.translate(o.width/2+ox*o.width,o.height/2+oy*o.height); c.rotate(rot*Math.PI/2); c.scale(sc,sc); c.drawImage(im,-im.naturalWidth/2,-im.naturalHeight/2); c.restore();
      o.toBlob(function(bl){ fin(new File([bl],(f.name||'foto').replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'})); },'image/jpeg',.9);
    });
  }); }); }
  async function run(files){ var out=[]; for(var i=0;i<files.length;i++){ var r=await edit(files[i],i,files.length); if(r===false) return []; if(r) out.push(r); } return out; }
  document.addEventListener('change',function(e){ var inp=e.target; if(!inp||inp.type!=='file'||inp.__adj||!inp.matches(SEL)) return;
    var fs=[].slice.call(inp.files||[]).filter(function(f){ return /^image\//.test(f.type); }); if(!fs.length) return;
    e.stopImmediatePropagation(); e.preventDefault();
    run(fs).then(function(out){ if(!out.length){ try{ inp.value=''; }catch(_){} return; } var dt=new DataTransfer(); out.forEach(function(f){ dt.items.add(f); }); inp.__adj=1; inp.files=dt.files; inp.dispatchEvent(new Event('change',{bubbles:true})); inp.__adj=0; });
  },true);
})();
