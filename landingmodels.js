// Beach defences: the models. Five regional sets, three buildings each (beach bunker, gun casemate, inland bunker) and the loose pieces
// (obstacles in the water and on the sand, wire, breastworks, trenches, what lies between the beaches). All fronts face +x.
// Buildings are BKits like every other building; where each is hit, and what its ruin looks like, is said in landingdamage.js.
// Keys: BD.lmg_at, BD.lcas_at, BD.linl_at ... (sets at pa me su uk), pieces BD.lo_<piece>_<set>.
{const DK="#0b0a08",
 rect=(l,w,c=.3)=>[[l/2,-w/2+c],[l/2,w/2-c],[l/2-c,w/2],[-l/2+c,w/2],[-l/2,w/2-c],[-l/2,-w/2+c],[-l/2+c,-w/2],[l/2-c,-w/2]],
 circ=(r,n=18,sx=1)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*TAU)*r*sx,Math.sin(i/n*TAU)*r]),
 mv=(P,dx,dz=0)=>P.map(p=>[p[0]+dx,p[1]+dz]),
 // a block of concrete, brick or stone: outlines stacked, each layer its own shade
 block=(k,mat,col,L)=>{for(let i=0;i<L.length-1;i++)k.loft(mat+"|"+k.tone(col,.93+vn(i*3.1,L[i][1]*2)*.14),[L[i],L[i+1]]);},
 slit=(k,x,y,z,w,h,ry=0,d=.1)=>k.at([x,y,z],()=>k.box(DK,d,h,w,0,0,0),ry),
 barrel=(k,x,y,z,l,r,ry=0,up=.04)=>{k._pv=V3(x,y,z).applyMatrix4(k.m);if(typeof GSW!=="undefined"&&GSW.on()){GSW.add(k,r<.08?"mg":"cas",x,y,z,-ry,l,up);return k.bar("dark",[x,y,z],[x+.03,y,z],.01,.01,3);}return k.at([x,y,z],()=>{k.bar("#3d3f3a",[0,0,0],[l,l*up,0],r,r*.8,10);k.bar("dark",[l,l*up,0],[l+.25,l*up+.01,0],r*1.25,r*1.25,10);},ry);},
 logs=(k,a,b,n,dy,r=.2,col="#8a6a45")=>{for(let i=0;i<n;i++)k.bar("log|"+k.tone(col,.82+k.r()*.34),[a[0],a[1]+i*dy,a[2]],[b[0],b[1]+i*dy,b[2]],r,r*(.9+k.r()*.12),8);},
 rocks=(k,L,col)=>{for(const[x,y,z,r,sx=1,sy=.8,sz=1]of L)k.ball("stone|"+k.tone(col,.8+k.r()*.36),r,x,y,z,sx,sy,sz,false,8);},
 mound=(k,x,z,rx,h,rz,col,mat="sod")=>k.ball(mat+"|"+col,1,x,0,z,rx,h,rz,true,14),
 fronds=(k,x,y,z,n,l=1.6)=>{for(let i=0;i<n;i++){const a=i/n*TAU+k.r(),c="#"+["4d6a2e","5d7a34","6b7c3a","7a7440"][i%4];k.at([x,y,z],()=>k.plate(c,[[0,0,-.16],[l,-.25,-.1],[l*1.15,-.5,0],[l,-.25,.1],[0,0,.16]],.02),a);}},
 gunman=(k,x,y,z,ry=0)=>aim(k,"man"+(k.aims||[]).length,[x-.35,y,z],Math.PI,()=>k.at([x,y,z],()=>{if(typeof GSW!=="undefined"&&GSW.on()){const d=y>0?0:.95,id="man"+(k.aims||[]).length;GSW.add(k,"mg2",d-.22,.72,0,0);CREW.add(k,"cmg",d-.55,0,0,0,id);CREW.add(k,"cbelt",d-.42,0,-.5,-.06,id);return k.bar("dark",[0,.5,0],[.03,.5,0],.01,.01,3);}typeof CREW!=="undefined"&&CREW.col?CREW.add(k,"cmg",-.55,0,0,0,"man"+(k.aims||[]).length):k.man(-.55,0,0,{role:"mg",lod:0,face:0});k.mg(.1,1.05,0,{l:.7});},ry)),
 G0=(k,r,c)=>k.ground([[0,0,r,r]],c);
// ---------- weathering and detail kit ----------
// parts for the damage code (landingdamage.js): tag() makes the triangles drawn inside f one loose body of a kind damage.js knows
// ("mg" is used for every gun barrel, "parked" for a log); fix() marks them as part of the structure, never a loose body, under a name
// what turns toward its target: aim() takes the triangles drawn inside f out of the building and keeps them as a piece of their own, with the point it
// turns on and how far it can swing to each side. Pieces with the same id turn together. The damage code never sees them: a gun goes on turning until its post falls
function aim(k,id,pv,arc,f){if(k._aim)return f();const n0=k.o.length,d0=k.dmU?k.dmU.length:0,s0=k.dmSub?k.dmSub.length:0,w0=typeof GSW!=="undefined"&&GSW.col?GSW.col.length:-1;k._aim=1;let r;try{r=f();}finally{k._aim=0;}const seg=k.o.slice(n0);k.o.length=n0;if(k.dmU)k.dmU.length=d0;if(k.dmSub)k.dmSub.length=s0;
  if(!REC()&&seg.length){const A=k.aims||(k.aims=[]);let q=A.find(a=>a.id===id);if(!q){const p=pv?V3(...pv).applyMatrix4(k.m):k._pv||V3(0,0,0);A.push(q={id,pv:[p.x,p.y,p.z],arc,o:[]});}for(const v of seg)q.o.push(v);if(w0>=0&&GSW.col)for(let i=w0;i<GSW.col.length;i++)GSW.col[i].a=A.indexOf(q);}return r;}
let MT="conc|";const REC=()=>typeof DMG!=="undefined"&&DMG.rec,
 tag=(k,t,f,nm)=>{if(t==="mg"&&!k._aim){k._pv=null;return aim(k,"mg"+(k.aims||[]).length,null,k.arc??.62,()=>tag(k,t,f,nm));}const i0=k.o.length/24;f();if(REC()&&k.o.length/24>i0)(k.dmU||(k.dmU=[])).push({t,nm,i0,i1:k.o.length/24,M:k.m.clone(),a:[],d:-1});},
 fix=(k,f,nm)=>tag(k,"ground",f,nm),
 hh=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);},
 mx=(a,b,t)=>"#"+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString(),
 q2=(k,c,f)=>k.tone(c,Math.round(f*40)/40),
 // cast concrete (or any coursed wall): outlines stacked like block(), but every wall is cut into the lifts the shuttering left, each board
 // run its own shade, darker under a pour line; the top is a fan of slightly different shades
 cast=(k,mat,col,L,o={})=>{const bh=o.bh||.26,all=L.flatMap(([P,y])=>P.map(q=>V3(q[0],y,q[1]))),c=all.reduce((a,b)=>a.add(b),V3(0,0,0)).divideScalar(all.length),sd=o.sd??(L[0][0][0][0]*3.3+L[0][1]*7.1+L.length),M=mat+"|";k.c=c;
   for(let i=0;i<L.length-1;i++){const[A,y0]=L[i],[B,y1]=L[i+1],n=A.length,dy=y1-y0,sh=Math.hypot(B[0][0]-A[0][0],B[0][1]-A[0][1]),steep=Math.abs(dy)>sh,m=Math.max(1,Math.min(o.max||9,Math.round((steep?Math.abs(dy):Math.hypot(dy,sh)*.5)/bh))),lt=.95+.1*hh(i,sd);
     for(let b=0;b<m;b++){const s0=b/m,s1=(b+1)/m,ya=y0+dy*s0,yb=y0+dy*s1,row=Math.round((ya+yb)/2/bh),f=lt*(.9+.2*hh(row,sd+1))*(steep&&row%3===0?.93:1);
       for(let j=0;j<n;j++){const e=(j+1)%n,f2=f*(.97+.06*hh(j*7+row,sd+2)),P=(q,r,s)=>V3(q[0]+(r[0]-q[0])*s,y0+dy*s,q[1]+(r[1]-q[1])*s);k.quad(q2(k,M+col,f2),P(A[j],B[j],s0),P(A[e],B[e],s0),P(A[e],B[e],s1),P(A[j],B[j],s1));}}}
   const cap=(P,y,dn)=>{if(dn&&y<.02)return;const n=P.length,cx=P.reduce((s,q)=>s+q[0],0)/n,cz=P.reduce((s,q)=>s+q[1],0)/n;for(let j=0;j<n;j++){const e=(j+1)%n;k.tri(q2(k,M+col,(dn?.8:.96)+.1*hh(j,sd+5)),V3(cx,y,cz),V3(P[j][0],y,P[j][1]),V3(P[e][0],y,P[e][1]));}};cap(L[0][0],L[0][1],1);cap(L[L.length-1][0],L[L.length-1][1],0);k.c=null;},
 // one wall face of a stack of outlines (between layer i and i+1, edge e): P(u,v) is the point u metres along and v metres up it, lifted a little off the wall
 face=(L,i,e)=>{const[A,y0]=L[i],[B,y1]=L[i+1],N=A.length,f=(e+N)%N,g=(f+1)%N,a0=V3(A[f][0],y0,A[f][1]),a1=V3(A[g][0],y0,A[g][1]),b0=V3(B[f][0],y1,B[f][1]),b1=V3(B[g][0],y1,B[g][1]),len=a0.distanceTo(a1),hgt=a0.clone().add(a1).multiplyScalar(.5).distanceTo(b0.clone().add(b1).multiplyScalar(.5)),
   cx=A.reduce((s,p)=>s+p[0],0)/N,cz=A.reduce((s,p)=>s+p[1],0)/N,mid=a0.clone().add(b1).multiplyScalar(.5),I=V3(cx,(y0+y1)/2-1.5,cz),n=a1.clone().sub(a0).cross(b0.clone().sub(a0)).normalize();if(n.dot(mid.clone().sub(I))<0)n.negate();
   return{len,hgt,n,I,P:(u,v,off=.02)=>{const s=u/len,t=v/hgt,p=a0.clone().lerp(a1,s),q=b0.clone().lerp(b1,s);return p.lerp(q,t).addScaledVector(n,off);}};},
 // a flat face given by a corner, two edge vectors and the side it is seen from (for boxes and walls that are not lofts)
 flatF=(o,du,dv,n)=>{const O=V3(...o),U=V3(...du),W=V3(...dv),len=U.length(),hgt=W.length(),nn=V3(...n).normalize();U.normalize();W.normalize();return{len,hgt,n:nn,I:O.clone().addScaledVector(U,len/2).addScaledVector(W,hgt/2).addScaledVector(nn,-2),P:(u,v,off=.02)=>O.clone().addScaledVector(U,u).addScaledVector(W,v).addScaledVector(nn,off)};},
 poly=(k,F,col,P)=>tag(k,"ground",()=>{k.c=F.I;for(let j=1;j<P.length-1;j++)k.tri(col,P[0],P[j],P[j+1]);k.c=null;},"dec"),
 // a ragged patch: stain, lichen, moss, soot, a bullet mark
 spot=(k,F,col,u,v,ru,rv=ru,n=6,off=.02)=>{const ph=k.r()*6,P=[];for(let j=0;j<n;j++){const a=j/n*TAU+ph,q=.72+k.r()*.56;P.push(F.P(Math.max(0,Math.min(F.len,u+Math.cos(a)*ru*q)),Math.max(0,Math.min(F.hgt,v+Math.sin(a)*rv*q)),off));}poly(k,F,col,P);},
 // a streak of water or rust running down from (u,v): wide at the top, fading to a point
 streak=(k,F,col,u,v,w,l,col2,off=.018)=>{l=Math.min(l,v);if(l<.06)return;const m=v-l*.5,j=(k.r()-.5)*w*.5;poly(k,F,col,[F.P(u-w/2,v,off),F.P(u+w/2,v,off),F.P(u+w*.3+j,m,off),F.P(u-w*.3+j,m,off)]);poly(k,F,col2||col,[F.P(u-w*.3+j,m,off),F.P(u+w*.3+j,m,off),F.P(u+j*1.5,v-l,off)]);},
 // a shell splinter scar: pale broken concrete with a dark core, now and then a rusty bar showing
 chip=(k,F,C,u,v,r,bar)=>{spot(k,F,MT+mx(C,"#b9b3a0",.5),u,v,r,r*.8,7,.016);spot(k,F,MT+mx(C,"#2a2824",.72),u+r*.1,v-r*.05,r*.5,r*.4,5,.024);if(bar){const a=F.P(u-r*.3,v+r*.1,.0),b=F.P(u+r*.2,v-r*.15,.09),c=F.P(u+r*.6,v-r*.45,.05);k.bar("#5a3423",[a.x,a.y,a.z],[b.x,b.y,b.z],.016,.016,4);k.bar("#5a3423",[b.x,b.y,b.z],[c.x,c.y,c.z],.016,.014,4);}},
 // the usual wear of one wall: st streaks from the top, pk bullet marks, tie = rows of tie-rod holes, moss = green at the foot, damp = dark band at the foot
 grime=(k,F,C,o={})=>{const dkc=MT+mx(C,"#2b2924",o.dark??.58),dk2=MT+mx(C,"#2b2924",(o.dark??.58)*.5),top=o.top??F.hgt;
   for(let i=0,n=Math.round(F.len*(o.st??.5)+k.r()*.6);i<n;i++){const u=F.len*(.06+.88*k.r()),w=.07+k.r()*.13;streak(k,F,k.r()<(o.rust||0)?MT+mx(C,"#6e4326",.6):dkc,u,top,w,(o.sl||.9)*(.45+k.r()*.8),k.r()<(o.rust||0)?MT+mx(C,"#6e4326",.3):dk2);}
   for(let i=0,n=Math.round(F.len*F.hgt*(o.pk||0)+k.r()*.5);i<n;i++)spot(k,F,MT+mx(C,"#262420",.75),F.len*k.r(),F.hgt*(.15+.75*k.r()),.035+k.r()*.04,.035,5,.022);
   if(o.tie)for(const v of o.tie)for(let u=.45+(v*3%.4);u<F.len-.2;u+=o.td||.95)poly(k,F,"#191815",[F.P(u-.03,v-.03,.021),F.P(u+.03,v-.03,.021),F.P(u+.03,v+.03,.021),F.P(u-.03,v+.03,.021)]);
   if(o.moss)for(let u=k.r()*.5;u<F.len;u+=.5+k.r()*.9){const g=k.r();spot(k,F,MT+mx(C,g<.5?"#4f5a2c":"#3d4228",.55+g*.25),u,.02+k.r()*.12,.2+k.r()*.25,.08+k.r()*.16*o.moss,6,.017);}
   if(o.damp)for(let u=k.r()*.6;u<F.len;u+=.7+k.r()*.8)spot(k,F,dk2,u,.05+k.r()*.1,.3+k.r()*.3,.12+k.r()*.14,6,.014);},
 // lichen and damp on a roof face
 blotch=(k,F,C,n,o={})=>{for(let i=0;i<n;i++){const g=k.r(),c="conc|"+(g<.38?mx(C,"#cfcbb0",.3+k.r()*.12):g<.55?mx(C,"#a39a58",.3):mx(C,"#35332d",.2+k.r()*.16)),r=(o.r||.3)*(.6+k.r()*.8),u=F.len*(.12+.76*k.r()),v=F.hgt*(.15+.7*k.r()),m=g<.55?4:2;
     for(let j=0;j<m;j++){const a=k.r()*TAU,d=j?r*(.5+k.r()*.6):0,q=j?r*(.3+k.r()*.4):r*(g<.55?.55:1);spot(k,F,c,u+Math.cos(a)*d,v+Math.sin(a)*d,q,q*(.55+k.r()*.5),j?5:8,.016+(i+j)*.0005);}}},
 // grass: a tuft is a handful of narrow three-sided blades in the colours of the turf below it, so it reads as soft growth and not as thorns
 GRS=["#7c8a3e","#8b9646","#6c7d38","#98a052","#a3a35c"],
 blades=(k,x,y,z,r,n,cs=GRS,h=.3)=>k.W("grass",()=>{const m=2+(n>6?1:0);for(let t=0;t<m;t++){const a0=k.r()*TAU,d0=t?Math.sqrt(k.r())*r:0,cx=x+Math.cos(a0)*d0,cz=z+Math.sin(a0)*d0,nb=4+(k.r()*3|0),ph=k.r()*6,c0=cs[(k.r()*cs.length)|0];k.c=V3(cx,y-5,cz);
     for(let i=0;i<nb;i++){const b=ph+i/nb*TAU+(k.r()-.5)*.7,l=h*(.7+k.r()*.9),H=h*(.35+k.r()*.5),w=.035+k.r()*.03,cb=Math.cos(b),sb=Math.sin(b);k.tri(q2(k,c0,.92+k.r()*.34),V3(cx-sb*w+cb*.02,y-.03,cz+cb*w+sb*.02),V3(cx+sb*w+cb*.02,y-.03,cz-cb*w+sb*.02),V3(cx+cb*l,y+H,cz+sb*l));}}k.c=null;}),
 grass=(k,L,cs,n=7,h=.24)=>fix(k,()=>{for(const[x,y,z,r]of L)blades(k,x,y,z,r,n,cs,h);}),
 // turf: a lumpy hump of earth, every patch its own green, bare soil showing here and there; hf(x,z) returns its height there
 turf=(k,x,z,rx,h,rz,cs,o={})=>{const ns=o.ns||14,nr=o.nr||4,sd=x*3.1+z*1.7+rx,y0=o.y||0,p=o.p||2.1,G=[],hf=(a,q)=>{const w=.9+.2*vn(Math.cos(a)*1.3+sd,Math.sin(a)*1.3+sd*.7),R=q*w,X=x+Math.cos(a)*rx*R,Z=z+Math.sin(a)*rz*R;return V3(X,y0+(q>=1?-.03:h*(1-Math.pow(q,p))*(.92+.16*vn(X*.8+sd,Z*.8))),Z);};
   for(let j=0;j<=nr;j++){const row=[];for(let i=0;i<ns;i++)row.push(hf((i+(j%2)*.5)/ns*TAU,1-j/(nr+.6)));G.push(row);}const top=V3(x,y0+h*(.9+.1*vn(sd,3)),z),col=P=>{const g=vn(P.x*.55+sd,P.z*.55+7)*.75+vn(P.x*1.9+3,P.z*1.9+sd)*.25,e=vn(P.x*1.2+3,P.z*1.2+sd);if(e>(o.bare??.86))return"earth|"+mx(o.soil||"#7d7052",cs[1],.35);const t=Math.max(0,Math.min(.999,(g-.25)*2))*(cs.length-1),i=t|0;return(o.mat||"sod")+"|"+mx(cs[i],cs[i+1],Math.round((t-i)*5)/5);};k.c=V3(x,y0-2,z);
   for(let j=0;j<nr;j++)for(let i=0;i<ns;i++){const e=(i+1)%ns,a=G[j][i],b=G[j][e],c=j%2?G[j+1][e]:G[j+1][i],d=j%2?G[j+1][i]:G[j+1][e];if(j%2){k.tri(col(a),a,b,c);k.tri(col(d),a,c,d);}else{k.tri(col(a),a,b,c);k.tri(col(d),b,d,c);}}for(let i=0;i<ns;i++)k.tri(col(G[nr][i]),G[nr][i],G[nr][(i+1)%ns],top);k.c=null;
   return(X,Z)=>{const dx=(X-x)/rx,dz=(Z-z)/rz,q=Math.hypot(dx,dz);return q>=.95?y0:y0+h*(1-Math.pow(q/.98,p))*.92;};},
 // earth banked against the foot of a wall so that it stands in the ground and not on it: P is the outline, w how far the bank reaches, h how high it climbs
 apron=(k,P,w,h,cs,o={})=>{const N=P.length,cx=P.reduce((s,q)=>s+q[0],0)/N,cz=P.reduce((s,q)=>s+q[1],0)/N,R=[];for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/(o.step||1.1)));for(let j=0;j<m;j++)R.push([a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m]);}
   const M=R.length,V=R.map((p,i)=>{const a=R[(i+M-1)%M],b=R[(i+1)%M];let nx=b[1]-a[1],nz=-(b[0]-a[0]);const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;if(nx*(p[0]-cx)+nz*(p[1]-cz)<0){nx=-nx;nz=-nz;}const q=.7+.6*vn(p[0]*.9+3,p[1]*.9+5),g=.55+.9*vn(p[0]*1.3+9,p[1]*1.3);return[V3(p[0]-nx*.06,h*g,p[1]-nz*.06),V3(p[0]+nx*w*q*.5,h*g*.35,p[1]+nz*w*q*.5),V3(p[0]+nx*w*q,-.02,p[1]+nz*w*q)];});
   k.c=V3(cx,-3,cz);for(let i=0;i<M;i++){const e=(i+1)%M,mxp=(R[i][0]+R[e][0])/2,mz=(R[i][1]+R[e][1])/2;if(o.keep&&!o.keep(mxp,mz))continue;for(let j=0;j<2;j++){const g=vn(mxp*.7+j*3,mz*.7+2);k.quad(q2(k,(o.mat||"earth")+"|"+cs[Math.min(cs.length-1,(g*cs.length*1.15)|0)],.9+.2*hh(i,j+3)),V[i][j],V[e][j],V[e][j+1],V[i][j+1]);}}k.c=null;},
 // a log with bark in strips, paler cut ends with a dark heart, sometimes the stub of a branch
 wlog=(k,a,b,r0,r1=r0*.92,col="#7d7566",o={})=>{const A=V3(...a),B=V3(...b),d=B.clone().sub(A),L=d.length();d.normalize();const u=(Math.abs(d.y)<.9?V3(0,1,0):V3(1,0,0)).cross(d).normalize(),w=d.clone().cross(u),n=o.n||7,ph=k.r()*6,R=(c,r,i)=>{const t=i/n*TAU+ph;return c.clone().addScaledVector(u,Math.cos(t)*r).addScaledVector(w,Math.sin(t)*r);},mid=A.clone().lerp(B,.5);k.c=mid;
   for(let i=0;i<n;i++){const c=q2(k,"timber|"+col,.78+.4*k.r());k.quad(c,R(A,r0,i),R(A,r0,i+1),R(B,r1,i+1),R(B,r1,i));}k.c=null;for(const[c,r,s]of[[A,r0,-1],[B,r1,1]]){const e=c.clone().addScaledVector(d,s*.004);k.c=mid;for(let i=0;i<n;i++)k.tri("timber|"+mx(col,"#c2a878",.55),e,R(e,r,i),R(e,r,i+1));const h=e.clone().addScaledVector(d,s*.006);for(let i=0;i<4;i++)k.tri("timber|"+mx(col,"#3a2c1e",.6),h,R(h,r*.35,i*n/4),R(h,r*.35,(i+1)*n/4));k.c=null;}
   if(o.knot){const p=A.clone().lerp(B,.3+k.r()*.4),q=p.clone().addScaledVector(u,r0*1.7).addScaledVector(d,.1);k.bar("timber|"+k.tone(col,.8),[p.x,p.y,p.z],[q.x,q.y,q.z],r0*.3,r0*.22,5);}},
 // loose stone: an angular lump, half sunk
 rk=(k,x,y,z,r,col,sx=1,sy=.8,sz=1)=>{const n=6,ph=k.r()*6,c=k.tone(col,.78+k.r()*.36),A=[],B=[];for(let i=0;i<n;i++){const a=i/n*TAU+ph,q=.8+k.r()*.4,q2=.5+k.r()*.35;A.push(V3(x+Math.cos(a)*r*q*sx,y-r*sy*.35,z+Math.sin(a)*r*q*sz));B.push(V3(x+Math.cos(a+.3)*r*q2*sx,y+r*sy*(.45+k.r()*.3),z+Math.sin(a+.3)*r*q2*sz));}const T=V3(x+(k.r()-.5)*r*.3,y+r*sy*.95,z+(k.r()-.5)*r*.3);k.c=V3(x,y-r,z);
   for(let i=0;i<n;i++){const e=(i+1)%n;k.quad("stone|"+k.tone(c,.86+k.r()*.28),A[i],A[e],B[e],B[i]);k.tri("stone|"+k.tone(c,1+k.r()*.16),B[i],B[e],T);}k.c=null;},
 rks=(k,L,col)=>{for(const[x,y,z,r,sx=1,sy=.8,sz=1]of L)rk(k,x,y,z,r,col,sx,sy,sz);},
 stones=(k,x,y,z,r,n,col,s=.16)=>{for(let i=0;i<n;i++){const a=k.r()*TAU,d=Math.sqrt(k.r())*r,q=s*(.6+k.r()*.9);rk(k,x+Math.cos(a)*d,y+q*.2,z+Math.sin(a)*d,q,col,1+k.r()*.4,.55+k.r()*.3,1+k.r()*.3);}},
 // smoke stain over a gun opening
 soot=(k,F,C,u,w,h,v=0)=>{spot(k,F,MT+mx(C,"#1d1c19",.5),u,v+h*.5,w,h*.55,8,.022);spot(k,F,MT+mx(C,"#151412",.72),u,v+h*.3,w*.55,h*.3,6,.026);},
 // the wear of a whole stack of outlines: streaks and bullet marks on every wall, moss and damp where it meets the ground, lichen on what faces up
 wear=(k,L,C,o={})=>{const n=L[0][0].length;for(let i=0;i<L.length-1;i++)for(let e=0;e<n;e++){if(o.skip&&o.skip.includes(e))continue;const F=face(L,i,e);if(F.len<.5||F.hgt<.18)continue;if(Math.abs(F.n.y)>.6){if(o.roof!==0)blotch(k,F,C,Math.max(1,Math.round(F.len*F.hgt*.3)),{r:.2});continue;}const g=L[i][1]<.05;
     grime(k,F,C,{st:o.st??.8,sl:o.sl??Math.min(1,F.hgt*.8),pk:o.pk??.3,moss:g?(o.moss??1):0,damp:g?1:0,tie:o.tie&&F.len>1.5&&F.hgt>.6?[F.hgt*.5]:0,rust:o.rust||0,dark:o.dark});}
   if(o.top!==0){const T=L[L.length-1],xs=T[0].map(p=>p[0]),zs=T[0].map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),m=.2;blotch(k,flatF([x0+(x1-x0)*m,T[1],z0+(z1-z0)*m],[(x1-x0)*(1-2*m),0,0],[0,0,(z1-z0)*(1-2*m)],[0,1,0]),C,o.top||Math.max(2,Math.round((x1-x0)*(z1-z0)*.28)),{r:o.tr||.3});}},
 withM=(m,f)=>{const o=MT;MT=m+"|";try{return f();}finally{MT=o;}},
 // a low bank of earth thrown up round a gun pit (the berm of bases.js with a tenth of the triangles)
 bank=(k,R,h,cs,mat="sod")=>fix(k,()=>apron(k,circ(R*.8,22),R*.48,h,cs,{mat,step:9}),"bank"),
 // a ring of sandbags laid like brickwork, open towards ga
 sackRing=(k,R,rows,ga,gw)=>{for(let j=0;j<rows;j++){const q=R-j*.035,n=Math.round(TAU*q/.72);for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*TAU,d=Math.atan2(Math.sin(a-ga),Math.cos(a-ga));if(Math.abs(d)<gw||(j===rows-1&&rows>2&&k.r()>.78))continue;sack(k,Math.cos(a)*q,j*.2,Math.sin(a)*q,-a-Math.PI/2,.74,.24,.46,j===rows-1?1:0);}}},
 crew=(k,x,y,z,ry=0)=>k.at([x,y,z],()=>k.man(0,0,0,{role:"rif",lod:0,face:0}),ry);
// ===== Atlantic Wall: massive shuttered concrete as on the Normandy beaches: thick roof slab with a brow over the gun, stepped embrasure,
// flanking wall against fire from the sea, earth and grass banked over the back =====
const AC="#7d7a70",SAND="#c4b287",LOG="#8f6f4a";
// lines left by the shuttering boards, along the front (x) and the sides (z)
const boardsX=(k,x,y0,y1,w,n,col)=>{for(let i=1;i<n;i++)k.box("conc|"+k.tone(col,.78),.03,.05,w,x,y0+(y1-y0)*i/n,0);},
 boardsZ=(k,z,y0,y1,x,l,n,col)=>{for(let i=1;i<n;i++)k.box("conc|"+k.tone(col,.78),l,.05,.03,x,y0+(y1-y0)*i/n,z);},
 // a stepped embrasure cut in a front wall at x: n steps, outer width and height
 steps=(k,x,y,z,w,h,n,col,dw=.5,dh=.22)=>{for(let i=0;i<n;i++)k.cham("conc|"+k.tone(col,.94-i*.13),.12,h-i*dh,w-i*dw,x+.1-i*.05,y,z,.02);slit(k,x+.12-n*.05+.06,y,z,w-n*dw,h-n*dh,0,.1);},
 // grass and scrub growing over a roof
 tufts=(k,L,cs=["#5f6e36","#74793c","#4f5f30"])=>{for(const[x,y,z,r]of L)for(let i=0;i<7;i++){const a=k.r()*TAU,d=k.r()*r;k.bar(cs[i%3],[x+Math.cos(a)*d,y-.05,z+Math.sin(a)*d],[x+Math.cos(a)*d*1.5,y+.25+k.r()*.25,z+Math.sin(a)*d*1.5],.05,.01,4);}},
 // rust streaks and shell scars on a front wall
 scars=(k,x,L)=>{for(const[y,z,r]of L){k.ball("conc|#5d594f",r,x,y,z,.18,.9,1,false,7);k.ball(DK,r*.45,x+.05,y,z,.2,.9,1,false,6);}};
// the heavy German bunker: a long body of smooth concrete with a rounded nose and one opening running round it, the roof sloping down behind until it
// is lost in the grass. A separate wall holds the ground on one flank; the doorway is at the back, at the head of a short trench
const TG=["#677a38","#72863c","#7d9142","#889a48","#93a350"],
cliffBunker=(k,o)=>{const S=o.S||1,hw=2.75*S,C=AC,s0=o.sill,s1=o.sill+o.slit,H=s1+1.25*S,xd=-3.5*S,zs=-.15*S,
   // outline of the body: a nose of nine points, straight sides, a square end at xd where the doorway is
   ol=(f,r,w,e=1)=>{const P=[];r=Math.max(r,xd);for(let i=0;i<=8;i++){const a=(i/8-.5)*Math.PI;P.push([f-1.9*S*e+Math.cos(a)*1.9*S*e,Math.sin(a)*w]);}P.push([-1.2*S,w],[r,w*.95],[r,-w*.95],[-1.2*S,-w]);return P;},
   // the tail: only beside the doorway, sloping down until the grass closes over it
   tail=(r,w)=>[[-1.5*S,zs],[r,zs-.1*S],[r+.3*S,-w*.86],[-1.5*S,-w*.985]],
   dz=1.05*S,dh=1.75+.35*(S-1),dw=1.25,pw=1.05*S,px=-6.9*S,zw=dz+pw+.12,gy=s0+o.slit*(o.gun?.46:.5),
   LB=[[ol(3.1*S,xd,hw),0],[ol(3.2*S,xd,hw*1.01),s0*.55],[ol(3.25*S,xd,hw*1.01),s0-.1],[ol(3.33*S,xd,hw*1.025),s0-.08],[ol(3.33*S,xd,hw*1.025),s0]],
   LR=[[ol(3.4*S,xd,hw*1.03),s1],[ol(3.55*S,xd,hw*1.04),s1+.28*S],[ol(3.5*S,xd+.05*S,hw*1.03),s1+.62*S],[ol(3.2*S,-2.7*S,hw*.96),s1+.95*S],[ol(2.6*S,-1.9*S,hw*.8),s1+1.15*S],[ol(1.7*S,-1.3*S,hw*.5),H]],
   LP=(q=>[[q,s0],[q,s1]])(ol(1.2*S,xd,hw*.99,.35).map(p=>[p[0]>xd+.1?p[0]-.55*S:p[0],p[1]]));
  // the body up to the sill, with a sharp ledge under the opening
  fix(k,()=>{cast(k,"conc",C,LB);
    for(let e=0;e<=9;e++){const nose=e<8;grime(k,face(LB,0,e),C,{st:0,moss:1.2,damp:1,pk:nose?.5:.15});grime(k,face(LB,1,e),C,{st:nose?.9:.6,sl:.55,pk:nose?.6:.2,tie:nose?0:[.3],dark:.45});}
    grime(k,face(LB,1,12),C,{st:.5,sl:.5,tie:[.3]});chip(k,face(LB,1,2),C,.5*S,.3,.22,1);chip(k,face(LB,0,5),C,.6*S,.5,.17,0);chip(k,face(LB,1,8),C,1.1*S,.32,.15,1);},"base");
  fix(k,()=>{const LT=[[tail(-8.6*S,hw*.9),0],[tail(-7.3*S,hw*.96),s0*.55],[tail(-6.3*S,hw),s0],[tail(-5*S,hw),s1],[tail(-4.4*S,hw),s1+.28*S],[tail(-3.6*S,hw),s1+.62*S]];cast(k,"conc",C,LT,{bh:.52});
    // rain has washed dirt down the long slope
    for(let i=0;i<5;i++){const F=face(LT,i,1);blotch(k,F,C,i<2?2:1,{r:.26*S});for(let j=0;j<2;j++)streak(k,F,MT+mx(C,"#33312b",.32),F.len*(.15+.7*k.r()),F.hgt,.14+k.r()*.12,F.hgt*(.6+k.r()*.4),MT+mx(C,"#33312b",.16));}},"tail");
  // the opening: black at the nose, piers behind it carry the roof
  fix(k,()=>k.loft(DK,[[ol(2.55*S,-1*S,hw*.86),s0-.02],[ol(2.55*S,-1*S,hw*.86),s1+.02]]),"void");
  fix(k,()=>{cast(k,"conc",C,LP);if(o.gun)both(z=>k.cham("conc|"+k.tone(C,.9),.9*S,o.slit,.5*S,1.75*S,s0+o.slit/2,z*hw*.62,.05));
    for(const e of[8,9,12]){const F=face(LP,0,e);grime(k,F,C,{st:.7,sl:o.slit*.8,pk:.2,tie:o.gun?[.45,1.25]:[.3]});}
    // the back wall round the doorway: streaks from under the roof, tie holes, rust below the hood
    {const F=flatF([xd,s0,hw*.94],[0,0,-(hw*.94-dz-dw/2-.3)],[0,s1-s0,0],[-1,0,0]);grime(k,F,C,{st:1,sl:o.slit*.9,pk:.3});}},"piers");
  // the roof: a thick lip rounded over at the top; rain has run down from the edge all round, lichen and damp lie on the slab
  fix(k,()=>{cast(k,"conc",C,LR,{bh:.28*S});
    for(let e=0;e<13;e++){const F=face(LR,1,e),nose=e<8;grime(k,F,C,{st:e===10?1.6:1.3,sl:.34*S,pk:nose?.8:.3,dark:.55,rust:.12});if(e%2===0||e>7)blotch(k,face(LR,2,e),C,e>7?3:2,{r:.28*S});if(e<9||e===12)blotch(k,face(LR,3,e),C,1,{r:.3*S});}
    blotch(k,flatF([-1.2*S,H,-hw*.42],[1.9*S,0,0],[0,0,hw*.84],[0,1,0]),C,o.gun?8:6,{r:.38*S});
    // smoke from the guns has blackened the brow, a splinter has taken a bite out of the lip, hooks for the camouflage net rust along it
    for(const e of o.gun?[3,4]:[3,4,1])spot(k,face(LR,1,e),MT+mx(C,"#1d1c19",.62),face(LR,1,e).len*(e===3?.8:e===4?.2:.5),.1*S,.42*S,.16*S,7,.024);
    for(const e of o.gun?[3,4]:[3,4])spot(k,face(LR,0,e),MT+mx(C,"#1d1c19",.7),face(LR,0,e).len*(e===3?.75:.25),.14*S,.5*S,.14*S,6,.02);
    chip(k,face(LR,1,6),C,.5*S,.2*S,.2*S,1);chip(k,face(LR,2,1),C,.6*S,.25*S,.24*S,0);chip(k,face(LR,1,9),C,1.3*S,.17*S,.16*S,1);
    for(const e of[0,2,5,7,8,9,12]){const F=face(LR,1,e),a=F.P(F.len*.5,.27*S,0),b=F.P(F.len*.5,.2*S,.09);k.bar("#4f3122",[a.x,a.y,a.z],[b.x,b.y,b.z],.022,.022,4);streak(k,F,MT+mx(C,"#73452a",.6),F.len*.5,.2*S,.09,.2*S,MT+mx(C,"#73452a",.3),.026);}},"roof");
  // the wall on the flank, standing clear of the body
  fix(k,()=>k.at([-.4*S,0,hw+.6*S],()=>{const A=[[rect(4*S,.8*S,.12),0],[mv(rect(3.8*S,.75*S,.12),.05),s0*.9]],B=[[mv(rect(2.6*S,.75*S,.12),.6*S),s0*.9],[mv(rect(2.4*S,.7*S,.12),.6*S),s1*.95]];cast(k,"conc",C,A);cast(k,"conc",C,B);
    for(const e of[1,3,5,7]){grime(k,face(A,0,e),C,{st:e===3||e===7?.7:1.5,sl:.7,moss:1,pk:.25,tie:e===3||e===7?[.4,.95]:0});if(e===3||e===7)grime(k,face(B,0,e),C,{st:.8,sl:.5,pk:.3});}chip(k,face(A,0,3),C,2.9*S,.9,.2,1);blotch(k,flatF([-.5*S,s1*.95,-.3*S],[2*S,0,0],[0,0,.6*S],[0,1,0]),C,3,{r:.2});},.1),"flank");
  // the ground comes up round the tail and over the end of it, never into the passage to the door
  const HF=[];fix(k,()=>{const hump=(x,z,rx,h,rz)=>HF.push([x*S,z*S,rx*S,rz*S,turf(k,x*S,z*S,rx*S,h,rz*S,TG,{bare:.86})]);
    hump(-7.7,-1.75,2.2,s0*.8,1.5);hump(-5.2,-2.8,3.4,s0*1.3,1.4);hump(-2.2,-2.95,3,s0*.8,1.05);hump(.8,-2.95,2.2,s0*.45,.9);hump(-4.9,3.55,2.3,s0*.95,.95);
    apron(k,ol(3.12*S,xd,hw),.85*S,.24,["#8a7f58","#7d7550","#6f7242","#93875e"],{keep:(x,z)=>x>-.2*S&&z>-hw*.8||z>0&&x>xd+.4});
    apron(k,mv(rect(4*S,.8*S,.1),-.4*S,hw+.6*S),.55,.2,["#77783f","#6c7240","#857c52"],{keep:(x,z)=>z>hw+.6*S});},"earth");
  {const T=[];for(const[x,z,rx,rz,f]of HF)for(let i=0;i<(rx>2.5*S?9:6);i++){const a=i*2.4+x,d=Math.sqrt((i+.5)/9)*.8,X=x+Math.cos(a)*d*rx,Z=z+Math.sin(a)*d*rz;if(X>xd-.2&&X<px+2.2*S&&Z>zs-.1)continue;T.push([X,f(X,Z)-.03,Z,.4]);}
    for(let i=0;i<9;i++){const a=(i/8-.5)*2.6;T.push([1.35*S+Math.cos(a)*2.35*S,.1,Math.sin(a)*(hw+.45),.3]);}for(let i=0;i<4;i++)T.push([-1.9*S+i*1.1*S,.12,hw+1.25*S,.3]);grass(k,T,TG,7,.3);}
  rocks(k,[[-6.4*S,s0*.75,-1*S,.22*S],[-7*S,.2,3.3*S,.32*S]],"#8b8678");fix(k,()=>stones(k,2.6*S,.02,-hw-.5,.7,5,"#8d897c",.13));
  // the doorway, full height, in the square end of the body: frame, lintel with a small hood, steel door standing open
  fix(k,()=>{k.box(DK,.1,dh,dw,xd-.05,dh/2,dz);both(z=>k.cham("conc|"+k.tone(C,1.06),.3,dh+.1,.24,xd-.1,(dh+.1)/2,dz+z*(dw/2+.12),.03));k.cham("conc|"+k.tone(C,1.06),.75,.26,dw+.8,xd-.32,dh+.2,dz,.04);
    {const F=flatF([xd-.695,dh+.07,dz+dw/2+.4],[0,0,-(dw+.8)],[0,.26,0],[-1,0,0]);grime(k,F,C,{st:2.2,sl:.24,dark:.55,rust:.3});}
    k.box("#2a2822",.08,.06,dw,xd-.12,.03,dz);},"door");
  tag(k,"drum",()=>k.at([xd-.12,0,dz+dw/2],()=>{k.cham("metal|#565b4c",.09,dh*.95,dw*.92,-dw*.4,dh*.49,.1,.02);for(const y of[.22,.8])k.box("metal|#3f4238",.1,.09,dw*.86,-dw*.4,dh*y,.1);k.box("rust",.13,.06,.3,-dw*.45,dh*.55,.1);k.box("#23221e",.11,.12,.3,-dw*.2,dh*.72,.1);},1.25),"leaf");
  // the passage: boards on the ground between the tail and a wall that steps down, then the trench
  fix(k,()=>{k.box("#1f1a14",xd-px,.05,pw*2-.2,(xd+px)/2,.03,dz);k.W("board",()=>{for(let x=xd-.4;x>px;x-=.62)k.box("board|"+k.tone("#6f5e42",.8+k.r()*.35),.36,.05,1.1,x,.08,dz);});
    const W1=[[mv(rect(1.5*S,.36,.05),xd-.75*S,zw),0],[mv(rect(1.5*S,.36,.05),xd-.75*S,zw),s1*.98]],W2=[[mv(rect(1.9*S,.36,.05),px+.95*S,zw),0],[mv(rect(1.9*S,.36,.05),px+.95*S,zw),s0*.72]];cast(k,"conc",C,W1);cast(k,"conc",C,W2);
    for(const e of[6,2]){grime(k,face(W1,0,e),C,{st:1.2,sl:.8,moss:1,pk:.2,tie:[.5,1.2]});grime(k,face(W2,0,e),C,{st:1.2,sl:.5,moss:1});}
    // the cut face of the tail along the passage
    grime(k,flatF([xd-.1,0,zs+.0],[px+1.6*S-xd,0,0],[0,s0*.8,0],[0,0,1]),C,{st:1.3,sl:.6,moss:1.3,off:1});},"passage");
  if(o.gun){k.arc=.6;fix(k,()=>{k.cham("metal|#4b4d47",.14,1.3,2,2.45*S,s0+o.slit*.45,0,.03);k.ball("metal|#454740",.6,2.5*S,gy,0,.9,1,1.1,false,12);},"mantlet");tag(k,"mg",()=>{barrel(k,2.4*S,gy,0,4.8,.2);k.turn("#3a3c37",[2.4*S+2.2,gy+.09,0],"x",[[0,.21],[.5,.2],[.52,.17]],10);});}
  else{tag(k,"mg",()=>barrel(k,2.1*S,gy,0,1.9,.06));tag(k,"mg",()=>barrel(k,1.9*S,gy,-1.2*S,1.6,.055,.5));}
  tag(k,"lamp",()=>{k.bar("metal|#4a4a44",[-.6*S,H-.1,-1.1*S],[-.6*S,H+.55*S,-1.1*S],.1*S,.1*S,8);k.ball("metal|#4a4a44",.17*S,-.6*S,H+.57*S,-1.1*S,1,.5,1,false,8);},"vent");
  fix(k,()=>spot(k,flatF([-.6*S-.4,H,-1.1*S-.4],[.8,0,0],[0,0,.8],[0,1,0]),MT+mx(C,"#6b4126",.5),.4,.4,.3*S,.24*S,7,.03));};
BD.lmg_at=(st,n)=>{const k=new BKit(st,n);G0(k,6,"#6f6f45");cliffBunker(k,{S:1,slit:.62,sill:1.35});return k;};
BD.lcas_at=(st,n)=>{const k=new BKit(st,n);G0(k,9,"#6f6f45");cliffBunker(k,{S:1.5,slit:1.75,sill:1.35,gun:1});return k;};
// a square concrete box with its roof slab: walls, slab, wear; returns the two stacks of outlines
const boxBunker=(k,C,A,R,o={})=>{fix(k,()=>{cast(k,"conc",C,A);wear(k,A,C,{top:0,tie:o.tie,pk:o.pk??.4,st:o.st??.8});for(const[e,u,v,r,b]of o.chA||[])chip(k,face(A,0,e),C,u,v,r,b);},"base");
  fix(k,()=>{cast(k,"conc",C,R);wear(k,R,C,{st:1.5,sl:.5,pk:.5,rust:.12,dark:.55,top:o.top,tr:o.tr});for(const[e,u,v,r,b]of o.chR||[])chip(k,face(R,0,e),C,u,v,r,b);},"roof");},
 // steel door standing open on its hinges at x,z (the opening faces -x)
 leaf=(k,x,z,w,h,a=1.25)=>tag(k,"drum",()=>k.at([x,0,z+w/2],()=>{k.cham("metal|#565b4c",.08,h*.95,w*.92,-w*.4,h*.49,.1,.02);for(const y of[.22,.8])k.box("metal|#3f4238",.09,.08,w*.86,-w*.4,h*y,.1);k.box("#23221e",.1,.1,.24,-w*.2,h*.7,.1);},a),"leaf");
BD.linl_at=(st,n)=>{const k=new BKit(st,n);G0(k,4.6,"#75683f");bank(k,3.5,.5,["#7c6b48","#75704a","#6a7040","#84744e"]);
  // half sunk: a concrete box with a wide slit in front, a "Tobruk" ring behind with a second gunner standing in it
  const A=[[mv(rect(3.4,4.2,.35),.7),0],[mv(rect(3.3,4.1,.35),.7),1.15]],R=[[mv(rect(3.9,4.7,.45),.8),1.15],[mv(rect(3.9,4.7,.45),.8),1.6],[mv(rect(3.3,4.1,.6),.7),1.8]];
  boxBunker(k,AC,A,R,{chA:[[0,.5,.4,.2,1],[4,2.6,.7,.16,0]],chR:[[0,2.9,.22,.18,1],[6,1.2,.2,.16,0],[4,.8,.2,.15,1]]});
  fix(k,()=>{steps(k,2.36,.72,0,3.2,.72,2,AC,.5,.16);soot(k,face(R,0,0),AC,1.9,.9,.42);slit(k,.7,.8,2.12,1,.22,Math.PI/2);slit(k,.7,.8,-2.12,1,.22,Math.PI/2);},"emb");tag(k,"mg",()=>barrel(k,2.1,.74,0,1.1,.055));
  fix(k,()=>{k.turn("conc|"+AC,[-1.9,0,0],"y",[[0,1.75],[1.05,1.6],[1.2,1.35],[1.2,.72],[.3,.68]],18);k.turn("conc|"+k.tone(AC,.82),[-1.9,0,0],"y",[[1.21,1.36],[1.21,1.16]],18);k.at([-1.9,0,0],()=>k.cham(DK,1,.04,1,0,.32,0,.01));
    for(let i=0;i<7;i++){const a=1.2+i*.62,F=flatF([-1.9+Math.sin(a)*1.72,.0,Math.cos(a)*1.72],[Math.cos(a)*.5,0,-Math.sin(a)*.5],[-Math.sin(a)*.1,1.05,-Math.cos(a)*.1],[Math.sin(a),.1,Math.cos(a)]);grime(k,F,AC,{st:2.5,sl:.6,moss:1,dark:.45});}},"ring");
  k.at([-1.9,0,0],()=>gunman(k,-.1,.27,0));
  let f1,f2;fix(k,()=>{f1=turf(k,.3,-2.5,2.1,1.45,1.3,TG,{ns:12,nr:3});f2=turf(k,.3,2.5,2.1,1.5,1.3,TG,{ns:12,nr:3});apron(k,mv(rect(3.4,4.2,.35),.7),.6,.22,["#7c6b48","#75683f","#6f7040"],{keep:(x,z)=>x>1.6});},"earth");
  grass(k,[[.3,1.4,-2.5,.5],[1.2,f1(1.2,-2.5),-2.5,.4],[-.6,f1(-.6,-2.6),-2.6,.4],[.2,1.45,2.6,.5],[1.1,f2(1.1,2.5),2.5,.4],[-.7,f2(-.7,2.4),2.4,.4],[2.9,.1,1.6,.3],[2.9,.1,-1.5,.3],[-3.4,.25,-1.6,.3]],TG);k.boxes(-3.3,1.9,[[0,0,0,.8,.45,.5]],"#6f6b48");return k;};
// ===== Pacific: the light posts are logs under earth and grass; the heavy ones, further back, are concrete with rock shoulders and rubble on the roof =====
const PC="#8b867a",RK="#857d6c",RK2="#a89f8a",PG=["#66802f","#728d35","#7f9a3a","#8ca544","#99ad50"];
// a lump of rock: rough outlines stacked in ledges, never two alike
const crag=(k,x,z,r,h,sx=1,sz=1,col=RK,y=0)=>fix(k,()=>{const n=9,ph=k.r()*9,L=[],m=4,f=i=>.78+.42*vn(i*1.7+ph,ph*2);let ox=0,oz=0;
   for(let j=0;j<=m;j++){const u=j/m,q=j===m?.34:1-u*u*.42-(j%2?.02:.09)*(j>0)+k.r()*.06;ox+=(k.r()-.5)*r*.13;oz+=(k.r()-.5)*r*.13;L.push([Array.from({length:n},(_,i)=>{const a=i/n*TAU,R=r*q*f(i)*(.94+k.r()*.12);return[x+ox+Math.cos(a)*R*sx,z+oz+Math.sin(a)*R*sz];}),y+h*(j===m?1:u*.93)]);}
   k.c=V3(x,y+h*.3,z);for(let j=0;j<m;j++){const[A,y0]=L[j],[B,y1]=L[j+1],c0=k.tone(col,.8+k.r()*.3);for(let i=0;i<n;i++){const e=(i+1)%n;k.quad("stone|"+k.tone(c0,.9+k.r()*.2+(j%2?.08:0)),V3(A[i][0],y0,A[i][1]),V3(A[e][0],y0,A[e][1]),V3(B[e][0],y1,B[e][1]),V3(B[i][0],y1,B[i][1]));}}
   {const[T,yt]=L[m];for(let i=1;i<n-1;i++)k.tri("stone|"+k.tone(col,1.12),V3(T[0][0],yt,T[0][1]),V3(T[i][0],yt,T[i][1]),V3(T[i+1][0],yt,T[i+1][1]));}k.c=null;},"rock");
// the rear entrance: a low concrete porch with a dark doorway and walls holding back the earth
const porch=(k,x,z,w,h,col)=>{fix(k,()=>{const A=[[mv(rect(1.5,w,.1),x-.6,z),0],[mv(rect(1.5,w,.1),x-.6,z),h]],B=[[mv(rect(2,w+.5,.2),x-.65,z),h],[mv(rect(2,w+.5,.2),x-.65,z),h+.35]];cast(k,"conc",col,A);cast(k,"conc",col,B);for(const e of[2,6]){grime(k,face(A,0,e),col,{st:1.2,sl:.7,moss:1,pk:.3});}grime(k,face(B,0,4),col,{st:2,sl:.3,rust:.2});blotch(k,flatF([x-1.5,h+.35,z-w*.4],[1.6,0,0],[0,0,w*.8],[0,1,0]),col,3,{r:.2});
    k.box(DK,.1,h*.82,w*.55,x-1.36,h*.41,z);both(q=>k.at([x-1.9,0,z+q*(w*.5+.35)],()=>{const W=[[rect(2,.35,.05),0],[rect(1.5,.35,.05),h*.75]];cast(k,"conc",col,W,{bh:.52});grime(k,face(W,0,q>0?2:6),col,{st:1.4,sl:.6,moss:1});},.28*q));},"porch");leaf(k,x-1.4,z-w*.14,w*.5,h*.8,1.15);};
// the light ones: a low hump of earth grown over with grass, a wide slit framed in grey, weathered logs. Used on the beach and inland
const LOGG="#8d8674";
const leaves=(k,x,z,n,l)=>fix(k,()=>k.W("leaf",()=>{for(let i=0;i<n;i++){const a=i/n*TAU+k.r()*.6,u=.75+k.r()*.35,c=["#4f7a3a","#5f8a44","#446b34"][i%3],c2=k.tone(c,.7),P=[[0,0],[l*.3*u,l*.55*u],[l*.66*u,l*.86*u],[l*.98*u,l*.8*u]],W=[.06,.2*l,.15*l,.012];
    k.at([x,.03,z],()=>{for(let j=0;j<3;j++){const[a0,h0]=P[j],[a1,h1]=P[j+1];both(s=>{const A=V3(a0,h0,0),B=V3(a1,h1,0),C2=V3(a1,h1+W[j+1]*.4,s*W[j+1]),D=V3(a0,h0+W[j]*.4,s*W[j]);k.tri(s>0?c:c2,A,B,C2);k.tri(s>0?c:c2,A,C2,D);k.tri(c2,A,C2,B);k.tri(c2,A,D,C2);});}},a);}}));
const fronds2=(k,x,y,z,n,l=1.6)=>fix(k,()=>k.W("leaf",()=>fronds(k,x,y,z,n,l)));
const logMound=(k,R,H,w)=>{const x=R*.62,y0=H*.24,y1=H*.68,LG=(a,b,r,o)=>tag(k,"parked",()=>wlog(k,a,b,r,r*.9,k.tone(LOGG,.85+k.r()*.3),o));let hf;
  // the hump is built from overlapping humps so the outline stays uneven; bare trodden earth in front of the slit
  fix(k,()=>{hf=turf(k,-.25*R,0,R*.98,H,R*1.02,PG,{ns:18,nr:5,bare:.93,soil:"#8a7c58"});turf(k,.02*R,-.55*R,R*.72,H*.72,R*.55,PG,{ns:11,nr:3,bare:2});turf(k,.02*R,.55*R,R*.72,H*.78,R*.55,PG,{ns:11,nr:3,bare:2});turf(k,.5*R,0,R*.5,H*.2,w*.72,["#7d7052","#8a7c58","#74694c"],{ns:10,nr:2,mat:"earth",bare:2});
    // the slit: a dark box in a frame of earth
    k.box("earth|#6d6148",.7,y1+.1,w+.2,x-.3,(y1+.1)/2,0);k.box(DK,.12,y1-y0,w-.25,x+.08,(y0+y1)/2,0);k.box(DK,.1,H*.5,.8,-R*1.12,H*.25,.35*R);},"earth");
  // two long logs, short posts between them, the gun and a helmet behind it
  LG([x+.16,y0,-w/2-.25],[x+.16,y0,w/2+.2],.15);LG([x+.16,y1+.06,-w/2-.35],[x+.16,y1+.06,w/2+.35],.17,{knot:1});LG([x-.12,y1+.2,-w/2-.2],[x-.12,y1+.2,w/2+.3],.15);
  both(s=>{for(const d of[0,.28])LG([x+.14,y0,s*(w/2-.12-d)],[x+.14,y1,s*(w/2-.12-d)],.11);});
  fix(k,()=>k.ball("#4a4c36",.17,x+.1,(y0+y1)/2+.06,-w*.2,1,.8,1,false,8),"helmet");tag(k,"mg",()=>barrel(k,x-.2,(y0+y1)/2,.05,1.05,.05));
  // the crawl hole behind, framed the same way
  both(s=>LG([-R*1.14,0,.35*R+s*.48],[-R*1.14,H*.56,.35*R+s*.48],.1));LG([-R*1.14,H*.58,.35*R-.7],[-R*1.14,H*.58,.35*R+.7],.12);
  // stones shaken loose round the slit, a fallen log on top, broad leaves, grass all over
  rks(k,[[x-.1,y1+.32,w*.32,.2],[x-.35,y1+.5,w*.18,.17],[x+.3,.1,-w*.5,.24],[x+.35,.1,w*.52,.27],[x+.1,.3,w*.62,.2],[-.1*R,H*.98,-.25*R,.24],[-.2*R,H*.98,-.02*R,.18]],"#a59d8a");
  fix(k,()=>{stones(k,x-.5,y1+.42,-w*.2,.5,6,"#a59d8a",.09);stones(k,x+.55,.03,0,w*.5,7,"#a59d8a",.08);stones(k,-.45*R,hf(-.45*R,.5*R)+.02,.5*R,.4,5,"#a59d8a",.09);},"gravel");
  LG([-.5*R,hf(-.5*R,-.45*R)+.1,-.45*R],[-.12*R,hf(-.12*R,.3*R)+.1,.3*R],.14,{knot:1});leaves(k,x+.1,-w*.68,5,1.15);leaves(k,-.5*R,1.02*R,4,.9);
  const T=[];for(let i=0;i<26;i++){const a=i*2.4,d=Math.sqrt((i+.5)/26)*.9,px=-.25*R+Math.cos(a)*d*R*.95,pz=Math.sin(a)*d*R;if(px>x-.6&&Math.abs(pz)<w*.62)continue;T.push([px,hf(px,pz)-.04,pz,.5]);}for(let i=0;i<8;i++){const a=i/8*TAU+.3;if(Math.abs(Math.sin(a))<.5&&Math.cos(a)>0)continue;T.push([-.2*R+Math.cos(a)*R*1.08,.03,Math.sin(a)*R*1.1,.4]);}grass(k,T,PG,8,.26);};
BD.lmg_pa=(st,n)=>{const k=new BKit(st,n);G0(k,5.8,"#b3a47c");
  // concrete first: a broad front with two slits and a buttress between them
  const A=[[rect(4.6,6.2,.45),0],[rect(4.4,6,.45),2.1]],R=[[mv(rect(5.2,6.8,.6),.1),2.1],[mv(rect(5.2,6.8,.6),.1),2.65],[mv(rect(4.6,6.1,.9),-.05),2.95]],Bt=[[mv(rect(1.9,1,.18),2.7),0],[mv(rect(1.1,.9,.16),2.45),2.1],[mv(rect(.6,.8,.14),2.3),2.75]];
  boxBunker(k,PC,A,R,{tie:1,top:3,chA:[[0,.5,1.7,.26,1],[2,2.9,1.2,.22,0],[4,4.6,1.5,.2,1],[6,1.2,1.6,.2,0]],chR:[[0,.6,.3,.24,1],[6,2,.3,.2,0],[4,5,.28,.2,1],[2,.9,.3,.18,0]]});
  fix(k,()=>{both(z=>{steps(k,2.26,1.35,1.4*z,2.1,.95,3,PC,.36,.2);soot(k,face(R,0,0),PC,2.8+1.4*z,.75,.5);soot(k,flatF([2.31,1.83,1.4*z-1.05],[0,0,2.1],[0,.27,0],[1,0,0]),PC,1.05,.8,.27);});
    cast(k,"conc",PC,Bt);for(const e of[0,2,6])grime(k,face(Bt,0,e),PC,{st:1.5,sl:1.2,moss:1,pk:.6,damp:1});},"emb");both(z=>tag(k,"mg",()=>barrel(k,1.9,1.35,1.4*z,1.15,.06,-.1*z)));
  // rock shoulders falling away to both sides, the porch behind
  both(z=>{crag(k,1.6,3.7*z,1.35,2.1,1.25,.8,z>0?RK:RK2);crag(k,3.1,4*z,.95,1.1,1.3,.8,z>0?RK2:RK);crag(k,-1.2,3.6*z,1.2,1.7,1.2,.8,RK);});porch(k,-2.2,.6,1.7,1.7,PC);
  // earth and grass on the roof, broken stone at the foot
  let hf;fix(k,()=>{hf=turf(k,-.15,0,2.6,.62,3.3,PG,{y:2.86,ns:16,nr:4,bare:.8,soil:"#8b7f60"});},"rooftop");fix(k,()=>{apron(k,rect(4.6,6.2,.45),.7,.3,["#b3a47c","#a39468","#8f8a5c","#bcae88"],{keep:(x,z)=>x>1.5||x<-1.8&&z<-.5});},"earth");
  {const T=[];for(let i=0;i<16;i++){const a=i*2.4,d=Math.sqrt((i+.5)/16)*.85,X=-.15+Math.cos(a)*d*2.5,Z=Math.sin(a)*d*3.2;T.push([X,hf(X,Z)-.04,Z,.5]);}T.push([3.4,.05,1.4,.5],[3.5,.05,-1.8,.45],[3.3,.05,-.3,.4],[-3.2,.05,-1.8,.5],[2.9,.05,3.1,.4]);grass(k,T,PG,8,.28);}
  rks(k,[[3.9,.12,-.9,.34],[4.1,.1,.9,.28],[-.6,3.3,2.2,.3],[.7,3.2,-2.2,.26],[-1.6,3.25,-.6,.22]],RK2);fix(k,()=>{stones(k,3.6,.03,.2,1.2,7,RK2,.1);stones(k,.4,3.4,.8,.8,5,RK2,.09);});fronds2(k,-1.3,1.7,-3.7,6,1.3);return k;};
BD.lcas_pa=(st,n)=>{const k=new BKit(st,n);G0(k,8,"#ad9e78");
  // a great square box of concrete with a framed mouth, a thick layer of coral rubble and earth on the roof to burst shells
  const A=[[rect(8,8.2,.35),.3],[rect(7.8,8,.35),3.7]],R=[[rect(8.7,8.9,.45),3.7],[rect(8.7,8.9,.45),4.4]],Pl=[[rect(9.6,9.8,.6),0],[rect(9.4,9.6,.6),.35]];
  fix(k,()=>{cast(k,"conc",PC,Pl);wear(k,Pl,PC,{top:0,roof:0,st:0,pk:.3});},"plinth");
  boxBunker(k,PC,A,R,{tie:1,top:0,st:.7,chA:[[0,1,2.6,.34,1],[2,5.2,1.8,.3,0],[4,2,2.4,.3,1],[4,6.4,1.2,.26,0],[6,3,2,.3,1],[2,1.6,2.9,.24,1]],chR:[[0,.9,.36,.28,1],[6,2.6,.36,.26,0],[4,6.5,.34,.26,1],[2,4.4,.35,.24,0]]});
  // the frame round the mouth stands out from the wall, then steps in to the gun
  fix(k,()=>{for(const[y,h,z,w]of[[3.25,.5,0,5.4],[.55,.45,0,5.4]])k.cham("conc|"+k.tone(PC,1.04),.7,h,w,4.15,y,z,.05);both(z=>k.cham("conc|"+k.tone(PC,1.04),.7,2.8,.55,4.15,1.9,2.45*z,.05));
    steps(k,4,1.9,0,4.4,2.3,4,PC,.5,.26);{const F=flatF([4.51,3,-2.7],[0,0,5.4],[0,.5,0],[1,0,0]);soot(k,F,PC,2.7,1.5,.5);grime(k,F,PC,{st:1.2,sl:.4,pk:.6});soot(k,face(R,0,0),PC,4.2,1.6,.6);}
    both(z=>grime(k,flatF([4.51,.5,2.45*z-.27],[0,0,.55],[0,2.8,0],[1,0,0]),PC,{st:2,sl:1.6,pk:1}));k.cham("metal|#4b4d47",.14,1.2,1.9,3.95,1.9,0,.03);k.ball("metal|#454740",.52,4.05,1.9,0,.9,1,1.1,false,12);},"emb");tag(k,"mg",()=>barrel(k,4,1.92,0,4.2,.18));
  // rubble on the roof: many small pieces over a bed of earth, grass between them
  let hf;fix(k,()=>{hf=turf(k,0,0,4,.8,4.1,["#8b7f60","#978a68","#7f7558","#8a8a5c"],{y:4.33,ns:18,nr:4,mat:"earth",bare:2});
    for(let i=0;i<78;i++){const a=i*2.4+k.r()*.8,d=Math.sqrt((i+.5)/78)*3.75*(.9+k.r()*.15),X=Math.cos(a)*d,Z=Math.sin(a)*d,r=i%4===0?.34+k.r()*.26:.12+k.r()*.2;rk(k,X,hf(X,Z)+r*.15,Z,r,i%3?RK2:RK,1+k.r()*.5,.55+k.r()*.3,1+k.r()*.4);}},"rubble");
  {const T=[];for(let i=0;i<12;i++){const a=i*2.4+1,d=Math.sqrt((i+.5)/12)*3.4,X=Math.cos(a)*d,Z=Math.sin(a)*d;T.push([X,hf(X,Z),Z,.5]);}T.push([5.3,.05,3.9,.5],[5.2,.05,-4,.5],[-5.2,.05,2.2,.5],[5.4,.4,0,.4]);grass(k,T,PG,8,.3);}
  // rock piled against the sides, the porch behind, sand in front
  crag(k,-1.4,5.1,2,2.9,1.3,.8,RK);crag(k,1.7,5.2,1.4,1.7,1.2,.8,RK2);crag(k,-.8,-5.2,2.1,2.5,1.4,.8,RK2);crag(k,2.3,-5.1,1.2,1.4,1.2,.8,RK);porch(k,-3.9,-1.2,2.2,2.2,PC);
  fix(k,()=>{both(z=>turf(k,5.6,2.9*z,1.4,.45,1.1,["#c4b287","#b8a67c","#cdbc92"],{ns:10,nr:2,mat:"earth",bare:2}));stones(k,5.9,.03,0,1.6,8,RK2,.12);},"sand");rks(k,[[6.3,.15,-2.2,.42],[6.5,.12,2.4,.36]],RK2);
  tag(k,"lamp",()=>{k.bar("metal|#4a4a44",[-2.4,4.6,-2.6],[-2.4,5.9,-2.6],.13,.13,8);k.ball("metal|#4a4a44",.22,-2.4,5.92,-2.6,1,.5,1,false,8);},"vent");fronds2(k,-1.4,2.9,5.2,6,1.7);fronds2(k,-.8,2.5,-5.3,6,1.6);return k;};
BD.linl_pa=(st,n)=>{const k=new BKit(st,n);G0(k,4.4,"#7c7a48");logMound(k,2.9,1.95,3);return k;};
// ===== Mediterranean: pale round pillboxes, dry stone, whitewash =====
const MC="#bdb39a",MS="#a3987e",MG=["#8f8a52","#a39a5c","#7f8048","#b3a66a"];
const circ0=(r,n)=>Array.from({length:n},(_,i)=>[Math.cos((i-.5)/n*TAU)*r,Math.sin((i-.5)/n*TAU)*r]),
 dome=(k,r,h,col)=>{const n=16,L=[[circ0(r*1.04,n),0],[circ0(r,n),h],[circ0(r*.98,n),h+.12],[circ0(r*.84,n),h+.12+r*.2],[circ0(r*.52,n),h+.1+r*.36],[circ0(r*.16,n),h+.1+r*.41]];
   fix(k,()=>{cast(k,"conc",col,L,{max:6});for(let e=0;e<n;e++){grime(k,face(L,0,e),col,{st:1,sl:h*.55,pk:.6,moss:.8,damp:1,dark:.42});if(e%3===0)blotch(k,face(L,2,e),col,1,{r:.16});if(e%4===1)blotch(k,face(L,3,e),col,1,{r:.16});if(e%4===2)streak(k,face(L,2,e),MT+mx(col,"#33312b",.4),face(L,2,e).len*.5,face(L,2,e).hgt,.14,.4);}
     chip(k,face(L,0,1),col,.4,h*.6,.17,1);chip(k,face(L,0,6),col,.5,h*.5,.15,0);chip(k,face(L,0,11),col,.4,h*.7,.15,1);},"shell");return L;},
 dryWall=(k,L,col,nm="wall")=>fix(k,()=>rks(k,L,col),nm);
BD.lmg_me=(st,n)=>{const k=new BKit(st,n);G0(k,4.4,"#8f8358");const L=dome(k,2.35,1.5,MC);
  fix(k,()=>{for(const a of[0,.85,-.85]){slit(k,Math.cos(a)*2.36,1.05,Math.sin(a)*2.36,.9,.26,-a);}soot(k,face(L,0,0),MC,face(L,0,0).len/2,.42,.34,1.16);},"emb");tag(k,"mg",()=>barrel(k,2.1,1.05,0,.8,.045));
  // a skirt of field stone, a low wall to each side, the door behind
  {const W=[];for(let i=0;i<22;i++){const a=i/22*TAU;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.35)continue;W.push([Math.cos(a)*2.75,.25,Math.sin(a)*2.75,.42,1,.75,1]);}dryWall(k,W,MS,"skirt");}
  both(s=>{const W=[];for(let i=0;i<5;i++)W.push([1.2-i*.1,.3,s*(3+i*.62),.4,1.1,.85,.9],[1.2-i*.1,.75,s*(3.2+i*.62),.3,1.1,.8,.9]);dryWall(k,W,MS);});
  fix(k,()=>{k.cham("plaster|#cfc6ad",.4,1.5,1.3,-2.45,.75,0,.04);slit(k,-2.68,.7,0,.75,1.25);grime(k,flatF([-2.66,0,.65],[0,0,-1.3],[0,1.5,0],[-1,0,0]),MC,{st:0,moss:1,damp:1});},"door");tag(k,"drum",()=>k.cham("timber|#6b5a40",.06,1.2,.7,-2.7,.7,.75,.01,0,.5),"leaf");
  grass(k,[[3.2,.05,1.9,.4],[3.1,.05,-2.2,.4],[-2.2,.05,2.6,.4],[-1.6,.05,-3,.4],[.4,.05,3.4,.4]],MG,6,.22);return k;};
BD.lcas_me=(st,n)=>{const k=new BKit(st,n);G0(k,6,"#8f8358");
  const A=[[rect(6,5.6,.4),0],[rect(5.8,5.4,.4),2.1]];fix(k,()=>withM("stone",()=>{cast(k,"stone",MS,A,{bh:.35});wear(k,A,MS,{top:0,st:.7,pk:.4,dark:.4});}),"base");
  fix(k,()=>{k.at([0,2.1,0],()=>k.ball("conc|"+MC,1,0,0,0,3,.85,2.8,true,16));const F=flatF([-1.3,2.9,-1.2],[2.6,0,0],[0,0,2.4],[0,1,0]);blotch(k,F,MC,5,{r:.3});},"roof");
  fix(k,()=>{for(let i=0;i<3;i++)k.cham("conc|"+k.tone(MC,.9-i*.1),.14,1.5-i*.22,3.5-i*.45,3-i*.06,1.2,0,.03);slit(k,2.94,1.2,0,2,.8,0,.14);soot(k,flatF([3.08,1.75,-1.75],[0,0,3.5],[0,.3,0],[1,0,0]),MC,1.75,1.1,.3);},"emb");tag(k,"mg",()=>barrel(k,2.3,1.22,0,3,.13));
  // rubble walls flanking the mouth, and a lean-to of poles and canvas behind
  both(s=>{const W=[];for(let i=0;i<7;i++)W.push([3.2+i*.1,.32,s*(3.1+i*.6),.42,1.1,.9,.9],[3.2+i*.1,.85,s*(3.3+i*.6),.34,1.1,.85,.9]);dryWall(k,W,"#978c72");});
  fix(k,()=>{k.cham("plaster|#cfc6ad",.5,1.8,1.6,-3.2,.9,1,.05);slit(k,-3.48,.85,1,.9,1.5);},"door");k.W("canvas",()=>k.plate("#9a8c64",[[-3.3,2,-2.4],[-5.2,1.3,-2.4],[-5.2,1.3,-.3],[-3.3,2,-.3]],.04));both(s=>k.bar("#6b5a40",[-5.15,0,-1.35+s],[-5.15,1.3,-1.35+s],.06,.06,6));
  fix(k,()=>apron(k,rect(6,5.6,.4),.6,.22,["#8f8358","#9a8c62","#84794f"],{}),"earth");grass(k,[[3.6,.05,1.5,.4],[-3.5,.05,2.9,.4],[.5,.2,3.1,.4],[-1,.2,-3.1,.4],[3.5,.05,-1.4,.4]],MG,6,.22);return k;};
BD.linl_me=(st,n)=>{const k=new BKit(st,n);G0(k,3.6,"#8a7f55");
  // a round hut of mortared stone under a flat concrete cap
  {const W=[];for(let j=0;j<4;j++)for(let i=0;i<14;i++){const a=(i+(j%2)*.5)/14*TAU,sl=j===2&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.5;if(!sl)W.push([Math.cos(a)*1.85,.22+j*.4,Math.sin(a)*1.85,.36,1,.62,1.25]);}dryWall(k,W,MS);}
  fix(k,()=>k.turn(DK,[0,0,0],"y",[[0,1.6],[1.6,1.6]],12),"void");const L=[[circ0(2.02,14),1.62],[circ0(1.98,14),1.82],[circ0(1.3,14),1.96],[circ0(.2,14),2.02]];fix(k,()=>{cast(k,"conc",MC,L);for(let e=0;e<14;e+=2){blotch(k,face(L,1,e),MC,1,{r:.16});streak(k,face(L,0,e+1),MT+mx(MC,"#33312b",.45),.4,.2,.12,.2);}},"roof");
  tag(k,"mg",()=>barrel(k,1.5,1.05,0,.8,.04));fix(k,()=>slit(k,-1.95,.7,0,.7,1.2),"door");grass(k,[[2.4,.05,1.2,.4],[-1.2,.05,2.4,.4],[-2,.05,-1.6,.4],[1.6,.05,-2.2,.4]],MG,6,.22);return k;};
// ===== Soviet and Baltic coast: earth and timber, guns dug in =====
const SOD="#647042",SL="#7b6648",SG=["#5a683c","#647042","#6f7a46","#7a8050"];
const slog=(k,a,b,r,o)=>tag(k,"parked",()=>wlog(k,a,b,r,r*.92,k.tone(SL,.82+k.r()*.34),o));
BD.lmg_su=(st,n)=>{const k=new BKit(st,n);G0(k,4.6,"#6f6a44");
  // a dzot: log front with a slit, the rest under turf
  for(let i=0;i<5;i++){const y=.2+i*.38;if(i===3)both(s=>slog(k,[1.9,y,s*2.1],[1.9,y,s*.7],.19));else slog(k,[1.9,y,-2.1],[1.9,y,2.1],.19,{knot:i===1});}fix(k,()=>k.box(DK,.3,1.6,3.6,1.72,.9,0),"void");tag(k,"mg",()=>barrel(k,1.7,1.34,0,.9,.045));
  both(s=>slog(k,[2,.1,2.05*s],[2,2,2.05*s],.2));slog(k,[2,2.05,-2.3],[2,2.05,2.3],.21);
  let hf;fix(k,()=>{hf=turf(k,-.9,0,3.3,2.25,3,SG,{ns:18,nr:5});turf(k,-2.6,1.6,1.6,1,1.5,SG,{ns:10,nr:3});
  // communication trench behind, boarded
    k.box("#2a241c",2.6,.05,1,-4.4,.04,-.6);both(s=>k.box("board|#7a6648",2.6,.5,.08,-4.4,.25,-.6+.55*s));},"earth");
  {const T=[];for(let i=0;i<20;i++){const a=i*2.4,d=Math.sqrt((i+.5)/20)*.85,X=-.9+Math.cos(a)*d*3.2,Z=Math.sin(a)*d*2.9;if(X>1.4)continue;T.push([X,hf(X,Z)-.04,Z,.5]);}T.push([2.6,.05,2.6,.4],[2.7,.05,-2.5,.4]);grass(k,T,SG,7,.3);}return k;};
BD.lcas_su=(st,n)=>{const k=new BKit(st,n);G0(k,6.2,"#6f6a44");bank(k,4.9,1,["#74683f","#6a7040","#75704a","#7d7048"]);sackRing(k,4.2,3,0,.7);
  // a field gun in its pit: shield, trail, wheels, shells stacked, a net on poles overhead
  aim(k,"gun",[.6,0,0],1.15,()=>typeof GSW!=="undefined"&&GSW.on()?GSW.pak(k,.6):k.at([.6,0,0],()=>{tag(k,"yardGun",()=>{both(s=>k.wheel("#4a4f3a",.62,.2,0,.62,1.05*s,"metal",12));k.bar("#4a4f3a",[0,.62,-1.05],[0,.62,1.05],.08,.08,8);k.plate("#4f5440",[[.35,.35,-1.25],[.35,.35,1.25],[.2,1.75,1.1],[.2,1.75,-1.1]],.05);
    barrel(k,-.6,1.15,0,3.9,.11,0,.05);k.cham("#4a4f3a",1.3,.34,.4,-.5,1.05,0,.05);both(s=>k.bar("#4a4f3a",[-.2,.55,.3*s],[-3,.12,1.1*s],.08,.07,8));});}));
  for(let i=0;i<8;i++)k.bar("brass",[-2+(i%4)*.26,0,2.6+(i/4|0)*.28],[-2+(i%4)*.26,.7,2.6+(i/4|0)*.28],.09,.04,8);k.boxes(-2.3,-2.8,[[0,0,0],[1.2,0,.1]],"#5f6a44");
  for(const[x,z]of[[-3,-3],[-3,3],[2.6,-3],[2.6,3]])k.bar(SL,[x,0,z],[x,2.9,z],.09,.08,6);k.W("net",()=>k.cloth((u,v)=>[-3.2+u*6,2.9-Math.sin(u*3.14)*.35-Math.sin(v*3.14)*.3,-3.2+v*6.4],8,8,(u,v)=>["#55602f","#6a6a3a","#4c5a2c","#74704a"][((u*8|0)+(v*8|0)*3)%4],.03));
  if(!(typeof GSW!=="undefined"&&GSW.on()))crew(k,-1.7,.05,.9);grass(k,[[5.2,.1,1.5,.5],[4.9,.1,-2.6,.5],[-5.3,.1,.6,.5],[-2,.1,5.1,.5],[.5,.1,-5.4,.5]],SG,7,.3);return k;};
BD.linl_su=(st,n)=>{const k=new BKit(st,n);G0(k,3.8,"#6f6a44");sackRing(k,2.15,4,0,.42);
  // a machine gun nest: sandbags and turf, a roof of logs on four posts
  for(const[x,z]of[[1.5,1.5],[1.5,-1.5],[-1.5,1.5],[-1.5,-1.5]])k.bar("timber|"+SL,[x,0,z],[x,1.75,z],.11,.1,6);for(let z=-1.8;z<=1.81;z+=.4)slog(k,[-1.9,1.85,z],[1.9,1.85,z],.19,{n:6});
  let hf;fix(k,()=>{hf=turf(k,0,0,2.1,.42,2,SG,{y:1.98,ns:12,nr:3});},"earth");grass(k,[[.3,hf(.3,.2),.2,.5],[-.8,hf(-.8,-.6),-.6,.4],[.6,hf(.6,-.9),-.9,.4],[-.3,hf(-.3,1),1,.4],[2.9,.05,1.2,.4],[-2.6,.05,-1.6,.4]],SG,7,.28);
  gunman(k,.2,0,0);k.boxes(-1,-.9,[[0,0,0,.7,.4,.45]],"#5f6a44");return k;};
// ===== Britain and the American coasts: brick-shuttered pillboxes, sandbags, corrugated iron =====
const BR="#8a5c46",UC="#8b887c",UG=["#6f7a40","#7a8446","#65703a","#858a4c"];
const hexa=(r,n=6)=>Array.from({length:n},(_,i)=>[Math.cos((i+.5)/n*TAU)*r,Math.sin((i+.5)/n*TAU)*r]);
// walls in bands of brick shuttering and concrete: S = [[material, colour, outline, y0, y1],...]
const banded=(k,S,nm)=>fix(k,()=>{for(const[m,c,P,y0,y1]of S){const L=[[P,y0],[P,y1]];withM(m,()=>{cast(k,m,c,L,{bh:m==="brick"?.3:.26});wear(k,L,c,{top:0,roof:0,st:y1-y0>.4?.9:0,sl:(y1-y0)*.8,pk:.5,moss:1,dark:.45});});}},nm);
BD.lmg_uk=(st,n)=>{const k=new BKit(st,n);G0(k,4.4,"#6f7040");
  // the six-sided pillbox of 1940: brick below, a concrete band and roof, a loophole in five faces
  banded(k,[["brick",BR,hexa(2.7),0,1.05],["conc",UC,hexa(2.7),1.05,1.55],["brick",BR,hexa(2.7),1.55,1.9]],"base");const R=[[hexa(2.9),1.9],[hexa(2.9),2.2],[hexa(2.6),2.3]];fix(k,()=>{cast(k,"conc",UC,R);wear(k,R,UC,{st:1.6,sl:.28,pk:.4,roof:0,top:6,tr:.3});},"roof");
  fix(k,()=>{for(let i=0;i<6;i++){const a=i/6*TAU,d=2.7*Math.cos(Math.PI/6)+.02;if(i===3){slit(k,Math.cos(a)*d,.85,Math.sin(a)*d,.8,1.6,-a);continue;}k.at([Math.cos(a)*d,1.3,Math.sin(a)*d],()=>{k.cham("conc|"+k.tone(UC,.85),.1,.5,1.1,0,0,0,.02);k.box(DK,.14,.24,.62,0,0,0);soot(k,flatF([.01,.25,-.5],[0,0,1],[0,.32,0],[1,0,0]),BR,.5,.3,.3);},-a);}},"emb");
  tag(k,"mg",()=>barrel(k,2.2,1.3,0,.8,.045));fix(k,()=>{const W=[[mv(rect(.5,2.2,.05),-3.3,.4),0],[mv(rect(.5,2.2,.05),-3.3,.4),1.7]];withM("brick",()=>{cast(k,"brick",BR,W,{bh:.3});wear(k,W,BR,{top:0,st:.8,pk:.3});});apron(k,hexa(2.72),.5,.2,["#6f7040","#77703f","#7d7450"],{});},"blast");
  k.W("net",()=>k.plate("#5a6338",[[-1.6,2.32,-1.8],[1.8,2.32,-1.6],[2.6,1.7,-2.5],[-1.2,1.5,-2.8]],.03));fix(k,()=>k.W("leaf",()=>{for(let i=0;i<3;i++)k.ball("#4f6a34",.5+i*.1,2.2+i*.35,.3,-2.5-i*.3,1,.8,1,false,7);}),"bush");grass(k,[[3,.05,1.6,.4],[-1.5,.05,3,.4],[1,.05,-3.4,.4],[-3.6,.05,-1.4,.4]],UG,7,.26);return k;};
BD.lcas_uk=(st,n)=>{const k=new BKit(st,n);G0(k,6,"#6f7040");
  banded(k,[["brick",BR,rect(6,5.8,.2),0,2.3]],"base");const R=[[rect(6.6,6.4,.3),2.3],[rect(6.6,6.4,.3),2.7],[rect(6.2,6,.4),2.8]];fix(k,()=>{cast(k,"conc",UC,R);wear(k,R,UC,{st:1.5,sl:.36,pk:.4,roof:0,top:8,tr:.34});},"roof");
  fix(k,()=>{k.cham("conc|"+k.tone(UC,.9),.16,1.7,3.9,3,1.35,0,.03);slit(k,3.04,1.3,0,3.1,1.1,0,.14);soot(k,flatF([3.09,1.9,-1.9],[0,0,3.8],[0,.3,0],[1,0,0]),UC,1.9,1.2,.3);k.plate("metal|#4f5646",[[2.9,.75,-.9],[2.9,.75,.9],[2.8,1.8,.8],[2.8,1.8,-.8]],.05);},"emb");tag(k,"mg",()=>barrel(k,2.4,1.25,0,2.9,.11));
  // a canopy of corrugated iron on scaffold tubes, sandbags stacked to each side, the blast wall behind
  k.W("iron",()=>k.boards([3,2.55,-2.6],[5,2.2,-2.6],[5,2.2,2.6],[3,2.55,2.6],13,["#6d706a","#777a72","#62655f"],{rib:1}));both(s=>{k.bar("#55585a",[4.9,0,2.5*s],[4.9,2.2,2.5*s],.05,.05,6);for(let j=0;j<4;j++)for(let i=0;i<4-(j>>1);i++)sack(k,3.5+i*.7+(j%2)*.35,j*.2,3.25*s,0,.76,.24,.46,j>2||i===0||i===3-(j>>1)?1:0);});
  fix(k,()=>{const W=[[mv(rect(.5,2.6,.05),-3.7,-.8),0],[mv(rect(.5,2.6,.05),-3.7,-.8),2]];withM("brick",()=>{cast(k,"brick",BR,W,{bh:.3});wear(k,W,BR,{top:0,st:.8,pk:.3});});slit(k,-3.02,.95,1.4,1,1.7);apron(k,rect(6,5.8,.2),.5,.2,["#6f7040","#77703f","#7d7450"],{keep:(x,z)=>x<2.5});},"blast");k.drums(-4,2.3,2,"#4f5a40");grass(k,[[3.6,.05,-3.6,.4],[-3.4,.05,-3.3,.4],[-1,.05,3.4,.4],[1.6,.05,-3.3,.4]],UG,7,.26);return k;};
BD.linl_uk=(st,n)=>{const k=new BKit(st,n);G0(k,3.8,"#6f7040");sackRing(k,2.2,5,0,.4);
  // a sandbagged post roofed with corrugated iron and more bags
  for(const[x,z]of[[1.6,1.6],[1.6,-1.6],[-1.6,1.6],[-1.6,-1.6]])k.bar("timber|#5a4a36",[x,0,z],[x,1.8,z],.1,.09,6);k.W("iron",()=>k.boards([-2.1,1.9,-2.1],[2.2,1.82,-2.1],[2.2,1.82,2.1],[-2.1,1.9,2.1],11,["#6d706a","#777a72","#62655f"],{rib:1}));
  for(let i=0;i<9;i++)sack(k,-1.5+(i%3)*1.4+k.r()*.3,2.0,-1.4+(i/3|0)*1.4,k.r()*3);gunman(k,.2,0,0);k.boxes(-1,-1,[[0,0,0,.7,.4,.45]],"#6f6b48");grass(k,[[2.9,.05,1.2,.4],[-2.7,.05,-1.4,.4],[.4,.05,2.9,.4]],UG,7,.26);return k;};

// ===== the small pillboxes at the edge of the sand: one gun, one or two men, the same stone as their set =====
BD.lpil_at=(st,n)=>{const k=new BKit(st,n);G0(k,3.4,"#8f8262");bank(k,2.4,.35,["#8a7a55","#93845e","#7f7550","#8d8056"],"earth");
  const A=[[rect(3,3.2,.35),0],[rect(2.9,3.1,.35),1.1]],R=[[mv(rect(3.5,3.8,.5),.1),1.1],[mv(rect(3.5,3.8,.5),.1),1.5],[rect(2.7,3,.6),1.72]];
  boxBunker(k,AC,A,R,{top:3,chA:[[0,.4,.5,.17,1],[6,1.5,.6,.15,0]],chR:[[0,2.3,.2,.17,1],[4,.7,.2,.15,0],[2,1.6,.2,.14,1]]});
  fix(k,()=>{steps(k,1.46,.72,0,2.2,.68,2,AC,.45,.16);soot(k,face(R,0,0),AC,1.4,.7,.38);slit(k,0,.78,1.58,.7,.2,Math.PI/2);slit(k,0,.78,-1.58,.7,.2,Math.PI/2);k.box(DK,.1,1,.8,-1.5,.52,.5);both(s=>k.cham("conc|"+k.tone(AC,1.06),.2,1.08,.16,-1.52,.54,.5+s*.48,.02));k.cham("conc|"+k.tone(AC,1.06),.26,.16,1.2,-1.55,1.1,.5,.02);},"emb");tag(k,"mg",()=>barrel(k,1.2,.74,0,1,.05));
  let hf;fix(k,()=>{hf=turf(k,-1.3,-1.1,1.5,1.2,1,["#8d8056","#978a60","#7f7a50","#84864e"],{ns:11,nr:3,mat:"earth",bare:2});apron(k,rect(3,3.2,.35),.5,.2,["#8f8262","#9a8c68","#857a58"],{keep:(x,z)=>x>.6||z>1});},"earth");
  grass(k,[[-1.3,1.12,-1.1,.5],[-1.8,hf(-1.8,-1.4),-1.4,.3],[2.1,.05,1.5,.3],[-.4,.05,2.2,.3],[2.2,.05,-1.4,.3]],["#84864e","#8f8f58","#9a9760","#777a46"],6,.22);tag(k,"lamp",()=>k.bar("metal|#4a4a44",[.2,1.7,1],[.2,2.1,1],.06,.06,6),"vent");return k;};
BD.lpil_pa=(st,n)=>{const k=new BKit(st,n);G0(k,3.7,"#a99a6c");logMound(k,2.35,1.6,2.5);return k;};
BD.lpil_me=(st,n)=>{const k=new BKit(st,n);G0(k,3.2,"#a39468");const L=dome(k,1.5,1.05,MC);fix(k,()=>{for(const a of[0,.95,-.95])slit(k,Math.cos(a)*1.52,.72,Math.sin(a)*1.52,.62,.2,-a);soot(k,face(L,0,0),MC,face(L,0,0).len/2,.3,.24,.8);},"emb");tag(k,"mg",()=>barrel(k,1.3,.72,0,.8,.045));
  {const W=[];for(let i=0;i<15;i++){const a=i/15*TAU;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>.4)W.push([Math.cos(a)*1.85,.18,Math.sin(a)*1.85,.32,1,.75,1]);}dryWall(k,W,MS,"skirt");}grass(k,[[2.2,.05,1.2,.35],[-1.6,.05,2,.35],[-1.2,.05,-2.2,.35]],MG,6,.2);return k;};
BD.lpil_su=(st,n)=>{const k=new BKit(st,n);G0(k,3.2,"#7d744c");for(let i=0;i<4;i++){const y=.17+i*.32;if(i===2)both(s=>slog(k,[1.3,y,s*1.4],[1.3,y,s*.5],.16));else slog(k,[1.3,y,-1.4],[1.3,y,1.4],.16,{knot:i===0});}fix(k,()=>k.box(DK,.2,1.1,2.4,1.16,.6,0),"void");tag(k,"mg",()=>barrel(k,1.1,.82,0,.9,.045));slog(k,[1.4,1.42,-1.6],[1.4,1.42,1.6],.17);
  let hf;fix(k,()=>{hf=turf(k,-.6,0,2.3,1.6,2.1,SG,{ns:16,nr:4});},"earth");{const T=[];for(let i=0;i<12;i++){const a=i*2.4,d=Math.sqrt((i+.5)/12)*.85,X=-.6+Math.cos(a)*d*2.2,Z=Math.sin(a)*d*2;if(X>.9)continue;T.push([X,hf(X,Z)-.04,Z,.45]);}grass(k,T,SG,7,.28);}return k;};
BD.lpil_uk=(st,n)=>{const k=new BKit(st,n);G0(k,3.2,"#8a8154");banded(k,[["brick",BR,hexa(1.75),0,.6],["conc",UC,hexa(1.75),.6,1.15]],"base");const R=[[hexa(2),1.15],[hexa(2),1.42],[hexa(1.7),1.52]];fix(k,()=>{cast(k,"conc",UC,R);wear(k,R,UC,{st:1.6,sl:.25,pk:.4,roof:0,top:4,tr:.24});},"roof");
  fix(k,()=>{for(let i=0;i<6;i++){if(i===3)continue;const a=i/6*TAU,d=1.75*Math.cos(Math.PI/6)+.02;slit(k,Math.cos(a)*d,.86,Math.sin(a)*d,.6,.2,-a);}},"emb");tag(k,"mg",()=>barrel(k,1.3,.86,0,.8,.045));sackRing(k,2.3,2,Math.PI,1.1);grass(k,[[2.8,.05,.8,.35],[-.6,.05,2.9,.35],[.8,.05,-2.9,.35]],UG,6,.22);return k;};

// ===== the anti-tank gun covering the way off a strong beach: a dug-in gun, its walls in the stone of the set =====
for(const[st0,rk0]of[["at",0],["pa",RK2],["me",MS],["su",0],["uk",0]])BD["latg_"+st0]=(st,n)=>{const k=new BKit(st,n),pa=st0==="pa";G0(k,4.2,pa?"#a3976c":"#75683f");bank(k,3.3,.4,pa?["#a3946a","#ad9e74","#978a60","#9a9a62"]:["#7c6b48","#75704a","#6a7040","#84744e"],pa?"earth":"sod");
  aim(k,"gun",[.3,0,0],Math.PI,()=>typeof GSW!=="undefined"&&GSW.on()?GSW.pak(k,.3):scl(k,[.3,0,0],1.45,()=>yardGun(k),0));const pk9=typeof GSW!=="undefined"&&GSW.on();
  if(rk0){const W=[];for(let i=0;i<13;i++){const a=(i-6)*.36;if(Math.abs(a)<.2)continue;W.push([Math.cos(a)*2.9,.3,Math.sin(a)*2.9,.52,1,.85,1],[Math.cos(a)*2.85,.8,Math.sin(a)*2.85,.36,1,.8,1]);}dryWall(k,W,rk0);}
  else if(st0==="at"||st0==="uk"){const c=st0==="at"?AC:UC;for(let i=0;i<9;i++){const a=(i-4)*.5;if(!(i-4))continue;fix(k,()=>k.at([Math.cos(a)*2.8,0,Math.sin(a)*2.8],()=>{const L=[[rect(.6,1.5,.08),0],[rect(.5,1.45,.08),.95]];cast(k,"conc",c,L,{bh:.48});grime(k,face(L,0,0),c,{st:1.4,sl:.6,moss:1,pk:.8,damp:1});grime(k,face(L,0,4),c,{st:1.2,sl:.5,moss:1,pk:.3});if(i%3===0)chip(k,face(L,0,0),c,.5,.7,.16,i%2);},-a),"blk"+i);}}
  else sackRing(k,2.9,3,Math.PI,1.1);
  if(!pk9){crew(k,-1.1,.05,.9);crew(k,-1.4,.05,-.8);}k.boxes(-2.3,1.7,[[0,0,0],[.1,.62,0]],"#5f6a44");for(let i=0;i<5;i++)k.bar("brass",[-2+i*.22,0,-2],[-2+i*.22,.6,-2],.07,.03,6);
  if(st0!=="su")for(const[x,y,z,r]of[[-2.6,0,-.9,.3],[-2.6,0,-.2,.2],[-2.62,.2,-.55,.25],[-2.7,0,.5,1.4]])sack(k,x,y,z,Math.PI/2+r);
  grass(k,[[3.9,.05,1.6,.4],[3.8,.05,-1.9,.4],[-3.9,.05,1.2,.4],[.5,.05,4,.4],[-.6,.05,-4,.4]],pa?PG:st0==="me"?MG:TG,6,.24);return k;};
// ===== loose pieces. Each is small: many stand on a beach =====
const P=(f)=>(st,n)=>{const k=new BKit(st||STYLE.us,n||"us");f(k);return k;},RUST="#6a4a36",STEEL="#4f4a44";
const hedgehog=(k,s,col)=>{const L=1.25*s;for(const[a,b]of[[[-L,0,-L*.55],[L,L*1.05,L*.55]],[[L*.55,0,-L],[-L*.55,L*1.05,L]],[[-L*.2,L*1.15,-L],[L*.2,0,L]]]){k.box(col,.001,.001,.001,0,0,0);const d=V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),m=V3((a[0]+b[0])/2,(a[1]+b[1])/2+.05,(a[2]+b[2])/2);k.at([m.x,m.y,m.z],()=>k.box(col,d.length(),.16,.16,0,0,0,Math.asin(d.y/d.length())),Math.atan2(-d.z,d.x));}k.cham(k.tone(col,.8),.5,.06,.5,0,.52*s,0,.01);};
const stake=(k,x,z,l,col,mine)=>{k.bar(col,[x-l*.5,0,z],[x+l*.42,l*.72,z],.14,.11,7);if(mine){k.bar("#3f4238",[x+l*.42,l*.72,z],[x+l*.46,l*.8,z],.24,.24,10);k.bar("dark",[x+l*.46,l*.8,z],[x+l*.48,l*.84,z],.06,.06,6);}};
const cube=(k,x,z,s)=>{k.cham("conc|"+k.tone("#8d8a7e",.85+k.r()*.25),s,s,s,x,s/2,z,.06,0,k.r()*.3);};
// in the water
BD.lo_wobs_at=P(k=>{stake(k,0,-1.4,3.4,"log|#5f4a34",1);stake(k,.6,1.2,3.1,"log|#5a4632",1);k.at([-1.6,-.15,.2],()=>hedgehog(k,1,"iron|"+RUST),.6);});
BD.lo_wobs_pa=P(k=>{for(const[x,z,a]of[[0,0,0],[.9,1.5,.5],[-.6,-1.6,-.4]])k.at([x,0,z],()=>{logs(k,[-1.1,-.2,0],[.9,1.5,0],1,0,.17,"#7a5f42");logs(k,[1.1,-.2,.3],[-.9,1.4,.3],1,0,.16,"#7a5f42");},a);rocks(k,[[1.8,-.05,-.9,.6,1.2,.6,1],[-1.7,-.1,1.1,.5]],"#9f9884");k.bar("rust",[-1.2,.9,-1.6],[1.4,.9,1.6],.025,.025,4);});
BD.lo_wobs_me=P(k=>{stake(k,0,-1,2.6,"log|#6a5238",0);stake(k,.4,1.1,2.4,"log|#6a5238",0);for(const[a,b]of[[[-1.9,-.1,-.8],[-1.2,1.3,0]],[[-.5,-.1,-.8],[-1.2,1.3,0]],[[-1.2,-.1,.9],[-1.2,1.3,0]]])k.bar("iron|"+RUST,a,b,.06,.06,5);});
BD.lo_wobs_su=P(k=>{for(const[x,z,a]of[[0,0,0],[.5,1.3,.3],[-.4,-1.4,-.2],[1,-.5,.1]])k.at([x,0,z],()=>stake(k,0,0,2.9,"log|#6b5a40",0),a);});
BD.lo_wobs_uk=P(k=>{ // scaffolding: a fence of steel tube braced from behind
  for(let i=0;i<5;i++){const z=-2.4+i*1.2;k.bar("#5c5f60",[0,-.3,z],[0,2.2,z],.045,.045,6);k.bar("#5c5f60",[0,2,z],[-1.7,-.3,z],.045,.045,6);}for(const y of[.5,1.25,2.05])k.bar("#5c5f60",[0,y,-2.6],[0,y,2.6],.045,.045,6);k.bar("#5c5f60",[-1.1,.5,-2.6],[-1.1,.5,2.6],.045,.045,6);});
// on the sand
BD.lo_hog_at=P(k=>hedgehog(k,1,"iron|"+STEEL));
BD.lo_hog_pa=P(k=>{logs(k,[-1.1,0,-.6],[1.1,1.3,.6],1,0,.17,"#84674a");logs(k,[1.1,0,-.6],[-1.1,1.3,.6],1,0,.17,"#84674a");logs(k,[0,1.25,-1.2],[0,0,1.2],1,0,.16,"#84674a");k.bar("rust",[-.9,.75,-.9],[.9,.75,.9],.025,.025,4);});
BD.lo_hog_me=P(k=>hedgehog(k,.85,"iron|"+RUST));
BD.lo_hog_su=P(k=>{logs(k,[-1.2,0,-.5],[1.2,1.2,.5],1,0,.18,"#6b5a40");logs(k,[1.2,0,-.5],[-1.2,1.2,.5],1,0,.18,"#6b5a40");logs(k,[0,1.2,-1.3],[0,0,1.3],1,0,.17,"#6b5a40");});
BD.lo_hog_uk=P(k=>{cube(k,0,0,1.3);k.bar("rust",[0,1.3,0],[0,1.6,0],.03,.03,4);});
// wire: a length of 8 on pickets
const wire=(k,post)=>{for(let i=0;i<=4;i++){const z=-4+i*2;k.bar(post,[0,0,z],[0,1.15,z],.04,.035,5);k.bar(post,[.5,0,z+1],[.5,.7,z+1],.035,.03,5);}
  for(const[y,x]of[[1.05,0],[.6,0],[.62,.5],[.2,.5]])k.bar("#2b2a27",[x,y,-4.2],[x,y,4.2],.022,.022,4);for(let i=0;i<8;i++){const z=-4+i;k.bar("#34322d",[i%2?.5:0,i%2?.62:1.05,z],[i%2?0:.5,i%2?1.05:.2,z+1],.02,.02,4);}
  for(let i=0;i<8;i++)k.turn("#2f2d29",[-.45,.42,-3.6+i*1.03],"z",[[0,.4],[.03,.4]],9);};
BD.lo_wire=P(k=>wire(k,"#4a4a44"));BD.lo_wirew=P(k=>wire(k,"log|#6b5238"));
// breastworks beside a bunker: an arc open to the rear
BD.lo_bag_at=P(k=>bagRing(k,2.7,3,Math.PI,2.05,"#857650"));BD.lo_bag_uk=P(k=>bagRing(k,2.7,3,Math.PI,2.05,"#8a7a54"));
BD.lo_bag_pa=P(k=>{bagRing(k,2.7,2,Math.PI,2.05,"#b3a37c");for(const z of[-1.6,0,1.6])logs(k,[2.9,.2,z-.7],[2.9,.2,z+.7],2,.36,.17,LOG);});
BD.lo_bag_me=P(k=>{for(let j=0;j<3;j++)for(let i=0;i<9-j;i++){const a=-1.1+(i+j*.5)/8*2.2;rocks(k,[[Math.cos(a)*2.7,.22+j*.36,Math.sin(a)*2.7,.34,1.1,.75,1.1]],MS);}});
BD.lo_bag_su=P(k=>{for(let i=0;i<3;i++)logs(k,[2.5,.2+i*.36,-2.2],[2.5,.2+i*.36,2.2],1,0,.18,SL);both(s=>k.bar(SL,[2.75,0,1.6*s],[2.75,1.2,1.6*s],.09,.08,6));mound(k,3.3,0,.9,.7,2.5,"#6a6a42");});
// a mine: the lid of it showing in the sand, a stake with a board where the owner marked it
BD.lo_mine=P(k=>{k.turn("#4a4c3e",[0,.02,0],"y",[[0,.62],[.12,.6],[.16,.45],[.17,0]],12);k.bar("#8a8c78",[0,.17,0],[0,.26,0],.12,.1,8);k.ball("earth|#a8976c",.9,0,0,0,1,.1,1,true,10);});
// one sandbag: a filled sack about 75 cm long lying flat: plump sides, a slightly domed top, the ends pinched where it is sewn and
// drooping a little over whatever lies below; no two quite the same colour
let SKB=1;const SKO=[[1,.36],[.8,1],[-.8,1],[-1,.36],[-1,-.36],[-.8,-1],[.8,-1],[1,-.36]],SKC=["#9a865a","#8f7b52","#a38f63","#85724c","#948258"],
sack=(k,x,y,z,ry=0,l=.76,h=.24,w=.46,ends=1)=>{const c0=SKC[Math.floor(k.r()*5)],f=.84+k.r()*.26,sg=.02+k.r()*.03,sk=(k.r()-.5)*.06,R=[[0,.88,.8],[h*.5,1,1],[h*.86,.8,.66]].map(([yy,sx,sz])=>SKO.map(([ox,oz])=>V3(ox*sx*l/2,yy-(yy>0?sg*ox*ox:0)+sk*ox*(yy>0?1:0),oz*sz*w/2))),top=V3(0,h*1.06,0);
  k.at([x,y,z],()=>{k.c=V3(0,h*.3,0);for(let j=0;j<2;j++)for(let i=0;i<8;i++){if(!ends&&j===0&&(i===7||i===3))continue;const e=(i+1)%8;k.quad(q2(k,"bag|"+c0,f*(j?1:.8)*(i===7||i===3?.86:1)),R[j][i],R[j][e],R[j+1][e],R[j+1][i]);}for(let i=0;i<8;i++)k.tri(q2(k,"bag|"+c0,f*1.07),R[2][i],R[2][(i+1)%8],top);if(SKB){const c=q2(k,"bag|"+c0,f*.7);k.quad(c,R[0][0],R[0][2],R[0][4],R[0][6]);}k.c=null;},ry+(k.r()-.5)*.16,(k.r()-.5)*.07,(k.r()-.5)*.07);};
// a wall of them along z, courses staggered like brickwork, the top one with bags missing
const sackWall=(k,x,z0,z1,rows,out=1,ragged=.75)=>{for(let j=0;j<rows;j++){const top=j===rows-1&&rows>1,n=Math.max(1,Math.round((z1-z0)/.7)),st=(z1-z0)/n;for(let i=0;i<n;i++){if(top&&k.r()>ragged)continue;sack(k,x+out*j*-.03+(k.r()-.5)*.05,.0+j*.2,z0+st*(i+(j%2?.95:.45)),Math.PI/2,st*1.1,.24,.46,0);}}};
// >>> mortar pits
// ===== the mortar pit: a round hole revetted inside, the spoil thrown up round it as a bank, sandbags on the rim and at the foot of the bank,
// the way in at the back (-x). In it the nation's 8 cm mortar on its base plate and bipod, the ammunition, and a crew of three at work.
// What the inside is held up with depends on the coast: planks (Atlantic), palm trunks (Pacific), dry stone (Mediterranean), logs and turf
// (Baltic), wriggly tin and angle iron (Home coast). Parts named for landingdamage.js: "rev<i>" the wall bays, "floor", "tube", "bipod" =====
{const MPS={
 at:{g0:"#75683f",earth:["#7c6b48","#86734e","#6f6144","#8c7b58"],grn:["#6a7040","#75704a","#7d8a42","#677a38"],gt:.57,bags:SKC,rev:"plank",Hw:.9,wood:"#7b7362",post:"#5d5444",floor:"#6f6654",stone:"#8a8678",tuft:TG,foot:.9,rim:[1,.5],bank:1,sod:2},
 pa:{g0:"#a99a6c",earth:["#b3a479","#a89a70","#bcae84","#9f9168"],grn:["#8a9450","#7f8c46","#99a05a"],gt:.72,bags:["#b5a67c","#a99a70","#bfb089","#9f9066","#ad9f78"],rev:"pali",Hw:.92,wood:"#8d7f68",post:"#77644a",floor:"#8d7d5f",stone:"#c7bfa6",tuft:PG,foot:.5,rim:[.8,.3],bank:.92,sod:9},
 me:{g0:"#a39468",earth:["#a8996f","#9d8e66","#b3a47a","#948660"],grn:["#8f8a52","#a39a5c","#7f8048"],gt:.74,bags:["#a8976a","#9c8b60","#b3a274","#928258"],rev:"stone",Hw:.98,wood:"#8a7c62",post:"#6b5f4a",floor:"#84765a",stone:mx(MS,"#6f6857",.3),tuft:MG,foot:0,rim:[0,0],bank:.6,sod:9},
 su:{g0:"#7d744c",earth:["#6f6446","#7a6e4c","#655b40","#80724e"],grn:SG,gt:.4,bags:["#8b8463","#7f7959","#959070","#77714f"],rev:"log",Hw:.96,wood:"#77664c",post:"#5a4c38",floor:"#6a5c46",stone:"#7d7b72",tuft:SG,foot:.35,rim:[0,0],bank:1,sod:1},
 uk:{g0:"#8a8154",earth:["#7f7250","#877a56","#746848","#8d805c"],grn:UG,gt:.62,bags:SKC,rev:"iron",Hw:.9,wood:"#70695a",post:"#4f4a42",floor:"#756b58",stone:"#8b887c",tuft:UG,foot:.82,rim:[1,.8,.12],bank:1,sod:2}},
 // the mortars: paint, length of the tube, kind of base plate, colour of the bombs and of their fuzes
 MOR={de:{c:"#4d524c",L:1.14,pl:"rect",b:"#6a3029",f:"#9a9b96",box:"#565d52",bs:"metal"},jp:{c:"#625c3c",L:1.26,pl:"rect",b:"#2a2b2d",f:"#a6382c",box:"#8a7650",bs:"board"},it:{c:"#5b6251",L:1.15,pl:"trap",b:"#737a6f",f:"#a98a45",box:"#7d7250",bs:"board"},
  su:{c:"#47512f",L:1.22,pl:"round",b:"#555d49",f:"#8d8f8c",box:"#5c6444",bs:"board"},uk:{c:"#4f4c36",L:1.3,pl:"heavy",b:"#a38c5a",f:"#a98a45",box:"#5f5a3e",bs:"metal"},us:{c:"#4e4c31",L:1.26,pl:"rect",b:"#55552f",f:"#b0a060",box:"#6b6a42",bs:"board"}},
 Ri=1.9,PW=.6,Rc=2.4,Ro=3.65,MUD="#5b4c36",
 // a sandbag like sack(), smaller and plumper, in the set's own cloth; up = only what shows of a bag bedded in the ground
 bag=(k,x,y,z,ry,cols,o={})=>{const l=o.l||.62,h=o.h||.22,w=o.w||.38,g=k.r(),c0=g<.1?mx(cols[0],"#5f6a3a",.3):g<.2?mx(cols[0],"#5a4c38",.3):cols[Math.floor(k.r()*cols.length)],f=(o.f||1)*(.84+k.r()*.26),sg=.02+k.r()*.03,sk=(k.r()-.5)*.05,
   R=[[0,.86,.8],[h*.5,1,1],[h*.88,.78,.64]].map(([yy,sx,sz])=>SKO.map(([ox,oz])=>V3(ox*sx*l/2,yy-(yy>0?sg*ox*ox:0)+sk*ox*(yy>0?1:0),oz*sz*w/2))),top=V3(0,h*1.07,0);
   k.at([x,y,z],()=>{k.c=V3(0,h*.3,0);for(let j=o.up?1:0;j<2;j++)for(let i=0;i<8;i++){const e=(i+1)%8;k.quad(q2(k,"bag|"+c0,f*(j?1:.8)*(i===7||i===3?.86:1)),R[j][i],R[j][e],R[j+1][e],R[j+1][i]);}for(let i=0;i<8;i++)k.tri(q2(k,"bag|"+c0,f*1.07),R[2][i],R[2][(i+1)%8],top);k.c=null;},ry+(k.r()-.5)*.16,(k.r()-.5)*.07,(k.r()-.5)*.07);},
 // half-angle of the way in at radius R, and the height of the bank at a point
 gap=R=>Math.asin(Math.min(1,(PW+.04)/R)),
 hBank=(S,x,z)=>{const R=Math.hypot(x,z),H=S.Hw*S.bank;if(R<=Rc)return H;const u=(R-Rc)/(Ro-Rc);if(u>=1)return-.03;return H*Math.pow(1-u,1.25)*(1+(vn(x*.95+3,z*.95+7)-.5)*.7*Math.min(1,u*3))+.02;},
 // a flat ragged patch lying on the floor or the earth: mud, a puddle, trodden sand
 patch=(k,x,y,z,r,col,n=6,sx=1)=>{const ph=k.r()*6,c=V3(x,y,z),P=[];for(let i=0;i<n;i++){const a=i/n*TAU+ph,q=r*(.65+k.r()*.6);P.push(V3(x+Math.cos(a)*q*sx,y,z+Math.sin(a)*q));}k.c=V3(x,y-1,z);for(let i=0;i<n;i++)k.tri(col,c,P[i],P[(i+1)%n]);k.c=null;},
 // a post or stake: four sides and the sawn top, paler, the heart of the wood darker
 post=(k,x,z,y0,y1,w,ry,col,mat="timber")=>k.at([x,0,z],()=>{const s=w/2,c=q2(k,mat+"|"+col,.8+k.r()*.35),P=[[-s,-s],[s,-s],[s,s],[-s,s]];k.c=V3(0,(y0+y1)/2,0);for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4];k.quad(q2(k,c,i%2?.86:1),V3(a[0],y0,a[1]),V3(b[0],y0,b[1]),V3(b[0],y1,b[1]),V3(a[0],y1,a[1]));}
   k.c=V3(0,y0,0);k.quad(mat+"|"+mx(col,"#c7ad82",.45),V3(-s,y1,-s),V3(s,y1,-s),V3(s,y1,s),V3(-s,y1,s));k.c=null;},ry,(k.r()-.5)*.06,(k.r()-.5)*.06),
 // one bay of revetment between two uprights a and b ([x,z]), ha and hb high at its ends; c = a point on the far (earth) side
 bay=(k,S,a,b,ha,hb,c,i)=>{const kind=S.rev,W=(u,y,off=0)=>{const t=u,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,l=Math.hypot(x-c[0],z-c[1])||1;return V3(x+(x-c[0])/l*off,y,z+(z-c[1])/l*off);},hAt=u=>ha+(hb-ha)*u;k.c=V3(c[0],.5,c[1]);
   if(kind==="iron"){const nr=5,f=.8+k.r()*.3,top=(k.r()-.5)*.09,rust=k.r()<.3;let p=null;for(let r=0;r<=2*nr;r++){const u=r/(2*nr),o=r%2?.028:-.028,q=[W(u,.02,o),W(u,hAt(u)+.1+top,o)];if(p)k.quad(q2(k,"iron|"+(rust&&r<4?"#7a6a5a":"#878a86"),f*(r%2?1.06:.9)),p[0],q[0],q[1],p[1]);p=q;}}
   else if(kind==="plank"||kind==="stone"){const ph=kind==="plank"?.24:kind==="stone"?.33:9,mat=kind==="plank"?"clap|":kind==="stone"?"cobble|":"iron|",col=kind==="iron"?"#7b7d79":kind==="stone"?S.stone:S.wood,top=kind==="iron"?(k.r()-.5)*.08:0;
     for(let j=0;j*ph<Math.max(ha,hb)-.02;j++){const y0=j*ph+(j?.012:0),ya=Math.min((j+1)*ph-.012,ha+top),yb=Math.min((j+1)*ph-.012,hb+top);if(ya<=y0&&yb<=y0)continue;const off=kind==="plank"?(k.r()-.5)*.03:kind==="stone"?-j*.03+(k.r()-.5)*.04:0,
        f=(kind==="iron"?.86:.74)+k.r()*.34,cc=kind==="plank"&&k.r()<.16?mx(col,"#4f4a3a",.45):kind==="plank"&&j===0?mx(col,"#55583a",.25):col,u0=kind==="plank"?-.04*k.r():0,u1=1+(kind==="plank"?.04*k.r():0);
        k.quad(q2(k,mat+cc,f),W(u0,y0,off),W(u1,y0,off),W(u1,Math.max(y0,yb),off),W(u0,Math.max(y0,ya),off));
        if(kind==="plank"&&k.r()<.3&&ya-y0>.15){const u=.15+k.r()*.6,v=y0+.05+k.r()*.1;k.quad(q2(k,mat+mx(col,"#3a3228",.6),.8),W(u,v,off-.012),W(u+.16+k.r()*.2,v+.01,off-.012),W(u+.14,v+.035,off-.012),W(u+.02,v+.03,off-.012));}}}
   else if(kind==="log"){const r=.16,L=Math.hypot(b[0]-a[0],b[1]-a[1]),e=.06/L;for(let j=0;j*2*r<Math.max(ha,hb)-.1;j++){const yc=r+j*2*r;if(yc+r*.4>Math.min(ha,hb)+.12)continue;const cc=q2(k,"log|"+S.wood,.76+k.r()*.4),u0=-e-k.r()*e,u1=1+e+k.r()*e,rr=r*(.9+k.r()*.16);let p=null;
       for(let q=0;q<=3;q++){const ph=Math.PI/2+q*Math.PI/3,o=[W(u0,yc+Math.sin(ph)*rr,Math.cos(ph)*rr-r*.55),W(u1,yc+Math.sin(ph)*rr*.96,Math.cos(ph)*rr-r*.55)];if(p)k.quad(q2(k,cc,q===2?1:.9),p[0],p[1],o[1],o[0]);p=o;}}}
   k.c=null;},
 // ---------- the men: built from the soldier kit's own parts (cloth, skin, helmet of the nation), posed joint by joint ----------
 // P: hip [x,y,z] (the belt), lean [forward, to his right] in radians, tw twist of the shoulders, look [yaw, pitch], kn/an knees and ankles (right, left),
 // ft the way each boot points, hr/hl where the hands are (in the pit's own frame). The man stands at (x,z) turned by ry
 man=(k,x,z,ry,P)=>typeof CREW!=="undefined"&&CREW.col?(CREW.add(k,P.rg||"cload",x,P.y||.075,z,ry,"mor"),P.w&&aim(k,"mor",[-.16,0,0],Math.PI,()=>tag(k,"man",P.w,"crew"))):aim(k,"mor",[-.16,0,0],Math.PI,()=>manT(k,x,z,ry,P)),manT=(k,x,z,ry,P)=>tag(k,"man",()=>{const n=SOL[k.n]?k.n:"us",q=new SKit(n,false),N=11,c=Math.cos(ry),s=Math.sin(ry),loc=p=>V3((p[0]-x)*c-(p[2]-z)*s,p[1],(p[0]-x)*s+(p[2]-z)*c),top=P.top||"uni";
   q.lathe=function(a,b,d,e,Q,sx,sz,f){return SKit.prototype.lathe.call(this,a,b,d,e,Q,sx,sz,f,7);};q.sh=1+(P.sh||0);
   const hip=V3(...P.hip),lf=P.lean?P.lean[0]:0,ls=P.lean?P.lean[1]:0,tw=P.tw||0,up=V3(Math.sin(lf),Math.cos(lf)*Math.cos(ls),Math.sin(ls)).normalize(),sd0=V3(Math.sin(tw),0,Math.cos(tw)),fr=up.clone().cross(sd0).normalize().negate(),side=up.clone().cross(fr).normalize().negate(),
    at=(t,f=0,r=0)=>hip.clone().addScaledVector(up,t).addScaledVector(fr,f).addScaledVector(side,r);
   q.tube(top,[[at(-.03),.125,.165],[at(.3,.012),.134,.176],[at(.47,.004),.13,.19],[at(.545,-.004),.1,.15],[at(.59),.062,.07]],{n:N,c0:1,c1:1,sd:side});q.tube(n==="de"||n==="jp"||n==="it"?"lea":"web",[[at(-.012),.128,.168],[at(.045),.126,.166]],{n:N,sd:side});
   q.tube("skin",[[at(.57),.056,.058],[at(.66,.012),.052,.055]],{n:6,sd:side});
   // what he carries on his back and hip: braces, bread bag, water bottle
   if(P.kit!==0){const sc=n==="de"?"lea":n==="su"?"roll":"web";if(n!=="su")both(e=>{const a=at(.5,-.12,.085*e),b=at(.06,-.135,.06*e);q.limb(sc,a,b,.018,.018,3);});else q.limb("#6b6650",at(.53,-.09,-.17),at(.06,-.02,.2),.06,.06,5);
     const b=at(.0,-.11,.13);q.at(b,new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),up),()=>{q.box(n==="uk"?"web":"pack",.08,.17,.16,0,-.03,0);});}
   // head
   {const lk=P.look||[0,0],X0=fr.clone().multiplyScalar(Math.cos(lk[0])).addScaledVector(side,Math.sin(lk[0])),X=X0.multiplyScalar(Math.cos(lk[1])).addScaledVector(up,Math.sin(lk[1])).normalize(),Z=X.clone().cross(up).normalize(),Y=Z.clone().cross(X),HN=7;
    q.at(at(.735,.022),new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z)),()=>{const R=[[-.115,.045,.04,.03],[-.09,.072,.058,.018],[-.05,.088,.071,.008],[0,.093,.076,.003],[.05,.093,.077,0]].map(([h,a,b,f])=>Array.from({length:HN},(_,j)=>{const u=j/HN*TAU,p=V3(f+Math.cos(u)*a,h,Math.sin(u)*b);p._s=1;return p;}));
      q.grid("skin",[R[0].map(()=>{const p=V3(0,-.112,0);p._s=1;return p;}),...R],true);q.box("skin",.03,.045,.026,.098,-.012,0,-.25);headgear(q,n,"rif",false);});}
   // arms: shoulder, elbow found from where the hand has to be, hand
   [0,1].forEach(i=>{const e=i?-1:1,a=at(.495,-.005,.185*e),h=loc(i?P.hl:P.hr),U=.29,F=.262,d=h.clone().sub(a);let l=d.length();const M=U+F-.012;let H=h;if(l>M){H=a.clone().add(d.multiplyScalar(M/l));l=M;}const dir=H.clone().sub(a).normalize(),xx=(U*U-F*F+l*l)/(2*l),r=Math.sqrt(Math.max(0,U*U-xx*xx)),pole=V3(-.3,-1,(P.el??.6)*e);pole.sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
     const el=a.clone().addScaledVector(dir,xx).addScaledVector(pole,r),w=H.clone().lerp(el,.22);q.tube(top,[[a,.066],[el,.052],[P.roll?el.clone().lerp(H,.25):w,P.roll?.05:.042]],{n:6});if(P.roll)q.tube("skin",[[el.clone().lerp(H,.25),.043],[w,.036]],{n:6});
     const f=H.clone().sub(el).normalize();q.at(H,new THREE.Quaternion().setFromUnitVectors(V3(1,0,0),f),()=>q.box("skin",.1,.058,.075,0,0,0));});
   // legs: thigh, shin (boot leather, puttee or gaiter as the nation wears it), boot
   [0,1].forEach(i=>{const e=i?-1:1,a=at(-.03,0,.09*e),kn=V3(...P.kn[i]),an=V3(...P.an[i]),sh=n==="de"||n==="su"?"boot":n==="jp"||n==="it"?"roll":"tro";q.tube("tro",[[a,.096],[a.clone().lerp(kn,.5),.086],[kn,.07]],{n:6});q.tube(sh,[[kn,.068],[kn.clone().lerp(an,.45),.061],[an,.048]],{n:6});
     if(n==="uk"||n==="us")q.tube("web",[[kn.clone().lerp(an,.7),.055],[an,.052]],{n:6});const fd=V3(...(P.ft?P.ft[i]:[1,0,0])).normalize();q.at(an,new THREE.Quaternion().setFromUnitVectors(V3(1,0,0),fd),()=>q.box("boot",.27,.095,.1,.055,-.03,0));});
   const M=k.m.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x,P.y||.075,z)),v=V3();for(let j=0;j<q.o.length;j+=8){v.set(q.o[j],q.o[j+1],q.o[j+2]).applyMatrix4(M);k.o.push(v.x,v.y,v.z,q.o[j+3],q.o[j+4],q.o[j+5],0,0);}if(P.w)P.w();},"crew"),
 // ---------- a bomb: fuze, the fat body, the tail with its fins. p = the tip of the tail, d = the way the nose points ----------
 bomb=(k,T,p,d,n=5)=>{const l=Math.hypot(...d),ry=Math.atan2(-d[2],d[0]),rz=Math.asin(d[1]/l),B="metal|"+T.b;k.at(p,()=>{k.turn("metal|#33332f",[0,0,0],"x",[[0,.017],[.12,.015]],4);k.turn(B,[0,0,0],"x",[[.12,.016],[.19,.043],[.28,.05],[.36,.026]],n);k.turn("metal|"+T.f,[0,0,0],"x",[[.36,.026],[.4,.0]],n);
     if(T.b==="#2a2b2d")k.turn("metal|#b79a3a",[0,0,0],"x",[[.262,.0505],[.285,.0505]],n);k.c=null;for(const[a,b]of[[.052,0],[0,.052]]){const P=[V3(0,-a,-b),V3(.09,-a,-b),V3(.11,a,b),V3(.0,a,b)];P[2].x=.09;k.quad("metal|#3a3a36",P[0],P[1],P[2],P[3]);k.quad("metal|#3a3a36",P[3],P[2],P[1],P[0]);}},ry,rz);},
 // an open box: outside, inside, the rim, and the lid thrown back on its hinges (lid 0 = none)
 obox=(k,l,h,w,col,mat,lid=1)=>{const X=l/2,Z=w/2,t=.025,O=[[-X,-Z],[X,-Z],[X,Z],[-X,Z]],I=[[-X+t,-Z+t],[X-t,-Z+t],[X-t,Z-t],[-X+t,Z-t]],c=mat+"|"+col,dk=mat+"|"+mx(col,"#221d17",.6);for(let i=0;i<4;i++){const e=(i+1)%4;k.c=V3(0,h/2,0);k.quad(q2(k,c,i%2?.86:1),V3(O[i][0],0,O[i][1]),V3(O[e][0],0,O[e][1]),V3(O[e][0],h,O[e][1]),V3(O[i][0],h,O[i][1]));
     k.c=V3(O[i][0]*3,h/2,O[i][1]*3+O[e][1]*3);k.c=V3((O[i][0]+O[e][0])*2,h/2,(O[i][1]+O[e][1])*2);k.quad(dk,V3(I[i][0],.03,I[i][1]),V3(I[e][0],.03,I[e][1]),V3(I[e][0],h,I[e][1]),V3(I[i][0],h,I[i][1]));k.c=V3(0,-1,0);k.quad(q2(k,c,1.08),V3(O[i][0],h,O[i][1]),V3(O[e][0],h,O[e][1]),V3(I[e][0],h,I[e][1]),V3(I[i][0],h,I[i][1]));}
   k.c=V3(0,-1,0);k.quad(mat+"|"+mx(col,"#221d17",.75),V3(I[0][0],.03,I[0][1]),V3(I[1][0],.03,I[1][1]),V3(I[2][0],.03,I[2][1]),V3(I[3][0],.03,I[3][1]));k.c=null;if(lid)k.at([0,h,-Z],()=>{k.box(q2(k,c,.95),l,.03,w,0,0,-Z,0,0,0);k.box(dk,l*.5,.006,.03,0,.018,-Z*1.2);},0,0,-(lid>1?lid:1.95));},
 // ---------- the mortar. Base plate at the origin, firing along +x ----------
 mortar=(k,n)=>{const T=MOR[n]||MOR.us,C="metal|"+T.c,D="metal|"+k.tone(T.c,.7),W="metal|"+mx(T.c,"#8f8c82",.4),el=1.08,dx=Math.cos(el),dy=Math.sin(el),L=T.L,bx=-.16,by=.15,s=L*.6,cx=bx+dx*s,cy=by+dy*s,Y=[cx+dy*.09,cy-dx*.09],A=[Y[0]+.14,Y[1]-.36],J=[Y[0]+.085,Y[1]-.22],fx=.86,fz=.42;
   // the plate, bedded into dug earth so that it cannot slide
   fix(k,()=>{patch(k,-.2,.082,0,.5,"earth|#4e4031",7,1.1);k.at([-.2,.12,0],()=>{if(T.pl==="round"){k.turn(C,[0,0,0],"y",[[-.02,.3],[.012,.3],[.03,.12],[.06,.075],[.06,0]],10);for(let i=0;i<4;i++)k.box(D,.2,.03,.018,Math.cos(i*1.571+.78)*.19,.03,Math.sin(i*1.571+.78)*.19,0,-(i*1.571+.78));}
       else{const w0=T.pl==="trap"?.17:T.pl==="heavy"?.25:.22,w1=T.pl==="heavy"?.25:.2,l=T.pl==="heavy"?.33:.29;k.plate(C,[[l,0,-w0],[l,0,w0],[-l,0,w1+.02],[-l,0,-w1-.02]],.045);for(const z of T.pl==="heavy"?[-.16,0,.16]:[-.12,.12])k.box(D,l*1.7,.026,.022,0,.034,z);k.box(D,.024,.026,w0*1.8,l*.55,.034,0);k.box(D,.12,.05,.12,.02,.04,0);if(T.pl!=="heavy")k.bar(D,[-l-.03,.02,-.09],[-l-.03,.02,.09],.012,.012,4);}},0,.14);},"plate");
   tag(k,"mg",()=>k.at([bx,by,0],()=>{k.turn(C,[0,0,0],"x",[[-.06,.0],[-.045,.04],[-.01,.068],[.07,.068],[.09,.062],[L-.06,.059],[L-.06,.067],[L,.067],[L,.047]],9);k.turn("#0b0b0a",[0,0,0],"x",[[L-.012,.047],[L-.012,0]],9);k.box(D,.1,.16,.15,s,0,0);
     if(n==="su")both(e=>k.bar(C,[s-.2,-.03,.085*e],[s+.02,-.03,.085*e],.022,.022,5));if(n==="uk"||n==="us"||n==="jp")k.bar(C,[s-.22,-.075,0],[s,-.075,0],.024,.024,5);if(n==="uk")k.turn(D,[0,0,0],"x",[[L*.3,.057],[L*.3+.05,.057]],9);},0,el),"tube");
   tag(k,"mg",()=>{k.bar(D,[Y[0],Y[1],-.19],[Y[0],Y[1],.17],.024,.024,5);k.turn(W,[Y[0],Y[1],-.2],"z",[[0,.0],[0,.055],[-.016,.055],[-.016,0]],7);k.bar(C,[Y[0],Y[1]-.02,0],[A[0],A[1],0],.03,.027,6);k.bar(W,[A[0],A[1]+.04,0],[A[0],A[1]+.04,-.11],.012,.012,4);k.bar(W,[A[0],A[1]+.04,-.11],[A[0]+.06,A[1]+.02,-.11],.014,.014,4);
     both(e=>{k.bar(C,[J[0],J[1],.03*e],[fx,.1,fz*e],.023,.019,5);k.box(D,.11,.02,.09,fx+.01,.095,fz*e);k.bar(D,[J[0]+(fx-J[0])*.6,J[1]+(.1-J[1])*.6,fz*.6*e],[J[0]+(fx-J[0])*.56,J[1]+(.1-J[1])*.66,0],.008,.008,3);});k.bar(D,[J[0]+(fx-J[0])*.35,J[1]+(.1-J[1])*.35,-fz*.35],[A[0],A[1]+.1,0],.011,.011,4);
     k.box(D,.05,.1,.05,Y[0]-.01,Y[1]+.07,-.15);k.bar("#1c1c1a",[Y[0]-.07,Y[1]+.13,-.15],[Y[0]+.05,Y[1]+.15,-.15],.02,.02,5);},"bipod");
   return{T,muz:[bx+dx*L,by+dy*L,0],d:[dx,dy,0],Y,A};},
 // ---------- the pit itself ----------
 pit=(k,set)=>{const S=MPS[set],n=k.n,H=S.Hw,gi=Math.asin(PW/Ri),NS=14,A0=Math.PI+gi,A1=3*Math.PI-gi,V=[],hb=(x,z)=>hBank(S,x,z);for(let i=0;i<=NS;i++){const a=A0+(A1-A0)*i/NS;V.push([Math.cos(a)*Ri,Math.sin(a)*Ri,a]);}
   G0(k,3.95,S.g0);
   // the bank: spoil thrown up round the hole, bare where it is fresh, grown over lower down; the lip the bags sit on; raw earth behind the boards
   fix(k,()=>{const na=36,RR=[Ri+.05,Rc-.1,2.66,2.98,3.32,Ro+.1],G=RR.map((R,j)=>{const g=gap(R),row=[];for(let i=0;i<=na;i++){const a=Math.PI+g+(2*Math.PI-2*g)*i/na,q=R*(j>1?.96+.08*vn(Math.cos(a)*1.7+j,Math.sin(a)*1.7+3):1),x=Math.cos(a)*q,z=Math.sin(a)*q;row.push(V3(x,j===0?H*S.bank+.0:j===RR.length-1?-.03:hb(x,z),z));}return row;});
     const col=(p,j)=>{const u=(Math.hypot(p.x,p.z)-Rc)/(Ro-Rc),g=vn(p.x*.55+5,p.z*.55+1)*.75+vn(p.x*1.7,p.z*1.7+4)*.25+Math.max(0,u-.4)*.3,e=S.earth[Math.min(S.earth.length-1,(vn(p.x*.8+9,p.z*.8+2)*S.earth.length*1.15)|0)],gr=S.grn[Math.min(S.grn.length-1,(vn(p.x*.7+2,p.z*.7+8)*S.grn.length*1.15)|0)];
       return(j>=S.sod&&g>S.gt-.2?"sod|":"earth|")+(j===0?k.tone(e,.82):j>=S.sod&&g>S.gt+.1?mx(e,gr,.45):g<S.gt-.25?k.tone(e,1.06):e);};
     k.c=V3(0,-4,0);for(let j=0;j<RR.length-1;j++)for(let i=0;i<na;i++){const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],d=G[j+1][i],m=a.clone().add(c).multiplyScalar(.5);if((i+j)%2){k.tri(col(m,j),a,b,c);k.tri(col(d,j),a,c,d);}else{k.tri(col(m,j),a,b,d);k.tri(col(c,j),b,c,d);}}
     // raw earth behind the revetment and along the way in
     k.c=V3(0,.4,0);for(let i=0;i<NS;i++){const a=V[i],b=V[i+1],f=(Ri+.05)/Ri;k.quad("earth|"+q2(k,"#3d3226",.8+.3*hh(i,3)),V3(a[0]*f,.02,a[1]*f),V3(b[0]*f,.02,b[1]*f),V3(b[0]*f,H*S.bank,b[1]*f),V3(a[0]*f,H*S.bank,a[1]*f));}k.c=null;},"earth");
   // the floor: dark under the boards, boards laid across with gaps, worn pale down the middle, mud trodden in from the way in
   fix(k,()=>{k.c=V3(0,-1,0);const F=[];for(let i=0;i<16;i++){const a=i/16*TAU;F.push(V3(Math.cos(a)*(Ri+.04),.035,Math.sin(a)*(Ri+.04)));}for(let i=0;i<16;i++)k.tri("#15110d",V3(0,.035,0),F[i],F[(i+1)%16]);k.quad("#15110d",V3(-Ro+.3,.035,-PW),V3(-Ri+.3,.035,-PW),V3(-Ri+.3,.035,PW),V3(-Ro+.3,.035,PW));
     const pw=.21,earthF=set==="me";for(let ix=Math.ceil((-Ro+.5)/pw);ix*pw<Ri;ix++){const x0=ix*pw+.014,x1=(ix+1)*pw-.014,xm=(x0+x1)/2,inP=xm<-Ri*Math.cos(gi)+.04,hz=inP?PW-.03:Math.sqrt(Math.max(0,Ri*Ri-Math.max(x0*x0,x1*x1)))-.03;if(hz<.12)continue;if(earthF&&(Math.abs(ix)%5>1||inP))continue;const cut=k.r()<.55?(k.r()-.5)*hz*1.2:null,y=.062+k.r()*.02,
        seg=(z0,z1)=>{const wear=Math.max(0,1-Math.hypot(xm,(z0+z1)/2)/1.3),mud=inP||k.r()<.12;k.quad(q2(k,"board|"+(mud?mx(S.floor,MUD,.45):mx(S.floor,"#a39a84",wear*.3)),.72+k.r()*.36),V3(x0,y,z0),V3(x1,y,z0),V3(x1,y+(k.r()-.5)*.012,z1),V3(x0,y,z1));};
        if(cut===null)seg(-hz*(inP?1:.94+k.r()*.06),hz*(inP?1:.94+k.r()*.06));else{seg(-hz,cut-.012);seg(cut+.012,hz);}}
     if(earthF){for(let i=0;i<16;i++)k.tri("earth|"+q2(k,S.earth[i%4],.62+.12*hh(i,2)),V3(0,.05,0),F[i].clone().setY(.045),F[(i+1)%16].clone().setY(.045));k.quad("earth|"+k.tone(S.earth[1],.66),V3(-Ro+.3,.045,-PW),V3(-Ri+.3,.045,-PW),V3(-Ri+.3,.045,PW),V3(-Ro+.3,.045,PW));}
     for(const[x,z,r]of[[-1.55,.1,.34],[-1.1,-.5,.22],[-2.5,.15,.3],[-3.1,-.1,.36],[.5,1.2,.2],[1.2,-.7,.24],[-.4,-1.4,.2]])patch(k,x,.088,z,r,"earth|"+q2(k,MUD,.8+k.r()*.3),6,1.3);k.c=null;},"floor");
   // the wall, bay by bay, and its uprights
   for(let i=0;i<NS;i++)fix(k,()=>{const a=V[i],b=V[i+1];bay(k,S,a,b,H,H,[a[0]*1.6,a[1]*1.6],i);},"rev"+i);
   if(S.rev==="pali"){ // palm trunks stood on end side by side, no two the same height, the sawn ends pale
     const np=36;for(let i=0;i<np;i++){const a=A0+(A1-A0)*(i+.5)/np,r=.15+k.r()*.03,R=Ri+r*.55,x=Math.cos(a)*R,z=Math.sin(a)*R,h=H+(k.r()-.4)*.2,col=q2(k,"timber|"+S.wood,.74+k.r()*.4),P=[];for(let j=0;j<6;j++){const t=a+j/6*TAU+.5;P.push([x+Math.cos(t)*r,z+Math.sin(t)*r]);}
       fix(k,()=>{k.c=V3(x,h/2,z);for(let j=0;j<6;j++){const e=(j+1)%6;if((P[j][0]+P[e][0])*x+(P[j][1]+P[e][1])*z>2*(x*x+z*z)+.02)continue;k.quad(q2(k,col,j%2?.88:1),V3(P[j][0],0,P[j][1]),V3(P[e][0],0,P[e][1]),V3(P[e][0],h,P[e][1]),V3(P[j][0],h,P[j][1]));}k.c=V3(x,0,z);const ec="timber|"+mx(S.wood,"#c9b48c",.5);for(let j=1;j<5;j++)k.tri(q2(k,ec,.9+k.r()*.2),V3(P[0][0],h,P[0][1]),V3(P[j][0],h,P[j][1]),V3(P[j+1][0],h,P[j+1][1]));k.tri("timber|"+mx(S.wood,"#4a3a28",.6),V3(x-r*.3,h+.004,z-r*.2),V3(x+r*.3,h+.004,z-r*.2),V3(x,h+.004,z+r*.3));k.c=null;},"rev"+Math.min(NS-1,Math.floor(i*NS/np)));}}
   else for(let i=0;i<=NS;i++){const v=V[i],q=(Ri-.045)/Ri;if(S.rev==="stone")continue;if(S.rev==="iron"){tag(k,"lamp",()=>{k.at([v[0]*q,0,v[1]*q],()=>{const h=H+.2+k.r()*.08,w=.055;k.c=V3(1,h/2,0);k.quad("metal|#4b3f35",V3(0,0,0),V3(0,0,w),V3(0,h,w),V3(0,h,0));k.quad("metal|#5a4a3c",V3(0,0,0),V3(-w,0,0),V3(-w,h,0),V3(0,h,0));k.c=V3(-1,h/2,1);k.quad("metal|#3f352d",V3(0,0,0),V3(0,0,w),V3(0,h,w),V3(0,h,0));k.quad("metal|#3f352d",V3(0,0,0),V3(-w,0,0),V3(-w,h,0),V3(0,h,0));k.c=null;},-v[2]+Math.PI+(k.r()-.5)*.2,0,(k.r()-.5)*.08);},"picket");continue;}
       if(S.rev==="log"&&i%2&&i<NS)continue;post(k,v[0]*q,v[1]*q,0,H-.03+k.r()*.04,S.rev==="log"?.13:.1,-v[2],S.post);}
   // the way in: boarded sides falling with the bank, a post at each end
   both(e=>{const X=[-Ri*Math.cos(gi),-2.35,-2.85,-3.3],z=PW*e;for(let i=0;i<3;i++){const ha=i?Math.max(.1,hb(X[i],z*1.1)):H,hc=Math.max(.1,hb(X[i+1],z*1.1));fix(k,()=>bay(k,S.rev==="pali"?{...S,rev:"log"}:S,[X[i],z],[X[i+1],z],ha+.02,hc+.02,[X[i],z*3],20+i),"way"+i);if(S.rev!=="stone")post(k,X[i+1],z*.93,0,hc+.1,.1,0,S.post);}});
   // sandbags on the lip, laid like bricks, the top course ragged; then the low ring at the foot of the bank, half trodden into the ground
   S.rim.forEach((p,j)=>{const R=Ri+.2+j*.04,nb=Math.round((A1-A0)*R/.6);for(let i=0;i<nb;i++){const a=A0+.06+(A1-A0-.12)*(i+(j%2?.5:0)+.5)/(nb+(j%2?.5:0));if(k.r()>p||(j%2&&i===nb-1))continue;bag(k,Math.cos(a)*R,H*S.bank-.035+j*.19,Math.sin(a)*R,-a-Math.PI/2,S.bags,{f:j?1.04:.95});}});
   if(S.foot){const R=3.27,nb=Math.round(TAU*R/.66);for(let i=0;i<nb;i++){const a=(i+.5)/nb*TAU,x=Math.cos(a)*R,z=Math.sin(a)*R;if((x<0&&Math.abs(z)<1.05)||k.r()>S.foot)continue;bag(k,x,Math.max(-.02,hb(x,z)-.1),z,-a-Math.PI/2,S.bags,{up:1,l:.64,f:.88});}}
   // stones in the spoil, grass and weeds taking hold on it
   {const T=[];for(let i=0;i<16;i++){const a=k.r()*TAU,R=Rc+.15+k.r()*1.1,x=Math.cos(a)*R,z=Math.sin(a)*R;if(x<0&&Math.abs(z)<.9)continue;if(i<10)rk(k,x,hb(x,z)+.0,z,.07+k.r()*.1,S.stone,1+k.r()*.4,.6+k.r()*.3,1);else T.push([x,hb(x,z),z,.2]);}
    for(let i=0;i<9;i++){const a=(i+.3+k.r()*.5)/9*TAU,R=3.45+k.r()*.45,x=Math.cos(a)*R,z=Math.sin(a)*R;if(x<0&&Math.abs(z)<1)continue;T.push([x,Math.max(.03,hb(x,z)),z,.26]);}grass(k,T,S.tuft,6,.25);fix(k,()=>{for(let i=0;i<34;i++){const a=k.r()*TAU,R=Rc+k.r()*1.3,x=Math.cos(a)*R,z=Math.sin(a)*R,y=hb(x,z)-.01,r=.035+k.r()*.045,c=q2(k,'earth|'+mx(S.stone,'#b3ab98',.3),.85+k.r()*.4),ph=k.r()*6;if(x<0&&Math.abs(z)<.8)continue;const P=[0,1,2].map(j=>V3(x+Math.cos(ph+j*2.09)*r,y,z+Math.sin(ph+j*2.09)*r*.8)),t=V3(x,y+r*.8,z);k.c=V3(x,y-1,z);for(let j=0;j<3;j++)k.tri(c,P[j],P[(j+1)%3],t);k.c=null;}},'peb');}
   return{S,H,V,hb,A0,A1};},
 // ---------- what stands in the pit: the mortar, the ammunition, the three men ----------
 fill=(k,set,Q)=>{const n=k.n,M=aim(k,"mor",[-.16,0,0],Math.PI,()=>mortar(k,n)),T=M.T,mz=M.muz,d=M.d,bm="board|"+T.box,S=Q.S;
   // ammunition: two open boxes by the right-hand wall, a row of bombs laid ready on a closed one, empties thrown to the back, the aiming post out in front
   tag(k,"jerry",()=>k.at([-.55,.075,1.38],()=>{obox(k,.52,.17,.4,T.box,T.bs);for(let i=0;i<3;i++)bomb(k,T,[-.2,.085,-.115+i*.115],[1,0,0],4);k.box("#d8d2bc",.12,.05,.004,0,.09,.203);},.28),"ammo");
   tag(k,"jerry",()=>k.at([-1.22,.075,.98],()=>{obox(k,.52,.17,.4,T.box,T.bs);for(let i=0;i<2;i++)bomb(k,T,[-.2,.085,-.115+i*.115],[1,0,0],4);},.95),"ammo");
   tag(k,"jerry",()=>k.at([.95,.075,1.3],()=>{k.box(q2(k,T.bs+"|"+T.box,.92),.52,.2,.4,0,.1,0);k.box(T.bs+"|"+k.tone(T.box,.7),.53,.03,.41,0,.19,0);for(let i=0;i<3;i++)bomb(k,T,[-.21,.26,-.12+i*.12],[1,0,(i-1)*.05]);},-.6),"ammo");
   tag(k,"jerry",()=>k.at([-1.25,.075,-1.0],()=>{obox(k,.52,.17,.4,T.box,T.bs,2.6);},-.9),"empty");tag(k,"jerry",()=>k.at([-.72,.075,-1.42],()=>{k.at([0,.2,0],()=>obox(k,.52,.17,.4,T.box,T.bs,0),0,0,1.571);},-.25),"empty");
   fix(k,()=>{const x=3.9,z=.55;k.bar("#d8d2c0",[x,0,z],[x+.02,.5,z],.022,.022,4);k.bar("#a3241d",[x+.02,.5,z],[x+.04,.95,z],.022,.022,4);k.bar("#d8d2c0",[x+.04,.95,z],[x+.055,1.3,z],.022,.02,4);},"stake");
      
   // the layer kneels at the sight, left of the tube, one hand on the traversing wheel, the other on the elevating crank
   man(k,-.42,-.56,-.2,{rg:"ckneel",hip:[-.05,.44,0],lean:[.42,.06],tw:-.1,look:[-.25,-.3],kn:[[.12,.07,.17],[.34,.5,-.13]],an:[[-.3,.1,.16],[.33,.09,-.14]],ft:[[.3,-.95,0],[1,0,-.1]],hr:[M.Y[0]-.03,M.Y[1]+.03,-.26],hl:[M.A[0]+.02,M.A[1]+.05,-.16],sh:.03});
   // the loader stands right of the muzzle with a bomb held over it, tail down, about to let go
      man(k,.5,.66,Math.PI/2+.12,{rg:"cdrop",hip:[0,.9,0],lean:[.22,0],look:[.1,-.35],kn:[[.04,.49,.15],[.1,.5,-.13]],an:[[-.1,.09,.17],[.16,.09,-.15]],ft:[[1,0,.25],[1,0,-.2]],hr:[mz[0]+d[0]*.3+.05,mz[1]+d[1]*.3,.075],hl:[mz[0]+d[0]*.22-.05,mz[1]+d[1]*.22,.075],w:()=>bomb(k,T,[mz[0]+d[0]*.02,mz[1]+d[1]*.02,0],d),el:.9,top:set==="pa"?"shirt":"uni",roll:set==="pa"||set==="me",sh:-.03,kit:set==="pa"?0:1});
   // the third man squats by the open boxes and holds the next bomb up to him
   {const x=-1.0,z=.52,ry=-.5,c=Math.cos(ry),s=Math.sin(ry),W=(a,y,b)=>[x+a*c+b*s,y,z-a*s+b*c],p=W(.36,.74,0);
    man(k,x,z,ry,{rg:"csquat",hip:[-.06,.36,0],lean:[.2,0],look:[0,.25],kn:[[.3,.44,.21],[.32,.46,-.2]],an:[[.1,.09,.23],[.15,.09,-.2]],ft:[[1,0,.3],[1,0,-.25]],hr:W(.4,.76,.07),hl:W(.36,.7,-.07),el:.8,w:()=>bomb(k,T,W(.28,.66,0),[c*.55,.6,-s*.55])});}
   return M;};
for(const st0 of["at","pa","me","su","uk"])for(const k of["f88","ffv"])BD["l"+k+"_"+st0]=(st,n)=>BD.aabat(st,n);
for(const st0 of["at","pa","me","su","uk"])BD["lmor_"+st0]=(st,n)=>{const k=new BKit(st,n),Q=pit(k,st0),S=Q.S,H=Q.H*S.bank,hb=Q.hb;fill(k,st0,Q);
  if(st0==="at"){ // a camouflage net over the left front of the pit, on three poles, pegged down outside the bank
    const a0=-1.85,a1=-.62,f=(u,v)=>{const a=a0+(a1-a0)*u+(v-.5)*.12*(u-.5),R=1.62+v*2.1+Math.sin(u*9)*.05*v,x=Math.cos(a)*R,z=Math.sin(a)*R,e=Math.sin(u*Math.PI),top=H+.62+e*.08-Math.abs(Math.sin(u*Math.PI*2))*.07,g=hb(x,z)+(R<2.35?.3:.09)+vn(x*3,z*3)*.07,w=Math.min(1,v/.34);return[x,Math.max(v>.97?.04:g,top-(top-g)*w*w),z];};
    k.W("net",()=>k.cloth(f,9,7,(u,v,X,Z)=>{const g=vn(X*1.3+3,Z*1.3),h=vn(X*4.1,Z*4.1+7);return h>.74?"#66613f":g>.6?"#50563d":g<.36?"#5a6241":"#555b40";},.02));
    for(const u of[.02,.5,.98]){const p=f(u,0);k.bar(SL,[p[0]*1.02,0,p[2]*1.02],[p[0],p[1]+.1,p[2]],.04,.035,5);}
    for(const u of[0,.5,1]){const p=f(u,1);k.bar("#4a3f30",[p[0],0,p[2]],[p[0]*1.02,.22,p[2]*1.02],.025,.02,3);}}
  if(st0==="pa"){ // palm fronds laid over the lip against the air, lumps of coral in the bank
    for(const[a,R,l]of[[.5,2.2,1.7],[1.25,2.15,1.5],[-1.2,2.2,1.7],[-.5,2.25,1.5],[2.3,2.2,1.6],[-2.2,2.2,1.5]])fix(k,()=>k.W("leaf",()=>{const c="#"+["4f6a2c","5d7431","68783a","777540"][(k.r()*4)|0],x=Math.cos(a)*R,z=Math.sin(a)*R,t=a+1.57+(k.r()-.5)*.8,dx=Math.cos(t),dz=Math.sin(t),y=H+.3,N=9,P=[];for(let i=0;i<=N;i++){const s=(i/N-.5)*l;P.push(V3(x+dx*s,y+.1-Math.pow(Math.abs(i/N-.5)*2,2)*.16,z+dz*s));}
       k.c=V3(x,y-3,z);for(let i=0;i<N;i++)for(const e of[-1,1]){const w=(.22+.3*Math.sin((i+.5)/N*Math.PI))*(.8+k.r()*.4),A=P[i].clone().lerp(P[i+1],.1),B=P[i].clone().lerp(P[i+1],.55);k.tri(q2(k,c,.75+k.r()*.45),A,B,V3(B.x-dz*w*e+dx*.16,B.y-.05-k.r()*.1,B.z+dx*w*e+dz*.16));}k.c=null;k.bar("#8f8a55",[P[0].x,P[0].y,P[0].z],[P[N].x,P[N].y,P[N].z],.018,.012,3);}),"frond");
    for(let i=0;i<7;i++){const a=.4+i*.87,R=2.75+k.r()*.6,x=Math.cos(a)*R,z=Math.sin(a)*R;if(x<0&&Math.abs(z)<1)continue;rk(k,x,hb(x,z)+.02,z,.16+k.r()*.1,"#cfc7ad",1.2,.7,1);}}
  if(st0==="me"){ // the wall is dry stone, thick, with flat stones along its top; scree for a bank
    fix(k,()=>{k.c=V3(0,.6,0);const R1=2.42,N=18;for(let i=0;i<N;i++){const a0=Q.A0+(Q.A1-Q.A0)*i/N,a1=Q.A0+(Q.A1-Q.A0)*(i+1)/N,P=(a,R,y)=>V3(Math.cos(a)*R,y,Math.sin(a)*R),c=q2(k,"cobble|"+MS,.6+k.r()*.2);k.quad(c,P(a0,R1+.06,H-.1),P(a1,R1+.06,H-.1),P(a1,R1,Q.H-.05),P(a0,R1,Q.H-.05));k.c=V3(0,-3,0);k.quad(q2(k,"cobble|"+MS,.5+k.r()*.15),P(a0,Ri-.02,Q.H-.05),P(a1,Ri-.02,Q.H-.05),P(a1,R1,Q.H-.05),P(a0,R1,Q.H-.05));k.c=V3(0,.6,0);}k.c=null;},"wall");
    {const sc=mx(MS,"#7a7262",.3);for(const[R,y,N,r,nm]of[[2.03,Q.H-.04,23,.24,"cap"],[2.36,Q.H-.06,27,.24,"cap"],[2.47,Q.H-.36,28,.25,"wall"]])for(let i=0;i<N;i++){const a=Q.A0+.06+(Q.A1-Q.A0-.12)*(i+.5+(y<Q.H-.2?.5:0))/(N+.5);fix(k,()=>k.at([Math.cos(a)*R,y,Math.sin(a)*R],()=>rk(k,0,.03,0,r*(.85+k.r()*.3),sc,1,.5+k.r()*.25,1.15+k.r()*.25),-a+(k.r()-.5)*.3),nm);}}
    for(let i=0;i<16;i++){const a=(i+.5)/16*TAU+k.r()*.2,R=2.7+k.r()*.85,x=Math.cos(a)*R,z=Math.sin(a)*R;if(x<0&&Math.abs(z)<1)continue;rk(k,x,hb(x,z)+.03,z,.12+k.r()*.13,mx(MS,"#6f6857",.4),1.2,.7,1);}
    for(const a of[.7,-1.3,2.4])bag(k,Math.cos(a)*2.15,Q.H+.12,Math.sin(a)*2.15,-a-1.57,S.bags);}
  if(st0==="su"){ // sods cut from the meadow and laid grass up along the lip
    for(let j=0;j<2;j++){const N=22,R=2.13+j*.03;for(let i=0;i<N;i++){const a=Q.A0+.08+(Q.A1-Q.A0-.16)*(i+(j?1:.5))/(N+(j?.5:0));if(j&&(k.r()<.45||i===N-1))continue;fix(k,()=>k.at([Math.cos(a)*R,H-.02+j*.125,Math.sin(a)*R],()=>{const l=.27,w=.18,h=.12+k.r()*.03,g=q2(k,"sod|"+mx(SG[(k.r()*4)|0],"#6a6040",.2),.85+k.r()*.25),e="earth|"+q2(k,"#4a3d2c",.8+k.r()*.3);k.c=V3(0,-.2,0);const P=[[-l,-w],[l,-w],[l,w],[-l,w]].map(([x,z])=>[x*(.92+k.r()*.14),z*(.92+k.r()*.14)]);for(let m=0;m<4;m++){const p=P[m],q=P[(m+1)%4];k.quad(e,V3(p[0],0,p[1]),V3(q[0],0,q[1]),V3(q[0]*.94,h,q[1]*.94),V3(p[0]*.94,h,p[1]*.94));}k.quad(g,...P.map(p=>V3(p[0]*.94,h,p[1]*.94)));k.c=null;},-a-1.57+(k.r()-.5)*.14,(k.r()-.5)*.08,(k.r()-.5)*.08),"sod");}}
    {const T=[];for(let i=0;i<9;i++){const a=Q.A0+.3+(Q.A1-Q.A0-.6)*i/8,R=2.15+(i%2)*.1;T.push([Math.cos(a)*R,H+.12+(i%2?.1:0),Math.sin(a)*R,.16]);}grass(k,T,SG,6,.16);}}
  if(st0==="uk"){ // a sheet of wriggly tin on two angle irons over the ready ammunition, bags on it to hold it down
    const a=[-.3,1.5,-1.72],b=[1.1,1.5,-1.3],c=[1.5,1.2,-2.45],d=[.05,1.2,-2.88];k.boards(a,b,c,d,7,["#7d807e","#717472","#898b88","#776d62"],{rib:1});for(const p of[a,b]){k.bar("metal|#4b3f35",[p[0]+.05,0,p[2]-.06],[p[0]+.05,p[1]-.03,p[2]-.06],.022,.022,4);}
    bag(k,.5,1.44,-1.98,.4,S.bags);bag(k,.95,1.3,-2.3,-.3,S.bags);}
  return k;};}
// <<< mortar pits
// the pieces a trench network is laid from (landingfx.js joins them): one column of a sandbag wall, high or low, three kinds of each; the stack that turns
// a corner; one step of the floor with its duckboard and boarded sides; the floor of a junction. The wall runs along z, its outside is +x
const SKP=f=>P(k=>{SKB=0;try{f(k);}finally{SKB=1;}});
for(let v=0;v<3;v++){for(const[n,h]of[["h",4],["l",3]])BD["lo_tw"+n+v]=SKP(k=>{for(let i=0;i<v*7+h;i++)k.r();for(let j=0;j<h;j++){if(j===h-1&&v===2)continue;sack(k,(k.r()-.5)*.05-j*.02,j*.2,j%2?.19:-.19,Math.PI/2,.86,.24,.46,0);}});}
for(const[n,h]of[["h",4],["l",3]])BD["lo_tc"+n]=SKP(k=>{for(let j=0;j<h;j++)sack(k,0,j*.2,0,j%2?Math.PI/2:0,.8,.24,.5);});
BD.lo_tf=SKP(k=>fix(k,()=>{k.box("board|"+k.tone("#6f5e42",.8+k.r()*.35),.94,.04,.32,0,.075,0);
  both(s=>{for(let j=0;j<2;j++){const y0=.02+j*.19,y1=y0+.17,X=.96*s;k.c=V3(s*3,.2,0);k.quad("board|"+k.tone("#5f5034",.74+k.r()*.3),V3(X,y0,-.5),V3(X,y0,.5),V3(X,y1,.5),V3(X,y1,-.5));k.c=null;}k.bar("#4a3d29",[.91*s,0,.1],[.91*s,.46,.1],.05,.045,4);});}));
BD.lo_tb=SKP(k=>fix(k,()=>{k.c=V3(0,-1,0);k.quad("#1b1712",V3(-1.2,.05,-.62),V3(1.2,.05,-.62),V3(1.2,.05,.62),V3(-1.2,.05,.62));k.c=null;}));
BD.lo_tn=SKP(k=>fix(k,()=>{const n=12;k.c=V3(0,-1,0);for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;k.tri("#1b1712",V3(0,.055,0),V3(Math.cos(a)*1.3,.055,Math.sin(a)*1.3),V3(Math.cos(b)*1.3,.055,Math.sin(b)*1.3));}k.c=null;for(let i=0;i<3;i++)k.box("board|"+k.tone("#6f5e42",.8+k.r()*.35),1.15-Math.abs(i-1)*.2,.04,.3,0,.08,(i-1)*.46,0,(k.r()-.5)*.08);}));
// between the beaches: coral heads (Pacific), reeds (Baltic), and for the Mediterranean a fishing boat pulled up
BD.lo_reef=P(k=>{rocks(k,[[0,-.2,0,1.5,1.2,.5,1],[1.8,-.25,1,1,1,.5,1.2],[-1.6,-.2,-1.3,1.1,1.2,.45,1],[.6,-.2,-2.2,.8,1,.5,1],[-2.4,-.3,1.6,.9]],"#8f8a72");rocks(k,[[.4,.15,.3,.5,1,.5,1],[-1.3,.1,-1,.4]],"#c7bfa6");});
BD.lo_reeds=P(k=>{for(let i=0;i<34;i++){const a=k.r()*TAU,d=Math.sqrt(k.r())*2.6,x=Math.cos(a)*d,z=Math.sin(a)*d,h=1.1+k.r()*1.1;k.bar(["#6f7a3a","#8a8648","#5c6c34","#9a9150"][i%4],[x,0,z],[x+(k.r()-.5)*.5,h,z+(k.r()-.5)*.5],.035,.008,4);}k.ball("#3d4a2c",1,0,0,0,2.9,.04,2.9,true,10);});
BD.lo_hull=P(k=>{k.at([0,.35,0],()=>{k.spin("board|#3f5f7a",[[-2.6,.5,.05,.05],[-2,.25,.45,.6],[0,.1,.55,.85],[1.8,.25,.4,.6],[2.5,.55,.05,.05]],10);k.box("#2b2620",3.9,.06,1.1,0,.42,0);k.box("board|#c9c2ac",4.6,.09,.08,0,.5,.72);k.box("board|#c9c2ac",4.6,.09,.08,0,.5,-.72);for(const x of[-1,.5])k.box("board|#8a7a5a",.12,.06,1.4,x,.46,0);},0);k.bar("#6b5a40",[.2,.3,.9],[1.6,0,1.9],.05,.05,5);});
}

// the coasts of Italy: the same German concrete as on the Atlantic Wall
for(const k of["lpil","lmg","lcas","linl","lmor","latg"])if(BD[k+"_at"])BD[k+"_me"]=BD[k+"_at"];
for(const st0 of["at","pa","me","su","uk"]){BD["ltur_"+st0]=BD["ltui_"+st0]=BD["ltub_"+st0]=BD["lpil_"+st0];BD["lfgb_"+st0]=BD["lmg_"+st0];}
