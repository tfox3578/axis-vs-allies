"use strict";
// ---------- How the other admiral uses his gun ships (his F9, 2 Jan 2027: "it goes straight at you instead of broadsiding and mixes up with you too quickly") ----------
// Called from sAdmiral and sChase in seafight.js. He fights at the range of his big guns with his side to the enemy, opens the range again when the enemy closes, keeps his destroyers behind the line for a
// torpedo run at the right moment, sends crippled ships out of the line, keeps his guns with his carriers while it is a battle of aircraft, and lets his orders (a convoy, a passage, a ship that must live) decide
// where he stands. SAI.off.e=1 (or ?sai=0) brings the old admiral back.
const SAI={off:/[?&]sai=0/.test(typeof location!=="undefined"?location.search:"")?{p:1,e:1}:{},WANT:{battleship:.9,cruiser:.93,destroyer:.92},P:{ex:.8,cl:5,z:.1,op:.55,run:1e9,rest:0,first:12,wd:.15},
 rg:s=>NV.guns[NV.ships[s.k].main||"g5"].rg,mid(L){let x=0,y=0;for(const s of L){x+=s.x/L.length;y+=s.y/L.length;}return[x,y];},
 sk:L=>L[0].skill||"hard",
 // which gun ships sail with the carriers: all of them, as long as no enemy gun ship is near
 escort(side,cv,gun,C){if(this.off[side]||!cv.length)return null;const[x,y]=this.mid(cv);return C.some(c=>c.k!=="carrier"&&Math.hypot(c.x-x,c.y-y)<1250)?null:gun.slice();},
 // what this side is here for: {k:"guard",x,y} something of its own that must live, {k:"bar",x,y} a place that the enemy wants to reach
 aim(side){const own=SB.nv.ships.filter(s=>s.s===side&&s.cvy&&nv_live(s)&&!s.gone);if(own.length){const[x,y]=this.mid(own);return{k:"guard",x,y,r:850};}
  if(SB.mis&&side==="e"&&typeof SMI!=="undefined"&&SMI.part)for(let i=0;i<SMI.part.goals.length;i++){const q=SMI.part.goals[i];if(!q.main||SB.mis.g[i]||!q.at)continue;let p=null;try{p=q.at(SMI.h);}catch(e){}if(!p)continue;if(SB.nv.ships.some(s=>nv_live(s)&&Math.hypot(s.x-p.x,s.y-p.y)<90))continue;return{k:"bar",x:p.x,y:p.y,r:0};}
  return null;},
 // true: the gun ships have their orders
 guns(side,A,G,C,dir){if(this.off[side])return false;const sk=this.sk(G),foe=side==="p"?"e":"p",tp=c=>SB.war&&c.k==="transport";
  // crippled ships leave the line and come back when they are patched up
  if(sk!=="easy"&&G.length>1){for(const s of G){const h=s.hp/s.mx;if(s.wd?h>.5:h<SAI.P.wd&&C.some(c=>Math.hypot(c.x-s.x,c.y-s.y)<700)){s.wd=s.wd?0:1;s.wt=0;}}}
  const H=G.filter(s=>s.wd);if(H.length&&H.length<G.length){for(const s of H)if(!(s.wt>SB.t)){s.wt=SB.t+15;const c=C.slice().sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0],a=c?Math.atan2(s.y-c.y,s.x-c.x):dir>0?Math.PI:0;const f=sOrder([s],s.x+Math.cos(a)*420,s.y+Math.sin(a)*420,{form:"screen"});if(f)delete f.at;s.ord={auto:1};}G=G.filter(s=>!s.wd);}else for(const s of H)s.wd=0;
  const[x,y]=this.mid(G),WC=C.filter(c=>!tp(c)),O=this.aim(side);let T=null,bs=1e18;
  // the target: near, worth something, already hurt; with a charge to guard, whoever is nearest to that
  for(const c of WC.length?WC:C){const s=sShip(c.id),d=Math.hypot(c.x-x,c.y-y),q=(O&&O.k==="guard"?d*.5+Math.hypot(c.x-O.x,c.y-O.y):d)*(c.id===A.tid?.8:1)*(.65+.35*(s.seen?s.hp/s.mx:1))/Math.pow(NV.ships[c.k].cost,SAI.P.ex);if(q<bs){bs=q;T=c;}}
  const d=T?Math.hypot(T.x-x,T.y-y):1e9,far=Math.max(...G.map(s=>this.rg(s)));
  const go=(L,X,Y,form)=>{const f=SB.fleets.find(f=>f.id===L[0].fl),same=f&&f.ids.length===L.length&&L.every(s=>s.fl===f.id),e=same&&f.path.length?f.path[f.path.length-1]:same?[f.x,f.y]:null;if(e&&!f.at&&Math.hypot(e[0]-X,e[1]-Y)<150)return;const n=sOrder(L,sCl(X,90,SB.w-90),sCl(Y,90,SB.h-90),{form});if(n)delete n.at;for(const s of L)s.ord={auto:1};};
  // nothing in reach: take the place that the orders ask for
  if(O&&d>far*1.5){const tx=T?T.x:dir>0?SB.w*.8:SB.w*.2,ty=T?T.y:SB.h/2,a=Math.atan2(ty-O.y,tx-O.x);
   if(O.k==="guard"&&(!T||Math.hypot(T.x-O.x,T.y-O.y)>O.r)){go(G,O.x+Math.cos(a)*300,O.y+Math.sin(a)*300,"screen");return true;}
   if(O.k==="bar"){const r=T?Math.min(900,Math.hypot(tx-O.x,ty-O.y)*.55):700;go(G,O.x+Math.cos(a)*r,O.y+Math.sin(a)*r,"screen");return true;}}
  if(!T)return false;// the old sweep
  A.tid=T.id;const e=sShip(T.id),B=G.filter(s=>s.k!=="destroyer"),D=G.filter(s=>s.k==="destroyer");
  const att=L=>{const f=SB.fleets.find(f=>f.id===L[0].fl);if(!f||!f.at||f.at.id!==T.id||f.ids.length!==L.length)sAttack(L,e);const g=SB.fleets.find(f=>f.id===L[0].fl);if(g&&g.at){g.at.ai=1;if(A.sd)g.at.sd=A.sd;else A.sd=g.at.sd||0;}};
  for(const k of["battleship","cruiser"]){const L=B.filter(s=>s.k===k);if(L.length)att(L);}
  if(!D.length)return true;if(!B.length){att(D);return true;}
  // destroyers: behind the line on the side away from the enemy until the guns are engaged, then all together to the range of their torpedoes
  const[bx,by]=this.mid(B),bd=Math.hypot(T.x-bx,T.y-by),hurt=C.some(c=>c.k!=="destroyer"&&sShip(c.id).hp<sShip(c.id).mx*.5&&Math.hypot(c.x-bx,c.y-by)<620);if(bd<far*1.05&&!A.eng)A.eng=SB.t;
  if(A.run>SB.t){att(D);return true;}
  if(A.eng&&!(A.rn>SB.t)&&bd<far*1.05&&(hurt||SB.t-A.eng>SAI.P.first)||bd<250){A.run=SB.t+SAI.P.run;A.rn=SB.t+SAI.P.run+SAI.P.rest;att(D);return true;}
  const a=Math.atan2(by-T.y,bx-T.x);go(D,bx+Math.cos(a)*120,by+Math.sin(a)*120,"screen");return true;},
 // sailing to the enemy and along him: called every few seconds for a group that attacks
 chase(f,A,e,C){const L=f.ids.map(sShip).filter(nv_live);if(!L.length)return;const[X,Y]=this.mid(L),x=e.seen?e.x:C.x,y=e.seen?e.y:C.y,d=Math.hypot(x-X,y-Y),b=Math.atan2(y-Y,x-X),k=L[0].k,rg=Math.min(...L.map(this.rg)),want=rg*(this.WANT[k]||.8)*(this.sk(L)==="easy"?.8:1);
  // the side on which he passes: the one that needs the smaller turn, kept until the map's edge or a shore is in the way
  let hx=0,hy=0;for(const s of L){hx+=Math.cos(s.a);hy+=Math.sin(s.a);}if(!A.sd){const w=sWrap(Math.atan2(hy,hx)-b);A.sd=Math.abs(Math.sin(w))>.15?(w>0?1:-1):Math.abs(Y+Math.sin(b+1.5)*400-SB.h/2)<Math.abs(Y+Math.sin(b-1.5)*400-SB.h/2)?1:-1;}
  const free=(u,v,m=100)=>u>m&&v>m&&u<SB.w-m&&v<SB.h-m&&!sBlock(u,v,110);
  // far off: not at him but at a place beside him, so that the guns bear when he comes into range
  if(d>rg*1.75){const o=want*.95*A.sd;let u=x+Math.cos(b+1.571)*o,v=y+Math.sin(b+1.571)*o;if(!free(u,v)){u=x;v=y;}if(f.free)sForm(L,f.form);f.path=sPath(f.x,f.y,sCl(u,90,SB.w-90),sCl(v,90,SB.h-90));return;}
  // the distance it will be in a moment, going by how fast he is closing now
  const cl=A.d0!=null?Math.max(-9,Math.min(9,(d-A.d0)/Math.max(1,SB.t-A.t0))):0;A.d0=d;A.t0=SB.t;const E=(d+cl*SAI.P.cl-want)/want,z=SAI.P.z,tn=E>z?1.5-Math.min(1,(E-z)/.5)*(d<rg*.97?.42:.72):E<-z?1.5+Math.min(1,(-E-z)/.3)*SAI.P.op:1.5;
  const way=sd=>{for(const q of[0,.3,-.3,.6]){const go=b+sd*(tn+q);if(free(X+Math.cos(go)*210,Y+Math.sin(go)*210))return go;}return null;};let go=way(A.sd);if(go==null){go=way(-A.sd);if(go!=null){A.sd*=-1;const Q=SB.ai[f.s];if(Q)Q.sd=A.sd;}else go=b+A.sd*1.2;}
  const c=Math.cos(go),n=Math.sin(go);f.free=1;delete f.tr;f.a=sWrap(go);f.x=X;f.y=Y;
  // one behind the other along the course, in the order in which they are already sailing, a ship that is out of reach edges closer
  const R=L.map(s=>[s,(s.x-X)*c+(s.y-Y)*n]).sort((p,q)=>q[1]-p[1]),gap=k==="battleship"?135:k==="cruiser"?115:80,m=(R.length-1)/2;R.forEach(([s,al],i)=>{const ds=Math.hypot(x-s.x,y-s.y),la=-(s.x-X)*n+(s.y-Y)*c,to=ds>this.rg(s)*.93?A.sd*-Math.min(70,ds-this.rg(s)*.93+25):0;f.slots[s.id]=[Math.round(al*.4+(m-i)*gap*.6),Math.round(la*.5+to)];s.hold=0;});
  f.path=[[sCl(X+c*210,70,SB.w-70),sCl(Y+n*210,70,SB.h-70)]];}};
