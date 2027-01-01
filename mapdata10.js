"use strict";
// Three more battlefields of the campaigns (loaded after mapdata9.js): the Kasserine Pass and Crete as they really lie, and Britain's south coast with its radar stations.
{const{def,lmk,paint,work,coast,ldef,trench,ditch,cross,mines,dikes}=m2_H,{shoreOf,round,sow,put,strip}=m8_H,sz=(a,b,t=2)=>({1:[a,b,t],2:[a,b,t],3:[a,b,t],4:[a,b,t]}),O={one:1,d:1};
 const W1=(b,k,L,v,a)=>{for(const[x,y,q]of L)work(b,k,x/b.W,y/b.H,{...O,v,a:q==null?a:q});},flak=(b,L)=>{for(const[x,y]of L)for(const[dx,dy]of[[0,-15],[-17,10],[17,10]])work(b,"aabat",(x+dx)/b.W,(y+dy)/b.H,{...O,v:"pit",keep:1});},
  T=(b,...L)=>{for(const P of L)trench(b,P.map(p=>[p[0]/b.W,p[1]/b.H]),{one:1});},lab=(b,L)=>{for(const[t,x,y,k]of L)b.label(t,x/b.W,y/b.H,k||"p");},uv=(b,L)=>L.map(p=>[p[0]/b.W,p[1]/b.H]),
  br=(b,r,L)=>{for(const[n,x,y,k,w]of L)b.cross([r],x/b.W,y/b.H,k||"stone",{n,w:w||28,gap:40});},hq=(W,H,o)=>{const q={};for(const t in o)q[t]=o[t].map(p=>[p[0]/W,p[1]/H]);return q;};
 // ---------- The Kasserine Pass: two mountains, the Hatab between them, and the two roads behind ----------
 def("c_kasserine",{n:"Kasserine Pass",d:"Campaign, February 1943",best:"1v1",th:"desert",sym:"mirror",att:1,size:sz(2100,1300),hqs:hq(2100,1300,{p:[[1960,1110],[1970,760]],e:[[140,560],[560,140]]}),
  h:"The pass between Djebel Semmama and Djebel Chambi, a mile wide at its narrowest. The attacker comes up from Kasserine in the south east. Once he is through, the basin opens and the road forks: north to Thala, west past Djebel el Hamra to Tebessa. The great American supply dump lies in the basin. North is at the top.",
  mk(b){const A={one:1,amp:12,lam:300},r=b.river("Oued Hatab",22,uv(b,[[-30,330],[250,410],[560,500],[880,610],[1120,720],[1300,800],[1520,870],[1800,1010],[2130,1180]]),A),f=b.river("Oued Foussana",11,uv(b,[[470,-30],[520,140],[500,300],[555,500]]),{...A,amp:7});
   br(b,r,[["Kasserine bridge",1560,880,"stone"],["",1225,770,"wood"],["",760,570,"stone"],["",330,430,"wood"],["",1010,665,"ford",44],["",1830,1030,"ford",44],["",560,500,"ford",40]]);br(b,f,[["",505,220,"wood"],["",512,385,"ford",36]]);
   b.rail(uv(b,[[2130,960],[1900,930],[1700,890],[1560,960],[1480,1100],[1420,1330]]));
   T(b,[[1150,560],[1138,630],[1160,690]],[[1130,770],[1112,840],[1128,910]],[[1010,520],[995,590]],[[940,740],[922,820],[945,900]],[[790,330],[870,345],[960,330]],[[330,640],[318,720],[335,800]]);
   W1(b,"bunker",[[1110,590],[1120,665],[1085,800],[1090,880],[960,560],[900,800]],"earth",0);W1(b,"bunker",[[820,370,1.57],[930,372,1.57],[360,690],[362,770]],"earth",0);W1(b,"gunbat",[[1020,640],[1000,850],[860,700],[880,300],[290,740]],"pit",0);flak(b,[[620,690],[250,560]]);
   for(const[x,y]of[[1215,640],[1200,860],[1230,920]])mines(b,x/b.W,y/b.H,32,{one:1});
   // the dump in the basin
   for(const[k,x,y,a]of[["a_ammo",560,760,.1],["a_ammo",600,800,.1],["a_fuel",520,800,.1],["a_fuel",545,830,.1],["a_fuel",640,760,.1],["a_tents",500,750,.3],["a_tents",650,820,.2],["a_ammo",600,720,.1]])put(b,k,x,y,a);put(b,"a_nissen",470,800,1.6,[14,6]);put(b,"a_mess",690,790,0,[13,11]);
   strip(b,1260,1190,1480,1215,28);put(b,"a_hangar3",1300,1160,1.6);put(b,"a_revetd",1500,1180,2.9);put(b,"a_sock",1400,1180,0);put(b,"a_fuel",1240,1225,0);
   lab(b,[["Djebel Semmama",1620,470,"m"],["Djebel Chambi",1010,1110,"m"],["Kasserine Pass",1190,720,"p"],["Djebel el Hamra",215,900,"m"],["Supply dump",585,860,"p"],["Foussana basin",760,460,"x"],["Oued Hatab",1660,930,"r"],["Road to Tebessa",90,690,"x"],["Road to Thala",800,90,"x"]]);},
  free:()=>({towns:[["Kasserine",1680,1080],["Thala",880,200],["Foussana",640,360],["Bou Chebka",420,1060],["Thelepte",1370,1110,{af:[1260,1190,1480,1215]}],["Sbiba",1560,210],["Haidra",250,200],["Hamra Pass",400,620]],
   hills:[[44,1.25,[1290,620],[1370,560],[1460,510],[1550,470],[1640,420],[1730,370],[1810,320]],[40,1.1,[1420,620],[1510,590],[1600,550]],[50,1.45,[1210,1000],[1130,1050],[1040,1100],[950,1140],[870,1200],[800,1270]],[36,1,[1010,1010],[930,1050],[850,1090]],[36,1.05,[200,830],[185,920],[210,1010],[240,1090]],[26,.6,[1030,420],[1090,400]],[24,.5,[700,970],[740,1000]],[30,.8,[1880,220],[1950,260]],[28,.8,[1180,160],[1230,120]]],
   woods:sow(26,10,17,37,["palm"],(x,y)=>x>150&&x<1950&&y>120&&y<1230)})});

 // ---------- Crete: the north west of the island, from Kolymbari to Suda Bay, and the way over the mountains to Sfakia ----------
 {const SZ=[2100,1360,2],LAND=[[[-200,452],[50,448],[120,350],[150,205],[205,170],[250,210],[268,340],[300,430],[390,462],[560,446],[760,430],[960,440],[1130,424],[1260,404],[1370,390],[1440,372],[1490,300],[1570,225],[1720,190],[1850,232],[1905,330],[1880,450],[1790,530],[1660,580],[1540,625],[1492,690],[1536,752],[1660,742],[1800,705],[1950,690],[2300,660],[2300,1600],[1790,1600],[1730,1310],[1560,1275],[1390,1288],[1230,1262],[1060,1288],[900,1320],[850,1600],[-200,1600]]],sh=round(shoreOf(LAND,432));
  ldef("c_crete",{bs:"uk",bn:["Kolymbari","Maleme","Platanias"],lvs:[[1,180,420],[3,200,720],[2,190,1060]],shore:[-9,-9],hqs:hq(2100,1360,{p:[[640,110]],e:[[1270,690]]}),n:"Crete",d:"Campaign, May 1941",th:"ld_sicily",band:[.5,.86],ld:"me",rule:"airdrop maleme",land:1,size:{1:SZ,2:SZ,3:SZ,4:SZ},
   h:"Operation Mercury on the real ground. Maleme airfield lies behind its beach between the Tavronitis and Hill 107. The coast road runs on through Platanias and Galatas to Chania, and past it to the harbour of Suda. A second airfield lies in the east. South of the White Mountains is Sfakia, the last way off the island. North is at the top.",
   mk(b){const m=m2_of(b.M);coast(b,"Sea of Crete",sh);b.M.lb.pop();m.wp={l:LAND};
    const A={one:1,amp:6,lam:230},t=b.river("Tavronitis",14,uv(b,[[505,452],[520,560],[480,700],[520,850],[500,1000],[545,1130]]),A),k=b.river("Platanias",11,uv(b,[[905,440],[925,560],[900,700],[950,830],[930,950]]),A);
    br(b,t,[["Tavronitis bridge",515,585,"girder"],["",490,765,"ford",36],["",512,960,"stone"]]);br(b,k,[["",918,590,"stone"],["",915,745,"ford",34],["",945,870,"wood"]]);
    strip(b,585,668,815,682,28,"Maleme airfield");put(b,"a_hangar3",810,718,1.6);put(b,"a_revetd",580,708,1.5);put(b,"a_revetd",625,712,1.5);put(b,"a_revetd",765,716,1.5);put(b,"a_sock",700,650,0);put(b,"a_fuel",852,680,.2);put(b,"a_bombs",850,715,.2);put(b,"a_tents",590,800,.3);
    strip(b,1790,820,2010,800,28,"Retimo airfield");put(b,"a_hangar3",1830,785,1.6);put(b,"a_revetd",1950,770,-1.5);put(b,"a_revetd",1905,772,-1.5);put(b,"a_sock",1870,840,0);put(b,"a_fuel",2040,815,0);put(b,"a_bombs",1770,850,.3);
    // the harbour of Suda at the head of the bay, ships in the roads
    for(const x of[1590,1630])put(b,"a_quay",x,742,Math.PI);put(b,"a_crane",1590,742,Math.PI);put(b,"a_ware",1612,778,0,[37,15]);put(b,"a_cargo",1562,768,0);put(b,"a_jetty",1690,722,-1.571);put(b,"a_fuel",1660,772,0);put(b,"ship:freighter",1640,655,.1);put(b,"ship:cruiser",1800,620,-.25);put(b,"ship:transport",1930,560,-.5);
    put(b,"a_balsite",1550,790,0);put(b,"a_balsite",1700,785,0);put(b,"a_jetty",1260,1280,1.571);put(b,"a_jetty",1330,1290,1.571);put(b,"ship:destroyer",1300,1335,.05);put(b,"a_ammo",1180,760,.3);put(b,"a_nissen",1330,760,0,[14,6]);put(b,"a_mess",1210,800,0,[13,11]);put(b,"a_quarters",1120,700,.2);put(b,"a_chl",1700,300,.3);
    const big=(x,y)=>work(b,"cas",x/b.W,y/b.H,{one:1,free:1,tag:"big",v:"coast"});big(1540,300);big(1620,262);const W2=(k,L)=>{for(const[x,y]of L)work(b,k,x/b.W,y/b.H,{one:1,free:1});};
    W2("inl",[[460,560],[640,610],[790,620],[1010,540],[1180,520],[1290,560],[430,690],[1480,560],[1760,760],[1900,860]]);W2("mor",[[710,620],[1060,600],[1250,520]]);W2("atg",[[860,560],[1080,560],[570,610]]);
    for(const[x,y]of[[870,600],[1230,600],[1500,830],[1960,870],[560,770]])for(const[dx,dy]of[[0,-13],[-15,9],[15,9]])work(b,"aabat",(x+dx)/b.W,(y+dy)/b.H,{one:1,v:"pit",free:1,keep:1});
    T(b,[[1020,560],[1070,548],[1110,560]],[[1190,570],[1240,585],[1290,620]]);
    lab(b,[["Sea of Crete",1020,110,"r"],["Rodopou",200,290],["Hill 107",705,875,"m"],["White Mountains",930,1120,"m"],["Akrotiri",1720,400,"m"],["Suda Bay",1760,645,"r"],["Libyan Sea",1480,1330,"r"],["Imbros Gorge",1290,1010,"x"],["Prison Valley",1060,760,"x"]]);},
   free:()=>({towns:[["Maleme",690,770,{af:[585,668,815,682]}],["Chania",1380,500],["Suda",1460,850],["Galatas",1120,630],["Platanias",1000,690],["Kolymbari",380,580],["Kandanos",380,900],["Alikianos",830,930],["Sfakia",1290,1190],["Retimo",1900,920,{af:[1790,820,2010,800]}]],
    hills:[[22,.55,[690,868],[725,880]],[50,1.45,[640,1090],[740,1060],[850,1040],[960,1030],[1070,1040],[1160,1070]],[40,1.15,[820,1160],[930,1150],[1040,1160]],[50,1.45,[1430,1070],[1540,1040],[1650,1050],[1760,1080],[1870,1110]],[34,1,[1600,390],[1680,420],[1760,400]],[36,1,[160,760],[190,860],[170,960]],[24,.8,[185,270],[195,350]],[28,.8,[1080,880],[1150,900]]],
    woods:sow(70,11,22,61,["olive","olive","stone"],(x,y)=>y>560&&y<1230&&x>90&&x<2030).concat([[1440,640,18,"olive"],[1600,480,18,"olive"],[1780,330,16,"olive"]])})});}

 // ---------- Britain's south coast: the radar chain ----------
 // The ground of the landing in Britain; its small masts give way to two full Chain Home stations, and the fighter field behind has its hangars and blast pens
 {const B0=MAPS.ld_britain;
  ldef("c_britain",{...B0,n:"Britain: the Radar Coast",d:"Campaign, September 1940",h:"Operation Sea Lion. Two radar stations watch the Channel: the steel sender masts and wooden receiver towers of Pevensey in the middle and of Rye in the west. As long as they stand, the fighters from the field at Tangmere know where you are. Three beaches lie between the white cliffs. The sea is at the top.",
   mk(b){B0.mk.call(B0,b);const m=m2_of(b.M);m.lm=m.lm.filter(l=>!/^(m6_radar|m3_hangar)$/.test(l.k));b.M.lb=b.M.lb.filter(l=>!/Radar station|Fighter field/.test(l.t||""));
    b.M.hg=b.M.hg.filter(h=>!h.some(p=>p[0]>130&&p[0]<370&&p[1]>420&&p[1]<540||p[0]>1080&&p[0]<1290&&p[1]>480&&p[1]<610));const P=(x,y,o)=>{for(const i of[0,1,2])put(b,"a_chmast",x+i*40,y,0,[9,9]);for(const i of[0,1])put(b,"a_chrecv",x+20+i*44,y+44,0,[8,8]);put(b,"a_rblock",x-30,y+38,0,[16,10]);put(b,"a_nissen",x+112,y+48,1.6,[6,14]);put(b,"a_chl",x+118,y-8,.4);b.label(o,(x+40)/b.W,(y+78)/b.H,"p");};
    P(1140,520,"Pevensey radar");P(205,455,"Rye radar");for(const[x,y]of[[1300,500],[170,520]])for(const[dx,dy]of[[0,-13],[-15,9],[15,9]])work(b,"aabat",(x+dx)/b.W,(y+dy)/b.H,{one:1,v:"pit",free:1,keep:1});
    put(b,"a_hangar2",1455,790,1.67,[28,26]);put(b,"a_hangar",1505,794,1.67,[22,20]);put(b,"a_ctower",1560,806,.1,[9,9]);put(b,"a_revet",1420,880,-1.5);put(b,"a_revet",1470,886,-1.5);put(b,"a_revet",1560,892,-1.5);put(b,"a_sock",1625,830,0);put(b,"a_fuel",1630,870,.1);put(b,"a_bombs",1390,850,.1);put(b,"a_ready",1400,800,0,[9,6]);b.label("Tangmere",1500/b.W,925/b.H,"p");
    for(const[x,y]of[[960,420],[1140,430],[420,410],[600,420],[1680,420]])put(b,"a_balsite",x,y,0);}});}
 if(typeof LDN==="object")Object.assign(LDN,{c_crete:["de","uk"],c_britain:["de","uk"]});}

// ---------- Bastogne without the snow: the same seven roads in September 1944, slate roofs bare, spruce woods, hay fields ----------
{const B=MAPS.bastogne;MAPS.bastogne_s={...B,n:"Bastogne, summer",d:"September 1944",th:"temperate",h:"Seven roads meet at Bastogne. The same ground as in the siege, but green: spruce woods, hay fields and dry roads, as the Americans found it in September 1944.",mk(b){B.mk.call(B,b);b.M.tw="ardsummer";}};
 MAPORD.splice(MAPORD.indexOf("bastogne")+1,0,"bastogne_s");}
