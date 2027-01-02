// Naval combat: ships, their guns, carrier aircraft, torpedoes. No drawing in here (that is navalfx.js), so it also runs without a screen.
// Numbers come from navaldata.js (NV). State is plain data: inside a battle it lives in G.nv, so it is saved with the game.
// Main functions:
//   nv_new()                          empty naval state
//   nv_ship(side,nation,class,x,y,a)  put a ship on the water, returns it
//   nv_order(ship,{mv:[x,y]|tg:{t,id}|shore:1|hold:1|auto:1})
//   nv_hit(shooter,weapon,target,range)  chance of one round hitting (target: a ship, or {land:1,r,sp})
//   nv_fire(ship,mount index,target)  one mount fires now
//   nv_launch(carrier,type,target,n,job)  type f b d t; job "strike" | "cap" | "esc"
//   nv_strike(carrier,target)         everything ready goes, with the escort share of the fighters
//   nv_screen(carrier,on)             the fighters kept home fly cover
//   nv_damage(ship,points,weapon,o)   hurt a ship (weapon picks the armour row)
//   nv_step(dt)                       advance everything
// A ship that something else moves (a sea map with its own sailing): set ship.ext=1 and write x,y,a,v yourself; guns, AA and aircraft carry on.
// Hooks for crews and damage: ship.mul={rof,launch,sp,turn} multipliers, every mount has .off, ship.hits lists where rounds landed.
let nv_ST=null;const nv_EV=[];
const nv_ev=(k,o)=>{if(nv_EV.length<700)nv_EV.push({...o,k});};
const nv_new=()=>({t:0,id:1,seed:20261226,ships:[],planes:[],shells:[],torps:[],bombs:[],stat:{}});
const nv_st=(k,v=1)=>{const T=nv_S().stat||(nv_S().stat={});T[k]=(T[k]||0)+v;};
const nv_cr=()=>typeof SB!=="undefined"&&SB&&SB.nv?8:5; // how fast aircraft climb: at sea they fly higher
const nv_S=()=>typeof SB!=="undefined"&&SB?SB.nv:typeof G!=="undefined"&&G?(G.nv||(G.nv=nv_new())):(nv_ST||(nv_ST=nv_new()));
// the one place random numbers come from (kept in the state, so a saved battle carries on the same way)
function nv_rnd(){const S=nv_S();S.seed=(S.seed*16807)%2147483647;return(S.seed-1)/2147483646;}
const nv_r2=(a,b)=>a+nv_rnd()*(b-a),nv_cl=(v,a,b)=>Math.max(a,Math.min(b,v)),nv_wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),nv_en=(a,b)=>a[0]!==b[0];
const nv_M=s=>NV.mounts[s.sp]||NV.mounts[s.k]; // special: a named ship has her own mounts, length, beam and deck (specials.js)
const nv_sc=s=>(NV.ships[s.k].scale||NV.scale)*(s.big||1)/* the ships of a landing are drawn larger, beside boats and men */,nv_len=s=>nv_M(s).len*nv_sc(s),nv_beam=s=>nv_M(s).beam*nv_sc(s);
const nv_byId=(L,id)=>{for(const q of L)if(q.id===id)return q;return null;};
const nv_live=s=>s&&!s.gone&&!(s.sink>0);
// ---------- making ships ----------
function nv_ship(side,n,k,x,y,a=0,o={}){const S=nv_S(),d=NV.ships[k],M=NV.mounts[o.sp]||NV.mounts[k]/* special */,s={id:S.id++,s:side,n,k,x,y,a,v:0,hp:d.hp,mx:d.hp,tg:null,ord:{auto:1},ai:0,mul:{rof:1,launch:1,sp:1,turn:1},hits:[],sink:0,
    g:M.guns.map(q=>({a:-q[4],el:.05,cd:nv_r2(0,2),rc:0,off:0})),aa:M.aa.map(q=>({a:-q[4],el:.4,cd:nv_r2(0,1),tp:0,off:0})),...o};
  if(d.air){s.air={sl:{},q:[],cd:0,esc:Math.floor(d.air.f/2),screen:0};for(const t in d.air)s.air.sl[t]=Array(d.air[t]).fill(0);}
  if(d.mg)s.mg={cd:0};if(s.sp&&typeof sp_new==="function")sp_new(s); // special
  S.ships.push(s);return s;}
function nv_order(s,o){s.ord={...o};if(o.tg)s.tg=o.tg;}
// world position of a point given in the ship's own metres (x forward, z to starboard)
function nv_at(s,lx,lz){const k=nv_sc(s),c=Math.cos(s.a),n=Math.sin(s.a);return[s.x+(lx*c-lz*n)*k,s.y+(lx*n+lz*c)*k];}
function nv_local(s,x,y){const k=nv_sc(s),c=Math.cos(s.a),n=Math.sin(s.a),dx=x-s.x,dy=y-s.y;return[(dx*c+dy*n)/k,(-dx*n+dy*c)/k];}
// admirals.js: the fleet commander's bonuses, as a multiplier for ship or plane x
const nv_fx=(x,k,r)=>(typeof adFx==="function"&&x?adFx(x,k,r):1)*(x&&typeof sp_au==="function"?sp_au(x,k):1); // special: auras of named ships (specials.js)
// ---------- accuracy ----------
// Chance that one round from weapon wk hits target at the given range. shooter may be null.
function nv_hit(shooter,wk,target,range){const A=NV.acc[wk];if(!A)return 0;const land=!!target.land,g=NV.guns[wk];let p;
  if(g){const q=land?A.land:A.ship,u=nv_cl((range/g.rg-.2)/.8,0,1);p=q[0]+(q[1]-q[0])*Math.pow(u,1/A.curve);}else p=land?A.land:A.ship;
  if(land){p*=target.unit?NV.land.unit:nv_cl(Math.pow((target.r||NV.land.bldRef)/NV.land.bldRef,.8),.45,1.5);p*=1-.25*nv_cl((target.sp||0)/15,0,1);}
  else{const d=NV.ships[target.k];p*=g?d.size:Math.pow(d.size,NV.airSize);const f=nv_cl(Math.abs(target.v||0)/d.sp,0,1);p*=NV.move.still+(NV.move.full-NV.move.still)*f;if(A.still)p*=1+A.still*Math.pow(1-f,2);if(A.small&&d.size<.9)p*=A.small;} // big guns track small fast ships badly
  if(shooter&&shooter.v!=null&&g)p*=1-.1*nv_cl(Math.abs(shooter.v)/NV.ships[shooter.k].sp,0,1);
  return nv_cl(p,0,.95);}
// chance of one anti-aircraft burst hitting plane p at distance q
// how well gun gk reaches the height z (1 full, 0 out of reach)
const nv_air=(s,gk)=>(NV.aaN[s.n]||NV.aaN.us)[gk]; // the nation's own gun of this layer
const nv_layer=(gk,z,s)=>{const L=s?nv_air(s,gk):NV.layer[gk];if(!L)return z<20?1:0;return z<16?L.low:nv_cl((L.top[1]-z)/(L.top[1]-L.top[0]),0,1);};
function nv_hitAir(ship,gk,p,q){const g=nv_air(ship,gk);let c=nv_layer(gk,p.z,ship)*(g.P[0]+(g.P[1]-g.P[0])*nv_cl(q/g.rg,0,1));if(ship.vt&&gk==="g5")c*=NV.vt;c*=(NV.ships[ship.k].aa||1)*nv_fx(ship,"aa")*(1+NV.scrAA*(ship.scr||0)+NV.mutual*(ship.bbs||0))*NV.aaK*(NV.aaType[p.t]||1);
  if(p.st==="dv")c*=NV.aaDive;else if(p.t==="t"&&(p.in&&p.st==="go"||p.low))c*=NV.aaLow;else if(!(p.st==="drop"||p.st==="go"&&q<70))c*=NV.aaTransit;return c;}
// ---------- damage ----------
function nv_damage(s,d,wk="land",o={}){if(!nv_live(s))return 0;const A=NV.armor[wk]||NV.armor.land,x0=d*(A[s.ark||NV.ships[s.k].arm]??1)*nv_fx(s,"hurt")*(typeof sp_hurt==="function"?sp_hurt(s,wk):1)/* special */;let x=x0,cr=null;
  // critical hit: a dive bomb or air torpedo striking the middle third of the hull may reach fuel or a magazine. Guns, strafing and near misses never do
  if((wk==="bomb"||wk==="torp")&&o.lx!=null&&Math.abs(o.lx)<=nv_M(s).len/6&&s.k!=="landing"){const C=NV.crit;let p=C.p,load=0;if(s.air){const t=nv_S().t;let n=0,re=0,rd=0;for(const k in s.air.sl)for(const v of s.air.sl[k]){n++;if(v>=0&&v<=t)rd++;else if(v>t&&v-t<=NV.deck.repair)re++;}load=Math.min(1,(rd*C.ready+re)/(n*C.full));p+=(C.cv-C.p)*load;}
    if(nv_rnd()<p){cr=s.air&&load>.15?"avgas":nv_rnd()<(wk==="bomb"?.7:.45)?"ammo":"oil";x=Math.max(x,s.hp);}}
  s.hp-=x;nv_st("dmg_"+wk,Math.min(x,s.hp+x));s.last=nv_S().t;
  if(o.lx!=null){s.hits.push([+o.lx.toFixed(1),+o.lz.toFixed(1),wk,+(s.hp/s.mx).toFixed(2)]);if(s.hits.length>14)s.hits.shift();}
  if(s.hp<=0){s.hp=0;s.sink=NV.ships[s.k].sink*(cr?NV.crit.sink:1);s.sinkT=s.sink;if(cr){const[cx,cy]=nv_at(s,o.lx,o.lz||0);s.crit={lx:+o.lx.toFixed(1),lz:+(o.lz||0).toFixed(1),cause:cr,wk};nv_st("crit");nv_ev("crit",{id:s.id,x:cx,y:cy,lx:o.lx,lz:o.lz||0,cause:cr,wk});}s.sk=[nv_rnd()<.5?1:-1,nv_rnd()<.5?1:-1,nv_r2(.7,1.2)];s.v*=.5;nv_ev("sink",{id:s.id,x:s.x,y:s.y});if(s.sp)nv_ev("spsunk",{id:s.id,sp:s.sp,s:s.s,x:s.x,y:s.y}); /* special */if(s.air)s.air.q.length=0;}
  if(typeof sd_hit==="function")sd_hit(s,x,wk,o,cr); // damage run
  return x;}
// a Japanese aircraft shot down on its way to a ship does not go into the sea: the pilot aims what is left of it at the ship. Gunners can still break it up
function nv_kami(p){if(p.n!=="jp"||p.kz||p.job!=="strike"||!(p.st==="go"||p.st==="dv"||p.st==="drop"))return false;const near=e=>nv_live(e)&&nv_en(e.s,p.s)?Math.hypot(e.x-p.x,e.y-p.y):1e9;let T=nv_target(p.tg),b=T&&!T.land?T:null,bd=b?near(b):1e9;if(bd>NV.kami.reach){b=null;bd=NV.kami.reach;for(const e of nv_S().ships){const d=near(e);if(d<bd){bd=d;b=e;}}}if(!b)return false;
  p.kz=1;p.st="kz";p.tg={t:"s",id:b.id};p.hp=NV.planes[p.t].hp*NV.kami.hp;nv_st("lost_"+p.t);nv_st("kami");nv_slot(p,NV.deck.replace);nv_ev("kami",{id:p.id,sid:b.id,x:p.x,y:p.y});return true;}
function nv_kamiFly(p,dt){const T=nv_target(p.tg);if(!T){p.dead=1;nv_ev("splash",{x:p.x,y:p.y,sz:.5});return;}const q=Math.hypot(T.x-p.x,T.y-p.y),v=NV.planes[p.t].sp*1.2;nv_fly(p,T.x,T.y,dt,v,NV.kami.turn);p.bk+=Math.sin(nv_S().t*3+p.id)*dt*.8;const h=2.5+Math.max(0,q-14)*.42;p.z+=nv_cl(Math.min(p.z,h)-p.z,-26*dt,0);p.pi+=(-.45-p.pi)*Math.min(1,dt*2);p.kt=(p.kt||0)+dt;
  const[lx,lz]=nv_local(T,p.x,p.y),M=nv_M(T);if(Math.abs(lx)<M.len*.47&&Math.abs(lz)<M.beam*.55+1.5&&p.z<8){p.dead=1;nv_st("kami_hit");nv_damage(T,NV.kami.d+(p.load?NV.kami.load:0),"bomb",{lx,lz});nv_ev("hit",{x:p.x,y:p.y,sz:1.1,id:T.id,bomb:1,lx,lz});nv_ev("khit",{x:p.x,y:p.y,id:T.id});return;}
  if(p.kt>9||p.z<.4){p.dead=1;nv_ev("splash",{x:p.x,y:p.y,sz:.6});}}
// a flak burst throws fragments: every enemy aircraft near it is hurt a little, so tight groups suffer most
function nv_frag(a,s){const F=NV.frag;for(const p of nv_S().planes){if(p.dead||p.s!==a.s||p.st==="roll"||p.st==="trap")continue;const q=Math.hypot(p.x-a.x,p.y-a.y)/F.r;if(q<1&&Math.abs(p.z-a.z)<F.h&&nv_rnd()<.6){nv_st("frag");nv_planeHurt(p,F.d*(1.2-q),s);}}}
// aircraft keep clear of each other: who would come too close within the next second or so slips aside and goes over or under. Those that touch all the same both crash
function nv_apart(dt){const N=NV.sep,L=nv_S().planes.filter(p=>!p.dead&&!p.gone&&p.st!=="roll"&&p.st!=="trap"&&p.st!=="kz"&&!p.kz);for(const p of L){p.cx=Math.cos(p.a)*p.v;p.cy=Math.sin(p.a)*p.v;p.sx=p.sy=p.sz=0;}
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dz=b.z-a.z;if(Math.abs(dz)>N.dz+4)continue;const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>110||Math.abs(dy)>110)continue;const h=N.half[a.t]+N.half[b.t],R=h*N.far,q=Math.hypot(dx,dy);
    if(q<h*N.hit&&Math.abs(dz)<N.hz&&a.st!=="app"&&b.st!=="app"){nv_st("midair");nv_st("mid_"+(a.s===b.s?"own":"foe"));nv_st("m_"+[a.st+a.t,b.st+b.t].sort().join("_"));nv_ev("midair",{x:a.x,y:a.y,z:a.z});for(const p of[a,b]){if(p.dead)continue;p.dead=1;nv_st("lost_"+p.t);nv_ev("pdie",{id:p.id,x:p.x,y:p.y,z:p.z,a:p.a,t:p.t,n:p.n,v:p.v});nv_slot(p,NV.deck.replace);}continue;}
    if(a.st==="app"&&b.st==="app")continue;const vx=b.cx-a.cx,vy=b.cy-a.cy,vv=vx*vx+vy*vy,t=vv>1?nv_cl(-(dx*vx+dy*vy)/vv,0,N.look):0;let mx=dx+vx*t,my=dy+vy*t,m=Math.hypot(mx,my);if(m>=R&&q>=R)continue;
    if(m<.5){mx=-a.cy;my=a.cx;m=Math.hypot(mx,my)||1;}const w=nv_cl(1.4-Math.min(m,q)/R,.15,1.4),wz=w*nv_cl(1.3-Math.abs(dz)/N.dz,0,1),up=(Math.abs(dz)>.3?Math.sign(dz):(a.id<b.id?1:-1));mx/=m;my/=m;
    a.sx-=mx*w;a.sy-=my*w;b.sx+=mx*w;b.sy+=my*w;a.sz-=up*wz;b.sz+=up*wz;}
  for(const p of L){if(!p.sx&&!p.sy&&!p.sz)continue;const n=Math.hypot(p.sx,p.sy),k=n>1?1/n:1,lo=p.t==="t"&&(p.in||p.low)?0:1,cs=Math.cos(p.a),sn=Math.sin(p.a),sd=(-p.sx*sn+p.sy*cs)*k;p.x+=p.sx*k*N.side*dt;p.y+=p.sy*k*N.side*dt;if(p.st!=="app"&&p.st!=="dv"&&lo)p.z=Math.max(6,p.z+nv_cl(p.sz,-1,1)*N.up*dt);p.bk+=sd*dt*1.6;}}
function nv_planeHurt(p,d,by){if(p.scout){sScoutHurt(p,d);return;}if(p.dead)return;if(by&&by.t==="f"&&by.id){p.hb=by.id;p.ht=nv_S().t;}p.hp-=Math.max(4,d)*(p.t==="f"?.28:.25);if(p.hp<=0){if(nv_kami(p))return;p.dead=1;if(!p.kz)nv_st("lost_"+p.t);nv_ev("pdie",{id:p.id,x:p.x,y:p.y,z:p.z,a:p.a,t:p.t,n:p.n,v:p.v});nv_slot(p,NV.deck.replace);}}
// is there still a fighter of its own side near this bomber?
const nv_escorted=b=>nv_S().planes.some(f=>f.t==="f"&&f.s===b.s&&!f.dead&&f.st!=="roll"&&Math.hypot(f.x-b.x,f.y-b.y)<NV.dog.near);
// light guns fire into the water at a torpedo that comes at their ship. It is a small thing a few metres down: once in a great while a shell sets it off
function nv_shootTorp(t,dt){const S=nv_S(),W=NV.torpGun;t.sq=(t.sq||0)-dt;if(t.sq>0)return;t.sq=.16;let s=null,bd=W.rg;for(const o of S.ships){if(!nv_live(o)||o.gone||o.mute||o.id===t.ship||!nv_en(o.s,t.s)&&!(t.ship==null))continue;if(!nv_en(o.s,t.s))continue;const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<bd&&(o.x-t.x)*Math.cos(t.a)+(o.y-t.y)*Math.sin(t.a)>0){bd=d;s=o;}}if(!s||!s.aa)return;
 const M=nv_M(s).aa,[,lz]=nv_local(s,t.x,t.y),sd=lz>=0?1:-1,L=[];for(let i=0;i<M.length;i++)if(!s.aa[i].off&&(Math.abs(M[i][3])<1.6||Math.sign(M[i][3])===sd))L.push(i);if(!L.length)return;
 const i=L[Math.floor(Math.random()*L.length)],f=Math.random;nv_ev("aaw",{id:s.id,i,n:M[i][0],x:t.x+Math.cos(t.a)*4+(f()-.5)*9,y:t.y+Math.sin(t.a)*4+(f()-.5)*9});
 if(t.gr==null)t.gr=nv_rnd()<W.p*(1+.4*(s.scr||0))*Math.min(1,L.length/4)?W.rg*(.35+.4*nv_rnd()):-1;
 if(t.gr>0&&bd<t.gr){t.run=0;nv_st("t_shot");nv_ev("tshot",{id:s.id,x:t.x,y:t.y});}}
// enemy scout planes within r of a place (sea battles)
const sScouts_=(side,x,y,r)=>typeof SB!=="undefined"&&SB&&SB.nv===nv_S()?SB.planes.filter(o=>o.scout&&!o.gone&&o.st<3&&o.z>1&&nv_en(o.s,side)&&Math.hypot(o.x-x,o.y-y)<r).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)):[];
function nv_slot(p,cd){const c=nv_byId(nv_S().ships,p.cv);if(c&&c.air&&c.air.sl[p.t])c.air.sl[p.t][p.slot]=nv_S().t+cd;}
// blast on land that hurts units only: full force in the inner third, 75% in the middle, 50% in the outer ring (the game's ringK)
function nv_area(side,x,y,r,d,ty,mor){if(typeof G==="undefined"||!G||!G.regs)return 0;let n=0;for(const R of G.regs){if(R.fly>0||Math.hypot(R.x-x,R.y-y)>r+40)continue;const own=!en(R.s,side);for(const m of R.m){if(m.dead)continue;const q=Math.hypot(m.x-x,m.y-y);if(q<r){hurtM(R,m,d*ringK(q,r),ty,own?{mor,blast:1,fx:x,fy:y}:{s:G.S[side]?side:undefined,mor,blast:1,fx:x,fy:y});n++;}}}return n;}
// land target of a ship or plane: {t:"b"|"r", id}
function nv_land(tg){if(typeof G==="undefined"||!G||!tg)return null;if(tg.t==="b"){const b=G.blds.find(b=>b.id===tg.id);return b&&b.hp>0?{land:1,x:b.x,y:b.y,r:BL[b.k].r,sp:0,b}:null;}
  if(tg.t==="r"){const R=G.regs.find(R=>R.id===tg.id);if(!R||!R.m.some(m=>!m.dead))return null;const L=R.m.filter(m=>!m.dead),m=L[Math.floor(nv_rnd()*L.length)];return{land:1,unit:1,x:m.x,y:m.y,r:2,sp:R.mv?R.sp||8:0,R,m};}
  if(tg.t==="g")return{land:1,unit:1,x:tg.x,y:tg.y,r:2,sp:0};return null;}
function nv_target(tg){if(!tg)return null;if(tg.t==="s"){const s=nv_byId(nv_S().ships,tg.id);return nv_live(s)?s:null;}return nv_land(tg);}
// a round arriving on land at x,y. direct: the building it hit (or null)
function nv_landHit(side,x,y,w,b){if(b&&typeof hurtB==="function")hurtB(b,w.d+(w.bld||0),w.ty||"e",G.S[side]&&en(b.s,side)?{s:side}:{});nv_area(side,x,y,w.r,w.d,w.ty||"e",w.mor||0);}
// ---------- guns ----------
const nv_gun=(s,i)=>NV.guns[NV.gunOf(s.k,nv_M(s).guns[i][0])];
// where a mount is on the map, and the bearing from it to x,y measured from the bow
function nv_bear(s,M,x,y){const[px,py]=nv_at(s,M[1],M[3]);return[nv_wrap(Math.atan2(y-py,x-px)-s.a),Math.hypot(x-px,y-py),px,py];}
// fire mount i at target T (a ship, or a land target from nv_land) at range q
function nv_fire(s,i,T,tg){const S=nv_S(),M=nv_M(s).guns[i],gk=NV.gunOf(s.k,M[0]),g=NV.guns[gk],m=s.g[i],k=nv_sc(s),ang=s.a+m.a,[px,py]=nv_at(s,M[1]+Math.cos(m.a)*M[7],M[3]+Math.sin(m.a)*M[7]);
  const q=Math.hypot(T.x-s.x,T.y-s.y),fl=q/g.v,A=NV.acc[gk];m.cd=g.rl/(s.mul.rof*nv_fx(s,"rof")*(T.land?NV.shore.rof:1))*nv_r2(.97,1.06);m.rc=1;
  for(let b=0;b<M[6];b++){const hit=nv_rnd()<nv_hit(s,gk,T,q/nv_fx(s,"range")/* special */)*(T.land?1:(s.vz??1)*nv_fx(s,"acc",q/g.rg)*nv_fx(T,"dodge"));nv_st((T.land?"ls_":"sh_")+gk);if(hit)nv_st((T.land?"lh_":"hit_")+gk);const sp=A.spread*(.35+.65*q/g.rg);let ox,oy;
    if(hit){if(T.land){const r=T.unit?1.2:T.r*.45,a=nv_r2(0,6.283),d=Math.sqrt(nv_rnd())*r;ox=Math.cos(a)*d;oy=Math.sin(a)*d;}else{ox=nv_r2(-.42,.42)*nv_M(T).len;oy=nv_r2(-.36,.36)*nv_M(T).beam;}}
    else{// a miss: mostly over or short along the line of fire, a little to the side, never inside the target
      const al=(nv_rnd()<.5?-1:1)*(nv_r2(.15,1)*sp+(T.land?T.r:nv_beam(T)*.5)+2),ac=nv_r2(-1,1)*sp*.4,c=Math.cos(ang),n=Math.sin(ang);ox=c*al-n*ac;oy=n*al+c*ac;}
    S.shells.push({k:gk,gm:(NV.ships[s.k].gk||1)*(s.gm?s.gm[M[0]==="dp5"?1:0]:1)/* special */,s:s.s,sid:s.id,fx:px,fy:py,fz:M[2]*k,T:fl,t:fl+b*.06,tg,hit:hit?1:0,ox,oy,x:T.x,y:T.y,tx:T.x,ty:T.y});}
  nv_ev("fire",{id:s.id,i,gk,x:px,y:py,z:M[2]*k,a:ang,nb:M[6]});}
function nv_shells(dt){const S=nv_S();for(const q of S.shells){q.t-=dt;const T=nv_target(q.tg);
    if(q.tg.t==="s"){if(T){q.tx=T.x;q.ty=T.y;q.ta=T.a;}if(q.hit&&T){const[x,y]=nv_at(T,q.ox,q.oy);q.x=x;q.y=y;}else{q.x=q.tx+q.ox;q.y=q.ty+q.oy;if(q.hit&&!T){q.hit=0;}}}
    else if(q.tg.t==="b"||q.tg.t==="g"){q.x=q.tx+q.ox;q.y=q.ty+q.oy;}else{if(T&&T.R){q.tx=T.R.x;q.ty=T.R.y;}q.x=q.tx+q.ox;q.y=q.ty+q.oy;}
    if(q.t<=0){const g=NV.guns[q.k];if(q.tg.t==="s"){if(q.hit&&T){nv_damage(T,(g.d+g.shp)*(q.gm||1),q.k,{lx:q.ox,lz:q.oy});nv_ev("hit",{x:q.x,y:q.y,sz:g.k,id:T.id,lx:q.ox,lz:q.oy});}else if(!nv_stray(q,(g.d+g.shp)*(q.gm||1),q.k))nv_ev("splash",{x:q.x,y:q.y,sz:g.k});}
      else{const b=q.hit&&T&&T.b?T.b:null;let x=q.x,y=q.y;if(q.hit&&T&&T.m){x=T.m.x+q.ox;y=T.m.y+q.oy;}nv_landHit(q.s,x,y,g,b);nv_ev("land",{x,y,sz:g.k,b:b?1:0,hit:q.hit});}}}
  S.shells=S.shells.filter(q=>q.t>0);}
// sea: how well ship s can lay her guns on o: 1 she sees it herself, less when only another ship or a plane reports it, 0 nobody sees it or land is in the way (sVis in seafight.js)
const nv_vis=(s,o,gk)=>typeof SB!=="undefined"&&SB&&typeof sVis==="function"?sVis(s,o,gk):1;
// pick what a ship shoots at: its order, else the enemy ship in reach its guns do best against (hit chance x armour, a little extra for a damaged ship and for the present target), else (when told to bombard) the nearest enemy thing ashore
function nv_pick(s,rg){const S=nv_S();let T=nv_target(s.ord.tg);if(T&&Math.hypot(T.x-s.x,T.y-s.y)<rg*1.02&&(T.land||nv_vis(s,T,s.pk||"g5")))return[T,s.ord.tg];
  let b=null,bd=0;const gk=s.pk||"g5",cur=s.tg&&s.tg.t==="s"?s.tg.id:0;for(const o of S.ships)if(nv_live(o)&&nv_en(o.s,s.s)){const d=Math.hypot(o.x-s.x,o.y-s.y);if(d>=rg)continue;const vz=nv_vis(s,o,gk);if(!vz)continue;const sc=vz*nv_hit(null,gk,o,d)*(NV.armor[gk][NV.ships[o.k].arm]??1)*(1.3-.3*o.hp/o.mx)*(o.id===cur?1.2:1);if(sc>bd){bd=sc;b=o;}}if(b)return[b,{t:"s",id:b.id}];
  if(s.ord.shore&&typeof G!=="undefined"&&G&&G.blds){let tg=null;bd=rg;for(const o of G.blds)if(o.hp>0&&en(o.s,s.s)){const d=Math.hypot(o.x-s.x,o.y-s.y);if(d<bd){bd=d;tg={t:"b",id:o.id};}}
    for(const R of G.regs)if(en(R.s,s.s)&&!(R.fly>0)&&R.m.some(m=>!m.dead)){const d=Math.hypot(R.x-s.x,R.y-s.y)+(s.ord.shore===2?-60:25);if(d<bd){bd=d;tg={t:"r",id:R.id};}}if(tg){const T=nv_land(tg);if(T)return[T,tg];}}
  return[null,null];}
const dist_=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z||0);
// Japanese battleships: Type 3 shells from the main guns at a group of aircraft coming in, and their bursts
function nv_bees(s,dt){const B=NV.bee,S=nv_S();if(s.bees)s.bees=s.bees.filter(q=>{if((q.t-=dt)>0)return true;nv_ev("bee",{x:q.x,y:q.y,z:q.z,id:s.id});for(const p of S.planes)if(!p.dead&&p.s===q.sd&&p.st!=="roll"&&p.st!=="trap"&&Math.hypot(p.x-q.x,p.y-q.y)<B.r&&Math.abs(p.z-q.z)<B.h&&nv_rnd()<B.p)nv_planeHurt(p,B.d,s);return false;});
  s.bt=(s.bt||0)-dt;if(s.bt>0)return;s.bt=1;s.bh=null;if(s.mute||nv_target(s.tg))return;let bd=B.rg[1];for(const p of S.planes)if(!p.dead&&nv_en(p.s,s.s)&&p.t!=="f"&&p.job==="strike"&&(p.st==="go"||p.st==="dv")&&p.z>8&&!nv_mixed(p,s.s)){const e=dist_(p,s);if(e>B.rg[0]&&e<bd&&!S.planes.some(f=>f.s===s.s&&!f.dead&&f.z>3&&Math.hypot(f.x-p.x,f.y-p.y)<B.r+15)){bd=e;s.bh=p;}}}
function nv_guns(s,dt){const M=nv_M(s),d=NV.ships[s.k];if(!M.guns.length)return;const S=nv_S();if(s.n==="jp"&&d.main==="g16"&&typeof SB!=="undefined"&&SB)nv_bees(s,dt);
  s.pt=(s.pt||0)-dt;if(s.pt<=0||!nv_target(s.tg)){s.pt=1.2;const rg=NV.guns[d.main||d.sec].rg*nv_fx(s,"range")/* special */;s.pk=d.main||d.sec;const[T,tg]=nv_pick(s,rg);s.tg=tg;
    // the secondary battery may take a nearer ship of its own
    s.tg2=null;if(d.main&&d.sec){const[T2,tg2]=nv_pick({...s,ord:{},pk:d.sec,tg:s.tg2},NV.guns[d.sec].rg*nv_fx(s,"range"));if(tg2&&(!tg||tg2.id!==tg.id||tg2.t!==tg.t))s.tg2=tg2;}}
  const T=nv_target(s.tg),T2=nv_target(s.tg2);let wait=0;s.vz=T&&!T.land?nv_vis(s,T,d.main||d.sec):1;const vz2=T2&&!T2.land?nv_vis(s,T2,d.sec||d.main):0;const rdy=[];
  for(let i=0;i<M.guns.length;i++){const q=M.guns[i],m=s.g[i],gk=NV.gunOf(s.k,q[0]),g=NV.guns[gk],main=q[0]!=="dp5"||!d.main&&0;m.cd-=dt;m.rc=Math.max(0,m.rc-dt*1.4);if(m.off)continue;
    let X=main?T:(T2||T),tg=main?s.tg:(T2?s.tg2:s.tg),rest=-q[4],want=rest,el=.04,ok=0,air=null;
    if(X&&(Math.hypot(X.x-s.x,X.y-s.y)>g.rg*nv_fx(s,"range")/* special */||!X.land&&!(X===T?s.vz:vz2)))X=null;
    // dual purpose guns turn on aircraft when no ship or shore target is in reach
    // aircraft come first for them: attackers before fighters, high ones before low ones (the lighter guns look after those)
    if(g.air&&s.ap&&s.ap.length&&gk==="g5"&&!(d.main==="g5"&&X&&i%2)){let bs=0;for(const p of s.ap){if(X&&!((p.st==="go"||p.st==="dv"||p.st==="drop")&&p.job==="strike"))continue;const e=Math.hypot(p.x-s.x,p.y-s.y,p.z);if(e>=(d.main==="g5"&&X?150:nv_air(s,gk).rg))continue;const w=(p.t==="f"?.4:1)*(p.z>27?1.4:1)*(1.3-e/nv_air(s,gk).rg);if(w>bs){bs=w;air=p;}}if(air)X=null;}
    const bee=!X&&!air&&gk==="g16"&&s.bh&&!s.bh.dead;if(bee)air=s.bh;
    if(X||air){const o=X||air,[b,dist]=nv_bear(s,q,o.x,o.y),df=nv_wrap(b-rest);if(Math.abs(df)<=q[5]){want=b;ok=1;el=air?nv_cl(Math.atan2(air.z,dist),.1,1.25):.04+.5*Math.pow(dist/g.rg,1.3)*(gk==="g16"?.75:1);}}
    // train without ever swinging through the blind arc
    const cur=nv_wrap(m.a-rest),dst=nv_wrap(want-rest),st=g.tr*dt*(gk==="g16"?1.5:1.3),mv=nv_cl(dst-cur,-st,st);m.a=nv_wrap(rest+cur+mv);m.el+=nv_cl(el-m.el,-g.el*dt,g.el*dt);
    if(!ok)continue;const on=Math.abs(dst-cur)<.035;
    if(bee){if(on&&m.cd<=0){m.cd=NV.bee.rl*nv_r2(.95,1.05);m.rc=1;const[mx,my]=nv_at(s,q[1]+Math.cos(m.a)*q[7],q[3]+Math.sin(m.a)*q[7]);nv_ev("fire",{id:s.id,i,gk,x:mx,y:my,z:q[2]*nv_sc(s),a:s.a+m.a,nb:q[6]});const t=dist_(air,s)/g.v*.8;(s.bees=s.bees||[]).push({t,x:air.x+Math.cos(air.a)*air.v*t+nv_r2(-16,16),y:air.y+Math.sin(air.a)*air.v*t+nv_r2(-16,16),z:air.z+nv_r2(-5,5),sd:air.s});}continue;}
    if(air){if(on&&m.cd<=0){m.cd=g.rl*1.1/(s.mul.aa||s.mul.rof)/* damage run */;m.rc=1;const e=Math.hypot(air.x-s.x,air.y-s.y),hit=nv_rnd()<nv_hitAir(s,gk,air,e)*q[6];nv_ev("flak",{id:s.id,i,x:air.x,y:air.y,z:air.z,hit,pid:air.id,nb:q[6]});if(hit)nv_planeHurt(air,g.air.d,s);nv_frag(air,s);}continue;}
    if(main&&m.cd<=0&&!on&&Math.abs(dst-cur)/(g.tr*1.4)<2.5)wait=1;if(on&&m.cd<=0)rdy.push([i,X,tg,main]);}
  // the main battery waits a moment for a turret that is nearly on, so the salvo goes off together
  let k=0;for(const[i,X,tg,main]of rdy){if(main&&wait&&d.main)continue;nv_fire(s,i,X,tg);if(main)s.g[i].cd+=k++*.03;}
  if(d.mg&&typeof G!=="undefined"&&G&&G.regs){s.mg.cd-=dt;if(s.mg.cd<=0){s.mg.cd=NV.guns.mg.burst;const g=NV.guns.mg;let b=null,bd=g.rg;for(const R of G.regs)if(en(R.s,s.s)&&!(R.fly>0))for(const m of R.m){const e=Math.hypot(m.x-s.x,m.y-s.y);if(!m.dead&&e<bd){bd=e;b=[R,m];}}if(b){nv_ev("mg",{id:s.id,x:s.x,y:s.y,tx:b[1].x,ty:b[1].y});if(nv_rnd()<.5)hurtM(b[0],b[1],g.d,"b",{s:s.s,fx:s.x,fy:s.y});}}}}
// ---------- light anti-aircraft ----------
// guns hold their fire at an enemy aircraft that own fighters are fighting, so as not to hit them. A diver or a torpedo plane on its last run is fired at all the same: the fighters break off there
const nv_mixed=(p,side)=>!(p.st==="dv"||p.st==="drop"||p.t==="t"&&p.in)&&nv_S().planes.some(f=>f.t==="f"&&f.s===side&&!f.dead&&(f.st==="cap"||f.job==="esc")&&Math.hypot(f.x-p.x,f.y-p.y)<NV.cap.hold);
// the nearest enemy ship the light guns can reach and see (sea battles only)
function nv_closeT(s,dt){if(typeof SB==="undefined"||!SB)return null;s.ctt=(s.ctt||0)-dt;if(s.ctt<=0){s.ctt=.6;s.cid=null;let bd=nv_air(s,"aa40").rg+nv_len(s)*.4;for(const o of nv_S().ships)if(nv_live(o)&&nv_en(o.s,s.s)){const e=Math.hypot(o.x-s.x,o.y-s.y);if(e<bd&&nv_vis(s,o,"g5")){bd=e;s.cid=o.id;}}}return s.cid==null?null:nv_target({t:"s",id:s.cid});}
function nv_aa(s,dt){if(s.mute)return;/* sea: practice target */const M=nv_M(s).aa;if(!M.length)return;const L=s.ap||[],C=nv_closeT(s,dt);for(let i=0;i<M.length;i++){const q=M[i],m=s.aa[i];if(m.off)continue;m.cd-=dt;const gk=q[0]===1?"aa20":"aa40",g=NV.guns[gk];
    let p=null,bd=nv_air(s,gk).rg,bb=0,be=0;if(L.length){const[px,py]=nv_at(s,q[1],q[3]),out=Math.abs(q[3])>1.6?(q[3]>0?1.5708:-1.5708):null;
      for(const o of L){if(!nv_layer(gk,o.z,s))continue;const e0=Math.hypot(o.x-px,o.y-py,o.z),e=o.t==="f"?e0*1.8+20:e0;if(e>=bd)continue;const b=nv_wrap(Math.atan2(o.y-py,o.x-px)-s.a);if(out!=null&&Math.abs(nv_wrap(b-out))>1.9)continue;bd=e;p=o;bb=b;be=Math.asin(nv_cl((o.z-q[2]*nv_sc(s))/(e+.01),0,1));}}
    if(!p&&C&&!L.length){const K=NV.close[gk],R=nv_air(s,gk).rg*K.rg,[px,py]=nv_at(s,q[1],q[3]),e=Math.hypot(C.x-px,C.y-py),b=nv_wrap(Math.atan2(C.y-py,C.x-px)-s.a),out=Math.abs(q[3])>1.6?(q[3]>0?1.5708:-1.5708):null;
      if(e<R&&(out==null||Math.abs(nv_wrap(b-out))<1.7)){m.tp=0;const da=nv_wrap(b-m.a),st=g.tr*dt;m.a=nv_wrap(m.a+nv_cl(da,-st,st));m.el+=nv_cl(.03+.05*e/R-m.el,-g.el*dt,g.el*dt);
        if(m.cd<=0&&Math.abs(da)<.12&&Math.abs(m.el-.05)<.12){m.cd=g.burst*nv_r2(1,1.6)/(s.mul.aa||s.mul.rof);const Q=nv_M(C),hit=nv_rnd()<(K.p[0]+(K.p[1]-K.p[0])*e/R)*Math.min(1.1,Math.sqrt(NV.ships[C.k].size)),lx=nv_r2(-.42,.42)*Q.len,lz=nv_r2(-.4,.4)*Q.beam;nv_ev("aas",{id:s.id,i,sid:C.id,lx,lz,hit,n:q[0]});if(hit)nv_damage(C,K.d*(q[0]===4?1.5:1),"aa",nv_rnd()<NV.close.fx?{lx,lz}:{});}continue;}}
    if(!p){m.tp=0;m.el+=nv_cl(.4-m.el,-dt,dt);continue;}m.tp=p.id;const da=nv_wrap(bb-m.a),st=g.tr*dt;m.a=nv_wrap(m.a+nv_cl(da,-st,st));m.el+=nv_cl(nv_cl(be,0,1.4)-m.el,-g.el*dt,g.el*dt);
    if(m.cd<=0&&Math.abs(da)<.12){m.cd=g.burst*nv_r2(.75,1.3)/(s.mul.aa||s.mul.rof)/* damage run */;const hit=nv_rnd()<nv_hitAir(s,gk,p,bd)*(q[0]===4?1.5:q[0]===2?1:1);nv_ev("aa",{id:s.id,i,pid:p.id,x:p.x,y:p.y,z:p.z,hit,n:q[0]});if(hit)nv_planeHurt(p,nv_air(s,gk).d,s);}}}
// ---------- steering ----------
function nv_move(s,dt){const S=nv_S(),d=NV.ships[s.k],o=s.ord;let want=s.a,sp=0;const T=nv_target(s.tg)||nv_target(o.tg);
  if(o.mv){const dx=o.mv[0]-s.x,dy=o.mv[1]-s.y,q=Math.hypot(dx,dy);if(q<nv_len(s)*.4){if(o.auto)delete o.mv;else s.ord={hold:1};}else{want=Math.atan2(dy,dx);sp=1;}}
  else if(o.auto){let E=T;if(!E||E.land&&!o.shore){let bd=1e9;for(const e of S.ships)if(nv_live(e)&&nv_en(e.s,s.s)){const q=Math.hypot(e.x-s.x,e.y-s.y);if(q<bd){bd=q;E=e;}}}
    if(E){const q=Math.hypot(E.x-s.x,E.y-s.y),b=Math.atan2(E.y-s.y,E.x-s.x),side=s.sd||(s.sd=nv_wrap(b-s.a)>0?-1:1);
      if(s.k==="carrier"||s.k==="landing"){if(!E.land&&q<NV.cap.keep){want=b+Math.PI;sp=1;s.flee=[E.x,E.y];}else{sp=q>NV.cap.keep*2.2?.4:0;s.flee=null;if(!sp)want=b+Math.PI;}}
      else{const rg=NV.guns[d.main||d.sec].rg,pref=E.land?rg*.8:rg*(d.pref||.7)*(o.close||1),u=nv_cl((q-pref)/(rg*.35),-1,1);want=b+side*(1.5-u*.95);sp=E.land&&q<pref?.35:1;}}}
  const B=S.box;if(B){const la=nv_len(s)*.7+20,ok=a=>{const x=s.x+Math.cos(a)*la,y=s.y+Math.sin(a)*la;return x>B[0]&&y>B[1]&&x<B[2]&&y<B[3];};if(!ok(want)){let best=null,bs=-1e9;const E=s.flee;for(let i=0;i<16;i++){const a=i*.3927;if(!ok(a))continue;const sc=E?Math.hypot(s.x+Math.cos(a)*la-E[0],s.y+Math.sin(a)*la-E[1]):Math.cos(a-want);if(sc>bs){bs=sc;best=a;}}want=best??Math.atan2((B[1]+B[3])/2-s.y,(B[0]+B[2])/2-s.x);}}
  // a torpedo coming: turn to run alongside its track ("combing")
  const see=s.ai?NV.dodge[s.skill||"normal"]||NV.dodge.normal:o.dodge?NV.dodge.hard:0;s.dt=(s.dt||0)-dt;if(s.dt<=0){s.dt=.35;s.ev=null;if(s.k!=="landing"&&see)for(const t of S.torps){if(!nv_en(t.s,s.s))continue;const dx=s.x-t.x,dy=s.y-t.y,c=Math.cos(t.a),n=Math.sin(t.a),al=dx*c+dy*n,ac=-dx*n+dy*c;if(al>0&&al<see&&Math.abs(ac)<nv_len(s)*.75+al*.3){s.ev=t.a;if(!t.w){t.w=1;nv_ev("twarn",{id:s.id,x:t.x,y:t.y});}break;}}}
  if(s.ev!=null&&!(o.nododge)){const a1=nv_wrap(s.ev-s.a),a2=nv_wrap(s.ev+Math.PI-s.a);want=s.a+(Math.abs(a1)<Math.abs(a2)?a1:a2);sp=1;}
  if(d.shore&&typeof G!=="undefined"&&G&&G.M&&G.M.sea&&typeof jg_seaD==="function"){const la=nv_len(s)*.6+8,ax=s.x+Math.cos(want)*la,ay=s.y+Math.sin(want)*la;if(jg_seaD(G.M,ax,ay)<d.shore){const here=jg_seaD(G.M,s.x,s.y);let best=null,bd=here;for(let i=0;i<8;i++){const a=i*.785,e=jg_seaD(G.M,s.x+Math.cos(a)*la,s.y+Math.sin(a)*la);if(e>bd){bd=e;best=a;}}if(best!=null&&here<d.shore*1.15){want=best;sp=Math.max(sp,.4);}else if(here<d.shore*1.15)sp=0;else{sp=0;}s.aground=1;}else s.aground=0;}
  // flying off and landing on: the carrier must hold a steady course at reduced speed while aircraft are on the deck run or in the groove
  let ops=1,opt=1;if(s.air){s.fo=(s.fo||0)-dt;if(s.fo<=0){s.fo=.5;s.ops=s.air.q.length>0||S.planes.some(p=>p.cv===s.id&&(p.st==="roll"||p.st==="app"||p.st==="trap"))?1:0;}if(s.ops){ops=NV.deck.opsSp;opt=NV.deck.opsTurn;}}
  const top=d.sp*s.mul.sp*ops,tv=sp*top;s.v+=nv_cl(tv-s.v,-dt*.9,dt*.7);const da=nv_wrap(want-s.a),tr=opt*d.turn*s.mul.turn*(.35+.65*Math.abs(s.v)/d.sp)*dt;s.rud=nv_cl(da/.3,-1,1);s.a=nv_wrap(s.a+nv_cl(da,-tr,tr));s.x+=Math.cos(s.a)*s.v*dt;s.y+=Math.sin(s.a)*s.v*dt;}
// ---------- carriers ----------
const nv_ready=(c,t)=>{const S=nv_S();return c.air?c.air.sl[t].reduce((n,v)=>n+(v>=0&&v<=S.t?1:0),0):0;};
// queue n aircraft of one type. job: "strike" (needs a target), "cap" (cover), "esc" (escort the strike)
// aircraft of one type that stand on this carrier's deck
const nv_deckN=(s,t)=>{const D=s.sp&&typeof SPC!=="undefined"&&SPC.ships[s.sp];return(D&&D.deckN||NV.parkN)[t]??99;};
function nv_launch(c,t,tg,n=1,job="strike"){if(!nv_live(c)||!c.air)return 0;const S=nv_S();let k=0;const L=c.air.sl[t];for(let i=L.length-1;i>=0&&k<n;i--)if(L[i]>=0&&L[i]<=S.t){L[i]=-1;c.air.q.push({t,slot:i,tg,job,side:k%2?1:-1});k++;}return k;}
function nv_strike(c,tg,o={}){const n0=c.air?c.air.q.length:0;let n=0;const sea=tg.t==="s";for(const t of o.types||["d","t","b"]){if(t==="t"&&!sea)continue;n+=nv_launch(c,t,tg,99);}if(n&&o.esc!==0){const e=Math.min(c.air.esc,nv_ready(c,"f"));if(e)nv_launch(c,"f",tg,e,"esc");}if(n)nv_wave(c,c.air.q.slice(n0));return n;}
// enemy aircraft coming in: every ready fighter goes up at once, also when no cover was ordered; without cover they land again when the sky is clear
function nv_scramble(c,dt){const A=c.air;A.al=(A.al||0)-dt;if(A.al>0)return;A.al=1;const S=nv_S();let n=0;for(const p of S.planes)if(!p.dead&&nv_en(p.s,c.s)&&p.z>4&&p.st!=="rtb"&&p.st!=="out"&&Math.hypot(p.x-c.x,p.y-c.y)<NV.cap.alarm)n++;
  if(n){if(!A.alarm){A.alarm=1;nv_ev("scramble",{id:c.id,x:c.x,y:c.y});}A.at=S.t;const up=S.planes.filter(p=>p.cv===c.id&&p.job==="cap").length+A.q.filter(q=>q.job==="cap").length,w=Math.min(A.sl.f.length,Math.max(4,n+2))-up;if(w>0){const k=A.q.length;nv_launch(c,"f",null,w,"cap");A.q.unshift(...A.q.splice(k));}}
  else if(A.alarm&&S.t-A.at>12){A.alarm=0;if(!A.screen)nv_screen(c,0);}}
function nv_screen(c,on=1){if(!c.air)return;c.air.screen=on?1:0;if(on){const up=nv_S().planes.filter(p=>p.cv===c.id&&p.job==="cap").length+c.air.q.filter(q=>q.job==="cap").length,n=Math.ceil((c.air.sl.f.length-c.air.esc)*NV.cap.up)-up;if(n>0)nv_launch(c,"f",null,n,"cap");}else for(const p of nv_S().planes)if(p.cv===c.id&&p.job==="cap")p.st="rtb";}
function nv_deck(c,dt){const S=nv_S(),A=c.air;A.cd-=dt*(typeof adOn==="function"&&adOn(c.s,"Strike Back")?Math.max(1,c.mul.launch):c.mul.launch)*nv_fx(c,"launch");if(!A.q.length||A.cd>0||A.block>S.t&&!(typeof adOn==="function"&&adOn(c.s,"Strike Back")))return;const q=A.q.shift(),D=nv_M(c).deck/* special */,P=NV.planes[q.t];A.cd=NV.deck.gap;
  const p={id:S.id++,s:c.s,n:c.n,t:q.t,cv:c.id,slot:q.slot,job:q.job,wv:q.wv,wi:q.wi,lk:q.lk,ap:q.ap,want:q.want,tg:q.tg,side:q.side,hp:P.hp,x:c.x,y:c.y,z:D.y*NV.scale,a:c.a,v:0,st:"roll",lx:NV.deck.run,lz:0,load:1,w:0,bk:0,pi:0,br:0,pass:0,cd:0};S.planes.push(p);nv_st("up_"+q.t);nv_ev("launch",{id:p.id,cv:c.id});}
// the carrier's own judgement (AI sides, and a player's carrier left on automatic): keep the screen up, send a strike when enough aircraft are ready.
// Target: the enemy ship worth most for the anti-aircraft fire that guards it; big ships first, cruisers and their neighbours avoided.
function nv_cvAI(c,dt){const S=nv_S(),A=c.air,sk_=NV.skill[c.skill]||NV.skill.hard;c.ct=(c.ct||0)-dt;if(c.ct>0)return;c.ct=2.5;if(!A.noscreen&&!A.screen)nv_screen(c,1);
  const rd=nv_ready(c,"d")+nv_ready(c,"t")+nv_ready(c,"b"),all=Math.max(3,[...A.sl.d,...A.sl.t,...A.sl.b].filter(v=>v<S.t+25).length-1),out=S.planes.some(p=>p.cv===c.id&&p.job==="strike")||A.q.some(q=>q.job==="strike");if(out||rd<Math.min(NV.cap.wave,all)*sk_.wave)return;
  let b=null,bs=0;for(const e of S.ships){if(!nv_live(e)||!nv_en(e.s,c.s)||typeof SB!=="undefined"&&SB&&(!sKnown(c,e)||Math.hypot(e.x-c.x,e.y-c.y)>sReach(c,"t")))continue;let aa=0;for(const o of S.ships)if(nv_live(o)&&!nv_en(o.s,e.s)){const q=Math.hypot(o.x-e.x,o.y-e.y);if(q<90)aa+=NV.ships[o.k].aa*(o===e?1:.5);}
    const sc=NV.ships[e.k].cost*NV.ships[e.k].size/(1+aa*.5)*(1.3-.3*e.hp/e.mx)*(c.atg===e.id?1.2:1)*(Math.hypot(e.x-c.x,e.y-c.y)<NV.cap.keep*1.4?2.2:1)*(1+nv_rnd()*sk_.err);if(sc>bs){bs=sc;b=e;}}
  if(b){c.atg=b.id;typeof SB!=="undefined"&&SB?sSendStrike(c,{t:"s",id:b.id}):nv_strike(c,{t:"s",id:b.id});}}
// ---------- groups: every strike is one formation ----------
// All aircraft sent off together carry the same number (wv). They circle over their carrier until the last one is up, fly out in a vee behind one leader,
// look for the enemy together, and only break up to attack. gr: {id: {n, t0, go, brk, c}}
function nv_wave(c,L){if(!L.length)return;const S=nv_S();S.gr=S.gr||{};S.gi=(S.gi||0)+1;S.gr[S.gi]={n:L.length,t0:S.t,go:0,brk:0,c:c.id,s:c.s};L.forEach((q,i)=>{q.wv=S.gi;q.wi=i;});}
const nv_mates=p=>nv_S().planes.filter(o=>o.wv===p.wv&&!o.dead&&!o.gone);
const NV_GF={wait:75,ring:60,gap:13,brk:210}; // longest wait over the fleet, the circle, distance between aircraft, distance to the target at which the group breaks up
// is this plane still kept by its group? then the group flies it
function nv_group(p,dt,v){const S=nv_S(),W=p.wv&&S.gr&&S.gr[p.wv];if(!W||W.brk)return false;const P=NV.planes[p.t],c=nv_byId(S.ships,p.cv);
  if(!W.go){const L=nv_mates(p),q=nv_live(c)&&c.air?c.air.q.some(o=>o.wv===p.wv):false,up=L.every(o=>o.st!=="roll"&&o.st!=="up");if(!nv_live(c)||(!q&&up)||S.t-W.t0>NV_GF.wait)W.go=1;
    else{ // one ring, all the same way round, evenly spaced, each type on its own level
      const i=Math.max(0,L.indexOf(p)),w=S.t*P.sp/NV_GF.ring+i/Math.max(6,W.n)*6.283;const cs=Math.cos(w),sn=Math.sin(w),R=NV_GF.ring+(p.t==="f"?14:0);nv_fly(p,c.x+cs*R,c.y+sn*R,dt,v*(.85+.3*nv_cl(Math.hypot(c.x+cs*R-p.x,c.y+sn*R-p.y)/40,0,1)),1.9);nv_alt(p,P.alt,dt,nv_cr());p.fu!=null&&(p.fu-=dt);return true;}}
  const L=nv_mates(p).filter(o=>o.st==="go"),A=L.find(o=>o.id===W.ld&&o.job==="strike")||L.find(o=>o.job==="strike");if(!A)return false;W.ld=A.id;if(A===p)return false;
  // the others: a vee behind the leader, fighters above it
  const F=L.filter(o=>o!==A),i=F.indexOf(p),r=(i>>1)+1,sd=i%2?1:-1,cs=Math.cos(A.a),sn=Math.sin(A.a),bx=-r*NV_GF.gap*.9,by=sd*r*NV_GF.gap*.8,gx=A.x+cs*(bx+26)-sn*by,gy=A.y+sn*(bx+26)+cs*by,al=(gx-26*cs-p.x)*cs+(gy-26*sn-p.y)*sn;
  nv_fly(p,gx,gy,dt,(A.v||v)*nv_cl(1+al/70,.72,1.35),2);nv_alt(p,A.z+(p.t==="f"?5:0)+(i%3)*.5,dt,8);p.fu!=null&&(p.fu-=dt);if(p.fu==null&&typeof SB!=="undefined"&&SB)p.fu=NV.fuel[p.t]*(c?nv_fx(c,"far")*(NV.far[c.n]||1):1);return true;}
// the group breaks up over the enemy. On seek and destroy it shares itself out over every enemy ship in sight; sent at one ship, it goes for that one
function nv_break(p,T){const S=nv_S(),W=S.gr&&S.gr[p.wv];if(!W||W.brk)return;W.brk=1;const L=nv_mates(p).filter(o=>o.job==="strike"&&o.load);nv_ev("break",{x:p.x,y:p.y,s:p.s});
  if(p.lk&&p.lk.r||!p.tg||!p.tg.id||p.hu){const see=typeof SB!=="undefined"&&SB?SEA.pl.see2*1.15:260,E=S.ships.filter(e=>nv_live(e)&&nv_en(e.s,p.s)&&Math.hypot(e.x-p.x,e.y-p.y)<see);if(T&&!E.includes(T))E.push(T);if(!E.length)return;for(const o of L)nv_share(o,E,L);}
  else for(const o of L)o.tg={...p.tg};}
// the ship this plane should take, counting how many are already on each: big ships draw more, nobody is left out
function nv_share(o,E,L){let b=null,bs=-1;for(const e of E){const on=L.reduce((n,q)=>n+(q!==o&&q.sh===e.id?1:0),0),d=NV.ships[e.k],v=(d.cost||100)*(o.t==="f"?(d.arm==="none"||e.k==="destroyer"||e.k==="carrier"?1.6:.5):o.t==="t"?(e.k==="destroyer"?.35:1.2):1)*(1.25-.25*e.hp/e.mx)/(1+on*1.1);if(v>bs){bs=v;b=e;}}if(b){o.sh=b.id;o.tg={t:"s",id:b.id};o.in=0;o.wt=0;}}
// fighters never fly past an enemy: anything in the air close by, on the way out, over the target or going home, and always the one that is shooting at them
function nv_dogf(p,dt,v){if(p.t!=="f"||p.job==="cap"||p.st==="cap")return false;const S=nv_S(),c=nv_byId(S.ships,p.cv);if(p.fu!=null&&c&&p.fu<Math.hypot(c.x-p.x,c.y-p.y)/v*1.12+4)return false;let e=null,bd=p.st==="rtb"?48:62;
  if(p.hb&&S.t-p.ht<8){const o=nv_byId(S.planes,p.hb);if(o&&!o.dead&&!o.gone&&o.st!=="trap"&&Math.hypot(o.x-p.x,o.y-p.y)<140)e=o;}
  if(!e)for(const o of S.planes){if(o.dead||!nv_en(o.s,p.s)||o.st==="roll"||o.st==="trap"||o.st==="app")continue;const q=Math.hypot(o.x-p.x,o.y-p.y)+(o.t==="f"?0:14);if(q<bd){bd=q;e=o;}}
  if(!e)return false;p.fu!=null&&(p.fu-=dt);const o=p.slot*2.4,r=Math.hypot(e.x-p.x,e.y-p.y)>40?16:7;nv_fly(p,e.x+Math.cos(o)*r,e.y+Math.sin(o)*r,dt,v*1.08,2.04);nv_alt(p,Math.max(6,e.z),dt,9);return true;}
// ---------- aircraft ----------
function nv_fly(p,gx,gy,dt,v,tr=1.2){let da=nv_wrap(Math.atan2(gy-p.y,gx-p.x)-p.a);const st=tr*dt;p.bk+=(nv_cl(da,-1,1)-p.bk)*Math.min(1,dt*3);p.a=nv_wrap(p.a+nv_cl(da,-st,st));p.v+=nv_cl(v-p.v,-dt*9,dt*7);p.x+=Math.cos(p.a)*p.v*dt;p.y+=Math.sin(p.a)*p.v*dt;return da;}
const nv_alt=(p,z,dt,r=7)=>{const o=p.z;p.z+=nv_cl(z-p.z,-r*dt,r*dt);p.pi+=(nv_cl(Math.atan2(p.z-o,Math.max(.01,p.v*dt)),-1.25,.6)-p.pi)*Math.min(1,dt*4);};
function nv_bombLand(side,x,y,w,T,hit){const b=hit&&T&&T.b?T.b:null;nv_landHit(side,x,y,w,b);}
function nv_plane(p,dt){const S=nv_S(),P=NV.planes[p.t],c=nv_byId(S.ships,p.cv),D=(c&&nv_M(c).deck||NV.mounts.carrier.deck)/* special */,k=NV.scale,dy=D.y*k;p.cd-=dt;
  if(p.st==="roll"){if(!nv_live(c)){p.dead=1;return;}p.lx+=p.v*dt/k;p.v=Math.min(P.sp*.8,p.v+11*dt);const[x,y]=nv_at(c,p.lx,0);p.x=x;p.y=y;p.a=c.a;p.z=dy;if(p.lx>=D.x1-4){p.st="up";p.w=2.2;p.v+=c.v;}return;}
  if(p.st==="trap"){if(!nv_live(c)){p.dead=1;return;}p.v=Math.max(0,p.v-P.sp*.7*dt/1);p.lx+=p.v*dt/k;const[x,y]=nv_at(c,p.lx,0);p.x=x;p.y=y;p.a=c.a;p.z=dy;p.pi*=.8;p.bk*=.8;if(p.v<=.01){p.w-=dt;if(p.w<=0){p.gone=1;const hurt=p.hp<P.hp*.65;nv_st((hurt?"hurt_":"back_")+p.t);nv_slot(p,(hurt?NV.deck.repair:NV.deck.rearm)/nv_fx(c,"rearm"));}}return;}
  const v=P.sp;
  if(p.st==="up"){p.w-=dt;nv_fly(p,p.x+Math.cos(p.a)*50,p.y+Math.sin(p.a)*50,dt,v);nv_alt(p,P.alt,dt,nv_cr());if(p.w<=0)p.st=p.rc?"rtb":p.job==="cap"?"cap":"go";return;}
  if(p.st==="kz"){nv_kamiFly(p,dt);return;}
  // fighters: shoot at enemy aircraft ahead
  if(p.t==="f"&&p.cd<=0){let b=null,bd=30;for(const o of S.planes){if(o.dead||!nv_en(o.s,p.s)||o.st==="roll"||o.st==="trap")continue;const e=Math.hypot(o.x-p.x,o.y-p.y,o.z-p.z);if(e<bd&&Math.abs(nv_wrap(Math.atan2(o.y-p.y,o.x-p.x)-p.a))<.7){bd=e;b=o;}}if(!b)for(const o of sScouts_(p.s,p.x,p.y,34))if(Math.abs(nv_wrap(Math.atan2(o.y-p.y,o.x-p.x)-p.a))<.7)b=o;
    if(b){p.cd=.3;nv_ev("dog",{id:p.id,tid:b.id,x:b.x,y:b.y,z:b.z});if(nv_rnd()<NV.dog.p*(b.t==="f"?NV.dog.vsF:1)*(p.job==="cap"&&c&&Math.hypot(c.x-p.x,c.y-p.y)<NV.cap.homeR?NV.cap.home:1)*(b.job==="strike"&&b.t!=="f"&&!nv_escorted(b)?NV.dog.alone:1))nv_planeHurt(b,(typeof KIT!=="undefined"?KIT[p.n].f[2]:80),p);}else p.cd=.12;}
  if((p.st==="go"||p.st==="rtb"||p.st==="out"||p.st==="up"&&p.z>14)&&nv_dogf(p,dt,v))return;
  if(p.st==="go"&&nv_group(p,dt,v))return;
  if(p.st==="cap"||p.job==="esc"&&p.st==="go"){ // cover: orbit the carrier (or stay with the strike) and go for enemy aircraft that come near
    let ward=c;if(p.job==="esc"){ward=null;for(const o of S.planes)if(o.cv===p.cv&&!o.dead&&o.job==="strike"&&o.st!=="rtb"&&o.st!=="app"&&o.st!=="trap"){ward=o;break;}if(!ward){p.st="rtb";return;}}
    if(!ward||ward.gone){p.st="rtb";return;}let e=null,bd=p.job==="esc"?NV.cap.esc:NV.cap.r;for(const o of S.planes){if(o.dead||!nv_en(o.s,p.s)||o.st==="roll"||o.st==="trap")continue;if(p.job==="esc"&&o.t!=="f")continue;const q=Math.hypot(o.x-ward.x,o.y-ward.y)-(o.t==="f"?0:25);if(q<bd){bd=q;e=o;}}
    // an enemy fighter close by has to be dealt with first: this is how escorts tie the screen down
    if(p.hb&&S.t-p.ht<8){const o=nv_byId(S.planes,p.hb);if(o&&!o.dead&&!o.gone&&o.st!=="trap"&&Math.hypot(o.x-p.x,o.y-p.y)<160)e=o;}/* the one that shot at it */else{let fd=NV.cap.tie;for(const o of S.planes){if(o.dead||o.t!=="f"||!nv_en(o.s,p.s)||o.st==="roll"||o.st==="trap")continue;const q=Math.hypot(o.x-p.x,o.y-p.y);if(q<fd){fd=q;e=o;}}}
    // nothing else about: an enemy scout near the fleet. Two or three fighters are enough for him
    if(!e&&p.job!=="esc"&&p.slot<3)e=sScouts_(p.s,ward.x,ward.y,NV.cap.r*1.5)[0]||null;
    if(e){const o=p.slot*2.4,r=Math.hypot(e.x-p.x,e.y-p.y)>40?16:7;nv_fly(p,e.x+Math.cos(o)*r,e.y+Math.sin(o)*r,dt,v*1.08,2.04);nv_alt(p,e.z,dt,9);}else if(p.job==="esc"){const cs=Math.cos(ward.a),sn=Math.sin(ward.a);nv_fly(p,ward.x+cs*(24-(p.slot>>1)*15)-sn*14*p.side,ward.y+sn*(24-(p.slot>>1)*15)+cs*14*p.side,dt,v*(Math.hypot(ward.x-p.x,ward.y-p.y)>30?1.2:.9),2);nv_alt(p,ward.z+4,dt,8);}
    else{p.oa=(p.oa??p.slot*1.6+p.cv*.8)+dt*.32;nv_fly(p,ward.x+Math.cos(p.oa)*55,ward.y+Math.sin(p.oa)*55,dt,v,2);nv_alt(p,P.alt,dt);if(!c.air.screen)p.st="rtb";}return;}
  if(p.st==="go"&&p.job==="strike"&&typeof SB!=="undefined"&&SB&&sStrike(p,dt))return;// sea: the way out, the search, fuel
  if(p.st==="go"){const T=nv_target(p.tg);if(!T){p.st="rtb";return;}const q=Math.hypot(T.x-p.x,T.y-p.y);
    if(p.wv&&S.gr&&S.gr[p.wv]&&!S.gr[p.wv].brk){if(q>NV_GF.brk){nv_fly(p,T.x,T.y,dt,v,1.3);nv_alt(p,P.alt,dt,nv_cr());return;}nv_break(p,T);return;}
    if(p.t==="d"){nv_fly(p,T.x,T.y,dt,v);nv_alt(p,P.alt,dt);if(q<P.alt*.62&&(T.land||!(T.dvt>S.t-.75))){T.dvt=S.t;p.st="dv";nv_ev("dive",{id:p.id,x:p.x,y:p.y});}}
    else if(p.t==="t"){ // work round to one bow of the target, come down to the water, then run in straight
      const w=T.scr>=2?NV.torpFar:NV.pw.torp,ta=T.a??0,wa=(p.ap!=null?p.ap+p.side*.22:ta+p.side*1.15)+p.side*(p.slot>>1)*.2,wx=T.x+Math.cos(wa)*w.drop*1.9,wy=T.y+Math.sin(wa)*w.drop*1.9;if(!p.in){p.wt=(p.wt||0)+(q<900?dt:0);if(Math.hypot(wx-p.x,wy-p.y)<46||p.wt>7&&q>w.drop*1.2&&q<w.drop*2.6)p.in=1;}
      nv_alt(p,q<w.drop+(nv_cr()>5?190:110)?2.6:P.alt,dt,nv_cr());if(!p.in)nv_fly(p,wx,wy,dt,v);else{const tv=T.v||0,fl=q/w.sp*.9,le=p.le??(p.le=T.land?1:1+nv_r2(-1,1)*NV.pw.torp.lead)/* how well he judges the speed of a ship under way: seldom right */,ax=T.x+Math.cos(ta)*tv*fl*le,ay=T.y+Math.sin(ta)*tv*fl*le;const da=nv_fly(p,ax,ay,dt,v*.92,1.3);
        if(q<w.drop&&Math.abs(da)<.12&&p.z<3.2&&(T.land||q<70||!nv_foul(p.s,0,p.x,p.y,p.a,q,w.sp))){p.load=0;const er=w.err*(1+(NV.scrTorp||0)*(T.scr||0))/* under the fire of a whole screen they drop in a hurry */,a=p.a+nv_r2(-er,er);S.torps.push({id:S.id++,s:p.s,cv:p.cv,z:0,x:p.x+Math.cos(a)*3,y:p.y+Math.sin(a)*3,a,run:w.run,dud:nv_rnd()<.06?1:0,air:.45});nv_st("t_drop");nv_ev("tdrop",{id:p.id,x:p.x,y:p.y});p.st="out";p.w=NV.pw.torp.drop/P.sp+2.5;p.turn=0;p.low=1;}}}
    else if(p.t==="b"){nv_fly(p,T.x,T.y,dt,v);nv_alt(p,P.alt,dt);if(q<v*1.3+6&&Math.abs(nv_wrap(Math.atan2(T.y-p.y,T.x-p.x)-p.a))<.3){p.st="drop";p.w=0;p.nb=0;}}
    else{const da=nv_fly(p,T.x,T.y,dt,v*(q<62?1.2:1),2.04),ok=Math.abs(da)<.3;if(T.land){p.st="rtb";return;}nv_alt(p,q<62&&ok?5:nv_cr()>5?Math.min(P.alt,Math.max(9,q*.19)):P.alt,dt,9);
      p.gc=(p.gc||0)-dt;if(q<60&&q>7&&ok&&p.gc<=0){p.gc=NV.pw.guns.burst;const hit=nv_rnd()<nv_hit(null,"guns",T,q),ox=nv_r2(-.4,.4)*nv_M(T).len,oy=nv_r2(-.3,.3)*nv_M(T).beam,[hx,hy]=nv_at(T,ox,oy);nv_ev("straf",{id:p.id,x:hit?hx:hx+nv_r2(-4,4),y:hit?hy:hy+nv_r2(-4,4),hit});if(hit){nv_damage(T,NV.pw.guns.d,"guns");if(typeof sd_strafe==="function")sd_strafe(T,ox,oy);}}
      if(q<8){p.pass++;p.st="out";p.w=3.6;p.turn=0;}}return;}
  if(p.st==="dv"){const T=nv_target(p.tg);p.br=Math.min(1,p.br+dt*3);if(!T){p.st="out";p.w=2;return;}nv_fly(p,T.x,T.y,dt,p.z>40?15:9,2.5);const o=p.z;p.z-=24*dt;p.pi+=(-1.15-p.pi)*Math.min(1,dt*5);
    if(p.z<=8){p.load=0;const w=NV.pw.bomb,q=Math.hypot(T.x-p.x,T.y-p.y),hit=nv_rnd()<nv_hit(null,"bomb",T,q)*nv_fx(p,"air")*(1-.09*(T.scr||0))*(1-.1*(T.bbs||0));nv_st(T.land?"bl_drop":"b_drop");if(hit)nv_st(T.land?"bl_hit":"b_hit");let ox,oy;if(hit){if(T.land){ox=nv_r2(-1,1)*(T.unit?1:T.r*.4);oy=nv_r2(-1,1)*(T.unit?1:T.r*.4);}else{ox=nv_r2(-.4,.4)*nv_M(T).len;oy=nv_r2(-.33,.33)*nv_M(T).beam;}}else{const a=nv_r2(0,6.283),d=(T.land?T.r:nv_beam(T)*.5)+nv_r2(2,NV.acc.bomb.spread);ox=Math.cos(a)*d;oy=Math.sin(a)*d;}
      S.bombs.push({s:p.s,k:"bomb",fx:p.x,fy:p.y,fz:p.z,a:p.a,T:.55,t:.55,tg:p.tg,hit:hit?1:0,ox,oy,x:T.x,y:T.y});nv_ev("bdrop",{id:p.id});p.st="out";p.w=4;p.turn=0;}return;}
  if(p.st==="drop"){const T=nv_target(p.tg);nv_fly(p,p.x+Math.cos(p.a)*50,p.y+Math.sin(p.a)*50,dt,v);p.w-=dt;if(p.w<=0){p.w=.4;p.nb++;const X=p.x+Math.cos(p.a)*v*1.3,Y=p.y+Math.sin(p.a)*v*1.3;
      if(T&&!T.land){const hit=nv_rnd()<nv_hit(null,"stick",T,0)*nv_fx(p,"air");nv_st("s_drop");if(hit)nv_st("s_hit");S.bombs.push({s:p.s,k:"stick",n:p.nb,fx:p.x,fy:p.y,fz:p.z,a:p.a,T:1.3,t:1.3,tg:p.tg,hit:hit?1:0,ox:hit?nv_r2(-.4,.4)*nv_M(T).len:nv_r2(-1,1)*NV.acc.stick.spread+nv_beam(T)*(nv_rnd()<.5?-1:1),oy:hit?nv_r2(-.3,.3)*nv_M(T).beam:nv_r2(-1,1)*NV.acc.stick.spread,x:T.x,y:T.y,nat:p.n});}
      else if(typeof G!=="undefined"&&G&&G.shells){const dm=KIT[p.n].b[2];G.shells.push({s:p.s,fx:p.x,fy:p.y,T:1.3,x:X+R2(-1.5,1.5),y:Y+R2(-1.5,1.5),t:1.3,r:AR.L,d:dm,ty:"e",mor:.5,big:1,bomb:1});}
      if(p.nb>=NV.pw.stick.n4){p.load=0;p.st="out";p.w=4.8;p.turn=0;}}return;}
  if(p.st==="out"){p.w-=dt;p.br=Math.max(0,p.br-dt*2);const a=p.a+(p.turn||0)*1.2;nv_fly(p,p.x+Math.cos(a)*60,p.y+Math.sin(a)*60,dt,v*1.1,1.6);nv_alt(p,p.low&&p.w>2?3:Math.max(P.alt*.6,10),dt,9);if(p.w<=0){p.low=0;if(p.t==="f"&&p.job==="strike"&&p.pass<NV.pw.guns.passes&&nv_target(p.tg))p.st="go";else p.st="rtb";}return;}
  // home: round to a point astern of the carrier, down the wake, onto the deck
  if(!nv_live(c)&&typeof SB!=="undefined"&&SB&&sRehome(p))return;// sea
  if(!nv_live(c)){nv_fly(p,p.x+Math.cos(p.a)*50,p.y+Math.sin(p.a)*50,dt,v);nv_alt(p,0,dt,2);if(p.z<=.3){p.dead=1;nv_ev("ditch",{x:p.x,y:p.y});}return;}
  const cs=Math.cos(c.a),sn=Math.sin(c.a),hl=nv_len(c)/2;
  if(p.st==="rtb"){p.br=0;const gx=c.x-cs*(hl+70),gy=c.y-sn*(hl+70);nv_fly(p,gx,gy,dt,v,1.5);nv_alt(p,Math.max(12,dy+8),dt);{const q=Math.hypot(gx-p.x,gy-p.y),A=c.air;if(A&&q<45&&(A.ln||-9)+NV.deck.land>S.t){// someone is on the approach: circle astern, stacked
      p.oa=(p.oa??0)+dt*.9;p.v=Math.max(p.v,12);p.x+=Math.cos(p.a+1.57)*4*dt;p.y+=Math.sin(p.a+1.57)*4*dt;nv_alt(p,Math.max(12,dy+8)+(p.slot%5)*4.5,dt);}else if(q<18&&A){A.ln=S.t;p.st="app";}}return;}
  if(p.st==="app"){const sx=c.x-cs*(hl-6),sy=c.y-sn*(hl-6),q=Math.hypot(sx-p.x,sy-p.y);nv_fly(p,sx+cs*8,sy+sn*8,dt,Math.max(c.v+7,v*(.55+.45*nv_cl(q/60,0,1))),3);p.z+=nv_cl(dy+nv_cl((q-3)/55,0,1)*11-p.z,-6*dt,6*dt);p.pi+=(.08-p.pi)*Math.min(1,dt*3);
    if(q<3.5){if(Math.abs(nv_wrap(p.a-c.a))>.5||c.air.block>S.t){p.st="rtb";p.z+=3;return;}p.st="trap";p.lx=D.x0+8;p.v=Math.max(4,p.v-c.v);p.w=NV.deck.trap;nv_ev("trap",{id:p.id});}return;}}
function nv_bombs(dt){const S=nv_S();for(const q of S.bombs){q.t-=dt;const T=nv_target(q.tg);if(T){if(!T.land&&q.hit){const[x,y]=nv_at(T,q.ox,q.oy);q.x=x;q.y=y;}else{q.x=T.x+q.ox;q.y=T.y+q.oy;}}
    if(q.t<=0){const w=NV.pw[q.k];if(q.tg.t==="s"){if(q.hit&&T){const d=q.k==="stick"?w.shp+(typeof KIT!=="undefined"?75:75):w.d+w.shp;nv_damage(T,d,q.k,{lx:q.ox,lz:q.oy});nv_ev("hit",{x:q.x,y:q.y,sz:.8,id:T.id,bomb:1,lx:q.ox,lz:q.oy});}else if(!nv_stray(q,q.k==="stick"?w.shp+75:w.d+w.shp,q.k))nv_ev("splash",{x:q.x,y:q.y,sz:.7,bomb:1});}
      else{nv_bombLand(q.s,q.x,q.y,w,T,q.hit);nv_ev("land",{x:q.x,y:q.y,sz:.8,b:q.hit&&T&&T.b?1:0,hit:q.hit,bomb:1});}}}
  S.bombs=S.bombs.filter(q=>q.t>0);}
// torpedoes: straight, steady, no steering. A hit is the track meeting a hull, nothing else (a few are duds)
// is a ship of the own side in the way of torpedoes fired from x,y along a, over the next len metres? (where she will be by then)
function nv_foul(side,self,x,y,a,len,sp,w=1){const c=Math.cos(a),n=Math.sin(a);for(const o of nv_S().ships){if(o.id===self||nv_en(o.s,side)||!nv_live(o))continue;let dx=o.x-x,dy=o.y-y;const t=nv_cl((dx*c+dy*n)/sp,0,len/sp);dx+=Math.cos(o.a)*(o.v||0)*t;dy+=Math.sin(o.a)*(o.v||0)*t;const al=dx*c+dy*n,ac=Math.abs(-dx*n+dy*c);if(al>-10&&al<len&&ac<nv_len(o)*.5*w+8)return o;}return null;}
// a shell or bomb that misses its target may come down on another ship, friend or foe
function nv_stray(q,d,wk){for(const s of nv_S().ships){if(!nv_live(s)||s.id===q.sid||q.tg&&q.tg.t==="s"&&s.id===q.tg.id)continue;const[lx,lz]=nv_local(s,q.x,q.y),M=nv_M(s);if(Math.abs(lx)<M.len*.48&&Math.abs(lz)<M.beam*.5){nv_damage(s,d,wk,{lx,lz});nv_ev("hit",{x:q.x,y:q.y,sz:wk==="bomb"||wk==="stick"?.8:NV.guns[wk]?NV.guns[wk].k:.5,id:s.id,lx,lz});if(!nv_en(s.s,q.s)){nv_st("ff_"+wk);nv_ev("ff",{id:s.id,w:wk,s:q.s});}return true;}}return false;}
function nv_tubes(s,dt){const D=NV.tubes[s.k];if(!D||s.mute||!nv_live(s))return;if(s.tb==null)s.tb=NV.tubes.first;if(s.tb>0){s.tb-=dt*(s.dm&&s.dm.mode==="repair"?.5:1);return;}s.tq=(s.tq||0)-dt;if(s.tq>0)return;s.tq=.6;
  const S=nv_S(),N=NV.tubes.nat[s.n]||{},R=D.rg*(N.rg||1),w=NV.pw.torp;let b=null,bs=0,ba=0;
  for(const o of S.ships){const W=D.want[o.k];if(!W||!nv_live(o)||!nv_en(o.s,s.s)||typeof SB!=="undefined"&&SB&&!o.seen)continue;const d=Math.hypot(o.x-s.x,o.y-s.y);if(d>R)continue;
    // aim ahead of her; tubes bear over the side only
    const T=d/w.sp,ox=o.x+Math.cos(o.a)*(o.v||0)*T*.9,oy=o.y+Math.sin(o.a)*(o.v||0)*T*.9,a=Math.atan2(oy-s.y,ox-s.x),q=Math.abs(nv_wrap(a-s.a));if(q<.7||q>2.5||Math.hypot(ox-s.x,oy-s.y)>R*1.12)continue;
    if(typeof SB!=="undefined"&&SB&&typeof sClear==="function"&&!sClear(s.x,s.y,ox,oy))continue;if(nv_foul(s.s,s.id,s.x,s.y,a,d+40,w.sp,1.3))continue;const v=W*(1.5-d/R);if(v>bs){bs=v;b=o;ba=a;}}
  if(!b)return;s.tb=D.rl;const d=Math.hypot(b.x-s.x,b.y-s.y),f=Math.max(NV.tubes.spread,nv_len(b)*NV.tubes.fan/d);for(let i=0;i<D.n;i++){const a=ba+(i-(D.n-1)/2)*f+nv_r2(-.02,.02);S.torps.push({id:S.id++,s:s.s,ship:s.id,dm:D.dm*(N.dm||1),x:s.x+Math.cos(a)*(6+i*.5),y:s.y+Math.sin(a)*(6+i*.5),a,run:R*1.6,dud:nv_rnd()<.06?1:0,air:.3+i*.1});nv_st("st_drop");}
  nv_ev("tubes",{id:s.id,to:b.id,x:s.x,y:s.y,a:ba});}
function nv_torps(dt){const S=nv_S(),w=NV.pw.torp;for(const t of S.torps){if(t.air>0){t.air-=dt;if(t.air<=0)nv_ev("tsplash",{x:t.x,y:t.y});}const st=w.sp*dt;t.x+=Math.cos(t.a)*st;t.y+=Math.sin(t.a)*st;t.run-=st;t.age=(t.age||0)+dt;if(t.air>0)continue;nv_shootTorp(t,dt);if(t.run<=0)continue;
    for(const s of S.ships){if(!nv_live(s)&&!(s.sink>0)||s.gone||s.id===t.ship&&t.age<4)continue;const[lx,lz]=nv_local(s,t.x,t.y),M=nv_M(s);if(Math.abs(lx)<M.len*.49&&Math.abs(lz)<M.beam*.5+1){if(!t.dud&&s.k==="destroyer"&&t.un==null){t.un=nv_rnd()<NV.under?1:0;}if(t.un&&s.k==="destroyer")continue;// set for deep ships, it runs under a destroyer
      t.run=0;if(t.dud||s.k==="landing"&&0){nv_ev("dud",{x:t.x,y:t.y});}else{nv_st(t.ship?"st_hit":"t_hit");nv_damage(s,w.shp*(t.ship?t.dm:nv_fx(t,"air")),"torp",{lx,lz,fl:t.ship?t.dm*.6:1});nv_ev("thit",{x:t.x,y:t.y,id:s.id,lx,lz});if(!nv_en(s.s,t.s)){nv_st("ff_torp");nv_ev("ff",{id:s.id,w:"torp",s:t.s});}}break;}}
    if(typeof G!=="undefined"&&G&&G.M&&G.M.beach&&t.run>0&&t.y>0&&typeof jg_seaD==="function"&&jg_seaD(G.M,t.x,t.y)<=0)t.run=0;}
  S.torps=S.torps.filter(t=>t.run>0);}
// ---------- the step ----------
function nv_step(dt){const S=nv_S();if(!S.ships.length&&!S.planes.length)return;S.t+=dt;if(typeof sp_step==="function")sp_step(S,dt); // special: auras

  for(const s of S.ships){if(s.gone)continue;if(s.sink>0){s.sink-=dt;s.v*=1-dt*.4;s.x+=Math.cos(s.a)*s.v*dt;s.y+=Math.sin(s.a)*s.v*dt;if(s.sink<=0){s.gone=1;nv_ev("gone",{id:s.id,x:s.x,y:s.y});}continue;}
    s.at=(s.at||0)-dt;if(s.at<=0){s.at=.3;s.ap=s.mute?[]:S.planes.filter(p=>!p.dead&&nv_en(p.s,s.s)&&p.st!=="roll"&&p.st!=="trap"&&p.z>1&&Math.hypot(p.x-s.x,p.y-s.y)<NV.aaSee&&!nv_mixed(p,s.s)).concat(s.mute?[]:sScouts_(s.s,s.x,s.y,NV.aaSee));}else if(s.ap)s.ap=s.ap.filter(p=>!p.dead&&!p.gone);
    if(!s.ext)nv_move(s,dt);nv_guns(s,dt);nv_aa(s,dt);nv_tubes(s,dt);if(s.air){nv_deck(s,dt);if(s.ai)nv_cvAI(s,dt);nv_scramble(s,dt);if(s.air.screen&&(s.sc=(s.sc||0)-dt)<=0){s.sc=3;const up=S.planes.filter(p=>p.cv===s.id&&p.job==="cap").length+s.air.q.filter(q=>q.job==="cap").length,n=Math.ceil((s.air.sl.f.length-s.air.esc)*NV.cap.up)-up;if(n>0)nv_launch(s,"f",null,n,"cap");}}
    if(typeof sd_step==="function")sd_step(s,dt);} // damage run
  for(const p of S.planes)if(!p.dead&&!p.gone)nv_plane(p,dt);
  nv_apart(dt);
  nv_shells(dt);nv_bombs(dt);nv_torps(dt);
  S.planes=S.planes.filter(p=>!p.dead&&!p.gone);if(S.ships.some(s=>s.gone))S.ships=S.ships.filter(s=>!s.gone);}
// a line for each ship class, for tables and the test page
function nv_scan(){const o={};for(const nm in NV.mounts){const d=sh_def(nm,0);o[nm]={guns:d.parts.filter(p=>p.type==="turret"||p.type==="sec").map(p=>[p.key,...p.at,p.yaw||0,p.arc||Math.PI*.8,p.muz.length,p.muz[0][0]+p.trun[0]]),aa:d.hull.nvAA||[]};}return o;}
if(typeof module!=="undefined"&&module.exports)module.exports={nv_new,nv_ship,nv_step};
