"use strict";
// London and Rome, laid out from the real map: rivers, bridges, hills, airfields and the defence lines of the war. Same way of working as
// Washington (mapdata4.js): nothing is mirrored, the headquarters have spots of their own. Every new global name starts with m5_.
{const{def,lmk,paint,work,ditch,trench,rd}=m2_H,rs=s=>()=>(s=(s*16807)%2147483647)/2147483647,sow=(n,r0,r1,seed,ks)=>{const r=rs(seed),L=[];for(let i=0;i<n;i++)L.push([Math.round(r()*W),Math.round(r()*H),Math.round(r0+r()*(r1-r0)),ks[r()*ks.length|0]]);return L;},
 near=(L,x,y)=>{let m=1e9;for(let i=1;i<L.length;i++){const ax=L[i-1][0],ay=L[i-1][1],dx=L[i][0]-ax,dy=L[i][1]-ay,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(ax+dx*u-x,ay+dy*u-y));}return m;},
 // the streets of a city: blocks in a plain grid where p(x,y) says how likely one is, clear of everything named in keep: [x, y, distance]
 streets=(b,seed,o)=>{const r=rs(seed);let n=0;for(let y=o.y0;y<o.y1;y+=o.dy||68)for(let x=o.x0;x<o.x1;x+=o.dx||76){const X=x+(r()-.5)*7,Y=y+(r()-.5)*6,q=r(),u=r(),l=40+r()*10,w=24+r()*4,v=1+(r()*5|0);if(q>o.p(X,Y)||o.rv.some(([L,d])=>near(L,X,Y)<d+26)||o.keep.some(k=>Math.hypot(k[0]-X,k[1]-Y)<k[2]))continue;lmk(b,o.k(X,Y,u),X/b.W,Y/b.H,{one:1,w:l,h:w,v});n++;}return n;},
 T=(L,f)=>L.map(p=>f(p[0],p[1])),widen=(L,f)=>L.forEach((p,i)=>p[2]=rd(p[2]*f(i/L.length)));

 // ---------- London: the Thames from Hampton Court to Dartford, the stop lines of 1940 ----------
 THEMES.m3_ldn=Object.assign({},THEMES.spring,{woody:.35,rock:["#525c38","#69704a","#878562"],g:"#5f7440",bl:["#6d8246","#546a36","#7a8450","#5e763c","#727c48"],tr:{pine:.05,oak:.85,bush:.1}});
 {const WW=2100,HH=1500,G0=(lo,la)=>[Math.round((lo+.42)/.67*WW),Math.round((51.65-la)/.35*HH)],SZ=[WW,HH,2],
   TH=T([[-.45,51.392],[-.41,51.388],[-.36,51.402],[-.325,51.402],[-.308,51.418],[-.322,51.437],[-.31,51.457],[-.318,51.475],[-.288,51.489],[-.262,51.47],[-.235,51.49],[-.21,51.467],[-.176,51.481],[-.142,51.483],[-.122,51.495],[-.116,51.508],[-.092,51.508],[-.062,51.5],[-.036,51.51],[-.03,51.487],[-.006,51.48],[.004,51.506],[.03,51.496],[.062,51.496],[.092,51.512],[.13,51.51],[.17,51.489],[.215,51.473],[.27,51.462]],G0),
   LE=T([[-.018,51.665],[-.03,51.61],[-.046,51.575],[-.022,51.545],[.003,51.51]],G0),
   LMS=[["m5_parliament",896,642,34,62,0],["m5_stpaul",1022,566,56,34,0],["m5_tower",1150,578,40,40,0],["m5_palace",838,622,50,26,0],["m5_battersea",918,772,46,30,0]],
   TW=[["Kingston",400,1120],["Wimbledon",660,1010],["Streatham",930,968],["Croydon",1085,1215],["Bromley",1385,1095],["Lewisham",1290,880],["Eltham",1560,905],["Dartford",1935,945],["Ealing",330,560],["Hammersmith",590,600],["Camden",860,430],["Whitechapel",1140,440],["Stratford",1345,430],["Ilford",1590,400],["Wembley",420,350]],HQD=[960,215];
 def("london",{city:1,n:"London",d:"1940",best:"1v1",th:"m3_ldn",att:1,cash:300,sym:"mirror",hqs:{p:[[1240/WW,1395/HH],[640/WW,1390/HH],[1760/WW,1330/HH]],e:[[HQD[0]/WW,HQD[1]/HH],[1500/WW,190/HH]]},size:{1:SZ,2:SZ,3:SZ,4:SZ},
  h:"Operation Sea Lion has come ashore and stands before the capital. In the summer of 1940 rings of ditches and pillboxes were dug round London. The attack comes up from the south past Croydon and Biggin Hill, has to break the outer stop line, fight through the suburbs and force the Thames by its bridges. Parliament, St Paul's and the Tower stand on the north bank, half of the East End lies in ruins, and the last headquarters is on the northern heights. North is at the top.",
  mk(b){const m=m2_of(b.M),O={one:1,d:1},N=-1,x_=x=>x/WW,y_=y=>y/HH,uv=L=>L.map(p=>[p[0]/WW,p[1]/HH]),t=b.river("Thames",46,uv(TH),{one:1,amp:0,wv:.03}),l=b.river("Lea",18,uv(LE),{one:1,amp:3,lam:200,wv:.05});widen(b.M.rv[t].p,u=>u<.45?.72+u*.5:.95+(u-.45)*1.6);
   for(const[x,y,k,n]of[[...G0(-.308,51.41),"stone","Kingston Bridge"],[...G0(-.288,51.489),"stone","Kew Bridge"],[...G0(-.212,51.468),"stone","Putney Bridge"],[...G0(-.158,51.482),"girder","Chelsea Bridge"],[...G0(-.077,51.504),"stone","Tower Bridge"],[...G0(.06,51.496),"girder","Woolwich"],[...G0(.2,51.478),"pontoon","Dartford crossing"]])b.cross([t],x_(x),y_(y),k,{n,w:30});
   for(const la of[51.615,51.575,51.535])b.cross([l],...G0(-.03,la).map((v,i)=>v/(i?HH:WW)),"stone",{w:26});
   for(const[k,x,y,w,h,a]of LMS)lmk(b,k,x_(x),y_(y),{one:1,w,h,a,keep:1});
   const keep=[...LMS.map(q=>[q[1],q[2],Math.max(q[3],q[4])/2+42]),...m4_tw(TW).map(q=>[q[1],q[2],92]),[HQD[0],HQD[1],195],...[800,850,900,950,1000,1060].map(x=>[x,888,62]),[770,560,70],[760,1290,150],[700,205,130]];
   streets(b,777,{x0:200,x1:1800,y0:70,y1:1010,rv:[[TH,42],[LE,24]],keep,p:(x,y)=>{const d=Math.hypot((x-985)*.8,(y-590)*1.25);return d<430?.96:d<600?.74:d<720?.32:0;},k:(x,y,u)=>x>1080&&y<720&&u<.55?"m2_ruin":u<.16?"m2_ruin":u<.5?"m2_flats":"m5_terrace"});
   // the outer stop line: a ditch from the Thames at Kingston round to the Thames at Dartford, pillboxes behind its gaps
   ditch(b,uv([[470,1160],[600,1172],[720,1150],[860,1158]]),{one:1});ditch(b,uv([[1150,1128],[1260,1160],[1390,1186],[1520,1150]]),{one:1});ditch(b,uv([[1600,1110],[1710,1060],[1830,1040]]),{one:1});
   for(const[x,y]of[[560,1138],[800,1118],[1010,1105],[1200,1090],[1470,1122],[1650,1050],[1800,1002]])work(b,"bunker",x_(x),y_(y),{...O,v:"conc",a:Math.PI/2});for(const[x,y]of[[700,1090],[1290,1040],[1580,1000]])work(b,"gunbat",x_(x),y_(y),{...O,v:"pit",a:Math.PI/2});
   trench(b,uv([[500,1128],[590,1140],[680,1122]]),{one:1});trench(b,uv([[1180,1098],[1270,1122],[1360,1146]]),{one:1});trench(b,uv([[800,900],[880,888],[980,900],[1060,880]]),{one:1});
   // the inner line: the bridges
   for(const[x,y]of[[555,735],[690,715],[958,600],[1070,545],[1440,600],[475,632]])work(b,"bunker",x_(x),y_(y),{...O,v:"conc",a:Math.PI/2});for(const[x,y]of[[760,500],[1210,560]])work(b,"gunbat",x_(x),y_(y),{...O,v:"pit",a:Math.PI/2});
   for(const[x,y]of[[770,560],[1010,800],[1480,480]])for(const[dx,dy]of[[0,-22],[-26,16],[26,16]])work(b,"aabat",x_(x+dx),y_(y+dy),{...O,v:"pit"});
   paint(b,"strip",x_(760),y_(1290),{one:1,w:26,l:220,a:.12,clr:105});paint(b,"strip",x_(1610),y_(1385),{one:1,w:26,l:220,a:-.35,clr:105});paint(b,"strip",x_(700),y_(205),{one:1,w:26,l:190,a:.5,clr:95});lmk(b,"m3_hangar",x_(740),y_(1240),{one:1,w:56,h:32,a:.12,keep:1});lmk(b,"m3_hangar",x_(655),y_(150),{one:1,w:56,h:32,a:.5,keep:1});
   for(const[n,x,y,k]of[["Thames",1620,640,"r"],["Hyde Park",765,610,"w"],["Westminster",880,700,"p"],["St Paul's",1020,530,"p"],["The Tower",1205,592,"p"],["Croydon Aerodrome",760,1330,"p"],["Biggin Hill",1610,1430,"p"],["Hendon",700,250,"p"],["Outer stop line",1330,1200,"x"],["Hampstead Heath",770,330,"w"],["Richmond Park",560,880,"w"],["Isle of Dogs",1225,640,"p"]])b.label(n,x_(x),y_(y),k);},
  free:()=>({towns:m4_tw(TW),hills:[[24,.6,[760,345],[800,360]],[26,.7,[1690,770],[1730,790]],[24,.7,[1120,1010],[1140,1035]],[26,.8,[1930,1330],[1990,1370]],[26,.8,[200,1330],[260,1370]]],
   woods:sow(150,14,28,31,["oak","oak","oak","pine"]).concat([[735,350,24],[690,340,22],[520,870,26],[570,860,24],[600,890,22],[1500,330,24]])})});}

 // ---------- Rome: the Tiber and the walls, Highways 6 and 7 past the Alban Hills ----------
 THEMES.m3_rome=Object.assign({},THEMES.ld_sicily,{woody:.28,rock:["#6b6a48","#85805c","#a59a76"]});
 {const WW=2000,HH=1400,SZ=[WW,HH,2],
   TI=[[667,-40],[645,110],[742,200],[700,262],[600,318],[495,300],[425,362],[492,428],[486,500],[535,578],[512,655],[497,760],[418,880],[225,945],[112,1065],[28,1126],[-70,1190]],AN=[[2060,320],[1800,352],[1500,372],[1290,338],[1100,350],[900,312],[738,222]],
   LMS=[["m5_stpeter",392,512,58,44,Math.PI/2],["m5_colosseum",655,600,50,42,0],["m5_vittoriano",598,512,40,28,0],["m5_angelo",420,436,28,28,0],["m5_eur",585,985,28,28,0]],
   TW=[["Prati",345,430],["Trastevere",420,625],["Testaccio",592,800],["Monti",708,505],["San Lorenzo",875,520],["Monte Sacro",880,200],["Tor Sapienza",1165,480],["Cinecitta",1075,850],["Quadraro",925,745],["Ostiense",470,985],["Ciampino",1290,1040],["Frascati",1640,1030],["Monte Mario",285,300],["Settebagni",800,65]],HQD=[205,150],
   // the walls of Aurelian, open at the gates
   WA=[[[548,392],[602,370]],[[646,366],[704,376],[742,396]],[[776,426],[796,470],[800,506]],[[800,552],[786,604],[768,636]],[[738,672],[704,706],[676,716]],[[630,718],[590,704],[562,684]]];
 def("rome",{city:1,n:"Rome",d:"June 1944",best:"1v1",th:"m3_rome",att:1,cash:550,sym:"mirror",hqs:{p:[[1865/WW,800/HH],[1330/WW,1290/HH],[1800/WW,180/HH]],e:[[HQD[0]/WW,HQD[1]/HH],[160/WW,700/HH]]},size:{1:SZ,2:SZ,3:SZ,4:SZ},
  h:"The road to Rome. The attack comes from the south east, by Highway 6 from Valmontone and Highway 7 round the Alban Hills, through the Caesar Line and the airfields at Ciampino and Centocelle. The old walls of the city are open only at the gates, and behind them every bridge over the Tiber is guarded. The Colosseum and St Peter's stand between the lines. The last headquarters is on the far side of the river, on the Via Cassia. North is at the top.",
  mk(b){const m=m2_of(b.M),O={one:1,d:1},x_=x=>x/WW,y_=y=>y/HH,uv=L=>L.map(p=>[p[0]/WW,p[1]/HH]),t=b.river("Tiber",40,uv(TI),{one:1,amp:0,wv:.04}),a=b.river("Aniene",22,uv(AN),{one:1,amp:5,lam:220,wv:.06});widen(b.M.rv[t].p,u=>.85+u*.6);widen(b.M.rv[a].p,u=>.7+u*.35);
   for(const[x,y,n]of[[548,312,"Ponte Milvio"],[490,465,"Ponte Sant'Angelo"],[525,620,"Ponte Sublicio"],[460,825,"Ponte della Magliana"],[690,160,"Castel Giubileo"],[170,1003,"Ponte Galeria"]])b.cross([t],x_(x),y_(y),"stone",{n,w:28,gap:40});for(const x of[860,1150,1480])b.cross([a],x_(x),y_(338),"stone",{w:26});
   for(const[k,x,y,w,h,q]of LMS)lmk(b,k,x_(x),y_(y),{one:1,w,h,a:q,keep:1});
   for(const S of WA)for(let i=1;i<S.length;i++){const p=S[i-1],q=S[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/26));for(let j=0;j<n;j++)lmk(b,"m5_wall",x_(p[0]+(q[0]-p[0])*(j+.5)/n),y_(p[1]+(q[1]-p[1])*(j+.5)/n),{one:1,w:rd(l/n+1),h:8,a:Math.atan2(q[1]-p[1],q[0]-p[0]),v:j%2,keep:1});}
   const keep=[...LMS.map(q=>[q[1],q[2],Math.max(q[3],q[4])/2+40]),...m4_tw(TW).map(q=>[q[1],q[2],90]),[HQD[0],HQD[1],200],...WA.flatMap(S=>S.flatMap((p,i)=>i?[0,.25,.5,.75,1].map(u=>[S[i-1][0]+(p[0]-S[i-1][0])*u,S[i-1][1]+(p[1]-S[i-1][1])*u,42]):[])),[1010,665,130],[1100,615,85],[312,612,78],[345,228,70]];
   streets(b,1944,{x0:225,x1:1240,y0:80,y1:1000,rv:[[TI,34],[AN,22]],keep,p:(x,y)=>{const d=Math.hypot(x-620,(y-540)*1.1);return d<360?.96:d<480?.76:d<640?.32:0;},k:(x,y,u)=>u<.12?"m2_ruin":"m5_palazzo"});
   // the Caesar Line from the Aniene to the Alban Hills, then the southern roads, then walls and bridges
   const cx=m4_CUT?-170:0,cl=L=>L.map(p=>[p[0]>1340?p[0]+cx:p[0],p[1]]);trench(b,uv(cl([[1440,450],[1455,520],[1435,590],[1455,660],[1440,720]])),{one:1});trench(b,uv(cl([[1445,800],[1465,870],[1500,940]])),{one:1});trench(b,uv([[1150,1180],[1220,1195],[1290,1185],[1370,1200]]),{one:1});
   for(const[x,y]of cl([[1415,480],[1410,620],[1415,765],[1190,1160]]))work(b,"bunker",x_(x),y_(y),{...O,v:"conc",a:0});for(const[x,y]of cl([[1350,560],[1130,1080]]))work(b,"gunbat",x_(x),y_(y),{...O,v:"pit",a:0});
   for(const[x,y]of[[840,440],[835,650],[440,300],[430,560]])work(b,"bunker",x_(x),y_(y),{...O,v:"conc",a:0});for(const[x,y]of[[330,560],[520,240]])work(b,"gunbat",x_(x),y_(y),{...O,v:"pit",a:0});
   for(const[x,y]of[[1010,585],[300,700]])for(const[dx,dy]of[[0,-22],[-26,16],[26,16]])work(b,"aabat",x_(x+dx),y_(y+dy),{...O,v:"pit"});
   paint(b,"strip",x_(1010),y_(665),{one:1,w:26,l:210,a:-.2,clr:100});paint(b,"strip",x_(1240),y_(1120),{one:1,w:26,l:200,a:.35,clr:90});lmk(b,"m3_hangar",x_(1100),y_(615),{one:1,w:56,h:32,a:-.2,keep:1});
   for(const[n,x,y,k]of[["Tiber",470,880,"r"],["Aniene",1300,312,"r"],["Vatican",392,556,"p"],["Colosseum",660,640,"p"],["Alban Hills",1740,1240,"m"],["Centocelle airfield",1010,705,"p"],["Ciampino airfield",1240,1160,"p"],["Caesar Line",1500+cx,600,"x"],["Highway 6",1560,770,"x"],["Highway 7",1010,1000,"x"],["Villa Borghese",690,340,"w"],["Via Cassia",330,140,"x"]])b.label(n,x_(x),y_(y),k);},
  free:()=>({towns:m4_tw(TW),hills:[[46,1.3,[1610,1200],[1680,1240],[1760,1210]],[50,1.5,[1850,1270],[1930,1230],[1980,1300]],[42,1.2,[1560,1330],[1640,1370]],[28,.9,[330,215],[360,240]],[24,.7,[300,585],[320,640]],[30,.9,[1880,480],[1950,520]],[24,.8,[1700,560]]],
   woods:sow(150,13,26,66,["olive","olive","stone","orch"]).concat([[655,322,20,"stone"],[720,335,18,"stone"],[1760,1110,28,"stone"],[1500,1240,26,"stone"]])})});}
}
Object.assign(m3_WMAP,{London:"london",Rome:"rome"});
