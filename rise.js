"use strict";
// ---------- Rising ground behind a landing beach (Iwo Jima): terraces of loose black sand that the troops have to climb ----------
// The map itself stays flat for the rules. RISE.h gives the height at a place; every shader lifts what stands there by it (RISE.inj, called from lib/three.min.js whenever a material is compiled).
// A map has it when its entry in MAPS carries rise:[[distance from the inner edge of the sand, height],...]; between two points the ground goes up or down in a soft curve.
const RISE={M:null,P:null,on:0,u:{k:{value:0},t:{value:null},s:{value:[1,1]}},
 set(M){this.M=M;const q=M&&typeof MAPS!=="undefined"&&MAPS[M.id];this.P=q&&q.rise&&(M.beach||[]).length>3?q.rise:null;this.r=q&&q.riseX||[-1e9,1e9];this.on=this.P?1:0;},
 of(){const M=typeof G!=="undefined"&&G?G.M:null;if(M!==this.M)this.set(M);return this.P;},
 // distance behind the sand, and how much of the height is there (it runs out at the ends of the beach)
 at(x,y){const B=this.M.beach,sg=B[0][1]<H/2?1:-1;let a=B[0],b=B[B.length-1];if(x<=a[0])b=a;else if(x>=b[0])a=b;else{let lo=0,hi=B.length-1;while(hi-lo>1){const m=lo+hi>>1;if(B[m][0]>x)hi=m;else lo=m;}a=B[lo];b=B[hi];}const u=b===a?0:(x-a[0])/(b[0]-a[0]),s=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
  return[(y-a[1]-(b[1]-a[1])*u)*sg-a[2]-(b[2]-a[2])*u,s((x-this.r[0])/60)*s((this.r[1]-x)/60),sg];},
 prof(e){const P=this.P;if(e<=P[0][0])return 0;for(let i=1;i<P.length;i++)if(e<P[i][0]){const t=(e-P[i-1][0])/(P[i][0]-P[i-1][0]);return P[i-1][1]+(P[i][1]-P[i-1][1])*t*t*(3-2*t);}return 0;},
 h(x,y){if(!this.of())return 0;const[e,k]=this.at(x,y);if(k<=0||e<=this.P[0][0]||e>=this.P[this.P.length-1][0])return 0;return this.prof(e+Math.sin(x*.11)*1.5+Math.sin(x*.043+2)*2)*k;},
 // loose sand: uphill men sink in to the ankle and wheels dig themselves in. gx, gy: where it goes
 sl(x,y,gx,gy,av){if(gx==null||!this.of())return 1;const q=Math.hypot(gx-x,gy-y);if(q<1)return 1;const d=(this.h(x+(gx-x)/q*3,y+(gy-y)/q*3)-this.h(x,y))/3;return d>.02?Math.max(av?.5:.6,1-d*(av?2.4:1.9)):1;},
 // ---- drawing ----
 tex(){const N=512,K=512,d=new Uint16Array(N*K*4),f=new Float32Array(1),i=new Uint32Array(f.buffer),hf=v=>{f[0]=v;const x=i[0],e=(x>>23&255)-112;return v<=6.2e-5?0:e<<10|x>>13&1023;};for(let y=0;y<K;y++)for(let x=0;x<N;x++){const v=x&&y&&x<N-1&&y<K-1?hf(this.h((x+.5)/N*W,(y+.5)/K*H)):0;d[(y*N+x)*4]=v;}
  const t=new THREE.DataTexture(d,N,K,THREE.RGBAFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;if(this.u.t.value)this.u.t.value.dispose();this.u.t.value=t;this.u.s.value=[1/W,1/H];},
 pars:"uniform float rsK;uniform sampler2D rsT;uniform vec2 rsS;\nvec4 rsV(vec4 p){vec4 w=modelMatrix*p;if(rsK>.5)w.y+=texture2D(rsT,w.xz*rsS).r;return viewMatrix*w;}\n",
 inj(s){let v=s.vertexShader;if(!v||v.includes("rsV("))return;const a=v;
  v=v.replace("#include <project_vertex>","vec4 mvPosition=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmvPosition=instanceMatrix*mvPosition;\n#endif\nmvPosition=rsV(mvPosition);\ngl_Position=projectionMatrix*mvPosition;")
   .replace("#include <worldpos_vertex>","#include <worldpos_vertex>\n#if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)\nif(rsK>.5)worldPosition.y+=texture2D(rsT,worldPosition.xz*rsS).r;\n#endif\n")
   .replace(/modelViewMatrix\s*\*\s*(instanceMatrix\s*\*\s*)?vec4\(((?:[^()]|\([^()]*\))*)\)/g,(m,i,p)=>"rsV("+(i||"")+"vec4("+p+"))");
  if(v===a)return;s.vertexShader=this.pars+v;s.uniforms.rsK=this.u.k;s.uniforms.rsT=this.u.t;s.uniforms.rsS=this.u.s;},
 // the ground there: a fine net with the picture of the ground on it; the steep faces are bare black sand
 ground(t,ct,th){this.set(G.M);if(!this.P)return;this.tex();const P=this.P,e0=P[0][0]-3,e1=P[P.length-1][0]+3,nx=Math.ceil(W/4),ny=Math.ceil((e1-e0)/1.3),p=[],n=[],uv=[],c=[],ix=[],sg=this.at(0,0)[2];
  for(let i=0;i<=nx;i++){const x=i/nx*W,y0=-this.at(x,0)[0]*sg;for(let j=0;j<=ny;j++){const e=e0+(e1-e0)*j/ny,y=y0+e*sg,hx=(this.h(x+1,y)-this.h(x-1,y))/2,hy=(this.h(x,y+1)-this.h(x,y-1))/2,l=Math.hypot(hx,hy,1),r=Math.sin(x*1.9+Math.sin(y*1.3)*2)*Math.sin(y*2.3+Math.sin(x*.7))*.5+.5,st=Math.min(1,Math.hypot(hx,hy)*3.4),cu=this.h(x,y+1.5)+this.h(x,y-1.5)-2*this.h(x,y),v=(1-.6*st*(.72+.4*r))*(1+Math.max(-.3,Math.min(.45,-cu*.9)));/* the crests catch the light, the feet lie in shade */
    p.push(x-W/2,H/2-y,.025);n.push(-hx/l,hy/l,1/l);uv.push(x/W,1-y/H);c.push(v,v*(1-.01*st),v*(1+.02*st));if(i<nx&&j<ny){const a=i*(ny+1)+j,b=a+ny+1;sg>0?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1);}}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(n,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setAttribute("color",new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);
  const m=sc_groundMat(t,ct,th);m.vertexColors=true;m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=-1;const o=new THREE.Mesh(g,m);o.rotation.x=-Math.PI/2;o.position.set(W/2,0,H/2);/* as the flat ground lies, its picture is laid by these */o.receiveShadow=o.castShadow=true;o.renderOrder=-1;SCN.add(o);this.mesh=o;}};
if(typeof window!=="undefined")window.RISE=RISE;
