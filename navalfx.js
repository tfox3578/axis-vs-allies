// Naval drawing: ships with every mount trained by the sim, anti-aircraft guns and their crews, gun smoke, splashes, tracers, aircraft, torpedo wakes.
// Reads the naval state (naval.js) and its event list; changes nothing in it. Everything here starts with nvfx_ / NFX, plus the two hooks ships.js calls: nv_aaRec and nv_fit.
//   nvfx_init(scene,{phone})   once
//   nvfx_frame(dt,camera)      every frame, after nv_step
//   nvfx_clear()               when a battle ends
// Map x,y is drawn at world x,z; height is world y. Ships are drawn at NV.scale.
const NFX={sc:null,ships:new Map(),planes:new Map(),bombs:[],cols:[],phone:0,t:0,wind:[1.6,.5],crewDist:170,lodDist:420,crewMax:4,geo:{},mat:{},q:1,on:1};
// ---------- hooks in ships.js ----------
// the light AA guns are left out of the hull mesh and drawn as separate turning parts; their places are noted on the kit
function nv_aaRec(kit,n,off){if(typeof sh_LOD!=="undefined"&&sh_LOD)return false;const p=V3(...off).applyMatrix4(kit.m),e=kit.m.elements;(kit.nvAA=kit.nvAA||[]).push([n,+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2),+Math.atan2(-e[2],e[0]).toFixed(3)]);return true;}
// parts of the light guns, built once: [carriage that turns, barrels that also elevate]
function nvfx_aaKits(n){const id="aa"+n;if(NFX.geo[id])return NFX.geo[id];const c=new sh_Kit(),b=new sh_Kit();
  if(n===1){b.box("metal",.5,.14,.12,-.05,0,0);b.rod("metal",[.2,0,0],[1.5,0,0],.03);b.box("metal",.3,.26,.07,-.1,.05,.1);for(const e of[-1,1]){b.face("sup",[V3(.25,-.35,e*.06),V3(.25,-.35,e*.48),V3(.25,.38,e*.48),V3(.25,.38,e*.06)],V3(1,0,0));b.face("sup",[V3(.24,-.35,e*.06),V3(.24,-.35,e*.48),V3(.24,.38,e*.48),V3(.24,.38,e*.06)],V3(-1,0,0));b.rod("metal",[-.3,0,e*.08],[-.62,-.08,e*.2],.03);}}
  else{c.cham("sup",1.5,.9,1.7,-.1,.95,0,.08);for(const e of[-1,1]){c.cham("sup",.9,.7,.35,.1,1.05,e*1.02,.05);c.box("sup",.05,1.3,.75,.86,1.25,e*.68,-.25);c.box("metal",.4,.05,.4,-.9,.9,e*.6);}
    const zs=n===2?[-.3,.3]:[-.75,-.35,.35,.75];for(const q of zs){b.cham("metal",1.1,.28,.22,.1,0,q,.04);b.turn("metal",[.6,0,q],"x",[[0,.07],[1.1,.06],[1.9,.045],[1.92,.08],[2.15,.1],[2.15,.05]],6);b.box("metal",.5,.22,.14,-.1,.24,q);}}
  return NFX.geo[id]={c:c.o.length?c:null,b};}
const NFX_PIV={1:[0,0,0],2:[.2,1.35,0],4:[.2,1.35,0]},NFX_MUZ={1:1.5,2:2.35,4:2.35};
// a sailor at his gun: about 80 triangles. Colours by nation: [helmet, shirt, trousers, wide brim]
const NFX_CREW={us:["#5f6a70","#6f8296","#3d4c66",0],uk:["#6a6d63","#e6e2d2","#2a3040",1],su:["#4b5440","#23262c","#1d2026",0],de:["#4a4f52","#d8d6c8","#2b3140",0],jp:["#6f6a48","#e2dfd0","#d6d2c0",0],it:["#666c62","#e0ddd0","#3a4150",0]};
function nvfx_manGeo(n,pose){const id="man"+n+pose;if(NFX.geo[id])return NFX.geo[id];const C=NFX_CREW[n]||NFX_CREW.us,k=new Kit(STYLE[n]||STYLE.us),sk="#c08e6c",lean=pose?.05:.28;
  both(s=>k.box(C[2],.16,.82,.15,pose?0:-.05*s,.41,.1*s,pose?0:-.1*s));k.box(C[1],.24,.6,.4,lean*.5,1.1,0,-lean);k.box(sk,.17,.2,.17,lean*1.05,1.52,0);k.ball(C[0],.14,lean*1.05,1.6,0,1.05,.8,1.05,true,6);if(C[3])k.limb(C[0],V3(lean*1.05,1.6,0),V3(lean*1.05,1.62,0),.21,.2,7);
  if(pose)both(s=>{k.limb(C[1],V3(.02,1.34,.23*s),V3(.3,1.05,.16*s),.055,.05,4);});else both(s=>{k.limb(C[1],V3(.12,1.36,.23*s),V3(.55,1.28,.17*s),.055,.05,4);});if(pose)k.box("#3b3d3a",.2,.24,.3,.36,1.02,0);
  const g=k.build(40);g.deleteAttribute("aX");return NFX.geo[id]=g;}
// where the men stand round a mount, in the mount's own frame (x along the barrels): [x, z, facing, pose]
const NFX_POST={1:[[-.78,0,0,0],[-.2,.85,-1.57,1]],2:[[-.35,1.2,0,0],[-1.45,-.45,0,1]],4:[[-.3,1.25,0,0],[-.3,-1.25,0,0],[-1.5,.5,0,1],[-1.55,-.55,.2,1]]};
// called by shipObj for every full-detail ship: add the turning light guns (three instanced meshes at most) and the crews
function nv_fit(G,d,n,o){const A=d.hull&&d.hull.nvAA;if(!A||!A.length||d.lod)return;const U=G.userData,B=U.body,mat=NFX.mat.aa||(NFX.mat.aa=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.1})),I={};U.aa=A;U.aaM=I;
  for(const nb of[1,2,4]){const L=A.map((q,i)=>q[0]===nb?i:-1).filter(i=>i>=0);if(!L.length)continue;const K=nvfx_aaKits(nb),mk=(kit,key)=>{const m=new THREE.InstancedMesh(sh_geo(n,"nvaa|"+key,kit,8),mat,L.length);m.castShadow=o.shadow!==false;m.frustumCulled=false;m.name="aa"+key;B.add(m);return m;};I[nb]={L,c:K.c?mk(K.c,nb+"c"):null,b:mk(K.b,nb+"b")};}
  // crews: one instanced mesh per pose, filled only while the camera is near
  const posts=[];A.forEach((q,i)=>{for(const p of NFX_POST[q[0]])posts.push([i,...p]);});U.posts=posts;U.crew=[0,1].map(pose=>{const L=posts.filter(p=>p[4]===pose),m=new THREE.InstancedMesh(nvfx_manGeo(n,pose),NFX.mat.crew||(NFX.mat.crew=new THREE.MeshLambertMaterial({vertexColors:true})),L.length);m.frustumCulled=false;m.visible=false;m.name="crew"+pose;B.add(m);return{m,L};});
  nvfx_aaPose(G,null,o.crew);}
// set every light gun of a ship: s = its sim ship (null: rest positions)
const nvfx_E=new THREE.Euler(0,0,0,"YZX"),nvfx_M=new THREE.Matrix4(),nvfx_M2=new THREE.Matrix4(),nvfx_Q=new THREE.Quaternion(),nvfx_V=new THREE.Vector3(),nvfx_ONE=new THREE.Vector3(1,1,1),nvfx_SC=new THREE.Vector3(1,1,1);
function nvfx_aaPose(G,s,crew){const U=G.userData,A=U.aa;if(!A)return;const I=U.aaM;
  for(const nb in I){const{L,c,b}=I[nb],pv=NFX_PIV[nb];L.forEach((i,j)=>{const q=A[i],m=s&&s.aa[i],ya=m?-m.a:q[4],el=m?(m.off?-.25:m.el):.4;nvfx_E.set(0,ya,0);nvfx_Q.setFromEuler(nvfx_E);nvfx_V.set(q[1],q[2],q[3]);nvfx_M.compose(nvfx_V,nvfx_Q,nvfx_ONE);if(c)c.setMatrixAt(j,nvfx_M);
      nvfx_E.set(0,0,el);nvfx_M2.makeRotationFromEuler(nvfx_E).setPosition(pv[0],pv[1],pv[2]);b.setMatrixAt(j,nvfx_M2.premultiply(nvfx_M));});if(c)c.instanceMatrix.needsUpdate=true;b.instanceMatrix.needsUpdate=true;}
  if(s&&typeof sdfx_aaPose==="function")sdfx_aaPose(G,s); // damage run
  if(U.life)for(const m of U.life)m.visible=!!crew; // nation look: extra sailors (shipnations.js)
  if(!U.crew)return;for(const{m,L}of U.crew){m.visible=!!crew;if(!crew)continue;L.forEach((p,j)=>{const q=A[p[0]],g=s&&s.aa[p[0]],ya=g?-g.a:q[4],dk=q[0]===1?q[2]-1.32:q[2]+.12,busy=g&&g.tp?Math.sin(NFX.t*9+j*2.1)*.035:0;if(g&&g.off){nvfx_M.makeScale(0,0,0);m.setMatrixAt(j,nvfx_M);return;}
      const cs=Math.cos(ya),sn=Math.sin(ya);nvfx_V.set(q[1]+p[1]*cs+p[2]*sn,dk+busy,q[3]-p[1]*sn+p[2]*cs);nvfx_E.set(0,ya+p[3],0);nvfx_Q.setFromEuler(nvfx_E);nvfx_M.compose(nvfx_V,nvfx_Q,nvfx_ONE);m.setMatrixAt(j,nvfx_M);});m.instanceMatrix.needsUpdate=true;}}
// ---------- particles: two point clouds (smoke and spray; fire and tracer heads) and one set of lines (tracers) ----------
function nvfx_puffTex(){const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.45,"rgba(255,255,255,.72)");g.addColorStop(.8,"rgba(255,255,255,.2)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);
  let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;x.globalCompositeOperation="destination-out";for(let i=0;i<26;i++){const a=r()*6.28,d=17+r()*14,q=4+r()*7,h=x.createRadialGradient(32+Math.cos(a)*d,32+Math.sin(a)*d,0,32+Math.cos(a)*d,32+Math.sin(a)*d,q);h.addColorStop(0,"rgba(0,0,0,.55)");h.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=h;x.fillRect(0,0,64,64);}return new THREE.CanvasTexture(c);}
class NvPts{constructor(max,add){this.max=max;this.n=0;this.P=new Float32Array(max*3);this.C=new Float32Array(max*4);this.S=new Float32Array(max);this.D=new Float32Array(max*12);const g=this.g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(this.P,3));g.setAttribute("aC",new THREE.BufferAttribute(this.C,4));g.setAttribute("aS",new THREE.BufferAttribute(this.S,1));
    this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{map:{value:NFX.tex||(NFX.tex=nvfx_puffTex())},k:{value:600}},vertexShader:"attribute vec4 aC;attribute float aS;varying vec4 vC;uniform float k;void main(){vC=aC;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(420.,aS*k/max(1.,-mv.z));}",fragmentShader:"uniform sampler2D map;varying vec4 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vC.rgb,vC.a*t.a);if(gl_FragColor.a<.01)discard;}"});
    this.o=new THREE.Points(g,this.m);this.o.frustumCulled=false;this.o.renderOrder=add?6:5;}
  // x,y,z, velocity, size, growth per second, life, colour, alpha, drag, gravity, colour it fades to (optional)
  add(x,y,z,vx,vy,vz,sz,gr,life,r,g,b,a,drag=1,grav=0,r2=r,g2=g,b2=b){if(this.n>=this.max)return;const i=this.n++,D=this.D,j=i*12;this.P[i*3]=x;this.P[i*3+1]=y;this.P[i*3+2]=z;D[j]=vx;D[j+1]=vy;D[j+2]=vz;D[j+3]=gr;D[j+4]=life;D[j+5]=life;D[j+6]=a;D[j+7]=drag;D[j+8]=grav;D[j+9]=r2;D[j+10]=g2;D[j+11]=b2;this.S[i]=sz;this.C[i*4]=r;this.C[i*4+1]=g;this.C[i*4+2]=b;this.C[i*4+3]=a;}
  step(dt){const P=this.P,C=this.C,S=this.S,D=this.D;let n=this.n;for(let i=0;i<n;i++){const j=i*12;D[j+4]-=dt;if(D[j+4]<=0){n--;if(i<n){P.copyWithin(i*3,n*3,n*3+3);C.copyWithin(i*4,n*4,n*4+4);S[i]=S[n];D.copyWithin(j,n*12,n*12+12);}i--;continue;}
      const dr=Math.exp(-D[j+7]*dt);D[j]*=dr;D[j+1]=D[j+1]*dr-D[j+8]*dt;D[j+2]*=dr;P[i*3]+=D[j]*dt;P[i*3+1]+=D[j+1]*dt;P[i*3+2]+=D[j+2]*dt;if(D[j+8]>0&&P[i*3+1]<.05){P[i*3+1]=.05;D[j+1]=0;}S[i]=Math.max(.01,S[i]+D[j+3]*dt);const u=D[j+4]/D[j+5],f=Math.min(1,dt*2.2);C[i*4]+=(D[j+9]-C[i*4])*f;C[i*4+1]+=(D[j+10]-C[i*4+1])*f;C[i*4+2]+=(D[j+11]-C[i*4+2])*f;C[i*4+3]=D[j+6]*Math.min(1,u*2.2)*Math.min(1,(1-u)*14+.25);}
    this.n=n;const g=this.g;g.setDrawRange(0,n);g.attributes.position.needsUpdate=g.attributes.aC.needsUpdate=g.attributes.aS.needsUpdate=true;}}
// Tracers: each round leaves its own barrel fast, slows down, drops a little, and shows as a thin streak that fades towards its tail.
class NvLines{constructor(max){this.max=max;this.L=[];const n=max*4,I=new Uint16Array(max*6);this.P=new Float32Array(n*3);this.O=new Float32Array(n*3);this.C=new Float32Array(n*4);this.E=new Float32Array(n*2);for(let i=0;i<max;i++){const v=i*4;I.set([v,v+1,v+2,v+2,v+1,v+3],i*6);this.E.set([-1,0,1,0,-1,1,1,1],i*8);}
    const g=this.g=new THREE.BufferGeometry();g.setIndex(new THREE.BufferAttribute(I,1));g.setAttribute("position",new THREE.BufferAttribute(this.P,3));g.setAttribute("aO",new THREE.BufferAttribute(this.O,3));g.setAttribute("aC",new THREE.BufferAttribute(this.C,4));g.setAttribute("aE",new THREE.BufferAttribute(this.E,2));
    this.u={uV:{value:new THREE.Vector2(1500,900)},uP:{value:1}};
    // aE: side of the streak (-1, 1), 0 at the tail and 1 at the head. The two ends are set apart across the screen: at least about a pixel and a half wide
    this.o=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:this.u,
      vertexShader:"attribute vec3 aO;attribute vec4 aC;attribute vec2 aE;uniform vec2 uV;uniform float uP;varying vec4 vC;varying vec2 vE;void main(){vC=aC;vE=aE;vec4 a=projectionMatrix*modelViewMatrix*vec4(position,1.),q=projectionMatrix*modelViewMatrix*vec4(aO,1.);vec2 d=(a.xy/max(a.w,.01)-q.xy/max(q.w,.01))*uV;if(aE.y<.5)d=-d;float l=length(d);d=l>.01?d/l:vec2(1.,0.);float w=max(1.5*uP,.17*projectionMatrix[1][1]*uV.y/max(a.w,1.));a.xy+=vec2(-d.y,d.x)*aE.x*w/uV*a.w;gl_Position=a;}",
      fragmentShader:"varying vec4 vC;varying vec2 vE;void main(){float e=1.-vE.x*vE.x,h=vE.y*vE.y,k=vC.a*e*h;vec3 c=vC.rgb*(1.+h*h*.9);gl_FragColor=vec4(c*k,k*.12);}"}));this.o.frustumCulled=false;this.o.renderOrder=7;}
  // a round from a towards b, leaving at speed v, streak len long, after a delay. o: over = how far on it flies (1 = stops at b), dark = no tracer, only the flash at the muzzle, go = where from and to, asked for when it leaves, end = what happens when it gets there
  add(a,b,v,col,len=5,wait=0,mz=0,o={}){if(this.L.length>=this.max)return;this.L.push({a,b,v,col,len,t:-wait,mz,...o});}
  start(q){q.fl=1;if(q.go){const r=q.go();if(!r)return false;q.a=r[0];q.b=r[1];}const k=NV_TR.drag,a=q.a,b=q.b,d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1,f=Math.min(.9,d*k/q.v),t=-Math.log(1-f)/k; // time to b: aimed that much higher as the round will drop
    const y=b[1]-a[1]+NV_TR.g*t*t/2,D=Math.hypot(b[0]-a[0],y,b[2]-a[2])||1;q.u=[(b[0]-a[0])/D,y/D,(b[2]-a[2])/D];q.T=t*(q.over||1);
    if(q.mz&&NFX.F)NFX.F.add(a[0],a[1],a[2],0,0,0,q.mz,-q.mz*4,.07,1,.9,.6,1);return !q.dark||!!q.end;}
  at(q,t,o){const k=NV_TR.drag,l=q.v/k*(1-Math.exp(-k*t));o[0]=q.a[0]+q.u[0]*l;o[1]=q.a[1]+q.u[1]*l-NV_TR.g*t*t/2;o[2]=q.a[2]+q.u[2]*l;return o;}
  step(dt){const P=this.P,O=this.O,C=this.C,h=[0,0,0],r=[0,0,0];let n=0;if(typeof RND!=="undefined"&&RND&&RND.getDrawingBufferSize){RND.getDrawingBufferSize(this.u.uV.value);this.u.uP.value=RND.getPixelRatio();}
    this.L=this.L.filter(q=>{q.t+=dt;if(q.t<0)return true;if(!q.fl&&!this.start(q))return false;const v=q.v*Math.exp(-NV_TR.drag*q.t),t0=Math.max(0,q.t-q.len/v);if(t0>=q.T){if(q.end)q.end();return false;}this.at(q,Math.min(q.t,q.T),h);if(h[1]<.1)return false;if(q.dark)return true;this.at(q,t0,r);
      const w=(1-.35*q.t/q.T)*(q.over>1?Math.min(1,(q.T-t0)/(q.T*.12)):1);for(let i=0;i<4;i++){const e=i>1?h:r,f=i>1?r:h,j=(n*4+i)*3,c=(n*4+i)*4;P[j]=e[0];P[j+1]=e[1];P[j+2]=e[2];O[j]=f[0];O[j+1]=f[1];O[j+2]=f[2];C[c]=q.col[0];C[c+1]=q.col[1];C[c+2]=q.col[2];C[c+3]=w;}n++;return true;});
    const g=this.g;g.setDrawRange(0,n*6);for(const k of["position","aO","aC"])g.attributes[k].needsUpdate=true;}}
// drag and drop of tracer rounds; rounds per barrel in a burst, seconds between them, share that glows, muzzle speed, streak, muzzle flash; barrels of the 40 mm mounts side by side
const NV_TR={drag:.75,g:13,20:{n:4,gap:.125,glow:.34,v:250,len:7,mz:1.1,col:[1,.66,.22]},40:{n:2,gap:.36,glow:.85,v:235,len:9,mz:2.1,col:[1,.5,.16]},z:{1:[0],2:[-.3,.3],4:[-.75,-.35,.35,.75]},
 // each nation's own guns: the fast 25 mm of Japan, the pom-pom's slower shells, the hand-loaded German 37 mm
 nat:{jp:{40:{n:3,gap:.21,glow:.45,v:215,len:7,mz:1.4},20:{gap:.21,n:3,v:215}},uk:{40:{n:2,gap:.33,glow:.55,v:185,len:7}},de:{40:{n:1,gap:.5}},su:{20:{v:235,len:5,mz:.9}}}};
// one burst of a light mount: it leads the aircraft, starts off target and walks on to it, burst after burst
function nvfx_burst(s,e,pl){const K=e.n>1?40:20,G={...NV_TR[K],...(NV_TR.nat[s.n]?.[K]||{})},Z=NV_TR.z[e.n]||[0],m=s.aa[e.i],W=NFX.aim||(NFX.aim=new WeakMap());let A=W.get(m);
  const d0=Math.hypot(e.x-s.x,e.y-s.y,e.z);if(!A||A.id!==e.pid){const q=Math.min(11,3.5+d0*.07),a=nvfx_r(0,6.28);A={id:e.pid,o:[Math.cos(a)*q,nvfx_r(-.7,.3)*q,Math.sin(a)*q]};W.set(m,A);}
  const o0=A.o,k=e.hit?.12:.55,o1=o0.map(v=>v*k+(e.hit?0:nvfx_r(-1.3,1.3)));if(!e.hit){const l=Math.hypot(...o1);if(l<2.4)for(let i=0;i<3;i++)o1[i]*=2.4/(l||1);}A.o=o1;
  const ph=Math.random()*G.gap*.5,N=G.n*Z.length,L=[];for(let b=0;b<Z.length;b++)for(let j=0;j<G.n;j++)L.push([ph+j*G.gap+(b%2)*G.gap*.5+nvfx_r(0,G.gap*.28),Z[b]]);L.sort((a,b)=>a[0]-b[0]);let gl=0;
  L.forEach(([w,z],j)=>{const last=j===N-1,hit=e.hit&&j>=N/2,lit=Math.random()<G.glow||last&&!gl;if(lit)gl=1;NFX.T.add(null,null,G.v*nvfx_r(.96,1.04),G.col,G.len*nvfx_r(.8,1.2),w,G.mz*nvfx_r(.75,1.2),{over:hit?1:1.5,dark:!lit,end:hit&&last?()=>{const p=pl(e.pid);NFX.F.add(p?p.x:e.x,p?p.z:e.z,p?p.y:e.y,0,0,0,1.6,-5,.15,1,.8,.4,1);}:null,go:()=>{
    if(s.aa[e.i]!==m||m.off||s.hp<=0)return null;const a=nvfx_aaMuz(s,e.i,z),p=pl(e.pid),x=p?p.x:e.x,y=p?p.y:e.y,h=p?p.z:e.z,d=Math.hypot(x-a[0],h-a[1],y-a[2]),t=d/G.v*1.25,u=(j+1)/N,q=hit?.35:.7+d*.008,v=p?p.v||0:0,c=Math.cos(p&&p.pi||0);
    return[a,[x+(p?Math.cos(p.a)*v*c*t:0)+o0[0]*(1-u)+o1[0]*u+nvfx_r(-q,q),h+(p?Math.sin(p.pi||0)*v*t:0)+o0[1]*(1-u)+o1[1]*u+nvfx_r(-q,q),y+(p?Math.sin(p.a)*v*c*t:0)+o0[2]*(1-u)+o1[2]*u+nvfx_r(-q,q)]];}});});}
// light guns at a ship close by: the same bursts laid flat, sparks where they strike and spray where they miss
function nvfx_burstS(s,e,T){const K=e.n>1?40:20,G={...NV_TR[K],...(NV_TR.nat[s.n]?.[K]||{})},Z=NV_TR.z[e.n]||[0],m=s.aa[e.i],ph=Math.random()*G.gap*.5;Z.forEach((z,b)=>{for(let j=0;j<G.n;j++){const hit=e.hit&&Math.random()<.6,lit=Math.random()<G.glow,X=hit?[nvfx_r(-1.6,1.6),nvfx_r(-.8,.8)]:[nvfx_r(-8,8),nvfx_r(-9,9)],at=()=>nv_at(T,e.lx+X[0],hit?e.lz+X[1]:X[1]*1.3),y=hit?nvfx_r(1.6,5.5)*nv_sc(T):.15;
  NFX.T.add(null,null,G.v*nvfx_r(.96,1.04),G.col,G.len*nvfx_r(.8,1.2),ph+j*G.gap+(b%2)*G.gap*.5+nvfx_r(0,G.gap*.28),G.mz*nvfx_r(.75,1.2),{over:1,dark:!lit,end:()=>{const[x,z2]=at();if(hit){NFX.F.add(x,y,z2,nvfx_r(-2,2),nvfx_r(1,4),nvfx_r(-2,2),K===40?1.1:.7,-2,.16,1,.8,.42,1);if(K===40&&Math.random()<.3)NFX.S.add(x,y,z2,0,1.5,0,.7,1.6,.9,.3,.28,.26,.5,.8);}else NFX.S.add(x,.2,z2,0,K===40?6:4,0,K===40?.9:.6,1,.5,.9,.95,.96,.7,.5,12);},go:()=>{if(s.aa[e.i]!==m||m.off||s.hp<=0)return null;const[x,z2]=at();return[nvfx_aaMuz(s,e.i,z),[x,y,z2]];}});}});}
// an aircraft's guns: both wings, uneven, meeting ahead of the target; about two rounds in five glow. Strafing rounds throw up spray or sparks where they strike
NV_TR.wing={n:3,gap:.095,glow:.4,v:255,len:6,col:[1,.85,.4],at:.3};
function nvfx_wing(p,e,pl){const G=NV_TR.wing,st=e.k==="straf",half=NV.sep.half.f*G.at,ox=nvfx_r(-1.6,1.6),oy=nvfx_r(-.9,.9),oz=nvfx_r(-1.6,1.6);for(let j=0;j<G.n*2;j++){const w=j%2?1:-1,X=[nvfx_r(-.9,.9),nvfx_r(-.9,.9)];
  NFX.T.add(null,null,G.v*nvfx_r(.96,1.04),G.col,G.len*nvfx_r(.8,1.2),(j>>1)*G.gap+nvfx_r(0,.07),.8,{over:st?1:1.45,dark:Math.random()>G.glow,end:st?()=>{const x=e.x+X[0]*2,y=e.y+X[1]*2;if(e.hit)NFX.F.add(x,1.5,y,nvfx_r(-2,2),4,nvfx_r(-2,2),.8,0,.25,1,.8,.4,1);else NFX.S.add(x,.2,y,0,5,0,.8,1,.5,.9,.95,.96,.7,.5,12);}:null,go:()=>{
    if(p.dead||p.gone)return null;const c=Math.cos(p.a),n=Math.sin(p.a),b=Math.cos(p.bk||0),a=[p.x-n*w*half*b+c*1.2,p.z+Math.sin(p.pi||0)*1.2-w*half*Math.sin(p.bk||0),p.y+c*w*half*b+n*1.2];if(st)return[a,[e.x+X[0]*2,.6,e.y+X[1]*2]];
    const q=e.tid!=null&&pl(e.tid),x=q?q.x:e.x,y=q?q.y:e.y,z=q?q.z:e.z,t=Math.hypot(x-a[0],z-a[1],y-a[2])/G.v*1.1,v=q?q.v||0:0;return[a,[x+(q?Math.cos(q.a)*v*t:0)+ox+X[0]*.5,z+oy+nvfx_r(-.4,.4),y+(q?Math.sin(q.a)*v*t:0)+oz+X[1]*.5]];}});}}
function nvfx_init(scene,o={}){NFX.sc=scene;NFX.phone=o.phone?1:0; // naval battles are for computers for now; phone:1 gives the lighter settings should that change
  NFX.q=NFX.phone?.5:1;if(NFX.phone){NFX.crewDist=95;NFX.lodDist=230;NFX.crewMax=2;}
  NFX.S=new NvPts(NFX.phone?1400:3600,0);NFX.F=new NvPts(NFX.phone?500:1200,1);NFX.T=new NvLines(NFX.phone?260:1100);NFX.root=new THREE.Group();NFX.root.name="naval";NFX.root.add(NFX.S.o,NFX.F.o,NFX.T.o);scene.add(NFX.root);}
function nvfx_clear(){for(const v of NFX.ships.values())NFX.root.remove(v.o);for(const v of NFX.planes.values())NFX.root.remove(v);for(const b of NFX.bombs)NFX.root.remove(b);NFX.ships.clear();NFX.planes.clear();NFX.bombs.length=0;NFX.cols.length=0;NFX.wrecks=[];if(typeof sdfx_clear==="function")sdfx_clear(); /* damage run */if(NFX.S){NFX.S.n=NFX.F.n=0;NFX.T.L.length=0;}}
const nvfx_r=(a,b)=>a+Math.random()*(b-a),nvfx_snd=(k,x,y,vol,gap,far)=>{if(typeof SND!=="undefined"&&SND.on&&SND.fx)SND.fx(k,x,y,vol,gap,far);};
// ---------- the effects ----------
// a gun goes off: flash, a jet of hot gas along the barrel, then smoke that rolls out, slows and drifts off on the wind. k = size (1 = 16 inch)
function nvfx_blast(x,y,z,a,k,sv=[0,0]){const S=NFX.S,F=NFX.F,c=Math.cos(a),s=Math.sin(a),q=NFX.q,W=NFX.wind,big=k>.7;
  F.add(x+c*2.5*k,y,z+s*2.5*k,c*8,0,s*8,13*k,-30*k,.16,1,.86,.5,1);F.add(x+c*6*k,y,z+s*6*k,c*30*k,1,s*30*k,9*k,10*k,.22,1,.6,.2,.9);if(big)F.add(x+c*10,y,z+s*10,c*40,2,s*40,7,14,.3,1,.45,.12,.7,2);
  const n=Math.round((big?22:k>.4?10:5)*q);for(let i=0;i<n;i++){const u=i/n,v=(16+60*u)*k*nvfx_r(.6,1.25),sp=.2+.25*(1-u),dx=c+nvfx_r(-sp,sp),dz=s+nvfx_r(-sp,sp),g=nvfx_r(.36,.7),l=(big?7.5:4)*nvfx_r(.65,1.3)*(.55+.45*k),core=i%4===0;
    S.add(x+c*2*k,y+nvfx_r(-.4,.4)*k,z+s*2*k,dx*v+sv[0]*.6,nvfx_r(.5,6)*k,dz*v+sv[1]*.6,(2.3+3.2*u)*k*nvfx_r(.7,1.3),(4.6-2*u)*k*nvfx_r(.7,1.2),l,1,core?.5:.72,core?.15:.36,nvfx_r(.55,.85),2.1,-.7,core?g*.6:g,core?g*.52:g*.95,core?g*.42:g*.86);}
  if(big){for(let i=0;i<4*q;i++)S.add(x+c*nvfx_r(8,20),y+nvfx_r(0,2),z+s*nvfx_r(8,20),W[0]+c*4,nvfx_r(.3,1),W[1]+s*4,7,3.2,nvfx_r(6,9),.75,.6,.42,.5,.5,0,.6,.59,.55);
    // the sea under the muzzles is beaten flat and white
    for(let i=0;i<5*q;i++)S.add(x+c*nvfx_r(6,22)+nvfx_r(-4,4),.12,z+s*nvfx_r(6,22)+nvfx_r(-4,4),c*6,0,s*6,5,6,nvfx_r(.8,1.5),.86,.92,.94,.35,2);}}
// a shell or bomb falls in the sea: a column of white water that stands a moment and collapses, and a ring of foam
function nvfx_splash(x,z,k){const S=NFX.S,q=NFX.q,h=9+20*k,n=Math.round((5+9*k)*q);for(let i=0;i<n;i++){const u=i/n;S.add(x+nvfx_r(-1,1)*k,.3,z+nvfx_r(-1,1)*k,nvfx_r(-1.2,1.2)*k,h*(.45+.75*u)*nvfx_r(.8,1.1),nvfx_r(-1.2,1.2)*k,(1.6+2.2*k)*(1.2-.5*u),1.6*k,nvfx_r(1.5,2.4)+k,.93,.96,.97,.85,.35,h*.62);}
  for(let i=0;i<Math.round((4+5*k)*q);i++){const a=nvfx_r(0,6.28),v=(3+5*k);S.add(x,.1,z,Math.cos(a)*v,0,Math.sin(a)*v,2+2*k,3.2*k+1,nvfx_r(2,3.4),.9,.95,.96,.5,1.3);}}
// a hit on a ship: flash, sparks of burning metal, black smoke
function nvfx_hit(x,y,z,k){const S=NFX.S,F=NFX.F,q=NFX.q;F.add(x,y,z,0,2,0,8*k+3,-14,.22,1,.8,.4,1);F.add(x,y+1,z,0,6,0,5*k+2,6,.5,1,.45,.1,.8,1);for(let i=0;i<8*q;i++)F.add(x,y,z,nvfx_r(-9,9),nvfx_r(3,14),nvfx_r(-9,9),.7,0,nvfx_r(.5,1.1),1,.7,.3,1,.6,14);
  for(let i=0;i<Math.round((5+6*k)*q);i++)S.add(x+nvfx_r(-1,1),y,z+nvfx_r(-1,1),NFX.wind[0]*.5+nvfx_r(-2,2),nvfx_r(2,6),NFX.wind[1]*.5+nvfx_r(-2,2),2+2*k,2.6,nvfx_r(3,6),.16,.14,.12,.8,.5,-.4,.3,.29,.28);}
// a round bursting ashore: earth thrown up, dust
function nvfx_dirt(x,z,k,hitB){const S=NFX.S,F=NFX.F,q=NFX.q;F.add(x,1.2,z,0,3,0,7*k+3,-12,.2,1,.75,.4,1);for(let i=0;i<Math.round((6+8*k)*q);i++)S.add(x,.4,z,nvfx_r(-5,5)*k,nvfx_r(6,17)*(.5+.5*k),nvfx_r(-5,5)*k,1.6+1.5*k,2*k,nvfx_r(1.4,2.4),.3,.24,.17,.9,.5,16);
  for(let i=0;i<Math.round((4+5*k)*q);i++)S.add(x+nvfx_r(-2,2),1,z+nvfx_r(-2,2),NFX.wind[0]+nvfx_r(-1.5,1.5),nvfx_r(1,3.5),NFX.wind[1]+nvfx_r(-1.5,1.5),3+2*k,2.4,nvfx_r(3.5,6),hitB?.2:.45,hitB?.18:.38,hitB?.16:.28,.6,.5,-.2,.5,.47,.4);}
// a heavy AA shell bursting in the air
const nvfx_flak=(x,y,z)=>{const xp=typeof XP!=="undefined"&&XP.on;if(xp)XP.add("he",x,y-1.6,z,7.5,1.5,{tint:[.4,.4,.42]});NFX.F.add(x,y,z,0,0,0,3.2,-10,.14,1,.85,.5,1);for(let i=xp?2:0;i<3;i++)NFX.S.add(x+nvfx_r(-.6,.6),y+nvfx_r(-.6,.6),z+nvfx_r(-.6,.6),NFX.wind[0]*.4,0,NFX.wind[1]*.4,2.2,1.5,nvfx_r(3,5),.1,.1,.1,.75,.4);};
// A critical hit: the ship blows up from inside. Not like any other explosion in the game, and different by what went up:
//   "ammo"  a magazine: a blinding white flash, a narrow column of fire shot very high, wreckage thrown far, then a tall brown-grey cloud with a wide head
//   "avgas" aviation fuel (carriers): rolling orange fireballs that spread along the ship and boil upward, black smoke
//   "oil"   fuel oil: a low deep-red fire that burns on and a very thick black column that leans with the wind
function nvfx_crit(x,z,cause,a=0){const S=NFX.S,F=NFX.F,q=NFX.q,c=Math.cos(a),s=Math.sin(a);NFX.cols.push({x,z,t:0,T:cause==="oil"?16:cause==="avgas"?11:9,cause,a});
  if(cause==="ammo"){F.add(x,6,z,0,0,0,70,-120,.5,1,1,.92,1);F.add(x,5,z,0,0,0,40,30,.35,1,.95,.7,1);for(let i=0;i<26*q;i++){const u=i/26;F.add(x+nvfx_r(-2,2),3+u*8,z+nvfx_r(-2,2),nvfx_r(-3,3),60+90*u,nvfx_r(-3,3),9-4*u,5,nvfx_r(.8,1.5),1,.8,.35,1,1.6);}
    for(let i=0;i<34*q;i++){const b=nvfx_r(0,6.28),v=nvfx_r(14,46);F.add(x,5,z,Math.cos(b)*v,nvfx_r(25,70),Math.sin(b)*v,nvfx_r(.7,1.5),0,nvfx_r(2,3.6),1,.7,.3,1,.25,22);}
    for(let i=0;i<30*q;i++){const u=i/30,b=nvfx_r(0,6.28),w=u>.6?nvfx_r(6,16):nvfx_r(0,3);S.add(x,5,z,Math.cos(b)*w,35+70*u,Math.sin(b)*w,8,9,nvfx_r(7,11),.9,.6,.3,.9,1.3,-.6,.38,.34,.3);}}
  else if(cause==="avgas"){for(let i=0;i<7;i++){const o=nvfx_r(-34,34),d=i*.02;F.add(x+c*o,6,z+s*o,nvfx_r(-4,4),nvfx_r(10,22),nvfx_r(-4,4),16,22,nvfx_r(.9,1.6),1,.62,.15,1,1);F.add(x+c*o,8,z+s*o,nvfx_r(-6,6),nvfx_r(16,30),nvfx_r(-6,6),11,16,nvfx_r(1.2,2),1,.45,.08,.9,1.2);}
    for(let i=0;i<30*q;i++){const o=nvfx_r(-34,34);S.add(x+c*o,7,z+s*o,nvfx_r(-5,5),nvfx_r(10,30),nvfx_r(-5,5),7,8,nvfx_r(5,9),.8,.35,.08,.9,.9,-.8,.08,.08,.08);}}
  else{F.add(x,4,z,0,0,0,34,-30,.6,1,.5,.15,1);for(let i=0;i<10;i++)F.add(x+nvfx_r(-8,8),4,z+nvfx_r(-8,8),nvfx_r(-3,3),nvfx_r(6,14),nvfx_r(-3,3),13,10,nvfx_r(1,1.8),.95,.3,.06,1,1);
    for(let i=0;i<26*q;i++)S.add(x+nvfx_r(-6,6),5,z+nvfx_r(-6,6),NFX.wind[0]*2+nvfx_r(-3,3),nvfx_r(10,26),NFX.wind[1]*2+nvfx_r(-3,3),9,8,nvfx_r(7,12),.07,.06,.06,.95,.7,-.7,.1,.1,.1);}
  nvfx_splash(x,z,1.6);nvfx_snd("nv_crit_"+cause,x,z,1,.3,6);}
// the fire and smoke that follow a critical hit for some seconds
function nvfx_cols(dt){const S=NFX.S,F=NFX.F,q=NFX.q;NFX.cols=NFX.cols.filter(o=>{o.t+=dt;const u=o.t/o.T,W=NFX.wind,n=dt*(o.cause==="oil"?16:11)*q*(1-u*.6);for(let i=0;i<n||Math.random()<n-i;i++){const d=o.cause==="avgas"?nvfx_r(-30,30):nvfx_r(-6,6),x=o.x+Math.cos(o.a)*d,z=o.z+Math.sin(o.a)*d;
      if(o.cause==="ammo")S.add(x,8,z,W[0]+nvfx_r(-2,2),nvfx_r(12,24),W[1]+nvfx_r(-2,2),9,7,nvfx_r(7,11),.5,.36,.24,.85,.45,-.5,.36,.33,.3);else S.add(x,6,z,W[0]*(o.cause==="oil"?2.5:1.5)+nvfx_r(-2,2),nvfx_r(9,18),W[1]*(o.cause==="oil"?2.5:1.5)+nvfx_r(-2,2),o.cause==="oil"?10:7,7,nvfx_r(7,12),.06,.06,.06,.95,.4,-.5,.12,.12,.12);
      if(o.cause!=="ammo"&&Math.random()<.6)F.add(x,4,z,nvfx_r(-2,2),nvfx_r(5,11),nvfx_r(-2,2),o.cause==="oil"?9:11,6,nvfx_r(.6,1.1),1,o.cause==="oil"?.3:.5,.08,.9,1);}return o.t<o.T;});}
// where a mount's muzzles are on the map: light AA mount i of sim ship s -> [x, height, z]
function nvfx_aaMuz(s,i,z=0){const q=nv_M(s)/* special */.aa[i],m=s.aa[i],k=NV.ships[s.k].scale||NV.scale,L=NFX_MUZ[q[0]],pv=NFX_PIV[q[0]],ce=Math.cos(m.el),lx=q[1]+Math.cos(m.a)*(pv[0]+L*ce)-Math.sin(m.a)*z,lz=q[3]+Math.sin(m.a)*(pv[0]+L*ce)+Math.cos(m.a)*z,[x,y]=nv_at(s,lx,lz);return[x,(q[2]+pv[1]+L*Math.sin(m.el))*k,y];}
function nvfx_events(){const S=nv_S(),ships=S.ships,by=id=>{for(const s of ships)if(s.id===id)return s;return null;},pl=id=>{for(const p of S.planes)if(p.id===id)return p;return null;};
  for(const e of nv_EV){if(e.k==="dm"){if(e.w==="parked"&&NFX.S)nvfx_hit(e.x,(NV.mounts.carrier.deck.y+2)*NV.scale,e.y,1);if(typeof sdfx_event==="function")sdfx_event(e);continue;} // damage run
    switch(e.k){
    case"fire":{const g=NV.guns[e.gk],s=by(e.id),sv=s?[Math.cos(s.a)*s.v,Math.sin(s.a)*s.v]:[0,0],sp=g.k>.7?1.1:g.k>.4?.5:.25;for(let b=0;b<e.nb;b++){const o=(b-(e.nb-1)/2)*sp;nvfx_blast(e.x-Math.sin(e.a)*o,e.z,e.y+Math.cos(e.a)*o,e.a,g.k,sv);}nvfx_snd(g.snd,e.x,e.y,g.k>.7?1:g.k>.4?.6:.4,g.k>.7?.12:.06,g.k>.7?4:2.5);const v=NFX.ships.get(e.id);if(v)v.kick=g.k;break;}
    case"splash":nvfx_splash(e.x,e.y,e.sz);nvfx_snd("nv_splash",e.x,e.y,.3*e.sz+.1,.08,1.6);break;
    case"hit":{const s=by(e.id),y=s?nv_M(s)/* special */.height*.22*(NV.ships[s.k].scale||NV.scale):3;nvfx_hit(e.x,y,e.y,e.sz);nvfx_snd(e.bomb?"bomb":"rkhit",e.x,e.y,.5+.3*e.sz,.08,2.5);const v=NFX.ships.get(e.id);if(v)v.burn=Math.min(1,(v.burn||0)+.25*e.sz);break;}
    case"land":nvfx_dirt(e.x,e.y,e.sz,e.b);nvfx_snd(e.bomb||e.sz>.7?"bomb":"rkhit",e.x,e.y,.4+.4*e.sz,.08,2.5);break;
    case"aaw":{const s=by(e.id);if(!s||s.aa[e.i]==null)break;const big=e.n>1;nvfx_burst(s,{...e,z:.1,hit:0,pid:-1},pl);if(Math.random()<.5)nvfx_splash(e.x,e.y,.16);nvfx_snd(big?"nv_bofors":"nv_oerlikon",s.x,s.y,big?.4:.3,.14,2);break;}
    case"tshot":{nvfx_splash(e.x,e.y,1.6);nvfx_snd("bomb",e.x,e.y,.8,.08,3);if(typeof SV!=="undefined"&&SV.on){const s=by(e.id);if(s&&s.s==="p")SV.say("Gunners of your "+sNm(s)+" blew up a torpedo in the water");}break;}
    case"aas":{const s=by(e.id),T=by(e.sid);if(!s||!T||s.aa[e.i]==null)break;const big=e.n>1;nvfx_burstS(s,e,T);nvfx_snd(big?"nv_bofors":"nv_oerlikon",s.x,s.y,big?.42:.3,big?.16:.1,2);break;}
    case"aa":{const s=by(e.id);if(!s||s.aa[e.i]==null)break;const big=e.n>1;nvfx_burst(s,e,pl);
      if(big&&!e.hit&&Math.random()<.5)nvfx_flak(e.x+nvfx_r(-3,3),e.z+nvfx_r(-2,3),e.y+nvfx_r(-3,3));nvfx_snd(big?"nv_bofors":"nv_oerlikon",s.x,s.y,big?.42:.3,big?.16:.1,2);break;}
    case"bee":{const F=NFX.F,S=NFX.S;F.add(e.x,e.z,e.y,0,0,0,13,-34,.2,1,.9,.6,1);for(let i=0;i<34*NFX.q;i++){const a=nvfx_r(0,6.28),u=nvfx_r(-.7,1),c=Math.sqrt(1-Math.min(1,u*u)),v=nvfx_r(16,30),x=Math.cos(a)*c*v,y=u*v,z=Math.sin(a)*c*v;F.add(e.x,e.z,e.y,x,y,z,1.1,-.5,nvfx_r(.7,1.4),1,.75,.35,1,1.1,9,1,.3,.08);if(i%2)S.add(e.x+x*.12,e.z+y*.12,e.y+z*.12,x*.8,y*.8,z*.8,1.1,1.5,nvfx_r(2.5,4),.86,.85,.82,.5,1.3,3);}
      for(let i=0;i<7;i++)S.add(e.x+nvfx_r(-2,2),e.z+nvfx_r(-2,2),e.y+nvfx_r(-2,2),NFX.wind[0]*.4,0,NFX.wind[1]*.4,5,3,nvfx_r(4,6),.22,.2,.19,.7,.4);nvfx_snd("nv_five",e.x,e.y,.6,.1,3);break;}
    case"flak":{const s=by(e.id);if(s){const q=nv_M(s)/* special */.guns[e.i],m=s.g[e.i],k=NV.scale,[x,y]=nv_at(s,q[1]+Math.cos(m.a)*q[7],q[3]+Math.sin(m.a)*q[7]);for(let b=0;b<(e.nb||1);b++)nvfx_blast(x,q[2]*k+1.2,y,s.a+m.a,.3);nvfx_snd("nv_five",x,y,.4,.07,2.5);}for(let b=0;b<(e.nb||1);b++){const o=e.hit&&!b?.5:5;nvfx_flak(e.x+nvfx_r(-o,o),e.z+nvfx_r(-o,o),e.y+nvfx_r(-o,o));}break;}
    case"dog":case"straf":{const p=pl(e.id);if(!p)break;nvfx_wing(p,e,pl);nvfx_snd("nv_oerlikon",p.x,p.y,.25,.09,2);break;}
    case"tubes":{for(let i=0;i<5;i++)NFX.S.add(e.x+Math.cos(e.a)*4,2.2,e.y+Math.sin(e.a)*4,Math.cos(e.a)*nvfx_r(4,9),nvfx_r(0,1.5),Math.sin(e.a)*nvfx_r(4,9),1.2,3,nvfx_r(1,2),.85,.86,.88,.6,1.5);nvfx_snd("nv_splash",e.x,e.y,.3,.1,1.4);break;}
    case"tsplash":nvfx_splash(e.x,e.y,.25);nvfx_snd("nv_splash",e.x,e.y,.25,.08,1.6);break;
    case"thit":nvfx_splash(e.x,e.y,1.5);nvfx_hit(e.x,2,e.y,1.1);nvfx_snd("bomb",e.x,e.y,.9,.08,3);{const v=NFX.ships.get(e.id);if(v)v.burn=Math.min(1,(v.burn||0)+.4);}break;
    case"crit":{const s=by(e.id);nvfx_crit(e.x,e.y,e.cause,s?s.a:0);break;}
    case"khit":if(typeof XP!=="undefined"&&XP.on)XP.add("fuel2",e.x,3,e.y,40,2.6);else for(let i=0;i<7;i++)NFX.F.add(e.x+nvfx_r(-4,4),3,e.y+nvfx_r(-4,4),nvfx_r(-3,3),nvfx_r(4,12),nvfx_r(-3,3),6,9,nvfx_r(.7,1.4),1,.5,.1,.9,1);break;
    case"dud":nvfx_splash(e.x,e.y,.2);break;
    case"twarn":if(NFX.onWarn)NFX.onWarn(e);break;
    case"pdie":{if(typeof XP!=="undefined"&&XP.on)XP.add("he",e.x,e.z-2,e.y,12,1.4);NFX.F.add(e.x,e.z,e.y,0,0,0,6,-8,.35,1,.7,.3,1);NFX.wrecks=NFX.wrecks||[];NFX.wrecks.push({x:e.x,y:e.z,z:e.y,vx:Math.cos(e.a)*e.v*.8,vz:Math.sin(e.a)*e.v*.8,vy:0});nvfx_snd("rkhit",e.x,e.y,.4,.1,2.5);break;}
    case"ditch":nvfx_splash(e.x,e.y,.6);break;
    case"launch":{const c=by(e.cv);if(c)nvfx_snd("nv_deck",c.x,c.y,.3,.5,2);break;}
    case"sink":nvfx_snd("crash",e.x,e.y,.6,.3,3);break;
    case"gone":nvfx_splash(e.x,e.y,1.2);break;
    case"mg":NFX.T.add([e.x,1.5,e.y],[e.tx,.8,e.ty],170,[1,.9,.5],3.5);break;}}
  nv_EV.length=0;}
// ---------- ships ----------
function nvfx_shipView(s){let v=NFX.ships.get(s.id);if(v)return v;const sc=NV.ships[s.k].scale||NV.scale,o=new THREE.Group();o.name="nv:"+s.k;v={o,hi:null,lo:null,sc,kick:0,burn:0,wk:-1,k:s.k,n:s.n};
  v.lo=shipObj(s.n,s.sp||s.k/* special */,{lod:1,scale:sc,shadow:!NFX.phone});o.add(v.lo);NFX.root.add(o);NFX.ships.set(s.id,v);return v;}
// aircraft standing on the flight deck: one instanced mesh per type. [x of first row, z of first column, row step, column step]
const NFX_PARK=NV.park;
function nvfx_planeModel(n,t){const nm=t==="f"||t==="b"?KIT[n][t][1]:NV.air[n][t][0],id="pm|"+n+"|"+nm;if(NFX.geo[id])return NFX.geo[id];let h,mh;if(typeof model==="function"&&typeof GEO!=="undefined"){const m=model(n,nm);h=m.h;mh=m.mh;}else{const d=MD[nm](STYLE[n]);h=d.k.build();mh=NFX.mat["v"+n]||(NFX.mat["v"+n]=vehMat(STYLE[n]));}if(!h.boundingBox)h.computeBoundingBox();return NFX.geo[id]={h,mh,lo:h.boundingBox.min.y,span:h.boundingBox.max.z-h.boundingBox.min.z};}
// the same aircraft with far fewer faces for a look from a distance: corners that lie in one small cell become one, and what has no face left goes
function nvfx_light(pm){if(pm.lt)return pm.lt;const g=pm.h,P=g.attributes.position,ix=g.index,n=ix?ix.count:P.count,c=pm.span/46,K=new Map(),at=i=>{const k=Math.round(P.getX(i)/c)+"_"+Math.round(P.getY(i)/c)+"_"+Math.round(P.getZ(i)/c);if(!K.has(k))K.set(k,i);return K.get(k);},I=[],R=[],T=new Set();
 for(let i=0;i<n;i+=3){const v=[0,1,2].map(j=>ix?ix.getX(i+j):i+j),r=v.map(at);if(r[0]===r[1]||r[1]===r[2]||r[0]===r[2])continue;const t=r.slice().sort((a,b)=>a-b).join();if(T.has(t))continue;T.add(t);I.push(...v);R.push(...r);}
 const o=new THREE.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k],z=a.itemSize,src=k==="position"?R:I,A=new a.array.constructor(src.length*z);src.forEach((v,i)=>{for(let j=0;j<z;j++)A[i*z+j]=a.array[v*z+j];});o.setAttribute(k,new THREE.BufferAttribute(A,z,a.normalized));}o.boundingBox=g.boundingBox;o.computeBoundingSphere();return pm.lt=o;}
// size of an aircraft standing on a deck, in ship metres (the regular bombers are shrunk to fit the deck)
const nvfx_deckSize=(pm,t)=>Math.min(NV.deckPlane/NV.scale,(t==="b"?21:t==="f"?12:13.5)/pm.span);
// The deck shows what is ready to fly. An aircraft that has been rearmed or repaired comes up on a lift and rolls to its place; one that has landed rolls to a lift and goes down.
// sea: v.lm = aircraft moving about the deck: {t type, i slot, up 1|0, a age, l lift}
const NFX_LIFT={rise:3.2,roll:4.2};
function nvfx_deck(v,s,dt=0){const S=nv_S(),U=v.hi.userData,B=U.body,D=nv_M(s).deck/* special */,E=U.elevators,LM=v.lm||(v.lm=[]),was=v.dk||(v.dk={}),first=!v.dk0;v.dk0=1;v.park=v.park||{};
  const spot=(t,i)=>{const P=(nv_M(s).park||NFX_PARK)/* special */[t],col=t==="b"?0:i%2,row=t==="b"?i:i>>1;return[P[0]+row*P[2],t==="b"?0:P[1]+col*P[3],t==="b"?0:(col?-.3:.3)];};
  for(const q of LM)q.a+=dt;for(const q of LM)if(q.a>NFX_LIFT.rise+NFX_LIFT.roll)q.end=1;v.lm=LM.filter(q=>!q.end);const lift=[0,0,0,0];
  for(const t in s.air.sl){const L=s.air.sl[t],W=was[t]||(was[t]=[]),dk=nv_deckN(s,t);for(let i=0;i<L.length&&i<dk;i++){const rd=L[i]>=0&&L[i]<=S.t?1:0,q=s.air.q.some(q=>q.t===t&&q.slot===i),st=q?2:rd?1:L[i]<0?-1:0;if(!first&&W[i]!==st){
        if(st===1&&W[i]===0)v.lm.push({t,i,up:1,a:-(v.lm.filter(m=>m.up).length*1.6),l:E.length>2?(spot(t,i)[0]<-40?2:1):0});else if(st===0&&W[i]===-1&&L[i]-S.t<NV.deck.repair+3)v.lm.push({t,i,up:0,a:0,l:E.length>2?(i%2?1:2):0});else if(st===2||st===-1)v.lm=v.lm.filter(m=>!(m.t===t&&m.i===i));}W[i]=st;}}
  for(const t in s.air.sl){const L=s.air.sl[t],pm=nvfx_planeModel(s.n,t),dk=nv_deckN(s,t);let im=v.park[t];if(!im){im=v.park[t]=new THREE.InstancedMesh(pm.h,pm.mh,L.length*2);im.frustumCulled=false;im.castShadow=!NFX.phone;B.add(im);}{const g=v.d>260?nvfx_light(pm):pm.h;if(im.geometry!==g)im.geometry=g;}
    let n=0;const f=nvfx_deckSize(pm,t),put=(x,z,y,r,k=1)=>{nvfx_SC.set(f*k,f*k,f*k);nvfx_V.set(x,D.y-pm.lo*f+.05+y,z);nvfx_E.set(0,r,.05);nvfx_Q.setFromEuler(nvfx_E);nvfx_M.compose(nvfx_V,nvfx_Q,nvfx_SC);if(n<L.length*2)im.setMatrixAt(n++,nvfx_M);};
    for(let i=0;i<L.length&&i<dk;i++){const m=v.lm.find(m=>m.t===t&&m.i===i),[x,z,r]=spot(t,i);if(m){const e=E[m.l]||E[0],ex=e?e.g.position.x:0,ez=e?e.g.position.z:0,H=e?e.up-e.down:5;if(m.a<0)continue;const R=NFX_LIFT.rise,Q=NFX_LIFT.roll,sm=u=>u*u*(3-2*u);
        if(m.up){const u=sm(Math.min(1,m.a/R)),w=sm(Math.max(0,Math.min(1,(m.a-R)/Q)));lift[m.l]=Math.max(lift[m.l],1-u);const hd=Math.atan2(-(z-ez),x-ex);put(ex+(x-ex)*w,ez+(z-ez)*w,-(1-u)*H,w<=0?0:w>=.8?hd+(r-hd)*(w-.8)/.2:hd*Math.min(1,w*5),t==="b"?.8:1);}
        else{const x0=D.x0+44,w=sm(Math.min(1,m.a/Q)),u=sm(Math.max(0,Math.min(1,(m.a-Q)/R)));lift[m.l]=Math.max(lift[m.l],u);put(x0+(ex-x0)*w,ez*w,-u*H,0,t==="b"?.8:1);}continue;}
      if(!(L[i]>=0&&L[i]<=S.t)&&!s.air.q.some(q=>q.t===t&&q.slot===i))continue;put(x,z,0,r);}
    im.count=n;im.instanceMatrix.needsUpdate=true;}
  E.forEach((e,i)=>shipLift(v.hi,i,lift[i]||0));}
const nvfx_land=()=>!!(typeof G!=="undefined"&&G&&G.ld);
function nvfx_ships(dt,cam){const S=nv_S(),seen=new Set(),near=[];
  for(const s of S.ships){if(s.gone)continue;seen.add(s.id);const v=nvfx_shipView(s),o=v.o,d=cam?Math.hypot(cam.position.x-s.x,cam.position.y,cam.position.z-s.y):0;v.d=d;v.s=s;o.position.set(s.x,0,s.y);o.rotation.y=-s.a;
    o.visible=!NFX.vis||NFX.vis(s);if(!o.visible)continue;const wantHi=d<NFX.lodDist||s.k==="landing"||nvfx_land()&&!NFX.phone&&!(typeof SV!=="undefined"&&SV.on)/* off a landing beach the ships keep their detail from any distance */;if(wantHi&&!v.hi){v.hi=shipObj(s.n,s.sp||s.k/* special */,{scale:v.sc,shadow:!NFX.phone});o.add(v.hi);v.wk=-1;}if(v.hi)v.hi.visible=wantHi;v.lo.visible=!wantHi;const G=wantHi?v.hi:v.lo,U=G.userData;
    shipIdle(G,NFX.t);
    // going down: she lists, settles by one end and slides under
    if(typeof sdfx_ship==="function"&&sdfx_ship(v,s,G,dt,wantHi)){} else // damage run: shipdamagefx.js draws list, damage and sinking when it is loaded
    if(s.sink>0){const T=s.sinkT||NV.ships[s.k].sink,u=Math.min(1,1-s.sink/T),sk=s.sk||[1,1,1];U.body.rotation.x+=sk[0]*u*u*.9*sk[2];U.body.rotation.z+=sk[1]*u*.22;U.body.position.y-=u*u*nv_M(s)/* special */.height*.55;if(Math.random()<dt*5)NFX.S.add(s.x+nvfx_r(-8,8),2,s.y+nvfx_r(-8,8),NFX.wind[0],nvfx_r(2,5),NFX.wind[1],4,3,nvfx_r(4,7),.15,.14,.13,.7,.4,-.3,.4,.4,.4);if(Math.random()<dt*3)NFX.S.add(s.x+nvfx_r(-12,12),.1,s.y+nvfx_r(-12,12),0,1,0,3,3,2,.9,.95,.96,.5,1);}
    else if(s.hp<s.mx*.5&&Math.random()<dt*(3-4*s.hp/s.mx)*NFX.q)NFX.S.add(s.x+nvfx_r(-4,4),5,s.y+nvfx_r(-4,4),NFX.wind[0]+Math.cos(s.a)*s.v*.3,nvfx_r(2,4),NFX.wind[1]+Math.sin(s.a)*s.v*.3,3,2.6,nvfx_r(4,7),.13,.12,.11,.6,.3,-.3,.35,.35,.35);
    const w=s.sink>0?0:Math.round(Math.abs(s.v)/NV.ships[s.k].sp*5)/5;if(w!==v.wk||G!==v.wg){v.wk=w;v.wg=G;if(!NFX.sea)sh_wake(G,w);}if(NFX.sea)NFX.sea(s,v,G,dt);
    if(wantHi){s.g.forEach((m,i)=>{const q=shipAim(G,i,-m.a,m.el);if(q){if(q.x0==null)q.x0=q.guns.position.x;q.guns.position.x=q.x0-m.rc*(NV.gunOf(s.k,nv_M(s)/* special */.guns[i][0])==="g16"?.9:.4);}});near.push(v);if(s.air&&!(s.sink>0))nvfx_deck(v,s,dt);}}
  near.sort((a,b)=>a.d-b.d);near.forEach((v,i)=>nvfx_aaPose(v.hi,v.s,v.d<NFX.crewDist&&i<NFX.crewMax&&!(v.s.sink>0)));
  for(const[id,v]of NFX.ships)if(!seen.has(id)){NFX.root.remove(v.o);NFX.ships.delete(id);}}
// ---------- aircraft, bombs, torpedoes, shells in flight ----------
const NFX_PSC={f:.85,b:.56,d:.8,t:.8};
function nvfx_planes(dt){const S=nv_S(),seen=new Set(),cam=typeof SV!=="undefined"&&SV.on?SV.cam:CAM,many=S.planes.length>24?150:330,dy=NV.mounts.carrier.deck.y*NV.scale;
  for(const p of S.planes){if(p.dead||p.gone)continue;seen.add(p.id);let m=NFX.planes.get(p.id);if(m)m.visible=!NFX.visP||NFX.visP(p);const pm=nvfx_planeModel(p.n,p.t);if(!m){m=new THREE.Mesh(pm.h,pm.mh);m.castShadow=!NFX.phone;m.rotation.order="YZX";NFX.root.add(m);NFX.planes.set(p.id,m);}
    {const c=cam.position,d=Math.hypot(c.x-p.x,c.y,c.z-p.y),g=d>(m.geometry===pm.h?many*1.1:many)?nvfx_light(pm):pm.h;if(m.geometry!==g)m.geometry=g;}const up=Math.max(0,Math.min(1,(p.z-dy)/9)),dk=nvfx_deckSize(pm,p.t)*NV.scale,sc=dk+(NFX_PSC[p.t]-dk)*up;m.scale.setScalar(sc);m.position.set(p.x,p.z-pm.lo*sc*(1-up)+.02,p.y);m.rotation.set((p.bk||0)*.9,-p.a,p.pi||0);
    if(p.st==="dv"&&Math.random()<dt*14)NFX.S.add(p.x,p.z,p.y,0,0,0,.8,1.2,.7,.9,.9,.9,.25,.5);if(p.kz&&Math.random()<dt*40){NFX.F.add(p.x,p.z,p.y,0,0,0,1.6,-2,.3,1,.5,.12,.9);NFX.S.add(p.x,p.z,p.y,0,.5,0,1.4,2.2,nvfx_r(1.5,2.6),.08,.07,.07,.8,.5);}if(p.hp<NV.planes[p.t].hp*.5&&Math.random()<dt*16*NFX.q)NFX.S.add(p.x,p.z,p.y,0,.3,0,1,1.6,nvfx_r(1,1.8),.2,.2,.2,.6,.5);}
  for(const[id,m]of NFX.planes)if(!seen.has(id)){NFX.root.remove(m);NFX.planes.delete(id);}
  // shot down aircraft fall burning into the sea
  if(NFX.wrecks)NFX.wrecks=NFX.wrecks.filter(w=>{w.vy-=14*dt;w.x+=w.vx*dt;w.y+=w.vy*dt;w.z+=w.vz*dt;NFX.F.add(w.x,w.y,w.z,0,0,0,2.2,-3,.25,1,.6,.2,.9);if(Math.random()<dt*30)NFX.S.add(w.x,w.y,w.z,nvfx_r(-.5,.5),.5,nvfx_r(-.5,.5),1.4,2.2,nvfx_r(1.5,3),.12,.12,.12,.75,.5);if(w.y<=0){nvfx_splash(w.x,w.z,.7);nvfx_snd("nv_splash",w.x,w.z,.4,.08,1.6);return false;}return true;});
  // bombs on the way down (they whistle; shells do not), shells on their arc
  const B=NFX.bombs;let n=0;const bg=NFX.geo.bomb||(NFX.geo.bomb=(()=>{const g=new THREE.CylinderGeometry(.16,.05,1.5,6);g.rotateZ(Math.PI/2);return g;})()),bm=NFX.mat.bomb||(NFX.mat.bomb=new THREE.MeshLambertMaterial({color:"#33352f"}));
  NFX.wh=NFX.wh||new WeakSet();for(const q of S.bombs){const u=1-q.t/q.T;let m=B[n];if(!m){m=B[n]=new THREE.Mesh(bg,bm);NFX.root.add(m);}n++;m.visible=true;m.scale.setScalar(q.k==="stick"?1.1:1.4);const x=q.fx+(q.x-q.fx)*u,z=q.fy+(q.y-q.fy)*u,y=q.fz*(1-u*u);m.position.set(x,y,z);m.rotation.set(0,-q.a,-Math.atan2(q.fz*2*u,Math.hypot(q.x-q.fx,q.y-q.fy)+.01));if(!NFX.wh.has(q)){NFX.wh.add(q);nvfx_snd("fall",q.x,q.y,.4,.2,2);}}
  for(;n<B.length;n++)B[n].visible=false;
  for(const q of S.shells){if(q.t>q.T)continue;
    // landings only (his call), in sea battles the shells stay visible: battleship shells are too fast to see: only the rush of air is heard as they pass closest to the viewer
    if(q.k==="g16"&&!(typeof SV!=="undefined"&&SV.on)){NFX.wh=NFX.wh||new WeakSet();if(!NFX.wh.has(q)){const dx=q.x-q.fx,dy=q.y-q.fy,l2=dx*dx+dy*dy||1,uc=Math.max(.2,Math.min(.8,((RN.cx-q.fx)*dx+(RN.cy-q.fy)*dy)/l2));if(q.T-q.t>=uc*q.T-(SND.recb&&SND.recb.a_over?1:.6)){NFX.wh.add(q);const nw=performance.now();if(nw-(NFX.whT||0)>140){NFX.whT=nw;nvfx_snd("nv_whoosh",q.fx+dx*uc,q.fy+dy*uc,.95,.35,1.8);}}}continue;}
    const u=1-q.t/q.T,g=NV.guns[q.k],d=Math.hypot(q.x-q.fx,q.y-q.fy),h=d*.11;NFX.F.add(q.fx+(q.x-q.fx)*u,q.fz*(1-u)+4*h*u*(1-u)+.5,q.fy+(q.y-q.fy)*u,0,0,0,.35+.5*g.k,0,.06,1,.6,.3,.8);}
  // torpedoes: a dark shape just under the surface and a long white track of bubbles behind it
  NFX.tw=(NFX.tw||0)-dt;const lay=NFX.tw<=0;if(lay)NFX.tw=.09/NFX.q;for(const t of S.torps){if(t.air>0){NFX.F.add(t.x,2.5*t.air/.45,t.y,0,0,0,1.1,0,.05,.6,.62,.65,.9);continue;}if(lay)NFX.S.add(t.x+nvfx_r(-.3,.3),.09,t.y+nvfx_r(-.3,.3),0,0,0,1.3,.55,nvfx_r(5,7),.9,.96,.97,.62,1);NFX.S.add(t.x+Math.cos(t.a)*1.5,.1,t.y+Math.sin(t.a)*1.5,0,0,0,1.5,0,.05,.12,.16,.18,.9);}}
function nvfx_frame(dt,cam){if(!NFX.sc||typeof nv_S!=="function")return;NFX.t+=dt;if(cam){const h=NFX.vh||(typeof innerHeight!=="undefined"?innerHeight:720),k=h/(2*Math.tan((cam.fov||30)*Math.PI/360));NFX.S.m.uniforms.k.value=NFX.F.m.uniforms.k.value=k;}
  nvfx_events();nvfx_ships(dt,cam);nvfx_planes(dt);nvfx_cols(dt);if(typeof sdfx_frame==="function")sdfx_frame(dt,cam); // damage run
  NFX.S.step(dt);NFX.F.step(dt);NFX.T.step(dt);}
