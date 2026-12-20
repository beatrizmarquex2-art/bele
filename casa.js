/* tu y yo: casinha pixel (canvas 88x160, escala 4) */
(function(){
const cv=document.getElementById("casaCv"); if(!cv) return; const g=cv.getContext("2d");
const PAL={k:"#3a1830",p:"#ff9ecb",P:"#ff5fa2",d:"#b02a6a",w:"#fff7fb",y:"#ffe27a",Y:"#e0a83a",g:"#7fe0c4",G:"#3a8f58",l:"#c8a2ff",L:"#8a6ad0",b:"#a8603f",B:"#6b3a2a",o:"#ffb86b",c:"#ffeccf",t:"#7fc4ff",T:"#3a1d6a",r:"#ff4f7a",R:"#c2416c",s:"#f4c7a6"};
const SP={
closet:["..kkkkkkkk..",".kppppppppk.","kkkkkkkkkkkk","kppwpkpwppdk","kppwpkpwppdk","kpppykypppdk","kppppkppppdk","kppppkppppdk","kppppkppppdk","kkkkkkkkkkkk",".bk......kb.",".kk......kk."],
star:[".....kk.....","....kyyk....","....kywk....","kkkkkywykkkk","kyyyywyyyyyk",".kyyywyyyyk.","..kyyyyyyk..","..kyyyyyyk..",".kyyykkyyyk.",".kyyk..kyyk.",".kk......kk.","............"],
tv:["...k....k...","....k..k....","kkkkkkkkkkkk","kpkTTTTTTkpk","kpkTrrTrrkpk","kpkrrrrrrkpk","kpkTrrrrTkpk","kpkTTrrTTkpk","kpkTTTTTTkpk","kkkkkkkkkkkk","..kk....kk..","..kk....kk.."],
bed:["kk..........","kdk.........","kdk.wwww....","kdkwwwwww...","kdkkkkkkkkk.","kdkLLLlLLLLk","kdkLlLLLlLLk","kdkLLLLLLLLk","kdkkkkkkkkkk","kk........kk","kk........kk","............"],
door:["...kkkkkk...","..kbbbbbbk..",".kbbbbbbbbk.",".kbrrbbrrbk.",".kbrrrrrrbk.",".kbbrrrrbbk.",".kbbbrrbbbk.",".kbbbbbbbbk.",".kbbbbbbybk.",".kbbbbbbbbk.","kkkkkkkkkkkk","............"],
casita:[".....kk.....","....kRRk....","...kRRRRk...","..kRRRRRRk..",".kRRRRRRRRk.","kkkkkkkkkkkk",".kcttcPPcttk",".kcttcPPcttk",".kccccPyccck",".kkkkkkkkkkk","GgGgGgGgGgGg","............"],
bear:["..kkkkkkkk..",".kllllllllk.",".klkkkkkklk.",".klkggggklk.",".klkggggklk.",".klkkkkkklk.",".kllllllllk.",".kllkllllyk.",".klkkkllyPk.",".kllkllllyk.",".kllllllllk.","..kkkkkkkk.."],
list:["kkkkkkkkkkkk","kwwwwwwwwwwk","kwggwkkkkwwk","kwggwwwwwwwk","kwggwkkkkkwk","kwwwwwwwwwwk","kwppwkkkkwwk","kwppwwwwwwwk","kwwwwwwwwwwk","kwppwkkkwwwk","kwppwwwwwwwk","kkkkkkkkkkkk"],
book:["............","..kkkkkkkk..",".kllllyllLk.",".kkkkkkkkkk.","kkkkkkkkkkk.","kpppyppppdk.","kkkkkkkkkkk.",".kggyggggGk.",".kkkkkkkkkk.","............","............","............"],
pug:[".kk......kk.","kBBk....kBBk","kBBkkkkkkBBk",".kkcccccckk.",".kcwkcckwck.",".kcckkkkcck.","..kcckkcck..",".kcccccccck.",".kcc.cc.cck.","..kkk..kkk.."],
plant:["..G.G..G..",".GgGgGgGG.","GgGGgGGgG.",".GgGGgGG..","..GgGgG...","..kkkkkk..","..kddddk..","..kddddk..","...kkkk..."]
};
function px(x,y,c){ g.fillStyle=c; g.fillRect(x,y,1,1); }
function r(x,y,w,h,c){ g.fillStyle=c; g.fillRect(x,y,w,h); }
function spr(n,x,y){ const a=SP[n]; a.forEach((row,j)=>{ for(let i=0;i<row.length;i++){ const ch=row[i]; if(ch!=="."){ px(x+i,y+j,PAL[ch]); } } }); }
function planks(x,y,w,h,c1,c2){ r(x,y,w,h,c1); for(let i=0;i<w;i+=7) r(x+i,y,1,h,c2); r(x,y,w,1,c2); }
const STARS=[[6,3],[16,9],[30,4],[48,10],[62,3],[78,8],[84,16],[10,20],[72,22],[24,16],[54,18]];
function scene(f){
  const sk=["#120824","#1a0c30","#240f3c","#32164a","#451f55"];
  for(let y=0;y<138;y++){ const b=Math.min(4,Math.floor(y/28)); r(0,y,88,1,sk[b]); if(b<4&&y%28>=25&&y%2===0){ for(let x=y%4===0?0:1;x<88;x+=2) px(x,y,sk[b+1]); } }
  STARS.forEach(([x,y],i)=>{ if((i+f)%3) px(x,y,"#fff"); else px(x,y,"#9a86c8"); });
  /* lua */
  r(70,5,7,7,"#ffe9a8"); r(69,6,9,5,"#ffe9a8"); r(71,4,5,9,"#ffe9a8"); r(74,7,3,4,"#e8c46a"); px(72,6,"#e8c46a"); px(71,9,"#e8c46a");
  /* telhado */
  for(let y=12;y<34;y++){ const hw=Math.min(41,(y-12)*2+1); const x0=44-hw,x1=44+hw; for(let x=x0;x<=x1;x++){ const row=Math.floor((y-12)/3); const sc=((x+row*2)>>2)&1; px(x,y,((y-12)%3===2)?"#8a2a4e":(sc?"#a8335a":(row%2?"#d85582":"#c2416c"))); } px(x0,y,"#3a1830"); px(x1,y,"#3a1830"); }
  r(2,32,84,2,"#7a2548"); r(2,34,84,1,"#3a1830");
  for(let x=2;x<86;x+=4) px(x,33,"#ff9ecb");
  /* chaminé */
  r(14,8,9,24,"#8a3a66"); for(let y=8;y<32;y+=4){ r(14,y,9,1,"#5a2548"); } for(let y=10;y<32;y+=4){ r(18,y,1,3,"#5a2548"); } r(12,6,13,3,"#3a1830"); r(12,6,13,1,"#ff9ecb");
  const sm=[["#e9d6f3",17-f,3-f],["#cdb8e0",20+f,0-f]]; sm.forEach(([c,x,y])=>{ if(y>=0) r(x,y,3,2,c); });
  /* janela redonda do telhado */
  r(40,19,9,9,"#3a1830"); r(41,20,7,7,"#ffe27a"); r(42,19,5,9,"#3a1830"); r(42,20,5,7,"#ffe9a8"); px(43,22,"#ff5fa2"); px(45,22,"#ff5fa2"); r(43,23,3,1,"#ff5fa2"); px(44,24,"#ff5fa2");
  /* sotão */
  for(let x=4;x<84;x++){ const c=(Math.floor((x-4)/6)%2)?"#432247":"#3a1d3f"; r(x,35,1,23,c); if((x-4)%6===0) r(x,35,1,23,"#2d1433"); }
  /* luzinhas */
  for(let x=6;x<82;x++){ const sag=Math.round(Math.sin((x-6)/76*Math.PI*4)*1.5)+37; px(x,sag,"#6b3a5c"); }
  [10,22,34,46,58,70,80].forEach((x,i)=>{ const sag=Math.round(Math.sin((x-6)/76*Math.PI*4)*1.5)+37; const cols=["#ffe27a","#ff9ecb","#7fe0c4"]; const on=((i+f)%2===0); r(x,sag+1,2,2,on?cols[i%3]:"#8a6ad0"); });
  planks(4,58,80,4,"#a8603f","#8a4a30");
  /* andar do meio */
  for(let y=62;y<102;y++){ for(let x=4;x<84;x++){ const sx=Math.floor((x-4)/6)%2; px(x,y,sx?"#522a58":"#4a2450"); } }
  for(let y=66;y<100;y+=10) for(let x=7+((y/10)%2?0:6);x<84;x+=12){ px(x,y,"#7a4a88"); px(x+2,y,"#7a4a88"); px(x+1,y+1,"#7a4a88"); }
  r(43,62,2,44,"#3a1830");
  /* janela */
  r(60,66,17,17,"#3a1830"); r(62,68,13,13,"#241238"); r(62,68,13,13,"#32164a"); px(70,71,"#fff"); px(65,75,"#fff"); px(72,77,"#fff"); r(68,67,1,15,"#3a1830"); r(61,74,15,1,"#3a1830");
  r(59,65,5,18,"#ff9ecb"); r(59,65,5,2,"#ff5fa2"); r(73,65,5,18,"#ff9ecb"); r(73,65,5,2,"#ff5fa2"); r(61,66,1,16,"#ff5fa2"); r(75,66,1,16,"#ff5fa2");
  r(59,83,19,2,"#6b3a2a");
  /* estrela pendurada */
  r(31,62,1,5,"#c8a2ff");
  /* abajur */
  r(37,92,1,10,"#e0a83a"); r(35,101,5,1,"#e0a83a"); r(34,86,7,6,"#ffe27a"); r(35,85,5,1,"#ffe9a8"); r(33,88,1,3,"#ffe27a");
  if(f){ [[32,87],[41,87],[36,84]].forEach(([x,y])=>px(x,y,"#ffe9a8")); }
  planks(4,102,80,4,"#a8603f","#8a4a30");
  r(60,100,20,2,"#ff5fa2"); r(62,100,16,1,"#ff9ecb");
  /* térreo */
  for(let y=106;y<134;y++){ for(let x=4;x<84;x++){ const sx=Math.floor((x-4)/6)%2; px(x,y,y>120?(sx?"#3b4a68":"#344360"):(sx?"#344360":"#2d3a52")); } }
  r(4,120,80,1,"#6a7fa6"); r(4,121,80,1,"#232d44");
    /* capacho e mesa */
  r(30,132,14,2,"#ff9ecb"); r(31,132,12,1,"#ff5fa2");
  r(67,129,16,2,"#a8603f"); r(68,131,2,3,"#8a4a30"); r(80,131,2,3,"#8a4a30");
  planks(4,134,80,4,"#a8603f","#8a4a30");
  r(3,34,1,104,"#3a1830"); r(84,34,1,104,"#3a1830"); r(3,137,82,1,"#3a1830");
  /* chão externo */
  for(let y=138;y<160;y++){ for(let x=0;x<88;x++){ px(x,y,((x+(y>>1))%4<2)?"#2f7a4a":"#3a8f58"); } }
  r(0,138,88,1,"#1f5a36");
  for(let y=139;y<160;y++){ const x0=14+Math.floor((y-139)*0.3); r(x0+16,y,10,1,(y%3?"#c9b8a0":"#b3a28a")); }
  [[6,146,"#ff9ecb"],[34,152,"#ffe27a"],[50,144,"#ff5fa2"],[72,149,"#ffe27a"],[82,155,"#ff9ecb"],[4,156,"#ffe27a"]].forEach(([x,y,c])=>{ px(x,y,c); px(x-1,y,c); px(x+1,y,c); px(x,y-1,c); px(x,y+1,"#fff7fb"); px(x,y+2,"#1f5a36"); });
  /* móveis/sprites */
  spr("bear",10,44); spr("list",38,45); spr("book",66,44);
  spr("closet",7,89); spr("star",26,67); spr("bed",26,90); spr("tv",50,89);
  spr("door",31,121); spr("casita",69,121);
}
let f=0; function loop(){ if(cv.offsetParent){ scene(f); f^=1; } }
const dogs={}; function putDogs(){ if(!window.BeleDog) return; [["caca","dogL"],["beto","dogR"]].forEach(([k,id])=>{ const el=document.getElementById(id); if(!el||dogs[id]) return; const c=window.BeleDog(k,id==="dogR"?"sit_f":"sit"); if(c){ el.src=c.toDataURL(); dogs[id]=1; } }); }
scene(0); setInterval(()=>{ loop(); putDogs(); },700); putDogs();
document.addEventListener("click",()=>{ if(cv.offsetParent){ scene(f); } },true);
})();
