"use strict";
// Nikolayevka, 26 January 1943: the steppe in winter, and the railway bank that closes the way home (loaded after mapdata10.js)
{const{def,work,lmk,trench}=m2_H,{sow,put}=m8_H,uv=(b,L)=>L.map(p=>[p[0]/b.W,p[1]/b.H]),sz=[2000,1100,2];
 const RX=640,GAP=[310,560,810];// where the bank lies, and its ways through: the underpass in the middle, a level crossing on either side
 def("c_nikol",{n:"Nikolayevka",d:"Campaign, January 1943",best:"1v1",th:"snow",sym:"mirror",att:1,size:{1:sz,2:sz,3:sz,4:sz},hqs:{p:[[1870/2000,560/1100],[1870/2000,800/1100]],e:[[150/2000,140/1100],[150/2000,960/1100]]},
  h:"The Alpini are marching west out of the ring on the Don, a hundred miles through the snow. At Nikolayevka the Red Army holds the railway bank across the road: one underpass, two level crossings, guns on every side. Beyond it lies the way home. North is at the top.",
  mk(b){b.M.tw="m2_rus";const r=b.river("Valuy",16,uv(b,[[1240,-30],[1200,180],[1265,380],[1225,560],[1275,760],[1230,940],[1260,1130]]),{one:1,amp:9,lam:280});
   for(const[n,x,y,k,w]of[["Arnautovo bridge",1235,560,"wood"],["",1215,200,"wood"],["",1255,880,"ford",40],["",1262,380,"ford",36]])b.cross([r],x/b.W,y/b.H,k,{n,w:w||26,gap:40});
   b.rail(uv(b,[[RX,-30],[RX,1130]]));
   // laid from the underpass outwards, so that the pieces meet it; nobody climbs the bank
   const M=m2_of(b.M),wall=(y0,y1)=>M.sol.push({x:RX,y:(y0+y1)/2,w:16,h:y1-y0,a:0,bk:1,keep:1});
   for(const d of[-1,1]){for(let i=0;i<14;i++){const y=GAP[1]+d*(40+40*i+(i>4?60:0));if(y<-10||y>1110)break;put(b,"a_bank",RX,y,Math.PI/2,[20,9]);}}put(b,"a_under",RX,GAP[1],Math.PI/2);
   wall(-10,GAP[1]-280);wall(GAP[1]-220,GAP[1]-11);wall(GAP[1]+11,GAP[1]+220);wall(GAP[1]+280,1110);
   const T=(...L)=>{for(const P of L)trench(b,uv(b,P),{one:1});};T([[700,420],[690,480],[702,520]],[[702,600],[690,650],[704,710]],[[704,250],[694,200],[706,150]],[[704,890],[694,940],[706,990]]);
   const W=(k,L,v)=>{for(const[x,y]of L)work(b,k,x/b.W,y/b.H,{one:1,d:1,v,a:0});};W("bunker",[[690,395],[688,725],[700,345],[700,790]],"earth");W("gunbat",[[560,470],[560,650],[545,250],[545,880]],"pit");
   for(const[t,x,y,k]of[["Railway bank",RX-12,70,"x"],["The underpass",RX-90,540,"p"],["Valuy",1265,690,"r"],["The way home",60,560,"x"]])b.label(t,x/b.W,y/b.H,k);},
  free:()=>({towns:[["Nikolayevka",440,560],["Arnautovo",1060,560],["Nikitovka",1560,500],["Terinkina",1000,230],["Uspenka",1010,880],["Zaryadka",340,250]],
   hills:[[30,.5,[860,360],[900,410]],[30,.5,[850,760],[890,720]]],woods:sow(20,17,32,57,["pine","oak"],(x,y)=>x>760&&x<1900&&Math.abs(y-560)>110)})});}
