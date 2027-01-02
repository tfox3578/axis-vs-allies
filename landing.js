// Beach landings: the rules. No drawing in here (that is landingfx.js), so it runs without a screen like sim.js.
// A landing is a normal land battle with three differences: the attacker has no base to begin with, only a battleship offshore that sends
// landing craft; the defender has free, prebuilt beach defences and a ring of machine gun bunkers inland; and the attacker's Corps HQ lands
// once and cannot unpack near a live beach bunker or casemate. State is plain data in G.ld, the ships are in G.nv (naval.js).
// Main functions: ld_layout(G,o) beaches and cliffs, ld_place(G,o) defences and ship, ld_step(dt), ld_send(s,kind,beach), ld_bombard(s,x,y),
// ld_pick(s,beach), ld_ai(s), ld_left(beach), ld_kinds(s). Everything a person may want to tune is in LD.
const LD={
 deny:135,        // no attacker building this close to a live beach bunker or casemate
 reach:340,       // how far inland from the water line the battleship's guns may be laid
 off:125,         // the offshore line: the battleship stays this far out
 hqKeep:300,      // and never fires this close to the defender's Corps HQ
 craft:4,         // landing craft a troop carrier sends: these go to and fro, a boat can go again when she is back
 craftSp:5.6,     // their speed, map metres a second
 craftVis:70,     // how far the men in a craft see
 well:[5.5,4.4],  // where the load stands in a craft, metres ahead of her middle: the first rank of men, the Corps HQ truck
 hqSp:.6,         // the craft with the Corps HQ is a heavier one: this share of that speed
 spare:45,        // seconds until a lost craft is replaced
 turn:9,          // seconds alongside the ship between runs
 first:["inf","inf","inf"], // the first wave, free
 cap:10,          // regiments the ship can keep supplied before the Corps HQ is up
 headCost:250, // what those buildings take out of the money the defender starts with
 head:["inf","supply","supply"], // what the defender has already built when the landing begins
 chest:1050,      // the money the fleet brings for the whole landing. There is no more until the Corps HQ stands: every craft lost is gone for good
 ship:[0,46,11],  // money, ammo and oil a minute the ship brings while she floats
 bomb:{cd:100,n:2,r:16}, // ordered bombardment: seconds between orders, salvos, scatter of the aiming points
 // what hurts a beach defence: bullets hardly, shells and explosives well, flame best
 vs:{b:.3,s:1.5,e:1.5,f:3},
 storm:9,          // men ordered at a bunker go in this close
 gren:{r:16,d:62,t:2.2},    // infantry right beside a bunker throw grenades in: reach, damage, seconds between throws for one regiment
 sap:{r:36,d:90,t:2.5},  // engineers lay charges: reach, damage, seconds between charges for one regiment
 // defences: hp, defense, radius, gun [damage, seconds, range], half arc in radians (0 = all round)
 kinds:{
  pil:{n:"Small pillbox",hp:560,df:6,r:2.9,gun:[15,1.2,48,7,.12,.23],arc:1.9,beach:1},
  mg:{n:"Main bunker",hp:1550,df:8,r:4.7,gun:[24,1.5,82,10,.09,.19],arc:1.6,beach:1},
  cas:{n:"Artillery casemate",hp:1700,df:10,r:6.8,gun:[72,5.5,175],arc:1.0,beach:1,craft:[150,.34,225],ship:[280,.3,330]}, // craft/ship: damage, chance to hit, range
  inl:{n:"Machine gun bunker",hp:520,df:6,r:4,gun:[18,1.2,46,7,.12,.3],arc:0},
  mor:{n:"Mortar pit",hp:520,df:4,r:3.6,gun:[58,7,150,3,.7],arc:0,min:30,beach:1}, // three bombs a turn, over anything in the way, never closer than min
  atg:{n:"Anti-tank gun",hp:420,df:4,r:3.4,gun:[95,4,92],arc:0},
  // flak in groups behind the coast. aa: damage, seconds, range against aircraft, chance to hit. The 88 also fires at tanks and other vehicles that come near
  f88:{n:"88 mm Flak gun",hp:950,df:6,r:6.1,gun:[125,5,112],arc:0,aa:[52,1.9,175,.4]},
  ffv:{n:"Four-barrel Flak",hp:650,df:4,r:4.9,gun:[0,1,0],arc:0,aa:[17,.5,105,.35]},
  // guns behind armour on the Normandy coast. tk: they fire shells like a tank, at vehicles first, reach of the burst
  tur:{n:"Small tank turret",hp:560,df:6,r:2.9,gun:[50,6,56],arc:0,beach:1,tk:3},
  tui:{n:"Small tank turret",hp:560,df:6,r:2.9,gun:[50,6,56],arc:0,tk:3}, // the same inland
  tub:{n:"Tank turret",hp:900,df:8,r:4,gun:[70,6,68],arc:0,beach:1,tk:3},
  fgb:{n:"Field gun bunker",hp:1550,df:8,r:4.7,gun:[80,5.5,84],arc:1.25,beach:1,tk:3}},
 // a beach is held in depth: small pillboxes at the back edge of the sand, the main bunkers behind covering them, the artillery at the rear.
 // Metres behind the edge of the sand:
 deep:{pil:1,mg:32,cas:62,mor:57,atg:184},
 // mines in the sand: how many on a quiet, a middle and a strong beach; one bang each and gone for good. Reach, damage to men and to vehicles, how near engineers find them, seconds to lift one
 mine:{n:[0,6,13,24],set:1.7,r:4.6,inf:260,veh:170,see:34,lift:1.6},
 // per level of a beach (1 quiet, 2 middle, 3 hard): pillboxes, main bunkers, casemates, pieces of obstacle, width
 lv:[null,{pil:2,mg:1,cas:0,mor:1,wobs:4,hog:5,wire:[3,1],w:150},{pil:3,mg:2,cas:1,mor:1,wobs:8,hog:9,wire:[4,1],w:180},{pil:5,mg:3,cas:2,mor:2,wobs:12,hog:14,wire:[4,2],w:210}],
 // the Atlantic Wall was not the same everywhere: what each stretch has more than the coast of Normandy, its weakest part (by level of the beach; mines: how many more)
 wall:{dk:{1:{pil:1},2:{hog:3},3:{mines:6}},                       // Jutland and Norway: long open sand, a few more bunkers and mines
  ge:{1:{pil:1},2:{mor:1},3:{mines:8,wobs:3}},               // the German Bight: mortars and mined flats
  lc:{1:{},2:{hog:2},3:{mines:4}}},        // Calais, Flanders and Zeeland, where the landing was expected: big guns
 wallOf:{Denmark:"dk",Norway:"dk","Central France":"dk","German Coast":"ge","Low Countries":"lc"},
 ring:7,ringR:172, // inland bunkers round the defender's Corps HQ
 pick:[0,.4,.25,.35], // how often the computer lands at a quiet, a middle and a hard beach when they are at full strength (fewer defences left, towns near by: more often)
 minQ:430,         // the quiet beach is never nearer to the defender's Corps HQ than this
 obs:{wobs:{hp:90,slow:.45,hurt:12},hog:{hp:160,slow:.35},wire:{hp:100,slow:.4}},
 // regional sets: key, name, what lies between the beaches
 sets:{at:{n:"Atlantic Wall",gap:"cliff"},pa:{n:"Pacific island",gap:"reef"},me:{n:"Mediterranean coast",gap:"cliff"},su:{n:"Baltic coast",gap:"marsh"},uk:{n:"Home coast",gap:"cliff"}},
 // AI: [regiments it keeps ashore before the HQ is up, share of the defender's army sent to the beach, most regiments sent]
 ai:{easy:[4,.3,2],normal:[6,.4,3],hard:[7,.5,4]}};
// the defences are buildings like any other, but kept out of every list that walks through BL
for(const st in LD.sets)for(const k in LD.kinds){const d=LD.kinds[k];Object.defineProperty(BL,"l"+k+"_"+st,{enumerable:false,value:{n:d.n,hp:d.hp,df:d.df,r:d.r,z:0,pr:[0,0,0],p:0,def:1,ld:d.beach?1:2,lk:k,vs:1}});}
if(typeof DEFP!=="undefined")for(const st in LD.sets){DEFP["lmg_"+st]=70;DEFP["lpil_"+st]=45;DEFP["latg_"+st]=60;DEFP["lmor_"+st]=55;DEFP["lcas_"+st]=90;DEFP["linl_"+st]=60;DEFP["lf88_"+st]=110;DEFP["lffv_"+st]=60;DEFP["ltur_"+st]=DEFP["ltui_"+st]=60;DEFP["ltub_"+st]=70;DEFP["lfgb_"+st]=80;}
// how far the men in a bunker see: far enough to watch the beach and the water in front of it
const ld_eye=b=>(b.hi||1)*(({pil:115,mg:130,cas:175,mor:90,atg:120,inl:80,tub:110,fgb:130})[BL[b.k].lk]||90);
// a bunker is being shot at: tell the player who holds it which one and where (press the line to go there); the small map blinks as well
function ld_alarm(b){if(tm(b.s)!=="p"||b.s!=="p"||!G.ld)return;const L=G.ld;L.al=L.al||{};const k=b.lb??-1;if(G.t-(L.al[k]??-99)<14)return;L.al[k]=G.t;const B=L.beaches[k];let t="";if(B){const X=L.beaches.map(q=>q.x).sort((a,c)=>a-c),j=X.indexOf(B.x);t=ld_named()?" on "+B.n+" Beach":" on the "+(X.length<3?(j?"east":"west"):["west","middle","east"][j]||"")+" beach";}msg(BL[b.k].n+t+" is under attack",b);}
const ld_gun=(n,k)=>{const d=LD.kinds[BL[k].lk],g=d.gun;return{n:d.n,d:g[0],t:BL[k].lk==="cas"?"e":"b",r:g[1],rg:g[2],a:BL[k].lk==="cas"?6:0,ldx:1};};
// theatre of a world map region or of a battle map
const ld_setOf=(name,g)=>/Britain|London|Scotland|Wales|Ireland|United States|Canada|Australia|New Zealand|Hawaii|Alaska|Iceland/.test(name||"")?"uk":/Russia|Leningrad|Moscow|Ukraine|Belarus|Baltic|Finland|Caucasus|Sevastopol|Volga|Siberia|Soviet|Ural|Karelia|Estonia|Latvia|Lithuania/.test(name||"")?"su":g==="jungle"||g==="island"?"pa":g==="med"||g==="desert"?"me":"at";
const LD_OWN={Denmark:"ld_jutland","Low Countries":"ld_zeeland","German Coast":"ld_bight",Hawaii:"c_oahu","Southern Italy":"ld_salerno","Northern Italy":"ld_salerno"}; // stretches of the Atlantic Wall with a coast of their own
const ld_mapOf=st=>st==="pa"?"ld_peleliu":st==="me"?"ld_gela":"ld_normandy";

// ---------- the shore ----------
const ld_sh=(M,x)=>{const B=M.beach;let a=B[0],b=B[B.length-1];if(x<=a[0])return a;if(x>=b[0])return b;for(let i=1;i<B.length;i++)if(B[i][0]>=x){a=B[i-1];b=B[i];break;}const u=(x-a[0])/((b[0]-a[0])||1);return[x,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];};
// a spot d metres inland of the water line at x (negative: out to sea)
const ld_in=(x,d)=>{const L=G.ld,s=ld_sh(G.M,x);return{x,y:s[1]+L.sg*d};};
// how far inland a spot is
const ld_depth=(x,y)=>{const L=G.ld;return L.sg*(y-ld_sh(G.M,x)[1]);};
function ld_beachLine(M0){let M=M0;if(M0.m2&&(M0.sea||[]).length>1&&!M0.b1){M=Object.assign({},M0,{sea:[M0.sea[0]],beach:[]});const r=ld_beachLine(M);if(r){M0.beach=M.beach;M0.b1=1;}return r;} // an island has sea on every side: the landing coast is the first one
 if(M.beach&&M.beach.length>3)return true;if(!(M.sea||[]).length||typeof jg_seaD!=="function")return false;const S=M.sea[0],top=S.p[0][1]<H/2,L=[];
  for(let x=0;x<=W;x+=24){let a=top?0:H,b=top?H*.5:H*.5;if(jg_seaD(M,x,a)<=0)continue;for(let i=0;i<14;i++){const m=(a+b)/2;if(jg_seaD(M,x,m)>0)a=m;else b=m;}L.push([x,Math.round(a*10)/10,Math.round(jg_sand(x,a))]);}M.beach=L;return L.length>3;}

// ---------- 1. beaches and cliffs: before the terrain grid is made ----------
function ld_layout(g,o){const M=g.M,q=o.ld===true?{}:o.ld;if(!ld_beachLine(M))return null;const att=q.att||"p",def=att[0]==="p"?"e":"p",top=M.beach[0][1]<H/2,sg=top?1:-1,set=q.set||MAPS[M.id]?.ld||(/^jungle/.test(M.th||"")?"pa":M.th==="med"||M.th==="desert"?"me":"at");
  const hq=hqSpots(M,1)[def],hx=hq[0],hy=hq[1],far=hx<W/2?1:-1,span=W-300,nb=clamp(q.nb||3,2,4),F={2:[[.3,1],[.78,3]],3:[[.22,1],[.52,2],[.82,3]],4:[[.2,1],[.42,2],[.64,2],[.86,3]]}[nb];
  const L=g.ld={v:1,att,def,set,wk:q.wk||MAPS[M.id]?.wk||"",top,sg,beaches:[],gaps:[],obs:[],ry:{},cur:null,ship:0,pool:{n:LD.craft,at:[]},craft:[],sh:[],hq:0,hqT:0,lane:0,wid:q.wid||0,bomb:{cd:0,on:0},smk:[],warn:{},oid:1,st:{sent:0,lostC:0,lostR:0,land:0,bT:[],pick:[]}};
  // a clear run from the water to open ground behind it
  const ok=x=>{const s=ld_sh(M,x),y=s[1]+sg*(s[2]+30);return x>110&&x<W-110&&!(M.mt||[]).some(m=>Math.hypot(m[0]-x,m[1]-y)<m[2]*1.3+70)&&!(M.rv||[]).some(R=>R.p.some(p=>Math.hypot(p[0]-x,p[1]-y)<(p[2]||R.w)/2+60));};
  F.forEach(([f,lv],i)=>{let x=hx+far*(f*span+30);const w=LD.lv[lv].w;if(lv===1){const s=ld_sh(M,x),dy=Math.abs(hy-s[1]);if(Math.hypot(x-hx,dy)<LD.minQ)x=hx+far*Math.sqrt(Math.max(0,LD.minQ*LD.minQ-dy*dy));}
    if(lv===3){const c=(g.cities||[]).filter(c=>Math.abs(c.x-x)<170).sort((a,b)=>Math.abs(a.y-ld_sh(M,a.x)[1])-Math.abs(b.y-ld_sh(M,b.x)[1]))[0];if(c)x=x+(c.x-x)*.6;}
    x=clamp(x,w/2+70,W-w/2-70);for(const d of[0,24,-24,48,-48,72,-72,96,-96])if(ok(x+d)){x+=d;break;}
    const s=ld_sh(M,x);L.beaches.push({i,x:Math.round(x),y:s[1],w,lv,sand:s[2],n:"",d:Math.round(Math.hypot(x-hx,hy-s[1]))});});
  L.beaches.sort((a,b)=>a.x-b.x);for(let i=1;i<L.beaches.length;i++){const a=L.beaches[i-1],b=L.beaches[i],need=(a.w+b.w)/2+60;if(b.x-a.x<need)b.x=Math.min(W-b.w/2-70,a.x+need);}
  const NM={2:["west","east"],3:["west","middle","east"],4:["west","west middle","east middle","east"]}[nb];const NB=MAPS[M.id]&&MAPS[M.id].bn;const LS=MAPS[M.id]&&MAPS[M.id].lvs;if(LS&&nb===LS.length)L.beaches.forEach((b,i)=>{const q=LS[M.m2&&M.m2.flip?nb-1-i:i];b.lv=q[0];b.w=q[1]||LD.lv[b.lv].w;if(q[2]!=null)b.x=M.m2&&M.m2.flip?W-q[2]:q[2];const t=ld_sh(M,b.x);b.y=t[1];b.sand=t[2];});L.beaches.forEach((b,i)=>{b.i=i;b.n=NB&&nb===NB.length?NB[M.m2&&M.m2.flip?nb-1-i:i]:NM[i];});
  // between the beaches: cliffs are rock in the terrain grid; reef and marsh stop the craft and are drawn only
  const gk=LD.sets[set].gap;let run=null;const inB=x=>L.beaches.some(b=>Math.abs(x-b.x)<b.w/2+16);
  // a river keeps its mouth open
  const mouth=x=>(M.rv||[]).some(R=>R.p.some(p=>Math.abs(p[0]-x)<(p[2]||R.w)/2+34&&Math.abs(p[1]-ld_sh(M,clamp(x,0,W))[1])<60));
  const GX4=MAPS[M.id]&&MAPS[M.id].shore;for(let x=-20;x<=W+20;x+=22){if(GX4&&(x<GX4[0]||x>GX4[1])||inB(x)||mouth(x)){run=null;continue;}if(!run){run={x0:x,x1:x,k:gk==="cliff"?"cliff":(L.gaps.length%2?"cliff":gk)};L.gaps.push(run);}run.x1=x;
    if(run.k==="cliff"&&M.m2&&M.m2.sd){const s=ld_sh(M,clamp(x,0,W));M.m2.sol.push({x,y:Math.round(s[1]+sg*8),w:24,h:16,a:0,low:1});M.m2.sdL=M.m2.sdL||[];M.m2.sdL.push(x);/* a sea dike instead of dunes */}else if(run.k==="cliff"){const s=ld_sh(M,clamp(x,0,W)),lo=M.m2&&M.m2.lowc,xo=lo&&M.m2.flip?W-x:x;if(lo&&xo>lo[0]&&xo<lo[1])M.mt.push([x,Math.round(s[1]+sg*7),14,.2]);/* a low edge the guns behind can see over */else M.mt.push([x,Math.round(s[1]+sg*9),23,.4]);}}
  L.cur=null;
  // allies of the attacker land too, each on a beach of its own, with its own craft and its own Corps HQ
  L.more=Object.keys(g.S).filter(k=>k!==att&&k[0]===att[0]).slice(0,L.beaches.length-1).map(k=>({att:k,cur:null,hq:0,hqT:0,fw:0,lane:0,pool:{n:LD.craft,at:[]},st:{sent:0,lostC:0,lostR:0,land:0,bT:[],pick:[]}}));return L;}
// the state of one attacking nation: the leader's is the landing itself. Nothing when that side does not land
const ld_of=s=>{const L=G.ld;return !L?null:s===L.att?L:(L.more||[]).find(q=>q.att===s)||null;};
const ld_isA=s=>!!ld_of(s),ld_all=()=>[G.ld,...(G.ld.more||[])];
// the nation that has taken a beach (it has sent its first craft there)
const ld_taken=(i,not)=>ld_all().find(q=>q.att!==not&&q.st.sent&&q.cur===i)||null;

// ---------- 2. defences and the ship: after headquarters, roads and the grid ----------
function ld_addB(k,x,y,a,bi){const L=G.ld,p=openSpot(x,y,5),b=addB(L.def,"l"+k+"_"+(MAPS[G.M.id]?.bs||L.set),p.x,p.y,1);b.nu=1;b.fa=a;b.lb=bi;b.cd=R2(0,1);L.ry[b.id]=+(-a).toFixed(3);return b;}
function ld_place(g,o){const L=g.ld;if(!L)return;const M=g.M,sg=L.sg,sea=-sg*Math.PI/2,ob=(k,x,y,o2={})=>L.obs.push({id:L.oid++,k,x:Math.round(x*10)/10,y:Math.round(y*10)/10,hp:LD.obs[k]?LD.obs[k].hp:1e9,...o2});
  const c=G.blds.find(b=>b.s===L.def&&b.k==="corps");
  for(const B of L.beaches){const V={...LD.lv[B.lv],mines:LD.mine.n[B.lv]},VX=(LD.wall[L.wk]||{})[B.lv]||{};for(const k in VX)V[k]+=VX[k];const hw=B.w/2,at=(x,d)=>{const s=ld_sh(M,x);return[x,s[1]+sg*d,s[2]];};B.bl=[];
    if(MAPS[M.id].place){MAPS[M.id].place(g,B,{V,at,ob,sea,sg,hw});continue;} // a coast with a plan of its own
    for(let j=0;j<V.pil;j++){const x=B.x+(j-(V.pil-1)/2)*(B.w*.86/V.pil),s=ld_sh(M,x),p=at(x,s[2]+LD.deep.pil+(j%2)*4);B.bl.push(ld_addB("pil",p[0],p[1],sea+(V.pil>1?(j/(V.pil-1)-.5)*-1.1*sg:0)*-sg*-1,B.i).id);}
    for(let j=0;j<V.mg;j++){const x=B.x+(j-(V.mg-1)/2)*(B.w*.8/V.mg)+(V.pil%2===V.mg%2?B.w*.07:0),s=ld_sh(M,x),p=at(x,s[2]+LD.deep.mg+(j%2)*5);B.bl.push(ld_addB("mg",p[0],p[1],sea+(V.mg>1?(j/(V.mg-1)-.5)*-.7*sg:0)*-sg*-1,B.i).id);}
    for(let j=0;j<V.cas;j++){const x=B.x+(V.cas===1?hw*.1:(j?1:-1)*hw*.5),s=ld_sh(M,x),p=at(x,s[2]+LD.deep.cas);B.bl.push(ld_addB("cas",p[0],p[1],sea+(V.cas===1?0:(j?1:-1)*.22*sg),B.i).id);}
    // mortars in their pits, behind the second trench line and between the big guns
    for(let j=0;j<V.mor;j++){const x=B.x+(V.mor===1?(V.cas?-hw*.42:0):(j?1:-1)*hw*.14),s=ld_sh(M,x),p=at(x,s[2]+LD.deep.mor+(V.mor===1&&!V.cas?-8:0));B.bl.push(ld_addB("mor",p[0],p[1],sea,B.i).id);}
    // obstacles: in the shallows, on the sand, and wire in front of the bunkers
    for(let j=0;j<V.wobs;j++){const x=B.x-hw*.9+B.w*.9*(j+.5)/V.wobs+R2(-4,4),p=at(x,-(12+(j%3)*7+R2(-2,2)));ob("wobs",p[0],p[1],{b:B.i});}
    for(let j=0;j<V.hog;j++){const x=B.x-hw*.92+B.w*.92*(j+.5)/V.hog+R2(-3,3),s=ld_sh(M,x),p=at(x,s[2]*(.24+(j%2)*.16)+R2(-1.5,1.5));ob("hog",p[0],p[1],{b:B.i});}
    // belts of wire in front of the pillboxes, with lanes left open between the lengths
    for(let q=0;q<V.wire[1];q++)for(let j=0;j<V.wire[0];j++){const w=B.w*.94/V.wire[0],x=B.x-B.w*.47+w*(j+.5)+(q?w*.3:0),s=ld_sh(M,x),p=at(x,s[2]*.72-q*9);ob("wire",p[0],p[1],{l:Math.round(w*(q?.55:.78)),b:B.i});}
    // mines: patches in the sand, never in the last metres where the ramps come down
    for(let j=0,n=V.mines;j<n;j++){const x=B.x-hw*.88+B.w*.88*(j+.5)/n+R2(-5,5),s=ld_sh(M,x),p=at(x,Math.max(12.5,s[2]*(.42+.5*((j*7)%5)/5)+R2(-2,2)));(L.mines=L.mines||[]).push({id:L.oid++,x:Math.round(p[0]*10)/10,y:Math.round(p[1]*10)/10,b:B.i,f:0});}
    ld_trench(B,V);
    // the mortar pits stand clear of the trenches and of the other defences
    for(const id of B.bl){const b=G.blds.find(q=>q.id===id);if(!b||BL[b.k].lk!=="mor")continue;const ok=(x,y)=>x>12&&x<W-12&&(L.tr||[]).every(q=>{const ax=q[2]-q[0],ay=q[3]-q[1],u=Math.max(0,Math.min(1,((x-q[0])*ax+(y-q[1])*ay)/(ax*ax+ay*ay||1)));return Math.hypot(q[0]+ax*u-x,q[1]+ay*u-y)>9.5;})&&G.blds.every(o=>o===b||Math.hypot(o.x-x,o.y-y)>BL[o.k].r+BL[b.k].r+4);
      for(let r=0,f=0;r<34&&!f;r+=2)for(let n=0;n<16;n++){const w=(n>>1)*(n%2?1:-1)*.3927+sg*Math.PI/2,x=b.x+Math.cos(w)*r,y=b.y+Math.sin(w)*r;if(ok(x,y)&&!blk(x,y)){b.x=x;b.y=y;f=1;break;}if(!r)break;}}
    // and each is tied into the trenches: a branch from the nearest one, round the bank and in at the back of the pit
    for(const id of B.bl){const b=G.blds.find(q=>q.id===id);if(!b||BL[b.k].lk!=="mor")continue;const T=L.tr=L.tr||[],S=BL[b.k].vs||1,c=Math.cos(b.fa),n=Math.sin(b.fa),R1=v=>Math.round(v*10)/10,at=(u,w)=>[R1(b.x+c*u*S-n*w*S),R1(b.y+n*u*S+c*w*S)],e=at(-4.2,0),j=at(-9.4,0);
      const seg=(p,q,o)=>{const dx=q[0]-p[0],dy=q[1]-p[1],l=dx*dx+dy*dy||1,u=Math.max(0,Math.min(1,((o.x-p[0])*dx+(o.y-p[1])*dy)/l));return Math.hypot(p[0]+dx*u-o.x,p[1]+dy*u-o.y);};
      let P=null,bs=1e9;const N=[];for(const q of T)if(q[4]===B.i&&!q[5]){N.push([q[0],q[1]],[q[2],q[3]]);}
      for(const q of N){if(Math.hypot(q[0]-b.x,q[1]-b.y)>75)continue;for(const sd of[1,-1])for(const W of[[q,j],[q,at(-6,sd*8.4),j],[q,at(1,sd*9.4),at(-6.5,sd*8),j]]){let l=0,bad=0;for(let i=1;i<W.length;i++){l+=Math.hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1]);if(seg(W[i-1],W[i],b)<6.6)bad=1;for(const o of G.blds)if(o!==b&&seg(W[i-1],W[i],o)<BL[o.k].r+3)bad=1;for(const t of T)if(i>1&&t[4]===B.i){const m=[(W[i-1][0]+W[i][0])/2,(W[i-1][1]+W[i][1])/2];if(seg([t[0],t[1]],[t[2],t[3]],{x:m[0],y:m[1]})<4)bad=1;}}
        if(!bad&&l<bs){bs=l;P=W;}}}
      if(!P)continue;for(let i=1;i<P.length;i++)T.push([...P[i-1],...P[i],B.i,0]);T.push([...j,...e,B.i,1]);}
    if(B.lv===3){const s=ld_sh(M,B.x),y=s[1]+sg*(s[2]+LD.deep.atg);for(const q of[26,-26,60,-60,95,-95])if(ld_inland(B.x+(c&&c.x<B.x?-q:q),y-sg*(Math.abs(q)>60?18:0),sea,"atg"))break;}
    // two bunkers on the way from the beach to the Corps HQ
    if(c)for(const[f,sd]of[[.4,1],[.64,-1]]){const s=ld_sh(M,B.x),y0=s[1]+sg*(s[2]+20),dx=c.x-B.x,dy=c.y-y0,l=Math.hypot(dx,dy)||1,x=B.x+dx*f-dy/l*34*sd,y=y0+dy*f+dx/l*34*sd;ld_inland(x,y,Math.atan2(-dy,-dx));}}
  // the ring round the Corps HQ: clear of roads and of the plots the base grows into
  if(c&&!MAPS[M.id].hqE)for(let i=0;i<LD.ring;i++){const a=(i+.5)/LD.ring*6.2832;ld_inland(c.x+Math.cos(a)*LD.ringR,c.y+Math.sin(a)*LD.ringR,a);}
  // the battleship and her boats
  const n=nat(L.att),B0=L.beaches[L.beaches.length>>1],p=ld_in(B0.x,-LD.off),s=nv_ship(L.att,n,"battleship",p.x,p.y,0,{ext:1,ord:{hold:1},...(o.ld&&o.ld.sp?{sp:o.ld.sp}:{})});if(o.ld&&o.ld.shipHp)s.hp=Math.max(200,s.mx*o.ld.shipHp);L.ship=s.id;L.sx=p.x;
  // every attacker brings one battleship and one troop carrier. The boats come from the carrier, the shells from the battleship
  ld_all().forEach((Q,i)=>{const b=L.beaches[(L.beaches.length>>1)+[0,1,-1,2,-2][i]]||B0;if(Q!==L){const q=ld_in(b.x,-LD.off);Q.ship=nv_ship(Q.att,nat(Q.att),"battleship",q.x,q.y,0,{ext:1,ord:{hold:1}}).id;}ld_carrier(Q,b.x);});
  G.S[L.att].up=false;links();}
// the money for the whole landing, after the world war has said what the armies are worth
function ld_cash(){for(const q of ld_all()){const S=G.S[q.att];S.money=(G.ww?S.money+LD.chest-(WWMONEY==="original"?460:500):LD.chest)+(MAPS[G.M.id].chest||0);}const D1=G.S[G.ld.def];D1.money=Math.max(0,D1.money-LD.headCost);}
// the trench network of a beach, as straight lengths [x1,y1,x2,y2,beach,open]: a crooked front line behind the pillboxes, a second line behind the main
// bunkers, trenches back from one to the other and on to the guns, and a spur to each door (open: the second end is a doorway). Lengths only ever meet
// at shared points, so that the drawing can make a proper junction of each. Men in it are in cover, whoever they belong to
const LD_DOOR={at:{mg:[-7,1.05],cas:[-10.5,1.58]},pa:{mg:[-4.7,.6],cas:[-6.7,-1.2]}}; // where the passage of the rear door ends, in the bunker's own metres
function ld_trench(B,V){const L=G.ld,T=L.tr=L.tr||[],sg=L.sg,R1=v=>Math.round(v*10)/10,pt=(x,d)=>{const s=ld_sh(G.M,x);return[R1(x),R1(s[1]+sg*(s[2]+d))];},dep=p=>{const s=ld_sh(G.M,p[0]);return(p[1]-s[1])*sg-s[2];},
    add=(P,open)=>{for(let i=1;i<P.length;i++)T.push([...P[i-1],...P[i],B.i,open&&i===P.length-1?1:0]);},
    // a crooked way between two points: every bend a few metres off the straight line
    zig=(p,q,step,w)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/step)),nx=-(q[1]-p[1])/l,ny=(q[0]-p[0])/l,P=[p];for(let i=1;i<n;i++){const o=(i%2?1:-1)*w;P.push([R1(p[0]+(q[0]-p[0])*i/n+nx*o),R1(p[1]+(q[1]-p[1])*i/n+ny*o)]);}P.push(q);return P;},
    near=(P,x)=>P.reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a),
    out=(b,k,u)=>{const d=(LD_DOOR[L.set]||{})[k];if(!d)return null;const S=BL[b.k].vs||1,f=(e)=>[R1(b.x+Math.cos(b.fa)*(d[0]*S-e)-Math.sin(b.fa)*d[1]*S),R1(b.y+Math.sin(b.fa)*(d[0]*S-e)+Math.cos(b.fa)*d[1]*S)];return{e:f(0),j:f(u)};};
  const D0=LD.deep,X=k=>B.bl.map(id=>G.blds.find(b=>b.id===id)).filter(b=>b&&BL[b.k].lk===k).sort((a,b)=>a.x-b.x),p=X("pil"),m=X("mg"),c=X("cas"),f=D0.pil+11,r=D0.mg+13;
  let F=null;if(p.length){const x0=p[0].x-7,x1=p[p.length-1].x+7,n=Math.max(2,Math.round((x1-x0)/11));F=[];for(let i=0;i<=n;i++)F.push(pt(x0+(x1-x0)*i/n,f+(i%2?2.4:-1)));add(F);}if(!m.length)return;
  // the second line runs through the head of each bunker's own spur
  const J=m.map(b=>{const o=out(b,"mg",5);return o||{j:pt(b.x,Math.max(r,dep([b.x,b.y])+10.5))};}),w=m.length>1?11:17,S=[pt(m[0].x-w,dep(J[0].j)+1.5),...J.map(o=>o.j),pt(m[m.length-1].x+w,dep(J[J.length-1].j)+1.5)],N=[S[0]],mid=[];
  for(let i=1;i<S.length;i++){const Z=zig(S[i-1],S[i],10,1.7);N.push(...Z.slice(1));if(i>1&&i<S.length-1)mid.push(Z[Z.length>>1]);}add(N);for(const o of J)if(o.e)add([o.j,o.e],1);
  // from the front line back: between the bunkers, or round the one there is
  if(F){if(!mid.length)mid.push(N[N.length-1]);for(const q of mid)add(zig(near(F,q[0]),q,9,2));}
  // on to the guns: past the side of the casemate and, where its door is known, in from behind
  for(const b of c){const s=b.x<B.x?1:-1,S1=BL[b.k].vs||1,side=pt(b.x+s*13.5*S1,dep([b.x,b.y])-1),o=out(b,"cas",4.5),q=near(N,b.x+s*13.5*S1);
    if(!o){add([...zig(q,side,9,1.6),pt(b.x+s*8.5*S1,dep([b.x,b.y])+5)]);continue;}
    add([...zig(q,side,9,1.6),[R1(b.x+s*12.5*S1),R1(o.j[1]-sg*4)],o.j]);add([o.j,o.e],1);}}
// men fighting for a beach stand their ground: nobody routs there, on either side, until its last bunker has fallen
function ld_hold(R){const L=G.ld;if(!R.m.length||R.m[0].c!=="inf"||!(ld_depth(R.x,R.y)<LD.deep.cas+45))return false;return L.beaches.some(b=>Math.abs(R.x-b.x)<b.w/2+30&&ld_left(b.i).L.length>0&&R.y*0+ld_depth(R.x,R.y)<b.sand+LD.deep.cas+20);}
// is this spot in a trench?
function ld_inTr(x,y){const L=G.ld,T=L&&L.tr;if(!T)return false;for(const q of T){const ax=q[2]-q[0],ay=q[3]-q[1],l=ax*ax+ay*ay,u=Math.max(0,Math.min(1,((x-q[0])*ax+(y-q[1])*ay)/l)),dx=q[0]+ax*u-x,dy=q[1]+ay*u-y;if(dx*dx+dy*dy<7.3)return true;}return false;}
function ld_inland(x,y,a,kd="inl"){const L=G.ld;if(kd==="inl"&&typeof m2_nmMap==="function"&&m2_nmMap(G.M.id))kd="tui";x=clamp(x,30,W-30);y=clamp(y,30,H-30);for(let t=0;t<16;t++){const X=x+(t?R2(-1,1)*t*9:0),Y=y+(t?R2(-1,1)*t*9:0);if(((G.M.m2||{}).pt||[]).some(p=>(p.k==="grid"||p.k==="paddy")&&Math.abs(p.x-X)<p.w/2+14&&Math.abs(p.y-Y)<p.h/2+14))continue;if(X<24||Y<24||X>W-24||Y>H-24||blk(X,Y)||noBuild(X,Y,6)||nearLane(X,Y,9)||ld_depth(X,Y)<60||G.cities.some(c=>Math.hypot(c.x-X,c.y-Y)<(kd==="atg"?84:54))||G.blds.some(b=>Math.hypot(b.x-X,b.y-Y)<BL[b.k].r+12))continue;const b=addB(L.def,"l"+kd+"_"+(MAPS[G.M.id]?.bs||L.set),X,Y,1);b.nu=1;b.fa=a;b.lb=-1;b.cd=R2(0,1);L.ry[b.id]=+(-a).toFixed(3);return b;}return null;}

// ---------- questions the rest of the game asks ----------
const ld_shipOf=(Q=G.ld)=>{const s=Q&&nv_byId(nv_S().ships,Q.ship);return nv_live(s)?s:null;},
 // the troop carrier of an attacker (a saved battle from before has none: there the battleship still sends the boats)
 ld_tpOf=(s=G.ld&&G.ld.att)=>{const Q=ld_of(s);if(!Q)return null;if(Q.tp==null)return ld_shipOf();const t=nv_byId(nv_S().ships,Q.tp);return nv_live(t)?t:null;},
 LD_SEP=116,LD_BIG=1.45; /* metres between the two along the coast; how much larger than in a sea battle they are, to go with the boats */
// the carrier's measures, for when her model has not been loaded (headless tests, the first moment of a battle)
function ld_carrier(Q,x){if(!NV.mounts.transport)NV.mounts.transport={"len":150,"beam":21.2,"height":33,"guns":[["dp5",67,12.35,0,0,2.4,1,5.35],["dp5",-67.5,10.14,0,3.142,2.4,1,5.35]],"aa":[[2,4.2,17.44,5.6,-1.57],[2,-14.5,12.84,5.4,-1.8],[1,16.4,16.41,6.2,-0.8],[1,-60.5,10.58,7.4,-1.7],[1,-63.8,10.58,6.63,-1.7],[1,-67.1,10.58,5.65,-1.7],[1,50.5,13.12,7,-1.2],[1,46.6,14.77,3.2,-0.6],[2,4.2,17.44,-5.6,1.57],[2,-14.5,12.84,-5.4,1.8],[1,16.4,16.41,-6.2,0.8],[1,-60.5,10.58,-7.4,1.7],[1,-63.8,10.58,-6.63,1.7],[1,-67.1,10.58,-5.65,1.7],[1,50.5,13.12,-7,1.2],[1,46.6,14.77,-3.2,0.6]]};
  const s=ld_shipOf(Q);Q.sd=x-LD_SEP>60?-1:1;const p=ld_in(clamp(x,60,W-60),-LD.off-6);const t=nv_ship(Q.att,nat(Q.att),"transport",p.x,p.y,0,{ext:1,ord:{hold:1}});Q.tp=t.id;t.big=LD_BIG;t.hp=t.mx=NV.ships.battleship.hp;t.ark="bb"; /* as hard to sink as the battleship, that used to send the boats */if(s){s.big=LD_BIG;s.x=clamp(x+Q.sd*LD_SEP,60,W-60);s.y=ld_in(s.x,-LD.off).y;if(Q===G.ld)Q.sx=s.x;}}
// live defences of a beach
const ld_left=i=>{const o={pil:0,mg:0,cas:0,mor:0,L:[]};for(const b of G.blds){const d=BL[b.k];if(d.ld===1&&b.lb===i&&b.hp>0){o[d.lk]++;o.L.push(b);}}return o;};
function ld_canPut(s,k,x,y){const L=G.ld;if(s!==L.att||BL[k].ld)return"";for(const b of G.blds)if(BL[b.k].ld===1&&b.hp>0&&Math.hypot(b.x-x,b.y-y)<LD.deny)return"Enemy beach defences are too close. Clear them first";return"";}
const ld_hurtK=(b,d,t)=>d*(LD.vs[t]||1);
// a mine goes up: everyone of the landing side near it is hurt, and it is gone. Mines next to it go too
function ld_bang(q){const L=G.ld,P=LD.mine;if(q.off)return;q.off=1;ev("boom",{x:q.x,y:q.y,r:5.5,pl:1});for(const R of G.regs)if(ld_isA(R.s)&&!(R.fly>0))for(const m of R.m){const d=Math.hypot(m.x-q.x,m.y-q.y);if(d<P.r)hurtM(R,m,(m.c==="inf"?P.inf:P.veh)*(d<P.set?1:.5*(1-d/P.r)+.1),"e",{s:L.def,fx:q.x,fy:q.y});}
  for(const o of L.mines)if(!o.off&&Math.hypot(o.x-q.x,o.y-q.y)<3)ld_bang(o);}
function ld_mines(){const L=G.ld,M=L.mines,P=LD.mine;if(!M||!M.length)return;for(const R of G.regs){if(!ld_isA(R.s)||R.fly>0||!R.m.length)continue;const dp=ld_depth(R.x,R.y);if(dp<-10||dp>75)continue;const eng=R.k==="eng"&&!R.rout;let n=null,nd=20;
    for(const q of M){if(q.off)continue;const d=Math.hypot(q.x-R.x,q.y-R.y);if(d>P.see+14)continue;if(eng){if(d<P.see)q.f=1;if(d<nd){nd=d;n=q;}continue;}for(const m of R.m)if(!(m.in>0)&&Math.hypot(m.x-q.x,m.y-q.y)<P.set){ld_bang(q);break;}}
    if(eng&&n&&!(R.tx!=null&&nd>9)){R.mn=(R.mn||0)+.25;if(R.mn>=P.lift){R.mn=0;n.off=2;R.lifted=(R.lifted||0)+1;}}}
  if(M.some(q=>q.off))L.mines=M.filter(q=>!q.off);}
// the ship feeds the beachhead until the Corps HQ takes over: [money, ammo, oil, regiment slots]
function ld_econ(s){const L=G.ld;if(!ld_isA(s)||!ld_tpOf(s))return[0,0,0,0];const up=G.S[s].up;return[LD.ship[0]-(up?0:G.S[s].winc||0),LD.ship[1],LD.ship[2],up?4:LD.cap];}
// the defender was here first: some of the base already stands when the landing begins
function ld_head(){const L=G.ld,s=L.def,c=G.blds.find(b=>b.s===s&&b.k==="corps");if(!c)return;const m=L.sg;for(const k of LD.head){let done=0;for(let r=30;r<100&&!done;r+=7)for(let i=0;i<14&&!done;i++){const a=m*Math.PI/2+(i%2?1:-1)*(i>>1)*.42,x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r;if(x<14||y<14||x>W-14||y>H-14||canPut(s,k,x,y))continue;addB(s,k,x,y,1);done=1;}}links();}
// is the attacker still in the battle? Before the Corps HQ lands: while anything of his is left. After: only while the Corps HQ lives
function ld_alive(s=G.ld.att){const L=ld_of(s);if(L.hq===3)return false;if(L.hq===2)return G.blds.some(b=>b.s===s&&b.k==="corps")||G.regs.some(R=>R.s===s&&R.k==="#corps");if(L.hq===1)return true;if(G.regs.some(R=>R.s===s&&!isT(R))||G.ld.craft.some(c=>!c.un&&ld_side(c)===s))return true;
  // nobody left ashore: thrown back into the sea, unless the ship can still send a regiment or the way in is already open
  if(!ld_tpOf(s))return false;if((L.fw||0)<LD.first.length||G.ld.beaches.some(b=>b.left===0))return true;return Math.min(...ld_kinds(s).map(k=>price(s,k)))<=G.S[s].money;}
// regiments a landing craft can carry: infantry of the Infantry Division HQ (no recon), engineers without their brigade, US Marines without the research
function ld_kinds(s){const n=nat(s),o=[];for(const k in RG[n]){const r=RG[n][k];if(k==="recon")continue;if(!r.hq.split(" ").includes("inf")||r.m.some(([u])=>UN[n][u].c!=="inf"))continue;if(r.tech&&k!=="mar"&&!has(s,r.tech))continue;if(r.req&&k!=="eng"&&!hasB(s,r.req))continue;o.push(k);}return o;}
// the first wave costs nothing: as many craft as LD.first names, of those kinds
const ld_side=c=>c.s||G.ld.att;
const ld_isFree=(k,s=G.ld.att)=>{const L=ld_of(s),n=L.fw||0;return n<LD.first.length&&LD.first[n]===k;};
const ld_free=(s=G.ld.att)=>{const L=ld_of(s);L.pool.at=L.pool.at.filter(t=>t>G.t);return L.pool.n-G.ld.craft.filter(c=>ld_side(c)===s).length-L.pool.at.length;};
// one beach for each nation: the first craft settles it for the whole battle
// Normandy: one beach is always attacked. A lone attacker lands there; of two or more the Americans take it (or the one who leads), the others choose among the rest
function ld_must(){const k=(MAPS[G.M.id]||{}).must;if(!k)return null;const b=G.ld.beaches.find(q=>q.n===k);if(!b)return null;const A=ld_all();return{b,q:A.find(q=>nat(q.att)==="us")||A[0]};}
function ld_no(s,i){const q=ld_of(s),B=G.ld.beaches;if(!q||!B[i])return"";const u=ld_must();if(u){if(u.q===q&&B[i]!==u.b)return"Your army lands at "+u.b.n+(ld_all().length>1?". Your ally takes another beach":"");if(u.q!==q&&B[i]===u.b)return"The "+NAT[nat(u.q.att)].n+" army lands at "+u.b.n+". Pick another beach";}const t=ld_taken(i,s);if(t)return"The "+NAT[nat(t.att)].n+" army lands on the "+B[i].n+" beach. Pick another one";return q.st.sent&&q.cur!==i?"Your army lands on the "+B[q.cur].n+" beach. One beach for each nation":"";}
function ld_pick(s,i){const L=ld_of(s);if(!L||!G.ld.beaches[i])return"";const e=ld_no(s,i);if(e)return e;L.cur=i;return"";}
// one craft: a regiment, or the Corps HQ ("#corps", once)
function ld_send(s,k,i,free){const L0=G.ld,L=ld_of(s);if(!L)return"Only the attacker lands";if(L0.air)return"Nothing comes by sea here: everything is flown in";const ship=ld_tpOf(s),gs=ld_shipOf(L);if(!ship)return"The troop carrier is lost. No more craft";if(i==null)i=L.cur;const B=L0.beaches[i];if(!B)return"Pick a beach first";const no=ld_no(s,i);if(no)return no;
  if(ld_free(s)<1)return"No landing craft ready";const S=G.S[s];let p=0;
  if(k==="#corps"){if(L.hq)return"The Corps HQ has already been sent";}else{if(!ld_kinds(s).includes(k))return"Landing craft carry infantry only";free=ld_isFree(k,s);p=free?0:price(s,k);if(S.money<p)return"Not enough money";const e=econ(s);if(!G.test&&e.n+L0.craft.filter(c=>ld_side(c)===s&&c.k!=="#corps"&&!c.un).length>=Math.max(e.sl,1))return"Regiment limit reached";}
  S.money-=p;if(k==="#corps")L.hq=1;else if(free)L.fw=(L.fw||0)+1;L.cur=i;if(!L.st.sent){ship.x=clamp(B.x,60,W-60);ship.y=ld_in(ship.x,-LD.off-6).y;ship.v=0;if(gs&&gs!==ship){L.sd=ship.x-LD_SEP>60&&(L.sd<0||ship.x+LD_SEP>W-60)?-1:1;gs.x=clamp(ship.x+L.sd*LD_SEP,60,W-60);gs.y=ld_in(gs.x,-LD.off).y;gs.v=0;}} /* the first wave: she is already lying off the beach that was picked, the battleship beside her */const hw=B.w/2-16,bx=clamp(B.x+((L.lane++*2)%5-2)*hw/2.4+R2(-5,5),B.x-hw,B.x+hw),t=ld_in(bx,-1.5),x0=clamp(ship.x+(bx-B.x)*.25,ship.x-30,ship.x+30),y0=ship.y+L0.sg*(ship.k==="transport"?11:16),a=Math.atan2(t.y-y0,t.x-x0);
  const c=nv_ship(s,nat(s),"landing",x0,y0,a,{ext:1,ord:{hold:1}});L0.craft.push({id:c.id,s,k,b:i,st:"in",bx:t.x,by:t.y,t:0,rf:0,un:0,p});L.st.sent++;
  if(!(G.t-(L0.warn[i]||-99)<60)){L0.warn[i]=G.t;if(L0.def==="p")msg("Lookout: landing at the "+B.n+" beach",{x:B.x,y:B.y+L0.sg*20});}return"";}
// orders to a craft that still has its load: another spot on a beach, or back to the ship
function ld_redirect(s,id,x,y){const L=G.ld,c=L.craft.find(c=>c.id===id);if(s!==L.att||!c)return"";if(c.un||c.st==="back")return"This craft is empty";if(c.st==="ramp")return"The ramp is already down";
  let B=null,bd=1e9;for(const b of L.beaches){const d=Math.max(0,Math.abs(x-b.x)-b.w/2);if(d<bd){bd=d;B=b;}}const dp=ld_depth(x,y);if(!B||bd>34||dp<-LD.off-30||dp>B.sand+70)return"Landing craft can only make for a beach";{const e=ld_no(s,B.i);if(e)return e;}
  const hw=B.w/2-16,t=ld_in(clamp(x,B.x-hw,B.x+hw),-1.5);if(c.b!==B.i&&!(G.t-(L.warn[B.i]||-99)<60)){L.warn[B.i]=G.t;if(L.def==="p")msg("Lookout: landing at the "+B.n+" beach",{x:B.x,y:B.y+L.sg*20});}
  c.b=B.i;c.bx=t.x;c.by=t.y;c.st="in";c.rec=0;c.t=0;return"";}
function ld_recall(s,id){const L=G.ld,c=L.craft.find(c=>c.id===id);if(s!==L.att||!c)return"";if(c.un||c.st==="back")return"This craft is empty";if(c.st==="ramp")return"The ramp is already down";if(!ld_tpOf(s))return"The troop carrier is lost";if(c.rec)return"";c.st="out";c.rec=1;c.t=0;return"";}
// back alongside with the men still in her: the regiment is ready again and costs nothing
function ld_aboard(c){const L=ld_of(ld_side(c)),S=G.S[L.att];if(c.k==="#corps"){L.hq=0;if(L.att==="p")msg("The Corps HQ is back aboard the ship");}else{if(c.p>0)S.money+=c.p;else L.fw=Math.max(0,(L.fw||0)-1);if(L.att==="p")msg(RG[nat(L.att)][c.k].n+" back aboard."+(c.p>0?" "+c.p+" money returned":" It can go again for nothing"));}c.un=2;L.st.back=(L.st.back||0)+1;}
// the player's order to the guns: an area, a few salvos, then a wait
function ld_bombard(s,x,y){const L=G.ld;if(s!==L.att)return"";if(!ld_shipOf())return"The battleship is lost";if(L.bomb.cd>G.t)return"The guns are not ready: "+Math.ceil(L.bomb.cd-G.t)+"s";const e=ld_reach(x,y);if(e)return e;L.bomb={x,y,on:1,f:0,cd:G.t+LD.bomb.cd,end:G.t+150};return"";}
function ld_reach(x,y){const L=G.ld,d=ld_depth(x,y),c=G.blds.find(b=>b.s===L.def&&b.k==="corps");if(d>LD.reach)return"Out of reach of the ship's guns";if(d<-60)return"Pick a spot on the beach or behind it";if(c&&Math.hypot(c.x-x,c.y-y)<LD.hqKeep)return"Out of reach of the ship's guns";return"";}
function ld_smoke(x,y,r){G.ld.smk.push({x,y,r,t:G.t+30});}
const ld_inSmoke=b=>G.ld.smk.some(z=>z.t>G.t&&Math.hypot(z.x-b.x,z.y-b.y)<z.r);
const ld_arc=(b,x,y,h)=>!h||Math.abs(Math.atan2(Math.sin(Math.atan2(y-b.y,x-b.x)-b.fa),Math.cos(Math.atan2(y-b.y,x-b.x)-b.fa)))<=h;

// the battleship of an ally: she fires by herself at defences of her own beach that somebody has spotted
function ld_support(Q,s,dt){const L=G.ld;if((Q.gt=(Q.gt||0)-dt)>0)return;Q.gt=1.5;const rg=NV.guns.g16.rg*.98;let b=null,bs=-1e9;for(const q of G.blds){const d=BL[q.k];if(!d.ld||q.s!==L.def||q.hp<=0||Q.cur==null||q.lb!==Q.cur)continue;if(!(G.T[L.att[0]].seen[q.id]||sees(L.att,q.x,q.y)))continue;const r=Math.hypot(q.x-s.x,q.y-s.y);if(r>rg||ld_reach(q.x,q.y))continue;const sc=(d.lk==="cas"?260:d.lk==="mg"?140:d.lk==="pil"?60:0)-r*.3-(ownNear(L.att,q.x,q.y,14)?400:0);if(sc>bs){bs=sc;b=q;}}s.ord=b?{hold:1,tg:{t:"b",id:b.id}}:{hold:1};if(!b)s.tg=null;}
// ---------- one step ----------
// one round of a burst: the gun walks over the men it is firing at
function ld_round(b,d,g,dm,N,first){const T=G.regs.find(R=>R.id===b.bt);b.br--;b.cd=b.br>0?g[4]:g[1]*(ld_inSmoke(b)?2:1)*R2(.85,1.2);if(!T||!T.m.length){b.br=0;b.cd=.3;return;}
  const m=T.m[Math.floor(Math.random()*T.m.length)];b.ta=Math.atan2(m.y-b.y,m.x-b.x);b.fx=G.t;if(Math.random()<g[5])hurtM(T,m,dm,"b",{s:b.s,fx:b.x,fy:b.y});
  ev("shot",{x:b.x+Math.cos(b.ta)*d.r*.8,y:b.y+Math.sin(b.ta)*d.r*.8,tx:m.x+R2(-1.5,1.5),ty:m.y+R2(-1.5,1.5),w:"b",c:"bld",n:N,d:dm,z:1.3,mq:first?0:1});}
function ld_step(dt){let bd0;const L=G.ld,S=nv_S(),ship=ld_shipOf(),att=L.att,def=L.def;
  // shells about to land clear obstacles
  for(const q of G.shells)if(q.t<=dt)ld_obsBlast(q.x,q.y,q.r||4,q.d||30);for(const q of S.shells)if(q.t<=dt&&q.tg&&q.tg.t!=="s"){const g=NV.guns[q.k];ld_obsBlast(q.tx+q.ox,q.ty+q.oy,g.r||5,g.d);}
  // --- the battleship: along the offshore line toward the work, guns on the order or on what has been spotted
  const sail=(s,want,off,sp)=>{const dx=clamp(want,60,W-60)-s.x,v=Math.abs(dx)<6?0:Math.sign(dx)*sp;s.v+=clamp(v-s.v,-dt*.9,dt*.7);s.x+=s.v*dt;s.y+=(ld_in(s.x,off).y-s.y)*Math.min(1,dt);},
   beside=(Q,s,x)=>{const t=ld_tpOf(Q.att);if(!t||t===s)return x;const k=s.x<t.x?-1:1;return k<0?Math.min(x,t.x-LD_SEP):Math.max(x,t.x+LD_SEP);}; // the battleship keeps to her side of the carrier, out of the way of the boats
  for(const Q of ld_all()){const t=ld_tpOf(Q.att),s=ld_shipOf(Q),B=L.beaches[Q.cur??(L.beaches.length>>1)];if(t&&t!==s&&Q.cur!=null)sail(t,B.x,-LD.off-6,NV.ships.battleship.sp);
    if(Q!==L&&s){if(Q.cur!=null)sail(s,beside(Q,s,B.x),-LD.off,NV.ships.battleship.sp);ld_support(Q,s,dt);}
    if(!t&&Q.tp!=null&&!Q.tsunk){Q.tsunk=1;msg(Q.att==="p"?"Your troop carrier is sunk. No more landing craft will come":tm(Q.att)==="p"?"Your ally's troop carrier is sunk":"The enemy troop carrier is sunk. No more landing craft will come",null);}}
  if(ship){const B=L.beaches[L.cur??(L.beaches.length>>1)];sail(ship,beside(L,ship,L.bomb.on?L.bomb.x:B.x),-LD.off,NV.ships.battleship.sp);
    L.gt=(L.gt||0)-dt;const rg=NV.guns.g16.rg*.98,M=nv_M(ship);
    if(L.bomb.on){let f=0;ship.g.forEach((m,i)=>{if(NV.gunOf(ship.k,M.guns[i][0])==="g16"&&m.rc>.9&&!m._f){m._f=1;f++;}else if(m.rc<.5)m._f=0;});L.bomb.f+=f;const nt=ship.g.filter((m,i)=>NV.gunOf(ship.k,M.guns[i][0])==="g16"&&!m.off).length||1;if(L.bomb.f>=LD.bomb.n*nt||G.t>L.bomb.end)L.bomb.on=0;
      else if(L.gt<=0){L.gt=1;const a=R2(0,6.28),r=Math.sqrt(Math.random())*LD.bomb.r;ship.ord={hold:1,tg:{t:"g",x:L.bomb.x+Math.cos(a)*r,y:L.bomb.y+Math.sin(a)*r}};ship.tg=ship.ord.tg;}}
    else if(L.gt<=0){L.gt=1.5;let b=null,bs=-1e9;for(const q of G.blds){const d=BL[q.k];if(!d.ld||q.s!==def||q.hp<=0)continue;if(!(G.T[att[0]].seen[q.id]||sees(att,q.x,q.y)))continue;const r=Math.hypot(q.x-ship.x,q.y-ship.y);if(r>rg||ld_reach(q.x,q.y))continue;
        const sc=(d.lk==="cas"?260:d.lk==="mg"?140:d.lk==="pil"?60:0)+(q.lb===L.cur?120:0)-r*.3-(ownNear(att,q.x,q.y,14)?400:0)+(ship.tg&&ship.tg.id===q.id?60:0);if(sc>bs){bs=sc;b=q;}}
      ship.ord=b?{hold:1,tg:{t:"b",id:b.id}}:{hold:1};if(!b)ship.tg=null;}}
  else if(!L.sunk){L.sunk=1;msg(att==="p"?L.tp!=null?"Your battleship is sunk. No more shells from the sea, but the landing craft keep coming":"Your battleship is sunk. No more landing craft will come":"The enemy battleship is sunk",null);ev("ldsunk",{});}
  nv_step(dt);
  // --- landing craft
  for(const c of L.craft){const s=nv_byId(S.ships,c.id),cs=ld_side(c),Q=ld_of(cs)||L;if(!nv_live(s)){c.dead=1;if(!c.un){Q.st.lostR++;if(c.k==="#corps"){Q.hq=3;msg(cs==="p"?"The craft with your Corps HQ is lost. The landing has failed":tm(cs)==="p"?"Your ally's Corps HQ went down with its craft":"The enemy Corps HQ went down with its craft");}else if(cs==="p")msg("Landing craft lost with its "+RG[nat(cs)][c.k].n.toLowerCase());}Q.st.lostC++;Q.pool.at.push(G.t+LD.spare);continue;}
    c.t+=dt;const go=(x,y,sp,rev)=>{const dx=x-s.x,dy=y-s.y,q=Math.hypot(dx,dy);if(q<1.2){s.v=0;return true;}let k=1;for(const o of L.obs)if(o.k==="wobs"&&o.hp>0&&Math.abs(o.x-s.x)<5.5&&Math.abs(o.y-s.y)<6.5){k=LD.obs.wobs.slow;nv_damage(s,LD.obs.wobs.hurt*dt,"land");o.hp-=30*dt;if(o.hp<=0)ev("ldobs",{x:o.x,y:o.y,k:o.k});}
      if(!rev){const da=Math.atan2(dy,dx)-s.a;s.a+=clamp(Math.atan2(Math.sin(da),Math.cos(da)),-1.2*dt,1.2*dt);const er=Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)-s.a),Math.cos(Math.atan2(dy,dx)-s.a)));
        if(er>.1&&q>3){let v=sp*k*Math.max(.3,Math.cos(Math.min(er,1.3)));if(er>.5)v=Math.min(v,q*.5);s.x+=Math.cos(s.a)*v*dt;s.y+=Math.sin(s.a)*v*dt;s.v=v;return false;}} // not pointing there yet: she runs along her own heading and comes round, never sideways
      const st=Math.min(q,sp*k*dt);s.x+=dx/q*st;s.y+=dy/q*st;s.v=rev?-sp*k*.5:sp*k;return false;};
    if(c.st==="in"){const q=Math.hypot(c.bx-s.x,c.by-s.y),lead=q<4?0:clamp((q-4)*.6,0,18);/* the last metres square on to the beach */if(go(c.bx,c.by-L.sg*lead,LD.craftSp*(c.k==="#corps"?LD.hqSp:1))&&q<1.25){c.st="ramp";c.t=0;}}
    else if(c.st==="ramp"){{const da=Math.atan2(L.sg,0)-s.a;s.a+=clamp(Math.atan2(Math.sin(da),Math.cos(da)),-1.2*dt,1.2*dt);} /* aground: she swings square on to the beach as the ramp goes down */c.rf=Math.min(1,c.t/1.2);if(c.t>=1.2&&!c.un)ld_unload(c,s);if(c.un&&c.t>=c.done){c.st="back";c.t=0;}}
    else if(c.st==="back"){c.rf=Math.max(0,1-c.t/1.5);const p=ld_in(c.bx,-24);if(go(p.x,p.y,3.2,1)||c.t>12){c.st="out";c.t=0;}}
    else{const sh=ld_tpOf(cs),tx=sh?sh.x+R2(-1,1):s.x,ty=sh?sh.y+L.sg*(sh.k==="transport"?12:15):ld_in(s.x,-LD.off-40).y;if(c.rec&&!sh&&!c.un){c.rec=0;c.st="in";c.t=0;continue;} /* no ship to go back to: she lands after all */if(go(tx,ty,LD.craftSp*(c.rec&&c.k==="#corps"?LD.hqSp:1))||c.t>(c.rec?300:90)){c.dead=1;s.gone=1;Q.pool.at.push(G.t+LD.turn);if(c.rec&&!c.un)ld_aboard(c);}}}
  if(L.craft.some(c=>c.dead))L.craft=L.craft.filter(c=>!c.dead);
  // --- shells of the casemates in flight
  for(const q of L.sh){q.t-=dt;if(q.t>0)continue;q.done=1;const s=nv_byId(S.ships,q.id);if(q.hit&&nv_live(s)){const M=nv_M(s),lx=R2(-.4,.4)*M.len,lz=R2(-.3,.3)*M.beam,[x,y]=nv_at(s,lx,lz);nv_damage(s,q.d,"land",{lx,lz});nv_ev("hit",{x,y,sz:.45,id:s.id,lx,lz});}else nv_ev("splash",{x:q.x,y:q.y,sz:.45});}
  if(L.sh.some(q=>q.done))L.sh=L.sh.filter(q=>!q.done);
  // --- the defences fire
  for(const b of G.blds){const d=BL[b.k];if(!d.ld||b.hp<=0)continue;b.cd-=dt;if(b.cd>0)continue;const K=LD.kinds[d.lk],g=K.gun,smk=ld_inSmoke(b),N=nat(b.s);let rg=g[2]*(b.hi||1)*(smk?.5:1),dm=(g[0]+(d.lk!=="cas"&&has(b.s,"mguns")?4:0)+(b.guard>G.t?15:0))*(.45+.55*b.hp/d.hp)*(b.pw||1);if(b.br>0){ld_round(b,d,g,dm,N);continue;}b.cd=g[1]*(smk?2:1);
    if(K.aa){let p=null,pd=K.aa[2];for(const q of G.planes)if(en(q.s,b.s)&&!q.free&&!q.dead){const e=D(q,b);if(e<pd){pd=e;p=q;}}
      if(p){b.cd=K.aa[1]*R2(.85,1.15);b.ta=Math.atan2(p.y-b.y,p.x-b.x);b.fx=G.t;b.up=1;ev("aa",{x:b.x+Math.cos(b.ta)*2.5,y:b.y+Math.sin(b.ta)*2.5,tx:p.x,ty:p.y,k:d.lk});if(Math.random()<K.aa[3])hitP(p,K.aa[0]+(has(b.s,"prox")?10:0),b.s);continue;}if(!g[0]){b.cd=.3;continue;}b.up=0;}
    if(d.lk==="cas"){ // craft first, then the ship, then men on the sand
      let T=null,bd=K.craft[2];if(!(b.m2t==="bat"&&m2_nmMap(G.M.id))/* the cliff battery of Normandy fires at the ships and the beaches, not at landing craft */)for(const c of L.craft){const s=nv_byId(S.ships,c.id);if(!nv_live(s)||c.st==="out"&&c.t>6&&!c.rec)continue;const q=Math.hypot(s.x-b.x,s.y-b.y);if(q<bd&&ld_arc(b,s.x,s.y,K.arc)){bd=q;T=s;}}
      const can=s=>s&&Math.hypot(s.x-b.x,s.y-b.y)<K.ship[2]&&ld_arc(b,s.x,s.y,K.arc+.25),sh=T?null:ld_all().map(Q=>ld_shipOf(Q)).find(can)||ld_all().map(Q=>ld_tpOf(Q.att)).find(can)||null;
      if(T||sh){const s=T||sh,P=T?K.craft:K.ship,q=Math.hypot(s.x-b.x,s.y-b.y),hit=Math.random()<P[1]*(smk?.4:1)*(T&&Math.abs(s.v)<1?1.5:1),a=R2(0,6.28),e=T?R2(3,11):R2(20,60);b.ta=Math.atan2(s.y-b.y,s.x-b.x);b.fx=G.t;L.sh.push({t:q/95,id:s.id,hit,d:P[0]*(.45+.55*b.hp/d.hp),x:s.x+Math.cos(a)*e,y:s.y+Math.sin(a)*e});ev("shot",{x:b.x+Math.cos(b.ta)*8,y:b.y+Math.sin(b.ta)*8,tx:s.x,ty:s.y,w:"h",c:"bld",n:N,d:dm,z:2,ld:1,hw:1});continue;}
      let R=null;bd=rg;for(const q of G.regs)if(en(q.s,b.s)&&!(q.fly>0)){const e=D(q,b);if(e<bd&&e>14&&sees(b.s,q.x,q.y)&&ld_arc(b,q.x,q.y,K.arc)&&!ownNear(b.s,q.x,q.y,10)){bd=e;R=q;}}
      if(R){const m=R.m[Math.floor(Math.random()*R.m.length)];b.ta=Math.atan2(m.y-b.y,m.x-b.x);b.fx=G.t;const fl=.5+bd/110;G.shells.push({s:b.s,x:m.x+R2(-5,5),y:m.y+R2(-5,5),fx:b.x,fy:b.y,t:fl,T:fl,r:6,d:dm,ty:"e",mor:.8});ev("shot",{x:b.x+Math.cos(b.ta)*8,y:b.y+Math.sin(b.ta)*8,tx:m.x,ty:m.y,w:"h",c:"bld",n:N,d:dm,z:2,hw:1});}else b.cd=.4;continue;}
    if(d.lk==="mor"){let R=null;bd0=rg;const fwd=q=>Math.cos(Math.atan2(q.y-b.y,q.x-b.x)-b.fa)>.17/* the pits are laid on the beach: nothing behind them is in their arc */,far=b.br>0?G.regs.find(q=>q.id===b.bt&&q.m.length&&fwd(q)):null;if(far)R=far;else for(const q of G.regs)if(en(q.s,b.s)&&fwd(q)&&!(q.fly>0)&&q.m.length){const e=D(q,b);if(e<bd0&&e>K.min&&sees(b.s,q.x,q.y)&&!ownNear(b.s,q.x,q.y,11)){bd0=e;R=q;}}
      if(!R){b.br=0;b.cd=.5;continue;}if(!(b.br>0)){b.br=g[3];b.bt=R.id;}b.br--;b.cd=b.br>0?g[4]:g[1]*(smk?2:1);const m=R.m[Math.floor(Math.random()*R.m.length)],q=Math.hypot(m.x-b.x,m.y-b.y),fl=1.5+q/70,e=R.tx!=null?7:4.5;b.ta=Math.atan2(m.y-b.y,m.x-b.x);b.fx=G.t;
      G.shells.push({s:b.s,x:m.x+R2(-e,e),y:m.y+R2(-e,e),fx:b.x,fy:b.y,t:fl,T:fl,r:5.5,d:dm,ty:"e",mor:.9});ev("shot",{x:b.x,y:b.y,tx:m.x,ty:m.y,w:"m",c:"bld",n:N,d:dm,z:1.6,mortar:1});continue;}
    if(d.lk==="atg"||d.lk==="f88"){let T=null,bd=rg,M0=null;for(const R of G.regs)if(en(R.s,b.s)&&!(R.fly>0)&&sees(b.s,R.x,R.y))for(const m of R.m)if(m.c!=="inf"){const q=Math.hypot(m.x-b.x,m.y-b.y)+(m.c==="tank"?-15:0);if(q<bd){bd=q;T=R;M0=m;}}
      if(T){b.ta=Math.atan2(M0.y-b.y,M0.x-b.x);/* only the gun turns, not its pit */b.fx=G.t;if(Math.random()<.75)hurtM(T,M0,dm,"s",{s:b.s,fx:b.x,fy:b.y});ev("shot",{x:b.x+Math.cos(b.ta)*(gunLen(b)),y:b.y+Math.sin(b.ta)*(gunLen(b)),tx:M0.x,ty:M0.y,w:"h",c:"bld",n:N,d:dm,z:1.6});}else b.cd=.5;continue;}
    if(K.tk){let T=null,bd=1e9,M0=null;for(const R of G.regs)if(en(R.s,b.s)&&!(R.fly>0)&&D(R,b)<rg+30&&sees(b.s,R.x,R.y))for(const m of R.m){const e=Math.hypot(m.x-b.x,m.y-b.y),q=e-(m.c!=="inf"?25:0);if(e<rg&&q<bd&&ld_arc(b,m.x,m.y,K.arc)&&sightOK(b.x,b.y,m.x,m.y,FCLOSE*1.5)){bd=q;T=R;M0=m;}}
      if(!T){b.cd=.4;continue;}b.cd*=R2(.85,1.15);b.ta=Math.atan2(M0.y-b.y,M0.x-b.x);b.fx=G.t;const o={s:b.s,fx:b.x,fy:b.y},v=M0.c!=="inf",ih=v?1.5:.4,ix=M0.x-Math.cos(b.ta)*(v?1.4:0),iy=M0.y-Math.sin(b.ta)*(v?1.4:0),q=Math.hypot(M0.x-b.x,M0.y-b.y);
      hurtM(T,M0,dm,"s",{...o,blast:!v});for(const e of T.m)if(e!==M0&&!e.dead&&Math.hypot(e.x-M0.x,e.y-M0.y)<K.tk)hurtM(T,e,dm*.45,"s",{...o,blast:1});
      ev("shot",{x:b.x+Math.cos(b.ta)*3,y:b.y+Math.sin(b.ta)*3,tx:ix,ty:iy,w:"s",c:"bld",n:N,d:dm,z:1.5,h:ih});ev("boom",{x:ix,y:iy,r:Math.min(6.5,1.7+dm/45),h:ih,v:v,sh:1,dl:q/150});continue;}
    let T=null,bd=rg;for(const R of G.regs)if(en(R.s,b.s)&&!(R.fly>0)){const q=D(R,b);if(q<bd&&!(b.hi&&b.hi!==1&&MAPS[G.M.id].dead&&MAPS[G.M.id].dead(b,R))&&sees(b.s,R.x,R.y)&&ld_arc(b,R.x,R.y,K.arc)&&sightOK(b.x,b.y,R.x,R.y,FCLOSE*1.5)){bd=q;T=R;}}
    if(T){b.bt=T.id;b.br=g[3];ld_round(b,d,g,dm,N,1);}else b.cd=.3;}
  // --- men against the defences and the obstacles, four times a second
  L.q4=(L.q4||0)-dt;if(L.q4<=0){L.q4=.25;ld_mines();const wire=LD.obs.wire,hog=LD.obs.hog;
    for(const R of G.regs){if(R.fly>0||!R.m.length)continue;const inf=R.m[0].c==="inf",tank=R.m.some(m=>m.c==="tank");let slow=1;
      for(const o of L.obs){if(o.hp<=0||o.k==="wobs"||!LD.obs[o.k])continue;const hl=(o.l||6)/2+5;if(Math.abs(R.x-o.x)>hl+10||Math.abs(R.y-o.y)>16)continue;let near=false;for(const m of R.m)if(Math.abs(m.x-o.x)<hl&&Math.abs(m.y-o.y)<4.5){near=true;break;}
        if(R.k==="eng"&&!R.rout&&Math.abs(R.x-o.x)<hl+8&&Math.abs(R.y-o.y)<14){o.hp-=o.k==="wire"?13:9;}else if(near&&tank){o.hp-=o.k==="wire"?60:9;}
        if(near){if(o.k==="wire"&&inf&&R.k!=="eng")slow=Math.min(slow,wire.slow);if(o.k==="hog"&&!inf)slow=Math.min(slow,hog.slow);}if(o.hp<=0)ev("ldobs",{x:o.x,y:o.y,k:o.k,l:o.l});}
      if(slow<1){const f=(R.bf=R.bf||[]).find(b=>b.ld);if(f){f.t=G.t+.4;f.sp=slow;}else R.bf.push({t:G.t+.4,sp:slow,ld:1});}
      // close assault: grenades from beside the bunker, charges from the engineers
      if(ld_isA(R.s)&&!R.rout&&!isT(R)&&inf&&R.tx==null&&G.t>=(R.lg||0)){const eng=R.k==="eng",P=eng?LD.sap:LD.gren;let b=null,bd=P.r+6;for(const q of G.blds)if(q.s===def&&BL[q.k].ld&&q.hp>0){const e=D(q,R)-BL[q.k].r;if(e<bd){bd=e;b=q;}}
        if(b&&(eng||R.m.some(m=>Math.hypot(m.x-b.x,m.y-b.y)<P.r+BL[b.k].r))){R.lg=G.t+P.t;const m=R.m[Math.floor(Math.random()*R.m.length)];b.hp-=Math.max(1,P.d*(.5+.5*Math.min(1,R.m.length/6))*(has(b.s,"fort")?.75:1)-BL[b.k].df);b.last=G.t;ld_alarm(b);R.last=G.t;m.a=m.ta=Math.atan2(b.y-m.y,b.x-m.x);m.thr=G.t;ev("boom",eng?{x:b.x+R2(-2,2),y:b.y+R2(-2,2),r:5,pl:1}:{x:b.x+R2(-2,2),y:b.y+R2(-2,2),r:3.8,pl:1});}}}
    if(L.obs.some(o=>o.hp<=0))L.obs=L.obs.filter(o=>o.hp>0);L.smk=L.smk.filter(z=>z.t>G.t);
    // the beach reports: every bunker gone, and the moment the Corps HQ stands
    for(const B of L.beaches){const n=ld_left(B.i).L.length;if(B.left!=null&&n<B.left){L.st.bT.push([B.i,Math.round(G.t)]);if(att==="p")msg(n?"Beach defence destroyed. "+n+" left at the "+B.n+" beach":"The "+B.n+" beach is clear",{x:B.x,y:B.y+L.sg*20});else if(!n)msg("The "+B.n+" beach has fallen",{x:B.x,y:B.y+L.sg*20});}B.left=n;}
    for(const q of ld_all()){if(q.hq===1&&G.regs.some(R=>R.s===q.att&&R.k==="#corps"))q.hq=2;if(!q.hqT){const c=G.blds.find(b=>b.s===q.att&&b.k==="corps"&&!b.un);if(c){q.hqT=G.t;q.hq=2;}}}}}
function ld_obsBlast(x,y,r,d){for(const q of G.ld.mines||[])if(!q.off&&Math.hypot(q.x-x,q.y-y)<r*.7)ld_bang(q);for(const o of G.ld.obs){if(o.hp>1e8||o.hp<=0)continue;const hl=(o.l||0)/2,dx=Math.max(0,Math.abs(o.x-x)-hl),q=Math.hypot(dx,o.y-y);if(q<r+2){o.hp-=d*(o.k==="wire"?2.2:1.2)*(1-.5*q/(r+2));if(o.hp<=0)ev("ldobs",{x:o.x,y:o.y,k:o.k,l:o.l});}}}
// ramp down: the men wade out one after another and form up at the water's edge
function ld_unload(c,s){const L=G.ld,Q=ld_of(ld_side(c)),B=L.beaches[c.b],p0=ld_in(c.bx,7),p=openSpot(p0.x,p0.y,3),a=Math.atan2(L.sg,0),R=addR(Q.att,c.k,p.x,p.y,0);R.a=a;R.mor=c.k[0]==="#"?R.mor:maxMor(R);R.ldw=1;R.last=G.t-9;
  const F=LD.well[c.k[0]==="#"?1:0],bx=s.x+Math.cos(s.a)*F,by=s.y+Math.sin(s.a)*F;R.m.forEach((m,i)=>{const[f,l]=slotOf(R,i,R.m.length),ex=p.x+Math.cos(a)*f-Math.sin(a)*l,ey=p.y+Math.sin(a)*f+Math.cos(a)*l;m.x=bx+(m.c==="inf"?(i%3-1)*.9:0);m.y=by-L.sg*(i/3|0)*.9;m.a=m.ta=a;m.in=.15+i*(m.c==="inf"?.34:1);m.ex=blk(ex,ey)?{x:p.x,y:p.y}:{x:ex,y:ey};m.nw=1;});
  c.un=1;c.rid=R.id;c.done=c.t+.6+R.m.length*.34+1.6;Q.st.land++;if(!Q.st.t1)Q.st.t1=G.t;if(c.k==="#corps"){Q.hq=2;if(Q.att==="p")msg("Corps HQ ashore. Unpack it away from live beach defences",R);else msg(tm(Q.att)==="p"?"Your ally's Corps HQ is ashore":"The enemy Corps HQ is ashore",R);}else if(Q.att==="p")msg(rd(R).n+" ashore at the "+B.n+" beach",R);ev("ldramp",{x:s.x,y:s.y});return R;}

// ---------- the computer: attacker and defender ----------
// returns true when it has done the thinking for this side itself
function ld_ai(s){const L=G.ld;if(ld_isA(s))return ld_aiAtt(s);if(tm(s)!==tm(L.att))ld_aiDef(s);return false;}
// which beach: fewer defences and a shorter way to the enemy count for it, towns near by too
function ld_choose(s,not){const L=G.ld,nom=[0,2.6,6.3,11.1],base=LD.pick;let b=null,bs=-1e9;
  const u=ld_must();if(u&&u.q===ld_of(s))return u.b.i;for(const B of L.beaches){if(B.i===not||ld_taken(B.i,s)||u&&B===u.b)continue;const l=ld_left(B.i),str=l.pil*.5+l.mg+l.cas*2.2+l.mor*.6,towns=G.cities.filter(q=>Math.hypot(q.x-B.x,q.y-B.y)<330).length,same=L.beaches.filter(q=>q.lv===B.lv).length,
      sc=(MAPS[G.M.id].like?MAPS[G.M.id].like(B):0)+Math.log(base[B.lv]/same)-.25*(str-nom[B.lv])+.1*towns-Math.log(-Math.log(Math.random()||1e-9))*(G.diff==="easy"?1.5:1);if(sc>bs){bs=sc;b=B;}}return b?b.i:0;}
function ld_aiAtt(s){const L0=G.ld,L=ld_of(s),A=G.ai[s],S=G.S[s],P=LD.ai[G.diff]||LD.ai.normal,ship=ld_tpOf(s),corps=G.blds.find(b=>b.s===s&&b.k==="corps"),up=corps&&!corps.un;
  if(L!==L0&&L.cur==null&&!L0.st.sent&&G.t<120)return true; /* the ally waits until the leader has picked his beach */
  if(L.cur==null||!L.st.sent&&ld_taken(L.cur,s)){L.cur=ld_choose(s);L.st.pick.push(L.cur);A.lw=G.t+4;}const B=L0.beaches[L.cur],left=ld_left(B.i),me=G.regs.filter(R=>R.s===s&&!R.fake),army=me.filter(R=>!isT(R));
  // the guns: a casemate or bunker of the beach in hand, away from own men
  if(ld_shipOf()&&L===L0&&L0.bomb.cd<=G.t&&!L0.bomb.on&&(G.diff!=="easy"||G.t>60)){const T=left.L.filter(b=>!ownNear(s,b.x,b.y,26)).sort((a,b)=>(BL[b.k].lk==="cas")-(BL[a.k].lk==="cas")||a.hp-b.hp)[0];if(T)ld_bombard(s,T.x+R2(-4,4),T.y+R2(-4,4));}
  if(up){if(ship&&G.t>=(A.lw||0)&&ld_free(s)>0&&S.money>=price(s,"inf")+120&&army.length<Math.min(14,econ(s).sl)&&ld_kinds(s).includes("inf")){ld_send(s,ld_kinds(s).includes("mar")?"mar":"inf",L.cur);A.lw=G.t+12;}return false;}
  // the first wave is free; after it, craft go in as fast as they come back and money allows
  if(ship&&G.t>=(A.lw||0)){if(!A.l1){let n=0;for(const k of LD.first)if(!ld_send(s,k,L.cur,1))n++;if(n)A.l1=1;A.lw=G.t+3;}
    else{const afloat=L0.craft.filter(c=>ld_side(c)===s&&!c.un&&c.k!=="#corps").length,K=ld_kinds(s),eng=army.filter(R=>R.k==="eng").length+L0.craft.filter(c=>ld_side(c)===s&&c.k==="eng"&&!c.un).length;
      // the Corps HQ comes when its beach is clear
      if(!L.hq&&!left.L.length&&army.length>=(MAPS[G.M.id].go&&S.money>=price(s,"inf")?4:2)){if(!ld_send(s,"#corps",L.cur))A.lw=G.t+2;}
      else if(army.length+afloat<P[0]&&ld_free(s)>0){const k=K.includes("eng")&&left.L.length&&eng<1+(army.length>3)&&G.diff!=="easy"?"eng":K.includes("mar")?"mar":K.includes("inf")?"inf":K[0];if(k&&S.money>=price(s,k)+(L.hq?0:0)){ld_send(s,k,L.cur);A.lw=G.t+1.5;}}}}
  // the men ashore: at the nearest live defence, from its blind side where there is one; nothing left, they guard the HQ's plot
  const spot=ld_hqSpot(B);for(const R of army){if(R.rout||R.fly>0||R.m.some(m=>m.in>0))continue;if(G.t<(R.lo||0))continue;R.lo=G.t+2.5+Math.random();
    const MP=MAPS[G.M.id]||{};let T=null,bd=1e9;for(const b of G.blds)if(b.s===L0.def&&BL[b.k].ld&&b.hp>0&&!(MP.no&&MP.no(R,b))){const d=D(b,R)*(BL[b.k].ld===1?1:1.6)*(b.lb===L.cur?1:1.5);if(d<bd&&(BL[b.k].ld===1&&D(b,spot)<LD.deny+60||D(b,R)<110)){bd=d;T=b;}}
    if(T){const r=BL[T.k].r+(R.k==="eng"?16:7),h=LD.kinds[BL[T.k].lk].arc,a=h?T.fa+Math.PI+((R.id%2)?.7:-.7):Math.atan2(R.y-T.y,R.x-T.x),x=T.x+Math.cos(a)*r,y=T.y+Math.sin(a)*r,q=blk(x,y)?openSpot(x,y,2):{x,y};if(Math.hypot(R.x-q.x,R.y-q.y)>5){if(R.tx==null||Math.hypot(R.tx-q.x,R.ty-q.y)>6)order(R,q.x,q.y,"mv");}else if(R.mode!=="idle"&&R.tx==null)stop(R);}
    else if(MP.go&&MP.go(R,B));
    else if(!R._hot&&D(R,spot)>70&&R.mode==="idle")order(R,spot.x+R2(-30,30),spot.y+L0.sg*R2(10,40));}
  // the truck drives to its plot and unpacks
  for(const R of me)if(R.k==="#corps"&&R.mode!=="deploy"&&!R.m.some(m=>m.in>0)){const e=deploy(R,spot.x,spot.y);if(e)deploy(R,R.x,R.y);}
  return true;}
const ld_hqSpot=B=>{const p=ld_in(B.x,B.hqd||B.sand+92);return{x:clamp(p.x,60,W-60),y:clamp(p.y,60,H-60)};};
// the defender: a part of the army goes to the beach the lookout names, the rest stays with the base
function ld_aiDef(s){const L=G.ld,P=LD.ai[G.diff]||LD.ai.normal,army=G.regs.filter(R=>R.s===s&&!R.m2w&&!isT(R)&&!R.fake&&R.k!=="eng"&&R.k!=="recon"&&!R.form&&!R.rout);let hot=null,bt=-1e9;
  for(const B of L.beaches){const t=Math.max(L.warn[B.i]||-1e9,G.regs.some(R=>ld_isA(R.s)&&Math.abs(R.x-B.x)<B.w&&ld_depth(R.x,R.y)<160)?G.t:-1e9);if(t>bt){bt=t;hot=B;}}
  const on=hot&&G.t-bt<45&&!(L.hqT&&G.t-L.hqT>60),sent=army.filter(R=>R.ldd);if(!on){for(const R of sent)R.ldd=0;return;}
  const want=Math.min(P[2],Math.floor(army.length*P[1])),p=ld_in(hot.x,hot.sand+LD.deep.mg+13);
  if(sent.length<want&&army.length-sent.length>2){const R=army.filter(R=>!R.ldd&&!R.rec).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(R){R.ldd=1;sent.push(R);}}
  sent.forEach((R,i)=>{R.amb=G.t+2.6;if(R._hot)return;const x=p.x+((i%3)-1)*34,y=p.y+L.sg*(i/3|0)*50;if(Math.hypot(R.x-x,R.y-y)>24&&(R.tx==null||Math.hypot(R.tx-x,R.ty-y)>30))order(R,x,y);});}

// ---------- the landing maps ----------
// the sea along the top edge: dep(u) is how far the water reaches into the map
const ld_coast=(b,name,dep)=>{const w=440,P=[];for(let i=-4;i<=64;i++){const u=i/60,v=Math.max(0,Math.min(u,1-u));P.push([Math.round(u*b.W*10)/10,Math.round((dep(v)-w/2)*10)/10]);}b.M.sea.push({n:name,w,p:P});b.label(name,.5,b.ay(46),"r");};
const LD_SZ={1:[1500,1090,2],2:[1500,1090,2],3:[1500,1090,2],4:[1500,1090,2]},LDMAPS=[];
{const def=(id,o)=>{o.size=LD_SZ;o.sym="mirror";o.best="1v1";MAPS[id]=o;LDMAPS.push(id);};
THEMES.ld_normandy=Object.assign({},THEMES.bocage,{sea:["#2a5468","#5f968f","#4a7a78","#c9b98e","#9a8a68"],sky:"#9aa6a2"});
THEMES.ld_sicily=Object.assign({},THEMES.med,{sea:["#1c5c96","#3fb0b4","#2f8c92","#dccb9a","#ab9870"]});
// A. Atlantic: the Normandy coast. Bluffs, a sea wall of concrete, hedgerows behind
def("ld_normandy",{n:"Normandy Coast",d:"6 June 1944",th:"ld_normandy",band:[.5,.86],ld:"at",
 h:"D-Day: the Atlantic Wall between the Vire and the Orne. Concrete on the bluffs, steel and stakes in the surf, and behind them the hedgerows of the bocage. North is at the top.",
 mk(b){ld_coast(b,"English Channel",u=>212+12*Math.sin(u*19+1)+7*Math.sin(u*43)-10*Math.exp(-Math.pow((u-.5)/.1,2)));
  b.town("Saint-Laurent",.5,.44);b.town("Vierville",.26,.42,"Colleville");b.town("Formigny",.36,.62,"Surrain");b.town("Trevieres",.5,.78);b.town("Longueville",.2,.84,"Mosles");
  b.bocage(.14,.46,.47,.74,96,78,.42);b.bocage(.2,.78,.47,.97,110,86,.5);b.wood(38,[[.08,.5],[.1,.62]],{k:"oak"});b.wood(34,[[.4,.9],[.46,.94]],{k:"oak"});b.scatter(5,16,24,{k:"orch",u0:.12,u1:.5,v0:.4,v1:.98});}});
// the Atlantic Wall north of Normandy: low country behind dunes and dykes, no hedgerows. Each stretch is held a little harder than Normandy (LD.wall)
THEMES.ld_dunes=Object.assign({},THEMES.lowland,{sea:["#2b4f60","#5e8a88","#4a706f","#d2c398","#a3946e"],sky:"#9aa5a6"});
def("ld_zeeland",{n:"Zeeland",d:"1 November 1944",th:"ld_dunes",band:[.5,.86],ld:"at",wk:"lc",
 h:"The Atlantic Wall at the mouth of the Scheldt, where British commandos came ashore on Walcheren under the guns of the coastal batteries. Dunes and dykes in front, flat polders behind. The sea is at the top.",
 mk(b){ld_coast(b,"North Sea",u=>210+9*Math.sin(u*16+2)+5*Math.sin(u*39)-10*Math.exp(-Math.pow((u-.5)/.1,2)));
  b.town("Westkapelle",.5,.43);b.town("Domburg",.25,.43,"Zoutelande");b.town("Middelburg",.36,.63,"Koudekerke");b.town("Vlissingen",.5,.8);b.town("Oostkapelle",.19,.83,"Ritthem");
  for(const v of[.5,.6,.72,.84,.93])b.hedge([[.1,v],[.29,v+.012]]);b.hedge([[.31,.5],[.43,.52]]);b.hedge([[.3,.74],[.45,.72]]);b.hedge([[.3,.9],[.46,.91]]);
  b.wood(26,[[.08,.55],[.1,.6]],{k:"oak"});b.scatter(5,14,20,{k:"oak",u0:.12,u1:.5,v0:.45,v1:.98});}});
def("ld_jutland",{n:"Jutland",d:"1944",th:"ld_dunes",band:[.5,.86],ld:"at",wk:"dk",
 h:"The west coast of Denmark. Thousands of concrete bunkers and the great batteries of Hanstholm faced a landing that never came. Wide sand and high dunes, with heath and pine plantations behind. The sea is at the top.",
 mk(b){ld_coast(b,"North Sea",u=>207+6*Math.sin(u*9+1)+5*Math.sin(u*31)-8*Math.exp(-Math.pow((u-.5)/.12,2)));
  b.town("Vorupor",.5,.43);b.town("Klitmoller",.25,.43,"Agger");b.town("Snedsted",.37,.66,"Hordum");b.town("Thisted",.5,.8);b.town("Hanstholm",.19,.8,"Hurup");
  b.wood(44,[[.08,.5],[.1,.58],[.12,.64]],{k:"pine"});b.wood(38,[[.27,.55],[.34,.53]],{k:"pine"});b.wood(36,[[.3,.9],[.4,.93]],{k:"pine"});b.scatter(6,16,26,{k:"pine",u0:.12,u1:.5,v0:.42,v1:.98});}});
def("ld_bight",{n:"German Bight",d:"1945",th:"ld_dunes",band:[.5,.86],ld:"at",wk:"ge",
 h:"The North Sea coast of Germany, the last stretch of the Atlantic Wall before the ports and shipyards of the Reich. Mud flats and dykes, farms on low mounds, woods inland. The sea is at the top.",
 mk(b){ld_coast(b,"North Sea",u=>213+13*Math.sin(u*13+.4)+6*Math.sin(u*35)-9*Math.exp(-Math.pow((u-.5)/.1,2)));
  b.town("Dorum",.5,.44);b.town("Wremen",.24,.43,"Duhnen");b.town("Bederkesa",.36,.65,"Otterndorf");b.town("Bremerhaven",.5,.8);b.town("Nordholz",.2,.85,"Cadenberge");
  b.hedge([[.1,.5],[.24,.51]]);b.hedge([[.28,.5],[.42,.53]]);b.hedge([[.12,.72],[.28,.74]]);b.hedge([[.31,.8],[.44,.83]]);
  b.wood(40,[[.09,.58],[.12,.66]],{k:"oak"});b.wood(36,[[.3,.92],[.42,.94]],{k:"pine"});b.scatter(6,16,24,{k:"oak",u0:.12,u1:.5,v0:.42,v1:.98});}});
// B. Pacific: a coral island with an airstrip behind the beaches
def("ld_peleliu",{n:"Peleliu",d:"15 September 1944",th:"jungle",band:[.52,.86],ld:"pa",jg:1,
 h:"The 1st Marine Division came in over the reef at Peleliu to take the airfield. Coconut log bunkers and coral caves covered every beach. North is at the top.",
 mk(b){ld_coast(b,"Philippine Sea",u=>208+13*Math.sin(u*17+2)+8*Math.sin(u*41)-12*Math.exp(-Math.pow((u-.5)/.09,2)));const J=b.M.jg=b.M.jg||{pad:[],af:[],kun:[]};
  b.town("Asias",.5,.5);b.town("Ngarekeukl",.27,.46,"Ngardololok");b.town("Omaok",.36,.7,"Kamilianlul");b.town("Garekoru",.5,.86);
  J.af.push({n:"Peleliu airfield",x:b.W*.5,y:b.H*.63,l:230,w:26,a:.12,k:"coral"});
  b.wood(46,[[.1,.42],[.13,.6],[.1,.8]],{k:"jungle"});b.wood(40,[[.3,.9],[.42,.95]],{k:"jungle"});b.wood(34,[[.2,.58],[.26,.62]],{k:"palm"});b.scatter(7,18,28,{k:"palm",u0:.12,u1:.5,v0:.36,v1:.98});
  J.kun.push([b.W*.4,b.H*.56,46],[b.W*.6,b.H*.56,46]);}});
// Hawaii: the north shore of Oahu, the American home coast with palms and airfields
def("ld_oahu",{n:"Oahu",d:"1942",th:"jungle",band:[.52,.86],ld:"uk",jg:1,
 h:"The landing Hawaii feared after Pearl Harbor. American coast guns and pillboxes hold the north shore, the airfields lie on the plain behind, and the road runs on to the harbor. The ocean is at the top.",
 mk(b){ld_coast(b,"Pacific Ocean",u=>211+12*Math.sin(u*14+1)+8*Math.sin(u*33)-13*Math.exp(-Math.pow((u-.5)/.09,2)));const J=b.M.jg=b.M.jg||{pad:[],af:[],kun:[]};
  b.town("Haleiwa",.5,.44);b.town("Waialua",.24,.45,"Kahuku");b.town("Wahiawa",.36,.7,"Kaaawa");b.town("Pearl City",.5,.85);
  J.af.push({n:"Wheeler Field",x:b.W*.5,y:b.H*.635,l:240,w:28,a:-.08,k:"coral"});
  b.wood(48,[[.09,.46],[.11,.62],[.08,.82]],{k:"jungle"});b.wood(36,[[.28,.9],[.41,.95]],{k:"jungle"});b.wood(32,[[.2,.58],[.25,.6]],{k:"palm"});b.scatter(6,16,26,{k:"palm",u0:.12,u1:.5,v0:.4,v1:.98});
  J.kun.push([b.W*.38,b.H*.56,42],[b.W*.62,b.H*.56,42]);}});
// C. Mediterranean: the south coast of Sicily
def("ld_gela",{n:"Gela",d:"10 July 1943",th:"ld_sicily",band:[.5,.86],ld:"me",
 h:"Operation Husky: the landings in the Gulf of Gela. Italian coast divisions held stone pillboxes and wire above the beaches, with the plain and the hill towns behind. The sea is at the top.",
 mk(b){ld_coast(b,"Gulf of Gela",u=>206+11*Math.sin(u*15+.5)+7*Math.sin(u*37)-9*Math.exp(-Math.pow((u-.5)/.11,2)));
  b.town("Gela",.5,.43);b.town("Scoglitti",.25,.44,"Licata");b.town("Niscemi",.37,.66,"Butera");b.town("Ponte Olivo",.5,.8);b.town("Biscari",.19,.86,"Mazzarino");
  b.wood(34,[[.09,.5],[.11,.64]],{k:"olive"});b.wood(30,[[.3,.56],[.35,.58]],{k:"olive"});b.wood(32,[[.42,.92],[.47,.95]],{k:"stone"});b.scatter(6,14,22,{k:"olive",u0:.12,u1:.5,v0:.4,v1:.98});
  b.hedge([[.2,.52],[.3,.53]]);b.hedge([[.28,.74],[.4,.75]]);}});
// the mainland of Italy: a wide bay under steep hills, cut into three by two rivers
def("ld_salerno",{n:"Salerno",d:"9 September 1943",th:"ld_sicily",band:[.5,.86],ld:"me",
 h:"Operation Avalanche: the landings in the Gulf of Salerno. Two rivers split the beachhead into three, and the hills look down on all of it. German tanks nearly reached the water between them. The sea is at the top.",
 mk(b){ld_coast(b,"Gulf of Salerno",u=>206+15*Math.sin(Math.PI*2*Math.min(u,.5))+5*Math.sin(u*37));
  const w=b.river("Sele",17,[[.338,.178],[.345,.26],[.33,.4],[.35,.54],[.335,.68],[.345,.8]],{pair:"Tusciano",amp:7,lam:210});
  for(const[v,k]of[[.33,"wood"],[.46,"stone"],[.6,"ford"],[.72,"wood"]])b.cross(w,.34,v,k,{});
  b.mt(46,[[.1,.93],[.2,.97],[.3,.95]],{h:1.2});b.mt(44,[[.03,.44],[.06,.56],[.04,.68]],{h:1.1});b.mt(38,[[.39,.95],[.44,.99]],{h:1});b.label("Monte Soprano",.2,.95,"m");
  b.town("Paestum",.5,.43);b.town("Pontecagnano",.22,.44,"Agropoli");b.town("Battipaglia",.42,.62,"Altavilla");b.town("Eboli",.5,.8);b.town("Persano",.2,.74,"Albanella");
  b.wood(30,[[.11,.52],[.14,.6]],{k:"olive"});b.wood(28,[[.25,.58],[.28,.62]],{k:"orch"});b.wood(30,[[.43,.74],[.45,.78]],{k:"olive"});b.scatter(6,14,22,{k:"olive",u0:.12,u1:.5,v0:.42,v1:.9});
  b.hedge([[.18,.56],[.28,.57]]);b.hedge([[.4,.52],[.47,.53]]);}});}
// maps a landing can be fought on: the three above and the old ones with a sea
const ld_maps=()=>[...LDMAPS,...MAPORD.filter(id=>MAPS[id].jg&&["guadalcanal","buna","leyte"].includes(id))];
if(typeof module!=="undefined"&&module.exports)module.exports={LD};
// world war: armies that attack a defended coast from the sea with a battleship fight a landing. T: the battle about to start, A: the attackers, R: the region
// the sea zone an army attacks from: the one it waits in, or the last one it crosses when it comes straight over from another coast. Nothing when it walks in
function ld_from(a,r){if(wSea(a.r))return a.r;if(WD.R[a.r].a.includes(r))return null;const m=a.mv;a.mv=0;const o=wReach(a).get(r);a.mv=m;const z=o&&o.p[o.p.length-2];return z!=null&&wSea(z)?z:null;}
function ld_war(T,A,R,q){if(typeof seaPhone==="function"&&seaPhone())return;const Z=A.map(a=>ld_from(a,R.id)).filter(z=>z!=null);if(!Z.length)return;const bb=WS.ar.filter(s=>s.k==="bb"&&s.n===A[0].n&&Z.includes(s.r)).sort((a,b)=>(b.hp??1)-(a.hp??1))[0];if(!bb)return;
  const own=WMAP[R.n],st=ld_setOf(R.n,R.g);T.size=1;T.map=LD_OWN[R.n]||(own&&ld_maps().includes(own)?own:ld_mapOf(st));T.ld={rg:R.n,...(LD.wallOf[R.n]?{wk:LD.wallOf[R.n]}:{}),att:q.att?"p":"e",set:MAPS[T.map].ld==="pa"||st==="pa"?"pa":st,wid:bb.id,shipHp:bb.hp??1,...(bb.sp?{sp:bb.sp}:{})};}

// how far out of a gun's pit the flash of it is
function gunLen(b){if(typeof m2_nm==="function"&&m2_nm(b)==="nat")return 5.4;if(typeof GSW!=="undefined"&&M2B.has("nat_b")&&RIG.on&&BL[b.k].lk==="atg")return 5.7;return 4;}
