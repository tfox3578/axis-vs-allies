// Ship damage on screen. Reads ship.dm (shipdamage.js) and changes nothing in it. Load after navalfx.js, ships.js and shipdamage.js.
// The damaged ship is her OWN model: holes are cut by the paint shader where the hits landed (ragged edge, scorch that runs up from the hole, a dark
// compartment behind every hole with torn plates round the rim), plates near a hit are crumpled and masts, funnels and upperworks lean over
// (both in the vertex shader, so no geometry is rebuilt and nothing is stored per ship but a few numbers). Worked out once when the damage changes.
// navalfx.js calls: sdfx_ship (every ship, every frame: look, list, sinking), sdfx_aaPose (wrecked light mounts), sdfx_event, sdfx_frame, sdfx_clear.
// Other drawing code (the sea maps) can call sdfx_ship(view, ship, shipObj group, dt, hi) itself: view = any object kept per ship ({sc: draw scale, d: camera distance}).
// Sailors, wreckage and thrown parts live in two instanced meshes and a short list here, never in the game state.
const SDFX={on:1,cls:{},geo:{},mat:{},men:[],deb:[],fly:[],after:[],maxMen:110,maxDeb:150,crew:{battleship:14,carrier:14,cruiser:10,destroyer:7,landing:6}};
const sdfx_h=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233+1.7)*43758.5453;return v-Math.floor(v);},sdfx_ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},sdfx_cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// ---------- what a ship class looks like from above and from the side (read off the model once) ----------
// top: height of the highest deck or roof over each 3 x 1.5 m cell, hb: half breadth of the hull at each height, dk: weather deck height along the ship, tall: masts, funnels and towers
function sdfx_cls(k){let C=SDFX.cls[k];if(C)return C;const d=sh_def(k,0),o=d.hull.o,L=d.len,Bm=d.beam,cx=/landing$/.test(k)/* landing: nation craft */?.8:3,cz=/landing$/.test(k)/* landing: nation craft */?.5:1.5,nx=Math.ceil(L/cx)+2,nz=Math.ceil(Bm/cz)+2,ny=14,x0=-L/2-cx,z0=-Bm/2-cz,top=new Float32Array(nx*nz),tall=new Float32Array(nx*nz),hb=new Float32Array(nx*ny),dk=new Float32Array(nx);
  const xi=x=>Math.max(0,Math.min(nx-1,Math.floor((x-x0)/cx))),zi=z=>Math.max(0,Math.min(nz-1,Math.floor((z-z0)/cz)));
  for(let i=0;i+23<o.length;i+=24){const ax=o[i],ay=o[i+1],az=o[i+2],bx=o[i+8],by=o[i+9],bz=o[i+10],ex=o[i+16],ey=o[i+17],ez=o[i+18];
    for(let j=0;j<3;j++){const x=o[i+j*8],y=o[i+j*8+1],z=o[i+j*8+2],a=xi(x)*nz+zi(z);if(y>tall[a])tall[a]=y;if(y>-1&&y<ny*1.5-1){const b=xi(x)*ny+Math.floor((y+1)/1.5);if(Math.abs(z)>hb[b])hb[b]=Math.abs(z);}}
    const ux=bx-ax,uy=by-ay,uz=bz-az,vx=ex-ax,vy=ey-ay,vz=ez-az,n1=uy*vz-uz*vy,n2=uz*vx-ux*vz,n3=ux*vy-uy*vx,ar=Math.hypot(n1,n2,n3);
    const lg=Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz),Math.hypot(ex-bx,ey-by,ez-bz));if(ar>(/landing$/.test(k)/* landing: nation craft */?.3:3)&&ar/lg>(/landing$/.test(k)?.1:.5)/* wires and rails are no deck */&&Math.abs(n2)>ar*.7){const y=Math.max(ay,by,ey);for(let p=xi(Math.min(ax,bx,ex)+cx*.45);p<=xi(Math.max(ax,bx,ex)-cx*.45);p++)for(let q=zi(Math.min(az,bz,ez)+cz*.45);q<=zi(Math.max(az,bz,ez)-cz*.45);q++)if(y>top[p*nz+q])top[p*nz+q]=y;}}
  for(let p=0;p<nx;p++){let last=0;for(let j=0;j<ny;j++){if(hb[p*ny+j]>0)last=hb[p*ny+j];else hb[p*ny+j]=last;}for(let j=ny-2;j>=0;j--)if(!hb[p*ny+j])hb[p*ny+j]=hb[p*ny+j+1];
    let lo=1e9;for(let q=0;q<nz;q++){const v=top[p*nz+q];if(v>.3&&v<lo)lo=v;}dk[p]=lo<1e9?lo:0;}
  for(let p=1;p<nx;p++)if(!dk[p])dk[p]=dk[p-1];for(let p=nx-2;p>=0;p--)if(!dk[p])dk[p]=dk[p+1];
  const T=[];for(let p=0;p<nx;p++)for(let q=0;q<nz;q++){const y=tall[p*nz+q];if(y-dk[p]>7)T.push({x:x0+(p+.5)*cx,z:z0+(q+.5)*cz,y,b:dk[p]});}T.sort((a,b)=>b.y-a.y);const tl=[];for(const t of T){if(tl.length>=7)break;if(!tl.some(q=>Math.hypot(q.x-t.x,q.z-t.z)<11))tl.push(t);}
  return SDFX.cls[k]=C={k,L,B:Bm,H:d.height,dr:d.draught||3,nx,nz,ny,x0,z0,cx,cz,top,hb,dk,tall:tl,xi,zi,deck:(NV.mounts[k]||NV.mounts[d.cls]/* nation look */).deck||null};}
const sdfx_top=(C,x,z)=>{const p=C.xi(x);return C.top[p*C.nz+C.zi(z)]||C.dk[p];},sdfx_hb=(C,x,y)=>C.hb[C.xi(x)*C.ny+Math.max(0,Math.min(C.ny-1,Math.floor((y+1)/1.5)))]||C.B*.4;
// a dark body a little smaller than the hull, its top some metres under the deck
function sdfx_inner(C){const id="in"+C.k;if(SDFX.geo[id])return SDFX.geo[id];const P=[],I=[],n=12;for(let i=0;i<=n;i++){const x=(-.44+.88*i/n)*C.L,dk=C.dk[C.xi(x)],y=Math.max(.6,Math.min(dk-2.6,dk*.5)),w=Math.max(.2,sdfx_hb(C,x,y)*.9-.5),w0=Math.max(.2,sdfx_hb(C,x,0)*.86-.5),b=-C.dr*.5;P.push(x,y,-w, x,y,w, x,b,w0, x,b,-w0);if(i<n){const a=i*4;for(const[p,q]of[[0,1],[1,2],[2,3],[3,0]])I.push(a+p,a+q,a+q+4,a+p,a+q+4,a+p+4,a+q,a+p,a+q+4,a+q+4,a+p,a+p+4);}}
  I.push(0,2,1,0,3,2,0,1,2,0,2,3);const e=n*4;I.push(e,e+1,e+2,e,e+2,e+3,e,e+2,e+1,e,e+3,e+2);const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setIndex(I);return SDFX.geo[id]=g;}
// where a recorded hit [lx,lz,weapon,..] shows on the model: [x,y,z,radius, outward direction]
function sdfx_place(C,h,i){const wk=h[2],a=sdfx_h(h[0]*.37+i,h[1]*.61),b=sdfx_h(h[1]*.29+i*3,h[0]*.53),r=(SD.hole[wk]||1.5)*(1.15+.4*a)*(C.B<14?.75:1),x=sdfx_cl(h[0],-C.L*.47,C.L*.47),sg=h[1]>=0?1:-1,p=C.xi(x),dk=C.dk[p];
  if(wk==="torp"){return[x,-.9,sg*sdfx_hb(C,x,0)*.97,r,0,0,sg];}
  const hw=sdfx_hb(C,x,Math.max(1,dk-1));
  if(wk!=="bomb"&&wk!=="stick"&&(Math.abs(h[1])>hw*.62||a<.3)){const top=Math.min(dk,12)-r-.6,y=top>1.6?1.6+b*(top-1.6):Math.max(.8,dk*.45);return[x,y,sg*sdfx_hb(C,x,y)*.97,r,0,0,sg];}
  const z=sdfx_cl(h[1],-Math.max(.5,hw-r-.8),Math.max(.5,hw-r-.8)),top=sdfx_top(C,x,z),hi=top-dk>2.5&&!(C.deck&&Math.abs(top-C.deck.y)<1.2); /* on the upperworks: a smaller, shallow hole, so that nothing pokes out of a narrow tower */ return[x,top,z,hi?Math.min(r,2.5):r,0,1,0,0,hi?.38:1];}
// ---------- the paint shader with damage ----------
const SDFX_VS=`uniform vec4 sdH[12];uniform vec4 sdZ[4];uniform vec4 sdD[4];varying float vB;
vec3 sdJ(vec3 p){p=floor(p*4.+.5);return fract(sin(vec3(dot(p,vec3(12.9898,78.233,37.719)),dot(p,vec3(39.346,11.135,83.155)),dot(p,vec3(73.156,52.235,9.151))))*43758.5453)-.5;}
`,SDFX_VB=`vB=0.;{vec3 jt=sdJ(position);
for(int i=0;i<12;i++){vec4 H=sdH[i];if(H.w>0.){float q=length(position-H.xyz)/H.w,w=1.-smoothstep(.9,2.4,q);if(w>0.){transformed+=jt*w*H.w*.36;vB=max(vB,w);}}}
for(int i=0;i<4;i++){vec4 Z=sdZ[i];if(Z.w>0.){float h=position.y-Z.y,w=(1.-smoothstep(.5,1.,length(position.xz-Z.xz)/Z.w))*step(0.,h);if(w>0.){vec4 D=sdD[i];transformed.xz+=D.xy*h*w;transformed.y-=h*D.z*w;transformed+=jt*w*min(1.6,h*.3);vB=max(vB,w);}}}}`,
SDFX_FS=`uniform vec4 sdH[12];uniform vec4 sdG;uniform vec4 sdC;varying float vB;
`,SDFX_FB=`{float nA=n3(vP*.9+2.),nB=n3(vP*3.7+5.),rg=(nA-.5)*.9+(nB-.5)*.45,sc=0.;
if(sdC.y!=0.){float cx=(vP.x-sdC.x+(n3(vec3(vP.y*.2,vP.z*.2,3.))-.5)*sdC.z+(nB-.5)*1.6)*sdC.y;if(cx<0.)discard;sc=max(sc,1.-smoothstep(0.,9.,cx+nA*3.));}
for(int i=0;i<12;i++){vec4 H=sdH[i];if(H.w>0.){vec3 d=vP-H.xyz;float q=length(d)/H.w+rg*.42;if(q<1.){if(sdG.z<.5)discard;sc=1.;}
 if(d.y>0.)d.y*=.33;sc=max(sc,1.-smoothstep(.95,3.6,length(d)/H.w+rg*1.1));}}
float so=sdG.x*smoothstep(.2,.7,n3(vP*.11+7.)*.75+nA*.35+sdG.x*.25);sc=max(sc*.96,so*.8);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.014,.013)+.022*nB,sc);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.045,.02),smoothstep(.25,.6,sc)*(1.-smoothstep(.6,.9,sc))*.35*nB);sRo=mix(sRo,.96,sc);}`,
SDFX_FN=`if(vB>.02){vec3 sdn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=normalize(mix(normal,sdn,clamp(vB*1.6,0.,1.)));}
`,SDFX_FE=`if(!gl_FrontFacing)gl_FragColor.rgb=vec3(.004,.004,.004);
`;
function sdfx_uni(){const V=n=>({value:Array.from({length:n},()=>new THREE.Vector4())});return{sdH:V(12),sdZ:V(4),sdD:V(4),sdG:{value:new THREE.Vector4()},sdC:{value:new THREE.Vector4()}};}
// a copy of a ship material (sh_mat) that also shows damage. U: the uniform objects, shared by every mesh of one ship
function sdfx_mat(base,U,two){const m=base.clone();m.extensions=base.extensions;if(two)m.side=THREE.DoubleSide;
  m.onBeforeCompile=s=>{if(base.onBeforeCompile)base.onBeforeCompile(s);Object.assign(s.uniforms,U);
    s.vertexShader=SDFX_VS+s.vertexShader.replace("vP=position;vO=normal;vF=aF;","vP=position;vO=normal;vF=aF;"+SDFX_VB);
    s.fragmentShader=SDFX_FS+s.fragmentShader.replace("diffuseColor.rgb=col;}","diffuseColor.rgb=col;}"+SDFX_FB).replace("#include <normal_fragment_begin>","#include <normal_fragment_begin>\n"+SDFX_FN).replace("#include <tonemapping_fragment>",SDFX_FE+"#include <tonemapping_fragment>");};
  const bk=base.customProgramCacheKey?base.customProgramCacheKey():"";m.customProgramCacheKey=()=>bk+"|sd";return m;}
// ---------- small shapes built once ----------
class SdGeo{constructor(){this.P=[];this.C=[];}
  tri(a,b,c,col,two){this.P.push(...a,...b,...c);for(let i=0;i<3;i++)this.C.push(...col);if(two){this.P.push(...a,...c,...b);for(let i=0;i<3;i++)this.C.push(col[0]*.6,col[1]*.6,col[2]*.6);}}
  add(g,M,col){const q=g.index?g.toNonIndexed():g,p=q.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(M)v.applyMatrix4(M);this.P.push(v.x,v.y,v.z);this.C.push(...col);}}
  box(sx,sy,sz,x,y,z,col,rx=0,ry=0,rz=0){this.add(new THREE.BoxGeometry(sx,sy,sz),new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z),col);}
  build(){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(this.P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(this.C,3));g.computeVertexNormals();g.computeBoundingSphere();return g;}}
const SDFX_CH=[.02,.018,.016],SDFX_ST=[.075,.07,.066],SDFX_RU=[.1,.046,.024];
// what is put on every hole (radius 1, outward = +y): a dark bowl behind it with a few frames and pipes, and torn plates standing round the rim. v: 0 plates bent outward, 1 plates driven in
function sdfx_dressGeo(v=0){const id="dress"+v;if(SDFX.geo[id])return SDFX.geo[id];const k=new SdGeo(),R=1.36,ns=10,nr=3,pt=(i,j)=>{const a=i/ns*6.2832,e=j/nr*1.5708;return[Math.cos(a)*Math.cos(e)*R,-Math.sin(e)*R*.85-.02,Math.sin(a)*Math.cos(e)*R];};
  for(let i=0;i<ns;i++)for(let j=0;j<nr;j++){const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1),sh=.35+.65*sdfx_h(i,j),col=[.012*sh,.011*sh,.01*sh];k.tri(a,c,b,col);if(j<nr-1)k.tri(a,d,c,col);}
  for(let i=0;i<4;i++){const h=sdfx_h(i,v+3),h2=sdfx_h(i,v+9);k.box(2.2,.09,.12,(h-.5)*.5,-.3-.5*h2,(h2-.5)*.9,i%2?SDFX_RU:SDFX_ST,h*.5,h2*3,(h-.5)*.7);}
  const np=8;for(let i=0;i<np;i++){const h=sdfx_h(i,v*7+1),h2=sdfx_h(i,v*7+5),a0=(i+.08)/np*6.2832,a1=(i+.5+.4*h)/np*6.2832,am=(a0+a1)/2,r0=1.22,len=.3+.5*h2,up=v===2?.55+.75*h:v?-(.2+.4*h):(.1+.36*h),rt=r0-len*(v===1?.9:.7*(1-h*.6))+(v===2?.35*h2:0);
    k.tri([Math.cos(a0)*r0,.04,Math.sin(a0)*r0],[Math.cos(a1)*r0,.04,Math.sin(a1)*r0],[Math.cos(am)*rt,up,Math.sin(am)*rt],v===2?(h2<.6?[.13,.09,.05]:[.05,.04,.03]):h2<.6?[.13,.125,.12]:SDFX_ST,1);}
  return SDFX.geo[id]=k.build();}
// a heap of twisted metal where a light mount stood
function sdfx_scrapGeo(){if(SDFX.geo.scrap)return SDFX.geo.scrap;const k=new SdGeo();for(let i=0;i<6;i++){const h=sdfx_h(i,31),h2=sdfx_h(i,47);k.box(.5+.9*h,.05,.25+.5*h2,(h-.5)*1.1,.15+.35*h2,(h2-.5)*1.1,i%3?SDFX_CH:SDFX_ST,h*2.5-1,h2*6,h*1.6-.8);}k.box(.08,.08,1.6,.1,.5,0,SDFX_CH,.5,.7,.2);k.box(.07,.07,1.3,-.2,.35,.2,SDFX_ST,-.4,2.1,.3);return SDFX.geo.scrap=k.build();}
// a sailor: standing figure with his arms up; in the water only head, shoulders and arms show
function sdfx_manGeo(){if(SDFX.geo.man)return SDFX.geo.man;const k=new SdGeo(),sk=[.52,.3,.2],sh=[.42,.47,.5],tr=[.03,.045,.09],ha=[.04,.03,.025],vest=[.5,.33,.1];
  k.box(.2,.82,.3,0,.41,0,tr);k.box(.24,.58,.38,0,1.1,0,sh);k.box(.27,.34,.42,0,1.16,0,vest);k.box(.19,.22,.19,.01,1.52,0,sk);k.box(.2,.07,.2,0,1.65,0,ha);k.box(.09,.5,.09,.1,1.55,.26,sh,0,0,-.5);k.box(.09,.5,.09,.12,1.5,-.27,sh,.3,0,-.9);return SDFX.geo.man=k.build();}
const sdfx_lam=()=>SDFX.mat.dress||(SDFX.mat.dress=new THREE.MeshLambertMaterial({vertexColors:true}));
// the two pools: men in the water and floating or flying wreckage
function sdfx_pools(){if(SDFX.menM||!NFX.root)return!!SDFX.menM;const mk=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.count=0;o.castShadow=false;NFX.root.add(o);return o;};
  SDFX.menM=mk(sdfx_manGeo(),sdfx_lam(),SDFX.maxMen);const d=SDFX.debM=mk(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:"#ffffff"}),SDFX.maxDeb),c=new THREE.Color(.1,.1,.1);d.count=SDFX.maxDeb;for(let i=0;i<SDFX.maxDeb;i++)d.setColorAt(i,c);d.count=0;return true;}
// a man: thrown or jumping from x,y,z with a velocity, then in the water for `life` seconds, then gone. sc = draw scale
function sdfx_man(x,y,z,vx,vy,vz,sc,life,tum=0){if(SDFX.men.length>=SDFX.maxMen||!sdfx_pools())return;if(sc<.9)sc*=1.6;SDFX.men.push({x,y,z,vx,vy,vz,sc,life,tum,st:0,t:0,a:Math.random()*6.28,ph:Math.random()*6.28,ra:0});}
// wreckage: a box sx,sy,sz in colour col, thrown with a velocity; it floats (fl=1) for `life` seconds or sinks at once
function sdfx_debris(x,y,z,vx,vy,vz,sx,sy,sz,col,life,fl=1){if(!sdfx_pools())return;if(SDFX.deb.length>=SDFX.maxDeb)SDFX.deb.shift();SDFX.deb.push({x,y,z,vx,vy,vz,sx,sy,sz,col,life,fl,st:0,t:0,rx:Math.random()*6,ry:Math.random()*6,rz:Math.random()*6,w:(Math.random()-.5)*9,ph:Math.random()*6});}
// a small splash: a man or a piece of wreckage falling in
function sdfx_plop(x,z,k){const S=NFX.S;for(let i=0;i<3;i++)S.add(x+nvfx_r(-.2,.2)*k,.15,z+nvfx_r(-.2,.2)*k,nvfx_r(-.5,.5)*k,nvfx_r(1.5,3.2)*k,nvfx_r(-.5,.5)*k,.7*k,.9*k,nvfx_r(.5,.9),.93,.96,.97,.7,.5,7*k);S.add(x,.08,z,0,0,0,.9*k,1.6*k,nvfx_r(1,1.6),.9,.95,.96,.4,1);}
function sdfx_clear(){SDFX.men.length=SDFX.deb.length=SDFX.fly.length=SDFX.after.length=0;if(SDFX.menM){SDFX.menM.count=0;SDFX.debM.count=0;}}
function sdfx_frame(dt,cam){if(!SDFX.menM&&!SDFX.after.length)return;const S=NFX.S,M=nvfx_M,E=nvfx_E,Q=nvfx_Q,V=nvfx_V,W=NFX.wind;let n=0;
  if(SDFX.menM){const im=SDFX.menM;SDFX.men=SDFX.men.filter(m=>{m.t+=dt;let y,sc=m.sc,rx=0,rz=0;
      if(m.st===0){m.vy-=11*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;m.ra+=m.tum*dt;rz=m.ra;y=m.y;if(m.y<=-.6*sc&&m.vy<0){m.st=1;m.t=0;if(S)sdfx_plop(m.x,m.z,sc/.36);m.vx*=.15;m.vz*=.15;}}
      else if(m.st===1){m.x+=(m.vx+W[0]*.04)*dt;m.z+=(m.vz+W[1]*.04)*dt;m.a+=Math.sin(m.t*.7+m.ph)*dt*.5;y=(-1.05+Math.sin(m.t*2.1+m.ph)*.07-Math.max(0,.5-m.t)*.9)*sc;rx=Math.sin(m.t*3.3+m.ph)*.16;rz=.12+Math.sin(m.t*2.6+m.ph)*.1;if(m.t>m.life){m.st=2;m.t=0;}}
      else{y=(-1.05-m.t*.5)*sc;sc*=Math.max(.01,1-m.t/1.8);if(m.t>1.8)return false;}
      E.set(rx,m.a,rz);Q.setFromEuler(E);V.set(m.x,y,m.z);nvfx_SC.set(sc,sc,sc);M.compose(V,Q,nvfx_SC);im.setMatrixAt(n++,M);return true;});im.count=n;im.instanceMatrix.needsUpdate=true;}
  if(SDFX.debM){const im=SDFX.debM,c=SDFX.col||(SDFX.col=new THREE.Color());n=0;SDFX.deb=SDFX.deb.filter(m=>{m.t+=dt;let k=1;
      if(m.st===0){m.vy-=13*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;m.rx+=m.w*dt;m.rz+=m.w*.7*dt;if(m.y<=0&&m.vy<=0){if(S&&Math.abs(m.vy)>3)sdfx_plop(m.x,m.z,.6+m.sx*.5);if(!m.fl)return false;m.st=1;m.t=0;m.y=0;m.rx=m.rz=0;}}
      else{m.x+=(m.vx*.03+W[0]*.05)*dt;m.z+=(m.vz*.03+W[1]*.05)*dt;m.ry+=dt*.12;m.rx=Math.sin(m.t*1.3+m.ph)*.12;m.rz=Math.sin(m.t*1.7+m.ph)*.1;m.y=Math.sin(m.t*1.9+m.ph)*.03-Math.max(0,m.t-m.life)*.25;k=Math.max(.01,1-Math.max(0,m.t-m.life)/2.5);if(m.t>m.life+2.5)return false;}
      E.set(m.rx,m.ry,m.rz);Q.setFromEuler(E);V.set(m.x,m.y,m.z);nvfx_SC.set(m.sx*k,m.sy*k,m.sz*k);M.compose(V,Q,nvfx_SC);im.setMatrixAt(n,M);c.setRGB(m.col[0],m.col[1],m.col[2]);im.setColorAt(n++,c);return true;});im.count=n;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;}
  // a turret or other part thrown off its ship
  SDFX.fly=SDFX.fly.filter(f=>{const o=f.o;f.vy-=30*dt;o.position.x+=f.vx*dt;o.position.y+=f.vy*dt;o.position.z+=f.vz*dt;o.rotation.x+=f.wx*dt;o.rotation.z+=f.wz*dt;if(o.position.y<-8&&f.vy<0){o.updateWorldMatrix(true,false);V.setFromMatrixPosition(o.matrixWorld);if(S)nvfx_splash(V.x,V.z,1.3);if(o.parent)o.parent.remove(o);return false;}return true;});
  // the place where a ship went under: bubbles, foam and oil for a while
  if(S)SDFX.after=SDFX.after.filter(a=>{a.t+=dt;const u=a.t/a.T;for(let i=0,m=dt*7*(1-u)*NFX.q;i<m||Math.random()<m-i;i++){const x=a.x+nvfx_r(-1,1)*a.r,z=a.z+nvfx_r(-1,1)*a.r;S.add(x,.09,z,0,.3,0,nvfx_r(1,2.6),1.6,nvfx_r(1.2,2.4),.92,.96,.97,.5,1);}
      if(Math.random()<dt*1.2)S.add(a.x+nvfx_r(-1,1)*a.r,.06,a.z+nvfx_r(-1,1)*a.r,W[0]*.1,0,W[1]*.1,nvfx_r(3.5,6),.6,nvfx_r(9,14),.03,.027,.025,.3,.2);return a.t<a.T;});}
// ---------- one ship: work out the look when the damage has changed ----------
function sdfx_sync(v,s,C){const d=s.dm,X=v.sd||(v.sd={U:sdfx_uni(),Glod:{value:new THREE.Vector4()},P:[],thr:-1}),P=[],L=C.L;X.rev=d.rev;X.id=s.id;
  if(C.deck&&s.air)for(const q of d.deck)if(q[2]<1)P.push([q[0],C.deck.y,q[1],5.2,0,1,0]);
  const cr=s.sink>0&&s.crit?s.crit:null;
  if(cr&&cr.cause==="avgas"&&C.deck)for(let j=-2;j<=2;j++)P.push([sdfx_cl(cr.lx+j*10.5,C.deck.x0+12,C.deck.x1-12),C.deck.y,(sdfx_h(j,s.id)-.5)*7,5.4+sdfx_h(j,3),0,1,0,2]);
  if(cr&&cr.cause==="ammo"){let b=-1,bd=70;nv_M(s)/* special */.guns.forEach((q,i)=>{const e=Math.abs(q[1]-cr.lx);if(q[0]!=="dp5"&&e<bd){bd=e;b=i;}});X.thr=b;const q=b>=0?nv_M(s)/* special */.guns[b]:null;P.push(q?[q[1],q[2]-1,q[3],7,0,1,0]:[cr.lx,sdfx_top(C,cr.lx,0),0,7,0,1,0]);}
  if(cr&&cr.cause==="oil"){const sg=cr.lz>=0?1:-1;P.push([cr.lx,1.5,sg*sdfx_hb(C,cr.lx,1.5)*.97,6,0,0,sg]);}
  const H=d.h.slice(),need=s.k==="landing"?0:[0,2,4,7][d.st];for(let i=H.length;i<need;i++){const a=sdfx_h(s.id*1.7,i*5.3),b=sdfx_h(s.id*2.9,i*3.1);H.push([(a-.5)*.8*L,(b-.5)*.8*C.B,["g6","g5","g6","bomb","g5","g6","g5"][i%7],1]);}
  H.forEach((h,i)=>P.push(sdfx_place(C,h,i)));while(P.length>12){let b=P.length-1;for(let i=P.length-1;i>=0;i--)if(P[i][3]<P[b][3])b=i;P.splice(b,1);}
  const U=X.U;for(let i=0;i<12;i++){const p=P[i];if(p)U.sdH.value[i].set(p[0],p[1],p[2],p[3]);else U.sdH.value[i].set(0,0,0,0);}X.P=P;
  // upperworks that lean: the tall things nearest to the hits
  const wr=typeof CSH!=="undefined"&&CSH.wr[C.k]&&(d.st>=2||s.sink>0),nz=wr?0/* her wreck is a model of its own */:s.sink>0?4:[0,0,2,4][d.st],T=C.tall.map(t=>{let b=1e9;for(const p of P)b=Math.min(b,Math.hypot(p[0]-t.x,p[2]-t.z));return[b,t];}).sort((a,b)=>a[0]-b[0]);
  for(let i=0;i<4;i++){const q=i<nz&&T[i]?T[i][1]:null;if(!q){U.sdZ.value[i].set(0,0,0,0);continue;}const a=sdfx_h(s.id,i*7)*6.28,h=sdfx_h(s.id*3,i),ln=.18+.4*h;U.sdZ.value[i].set(q.x,q.y-(q.y-q.b)*(.45+.25*h),q.z,5+3*h);U.sdD.value[i].set(Math.cos(a)*ln*.5,Math.sin(a)*ln,.12+.3*sdfx_h(i,s.id),0);}
  const so=s.sink>0?(s.crit?.95:.7):[0,.24,.46,.7][d.st];U.sdG.value.set(so,0,0,0);X.Glod.value.set(so,0,1,0);X.any=P.length>0||d.st>0||s.sink>0||s.g.some(m=>m.off===2)||s.aa.some(m=>m.off===2)||d.deck.length>0;return X;}
// put it on one model (the near one or the far one)
function sdfx_fit(v,s,G,C){const U=G.userData,B=U.body,X=v.sd,d=s.dm;U.sdRev=d.rev;U.sdFor=X;
  if(!U.sdM){U.sdM=1;const UU={...X.U,sdG:U.lod?X.Glod:X.U.sdG};for(const c of B.children)if(c.isMesh&&!c.isInstancedMesh&&(c.name==="hull"||c.name==="marks")){c.userData.m0=c.material;c.material=sdfx_mat(c.material,UU);}}
  if(U.lod)return;
  {const w=typeof CSH!=="undefined"&&CSH.wr[C.k],st=!w?0:s.sink>0||d.st>=3?2:d.st>=2?1:0;if(w&&!U.sdSplit&&(U.sdWr||0)!==st){const h=B.children.find(c=>c.name==="hull"&&c.isMesh);if(h){U.sdG0=U.sdG0||h.geometry;U.sdWr=st;h.geometry=st?sh_geo(s.n,C.k+"|0|hull_"+(st>1?"x":"d"),st>1?w.x:w.d,0):U.sdG0;if(st>1)for(const c of B.children)if(/^crew/.test(c.name))c.visible=false;}}}
  // the inside of the hull is dark: no water to be seen through a hole
  if(X.P.length&&!U.sdIn&&!/landing$/.test(C.k)){U.sdIn=1;const o=new THREE.Mesh(sdfx_inner(C),SDFX.mat.inner||(SDFX.mat.inner=new THREE.MeshBasicMaterial({color:0x050505})));o.name="sdIn";if(!U.sdSplit)B.add(o);}
  // holes: the dark compartment and the torn plates
  if(X.P.length){let im=U.sdDress;if(!im){im=U.sdDress=[0,1,2].map(i=>{const o=new THREE.InstancedMesh(sdfx_dressGeo(i),sdfx_lam(),12);o.frustumCulled=false;o.name="sdDress";(U.sdSplit?null:B).add(o);return o;});}
    const n=[0,0,0],up=new THREE.Vector3(0,1,0);X.P.forEach((p,i)=>{const k=p[7]||(p[5]>.5?(sdfx_h(i,p[0])<.6?0:1):1),o=im[k];nvfx_Q.setFromUnitVectors(up,nvfx_V.set(p[4],p[5],p[6]));nvfx_M2.makeRotationY(sdfx_h(p[0],p[2])*6.28);nvfx_SC.set(p[3],p[3]*(p[8]||1),p[3]);nvfx_V.set(p[0],p[1],p[2]);nvfx_M.compose(nvfx_V,nvfx_Q,nvfx_SC).multiply(nvfx_M2);o.setMatrixAt(n[k]++,nvfx_M);});
    im.forEach((o,k)=>{o.count=n[k];o.instanceMatrix.needsUpdate=true;});}
  // wrecked turrets and secondary mounts: knocked off the roller path, burnt out, a hole in the roof, barrels down
  s.g.forEach((m,i)=>{const q=U.guns[i];if(!q||m.off!==2||q.sdW)return;q.sdW=1;const hm=q.g.children.find(c=>c.isMesh),gm=q.guns.children.find(c=>c.isMesh);if(!hm)return;const bb=hm.geometry.boundingBox,W=bb.max.z-bb.min.z,h1=sdfx_h(s.id,i),va=h1<.5?0:1,id="w|"+hm.geometry.uuid+"|"+va;
    let mm=SDFX.mat[id];if(!mm){const Uw=sdfx_uni();Uw.sdH.value[0].set((bb.min.x+bb.max.x)/2-W*.08,bb.max.y-.1,(va?.22:-.2)*W,W*.25);Uw.sdG.value.set(.9,0,0,0);const Ug=sdfx_uni();Ug.sdG.value.set(.75,0,0,0);mm=SDFX.mat[id]=[sdfx_mat(hm.material,Uw),gm?sdfx_mat(gm.material,Ug):null,Uw.sdH.value[0]];}
    hm.material=mm[0];if(gm)gm.material=mm[1];q.g.rotation.x=(h1-.5)*.14;q.g.rotation.z=.025+.05*h1;const dr=new THREE.Mesh(sdfx_dressGeo(0),sdfx_lam());dr.position.set(mm[2].x,mm[2].y,mm[2].z);dr.scale.setScalar(mm[2].w);q.g.add(dr);});
  // wrecked light mounts: scrap where they stood
  if(U.aa){const L=[];s.aa.forEach((m,i)=>{if(m.off===2&&L.length<24)L.push(i);});if(L.length){let im=U.sdScrap;if(!im){im=U.sdScrap=new THREE.InstancedMesh(sdfx_scrapGeo(),sdfx_lam(),24);im.frustumCulled=false;im.name="sdScrap";B.add(im);}
      L.forEach((i,j)=>{const q=U.aa[i],k=q[0]===1?.9:1.7;nvfx_E.set(0,sdfx_h(i,s.id)*6,0);nvfx_Q.setFromEuler(nvfx_E);nvfx_V.set(q[1],q[2]-(q[0]===1?1.3:0),q[3]);nvfx_SC.set(k,k,k);nvfx_M.compose(nvfx_V,nvfx_Q,nvfx_SC);im.setMatrixAt(j,nvfx_M);});im.count=L.length;im.instanceMatrix.needsUpdate=true;}}}
// wrecked light anti-aircraft mounts lie on their side with the barrels down; on a ship broken in two each half keeps its own
function sdfx_aaPose(G,s){const U=G.userData,A=U.aa,I=U.aaM;if(!A||!I||!s.dm)return;const cut=U.sdSplit?U.sdSplit.cut:null;
  for(const nb in I){const{L,c,b}=I[nb],pv=NFX_PIV[nb];for(let j=0;j<L.length;j++){const i=L[j],q=A[i],m=s.aa[i];if(cut!=null&&q[1]<cut){nvfx_M.makeScale(0,0,0);if(c)c.setMatrixAt(j,nvfx_M);b.setMatrixAt(j,nvfx_M);continue;}if(!m||m.off!==2)continue;
      const h=sdfx_h(i,s.id);nvfx_E.set((h-.5)*.9,q[4]+h*2,.3+.3*h);nvfx_Q.setFromEuler(nvfx_E);nvfx_V.set(q[1],q[2]-.12,q[3]);nvfx_M.compose(nvfx_V,nvfx_Q,nvfx_ONE);if(c)c.setMatrixAt(j,nvfx_M);nvfx_E.set(0,0,-.75);nvfx_M2.makeRotationFromEuler(nvfx_E).setPosition(pv[0],pv[1]*.8,pv[2]);b.setMatrixAt(j,nvfx_M2.premultiply(nvfx_M));}}}
// the flight deck: the patch that grows over each hole and the deck crew at work on it
function sdfx_deck(v,s,G,C){const U=G.userData,B=U.body,d=s.dm,Dk=C.deck;let K=U.sdDeck;
  if(!K){const pm=new THREE.MeshStandardMaterial({color:lin("#5c5f5d"),roughness:.7,metalness:.25}),crew=NFX.mat.crew||(NFX.mat.crew=new THREE.MeshLambertMaterial({vertexColors:true}));K=U.sdDeck={p:new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),pm,SD.deck.max*5),m:[0,1].map(i=>new THREE.InstancedMesh(nvfx_manGeo(s.n,i),crew,4))};for(const o of[K.p,...K.m]){o.frustumCulled=false;o.name="sdDeck";o.receiveShadow=true;B.add(o);}}
  let n=0;const W=11.4;for(const q of d.deck){const k=Math.floor(q[2]*5+.001);for(let j=0;j<k;j++){nvfx_E.set(0,(sdfx_h(j,q[0])-.5)*.05,0);nvfx_Q.setFromEuler(nvfx_E);nvfx_V.set(q[0]-W/2+(j+.5)*W/5,Dk.y+.1+.02*(j%2),q[1]);nvfx_SC.set(W/5+.25,.14,W+.6*sdfx_h(j,q[1]));nvfx_M.compose(nvfx_V,nvfx_Q,nvfx_SC);K.p.setMatrixAt(n++,nvfx_M);}}K.p.count=n;K.p.instanceMatrix.needsUpdate=true;
  const q=s.sink>0?null:d.deck.find(q=>q[2]<1),t=NFX.t;let a=0,b=0;
  if(q){const ex=q[0]-W/2+Math.floor(q[2]*5+.001)*W/5; // the edge the next plate goes on: three men kneel at it, others carry
    for(let j=0;j<4;j++){nvfx_E.set(0,0,0);nvfx_Q.setFromEuler(nvfx_E);nvfx_V.set(ex-.9,Dk.y+.12+Math.max(0,Math.sin(t*7+j*1.9))*.05-.25,q[1]-4.2+j*2.8);nvfx_M.compose(nvfx_V,nvfx_Q,nvfx_ONE);K.m[0].setMatrixAt(a++,nvfx_M);}
    for(let j=0;j<4;j++){const ph=(t*.16+j*.25)%1,go=ph<.5,u=go?ph*2:2-ph*2,z=q[1]+(j%2?1:-1)*(7.5+u*5.5)*(j<2?1:.6),x=ex-3-j*1.6;nvfx_E.set(0,(j%2?1:-1)*(go?1.57:-1.57),0);nvfx_Q.setFromEuler(nvfx_E);nvfx_V.set(x,Dk.y+.12+Math.abs(Math.sin(t*6+j))*.04,z);nvfx_M.compose(nvfx_V,nvfx_Q,nvfx_ONE);K.m[1].setMatrixAt(b++,nvfx_M);}}
  K.m[0].count=a;K.m[1].count=b;K.m[0].instanceMatrix.needsUpdate=K.m[1].instanceMatrix.needsUpdate=true;}
// ---------- pose ----------
// roll and pitch a body about the point px on its centre line, lowered by drop
function sdfx_pose(B,px,roll,pitch,drop,dx=0,dz=0){B.rotation.set(roll,0,pitch);const c=Math.cos(pitch),n=Math.sin(pitch);B.position.set(px-px*c+dx,-px*n*Math.cos(roll)-drop,-px*n*Math.sin(roll)+dz);}
// break the model in two at x = cut: the after part goes into a second body
function sdfx_split(v,G,cut,C){const U=G.userData,B=U.body,X=v.sd,B2=new THREE.Group();B2.name="body2";G.add(B2);const mk=sg=>({...X.U,sdG:U.lod?X.Glod:X.U.sdG,sdC:{value:new THREE.Vector4(cut,sg,7,0)}}),UF=mk(1),UA=mk(-1),Z=new THREE.Matrix4().makeScale(0,0,0),M=new THREE.Matrix4();
  for(const c of B.children.slice()){if(c.name==="sdIn"){B.remove(c);continue;}
    if(c.isInstancedMesh){if(/^crew|^sdDeck/.test(c.name)){c.visible=false;continue;}const a=new THREE.InstancedMesh(c.geometry,c.material,c.count);a.frustumCulled=false;a.name=c.name;a.castShadow=c.castShadow;for(let j=0;j<c.count;j++){c.getMatrixAt(j,M);if(M.elements[12]<cut){a.setMatrixAt(j,M);c.setMatrixAt(j,Z);}else a.setMatrixAt(j,Z);}a.instanceMatrix.needsUpdate=c.instanceMatrix.needsUpdate=true;B2.add(a);}
    else if(c.isMesh&&(c.name==="hull"||c.name==="marks")){const b0=c.userData.m0||c.material,a=new THREE.Mesh(c.geometry,sdfx_mat(b0,UA,1));a.name=c.name;a.castShadow=c.castShadow;a.receiveShadow=c.receiveShadow;B2.add(a);c.material=sdfx_mat(b0,UF,1);}
    else if(c.position.x<cut&&c.name!=="flag")B2.add(c);else if(c.name==="flag")c.visible=false;}
  // the broken ends: a dark wall a little way inside each half, with frames and pipes sticking out
  let g=SDFX.geo["cap"+C.k];if(!g){const k=new SdGeo(),hb=sdfx_hb(C,cut,3)*.95,dk=C.dk[C.xi(cut)]-.3,dr=C.dr,P=[[0,dk,-hb],[0,dk,hb],[0,-dr*.35,hb],[0,-dr*.92,hb*.7],[0,-dr*.92,-hb*.7],[0,-dr*.35,-hb]];for(let i=1;i<5;i++)k.tri(P[0],P[i],P[i+1],[.01,.009,.008],1);
    for(let i=0;i<9;i++){const h=sdfx_h(i,71),h2=sdfx_h(i,83);k.box(3+5*h,.25,.3,-1.5-2*h,-dr*.6+h2*(dk+dr*.5),(h-.5)*1.7*hb,i%2?SDFX_ST:SDFX_RU,h*2,0,(h2-.5)*.9);}for(let j=1;j<4;j++)k.box(.5,.2,hb*1.9,-.4,dk*j/4-1,0,SDFX_ST,0,0,0);g=SDFX.geo["cap"+C.k]=k.build();}
  const cf=new THREE.Mesh(g,sdfx_lam());cf.position.x=cut+3.4;B.add(cf);const ca=new THREE.Mesh(g,sdfx_lam());ca.position.x=cut-3.4;ca.rotation.y=Math.PI;B2.add(ca);
  if(!U.lod&&U.sdDress)for(const o of U.sdDress)if(!o.parent)B.add(o);
  U.sdSplit={B2,cut};return U.sdSplit;}
// a point given in ship metres (x forward, y up, z starboard) -> world, following the body as it lists and sinks
const sdfx_W=new THREE.Vector3();function sdfx_world(B,x,y,z){return sdfx_W.set(x,y,z).applyMatrix4(B.matrixWorld);}
// ---------- one ship, every frame ----------
function sdfx_ship(v,s,G,dt,hi){if(!SDFX.on||!s.dm||typeof SD==="undefined")return false;const d=s.dm,U=G.userData,B=U.body,C=sdfx_cls(s.sp||(typeof sn_var==="function"?sn_var(s.n,s.k):s.k)/* special; nation look */);if(v.sc==null)v.sc=G.scale.x;
  if(!v.sd||v.sd.rev!==d.rev||v.sd.id!==s.id)sdfx_sync(v,s,C);const X=v.sd;if(X.any&&(U.sdFor!==X||U.sdRev!==d.rev))sdfx_fit(v,s,G,C);
  if(hi&&C.deck&&s.air&&(d.deck.length||U.sdDeck))sdfx_deck(v,s,G,C);
  if(s.sink>0){sdfx_sink(v,s,G,dt,C,hi);return true;}
  // afloat: list and lower in the water (eased, so a torpedo hit heels her over in a second or two, not in one frame)
  const k=Math.min(1,dt*.9);v.lst=(v.lst||0)+(d.list-(v.lst||0))*k;v.low=(v.low||0)+(d.low-(v.low||0))*k;B.rotation.x+=v.lst;B.position.y-=v.low;
  // fires and smoke, kept modest
  const S=NFX.S,F=NFX.F;if(!S||!dt)return true;const q=NFX.q*((v.d||0)>700?.4:1),sc=v.sc,W=NFX.wind,sx=Math.cos(s.a)*s.v*.3,sy=Math.sin(s.a)*s.v*.3;
  if(d.fire>0){const lv=Math.min(1.6,.5+d.fire*.45)*Math.min(1,.45+C.B/40);for(const f of d.fp){const[x,y]=nv_at(s,f[0],f[1]),h=(sdfx_top(C,f[0],f[1])+.8)*sc;if(typeof XP!=="undefined"&&XP.on){XP.hold(f,"plume",x,h-.5,y,(11+15*lv)*Math.min(1,.55+C.B/60));continue;}
      if(Math.random()<dt*7*lv*q)F.add(x+nvfx_r(-.7,.7),h+nvfx_r(0,.6),y+nvfx_r(-.7,.7),sx,nvfx_r(1.5,3.5),sy,nvfx_r(1.1,1.9)*lv,-.9,nvfx_r(.4,.75),1,nvfx_r(.42,.6),.1,.8,.6);
      if(Math.random()<dt*3.2*lv*q)S.add(x+nvfx_r(-.6,.6),h+1,y+nvfx_r(-.6,.6),W[0]+sx,nvfx_r(2.5,4.5),W[1]+sy,2.2*lv,2.3,nvfx_r(4.5,7.5),.09,.08,.075,.62,.35,-.3,.3,.3,.3);}}
  if(d.st>=2&&X.P.length&&Math.random()<dt*(d.st-1)*1.5*q){const p=X.P[Math.floor(NFX.t/7+s.id)%X.P.length],[x,y]=nv_at(s,p[0],p[2]);S.add(x,Math.max(1,p[1]*sc+.5),y,W[0]+sx,nvfx_r(1.5,3),W[1]+sy,2.2,2.1,nvfx_r(4,7),.14,.13,.12,.5,.3,-.3,.36,.36,.36);}
  if(d.flood>0&&Math.random()<dt*2.5*q){const sg=d.list>=0?1:-1,[x,y]=nv_at(s,nvfx_r(-.3,.3)*C.L,sg*C.B*.5);S.add(x,.1,y,0,.2,0,1.6,1.6,nvfx_r(1.2,2),.9,.95,.96,.45,1);}
  return true;}
// ---------- going down ----------
function sdfx_sink(v,s,G,dt,C,hi){const d=s.dm,K=d.sk||{ty:"roll",sd:1,r:.5,r2:.5,bx:0,at:.3},T=s.sinkT||30,u=sdfx_cl(1-s.sink/T,0,1),t=u*T,U=G.userData,B=U.body,L=C.L,H=C.H,dr=C.dr,sc=v.sc,ss=sdfx_ss,S=NFX.S,F=NFX.F,q=NFX.q,W=NFX.wind,cr=K.cause;
  const k0=v.sk||(v.sk={men:0,deb:0,one:0,lst:v.lst??d.list,low:v.low??d.low}),ir=B.rotation.x*(1-u),ip=B.rotation.z*(1-u),l0=k0.lst,w0=k0.low;let two=null;
  if(K.ty==="lc"){ // landing craft: thrown up by the blast, turns over in the air, falls back, floats bottom up for a moment and is gone
    const h=Math.max(0,13*t-14.5*t*t),fl=Math.max(0,t-2.2);sdfx_pose(B,0,K.sd*Math.min(2.95,t*3.5),.5*Math.sin(Math.min(t,.9)*3.5),-h+(t>.9?.35:0)+Math.pow(fl,1.3)*1.1);
    if(!k0.one){k0.one=1;if(S){nvfx_hit(s.x,1.5,s.y,1.4);nvfx_splash(s.x,s.y,1.1);for(let i=0;i<10;i++)S.add(s.x+nvfx_r(-1,1),1,s.y+nvfx_r(-1,1),nvfx_r(-2,2),nvfx_r(7,16),nvfx_r(-2,2),2.2,2.4,nvfx_r(2,3.5),.2,.18,.16,.8,.6,2,.4,.4,.4);}
      for(let i=0;i<SDFX.crew.landing;i++){const a=nvfx_r(0,6.28),e=nvfx_r(2.5,6.5);sdfx_man(s.x+nvfx_r(-2,2),1.2,s.y+nvfx_r(-1,1),Math.cos(a)*e,nvfx_r(9,14),Math.sin(a)*e,1,nvfx_r(2.4,3.6),nvfx_r(-7,7));}
      for(let i=0;i<8;i++){const a=nvfx_r(0,6.28),e=nvfx_r(2,8);sdfx_debris(s.x,1,s.y,Math.cos(a)*e,nvfx_r(7,15),Math.sin(a)*e,nvfx_r(.5,1.6),.08,nvfx_r(.25,.6),i%2?[.2,.15,.09]:[.12,.13,.12],nvfx_r(2,3.5));}}
    if(k0.one===1&&t>.9){k0.one=2;if(S)nvfx_splash(s.x,s.y,.9);}return;}
  let roll=l0,pitch=0,drop=w0,px=0,dx=0;
  if(K.ty==="roll"){roll+=K.sd*(ss(0,.62,u)*1.4+ss(.5,1,u)*1.55);pitch=(K.r-.5)*.3*ss(.4,1,u);drop+=ss(.05,.6,u)*C.B*.2+ss(.55,1,u)*(dr+C.B*.3+7);}
  else if(K.ty==="bow"||K.ty==="stern"){const e=K.ty==="bow"?-1:1,am=.3+.42*K.r,an=ss(0,.85,u)*am;pitch=e*an;roll+=K.sd*.2*ss(.2,1,u)*(.4+K.r2);drop+=u*2.5+Math.pow(ss(.3,1,u),1.6)*(L*.5*Math.sin(am)+H*.8);dx=-e*ss(.4,1,u)*L*.1;}
  else if(K.ty==="burn"){roll+=K.sd*ss(.12,.9,u)*.5;pitch=ss(.5,1,u)*.26;drop+=u*3+Math.pow(ss(.5,1,u),2.2)*(L*.5*Math.sin(.26)+H*.85);}
  else if(u<K.at){const w=u/K.at;roll+=K.sd*.07*w;drop+=1.6*w;}
  else{const w=(u-K.at)/(1-K.at),P=U.sdSplit||sdfx_split(v,G,K.bx,C),cut=P.cut,aF=.4+.4*K.r,aA=.38+.42*K.r2,fast=cr==="ammo"?1:.8;two=P;
    if(!k0.brk){k0.brk=1;nvfx_snd("crash",s.x,s.y,.8,.3,3);if(S){const[x,y]=nv_at(s,cut,0);nvfx_splash(x,y,1.6);}}
    const lf=L/2-cut,la=L/2+cut,wf=Math.min(1,w*fast*(1+.15*K.r)),wa=Math.min(1,w*fast*(1.15-.15*K.r));
    sdfx_pose(B,(cut+L/2)/2,l0+K.sd*(.07+.3*ss(0,1,wf))+ir,ss(0,.8,wf)*aF+ip,w0+1.6+2*wf+Math.pow(ss(.15,1,wf),1.5)*(lf*.5*Math.sin(aF)+H*.85),wf*5);
    sdfx_pose(P.B2,(cut-L/2)/2,l0+K.sd*(.07-.36*ss(0,1,wa))+ir,-ss(0,.85,wa)*aA+ip,w0+1.6+2*wa+Math.pow(ss(.2,1,wa),1.5)*(la*.5*Math.sin(aA)+H*.85),-wa*5);}
  if(!two){sdfx_pose(B,px,roll+ir,pitch+ip,drop,dx);if(U.sdSplit)sdfx_pose(U.sdSplit.B2,px,roll+ir,pitch+ip,drop,dx);}
  if(!dt)return;
  // once, as she starts to go: what a critical hit throws about
  if(!k0.one){k0.one=1;const c=s.crit,[cx,cy]=nv_at(s,c?c.lx:0,c?c.lz:0),tp=(sdfx_top(C,c?c.lx:0,0)+1)*sc;
    if(cr==="ammo"){for(let i=0;i<16;i++){const a=nvfx_r(0,6.28),e=nvfx_r(5,26),z=nvfx_r(1.2,3.4);sdfx_debris(cx,tp,cy,Math.cos(a)*e,nvfx_r(16,42),Math.sin(a)*e,z,.12,z*nvfx_r(.4,.9),i%3?[.05,.05,.05]:[.2,.15,.1],nvfx_r(6,12),i%3?0:1);}
      if(S)for(let i=0;i<14;i++){const a=i/14*6.28;S.add(cx,.12,cy,Math.cos(a)*26,0,Math.sin(a)*26,5,7,nvfx_r(1.6,2.4),.9,.95,.96,.5,1.6);}}
    else if(cr==="avgas"){for(let i=0;i<10;i++){const a=nvfx_r(0,6.28),e=nvfx_r(3,14),z=nvfx_r(1.5,3);sdfx_debris(cx+nvfx_r(-8,8),tp,cy+nvfx_r(-3,3),Math.cos(a)*e,nvfx_r(10,24),Math.sin(a)*e,z,.1,z*.5,[.2,.14,.08],nvfx_r(8,14));}}
    else if(!cr)for(let i=0;i<4;i++)sdfx_debris(cx+nvfx_r(-6,6),tp,cy+nvfx_r(-3,3),nvfx_r(-4,4),nvfx_r(4,9),nvfx_r(-4,4),nvfx_r(.8,2),.1,nvfx_r(.4,.8),[.16,.13,.09],nvfx_r(10,16));}
  // a magazine: the turret over it goes up with the blast (near model only)
  if(cr==="ammo"&&hi&&v.sd.thr>=0&&!k0.thr){k0.thr=1;const g=U.guns[v.sd.thr];if(g&&g.g.parent){const o=g.g;G.add(o);SDFX.fly.push({o,vx:nvfx_r(-9,9),vy:nvfx_r(34,46),vz:nvfx_r(-14,14)*(K.sd||1),wx:nvfx_r(-2.5,2.5),wz:nvfx_r(1.5,3.5)});}}
  // aviation fuel: the aircraft on deck are thrown about and burn
  if(cr==="avgas"&&hi&&v.park&&!k0.pk){k0.pk=1;const M=new THREE.Matrix4(),R=new THREE.Matrix4();for(const t in v.park){const im=v.park[t];for(let j=0;j<im.count;j++){im.getMatrixAt(j,M);const h=sdfx_h(j,t.charCodeAt(0));if(Math.abs(M.elements[12]-s.crit.lx)<34&&h<.45){M.makeScale(0,0,0);}else{R.makeRotationFromEuler(nvfx_E.set((h-.5)*1.1,h*5,(h-.5)*.5));M.multiply(R);}im.setMatrixAt(j,M);}im.instanceMatrix.needsUpdate=true;}}
  if(!S)return;
  B.updateWorldMatrix(true,false);const up=u<.85,far=(v.d||0)>700?.5:1,sg=K.sd||1;
  // the crew go over the side: they jump from the deck edge that is still above water, swim a little way off and are lost to sight
  const nm=Math.round((SDFX.crew[s.k]||8)*(cr==="ammo"?.5:1));if(k0.men<nm&&u>.05+k0.men/nm*(two?.35:.62)&&up){k0.men++;const lx=nvfx_r(-.42,.42)*L,e=Math.random()<.75?(roll>=0?-1:1)*(K.ty==="roll"?1:(Math.random()<.5?1:-1)):1,bd=two&&lx<two.cut?two.B2:B;bd.updateWorldMatrix(true,false);
    const p=sdfx_world(bd,lx,C.dk[C.xi(lx)]+.2,e*sdfx_hb(C,lx,C.dk[C.xi(lx)]-1)*.95);if(p.y>.4){const c=Math.cos(s.a),n=Math.sin(s.a),ox=-n*e,oz=c*e,sp=nvfx_r(1.6,3)*sc/.36;sdfx_man(p.x,p.y,p.z,ox*sp+nvfx_r(-.4,.4),nvfx_r(1.5,3),oz*sp+nvfx_r(-.4,.4),sc,nvfx_r(9,15));const m=SDFX.men[SDFX.men.length-1];if(m){m.a=Math.atan2(-oz,ox);m.vx=ox*sp;m.vz=oz*sp;}}}
  // wreckage left floating
  const nd=s.k==="destroyer"?7:11;if(k0.deb<nd&&u>.15+k0.deb/nd*.7){k0.deb++;const[x,y]=nv_at(s,nvfx_r(-.4,.4)*L,nvfx_r(-.7,.7)*C.B),z=nvfx_r(.7,2.2);sdfx_debris(x,.02,y,nvfx_r(-.5,.5),0,nvfx_r(-.5,.5),z*sc/.36,.12,z*nvfx_r(.3,.7)*sc/.36,[[.2,.15,.09],[.1,.1,.1],[.24,.22,.18],[.17,.1,.05]][k0.deb%4],nvfx_r(9,16)+T*(1-u));}
  // foam where the hull works in the water, bubbles where she has gone, oil
  for(let i=0,m=dt*(3+9*u)*q*far;i<m||Math.random()<m-i;i++){const[x,y]=nv_at(s,nvfx_r(-.5,.5)*L,nvfx_r(-.6,.6)*C.B*(1+u));S.add(x,.1,y,nvfx_r(-.6,.6),.2,nvfx_r(-.6,.6),nvfx_r(1.6,3.4),2,nvfx_r(1.6,3),.9,.95,.96,.42+.2*u,1);}
  if(Math.random()<dt*(1+1.5*u)*q){const[x,y]=nv_at(s,nvfx_r(-.4,.4)*L,nvfx_r(-.9,.9)*C.B);S.add(x,.06,y,W[0]*.12,0,W[1]*.12,nvfx_r(3,5.5),.6,nvfx_r(9,14),.03,.027,.025,.3,.2);}
  if(up&&!cr&&Math.random()<dt*3*q*far){const p=sdfx_world(B,nvfx_r(-.2,.2)*L,C.dk[C.xi(0)]+4,0);if(p.y>.5)S.add(p.x,p.y,p.z,W[0],nvfx_r(2,4.5),W[1],3,2.8,nvfx_r(4,7),.13,.12,.11,.6,.35,-.3,.38,.38,.38);}
  if(u>.9&&!k0.aft){k0.aft=1;SDFX.after.push({x:s.x,z:s.y,t:0,T:11,r:L*sc*.22});}
  // what burns, by cause
  if(cr==="ammo"&&two&&t<9){const f=1-t/9;for(const[bd,e]of[[B,1],[two.B2,-1]]){bd.updateWorldMatrix(true,false);const p=sdfx_world(bd,two.cut+e*2,nvfx_r(1,C.dk[C.xi(two.cut)]),nvfx_r(-.4,.4)*C.B);if(p.y>.3){if(Math.random()<dt*16*f*q)F.add(p.x,p.y,p.z,nvfx_r(-1,1),nvfx_r(3,7),nvfx_r(-1,1),nvfx_r(3,5.5),2,nvfx_r(.5,1),1,.6,.18,.9,.8);if(Math.random()<dt*7*q)S.add(p.x,p.y+1,p.z,W[0],nvfx_r(4,8),W[1],4,3.6,nvfx_r(5,8),.28,.2,.14,.7,.4,-.4,.3,.28,.26);}}}
  else if(cr==="avgas"&&C.deck){const f=up?1:.3;for(let i=0,m=dt*15*f*q;i<m||Math.random()<m-i;i++){const p=sdfx_world(B,sdfx_cl(s.crit.lx+nvfx_r(-30,30),C.deck.x0+6,C.deck.x1-6),C.deck.y+nvfx_r(-2,1.5),nvfx_r(-7,7));if(p.y<.3)continue;F.add(p.x,p.y,p.z,nvfx_r(-1,1),nvfx_r(3,8),nvfx_r(-1,1),nvfx_r(2.6,5),2.5,nvfx_r(.5,1),1,nvfx_r(.42,.6),.1,.9,.8);if(Math.random()<.22)if(!(typeof XP!=="undefined"&&XP.on))S.add(p.x,p.y+2,p.z,W[0]*1.4,nvfx_r(5,10),W[1]*1.4,3.2,3.2,nvfx_r(4,7),.07,.065,.06,.7,.4,-.5,.14,.14,.14);}
    // burning fuel runs down the low side onto the water
    if(Math.random()<dt*9*q){const[x,y]=nv_at(s,s.crit.lx+nvfx_r(-34,34),sg*C.B*nvfx_r(.5,1.2));F.add(x,1.1,y,W[0]*.2,nvfx_r(.6,1.6),W[1]*.2,nvfx_r(1.6,3),.6,nvfx_r(.6,1.2),1,.5,.1,.85,.6);}}
  else if(cr==="oil"){const[ox,oy]=nv_at(s,s.crit.lx,s.crit.lz),R=(8+26*Math.min(1,t/14))*sc/.36;
    for(let i=0,m=dt*9*q;i<m||Math.random()<m-i;i++){const a=nvfx_r(0,6.28),e=Math.sqrt(Math.random())*R,x=ox+Math.cos(a)*e,y=oy+Math.sin(a)*e;F.add(x,1.5,y,W[0]*.25,nvfx_r(.8,2.4),W[1]*.25,nvfx_r(2,4.2),1,nvfx_r(.7,1.4),.95,nvfx_r(.24,.4),.05,.85,.5);if(Math.random()<.2&&!(typeof XP!=="undefined"&&XP.on))S.add(x,4,y,W[0]*2.2+nvfx_r(-1,1),nvfx_r(4,9),W[1]*2.2+nvfx_r(-1,1),nvfx_r(3.5,5.5),3.6,nvfx_r(5,8),.035,.032,.03,.75,.35,-.5,.09,.09,.09);}
    if(Math.random()<dt*2.2)S.add(ox+nvfx_r(-1,1)*R,.06,oy+nvfx_r(-1,1)*R,W[0]*.12,0,W[1]*.12,nvfx_r(6,10),.9,nvfx_r(12,18),.02,.018,.016,.6,.2);}}
// ---------- single events ----------
function sdfx_event(e){const s=nv_byId(nv_S().ships,e.id);if(NFX.onDamage)try{NFX.onDamage(e,s);}catch(x){}if(!s||!NFX.S)return;const sc=nv_sc(s),M=nv_M(s)/* special */;
  if((e.w==="turret"||e.w==="sec")&&e.lv===2){const q=M.guns[e.i],[x,y]=nv_at(s,q[1],q[3]),h=q[2]*sc+.6,big=e.w==="turret";nvfx_hit(x,h,y,big?1.4:.7);for(let i=0;i<(big?5:2);i++){const a=nvfx_r(0,6.28),v=nvfx_r(3,10);sdfx_debris(x,h,y,Math.cos(a)*v,nvfx_r(8,18),Math.sin(a)*v,nvfx_r(.25,.6),.05,nvfx_r(.15,.35),[.06,.06,.06],0,0);}}
  else if(e.w==="aa"&&e.lv===2){const q=M.aa[e.i],[x,y]=nv_at(s,q[1],q[3]);NFX.F.add(x,q[2]*sc+.4,y,0,2,0,2.6,-6,.25,1,.75,.35,1);for(let i=0;i<3;i++)NFX.S.add(x,q[2]*sc+.5,y,nvfx_r(-1,1),nvfx_r(1.5,3),nvfx_r(-1,1),1.4,1.6,nvfx_r(2,3.5),.12,.11,.1,.6,.4);}
  else if(e.w==="deck"&&e.lx!=null){const[x,y]=nv_at(s,e.lx,e.lz),h=M.deck.y*sc;nvfx_hit(x,h+.5,y,1.2);for(let i=0;i<9;i++){const a=nvfx_r(0,6.28),v=nvfx_r(3,11);sdfx_debris(x,h,y,Math.cos(a)*v,nvfx_r(7,16),Math.sin(a)*v,nvfx_r(.4,.9),.04,nvfx_r(.08,.14),[.22,.16,.09],nvfx_r(5,9));}}
  else if(e.w==="down"&&s.k!=="landing"&&!e.cause)nvfx_snd("crash",e.x,e.y,.5,.3,3);}
