"use strict";
// ---------- World War: how the computer plans ----------
// Every turn a nation (1) looks at each theater of war and at how it is going there, (2) sets objectives out of what it needs: its capital, its own soil,
// oil and ammo it is short of, then the enemy's capitals, (3) spends its money where that buys most strength without running out of oil or ammo,
// (4) picks the best battle, and (5) moves the rest: reserves to places that can still be held, out of places that can't.
// This is the best it knows and Hard gets all of it. On Regular the enemy plays the old, simple planner (wAI in world.js) in part of its turns and spends less well; on Recruit always. The player's allies always plan well.
const WTHN={we:"Western Europe",ea:"the Eastern Front",me:"the Mediterranean and Africa",as:"Asia",pa:"the Pacific",am:"the Americas"};
const wTh=(()=>{const T=WD.R.map(r=>{const x=r.x,y=r.y;if(x>5700||x<100&&y>1500)return"am";if(x>4200&&(y>1150||x>4650))return"pa";if(x>4000&&y>2450)return"pa";if(x>2900&&!(y<1150&&x<3700))return"as";if(y>1250&&!(x>1850&&y<1430)&&x<3100)return y<1290&&x<1100?"we":"me";return x<1480?"we":"ea";});return i=>T[i];})();
// knobs: guard for the capital, how sure an attack has to be, share of money for research and so on
const WAK={guard:1,guard2:0,sure:.56,want:.98,home:1,lose:.62,line:1.5,body:1.7,fear:.35,cover:1};
// steps from every region to the nearest of a set of places, over ground n may enter
function wHops(n,S){const N=WD.R.length,D=new Array(N).fill(1e9);for(const s of S)D[s]=0;for(let g=0;g<18;g++){let ch=0;for(let i=0;i<N;i++)if(WS.own[i]!=="neutral")for(const q of wAdj(i)){if(D[q]>1e8||wShut(n,i,q))continue;const v=D[q]+(wSea(i)||wSea(q)?.6:1);if(v<D[i]-.01){D[i]=v;ch=1;}}if(!ch)break;}return D;}
// strength on each side of every theater, and whether it is being lost: outnumbered there, or ground lost over the last four turns
function wTheaters(t){const o={};for(const k in WTHN)o[k]={us:0,foe:0,inc:0,all:0};for(const a of WS.ar)if(!WSHP[a.k]){const q=o[wTh(a.r)];if(wT(a.n)===t)q.us+=wPow([a],a.k==="def"?1:0);else q.foe+=wPow([a],a.k==="def"?1:0);}
  WD.R.forEach((r,i)=>{const w=WS.own[i];if(NAT[w]){const q=o[wTh(i)];q.all+=r.i;if(wT(w)===t)q.inc+=r.i;}});
  const H=(WS.thh=WS.thh||{})[t]=(WS.thh||{})[t]||{};for(const k in o){const h=H[k]=H[k]||[];if(!h.length||h[h.length-1][0]!==WS.turn){h.push([WS.turn,o[k].inc]);if(h.length>5)h.shift();}else h[h.length-1][1]=o[k].inc;const was=h[0][1],q=o[k];q.ratio=q.us/Math.max(1,q.foe);q.drop=was>0?1-q.inc/was:0;q.lost=q.ratio<.72||q.drop>.22&&q.ratio<1.05;}return o;}
// what this nation is after now, most pressing first: [kind, weight, places]
function wGoals(n,Th,dng){const L=[],cap=WCAP[n],t=wT(n),foeCap=WKEY.filter(k=>wT(k)!==t&&!wPact(n,k)&&!(NAT[WS.own[WCAP[k]]]&&wFoe(WS.own[WCAP[k]],k))),R=WD.R;
  if(WS.own[cap]!==n&&wFoe(WS.own[cap],n))L.push(["free",30,[cap]]);
  const near=(dng.get(cap)||0);if(WS.own[cap]===n&&near>0)L.push(["guard",12,[cap,...R[cap].a.filter(q=>wAt(q,a=>wFoe(a.n,n)).length||wFoe(WS.own[q],n))]]);
  // an ally's capital in enemy hands, or about to be
  for(const k of WORD)if(k!==n&&wT(k)===t){const c=WCAP[k];if(wFoe(WS.own[c],n))L.push(["ally",16,[c]]);}
  for(const q of WRK){const h=wHas(q,n);if(h<40){const P=R.map((r,i)=>i).filter(i=>WRS[q].R[R[i].n]&&!wSea(i)&&(wFoe(WS.own[i],n)||WS.own[i]==="ind"));if(P.length)L.push([q,h<0?11:h<20?7:4,P]);}}
  {const P=R.map((r,i)=>i).filter(i=>R[i].o===n&&wFoe(WS.own[i],n));if(P.length)L.push(["home",6,P]);}
  if(foeCap.length)L.push(["capital",9,foeCap.map(k=>WCAP[k])]);
  return L.sort((a,b)=>b[1]-a[1]);}
function wPlan(n){const Th=wTheaters(wT(n)),cap=WCAP[n],t=wT(n),R=WD.R,N=R.length;
  // where the enemy can strike next turn and with how much; and who stands two moves off, on land
  const dng=new Map(),by=new Map();for(const a of WS.ar)if(wFoe(a.n,n)&&a.k!=="def"&&!WSHP[a.k]&&!(a.n!==WS.n&&wPact(a.n,n))){const m=a.mv;a.mv=0;for(const[q,o]of wReach(a))if(!o.nb){dng.set(q,(dng.get(q)||0)+wPow([a],0,q));}a.mv=m;}
  const G=wGoals(n,Th,dng);
  // which enemy capital this nation goes for: the nearest it can reach, weighed against what stands round it. It sticks to its choice unless another is clearly better
  const foes=WKEY.filter(k=>wT(k)!==t&&!wPact(n,k)&&!(NAT[WS.own[WCAP[k]]]&&wFoe(WS.own[WCAP[k]],k))),mine=WS.ar.filter(a=>a.n===n&&!WSHP[a.k]&&a.k!=="def");let ob=null,obs=1e9;WS.ob=WS.ob||{};
  for(const k of foes){const H=wHops(n,[WCAP[k]]),d=mine.length?mine.reduce((s,a)=>s+Math.min(20,H[a.r])*wPow([a]),0)/Math.max(1,mine.reduce((s,a)=>s+wPow([a]),0)):H[cap],w=wPow(wAt(WCAP[k],a=>wFoe(a.n,n)),1,WCAP[k]),v=d+w/90-(WS.ob[n]===k?1.2:0);if(v<obs){obs=v;ob=[k,H];}}
  if(ob)WS.ob[n]=ob[0];
  return{Th,dng,G,ob:ob&&ob[1],obk:ob&&ob[0],hq:wHops(n,[cap])};}
// how many armies a nation needs to stand along its fronts: a bit more than one for every territory that touches an enemy army
const wLine=n=>{let k=0;for(let i=0;i<WD.R.length;i++)if(!wSea(i)&&(WS.own[i]===n||WS.ar.some(a=>a.r===i&&a.n===n&&a.k!=="def"&&!WSHP[a.k]))&&WD.R[i].a.some(q=>!wSea(q)&&WS.ar.some(a=>a.r===q&&wFoe(a.n,n)&&!WSHP[a.k]&&a.k!=="def")))k++;return WAK.line*k+3;};
// standing on the defensive: a nation that is outnumbered at home stops trading armies for ground. It fills its capital first, holds every approach with one cheap army
// (the enemy fights one battle a turn, so each of them costs him a turn), buys infantry, and hits back only when the odds are good
const WHK={on:"su",r:1.15,guard:1.35,far:.5,sure:.72,cover:2,inf:1.35}; // on: the nations that do it
const wHold=(n,P)=>{const cap=WCAP[n];if(!(WHK.on==="all"||WHK.on.split(",").includes(n))||WS.own[cap]!==n)return 0;const th=P.Th[wTh(cap)];return th.ratio<WHK.r&&WS.ar.some(a=>wFoe(a.n,n)&&!WSHP[a.k]&&a.k!=="def"&&P.hq[a.r]<=4)?1:0;};
function wSpend(n,P){const cap=WCAP[n],S=WS.$;if(!wCapOk(n))return;const want=wLine(n);
  const need=()=>(P.dng.get(cap)||0)*WAK.guard-wPow(wAt(cap,a=>!wFoe(a.n,n)&&!WSHP[a.k]),1,cap);let g=0;
  if(!P.hold&&need()<=0&&!(P.G[0]&&P.G[0][0]==="guard"&&P.Th[wTh(cap)].lost))wAIyard(n);
  while(g++<24&&S[n]>=20){const L=WS.ar.filter(a=>a.n===n&&!WSHP[a.k]),O=[];
    // a price is put on oil and ammo that rises as they run short, so that an army costs what it really costs
    const sh=(k,air,a)=>WRK.reduce((s,q)=>{const u=wUse(q,k,air)-(a?wUse(q,a.k,a.air):0),h=wHas(q,n);return s+(u>0?u*(h-u<10?1.6:h<50?.8:.25):0);},0),nd=need(),org=1+Math.min(.45,.03*WS.tech[n].length);
    for(const k of["inf","mech","arm"])for(const air of[0,1]){const c=wPr(n,k,air);if(c<=S[n]&&wRoom(n,k,air))O.push([(WA[k][2]+(air?16:0))*org/(c+sh(k,air))*(L.length>30?.55:L.length>20?.8:1)*(nd>0?1.6:1)*(L.length<want?WAK.body:1)*(P.hold&&k==="inf"&&!air?WHK.inf:1),()=>wBuy(n,k,air)]);}
    // better arms for armies at the front, first of all in a theater that is in trouble
    if(nd<=0)for(const a of L){if(a.k==="def")continue;const th=P.Th[wTh(a.r)],fr=WD.R[a.r].a.some(q=>wAt(q,b=>wFoe(b.n,n)&&!WSHP[b.k]).length);if(!fr&&L.length<20)continue;for(const k of["mech","arm","air"]){const c=wUpc(a,k),nk=k==="air"?a.k:k,na=k==="air"?1:a.air;if(!c||c>S[n]||!wRoom(n,nk,na,a))continue;const d=(WA[nk][2]+(na?16:0))-(WA[a.k][2]+(a.air?16:0));O.push([d*org/(c+sh(nk,na,a))*(fr?1.12:.85)*(th.lost?1.3:1),()=>wUp(a,k)]);}}
    // research makes every army 3% stronger, so it pays more the bigger the army is
    if(nd<=0&&WS.tech[n].length<15){const T=wTechs(n).map(t=>[wTP(t,n),t]).filter(q=>q[0]<=S[n]).sort((a,b)=>a[0]-b[0])[0];if(T)O.push([.03*wPow(L)/T[0]*.8,()=>{S[n]-=T[0];WS.tech[n].push(T[1]);return 1;}]);}
    if(!O.length)break;O.sort((a,b)=>b[0]-a[0]);const p=O.length>1&&Math.random()<(WS.diff==="normal"&&wFoe(n,WS.n)?.35:.18)?O[1]:O[0];if(!p[1]())break;}}
// ---- what the nations leaned to in the real war ----
// A lean makes a place worth a little more to a nation (WLEAN: places, weight, from and until which turn, 23 is December 1941). It is weighed like everything else: the odds, the losses and the danger still
// decide. wLeanW cuts it down where the enemy is too strong for what stands near, for a few turns after an attack there has failed, and to nothing while the nation has to fight for its own capital
const WLEAN={
 de:[["Stalingrad,Lower Volga,North Caucasus,South Caucasus",4,23,60],["Leningrad,Sevastopol",3,23,48],["Crete",2.5,23,48],["West Egypt,El Alamein,East Egypt,Suez,Tunisia",3,23,42],["Normandy,Central France,Low Countries,German Coast",3.5,24,99,1]],
 it:[["East Libya,West Libya,Sicily,Southern Italy,Northern Italy",3.5,23,99,1],["West Egypt,El Alamein,East Egypt,Suez",4,23,48],["Tunisia,Greece,Albania",2.5,23,60]],
 jp:[["Philippines,Malaya,Sumatra,Java,Borneo,Celebes",5,23,48],["Burma,Southern China,Eastern China,Siam",3.5,23,60],["New Guinea,Solomon Islands",2,23,40],["Iwo Jima,Okinawa,Formosa,Mariana Islands",3,40,99,1]],
 su:[["Leningrad,Stalingrad,North Caucasus,South Caucasus",4,23,99,1],["West Moscow,East Moscow,Northwest Russia,East Ukraine,South Ukraine",3,30,99],["East Poland,West Poland,Romania",2.5,42,99]],
 uk:[["Gibraltar,Suez,East Egypt,El Alamein,West Egypt,India,London",4,23,99,1],["East Libya,West Libya,Tunisia",4,23,99],["Sicily",4,30,99,0,"africa"],["Crete",2.5,23,99,1],["Southern Italy,Rome",4,30,99,0,"sicily"],["Burma,Malaya",2.5,34,99],["Normandy",5,42,99,0,"africa"],["Low Countries,Central France",4,42,99,0,"normandy"]],
 us:[["Hawaii,Midway,Philippines",3,23,99,1],["Solomon Islands,Gilbert Islands",3.5,28,99],["Marshall Islands,Caroline Islands,Mariana Islands",3.5,30,99,0,"gilbert"],["Philippines,Iwo Jima,Okinawa",4,34,99,0,"marianas"],["Morocco,Algeria,Tunisia",3.5,30,99],["Sicily",3.5,30,99,0,"africa"],["Southern Italy,Rome",3.5,30,99,0,"sicily"],["Normandy",5,42,99,0,"africa"],["South France,Central France",4,42,99,0,"normandy"]]};
// one step after the other: Sicily once North Africa is won, the mainland of Italy after Sicily, Normandy after Africa too, France after Normandy, and in the Pacific island by island
const WSTEP={africa:"East Libya,West Libya,Tunisia,West Egypt,El Alamein,East Egypt,Suez",sicily:"Sicily",normandy:"Normandy",gilbert:"Gilbert Islands,Solomon Islands",marianas:"Mariana Islands"},wDone=(k,n)=>!k||WSTEP[k].split(",").every(q=>!wFoe(WS.own[wR(q)],n));
// Germany's three army groups in the east each keep to their own direction through 1942, unless theirs has nothing left to fight or Berlin calls. Japan and the Soviet Union keep their pact until Moscow or Berlin has fallen, or one of them breaks it (WS.np)
const WSEC={N:"Finland,Baltic States,Northwest Russia,Leningrad,Archangel",C:"East Poland,Belarus,West Moscow,East Moscow,Moscow,Ural Mountains",S:"Romania,Hungary,West Ukraine,South Ukraine,East Ukraine,Sevastopol,Lower Volga,Stalingrad,North Caucasus,South Caucasus,Kazakhstan"},WSEI={},WSEL={};for(const k in WSEC){WSEL[k]=WSEC[k].split(",").map(wR);for(const i of WSEL[k])WSEI[i]=k;}
const wPact=(a,b)=>(a==="jp"&&b==="su"||a==="su"&&b==="jp")&&!WS.np&&!(WS.own[WCAP.su]!=="su"&&wFoe(WS.own[WCAP.su],"su"))&&!wFoe(WS.own[WCAP.de],"de");
const wLean=(n,a,q)=>{if(n!=="de"||WS.turn>=36)return true;const x=WSEI[a.r],y=WSEI[q];if(!x||!y||x===y||(NAT[WS.own[WCAP.de]]&&wFoe(WS.own[WCAP.de],"de")))return true;
  return !WSEL[x].some(i=>wFoe(WS.own[i],"de")||wAt(i,b=>wFoe(b.n,"de")&&!WSHP[b.k]).length);};
const WLEANK=.7; // how strongly the leans pull, all of them together
const wLeanG=(n,P)=>{const out=[];if(P.hold||WS.own[WCAP[n]]!==n)return out;const T=WS.turn,mine=WS.ar.filter(a=>a.n===n&&a.k!=="def"&&!WSHP[a.k]);
  for(const[L,w,from,to,keep,step]of WLEAN[n]||[]){if(T<from||T>to||!wDone(step,n))continue;for(const nm of L.split(",")){const i=wR(nm);if(i<0)continue;const o=WS.own[i],foe=wFoe(o,n)||o==="ind";
    if(keep){if(o===n&&(P.dng.get(i)||0)>0)out.push([i,w*WLEANK]);else if(foe&&WD.R[i].o===n)out.push([i,w*WLEANK]);continue;}
    if(!foe||NAT[o]&&wPact(n,o))continue;
    // is it worth it? What we have within reach against what holds the place, and whether it has just cost us a battle
    const d=wPow(wAt(i,a=>wFoe(a.n,n)&&!WSHP[a.k]),1,i),H=wHops(n,[i]);let us=0;for(const a of mine)if(H[a.r]<=3.2)us+=wPow([a]);
    let k=d?Math.max(0,Math.min(1,us/(d*1.25)-.25)):us>0||mine.some(a=>H[a.r]<9)?1:0;const f=(WS.lf||{})[n+i];if(f!=null&&T-f<5)k*=.25;if(P.Th[wTh(i)].lost)k*=.5;if(k>.1)out.push([i,w*k*WLEANK]);}}
  return out;};
let WAIN=null; // the nation the computer is planning for: it never attacks across the pact, whichever way it plans
{const r0=wReach;wReach=a=>{const m=r0(a);if(WAIN===a.n&&(a.n==="jp"||a.n==="su"))for(const[q,o]of m){const f=wSea(q)?null:WS.own[q];if(f&&NAT[f]&&wPact(a.n,f)||o.hos&&wAt(q,b=>wPact(a.n,b.n)).length&&!wAt(q,b=>wFoe(b.n,a.n)&&!wPact(a.n,b.n)).length)m.delete(q);}return m;};
 const w0=wResult;wResult=(A,D,r,win)=>{const n=A[0].n;for(const d of D)for(const a of A)if((a.n==="jp"&&d.n==="su"||a.n==="su"&&d.n==="jp")&&!WS.np){WS.np=1;wLog("The pact between Japan and the Soviet Union is broken",r);}if(!win)(WS.lf=WS.lf||{})[n+r]=WS.turn;return w0(A,D,r,win);};
 const t0=wTake;wTake=(i,n)=>{const o=WS.own[i];if(!WS.np&&wPact(n,o)){WS.np=1;wLog("The pact between Japan and the Soviet Union is broken",i);}return t0(i,n);};}
function wAI2(n){
  for(let i=0;i<1&&wShort(n)&&wOrg(n)<.8;i++){const q=WRK.slice().sort((a,b)=>wHas(a,n)-wHas(b,n))[0],L=WS.ar.filter(a=>a.n===n&&a.k!=="def"&&!WSHP[a.k]&&wUse(q,a.k,a.air)).sort((a,b)=>wPow([a])/wUse(q,a.k,a.air)-wPow([b])/wUse(q,b.k,b.air));if(L.length<4)break;wKill(L[0]);wLog(NAT[n].n+" disbands an army for want of "+q,L[0].r);}
  const P=wPlan(n),R=WD.R,t=wT(n),cap=WCAP[n],dng=P.dng,D=wDist(n),goal=new Map();P.hold=wHold(n,P);wSpend(n,P);
  for(const[k,w,L]of P.G)for(const r of L)goal.set(r,(goal.get(r)||0)+w*(k==="oil"||k==="ammo"?.5+(WRS[k].R[R[r].n]||0)/50:1));
  for(const[i,w]of wLeanG(n,P))goal.set(i,(goal.get(i)||0)+w);
  const free=WS.ar.filter(a=>a.n===n&&a.k!=="def"&&!a.mv),army=free.filter(a=>!WSHP[a.k]);
  // tell the player what his friends are up to, when it changes
  {const g=P.G[0]&&P.G[0][0],M=WS.gm=WS.gm||{};if(g&&M[n]!==g){if(n!==WS.n&&t===wT(WS.n)&&M[n]&&g!=="capital"){const x={free:"wants its capital back above all",guard:"pulls armies back to defend "+R[cap].c[0],ally:"sends help to an ally whose capital has fallen",oil:"goes after oil",ammo:"goes after ammunition",home:"sets out to win back its own soil"}[g];if(x)wLog(NAT[n].n+" "+x);}M[n]=g;}}
  // ---- the capital first: enough stays or comes home to stand what can hit it next turn, and part of what stands one move further off
  const stay=new Set();if(WS.own[cap]===n){let far=0;for(const q of R[cap].a)for(const z of R[q].a)if(z!==cap&&!wSea(z)&&!R[cap].a.includes(z))far+=0;for(const a of WS.ar)if(wFoe(a.n,n)&&a.k!=="def"&&!WSHP[a.k]&&P.hq[a.r]<=3.2&&P.hq[a.r]>1.3)far+=wPow([a]);
    // in the fog the Axis keeps a standing guard at its capitals (this also keeps the war near 40 to 60)
    let need=Math.max(WS.fog&&t==='Axis'?55:0,(dng.get(cap)||0)*(P.hold?WHK.guard:WAK.guard)+far*(P.hold?WHK.far:WAK.guard2))-wPow(wAt(cap,a=>a.k==="def"||a.n!==n&&!wFoe(a.n,n)&&!WSHP[a.k]),1,cap);
    for(const a of army.filter(a=>a.r===cap).sort((a,b)=>wPow([b])-wPow([a]))){if(need<=0)break;stay.add(a.id);need-=wPow([a],1);}
    if(need>0&&((dng.get(cap)||0)>0||P.hold))for(const a of army.filter(a=>a.r!==cap).sort((a,b)=>wPow([b])-wPow([a]))){if(need<=0)break;const o=wReach(a).get(cap);if(!o||o.hos)continue;stay.add(a.id);wEnter([a],cap);need-=wPow([a],1);}}
  // ---- the battle of the turn
  const val=r=>{let v=wSea(r)?1.5+1.6*Math.min(4,WS.ar.filter(a=>a.r===r&&!WSHP[a.k]&&wFoe(a.n,n)).length)/* transports to sink */:wVal(r,n)+1.5+(R[r].o===n?4:wT(R[r].o)===t?2.5:0);v+=goal.get(r)||0;if(WORD.some(k=>WCAP[k]===r))v+=24;const th=P.Th[wTh(r)];
      // beating the armies that press on the capital, or on a front that is giving way
      if(R[cap].a.includes(r))v+=8;if(th.lost)v+=2;if(P.ob&&!wSea(r))v+=Math.max(0,5-P.ob[r])*1.1;return v;};
  let B=null,bs=0;const T=new Map();for(const a of free)if(!stay.has(a.id)&&!a.mv)for(const[q,o]of wReach(a))if(o.hos&&!o.nb&&wLean(n,a,q)){if(!T.has(q))T.set(q,[]);T.get(q).push(a);}
  for(const[q,L]of T){const D0=wDef(q,n);if(!D0.length)continue;L.sort((a,b)=>wPow([b],0,q)-wPow([a],0,q));const big=val(q)>18;let A=[],p=0;for(const a of L){A.push(a);p=wOdds(A,D0,q);if(p>(big?.95:WAK.want))break;}
    // friends next to the place who have not moved lend a hand
    if(p<(big?.93:.8)){const J=wHelp(A,q,D0);if(J.length){A=[...A,...J];p=wOdds(A,D0,q);}}
    if(wSea(q)){const s=A.filter(wShp);if(!s.length)continue;}
    const foe=wPow(D0,1,q),lose=5+wPow([wWeak(A)])*.12,hold=wSea(q)?1:1/(1+Math.pow((dng.get(q)||0)/Math.max(1,wPow(A,1,q)),2)),v=val(q)*p*(.65+.35*hold)+foe*.03*p-lose*(1-p)*1.3;if(p>(big?.4:P.hold?WHK.sure:WAK.sure)&&v>bs){bs=v;B={A,D:D0,r:q,p};}}
  const used=new Set(B?B.A.map(a=>a.id):[]);
  // the way armies and fleets are pulled: towards the front, the nation's objective and its goals
  const W=wHops(n,[...goal.keys()].length?[...goal.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6).map(q=>q[0]):[cap]),pull=D.map((d,i)=>Math.min(30,d)*.4+Math.min(30,P.ob?P.ob[i]:d)*.38+Math.min(30,W[i])*.3);
  wAIsea(n,used,pull);
  // ---- places nobody holds are simply taken, by the weakest army that can, what is needed most first
  for(const a of army.slice().sort((a,b)=>wPow([a])-wPow([b]))){if(used.has(a.id)||stay.has(a.id)||a.mv)continue;const L=[...wReach(a)].filter(([q,o])=>!o.hos&&!wSea(q)&&wLean(n,a,q)&&(WS.own[q]==="ind"||wFoe(WS.own[q],n))&&!wAt(q,b=>b.n===n).length).map(([q])=>[q,wVal(q,n)*1.2+(goal.get(q)||0)+(wFoe(WS.own[q],n)?4:0)-Math.min(8,(dng.get(q)||0)/14)*(a.k==="inf"&&!a.air?.5:1)]).sort((x,y)=>y[1]-x[1]);
    if(L.length&&L[0][1]>1.5){const q=L[0][0];wEnter([a],q);used.add(a.id);if(wFoe(WS.own[q],n))wTake(q,n);if(WS.over)return null;}}
  // ---- the rest: hold what can be held, leave what can't, close up to the objective
  const here=new Map(),pw=r=>{if(!here.has(r))here.set(r,wPow(wAt(r,a=>!wFoe(a.n,n)&&!WSHP[a.k]),1,r));return here.get(r);};
  // an enemy fights one battle a turn but may walk into every empty place, so each threatened region keeps at least one army, the weakest that can be spared
  const alone=a=>{const r=a.r;return!wSea(r)&&(dng.get(r)||0)>0&&wT(WS.own[r])===t&&!WS.ar.some(b=>b!==a&&b.r===r&&!wFoe(b.n,n)&&!WSHP[b.k]);},cov=r=>(wVal(r,n)+3+(goal.get(r)||0)*.3)*WAK.cover*(P.hold?WHK.cover:1);
  {const L=[];for(const[q]of dng)if(!wSea(q)&&WS.own[q]===n&&!wAt(q,b=>!wFoe(b.n,n)&&!WSHP[b.k]).length)L.push([cov(q),q]);L.sort((a,b)=>b[0]-a[0]);
    for(const[,q]of L){const a=army.filter(a=>!used.has(a.id)&&!stay.has(a.id)&&!a.mv&&!alone(a)).sort((a,b)=>wPow([a])-wPow([b])).find(a=>{const o=wReach(a).get(q);return o&&!o.hos;});if(a){wEnter([a],q);used.add(a.id);}}}
  const homeBad=P.hold||P.Th[wTh(cap)].lost&&(dng.get(cap)||0)>0;
  for(const a of army.sort((a,b)=>wPow([b])-wPow([a]))){if(used.has(a.id)||stay.has(a.id)||a.mv)continue;const me=wPow([a],1),opt=[a.r,...[...wReach(a)].filter(([q,o])=>!o.hos&&wLean(n,a,q)).map(([q])=>q)];let b=a.r,bv=-1e9;
    for(const q of opt){const d=dng.get(q)||0,sea=wSea(q),own=pw(q)-(q===a.r?me:0),F=own+me,s=d&&!sea?1/(1+Math.pow(d/Math.max(1,F),2.6)):1,s0=d&&!sea&&own>0?1/(1+Math.pow(d/own,2.6)):0,th=P.Th[wTh(q)];
      let v=-pull[q]*1.15-(1-s)*(6+me*.09)*WAK.fear+(q===a.r&&alone(a)?cov(q):0)+Math.random()*.25;
      if(!sea){const w=WS.own[q]===n||WS.own[q]&&wT(WS.own[q])===t?wVal(q,n)+2:0;if(d)v+=(s-s0)*(w*.9+4)*(th.lost?1.35:1);if(s<1-WAK.lose&&q===a.r)v-=2;}else v-=.1;
      // home when the capital's own theater is going badly
      if(homeBad)v-=Math.min(12,P.hq[q])*WAK.home;
      if(v>bv){bv=v;b=q;}}
    if(b!==a.r){const o=a.r;wEnter([a],b);here.delete(o);here.delete(b);}}
  return B;}
const WSK={easy:1,normal:.4,hard:0},WID={easy:.45,normal:.18,hard:0}; // share of the turns planned simply, and of those in which the enemy hesitates and calls its attack off
{const w0=wAI,pl=n=>wFoe(n,WS.n)&&Math.random()<(WSK[WS.diff]??0)||WS.old&&WS.old.includes(wT(n))?w0(n):wAI2(n);wAI=n=>{WAIN=n;let B;try{B=pl(n);}finally{WAIN=null;}return B&&wFoe(n,WS.n)&&Math.random()<(WID[WS.diff]??0)?null:B;};}
