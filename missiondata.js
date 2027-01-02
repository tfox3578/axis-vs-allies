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
 o:{n:"us",g:1,map:"bastogne",slots:{e:"de"},cash:600},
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
 b:["Omaha is six kilometers of open sand under a wall of bluffs, and the bombers have missed it. The bunkers at the exits are still alive.","Your troop carrier sends the landing craft, and the battleship covers them. Use her guns, land infantry and engineers first, and clear the bunkers at an exit before anything drives through. The Corps HQ can only come ashore once, and it can't unpack near a living bunker.","The big guns on the cliff to the east shell every beach they can see. The Rangers have asked for them.","Saint-Laurent, above the beach, is garrisoned. Expect bunkers and dug in infantry, and a reserve behind them: bring tanks or guns before you go in."],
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
 // Saint-Laurent has a garrison that stays and digs in (his F9, 2 Jan 2027): two bunkers and an anti-tank gun on the side of the beach, infantry and a machine gun regiment between the houses
 setup(h){G.S.e.gen=3;G.ld.cur=1;const c=h.city("Saint-Laurent");for(const[x,y]of[[-64,-66],[58,-74]])h.put("e","bunker",c.x+x,c.y+y);
  const mg=Object.keys(RG.de).find(k=>RG.de[k].m.some(q=>UN.de[q[0]]&&UN.de[q[0]].mdl==="mg")&&RG.de[k].hq==="inf"),at=Object.keys(RG.de).find(k=>RG.de[k].m.some(q=>UN.de[q[0]]&&UN.de[q[0]].mdl==="at"));
  for(const[k,x,y]of[["inf",-34,-44],["inf",36,-46],[mg||"inf",2,-58],[at||"inf",0,40]]){const R=h.reg("e",k,c.x+x,c.y+y,{hold:1});if(R){guard(R,R.x,R.y);R.still=99;}}},
 ev:[  [240,h=>{G.S.p.money+=150;h.say("e1");}],
  [330,h=>h.say("e2")]],
 // once the beach is lost the reserve at Trevieres comes up the road to the town
 tick(h){const c=h.city("Saint-Laurent"),n=!ld_left(1).L.length;h.once("rs",n,()=>{const q=h.city("Trevieres");h.wave("e",["lt","inf"],q.x,q.y-60,{x:c.x,y:c.y-30});msg("German reserves are moving up to Saint-Laurent",c);});}},
// ================= Guadalcanal =================
{id:"guadal",n:"Guadalcanal",d:"7 August 1942",s:"A few Marines and no base. Take the airfield, then hold it for 10 minutes.",ar:.682,hold:1,nohq:1,hqv:{p:[1500,235]},
 b:["The Japanese are building an airfield on Guadalcanal. From it they could cut the road to Australia. The Marines have come ashore at Red Beach to take it first.","You begin with what came off the boats, and no headquarters. Take the camp beside the runway. Once the field is yours the Seabees dig in around it and your Corps HQ comes up from the beach.","Then the counterattacks begin: over the Tenaru in the east, over the ridge in the south and along the coast from the west."],
 o:{n:"us",g:2,map:"c_guadalcanal",slots:{e:"jp"},cash:450},
 win:"Henderson Field is open. The first fighters have landed.",loss:"The Marines on Guadalcanal have been wiped out.",
 place:"Solomon Islands, 7 August 1942",sky:["#c3d3d2","#5f93b0",.5],
 intro:[["i1",-1,[1500,250,62,8,40],[1470,262,70,11,100]],["i2",0,[1100,540,120,15,330],[1030,505,95,11,20]],["i3",1,[905,412,80,12,210],[920,420,66,10,275]],["i4",-1,[170,400,62,9,300],[135,420,76,13,345]],["i5",2,[330,300,120,15,20],[200,400,120,17,330]],["i6",-1,[1490,255,50,8,210],[1480,245,180,38,44]]],
 act(h,t){const S=MI.cine;if(!S.g){S.g=1;for(const R of G.regs)if(R.s==="p")order(R,R.x-130,R.y+40,"mv");h.reg("e","inf",200,430);for(const R of G.regs)if(R.s==="e"&&R.x<400)order(R,R.x+120,R.y-20,"mv");}},
 goals:[
  {n:"Take Henderson Field",main:1,pv:[905,410],at:h=>h.city("Henderson Field"),f:h=>h.city("Henderson Field").o==="p"?1:0},
  {n:"Hold the field for 10 minutes",main:1,pv:[1040,525],at:h=>G.mis.g[0]>0&&h.city("Henderson Field").o!=="p"?h.city("Henderson Field"):null,f:h=>(G.mis.d.h||0)>=600?1:0,tx:h=>!G.mis.g[0]?"Starts when you take it":h.city("Henderson Field").o!=="p"?"Lost! The clock has stopped at "+h.clock(600-(G.mis.d.h||0)):h.clock(600-(G.mis.d.h||0))+" left"},
  {n:"Destroy the Japanese Corps HQ",main:0,pv:[130,420],up:50,at:h=>h.corps("e"),f:h=>h.hq("e")?0:1}],
 setup(h){G.S.e.gen=0;G.S.p.winc=0;const ring=(b)=>Math.hypot(b.x-1040,b.y-500)<290;
  G.mis.d.r=G.blds.filter(b=>b.s==="e"&&ring(b)).map(b=>[b.k,b.x,b.y]);
  G.blds=G.blds.filter(b=>b.s!=="p"&&(!ring(b)||b.k==="bunker"&&b.x>1180&&b.y>300));G.regs=G.regs.filter(R=>R.s!=="p");
  h.put("p","supply",1535,225);for(const[q,x,y]of[["mar",1480,225],["mar",1475,265],["mar",1500,300],["mar",1455,300],["at",1440,250],["eng",1515,255],["mort",1525,285]])h.reg("p",q,x,y);
  for(const c of G.cities)c.o=c.n==="Matanikau"||c.n==="Henderson Field"?"e":null;
  G.S.e.winc=-70;G.S.e.money=200;h.reg("e","inf",930,440,{hold:1});h.reg("e","inf",1120,470,{hold:1});h.reg("e","cmdo",240,400);
  for(const q of["inf","supply","ammo","oil"])h.put("e",q,130+({inf:20,supply:-50,ammo:-50,oil:-60})[q],420+({inf:-110,mech:110,supply:60,ammo:-60,oil:0})[q]);},
 ev:[],
 tick(h,dt){const S=G.mis.d,c=h.city("Henderson Field"),own=c.o==="p";
  if(G.mis.nohq&&!G.regs.some(R=>R.s==="p"&&R.m.length)){G.over="loss";ev("over",{});return;}
  if(own&&!S.on){S.on=G.t;G.mis.nohq=0;G.S.p.out=0;G.S.p.money+=350;G.S.e.winc=-35;addR("p","#corps",1480,300,0);addR("p","#inf",1500,325,0);h.wave("p",["inf","at"],1540,330,null);h.say("e1",{at:{x:1480,y:300}});}
  if(!S.on){if(G.auto&&!((S.au=(S.au||0)-dt)>0)){S.au=10;for(const R of G.regs)if(R.s==="p"&&!isT(R)&&G.t-R.last>5)order(R,c.x+R2(-15,15),c.y+R2(-15,15));}return;}if(own)S.h=(S.h||0)+dt;else if(!(G.t-(S.w||-99)<60)&&S.h>1){S.w=G.t;h.say("e7",{at:c});}
  const t=G.t-S.on,at=(k,s,f)=>{if(t>=s&&!S[k]){S[k]=1;f();}};
  // the Seabees put guns and bunkers round the runway, one after another
  S.q=(S.q||0)-dt;if(t>25&&S.q<=0&&S.r&&S.r.length&&own){S.q=9;const[k,x,y]=S.r.shift();if(!canPut("p",k,x,y)||/supply/i.test(canPut("p",k,x,y)))addB("p",k,x,y,1).nu=1;}
  at("a",100,()=>{h.wave("e",["inf","cmdo","inf"],1690,560,c);h.say("e2",{at:{x:1420,y:520}});});
  at("b",240,()=>{h.wave("e",["cmdo","inf","inf","mort"],1000,1150,c);h.wave("e",["inf","inf"],900,1150,c);h.say("e4",{at:{x:985,y:790}});});
  at("b2",252,()=>h.say("e3",{at:{x:985,y:790}}));
  at("s",360,()=>h.say("e5",{at:{x:1000,y:120}}));if(t>366&&t<392){S.sh=(S.sh||0)-dt;if(S.sh<=0){S.sh=R2(.5,1.1);h.shell("e",1040+R2(-170,170),500+R2(-110,110),70,13);}}
  at("d",450,()=>{h.wave("e",["inf","inf","lt","mt"],20,300,c);h.wave("e",["inf","ath"],20,520,c);h.say("e6",{at:{x:440,y:330}});});
  at("f",540,()=>{h.wave("e",["cmdo","inf"],1000,1150,c);h.wave("e",["inf","inf"],1690,620,c);});}},
// ================= Iwo Jima =================
{id:"iwo",n:"Iwo Jima",d:"19 February 1945",s:"Land on the black sand and take three airfields that the enemy wants back.",ar:.727,
 b:["Three airfields on eight square miles of sulphur and black sand. From here crippled bombers could land on their way home from Japan, and fighters could go with them.","The Japanese have dug in under the whole island and will let you come. The sand rises in steep, loose terraces right behind the water, and everything slows down on them. Get up and off the beach, take the camp beside each runway and keep it, because they will try to take it back.","The guns on Mount Suribachi fire on everything they can see until you silence them."],
 o:{n:"us",g:2,map:"c_iwojima",slots:{e:"jp"},ld:true},
 win:"All three airfields are ours. The first damaged bomber is already coming in.",loss:"The landing on Iwo Jima has failed.",
 place:"Volcano Islands, 19 February 1945",sky:["#c5c9c8","#7c8c96",.8],
 intro:[["i1",-1,[1086,150,120,8,290],[1086,160,86,6,240]],["i2",0,[985,545,130,15,320],[930,590,110,12,20]],["i3",1,[1230,660,130,13,200],[1210,665,90,9,160]],["i4",-1,[1150,500,62,8,250],[1120,420,70,10,290]],["i5",-1,[1086,290,55,7,300],[1086,330,70,9,265]],["i6",-1,[1086,190,70,9,60],[1086,215,190,38,44]]],
 act(h,t){const S=MI.cine;if(!S.g){S.g=1;G.ld.cur=2;for(let i=0;i<3;i++)ld_send("p","inf",2);}S.b=(S.b||4)-.05;if(S.b<=0){S.b=R2(.5,1.4);h.shell("p",1086+R2(-150,150),420+R2(-60,120),15,9);}},
 goals:[
  {n:"Hold all three airfields for one minute",main:1,pv:[600,840],at:h=>[1,2,3].map(i=>h.city("Airfield No. "+i)).find(c=>c.o!=="p")||null,f:h=>(G.mis.d.h||0)>=60?1:0,tx:h=>{const n=[1,2,3].filter(i=>h.city("Airfield No. "+i).o==="p").length;return n<3?n+" of 3 taken":h.clock(60-(G.mis.d.h||0))+" left";}},
  {n:"Silence the guns on Mount Suribachi",main:0,pv:[1198,604],at:h=>G.blds.find(b=>b.m2t==="big"&&b.hp>0)||null,f:h=>G.blds.some(b=>b.m2t==="big"&&b.hp>0)?0:1,tx:h=>G.blds.filter(b=>b.m2t==="big"&&b.hp>0).length+" guns left"}],
 setup(h){G.S.e.gen=0;G.S.p.money+=300;/* for the climb up the sand */G.ld.cur=2;for(const c of G.cities)c.o="e";},
 ev:[],
 tick(h,dt){const S=G.mis.d,o=i=>h.city("Airfield No. "+i).o==="p",all=o(1)&&o(2)&&o(3);S.h=all?(S.h||0)+dt:0;
  const n=[1,2,3].filter(o).length,at=(k,c,f)=>{if(c&&!S[k]){S[k]=1;f();}};
  at("a",n>0,()=>h.say("e1"));at("b",n>1,()=>{const c=h.city("Airfield No. 2");h.say("e2",{at:c});h.wave("e",["inf","cmdo","lt"],20,900,c);});at("c",all,()=>h.say("e3"));
  at("d",!G.blds.some(b=>b.m2t==="big"&&b.hp>0),()=>h.say("e4",{at:{x:1366,y:600}}));}});
