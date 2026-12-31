"use strict";
// Three general coasts for regions without a map of their own: Britain, eastern Europe, the far north. The names on the map (sea, beaches, towns)
// follow the region that is attacked. After them: the closer 1v1 cut of the big city maps. Loaded after mapdata5.js. Every new global name starts with m6_.
{const{lmk,paint,work,coast,ldef,trench,ditch}=m2_H,SZ=[2100,1090,2],SS={1:SZ,2:SZ,3:SZ,4:SZ},
 shore=(BX,a,p,HL=[])=>x=>212+a*Math.sin(x*.0102+p)+5*Math.sin(x*.027+p)+BX.reduce((t,q)=>t+8*Math.exp(-Math.pow((x-q)/105,2)),0)-HL.reduce((t,[q,h,w])=>t+h*Math.exp(-Math.pow((x-q)/w,2)),0),
 aa3=(b,x,y)=>{for(const[dx,dy]of[[0,-24],[-30,18],[30,18]])work(b,"aabat",(x+dx)/b.W,(y+dy)/b.H,{one:1,v:"pit",free:1,keep:1});},
 big=(b,sh,L)=>{for(const[x,d]of L)work(b,"cas",x/b.W,(sh(x)+d)/b.H,{one:1,free:1,tag:"big",v:"coast"});},
 kit=b=>{const X=x=>x/b.W,Y=y=>y/b.H;return{X,Y,hill:(P,R,h)=>b.mt(R,P.map(p=>[X(p[0]),Y(p[1])]),{h,one:1}),wood:(k,L)=>{for(const[x,y,x1,y1,R]of L)b.wood(R,[[X(x),Y(y)],[X(x1),Y(y1)]],{k,one:1});},hedge:L=>{for(const P of L)b.hedge(P.map(p=>[X(p[0]),Y(p[1])]),{one:1});}};};

 // ---------- Britain: chalk cliffs, the Downs, hedged fields ----------
 THEMES.m6_brit=Object.assign({},THEMES.ld_normandy,{chalk:1,g:"#5f7a3c",bl:["#6f8a42","#547034","#7c8c4a","#5f7a3a","#738243"],fld:["#a59a52","#7f9444","#8f8a48"],sea:["#2b5064","#6d9a98","#4e7c80","#c4b088","#96835f"],rock:["#5d7038","#8f9460","#dcd8c6"],woody:.25,tr:{pine:.06,oak:.84,bush:.1}});
 {const BX=[440,1050,1650],sh=shore(BX,7,.6,[[745,16,90],[1350,16,90]]);
 ldef("ld_britain",{bn:["Hythe","Pevensey Bay","Brighton"],lvs:[[1,190,440],[3,240,1050],[2,200,1650]],place:m3_place,nm:1,chest:200,n:"Britain: the South Coast",d:"September 1940",th:"m6_brit",band:[.5,.86],ld:"uk",city:1,rule:"bigguns",size:SS,
  h:"Operation Sea Lion. Between the white cliffs lie three beaches, each blocked with steel, wire and pillboxes. Old Martello towers stand next to new concrete, the tall masts of the radar station watch the sky, and coast guns on the headlands reach both beaches beside them. Behind are the open Downs and a net of hedged fields. The sea is at the top.",
  mk(b){const m=m2_of(b.M),{X,Y,hill,wood,hedge}=kit(b);coast(b,"English Channel",sh);
   b.town("Hastings",.5,.47);b.town("Folkestone",X(500),.45,"Worthing");b.town("Ashford",.36,.7,"Lewes");b.town("Tunbridge Wells",.5,.84);b.town("Rye",.11,.72,"Horsham");
   // the white cliffs: a low wall of chalk along both headlands, the coast guns on the grass behind
   m.lowc=[640,850];for(const c of[745,1350])b.mt(14,[-105,-70,-35,0,35,70,105].map(d=>[X(c+d),Y(sh(c+d)+9)]),{h:.24,one:1});
   big(b,sh,[[715,100],[780,100],[1320,100],[1385,100]]);for(const x of[690,748,1296,1352])work(b,"mg",X(x),Y(sh(x)+60),{one:1,free:1});b.label("White Cliffs",X(745),Y(sh(745)-26),"p");
   for(const[x,d]of[[590,104],[880,100],[1215,100],[1505,104]])lmk(b,"m6_martello",X(x),Y(sh(x)+d),{one:1,w:14,h:14});lmk(b,"m6_light",X(1350),Y(sh(1350)+48),{one:1,w:9,h:9,keep:1});
   hill([[250,560],[330,585],[410,570]],28,.7);hill([[800,600],[880,625],[950,610]],30,.8);hill([[1330,640],[1420,655]],28,.7);hill([[1760,540],[1840,560]],26,.7);b.label("The Downs",X(880),Y(575),"m");
   for(const x of[1165,1200,1235])lmk(b,"m6_radar",X(x),Y(540),{one:1,w:10,h:10,keep:1});b.label("Radar station",X(1200),Y(575),"p");
   for(const[x,y]of[[620,480],[1210,455],[400,860]])aa3(b,x,y);
   paint(b,"strip",X(1500),Y(840),{one:1,w:28,l:220,a:.1,clr:100});lmk(b,"m3_hangar",X(1500),Y(790),{one:1,w:52,h:30,a:.1,keep:1});b.label("Fighter field",X(1500),Y(880),"p");
   trench(b,[[X(940),Y(478)],[X(990),Y(490)],[X(1050),Y(480)]],{one:1});
   hedge([[[180,470],[330,480]],[[560,560],[700,575]],[[560,640],[720,650]],[[650,575],[655,645]],[[980,680],[1130,690]],[[300,780],[470,790]],[[560,760],[640,860]],[[1560,480],[1700,475]],[[1500,600],[1680,590]],[[1600,600],[1610,700]],[[1200,900],[1330,910]],[[760,900],[900,915]],[[1780,680],[1950,690]],[[1720,900],[1860,910]]]);
   wood("oak",[[90,470,100,560,30],[600,350,625,360,16],[1190,720,1260,735,28],[520,930,640,950,30],[1010,1010,1130,1020,26],[1960,420,1980,520,30],[1700,790,1760,800,24],[230,960,330,980,28],[1420,980,1540,990,28],[960,740,1000,760,20]]);b.scatter(18,10,18,{k:"oak",u0:.05,u1:.5,v0:.46,v1:.98});}});}

 // ---------- eastern Europe: low clay banks, wheat, birch woods, a slow river ----------
 THEMES.m6_east=Object.assign({},THEMES.ld_dunes,{g:"#76803f",bl:["#87904a","#66753a","#969050","#717c40","#8a864a"],fld:["#b8a04e","#c0a95a","#8f8c46"],sea:["#28475a","#5a848a","#44707c","#cbbb90","#a08f68"],rock:["#6d6f42","#8a7f52","#b09a6c"],woody:.3,sky:"#a0a9aa",tr:{pine:.45,oak:.45,bush:.1}});
 {const BX=[450,1050,1640],sh=shore(BX,9,2.4);
 ldef("ld_east",{bn:["Zatoka","Luzanovka","Koblevo"],lvs:[[2,200,450],[3,240,1050],[1,190,1640]],place:m3_place,nm:1,chest:200,n:"Eastern Europe",d:"1943",th:"m6_east",band:[.5,.86],ld:"su",city:1,rule:"bigguns",size:SS,
  h:"A long flat coast under a wide sky. Low clay banks stand behind the sand, with bunkers in front of them and tank turrets dug into the ground. Behind the beaches lie wheat fields and birch woods, wooden villages round an onion-domed church, and a slow river with few bridges. Trenches and anti-tank ditches cut across the open ground. The sea is at the top.",
  mk(b){const m=m2_of(b.M),{X,Y,hill,wood}=kit(b);coast(b,"Black Sea",sh);
   b.town("Ovidiopol",.5,.47);b.town("Dachnoye",X(480),.46,"Fontanka");b.town("Belyayevka",.36,.72,"Berezovka");b.town("Razdelnaya",.5,.85);b.town("Akkerman",.11,.76,"Ochakov");
   const r=b.river("Dniester",24,[[X(745),Y(sh(745)-10)],[X(752),Y(330)],[X(720),Y(450)],[X(765),Y(580)],[X(735),Y(710)],[X(770),Y(830)],[X(750),Y(960)],[X(765),Y(1110)]],{one:1,amp:8,lam:230});
   for(const[y,k]of[[415,"wood"],[560,"girder"],[700,"wood"],[850,"stone"],[980,"wood"]])b.cross(r,X(745),Y(y),k,{});
   // clay banks behind the beaches, guns on the point between the middle and the east
   hill([[1255,sh(1255)+14],[1300,sh(1300)+14],[1345,sh(1345)+14],[1390,sh(1390)+14],[1435,sh(1435)+14]],13,.2);m.lowc=[1240,1450];big(b,sh,[[1315,104],[1385,104],[640,104]]);for(const x of[1290,1350,1410,618])work(b,"mg",X(x),Y(sh(x)+62),{one:1,free:1});
   hill([[250,590],[330,600]],24,.5);hill([[1500,640],[1590,655]],26,.55);
   ditch(b,[[X(860),Y(560)],[X(930),Y(572)],[X(990),Y(562)]],{one:1});ditch(b,[[X(1110),Y(562)],[X(1180),Y(574)],[X(1250),Y(560)]],{one:1});
   trench(b,[[X(880),Y(590)],[X(950),Y(602)],[X(1020),Y(592)]],{one:1});trench(b,[[X(1080),Y(592)],[X(1150),Y(604)],[X(1220),Y(592)]],{one:1});for(const[x,y]of[[950,625],[1150,625],[340,540],[1700,560]])work(b,"tui",X(x),Y(y),{one:1,free:1});
   for(const[x,y]of[[620,500],[1230,470],[1480,800]])aa3(b,x,y);
   lmk(b,"m2_church",X(1165),Y(700),{one:1,w:20,h:14,a:.3});for(const[x,y]of[[590,620],[1420,560],[350,880],[1850,640]])lmk(b,"m6_mill",X(x),Y(y),{one:1,w:9,h:9});
   b.rail([[-.02,Y(1000)],[.2,Y(985)],[.5,Y(975)],[.8,Y(985)],[1.02,Y(1000)]]);
   for(const[x,y,w,h]of[[250,470,150,70],[900,720,150,80],[1330,760,160,90],[1600,480,150,70],[1740,860,170,80],[560,790,150,80],[230,860,150,80]])paint(b,"wheat",X(x),Y(y),{one:1,w,h});
   wood("oak",[[90,430,100,540,30],[560,350,585,360,16],[1530,360,1550,370,16],[880,840,950,860,28],[1180,860,1260,880,28],[1960,460,1985,560,32],[560,900,620,915,24],[420,650,470,660,22]]);wood("pine",[[1580,960,1700,1000,30],[180,1040,330,1050,28],[1900,1000,1990,1030,30]]);b.scatter(14,10,18,{k:"oak",u0:.05,u1:.5,v0:.46,v1:.98});}});}

 // ---------- the north: fjord, bare mountains with snow on top, wooden villages ----------
 THEMES.m6_nord=Object.assign({},THEMES.ld_normandy,{g:"#5d6d44",bl:["#6b7a4c","#4f6040","#79805a","#5a6a4a","#6f7050"],fld:null,sea:["#173c50","#3f7280","#2c5a6a","#a9a78e","#7f7d68"],rock:["#55604a","#777a72","#f0f3f4"],sky:"#a4b0b8",woody:.18,tr:{pine:.8,oak:.12,bush:.08}});
 {const BX=[430,1030,1660],sh=shore(BX,6,1.1,[[715,34,70],[1500,26,60]]);
 ldef("ld_norway",{bn:["Steinvik","Bjerkvik","Oyjord"],lvs:[[1,190,430],[3,230,1030],[2,200,1660]],place:m3_place,nm:1,chest:950,n:"Norway",d:"1940",th:"m6_nord",band:[.5,.86],ld:"at",city:1,rule:"bigguns",size:SS,
  h:"Mountains that fall straight into the sea. Only three short beaches lie between the rocks, and a deep fjord cuts the land in two behind them. Coast guns sit in the headlands, bunkers close the valleys, and the few roads run through narrow gaps from village to village. Who holds the gaps holds the coast. The sea is at the top.",
  mk(b){const m=m2_of(b.M),{X,Y,hill,wood}=kit(b);coast(b,"Norwegian Sea",sh);
   b.town("Elvegard",.5,.5);b.town("Skogly",X(440),.46,"Seines");b.town("Hartvikvann",.35,.76,"Bogen");b.town("Bardufoss",.5,.86);b.town("Lillevik",.11,.72,"Beisfjord");
   const f=b.river("Fjord",62,[[X(1370),Y(sh(1370)-30)],[X(1375),Y(300)],[X(1345),Y(400)],[X(1370),Y(510)],[X(1335),Y(620)],[X(1345),Y(700)]],{one:1,amp:4,lam:260,wv:.12});{const L=b.M.rv[f].p,n=L.length;L.forEach((p,i)=>p[2]=Math.round(p[2]*(1.15-.75*Math.pow(i/n,2))));}
   b.cross(f,X(1360),Y(455),"girder",{w:26});b.cross(f,X(1340),Y(640),"stone",{w:26});
   // walls of rock with gaps for the roads
   hill([[690,330],[715,380],[730,440]],38,1.5);hill([[640,600],[720,620],[800,600]],40,1.7);hill([[230,570],[300,600],[350,590]],36,1.4);hill([[1130,640],[1200,660],[1250,640]],34,1.4);hill([[1480,340],[1500,400],[1490,460]],36,1.5);hill([[1500,620],[1580,640],[1660,620]],38,1.6);hill([[930,790],[960,860],[940,910]],32,1.3);hill([[1880,560],[1940,620],[1930,690]],36,1.5);hill([[470,860],[540,900],[600,880]],34,1.4);hill([[1420,880],[1500,920],[1570,900]],34,1.4);hill([[90,440],[80,520]],34,1.3);hill([[1250,470],[1262,520]],22,.9);
   big(b,sh,[[640,100],[800,100],[1290,104]]);for(const x of[618,822,1268])work(b,"mg",X(x),Y(sh(x)+62),{one:1,free:1});for(const[x,y]of[[868,600],[1070,650],[430,570],[1745,600]]){work(b,"cas",X(x),Y(y),{one:1,free:1,v:"cave"});work(b,"tui",X(x+40),Y(y+10),{one:1,free:1});}
   for(const[x,y]of[[560,470],[1170,540],[1620,800]])aa3(b,x,y);
   lmk(b,"m6_stave",X(1160),Y(780),{one:1,w:14,h:18});lmk(b,"m6_light",X(715),Y(sh(715)+30),{one:1,w:9,h:9,keep:1});for(const[x,d,a]of[[250,-70,.4],[880,-100,2.2],[1240,-90,-.3],[1850,-80,.8]])lmk(b,"m6_boat",X(x),Y(sh(x)+d),{one:1,free:1,a});
   paint(b,"strip",X(780),Y(985),{one:1,w:26,l:220,a:-.04,clr:95});b.label("Airfield",X(780),Y(1022),"p");
   wood("pine",[[190,440,205,480,24],[560,560,580,570,20],[880,690,930,700,24],[1040,760,1080,770,18],[300,700,380,720,28],[1700,700,1780,720,28],[1240,770,1330,790,28],[640,720,720,740,30],[1080,1000,1180,1010,28],[260,960,360,980,30],[1660,980,1780,1000,30],[1960,840,1990,920,30],[1500,540,1540,550,20],[960,560,980,570,16]]);b.scatter(22,10,20,{k:"pine",u0:.05,u1:.5,v0:.46,v1:.98});}});}
}
Object.assign(LD_OWN,{Britain:"ld_britain",Scotland:"ld_britain",Wales:"ld_britain",Ireland:"ld_britain",Norway:"ld_norway",Sweden:"ld_norway",Iceland:"ld_norway",Greenland:"ld_norway",Alaska:"ld_norway"});
for(const n of["West Poland","East Poland","Baltic States","Finland","Leningrad","Northwest Russia","Archangel","South Ukraine","Sevastopol","North Caucasus","South Caucasus","Romania","Bulgaria","Western Siberia","Central Siberia","Eastern Siberia","Soviet Far East","Yakutia","Kazakhstan"])LD_OWN[n]="ld_east";
// the names: sea | three beaches (in the order of bn) | towns (middle front, two front, two behind, middle back, two outer)
const m6_NM={
 Scotland:"North Sea|Lunan Bay,St Andrews,Gullane|Arbroath,Montrose,North Berwick,Forfar,Cupar,Perth,Stonehaven,Haddington",
 Wales:"Irish Sea|Rhyl,Barmouth,Aberavon|Harlech,Colwyn Bay,Swansea,Denbigh,Neath,Brecon,Conwy,Carmarthen",
 Ireland:"Irish Sea|Brittas Bay,Curracloe,Tramore|Arklow,Wicklow,Dungarvan,Naas,Kilkenny,Carlow,Bray,Clonmel",
 Sweden:"Baltic Sea|Tylosand,Ystad,Ahus|Simrishamn,Trelleborg,Karlshamn,Lund,Hassleholm,Vaxjo,Landskrona,Ronneby",
 Iceland:"North Atlantic|Sandvik,Vik,Hofn|Selfoss,Keflavik,Djupivogur,Hafnarfjordur,Hella,Reykholt,Akranes,Egilsstadir",
 Greenland:"Davis Strait|Narsaq,Nuuk,Sisimiut|Kapisillit,Paamiut,Maniitsoq,Narsarsuaq,Kangaamiut,Kangerlussuaq,Qaqortoq,Aasiaat",
 Alaska:"Gulf of Alaska|Kodiak,Seward,Cordova|Whittier,Homer,Valdez,Kenai,Chitina,Anchorage,Seldovia,Yakutat",
 "West Poland":"Baltic Sea|Kolberg,Leba,Hel|Stolp,Koslin,Gdynia,Belgard,Lauenburg,Konitz,Stettin,Danzig",
 "East Poland":"Baltic Sea|Krynica,Frombork,Palmnicken|Elbing,Stegna,Pillau,Marienburg,Insterburg,Allenstein,Tczew,Tilsit",
 "Baltic States":"Baltic Sea|Palanga,Liepaja,Ventspils|Saldus,Memel,Talsi,Siauliai,Jelgava,Riga,Kretinga,Parnu",
 Finland:"Gulf of Finland|Hanko,Porkkala,Kotka|Lohja,Ekenas,Porvoo,Salo,Lahti,Riihimaki,Turku,Viipuri",
 Leningrad:"Gulf of Finland|Koporye,Peterhof,Strelna|Lomonosov,Kingisepp,Pushkin,Volosovo,Tosno,Gatchina,Narva,Kolpino",
 "Northwest Russia":"Barents Sea|Liinahamari,Pechenga,Teriberka|Murmansk,Titovka,Kola,Kandalaksha,Apatity,Kem,Nikel,Umba",
 Archangel:"White Sea|Severodvinsk,Yagry,Mudyug|Archangel,Onega,Pinega,Plesetsk,Kholmogory,Yemetsk,Belomorsk,Mezen",
 Sevastopol:"Black Sea|Yevpatoria,Kacha,Balaklava|Bakhchisaray,Saki,Yalta,Simferopol,Alushta,Dzhankoy,Chernomorskoye,Feodosia",
 "North Caucasus":"Black Sea|Anapa,Ozereyka,Gelendzhik|Novorossiysk,Temryuk,Tuapse,Krymskaya,Maykop,Krasnodar,Taman,Armavir",
 "South Caucasus":"Black Sea|Sukhumi,Poti,Batumi|Zugdidi,Ochamchira,Kobuleti,Senaki,Ozurgeti,Kutaisi,Gagra,Tiflis",
 Romania:"Black Sea|Mamaia,Eforie,Mangalia|Constanta,Navodari,Techirghiol,Medgidia,Cobadin,Cernavoda,Tulcea,Calarasi",
 Bulgaria:"Black Sea|Balchik,Varna,Burgas|Provadia,Kavarna,Pomorie,Dobrich,Aytos,Shumen,Shabla,Sozopol",
 "Western Siberia":"Kara Sea|Amderma,Yamal,Dikson|Salekhard,Vorkuta,Nadym,Labytnangi,Urengoy,Surgut,Khalmer-Yu,Igarka",
 "Central Siberia":"Kara Sea|Dikson,Sterlegov,Taymyr|Dudinka,Golchikha,Khatanga,Norilsk,Volochanka,Igarka,Karaul,Turukhansk",
 "Eastern Siberia":"Bering Sea|Anadyr,Uelkal,Lavrentiya|Markovo,Beringovsky,Egvekinot,Pevek,Iultin,Omolon,Tilichiki,Uelen",
 "Soviet Far East":"Sea of Japan|Nakhodka,Ussuri Bay,Slavyanka|Vladivostok,Partizansk,Khasan,Artyom,Razdolnoye,Ussuriysk,Olga,Khanka",
 Yakutia:"Laptev Sea|Tiksi,Bykovsky,Nizhneyansk|Kyusyur,Siktyakh,Kazachye,Zhigansk,Batagay,Verkhoyansk,Olenyok,Chokurdakh",
 Kazakhstan:"Caspian Sea|Aktau,Bautino,Atyrau|Shetpe,Fort Shevchenko,Kulsary,Zhanaozen,Makat,Beyneu,Kuryk,Dossor"},
 m6_T={ld_britain:"English Channel|Hythe,Pevensey Bay,Brighton|Hastings,Folkestone,Worthing,Ashford,Lewes,Tunbridge Wells,Rye,Horsham",ld_east:"Black Sea|Zatoka,Luzanovka,Koblevo|Ovidiopol,Dachnoye,Fontanka,Belyayevka,Berezovka,Razdelnaya,Akkerman,Ochakov",ld_norway:"Norwegian Sea|Steinvik,Bjerkvik,Oyjord|Elvegard,Skogly,Seines,Hartvikvann,Bogen,Bardufoss,Lillevik,Beisfjord"},
 // what stands on the map only in its own country
 m6_LB={"White Cliffs":"Britain","The Downs":"Britain","Dniester":"South Ukraine"};
function m6_names(g,rg){const A=m6_T[g.M.id],B=m6_NM[rg];if(!A||!rg)return;const L=g.M.lb;for(const l of L)if(m6_LB[l.t]&&m6_LB[l.t]!==rg)l.t="";g.M.lb=L.filter(l=>l.t);for(const r of g.M.rv)if(m6_LB[r.n]&&m6_LB[r.n]!==rg)r.n="River";
 if(!B)return;const f=s=>s.split("|").flatMap(q=>q.split(",")),a=f(A),z=f(B),R=n=>{const i=a.indexOf(n);return i<0?n:z[i];};for(const c of g.cities)c.n=R(c.n);for(const l of g.M.lb)l.t=R(l.t);for(const s of g.M.sea||[])s.n=R(s.n);for(const q of g.ld.beaches)q.n=R(q.n);}
{const ng=newGame;newGame=function(o){const g=ng(o);if(o.ld&&o.ld.rg&&g&&g.ld)m6_names(g,o.ld.rg);return g;};}

// ---------- the 1v1 cut: a frame [x, y, w, h] in the full map, the towns that stay, headquarters of their own ----------
Object.assign(MAPS.washington,{crop:{1:{f:[170,130,1470,1160],t:["McLean","Rosslyn","Alexandria","Georgetown","Columbia Heights","Capitol Hill","Anacostia"],hq:{p:[[290,830]],e:[[1450,338]]}}}});
Object.assign(MAPS.hongkong,{crop:{1:{f:[290,205,1150,1490],t:["Sham Shui Po","Tsim Sha Tsui","Sai Kung","Lei Yue Mun","Central","North Point","Shau Kei Wan","Aberdeen"],hq:{p:[[745,385]],e:[[938,1466]]}}}});
Object.assign(MAPS.london,{crop:{1:{f:[430,70,1270,1400],t:["Wimbledon","Croydon","Bromley","Lewisham","Hammersmith","Camden","Stratford"],hq:{p:[[1240,1365]],e:[[960,215]]}}}});
Object.assign(MAPS.rome,{crop:{1:{f:[110,50,1590,1130],t:["Prati","Trastevere","Testaccio","Monti","Monte Sacro","Tor Sapienza","Cinecitta","Ciampino"],hq:{p:[[1580,690]],e:[[215,160]]}}}});
for(const id of["washington","hongkong","london","rome"]){const D=MAPS[id];D.full=D.size[2];D.size={...D.size,1:[D.crop[1].f[2],D.crop[1].f[3],2]};}
{const mm=mapMake;mapMake=function(id,size){const D=MAPS[id],C=D&&D.crop&&D.crop[size];if(!C)return mm(id,size);
  const w0=W,h0=H,[X0,Y0,CW,CH]=C.f;let q;m4_CUT=C;[W,H]=D.full;try{q=mm(id,size);}finally{W=w0;H=h0;m4_CUT=null;}
  const M=q.M,m=M.m2,HQ=[...C.hq.p,...C.hq.e],r1=v=>Math.round(v*10)/10,mv=p=>{p[0]=r1(p[0]-X0);p[1]=r1(p[1]-Y0);return p;},mo=o=>{o.x=r1(o.x-X0);o.y=r1(o.y-Y0);return o;},inn=(o,d)=>o.x>-d&&o.y>-d&&o.x<CW+d&&o.y<CH+d,at=C.hq.p[0];
  // no works on top of the attacker's new spot
  m.wk=m.wk.filter(w=>Math.hypot(w.x-at[0],w.y-at[1])>235);m.tr=m.tr.filter(t=>!t.p.some(p=>Math.hypot(p[0]-at[0],p[1]-at[1])<200));m.dt=(m.dt||[]).filter(t=>!t.p.some(p=>Math.hypot(p[0]-at[0],p[1]-at[1])<200));
  m.lm=m.lm.filter(l=>!l.sol||!HQ.some(h=>Math.hypot(l.x-h[0],l.y-h[1])<150));m.sol=m.sol.filter(l=>!HQ.some(h=>Math.hypot(l.x-h[0],l.y-h[1])<150));
  for(const R of[...M.rv,...M.sea]){R.p.forEach(mv);const i=R.p.findIndex(p=>p[0]>-160&&p[1]>-160&&p[0]<CW+160&&p[1]<CH+160);let j=R.p.length-1;while(j>i&&!(R.p[j][0]>-160&&R.p[j][1]>-160&&R.p[j][0]<CW+160&&R.p[j][1]<CH+160))j--;R.p=i<0?[]:R.p.slice(i,j+1);}M.rv=M.rv.filter(R=>R.p.length>8);
  M.cx=M.cx.map(mo).filter(c=>inn(c,-46));M.mt=M.mt.map(mv).filter(p=>p[0]>-p[2]&&p[1]>-p[2]&&p[0]<CW+p[2]&&p[1]<CH+p[2]);M.hg.forEach(h=>h.forEach(mv));M.ur.forEach(mv);M.rl.forEach(h=>h.forEach(mv));M.lb=M.lb.map(mo).filter(l=>inn(l,-30));
  for(const k of["lm","sol","pt","wk"])m[k]=(m[k]||[]).map(mo).filter(o=>inn(o,o.sol||k==="sol"?-Math.max(o.w||0,o.h||0)*.5-4:k==="pt"?60:-20));for(const k of["tr","dt"])m[k]=(m[k]||[]).map(t=>(t.p.forEach(mv),t)).filter(t=>t.p.every(p=>p[0]>10&&p[1]>10&&p[0]<CW-10&&p[1]<CH-10));
  if(m.wp)m.wp={l:m.wp.l.map(P=>P.map(p=>mv(p.slice()))),w:(m.wp.w||[]).map(P=>P.map(p=>mv(p.slice())))};
  M.cutm=[X0,Y0];M.W=CW;M.H=CH;q.cities=q.cities.map(mo).filter(c=>inn(c,-60));q.forests=q.forests.map(mo).filter(f=>inn(f,20));return q;};}
