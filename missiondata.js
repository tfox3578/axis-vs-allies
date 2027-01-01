"use strict";
// ---------- The missions ----------
const MI_near=(s,x,y,r)=>G.regs.some(R=>R.s===s&&!isT(R)&&!(R.fly>0)&&!R.rout&&Math.hypot(R.x-x,R.y-y)<r);
MISSIONS.push(
// ================= El Alamein =================
{id:"alamein",n:"El Alamein",d:"23 October 1942",s:"Break Rommel's line in the desert and destroy his headquarters.",
 b:["Rommel's army is dug in between the sea and the Qattara Depression, behind a belt of mines his men call the Devil's Gardens. There is no way round. You have to go through.","Your guns open the battle. Send engineers ahead to lift the mines, or keep to the roads. The Italians hold the south and two panzer regiments wait behind the line. They will come when you break in.","The Australians are on their way along the coast road."],
 o:{n:"uk",g:0,map:"alamein",slots:{e:"de"},cash:650},
 win:"The line is broken and the Afrika Korps is in full retreat to the west.",loss:"The attack has failed. Your headquarters is gone and the road to Cairo lies open.",
 goals:[
  {n:"Destroy Rommel's Corps HQ",main:1,pv:[1320,480],up:50,at:h=>h.corps("e"),f:h=>h.hq("e")?0:1},
  {n:"Take both oil towns",main:0,pv:[683,382],at:h=>["Deir el Shein","Bab el Qattara"].map(h.city).find(c=>c.o!=="p"),f:h=>["Deir el Shein","Bab el Qattara"].every(n=>h.city(n).o==="p")?1:0,tx:h=>["Deir el Shein","Bab el Qattara"].filter(n=>h.city(n).o==="p").length+" of 2"}],
 place:"Egypt, 23 October 1942",sky:["#dccba2","#6f9cbd",.25],
 intro:[["i1",-1,[285,441,46,8,25],[318,446,58,10,-28]],["i2",0,[1290,470,125,15,150],[1322,478,80,9,205]],["i3",-1,[575,425,52,8,205],[650,420,70,12,172]],["i4",1,[685,382,120,13,35],[685,388,92,9,95]],["i5",-1,[718,440,44,7,200],[738,345,62,10,160]],["i7",-1,[772,728,38,8,160],[768,705,56,10,215]],["i6",-1,[330,385,48,8,-30],[150,480,185,38,44]]],
 act(h,t){const S=MI.cine;S.b=(S.b||0)-.05;if(S.b<=0&&t>12){S.b=R2(.12,.35);const L=G.blds.filter(b=>b.s==="e"&&b.x<900),b=L[Math.random()*L.length|0];if(b)h.shell("p",b.x+R2(-40,40),b.y+R2(-40,40),20);}if(!S.g){S.g=1;for(const R of G.regs)if(R.s==="p")order(R,R.x+90,R.y,"mv");for(const R of G.regs)if(R.mip)order(R,R.x-140,R.y,"mv");}},
 setup(h){G.S.e.gen=2;
  // the Devil's Gardens
  G.M.m2=({lm:[],dt:[],sol:[],pr:[],pt:[],wk:[],tr:[],...(G.M.m2||{}),mf:[[625,425],[600,205],[690,300],[560,440],[615,600],[690,690],[600,745],[730,160]].map(([x,y])=>({x,y,r:44}))});G.m2={def:"e",rule:"mines"};G.m2.mn=[];for(const z of G.M.m2.mf)for(let i=0,t=0;i<15&&t<200;t++){const a=R2(0,6.2832),r=Math.sqrt(Math.random())*z.r,x=z.x+Math.cos(a)*r,y=z.y+Math.sin(a)*r;if(blk(x,y)||nearLane(x,y,6)||G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<66))continue;G.m2.mn.push({x,y,s:"e"});i++;}
  for(const n of["Deir el Shein","Bab el Qattara","El Hammam"])h.city(n).o="e";h.city("El Daba").o="p";
  // the German and Italian line
  for(const[q,x,y]of[["bunker",745,215],["bunker",735,335],["bunker",715,440],["bunker",800,560],["bunker",765,690],["gunbat",800,265],["gunbat",815,410],["gunbat",835,705],["aabat",850,330],["aabat",880,560]])h.put("e",q,x,y);
  for(const[q,x,y,o]of[["inf",765,180],["at",780,245],["inf",690,385],["at",740,410],["inf",756,580,{natv:"it"}],["at",800,620,{natv:"it"}],["inf",770,730,{natv:"it"}]])h.reg("e",q,x,y,{hold:1,...o});
  for(const[q,x,y]of[["mt",1090,330],["mt",1100,610],["ath",1120,470]]){const R=h.reg("e",q,x,y,{hold:1});if(R)R.mip=1;}
  for(const q of["inf","mech","supply","ammo","oil"])h.put("e",q,1320+(q==="inf"?-20:q==="mech"?-10:60),480+({inf:110,mech:-110,supply:60,ammo:-60,oil:0})[q]);
  // the Eighth Army
  for(const q of["inf","mech","supply","ammo","oil"])h.put("p",q,120+(q==="inf"?15:q==="mech"?10:-60),480+({inf:-110,mech:110,supply:-55,ammo:50,oil:0})[q]);
  for(const[q,x,y]of[["inf",330,360],["inf",330,410],["inf",340,600],["eng",300,385],["eng",310,620],["mt",270,440],["mt",270,520],["art",230,480]])h.reg("p",q,x,y);},
 ev:[  [75,h=>h.say("e1",{at:{x:625,y:425}})],
  [360,h=>{const L=h.wave("p",["inf","inf","inf","mt"],20,130,null,{});for(const R of L)order(R,260+R2(-20,20),170+R2(-30,30),"mv");h.say("e2",{at:{x:120,y:150}});}]],
 tick(h,dt){const S=G.mis.d;
  // the opening barrage falls on the line for a minute
  if(G.t>5&&G.t<70){S.b=(S.b||0)-dt;if(S.b<=0){S.b=R2(.25,.6);const L=G.blds.filter(b=>b.s==="e"&&b.x<900),b=L[Math.random()*L.length|0];if(b)h.shell("p",b.x+R2(-34,34),b.y+R2(-34,34),38);}}
  // the panzers come when an oil town falls, or after eight minutes
  const c=["Deir el Shein","Bab el Qattara"].map(h.city).find(c=>c.o==="p");if(!S.pz&&(c&&G.t>120||G.t>480)){S.pz=1;const t=c||h.city("El Daba");h.go(R=>R.mip,t.x,t.y);h.say("e3",{at:t});}
  if(S.pz&&!S.fr&&G.t>660){S.fr=1;h.free(R=>R.s==="e");}}},
// ================= Bastogne =================
{id:"bulge",n:"Battle of the Bulge",d:"20 December 1944",s:"You are surrounded at Bastogne. Hold the town for 20 minutes.",time:1200,hold:1,hqv:{p:[635,470]},
 b:["The German army has broken through the Ardennes, and every road it needs runs through Bastogne. The 101st Airborne reached the town first. Now it is surrounded.","The Germans will attack from every side, each time harder than the last. Fog keeps our aircraft on the ground, so supplies and money are short until the sky clears.","Dig in, keep your regiments close enough to help each other, and hold. Patton is turning his army north to reach you."],
 o:{n:"us",g:1,map:"bastogne",slots:{e:"de"},cash:450},
 win:"The 4th Armored has broken through from the south. Bastogne held.",loss:"Bastogne has fallen, and the road to the Meuse is open.",
 goals:[
  {n:"Hold Bastogne for 20 minutes",main:1,pv:[720,480],at:h=>h.city("Bastogne"),f:h=>G.mis.d.lost>=60?-1:G.t>=1200?1:0,tx:h=>G.mis.d.lost>0?"The Germans are in the town! Retake it within "+Math.ceil(60-G.mis.d.lost)+" s":h.clock(1200-G.t)+" left"},
  {n:"Keep all four villages for the first 10 minutes",main:0,pv:[1050,326],at:h=>["Bourcy","Wardin","Bertogne","Champs"].map(h.city).find(c=>c.o!=="p"),f:h=>Object.values(G.mis.d.v||{}).some(t=>t>=60)?-1:G.t>=600?1:0,tx:h=>{const L=["Bourcy","Wardin","Bertogne","Champs"].filter(n=>h.city(n).o!=="p");return L.length?L.join(", ")+" lost: retake within "+Math.ceil(60-Math.max(...L.map(n=>(G.mis.d.v||{})[n]||0)))+" s":h.clock(600-G.t)+" left";}}],
 place:"Belgium, 20 December 1944",sky:["#c9d0d6","#8b99a6",.85],
 intro:[["i1",-1,[745,515,48,8,70],[770,495,66,11,125]],["i2",0,[720,480,150,16,200],[720,480,105,10,285]],["i3",1,[1035,340,95,12,20],[1048,330,66,9,90]],["i4",-1,[1235,410,48,8,190],[1290,470,80,12,150]],["i5",-1,[617,748,44,8,285],[614,722,56,11,245]],["i6",-1,[770,500,46,8,330],[665,475,185,38,44]]],
 act(h,t){const S=MI.cine;if(!S.g){S.g=1;for(const R of h.wave("p",["mt","mt","ath","mt"],618,765,null))order(R,612,655,"mv");for(const R of G.regs)if(R.s==="e")order(R,R.x-150,R.y,"mv");}S.b=(S.b||4)-.05;if(S.b<=0){S.b=R2(1.2,3);h.shell("e",720+R2(-130,130),480+R2(70,130)*(Math.random()<.5?-1:1),8);}},
 setup(h){G.S.e.gen=3;G.mis.d.v={};G.S.p.winc=-65;
  G.blds=G.blds.filter(b=>b.s!=="p");G.regs=G.regs.filter(R=>R.s!=="p");{const c=h.put("p","corps",635,470);G.hq0={x:c.x,y:c.y};}
  for(const c of G.cities)c.o="p";
  for(const[q,x,y]of[["inf",600,520],["abn",640,400],["supply",700,565],["supply",585,440],["ammo",690,400],["bunker",805,455],["bunker",790,545],["bunker",560,385],["bunker",690,620],["gunbat",765,410],["gunbat",600,585],["aabat",745,560]])h.put("p",q,x,y);
  for(const[q,x,y]of[["abn",1030,345],["abn",830,600],["abn",585,350],["abn",410,620],["abn",760,455],["inf",770,500],["at",790,490],["mt",740,520],["arh",690,505],["eng",720,540]])h.reg("p",q,x,y);
  for(const q of["inf","mech","supply","ammo","oil"])h.put("e",q,1340+(q==="inf"||q==="mech"?-10:50),480+({inf:110,mech:-110,supply:60,ammo:-60,oil:0})[q]);for(const[q,x,y]of[["bunker",1235,420],["bunker",1235,550],["gunbat",1260,490]])h.put("e",q,x,y);
  for(const[q,x,y]of[["inf",1240,400],["inf",1240,570],["ath",1260,480]])h.reg("e",q,x,y);},
 ev:[  [130,h=>{h.wave("e",["inf","inf","lt"],1430,300,h.city("Bourcy"));h.say("e1",{at:h.city("Bourcy")});}],
  [290,h=>{h.wave("e",["inf","inf","mech","at"],1430,640,h.city("Wardin"));h.say("e2",{at:h.city("Wardin")});}],
  [420,h=>h.say("e3")],
  [432,h=>h.say("e4")],
  [470,h=>{h.wave("e",["inf","inf","mt","ath"],10,360,h.city("Champs"));h.say("e5",{at:h.city("Champs")});}],
  [610,h=>{G.S.p.winc=-35;G.S.p.money+=300;const c=h.corps("p")||h.city("Bastogne");h.drop("p","aid",c.x-10,c.y+30);h.say("e6",{at:c});}],
  [700,h=>{h.wave("e",["inf","inf","ath","mt"],400,950,h.city("Bertogne"));h.say("e7",{at:h.city("Bertogne")});}],
  [850,h=>{const c=h.city("Bastogne");h.wave("e",["inf","mt","ath"],1430,330,c);h.wave("e",["inf","inf","mt"],10,470,c);h.say("e8",{at:c});}],
  [1000,h=>{const c=h.city("Bastogne");h.wave("e",["inf","inf","hvy"],1430,560,c);h.wave("e",["inf","mt","mt"],10,300,c);h.say("e9",{at:c});}],
  [1080,h=>{const c=h.city("Bastogne"),L=h.wave("p",["mt","mt","ath","mt"],640,950,null);for(const R of L)order(R,c.x+R2(-40,40),c.y+90+R2(-15,15));h.say("e10",{at:{x:640,y:900}});}]],
 tick(h,dt){const S=G.mis.d,c=h.city("Bastogne");S.lost=c.o&&c.o!=="p"?(S.lost||0)+dt:0;if(G.t<600)for(const n of["Bourcy","Wardin","Bertogne","Champs"])S.v[n]=h.city(n).o!=="p"?(S.v[n]||0)+dt:0;}},
// ================= D-Day =================
{id:"dday",n:"D-Day",d:"6 June 1944",s:"Land at Omaha, get up the bluffs and open the way inland.",ar:.52,
 b:["Omaha is six kilometers of open sand under a wall of bluffs, and the bombers have missed it. The bunkers at the exits are still alive.","Your battleship carries the landing craft. Use her guns, land infantry and engineers first, and clear the bunkers at an exit before anything drives through. The Corps HQ can only come ashore once, and it can't unpack near a living bunker.","The big guns on the cliff to the east shell every beach they can see. The Rangers have asked for them."],
 o:{n:"us",g:1,map:"ld_dday",slots:{e:"de"},ld:true},
 win:"The beachhead is secure. The way into France is open.",loss:"The landing has been thrown back into the sea.",
 goals:[
  {n:"Destroy the beach defenses at Omaha",main:1,pv:[1014,300],at:h=>{const q=ld_left(1).L[0];return q||null;},f:h=>ld_left(1).L.length?0:1,tx:h=>ld_left(1).L.length+" bunkers and guns left"},
  {n:"Get your Corps HQ ashore and set up",main:1,pv:[960,420],at:h=>{const B=G.ld.beaches[1];return{x:B.x,y:B.y};},f:h=>h.has("p","corps")?1:0},
  {n:"Take Saint-Laurent",main:1,pv:[1050,501],at:h=>h.city("Saint-Laurent"),f:h=>h.city("Saint-Laurent").o==="p"?1:0},
  {n:"Silence the cliff battery",main:0,pv:[1312,272],at:h=>G.blds.find(b=>b.m2t==="bat"&&b.hp>0)||null,f:h=>G.blds.some(b=>b.m2t==="bat"&&b.hp>0)?0:1,tx:h=>G.blds.filter(b=>b.m2t==="bat"&&b.hp>0).length+" guns left"}],
 place:"Omaha Beach, Normandy, 6 June 1944",sky:["#b9c4c8","#6d818c",.8],
 intro:[["i1",-1,[1014,95,115,8,300],[1014,105,80,6,250]],["i2",0,[970,262,62,7,262],[1050,268,70,9,285]],["i3",1,[1000,222,95,12,20],[1014,228,75,9,60]],["i4",2,[1046,440,110,15,300],[1050,498,105,11,350]],["i5",3,[1275,250,58,8,300],[1315,236,72,9,250]],["i6",-1,[1000,282,46,8,75],[1018,272,56,8,105]],["i7",-1,[1014,140,60,7,70],[1014,175,190,38,44]]],
 act(h,t){const S=MI.cine;if(!S.g){S.g=1;G.ld.cur=1;for(let i=0;i<3;i++)ld_send("p","inf",1);}S.b=(S.b||7)-.05;if(S.b<=0){S.b=R2(.7,1.8);h.shell("p",1014+R2(-120,120),300+R2(-20,60),15,8);}},
 setup(h){G.S.e.gen=3;G.ld.cur=1;},
 ev:[  [240,h=>{G.S.p.money+=150;h.say("e1");}],
  [330,h=>h.say("e2")]]});
