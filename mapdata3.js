"use strict";
// The invasions that never came: Japan (landing, the Kanto plain, Tokyo), Hong Kong, the American west coast and east coast, Washington.
// Loaded after mapdata2.js, same rules and helpers (m2_H). No drawing in here (that is mapart3.js). Every new global name starts with m3_.
// The beaches use the Normandy standard bunkers (nm). Seen from the sea: the closed machine gun bunkers in front, open machine guns behind them,
// the guns at the rear and never straight behind another bunker. Flak stands in groups of three well back.
// How a beach is held, by level (1 quiet, 2 middle, 3 strong): [kind, across, metres inland, turn, film]
const m3_PLAN={
 1:{b:[["mg",0,60,0,1],["pil",-34,76],["pil",34,76],["pil",84,74],["tur",-84,54],["cas",-58,104,.15],["mor",40,100]],l:[[-92,86,-24,86],[24,86,92,86]],hog:[5,4],mines:6,wire:3,pw:.8,hq:130},
 2:{b:[["mg",-66,59,0,1],["mg",66,59,0,1],["pil",-34,76],["pil",0,72],["pil",36,76],["pil",100,74],["tur",-100,58],["cas",-124,96,.6],["fgb",128,96,-.6],["mor",-16,108]],l:[[-104,88,-50,88],[-44,88,44,88],[50,88,108,88]],hog:[9,8],mines:10,wire:4,pw:.62,hq:150},
 3:{b:[["mg",-44,58,0,1],["mg",44,58,0,1],["mg",-132,63,.1,1],["mg",132,63,-.1,1],["pil",-20,78],["pil",20,78],["pil",-68,77],["pil",68,77],["pil",-102,74],["pil",102,74],["tur",-84,56],["tur",84,56],["cas",-112,100,.4],["cas",112,100,-.4,2],["mor",-64,104],["mor",64,104]],l:[[-146,98,-122,98],[122,98,146,98]],hog:[16,10],mines:10,wire:4,pw:.5,hq:120}};
function m3_place(g,B,U){const L=g.ld,M=g.M,{at,ob,sg}=U,sea=-sg*Math.PI/2,P=((MAPS[M.id].plan||{})[B.lv])||m3_PLAN[B.lv],fl=(M.m2&&M.m2.flip?-1:1)*(P.fx||1),X=dx=>B.x+dx*fl,sand=x=>ld_sh(M,x)[2],T=L.tr=L.tr||[],R1=v=>Math.round(v*10)/10,pt=(dx,d)=>at(X(dx),d).slice(0,2),hw=B.w/2,S=sand(B.x);
 for(const[k,dx,d,a,v]of P.b){const p=at(X(dx),d),b=ld_addB(k,p[0],p[1],sea+(a||0)*fl,B.i);if(v===1)b.m2="film";if(v===2)b.big=1;if(k==="mg"||k==="pil")b.pw=P.pw;B.bl.push(b.id);}
 for(const[x0,d0,x1,d1]of P.l){const n=Math.max(2,Math.round(Math.abs(x1-x0)/9)),Z=[];for(let i=0;i<=n;i++){const u=i/n;Z.push(pt(x0+(x1-x0)*u,d0+(d1-d0)*u+(i&&i<n?(i%2?1.8:-1.8):0)));}for(let i=1;i<Z.length;i++)T.push([...Z[i-1].map(R1),...Z[i].map(R1),B.i,0]);}
 for(let j=0;j<P.hog[0];j++){const x=B.x-hw*.92+B.w*.92*(j+.5)/P.hog[0]+R2(-3,3);ob("hog",...at(x,sand(x)*(.2+(j%3)*.15)+R2(-1.5,1.5)).slice(0,2),{b:B.i});}
 for(let j=0;j<P.hog[1];j++){const x=B.x-hw*.9+B.w*.9*(j+.5)/P.hog[1]+R2(-4,4);ob("wobs",...at(x,-(12+(j%3)*7+R2(-2,2))).slice(0,2),{b:B.i});}
 for(let j=0;j<P.mines;j++){const x=B.x-hw*.88+B.w*.88*(j+.5)/P.mines+R2(-5,5);(L.mines=L.mines||[]).push({id:L.oid++,x:R1(x),y:R1(at(x,Math.max(12.5,sand(x)*(.42+.5*((j*7)%5)/5)+R2(-2,2)))[1]),b:B.i,f:0});}
 {const w=B.w*.94/P.wire;for(let j=0;j<P.wire;j++){const x=B.x-B.w*.47+w*(j+.5);ob("wire",x,at(x,S*.84)[1],{l:Math.round(w*.74),b:B.i});}}
 m2_dugLinks(B);B.hqd=P.hq;
 if(B.lv===3)for(const q of[58,-58])ld_inland(X(q),at(X(q),240)[1],sea,"atg");
 const c=g.blds.find(b=>b.s===L.def&&b.k==="corps");if(c)for(const[f,sd]of[[.5,1],[.72,-1]]){const y0=at(B.x,S+90)[1],dx=c.x-B.x,dy=c.y-y0,l=Math.hypot(dx,dy)||1;ld_inland(B.x+dx*f-dy/l*34*sd,y0+dy*f+dx/l*34*sd,Math.atan2(-dy,-dx));}}
{const{def,home,towns,cross,ditch,lmk,paint,work,dikes,coast,ldef,trench}=m2_H,SZ={1:[2100,1090,2],2:[2100,1090,2],3:[2100,1090,2],4:[2100,1090,2]};
 // the shore line: a slow swell, with a shallow bay at each beach
 const shore=(BX,a,p)=>x=>212+a*Math.sin(x*.0102+p)+5*Math.sin(x*.027+p)+BX.reduce((t,q,i)=>t+8*Math.exp(-Math.pow((x-q)/105,2)),0);
 // three pieces of flak round a spot
 const aa3=(b,x,y,k="aabat")=>{for(const[dx,dy]of[[0,-24],[-30,18],[30,18]])work(b,k,(x+dx)/b.W,(y+dy)/b.H,{one:1,v:"pit",free:1,keep:1});};
 // a battery of four casemates and its command post on a headland
 const batt=(b,x,sh,X,Y)=>{for(const dx of[-51,-17,17,51])work(b,"cas",X(x+dx),Y(sh(x+dx)+52+Math.abs(dx)*.12),{one:1,tag:"bat",v:"bat",free:1});work(b,"mg",X(x),Y(sh(x)+35),{one:1,v:"bat",free:1,keep:1});};
 const big=(b,X,Y,sh,L)=>{for(const[x,d]of L)work(b,"cas",X(x),Y(sh(x)+d),{one:1,free:1,tag:"big",v:"coast"});};

 // ---------- 1. Japan: Ariake Bay on Kyushu, the rice terraces and the hills behind ----------
 THEMES.m3_japan=Object.assign({},THEMES.ld_normandy,{g:"#566f36",bl:["#64803a","#47632d","#6f7c3e","#4f6e32","#5b6b34"],fld:["#8f8a48","#7a8a44","#6d7f3e"],fr:["#26361c","#33301c"],sea:["#1f4a62","#4f8d90","#3f7480","#cdbf98","#9a8c6c"],sky:"#9aa8a6",woody:.4,rock:["#5a6040","#6f7350","#8a8868"],tr:{pine:.62,oak:.28,bush:.1}});
 {const BX=[440,1010,1610],sh=shore(BX,9,1.2);
 ldef("ld_japan",{bn:["Essex","Ford","De Soto"],lvs:[[1,190,440],[3,240,1010],[2,200,1610]],place:m3_place,nm:1,chest:-150,plan:{1:m3_PLAN[2],2:{...m3_PLAN[2],pw:.75,mines:14}},n:"Invasion of Japan",d:"1 November 1945",th:"m3_japan",band:[.5,.86],ld:"uk",city:1,rule:"bigguns",size:SZ,
  h:"Operation Downfall, the landing that was planned and never made. The beaches of southern Kyushu carried the names of American cars. Concrete bunkers line the sand, two heavy guns stand on the headlands, and rock caves in the hills hold guns that cover the valleys. Behind them lie flooded rice terraces, wooded hills and the airfield at Kanoya. The sea is at the top.",
  mk(b){const m=m2_of(b.M),X=x=>x/b.W,Y=y=>y/b.H;coast(b,"Ariake Bay",sh);
   b.town("Osaki",.5,.5);b.town("Shibushi",X(440),.47,"Kushira");b.town("Takakuma",.36,.74,"Kanoya");b.town("Onejime",.5,.86);b.town("Sueyoshi",.12,.8,"Miyakonojo");
   // the hills: three ridges with ways between them, and the caves dug into their seaward side
   const hill=(P,R,h)=>b.mt(R,P.map(p=>[X(p[0]),Y(p[1])]),{h,one:1});
   hill([[700,560],[770,580],[830,570]],30,.9);hill([[1270,570],[1340,585],[1400,560]],30,.9);hill([[205,640],[270,665],[330,660]],30,1);hill([[930,740],[1010,755],[1080,745]],28,.8);hill([[1690,640],[1740,660]],26,.8);
   for(const[x,y]of[[735,515],[1335,520],[1005,695],[268,606]]){work(b,"cas",X(x),Y(y),{one:1,free:1,v:"cave"});for(const s of[-1,1])work(b,"tui",X(x+s*42),Y(y+6),{one:1,free:1});work(b,"mor",X(x+(x%2?70:-70)),Y(y+20),{one:1,free:1});}
   big(b,X,Y,sh,[[725,84],[1315,84]]);for(const x of[700,755,1290,1345])work(b,"mg",X(x),Y(sh(x)+58),{one:1,free:1});
   for(const[x,y]of[[600,440],[1180,640],[1560,700],[330,850]])aa3(b,x,y);
   paint(b,"strip",X(1480),Y(870),{one:1,w:28,l:230,a:-.06,clr:105});
   for(const[x,y,w,h]of[[600,560,150,90],[1180,430,150,80],[860,440,130,70],[1520,560,150,80],[480,730,180,80],[1180,870,160,80],[700,900,170,90],[180,500,140,70],[1850,520,150,70]])paint(b,"paddy",X(x),Y(y),{one:1,w,h});
   b.wood(32,[[X(620),Y(660)],[X(660),Y(680)]],{k:"pine",one:1});b.wood(34,[[X(1420),Y(655)],[X(1470),Y(665)]],{k:"pine",one:1});b.wood(34,[[X(90),Y(560)],[X(100),Y(720)]],{k:"pine",one:1});b.wood(32,[[X(860),Y(960)],[X(940),Y(985)]],{k:"pine",one:1});b.wood(30,[[X(1180),Y(1000)],[X(1270),Y(985)]],{k:"pine",one:1});for(const[x,y,x1,y1,R]of[[560,350,610,365,20],[840,345,870,360,20],[1180,345,1220,355,20],[1420,340,1460,350,20],[1790,360,1850,380,26],[250,330,290,350,20],[540,820,620,840,28],[1560,980,1660,990,30],[380,990,470,985,30],[1760,820,1800,900,28],[1210,760,1250,770,22]])b.wood(R,[[X(x),Y(y)],[X(x1),Y(y1)]],{k:"pine",one:1});b.scatter(18,12,22,{k:"pine",u0:.05,u1:.5,v0:.45,v1:.98});
   lmk(b,"m3_pagoda",X(1130),Y(520),{one:1,w:16,h:16});lmk(b,"m3_torii",X(1090),Y(545),{one:1,free:1});
   b.label("Kanoya airfield",X(1480),Y(905),"p");b.label("Rice terraces",X(600),Y(612),"w");}});}

 // ---------- 2. The Kanto plain: rice fields, dikes and villages before Tokyo ----------
 def("kanto",{city:1,n:"The Kanto Plain",d:"March 1946",best:"2v2",th:"m3_japan",h:"The battle for the mainland. The widest plain in Japan is a net of flooded rice fields, dikes and villages, and every road through it is a causeway. The Tone river cuts it in two. Bunkers sit in the dikes, guns in the wooded shrine hills, and Tokyo is one day's march behind.",
  mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),m=m2_of(b.M),A=.5-b.ax(225),r=b.river("Tone",30,[[A+.03,-.02],[A-.015,.18],[A+.02,.38],[A-.02,.6],[A+.015,.82],[A,1.02]],{pair:"Edo",amp:10,lam:300,wv:.1});
   cross(b,[r][0],[[A,.24,"wood"],[A,.78,"wood"],[A,.5,"girder"],[A,.08,"ford",2,46],[A,.93,"ford",2,46],[A,.64,"wood",3]]);
   b.town("Tsuchiura",.5,.5);home(b,["Mito","Choshi","Narita","Sawara"],["Funabashi","Ichikawa","Matsudo","Kashiwa"],-.17,385);
   towns(b,[["Ryugasaki",.42,.2,"Noda"],["Sakura",.41,.82,"Nagareyama"],["Ishioka",u(.27),.52,"Kawaguchi",2],["Toride",.34,.07,"Urawa",3],["Chiba",.3,.93,"Omiya",4]]);
   dikes(b,r,9);dikes(b,r+1,9);
   for(const[x,y,w,h]of[[.46,.33,150,90],[.47,.68,150,90],[.36,.36,140,90],[.35,.66,140,90],[.3,.2,150,80],[.29,.8,150,80],[.5,.1,140,70],[.5,.9,140,70]])paint(b,"paddy",x,y,{w,h});
   b.wood(38*s,[[.4,.6],[.43,.62]],{k:"pine"});b.wood(38*s,[[.41,.42],[.44,.4]],{k:"pine"});b.wood(44*s,[[u(.23),.34],[.27,.36]],{k:"pine"});b.wood(40*s,[[u(.22),.68],[.26,.7]],{k:"pine"});b.scatter(6*b.A,14,24,{k:"pine",u0:b.u0,u1:.5});b.scatter(4*b.A,12,18,{k:"oak",u0:b.u0,u1:.5});
   lmk(b,"m3_pagoda",.5-b.ax(98),.5-b.ay(108),{w:16,h:16});lmk(b,"m3_torii",.5-b.ax(98),.5-b.ay(84),{free:1});
   for(const[x,v]of[[404,.3],[404,.7],[404,.5+b.ay(60)],[380,.12],[380,.88]])work(b,"bunker",b.ax(x),v,{v:"log"});for(const[x,v]of[[330,.36],[330,.64]])work(b,"gunbat",b.ax(x),v,{v:"pit"});work(b,"aabat",b.ax(286),.5+b.ay(56),{v:"pit"});
   trench(b,[[b.ax(446),.24],[b.ax(456),.31],[b.ax(444),.38]]);trench(b,[[b.ax(446),.62],[b.ax(456),.69],[b.ax(444),.76]]);
   b.rail([[-.02,.5+b.ay(98)],[.2,.5+b.ay(96)],[.5,.5+b.ay(92)],[.8,.5+b.ay(96)],[1.02,.5+b.ay(98)]]);
   b.label("Tone",A,.3,"r");b.label("Rice fields",.46,.33,"w");}});

 // ---------- 3. Tokyo: moats, burnt districts and the palace ----------
 THEMES.m3_tokyo=Object.assign({},THEMES.rubble,{g:"#6a675a",bl:["#7c7763","#625f50","#87806a","#6b6b58","#77705c"],tr:{pine:.6,oak:.2,bush:.2},wt:["#2f5050","#55787a","#77705c"]});
 def("tokyo",{city:1,n:"Tokyo",d:"1946",best:"2v2",th:"m3_tokyo",rule:"bigguns",h:"The last battle. Fire raids have burnt whole districts to the ground, but the stone moats of the palace still stand, the concrete blocks of the centre are fortresses, and every bridge over the Sumida is covered by a gun. Heavy flak batteries in the city fire at anything they can see.",
  mk(b){const n=b.n,u=x=>Math.max(b.u0,x),m=m2_of(b.M);m.ruin=[235,220];
   const A=.5-b.ax(238),r=b.river("Sumida",26,[[A-.01,-.02],[A+.02,.2],[A-.012,.42],[A+.014,.62],[A-.012,.82],[A+.01,1.02]],{pair:"Outer moat",amp:5,lam:300,wv:.05});
   cross(b,r,[[A,.5-b.ay(34),"girder"],[A,.2,"stone"],[A,.8,"stone"],[A,.36,"stone",2],[A,.66,"stone",2],[A,.08,"stone",3],[A,.93,"stone",4]]);
   b.town("Nihonbashi",.5,.5);home(b,["Honjo","Fukagawa","Mukojima","Koto"],["Shinjuku","Shibuya","Yotsuya","Akasaka"],.17);
   towns(b,[["Asakusa",.4,.2,"Kojimachi"],["Tsukiji",.41,.8,"Azabu"],["Kameido",u(.27),.5,"Aoyama",2],["Ueno",.33,.06,"Ushigome",3],["Shinagawa",.3,.93,"Meguro",4]]);
   for(let x=b.u0+.04;x<.5;x+=b.ax(64))for(let y=.06;y<1;y+=b.ay(70))if(Math.abs(x-A)>b.ax(40))b.urban(x,y,54);
   const R=b.r;for(let c=0;c<5;c++)for(let y=30+((c%2)*22);y<b.H-30;y+=68){if(R()<.24)continue;const x=372+c*74+(R()-.5)*12,yy=y+(R()-.5)*10;if(Math.abs(x/b.W-A)<b.ax(48))continue;if(Math.hypot(x-b.W/2,yy-b.H/2+150)<70||Math.hypot(x-b.W/2,yy-b.H/2-150)<70)continue;const tall=R()<.5,l=34+R()*12,w=20+R()*6;lmk(b,R()<.7?"m2_ruin":"m2_flats",b.ax(x),b.ay(yy),{w:tall?w:l,h:tall?l:w,v:1+(R()*5|0),twin:R()<.55?"m2_ruin":"m2_flats"});}
   for(const x of[430,560])for(let y=.04;y<.96;y+=.23)ditch(b,[[b.ax(x+8),y],[b.ax(x-6),y+.1],[b.ax(x+4),y+.2]],{k:"barr",w:7});
   // the great landmarks stand north and south of the middle: the palace keep and the parliament
   lmk(b,"m3_keep",.5,.5-b.ay(150),{w:46,h:40,twin:"m3_diet",keep:1});
   for(const[x,v]of[[330,.5-b.ay(150)],[300,.5+b.ay(170)]]){work(b,"gunbat",b.ax(x+34),v+b.ay(8),{v:"flak",tag:"big"});work(b,"aabat",b.ax(x-4),v+b.ay(34),{v:"pit"});}
   for(const[x,v]of[[452,.5-b.ay(38)],[452,.22],[452,.8]])work(b,"bunker",b.ax(x),v+b.ay(16),{v:"conc"});work(b,"gunbat",b.ax(400),.5+b.ay(60),{v:"pit"});
   paint(b,"city",1+b.ax(210),.5,{one:1,w:360,h:b.H+500,lm:"tokyo",ls:4});
   b.label("Sumida",A,.3,"r");b.label("Imperial Palace",.5,.5-b.ay(112),"p");b.label("Parliament",.5,.5+b.ay(112),"p");}});

 // ---------- 5. The west coast: San Francisco ----------
 THEMES.m3_dc=Object.assign({},THEMES.spring,{woody:.3,rock:["#59603e","#6e7350","#8a8866"],g:"#6b7a44",bl:["#788a4a","#5f7038","#858a54","#677a40","#7c8048"],tr:{pine:.1,oak:.8,bush:.1}});
 THEMES.m3_calif=Object.assign({},THEMES.ld_dunes,{g:"#867c50",bl:["#a08f5a","#6f7244","#ab9a66","#7c7a4c","#8f7f52"],fld:["#a89a56","#8f8a4a","#7d8446"],fr:["#33401f","#3e3a22"],rock:["#7a6a54","#9a886c","#b8a688"],woody:.13,sea:["#1c4d68","#4b8c98","#397488","#d6c69c","#a69470"],sky:"#a3b0b2",tr:{pine:.55,oak:.25,bush:.2}});
 {const BX=[460,1060,1640],sh=shore(BX,9,.4);
 ldef("ld_westcoast",{bn:["Baker","Ocean","Thornton"],lvs:[[2,200,460],[3,240,1060],[1,190,1640]],place:m3_place,nm:1,chest:750,n:"US West Coast: San Francisco",d:"1943",th:"m3_calif",band:[.5,.86],ld:"uk",city:1,rule:"bigguns",size:SZ,
  h:"What the coast feared after Pearl Harbor. The harbor defenses of San Francisco were among the strongest in the world: heavy guns in open rings, casemates in the cliffs and lookout towers on every hill. Sand dunes, cypress woods and open hills lie behind the beach. The ocean is at the top.",
  mk(b){const m=m2_of(b.M),X=x=>x/b.W,Y=y=>y/b.H;coast(b,"Pacific Ocean",sh);
   b.town("Fleishhacker",.5,.5);b.town("Presidio",X(460),.47,"Daly City");b.town("Mission District",.35,.73,"San Bruno");b.town("Oakland Road",.5,.86);b.town("Fort Mason",.11,.8,"San Mateo");
   const hill=(P,R,h)=>b.mt(R,P.map(p=>[X(p[0]),Y(p[1])]),{h,one:1});hill([[830,660],[890,680],[950,665]],30,1.1);hill([[1230,690],[1300,680]],30,1);hill([[230,620],[290,640]],28,.8);hill([[1560,650],[1640,665],[1710,650]],28,.9);b.label("Twin Peaks",X(890),Y(672),"m");b.label("San Bruno Mountain",X(1640),Y(660),"m");
   batt(b,1350,sh,X,Y);m.lowc=[1260,1440];b.mt(14,[[X(1290),Y(sh(1290)+8)],[X(1330),Y(sh(1330)+9)],[X(1370),Y(sh(1370)+9)],[X(1410),Y(sh(1410)+8)]],{h:.22,one:1});b.label("Fort Funston",X(1350),Y(sh(1350)+98),"p");
   big(b,X,Y,sh,[[720,100],[790,104]]);for(const x of[690,820])work(b,"mg",X(x),Y(sh(x)+60),{one:1,free:1});b.label("Battery Lowell Chamberlin",X(755),Y(sh(755)+140),"p");
   for(const[x,y]of[[620,470],[1250,500],[1520,560],[420,850]])aa3(b,x,y);
   for(const[x,d]of[[610,120],[900,130],[1220,130],[1500,120]])lmk(b,"m3_fctower",X(x),Y(sh(x)+d),{one:1,w:10,h:10});
   b.wood(34,[[X(620),Y(600)],[X(700),Y(610)]],{k:"pine",one:1});b.label("Golden Gate Park",X(660),Y(585),"w");b.wood(32,[[X(120),Y(500)],[X(110),Y(620)]],{k:"pine",one:1});b.wood(32,[[X(1880),Y(500)],[X(1900),Y(600)]],{k:"pine",one:1});b.wood(34,[[X(560),Y(960)],[X(680),Y(980)]],{k:"oak",one:1});b.wood(34,[[X(1300),Y(950)],[X(1420),Y(975)]],{k:"oak",one:1});for(const[x,y,x1,y1,R]of[[580,345,620,355,18],[880,350,915,365,18],[1460,360,1500,375,20],[1880,340,1930,360,22],[260,360,300,380,20],[380,680,440,700,26],[1080,800,1120,830,22],[1700,820,1780,860,28],[640,780,680,800,20]])b.wood(R,[[X(x),Y(y)],[X(x1),Y(y1)]],{k:"pine",one:1});b.scatter(26,10,18,{k:"oak",u0:.04,u1:.5,v0:.45,v1:.98});
   }});}

 // ---------- 6. The east coast: the Jersey shore ----------
 THEMES.m3_jersey=Object.assign({},THEMES.ld_dunes,{g:"#5f7038",bl:["#6d7f3e","#526530","#7a7f46","#5a6c34","#747640"],fld:["#8d8a48","#7a8a40","#a2944e"],fr:["#2c3a1c","#38331c"],sea:["#24485a","#52808a","#416c7c","#d9caa2","#ad9c76"],sky:"#9dabb0",tr:{pine:.6,oak:.3,bush:.1}});
 {const BX=[450,1050,1650],sh=shore(BX,7,1.9);
 ldef("ld_eastcoast",{bn:["Long Branch","Asbury Park","Manasquan"],lvs:[[1,190,450],[3,240,1050],[2,200,1650]],place:m3_place,nm:1,chest:200,n:"US East Coast: New Jersey",d:"1944",th:"m3_jersey",band:[.5,.86],ld:"uk",city:1,rule:"bigguns",size:SZ,hqE:[1850,770],
  h:"The shortest way to New York and Washington leads over the Jersey shore. The boardwalk and its pier stand empty, concrete towers watch the sea, and the guns of Fort Hancock shell the beaches until they are taken. Farms and pine woods lie behind the sand, and the great air base at Lakehurst, headquarters of the defence, is ringed with forts. The ocean is at the top.",
  mk(b){const m=m2_of(b.M),X=x=>x/b.W,Y=y=>y/b.H;coast(b,"Atlantic Ocean",sh);
   b.town("Neptune",.5,.52);b.town("Red Bank",X(545),.45,"Point Pleasant");b.town("Freehold",.36,.75,"Lakewood");b.town("Farmingdale",.5,.86);b.town("Matawan",.11,.8,"Toms River");
   // a slow river with its bridges
   const r=b.river("Shark River",17,[[X(1330),Y(sh(1330)-10)],[X(1340),Y(330)],[X(1300),Y(450)],[X(1345),Y(570)],[X(1310),Y(690)],[X(1350),Y(800)]],{one:1,amp:8,lam:200});
   for(const[y,k]of[[430,"girder"],[560,"wood"],[690,"wood"]])b.cross(r,X(1320),Y(y),k,{});
   batt(b,730,sh,X,Y);m.lowc=[640,820];b.mt(14,[[X(670),Y(sh(670)+8)],[X(710),Y(sh(710)+9)],[X(750),Y(sh(750)+9)],[X(790),Y(sh(790)+8)]],{h:.2,one:1});b.label("Fort Hancock",X(730),Y(sh(730)+98),"p");
   big(b,X,Y,sh,[[1395,100],[1462,104]]);for(const x of[1372,1428])work(b,"mg",X(x),Y(sh(x)+60),{one:1,free:1});
   for(const[x,y]of[[620,480],[1210,640],[380,860]])aa3(b,x,y);
   for(const[x,d]of[[600,118],[880,128],[1240,128],[1800,96]])lmk(b,"m3_fctower",X(x),Y(sh(x)+d),{one:1,w:10,h:10});
// Lakehurst: the runway runs north and south, the headquarters stands square to it on the open field in the middle. Hangars along the
   // runway, barracks and stores round the edge, forts and flak outside
   {const RX=1640,HX=1850,HY=770,L=(k,x,y,w,h,a=0,o={})=>lmk(b,k,X(x),Y(y),{one:1,keep:1,w,h,a,...o});
    paint(b,"strip",X(RX),Y(HY),{one:1,w:30,l:400,a:Math.PI/2,clr:70});paint(b,"apron",X((RX+HX)/2),Y(HY),{one:1,w:HX-RX,h:26});paint(b,"yard4",X(1800),Y(HY),{one:1,w:470,h:500,clr:345});
    for(const y of[650,HY,890])L("m3_hangar",RX-62,y,64,36);
    for(let i=0;i<6;i++){L(i===2?"m4_store":"m4_barrack",1712+i*56,HY-222,44,20,0,{v:i});L(i===3?"m4_store":"m4_barrack",1712+i*56,HY+222,44,20,0,{v:i+3});}for(const y of[HY-110,HY,HY+110])L("m4_barrack",2052,y,20,44,0,{v:1});
    L("m4_tower",RX+36,HY-150,14,14);L("m4_tank",RX+40,HY+158,16,16);L("m4_tank",RX+62,HY+158,16,16);
    // the ring: forts of concrete at the corners and the gates, with trenches between
    const W1=1520,N1=HY-282,S1=HY+282;for(const[x,y,a]of[[W1,HY-150,Math.PI],[W1,HY,Math.PI],[W1,HY+150,Math.PI],[1690,N1,-Math.PI/2],[1860,N1,-Math.PI/2],[1700,S1-14,Math.PI/2],[1870,S1-14,Math.PI/2]])work(b,"mg",X(x),Y(y),{one:1,free:1,keep:1,a});
    for(const[x,y,a]of[[W1+14,HY-226,Math.PI*1.25],[W1+14,HY+226,Math.PI*.75],[2010,N1+6,-Math.PI/2]])work(b,"cas",X(x),Y(y),{one:1,free:1,keep:1,a});for(const[x,y]of[[W1+22,HY-76],[W1+22,HY+76],[1775,N1+4],[1785,S1-18]])work(b,"tui",X(x),Y(y),{one:1,free:1,keep:1});
    for(const[P]of[[[[W1+26,HY-200],[W1+18,HY-120],[W1+28,HY-40]]],[[[W1+28,HY+40],[W1+18,HY+120],[W1+26,HY+200]]],[[[1610,N1+16],[1700,N1+24],[1780,N1+16],[1870,N1+24],[1960,N1+18]]]])trench(b,P.map(p=>[X(p[0]),Y(p[1])]),{one:1});
    aa3(b,1450,HY-120);aa3(b,1450,HY+130);b.label("Lakehurst Air Base",X(HX),Y(HY-250),"p");}
   for(const[P]of[[[[560,600],[640,620]]],[[[900,730],[980,745]]],[[[110,520],[120,640]]],[[[1990,330],[2040,380]]],[[[760,930],[860,960]]],[[[1180,960],[1270,980]]]])b.wood(33,P.map(p=>[X(p[0]),Y(p[1])]),{k:"pine",one:1});for(const[x,y,x1,y1,R]of[[560,350,600,365,20],[1240,360,1270,370,16],[1560,345,1610,360,18],[250,340,300,360,22],[1860,330,1920,350,22],[620,880,700,900,28],[880,560,930,580,20],[400,620,470,640,26]])b.wood(R,[[X(x),Y(y)],[X(x1),Y(y1)]],{k:(x>>3)%2?"oak":"pine",one:1});b.scatter(18,11,20,{k:"oak",u0:.05,u1:.5,v0:.46,v1:.98});b.hedge([[.3,.9],[.38,.88]]);
   m.pt.push({k:"pier",x:1050,y:0});}});}

}
// where they are fought: landings by the region that is attacked from the sea, the others on land
Object.assign(LD_OWN,{Japan:"ld_japan","Southern Japan":"ld_japan","Hong Kong":"ld_hongkong","Western United States":"ld_westcoast","Eastern United States":"ld_eastcoast"});
const m3_WMAP={Japan:"kanto",Tokyo:"tokyo",Washington:"washington"};
