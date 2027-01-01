"use strict";
// The battlefields of the campaigns (loaded after mapdata8.js). They are maps of their own: the custom battles and the world war keep the older ones. Each is laid out from where
// the places really lie, pulled together to fit. d says "Campaign" so that they can be told apart in the list.
// An airfield that changes hands is a town entry [name, x, y, {af:[x0,y0,x1,y1]}]: a camp beside the runway; whoever holds the camp holds the field (campassets.js parks his fighters on it).
// M.m2.route = names of towns in order: the road between them is the marked way of a convoy. M.m2.spy = [x, y]: where the spy waits.
{const{def,lmk,paint,work,coast,ldef,trench,ditch,cross,mines,dikes}=m2_H,{shoreOf,round,sow,put,strip}=m8_H,sz=(a,b,t=2)=>({1:[a,b,t],2:[a,b,t],3:[a,b,t],4:[a,b,t]}),O={one:1,d:1};
 const W1=(b,k,L,v,a)=>{for(const[x,y,q]of L)work(b,k,x/b.W,y/b.H,{...O,v,a:q==null?a:q});},flak=(b,L)=>{for(const[x,y]of L)for(const[dx,dy]of[[0,-15],[-17,10],[17,10]])work(b,"aabat",(x+dx)/b.W,(y+dy)/b.H,{...O,v:"pit",keep:1});},
  T=(b,...L)=>{for(const P of L)trench(b,P.map(p=>[p[0]/b.W,p[1]/b.H]),{one:1});},lab=(b,L)=>{for(const[t,x,y,k]of L)b.label(t,x/b.W,y/b.H,k||"p");},uv=(b,L)=>L.map(p=>[p[0]/b.W,p[1]/b.H]),
  br=(b,r,L)=>{for(const[n,x,y,k,w]of L)b.cross([r],x/b.W,y/b.H,k||"stone",{n,w:w||28,gap:40});},hq=(W,H,o)=>{const q={};for(const t in o)q[t]=o[t].map(p=>[p[0]/W,p[1]/H]);return q;};

 // ---------- Guadalcanal: Henderson Field between the Lunga and Alligator Creek ----------
 def("c_guadalcanal",{n:"Guadalcanal",d:"Campaign, August 1942",best:"1v1",th:"jungle",jg:1,sym:"mirror",att:1,size:sz(1700,1160),hqs:hq(1700,1160,{p:[[1560,420],[1560,760]],e:[[130,420],[140,800]]}),
  h:"Henderson Field, between the Lunga and Alligator Creek. The Marines come from Red Beach in the east, the Japanese hold the airfield and have their headquarters past the Matanikau. Whoever holds the camp beside the runway holds the field and draws supply from it. Bunkers ring it on every side. North is at the top.",
  mk(b){b.M.jg={pad:[],af:[],kun:[]};coast(b,"Sealark Channel",x=>118-34*Math.exp(-Math.pow((x-790)/110,2))-30*Math.exp(-Math.pow((x-250)/60,2))+12*Math.sin(x*.012)+6*Math.sin(x*.031));b.M.lb.pop();
   const A={one:1,amp:9,lam:260},m=b.river("Matanikau River",22,uv(b,[[330,1190],[350,980],[300,800],[345,600],[310,400],[335,220],[325,90]]),A),l=b.river("Lunga River",26,uv(b,[[700,1190],[735,1010],[690,840],[755,680],[715,500],[775,330],[780,190],[790,60]]),A),c=b.river("Alligator Creek",18,uv(b,[[1235,1190],[1250,960],[1290,760],[1265,560],[1300,360],[1290,210],[1295,80]]),A);
   br(b,m,[["",330,215,"wood"],["",320,500,"ford",40],["",325,880,"ford",40]]);br(b,l,[["Lunga Bridge",775,235,"wood"],["",735,560,"ford",40],["",720,860,"wood"]]);br(b,c,[["",1290,255,"wood"],["",1275,600,"ford",40],["",1250,930,"ford",40]]);
   strip(b,880,545,1200,505,34,"Henderson Field");put(b,"a_hangar3",1085,568,1.5);put(b,"a_ctower",985,470,.3,[9,9]);put(b,"a_revetd",1130,450,-1.5);put(b,"a_revetd",1190,565,1.6);put(b,"a_revetd",920,600,1.5);put(b,"a_bombs",1215,470,.4);put(b,"a_fuel",1000,430,.3);put(b,"a_sock",1060,470,0);put(b,"a_tents",1190,395,.3);put(b,"a_ammo",890,600,.2);
   W1(b,"bunker",[[800,345,-1.57],[1030,375,-1.57],[1215,430,0],[1225,560,0],[1100,640,1.57],[930,660,1.57],[830,590,3.1],[800,470,3.1]],"earth");W1(b,"gunbat",[[1150,600,0],[880,640,0]],"pit",0);flak(b,[[1090,405],[1030,615]]);W1(b,"bunker",[[1235,275,0],[1230,900,0],[380,240,0],[385,520,0]],"earth");
   T(b,[[1240,330],[1232,400],[1242,470]],[[1240,520],[1232,590],[1240,650]],[[900,690],[980,700],[1060,686]],[[1000,330],[1080,322],[1150,330]]);
   for(const[x,y,r]of[[1120,900,70],[560,420,60],[900,960,60],[560,720,64]])b.M.jg.kun.push([x,y,r]);
   lab(b,[["Sealark Channel",900,60,"r"],["Lunga Point",800,175],["Edson's Ridge",985,790,"m"],["Mount Austen",520,960,"m"],["Point Cruz",250,150],["Red Beach",1540,190],["The Tenaru",1420,540,"w"],["Alligator Creek",1290,700,"r"],["Lunga",735,700,"r"],["Matanikau",325,700,"r"]]);},
  free:()=>({towns:[["Henderson Field",905,410,{af:[880,545,1200,505]}],["Kukum",600,250],["Matanikau",440,330],["Tenaru",1420,330],["Gifu",560,850]],
   hills:[[27,.5,[985,745],[975,800],[990,860]],[36,.9,[500,960],[540,1020],[520,1080]],[28,.6,[430,640],[460,690]],[26,.5,[1470,900],[1510,950]]],
   woods:[[1000,262,36,"coco"],[1080,252,34,"coco"],[1160,256,32,"coco"],[700,330,30,"coco"],[660,345,28,"coco"],[1400,240,30,"coco"],[1470,260,32,"coco"]].concat(sow(85,24,54,77,["jungle"],(x,y)=>y>660&&!(Math.abs(x-985)<70&&y<900)),sow(34,20,36,19,["jungle"],(x,y)=>y>330&&y<660&&(x<760||x>1330)&&x>200&&x<1450))})});

 // ---------- Kursk: the southern face of the salient, turned so that the German side is on the left ----------
 def("c_kursk",{n:"Kursk",d:"Campaign, July 1943",best:"1v1",th:"steppe",sym:"mirror",att:1,size:sz(2100,1300),hqs:hq(2100,1300,{p:[[140,350],[140,950]],e:[[1950,330],[1950,1000]]}),
  h:"Operation Citadel from the south. Two German bases lie at Tomarovka and Belgorod on the left. Three Soviet belts of trenches, guns and mines stand between them and Kursk, which is behind the last line on the right. The Psel and the railway lead to Prokhorovka, where the tank armies met. North is at the right.",
  mk(b){const A={one:1,amp:12,lam:330},p=b.river("Psel",30,uv(b,[[1235,-30],[1200,120],[1255,300],[1215,470],[1130,600],[1085,700],[1120,800]]),{...A,wv:.1}),d=b.river("Donets",22,uv(b,[[395,1330],[440,1180],[560,1080],[700,1010],[850,1030],[985,980]]),A),s=b.river("Seim",26,uv(b,[[1700,-30],[1680,160],[1740,360],[1700,560],[1755,760],[1710,960],[1760,1140],[1740,1330]]),A);
   br(b,p,[["Oboyan",1215,170,"stone"],["",1235,360,"wood"],["",1150,570,"ford",44]]);br(b,d,[["",500,1125,"stone"],["",760,1015,"wood"],["",640,1040,"ford",44]]);br(b,s,[["Kursk bridge",1725,640,"stone"],["",1690,230,"girder"],["",1735,1060,"wood"],["",1710,450,"ford",44]]);
   b.rail(uv(b,[[-30,1010],[300,1000],[600,900],[900,800],[1150,760],[1450,740],[1720,690],[2130,640]]));
   // the three belts
   T(b,[[520,90],[540,190],[515,290],[535,390]],[[530,480],[515,580],[540,680],[520,770]],[[870,80],[890,190],[862,300],[885,400]],[[880,520],[860,610],[884,690]],[[900,1100],[880,1180],[900,1260]],[[1400,90],[1422,200],[1395,310],[1418,420]],[[1410,520],[1390,610],[1415,680]],[[1405,820],[1385,920],[1412,1020],[1390,1130]]);
   for(const P of[[[470,200],[482,300],[468,390]],[[815,240],[828,330],[812,420]],[[1352,285],[1362,350],[1345,430]],[[1340,850],[1352,950],[1338,1050]]])ditch(b,uv(b,P),{one:1});
   W1(b,"bunker",[[565,150],[560,340],[565,540],[560,730],[915,140],[910,350],[905,570],[925,1150],[1445,150],[1440,360],[1435,560],[1430,870],[1435,1070]],"earth",Math.PI);W1(b,"gunbat",[[620,240],[620,640],[970,250],[975,620],[990,1120],[1500,260],[1500,600],[1500,960],[1560,420],[1560,820]],"pit",Math.PI);flak(b,[[1330,700],[1830,520],[1600,640]]);
   for(const[x,y]of[[440,470],[440,820],[790,520],[790,700],[1310,500],[1310,780]])mines(b,x/b.W,y/b.H,34,{one:1});
   b.hedge(uv(b,[[700,240],[760,262],[800,240]]),{one:1});b.hedge(uv(b,[[1020,1050],[1080,1030],[1150,1060]]),{one:1});
   lab(b,[["First belt",540,40,"x"],["Second belt",885,40,"x"],["Third belt",1415,40,"x"],["Psel",1235,420,"r"],["Donets",560,1100,"r"],["Seim",1730,860,"r"]]);},
  free:()=>({towns:[["Kursk",1850,640],["Prokhorovka",1040,860],["Oboyan",1330,200],["Yakovlevo",700,420],["Verkhopenye",1020,180],["Tomarovka",330,560],["Belgorod",330,1120],["Rzhavets",1200,1090],["Stary Oskol",1560,1120]],
   hills:[],woods:sow(44,18,34,91,["oak"],(x,y)=>x>250&&x<1860).concat([[1560,300,36],[1600,330,34],[640,900,40],[690,930,36],[1180,960,34],[960,1000,32]])})});

 // ---------- The Road to Rome: Anzio on the coast, the Caesar Line across the plain, Rome beyond it ----------
 {const R0=MAPS.rome,LAND=[[-200,-200],[2300,-200],[2300,1700],[1230,1700],[1200,1480],[1010,1420],[920,1352],[850,1338],[780,1362],[700,1352],[560,1330],[340,1292],[120,1240],[-200,1215]];
  const o={...R0};delete o.crop;delete o.full;const[RW,RH]=R0.full||R0.size[2];
  Object.assign(o,{n:"The Road to Rome",d:"Campaign, May to June 1944",best:"1v1",size:sz(RW,RH),hqs:{p:[[1865/RW,800/RH],[930/RW,1262/RH],[1800/RW,180/RH]],e:R0.hqs.e},
   h:"Two armies and one road. The British come up Highway 6 from Valmontone in the east, an ally holds the beachhead at Anzio in the south. Between them and Rome runs the Caesar Line, from the Tiber marshes to the Alban Hills and on to the Aniene. Break it, cross the city and take it. North is at the top.",
   mk(b){R0.mk.call(R0,b);const m=m2_of(b.M);m.wp={l:[LAND]};
    T(b,[[330,1085],[400,1100],[470,1088]],[[530,1102],[610,1088],[690,1104],[770,1090]],[[850,1106],[930,1090],[1010,1108],[1080,1092]]);W1(b,"bunker",[[400,1070],[560,1072],[700,1070],[860,1074],[1000,1072],[1095,1100]],"conc",Math.PI/2);W1(b,"gunbat",[[480,1030],[760,1030],[960,1020]],"pit",Math.PI/2);flak(b,[[850,1030]]);
    for(const[x,y]of[[500,1135],[650,1135],[810,1138],[980,1140]])mines(b,x/b.W,y/b.H,30,{one:1});
    put(b,"a_quay",800,1352,0);put(b,"a_jetty",868,1362,Math.PI/2);put(b,"a_cargo",806,1326,0);put(b,"ship:freighter",640,1392,.05);put(b,"a_ammo",1010,1330,.3);put(b,"a_fuel",1060,1310,0);put(b,"a_tents",1030,1280,.4);put(b,"a_balsite",890,1318,0);
    lab(b,[["Tyrrhenian Sea",330,1365,"r"],["Caesar Line",610,1115,"x"],["Anzio beachhead",1010,1225,"x"]]);},
   free:()=>{const F=R0.free();return{...F,towns:F.towns.filter(t=>t[0]!=="Ostiense").concat([["Anzio",740,1262],["Aprilia",1120,1262-0]].map(t=>t[0]==="Aprilia"?["Aprilia",1150,1290]:t)),hills:F.hills,woods:F.woods.filter(w=>!(w[1]>1040&&w[0]<1260))};}});
  def("c_rome",o);}

 // ---------- Saint-Lo: the breakout ----------
 def("c_breakout",{post(q){q.M.hg=q.M.hg.filter(h=>h.length>1&&!q.cities.some(c=>h.some((p,i)=>{const n=h[i+1]||p;for(let u=0;u<=1;u+=.1)if(Math.hypot(p[0]+(n[0]-p[0])*u-c.x,p[1]+(n[1]-p[1])*u-c.y)<60)return true;return false;})));return q;},n:"Saint-Lô",d:"Campaign, July 1944",best:"1v1",th:"bocage",sym:"mirror",att:1,size:sz(1700,1300),hqs:hq(1700,1300,{p:[[1000,125],[330,130]],e:[[980,1170],[300,1150]]}),
  h:"The town every road in the bocage runs through. The Americans come down from the north over the Elle and the Vire, hedgerow by hedgerow. German bunkers sit on Hill 122 and Hill 192 and at every bridge. Behind Saint-Lô the road south is open. North is at the top.",
  mk(b){const A={one:1,amp:10,lam:260},v=b.river("Vire",30,uv(b,[[590,1330],[620,1170],[560,1030],[640,900],[705,790],[665,670],[600,570],[545,430],[600,300],[540,150],[555,-30]]),A),e=b.river("Elle",18,uv(b,[[1730,300],[1480,345],[1230,300],[980,350],[790,310],[597,335]]),{...A,amp:7}),d=b.river("Dollee",13,uv(b,[[1730,770],[1450,745],[1180,800],[950,790],[718,815]]),{...A,amp:6});
   br(b,v,[["Pont-Hébert",560,455,"stone"],["La Vaucelle",672,712,"stone"],["Gourfaleur",600,1000,"stone"],["Airel",585,255,"girder"],["",590,1180,"ford",40]]);br(b,e,[["Saint-Clair bridge",1000,345,"stone"],["",1330,320,"stone"],["",760,312,"ford",40]]);br(b,d,[["",905,790,"stone"],["",1180,798,"stone"],["",1480,750,"ford",36]]);
   const B=(x0,y0,x1,y1,cw,ch,o)=>{const h0=b.M.hg.length;b.bocage(x0/b.W,y0/b.H,x1/b.W,y1/b.H,cw,ch,o);b.M.hg.splice(h0,b.M.hg.length-h0,...b.M.hg.slice(h0).filter((_,i)=>i%2===0));};
   B(90,230,490,700,84,66,.3);B(650,400,1000,590,78,62,.3);B(1060,400,1620,700,84,66,.3);B(90,770,500,1040,100,80,.42);B(760,880,1600,1080,104,82,.45);B(660,60,860,260,80,66,.35);B(1180,60,1620,260,86,66,.35);
   T(b,[[830,440],[900,425],[980,440]],[[1110,455],[1190,440],[1270,456]],[[400,480],[450,540],[440,620]],[[760,590],[830,575],[900,590]]);
   W1(b,"bunker",[[905,470],[1190,490],[1290,500],[480,480],[740,600],[1000,420],[470,690],[800,720],[820,880]],"earth",-Math.PI/2);W1(b,"gunbat",[[930,520],[1230,560],[500,770],[1060,900]],"pit",-Math.PI/2);flak(b,[[1000,700],[700,1040]]);
   lab(b,[["Vire",560,520,"r"],["Elle",1120,310,"r"],["Hill 122",905,500,"m"],["Hill 192",1240,530,"m"],["Road south",960,1090,"x"]]);},
  free:()=>({towns:[["Saint-Lô",815,690],["Pont-Hébert",440,395],["Couvains",1120,600],["Saint-Clair-sur-l'Elle",1180,180],["Canisy",330,880],["Torigni",1390,930],["Sainte-Suzanne",760,1030],["Airel",700,150],["Bérigny",1460,560]],
   hills:[[24,.45,[895,520],[930,505]],[26,.5,[1215,535],[1260,520]]],woods:sow(40,16,28,57,["orch","oak","orch"],(x,y)=>y>150&&y<1180).concat([[1560,1020,50],[1600,1060,46],[180,1010,44],[230,1050,46],[1540,420,34]])})});

 // ---------- Iwo Jima: the same island, its three airfields worth holding ----------
 // [name, camp x, y, runway from x, y to x, y, width]. They lie down the spine of the island as they did: No. 1 under the mountain, No. 2 in the middle, No. 3 in the north
 {const I0=MAPS.iwojima,mk0=I0.mk,A=[["Airfield No. 1",955,632,[852,499,1118,541],28],["Airfield No. 2",600,840,[520,752,766,722],26],["Airfield No. 3",212,655,[160,522,310,598],22]];
  ldef("c_iwojima",{...I0,d:"Campaign, February 1945",h:"The black sand under Mount Suribachi, and behind it the three airfields the island was taken for. Each has a camp beside its runway: whoever holds the camp holds the field, and both sides can take it back. The guns on the mountain fire on the beaches until they are silenced. South east is at the top.",
   mk(b){const t0=b.town;b.town=()=>{};try{mk0.call(I0,b);}finally{b.town=t0;}const m=b.M.m2;m.pt=m.pt.filter(p=>p.k!=="strip");b.M.lb=b.M.lb.filter(l=>!/^Airfield/.test(l.t||""));for(const[n,,,f,w]of A)strip(b,...f,w,n);
    put(b,"a_revetd",825,560,2.9);put(b,"a_bombs",1085,600,.2);put(b,"a_sock",985,490,0);put(b,"a_revetd",735,680,-1.6);put(b,"a_fuel",480,800,.2);put(b,"a_sock",640,700,0);put(b,"a_sock",250,530,0);put(b,"a_ammo",120,590,.4);flak(b,[[790,600],[640,640],[380,520]]);
    for(const[x,y]of[[1060,615],[870,690],[470,690],[690,850],[480,890],[300,710],[130,720]])work(b,"inl",x/b.W,y/b.H,{one:1,free:1});for(const[x,y]of[[745,610],[400,800]])work(b,"mor",x/b.W,y/b.H,{one:1,free:1});
    // the camps and the runways stay clear
    const far=(x,y,d)=>A.every(q=>{const[a,c,e,g]=q[3],l=Math.hypot(e-a,g-c),t=((x-a)*(e-a)+(y-c)*(g-c))/l,o=Math.abs((y-c)*(e-a)-(x-a)*(g-c))/l;return Math.hypot(q[1]-x,q[2]-y)>d&&!(t>-20&&t<l+20&&o<d-34);});b.M.mt=b.M.mt.filter(p=>p[0]>1100||far(p[0],p[1],p[2]*1.2+62));m.wk=m.wk.filter(w=>far(w.x,w.y,66));},
   post(q){q.cities=A.map(([n,x,y,af])=>({x,y,n,camp:1,af}));return q;}});
  // the custom battle and the world war fight on the same ground
  {const C=MAPS.c_iwojima;MAPS.iwojima={...I0,mk:C.mk,post:C.post};}}

 // ---------- The Suez Canal: the convoy road ----------
 def("c_suez",{post(q){q.M.cx=q.M.cx.filter(c=>!(Math.abs(c.x-1440)<75&&c.y>540&&c.y<790));return q;},n:"The Suez Canal",d:"Campaign, 1942",best:"1v1",th:"desert",sym:"mirror",att:1,size:sz(2100,1100),hqs:hq(2100,1100,{p:[[130,330],[130,760]],e:[[1960,330],[1960,800]]}),
  h:"The road along the Sweet Water Canal, from Tel el Kebir through Qassasin, Abu Sueir and Ismailia to the bridge at El Ferdan. Yellow boards and red pennants mark it. Every town on the way must be cleared before the trucks reach it. The British guns stand on the far bank. North is at the top.",
  mk(b){const m=m2_of(b.M),c=b.river("Suez Canal",46,uv(b,[[1455,-30],[1455,300],[1440,520],[1455,700],[1480,1130]]),{one:1,amp:0,wv:0}),s=b.river("Sweet Water Canal",12,uv(b,[[-30,640],[250,655],[520,630],[800,650],[1060,625],[1230,560],[1300,420],[1310,200],[1300,-30]]),{one:1,amp:5,lam:260});
   b.cross(c,1455/b.W,300/b.H,"girder",{w:26,n:"El Ferdan Bridge"});b.cross(c,1470/b.W,900/b.H,"pontoon",{w:22,n:"Deversoir ferry"});b.cross(c,1455/b.W,90/b.H,"pontoon",{w:22});
   br(b,s,[["",400,645,"stone"],["",660,640,"wood"],["",930,640,"stone"],["",1302,300,"stone"],["",1180,585,"wood"]]);for(const q of b.M.rv[c].p){const u=(q[1]-665)/85;if(Math.abs(u)<1)q[2]=Math.round((46+120*Math.pow(Math.cos(u*Math.PI/2),1.3))*10)/10;}dikes(b,c,20);
   b.rail(uv(b,[[-30,440],[400,455],[800,430],[1150,400],[1455,300],[1800,250],[2130,240]]));
   T(b,[[1545,150],[1555,220],[1545,290]],[[1545,350],[1556,420],[1545,500]],[[1560,800],[1570,880],[1560,960]],[[1240,330],[1225,400],[1235,470]],[[900,500],[885,560],[900,600]],[[520,480],[508,530],[520,580]]);
   W1(b,"bunker",[[1530,100],[1525,240],[1525,360],[1530,520],[1545,840],[1545,960]],"heavy",Math.PI);W1(b,"bunker",[[1170,440],[860,530],[860,600],[500,520],[500,580]],"earth",Math.PI);W1(b,"gunbat",[[1620,200],[1620,430],[1630,900],[1200,360],[950,470]],"pit",Math.PI);flak(b,[[1680,310],[1120,330]]);
   put(b,"a_ammo",1720,460,.2);put(b,"a_fuel",1760,420,0);put(b,"a_tents",1700,520,.3);put(b,"a_fuel",250,520,.2);put(b,"a_ammo",230,470,0);put(b,"a_balsite",1550,300,0);
   m.route=["Tel el Kebir","Qassasin","Abu Sueir","Ismailia","El Ferdan","El Qantara East"];
   lab(b,[["Suez Canal",1480,560,"r"],["Lake Timsah",1455,740,"r"],["Sweet Water Canal",800,690,"r"],["Convoy road",700,470,"x"]]);},
  free:()=>({towns:[["Tel el Kebir",330,540],["Qassasin",620,530],["Abu Sueir",1000,540],["Ismailia",1230,660+40],["El Ferdan",1375,190],["El Qantara East",1720,160],["Fayid",1290,960],["Romani",1800,640]].map(t=>t[0]==="El Ferdan"?["El Ferdan",1215,230]:t),
   hills:[[30,.6,[420,180],[470,210]],[28,.6,[820,220],[870,190]],[30,.6,[640,900],[700,930]],[26,.5,[1700,960],[1750,930]],[28,.5,[1000,920],[1040,950]]],
   woods:[["p",1]].slice(1).concat(Array.from({length:30},(_,i)=>[60+i*41,i%2?690:600,11+i%3*3,"palm"])).concat(sow(16,10,16,23,["palm"],(x,y)=>x>1120&&x<1400&&y>420))})});

 // ---------- Oahu: the north shore, the plateau, Pearl Harbor and Honolulu ----------
 {const SZ=[1900,1500,2],
  LAND=[[[-80,400],[70,420],[180,405],[300,330],[420,300],[520,345],[640,362],[760,330],[880,270],[1000,236],[1130,238],[1240,262],[1350,300],[1470,395],[1540,520],[1600,660],[1690,780],[1760,900],[1850,1010],[1870,1120],[1820,1230],[1700,1290],[1560,1300],[1430,1330],[1300,1345],[1180,1320],[1090,1345],[960,1350],[820,1345],[690,1330],[600,1290],[520,1200],[420,1130],[300,1040],[210,900],[130,760],[60,620],[-80,560]]],
  PH=[[1000,1360],[1020,1290],[985,1230],[900,1200],[860,1130],[905,1110],[960,1165],[1010,1130],[1040,1060],[1085,1070],[1075,1150],[1100,1185],[1165,1140],[1200,1160],[1165,1220],[1085,1245],[1060,1300],[1062,1360]],sh=round(shoreOf(LAND,432));
  THEMES.c_hawaii=Object.assign({},THEMES.temperate,{g:"#567a34",bl:["#678a3e","#4c6e2e","#7c8a44","#5a7a36","#86804a"],fld:null,fr:["#2f4f22","#3c4a22"],rd:["#8a5236","#b57a50","#9c6242"],rock:["#4a5a34","#657244","#86894f"],sky:"#a9c0cc",out:"#567a34",tr:{pine:0,oak:.8,bush:.2},sea:["#1a5f92","#3fb0b2","#2f908e","#e2cfa0","#bfa676"],br:"wood",tk:1});
  ldef("c_oahu",{bn:["Waialua Bay","Haleiwa","Sunset Beach"],lvs:[[2,190,470],[3,200,740],[1,180,1090]],shore:[-9,-9],hqs:hq(1900,1500,{p:[[230,150]],e:[[1350,1080]]}),n:"Oahu",d:"Campaign, 1942",th:"c_hawaii",band:[.5,.85],ld:"uk",city:1,rule:"bigguns",size:{1:SZ,2:SZ,3:SZ,4:SZ},
   h:"Hawaii as it lies: the landing beaches of the north shore, the red plateau with Wheeler Field and Wahiawa, Pearl Harbor behind it, and Honolulu past the harbour. Nanakuli is over the Waianae hills by Kolekole Pass. In a tea house on Alewa Heights a spy is watching the ships. North is at the top.",
   mk(b){const m=m2_of(b.M);b.M.tw="latin";coast(b,"Pacific Ocean",sh);b.M.lb.pop();m.wp={l:LAND,w:[PH]};
    strip(b,875,805,1115,772,32,"Wheeler Field");put(b,"a_hangar2",945,850,1.44,[28,26]);put(b,"a_hangar",1005,842,1.44,[22,20]);put(b,"a_ctower",1055,830,0,[9,9]);put(b,"a_barrack",905,892,0,[19,9]);put(b,"a_barrack",940,912,0,[19,9]);put(b,"a_mess",985,900,0,[13,11]);put(b,"a_revetd",1080,722,-1.6);
    strip(b,1120,1290,1300,1262,30,"Hickam Field");put(b,"a_hangar2",1265,1225,-1.7,[28,26]);put(b,"a_ctower",1210,1236,0,[9,9]);strip(b,830,420,960,395,26,"Haleiwa Field");put(b,"a_hangar3",900,445,1.4);
    put(b,"a_jetty",1172,1172,.25);put(b,"a_jetty",1032,1232,2.6);put(b,"a_jetty",912,1122,.5);put(b,"a_ware",1180,1118,0,[37,15]);put(b,"ship:battleship",1012,1250,1.25);put(b,"ship:destroyer",1052,1120,1.5);put(b,"ship:cruiser",925,1160,.6);for(const[x,y]of[[1120,1085],[1140,1075],[1105,1065],[1126,1055]])put(b,"m4_tank",x,y,0,[10,10]);
    put(b,"a_teahouse",1492,960,.6,[12,11]);m.spy=[1480,982];put(b,"a_chmast",1180,420,0,[8,8]);put(b,"a_rblock",1215,450,0,[14,9]);put(b,"a_balsite",1230,1190,0);put(b,"a_balsite",840,1080,0);put(b,"a_balsite",985,1085,0);
    const big=(x,y,t)=>work(b,"cas",x/b.W,y/b.H,{one:1,free:1,v:"coast",...(t?{tag:"big"}:{})});big(610,430,1);big(880,345,1);big(1230,345);
    for(const[x,y]of[[640,500],[1000,420],[960,700],[1080,1000],[1400,1230],[1560,1100]])for(const[dx,dy]of[[0,-13],[-15,9],[15,9]])work(b,"aabat",(x+dx)/b.W,(y+dy)/b.H,{one:1,v:"pit",free:1,keep:1});
    const W2=(k,L)=>{for(const[x,y]of L)work(b,k,x/b.W,y/b.H,{one:1,free:1});};W2("inl",[[520,470],[700,460],[800,500],[960,480],[1110,400],[600,640],[760,660],[880,640],[900,960],[1160,960],[1250,1040],[1440,1010]]);W2("mor",[[620,520],[760,560],[1060,470]]);W2("atg",[[720,600],[900,560],[1090,900]]);
    T(b,[[600,470],[670,458],[740,466],[810,450]],[[620,600],[700,590],[780,600],[860,590]],[[1000,1010],[1080,985],[1160,1000]]);
    lab(b,[["Pacific Ocean",1000,110,"r"],["Kaena Point",90,490],["Waianae Range",330,640,"m"],["Kolekole Pass",505,800,"m"],["Koolau Range",1290,620,"m"],["Pearl Harbor",985,1200,"r"],["Diamond Head",1760,1215,"m"],["Alewa Heights",1492,925],["Hickam Field",1210,1310],["Kahuku",1300,340]]);},
   free:()=>({towns:[["Honolulu",1560,1190],["Wahiawa",800,690],["Nanakuli",320,920],["Haleiwa",700,540],["Waialua",440,500],["Waipahu",800,1010],["Kaneohe",1600,820],["Aiea",1270,960]],
    hills:[[40,1,[180,560],[260,640],[330,720],[400,780]],[40,1,[480,880],[540,980],[600,1060]],[44,1.2,[1150,520],[1210,640],[1290,740],[1370,830],[1450,880]],[40,1,[1560,960],[1640,1010],[1700,1060]],[26,.9,[1745,1210],[1775,1235]]],
    woods:sow(120,14,30,73,["palm","oak","oak"],(x,y)=>y>430&&y<1290).concat([[560,420,20,"palm"],[820,370,18,"palm"],[950,330,20,"palm"],[1160,300,20,"palm"],[1420,420,22,"palm"]])})});}

 if(typeof LDN==="object")Object.assign(LDN,{c_iwojima:["us","jp"],c_oahu:["jp","us"]});}
// the last touch of a map that says so
{const mm=mapMake;mapMake=function(id,size){const q=mm(id,size),D=MAPS[id];return D&&D.post?D.post(q,size)||q:q;};}
// The world war breaks out of Normandy into central France on the ground of Saint-Lo, under the names of the country round Chateaudun: there too the brooks run from the east into the river
{const T={"Saint-Lô":"Châteaudun","Pont-Hébert":"Brou","Couvains":"Patay","Saint-Clair-sur-l'Elle":"Chartres","Canisy":"Vendôme","Torigni":"Orléans","Sainte-Suzanne":"Cloyes","Airel":"Bonneval","Bérigny":"Janville"},R={Vire:"Loir",Elle:"Conie",Dollee:"Aigre"},ng=newGame;
 newGame=function(o){const g=ng(o);if(g&&o.map==="c_breakout"&&o.rg&&o.rg!=="Normandy"){for(const c of g.cities)c.n=T[c.n]||c.n;for(const r of g.M.rv)r.n=R[r.n]||r.n;for(const c of g.M.cx)if(c.n)c.n="";g.M.lb=g.M.lb.filter(l=>!/^Hill 1/.test(l.t||""));for(const l of g.M.lb)l.t=T[l.t]||R[l.t]||l.t;}return g;};}
