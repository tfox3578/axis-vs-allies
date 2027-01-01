// More battle maps (maps2): Moscow, the Rhine at Wesel, Kharkov, Crete, Gibraltar, Suez, Berlin, Iwo Jima, Okinawa, Leningrad, Sevastopol.
// Loaded after landing.js. No drawing in here (that is mapart2.js), so it runs without a screen. Every new global name starts with m2_.
// A map may carry M.m2: dt anti-tank ditches and other dug obstacles (closed ground, they do not block sight), sol the footprints of big
// buildings (closed ground), lm landmarks, pr small props, pt things painted on the ground. Only dt and sol matter for play; both have twins.
// Names and dates are real. The ground is simplified for play and is not a copy of any other game's map.
let m2_SOL=[];
const m2_of=M=>M.m2||(M.m2={lm:[],dt:[],sol:[],pr:[],pt:[],wk:[],tr:[]});
// closed ground of a map's own: stamped into the terrain grid after the usual build, then the distances are worked out again
function m2_grid(g){const m=g.M&&g.M.m2;m2_SOL=[];if(!m)return;const N=GX*GY,shut=g.M.cx.filter(c=>c.m2&&!c.open);
  // crossings that are not there yet (a bridge to build, a wreck to repair) are water
  for(const c of shut){const ca=Math.cos(c.a),sa=Math.sin(c.a),R=Math.hypot(c.l,c.w)/2+GC;for(let j=Math.max(0,Math.floor((c.y-R)/GC));j<=Math.min(GY-1,Math.floor((c.y+R)/GC));j++)for(let i=Math.max(0,Math.floor((c.x-R)/GC));i<=Math.min(GX-1,Math.floor((c.x+R)/GC));i++){const k=j*GX+i;if(TG[k]&8){const dx=(i+.5)*GC-c.x,dy=(j+.5)*GC-c.y;if(Math.abs(dx*ca+dy*sa)<c.l/2+GC&&Math.abs(-dx*sa+dy*ca)<c.w/2+GC)TG[k]=(TG[k]&~72)|1;}}}

  for(const d of m.dt){const R=d.w/2;for(let i=1;i<d.p.length;i++){const a=d.p[i-1],b=d.p[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;
    for(let j=Math.max(0,Math.floor((y-R)/GC));j<=Math.min(GY-1,Math.floor((y+R)/GC));j++)for(let i2=Math.max(0,Math.floor((x-R)/GC));i2<=Math.min(GX-1,Math.floor((x+R)/GC));i2++)if(Math.hypot((i2+.5)*GC-x,(j+.5)*GC-y)<R&&!(TG[j*GX+i2]&8)&&!(RDC&&RDC[j*GX+i2]&1))TG[j*GX+i2]=(TG[j*GX+i2]|1)&~20;}}}
  // trenches: men in them are in cover and hard to see, like behind a hedge. They do not stop anyone
  for(const t of m.tr||[])for(let i=1;i<t.p.length;i++){const a=t.p[i-1],b=t.p[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let q=0;q<=n;q++){const k=gcell(a[0]+(b[0]-a[0])*q/n,a[1]+(b[1]-a[1])*q/n);if(k>=0&&!(TG[k]&47)&&!(RDC&&RDC[k]&5))TG[k]|=16;}}
  // no trees on the banks
  for(const d of m.dt)for(const p of d.p){const R=d.w/2+7,i0=Math.max(0,Math.floor((p[0]-R)/GC)),i1=Math.min(GX-1,Math.floor((p[0]+R)/GC));for(let j=Math.max(0,Math.floor((p[1]-R)/GC));j<=Math.min(GY-1,Math.floor((p[1]+R)/GC));j++)for(let i=i0;i<=i1;i++)TG[j*GX+i]&=~20;}
  const SC=m2_SOL=[];for(const s of m.sol){const ca=Math.cos(s.a||0),sa=Math.sin(s.a||0),R=Math.hypot(s.w,s.h)/2+GC,fl=s.low?32:2;for(let j=Math.max(0,Math.floor((s.y-R)/GC));j<=Math.min(GY-1,Math.floor((s.y+R)/GC));j++)for(let i=Math.max(0,Math.floor((s.x-R)/GC));i<=Math.min(GX-1,Math.floor((s.x+R)/GC));i++){const dx=(i+.5)*GC-s.x,dy=(j+.5)*GC-s.y;if(Math.abs(dx*ca+dy*sa)<s.w/2&&Math.abs(-dx*sa+dy*ca)<s.h/2&&(s.bk/* a railway bank: closed although rails run on it */||!(RDC&&RDC[j*GX+i]&5))&&!(TG[j*GX+i]&9)){TG[j*GX+i]=(TG[j*GX+i]|fl)&~20;if(fl===2)SC.push(j*GX+i);}}}
  TMOVE=1;GPC.clear();
  // ground that can no longer be reached is closed too
  // a blocked way (M.m2.ex): closed ground until it is opened
  for(const e of m.ex||[])if(!e.open){const R=e.r;for(let j=Math.max(0,Math.floor((e.y-R)/GC));j<=Math.min(GY-1,Math.floor((e.y+R)/GC));j++)for(let i=Math.max(0,Math.floor((e.x-R)/GC));i<=Math.min(GX-1,Math.floor((e.x+R)/GC));i++)if(Math.hypot((i+.5)*GC-e.x,(j+.5)*GC-e.y)<R&&!(TG[j*GX+i]&3))TG[j*GX+i]=(TG[j*GX+i]|32)&~20;}
  if(!shut.length&&!(m.ex||[]).some(e=>!e.open)){const seen=new Uint8Array(N),Q=new Int32Array(N);let s=-1;const hq=(g.blds||[]).find(b=>b.k==="corps")||g.hq0;if(hq)s=gcell(hq.x,hq.y);if(s>=0&&!(TG[s]&35)){let a=0,b=0;Q[b++]=s;seen[s]=1;while(a<b){const k=Q[a++],i=k%GX,j=(k-i)/GX;if(i>0&&!seen[k-1]&&!(TG[k-1]&35)){seen[k-1]=1;Q[b++]=k-1;}if(i<GX-1&&!seen[k+1]&&!(TG[k+1]&35)){seen[k+1]=1;Q[b++]=k+1;}if(j>0&&!seen[k-GX]&&!(TG[k-GX]&35)){seen[k-GX]=1;Q[b++]=k-GX;}if(j<GY-1&&!seen[k+GX]&&!(TG[k+GX]&35)){seen[k+GX]=1;Q[b++]=k+GX;}}for(let k=0;k<N;k++)if(!seen[k]&&!(TG[k]&35))TG[k]|=32;}}
  const dist=(out,mask)=>{const d=new Float32Array(N),B=1e4;for(let k=0;k<N;k++)d[k]=TG[k]&mask?0:B;
    for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const k=j*GX+i;let v=d[k];if(!v)continue;v=Math.min(v,i>0?d[k-1]+1:1);if(j>0){v=Math.min(v,d[k-GX]+1);if(i>0)v=Math.min(v,d[k-GX-1]+1.414);if(i<GX-1)v=Math.min(v,d[k-GX+1]+1.414);}else v=Math.min(v,1);d[k]=v;}
    for(let j=GY-1;j>=0;j--)for(let i=GX-1;i>=0;i--){const k=j*GX+i;let v=d[k];if(v){v=Math.min(v,i<GX-1?d[k+1]+1:1);if(j<GY-1){v=Math.min(v,d[k+GX]+1);if(i>0)v=Math.min(v,d[k+GX-1]+1.414);if(i<GX-1)v=Math.min(v,d[k+GX+1]+1.414);}else v=Math.min(v,1);d[k]=v;}out[k]=Math.min(250,v*GC);}};
  dist(CLR,35);dist(CLB,43);
  // sight: the fog grid near anything that blocks it
  TSIGHT=0;for(let k=0;k<N;k++)if(TG[k]&22){TSIGHT=1;break;}SNEAR=new Uint8Array(VX*VY);if(TSIGHT){const R=Math.ceil(90/CELL),T=new Uint8Array(VX*VY),U=new Uint8Array(VX*VY);for(let k=0;k<N;k++)if(TG[k]&22){const i=k%GX,j=(k-i)/GX;T[Math.min(VY-1,(j+.5)*GC/CELL|0)*VX+Math.min(VX-1,(i+.5)*GC/CELL|0)]=1;}
    for(let j=0;j<VY;j++)for(let i=0;i<VX;i++)if(T[j*VX+i])for(let a=Math.max(0,i-R);a<=Math.min(VX-1,i+R);a++)U[j*VX+a]=1;for(let j=0;j<VY;j++)for(let i=0;i<VX;i++)if(U[j*VX+i])for(let b=Math.max(0,j-R);b<=Math.min(VY-1,j+R);b++)SNEAR[b*VX+i]=1;}VC.clear();}
{const gb=gridBuild;gridBuild=function(g){gb(g);m2_grid(g);};}
// after a map is laid out: ditches and big buildings keep clear of towns, headquarters and crossings
function m2_finish(q,size){const M=q.M,m=M.m2;if(!m)return q;for(const t of m.mt2||[])M.mt.push(t);const hq=Object.values(hqSpots(M,size)),bad=(x,y,pad)=>x<4||y<4||x>W-4||y>H-4||hq.some(h=>Math.hypot(h[0]-x,h[1]-y)<190+pad)||q.cities.some(c=>Math.hypot(c.x-x,c.y-y)<64+pad)||M.cx.some(c=>Math.hypot(c.x-x,c.y-y)<c.l/2+22+pad);
  const D=[];for(const d of m.dt){let cur=[];const fine=[];for(let i=1;i<d.p.length;i++){const a=d.p[i-1],b=d.p[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6));for(let k=i>1?1:0;k<=n;k++)fine.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}
    for(const p of fine){if(bad(p[0],p[1],d.w/2)){if(cur.length>3)D.push({...d,p:cur});cur=[];}else cur.push([Math.round(p[0]*10)/10,Math.round(p[1]*10)/10]);}if(cur.length>3)D.push({...d,p:cur});}
  const wet=(x,y,d)=>[...M.rv,...M.sea].some(R=>R.p.some(p=>Math.abs(p[0]-x)<d+R.w&&Math.hypot(p[0]-x,p[1]-y)<d+(p[2]||R.w)/2+8))||(M.rl||[]).some(L=>L.some(p=>Math.hypot(p[0]-x,p[1]-y)<d*.7+6));
  m.tr=(m.tr||[]).map(t=>({...t,p:t.p.filter(p=>!bad(p[0],p[1],t.k?-150:0)&&!wet(p[0],p[1],4))})).filter(t=>t.p.length>1);if(MAPS[M.id].ld)M.cx=M.cx.filter(c=>M.rv.some(R=>R.p.some(p=>Math.hypot(p[0]-c.x,p[1]-c.y)<(p[2]||R.w)/2)));for(const c of M.cx)if(MAPS[M.id].rule==='rhine')c.m2=c.k==='girder'?'wreck':'pont';m.wk=(m.wk||[]).filter(w=>w.keep||!bad(w.x,w.y,-60)&&!wet(w.x,w.y,10));
  m.dt=D;m.sol=m.sol.filter(s=>s.keep||!bad(s.x,s.y,Math.max(s.w,s.h)/2)&&!wet(s.x,s.y,Math.max(s.w,s.h)/2));const keep=o=>o.free||!o.sol||m.sol.some(s=>Math.hypot(s.x-o.x,s.y-o.y)<2);m.lm=m.lm.filter(keep);
  // no woods on a landmark, a ditch or a painted work
  const off=(f)=>m.sol.some(s=>Math.hypot(s.x-f.x,s.y-f.y)<f.r+Math.max(s.w,s.h)*.55)||m.lm.some(s=>Math.hypot(s.x-f.x,s.y-f.y)<f.r+(s.r||0))||m.pt.some(s=>s.clr&&Math.hypot(s.x-f.x,s.y-f.y)<f.r+s.clr);
  q.forests=q.forests.filter(f=>!off(f));if(m.yard)for(const f of q.forests)if(m.yard(f.x,f.y))f.k="m2_yard";return q;}
// ---------- who defends ----------
// Works that stood before the battle (M.m2.wk) are the defender's: bunkers, batteries and flak that cost nothing, in addition to what a defensive
// army brings (sim.js newGame). They are never built again. World war: the side that is attacked has them, and a map with a city on one side
// (MAPS[id].city) is turned so that the city is the defender's. Skirmish: both sides have their half of them, so the map stays fair.
// o.m2def of newGame: "p", "e", "both" or "none" says it outright (tests).
let m2_FLIP=0,m2_DEF=null;
function m2_flipMap(q){const M=q.M,m=M.m2,A=a=>M.sym==="mirror"?Math.PI-a:a+Math.PI,P=p=>{const s=symPt(M,p[0],p[1]);p[0]=s[0];p[1]=s[1];},O=o=>{const s=symPt(M,o.x,o.y);o.x=s[0];o.y=s[1];if(o.a!=null)o.a=A(o.a);};
  for(const R of[...M.rv,...M.sea])R.p.forEach(P);M.cx.forEach(O);M.mt.forEach(P);M.hg.forEach(h=>h.forEach(P));M.lb.forEach(O);M.ur.forEach(P);M.rl.forEach(L=>L.forEach(P));q.cities.forEach(O);q.forests.forEach(O);
  for(const L of[m.lm,m.sol,m.pr,m.pt,m.wk,m.ex||[],m.mf||[]])L.forEach(O);for(const d of[...m.dt,...m.tr])d.p.forEach(P);m.flip=1;return q;}
{const mm=mapMake;mapMake=function(id,size){let q=mm(id,size);if(q.M.m2){q=m2_finish(q,size);if(m2_FLIP&&MAPS[id].city)m2_flipMap(q);}return q;};}
function m2_defOf(o){const D=o.map&&MAPS[o.map];if(!D||!D.m2)return null;if(o.m2def)return o.m2def==="none"?null:o.m2def;if(o.ld)return o.ld.att==="e"?"p":"e";if(o.ww)return typeof WS!=="undefined"&&WS&&WS.pb?(WS.pb.att?"e":"p"):null;return D.att?"e":"both";}
// the works are put up: on open ground, off the roads, each facing the enemy
function m2_works(g,def){const m=g.M.m2;if(!m||!def)return;for(const w of m.wk){const s=w.d?(def==="both"?"e":def):w.x<W/2?"p":"e";if(def!=="both"&&s!==def||!g.S[s])continue;let p=null;for(let t=0;t<12&&!p;t++){const x=w.x+(t?R2(-1,1)*t*4:0),y=w.y+(t?R2(-1,1)*t*4:0),r=BL[w.k].r;if(x<r+6||y<r+6||x>W-r-6||y>H-r-6||blk(x,y)||noBuild(x,y,r)||nearLane(x,y,r+3)||g.blds.some(b=>Math.hypot(b.x-x,b.y-y)<BL[b.k].r+r+3)||g.cities.some(c=>Math.hypot(c.x-x,c.y-y)<48+r))continue;p={x,y};}
    if(!p)continue;const b=addB(s,w.k,p.x,p.y,1);b.nu=1;b.m2=w.v||1;if(w.tag)b.m2t=w.tag;b.ta=w.a!=null?w.a:b.ta;}}
// a landing: the works are beach defences of the defender (kinds of LD.kinds), each counted with the beach it stands nearest to
function m2_ldWorks(g){const m=g.M.m2,L=g.ld;if(!m||!L)return;const TH=MAPS[g.M.id].thin;if(TH)for(const B of L.beaches){const t=TH[B.lv]||{};for(const k in t){let n=t[k];for(let i=g.blds.length-1;i>=0&&n>0;i--){const q=g.blds[i];if(q.lb===B.i&&BL[q.k].lk===k&&!q.m2){g.blds.splice(i,1);if(B.bl)B.bl=B.bl.filter(id=>id!==q.id);delete L.ry[q.id];n--;}}}}
  for(const w of m.wk){if(!LD.kinds[w.k]){if(BL[w.k]){const b=addB(L.def,w.k,w.x,w.y,1);b.nu=1;b.m2=w.v||1;}continue;}let B=null,bd=1e9;for(const b of L.beaches){const d=Math.abs(b.x-(w.bx!=null?(m.flip?W-w.bx:w.bx):w.x));if(d<bd){bd=d;B=b;}}const b=ld_addB(w.k,w.x,w.y,w.a!=null?w.a:-L.sg*Math.PI/2,w.free||!B?-1:B.i);b.m2=w.v||1;if(w.tag)b.m2t=w.tag;if(B&&!w.free&&B.bl)B.bl.push(b.id);}}
// a shelled city: ruined blocks on the open ground round the middle, off the roads, the rails and the towns, each with its twin
function m2_ruins(g){const M=g.M,m=M.m2,Z=m.ruin;if(!Z||m.ruined)return;m.ruined=1;let sd=4711;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,D=m.sol.map(q=>[q.x,q.y,q.w,q.h]),cw=[26,32,22,28],ch=[20,24,30,18];let n=0;
  const ok=(x,y,w,h,pd=10)=>{if(D.some(q=>Math.abs(q[0]-x)<(q[2]+w)/2+pd&&Math.abs(q[1]-y)<(q[3]+h)/2+pd))return 0;for(let u=-w/2-4;u<=w/2+4;u+=6)for(let v=-h/2-4;v<=h/2+4;v+=6){const a=x+u,b=y+v;if(a<20||b<20||a>W-20||b>H-20||blk(a,b)||nearLane(a,b,6)||tflag(a,b)&2)return 0;}
    return !(M.rl||[]).some(L=>L.some(p=>Math.abs(p[0]-x)<w/2+8&&Math.abs(p[1]-y)<h/2+8))&&!g.cities.some(c=>Math.hypot(c.x-x,c.y-y)<72)&&!g.forests.some(f=>Math.hypot(f.x-x,f.y-y)<f.r+Math.max(w,h)/2)&&!m.wk.some(q=>Math.hypot(q.x-x,q.y-y)<34);};
  for(let gy=-Z[1];gy<=Z[1];gy+=30)for(let gx=-Z[0];gx<=0;gx+=36)for(let t=0;t<7;t++){const v=r()*4|0,w=cw[v],h=ch[v],x=Math.round(W/2+gx+(r()-.5)*26),y=Math.round(H/2+gy+(r()-.5)*22);if(!ok(x,y,w,h))continue;const q=symPt(M,x,y);if(Math.abs(q[0]-x)<w+12&&Math.abs(q[1]-y)<h+12||!ok(q[0],q[1],w,h))continue;
    for(const[X,Y,A]of[[x,y,0],[q[0],q[1],M.sym==="mirror"?0:Math.PI]]){m.lm.push({k:v===1&&n%3===0?"m2_flats":"m2_ruin",x:X,y:Y,a:A,s:1,r:0,sol:1,free:0,w,h,v:(n*7+v)%4});m.sol.push({x:X,y:Y,w,h,a:A,low:0});D.push([X,Y,w,h]);}n++;break;}
  // small ones in what is left between them
  {const w2=[19,16,20],h2=[15,20,16];for(let gy=-Z[1];gy<=Z[1];gy+=15)for(let gx=-Z[0];gx<=0;gx+=16)for(let t=0;t<6;t++){const v=r()*3|0,w=w2[v],h=h2[v],x=Math.round(W/2+gx+(r()-.5)*16),y=Math.round(H/2+gy+(r()-.5)*14);if(!ok(x,y,w,h,7.5))continue;const q=symPt(M,x,y);if(Math.abs(q[0]-x)<w+12&&Math.abs(q[1]-y)<h+12||!ok(q[0],q[1],w,h,7.5))continue;
    for(const[X,Y,A]of[[x,y,0],[q[0],q[1],M.sym==="mirror"?0:Math.PI]]){m.lm.push({k:"m2_ruin",x:X,y:Y,a:A,s:1,r:0,sol:1,free:0,w,h,v:(n*7+v)%4});m.sol.push({x:X,y:Y,w,h,a:A,low:0});D.push([X,Y,w,h]);}n++;break;}}
  gridBuild(g);}
{const ng=newGame;newGame=function(o){const def=m2_defOf(o);m2_FLIP=def==="p"&&!(MAPS[o.map]&&MAPS[o.map].hqs)?1:0;m2_DEF=def;let g;try{g=ng(o);}finally{m2_FLIP=0;}if(g.M.m2){g.m2={def,rule:MAPS[g.M.id].rule||""};m2_ruins(g);if(!g.ld)m2_works(g,def);else{m2_ldWorks(g);if(m2_nmMap(g.M.id))gridBuild(g);}if(typeof m2_start==="function")m2_start(g,o);links();vision();}return g;};}


{const def=(id,o)=>{o.m2=1;MAPS[id]=o;MAPORD.push(id);};
const home=(b,WN,EN,dv,x)=>{b.hm=1;for(let i=0;i<b.n;i++)b.town(WN[i],b.ax(x||390),b.lv(i,i%2?-dv:dv),EN[i]);b.hm=0;};
const towns=(b,L)=>{for(const[a,u,v,c,m]of L)if((m||1)<=b.n)b.town(a,u,v,c);};
const cross=(b,r,L)=>{for(const[u,v,k,m,w]of L)if((m||1)<=b.n)b.cross(r,u,v,k,w?{w}:{});};
const rd=v=>Math.round(v*10)/10,tw=(b,x,y)=>symPt(b.M,x,y),ta=(b,a)=>b.M.sym==="mirror"?Math.PI-a:a+Math.PI;
// a dug obstacle along a line (u,v points), w units wide, with its twin. k: "ditch" anti-tank ditch, "teeth" dragon's teeth, "wall" sea wall or quay
const ditch=(b,pts,o={})=>{const m=m2_of(b.M),L=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i],n=Math.max(1,Math.ceil(Math.hypot((c[0]-a[0])*b.W,(c[1]-a[1])*b.H)/14));for(let k=i>1?1:0;k<=n;k++)L.push([rd((a[0]+(c[0]-a[0])*k/n)*b.W),rd((a[1]+(c[1]-a[1])*k/n)*b.H)]);}
  const w=o.w||10,k=o.k||"ditch";m.dt.push({k,w,p:L});if(!o.one)m.dt.push({k,w,p:L.map(p=>tw(b,p[0],p[1]).map(rd))});};
// a big building that closes the ground under it: key of the model, place, turn, footprint w x h. twin: the model that stands on the other side
const lmk=(b,k,u,v,o={})=>{const m=m2_of(b.M),x=rd(u*b.W),y=rd(v*b.H),a=o.a||0,e={k,x,y,a,s:o.s||1,r:o.r||0,sol:o.w?1:0,free:o.free?1:0,w:o.w||0,h:o.h||0,v:o.v||0};m.lm.push(e);if(o.w)m.sol.push({x,y,w:o.w,h:o.h,a,low:o.low?1:0,...(o.keep?{keep:1}:{})});
  if(!o.one){const q=tw(b,x,y).map(rd);m.lm.push({...e,k:o.twin||k,x:q[0],y:q[1],a:ta(b,a)});if(o.w)m.sol.push({x:q[0],y:q[1],w:o.w,h:o.h,a:ta(b,a),low:o.low?1:0,...(o.keep?{keep:1}:{})});}};
// small things that only stand there: [kind, u, v, turn]. They are put where no one walks, or are low enough to walk over
const prop=(b,k,u,v,a=0,o={})=>{const m=m2_of(b.M),x=rd(u*b.W),y=rd(v*b.H);m.pr.push({k,x,y,a,...o});if(!o.one){const q=tw(b,x,y).map(rd);m.pr.push({k:o.twin||k,x:q[0],y:q[1],a:ta(b,a),...o});}};
// painted on the ground: kind, place, and what that kind needs
const paint=(b,k,u,v,o={})=>{const m=m2_of(b.M),x=rd(u*b.W),y=rd(v*b.H),a=o.a||0;m.pt.push({k,x,y,...o,a});if(!o.one){const q=tw(b,x,y).map(rd);m.pt.push({k:o.twin||k,x:q[0],y:q[1],...o,a:ta(b,a)});}};

// a work of the defender: k bunker, gunbat or aabat. v: how it is dug in (the look only)
const work=(b,k,u,v,o={})=>{const m=m2_of(b.M),x=rd(u*b.W),y=rd(v*b.H),e={k,x,y,v:o.v||1,...(o.a!=null?{a:o.a}:{}),...(o.tag?{tag:o.tag}:{}),...(o.free?{free:1}:{}),...(o.bx!=null?{bx:o.bx}:{}),...(o.keep?{keep:1}:{}),...(o.d?{d:1}:{})};m.wk.push(e);if(!o.one){const q=tw(b,x,y).map(rd);m.wk.push({...e,x:q[0],y:q[1],...(o.a!=null?{a:ta(b,o.a)}:{})});}};
// banks along both shores of river r, off units from the water: cover for men behind them
const dikes=(b,r,off)=>{const L=b.M.rv[r].p,A=[],B=[];for(let i=2;i<L.length-1;i+=5){const a=L[i-2],c=L[i+1]||L[i],tx=c[0]-a[0],ty=c[1]-a[1],l=Math.hypot(tx,ty)||1,o=L[i][2]/2+off;A.push([(L[i][0]+ty/l*o)/b.W,(L[i][1]-tx/l*o)/b.H]);B.push([(L[i][0]-ty/l*o)/b.W,(L[i][1]+tx/l*o)/b.H]);}trench(b,A,{k:"dike",one:1});trench(b,B,{k:"dike",one:1});};
// a minefield of the defence: a patch r units round the spot (rule "mines" lays it for the side that defends that half)
const mines=(b,u,v,r,o={})=>{const m=m2_of(b.M),x=rd(u*b.W),y=rd(v*b.H);(m.mf=m.mf||[]).push({x,y,r});if(!o.one){const q=tw(b,x,y).map(rd);m.mf.push({x:q[0],y:q[1],r});}};
// a blocked way: closed ground r units round the spot until the rule of the map opens it
const block=(b,u,v,r,o={})=>{const m=m2_of(b.M);(m.ex=m.ex||[]).push({x:rd(u*b.W),y:rd(v*b.H),r,open:0,...o});};
// a landing coast along the top edge that is not the same left and right: dep(x) is how far the water reaches into the map at x
const coast=(b,name,dep)=>{const w=440,P=[];for(let i=-4;i<=Math.ceil(b.W/25)+4;i++){const x=i*25;P.push([x,rd(dep(Math.max(0,Math.min(b.W,x)))-w/2)]);}b.M.sea.push({n:name,w,p:P});b.label(name,.5,b.ay(46),"r");};
const ldef=(id,o)=>{o.m2=1;o.sym="mirror";o.best="1v1";o.size=o.size||LD_SZ;MAPS[id]=o;LDMAPS.push(id);};
// a trench along a line (u,v points) with its twin
const trench=(b,pts,o={})=>{const m=m2_of(b.M),L=pts.map(p=>[rd(p[0]*b.W),rd(p[1]*b.H)]);m.tr.push({p:L,k:o.k||''});if(!o.one)m.tr.push({p:L.map(p=>tw(b,p[0],p[1]).map(rd)),k:o.k||''});};

// 16. Moscow: the last miles before the capital. West: fields, woods and anti-tank ditches. East: the first streets of the city
def("moscow",{city:1,n:"Moscow",d:"December 1941",best:"2v2",th:"snow",h:"Operation Typhoon ran out of strength in the snow a day's march from the Kremlin. Belts of anti-tank ditches cut the Mozhaisk road, the rivers were frozen, and on 5 December the Red Army struck back out of the city. The city is at the defender's back.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),m=m2_of(b.M);
  // the Moskva comes up from the southern edge in a wide frozen bend and goes back to it; its twin in the north east is the Yauza
  const A=.5-b.ax(250+16*n),r=b.river("Moskva",30,[[A-.07,1.02],[A-.06,.86],[A-.02,.74],[A+.035,.69],[A+.085,.75],[A+.1,.88],[A+.095,1.02]],{pair:"Yauza",amp:7,lam:260,wv:.12});
  cross(b,[r],[[A-.06,.85,"wood"],[A+.1,.86,"ford",1,50],[A+.03,.69,"ford",2,46],[A-.07,.95,"ford",3,44]]);
  b.town("Kubinka",.5,.5);home(b,["Mozhaisk","Volokolamsk","Ruza","Vereya"],["Kuntsevo","Khimki","Fili","Tushino"],-.17,385);
  towns(b,[["Zvenigorod",A+.02,.86,"Lobnya"],["Dorokhovo",.385,.36,"Odintsovo",2],["Istra",.44,.1,"Podolsk",2],["Naro-Fominsk",u(.25),.9,"Krasnaya Polyana",3],["Dedovsk",.31,.14,"Aprelevka",4],["Golitsyno",.42,.6,"Nemchinovka",4]]);
  // the Smolensk railway runs through the middle to the goods yard at the edge of the city
  b.rail([[-.02,.5+b.ay(96)],[.2,.5+b.ay(92)],[.4,.5+b.ay(60)],[.5,.5+b.ay(46)]].concat([[.6,.5-b.ay(60)],[.8,.5-b.ay(92)],[1.02,.5-b.ay(96)]]));
  // anti-tank ditches in depth: a long outer belt, and shorter ones behind it that close its gaps
  const dx=.5-b.ax(150);ditch(b,[[dx+.012,.03],[dx-.006,.14],[dx+.008,.25]]);ditch(b,[[dx+.01,.31],[dx-.004,.4],[dx+.004,.445]]);ditch(b,[[dx+.004,.58],[dx-.012,.63],[A+.04,.665]]);
  const d2=.5-b.ax(262);ditch(b,[[d2+.01,.2],[d2-.004,.27],[d2+.006,.36]]);ditch(b,[[d2-.006,.47],[d2+.008,.55],[d2,.6]]);
  const d3=.5-b.ax(362);ditch(b,[[d3,.06],[d3+.012,.13]]);ditch(b,[[d3+.006,.39],[d3-.004,.47]]);if(n>2)ditch(b,[[u(.25),.5-b.ay(70)],[.3,.5-b.ay(110)]]);
  // pine forest in the north west, birch groves, and the woods along the river
  b.wood(60*s,[[u(.21),.04],[.29,.1],[.36,.05]],{k:"pine"});b.wood(46*s,[[.3,.24],[.35,.28]],{k:"pine"});b.wood(40*s,[[.44,.26],[.46,.32]],{k:"oak"});b.wood(42*s,[[u(.22),.6],[.27,.63]],{k:"oak"});
  b.wood(44*s,[[.46,.66],[.5,.72]],{k:"pine"});b.wood(36*s,[[A-.1,.8],[A-.11,.9]],{k:"pine"});b.wood(34*s,[[.33,.5],[.345,.56]],{k:"oak"});if(n>1){b.wood(44*s,[[u(.22),.3],[.27,.26]],{k:"pine"});b.wood(36*s,[[.47,.88],[.5,.94]],{k:"oak"});}
  b.scatter(7*b.A,16,30,{k:"oak",u0:b.u0,u1:.5});b.scatter(4*b.A,18,30,{k:"pine",u0:b.u0,u1:.48});
  // the edge of the city: blocks of flats, workshops and the goods yard stand on closed ground with streets between them.
  // Their twins in the west are thickets too dense to pass and the barns of the collective farms, so both sides have the same ground
  const R=b.r,cw=78,ch=64;for(let c=0;c<5;c++)for(let y=34+((c%2)*20);y<b.H-30;y+=ch){if(R()<.1)continue;const x=40+c*cw+(R()-.5)*14,yy=y+(R()-.5)*12,tall=R()<.5,l=38+R()*12,w=22+R()*6,q=R();
    lmk(b,q<.7?"m2_thick":"m2_barn",b.ax(x),b.ay(yy),{w:tall?w:l,h:tall?l:w,v:1+(R()*5|0),twin:R()<.18?"m2_works":"m2_flats"});}
  // wagons on the sidings, a tram left standing in its street
  for(const[x,o]of[[150,22],[236,-22],[96,34]])lmk(b,"m2_wagons",b.ax(x),.5+b.ay(94+o),{w:34,h:6,low:1});
  lmk(b,"m2_sledge",b.ax(300),.5+b.ay(150),{w:11,h:5,low:1,twin:"m2_tram"});
  // two churches in the middle ground
  lmk(b,"m2_church",.5-b.ax(96),.5-b.ay(118),{w:20,h:14,r:14,a:.3,twin:"m2_church2"});
  // the works of the defence, drawn for the west and repeated for the city side: log and earth bunkers behind the gaps of the ditches,
  // guns dug in along the edge of the built-up ground, flak by the goods yard
  for(const[x,v]of[[430,.5-b.ay(196)],[430,.5+b.ay(186)],[352,.5-b.ay(18)]])work(b,"bunker",b.ax(x),v,{v:"log"});
  for(const[x,v]of[[404,.5-b.ay(96)]])work(b,"gunbat",b.ax(x),v,{v:"pit"});work(b,"aabat",b.ax(300),.5+b.ay(40),{v:"pit"});
  trench(b,[[b.ax(440),.5-b.ay(230)],[b.ax(452),.5-b.ay(160)],[b.ax(440),.5-b.ay(120)]]);trench(b,[[b.ax(446),.5+b.ay(120)],[b.ax(452),.5+b.ay(170)],[b.ax(440),.5+b.ay(230)]]);
  m.yard=(x,y)=>m.flip?x<520:x>b.W-520;
  paint(b,"city",1+b.ax(210),.5,{one:1,w:360,h:b.H+500});paint(b,"streets",1-b.ax(172),.5,{one:1,w:345,h:b.H});
  b.label("Smolensk railway",.36,.5+b.ay(84),"p");b.label("Anti-tank ditches",dx,.2,"x");b.label("Moskva",A+.03,.66,"r");b.label("Moscow",1-b.ax(150),.5-b.ay(200),"p");}});

// 17. The Rhine at Wesel: the river is the defence. No bridge stands. The attacker (west bank) crosses in assault boats, his engineers build
// pontoon bridges or repair the wrecked railway bridge (rules: maprules2.js, "rhine"). The three crossings in the data are those sites
def("rhine",{n:"The Rhine at Wesel",d:"24 March 1945",best:"1v1",th:"spring",att:1,rule:"rhine",h:"Operation Plunder. Every bridge is down. The attacker on the west bank has a few assault boats: infantry that stops at a boat landing is rowed over. Engineers that stop at a bridge site build a pontoon bridge, or repair the wrecked railway bridge at Wesel, for the tanks. The defender holds the dike with foxholes, flak and the ruins of the town, and wins when the boats are gone and nobody is across, or when no bridge stands in time.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),m=m2_of(b.M);
  const r=b.river("Rhine",96,[[.535,-.03],[.545,.1],[.5,.24],[.47,.36],[.5,.5]],{amp:0,wv:.05});
  b.cross(r,.5,.5,"girder",{w:20,n:"Wesel railway bridge"});b.cross(r,.5,.2,"pontoon",{w:20,gap:200});if(n>2)b.cross(r,.5,.36,"pontoon",{w:20,gap:200});
  b.town("Buderich",...b.off(r,.5-b.ax(150),.5+b.ay(46),128),"Wesel");home(b,["Xanten","Alpen","Sonsbeck","Rheinberg"],["Hamminkeln","Brunen","Dingden","Drevenack"],.17);
  towns(b,[["Ginderich",.36,.22,"Bislich"],["Menzelen",.33,.74,"Diersfordt"],["Wallach",.4,.9,"Fluren",2],["Veen",u(.25),.5,"Blumenkamp",3]]);
  b.rail([[-.02,.5+b.ay(40)],[.3,.5+b.ay(30)],[.5,.5],[.7,.5-b.ay(30)],[1.02,.5-b.ay(40)]]);
  // the dikes: a bank along both shores. Men behind it are in cover
  dikes(b,r,24);
  // water meadows are open: the woods stand back from the river. The Diersfordt forest and its twin
  b.wood(56*s,[[u(.22),.08],[.3,.12],[.36,.07]],{k:"oak"});b.wood(50*s,[[.26,.34],[.31,.4]],{k:"mix"});b.wood(48*s,[[u(.22),.62],[.29,.66]],{k:"oak"});b.wood(44*s,[[.3,.9],[.36,.95]],{k:"mix"});
  b.scatter(5*b.A,16,26,{k:"oak",u0:b.u0,u1:.4});b.hedge([[.33,.5-b.ay(90)],[.39,.5-b.ay(100)]]);b.hedge([[.3,.8],[.37,.82]]);
  // the ruins of the town along the bank, and the works of the defence (drawn for the west, repeated for the east; only the defender has them)
  for(const[dx,dy,w,h,v]of[[-196,-34,30,20,1],[-204,58,24,30,2],[-150,120,34,20,3],[-236,8,22,22,4]])lmk(b,"m2_ruin",.5+b.ax(dx),.5+b.ay(dy),{w,h,v});
  for(const[uu,vv,d,v]of[[.4,.12,82,"heavy"],[.4,.24,84,"casem"],[.4,.36,80,"heavy"],[.4,.6,80,"heavy"],[.4,.72,84,"casem"],[.4,.85,82,"heavy"],[.4,.48,100,"fox"]])work(b,"bunker",...b.off(r,uu,vv,d),{v});
  for(const[uu,vv,d,v]of[[.38,.33,120,"flak"],[.38,.62,118,"flak"]])work(b,"gunbat",...b.off(r,uu,vv,d),{v});
  b.label("Rhine",.5,.1,"r");b.label("Diersfordt Forest",.7,.38,"w");}});
// 18. D-Day: the whole coast of the landing in one map, defender's headquarters in the east (the map is turned over when the defender is the
// player, see m2_flipMap). West: flooded meadows behind the beach, three causeways. Middle: bluffs, three exits, each blocked. East: a cliff
// battery that shells the other beaches. Rules: maprules2.js, "dday". X positions follow the beaches ld_layout makes on a map this wide
// How the computer fights its way off Omaha. The bluff cannot be climbed: from the sand it goes for the two guns at the ends, then for one valley
// with everything it has, engineers first, and only from there against what stands on the heights
const m2_dday_up=R=>{const L=G.ld,O=L.beaches.find(b=>b.lv===3);return O&&Math.abs(R.x-O.x)<200?ld_depth(R.x,R.y)<112?O:null:null;}; // still below the bluff
// close under the bluff the guns on top cannot be brought to bear: dead ground, but for the mouths of the valleys
function m2_dday_dead(b,R){if(ld_depth(b.x,b.y)<112)return false;const d=ld_depth(R.x,R.y);return d>84&&d<118&&!(G.M.m2.ex||[]).some(e=>Math.abs(e.x-R.x)<16);}
// maps whose beach defences are the Normandy standard bunkers (MAPS[id].nm)
function m2_nmMap(id){return id==="ld_dday"||!!(MAPS[id]&&MAPS[id].nm);}
// Normandy: which model stands for which defence. The four casemates of the cliff battery are the naval ones of Longues, their fire control post the command bunker
function m2_nmPick(b){if(b.m2==="coast")return"";const q=/^l(pil|mg|cas|mor|atg|inl|f88|ffv|tur|tui|tub|fgb)_/.exec(b.k);if(!q)return"";const k=q[1],h=hsh(b.x|0,b.y|0);if(b.m2==="bat")return k==="cas"?"ncc":"nmc";if(b.m2==="film")return"nmp";return k==="f88"?"n88":k==="ffv"?"nfv":k==="cas"?(b.big?"nca":"ncb"):k==="mg"?"nmp":k==="fgb"?"nma":k==="tub"?"nmb":k==="pil"?"npb":k==="tur"||k==="tui"||k==="inl"?(h<.5?"npa":"npc"):k==="mor"?"nmo":"nat";}
// on this map a bunker that is blown in stays where it is to the end of the battle: G.wk = [model, turned over, x, y, angle, time], and nothing walks through it
function m2_wreck(b){const k=m2_nmPick(b);if(!k)return;(G.wk=G.wk||[]).push([k,m2_nmFlip(b),b.x,b.y,G.ld.ry[b.id]||0,Math.round(G.t)]);const r=BL[b.k].r*1.5;if(k!=="nmo"&&G.M.m2){G.M.m2.sol.push({x:b.x,y:b.y,w:r,h:r,a:0,low:1,keep:1});gridBuild(G);}}
function m2_nmFlip(b){const L=G.ld;if(!L)return 0;const B=L.beaches[b.lb]||L.beaches.reduce((a,c)=>Math.abs(c.x-b.x)<Math.abs(a.x-b.x)?c:a);return(b.x>B.x)===(L.sg>0)?1:0;}
// the holes dug behind each bunker, in its own metres (written by blender/normandy.py): the trench down to the door first, then the pit of the mortar
var M2_DUG={"nca":[[[-2.96,4.84],[-5.38,7.66],[-10.63,3.15],[-9.69,2.06],[-5.54,5.63],[-4.05,3.9]]],"ncb":[[[-5.2,0.72],[-7.48,0.72],[-7.48,6.2],[-8.92,6.2],[-8.92,-0.72],[-5.2,-0.72]]],"ncc":[[[-6.4,0.72],[-9.28,0.72],[-9.28,6.2],[-10.72,6.2],[-10.72,-0.72],[-6.4,-0.72]]],"nma":[[[-2.16,3.02],[-4.7,5.16],[-8.64,0.48],[-7.54,-0.45],[-4.53,3.13],[-3.09,1.92]]],"nmp":[[[-10.6,0.72],[-15.28,0.72],[-15.28,6.6],[-16.72,6.6],[-16.72,-0.72],[-10.6,-0.72]]],"nmc":[[[-5.2,0.72],[-7.48,0.72],[-7.48,6.2],[-8.92,6.2],[-8.92,-0.72],[-5.2,-0.72]]],"npb":[[[-4.35,0.72],[-6.03,0.72],[-6.03,5.0],[-7.47,5.0],[-7.47,-0.72],[-4.35,-0.72]]],"nmo":[[[-2.98,0.72],[-4.76,0.72],[-4.76,5.4],[-6.2,5.4],[-6.2,-0.72],[-2.98,-0.72]],[[2.8178325741594246,1.1671844687135238],[1.167184468713524,2.8178325741594246],[-1.1671844687135235,2.8178325741594246],[-2.8178325741594246,1.1671844687135242],[-2.8178325741594246,-1.1671844687135233],[-1.1671844687135255,-2.8178325741594237],[1.1671844687135244,-2.817832574159424],[2.8178325741594237,-1.1671844687135255]],[[-3.4,-0.7],[-2.3,-0.62],[-2.3,0.62],[-3.4,0.7]]],"nat":[[[-2.95,0.72],[-4.73,0.72],[-4.73,4.6],[-6.17,4.6],[-6.17,-0.72],[-2.95,-0.72]]],"n88":[[[-5.85,0.72],[-7.63,0.72],[-7.63,4.8],[-9.07,4.8],[-9.07,-0.72],[-5.85,-0.72]]],"nfv":[[[-10.75,0.72],[-12.43,0.72],[-12.43,5.0],[-13.87,5.0],[-13.87,-0.72],[-10.75,-0.72]],[[-9.45,-1.4500000000000002],[-8.299999999999999,-2.6],[-4.449999999999999,-2.6],[-3.3,-1.4500000000000002],[-3.3,1.4500000000000002],[-4.449999999999999,2.6],[-8.299999999999999,2.6],[-9.45,1.4500000000000002]],[[-11.2,-0.7],[-9.0,-0.62],[-9.0,0.62],[-11.2,0.7]]]};
var m2_dugAt=(b,u,w)=>{const S=BL[b.k].vs||1,c=Math.cos(b.fa),n=Math.sin(b.fa);if(m2_nmFlip(b))w=-w;return[b.x+(c*u-n*w)*S,b.y+(n*u+c*w)*S];};
// tie every dug entrance into the trenches of its beach: lengths that would run through a bunker, its earth or its entrance go, then each entrance gets a branch
function m2_dugLinks(B){const L=G.ld,R1=v=>Math.round(v*10)/10,D=[];for(const id of B.bl){const b=G.blds.find(q=>q.id===id);if(b)D.push({b,k:m2_nmPick(b),P:(M2_DUG[m2_nmPick(b)]||[])[0]});}
  const F=G.M.m2.flip,V=(G.M.m2.villa||[]).map(q=>[F?W-q[0]:q[0],q[1]]),inn=(x,y,m)=>V.some(q=>Math.abs(q[0]-x)<8.6+m&&Math.abs(q[1]-y)<7+m)||D.some(o=>{const b=o.b,S=BL[b.k].vs||1,dx=(x-b.x)/S,dy=(y-b.y)/S,c=Math.cos(b.fa),n=Math.sin(b.fa),u=dx*c+dy*n,w=(-dx*n+dy*c)*(m2_nmFlip(b)?-1:1);if(dx*dx+dy*dy<(BL[b.k].r+m)**2)return true;if(o.k==="nmp"&&dx*dx+dy*dy<(11.5+m)**2)return true;if(o.k==="nmp"&&u>-15.4-m&&u<3&&Math.abs(w)<7+m)return true;if(!o.P)return false;
      const p=o.P,x0=p[0][0],xc=(p[1][0]+p[3][0])/2,z0=(p[0][1]+p[5][1])/2,ze=p[2][1],h=.75+m;return u<x0+h&&u>xc-h&&Math.abs(w-z0)<h||Math.abs(u-xc)<h&&w>Math.min(z0,ze)-(ze<z0?m*.2:h)&&w<Math.max(z0,ze)+(ze<z0?h:m*.2);}),
    clear=(a,b,m,s0=0)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/1.2);for(let i=0;i<=n;i++){if(l*i/n<s0)continue;if(inn(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,m))return false;}return true;};
  L.tr=L.tr.filter(q=>q[4]!==B.i||clear([q[0],q[1]],[q[2],q[3]],1.7));
  for(const o of D){if(!o.P)continue;const p=o.P,ex=[(p[2][0]+p[3][0])/2,(p[2][1]+p[3][1])/2],sg=Math.sign(ex[1]-(p[1][1]+p[4][1])/2)||1,e=m2_dugAt(o.b,...ex).map(R1),j=m2_dugAt(o.b,ex[0],ex[1]+sg*4.5).map(R1);let bs=B.lv===2?24:B.lv===3?44:60,W=null;
    const N=[];for(const q of L.tr)if(q[4]===B.i&&!q[5])N.push([q[0],q[1]],[q[2],q[3]]);
    for(const q of N)for(const v of[null,[ex[0]-6,ex[1]+sg*8],[ex[0]+6,ex[1]+sg*8],[ex[0]-9,ex[1]+sg*1],[ex[0]-14,ex[1]-sg*8]]){const P=v?[j,m2_dugAt(o.b,...v).map(R1),q]:[j,q];let l=0,ok=1;for(let i=1;i<P.length;i++){l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(!clear(P[i-1],P[i],1.6))ok=0;}if(ok&&l<bs){bs=l;W=P;}}
    if(W)for(let i=W.length-1;i>0;i--)L.tr.push([...W[i],...W[i-1],B.i,0]);else L.tr.push([...m2_dugAt(o.b,ex[0]-2.5,ex[1]+sg*9).map(R1),...j,B.i,0]);L.tr.push([...j,...e,B.i,1]);}
  // the long back of the bunker on the bluff is closed ground
  for(const o of D)if(o.k==="nmp"){const q=m2_dugAt(o.b,-8.6,0);G.M.m2.sol.push({x:q[0],y:q[1],w:10,h:9,a:o.b.fa,low:1,keep:1});}}
// end of dug trenches
// where the computer lands: Utah or Gold; Omaha only when it brings much more than the defender has
function m2_dday_like(B){const w=G.ww,n=q=>q&&q.pay||100,k=w?ld_all().reduce((t,q)=>t+n(w[q.att]),0)/Object.keys(w).filter(q=>q.length<3&&q!=="r"&&q!=="t"&&tm(q)!==tm(G.ld.att)).reduce((t,q)=>t+n(w[q]),0):1;return B.n==="Omaha"?(k>=1.7?.3:-1.3):B.n==="Utah"?.9:.8;}
function m2_dday_no(R,b){const O=m2_dday_up(R);if(!O)return false;const ex=G.M.m2.ex||[];if(ld_depth(b.x,b.y)<105)return false;return!ex.some(e=>e.open);}
function m2_dday_go(R,B){const O=m2_dday_up(R),ex=(G.M.m2.ex||[]);if(!O||!ex.length||R.m[0].c!=="inf")return false;const L=G.ld;if(!L.exf||!ex.includes(L.exf)||L.exf.open)L.exf=ex.filter(e=>!e.open).sort((a,b)=>(a.hp??70)-(b.hp??70)||Math.abs(a.x-R.x)-Math.abs(b.x-R.x))[0]||null;const e=L.exf;if(!e||ex.some(q=>q.open))return false;
 const y=e.y-L.sg*(e.r+(R.k==="eng"?5:9)),x=e.x+(R.k==="eng"?((R.id%3)-1)*8:(R.id%2?1:-1)*(19+(R.id%3)*7));if(Math.hypot(R.x-x,R.y-y)>9&&(R.tx==null||Math.hypot(R.tx-x,R.ty-y)>8))order(R,x,y,"mv");return true;}
// The plan of the defences on the three beaches of Normandy (called from ld_place in landing.js). B a beach, U what that code hands over
const M2_FLAK=[[747,583],[1167,449],[1528,513],[262,916],[1505,922]];
function m2_dday_place(g,B,U){const L=g.ld,M=g.M,{at,ob,sg}=U,sea=-sg*Math.PI/2,fl=M.m2&&M.m2.flip?-1:1,X=dx=>B.x+dx*fl,sand=x=>ld_sh(M,x)[2],put=(k,dx,d,a=0)=>{const x=X(dx),p=at(x,d),b=ld_addB(k,p[0],p[1],sea+a*fl,B.i);B.bl.push(b.id);return b;},T=L.tr=L.tr||[],R1=v=>Math.round(v*10)/10,
  line=P=>{for(let i=1;i<P.length;i++)T.push([...P[i-1].map(R1),...P[i].map(R1),B.i,0]);},pt=(dx,d)=>at(X(dx),d).slice(0,2),zig=(x0,d0,x1,d1,n,w=1.8)=>{const P=[];for(let i=0;i<=n;i++){const u=i/n;P.push(pt(x0+(x1-x0)*u,d0+(d1-d0)*u+(i&&i<n?(i%2?w:-w):0)));}return P;},
  hogs=(n,m)=>{const hw=B.w/2;for(let j=0;j<n;j++){const x=B.x-hw*.92+B.w*.92*(j+.5)/n+R2(-3,3);ob("hog",...at(x,sand(x)*(.2+(j%3)*.15)+R2(-1.5,1.5)).slice(0,2),{b:B.i});}for(let j=0;j<m;j++){const x=B.x-hw*.9+B.w*.9*(j+.5)/m+R2(-4,4);ob("wobs",...at(x,-(12+(j%3)*7+R2(-2,2))).slice(0,2),{b:B.i});}},
  mines=n=>{const hw=B.w/2;for(let j=0;j<n;j++){const x=B.x-hw*.88+B.w*.88*(j+.5)/n+R2(-5,5);(L.mines=L.mines||[]).push({id:L.oid++,x:R1(x),y:R1(at(x,Math.max(12.5,sand(x)*(.42+.5*((j*7)%5)/5)+R2(-2,2)))[1]),b:B.i,f:0});}},
  wire=(d,n)=>{const w=B.w*.94/n;for(let j=0;j<n;j++){const x=B.x-B.w*.47+w*(j+.5);ob("wire",x,at(x,d)[1],{l:Math.round(w*.74),b:B.i});}},S=sand(B.x),y=B.n;
 if(y==="Utah"){ // the sea wall with turrets behind it, one gun bunker; then the flood
  // from the sea: the film bunker first, the open machine guns behind it, the guns at the rear and never straight behind another bunker
  put("mg",0,60).m2="film";for(const dx of[-33,33,92])put("pil",dx,75,dx*.004);for(const dx of[-88,62])put("tur",dx,50);put("cas",-54,101,.15);put("mor",40,98);line(zig(-96,85,-22,85,8));line(zig(22,85,98,85,8));hogs(5,4);mines(6);wire(S*.8,3);}
 else if(y==="Omaha"){ // film bunkers in front, open machine guns behind them, the guns at the rear, all of it before the foot of the bluff
  const yb=122,top=(k,dx,d,a,hi,v)=>{const b=put(k,dx,yb+d,a);b.hi=hi;if(v)b.m2=v;return b;};put("cas",-111,95,.4);put("cas",111,95,-.4).big=1;
  // all of it stands on the seaward side, at the foot of the bluff, clear of the three valleys
  for(const s of[-1,1]){for(const[x,d]of[[42,-65],[134,-58]])top("mg",s*x,d,-s*.06,1.05,"film");for(const[x,d]of[[20,-44],[66,-44],[102,-49]])top("pil",s*x,d,0,1.2);top("tur",s*80,-66,0,1.1);top("mor",s*66,-22,0,1);
   line(zig(s*120,yb-24,s*146,yb-24,3));}
  hogs(18,10);mines(8);wire(S*.86,4);}
 else{ // Gold: the promenade, the town, a gun at its end
  put("cas",-128,84,.7);put("fgb",128,82,-.7);put("tub",28,54);for(const dx of[-68,75])put("mg",dx,59).m2="film";for(const dx of[-38,0,45,102])put("pil",dx,70);put("tur",87,98);put("mor",-14,170);hogs(9,8);mines(12);wire(S*.8,4);}
 // many machine guns, each a little weaker
 for(const id of B.bl){const b=g.blds.find(q=>q.id===id);if(b&&/^l(mg|pil)_/.test(b.k))b.pw=y==="Utah"?.8:y==="Omaha"?.5:.65;}
 m2_dugLinks(B);B.hqd=y==="Utah"?130:y==="Omaha"?92:222;
 // what waits behind each of them
 if(B.lv===3)for(const q of[58,-58])ld_inland(X(q),at(X(q),232)[1],sea,"atg");const c=g.blds.find(b=>b.s===L.def&&b.k==="corps");if(c)for(const[f,sd]of[[.5,1],[.72,-1]]){const y0=at(B.x,S+90)[1],dx=c.x-B.x,dy=c.y-y0,l=Math.hypot(dx,dy)||1;ld_inland(B.x+dx*f-dy/l*34*sd,y0+dy*f+dx/l*34*sd,Math.atan2(-dy,-dx));}}
ldef("ld_dday",{bn:["Utah","Omaha","Gold"],must:"Omaha",lvs:[[1,190,474],[3,240,1014],[2,200,1554]],place:m2_dday_place,dead:m2_dday_dead,no:m2_dday_no,like:m2_dday_like,go:m2_dday_go,n:"Normandy: D-Day",d:"6 June 1944",th:"ld_normandy",band:[.5,.86],ld:"at",city:1,rule:"dday",size:{1:[2100,1090,2],2:[2100,1090,2],3:[2100,1090,2],4:[2100,1090,2]},
 h:"The Normandy front in one battle. The attack goes in at Omaha: film bunkers in front, machine gun rings behind them, big guns at the rear, and three open exits through the bluffs. With two armies the Americans land at Omaha and the other picks Utah or Gold. A battery on the cliffs shells the beaches until it is taken. A cleared beach gets an artificial harbour that brings money. The defender has a panzer reserve inland.",
 mk(b){const W0=b.W,H0=b.H,m=m2_of(b.M),X=x=>x/W0,Y=y=>y/H0,BX=[474,1014,1554],sh=x=>212+9*Math.sin(x*.011+1)+5*Math.sin(x*.027)+7*Math.exp(-Math.pow((x-BX[0])/110,2))+7*Math.exp(-Math.pow((x-BX[1])/110,2))+5*Math.exp(-Math.pow((x-BX[2])/90,2))-34*Math.exp(-Math.pow((x-1310)/70,2));
  coast(b,"Bay of the Seine",sh);m.shore=sh;
  // towns (each with its twin on the other half)
  b.town("Saint-Laurent",.5,.46);b.town("Sainte-Mere-Eglise",X(474),.6,"Bayeux");b.town("Carentan",.37,.8,"Tilly");b.town("Trevieres",.5,.84);b.town("Montebourg",.1,.82,"Creully");
  // west: the flooded meadows, a band of water behind the beach, and the causeways over it
  const fl=b.river("Flooded meadows",74,[[X(96),Y(452)],[X(260),Y(462)],[X(474),Y(448)],[X(690),Y(464)],[X(826),Y(452)]],{one:1,amp:5,lam:300,wv:.22});
  for(const x of[250,474,700])b.cross(fl,X(x),Y(455),"stone",{w:15,gap:120,n:"Causeway"});
  // Omaha: a grass bluff right across the beach, with three valleys through it. Each is closed by a wall and a ditch
  const OX=BX[1],yb=m.yb=sh(OX)+122,EX=[OX-84,OX,OX+84];m.bluff=[];
  const slope=(x0,x1,e0,e1)=>{const n=Math.max(1,Math.round((x1-x0)/22)),l=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+l*(i+.5);m.bluff.push([X(x)*W0,yb,l/24,n===1&&e0&&e1?3:i===0&&e0?1:i===n-1&&e1?2:0]);}m.sol.push({x:(x0+x1)/2,y:yb,w:x1-x0-6,h:20,a:0,low:1,keep:1});};
  slope(OX-204,EX[0]-15,1,1);slope(EX[0]+15,EX[1]-15,1,1);slope(EX[1]+15,EX[2]-15,1,1);slope(EX[2]+15,OX+204,1,1);
  EX.forEach((x,i)=>block(b,X(x),Y(yb),17,{open:1,n:["Vierville","Saint-Laurent","Colleville"][i]+" exit"}));
  // the headland with the naval battery between Omaha and Gold: four guns and the command post in front of them
  b.mt(15,[[X(1246),Y(sh(1246)+8)],[X(1280),Y(sh(1280)+9)],[X(1310),Y(sh(1310)+10)],[X(1344),Y(sh(1344)+9)],[X(1380),Y(sh(1380)+8)]],{h:.22,one:1});
  m.lowc=[1228,1398];for(const dx of[-51,-17,17,51])work(b,"cas",X(1312+dx),Y(sh(1312+dx)+50+Math.abs(dx)*.12),{one:1,tag:"bat",v:"bat",free:1});work(b,"mg",X(1312),Y(sh(1312)+34),{one:1,v:"bat",free:1,keep:1});
  // flak in groups of three, one 88 and two four-barrel guns, well behind the beaches and scattered over the country
  for(const[x,y]of M2_FLAK){work(b,"f88",X(x),Y(y-23),{one:1,v:"flk",free:1,keep:1});for(const s of[-1,1])work(b,"ffv",X(x+s*30),Y(y+20),{one:1,v:"flk",free:1,keep:1});}
  // the concrete sea wall: along the dune at Utah with two ways through, along the promenade at Gold with three. The bank of stones at Omaha gives cover
  m.wall=[];const wl=(cx,x0,x1,d)=>{const n=Math.max(1,Math.round((x1-x0)/13.4)),l=(x1-x0)/n;for(let i=0;i<n;i++){const x=cx+x0+l*(i+.5),y=sh(x)+d,a=Math.atan2(sh(x+6)-sh(x-6),12);m.wall.push([x,y,a,l/13.4]);m.sol.push({x,y,w:l+1,h:7,a,low:1,keep:1});}};
  wl(BX[0],-112,-46,42);wl(BX[0],-20,20,42);wl(BX[0],46,112,42);wl(BX[2],-114,-66,46);wl(BX[2],-44,-13,46);wl(BX[2],13,44,46);wl(BX[2],66,114,46);
  m.shin=[];{const P=[];for(let x=OX-112;x<=OX+112;x+=15){m.shin.push([x,sh(x)+31,Math.atan2(sh(x+6)-sh(x-6),12)]);P.push([X(x),Y(sh(x)+33)]);}trench(b,P,{one:1,k:"shingle"});}
  // Gold: a seaside town behind the promenade, every house a strongpoint
  {const gx=BX[2];m.villa=[];const V=(x,y,k)=>{m.villa.push([x,y,k]);m.sol.push({x,y,w:14.5,h:11,a:0,low:0,keep:1});};
   [-100,-73,-46,-19,19,46,73,100].forEach((dx,i)=>V(gx+dx,sh(gx+dx)+100+(i%2)*3,i%3));[-88,-60,-32,32,60,88].forEach((dx,i)=>V(gx+dx,sh(gx+dx)+132+(i%2)*3,(i+1)%3));[-72,-40,40,72].forEach((dx,i)=>V(gx+dx,sh(gx+dx)+163,(i+2)%3));}
  // the wall goes on between the beaches: trenches from strongpoint to strongpoint, a bunker in each gap
  for(const[x0,x1]of[[60,350],[600,790],[1680,2040]]){const P=[];for(let x=x0;x<=x1;x+=30)P.push([X(x),Y(sh(x)+62+((x/30|0)%2)*5)]);if(P.length>1)trench(b,P,{one:1});}
  for(const x of[200,735,1800])work(b,"pil",X(x),Y(sh(x)+50),{one:1,free:1});
  // hedgerows inland, orchards, woods on the flanks
  b.bocage(.06,.6,.47,.78,104,82,.45);b.bocage(.1,.86,.47,.98,112,86,.5);b.wood(36,[[.03,.56],[.04,.7]],{k:"oak"});b.wood(32,[[.42,.93],[.47,.96]],{k:"oak"});b.scatter(7,15,23,{k:"orch",u0:.06,u1:.5,v0:.52,v1:.98});
  m.pt.push({k:"dday",x:0,y:0});b.label("Flooded meadows",X(474),Y(492),"r");b.label("Omaha bluff",X(BX[1]-60),Y(yb+4),"m");b.label("Longues battery",X(1312),Y(sh(1312)+96),"m");}});
// 19. Kharkov: the thaw. A great city in the middle of the black earth, and mud everywhere off the roads (rule "mud": wheels and tracks crawl
// off the roads, men on foot do not care). Whoever holds the paved roads and the square in the middle moves, the other one wades
THEMES.m2_thaw=Object.assign({},THEMES.steppe,{g:"#6f6a48",bl:["#7a7450","#5f5c40","#8a8258","#66644a","#74704c"],fld:["#5a4c36","#6a5a40","#4f4432","#7a6a4a"],rd:["#6a6048","#9a9482","#787060"],sky:"#9aa09a",out:"#55523a",tk:.5});
def("kharkov",{n:"Kharkov",d:"March 1943",best:"2v2",th:"m2_thaw",rule:"mud",h:"The third battle for Kharkov was fought in the thaw. The black earth turned to mud: off the roads, vehicles crawl. The paved highways meet at Dzerzhinsky Square in the middle of the city, under the towers of the Gosprom.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),m=m2_of(b.M);b.M.tw="stalin";
  // the Lopan and its twin, the Kharkov river: narrow, with stone bridges on the highways and fords between
  const A=.5-b.ax(205),r=b.river("Lopan",17,[[A-.03,-.02],[A+.01,.16],[A-.02,.34],[A+.015,.52],[A-.01,.7],[A+.02,.88],[A,1.02]],{pair:"Kharkov",amp:8,lam:230});
  cross(b,[r],[[A,.5-b.ay(20),"stone"],[A,.2,"stone"],[A,.8,"stone"],[A,.36,"ford",1,40],[A,.65,"ford",2,40],[A,.08,"ford",3,40]]);
  b.town("Dzerzhinsky Square",.5,.5);home(b,["Lyubotin","Olshany","Valki","Merefa"],["Rogan","Chuguyev","Kamennaya Yaruga","Zmiyev"],.17);
  towns(b,[["Dergachi",.4,.17,"Bezlyudovka"],["Kholodnaya Gora",.5-b.ax(300),.5+b.ay(40),"Tractor Works"],["Pesochin",.33,.72,"Saltovka",2],["Korotich",u(.25),.44,"Losevo",3],["Budy",.42,.92,"Kulinichi",4]]);
  // the city: built-up ground round the square, the Gosprom on its north side, blocks of the centre
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(i||j)b.urban(.5+b.ax(i*70),.5+b.ay(j*64),70);
  lmk(b,"m2_gosprom",.5,.5-b.ay(96),{one:1,w:64,h:22});for(const[dx,dy,w,h,v]of[[-118,-70,34,22,1],[-126,36,24,34,2],[-98,112,36,20,3],[-64,-150,22,30,4]])lmk(b,"m2_flats",.5+b.ax(dx),.5+b.ay(dy),{w,h,v});
  b.rail([[-.02,.5-b.ay(150)],[.3,.5-b.ay(140)],[.5,.5-b.ay(170)],[.7,.5-b.ay(140)],[1.02,.5-b.ay(150)]]);
  b.wood(48*s,[[u(.22),.06],[.28,.1]],{k:"oak"});b.wood(44*s,[[.3,.3],[.34,.34]],{k:"oak"});b.wood(46*s,[[u(.23),.86],[.3,.9]],{k:"mix"});b.wood(36*s,[[.42,.62],[.44,.67]],{k:"oak"});b.scatter(5*b.A,16,26,{k:"oak",u0:b.u0,u1:.42});
  b.hedge([[.26,.56],[.31,.6]]);b.hedge([[.36,.12],[.41,.1]]);m.pt.push({k:"mud",x:0,y:0});
  m.ruin=[215,215];b.label("Lopan",A,.28,"r");b.label("Gosprom",.5,.5-b.ay(128),"p");}});
// 20. Suez: the Canal. A ship canal ruled straight through the desert between high banks of sand, two lakes on it, and three ways over
def("suez",{city:1,n:"The Suez Canal",d:"1942",best:"2v2",th:"desert",h:"The lifeline of the Empire, ruled straight through the sand from Port Said to Suez. Whoever would take Egypt has to cross it: by the swing bridge at El Ferdan, by the ferries, or not at all. British bunkers, guns and trenches line the far bank, and the banks of dredged sand are the only other cover for miles.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),m=m2_of(b.M);
  const r=b.river("Suez Canal",46,[[.5,-.03],[.5,.2],[.5,.5]],{amp:0,wv:0});
  b.cross(r,.5,.5,"girder",{w:24,n:"El Ferdan Bridge"});cross(b,[r],[[.5,.13,"pontoon",1,24],[.5,.43,"pontoon",2,22],[.5,.04,"pontoon",4,22]]);
  dikes(b,r,20);
  b.town("El Ferdan",.5-b.ax(118),.5+b.ay(30),"El Qantara");home(b,["Tel el Kebir","Abu Sueir","Qassasin","Fayid"],["Bir Gifgafa","Romani","Bir el Abd","Mitla"],.17);
  towns(b,[["Ismailia",.38,.27,"Port Tewfik"],["Deversoir",.4,.74,"El Shatt",2],["Nefisha",u(.26),.5,"Baluza",3],["Geneifa",.33,.92,"El Kubri",4]]);
  // the Sweet Water Canal and its palms on one side, a wadi on the other
  const w=b.river("Sweet Water Canal",11,[[u(.3),-.02],[.33,.2],[.31,.4],[.34,.6],[.32,.8],[.33,1.02]],{pair:"Wadi el Haj",amp:5,lam:220});cross(b,[w],[[.32,.27,"stone"],[.32,.5,"wood"],[.32,.74,"stone"],[.32,.1,"ford",2],[.32,.9,"ford",2]]);
  b.wood(26*s,[[.345,.2],[.35,.3]],{k:"palm"});b.wood(24*s,[[.35,.66],[.345,.76]],{k:"palm"});b.scatter(5*b.A,10,18,{k:"palm",u0:b.u0,u1:.4});
  b.mt(30*s,[[u(.22),.1],[.26,.16]],{h:.6});b.mt(28*s,[[.25,.9],[.29,.86]],{h:.6});if(n>1)b.mt(26*s,[[.4,.52],[.42,.6]],{h:.45});
  b.rail([[-.02,.5-b.ay(70)],[.3,.5-b.ay(60)],[.5,.5],[.7,.5+b.ay(60)],[1.02,.5+b.ay(70)]]);
  // the British works: concrete along the bank at every crossing, guns and flak behind them, wire of trenches between (only the defender has them)
  for(const[uu,vv,d,v]of[[.5,.09,84,"heavy"],[.5,.19,82,"casem"],[.5,.31,84,"heavy"],[.5,.41,92,"heavy"],[.5,.6,92,"heavy"],[.5,.7,84,"heavy"],[.5,.81,82,"casem"],[.5,.91,84,"heavy"]])work(b,"bunker",uu+b.ax(d),vv,{v});
  for(const[d,vv]of[[150,.24],[150,.76]])work(b,"gunbat",.5+b.ax(d),vv,{v:"pit"});work(b,"aabat",.5+b.ax(190),.4,{v:"pit"});
  for(const v of[.2,.36,.64,.8])trench(b,[[.5+b.ax(112),v-b.ay(50)],[.5+b.ax(118),v],[.5+b.ax(112),v+b.ay(50)]]);}});
// 21. Berlin: the last battle. Canal lines in front of the centre, barricades across every street, tanks dug in at the crossings, flak towers
def("berlin",{city:1,n:"Berlin",d:"April 1945",best:"2v2",th:"rubble",rule:"bigguns",h:"The Landwehr Canal and the Spree ring the government quarter. Every street is barricaded and only the main roads are open, each under the gun of a dug-in tank. Over the roofs stand the flak towers, whose heavy guns fire on anything they can see until they are taken.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),m=m2_of(b.M);m.ruin=[225,215];
  const A=.5-b.ax(238),r=b.river("Teltow Canal",20,[[A+.02,-.02],[A-.012,.2],[A+.012,.4],[A-.01,.6],[A+.014,.8],[A,1.02]],{pair:"Spree",amp:4,lam:300,wv:.05});
  cross(b,[r],[[A,.5-b.ay(30),"stone"],[A,.22,"stone"],[A,.8,"stone"],[A,.36,"girder",2],[A,.66,"stone",2],[A,.08,"stone",3],[A,.93,"stone",4]]);
  b.town("Potsdamer Platz",.5,.5);home(b,["Zehlendorf","Spandau","Dahlem","Wannsee"],["Lichtenberg","Pankow","Karlshorst","Kopenick"],.17);
  towns(b,[["Charlottenburg",.4,.2,"Friedrichshain"],["Tempelhof",.41,.8,"Alexanderplatz"],["Wilmersdorf",u(.27),.5,"Weissensee",2],["Moabit",.33,.06,"Treptow",3],["Steglitz",.3,.93,"Wedding",4]]);
  for(let x=b.u0+.04;x<.5;x+=b.ax(64))for(let y=.06;y<1;y+=b.ay(70))if(Math.abs(x-A)>b.ax(40))b.urban(x,y,54);
  // city blocks, whole and ruined, on closed ground with streets between; the same on both halves
  const R=b.r;for(let c=0;c<5;c++)for(let y=30+((c%2)*22);y<b.H-30;y+=68){if(R()<.22)continue;const x=372+c*74+(R()-.5)*12,yy=y+(R()-.5)*10;if(Math.abs(x/b.W-A)<b.ax(46))continue;const tall=R()<.5,l=34+R()*12,w=20+R()*6;lmk(b,R()<.55?"m2_ruin":"m2_flats",b.ax(x),b.ay(yy),{w:tall?w:l,h:tall?l:w,v:1+(R()*5|0),twin:R()<.5?"m2_ruin":"m2_flats"});}
  // barricades from block to block: they close everything but the roads (a road always stays open through a dug obstacle)
  for(const x of[430,560])for(let y=.04;y<.96;y+=.23)ditch(b,[[b.ax(x+8),y],[b.ax(x-6),y+.1],[b.ax(x+4),y+.2]],{k:"barr",w:7});
  // flak towers (the defender's half only; a burnt-out block stands for them on the other), dug-in tanks and guns at the crossings
  for(const[x,v]of[[330,.5-b.ay(150)],[300,.5+b.ay(170)]]){lmk(b,"m2_ruin",b.ax(x),v,{w:30,h:30,v:7,twin:"m2_flaktower"});work(b,"gunbat",b.ax(x+34),v+b.ay(8),{v:"flak",tag:"big"});work(b,"aabat",b.ax(x-4),v+b.ay(34),{v:"pit"});}
  for(const[x,v]of[[452,.5-b.ay(34)],[452,.22],[452,.8]])work(b,"bunker",b.ax(x),v+b.ay(16),{v:"tank"});work(b,"gunbat",b.ax(400),.5+b.ay(60),{v:"pit"});
  paint(b,"city",1+b.ax(210),.5,{one:1,w:360,h:b.H+500,lm:"berlin",ls:4});b.rail([[-.02,.5+b.ay(120)],[.3,.5+b.ay(130)],[.5,.5+b.ay(150)],[.7,.5+b.ay(130)],[1.02,.5+b.ay(120)]]);
  b.label("Teltow Canal",A,.3,"r");b.label("Tiergarten",.5,.5-b.ay(90),"w");b.wood(40,[[.5-b.ax(40),.5-b.ay(110)],[.5+b.ax(40),.5-b.ay(110)]],{k:"oak",one:1});}});
// 22. Leningrad: the siege line at the edge of the city. Trenches and earth bunkers across the fields, an anti-tank ditch, the Kirov works and
// corner houses turned into forts, and the guns of the fleet in the river behind
def("leningrad",{city:1,n:"Leningrad",d:"September 1941",best:"2v2",th:"snow",sym:"mirror",band:[0,.84],rule:"bigguns",h:"The front stopped at the last tram stop. Three lines of trenches and log bunkers cross the fields before the Kirov works, every corner house is a fort, and the cruisers in the Neva fire over the roofs at whatever the lookouts can see. The river is at the bottom.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),m=m2_of(b.M);b.sea("Neva",190,[[-.05,1.02],[.5,1.02],[1.05,1.02]]);b.label("Neva",.5,1-b.ay(40),"r");
  b.town("Pulkovo",.5,.42);home(b,["Krasnoye Selo","Uritsk","Strelna","Ligovo"],["Avtovo","Narva Gate","Kirov Works","Moscow Gate"],.17);
  towns(b,[["Dudergof",.36,.2,"Srednyaya Rogatka"],["Sosnovka",.38,.66,"Dachnoye"],["Finskoye Koirovo",.29,.44,"Shushary",2],["Verkhneye Koirovo",.43,.08,"Kupchino",3]]);
  // the Pulkovo heights: low hills in the middle
  b.mt(30*s,[[.5,.42-b.ay(120)],[.5,.42-b.ay(84)]],{h:.5,one:1});b.mt(26*s,[[.44,.56],[.46,.6]],{h:.4});
  // three trench lines and the ditch (drawn for the west, repeated for the east)
  const yb=1-b.ay(120);for(const[x,k]of[[470,0],[400,1],[330,0]]){const P=[];for(let y=.05;y<yb;y+=.09)P.push([b.ax(x+((y*40|0)%2)*14),y]);trench(b,P);if(k)ditch(b,[[b.ax(x+36),.06],[b.ax(x+28),.3],[b.ax(x+40),.36]]),ditch(b,[[b.ax(x+38),.5],[b.ax(x+30),.7],[b.ax(x+36),yb-.06]]);}
  // the edge of the city (east): the works, corner houses; in the west their twins are thickets and barns
  const R=b.r;for(let c=0;c<4;c++)for(let y=36+((c%2)*20);y<b.H*.84-20;y+=66){if(R()<.12)continue;const x=40+c*74+(R()-.5)*12,yy=y+(R()-.5)*10,tall=R()<.5,l=36+R()*12,w=22+R()*6;lmk(b,R()<.7?"m2_thick":"m2_barn",b.ax(x),b.ay(yy),{w:tall?w:l,h:tall?l:w,v:1+(R()*5|0),twin:c===3&&R()<.6?"m2_works":"m2_flats"});}
  for(const[x,v]of[[356,.2],[352,.5],[360,.72]])work(b,"bunker",b.ax(x),v,{v:"log"});for(const[x,v]of[[430,.34],[430,.62]])work(b,"bunker",b.ax(x),v,{v:"log"});
  for(const[x,v]of[[306,.36],[300,.6]])work(b,"gunbat",b.ax(x),v,{v:"pit"});work(b,"aabat",b.ax(250),.46,{v:"pit"});
  // the cruiser at the quay: her guns are the battery beside her mooring
  lmk(b,"m2_hulk",b.ax(240),1-b.ay(52),{free:1,twin:"m2_cruiser"});work(b,"gunbat",b.ax(240),1-b.ay(112),{v:"quay",tag:"big",keep:1});
  m.yard=(x,y)=>m.flip?x<420:x>b.W-420;paint(b,"city",1+b.ax(210),.42,{one:1,w:360,h:b.H*.84+300,lm:"leningrad",ls:4});paint(b,"streets",1-b.ax(150),.42,{one:1,w:300,h:b.H*.84});
  b.wood(46*s,[[u(.22),.06],[.28,.1]],{k:"pine"});b.wood(40*s,[[.3,.8],[.34,.76]],{k:"pine"});b.scatter(5*b.A,16,26,{k:"pine",u0:b.u0,u1:.46,v0:0,v1:.8});b.rail([[0,.3],[.3,.28],[.5,.3],[.7,.28],[1,.3]]);b.label("Pulkovo Heights",.5,.42-b.ay(140),"m");}});
// 23. Sevastopol: the strongest fortress of the war. Concrete forts, old bastions, minefields before them, and on the cliffs the turrets of
// the great coast batteries, which fire inland as long as they stand
THEMES.m2_crimea=Object.assign({},THEMES.med,{g:"#8a8450",bl:["#96905a","#7c7c48","#a29660","#84844c","#8e8a52"],sky:"#a8b0a6"});
def("sevastopol",{city:1,n:"Sevastopol",d:"June 1942",best:"2v2",th:"m2_crimea",sym:"mirror",band:[0,.8],rule:"bigguns mines",h:"Eight months of siege and the heaviest guns ever fired in anger. Forts of concrete named Stalin and Maxim Gorky, the bastions of the Crimean War, minefields in front of them all (engineers lift mines), and on the cliffs over the Black Sea the twin turrets of Battery 30. The sea is at the bottom.",
 mk(b){const n=b.n,s=b.s,u=x=>Math.max(b.u0,x),m=m2_of(b.M);b.sea("Black Sea",210,[[-.05,1.04],[.5,1.04],[1.05,1.04]]);b.label("Black Sea",.5,1-b.ay(34),"r");
  // cliffs along the sea
  b.mt(22,[[b.u0-.1,1-b.ay(118)],[.3,1-b.ay(124)],[.42,1-b.ay(116)]],{h:.9});
  b.town("Mekenzievy Gory",.5,.4);home(b,["Kamyshly","Duvankoi","Belbek","Kacha"],["Inkerman","Korabelnaya","Malakhov Kurgan","Bartenyevka"],.17);
  towns(b,[["Lyubimovka",.37,.64,"Severnaya"],["Mamashai",.36,.14,"Balaklava"],["Zalankoi",.28,.4,"Sapun Ridge",2],["Aranchi",.44,.86-.14,"Kadykovka",3]]);
  const g=b.river("Belbek",15,[[.5-b.ax(250),-.02],[.5-b.ax(262),.2],[.5-b.ax(244),.42],[.5-b.ax(256),.62],[.5-b.ax(246),.8]],{pair:"Chernaya",amp:6,lam:240});cross(b,[g],[[.5-b.ax(250),.16,"ford"],[.5-b.ax(250),.4,"stone"],[.5-b.ax(250),.62,"ford"],[.5-b.ax(250),.28,"ford",2],[.5-b.ax(250),.74,"wood",3]]);
  b.mt(30*s,[[.4,.26],[.43,.3]],{h:.6});b.mt(28*s,[[.42,.56],[.45,.6]],{h:.5});if(n>1)b.mt(26*s,[[u(.24),.56],[.27,.6]],{h:.5});
  // forts and bastions (their twins on the attacker's half are crags), their guns, the minefields in front
  for(const[x,v,nm]of[[350,.26,"Fort Stalin"],[340,.6,"Maxim Gorky"]]){lmk(b,"m2_crag",b.ax(x),v,{w:40,h:30,twin:"m2_fort"});work(b,"gunbat",b.ax(x+44),v-b.ay(10),{v:"pit"});work(b,"bunker",b.ax(x+40),v+b.ay(30),{v:"conc"});mines(b,b.ax(x+110),v,46);b.label(nm,1-b.ax(x),v-b.ay(30),"p");}
  for(const[x,v]of[[430,.44],[440,.12]]){lmk(b,"m2_crag",b.ax(x),v,{w:30,h:26,v:1,twin:"m2_bastion"});work(b,"bunker",b.ax(x+34),v,{v:"conc"});}mines(b,b.ax(520),.44,40);
  // Battery 30 on the cliff: two turrets, each a gun of the defence
  for(const dy of[-26,26])work(b,"gunbat",b.ax(262),1-b.ay(190+dy),{v:"turret",tag:"big"});work(b,"aabat",b.ax(240),.3,{v:"pit"});
  for(const[x,k]of[[410,0],[330,1]]){const P=[];for(let y=.05,i=0;y<.72;y+=b.ay(15),i++)P.push([b.ax(x+[0,11,11,0][i%4]+14*Math.sin(y*9+k)),y]);trench(b,P);}
  // ways between the two lines, dugouts along them; the town in the middle has been shelled for months
  for(const y of[.09,.2,.33,.5,.66]){const P=[];for(let x=334,i=0;x<=412;x+=13,i++)P.push([b.ax(x),y+b.ay((i%2)*8)]);trench(b,P);work(b,'bunker',b.ax(372),y+b.ay(26),{v:'log'});}
  m.ruin=[190,150];b.scatter(16,5,12,{k:'bush',u0:Math.max(0,b.u0),u1:.5,v0:.04,v1:.78});
  paint(b,"city",1+b.ax(200),.36,{one:1,w:340,h:b.H*.7+200,lm:"sevastopol",ls:4});
  b.wood(30*s,[[u(.22),.08],[.26,.12]],{k:"oak"});b.wood(26*s,[[.3,.8-.1],[.33,.66]],{k:"olive"});b.scatter(6*b.A,12,20,{k:"olive",u0:b.u0,u1:.46,v0:0,v1:.76});b.label("Battery 30",1-b.ax(250),1-b.ay(230),"p");}});
// 24. Crete: Maleme airfield and the road to Chania between the sea and the White Mountains. A landing coast and a land battle in one.
// Rule "maleme": whoever holds the airfield is flown reinforcements
ldef("crete",{bs:"uk",n:"Crete",d:"20 May 1941",th:"ld_sicily",band:[.5,.86],ld:"me",rule:"airdrop maleme",land:1,
 h:"Operation Mercury. The invader comes by air as well as by sea: up to ten airborne regiments, dropped on one of three zones inland. The island was lost when the airfield at Maleme was: whoever holds the airfield in the middle is flown a fresh airborne regiment every few minutes. Olive groves cover the coast road to Chania, and the White Mountains close the south. The sea is at the top.",
 mk(b){ld_coast(b,"Sea of Crete",u=>207+11*Math.sin(u*16+.7)+6*Math.sin(u*39)-9*Math.exp(-Math.pow((u-.5)/.1,2)));const m=m2_of(b.M);
  b.town("Maleme",.5,.46);b.town("Kastelli",.2,.45,"Chania");b.town("Kolymbari",.33,.7,"Souda");b.town("Kandanos",.5,.86);
  const r=b.river("Tavronitis",12,[[.375,.165],[.385,.25],[.395,.4],[.38,.56],[.4,.72],[.385,.86]],{pair:"Platanias",amp:5,lam:210});for(const[v,k]of[[.34,"stone"],[.5,"ford"],[.64,"ford"],[.78,"stone"]])b.cross(r,.39,v,k,{});
  // the White Mountains along the south, Hill 107 over the airfield
  b.mt(48,[[.03,.9],[.14,.97],[.28,.96],[.4,.99]],{h:1.4});b.mt(24,[[.5,.7],[.5,.72]],{h:.5,one:1});b.label("White Mountains",.25,.95,"m");b.label("Hill 107",.5,.74,"m");
  m.pt.push({k:"strip",x:b.W*.5,y:b.H*.645,l:270,w:26,a:0,n:"Maleme airfield"});b.label("Maleme airfield",.5,.675,"p");
  b.wood(34,[[.08,.5],[.1,.62]],{k:"olive"});b.wood(30,[[.26,.54],[.31,.57]],{k:"olive"});b.wood(30,[[.43,.74],[.45,.8]],{k:"olive"});b.wood(26,[[.14,.76],[.2,.8]],{k:"olive"});b.scatter(8,13,21,{k:"olive",u0:.06,u1:.5,v0:.4,v1:.86});
  b.hedge([[.2,.56],[.3,.6]]);b.hedge([[.1,.7],[.2,.69]]);}});MAPORD.push("crete");
// 25. Gibraltar: the Rock. Taken from the sea or not at all. Gun galleries in the north face, coast batteries, the moles of the harbour, wire
ldef("gibraltar",{n:"Gibraltar",d:"1942",th:"ld_sicily",band:[.5,.86],ld:"uk",city:1,rule:"bigguns gib",
 h:"Operation Felix was planned and never tried. The Rock stands over the only beaches; the galleries cut into its north face hold guns that shell every beach until they are silenced, coast batteries cover the bay, the moles of the harbour shut off the shore between the beaches, and belts of wire lie behind the sand. The bay is at the top.",
 mk(b){const m=m2_of(b.M),X=x=>x/b.W,Y=y=>y/b.H,sh=x=>208+9*Math.sin(x*.012+2)+5*Math.sin(x*.031);coast(b,"Bay of Gibraltar",sh);
  b.town("Gibraltar",.5,.43);b.town("Catalan Bay",.2,.46,"Rosia");b.town("Devil's Tower",.3,.84,"Windmill Hill");b.town("Europa Point",.5,.93);
  // the Rock, the moles
  b.mt(74,[[X(560),Y(672)],[X(750),Y(640)],[X(940),Y(672)]],{h:1.8,one:1});b.label("The Rock",.5,.6,"m");
  for(const x of[546,906])b.mt(9,[[X(x),Y(78)],[X(x),Y(sh(x)+4)]],{h:.2,one:1});b.label("North Mole",X(546),Y(64),"p");b.label("South Mole",X(906),Y(64),"p");
  // the galleries (their guns reach every beach), the coast batteries, machine guns round the town and the foot of the Rock
  for(const x of[640,750,860])work(b,"cas",X(x),Y(540+Math.abs(x-750)*.12),{one:1,tag:"big",v:"gallery",free:1});
  for(const x of[150,1320])work(b,"cas",X(x),Y(sh(x)+74),{one:1,v:"bat",free:1});
  for(const[x,y]of[[640,430],[880,430],[420,520],[1100,520]])work(b,"inl",X(x),Y(y),{one:1,free:1});for(const[x,y]of[[560,470],[960,470]])work(b,"atg",X(x),Y(y),{one:1,free:1});work(b,"mor",X(750),Y(480),{one:1,free:1});work(b,"mg",X(750),Y(388),{one:1,free:1});
  b.wood(26,[[.08,.6],[.1,.7]],{k:"olive"});b.wood(24,[[.24,.62],[.27,.66]],{k:"stone"});b.scatter(4,12,18,{k:"olive",u0:.06,u1:.34,v0:.5,v1:.95});m.pt.push({k:"gib",x:0,y:0});}});
// 26. Iwo Jima, seen from the landing fleet: south east is at the top, so Mount Suribachi is the knob on the right, the airfields run up the
// middle and the Motoyama plateau is on the left. The base of the defence is in the crater. The beaches are held lightly, the ground behind them is not
THEMES.ld_sicily_iwo={g:"#4b4841",ash:1,pad:"#5b544a",bl:["#55514a","#423f39","#5d5850","#484540","#524e46"],fld:null,fr:["#3c4030","#444234"],rd:["#3a3834","#6a665c","#46423c"],wt:["#27506a","#4f8088","#3a3834"],rock:["#3e3b36","#57534b","#77736a"],sky:"#9aa0a0",out:"#3c3a34",tr:{pine:0,oak:.1,bush:.9},tint:{bush:"#8a8a60",oak:"#8a8a60"},tufts:[["#5a5a40","#8a8660"],["#4a5038","#77805a"]],tk:.4,br:"wood",dry:1,sea:["#1d4a70","#3f8f9a","#2f7078","#35332f","#262422"]};
ldef("iwojima",{n:"Iwo Jima",rise:[[-16,0],[-7,4],[9,4.2],[17,8.4],[42,8.4],[112,0]],riseX:[40,1255],d:"19 February 1945",th:"ld_sicily_iwo",band:[.44,.8],ld:"pa",city:1,rule:"iwo bigguns",
 h:"Eight square miles of black sand and sulphur. Behind the water's edge the sand rises in steep terraces that slow every man and truck going up. Bunkers and trenches line the top, and the defence goes on behind them, in the terraces, round the airfields and in the rock of the Motoyama plateau, and its headquarters looked down from the crater of Mount Suribachi, whose guns shell the beaches until they are taken. South east is at the top; the mountain is at the right-hand end.",
 mk(b){const m=m2_of(b.M),X=x=>x/b.W,Y=y=>y/b.H,W0=b.W,H0=b.H,
   top=x=>210+8*Math.sin(x*.013+1)+105*Math.exp(-Math.pow((x-1160)/100,2))-40*Math.exp(-Math.pow((x-1390)/70,2))+60*Math.max(0,(x-1440)/60)-30*Math.exp(-Math.pow((x-260)/200,2)),bot=x=>58+320*Math.exp(-Math.pow((x-1030)/138,2))+10*Math.sin(x*.01)+70*Math.exp(-Math.pow(x/160,2));
  coast(b,"Pacific Ocean",top);{const P=[];for(let x=-100;x<=W0+100;x+=25)P.push([x,rd(H0+220-bot(Math.max(0,Math.min(W0,x))))]);b.M.sea.push({n:"West coast",w:440,p:P});const Q=[];for(let y=-60;y<=H0+60;y+=30)Q.push([W0+246,y]);b.M.sea.push({n:"",w:440,p:Q});b.M.sea.push({n:"",w:440,p:Q.map(q=>[-166-14*Math.sin(q[1]*.012),q[1]])});}
  b.town("Motoyama",.24,.52,"East Boat Basin");b.town("Minami",.5,.6);
  // Mount Suribachi: a ring of rock round the crater, open toward the island
  {const cx=W0-134,cy=H0*.622;m.mt2=[];for(const[R,r,h,n]of[[97,33,1.45,34],[121,24,.55,40]])for(let i=0;i<n;i++){const a=i/n*6.2832;if(Math.abs(Math.atan2(Math.sin(a-Math.PI),Math.cos(a-Math.PI)))<.46)continue;m.mt2.push([rd(cx+Math.cos(a)*R),rd(cy+Math.sin(a)*(R+3)),r,rd((h+.16*Math.sin(i*2.3))*100)/100]);}b.label("Mount Suribachi",X(cx),Y(cy-160),"m");
   for(const dy of[-74,74])work(b,"cas",X(cx-168),Y(cy+dy),{one:1,tag:"big",v:"cave",free:1,a:Math.PI});work(b,"mg",X(cx-192),Y(cy),{one:1,free:1,a:Math.PI});}
  // the plateau in the north (left): low rock in knots with ways between, every way covered
  for(const[x,y,r]of[[150,360,30],[260,470,26],[120,560,30],[330,330,22],[240,640,28],[400,560,22],[80,760,30],[330,780,26]])b.M.mt.push([x,y,r,.45]);b.label("Motoyama Plateau",X(210),Y(420),"m");
  for(const[x,y]of[[210,400],[190,520],[310,560],[160,660],[420,440],[560,470],[690,466],[860,500]])work(b,"inl",X(x),Y(y),{one:1,free:1});
  for(const[x,y]of[[300,420],[470,620],[760,640]])work(b,"mor",X(x),Y(y),{one:1,free:1});for(const[x,y]of[[350,470],[625,590],[930,625]])work(b,"atg",X(x),Y(y),{one:1,free:1});for(const[x,y]of[[250,560],[520,540]])work(b,"cas",X(x),Y(y),{one:1,free:1,v:"cave"});
  // the terraces of black sand behind the beach: two soft steps that give cover; the airfields
  for(const d of[122,152])for(const[xa,xb]of[[200,560],[640,1000]]){const P=[];for(let x=xa;x<=xb;x+=40)P.push([X(x),Y(top(x)+d+((x/40|0)%2)*4)]);trench(b,P,{k:"dike",one:1});}
  m.pt.push({k:"strip",x:800,y:545,l:270,w:28,a:.16,n:"Airfield No. 1"},{k:"strip",x:470,y:520,l:250,w:26,a:-.12,n:"Airfield No. 2"},{k:"strip",x:230,y:470,l:150,w:22,a:.5,n:"Airfield No. 3",raw:1});
  b.label("Airfield No. 1",X(800),Y(585),"p");b.label("Airfield No. 2",X(470),Y(560),"p");b.scatter(5,8,13,{k:"bush",u0:.06,u1:.5,v0:.4,v1:.8});}});
// 27. Okinawa: the beaches at Hagushi were empty. The battle was the Shuri line: ridge behind ridge across the island, every gap a killing ground
ldef("okinawa",{n:"Okinawa",d:"1 April 1945",th:"jungle",band:[.66,.92],ld:"pa",jg:1,city:1,rule:"bigguns shuri",
 h:"Bunkers and trenches guard the beaches at Hagushi, with both airfields close behind them. Then comes the Shuri line. Two ridges cross the island behind the airfields, with guns in caves and tombs covering every gap, and Shuri Castle above the second. The sea is at the top.",
 mk(b){const m=m2_of(b.M),X=x=>x/b.W,Y=y=>y/b.H;ld_coast(b,"East China Sea",u=>206+10*Math.sin(u*15+2)+7*Math.sin(u*37)-8*Math.exp(-Math.pow((u-.5)/.12,2)));const J=b.M.jg=b.M.jg||{pad:[],af:[],kun:[]};
  b.town("Hagushi",.5,.4);b.town("Yontan",.17,.35,"Kadena");b.town("Machinato",.3,.6,"Nishibaru");b.town("Shuri",.5,.74);b.town("Naha",.14,.86,"Yonabaru");
  J.af.push({n:"Yontan airfield",x:b.W*.3,y:b.H*.42,l:220,w:26,a:.1,k:"coral"},{n:"Kadena airfield",x:b.W*.7,y:b.H*.42,l:220,w:26,a:-.1,k:"coral"});
  // Kakazu ridge and the Shuri ridge: rock from edge to edge, with gaps
  const ridge=(y,G,R,h)=>{let x0=-20;for(const g of[...G,1600]){if(g-x0>70)b.mt(R,[[X(x0+24),Y(y+10*Math.sin(x0*.02))],[X((x0+g)/2-12),Y(y-12)],[X(g-48),Y(y+10*Math.sin(g*.02))]],{h,one:1});x0=g+24;}};
  ridge(545,[250,560,940,1250],20,.7);ridge(700,[400,750,1100],22,.9);b.label("Kakazu Ridge",.5,Y(520),"m");b.label("Shuri Line",.5,Y(676),"m");
  for(const g of[250,560,940,1250]){work(b,"inl",X(g-40),Y(590),{one:1,free:1});work(b,"inl",X(g+40),Y(584),{one:1,free:1});work(b,"mg",X(g),Y(606),{one:1,free:1});work(b,"mor",X(g+44),Y(622),{one:1,free:1});work(b,"atg",X(g-14),Y(634),{one:1,free:1});}
  for(const g of[400,750,1100]){work(b,"cas",X(g+52),Y(752),{one:1,free:1,v:"cave",tag:"big"});work(b,"cas",X(g-52),Y(756),{one:1,free:1,v:"cave"});work(b,"inl",X(g-30),Y(742),{one:1,free:1});work(b,"inl",X(g+30),Y(742),{one:1,free:1});work(b,"mg",X(g+10),Y(774),{one:1,free:1});work(b,"mor",X(g-10),Y(800),{one:1,free:1});}
  lmk(b,"m2_shuri",X(840),Y(742),{one:1,w:44,h:30});
  b.wood(40,[[.08,.36],[.1,.46]],{k:"jungle"});b.wood(30,[[.4,.33],[.44,.36]],{k:"palm"});b.wood(34,[[.2,.86],[.3,.9]],{k:"jungle"});b.scatter(7,14,24,{k:"palm",u0:.08,u1:.5,v0:.26,v1:.5});b.scatter(5,14,22,{k:"jungle",u0:.08,u1:.5,v0:.78,v1:.98});}});
// ---------- the three stretches of the Atlantic Wall north of Normandy, each with a coast of its own ----------
// Denmark: heath, pine plantations and the open rings of the great coastal guns. Low Countries: a sea dike of basalt, and the polders behind it
// under water. German coast: grey mud flats with rows of brushwood in them, a green dike and marsh land cut by drains.
THEMES.ld_heath=Object.assign({},THEMES.ld_dunes,{g:"#77674c",bl:["#7d5f62","#8a7a52","#6a5a40","#a8966a","#735a5c"],fld:["#8d8048","#7a6c40","#96884e"],fr:["#3c3a24","#4a4028"],sea:["#24485a","#4f7f84","#416a70","#e2d6b0","#b7a57c"],sky:"#9ba4aa",tr:{pine:.8,oak:.05,bush:.4}});
THEMES.ld_polder=Object.assign({},THEMES.ld_dunes,{g:"#55703a",bl:["#64803e","#48632f","#6d7c40","#587238","#4f6a3c"],fld:["#6d7a3a","#5d6d34","#7a8242","#4e4632"],sky:"#97a3a6"});
THEMES.ld_marsh=Object.assign({},THEMES.ld_dunes,{g:"#6d6f42",bl:["#7c7a48","#5e6438","#87804e","#676a3e","#74704a"],fld:["#5c4c34","#6a5a3c","#7f7a44","#50452f"],sea:["#3b4f50","#6d7d74","#5b6b64","#8f846c","#6b604c"],sky:"#8f989a"});
const more=(id,th,o,f)=>{const M=MAPS[id],k=M.mk;M.th=th;Object.assign(M,o);M.mk=b=>{k(b);f(b,m2_of(b.M));};};
more("ld_jutland","ld_heath",{rule:"bigguns",h:"The west coast of Denmark. Thousands of concrete bunkers and the great batteries of Hanstholm faced a landing that never came. Two heavy coastal guns in open rings shell the beaches until they are taken. Wide sand and high dunes, with heath and pine plantations behind. The sea is at the top."},(b,m)=>{
  for(const u of[.365,.635])work(b,"cas",u,b.ay(290),{one:1,free:1,tag:"big",v:"coast"});for(const u of[.335,.395])work(b,"mg",u,b.ay(318),{free:1});
  b.wood(34,[[.06,.33],[.13,.35]],{k:"pine"});b.wood(30,[[.16,.72],[.24,.75]],{k:"pine"});b.wood(28,[[.45,.6],[.47,.65]],{k:"pine"});b.scatter(12,10,18,{k:"bush",u0:.05,u1:.5,v0:.34,v1:.98});m.pt.push({k:"ncoast",x:0,y:0,s:"dk"});b.label("Hanstholm battery",.365,b.ay(330),"p");});
more("ld_zeeland","ld_polder",{rule:"bigguns",h:"The mouth of the Scheldt, where British commandos came ashore on Walcheren under the guns of the coastal batteries. Two of their heavy guns stand in open rings behind the dike and shell the beaches until they are taken. A sea dike of basalt holds the North Sea back. The polders behind it lie below the sea and are flooded: the water is shallow and can be waded. The sea is at the top."},(b,m)=>{
  m.sd="stone";for(const u of[.365,.635])work(b,"cas",u,b.ay(290),{one:1,free:1,tag:"big",v:"coast"});for(const[u,v,w,h]of[[.13,.54,190,74],[.38,.51,150,62],[.17,.73,170,90],[.38,.86,170,70],[.07,.35,120,66]])paint(b,"flood",u,v,{w,h});m.pt.push({k:"ncoast",x:0,y:0,s:"lc"});b.label("Flooded polders",.13,.6,"r");b.label("Sea dike",.37,b.ay(250),"m");});
more("ld_bight","ld_marsh",{rule:"bigguns",h:"The North Sea coast of Germany, the last stretch of the Atlantic Wall before the ports and shipyards of the Reich. Two heavy coastal guns shell the beaches until they are taken. The tide leaves grey mud flats with rows of brushwood in them. Behind a green dike lies marsh land cut by drains, with farms on low mounds and woods inland. The sea is at the top."},(b,m)=>{
  m.sd="green";for(const u of[.365,.635])work(b,"cas",u,b.ay(290),{one:1,free:1,tag:"big",v:"coast"});m.pt.push({k:"ncoast",x:0,y:0,s:"ge"});for(const[u,v,w,h]of[[.12,.55,200,90],[.36,.55,170,70],[.27,.72,200,80],[.13,.76,150,70]])paint(b,"drain",u,v,{w,h});b.label("Mud flats",.37,b.ay(196),"r");b.label("Marsh",.12,.62,"r");});
// m2:more
var m2_H={def,home,towns,cross,ditch,lmk,prop,paint,work,dikes,mines,block,coast,ldef,trench,rd};
}
