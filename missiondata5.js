"use strict";
// ---------- The invasions: a third campaign. Hong Kong was fought; the others were planned or feared and never came ----------
// The maps are in mapdata3.js and mapdata4.js. Tuned with /tmp/mis5.py (the computer plays both sides)
const MI_kind=(t,n,main,o={})=>({n,main,at:h=>G.blds.find(b=>b.m2t===t&&b.hp>0)||null,f:h=>G.blds.some(b=>b.m2t===t&&b.hp>0)?0:1,tx:h=>G.blds.filter(b=>b.m2t===t&&b.hp>0).length+" left",...o});
const MI_hq=(pv)=>({n:"Get your Corps HQ ashore and set up",main:1,pv,at:h=>{const B=G.ld.beaches[G.ld.cur|0];return{x:B.x,y:B.y};},f:h=>h.has("p","corps")?1:0});
MISSIONS.push(
// ================= Hong Kong: the mainland =================
{id:"ginline",n:"The Gin Drinkers Line",d:"8 December 1941",s:"Break the British line in the hills and reach Hong Kong harbor.",ar:1.296,
 b:["A few hours after Pearl Harbor the 38th Division crosses the border of Hong Kong. Between it and the harbor lies the Gin Drinkers Line, ten miles of bunkers and trenches that were meant for six battalions. There are three.","Break through where you like, but do it quickly. The British can bring men over from the island.","Kai Tak is the only airfield in the colony. Destroy it, and they fight blind."],
 o:{n:"jp",g:1,map:"hongkong",m2def:"e",slots:{e:"uk"},cash:800},
 win:"Kowloon has fallen. Only the harbor lies between you and the island.",loss:"The British line has held, and the attack on Hong Kong has failed.",
 goals:[MG.take(["Sham Shui Po","Tsim Sha Tsui"],"Take Sham Shui Po and Tsim Sha Tsui",{pv:[326,677]}),
  {n:"Destroy the airfield at Kai Tak",main:0,pv:[492,474],at:h=>G.blds.find(b=>b.id===G.mis.d.af&&b.hp>0)||null,f:h=>G.mis.d.af&&!G.blds.some(b=>b.id===G.mis.d.af&&b.hp>0)?1:0}],
 place:"Kowloon, 8 December 1941",sky:["#cfd3c4","#7f9fb0",.6],
 intro:[["i1",-1,...MV(460,210,110,10,60,50)],["i2",-1,...MV2(257,380,100,11,300,640,420,110,12,340)],["i3",0,...MV(300,640,120,12,40,50)],["i4",1,...MV(492,474,90,11,200,50)],["i5",-1,...MV2(455,260,60,9,300,455,230,185,38,270)]],
 act:MSHOW({go:[["p",0,60]],sh:["p",380,420,160,50,14]}),
 setup(h){G.S.e.gen=2;G.S.e.money=250;G.S.e.winc=-65;for(const c of G.cities)c.o="e";const b=h.put("e","air",492,474);G.mis.d.af=b?b.id:0;h.base("p",["inf","supply","ammo"]);h.base("e",["inf","supply","ammo"]);
  h.blds("e",[["bunker",300,395],["bunker",440,370],["gunbat",360,470],["bunker",600,370],["bunker",300,600],["bunker",850,640]]);h.regs("e",[["inf",290,430],["inf",440,420],["at",350,440],["inf",600,420],["inf",330,620],["inf",870,690],["at",300,690],["mort",360,520]],{hold:1});
  h.regs("p",[["inf",400,230],["inf",460,250],["inf",520,230],["cmdo",430,210],["eng",490,210],["mort",460,190],["tket",540,200],["art",400,190]]);},
 ev:[[240,h=>{h.wave("e",["inf","at"],330,760,{x:400,y:420});h.say("e2",{at:{x:400,y:420}});}],[330,h=>{h.wave("p",["inf","cmdo","lt"],460,20,null).forEach(R=>order(R,450,240,"mv"));}],[660,h=>{h.wave("p",["inf","inf","mt"],460,20,null).forEach(R=>order(R,450,240,"mv"));}],[600,h=>{h.free(R=>R.s==="e");h.say("e5");}]],
 tick(h){h.once("a",G.t>40&&G.blds.filter(b=>b.s==="e"&&b.k==="bunker"&&b.y<420).length<4,()=>h.say("e1"));h.once("b",G.mis.g[1]>0,()=>h.say("e3"));h.once("c",h.mine("Sham Shui Po"),()=>h.say("e4",{at:h.city("Tsim Sha Tsui")}));}},
// ================= Hong Kong Island =================
{id:"hkisland",n:"Hong Kong Island",d:"18 December 1941",s:"Cross the harbor by night, cut the island in two and take Stanley.",ar:.796,
 b:["For a week your guns have been shelling the island. The governor has turned down two offers to surrender. Now the infantry goes across the harbor.","The garrison is small and tired: British, Canadian, Indian and Hong Kong volunteers. But the hills are steep, and the few roads run through narrow gaps.","Wong Nai Chung Gap is the key. Take it and the defenders are split in two. What is left will make its last stand at Stanley."],
 o:{n:"jp",g:1,map:"ld_hongkong",slots:{e:"uk"},ld:true},
 win:"It is Christmas Day, and the garrison of Hong Kong has laid down its arms.",loss:"The crossing has failed. Hong Kong holds out.",
 goals:[MG.take(["Wong Nai Chung"],"Take Wong Nai Chung Gap",{pv:[990,777]}),MG.take(["Stanley"],"Take Stanley",{pv:[1174,1136]}),MI_kind("big","Silence the heavy gun on the point",0,{pv:[1124,301]})],
 place:"Hong Kong Island, 18 December 1941",sky:["#a9b0b4","#5f7486",.8],
 intro:[["i1",-1,...MV(900,300,150,11,290,40)],["i2",-1,...MV2(1400,392,110,11,60,802,350,120,12,90)],["i3",0,...MV(990,777,110,12,40,50)],["i4",1,...MV(1174,1136,110,12,60,50)],["i5",2,...MV(1124,301,95,26,20,40)],["i6",-1,...MV2(802,330,80,9,70,802,380,190,38,44)]],
 act:MSHOW({sh:["p",820,440,200,70,18],f:()=>{G.ld.cur=1;for(let i=0;i<3;i++)ld_send("p","inf",1);}}),
 setup(h){G.S.e.gen=2;G.ld.cur=1;G.S.e.winc=-60;G.S.p.money+=250;for(const c of G.cities)c.o="e";},
 ev:[[90,h=>h.say("e1")],[330,h=>h.say("e2",{at:h.city("Wong Nai Chung")})]],
 tick(h){h.once("a",h.mine("Wong Nai Chung"),()=>{h.say("e3",{at:h.city("Stanley")});});if(h.since("a")>75)h.once("b",1,()=>{h.wave("e",["inf","inf"],600,760,h.city("Wong Nai Chung"));h.say("e4",{at:h.city("Wong Nai Chung")});});}},
// ================= San Francisco =================
{id:"golden",n:"The Golden Gate",d:"Spring 1943",s:"Land below San Francisco and cut the city off.",ar:.519,
 b:["After Hawaii the Pacific lies open as far as California. The expeditionary force is off San Francisco, and the fog that hid it is lifting.","The harbor defenses are among the strongest in the world: batteries in the cliffs, big guns in open rings and watchtowers all along the shore. But they were built to fight ships, not infantry coming from behind.","Get off the beach, go round Twin Peaks and take the Mission District and San Bruno. That closes every road into the city."],
 o:{n:"jp",g:0,map:"ld_westcoast",slots:{e:"us"},ld:true},
 win:"San Francisco is cut off, and your flag is on the coast of America.",loss:"The landing has been beaten off. The ships are turning for home.",
 goals:[MG.take(["Mission District","San Bruno"],"Take the Mission District and San Bruno",{pv:[1050,830]}),MI_kind("bat","Silence the guns of Fort Funston",0,{pv:[1350,272]})],
 place:"San Francisco, California, spring 1943",sky:["#cfcfc6","#8297a5",.75],
 intro:[["i1",-1,...MV(1060,86,130,8,310,-50,.75)],["i2",-1,...MV2(1060,270,110,11,280,1640,270,110,11,250)],["i3",0,...MV2(735,795,110,12,60,1365,795,110,12,100)],["i4",1,...MV(1350,275,85,10,250,50)],["i5",-1,...MV2(1640,200,80,9,70,1640,250,190,38,44)]],
 act:MSHOW({sh:["p",1500,330,260,60,18],f:()=>{G.ld.cur=2;for(let i=0;i<3;i++)ld_send("p","inf",2);}}),
 setup(h){G.S.e.gen=2;G.ld.cur=2;G.S.e.winc=-35;G.S.p.money+=150;for(const c of G.cities)c.o="e";},
 ev:[[.05,()=>{if(!G.auto&&typeof look==="function")look(1640,230);}],[35,h=>h.say("e1",{at:{x:1350,y:272}})],[540,h=>{h.wave("e",["mt","inf"],1365,1075,h.city("San Bruno"));h.say("e3",{at:h.city("San Bruno")});}]],
 tick(h){h.once("a",G.mis.g[1]>0,()=>h.say("e2"));h.once("b",h.mine("San Bruno"),()=>h.say("e4",{at:h.city("Mission District")}));}},
// ================= New Jersey =================
{id:"jersey",n:"The Jersey Shore",d:"Summer 1944",s:"Beat the Atlantic Fleet, land in New Jersey and destroy the base at Lakehurst.",ar:.519,
 b:["Britain is out of the war, and the German fleet has the Atlantic to itself. Almost. What the Americans could spare from the Pacific is waiting off New Jersey.","Win at sea first. Then the landing goes in between Long Branch and Manasquan, on beaches where New York used to spend its summers.","Freehold is where the roads meet. From there turn on Lakehurst, the great air base with its airship hangars, where the Americans have their headquarters behind a ring of forts."],
 o:{n:"de",g:0,map:"ld_eastcoast",slots:{e:"us"},ld:true},
 win:"Lakehurst has fallen. The road to Washington is open.",loss:"The landing has been thrown back into the Atlantic.",
 sea:{map:"uscoast",p:{n:"de",adm:1,ships:[["battleship",1,{sp:"bismarck"}],"battleship",["cruiser",1,{sp:"eugen"}],"cruiser","cruiser","destroyer","destroyer","destroyer","destroyer"]},e:{n:"us",adm:0,ships:[["battleship",1,{sp:"iowa"}],"battleship",["carrier",1,{sp:"enterprise"}],"cruiser","cruiser","cruiser","destroyer","destroyer","destroyer","destroyer"]},
  place:"Off the coast of New Jersey, summer 1944",sky:["#cbd0cf","#7790a0",.6],win:"The Atlantic Fleet is beaten, and the transports are steering for the coast.",loss:"The Atlantic Fleet has held. The transports turn back to Europe.",
  goals:[SG.sink("battleship",2,"Sink both American battleships"),SG.keep("battleship",0,"Lose no battleship")],
  intro:[["i1",-1,["bismarck",270,9,200],["bismarck",180,7,150]],["i2",0,["e0",270,9,20],["e0",180,7,60]],["i3",-1,["enterprise",200,14,40],["enterprise",150,9,90]],["i4",-1,["p1",200,7,30],["p1",560,36,-20]]],
  ev:[[170,h=>{h.fleet("e",["cruiser","cruiser","destroyer","destroyer"],2100,2950,-1.3);h.say("e2");}]],
  tick(h){h.once("a",h.sunk("e","battleship")>0,()=>h.say("e1"));h.once("c",h.sunk("p","battleship")>0,()=>h.say("e3"));}},
 place:"The coast of New Jersey, summer 1944",sky:["#d3d4c8","#7f9bae",.5],
 goals:[MG.take(["Freehold"],"Take Freehold",{pv:[756,817]}),MG.corps("Destroy the headquarters at Lakehurst",{pv:[1850,770]}),MI_kind("bat","Silence Fort Hancock",0,{pv:[730,272]})],
 intro:[["j1",-1,...MV(1050,94,130,8,310,-50,.75)],["j2",0,...MV(756,817,110,12,60,50)],["j3",1,...MV2(1640,770,150,14,20,1850,770,110,12,60)],["j4",2,...MV(730,275,85,10,250,50)],["j5",-1,...MV2(450,200,80,9,70,450,250,190,38,44)]],
 act:MSHOW({sh:["p",500,330,200,60,18],f:()=>{G.ld.cur=0;for(let i=0;i<3;i++)ld_send("p","inf",0);}}),
 land(h,c){for(const q of G.cities)q.o="e";G.ld.cur=0;G.S.p.money+=500;G.S.e.money=250;G.S.e.winc=-45;h.fleet(c,[[450,320],[560,440],[700,470],[500,600]]);},
 ev:[[.05,()=>{if(!G.auto&&typeof look==="function")look(450,230);}]],
 tick(h){h.guns();h.once("a",h.mine("Freehold"),()=>h.say("f1",{at:h.corps("e")||h.city("Freehold")}));h.once("b",h.near("p",1560,770,230).length>1,()=>h.say("f2",{at:h.corps("e")||h.city("Lakewood")}));h.once("c",G.t>600,()=>{h.wave("e",["inf","mt"],756,1075,h.city("Freehold"));h.say("f3",{at:h.city("Freehold")});});}},
// ================= Washington =================
{id:"washdc",n:"Washington",d:"Autumn 1944",s:"Break the line on the Potomac and take the American capital.",ar:.65,
 b:["Your tanks have reached the Potomac. On the far bank stand the Capitol and the last American army in the east.","The Americans hold a line of works on this side of the river, from McLean to Alexandria, and there are only a handful of bridges. An Italian corps attacks with you in the south.","Break the line at Rosslyn, cross the river, and take Georgetown and Capitol Hill. Alexandria closes the airport that keeps the city supplied."],
 o:{n:"de",g:0,map:"washington",m2def:"e",size:2,cnt:{p:2,e:2},slots:{p2:"it",e:"us",e2:"us"},cash:900},
 win:"Washington has fallen, and the guns are silent from coast to coast.",loss:"The Potomac line has held. Washington is safe.",
 goals:[MG.take(["Georgetown","Capitol Hill"],"Take Georgetown and Capitol Hill",{pv:[1430,650]}),MG.by(720,"Take Alexandria within 12 minutes, and with it the airport road",h=>h.mine("Alexandria"),{pv:[860,1209],at:h=>h.city("Alexandria")})],
 place:"The Potomac, autumn 1944",sky:["#cbc9bd","#7d8f9c",.7],
 intro:[["i1",-1,...MV(250,800,110,10,20,50)],["i2",-1,...MV(520,1150,110,11,340,50)],["i3",-1,...MV(704,852,120,12,200,50)],["i4",0,...MV2(860,533,120,12,40,1330,656,110,12,70)],["i5",1,...MV(880,1190,120,12,300,50)],["i6",-1,...MV2(260,790,60,9,10,230,800,190,38,44)]],
 act:MSHOW({go:[["p",110,0],["p2",110,0]],sh:["p",640,880,120,180,16]}),
 setup(h){G.S.e.gen=3;G.S.e.money=500;G.S.e2.money=700;G.S.e.winc=G.S.e2.winc=10;for(const c of G.cities)c.o="e";h.own("p","Falls Church");h.base("p",["inf","arm","supply","ammo","oil"]);h.base("p2",["inf","mech","supply","ammo"]);h.base("e",["inf","arm","supply","ammo","oil"]);h.base("e2",["inf","mech","supply","ammo"]);
  h.regs("e",[["inf",690,800],["at",700,900],["inf",840,1150],["inf",860,580],["at",1000,480],["inf",1400,690],["inf",900,500],["mort",1000,400],["at",1390,620],["mt",1340,700],["inf",1480,620],["at",880,1180]],{hold:1});h.blds("e",[["bunker",930,600],["bunker",1350,590],["bunker",1360,730],["gunbat",1000,420],["bunker",800,1170]]);
  h.regs("p",[["inf",300,760],["inf",300,830],["mt",260,780],["mt",260,850],["eng",320,800],["art",230,810]]);h.regs("p2",[["inf",560,1130],["inf",560,1190],["lt",530,1160],["mort",520,1210]]);},
 ev:[[75,h=>h.say("e1")],[420,h=>{h.wave("p",["mt","inf"],20,820,null).forEach(R=>order(R,280,800,"mv"));}],[720,h=>{h.free(R=>R.s==="e");h.wave("e",["mt","inf","mt"],1960,500,h.city("Georgetown"));h.say("e4",{at:h.city("Georgetown")});}]],
 tick(h){h.once("a",h.mine("Alexandria"),()=>h.say("e2",{at:h.city("Alexandria")}));h.once("r",h.mine("Rosslyn"),()=>h.say("e5",{at:h.city("Georgetown")}));h.once("b",h.mine("Georgetown"),()=>h.say("e3",{at:h.city("Capitol Hill")}));}},
// ================= Olympic =================
{id:"olympic",n:"Operation Olympic",d:"1 November 1945",s:"The landing nobody wanted to make. Get ashore on Kyushu and take Kanoya.",ar:.519,
 b:["In this war the bomb was never ready, and Japan has not surrendered. What was planned for the autumn of 1945 is happening: the largest landing in history, on the beaches of southern Kyushu.","Everything Japan has left is waiting here. Bunkers on the sand, guns in caves on the seaward side of the ridges, and aircraft whose pilots do not mean to come back.","You need Kanoya and its airfield. From there fighters can reach Tokyo."],
 o:{n:"us",g:1,map:"ld_japan",slots:{e:"jp"},ld:true},
 win:"Kanoya is yours. The first airfield on Japanese soil is open.",loss:"The beaches of Kyushu are lost, and so is the army that landed there.",
 goals:[MI_hq([440,270]),MG.take(["Kanoya"],"Take Kanoya and its airfield",{pv:[1344,806]}),MI_kind("big","Silence the two guns on the headlands",0,{pv:[725,307]})],
 place:"Ariake Bay, Kyushu, 1 November 1945",sky:["#c4cacb","#768a98",.8],
 intro:[["i1",-1,...MV(1010,88,130,8,310,-50,.75)],["i2",-1,...MV2(440,270,110,11,280,1010,270,110,11,250)],["i3",1,...MV2(1344,806,120,12,60,1480,870,120,13,90)],["i4",-1,...MV(735,520,80,10,250,50)],["i5",2,...MV(725,300,80,10,260,50)],["i6",-1,...MV2(440,190,80,9,70,440,240,190,38,44)]],
 act:MSHOW({sh:["p",440,330,200,60,18],f:()=>{G.ld.cur=0;for(let i=0;i<3;i++)ld_send("p","inf",0);}}),
 setup(h){G.S.e.gen=0;G.ld.cur=0;G.S.e.winc=-45;G.S.p.money+=900;for(const c of G.cities)c.o="e";},
 ev:[[.05,()=>{if(!G.auto&&typeof look==="function")look(440,230);}],[150,h=>{h.bombers("e",440,300,2);h.say("e1");}],[540,h=>{const B=G.ld.beaches[0];h.wave("e",["banz","inf","banz"],756,1075,{x:B.x+120,y:420});h.say("e3",{at:{x:B.x+120,y:420}});}]],
 tick(h){h.once("a",G.mis.g[0]>0,()=>{G.S.p.money+=250;h.say("e2",{at:h.city("Kanoya")});});h.once("b",G.mis.g[2]>0,()=>h.say("e4"));}},
// ================= Coronet =================
{id:"coronet",n:"Operation Coronet",d:"March 1946",s:"Cross two rivers and the flooded Kanto Plain. Tokyo is a day's march behind.",ar:.704,
 b:["The second landing, near Tokyo, has succeeded, and the army stands at the edge of the Kanto Plain. It is the largest in Japan, and most of it is rice fields under water.","Tanks can only move on the causeways. Two rivers cross the plain, the Tone and the Edo, and every bridge has a bunker behind it. A Commonwealth corps attacks beside you.","Take Tsuchiura in the middle, cross the second river and destroy the two headquarters that hold the plain."],
 o:{n:"us",g:3,map:"kanto",m2def:"e",size:2,cnt:{p:2,e:2},slots:{p2:"uk",e:"jp",e2:"jp"},cash:900},
 win:"The plain is open, and the smoke ahead is Tokyo.",loss:"The offensive has drowned in the rice fields of the Kanto.",
 goals:[MG.take(["Tsuchiura"],"Take Tsuchiura, between the rivers",{pv:[810,570]}),MG.corps("Destroy both Japanese headquarters",{pv:[1500,285]}),MG.by(900,"Reach Kawaguchi within 15 minutes",h=>h.mine("Kawaguchi"),{pv:[1182,547],at:h=>h.city("Kawaguchi")})],
 place:"The Kanto Plain, March 1946",sky:["#cfd3cc","#8299a4",.65],
 intro:[["i1",-1,...MV(260,320,110,10,20,50)],["i2",-1,...MV(240,850,100,10,340,50)],["i3",-1,...MV(582,566,120,13,200,50)],["i4",0,...MV(810,570,110,12,40,50)],["i5",1,...MV2(1490,285,110,12,160,1490,855,110,12,200)],["i6",2,...MV2(1182,547,120,13,200,260,300,190,38,44)]],
 act:MSHOW({go:[["p",110,20],["p2",110,-20]],sh:["p",700,500,90,180,16]}),
 setup(h){G.S.e.gen=3;G.S.e.money=650;G.S.e2.money=550;G.S.e.winc=G.S.e2.winc=0;for(const c of G.cities)c.o="e";h.own("p","Mito");h.own("p2","Choshi");h.base("p",["inf","arm","supply","ammo","oil"]);h.base("p2",["inf","mech","supply","ammo"]);h.base("e",["inf","mech","supply","ammo","oil"]);h.base("e2",["inf","supply","ammo"]);
  h.blds("e",[["bunker",650,520],["bunker",650,620]]);h.regs("e",[["inf",640,240],["inf",740,540],["at",740,610],["inf",660,900],["banz",900,560],["inf",1120,520]],{hold:1});
  h.regs("p",[["inf",260,270],["inf",260,330],["mt",230,300],["mt",230,360],["flmi",290,300],["eng",290,350],["art",200,320]]);h.regs("p2",[["inf",260,820],["inf",260,880],["mt",230,850],["mort",220,900]]);},
 ev:[[75,h=>h.say("e1")],[420,h=>{h.wave("p",["mt","inf"],20,300,null).forEach(R=>order(R,300,310,"mv"));}],[660,h=>{h.free(R=>R.s==="e");h.wave("e",["banz","banz","tket"],1600,300,h.city("Tsuchiura"));h.say("e4",{at:h.city("Tsuchiura")});}]],
 tick(h){h.once("a",h.mine("Sakura"),()=>h.say("e2",{at:h.city("Sakura")}));h.once("b",h.mine("Tsuchiura"),()=>h.say("e3",{at:h.corps("e")||h.city("Kawaguchi")}));}},
// ================= Tokyo =================
{id:"tokyo",n:"Tokyo",d:"April 1946",s:"The last battle of the war, among the ruins of the capital.",ar:.704,
 b:["Most of Tokyo burnt down a year ago. What still stands is stone and concrete, and it has been turned into a fortress. The moats are still full, and every bridge over the Sumida is covered by a gun.","Heavy flak beside the palace and the parliament fires at anything it can see. Use your artillery, clear the barricades with engineers, and keep infantry with the tanks.","Take Nihonbashi, cross the outer moat and destroy the last two headquarters. The palace itself is not a target."],
 o:{n:"us",g:3,map:"tokyo",m2def:"e",size:2,cnt:{p:2,e:2},slots:{p2:"uk",e:"jp",e2:"jp"},cash:900},
 win:"The guns have fallen silent over Tokyo. The Second World War is over.",loss:"The assault on Tokyo has broken down in the ruins.",
 goals:[MG.take(["Nihonbashi"],"Take Nihonbashi",{pv:[810,570]}),MG.corps("Destroy the last two Japanese headquarters",{pv:[1500,285]}),MI_kind("big","Silence the heavy flak",0,{pv:[1286,392]})],
 place:"Tokyo, April 1946",sky:["#aaa59d","#70706f",.95],
 intro:[["i1",-1,...MV(260,320,110,10,20,50)],["i2",-1,...MV(240,850,100,10,340,50)],["i3",0,...MV2(559,538,110,12,200,810,570,110,13,240)],["i4",1,...MV2(1490,285,110,12,160,1490,855,110,12,200)],["i5",2,...MV2(810,430,120,13,60,1256,712,100,11,100)],["i6",-1,...MV2(280,310,60,9,10,250,300,190,38,44)]],
 act:MSHOW({go:[["p",110,20],["p2",110,-20]],sh:["p",740,500,110,200,16]}),
 setup(h){G.S.e.gen=0;G.S.e.money=500;G.S.e2.money=350;G.S.e.winc=G.S.e2.winc=-20;for(const c of G.cities)c.o="e";h.own("p","Honjo");h.own("p2","Fukagawa");h.base("p",["inf","arm","supply","ammo","oil"]);h.base("p2",["inf","mech","supply","ammo"]);h.base("e",["inf","mech","supply","ammo","oil"]);h.base("e2",["inf","supply","ammo"]);
  h.regs("e",[["inf",640,500],["at",650,580],["inf",760,530],["inf",700,260],["banz",900,600],["inf",1150,560],["at",1130,620]],{hold:1});
  h.regs("p",[["inf",260,270],["inf",260,330],["mt",230,300],["hvy",230,360],["flmi",290,300],["eng",290,350],["art",200,320]]);h.regs("p2",[["inf",260,820],["inf",260,880],["mt",230,850],["eng",280,850],["mort",220,900]]);},
 ev:[[60,h=>h.say("e1")],[6,h=>h.rain("p",700,520,160,40,40,40)],[420,h=>{h.wave("p",["mt","inf"],20,300,null).forEach(R=>order(R,300,310,"mv"));}],[700,h=>{h.free(R=>R.s==="e");h.wave("e",["mt","banz","inf"],1600,800,{x:1000,y:560});h.say("e3",{at:{x:1000,y:560}});}]],
 tick(h){h.once("a",h.mine("Nihonbashi"),()=>h.say("e2",{at:h.corps("e")||h.city("Nihonbashi")}));h.once("b",G.mis.g[2]>0,()=>h.say("e4"));}});
CAMP.iv={n:"The Invasions",t:"Hong Kong was fought in December 1941. The others were planned or feared, and never came.",m:["ginline","hkisland","golden","jersey","washdc","olympic","coronet","tokyo"]};
