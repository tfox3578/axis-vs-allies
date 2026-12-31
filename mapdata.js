// The battle maps. Each is a recipe that is laid out afresh for 1v1, 2v2, 3v3 and 4v4: more lanes, towns, crossings and passes as it grows.
// Play value is the same for both sides: everything is drawn for the west and repeated for the east, turned about the middle ("rot") or mirrored.
// Names and dates are real. The ground is simplified for play and is not a copy of any other game's map.
const THEMES={
 temperate:{g:"#5a7034",bl:["#6d7a36","#4b662c","#7d7a42","#54702f","#6f6f38"],fld:["#8d8146","#77683f","#6f7a3c","#9a8b4c"],fr:["#33401f","#39331f"],rd:["#6b6038","#8a7a53","#74683f"],wt:["#2f5a66","#4f8088","#7a7450"],rock:["#6f6a5c","#8c877a","#a9a59a"],sky:"#8c9484",out:"#454f2a",tr:{pine:.45,oak:.45,bush:.1},tufts:[["#6f6a34","#b3a45a"],["#4c6a2a","#8aa04a"]],br:"stone"},
 snow:{g:"#c9d0d2",bl:["#d8dee0","#b9c2c6","#e4e8ea","#aeb8bc","#cfd4d0"],fld:["#bcc3c0","#d6dbdb","#b3b8b0"],fr:["#4a5a50","#5f6b62"],rd:["#8b8a80","#a39c8c","#7d776a"],wt:["#3a5560","#6f8c96","#dfe6e8"],rock:["#5a5c60","#7c8086","#f2f5f7"],sky:"#aab4bb",out:"#aab2b4",tr:{pine:.85,oak:.05,bush:.1},tint:{pine:"#dfe9ee",oak:"#b9b2a6",bush:"#cfd6d6"},tufts:[["#8a8672","#c4c0aa"],["#7b8478","#b7beb4"]],tk:.35,br:"stone",snow:1},
 spring:{g:"#5f7a3a",bl:["#6f8a3e","#52722f","#7f8a48","#5a7c34","#74803c"],fld:["#8a8a4a","#6f7a40","#7b8f44","#a09654"],fr:["#34451f","#3b3a22"],rd:["#6b6038","#8f8058","#74683f"],wt:["#35606e","#5b8f98","#807a54"],rock:["#665f55","#857e72","#a39d92"],sky:"#93a094",out:"#46562b",tr:{pine:.2,oak:.65,bush:.15},tufts:[["#6a7a34","#a8b45a"],["#4c702a","#8aaa4a"]],br:"pontoon"},
 lowland:{g:"#66743a",bl:["#74803c","#59692f","#857f46","#6a7434","#7b7a3a"],fld:["#96884a","#7f6f40","#8a8f44","#a8944c","#6a7a3a"],fr:["#3d4420","#4a3d22"],rd:["#6b6038","#8a7a53","#74683f"],wt:["#3d5f63","#63898a","#7c7650"],rock:["#6f6a5c","#8c877a","#a9a59a"],sky:"#9aa094",out:"#4b532b",tr:{pine:.1,oak:.7,bush:.2},tint:{oak:"#f2c98a"},tufts:[["#7a7034","#bfa85a"],["#5c6a2a","#96a04a"]],br:"girder"},
 // Poland and Belarus: flat fields, birch and pine, wooden villages
 east:{g:"#66783a",bl:["#75853f","#586f32","#878648","#617a38","#7c8042"],fld:["#a39650","#867a44","#7b8a44","#b0a058"],fr:["#36461f","#413b22"],rd:["#6f6340","#8f8058","#7a6c42"],wt:["#355e68","#5b878c","#7d7750"],rock:["#6f6a5c","#8c877a","#a9a59a"],sky:"#98a194",out:"#4d5a2c",tr:{pine:.45,oak:.4,bush:.15},tufts:[["#75743a","#b8ac5c"],["#526c2c","#90a64c"]],br:"wood"},
 steppe:{g:"#8a8444",bl:["#9a9048","#7c7c3c","#a89a52","#84863e","#948a46"],fld:["#b8a454","#a8964a","#c4b060","#8f8a44"],fr:["#4a5226","#55492a"],rd:["#7a6a3c","#9a8858","#84743f"],wt:["#3f626a","#648a8c","#8a8054"],rock:["#7a7260","#958c78","#b0a894"],sky:"#a3a48c",out:"#6a6634",tr:{pine:.05,oak:.7,bush:.25},tufts:[["#8a7a34","#d0b860"],["#7a7a30","#b0a850"]],tk:1.5,br:"wood"},
 rubble:{g:"#6f6a58",bl:["#857c62","#6a6652","#8f8468","#70705a","#7c725c"],fld:["#8a8062","#7a735a"],fr:["#4a4a30","#52462e"],rd:["#5e584a","#7c7566","#6a6456"],wt:["#3c5258","#5f7c80","#7a735c"],rock:["#6a655a","#878174","#a09a8e"],sky:"#99978c",out:"#5c5746",tr:{pine:.1,oak:.5,bush:.4},tint:{oak:"#c9b48a",bush:"#b8aa80"},tufts:[["#7a7048","#b0a070"],["#6a6a44","#9a9a66"]],tk:.6,br:"girder"},
 med:{g:"#7c7c40",bl:["#8a8644","#6c7438","#988c4c","#74783a","#84803e"],fld:["#a09050","#8a7c44","#7c8a40","#b09c58"],fr:["#3c4a24","#4a4226"],rd:["#7a6c48","#a39474","#857652"],wt:["#3a6470","#5f9098","#9a9070"],rock:["#847a68","#a39884","#c4baa6"],sky:"#a3a898",out:"#5c5c30",tr:{pine:.35,oak:.4,bush:.25},tufts:[["#8a7a38","#c4ae5c"],["#5c6e2c","#98a44c"]],br:"stone"},
 desert:{g:"#b3945a",bl:["#c0a266","#a2854e","#c8aa6e","#aa8c54","#b89a5e"],fld:null,fr:["#8c8450","#9a8a52"],rd:["#a08654","#d0b680","#b0945e"],wt:["#4a7a7c","#7aa6a0","#b89c68"],rock:["#9a7a54","#b8946a","#d2b488"],sky:"#c4b898",out:"#a88c56",tr:{pine:0,oak:.05,bush:.45,palm:.5},tint:{bush:"#c9c08a",oak:"#c9c08a"},tufts:[["#a89458","#d8c488"],["#8a8a4c","#b8b070"]],tk:.5,br:"wood",dry:1},
 dunes:{g:"#97905a",bl:["#a69c60","#8a8a50","#b3a66a","#90905a","#a09860"],fld:null,fr:["#5a6030","#665a34"],rd:["#7a6c44","#a09060","#847648"],wt:["#3f626a","#648a8c","#a09868"],rock:["#9a8a64","#b8a67c","#d0c09a"],sky:"#a8a890",out:"#77713f",tr:{pine:.0,oak:.5,bush:.5},tufts:[["#8a7a34","#d0b860"],["#7a7a30","#b0a850"]],tk:1.6,br:"pontoon",dry:1},
 bocage:{g:"#4f7231",bl:["#5f8236","#44682a","#6b8a3c","#4c742e","#5a7a32"],fld:["#7c8f42","#6a7f3a","#8f9a4a","#5f8a3a","#9a9350"],fr:["#2f421d","#36381f"],rd:["#6b6038","#8a7a53","#74683f"],wt:["#33606a","#5a8c92","#6e7048"],rock:["#6f6a5c","#8c877a","#a9a59a"],sky:"#8c9a88",out:"#3c5426",tr:{pine:.05,oak:.8,bush:.15},tufts:[["#5f7a30","#a0b458"],["#44702a","#84aa4a"]],br:"stone"}};
{const def=(id,o)=>{MAPS[id]=o;MAPORD.push(id);};
const wide={1:[1620,960,3],2:[1800,1140,4],3:[1980,1320,5],4:[2070,1500,6]};
// a town for every player close to his headquarters, a little off his lane
const home=(b,WN,EN,dv,x)=>{b.hm=1;for(let i=0;i<b.n;i++)b.town(WN[i],b.ax(x||390),b.lv(i,i%2?-dv:dv),EN[i]);b.hm=0;};
// keep: the towns besides one per player that stand on the map at 1v1, 2v2, 3v3, 4v4 (with their twins). The original had about 4 to 5 on small maps and 3 to 5 per player at most on big ones
// towns further out: [name, u, v, twin's name, from which size on]
const towns=(b,L)=>{for(const[a,u,v,c,m]of L)if((m||1)<=b.n)b.town(a,u,v,c);};
// crossings: [u, v, kind, from which size on, width]
const cross=(b,r,L)=>{for(const[u,v,k,m,w]of L)if((m||1)<=b.n)b.cross(r,u,v,k,w?{w}:{});};

// 1. Bastogne: a road hub in snow and pine woods
def("bastogne",{keep:[["Bastogne","Champs"],["Bastogne","Champs"],["Bastogne","Longchamps"],["Bastogne","Longchamps"]],n:"Bastogne",d:"December 1944",best:"2v2",th:"snow",h:"Seven roads meet at Bastogne. The 101st Airborne held the ring of villages round it while the Ardennes offensive flowed past.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x);
  b.town("Bastogne",.5,.5);home(b,["Bertogne","Tillet","Morhet","Hompre"],["Bourcy","Michamps","Oubourcy","Benonchamps"],.16);
  towns(b,[["Champs",.37,.33,"Wardin"],["Senonchamps",.41,.68,"Foy"],["Mande-Saint-Etienne",.3,.56,"Mageret",2],["Longchamps",.445,.13,"Marvie",2],["Sibret",.34,.86,"Noville",3],["Flamierge",.26,.22,"Neffe",4]]);
  // the great woods: north west, the Bois Jacques north of the town, and the belts in the south
  b.wood(70*s,[[u(.21),.03],[.3,.15],[.4,.09],[.47,.2]],{k:"pine"});b.wood(54*s,[[.45,.37],[.5,.33],[.56,.37]],{k:"pine"});
  b.wood(62*s,[[u(.21),.72],[.29,.66],[.36,.75]],{k:"pine"});b.wood(58*s,[[.27,.95],[.39,.96],[.49,.87]],{k:"pine"});b.wood(46*s,[[u(.25),.42],[.33,.46]],{k:"pine"});
  if(n>1)b.wood(48*s,[[.4,.5-b.ay(130)],[.42,.44]],{k:"pine"});b.scatter(7*b.A,22,42,{k:"pine",u0:b.u0,u1:.5});
  // low rocky ridges that guard a flank
  b.mt(33*s,[[.3,.27],[.355,.3],[.4,.265]],{h:.7});b.mt(31*s,[[.35,.56],[.4,.6],[.45,.58]],{h:.6});if(n>2)b.mt(30*s,[[u(.22),.9],[.25,.84]],{h:.6});
  b.label("Bois Jacques",.5,.34,"w");b.label("Bois de Herbaimont",.3,.12,"w");}});

// 2. Remagen: one great river
def("remagen",{keep:[["Remagen"],["Remagen"],["Remagen"],["Remagen","Oberwinter"]],n:"Remagen",d:"March 1945",best:"1v1",th:"spring",h:"On 7 March 1945 the US 9th Armored Division found the Ludendorff railway bridge still standing and took the first crossing of the Rhine.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x);
  const r=b.river("Rhine",62,[[.44,0],[.475,.1],[.43,.2],[.455,.3],[.52,.385],[.53,.45],[.5,.5]],{amp:8,lam:520,wv:.13}),a=b.river("Ahr",18,[[u(.21),.6],[.28,.635],[.36,.6],[.43,.64],[.5,.655]],{pair:"Wied",amp:9,lam:240});
  b.cross(r,.5,.5,"girder",{w:26,n:"Ludendorff Bridge"});cross(b,r,[[.5,.2,"pontoon",1,24],[.5,.4,"pontoon",2,30],[.5,.08,"pontoon",3,24],[.5,.3,"pontoon",4,24],[.5,.14,"pontoon",4,28]]);
  cross(b,[a],[[.25,.62,"ford"],[.4,.62,"stone"],[.32,.62,"ford",2]]);
  b.town("Remagen",...b.off(r,.5-b.ax(112),.5+b.ay(40),106),"Erpel");home(b,["Bad Neuenahr","Ahrweiler","Meckenheim","Bad Breisig"],["Linz","Unkel","Bad Honnef","Rheinbreitbach"],.17);
  towns(b,[["Kripp",.385,.3,"Kasbach"],["Sinzig",.37,.74,"Ohlenberg",2],["Oberwinter",.38,.07,"Bruchhausen",3],["Bodendorf",.3,.47,"Dattenberg",3],["Rolandseck",.33,.9,"Leubsdorf",4]]);
  // the Erpeler Ley over the east end of the bridge with its twin on the west bank, and the hills that hem the valley in
  b.mt(40,[[.5+b.ax(120),.5-b.ay(120)],[.5+b.ax(156),.5-b.ay(170)]],{h:.95});b.label("Erpeler Ley",.5+b.ax(150),.5-b.ay(150),"m");
  b.mt(40*s,[[.3,.02],[.335,.12],[.31,.2]],{h:.8});b.mt(38*s,[[.345,.31],[.325,.4]],{h:.8});b.mt(40*s,[[.27,.8],[.34,.86],[.42,.82]],{h:.8});if(n>1)b.mt(34*s,[[u(.215),.3],[.25,.36]],{h:.7});
  b.wood(50*s,[[.4,.11],[.42,.16]],{k:"mix"});b.wood(52*s,[[u(.22),.93],[.33,.97]],{k:"oak"});b.wood(44*s,[[.25,.72],[.3,.7]],{k:"oak"});b.wood(42*s,[[u(.22),.1],[.25,.18]],{k:"mix"});b.scatter(6*b.A,24,44,{k:"oak",u0:b.u0,u1:.42});}});

// 3. Arnhem: three rivers in a row
def("arnhem",{keep:[["Nijmegen"],["Nijmegen"],["Nijmegen"],["Nijmegen","Grave"]],n:"Arnhem",d:"September 1944",best:"3v3",th:"lowland",size:wide,h:"Operation Market Garden: airborne troops seized the bridges over the Maas, the Waal and the Rhine for the tanks to follow. The last one, at Arnhem, was a bridge too far. North is to the right.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x);
  const w=b.river("Waal",52,[[.53,0],[.5,.12],[.46,.24],[.5,.36],[.525,.44],[.5,.5]],{amp:10,lam:560}),m=b.river("Maas",34,[[.3,0],[.33,.16],[.37,.34],[.34,.52],[.3,.7],[.315,.86],[.34,1]],{pair:"Rhine",amp:14,lam:470}),c=b.river("Maas-Waal Canal",15,[[.37,.36],[.41,.43],[.44,.52],[.47,.58]],{pair:"Linge",amp:0,wv:0});
  b.cross(w,.5,.5,"girder",{w:26,n:"Nijmegen Bridge"});cross(b,w,[[.5,.2,"ford"],[.5,.4,"pontoon",2],[.5,.07,"pontoon",3],[.5,.29,"ford",3],[.5,.14,"pontoon",4]]);
  cross(b,[m],[[.36,.44,"girder",1,24],[.33,.16,"ford"],[.31,.76,"wood"],[.3,.62,"ford",2],[.35,.28,"wood",2],[.31,.05,"ford",3],[.33,.93,"girder",3,24],[.37,.36,"ford",4]]);
  cross(b,[c],[[.4,.42,"wood"],[.45,.55,"wood"]]);
  b.town("Nijmegen",...b.off(w,.5-b.ax(118),.5+b.ay(40),100),"Lent");home(b,["Eindhoven","Son","Veghel","Uden"],["Arnhem","Oosterbeek","Wolfheze","Ede"],.2,370);
  towns(b,[["Grave",.415,.3,"Elst"],["Groesbeek",.41,.72,"Driel",1],["Mook",.25,.3,"Velp",2],["Heumen",.42,.9,"Valburg",3],["Overasselt",.43,.1,"Huissen",3],["Cuijk",.25,.8,"Westervoort",4]]);
  // the Reichswald south east of Nijmegen, and its twin the woods of Oosterbeek and Wolfheze
  b.wood(56*s,[[.37,.84],[.42,.8],[.46,.86]],{k:"oak"});b.wood(40*s,[[u(.21),.5-b.ay(250)],[.26,.5-b.ay(265)]],{k:"oak"});b.scatter(4*b.A,20,34,{k:"oak",u0:b.u0,u1:.3});
  b.label("Reichswald",.42,.83,"w");
  // tree-lined dyke roads
  b.hedge([[.385,.6],[.45,.66]]);b.hedge([[.38,.22],[.44,.19]]);b.hedge([[u(.22),.62],[.28,.58]]);if(n>1){b.hedge([[.4,.05],[.46,.1]]);b.hedge([[u(.21),.9],[.29,.93]]);}}});

// 4. Prokhorovka: open steppe between two river bends
def("prokhorovka",{keep:[["Prokhorovka","Krasny Oktyabr"],["Prokhorovka","Krasny Oktyabr"],["Prokhorovka","Krasny Oktyabr"],["Prokhorovka","Krasny Oktyabr"]],n:"Prokhorovka",d:"July 1943",best:"4v4",th:"steppe",h:"12 July 1943, Battle of Kursk: the 5th Guards Tank Army met the II SS Panzer Corps on the open fields between the bend of the river Psel and the railway.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x);
  const r=b.river("Psel",32,[[.27,0],[.3,.09],[.37,.17],[.46,.2],[.55,.165],[.63,.19],[.7,.11],[.73,0]],{pair:"Lipovyi Donets",amp:12,lam:340});
  cross(b,[r],[[.33,.14,"wood"],[.5,.19,"ford"],[.67,.15,"ford"],[.41,.19,"ford",2],[.59,.18,"wood",3],[.29,.06,"ford",4]]);
  b.town("Prokhorovka",.5,.5);home(b,["Komsomolets State Farm","Teterevino","Luchki","Greznoye"],["Pravorot","Kartashevka","Maloye Yablonovo","Zhimolostnoye"],.16);
  towns(b,[["Krasny Oktyabr",.47,.08,"Belenikhino"],["Oktyabrsky State Farm",.4,.4,"Yamki"],["Vasilyevka",.36,.27,"Storozhevoye",2],["Mikhailovka",.6,.3,"Ivanovskiy Vyselok",2],["Veselyy",.6,.07,"Leski",3],["Andreyevka",.28,.42,"Vinogradovka",3],["Prelestnoye",.44,.3,"Stalinsk State Farm",4]]);
  // balkas: scrub in the gullies. Oak woods in the south west, and the railway embankment across the middle
  b.hedge([[u(.24),.33],[.3,.36],[.34,.33]]);b.hedge([[.42,.5-b.ay(110)],[.47,.5-b.ay(150)]]);b.hedge([[.3,.62],[.36,.66],[.41,.63]]);if(n>1){b.hedge([[u(.22),.55],[.27,.5]]);b.hedge([[.38,.86],[.45,.9]]);}
  b.wood(44*s,[[u(.24),.72],[.3,.76],[.36,.72]],{k:"oak"});b.wood(34*s,[[.42,.76],[.45,.8]],{k:"oak"});b.scatter(4*b.A,18,32,{k:"oak",u0:b.u0,u1:.5,v0:.25});
  b.rail([[0,.62],[.2,.6],[.4,.54],[.6,.46],[.8,.4],[1,.38]]);b.label("Storozhevoye wood",.3,.75,"w");}});

// 5. Stalingrad: the long city on the Volga
def("stalingrad",{keep:[["Square of the Fallen","Central Station"],["Square of the Fallen","Central Station"],["Square of the Fallen","Central Station"],["Square of the Fallen","Central Station"]],n:"Stalingrad",d:"September 1942",best:"3v3",th:"rubble",sym:"mirror",band:[0,.84],h:"Street by street between the factories, the station and Mamayev Kurgan, with the Volga at the defenders' backs. North is to the left.",
 mk(b){const n=b.n,s=b.s;b.sea("Volga",190,[[-.05,1.02],[.5,1.02],[1.05,1.02]]);b.label("Volga",.5,1-b.ay(40),"r");
  // gullies run down to the river and cut the city into parts
  const G1=.5-b.ax(215),g=b.river("Krutoy Gully",20,[[G1-.03,.3],[G1+.01,.48],[G1-.012,.66],[G1+.008,.84],[G1,1]],{pair:"Dolgiy Gully",amp:8,lam:260});
  cross(b,[g],[[G1,.42,"ford"],[G1,.62,"stone"],[G1,1-b.ay(215),"girder"],[G1,.52,"ford",2],[G1,1-b.ay(330),"stone",3]]);
  let g2=null;if(n>1){const G2=.5-b.ax(Math.min(560,W/2-355));g2=b.river("Mechetka",22,[[G2+.03,.08],[G2-.01,.3],[G2+.02,.52],[G2-.01,.74],[G2,1]],{pair:"Tsaritsa",amp:10,lam:300});cross(b,[g2],[[G2,.2,"ford"],[G2,.45,"ford"],[G2,.66,"wood"],[G2,1-b.ay(215),"girder"],[G2,.33,"ford",3],[G2,1-b.ay(345),"stone",4]]);}
  home(b,["Rynok","Orlovka","Gorodishche","Gumrak"],["Beketovka","Yelshanka","Peschanka","Voroponovo"],.17,n===2?470:0);towns(b,[["Razgulyayevka",.4,.16,"Sadovaya"],["Aleksandrovka",.28,.36,"Kuporosnoye",3],["Opytnaya Station",.44,.34,"Verkhnyaya Yelshanka",4]]);
  // the city: districts shoulder to shoulder in two rows along the bank, heaps of ruins between and behind them, Mamayev Kurgan above the middle
  const yb=1-b.ay(222),D=["Square of the Fallen","Central Station","Red October","Barrikady","Lazur Works","Bread Factory","Tractor Factory","Grain Elevator","Silikat Factory","Workers' Settlement","Nail Factory","Flying School","Spartakovka","Minina","Brick Works","Dar Gora","Meat Works","Railway Loop","Oil Tanks","Power Station"],half=[2,3,3,4][n-1];let q=1;
  b.town(D[0],.5,yb);for(let k=1;k<=half;k++){b.town(D[q],.5-b.ax(k*152),yb+(k%2?-b.ay(16):b.ay(8)),D[q+1]);q+=2;}for(let k=0;k<half;k++){b.town(D[q],.5-b.ax(k*152+76),yb-b.ay(148)+(k%2?b.ay(14):0),D[q+1]);q+=2;}
  b.mt(44*s,[[.5,yb-b.ay(330)-b.ay(50)*s],[.5,yb-b.ay(330)]],{h:.7,one:1});b.label("Mamayev Kurgan",.5,yb-b.ay(350),"m");
  const ex=.5-b.ax(half*152+120);for(let x=ex;x<=1-ex;x+=b.ax(58)){b.urban(x,yb-b.ay(30),100);b.urban(x,yb-b.ay(170),96);}
  for(let i=0;i<34*half;i++){const x=ex+b.r()*(.5-ex),y=yb+b.ay(64)-b.r()*b.ay(330);if(b.clearOf(x,y,125)&&Math.abs(x-G1)>b.ax(52))b.mt(11+b.r()*13,[[x,y],[x+b.ax(8+b.r()*26),y+b.ay((b.r()-.5)*16)]],{h:.32});}
  b.scatter(3*b.A,18,30,{k:"oak",u0:b.u0,u1:.48,v0:0,v1:.45});b.hedge([[.25,.08],[.3,.14],[.36,.1]]);if(n>1)b.hedge([[.3,.5],[.34,.56]]);b.rail([[0,.5-b.ay(150)],[.3,.5-b.ay(170)],[.5,.5-b.ay(140)],[.7,.5-b.ay(170)],[1,.5-b.ay(150)]]);}});

// 6. Cassino: one valley between the mountains
def("cassino",{keep:[["Cassino"],["Cassino"],["Cassino"],["Cassino","Sant'Elia"]],n:"Monte Cassino",d:"January to May 1944",best:"2v2",th:"med",h:"The Gustav Line: the Rapido in front, the abbey hill above, and the one road to Rome through the Liri valley. It took four battles.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0+50*s/b.W,x);
  const r=b.river("Rapido",30,[[.5,0],[.47,.1],[.455,.2],[.5,.3],[.535,.39],[.52,.46],[.5,.5]],{amp:9,lam:330}),l=b.river("Secco",17,[[u(.24),.4],[.31,.37],[.38,.4],[.455,.36],[.5,.31]],{pair:"Liri",amp:8,lam:220});
  b.cross(r,.5,.5,"stone",{n:"Route 6"});cross(b,r,[[.5,.39,"ford"],[.47,.14,"wood"],[.5,.25,"ford",2],[.5,.05,"ford",3],[.5,.44,"wood",4]]);cross(b,[l],[[.3,.38,"ford"],[.42,.38,"stone"],[.36,.39,"ford",2]]);
  // Monte Cassino and Monte Cairo: one massif from the abbey hill over the east bank up to the northern edge. Its twin is Monte Trocchio and the Aurunci in the south west
  b.mt(50*s,[[.5+b.ax(140),.5-b.ay(100)],[.565,.33],[.6,.22],[.585,.1],[.62,-.02]],{h:1.3});b.label("Monte Cassino",.5+b.ax(150),.5-b.ay(120),"m");b.label("Monte Cairo",.6,.2,"m");b.label("Monte Trocchio",.5-b.ax(150),.5+b.ay(120),"m");b.label("Aurunci",.4,.8,"m");
  // the ranges on the western side: a wall along the northern edge with a pass at the river, a spur into the valley, hills in the south
  b.mt(52*s,[[u(.2),.0],[.29,.07],[.38,.04],[.43,.0]],{h:1.2});b.mt(42*s,[[u(.2),.25],[.28,.22],[.34,.26]],{h:1.1});b.mt(44*s,[[u(.21),.7],[.27,.64],[.31,.7]],{h:1.1});b.mt(46*s,[[u(.2),.99],[.27,.93],[.33,.99]],{h:1.2});
  if(n>1)b.mt(38*s,[[.36,.54],[.4,.5-b.ay(-70)]],{h:.9});
  b.town("Cassino",...b.off(r,.5+b.ax(112),.5+b.ay(60),92),"San Vittore");home(b,["Mignano","San Pietro Infine","Venafro","Presenzano"],["Aquino","Pontecorvo","Roccasecca","Piedimonte San Germano"],.15,385);
  towns(b,[["Cervaro",.4,.63,"Villa Santa Lucia"],["Sant'Elia",.4,.17,"Sant'Angelo",1],["San Giorgio",.3,.5,"Castrocielo",2],["Sant'Apollinare",.37,.83,"Terelle",3],["Pignataro",.27,.37,"Belmonte",4]]);
  b.scatter(5*b.A,22,38,{k:"mix",u0:b.u0,u1:.46});b.wood(30*s,[[.33,.47],[.35,.5]],{k:"orch"});b.wood(40*s,[[.42,.28],[.44,.33]],{k:"mix"});b.wood(42*s,[[.3,.82],[.36,.9]],{k:"mix"});}});

// 7. Kasserine: desert passes
def("kasserine",{keep:[["Djebel el Hamra"],["Djebel el Hamra"],["Djebel el Hamra"],["Djebel el Hamra"]],n:"Kasserine Pass",d:"February 1943",best:"2v2",th:"desert",h:"Rommel's armour broke through the Western Dorsal at Kasserine, the US Army's first hard lesson in Tunisia, and was stopped on the roads to Thala and Tebessa.",
 mk(b){const n=b.n,s=b.s;const r=b.river("Oued Hatab",24,[[.53,0],[.5,.1],[.47,.22],[.5,.33],[.525,.42],[.5,.5]],{amp:14,lam:330});
  b.cross(r,.5,.5,"wood");cross(b,r,[[.5,.3,"ford",1,52],[.5,.14,"ford",1,46],[.5,.4,"ford",2,56],[.5,.05,"ford",3,46],[.5,.22,"ford",4,50]]);
  // the Dorsal: one range from edge to edge, cut by passes of different widths. [where, half width]
  const P=[[[.2,54],[.56,95]],[[.11,50],[.4,100],[.72,62]],[[.09,50],[.3,58],[.54,105],[.82,64]],[[.07,50],[.25,96],[.44,54],[.63,70],[.86,104]]][n-1],U=v=>.355+.03*Math.sin(v*7+1)+.016*Math.sin(v*19);
  let v0=-.04;for(const[pv,hw]of[...P,[1.3,0]]){const a=v0,e=Math.min(1.04,pv-b.ay(hw));if(e-a>b.ay(40)){const L=[];for(let q=0;q<=10;q++){const v=a+(e-a)*q/10;L.push([U(v),v]);}b.mt(52*s,L,{h:1.3});}v0=pv+b.ay(hw);}
  P.forEach(([pv,hw])=>b.label(hw>90?(pv>.3&&pv<.7?"Kasserine Pass":"Wide pass"):"Pass",U(pv),pv,"p"));
  // Djebel Chambi, the big massif beside the main pass, and outlying hills
  b.mt(58*s,[[.26,.76],[.3,.84],[.27,.92]],{h:1.4});b.label("Djebel Chambi",.28,.84,"m");b.label("Djebel Semmama",.72,.16,"m");b.mt(34*s,[[.43,.22],[.45,.28]],{h:.7});if(n>1)b.mt(36*s,[[Math.max(b.u0+.03,.23),.3],[.27,.36]],{h:.8});
  home(b,["Tebessa","Thala","Haidra","Bou Chebka"],["Sbeitla","Sidi Bou Zid","Feriana","Thelepte"],.2,360);towns(b,[["Djebel el Hamra",.435,.62,"Kasserine"],["Bekkaria",.44,.1,"Sbiba",2],["Kalaa Djerda",.29,.55,"Hadjeb el Aioun",3],["Ain Bou Dries",.43,.86,"Gafsa",4]]);
  b.scatter(3*b.A,16,24,{k:"palm",u0:b.u0,u1:.31});b.grove(.455,.56,22,"palm");b.grove(.44,.34,20,"palm");b.label("Foussana basin",.5,.5-b.ay(70),"x");}});

// 8. Villers-Bocage: hedgerow country
def("bocage",{keep:[["Villers-Bocage","Tilly-sur-Seulles"],["Villers-Bocage","Tilly-sur-Seulles"],["Villers-Bocage","Tilly-sur-Seulles"],["Villers-Bocage","Tilly-sur-Seulles"]],n:"Villers-Bocage",d:"June 1944",best:"1v1",th:"bocage",h:"A week after D-Day the 7th Armoured Division pushed through the Normandy hedgerows to Villers-Bocage and ran into a handful of Tiger tanks.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x);const e=b.river("Seulles",20,[[.33,0],[.37,.14],[.345,.3],[.38,.46],[.35,.62],[.31,.78],[.335,1]],{pair:"Odon",amp:12,lam:300}),t=b.river("Aure",13,[[u(.21),.26],[.27,.3],[.345,.3]],{pair:"Ajon",amp:6,lam:180});
  cross(b,[e],[[.37,.44,"stone"],[.36,.16,"stone"],[.33,.72,"ford"],[.35,.3,"ford"],[.35,.6,"stone",2],[.33,.05,"ford",2],[.33,.9,"stone",3],[.37,.5,"ford",4]]);cross(b,[t],[[.26,.29,"ford"],[.31,.3,"stone",2]]);
  b.town("Villers-Bocage",.5,.5);home(b,["Caumont-l'Evente","Livry","Cahagnes","Briquessard"],["Evrecy","Noyers-Bocage","Epinay-sur-Odon","Missy"],.2,365);
  towns(b,[["Amaye-sur-Seulles",.43,.36,"Tracy-Bocage"],["Tilly-sur-Seulles",.42,.1,"Aunay-sur-Odon"],["Saint-Germain-d'Ectot",.27,.14,"Maisoncelles",2],["Anctoville",.29,.56,"Hottot-les-Bagues",3],["Lingevres",.42,.82,"Juvigny",3],["Torteval",.25,.84,"Parfouru",4]]);
  // close hedgerow country in the north west and round the town, open fields and woods in the south west
  b.bocage(u(.2),.02,.33,.48,82,64,.26);b.bocage(.385,.04,.5,.46,66,58,.3);b.bocage(.39,.56,.5,.74,96,80,.4);b.bocage(u(.2),.62,.3,.8,110,90,.5);
  b.wood(52*s,[[u(.22),.9],[.3,.95],[.38,.9]],{k:"oak"});b.wood(40*s,[[.43,.9],[.47,.95]],{k:"oak"});b.scatter(4*b.A,18,26,{k:"orch",u0:b.u0,u1:.5});b.label("Bois du Homme",.3,.93,"w");}});

// 9. El Alamein: between the sea and the depression
def("alamein",{keep:[["Deir el Shein"],["El Alamein Station"],["El Alamein Station"],["Deir el Shein","El Alamein Station"]],n:"El Alamein",d:"October 1942",best:"3v3",th:"desert",band:[.12,.88],h:"Forty miles of desert between the sea and the Qattara Depression, with no open flank. Montgomery's Eighth Army broke Rommel's line here in twelve days.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x);b.sea("Mediterranean Sea",200,[[-.05,-.02],[.5,-.015],[1.05,-.02]]);b.label("Mediterranean Sea",.5,b.ay(36),"r");
  b.mt(74,[[-.04,1+b.ay(12)],[.25,1+b.ay(4)],[.5,1+b.ay(10)],[.75,1+b.ay(4)],[1.04,1+b.ay(12)]],{h:.8,one:1});b.label("Qattara Depression",.5,1-b.ay(30),"m");
  // the ridges: low rock, but the only cover there is
  b.mt(30*s,[[.44,.52],[.5,.5],[.56,.48]],{h:.5,one:1});b.label("Ruweisat Ridge",.5,.5,"m");b.mt(28*s,[[.35,.27],[.39,.33],[.41,.4]],{h:.45});b.label("Miteirya Ridge",.38,.33,"m");b.label("Alam el Halfa",.62,.67,"m");
  b.mt(32*s,[[.3,.8],[.35,.83],[.4,.8]],{h:.6});b.label("Himeimat",.35,.82,"m");b.label("Tel el Eisa",.65,.18,"m");b.mt(26*s,[[u(.23),.5],[.28,.56]],{h:.4});if(n>1)b.mt(26*s,[[.44,.7],[.47,.76]],{h:.4});if(n>2)b.mt(24*s,[[u(.22),.26],[.26,.22]],{h:.4});
  home(b,["El Daba","Tel el Aqqaqir","Ghazal","Fuka"],["El Hammam","El Imayid","Burg el Arab","Amiriya"],.18);
  towns(b,[["Sidi Abd el Rahman",.36,.12+b.ay(88),"Alam Nayil"],["Deir el Shein",.44,.38,"Bab el Qattara"],["El Alamein Station",.52,.12+b.ay(88),"Deir el Munassib",2],["Kidney Ridge",.3,.42,"Deir el Ragil",3],["Qaret el Abd",.42,.62,"El Ruweisat Station",4]]);
  b.scatter(2*b.A,14,20,{k:"palm",u0:b.u0,u1:.6,v0:.1,v1:.18});b.rail([[0,.12+b.ay(36)],[.5,.12+b.ay(30)],[1,.12+b.ay(36)]]);}});

// 10. Khalkhin Gol: river and dunes on the steppe
def("khalkhin",{keep:[["Burd Obo"],["Burd Obo"],["Burd Obo"],["Burd Obo","Hulat Ulain Obo"]],n:"Khalkhin Gol",d:"August 1939",best:"2v2",th:"dunes",h:"Nomonhan: on the Mongolian border Zhukov's tanks crossed the Khalkhin Gol and closed round the Japanese 23rd Division on the heights east of the river.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x);const r=b.river("Khalkhin Gol",40,[[.45,0],[.5,.09],[.53,.19],[.47,.3],[.455,.4],[.5,.5]],{amp:16,lam:400,wv:.2}),h=b.river("Bain Tsagan stream",19,[[.27,0],[.31,.1],[.38,.17],[.44,.26],[.47,.3]],{pair:"Holsten",amp:7,lam:230});
  b.cross(r,.5,.5,"pontoon",{w:26});cross(b,r,[[.5,.36,"ford"],[.5,.14,"pontoon"],[.5,.44,"pontoon",2],[.5,.05,"ford",3],[.5,.24,"ford",3],[.5,.41,"ford",4]]);cross(b,[h],[[.3,.08,"ford"],[.41,.22,"wood"],[.35,.15,"ford",2]]);
  // sand hills: the heights the battle was fought for, in connected chains
  b.mt(34*s,[[.5-b.ax(150),.5-b.ay(150)],[.4,.34],[.36,.28]],{h:.5});b.label("Bain Tsagan",.4,.33,"m");b.label("Remizov Heights",.6,.67,"m");
  b.mt(32*s,[[.31,.44],[.35,.5],[.33,.58]],{h:.5});b.label("Hamar Daba",.33,.5,"m");b.label("Noro Heights",.67,.5,"m");b.mt(32*s,[[.36,.74],[.42,.78],[.46,.86]],{h:.5});b.label("Fui Heights",.6,.24,"m");
  if(n>1)b.mt(28*s,[[u(.22),.2],[.25,.28]],{h:.4});if(n>2)b.mt(28*s,[[u(.23),.82],[.28,.9]],{h:.4});
  home(b,["Tamsag Bulak","Hamar Daba Post","Sambur Obo","Bain Tumen"],["Nomonhan","Chiangchunmiao","Kanchuerhmiao","Handagai"],.2);towns(b,[["Burd Obo",.41,.6,"Nomonhan Burd Obo"],["Hulat Ulain Obo",.4,.1,"Irin Gin"],["Dungur Obo",.28,.34,"Fui Post",2],["Erdene Post",.3,.7,"Old Engineer Bridge",3],["Sumber",.42,.92,"Uzur Nur",4]]);
  // willow thickets along the banks
  for(let k=0;k<4*b.A;k++){const v=.04+.44*b.r();b.wood(22+b.r()*12,[b.off(r,.3,v,58+30*b.r()),b.off(r,.3,v+.03,60+30*b.r())],{k:"oak"});}b.scatter(2*b.A,16,24,{k:"oak",u0:b.u0,u1:.45});}});
}
