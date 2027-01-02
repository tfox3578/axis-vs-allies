// The fight on the sea maps: who may shoot at whom, air strikes with fuel and search, the other admiral, and the end of the battle.
// Guns, shells, torpedoes and aircraft themselves are in naval.js; this file only gives them eyes and orders. No drawing in here.
const SF={spot:.6,lob:.45};
const sKey=(a,b)=>a.id*4096+b.id;
// how well s can lay her guns on o: 1 = sees it herself, .6 = reported by another ship or a plane, battleships may lob over an island on a report
function sVis(s,o,gk){if(s.mute)return 0;let M=SB.vm;if(!M||!(M.m instanceof Map)){M={t:-1,m:new Map()};Object.defineProperty(SB,"vm",{value:M,enumerable:false,configurable:true,writable:true});}if(SB.t-M.t>.5||SB.t<M.t){M.t=SB.t;M.m.clear();}const k=sKey(s,o);let v=M.m.get(k);if(v==null){const d=Math.hypot(o.x-s.x,o.y-s.y),cl=sClear(s.x,s.y,o.x,o.y);if(cl&&d<sType(s).see*adHide(o))v=1;else{const seen=o.seen||(SB.blind||{})[s.s]>SB.t;v=!seen?0:cl?SF.spot:-SF.lob;if((SB.blind||{})[s.s]>SB.t&&cl)v=1;}M.m.set(k,v);}return v<0?(gk==="g16"?-v:0):v;}
const sFoeOf=s=>s.s==="p"?"e":"p";
// does the side of ship c know where e is (now or from an old report)?
const sKnown=(c,e)=>!!SB.con[c.s][e.id];
// ---------- torpedo in the water ----------
function sDodge(s,dt){s.dt=(s.dt||0)-dt;if(s.dt<=0){s.dt=.4;s.ev=null;const see=(s.air?1.4:1)*(s.ai?NV.dodge[s.skill]||NV.dodge.normal:NV.dodge.own);for(const t of SB.nv.torps){if(t.ship===s.id||t.s===s.s&&Math.hypot(s.x-t.x,s.y-t.y)>170)continue;const dx=s.x-t.x,dy=s.y-t.y,c=Math.cos(t.a),n=Math.sin(t.a),al=dx*c+dy*n,ac=-dx*n+dy*c;if(al>0&&al<see&&Math.abs(ac)<sType(s).len*.75+al*.3){s.ev=t.a;if(!t.w){t.w=1;nv_ev("twarn",{id:s.id,x:t.x,y:t.y});}break;}}}
 // a carrier does not wait for the drop: she turns her stern to torpedo planes on their way in and goes to full speed
 if(s.ev==null&&s.air&&(s.pt2=(s.pt2||0)-dt)<=0){s.pt2=.5;s.pe=null;let bd=s.ai?460:330;for(const p of SB.nv.planes){if(p.t!=="t"||p.s===s.s||!p.load||p.dead||p.st!=="go")continue;const d=Math.hypot(p.x-s.x,p.y-s.y);if(d<bd){bd=d;s.pe=Math.atan2(s.y-p.y,s.x-p.x);}}}
 if(s.ev==null&&s.air&&s.pe!=null)return s.pe;
 if(s.ev==null)return null;const a=sWrap(s.ev-s.a),b=sWrap(s.ev+Math.PI-s.a);return s.a+(Math.abs(a)<Math.abs(b)?a:b);}
// ---------- air strikes ----------
// tg: {t:"s",id} an enemy ship (seen, or known from an old report) or {t:"p",x,y} a place to look. o.types ["d","t","b"], o.esc fighters, o.ap direction to attack from
function sSendStrike(c,tg,o={}){if(!nv_live(c)||!c.air)return 0;const con=tg.t==="s"?SB.con[c.s][tg.id]:null,n0=c.air.q.length,lk=con?{...con}:{x:tg.x,y:tg.y,a:0,v:0,t:SB.t,r:tg.r||0};if(tg.t==="s"&&!con)return 0;
 let n=0;for(const t of o.types||["d","t","b"])n+=nv_launch(c,t,{t:"s",id:tg.id||0},o.n||99);if(n){const e=Math.min(o.esc??c.air.esc,nv_ready(c,"f"));if(e)nv_launch(c,"f",{t:"s",id:tg.id||0},e,"esc");}
 nv_wave(c,c.air.q.slice(n0));for(const q of c.air.q.slice(n0))q.lk=lk,q.ap=o.ap??null,q.want=tg.id?sShip(tg.id)?.k:null;return n;}
const sFar=c=>(NV.far[c.n]||1)*(c.far||1)*nv_fx(c,"far"),sReach=(c,t)=>NV.reach[t]*sFar(c);
// called for a strike plane on its way: true while it is still travelling or searching
function sStrike(p,dt){const c=sShip(p.cv),P=NV.planes[p.t];if(!p.fk){p.fk=1;p.fu=NV.fuel[p.t]*(c?sFar(c):1);const q=p.tg&&p.tg.lk?p.tg:null;}
 p.fu-=dt;const home=c?Math.hypot(c.x-p.x,c.y-p.y)/P.sp*1.12+5:0;if(p.fu<home){p.st="rtb";return true;}
 let T=p.tg.id?sShip(p.tg.id):null;if(p.lk&&p.lk.r&&!nv_live(T)&&!(p.wv&&SB.nv.gr&&SB.nv.gr[p.wv]&&SB.nv.gr[p.wv].brk)){const F=p.lk.f?sShip(p.lk.f):null;if(nv_live(F)&&F.seen){p.tg={t:"s",id:F.id};T=F;}}if(nv_live(T)&&T.seen)return false;// in sight of someone: go and attack
 const L=p.lk;if(!L){p.st="rtb";return true;}
 // take the best ship this group can see from here
 p.lt=(p.lt||0)-dt;if(p.lt<=0){p.lt=.5;let b=null,bs=0;for(const e of SB.nv.ships){if(!nv_live(e)||!nv_en(e.s,p.s))continue;const d=Math.hypot(e.x-p.x,e.y-p.y);/* seek and destroy: what this group sees itself, and what any other plane or ship of the side keeps in sight near the area, in the circle or not (his F9, 2 Jan 2027) */if(d>SEA.pl.see2*1.15&&!(L.r&&e.seen&&d<SEA.pl.see2*3.5)||L.r&&Math.hypot(e.x-L.x,e.y-L.y)>L.r+130+SEA.pl.see2*2)continue;const on=p.wv?SB.nv.planes.reduce((n,o)=>n+(o!==p&&o.wv===p.wv&&!o.dead&&o.load&&o.tg&&o.tg.id===e.id?1:0),0):0,v=NV.ships[e.k].cost*(e.k===p.want?3:1)*Math.max(.15,1.4-d/500)/(1+on*1.1);if(v>bs){bs=v;b=e;}}if(b){p.tg={t:"s",id:b.id};p.found=1;b.seen=1;if(L.r&&!L.f){L.f=b.id;nv_ev("found",{id:b.id,cv:p.cv,s:p.s,x:b.x,y:b.y});}return false;}}
 // where she should be by now if she kept her course (at most 40 seconds ahead)
 const ag=Math.min(40,SB.t-L.t),gx=sCl(L.x+Math.cos(L.a)*L.v*ag,0,SB.w),gy=sCl(L.y+Math.sin(L.a)*L.v*ag,0,SB.h),d=Math.hypot(gx-p.x,gy-p.y);
 // seek and destroy: sweep the whole area in a widening spiral, one flight from each side, until something turns up or the fuel runs low
 if(L.r){const ox=(p.slot%4-1.5)*16,oy=(p.slot>>2)*16;if(p.se==null){if(d<70||d<L.r*.5)p.se=0;else{nv_fly(p,L.x+ox,L.y+oy,dt,P.sp,1.4);nv_alt(p,P.alt,dt,nv_cr());return true;}}
  const pit=SEA.pl.see2*1.3/6.283,R=Math.max(60,L.r*.85),w0=p.wh??(p.wh=0),rr=Math.min(R,40+pit*w0);p.wh=w0+P.sp/Math.max(60,rr)*dt;if(rr>=R&&p.wh>(R-40)/pit+6.8){p.wh=0;if(!L.nf){L.nf=1;nv_ev("nofind",{s:p.s,cv:p.cv});}}const w=p.wh+(p.t==="t"?3.14:p.t==="b"?1.57:0);nv_fly(p,L.x+Math.cos(w)*rr+ox,L.y+Math.sin(w)*rr+oy,dt,P.sp,1.6);nv_alt(p,P.alt,dt,nv_cr());return true;}
 if(p.se==null&&d<60)p.se=0;if(p.se!=null){p.se+=dt;if(p.se>45){p.st="rtb";return true;}const w=p.se*.42*(p.slot%2?1:-1)+p.slot*.35,R=70+p.se*7.5;nv_fly(p,L.sx=gx+Math.cos(w)*R,gy+Math.sin(w)*R,dt,P.sp,1.6);}
 else nv_fly(p,gx+(p.slot%4-1.5)*16,gy+(p.slot>>2)*16,dt,P.sp,1.4);
 nv_alt(p,P.alt,dt,nv_cr());return true;}
// the carrier is gone: find room on another one (a place whose aircraft was shot down), else come down in the sea
function sRehome(p){for(const c of SB.nv.ships)if(c.s===p.s&&nv_live(c)&&c.air&&!(c.air.block>SB.nv.t)){const L=c.air.sl[p.t],i=L.findIndex(v=>v>SB.nv.t+NV.deck.repair+5);if(i>=0){L[i]=-1;p.cv=c.id;p.slot=i;p.st="rtb";return true;}}return false;}
// planes of this carrier out on a mission, on their way up or waiting to leave (not the cover, not those already coming home)
const sAloft=c=>SB.nv.planes.reduce((n,p)=>n+(p.cv===c.id&&p.job!=="cap"&&!p.dead&&["roll","up","go"].includes(p.st)&&!p.rc?1:0),c.air.q.reduce((n,q)=>n+(q.job!=="cap"?1:0),0))+SB.planes.reduce((n,p)=>n+(p.by===c.id&&p.st<2?1:0),0);
const sRecall=c=>{let n=0;for(const p of SB.planes)if(p.by===c.id&&p.st<2){p.st=2;n++;}c.air.q=c.air.q.filter(q=>{if(q.job==="cap")return true;c.air.sl[q.t][q.slot]=0;n++;return false;});for(const p of SB.nv.planes)if(p.cv===c.id&&p.job!=="cap"&&["roll","up","go"].includes(p.st)&&!p.rc){if(p.st==="roll")p.rc=1;else p.st="rtb";n++;}return n;};
const sRedirect=(c,tg)=>{const con=tg.id?SB.con[c.s][tg.id]:null,lk=con?{...con}:{x:tg.x,y:tg.y,a:0,v:0,t:SB.t};let n=0;for(const p of SB.nv.planes)if(p.cv===c.id&&p.job==="strike"&&p.load&&["up","go"].includes(p.st)){p.tg={t:"s",id:tg.id||0};p.lk=lk;p.se=null;p.in=0;n++;}return n;};
// ---------- attack orders: the fleet closes to the range of its guns and keeps the enemy abeam ----------
// Every type fights at the range of its own guns, so an attack splits the group: battleships stand off, cruisers go nearer, destroyers nearest.
function sAttack(L,e,split){L=L.filter(s=>nv_live(s)&&s.k!=="carrier");if(SB.war&&L.some(s=>s.k!=="transport"))L=L.filter(s=>s.k!=="transport");/* transports do not go in with the guns */if(!L.length||!e)return;const F0=SB.fleets.find(f=>f.id===L[0].fl),fm=F0&&F0.form,keep=!split&&L.length>1&&(fm==="screen"||fm==="line");const K=keep?[]:["battleship","cruiser","destroyer"].filter(k=>L.some(s=>s.k===k));if(K.length>1){for(const k of K)sAttack(L.filter(s=>s.k===k),e);return;}const f=SB.fleets.find(f=>f.id===L[0].fl&&f.ids.length===L.length&&L.every(s=>s.fl===f.id))||sOrder(L,e.x,e.y,{form:keep?fm:L.length>1?SF.form||"line":"screen"});if(!f)return;f.at={id:e.id,t:0,sd:0};for(const s of L)s.ord={tg:{t:"s",id:e.id}};}
function sChase(f,dt){const A=f.at,e=sShip(A.id),C=SB.con[f.s][A.id];if(!nv_live(e)||!C){delete f.at;for(const i of f.ids){const s=sShip(i);if(s)s.ord={auto:1};}return;}A.t-=dt;if(A.t>0)return;A.t=3;if(A.ai&&!SAI.off[f.s]){SAI.chase(f,A,e,C);return;}/* the other admiral: seaai.js */
 const L=f.ids.map(sShip).filter(nv_live);if(!L.length)return;// a screen or a mixed line fights at the range of its big ships; the others guard them
 const rs=L.map(s=>NV.guns[NV.ships[s.k].main||"g5"].rg),big=L.filter(s=>s.k!=="destroyer"),rg=(f.form==="screen"?Math.max(...rs):f.form==="line"&&big.length?Math.min(...big.map(s=>NV.guns[NV.ships[s.k].main||"g5"].rg)):Math.min(...rs))*(SF.pref||.8),x=e.seen?e.x:C.x,y=e.seen?e.y:C.y,d=Math.hypot(x-f.x,y-f.y),b=Math.atan2(y-f.y,x-f.x);
 // which way to turn: the shortest turn from the course the ships are really on
 let hx=0,hy=0,X=0,Y=0;for(const s of L){hx+=Math.cos(s.a);hy+=Math.sin(s.a);X+=s.x/L.length;Y+=s.y/L.length;}if(!A.sd){const w=sWrap(Math.atan2(hy,hx)-b);A.sd=Math.abs(Math.sin(w))>.12?(w>0?1:-1):Math.hypot(x-SB.w/2,y-SB.h/2)&&Math.abs(Y+Math.sin(b+1.5)*300-SB.h/2)<Math.abs(Y+Math.sin(b-1.5)*300-SB.h/2)?1:-1;}
 // already in range: no sailing off to line up first. Every ship turns her side to him from where she is; one that cannot reach him yet edges closer
 const gr=s=>NV.guns[NV.ships[s.k].main||"g5"].rg*.94,ds=s=>Math.hypot(x-s.x,y-s.y),nr=L.filter(s=>ds(s)<gr(s)).length;
 if(e.seen&&nr*2>=L.length&&nr>=L.filter(s=>s.k!=="destroyer").length*.5){const D=Math.hypot(x-X,y-Y),B=Math.atan2(y-Y,x-X),mn=Math.min(...L.map(gr)),tn=D<mn*.25?1.7:D>mn*.8?1.22:1.4,ok=sd=>{const u=X+Math.cos(B+sd*tn)*190,v=Y+Math.sin(B+sd*tn)*190;return u>90&&v>90&&u<SB.w-90&&v<SB.h-90&&!sBlock(u,v,110);};
  if(!ok(A.sd)&&ok(-A.sd))A.sd*=-1;if(ok(A.sd)){const go=B+A.sd*tn,c=Math.cos(go),n=Math.sin(go);f.free=1;delete f.tr;f.a=sWrap(go);f.x=X;f.y=Y;for(const s of L){const q=Math.max(0,ds(s)-gr(s)),k=q?Math.min(110,q+40):0,u=s.x+Math.cos(B)*k-X,v=s.y+Math.sin(B)*k-Y;f.slots[s.id]=[Math.round(u*c+v*n),Math.round(-u*n+v*c)];s.hold=0;}f.path=[[X+c*200,Y+n*200]];return;}}
 if(f.free)sForm(L,f.form);
 // broadside on: closing or opening the range she still keeps every turret bearing (at least 43 degrees off the bow), only out of range she steers nearly straight at him
 const u=sCl((d-rg)/(rg*.22),-1,1),tn=1.5-(u>0?u*(d<rg*1.22?.75:1.2):u*.25),go=b+A.sd*tn;let gx=f.x+Math.cos(go)*170,gy=f.y+Math.sin(go)*170;if(gx<80||gy<80||gx>SB.w-80||gy>SB.h-80||sBlock(gx,gy,110)){A.sd*=-1;const g2=b+A.sd*tn;gx=f.x+Math.cos(g2)*170;gy=f.y+Math.sin(g2)*170;}
 gx=sCl(gx,70,SB.w-70);gy=sCl(gy,70,SB.h-70);f.path=d>rg*2.2?sPath(f.x,f.y,x,y):sPath(f.x,f.y,gx,gy);}
// carriers never lie still: with nothing else to do they steam to and fro
function sBeat(A,K,x,y){for(let i=0;i<4;i++){const n=A.bt=(A.bt||0)+1,X=sCl(x+(n%2?20:-20),130,SB.w-130),Y=sCl(y+(n%2?240:-240),130,SB.h-130);if(Math.abs(Y-y)>90&&!sBlock(X,Y,120)){sOrder(K,X,Y,{form:"screen"});return;}}}
// ---------- the other admiral ----------
// guns and carriers sail apart: the gun ships hunt, the carriers keep their distance with an escort, scouts look where nothing has been seen for a while
function sAdmiral(side,dt){const A=SB.ai[side]||(SB.ai[side]={t:0,sw:0});A.t-=dt;if(A.t>0)return;const L=SB.nv.ships.filter(s=>s.s===side&&nv_live(s)&&!s.cvy/* ships of a convoy keep to their road */);if(!L.length)return;A.t={easy:11,normal:7,hard:4}[L[0].skill]||4;/* how often the enemy admiral looks up from the chart, by difficulty */const foe=side==="p"?"e":"p",dir=SB.hm?(SB.hm[side][0]<SB.hm[foe][0]?1:-1):side==="p"?1:-1,C=Object.entries(SB.con[side]).map(([id,c])=>({...c,id:+id})).filter(c=>nv_live(sShip(c.id)));
 // beaten: make for the own edge of the map and get away
 {const v=q=>SB.nv.ships.filter(s=>s.s===q&&nv_live(s)).reduce((n,s)=>n+(SB.war&&s.k==="transport"?0:NV.ships[s.k].cost)*(.3+.7*s.hp/s.mx),0),st=SB.v0||(SB.v0={p:v("p"),e:v("e")});if(!SB.fast&&!SB.stay/* a mission */&&side==="e"&&!A.flee&&SB.t>60&&v("e")<st.e*.45&&v("e")<v("p")*.4){A.flee=1;for(const s of SB.nv.ships)if(s.s===side&&SB.war&&s.k==="transport")s.cvy=0;}if(A.flee){for(const s of L)if(SB.hm?Math.hypot(s.x-SB.hm.e[0],s.y-SB.hm.e[1])<210:s.x>SB.w-75){s.gone=1;SB.esc.push({wid:s.wid??null,sp:s.sp||null/* special */,hp:s.hp/s.mx,s:s.s,k:s.k,dm:typeof sd_save==="function"?sd_save(s):null});}const Q=L.filter(s=>!s.gone);if(Q.length&&!(A.ft>SB.t)){A.ft=SB.t+20;const y=Q.reduce((n,s)=>n+s.y/Q.length,0);sOrder(Q,SB.hm?SB.hm.e[0]:SB.w-20,SB.hm?SB.hm.e[1]:y,{form:"line"});for(const f of SB.fleets)if(f.s===side)delete f.at;}return;}}
 const cv=L.filter(s=>s.k==="carrier"),dd=L.filter(s=>s.k==="destroyer"),ca=L.filter(s=>s.k==="cruiser"),gun=L.filter(s=>s.k!=="carrier"),es=SAI.escort(side,cv,gun,C)||(cv.length&&gun.length>2?[...(ca.length>1?[ca[ca.length-1]]:[]),...dd.slice(Math.max(1,dd.length-1))].slice(0,Math.max(1,Math.floor(gun.length/3))):[]),G=gun.filter(s=>!es.includes(s)),K=[...cv,...es];
 const val=c=>SB.war&&c.k==="transport"?60:NV.ships[c.k].cost,near=(x,y,R)=>C.filter(c=>Math.hypot(c.x-x,c.y-y)<R),mid=L=>{let x=0,y=0;for(const s of L){x+=s.x/L.length;y+=s.y/L.length;}return[x,y];};
 if(G.length&&!SAI.guns(side,A,G,C,dir)){const[x,y]=mid(G);if(!A.g){A.g=1;}
  // warships first, always. Transports are hunted when no enemy warship is known (his rule). When the last warship is gone the battle is over, and transports left without an escort are lost
  const tp=c=>SB.war&&c.k==="transport",WC=C.filter(c=>!tp(c)),T=(WC.length?WC:C.slice()).sort((a,b)=>Math.hypot(a.x-x,a.y-y)/val(a)-Math.hypot(b.x-x,b.y-y)/val(b))[0];
  if(T){const f=SB.fleets.find(f=>f.id===G[0].fl);if(!f||!f.at||f.at.id!==T.id&&SB.t-(A.sinceT||0)>25){A.sinceT=SB.t;sAttack(G,sShip(T.id),1);}}
  else{const f=SB.fleets.find(f=>f.id===G[0].fl);if(!f||!f.path.length&&!f.at){const n=A.sw++;for(let t=0;t<14;t++){const X=SB.w*(dir===1?.35+.55*sR():.1+.55*sR()),Y=SB.h*(n%2?.15+.3*sR():.55+.3*sR());if(!sBlock(X,Y,130)){sOrder(G,X,Y,{form:"screen"});break;}}}}}
 if(K.length&&cv.length){const[x,y]=mid(cv);let b=null,bd=1e9;for(const c of C){const d=Math.hypot(c.x-x,c.y-y);if(d<bd){bd=d;b=c;}}const f=SB.fleets.find(f=>f.id===K[0].fl),same=f&&f.ids.length===K.length;
  if(b&&bd<(K.length>1?820:1050)){const a=Math.atan2(y-b.y,x-b.x);let g=null,gs=-1;for(let i=-3;i<=3;i++){const X=x+Math.cos(a+i*.42)*420,Y=y+Math.sin(a+i*.42)*420;if(X<90||Y<90||X>SB.w-90||Y>SB.h-90||sBlock(X,Y,115))continue;const q=Math.min(...C.map(c=>Math.hypot(c.x-X,c.y-Y)));if(q>gs){gs=q;g=[X,Y];}}if(g)sOrder(K,g[0],g[1],{form:"screen"});}
  else if(!same||!f.path.length){if(G.length){const[gx,gy]=mid(G),X=sCl(gx-dir*650,120,SB.w-120),Y=sCl(gy+(SB.h/2-gy)*.3,120,SB.h-120);if(Math.hypot(X-x,Y-y)>260)sOrder(K,X,Y,{form:"screen"});else sBeat(A,K,x,y);}else sBeat(A,K,x,y);}}
 // scouts
 const up=SB.planes.filter(p=>p.s===side&&p.st<2).length,want=C.length?1:2;if(up<want){const s=L.filter(s=>sScouts(s)>0).sort((a,b)=>sType(b).sr-sType(a).sr)[0];if(s){const old=C.sort((a,b)=>a.t-b.t)[0];let X,Y;if(old&&SB.t-old.t>12){X=old.x+Math.cos(old.a)*150;Y=old.y+Math.sin(old.a)*150;}else{const n=A.sc=(A.sc||0)+1;X=s.x+dir*(700+500*sR())*(n%5===4?-.4:1);Y=SB.h*[.2,.5,.8,.35,.65][n%5];}sScout(s,sCl(X,80,SB.w-80),sCl(Y,80,SB.h-80));}}}
// Breaking off a battle: every ship still has to get away. How likely she is lost on the way (0 to .95), from her damage, how near and how strong the enemy is, how far she is from her own edge of the map,
// how fast she still is, and whether sounder ships of her side stand between her and the enemy. A sound ship far from any enemy always gets home.
function sRisk(s){if(!nv_live(s))return 1;const T=sType(s),hp=s.hp/s.mx,sp=Math.max(1.5,T.sp*(s.slow||1)),far=(SB.hm?Math.hypot(s.x-SB.hm[s.s][0],s.y-SB.hm[s.s][1]):s.s==="p"?s.x:SB.w-s.x)/sp;let th=0,ne=null,nd=1e9;
 for(const e of SB.nv.ships){if(e.s===s.s||!nv_live(e))continue;const d=Math.hypot(e.x-s.x,e.y-s.y),D=NV.ships[e.k],pw=D.cost/80*(e.sp?1.4:1)*(.4+.6*e.hp/e.mx),gun=NV.guns[D.main||"g5"].rg,fast=SEA.T[e.k].sp*(e.slow||1)>sp?1.25:1;if(d<nd){nd=d;ne=e;}
  th+=pw*fast*sCl(1.35-d/(gun*1.7),0,1);if(e.air){const n=nv_ready(e,"d")+nv_ready(e,"t")+SB.nv.planes.filter(p=>p.cv===e.id&&p.load&&p.job==="strike"&&!p.dead).length;th+=.09*n*sCl(1.3-d/1700,0,1);}}
 let cov=0;if(ne)for(const o of SB.nv.ships)if(o!==s&&o.s===s.s&&nv_live(o)&&o.hp/o.mx>hp&&Math.hypot(o.x-ne.x,o.y-ne.y)<nd)cov+=NV.ships[o.k].cost/80;
 const d=s.dm,hurt=1-hp,weak=.12+1.7*Math.pow(hurt,1.4)+(d?(d.fire+d.flood)*.12+(d.jam?.5:0):0),t=.35+Math.min(1.3,far/150);let p=1-Math.exp(-th*weak*t/(1+.6*cov));if(d&&(d.fire+d.flood)>0&&hp<.12)p=Math.max(p,.35);return sCl(p,0,.95);}
// the fleet breaks off: roll for every ship. The lost ones go on SB.lost like any other
function sBreakOff(side){const G=[];for(const s of SB.nv.ships)if(s.s===side&&nv_live(s)){const p=sRisk(s);if(p>0&&Math.random()<p)G.push(s);else if(p>.05)s.hp=Math.max(s.mx*.03,s.hp-s.mx*p*.35*Math.random());}
 for(const s of G){s.hp=0;s.sink=s.sink||1;s.cnt=1;SB.lost.push({id:s.id,s:s.s,k:s.k,n:s.n,t:Math.round(SB.t),wid:s.wid??null,sp:s.sp||null,ret:1});}return G;}
// a practice target that steams about without shooting
function sParade(dt){const A=SB.ai.e||(SB.ai.e={t:0});A.t-=dt;if(A.t>0)return;A.t=6;const L=SB.nv.ships.filter(s=>s.s==="e"&&nv_live(s));if(!L.length)return;const f=SB.fleets.find(f=>f.id===L[0].fl);if(f&&f.path.length)return;for(let t=0;t<20;t++){const x=SB.w*(.45+sR()*.45),y=SB.h*(.12+sR()*.76);if(!sBlock(x,y,150)){sOrder(L,x,y,{form:"screen"});return;}}}
function sFight(dt){adCheck();SB.at=(SB.at||0)-dt;if(SB.at<=0){SB.at=3;if(!SB.tgt)adAI("e");if(SB.auto)adAI("p");}for(const f of SB.fleets)if(f.at)sChase(f,dt);if(SB.auto)sAdmiral("p",dt);if(!SB.tgt)sAdmiral("e",dt);else if(SB.tgt===2)sParade(dt);
 for(const p of SB.nv.planes)if(p.lk===undefined){p.lk=null;}
 // ships that went down
 for(const s of SB.nv.ships)if(s.sink>0&&!s.cnt){s.cnt=1;SB.lost.push({id:s.id,s:s.s,k:s.k,sp:s.sp||null/* special */,n:s.n,t:Math.round(SB.t),wid:s.wid??null});SB.fleets.forEach(f=>f.ids=f.ids.filter(i=>i!==s.id));SB.fleets=SB.fleets.filter(f=>f.ids.length);}
 SB.ck=(SB.ck||0)-dt;if(SB.ck<=0){SB.ck=1;const n=k=>SB.nv.ships.some(s=>s.s===k&&nv_live(s)&&!(SB.war&&s.k==="transport"))/* a fleet is beaten when its last warship is gone */;const p=n("p"),e=n("e");if(!p||!e){SB.et=(SB.et||0)+1;if(SB.et>(SB.fast?0:SB.nv.ships.some(s=>s.sink>4)?30:7))SB.over=p?"p":e?"e":"d";}else if(SB.t>2700)SB.over="d";}}
