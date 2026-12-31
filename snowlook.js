"use strict";
// ---------- Picture quality, and the new look of the snow maps ----------
// High and Medium draw the winter battlefields with pictures and models made in Blender (folder snow/, snowgeo.js); Low keeps the plain look.
// To drop the new look altogether: take this file out of index.html.
const GFX={lv:"medium",N:{high:["High","Sharpest pictures, for a computer with a good graphics card"],medium:["Medium","The new look with smaller pictures, for most computers"],low:["Low","The plain look, softer shadows: for phones and older computers"]},
  // sharpness limit and shadow picture for each
  pr:{high:2.5,medium:2,low:1.25},sh:{high:4096,medium:4096,low:2048},dirty:0,
  load(){let v=null;try{v=localStorage.getItem("avagfx");}catch(e){}this.lv=this.N[v]?v:matchMedia("(pointer:coarse)").matches?"low":"medium";},
  set(v){if(!this.N[v]||v===this.lv)return;this.lv=v;try{localStorage.setItem("avagfx",v);}catch(e){}this.apply();if(started&&G&&!G.over)this.dirty=1;},
  apply(){if(!RND)return;RND.setPixelRatio(RN.pr=Math.min(this.pr[this.lv],devicePixelRatio||1));if(typeof QL==="object")QL.lv=QL.t=QL.n=0;RN.low=0;RND.shadowMap.autoUpdate=true;size();},
  // hand the last battle's pictures and models back to the graphics card (the originals stay in memory, so shared ones simply load again)
  free(S){if(!S)return;const T=new Set();S.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh&&o.dispose)o.dispose();if(o.isLight&&o.shadow&&o.shadow.map){o.shadow.map.dispose();o.shadow.map=null;}for(const m of o.material?Array.isArray(o.material)?o.material:[o.material]:[])for(const k of["map","normalMap","roughnessMap","aoMap","alphaMap","emissiveMap"])if(m[k])T.add(m[k]);if(o.material&&o.material.userData&&o.material.userData.tx)T.add(o.material.userData.tx);});T.forEach(t=>t.dispose());RND.renderLists&&RND.renderLists.dispose();},
  page(P,back){const o=this;P.innerHTML="<h2>Graphics</h2><div class='pk' data-k='gfx'>"+Object.keys(this.N).map(k=>'<button data-v="'+k+'" class="'+(k===o.lv?"on":"")+'">'+o.N[k][0]+"<small>"+o.N[k][1]+"</small></button>").join("")+"</div><p>High and Medium draw every land battlefield in the new look. Low keeps the old one.</p><p>If big battles stutter, go one step down."+(started&&G&&!G.over?" Your battle is redrawn when you go back to it.":"")+"</p>"+(typeof XP==="undefined"?"":"<h3>Land explosions</h3><div class='pk' data-k='xpl'>"+[["new","New","Simulated fire, smoke and thrown earth"],["old","Old","The effects from before"]].map(([k,t,d])=>'<button data-v="'+k+'" class="'+((k==="new")===XP.land?"on":"")+'">'+t+"<small>"+d+"</small></button>").join("")+"</div><p>Changes at once, also in the middle of a battle."+(this.lv==="low"?" On Low you always get the old ones.":"")+"</p>")+back;const xb=P.querySelector("[data-k=xpl]");if(xb)xb.onclick=e=>{const b=e.target.closest("button");if(!b)return;XP.setLand(b.dataset.v==="new");o.page(P,back);$("cl").onclick=()=>P.hidden=true;};
    P.querySelector(".pk").onclick=e=>{const b=e.target.closest("button");if(!b)return;o.set(b.dataset.v);o.page(P,back);$("cl").onclick=()=>P.hidden=true;};}};
GFX.load();
{const i0=initRender;initRender=function(){i0.apply(null,arguments);RND.setPixelRatio(RN.pr=Math.min(GFX.pr[GFX.lv],devicePixelRatio||1));};
 const f0=freshScene;freshScene=function(){try{GFX.free(SCN);}catch(e){console.warn(e);}f0();const n=Math.min(GFX.sh[GFX.lv],RN.sun.shadow.mapSize.x);RN.sun.shadow.mapSize.set(n,n);};
 const p0=pages;pages=function(p){if(p!=="gfx")return p0(p);const P=$("panel");P.hidden=false;GFX.page(P,'<div class="acts"><button class="big" id="cl">Back</button></div>');$("cl").onclick=()=>P.hidden=true;P.scrollTop=0;};}

// ---------- crisp surfaces on the town houses ----------
// The baked pictures give every house its colours, dirt and soft shade, but they are stretched over whole buildings. Stonework, brick, slates, tiles,
// thatch, boards, iron and logs are laid over them from one set of small repeating pictures (land/det.webp: 10 layers, 4 x 4 m each), so they stay sharp.
const HDT={t:null,p:null,
  load(){return this.p||(this.p=new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas"),S=512,n=im.height/S;c.width=S*3;c.height=S;const g=c.getContext("2d",{willReadFrequently:true}),D=new Uint8Array(S*S*n*4);for(let l=0;l<n;l++){g.drawImage(im,0,-l*S);const d=g.getImageData(0,0,S*3,S).data;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=((l*S+y)*S+x)*4,a=y*S*3+x;D[q]=d[a*4];D[q+1]=d[(a+S)*4];D[q+2]=d[(a+2*S)*4];D[q+3]=255;}}
      const t=this.t=new THREE.DataTexture2DArray(D,S,S,n);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;ok(t);};im.onerror=()=>{this.p=null;no(new Error("det"));};im.src="land/det.webp";}));},
  // strength of the light and dark, and a tint, for each kind
  mat(m){if(!this.t||!RND.capabilities.isWebGL2)return m;const T=this.t;m.onBeforeCompile=s=>{s.uniforms.uDt={value:T};
    // the direction of each flat face comes from the face itself: its smoothed normals would bend the courses
    s.vertexShader="attribute float aK;varying float vK;varying vec3 vOp;varying mat3 vOm;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vOp=position;vK=aK;vOm=normalMatrix;
#ifdef USE_INSTANCING
vOm=normalMatrix*mat3(instanceMatrix);
#endif`);
    s.fragmentShader="precision highp sampler2DArray;uniform sampler2DArray uDt;varying float vK;varying vec3 vOp;varying mat3 vOm;vec3 hd_=vec3(.5),ht_=vec3(0.),hb_=vec3(0.);float hk_=0.;\n"+s.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
hk_=floor(vK+.5);if(hk_>.5){vec3 px=dFdx(vOp),py=dFdy(vOp),n=normalize(cross(px,py));n=n.y<-.02?-n:n;ht_=abs(n.y)>.985?vec3(1.,0.,0.):normalize(vec3(n.z,0.,-n.x));hb_=normalize(cross(n,ht_));if(hb_.y<0.)hb_=-hb_;hd_=textureGrad(uDt,vec3(dot(vOp,ht_)*.25,dot(vOp,hb_)*.25,hk_-1.),vec2(dot(px,ht_),dot(px,hb_))*.25,vec2(dot(py,ht_),dot(py,hb_))*.25).rgb;float l=1.+(hd_.r*2.-1.)*(hk_>8.5&&hk_<9.5?1.1:1.55);vec3 tn=hk_<1.5?vec3(1.10,1.08,1.04):hk_<2.5?vec3(1.12,1.08,1.06):hk_<3.5?vec3(1.75,1.62,1.34):hk_<4.5?vec3(1.12,1.10,1.10):hk_<5.5?vec3(1.12,1.08,1.05):vec3(1.10);diffuseColor.rgb*=max(l,.12)*tn;}`).replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\nif(hk_>.5){vec2 q=hd_.gb*2.-1.;normal=normalize(normal+normalize(vOm*ht_)*q.x+normalize(vOm*hb_)*q.y);}");};m.customProgramCacheKey=()=>"house";return m;}};
const SNW={on:0,lv:"",t:{},g:null,L:[],far:-1,
  want(){return GFX.lv!=="low"&&G&&G.M&&G.M.th==="snow";},
  tex(n,o={}){return new Promise((ok,no)=>new THREE.TextureLoader().load((o.d||"snow/")+n+"_"+(GFX.lv==="high"||o.h?"h":"m")+".webp",t=>{if(o.s)t.encoding=THREE.sRGBEncoding;if(o.w!==0)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.flipY=o.f??false;t.anisotropy=GFX.lv==="high"?8:4;t.needsUpdate=true;ok(t);},null,no));},
  geo(d){const b=(s,T)=>{const q=atob(s),a=new Uint8Array(q.length);for(let i=0;i<q.length;i++)a[i]=q.charCodeAt(i);return new T(a.buffer);},p=b(d.p,Int16Array),m=b(d.m,Int8Array),u=b(d.u,Uint16Array),P=new Float32Array(p.length),g=new THREE.BufferGeometry();for(let i=0;i<p.length;i++)P[i]=p[i]*d.s;
    const N=new Float32Array(m.length);for(let i=0;i<m.length;i++)N[i]=m[i]/127;g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(N,3));g.setAttribute("uv",new THREE.BufferAttribute(u,2,true));
    if(d.c){const c=b(d.c,Uint8Array),C=new Float32Array(c.length*3);for(let i=0;i<c.length;i++)C.fill(c[i]/80,i*3,i*3+3);g.setAttribute("color",new THREE.BufferAttribute(C,3));}
    if(d.k){const c=b(d.k,Uint8Array),C=new Float32Array(c.length);for(let i=0;i<c.length;i++)C[i]=c[i]/80;g.setAttribute("color",new THREE.BufferAttribute(C,3));}
    if(d.q)g.setAttribute("aK",new THREE.BufferAttribute(Float32Array.from(b(d.q,Uint8Array)),1));
    g.setIndex(new THREE.BufferAttribute(b(d.i,d.w?Uint32Array:Uint16Array),1));g.computeBoundingBox();g.computeBoundingSphere();return g;},
  // fetched only when a snow battle needs it; if anything fails to load, the plain look is used
  async load(){this.on=0;this.L=[];this.far=-1;if(!this.want()){for(const k in this.t)this.t[k].dispose();return;}try{
      if(!this.g){await new Promise((ok,no)=>{const s=document.createElement("script");s.src="snowgeo.js";s.onload=()=>Promise.resolve(window.WPKP).then(ok,ok);s.onerror=no;document.head.appendChild(s);});const J=window.SNGEO;this.g={};for(const k in J)this.g[k]=this.geo(J[k]);window.SNGEO=null;}
      await HDT.load();if(this.lv!==GFX.lv){for(const k in this.t)this.t[k].dispose();const T={g0c:["g0_c",{}],g0n:["g0_n",{}],g1c:["g1_c",{}],g1n:["g1_n",{}],g2c:["g2_c",{}],g2n:["g2_n",{}],g3c:["g3_c",{}],g3n:["g3_n",{}],rc:["rock_c",{}],rn:["rock_n",{}],rdc:["road_c",{s:1,f:true}],rdn:["road_n",{f:true}],tkc:["trk_c",{s:1,f:true}],tkn:["trk_n",{f:true}],crc:["crt_c",{s:1,f:true}],crn:["crt_n",{f:true}],tr:["tree_c",{s:1,f:true,w:0}],twc:["town_c",{h:1,s:1,f:true}],twn:["town_n",{f:true}],two:["town_o",{f:true}]},K=Object.keys(T),R=await Promise.all(K.map(k=>this.tex(...T[k])));this.t={};K.forEach((k,i)=>this.t[k]=R[i]);this.lv=GFX.lv;this.mats();}
      this.on=1;}catch(e){console.warn("snow look",e);this.on=0;}},
  mats(){const t=this.t;sc_treeMat();const m=this.mt=new THREE.MeshStandardMaterial({map:t.tr,alphaTest:.36,vertexColors:true,side:THREE.DoubleSide,roughness:.94});m.onBeforeCompile=SC.tm.onBeforeCompile;this.dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t.tr,alphaTest:.36});
    this.mw=HDT.mat(new THREE.MeshStandardMaterial({map:t.twc,normalMap:t.twn,roughnessMap:t.two,color:new THREE.Color(.80,.80,.82)}));},
  // one flat layer: road, old tracks, craters
  flat(o,map,nm,ord,off,ns,col){if(!o.I.length)return;const g=new THREE.BufferGeometry(),n=o.P.length/3,N=new Float32Array(n*3);for(let i=0;i<n;i++)N[i*3+1]=1;g.setAttribute("position",new THREE.Float32BufferAttribute(o.P,3));g.setAttribute("normal",new THREE.BufferAttribute(N,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(o.U,2));g.setAttribute("color",new THREE.Float32BufferAttribute(o.C,4));g.setIndex(o.I);
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map,normalMap:nm,normalScale:new THREE.Vector2(ns,ns),vertexColors:true,color:new THREE.Color(...col),transparent:true,depthWrite:false,roughness:.88,polygonOffset:true,polygonOffsetFactor:off,polygonOffsetUnits:off}));m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=ord;SCN.add(m);return m;},
  tint:[.585,.605,.645],
  // tracks of tanks that passed days ago, and shell holes: painted on the snow, nothing to bump into
  scars(M,t=this.t,ca=[.47,.54,.68],cb=[.56,.57,.60],kt=1,kc=1){const r=rng(((G.cities[0]||{x:5}).x*13|0)+77),o={P:[],U:[],C:[],I:[]},c={P:[],U:[],C:[],I:[]},A=W*H/1.38e6,bad=(x,y)=>x<4||y<4||x>W-4||y>H-4||(TG&&tflag(x,y)&11)?1:0,busy=(x,y,R)=>G.cities.some(q=>Math.hypot(q.x-x,q.y-y)<50+R)||G.blds.some(b=>Math.hypot(b.x-x,b.y-y)<BL[b.k].r+R),
      onRd=(x,y,d)=>(M.rd||[]).some(R=>R.p.some((p,i)=>{if(!i)return false;const a=R.p[i-1],ax=p[0]-a[0],ay=p[1]-a[1],u=clamp(((x-a[0])*ax+(y-a[1])*ay)/(ax*ax+ay*ay||1),0,1);return Math.hypot(a[0]+ax*u-x,a[1]+ay*u-y)<d;}));
    const RD=(M.rd||[]).filter(R=>R.p.length>1);for(let i=0,n=0;i<200&&n<13*A*kt&&RD.length;i++){const R=RD[r()*RD.length|0],j=1+(r()*(R.p.length-1)|0),q=R.p[j],b=R.p[j-1],an=Math.atan2(q[1]-b[1],q[0]-b[0])+(r()<.5?1:-1)*(.35+r()*.7)+(r()<.5?Math.PI:0),l=45+r()*110;let a=an,x=q[0],y=q[1];if(busy(x,y,12))continue;const P=[[x,y]],tw=(r()-.5)*.5;for(let k=1;k<5;k++){a+=tw+(r()-.5)*.3;x+=Math.cos(a)*l/4;y+=Math.sin(a)*l/4;P.push([x,y]);}if(P.some(p=>busy(p[0],p[1],8)))continue;n++;const L=sc_curve(P,3);sc_ribbon(L,1.5,6.2,.03,9,o,bad);if(r()<.45)sc_ribbon(L.map((p,k)=>[p[0]+4.5+k*.08,p[1]+3-k*.05]),1.5,6.2,.03,9,o,bad);}
    for(let i=0,n=0;i<900&&n<46*A*kc;i++){const x=20+r()*(W-40),y=20+r()*(H-40),near=G.cities.some(q=>Math.hypot(q.x-x,q.y-y)<150);if(!near&&r()<.6||bad(x,y)||tflag(x,y)&4||busy(x,y,9)||onRd(x,y,9))continue;const m=1+(r()*3|0);for(let k=0;k<m;k++){const X=x+(r()-.5)*26*(k?1:0),Y=y+(r()-.5)*26*(k?1:0),s=3.4+r()*4.2,a=r()*TAU,v=c.P.length/3,u=(r()*2|0)/2,w=(r()*2|0)/2;if(bad(X,Y)||busy(X,Y,9)||onRd(X,Y,9))continue;for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]]){c.P.push(X+(Math.cos(a)*p-Math.sin(a)*q)*s,.032,Y+(Math.sin(a)*p+Math.cos(a)*q)*s);c.U.push(u+(p+1)/4,w+(1-q)/4);c.C.push(1,1,1,1);}c.I.push(v,v+2,v+1,v,v+3,v+2);n++;}}
    this.flat(o,t.tkc,t.tkn,1,-1,1.4,ca);this.flat(c,t.crc,t.crn,1,-2,1.5,cb);},
  // zoomed out: lighter trees and houses
  frame(){if(!this.on||!this.L.length)return;const f=VIEW>(GFX.lv==="high"?80:60)?1:0;if(f===this.far)return;this.far=f;for(const[me,a,b]of this.L)me.geometry=f?b:a;}};

// the ground: clean snow, thin snow over grass, stubble rows and slushy setts, each with its own relief; the big picture under it only shades them
{const m0=sc_groundMat;sc_groundMat=function(mapTex,ctl,th){if(!SNW.on)return m0(mapTex,ctl,th);const t=SNW.t,m=new THREE.MeshStandardMaterial({map:mapTex,roughness:.92});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tCt:{value:ctl},c0:{value:t.g0c},n0:{value:t.g0n},c1:{value:t.g1c},n1:{value:t.g1n},c2:{value:t.g2c},n2:{value:t.g2n},c3:{value:t.g3c},n3:{value:t.g3n},uTi:{value:new THREE.Vector3(...SNW.tint)}});
    s.vertexShader="varying vec2 vG;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvG=vec2(position.x+"+(W/2).toFixed(1)+","+(H/2).toFixed(1)+"-position.y);");
    s.fragmentShader=`varying vec2 vG;uniform sampler2D tCt,c0,n0,c1,n1,c2,n2,c3,n3;uniform vec3 uTi;vec2 gN=vec2(0.);
float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float nn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec3 sl(vec3 c){return c*c*(c*.305+.682)+c*.0125;}
`+s.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
{vec4 ct=texture2D(tCt,vUv);float m1=nn(vG*.21),m2=nn(vG*.047+3.1),m3=nn(vG*1.7),m4=nn(vG*.019+9.);
vec2 ua=vG/24.,ub=vec2(vG.y,-vG.x)/31.7+.37;float bl=smoothstep(.35,.65,m2);
vec2 na=texture2D(n0,ua).rg*2.-1.,nb=texture2D(n0,ub).rg*2.-1.;vec3 col=mix(texture2D(c0,ua).rgb,texture2D(c0,ub).rgb,bl);vec2 nm=mix(na,vec2(-nb.g,nb.r),bl);
float thin=smoothstep(.60,.80,m4*.55+m2*.3+m1*.28);thin=max(thin*.85,smoothstep(.12,.5,ct.r+(m1-.5)*.3));
vec3 t1=texture2D(c1,ua).rgb;col=mix(col,t1,thin);nm=mix(nm,texture2D(n1,ua).rg*2.-1.,thin);
vec2 e1=vec2(2.2/${W.toFixed(1)},0.),e2=vec2(0.,2.2/${H.toFixed(1)});float gd=abs(texture2D(tCt,vUv+e1).g-ct.g)+abs(texture2D(tCt,vUv-e1).g-ct.g)+abs(texture2D(tCt,vUv+e2).g-ct.g)+abs(texture2D(tCt,vUv-e2).g-ct.g);
float fm=step(.02,ct.g)*(1.-smoothstep(.004,.03,gd))*(1.-smoothstep(.22,.5,ct.r)),fa=ct.g*3.14159,cf=cos(fa),sf=sin(fa);vec2 fr=vec2(cf*vG.x+sf*vG.y,-sf*vG.x+cf*vG.y)/24.,nf=texture2D(n2,fr).rg*2.-1.;col=mix(col,texture2D(c2,fr).rgb,fm);nm=mix(nm,vec2(cf*nf.x-sf*nf.y,sf*nf.x+cf*nf.y),fm);
float pv=smoothstep(.3,.62,ct.b+(m1-.5)*.34+(m3-.5)*.12+(m2-.5)*.3)*step(.05,ct.b);col=mix(col,texture2D(c3,vG/12.).rgb,pv);nm=mix(nm,texture2D(n3,vG/12.).rg*2.-1.,pv);
vec3 mc=clamp(diffuseColor.rgb/vec3(.585,.63,.645),.22,1.12);float mud=smoothstep(.72,1.,ct.r+(m1-.5)*.25)*(1.-pv);
vec3 sh=mix(mc,vec3(1.),.42);sh=mix(sh,vec3(1.),pv*.8);vec2 dr=vec2(nn(vG*vec2(.055,.10)+vec2(.12,0.)),nn(vG*vec2(.055,.10)+vec2(0.,.12)))-nn(vG*vec2(.055,.10));nm+=dr*1.5*(1.-pv)*(1.-fm*.6);
col=sl(col)*uTi*sh*(.88+.2*m2);
col=mix(col,mix(vec3(.20,.155,.105),vec3(.33,.28,.21),m3*.5+m1*.5)*(.55+.6*t1.g),mud*(.55+.45*smoothstep(.3,.6,m1)));
diffuseColor.rgb=col;gN=nm*1.35;}`).replace("#include <normal_fragment_maps>","normal=normalize((viewMatrix*vec4(gN.x,sqrt(max(.05,1.-dot(gN,gN))),gN.y,0.)).xyz);");};return m;};
 const r0=sc_roads;sc_roads=function(T,M,cob){if(!SNW.on)return r0(T,M,cob);const o={P:[],U:[],C:[],I:[]};for(const R of M.rd||[]){const hw=R.w/2+2.6;sc_ribbon(sc_curve(R.p,3.5),hw,hw*2.4,.035,11,o,sc_wet);}SNW.scars(M);SNW.flat(o,SNW.t.rdc,SNW.t.rdn,1,-3,1.4,[.52,.57,.66]);};
 const g0=sc_grass;sc_grass=function(T,a,b,th){if(!SNW.on)return g0(T,a,b,th);SC.gu=null;SC.grass=null;return null;};
 const b0=sc_bld;sc_bld=function(k){if(!SNW.on||!k.startsWith("tw_ardennes_"))return b0(k);const v=k.slice(12),n=v==="hall"?"H":{a0:"R0",a1:"R1",b0:"R2",b1:"R3",c0:"R1",c1:"R0",d0:"R2",d1:"R0",x0:"X0",x1:"X1"}[v]||"R0";return{g:SNW.g[n],m:SNW.mw,n};};
 const p0=sc_place;sc_place=function(TR,o){if(!SNW.on||o)return p0(TR,o);const Z={},B={};for(const k in TR){const[kd,v]=k.split("#");if(kd==="fir_snow")(B["fir"+v%3]=B["fir"+v%3]||[]).push(...TR[k]);else if(kd==="bare_snow")(B["bare"+v%3]=B["bare"+v%3]||[]).push(...TR[k]);
     else if(kd==="bush_snow")for(const e of TR[k]){const f=hsh(e[0]*3|0,e[1]*5|0),n=f<.55?"bush"+(f<.27?0:1):"fir"+(f*30|0)%3,q=e.slice();q[3]*=f<.55?1:.30;q[5]=q[6]=q[7]=1;(B[n]=B[n]||[]).push(q);}else if(kd!=="fern_snow")Z[k]=TR[k];}
   p0(Z,o);const q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3(),m=new THREE.Matrix4(),c=new THREE.Color(),ts=150;for(const n in B){const g=SNW.g[n],gl=SNW.g[n+"L"]||g,T={};for(const e of B[n]){const k=(e[0]/ts|0)+"_"+(e[1]/ts|0);(T[k]=T[k]||[]).push(e);}
     for(const t in T){const[i,j]=t.split("_").map(Number),ox=i*ts+ts/2,oy=j*ts+ts/2,mk=a=>{const x=new THREE.BufferGeometry();x.attributes=a.attributes;x.index=a.index;x.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,6,0),ts*.72+16);return x;},a=mk(g),b=gl===g?a:mk(gl),me=new THREE.InstancedMesh(a,SNW.mt,T[t].length);me.position.set(ox,0,oy);
       T[t].forEach((e,k)=>{q.setFromAxisAngle(YA,-e[2]);m.compose(p.set(e[0]-ox,(e[4]||0)-.1,e[1]-oy),q,s.set(e[3],e[3]*(e[8]||1),e[3]));me.setMatrixAt(k,m);me.setColorAt(k,c.setRGB(e[5]??1,e[6]??1,e[7]??1));});me.frustumCulled=true;me.castShadow=me.receiveShadow=true;me.customDepthMaterial=SNW.dm;SCN.add(me);SNW.L.push([me,a,b]);}}};
 // rock: a real picture on all three sides, with snow lying wherever it can
 const k0=sc_rockMat;sc_rockMat=function(T,mode,HS,th){if(!SNW.on||mode!==1)return k0(T,mode,HS,th);const m=new THREE.MeshStandardMaterial({roughness:.95});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{rc:{value:SNW.t.rc},rn:{value:SNW.t.rn},c0:{value:SNW.t.g0c},uTi:{value:new THREE.Vector3(...SNW.tint)}});
   s.vertexShader="varying vec3 vWp,vNo;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vNo=normal;");
   s.fragmentShader=`varying vec3 vWp,vNo;uniform sampler2D rc,rn,c0;uniform vec3 uTi;vec3 gW=vec3(0.);
float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float nn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
`+s.fragmentShader.replace("#include <map_fragment>",`{vec3 N=normalize(vNo),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;vec3 q=vWp/15.;vec3 x=texture2D(rc,q.zy).rgb,y=texture2D(rc,q.xz).rgb,z=texture2D(rc,q.xy).rgb,c=x*w.x+y*w.y+z*w.z;vec2 a=texture2D(rn,q.zy).rg*2.-1.,b=texture2D(rn,q.xz).rg*2.-1.,d=texture2D(rn,q.xy).rg*2.-1.;
c=c*c*1.15;float n1=nn(vWp.xz*.33),n2=nn(vWp.xz*1.4+7.),g=dot(c,vec3(.33));float sn=smoothstep(.60,.80,N.y+(n1-.5)*.28+(n2-.5)*.16+(g-.12)*.5);sn=max(sn,1.-smoothstep(.1,1.3,vWp.y+(n2-.5)*1.1));vec3 sc=texture2D(c0,vWp.xz/24.).rgb;diffuseColor.rgb=mix(c*vec3(.92,.93,.97),sc*sc*uTi,sn);
if(vWp.y<1.6*n2*n1+.9*hh(floor(vWp.xz*14.))-.35)discard;
gW=(vec3(0.,-a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(d.x,-d.y,0.)*w.z)*(1.-sn)*.9;}`).replace("#include <normal_fragment_maps>","normal=normalize(normal+(viewMatrix*vec4(gW,0.)).xyz);");};m.customProgramCacheKey=()=>"snwR";return m;};
 // after the ground is laid: let the houses change to their light version as well
 const G0=ground;ground=function(){G0();if(!SNW.on)return;const E=Object.entries(SNW.g);SCN.traverse(o=>{if(!o.isInstancedMesh||o.material!==SNW.mw)return;const e=E.find(q=>q[1].attributes===o.geometry.attributes);const l=e&&SNW.g[e[0]+"L"];if(!l)return;const b=new THREE.BufferGeometry();b.attributes=l.attributes;b.index=l.index;b.boundingSphere=o.geometry.boundingSphere;if(SC.lite&&GFX.lv!=="high")SNW.L.push([o,o.geometry,b]);});};
 const f0=sc_frame;sc_frame=function(dt){f0(dt);SNW.frame();};}
