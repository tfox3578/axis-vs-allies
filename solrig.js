"use strict";
// ---------- Soldiers on a skeleton ----------
// The same uniforms, kit and guns as in soldiers.js, built once with the arms straight out ("bind") and moved by recorded movements (soldmove.js) in the graphics card.
// One shape per man does for every movement, where the old way had one for each pose. iA: picture, next picture, how far between the two, 0
const RIG={on:0,tex:null,N:18,
 load(){if(this.tex)return;const b=atob(SMV.d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const A=new Int16Array(u.buffer),n=this.N,rows=A.length/(n*7),D=new Float32Array(n*3*rows*4),q=new THREE.Quaternion(),m=new THREE.Matrix4(),R=SMV.bones.map(b=>new THREE.Vector3(...SMV.rest[b])),v=new THREE.Vector3();this.rows=rows;
  for(let r=0;r<rows;r++)for(let k=0;k<n;k++){const o=r*n*7+k*4,p=r*n*7+n*4+k*3;q.set(A[o]/32000,A[o+1]/32000,A[o+2]/32000,A[o+3]/32000).normalize();m.makeRotationFromQuaternion(q);v.copy(R[k]).applyQuaternion(q);const e=m.elements,t=[A[p]/8000-v.x,A[p+1]/8000-v.y,A[p+2]/8000-v.z],w=(r*n*3+k*3)*4;for(let i=0;i<3;i++){D[w+i*4]=e[i];D[w+i*4+1]=e[4+i];D[w+i*4+2]=e[8+i];D[w+i*4+3]=t[i];}}
  const t=this.tex=new THREE.DataTexture(D,n*3,rows,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;},
 // which two bones hold a point of the bind pose, and how much the second one has
 w(L,x,y,z){const S=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v);},B=this.B=this.B||Object.fromEntries(SMV.bones.map((b,i)=>[b,i]));
  if(L===6)return[B.head,B.head,0];if(L===5)return[B.gun,B.gun,0];
  if(L===1||L===2){const s=L===1?"R":"L",T=B["thigh"+s],C=B["calf"+s],F=B["foot"+s];if(y>.78)return[T,B.pelvis,S(.8,.96,y)];if(y>.3)return[C,T,S(.42,.56,y)];return[F,C,S(.07,.15,y)];}
  if(L===3||L===4){const s=z>0?"R":"L",a=Math.abs(z),A=B["arm"+s],F=B["fore"+s],H=B["hand"+s];if(a<.3)return[B.chest,A,S(.11,.24,a)];if(a<.6)return[A,F,S(.415,.525,a)];return[F,H,S(.695,.74,a)];}
  if(y>1.46)return[B.neck,B.head,S(1.48,1.55,y)];if(y>1.36&&Math.abs(z)<.085&&Math.abs(x)<.085)return[B.chest,B.neck,S(1.38,1.47,y)];if(y>1.13)return[B.spine,B.chest,S(1.14,1.26,y)];return[B.pelvis,B.spine,S(.95,1.09,y)];},
 geo(n,role,hi){const k="rig|"+n+"|"+role+(hi?"|H":"");if(!GEO.has(k)){const g=soldier(n,role,"bind",hi).build(50),p=g.attributes.position,a=g.attributes.aX,W=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=this.w(a.getY(i),p.getX(i),p.getY(i),p.getZ(i));W[i*3]=q[0];W[i*3+1]=q[1];W[i*3+2]=q[2];}g.setAttribute("aW",new THREE.BufferAttribute(W,3));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.6);GEO.set(k,g);}return GEO.get(k);},
 head:()=>`attribute vec2 aX;attribute vec3 aW;attribute vec4 iA;uniform sampler2D tR;varying vec3 vP;varying float vC;
const vec2 RS=vec2(1./${RIG.N*3}.,1./${RIG.rows}.);
void rB(float b,float r,float k,inout vec4 X,inout vec4 Y,inout vec4 Z){float u=b*3.+.5,v=(r+.5)*RS.y;X+=k*texture2D(tR,vec2(u*RS.x,v));Y+=k*texture2D(tR,vec2((u+1.)*RS.x,v));Z+=k*texture2D(tR,vec2((u+2.)*RS.x,v));}
void sMove(inout vec3 p,inout vec3 n){vec4 X=vec4(0.),Y=vec4(0.),Z=vec4(0.);float w=aW.z,f=iA.z;rB(aW.x,iA.x,(1.-w)*(1.-f),X,Y,Z);if(w>.001)rB(aW.y,iA.x,w*(1.-f),X,Y,Z);if(f>.001){rB(aW.x,iA.y,(1.-w)*f,X,Y,Z);if(w>.001)rB(aW.y,iA.y,w*f,X,Y,Z);}vec4 q=vec4(p,1.);p=vec3(dot(X,q),dot(Y,q),dot(Z,q));n=normalize(vec3(dot(X.xyz,n),dot(Y.xyz,n),dot(Z.xyz,n)));}
`,
 mat(){if(this.m)return this.m;this.load();const mk=(m,key)=>{const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.uniforms.tR={value:RIG.tex};s.vertexShader=s.vertexShader.replace(SHEAD,RIG.head());};m.customProgramCacheKey=()=>key+(typeof VLK!=="undefined"&&VLK.on?"v":"");return m;};this.m=mk(solMat(),"rig");this.d=mk(solDepth(),"rigd");return this.m;},
 // the picture of a movement at a time t: [this one, the next, between]
 at(c,t,o){const[a,n,T,lp]=SMV.clips[c];let u=lp?(t/T%1+1)%1*n:Math.max(0,Math.min(n-1,t/T*(n-1)));const i=Math.floor(u),j=lp?(i+1)%n:Math.min(n-1,i+1);o[0]=a+i;o[1]=a+j;o[2]=u-i;o[3]=0;return o;}};
