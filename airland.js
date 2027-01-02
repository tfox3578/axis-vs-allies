"use strict";
// ---------- Crete: an invasion from the air alone (his call, 2 Jan 2027) ----------
// No fleet, no landing craft. Regiments jump over the three drop zones; whoever holds an airfield has transports land there, one after the other, with any infantry, with supplies and, once, with the Corps HQ.
const AIRM={c_crete:[["Maleme airfield",585,668,815,682,"Maleme"],["Retimo airfield",1790,820,2010,800,"Retimo"]],crete:null};
const AIR={cd:30,sup:80,pay:60,
 fields(){const L=G.ld;if(!L.fd){const D=AIRM[G.M.id]||[["Maleme airfield",W*.5-125,H*.645,W*.5+125,H*.645,"Maleme"]];L.fd=D.map(([n,x0,y0,x1,y1,t])=>({n,x0,y0,x1,y1,t,x:(x0+x1)/2,y:(y0+y1)/2,o:L.def,ct:L.def}));}return L.fd;},
 held(s){return this.fields().find(f=>f.o===s&&!(f.th>G.t));},
 // both sides of a field count: men on it take it, and it goes with its town if nobody stands on it
 watch(){for(const f of this.fields()){const c=G.cities.find(c=>c.n===f.t),on=new Set();for(const R of G.regs)if(!R.rout&&!R.fake&&!isT(R)&&!(R.fly>0)&&R.m.length&&Math.hypot(R.x-f.x,(R.y-f.y)*1.5)<95)on.add(R.s);const T=new Set([...on].map(tm)),was=f.o;
   if(T.size===1&&f.o&&!T.has(tm(f.o))||T.size===1&&!f.o)f.o=[...on][0];else if(!T.size&&c&&c.o&&c.o!==f.ct)f.o=c.o;if(c)f.ct=c.o;f.th=f.o&&[...T].some(t=>t!==tm(f.o))?G.t+3:0;
   if(f.o!==was){if(f.o==="p")msg(f.n+" is yours. Transports can land",f);else if(was==="p")msg(f.n+" is lost. No more transports can land there",f);links();}}},
 zones(s,Z){for(const f of this.fields())if(f.o===s&&!(f.th>G.t))Z.push({x:f.x,y:f.y,r:CITYZ,on:true,un:0});},
 kinds:s=>ld_kinds(s),
 cost(s,k){return k==="#corps"?G.ld.hqp||0:k==="supply"?0:price(s,k);},
 no(s,k){const L=G.ld,S=G.S[s];if(s!==L.att)return"Not available";if(!this.held(s))return"Take an airfield first";if(k==="#corps"&&L.hq)return"The Corps HQ has already been flown in";if((L.acd||0)>G.t)return"The next transport is ready in "+Math.ceil(L.acd-G.t)+" s";
  if(S.money<this.cost(s,k))return"Not enough money";if(k!=="#corps"){const e=econ(s);if(!G.test&&e.n+G.planes.filter(p=>p.al&&p.s===s&&RG[nat(s)][p.k]&&!p.out).length>=Math.max(e.sl,1))return"Regiment limit reached";}return"";},
 call(s,k){const e=this.no(s,k);if(e)return e;const L=G.ld,f=this.held(s);G.S[s].money-=this.cost(s,k);if(k==="#corps")L.hq=1;L.acd=G.t+this.cd;this.fly(s,k,f);if(s==="p")msg("A transport is on the way to "+f.n);return"";},
 // al: [field, metres along the runway from the touch down point (minus: still in the air), what it is doing, seconds]
 fly(s,k,f){const l=Math.hypot(f.x1-f.x0,f.y1-f.y0),c=(f.x1-f.x0)/l,n=(f.y1-f.y0)/l,i=this.fields().indexOf(f),d=Math.min(900,(f.x0+110)/Math.max(.3,c));G.planes.push({id:G.id++,s,t:"t",x:f.x0-c*d,y:f.y0-n*d,a:Math.atan2(n,c),hp:600,job:"aland",al:{i,u:-d,st:"in",t:0,v:30,c,n,l},alt:1,hi:1,tx:f.x,ty:f.y,k,hq:0,cd:0,v:30});},
 move(p,dt){const A=p.al,f=this.fields()[A.i],end=Math.min(165,A.l-50);A.t+=dt;let alt=p.al.alt??1,a=Math.atan2(A.n,A.c);
  if(A.st==="in"){if(A.u<-170&&(f.o!==p.s||f.th>G.t)){A.st="off";A.t=0;p.out=p.out||2;this.back(p);}A.v=A.u<-60?30:clamp(30+(A.u+60)*-.11,23,30);A.u+=A.v*dt;alt=clamp((-A.u-6)/190,0,1);if(A.u>=0){A.st="roll";A.v=22;}}
  else if(A.st==="roll"){alt=0;A.v=Math.max(3.2,22*Math.sqrt(Math.max(0,1-A.u/end)));A.u+=A.v*dt;if(A.u>=end-2){A.st="park";A.t=0;A.v=0;}}
  else if(A.st==="park"){alt=0;A.v=0;if(A.t>1.4&&!p.out){p.out=1;this.unload(p,f);}if(A.t>6.5){A.st="turn";A.t=0;}}
  else if(A.st==="turn"){const u=Math.min(1,A.t/4);a+=Math.PI*(u*u*(3-2*u));if(u>=1){A.st="go";A.t=0;A.v=2;}}
  else if(A.st==="go"){a+=Math.PI;A.v=Math.min(30,A.v+dt*4.6);A.u-=A.v*dt;if(A.v>20)A.up=(A.up||0)+dt;alt=clamp((A.up||0)/8,0,1);}
  else{A.v=30;A.u+=A.v*dt;alt=1;}
  A.alt=alt;p.alt=alt;p.hi=alt>.5?1:0;p.v=p.rv=A.v;p.bank=0;p.a=a;p.x=f.x0+A.c*A.u;p.y=f.y0+A.n*A.u;p.gr=alt<.02?"al":null;if((A.st==="go"||A.st==="off")&&(p.x<-90||p.x>W+90||p.y<-90||p.y>H+90))p.gone=1;},
 back(p){if(p.k==="#corps")G.ld.hq=0;G.S[p.s].money+=this.cost(p.s,p.k);if(p.s==="p")msg("The airfield is under attack. The transport has turned back");},
 unload(p,f){const s=p.s,L=G.ld,sd=blk(p.x,p.y+20)?-1:1,q=openSpot(p.x-A_OFF,p.y+sd*19,4);if(p.k==="supply"){G.S[s].money+=this.pay;G.objs.push({id:G.id++,s,t:"aid",x:q.x,y:q.y,hp:1500,life:150});if(s==="p")msg("Supplies landed at "+f.n+": "+this.pay+" money, ammunition and oil",q);return;}
  const R=addR(s,p.k,q.x,q.y,0,{natv:p.natv});R.a=sd*Math.PI/2;for(const m of R.m)if(m.c==="inf"){m.x=p.x+R2(-3,1);m.y=p.y+sd*R2(3,5);}if(p.k==="#corps"){L.hq=2;msg(s==="p"?"Your Corps HQ has landed at "+f.n+". Unpack it":"The enemy Corps HQ has been flown in",R);}else if(s==="p")msg(rd(R).n+" landed at "+f.n,R);},
 step(dt){const L=G.ld;if((L.aw=(L.aw||0)-dt)<=0){L.aw=.5;this.watch();const s=L.att,f=this.held(s);
   if(!f)L.ast=G.t+6;else if(G.t>(L.ast||0)&&G.t>(L.acd||0)-this.cd+22&&!G.planes.some(p=>p.al&&!p.dead&&p.al.st!=="go"&&p.al.st!=="off"&&p.al.u>-420)){L.ast=G.t+this.sup;L.acd=Math.max(L.acd||0,G.t+24);this.fly(s,"supply",f);}
   if(s!=="p"||G.auto)this.ai(s);}},
 ai(s){if(!this.held(s)||G.S[s].out||G.t<(G.ld.aai||0))return;G.ld.aai=G.t+4;if(!G.ld.hq){this.call(s,"#corps");return;}const n=G.regs.filter(R=>R.s===s&&!isT(R)).length;if(n<9&&G.S[s].money>=price(s,"inf")+(G.S[s].up?140:0))this.call(s,Math.random()<.3&&this.kinds(s).includes("at")?"at":"inf");},
 info(){return this.held("p")?"The airfield is yours. Fly in infantry and your Corps HQ with the buttons on the right. Supplies land by themselves.":"There is no fleet. Drop paratroopers with Air drop, then take an airfield: transports land there with infantry, supplies and your Corps HQ.";},
 hello(){const L=G.ld,f=this.fields()[0];for(const d of[...$("msgs").children])if(/^Select your Corps HQ/.test(d.textContent))d.remove();if(L.att==="p"){const R=G.regs.find(R=>R.s==="p");RN.cx=R?R.x:f.x;RN.cy=R?R.y:f.y;msg("Everything comes by air. Press Air drop and pick a drop zone, then take "+f.n);}else msg("The enemy is coming by air. Hold the airfields");}};
const A_OFF=5;
{const l0=ld_layout;ld_layout=function(...a){const r=l0(...a),L=G.ld;if(L&&G.M.id in AIRM){L.air=1;}return r;};
 const pl=ld_place;ld_place=function(...a){const r=pl(...a),L=G.ld;if(L&&L.air){const S=nv_S(),K=new Set(ld_all().flatMap(Q=>[Q.ship,Q.tp]));S.ships=S.ships.filter(s=>!K.has(s.id));for(const Q of ld_all()){Q.ship=-1;Q.tp=-1;Q.fw=LD.first.length;}}return r;};
 // on the ground they keep nearly their size: one unloads trucks and men here
 const z0=psc;psc=p=>p.al?.54:z0(p);
 const e0=ld_econ;ld_econ=function(s){const L=G.ld;if(!L.air)return e0(s);if(!ld_isA(s))return[0,0,0,0];const up=G.S[s].up;return[LD.ship[0]-(up?0:G.S[s].winc||0),LD.ship[1],LD.ship[2],up?4:LD.cap];};
 const a0=ld_alive;ld_alive=function(s=G.ld.att){const L=ld_of(s);if(!G.ld.air||L.hq===3)return a0(s);if(G.planes.some(p=>p.s===s&&!p.dead&&!p.out&&(p.job==="drop"||p.al&&p.k!=="supply")))return true;if(L.hq===2&&!L.hqT&&!a0(s)){L.hq=0;L.hqp=150;if(s==="p")msg("The Corps HQ truck is lost. Another one can be flown in for 150 money");}if(L.hq===2)return a0(s);return G.regs.some(R=>R.s===s&&!isT(R))||m2_dropLeft()>0&&G.S[s].money>=price(s,"inf")||G.t<20;};
 const p0=stepP;stepP=function(dt){const M=G.ld&&G.ld.air?G.planes.filter(p=>p.al&&!p.dead):null;if(M)for(const p of M)p.gr=null;p0(dt);if(M){for(const p of M)if(!p.dead)AIR.move(p,dt);AIR.step(dt);for(const p of G.planes)if(p.al&&p.dead&&!p.lo){p.lo=1;if(!p.out){if(p.k==="#corps")G.ld.hq=0;if(p.s==="p"&&p.k!=="supply")msg(p.k==="#corps"?"The transport with the Corps HQ was shot down. Another one can be sent":"A transport was shot down with its "+RG[nat(p.s)][p.k].n.toLowerCase());}}}};
 // the computer as the invader: the airfield first, then fight as on land
 const i0=ld_aiAtt;ld_aiAtt=function(s){if(!G.ld.air)return i0(s);if(G.S[s].up)return false;const f=AIR.fields()[0],mine=f.o===s;for(const R of G.regs){if(R.s!==s||R.rout||R.fly>0||!R.m.length)continue;if(R.k==="#corps"){if(R.mode!=="deploy")for(const[x,y]of[[0,70],[60,70],[-60,70],[0,100],[90,40],[-90,40]])if(!deploy(R,f.x+x,f.y+y))break;continue;}if(isT(R)||G.t<(R.lo||0))continue;R.lo=G.t+5+Math.random()*3;if(R.mode==="idle"&&!R._hot&&Math.hypot(R.x-f.x,R.y-f.y)>(mine?110:40))order(R,f.x+R2(-50,50),f.y+R2(-10,60),"mv");}return true;};
 const c0=ldfx_cmds;ldfx_cmds=function(){const r=c0(),L=G.ld;if(!L.air||L.att!=="p")return r;const n=G.S.p.nat,S=G.S.p,f=AIR.held("p"),C=[],drop=r[0].find(q=>q.id==="lair");if(drop)C.push(drop);
  for(const k of AIR.kinds("p")){const q=RG[n][k];C.push({id:"af"+k,img:()=>regIcon(n,k),t:price("p",k),n:q.n,d:"A transport lands on your airfield and sets this regiment down. "+q.m.map(([u,c])=>c+" "+UN[n][u].n).join(", ")+".",s:price("p",k)+" money. One transport every "+AIR.cd+" seconds",no:AIR.no("p",k),f:()=>{const e=AIR.call("p",k);e&&msg(e);}});}
  C.push({id:"afhq",img:()=>unitThumb(n,"truck"),t:"HQ",n:"Fly in the Corps HQ",d:"A transport lands the Corps HQ truck on your airfield. Unpack it and build a base. If it is lost before it is unpacked, another one can be sent.",s:L.hqp?L.hqp+" money":"Free",no:AIR.no("p","#corps"),f:()=>{const e=AIR.call("p","#corps");e&&msg(e);}});
  const g=f||AIR.fields()[0];C.push({id:"aflook",ic:"eye",t:"Airfield",n:"Look at the airfield",d:f?f.n+" is yours":"Take "+g.n+" and transports can land",f:()=>look(g.x,g.y)});return[C,r[1]];};}
