"use strict";
// ---------- The new look of all the land maps that are not under snow (snowlook.js has the winter ones and the quality setting) ----------
// Ground pictures, roads, trees and towns made in Blender: folder land/, landgeo.js. Each battle loads only what its own country needs.
// The colours still come from the map's own big picture and theme; the pictures here add the grain, the relief and the shapes.
// To drop it: take this file out of index.html.
const LND=Object.assign(Object.create(SNW),{on:0,key:"",L:[],far:-1,t:{},g:null,tw:{},st:"",
  // ground cover, road and how hard the relief is, by climate
  K:{temperate:["gr","rg"],spring:["gr","rg"],lowland:["gr","rg"],ld_dunes:["gr","rg"],ld_heath:["dg","rd"],ld_polder:["gr","rg"],ld_marsh:["gr","rg"],bocage:["gr","rg"],steppe:["dg","rd"],dunes:["dg","rd"],med:["dg","rd"],desert:["sd","rd"],rubble:["du","rd"],jungle:["gr","rd"]},
  kit(th){return this.K[th]||(/^jungle/.test(th)?this.K.jungle:/normandy/.test(th)?this.K.bocage:/sicily/.test(th)?this.K.med:/calif/.test(th)?this.K.steppe:/tokyo/.test(th)?this.K.rubble:this.K.temperate);},
  want(){return GFX.lv!=="low"&&G&&G.M&&THEMES[G.M.th]&&!THEMES[G.M.th].snow;},
  js(f){return new Promise((ok,no)=>{const s=document.createElement("script");s.src=f;s.onload=()=>Promise.resolve(window.WPKP).then(ok,ok);s.onerror=no;document.head.appendChild(s);});},
  async load(){this.on=0;this.L=[];this.far=-1;const drop=k=>{this.t[k].dispose();delete this.t[k];};if(!this.want()){for(const k in this.t)drop(k);this.key="";return;}const th=G.M.th,K=this.kit(th),st=G.M.tw||TW_TH[th]||"rhine";try{
      if(!this.g){await this.js("landgeo.js");const J=window.LDGEO;this.n=J._n;delete J._n;this.g={};for(const k in J)this.g[k]=this.geo(J[k]);window.LDGEO=null;}
      if(!this.tw[st]){await this.js("land/town_"+st+".js");const J=window.LDTOWN;this.tw[st]={};for(const k in J)this.tw[st][k]=this.geo(J[k]);window.LDTOWN=null;}
      await HDT.load();const d="land/",T={bc:[K[0]+"_c",{d}],bn:[K[0]+"_n",{d}],dc:["dt_c",{d}],dn:["dt_n",{d}],jc:["jf_c",{d}],jn:["jf_n",{d}],fc:["cr_c",{d}],fn:["cr_n",{d}],pc:["cb_c",{d}],pn:["cb_n",{d}],rc:["rk_c",{d}],rn:["rk_n",{d}],
        rdc:[K[1]+"_c",{d,s:1,f:true}],rdn:[K[1]+"_n",{d,f:true}],tkc:["te_c",{d,s:1,f:true}],tkn:["te_n",{d,f:true}],crc:["ce_c",{d,s:1,f:true}],crn:["ce_n",{d,f:true}],tr:["leaf_c",{d,s:1,f:true,w:0}],twc:["t_"+st+"_c",{d,h:1,s:1,f:true}],twn:["t_"+st+"_n",{d,f:true}],two:["t_"+st+"_o",{d,f:true}]};
      if(this.lv!==GFX.lv)for(const k in this.t)drop(k);for(const k in this.t)if(this.t[k].src!==T[k][0])drop(k);
      await Promise.all(Object.keys(T).filter(k=>!this.t[k]).map(async k=>{const t=await this.tex(...T[k]);t.src=T[k][0];this.t[k]=t;}));this.lv=GFX.lv;this.st=st;this.mats();this.on=1;
    }catch(e){console.warn("land look",e);this.on=0;}},
  mats(){const t=this.t;sc_treeMat();const m=this.mt=new THREE.MeshStandardMaterial({map:t.tr,alphaTest:.36,vertexColors:true,side:THREE.DoubleSide,roughness:.94,color:new THREE.Color(.80,.80,.66)});m.onBeforeCompile=SC.tm.onBeforeCompile;this.dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t.tr,alphaTest:.36});
    this.mw=HDT.mat(new THREE.MeshStandardMaterial({map:t.twc,normalMap:t.twn,roughnessMap:t.two,color:new THREE.Color(.80,.80,.80)}));}});
TW_TH.ld_normandy="normandy";TW_TH.ld_sicily="italy";
{const l0=SNW.load;SNW.load=async function(){await l0.call(SNW);await LND.load();};
 const NN=`float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float nn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
`;
 // ground: meadow, dry grass, sand or rubble; litter under the woods; trodden earth; crop rows; setts in the towns
 const m0=sc_groundMat;sc_groundMat=function(mapTex,ctl,th){if(!LND.on)return m0(mapTex,ctl,th);const t=LND.t,M=G.M,sand=LND.kit(th)[0]==="sd",C=[...G.cities.map(c=>[c.x,c.y,64]),...(M.ur||[]).map(u=>[u[0],u[1],-u[2]*1.05])].slice(0,24),uC=[];for(let i=0;i<24;i++)uC.push(new THREE.Vector3(...(C[i]||[-999,-999,1])));
  const m=new THREE.MeshStandardMaterial({map:mapTex,roughness:.95});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tCt:{value:ctl},bc:{value:t.bc},bn:{value:t.bn},dc:{value:t.dc},dn:{value:t.dn},jc:{value:t.jc},jn:{value:t.jn},fc:{value:t.fc},fn:{value:t.fn},pc:{value:t.pc},pn:{value:t.pn},uC:{value:uC},uP:{value:(c=>new THREE.Vector3(c.r,c.g,c.b).multiplyScalar(1.05))(lin((TW_ST[LND.st]||{}).gnd||"#7d776a"))}});
    s.vertexShader="varying vec2 vG;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvG=vec2(position.x+"+(W/2).toFixed(1)+","+(H/2).toFixed(1)+"-position.y);");
    s.fragmentShader="varying vec2 vG;uniform sampler2D tCt,bc,bn,dc,dn,jc,jn,fc,fn,pc,pn;uniform vec3 uC[24],uP;vec2 gN=vec2(0.);\n"+NN+s.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
{vec4 ct=texture2D(tCt,vUv);float m1=nn(vG*.21),m2=nn(vG*.047+3.1),m3=nn(vG*1.7),m4=nn(vG*.019+9.);
vec2 ua=vG/24.,ub=vec2(vG.y,-vG.x)/${sand?"53.7":"31.7"}+.37;float bl=smoothstep(.35,.65,m2);${sand?"bl*=.35;":""}
vec2 na=texture2D(bn,ua).rg*2.-1.,nb=texture2D(bn,ub).rg*2.-1.;vec3 det=mix(texture2D(bc,ua).rgb,texture2D(bc,ub).rgb,bl);vec2 nm=mix(na,vec2(-nb.g,nb.r),bl);
float e=ct.r+(m1-.5)*.3+(m3-.5)*.14,lit=smoothstep(.16,.36,e)*step(.04,ct.r)${sand?"*.0":""},dirt=smoothstep(.5,.78,e);
det=mix(det,texture2D(jc,ua).rgb,lit);nm=mix(nm,texture2D(jn,ua).rg*2.-1.,lit);
vec2 e1=vec2(2.2/${W.toFixed(1)},0.),e2=vec2(0.,2.2/${H.toFixed(1)});float gd=abs(texture2D(tCt,vUv+e1).g-ct.g)+abs(texture2D(tCt,vUv-e1).g-ct.g)+abs(texture2D(tCt,vUv+e2).g-ct.g)+abs(texture2D(tCt,vUv-e2).g-ct.g);
float fm=step(.02,ct.g)*(1.-smoothstep(.004,.03,gd))*(1.-smoothstep(.22,.5,ct.r)),fa=ct.g*3.14159,cf=cos(fa),sf=sin(fa);vec2 fr=vec2(cf*vG.x+sf*vG.y,-sf*vG.x+cf*vG.y)/24.,nf=texture2D(fn,fr).rg*2.-1.;det=mix(det,texture2D(fc,fr).rgb,fm);nm=mix(nm,vec2(cf*nf.x-sf*nf.y,sf*nf.x+cf*nf.y),fm);
float bh=smoothstep(.2,.5,ct.b);dirt=max(dirt,bh);det=mix(det,texture2D(dc,ua).rgb,dirt);nm=mix(nm,texture2D(dn,ua).rg*2.-1.,dirt);
float tn=0.,ur=0.;for(int i=0;i<24;i++){float q=step(distance(vG,uC[i].xy),abs(uC[i].z));if(uC[i].z>0.)tn=max(tn,q);else ur=max(ur,q);}
float pv=smoothstep(.34,.6,ct.b+(m1-.5)*.34+(m3-.5)*.12+(m2-.5)*.3)*step(.24,ct.b)*max(tn,ur*.75*smoothstep(.45,.6,m2*.6+m1*.4));float ug=ur*(1.-pv)*bh;det=mix(det,texture2D(bc,ua).rgb,ug);nm=mix(nm,texture2D(bn,ua).rg*2.-1.,ug);det=mix(det,texture2D(pc,vG/12.).rgb,pv);nm=mix(nm,texture2D(pn,vG/12.).rg*2.-1.,pv);
det*=2.;diffuseColor.rgb=mix(diffuseColor.rgb,uP,pv*.7*tn);diffuseColor.rgb*=det*sqrt(det)*(${sand?".70":".61"}+.22*m2+.12*(m4-.5));gN=nm*${sand?"1.25":"1.15"};}`).replace("#include <normal_fragment_maps>","normal=normalize((viewMatrix*vec4(gN.x,sqrt(max(.05,1.-dot(gN,gN))),gN.y,0.)).xyz);");};return m;};
 // a ground carries its map's size in its program: never hand it the program of another map
 const m1=sc_groundMat;sc_groundMat=function(a,b,th){const m=m1(a,b,th),k="gnd"+(SNW.on?"S":LND.on?"L":"P")+LND.kit(th)[0]+W+"x"+H+th;m.customProgramCacheKey=()=>k;m.userData.tx=b;return m;};
 const lc=(h,r,k=1)=>{const a=lin(h),b=lin(r);return[a.r/b.r*k,a.g/b.g*k,a.b/b.b*k];};
 const r0=sc_roads;sc_roads=function(T,M,cob){if(!LND.on)return r0(T,M,cob);const o={P:[],U:[],C:[],I:[]},gr=LND.kit(M.th)[1]==="rg",dk=lc(T.rd[1],"#8e7a5a",.72),jg=/^jungle/.test(M.th),mv=gr||jg?1:1.25;for(const R of M.rd||[]){const hw=R.w/2+2.6;sc_ribbon(sc_curve(R.p,3.5),hw,hw*2.4,.035,11,o,sc_wet);}
   if(!(G.ld))LND.scars(M,LND.t,dk.map(v=>v*mv),dk.map(v=>v*mv),jg?.3:.8,jg?.35:M.th==="rubble"?1.6:.75);LND.flat(o,LND.t.rdc,LND.t.rdn,1,-3,1.3,jg?lc(T.rd[1],"#baa278",.74).map((v,i)=>v*.62+[.36,.30,.24][i]*.38):lc(T.rd[1],gr?"#8e7a5a":"#baa278",.74));};
 // rock, sand hills and rubble: the theme's own colouring, with real grain and relief on it
 const k0=sc_rockMat;sc_rockMat=function(T,mode,HS,th){const m=k0(T,mode,HS,th);if(!LND.on)return m;const f0=m.onBeforeCompile,c=mode===1?LND.t.rc:mode===3?LND.t.dc:LND.t.bc,n=mode===1?LND.t.rn:mode===3?LND.t.dn:LND.t.bn;m.onBeforeCompile=s=>{f0(s);Object.assign(s.uniforms,{kc:{value:c},kn:{value:n}});
   s.fragmentShader="uniform sampler2D kc,kn;vec3 gW=vec3(0.);\n"+s.fragmentShader.replace("diffuseColor.rgb=col;}",`vec3 N_=normalize(vNo),w=pow(abs(N_),vec3(4.));w/=w.x+w.y+w.z;vec3 q=vWp/${mode===1?"17.":"24."};vec3 d_=(texture2D(kc,q.zy).rgb*w.x+texture2D(kc,q.xz).rgb*w.y+texture2D(kc,q.xy).rgb*w.z)*2.;vec2 a_=texture2D(kn,q.zy).rg*2.-1.,b_=texture2D(kn,q.xz).rg*2.-1.,e_=texture2D(kn,q.xy).rg*2.-1.;
diffuseColor.rgb=col*d_*sqrt(d_);gW=(vec3(0.,-a_.y,a_.x)*w.x+vec3(b_.x,0.,b_.y)*w.y+vec3(e_.x,-e_.y,0.)*w.z)*${mode===1?".85":".8"};}`).replace("#include <dithering_fragment>","#include <dithering_fragment>").replace(/(normal=bmp\([^;]*;\})/,"$1\nnormal=normalize(normal+(viewMatrix*vec4(gW,0.)).xyz);");};const k=m.customProgramCacheKey;m.customProgramCacheKey=()=>"ld"+k();return m;};
 const b0=sc_bld;sc_bld=function(k){const p="tw_"+LND.st+"_";if(!LND.on||!k.startsWith(p))return b0(k);const v=k.slice(p.length),n=v==="hall"?"H":(LND.st==="stalin"?{a0:"R0",a1:"R1",b0:"R3",b1:"R1",c0:"R2",c1:"R3",d0:"R1",d1:"R3",x0:"X0",x1:"X1"}:0)[v]||{a0:"R0",a1:"R1",b0:"R2",b1:"R3",c0:"R1",c1:"R0",d0:"R2",d1:"R0",x0:"X0",x1:"X1"}[v]||"R0";return{g:LND.tw[LND.st][n],m:LND.mw,n};};
 // trees and plants; logs, stumps and boulders stay as they are
 const p0=sc_place;sc_place=function(TR,o){if(!LND.on||o)return p0(TR,o);const Z={},B={},N=LND.n;for(const k in TR){const[kd,v]=k.split("#");if(!N[kd]){Z[k]=TR[k];continue;}for(const e of TR[k]){const n=kd+(N[kd]===1?0:hsh(e[0]*3|0,e[1]*5|0)*N[kd]|0);(B[n]=B[n]||[]).push(e);}}
   p0(Z);const q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3(),m=new THREE.Matrix4(),c=new THREE.Color(),big=SC.lite&&GFX.lv!=="high";
   for(const n in B){const g=LND.g[n],gl=LND.g[n+"L"]||g,kd=n.replace(/\d$/,""),cnt=B[n].length,ts=cnt<60?420:cnt<200?260:150,T={};for(const e of B[n]){const k=Math.floor(e[0]/ts)+"_"+Math.floor(e[1]/ts);(T[k]=T[k]||[]).push(e);}const lim=g.boundingSphere.radius*2+4;
     for(const t in T){const[i,j]=t.split("_").map(Number),ox=i*ts+ts/2,oy=j*ts+ts/2,mk=a=>{const x=new THREE.BufferGeometry();x.attributes=a.attributes;x.index=a.index;x.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,6,0),ts*.72+lim);return x;},b=mk(gl),a=big||gl===g?b:mk(g),me=new THREE.InstancedMesh(a,LND.mt,T[t].length);me.position.set(ox,0,oy);
       T[t].forEach((e,k)=>{q.setFromAxisAngle(YA,-e[2]);m.compose(p.set(e[0]-ox,(e[4]||0)-.05,e[1]-oy),q,s.set(e[3],e[3]*(e[8]||1),e[3]));me.setMatrixAt(k,m);me.setColorAt(k,c.setRGB(e[5]??1,e[6]??1,e[7]??1));});me.frustumCulled=true;me.castShadow=!SC_NOSH[kd]&&kd!=="stook";me.receiveShadow=true;me.customDepthMaterial=LND.dm;SCN.add(me);if(a!==b)LND.L.push([me,a,b]);}}};
 const G0=ground;ground=function(){G0();if(!LND.on)return;const E=Object.entries(LND.tw[LND.st]);SCN.traverse(o=>{if(!o.isInstancedMesh||o.material!==LND.mw)return;const e=E.find(q=>q[1].attributes===o.geometry.attributes),l=e&&LND.tw[LND.st][e[0]+"L"];if(!l)return;const b=new THREE.BufferGeometry();b.attributes=l.attributes;b.index=l.index;b.boundingSphere=o.geometry.boundingSphere;if(SC.lite&&GFX.lv!=="high")LND.L.push([o,o.geometry,b]);});};
 // the clumps of grass near the camera: the new blades
 const g0=sc_grass;sc_grass=function(T,a,b,th){const me=g0(T,a,b,th);if(!LND.on||!me)return me;const m=me.material,f=m.onBeforeCompile;SC.gu.uCell.value.z=0;m.map=LND.t.tr;m.alphaTest=.36;m.onBeforeCompile=s=>{f(s);const i=s.vertexShader.indexOf("vUv=(vec2(mod(cl"),j=s.vertexShader.indexOf(";",i);s.vertexShader=s.vertexShader.slice(0,i)+"vUv=vec2((3.02+uv.x*.96)/4.,.5*(1.-uv.y)+.004);"+s.vertexShader.slice(j+1).replace("vGc=","vGc=vec3("+(LND.kit(th)[0]==="gr"?"1.6,1.52,2.1":"2.1,1.75,3.0")+")*");};if(LND.kit(th)[0]!=="gr")SC.gu.uDen.value*=.6;m.customProgramCacheKey=()=>"ldG"+LND.kit(th)[0];return me;};
 const f0=sc_frame;sc_frame=function(dt){f0(dt);LND.frame();if(LND.on&&SC.grass&&VIEW>84)SC.grass.visible=false;};}
