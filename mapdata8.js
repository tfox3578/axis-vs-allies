"use strict";
// Two island and coast maps for the campaigns, laid out after period maps: Midway (the Marine Corps map of June 1942) and Darwin (the town map of 1942-43 and
// the true places of the bays, points and airfields round it). Shores are polygons like Hong Kong's (mapdata4.js), nothing is mirrored. Loaded after mapdata7.js.
{const{lmk,paint,work,coast,ldef,trench}=m2_H;globalThis.m8_H={};const rs=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 // the top shore for the landing: the first land below the top edge at x
 const shoreOf=(L,deep)=>x=>{let y=deep;for(const Q of L)for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[j],b=Q[i];if((a[0]>x)!==(b[0]>x)){const v=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);if(v<y)y=v;}}return y;},
  // the same with room round the headlands: the sea band is a wide brush, so it must not run over a point of land beside it
  round=f=>x=>{let y=f(x);for(let d=-216;d<=216;d+=12)y=Math.min(y,f(x+d)+220-Math.sqrt(48400-d*d));return y;},
  sow=(n,r0,r1,seed,ks,ok)=>{const r=rs(seed),L=[];for(let i=0;i<n;i++){const x=Math.round(r()*W),y=Math.round(r()*H),q=Math.round(r0+r()*(r1-r0)),k=ks[r()*ks.length|0];if(!ok||ok(x,y))L.push([x,y,q,k]);}return L;};
 // a place for a landmark and the closed ground under it. f: footprint [long, across] in metres
 const put=(b,k,x,y,a,f)=>lmk(b,k,x/b.W,y/b.H,f?{one:1,free:1,keep:1,a,w:f[0],h:f[1]}:{one:1,free:1,a}),ln=(x0,y0,x1,y1)=>({x:(x0+x1)/2,y:(y0+y1)/2,l:Math.hypot(x1-x0,y1-y0),a:Math.atan2(y1-y0,x1-x0)}),
  strip=(b,x0,y0,x1,y1,w,n)=>{const q=ln(x0,y0,x1,y1);paint(b,"strip",q.x/b.W,q.y/b.H,{one:1,l:Math.round(q.l),w,a:q.a,clr:58,...(n?{n}:{})});};

 Object.assign(m8_H,{shoreOf,round,sow,put,strip});
 // ---------- Midway ----------
 {const SZ=[2060,1000,2],
  // Eastern Island and Sand Island, turned so that the reef side in the south is at the top. The islands stand closer together and a little larger than they are
  EI=[[883,408],[808,412],[640,446],[515,498],[340,587],[270,648],[187,718],[155,650],[123,536],[97,390],[70,320],[94,283],[188,261],[299,248],[392,242],[494,264],[571,290],[643,280],[729,325],[811,373]],
  SI=[[1691,799],[1631,784],[1562,793],[1490,806],[1400,792],[1360,794],[1235,756],[1180,689],[1218,645],[1281,564],[1355,492],[1422,411],[1450,378],[1555,343],[1658,295],[1757,271],[1832,258],[1893,272],[1968,240],[1974,322],[1953,387],[1899,419],[1855,470],[1789,500],[1750,569],[1705,646],[1683,719]],
  // Spit Island and the sand bars that fall dry between the islands
  SP=[[846,388],[905,418],[960,452],[1030,474],[1085,520],[1140,596],[1200,630],[1204,682],[1160,680],[1100,634],[1052,574],[1010,532],[944,512],[890,472],[838,436]],LAND=[EI,SI,SP],sh=round(shoreOf(LAND,432));
 THEMES.ld_atoll=Object.assign({},THEMES.ld_sicily,{g:"#c8b98f",bl:["#d6c9a2","#b9aa7e","#a9a06c","#cfc097","#bfb388"],fld:null,fr:["#5b6a3c","#6f7446"],rd:["#b5a47c","#e0d5b2","#c9ba90"],wt:["#2f8f9c","#7cc8c0","#d9cca2"],rock:["#a89a78","#c4b692","#dccfae"],sky:"#a9bcc4",strip:"#7d7768",out:"#c8b98f",tr:{pine:0,oak:0,bush:1},tint:{bush:"#8f9a62"},tufts:[["#7f8a50","#b5b47c"],["#98965c","#cbc08c"]],tk:.6,br:"wood",dry:1,sea:["#1a5f96","#48b8bc","#39a0a4","#efe4c2","#d2c397"]});
 ldef("ld_midway",{bn:["Eastern Island","Sand Island south","Sand Island west"],lvs:[[2,180,500],[3,200,1545],[1,150,1800]],shore:[-9,-9],hqs:{p:[[.12,.1]],e:[[1612/2060,628/1000]]},n:"Midway",d:"4 June 1942",th:"ld_atoll",band:[.5,.8],ld:"uk",city:1,rule:"bigguns",size:{1:SZ,2:SZ,3:SZ,4:SZ},
  h:"The landing Japan planned and never made. Eastern Island holds the airfield, three runways laid as an A. Sand Island holds the seaplane base, the cable station and the headquarters. Marine coast guns and flak batteries stand where the Marine Corps map of June 1942 shows them. At low water the sand bars round Spit Island join the two. South is at the top.",
  mk(b){const m=m2_of(b.M),O={one:1,free:1};b.M.tw="jersey";coast(b,"Pacific Ocean",sh);b.M.lb.pop();m.wp={l:LAND};
   // Eastern Island: the runways, the camp at the north point, the Marine flyers in the east
   strip(b,690,372,172,438,30);strip(b,505,362,184,602,30,"Eastern Island airfield");strip(b,300,592,190,456,26);strip(b,178,456,120,322,26);
   put(b,"a_hangar",372,545,-2.1);put(b,"a_hangar3",432,508,-2.0);put(b,"a_ctower",366,436,.4,[9,9]);put(b,"a_revetd",560,420,1.5);put(b,"a_revetd",610,412,1.5);put(b,"a_revetd",236,588,-.4);put(b,"a_bombs",470,420,.2);put(b,"a_fuel",250,392,0);put(b,"a_sock",300,470,0);
   put(b,"a_quarters",196,650,1.0);put(b,"a_mess",238,636,.3,[13,11]);put(b,"a_ready",428,462,2.5,[9,6]);put(b,"a_nissen",492,478,-.5,[14,6]);put(b,"a_nissen",520,464,-.5,[14,6]);put(b,"m4_tank",560,452,0,[10,10]);
   // Sand Island: the seaplane base by the lagoon, housing, the cable station, the radio masts, fuel
   put(b,"a_hangar2",1342,548,2.4,[28,26]);put(b,"a_hangar",1310,592,2.4,[22,20]);put(b,"a_jetty",1262,566,2.4);put(b,"a_jetty",1180,655,1.1);
   for(const[x,y,a]of[[1470,604,.5],[1492,576,.5],[1448,640,.5]])put(b,"a_barrack",x,y,a,[19,9]);for(const[x,y]of[[1505,660],[1535,644]])put(b,"a_nissen",x,y,.5,[14,6]);put(b,"a_mess",1420,664,.5,[13,11]);put(b,"a_quarters",1560,720,.2);put(b,"a_quarters",1640,720,.1);
   put(b,"a_chrecv",1752,500,0,[9,9]);for(const[x,y]of[[1290,668],[1312,684],[1268,690],[1478,452],[1500,464]])put(b,"m4_tank",x,y,0,[10,10]);put(b,"a_fuel",1340,700,.4);put(b,"a_ammo",1690,520,.5);
   put(b,"a_chl",1560,640,0,[6,5]);put(b,"a_balsite",1400,520,0);put(b,"a_balsite",1345,640,0);put(b,"a_balsite",1700,690,0);put(b,"a_balsite",300,420,0);put(b,"a_balsite",610,360,0);
   // the coast batteries of the Marines: 7 inch and 5 inch guns; the flak batteries C, D, E and F
   const big=(x,y,t)=>work(b,"cas",x/b.W,y/b.H,{...O,v:"coast",...(t?{tag:"big"}:{})});big(1715,392,1);big(1850,372);big(690,346);big(330,330,1);
   for(const[x,y]of[[1590,455],[1700,590],[1235,700],[300,330],[160,600],[232,505]])for(const[dx,dy]of[[0,-13],[-15,9],[15,9]])work(b,"aabat",(x+dx)/b.W,(y+dy)/b.H,{one:1,v:"pit",free:1,keep:1});
   for(const[x,y]of[[1620,420],[1500,510],[1760,400],[420,330],[640,420],[1010,500],[330,500],[1350,660]])work(b,"inl",x/b.W,y/b.H,O);for(const[x,y]of[[1560,500],[420,400],[1780,440]])work(b,"mor",x/b.W,y/b.H,O);for(const[x,y]of[[1660,480],[560,370]])work(b,"atg",x/b.W,y/b.H,O);
   trench(b,[[1470,430],[1530,415],[1600,398],[1660,380]].map(p=>[p[0]/b.W,p[1]/b.H]),{one:1});trench(b,[[380,318],[450,332],[540,345],[600,345]].map(p=>[p[0]/b.W,p[1]/b.H]),{one:1});
   for(const[t,x,y,k]of[["Pacific Ocean",1030,150,"r"],["Lagoon",900,800,"r"],["Brooks Channel",1060,330,"r"],["Eastern Island",330,700,"p"],["Sand Island",1830,620,"p"],["Spit Island",985,490,"p"],["Seaplane base",1300,530,"p"],["Welles Harbor",1960,760,"r"]])b.label(t,x/b.W,y/b.H,k);},
  free:()=>({towns:[["Henderson Field",238,330,"camp"],["Seaplane Base",1405,604,"camp"],["Cable Station",1432,736,"camp"],["Radio Station",1822,420,"camp"]],
   woods:[[1560,586,24,"bush"],[1545,560,20,"bush"],[1470,752,22,"bush"],[1500,742,18,"bush"],[420,290,16,"bush"],[330,300,18,"bush"],[120,420,16,"bush"],[1900,330,20,"bush"],[1880,300,18,"bush"],[1940,360,16,"bush"],[985,486,10,"bush"]].concat(sow(150,7,13,41,["bush"]))})});}

 // ---------- Darwin ----------
 {const SZ=[1810,1440,2],
  LAND=[[[105,578],[150,556],[231,588],[300,562],[374,536],[436,505],[496,470],[502,420],[462,338],[444,268],[476,226],[530,242],[575,300],[612,352],[690,372],[790,360],[860,310],[905,254],[960,226],[1030,232],[1095,278],[1135,306],[1186,300],[1262,264],[1350,246],[1450,240],[1600,246],[1700,240],[1990,238],[1990,1600],[905,1600],[852,1350],[868,1262],[818,1168],[716,1078],[650,976],[556,950],[520,890],[452,812],[404,792],[366,800],[366,842],[232,842],[190,768],[122,690],[88,626]]],sh=round(shoreOf(LAND,432));
 ldef("ld_darwin",{bn:["Ludmilla Bay","Nightcliff","Casuarina"],lvs:[[3,200,742],[2,190,1040],[1,190,1480]],shore:[560,1230],hqs:{p:[[.12,.1]],e:[[1160/1810,900/1440]]},n:"Darwin",d:"1942",th:"m7c_outback",band:[.5,.86],ld:"uk",city:1,rule:"bigguns",size:{1:SZ,2:SZ,3:SZ,4:SZ},
  h:"Australia's northern port, bombed more than sixty times. The guns of East Point guard the bays, and behind them lie the RAAF station, the civil airfield at Parap and a fighter strip in the bush at Sattler. The town and its wharves stand on the harbour side, with the railway running south. North west is at the top.",
  mk(b){const m=m2_of(b.M),O={one:1,free:1};coast(b,"Beagle Gulf",sh);b.M.lb.pop();m.wp={l:LAND};
   // RAAF Station Darwin: the long runway and the big hangars
   strip(b,1010,560,1190,772,34,"RAAF Darwin");put(b,"a_hangar2",1185,640,2.44,[28,26]);put(b,"a_hangar2",1222,680,2.44,[28,26]);put(b,"a_hangar",1152,600,2.44,[22,20]);put(b,"a_ctower",1160,655,.8,[9,9]);put(b,"a_revetd",1020,640,-.8);put(b,"a_revetd",1050,678,-.8);put(b,"a_revetd",1082,716,-.8);put(b,"a_bombs",1000,690,.8);
   for(const[x,y]of[[1262,590],[1290,620]])put(b,"a_barrack",x,y,.86,[19,9]);put(b,"a_mess",1246,560,.86,[13,11]);put(b,"a_ready",1216,606,.86,[9,6]);put(b,"a_quarters",1320,668,.86);put(b,"a_sock",1085,612,0);
   // Parap, the civil airfield: its curved hangar
   strip(b,548,722,742,672,30,"Parap");put(b,"a_hangar",700,735,-1.82,[22,20]);put(b,"a_hangar3",648,750,-1.82);put(b,"a_ctower",744,716,-.25,[9,9]);put(b,"a_revetd",610,660,1.3);put(b,"a_revetd",662,648,1.3);put(b,"a_nissen",795,740,-.25,[14,6]);put(b,"a_nissen",802,762,-.25,[14,6]);put(b,"a_fuel",560,690,0);
   // Sattler, the fighter strip in the bush
   strip(b,1470,1000,1560,1260,28,"Sattler");put(b,"a_revetd",1590,1060,2.8);put(b,"a_revetd",1612,1130,2.8);put(b,"a_hangar3",1455,1080,-.35);put(b,"a_quarters",1440,1190,1.2);put(b,"a_ready",1500,1210,1.2,[9,6]);put(b,"a_bombs",1420,1120,.4);
   // the harbour: quays, cranes, warehouses, the oil tanks of Stokes Hill
   for(const x of[258,298,338])put(b,"a_quay",x,836,0);for(const x of[270,330])put(b,"a_crane",x,836,0);put(b,"a_ware",262,800,0,[37,15]);put(b,"a_ware",312,800,0,[37,15]);put(b,"a_cargo",298,822,0);for(let i=0;i<4;i++)put(b,"a_jetty",340,864+i*29,Math.PI/2);put(b,"a_jetty",328,966,0);put(b,"a_jetty",298,966,0);
   for(const[x,y]of[[392,776],[412,764],[432,778],[400,752],[424,748]])put(b,"m4_tank",x,y,0,[10,10]);put(b,"ship:freighter",286,990,0);put(b,"ship:tanker",600,1130,.9);put(b,"ship:transport",330,1110,.35);
   for(const[x,y]of[[225,800],[352,740],[620,900],[1000,800],[640,600]])put(b,"a_balsite",x,y,0);
   // the guns of East Point and Emery Point, flak, and posts inland
   const big=(x,y,t)=>work(b,"cas",x/b.W,y/b.H,{...O,v:"coast",...(t?{tag:"big"}:{})});big(490,262,1);big(510,300,1);big(150,600);
   for(const[x,y]of[[540,420],[590,800],[1100,560],[1340,560],[880,640],[250,640],[1540,960]])for(const[dx,dy]of[[0,-13],[-15,9],[15,9]])work(b,"aabat",(x+dx)/b.W,(y+dy)/b.H,{one:1,v:"pit",free:1,keep:1});
   for(const[x,y]of[[640,470],[840,480],[1000,420],[1160,440],[1330,420],[1500,420],[930,560],[700,600],[1240,800],[1080,1010]])work(b,"inl",x/b.W,y/b.H,O);for(const[x,y]of[[760,500],[1060,470],[1420,500]])work(b,"mor",x/b.W,y/b.H,O);for(const[x,y]of[[820,560],[1130,500]])work(b,"atg",x/b.W,y/b.H,O);
   trench(b,[[660,450],[720,440],[790,436],[850,420]].map(p=>[p[0]/b.W,p[1]/b.H]),{one:1});trench(b,[[970,360],[1040,366],[1110,390]].map(p=>[p[0]/b.W,p[1]/b.H]),{one:1});
   for(const[t,x,y,k]of[["Beagle Gulf",1100,110,"r"],["Fannie Bay",400,440,"r"],["East Point",486,200,"p"],["Darwin Harbour",200,1120,"r"],["Stokes Hill Wharf",320,1000,"p"],["Frances Bay",500,960,"r"],["Nightcliff",960,300,"p"],["RAAF Darwin",1100,740,"p"],["Sattler",1560,1290,"p"],["Emery Point",120,540,"p"]])b.label(t,x/b.W,y/b.H,k);},
  free:()=>({towns:[["Darwin",300,690],["Parap",850,800],["Casuarina",1420,620],["Winnellie",1390,830],["Berrimah",1250,1120],["Knuckeys Lagoon",1660,880],["Fannie Bay",610,540]],
   hills:[[26,.7,[1700,1260],[1740,1310]],[24,.6,[1010,1230],[1040,1270]],[22,.6,[1690,520]]],
   woods:sow(190,9,20,57,["oak"],(x,y)=>y>430)})});}
 // the world war fights for Midway and for northern Australia on these maps
 Object.assign(LD_OWN,{"Northern Australia":"ld_darwin",Midway:"ld_midway"});}
