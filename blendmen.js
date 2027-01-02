"use strict";
// ---------- The soldiers made in Blender (blender/soldier.py) ----------
// One finished body per nation with its own picture, on the same joints as the old ones. Recorded movements turn it through solrig.js; the old running, kneeling and lying poses are laid
// on it joint by joint (soldiers.js gives them in k.sk), so that the men move as before. BM3.off=1 (or ?bs=0) brings the old men back. From high up the old light shape is used.
const BM3={off:/[?&]bs=0/.test(location.search)?1:0,N:{de:1},R:{rif:1,mg:1,at:1,gnr:1},
 has(n,role){return !this.off&&this.N[n]&&this.R[role]&&M2B.has("u"+n+"_L0");},
 on(n,role){return this.has(n,role)&&!RN.low&&RN.zoom<118;},
 lod:()=>RN.zoom<62?"L":"M",
 // all layers in one: places, and which two bones hold each point
 raw(n,l){const k="bm|"+n+l;if(GEO.has(k))return GEO.get(k);RIG.w(0,0,1,0);const B=RIG.B,P=[],Q=[],U=[],X=[],W=[],I=[];
  for(let L=0;L<7;L++){const e=M2B.G["u"+n+"_"+l+L];if(!e)continue;const g=e.g,p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,o=P.length/3,qn=q.normalized?1/127:1;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let w;
    if((L===3||L===4)&&Math.abs(z)>.6){const s=L===3?"R":"L",t=Math.max(0,Math.min(1,(Math.abs(z)-.642)/.04));w=[B["fore"+s],B["hand"+s],t*t*(3-2*t)];}else w=RIG.w(L,x,y,z);
    P.push(x,y,z);Q.push(q.getX(i)/127,q.getY(i)/127,q.getZ(i)/127);U.push(u.getX(i)/65535,u.getY(i)/65535);X.push(0,L);W.push(w[0],w[1],w[2]);}for(const i of g.index.array)I.push(o+i);}
  this.skirt(P,X,W,I);const r={P,Q,U,X,W,I};GEO.set(k,r);return r;},
 // the skirt of the tunic hangs with the legs: each half with its own thigh, the front more than the back. The tunic is the piece that reaches from the neck to below the belt
 skirt(P,X,W,I){const c=P.length/3,id=new Map(),f=Array.from({length:c},(_,i)=>i),R=i=>{while(f[i]!==i)i=f[i]=f[f[i]];return i;};for(let i=0;i<c;i++){if(X[i*2+1])continue;const k=[0,1,2].map(j=>Math.round(P[i*3+j]*2000)).join();if(id.has(k))f[R(i)]=R(id.get(k));else id.set(k,i);}
  for(let i=0;i<I.length;i+=3){if(X[I[i]*2+1])continue;const a=R(I[i]);f[R(I[i+1])]=a;f[R(I[i+2])]=a;}const lo={},hi={};for(let i=0;i<c;i++){if(X[i*2+1])continue;const k=R(i),y=P[i*3+1];lo[k]=Math.min(lo[k]??9,y);hi[k]=Math.max(hi[k]??-9,y);}
  const S=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v);};for(let i=0;i<c;i++){if(X[i*2+1])continue;const k=R(i);if(!(lo[k]<.78&&hi[k]>1.2))continue;const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(y>.93)continue;const t=S(.93,.8,y);W[i*3]=RIG.B.pelvis;W[i*3+1]=RIG.B[z>0?"thighR":"thighL"];W[i*3+2]=t*(.3+.65*S(-.08,.06,x));if(y<.88)X[i*2]=z>0?-1:-2;}},
 make(r,P,Q,X,W,I){const g=new THREE.BufferGeometry(),A=(a,n)=>new THREE.BufferAttribute(new Float32Array(a),n);g.setAttribute("position",A(P,3));g.setAttribute("normal",A(Q,3));g.setAttribute("uv",A(r.U,2));g.setAttribute("aX",A(X,2));if(W)g.setAttribute("aW",A(W,3));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),2);return g;},
 noGun:r=>r.I.filter((v,i)=>r.X[r.I[i-i%3]*2+1]!==5),
 // for the recorded movements
 rig(n,role,l){const g=role==="gnr",k="bmr|"+n+l+(g?"g":"");if(!GEO.has(k)){const r=this.raw(n,l);GEO.set(k,this.make(r,r.P,r.Q,r.X,r.W,g?this.noGun(r):r.I));}return GEO.get(k);},
 // the matrices of the bones for one of the old poses
 bones(n,role,pose){const S=p=>{const q=soldier(n,role==="gnr"?"rif":role,p,false);q.sk.arm=q.arm;return q.sk;},a=S("bind"),b=S(pose),M=Object.fromEntries(SMV.bones.map(x=>[x,new THREE.Matrix4()])),V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const fr=(p0,p1,ref)=>{const d=p1.clone().sub(p0),l=d.length();d.divideScalar(l);const z=ref.clone().addScaledVector(d,-ref.dot(d)).normalize(),x=d.clone().cross(z);return new THREE.Matrix4().makeBasis(x,d.multiplyScalar(l),z).setPosition(p0);},rel=(o,t)=>t.multiply(o.invert()),rt=(p,q,o)=>new THREE.Matrix4().compose(p,q,V(1,1,1)).multiply(new THREE.Matrix4().makeTranslation(-o.x,-o.y,-o.z));
  const T=rt(b.K.hip,b.FQ,V(0,.92,0));for(const x of["pelvis","spine","chest"])M[x].copy(T);
  const E=new THREE.Quaternion().setFromEuler(new THREE.Euler(...b.hr_));M.head.copy(rt(b.K.hd,E,a.K.hd));for(let i=0;i<16;i++)M.neck.elements[i]=(M.chest.elements[i]+M.head.elements[i])/2;
  [["R",1],["L",-1]].forEach(([c,s],i)=>{const side=V(0,0,1),h=(k)=>k.K.hip.clone().add(V(-Math.sin(k.K.yaw)*.08*s,-.01,.088*s));
   M["thigh"+c].copy(rel(fr(h(a),a.K.kn[i],side),fr(h(b),b.K.kn[i],b.side)));M["calf"+c].copy(rel(fr(a.K.kn[i],a.K.an[i],side),fr(b.K.kn[i],b.K.an[i],b.side)));
   const fq=(k)=>{const f=k.K.fd[i].clone().normalize(),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(V(0,0,0),f.clone().negate(),Math.abs(f.y)>.8?V(1,0,0):pose==="prone"&&k===b?V(0,-1,0):V(0,1,0)));return q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),-Math.PI/2));};
   M["foot"+c].copy(rt(b.K.an[i],fq(b).multiply(fq(a).invert()),a.K.an[i]));
   // where the old arm was too short for its hand, this one reaches the weapon
   {const C=b.arm[i],h=i?b.hl:b.hr,d=h.clone().sub(C.H),l=d.length();BM3.dev=(BM3.dev||{});BM3.dev[pose+role+i]=+l.toFixed(3);if(l>.001&&l<.14){const u=C.e.distanceTo(C.a)/(C.e.distanceTo(C.a)+C.H.distanceTo(C.e));C.e.addScaledVector(d,u);C.H=h.clone();}}
   const A=a.arm[i],C=b.arm[i],pa=V(-.25,-1,0).normalize();M["arm"+c].copy(rel(fr(A.a,A.e,pa),fr(C.a,C.e,C.pole)));M["fore"+c].copy(rel(fr(A.e,A.H,pa),fr(C.e,C.H,C.pole)));M["hand"+c].copy(rt(C.H,b.gp?b.q:new THREE.Quaternion(),A.H));});
  if(b.gp)M.gun.copy(rt(b.gp,b.q,a.gp||b.gp));M.sk=b;return M;},
 // one of the old poses, laid on the body
 pose(n,role,pose,l){const k="bmp|"+n+l+"|"+role+"|"+pose;if(!GEO.has(k)){const r=this.raw(n,l),M=this.bones(n,role,pose),B=SMV.bones.map(b=>M[b].elements),c=r.P.length/3,P=new Float32Array(c*3),Q=new Float32Array(c*3),X=new Float32Array(c*2),mv=pose==="run"||pose==="stand";
   for(let i=0;i<c;i++){const e=B[r.W[i*3]],f=B[r.W[i*3+1]],w=r.W[i*3+2],x=r.P[i*3],y=r.P[i*3+1],z=r.P[i*3+2],u=r.Q[i*3],v=r.Q[i*3+1],t=r.Q[i*3+2],o=[0,0,0];for(let j=0;j<3;j++){const a=e[j]+(f[j]-e[j])*w,b=e[4+j]+(f[4+j]-e[4+j])*w,d=e[8+j]+(f[8+j]-e[8+j])*w;P[i*3+j]=a*x+b*y+d*z+e[12+j]+(f[12+j]-e[12+j])*w;o[j]=a*u+b*v+d*t;}const q=Math.hypot(...o)||1;for(let j=0;j<3;j++)Q[i*3+j]=o[j]/q;const L=r.X[i*2]<0?-r.X[i*2]:r.X[i*2+1];X[i*2+1]=L===6||(L===1||L===2)&&!mv?0:L;}
   GEO.set(k,this.make(r,P,Q,X,null,role==="rif"?r.I:this.noGun(r)));}return GEO.get(k);},
 // the weapon of the old model alone, for the men who carry something else
 arm(n,role,pose){const k="bma|"+n+"|"+role+"|"+pose;if(!GEO.has(k)){const g=soldier(n,role,pose,true).build(50),a=g.attributes.aX,I=[];for(let i=0;i<a.count;i+=3)if(a.getY(i)===5)I.push(i,i+1,i+2);const r=new THREE.BufferGeometry();for(const q in g.attributes){const s=g.attributes[q],z=s.itemSize,A=new s.array.constructor(I.length*z);I.forEach((v,j)=>{for(let t=0;t<z;t++)A[j*z+t]=s.array[v*z+t];});r.setAttribute(q,new THREE.BufferAttribute(A,z,s.normalized));}r.boundingSphere=g.boundingSphere;GEO.set(k,r);}return GEO.get(k);},
 m:{},
 mat(n,rig){const k=n+(rig?"r":"");if(this.m[k])return this.m[k];if(rig)RIG.load();const[c,b]=M2B.T["u_"+n],m=this.m[k]=new THREE.MeshStandardMaterial({map:c,normalMap:b||null,roughness:.86,metalness:0,color:new THREE.Color(1.3,1.3,1.27)});m.onBeforeCompile=s=>{if(rig)s.uniforms.tR={value:RIG.tex};s.vertexShader=(rig?RIG.head():SHEAD)+s.vertexShader.replace("#include <beginnormal_vertex>","vec3 objectNormal=normal,sP=position;sMove(sP,objectNormal);vP=position;vC=aX.x;").replace("#include <begin_vertex>","vec3 transformed=sP;");};m.customProgramCacheKey=()=>"bman"+(rig?"r":"");m.bmr=rig;return m;},
 still(n,role,pose){const g=new THREE.Group(),one=(x,m)=>{const y=x.clone();y.setAttribute("iA",new THREE.BufferAttribute(new Float32Array(y.attributes.position.count*4),4));const o=new THREE.Mesh(y,m);o.castShadow=o.receiveShadow=true;o.customDepthMaterial=SDEP;g.add(o);};one(this.pose(n,role,pose,"L"),this.mat(n));if(role==="mg"&&typeof HG!=="undefined"&&HG.on()){const q=HG.geo(n,pose);if(q.g)one(q.g,HG.mat());}else if(role!=="rif"&&role!=="gnr")one(this.arm(n,role,pose),SMAT);return g;}};
// the pool of one man in one of the old poses, and with him his weapon
BM3.pool=function(n,role,pose){const l=this.lod(),k="bmp|"+n+l+"|"+role+"|"+pose;if(!GEO.has(k)){if(RN.bq>0)RN.bq--;else return null;}
 const p=pool("s|"+k,()=>this.pose(n,role,pose,l),this.mat(n),1);if(p.hg===undefined){p.hg=null;if(role==="mg"&&HG.on()){const q=HG.geo(n,pose);if(q.g)p.hg=pool("g|hg|"+n+"|"+pose,()=>q.g,HG.mat(),1);}else if(role!=="rif"&&role!=="gnr")p.hg=pool("g|"+role+n+pose,()=>this.arm(n,role,pose),SMAT,1);}return p;};
{const r0=RIG.pool;RIG.pool=function(n,role){if(!BM3.on(n,role))return r0.call(RIG,n,role);const l=BM3.lod(),k="bmr|"+n+l+(role==="gnr"?"g":"");if(!GEO.has(k)){if(RN.bq>0)RN.bq--;else return r0.call(RIG,n,role);}RIG.mat();return pool("r|"+k,()=>BM3.rig(n,role,l),BM3.mat(n,1),1);};
 const g0=grow;grow=function(p,c){g0(p,c);if(p.mat&&p.mat.bmr&&RIG.d)p.mesh.customDepthMaterial=RIG.d;};
 const s0=RIG.still;RIG.still=function(n,role,clip,t,hi){if(!BM3.has(n,role))return s0.call(RIG,n,role,clip,t,hi);RIG.mat();const q=BM3.rig(n,role,"L").clone(),c=q.attributes.position.count,A=new Float32Array(c*4),o=this.at(clip,t,[0,0,0,0]);for(let i=0;i<c;i++)A.set(o,i*4);q.setAttribute("iA",new THREE.BufferAttribute(A,4));const m=new THREE.Mesh(q,BM3.mat(n,1));m.customDepthMaterial=RIG.d;m.castShadow=true;m.frustumCulled=false;return m;};
 const l0=M2B.load;M2B.load=async function(){await l0.call(M2B);if(!BM3.off)for(const n in BM3.N)if(!M2B.has("u"+n+"_L0"))await M2B.set("u_"+n);};
 const j0=buildJobs;buildJobs=function(n){const J=j0(n);if(BM3.has(n,"rif"))for(const l of["L","M"]){for(const r of["rif","gnr"])J.push(()=>BM3.rig(n,r,l));for(const r of["rif","mg","at"])for(const p of r==="mg"?["run","stand","kneel","prone"]:["run","stand","kneel"])J.push(()=>BM3.pose(n,r,p,l));}return J;};}
