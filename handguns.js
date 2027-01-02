"use strict";
// ---------- The machine guns of the infantry, made in Blender (blender/mgs.py): M1919A4, Vickers, DP-28, MG 42, Type 92, Breda 30 ----------
// The soldier is built as before but without the gun; where his hands hold it the real one is drawn, with its own picture. From high up the old light shape is used.
// Deployed guns stand on their tripod or bipod, carried ones have the legs folded. HG.off=1 (or ?hg=0) brings the old ones back.
const HG={off:/[?&]hg=0/.test(location.search)?1:0,cap:null,N:{m1919:"us",vickers:"uk",dp28:"su",mg42:"de",t92:"jp",breda:"it"},H:{us:.52,uk:.52,jp:.52,su:.62,de:.62,it:.62},
 on(){return !this.off&&M2B.has("g_us")&&M2B.has("f_it");},
 // body and gun of a machine gunner in one pose
 geo(n,pose){const k="hg|"+n+"|"+pose;if(!GEO.has(k)){this.cap={};let b;try{b=soldier(n,"mg",pose,true).build(50);}finally{var c=this.cap;this.cap=null;}GEO.set(k,{b,g:c.n?this.gun(c):null});}return GEO.get(k);},
 gun({n,m,gy}){const L=[["g_"+n,1]];if(gy===undefined||gy>-.2){if(n==="su"||n==="it")L.push(["f_"+n,1]);}else L.push(["s_"+n,-gy/this.H[n]]);
  const P=[],U=[],Q=[],I=[],X=[],v=new THREE.Vector3(),N=new THREE.Matrix3().getNormalMatrix(m);for(const[k,s]of L){const g=M2B.G[k].g,p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,o=P.length/3,qn=q.normalized?1/127:1,un=u.normalized?1/65535:1;for(let i=0;i<p.count;i++){v.set(p.getX(i),p.getY(i)*s,p.getZ(i)).applyMatrix4(m);P.push(v.x,v.y,v.z);v.set(q.getX(i)*qn,q.getY(i)*qn,q.getZ(i)*qn).applyMatrix3(N).normalize();Q.push(v.x,v.y,v.z);U.push(u.getX(i)*un,u.getY(i)*un);X.push(0,5);}for(const i of g.index.array)I.push(o+i);}
  const r=new THREE.BufferGeometry(),A=(a,n)=>new THREE.BufferAttribute(new Float32Array(a),n);r.setAttribute("position",A(P,3));r.setAttribute("normal",A(Q,3));r.setAttribute("uv",A(U,2));r.setAttribute("aX",A(X,2));r.setIndex(I);r.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),2);return r;},
 mat(){if(this.m)return this.m;const[c,b]=M2B.T.i_mg||[],m=this.m=new THREE.MeshStandardMaterial({map:c,normalMap:b||null,roughness:.55,metalness:.3});m.onBeforeCompile=s=>{s.vertexShader=SHEAD+s.vertexShader.replace("#include <beginnormal_vertex>","vec3 objectNormal=normal,sP=position;sMove(sP,objectNormal);vP=position;vC=aX.x;").replace("#include <begin_vertex>","vec3 transformed=sP;");};m.customProgramCacheKey=()=>"hgun";return m;},
 // a still figure for pictures
 still(n,pose){const q=this.geo(n,pose),g=new THREE.Group(),one=(x,m)=>{const y=x.clone();y.setAttribute("iA",new THREE.BufferAttribute(new Float32Array(y.attributes.position.count*4),4));const o=new THREE.Mesh(y,m);o.castShadow=true;g.add(o);};one(q.b,SMAT);if(q.g)one(q.g,this.mat());return g;}};
{const g0=gunModel;gunModel=function(k,g,o={}){const n=HG.cap&&HG.N[g];if(!n)return g0(k,g,o);const i=k.o.length,r=g0(k,g,o);k.o.length=i;HG.cap.n=n;HG.cap.m=k.m.clone();HG.cap.gy=o.gy;return r;};
 const s0=solPool;solPool=function(n,role,pose){if(role!=="mg"||typeof BM3!=="undefined"&&BM3.on(n,role)||RN.low||RN.zoom>=118||!HG.on())return s0(n,role,pose);const k="hg|"+n+"|"+pose;if(!GEO.has(k)){if(RN.bq>0)RN.bq--;else return s0(n,role,pose);}RIG.m0=null;const q=HG.geo(n,pose),p=pool("s|"+k,()=>q.b,SMAT,1);p.hg=q.g?pool("g|"+k,()=>q.g,HG.mat(),1):null;return p;};
 const p0=put;put=function(p,M,a){p0(p,M,a);if(p.hg)p0(p.hg,M,a);};
 const l0=M2B.load;M2B.load=async function(){await l0.call(M2B);if(!HG.off&&!M2B.has("g_us"))await M2B.set("i_mg");};
}
