"use strict";
// ---------- the look of the maps2 battlefields (mapdata2.js): landmarks, dug works, painted ground ----------
// Loaded last. Nothing here changes play: what closes ground is in mapdata2.js. Three hooks: m2_paint (called with the ground picture while it is
// being drawn), m2_scene (after the ground is laid: models), and the small map. To drop it: take this file out of index.html.
// Models are built with the building kit in metres; LMK pieces from landmarks.js are reused at full size.
const m2_kit=sd=>{const k=new BKit(STYLE.it,"it");k.r=rng(sd||7);return k;},
 // run f with the kit moved to (x, y on the map), turned by a and scaled
 m2_at=(k,x,y,a,s,f)=>{const o=k.m;k.m=new THREE.Matrix4().makeRotationY(-a).setPosition(x,0,y).multiply(new THREE.Matrix4().makeScale(s,s,s));try{f();}finally{k.m=o;}},
 m2_add=(k,res)=>{if(!k.o.length)return null;const g=k.build(34),me=new THREE.Mesh(g,vehMat(null,{ao:shadeMap(k.o,res||90000),bld:1}));me.castShadow=me.receiveShadow=true;SCN.add(me);return me;},
 m2_snowOn=()=>!!(G&&G.M&&THEMES[G.M.th]&&THEMES[G.M.th].snow),m2_SN="plaster|#e8ecee";
// ---------- models ----------
const M2_LM={
 // a brick parish church: bell tower with a tent roof, nave with one big onion dome, round apse. About 22 x 10
 m2_church(k){const B="brick|#8a4a38",W="plaster|#ddd6c4",R=m2_snowOn()?m2_SN:"iron|#4f6b52",G="#c9a13a";
  lm_box(k,B,-6,5,0,5.2,-3.6,3.6,.05);lm_win(k,-6,5,1.2,4.6,-3.6,3.6,4,1,0,"#2a2420",.3);k.box(W,11.2,.35,7.4,-.5,5.3,0);lm_roof(k,R,-.5,0,11.8,8,5.4,7.6,.55,0);
  k.bar(W,[-.5,6.6,0],[-.5,10.2,0],1.9,1.8,12);for(let i=0;i<8;i++){const a=i/8*TAU;k.box("#2a2420",.5,1.7,.14,-.5+Math.cos(a)*1.86,8.6,Math.sin(a)*1.86,0,-a+Math.PI/2);}lm_onion(k,"#3f6a8c",-.5,10.2,0,2.1,G);
  k.bar(B,[5,0,0],[5,4.2,0],3,3,14);lm_dome(k,R,5,4.2,0,3,1.6);
  lm_box(k,B,-10.4,-6,0,9.5,-2.2,2.2,.05);k.box(W,4.7,.3,4.7,-8.2,4.8,0);k.box(W,4.8,.3,4.8,-8.2,9.6,0);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])k.box("#241d18",a?.12:1.3,2.4,a?1.3:.12,-8.2+a*2.22,7.5,b*2.22);
  k.box("#3a2a20",.14,2.6,1.5,-10.45,1.3,0);lm_cone(k,R,-8.2,9.75,0,3,5.4,8,Math.PI/8);lm_onion(k,G,-8.2,15,0,.7,G);},
 // an older white church of five domes on a cube, with a low porch. About 20 x 12
 m2_church2(k){const W="plaster|#d8d2c2",R=m2_snowOn()?m2_SN:"iron|#5a6e5a",G="#c9a13a",D="#3c5f9a";
  lm_box(k,W,-4.5,4.5,0,8,-4.5,4.5,.06);lm_win(k,-4.5,4.5,2,7,-4.5,4.5,3,1,3,"#2a2622",.22);k.box("stone|#b8b0a0",9.4,.4,9.4,0,8.1,0);for(const s of[-1,1])for(let i=0;i<3;i++){k.at([-3+i*3,8.2,s*4.4],()=>k.slab(W,[[-1.5,0],[1.5,0],[1.1,1],[0,1.5],[-1.1,1]],.3));k.at([s*4.4,8.2,-3+i*3],()=>k.slab(W,[[-1.5,0],[1.5,0],[1.1,1],[0,1.5],[-1.1,1]],.3),Math.PI/2);}
  lm_roof(k,R,0,0,9.2,9.2,8.3,9.4,.3,0);k.bar(W,[0,9,0],[0,13,0],1.7,1.6,12);lm_onion(k,G,0,13,0,2,G);for(const a of[-1,1])for(const b of[-1,1]){k.bar(W,[a*3,8.6,b*3],[a*3,11,b*3],.85,.8,10);lm_onion(k,D,a*3,11,b*3,1.05,G);}
  lm_box(k,W,-9.5,-4.5,0,3.6,-3,3,.05);lm_roof(k,R,-7,0,5.6,6.6,3.6,5,.5,0);k.box("#3a2a20",.14,2.5,1.6,-9.55,1.25,0);for(const s of[-1,1])k.bar(W,[4.5,0,s*2.4],[4.5,5,s*2.4],1.9,1.9,10);for(const s of[-1,1])lm_dome(k,R,4.5,5,s*2.4,1.9,1.1);}};
// more pieces, each built round its own middle with its long side along x
Object.assign(M2_LM,{
 m2_flats(k,L){const C=["plaster|#b9ad94","brick|#7f4c3a","plaster|#a49a86","plaster|#c4b48e","brick|#8a5a44","stone|#9a9484","plaster|#b0a08a"],v=L.v||1;m2_flats(k,L.w-5,L.h-5,7.5+v*1.5,C[(v*3+(L.x|0))%C.length],v%2?"flat":"iron|#5a4a40");},
 m2_works(k,L){const B="brick|#7a4f3e",l=L.w-5,w=L.h-5,R=m2_snowOn()?m2_SN:"iron|#5a5650",al=l>=w,n=Math.max(2,Math.round((al?l:w)/7));lm_box(k,B,-l/2,l/2,0,6,-w/2,w/2,.05);lm_win(k,-l/2,l/2,1.4,5.2,-w/2,w/2,Math.round(l/3.4),1,Math.round(w/3.4),"#39424a",.62);
  for(let i=0;i<n;i++){const u=-((al?l:w)/2)+(al?l:w)*(i+.5)/n,d=(al?l:w)/n;if(al)k.at([u,6,0],()=>k.slab(R,[[-d/2,0],[d/2,0],[-d/2+.4,2.3]],w));else k.at([0,6,u],()=>k.slab(R,[[-d/2,0],[d/2,0],[-d/2+.4,2.3]],l),Math.PI/2);}
  const cx=al?l/2-2.5:0,cz=al?0:w/2-2.5;k.bar("brick|#6a4638",[cx,0,cz],[cx,17,cz],1.25,.8,10);k.bar("#3a3632",[cx,17,cz],[cx,17.5,cz],.9,.9,10);},
 m2_barn(k,L){const l=L.w-6,w=L.h-6,al=l>=w,a=al?l:w,c=al?w:l,W0="log|#6e5438",R=m2_snowOn()?m2_SN:"thatch|#9a8858";k.at([0,0,0],()=>{lm_box(k,W0,-a/2,a/2,0,3.4,-c/2,c/2,.04);lm_gable(k,R,0,0,c+1.6,a+1.2,3.4,c*.34);k.box("#3a2c20",.2,2.8,3.4,a/2+.05,1.4,0);k.box("#3a2c20",.2,2.8,3.4,-a/2-.05,1.4,0);for(let i=0;i<3;i++)k.box("#2a2420",.9,.7,.14,-a/2+a*(i+.5)/3,2.2,c/2+.03);},al?0:Math.PI/2);},
 // three goods wagons on a siding
 m2_wagons(k,L){for(let i=0;i<3;i++){const x=(i-1)*11.2,c=["board|#6e3f30","board|#5a4a3a","board|#74483a"][(i+(L.x|0))%3];k.box("#2a2826",9.6,.5,2.5,x,.75,0);k.box(c,9.8,2.5,2.7,x,2.2,0);k.box(m2_snowOn()?m2_SN:"iron|#4a4642",10,.22,2.9,x,3.55,0);k.box("#2e2a26",2.2,2.2,.1,x,2.1,1.38);k.box("#2e2a26",2.2,2.2,.1,x,2.1,-1.38);for(const s of[-1,1])for(const e of[-3,3])k.bar("#1e1c1a",[x+e,.45,s*.95],[x+e,.45,s*1.15],.45,.45,8);}},
 // a Moscow tram: red below, cream above
 m2_tram(k){k.box("#2a2826",10,.5,2.2,0,.6,0);k.cham("#8a2f24",10.4,1.2,2.5,0,1.45,0,0,.08);k.cham("#d8cfb4",10.4,1.2,2.5,0,2.65,0,0,.08);for(let i=0;i<6;i++)for(const s of[-1,1])k.box("#2a3236",1.1,.8,.06,-4.1+i*1.64,2.6,s*1.27);k.cham(m2_snowOn()?m2_SN:"#b9b29c",10.6,.25,2.7,0,3.38,0,0,.06);
  k.bar("#3a3632",[-1,3.5,0],[.6,4.9,0],.05,.05,4);k.box("#3a3632",.1,.06,1.6,.6,4.9,0);for(const e of[-3.2,3.2])for(const s of[-1,1])k.bar("#1e1c1a",[e,.42,s*.85],[e,.42,s*1.05],.42,.42,8);},
 // a hay sledge left in the field
 m2_sledge(k){const H="thatch|#b09a5c";k.turn(H,[0,.5,0],"y",[[0,2.3],[1,2.4],[2.1,1.7],[2.8,.6],[3,.05]],10);if(m2_snowOn())k.turn(m2_SN,[0,2.5,0],"y",[[0,1.75],[.5,1.1],[1.05,.06]],10);for(const s of[-1,1])k.box("board|#6a5a46",6.4,.16,.2,0,.2,s*1.3);k.box("board|#6a5a46",5.4,.14,2.9,0,.42,0);k.bar("board|#6a5a46",[2.7,.4,0],[5.2,.9,0],.06,.06,4);}});
// a plain town block of flats for the far edge of a city: l x w, h high, n floors of windows on the long sides
function m2_flats(k,l,w,h,c,rf,dmg){const n=Math.max(2,Math.round(h/3.3));lm_box(k,c,-l/2,l/2,0,h,-w/2,w/2,.05);for(let j=0;j<n;j++){const y=(j+.55)*h/n;for(const s of[-1,1]){const nx=Math.max(2,Math.round(l/3.2));for(let i=0;i<nx;i++)if(k.r()>.08)k.box(k.r()<.12?"#c9b56a":"#22262a",l/nx*.5,h/n*.5,.12,-l/2+l*(i+.5)/nx,y,s*(w/2+.02));const nz=Math.max(1,Math.round(w/3.4));for(let i=0;i<nz;i++)k.box("#22262a",.12,h/n*.5,w/nz*.5,s*(l/2+.02),y,-w/2+w*(i+.5)/nz);}}
  k.box(k.tone(c,.8),l+.5,.4,w+.5,0,h+.15,0);if(rf==="flat"){k.box(m2_snowOn()?m2_SN:"tar|#4a4744",l-.4,.3,w-.4,0,h+.45,0);for(let i=0;i<2;i++)k.box("brick|#6e4a3c",.9,1.6,.9,(k.r()-.5)*l*.7,h+1,(k.r()-.5)*w*.5);}else lm_roof(k,m2_snowOn()?m2_SN:rf,0,0,l+.8,w+.8,h+.3,h+.3+w*.28,.6,0);}
// a Czech hedgehog: three rails crossed
function m2_hedgehog(){const k=m2_kit(3),c="iron|#4a4038";k.bar(c,[-1,.05,-.9],[1,1.5,.9],.09,.09,4);k.bar(c,[-1,.05,.9],[1,1.5,-.9],.09,.09,4);k.bar(c,[0,.0,-1.2],[0,1.55,1.2],.09,.09,4);k.bar(c,[-1.1,1.4,0],[1.1,.1,0],.09,.09,4);return k;}
const m2_G={};
function m2_geo(key,f){if(!m2_G[key]){const k=f();m2_G[key]={g:k.build(34),m:vehMat(null,{ao:shadeMap(k.o,30000),bld:1})};}return m2_G[key];}

// ---------- 1. the ground picture ----------
function m2_paint(o){const M=o.M,m=M&&M.m2;if(!m)return;const{g,k,cg,kc,T,cline,ctl,blob,r}=o,path=(P)=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0]*k,p[1]*k):g.moveTo(p[0]*k,p[1]*k));};g.lineCap="round";g.lineJoin="round";
  for(const d of m.dt){if(d.k==="ditch"){for(const[w,c,a]of[[d.w+9,T.snow?"#9aa3a8":"#8a7a58",.35],[d.w+3,T.snow?"#7d7460":"#6e5c3e",.7],[d.w-3,"#2e2a24",.9]]){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w*k;path(d.p);g.stroke();}g.globalAlpha=1;cline(0,d.p,d.w+4,1);}}
  for(const d of m.dt)if(d.k==='barr'){g.globalAlpha=.8;g.strokeStyle='#4a4640';g.lineWidth=(d.w+2)*k;path(d.p);g.stroke();g.globalAlpha=1;}
  for(const t of m.tr||[]){for(const[w,c,a]of t.k==='dike'?(T.dry?[[15,T.bl[1],.7],[6,T.bl[2],.7]]:[[15,'#5f7436',.6],[6,'#7d8a48',.6]]):(GFX.lv==="low"?[[7,T.snow?"#8d8676":"#7a6a48",.5],[3.2,"#2e2a24",.85]]:[[8,T.snow?"#a39c8c":"#8a7852",.28],[4.5,T.snow?"#948c7a":"#7a6845",.3]])){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w*k;path(t.p);g.stroke();}g.globalAlpha=1;}
  if(G&&G.blds)for(const b of G.blds)if(b.m2){blob(b.x,b.y,11,T.snow?"#8d8676":"#6e5c3e",.55);blob(b.x,b.y,6,"#3a3228",.5);}
  for(const p of m.pt)if(p.k==="streets"){const x0=p.x-p.w/2,y0=p.y-p.h/2,x1=p.x+p.w/2,we=p.x<W/2,gr=g.createLinearGradient((we?x1:x0)*k,0,(we?x1-70:x0+70)*k,0);gr.addColorStop(0,"rgba(138,136,130,0)");gr.addColorStop(1,"rgba(138,136,130,.5)");g.fillStyle=gr;g.fillRect(x0*k,y0*k,p.w*k,p.h*k);}
  const rot=(L,f)=>{g.save();g.translate(L.x*k,L.y*k);g.rotate(L.a||0);f();g.restore();};
  for(const L of m.lm){if(!L.sol)continue;if(L.k==="m2_thick"){for(let i=0;i<5;i++)blob(L.x+(r()-.5)*L.w*.6,L.y+(r()-.5)*L.h*.6,Math.min(L.w,L.h)*.62,T.fr[i%2],.75);ctl(0,L.x,L.y,Math.max(L.w,L.h)*.55,.4);}
   else if(/flats|works|barn/.test(L.k)){rot(L,()=>{g.globalAlpha=.55;g.fillStyle=L.k==="m2_barn"?"#8f8676":"#77736c";g.fillRect((-L.w/2-3)*k,(-L.h/2-3)*k,(L.w+6)*k,(L.h+6)*k);g.globalAlpha=.5;g.fillStyle="#2a2826";g.fillRect((-L.w/2+2)*k,(-L.h/2+2)*k,(L.w-4)*k,(L.h-4)*k);g.globalAlpha=1;});ctl(0,L.x,L.y,Math.max(L.w,L.h)*.6,1);}
   else if(L.k==="m2_wagons"||L.k==="m2_tram"){rot(L,()=>{const l=L.k==="m2_tram"?90:52;g.globalAlpha=.8;g.strokeStyle="#4a4640";g.lineWidth=2.6*k;g.setLineDash([.7*k,1.5*k]);g.beginPath();g.moveTo(-l*k,0);g.lineTo(l*k,0);g.stroke();g.setLineDash([]);g.strokeStyle="#2a2826";g.lineWidth=.35*k;for(const s of[-.75,.75]){g.beginPath();g.moveTo(-l*k,s*k);g.lineTo(l*k,s*k);g.stroke();}g.globalAlpha=1;});}}}
{const j0=jg_ground;jg_ground=function(o){j0(o);try{m2_paint(o);}catch(e){console.warn("maps2 paint",e);}};}

// ---------- 2. models on the laid ground ----------
// banks of thrown-up earth along both sides of a ditch, and the dark floor between them
function m2_ditchMesh(L,snow,sc=1,dike){const P=[],C=[],I=[],prof=(dike?[[-8,0,0],[-5.6,1,0],[-3.2,2,0],[-1.2,2.5,0],[1.2,2.5,0],[3.2,2,0],[5.6,1,0],[8,0,0]]:[[-8,0,0],[-6.3,.9,0],[-4.9,1.35,0],[-3.4,.55,1],[-2.5,.04,2],[0,.03,2],[2.5,.04,2],[3.4,.55,1],[4.9,1.35,0],[6.3,.9,0],[8,0,0]]).map(q=>[q[0]*sc,q[1]*(sc<1?sc*1.5:sc),q[2]]),sn=[.86,.89,.93],ea=[.085,.068,.048],fl=[.032,.028,.024];
  for(const D of L){const p=[];for(let i=1;i<D.p.length;i++){const a=D.p[i-1],b=D.p[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/3.5));for(let q=i>1?1:0;q<=n;q++)p.push([a[0]+(b[0]-a[0])*q/n,a[1]+(b[1]-a[1])*q/n]);}
    const v0=P.length/3,np=prof.length;for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty)||1,nx=-ty/l,ny=tx/l,tp=Math.min(1,i/3,(p.length-1-i)/3);
      prof.forEach(([u,h,kd],j)=>{const n1=vnoise(p[i][0]*.21+j*3.1,p[i][1]*.21),n2=vnoise(p[i][0]*.07+j,p[i][1]*.07+5),uu=u*(1+(n2-.5)*(kd===2?.1:.36))+(n1-.5)*(j&&j<np-1?.9:2.4)*sc;P.push(p[i][0]+nx*uu,h*tp*(.55+n2*.9)+(kd===2?n1*.16:0)+.03,p[i][1]+ny*uu);
        const dirt=kd===0?(snow?(n1>.62?.55:.0):1):kd===1?(snow?.75+n1*.25:1):0,c=kd===2?(snow&&n2>.72?sn.map(v=>v*.6):fl.map(v=>v*(.7+n1*.7))):sn.map((v,q)=>snow?v+(ea[q]-v)*dirt:ea[q]*(.8+n1*.5)),c2=dike&&!snow?(dike===2?m2_DK.map(v=>v*(.85+n1*.4)):[.1+n2*.05,.16+n1*.06,.05]):c;C.push(...c2);});
      if(i)for(let j=0;j<np-1;j++){const q=v0+(i-1)*np+j,s=q+np;I.push(q,s,q+1,q+1,s,s+1);}}}
  if(!I.length)return;const ge=new THREE.BufferGeometry();ge.setAttribute("position",new THREE.Float32BufferAttribute(P,3));ge.setAttribute("color",new THREE.Float32BufferAttribute(C,3));ge.setIndex(I);ge.computeVertexNormals();const me=new THREE.Mesh(ge,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.97,side:THREE.DoubleSide}));me.receiveShadow=true;me.castShadow=true;SCN.add(me);}
function m2_scene(){const M=G&&G.M,m=M&&M.m2;if(!m)return;const T=THEMES[M.th],snow=!!T.snow,lite=(G.size||1)>=3||RN.low||GFX.lv==="low"||GFX.lv==="light";
  // landmarks: one mesh each
  {const KS={};if(typeof m2_FIT==='object')m2_PL={};for(const L of m.lm){const f=M2_LM[L.k];if(m2_PL&&m2_place(L))continue;if(L.k==="m2_flaktower"&&m2b("tower")){M2B.one("tower",L.x,L.y,(L.a||0)+(L.x>W/2?Math.PI:0),(L.w-5.5)/24.4,{snow});continue;}if(!f)continue;const key=(L.x/420|0)+"_"+(L.y/420|0),k=KS[key]=KS[key]||m2_kit((L.x|0)*7+(L.y|0));m2_at(k,L.x,L.y,L.a,L.s||1,()=>f(k,L));}for(const key in KS)m2_add(KS[key],lite?40000:90000);for(const k in m2_PL||{})M2B.tiled(k,m2_PL[k],{snow,vary:/^[fr]\d|works|barn/.test(k)});}
  // ditches with their banks, hedgehogs before them
  const dt=m.dt.filter(d=>d.k==="ditch");if(dt.length){m2_ditchMesh(dt,snow);const H=[];for(const d of dt)for(let i=2;i<d.p.length-1;i+=(lite?5:3)){const a=d.p[i-1],b=d.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,sd=(hsh(i,d.p[0][0]|0)<.5?1:-1)*3.4;H.push([b[0]-(b[1]-a[1])/l*sd,b[1]+(b[0]-a[0])/l*sd,hsh(i,7)*3,1+hsh(i,3)*.2,.0]);}const q=m2b("hedge")?{g:M2B.G.hedge.g,m:M2B.mat(M2B.G.hedge.t,"",snow)}:m2_geo("hedgehog",m2_hedgehog);tileInst(q.g,q.m,H,{tile:480,top:3,rad:4});}
  {const bar=m.dt.filter(d=>d.k==='barr');if(bar.length&&m2b('b_tram'))m2_barr(bar);else if(bar.length){const k=m2_kit(41),r=rng(5);for(const d of bar)for(let i=1;i<d.p.length;i++){const p0=d.p[i-1],p1=d.p[i],l=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),n=Math.max(1,Math.round(l/5));for(let j=0;j<n;j++){const x=p0[0]+(p1[0]-p0[0])*(j+.5)/n,y=p0[1]+(p1[1]-p0[1])*(j+.5)/n;if(!(tflag(x,y)&1)||onLane(x,y))continue;m2_at(k,x,y,Math.atan2(p1[1]-p0[1],p1[0]-p0[0]),1,()=>{const q=r();if(q<.3){k.box('#8a2f24',5,1.2,2.2,0,1.2,0,.25);k.box('#d8cfb4',5,1,2.2,0,2,0,.25);}else if(q<.6){for(let e=0;e<4;e++)k.box('stone|#8a8478',1.2,.9,1.6,-1.8+e*1.2,.45+(e%2)*.5,(r()-.5));k.bar('iron|#4a4038',[-2.4,.2,0],[2.4,1.9,.4],.09,.09,4);}else{k.ball('#6f675c',1,0,0,0,2.6,1.3,2,true,6);k.box('board|#6a5a46',4.6,.2,.3,0,1.5,0,.2);k.bar('iron|#4a4038',[-1,.1,-.9],[1,1.6,.9],.09,.09,4);}});}}m2_add(k,40000);}}{const t1=(m.tr||[]).filter(t=>!t.k),t2=(m.tr||[]).filter(t=>t.k==='dike');if(t1.length)m2_ditchMesh(t1,snow,.34);if(t2.length){const c=new THREE.Color(T.g).convertSRGBToLinear();{const f=c.r<.12?.62:1.2;m2_DK=[c.r*f*1.04,c.g*f,c.b*f*.92];}m2_ditchMesh(t2,snow,1,T.dry?2:1);}}m2_DYN={};
  // every work in its own earth: a horseshoe bank with logs for a bunker, a round pit for a gun
  if(m2b('ring'))m2_posts(snow);else{const I={};for(const b of G.blds)if(b.m2){const v=M2_WK[b.m2]?b.m2:b.k==="bunker"?"log":"pit";(I[v]=I[v]||[]).push([b.x,b.y,m2_HV[b.m2]?-m2_ry(b):b.s[0]==="p"?0:Math.PI,1,0]);}for(const v in I){const q=m2_geo("wk_"+v+(snow?"s":""),()=>{const k=m2_kit(5);M2_WK[v](k,snow);return k;});tileInst(q.g,q.m,I[v],{tile:480,top:4,rad:10});}}
  // hedgehogs beside every road where it passes a ditch
  if(dt.length){const H=[],q=m2b("hedge")?{g:M2B.G.hedge.g,m:M2B.mat(M2B.G.hedge.t,"",snow)}:m2_geo("hedgehog",m2_hedgehog);for(const R of M.rd||[])for(let i=1;i<R.p.length;i+=2){const a=R.p[i-1],b=R.p[i];if(!dt.some(d=>d.p.some(p=>Math.hypot(p[0]-b[0],p[1]-b[1])<26)))continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;for(const sd of[-1,1]){const o=sd*(6.5+hsh(i,5)*2);if(!blk(b[0]+nx*o,b[1]+ny*o))H.push([b[0]+nx*o,b[1]+ny*o,hsh(i,sd+3)*3,1.05,0]);}}if(H.length)tileInst(q.g,q.m,H,{tile:480,top:3,rad:4});}
  for(const p of m.pt){const f=M2_PT[p.k];if(f)f(p,M,T,lite);}}
// the earth round a work, built facing +x
const M2_WK={
 log(k,snow){const E="#5e4e36",S=m2_SN,L="log|#6a5238";for(let i=0;i<11;i++){const a=(i-5)/5*2.15,r=7.2,x=Math.cos(a)*r,z=Math.sin(a)*r,h=1.5-Math.abs(a)*.25;k.ball(E,1,x,0,z,2.5,h,2.3,true,7);if(snow)k.ball(S,1,x-.25,h*.45,z,2.1,h*.62,1.9,true,7);}
  for(let i=0;i<9;i++){const a=(i-4)/4*1.5,r=5.6;k.bar(L,[Math.cos(a)*r,0,Math.sin(a)*r],[Math.cos(a)*r,1.5+(i%2)*.12,Math.sin(a)*r],.2,.18,6);}for(const s of[-1,1])k.bar(L,[5.2,1.25,s*.6],[1.2,1.3,s*5.4],.19,.19,6);k.bar(L,[5.6,1.4,-2.4],[5.6,1.4,2.4],.2,.2,6);},
 pit(k,snow){const E="#5e4e36",S=m2_SN,L="log|#6a5238";for(let i=0;i<14;i++){const a=i/14*TAU+.22;if(Math.abs(Math.atan2(Math.sin(a-Math.PI),Math.cos(a-Math.PI)))<.5)continue;const r=7.6,x=Math.cos(a)*r,z=Math.sin(a)*r,h=1.05+hsh(i,2)*.3;k.ball(E,1,x,0,z,2.2,h,2.2,true,7);if(snow)k.ball(S,1,x,h*.5,z,1.8,h*.6,1.8,true,7);if(i%2)k.bar(L,[Math.cos(a)*6.1,0,Math.sin(a)*6.1],[Math.cos(a)*6.1,1,Math.sin(a)*6.1],.17,.15,6);}
  for(const s of[-1,1])for(let j=0;j<3;j++)k.box("board|#6a5a46",.9,.5,.6,-6.6+j*.2,.25+j*.5,s*(2.6+j*.1));}};
// things that are painted in data but built as models: the far edge of a city beyond the map
const M2_PT={
 city(p,M,T,lite){const r=rng(p.x|0),x0=p.x-p.w/2,y0=p.y-p.h/2,C=["plaster|#b9ad94","brick|#7f4c3a","plaster|#a49a86","plaster|#c4b48e","brick|#8a5a44","stone|#9a9484"],ks=[m2_kit(11),m2_kit(12),m2_kit(13)],we=p.x<W/2,kx=we?-250:W+250,ky=H/2-40;
  for(let y=y0;y<y0+p.h;y+=lite?44:31)for(let x=x0+16;x<x0+p.w;x+=lite?60:44){const X=x+(r()-.5)*10,Y=y+(r()-.5)*8;if(Math.hypot(X-kx,(Y-ky)*.8)<70)continue;const far=we?1-(X-x0)/p.w:(X-x0)/p.w,l=22+r()*20,w=10+r()*5,h=9+r()*8+far*14,k=ks[Math.min(2,Math.max(0,((Y-y0)/p.h*3)|0))];m2_at(k,X,Y,r()<.5?0:Math.PI/2,1,()=>m2_flats(k,l,w,h,C[r()*C.length|0],r()<.5?"flat":"iron|#5a4a40"));}
  for(const k of ks)m2_add(k,50000);
  // the citadel: red walls and towers over the roofs
  const k=m2_kit(5),g0=k.ground;k.ground=()=>{};if(p.ls!==0)m2_at(k,kx,ky,we?-Math.PI/2:Math.PI/2,p.ls||5,()=>LMK[p.lm||'moscow'](k));k.ground=g0;m2_add(k,90000);}};
{const G0=ground;ground=function(){const C=typeof m2_SOL==="object"&&G&&G.M&&G.M.m2?m2_SOL:[],th=G&&G.M&&G.M.th,st0=TW_TH[th];if(G&&G.M&&M2_TOWN[G.M.id])TW_TH[th]=M2_TOWN[G.M.id];const cx0=G&&G.M?G.M.cx:null;if(cx0&&cx0.some(c=>c.m2))G.M.cx=cx0.filter(c=>!c.m2);for(const c of C)TG[c]=(TG[c]&~2)|32;try{G0();}finally{if(cx0)G.M.cx=cx0;for(const c of C)TG[c]=(TG[c]&~32)|2;if(th)TW_TH[th]=st0;}try{m2_scene();}catch(e){console.warn("maps2 scene",e);}};}
{const f0=sc_forest;sc_forest=function(T,M,r,fl){const m=M&&M.m2;if(!m)return f0(T,M,r,fl);const Y=G.forests.filter(f=>f.k==="m2_yard");for(const f of Y)f.k="orch";let F;try{F=f0(T,M,r,fl);}finally{for(const f of Y)f.k="m2_yard";}
  for(const L of m.lm)if(L.k==="m2_thick"){const ca=Math.cos(L.a||0),sa=Math.sin(L.a||0),kd=T.snow?"fir_snow":"fir";for(let v=-L.h/2+2;v<L.h/2-1;v+=3.6)for(let u=-L.w/2+2;u<L.w/2-1;u+=3.6){const a=u+(r()-.5)*3,b=v+(r()-.5)*3;F.put(kd,L.x+a*ca-b*sa,L.y+a*sa+b*ca,1+r()*.45);}}
  return F;};}
// towns of a map that are not built in the usual style of its theme
const M2_TOWN={moscow:"m2_rus",leningrad:"m2_rus",kharkov:"stalin"};
TW_HALL.m2_rus=TW_HALL.russia;TW_BLK.m2_rus=TW_BLK.russia;TW_ST.m2_rus=Object.assign({},TW_ST.russia,{n:"Russian village in snow",snow:1,roof:["board|#6a5a46","iron|#5c5a56","board|#5f5244"]});
for(const st of["m2_rus"]){for(let li=0;li<4;li++)for(let alt=0;alt<2;alt++)BD["tw_"+st+"_"+"abcd"[li]+alt]=()=>tw_block(TW_ST[st],st,li,alt,0);for(let alt=0;alt<2;alt++)BD["tw_"+st+"_x"+alt]=()=>tw_block(TW_ST[st],st,0,alt,1);BD["tw_"+st+"_hall"]=()=>tw_hall(TW_ST[st],st);}
// ---------- 3. world war: which battlefield a territory is fought on ----------
if(typeof WMAP==="object")for(const[n,id]of Object.entries({"Moscow":"moscow","West Moscow":"moscow","East Ukraine":"kharkov","Crete":"crete","Gibraltar":"gibraltar","Suez":"suez","East Germany":"berlin","Iwo Jima":"iwojima","Okinawa":"okinawa","Leningrad":"leningrad","Sevastopol":"sevastopol"}))if(MAPS[id])WMAP[n]=id;
if(typeof LD_OWN==="object"&&MAPS.ld_dday)LD_OWN.Normandy="ld_dday";

// ---------- the Rhine: ruins, foxholes, flak, and what moves (boats, bridges) ----------
M2_LM.m2_ruin=(k,L)=>{const l=L.w-5,w=L.h-5,c=["brick|#7a5646","plaster|#9a8f7c","brick|#6e4a3c","stone|#8a8474"][(L.v||0)%4],r=k.r,seg=(x0,z0,x1,z1)=>{const n=Math.max(2,Math.round(Math.hypot(x1-x0,z1-z0)/3.2));for(let i=0;i<n;i++){const h=r()<.25?1+r()*1.5:3.5+r()*6,u=(i+.5)/n,al=Math.abs(x1-x0)>Math.abs(z1-z0);k.box(c,al?(x1-x0)/n*1.02:.55,h,al?.55:(z1-z0)/n*1.02,x0+(x1-x0)*u,h/2,z0+(z1-z0)*u);if(h>5&&r()<.7)k.box("#1c1a18",al?1.1:.6,1.5,al?.6:1.1,x0+(x1-x0)*u,h-2.2,z0+(z1-z0)*u);}};
  seg(-l/2,-w/2,l/2,-w/2);seg(-l/2,w/2,l/2,w/2);seg(-l/2,-w/2,-l/2,w/2);seg(l/2,-w/2,l/2,w/2);if(l>18)seg(0,-w/2,0,w/2);for(let i=0;i<9;i++)k.ball("#6f675c",1,(r()-.5)*l*.9,0,(r()-.5)*w*.9,1.6+r()*2.4,.5+r()*.9,1.6+r()*2.2,true,6);
  for(let i=0;i<3;i++)k.bar("#2a2622",[(r()-.5)*l*.7,.3,(r()-.5)*w*.7],[(r()-.5)*l*.7,2+r()*3,(r()-.5)*w*.7],.14,.12,5);};
// a foxhole line on the dike: sandbags and a low log roof; an 88 in a ring of earth
M2_WK.fox=(k,snow)=>{const E="#55492f",S="canvas|#8a7e5c";for(let i=0;i<9;i++){const a=(i-4)/4*1.9,r=6.6;k.ball(E,1,Math.cos(a)*r,0,Math.sin(a)*r,2.3,1.1,2.1,true,7);}for(let i=0;i<7;i++){const a=(i-3)/3*1.2;for(let j=0;j<2;j++)k.cham(S,.95,.36,.5,Math.cos(a)*5.3,.9+j*.36,Math.sin(a)*5.3,.1,0,-a+Math.PI/2);}for(const s of[-1,1])k.bar("log|#6a5238",[4.6,1.5,s*2.6],[-1,1.6,s*3.2],.17,.17,6);};
M2_WK.flak=(k,snow)=>{const E="#55492f";for(let i=0;i<16;i++){const a=i/16*TAU;if(Math.abs(Math.atan2(Math.sin(a-Math.PI),Math.cos(a-Math.PI)))<.35)continue;k.ball(E,1,Math.cos(a)*8,0,Math.sin(a)*8,2.2,1.25,2.2,true,7);}for(const s of[-1,1])for(let j=0;j<4;j++)k.cham("board|#5a5a40",1.1,.35,.5,-5.6,.2+j*.35,s*(1.6+j*.05),.05);};
let m2_DYN={},m2_DK=[.4,.3,.16];
function m2_rhFrame(){const S=G.m2.rh,D=m2_DYN;if(!D.init){D.init=1;D.boats=[];D.br=[];
   const k=m2_kit(3);for(const q of S.sites)for(const[x,y,c]of[[q.ax,q.ay,"#e8e4d8"],[q.dx,q.dy,"#b8b4a8"]])m2_at(k,x,y,0,1,()=>{k.bar("#4a4036",[0,0,0],[0,3.2,0],.07,.06,5);k.box(c,1.3,.8,.05,.68,2.75,0);});
   for(const b of S.br){const a=Math.atan2(b.dy-b.ay,b.dx-b.ax),l=Math.hypot(b.dx-b.ax,b.dy-b.ay);
     if(b.k==="wreck")m2_at(k,b.ax,b.ay,a,1,()=>{const n=4,c="stone|#8a8478",ir="iron|#4a4640";for(let i=0;i<=n;i++){const x=l*i/n;k.box(c,3.4,5.2,7.6,x,1.2,0);k.box(c,4,.5,8.2,x,3.9,0);}
        for(let i=0;i<n;i++){const x0=l*i/n,x1=l*(i+1)/n,m=(x0+x1)/2,dn=i%2?1:-1;for(const s of[-1,1]){k.bar(ir,[x0+1.5,3.6,s*2.6],[m+dn*3,-.6,s*2.9],.22,.22,4);k.bar(ir,[m+dn*3,-.6,s*2.9],[x1-1.5,i===1?3.6:.4,s*2.6],.22,.22,4);k.bar(ir,[x0+2,6.2,s*2.6],[m+dn*2,1.4,s*3],.16,.16,4);for(let j=0;j<4;j++)k.bar(ir,[x0+2+(m-x0)*j/4,3.6-j*1,s*2.7],[x0+3+(m-x0)*j/4,6-j*1.15,s*2.8],.1,.1,4);}}});
     else m2_at(k,b.ax,b.ay,a,1,()=>{for(const s of[-1,1])for(const e of[-4,-9])k.bar("#5a4a36",[e,0,s*3.2],[e,1.5,s*3.2],.12,.1,5);k.box("board|#6a5a46",5,.5,6.4,-6.5,.25,0);});
     // the working bridge, built along +x from the near end and stretched as the work goes on
     const kb=m2_kit(9);if(b.k==="wreck"){kb.box("board|#5e5444",l,.4,5.6,l/2,4.3,0);for(const s of[-1,1]){kb.box("iron|#59604a",l,1.3,.2,l/2,5.1,s*2.9);for(let x=2;x<l;x+=4)kb.bar("iron|#59604a",[x,4.5,s*2.9],[x+2,5.7,s*2.9],.07,.07,4);}}
     else{for(let x=3;x<l-1;x+=5.2){kb.cham("canvas|#4f5a3c",2.1,1,7.4,x,.1,0,.3);}kb.box("board|#6e6048",l,.25,4.4,l/2,.85,0);for(const s of[-1,1])kb.box("board|#544a38",l,.2,.22,l/2,1.05,s*2.2);}
     const me=m2_add(kb,20000);if(me){me.position.set(b.ax,0,b.ay);me.rotation.y=-a;me.visible=false;}D.br.push(me);}
   m2_add(k,30000);}
  S.br.forEach((b,i)=>{const me=D.br[i];if(!me)return;const v=b.open?1:b.pr;me.visible=v>.02;me.scale.x=Math.max(.02,v);});
  const L=S.fer.map(f=>[f.x,f.y,f.st==="go"?f.a:f.a+Math.PI]),free=Math.max(0,S.boats-S.fer.length);S.sites.forEach((q,i)=>{if(i<free)L.push([q.ax-Math.cos(Math.atan2(q.dy-q.ay,q.dx-q.ax))*2+3,q.ay+3,1.2]);});
  while(D.boats.length<L.length){const k=m2_kit(4);k.cham("canvas|#5b6146",6.2,.7,2.2,0,.05,0,.3);k.box("#2c2a24",5.4,.1,1.6,0,.42,0);for(const s of[-1,1])k.bar("board|#7a6a50",[-1,.5,s*1.1],[.6,.2,s*2.3],.05,.05,4);const me=m2_add(k,8000);if(!me)break;D.boats.push(me);}
  D.boats.forEach((me,i)=>{const q=L[i];me.visible=!!q;if(q){me.position.set(q[0],-.15,q[1]);me.rotation.y=-q[2];}});
  let h=document.getElementById("m2clk");if(!h){h=document.createElement("div");h.id="m2clk";h.style.cssText="position:absolute;top:44px;right:10px;padding:4px 10px;background:rgba(18,20,16,.82);border:1px solid #6a5a36;color:#e8dfc0;font:600 15px 'Barlow Condensed',sans-serif;letter-spacing:.03em;pointer-events:none;z-index:5";document.getElementById("game").appendChild(h);}
  const open=S.br.some(b=>b.open),t=Math.max(0,S.clock|0);h.hidden=false;{const q=document.getElementById("topR");if(q)h.style.top=Math.round(q.getBoundingClientRect().bottom+6)+"px";}h.textContent=(open?"Bridge open":"No bridge: "+(t/60|0)+":"+String(t%60).padStart(2,"0")+" left")+"  ·  Boats "+S.boats;h.style.color=!open&&t<120?"#ff9a7a":"#e8dfc0";}
{const f0=sc_frame;sc_frame=function(dt){f0(dt);try{const h=document.getElementById("m2clk");if(G&&G.m2&&G.m2.rh)m2_rhFrame();else if(h)h.hidden=true;if(G&&G.m2&&G.m2.dd)m2_ddFrame();}catch(e){if(!m2_DYN.err){m2_DYN.err=1;console.warn("maps2 frame",e);}}};}
{const o0=UI.over;UI.over=function(){const had=document.getElementById("end");o0.call(UI);if(had||!G.m2||!G.m2.end)return;const p=document.getElementById("end")&&document.getElementById("end").querySelector("p");if(p)p.textContent=({clock:"No bridge stood over the river in time. The attack is called off.",boats:"The last assault boat is gone and nobody is across. The crossing has failed."})[G.m2.end]||p.textContent;};}

// ---------- D-Day: the wall on the cliffs, the exits, the stakes in the fields, the fleet and its balloons, the harbour ----------
function m2_ship(k,l,kind){const g="#6e7478",d="#565c60",w=l*.14;k.cham(g,l,4.2,w,0,1.2,0,1.2);k.cham(g,l*.16,4.4,w*.7,l*.52,1.4,0,1.2);k.box(d,l*.96,.2,w*.9,0,3.35,0);
  if(kind){k.box(g,l*.2,5,w*.8,-l*.3,5.8,0);k.box(g,l*.12,2.4,w*.6,-l*.3,9.4,0);k.bar(d,[-l*.36,8,0],[-l*.36,13,0],1.1,.9,8);for(const x of[-.05,.2,.38])k.bar("#4a4a46",[l*x,3.4,0],[l*x,13,0],.18,.12,5);for(const x of[.07,.29])k.box("#5d5548",l*.1,1.2,w*.6,l*x,3.9,0);}
  else{k.box(g,l*.14,4.6,w*.9,-l*.38,5.6,0);k.bar(d,[-l*.4,7.8,0],[-l*.4,11,0],.8,.7,8);k.bar("#4a4a46",[l*.1,3.4,0],[l*.1,11,0],.16,.1,5);k.box(d,l*.5,.5,w*.7,l*.1,3.6,0);}}
function m2_balloon(k,x,y,z){const c="#b4b8bc";k.ball(c,1,x,y,z,7.5,3,3,false,10);for(const[a,b]of[[0,1],[1,0],[-1,0]])k.ball(c,1,x-6.4,y+b*2,z+a*2.4,2.6,b?1.9:.7,a?1.9:.7,false,6);k.bar("#3c3c3a",[x,y-2.6,z],[x+3,3.5,z],.05,.05,3);}
function m2_ddScene(M,T,lite){const m=M.m2,L=G.ld,sg=L?L.sg:1,sh=x=>ld_sh(M,x)[1],C="plaster|#8f8d84",D2="#6f6d66";
  // the parapet along the cliff tops between the beaches, a lookout bunker now and then
  if(!m2b('nwall')){const k=m2_kit(21),inB=x=>L&&L.beaches.some(b=>Math.abs(x-b.x)<b.w/2+22);for(let x=20;x<W-20;x+=7){if(inB(x)||inB(x+7))continue;const y0=sh(x)+sg*41,y1=sh(x+7)+sg*41;if(blk(x,y0+sg*4))continue;m2_at(k,x+3.5,(y0+y1)/2,Math.atan2(y1-y0,7),1,()=>{k.box(C,7.3,1.5,.9,0,.75,0);if((x/7|0)%3===0)k.box(D2,.9,.5,1,0,1.7,0);if((x/7|0)%19===9){k.cham(C,5,2.6,5,0,1.3,sg*4,.5);k.box("#1c1c1a",3,.35,.2,0,1.9,sg*1.45);}});}m2_add(k,60000);}
  // stakes against gliders in the open fields
  {const H=[],r=rng(77),q=m2_geo("stake",()=>{const k=m2_kit(2);k.bar("log|#5e4a34",[0,0,0],[0,3.6,0],.16,.12,5);return k;});for(let i=0;i<(lite?260:520);i++){const x=40+r()*(W-80),y=H/2+(r()-.3)*H*.62;if(y<40||y>H-30||tflag(x,y)||onLane(x,y)||G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<70)||(L&&Math.abs(ld_depth(x,y))<230))continue;H.push([x,y,r()*3,.9+r()*.3,0]);}tileInst(q.g,q.m,H,{tile:480,top:4,rad:1});}
  // the flooded meadows: fence lines, drowned hedges, dead trees and gates standing in the water
  {const F=(M.rv||[]).find(q=>q.n==="Flooded meadows");if(F&&F.p.length>3){const k=m2_kit(57),r=rng(58),near=(x,y)=>(M.cx||[]).some(c=>Math.abs(c.x-x)<20&&Math.abs(c.y-y)<90),pt=(u,o)=>{const j=Math.max(1,Math.min(F.p.length-2,Math.round(u*(F.p.length-1)))),a=F.p[j-1],b=F.p[j+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[F.p[j][0]-(b[1]-a[1])/l*o,F.p[j][1]+(b[0]-a[0])/l*o];};
    for(let i=0;i<(lite?16:30);i++){const u=.03+.94*(i+.5)/(lite?16:30),x0=pt(u,-34+r()*6),x1=pt(Math.min(.99,u+.012+r()*.012),30-r()*8),hedge=r()<.42,n=Math.round(Math.hypot(x1[0]-x0[0],x1[1]-x0[1])/(hedge?3.2:4.2));
      for(let j=0;j<n;j++){if(r()<.13)continue;const t=j/n,x=x0[0]+(x1[0]-x0[0])*t+(r()-.5),y=x0[1]+(x1[1]-x0[1])*t+(r()-.5);if(near(x,y))continue;if(hedge)continue;{k.bar("log|#5a4c3a",[x,0,y],[x+(r()-.5)*.5,1.5+r()*.5,y+(r()-.5)*.5],.13,.1,4);}}}
    for(let i=0;i<(lite?10:22);i++){const q=pt(.03+.94*r(),(r()-.5)*56),x=q[0],y=q[1];if(near(x,y))continue;const h=5+r()*4;k.bar("log|#4a4238",[x,-.2,y],[x+(r()-.5),h,y+(r()-.5)],.38,.16,5);for(let j=0;j<6;j++){const a=r()*6.283,b=h*(.45+r()*.5),l=1.2+r()*2;k.bar("log|#4a4238",[x,b,y],[x+Math.cos(a)*l,b+l*.8,y+Math.sin(a)*l],.13,.04,4);}}
    m2_add(k,40000);}}
  // the fleet off the coast, under its balloons
  {const k=m2_kit(31),r=rng(44),top=L?L.top:true;for(let i=0;i<(lite?10:22);i++){const x=60+(W-120)*(i+.5)/(lite?10:22)+(r()-.5)*40,y=top?3+r()*24:H-3-r()*24,l=44+r()*30;m2_at(k,x,y,(r()-.5)*.5+(r()<.5?0:Math.PI),1,()=>m2_ship(k,l,r()<.6));if(r()<.7)m2_balloon(k,x+(r()-.5)*10,34+r()*16,y);}m2_add(k,40000);}}
// what changes in the battle: the blocks in the exits, the harbour
function m2_ddFrame(){const S=G.m2.dd,m=G.M.m2,L=G.ld,D=m2_DYN;if(!L)return;if(!D.init){D.init=1;D.ex=[];for(const e of m.ex||[]){const k=m2_kit(8),k2=m2_kit(9),C="plaster|#8a887e";
      m2_at(k,e.x,e.y,0,1,()=>{k.box(C,30,2.6,1.6,0,1.3,0);for(let i=0;i<9;i++)for(let j=0;j<2;j++)k.turn?k.bar(C,[-14+i*3.5+(j?1.7:0),0,-4-j*3.2],[-14+i*3.5+(j?1.7:0),1.3,-4-j*3.2],.75,.3,4):0;for(let i=0;i<8;i++)k.bar("#3a3632",[-13+i*3.7,0,-11],[-11.6+i*3.7,1.2,-11.6],.05,.05,3);});
      m2_at(k2,e.x,e.y,0,1,()=>{for(const s of[-1,1])k2.box(C,8,2.4,1.6,s*12,1.2,0);const r=rng(e.x|0);for(let i=0;i<12;i++)k2.ball("#77756c",1,(r()-.5)*16,0,(r()-.5)*7,1+r()*1.6,.4+r()*.7,1+r()*1.4,true,6);});
      D.ex.push([m2_add(k,15000),m2_add(k2,15000)]);}}
  (m.ex||[]).forEach((e,i)=>{const q=D.ex[i];if(q&&q[0]){q[0].visible=!e.open;q[1].visible=!!e.open;}});
  const h=S.harb;if(h&&!h.dead&&!D.harb){const k=m2_kit(12),sg=L.sg,C="plaster|#8d8b82",out=d=>h.y-sg*d,a=sg>0?-Math.PI/2:Math.PI/2;
    // caissons in an arc, the floating roadway and the pier head on its four legs
    for(let i=-4;i<=4;i++){const x=h.x+i*27,d=178-i*i*1.4;k.cham(C,24,7,9,x,1.2,out(d),.4,0,i*-.07*sg);k.box("#6f6d66",3,2,3,x,5.4,out(d));}
    for(let d=12;d<70;d+=7.5){k.cham("iron|#5a5e58",2.6,1.1,7,h.x,.1,out(d),.3);}k.box("board|#6a6456",4.6,.3,60,h.x,.95,out(41));for(const s of[-1,1])k.box("iron|#4e524c",.2,.9,60,h.x+s*2.3,1.4,out(41));
    k.cham("iron|#63665e",30,2.2,14,h.x,1.2,out(78),.3);for(const sx of[-1,1])for(const sz of[-1,1])k.bar("iron|#4a4c46",[h.x+sx*13,-1,out(78)+sz*5.5],[h.x+sx*13,12,out(78)+sz*5.5],.7,.7,6);k.box("board|#6a6456",8,2.4,5,h.x-7,3.5,out(78));
    D.harb=m2_add(k,40000);D.ht=G.t;}
  if(D.harb){D.harb.visible=!(h&&h.dead);if(h&&!h.up){const u=Math.max(0,Math.min(1,1-(h.t-G.t)/M2R.dday.harbT));D.harb.position.z=-L.sg*(1-u)*160;}else D.harb.position.z=0;}}
M2_PT.dday=(p,M,T,lite)=>m2_ddScene(M,T,lite);

// ---------- Kharkov: the Gosprom (towers of concrete and glass joined by bridges), and the mud ----------
M2_LM.m2_gosprom=(k,L)=>{const C="plaster|#b4b0a4",G1="#2c3438",tw=(x,z,w,d,h)=>{lm_box(k,C,x-w/2,x+w/2,0,h,z-d/2,z+d/2,.05);const nf=Math.round(h/3.2);for(let j=0;j<nf;j++){const y=(j+.55)*h/nf;for(const s of[-1,1]){k.box(G1,w*.86,h/nf*.5,.12,x,y,z+s*(d/2+.02));k.box(G1,.12,h/nf*.5,d*.8,x+s*(w/2+.02),y,z);}}k.box(k.tone(C,.85),w+.5,.5,d+.5,x,h+.25,0+z);};
  const H=[22,30,38,30,22];for(let i=0;i<5;i++){tw((i-2)*13,0,9,13,H[i]);tw((i-2)*13,-9,6.5,7,H[i]*.7);}for(let i=0;i<4;i++){const x=(i-1.5)*13,h=Math.min(H[i],H[i+1])*.62;k.box(C,4.6,3,5,x,h,1);k.box(G1,4.2,1.4,.12,x,h,3.55);k.box(C,4.6,3,5,x,h*.55,-2);}
  k.bar("#4a4a46",[0,38,0],[0,50,0],.25,.1,5);};
M2_PT.mud=(p,M,T,lite)=>{};
{const p0=m2_paint;m2_paint=function(o){p0(o);const M=o.M,m=M&&M.m2;if(!m||!m.pt.some(p=>p.k==="mud"))return;const{g,k,blob,r}=o;
  // puddles and churned earth everywhere but on the roads
  for(let i=0;i<W*H/5200;i++){const x=r()*W,y=r()*H;if(tflag(x,y)&3||onLane(x,y))continue;blob(x,y,5+r()*9,r()<.5?"#3e3528":"#4a4030",.3+r()*.25);if(r()<.35){g.globalAlpha=.5;g.fillStyle="#7d8a8c";g.beginPath();g.ellipse(x*k,y*k,(2+r()*4)*k,(1+r()*2)*k,r()*3,0,6.3);g.fill();g.globalAlpha=1;}}};}
TW_TH.m2_thaw="russia";

// ---------- more landmarks: ships, flak tower, forts ----------
Object.assign(M2_LM,{
 m2_freighter(k,L){const h=["#3a3c40","#5a2f26","#2f3a34"][(L.v||0)%3],l=70;k.cham(h,l,6,10,0,1.5,0,1.5);k.cham(h,9,6.4,7,l*.53,1.8,0,1.4);k.box("#6b5a44",l*.94,.25,9,0,4.6,0);k.box("#d8d2c0",12,5,8,-6,7.2,0);k.box("#d8d2c0",8,2.4,6,-6,10.8,0);k.bar("#1e1e1e",[-8,10,0],[-8,17,0],1.5,1.3,10);k.box("#9c2a20",3.1,1.2,3.1,-8,14.5,0);
  for(const x of[-24,16,27])k.bar("#5a5040",[x,4.6,0],[x,16,0],.3,.2,5);for(const x of[-18,8,22])k.box("#4e4a3e",7,1,6,x,5.1,0);k.box("#d8d2c0",6,3,7,-30,6,0);},
 // a cruiser at the quay (the twin on the other bank is a rusting hulk)
 m2_cruiser(k,L){const g="#737a80",d="#5c6268",l=92;k.cham(g,l,5.4,11,0,1.3,0,1.6);k.cham(g,12,5.8,7,l*.54,1.6,0,1.6);k.box("#6a5f4c",l*.95,.25,9.6,0,4.1,0);k.box(g,22,4,7.5,-2,6.2,0);k.box(g,10,3,5.5,2,9.6,0);k.bar(d,[2,11,0],[2,24,0],.35,.2,6);k.box(d,3,.6,5,2,17,0);
  for(const x of[-12,-4,6])k.bar(d,[x,8,0],[x,15,0],1.5,1.3,10);for(const[x,a]of[[26,0],[34,0],[-26,Math.PI],[-34,Math.PI]]){k.turn(g,[x,4.2,0],"y",[[0,3],[1.6,3],[2.1,2.4],[2.2,0]],10);for(const s of[-1,0,1])k.bar(d,[x+Math.cos(a)*2,5.4,s*.9],[x+Math.cos(a)*9,6.2,s*.9],.22,.18,5);}
  k.bar("#3a3a38",[-40,4.2,0],[-40,9,0],.1,.1,4);k.box("#c8c4b8",2.4,1.5,.05,-38.8,8.2,0);},
 m2_hulk(k,L){const g="#5a4636";k.cham(g,60,4,9,0,.6,0,1.2,.04,0,.12);k.box("#4a3a2e",14,3,6,-8,3.6,.6);k.bar("#3a2e26",[-10,4,0],[-12,11,2],.9,.7,8);},
 // a flak tower: a block of concrete forty metres high, a gun platform on each corner, the command post on the roof
 m2_flaktower(k,L){const C="plaster|#8c8a80",D2="#62605a",w=L.w-6,h=34;lm_box(k,C,-w/2,w/2,0,h,-w/2,w/2,.02);for(let j=0;j<5;j++)for(const s of[-1,1])for(let i=0;i<4;i++){k.box("#1e1e1c",1.2,1.6,.14,-w/2+w*(i+.5)/4,4+j*6,s*(w/2+.02));k.box("#1e1e1c",.14,1.6,1.2,s*(w/2+.02),4+j*6,-w/2+w*(i+.5)/4);}
  k.box(D2,w+5,1.2,w+5,0,h-5,0);k.box(C,w+1,1.4,w+1,0,h+.7,0);for(const a of[-1,1])for(const b of[-1,1]){const x=a*(w/2-1),z=b*(w/2-1);k.turn(C,[x,h-4.4,z],"y",[[0,6.4],[6.6,6.4],[6.6,5.8],[1.4,5.8]],12);k.turn(D2,[x,h+2.2,z],"y",[[0,2.3],[1.5,2.3],[1.8,1.2],[1.8,0]],8);for(const s of[-.6,.6])k.bar("#3c3c3a",[x+s,h+3.2,z],[x+s+a*3.5,h+8.5,z+b*3.5],.22,.16,5);}
  k.box(C,7,4,7,0,h+3.4,0);k.bar("#3c3c3a",[0,h+5.4,0],[0,h+11,0],.2,.1,4);},
 // a concrete fort sunk in the hill: glacis, a low block with embrasures, two armoured cupolas
 m2_fort(k,L){const C="plaster|#9a968a",E="#7a7046",l=L.w-6,w=L.h-6;for(let i=0;i<10;i++){const a=i/10*TAU;k.ball(E,1,Math.cos(a)*l*.46,0,Math.sin(a)*w*.46,l*.2,2.6,w*.24,true,7);}k.cham(C,l*.74,4.2,w*.66,0,2.1,0,.7);k.cham(C,l*.5,1.6,w*.4,0,4.8,0,.5);
  for(let i=0;i<4;i++)for(const s of[-1,1])k.box("#1c1c1a",2.2,.5,.2,-l*.26+i*l*.17,3,s*(w*.33+.02));for(const x of[-l*.14,l*.14]){k.turn("iron|#5a5c56",[x,5.6,0],"y",[[0,2.2],[.8,2.2],[1.5,1.5],[1.8,0]],10);k.bar("#2a2a28",[x+1.4,6.3,0],[x+4.6,6.6,0],.22,.2,5);}k.box("#2a2420",.2,2.2,1.8,l*.37+.02,1.3,0);},
 // a bastion of the last century: a redan of earth faced with stone, a tower in the gorge
 m2_bastion(k,L){const S="stone|#a39a84",E="#7a7046",l=L.w-6,w=L.h-6;for(const s of[-1,1]){k.box(S,l*.62,3.2,1.6,-l*.1,1.6,s*w*.27,0,s*.5);k.box(E,l*.6,2,4.4,-l*.02,1,s*w*.2,0,s*.5);}k.box(S,1.6,3.2,w*.5,l*.2,1.6,0);k.turn(S,[l*.02,0,0],"y",[[0,4.2],[6.5,4],[6.5,4.5],[7.3,4.5],[7.3,0]],12);k.bar("#4a4036",[l*.02,7.3,0],[l*.02,11,0],.08,.06,4);
  for(let i=0;i<3;i++)k.bar("#2a2a28",[-l*.2+i*3,3.2,(i-1)*2.2],[-l*.2+i*3-2.6,3.7,(i-1)*3],.25,.2,5);},
 // a turret of the coast battery: a concrete apron and the armoured gun house with two barrels
 m2_turret(k,L){const C="plaster|#9a968a",I="iron|#585c56";k.turn(C,[0,0,0],"y",[[0,9.5],[1.2,9],[1.6,7],[1.6,0]],16);k.turn(I,[0,1.6,0],"y",[[0,5],[2,5],[3.2,4],[3.5,0]],14);for(const s of[-1.1,1.1])k.bar("#3a3c38",[3,3.6,s],[13,5.2,s],.42,.34,7);k.box(I,2,1,2.4,-2.6,4.2,0);},
 // rock where the other side has a fort
 m2_crag(k,L){const r=k.r,l=L.w-5,w=L.h-5;for(let i=0;i<7;i++)k.ball(["#8a8068","#7a705c","#968c74"][i%3],1,(r()-.5)*l*.6,0,(r()-.5)*w*.6,l*(.2+r()*.16),2+r()*4.5,w*(.2+r()*.16),true,6);}});
// more looks of a work: a tank dug in to its turret, a concrete emplacement, the quay battery
M2_WK.tank=(k,snow)=>{const E="#55492f";for(let i=0;i<12;i++){const a=i/12*TAU;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.5)continue;k.ball(E,1,Math.cos(a)*6.6,0,Math.sin(a)*6.6,2.1,1.2,2.1,true,7);}for(let i=0;i<6;i++)k.cham("stone|#8a8478",1.3,.5,.9,5.6,.25+(i>>1)*.5,(i%2?1:-1)*(1.4+(i>>1)*.3),.1);};
M2_WK.conc=(k,snow)=>{const C="plaster|#96928a";for(let i=0;i<9;i++){const a=(i-4)/4*2.2;k.cham(C,3.4,1.5,1.1,Math.cos(a)*7.2,.75,Math.sin(a)*7.2,.15,0,-a+Math.PI/2);}for(let i=0;i<8;i++){const a=(i-3.5)/4*2.4;k.ball("#7a7046",1,Math.cos(a)*9,0,Math.sin(a)*9,2.2,1,2.2,true,6);}};
M2_WK.quay=M2_WK.conc;
TW_TH.m2_crimea="italy";

// ---------- airstrips, Gibraltar's moles, Shuri castle ----------
{const p1=m2_paint;m2_paint=function(o){p1(o);const M=o.M,m=M&&M.m2;if(!m)return;const{g,k,blob,r,T}=o;
  for(const p of m.pt)if(p.k==="strip"){g.save();g.translate(p.x*k,p.y*k);g.rotate(p.a||0);const hl=p.l/2,hw=p.w/2,dark=T.g<"#555";g.globalAlpha=.85;g.fillStyle=T.strip?T.strip:p.raw?(dark?"#5a554c":"#8a7a58"):(dark?"#77736a":"#a59a7c");g.fillRect(-hl*k,-hw*k,p.l*k,p.w*k);g.globalAlpha=.5;g.fillStyle=dark?"#55524a":"#8f8466";g.fillRect(-hl*k,hw*k,p.l*.5*k,hw*1.2*k);
    if(!p.raw){g.globalAlpha=.5;g.strokeStyle="#e8e2d0";g.lineWidth=.5*k;g.setLineDash([5*k,6*k]);g.beginPath();g.moveTo(-hl*.92*k,0);g.lineTo(hl*.92*k,0);g.stroke();g.setLineDash([]);for(let i=0;i<18;i++){g.globalAlpha=.25;g.fillStyle="#2a2824";g.fillRect((-hl+r()*p.l)*k,(-hw+r()*p.w)*k,(8+r()*20)*k,.7*k);}}g.restore();g.globalAlpha=1;}};}
function m2_plane(k,c){k.bar(c,[-5,1.2,0],[5.5,1.5,0],.75,.5,7);k.box(c,2.6,.2,15,1,1.5,0);k.box(c,1.4,.15,5,-4.6,1.7,0);k.box(c,1.6,1.8,.15,-4.6,2.4,0);for(const s of[-1,1])k.bar("#2a2a28",[1.6,1.3,s*3.2],[3.2,1.3,s*3.2],.5,.4,6);}
M2_PT.strip=(p,M,T,lite)=>{const k=m2_kit((p.x|0)+3),r=rng(p.x|0),ca=Math.cos(p.a||0),sa=Math.sin(p.a||0);if(p.raw)return;const own=G&&G.cities.some(c=>c.af&&Math.hypot((c.af[0]+c.af[2])/2-p.x,(c.af[1]+c.af[3])/2-p.y)<30)/* the holder parks his own */;for(let i=0;i<(own?0:lite?2:4);i++){const u=(r()-.5)*p.l*.8,v=p.w*.5+7+r()*10,x=p.x+u*ca-v*sa,y=p.y+u*sa+v*ca;if(blk(x,y))continue;const ta=r()*6;if(G&&G.ld&&typeof modObj==="function"){const o=modObj(nat(G.ld.def),KIT[nat(G.ld.def)].f[1]),h=o.children[0].geometry;if(!h.boundingBox)h.computeBoundingBox();o.position.set(x,-h.boundingBox.min.y-.05,y);o.rotation.set(0,-ta,.1);SCN.add(o);continue;}m2_at(k,x,y,ta,1,()=>m2_plane(k,["#5c6046","#6a6a5a","#4e5a4a"][i%3]));}
  m2_at(k,p.x-ca*p.l*.5+sa*(p.w*.5+9),p.y-sa*p.l*.5-ca*(p.w*.5+9),p.a||0,1,()=>{k.bar("#4a4036",[0,0,0],[0,7,0],.1,.08,4);k.cloth?k.box("#d8602a",2.6,.7,.7,1.5,6.6,0):0;k.box("board|#6a5a46",5,3,4,-5,1.5,0);k.box("iron|#5a5650",5.4,.2,4.4,-5,3.1,0);});m2_add(k,20000);};
M2_PT.gib=(p,M,T,lite)=>{const k=m2_kit(71),C="plaster|#a09c90",D="plaster|#7f7b70",I="iron|#4a4c48",r=rng(72);for(const[x0,out]of[[546,-1],[906,1]]){const f=M.m2.flip,x=f?W-x0:x0,o=f?-out:out,y0=66,y1=ld_sh(M,x)[1]+16;
    m2_at(k,x,(y0+y1)/2,0,1,()=>{const l=y1-y0,h=l/2;
      k.box(D,19,3.4,l,0,.9,0);k.box(C,18,.5,l-1,0,2.85,0); // the wall and its deck
      k.box(C,2,2.2,l-3,o*7.6,4.1,0);for(let z=-h+4;z<h-4;z+=9)k.box(D,2.6,.5,1.2,o*7.6,5.4,z); // parapet on the side of the open sea
      for(const s of[-1,1]){k.box(I,.18,.2,l-2,-o*3.6+s*1.1,3.2,0);} // rails for the cranes
      for(let z=-h+5;z<h-6;z+=11)k.bar(I,[-o*8.2,3,z],[-o*8.2,3.9,z],.4,.5,6);
      for(const z of[-h*.35,h*.25]){k.box(I,3.2,.6,3.2,-o*3.6,3.6,z);k.box("iron|#6a6a52",2.4,2.6,2.4,-o*3.6,5.2,z);k.bar(I,[-o*3.6,6,z],[-o*12,14,z+2],.35,.18,4);k.bar(I,[-o*12,14,z+2],[-o*12,5,z+2],.06,.06,3);}
      for(let i=0;i<(lite?8:18);i++){const z=(r()-.5)*(l-34),q=["board|#8a6f48","board|#74603f","canvas|#6d7052"][i%3];k.box(q,1.6+r(),1.3+r()*.8,1.6+r()*1.4,o*(2.2+r()*2.4),3.7,z);}
      for(let i=0;i<(lite?8:22);i++){const s=i%2?1:-1;k.ball(["#77746a","#6a675e","#85827a"][i%3],1,s*(9.8+r()*1.6),-.1,(r()-.5)*l,1+r()*1.1,.7+r()*.6,1+r()*1.1,true,5);} // armour stone at the foot
      k.cham(C,24,4,16,0,1.2,-h+5,.8);});
    m2_at(k,x,y0+5,0,1.25,()=>{k.at?0:0;LMK.lighthouse(k);});}
  m2_add(k,40000);};
M2_LM.m2_shuri=(k,L)=>{const S="stone|#9a9484",R="#8a2f24",T2="tile|#7a3a2c",l=L.w-6,w=L.h-6;lm_box(k,S,-l/2,l/2,0,4,-w/2,w/2,.06);for(let i=0;i<9;i++)for(const s of[-1,1])k.box(S,l/9*.6,1,.8,-l/2+l*(i+.5)/9,4.5,s*(w/2-.4));lm_box(k,R,-l*.3,l*.3,4,9,-w*.28,w*.28,.04);lm_roof(k,T2,0,0,l*.72,w*.72,9,12,.5,0);lm_box(k,R,-l*.2,l*.2,12,14.5,-w*.18,w*.18,.04);lm_roof(k,T2,0,0,l*.5,w*.5,14.5,18,.45,0);
  for(const s of[-1,1])k.bar("#c9a13a",[s*l*.24,18,0],[s*l*.27,19,0],.2,.05,4);k.box("#2a2420",.2,3,2.4,l*.3+.03,5.5,0);for(let i=0;i<6;i++)k.box(S,3,.5-i*.07,5-i*.4,l/2+1.5+i*1.1,3.6-i*.6,0);};
if(typeof LND==="object"&&LND.K){LND.K.m2_thaw=LND.K.steppe;LND.K.m2_crimea=LND.K.med;LND.K.ld_sicily_iwo=LND.K.rubble;}
TW_TH.ld_sicily_iwo="pacific";
// ---------- testing mode: the special maps as battles against the computer, with their works and rules ----------
const M2T={on:0,map:"moscow",side:"att",n:"us",e:"de",diff:"normal"};
function m2_testMaps(){return MAPORD.filter(id=>MAPS[id].m2&&(MAPS[id].land||!(typeof LDMAPS==="object"&&LDMAPS.includes(id))));}
function m2_test(P){const sw=P.querySelector("#ldsw");if(!sw)return;const b3=el("<button data-m2='1' class='"+(M2T.on?"on":"")+"'>Special maps<small>Fortress and river battles</small></button>");sw.appendChild(b3);b3.onclick=e=>{e.stopPropagation();M2T.on=1;LDT.on=0;pages("test");};
  if(!M2T.on)return;sw.querySelectorAll("button:not([data-m2])").forEach(b=>{b.classList.remove("on");b.addEventListener("click",()=>{M2T.on=0;},true);});
  const N=NAT,D=MAPS[M2T.map],pk=(k,L,cls)=>"<div class='pk "+(cls||"s3")+"' data-m='"+k+"'>"+L.map(([v,t,s])=>'<button data-v="'+v+'" class="'+(String(M2T[k])===String(v)?"on":"")+'">'+t+(s?"<small>"+s+"</small>":"")+"</button>").join("")+"</div>";
  if(N[M2T.e].s===N[M2T.n].s)M2T.e=Object.keys(N).find(k=>N[k].s!==N[M2T.n].s);
  const fixed=D.city||D.att,keep=[...P.querySelectorAll("h2,#ttab")].map(x=>x.outerHTML).join("");
  P.innerHTML=keep+"<div id='m2slot'></div><p>A battle against the computer on one of the special maps, with its built-in works and its own rules. "+(fixed?"The works belong to the defender.":"On this map both sides start even.")+"</p><h3>Map</h3>"+pk("map",m2_testMaps().map(id=>[id,MAPS[id].n,MAPS[id].d]),"maps")+"<p>"+D.h+"</p>"+(fixed?"<h3>You play</h3>"+pk("side",[["att","The attacker",D.att?"From the west bank":"Against the works"],["def","The defender",D.att?"The far bank":"The works are yours"]]):"")+"<h3>Your nation</h3>"+pk("n",Object.keys(N).map(k=>[k,N[k].n]))+"<h3>Enemy nation</h3>"+pk("e",Object.keys(N).filter(k=>N[k].s!==N[M2T.n].s).map(k=>[k,N[k].n]))+"<h3>Enemy skill</h3>"+pk("diff",Object.keys(DIFF).map(k=>[k,DIFF[k][0],DIFF[k][1]]))+"<div class='acts'><button class='big' id='goM2'>Start the battle</button></div><div class='acts'><button class='big' id='cl'>Back</button></div>";
  if(typeof testTabsOn==="function")testTabsOn(P);P.querySelector("#m2slot").replaceWith(sw);
  P.querySelectorAll("[data-m]").forEach(d=>d.onclick=e=>{const b=e.target.closest("button");if(!b)return;M2T[d.dataset.m]=b.dataset.v;const y=P.scrollTop;pages("test");P.scrollTop=y;});
  document.getElementById("goM2").onclick=()=>begin(null,null,{n:M2T.n,g:0,diff:M2T.diff,size:1,slots:{e:M2T.e},map:M2T.map,...(fixed?{m2def:M2T.side==="def"?"p":"e"}:{})});document.getElementById("cl").onclick=()=>P.hidden=true;}
{const p0=pages;pages=function(p){const r=p0(p);try{if(p==="test"&&!UI.tsea)m2_test(document.getElementById("panel"));}catch(e){console.warn("maps2 test",e);}return r;};}

// ---------- marks on the ground: boat landings and bridge sites of the Rhine; warning signs round the minefields ----------
{const p2=m2_paint;m2_paint=function(o){p2(o);const S=G&&G.m2&&G.m2.rh;if(!S)return;const{g,k}=o;g.save();g.lineWidth=.9*k;g.setLineDash([3*k,2.4*k]);
  for(const q of S.sites){g.globalAlpha=.75;g.strokeStyle="#f2ecd8";g.beginPath();g.arc(q.ax*k,q.ay*k,13*k,0,6.3);g.stroke();g.globalAlpha=.4;g.beginPath();g.arc(q.dx*k,q.dy*k,9*k,0,6.3);g.stroke();}
  for(const b of S.br){g.globalAlpha=.75;g.strokeStyle=b.k==="wreck"?"#e8b86a":"#f2ecd8";for(const[x,y]of[[b.ax,b.ay],[b.dx,b.dy]]){g.strokeRect((x-11)*k,(y-11)*k,22*k,22*k);}}g.restore();};}
{const s0=m2_scene;m2_scene=function(){s0();const M=G&&G.M,m=M&&M.m2;if(!m||!(m.mf||[]).length||!G.m2||!G.m2.mn)return;const H=[],q=m2_geo("minesign",()=>{const k=m2_kit(2);k.bar("board|#6a5a46",[0,0,0],[0,1.5,0],.06,.05,4);k.box("#d8d0b0",1.1,.7,.06,0,1.5,0);k.box("#8a2a20",.5,.34,.07,0,1.5,0);return k;});
  for(const z of m.mf){if(!G.m2.mn.some(n=>Math.hypot(n.x-z.x,n.y-z.y)<z.r+2))continue;for(let i=0;i<10;i++){const a=i/10*6.2832,x=z.x+Math.cos(a)*(z.r+3),y=z.y+Math.sin(a)*(z.r+3);if(!blk(x,y)&&!onLane(x,y))H.push([x,y,a,1.3,0]);}}if(H.length)tileInst(q.g,q.m,H,{tile:480,top:3,rad:2});};}

// the flooded meadows of Normandy: the ground under the water is drowned grass, not a river bed
{const p3=m2_paint;m2_paint=function(o){p3(o);const M=o.M,{g,k}=o;for(const R of M&&M.rv||[])if(R.n==="Flooded meadows"){g.save();g.lineCap=g.lineJoin="round";for(const[w,c]of[[5,"#5d6a45"],[-3,"#4c5f58"]]){g.strokeStyle=c;g.lineWidth=(R.w+w)*k;g.beginPath();R.p.forEach((p,i)=>i?g.lineTo(p[0]*k,p[1]*k):g.moveTo(p[0]*k,p[1]*k));g.stroke();}g.restore();}};}

// the moles of Gibraltar are masonry, not rock: their cells stay shut to boats and men but no hill is raised on them
{const s1=sc_mountains;sc_mountains=function(T,M,th,kd,put,r){if(M.m2&&M.m2.pt.some(p=>p.k==="gib")&&(M.sea||[]).length){kd=kd.slice();for(const x0 of[546,906]){const x=M.m2.flip?W-x0:x0,y1=ld_sh(M,x)[1]+12;for(let j=0;j<GY;j++)for(let i=0;i<GX;i++)if((j+.5)*GC<y1&&Math.abs((i+.5)*GC-x)<20)kd[j*GX+i]=0;}}return s1(T,M,th,kd,put,r);};}

// ---------- the ring round a gun: sandbags laid in courses on a low bank of trodden earth (in place of the round heaps of the first version) ----------
function m2_bags(k,R,ga,gw,rows,snow){const C=["canvas|#9a8a62","canvas|#8c7d56","canvas|#a39268","canvas|#827350"],E="#66583c",r=rng(91+(R*10|0)),gap=(a,w)=>Math.abs(Math.atan2(Math.sin(a-ga),Math.cos(a-ga)))<w;
  const m=Math.round(TAU*R/1.5);for(let i=0;i<m;i++){const a=i/m*TAU;if(gap(a,gw-.05))continue;k.cham(snow?m2_SN:E,2,.42,3.1,Math.cos(a)*(R+.55),.16,Math.sin(a)*(R+.55),.2,0,-a+Math.PI/2);}
  for(let j=0;j<rows;j++){const q=R-j*.14,n=Math.round(TAU*q/1.16),top=j===rows-1;for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*TAU;if(gap(a,gw+j*.03)||top&&r()<.16)continue;for(const o of j<rows-1?[.42,-.34]:[.04]){const t=a+(r()-.5)*.02;k.cham(C[r()*4|0],1.2,.42,.74,Math.cos(t)*(q+o),.52+j*.37,Math.sin(t)*(q+o),.13,0,-t+Math.PI/2+(r()-.5)*.14);}
      if(snow&&top)k.cham(m2_SN,1.16,.2,.8,Math.cos(a)*q,.8+j*.37,Math.sin(a)*q,.07,0,-a+Math.PI/2);}}}
for(const[v,R,ga,gw,n]of[["log",7,Math.PI,.9,3],["pit",7.3,Math.PI,.5,3],["fox",6.4,Math.PI,1.1,2],["flak",7.6,Math.PI,.35,3],["tank",6.4,0,.5,3],["conc",8.7,Math.PI,.9,2]])if(M2_WK[v]){const f=M2_WK[v];M2_WK[v]=(k,snow)=>{const b=k.ball;k.ball=()=>{};try{f(k,snow);}finally{delete k.ball;if(k.ball!==b)k.ball=b;}m2_bags(k,R,ga,gw,n,snow);};}
if(M2_WK.conc)M2_WK.quay=M2_WK.conc;
if(M2_LM.m2_fort){const f=M2_LM.m2_fort;M2_LM.m2_fort=(k,L)=>{const b=k.ball,l=L.w-6,w=L.h-6,E="#75704a";k.ball=()=>{};try{f(k,L);}finally{delete k.ball;if(k.ball!==b)k.ball=b;}k.cham(E,l*1.02,1.5,w*1.04,0,.5,0,.7);k.cham(E,l*.88,2.2,w*.86,0,1.1,0,1);};}

// the works of a fortress are its own country's, whoever holds them at the moment
const m2_LOOK={moscow:"su",leningrad:"su",sevastopol:"su",kharkov:"su",berlin:"de",rhine:"de",suez:"uk"};
function m2_bn(b){return b.m2&&G.M&&m2_LOOK[G.M.id]||nOf(b);}
// the heavy concrete of the Rhine: a bunker drawn as the big ones of the Atlantic Wall, its face to the water
const m2_HV={heavy:"lmg_",casem:"lcas_"};
function m2_bk(b){return b.m2&&m2_HV[b.m2]?m2_HV[b.m2]+(m2_LOOK[G.M.id]==="uk"?"uk":"at"):b.k;}
function m2_ry(b){if(!m2_HV[b.m2])return 0;if(b.m2y==null){let bd=1e9,a=0;for(const R of G.M.rv||[])for(const p of R.p){const d=Math.hypot(p[0]-b.x,p[1]-b.y);if(d<bd){bd=d;a=Math.atan2(p[1]-b.y,p[0]-b.x);}}b.m2y=-a;}return b.m2y;}
M2_WK.heavy=M2_WK.casem=(k,snow)=>{const r=rng(17);for(const s of[-1,1])for(let j=0;j<3;j++)for(let i=0;i<4;i++)k.cham(["canvas|#9a8a62","canvas|#8c7d56"][r()*2|0],1.2,.42,.74,7.6+(j%2)*.1,.25+j*.37,s*(3.4+i*1.15),.13,0,Math.PI/2+(r()-.5)*.12);};

// ---------- the pieces made in Blender (m2bake.js), where they are at hand ----------
function m2b(k){return typeof M2B==="object"&&M2B.has(k);}
// how the bare earth of a gun position looks on this ground
const m2_TINT={desert:"#fff2cc",m2_crimea:"#f2ecd2",ld_sicily_iwo:"#8f8a80",jungle:"#cfd0b4",rubble:"#e6e0d6",snow:"#d8d4cc"};
// barricades: wrecks, furniture and paving stones set end to end along each line; a road stays open
function m2_barr(L){const Z=[["b_tram",10.4],["b_truck",7],["b_stone",5.9],["b_house",6.2],["b_car",6.2],["b_rubble",6.4]],O={},r=rng(5);let last=-1,ln=0;
  for(const d of L){const P=d.p,C=[0];for(let i=1;i<P.length;i++)C.push(C[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const at=s=>{let i=1;while(i<P.length-1&&C[i]<s)i++;const t=(s-C[i-1])/((C[i]-C[i-1])||1);return[P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t,Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0])];};
    for(let s=0;s<C[C.length-1]-2;){let q;do q=r()*Z.length|0;while(q===last||q===0&&ln<4);const l=Z[q][1],m=at(s+l/2),e0=at(s+1),e1=at(Math.min(C[C.length-1],s+l-1));if([m,e0,e1].some(p=>!(tflag(p[0],p[1])&1)||onLane(p[0],p[1]))){s+=2;continue;}(O[Z[q][0]]=O[Z[q][0]]||[]).push([m[0],m[1],m[2]+(r()<.5?Math.PI:0)+(r()-.5)*.12,.97+r()*.1]);s+=l*.96;last=q;ln=q?ln+1:0;}}
  for(const k in O)M2B.many(k,O[k]);}
// every work of a fortress in its own earth and sandbags
function m2_posts(snow){const T=m2_TINT[G.M.th]||"",A=[],R=[];for(const b of G.blds)if(b.m2&&!m2_HV[b.m2]&&!(typeof m2_nm==="function"&&m2_nm(b))/* the bunkers of Normandy have earthworks of their own */){const r=BL[b.k].r,s=Math.max(.82,(r+(r<3.6?1.3:1.7))/5.9),face=b.s[0]==="p"?0:Math.PI,y=G.ld?-(G.ld.ry[b.id]||0):face;(b.m2==="fox"?A:R).push([b.x,b.y,y+(b.m2==="tank"?Math.PI:0),s]);}
  M2B.many("ring",R,{tint:T,snow});M2B.many("arc",A,{tint:T,snow});}
