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

// Korsun and Cherkassy, February 1944: the pocket in the north east, the relief force in the south west, and the Gniloy Tikich between them
{const{def,work,trench}=m2_H,{sow,put,strip}=m8_H,uv=(b,L)=>L.map(p=>[p[0]/b.W,p[1]/b.H]),sz=[2100,1200,2];
 def("c_korsun",{n:"The Cherkassy Pocket",d:"Campaign, February 1944",best:"1v1",th:"snow",sym:"mirror",att:1,size:{1:sz,2:sz,3:sz,4:sz},hqs:{p:[[1800/2100,330/1200],[130/2100,900/1200]],e:[[1110/2100,110/1200],[1250/2100,1100/1200]]},
  h:"Two German corps are trapped round Korsun, with one airfield between them. The relief force has come as far as Lysyanka and can go no farther. Between the two lie Shanderovka, the long slope of Hill 239 and the icy Gniloy Tikich, with one bridge and two fords. North is at the top.",
  mk(b){b.M.tw="m2_rus";const r=b.river("Gniloy Tikich",24,uv(b,[[640,-30],[600,150],[650,330],[575,520],[610,700],[545,880],[590,1040],[560,1230]]),{one:1,amp:11,lam:260}),q=b.river("Ros",18,uv(b,[[1420,-30],[1450,90],[1560,170],[1700,175],[1850,130],[2130,160]]),{one:1,amp:7,lam:240});
   for(const[n,x,y,k,w]of[["Lysyanka bridge",575,800,"wood"],["",620,420,"ford",40],["",575,1010,"ford",40],["",620,200,"wood"]])b.cross([r],x/b.W,y/b.H,k,{n,w:w||26,gap:40});b.cross([q],1640/b.W,175/b.H,"wood",{w:24,gap:40});
   // the airfield of Korsun: the last thread to the outside. Crates, fuel, and what never took off again
   strip(b,1640,430,1900,470,30);put(b,"a_hangar3",1930,500,1.6);put(b,"a_sock",1620,400,0);for(const[k,x,y,a]of[["a_tents",1700,510,.2],["a_ammo",1770,515,.1],["a_fuel",1840,520,0],["a_tents",1880,410,.1],["a_ammo",300,960,.3],["a_fuel",250,1000,0],["a_tents",200,1010,.2]])put(b,k,x,y,a);
   for(const[x,y]of[[1480,560],[1180,660],[1020,720],[900,640],[760,830],[700,760]])put(b,"m4_tank",x,y,x%7*.5,[10,10]);
   const T=(...L)=>{for(const P of L)trench(b,uv(b,P),{one:1});};T([[1010,600],[1000,670],[1015,740]],[[850,560],[838,640],[850,710]],[[1460,330],[1448,400],[1462,470]],[[1540,690],[1620,705],[1700,690]],[[720,650],[708,720],[722,790]]);
   const W=(k,L,v,a)=>{for(const[x,y]of L)work(b,k,x/b.W,y/b.H,{one:1,d:1,v,a});};W("bunker",[[975,600],[985,740],[815,560],[825,710]],"earth",0);W("gunbat",[[790,620],[800,780],[940,470],[930,900]],"pit",0);
   for(const[t,x,y,k]of[["Hill 239",860,470,"m"],["Korsun airfield",1770,395,"p"],["Gniloy Tikich",575,620,"r"],["Ros",1900,110,"r"],["The pocket",1560,600,"x"],["Relief force",260,1080,"x"]])b.label(t,x/b.W,y/b.H,k);},
  free:()=>({towns:[["Korsun",1740,590],["Steblev",1420,420],["Shanderovka",1180,720],["Novo-Buda",1400,900],["Pochapintsy",860,960],["Dzhurzhentsy",900,260],["Lysyanka",400,800]],
   hills:[[34,.7,[830,420],[880,450],[920,490]],[28,.5,[1560,980],[1620,1010]]],woods:sow(24,18,36,83,["pine","oak"],(x,y)=>x>680&&x<1980&&Math.abs(y-690)>150&&!(x>1580&&y>360&&y<680))})});}
// ---------- nothing stands on a road when the battle begins ----------
// Starting bunkers, guns, flak and depots that the map put on a road step aside to the nearest clear spot. The Corps HQ keeps its place: the roads lead to it
const m2_rdAt=(M,x,y)=>{let d=99;for(const R of M.rd||[])for(let i=1;i<R.p.length;i++){const a=R.p[i-1],b=R.p[i],ax=b[0]-a[0],ay=b[1]-a[1],u=clamp(((x-a[0])*ax+(y-a[1])*ay)/(ax*ax+ay*ay||1),0,1);d=Math.min(d,Math.hypot(a[0]+ax*u-x,a[1]+ay*u-y)-R.w/2);}return d;};
function m2_offRoads(g){const M=g.M;if(!M||!M.rd)return 0;let n=0;
 for(const b of g.blds){if(b.k==="corps"||b.m2==="film")continue;const r=BL[b.k].r,need=Math.min(r*.8,7);if(m2_rdAt(M,b.x,b.y)>=need)continue;const dp=g.ld&&typeof ld_depth==="function"?ld_depth(b.x,b.y):0,big=r>6;let q=null;
  for(let d=3;d<=(big?44:30)&&!q;d+=3)for(let i=0;i<16;i++){const a=i*Math.PI/8+(b.x<W/2?0:Math.PI),x=b.x+Math.cos(a)*d,y=b.y+Math.sin(a)*d;
   if(x<r+6||y<r+6||x>W-r-6||y>H-r-6||m2_rdAt(M,x,y)<r+1||tflag(x,y)&35||[0,1,2,3,4,5].some(j=>tflag(x+Math.cos(j)*r,y+Math.sin(j)*r)&35)||g.cities.some(c=>Math.hypot(c.x-x,c.y-y)<44+r)||g.blds.some(o=>o!==b&&Math.hypot(o.x-x,o.y-y)<BL[o.k].r+r+1.5)||g.ld&&Math.abs(ld_depth(x,y)-dp)>14&&!big)continue;q=[x,y];break;}
  if(q){b.x=q[0];b.y=q[1];n++;}}
 return n;}
{const ng=newGame;newGame=function(o){const g=ng(o);try{if(m2_offRoads(g)){links();vision();}}catch(e){console.warn("off roads",e);}return g;};}
// Oahu in the World War (and in testing): about half the works the campaign mission has, so that one landing force can take it
{const ng=newGame;newGame=function(o){const D=MAPS[o.map],oa=o.map==="c_oahu"&&!o.mis;let g;if(oa)D.chest=1400;try{g=ng(o);}finally{if(oa)delete D.chest;}if(oa){const c={};g.blds=g.blds.filter(b=>{const k=b.k.startsWith("linl")?"inl":b.k==="aabat"?"aa":b.k.startsWith("lmor")?"mor":b.k.startsWith("latg")||b.k.startsWith("lat_")?"atg":b.k.startsWith("lcas")&&b.m2t!=="big"?"cas":"";if(!k)return true;c[k]=(c[k]||0)+1;return k==="aa"?c[k]%3===1:k==="cas"?c[k]%3!==0:c[k]%2===1;});links();vision();}return g;};}
