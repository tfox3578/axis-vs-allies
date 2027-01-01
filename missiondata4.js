"use strict";
// ---------- The Axis campaign on land, with Italy's battles ----------
Object.assign(MI.h,{
 // bombers of the enemy on a place. Anti-aircraft guns can bring them down
 bombers(s,x,y,n=3){for(let i=0;i<n;i++){const f=fw(s);G.planes.push({id:G.id++,s,t:"b",x:(f>0?-60:W+60)-f*i*26,y:clamp(y+(i-(n-1)/2)*34,10,H-10),hp:300,a:f>0?0:Math.PI,job:"bomb",tx:x+R2(-16,16),ty:y+R2(-16,16),pass:0,n:0,tg:null,cd:0});}},
 tanks:s=>G.regs.reduce((n,R)=>n+(R.s[0]===s?R.m.filter(m=>m.c==="tank").length:0),0)});
// while a mission says so, no boats: noland(h) gives the reason
{const s0=ld_send;ld_send=function(s,k,i,free){const m=MI.m;if(m&&m.noland&&s==="p"&&!MI.cine){const t=m.noland(MI.h);if(t)return t;}return s0(s,k,i,free);};}
MISSIONS.push(
// ================= Crete =================
{id:"crete",n:"Crete",d:"20 May 1941",s:"Paratroopers only. Take Maleme airfield, and the rest of the army can follow.",ar:.648,
 b:["Crete is to be taken from the air. Your paratroopers are coming down round Maleme with what they can carry. There are no boats and no tanks until the airfield is yours.","The defenders know you are coming. Gather your regiments before you attack, and call in more with Air drop while your money lasts.","With Maleme in your hands, transports fly in fresh regiments and the boats can land. Then clear the coast road to Chania and close the last harbour in the south, Sfakia."],
 o:{n:"de",g:1,map:"c_crete",slots:{e:"uk"},ld:true},
 win:"The island is yours. The last British ships have left Sfakia.",loss:"The drop has failed, and the paratroopers are lost.",
 noland:h=>h.mine("Maleme")||G.mis.g[0]>0?"":"No boats until Maleme airfield is yours",
 goals:[MG.take(["Maleme"],"Take Maleme airfield",{pv:[690,770]}),MG.take(["Chania","Sfakia"],"Take Chania and the harbour of Sfakia",{pv:[1290,1190]}),MG.take(["Suda"],"Take the harbour of Suda",{main:0,pv:[1460,850]})],
 place:"Crete, 20 May 1941",sky:["#dcd6bc","#6fa0c2",.3],
 intro:[["i1",-1,...MV(620,900,110,12,300,50)],["i2",0,...MV(690,770,130,13,40,60)],["i3",1,...MV2(1380,500,110,12,200,1290,1190,110,12,260)],["i4",2,...MV(1460,850,110,11,320,50)],["i5",-1,...MV2(620,880,70,9,60,640,860,190,38,44)]],
 act:MSHOW({go:[["p",60,-50]],sh:["e",690,760,120,60,14]}),
 setup(h){G.S.e.gen=1;G.S.p.money+=450;G.S.e.money=150;G.S.e.winc=-125;for(const c of G.cities)c.o="e";h.regs("e",[["inf",700,760],["inf",740,800],["inf",1370,520],["inf",1290,1170]],{hold:1});h.regs("p",[["abn",560,930],["abn",720,920],["abn",600,900],["abn",650,930],["habn",570,860],["abn",800,900]]);},
 ev:[[150,h=>{h.drop("p","aid",610,880);h.say("e1",{at:{x:610,y:880}});}]],
 tick(h){h.once("a",h.mine("Maleme"),()=>{G.S.p.money+=650;h.say("e2",{at:h.city("Maleme")});});h.once("b",h.mine("Chania"),()=>h.say("e3",{at:h.city("Sfakia")}));h.once("c",h.mine("Maleme")&&h.since("a")>150,()=>{h.wave("e",["inf","inf","lt"],1180,700,h.city("Maleme"));h.say("e4",{at:h.city("Maleme")});});},
 auto(h){if(!h.mine("Maleme"))h.go(R=>R.s==="p"&&!isT(R)&&!(R.fly>0),690,770);else h.free(R=>R.s==="p");}},
// ================= El Alamein, the Axis side =================
{id:"xalam",n:"El Alamein",d:"July 1942",s:"Take both oil towns and break through the last line before Alexandria.",
 b:["A hundred kilometers to Alexandria. The Eighth Army has stopped at El Alamein, and behind it there is nothing but the Nile.","Your tanks are running dry. Two oil towns lie in no man's land, and whoever holds them keeps moving.","The Desert Air Force owns the sky and will bomb whatever you gain. Put anti-aircraft guns in every town you take, before the bombers come."],
 o:{n:"de",g:2,map:"alamein",slots:{e:"uk"},cash:700},
 win:"The line at El Alamein is broken. The road to the Nile is open.",loss:"The attack has run dry in front of El Alamein.",
 goals:[MG.take(["Deir el Shein","Bab el Qattara"],"Take both oil towns",{pv:[683,382]}),MG.take(["El Hammam"],"Break through to El Hammam",{pv:[1051,334]}),MG.corps("Destroy the British Corps HQ",{main:0,pv:[1320,480]})],
 place:"Egypt, July 1942",sky:["#dccba2","#6f9cbd",.25],
 intro:[["i1",-1,...MV(270,470,80,10,20,50)],["i2",0,...MV2(683,382,110,12,40,757,578,110,12,100)],["i3",1,...MV(1051,334,110,12,150,50)],["i4",-1,...MV(870,420,80,9,190,50)],["i5",2,...MV(1310,480,100,12,160,50)],["i6",-1,...MV2(300,450,60,9,-20,150,480,185,38,44)]],
 act:MSHOW({go:[["p",120,0]],sh:["p",880,420,60,160,14]}),
 setup(h){G.S.e.gen=0;G.S.e.winc=-40;h.own("p","El Daba");h.own("e","El Hammam","Deir el Shein","Bab el Qattara");h.base("p",["inf","arm","supply","ammo","oil"]);h.base("e",["inf","mech","supply","ammo","oil"]);
  h.blds("e",[["bunker",870,300],["bunker",885,420],["bunker",900,560],["gunbat",940,350],["gunbat",950,520],["aabat",970,430],["bunker",700,350],["bunker",775,610]]);
  h.regs("e",[["inf",690,400],["inf",760,560],["at",890,360],["inf",895,480],["at",905,600],["mt",1010,420]],{hold:1});
  h.regs("p",[["inf",320,380],["inf",330,520],["inf",320,600],["at",300,460],["mt",260,420],["mt",260,520],["eng",250,470],["aah",220,480]]);},
 ev:[[150,h=>h.say("e1")],[480,h=>{h.wave("p",["inf","mt"],20,300,null).forEach(R=>order(R,250,380,"mv"));h.say("e3");}],[600,h=>{h.free(R=>R.s==="e");h.wave("e",["mt","mt","inf"],1430,300,h.city("Deir el Shein"));h.say("e4",{at:h.city("Deir el Shein")});}]],
 tick(h){if(G.t>170&&G.t>(G.mis.d.bt||0)){G.mis.d.bt=G.t+110;const L=["Deir el Shein","Bab el Qattara","El Daba"].filter(h.mine).map(h.city);if(L.length){const c=L[Math.random()*L.length|0];h.bombers("e",c.x,c.y,2);h.once("bb",1,()=>h.say("e2",{at:c}));}}}},
// ================= The Folgore =================
{id:"folgore",n:"The Folgore's Stand",d:"23 October 1942",s:"Paratroopers without parachutes against British tanks. Hold the southern line for 15 minutes.",watch:["Bab el Qattara"],hold:1,
 b:["Now it is Montgomery who attacks. The Folgore division, paratroopers who never got to jump, holds the south of the line with rifles, a few small guns and bottles of petrol.","The British will send whole brigades of tanks. Let them come close, use the anti-tank guns from the flank and the mines in front of you, and keep a reserve for the holes.","Hold Bab el Qattara for 15 minutes. There will be little supply and no tanks of your own."],
 o:{n:"it",g:1,map:"alamein",slots:{e:"uk"},cash:350},
 win:"The line has held. Even the British radio says so.",loss:"The southern line has been overrun.",
 goals:[MG.keep("Bab el Qattara",900,"Hold Bab el Qattara for 15 minutes",{pv:[757,578]}),{n:"Destroy ten British tanks",main:0,pv:[960,620],f:()=>(G.mis.d.tk||0)>=10?1:0,tx:()=>Math.min(10,G.mis.d.tk||0)+" of 10"}],
 place:"South of El Alamein, 23 October 1942",sky:["#cdb88e","#62748a",.6],
 intro:[["i1",-1,...MV(770,600,90,10,20,50)],["i2",0,...MV(757,578,110,12,200,50)],["i3",1,...MV(1000,600,90,9,160,40)],["i4",-1,...MV(850,620,60,8,30,60)],["i5",-1,...MV2(780,560,60,9,20,720,560,185,38,44)]],
 act:MSHOW({sh:["e",830,580,90,120,16]}),
 setup(h){G.S.p.winc=-60;G.S.e.gen=0;h.own("p","El Daba","Bab el Qattara","Deir el Shein");h.own("e","El Hammam");h.base("p",["inf","abn","supply","ammo"]);h.base("e",["inf","arm","mech","supply","ammo","oil"]);
  G.M.m2=({lm:[],dt:[],sol:[],pr:[],pt:[],wk:[],tr:[],...(G.M.m2||{}),mf:[[930,520],[925,640],[940,400],[930,730]].map(([x,y])=>({x,y,r:40}))});G.m2={def:"p",rule:"mines"};G.m2.mn=[];for(const z of G.M.m2.mf)for(let i=0,t=0;i<14&&t<200;t++){const a=R2(0,6.2832),r=Math.sqrt(Math.random())*z.r,x=z.x+Math.cos(a)*r,y=z.y+Math.sin(a)*r;if(blk(x,y)||nearLane(x,y,6)||G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<66))continue;G.m2.mn.push({x,y,s:"p"});i++;}
  h.blds("p",[["bunker",850,540],["bunker",850,620],["bunker",800,690],["bunker",790,420],["gunbat",740,500],["gunbat",735,650],["supply",690,560]]);
  h.regs("p",[["abn",860,570],["abn",845,660],["abn",800,470],["habn",820,590],["at",830,520],["at",825,700],["at",770,620],["mort",745,590],["inf",690,400],["at",720,410],["eng",700,600]]);
  h.regs("e",[["inf",1080,420],["inf",1080,560],["mt",1130,480],["lt",1120,620]]);},
 ev:[[60,h=>{h.rain("e",850,600,110,26,24);h.say("e1");}],[130,h=>{h.wave("e",["lt","lt","inf"],1430,620,h.city("Bab el Qattara"));h.say("e2",{at:h.city("Bab el Qattara")});}],[330,h=>{h.wave("e",["mt","mt","inf","inf"],1430,560,h.city("Bab el Qattara"));h.say("e3",{at:h.city("Bab el Qattara")});}],
  [430,h=>{G.S.p.money+=120;h.drop("p","aid",700,560);h.say("e4",{at:{x:700,y:560}});}],[580,h=>{h.rain("e",760,580,100,26,24);h.wave("e",["mt","mt","flmt","inf"],1430,700,h.city("Bab el Qattara"));h.say("e5",{at:h.city("Bab el Qattara")});}],[760,h=>{h.wave("e",["hvy","mt","inf","inf"],1430,500,h.city("Bab el Qattara"));h.say("e6",{at:h.city("Bab el Qattara")});}]],
 tick(h){const S=G.mis.d,n=h.tanks("e");const made=G.regs.reduce((m,R)=>m+(R.s[0]==="e"&&R.id>(S.li||0)?R.m.filter(q=>q.c==="tank").length:0),0);S.li=Math.max(S.li||0,...G.regs.map(R=>R.id));if(S.tl!=null&&S.tl+made>n)S.tk=(S.tk||0)+S.tl+made-n;S.tl=n;}},
// ================= The Suez Canal =================
{id:"suez",n:"The Suez Canal",d:"August 1942",s:"Five trucks have to get across the canal. Clear every town before they reach it.",ar:.524,
 b:["The Afrika Korps is past Alexandria and out of everything. Five trucks with fuel and ammunition are all that is left for the spearhead on the far bank of the canal.","The road runs along the Sweet Water Canal through five towns, all held by the British. The trucks drive by themselves and wait outside a town until it is yours.","Three of them must reach El Qantara. The bridge at El Ferdan is the only one that carries them."],
 o:{n:"de",g:2,map:"c_suez",m2def:"e",slots:{e:"uk"},cash:900},
 win:"The trucks are across, and the tanks are rolling again.",loss:"The convoy is lost, and the spearhead with it.",
 goals:[{n:"Bring three of the five trucks to El Qantara",main:1,pv:[1720,160],at:h=>{const t=(G.mis.d.cv||[]).map(i=>G.regs.find(R=>R.id===i)).filter(Boolean)[0];return t?{x:t.x,y:t.y}:null;},f:h=>{const S=G.mis.d;return(S.in||0)>=3?1:(S.in||0)+h.alive(S.cv)<3?-1:0;},tx:h=>(G.mis.d.in||0)+" across, "+h.alive(G.mis.d.cv)+" on the road"},
  {n:"Bring all five trucks across",main:0,pv:[1454,300],f:h=>(G.mis.d.in||0)>=5?1:(G.mis.d.in||0)+h.alive(G.mis.d.cv)<5?-1:0,end:()=>1}],
 place:"Egypt, August 1942",sky:["#dccfa8","#719fbd",.3],
 intro:[["i1",-1,...MV(210,470,70,10,20,50)],["i2",0,...MV2(330,540,110,12,40,1000,540,110,12,60)],["i3",-1,...MV(620,530,100,11,200,50)],["i4",-1,...MV(1454,300,120,12,220,50)],["i5",1,...MV(1720,160,100,12,150,50)],["i6",-1,...MV2(230,470,60,9,20,160,400,185,38,44)]],
 act:MSHOW({go:[["p",110,0]],sh:["p",500,540,60,90,14]}),
 setup(h){G.S.e.gen=3;G.S.e.winc=-85;G.S.e.money=450;for(const c of G.cities)c.o="e";h.base("p",["inf","mech","arm","supply","ammo","oil"]);h.base("e",["inf","supply","ammo"]);
  h.regs("p",[["inf",270,420],["inf",280,480],["inf",270,540],["mt",230,430],["mt",230,500],["mech",200,560],["eng",200,420],["aah",180,480]]);
  h.regs("e",[["inf",350,540],["inf",630,510],["at",600,560],["inf",990,520],["at",1010,570],["inf",1230,680],["mt",1180,500],["inf",1215,250],["at",1240,210],["inf",1540,300],["inf",1720,190]],{hold:1});
  G.mis.d.cv=[0,1,2,3,4].map(i=>{const R=addR("p","#supply",205-i*13,505+(i%2)*9,0);R.mif=1;R.cvn=i;return R.id;});G.mis.d.w=0;},
 ev:[[120,h=>h.say("e1",{at:h.city("Qassasin")})],[420,h=>{h.wave("e",["inf","lt","lt"],1000,1080,h.city("Qassasin"));h.say("e3",{at:h.city("Qassasin")});}],[780,h=>{h.wave("e",["inf","mt","ath"],2080,640,h.city("Ismailia"));h.say("e4",{at:h.city("Ismailia")});}]],
 tick(h,dt){const S=G.mis.d,P=["Tel el Kebir","Qassasin","Abu Sueir","Ismailia","El Ferdan","El Qantara East"],n=P.findIndex(t=>!h.mine(t)),i=n<0?P.length-1:n-1;h.once("q",i>1,()=>h.say("e2",{at:h.city("Ismailia")}));if((S.ct=(S.ct||0)-dt)>0)return;S.ct=1.5;const L=S.cv.map(i=>G.regs.find(R=>R.id===i)).filter(Boolean),c=i<0?{x:190,y:500}:h.city(P[i]),x=c.x-(i<0?0:34),y=c.y+22;
  L.forEach((R,j)=>{if(i===P.length-1&&Math.hypot(R.x-c.x,R.y-c.y)<80){R.m=[];G.regs=G.regs.filter(q=>q!==R);S.cv=S.cv.filter(q=>q!==R.id);S.in=(S.in||0)+1;h.once("in",1,()=>h.say("e5",{at:h.city(P[i])}));return;}const X=x-(j%3)*12+(i===P.length-1?30:0),Y=y+(j/3|0)*11;if(R.mode==="deploy"||Math.hypot(R.x-X,R.y-Y)>16&&(R.mode==="idle"||Math.hypot((R.cg||[0,0])[0]-X,(R.cg||[0,0])[1]-Y)>5)){R.cg=[X,Y];order(R,X,Y,"mv");}});},
 auto(h){const c=["Tel el Kebir","Qassasin","Abu Sueir","Ismailia","El Ferdan","El Qantara East"].map(h.city).find(c=>!h.mine(c.n));if(c)h.go(R=>R.s==="p"&&!isT(R)&&R.id%4,c.x,c.y);}},
// ================= Stalingrad, the German side =================
{id:"xstal",n:"Stalingrad",d:"September 1942",s:"Take the middle of the city within 15 minutes, before winter brings the Red Army's reserves.",ar:.667,
 b:["The Sixth Army has reached the Volga, and the city has been bombed to rubble. Take it now, before the winter and the Soviet reserves arrive.","The station and the square by the river are the heart of Stalingrad. Every ruin in front of them is a fortress. Use engineers and mortars, and don't drive tanks down the streets alone.","The Red October works in the north are worth the trouble, if you have the strength."],
 o:{n:"de",g:1,map:"stalingrad",slots:{e:"su"},cash:1000},hqv:{p:[720,92],e:[720,826]},
 win:"The middle of the city is yours, and the snow has not fallen yet.",loss:"The winter has come, and the city is still Russian.",
 goals:[{...MG.take(["Central Station","Square of the Fallen"],"Take the station and the Square of the Fallen within 15 minutes",{pv:[720,738]}),f:h=>["Central Station","Square of the Fallen"].every(h.mine)?1:G.t>900?-1:0,tx:h=>["Central Station","Square of the Fallen"].filter(h.mine).length+" of 2, "+h.clock(900-G.t)+" left"},MG.take(["Red October"],"Take the Red October works",{main:0,pv:[850,719]})],
 place:"Stalingrad, September 1942",sky:["#c0b09c","#7c7a76",.8],
 intro:[["i1",-1,...MV(720,300,110,12,70,50)],["i2",0,...MV2(589,719,90,10,20,720,738,90,10,60)],["i3",-1,...MV(720,560,80,9,250,50)],["i4",1,...MV(850,719,95,10,200,50)],["i5",-1,...MV2(740,230,60,9,60,720,150,185,38,44)]],
 act:MSHOW({go:[["p",0,90]],sh:["p",720,640,240,80,16]}),
 setup(h){G.S.p.gen=3;G.S.e.gen=0;G.S.e.winc=-45;h.move("p",720,92);h.move("e",720,826);h.own("p","Rynok","Beketovka");h.own("e","Red October","Central Station","Square of the Fallen");h.base("p",["inf","mech","supply","ammo","oil"]);h.base("e",["inf","supply","ammo"]);
  h.blds("e",[["bunker",600,650],["bunker",720,640],["bunker",850,650],["gunbat",690,775]]);h.regs("e",[["inf",595,690],["snp",640,660],["cons",700,690],["inf",740,700],["at",760,660],["inf",850,690],["cons",880,670],["at",560,660]],{hold:1});
  h.regs("p",[["inf",600,270],["inf",680,290],["inf",760,290],["inf",840,270],["eng",720,250],["mt",640,220],["mt",800,220],["mort",700,210],["art",740,180]]);},
 ev:[[90,h=>{h.rain("p",720,690,110,30,26);h.say("e1",{at:h.city("Square of the Fallen")});}],[270,h=>{h.wave("e",["cons","cons","inf"],850,870,h.city("Square of the Fallen"));h.say("e2",{at:h.city("Square of the Fallen")});}],[480,h=>{h.wave("p",["inf","inf","goli"],720,20,null).forEach(R=>order(R,720,260,"mv"));h.say("e3");}],[660,h=>{h.say("e4");h.wave("e",["cons","mt"],600,870,h.city("Central Station"));}]],
 tick(h){h.once("a",h.mine("Central Station"),()=>h.say("e5",{at:h.city("Square of the Fallen")}));}},
// ================= Australia =================
{id:"australia",n:"Darwin",d:"Summer 1943",s:"Knock out three airfields on Australia's north coast and take the port.",ar:.796,
 b:["With the Coral Sea in Japanese hands, Australia lies open. Darwin is the only port in the north and the base of every bomber that reaches your islands.","Your aircraft strike first. Then the landing goes in on the bays east of the town. Three airfields have to go: the RAAF station, the civil field at Parap and the fighter strip at Sattler.","The port comes last. Mind the big guns on East Point, they see the whole coast."],
 o:{n:"jp",g:1,map:"ld_darwin",slots:{e:"uk"},ld:true},
 win:"The port of Darwin is yours, and no bomber will fly from here again.",loss:"The landing at Darwin has failed.",
 goals:[{n:"Destroy the three airfields",main:1,pv:[1100,740],at:h=>G.blds.find(b=>(G.mis.d.af||[]).includes(b.id)&&b.hp>0)||null,f:h=>{const A=G.mis.d.af||[];return A.length&&!G.blds.some(b=>A.includes(b.id)&&b.hp>0)?1:0;},tx:h=>G.blds.filter(b=>(G.mis.d.af||[]).includes(b.id)&&b.hp>0).length+" left"},MG.take(["Darwin"],"Take the port of Darwin",{pv:[300,690]}),
  {n:"Silence the heavy coast guns",main:0,pv:[486,200],at:h=>G.blds.find(b=>b.m2t==="big"&&b.hp>0)||null,f:h=>G.blds.some(b=>b.m2t==="big"&&b.hp>0)?0:1,tx:h=>G.blds.filter(b=>b.m2t==="big"&&b.hp>0).length+" left"}],
 place:"Darwin, Australia, summer 1943",sky:["#dcc8a4","#74a2bd",.3],
 intro:[["i1",-1,...MV(1040,260,130,11,290,40)],["i2",0,...MV2(1100,760,110,12,40,850,790,110,12,80)],["i3",1,...MV(300,690,120,12,60,50)],["i4",2,...MV(490,262,80,9,250,50)],["i5",-1,...MV2(1040,250,80,9,70,1040,290,190,38,44)]],
 act:MSHOW({sh:["p",1060,720,160,80,20],f:()=>{G.ld.cur=1;for(let i=0;i<3;i++)ld_send("p","inf",1);}}),
 setup(h){G.S.e.gen=2;G.S.p.money+=500;G.S.e.money=400;G.S.e.winc=-60;for(const c of G.cities)c.o="e";G.ld.cur=1;G.mis.d.af=[h.put("e","air",900,740),h.put("e","air",1160,760),h.put("e","air",1530,1230)].filter(Boolean).map(b=>b.id);},
 ev:[[8,h=>{for(const i of G.mis.d.af){const b=G.blds.find(b=>b.id===i);if(b)h.bombers("p",b.x,b.y,2);}h.say("e1",{at:{x:1160,y:760}});}],[300,h=>{for(const i of G.mis.d.af){const b=G.blds.find(b=>b.id===i&&b.hp>0);if(b)h.bombers("p",b.x,b.y,2);}h.say("e2");}],[600,h=>{h.wave("e",["inf","inf","lt"],1790,880,h.city("Parap"));h.say("e4",{at:h.city("Parap")});}]],
 tick(h){h.once("a",G.mis.g[0]>0,()=>h.say("e3",{at:h.city("Darwin")}));}},
// ================= Kasserine =================
{id:"kasser",n:"Kasserine Pass",d:"February 1943",s:"Force the pass with the Germans beside you before the Americans bring up their reserves.",ar:.619,
 b:["The Americans have been in Africa for three months and have never met a real attack. Two of their battalions hold the Kasserine Pass, a mile wide between two mountains.","Your Bersaglieri and the tanks of the Centauro go in on the left, the Afrika Korps beside you. Be quick. American artillery is already on its way from Thala.","Once you are through, take Foussana and the crossroads at Hamra Pass. In the basin lies the biggest supply dump in Tunisia."],
 o:{n:"it",g:0,map:"c_kasserine",m2def:"e",cnt:{p:2,e:1},slots:{p2:"de",e:"us"},cash:900},hq:{p:[1960,1110],p2:[1970,760],e:[140,560]},
 win:"The pass is yours, and the Americans are running for Tebessa.",loss:"The attack has been stopped in the pass.",
 goals:[MG.take(["Foussana","Hamra Pass"],"Break through the pass: take Foussana and Hamra Pass",{pv:[640,360]}),{n:"Take the supply dump",main:0,pv:[585,800],at:()=>({x:585,y:800}),f:h=>h.near("p",585,800,70).length&&!h.near("e",585,800,90).length?1:0}],
 place:"Tunisia, February 1943",sky:["#cfc6aa","#7a8ea0",.8],
 intro:[["i1",-1,...MV(1800,1080,110,11,200,50)],["i2",0,...MV(1190,720,130,10,20,50)],["i3",0,...MV2(640,360,110,12,30,400,620,110,12,70)],["i4",1,...MV(585,790,100,12,200,50)],["i5",-1,...MV2(1780,1080,60,9,200,1900,1090,185,38,136)]],
 act:MSHOW({go:[["p",-120,-40],["p2",-120,0]],sh:["p",1120,720,60,160,14]}),
 setup(h){G.S.e.gen=0;G.S.e.winc=-50;for(const c of G.cities)c.o="e";h.own("p","Kasserine","Thelepte");h.own("p2","Sbiba");h.base("p",["mech","arm","supply","ammo","oil"]);h.base("p2",["mech","arm","supply","ammo","oil"]);h.base("e",["inf","mech","supply","ammo","oil"]);
  h.regs("p",[["inf",1650,1010],["inf",1690,1050],["semo",1740,1040],["mt",1780,1060],["lt",1760,1100],["at",1700,1100],["eng",1620,980]]);h.regs("p2",[["inf",1700,800],["mt",1740,780],["ht",1720,830]]);
  h.regs("e",[["inf",1130,620],["inf",1110,820],["at",1090,720],["mort",1040,760],["inf",960,620],["lt",900,520],["inf",640,380],["at",410,640],["inf",600,790]],{hold:1});},
 ev:[[100,h=>h.say("e1",{at:{x:1120,y:720}})],[420,h=>{h.rain("e",1180,740,90,20,22);h.say("e2",{at:{x:1180,y:740}});}],[660,h=>{h.wave("e",["mt","mt","arh","inf"],800,10,h.city("Foussana"));h.free(R=>R.s==="e");h.say("e3",{at:h.city("Foussana")});}]],
 tick(h){h.once("a",h.near("p",1000,680,140).length>1,()=>h.say("e4",{at:h.city("Foussana")}));}},
// ================= Nikolayevka =================
{id:"nikol",n:"Nikolayevka",d:"26 January 1943",s:"The ring is closing. Break through the railway bank and lead the Alpini home.",ar:.55,nohq:1,
 b:["The front on the Don has collapsed. What is left of the Alpini has marched for ten days through the snow, with the Red Army on every side.","One last barrier lies across the road: the railway bank at Nikolayevka, with an underpass and two level crossings, all under fire. Night is coming, and nobody will survive another one in the open.","There is no base and no supply. Break through the village and bring six regiments out to the west. The mountain guns have come this far on mules, don't leave them behind."],
 o:{n:"it",g:1,map:"c_nikol",slots:{e:"su"},cash:0},hqv:{p:[1560,560]},
 win:"The Alpini are through. A long column is walking home into the evening.",loss:"Nobody has come back from Nikolayevka.",
 goals:[MG.take(["Nikolayevka"],"Break through the bank and take Nikolayevka",{pv:[440,560]}),
  {n:"Bring six regiments out to the west",main:1,pv:[40,560],at:()=>G.mis.g[0]>0?{x:40,y:560}:null,f:h=>(G.mis.d.out||0)>=6?1:(G.mis.d.out||0)+G.regs.filter(R=>R.s==="p"&&!isT(R)&&R.m.length).length<6?-1:0,tx:h=>(G.mis.d.out||0)+" out, "+G.regs.filter(R=>R.s==="p"&&!isT(R)&&R.m.length).length+" left"},
  {n:"Save both batteries of mountain guns",main:0,pv:[1500,620],f:h=>{const S=G.mis.d;return(S.og||0)>=2?1:(S.og||0)+h.alive(S.pg)<2?-1:0;},tx:h=>(G.mis.d.og||0)+" of 2 out"}],
 place:"Nikolayevka, 26 January 1943",sky:["#c6ccd0","#8b98a4",.95],
 intro:[["i1",-1,...MV(1560,540,90,10,200,50)],["i2",-1,...MV(640,560,120,11,20,50)],["i3",0,...MV(440,560,110,12,200,50)],["i4",1,...MV(120,560,110,11,40,40)],["i5",2,...MV(1500,620,60,9,20,50)],["i6",-1,...MV2(1520,560,60,9,160,1540,560,185,38,136)]],
 act:MSHOW({go:[["p",-140,0]],sh:["e",1380,560,120,140,14]}),
 setup(h){G.S.e.gen=3;G.S.e.winc=-110;G.S.e.money=100;for(const c of G.cities)c.o="e";h.own("p","Nikitovka");G.blds=G.blds.filter(b=>b.s!=="p");G.regs=G.regs.filter(R=>R.s!=="p");G.S.p.money=0;G.S.p.out=1;/* no base, as the briefing says */h.base("e",["inf","supply","ammo"]);
  h.regs("p",[["alp",1480,520],["alp",1480,570],["alp",1470,620],["alp",1530,500],["alp",1540,650],["alp",1500,540],["alp",1560,690],["inf",1580,540],["inf",1590,600],["eng",1550,570],["at",1520,540],["semo",1600,640]]);G.mis.d.pg=h.regs("p",[["mort",1560,620],["mort",1610,570]]).map(R=>R.id);
  h.regs("e",[["inf",1070,540],["cons",1040,590],["inf",700,470],["cons",700,650],["cons",700,560],["cons",660,690],["lt",430,500],["at",600,530],["inf",560,590],["cons",470,540],["inf",440,620],["inf",1000,250],["cons",1010,860],["mort",520,560],["inf",700,290],["inf",700,850]],{hold:1});h.blds("e",[["bunker",560,540],["bunker",420,600]]);},
 ev:[[60,h=>h.say("e1",{at:h.city("Arnautovo")})],[240,h=>{h.wave("e",["cons","inf"],1990,420,{x:1500,y:560});h.say("e2",{at:{x:1560,y:560}});}],[480,h=>{h.wave("p",["alp","alp","alp"],1990,640,null).forEach(R=>order(R,1300,600,"mv"));h.say("e3");}],[780,h=>{h.wave("e",["cons","cons","lt"],1990,560,{x:1000,y:560});h.say("e5",{at:{x:1000,y:560}});}]],
 tick(h){const S=G.mis.d;h.once("a",h.mine("Nikolayevka"),()=>h.say("e4",{at:{x:60,y:560}}));if(G.mis.g[0]>0)for(const R of G.regs)if(R.s==="p"&&!isT(R)&&R.m.length&&R.x<60&&Math.abs(R.y-560)<260){S.out=(S.out||0)+1;if(S.pg.includes(R.id)){S.og=(S.og||0)+1;S.pg=S.pg.filter(i=>i!==R.id);}R.m=[];R.gone=1;}if(G.regs.some(R=>R.gone))G.regs=G.regs.filter(R=>!R.gone);},
 auto(h){const o=G.mis.g[0]>0,L=G.regs.filter(R=>R.s==="p"&&!isT(R)&&R.m.length),x=L.reduce((s,R)=>s+R.x,0)/(L.length||1),a=h.mine("Arnautovo");h.go(R=>R.s==="p"&&!isT(R),o?30:a?440:1060,560);}},
// ================= The Cherkassy pocket =================
{id:"korsun",n:"The Cherkassy Pocket",d:"February 1944",s:"Two corps are surrounded. Hold the airfield, then break out to the relief force across the river.",ar:.571,nohq:1,watch:["Korsun"],hold:1,
 b:["Two Soviet army groups have met behind your back, and two German corps are trapped round Korsun. Moscow calls it a second Stalingrad. The order from Berlin is to stay where you are.","One airfield keeps you alive. Hold it while the transports bring what they can. In the south west the tanks of the relief force have reached Lysyanka, but mud, snow and Soviet armor have stopped them in front of Hill 239.","Nobody can come and fetch you. Take Shanderovka, go past or over the hill, and get across the Gniloy Tikich. What can't cross the bridge or the fords stays behind."],
 o:{n:"de",g:1,map:"c_korsun",cnt:{p:2,e:1},slots:{p2:"de",e:"su"},cash:300},hq:{p:[1930,640],p2:[130,900],e:[1110,110]},
 win:"More than half have made it across the river, without most of their guns and tanks. The pocket is gone, and so are two corps.",loss:"The pocket has been crushed. It was a second Stalingrad after all.",
 goals:[MG.keep("Korsun",360,"Hold Korsun and its airfield for 6 minutes",{pv:[1740,590]}),
  MG.take(["Shanderovka"],"Take Shanderovka, the way out",{pv:[1180,720]}),
  {n:"Bring ten regiments across the river to Lysyanka",main:1,pv:[400,800],at:()=>G.mis.g[0]>0?{x:400,y:800}:null,f:h=>{const S=G.mis.d,n=G.regs.filter(R=>R.s==="p"&&!isT(R)&&R.m.length).length;return(S.out||0)>=10?1:G.t>60&&(S.out||0)+n<10?-1:0;},tx:h=>G.mis.g[0]>0?(G.mis.d.out||0)+" across, "+G.regs.filter(R=>R.s==="p"&&!isT(R)&&R.m.length).length+" still in the pocket":"The order has not come yet"},
  {n:"Bring out two tank regiments",main:0,pv:[575,800],f:h=>{const S=G.mis.d,n=G.regs.filter(R=>R.s==="p"&&R.m.some(m=>m.c==="tank")).length;return(S.ot||0)>=2?1:(S.ot||0)+n<2?-1:0;},tx:h=>(G.mis.d.ot||0)+" of 2 across"}],
 place:"Korsun, Ukraine, February 1944",sky:["#bcc2c6","#7f8b96",.95],
 intro:[["i1",-1,...MV(1740,590,120,12,300,50)],["i2",0,...MV(1830,490,95,13,235,50)],["i3",1,...MV(1180,720,100,12,20,50)],["i4",-1,...MV(860,620,120,10,200,50)],["i5",2,...MV(570,800,110,11,20,50)],["i6",3,...MV(1600,560,70,9,200,50)],["i7",-1,...MV2(1640,560,60,9,160,1620,560,185,38,136)]],
 act:MSHOW({go:[["p",-110,20]],sh:["e",1500,520,160,140,14]}),
 setup(h){G.S.p.gen=1;G.S.e.gen=3;G.S.e.winc=-20;G.S.p.winc=-40;G.S.p2.winc=-45;for(const c of G.cities)c.o="e";h.own("p","Korsun","Steblev");h.own("p2","Lysyanka");h.base("e",["inf","arm","supply","ammo"]);h.base("p2",["arm","supply","ammo"]);
  h.blds("p",[["inf",1850,640],["supply",1870,580],["ammo",1900,700],["aabat",1700,520],["bunker",1470,400],["bunker",1600,700]]);
  h.regs("p",[["inf",1470,440],["inf",1450,380],["inf",1560,640],["inf",1640,720],["at",1500,470],["at",1620,680],["mort",1660,610],["ht",1680,640],["eng",1600,560],["mt",1560,540],["mt",1590,600],["hvy",1620,540],["inf",1800,660]]);
  h.regs("p2",[["mt",440,760],["hvy",450,830],["inf",430,800]]);
  h.regs("e",[["inf",1180,700],["cons",1150,750],["at",1210,740],["inf",1000,640],["cons",1000,700],["at",850,640],["mt",830,690],["inf",830,580],["mort",790,700],["cons",860,940],["inf",880,280],["cons",1390,890],["at",700,720],["inf",690,800],["cons",700,860],["inf",960,800],["mt",900,760],["mt",720,420]],{hold:1});},
 ev:[[25,h=>{h.drop("p","aid",1740,520);G.S.p.money+=120;h.say("e1",{at:{x:1770,y:450}});}],
  [70,h=>{h.wave("e",["cons","cons","mt"],2090,760,h.city("Korsun"));}],
  [130,h=>{h.drop("p","aid",1760,510);G.S.p.money+=150;h.rain("e",1740,590,110,20,24);h.say("e2",{at:h.city("Korsun")});}],
  [210,h=>{h.wave("e",["inf","cons","at"],1560,10,h.city("Steblev"));}],
  [270,h=>{h.wave("e",["mt","cons","cons"],1900,1190,h.city("Korsun"));h.wave("p2",["mt","inf"],20,760,null).forEach(R=>order(R,760,690));h.say("e3",{at:{x:760,y:690}});}],
  [360,h=>{G.S.p.money+=150;h.say("e4",{at:h.city("Shanderovka")});}],
  [500,h=>{h.wave("e",["cons","cons","lt"],2090,560,{x:1400,y:620});h.rain("e",1300,680,130,20,30);h.say("e5",{at:{x:1400,y:620}});}],
  [700,h=>{h.wave("e",["mt","mt","inf"],900,1190,{x:800,y:780});h.say("e6",{at:{x:800,y:780}});}]],
 tick(h){const S=G.mis.d;h.once("a",h.mine("Shanderovka"),()=>h.say("e7",{at:{x:860,y:620}}));
  if(G.mis.g[0]>0&&G.t>1){for(const R of G.regs)if(R.s==="p"&&!isT(R)&&R.m.length&&!(R.fly>0)&&Math.hypot(R.x-400,R.y-800)<95){S.out=(S.out||0)+1;if(R.m.some(m=>m.c==="tank"))S.ot=(S.ot||0)+1;R.m=[];R.gone=1;h.once("o",1,()=>h.say("e8",{at:h.city("Lysyanka")}));}if(G.regs.some(R=>R.gone))G.regs=G.regs.filter(R=>!R.gone);}},
 auto(h){if(G.t<360)return;const a=G.mis.g[1]>0;h.go(R=>R.s==="p"&&!isT(R),a?400:1180,a?800:720);}},
// ================= Kursk, the German side =================
{id:"xkursk",n:"Kursk",d:"July 1943",s:"Heavy tanks against the deepest defenses of the war. Destroy three Soviet armor headquarters.",ar:.619,
 b:["Citadel, as it might have gone. You have waited for the new heavy tanks, and the Russians have used the time to dig three belts of trenches, guns and mines.","Don't aim for the city. The Red Army fights with its tank reserves, and three armor headquarters behind the belts send them forward. Destroy them, and the front will fall in on itself.","Open the belts with artillery and engineers first. At Prokhorovka you will meet the best they have."],
 o:{n:"de",g:0,map:"c_kursk",m2def:"e",cnt:{p:2,e:1},slots:{p2:"de",e:"su"},cash:800},hq:{p:[140,350],p2:[140,950],e:[1950,330]},
 win:"The Soviet tank armies are broken, and the salient is folding up.",loss:"The offensive has bled to death in the Soviet belts.",
 goals:[{n:"Destroy the three Soviet armor HQs",main:1,pv:[1560,300],at:h=>G.blds.find(b=>(G.mis.d.ar||[]).includes(b.id)&&b.hp>0)||null,f:h=>{const A=G.mis.d.ar||[];return A.length&&!G.blds.some(b=>A.includes(b.id)&&b.hp>0)?1:0;},tx:h=>G.blds.filter(b=>(G.mis.d.ar||[]).includes(b.id)&&b.hp>0).length+" left"},MG.take(["Prokhorovka"],"Take Prokhorovka",{main:0,pv:[1040,860]})],
 place:"South of Kursk, July 1943",sky:["#cfc9a8","#6f93b0",.35],
 intro:[["i1",-1,...MV(270,440,90,10,20,50)],["i2",-1,...MV2(565,340,95,10,180,620,640,90,10,220)],["i3",0,...MV2(1160,300,100,12,200,1170,820,100,12,240)],["i4",1,...MV(1040,860,110,11,20,50)],["i5",-1,...MV2(300,420,60,9,-20,170,360,190,38,44)]],
 act:MSHOW({go:[["p",150,0],["p2",150,0]],sh:["p",580,480,60,240,14]}),
 setup(h){G.S.e.gen=2;G.S.p.gen=1;G.S.e.winc=25;G.S.e.money=900;G.S.p2.winc=-50;for(const c of G.cities)c.o="e";h.own("p","Tomarovka");h.own("p2","Belgorod");h.base("p",["arm","inf","supply","ammo","oil"]);h.base("p2",["arm","mech","supply","ammo","oil"]);h.base("e",["inf","mech","supply","ammo","oil"]);
  G.mis.d.ar=[h.put("e","arm",1160,280),h.put("e","arm",1170,830),h.put("e","arm",1560,300)].filter(Boolean).map(b=>b.id);
  h.regs("p",[["hvy",330,380],["mt",350,430],["mt",340,490],["inf",390,400],["inf",390,470],["eng",360,350],["art",290,440],["ath",300,500]]);h.regs("p2",[["mt",370,960],["inf",400,1000],["ht",360,1030]]);
  h.regs("e",[["inf",620,300],["at",630,560],["inf",620,700],["inf",950,300],["at",960,560],["mt",1120,320],["mt",1120,780],["hvy",1080,900],["inf",1000,830],["at",1020,920],["inf",1440,400]],{hold:1});},
 ev:[[90,h=>{h.rain("p",580,340,90,24,22);h.say("e1",{at:{x:580,y:340}});}],[420,h=>{h.free(R=>R.s==="e"&&R.m.some(m=>m.c==="tank"));h.say("e2",{at:h.city("Prokhorovka")});}],[600,h=>{h.wave("p",["hvy","mt","inf"],20,560,null).forEach(R=>order(R,330,520,"mv"));h.say("e3");}],[840,h=>{h.wave("e",["mt","mt","rkt"],2080,640,h.city("Yakovlevo"));h.say("e5",{at:h.city("Yakovlevo")});}]],
 tick(h){const n=G.blds.filter(b=>G.mis.d.ar.includes(b.id)&&b.hp>0).length;h.once("a",n<3,()=>h.say("e4"));},
 auto(h){const b=G.blds.find(b=>G.mis.d.ar.includes(b.id)&&b.hp>0);if(b&&G.t>150)h.go(R=>R.s==="p"&&!isT(R)&&R.k!=="art"&&R.id%4,b.x-20,b.y);}},
// ================= Gela, the Italian side =================
{id:"xgela",n:"Gela",d:"11 July 1943",s:"The Americans are ashore in Sicily. Throw them back before they can dig in.",ar:.727,watch:["Gela"],
 b:["The Americans have landed in the Gulf of Gela. For a few hours they have no tanks ashore and their backs to the sea.","The Livorno division and its tanks have been waiting in the hills for this. Keep Gela out of their hands for ten minutes, then drive down to the water.","Their ships will fire on everything in the open. Stay in the town and the groves until you attack, and hit every beach before a Corps HQ stands on it."],
 o:{n:"it",g:0,map:"ld_gela",ld:{att:"e"},slots:{e:"us"},cash:750},
 win:"The beaches are empty but for burning boats. Sicily has held.",loss:"Gela has fallen, and the Americans are in Sicily to stay.",
 goals:[MG.keep("Gela",600,"Keep Gela for ten minutes",{pv:[750,468]}),{n:"Then throw the landing back into the sea",main:1,pv:[726,210],at:h=>h.corps("e")||G.regs.find(R=>R.s==="e"&&!isT(R))||null,f:h=>G.t>=600&&!h.hq("e")&&G.regs.filter(R=>R.s==="e"&&!isT(R)&&R.m.length).length<2?1:0,tx:h=>G.regs.filter(R=>R.s==="e"&&!isT(R)&&R.m.length).length+" American regiments ashore"},
  {n:"Reach the beach with tanks",main:0,pv:[726,210],f:h=>G.regs.some(R=>R.s==="p"&&R.m.some(m=>m.c==="tank")&&ld_depth(R.x,R.y)<45)?1:0}],
 place:"Gela, Sicily, 11 July 1943",sky:["#d8d0b0","#6d9dbd",.3],
 intro:[["i1",-1,...MV(750,468,110,12,60,50)],["i2",-1,...MV(726,190,130,10,80,40)],["i3",0,...MV(750,468,110,11,240,50)],["i4",1,...MV(1086,210,110,11,70,40)],["i5",2,...MV(740,620,70,9,300,50)],["i6",-1,...MV2(750,560,60,9,260,750,520,190,38,44)]],
 act:MSHOW({sh:["e",740,330,200,70,16]}),
 setup(h){G.S.e.gen=3;G.S.e.money+=750;for(const c of G.cities)c.o="p";h.regs("p",[["inf",740,420],["at",700,440],["inf",380,440],["inf",1120,440],["mt",720,640],["mt",780,640],["semo",750,690],["mort",760,500],["inf",950,700]]);},
 ev:[[45,h=>{h.rain("e",740,360,130,22,26);h.say("e1");}],[200,h=>h.say("e2",{at:h.city("Gela")})],[420,h=>{h.wave("p",["mt","semo","inf"],750,1080,null,{}).forEach(R=>order(R,750,820,"mv"));h.say("e3",{at:h.city("Ponte Olivo")});}],[600,h=>{h.wave("p",["mt","mt","inf"],750,1080,null,{natv:"de"}).forEach(R=>order(R,750,820,"mv"));h.say("e4",{at:{x:726,y:210}});}]],
 auto(h){if(G.t>600){const t=h.corps("e")||G.regs.find(R=>R.s==="e"&&!isT(R));if(t)h.go(R=>R.s==="p"&&!isT(R),t.x,t.y+10);}}},
// ================= Normandy, the German side =================
{id:"xnorm",n:"The Atlantic Wall",d:"6 June 1944",s:"You are the one in the bunkers. Stop two landings for 20 minutes.",ar:.519,watch:["Saint-Laurent","Bayeux","Sainte-Mere-Eglise"],
 b:["The fog lifts, and the sea is full of ships. Two armies are coming ashore in Normandy, and the tank reserves are a day away.","You have the bunkers, the mines and a handful of regiments behind them. Move them to where the boats come in, and throw back whoever gets off the beach before he can set up a headquarters.","Hold at least two of the three towns behind the coast for 20 minutes. Then the panzers are here."],
 o:{n:"de",g:0,map:"ld_dday",ld:{att:"e"},cnt:{p:1,e:2},slots:{e:"us",e2:"uk"},cash:1100},
 win:"The panzers have arrived. The landings have failed.",loss:"The coast is lost, and with it France.",
 goals:[{n:"Hold two of the three coast towns for 20 minutes",main:1,pv:[1050,501],at:h=>["Saint-Laurent","Bayeux","Sainte-Mere-Eglise"].map(h.city).find(c=>!h.mine(c.n))||null,f:h=>(G.mis.d.lt||0)>75?-1:G.t>=1200?1:0,tx:h=>(G.mis.d.lt||0)>0?"Retake a town within "+Math.ceil(75-G.mis.d.lt)+" s":["Saint-Laurent","Bayeux","Sainte-Mere-Eglise"].filter(h.mine).length+" held, "+h.clock(1200-G.t)+" left"},
  {n:"Keep a living bunker on every beach",main:0,pv:[1014,300],f:h=>G.ld.beaches.some(b=>!ld_left(b.i).L.length)?-1:0,end:()=>1,tx:h=>G.ld.beaches.filter(b=>ld_left(b.i).L.length).length+" of 3 beaches"}],
 place:"Normandy, 6 June 1944",sky:["#b9c4c8","#6d818c",.8],
 intro:[["i1",-1,...MV(1014,200,140,9,80,40)],["i2",-1,...MV(1014,290,90,10,260,50)],["i3",0,...MV2(1050,501,110,12,60,1626,640,110,12,100)],["i4",1,...MV(474,290,90,10,280,50)],["i5",-1,...MV2(1050,430,60,9,270,1050,430,190,38,44)]],
 act:MSHOW({sh:["e",1014,310,300,50,16]}),
 setup(h){G.S.p.gen=2;G.S.e.winc=G.S.e2.winc=-85;G.S.e.money-=250;G.S.e2.money-=250;G.S.p.winc=35;for(const c of G.cities)c.o="p";h.regs("p",[["inf",1040,470],["at",1080,450],["inf",480,600],["inf",1560,540],["at",1600,560],["mort",1050,540],["mt",1050,800],["mt",1560,800],["ath",560,800],["inf",1050,620],["aah",1000,700]]);},
 ev:[[30,h=>{h.rain("e",1014,420,130,24,26);h.say("e1");}],[300,h=>{h.bombers("e",1050,501,3);h.say("e2",{at:h.city("Saint-Laurent")});}],[600,h=>{h.wave("p",["mt","inf"],1050,1080,null).forEach(R=>order(R,1050,860,"mv"));h.say("e3",{at:{x:1050,y:860}});}],[900,h=>{h.bombers("e",1626,654,2);h.bombers("e",474,654,2);h.say("e4");}]],
 tick(h,dt){const S=G.mis.d,n=["Saint-Laurent","Bayeux","Sainte-Mere-Eglise"].filter(t=>!h.theirs(t)).length;S.lt=n<2?(S.lt||0)+dt:0;h.once("a",n<3,()=>h.say("e5"));}},
// ================= India =================
{id:"india",n:"Imphal and Kohima",d:"March 1944",s:"Three weeks of rice and no way back. Take Imphal and Kohima.",
 b:["Beyond the hills lies India, and a people you hope will rise against the British. The Fifteenth Army has crossed the Chindwin with three weeks of rice. After that, you will have to eat what you capture.","Two places matter: Imphal on its plain, and Kohima on the ridge above the only road. Jungle and hills hide you well, but they also slow you down.","Cut the road between them at Kanglatongbi early. Without it, Imphal can only be fed from the air."],
 o:{n:"jp",g:0,map:"imphal",slots:{e:"uk"},cash:900},hq:{p:[1320,480],e:[120,480]},
 win:"Imphal and Kohima have fallen. The gates of India are open.",loss:"The rice has run out, and the retreat to the Chindwin begins.",
 goals:[MG.take(["Imphal","Kohima"],"Take Imphal and Kohima",{pv:[720,480]}),MG.by(480,"Cut the supply road at Kanglatongbi within 8 minutes",h=>h.mine("Kanglatongbi"),{pv:[496,441],at:h=>h.city("Kanglatongbi")})],
 place:"Manipur, India, March 1944",sky:["#c3cdb6","#7f9a98",.8],
 intro:[["i1",-1,...MV(1180,480,90,10,200,50)],["i2",0,...MV(720,480,110,12,20,50)],["i3",0,...MV(320,648,100,12,40,50)],["i4",1,...MV(496,441,90,11,200,50)],["i5",-1,...MV2(1180,470,60,9,160,1280,480,185,38,136)]],
 act:MSHOW({go:[["p",-90,0]],sh:["p",740,470,80,80,14]}),
 setup(h){G.S.e.gen=1;G.S.e.money=350;G.S.e.winc=-85;for(const c of G.cities)c.o="e";h.own("p","Tamu","Palel");h.base("p",["inf","abn","supply","ammo"]);h.base("e",["inf","mech","supply","ammo"]);
  h.blds("e",[["bunker",770,440],["bunker",775,520],["bunker",370,640],["gunbat",690,450]]);h.regs("e",[["inf",760,480],["at",740,520],["inf",700,500],["inf",340,620],["hinf",320,680],["inf",500,460],["lt",600,470]],{hold:1});
  h.regs("p",[["inf",1150,420],["inf",1150,480],["inf",1150,540],["cmdo",1110,350],["cmdo",1120,620],["banz",1180,500],["tket",1210,460],["mort",1210,530],["eng",1180,560]]);},
 ev:[[120,h=>h.say("e1",{at:h.city("Imphal")})],[420,h=>{h.drop("e","aid",700,470);h.wave("e",["inf","inf"],20,300,h.city("Kanglatongbi"));h.say("e3",{at:h.city("Imphal")});}],[540,h=>{h.wave("p",["inf","banz"],1430,400,null).forEach(R=>order(R,1150,450,"mv"));h.say("e4");}],[840,h=>{h.wave("e",["inf","mt"],20,520,h.city("Imphal"));h.free(R=>R.s==="e");h.say("e5",{at:h.city("Imphal")});}]],
 tick(h){h.once("a",h.mine("Kanglatongbi"),()=>h.say("e2",{at:h.city("Kanglatongbi")}));}},
// ================= Moscow =================
{id:"moscow",n:"Moscow",d:"Winter 1944",s:"Your ally is coming from the other side. Be in Moscow before he is.",
 b:["Two armies are closing in on Moscow. Yours comes up the Smolensk road. The Japanese have crossed all of Siberia, and their general has sworn to be in the Kremlin first.","He is your ally, and he will help you against the Red Army. But whoever takes Kuntsevo, the last suburb on the main road, will march into Moscow at the head of the parade.","Be quick, but not careless. The Soviet tank ditches and the winter are as good as another army."],
 o:{n:"de",g:0,map:"moscow",cnt:{p:2,e:1},slots:{p2:"jp",e:"su"},cash:900},hq:{p:[120,620],p2:[120,230],e:[1320,480]},
 win:"Your tanks stand before the Kremlin, and the Japanese general sends his congratulations.",loss:"The parade in Red Square goes ahead without you.",
 goals:[{n:"Take Kuntsevo before the Japanese do",main:1,pv:[1055,643],at:h=>h.city("Kuntsevo"),f:h=>{const c=h.city("Kuntsevo");return c.o==="p"?1:c.o==="p2"?-1:0;},tx:h=>{const L=G.regs.filter(R=>R.s==="p2"&&!isT(R)&&R.m.length);if(!L.length)return"";const c=h.city("Kuntsevo"),d=Math.min(...L.map(R=>Math.hypot(R.x-c.x,R.y-c.y)));return"The Japanese are "+Math.round(d/10)*10+" meters away";}},
  MG.corps("Destroy the Soviet Corps HQ",{pv:[1320,480]}),MG.take(["Kubinka","Lobnya"],"Hold Kubinka and Lobnya as well",{main:0,pv:[957,134],f:h=>["Kubinka","Lobnya"].every(n=>h.city(n).o==="p")?1:0})],
 place:"West of Moscow, winter 1944",sky:["#c4cbd0","#8894a0",.9],
 intro:[["i1",-1,...MV(260,600,90,10,20,50)],["i2",-1,...MV(260,250,90,10,340,50)],["i3",0,...MV(1055,643,110,12,200,50)],["i4",1,...MV(1310,480,100,12,160,50)],["i5",2,...MV(720,480,110,12,20,50)],["i6",-1,...MV2(280,600,60,9,-20,160,610,185,38,44)]],
 act:MSHOW({go:[["p",120,-20],["p2",120,20]],sh:["p",760,480,120,160,14]}),
 setup(h){G.S.e.gen=3;G.S.e.winc=-20;G.S.p2.winc=-55;G.S.p2.money=450;h.own("p","Mozhaisk","Zvenigorod");h.own("e","Kubinka","Kuntsevo","Lobnya");h.base("p",["inf","arm","supply","ammo","oil"]);h.base("p2",["inf","mech","supply","ammo"]);h.base("e",["inf","arm","supply","ammo","oil"]);
  h.blds("e",[["bunker",1000,600],["bunker",1000,690],["bunker",960,420]]);h.regs("e",[["inf",730,460],["at",740,520],["inf",1000,640],["at",1010,690],["cons",1060,610],["inf",960,170],["mt",1100,560],["cons",760,480]],{hold:1});
  h.regs("p",[["inf",320,560],["inf",320,620],["inf",310,680],["mt",270,590],["mt",270,650],["eng",290,530],["art",230,620]]);h.regs("p2",[["inf",250,230],["cmdo",260,280],["tket",230,260]]);},
 ev:[[90,h=>h.say("e1")],[360,h=>{h.wave("e",["cons","cons","mt"],1430,300,h.city("Kubinka"));h.say("e2",{at:h.city("Kubinka")});}],[540,h=>{h.wave("p",["hvy","inf"],20,620,null).forEach(R=>order(R,280,600,"mv"));h.say("e3");}],[780,h=>{h.free(R=>R.s==="e");h.wave("e",["cons","inf","mt"],1430,700,h.city("Kuntsevo"));h.say("e5",{at:h.city("Kuntsevo")});}]],
 tick(h){h.once("a",h.city("Kuntsevo").o==="p",()=>h.say("e4",{at:h.corps("e")||h.city("Kuntsevo")}));},
 auto(h){if(G.t>240&&h.city("Kuntsevo").o!=="p")h.go(R=>R.s==="p"&&!isT(R)&&R.id%3,1055,643);}});
