"use strict";
// ---------- The soldiers on their skeleton (solrig.js) in the game ----------
// Standing, aiming on foot, throwing and falling use the recorded movements. Running and kneeling keep the old poses (his call, 2 Jan 2027), and so do the men whose weapon needs both hands in a place of its own.
// RIG.on=0 (or ?rig=0 in the address) brings everything back as it was.
RIG.on=/[?&]rig=0/.test(location.search)?0:1;
RIG.roles={rif:1,eng:1,aoff:1,abn:1,aslt:1,mar:1,sas:1,sasn:1,con:1,snp:1,alp:1};
RIG.o=[0,0,0,0];RIG.T=new THREE.Matrix4();
// the pool of one man, all movements in one. Like solPool: fine shape close by, not too many new ones in one picture
RIG.pool=function(n,role){let hi=RN.zoom<118&&!RN.low;if(hi&&!GEO.has("rig|"+n+"|"+role+"|H")){if(RN.bq>0)RN.bq--;else hi=false;}const m=this.mat();return pool("r|"+n+"|"+role+(hi?"|H":""),()=>this.geo(n,role,hi),m,1);};
// new pools of these men need the skeleton in the shadow picture as well
{const g0=grow;grow=function(p,c){g0(p,c);if(RIG.m&&p.mat===RIG.m)p.mesh.customDepthMaterial=RIG.d;};}
RIG.put=function(n,role,M,clip,t){put(this.pool(n,role),M,this.at(clip,t,this.o));};
// ---------- men in the field ----------
// poseOf names the pose; which of them the skeleton takes over, and where in its movement the man is
{const s0=solPool,p0=put;let R=null;
 const hand=new THREE.Vector3(),gm=new THREE.Matrix4();
 RIG.pose=null;
 const po=poseOf;poseOf=function(m,u,Rg,n,still,fly){const p=po(m,u,Rg,n,still,fly);RIG.m0=m;RIG.st=still&&!fly;return p;};
 solPool=function(n,role,pose){R=null;if(RIG.on&&RIG.roles[role]&&RIG.m0){const m=RIG.m0,th=m.thr?G.t-m.thr:9;let c=null,t=0;
   if(pose==="throw"||pose==="throw2"){c="throw";const T=SMV.clips.throw[2];t=th/.95*T*.86;}
   else if(pose==="stand"&&RIG.st){/* on the move he walks with his rifle up; only a man who stands still takes the aiming picture */c="aim";t=G.t+(m.hq=m.hq??Math.random())*5;}
   else if(pose==="run"&&RIG.st){const s=SM.get(m);if(s&&s.am<.06){c="idle";t=G.t+(m.hq=m.hq??Math.random())*9;}}
   RIG.m0=null;if(c){const p=RIG.pool(n,role);R={p,c,t,n,g:pose==="throw"&&th<.5};return p;}}
  RIG.m0=null;return s0(n,role,pose);};
 put=function(p,M,a){if(R&&R.p===p){const q=R;R=null;RIG.at(q.c,q.t,RIG.o);p0(p,M,RIG.o);
   // the grenade in the throwing hand until it leaves
   if(q.g){const A=SMV.clips[q.c],i=Math.min(A[1]-1,Math.floor(q.t/A[2]*(A[1]-1)));RIG.joint(A[0]+i,RIG.B.handL,hand);gm.makeTranslation(hand.x+.06,hand.y+.03,hand.z);p0(pool("rgren"+(q.n==="de"?"d":""),()=>{const k=new SKit(q.n,false);if(q.n==="de"){k.limb("wood",V3(0,-.1,0),V3(0,.1,0),.014,.014,6);k.limb("gun",V3(0,.08,0),V3(0,.17,0),.034,.034,8);}else k.ball("olive",.042,0,0,0,1,1.25,1,false,8);return k.build(50);},matOf("us")),gm.premultiply(M));}
   return;}p0(p,M,a);};}
// where a joint is in picture r
RIG.joint=function(r,b,v){if(!this.P){const s=atob(SMV.d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);this.P=new Int16Array(u.buffer);}const n=this.N,o=r*n*7+n*4+b*3;return v.set(this.P[o]/8000,this.P[o+1]/8000,this.P[o+2]/8000);};
// ---------- the dead: a man who is simply shot falls with the recorded movement and drops his weapon; whoever is thrown by a blast flies as before ----------
{const d0=deadTick,M=new THREE.Matrix4(),Q=new THREE.Quaternion();
 deadTick=function(dt){if(!RIG.on)return d0(dt);const T=SMV.clips.death[2],mine=[],rest=[];for(const k of FX.K)(!k.bl&&RIG.roles[k.role]?mine:rest).push(k);FX.K=rest;d0(dt);
  for(const k of mine){if((k.t-=dt)<=0)continue;FX.K.push(k);k.rt=(k.rt||0)+dt;const e=Math.min(1,k.rt/.5);k.x+=k.vx*dt*(1-e);k.z+=k.vz*dt*(1-e);M.compose(tmpP.set(k.x,-sinkU(k.t,3.5)*1.15,k.z),k.q,tmpS.set(SS_,SS_,SS_));RIG.put(k.n,k.role,M,"death",Math.min(T,k.rt));}};}
// ---------- the men at the guns of open positions: every nation's own soldiers ----------
const CREW={col:null,
 // a model that is being built names a man: which movement, where (in the frame that it is building in) and with which turning part he goes
 add(k,c,x,y,z,ry,id){this.col.push({k,c,id,M:k.m.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z))});},
 // men of the Norman gun positions, by the part that turns with them: [movement, x, y of the feet, z, turn, size]
 N:{npb_t:[["cmg",-.33,-.72,.02,0,1.04],["cbelt",-.2,-.72,-.5,.06,1.04]],nmo_t:[["cdrop",.42,-1.35,-1.12,-1.45,1.06],["ckneel",-.35,-1.35,1.2,1.2,1.06]],
  nat_t:[["csit",-.74,-.18,-.58,0,1.05],["cload",-1.5,-.2,.5,.2,1.06],["cspot",-.75,-.2,-1.45,-.1,1.06]],
  n88_t:[["csit",-.28,.42,.98,0,1.04],["csit",-.28,.42,-.98,0,1.04],["cload",-1.75,.04,.42,.22,1.06],["cspot",-1.55,.04,-1.35,-.25,1.06]],
  nfv_t:[["csit",-.98,.06,0,0,1.04],["cload",-.2,.04,1.4,-1.4,1.06],["cload",-.2,.04,-1.4,1.4,1.06]]},
 bk:{aabat:1,gunbat:1}};
if(RIG.on){
 for(const K of[BKit,VKit]){const m0=K.prototype.man;K.prototype.man=function(x,y,z,o={}){if(CREW.col&&(this instanceof BKit||CREW.gun))return CREW.add(this,o.sit?"csit":["cload","cspot","cload"][CREW.col.length%3],x,y,z,o.ry||0,this instanceof BKit?null:"tur");return m0.call(this,x,y,z,o);};}
 const b0=baseGeo;baseGeo=function(n,k){const id=n+k;if(BG.has(id)||k.startsWith("nm|")||k.startsWith("m2|"))return b0(n,k);CREW.col=[];CREW.gun=CREW.bk[k];let q;try{q=b0(n,k);}finally{const L=CREW.col;CREW.col=null;if(q&&L.length){const A=(L[0].k.aims||[]).map(a=>a.id);q.crew=L.map(c=>({c:c.c,M:c.M,p:c.id==="tur"?"tur":c.id!=null?A.indexOf(c.id):null}));}}return q;};
 // draw them: the building's own place, and the turn of the part that they serve
 const W=new THREE.Matrix4(),S=new THREE.Matrix4(),T=new THREE.Matrix4(),far=()=>95*ZM/.7;
 const one=(n,par,M,c,t,s)=>{par.updateWorldMatrix(true,false);W.copy(par.matrixWorld).multiply(M);if(s!==1)W.multiply(S.makeScale(s,s,s));RIG.put(n,"gnr",W,c,t);};
 const bl0=buildings;buildings=function(dt){bl0(dt);const F=far();for(const[id,o]of BM){if(!o.visible||Math.abs(o.position.x-RN.cx)>F||Math.abs(o.position.z-RN.cy)>F)continue;const b=G.blds.find(b=>b.id===id);if(!b||b.un>0||b.pk)continue;const s=dm_stage(b.hp/BL[b.k].hp),n=SOL[nOf(b)]?nOf(b):"us";
   if(o.nmA){for(const q of o.nmA){const L=CREW.N[q.pk];if(!L)continue;L.forEach((m,i)=>{if(s>=3&&i%2)return;T.makeRotationY(-m[4]).setPosition(m[1],m[2],m[3]);one(n,q.m,T,m[0],G.t+id*1.7+i*.9,m[5]);});}continue;}
   if(o.crew===undefined){const k=typeof m2_bk==="function"?m2_bk(b):b.k,q=BG.get((typeof m2_bn==="function"?m2_bn(b):nOf(b))+k);o.crew=q&&q.crew||null;}
   if(o.crew)o.crew.forEach((m,i)=>{if(s>=2&&i%3===2||s>=3&&i%2)return;const par=m.p==="tur"?o.gt:m.p!=null&&m.p>=0?o.aims&&o.aims[m.p]&&o.aims[m.p].m:o;if(par)one(n,par,m.M,m.c,G.t+id*1.7+i*.9,1);});}};
}
// a man standing still for pictures (buttons, asset sheets)
RIG.still=function(n,role,clip,t,hi=true){const q=this.geo(n,role,hi).clone(),c=q.attributes.position.count,A=new Float32Array(c*4),o=this.at(clip,t,[0,0,0,0]);for(let i=0;i<c;i++)A.set(o,i*4);q.setAttribute("iA",new THREE.BufferAttribute(A,4));const m=new THREE.Mesh(q,this.mat());m.customDepthMaterial=this.d;m.castShadow=true;m.frustumCulled=false;return m;};
if(RIG.on){const b0=bldObj;bldObj=function(n,k,s){const o=b0(n,k,s),q=BG.get(n+k);if(q&&q.crew)q.crew.forEach((c,i)=>{const m=RIG.still(SOL[n]?n:"us","gnr",c.c,i*.9);m.applyMatrix4(c.M);(c.p==="tur"?o.gt:c.p!=null&&c.p>=0?o.aims[c.p].m:o).add(m);});return o;};}
if(RIG.on){const j0=buildJobs;buildJobs=function(n){const J=j0(n);for(const m of new Set([...Object.values(UN[n]).filter(d=>RIG.roles[d.mdl]).map(d=>d.mdl),"gnr"]))J.push(()=>RIG.geo(n,m,false));return J;};}

// ---------- the new guns on the coasts that have bunkers of their own (Iwo Jima, Salerno, Crete, ...): Pak 43 in the dug-in gun pits, MG 42 with two men in the open nests, and its barrel, or a painted gun barrel, out of the slits ----------
const GSW={col:null,on(){return !!this.col&&RIG.on&&M2B.has("nat_b");},
 add(k,t,x,y,z,ry,l,up){this.col.push({k,t,l,up:up||0,M:k.m.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z))});},
 pak(k,x){this.add(k,"pak",x,.25,0,0);for(const m of CREW.N.nat_t)CREW.add(k,m[0],x+m[1],.25+m[2],m[3],-m[4],"gun");k.bar("dark",[x,.5,0],[x+.03,.5,0],.01,.01,3);},
 // only what is ahead of x0 of a gun, moved back so that it begins at 0 on its axis
 cut(n,x0,y0,zm){const id="gsw|"+n;if(GEO.has(id))return GEO.get(id);const g=M2B.G[n].g,p=g.attributes.position,I=g.index.array,J=[],ok=i=>p.getX(i)>x0&&Math.abs(p.getZ(i))<zm&&p.getY(i)>y0-zm&&p.getY(i)<y0+zm;for(let i=0;i<I.length;i+=3)if(ok(I[i])&&ok(I[i+1])&&ok(I[i+2]))J.push(I[i],I[i+1],I[i+2]);const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(J);q.boundingSphere=g.boundingSphere;q.x0=x0;q.y0=y0;GEO.set(id,q);return q;},
 mesh(n,g){const m=new THREE.Mesh(g||M2B.G[n].g,M2B.mat(M2B.G[n].t));m.castShadow=m.receiveShadow=true;return m;},
 fit(o,q){if(!q.sw||!M2B.has("nat_b"))return;for(const s of q.sw){const par=s.a>=0&&o.aims&&o.aims[s.a]?o.aims[s.a].m:o,h=new THREE.Group();h.applyMatrix4(s.M);par.add(h);
   if(s.t==="pak"){h.add(this.mesh("nat_t"));o.pkB=this.mesh("nat_b");o.pkB.position.y=.98;o.pkB.rotation.z=.035;o.pkS=this.mesh("nat_s");o.pkS.visible=false;h.add(o.pkB,o.pkS);const c=this.mesh("nat_c");c.applyMatrix4(s.M);o.add(c);}
   else if(s.t==="mg2")h.add(this.mesh("npb_t"));
   else{const mg=s.t==="mg",g=mg?this.cut("npb_t",.40,.57,.075):this.cut("nat_b",.96,0,.4),f=mg?1:s.l/4.15,m=this.mesh(mg?"npb_t":"nat_b",g),u=new THREE.Group();u.rotation.z=s.up;u.scale.setScalar(f);m.position.set(-g.x0-(mg?0:.15),-g.y0,0);u.add(m);h.add(u);}}}};
if(RIG.on){
 const b1=baseGeo;baseGeo=function(n,k){const id=n+k;if(k[0]!=="l")return b1(n,k);if(BG.has(id)){if(BG.get(id).gs||!M2B.has("nat_b"))return b1(n,k);BG.delete(id);}GSW.col=[];let q;try{q=b1(n,k);}finally{const L=GSW.col;GSW.col=null;if(q){q.gs=M2B.has("nat_b");if(L.length)q.sw=L;}}return q;};
 const g1=gunParts;gunParts=function(o,q){g1(o,q);if(q.sw)GSW.fit(o,q);};
 const l1=M2B.load;M2B.load=async function(){await l1.call(M2B);if(G&&G.ld&&!M2B.has("nat_b"))await M2B.set("n_mg");};
 const bl1=buildings;buildings=function(dt){bl1(dt);for(const[id,o]of BM)if(o.pkB&&!o.nmA){const b=G.blds.find(b=>b.id===id);if(!b)continue;for(const a of o.aims)a.m.position.x=a.x;m2_recoil(o,G.t-(b.fx??-99));}};
}
