// Modelling kit. Every model is built from code. x is forward, y is up, z is the side (left/right). Sizes in meters.
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,lin=c=>new THREE.Color(c).convertSRGBToLinear(),both=f=>{f(1);f(-1);};
// Paint per nation: vehicle color, camouflage pair, uniform, trousers, helmet, webbing
const STYLE={us:{paint:"#565834",camo:null,uni:"#7d744a",tro:"#6c6946",helm:"#4b4f2f",web:"#a09570",boot:"#5a4027",hs:"m1"},uk:{paint:"#4d5133",camo:null,uni:"#77674a",tro:"#726347",helm:"#565a3b",web:"#a1997a",boot:"#2c2622",hs:"brodie"},
 su:{paint:"#3f4e2c",camo:null,uni:"#8d7f54",tro:"#86784f",helm:"#46502f",web:"#6e5637",boot:"#26221e",hs:"ssh"},de:{paint:"#a68c5a",camo:["#5a6540","#6d4730"],uni:"#5b6355",tro:"#575c56",helm:"#474c46",web:"#2b2723",boot:"#211e1b",hs:"stahl"},
 jp:{paint:"#6d6a3e",camo:["#4b5a31","#7c5a39"],uni:"#92824f",tro:"#8b7b4a",helm:"#6f6538",web:"#7a5a35",boot:"#5b4129",hs:"jp"},it:{paint:"#b29a68",camo:["#6a7046","#83593b"],uni:"#70765f",tro:"#6a705c",helm:"#5b6248",web:"#80704c",boot:"#2f2721",hs:"m33"}};
const PAL={track:"#2c2a28",metal:"#4b4a47",steel:"#77766f",dark:"#1f201c",rubber:"#262523",wood:"#6b4a2c",skin:"#c08e6c",white:"#dedbce",black:"#1a1a1a",red:"#9c2a20",blue:"#2f558a",canvas:"#8a7e5d",sand:"#a3946b",brick:"#7e4c3a",concrete:"#8d8b81",roof:"#5d4a3f",plaster:"#b5a88d",glass:"#4c5a60",brass:"#a88a44",dirt:"#6b5a3e",green:"#4a5a34",yellow:"#b99a35",tent:"#6a6c4a",rust:"#6b4329",alu:"#9aa0a3"};
class Kit{
  constructor(st){this.st=st;this.o=[];this.L=0;this.m=new THREE.Matrix4();this.cc={};}
  color(k){if(this.cc[k])return this.cc[k];const s=this.st,c=lin(k==="paint"||k==="wheel"?s.paint:k==="uni"||k==="tro"||k==="helm"||k==="web"||k==="boot"?s[k]:PAL[k]||k);if(k==="wheel")c.multiplyScalar(.72);return this.cc[k]=[c.r,c.g,c.b,k==="paint"?1:k==="wheel"?.5:0];}
  tri(k,a,b,c){if(this.c){const n=b.clone().sub(a).cross(c.clone().sub(a));if(n.dot(a.clone().add(b).add(c).divideScalar(3).sub(this.c))<0){const q=b;b=c;c=q;}}const q=this.color(k);for(const v of[a,b,c]){const p=v.clone().applyMatrix4(this.m);this.o.push(p.x,p.y,p.z,q[0],q[1],q[2],q[3],this.L);}
    // moving parts: M tags a wheel (turns about its axle) or a track link (slides to the next link); kept beside o, 4 numbers per corner
    const M=this.M;if(M){const A=this.A||(this.A=[]),n=this.o.length/2-12;while(A.length<n)A.push(0,0,0,1);if(M.t===2)for(let i=0;i<3;i++)A.push(M.x,M.y,M.z,2);else for(const v of[a,b,c]){const p=v.clone().applyMatrix4(this.m),e=p.clone().applyMatrix4(M.d);A.push(e.x-p.x,e.y-p.y,M.z,1);}}}
  quad(k,a,b,c,d){this.tri(k,a,b,c);this.tri(k,a,c,d);}
  geo(k,g,mx){g=g.index?g.toNonIndexed():g;const q=g.attributes.position;for(let i=0;i<q.count;i+=3){const t=[0,1,2].map(j=>{const v=V3(q.getX(i+j),q.getY(i+j),q.getZ(i+j));return mx?v.applyMatrix4(mx):v;});this.tri(k,...t);}}
  // box: length(x) height(y) width(z) at center, rz tips nose up, ry turns
  box(k,l,h,w,x,y,z,rz=0,ry=0,rx=0){this.geo(k,new THREE.BoxGeometry(l,h,w),new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,"YXZ")).setPosition(x,y,z));}
  // round bar from a to b with radius r1 -> r2
  limb(k,a,b,r1,r2=r1,n=8){n=n>4&&r1>.03?Math.round(n*Kit.q):n;const d=b.clone().sub(a);this.geo(k,new THREE.CylinderGeometry(r2,r1,d.length(),n),new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.clone().normalize())).setPosition(a.clone().add(b).multiplyScalar(.5)));}
  ball(k,r,x,y,z,sx=1,sy=1,sz=1,half=false,n=10){n=Math.round(n*Kit.q);this.geo(k,new THREE.SphereGeometry(r,n,half?Math.round(4*Kit.q):Math.max(5,n*.6|0),0,TAU,0,half?Math.PI/2:Math.PI),new THREE.Matrix4().makeScale(sx,sy,sz).setPosition(x,y,z));}
  // loft: stack of flat outlines [ [[x,z],...same count...], y ] joined into one convex solid
  loft(k,L){const all=L.flatMap(([P,y])=>P.map(q=>V3(q[0],y,q[1])));this.c=all.reduce((a,b)=>a.add(b),V3(0,0,0)).divideScalar(all.length);for(let i=0;i<L.length-1;i++){const[A,y0]=L[i],[B,y1]=L[i+1],n=A.length;for(let j=0;j<n;j++){const e=(j+1)%n;this.quad(k,V3(A[j][0],y0,A[j][1]),V3(A[e][0],y0,A[e][1]),V3(B[e][0],y1,B[e][1]),V3(B[j][0],y1,B[j][1]));}}
    for(const[P,y]of[L[0],L[L.length-1]])for(let i=1;i<P.length-1;i++)this.tri(k,V3(P[0][0],y,P[0][1]),V3(P[i][0],y,P[i][1]),V3(P[i+1][0],y,P[i+1][1]));this.c=null;}
  // slab: convex side outline [[x,y],...] pushed to width w around z
  slab(k,P,w,z=0){const n=P.length,a=z-w/2,b=z+w/2;this.c=V3(P.reduce((s,q)=>s+q[0],0)/n,P.reduce((s,q)=>s+q[1],0)/n,z);for(let i=0;i<n;i++){const j=(i+1)%n;this.quad(k,V3(...P[i],a),V3(...P[j],a),V3(...P[j],b),V3(...P[i],b));}for(const q of[a,b])for(let i=1;i<n-1;i++)this.tri(k,V3(...P[0],q),V3(...P[i],q),V3(...P[i+1],q));this.c=null;}
  // hull along x: rings [x, y, ry, rz] of n points: fuselages, tanks, boats
  spin(k,R,n=12){const P=R.map(([x,y,ry,rz])=>Array.from({length:n},(_,i)=>V3(x,y+Math.sin(i/n*TAU)*ry,Math.cos(i/n*TAU)*(rz??ry))));for(let i=0;i<P.length-1;i++){const cx=(R[i][0]+R[i+1][0])/2,cy=(R[i][1]+R[i+1][1])/2;this.c=V3(cx,cy,0);for(let j=0;j<n;j++){const e=(j+1)%n;this.quad(k,P[i][j],P[i][e],P[i+1][e],P[i+1][j]);}}this.c=null;}
  wheel(k,r,w,x,y,z,hub="metal",n=12){if(k==="wheel"&&r>.15){this.limb("rubber",V3(x,y,z-w/2),V3(x,y,z+w/2),r,r,n);this.limb(k,V3(x,y,z-w/2-.012),V3(x,y,z+w/2+.012),r*.8,r*.8,n);if(Kit.q>1)for(let i=0;i<6;i++){const a=i/6*TAU,X=x+Math.cos(a)*r*.55,Y=y+Math.sin(a)*r*.55;both(s=>this.box("dark",r*.16,r*.16,.012,X,Y,z+(w/2+.014)*s,a));}if(hub)this.limb(hub,V3(x,y,z-w/2-.04),V3(x,y,z+w/2+.04),r*.28,r*.24,6);return;}this.limb(k,V3(x,y,z-w/2),V3(x,y,z+w/2),r,r,n);if(hub)this.limb(hub,V3(x,y,z-w/2-.03),V3(x,y,z+w/2+.03),r*.35,r*.35,6);}
  tire(r,w,x,y,z,k="wheel"){this.limb("rubber",V3(x,y,z-w/2),V3(x,y,z+w/2),r,r,14);this.limb(k,V3(x,y,z-w/2-.015),V3(x,y,z+w/2+.015),r*.62,r*.62,10);}
  // belt of links wrapped round wheels [[x,y,r],...] (convex hull of them)
  track(WH,z,w,st=.27){const P=[];for(const[x,y,r]of WH)for(let i=0;i<20;i++)P.push([x+Math.cos(i/20*TAU)*(r+.045),y+Math.sin(i/20*TAU)*(r+.045)]);P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
    const half=L=>{const h=[];for(const p of L){while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);}h.pop();return h;};const H=half(P).concat(half(P.slice().reverse()));let len=0;const seg=H.map((a,i)=>{const b=H[(i+1)%H.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);len+=l;return[a,b,l];});
    const n=Math.round(len/st),q=len/n;let s=0,acc=0;for(let i=0;i<n;i++){const t=(i+.5)*q;while(acc+seg[s][2]<t){acc+=seg[s][2];s++;}const[a,b,l]=seg[s],f=(t-acc)/l;this.box("track",q*.9,.09,w,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,z,Math.atan2(b[1]-a[1],b[0]-a[0]));}}
  star(k,r,x,y,z,d=.03){const s=[];this.c=V3(x,y,z);for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,q=i%2?r*.4:r;s.push([x+Math.cos(a)*q,y+Math.sin(a)*q]);}for(const e of[z-d/2,z+d/2])for(let i=0;i<10;i++)this.tri(k,V3(x,y,e),V3(...s[i],e),V3(...s[(i+1)%10],e));this.c=null;}
  // wing or fin: thin tapered plate. root/tip = [xFront,xBack,y,z], th = thickness
  wing(k,a,b,th,th2=th*.45){const f=(q,s,t)=>V3(q[0]*(1-t)+q[1]*t,q[2]+s,q[3]);this.c=V3((a[0]+a[1]+b[0]+b[1])/4,(a[2]+b[2])/2,(a[3]+b[3])/2);const A=[f(a,0,0),f(a,th/2,.3),f(a,0,1),f(a,-th/2,.3)],B=[f(b,0,0),f(b,th2/2,.3),f(b,0,1),f(b,-th2/2,.3)];for(let i=0;i<4;i++)this.quad(k,A[i],A[(i+1)%4],B[(i+1)%4],B[i]);this.quad(k,...A);this.quad(k,...B);this.c=null;}
  get tris(){return this.o.length/24;}
  // smooth shading on gentle curves, sharp on hard edges
  build(crease=34){const o=this.o,n=o.length/8,P=new Float32Array(n*3),C=new Float32Array(n*3),X=new Float32Array(n*2),N=new Float32Array(n*3),nf=n/3,F=new Float64Array(Math.ceil(nf)*4),cs=Math.cos(crease*Math.PI/180);
    for(let i=0,q=0;i<n;i++,q+=8){const a=i*3;P[a]=o[q];P[a+1]=o[q+1];P[a+2]=o[q+2];C[a]=o[q+3];C[a+1]=o[q+4];C[a+2]=o[q+5];X[i*2]=o[q+6];X[i*2+1]=o[q+7];}
    for(let f=0;f<nf;f++){const a=f*9,ux=P[a+3]-P[a],uy=P[a+4]-P[a+1],uz=P[a+5]-P[a+2],vx=P[a+6]-P[a],vy=P[a+7]-P[a+1],vz=P[a+8]-P[a+2];const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1,e=f*4;F[e]=x/l;F[e+1]=y/l;F[e+2]=z/l;F[e+3]=l;}
    // corners that share a spot (to half a centimeter) get one number, through a small hash table
    let hs=16;while(hs<n*2)hs*=2;const HT=new Int32Array(hs).fill(-1),G=new Int32Array(n),R=new Int32Array(n*3);let ng=0;for(let i=0;i<n;i++){const a=i*3,x=R[a]=Math.round(P[a]*200),y=R[a+1]=Math.round(P[a+1]*200),z=R[a+2]=Math.round(P[a+2]*200);let h=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791));h=(h^h>>>15)&hs-1;for(;;){const e=HT[h];if(e<0){HT[h]=i;G[i]=ng++;break;}if(R[e*3]===x&&R[e*3+1]===y&&R[e*3+2]===z){G[i]=G[e];break;}h=h+1&hs-1;}}
    const at=new Int32Array(ng+1),L=new Int32Array(n);for(let i=0;i<n;i++)at[G[i]+1]++;for(let i=0;i<ng;i++)at[i+1]+=at[i];const w=at.slice();for(let i=0;i<n;i++)L[w[G[i]]++]=(i/3|0)*4;
    for(let i=0;i<n;i++){const f=(i/3|0)*4,f0=F[f],f1=F[f+1],f2=F[f+2];let x=0,y=0,z=0;for(let q=at[G[i]],e1=at[G[i]+1];q<e1;q++){const e=L[q],a=F[e],b=F[e+1],c=F[e+2];if(a*f0+b*f1+c*f2>=cs){const l=F[e+3];x+=a*l;y+=b*l;z+=c*l;}}const l=Math.hypot(x,y,z)||1;N[i*3]=x/l;N[i*3+1]=y/l;N[i*3+2]=z/l;}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(N,3));g.setAttribute("color",new THREE.BufferAttribute(C,3));g.setAttribute("aX",new THREE.BufferAttribute(X,2));if(this.A){const A=new Float32Array(n*4);for(let i=0;i<n;i++)A[i*4+3]=1;A.set(this.A.slice(0,n*4));g.setAttribute("aM",new THREE.BufferAttribute(A,4));}return g;}
}
Kit.q=1; // roundness: raised while vehicles are built
// outlines for loft()
const sup=(x0,x1,z,p,n=30)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a);return[(x0+x1)/2+(x1-x0)/2*Math.sign(c)*Math.abs(c)**(2/p),z*Math.sign(s)*Math.abs(s)**(2/p)];}); // rounded box
const oct=(x0,x1,z,c)=>[[x0+c,-z],[x1-c,-z],[x1,-z+c],[x1,z-c],[x1-c,z],[x0+c,z],[x0,z-c],[x0,-z+c]],rect=(x0,x1,z)=>[[x0,-z],[x1,-z],[x1,z],[x0,z]],ell=(rx,rz,ox=0,n=Math.round(14*Kit.q))=>Array.from({length:n},(_,i)=>[ox+Math.cos(i/n*TAU)*rx,Math.sin(i/n*TAU)*rz]);
// Small 3D map of how enclosed each point of a model is: gives soft shadow in corners, under decks and between wheels.
function shadeMap(o,res=60000){const n=o.length/8;let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let j=0;j<3;j++){a[j]=Math.min(a[j],o[i*8+j]);b[j]=Math.max(b[j],o[i*8+j]);}const pad=.35,sz=b.map((v,j)=>v-a[j]+pad*2),cell=Math.max(.085,Math.cbrt(sz[0]*sz[1]*sz[2]/res)),D=sz.map(v=>Math.max(4,Math.ceil(v/cell))),[X,Y,Z]=D,N=X*Y*Z,V=new Float32Array(N),id=(x,y,z)=>x+X*(y+Y*z);a=a.map(v=>v-pad);
  const a0=a[0],a1=a[1],a2=a[2],XY=X*Y;for(let t=0;t<n;t+=3){const q=t*8,A0=o[q],A1=o[q+1],A2=o[q+2],B0=o[q+8],B1=o[q+9],B2=o[q+10],C0=o[q+16],C1=o[q+17],C2=o[q+18],l=Math.max(Math.hypot(A0-B0,A1-B1,A2-B2),Math.hypot(A0-C0,A1-C1,A2-C2),Math.hypot(C0-B0,C1-B1,C2-B2)),m=Math.max(1,Math.ceil(l/cell*1.3));for(let u=0;u<=m;u++){const f=u/m;for(let v=0;v<=m-u;v++){const g=v/m,h=1-f-g;V[(((A0*h+B0*f+C0*g-a0)/cell)|0)+X*((((A1*h+B1*f+C1*g-a1)/cell)|0)+Y*(((A2*h+B2*f+C2*g-a2)/cell)|0))]=1;}}}
  // anything the outside air can't reach is solid
  const E=new Uint8Array(N),Q=new Int32Array(N+1);let qn=1;E[0]=1;for(let z=0;z<Z;z++)for(let x=0;x<X;x++){const d=id(x,Y-1,z);if(!V[d]&&!E[d]){E[d]=1;Q[qn++]=d;}}
  while(qn){const c=Q[--qn],x=c%X,r=(c-x)/X,y=r%Y,z=(r-y)/Y;let d;if(x+1<X&&!E[d=c+1]&&!V[d]){E[d]=1;Q[qn++]=d;}if(x&&!E[d=c-1]&&!V[d]){E[d]=1;Q[qn++]=d;}if(y+1<Y&&!E[d=c+X]&&!V[d]){E[d]=1;Q[qn++]=d;}if(y&&!E[d=c-X]&&!V[d]){E[d]=1;Q[qn++]=d;}if(z+1<Z&&!E[d=c+XY]&&!V[d]){E[d]=1;Q[qn++]=d;}if(z&&!E[d=c-XY]&&!V[d]){E[d]=1;Q[qn++]=d;}}for(let i=0;i<N;i++)if(!E[i])V[i]=1;
  let S=V,T=new Float32Array(N);for(let k=0;k<2;k++)for(const st of[1,X,XY]){const e=N-st;for(let i=0;i<st;i++)T[i]=(S[i]*2+0+(i<e?S[i+st]:0))/4;for(let i=st;i<e;i++)T[i]=(S[i]*2+S[i-st]+S[i+st])/4;for(let i=Math.max(st,e);i<N;i++)T[i]=(S[i]*2+S[i-st]+0)/4;const q=S;S=T;T=q;}const d=new Uint8Array(N);for(let i=0;i<N;i++)d[i]=S[i]*255;const t=new THREE.DataTexture3D(d,X,Y,Z);t.format=THREE.RedFormat;t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return{t,a:V3(...a),s:V3(X*cell,Y*cell,Z*cell),c:Math.max(1,cell/.1)};}
// One material for a nation's models: baked colors plus camouflage, dust, streaks, worn edges and rust worked out in the shader.
// o.ao: a shadeMap for one model. o.lift: how far a turret sits above the ground, so it doesn't collect road mud.
function vehMat(st,o={}){if((st||o.bld)&&!o.wreck&&vehMat.v2)return vehMat.v2(st||STYLE.it,o);const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0});m.extensions={derivatives:true};const cm=st&&st.camo&&!o.wreck?st.camo:null,ao=o.ao;
  m.onBeforeCompile=s=>{s.uniforms.k1={value:lin(cm?cm[0]:"#000")};s.uniforms.k2={value:lin(cm?cm[1]:"#000")};s.uniforms.lft={value:o.lift||0};if(ao){s.uniforms.aoT={value:ao.t};s.uniforms.aoA={value:ao.a};s.uniforms.aoS={value:ao.s};s.uniforms.aoC={value:ao.c};}
    s.vertexShader="attribute vec2 aX;varying vec3 vP;varying vec3 vO;varying float vC;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvP=position;vO=normal;vC=aX.x;");
    s.fragmentShader=`varying vec3 vP;varying vec3 vO;varying float vC;uniform vec3 k1,k2;uniform float lft;${ao?"precision highp sampler3D;uniform sampler3D aoT;uniform vec3 aoA,aoS;uniform float aoC;float oc(vec3 p){return texture(aoT,(p-aoA)/aoS).r;}":""}
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float wv(vec3 p){return sin(p.x*1.9+sin(p.y*2.3+p.z*1.3)*1.4)+sin(p.z*2.2+sin(p.x*1.6)*1.6+p.y*1.7);}
vec3 bmp(vec3 sp,vec3 N,float h){vec3 X=dFdx(sp),Y=dFdy(sp),a=cross(Y,N),b=cross(N,X);float d=dot(X,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-g);}
float vEdge=0.,vDirt=0.,vMet=0.;
`+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
vec3 oN=normalize(vO);float g1=n3(vP*2.3),g2=n3(vP*11.),g3=n3(vec3(vP.x*9.,vP.y*.9,vP.z*9.)),g4=n3(vP*42.),Yw=vP.y+lft;bool pnt=vC>.9;
${cm?"if(pnt){float ed=(n3(vP*7.)-.5)*.16;diffuseColor.rgb=mix(diffuseColor.rgb,k1,smoothstep(.62,.8,wv(vP)+ed));diffuseColor.rgb=mix(diffuseColor.rgb,k2,smoothstep(.93,1.08,wv(vP*1.1+vec3(4.3,1.7,2.9))+ed));}":""}
${ao?"float e1=oc(vP-oN*.17*aoC),e2=oc(vP+oN*.15*aoC),e3=oc(vP+oN*.34*aoC);vEdge=smoothstep(.52,.24,e1)*smoothstep(.2,.32,e1);vDirt=smoothstep(.12,.55,e2);":""}
${o.wreck?"diffuseColor.rgb=mix(vec3(.012,.011,.01),mix(vec3(.13,.05,.02),vec3(.06,.055,.05),g2),smoothstep(.35,.75,g1));":`
if(vC>.4){float lum=.84+.24*g1+.1*(g2-.5);diffuseColor.rgb*=lum;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.18+vec3(.012,.011,.008),smoothstep(.4,1.,oN.y)*.5*g1);
diffuseColor.rgb*=1.-.2*smoothstep(.55,.9,g3)*(1.-abs(oN.y));
float rs=smoothstep(.74,.9,n3(vec3(vP.x*17.,vP.y*2.2,vP.z*17.)))*(1.-abs(oN.y))*smoothstep(.35,.8,g1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.052,.02),rs*.42);
float wr=clamp(vEdge*1.3*smoothstep(.36,.7,g2*.6+g4*.55)+.55*smoothstep(.86,.93,g4)*step(.55,g1),0.,1.);if(pnt){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.045,.038),wr*.72);vMet=wr*.5;}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.046,.034),vDirt*.55*(.55+.45*g2));
float md=1.-smoothstep(.12,1.05,Yw+g1*.45-g2*.22);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.125,.075)*(.75+.5*g2),clamp(md*(.35+.55*smoothstep(.35,.62,g2)),0.,.8));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.205,.135),.2*smoothstep(.25,1.,oN.y)*g1);}
else{diffuseColor.rgb*=.78+.36*g1*(.7+.5*g2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.042,.03),vDirt*.4);if(dot(vColor,vec3(1.))<.16){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.11,.066),(1.-smoothstep(.0,1.,Yw+g2*.3))*.55*smoothstep(.3,.7,g2));diffuseColor.rgb+=vec3(.05,.048,.045)*vEdge*g4;vMet=vEdge*.4;}}`}
${ao?`float oa=clamp(1.-(e2*1.15+e3*.8)*.8,.16,1.);oa*=mix(1.,.55,smoothstep(.15,-1.,oN.y)*(1.-smoothstep(.2,1.4,Yw)));diffuseColor.rgb*=mix(1.,oa,.55);`:"float oa=1.;"}`).replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=clamp(.62+.3*g2+.2*vDirt-.25*vMet,.3,1.);").replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\nmetalnessFactor=vMet;").replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{float fw=length(fwidth(vP)),kf=clamp(1.5-fw*32.,0.,1.);float h=g2*.0022+g4*.0009;normal=bmp(-vViewPosition,normal,h*kf);}`).replace("#include <aomap_fragment>","reflectedLight.indirectDiffuse*=oa*oa;reflectedLight.indirectSpecular*=oa*oa;reflectedLight.directSpecular*=mix(.4,1.,oa);");};
  m.customProgramCacheKey=()=>"V"+(cm?1:0)+(o.wreck?1:0)+(ao?1:0);return m;}
// Vehicle paint, version 2: factory tones per nation, soft or hard camouflage, fading, dust, mud, streaks, chips, and per-material finish (track, rubber, metal, glass, canvas, wood).
// Also turns wheels and runs track links from the aM vertex tag and the iA instance value (distance driven).
vehMat.T={us:["#3d3c27",null,null,[0,0,0,0]],uk:["#363b26",null,null,[0,0,0,0]],su:["#333d21",null,null,[0,0,0,0]],
 de:["#766740","#343b27","#472f21",[.95,.55,.11,.6]],jp:["#574b2e","#2b3320","#3d2a1c",[1.25,.57,.025,.61]],it:["#7b6d49","#3b402a","#523726",[2.1,.63,.1,.71]]};
vehMat.v2=function(st,o){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0});m.extensions={derivatives:true};const n=Object.keys(STYLE).find(k=>STYLE[k]===st),T=vehMat.T[n]||[st.paint,st.camo&&st.camo[0],st.camo&&st.camo[1],[1,.6,.1,.65]],cm=!!T[1],ao=o.ao;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uP:{value:lin(T[0])},k1:{value:lin(T[1]||"#000")},k2:{value:lin(T[2]||"#000")},kc:{value:new THREE.Vector4(...T[3])},lft:{value:o.lift||0}});if(ao){s.uniforms.aoT={value:ao.t};s.uniforms.aoA={value:ao.a};s.uniforms.aoS={value:ao.s};s.uniforms.aoC={value:ao.c};}
    s.vertexShader="attribute vec2 aX;attribute vec4 aM;attribute vec4 iA;varying vec3 vP;varying vec3 vO;varying float vC;\n"+(o.bld?"varying float vB;\n":"")+s.vertexShader.replace("#include <beginnormal_vertex>",`vec3 objectNormal=vec3(normal);float mD=iA.x+sign(position.z)*iA.y,mA=-mD*aM.z,mC=cos(mA),mS=sin(mA);if(aM.w>1.5)objectNormal.xy=vec2(mC*normal.x-mS*normal.y,mS*normal.x+mC*normal.y);
#ifdef USE_TANGENT
vec3 objectTangent=vec3(tangent.xyz);
#endif`).replace("#include <begin_vertex>",`vec3 transformed=vec3(position);if(aM.w>1.5){vec2 mR=position.xy-aM.xy;transformed.xy=aM.xy+vec2(mC*mR.x-mS*mR.y,mS*mR.x+mC*mR.y);}else transformed.xy+=aM.xy*fract(mD*aM.z);
vP=position;vO=normal;vC=aX.x;${o.bld?"vB=aX.y;":""}`);
    s.fragmentShader=`varying vec3 vP;varying vec3 vO;varying float vC;uniform vec3 uP,k1,k2;uniform vec4 kc;uniform float lft;${ao?"precision highp sampler3D;uniform sampler3D aoT;uniform vec3 aoA,aoS;uniform float aoC;float oc(vec3 p){return texture(aoT,(p-aoA)/aoS).r;}":""}
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bmp(vec3 sp,vec3 N,float h){vec3 X=dFdx(sp),Y=dFdy(sp),a=cross(Y,N),b=cross(N,X);float d=dot(X,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-g);}
float vEdge=0.,vDirt=0.,vMet=0.,vRo=.8,vBm=1.;
${o.bld?vehMat.BF:""}`+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
vec3 oN=normalize(vO),col=diffuseColor.rgb;float g1=n3(vP*1.6),g2=n3(vP*8.5),g4=n3(vP*36.),sk=n3(vec3(vP.x*27.,vP.y*1.5,vP.z*27.)),Yw=vP.y+lft,up=smoothstep(.3,.95,oN.y),sd=1.-abs(oN.y);
float mi=floor(vC*16.67+.5);
const vec3 DUST=vec3(.15,.116,.064),MUD=vec3(.045,.036,.025);
${ao?"float e1=oc(vP-oN*.17*aoC),e2=oc(vP+oN*.15*aoC),e3=oc(vP+oN*.34*aoC);vEdge=smoothstep(.52,.24,e1)*smoothstep(.2,.32,e1);vDirt=smoothstep(.12,.55,e2);":""}
float low=1.-smoothstep(.15,1.3,Yw+(g1-.5)*.6-(g2-.5)*.22),wet=(1.-smoothstep(.02,.6,Yw+(g1-.5)*.3))*smoothstep(.4,.68,g2);
${o.bld?"if(vB>.5){"+vehMat.BM+"}else ":""}if(vC>.4){col=uP*(vC<.9?.86:1.);
${cm?"if(vC>.6){vec3 q=vP*kc.x;float w0=n3(q*2.9)*.3,c1=n3(q+vec3(3.1,.7,1.7))+w0-.15,c2=n3(q*1.07+vec3(11.3,4.1,7.9))+w0-.15,sp=(g4-.5)*kc.z*.9;col=mix(col,k1,smoothstep(kc.y-kc.z,kc.y+kc.z,c1+sp)*.94);col=mix(col,k2,smoothstep(kc.w-kc.z,kc.w+kc.z,c2+sp)*.94);}":""}
col*=.91+.16*g1+.06*(g2-.5);
float fd=up*(.7+.3*g1);col=mix(col,vec3(dot(col,vec3(.3,.55,.15)))*1.1+.004,fd*.22);col*=1.+fd*.08;
col*=1.-.13*smoothstep(.58,.9,sk)*sd;col=mix(col,DUST,.09*smoothstep(.42,.12,sk)*sd);
col=mix(col,vec3(.12,.05,.022),smoothstep(.84,.96,sk)*sd*smoothstep(.5,.8,g1)*.3);
float wr=clamp(vEdge*1.25*smoothstep(.5,.82,g2*.55+g4*.6),0.,1.);if(vC>.9){col=mix(col,vec3(.04,.03,.024),wr*.62);vMet=wr*smoothstep(.6,.9,g4)*.55;}
col=mix(col,vec3(.05,.042,.031),vDirt*.5*(.5+.5*g2));
col=mix(col,DUST*(.8+.4*g2),clamp(up*(.04+.22*smoothstep(.3,.8,g1))+vDirt*.22,0.,.34));
col=mix(col,DUST*(.68+.3*g2),clamp(low*(.3+.3*g1+.18*smoothstep(.2,.8,g2)),0.,.62));col=mix(col,MUD,wet*.6);
vRo=.74+.1*g2+.16*max(low,up*g1)-.3*vMet;}
else if(mi==1.){col=mix(vec3(.036,.03,.026),vec3(.1,.052,.03),smoothstep(.3,.8,g2)*.6);col=mix(col,DUST*.7,clamp(.15+.45*smoothstep(.35,.7,g1+g2*.4-.2)+vDirt*.3,0.,.7));col=mix(col,MUD,wet*.5);float sh=clamp(vEdge*1.5,0.,1.)*smoothstep(.35,.6,g4);col=mix(col,vec3(.2,.19,.18),sh*.6);vMet=sh*.8;vRo=.85-.5*sh;}
else if(mi==2.){col*=.75+.3*g1;col=mix(col,DUST*.7,clamp(.05+.16*smoothstep(.35,.8,g2)+low*.22+vDirt*.25,0.,.5));col=mix(col,MUD,wet*.4);vRo=.93;}
else if(mi==3.){col*=.8+.3*g1;col=mix(col,vec3(.11,.055,.03),smoothstep(.6,.85,g2)*.18);col=mix(col,DUST*.7,clamp(up*.2+vDirt*.35+low*.35,0.,.5));vMet=.55*(1.-low*.6);vRo=.48+.2*g2+low*.3;}
else if(mi==4.){col=mix(col*.6,DUST*.6,clamp(.08+.25*smoothstep(.4,.9,g1+up*.3)+low*.4,0.,.5));vRo=.12+.5*smoothstep(.4,.9,g1+up*.3)+low*.3;vBm=0.;}
else if(mi==5.){float wv=n3(vec3(vP.x*60.,vP.y*60.,vP.z*60.));col*=(.76+.3*g1+.12*(wv-.5))*.62;col=mix(col,vec3(dot(col,vec3(.33)))*1.15,up*.25);col*=1.-.15*smoothstep(.55,.9,sk)*sd;col=mix(col,DUST*.8,clamp(up*.18+vDirt*.3+low*.4,0.,.5));vRo=1.;}
else if(mi==6.){float gr=n3(vec3(vP.x*4.,vP.y*40.,vP.z*40.));col*=.66+.34*gr+.2*(g1-.5);col=mix(col,vec3(dot(col,vec3(.33)))*1.1,.25);col=mix(col,DUST*.75,clamp(up*.2+vDirt*.35+low*.4,0.,.55));vRo=.9;}
else{col*=.8+.32*g1*(.7+.5*g2);col=mix(col,vec3(.05,.042,.03),vDirt*.4);col=mix(col,DUST*.8,clamp(low*.45*smoothstep(.3,.7,g2)+up*.1*g1,0.,.5));if(dot(vColor,vec3(1.))<.16){col+=vec3(.05,.048,.045)*vEdge*g4;vMet=vEdge*.4;}vRo=.66+.26*g2+.2*vDirt-.25*vMet;}
diffuseColor.rgb=col*1.3;
${ao?`float oa=clamp(1.-(e2*1.15+e3*.8)*.8,.16,1.);oa*=mix(1.,.55,smoothstep(.15,-1.,oN.y)*(1.-smoothstep(.2,1.4,Yw)));diffuseColor.rgb*=mix(1.,oa,.55);`:"float oa=1.;"}`).replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=clamp(vRo,.1,1.);").replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\nmetalnessFactor=vMet;").replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{float fw=length(fwidth(vP)),kf=clamp(1.5-fw*32.,0.,1.)*vBm;float h=g2*.0022+g4*.0009;normal=bmp(-vViewPosition,normal,h*kf${o.bld?"+vBh":""});}`).replace("#include <aomap_fragment>","reflectedLight.indirectDiffuse*=oa*oa;reflectedLight.indirectSpecular*=oa*oa;reflectedLight.directSpecular*=mix(.4,1.,oa);");};
  m.customProgramCacheKey=()=>"W3"+(cm?1:0)+(ao?1:0)+(o.bld?"B":"");return m;};
// Building surfaces (vehMat(st,{bld:1})): the second aX number says what a wall or roof is made of, and the shader lays the courses, boards, ribs and weathering.
// 1 brick 2 plaster 3 upright boards 4 logs 5 canvas 6 concrete 7 clay tile 8 corrugated iron 9 thatch 10 earth 11 sandbag 12 timber 13 painted metal 14 slate/shingle 15 stone 16 weatherboard 17 camouflage net 18 pierced steel plank 19 window pane. +.5 = variant (broken plaster, camouflaged iron, grassed earth, tar paper, cobbles)
vehMat.BF=`varying float vB;float vBh=0.;
float FD(float p,float fw){return clamp(1.6-fw/p*2.2,0.,1.);}
float SW(float f){return f*(1.-smoothstep(.78,1.,f));}
vec3 bBrick(vec3 c,float u,float q,float fw,float bw,float ch){float r=floor(q/ch),x=u/bw+mod(r,2.)*.5,id=h3(vec3(floor(x),r,3.)),fd=FD(ch,fw);vec2 f=abs(vec2(fract(x),fract(q/ch))-.5);float mo=max(smoothstep(.5-.014/bw,.5,f.x),smoothstep(.5-.014/ch,.5,f.y))*fd;c*=mix(1.,.66+.68*id,FD(bw,fw)*.9);c=mix(c,vec3(.27,.245,.2),mo*.8);vBh-=mo*.008;return c;}
`;
vehMat.BM=`float bi=floor(vB+.1),bv=step(.3,vB-bi),fw=length(fwidth(vP)),ms=0.;bool fl=abs(oN.y)>.96;vec3 tg=fl?vec3(1.,0.,0.):normalize(vec3(oN.z,0.,-oN.x));float bu=dot(vP,tg),bq=fl?vP.z:vP.y/max(.3,length(oN.xz));vRo=.92;
if(bi==1.){col=bBrick(col,bu,bq,fw,.34,.15);col*=.84+.3*g1;ms=.25;}
else if(bi==2.){float pk=smoothstep(.7,.74,n3(vP*.55+3.7)*.8+g2*.2+(1.-smoothstep(0.,2.5,Yw))*.17)*bv;float ob=vBh;vec3 pb=bBrick(vec3(.13,.07,.05),bu,bq,fw,.34,.15);vBh=mix(ob,vBh,pk);col*=.88+.18*g1+.08*(g2-.5);col=mix(col,col*vec3(.74,.7,.62),smoothstep(.45,.8,n3(vP*vec3(.9,.3,.9)+9.))*.55);col=mix(col,pb,pk);ms=.2;}
else if(bi==3.||bi==16.){bool hz=bi==16.;float pw=hz?.24:.21,a=hz?bq:bu,b=hz?bu:bq,ix=floor(a/pw),t=h3(vec3(ix,1.,7.)),fd=FD(pw,fw),fy=fract(a/pw),gp=smoothstep(.43,.5,abs(fy-.5))*fd;col*=mix(1.,.74+.52*t,fd);col*=1.+(n3(vec3(a*45.,b*2.,ix))-.5)*.3*FD(.06,fw);col*=1.-.55*gp;vBh-=gp*.01;if(hz){vBh+=SW(fy)*.02*fd;col*=1.-.35*smoothstep(.2,0.,fy)*fd;}col*=.8+.4*n3(hz?vec3(bu*.2,bq*1.4,3.):vec3(bu*1.4,bq*.16,3.));col=mix(col,vec3(dot(col,vec3(.33)))*1.04,.22+.2*g1);ms=.3;}
else if(bi==4.){float lp=.32,r=floor(bq/lp),fy=fract(bq/lp),pr=sqrt(max(0.,1.-(2.*fy-1.)*(2.*fy-1.))),fd=FD(lp,fw);vBh+=pr*.07*fd;col*=mix(1.,(.42+.66*pr)*(.8+.4*h3(vec3(r,2.,9.))),fd);col*=1.+(n3(vec3(bu*3.,r*5.,bq*40.))-.5)*.3*FD(.06,fw);col=mix(col,vec3(dot(col,vec3(.33))),.25*g1);col*=.88+.22*g1;ms=.3;}
else if(bi==5.){if(bv>.5){float ca=n3(vP*.4+3.)+(g2-.5)*.1,cb=n3(vP*.43+17.)+(g2-.5)*.1;col=mix(col,vec3(.085,.108,.048),smoothstep(.49,.52,ca));col=mix(col,vec3(.15,.082,.048),smoothstep(.56,.59,cb));}col*=.7+.22*g1+.1*(n3(vP*55.)-.5)*FD(.05,fw);col*=1.-.2*smoothstep(.5,.85,n3(vP*vec3(1.3,3.5,1.3)+4.));col=mix(col,vec3(dot(col,vec3(.33)))*1.1,up*.2);col=mix(col,col*vec3(.8,.85,.7),.5*smoothstep(.6,.85,g1)*(1.-up));vRo=1.;}
else if(bi==6.){float bd=.26,r=floor(bq/bd),fd=FD(bd,fw)*sd,ln=smoothstep(.44,.5,abs(fract(bq/bd)-.5))*fd;col*=mix(1.,.88+.24*h3(vec3(r,floor(bu/2.4+r*.37),4.)),fd);col*=1.-.3*ln;vBh-=ln*.006;col*=.82+.26*g1+.1*(g2-.5)+.08*(g4-.5)*FD(.04,fw);col=mix(col,col*vec3(.6,.58,.53),smoothstep(.45,.9,sk+g1*.3-.1)*sd*.65);col=mix(col,col*.68,smoothstep(.55,.8,n3(vP*1.1+8.))*up*.55);ms=.35;vRo=.9;}
else if(bi==7.){float tw=.3,th=.42,r=floor(bq/th),fy=fract(bq/th),x=bu/tw,id=h3(vec3(floor(x),r,5.)),fd=FD(tw,fw),w=sin(x*6.2832);vBh+=(w*.02+SW(fy)*.035)*fd;col*=mix(1.,.64+.72*id,fd)*(1.+.1*w*fd)*(1.-.4*smoothstep(.16,0.,fy)*FD(th,fw));col=mix(col,vec3(.05,.045,.036),smoothstep(.5,.85,g1+(g2-.5)*.3)*.34);col*=.78+.36*n3(vP*.6+2.);col=mix(col,vec3(dot(col,vec3(.4,.4,.2))),.2);ms=.5;vRo=.85;}
else if(bi==14.){if(bv>.5){float ln=smoothstep(.46,.5,abs(fract(bq/.95)-.5))*FD(.5,fw);col*=.8+.3*g1;col*=1.-.3*ln;col=mix(col,vec3(.2,.19,.17),.25*smoothstep(.5,.8,g2));}else{float tw=.34,th=.3,r=floor(bq/th),fy=fract(bq/th),x=bu/tw+mod(r,2.)*.5,id=h3(vec3(floor(x),r,5.)),fd=FD(th,fw);vBh+=SW(fy)*.02*fd;col*=mix(1.,.7+.6*id,fd)*(1.-.4*smoothstep(.16,0.,fy)*fd)*(1.-.3*smoothstep(.44,.5,abs(fract(x)-.5))*fd);col*=.82+.3*g1;}ms=.55;vRo=.8;}
else if(bi==8.){float cp=.19,fd=FD(cp,fw),w=sin(bu*6.2832/cp),sx=floor(bu/.95),so=bq/2.2+h3(vec3(sx,0.,1.)),sid=h3(vec3(sx,floor(so),2.));vBh+=w*.012*fd;col*=1.+.07*w*fd;col*=.9+.16*sid;col*=.86+.3*n3(vec3(bu*1.3,bq*.14,5.));col*=1.-.3*FD(.5,fw)*max(smoothstep(.47,.5,abs(fract(bu/.95)-.5)),smoothstep(.485,.5,abs(fract(so)-.5)));if(bv>.5)col=mix(col,vec3(.05,.062,.035),smoothstep(.5,.55,n3(vP*.3+5.))*.85);float rs=smoothstep(.62,.92,n3(vec3(bu*2.5,bq*.5,7.))*.85+sk*.25);col=mix(col,vec3(.15,.07,.035)*(.7+.6*g2),rs*.4);vMet=.3*(1.-rs);vRo=.5+.3*rs+.1*g2;ms=.1;}
else if(bi==9.){float th=.55,fy=fract(bq/th),fd=FD(th,fw),sr=n3(vec3(bu*28.,bq*1.6,3.));col*=.76+.32*g1+(sr-.5)*.4*FD(.08,fw);vBh+=(SW(fy)*.05+sr*.012)*fd;col*=1.-.35*smoothstep(.14,0.,fy)*fd;col=mix(col,vec3(.1,.09,.07),.32*smoothstep(.5,.8,n3(vP*.9+1.)));ms=.6;vRo=1.;}
else if(bi==10.){col*=.7+.42*g1+.25*(g2-.5)+.2*(g4-.5)*FD(.04,fw);vBh+=(g2*.03+g4*.008)*FD(.12,fw);if(bv>.5)col=mix(col,vec3(.08,.105,.04)*(.7+.6*g2),smoothstep(.3,.55,n3(vP*1.3+6.)+up*.15-.05)*.9);vRo=1.;}
else if(bi==11.){col*=.78+.3*g2+.14*(n3(vP*70.)-.5)*FD(.04,fw);col=mix(col,DUST,.22*up*g1);vRo=1.;}
else if(bi==12.){col*=.76+.3*g1+(n3(vec3(vP.x*26.,vP.y*2.2,vP.z*26.))-.5)*.34*FD(.06,fw);col=mix(col,vec3(dot(col,vec3(.33)))*1.05,.3);ms=.2;}
else if(bi==13.){col*=.88+.18*g1;float rs=clamp(smoothstep(.62,.9,sk*.6+g2*.5)*sd+smoothstep(.72,.9,g2*.6+g4*.5)*.5,0.,1.),wr=clamp(vEdge*1.2*smoothstep(.4,.8,g2*.5+g4*.6),0.,1.);col=mix(col,vec3(.16,.07,.03)*(.7+.6*g4),rs*.45);col=mix(col,vec3(.07,.065,.06),wr*.6);vMet=wr*.6+.1;vRo=.55+.3*rs;}
else if(bi==15.){float cs=bv>.5?.34:.62;vec2 p=fl?vP.xz/cs:vec2(bu,bq*1.7)/cs;p.x+=mod(floor(p.y),2.)*.5+h3(vec3(floor(p.y),1.,1.))*.3;vec2 f=abs(fract(p)-.5);float id=h3(vec3(floor(p),6.)),fd=FD(cs*.6,fw),mo=max(smoothstep(.42,.5,f.x),smoothstep(.42,.5,f.y))*fd;col*=mix(1.,.7+.6*id,fd);col*=1.-.45*mo;vBh-=mo*.012;col*=.84+.28*g1;ms=.4;}
else if(bi==17.){float nb=n3(vP*2.6+2.),nc=n3(vP*2.1+9.);col=nb>.57?col*.5:nc>.6?mix(col,vec3(.2,.16,.09),.7):col;col*=1.-.5*smoothstep(.3,.5,n3(vP*16.))*FD(.1,fw);vBh+=n3(vP*9.)*.03*FD(.15,fw);col*=.85+.3*g2;vRo=1.;}
else if(bi==18.){float pw=.42,ix=floor(vP.x/pw),fdp=FD(pw,fw);vec2 hp=vec2(fract(vP.x/pw*3.),fract(vP.z/.17+ix*.5))-.5;col*=mix(1.,.76+.48*h3(vec3(ix,floor(vP.z/3.+ix*.37),1.)),fdp);col*=1.-.55*smoothstep(.34,.2,length(hp))*FD(.1,fw);col*=1.-.4*smoothstep(.44,.5,abs(fract(vP.x/pw)-.5))*fdp;col=mix(col,vec3(.18,.085,.04),.3*smoothstep(.4,.8,g1*.6+g2*.5));col=mix(col,DUST,.3*smoothstep(.3,.7,n3(vP*.5)));vMet=.2;vRo=.6;}
else if(bi==19.){col*=.55+.6*g1;col+=vec3(.012,.016,.02)*up;vRo=.45;}
col=mix(col,col*.42,vDirt*.45*(.6+.4*g2));float rn=smoothstep(.52,.86,sk)*sd;col*=1.-rn*(.1+.32*vDirt);
col=mix(col,vec3(.07,.09,.035)*(.7+.6*g4),ms*smoothstep(.5,.78,g1*.65+g2*.35+(1.-smoothstep(0.,1.5,Yw))*.22*sd+up*.05)*.55);
float sp=1.-smoothstep(0.,.85,Yw+(g1-.5)*.5-(g2-.5)*.25);col=mix(col,DUST*(.75+.3*g2),clamp(sp*(.62-.42*up),0.,.7));col=mix(col,MUD,wet*.4*(1.-up));
col=mix(col,vec3(dot(col,vec3(.3,.55,.15))),.08);`;

// MD[model name](style) returns {k: hull Kit, t: turret Kit or null, at:[x,y,z] turret pivot}. BD[building key](style, nation) returns a Kit.
const MD={},BD={};
