// The computer player's staff work: what to build, in which order and where. How its army moves and fights is in sim.js (aiArmy).
// It follows what good players of the original wrote down: a first Infantry HQ, recon to take towns at once, more division HQs before
// support buildings, never into the red on ammo or oil, supply depots by the dozen, and up the ladder from infantry to mechanized to armor.
// b: a building, r: regiments of a kind, t: research. The number is how many it wants to have.
// every nation has several ways to fight. A general usually picks the one that suits him, now and then another. d: paratroopers are dropped from the air
const STRAT={
 us:[
  {n:"Mechanized drive",g:[1],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 r:inf:5 t:garand b:mech:1 b:motor:1 r:ath:2 t:mechprod b:inf:3 r:inf:6 r:ath:4 b:mech:2 r:ath:6 t:reliab t:mguns b:artb:1 r:arh:2 b:arm:1 t:gyro r:mt:2 r:art:1 b:mech:3 b:arm:2 t:heavy r:hvy:3 b:engb:1 b:air:1 t:longr"},
  {n:"Paratroopers",g:[0],d:1,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 r:inf:5 t:garand b:motor:1 b:mech:1 r:ath:3 b:abn:1 r:abn:2 b:artb:1 r:habn:2 r:ath:4 b:engb:1 b:air:1 b:mech:2 r:ath:6 r:habn:3 t:payload b:arm:1 r:mt:3 b:abn:2 r:habn:5 t:napalm b:air:2"},
  {n:"Marine landing",g:[2],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 r:inf:3 t:marines r:mar:3 b:inf:3 r:mar:5 t:garand b:motor:1 b:mech:1 r:ath:3 r:mar:6 b:mech:2 r:ath:5 b:artb:1 r:arh:2 t:special t:mguns b:arm:1 r:mt:3 t:gyro b:mech:3 b:engb:1 b:air:1"},
  {n:"Armored spearhead",g:[3],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 r:inf:4 b:mech:1 b:motor:1 r:ath:2 b:inf:3 r:inf:5 r:ath:4 b:arm:1 r:mt:2 t:reliab b:arm:2 r:mt:4 t:heavy r:hvy:3 b:artb:1 t:gyro r:art:1 b:mech:2 r:ath:5 r:hvy:5 b:engb:1 b:arm:3 b:air:1"}],
 uk:[
  {n:"Flame tanks",g:[0],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 r:inf:4 t:mguns b:mech:1 b:motor:1 r:ath:2 t:mechprod b:inf:3 r:inf:6 r:ath:4 b:mech:2 r:ath:6 t:reliab b:arm:1 t:flamet r:flmt:3 b:artb:1 r:arh:2 t:diesel b:mech:3 b:arm:2 r:mt:3 b:engb:1 t:plenty b:air:1"},
  {n:"Paratroopers and SAS",g:[3, 1],d:1,p:"b:inf:1 r:recon:2 r:inf:2 b:abn:1 r:abn:2 b:inf:2 r:inf:4 t:sas r:sas:2 b:motor:1 b:mech:1 r:ath:2 b:artb:1 b:engb:1 b:air:1 r:ath:4 b:abn:2 r:sas:3 r:habn:3 b:mech:2 r:ath:6 t:payload b:arm:1 r:mt:3 b:air:2"},
  {n:"Heavy infantry and guns",g:[2],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 r:inf:4 t:mguns b:artb:1 r:hinf:3 b:inf:3 r:hinf:5 r:mort:2 b:motor:1 b:mech:1 r:ath:3 t:longr r:arh:2 b:mech:2 r:ath:5 t:firectl b:arm:1 r:art:1 r:mt:2 t:plenty b:mech:3 b:engb:1 b:air:1"}],
 su:[
  {n:"Infantry waves",g:[0, 3],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 r:inf:4 t:sniper r:snp:3 t:marks r:cons:2 b:motor:1 b:mech:1 r:ath:3 t:conscr b:inf:3 r:snp:4 r:inf:6 r:cons:4 r:ath:5 b:artb:1 t:rocket r:rkt:2 b:mech:2 r:rkt:3 t:advinf b:inf:4 r:inf:7 b:arm:1 t:heavy r:hvy:3 b:engb:1 b:air:1"},
  {n:"Rockets and snipers",g:[1],d:0,p:"b:inf:1 r:recon:2 r:inf:2 t:sniper r:snp:2 b:inf:2 r:snp:5 t:marks r:inf:3 b:motor:1 b:mech:1 r:ath:3 b:inf:3 r:snp:6 r:inf:6 r:ath:5 b:mech:2 b:artb:1 t:rocket r:rkt:3 b:arm:1 t:heavy r:hvy:3 t:diesel b:arm:2 t:gyro r:hvy:5 b:engb:1 b:air:1"},
  {n:"Heavy tank push",g:[2],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 r:inf:4 t:sniper r:snp:3 t:marks b:motor:1 b:mech:1 r:ath:3 b:inf:3 r:inf:6 b:arm:1 t:heavy r:hvy:2 r:ath:4 b:arm:2 r:hvy:4 t:diesel b:artb:1 t:gyro r:hvy:5 b:mech:2 r:ath:5 t:tankprod b:arm:3 r:hvy:7 b:engb:1 b:air:1"}],
 de:[
  {n:"Mechanized blitz",g:[2],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 t:mguns r:inf:5 b:inf:3 b:motor:1 b:mech:1 r:ath:3 b:mech:2 r:ath:6 t:schurz t:diesel b:mech:3 b:arm:1 t:heavy r:hvy:3 b:artb:1 r:arh:2 t:gyro b:arm:2 r:hvy:6 b:engb:1 t:firectl b:air:1"},
  {n:"King Tigers",g:[1, 3],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 t:mguns r:inf:5 b:inf:3 r:inf:6 b:motor:1 b:mech:1 r:ath:4 b:arm:1 t:heavy r:hvy:2 t:kingt r:kt:2 b:mech:2 r:ath:5 b:arm:2 r:kt:4 t:schurz b:artb:1 t:gyro r:arh:2 b:arm:3 r:kt:6 b:engb:1 b:air:1"},
  {n:"Fallschirmjager and Luftwaffe",g:[0],d:1,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 t:mguns r:inf:5 b:motor:1 b:mech:1 r:ath:3 b:abn:1 r:abn:2 b:artb:1 r:habn:2 r:ath:4 b:engb:1 b:air:1 b:inf:3 r:inf:6 b:mech:2 r:ath:6 b:arm:1 t:heavy r:hvy:3 b:abn:2 r:habn:4 b:air:2"}],
 jp:[
  {n:"Tankette swarm",g:[3],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 t:sniper r:cmdo:3 r:inf:4 b:inf:3 b:motor:1 b:mech:1 r:ath:3 t:mechprod b:mech:2 r:ath:4 t:diesel t:tankette r:tket:4 b:artb:1 r:arh:2 b:mech:3 b:arm:1 r:mt:3 r:tket:6 b:engb:1 b:air:1 b:arm:2"},
  {n:"Banzai rush",g:[1, 0],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 t:sniper r:cmdo:3 r:inf:4 b:inf:3 t:banzai r:banz:2 r:cmdo:5 b:motor:1 b:mech:1 r:ath:3 r:banz:3 b:mech:2 r:ath:5 t:special b:artb:1 r:arh:2 b:inf:4 b:arm:1 r:mt:3 b:engb:1 b:air:1"},
  {n:"Carrier air power",g:[2, 3],d:1,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 t:sniper r:cmdo:2 r:inf:4 b:motor:1 b:mech:1 r:ath:3 b:abn:1 r:abn:2 b:artb:1 b:engb:1 b:air:1 r:ath:4 b:inf:3 r:habn:2 b:mech:2 r:ath:5 t:banzai r:abz:2 b:arm:1 r:mt:3 b:air:2"}],
 it:[
  {n:"Semoventi",g:[3],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 r:inf:5 b:mech:1 b:motor:1 t:semov r:semo:2 b:inf:3 r:inf:6 r:ath:2 t:mechprod b:mech:2 r:ath:4 r:semo:3 b:arm:1 r:mt:2 t:diesel b:artb:1 r:arh:2 b:mech:3 b:arm:2 t:heavy r:hvy:3 b:engb:1 b:air:1"},
  {n:"Alpini",g:[0, 1],d:0,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 r:inf:4 t:packgun r:alp:2 b:inf:3 r:alp:4 b:motor:1 b:mech:1 r:ath:3 t:special r:alp:5 b:mech:2 r:ath:5 t:semov r:semo:3 b:artb:1 r:arh:2 b:arm:1 r:mt:3 b:engb:1 b:air:1"},
  {n:"Folgore and air power",g:[2],d:1,p:"b:inf:1 r:recon:2 r:inf:2 b:inf:2 r:inf:5 b:motor:1 b:mech:1 r:ath:3 b:abn:1 r:abn:2 b:artb:1 r:habn:2 r:ath:4 b:engb:1 b:air:1 t:folg b:inf:3 r:inf:6 b:mech:2 r:ath:5 t:serie5 b:arm:1 r:mt:3 b:abn:2 r:habn:4 b:air:2"}]};
for(const n in STRAT)for(const S of STRAT[n]){S.f=new Set();S.p=S.p.split(" ").map(q=>{const[t,k,c]=q.split(":");if(t==="r"&&!["recon","inf","ath"].includes(k))S.f.add(k);return{t,k,c:+c||1};});}
// which one: the general's own two times in three
function aiPlan(s){const A=G.ai[s],L=STRAT[nat(s)],g=G.S[s].gen||0;if(A.pg!==nat(s)+g||!L[A.pl]){A.pg=nat(s)+g;const own=L.map((q,i)=>i).filter(i=>L[i].g.includes(g)),oth=L.map((q,i)=>i).filter(i=>!own.includes(i)),P=own.length&&(Math.random()<.67||!oth.length)?own:oth;A.pl=P[Math.random()*P.length|0];A.bi=0;}return L[A.pl];}
// where to drop paratroopers: a town that is empty or barely held, or an enemy depot with nobody near it. Never into flak
function aiDrop(s,A){const foe=Object.values(A.mem||{}),sn=Object.values(seenOf(s)),c=G.blds.find(b=>b.s===s&&b.k==="corps"),safe=(x,y)=>!sn.some(b=>["aabat","bunker","gunbat"].includes(b.k)&&Math.hypot(b.x-x,b.y-y)<120)&&foe.reduce((t,q)=>t+(Math.hypot(q.x-x,q.y-y)<75?q.p:0),0)<70,busy=(x,y)=>G.planes.some(p=>p.s===s&&p.job==="drop"&&Math.hypot(p.tx-x,p.ty-y)<60)||G.regs.some(R=>R.s===s&&(Math.hypot(R.x-x,R.y-y)<60||R.tx!=null&&Math.hypot(R.tx-x,R.ty-y)<30));if(!c)return null;
  const L=[];for(const q of G.cities)if((!q.o||en(q.o,s))&&safe(q.x,q.y)&&!busy(q.x,q.y))L.push([q.x,q.y+R2(6,14),(q.o?1.5:1)+Math.random()]);for(const b of sn)if(["ammo","oil","supply"].includes(b.k)&&safe(b.x,b.y)&&!busy(b.x,b.y))L.push([b.x+R2(-1,1)*4,b.y+26,.9+Math.random()]);L.sort((a,b)=>b[2]-a[2]);return L[0]?{x:clamp(L[0][0],20,W-20),y:clamp(L[0][1],20,H-20)}:null;}
// what a kind of regiment is good against: men, light vehicles, tanks
const GOOD={inf:[1,.5,.25],recon:[.5,.3,.1],cons:[.8,.35,.2],mort:[1.25,.6,.25],at:[.7,1.2,1.3],aslt:[1.25,.7,.35],flmi:[1.4,.6,.4],hinf:[1.2,.8,.6],snp:[1.8,.5,.25],cmdo:[1.3,.4,.2],banz:[1,.9,.9],alp:[1.15,.8,.4],mar:[1.2,.6,.35],abn:[1,.5,.25],habn:[1.2,.6,.3],sas:[1.35,.6,.3],abz:[1,.9,.9],goli:[.8,1,1],
  ht:[1.3,.8,.3],mech:[1.1,.8,.5],ath:[1.15,1.25,1.3],arh:[1.35,.75,.5],semo:[1,1.2,1.1],mtk:[1,1,.7],rkt:[1.35,.7,.5],arkt:[1.35,.8,.6],tket:[.9,1.1,.8],lt:[.95,1.1,.75],mt:[1,1.2,1.1],hvy:[1.05,1.25,1.4],kt:[1.05,1.25,1.5],flmt:[1.5,1,.8],art:[1.45,.85,.6]};
const kindOf=R=>{let t=0,v=0;for(const m of R.m)m.c==="tank"?t++:m.c==="inf"?0:v++;return t*2>=R.m.length?2:(t+v)*2>=R.m.length?1:0;};

// ---------- where to put things ----------
// a tight base: close to the Corps HQ, support buildings and depots behind it, division HQs beside it, the way out toward the front kept clear
function aiSpot(s,k){const c=G.blds.find(b=>b.s===s&&b.k==="corps");if(!c)return null;const f=fw(s),hq=BL[k].hq,rk=BL[k].r,busy=[...G.regs.filter(R=>R.s===s&&R.mode==="deploy").map(R=>[R.tx,R.ty,BL[R.k.slice(1)].r]),...c.q.filter(q=>q.dest).map(q=>[q.dest.x,q.dest.y,BL[q.b].r])],mine=G.blds.filter(b=>b.s===s);let b=null,bs=1e9;
  for(let r=c.b0||BL.corps.r+rk+5;r<150;r+=7){const n=Math.max(10,Math.round(r*.42)),o=Math.random();for(let i=0;i<n;i++){const a=(i+o)/n*6.2832,X=Math.cos(a)*r,Y=Math.sin(a)*r,x=c.x+X,y=c.y+Y,fr=X*f;
      let v=r+(hq?Math.max(0,fr-18)*1.3+Math.max(0,-fr-34)*.5:Math.max(0,fr+8)*1.6)+(Math.abs(Y)<20&&fr>0?60:0);if(v>=bs)continue;
      // doors open to the east: nothing in front of them, and nothing of ours that blocks this one
      if(mine.some(q=>DOOR[q.k]&&Math.abs(y-q.y)<rk+7&&x-q.x>0&&x-q.x<BL[q.k].r+rk+16)||DOOR[k]&&mine.some(q=>Math.abs(q.y-y)<BL[q.k].r+7&&q.x-x>0&&q.x-x<BL[q.k].r+rk+16))v+=45;
      if(v>=bs||busy.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]+rk+3)||canPut(s,k,x,y))continue;b={x,y};bs=v;}if(b&&r>bs)break;}
  return b;}
// a supply depot: first to join a town it holds to its lines, then forward along the way of the attack, otherwise in the base for ammo and oil
function aiDepot(s,A,army){const out=G.regs.some(R=>R.s===s&&R.k==="#supply"&&R.fwd);if(!out){const N=[...G.blds.filter(b=>b.s===s&&b.on&&!b.un&&BL[b.k].z).map(b=>[b.x,b.y,zoneR(s,b)]),...G.cities.filter(q=>q.o===s&&q.ln&&!shut(q)).map(q=>[q.x,q.y,CITYZ])];
    const safe=(x,y)=>!Object.values(A.mem||{}).some(q=>G.t-q.t<30&&Math.hypot(q.x-x,q.y-y)<110)&&!Object.values(seenOf(s)).some(b=>Math.hypot(b.x-x,b.y-y)<130),
     toward=(x,y,u)=>{let b=null,bd=1e9;for(const n of N){const d=Math.hypot(n[0]-x,n[1]-y);if(d<bd){bd=d;b=n;}}if(!b)return null;const l=Math.min(b[2]*u,Math.max(0,bd-60)),p=nearSpot(s,"supply",b[0]+(x-b[0])/bd*l,b[1]+(y-b[1])/bd*l);return p&&wouldLink(s,"supply",p.x,p.y)&&safe(p.x,p.y)?{...p,fwd:1,gain:l}:null;};
    const T=G.cities.filter(q=>q.o===s&&!q.ln&&!shut(q)).map(q=>[q,Math.min(...N.map(n=>Math.hypot(n[0]-q.x,n[1]-q.y)))]).sort((a,b)=>a[1]-b[1])[0];if(T){const p=toward(T[0].x,T[0].y,.92);if(p)return p;}
    const g=A.goal||Object.values(seenOf(s)).find(b=>BL[b.k].hq);if(g&&army.length>5&&A.fd!==1){const p=toward(g.x,g.y,.9);const c=G.blds.find(b=>b.s===s&&b.k==="corps");if(p&&c&&Math.hypot(p.x-c.x,p.y-c.y)<Math.hypot(g.x-c.x,g.y-c.y)*.62&&!G.blds.some(b=>b.s===s&&b.k==="supply"&&Math.hypot(b.x-p.x,b.y-p.y)<70))return p;}}
  return aiSpot(s,"supply");}

// ---------- what to buy ----------
function aiThink(s){const A=G.ai[s],q_=aiQ(A),S=G.S[s],n=nat(s),me=G.regs.filter(R=>R.s===s&&!R.fake),fwd=fw(s),c=G.blds.find(b=>b.s===s&&b.k==="corps"),ec=econ(s),army=me.filter(R=>!isT(R)&&R.k!=="eng"),mine=G.blds.filter(b=>b.s===s),easy=q_===AIQ[0],ST=aiPlan(s),P=ST.p;
  // trucks that lost their way
  for(const R of me)if(isT(R)&&R.mode!=="deploy"){const p=R.k==="#corps"?{x:R.x+R2(-20,20),y:R.y+R2(-20,20)}:R.k==="#supply"?aiDepot(s,A,army):aiSpot(s,R.k.slice(1));if(p){R.auto=1;if(p.fwd)R.fwd=1;deploy(R,clamp(p.x,30,W-30),clamp(p.y,30,H-30));}}
  const trucks=me.filter(isT),nB=k=>mine.filter(b=>b.k===k).length+trucks.filter(R=>R.k==="#"+k).length+(c?c.q.filter(q=>q.b===k).length:0),up=k=>mine.some(b=>b.k===k&&!b.un&&!b.pk),
   nR=k=>me.filter(R=>R.k===k).length+mine.reduce((t,b)=>t+b.q.filter(q=>q.r===k).length,0);
  // ammo and oil once everything on its way stands
  let am=ec.a,oi=ec.o;for(const b of mine)if(b.un&&!BL[b.k].def){const p=bldProd(n,b.k);am+=p[1];oi+=p[2];}for(const R of trucks){const p=bldProd(n,R.k.slice(1));am+=p[1]-(p[1]>>1);oi+=p[2]-(p[2]>>1);}if(c)for(const q of c.q)if(q.b){const p=bldProd(n,q.b);am+=p[1];oi+=p[2];}
  let left=S.money,room=c&&!c.un?q_.truck-c.q.length:0;const out=trucks.length;
  // one truck: returns true when it was ordered, false when it has to wait or save
  const build=k=>{const q=lacks(s,k).find(q=>nB(q[0])<q[1]);if(q)return build(q[0]);const p=bldPrice(n,k);if(!c||c.un||canTruck(s,k)&&!/money/i.test(canTruck(s,k)))return null;if(left<p){left-=p;return false;}if(room<1||out>4)return null;const d=k==="supply"?aiDepot(s,A,army):aiSpot(s,k);if(!d)return null;if(truck(s,k,d))return null;room--;left-=p;const e=bldProd(n,k);am+=e[1];oi+=e[2];return true;};
  const depot=(a,o)=>{const lim=ec.bl<BLIMIT-5;return build(a>9&&o<=0&&lim?"ammo":o>9&&a<=0&&lim?"oil":"supply");};
  const learn=t=>{if(has(s,t))return true;const T=TC[t];if(!NT[n].includes(t))return true;if(T[4]&&!has(s,T[4]))return learn(T[4]);if(mine.some(b=>b.res&&b.res.k===t))return null;const b=mine.find(b=>b.k===T[2]&&!b.un&&!b.res&&b.on);if(!b){if(!nB(T[2]))return build(T[2]);return null;}if(left<T[1]){left-=T[1];return false;}if(!research(s,b,t))left-=T[1];return null;};
  // one regiment, with whatever it needs first: its HQ, a support building, research, ammo and oil
  const raise=k=>{const r=RG[n][k];if(!r)return null;if(r.tech&&!has(s,r.tech)){const e=learn(r.tech);return e===true?null:e;}if(r.req&&!up(r.req))return nB(r.req)?null:build(r.req);
    const H=mine.filter(b=>r.hq.split(" ").includes(b.k));if(!H.length){const h=r.hq.split(" ")[0];return nB(h)?null:build(h);}if(ec.n>=ec.sl)return null;
    if(am-r.am<0||oi-r.oi<0){const e=depot(r.am-am,r.oi-oi);if(e!==null)return e;if(am-r.am<-12||oi-r.oi<-9)return null;}
    const p=price(s,k),b=H.filter(b=>!b.un&&b.q.length<1&&!canRec(s,b,k)).sort((a,b)=>used(a)-used(b))[0];if(!b)return null;if(left<p){left-=p;return false;}if(recruit(s,b,k))return null;left-=p;am-=r.am;oi-=r.oi;return true;};
  // the enemy it has met, and how much of its own army is guns
  const foe=Object.values(A.mem||{}),mix=[.6,.25,.15];if(foe.length>2){const t=foe.reduce((t,q)=>t+q.p,0);for(let i=0;i<3;i++)mix[i]=mix[i]*(1-q_.mix)+q_.mix*foe.reduce((v,q)=>v+(q.c===i?q.p:0),0)/t;}const guns=army.filter(R=>rd(R).bom).length,planes=G.planes.some(p=>en(p.s,s)&&!p.free)||Object.values(seenOf(s)).some(b=>b.k==="air");
  const best=()=>{let b=null,v=0;for(const k in GOOD){const r=RG[n][k];if(!r||r.tech&&!has(s,r.tech)||r.req&&!up(r.req)||!mine.some(b=>r.hq.split(" ").includes(b.k)&&!b.un&&b.q.length<1&&!canRec(s,b,k)))continue;if(k==="recon"||r.bom&&guns>=1+army.length*.3)continue;const g=GOOD[k],q=(g[0]*mix[0]+g[1]*mix[1]+g[2]*mix[2])*Math.pow(r.p,.3)*R2(1-q_.pick,1+q_.pick)*(ST.f.has(k)?1.3:1);if(q>v){v=q;b=k;}}return b;};
  const near=foe.filter(q=>G.t-q.t<10&&mine.some(b=>Math.hypot(b.x-q.x,b.y-q.y)<BL[b.k].r+110)).reduce((t,q)=>t+q.p,0),home=c?army.filter(R=>D(R,c)<260&&!R.rout).reduce((t,R)=>t+might(R),0):0;
  A.buy=(A.buy||0)-q_.think*1.1;if(A.buy<=0){A.buy=q_.buy;
   // 1. in the red, or a building it had is gone
   if(ec.a<0&&am<0||ec.o<0&&oi<0)depot(-am,-oi);
   // 2. the base is under attack: whatever fights best, now
   if(near>home*.9){const k=best();if(k)raise(k);}
   // a chain of depots: towns joined to the lines, one forward for the attack. They cost little and bring ammo and oil as well
   if(G.t>100&&S.money>=bldPrice(n,"supply")&&room>0&&!trucks.some(R=>R.fwd)&&!(c&&c.q.some(q=>q.b==="supply"))&&G.t>(A.dt||0)){A.dt=G.t+8;const p=aiDepot(s,A,army);if(p&&p.fwd&&!truck(s,"supply",p)){A.dt=G.t+q_.dep;room--;left-=bldPrice(n,"supply");am+=5;oi+=5;}}
   const no=q=>G.ww&&(q.t==="b"?wwNo(s,q.k):q.t==="r"&&RG[n][q.k]&&RG[n][q.k].hq.split(" ").every(h=>wwNo(s,h)));
   const PL=[];for(let j=0;j<Math.min(A.bi,P.length);j++)if(P[j].t==="b"&&!no(P[j])&&!PL.some(q=>q.k===P[j].k&&q.c>=P[j].c)&&nB(P[j].k)<P[j].c)PL.push(P[j]);
   const met=q=>no(q)||(q.t==="b"?nB(q.k)>=q.c:q.t==="t"?has(s,q.k)||!NT[n].includes(q.k):!RG[n][q.k]||nR(q.k)>=q.c);while(A.bi<P.length&&met(P[A.bi]))A.bi++;
   // an air general gets his airfield while his army can hold on without him
   if(ST.d&&!easy&&G.t>400&&army.length>5&&near<home*.5&&nB("abn")&&nB("mech")&&!nB("air"))build("air");
   // paratroopers: put money by, then drop a regiment on a weak town or a depot
   if(ST.d&&!easy&&army.length>3&&G.t>(A.nd||0)&&near<=home*.5){const k=["sas","abz","habn","abn"].find(k=>RG[n][k]&&mine.some(b=>!canRec(s,b,k))&&am>=RG[n][k].am),q=k&&aiDrop(s,A);if(q){const p=price(s,k)*2,b=mine.find(b=>!canRec(s,b,k));if(left<p)left-=p;else if(!recruit(s,b,k,q)){left-=p;am-=RG[n][k].am;A.nd=G.t+75;}}}
   // 3. keep the army up to strength: losses are made good before the next step up the ladder
   let want=1;for(let j=0;j<A.bi&&j<P.length;j++)if(P[j].t==="r"&&!P.slice(j+1,A.bi).some(q=>q.t==="r"&&q.k===P[j].k))want+=P[j].c*.75;if(A.bi>1&&army.length<Math.min(want,15)){const k=nR("recon")<1&&G.cities.some(q=>!q.o)?"recon":best();if(k)raise(k);}
   // 4. the plan: up to four steps ahead, and money put by for the first ones is not touched by the later ones
   for(let j=A.bi,m=0;j<P.length&&m<q_.ahead;j++)if(!met(P[j]))PL.push(P[j]),m++;
   for(const q of PL){if(q.t==="t"&&easy)continue;const e=q.t==="b"?build(q.k):q.t==="t"?learn(q.k):raise(q.k);if(e===false&&left<0)break;}
   // 5. money to spare: more regiments, then research and more headquarters
   if(left>60){const k=best();if(k&&(left>price(s,k)*(A.bi<P.length?1.6:1)))raise(k);if(planes&&left>150&&!army.some(R=>rd(R).sym==="aa"))for(const k of["aat","aah"])if(up(RG[n][k].hq)){raise(k);break;}if(up("engb")&&left>120&&nR("eng")<1)raise("eng");}
   if(left>330){const L=NT[n].filter(t=>!has(s,t)&&mine.some(b=>b.k===TC[t][2]&&!b.res&&!b.un)&&(!TC[t][4]||has(s,TC[t][4])));if(L.length)learn(L[Math.random()*L.length|0]);if(ec.n>=ec.sl-2&&ec.bl<BLIMIT-1)build([...(ST.d?["abn"]:[]),"arm","mech","inf"].find(k=>!canTruck(s,k)&&nB(k)<4)||"inf");}}
  // engineers put up defenses in front of the base
  for(const R of me)if(R.k==="eng"&&R.mode==="idle"&&!R.bu&&!R.fix&&c&&S.money>200&&ec.a>8&&mine.filter(b=>BL[b.k].def).length<8&&!mine.some(b=>BL[b.k].def&&b.un)){const k=planes&&Math.random()<.5?"aabat":Math.random()<.5?"bunker":"gunbat";for(let i=0;i<12;i++){const x=c.x+fwd*R2(55,115),y=c.y+R2(-90,90);if(!engBuild(R,k,x,y))break;}}
  // airfield: other airfields first, then headquarters and depots, sometimes a regiment
  for(const b of mine)if(b.air&&!b.un&&S.money>260&&Math.random()<.12){const L=Object.values(seenOf(s)).filter(q=>!BL[q.k].def);if(L.length&&S.money>330){const q=L.find(q=>q.k==="air")||L[Math.floor(Math.random()*L.length)];const V=G.regs.filter(R=>en(R.s,s)&&!isT(R)&&!R.fake&&sees(s,R.x,R.y)),T=V.length&&Math.random()<.5?V[Math.random()*V.length|0]:null,e2=Math.random()<.6;T?mission(s,b,Math.random()<.35?"straf":"bomb",T.x,T.y,e2,{t:"r",id:T.id}):mission(s,b,"bomb",q.x,q.y,e2,{t:"b",id:G.blds.find(b=>Math.hypot(b.x-q.x,b.y-q.y)<3&&en(b.s,s))?.id});}else mission(s,b,"scout",fwd>0?R2(W/2,W-40):R2(40,W/2),R2(60,H-60));}
  A.op-=q_.think*1.1;if(A.op<=0){A.op=q_.op;aiOp(s,army);}
  aiArmy(s,army,c);}
