// Admirals: every navy has one or two. Each gives the whole fleet a bonus of about 10% and has one ability, once per battle.
// Rules only, no drawing. SB.adm.p / .e = {i: which one, t: when the ability was used (-1 not yet)}. fx: multipliers read through nv_fx() in naval.js and by the sea files.
const ADM={
 us:[{f:4,n:"William Halsey",b:"Planes are refuelled and rearmed 12% faster",fx:{rearm:1.12},a:"Full Strike",d:"Every plane that is being rearmed is ready at once",dur:0},
     {f:5,n:"Raymond Spruance",b:"Dive bombers and torpedo planes do 10% more",fx:{air:1.1},a:"Perfect Timing",d:"Enemy carriers show on the map for 30 seconds, wherever they are",dur:30}],
 uk:[{f:4,n:"Andrew Cunningham",b:"Guns hit 12% more often at short range",fx:{close:1.12},a:"Close Action",d:"All guns reload 30% faster for 30 seconds",dur:30,on:{rof:1.3}},
     {f:5,n:"Bruce Fraser",b:"Battleship guns hit 8% more often at long range",fx:{long:1.08},a:"Radar Fire",d:"For 25 seconds your guns fire at full accuracy at every enemy in range, seen or not",dur:25}],
 su:[{f:4,n:"Nikolai Kuznetsov",b:"Anti-aircraft fire hits 12% more often",fx:{aa:1.12},a:"All Hands",d:"On all your ships fires go out, leaks are stopped, and jammed guns, rudders and flight decks work again",dur:0}],
 de:[{f:4,n:"Günther Lütjens",b:"Battleships are 10% faster",fx:{bbsp:1.1},a:"Breakout",d:"The whole fleet sails 40% faster for 25 seconds",dur:25,on:{speed:1.4}},
     {f:5,n:"Erich Raeder",b:"Guns reload 10% faster",fx:{rof:1.1},a:"Raider",d:"For 40 seconds the enemy can only see your ships from half the distance",dur:40}],
 jp:[{f:4,n:"Jisaburo Ozawa",b:"Planes fly 12% farther",fx:{far:1.12},a:"Decoy",d:"For 40 seconds the enemy sees your fleet in the wrong place, unless he is close",dur:40},
     {f:5,n:"Tamon Yamaguchi",b:"Planes take off 15% faster",fx:{launch:1.15},a:"Strike Back",d:"For 40 seconds carriers launch at full speed, even with a holed deck or crews busy with repairs",dur:40}],
 it:[{f:4,n:"Inigo Campioni",b:"Ships take 6% less damage",fx:{hurt:.94},a:"Fall Back",d:"For 30 seconds ships are 25% faster and shells hit them 20% less often",dur:30,on:{speed:1.25,dodge:.8}},
     {f:5,n:"Angelo Iachino",b:"Cruisers are 10% faster",fx:{casp:1.1},a:"Smoke Screen",d:"For 25 seconds smoke hides your ships: seen only from half the distance, and shells hit 40% less often",dur:25,on:{dodge:.6}}]};
const adMan=s=>{const q=typeof SB!=="undefined"&&SB&&SB.adm&&SB.adm[s];return q?(ADM[q.n]||[])[q.i]||null:null;};
// he sails in a flagship (q.f). Once she is lost, his bonus and his ability are gone
const adOf=s=>{const q=typeof SB!=="undefined"&&SB&&SB.adm&&SB.adm[s];return q&&!q.lost?(ADM[q.n]||[])[q.i]||null:null;};
const adAir=A=>!!(A.fx.rearm||A.fx.air||A.fx.far||A.fx.launch);
// the best ship for him: airmen in a carrier, gunners in a battleship; special ships before others, sound ones before damaged ones
function adBest(side,A){let b=null,bs=-1;for(const s of SB.nv.ships){if(s.s!==side||!nv_live(s)||NV.ships[s.k].arm==="mv"&&b)continue;const v=(NV.ships[s.k].arm==="mv"?.1:1)*NV.ships[s.k].cost*(s.sp?1.5:1)*(.4+.6*s.hp/s.mx)*(A&&adAir(A)===!!s.air?1.6:1)*(A&&A.fx.casp&&s.k==="cruiser"?1.3:1);if(v>bs){bs=v;b=s;}}return b?b.id:0;}
const adShip=s=>{const q=SB.adm&&SB.adm[s];return q?sShip(q.f):null;};
// called by the fight: has a flagship gone down (or fled)?
function adCheck(){if(!SB.adm)return;for(const s in SB.adm){const q=SB.adm[s];if(q.lost||!q.f)continue;const f=sShip(q.f);if(!f||!nv_live(f)){q.lost=1;if(f&&f.gone&&!(f.hp<=0)&&SB.esc.length)q.fled=1;nv_ev("flaglost",{side:s,id:q.f});}}}
const adOn=(s,a)=>{const q=typeof SB!=="undefined"&&SB&&SB.adm&&SB.adm[s];if(!q||q.t<0||q.lost)return false;const A=ADM[q.n][q.i];return A.a===a&&SB.t<q.t+A.dur;};
// the multiplier for ship or plane x (its side counts) and kind k; r: range as a share of the gun's reach
function adFx(x,k,r){const s=x.s,A=adOf(s);if(!A)return 1;const F=A.fx,on=A.on&&adOn(s,A.a)?A.on:null;let m=1;
 if(k==="acc"){if(F.close)m=1+(F.close-1)*sCl((.65-r)/.25,0,1);if(F.long&&x.k==="battleship")m=1+(F.long-1)*sCl((r-.4)/.25,0,1);return m;}
 if(k==="speed"){if(F.bbsp&&x.k==="battleship")m=F.bbsp;if(F.casp&&x.k==="cruiser")m=F.casp;}
 else if(F[k])m=F[k];if(on&&on[k])m*=on[k];if(k==="launch"&&adOn(s,"Strike Back"))m*=1.5;return m;}
// how much of the usual distance ship s can be seen from
const adHide=s=>adOn(s.s,"Raider")||adOn(s.s,"Smoke Screen")||adOn(s.s,"Decoy")?.5:1;
const adSet=(side,n,i,f)=>{const L=ADM[n];if(!L)return;i=Math.min(i,L.length-1);SB.adm=SB.adm||{};SB.adm[side]={n,i,t:-1,f:f||adBest(side,L[i])};};
function adUse(side){const q=SB.adm&&SB.adm[side],A=adOf(side);if(!A||q.t>=0||SB.over)return null;q.t=SB.t;const L=SB.nv.ships.filter(s=>s.s===side&&nv_live(s));
 if(A.a==="Full Strike"){for(const c of L)if(c.air)for(const k in c.air.sl)c.air.sl[k]=c.air.sl[k].map(v=>v>SB.nv.t&&v-SB.nv.t<=NV.deck.repair?0:v);}
 else if(A.a==="Radar Fire"){SB.blind=SB.blind||{};SB.blind[side]=SB.t+A.dur;}
 else if(A.a==="Decoy"){const a=sR()*6.283;q.o=[Math.cos(a)*620,Math.sin(a)*620];}
 else if(A.a==="All Hands"){for(const s of L){const d=s.dm;if(!d)continue;d.fire=d.flood=0;d.fp=[];d.jam=0;d.jt=0;d.rev++;for(const m of[...s.g,...s.aa])if(m.off===1)m.off=0;for(const h of d.deck)h[2]=1;if(s.air&&s.air.block>SB.nv.t)s.air.block=0;}}
 nv_ev("admiral",{side,x:L[0]?L[0].x:0,y:L[0]?L[0].y:0});return A;}
// sight: what the abilities change. Called by sSee for every ship; gives back true, false or null (no change)
function adSee(s,o){if(s.gone||!nv_live(s))return null;if(s.k==="carrier"&&adOn(o,"Perfect Timing"))return true;if(adOn(o,"Radar Fire")){for(const q of SB.nv.ships)if(q.s===o&&nv_live(q)&&NV.ships[q.k].main&&Math.hypot(q.x-s.x,q.y-s.y)<NV.guns[NV.ships[q.k].main].rg*1.05&&sClear(q.x,q.y,s.x,s.y))return true;}return null;}
// the computer's admiral picks his moment
function adAI(side){const q=SB.adm&&SB.adm[side],A=adOf(side);if(!A||q.t>=0||SB.t<20)return;const foe=side==="p"?"e":"p",L=SB.nv.ships.filter(s=>s.s===side&&nv_live(s)),C=Object.entries(SB.con[side]).map(([id,c])=>({s:sShip(+id),...c})).filter(c=>nv_live(c.s)),cv=L.filter(s=>s.air);
 const near=R=>L.filter(s=>C.some(c=>Math.hypot(c.x-s.x,c.y-s.y)<R)).length,hurt=L.reduce((n,s)=>n+(s.mx-s.hp)/s.mx,0)/Math.max(1,L.length),big=s=>NV.guns[NV.ships[s.k].main||"g5"].rg;
 const shoot=L.filter(s=>!s.air&&C.some(c=>c.s.seen&&Math.hypot(c.x-s.x,c.y-s.y)<big(s)*.9)).length,shot=L.filter(s=>SB.nv.t-(s.last??-99)<6).length;let go=false;
 switch(A.a){
  case"Full Strike":{let n=0;for(const c of cv)for(const k of["d","t"])n+=c.air.sl[k].filter(v=>v>SB.nv.t+8&&v<1e8).length;go=n>=Math.max(4,cv.length*4)&&C.length>0;break;}
  case"Perfect Timing":go=SB.nv.ships.some(s=>s.s===foe&&s.air&&nv_live(s))&&cv.some(c=>nv_ready(c,"d")+nv_ready(c,"t")>=6)&&!C.some(c=>c.k==="carrier")&&SB.t>45;break;
  case"Close Action":go=shoot>=Math.ceil(L.filter(s=>!s.air).length*.5)&&shoot>0;break;
  case"Radar Fire":go=near(NV.guns.g16.rg)>0&&L.some(s=>s.k==="battleship")&&SB.nv.ships.some(s=>s.s===foe&&nv_live(s)&&!s.seen);if(!go)go=shoot>0&&hurt>.25;break;
  case"All Hands":go=L.reduce((n,s)=>n+(s.dm?s.dm.fire+s.dm.flood+(s.dm.jam?1:0):0),0)>1.6;break;
  case"Breakout":go=near(700)>0&&near(400)===0&&L.some(s=>s.k==="battleship"||s.k==="cruiser")||hurt>.3;break;
  case"Raider":go=shot>0&&near(500)>0;break;
  case"Decoy":go=shot>0||near(700)>0&&cv.length>0;break;
  case"Strike Back":go=cv.some(c=>c.air.block>SB.nv.t||c.dm&&c.dm.mode==="repair")&&cv.some(c=>nv_ready(c,"d")+nv_ready(c,"t")>1)||SB.t>60&&C.length>0&&cv.some(c=>c.air.q.filter(q=>q.job==="strike").length>=4);break;
  case"Fall Back":case"Smoke Screen":go=shot>=Math.max(1,L.length*.4)&&hurt>.12;break;}
 if(go)adUse(side);}
const adPick=n=>Math.floor(Math.random()*(ADM[n]||[0]).length);
