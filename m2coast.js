"use strict";
// ---------- Earth banks, dikes and the coasts north of Normandy, from the pieces made in Blender (blender/cities.py, set c_earth) ----------
for(const k of["m2_dt","m2_dk","m2_nc"])m2_SETS[k]=["c_earth"];
// which extra sets a map needs besides its landmarks
{const l0=M2B.load;M2B.load=async function(){await l0.call(M2B);const m=G&&G.M&&G.M.m2;if(m&&((m.dt||[]).length||(m.tr||[]).some(t=>t.k==="dike")||(m.pt||[]).some(p=>p.k==="ncoast")||(m.wk||[]).some(w=>w.v==="coast")))await M2B.set("c_earth");if(m&&(m.wk||[]).some(w=>w.v==="turret"))await M2B.set("c_fort");};}
// pieces of length l laid along a path: [x, y, turn, sx, sy, sz]. off: beside the path; the ends run down into the ground
function m2_along(p,l,off,sy=1,sz=1,seed=1){const L=[];let tot=0;const S=[0];for(let i=1;i<p.length;i++)S.push(tot+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));if(tot<4)return L;const n=Math.max(1,Math.round(tot/(l*.86))),st=tot/n,at=d=>{d=Math.max(0,Math.min(tot,d));let i=1;while(i<p.length-1&&S[i]<d)i++;const u=(d-S[i-1])/((S[i]-S[i-1])||1);return[p[i-1][0]+(p[i][0]-p[i-1][0])*u,p[i-1][1]+(p[i][1]-p[i-1][1])*u];};
 for(let j=0;j<n;j++){const d=(j+.5)*st,a=at(d-st*.5),b=at(d+st*.5),c=[(a[0]+b[0])/2,(a[1]+b[1])/2],q=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=Math.atan2(b[1]-a[1],b[0]-a[0]),nx=-(b[1]-a[1])/q,ny=(b[0]-a[0])/q,f=hsh(j,seed)<.5,e=(j===0||j===n-1)&&n>1?.72:1;L.push([c[0]+nx*off,c[1]+ny*off,t+(f&&!off?Math.PI:0),st*1.17/l,sy*e*(.9+hsh(j,seed+3)*.22),sz*(.94+hsh(j,seed+5)*.14)]);}return L;}
// the banks beside the ditches; dikes along rivers and canals (Suez: sand)
{const d0=m2_ditchMesh;m2_ditchMesh=function(L,snow,sc=1,dike){
  if(dike&&m2b(dike===2?"sandb":"dike")){const A=[];L.forEach((D,i)=>A.push(...m2_along(D.p,17,0,/iwojima$/.test(G.M.id)?.6:sc<1?Math.max(.62,sc*1.25):1,sc<1?Math.max(.6,sc*1.2):1,i+2)));const rl=G.M.rl||[],open=(x,y)=>onLane(x,y)||rl.some(L=>L.some(p=>Math.hypot(p[0]-x,p[1]-y)<9));/* the way through for roads and rails */M2B.tiled(dike===2?"sandb":"dike",A.filter(q=>{for(const d of[-6,0,6])if(open(q[0]+Math.cos(q[2])*d,q[1]+Math.sin(q[2])*d))return false;return true;}),{snow,tint:/iwojima$/.test(G.M.id)?"#334066":""});return;}
  // fighting trenches: the same sandbag walls and boards as on the beaches, laid round corners; they stop at roads and rails
  if(sc<1&&!dike&&typeof ldfx_trench==="function"&&GFX.lv!=="low"){const S=[],rl=G.M.rl||[],bad=(x,y)=>onLane(x,y)||blk(x,y)||(tflag(x,y)&8)||rl.some(P=>P.some(p=>Math.hypot(p[0]-x,p[1]-y)<7))||G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<58);
   for(const D of L){const F=[];for(let i=1;i<D.p.length;i++){const a=D.p[i-1],b=D.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/3));for(let q=i>1?1:0;q<=n;q++)F.push([a[0]+(b[0]-a[0])*q/n,a[1]+(b[1]-a[1])*q/n]);}
    let run=[];const out=()=>{if(run.length>4){const K=run.filter((p,i)=>i%4===0||i===run.length-1);for(let i=1;i<K.length-1;i++){const a=K[i-1],b=K[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,o=(i%2?1.5:-1.5);K[i]=[K[i][0]-(b[1]-a[1])/l*o,K[i][1]+(b[0]-a[0])/l*o];}for(let i=1;i<K.length;i++)S.push([K[i-1][0],K[i-1][1],K[i][0],K[i][1],0,0]);}run=[];};
    for(const p of F){if(bad(p[0],p[1]))out();else run.push(p);}out();}
   if(S.length&&S.length<900){const put={};ldfx_trench({tr:S,sg:1},put);for(const k in put)if(put[k].length){const w=sc_bld(k);tileInst(w.g,w.m,put[k],{tile:240,top:3,rad:6});}}return;}
  d0(L,snow,sc,dike);if(!dike&&m2b("spoil")){const A=[];L.forEach((D,i)=>{for(const s of[-1,1])A.push(...m2_along(D.p,14,s*5.6*sc,1.05*sc,.95*sc,i*2+s+3));});M2B.tiled("spoil",A,{snow});}};}
// a heavy coastal gun of the battery: the building is drawn as the gun in its ring
// The twin turret of Battery 30 is drawn the same way. Both turn to what they shoot at
const m2_GUN={coast:["coastgun","c_earth",.82],turret:["turret","c_fort",.95]};
{const b0=m2_bk;m2_bk=function(b){const q=m2_GUN[b.m2];if(!q||!m2b(q[0]))return b0(b);
  // the barrel follows the target slowly; at rest it looks at the enemy
  return"m2gun_"+b.m2;};
 const g0=baseGeo;baseGeo=function(n,k){if(!k.startsWith("m2gun_"))return g0(n,k);if(BG.has(k))return BG.get(k);const q=m2_GUN[k.slice(6)],G0=M2B.G[q[0]].g,g=new THREE.BufferGeometry(),p=G0.attributes.position.array.slice();for(let i=0;i<p.length;i++)p[i]*=q[2];g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("normal",G0.attributes.normal);g.setAttribute("uv",G0.attributes.uv);g.computeBoundingSphere();
  // the ring stays, the house with its barrel turns: told apart by where the triangles lie
  const P0=G0.attributes.position.array,ix=G0.index.array,A=[],B=[],cg=k==="m2gun_coast",nv=P0.length/3,U=new Int32Array(nv),K={},root=i=>{while(U[i]!==i)i=U[i]=U[U[i]];return i;};
  // pieces that hang together; a piece turns when it is part of the house (near the axis, above the bed) or a barrel
  for(let i=0;i<nv;i++){const h=P0[i*3]+","+P0[i*3+1]+","+P0[i*3+2];U[i]=K[h]===undefined?K[h]=i:K[h];}for(let i=0;i<ix.length;i+=3){const a=root(ix[i]);U[root(ix[i+1])]=a;U[root(ix[i+2])]=a;}
  const C={};for(let i=0;i<nv;i++){const q=root(i),c=C[q]||(C[q]=[0,9,0,-99]),x=P0[i*3],y=P0[i*3+1],z=P0[i*3+2];c[0]=Math.max(c[0],Math.hypot(x,z));c[1]=Math.min(c[1],y);c[2]=Math.max(c[2],Math.abs(z));c[3]=Math.max(c[3],x);}
  const top=i=>{const c=C[root(i)];return c[0]<6.7&&c[1]>(cg?.55:1.2)||c[2]<2.8&&c[1]>1.4&&c[3]>11;};
  for(let i=0;i<ix.length;i+=3)(top(ix[i])?B:A).push(ix[i],ix[i+1],ix[i+2]);const g2=new THREE.BufferGeometry();for(const n of["position","normal","uv"])g2.setAttribute(n,g.attributes[n]);g.setIndex(A);g2.setIndex(B);g2.computeBoundingSphere();
  const mat=M2B.mat(q[1]),o={g,mat,tr:null,am:mat,aims:[{g:g2,pv:[0,0,0],arc:4,hold:1}]};BG.set(k,o);return o;};
 const p0=m2_posts;m2_posts=function(snow){const B=G.blds.filter(b=>m2_GUN[b.m2]),K=B.map(b=>b.m2);B.forEach(b=>b.m2="");try{p0(snow);}finally{B.forEach((b,i)=>b.m2=K[i]);}};}
// a shallow sheet of water on low ground, with the drowned fences and hedges standing in it. It opens round roads, towns and higher ground
function m2_flood(p,M,k,r,lite){const nx=Math.ceil(p.w/7),ny=Math.ceil(p.h/7),P=[],C=[],I=[],wet=(x,y)=>{if(onLane(x,y)||blk(x,y))return 0;const u=Math.min(1-Math.abs(x-p.x)/(p.w/2),1-Math.abs(y-p.y)/(p.h/2)),v=u*3.6+(vnoise(x*.045+p.x,y*.045)-.5)*2.1;let a=clamp(v*3.4-.9,0,1)*clamp(u*14,0,1);for(const c of G.cities)a=Math.min(a,clamp((Math.hypot(c.x-x,c.y-y)-60)/16,0,1));return a;};
 const near=(x,y)=>{let n=0;for(let i=0;i<8;i++)if(onLane(x+Math.cos(i*.785)*7,y+Math.sin(i*.785)*7))n++;return n;};
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=p.x-p.w/2+p.w*i/nx,y=p.y-p.h/2+p.h*j/ny,a=wet(x,y)*(near(x,y)?.0:1),d=vnoise(x*.03,y*.03+9);P.push(x,.09,y);C.push(.022+d*.02,.042+d*.022,.04+d*.018,a*.88);if(i&&j){const q=j*(nx+1)+i;I.push(q,q-1-nx-1,q-1,q,q-nx-1,q-1-nx-1);}}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,4));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:.5,metalness:0,depthWrite:false,side:THREE.DoubleSide}));m.receiveShadow=true;m.renderOrder=1;SCN.add(m);
 const ok=(x,y)=>wet(x,y)>.7&&!near(x,y);
 for(let i=0;i<(lite?3:6);i++){const hor=r()<.5,x0=p.x+(r()-.5)*p.w*.8,y0=p.y+(r()-.5)*p.h*.8,n=8+r()*14|0,a=(hor?0:Math.PI/2)+(r()-.5)*.12;let prev=null;for(let j=0;j<n;j++){const x=x0+Math.cos(a)*(j-n/2)*4.2,y=y0+Math.sin(a)*(j-n/2)*4.2;if(!ok(x,y)||r()<.1){prev=null;continue;}const h=1.1+r()*.35,tx=(r()-.5)*.3;k.bar("log|#5a4c3a",[x,0,y],[x+tx,h,y+(r()-.5)*.3],.12,.1,5);if(prev&&r()<.8)k.bar("log|#6a5a46",[prev[0],prev[1]*.75,prev[2]],[x+tx*.7,h*.75,y],.05,.05,4);prev=[x+tx,h,y];}}
 for(let i=0;i<(lite?10:26);i++){const x=p.x+(r()-.5)*p.w*.9,y=p.y+(r()-.5)*p.h*.9;if(!ok(x,y))continue;for(let j=0;j<7;j++){const a=r()*6.283,d=r()*1.1;k.bar(j%2?"#7d7a44":"#5f6a36",[x+Math.cos(a)*d,0,y+Math.sin(a)*d],[x+Math.cos(a)*(d+.25),.8+r()*.9,y+Math.sin(a)*(d+.25)],.05,.01,3);}}}
M2_PT.flood=(p,M,T,lite)=>{const k=m2_kit((p.x|0)+17);m2_flood(p,M,k,rng(p.x|0),lite);m2_add(k,30000);};
// the shore between the beaches
M2_PT.ncoast=(p,M,T,lite)=>{const m=M.m2,L=G.ld,sg=L?L.sg:1,sh=x=>ld_sh(M,clamp(x,0,W)),X=(m.sdL||[]).slice().sort((a,b)=>a-b);
 // the dike: one line for every stretch
 let run=[];const R=[];X.forEach((x,i)=>{if(i&&x-X[i-1]>23){R.push(run);run=[];}run.push(x);});if(run.length)R.push(run);
 for(const r of R){const P=[];for(let x=r[0]-9;x<=r[r.length-1]+9;x+=6)P.push([x,sh(x)[1]+sg*8]);if(p.s==="lc"&&m2b("seadike")){const A=m2_along(P,20,0,1,.86,3);for(const q of A){q[2]=Math.atan2(Math.sin(q[2]),Math.cos(q[2]));if(Math.abs(q[2])>1.6)q[2]+=Math.PI;if(sg>0)q[2]+=Math.PI;q[4]=1;q[5]=.86;}M2B.tiled("seadike",A);
   // the dike ends in a rounded head of stone at the beach
   const E=[P[0],P[P.length-1]];if(m2b("crag"))M2B.tiled("crag",E.map((e,i)=>[e[0],e[1],i,.42,.36,.5]));}
  else if(p.s==="ge"&&m2b("dike"))M2B.tiled("dike",m2_along(P,17,0,1.25,1.35,5));}
 // brushwood fences on the flats
 if(p.s==="ge"&&m2b("groyne")){const A=[],inB=x=>L&&L.beaches.some(b=>Math.abs(x-b.x)<b.w/2+26);for(let x=30;x<W-20;x+=64){if(inB(x))continue;for(let j=0;j<3;j++)A.push([x+Math.sin(x)*3+j*.7,sh(x)[1]-sg*(9+j*16.5),Math.PI/2+.04,1,1,1]);if(!inB(x+32)&&!inB(x+64))for(let j=0;j<3;j++)A.push([x+11+j*18,sh(x+11+j*18)[1]-sg*(44+Math.sin(x+j)*1),0,.98,1,1]);}M2B.tiled("groyne",A);}};
// what is laid on the ground picture
{const p0=m2_paint;m2_paint=function(o){p0(o);const M=o.M,m=M&&M.m2;if(!m)return;const{g,k,ctl,blob}=o,r=rng(33);
 if(m.villa&&m.villa.length){// Gold: the promenade, paved streets and yards
  const F=m.flip?1:0,X=q=>F?W-q:q,V=m.villa.map(q=>[X(q[0]),q[1]]),xs=V.map(q=>q[0]),ys=V.map(q=>q[1]),x0=Math.min(...xs)-14,x1=Math.max(...xs)+14,y0=Math.min(...ys)-46,y1=Math.max(...ys)+12,cx=(x0+x1)/2;g.lineCap="round";
  const st=(P,w,cl,al)=>{g.globalAlpha=al;g.strokeStyle=cl;g.lineWidth=w*k;g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0]*k,q[1]*k):g.moveTo(q[0]*k,q[1]*k));g.stroke();};
  for(let i=0;i<120;i++)blob(x0+r()*(x1-x0),y0+36+r()*(y1-y0-36),9+r()*12,["#a39b8b","#968e7e","#8a8a62"][i%3],.4);const L=[[[x0,y0+34.5],[x1,y0+34.5],9],[[x0+6,y0+63],[x1-6,y0+63],10],[[x0+22,y0+94],[x1-22,y0+94],9],[[cx,y0+30],[cx,y1+40],13],[[cx-60,y0+30],[cx-60,y1],9],[[cx+60,y0+30],[cx+60,y1],9]];
  for(const[a,b,w]of L)st([a,b],w+3,"#8b8374",.55);for(const[a,b,w]of L)st([a,b],w,"#b3ab9a",.9);for(const[a,b,w]of L){g.setLineDash([.6*k,.9*k]);st([a,b],w*.92,"#a29a89",.35);g.setLineDash([]);ctl(0,(a[0]+b[0])/2,(a[1]+b[1])/2,1,1);}g.globalAlpha=1;}
 for(const p of m.pt){
  if(p.k==="flood"){for(let i=0;i<34;i++)blob(p.x+(r()-.5)*p.w*.86,p.y+(r()-.5)*p.h*.86,10+r()*16,["#3f4a34","#4a5238","#38432f"][i%3],.35);}
  if(p.k==="drain"){g.lineCap="round";const hor=p.w>=p.h;for(let i=0;i<(hor?p.w:p.h)/17;i++){const u=-(hor?p.w:p.h)/2+i*17+4,q=(hor?p.h:p.w)/2-r()*10;let on=0;for(const[w,c,a]of[[4.6,"#4c5230",.6],[2.1,"#26302e",.95],[.7,"#7f9296",.55]]){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w*k;g.beginPath();on=0;for(let v=-q;v<=q;v+=3){const x=hor?p.x+u+Math.sin(v*.03)*1.5:p.x+v,y=hor?p.y+v:p.y+u;if(blk(x,y)||onLane(x,y)||onLane(x+5,y)||onLane(x-5,y)||onLane(x,y+5)||onLane(x,y-5)||(G.cities||[]).some(c=>Math.hypot(c.x-x,c.y-y)<66)){on=0;continue;}on?g.lineTo(x*k,y*k):g.moveTo(x*k,y*k);on=1;}g.stroke();}}g.globalAlpha=1;}
  if(p.k==="ncoast"&&M.beach){const L=G&&G.ld,sg=L?L.sg:1;
   if(p.s==="ge"){// runnels in the mud
    for(let x=10;x<W;x+=13+r()*16){const y0=ld_sh(M,clamp(x,0,W))[1]+sg*(4+r()*10);let X=x,Y=y0;const P=[[X,Y]];for(let j=0;j<11;j++){X+=(r()-.5)*7;Y-=sg*(3+r()*2);P.push([X,Y]);}for(const[w,c,a]of[[3.4,"#4a4436",.35],[1.5,"#5f6a66",.6]]){g.globalAlpha=a;g.strokeStyle=c;g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0]*k,q[1]*k):g.moveTo(q[0]*k,q[1]*k));g.lineWidth=w*k*(.7+r()*.6);g.stroke();}}g.globalAlpha=1;}
   if(p.s==="dk")for(let i=0;i<90;i++){const x=r()*W,s=ld_sh(M,clamp(x,0,W))[1]+sg*(20+r()*r()*130);if(!onLane(x,s))blob(x,s,8+r()*20,["#d8c99e","#cdbb8c"][i%2],.4);}}}};}
// parked aircraft on the airfields: the game's own fighters and bombers, standing on their wheels beside the strip
{const s0=M2_PT.strip;M2_PT.strip=function(p,M,T,lite){const n=/iwojima$/.test(M.id)?"jp":M.id==="crete"?"uk":0;if(!n||p.raw)return s0(p,M,T,lite);const pl=m2_plane;let q=[];m2_plane=(k,c)=>{};
 try{s0(p,M,T,lite);}finally{m2_plane=pl;}
 const r=rng((p.x|0)+5),ca=Math.cos(p.a||0),sa=Math.sin(p.a||0),N=lite?3:6;for(let i=0;i<N;i++){const t=i%4===3?"b":"f";let pm;try{pm=nvfx_planeModel(n,t);}catch(e){return;}const u=-p.l*.4+p.l*.8*i/(N-1),v=(i%2?-1:1)*(p.w*.5+10),x=p.x+u*ca-v*sa,y=p.y+u*sa+v*ca;if(blk(x,y)||onLane(x,y)||G.blds.some(b=>Math.hypot(b.x-x,b.y-y)<16))continue;
  const S=(t==="b"?19:11.5)/pm.span,m=new THREE.Mesh(pm.h,pm.mh);m.scale.set(S,S,S);m.rotation.y=-(p.a||0)+(i%2?-1:1)*(Math.PI/2)+(r()-.5)*.35;m.rotation.order="YXZ";m.rotation.z=.09;m.position.set(x,.55-pm.lo*S,y);m.castShadow=m.receiveShadow=true;SCN.add(m);}};}
// ships that only lie there: the game's own cruisers, as in the naval battles. Full detail near the camera, one light mesh far away. They take no part in the fight
const m2_SH={L:[],sc:null};
function m2_moor(n,x,y,a,sc,o={}){if(m2_SH.sc!==SCN){m2_SH.sc=SCN;m2_SH.L=[];}const low=GFX.lv==="low",g=new THREE.LOD(),mk=lod=>{const s=shipObj(n,"cruiser",{lod,scale:sc,shadow:!RN.low});s.rotation.order="YXZ";if(o.list)s.rotation.x=o.list;if(o.trim)s.rotation.z=o.trim;return s;};
 const lo=mk(1);let hi=null;if(!low){hi=mk(0);g.addLevel(hi,0);g.addLevel(lo,230);}else g.addLevel(lo,0);g.position.set(x,o.dy||0,y);g.rotation.y=-a;SCN.add(g);if(!o.list)m2_SH.L.push(hi||lo);return g;}
{const s0=m2_ship,d0=M2_PT.dday;let grab=null;m2_ship=function(k,l,kind){if(grab&&typeof shipObj==="function"){grab.push(l);return;}return s0(k,l,kind);};
 // the bombardment line off Normandy: American cruisers in the west, British in the east
 M2_PT.dday=function(p,M,T,lite){grab=[];try{d0(p,M,T,lite);}finally{const n=grab.length;grab=null;const L=G.ld,top=L?L.top:true,r=rng(45),N=lite?8:15;if(n)for(let i=0;i<N;i++){const x=70+(W-140)*(i+.5)/N+(r()-.5)*34,q=8+(i%2)*13+r()*4,y=top?q:H-q;m2_moor(x<W*.55?"us":"uk",x,y,(r()-.5)*.24+(i%3===1?Math.PI:0),.36+r()*.05);}}};
 // the Neva: a Soviet cruiser at her quay, a sunk one on the other bank
 const place=m2_place;m2_place=function(L){if(typeof shipObj==="function"){if(L.k==="m2_cruiser"){m2_moor("su",L.x,L.y,L.a||0,.52);return true;}if(L.k==="m2_hulk"){m2_moor("su",L.x,L.y,L.a||0,.46,{list:.3,trim:.02,dy:-1.6});return true;}}return place(L);};
 const w0=drawWorld;drawWorld=function(dt){if(m2_SH.L.length&&m2_SH.sc===SCN&&G&&!G.paused){const t=G.t;for(const s of m2_SH.L)if(s.parent&&s.visible!==false)try{shipIdle(s,t,.5);}catch(e){}}return w0(dt);};}

// ---------- Crete: the button for the air drop, and the three zones on the ground ----------
{const c0=ldfx_cmds;ldfx_cmds=function(){const r=c0(),Z=G.m2&&G.m2.dz;if(!Z||G.ld.att!=="p")return r;const n=G.S.p.nat,no=m2_dropNo("p"),left=m2_dropLeft(),R=RG[n].abn;
  r[0].push({id:"lair",img:()=>planeThumb(n,"t"),t:price("p","inf"),n:"Air drop",d:"A transport comes in from the sea and drops one airborne regiment on the zone you click: "+R.m.map(([u,c])=>c+" "+UN[n][u].n).join(", ")+". Three zones are marked on the ground. Flak can shoot the aircraft down.",s:price("p","inf")+" money, the same as infantry. "+left+" of "+M2R.drop.n+" left",no,on:UI.mode?.t==="lddrop",f:()=>mode({t:"lddrop"})});return r;};
 const a0=apply;apply=function(sx,sy,sh){const m=UI.mode;if(m&&m.t==="lddrop"){const Z=G.m2&&G.m2.dz;if(!Z||!Z.L){UI.mode=null;return;}const p=toMap(sx,sy);let q=null,bd=1e9;for(const z of Z.L){const d=Math.hypot(z.x-p.x,z.y-p.y);if(d<bd){bd=d;q=z;}}const e=bd>q.r+14?"Pick one of the three marked drop zones":m2_drop("p",q.i);if(e){msg(e);UI.bad={x:p.x,y:p.y,e,t:performance.now()};}else{ping(q.x,q.y,1);msg("Transport on the way to "+q.n);if(!sh)UI.mode=null;}return;}return a0(sx,sy,sh);};
 const o0=ldfx_overlay;ldfx_overlay=function(){o0();const Z=G.m2&&G.m2.dz;if(!Z||!Z.L||G.ld.att!=="p"||m2_dropLeft()<=0)return;const on=UI.mode&&UI.mode.t==="lddrop",x=OX,mp=on&&mouse.in?toMap(mouse.x,mouse.y):null;x.save();x.textAlign="center";
  for(const q of Z.L){const hot=mp&&Math.hypot(mp.x-q.x,mp.y-q.y)<q.r+14;x.beginPath();let ok=1;for(let i=0;i<=40;i++){const a=i/40*6.2832,[u,v,z]=toScreen(q.x+Math.cos(a)*q.r,q.y+Math.sin(a)*q.r,0);if(z>1){ok=0;break;}i?x.lineTo(u,v):x.moveTo(u,v);}if(!ok)continue;
   if(on){x.fillStyle=hot?"rgba(120,200,255,.26)":"rgba(120,200,255,.12)";x.fill();}x.strokeStyle=on?(hot?"#dff2ff":"rgba(150,215,255,.95)"):"rgba(150,215,255,.4)";x.lineWidth=on?2.5:1.4;x.setLineDash(on?[]:[6,7]);x.stroke();x.setLineDash([]);
   const[u,v]=toScreen(q.x,q.y,0);if(u<-60||v<-30||u>RN.w+60||v>RN.h+30)continue;x.globalAlpha=on?1:.65;x.strokeStyle="#dff2ff";x.lineWidth=2;x.beginPath();x.arc(u,v-12,9,Math.PI,0);x.closePath();x.stroke();x.beginPath();x.moveTo(u-9,v-12);x.lineTo(u,v+2);x.lineTo(u+9,v-12);x.stroke();
   x.font="600 12px system-ui,sans-serif";const t="Drop zone: "+q.n,w=x.measureText(t).width+12;x.fillStyle="rgba(16,20,22,.78)";x.fillRect(u-w/2,v+7,w,18);x.fillStyle="#dff2ff";x.fillText(t,u,v+20);x.globalAlpha=1;}x.restore();};}
// ---------- Normandy: bunkers of its own, after the real standard designs (blender/normandy.py), each with a battered second state ----------
const m2_NM={at:{},
 // which model stands for which defence. The two casemates of the cliff battery are the naval ones of Longues, their fire control post the command bunker
 pick:b=>m2_nmPick(b),flip:b=>m2_nmFlip(b),
 tex:k=>M2B.G[k].t, /* every shape knows its own picture */
 geo(k,fl){const id="nm|"+k+fl;if(BG.has(id))return BG.get(id);const q=M2B.G[k];if(!q)return null;let g=q.g;if(fl){g=new THREE.BufferGeometry();const p=q.g.attributes.position.array.slice(),n=q.g.attributes.normal.array.slice(),ix=q.g.index.array.slice();for(let i=2;i<p.length;i+=3){p[i]=-p[i];n[i]=-n[i];}for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t;}g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("normal",new THREE.BufferAttribute(n,3,true));g.setAttribute("uv",q.g.attributes.uv);if(q.g.attributes.aK)g.setAttribute("aK",q.g.attributes.aK);g.setIndex(new THREE.BufferAttribute(ix,1));g.computeBoundingSphere();}const o={g,mat:M2B.mat(this.tex(k)),tr:null};BG.set(id,o);return o;}};
const m2_nm=b=>G&&G.M&&m2_nmMap(G.M.id)&&m2b("nca")&&b.k[0]==="l"?m2_NM.pick(b):"";
{const l0=M2B.load;M2B.load=async function(){await l0.call(M2B);m2_NM.at={};if(G&&G.M&&m2_nmMap(G.M.id))for(const n of["n_big","n_cas","n_gun","n_mid","n_small","n_aa","n_wall","n_mg","n_gn"])await M2B.set(n);};
 const b0=m2_bk;m2_bk=function(b){const k=m2_nm(b);if(!k)return b0(b);const f=m2_NM.flip(b);m2_NM.at[Math.round(b.x)+"_"+Math.round(b.y)]=[k,f,G.ld&&G.ld.ry[b.id]||0];return"nm|"+k+f;};
 const g0=baseGeo;baseGeo=function(n,k){return k.startsWith("nm|")?m2_NM.geo(k.slice(3,-1),+k.slice(-1))||g0(n,"lmg_at"):g0(n,k);};
 // what shows of the damage: the battered model from half strength down, smoke and flame as at any other building
 const em=[{x:0,y:2.4,z:0,w:1,k:"s"},{x:-1.6,y:2,z:1.2,w:.6,k:"s"}],t0=dm_tick;dm_tick=function(o,b,n,dt){const k=m2_nm(b);if(!k)return t0(o,b,n,dt);const s=b.ghost||b.un||b.pk?0:dm_stage(b.hp/BL[b.k].hp),m=o.children[0];if((o.nmS||0)!==(s>=2?1:0)){o.nmS=s>=2?1:0;const q=m2_NM.geo(o.nmS&&M2B.has(k+"_d")?k+"_d":k,m2_NM.flip(b));if(q){m.geometry=q.g;m.material=q.mat;}}m2_hole(o,k,m2_NM.flip(b));m2_turn(o,b,k,s,dt);if(s>0&&dt>0)dm_emit({em},s,b.x,b.y,1,dt);};
 // the ruin of the first seconds after it falls
 const r0=dm_ruin;dm_ruin=function(q,sink,dt){const a=G&&G.M&&m2_nmMap(G.M.id)&&q.b[0]==="l"&&m2_NM.at[Math.round(q.x)+"_"+Math.round(q.z)];if(!a||!M2B.has(a[0]+"_x"))return r0(q,sink,dt);return true; /* the wreck itself is drawn by m2_wrecks and stays */};}
let tmpP2=null;
// beaches with names of their own read as names: "Omaha Beach", not "the Omaha beach"
const m2_bn2=t=>typeof t==="string"&&ld_named()?t.replace(new RegExp("\\b(?:the )?("+(G.ld?G.ld.beaches.map(b=>b.n):MAPS[G.M.id].bn).join("|")+") beach\\b","gi"),"$1 Beach"):t;
{const m0=msg;msg=function(t,...a){return m0(m2_bn2(t),...a);};
 const c0=ldfx_cmds;ldfx_cmds=function(){const r=c0();if(ld_named())for(const c of r[0])for(const k of["n","d","s"])c[k]=m2_bn2(c[k]);return r;};
 const l0=ldfx_label;ldfx_label=function(B){const o=l0(B);o.t=m2_bn2(o.t);return o;};}

// ---------- Normandy: bluff, sea wall, bank of stones and the fortified houses of Gold ----------
{const p0=M2_PT.dday;M2_PT.dday=function(p,M,T,lite){p0(p,M,T,lite);const m=M.m2,F=m.flip?1:0,x=q=>F?W-q:q,top=G.ld?G.ld.sg>0:true,A=top?Math.PI:0,put={};const add=(k,...q)=>(put[k]=put[k]||[]).push(q);
 (m.bluff||[]).forEach(([X,Y,s,t],i)=>{if(t>=4){const e=(t===4)!==(F===1);add(i%2?"bluff":"bluff2",x(X),Y,e?-Math.PI/2:Math.PI/2,s*1.12,1.2,.8);}else{const u=t&&F?3-t:t;add(u===1?"bluffr":u===2?"bluffl":i%2?"bluff":"bluff2",x(X),Y,A,s*1.1,1.35,1.05);}});
 for(const[X,Y,a,s]of m.wall||[])add("nwall",x(X),Y,A+(F?-a:a),s*1.02,1,1);
 for(const[X,Y,a]of m.shin||[])add("shingle",x(X),Y,A+(F?-a:a),1.05,1,1);
 for(const[X,Y,k]of m.villa||[])add("v"+(k+1),x(X),Y,A+(hsh(X|0,Y|0)-.5)*.08,.98,1,1);
 // the wall goes on along the cliff tops between the beaches, but not through the battery or the bluff
 {const L=G.ld,sg=L?L.sg:1,sh=X=>ld_sh(M,clamp(X,0,W))[1],lo=(m.lowc||[0,0]).map(x).sort((p,q)=>p-q),om=L&&L.beaches.find(b=>b.lv===3),inB=X=>L&&L.beaches.some(b=>Math.abs(X-b.x)<b.w/2+30);for(let X=14;X<W-8;X+=13.4){if(inB(X)||X>lo[0]-14&&X<lo[1]+14||om&&Math.abs(X-om.x)<222)continue;const Y=(sh(X-6)+sh(X+6))/2+sg*41;if(blk(X,Y+sg*4))continue;add("nwall",X,Y,A+Math.atan2(sh(X+6)-sh(X-6),12),1.03,.8,.8);}}
 for(const k in put)if(m2b(k))M2B.tiled(k,put[k],/^bluff/.test(k)?{tint:"#a9d679"}:{});};
 // the closed valleys of Omaha: wall, ditch and a steel gate; blown open, the ends of the wall stand in their rubble
 const f0=m2_ddFrame;m2_ddFrame=function(){const D=m2_DYN,first=!D.init;f0();if(!first||!D.ex||!m2b("nwall"))return;const m=G.M.m2,A=G.ld&&G.ld.sg<0?0:Math.PI,sg=A?1:-1;(m.ex||[]).forEach((e,i)=>{for(const q of D.ex[i]||[])if(q)SCN.remove(q);const g=new THREE.Group(),o=new THREE.Group(),put=(t,k,X,Y,a,s=1,dy=0)=>{const q=M2B.one(k,X,Y,a,s);if(q){q.position.y=dy;SCN.remove(q);t.add(q);}};
   for(const s of[-1,1])put(g,"nwall",e.x+s*6.9,e.y+(s>0?.3:0),A+s*.04,1.1);for(const s of[-1,1])put(g,"ngate",e.x+s*5.5,e.y-sg*7,sg>0?-Math.PI/2:Math.PI/2);if(m2b("hedge"))for(let j=0;j<6;j++)put(g,"hedge",e.x-12+j*4.8,e.y-sg*(12+(j%2)*3),j*1.3);
   for(const s of[-1,1]){put(o,"nwall",e.x+s*15,e.y,A+s*.5);}
   o.visible=false;SCN.add(g);SCN.add(o);D.ex[i]=[g,o];});};
 const l0=M2B.load;M2B.load=async function(){await l0.call(M2B);if(G&&G.M&&m2_nmMap(G.M.id))await M2B.set("n_villa");};}

// turrets, and the two men at the gun of a ring stand: they turn to what they shoot at, and look out to sea again when it is quiet
// [piece, x, y, z of its axis, the way it looks when quiet, half arc, turning speed]. A gun behind an opening swings as far as the opening lets it, open ones all round
const m2_TURN={nca:[["nca_t",1.2,2.05,-.95,.86,.5,.5]],ncb:[["ncb_t",1.4,1.75,0,0,.45,.6]],ncc:[["ncc_t",.2,1,0,0,.95,.45]],nma:[["nma_t",1,1.5,-.5,.7,.5,.8]],nmp:[["nmg_t",1.35,2.98,-1.75,.12,.75,1.6],["nmg_t",1.35,2.98,1.75,-.12,.75,1.6]],nmc:[["nmg_t",2.75,1.4,-1.3,.16,.7,1.6],["nmg_t",2.75,1.4,1.3,-.16,.7,1.6]],
 npa:[["npa_t",0,.74,0,0,4,.9]],npc:[["npc_t",0,.74,0,0,4,.9]],nmb:[["nmb_t",.2,1.12,0,0,4,.7]],npb:[["npb_t",0,.6,0,0,4,2.4]],nat:[["nat_t",0,0,0,0,4,.7],["nat_c",0,0,0,0,0,0]],nmo:[["nmo_t",0,0,0,0,4,.8]],n88:[["n88_t",0,0,0,0,4,1.1]],nfv:[["nfv_t",0,0,0,0,4,2.2],["nfv_c",0,0,0,0,0,0]]},
 m2_KICK={nca_t:.35,ncb_t:.3,ncc_t:.18,nma_t:.2,nat_t:.03,n88_t:.08,npb_t:.03,nmg_t:.05};
// the Pak 43: tube and breech shoot back in the cradle, the empty case flies out behind, then the whole thing runs forward again and is ready for the next round
function m2_recoil(o,f){const R=.62,e=u=>u*u*(3-2*u),d=f<0||f>1.9?0:f<.07?R*Math.sqrt(f/.07):f<.45?R:R*(1-e((f-.45)/1.45));o.pkB.position.x=-d*.9994;o.pkB.position.y=.98-d*.035;
 const S=o.pkS,t=f-.3;S.visible=t>0&&t<3.4;if(S.visible){const y=Math.max(-.12,.92+.5*t-4.6*t*t),g=y<=-.12?Math.min(t,.58):t;S.position.set(-1.55-R-1.5*g,y,.05*g);S.rotation.z=.035+Math.min(g,.58)*(y<=-.12?0:1.6);S.rotation.y=g*.7;}}
function m2_turn(o,b,k,s,dt){const P=m2_TURN[k];if(!P||!M2B.has(P[0][0]))return;if(!o.nmA){const F=m2_NM.flip(b)?-1:1;o.nmA=P.filter(p=>M2B.has(p[0])).map(([q,x,y,z,a,arc,v])=>{if(k==="nca"||k==="nma"){const c=Math.cos(a),n=Math.sin(a);[x,z]=[x*c+z*n,-x*n+z*c];}const m=new THREE.Mesh(M2B.G[q].g,M2B.mat(m2_NM.tex(q)));m.castShadow=m.receiveShadow=true;m.position.set(x,y,z*F);m.rotation.y=a*F;o.add(m);if(q==="nat_t"&&M2B.has("nat_b")){const add=k=>{const e=new THREE.Mesh(M2B.G[k].g,M2B.mat(m2_NM.tex(k)));e.castShadow=e.receiveShadow=true;m.add(e);return e;};o.pkB=add("nat_b");o.pkB.position.y=.98;o.pkB.rotation.z=.035;o.pkS=add("nat_s");o.pkS.visible=false;}if(q==="n88_t"){const g=M2B.G[q],S=g.sp||(g.sp=splitGun(g.g,(x,y,z)=>Math.abs(y-2.85-(x-2.9)*.3764)<.07&&Math.abs(z)<.28));if(S){m.geometry=S[1];const e=o.p88=new THREE.Mesh(S[0],m.material);e.castShadow=e.receiveShadow=true;m.add(e);}}return{m,x,z:z*F,a:a*F,arc,v,c:0,k:m2_KICK[q]||0,pk:q};});}
 if(o.pkB)m2_recoil(o,G.t-(b.fx??-99));if(o.p88){const d=.58*gunSlide({rt:G.t-(b.fx??-99)},1.75);o.p88.position.set(-d*.936,-d*.352,0);}
 const f=G.t-(b.fx??-99);for(const q of o.nmA){q.c=swing(q.c,aimTo(b,o.rotation.y+q.a,q.arc),q.arc,dt*q.v);const r=q.m.rotation.y=q.a+q.c,e=f>=0&&f<.45?q.k*(1-f/.45):0;q.m.position.x=q.x-Math.cos(r)*e;q.m.position.z=q.z+Math.sin(r)*e;}}
// what is left of the bunkers of Normandy: it stays to the end
const m2_WR={sc:null,n:0};
function m2_wrecks(dt){const L=G.wk;if(!L||!L.length||G.M.id!=="ld_dday"||!m2b("nca_x"))return;if(m2_WR.sc!==SCN||m2_WR.n>L.length){m2_WR.sc=SCN;m2_WR.n=0;}
 for(;m2_WR.n<L.length;m2_WR.n++){const[k,F,x,y,r]=L[m2_WR.n],q=m2_NM.geo(M2B.has(k+"_x")?k+"_x":k,F);if(!q)continue;const o=new THREE.Group(),m=new THREE.Mesh(q.g,q.mat);m.castShadow=m.receiveShadow=true;o.add(m);o.position.set(x,0,y);o.rotation.y=r;m2_hole(o,k,F);SCN.add(o);}
 if(dt>0)for(const[k,F,x,y,r,t]of L){const a=G.t-t;if(a<240&&Math.random()<(a<30?1:a<90?.5:.18))dm_emit({em:[{x:0,y:1.8,z:0,w:a<30?1:.55,k:"s"},{x:-1.8,y:1.6,z:1.3,w:.5,k:"s"}]},a<30?4:2,x,y,1,dt);}}
{const w0=drawWorld;drawWorld=function(dt){if(G&&G.wk&&typeof m2_NM!=="undefined")m2_wrecks(G.paused?0:Math.min(.1,dt||0));return w0(dt);};}

// ---------- dug ground: where a bunker has a trench or a pit below the surface, the flat ground is left out there, so that one looks down into it ----------
const m2_HM={};
function m2_holeGeo(k,fl){const id=k+fl;if(m2_HM[id]!==undefined)return m2_HM[id];const D=M2_DUG[k];if(!D)return m2_HM[id]=null;const P=[],I=[];for(const q of D){const V=q.map(p=>new THREE.Vector2(p[0],fl?-p[1]:p[1])),n=P.length/3;for(const v of V)P.push(v.x,.02,v.y);for(const t of THREE.ShapeUtils.triangulateShape(V,[]))I.push(n+t[0],n+t[1],n+t[2]);}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeBoundingSphere();return m2_HM[id]=g;}
const m2_HMat=()=>m2_HM.mat||(m2_HM.mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp}));
function m2_hole(o,k,fl){if(o.nmH!==undefined)return;const g=m2_holeGeo(k,fl);o.nmH=null;if(!g)return;const m=o.nmH=new THREE.Mesh(g,m2_HMat());m.renderOrder=-90;o.add(m);}
{const g0=ground;ground=function(){g0();if(!G||!G.M||!m2_nmMap(G.M.id))return;for(const c of SCN.children){const q=c.geometry&&c.geometry.parameters;if(q&&(q.width===W||q.width===W+1600)&&c.material.isMeshStandardMaterial){c.material.stencilWrite=true;c.material.stencilRef=1;c.material.stencilFunc=THREE.NotEqualStencilFunc;}}};}
