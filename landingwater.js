// The sea of the beach landings: one sheet from the wet sand out past the edge of the map, drawn in one call.
// Depth colour over a sea bed worked out here (sand, weed, reef), swell and ripples with real normals, sky by Fresnel, sun glint from the scene's own sun,
// breakers that follow the curved shore line, swash that runs up the sand and slides back, wet sand behind it, foam round the obstacles.
// The shore distance comes from jg_seaD (jungledata.js), the same line the rules use (M.beach, ld_sh). Nothing here changes the rules: the ground stays flat.
// Hooks: jungle.js sc_water wrapper calls lw_sea instead of jg_sea in a landing; terrain.js leaves out its flat sea plane; ground() and drawWorld() are wrapped below.
const LW={on:0,U:null,mesh:null,mk:null,key:""};
// one sea for each regional set. deep/shal: the colour of deep water and of water over sand; turb: stirred surf; sky: zenith and horizon as the water mirrors them;
// abs: how fast red, green and blue are lost per metre; slope, dk: depth = slope*d*(1+d/dk); brk: width of the surf zone; surf, swash: strength of breakers and run-up in metres;
// rip: ripples; cap: white horses offshore; weed: dark patches on the bed; reef: a reef flat with the surf on its outer edge; per: seconds between waves
const LW_SET={
 at:{deep:"#3a5a60",shal:"#648a7a",turb:"#8a9c86",skz:"#8d9ea6",skh:"#c3cbc8",abs:[1.2,.85,.85],sand:.2,slope:.085,dk:70,brk:60,surf:1,swash:5.2,rip:1,cap:.25,weed:.22,reef:0,per:10},
 pa:{deep:"#15375c",shal:"#2cb8ac",turb:"#b4e6d4",skz:"#6fa6d8",skh:"#cfe4ee",abs:[.9,.13,.07],sand:.9,slope:.03,dk:400,brk:18,surf:.6,swash:2,rip:.7,cap:.1,weed:.9,reef:1,per:9},
 me:{deep:"#173f6a",shal:"#2a98b6",turb:"#a4d6da",skz:"#5f9ada",skh:"#cfe0ee",abs:[.55,.1,.05],sand:.8,slope:.1,dk:34,brk:15,surf:.4,swash:1.7,rip:.6,cap:.05,weed:.5,reef:0,per:7},
 su:{deep:"#35505a",shal:"#62887a",turb:"#8c9a80",skz:"#93a2ac",skh:"#c9cfd0",abs:[1.2,.8,.85],sand:.3,slope:.045,dk:90,brk:13,surf:.3,swash:1.2,rip:.8,cap:.06,weed:.2,reef:0,per:6},
 uk:{deep:"#44565c",shal:"#738a84",turb:"#9aa498",skz:"#8a9498",skh:"#c2c6c6",abs:[1.2,.9,.9],sand:.15,slope:.08,dk:70,brk:52,surf:.9,swash:4.4,rip:1.25,cap:.5,weed:.25,reef:0,per:9}};
// shore distance for the sheet: metres out from the still-water line (below 0 on the sand), carried on over the far side of the sea's centre line and past both ends of the map
// an island has sea on every side (M.sea: landing coast, far coast, right, left): the deepest of the four, each going on outward past its centre line
function lw_isle(M,x,y){let d=lw_D1(M,x,y);const yo=S=>{const P=S.p,X=clamp(x,P[0][0],P[P.length-1][0]);for(let i=1;i<P.length;i++)if(P[i][0]>=X)return P[i-1][1]+(P[i][1]-P[i-1][1])*(X-P[i-1][0])/((P[i][0]-P[i-1][0])||1);return P[P.length-1][1];},
  xo=S=>{const P=S.p,Y=clamp(y,P[0][1],P[P.length-1][1]);for(let i=1;i<P.length;i++)if(P[i][1]>=Y)return P[i-1][0]+(P[i][0]-P[i-1][0])*(Y-P[i-1][1])/((P[i][1]-P[i-1][1])||1);return P[P.length-1][0];};
  for(let k=1;k<M.sea.length;k++){const S=M.sea[k],R=S.w/2,P=S.p,flat=Math.abs(P[P.length-1][0]-P[0][0])>Math.abs(P[P.length-1][1]-P[0][1]);if(flat){const c=yo(S),low=c>H/2;d=Math.max(d,(low?y>c:y<c)?R+Math.abs(y-c):(x<P[0][0]||x>P[P.length-1][0])?R-Math.abs(y-c):jg_seaD({sea:[S]},x,y));}
    else{const c=xo(S),rt=c>W/2;d=Math.max(d,(rt?x>c:x<c)?R+Math.abs(x-c):(y<P[0][1]||y>P[P.length-1][1])?R-Math.abs(x-c):jg_seaD({sea:[S]},x,y));}}return d;}
const lw_isl=M=>!!(M.m2&&(M.sea.length>1||M.m2.wp));
function lw_D(M,x,y){if(M.m2&&M.m2.wp)return Math.max(M.sea.length?lw_D1(M,x,y):-1e3,m4_sdf(M,x,y));return lw_isl(M)?lw_isle(M,x,y):lw_D1(M,x,y);}
function lw_D1(M,x,y){x=clamp(x,-90,W+90);const S=M.sea[0],P=S.p,R=S.w/2;let a=P[0],b=P[P.length-1];for(let i=1;i<P.length;i++)if(P[i][0]>=x){a=P[i-1];b=P[i];break;}
  const yc=a[1]+(b[1]-a[1])*clamp((x-a[0])/((b[0]-a[0])||1),0,1),top=P[0][1]<H/2;if(top?y<yc:y>yc)return R+Math.abs(y-yc);return jg_seaD(lw_isl(M)?{sea:[S]}:M,x,y);}
const LW_N=`float lwh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float lwn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(lwh(i),lwh(i+vec2(1,0)),f.x),mix(lwh(i+vec2(0,1)),lwh(i+vec2(1,1)),f.x),f.y);}
float lwWarp(vec2 P,float D){return lwn(vec2(P.x*.013,D*.012+2.))*3.6+lwn(P*.055+1.7)*.8;}
`;
function lw_mat(T,st){const Q=LW_SET[st]||LW_SET.at,m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.2,metalness:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const top=LW.top?1:0,U=LW.U={uT:SC.t,uSg:{value:top?1:-1},cDeep:{value:lin(Q.deep).multiplyScalar(.42)},cShal:{value:lin(Q.shal).multiplyScalar(.42)},cTurb:{value:lin(Q.turb).multiplyScalar(.5)},cSand:{value:lin(T.sea[4]).lerp(lin(T.sea[3]),Q.sand).multiplyScalar(.58)},cWet:{value:lin(T.sea[4])},cReef:{value:lin(st==="pa"?"#3c4a2c":st==="me"?"#1f3a3c":"#3a4034")},
    cSkz:{value:lin(Q.skz)},cSkh:{value:lin(Q.skh)},uAbs:{value:new THREE.Vector3(...Q.abs)},uA:{value:new THREE.Vector4(Q.slope,Q.dk,Q.brk,Q.surf)},uB:{value:new THREE.Vector4(Q.swash,Q.rip,Q.cap,Q.weed)},uC:{value:new THREE.Vector4(Q.reef,6.2832/Q.per,LW.e0,0)},
    uM:{value:new THREE.Vector4(1/W,1/(LW.far-LW.e0),top,H)},tM:{value:LW.mk.tex},uZ:{value:1}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
   s.vertexShader="attribute float aD;varying float vD;varying vec3 vP;uniform float uT;uniform vec4 uC;\n"+LW_N+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
{float u=aD*.185+uT*uC.y+lwWarp(position.xz,aD),s=smoothstep(2.,26.,aD);transformed.y=.06+.12*s+.3*s*(/* stays under the deck boards of the landing craft */.3*cos(u)+.18*cos(position.x*.06+aD*.11+uT*.5));vD=aD;vP=transformed;}`);
   s.fragmentShader=`varying float vD;varying vec3 vP;uniform float uT,uSg,uZ;uniform vec3 cDeep,cShal,cTurb,cSand,cWet,cReef,cSkz,cSkh,uAbs;uniform vec4 uA,uB,uC,uM;uniform sampler2D tM;
`+LW_N+`vec3 lwd(vec2 x){vec2 i=floor(x),f=fract(x),u=f*f*(3.-2.*f),du=6.*f*(1.-f);float a=lwh(i),b=lwh(i+vec2(1,0)),c=lwh(i+vec2(0,1)),d=lwh(i+vec2(1,1)),k1=b-a,k2=c-a,k4=a-b-c+d;return vec3(a+k1*u.x+k2*u.y+k4*u.x*u.y,du*vec2(k1+k4*u.y,k2+k4*u.x));}
// foam lies in cells: the distance to the edge between the two nearest of a scatter of points that drift slowly
float lwv(vec2 x,float t){vec2 i=floor(x),f=fract(x);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec2 o=vec2(float(k),float(j)),h=i+o,r=o+.5+.42*sin(t+6.2832*vec2(lwh(h),lwh(h+17.3)))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
vec3 gN,gEm;float gRo;
vec4 lwSea(){vec2 P=vP.xz;float t=uT,D=vD,nA=lwn(P*.011+7.3),nB=lwn(P*.055+1.7),nC=lwn(P*.55+vec2(t*.07,-t*.05)),nG=lwn(P*1.9+vec2(t*.1,-t*.16*uSg));
 // the wave train that becomes the surf: crest lines at whole numbers of u, running to the shore
 float warp=lwn(vec2(P.x*.013,D*.012+2.))*3.6+nB*.8,u0=(t*uC.y+warp)/6.2832,u=u0+D*.02944+(nC-.5)*.012,wn=floor(u),f=u-wn,sf=min(1.,uA.w);
 float shf=smoothstep(-.5,2.5,D),ins=max(uA.z*1.1+12.,46.+64.*uC.x),fo=0.,bore=0.,tl=0.,zone=0.,lace=0.,e=D,up=0.,tau=0.,al;vec3 col;
 // depth, and where the reef ends
 float Dd=max(0.,D+(nB-.5)*5.*smoothstep(2.,24.,D)),dp=uA.x*Dd*(1.+Dd/uA.y)+.3*shf,Dr=60.+(nA-.5)*34.+(nB-.5)*8.,pe=1.;
 if(uC.x>.5){dp=mix(min(dp,.8+1.4*nB),3.+(D-Dr)*.4,smoothstep(Dr-3.,Dr+15.,D));pe=1.-smoothstep(Dr-12.,Dr+4.,D);}
 if(D<ins){
  // thin lines of foam in cells, and streaks drawn out behind a crest
  float nH=lwn(P*1.15+vec2(9.2-t*.06,3.1+t*.05)),lv=lwv(P*vec2(.34,.42)+vec2(t*.02,-t*.06*uSg)+nC*.6+nB*1.6+vec2(nH-.5,nG-.5)*vec2(1.0,.75),t*.35),str=lwn(vec2(P.x*.9,D*.1+t*.05))*.6+nG*.4;
  lace=(1.-smoothstep(.0,.13+.34*nB*nC,lv))*(.16+.62*smoothstep(.36,.74,nG*.55+nH*.45))*smoothstep(.42,.66,lwn(P*.17+vec2(nB*2.,-t*.05*uSg))*.72+nG*.3);
  // each wave breaks at its own distance and only along parts of its length; the bore fades and stands up again at the shore
  float g=lwn(vec2(P.x*.021+wn*13.7,wn*3.1)),Db=uA.z*(.3+.95*g),inb=1.-smoothstep(Db*.82-2.,Db,D),seg=smoothstep(.28,.5,lwn(vec2(P.x*.045+wn*5.3,wn*1.7+D*.012)));
  bore=inb*seg*(.45+.55*smoothstep(Db*.2,Db*.7,D)+.55*(1.-smoothstep(2.,9.,D)));tl=1.-smoothstep(0.,.045+.13*inb,f);
  float bw=smoothstep(.12,.6,bore),roll=((1.-smoothstep(.5,1.,f/((.01+.045*bw)*(.45+1.1*nG))))+smoothstep(.992,1.,f))*bw*smoothstep(.4,.75,bw+(nG-.5)*.7);
  fo=uA.w*shf*bore*max(roll,tl*smoothstep(1.15-tl*.75,1.4-tl*.6,str+tl*.45));zone=(1.-smoothstep(uA.z*.45,uA.z*1.05,D))*shf;
  fo=max(fo,zone*sf*lace*(.06+.5*inb*seg*(1.-smoothstep(.08,.7,f)))*smoothstep(.3,.6,lwn(vec2(P.x*.05+3.,D*.09+t*.06))));
  // the surf stands on the outer edge of the reef
  if(uC.x>.5){float rc=(1.-smoothstep(0.,5.,abs(D-Dr+1.5)))*smoothstep(.35,.7,str+.3*cos(u*6.2832)),rb=(1.-smoothstep(0.,13.,Dr-D))*smoothstep(-1.,3.,Dr-D);fo=max(fo,max(rc*.95,rb*lace*.55));}
  // the swash: this wave's run up the sand, and the film that slides back
  float m=floor(u0),gs=lwn(vec2(P.x*.021+m*13.7,m*3.1));tau=u0-m;up=smoothstep(0.,.2,tau)*(1.-smoothstep(.28,.94,tau));
  if(D<uB.x*1.4+4.)e=D+uB.x*(.3+.95*gs)*up+.3+(lwn(vec2(P.x*.31+m*7.3,m))-.5)*1.7*up+(lwn(P*1.3)-.5)*.5;
  // what stands in the water: white water round every obstacle and reef head, more as a crest goes past
  vec2 mu=vec2(P.x*uM.x,((uM.z>.5?P.y:uM.w-P.y)-uC.z)*uM.y);vec4 mk=texture2D(tM,mu);float ps=.45+.55*(1.-smoothstep(0.,.5,f));
  fo=max(fo,mk.r*(.3+.7*sf)*(.5+ps*.5)*max(lace,smoothstep(.5,.8,nG)*.75)*shf);fo=max(fo,smoothstep(.4,.8,mk.g*(.4+.8*nG)*(.6+ps))*.85);}
 // white horses offshore: short flecks on the crests
 if(D>ins-10.){float th=1.-uB.z*.36,cr=lwn(vec2(P.x*.15+wn*9.1,wn*2.3+t*.06)),cq=smoothstep(th,th+.07,cr);fo=max(fo,(1.-smoothstep(.3,1.,min(f,1.-f)/(.012+.06*cq*(.3+nG))))*cq*smoothstep(.3,.55,nG+nC*.4)*smoothstep(ins-10.,ins+30.,D)*.85);}
 // the bed, where it can be seen, and the colour the water gives it
 vec3 tr=exp(-uAbs*dp),sc=mix(cShal,cDeep,1.-exp(-dp*.2));col=sc*(1.-tr);
 if(tr.b>.01){vec3 bed=cSand*(.7+.3*nB)*(.93+.14*lwn(P*vec2(.35,1.4)));float cp=smoothstep(.5,.62,lwn(P*.1+nA*3.)*.7+nB*.2+nC*.14)*smoothstep(9.,22.,D)*pe;col+=mix(bed,cReef*(.5+nC),cp*uB.w*(.75+.25*nG))*tr;}
 col*=.9+.2*nA;col=mix(col,cTurb,zone*sf*.22*(.4+.6*nB)*(1.-.6*uC.x));col*=1.-.3*bore*sf*smoothstep(.84,.99,f);col=mix(col,cTurb,.35*tl*bore*sf);
 // normals: the swell, a second train across it, and two sizes of ripple
 float a1=.3*(1.+.9*bore),s1=-a1*.185*sin(u*6.2832),p2=P.x*.06+D*.11+t*.5+nA*4.,s2=-.18*sin(p2),thin=smoothstep(0.,6.,D);
 vec3 r1=lwd(P*.33+vec2(t*.16,-t*.3*uSg));vec2 q=vec2(P.x*.8+P.y*.6,P.y*.8-P.x*.6)*1.25+vec2(-t*.5,t*.35);vec3 r2=lwd(q);
 vec2 sl=vec2(s2*.06,-uSg*(s1+s2*.11))*thin+(r1.yz*.16+vec2(.8*r2.y-.6*r2.z,.6*r2.y+.8*r2.z)*.13*uZ)*uB.y*(.35+.65*thin);
 if(e>0.){float sw=1.-smoothstep(0.,1.5,D),rim=(1.-smoothstep(0.,.16+.55*up*(.4+nG),e))*(.3+.7*(1.-smoothstep(.15,.55,tau)));
   fo=max(fo,sw*max(rim,lace*(1.-smoothstep(.08,.6,tau))*smoothstep(0.,.4,e)));
   al=smoothstep(0.,.7,e)*mix(.5,1.,smoothstep(-.6,2.6,D));col=mix(cWet*.6,col,smoothstep(-1.,2.,D));gRo=.16;}
 else{float wet=1.-smoothstep(uB.x*.72+.4,uB.x*1.25+1.2+nB*1.4,-D);col=cWet*.4;al=.66*wet*(1.-.35*smoothstep(.5,1.,-e/(uB.x+1.)));gRo=.3;sl*=.15;fo=0.;}
 fo=clamp(fo,0.,1.);col=mix(col,vec3(.9,.93,.92),fo);al=max(al,fo*.96);gRo=mix(gRo,1.,fo);
 gN=normalize(vec3(-sl.x,1.,-sl.y));vec3 V=normalize(cameraPosition-vP),Rf=reflect(-V,gN);float fr=.02+.98*pow(1.-max(dot(gN,V),0.),5.);
 gEm=mix(cSkh,cSkz,smoothstep(0.,.75,Rf.y))*fr*1.5*(1.-fo);return vec4(col,al);}
`+s.fragmentShader.replace("#include <color_fragment>","diffuseColor=lwSea();if(diffuseColor.a<.004)discard;").replace("#include <roughnessmap_fragment>","float roughnessFactor=gRo;")
    .replace("#include <normal_fragment_maps>","normal=normalize((viewMatrix*vec4(gN,0.)).xyz);").replace("#include <emissivemap_fragment>","totalEmissiveRadiance+=gEm;");};
  return m;}
// the foam mask: a small picture of the shallows, red where an obstacle stands in the water, green round the reef heads. Redrawn only when an obstacle goes
function lw_mask(){const L=G.ld,k=LW.mk,g=k.g,w=k.cv.width,h=k.cv.height,kx=w/W,ky=h/(LW.far-LW.e0),E=y=>(LW.top?y:H-y)-LW.e0;g.globalCompositeOperation="source-over";g.fillStyle="#000";g.fillRect(0,0,w,h);g.globalCompositeOperation="lighter";
  // a soft patch, drawn out towards the shore where the wash runs past
  const blot=(x,y,r,col,len)=>{const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,"rgba("+col+",1)");q.addColorStop(.5,"rgba("+col+",.8)");q.addColorStop(1,"rgba("+col+",0)");g.save();g.translate(x*kx,(E(y)+len*.5)*ky);g.scale(kx,ky*(1+len/r));g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,6.3);g.fill();g.restore();};
  for(const o of L.obs){if(o.hp<=0)continue;const d=ld_depth(o.x,o.y);if(d>1)continue;if(o.k==="wire"){const n=Math.max(1,Math.round((o.l||8)/3));for(let i=0;i<n;i++)blot(o.x+(i-(n-1)/2)*3,o.y,1.3,"255,0,0",.6);}else blot(o.x,o.y,o.k==="wobs"?2.1:1.8,"255,0,0",1.6);}
  for(const q of LW.reef)blot(q[0],q[1],3.6*q[2],"0,255,0",1);k.tex.needsUpdate=true;}
// called from the sc_water wrapper in jungle.js in place of jg_sea. Returns true when it has laid the sea
function lw_sea(T,M){LW.on=0;LW.mesh=null;if(!(G&&G.ld)||!T.sea||!(M.sea||[]).length||!(M.beach||[]).length||typeof jg_seaD!=="function")return false;
  const L=G.ld,top=LW.top=M.beach[0][1]<H/2,sg=top?1:-1,ys=M.beach.map(b=>b[1]),st=L.set,Q=LW_SET[st]||LW_SET.at,far=LW.far=(top?Math.max(...ys):H-Math.min(...ys))+24,e0=LW.e0=(top?Math.min(...ys):H-Math.max(...ys))-80,q=8,XS=[-1700,-900,-450,-220,-90,-40],YS=[-1700,-900,-450,-220,-110,-56,-24,-q];
  for(let x=0;x<W-.1;x+=q)XS.push(x);XS.push(W,W+40,W+90,W+220,W+450,W+900,W+1700);for(let y=0;y<=(lw_isl(M)?H-1:far+q);y+=q)YS.push(y);if(lw_isl(M))YS.push(H,H+40,H+90,H+220,H+450,H+900,H+1700);
  const P=[],A=[],I=[],nx=XS.length,ny=YS.length,cut=-(Q.swash*1.3+5);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=XS[i],e=YS[j],y=top?e:H-e;P.push(x,0,y);A.push(lw_D(M,x,y));}
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,e=c+1;if(Math.max(A[a],A[b],A[c],A[e])<cut)continue;top?I.push(a,c,b,b,c,e):I.push(a,b,c,b,e,c);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(new Float32Array(P.length).map((v,i)=>i%3===1?1:0),3));g.setAttribute("aD",new THREE.Float32BufferAttribute(A,1));g.setIndex(I);
  const cv=sc_cv(2048,256),tex=new THREE.CanvasTexture(cv);tex.flipY=false;tex.generateMipmaps=false;tex.minFilter=tex.magFilter=THREE.LinearFilter;LW.mk={cv,g:cv.getContext("2d"),tex};LW.key="";
  // the reef heads landingfx.js will stand in the gaps: the same numbers, so the foam lies round them
  LW.reef=[];{const r=rng(977+L.beaches.length);for(const gp of L.gaps){if(gp.k==="reef")for(let x=gp.x0;x<=gp.x1;x+=13+r()*9){const p=ld_in(clamp(x,2,W-2),-(10+r()*34));r();LW.reef.push([p.x,p.y,.8+r()*.7]);}}}
  const me=LW.mesh=new THREE.Mesh(g,lw_mat(T,st));me.frustumCulled=false;me.renderOrder=-1;me.receiveShadow=true;SCN.add(me);
  // the beach carries on past both ends of the map, under the same water
  if(!lw_isl(M))for(const x0 of[0,W]){const s=jg_shore(M,x0),d=s[1]+8,p=new THREE.Mesh(new THREE.PlaneGeometry(1700,d),new THREE.MeshStandardMaterial({color:lin(T.sea[3]),roughness:1}));p.rotation.x=-Math.PI/2;p.position.set(x0?W+850:-850,-.12,s[0]+sg*(d/2-5));p.receiveShadow=true;SCN.add(p);}
  LW.on=1;return true;}
// the fog of war sheet reaches as far as the sea does, so its shading has no edge at the end of the map
function lw_fog(){const f=RN.fog,fm=f&&SCN.children.find(o=>o.isMesh&&o.material&&o.material.map===f.tex);if(!fm)return;const E=1700,g=new THREE.PlaneGeometry(W+2*E,H+2*E),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-.5)*(W+2*E)/W+.5,(uv.getY(i)-.5)*(H+2*E)/H+.5);fm.geometry.dispose();fm.geometry=g;}
{const g0=ground;ground=function(){LW.on=0;LW.mesh=null;const r=g0();if(LW.on&&G&&G.ld){try{lw_fog();}catch(e){console.error("landing water",e);}}return r;};}
{const d0=drawWorld;drawWorld=function(dt){if(LW.on&&G&&G.ld&&LW.mesh&&LW.mesh.parent===SCN){const L=G.ld,key=L.obs.length+"_"+L.oid+"_"+L.obs.reduce((t,o)=>t+(o.hp>0?1:0),0);if(key!==LW.key){LW.key=key;try{lw_mask();}catch(e){console.error("landing water",e);}}LW.U.uZ.value=clamp(1.5-ZM*.5,.3,1);}return d0(dt);};}
