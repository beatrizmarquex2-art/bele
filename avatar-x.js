/* ======== BELE · avatar-x: cabelos novos, sapatos, joias, cores livres, peso e peças de moda
   desenhados no mesmo pixel art 48×80 do avatar.js. Carregado ANTES do avatar.js; o avatar.js chama
   AVX.extend() (tabelas), AVX.wrap() (desenho) e AVX.body() (peso). Tudo aditivo: looks antigos continuam iguais. ======== */
(function(){
const AVX=window.AVX={};
const rg=(a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push(i);return o};
const hexOk=h=>typeof h==='string'&&/^#[0-9a-f]{6}$/i.test(h);
const mix=(a,b,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const f=(x,y)=>Math.round(x+(y-x)*t);return '#'+((1<<24)|(f(A>>16,B>>16)<<16)|(f((A>>8)&255,(B>>8)&255)<<8)|f(A&255,B&255)).toString(16).slice(1)};

/* ---------- fonte 3×5 e ícones 5×5 (usados no boné, camiseta e tênis) ---------- */
const F3={A:['.#.','#.#','###','#.#','#.#'],B:['##.','#.#','##.','#.#','##.'],C:['.##','#..','#..','#..','.##'],D:['##.','#.#','#.#','#.#','##.'],E:['###','#..','##.','#..','###'],F:['###','#..','##.','#..','#..'],G:['.##','#..','#.#','#.#','.##'],H:['#.#','#.#','###','#.#','#.#'],I:['###','.#.','.#.','.#.','###'],J:['..#','..#','..#','#.#','.#.'],K:['#.#','#.#','##.','#.#','#.#'],L:['#..','#..','#..','#..','###'],M:['#.#','###','###','#.#','#.#'],N:['##.','#.#','#.#','#.#','#.#'],O:['.#.','#.#','#.#','#.#','.#.'],P:['##.','#.#','##.','#..','#..'],Q:['.#.','#.#','#.#','##.','.##'],R:['##.','#.#','##.','#.#','#.#'],S:['.##','#..','.#.','..#','##.'],T:['###','.#.','.#.','.#.','.#.'],U:['#.#','#.#','#.#','#.#','###'],V:['#.#','#.#','#.#','#.#','.#.'],W:['#.#','#.#','###','###','#.#'],X:['#.#','#.#','.#.','#.#','#.#'],Y:['#.#','#.#','.#.','.#.','.#.'],Z:['###','..#','.#.','#..','###'],
 '0':['###','#.#','#.#','#.#','###'],'1':['.#.','##.','.#.','.#.','###'],'2':['##.','..#','.#.','#..','###'],'3':['##.','..#','.#.','..#','##.'],'4':['#.#','#.#','###','..#','..#'],'5':['###','#..','##.','..#','##.'],'6':['.##','#..','###','#.#','###'],'7':['###','..#','.#.','.#.','.#.'],'8':['###','#.#','###','#.#','###'],'9':['###','#.#','###','..#','##.'],
 '!':['.#.','.#.','.#.','...','.#.'],'+':['...','.#.','###','.#.','...'],'-':['...','...','###','...','...'],'<':['..#','.#.','#..','.#.','..#'],'3<':['#.#','###','###','.#.','...']};
const ICONS={coracao:['.#.#.','#####','#####','.###.','..#..'],estrela:['..#..','.###.','#####','.###.','.#.#.'],raio:['...##','..##.','.####','..##.','..#..'],smile:['.###.','#.#.#','#####','#.#.#','.###.'],nota:['..###','..#.#','..#..','###..','###..'],caveira:['.###.','#####','#.#.#','#####','.#.#.'],lua:['.###.','##...','##...','##...','.###.'],flor:['.#.#.','#####','.#.#.','#####','.#.#.'],borboleta:['#...#','##.##','.###.','##.##','#...#'],coroa:['#.#.#','#####','#####','#####','.....'],gato:['#...#','#####','#.#.#','#####','.###.'],sol:['#.#.#','.###.','#####','.###.','#.#.#'],trevo:['.#.#.','#####','.###.','#####','.#.#.'],bolinha:['.###.','#####','#####','#####','.###.']};
AVX.ICONS=ICONS;AVX.F3=F3;
AVX.iconList=[['coracao','Coração'],['estrela','Estrela'],['raio','Raio'],['smile','Carinha'],['nota','Nota musical'],['caveira','Caveira'],['lua','Lua'],['flor','Flor'],['borboleta','Borboleta'],['coroa','Coroa'],['gato','Gatinho'],['sol','Sol'],['trevo','Trevo']];

/* ---------- camadas e contorno ---------- */
function mk(){const c=document.createElement('canvas');c.width=48;c.height=80;const g=c.getContext('2d');
  return {c,g,R:(x,y,w,h,col)=>{if(w<=0||h<=0)return;g.fillStyle=col;g.fillRect(x,y,w,h)},P:(pts,col)=>{g.fillStyle=col;pts.forEach(([x,y])=>g.fillRect(x,y,1,1))},SP:(sp,col)=>{g.fillStyle=col;sp.forEach(([y,a,b])=>{if(b>=a)g.fillRect(a,y,b-a+1,1)})}}}
function outlineOf(src,under){const W=48,H=80;const sd=src.getContext('2d').getImageData(0,0,W,H).data;const ud=under?under.getContext('2d').getImageData(0,0,W,H).data:null;
  const out=document.createElement('canvas');out.width=W;out.height=H;const og=out.getContext('2d');const od=og.createImageData(W,H),o=od.data;
  const sp=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&sd[(y*W+x)*4+3]>0;const occ=(x,y)=>sp(x,y)||(ud&&x>=0&&y>=0&&x<W&&y<H&&ud[(y*W+x)*4+3]>0);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(occ(x,y))continue;if(sp(x-1,y)||sp(x+1,y)||sp(x,y-1)||sp(x,y+1)){const k=(y*W+x)*4;o[k]=13;o[k+1]=11;o[k+2]=13;o[k+3]=235}}
  og.putImageData(od,0,0);return out}
function front(cv,F){const g=cv.getContext('2d');g.drawImage(outlineOf(F.c,cv),0,0);g.drawImage(F.c,0,0)}
function back(cv,B){const g=cv.getContext('2d');const ol=outlineOf(B.c,cv);g.save();g.globalCompositeOperation='destination-over';g.drawImage(B.c,0,0);g.drawImage(ol,0,0);g.restore()}
function copy(cv){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);return c}

/* ---------- tabelas novas ---------- */
const HAIR_NEW=[['mediolisa','Médio liso'],['hime','Hime (franja reta)'],['twintail','Maria-chiquinhas altas'],['mullet','Mullet'],['cortina','Franja cortina'],['manbun','Coque masculino'],['surfista','Surfista bagunçado'],['bobreto','Chanel reto japonês'],['sidecut','Sidecut'],['cacheadomedio','Cacheado médio'],['lisolongao','Liso até a cintura'],['wolfleve','Wolf cut leve'],['rabofios','Rabo com fios soltos'],['ondcurto','Ondulado curto'],['social','Social (risca lateral)'],['undercut','Undercut com topete'],['degrade','Degradê (fade)'],['topete','Topete'],['espetado','Espetado'],['cuia','Cuia'],['militar','Máquina 1 (militar)'],['raspado','Raspado'],['cacheadocurto','Cacheado curto'],['afrocurto','Afro curto'],['dreadscurtos','Dreads curtos'],['trancasbox','Box braids']];
const SHOES_NEW=[['chinelo','Chinelo'],['rasteira','Sandália rasteira'],['sapatilha','Sapatilha'],['oxford','Sapato oxford'],['plataforma','Tênis plataforma'],['running','Tênis esportivo'],['skate','Tênis skate'],['chelsea','Botinha chelsea'],['botacano','Bota cano alto'],['sandaliasalto','Sandália de salto'],['crocs','Crocs'],['galocha','Galocha']];
AVX.hairSet=new Set(HAIR_NEW.map(x=>x[0]));AVX.shoeSet=new Set(SHOES_NEW.map(x=>x[0]));
AVX.groups={
 hair:[['curto','curtos e masculinos',['curto','manbun','sidecut','mullet','surfista','pixie','bob','social','undercut','degrade','topete','espetado','cuia','militar','raspado','moicano']],
       ['medio','médios',['chanel','bobreto','cortina','franja','ondulado','mediolisa','wolf','wolfleve','ondcurto','meiopreso','lacao','ondaslongas']],
       ['longo','longos',['liso','hime','lisolongao','cachoslongos','trancas']],
       ['preso','presos, tranças e coques',['rabo','twintail','rabofios','rabobaixo','coque','coquinhos','chiquinha','marias','trancalado','trancasbox','dreads','dreadscurtos']],
       ['volume','cacheados e black',['cacheado','cacheadomedio','cacheadocurto','afro','afrocurto','bunsafro']]],
 shoes:[['tenis','tênis',['tenis','canoalto','plataforma','running','skate']],['casual','casuais e sociais',['mocassim','oxford','sapatilha','chinelo','rasteira','crocs']],['botas','botas e salto',['coturno','salto','chelsea','botacano','galocha','sandaliasalto']]]};

AVX.extend=function(){
  const A=AVO;const addP=(arr,list)=>list.forEach(it=>{if(!arr.some(a=>a[0]===it[0]))arr.push(it)});
  addP(A.hair,HAIR_NEW);addP(A.shoes,SHOES_NEW);
  [ '#fde8d8','#f4cfb0','#e9b996','#c68f6c','#9a6a48','#6b4128','#41261a','#9fd0ff','#b6e8b0','#d2b6f0','#c9ccd4','#ffb3cf' ].forEach(h=>{if(!A.skins.includes(h))A.skins.push(h)});
  addP(A.hairC,[['Preto azulado','#12141f'],['Castanho médio','#6a452c'],['Castanho claro','#8a5e3a'],['Castanho avermelhado','#7a3b22'],['Louro escuro','#a07a3c'],['Louro claro','#e6cf8f'],['Grisalho','#9d9a9a'],['Branco','#f4f1ea'],['Ruivo escuro','#8a2f1c'],['Rosa pastel','#f3b6cf'],['Roxo','#6d3fa3'],['Azul claro','#8fc3ef'],['Verde menta','#8fe0c0'],['Laranja','#f08a2e'],['Dourado','#e6b94a']]);
  addP(A.eyes,[['Violeta','#7a5ac0'],['Rosa','#c0608a'],['Dourados','#d4a63a'],['Preto profundo','#0e0b0c'],['Verde-água','#4aa89a'],['Azul-gelo','#8fc0e0'],['Âmbar','#b8741f'],['Vermelhos','#b3202e']]);
  addP(A.lips,[['Coral','#e0705c'],['Rosa claro','#e89ab0'],['Roxo','#6a3d7a'],['Preto','#201418'],['Natural','#c08a80'],['Pink','#e0408a']]);
  addP(A.cloth,[['Off-white','#f7f3ea'],['Areia','#d9c3a0'],['Terracota','#c0623a'],['Mostarda','#d4a22a'],['Vermelho vivo','#e0242e'],['Coral','#f2705a'],['Rosa bebê','#f6c3d4'],['Pink neon','#ff3d9a'],['Magenta','#b0207a'],['Lavanda','#c9b2ec'],['Lilás claro','#9a7ad0'],['Roxo escuro','#3d2468'],['Azul royal','#2450c8'],['Azul céu','#7fb8f0'],['Turquesa escuro','#20b0b0'],['Menta','#9ee0c8'],['Verde bandeira','#1f8a4a'],['Verde escuro','#1f3a2a'],['Marrom','#5a3a26'],['Chumbo','#4a4850'],['Azul petróleo','#1f5560'],['Nude','#e0b8a0'],['Dourado fosco','#c0a050'],['Rosé','#e0a890']]);
  if(typeof AVM_COLS!=='undefined')addP(AVM_COLS,[['Ouro rosé','#e0a890'],['Bronze','#b07a3a'],['Cobre','#b86a3a'],['Preto fosco','#2a2a2e'],['Rosa neon','#ff4fa8'],['Ciano','#2fd0e8'],['Coral','#ff7a66'],['Menta','#8fe3c4'],['Marinho','#1f2f5c'],['Verde escuro','#2a5a3a']]);
};

/* ---------- cores livres (hex) → entradas temporárias nas tabelas ---------- */
const CMAP=[['skins','skin','skinX'],['hairC','hairC','hairCX'],['eyes','eyes','eyesX'],['lips','lips','lipsX'],['cloth','topC','topCX'],['cloth','outerC','outerCX'],['cloth','bottomC','bottomCX'],['cloth','shoesC','shoesCX']];
function withColors(L,fn){const L2=Object.assign({},L),added=[];
  try{for(const [arr,ik,xk] of CMAP){const hx=L[xk];if(!hexOk(hx))continue;const A=AVO[arr];A.push(arr==='skins'?hx:['_x',hx]);added.push([arr,A.length-1]);L2[ik]=A.length-1}
    return fn(L2)}finally{for(let i=added.length-1;i>=0;i--){AVO[added[i][0]].length=added[i][1]}}}
AVX.color=(L,ik,xk,list)=>hexOk(L[xk])?L[xk]:(list&&list[L[ik]]?(Array.isArray(list[L[ik]])?list[L[ik]][1]:list[L[ik]]):'#888888');

/* ---------- cabelos ---------- */
const CAP=[[5,20,27],[6,18,29],[7,17,30],[8,16,31],[9,16,31],[10,16,31],[11,16,31]];
const HEAD_ACC=['boina','bone','fones','tiara','flor','bandana','coroa','gorro','chapeu','cowboy','laco','presilhas','orelhas','oculoscoracao','redondos','escuros','argolas','brincoestrela','perolinha','septo','gatinho','oculosgrandes','piercing'];
function drawHair(key,B,F,c){
  const {H,HD,HL,S,S2}=c;const st=mix(H,S,.55);
  const hl=(pts)=>F.P(pts,HL);
  switch(key){
  case 'mediolisa':
    B.SP(rg(8,34).map(y=>[y,y<10?15:14,y<10?32:33]),HD);B.R(14,34,20,1,avShade(HD,-.15));
    F.SP(CAP,H);F.R(23,5,1,7,HD);F.SP([[12,17,22],[13,17,21],[14,17,19],[12,25,30],[13,26,30],[14,28,30]],H);
    F.SP(rg(12,33).map(y=>[y,15,17]),H);F.SP(rg(12,33).map(y=>[y,30,32]),H);F.P([[16,34],[31,34]],HD);hl([[19,6],[20,7],[27,6],[28,7],[16,20],[16,26],[31,20],[31,26]]);break;
  case 'lisolongao':
    B.SP(rg(8,58).map(y=>[y,y<10?15:14,y<10?32:33]),HD);B.SP([[59,15,32],[60,16,31]],avShade(HD,-.12));
    F.SP(CAP,H);F.SP([[12,17,25],[13,17,23],[14,17,21],[15,17,19]],H);F.P([[20,5],[20,6],[19,7],[19,8]],HD);
    F.SP(rg(12,56).map(y=>[y,15,17]),H);F.SP(rg(12,56).map(y=>[y,30,32]),H);F.P([[16,57],[31,57],[17,57],[30,57]],HD);hl([[19,6],[21,7],[27,8],[16,22],[16,34],[16,46],[31,24],[31,36],[31,48]]);break;
  case 'wolfleve':{
    B.SP(rg(8,33).map(y=>{const j=y>27?((y*5)%4):0;return [y,y<10?15:14+(y>27?j%3:0),y<10?32:33-(y>27?(3-j)%3:0)]}),HD);
    F.SP(CAP,H);F.P([[21,4],[23,3],[25,4],[27,5],[19,5],[22,5],[26,4]],H);
    F.SP([[12,17,21],[13,17,20],[14,17,19],[15,17,18],[16,17,17],[12,26,30],[13,27,30],[14,28,30],[15,29,30],[16,30,30]],H);F.P([[22,11],[25,11],[24,12]],HD);
    F.SP(rg(12,28).map(y=>[y,15+(y>22&&y%3===0?1:0),17]),H);F.SP(rg(12,28).map(y=>[y,30,32-(y>22&&y%3===1?1:0)]),H);F.P([[15,29],[16,30],[32,29],[31,30],[16,31]],HD);hl([[19,6],[27,6],[16,14],[31,14],[16,21]]);break}
  case 'rabofios':
    B.SP([[2,22,26],[3,21,27],[4,21,29],[5,22,31],[6,27,33]].concat(rg(7,19).map(y=>[y,31+(y>13?1:0),35+(y>13?1:0)]),rg(20,29).map(y=>[y,32,35]),rg(30,34).map(y=>[y,33,34])),HD);
    F.SP(CAP,H);F.SP(rg(12,15).map(y=>[y,16,17]),H);F.SP(rg(12,15).map(y=>[y,30,31]),H);F.R(28,4,2,2,'#ff5fa2');F.R(18,8,12,1,HL);
    F.SP(rg(16,25).map(y=>[y,16,y<21?17:16]),H);F.SP(rg(16,25).map(y=>[y,31,y<21?31:31]),H);F.P([[17,26],[17,27],[30,26],[30,27],[18,13],[29,13],[19,12],[28,12]],H);F.P([[16,19],[16,23],[31,18]],HL);break;
  case 'ondcurto':
    B.SP(rg(8,24).map(y=>{const w=[0,1,1,0][y%4];return [y,14+w,33-w]}),HD);
    F.SP(CAP,H);F.SP([[12,17,25],[13,17,22],[14,17,19]],H);F.SP(rg(12,23).map(y=>{const o=(y%4<2)?0:1;return [y,14+o,17]}),H);F.SP(rg(12,23).map(y=>{const o=(y%4<2)?0:1;return [y,30,33-o]}),H);F.P([[15,24],[16,24],[31,24],[32,24]],HD);hl([[19,6],[20,7],[27,7]]);break;
  case 'social':
    F.SP([[3,22,27],[4,19,28],[5,18,29],[6,17,30],[7,17,30],[8,16,31],[9,16,31],[10,16,31],[11,16,18],[11,29,31]],H);F.R(21,3,6,1,HL);F.P([[19,6],[20,6],[20,7],[19,8],[20,5]],HD);
    F.SP([[10,17,19],[9,17,30]],H);F.P([[16,12],[31,12],[16,13],[31,13]],st);F.R(22,5,5,1,HL);F.P([[23,7],[25,7],[27,8]],HL);break;
  case 'undercut':
    F.SP([[1,22,27],[2,20,29],[3,19,30],[4,18,30],[5,17,30],[6,17,30],[7,17,30],[8,17,30],[9,17,30],[10,17,30],[11,17,19],[11,28,30]],H);F.SP([[8,16,16],[9,16,16],[8,31,31],[9,31,31]],st);
    for(let y=8;y<=15;y++){F.P([[16,y],[17,y],[30,y],[31,y]],mix(H,S,.4+(y-8)*.07))}
    F.P([[19,3],[22,2],[25,3],[28,4],[20,5],[24,5],[27,6]],HL);F.R(20,1,8,1,HD);F.SP([[12,17,22]],H);break;
  case 'degrade':
    F.SP([[4,20,27],[5,18,29],[6,17,30],[7,17,30],[8,17,30],[9,17,30],[10,17,30],[11,17,19],[11,28,30],[12,19,28]],H);
    for(let y=8;y<=17;y++){const t=.1+(y-8)*.09;F.P([[16,y],[17,y],[30,y],[31,y]],mix(H,S,Math.min(.9,t)))}
    F.P([[20,5],[22,5],[25,6]],HL);F.R(19,4,9,1,HL);break;
  case 'topete':
    F.SP([[0,22,28],[1,20,30],[2,19,31],[3,18,31],[4,17,30],[5,17,30],[6,16,31],[7,16,31],[8,16,31],[9,16,31],[10,16,31],[11,16,31],[12,17,30],[13,16,31]],H);
    F.SP(rg(12,16).map(y=>[y,16,17]),H);F.SP(rg(12,15).map(y=>[y,30,31]),H);F.SP([[13,17,20],[13,28,30]],H);
    F.SP([[12,21,27],[13,21,26]],S);F.R(22,1,6,1,HL);F.P([[20,3],[23,3],[26,3],[22,5],[26,5],[19,7],[28,7]],HL);F.P([[22,12],[24,12]],H);break;
  case 'espetado':
    F.SP(CAP,H);F.SP([[12,17,22],[13,17,20],[12,26,30]],H);F.SP(rg(12,16).map(y=>[y,16,17]),H);F.SP(rg(12,15).map(y=>[y,30,31]),H);
    for(let x=17;x<=30;x+=2){const h=2+((x*7)%3);for(let k=1;k<=h;k++)F.P([[x,5-k],[x+1,5-k+(k>h-1?1:0)]],k===h?HL:H)}break;
  case 'cuia':
    F.SP(CAP.concat([[12,16,31],[13,16,31],[14,17,30],[15,16,17],[16,16,17],[17,16,17],[15,30,31],[16,30,31],[17,30,31]]),H);F.R(17,14,14,1,HD);F.R(19,6,10,1,HL);hl([[20,12],[24,12],[27,13]]);break;
  case 'cacheadocurto':case 'afrocurto':{
    const afro=key==='afrocurto',cx=23.5,cy=afro?7.5:8.5,rx=afro?14.5:12.8,ry=afro?10.5:9;
    for(let y=0;y<=19;y++)for(let x=5;x<=42;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy>1+.08*Math.sin((x+y*2)*1.3))continue;if(y>=12&&x>=17&&x<=30)continue;if(y>17&&!afro)continue;if(y>18)continue;
      F.R(x,y,1,1,(x*3+y*5)%7===0?HL:((x+y)%3===0?HD:H))}
    for(let x=15;x<=32;x+=3)F.P([[x,10+(x%2)]],H);break}
  case 'dreadscurtos':
    B.SP(rg(8,30).map(y=>[y,15,32]),HD);
    F.SP(CAP,H);F.P([[19,3],[22,3],[25,3],[28,4],[18,4]],H);
    [[13,26],[15,20],[16,17],[31,17],[32,20],[34,26],[14,12],[33,12]].forEach(([x,len],i)=>{for(let y=9;y<=len;y++)F.P([[x+((y>>2)%2?1:0),y],[x+1+((y>>2)%2?1:0),y]],y%3?H:HD);F.P([[x+1,len]],i%2?'#ffd84d':'#ff5fa2')});
    F.SP([[12,17,22],[13,17,20]],H);hl([[19,6],[26,6]]);break;
  case 'trancasbox':
    for(let i=0;i<10;i++){const x=14+i*2,len=44+((i*5)%9);for(let y=8;y<=len;y++)B.R(x,y,2,1,((y+(i%2))%4<2)?HD:avShade(HD,-.18));B.P([[x,len+1],[x+1,len+1]],'#ffd84d')}
    F.SP(CAP,H);[19,23,27].forEach(x=>F.R(x,5,1,7,HD));F.SP([[12,17,23],[13,17,20],[12,25,30]],H);
    for(const bx of [15,30])for(let y=12;y<=50;y++)F.R(bx,y,3,1,((y>>1)%2)?H:HD);F.R(15,51,3,2,'#ffd84d');F.R(30,51,3,2,'#ff5fa2');hl([[20,6],[26,7]]);break;

  case 'hime':
    B.SP(rg(8,56).map(y=>[y,y<10?15:14,y<10?32:33]),HD);B.R(14,57,20,1,avShade(HD,-.12));
    F.SP(CAP,H);F.SP([[12,16,31],[13,16,31],[14,17,30]],H);F.P([[16,14],[31,14],[19,15],[22,15],[25,15],[28,15]],HD);
    F.SP(rg(12,40).map(y=>[y,14,17]),H);F.SP(rg(12,40).map(y=>[y,30,33]),H);F.R(14,41,4,1,HD);F.R(30,41,4,1,HD);
    F.P([[20,6],[21,7],[26,6],[16,22],[16,30],[31,24],[31,32],[19,13],[27,13]],HL);F.R(18,9,12,1,HL);break;
  case 'twintail':
    [[13,8],[34,8]].forEach(([cx,cy],i)=>{ for(let y=cy;y<=50;y++){ const sw=Math.round(Math.sin((y-cy)*.16)*2.2*(i?1:-1)); const w=y<cy+3?3:(y>44?Math.max(1,51-y):4); B.R(cx-1+sw*(i?1:1),y,w,1,((y>>1)%2)?H:HD) } });
    F.SP(CAP,H);F.SP([[12,17,25],[13,17,22],[14,17,20],[12,27,30],[13,28,30]],H);F.P([[22,11],[24,12],[26,11]],HD);F.SP(rg(12,17).map(y=>[y,16,17]),H);F.SP(rg(12,17).map(y=>[y,30,31]),H);
    F.R(12,7,3,3,'#ff5fa2');F.R(33,7,3,3,'#ff5fa2');F.P([[13,7],[34,7]],'#ffb3cf');hl([[19,6],[27,6],[20,8]]);break;
  case 'mullet':
    B.SP([[8,15,32],[9,15,32]].concat(rg(10,16).map(y=>[y,14,33]),rg(17,26).map(y=>[y,15,32]),rg(27,36).map(y=>[y,17,30]),[[37,19,28],[38,21,26]]),HD);
    F.SP(CAP,H);F.SP([[12,17,23],[13,17,21],[12,27,30],[13,28,30],[14,29,30]],H);F.P([[19,14],[21,14],[27,14]],H);F.SP(rg(12,19).map(y=>[y,15,17]),H);F.SP(rg(12,19).map(y=>[y,30,32]),H);F.P([[16,20],[31,20]],HD);hl([[19,6],[21,7],[27,7]]);break;
  case 'cortina':
    B.SP(rg(8,50).map(y=>[y,y<10?15:14,y<10?32:33]),HD);
    F.SP(CAP,H);F.R(23,3,2,8,HD);
    F.SP([[10,17,22],[11,17,21],[12,17,20],[13,17,19],[14,17,18],[15,16,17],[10,25,30],[11,26,30],[12,27,30],[13,28,30],[14,29,30],[15,30,31]],H);
    F.SP(rg(12,48).map(y=>[y,15,17]),H);F.SP(rg(12,48).map(y=>[y,30,32]),H);F.P([[16,49],[31,49],[17,49],[30,49]],HD);hl([[19,6],[20,8],[27,6],[26,8],[16,24],[16,34],[31,26],[31,36]]);break;
  case 'manbun':
    for(let y=-1;y<=6;y++)for(let x=19;x<=29;x++){const d=Math.hypot(x-24,(y-2)*1.1);if(d<=4.2)F.R(x,y,1,1,(x+y)%3===0?HD:(d<2&&x<24?HL:H))}
    F.R(20,6,8,1,'#2a1d16');
    F.SP([[5,20,27],[6,18,29],[7,17,30],[8,16,31],[9,16,31],[10,16,31],[11,17,30],[12,19,28]],H);F.P([[22,6],[24,7],[26,6]],HL);
    F.SP([[8,16,16],[9,16,16],[10,16,16],[8,31,31],[9,31,31],[10,31,31]],st);
    for(let y=11;y<=16;y++){F.P([[16,y],[17,y],[30,y],[31,y]],mix(H,S,.35+(y-11)*.1))}break;
  case 'surfista':
    B.SP(rg(8,24).map(y=>{const j=(y*3)%3;return [y,14+j%2,33-(j%2)]}),HD);
    F.SP(CAP,H);F.SP([[12,17,23],[13,17,21],[14,17,19],[15,17,18],[12,26,30],[13,27,30],[14,28,30],[15,29,30]],H);F.P([[21,12],[23,12],[25,13],[19,14],[27,14],[22,13]],H);
    F.SP(rg(12,26).map(y=>[y,14+(y%3===0?1:0),17]),H);F.SP(rg(12,26).map(y=>[y,30,33-(y%3===1?1:0)]),H);F.P([[15,27],[17,27],[30,27],[32,27],[16,28],[31,28]],HD);
    F.P([[19,5],[22,4],[26,5],[17,8],[30,8]],HL);break;
  case 'bobreto':
    B.SP(rg(8,28).map(y=>[y,14,33]),HD);B.R(14,29,20,1,avShade(HD,-.12));
    F.SP(CAP,H);F.SP([[12,16,31],[13,16,31],[14,17,30]],H);F.P([[16,14],[31,14],[20,15],[27,15]],HD);
    F.SP(rg(12,27).map(y=>[y,14,17]),H);F.SP(rg(12,27).map(y=>[y,30,33]),H);F.SP([[28,15,19],[28,28,32]],HD);
    F.R(18,9,12,1,HL);F.P([[20,6],[26,6],[16,20],[31,20]],HL);break;
  case 'sidecut':
    F.SP([[3,22,28],[4,20,30],[5,18,31],[6,17,31],[7,17,31],[8,17,31],[9,17,31],[10,17,31],[11,17,31],[12,19,31],[13,21,31],[14,23,31],[15,26,31],[16,29,31],[17,30,31]],H);
    F.SP([[8,16,16],[9,16,16],[10,16,16]],st);for(let y=8;y<=15;y++)F.P([[16,y],[17,y]],mix(H,S,.45+(y-8)*.07));
    F.P([[20,4],[23,3],[26,4],[29,6],[24,7],[27,9],[29,12],[30,14]],HL);F.SP(rg(12,22).map(y=>[y,30,32]),H);F.R(22,5,1,5,HD);break;
  case 'cacheadomedio':
    for(let y=0;y<=33;y++)for(let x=5;x<=42;x++){const dx=x-23.5,dy=y-14.5,a=Math.atan2(dy,dx);if(Math.hypot(dx,dy*1.03)<=15.2+1.5*Math.sin(a*8)){ if(y>=11&&y<=24&&x>=17&&x<=30)continue; B.R(x,y,1,1,(x+y)%5===0?avShade(HD,-.12):HD)}}
    F.SP(CAP,H);for(let x=15;x<=33;x+=2)F.P([[x,4+(x%3)]],H);F.SP(rg(12,28).map(y=>[y,13+(y%3===0?1:0),17]),H);F.SP(rg(12,28).map(y=>[y,30,34-(y%3===0?1:0)]),H);F.SP([[12,17,22],[13,17,20],[12,26,30]],H);
    for(let x=14;x<34;x+=3)F.P([[x,6+(x%2)]],HL);F.P([[19,7],[25,6],[29,8],[14,15],[33,17],[13,22],[34,24]],HL);break;
  case 'militar':
    F.SP([[6,19,28],[7,17,30],[8,16,31],[9,16,31],[10,16,31],[11,16,18],[11,29,31]],st);F.P([[20,7],[22,6],[26,7],[24,8]],mix(H,S,.3));F.P([[16,12],[31,12]],mix(H,S,.7));break;
  case 'raspado':
    F.SP([[6,19,28],[7,17,30],[8,16,31],[9,16,31],[10,16,31],[11,16,17],[11,30,31]],S);F.P([[20,7],[21,7],[22,8],[24,7]],avShade(S,.22));F.R(17,10,14,1,S2);break;
  }
}
function hairColors(L){const H=AVO.hairC[L.hairC]?AVO.hairC[L.hairC][1]:'#2a1d18';const S=AVO.skins[L.skin]||'#dca681';return {H,HD:avShade(H,-.28),HL:avShade(H,.22),S,S2:avShade(S,-.16)}}

/* ---------- sapatos (pé esquerdo desenhado; o direito é espelhado em x → 47-x) ---------- */
function shoePix(kind,S,c){const {FC,FD,FL,F2,SO,LC}=c;const o=[];const r=(x,y,w,h,col)=>{o.push([x,y,w,h,col])};const p=(x,y,col)=>o.push([x,y,1,1,col]);
  switch(kind){
  case 'chinelo':r(16,73,6,3,S);r(15,75,2,1,S);r(15,76,8,1,SO);r(15,77,8,1,avShade(SO,-.3));p(19,74,FC);p(18,75,FC);p(20,75,FC);p(19,73,FC);p(19,76,FD);break;
  case 'rasteira':r(16,73,6,3,S);r(15,75,2,1,S);r(15,76,8,1,FC);r(15,77,8,1,FD);r(18,74,4,1,FC);r(17,72,5,1,FC);p(17,75,FC);p(21,75,FC);break;
  case 'sapatilha':r(16,74,7,2,FC);r(18,73,4,1,S);p(15,75,FC);r(15,76,8,1,FD);p(16,74,FL);p(17,73,FC);p(22,73,FC);p(19,74,FL);break;
  case 'oxford':r(16,73,7,3,FC);p(15,75,FC);r(17,73,1,3,FD);p(20,73,LC);p(21,74,LC);p(20,75,LC);r(15,76,8,1,'#0d0b0d');r(20,77,3,1,'#0d0b0d');p(16,74,FL);p(18,73,FL);break;
  case 'plataforma':r(16,71,7,4,FC);p(15,74,FC);r(15,75,8,3,SO);r(15,77,8,1,avShade(SO,-.25));p(19,71,LC);p(21,71,LC);p(20,72,LC);r(16,72,2,1,FL);r(18,73,3,1,F2);break;
  case 'running':r(16,73,7,3,FC);p(15,75,FC);p(15,74,FC);r(15,76,8,2,F2===FC?'#efe9df':SO);p(18,75,F2);p(19,74,F2);p(20,74,F2);p(21,73,F2);p(22,73,FD);p(22,74,FD);p(19,73,LC);p(21,73,LC);r(16,74,2,1,FL);break;
  case 'skate':r(15,72,8,5,FC);r(15,76,8,2,SO);r(15,76,8,1,avShade(SO,-.15));p(20,72,LC);p(22,72,LC);p(21,73,LC);r(15,74,3,2,F2);r(19,75,2,1,FD);p(16,73,FL);break;
  case 'chelsea':r(17,68,6,8,FC);r(17,69,6,1,FD);r(15,74,3,2,FC);r(15,76,8,1,'#0d0b0d');r(21,77,2,1,'#0d0b0d');p(22,68,F2===FC?FL:F2);p(17,70,FL);r(17,71,1,4,FL);p(16,75,FC);break;
  case 'botacano':r(17,57,6,19,FC);r(15,74,3,2,FC);r(17,57,1,19,FD);r(22,59,1,14,FL);r(17,57,6,1,FD);r(15,76,8,1,FD);r(15,77,8,1,'#0d0b0d');r(21,77,2,1,'#0d0b0d');p(16,75,FC);for(let y=60;y<72;y+=3)p(19,y,LC);break;
  case 'sandaliasalto':r(16,73,5,3,S);r(15,75,2,1,S);r(15,76,5,1,FC);r(17,72,5,1,FC);r(18,74,3,1,FC);p(21,74,FC);p(21,75,FC);p(21,76,FC);p(21,77,FC);p(15,75,FC);break;
  case 'crocs':r(15,73,8,4,FC);p(15,73,'rgba(0,0,0,0)');r(15,77,8,1,FD);p(18,74,FD);p(20,74,FD);p(18,76,FD);p(20,76,FD);r(22,72,1,3,FD);p(16,74,FL);r(16,73,5,1,FL);break;
  case 'galocha':r(17,63,6,13,FC);r(15,74,3,2,FC);r(15,76,8,2,FD);r(17,63,6,1,FL);r(18,65,1,8,FL);p(16,75,FC);r(17,64,6,1,F2);break;
  }return o}
const FDIRMAP={chinelo:0};
function drawShoes(F,L,kind,pal,S){const pix=shoePix(kind,S,pal);pix.forEach(([x,y,w,h,col])=>{F.R(x,y,w,h,col);F.R(47-x-w+1,y,w,h,col)})}
function shoePal(L){const col=i=>AVO.cloth[i]?AVO.cloth[i][1]:'#888888';const FC=hexOk(L.shoesCX)?L.shoesCX:col(L.shoesC==null?2:L.shoesC);
  return {FC,FD:avShade(FC,-.25),FL:avShade(FC,.25),F2:hexOk(L.shoesAX)?L.shoesAX:FC,SO:hexOk(L.shoesSX)?L.shoesSX:'#efe9df',LC:hexOk(L.lacesX)?L.lacesX:'#efe9df'}}
AVX.shoePal=shoePal;

/* ---------- joias ---------- */
const NECK_LEN={choker:{a:[21,27],b:[26,27],depth:0,y0:27},curta:{x0:20,x1:27,y0:28,d:3.6},media:{x0:19,x1:28,y0:29,d:8},longa:{x0:18,x1:29,y0:29,d:16.5}};
AVX.neckLens=[['choker','Gargantilha'],['curta','Curta'],['media','Média'],['longa','Longa']];
AVX.neckStyles=[['fina','Fina'],['corrente','Corrente'],['grossa','Grossa'],['perolas','Pérolas'],['contas','Contas'],['cordao','Cordão']];
AVX.pendants=[['nenhum','Sem pingente'],['coracao','Coração'],['estrela','Estrela'],['cruz','Cruz'],['lua','Lua'],['perola','Pérola'],['gota','Gota'],['chave','Chave'],['trevo','Trevo'],['borboleta','Borboleta'],['diamante','Diamante'],['inicial','Letra']];
AVX.braceStyles=[['fina','Fina'],['bangle','Argola'],['corrente','Corrente'],['contas','Contas'],['xuxinha','Xuxinha'],['amizade','Amizade'],['charm','Com pingente'],['couro','Couro']];
AVX.hands=[['esq','◀ esquerda da tela'],['dir','direita da tela ▶'],['ambas','as duas']];
function neckPath(len){ if(len==='choker'){const o=[];for(let x=21;x<=26;x++)o.push([x,27+(x===21||x===26?1:0)]);return o}
  const n=NECK_LEN[len]||NECK_LEN.curta;const pts=[];let prev=null;
  for(let x=n.x0;x<=n.x1;x++){const t=(x-n.x0)/(n.x1-n.x0);const y=n.y0+Math.round(n.d*Math.sin(Math.PI*t));if(prev!=null&&Math.abs(y-prev)>1){const dir=y>prev?1:-1;for(let yy=prev+dir;yy!==y;yy+=dir)pts.push([x-(dir>0?1:0)*0,yy])}pts.push([x,y]);prev=y}
  return pts}
function drawNeck(F,n){const c=hexOk(n.c)?n.c:'#e0b64f',c2=hexOk(n.c2)?n.c2:c;const pts=neckPath(n.len||'curta');if(!pts.length)return;
  const dk=avShade(c,-.35),lt=avShade(c,.35);
  pts.forEach(([x,y],i)=>{let col=c;
    switch(n.s||'fina'){
      case 'fina':col=i%3===0?lt:c;F.P([[x,y]],col);break;
      case 'corrente':F.P([[x,y]],i%2?c:dk);break;
      case 'grossa':F.P([[x,y]],i%2?c:dk);F.P([[x,y+1]],i%2?dk:avShade(c,.1));break;
      case 'perolas':if(i%2===0){F.P([[x,y]],'#f4efe6');F.P([[x,y+1]],'#cfc6b8')}else F.P([[x,y]],'#e2d9cc');break;
      case 'contas':F.P([[x,y]],i%2?c:c2);if(i%4===0)F.P([[x,y+1]],avShade(i%2?c:c2,-.3));break;
      case 'cordao':F.P([[x,y]],mix(c,'#1b1416',.25));break;
      default:F.P([[x,y]],c)}});
  const last=pts.reduce((m,p)=>p[1]>m[1]?p:m,pts[0]);const bx=24,by=last[1];const ps=n.pend&&n.pend!=='nenhum'?n.pend:null;if(!ps)return;
  const pc=c2,pd=avShade(pc,-.3),pl=avShade(pc,.4);const y1=by+1;
  switch(ps){
    case 'coracao':F.P([[bx-1,y1],[bx+1,y1],[bx-1,y1+1],[bx,y1+1],[bx+1,y1+1],[bx,y1+2]],pc===c?'#ff4a7d':pc);F.P([[bx-1,y1]],pl);break;
    case 'estrela':F.P([[bx,y1],[bx-1,y1+1],[bx,y1+1],[bx+1,y1+1],[bx-1,y1+2],[bx+1,y1+2]],pc);F.P([[bx,y1+1]],pl);break;
    case 'cruz':F.P([[bx,y1],[bx,y1+1],[bx,y1+2],[bx-1,y1+1],[bx+1,y1+1]],pc);F.P([[bx,y1]],pl);break;
    case 'lua':F.P([[bx-1,y1],[bx,y1],[bx-1,y1+1],[bx-1,y1+2],[bx,y1+2]],pc);F.P([[bx-1,y1]],pl);break;
    case 'perola':F.P([[bx-1,y1],[bx,y1],[bx-1,y1+1],[bx,y1+1]],'#f4efe6');F.P([[bx,y1+1]],'#cfc6b8');F.P([[bx-1,y1]],'#fff');break;
    case 'gota':F.P([[bx,y1],[bx-1,y1+1],[bx,y1+1],[bx,y1+2]],pc);F.P([[bx-1,y1+1]],pl);break;
    case 'chave':F.P([[bx-1,y1],[bx,y1],[bx,y1+1],[bx,y1+2],[bx+1,y1+2]],pc);F.P([[bx-1,y1]],pl);break;
    case 'trevo':F.P([[bx-1,y1],[bx+1,y1],[bx,y1+1],[bx-1,y1+2],[bx+1,y1+2]],'#4e9a52');F.P([[bx,y1+1]],'#8fe39a');break;
    case 'borboleta':F.P([[bx-1,y1],[bx+1,y1],[bx-1,y1+1],[bx+1,y1+1]],'#ff8ac0');F.P([[bx,y1],[bx,y1+1]],pd);F.P([[bx-1,y1]],pl);break;
    case 'diamante':F.P([[bx-1,y1],[bx,y1],[bx-1,y1+1],[bx,y1+1],[bx,y1+2]],'#bfe6ff');F.P([[bx-1,y1]],'#fff');F.P([[bx,y1+2]],'#7fb8f0');break;
    case 'inicial':{const ch=(n.letter||'B').toUpperCase().slice(0,1);const g=F3[ch]||F3.B;g.forEach((row,j)=>{for(let i=0;i<3;i++)if(row[i]==='#')F.P([[bx-1+i,y1+j]],j===0?pl:pc)});break}
  }}
function braceRows(style){return style==='bangle'||style==='xuxinha'||style==='couro'||style==='amizade'?2:1}
function drawBrace(F,b,slot){const c=hexOk(b.c)?b.c:'#e0b64f',c2=hexOk(b.c2)?b.c2:'#ff5fa2';const sides=b.hand==='dir'?[1]:b.hand==='ambas'?[0,1]:[0];const th=braceRows(b.s||'fina');const y=50-(slot||0)*3;
  sides.forEach(side=>{const x0=side===0?13:32,x=i=>x0+i;
    switch(b.s||'fina'){
      case 'fina':F.R(x0,y,3,1,c);F.P([[x(1),y]],avShade(c,.35));break;
      case 'bangle':F.R(x0,y-1,3,1,avShade(c,.3));F.R(x0,y,3,1,avShade(c,-.2));break;
      case 'corrente':F.P([[x(0),y],[x(2),y]],c);F.P([[x(1),y]],avShade(c,-.35));F.P([[x(1),y+1]],c);break;
      case 'contas':F.P([[x(0),y],[x(2),y]],c);F.P([[x(1),y]],c2);F.P([[x(0),y-1],[x(2),y-1]],c2);F.P([[x(1),y-1]],c);break;
      case 'xuxinha':F.R(x0,y-1,3,2,c);F.P([[x(0),y-1],[x(2),y]],avShade(c,-.25));F.P([[x(1),y],[x(1),y-1]],avShade(c,.25));break;
      case 'amizade':F.R(x0,y-1,3,1,c);F.R(x0,y,3,1,c2);F.P([[x(1),y-1]],avShade(c,.3));F.P([[x(1),y]],avShade(c2,-.3));break;
      case 'charm':F.R(x0,y,3,1,c);F.P([[x(1),y+1]],c2);F.P([[x(1),y]],avShade(c,.35));break;
      case 'couro':F.R(x0,y-1,3,2,'#6a4326');F.P([[x(1),y-1]],c);F.P([[x(0),y],[x(2),y]],'#4a2d18');break;
    }})}
function drawJewel(F,L){const jw=L.jw;if(!jw)return;
  (jw.necks||[]).slice().sort((a,b)=>{const o={longa:0,media:1,curta:2,choker:3};return (o[a.len]??2)-(o[b.len]??2)}).forEach(n=>drawNeck(F,n));
  (jw.braces||[]).forEach((b,i)=>drawBrace(F,b,i))}
AVX.hasJewel=L=>!!(L&&L.jw&&((L.jw.necks&&L.jw.necks.length)||(L.jw.braces&&L.jw.braces.length)));

/* ---------- boné personalizado ---------- */
AVX.capShapes=[['curva','Aba curva'],['reta','Aba reta'],['trucker','Trucker'],['viseira','Viseira'],['bucket','Bucket']];
function pixText(F,txt,x0,y0,col){let x=x0;for(const ch of txt.toUpperCase()){const g=F3[ch];if(!g){x+=2;continue}g.forEach((row,j)=>{for(let i=0;i<3;i++)if(row[i]==='#')F.P([[x+i,y0+j]],col)});x+=4}}
function textW(t){return Math.max(0,t.length*4-1)}
function drawIcon(F,name,x0,y0,col,scale){const g=ICONS[name];if(!g)return;const s=scale||1;g.forEach((row,j)=>{for(let i=0;i<5;i++)if(row[i]==='#')F.R(x0+i*s,y0+j*s,s,s,col)})}
function drawCap(F,cp){const c1=hexOk(cp.c1)?cp.c1:'#d92031',c2=hexOk(cp.c2)?cp.c2:c1,c3=hexOk(cp.c3)?cp.c3:'#f4efe6',c4=hexOk(cp.c4)?cp.c4:'#f4efe6';
  const d1=avShade(c1,-.25),l1=avShade(c1,.2),d2=avShade(c2,-.28);const shape=cp.shape||'curva';
  const crown=(rows,col)=>F.SP(rows,col);
  const CR=[[3,20,27],[4,18,29],[5,16,31],[6,15,32],[7,15,32],[8,15,32],[9,15,32]];
  if(shape==='viseira'){F.R(16,8,16,2,c1);F.R(16,9,16,1,d1);F.P([[18,8],[19,8]],l1)}
  else if(shape==='bucket'){crown([[3,21,26],[4,19,28],[5,18,29],[6,17,30],[7,17,30],[8,16,31]],c1);F.SP([[9,13,34],[10,12,35],[11,12,35],[12,13,34]],c2);F.R(13,12,22,1,d2);F.R(16,8,16,1,d1);F.P([[20,5],[21,5]],l1)}
  else{crown(CR,c1);F.R(16,9,16,1,d1);F.P([[23,3],[24,3]],c3);F.R(23,4,1,5,d1);F.P([[19,5],[20,5],[19,6]],l1);
    if(shape==='trucker'){F.R(19,4,10,5,c1);F.R(17,5,2,4,c4);F.R(29,5,2,4,c4);for(let y=5;y<9;y++)for(let x=17;x<19;x++)if((x+y)%2)F.P([[x,y],[x+12,y]],d1);F.R(20,4,8,5,c1);F.P([[23,3],[24,3]],c3)}}
  /* aba */
  if(shape==='curva'||shape==='trucker'){F.SP([[10,14,33],[11,15,32],[12,17,30]],c2);F.R(17,12,14,1,d2);F.P([[15,10],[16,10]],avShade(c2,.2))}
  if(shape==='reta'){F.R(14,10,20,2,c2);F.R(14,12,20,1,d2);F.R(15,10,6,1,avShade(c2,.2))}
  if(shape==='viseira')F.SP([[10,14,33],[11,15,32],[12,17,30]],c2);
  /* emblema */
  const em=cp.emb||{};const ec=hexOk(em.color)?em.color:'#f4efe6';
  if(em.type==='texto'&&em.text){const t=em.text.slice(0,3);const w=textW(t);const x0=Math.round(24-w/2);const y0=shape==='viseira'?-9:(shape==='bucket'?4:4);if(shape!=='viseira')pixText(F,t,x0,y0,ec)}
  if(em.type==='icone'&&em.icon&&shape!=='viseira')drawIcon(F,em.icon,22,shape==='bucket'?3:4,ec)}

/* ---------- peça de cima personalizada: manga/gola em outra cor + estampa ---------- */
function partMask(prev,L2,part){ /* lista de {i,amt} dos pixels da peça, achada com cor-sentinela */
  const sent={top:[0,255,0],outer:[0,0,255],bottom:[255,0,255],shoes:[0,255,255]}[part];if(!sent||typeof avmSentMap!=='function')return null;
  const hx=avmHex(...sent);const nC=AVO.cloth.length;AVO.cloth.push(['_',hx]);const L3=Object.assign({},L2,{[part+'C']:nC,[part+'CX']:null,fx:null,jw:null,capX:null,[part+'Pat']:'liso',accX:{},hairFx:'nada'});
  let m;try{m=prev(L3).getContext('2d').getImageData(0,0,48,80).data}finally{AVO.cloth.length=nC}
  const map=avmSentMap();const out=[];for(let i=0;i<48*80;i++){const k=i*4;if(m[k+3]<200)continue;const hit=map[avmHex(m[k],m[k+1],m[k+2])];if(hit&&hit[0]===part)out.push({i,amt:hit[1]})}
  return out}
function recolor(cv,mask,test,col){const g=cv.getContext('2d');const img=g.getImageData(0,0,48,80),d=img.data;let n=0;
  mask.forEach(({i,amt})=>{const x=i%48,y=(i/48)|0;if(!test(x,y))return;const [r,gg,b]=avmRGB(avShade(col,amt));d[i*4]=r;d[i*4+1]=gg;d[i*4+2]=b;n++});if(n)g.putImageData(img,0,0)}
AVX.teeFits=[['tee','Camiseta oversized'],['cropped','Cropped'],['regata','Regata'],['mlonga','Manga longa'],['polo','Polo'],['listrada','Listrada básica']];
AVX.printPos=[['peito','Peito'],['centro','Centro'],['barriga','Barriga'],['grande','Grande no centro']];
function drawPrint(F,pr,tee){if(!pr||pr.type==='nenhum'||!pr.type)return;const col=hexOk(pr.color)?pr.color:'#f4efe6';const pos=pr.pos||'centro';
  const cropped=tee&&tee.fit==='cropped';const yBase={peito:34,centro:36,barriga:cropped?37:42,grande:34}[pos]||36;
  if(pr.type==='icone'&&pr.icon&&window.AVV2&&AVV2.ICONS9&&AVV2.ICONS9[pr.icon]){const big=pos==='grande';const sc=big?2:1;const w=9*sc;const x0=big?15:(pos==='peito'?17:Math.round(24-w/2));const y0=big?31:(pos==='peito'?33:(pos==='barriga'?(cropped?37:40):34));AVV2.drawIcon9((x,y,ww,hh,c)=>F.R(x,y,ww,hh,c),pr.icon,x0,y0,col,sc)}
  else if(pr.type==='icone'&&pr.icon){const big=pos==='grande';const w=big?10:5;const x0=pos==='peito'?17:Math.round(24-w/2);const y0=pos==='peito'?33:yBase;drawIcon(F,pr.icon,x0,y0,col,big?2:1)}
  if(pr.type==='texto'&&pr.text){const t=pr.text.slice(0,4);const w=textW(t);const x0=pos==='peito'?16:Math.round(24-w/2);pixText(F,t,x0,yBase+(pos==='grande'?2:0),col)}}

/* ---------- peso: alarga/afina o tronco e as pernas, sem mexer na cabeça ---------- */
AVX.bodyK=L=>{if(!L||!L.weight)return 1;const h=(L.height||168)/100;const bmi=L.weight/(h*h);return Math.max(.84,Math.min(1.34,1+(bmi-21.5)/24))};
AVX.body=function(cv,L){const k=AVX.bodyK(L);if(Math.abs(k-1)<.015)return cv;const out=document.createElement('canvas');out.width=cv.width;out.height=cv.height;const g=out.getContext('2d');g.imageSmoothingEnabled=false;
  const H=cv.height;for(let y=0;y<H;y++){const t=y<27?0:Math.min(1,(y-27)/7);const kk=1+(k-1)*t;const w=Math.round(cv.width*kk);g.drawImage(cv,0,y,cv.width,1,Math.round((cv.width-w)/2),y,w,1)}return out};

/* ---------- desenho: embrulha o desenhista existente ---------- */
const CACHE=new Map();
AVX.wrap=function(prev){return function(L){
  if(!L)return prev(L);
  const newHair=AVX.hairSet.has(L.hair),newShoe=AVX.shoeSet.has(L.shoes),capX=!!(L.capX&&L.acc&&L.acc.bone),jw=AVX.hasJewel(L),fx=L.fx&&(L.fx.tee||L.fx.print),color=CMAP.some(([,,xk])=>hexOk(L[xk]));
  if(!(newHair||newShoe||capX||jw||fx||color))return prev(L);
  let key=null;try{key=JSON.stringify(L)}catch(e){}
  if(key&&CACHE.has(key))return copy(CACHE.get(key));
  const res=withColors(L,L2=>{
    const base=Object.assign({},L2);if(newHair)base.hair='__none';if(newShoe)base.shoes='__none';
    if(capX){base.acc=Object.assign({},L2.acc);delete base.acc.bone}
    let cv;
    if(newHair){const LA=Object.assign({},base),acc=L2.acc||{};const hasHead=HEAD_ACC.some(k=>acc[k]);const A=prev(LA);let Bc=A;
      if(hasHead){const LB=Object.assign({},base,{acc:Object.assign({},base.acc)});HEAD_ACC.forEach(k=>delete LB.acc[k]);Bc=prev(LB)}
      cv=copy(Bc);
      /* tee contrastante e estampa antes do cabelo (cabelo fica por cima) */
      if(fx&&L.fx.tee)applyTee(cv,prev,Object.assign({},L2,{hair:'__none'}),L.fx);
      const c=hairColors(L2),B=mk(),F=mk();drawHair(L.hair,B,F,c);back(cv,B);front(cv,F);
      if(hasHead){const ad=A.getContext('2d').getImageData(0,0,48,80).data,bd=Bc.getContext('2d').getImageData(0,0,48,80).data;const g=cv.getContext('2d');const id=g.getImageData(0,0,48,80),d=id.data;let ch=0;
        for(let i=0;i<ad.length;i+=4)if(ad[i]!==bd[i]||ad[i+1]!==bd[i+1]||ad[i+2]!==bd[i+2]||ad[i+3]!==bd[i+3]){d[i]=ad[i];d[i+1]=ad[i+1];d[i+2]=ad[i+2];d[i+3]=ad[i+3];ch++}
        if(ch)g.putImageData(id,0,0)}
    } else { cv=copy(prev(base)); if(fx&&L.fx.tee)applyTee(cv,prev,L2,L.fx) }
    const F=mk();let any=false;
    if(newShoe){drawShoes(F,L2,L.shoes,shoePal(L2),AVO.skins[L2.skin]||'#dca681');any=true}
    if(L.shoes==='__custom'){}
    if(capX){drawCap(F,L.capX);any=true}
    if(any)front(cv,F);
    if(jw){const J=mk();drawJewel(J,L);front(cv,J)}
    if(fx&&L.fx.print&&(!L.outer||L.outer==='nada')){const P=mk();drawPrint(P,L.fx.print,L.fx.tee);front(cv,P)}
    return cv});
  if(key){CACHE.set(key,res);if(CACHE.size>90)CACHE.delete(CACHE.keys().next().value);return copy(res)}
  return res}};
function applyTee(cv,prev,L2,fx){const tee=fx.tee||{};if(!hexOk(tee.c2))return;const mask=partMask(prev,L2,'top');if(!mask||!mask.length)return;
  const part=tee.trim||'mangas';const col=tee.c2;
  recolor(cv,mask,(x,y)=>{if(part==='mangas')return (x<=15||x>=32)&&y>=29&&y<=52;if(part==='gola')return y<=32&&x>=19&&x<=28;if(part==='barra')return y>=48;return (x<=15||x>=32)&&y>=29||(y<=31&&x>=19&&x<=28)},col)}

/* exposto pro editor */
AVX.drawIcon=drawIcon;AVX.pixText=pixText;AVX.mk=mk;AVX.mix=mix;AVX.hexOk=hexOk;
})();
