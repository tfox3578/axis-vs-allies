"use strict";
// ---------- the navies of the world war. Ships are pieces like the armies (WS.ar), but they live in the sea zones ----------
// name, price, strength (settled at once), oil, ammo, room for armies, turns to build, model
const WSHP={bb:{n:"Battleship",p:80,s:34,oil:30,ammo:30,cap:2,t:3,m:"battleship",sink:.75},cv:{n:"Carrier",p:80,s:32,oil:30,ammo:20,cap:2,t:3,m:"carrier",sink:.95},ca:{n:"Cruiser",p:40,s:16,oil:15,ammo:15,cap:1,t:2,m:"cruiser",sink:1.05},dd:{n:"Destroyer",p:20,s:8,oil:5,ammo:5,cap:1,t:1,m:"destroyer",sink:1.25}},
 WSHK=["bb","cv","ca","dd"],wShp=a=>!!WSHP[a.k],WSAIL=2,
 // shipping lanes: whoever holds one of these with a ship earns 3 a turn from it
 WLANE=3,WLN=["North Atlantic","Western Approaches","Caribbean Sea","Gulf of Guinea","Western Mediterranean","Eastern Mediterranean","Arabian Sea","Bay of Bengal","South China Sea","East China Sea","Philippine Sea","Coral Sea"],
 WFLT={us:"American East Coast:bb,dd,dd;Hawaii:bb,cv,ca,dd",uk:"English Channel:bb,dd;Coast of Portugal:cv,dd;Eastern Mediterranean:bb;Andaman Sea:ca,dd",jp:"Coast of Japan:cv,cv,dd;East China Sea:bb,ca,dd;Philippine Sea:dd",it:"Central Mediterranean:bb,ca,dd,dd;Adriatic Sea:ca,dd",de:"Baltic Sea:bb,ca,dd",su:"Black Sea:bb,dd;Barents Sea:dd"};
// damage stays on a ship between battles (a.hp, 1 is whole). A third of her is repaired every turn, so the worst is mended in three.
// The crew mends light damage (less than 30%) anywhere. Anything worse needs a zone beside a naval base of her side
const wHp=a=>a.hp??1,WMEND=1/3,wHurt=(a,d)=>{a.hp=Math.max(.05,Math.round((wHp(a)-d)*100)/100);},
 WLIGHT=.7,wPort=(z,n)=>WD.R[z].a.some(i=>WNB[WD.R[i].n]&&NAT[WS.own[i]]&&!wFoe(WS.own[i],n)),
 wMend=n=>{for(const a of WS.ar){if(a.n===n&&a.hp!=null&&(a.hp>WLIGHT||wPort(a.r,n))){a.hp=Math.min(1,a.hp+WMEND+.005);if(a.hp>=.99)delete a.hp;}if(a.n===n&&a.dm&&typeof sd_dock==="function"){const b=wPort(a.r,n);sd_dock(a.dm,{hp:a.hp??1,base:b?1:0});if(b&&a.hp==null)delete a.dm;}}};
const wShips=(z,f)=>WS.ar.filter(a=>a.r===z&&WSHP[a.k]&&(!f||f(a))),
 // who a fight is about in a place: ships at sea, armies on land
 wDef=(r,n)=>WS.ar.filter(a=>a.r===r&&wFoe(a.n,n)&&(!wSea(r)||WSHP[a.k])),
 wCargo=(z,n)=>WS.ar.filter(a=>a.r===z&&a.n===n&&!WSHP[a.k]),// every army at sea has a troop transport of its own (free). They need a warship of their nation with them: one is enough for any number
 wCapy=L=>L.some(a=>WSHP[a.k])?99:0,
 wFree=(z,n)=>wCapy(wShips(z,a=>a.n===n))-wCargo(z,n).length,
 // may armies of n cross this zone? A ship of their side is there and none of the enemy's
 wHeld=(z,n)=>{let ok=0;for(const a of WS.ar)if(a.r===z&&WSHP[a.k]){if(wFoe(a.n,n))return false;ok=1;}return!!ok;},
 wShUse=(q,n)=>WS.ar.reduce((t,a)=>t+(a.n===n&&WSHP[a.k]?WSHP[a.k][q]:0),0),
 wLaneOf=z=>{if(!WLN.includes(WD.R[z].n))return null;const m={};for(const a of wShips(z))m[a.n]=(m[a.n]||0)+WSHP[a.k].s;const k=Object.keys(m).sort((a,b)=>m[b]-m[a]);return k.length&&!k.some(q=>wFoe(q,k[0]))?k[0]:null;},
 wLanes=n=>WLN.filter(z=>wLaneOf(wR(z))===n).length,
 wBases=n=>Object.keys(WNB).map(wR).filter(i=>WS.own[i]===n);
function wFleets(){if(wNav())for(const n0 in WFLT)for(const q of WFLT[n0].split(";")){const n=wNa(n0),[r,L]=q.split(":");let i=wR(r);if(!wSea(i))i=WD.R[i].a.find(wSea);if(!WS.own.some(o=>o===n))continue;const z=wShips(i,a=>wFoe(a.n,n)).length?null:i;if(z!=null)for(const k of L.split(","))wArmy(n,z,k,0);}WS.nv=1;WS.bq=[];}
// the transports that go along when these ships leave: all of them, unless a warship of their nation stays behind to guard them
function wWith(L){const S=L.filter(wShp);if(!S.length)return L;const out=[...L];for(const z of new Set(S.map(a=>a.r)))for(const n of new Set(S.filter(a=>a.r===z).map(a=>a.n)))if(!wShips(z,a=>a.n===n&&!L.includes(a)).length)out.push(...wCargo(z,n).filter(a=>!out.includes(a)));return out;}
// the transports that are in a battle at sea: those that sail with the attackers, and all that lie with the defenders
const wTps=(L,z)=>{if(z==null)return wWith(L).filter(a=>!WSHP[a.k]&&wSea(a.r));const N=new Set(L.map(a=>a.n));return WS.ar.filter(a=>a.r===z&&!WSHP[a.k]&&N.has(a.n));},
 WTPV=5; /* what the guns of one transport add, in money of warships */
// armies in the water without a ship are lost
function wDrown(z){if(!wSea(z))return 0;let k=0;for(const n of new Set(WS.ar.filter(a=>a.r===z).map(a=>a.n))){const C=wCargo(z,n).sort((a,b)=>wPow([a])-wPow([b]));let o=C.length-wCapy(wShips(z,a=>a.n===n));while(o-->0){wKill(C.shift());k++;}}return k;}
const wFallTo=(z,n)=>WD.R[z].a.filter(q=>wSea(q)&&!wShut(n,z,q)&&!wShips(q,a=>wFoe(a.n,n)).length).sort((a,b)=>wShips(b,s=>s.n===n).length-wShips(a,s=>s.n===n).length||WD.R[b].a.filter(i=>WS.own[i]===n).length-WD.R[a].a.filter(i=>WS.own[i]===n).length)[0];
// a fleet leaves for the nearest free zone. Surrounded, it is lost with everything aboard. Returns true when it got away
function wRetreat(L,z){let ok=true;for(const n of new Set(L.map(a=>a.n))){const S=L.filter(a=>a.n===n&&WS.ar.includes(a)),to=wFallTo(z,n);if(!S.length)continue;if(to==null){ok=false;for(const a of S)wKill(a);}else for(const a of wWith(S)){WW.trail.set(a.id,[to]);a.r=to;a.mv=1;}}wDrown(z);return ok;}
// The chance to win at sea, fitted to some 500 fought battles: what money's worth of one type does against another (carriers beat battleships, battleships beat cruisers, cruisers beat destroyers,
// destroyers hold their own against big ships), what a special ship is worth, and a little extra for every further type in a fleet
const WSMU={bb:{bb:1,cv:.79,ca:1.26,dd:1.07},cv:{bb:1.27,cv:1,ca:1.05,dd:.97},ca:{bb:.8,cv:.95,ca:1,dd:1.24},dd:{bb:.93,cv:1.03,ca:.8,dd:1}},WSSP={bb:1.78,cv:1.66,ca:2.14,dd:1};
function wSeaVal(A,B){const w=a=>WSHP[a.k].p*(a.sp?WSSP[a.k]:1)*(.3+.7*wHp(a))*wOrg(a.n)*(wVT(a.n)&&B.some(b=>b.k==="cv")?1.05:1),S=L=>{const o={};for(const a of L)if(WSHP[a.k])o[a.k]=(o[a.k]||0)+w(a);return o;},a=S(A),b=S(B),tb=Object.values(b).reduce((x,y)=>x+y,0)||1;let v=0;for(const i in a)for(const j in b)v+=a[i]*b[j]/tb*WSMU[i][j];return v*(1+.057*(Object.keys(a).length-1));}
const wSeaOdds=(A,D)=>{const a=wSeaVal(A,D)+WTPV*wTps(A).length,d=wSeaVal(D,A)+(D.length?WTPV*wTps(D,D[0].r).length:0);return a<=0?0:d<=0?1:Math.min(.98,Math.max(.02,1/(1+Math.pow(d/a,4.2))));};
// a battle at sea settled at once. Every ship is hit or not by itself, and what is sunk is gone
function wSeaRes(A,D,z,win){const TA=wTps(A),TD=wTps(D,z),tl=[0,0];A=A.filter(wShp);D=D.filter(wShp);const pa=wSeaVal(A,D),pd=wSeaVal(D,A),nm=WD.R[z].n,an=A[0].n,dn=D[0].n,W=win?A:D,L=win?D:A,k=Math.min(1,(win?pd/Math.max(1,pa):pa/Math.max(1,pd))),sunk=[0,0],from=new Set(A.map(a=>a.r));
  const roll=(S,p,j)=>{for(const a of S.slice())if(Math.random()<p*WSHP[a.k].sink*(1.7-.7*wHp(a))){sunk[j]++;if(a.sp)wPrize(a,(S===A?D:A)[0].n);wKill(a);}else wHurt(a,(j?.3+Math.random()*.4:(.08+Math.random()*.42)*Math.pow(k,.8)));};roll(L,.62,1);roll(W,.42*Math.pow(k,1.2),0);
  // transports: slow and thin, but behind the warships
  const tr=(T,p,j)=>{for(const a of T)if(Math.random()<p){tl[j]++;wKill(a);}};tr(win?TD:TA,.4,1);tr(win?TA:TD,.14*k,0);const lv=T=>T.filter(a=>WS.ar.includes(a)).length,w0=[lv(win?TA:TD),lv(win?TD:TA)];
  const Lv=L.filter(a=>WS.ar.includes(a)),Wv=W.filter(a=>WS.ar.includes(a));let out=0;
  if(win){if(Lv.length&&!wRetreat(Lv,z)){out=1;sunk[1]+=Lv.length;}wDrown(z);if(Wv.length)wEnter([...Wv,...TA.filter(a=>WS.ar.includes(a))],z);}else for(const a of Lv)a.mv=1;
  for(const f of from)wDrown(f);wDrown(z);tl[0]+=w0[0]-lv(win?TA:TD);tl[1]+=w0[1]-lv(win?TD:TA);
  const tt=(n,c)=>c?NAT[n].n+" loses "+c+(c>1?" armies with their transports":" army with its transport"):"",s=(n,c)=>c?NAT[n].n+" loses "+c+" ship"+(c>1?"s":""):"";
  wLog((win?NAT[an].n+" wins the battle in the "+nm:NAT[dn].n+" holds the "+nm+" against "+NAT[an].n)+". "+([s(win?an:dn,sunk[0]),s(win?dn:an,sunk[1]),tt(win?an:dn,tl[0]),tt(win?dn:an,tl[1])].filter(Boolean).join(", ")||"No ship is lost")+(out?", surrounded with nowhere to go":""),z);WS.bat=1;WS.un=[];return{w:sunk[0],l:sunk[1],out};}
// ---------- shipyards: paid at once, ready after some turns, in the waters off the base that built her ----------
const wShCost=(k,sp)=>sp?WSPP[k]:WSHP[k].p;
// special ships: named, one of each per war (WS.sp notes those laid down), three turns to build, never replaced once sunk. Whoever sinks one gets a reward
const WSPP={bb:120,cv:120,ca:70},WSPT=3,WSPB={bb:40,cv:40,ca:25},WSPL={us:[["cv","enterprise"],["bb","iowa"]],uk:[["bb","warspite"],["cv","illustrious"]],su:[["bb","oktyabr"]],de:[["bb","bismarck"],["ca","eugen"]],jp:[["bb","yamato"],["cv","akagi"]],it:[["bb","veneto"],["ca","zara"]]},
 wSpN=sp=>typeof SPC!=="undefined"&&SPC.ships[sp]?SPC.ships[sp].name:sp[0].toUpperCase()+sp.slice(1),wShN=a=>a.sp?wSpN(a.sp):WSHP[a.k].n.toLowerCase(),
 wPrize=(a,n)=>{if(!a.sp)return;WS.$[n]+=WSPB[a.k];wLog(NAT[n].n+" sinks the "+wSpN(a.sp)+" and gains "+WSPB[a.k]+" money",a.r);};
function wOrder(n,k,base,sp){if(sp&&(WS.sp=WS.sp||{})[sp]||WS.$[n]<wShCost(k,sp)||WS.own[base]!==n||!WNB[WD.R[base].n]||wShort(n))return false;WS.$[n]-=wShCost(k,sp);if(sp)WS.sp[sp]=1;(WS.bq=WS.bq||[]).push({n,k,r:base,t:WS.turn+(sp?WSPT:WSHP[k].t),...(sp?{sp}:{})});return true;}
const wDock=(b,n)=>WD.R[b].a.filter(q=>wSea(q)&&!wShips(q,a=>wFoe(a.n,n)).length).sort((x,y)=>wShips(y,a=>a.n===n).length-wShips(x,a=>a.n===n).length)[0];
function wLaunch(n){wMend(n);const Q=WS.bq=WS.bq||[];for(const q of Q.slice()){if(q.n!==n)continue;if(WS.own[q.r]!==n){Q.splice(Q.indexOf(q),1);wLog((q.sp?"The "+wSpN(q.sp):"A "+WSHP[q.k].n.toLowerCase())+" that "+NAT[n].n+" was building is lost with "+WD.R[q.r].n,q.r);}else if(q.t<=WS.turn){const z=wDock(q.r,n);if(z==null)continue;Q.splice(Q.indexOf(q),1);const a=wArmy(n,z,q.k,0);a.nw=WS.turn;if(q.sp)a.sp=q.sp;wLog(NAT[n].n+" launches "+(q.sp?"the "+wSpN(q.sp):"a "+WSHP[q.k].n.toLowerCase())+" at "+WNB[WD.R[q.r].n][0],z);}}}
// ---------- the computer's navy ----------
const WNSH={us:.4,uk:.4,jp:.42,it:.25,de:.16,su:.06};
function wAIyard(n){if(!wNav())return;if(!wVT(n)&&!wShort(n)&&WS.$[n]>=wVTP(n)&&WS.ar.filter(a=>a.n===n&&WSHP[a.k]).length>2&&Math.random()<(n==="us"?.14:n==="uk"?.05:.02)){WS.$[n]-=wVTP(n);(WS.vt=WS.vt||{})[n]=1;}
  const B=wBases(n).filter(b=>wDock(b,n)!=null);if(!B.length||wShort(n))return;const own=WS.ar.filter(a=>a.n===n&&WSHP[a.k]).length+(WS.bq||[]).filter(q=>q.n===n).length;if(own>16||Math.random()>WNSH[n]*(own<3?1.7:1))return;
  const r=Math.random(),k=r<.42||own<2?"dd":r<.64?"ca":r<.82?"cv":"bb",O=["oil","ammo"].every(q=>wShUse(q,n)+WSHP[k][q]<=wFleet(n)||wHas(q,n)>60);if(!O)return;
  // now and then a special ship instead of an ordinary one of her type
  {const s=(WSPL[n]||[]).find(q=>q[0]===k&&!(WS.sp||{})[q[1]]);if(s&&WS.$[n]>=wShCost(k,s[1])&&Math.random()<.6&&wOrder(n,k,B[Math.random()*B.length|0],s[1]))return;}
  // a big ship is saved up for
  if(WS.$[n]<wShCost(k)){if(WS.$[n]>=20&&Math.random()<.5)wOrder(n,"dd",B[Math.random()*B.length|0]);return;}wOrder(n,k,B[Math.random()*B.length|0]);}
// where the fleets go once the battle of the turn is chosen: with armies aboard towards the enemy's coast, else to where armies wait for a crossing, to the lanes, and home when the capital is in danger
function wAIsea(n,used,D){if(!wNav())return;const Z=new Map();for(const a of WS.ar)if(a.n===n&&WSHP[a.k]&&!a.mv&&!used.has(a.id)){if(!Z.has(a.r))Z.set(a.r,[]);Z.get(a.r).push(a);}
  const need=new Map(),cap=WCAP[n];for(const a of WS.ar)if(a.n===n&&!WSHP[a.k]&&a.k!=="def"&&!wSea(a.r))for(const q of WD.R[a.r].a)if(wSea(q)&&D[q]<D[a.r]-.05)need.set(q,(need.get(q)||0)+1);
  for(const[z,F]of Z){const c=wCargo(z,n).length,split=!c&&F.length>3&&Math.random()<.35?[F.slice(0,F.length>>1),F.slice(F.length>>1)]:[F];
    for(const S of split){const me=wPow(S,1),opt=[[z,null],...[...wReach(S.reduce((a,b)=>a))].filter(([,o])=>!o.hos)].map(([q])=>q);let b=z,bs=-1e9;for(const q of opt){const foe=WD.R[q].a.concat(...WD.R[q].a.filter(wSea).map(i=>WD.R[i].a)).filter((v,i,A)=>wSea(v)&&A.indexOf(v)===i).reduce((t,i)=>t+wPow(wShips(i,a=>wFoe(a.n,n)),0),0),fr=wPow(wShips(q,a=>!wFoe(a.n,n)&&!S.includes(a)),1);
        let v=-Math.max(0,foe*.75-me-fr)*(c?.14:.09)+Math.random()*.6;/* transports are kept out of harm's way */if(c)v+=-D[q]*3.2+(WD.R[q].a.some(i=>!wSea(i)&&(wFoe(WS.own[i],n)||WS.own[i]==="ind"))?1.4:0);else v+=Math.min(3,Math.max(0,(need.get(q)||0)-Math.max(0,wFree(q,n)-(q===z?wCapy(S):0))))*1.5-Math.min(9,D[q])*.12;
        if(WLN.includes(WD.R[q].n)&&!wShips(q,a=>!wFoe(a.n,n)&&!S.includes(a)).length)v+=c?.5:1.7;if(WD.R[cap].a.includes(q)&&foe>0)v+=1.6;if(S.some(a=>wHp(a)<=WLIGHT))v+=wPort(q,n)?3.2:WD.R[q].a.some(i=>wSea(i)&&wPort(i,n))?1.2:0;if(v>bs){bs=v;b=q;}}
      if(b!==z)wEnter(S,b);}}}
