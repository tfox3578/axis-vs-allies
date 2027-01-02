// Ship damage rules: parts that fail, fires, flooding, list, crew modes (fight / repair), how a ship goes down, and damage carried between battles.
// No drawing in here (that is shipdamagefx.js), so it runs in node without a screen. Load after navaldata.js and naval.js.
// naval.js calls two functions when they exist: sd_hit() at the end of nv_damage, sd_step() for every living ship in nv_step.
// All state is plain data on the ship: ship.dm (see sd_get). Mounts use .off: 0 working, 1 jammed (the crew can free it at sea), 2 wrecked (naval base).
// Main functions:
//   sd_mode(ship or list, "fight"|"repair")   crew mode. Repair: guns at half speed, slower launches, anti-aircraft unchanged, everything gets fixed faster
//   sd_save(ship) -> small plain object       lasting damage at the end of a battle (health, wrecked mounts, engine, steering, holes to show)
//   sd_load(ship, saved)                      put it back on a fresh ship at the start of the next battle
//   sd_dock(saved, {hp, base})                repairs between battles: hp = new health share; base:1 = in a naval base (turrets, engine, steering restored)
//   sd_wreck(ship,"g"|"aa",i,level) sd_deckHole(ship,lx,lz) sd_torp(ship,lx,side) sd_fire(ship,lx,lz,n) sd_kill(ship,type,cause)   direct calls for tests and special events
// ship.mul is worked out here every step. What the ship had in ship.mul before her first hit or step (seasim.js sets rate of fire by organisation) is copied to ship.mul0 and kept as the base;
// other code that wants its own multipliers later writes them to ship.mul0={rof,launch,sp,turn}.
// Hooking into the game: load this file and shipdamagefx.js after navalfx.js (and ships.js). Crew mode button: sd_mode(selected ships,"repair"|"fight"). End of a sea battle: keep sd_save(ship)
// with the ship on the world map; next battle: sd_load(ship,saved) right after nv_ship(); each turn of repairs: sd_dock(saved,{hp:new share,base:in a naval base}). NFX.onDamage=(event,ship)=>... gets every damage event for messages.
// A ship moved by other code (ship.ext, the sea maps): sd_step writes ship.slow (speed) and ship.turn (rudder) for seasim.js and swings her round when the rudder is jammed (ship.dm.jam = -1 / 1).
const SD={
 stage:[.75,.5,.25],          // health shares at which the look gets worse (stage 1, 2, 3)
 // seconds from the fatal hit to gone, used instead of NV.ships[k].sink. Critical hits: times crit[cause]
 sink:{battleship:46,carrier:44,cruiser:38,destroyer:30,landing:6},
 crit:{ammo:.5,avgas:.85,oil:1},
 // holes shown, by weapon: radius in ship metres. At most `holes` are kept (the smallest go first)
 hole:{g16:3.3,g6:2,g5:1.3,bomb:3.8,stick:2.6,torp:4.6,land:1.6},holes:12,
 // blast radius around a hit inside which mounts can be knocked out (ship metres)
 blast:{g16:9,g6:5.5,g5:3.5,bomb:10,stick:7,land:4,aa:3},
 // main turrets: only these weapons can wreck one. p = chance at the centre of the blast for a hit worth `ref` of the ship's health (more for more)
 main:{by:{g16:1,g6:.5,bomb:1.1,stick:.6},p:.3,ref:.08},
 // secondary guns and light anti-aircraft mounts: p = chance to be put out at the centre of the blast, wreck = share of those destroyed for good (the rest are jammed)
 sec:{p:.6,wreck:.4},aa:{p:.7,wreck:.5},
 // engine rooms: the part of the hull (share of the length, from the middle; minus = aft) where a hit can reach them. p by weapon, loss of speed per hit, lowest
 eng:{x:[-.32,-.04],p:{torp:.35,bomb:.15,g16:.16,stick:.07,g6:.07,g5:.02},loss:.1,min:.65,fix:.85,rate:.012},
 // steering gear: right aft. jam = share of those hits that jam the rudder hard over (she circles until the crew frees it)
 rud:{x:-.36,p:{torp:.4,bomb:.15,g16:.15,stick:.1,g6:.06,g5:.02},loss:.3,min:.35,jam:.3,fix:.85,rate:.012,free:14,drift:.55},
 // carrier flight deck: chance that a hit on the deck holes it; seconds of crew work to patch one hole (repair mode / fight mode)
 deck:{p:{bomb:.6,stick:.35,g16:.3,g6:.1},rep:26,fight:65,max:3},
 // fires: chance per hit to start one (adds `add` levels, at most 3; a hit worth less than `ref` of the ship's health starts a smaller fire). A fire costs dps x level x full health a second. The crews put out `rep` or `fight` levels a second
 fire:{p:{bomb:.62,stick:.3,g16:.4,g6:.25,g5:.12,torp:.15,land:.1,aa:.12},add:{bomb:1,g16:.8},ref:.03,dps:.0003,rep:.06,fight:.012},
 // flooding: a torpedo adds 1 level, a heavy shell on the waterline sometimes .35. Costs dps x level x full health a second until stopped
 flood:{shell:.12,dps:.00046,rep:.04,fight:.008,slow:.15},
 // list (radians) and settling (ship metres) per torpedo hit and their limits; counter-flooding rights her at `rep`/`fight` radians a second and costs a little more depth
 list:{torp:.075,shell:.02,max:.3,low:.55,lowMax:3.6,rep:.004,fight:.001,sink:4,slow:.5},
 // repair mode: rate of fire and launch rate are multiplied by these; hull regained per second (share of full health) up to cap per battle; seconds to free one jammed mount
 rep:{rof:.5,launch:.55,hull:.0012,cap:.1,gun:9}};
let sd_ST=0;
function sd_rnd(){const S=nv_S();S.dseed=((S.dseed||90210)*16807)%2147483647;return(S.dseed-1)/2147483646;}
const sd_cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// the multipliers the ship had before the damage rules touched them (a sea battle sets rate of fire by the fleet's organisation) are kept in ship.mul0
function sd_get(s){if(s.dm)return s.dm;if(!s.mul0&&s.mul)s.mul0={rof:s.mul.rof,launch:s.mul.launch,sp:s.mul.sp,turn:s.mul.turn};return s.dm={mode:"fight",fire:0,fp:[],flood:0,list:0,low:0,eng:1,rud:1,jam:0,jt:0,deck:[],reg:0,h:[],st:0,rev:0,gt:0,ai:0};}
const sd_ev=(s,w,o)=>nv_ev("dm",{id:s.id,w,x:s.x,y:s.y,...o});
const sd_main=(s,i)=>{const q=nv_M(s)/* special */.guns[i][0];return q!=="dp5";};
// ---------- crew modes ----------
function sd_mode(x,mode="repair"){let n=0;for(const s of Array.isArray(x)?x:[x]){if(!s||s.k==="landing"||!nv_live(s))continue;const d=sd_get(s);if(d.mode!==mode){d.mode=mode;n++;sd_ev(s,"mode",{mode});}}return n;}
// what the crew has to do, as one number (0 = nothing)
function sd_need(s){const d=sd_get(s);let n=d.fire+d.flood+(d.deck.some(q=>q[2]<1)?2:0)+(d.eng<SD.eng.fix?.5:0)+(d.rud<SD.rud.fix||d.jam?.7:0)+Math.abs(d.list)*2;for(const m of s.g)if(m.off===1)n+=.2;for(const m of s.aa)if(m.off===1)n+=.1;if(d.reg<SD.rep.cap*s.mx&&s.hp<s.mx*.9)n+=.3;return n;}
// the computer's choice. Repairing halves the guns, so in a gun fight it only pays when fire and water would otherwise sink her, or when she has no gun left to fire.
// easy: late, only when already burning badly and low, and then stays at it too long. normal: when out of range, or in range when the fires would sink her. hard: the same, but at once whenever no gun bears, also for small things
function sd_ai(s,d){const sk=s.skill==="easy"?0:s.skill==="hard"?2:1,S=nv_S(),D=NV.ships[s.k],rg=NV.guns[D.main||D.sec||"g5"].rg;let inF=0,can=0;
  for(const e of S.ships)if(nv_live(e)&&nv_en(e.s,s.s)){const q=Math.hypot(e.x-s.x,e.y-s.y),E=NV.ships[e.k];if(q<rg*1.02&&D.main)can=1;if(q<rg*1.02&&(D.main||!s.air)||q<NV.guns[E.main||E.sec||"g5"].rg*1.02&&e.k!=="landing"){inF=1;}}
  const need=sd_need(s),dot=d.fire+d.flood,holed=s.air&&d.deck.some(q=>q[2]<1),hp=s.hp/s.mx,guns=s.g.some((m,i)=>!m.off&&sd_main(s,i)),
    cost=(d.fire*SD.fire.dps*d.fire/(2*SD.fire.fight)+d.flood*SD.flood.dps*d.flood/(2*SD.flood.fight)); // share of full health the fires and leaks will still cost if the crew stays at the guns
  let rep;const shoot=inF&&can&&guns; // she has a target for her main guns: keep firing unless the fires alone would finish her
  if(sk===0)rep=d.mode==="repair"?dot>0:hp<.35&&dot>1.2;
  else if(s.air)rep=need>.05&&(holed||dot>.4||!s.air.q.length||sk===1);
  else if(shoot)rep=d.mode==="repair"?cost>hp*.6:cost>hp*.95;
  else rep=need>(sk===2?.05:inF?.6:.25);
  sd_mode(s,rep?"repair":"fight");}
// ---------- a hit ----------
function sd_hole(s,lx,lz,wk){const d=sd_get(s),H=d.h,r=SD.hole[wk];if(!r)return;for(const q of H)if(Math.hypot(q[0]-lx,q[1]-lz)<(SD.hole[q[2]]+r)*.45&&SD.hole[q[2]]>=r){d.rev++;return;} // lands in a hole that is already there
  H.push([+lx.toFixed(1),+lz.toFixed(1),wk,+(s.hp/s.mx).toFixed(2)]);if(H.length>SD.holes){let b=0;for(let i=1;i<H.length-1;i++)if(SD.hole[H[i][2]]<SD.hole[H[b][2]])b=i;H.splice(b,1);}d.rev++;}
function sd_wreck(s,kind,i,lv=2){const m=(kind==="g"?s.g:s.aa)[i];if(!m||m.off>=lv)return 0;m.off=lv;if(lv===2&&kind==="g"){m.el=-.08;m.a=nv_wrap(m.a+(sd_rnd()-.5)*.5);}sd_get(s).rev++;sd_ev(s,kind==="g"?(sd_main(s,i)?"turret":"sec"):"aa",{i,lv});return 1;}
function sd_deckHole(s,lx,lz){if(!s.air)return 0;const d=sd_get(s),Dk=nv_M(s)/* special */.deck;lx=sd_cl(lx,Dk.x0+14,Dk.x1-14);lz=sd_cl(lz,-Dk.hw+5,Dk.hw-5);for(const q of d.deck)if(Math.hypot(q[0]-lx,q[1]-lz)<12){q[2]=0;lx=null;break;}
  if(lx!=null){if(d.deck.length>=SD.deck.max)d.deck.shift();d.deck.push([+lx.toFixed(1),+lz.toFixed(1),0]);}s.air.block=1e9;d.rev++;sd_ev(s,"deck",{lx,lz});return 1;}
// aircraft standing near an explosion on the flight deck are destroyed and feed the fire. A new one can only be made ready once the deck is whole again (sd_step), then it takes as long as after any loss
const SD_PARK={bomb:13,stick:8,g16:11,g6:6,g5:3.5};
function sd_parked(s,lx,lz,wk){const R=SD_PARK[wk],S=nv_S();if(!R||!s.air)return 0;let n=0;for(const t in s.air.sl){const P=(nv_M(s).park||NV.park)/* special */[t],L=s.air.sl[t];const dk=nv_deckN(s,t);if(P)L.forEach((v,i)=>{if(i>=dk)return;const q=s.air.q.findIndex(q=>q.t===t&&q.slot===i);if(q<0&&!(v>=0&&v<=S.t))return;const x=P[0]+(t==="b"?i:i>>1)*P[2],z=t==="b"?0:P[1]+i%2*P[3];if(Math.hypot(x-lx,z-lz)>R+(t==="b"?4:0))return;if(q>=0)s.air.q.splice(q,1);L[i]=2e9;n++;nv_st("deck_"+t);const[X,Y]=nv_at(s,x,z);nv_ev("dm",{id:s.id,w:"parked",lx:x,lz:z,x:X,y:Y,t});});}
  if(n){sd_fire(s,lx,lz,Math.min(1,n*.25));sd_ev(s,"planes",{n});}return n;}
// machine gun fire now and then finds something that explodes: depth charges or torpedoes on a destroyer, fuelled aircraft on a carrier's deck, ready ammunition beside the guns of the others
function sd_strafe(s,lx,lz){if(!nv_live(s)||s.k==="landing"||sd_rnd()>=NV.strafe.p)return 0;const M=nv_M(s);let w="ammo",x=lx,z=lz,d=.05;
  if(s.k==="destroyer"){w=lx<-M.len*.2?"depth":"tubes";d=.32;if(sd_rnd()<NV.strafe.kill){nv_ev("strafex",{id:s.id,x:s.x,y:s.y,w,kill:1});sd_kill(s,null,"ammo",lx,0);return 2;}}
  else if(s.air){const n=sd_parked(s,lx,sd_cl(lz,-8,8),"bomb");w=n?"planes":"ammo";d=n?.05+.015*n:.03;}
  else{let b=-1,bd=1e9;M.aa.forEach((q,i)=>{const e=Math.hypot(q[1]-lx,q[3]-lz);if(!s.aa[i].off&&e<bd){bd=e;b=i;}});if(b>=0){x=M.aa[b][1];z=M.aa[b][3];sd_wreck(s,"aa",b,2);}}
  const[X,Y]=nv_at(s,x,z);nv_ev("hit",{x:X,y:Y,sz:1.5,id:s.id,lx:x,lz:z,bomb:1});nv_ev("strafex",{id:s.id,x:X,y:Y,w});sd_fire(s,x,z,1);nv_damage(s,s.mx*d,"land",{dot:1});return 1;}
function sd_fire(s,lx,lz,n=1){const d=sd_get(s);if(s.k==="landing")return;d.fire=Math.min(3,d.fire+n);if(d.fp.length<3||sd_rnd()<.4){if(d.fp.length>=3)d.fp.shift();d.fp.push([+lx.toFixed(1),+lz.toFixed(1)]);}d.rev++;sd_ev(s,"fire",{lx,lz});}
// a hit below the waterline on side sd (1 starboard, -1 port): water comes in, she lists that way and lies deeper
function sd_torp(s,lx,sd,k=1){const d=sd_get(s),L=SD.list;d.flood=Math.min(3,d.flood+k);d.list=sd_cl(d.list+sd*(k>=1?L.torp:L.shell),-L.max,L.max);d.low=Math.min(L.lowMax,d.low+L.low*k);d.rev++;sd_ev(s,"flood",{lx,sd});}
function sd_hit(s,x,wk,o,cr){const d=sd_get(s),M=nv_M(s)/* special */;
  if(o&&o.lx!=null&&!o.dot&&s.k!=="landing"){const lx=o.lx,lz=o.lz||0,f=x/s.mx,br=SD.blast[wk]||0,af=(NV.armor[wk]||{})[s.ark||NV.ships[s.k].arm]??1; /* af: thick armour also keeps fires and machinery hits down */ sd_hole(s,lx,lz,wk);
    if(br)for(let i=0;i<M.guns.length;i++){const q=M.guns[i],m=s.g[i];if(m.off===2)continue;const main=sd_main(s,i),R=br+(main?4:2),e=Math.hypot(q[1]-lx,q[3]-lz);if(e>=R)continue;
      if(main){const by=SD.main.by[wk];if(by&&sd_rnd()<SD.main.p*by*(1-e/R)*sd_cl(f/SD.main.ref,.1,2))sd_wreck(s,"g",i,2);}
      else if(sd_rnd()<SD.sec.p*(1-e/R))sd_wreck(s,"g",i,sd_rnd()<SD.sec.wreck*sd_cl(f/.04,.5,2)?2:1);}
    if(br){const R=br*1.15;for(let i=0;i<M.aa.length;i++){const q=M.aa[i],m=s.aa[i];if(m.off===2)continue;const e=Math.hypot(q[1]-lx,q[3]-lz);if(e<R&&sd_rnd()<SD.aa.p*(1-e/R))sd_wreck(s,"aa",i,sd_rnd()<SD.aa.wreck?2:1);}}
    const u=lx/M.len;
    if(u>SD.eng.x[0]&&u<SD.eng.x[1]&&sd_rnd()<(SD.eng.p[wk]||0)*af*(o.fl??1)&&d.eng>SD.eng.min){d.eng=Math.max(SD.eng.min,+(d.eng-SD.eng.loss*(wk==="torp"?1.4:1)).toFixed(2));sd_ev(s,"eng",{v:d.eng});}
    if(u<SD.rud.x&&sd_rnd()<(SD.rud.p[wk]||0)*af*(o.fl??1)){d.rud=Math.max(SD.rud.min,+(d.rud-SD.rud.loss).toFixed(2));if(!d.jam&&sd_rnd()<SD.rud.jam){d.jam=sd_rnd()<.5?-1:1;d.jt=0;}sd_ev(s,"rud",{v:d.rud,jam:d.jam});}
    if(s.air){const Dk=M.deck;if(lx>Dk.x0&&lx<Dk.x1&&Math.abs(lz)<Dk.hw){sd_parked(s,lx,lz,wk);if(sd_rnd()<(SD.deck.p[wk]||0)*(typeof sp_num==="function"?sp_num(s,"deckHole"):1)/* special */)sd_deckHole(s,lx,lz);}}
    if(sd_rnd()<(SD.fire.p[wk]||0)*af)sd_fire(s,lx,lz,(SD.fire.add[wk]||.6)*sd_cl(f/SD.fire.ref,.3,1.3));
    if(wk==="torp")sd_torp(s,lx,lz>=0?1:-1,o.fl??1);else if((wk==="g16"||wk==="g6")&&Math.abs(lz)>M.beam*.3&&sd_rnd()<SD.flood.shell)sd_torp(s,lx,lz>=0?1:-1,.35);}
  const st=s.hp<=s.mx*SD.stage[2]?3:s.hp<=s.mx*SD.stage[1]?2:s.hp<=s.mx*SD.stage[0]?1:0;if(st>d.st){d.st=st;d.rev++;sd_ev(s,"stage",{st});}
  if(s.sink>0&&!d.sk)sd_down(s,cr||s.crit&&s.crit.cause,o);}
// she is lost: how she goes and how long it takes. ty: roll (capsizes to side sd), bow, stern (goes down by that end), break (in two at bx, after share `at` of the time), burn (avgas), lc (landing craft: blown upwards)
function sd_down(s,cause,o,ty){const d=sd_get(s),M=nv_M(s)/* special */,r=sd_rnd(),r2=sd_rnd(),H=d.h;let mx=0,n=0;for(const q of H){mx+=q[0];n++;}mx=n?mx/n/M.len:0;const sd=Math.abs(d.list)>.02?Math.sign(d.list):o&&o.lz?Math.sign(o.lz):r2<.5?-1:1;
  if(!ty){if(s.k==="landing")ty="lc";else if(cause==="ammo"||cause==="oil")ty="break";else if(cause==="avgas")ty="burn";else if(Math.abs(d.list)>.1||o&&o.wk==="torp"&&r<.6)ty=r<.8?"roll":"break";else if(r<.14)ty="break";else if(mx>.07)ty=r<.8?"bow":"roll";else if(mx<-.07)ty=r<.8?"stern":"roll";else ty=r<.4?"roll":r<.7?"bow":"stern";}
  const T=(SD.sink[s.k]||30)*(cause?SD.crit[cause]||1:1)*(.9+.2*r2);s.sink=s.sinkT=+T.toFixed(1);
  d.sk={ty,sd,r:+r.toFixed(3),r2:+r2.toFixed(3),bx:+sd_cl(s.crit?s.crit.lx:(H.length?H[H.length-1][0]:0),-M.len*.14,M.len*.14).toFixed(1),at:cause==="ammo"?.04:cause==="oil"?.42:.3,cause:cause||null};d.rev++;d.fire=0;d.flood=0;if(s.air)s.air.block=1e9;sd_ev(s,"down",{ty,cause:cause||null});}
// test and special events: sink a ship now in a chosen way. cause "ammo" | "avgas" | "oil" makes it a critical hit
function sd_kill(s,ty,cause,lx=0,lz=0){if(!nv_live(s))return;const d=sd_get(s);if(cause){const[cx,cy]=nv_at(s,lx,lz);s.crit={lx,lz,cause,wk:"bomb"};nv_ev("crit",{id:s.id,x:cx,y:cy,lx,lz,cause,wk:"bomb"});}
  s.hp=0;s.sink=1;s.v*=.5;s.sk=[1,1,1];nv_ev("sink",{id:s.id,x:s.x,y:s.y});if(s.air)s.air.q.length=0;sd_down(s,cause,{lx,lz},ty);}
// ---------- every step ----------
function sd_hurt(s,x){if(x<=0)return;if(s.hp-x>1){s.hp-=x;s.last=nv_S().t;const d=s.dm,st=s.hp<=s.mx*SD.stage[2]?3:s.hp<=s.mx*SD.stage[1]?2:s.hp<=s.mx*SD.stage[0]?1:0;if(st>d.st){d.st=st;d.rev++;}}else{s.hp=.01;nv_damage(s,5,"land",{dot:1});}}
function sd_step(s,dt){if(s.k==="landing"||!nv_live(s))return;const d=sd_get(s),S=nv_S(),D=NV.ships[s.k];
  if(s.ai&&(d.ai-=dt)<=0){d.ai=2;sd_ai(s,d);}
  const rep=d.mode==="repair";
  if(d.fire>0){sd_hurt(s,SD.fire.dps*d.fire*s.mx*dt);if(!nv_live(s))return;d.fire-=(rep?SD.fire.rep:SD.fire.fight)*dt;if(d.fire<=0){d.fire=0;d.fp=[];d.rev++;sd_ev(s,"fixed",{what:"fire"});}}
  if(d.flood>0){sd_hurt(s,SD.flood.dps*d.flood*s.mx*dt);if(!nv_live(s))return;d.low=Math.min(SD.list.lowMax,d.low+.012*d.flood*dt);d.flood-=(rep?SD.flood.rep:SD.flood.fight)*dt;if(d.flood<=0){d.flood=0;sd_ev(s,"fixed",{what:"flood"});}}
  if(d.list){const r=(rep?SD.list.rep:SD.list.fight)*dt,a=Math.abs(d.list),n=Math.max(0,a-r);d.low=Math.min(SD.list.lowMax,d.low+(a-n)*SD.list.sink);d.list=n<.004&&d.flood<=0?0:Math.sign(d.list)*n;}
  if(s.air&&!d.deck.some(q=>q[2]<1))for(const t in s.air.sl){const L=s.air.sl[t];for(let i=0;i<L.length;i++)if(L[i]===2e9)L[i]=S.t+NV.deck.replace/((s.mul.launch||1));}
  if(s.air&&d.deck.length){const q=d.deck.find(q=>q[2]<1);if(q){q[2]=Math.min(1,q[2]+dt*(typeof sp_num==="function"?sp_num(s,"deckFix"):1)/* special */ /(rep?SD.deck.rep:SD.deck.fight));if(q[2]>=1){d.rev++;sd_ev(s,"fixed",{what:"deck"});}}if(!d.deck.some(q=>q[2]<1)&&s.air.block>S.t)s.air.block=0;}
  if(rep){if(d.eng<SD.eng.fix)d.eng=Math.min(SD.eng.fix,d.eng+SD.eng.rate*dt);if(d.rud<SD.rud.fix&&!d.jam)d.rud=Math.min(SD.rud.fix,d.rud+SD.rud.rate*dt);
    if(d.jam&&(d.jt+=dt)>=SD.rud.free){d.jam=0;d.jt=0;sd_ev(s,"fixed",{what:"rudder"});}
    let j=null;for(const m of s.aa)if(m.off===1){j=m;break;}if(!j)for(const m of s.g)if(m.off===1){j=m;break;}if(j){d.gt+=dt;if(d.gt>=SD.rep.gun){d.gt=0;j.off=0;d.rev++;sd_ev(s,"fixed",{what:"gun"});}}
    if(d.fire<=0&&d.flood<=0&&d.reg<SD.rep.cap*s.mx&&s.hp<s.mx){const x=Math.min(SD.rep.hull*s.mx*dt,s.mx-s.hp,SD.rep.cap*s.mx-d.reg);s.hp+=x;d.reg+=x;}}
  else{ // at the guns: the engine room and the steering party work on, at a fifth of the pace
    if(d.eng<SD.eng.fix)d.eng=Math.min(SD.eng.fix,d.eng+SD.eng.rate*.2*dt);if(d.rud<SD.rud.fix&&!d.jam)d.rud=Math.min(SD.rud.fix,d.rud+SD.rud.rate*.2*dt);
    if(d.jam&&(d.jt+=dt*.35)>=SD.rud.free){d.jam=0;d.jt=0;sd_ev(s,"fixed",{what:"rudder"});}}
  const b=s.mul0||sd_ONE,m=s.mul;m.rof=(b.rof||1)*(rep?SD.rep.rof:1);m.aa=b.rof||1;m.launch=(b.launch||1)*(rep?SD.rep.launch:1);
  m.sp=(b.sp||1)*d.eng*(1-SD.flood.slow*Math.min(1,d.flood/3))*(1-Math.min(.3,Math.abs(d.list)*SD.list.slow));m.turn=(b.turn||1)*d.rud*(d.jam?.15:1);
  if(d.jam&&!s.ext)s.a=nv_wrap(s.a+d.jam*D.turn*SD.rud.drift*(.35+.65*Math.abs(s.v)/D.sp)*dt);
  // a ship sailed by the sea map (seasim.js): it reads s.slow and s.turn; a jammed rudder swings her round her own turning circle
  if(s.ext){s.slow=+m.sp.toFixed(3);s.turn=+m.turn.toFixed(3);if(d.jam){const R=typeof SEA!=="undefined"&&SEA.T[s.k]?SEA.T[s.k].R:110;s.a=nv_wrap(s.a+d.jam*Math.abs(s.v)/R*SD.rud.drift*dt);}}}
const sd_ONE={rof:1,launch:1,sp:1,turn:1};
// ---------- between battles ----------
function sd_save(s){const d=sd_get(s),o={hp:+Math.max(0,s.hp/s.mx).toFixed(3)},g=[],aa=[];s.g.forEach((m,i)=>{if(m.off===2)g.push(i);});s.aa.forEach((m,i)=>{if(m.off===2)aa.push(i);});
  if(g.length)o.g=g;if(aa.length)o.aa=aa;if(d.eng<1)o.eng=+d.eng.toFixed(2);if(d.rud<1)o.rud=+d.rud.toFixed(2);if(d.h.length)o.h=d.h.map(q=>q.slice());if(d.deck.length)o.deck=d.deck.map(q=>[q[0],q[1],1]);if(d.low>.3)o.low=+Math.min(1.5,d.low).toFixed(1);return o;}
function sd_load(s,o){const d=sd_get(s);if(!o)return s;s.hp=Math.max(1,Math.min(s.mx,(o.hp??1)*s.mx));for(const i of o.g||[])if(s.g[i]){s.g[i].off=2;s.g[i].el=-.08;s.g[i].a=nv_wrap(s.g[i].a+((i*37)%7-3)*.07);}for(const i of o.aa||[])if(s.aa[i])s.aa[i].off=2;
  d.eng=o.eng??1;d.rud=o.rud??1;d.h=(o.h||[]).slice(0,SD.holes).map(q=>q.slice());d.deck=(o.deck||[]).map(q=>[q[0],q[1],1]);d.low=o.low||0;d.reg=0;d.st=s.hp<=s.mx*SD.stage[2]?3:s.hp<=s.mx*SD.stage[1]?2:s.hp<=s.mx*SD.stage[0]?1:0;d.rev++;return s;}
// repairs between battles on the saved data. hp: the new health share (leave out: unchanged). base: in a naval base, so wrecked mounts, engine and steering are made good.
// Holes close as health comes back: a hole stays while health is still below what it was when that hit landed.
function sd_dock(o,{hp,base}={}){if(hp!=null)o.hp=+Math.max(o.hp||0,Math.min(1,hp)).toFixed(3);if(base){delete o.g;delete o.aa;delete o.eng;delete o.rud;delete o.low;}
  if(o.h){o.h=o.h.filter(q=>q[3]>=o.hp-.02);if(!o.h.length)delete o.h;}if(o.hp>=.999){delete o.deck;delete o.low;}return o;}
if(typeof module!=="undefined"&&module.exports)module.exports={SD,sd_mode,sd_save,sd_load,sd_dock,sd_hit,sd_step};
