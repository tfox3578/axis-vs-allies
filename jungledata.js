// Jungle battle maps: Southeast Asia and the Southwest Pacific. Loaded after mapdata.js; the scenery for them is in jungle.js.
// A sea here has a real beach: M.beach = [[x, y, depth of sand], ...] follows the shore so that landings can find it later.
// M.jg holds what only the jungle theme draws: paddies, airstrips, kunai grass. Still water (swamp, pond, lake) is a short "river" with a mark on it.
// Names and dates are real. The ground is simplified for play and is not a copy of any other game's map.
THEMES.jungle={g:"#3b5425",bl:["#4a682c","#3a5426","#5c6e30","#6c6a34","#4e5e28","#33502a","#585c2a"],fld:null,fr:["#263f1e","#30361d"],rd:["#774630","#a4623c","#8a5236"],wt:["#39491f","#5c672c","#7a5e3e"],rock:["#3f4a32","#56603e","#727a52"],sky:"#a7b8ae",out:"#365224",
 tr:{pine:.3,oak:.4,bush:.3},tufts:[["#4f6e2c","#7e9a44"],["#44702a","#84aa4a"]],tk:1.3,br:"wood",pw:"#3f6f78",
 // the sea: deep, shallow over sand, reef, dry sand, wet sand
 sea:["#1c5a86","#35a8a2","#2a8a86","#b8a67e","#927c5a"]};
THEMES.jungle_my=Object.assign({},THEMES.jungle,{rd:["#7c4a2c","#b06c3c","#96583a"]});
THEMES.jungle_bu=Object.assign({},THEMES.jungle,{g:"#465c28",rd:["#80533a","#ab7448","#946040"]});
THEMES.jungle_ph=Object.assign({},THEMES.jungle);
const jg_is=th=>typeof th==="string"&&th.slice(0,6)==="jungle";
// world map: the look of a random battlefield in these territories (world.js asks for it by the territory's name)
const jg_WTH={"Malaya":"jungle_my","Sumatra":"jungle_my","Java":"jungle_my","Borneo":"jungle_my","Celebes":"jungle_my","Burma":"jungle_bu","Siam":"jungle_bu","Indochina":"jungle_bu","Philippines":"jungle_ph","Formosa":"jungle_ph",
 "Solomon Islands":"jungle","New Guinea":"jungle","Gilbert Islands":"jungle","Marshall Islands":"jungle","Caroline Islands":"jungle","Mariana Islands":"jungle","Fiji":"jungle","Samoa":"jungle","New Caledonia":"jungle","Wake Island":"jungle","Okinawa":"jungle"};
// how far a spot is out to sea, in units: above 0 it is water, below it is that far inland
function jg_seaD(M,x,y){let d=-1e9;for(const S of M.sea||[]){const R=S.w/2;for(const p of S.p){const dx=p[0]-x;if(dx>R+90||dx<-R-90)continue;const e=R-Math.hypot(dx,p[1]-y);if(e>d)d=e;}}return d;}
// depth of the sand at a place along the shore
const jg_sand=(x,y)=>27+17*vnoise(x*.011+3,y*.011+7);
// after a map is laid out: record the beach, and keep woods off the sand, the airstrips and the paddies
function jg_finish(q,D,size){const M=q.M,J=M.jg=M.jg||{};J.pad=J.pad||[];J.af=J.af||[];J.kun=J.kun||[];
  M.beach=[];for(const S of M.sea||[]){const top=S.p[0][1]<H/2,L=[];for(let x=0;x<=W;x+=24){let a=top?0:H,b=top?H*.4:H*.6;if(jg_seaD(M,x,a)<=0)continue;for(let i=0;i<14;i++){const m=(a+b)/2;if(jg_seaD(M,x,m)>0)a=m;else b=m;}L.push([x,Math.round(a*10)/10,Math.round(jg_sand(x,a))]);}if(L.length)M.beach.push(...L);}
  const inR=(f,x,y,l,w,a,pad)=>{const ca=Math.cos(a),sa=Math.sin(a),u=(f.x-x)*ca+(f.y-y)*sa,v=-(f.x-x)*sa+(f.y-y)*ca;return Math.abs(u)<l/2+f.r+pad&&Math.abs(v)<w/2+f.r+pad;};
  for(let i=q.forests.length-1;i>=0;i--){const f=q.forests[i];if(!f.k)f.k="jungle";let r=f.r;if((M.sea||[]).length){const d=-jg_seaD(M,f.x,f.y)-jg_sand(f.x,f.y)-5;if(d<r)r=d;}
    if(J.af.some(s=>inR(f,s.x,s.y,s.l,s.w,s.a,10))||J.pad.some(p=>inR(f,p[0],p[1],p[2],p[3],p[4],-f.r*.55)))r=0;
    if(r<15)q.forests.splice(i,1);else f.r=Math.round(r);}
  J.pad=J.pad.filter(p=>!q.cities.some(c=>Math.hypot(c.x-p[0],c.y-p[1])<50+Math.min(p[2],p[3])*.4));}
{const mm=mapMake;mapMake=function(id,size){const q=mm(id,size);if(MAPS[id]&&MAPS[id].jg)jg_finish(q,MAPS[id],size);return q;};}
{const def=(id,o)=>{o.jg=1;MAPS[id]=o;MAPORD.push(id);};
const home=(b,WN,EN,dv,x)=>{b.hm=1;for(let i=0;i<b.n;i++)b.town(WN[i],b.ax(x||390),b.lv(i,i%2?-dv:dv),EN[i]);b.hm=0;};
const towns=(b,L)=>{for(const[a,u,v,c,m]of L)if((m||1)<=b.n)b.town(a,u,v,c);};
const cross=(b,r,L)=>{for(const[u,v,k,m,w]of L)if((m||1)<=b.n)b.cross(r,u,v,k,w?{w}:{});};
const J=b=>b.M.jg||(b.M.jg={pad:[],af:[],kun:[]});
const tw=(b,x,y)=>symPt(b.M,x,y),rd=v=>Math.round(v*10)/10;
// the sea along the top or bottom edge. dep(u): how far the water reaches into the map at u (0 at the side edges, .5 in the middle; the same for both halves)
const coast=(b,name,top,dep)=>{const w=440,P=[];for(let i=-4;i<=64;i++){const u=i/60,d=dep(Math.max(0,Math.min(u,1-u))),y=d-w/2;P.push([rd(u*b.W),rd(top?y:b.H-y)]);}b.M.sea.push({n:name,w,p:P});b.label(name,.5,top?b.ay(34):1-b.ay(34),"r");};
// still water with a ragged outline: kind sw (swamp), pond (tin tailings), lake
const still=(b,name,kind,u,v,R,o={})=>{const x=u*b.W,y=v*b.H,n=o.n||5,a0=b.r()*6.28,P=[[x,y,R*1.6]];for(let i=0;i<n;i++){const a=a0+i/n*6.28,d=R*(.36+b.r()*.16);P.push([x+Math.cos(a)*d*(o.sx||1),y+Math.sin(a)*d*(o.sy||1),R*(1.05+b.r()*.3)]);}
  const mk=(L,nm)=>{const e={n:nm,w:R*1.5,p:L.map(p=>[rd(p[0]),rd(p[1]),rd(p[2])])};e[kind]=1;b.M.rv.push(e);};mk(P,name);if(!o.one){const q=tw(b,x,y);if(Math.hypot(q[0]-x,q[1]-y)>R)mk(P.map(p=>[...tw(b,p[0],p[1]),p[2]]),o.pair||name);}};
// rice paddies: a block of small flooded fields with bunds, w by h units, turned by a
const pad=(b,u,v,w,h,a=0,one)=>{const x=u*b.W,y=v*b.H;J(b).pad.push([rd(x),rd(y),w,h,a]);if(!one){const q=tw(b,x,y);if(Math.hypot(q[0]-x,q[1]-y)>20)J(b).pad.push([rd(q[0]),rd(q[1]),w,h,b.M.sym==="mirror"?-a:a]);}};
const kun=(b,u,v,R,one)=>{const x=u*b.W,y=v*b.H;J(b).kun.push([rd(x),rd(y),R]);if(!one){const q=tw(b,x,y);if(Math.hypot(q[0]-x,q[1]-y)>20)J(b).kun.push([rd(q[0]),rd(q[1]),R]);}};
// an airstrip: painted and furnished only, it does not change the ground for play. k: "coral" pale crushed coral, "mat" steel planking, "earth"
const strip=(b,n,u,v,l,w,a,k,twin)=>{const x=u*b.W,y=v*b.H;J(b).af.push({n,x:rd(x),y:rd(y),l,w,a,k:k||"earth"});if(twin){const q=tw(b,x,y);J(b).af.push({n:twin,x:rd(q[0]),y:rd(q[1]),l,w,a:b.M.sym==="mirror"?-a:a,k:k||"earth"});}};

// 11. Guadalcanal: the airfield behind the beach
def("guadalcanal",{keep:[["Henderson Field","Kukum"],["Henderson Field","Kukum","Lunga Point"],["Henderson Field","Kukum","Lunga Point","Gifu","Point Cruz"],["Henderson Field","Kukum","Lunga Point","Gifu","Point Cruz"]],n:"Guadalcanal",d:"August to November 1942",best:"2v2",th:"jungle",sym:"mirror",band:[.2,1],
 h:"The Marines landed on 7 August 1942 and took the half-built airstrip they named Henderson Field. For three months the Japanese came at it along the coast and out of the jungle over Edson's Ridge. North is at the top.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),cy=b.ay(196);
  coast(b,"Sealark Channel",1,us=>104-30*Math.exp(-Math.pow((us-.5)/.085,2))+9*Math.sin(us*21+1)+6*Math.sin(us*47));
  const L=.5-b.ax(225+12*n),r=b.river("Lunga River",26,[[L-.03,1],[L+.012,.82],[L-.016,.64],[L+.012,.46],[L-.004,.28],[L+.008,.12],[L+.012,0]],{pair:"Tenaru River",amp:10,lam:300});
  cross(b,[r],[[L,cy,"wood"],[L,.47,"ford"],[L,.66,"wood"],[L,.85,"ford"],[L,.34,"ford",2],[L,.56,"ford",3],[L,.95,"wood",4]]);
  if(n>2){const m=b.ax(Math.max(400,b.W/2-590)),r2=b.river("Matanikau River",20,[[m+.02,.66],[m-.012,.5],[m+.01,.34],[m-.006,.18],[m,0]],{pair:"Malimbiu River",amp:8,lam:240});cross(b,[r2],[[m,cy,"wood"],[m,.4,"ford"],[m,.56,"ford"]]);}
  b.town("Henderson Field",.5,b.ay(430));b.town("Lunga Point",.5,b.ay(186));strip(b,"Henderson Field",.5,b.ay(522),Math.min(380,b.W*.24),34,0,"coral");
  home(b,["Kokumbona","Tassafaronga","Mamara","Visale"],["Tasimboko","Taivu Point","Tetere","Aola"],.16,n>2?480:390);
  towns(b,[["Kukum",.5-b.ax(355+12*n),cy,"Tenaru"],["Gifu",.36,.7,"Koilotumaria",3],["Point Cruz",b.ax(292),cy+b.ay(4),"Koli Point",3]]);
  // Edson's Ridge south of the field, Mount Austen above the upper Lunga
  b.mt(25*s,[[.5,b.ay(650)],[.5,b.ay(760)]],{h:.45,one:1});b.label("Edson's Ridge",.5,b.ay(705),"m");
  b.mt(36*s,[[u(.235),.89],[u(.245),.97]],{h:.9});b.label("Mount Austen",u(.24),.93,"m");if(n>1)b.mt(28*s,[[u(.24),.47],[.27,.53]],{h:.6});
  // the Lever Brothers coconut plantation along the shore, jungle inland
  b.wood(40,[[L+b.ax(70),cy+b.ay(40)],[.5-b.ax(120),cy+b.ay(46)]],{k:"coco"});b.wood(36,[[u(.24),cy+b.ay(44)],[L-b.ax(64),cy+b.ay(50)]],{k:"coco"});
  b.wood(62*s,[[u(.21),.99],[.3,.94],[.4,.98],[.47,.93]],{k:"jungle"});b.wood(50*s,[[.4,.7],[.44,.78],[.43,.86]],{k:"jungle"});b.wood(46*s,[[u(.22),.66],[.28,.7],[.3,.76]],{k:"jungle"});
  b.wood(42*s,[[L-b.ax(70),.36],[L-b.ax(84),.5]],{k:"jungle"});b.wood(40*s,[[.5-b.ax(150),.5+b.ay(20)],[.5-b.ax(170),.5+b.ay(90)]],{k:"jungle"});b.wood(40*s,[[u(.22),.48],[.26,.56]],{k:"jungle"});if(n>1)b.wood(40*s,[[u(.22),.33],[.27,.36]],{k:"jungle"});b.wood(26,[[.44,.6],[.455,.64]],{k:"bamboo"});
  b.wood(40*s,[[L+b.ax(80),.6],[L+b.ax(96),.7]],{k:"jungle"});b.wood(34*s,[[.5-b.ax(70),b.ay(830)],[.5-b.ax(110),b.ay(900)]],{k:"jungle"});if(n>1){b.wood(42*s,[[u(.23),.8],[.27,.86]],{k:"jungle"});b.wood(34*s,[[.3,.3],[.33,.36]],{k:"jungle"});}
  b.scatter(24*b.A,22,46,{k:"jungle",u0:b.u0,u1:.48,v0:.3});
  kun(b,.5,b.ay(700),74,1);kun(b,.5-b.ax(120),b.ay(600),60);kun(b,.44,.52,50);kun(b,.34,.56,56);b.label("Lever Plantation",.5-b.ax(190),cy+b.ay(52),"w");}});

// 12. Buna and Gona: beachheads among the swamps
def("buna",{keep:[["Sanananda","Soputa","Gona"],["Sanananda","Soputa","Gona","Huggins' Roadblock"],["Sanananda","Soputa","Gona","Huggins' Roadblock","Haddy's Village"],["Sanananda","Soputa","Gona","Huggins' Roadblock","Haddy's Village","Jumbora"]],n:"Buna and Gona",d:"November 1942 to January 1943",best:"3v3",th:"jungle",sym:"mirror",band:[.2,1],
 h:"After the Kokoda Track, Australians and Americans had to dig the Japanese out of the beachheads on the north coast of Papua: bunkers in coconut groves, with kunai grass and shoulder-deep swamp behind them. North is at the top.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),cy=b.ay(198);
  coast(b,"Solomon Sea",1,us=>98-18*Math.exp(-Math.pow((us-.5)/.06,2))+11*Math.sin(us*17+2)+7*Math.sin(us*39));
  const A=.5-b.ax(238+10*n),r=b.river("Gona Creek",24,[[A+.02,1],[A-.012,.82],[A+.014,.64],[A-.01,.46],[A+.006,.28],[A,.12],[A+.006,0]],{pair:"Girua River",amp:9,lam:280});
  cross(b,[r],[[A,cy,"wood"],[A,.52,"ford"],[A,.74,"wood"],[A,.37,"ford",2],[A,.9,"ford",3],[A,.63,"ford",4]]);
  if(n>1){const C=b.ax(Math.max(395,b.W/2-600)),r2=b.river("Amboga River",17,[[C+.012,.52],[C-.01,.38],[C+.006,.24],[C,.1],[C,0]],{pair:"Entrance Creek",amp:6,lam:200});cross(b,[r2],[[C,cy,"wood"],[C,.36,"ford"],[C,.46,"ford",3]]);}
  // the swamps: the tracks run between them
  still(b,"Swamp","sw",.5-b.ax(140),.37,40*s);still(b,"Swamp","sw",.5-b.ax(150),.62,46*s);still(b,"Swamp","sw",A-b.ax(128),.5,44*s,{sy:1.3});if(n>1)still(b,"Swamp","sw",A-b.ax(110),.8,38*s);if(n>2)still(b,"Swamp","sw",.5-b.ax(120),.9,34*s);
  b.town("Sanananda",.5,b.ay(190));b.town("Huggins' Roadblock",.5,.52);b.town("Soputa",.5,.8);
  home(b,["Awala","Wairopi","Popondetta","Isivita"],["Dobodura","Ango","Hariko","Pongani"],.16,n>1?500:390);
  towns(b,[["Gona",A-b.ax(112),cy,"Buna Village"],["Haddy's Village",b.ax(292),cy+b.ay(4),"Buna Mission",3],["Jumbora",.36,.68,"Simemi",4],["Cape Killerton",.5-b.ax(128),cy,"Giruwa",5]]);
  // coconut groves along the shore, jungle and sago behind
  b.wood(36,[[u(.23),cy+b.ay(46)],[A-b.ax(200),cy+b.ay(50)]],{k:"coco"});b.wood(36,[[A+b.ax(60),cy+b.ay(44)],[.5-b.ax(110),cy+b.ay(48)]],{k:"coco"});
  b.wood(60*s,[[u(.21),.98],[.3,.94],[.38,.99],[.46,.96]],{k:"jungle"});b.wood(44*s,[[u(.22),.3],[.27,.33]],{k:"jungle"});b.wood(40*s,[[.4,.56],[.43,.6]],{k:"jungle"});b.wood(42*s,[[.42,.7],[.44,.78]],{k:"jungle"});b.wood(40*s,[[u(.22),.62],[.27,.66]],{k:"jungle"});b.wood(34*s,[[A+b.ax(74),.3],[A+b.ax(80),.4]],{k:"jungle"});
  b.wood(30,[[A-b.ax(70),.66],[A-b.ax(64),.72]],{k:"bamboo"});b.wood(38*s,[[.5-b.ax(64),.36],[.5-b.ax(70),.44]],{k:"jungle"});b.wood(36*s,[[A-b.ax(60),.3],[A-b.ax(70),.38]],{k:"jungle"});b.wood(40*s,[[A+b.ax(90),.86],[A+b.ax(140),.92]],{k:"jungle"});if(n>1)b.wood(38*s,[[u(.22),.5],[.26,.54]],{k:"jungle"});
  b.scatter(24*b.A,22,46,{k:"jungle",u0:b.u0,u1:.47,v0:.3});
  kun(b,.5-b.ax(60),.67,54);kun(b,u(.27),.42,66);kun(b,u(.25),.8,60);kun(b,A+b.ax(90),.56,50);kun(b,.5,.94,60,1);
  if(b.W/2>640)strip(b,"Old Strip",.5+b.ax(Math.min(560,b.W/2-330)),cy+b.ay(128),250,28,.12,"earth");b.label("Duropa Plantation",1-u(.27),cy+b.ay(60),"w");}});

// 13. Leyte: the landing beaches and the valley behind
def("leyte",{keep:[["Tanauan","Dagami","Palo"],["Tanauan","Dagami","Palo","Pastrana"],["Tanauan","Dagami","Palo","Pastrana","Jaro","San Jose"],["Tanauan","Dagami","Palo","Pastrana","Jaro","San Jose","Santa Fe"]],n:"Leyte",d:"October 1944",best:"3v3",th:"jungle_ph",sym:"mirror",band:[0,.8],
 h:"A-Day, 20 October 1944: four divisions landed between Tacloban and Dulag and MacArthur waded ashore at Palo. Behind the beaches lay swamp, rice paddies and the road into Leyte Valley, watched from Hill 522 and Catmon Hill. North is to the left.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),cy=1-b.ay(198);
  coast(b,"Leyte Gulf",0,us=>102+14*Math.sin(us*13+1)-16*Math.exp(-Math.pow((us-.5)/.1,2))+7*Math.sin(us*41));
  const P=.5-b.ax(232+10*n),r=b.river("Palo River",26,[[P-.03,0],[P+.012,.16],[P-.014,.34],[P+.012,.52],[P-.006,.7],[P+.004,.86],[P,1]],{pair:"Marabang River",amp:9,lam:290});
  cross(b,[r],[[P,cy,"girder"],[P,.5,"ford"],[P,.28,"wood"],[P,.66,"ford",2],[P,.1,"ford",3],[P,.4,"ford",4]]);
  if(n>2){const C=b.ax(Math.max(400,b.W/2-590)),r2=b.river("Burayan River",17,[[C+.014,.4],[C-.01,.56],[C+.008,.72],[C,.88],[C,1]],{pair:"Daguitan River",amp:6,lam:210});cross(b,[r2],[[C,cy,"wood"],[C,.6,"ford"],[C,.48,"ford"]]);}
  // Hill 522 over Palo, Catmon Hill over Dulag, and the central range along the far edge
  b.mt(27*s,[[P-b.ax(92),1-b.ay(350)],[P-b.ax(118),1-b.ay(402)]],{h:.7});b.label("Hill 522",P-b.ax(104),1-b.ay(376),"m");b.label("Catmon Hill",1-P+b.ax(104),1-b.ay(376),"m");
  b.mt(50*s,[[u(.2),-.02],[.29,.035],[.38,-.01]],{h:1.1});if(n>1)b.mt(30*s,[[.42,.2],[.45,.25]],{h:.6});if(n>2)b.mt(28*s,[[u(.24),.5],[.27,.56]],{h:.6});
  still(b,"Swamp","sw",.5-b.ax(112),1-b.ay(345),30*s);if(n>1)still(b,"Swamp","sw",P-b.ax(150),.4,34*s);
  b.town("Tanauan",.5,1-b.ay(192));b.town("Dagami",.5,.3);home(b,["Tacloban","Alangalang","Barugo","Carigara"],["Abuyog","Julita","Javier","Baybay"],.16,n>2?480:390);
  towns(b,[["Palo",P-b.ax(118),cy,"Dulag"],["Pastrana",.41,.5,"Burauen",2],["Jaro",.31,.17,"La Paz",3],["San Jose",b.ax(292),cy-b.ay(4),"Rizal",3],["Santa Fe",.42,.73,"Tabontabon",4]]);
  strip(b,"Buri airstrip",.555,.405,170,24,-.3,"mat");
  b.wood(36,[[u(.34),cy-b.ay(48)],[P-b.ax(210),cy-b.ay(44)]],{k:"coco"});b.wood(36,[[P+b.ax(64),cy-b.ay(46)],[.5-b.ax(110),cy-b.ay(50)]],{k:"coco"});
  b.wood(52*s,[[.4,.03],[.46,.09],[.5,.04]],{k:"jungle"});b.wood(44*s,[[u(.22),.02],[.3,.1]],{k:"jungle"});b.wood(40*s,[[.33,.44],[.36,.5]],{k:"jungle"});b.wood(38*s,[[u(.23),.44],[.26,.5]],{k:"jungle"});b.wood(42*s,[[u(.22),.2],[.26,.28]],{k:"jungle"});b.wood(34*s,[[u(.24),.62],[.28,.66]],{k:"jungle"});b.wood(34*s,[[P+b.ax(70),.14],[P+b.ax(84),.22]],{k:"jungle"});b.wood(32*s,[[.42,.3],[.44,.34]],{k:"jungle"});if(n>1)b.wood(36*s,[[u(.23),.86],[.28,.9]],{k:"jungle"});b.wood(26,[[.37,.62],[.39,.66]],{k:"bamboo"});
  b.scatter(24*b.A,22,46,{k:"jungle",u0:b.u0,u1:.48,v1:.7});
  // rice in the valley
  pad(b,.5,.52,130,92,0,1);pad(b,.44,.63,104,70,.2);pad(b,P-b.ax(110),.58,96,80,-.1);pad(b,P+b.ax(84),.36,90,70,.15);pad(b,u(.27),.4,90,70,.1);pad(b,.5-b.ax(96),.17,96,66,-.15);if(n>1){pad(b,u(.25),.72,90,64,0);pad(b,.37,.86,84,56,.1);}kun(b,.33,.72,50);kun(b,.45,.16,44);kun(b,.445,.405,56);}});

// 14. Kampar: the trunk road under the mountain
def("kampar",{keep:[["Kampar","Kuala Dipang","Sahum"],["Kampar","Kuala Dipang","Sahum","Jeram"],["Kampar","Kuala Dipang","Sahum","Jeram","Malim Nawar"],["Kampar","Kuala Dipang","Sahum","Jeram","Malim Nawar","Tronoh"]],n:"Kampar",d:"December 1941 to January 1942",best:"2v2",th:"jungle_my",sym:"mirror",band:[.04,.86],
 h:"For four days the 11th Indian Division held the trunk road at Kampar, with the jungle mountain Bujang Melaka on one flank and open tin-mining land and swamp on the other. It gave way only when the Japanese landed behind it. North is to the left.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),my=1-b.ay(300);
  // Gunung Bujang Melaka, with the Sahum road round the back of it, and the low ridges before the town
  b.mt(60*s,[[.5-b.ax(205),my+b.ay(14)],[.5-b.ax(100),my-b.ay(6)],[.5,my-b.ay(16)]],{h:1.5});b.label("Bujang Melaka",.5,my,"m");b.label("Sahum road",.5-b.ax(210),1-b.ay(60),"p");
  b.mt(22*s,[[.5-b.ax(128),.6],[.5-b.ax(170),.56]],{h:.5});b.label("Green Ridge",.5-b.ax(150),.58,"m");b.label("Cemetery Ridge",.5+b.ax(150),.58,"m");if(n>1)b.mt(26*s,[[u(.25),.62],[.28,.68]],{h:.6});
  const K=.5-b.ax(258+10*n),r=b.river("Sungai Kampar",22,[[K-.03,0],[K+.012,.14],[K-.012,.28],[K+.01,.42],[K-.006,.54],[.5-b.ax(268),my-b.ay(96)],[.5-b.ax(226),my-b.ay(6)]],{pair:"Sungai Chenderiang",amp:7,lam:240});
  cross(b,[r],[[K,.47,"girder",1,24],[K,.22,"ford"],[K,.34,"wood",2],[K,.08,"ford",3],[K,.57,"ford",3]]);
  // tin mines: worked-out ground with milky tailing ponds
  still(b,"Tailing pond","pond",.5,.15,42*s,{one:1});still(b,"Tailing pond","pond",.5-b.ax(150),.25,30*s);still(b,"Tailing pond","pond",.5-b.ax(80),.34,22*s);still(b,"Tailing pond","pond",K+b.ax(96),.1,24*s);if(n>1)still(b,"Tailing pond","pond",u(.24),.2,28*s);if(n>2)still(b,"Tailing pond","pond",u(.27),.84,26*s);
  b.label("Tin mines",.5,.26,"x");b.rail([[0,.4],[.25,.415],[.5,.405],[.75,.415],[1,.4]]);
  b.town("Kampar",.5,.49);b.town("Sahum",.5,1-b.ay(100));b.town("Malim Nawar",.5,.31);home(b,["Gopeng","Kota Baharu","Batu Gajah","Pusing"],["Tapah","Bidor","Banir","Chenderiang"],.16,Math.max(338,K*b.W-112));
  towns(b,[["Kuala Dipang",K+b.ax(104),.34,"Mambang Diawan"],["Jeram",.37,.13,"Temoh",2],["Tronoh",u(.27),.3,"Tapah Road",4]]);
  // rubber estates in rows, jungle at the foot of the mountain
  b.wood(42*s,[[u(.23),.66],[.29,.7]],{k:"rubber"});b.wood(36*s,[[K+b.ax(70),.52],[K+b.ax(84),.6]],{k:"rubber"});b.wood(34*s,[[.5-b.ax(120),.47],[.5-b.ax(100),.53]],{k:"rubber"});if(n>1)b.wood(38*s,[[u(.23),.05],[.29,.07]],{k:"rubber"});
  b.wood(50*s,[[.5-b.ax(290),my+b.ay(40)],[.5-b.ax(320),my+b.ay(150)],[.5-b.ax(250),my+b.ay(250)]],{k:"jungle"});b.wood(46*s,[[u(.2),-.02],[.3,.02],[.4,-.02]],{k:"jungle"});b.wood(44*s,[[.36,.98],[.42,1.01]],{k:"jungle"});b.wood(40*s,[[u(.24),.84],[.3,.9]],{k:"rubber"});b.wood(44*s,[[u(.22),.94],[.29,.97]],{k:"jungle"});b.wood(30,[[.43,.2],[.45,.24]],{k:"bamboo"});
  b.scatter(24*b.A,22,46,{k:"jungle",u0:b.u0,u1:.48,v0:.05,v1:.62});
  pad(b,.5-b.ax(110),.4,90,60,.05);pad(b,u(.27),.82,84,60,0);kun(b,.44,.08,46);kun(b,.36,.3,44);}});

// 15. Imphal and Kohima: a plain ringed by jungle hills
def("imphal",{keep:[["Imphal","Kanglatongbi"],["Imphal","Kanglatongbi","Litan"],["Imphal","Kanglatongbi","Litan","Kangchup"],["Imphal","Kanglatongbi","Litan","Kangchup","Yaingangpokpi","Sangshak"]],n:"Imphal and Kohima",d:"March to July 1944",best:"4v4",th:"jungle_bu",
 h:"Three Japanese divisions crossed the Chindwin to seize the Imphal plain and cut the road at Kohima. Fourteenth Army held the hills round the plain, supplied by air, until the monsoon and hunger broke the attackers. North is to the left.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x);
  const I=.405,r=b.river("Iril River",23,[[I-.03,0],[I+.012,.15],[I-.012,.32],[I+.016,.5],[I-.004,.68],[I-.02,.85],[I+.008,1]],{pair:"Manipur River",amp:9,lam:290});
  cross(b,[r],[[I,.48,"wood"],[I,.2,"ford"],[I,.76,"ford"],[I,.33,"wood",2],[I,.62,"ford",2],[I,.9,"wood",3],[I,.07,"ford",4]]);
  // the hills: the Kohima road comes through a gap in the Naga Hills, its twin is the Shenam Saddle on the Tamu road
  if(n>2){b.mt(46*s,[[.295,.6+b.ay(36)],[.31,.69],[.3,.75]],{h:1.2});b.mt(44*s,[[.29,.75+b.ay(190)],[.3,1.02]],{h:1.1});b.label("Jessami track",.3+b.ax(70),.75+b.ay(95),"p");b.label("Mombi track",.7-b.ax(70),.25-b.ay(95),"p");}else b.mt(46*s,[[.295,.6+b.ay(36)],[.31,.72],[.29,.84],[.3,1.02]],{h:1.2});b.label("Naga Hills",.3,.68,"m");b.label("Shenam Saddle",.7,.42,"p");b.label("Kohima road",.3,.56,"p");
  b.mt(50*s,[[u(.2),-.02],[.3,.04],[.39,-.01]],{h:1.1});b.mt(27*s,[[.44,.35],[.465,.4]],{h:.9});b.label("Nungshigum",.45,.37,"m");b.label("Point 5846",.55,.63,"m");
  if(n>1)b.mt(30*s,[[u(.23),.3],[.27,.26]],{h:.7});if(n>2)b.mt(26*s,[[.43,.9],[.46,.95]],{h:.6});
  still(b,"Waithou Pat","lake",.45,.17,44*s,{pair:"Loktak Lake",sx:1.3});b.label("Loktak Lake",.55,.83,"r");
  b.town("Imphal",.5,.5);home(b,["Kohima","Zubza","Jotsoma","Dimapur"],["Tamu","Tiddim","Kalemyo","Witok"],.16,362);
  towns(b,[["Kanglatongbi",.345,.46,"Palel"],["Litan",.35,.2,"Bishenpur",2],["Kangchup",.45,.8,"Tengnoupal",3],["Yaingangpokpi",u(.27),.4,"Ningthoukhong",4],["Sangshak",u(.25),.1,"Torbung",4]]);
  b.wood(50*s,[[u(.22),.14],[.28,.18],[.32,.12]],{k:"jungle"});b.wood(44*s,[[.36,.62],[.38,.7]],{k:"jungle"});b.wood(40*s,[[.44,.6],[.47,.66]],{k:"jungle"});b.wood(42*s,[[u(.21),.55],[.25,.6]],{k:"jungle"});b.wood(28,[[.47,.28],[.49,.31]],{k:"bamboo"});
  b.wood(36*s,[[.34,.78],[.37,.84]],{k:"jungle"});b.wood(48*s,[[.4,1.0],[.48,.97],[.56,1.01]],{k:"jungle"});b.wood(40*s,[[u(.21),.36],[.25,.4]],{k:"jungle"});b.wood(38*s,[[.33,.06],[.37,.1]],{k:"jungle"});b.wood(34*s,[[u(.23),.86],[.26,.92]],{k:"jungle"});b.wood(34*s,[[.4,.06],[.43,.1]],{k:"jungle"});b.wood(30*s,[[.46,.44],[.47,.47]],{k:"jungle"});
  b.scatter(24*b.A,22,46,{k:"jungle",u0:b.u0,u1:.5});
  pad(b,.5-b.ax(120),.5-b.ay(100),100,70,.1);pad(b,.5-b.ax(40),.5+b.ay(118),110,70,-.1);pad(b,.43,.5+b.ay(20),70,60,0);pad(b,u(.25),.44,80,56,.1);if(n>1)pad(b,.35,.33,84,60,-.1);kun(b,.39,.9,50);kun(b,u(.24),.74,48);}});
}
