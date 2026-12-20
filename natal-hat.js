/* gorro de papai noel em pixel (usado na cena e no vida) */
(function(){ let c=null;
window.BeleSanta=function(){ if(c) return c; const a=document.createElement("canvas"); a.width=14; a.height=11; const g=a.getContext("2d"),R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
  R(2,3,9,6,"#e0303a");R(3,2,7,2,"#e0303a");R(5,1,5,2,"#e0303a");R(8,0,3,3,"#e0303a");R(3,3,1,4,"#ff6a78");R(10,0,3,3,"#fff");R(1,8,13,3,"#fff");R(1,10,13,1,"#c8d0e8");
  const d=g.getImageData(0,0,14,11).data; c=document.createElement("canvas"); c.width=16; c.height=13; const h=c.getContext("2d"); h.fillStyle="#2a0a1c";
  for(let y=0;y<11;y++)for(let x=0;x<14;x++) if(d[(y*14+x)*4+3]>150) for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]) h.fillRect(x+1+dx,y+1+dy,1,1);
  h.drawImage(a,1,1); return c; };
window.BeleXmas=function(){ return document.body.classList.contains("xm"); };
})();
