"use strict";
// ---------- The Allied campaign on land: Stalingrad, Kursk, Sicily, Rome, Saint-Lô, Arnhem, Berlin ----------
MISSIONS.push(
// ================= Stalingrad =================
{id:"stal",n:"Stalingrad",d:"October 1942",s:"Hold the Red October works for 12 minutes, then strike back.",watch:["Red October"],hold:1,ar:.667,
 b:["The German Sixth Army has reached the Volga. What is left of the city is a strip of ruins between Mamayev Kurgan and the river, and behind you there is only water.","Hold the Red October steel works until the tank armies are ready. Ruins are good cover, so keep your infantry in them and let the enemy come to you. Katyushas fire from behind.","When the tanks arrive, the trap closes. Take the north and the south of the city back."],
 o:{n:"su",g:0,map:"stalingrad",slots:{e:"de"},cash:550},hqv:{p:[720,826],e:[720,92]},
 win:"The ring is closed. The Sixth Army is trapped in the city it came to take.",loss:"The Red October works have fallen, and the Germans hold the river bank.",
 goals:[
  MG.keep("Red October",720,"Hold Red October for 12 minutes",{pv:[850,719]}),
  {...MG.take(["Rynok","Beketovka"],"Then free the north and the south of the city",{pv:[390,540]}),f:h=>G.t>=720&&["Rynok","Beketovka"].every(h.mine)?1:0,tx:h=>["Rynok","Beketovka"].filter(h.mine).length+" of 2"+(G.t<720?". The tanks come in "+h.clock(720-G.t):"")},
  {n:"Still hold the station and the square when the tanks arrive",main:0,pv:[589,719],at:h=>["Central Station","Square of the Fallen"].map(h.city).find(c=>!h.mine(c.n))||null,f:h=>G.t>=720?["Central Station","Square of the Fallen"].every(h.mine)?1:-1:0,tx:h=>["Central Station","Square of the Fallen"].filter(h.mine).length+" of 2 held"}],
 place:"Stalingrad, October 1942",sky:["#b9aca0","#77726d",.9],
 intro:[["i1",-1,...MV(720,790,120,12,70,60)],["i2",0,...MV(850,719,95,10,20)],["i3",-1,...MV(720,400,110,12,250,50)],["i4",2,...MV2(560,720,70,9,120,700,735,70,9,80)],["i5",1,...MV2(390,540,100,13,200,1050,540,100,13,340)],["i6",-1,...MV2(740,800,60,8,60,720,780,185,38,44)]],
 act:MSHOW({sh:["e",720,660,260,90,12]}),
 setup(h){G.S.e.gen=3;h.move("p",720,826);h.move("e",720,92);h.own("p","Red October","Central Station","Square of the Fallen");h.own("e","Rynok","Beketovka");h.base("p",["inf","supply","ammo"]);h.base("e");
  h.blds("p",[["bunker",850,650],["bunker",600,655],["gunbat",780,770],["gunbat",660,770],["bunker",720,655]]);
  h.regs("p",[["inf",850,690],["cons",880,670],["at",820,680],["inf",590,690],["cons",560,690],["snp",620,680],["cons",720,690],["rkt",760,800],["eng",690,760]]);
  h.regs("e",[["inf",640,250],["inf",800,250],["mt",720,230],["mort",700,200]]);h.reg("e","inf",390,500,{hold:1});h.reg("e","inf",1050,500,{hold:1});h.reg("e","at",1050,560,{hold:1});},
 ev:[[80,h=>{h.wave("e",["inf","inf","eng"],640,10,h.city("Central Station"));h.say("e1",{at:h.city("Central Station")});}],
  [200,h=>{h.rain("e",850,700,80,26,24);h.wave("e",["inf","inf","mt"],820,10,h.city("Red October"));h.say("e2",{at:h.city("Red October")});}],
  [360,h=>{h.wave("e",["inf","goli","mt"],600,10,h.city("Square of the Fallen"));h.wave("e",["inf","inf"],1430,620,h.city("Red October"));h.say("e3",{at:h.city("Square of the Fallen")});}],
  [420,h=>{G.S.p.money+=150;h.wave("p",["cons","cons","inf"],720,870,null);h.say("e4",{at:{x:720,y:840}});}],
  [540,h=>{h.rain("e",850,700,90,30,26);h.wave("e",["inf","inf","mt","ath"],860,10,h.city("Red October"));h.say("e5",{at:h.city("Red October")});}],
  [720,h=>{const A=h.wave("p",["mt","mt","hvy"],10,560,null),B=h.wave("p",["mt","mt","rkt"],1430,560,null);for(const R of A)order(R,330+R2(-20,20),550+R2(-30,30));for(const R of B)order(R,1110+R2(-20,20),550+R2(-30,30));G.S.p.money+=300;h.free(R=>R.s==="e");h.say("e6",{at:h.city("Rynok")});}]],
 tick(h){h.once("r",h.theirs("Red October"),()=>h.say("e7",{at:h.city("Red October")}));if(!h.theirs("Red October"))G.mis.d.r=0;}},
// ================= Kursk =================
{id:"kursk",n:"Kursk",d:"July 1943",s:"Three belts of defenses, two German bases. Keep Kursk and destroy both headquarters.",watch:["Kursk"],ar:.62,
 b:["Hitler is staking his new tanks on one blow: Operation Citadel, against the bulge in the front at Kursk. You have known for months, and three belts of trenches, guns and mines are waiting.","Two German bases will feed the attack, at Tomarovka and at Belgorod. Let them break themselves on your guns, belt by belt, and don't throw your tanks away early.","When the attack has run out of strength, go over to your own. Both headquarters must go. If Kursk is lost, so is the battle."],
 o:{n:"su",g:2,map:"c_kursk",m2def:"p",cnt:{p:1,e:2},slots:{e:"de",e2:"de"},cash:800},hq:{p:[1950,330],e:[140,350],e2:[150,930]},
 win:"The last great German attack in the east is over, and the road to Kharkov is open.",loss:"The Germans have broken through to Kursk.",
 goals:[
  MG.corps("Destroy both German Corps HQs",{pv:[140,350]}),
  MG.keep("Kursk",0,"Keep Kursk",{pv:[1850,640],done:h=>G.mis.g[0]>0,tx:h=>G.mis.d.lost.Kursk>0?"Retake it within "+Math.ceil(60-G.mis.d.lost.Kursk)+" s":"Held"}),
  {n:"Lose no more than five gun batteries",main:0,pv:[975,620],f:h=>h.left(b=>b.s==="p"&&b.k==="gunbat")<(G.mis.d.gb||10)-5?-1:G.mis.g[0]>0?1:0,tx:h=>Math.max(0,G.mis.d.gb-h.left(b=>b.s==="p"&&b.k==="gunbat"))+" lost"}],
 place:"The Kursk salient, 5 July 1943",sky:["#cfc9a8","#6f93b0",.35],
 intro:[["i1",-1,...MV(1850,640,120,12,300,60)],["i2",-1,...MV2(565,340,95,10,0,620,640,90,10,40)],["i3",0,...MV2(330,560,110,13,20,330,1100,110,13,330)],["i4",-1,...MV(140,350,80,9,330,50)],["i5",2,...MV(960,620,70,9,20,60)],["i6",1,...MV2(1040,860,90,10,200,1900,400,190,38,44)]],
 act:MSHOW({go:[["e",170,0],["e2",170,-60]],sh:["e",600,480,90,200,12]}),
 setup(h){G.S.e.gen=1;G.S.e2.gen=1;G.S.e.winc=G.S.e2.winc=-85;G.S.e2.money=450;G.S.p.winc=70;for(const c of G.cities)c.o="p";h.own("e","Tomarovka");h.own("e2","Belgorod");h.base("p",["inf","arm","supply","ammo","oil"]);h.base("e",["arm","inf","supply","ammo","oil"]);h.base("e2",["mech","inf","supply","ammo","oil"]);
  h.regs("p",[["inf",620,420],["at",640,540],["at",600,740],["inf",640,870],["inf",960,330],["at",1000,700],["mt",1120,800],["mt",1160,840],["inf",1420,500],["at",1430,720],["rkt",1300,560],["hvy",1700,600],["inf",980,560],["at",960,420],["mt",1180,760]]);
  h.regs("e",[["mt",300,330],["hvy",280,390],["mech",310,430],["eng",330,370]]);h.regs("e2",[["mt",320,1020],["mech",300,1080]]);G.mis.d.gb=h.left(b=>b.s==="p"&&b.k==="gunbat");},
 ev:[[70,h=>{h.rain("e",580,480,150,34,30);h.say("e1",{at:{x:590,y:470}});}],
  [120,h=>{h.wave("e",["hvy","mt","eng"],10,420,h.city("Yakovlevo"));h.say("e2",{at:h.city("Yakovlevo")});}],
  [300,h=>{h.wave("e2",["mt","mt","mech"],10,1010,h.city("Rzhavets"));h.say("e3",{at:h.city("Rzhavets")});}],
  [500,h=>{h.wave("e",["hvy","mt","mt"],10,560,h.city("Prokhorovka"));const L=h.wave("p",["mt","mt","mt","ath"],2090,800,null);for(const R of L)order(R,1240+R2(-30,30),850+R2(-40,40));h.say("e4",{at:h.city("Prokhorovka")});}],
  [840,h=>{G.S.p.money+=400;h.wave("p",["mt","hvy","arkt"],2090,420,null);h.say("e5",{at:h.corps("p")||{x:1950,y:330}});}]],
 tick(h){h.once("k",h.theirs("Kursk"),()=>h.say("e6",{at:h.city("Kursk")}));h.once("one",G.t>60&&h.hq("e")!==h.hq("e2"),()=>h.say("e7"));}},
// ================= Sicily =================
{id:"sicily",n:"Sicily",d:"10 July 1943",s:"Your first landing. Get ashore at Gela, and keep the tanks off the beach.",ar:.727,
 b:["Operation Husky puts eight divisions ashore in one morning. Yours is Dime Beach, in front of the town of Gela.","Italian coast divisions hold the pillboxes. Clear them with the ship's guns, infantry and engineers, then bring in the Corps HQ. Behind the plain wait the tanks of the Livorno and Hermann Göring Divisions, and they will come down the road from Niscemi as soon as you are ashore.","Take Gela and the airfield at Ponte Olivo."],
 o:{n:"us",g:3,map:"ld_gela",slots:{e:"it"},ld:true},
 win:"Gela and its airfield are ours. The road into Sicily is open.",loss:"The landing at Gela has been thrown back into the sea.",
 goals:[
  {n:"Get your Corps HQ ashore and set up",main:1,pv:[726,250],at:h=>G.ld.beaches[1],f:h=>h.has("p","corps")?1:0},
  MG.take(["Gela"],"Take Gela",{pv:[750,468]}),
  MG.take(["Ponte Olivo"],"Take the airfield at Ponte Olivo",{pv:[750,872]}),
  {n:"Beat the tank counterattack",main:0,pv:[555,719],at:h=>{const R=G.regs.find(R=>(G.mis.d.tk||[]).includes(R.id)&&R.m.length);return R&&sees("p",R.x,R.y)?R:null;},f:h=>G.mis.d.tk&&!h.alive(G.mis.d.tk)?1:0,tx:h=>G.mis.d.tk?h.alive(G.mis.d.tk)+" regiments left":"They have not come yet"}],
 place:"Gulf of Gela, 10 July 1943",sky:["#d8cba6","#6d9fc0",.3],
 intro:[["i1",-1,...MV(726,110,115,8,300,50)],["i2",0,...MV(726,225,80,9,60,50)],["i3",1,...MV(750,468,110,13,300,60)],["i4",2,...MV(750,872,100,12,20,50)],["i5",3,...MV2(555,719,80,9,230,640,560,80,9,280)],["i6",-1,...MV2(726,150,60,7,70,726,190,190,38,44)]],
 act(h,t){const S=MI.cine;if(!S.g){S.g=1;G.ld.cur=1;for(let i=0;i<3;i++)ld_send("p","inf",1);}S.b=(S.b||3)-.05;if(S.b<=0){S.b=R2(.7,1.6);h.shell("p",726+R2(-140,140),330+R2(-30,80),14,8);}},
 setup(h){G.S.e.gen=0;G.S.e.winc=-30;G.S.p.money+=300;G.ld.cur=1;h.own("e","Gela","Ponte Olivo","Niscemi","Butera");h.regs("e",[["inf",760,440],["inf",750,830],["at",780,850,{natv:"de"}]],{hold:1});},
 ev:[],
 tick(h){const a=h.has("p","corps")||h.mine("Gela");h.once("go",a||G.t>600,()=>h.say("e1"));
  if(h.since("go")>70&&!G.mis.d.tk){const t=G.ld.beaches[1],L=[...h.wave("e",["lt","inf"],430,1085,{x:t.x,y:t.y+150}),...h.wave("e",["mt","mt","mech"],560,1085,{x:t.x,y:t.y+150},{natv:"de"})];G.mis.d.tk=L.map(R=>R.id);h.say("e2",{at:{x:555,y:719}});}
  if(G.mis.d.tk){h.once("nv",h.since("go")>130,()=>{h.say("e3");});if(h.since("nv")>=0&&h.since("nv")<60){const S=G.mis.d;S.ns=(S.ns||0)-.05;if(S.ns<=0){S.ns=1.5;const R=G.regs.find(R=>S.tk.includes(R.id)&&R.m.length&&R.y<640);if(R)h.shell("p",R.x+R2(-26,26),R.y+R2(-26,26),55,13);}}h.once("bt",!h.alive(G.mis.d.tk),()=>h.say("e4"));}}},
// ================= Rome =================
{id:"rome",n:"The Road to Rome",d:"May 1944",s:"Break the Caesar Line, help your ally at Anzio and take Rome.",ar:.7,
 b:["For five months the Germans have held you south of Rome. Cassino has fallen at last, and only the Caesar Line is left between you and the city.","You come up Highway 6 from the east. An American corps is holding the beachhead at Anzio on the coast. The Germans want it gone, so don't leave your ally alone for too long.","Break the line, cross the city to the Tiber and take its heart. Rome is to be taken, not flattened."],
 o:{n:"uk",g:0,map:"c_rome",cnt:{p:2,e:1},slots:{p2:"us",e:"de"},cash:750},hq:{p:[1865,800],p2:[960,1290],e:[205,150]},
 win:"Rome is free, two days before Normandy.",loss:"The attack on Rome has broken down.",
 goals:[
  MG.take(["Monti","Trastevere","Prati"],"Take the heart of Rome",{pv:[420,560]}),
  {n:"Keep the beachhead at Anzio alive",main:1,pv:[960,1290],at:h=>h.corps("p2"),f:h=>!h.hq("p2")?-1:G.mis.g[0]>0?1:0,tx:h=>"Your ally's Corps HQ is standing"},
  MG.by(1500,"Take the city within 25 minutes",h=>G.mis.g[0]>0,{pv:[708,505]})],
 place:"South of Rome, May 1944",sky:["#d3c9ad","#7aa0bd",.35],
 intro:[["i1",-1,...MV(1780,800,70,9,330,60)],["i2",0,...MV(500,560,150,16,300,60)],["i3",-1,...MV2(1415,480,80,9,20,1410,760,80,9,340)],["i4",1,...MV(960,1270,90,11,300,60)],["i5",2,...MV(660,600,80,10,200,50)],["i6",-1,...MV2(1820,800,60,8,20,1780,800,190,38,44)]],
 act:MSHOW({go:[["p",-120,0]],sh:["p",1410,620,40,170,14]}),
 setup(h){G.S.e.gen=0;G.S.p2.gen=3;h.base("p");h.base("p2",["inf","supply","ammo"]);h.base("e");h.own("p2","Anzio");for(const n of["Prati","Trastevere","Monti","Tor Sapienza","Cinecitta","Ciampino","Testaccio","Aprilia"])h.own("e",n);
  h.regs("p",[["inf",1740,760],["inf",1740,820],["eng",1750,790],["mt",1790,750],["mt",1790,850],["art",1830,870],["at",1770,880]]);h.regs("p2",[["inf",900,1230],["inf",980,1225],["at",940,1240],["mt",930,1280],["abn",860,1260]]);
  h.regs("e",[["inf",1390,540],["at",1385,680],["inf",1390,800],["inf",1165,520],["inf",708,540],["at",500,600],["inf",1160,1110],["inf",1180,1240]],{hold:1});h.regs("e",[["mt",620,700],["ath",600,760]]);},
 ev:[[90,h=>h.say("e1",{at:{x:1410,y:640}})],
  [270,h=>{const t=h.corps("p2")||{x:960,y:1290};h.rain("e",t.x,t.y-60,90,20,24,38);h.wave("e",["inf","inf","mt"],700,1100,t);h.say("e2",{at:t});}],
  [620,h=>{const t=h.corps("p2")||{x:960,y:1290};h.wave("e",["mt","inf","ath"],1380,1120,t);h.say("e3",{at:t});}],
  [900,h=>{h.free(R=>R.s==="e");h.say("e4");}]],
 tick(h){h.once("ln",["Tor Sapienza","Cinecitta"].some(h.mine),()=>{h.say("e5",{at:h.city("Monti")});G.S.p.money+=200;});h.once("rv",h.mine("Monti"),()=>h.say("e6",{at:{x:490,y:463}}));}},
// ================= Breakout =================
{id:"breakout",n:"Normandy Breakout",d:"July 1944",s:"Take Saint-Lô through the hedgerows, then open the road south.",ar:.765,
 b:["Seven weeks after D-Day the front is stuck in the hedgerows. Every field is a little fortress. The town of Saint-Lô is the knot where all the roads meet.","Two hills look down on it, Hill 122 and Hill 192, and the Germans have bunkers on both. Cross the Elle, take the hills or go round them, and take the town.","Then comes Operation Cobra: the bombers open a hole, and the tanks go through it."],
 o:{n:"us",g:1,map:"c_breakout",slots:{e:"de"},cash:1000},
 win:"The front is broken. Patton's tanks are rolling into Brittany.",loss:"The attack has died in the hedgerows.",
 goals:[
  MG.take(["Saint-Lô"],"Take Saint-Lô",{pv:[815,690]}),
  MG.take(["Canisy","Torigni"],"Then open the road south: Canisy and Torigni",{pv:[330,880],at:h=>G.mis.g[0]>0?["Canisy","Torigni"].map(h.city).find(c=>!h.mine(c.n))||null:null}),
  {n:"Clear the bunkers on both hills",main:0,pv:[1190,490],at:h=>G.blds.find(b=>G.mis.d.hl.includes(b.id)&&b.hp>0)||null,f:h=>h.left(b=>G.mis.d.hl.includes(b.id))?0:1,tx:h=>h.left(b=>G.mis.d.hl.includes(b.id))+" left"}],
 place:"Normandy, July 1944",sky:["#c3ccc4","#7f9aa5",.6],
 intro:[["i1",-1,...MV(1000,190,80,9,300,60)],["i2",0,...MV(815,690,110,13,30,50)],["i3",2,...MV2(905,470,95,13,120,1190,470,125,16,250)],["i4",-1,...MV(1090,420,55,8,250,60)],["i5",1,...MV2(380,860,100,13,30,1330,900,100,13,330)],["i6",-1,...MV2(1000,170,60,8,60,1000,210,190,38,44)]],
 act:MSHOW({go:[["p",0,90]],sh:["p",1000,500,260,60,14]}),
 setup(h){G.S.e.gen=3;G.S.e.winc=-30;G.S.p.winc=30;h.base("p");h.base("e");h.own("p","Airel","Saint-Clair-sur-l'Elle");for(const n of["Saint-Lô","Pont-Hébert","Couvains","Canisy","Torigni","Bérigny"])h.own("e",n);
  G.mis.d.hl=G.blds.filter(b=>b.s==="e"&&b.k==="bunker"&&(Math.hypot(b.x-905,b.y-500)<75||Math.hypot(b.x-1240,b.y-500)<100)).map(b=>b.id);
  h.regs("p",[["inf",960,250],["inf",1040,250],["inf",1120,240],["eng",1000,240],["mt",940,210],["mt",1060,210],["arh",1000,180],["at",1180,230]]);
  h.regs("e",[["inf",815,650],["inf",1120,570],["at",900,560],["inf",440,430],["inf",1260,560],["abn",960,600]],{hold:1});h.regs("e",[["mt",900,900],["ath",1000,880]]);},
 ev:[[100,h=>h.say("e1",{at:{x:1000,y:420}})],[420,h=>{h.wave("e",["hvy","mech","inf"],1690,820,{x:1120,y:600});h.say("e2",{at:{x:1400,y:760}});}]],
 tick(h){h.once("lo",h.mine("Saint-Lô"),()=>{h.say("e3",{at:h.city("Saint-Lô")});h.rain("p",700,960,130,60,40,60);h.rain("p",1060,920,130,50,40,60);});
  if(h.since("lo")>45)h.once("co",1,()=>{const L=h.wave("p",["mt","mt","mech","ath"],1000,10,null);for(const R of L)order(R,1000+R2(-60,60),260+R2(-20,20));G.S.p.money+=300;h.free(R=>R.s==="e");h.say("e4",{at:{x:1000,y:200}});});}},
// ================= Market Garden =================
{id:"market",n:"Market Garden",d:"September 1944",s:"Reach the paratroopers at the bridge of Arnhem within 20 minutes, and hold it.",ar:.593,
 b:["Montgomery's boldest plan: three airborne divisions seize the bridges over the Maas, the Waal and the Rhine, and you drive one tank corps over them all the way into Germany.","The last bridge is at Arnhem. The 1st Airborne has landed there with light guns and two days of food. They didn't expect to find two SS panzer divisions.","One road, three rivers, twenty minutes. Don't stop for anything you can go around."],
 o:{n:"uk",g:0,map:"arnhem",slots:{e:"de"},cash:700},watch:["Arnhem"],hq:{p:[120,480],e:[1510,800]},
 win:"The bridge is held and the tanks are over the Rhine. The war may be over by Christmas after all.",loss:"The bridge at Arnhem has been lost. It was a bridge too far.",
 goals:[
  {n:"Reach the paratroopers at Arnhem within 20 minutes",main:1,pv:[1250,288],at:h=>h.city("Arnhem"),f:h=>{const c=h.city("Arnhem");if(G.t>20&&h.mine("Arnhem")&&h.near("p",c.x,c.y,150).some(R=>!(G.mis.d.ab||[]).includes(R.id)&&R.k!=="abn"&&R.k!=="habn"&&!R.pz))return 1;return G.t>=1200?-1:0;},tx:h=>h.clock(1200-G.t)+" left"+(h.mine("Arnhem")?"":". Arnhem is in German hands")},
  {n:"Then hold the bridge for 4 minutes",main:1,pv:[1117,229],at:h=>G.mis.g[0]>0&&!h.mine("Arnhem")?h.city("Arnhem"):null,f:h=>(G.mis.d.h||0)>=240?1:(G.mis.d.lost.Arnhem||0)>=60&&G.mis.g[0]>0?-1:0,tx:h=>G.mis.g[0]>0?h.clock(240-(G.mis.d.h||0))+" left":"Starts when you get there"},
  {n:"At least three of the five airborne regiments survive",main:0,pv:[1180,250],f:h=>h.alive(G.mis.d.ab)<3?-1:G.mis.g[1]>0?1:0,tx:h=>h.alive(G.mis.d.ab)+" of 5 left"}],
 auto:h=>{for(const R of G.regs)if(R.s==="p"&&!isT(R)&&!R.mih&&G.t-R.last>6&&G.t>40){const c=h.city("Arnhem");if(R.mode==="idle")order(R,c.x-30+R2(-20,20),c.y+R2(-20,20));}},
 place:"Holland, 17 September 1944",sky:["#c9cfc9","#8099a8",.6],
 intro:[["i1",-1,...MV(190,480,80,9,330,60)],["i2",0,...MV2(588,428,90,10,20,810,480,90,10,340)],["i3",-1,...MV(1250,288,100,12,30,60)],["i4",2,...MV(1190,262,60,8,100,60)],["i5",-1,...MV2(1500,760,80,10,200,1380,560,80,10,230)],["i6",-1,...MV2(180,480,60,8,20,220,480,190,38,44)]],
 act:MSHOW({go:[["p",120,0,R=>R.x<400],["e",-90,-120]],sh:["e",1230,300,110,80,10]}),
 setup(h){G.S.e.gen=3;G.S.e.winc=-60;h.base("p",["inf","arm","supply","ammo","oil"]);h.base("e",["inf","mech","supply","ammo","oil"]);h.own("e","Eindhoven","Nijmegen","Lent");h.own("p","Arnhem");
  h.regs("p",[["mt",260,450],["mt",260,510],["mt",230,480],["mech",220,430],["mech",220,530],["ath",200,480],["eng",250,480],["aah",180,500]]);
  const L=h.regs("p",[["abn",1230,250],["abn",1290,270],["abn",1210,310],["habn",1170,240],["abn",1260,330]],{hold:1});G.mis.d.ab=L.map(R=>R.id);h.blds("p",[["bunker",1300,330],["bunker",1310,250],["gunbat",1230,280]]);
  h.regs("p",[["abn",600,395],["abn",560,470]]);
  h.regs("e",[["inf",370,640],["at",400,620],["inf",642,500],["at",690,520],["inf",977,400],["inf",1010,480],["inf",520,420],["at",540,700],["ath",860,470],["at",850,760],["at",800,180],["inf",1060,520],["mt",1070,560],["at",1060,210]],{hold:1});h.blds("e",[["bunker",610,500],["gunbat",690,440],["bunker",845,500],["bunker",850,455],["gunbat",890,490],["bunker",1065,505],["gunbat",1085,545],["bunker",1070,240],["bunker",800,205]]);},
 ev:[[60,h=>h.say("e1",{at:h.city("Arnhem")})],
  [170,h=>{h.wave("e",["inf","mt"],1610,440,h.city("Arnhem"));h.say("e2",{at:h.city("Arnhem")});}],
  [330,h=>{const c=h.city("Arnhem");h.drop("p","aid",c.x-20,c.y-20);h.say("e3",{at:c});}],
  [450,h=>{h.wave("e",["inf","ath","mech"],1610,200,h.city("Arnhem"));h.wave("e",["inf","at"],700,950,{x:642,y:530});h.say("e4",{at:h.city("Nijmegen")});}],
  [720,h=>{h.wave("e",["hvy","inf","inf"],1610,400,h.city("Arnhem"));h.say("e5",{at:h.city("Arnhem")});}],
  [960,h=>h.say("e6")]],
 tick(h,dt){const S=G.mis.d;if(G.mis.g[0]>0){if(h.mine("Arnhem"))S.h=(S.h||0)+dt;h.once("rc",1,()=>{h.wave("e",["hvy","inf","inf"],1610,330,h.city("Arnhem"));h.say("e8",{at:h.city("Arnhem")});});}
  h.once("nj",h.mine("Nijmegen"),()=>{h.say("e7",{at:{x:810,y:480}});G.S.p.money+=250;});}},
// ================= Berlin =================
{id:"berlin",n:"Berlin",d:"April 1945",s:"The last battle. Fight through the barricades to the heart of the city.",ar:.667,
 b:["Two and a half million men are closing on Berlin. What is left of the German army is behind barricades, in cellars and up in the flak towers, and it will not give up before the center falls.","Only the main roads are open, and a dug-in tank covers every one. The flak towers fire on whatever they see. Let the Katyushas and the heavy tanks speak first, and send infantry in with the tanks.","Zhukov and Konev both want to be first at the Reichstag. Tempelhof airfield would cut off the last way out."],
 o:{n:"su",g:3,map:"berlin",m2def:"e",cnt:{p:2,e:1},slots:{p2:"su",e:"de"},cash:900},hq:{p:[120,300],p2:[120,690],e:[1320,480]},
 win:"The red flag is flying over the Reichstag. The war in Europe is over.",loss:"The assault on Berlin has been beaten off.",
 goals:[
  MG.take(["Potsdamer Platz","Alexanderplatz"],"Take the heart of the city",{pv:[720,480]}),
  MG.corps("Destroy the last German headquarters",{pv:[1320,480]}),
  {n:"Take Tempelhof before Potsdamer Platz",main:0,pv:[590,768],at:h=>h.city("Tempelhof"),f:h=>h.mine("Tempelhof")?1:h.mine("Potsdamer Platz")?-1:0}],
 place:"Berlin, 23 April 1945",sky:["#a9a199","#6d6a69",.95],
 intro:[["i1",-1,...MV(180,310,80,9,330,60)],["i2",0,...MV(720,480,120,14,30,60)],["i3",-1,...MV2(453,472,70,9,190,470,300,80,10,160)],["i4",-1,...MV(1076,622,80,10,200,60)],["i5",2,...MV(590,768,95,12,300,60)],["i6",1,...MV2(1290,480,80,10,200,260,420,190,38,44)]],
 act:MSHOW({go:[["p",120,40],["p2",120,0]],sh:["p",600,480,160,240,18]}),
 setup(h){G.S.e.gen=3;G.S.p2.gen=1;h.base("p",["inf","arm","supply","ammo","oil"]);h.base("p2",["inf","supply","ammo"]);h.base("e",["inf","mech","supply","ammo","oil"]);for(const c of G.cities)c.o="e";
  h.regs("p",[["inf",260,290],["inf",260,350],["hvy",230,320],["mt",220,260],["mt",220,380],["rkt",180,350],["eng",270,320],["snp",250,400]]);h.regs("p2",[["inf",250,680],["cons",250,740],["mt",220,700],["rkt",180,720]]);
  h.regs("e",[["inf",390,600],["inf",560,230],["at",600,420],["inf",720,440],["inf",680,520],["inf",590,720],["at",850,230],["inf",860,180],["inf",864,730]],{hold:1});h.regs("e",[["kt",1000,480],["mt",1050,350]]);},
 ev:[[6,h=>h.rain("p",560,420,190,60,45,40)],[100,h=>h.say("e1",{at:{x:470,y:330}})],
  [400,h=>{h.wave("e",["inf","goli","inf"],1430,760,h.city("Tempelhof"));h.say("e2",{at:h.city("Tempelhof")});}],
  [700,h=>{h.wave("p",["hvy","mt","inf","arkt"],10,300,null);h.say("e3",{at:{x:80,y:300}});}],
  [900,h=>h.free(R=>R.s==="e")]],
 tick(h){h.once("tp",h.mine("Tempelhof"),()=>h.say("e4",{at:h.city("Tempelhof")}));h.once("pp",h.mine("Potsdamer Platz"),()=>h.say("e5",{at:h.city("Alexanderplatz")}));}});
