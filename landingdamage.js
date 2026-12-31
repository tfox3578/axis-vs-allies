// Damage looks of the beach defences (models in landingmodels.js). damage.js does the work: this file only says where each bunker is hit.
// Reinforced concrete does not tear: a hit leaves a shallow crater of broken concrete with bent bars in it, cracks run from it, pieces
// of the roof lip come off, and in the end the slab lies broken inside the walls. Log bunkers lose their timbers and slump; gun pits
// lose the gun. The models name their parts (fix/tag in landingmodels.js): "roof", "base", "void", "emb", "dec" (painted stains) ...
if(typeof DMG!=="undefined")(function(){
const HARD={1:1,2:1,6:1,15:1},ad=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// once per model: the named parts, the hard triangles (without the stains painted on them), the earth, and how big the hard part is
function prep(A){if(A.ld)return A.ld;const dec=new Uint8Array(A.nT),U={};for(const u of A.U){if(u.nm==="dec")dec.fill(1,u.i0,u.i1);else if(u.nm)(U[u.nm]||(U[u.nm]=[])).push(u);}
  const H=[],E=[];for(let t=0;t<A.nT;t++){const c=Math.floor(A.X[t*6+1]);if(dec[t])continue;if(HARD[c])H.push(t);else if(c===10)E.push(t);}
  const bbOf=L=>{const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const t of L)for(let j=0;j<9;j++){const v=A.P[t*9+j],c=j%3;if(v<b[c])b[c]=v;if(v>b[c+3])b[c+3]=v;}return b;},rng2=n=>{const L=[];for(const u of U[n]||[])for(let t=u.i0;t<u.i1;t++)if(!dec[t])L.push(t);return L;};
  return A.ld={dec,U,H,E,bbOf,part:rng2};}
// nearest hit of a ray on the triangles of list L (as they stand now)
function ray(B,L,o,d){const P=B.P;let bt=1e9,bi=-1;for(const t of L){if(B.dead[t])continue;const a=t*9,e1x=P[a+3]-P[a],e1y=P[a+4]-P[a+1],e1z=P[a+5]-P[a+2],e2x=P[a+6]-P[a],e2y=P[a+7]-P[a+1],e2z=P[a+8]-P[a+2],px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(det>-1e-9&&det<1e-9)continue;
    const inv=1/det,tx=o[0]-P[a],ty=o[1]-P[a+1],tz=o[2]-P[a+2],u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue;const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)*inv;if(v<0||u+v>1)continue;const tt=(e2x*qx+e2y*qy+e2z*qz)*inv;if(tt>1e-4&&tt<bt){bt=tt;bi=t;}}
  if(bi<0)return null;const a=bi*9,n=nrm(crs([P[a+3]-P[a],P[a+4]-P[a+1],P[a+5]-P[a+2]],[P[a+6]-P[a],P[a+7]-P[a+1],P[a+8]-P[a+2]]));if(dot(n,d)>0){n[0]=-n[0];n[1]=-n[1];n[2]=-n[2];}return{p:ad(o,d,bt),n,t:bt,tri:bi,code:Math.floor(B.A.X[bi*6+1])};}
// is a point inside the concrete? (counts the faces passed going straight up: more left behind than entered)
function inside(B,L,p){const P=B.P;let c=0;for(const t of L){if(B.dead[t])continue;const a=t*9,x0=P[a]-p[0],z0=P[a+2]-p[2],x1=P[a+3]-p[0],z1=P[a+5]-p[2],x2=P[a+6]-p[0],z2=P[a+8]-p[2],d0=x0*z1-x1*z0,d1=x1*z2-x2*z1,d2=x2*z0-x0*z2;if(!((d0>=0&&d1>=0&&d2>=0)||(d0<=0&&d1<=0&&d2<=0)))continue;const s=d0+d1+d2;if(s>-1e-12&&s<1e-12)continue;const y=(P[a+1]*d1+P[a+4]*d2+P[a+7]*d0)/s;if(y>p[1])c+=s<0?1:-1;}return c>0;}
const hard=B=>prep(B.A).H;
// the broken face inside a crater: the part of a rough ball that lies within the concrete, dark at the bottom, pale chips, the bars torn out of it
function bowl(B,c,R,o={}){const nu=o.nu||9,nv=o.nv||6,sd=c[0]*3.7+c[2]*5.3+c[1],H=hard(B),code=o.code||6,G=[],pad=o.pad??.14,dk=o.dark??.5;
  for(let j=0;j<=nv;j++){const row=[],ph=j/nv*Math.PI;for(let i=0;i<nu;i++){const th=i/nu*TAU,dx=Math.sin(ph)*Math.cos(th),dy=-Math.cos(ph),dz=Math.sin(ph)*Math.sin(th),q=1+(o.amp||.14)*dm_vn(dx*2.3+sd,dz*2.3+dy*2)+(o.amp||.14)*.5*dm_h(i*7+j,sd),p=[c[0]+dx*(R[0]+pad)*q,c[1]+dy*(R[1]+pad)*q,c[2]+dz*(R[2]+pad)*q];row.push({p,in:p[1]>.04&&inside(B,H,p),d:-dy});}G.push(row);}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const e=(i+1)%nu,a=G[j][i],b=G[j][e],cc=G[j+1][e],d=G[j+1][i];if(!(a.in&&b.in&&cc.in&&d.in))continue;const k=B.pal(code,i+j*3),h=dm_h(i*13+j*5,sd),dp=cl((a.d+cc.d)*.5,0,1),f=(o.tone||1)*(.5+.42*h)*(1-dk*dp)*(h>.8?1.35:1),col=[k[0]*f,k[1]*f*.98,k[2]*f*.95],ch=(o.ch??.12)+dp*(o.chd??.3);B.M.tri(a.p,b.p,cc.p,col,code,ch);B.M.tri(a.p,cc.p,d.p,col,code,ch);}
  const R0=rng(Math.abs(Math.round(sd*91))+3),nb=o.bars||0,rc=dm_col("#55301f");for(let q=0,tries=0;q<nb&&tries<nb*6;tries++){const g=G[1+(R0()*(nv-1)|0)][R0()*nu|0];if(!g.in)continue;q++;const n=o.n||[0,1,0],l=(.25+R0()*.4)*Math.min(1.4,Math.max(.6,R[0])),t=nrm([R0()-.5,R0()-.5,R0()-.5]),m=ad(ad(g.p,n,l*.55),t,l*.35),e=ad(ad(m,t,l*.5),[0,-1,0],l*(R0()*.5));B.M.bar(ad(g.p,n,-.05),m,.02,rc,13,.2,4);B.M.bar(m,e,.018,rc,13,.2,4);}}
// broken lumps lying about: angular blocks of the building's own material
function chunks(B,x,y,z,r,n,o={}){const R0=rng(Math.abs(Math.round(x*29+z*53+n))+7),code=o.code||6;for(let i=0;i<n;i++){const a=R0()*TAU,d=Math.max(o.r0||0,(.25+.75*Math.sqrt(R0()))*r),s=(o.s||.3)*(.5+R0()),px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;let py=y;if(o.on){const h=ray(B,o.on,[px,y+3,pz],[0,-1,0]);if(!h)continue;py=h.p[1];}const k=B.pal(code,i),f=.75+R0()*.4;
    B.M.box(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(R0()*.9-.45,R0()*TAU,R0()*.9-.45)).setPosition(px,py+s*.3,pz),s*(1+R0()*.6),s*(.5+R0()*.4),s*(.7+R0()*.5),[k[0]*f,k[1]*f,k[2]*f],code,o.ch??R0()*.15);}}
// a crack running over the surface from p: dark, ragged, thinning out, sometimes forking
function crack(B,p,n,dir,len,w=.05,dep=0){const H=hard(B),sd=p[0]*7+p[2]*3+dir[0]*5+dep,col=[.012,.011,.01];let d=nrm(ad(dir,n,-dot(dir,n))),P0=p,N0=n,W0=w;const st=.3,ns=Math.round(len/st);
  for(let i=0;i<ns;i++){const j=(dm_h(i,sd)-.5)*1.1,sdv=nrm(crs(N0,d));d=nrm(ad(d,sdv,j));const q=ad(P0,d,st),h=ray(B,H,ad(q,N0,.45),[-N0[0],-N0[1],-N0[2]]);if(!h||h.t>.9)break;const W1=w*(1-(i+1)/ns)*.8+.006,s0=nrm(crs(N0,d)),a=ad(P0,N0,.024),b=ad(h.p,h.n,.024);
    B.M.quad(ad(a,s0,W0),ad(b,s0,W1),ad(b,s0,-W1),ad(a,s0,-W0),col,6,.6);if(dep<1&&dm_h(i,sd+9)>.72)crack(B,h.p,h.n,ad(d,s0,dm_h(i,sd+4)>.5?.9:-.9),len*.45*(1-i/ns)+.3,W1*.9,dep+1);P0=h.p;N0=h.n;W0=W1;d=nrm(ad(d,N0,-dot(d,N0)));}}
// a shell or a heavy burst striking concrete along the ray o -> d: crater, bars, cracks, the pieces at the foot of the wall
function spall(B,o,d,r,q={}){const A=B.A,ld=prep(A),h=ray(B,ld.H,o,nrm(d));if(!h||r<=0)return null;const n=h.n,c=ad(h.p,n,(q.k??.3)*r),up=n[1]>.6;if(B.holes.length>=DMG.NH)return h;
  B.hole(c[0],c[1],c[2],r,r,r,{rough:q.rough??.1,raft:0,smoke:q.smoke||0,fire:q.fire});bowl(B,c,[r,r,r],{code:h.code,bars:q.bars??(h.code===6?Math.round(2+r*5):0),n,dark:q.dark??.45,ch:q.ch,chd:q.chd});
  const t1=nrm(crs(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])),t2=crs(n,t1),nc=q.cracks??2;for(let i=0;i<nc;i++){const a=dm_h(i,c[0]+c[2])*TAU+i*2.1,dir=ad([t1[0]*Math.cos(a),t1[1]*Math.cos(a),t1[2]*Math.cos(a)],t2,Math.sin(a)),s=ray(B,ld.H,ad(ad(h.p,dir,r*.95),n,.5),[-n[0],-n[1],-n[2]]);if(s&&s.t<1)crack(B,s.p,s.n,dir,r*(1.6+dm_h(i,7)*2.2),.035+r*.03);}
  if(up)chunks(B,h.p[0],h.p[1],h.p[2],r*2.6,Math.round(3+r*4),{code:h.code,s:.1+r*.1,on:ld.H,r0:r*1.2});else if(h.p[1]<4.5){const gx=h.p[0]+n[0]*(.5+r*.6),gz=h.p[2]+n[2]*(.5+r*.6);chunks(B,gx,.03,gz,r*1.6+.3,Math.round(3+r*7),{code:h.code,s:.14+r*.2});B.rubble(gx,gz,r*.9+.2,r*.28+.06,{code:h.code,bits:4,bl:.26,bh:.16,bw:.2});}
  if(q.sc!==0)B.scorch(h.p[0],h.p[1],h.p[2],r*(q.sc||1.25));return h;}
// rigid move of a named part
function rxf(B,u,M){const P=B.P,N=B.N,e=M.elements;for(let v=u.i0*3;v<u.i1*3;v++){const a=v*3,x=P[a],y=P[a+1],z=P[a+2];P[a]=e[0]*x+e[4]*y+e[8]*z+e[12];P[a+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[a+2]=e[2]*x+e[6]*y+e[10]*z+e[14];const nx=N[a],ny=N[a+1],nz=N[a+2];N[a]=e[0]*nx+e[4]*ny+e[8]*nz;N[a+1]=e[1]*nx+e[5]*ny+e[9]*nz;N[a+2]=e[2]*nx+e[6]*ny+e[10]*nz;}}
const kill=(B,nm)=>{for(const u of prep(B.A).U[nm]||[])B.dead.fill(1,u.i0,u.i1);},about=(p,R)=>new THREE.Matrix4().makeTranslation(p[0],p[1],p[2]).multiply(R).multiply(new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2])),
 ofType=(B,t)=>B.A.bodies.map((b,i)=>b.t===t&&!B.gone[i]?i:-1).filter(i=>i>=0);
// gun barrels knocked out of line: turned by yaw, drooping by dr (about the end nearest the middle of the bunker), dropped by dy
function guns(B,yaw,dr,dy=0,ch=.3){for(const i of ofType(B,"mg")){const bb=B.bb(i),h=dm_h(i,3),lx=bb[3]-bb[0],lz=bb[5]-bb[2],alx=lx>=lz,p=alx?[Math.abs(bb[0])<Math.abs(bb[3])?bb[0]:bb[3],(bb[1]+bb[4])/2,(bb[2]+bb[5])/2]:[(bb[0]+bb[3])/2,(bb[1]+bb[4])/2,Math.abs(bb[2])<Math.abs(bb[5])?bb[2]:bb[5]],sg=alx?(p[0]===bb[0]?1:-1):(p[2]===bb[2]?1:-1);
    const R=new THREE.Matrix4().makeRotationY(yaw*(h>.5?1:-1)*(.6+h)).multiply(alx?new THREE.Matrix4().makeRotationZ(-dr*sg):new THREE.Matrix4().makeRotationX(dr*sg));B.xf(i,new THREE.Matrix4().makeTranslation(0,-dy,0).multiply(about(p,R)));B.char(i,ch);}}
// a piece of broken slab: outline P ([x,z] round the origin), thickness th, placed by M; bars stick out of its broken edges
function slab(B,P,th,M,o={}){const e=M.elements,X=(x,y,z)=>[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]],n=P.length,code=o.code||6,T=P.map(p=>X(p[0],th/2,p[1])),Bt=P.map((p,i)=>X(p[0]*(.9+.08*dm_h(i,th)),-th/2,p[1]*(.9+.08*dm_h(i,th+1)))),k=B.pal(code,n),tc=[k[0]*.8,k[1]*.8,k[2]*.8],rc=dm_col("#55301f");let cx=0,cz=0;for(const p of P){cx+=p[0]/n;cz+=p[1]/n;}
  const ct=X(cx,th/2+.02,cz),cb=X(cx,-th/2,cz);for(let i=0;i<n;i++){const j=(i+1)%n,f=.5+.3*dm_h(i,th*7);B.M.tri(ct,T[j],T[i],tc,code,o.ch??.22);B.M.tri(cb,Bt[i],Bt[j],[k[0]*.4,k[1]*.4,k[2]*.4],code,.3);B.M.quad(T[i],T[j],Bt[j],Bt[i],[k[0]*f,k[1]*f,k[2]*f],code,.2);
    if(o.bars!==0&&dm_h(i,th+5)>.35){const m=X((P[i][0]+P[j][0])/2*.97,0,(P[i][1]+P[j][1])/2*.97),out=nrm([m[0]-e[12],0,m[2]-e[14]]),l=.3+.5*dm_h(i,9),q=ad(ad(m,out,l),[0,1,0],l*(dm_h(i,11)-.4));B.M.bar(m,q,.02,rc,13,.2,4);B.M.bar(q,ad(q,[dm_h(i,1)-.5,-.5,dm_h(i,2)-.5],l*.6),.018,rc,13,.2,4);}}}
// ---------- concrete, stone and brick bunkers ----------
function hardBunker(B,s,o={}){const A=B.A,ld=prep(A),rb=ld.U.roof?ld.bbOf(ld.part("roof")):ld.bbOf(ld.part("shell").length?ld.part("shell"):ld.H),bb=ld.U.base?ld.bbOf(ld.part("base")):rb,X0=rb[0],X1=rb[3],Z0=rb[2],Z1=rb[5],Y1=rb[4],cx=(X0+X1)/2,cz=(Z0+Z1)/2,hx=(X1-X0)/2,hz=(Z1-Z0)/2,sc=cl(Math.min(hx,hz)/2.6,.55,1.5),m=s<4?s-1:2,sd=A.k.charCodeAt(1)+A.k.charCodeAt(A.k.length-1)*3,fl=sd%2?1:-1;
  const pt=(u,w)=>[X0+(X1-X0)*u,cz+hz*w*fl],dn=(u,w)=>[[pt(u,w)[0],Y1+6,pt(u,w)[1]],[0,-1,0]];
  if(s<4){ // [ray origin, direction, radius at 75 / 50 / 25 %, options]
    const S=[[...dn(.62,.3),[.42,.55,.7],{}],[...dn(.24,-.5),[.36,.48,.62],{}],
      [[X1+4,Y1+2.6,cz+hz*.12*fl],[-1,-.62,0],[0,.5,.9],{k:.15,smoke:1}],[[cx+hx*.1,Y1*.6,cz+(hz+5)*fl],[0,-.05,-fl],[.34,.46,.6],{}],
      [[X0-4,Y1+3,cz-hz*.55*fl],[1,-.72,.05*fl],[0,.46,.72],{k:.15}],[[X1+5,Y1*.32,cz-hz*.45*fl],[-1,0,.06*fl],[.32,.42,.56],{}],
      [...dn(.44,-.08),[0,0,.95],{fire:1,smoke:2,dark:.7,chd:.5,cracks:4}],[[X0-5,Y1*.72,cz+hz*.2*fl],[1,-.04,-.1*fl],[0,.36,.5],{}],[[cx-hx*.4,Y1+5,cz-(hz+3.5)*fl],[0,-1,.72*fl],[0,0,.7],{k:.15}]];
    for(const[o0,d,r,q]of S)if(r[m]>0)spall(B,o0,d,r[m]*sc*(o.r||1),q);
    // the guns: smoke-blackened openings, then barrels knocked askew and drooping
    for(const i of ofType(B,"mg")){const g=B.bb(i);B.scorch((g[0]+g[3])/2,(g[1]+g[4])/2+.3,(g[2]+g[5])/2,[.9,1.3,1.8][m]*Math.max(.7,sc));}guns(B,[0,.12,.3][m],[0,.07,.3][m],0,[.1,.3,.6][m]);
    B.crater(X1+2.2*sc,cz+hz*.8*fl,.7*sc);B.blast(X1+1,cz-hz*fl,2.2,s,{sc:.5});if(s>=2){B.crater(cx-hx*.2,cz-(hz+2.4)*fl,.8*sc);B.blast(X0-2,cz+hz*.6,2.4,s,{sc:.5});B.smoke(cx,Y1+.2,cz);}if(s>=3){B.crater(X1+3.4*sc,cz-hz*.5*fl,.9*sc);B.blast(X0-4.5,cz+hz*.4,2.6,3,{sc:.5});B.soot=.06;}return;}
  // the ruin: the roof slab broken and fallen in, the walls bitten down, the inside a pit of rubble
  B.soot=.16;const P=B.P,rt=ld.part("roof");let ry0=Y1;for(const t of rt)for(let j=0;j<3;j++)ry0=Math.min(ry0,P[t*9+j*3+1]);const th=cl((Y1-ry0)*.7,.35,.9);for(const nm of["roof","void","emb","mantlet","rubble"])kill(B,nm);
  // whatever stood or grew on the roof goes with it
  for(let t=0;t<A.nT;t++){if(B.dead[t]||A.bodies[A.lab[t]]&&A.bodies[A.lab[t]].t==="mg")continue;const a=t*9,y=(P[a+1]+P[a+4]+P[a+7])/3,x=(P[a]+P[a+3]+P[a+6])/3,z=(P[a+2]+P[a+5]+P[a+8])/3;if(y>ry0+.05&&x>X0-.3&&x<X1+.3&&z>Z0-.3&&z<Z1+.3&&!(HARD[Math.floor(A.X[t*6+1])]&&!ld.dec[t]&&y<=(o.keepTo??0)))B.dead[t]=1;}for(let i=0;i<A.bodies.length;i++){const b=A.bodies[i];if(b.t!=="mg"&&b.R.every(([i0,i1])=>B.dead[i0]&&B.dead[i1-1]))B.gone[i]=1;}guns(B,.5,.55,o.gdrop??Math.max(0,ry0-1.5),.7);
  const wt=o.wall??ry0,ix=o.ix??cx,iz=o.iz??cz,rx=(o.rx??hx*.66),rz=(o.rz??hz*.66),ry=Math.max(.5,wt-.5);B.floor=.2;
  B.hole(ix,wt+.1,iz,rx,ry,rz,{rough:.34,raft:0,smoke:2,fire:1});bowl(B,[ix,wt+.1,iz],[rx,ry,rz],{nu:16,nv:9,pad:.48,dark:.75,tone:.55,ch:.35,chd:.55,bars:10,n:[0,1,0],amp:.3});
  for(const[u,w,r]of[[.92,.5,.95],[.12,-.75,.85],[.5,.95,.7],[.6,-.95,.75]]){const q=pt(u,w),h=ray(B,ld.H,[q[0],wt+5,q[1]],[0,-1,0]);if(h&&B.holes.length<DMG.NH){const r2=r*sc,c=[q[0]+(q[0]-cx)*.12,h.p[1]+.1,q[1]+(q[1]-cz)*.12];B.hole(c[0],c[1],c[2],r2,r2*1.1,r2,{rough:.14,raft:0,smoke:0});bowl(B,c,[r2,r2*1.1,r2],{bars:5,dark:.5,n:[0,1,0]});}}
  // slabs: one tipped into the pit, one slid off the front, one leaning on the back wall, smaller ones between
  const pol=(a,b,seed)=>Array.from({length:9},(_,i)=>{const t=i/9*TAU+.4,q=.62+.6*dm_h(i,seed);return[Math.cos(t)*a*q,Math.sin(t)*b*q];}),put=(Pg,x,y,z,yaw,tx,tz)=>slab(B,Pg,th,new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tx,yaw,tz,"YXZ")).setPosition(x,y,z));
  put(pol(rx*.62,rz*.6,1),ix+rx*.12,wt-ry*.42,iz-rz*.1*fl,.3*fl,.12,.36);put(pol(rx*.4,rz*.42,2),ix-rx*.45,wt-ry*.3,iz+rz*.4*fl,1.1,-.42,.1);put(pol(hx*.36,hz*.5,3),X1+hx*.2,Math.min(wt,1.5)*.42+.1,cz-hz*.3*fl,.12*fl,.06,-.62);put(pol(hx*.3,hz*.32,4),cx-hx*.1,.12+th*.4,cz+(hz+.9)*fl,.6,.3*fl,.1);
  B.rubble(ix,iz,Math.min(rx,rz)*.8,.5,{code:6,bits:14,bl:.4,bh:.24,bw:.3,sx:rx/Math.min(rx,rz),sz:rz/Math.min(rx,rz),y:Math.max(.1,wt-ry-.05),ch:.4});chunks(B,X1+1,.03,cz,2.2*sc,9,{s:.3*sc});chunks(B,cx,.03,cz+(hz+1)*fl,2*sc,8,{s:.28*sc});chunks(B,X0-.6,.03,cz-hz*.5*fl,1.6*sc,6,{s:.26*sc});
  B.rebar(ix+rx*.5,wt-.2,iz+rz*.5,.6,4);B.fell(cx,cz,Math.max(hx,hz)+4,["crate","prop","drum","lamp","pole","rod","man"],{gone:.3});B.blast(X1+1,cz-hz,2.6,3,{sc:.5}).blast(X0-2.5,cz+hz*.5,2.8,3,{sc:.5});
  B.crater(X1+2.4*sc,cz+hz*.8*fl,.95*sc).crater(cx-hx*.2,cz-(hz+2.6)*fl,.9*sc).crater(X1+3.6*sc,cz-hz*.6*fl,.8*sc).scorch(ix,wt,iz,Math.max(rx,rz)*1.2).fire(ix,Math.max(.6,wt-ry*.6),iz).smoke(ix+rx*.3,wt,iz,2);}
// ---------- logs under earth ----------
function lay(B,i,x,z,yaw,o={}){const bb=B.bb(i),c=[(bb[0]+bb[3])/2,(bb[1]+bb[4])/2,(bb[2]+bb[5])/2],up=bb[4]-bb[1]>Math.max(bb[3]-bb[0],bb[5]-bb[2]),R=new THREE.Matrix4().makeRotationY(yaw).multiply(new THREE.Matrix4().makeRotationZ((up?Math.PI/2:0)+(o.tilt||0)));B.xf(i,new THREE.Matrix4().makeTranslation(x-c[0],0,z-c[2]).multiply(about(c,R)));const b2=B.A.bodies[i].cb;B.xf(i,new THREE.Matrix4().makeTranslation(0,(o.y??.05)-b2[1],0));B.char(i,o.ch??.5);}
// a log broken in two: the body goes, two splintered halves lie where it was
function snap(B,i,o={}){const bb=B.bb(i),c=[(bb[0]+bb[3])/2,(bb[1]+bb[4])/2,(bb[2]+bb[5])/2],dx=bb[3]-bb[0],dy=bb[4]-bb[1],dz=bb[5]-bb[2],ax=o.flat?[Math.cos(dm_h(i,1)*6),0,Math.sin(dm_h(i,1)*6)]:dy>dx&&dy>dz?[0,1,0]:dx>dz?[1,0,0]:[0,0,1],L=Math.max(dx,dy,dz)/2,r=Math.max(.08,Math.min(dx,dy,dz)/2),k=B.pal(12,i),col=[k[0]*.8,k[1]*.8,k[2]*.8],h=dm_h(i,5),dr=o.drop??.3;B.kill(i);if(o.flat){c[1]=.16;c[0]+=(dm_h(i,2)-.5)*1.5;c[2]+=(dm_h(i,4)-.5)*1.5;}
  for(const sg of[-1,1]){const a=ad(c,ax,sg*L),b=ad(ad(c,ax,sg*L*(.12+h*.2)),[0,-1,0],dr*(.6+dm_h(i,sg+3))),t=ad(ad(b,ax,-sg*r*2.2),[0,-1,0],.02);b[1]=Math.max(r,b[1]);t[1]=Math.max(r*.5,t[1]);if(ax[1])a[1]=Math.max(.05,a[1]);B.M.bar(a,b,r,col,12,.35+h*.3,6);B.M.bar(b,t,r*.9,[k[0]*1.15,k[1]*1.1,k[2]],12,.1,4);B.M.bar(b,ad(t,[0,r,0],1),r*.4,[k[0]*1.2,k[1]*1.15,k[2]],12,.1,3);}
  B.planks(c[0],c[2],.9,5,{code:12,len:.55,w:.07,th:.035,y:Math.max(0,c[1]-dr-.3),prop:.2});}
function dent(B,x,z,r,dep,o={}){const E=prep(B.A).E,h=ray(B,E,[x,12,z],[0,-1,0]),y=h?h.p[1]:.3;B.sag(x,z,r,dep,o.y0??.12,(o.y0??.12)+.5,{min:.05});B.charBox(x-r*1.2,x+r*1.2,z-r*1.2,z+r*1.2,o.ch??.75,.02);B.rubble(x+r*.7,z-r*.5,r*.45,.1,{code:10,bits:7,bl:.22,bh:.14,bw:.18,y:Math.max(0,y-dep*.5-.1)});if(o.sc!==0)B.scorch(x,Math.max(.2,y-dep),z,r*1.3);}
function logBunker(B,s,o={}){const A=B.A,ld=prep(A),eb=ld.bbOf(ld.E.length?ld.E:ld.H),cx=o.cx??(eb[0]+eb[3])/2,cz=(eb[2]+eb[5])/2,R=Math.min(eb[3]-eb[0],eb[5]-eb[2])/2,H=eb[4],logs=ofType(B,"parked"),front=logs.filter(i=>{const b=B.A.bodies[i].bb;return(b[0]+b[3])/2>cx+R*.3;}),fx=front.length?B.A.bodies[front[0]].bb[3]:cx+R;
  if(s<4){dent(B,cx-R*.25,cz+R*.3,R*.42,[.25,.4,.5][s-1]*Math.min(1,H));B.crater(fx+1.6,cz-R*.6,.7);B.scorch(fx,H*.5,cz,[.8,1.2,1.6][s-1]);guns(B,[0,.2,.5][s-1],[0,.1,.35][s-1],0,.3);
    if(front.length){const i=front[front.length>2?2:front.length-1];B.xf(i,about([B.bb(i)[0],B.bb(i)[1],B.bb(i)[2]],new THREE.Matrix4().makeRotationX(.05*s).multiply(new THREE.Matrix4().makeRotationY(.06*s))));B.char(i,.3);}
    if(s>=2){dent(B,cx+R*.1,cz-R*.5,R*.4,.45*Math.min(1,H));if(front.length>1)snap(B,front[1],{drop:.25});B.crater(cx-R*.3,cz+R+1.4,.8);B.blast(fx+.5,cz,2,2,{sc:.5});B.smoke(cx,H*.7,cz);}
    if(s>=3){dent(B,fx-R*.45,cz+R*.15,R*.55,.8*Math.min(1,H),{ch:.9});for(const i of front.slice(2,5))if(!B.gone[i])dm_h(i,2)>.5?snap(B,i,{drop:.4}):lay(B,i,fx+.6+dm_h(i,4),cz+(dm_h(i,6)-.5)*R,dm_h(i,8)*3,{ch:.6});B.fire(fx-.5,H*.4,cz,.8);B.crater(fx+2.6,cz+R*.5,.9);B.soot=.08;B.charBox(eb[0],eb[3],eb[2],eb[5],.35,.02);}return;}
  B.soot=.2;B.sag(cx,cz,R*1.25,H*(o.keep??.62),.1,.7,{min:.06});for(const i of ofType(B,"mg"))B.kill(i);kill(B,"void");kill(B,"helmet");
  for(const i of logs){const h=dm_h(i,7);if(h<.28)B.kill(i);else if(h<.5)snap(B,i,{drop:.05,flat:1});else{const a=h*40,d=R*(.75+dm_h(i,3)*.6);lay(B,i,cx+Math.cos(a)*d,cz+Math.sin(a)*d,dm_h(i,5)*6,{ch:.55+h*.4,y:.05+(d<R?H*.16:0),tilt:(dm_h(i,9)-.5)*.3});}}
  dent(B,cx+R*.15,cz,R*.6,H*.3,{ch:.95,y0:.05});B.charBox(eb[0]-1,eb[3]+1,eb[2]-1,eb[5]+1,.6,.02);B.planks(cx+R*.3,cz,R*.9,12,{code:12,len:.7,w:.08,th:.04,prop:.25});B.beams(cx,cz,R*.7,4,{len:1.6,h:.7,rad:.07,col:"#2e251b"});
  B.fell(cx,cz,R+3,["crate","prop","drum","lamp","pole","rod","man"],{gone:.3});B.blast(fx+.5,cz,2.6,3,{sc:.5});B.crater(fx+1.8,cz-R*.6,.95).crater(cx-R*.3,cz+R+1.5,.9).crater(cx-R-1.2,cz-R*.4,.8).fire(cx+R*.2,.5,cz,.8).smoke(cx,.6,cz,2);}
// ---------- open gun pits and sandbagged posts ----------
function pit(B,s,o={}){const A=B.A,gun=ofType(B,"yardGun");for(const i of gun)B.gone[i]=1;try{pit0(B,s,o);}finally{for(const i of gun)B.gone[i]=0;}if(s>=3)for(const i of gun){const h=dm_h(i,2);B.tip(i,1.2+h,s<4?.14:.34+h*.14,{centre:1,yaw:s<4?.1:.5+h,drop:s<4?0:1});B.char(i,s<4?.5:.75);}
  const net=c=>Math.floor(c.code)===17;if(A.cloth.some(net)){if(s===3)B.flat(net,0,-.5,0,-1,2.4,{over:["yardGun","bag"],box:[-4,4,-4,4],keep:.5,lump:.2}).hole(1,2.6,1.5,1.4,1,1.4,{raft:0,rough:.4,smoke:0});if(s===4)B.flat(net,-999,0,1,0,1,{over:["yardGun","bag"],box:[-4,4,-4,4],keep:.4,lump:.2}).hole(-1,1,.5,1.5,1.4,1.3,{raft:0,rough:.5,smoke:0});else if(s===2)B.hole(1,2.6,1.5,.9,1,.9,{raft:0,rough:.4,smoke:0});}}
function pit0(B,s,o={}){const A=B.A,ld=prep(A),R=o.R||3,gun=[],T=["crate","prop","drum","man","pole","rod","lamp"];
  if(s<4){B.blast(R*.75,R*.7,2.3,s,{sc:.6}).scorch(R*.3,.3,R*.4,1.3).crater(R+1.8,-R*.6,.8);if(ld.H.length>40){spall(B,[R+5,.6,-R*.45],[-1,-.02,.02],.3,{cracks:1});if(s>=2)spall(B,[R*.4,.6,R+5],[-.05,-.02,-1],.34,{cracks:1});if(s>=3)spall(B,[R+5,.7,R*.5],[-1,-.05,-.05],.42,{cracks:2});}
    if(s>=2){B.blast(R*.9,-R*.35,2.5,2.2,{sc:.6}).crater(R*.35,-R*.55,.7).bags(R+.8,-R*.3,1.1,4).sag(R*.95,-R*.35,1.6,.3,.08,.5).crater(-R*.4,R+1.6,.8);for(const i of gun)B.char(i,.3);B.smoke(.3,.9,0);}
    if(s>=3){B.blast(-R*.3,R*.95,2.7,3,{sc:.6}).blast(R*.75,R*.72,2.4,3,{sc:.5}).sag(-R*.3,R,1.7,.3,.08,.5).bags(-R*.3,R+1,1.2,5).crater(-R*.55,-R*.3,.8).fire(R*.5,.5,R*.5,.7).scorch(0,.3,0,2.2);B.soot=.08;}return;}
  B.soot=.2;
  // some of the concrete blocks of the wall pushed over
  for(const nm in ld.U)if(nm.startsWith("blk"))for(const u of ld.U[nm]){const b=dm_bb(B.P,[[u.i0,u.i1]]),c=[(b[0]+b[3])/2,0,(b[2]+b[5])/2],h=dm_h(c[0]*3,c[2]),a=Math.atan2(c[2],c[0]);if(h<.55){const ax=V3(-Math.sin(a),0,Math.cos(a)),out=[c[0]+Math.cos(a)*.3,0,c[2]+Math.sin(a)*.3];rxf(B,u,about(out,new THREE.Matrix4().makeRotationAxis(ax,-(h<.25?1.5:.4+h))));for(let v=u.i0*3;v<u.i1*3;v++)B.D[v*2+1]=.35;}}
  if(ld.H.length>40){spall(B,[R+5,.6,-R*.45],[-1,-.02,.02],.4,{cracks:1});spall(B,[R*.4,.6,R+5],[-.05,-.02,-1],.42,{cracks:1});chunks(B,R*.7,.03,R*.3,2,7,{s:.26,code:A.pal[15]?15:6});}
  B.fell(0,0,R+2.5,T,{gone:.3,throw:2.4});B.blast(R*.8,R*.5,2.8,3,{sc:.5}).blast(-R*.4,-R*.85,2.8,3,{sc:.5}).blast(-R*.9,R*.4,2.2,2.4,{sc:.5});
  B.sag(R*.9,R*.2,2,.35,.08,.5).sag(-R*.5,-R*.8,2,.35,.08,.5).bags(R+.6,R*.3,1.4,5).bags(-R*.6,-R-.3,1.3,4).crater(R*.3,-R*.5,1).crater(-R*.5,R*.45,.9).crater(R+1.8,-R*.7,1).scorch(0,.4,0,R*.8).fire(.4,.8,.2).fire(R*.5,.5,R*.55,.7).smoke(0,1.2,0,2);}
// a roofed sandbag post: the roof goes first
function post(B,s,o={}){const A=B.A,ld=prep(A),R=o.R||2.2,logs=ofType(B,"parked"),top=A.bb[4];
  if(s<4){B.blast(R*.9,R*.5,2.2,s,{sc:.6}).crater(R+1.6,-R*.7,.7).scorch(R*.6,1,0,1.1);if(A.runs.length)B.boards(.3,top-.3,.4,2.2,[.3,.5,.7][s-1]);else if(logs.length){const i=logs[2%logs.length];B.char(i,.4);if(s>=2)snap(B,logs[1],{drop:.5});}
    if(s>=2){B.blast(-R*.6,-R*.8,2.4,2,{sc:.6}).bags(R+.7,R*.2,1,4).crater(-R-1.2,R*.5,.8);if(A.runs.length)B.roofHit(.4,top-.3,.3,1,{frac:.5});else dent(B,.2,.2,1.1,.5,{y0:1.2});guns(B,.25,.1,0,.3);B.smoke(0,top,0);}
    if(s>=3){B.blast(R*.2,R,2.6,3,{sc:.6}).bags(-R*.4,R+.8,1.1,5).fire(.3,1,.2,.7);if(A.runs.length)B.roofHit(-.5,top-.3,-.4,1.4,{frac:.7});else{for(const i of logs.slice(3,6))if(!B.gone[i])snap(B,i,{drop:.9});dent(B,-.3,-.3,1.5,.9,{y0:1.2,ch:.9});}guns(B,.5,.35,0,.5);B.soot=.08;}return;}
  B.soot=.2;if(A.runs.length){for(const r of A.runs){B.dead.fill(1,r.i0,r.i1);for(let j=0;j<r.nb;j++)B.gone[r.b0+j]=1;}B.sheets(.3,.2,R*.8,4,{code:8,len:1.8});}else{kill(B,"earth");for(let t=0;t<A.nT;t++)if(!B.dead[t]&&A.lab[t]<0&&B.P[t*9+1]>1.9)B.dead[t]=1;B.rubble(.2,-.1,R*.7,.3,{code:10,bits:10,bl:.3,bh:.18,bw:.24});for(const i of logs)dm_h(i,3)<.4?B.kill(i):lay(B,i,(dm_h(i,5)-.5)*R*1.6,(dm_h(i,7)-.5)*R*1.6,dm_h(i,9)*6,{y:.12,ch:.7});}
  // what lay on the roof comes down with it
  for(let i=0;i<A.bodies.length;i++){if(B.gone[i])continue;const b=B.bb(i);if(b[1]>.95&&A.bodies[i].t!=="pole")B.xf(i,new THREE.Matrix4().makeTranslation((dm_h(i,1)-.5)*.8,.05-b[1]+dm_h(i,2)*.15,(dm_h(i,3)-.5)*.8));}
  for(const i of ofType(B,"mg"))B.kill(i);B.fell(0,0,R+2.5,["crate","prop","drum","man","pole","rod","lamp"],{gone:.3,throw:2});B.blast(R*.8,R*.5,2.8,3,{sc:.5}).blast(-R*.4,-R*.85,2.8,3,{sc:.5}).blast(-R*.9,R*.4,2.4,3,{sc:.5});
  B.bags(R+.5,R*.3,1.3,5).bags(-R*.6,-R-.3,1.2,4).bags(0,0,R*.7,4).crater(R+1.6,-R*.7,.9).crater(-R-1,R*.5,.9).scorch(0,.4,0,R).fire(.3,.6,.1).smoke(0,1,0,2);}
// ---------- the mortar pit: a boarded hole with a bank of spoil round it. Shells crater the bank and throw its bags about, stave in the
// boards a bay at a time, burn the net; the crew goes man by man, the tube is knocked askew, then lies beside its plate; at the end a burnt hole ----------
function mortarPit(B,s){const A=B.A,ld=prep(A),Ri=1.9,gi=Math.asin(.6/Ri),A0=Math.PI+gi,A1=3*Math.PI-gi,NS=14,RY=M=>new THREE.Matrix4().makeRotationY(M),
  named=n=>A.bodies.map((b,i)=>b.u&&b.u.nm===n&&!B.gone[i]?i:-1).filter(i=>i>=0),mid=i=>{const b=B.bb(i);return[(b[0]+b[3])/2,(b[2]+b[5])/2];},
  kind=ld.U.cap?"stone":A.runs.length?"iron":ld.U.frond?"pali":ld.U.sod?"log":"plank",net=c=>Math.floor(c.code)===17,
  bayAt=(x,z)=>{let t=Math.atan2(z,x);while(t<A0)t+=TAU;return cl(Math.floor((t-A0)/(A1-A0)*NS),0,NS-1);},
  // a bay of the wall stove in: what held the earth is gone from it and lies broken at its foot
  stove=(x,z,n=1)=>{const b0=bayAt(x,z);for(let i=b0;i<b0+n&&i<NS;i++){if(!(ld.U["rev"+i]||[]).some(u=>!B.dead[u.i0]))continue;kill(B,"rev"+i);const a=A0+(A1-A0)*(i+.5)/NS,px=Math.cos(a)*(Ri-.4),pz=Math.sin(a)*(Ri-.4),h=dm_h(i,3);
      if(kind==="iron")B.sheets(px,pz,.35,2,{code:8,len:.85,w:.55});else if(kind==="stone"){chunks(B,px,.1,pz,.55,7,{code:15,s:.2});for(const u of ld.U.cap||[]){const c=dm_bb(B.P,[[u.i0,u.i1]]),cx=(c[0]+c[3])/2,cz=(c[2]+c[5])/2;if(Math.hypot(cx-px*1.25,cz-pz*1.25)<.75&&c[1]>.5)rxf(B,u,new THREE.Matrix4().makeTranslation(-cx*.28*(1+dm_h(cx,cz)),.1-c[1],-cz*.28*(1+dm_h(cz,cx))));}}
      else if(kind==="plank")B.planks(px,pz,.45,4,{code:16,len:.7,w:.2,th:.035,prop:.5,ph:.4,y:.05,ch:.3});
      else{const k=B.pal(kind==="log"?4:12,i),col=[k[0]*.8,k[1]*.8,k[2]*.8];for(let j=0;j<3;j++){const t=a+1.57+(dm_h(i,j)-.5)*1.6,l=.3+dm_h(j,i)*.3,q=[px+(dm_h(i,j+4)-.5)*.5,.2+j*.02,pz+(dm_h(i,j+7)-.5)*.5];B.M.bar([q[0]-Math.cos(t)*l,.2,q[2]-Math.sin(t)*l],[q[0]+Math.cos(t)*l,.2+dm_h(j,3)*.25,q[2]+Math.sin(t)*l],.13,col,kind==="log"?4:12,.3+h*.3,6);}}}},
  hit=(x,z,r,dep)=>dent(B,x,z,r,dep,{y0:.1}),
  man=(x,z)=>{for(const i of ofType(B,"man")){const c=mid(i);if(Math.hypot(c[0]-x,c[1]-z)<.75)B.kill(i);}},
  // the net burnt away round a point
  burn=(x,z,r,ch)=>{for(const c of A.cloth)if(net(c)){const P=B.P;for(let t=c.i0;t<c.i1;t++){const a=t*9,cx=(P[a]+P[a+3]+P[a+6])/3,cz=(P[a+2]+P[a+5]+P[a+8])/3,d=Math.hypot(cx-x,cz-z)/r+(dm_vn(cx*2.3,cz*2.3)-.5)*.5;if(d<1)B.dead[t]=1;}for(let v=c.i0*3;v<c.i1*3;v++)B.D[v*2+1]=Math.max(B.D[v*2+1],ch*(.6+.4*dm_vn(B.P[v*3]*1.7,B.P[v*3+2]*1.7)));}},
  // the mortar turned and leaning on its plate, or thrown down beside it
  mortar=(yaw,roll,lie)=>{const p=[-.16,.15,0],R=RY(yaw).multiply(new THREE.Matrix4().makeRotationX(roll));for(const i of named("tube")){if(lie){B.xf(i,about(p,RY(yaw).multiply(new THREE.Matrix4().makeRotationZ(-1.03))));B.xf(i,new THREE.Matrix4().makeTranslation(.2,.115-B.bb(i)[1],.25));}else B.xf(i,about(p,R));B.char(i,lie?.55:.25);}
    for(const i of named("bipod")){if(lie)B.tip(i,yaw-.9,1.42,{centre:1,yaw:.5,gy:.085});else B.xf(i,about(p,R));B.char(i,lie?.55:.25);}},
  roofBags=()=>{for(let i=0;i<A.bodies.length;i++)if(A.bodies[i].t==="bag"&&!B.gone[i]&&A.bodies[i].bb[1]>1.12)B.kill(i);};
  if(s<4){ // 1: a shell in the bank front right
    hit(-1.15,2.55,.95,.36);B.blast(-1.2,2.4,1.5,s,{sc:.6}).crater(4.5,-1.3,.7).scorch(-1.1,.8,2.3,1.1);burn(1.25,-2.5,.5,.15);
    if(s>=2){ // 2: one behind on the left; a bay stove in, the ammunition number down, the mortar knocked askew, empties thrown about
      hit(2.2,1.75,.95,.36);hit(-1.5,-2.45,1,.4);B.blast(2.3,1.6,1.5,2,{sc:.6}).blast(-1.4,-2.2,1.9,2,{sc:.6}).bags(-2.3,-3.2,.9,4).bags(3,2.3,.8,3).bags(-1.9,3.2,.7,3).crater(-.6,4.6,.8);stove(1.45,1.25,1);man(-1,.52);mortar(.24,.2,0);for(const i of named("empty")){const h=dm_h(i,1);B.tip(i,2.5+h,.5+h,{yaw:.6,gy:.075});}B.smoke(.3,.9,0);burn(1.25,-2.5,.95,.3);}
    if(s>=3){ // 3: front left; three more bays, the loader gone, the tube lying, ammunition boxes over and burning
      hit(1.55,-2.3,1.1,.45);B.blast(1.2,-1.9,2,3,{sc:.6}).blast(.2,1.6,1.3,2.2,{sc:.5});stove(1.3,-1.4,2);stove(-.9,-1.7,1);man(.5,.66);mortar(1.0,0,1);
      for(const i of named("ammo")){if(B.gone[i])continue;const h=dm_h(i,3);B.tip(i,h*6,.9+h*.7,{yaw:h*3,gy:.075,dx:(h-.5)*.4,dz:-.25});B.char(i,.5);}
      B.fire(-.5,.4,1.2,.7).scorch(0,.3,0,2).bags(1.9,-3.2,1,4);B.soot=.08;B.charBox(-2.1,2.1,-2.1,2.1,.4,.02,.3);burn(1.25,-2.4,1.7,.6);
      for(const u of ld.U.frond||[])for(let v=u.i0*3;v<u.i1*3;v++)B.D[v*2+1]=.75;if(A.runs.length){B.boards(.6,1.4,-2.1,1.6,.65);roofBags();B.bags(1,-2.7,.6,2);}}
    return;}
  // the ruin
  B.soot=.2;for(const i of ofType(B,"man"))B.kill(i);for(const n of["tube","bipod"])for(const i of named(n))B.kill(i);kill(B,"floor");kill(B,"way2");kill(B,"frond");
  for(let i=0;i<NS;i++)if(dm_h(i,5)<.7){const a=A0+(A1-A0)*(i+.5)/NS;stove(Math.cos(a),Math.sin(a),1);}
  for(const c of A.cloth)if(net(c)){B.dead.fill(1,c.i0,c.i1);}if(A.cloth.some(net))B.rags(.9,-2.6,1.3,5,{code:17,size:.9});
  if(A.runs.length){for(const r of A.runs){B.dead.fill(1,r.i0,r.i1);for(let j=0;j<r.nb;j++)B.gone[r.b0+j]=1;}B.sheets(.8,-2.3,.9,3,{code:8,len:1.1});roofBags();}
  B.fell(0,0,2.5,["prop","lamp","jerry","pole","rod"],{gone:.35,throw:1.5,ch:.7});
  B.sag(0,0,3.9,.4,.1,.7,{min:.06});hit(2.2,1.4,1.4,.5);hit(-1.3,-2.4,1.4,.5);hit(1.5,-2.2,1.3,.45);hit(-2.3,1.7,1.1,.35);
  B.blast(2.1,1.2,2.4,3,{sc:.5}).blast(-1.2,-2.2,2.4,3,{sc:.5}).blast(1.4,-2,2.2,3,{sc:.5}).blast(-2,1.6,2,2.4,{sc:.5});
  B.bags(3,2,1.2,5).bags(-2.4,-3.2,1.2,5).bags(.4,.3,1.3,4,{ch:.6}).bags(2,-3.2,1,3).crater(.15,0,1.2).crater(4.4,-1.3,.9).crater(-.6,4.5,.85);
  if(kind==="plank"||kind==="iron")B.planks(0,0,1.8,kind==="iron"?6:12,{code:kind==="iron"?12:16,len:.9,w:.2,th:.04,prop:.4,ph:.5,ch:.65});B.beams(0,0,1.5,4,{len:1.1,h:.55,up:.6,rad:.05,col:"#2e251b"});
  {const c=B.pal(13,1),col=[c[0]*.45,c[1]*.45,c[2]*.45];B.M.bar([-.85,.13,.4],[-.2,.2,.72],.064,col,13,.7,7);B.M.bar([-.2,.2,.72],[.22,.46,.66],.062,col,13,.7,7);B.M.bar([.7,.1,-.5],[1.25,.12,.1],.022,col,13,.7,4);B.M.bar([.75,.1,-.1],[1.3,.3,-.5],.022,col,13,.7,4);}
  B.charBox(-4.2,4.2,-4.2,4.2,.6,.02);B.scorch(0,.4,0,3).fire(.2,.5,.1).fire(-.5,.4,1.2,.7).smoke(0,1,0,2);}
// ---------- which bunker is which ----------
const S=DMG.SPEC,cliff=Sc=>(B,s)=>hardBunker(B,s,s<4?{}:{wall:1.35,ix:.35*Sc,rx:2.05*Sc,rz:2*Sc,gdrop:.9});
S.lmg_at=cliff(1);S.lcas_at=cliff(1.5);S.lpil_at=S.linl_at=(B,s)=>hardBunker(B,s,{r:.8});
S.lmg_pa=S.lcas_pa=(B,s)=>hardBunker(B,s);S.lpil_pa=S.linl_pa=(B,s)=>logBunker(B,s);
S.lmg_me=S.lpil_me=(B,s)=>hardBunker(B,s,{r:.8});S.lcas_me=(B,s)=>hardBunker(B,s);S.linl_me=(B,s)=>hardBunker(B,s,{r:.7});
S.lmg_su=S.lpil_su=(B,s)=>logBunker(B,s,{keep:.5});S.lcas_su=(B,s)=>pit(B,s,{R:4.2});S.linl_su=(B,s)=>post(B,s,{R:2.15});
S.lmg_uk=S.lcas_uk=(B,s)=>hardBunker(B,s);S.lpil_uk=(B,s)=>hardBunker(B,s,{r:.8});S.linl_uk=(B,s)=>post(B,s,{R:2.2});
for(const st of["at","pa","me","su","uk"])S["latg_"+st]=(B,s)=>pit(B,s,{R:2.9});
for(const st of["at","pa","me","su","uk"])S["lmor_"+st]=(B,s)=>mortarPit(B,s);
for(const k of["lpil","lmg","lcas","linl"])S[k+"_me"]=S[k+"_at"]; // Italy: German concrete
})();
