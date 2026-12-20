const AVO={
  skins:['#f6dcc6','#ecc4a2','#dca681','#c48a62','#a26a46','#7c4a2e','#55301e'],
  hairC:[['Preto','#1e1719'],['Castanho escuro','#3b2418'],['Chocolate','#5c3a24'],['Cobre','#a5492a'],['Mel','#c8954f'],['Platinado','#e8dcc0'],['Vermelho','#c41e30'],['Vinho','#5a1d29'],['Rosa antigo','#c98a93'],['Azul noite','#2a3550']],
  eyes:[['Escuros','#2a1a14'],['Castanhos','#6b4226'],['Mel','#a8742c'],['Verdes','#5f7a4a'],['Azuis','#4f6f8f'],['Cinza','#7c8288']],
  lips:[['Nude','#b8706a'],['Rosado','#c96b78'],['Vermelho','#b3121f'],['Vinho','#6b1a2a'],['Marrom','#7a3e2c']],
  cloth:[['Preto','#1d1a1f'],['Grafite','#3a363d'],['Branco','#efe9df'],['Marfim','#e3d3b6'],['Vermelho','#c41e30'],['Vinho','#5a1d29'],['Sálvia','#74816D'],['Oliva','#5c5a3a'],['Latão','#AE895F'],['Caramelo','#9a5f32'],['Jeans','#3d5878'],['Marinho','#232c45'],['Rosa queimado','#c47c7c']],
  hair:[['liso','Longo liso'],['chanel','Chanel com franja'],['cacheado','Cacheado volumoso'],['ondulado','Ondulado médio'],['rabo','Rabo alto'],['coque','Coque alto'],['pixie','Pixie'],['trancas','Tranças longas']],
  brows:[['retas','Retas'],['arqueadas','Arqueadas'],['grossas','Grossas']],
  mouth:[['sorriso','Sorriso'],['serio','Sério'],['aberto','Risada']],
  top:[['tee','Camiseta oversized'],['banda','Camiseta de banda'],['camisa','Camisa oversized'],['moletom','Moletom'],['golaalta','Gola alta'],['regata','Regata']],
  outer:[['nada','Nada por cima'],['blazer','Blazer'],['couro','Jaqueta de couro'],['jeansj','Jaqueta jeans'],['trench','Sobretudo'],['cardigan','Cardigã'],['college','Jaqueta college']],
  bottom:[['pantalona','Pantalona'],['alfaiataria','Alfaiataria reta'],['jeans','Jeans reto'],['cargo','Cargo'],['plissada','Saia plissada midi'],['mini','Minissaia'],['longa','Saia longa']],
  shoes:[['tenis','Tênis de lona'],['canoalto','Tênis cano alto'],['coturno','Coturno'],['mocassim','Mocassim'],['salto','Bota de salto']],
  acc:[['fones','Fones'],['boina','Boina'],['bone','Boné'],['redondos','Óculos redondos'],['escuros','Óculos escuros'],['argolas','Argolas'],['colar','Colar com estrela'],['bolsa','Bolsa tiracolo'],['baquetas','Baquetas']],
  scenes:[['quarto','Quarto'],['palco','Palco'],['rua','Rua à noite'],['estudio','Estúdio'],['biblioteca','Biblioteca'],['liso','Fundo liso']],
  plain:['#F3E7D4','#1B181D','#48151F','#74816D','#D92031']
};
function defaultLook(){return {skin:2,hair:'ondulado',hairC:1,eyes:1,brows:'retas',lips:1,mouth:'sorriso',blush:true,freckles:false,mark:false,liner:false,
  top:'tee',topC:2,outer:'blazer',outerC:0,bottom:'pantalona',bottomC:0,shoes:'tenis',shoesC:2,acc:{fones:true,baquetas:true},scene:'quarto',plainC:0}}
function avShade(hex,amt){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const t=amt<0?0:255,p=Math.abs(amt);
  r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
/* desenha o personagem em 48×80 */
function avDrawChar(L){
  const cv=document.createElement('canvas');cv.width=48;cv.height=80;const g=cv.getContext('2d');
  const R=(x,y,w,h,c)=>{if(w<=0||h<=0) return;g.fillStyle=c;g.fillRect(x,y,w,h)};const P=(pts,c)=>{g.fillStyle=c;pts.forEach(([x,y])=>g.fillRect(x,y,1,1))};
  const SP=(sp,c)=>{g.fillStyle=c;sp.forEach(([y,a,b])=>{if(b>=a) g.fillRect(a,y,b-a+1,1)})};
  const S=AVO.skins[L.skin],S2=avShade(S,-.16),H=AVO.hairC[L.hairC][1],HD=avShade(H,-.28),HL=avShade(H,.22);
  const col=i=>AVO.cloth[i][1];const TC=col(L.topC),TD=avShade(TC,-.22),TL=avShade(TC,.2);
  const OC=col(L.outerC),OD=avShade(OC,-.24),OL=avShade(OC,.2);const BC=col(L.bottomC),BD=avShade(BC,-.24),BL=avShade(BC,.18);
  const FC=col(L.shoesC),FD=avShade(FC,-.25),FL=avShade(FC,.25);
  const accC=k=>col((L.accC||{})[k]!=null?L.accC[k]:({bone:0,fones:4,celular:0,meias:2})[k]||0);
  const range=(a,b)=>{const o=[];for(let i=a;i<=b;i++) o.push(i);return o};
  /* --- cabelo de trás --- */
  const hb=L.hair;
  if(hb==='liso') {SP(range(8,46).map(y=>[y,y<10?15:14,y<10?32:33]),HD)}
  if(hb==='chanel') SP(range(8,27).map(y=>[y,14,33]),HD);
  if(hb==='ondulado') SP(range(8,37).map(y=>{const w=[0,1,1,0][y%4];return [y,13+w,34-w]}),HD);
  if(hb==='cacheado'){for(let y=0;y<34;y++)for(let x=6;x<42;x++){const dx=x-23.5,dy=y-15.5,a=Math.atan2(dy,dx);if(Math.hypot(dx,dy*1.05)<=14.2+1.3*Math.sin(a*9)) R(x,y,1,1,(x+y)%5===0?avShade(HD,-.12):HD)}}
  if(hb==='rabo'){SP([[2,22,26],[3,21,27],[4,21,29],[5,22,31],[6,27,33]].concat(range(7,20).map(y=>[y,31,35]),range(21,28).map(y=>[y,31,34]),range(29,33).map(y=>[y,32,33])),HD);P([[28,4],[29,4],[28,5],[29,5]],'#AE895F')}
  if(hb==='coque'){for(let y=0;y<8;y++)for(let x=19;x<30;x++) if(Math.hypot(x-24,y-4)<=4.4) R(x,y,1,1,(x+y)%3?HD:avShade(HD,-.12));R(21,7,6,1,'#AE895F')}
  if(hb==='pixie') SP(range(7,18).map(y=>[y,15,32]),HD);
  if(hb==='trancas'){for(let y=8;y<=58;y++){const a=y<10?15:13,b=y<10?32:34;for(let x=a;x<=b;x++) R(x,y,1,1,((y+(x%2)*2)%4===0)?avShade(HD,-.18):HD)}}
  if(hb==='franja') SP(range(8,46).map(y=>[y,y<10?15:14,y<10?32:33]),HD);
  if(hb==='bob') SP(range(8,24).map(y=>[y,14,33]),HD);
  if(hb==='afro'){for(let y=0;y<30;y++)for(let x=5;x<43;x++){const dx=x-23.5,dy=y-13.5;if(Math.hypot(dx,dy*1.08)<=16) R(x,y,1,1,(x*3+y*5)%7===0?avShade(HD,-.14):HD)}}
  if(hb==='wolf') SP(range(8,34).map(y=>{const j=y>28?((y+1)%3):0;return [y,13+j,34-j]}),HD);
  if(hb==='chiquinha'){SP(range(8,14).map(y=>[y,15,32]),HD);for(const cx of [11,36]) for(let y=12;y<36;y++){const w=y<16?(y-11):y>31?Math.max(1,36-y):5;R(cx-Math.floor(w/2),y,w,1,(y%3===0)?avShade(HD,-.15):HD)}}
  if(hb==='meiopreso'){SP(range(8,40).map(y=>{const w=[0,1,1,0][y%4];return [y,13+w,34-w]}),HD);for(let y=1;y<7;y++)for(let x=20;x<28;x++) if(Math.hypot(x-23.5,y-4)<=3.6) R(x,y,1,1,HD)}
  if(hb==='curto') SP(range(7,15).map(y=>[y,15,32]),HD);
  /* --- corpo --- */
  SP(range(48,72).map(y=>[y,18,22]).concat(range(48,72).map(y=>[y,25,29])),S);R(22,52,1,20,S2);R(25,52,1,20,S2);
  SP([[29,16,31],[30,15,32]].concat(range(31,47).map(y=>[y,16,31])),S);
  R(13,31,3,20,S);R(32,31,3,20,S);R(14,30,2,1,S);R(32,30,2,1,S);R(13,51,3,3,S);R(32,51,3,3,S);P([[16,51],[31,51]],S);R(15,31,1,20,S2);R(32,31,1,20,S2);
  R(22,26,4,4,S);R(22,26,4,1,S2);
  /* --- parte de baixo --- */
  const bt=L.bottom;
  if(bt==='pantalona'){for(let y=49;y<=72;y++){const w=Math.floor((y-49)/8);R(16-w,y,23-16+w+1-0,1,BC);R(24,y,8+w,1,BC)}R(23,52,2,21,BD);R(13,72,11,1,BD);R(24,72,11,1,BD);R(19,50,1,20,BL);R(28,50,1,20,BL)}
  if(bt==='alfaiataria'||bt==='jeans'){R(17,49,7,24,BC);R(24,49,7,24,BC);R(23,51,2,22,BD);R(20,50,1,22,bt==='jeans'?BC:BL);R(27,50,1,22,bt==='jeans'?BC:BL);
    if(bt==='jeans'){for(let y=51;y<70;y+=2){P([[17,y],[30,y]],BL)}R(17,70,7,2,BL);R(24,70,7,2,BL);P([[18,50],[19,51],[29,50],[28,51]],BD)}}
  if(bt==='cargo'){R(16,49,8,24,BC);R(24,49,8,24,BC);R(23,51,2,22,BD);R(14,56,3,7,BD);R(31,56,3,7,BD);R(15,57,2,5,BC);R(31,57,2,5,BC);R(16,70,8,2,BD);R(24,70,8,2,BD)}
  if(bt==='plissada'){for(let y=49;y<=63;y++){const w=Math.floor((y-49)/4);R(16-w,y,16+2*w,1,BC);if(y>50) for(let x=17-w;x<31+w;x+=3) R(x,y,1,1,BD)}R(13,63,22,1,BD)}
  if(bt==='mini'){for(let y=49;y<=56;y++){const w=y>52?1:0;R(16-w,y,16+2*w,1,BC)}R(15,56,18,1,BD);for(let x=18;x<30;x+=4) R(x,51,1,5,BD)}
  if(bt==='longa'){for(let y=49;y<=72;y++){const w=Math.floor((y-49)/6);R(16-w,y,16+2*w,1,BC)}for(let x=18;x<31;x+=5) R(x,56,1,16,BD);R(12,72,24,1,BD)}
  if(bt==='bermuda'){R(16,49,8,13,BC);R(24,49,8,13,BC);R(23,51,2,11,BD);R(16,61,8,1,BD);R(24,61,8,1,BD);R(19,50,1,10,BL);R(28,50,1,10,BL)}
  if(bt==='short'){R(16,49,8,7,BC);R(24,49,8,7,BC);R(23,51,2,5,BD);R(16,55,8,1,BD);R(24,55,8,1,BD)}
  if(bt==='shortjeans'){R(16,49,8,4,BC);R(24,49,8,4,BC);R(23,51,2,2,BD);for(let x=16;x<32;x+=2) P([[x,53]],'#efe9df');P([[18,50],[29,50]],BL)}
  if(bt==='legging'){R(18,49,6,24,BC);R(24,49,6,24,BC);R(23,51,1,22,BD);R(24,51,1,22,BD)}
  R(16,47,16,2,BD);
  /* --- calçados --- */
  const sh=L.shoes;const foot=(x0,dir)=>{const X=dir<0?x0:x0;return X};
  if(sh==='tenis'){R(16,73,7,3,FC);R(25,73,7,3,FC);R(15,76,8,1,'#efe9df');R(25,76,8,1,'#efe9df');P([[18,73],[20,73],[27,73],[29,73]],FD);R(16,74,2,2,FL);R(30,74,2,2,FL)}
  if(sh==='canoalto'){R(17,70,6,6,FC);R(16,73,1,3,FC);R(25,70,6,6,FC);R(31,73,1,3,FC);R(15,76,8,1,'#efe9df');R(25,76,8,1,'#efe9df');P([[19,71],[19,73],[27,71],[27,73]],FL);P([[21,72],[26,72]],'#efe9df')}
  if(sh==='coturno'){R(17,67,6,9,FC);R(15,73,2,3,FC);R(25,67,6,9,FC);R(31,73,2,3,FC);R(15,76,8,1,FD);R(25,76,8,1,FD);R(15,77,8,1,'#0D0B0D');R(25,77,8,1,'#0D0B0D');for(let y=68;y<73;y+=2) P([[19,y],[20,y],[27,y],[28,y]],FL)}
  if(sh==='mocassim'){R(16,74,7,2,FC);R(25,74,7,2,FC);R(15,76,8,1,FD);R(25,76,8,1,FD);P([[19,74],[20,74],[27,74],[28,74]],FL);R(18,73,4,1,S);R(26,73,4,1,S)}
  if(sh==='salto'){R(18,63,5,13,FC);R(16,74,2,2,FC);R(25,63,5,13,FC);R(30,74,2,2,FC);R(16,76,6,1,FD);R(26,76,6,1,FD);R(22,76,1,2,FD);R(25,76,1,2,FD);R(19,64,1,10,FL);R(26,64,1,10,FL)}
  /* --- parte de cima --- */
  const tp=L.top;
  const sleeveShort=()=>{SP([[30,12,15],[31,11,15]].concat(range(32,39).map(y=>[y,10,15])),TC);SP([[30,32,35],[31,32,36]].concat(range(32,39).map(y=>[y,32,37])),TC);R(10,39,6,1,TD);R(32,39,6,1,TD);R(15,32,1,7,TD);R(32,32,1,7,TD)};
  const sleeveLong=(c,d,l,cuff)=>{SP([[30,12,15],[31,11,15]].concat(range(32,50).map(y=>[y,y<40?10:11,15])),c);SP([[30,32,35],[31,32,36]].concat(range(32,50).map(y=>[y,32,y<40?37:36])),c);R(15,32,1,18,d);R(32,32,1,18,d);if(cuff){R(11,48,5,2,cuff);R(32,48,5,2,cuff)}};
  if(tp==='tee'||tp==='banda'){sleeveShort();SP([[29,15,32],[30,14,33]].concat(range(31,52).map(y=>[y,14,33])),TC);R(14,52,20,1,TD);R(33,31,1,21,TD);R(19,44,1,8,TD);R(28,44,1,8,TD);
    SP([[29,21,26],[30,22,25]],S);P([[20,29],[27,29],[21,30],[26,30]],TD);R(22,31,4,1,TD);
    if(tp==='banda'){if(window.AVV2&&AVV2.drawIcon9){const lum=parseInt(TC.slice(1,3),16)*.3+parseInt(TC.slice(3,5),16)*.59+parseInt(TC.slice(5,7),16)*.11;const ink=lum>140?'#1b1719':'#f4efe6';AVV2.drawIcon9((x,y,w,h,c)=>R(x,y,w,h,c),'caveira',20,32,ink,1);R(19,42,10,1,ink);R(21,44,6,1,ink)}else{SP([[34,23,24],[35,23,24],[36,20,27],[37,21,26],[38,22,25],[39,21,22],[39,25,26],[40,20,21],[40,26,27]],'#D92031');R(20,43,8,1,TL);R(21,45,6,1,TL)}}}
  if(tp==='camisa'){sleeveLong(TC,TD,TL,TL);SP([[29,15,32],[30,14,33]].concat(range(31,53).map(y=>[y,14,33])),TC);R(14,53,20,1,TD);R(33,31,1,22,TD);
    SP([[29,22,25],[30,23,24],[31,23,24]],S);SP([[28,20,20],[29,20,21],[30,21,22],[28,27,27],[29,26,27],[30,25,26]],TL);R(24,32,1,21,TD);[34,38,42,46,50].forEach(y=>P([[23,y]],TL))}
  if(tp==='moletom'){sleeveLong(TC,TD,TL,TD);SP([[29,15,32],[30,14,33]].concat(range(31,52).map(y=>[y,14,33])),TC);R(14,50,20,3,TD);for(let x=15;x<33;x+=2) R(x,51,1,2,TC);
    SP([[27,17,21],[27,26,30],[28,16,21],[28,26,31],[29,17,22],[29,25,30]],TD);R(18,42,12,7,TD);R(19,43,10,5,TC);R(22,30,1,6,'#efe9df');R(25,30,1,6,'#efe9df')}
  if(tp==='golaalta'){SP([[29,16,31],[30,15,32]].concat(range(31,50).map(y=>[y,16,31])),TC);R(16,49,16,1,TD);R(31,31,1,18,TD);
    SP([[30,13,15]].concat(range(31,50).map(y=>[y,13,15])),TC);SP([[30,32,34]].concat(range(31,50).map(y=>[y,32,34])),TC);R(13,49,3,2,TD);R(32,49,3,2,TD);R(15,31,1,18,TD);R(32,31,1,18,TD);
    R(21,25,6,5,TC);P([[22,26],[22,28],[24,26],[24,28],[26,26],[26,28]],TD)}
  if(tp==='regata'){R(17,30,14,20,TC);R(18,28,2,2,TC);R(28,28,2,2,TC);SP([[30,21,26],[31,22,25]],S);R(17,49,14,1,TD);R(30,31,1,18,TD)}
  const teeBody=(c,d,y1)=>{SP([[29,15,32],[30,14,33]].concat(range(31,y1).map(y=>[y,14,33])),c);R(14,y1,20,1,d);R(33,31,1,y1-31,d);SP([[29,21,26],[30,22,25]],S);P([[20,29],[27,29],[21,30],[26,30]],d);R(22,31,4,1,d)};
  if(tp==='mlonga'){sleeveLong(TC,TD,TL,TD);teeBody(TC,TD,52)}
  if(tp==='sobreposta'){const T2=col(L.top2C==null?0:L.top2C),T2D=avShade(T2,-.22);sleeveLong(T2,T2D,avShade(T2,.2),T2D);sleeveShort();teeBody(TC,TD,52)}
  if(tp==='cropped'){sleeveShort();teeBody(TC,TD,43)}
  if(tp==='listrada'){sleeveShort();teeBody(TC,TD,52);for(let y=33;y<52;y+=3) R(14,y,20,1,TL);for(let y=33;y<39;y+=3){R(10,y,6,1,TL);R(32,y,6,1,TL)}}
  if(tp==='polo'){sleeveShort();teeBody(TC,TD,52);SP([[28,19,22],[29,19,23],[28,25,28],[29,24,28]],TL);R(23,30,2,6,TD);P([[24,32],[24,34]],TL)}
  /* --- por cima --- */
  const ot=L.outer;
  const panels=(y0,y1,flare,vEnd)=>{for(let y=y0;y<=y1;y++){const f=flare&&y>y1-10?Math.floor((y-(y1-10))/4):0;const xe=y<vEnd?18+Math.floor((y-y0)/3):22,xs=y<vEnd?29-Math.floor((y-y0)/3):25;
    R(13-f,y,xe-13+f+1,1,OC);R(xs,y,34+f-xs+1,1,OC);if(y<vEnd){P([[xe,y],[xs,y]],OL)}}R(13,y1,10,1,OD);R(25,y1,10,1,OD)};
  if(ot==='colete'||ot==='puffer'){const pf=ot==='puffer'?1:0;for(let y=29;y<=50;y++){const xe=y<41?18+Math.floor((y-29)/3):22,xs=y<41?29-Math.floor((y-29)/3):25;R(14-pf,y,xe-14+pf+1,1,OC);R(xs,y,34+pf-xs,1,OC);if(y<41) P([[xe,y],[xs,y]],OL)}R(14-pf,50,9+pf,1,OD);R(25,50,9+pf,1,OD);if(pf){for(let y=32;y<50;y+=3){R(13,y,10,1,OD);R(25,y,10,1,OD)}}else{R(16,44,4,1,OD);R(28,44,4,1,OD)}}
  if(ot!=='nada'&&ot!=='colete'&&ot!=='puffer'){
    const slC=ot==='college'?'#e3d3b6':OC,slD=avShade(slC,-.2);
    SP([[29,12,15],[30,11,15]].concat(range(31,51).map(y=>[y,y<40?10:11,15])),slC);SP([[29,32,35],[30,32,36]].concat(range(31,51).map(y=>[y,32,y<40?37:36])),slC);R(15,31,1,19,slD);R(32,31,1,19,slD);
    if(ot==='blazer'){panels(29,54,false,41);P([[22,43]],OD);R(15,47,5,1,OD);R(28,47,5,1,OD);R(11,50,5,1,OL);R(32,50,5,1,OL);P([[17,32],[30,32]],OD)}
    if(ot==='couro'){panels(29,47,false,38);R(13,46,22,2,OD);for(let y=40;y<46;y+=2) P([[22,y],[25,y]],OL);P([[16,30],[17,31],[31,30],[30,31]],OL);R(11,48,5,2,OD);R(32,48,5,2,OD)}
    if(ot==='jeansj'){panels(29,48,false,39);R(13,47,22,2,OD);R(15,34,5,4,OL);R(16,35,3,2,OC);R(28,34,5,4,OL);R(29,35,3,2,OC);R(18,39,1,8,OD);R(29,39,1,8,OD);R(11,48,5,2,OL);R(32,48,5,2,OL)}
    if(ot==='trench'){panels(29,64,true,40);R(13,41,22,2,OD);R(22,41,4,2,'#AE895F');P([[19,34],[19,38],[28,34],[28,38]],OD);R(11,48,5,2,OD);R(32,48,5,2,OD)}
    if(ot==='cardigan'){panels(29,52,false,44);for(let y=33;y<52;y+=4) P([[22,y]],OL);R(13,50,10,2,OD);R(25,50,10,2,OD);R(11,48,5,2,OD);R(32,48,5,2,OD)}
    if(ot==='flanela'){panels(29,53,false,44);for(let y=31;y<53;y+=3){R(13,y,10,1,OD);R(25,y,10,1,OD)}for(let x=14;x<34;x+=4) R(x,31,1,22,OL);for(let y=31;y<50;y+=3){R(10,y,6,1,OD);R(32,y,6,1,OD)}}
    if(ot==='college'){panels(29,48,false,37);R(13,46,22,3,OD);R(13,47,22,1,'#D92031');R(11,47,5,3,OD);R(32,47,5,3,OD);SP([[35,17,17],[36,16,18],[37,15,19],[38,16,18],[39,15,15],[39,19,19]],'#D92031')}
  }
  /* --- colar e bolsa --- */
  const ac=L.acc||{};
  if(ac.colar){P([[20,30],[27,30],[21,31],[26,31]],'#AE895F');R(22,32,4,1,'#AE895F');R(23,33,2,2,'#D92031')}
  if(ac.choker){R(21,27,6,1,'#1b1416');P([[23,28],[24,28]],'#AE895F')}
  if(ac.relogio){R(13,50,3,3,'#2b2730');R(13,51,3,1,'#c9a84a');P([[14,51]],'#f6ecc8');P([[13,50],[15,50]],'#4a4450')}
  if(ac.meias&&!['coturno','salto'].includes(L.shoes)){R(17,64,6,6,accC('meias'));R(25,64,6,6,accC('meias'));R(17,64,6,1,avShade(accC('meias'),.2));R(25,64,6,1,avShade(accC('meias'),.2))}
  if(ac.celular){const pc=accC('celular');R(32,45,5,8,pc);R(33,46,3,5,'#9fd0ff');P([[34,51]],avShade(pc,.3))}
  if(ac.bolsa){for(let i=0;i<=16;i++) R(Math.round(32-i*15/16),29+i,1,1,'#3a1019');R(10,45,8,8,'#7a2433');R(10,45,8,3,'#5a1d29');P([[13,48],[14,48]],'#AE895F')}
  /* --- cabeça --- */
  SP([[9,19,28],[10,18,29]].concat(range(11,21).map(y=>[y,17,30]),[[22,18,29],[23,19,28],[24,20,27],[25,21,26]]),S);
  R(16,15,1,4,S);R(31,15,1,4,S);P([[16,16],[31,16]],S2);R(17,21,1,1,S2);R(30,21,1,1,S2);
  /* rosto */
  const E=AVO.eyes[L.eyes][1],LIP=window.AVV2?AVV2.lip(L):AVO.lips[L.lips][1],lash='#1b1416',brow=avShade(H,-.35);
  const newEye=!!(window.AVV2&&AVV2.has(L));
  if(!newEye){R(19,16,3,1,lash);R(26,16,3,1,lash);R(20,17,2,2,E);R(26,17,2,2,E);P([[20,17],[26,17]],'#f3e7d4')}
  if(L.liner) P([[18,15],[29,15]],lash);
  const nb_=window.AVV2&&AVV2.brows(g,L,brow);
  if(!nb_&&L.brows==='retas'){R(19,14,3,1,brow);R(26,14,3,1,brow)}
  if(!nb_&&L.brows==='arqueadas'){P([[19,14],[20,13],[21,13],[28,14],[27,13],[26,13]],brow)}
  if(!nb_&&L.brows==='grossas'){R(19,13,3,2,brow);R(26,13,3,2,brow)}
  if(newEye) AVV2.eyes(g,L,{E,lash,S});
  R(23,20,2,1,S2);
  if(L.mouth==='serio') R(23,22,2,1,LIP);
  if(L.mouth==='sorriso'){R(23,22,2,1,LIP);P([[22,21],[25,21]],LIP)}
  if(L.mouth==='aberto'){R(22,22,4,1,LIP);R(23,21,2,1,LIP);R(23,22,2,1,'#f3e7d4');R(23,23,2,1,LIP)}
  if(window.AVV2) AVV2.mouth(g,L,LIP);
  if(L.blush){g.fillStyle='rgba(222,104,112,.45)';g.fillRect(18,20,2,1);g.fillRect(28,20,2,1)}
  if(L.blushA&&window.AVV2) AVV2.blushAnime(g);
  if(L.freckles) P([[19,19],[21,20],[26,20],[28,19],[20,21],[27,21]],avShade(S,-.3));
  if(L.mark) P([[28,22]],'#3a2420');
  /* --- cabelo da frente --- */
  const cap=[[5,20,27],[6,18,29],[7,17,30],[8,16,31],[9,16,31],[10,16,31],[11,16,31]];
  const shine=()=>{R(20,7,3,1,HL);P([[19,8],[21,8]],HL)};
  if(hb==='liso'){SP(cap,H);SP(range(12,44).map(y=>[y,15,17]),H);SP(range(12,44).map(y=>[y,30,32]),H);SP([[12,18,22],[13,18,19]],H);P([[17,44],[30,44]],HD);shine()}
  if(hb==='chanel'){SP(cap,H);SP([[12,17,30],[13,17,30]],H);P([[17,14],[19,14],[21,14],[24,14],[26,14],[28,14],[30,14]],H);SP(range(12,26).map(y=>[y,15,17]),H);SP(range(12,26).map(y=>[y,30,32]),H);SP([[26,14,18],[27,15,17],[26,29,33],[27,30,32]],H);shine()}
  if(hb==='ondulado'){SP(cap,H);SP([[12,17,21],[13,17,19],[14,17,18],[12,26,30],[13,28,30],[14,29,30]],H);SP(range(12,36).map(y=>{const o=(y%4<2)?0:1;return [y,14+o,17]}),H);SP(range(12,36).map(y=>{const o=(y%4<2)?0:1;return [y,30,33-o]}),H);shine()}
  if(hb==='cacheado'){SP(cap,H);for(let x=17;x<=30;x++) if(x%2===0) R(x,12,1,1,H);SP(range(12,27).map(y=>[y,13+(y%3===0?1:0),17]),H);SP(range(12,27).map(y=>[y,30,34-(y%3===0?1:0)]),H);
    for(let x=14;x<34;x+=3) P([[x,5+(x%2)]],HL);P([[19,6],[25,5],[29,7]],HL)}
  if(hb==='rabo'){SP(cap,H);SP(range(12,17).map(y=>[y,16,17]),H);SP(range(12,17).map(y=>[y,30,31]),H);R(18,8,12,1,HL)}
  if(hb==='coque'){SP(cap,H);P([[17,12],[17,13],[30,12],[30,13],[16,14],[31,14]],H);R(19,8,10,1,HL)}
  if(hb==='pixie'){SP(cap,H);SP([[12,17,25],[13,17,22],[14,17,19]],H);SP(range(12,17).map(y=>[y,16,17]),H);SP(range(12,17).map(y=>[y,30,31]),H);shine()}
  if(hb==='trancas'){SP(cap,H);R(24,5,1,6,S2);for(let y=12;y<=56;y++){for(const x of [14,15,16,17,30,31,32,33]) R(x,y,1,1,((y+(x%2)*2)%4===0)?HD:H)}R(16,8,16,1,HL)}
  if(hb==='franja'){SP(cap,H);SP([[12,17,30],[13,17,30],[14,17,30]],H);P([[18,15],[21,15],[24,15],[27,15],[29,15]],H);SP(range(12,44).map(y=>[y,15,17]),H);SP(range(12,44).map(y=>[y,30,32]),H);shine()}
  if(hb==='bob'){SP(cap,H);SP([[12,17,23],[13,17,20],[14,17,18]],H);SP(range(12,24).map(y=>[y,15,17]),H);SP(range(12,24).map(y=>[y,30,32]),H);SP([[24,14,17],[24,30,33]],H);shine()}
  if(hb==='afro'){SP(cap,H);for(let x=15;x<=32;x++) if(x%2) R(x,11+(x%3===0?1:0),1,1,H);SP(range(10,26).map(y=>[y,11,16]),H);SP(range(10,26).map(y=>[y,31,36]),H);for(let i=0;i<14;i++) P([[8+((i*7)%32),2+((i*5)%22)]],HL)}
  if(hb==='wolf'){SP(cap,H);SP([[12,17,30],[13,17,22],[13,25,30],[14,17,19],[14,28,30]],H);P([[20,14],[26,14]],H);SP(range(12,30).map(y=>[y,14+(y%4===0?1:0),17]),H);SP(range(12,30).map(y=>[y,30,33-(y%4===0?1:0)]),H);shine()}
  if(hb==='chiquinha'){SP(cap,H);SP([[12,17,22],[13,17,19]],H);SP(range(12,17).map(y=>[y,16,17]),H);SP(range(12,17).map(y=>[y,30,31]),H);R(13,13,3,2,'#D92031');R(32,13,3,2,'#D92031');shine()}
  if(hb==='meiopreso'){SP(cap,H);SP([[12,17,21],[13,17,19],[12,26,30],[13,28,30]],H);SP(range(12,38).map(y=>{const o=(y%4<2)?0:1;return [y,14+o,17]}),H);SP(range(12,38).map(y=>{const o=(y%4<2)?0:1;return [y,30,33-o]}),H);R(21,6,6,1,'#AE895F');shine()}
  if(hb==='curto'){SP(cap,H);SP([[12,17,26],[13,17,23],[14,17,19]],H);SP(range(12,18).map(y=>[y,16,17]),H);SP(range(12,16).map(y=>[y,30,31]),H);shine()}
  if(L.acc&&L.acc.piercing) P([[22,21]],'#e8e0d0');
  /* --- acessórios da cabeça --- */
  if(ac.boina){SP([[3,24,24],[4,19,30],[5,17,32],[6,16,33],[7,16,33],[8,16,32]],'#5a1d29');R(16,9,16,1,'#3a1019');P([[19,5],[21,4]],'#7a2433')}
  if(ac.bone){const bc=accC('bone'),bd=avShade(bc,-.25);SP([[3,20,27],[4,18,29],[5,16,31],[6,15,32],[7,15,32],[8,15,32],[9,15,32]],bc);SP([[10,14,33],[11,16,31]],bd);R(23,3,1,7,bd);P([[22,2],[23,2],[24,2]],bd);P([[18,5],[19,5],[18,6]],avShade(bc,.25));P([[26,7],[27,7],[27,8]],avShade(bc,-.12));P([[22,6],[21,7],[22,7],[23,7],[22,8]],bc==='#c41e30'?'#efe9df':'#D92031')}
  if(ac.redondos){const fr='#AE895F';P([[20,15],[21,15],[19,16],[19,17],[19,18],[22,16],[22,17],[22,18],[20,19],[21,19],[26,15],[27,15],[25,16],[25,17],[25,18],[28,16],[28,17],[28,18],[26,19],[27,19],[23,16],[24,16],[17,16],[18,16],[29,16],[30,16]],fr)}
  if(ac.escuros){R(19,16,4,3,'#151216');R(25,16,4,3,'#151216');R(23,16,2,1,'#151216');R(17,16,2,1,'#151216');R(29,16,2,1,'#151216');P([[20,16],[26,16]],'#5a5560')}
  if(ac.argolas){P([[16,19],[15,20],[15,21],[16,22],[17,21],[31,19],[32,20],[32,21],[31,22],[30,21]],'#d2b285')}
  if(ac.fones){const fc=accC('fones'),fd=avShade(fc,-.28);SP([[4,19,28],[5,17,18],[5,29,30],[6,16,16],[6,31,31]],fd);R(15,7,1,7,fd);R(32,7,1,7,fd);R(13,14,3,6,fc);R(32,14,3,6,fc);R(14,15,1,4,fd);R(33,15,1,4,fd);P([[13,14],[34,14]],avShade(fc,.25))}
  if(ac.baquetas){for(let i=0;i<14;i++){R(33+Math.round(i*.5),52-i,1,1,'#d9b88a');R(35+Math.round(i*.5),53-i,1,1,'#c9a676')}P([[39,39],[41,40]],'#F3E7D4')}
  /* --- contorno --- */
  const id=g.getImageData(0,0,48,80),d=id.data,out=g.createImageData(48,80),o=out.data;
  const op=(x,y)=>x>=0&&y>=0&&x<48&&y<80&&d[(y*48+x)*4+3]>0;
  for(let y=0;y<80;y++)for(let x=0;x<48;x++){if(op(x,y)) continue;if(op(x-1,y)||op(x+1,y)||op(x,y-1)||op(x,y+1)){const k=(y*48+x)*4;o[k]=13;o[k+1]=11;o[k+2]=13;o[k+3]=235}}
  const oc=document.createElement('canvas');oc.width=48;oc.height=80;oc.getContext('2d').putImageData(out,0,0);g.drawImage(oc,0,0);
  return cv;
}
function avDrawScene(g,L){
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const star=(x,y,c)=>['...#...','...#...','#######','.#####.','..###..','.##.##.','.#...#.'].forEach((row,j)=>{for(let i=0;i<7;i++) if(row[i]==='#') R(x+i,y+j,1,1,c)});
  const sc=L.scene;
  if(sc==='quarto'){R(0,0,64,62,'#48151F');for(let x=0;x<64;x+=6) R(x,0,1,62,'#3a1019');R(0,60,64,2,'#33241b');for(let y=62,k=0;y<80;y+=4,k++){R(0,y,64,4,k%2?'#3b2b21':'#433126');R(0,y+3,64,1,'#2a1e17')}
    R(41,7,18,20,'#AE895F');R(43,9,14,16,'#141a1c');R(49,9,1,16,'#7d6243');R(43,16,14,1,'#7d6243');[[45,11],[53,12],[46,20],[55,22]].forEach(([x,y])=>R(x,y,1,1,'#F3E7D4'));
    R(5,10,11,15,'#0D0B0D');star(7,12,'#D92031');R(7,21,7,1,'#9a8f80');
    R(50,52,8,10,'#AE895F');[[48,46],[52,43],[56,46],[50,49],[55,49]].forEach(([x,y])=>R(x,y,4,4,'#74816D'));
    g.fillStyle='#7a2433';g.beginPath();g.ellipse(32,75,24,4.5,0,0,7);g.fill()}
  if(sc==='palco'){R(0,0,64,80,'#0D0B0D');const gr=g.createRadialGradient(32,30,2,32,40,40);gr.addColorStop(0,'rgba(243,231,212,.35)');gr.addColorStop(1,'rgba(243,231,212,0)');g.fillStyle=gr;g.fillRect(0,0,64,80);
    for(let x=0;x<9;x++){R(x,0,1,66,x%3?'#9e1726':'#D92031');R(63-x,0,1,66,x%3?'#9e1726':'#D92031')}R(0,0,64,5,'#5a1d29');
    R(0,66,64,14,'#2a1e17');for(let x=0;x<64;x+=8) R(x,66,1,14,'#1e140d');R(0,66,64,1,'#AE895F');R(3,69,11,6,'#1B181D');R(4,70,9,4,'#2E2A31');R(50,69,11,6,'#1B181D');R(51,70,9,4,'#2E2A31')}
  if(sc==='rua'){const sk=g.createLinearGradient(0,0,0,66);sk.addColorStop(0,'#10141f');sk.addColorStop(1,'#2a1a28');g.fillStyle=sk;g.fillRect(0,0,64,66);
    [[0,20,14],[14,30,10],[24,12,14],[38,26,12],[50,16,14]].forEach(([x,y,w],i)=>{R(x,y,w,46,i%2?'#1a1620':'#211b26');for(let yy=y+3;yy<62;yy+=5)for(let xx=x+2;xx<x+w-2;xx+=4) if((xx*7+yy*3+i)%5<2) R(xx,yy,2,2,'#AE895F')});
    R(28,16,6,1,'#ef4b59');R(30,14,2,5,'#ef4b59');R(56,30,1,36,'#3a363d');R(53,29,6,2,'#3a363d');const lg=g.createRadialGradient(56,32,1,56,40,18);lg.addColorStop(0,'rgba(255,200,120,.45)');lg.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=lg;g.fillRect(36,20,28,46);
    R(0,66,64,14,'#2e2a31');for(let x=0;x<64;x+=8) R(x,66,1,14,'#26222a');R(0,66,64,1,'#4a444f')}
  if(sc==='estudio'){R(0,0,64,64,'#211c23');for(let y=4;y<44;y+=4)for(let x=4;x<60;x+=4) R(x,y,4,4,((x+y)/4)%2?'#48151F':'#5a1d29');R(3,3,58,1,'#0D0B0D');
    R(0,64,64,16,'#2a1e17');for(let x=0;x<64;x+=7) R(x,64,1,16,'#1e140d');
    R(46,52,14,14,'#D92031');R(47,53,12,12,'#0D0B0D');star(50,55,'#D92031');R(6,40,1,26,'#3a363d');R(4,38,5,3,'#1B181D');R(3,65,7,1,'#3a363d')}
  if(sc==='biblioteca'){R(0,0,64,64,'#33241b');const cols=['#D92031','#48151F','#74816D','#AE895F','#d9ccb6','#5a2a2f','#2f3a2c'];
    for(let s=0;s<4;s++){const y=4+s*15;R(0,y+12,64,2,'#5f4533');let x=2,k=s*3;while(x<62){const w=2+((k*7)%3),h=8+((k*5)%4);R(x,y+12-h,w,h,cols[k%7]);x+=w+((k%5===0)?2:0);k++}}
    R(0,64,64,16,'#3b2b21');for(let y=64;y<80;y+=4) R(0,y+3,64,1,'#2a1e17')}
  if(sc==='liso'){const c=AVO.plain[L.plainC||0];R(0,0,64,80,c);R(0,64,64,16,avShade(c,-.08));}
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(32,78,13,2,0,0,7);g.fill();
}
function avRender(cv,L){cv.width=64;cv.height=80;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;avDrawScene(g,L);g.drawImage(avDrawChar(L),8,1)}
function avRandom(){const pick=a=>a[Math.floor(Math.random()*a.length)];const L=defaultLook();
  L.skin=Math.floor(Math.random()*AVO.skins.length);L.hair=pick(AVO.hair)[0];L.hairC=Math.floor(Math.random()*AVO.hairC.length);L.eyes=Math.floor(Math.random()*AVO.eyes.length);
  L.brows=pick(AVO.brows)[0];if(AVO.eyeStyles&&Math.random()<.5)L.eyeStyle=pick(AVO.eyeStyles)[0];L.mouth=pick(AVO.mouth)[0];L.lips=Math.floor(Math.random()*AVO.lips.length);L.blush=Math.random()<.5;L.freckles=Math.random()<.3;L.liner=Math.random()<.4;L.mark=Math.random()<.15;
  L.top=pick(AVO.top)[0];L.outer=Math.random()<.35?'nada':pick(AVO.outer.slice(1))[0];L.bottom=pick(AVO.bottom)[0];L.shoes=pick(AVO.shoes)[0];
  const ci=()=>Math.floor(Math.random()*AVO.cloth.length);L.topC=ci();do{L.outerC=ci()}while(L.outerC===L.topC);L.bottomC=ci();L.shoesC=ci();
  L.acc={};AVO.acc.forEach(([k])=>{if(Math.random()<.22&&!(window.AVPROPS&&AVPROPS.NEW.some(n=>n[0]===k))) L.acc[k]=true});if(L.acc.fones){delete L.acc.boina;delete L.acc.bone}if(L.acc.boina) delete L.acc.bone;if(L.acc.redondos) delete L.acc.escuros;
  L.scene=pick(AVO.scenes)[0];L.plainC=Math.floor(Math.random()*AVO.plain.length);return L}
/* expressões e bocas novas (desenhadas por cima do personagem original) */
AVO.mouth.push(['sorrisinho','Sorriso de lado'],['beijo','Beijinho'],['surpresa','Surpresa']);
AVO.expr=[['normal','Olhar normal'],['piscadinha','Piscadinha'],['fechados','Olhos fechados'],['apaixonada','Apaixonada'],['determinada','Determinada']];
/* acessórios da loja (desbloqueados com moedas do app, nunca com dinheiro) */
const AV_SHOP_ACC=[['tiara','Tiara de estrela',40],['flor','Flor no cabelo',30],['bandana','Bandana vermelha',35],['gargantilha','Gargantilha',25],['perolas','Colar de pérolas',45],['brincoestrela','Brincos de estrela',30],['oculoscoracao','Óculos de coração',50],['piercing','Piercing no nariz',20]];
AV_SHOP_ACC.forEach(([k,n])=>{if(!AVO.acc.some(a=>a[0]===k)) AVO.acc.push([k,n])});
const _avDrawChar0=avDrawChar;avDrawChar=function(L){const cv=_avDrawChar0(L);const g=cv.getContext('2d');const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};const P=(pts,c)=>{g.fillStyle=c;pts.forEach(([x,y])=>g.fillRect(x,y,1,1))};
  const S=AVO.skins[L.skin],LIP=window.AVV2?AVV2.lip(L):AVO.lips[L.lips][1],lash='#1b1416',E=AVO.eyes[L.eyes][1];const ex=L.expr||'normal';
  const big=L.eyeStyle&&L.eyeStyle!=='padrao'&&L.eyeStyle!=='tracinho'&&L.eyeStyle!=='feliz'&&L.eyeStyle!=='pontinho';
  const shut=(x)=>{if(big) R(x===19?17:25,15,6,5,S); else R(x,16,3,3,S);R(x,17,3,1,lash)};
  if(ex==='piscadinha'||L._blink===2) shut(26);if(ex==='fechados'||L._blink===1){shut(19);shut(26)}
  if(ex==='apaixonada'){[19,26].forEach(x=>{R(x,16,3,3,S);P([[x,16],[x+2,16]],'#D92031');R(x,17,3,1,'#D92031');P([[x+1,18]],'#D92031')})}
  if(ex==='determinada'){P([[19,14],[20,14],[21,15],[28,14],[27,14],[26,15]],avShade(AVO.hairC[L.hairC][1],-.35))}
  if(L.mouth==='sorrisinho'){R(23,22,2,1,LIP);P([[25,21]],LIP)}
  if(L.mouth==='beijo'){P([[23,21],[24,21],[22,22],[25,22],[23,23],[24,23]],LIP);P([[23,22],[24,22]],avShade(LIP,-.3))}
  if(L.mouth==='surpresa'){P([[23,21],[24,21],[22,22],[25,22],[23,23],[24,23]],LIP);P([[23,22],[24,22]],'#3a1019')}
  const ac=L.acc||{};
  if(ac.tiara){P([[24,1],[23,2],[24,2],[25,2],[22,3],[23,3],[24,3],[25,3],[26,3],[23,4],[25,4]],'#ffd88a');R(18,5,12,1,'#AE895F')}
  if(ac.flor){P([[16,7],[18,7],[17,6],[17,8]],'#c56f87');P([[17,7]],'#ffd88a');P([[15,8]],'#74816D')}
  if(ac.bandana){R(17,7,14,2,'#c41e30');P([[19,7],[23,8],[27,7]],'#f3e7d4');R(31,8,2,1,'#9e1726');R(32,9,1,2,'#9e1726')}
  if(ac.gargantilha) R(21,26,6,1,'#1b1416');
  if(ac.perolas){for(let x=20;x<=27;x+=1) if(x%2===0) P([[x,28]],'#f3e7d4');P([[23,29],[24,29]],'#f3e7d4')}
  if(ac.brincoestrela){P([[16,20],[15,21],[16,21],[17,21],[16,22],[31,20],[30,21],[31,21],[32,21],[31,22]],'#ffd88a')}
  if(ac.oculoscoracao){[18,25].forEach(x=>{P([[x,16],[x+1,15],[x+3,15],[x+4,16],[x,17],[x+4,17],[x+1,18],[x+3,18],[x+2,19]],'#D92031');R(x+1,16,3,2,'rgba(217,32,49,.55)')});R(23,16,2,1,'#D92031')}
  if(ac.piercing) P([[25,21]],'#d2b285');
  return cv};
AVO.hair.push(['franja','Longo com franja'],['bob','Bob sem franja'],['afro','Black power'],['wolf','Wolf cut'],['chiquinha','Maria-chiquinha'],['meiopreso','Meio preso'],['curto','Curtinho']);
AVO.hairC.push(['Loiro dourado','#d9b45a'],['Ruivo','#c4622d'],['Lilás','#9c7fc4'],['Azul elétrico','#2f6fd6'],['Verde','#3f8a5a'],['Cinza prateado','#a9a9b3'],['Rosa chiclete','#e46aa8']);
AVO.top.push(['mlonga','Manga longa'],['sobreposta','Camiseta sobre manga longa'],['cropped','Cropped'],['listrada','Listrada'],['polo','Polo']);
AVO.outer.push(['colete','Colete'],['puffer','Colete puffer'],['flanela','Camisa xadrez aberta']);
AVO.bottom.push(['bermuda','Bermuda'],['short','Short'],['shortjeans','Short curtinho'],['legging','Legging']);
AVO.acc.push(['celular','Celular na mão'],['choker','Choker'],['relogio','Relógio'],['meias','Meias altas'],['piercing','Piercing no nariz']);
AVO.cloth.push(['Amarelo','#e8c04a'],['Laranja','#e07b39'],['Azul bebê','#9fc4e8'],['Verde musgo','#4a5a2e'],['Rosa','#e89ab0'],['Roxo','#5a3a7a'],['Cinza claro','#b8b4ae']);
[['praia','Praia ao entardecer'],['cafe','Cafeteria'],['jardim','Jardim florido'],['show','Show lotado'],['neon','Neon rosa'],['chuva','Janela com chuva'],['montanha','Montanha'],['estrelas','Céu estrelado'],['cidade','Cidade de dia'],['aquario','Aquário'],['floresta','Floresta'],['rosa','Fundo rosa'],['estudio2','Estúdio de gravação'],['quadrinho','Quadrinho']].forEach(s=>{if(!AVO.scenes.some(x=>x[0]===s[0])) AVO.scenes.push(s)});
avDrawScene=(f=>function(g,L){const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};const sc=L.scene;const lg=(a,b)=>{const gr=g.createLinearGradient(0,0,0,80);gr.addColorStop(0,a);gr.addColorStop(1,b);return gr};
  if(sc==='praia'){g.fillStyle=lg('#ff9d6b','#ffd6a0');g.fillRect(0,0,64,50);R(0,40,64,14,'#3d8ab0');R(0,44,64,2,'#7fc4e0');g.fillStyle='#ffd23f';g.beginPath();g.arc(44,38,8,Math.PI,0);g.fill();R(0,54,64,26,'#e8cf9a');R(6,58,4,22,'#7a5432');g.fillStyle='#3f8a3a';g.beginPath();g.ellipse(8,58,10,4,0,0,7);g.fill();return}
  if(sc==='cafe'){R(0,0,64,80,'#5c3a24');for(let x=0;x<64;x+=8) R(x,0,1,62,'#4a2e1c');R(8,8,20,16,'#cfe6ff');R(17,8,2,16,'#5c3a24');R(8,15,20,2,'#5c3a24');R(36,10,22,12,'#1d1a1f');R(38,12,18,1,'#efe9df');R(38,15,14,1,'#efe9df');R(38,18,16,1,'#efe9df');R(0,62,64,18,'#3a2418');R(44,52,14,10,'#efe9df');R(46,50,10,2,'#c48a62');return}
  if(sc==='jardim'){g.fillStyle=lg('#9fd8ff','#e8f6ff');g.fillRect(0,0,64,56);R(0,56,64,24,'#5fae4a');for(let i=0;i<14;i++){const x=(i*37)%64,y=58+(i*13)%20;R(x,y,3,3,['#ff6b6b','#ffd23f','#ff9ad5','#fff','#b48bff'][i%5]);R(x+1,y+3,1,3,'#3f8a3a')}R(46,20,6,36,'#7a5432');g.fillStyle='#3f8a3a';g.beginPath();g.arc(49,18,12,0,7);g.fill();return}
  if(sc==='show'){R(0,0,64,80,'#0b0a12');for(let i=0;i<4;i++){g.fillStyle=['rgba(255,80,120,.25)','rgba(80,160,255,.25)','rgba(255,220,80,.25)','rgba(180,120,255,.25)'][i];g.beginPath();g.moveTo(8+i*16,0);g.lineTo(i*16-6,64);g.lineTo(i*16+22,64);g.fill()}for(let i=0;i<16;i++){R(i*4,64+(i%3),3,16,'#1d1a1f');R(i*4+1,60+(i%3)-(i%2?4:0),1,6,'#1d1a1f')}return}
  if(sc==='neon'){R(0,0,64,80,'#1a0b1f');g.strokeStyle='#ff4fb0';g.lineWidth=1.5;g.shadowColor='#ff4fb0';g.shadowBlur=6;g.strokeRect(8,8,48,30);g.beginPath();g.moveTo(14,30);g.lineTo(22,16);g.lineTo(30,30);g.moveTo(36,16);g.lineTo(36,30);g.lineTo(48,30);g.stroke();g.shadowBlur=0;R(0,64,64,16,'#2a1230');return}
  if(sc==='chuva'){R(0,0,64,80,'#2a2f3a');R(8,6,48,44,'#3d4a5c');for(let i=0;i<30;i++) R((i*23)%46+9,(i*17)%40+7,1,4,'#a8c0dc');R(31,6,2,44,'#1d1a1f');R(8,27,48,2,'#1d1a1f');R(0,62,64,18,'#3a3f4a');return}
  if(sc==='montanha'){g.fillStyle=lg('#ffb3a0','#a0c8ff');g.fillRect(0,0,64,80);g.fillStyle='#5a6a8a';g.beginPath();g.moveTo(0,60);g.lineTo(20,24);g.lineTo(36,52);g.lineTo(50,30);g.lineTo(64,56);g.lineTo(64,80);g.lineTo(0,80);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(20,24);g.lineTo(15,33);g.lineTo(25,33);g.fill();R(0,66,64,14,'#4a7a3a');return}
  if(sc==='estrelas'){g.fillStyle=lg('#0b0a2a','#2a1a4a');g.fillRect(0,0,64,80);for(let i=0;i<40;i++) R((i*29)%64,(i*17)%60,1,1,i%5?'#cfd8ff':'#fff');g.fillStyle='#efe6c8';g.beginPath();g.arc(48,14,6,0,7);g.fill();R(0,64,64,16,'#14102a');return}
  if(sc==='cidade'){g.fillStyle=lg('#7fc4ff','#d6efff');g.fillRect(0,0,64,64);[[0,30,12],[12,20,10],[22,36,14],[36,14,12],[48,28,16]].forEach(([x,h,w],i)=>{R(x,64-h-10,w,h+10,['#5a6a8a','#7a8aa8','#4a5a78','#6a7a98','#5a6a88'][i]);for(let y=64-h-6;y<62;y+=5) for(let xx=x+2;xx<x+w-2;xx+=4) R(xx,y,2,2,'#ffe9a0')});R(0,64,64,16,'#4a4652');return}
  if(sc==='aquario'){g.fillStyle=lg('#5fb4e0','#1f5f8a');g.fillRect(0,0,64,80);for(let i=0;i<6;i++){g.fillStyle=['#ff8a3d','#4dc3ff','#ff9ad5','#ffd23f','#c41e30','#b48bff'][i];g.beginPath();g.ellipse(8+i*10,12+(i*11)%40,4,2.5,0,0,7);g.fill()}R(0,70,64,10,'#d8c39a');return}
  if(sc==='floresta'){R(0,0,64,80,'#2f5a2c');for(let i=0;i<7;i++){R(i*10+2,20,4,60,'#5c3a24');g.fillStyle=['#3f8a3a','#4f9a48','#2f6a22'][i%3];g.beginPath();g.arc(i*10+4,18,10,0,7);g.fill()}R(0,70,64,10,'#3f6a2c');return}
  if(sc==='rosa'){R(0,0,64,80,'#ffd6e6');for(let i=0;i<12;i++) R((i*19)%60+2,(i*13)%70+4,2,2,'#ff9ad5');return}
  if(sc==='estudio2'){R(0,0,64,80,'#1d1a1f');for(let y=6;y<56;y+=8) for(let x=(y/8%2)*6;x<64;x+=12) R(x,y,10,6,'#2b2730');R(40,10,18,10,'#D92031');R(44,13,10,4,'#fff');R(0,62,64,18,'#2a1e17');return}
  if(sc==='quadrinho'){R(0,0,64,80,'#fff7d6');for(let y=0;y<80;y+=4) for(let x=(y/4%2)*2;x<64;x+=4) R(x,y,1,1,'#ffd23f');g.strokeStyle='#1d1a1f';g.lineWidth=2;g.strokeRect(2,2,60,76);return}
  return f(g,L)})(avDrawScene);
if(window.AVV2) avDrawChar=AVV2.wrap(avDrawChar);
if(window.AVX) avDrawChar=AVX.wrap(avDrawChar);
avDrawChar=(f=>function(L){let cv=f(L);if(!L) return cv;
  if(L.beard){const g=cv.getContext('2d');let H='#2a1d18';try{H=avShade(AVO.hairC[L.hairC][1],-.15)}catch(e){}g.fillStyle=H;const R=(x,y,w,h)=>g.fillRect(x,y,w,h);
    if(L.beard==='bigode'||L.beard==='cheia'||L.beard==='cavanhaque') R(21,20,7,1);
    if(L.beard==='cheia'){R(18,17,2,6);R(28,17,2,6);R(19,22,2,3);R(27,22,2,3);R(20,23,9,2);R(21,25,7,1);R(21,22,2,1);R(26,22,2,1)}
    if(L.beard==='curta'){g.globalAlpha=.55;R(18,18,1,5);R(29,18,1,5);R(19,22,11,1);R(20,23,9,2);R(21,25,7,1);g.globalAlpha=1}
    if(L.beard==='cavanhaque'){R(23,23,4,3);R(24,26,2,1)}}
  if(window.AVX) cv=AVX.body(cv,L);
  if(L.height&&L.height!==165){const s=Math.max(.82,Math.min(1.1,L.height/170*(L.height>=170?1:1)));const k=Math.max(.8,Math.min(1.035,L.height/178));const out=document.createElement('canvas');out.width=48;out.height=80;const g2=out.getContext('2d');g2.imageSmoothingEnabled=false;const w=Math.round(48*(.9+.1*k)),h=Math.round(80*k);g2.drawImage(cv,Math.round((48-w)/2),80-h,w,h);cv=out}
  return cv})(avDrawChar);/* ===== avatar+ : estampas, efeitos no cabelo, cor em todo acessório, cabelos e acessórios novos ===== */
const AVM_PATS=[['liso','Liso'],['listras','Listras'],['listrasv','Listras em pé'],['xadrez','Xadrez'],['quadri','Quadriculado'],['bolinhas','Bolinhas'],['poa','Poá miudinho'],['oncinha','Oncinha'],['zebra','Zebra'],['vaca','Vaquinha'],['flores','Florzinhas'],['coracoes','Corações'],['estrelas','Estrelinhas'],['camuflado','Camuflado'],['tiedye','Tie-dye'],['diagonal','Diagonal'],['zigue','Zigue-zague'],['confete','Confete'],['degrade','Degradê'],['cobra','Pele de cobra']];
const AVM_COLS=[['Branco','#f4efe6'],['Preto','#1b1719'],['Vermelho','#d92031'],['Vinho','#6b1a2a'],['Rosa chiclete','#ff5fa2'],['Rosinha','#ffb3cf'],['Lilás','#b48cf0'],['Roxo','#6a3d9a'],['Azul bebê','#9fd0ff'],['Azul','#2f6fd6'],['Turquesa','#2bb5a8'],['Verde','#4e9a52'],['Verde limão','#b6e04a'],['Amarelo','#ffd84d'],['Laranja','#ff8a3d'],['Caramelo','#a8692f'],['Dourado','#e0b64f'],['Prata','#c9ccd4'],['Bege','#e6d2b0'],['Cinza','#7c7a80']];
const AVM_PARTS=[['top','Parte de cima'],['outer','Por cima'],['bottom','Parte de baixo'],['shoes','Calçado']];
const AVM_HFX=[['nada','Sem efeito'],['mechas','Mechas'],['pontas','Pontas coloridas'],['raiz','Raiz marcada'],['metade','Metade/metade'],['franja','Franja colorida'],['luzes','Luzes finas']];
const AVM_SENT={top:[0,255,0],outer:[0,0,255],bottom:[255,0,255],shoes:[0,255,255],hair:[255,255,0]};
const AVM_HAIR=[['coquinhos','Dois coquinhos','chanel'],['dreads','Dreads longos','chanel'],['trancalado','Trança de lado','chanel'],['cachoslongos','Cachos longos','cacheado'],['ondaslongas','Ondas longas','ondulado'],['marias','Duas tranças na frente','chanel'],['moicano','Moicano','curto'],['rabobaixo','Rabo baixo de lado','bob'],['lacao','Meio preso com laço','meiopreso'],['bunsafro','Afro com coquinhos','afro']];
const AVM_ACC=[['laco','Laço no cabelo'],['presilhas','Presilhas'],['gorro','Gorro'],['chapeu','Chapéu de aba'],['cowboy','Chapéu de cowboy'],['coroa','Coroa'],['orelhas','Orelhinhas de gato'],['gatinho','Óculos gatinho'],['oculosgrandes','Óculos quadrados'],['septo','Piercing de septo'],['perolinha','Brinco de pérola'],['corrente','Corrente grossa'],['cachecol','Cachecol'],['gravata','Gravata'],['suspensorio','Suspensório'],['cinto','Cinto'],['pulseiras','Pulseiras'],['luvas','Luvas sem dedo'],['mochila','Mochila'],['buque','Buquê de flores'],['caneca','Caneca de café'],['batonmao','Microfone'],['tatuagem','Tatuagem no braço']];
AVM_HAIR.forEach(([k,n])=>{if(!AVO.hair.some(a=>a[0]===k)) AVO.hair.push([k,n])});
AVM_ACC.forEach(([k,n])=>{if(!AVO.acc.some(a=>a[0]===k)) AVO.acc.push([k,n])});
if(window.AVX) AVX.extend();
if(window.AVV2) AVV2.register();
[['Branco neve','#f2efe9'],['Turquesa','#2bb5a8'],['Lavanda','#c3a6e8'],['Laranja neon','#ff7a2e'],['Pink','#ff3d8b'],['Cereja','#8e1230']].forEach(c=>{if(!AVO.hairC.some(a=>a[0]===c[0])) AVO.hairC.push(c)});
[['Pink','#ff5fa2'],['Lilás','#b48cf0'],['Turquesa','#2bb5a8'],['Verde limão','#b6e04a'],['Dourado','#e0b64f'],['Prata','#c9ccd4'],['Bege','#e6d2b0'],['Bordô','#7d1f34']].forEach(c=>{if(!AVO.cloth.some(a=>a[0]===c[0])) AVO.cloth.push(c)});
function avmHash(x,y,s){let h=(x*374761393+y*668265263+(s||0)*2246822519)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967296}
function avmNoise(x,y,sc,s){const fx=x/sc,fy=y/sc,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy;const a=avmHash(ix,iy,s),b=avmHash(ix+1,iy,s),c=avmHash(ix,iy+1,s),d=avmHash(ix+1,iy+1,s);const u=tx*tx*(3-2*tx),v=ty*ty*(3-2*ty);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
/* 0 = cor da peça · 1 = cor da estampa · 2 = estampa escura · 3 = peça escura · 4 = amarelinho · 5 = confete */
function avmPat(k,x,y){
  switch(k){
    case 'listras': return y%3===0?1:0;
    case 'listrasv': return x%3===0?1:0;
    case 'xadrez': {const a=(x>>1)%2,b=(y>>1)%2;return a&&b?2:(a||b?1:0)}
    case 'quadri': return ((x>>1)+(y>>1))%2?1:0;
    case 'bolinhas': {const o=((y>>2)%2)*2;return (y%4===1&&(x+o)%4===1)?1:0}
    case 'poa': {const o=((y/3|0)%2)?1:0;return (y%3===1&&(x+o)%3===0)?1:0}
    case 'oncinha': {const cx=Math.floor(x/5),cy=Math.floor(y/5);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=cx+dx,Y=cy+dy;if(avmHash(X,Y,7)<.25) continue;const sx=X*5+1+avmHash(X,Y,1)*3,sy=Y*5+1+avmHash(X,Y,2)*3;const d=Math.hypot(x-sx,(y-sy)*1.15);if(d<.9) return 3;if(d<1.9) return avmHash(x,y,3)<.8?2:0}return 0}
    case 'zebra': return ((y+Math.round(Math.sin(x*.7)*1.4))%5<2)?1:0;
    case 'vaca': return avmNoise(x,y,5,11)>.66?1:0;
    case 'flores': {const o=((y/6|0)%2)*3,X=(x+o)%6,Y=y%6;if(X===2&&Y===2) return 4;if((X===1||X===3)&&Y===2||(Y===1||Y===3)&&X===2) return 1;return 0}
    case 'coracoes': {const o=((y/6|0)%2)*3,X=(x+o)%6,Y=y%6;return ((Y===1&&(X===1||X===3))||(Y===2&&X>=1&&X<=3)||(Y===3&&X===2))?1:0}
    case 'estrelas': {const o=((y/7|0)%2)*3,X=(x+o)%7,Y=y%7;return (X===3&&Y===3)?4:((X===3&&(Y===2||Y===4))||(Y===3&&(X===2||X===4)))?1:0}
    case 'camuflado': {const n=avmNoise(x,y,4,5),m=avmNoise(x+40,y,3,9);return n>.62?2:(m>.58?1:(n<.3?3:0))}
    case 'tiedye': {const d=Math.hypot(x-24,(y-44)*1.2)+Math.sin(Math.atan2(y-44,x-24)*5)*1.5;const b=Math.floor(d/2.2)%3;return b===0?1:(b===1?0:2)}
    case 'diagonal': return (x+y)%4===0?1:0;
    case 'zigue': return ((y+Math.abs((x%6)-3))%5===0)?1:0;
    case 'confete': return avmHash(x,y,21)<.14?5:0;
    case 'degrade': {const t=(y-26)/40+(avmHash(x,y,4)-.5)*.25;return t>.5?1:0}
    case 'cobra': {const X=x+((y>>1)%2),Y=y;return (X%3===0||Y%2===0&&X%3===1)?(avmHash(X/3|0,Y>>1,6)<.5?3:0):1}
  }
  return 0}
function avmHex(r,g,b){return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
function avmRGB(h){const n=parseInt(h.slice(1),16);return [n>>16,(n>>8)&255,n&255]}
let AVM_SMAP=null;
function avmSentMap(){if(AVM_SMAP) return AVM_SMAP;AVM_SMAP={};for(const k in AVM_SENT){const hx=avmHex(...AVM_SENT[k]);for(let i=-60;i<=60;i++){const a=i/100;const s=avShade(hx,a);if(!(s in AVM_SMAP)) AVM_SMAP[s]=[k,a]}}return AVM_SMAP}
function avmContrast(hex){const [r,g,b]=avmRGB(hex);return (r*.3+g*.59+b*.11)>130?'#1b1719':'#f4efe6'}
function avmIsNew(L){return (L.hair&&AVM_HAIR.some(h=>h[0]===L.hair))||AVM_ACC.some(([k])=>L.acc&&L.acc[k])}
function avmNeeds(L){if(!L) return false;if(AVM_PARTS.some(([k])=>L[k+'Pat']&&L[k+'Pat']!=='liso'&&!(k==='outer'&&L.outer==='nada'))) return true;if(L.hairFx&&L.hairFx!=='nada') return true;const X=L.accX||{};for(const k in X) if(X[k]&&L.acc&&L.acc[k]) return true;return avmIsNew(L)}
/* camada 1: cabelos e acessórios novos */
const _avmDraw0=avDrawChar;
function avmLayer1(L){
  const nh=AVM_HAIR.find(h=>h[0]===L.hair);let L0=L;
  if(nh||AVM_ACC.some(([k])=>L.acc&&L.acc[k])){L0=Object.assign({},L,{acc:Object.assign({},L.acc||{})});if(nh) L0.hair=nh[2];AVM_ACC.forEach(([k])=>delete L0.acc[k])}
  const cv=_avmDraw0(L0);if(L0===L) return cv;
  const g=cv.getContext('2d');const R=(x,y,w,h,c)=>{if(w<=0||h<=0) return;g.fillStyle=c;g.fillRect(x,y,w,h)};const P=(pts,c)=>{g.fillStyle=c;pts.forEach(([x,y])=>g.fillRect(x,y,1,1))};
  const H=AVO.hairC[L.hairC]?AVO.hairC[L.hairC][1]:'#2a1d18',HD=avShade(H,-.28),HL=avShade(H,.22),S=AVO.skins[L.skin]||'#dca681',SD=avShade(S,-.16);
  const behind=fn=>{g.save();g.globalCompositeOperation='destination-over';fn();g.restore()};
  const ac=L.acc||{};
  /* --- atrás de tudo --- */
  behind(()=>{
    if(ac.mochila){R(11,30,26,20,'#5a3a7a');R(11,30,26,3,avShade('#5a3a7a',.2))}
    if(L.hair==='dreads'){for(let x=11;x<=36;x+=2){const end=40+Math.floor(avmHash(x,1,3)*9);R(x,10,2,end-10,(x/2)%2?HD:H);P([[x,end]],HD)}}
  });
  /* --- cabelo novo na frente --- */
  if(L.hair==='coquinhos'||L.hair==='bunsafro'){const r=L.hair==='bunsafro'?5:4;[[15,4],[32,4]].forEach(([cx,cy])=>{for(let y=cy-r-1;y<=cy+r;y++)for(let x=cx-r-1;x<=cx+r;x++){const d=Math.hypot(x-cx,y-cy);if(d<=r+.3) R(x,y,1,1,(x+y)%3===0?HD:(d<r-1.5&&x<cx?HL:H))}})}
  if(L.hair==='dreads'){[[12,19,40],[14,20,36],[16,21,33],[31,21,34],[33,20,38],[35,19,42]].forEach(([x,a,b])=>{for(let y=a;y<=b;y++) P([[x+((y>>2)%2?1:0),y]],y%3?H:HD)})}
  if(L.hair==='trancalado'||L.hair==='rabobaixo'){const sx=L.hair==='rabobaixo'?32:31;for(let y=20;y<=48;y++){const o=Math.round(Math.sin(y*.18)*1.2);const ph=(y>>1)%2;R(sx+o,y,3,1,ph?H:HD);P([[sx+o+(ph?0:2),y]],HL)}R(sx-1,49,5,2,'#d92031');for(let y=51;y<=54;y++) R(sx+(y%2),y,3,1,HD)}
  if(L.hair==='marias'){[14,32].forEach(sx=>{for(let y=21;y<=44;y++){const ph=(y>>1)%2;R(sx,y,3,1,ph?H:HD);P([[sx+(ph?0:2),y]],HL)}R(sx-1,45,5,2,'#ff5fa2');R(sx,47,3,3,HD)})}
  if(L.hair==='cachoslongos'){[[11,18],[30,37]].forEach(([a,b])=>{for(let y=20;y<=46;y++)for(let x=a-1;x<=b+1;x++){const e=Math.sin(y*1.1+x*.7)*1.2;if(x<a+e*.5||x>b-e*.5) continue;if(y>42&&avmHash(x,y,5)<(y-42)/5) continue;R(x,y,1,1,(x*3+y)%7===0?HL:((x+y)%4===0?avShade(HD,-.12):(y%3?H:HD)))}})}
  if(L.hair==='ondaslongas'){[[12,16],[31,35]].forEach(([a,b])=>{for(let y=24;y<=47;y++){const w=Math.round(Math.sin(y*.6)*1.2);R(a+w,y,b-a+1-(y>44?y-44:0),1,y%4===0?HL:(y%2?H:HD))}})}
  if(ac.mochila){R(15,28,2,20,'#5a3a7a');R(31,28,2,20,'#5a3a7a');P([[15,40],[16,40],[31,40],[32,40]],'#e0b64f')}
  if(L.hair==='moicano'){for(let y=0;y<9;y++) R(21+(y<3?1:0),y,6-(y<3?2:0),1,y%2?H:HL);P([[23,0],[24,0]],HD)}
  if(L.hair==='lacao'){P([[19,4],[20,3],[21,4],[22,5],[23,5],[24,5],[25,5],[26,4],[27,3],[28,4],[20,5],[21,5],[26,5],[27,5],[20,6],[27,6]],'#ff5fa2');R(23,4,2,3,'#c43f7d')}
  /* --- acessórios novos --- */
  if(ac.tatuagem){P([[14,40],[15,41],[14,42],[15,43],[33,41],[34,42],[33,43]],'#2a3550')}
  if(ac.luvas){R(12,52,4,4,'#1b1416');R(32,52,4,4,'#1b1416');P([[12,55],[14,55],[32,55],[34,55]],S)}
  if(ac.pulseiras){R(12,50,4,1,'#ff5fa2');R(12,51,4,1,'#ffd84d');R(32,50,4,1,'#9fd0ff')}
  if(ac.cinto){R(15,55,18,2,'#2a1d18');R(22,55,4,2,'#e0b64f');P([[23,56]],'#2a1d18')}
  if(ac.suspensorio){for(let y=29;y<=55;y++){P([[18,y],[29,y]],'#c41e30')}}
  if(ac.gravata){R(23,28,2,2,'#c41e30');for(let y=30;y<=42;y++) R(y>39?23:22+(y>32?0:1),y,y>39?2:3-(y>32?0:1)+ (y>32?0:0),1,'#c41e30');R(23,30,1,10,avShade('#c41e30',-.2))}
  if(ac.cachecol){R(16,26,16,4,'#d92031');R(16,26,16,1,avShade('#d92031',.25));R(26,30,4,9,'#d92031');P([[26,39],[28,39]],avShade('#d92031',-.25));for(let x=16;x<32;x+=3) R(x,27,1,3,avShade('#d92031',-.2))}
  if(ac.corrente){for(let x=19;x<=28;x++){const y=29+Math.round(Math.sin((x-19)/9*Math.PI)*3);P([[x,y]],x%2?'#e0b64f':'#a8833a')}}
  if(ac.perolinha){P([[16,21],[31,21]],'#f4efe6');P([[16,22],[31,22]],'#cfc6b8')}
  if(ac.septo){P([[23,21],[24,21]],'#c9ccd4');P([[23,22]],'#9a9ca3')}
  if(ac.gatinho){[18,25].forEach(x=>{R(x,16,5,3,'#1b1416');R(x+1,17,3,1,'rgba(255,95,162,.55)')});P([[17,15],[30,15],[17,16],[30,16]],'#1b1416');R(23,16,2,1,'#1b1416')}
  if(ac.oculosgrandes){[18,25].forEach(x=>{R(x,15,6,5,'#2a2026');R(x+1,16,4,3,'rgba(190,220,255,.45)')});R(24,16,1,1,'#2a2026')}
  if(ac.orelhas){[[17,3],[28,3]].forEach(([x,y])=>{P([[x+1,y],[x,y+1],[x+1,y+1],[x+2,y+1],[x,y+2],[x+1,y+2],[x+2,y+2],[x+3,y+2],[x-1,y+3],[x,y+3],[x+1,y+3],[x+2,y+3],[x+3,y+3]],'#1b1416');P([[x+1,y+2],[x+2,y+2]],'#ff8fc0')});R(16,7,16,1,'#1b1416')}
  if(ac.coroa){R(18,4,12,3,'#e0b64f');P([[18,1],[18,2],[18,3],[21,2],[21,3],[24,0],[24,1],[24,2],[24,3],[27,2],[27,3],[29,1],[29,2],[29,3]],'#e0b64f');P([[21,5],[24,5],[27,5]],'#d92031');R(18,6,12,1,avShade('#e0b64f',-.25))}
  if(ac.gorro){for(let y=1;y<=9;y++){const w=y<3?6+y*2:12;R(24-w/2-2,y,w+4,1,y%2?'#5a3a7a':avShade('#5a3a7a',.15))}R(15,9,18,3,avShade('#5a3a7a',-.2));for(let x=16;x<32;x+=2) R(x,9,1,3,avShade('#5a3a7a',-.35));R(22,-1,4,3,'#f4efe6')}
  if(ac.chapeu){[[3,18,29],[4,16,31],[5,15,32],[6,15,32],[7,15,32]].forEach(([y,a,b])=>R(a,y,b-a+1,1,'#2a1d18'));R(15,6,18,2,'#c41e30');R(9,8,30,2,'#2a1d18');P([[8,9],[39,9],[9,10],[38,10]],'#2a1d18');P([[18,4],[19,4],[18,5]],'#4a3a32')}
  if(ac.cowboy){R(9,8,30,2,'#8a5a32');P([[9,7],[10,7],[37,7],[38,7]],'#8a5a32');R(16,2,16,7,'#8a5a32');R(20,1,8,2,'#8a5a32');P([[24,2]],avShade('#8a5a32',-.3));R(16,6,16,1,avShade('#8a5a32',-.35))}
  if(ac.laco){P([[27,6],[28,5],[29,5],[30,6],[28,7],[29,7],[31,7],[31,6],[32,5],[33,5],[34,6],[32,7],[33,7]],'#ff5fa2');R(30,6,2,2,'#c43f7d')}
  if(ac.presilhas){R(17,10,4,1,'#ffd84d');R(17,12,4,1,'#ff5fa2');R(28,10,4,1,'#9fd0ff')}
  if(ac.buque){[[36,44],[39,43],[37,41],[40,46],[35,47]].forEach(([x,y],i)=>{const c=['#ff5fa2','#ffd84d','#d92031','#b48cf0','#ffb3cf'][i];R(x,y,3,3,c);P([[x+1,y+1]],'#fff3c4')});for(let y=49;y<=56;y++) P([[37+(y%2),y]],'#4e9a52');R(35,51,6,3,'#f4efe6')}
  if(ac.caneca){R(33,48,5,6,'#f4efe6');R(38,49,2,3,'#f4efe6');R(39,50,1,1,'rgba(0,0,0,0)');R(33,48,5,1,'#6b4226');P([[34,45],[35,44],[36,46]],'rgba(255,255,255,.6)')}
  if(ac.batonmao){R(33,46,3,4,'#3a363d');R(34,50,1,6,'#1b1416');P([[33,46],[35,46]],'#c9ccd4')}
  return cv}
/* camada 2: estampas, efeito no cabelo e cor dos acessórios (com cache) */
const AVM_CACHE=new Map();
avDrawChar=function(L){
  if(!avmNeeds(L)) return _avmDraw0(L);
  let key;try{key=JSON.stringify(L)}catch(e){key=null}
  if(key&&AVM_CACHE.has(key)){const src=AVM_CACHE.get(key);const c=document.createElement('canvas');c.width=src.width;c.height=src.height;c.getContext('2d').drawImage(src,0,0);return c}
  const cv=avmLayer1(L);const W=cv.width,Hh=cv.height;const g=cv.getContext('2d');
  try{
    const img=g.getImageData(0,0,W,Hh),d=img.data;
    /* cor dos acessórios: compara com e sem cada acessório */
    const X=L.accX||{};
    for(const k in X){if(!X[k]||!(L.acc&&L.acc[k])) continue;const L2=Object.assign({},L,{acc:Object.assign({},L.acc)});delete L2.acc[k];L2.accX={};
      const c2=avmLayer1(L2);const d2=c2.getContext('2d').getImageData(0,0,W,Hh).data;const idx=[];let sum=0;
      for(let i=0;i<d.length;i+=4){if(d[i+3]&&(d[i]!==d2[i]||d[i+1]!==d2[i+1]||d[i+2]!==d2[i+2]||d[i+3]!==d2[i+3])){idx.push(i);sum+=d[i]*.3+d[i+1]*.59+d[i+2]*.11}}
      if(!idx.length) continue;const lm=sum/idx.length;
      idx.forEach(i=>{const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;const a=Math.max(-.55,Math.min(.55,(l-lm)/255*1.3));const [r,gg,b]=avmRGB(avShade(X[k],a));d[i]=r;d[i+1]=gg;d[i+2]=b})}
    /* estampas e cabelo: desenha de novo com cores-sentinela pra achar cada pixel da peça */
    const parts=AVM_PARTS.map(p=>p[0]).filter(k=>L[k+'Pat']&&L[k+'Pat']!=='liso'&&!(k==='outer'&&L.outer==='nada'));
    const hfx=L.hairFx&&L.hairFx!=='nada';
    if(parts.length||hfx){
      const nC=AVO.cloth.length,nH=AVO.hairC.length;const L3=Object.assign({},L,{topCX:null,outerCX:null,bottomCX:null,shoesCX:null,hairCX:null,accX:{},topPat:'liso',outerPat:'liso',bottomPat:'liso',shoesPat:'liso',hairFx:'nada'});
      parts.forEach((k,i)=>{AVO.cloth.push(['_',avmHex(...AVM_SENT[k])]);L3[k+'C']=nC+i});
      if(hfx){AVO.hairC.push(['_',avmHex(...AVM_SENT.hair)]);L3.hairC=nH}
      let m;try{m=avmLayer1(L3).getContext('2d').getImageData(0,0,W,Hh).data}finally{AVO.cloth.length=nC;AVO.hairC.length=nH}
      const map=avmSentMap();const sc=W/48;
      for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(m[i+3]<200) continue;const hit=map[avmHex(m[i],m[i+1],m[i+2])];if(!hit) continue;const [k,amt]=hit;
        const px=Math.floor(x/sc),py=Math.floor(y/sc);let col=null;
        if(k==='hair'){if(!hfx) continue;const fc=L.hairFxC||'#ff5fa2';const f=L.hairFx;let on=false;
          if(f==='mechas') on=px%4===1||px%4===2&&py%7===0;else if(f==='pontas') on=py>=27||(py>=24&&avmHash(px,py,8)<(py-23)/4);else if(f==='raiz') on=py<=9;else if(f==='metade') on=px>=24;else if(f==='franja') on=py>=6&&py<=14&&px>=16&&px<=32;else if(f==='luzes') on=(px*7+py*3)%9===0||(px%5===0&&py%2===0);
          if(!on) continue;col=f==='raiz'?avShade(AVO.hairC[L.hairC][1],-.45):fc}
        else{if(!parts.includes(k)) continue;const base=(AVO.cloth[L[k+'C']]||AVO.cloth[0])[1];const pc=L[k+'PatC']||avmContrast(base);const v=avmPat(L[k+'Pat'],px,py);
          col=v===0?base:v===1?pc:v===2?avShade(pc,-.3):v===3?avShade(base,-.18):v===4?'#ffd84d':['#ff5fa2','#ffd84d','#9fd0ff','#8fe3a0','#b48cf0',pc][Math.floor(avmHash(px,py,22)*6)]}
        const [r,gg,b]=avmRGB(avShade(col,amt));d[i]=r;d[i+1]=gg;d[i+2]=b}
    }
    g.putImageData(img,0,0);
  }catch(e){}
  if(key){AVM_CACHE.set(key,cv);if(AVM_CACHE.size>80) AVM_CACHE.delete(AVM_CACHE.keys().next().value);const c=document.createElement('canvas');c.width=W;c.height=Hh;c.getContext('2d').drawImage(cv,0,0);return c}
  return cv};
/* aleatório também sorteia estampa às vezes */
if(typeof avRandom==='function'){const _avmRand=avRandom;avRandom=function(){const L=_avmRand.apply(this,arguments);const pk=()=>AVM_PATS[1+Math.floor(Math.random()*(AVM_PATS.length-1))][0];const pc=()=>AVM_COLS[Math.floor(Math.random()*AVM_COLS.length)][1];
  if(Math.random()<.35){L.topPat=pk();L.topPatC=pc()}if(Math.random()<.15){L.bottomPat=pk();L.bottomPatC=pc()}if(Math.random()<.12){L.hairFx=AVM_HFX[1+Math.floor(Math.random()*(AVM_HFX.length-1))][0];L.hairFxC=pc()}return L}}
/* ---------- interface (mesmo HTML serve pros dois apps; ST define as classes) ---------- */
const AVM_UI={accSel:null};
function avmChips(ST,key,list,cur,extra){return '<div class="'+ST.grid+'">'+list.map(([v,l])=>'<button type="button" class="'+ST.chip+'" data-avm="'+key+'" data-avmv="'+v+'"'+(extra||'')+' aria-pressed="'+(String(cur||'')===String(v))+'">'+l+'</button>').join('')+'</div>'}
function avmSws(ST,key,cur,extra,withNone){return '<div class="'+ST.sgrid+'">'+(withNone?'<button type="button" class="'+ST.sw+' avm-none" data-avm="'+key+'" data-avmv=""'+(extra||'')+' aria-pressed="'+(!cur)+'" aria-label="cor original" title="cor original" style="'+ST.swStyle('#ffffff')+'">↺</button>':'')+AVM_COLS.map(([n,h])=>'<button type="button" class="'+ST.sw+'" data-avm="'+key+'" data-avmv="'+h+'"'+(extra||'')+' aria-pressed="'+(cur===h)+'" aria-label="'+n+'" title="'+n+'" style="'+ST.swStyle(h)+'"></button>').join('')+'</div>'}
function avmRoupaHTML(L,ST,grp){return AVM_PARTS.filter(([k])=>!(k==='outer'&&L.outer==='nada')).map(([k,n])=>{const p=L[k+'Pat']||'liso';return grp('Estampa · '+n,avmChips(ST,k+'Pat',AVM_PATS,p)+(p!=='liso'?'<p class="'+ST.lbl+'">cor da estampa</p>'+avmSws(ST,k+'PatC',L[k+'PatC']||''):''))}).join('')}
function avmHairHTML(L,ST,grp){const f=L.hairFx||'nada';return grp('Efeito no cabelo',avmChips(ST,'hairFx',AVM_HFX,f)+(f!=='nada'&&f!=='raiz'?'<p class="'+ST.lbl+'">cor do efeito</p>'+avmSws(ST,'hairFxC',L.hairFxC||'#ff5fa2'):''))}
function avmAccHTML(L,ST,grp){const on=AVO.acc.filter(([k])=>L.acc&&L.acc[k]);if(!on.length) return grp('Cor dos acessórios','<p class="'+ST.lbl+'">liga um acessório acima e escolhe a cor dele aqui.</p>');
  if(!on.some(([k])=>k===AVM_UI.accSel)) AVM_UI.accSel=on[0][0];const k=AVM_UI.accSel;
  return grp('Cor dos acessórios','<p class="'+ST.lbl+'">qual acessório?</p>'+avmChips(ST,'_accSel',on,k)+'<p class="'+ST.lbl+'">cor</p>'+avmSws(ST,'accX',(L.accX||{})[k]||'',' data-avmk="'+k+'"',true))}
function avmApply(L,el){const k=el.dataset.avm,v=el.dataset.avmv;if(k==='_accSel'){AVM_UI.accSel=v;return}
  if(k==='accX'){L.accX=Object.assign({},L.accX||{});if(v) L.accX[el.dataset.avmk]=v;else delete L.accX[el.dataset.avmk];return}
  L[k]=v;if(/Pat$/.test(k)&&v!=='liso'&&!L[k+'C']){const base=L[k.replace('Pat','C')+'X']||(AVO.cloth[L[k.replace('Pat','C')]]||AVO.cloth[0])[1];L[k+'C']=avmContrast(base)}}

/* ======== BELE · avatar das duas (mesmo desenhista de personagens do bm) ======== */
(function(){
const {S,sb,$,el,toast}=window.B;
const GEN=[['mulher','Mulher'],['homem','Homem']],BEARD=[['','Sem barba'],['bigode','Bigode'],['curta','Barba curta'],['cheia','Barba cheia'],['cavanhaque','Cavanhaque']];
const LOOK={},IMGC={},SLOTS={};const AVS={tab:'corpo',draft:null,who:null,prev:[],blink:0,person:null};
const key=u=>'look_'+u;
function norm(L){ const base=defaultLook(); if(!L){ base.scene='rosa'; base.acc={}; base.outer='nada'; base.hair='liso'; base.topC=AVO.cloth.findIndex(c=>c[0]==='Rosa'); if(base.topC<0) base.topC=2; } const d=Object.assign(base,L||{}); if(d.gender==='nb') d.gender=''; d.acc=Object.assign({},L?(L.acc||{}):{}); return d; }
async function loadLooks(){ const ids=[S.me,S.partner].filter(Boolean); for(const u of ids){ const {data}=await sb.from("games").select("*").eq("id",key(u)).maybeSingle(); const st=data&&data.state; S.games[key(u)]=st||null; if(st&&st.look){ LOOK[u]=norm(st.look); delete IMGC[u]; } SLOTS[u]=(st&&st.slots)||[]; } refreshOut(); }
function crop(cv,u){ const g=cv.getContext('2d');const d=g.getImageData(0,0,cv.width,cv.height).data;let x0=cv.width,x1=0,y0=cv.height,y1=0;for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++) if(d[(y*cv.width+x)*4+3]>0){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<x0) return cv;const w=x1-x0+1,h=y1-y0+1,s=4;const o=document.createElement('canvas');o.width=w*s;o.height=h*s;const og=o.getContext('2d');og.imageSmoothingEnabled=false;og.drawImage(cv,x0,y0,w,h,0,0,w*s,h*s);if(u&&window.BeleEnf) try{ window.BeleEnf.draw(og,u,-x0*s,-y0*s,s); }catch(e){} return o}
window.BeleLook={has:u=>!!LOOK[u],get:u=>LOOK[u]||null,
  img(u,cls){ const L=LOOK[u]; if(!L) return null; if(!IMGC[u]){ try{ IMGC[u]=crop(avDrawChar(L),u).toDataURL(); }catch(e){ return null; } } const i=el("img","px"+(cls?" "+cls:"")); i.src=IMGC[u]; i.alt=(S.profiles[u]&&S.profiles[u].name)||""; i.style.objectFit="contain"; return i; },
  canvas(u){ const L=LOOK[u]; return L?avDrawChar(L):null; },
  look(u){ return LOOK[u]||null; }, refresh(u){ delete IMGC[u]; refreshOut(); },
  charOf(L){ return avDrawChar(norm(L||null)); },
  char(u){ return avDrawChar(LOOK[u]||norm(null)); },
  norm,
  url(L){ try{ return crop(avDrawChar(norm(L))).toDataURL(); }catch(e){ return ''; } },
  editPerson(pid){ AVS.person=pid; AVS.prev=[]; const P=((S.games.pessoas||{}).list||[]).find(x=>x.id===pid); AVS.draft=norm(P&&P.look?P.look:null); AVS.tab='rosto'; go('avatar'); setTimeout(render,60); }};
function refreshOut(){ try{ renderMoods(); }catch(e){} try{ if(typeof renderNow==="function") renderNow(); }catch(e){} if(S.view==="avatar") render(); }
/* mudou do outro lado (tempo real chega em S.games) */
const LSIG={}; /* última versão crua vista de cada pessoa: LOOK[u] passa por norm() (chaves completadas/reordenadas), então comparar com ele dava "mudou" a cada 2s */
setInterval(()=>{ [S.me,S.partner].filter(Boolean).forEach(u=>{ const st=S.games[key(u)]; if(st) SLOTS[u]=st.slots||SLOTS[u]||[]; if(!(st&&st.look)) return; const sig=JSON.stringify(st.look); if(LSIG[u]===sig) return; if(u===S.me&&AVS.draft) return; const first=LSIG[u]===undefined; LSIG[u]=sig; if(first&&LOOK[u]) return; LOOK[u]=norm(st.look); delete IMGC[u]; refreshOut(); if(u!==S.me&&!first) toast((S.profiles[u]&&S.profiles[u].name||"ela")+" mudou o visual ✨"); }); },2000);
/* ---------- editor ---------- */
const TABS=[['corpo','corpo'],['rosto','rosto'],['cabelo','cabelo'],['roupa','roupa'],['sapato','calçados'],['joias','joias'],['atelie','ateliê'],['acess','acessórios'],['cena','cenário']];
function chips(k,list){ const L=AVS.draft; return '<div class="avc">'+list.map(([v,l])=>'<button type="button" data-avk="'+k+'" data-avv="'+v+'" aria-pressed="'+(String(L[k]||'')===String(v))+'">'+l+'</button>').join('')+'</div>'; }
function sws(k,list,pair){ const L=AVS.draft; return '<div class="avsw">'+list.map((c,i)=>{ const hex=pair?c[1]:c; return '<button type="button" data-avk="'+k+'" data-avv="'+i+'" data-num="1" style="background:'+hex+'" aria-label="'+(pair?c[0]:'tom '+(i+1))+'" aria-pressed="'+(L[k]===i)+'"></button>'; }).join('')+'</div>'; }
function tog(k,l){ const L=AVS.draft; return '<button type="button" class="avt" data-avtog="'+k+'" aria-pressed="'+(!!L[k])+'">'+(L[k]?'♥ ':'♡ ')+l+'</button>'; }
function grp(t,h){ return '<div class="avg"><div class="label">'+t+'</div>'+h+'</div>'; }
function panel(){ const L=AVS.draft,t=AVS.tab; if(window.AVUI&&window.AVE){ const r=AVUI.panel(t,L,window.AVE,panel0); if(r!=null) return r; } return panel0(); }
function panel0(){ const L=AVS.draft,t=AVS.tab;
  if(t==='corpo') return grp('gênero',chips('gender',GEN))+grp('altura · <b id="avh">'+(L.height||(L.gender==='homem'?176:165))+' cm</b>','<input type="range" min="140" max="205" step="1" value="'+(L.height||(L.gender==='homem'?176:165))+'" id="avhr" class="avrange">')+grp('pele',sws('skin',AVO.skins))+grp('barba',chips('beard',BEARD));
  if(t==='rosto') return grp('olhos',sws('eyes',AVO.eyes,1))+grp('olhar (formato)',chips('eyeStyle',[['','Padrão']].concat((AVO.eyeStyles||[]).filter(x=>x[0]!=='padrao'))))+grp('sobrancelhas',chips('brows',AVO.brows))+grp('boca',chips('mouth',AVO.mouth))+grp('expressão',chips('expr',AVO.expr||[['normal','normal']]))+grp('batom',sws('lips',AVO.lips,1))+grp('detalhes','<div class="avc">'+tog('blush','blush')+tog('freckles','sardas')+tog('liner','delineado')+tog('mark','pinta')+tog('blushA','blush anime')+'</div>');
  if(t==='cabelo') return grp('estilo',chips('hair',AVO.hair))+grp('cor',sws('hairC',AVO.hairC,1));
  if(t==='roupa') return grp('parte de cima',chips('top',AVO.top))+grp('cor',sws('topC',AVO.cloth,1))+grp('por cima',chips('outer',AVO.outer))+(L.outer!=='nada'?grp('cor de cima',sws('outerC',AVO.cloth,1)):'')+grp('parte de baixo',chips('bottom',AVO.bottom))+grp('cor',sws('bottomC',AVO.cloth,1))+grp('sapato',chips('shoes',AVO.shoes))+grp('cor',sws('shoesC',AVO.cloth,1));
  if(t==='acess') return grp('acessórios','<div class="avc">'+AVO.acc.map(([k,l])=>'<button type="button" data-avacc="'+k+'" aria-pressed="'+(!!L.acc[k])+'">'+(L.acc[k]?'♥ ':'')+l+'</button>').join('')+'</div>');
  if(t==='cena') return grp('cenário',chips('scene',AVO.scenes))+(L.scene==='liso'?grp('cor do fundo',sws('plainC',AVO.plain)):'');
  return ''; }
function slotsHTML(u,mine){ const L=SLOTS[u]||[]; if(!L.length&&!mine) return ''; const nm=mine?'':((S.profiles[u]&&S.profiles[u].name)||'ela'); const nid='slots'+(mine?'me':'her'); return '<div class="label">'+(mine?'meus visuais':'visuais da '+esc3(nm)+' · '+L.length)+'</div><div class="avcar"><button type="button" class="avarr" data-avarr="-1" data-for="'+nid+'" aria-label="anterior">‹</button><div class="avslots" data-strip="'+nid+'" style="flex:1;min-width:0;margin-bottom:0">'+L.map((x,i)=>'<div class="avslot"><button type="button" data-avslot="'+i+'" data-u="'+(u===S.me?'me':'her')+'"><canvas class="px" data-avsc="'+i+'" data-u="'+(u===S.me?'me':'her')+'" width="48" height="80"></canvas><span>'+esc3(x.name||('visual '+(i+1)))+'</span></button>'+(mine?'<i data-avsdel="'+i+'" aria-label="apagar">×</i>':'')+'</div>').join('')+(mine&&L.length<8?'<button type="button" class="avslotadd" data-avact="slot">＋<span>guardar este como visual novo</span></button>':'')+'</div><button type="button" class="avarr" data-avarr="1" data-for="'+nid+'" aria-label="próximo">›</button></div>'; }
function render(){ const box=$("#avatar-body"); if(!box) return; const me=S.me,her=S.partner; const mine=!AVS.who||AVS.who===me;
  if(AVS.person){ const P=((S.games.pessoas||{}).list||[]).find(x=>x.id===AVS.person); box.innerHTML='<div class="avtop"><div class="avstage"><canvas id="avcv" class="px" width="64" height="80"></canvas><div class="avname">visual de '+esc3(P?P.name:'')+'</div></div></div><div class="row avbtns"><button type="button" class="btn sm" data-avact="back">‹ pessoas</button><button type="button" class="btn primary sm" data-avact="psave">guardar</button></div><div class="seg avtabs">'+TABS.map(([k,l])=>'<button type="button" data-avtab="'+k+'" aria-pressed="'+(AVS.tab===k)+'">'+l+'</button>').join('')+'</div><div class="box avpanel">'+panel()+'</div>'; paint(); return; }
  if(!AVS.draft) AVS.draft=norm(LOOK[me]||null);
  const hn=her?((S.profiles[her]&&S.profiles[her].name)||'ela'):null;
  let h='<div class="avtop"><div class="avstage"><canvas id="avcv" class="px" width="64" height="80"></canvas><div class="avname">'+(mine?'você':esc3(hn))+'</div></div>'
   +'<div class="avside">'+(her?'<button type="button" class="avpick'+(mine?' on':'')+'" data-avwho="me"><canvas class="px" data-avmini="me" width="48" height="80"></canvas><span>eu</span></button><button type="button" class="avpick'+(!mine?' on':'')+'" data-avwho="her"><canvas class="px" data-avmini="her" width="48" height="80"></canvas><span>'+esc3(hn)+'</span></button>':'')
   +'</div></div>';
  if(mine){ h+='<div class="row avbtns"><button type="button" class="btn sm" data-avact="rand">🎲 aleatório</button><button type="button" class="btn sm" data-avact="undo"'+(AVS.prev.length?'':' disabled')+'>↶ desfazer</button><button type="button" class="btn sm" data-avact="setbase">📌 rosto fixo p/ experimentar</button><button type="button" class="btn primary sm" data-avact="save">guardar</button></div>'
    +slotsHTML(me,true)+'<div class="seg avtabs">'+TABS.map(([k,l])=>'<button type="button" data-avtab="'+k+'" aria-pressed="'+(AVS.tab===k)+'">'+l+'</button>').join('')+'</div><div class="box avpanel">'+panel()+'</div>'; }
  else h+='<p class="muted" style="text-align:center">'+(AVS.peek?'visual <b>“'+esc3(AVS.peek.name||'visual')+'”</b> da <b>'+esc3(hn)+'</b>':'o visual de agora da <b>'+esc3(hn)+'</b>')+' · só ela muda o dela ♥</p><p class="muted" style="text-align:center;font-size:12px">'+(((S.games[key(S.me)]||{}).base)?'📌 ao experimentar, usa o seu rosto fixo':'dica: no seu closet, toca em “📌 rosto fixo” pra escolher o rosto que fica quando você experimenta')+'</p><div class="row avbtns"><button type="button" class="btn primary sm" data-avact="tryon">👗 experimentar só a roupa (meu rosto fica)</button><button type="button" class="btn sm" data-avact="tryfull">🔁 visual inteiro</button>'+(AVS.peek?'<button type="button" class="btn sm" data-avact="unpeek">↩ visual de agora</button>':'')+'</div>'+slotsHTML(her,false)+(LOOK[her]?'':'<p class="muted" style="text-align:center">ela ainda não montou o avatar. manda um recadinho pra ela vir aqui 💌</p>');
  box.innerHTML=h; paint(); }
/* o que é 'a gente': corpo, rosto e cabelo (+ cenário). tudo isso fica ao experimentar roupa; só vestimenta, joias, boné e estampas trocam */
const FACE_KEYS=['gender','height','weight','skin','beard','eyes','eyeStyle','blushA','brows','mouth','expr','lips','blush','freckles','liner','mark','hair','hairC','hairFx','hairFxC','scene','plainC'];
function esc3(s){ return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]); }
function paint(){ paint0(); paintX(); }
function paint0(){ const cv=$("#avcv"); if(!cv) return; const mine=AVS.person||!AVS.who||AVS.who===S.me; const L=mine?AVS.draft:(AVS.peek&&AVS.peek.look?norm(AVS.peek.look):(LOOK[S.partner]||null));
  if(L){ const LL=Object.assign({},L,{_blink:AVS.blink?1:0}); avRender(cv,LL); } else { const g=cv.getContext('2d'); g.fillStyle='#2e1824'; g.fillRect(0,0,64,80); g.fillStyle='#ff9ecb'; g.font='10px monospace'; g.fillText('?',29,44); }
  document.querySelectorAll('[data-avsc]').forEach(c=>{ const u=c.dataset.u==='me'?S.me:S.partner; const x=(SLOTS[u]||[])[+c.dataset.avsc]; const g=c.getContext('2d'); g.clearRect(0,0,48,80); if(x&&x.look) g.drawImage(avDrawChar(norm(x.look)),0,0); });
  document.querySelectorAll('[data-avmini]').forEach(c=>{ const u=c.dataset.avmini==='me'?S.me:S.partner; const LL=u===S.me?AVS.draft:LOOK[u]; const g=c.getContext('2d'); g.clearRect(0,0,48,80); if(LL) g.drawImage(avDrawChar(LL),0,0); }); }
function paintX(){ if(window.AVUI) try{ AVUI.after(); }catch(e){ console.error(e); } }
let blinkT=0; function blinkLoop(){ clearTimeout(blinkT); if(S.view!=="avatar") return; AVS.blink=1; paint(); setTimeout(()=>{ AVS.blink=0; paint(); },140); blinkT=setTimeout(blinkLoop,2600+Math.random()*2400); }
function push(){ AVS.prev.push(JSON.stringify(AVS.draft)); if(AVS.prev.length>30) AVS.prev.shift(); }
document.addEventListener('click',e=>{ const t=e.target.closest('[data-avk],[data-avtog],[data-avacc],[data-avtab],[data-avact],[data-avwho],[data-avslot],[data-avsdel]'); if(!t||S.view!=="avatar") return; const L=AVS.draft;
  if(t.dataset.avtab){ AVS.tab=t.dataset.avtab; render(); return; }
  if(t.dataset.avwho){ AVS.who=t.dataset.avwho==='me'?S.me:S.partner; AVS.peek=null; render(); return; }
  if(t.dataset.avact==='tryon'||t.dataset.avact==='tryfull'){ const pk=AVS.peek?AVS.peek.look:(LOOK[S.partner]||null); if(pk){ const full=t.dataset.avact==='tryfull'; const baseF=(S.games[key(S.me)]||{}).base; const mine=baseF?JSON.parse(JSON.stringify(baseF)):JSON.parse(JSON.stringify(AVS.draft||LOOK[S.me]||norm(null))); AVS.who=S.me; AVS.peek=null; push(); const next=JSON.parse(JSON.stringify(pk));
      if(!full) FACE_KEYS.forEach(k=>{ if(mine[k]===undefined) delete next[k]; else next[k]=JSON.parse(JSON.stringify(mine[k])); });
      AVS.draft=norm(next); render(); toast(full?'experimentando o visual inteiro 👗 (só vale se guardar)':(baseF?'experimentando só a roupa 👗 com o seu rosto fixo 📌 (só vale se guardar)':'experimentando só a roupa 👗 seu rosto fica (só vale se guardar)')); } return; }
  if(t.dataset.avact==='unpeek'){ AVS.peek=null; render(); return; }
  if(t.dataset.avact==='rand'){ push(); const keep=L.scene; AVS.draft=Object.assign(avRandom(),{gender:L.gender,height:L.height,weight:L.weight,scene:keep}); render(); return; }
  if(t.dataset.avact==='undo'){ const p=AVS.prev.pop(); if(p){ AVS.draft=JSON.parse(p); render(); } return; }
  if(t.dataset.avact==='save'){ saveLook(); return; }
  if(t.dataset.avact==='setbase'){ saveBase(); return; }
  if(t.dataset.avact==='psave'){ savePerson(); return; }
  if(t.dataset.avact==='back'){ AVS.person=null; AVS.draft=null; go('pessoas'); return; }
  if(t.dataset.avact==='slot'){ const nm=(prompt('nome desse visual (ex.: rolê, pijama, show)')||'').trim().slice(0,20); const arr=SLOTS[S.me]=SLOTS[S.me]||[]; const LL=JSON.parse(JSON.stringify(L)); delete LL._blink; arr.push({name:nm||('visual '+(arr.length+1)),look:LL}); saveLook(true); return; }
  if(t.dataset.avsdel!=null){ if(!confirm('apagar esse visual?')) return; (SLOTS[S.me]||[]).splice(+t.dataset.avsdel,1); saveLook(true); return; }
  if(t.dataset.avslot!=null){ const u=t.dataset.u==='me'?S.me:S.partner; const x=(SLOTS[u]||[])[+t.dataset.avslot]; if(!x) return; if(u===S.me){ push(); AVS.draft=norm(x.look); render(); toast('carregou “'+(x.name||'visual')+'”. toca em guardar pra usar ✨'); } else { AVS.peek=x; render(); } return; }
  push();
  if(t.dataset.avk){ const k=t.dataset.avk; let v=t.dataset.avv; if(t.dataset.num) v=+v; L[k]=v; if(k==='gender'&&v==='homem'){ if(!L.height) L.height=176; } if(k==='gender'&&v==='mulher'&&!L.height) L.height=165; }
  if(t.dataset.avtog){ const k=t.dataset.avtog; L[k]=!L[k]; }
  if(t.dataset.avacc){ const k=t.dataset.avacc; L.acc[k]=!L.acc[k]; if(!L.acc[k]) delete L.acc[k]; if(k==='fones'&&L.acc.fones){ delete L.acc.boina; delete L.acc.bone; } if((k==='boina'||k==='bone')&&L.acc[k]) delete L.acc.fones; }
  const y=$("#main").scrollTop; render(); $("#main").scrollTop=y; });
document.addEventListener('input',e=>{ if(e.target.id!=='avhr'||!AVS.draft) return; AVS.draft.height=+e.target.value; const b=$("#avh"); if(b) b.textContent=e.target.value+' cm'; paint(); });
/* rosto fixo p/ experimentar: guarda só corpo/rosto/cabelo (FACE_KEYS) ao lado dos looks, sem mexer no visual atual nem nos visuais salvos */
async function saveBase(){ const L=AVS.draft; if(!L) return; const base={}; FACE_KEYS.forEach(k=>{ if(L[k]!==undefined) base[k]=JSON.parse(JSON.stringify(L[k])); });
  const cur=S.games[key(S.me)]||{}; const st={slots:SLOTS[S.me]||cur.slots||[],base,at:new Date().toISOString()}; if(cur.look) st.look=cur.look;
  const {error}=await sb.from("games").upsert({id:key(S.me),state:st,updated_at:new Date().toISOString()}); if(error){ toast("Não salvou 😕"); return; }
  S.games[key(S.me)]=st; toast("rosto fixo guardado 📌 é ele que fica quando você experimentar roupa"); render(); }
async function saveLook(onlySlots){ const L=onlySlots&&LOOK[S.me]?JSON.parse(JSON.stringify(LOOK[S.me])):JSON.parse(JSON.stringify(AVS.draft)); delete L._blink; const st={look:L,slots:SLOTS[S.me]||[],at:new Date().toISOString()}; const pb=(S.games[key(S.me)]||{}).base; if(pb) st.base=pb;
  const {error}=await sb.from("games").upsert({id:key(S.me),state:st,updated_at:new Date().toISOString()}); if(error){ toast("Não salvou 😕"); return; }
  S.games[key(S.me)]=st; LOOK[S.me]=norm(L); delete IMGC[S.me]; toast(onlySlots?"visuais atualizados ✨":"Avatar guardado ✨"); refreshOut(); }
async function savePerson(){ const st=JSON.parse(JSON.stringify(S.games.pessoas||{list:[]})); const P=st.list.find(x=>x.id===AVS.person); if(!P) return; const L=JSON.parse(JSON.stringify(AVS.draft)); delete L._blink; P.look=L; S.games.pessoas=st; const {error}=await sb.from('games').upsert({id:'pessoas',state:st,updated_at:new Date().toISOString()}); if(error){ toast('Não salvou 😕'); return; } toast('visual de '+P.name+' guardado ✨'); AVS.person=null; AVS.draft=null; go('pessoas'); setTimeout(()=>{ try{ window.__rPesFn&&window.__rPesFn(); }catch(e){} },50); }
window.B.LOADERS.avatar=()=>{ loadLooks().then(()=>{ if(!AVS.person) AVS.draft=norm(LOOK[S.me]||null); render(); blinkLoop(); }); };
/* entra/sai da tela */
const _go=go; go=function(v){ if(v!=="avatar"&&AVS.person){ AVS.person=null; AVS.draft=null; } _go(v); if(v==="avatar"){ if(window.B.loaded.avatar){ render(); } blinkLoop(); } }; window.B.go=go;
const wait=setInterval(()=>{ if(S.me&&S.members.length){ clearInterval(wait); loadLooks(); } },400);
if(window.AVV2&&AVV2.polishWrap) avDrawChar=AVV2.polishWrap(avDrawChar);
window.AVE={AVS,push,render,paint,grp,sws,chips,tog,norm,saveLook,savePerson,SLOTS,LOOK,BEARD,GEN};
/* ---- avatar+: estampas, efeito no cabelo, cor dos acessórios ---- */
const AVM_STL={grid:'avc',chip:'',sgrid:'avsw avmsw',sw:'',swStyle:h=>'background:'+h,lbl:'label avml'};
{ const _panel=panel; panel=function(){ let h=_panel(); const L=AVS.draft; if(!L) return h; const g=(t,x)=>grp(t.toLowerCase(),x);
  if(AVS.tab==='roupa') h+=avmRoupaHTML(L,AVM_STL,g); if(AVS.tab==='cabelo') h+=avmHairHTML(L,AVM_STL,g); if(AVS.tab==='acess') h+=avmAccHTML(L,AVM_STL,g); return h; }; }
document.addEventListener('click',e=>{ const t=e.target.closest('[data-avm]'); if(!t||S.view!=="avatar"||!AVS.draft) return; if(t.dataset.avm!=='_accSel') push(); avmApply(AVS.draft,t); const y=$("#main").scrollTop; render(); $("#main").scrollTop=y; });
})();
