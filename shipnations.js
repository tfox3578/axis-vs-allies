// National looks of the four regular warship classes: 24 variants (us uk su de jp it x battleship cruiser destroyer carrier). // nation look
// Load after ships.js and shipspecials.js (it uses the special ships' paint and building helpers). shipObj(nation,"battleship") picks "us|battleship" and so on through sn_var.
// GAME DATA STAYS: every variant keeps her class's length, beam, turret, gun and anti-aircraft mount places (NV.mounts), flight deck, lifts, crane and scout (SEA.cr).
// Only bow and stern shape, upperworks, bridge, funnels, masts, boats, deck material and paint differ. The light AA mounts are placed in the same order as on the class model.
// Original low to mid poly work from general knowledge of each navy's design habits; no copied assets. Everything here starts with sn_.
// Source: _n/*.js, joined with cat _n/*.js > shipnations.js
const sn_ON=typeof sp_kit==="function"&&typeof sh_BLD!=="undefined";
const sn_var=(n,name)=>sn_ON&&sh_BLD[n+"|"+name]?n+"|"+name:name;
const sn_mixc=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return"#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("");};
// extra paints: soot stained funnel tops per nation (nSt), grime and rust streak colours, worn boot topping, national camouflage shades
if(sn_ON){for(const n in sh_NAT)sh_NAT[n].nSt=sn_mixc(sh_NAT[n].sup,"#26272a",.5);
  Object.assign(sh_PAL,{nGrm:["#4a4038",0],nRst:["#6a4a34",0],nSalt:["#b9bcb8",0],nUsH:["#8b949c",1],nUsO:["#5f7183",1],nItG:["#7d8a8f",1],nJpL:["#6a3f2a",4],nSuW:["#8a7a5e",2],nDeD:["#50575b",1],nUkG:["#8a9aa0",1],nUkW:["#93876f",2],nCvS:["#4f5459",3],nLino:["#643c29",4]});}
function sn_def(n,cls,paint,fn){const name=n+"|"+cls;sh_BLD[name]=()=>{const o=sp_P;sp_P={id:name,map:paint.map||{},at:paint.bands?sp_bandAt(paint.bands,paint.hy||7):null,paint};try{const d=fn(n);d.cls=cls;d.nat=n;return d;}finally{sp_P=o;}};SHIP[name]=(st,o={})=>sh_def(name,o.lod);}
// gun mount of a variant (built under her paint): the class's own gunhouse, or S = another house with the same barrels and muzzle distance
const sn_mount=(t,S)=>{const id="sn|"+sp_P.id+"|"+t+"|"+sh_LOD;return sh_GUN[id]||(sh_GUN[id]=S?sh_gunhouse(S):sh_GUN[t]());};
const sn_tur=(k,P,H,T,key,nm,x,yb,z,ytop,yaw,o={})=>{const sec=o.sec?1:0;if(!o.nb)k.turn("sup",[x,yb,z],"y",[[-.2,o.R||T.ring*1.085],[ytop-yb,o.R||T.ring*1.085],[ytop-yb,0]],sh_LOD?10:sec?14:26);
  P.push({name:(sec?"sec":"turret")+nm,type:sec?"sec":"turret",key,k:T.k,g:T.g,at:[x,+(ytop+(o.sk??.45)).toFixed(3),z],yaw,trun:T.trun,muz:T.muz,el:o.el??(sec?.12:.045),arc:o.arc??(sec?1.4:2.5)});};
// stack of oval sections [[x,y,length,width,z],...] (funnels and trunks that lean or curve): joined pair by pair, so the whole need not be convex
function sn_stack(k,key,S,n=20,p=2.6){n=sh_LOD?Math.max(8,n>>1):n;const E=s=>sup(s[0]-s[2]/2,s[0]+s[2]/2,s[3]/2,p,n).map(q=>[q[0],q[1]+(s[4]||0)]);for(let i=0;i<S.length-1;i++)k.loft(typeof key==="function"?key(i):key,[[E(S[i]),S[i][1]],[E(S[i+1]),S[i+1][1]]]);}
// funnel: base centre x,y,z; l long, w wide, h high. o.rk rake aft over the height, o.cv extra bend aft (grows with the square of the height), o.top [length, width] factors at the top,
// o.cap share of the height that is the dark top, o.capk its colour, o.cowl 1 = flared cap with a rim, 2 = raked "clinker screen" cap, o.pipes steam pipes [[fx,fz,r]], o.soot 0 = none, o.base casing height
function sn_fun(k,x,y,z,l,w,h,o={}){const rk=o.rk||0,cv=o.cv||0,cap=o.cap??.1,T=o.top||[1,1],dx=f=>-rk*f-cv*f*f,capk=o.capk||"black";
  const sec=(f,g=1,dyy=0)=>[x+dx(f),y+h*f+dyy,l*g*sh_lerp(1,T[0],f),w*g*sh_lerp(1,T[1],f),z];
  if(o.base){const b=o.base;sn_stack(k,"sup",[[x,y-b,l*1.24,w*1.24,z],[x,y,l*1.12,w*1.12,z]],18,3);}
  const F=sh_LOD?[0,.5,1-cap]:[0,.06,.3,.55,.78,1-cap],S=F.map(f=>sec(f));
  sn_stack(k,i=>!sh_LOD&&o.soot!==0&&i>=S.length-2?"nSt":"sup",S);if(!sh_LOD)sn_stack(k,"sup",[sec(0,1.06),sec(.06,1.06)]);
  if(o.cowl===1)sn_stack(k,capk,[sec(1-cap,1.02),sec(1-cap*.45,1.1),sec(1-cap*.3,1.1),sec(1,.98)]);else if(o.cowl===2)sn_stack(k,capk,[sec(1-cap,1.03),[x+dx(1)-l*.05,y+h,l*1.0,w*1.03,z],[x+dx(1)-l*.16,y+h+h*.035,l*.74,w*.86,z]]);else sn_stack(k,capk,[sec(1-cap,1.03),sec(1,1.03)]);
  const tp=o.cowl===2?[x+dx(1)-l*.16,y+h+h*.035+.02,l*.7,w*.8,z]:sec(1,.93,.02);k.face("black",sup(tp[0]-tp[2]/2,tp[0]+tp[2]/2,tp[3]/2,2.6,sh_LOD?8:16).map(q=>V3(q[0],tp[1],q[1]+z)),V3(0,1,0));
  if(sh_LOD)return;if(o.ring!==0)sn_stack(k,"sup",[sec(.55,1.025),sec(.58,1.025)]);
  for(const[fx,fz,r]of o.pipes||[[.56,.3,.16],[.56,-.3,.16],[-.56,0,.2]]){const L=[0.02,.35,.7,.99].map(f=>[x+fx*l*sh_lerp(1,T[0],f)+dx(f),y+h*f,z+fz*w*sh_lerp(1,T[1],f)]);for(let i=0;i<3;i++)k.bar("sup",L[i],L[i+1],r,r,5);k.bar("black",L[3],[L[3][0],L[3][1]+h*.035,L[3][2]],r*1.25,r*1.25,5);}
  if(o.cowl!==2)for(let i=-2;i<=2;i++){const q=Math.sqrt(1-i*i*.12);k.rod("metal",[x+dx(1)+i*l*T[0]*.16,y+h+.05,z-w*T[1]*.42*q],[x+dx(1)+i*l*T[0]*.16,y+h+.05,z+w*T[1]*.42*q],.05);}
  if(o.siren!==0){const sx=x+l*.5+dx(.7)+.5;k.box("deckP",1.6,.08,1.2,sx,y+h*.7,z);for(const e of[-.3,.3])k.bar("brass",[sx+.2,y+h*.7,z+e],[sx+.2,y+h*.7+.6,z+e],.09,.12,6);}}
// elliptic platform with a taper below and a splinter wall
const sn_plat=(k,cx,cz,rx,rz,y,h=1.05,un=.5,n=16)=>sp_plat(k,sh_ell(cx,cz,rx,rz,n),y,h,un);
// open bridge wings on both sides: from x0 to x1, inner z0 to outer z1, at height y, with a strut below to yb
const sn_wings=(k,x0,x1,z0,z1,y,yb)=>{for(const e of[1,-1]){const wg=[[x0,z0*e],[x1,z0*e],[x1-.6,z1*e],[x0+.6,z1*e]];k.loft("sup",[[wg,y-.22],[wg,y]]);k.face("deckP",wg.map(p=>V3(p[0],y+.012,p[1])),V3(0,1,0));k.wall("sup",wg,y,y+1.15,{skip:i=>i===0});if(!sh_LOD&&yb!=null)k.bar("sup",[(x0+x1)/2,y-.2,(z1-.5)*e],[(x0+x1)/2,yb,z0*e],.11,.11,5);}};
// rangefinder cupola with a dome (German foretop, some Italian and Soviet towers)
const sn_dome=(k,x,y,z,r,w,ry=0)=>{k.director(x,y,z,{r,h:r*.95,w,box:0,ry});k.ball("sup",r*.96,x,y+r*.9,z,1,.62,1,true,sh_LOD?6:10);};
// wear decals laid on the hull plating (drawn with the marks): rust under the hawse pipes, grime below the scuppers, salt at the bow. L: scupper x list
function sn_wear(m,H,o={}){const hl=H.L/2,st=(x,y0,y1,w,key,e,off=.05)=>{const N=3,R=[];for(let i=0;i<=N;i++){const y=sh_lerp(y0,y1,i/N),xc=sp_cl(x,-hl+.6,hl-.4),F=H.frame(xc,Math.min(y,H.dy(xc)-.05),e);if(!isFinite(F.p.x+F.p.z+F.n.x))return;R.push([F.p.addScaledVector(F.n,off),F.t,F.n,w*(1-.75*i/N)]);}
    for(let i=0;i<N;i++){const a=R[i],b=R[i+1];m.face(key,[a[0].clone().addScaledVector(a[1],-a[3]/2),a[0].clone().addScaledVector(a[1],a[3]/2),b[0].clone().addScaledVector(b[1],b[3]/2),b[0].clone().addScaledVector(b[1],-b[3]/2)],a[2]);}};
  for(const e of[1,-1]){if(o.xa!=null){const y=H.dy(o.xa)-(o.drop||3)-.7;st(o.xa,y,.5,.75,"nGrm",e);st(o.xa+.12,y,1.6,.34,"nRst",e,.065);}
    let i=0;for(let x=-hl*.86;x<hl*.8;x+=o.sp||13){const j=(i++*7+(e>0?0:3))%5,x2=x+j*.9,top=H.dy(x2)-.35;st(x2,top,top-(1.8+j*.55),.2+.05*j,j%2?"nGrm":"nRst",e,.05);}
    for(const x of o.out||[]){st(x,2.2,.5,.5,"nRst",e);}}}
// extra sailors for the close view: [x, deck y, z, facing, pose 0 standing, 1 looking through glasses]. One instanced mesh per ship, shown with the gun crews (navalfx.js nvfx_aaPose)
function sn_manGeo(n,pose){const id="snman"+n+pose;if(NFX.geo[id])return NFX.geo[id];const C=NFX_CREW[n]||NFX_CREW.us,k=new Kit(STYLE[n]||STYLE.us),sk="#c08e6c";
  both(s=>k.box(C[2],.16,.82,.15,0,.41,.1*s));k.box(C[1],.22,.6,.4,0,1.1,0);k.box(sk,.17,.2,.17,.02,1.52,0);k.ball(C[0],.14,.02,1.6,0,1.05,.8,1.05,true,6);if(C[3])k.limb(C[0],V3(.02,1.6,0),V3(.02,1.62,0),.21,.2,7);
  if(pose)both(s=>{k.limb(C[1],V3(.02,1.34,.23*s),V3(.2,1.2,.2*s),.055,.05,4);k.limb(C[1],V3(.2,1.2,.2*s),V3(.2,1.5,.07*s),.05,.045,4);});else both(s=>k.limb(C[1],V3(0,1.36,.24*s),V3(.04,.86,.25*s),.055,.05,4));if(pose)k.box("#2b2d2c",.14,.07,.16,.27,1.53,0);
  const g=k.build(40);g.deleteAttribute("aX");return NFX.geo[id]=g;}
function sn_fit(G,d,n,o){if(!d.life||!d.life.length||d.lod||typeof NFX==="undefined"||typeof nvfx_manGeo!=="function")return;const U=G.userData,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),one=new THREE.Vector3(1,1,1),L=d.life.slice(0,25);U.life=[0,1].map(pose=>{const A=L.filter(p=>(p[4]||0)===pose);if(!A.length)return null;const m=new THREE.InstancedMesh(sn_manGeo(n,pose),NFX.mat.crew||(NFX.mat.crew=new THREE.MeshLambertMaterial({vertexColors:true})),A.length);
    A.forEach((p,j)=>{E.set(0,p[3]||0,0);Q.setFromEuler(E);M.compose(new THREE.Vector3(p[0],p[1],p[2]),Q,one);m.setMatrixAt(j,M);});m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;m.visible=!!o.crew;m.name="life"+pose;U.body.add(m);return m;}).filter(Boolean);}
// camouflage band sets. Admiralty disruptive: slanted patches, different on the two sides; Italian dazzle: long splinters; Baltic stripes come from sp_BALT
const sn_ADM=(hl,o={})=>{const f=hl/100,B=(k,a,b,c,d,q)=>[k,a*f,b*f,c*f,d*f,q];return[B("xUkD",62,101,74,101,{sup:1,e:1}),B("xUkL",36,50,46,58,{e:1}),B("xUkD",6,24,-6,14,{sup:1,e:1}),B("xUkB",-26,-8,-14,-2,{e:1}),B("xUkD",-66,-36,-54,-42,{sup:1,e:1}),B("xUkL",-101,-78,-101,-68,{e:1}),
  B("xUkD",44,78,58,84,{sup:1,e:-1}),B("xUkB",80,101,88,101,{e:-1}),B("xUkL",12,30,22,40,{e:-1}),B("xUkD",-30,-4,-16,2,{sup:1,e:-1}),B("xUkL",-58,-40,-50,-28,{e:-1}),B("xUkD",-101,-70,-101,-80,{sup:1,e:-1})];};
const sn_DAZ=(hl)=>{const f=hl/100,B=(k,a,b,c,d,q)=>[k,a*f,b*f,c*f,d*f,q];return[B("xItD",70,101,56,90,{sup:1}),B("xItW",52,62,40,50,{}),B("xItD",10,40,26,34,{sup:1}),B("xItW",-12,2,-2,22,{}),B("xItD",-52,-14,-40,-30,{sup:1}),B("xItW",-70,-58,-62,-44,{}),B("xItD",-101,-78,-101,-66,{sup:1})];};
// marks of a variant: camouflage decals and wear
const sn_marks=(H,W,extra)=>{const pt=sp_P.paint;return n=>{const m=extra?extra(n):new sh_Kit();if(pt.bands)sp_bandDecal(m,H,pt.bands,pt.hy||7);sn_wear(m,H,W||{});return m;};};
// sailors standing about on a weather deck: n of them between x0 and x1 near z
const sn_men=(L,H,x0,x1,z,n,o={})=>{for(let i=0;i<n;i++){const x=sh_lerp(x0,x1,n>1?i/(n-1):.5)+((i*37)%7-3)*.12,zz=z+((i*53)%5-2)*.22;L.push([x,(o.y??H.dy(x))+.1,zz,o.ry??(i*2.4)%6.28,o.pose||0]);}};
// ---------- BATTLESHIPS ----------
// The class: 232 m, three triple turrets (two forward, one aft), four twin dual purpose mounts a side, catapults and crane on the fantail. Levels: D0 upper deck 6.4, then 9.2, 11.9, 14.6, 17.3, 20; foretop 27.6.
const sn_BBD={D0:6.4,D1:9.2,D2:11.9,D3:14.6,D4:17.3,D5:20,TOP:27.6};
// what each navy puts on top: sup(k,P,H,life) builds bridge, tower, funnels, masts and boats above the 02 deck and returns the flag place; hull = changes to the hull form
const sn_BB={
 // United States: tower bridge with fire control top, two funnels, pole masts, Measure 22 (the class paint), deck blue wood
 us:{paint:{map:{deckW:"x20B",deckP:"x20S"}},hull:{},sup(k,P,H,life){const{D0,D1,D2,D3,D4,D5,TOP}=sn_BBD;
   sp_cyl(k,27.2,0,D2,D2+3.9,2.7,2.5,18);k.band("black",sh_ell(27.2,0,2.7,2.7,18),D2+2.7,D2+2.95,{off:.03,w:.9,gap:.2});
   sp_house(k,12.5,25,5.4,D2,D3,3,0,{ov:.35});sp_house(k,13,25.5,4.5,D3,D4,3.4,0,{glass:11,ov:.5});sp_house(k,12.5,22.5,3.7,D4,D5,3,1.2,{glass:9,ov:.45,gy:1.45});sn_wings(k,15.5,21,4.4,8.6,D3,D2+.3);
   const t0=sh_rr(12.8,20,3.1,2.4,1.2,4),t1=sh_rr(13.2,19,2.5,2,1,4);k.loft("sup",[[t0,D5],[t1,TOP]]);k.band("glass",t0,D5+1.3,D5+1.9,{i0:0,i1:9,w:.8});
   sn_plat(k,16.2,0,5.2,4.6,23.3);sn_plat(k,17.2,0,5.6,3.9,TOP);k.director(15.4,TOP,0,{r:2,h:2.5,w:8.6,radar:"mat"});
   for(const e of[1,-1]){k.searchlight(15,23.35,3.6*e,e>0?-1:1,.6);k.director(10,D4+.1,5.2*e,{r:1.25,h:1.7,w:4.4,radar:"dish"});sp_cyl(k,10,5.2*e,D2,D4+.1,1.5,1.3,10);}
   sh_mast(k,12.4,TOP,0,42,{r:.3,yards:[[36.5,9],[39,5]],pole:3});if(!sh_LOD){sn_plat(k,12.9,0,1.6,1.6,33,0,.4,8);k.radar(13,33,0,"mat",5.4,3.2);k.radar(12.4,41.9,0,"dish");}
   // two funnels, the fore one close behind the tower
   sn_fun(k,3,D2+1.2,0,7.8,5.4,11.6,{rk:1.1,base:1.2,cap:.09});sn_fun(k,-12,D2+1.2,0,7.2,5,10.6,{rk:1.1,base:1.2,cap:.09});
   if(!sh_LOD){sn_plat(k,-4.5,0,2.2,3.4,D2+5,1,.3,10);for(const e of[1,-1])k.searchlight(-4.5,D2+5.02,2.1*e,e>0?-1.57:1.57,.6);k.bar("sup",[-4.5,D2+4.6,0],[-4.5,D2,0],.5,.6,6);}
   for(const e of[1,-1]){k.boat(-6.5,D0+.9,11.6*e,10.5,{cover:1});k.crane(-17.5,D1+.1,7*e,{h:4.6,l:9.5,el:.55,ry:e>0?-1.15:1.15});k.boat(18,D1+.75,7.1*e,7,{cover:e>0,motor:e<0});}
   sp_house(k,-33.5,-24.5,3.5,D2,D2+3,2,2,{wall:1,ov:.6});sp_cyl(k,-29,0,D2+3,D2+6.2,2.2,1.9,12);k.director(-29,D2+6.2,0,{r:1.9,h:2.3,w:7.6,ry:Math.PI,radar:"mat"});
   for(const e of[1,-1])k.director(-22,D2+.1,4*e,{r:1.2,h:1.7,w:4.2,ry:Math.PI,radar:"dish"});
   sh_mast(k,-20.5,D2,0,38.5,{r:.34,yards:[[31,8]],pole:3});if(!sh_LOD){sn_plat(k,-20.2,0,1.5,1.5,29,0,.4,8);k.radar(-20.2,34.5,0,"dish");k.rod("sup",[-20.5,29.5,0],[-25,31,0],.07);}
   sn_men(life,H,17,20,7.6,2,{y:D3,ry:-1.57,pose:1});sn_men(life,H,17,20,-7.6,2,{y:D3,ry:1.57,pose:1});sn_men(life,H,-9,-4,9.8,3);sn_men(life,H,-9,-4,-9.8,2);
   return{flag:[-24.8,30.9,0],rig:[[12.4,44.5],[-20.5,41]]};}},
 // Britain: slab sided bridge block, tripod masts, two upright funnels with the boat deck between, Admiralty disruptive paint, teak decks
 uk:{paint:{map:{hullA:"xUkM",hullB:"xUkM",hullC:"xUkM",sup:"xUkL",gun:"xUkL",ttop:"xUkM",deckW:"xTeak"},hy:6.6,bands:sn_ADM(116)},hull:{o:{rb:3.4,rp:1,flare:1.6,rs:3.2,zones:[[-1e9,"deckW"]]}},sup(k,P,H,life){const{D0,D1,D2,D3,D4,D5,TOP}=sn_BBD,Y1=22.6;
   const b0=oct(12.6,27.4,5.9,1.4),b1=oct(13.2,26.4,5.1,1.2);k.house("sup",b0,D2,D4,{top:"deckP",ov:.3});k.house("sup",b1,D4,Y1,{top:"deckP",ov:.6});
   for(const[y,ol]of[[D2+1.5,b0],[D2+4,b0],[D4+1.3,b1],[D4+3.7,b1]])k.band("glass",ol,y,y+.65,{keep:y>D4+2,i0:1,i1:4,w:.9,gap:.16});if(!sh_LOD)for(const e of[1,-1]){k.ports(15,24,D2+2.8,5.9*e,e,3);k.ports(15,24,D4+2.6,5.1*e,e,3);}
   k.wall("sup",sh_off(b1,.6),Y1+.1,Y1+1.2);sn_wings(k,18,23.5,5,8.4,D4,D2+.4);sn_wings(k,19,23,5,7.4,Y1-2.6,D4+.3);
   const b2=oct(18,24,3.5,1);k.house("sup",b2,Y1,TOP,{top:"deckP",ov:.45});k.band("glass",b2,Y1+1.4,Y1+2.05,{keep:1,i0:1,i1:4,w:.8});k.wall("sup",sh_off(b2,.45),TOP+.1,TOP+1.15);
   sp_cyl(k,15,0,Y1,Y1+3.4,2.1,2,12);k.director(15,Y1+3.4,0,{r:2,h:2.4,w:8.4,radar:"mat"});for(const e of[1,-1]){sp_cyl(k,14.6,4.3*e,D4,Y1+1.6,1.3,1.2,8);k.director(14.6,Y1+1.6,4.3*e,{r:1.2,h:1.7,w:4,radar:"dish"});k.searchlight(25,Y1+.12,3.4*e,e>0?-.6:.6,.55);}
   sh_mast(k,10.6,D2,0,41,{r:.36,sx:3.4,sz:2.6,join:.72,yards:[[35,10],[38,5]],top:.6,pole:3});k.radar(10.6,40.9,0,"dish");
   sn_fun(k,1.5,D2+1.3,0,6.8,5.8,12,{rk:.3,base:1.3,cap:.06});sn_fun(k,-18.5,D2+1.3,0,6.8,5.8,11.6,{rk:.3,base:1.3,cap:.06});
   // boat deck between the funnels with a derrick on the mainmast
   k.boat(-6,D2+.8,1.9,9.5,{cover:1});k.boat(-6.5,D2+.8,-1.9,9.5,{motor:1});k.boat(-11.5,D2+.8,0,7,{cover:1});for(const e of[1,-1]){k.boat(-8,D0+.9,11.6*e,10,{cover:e<0});k.crane(-13.5,D1+.1,7.4*e,{h:5.6,l:11,el:.7,ry:e>0?-1.3:1.3});}
   sp_house(k,-34,-27.5,3.3,D2,D2+2.6,2,2,{wall:1,ov:.5});sp_cyl(k,-30.6,0,D2+2.6,D2+4.4,1.9,1.8,10);k.director(-30.6,D2+4.4,0,{r:1.8,h:2.2,w:7,ry:Math.PI,radar:"mat"});
   sh_mast(k,-24.5,D2,0,37,{r:.34,sx:-3,sz:2.4,join:.68,yards:[[31,8]],top:.62,pole:3.5});if(!sh_LOD)k.rod("sup",[-24.5,29.5,0],[-29,31,0],.07);
   sn_men(life,H,19,22.5,7,2,{y:D4,ry:-1.57,pose:1});sn_men(life,H,19,22.5,-7,2,{y:D4,ry:1.57,pose:1});sn_men(life,H,19,23,2,2,{y:Y1,ry:0,pose:1});sn_men(life,H,-9,-3,4.2,3,{y:D2});
   return{flag:[-28.8,30.9,0],rig:[[10.6,44],[-24.5,40.5]]};}},
 // USSR: older and simpler: tubular tower mast with ring platforms, tall thin funnels, the fore one bent aft, pole mainmast with a boat derrick, icebreaker bow, plain grey, wood decks
 su:{paint:{map:{deckW:"nSuW"}},hull:{bow:1.9,o:{rb:13,rp:.78,flare:1.5,rs:2.6,bulge:.6,zones:[[-1e9,"deckW"]]}},sup(k,P,H,life){const{D0,D1,D2,D3,D4,D5,TOP}=sn_BBD;
   sp_cyl(k,27.2,0,D2,D2+3.6,2.7,2.6,16);k.band("black",sh_ell(27.2,0,2.7,2.7,16),D2+2.5,D2+2.75,{off:.03,w:.9,gap:.2});sp_house(k,12,25,4.8,D2,D3,2.4,0,{glass:9,ov:.4,wall:1});
   sp_cyl(k,16.5,0,D3,TOP,2.7,2.15,16);if(!sh_LOD)for(const y of[16.4,20,23.6])k.band("black",sh_ell(16.5,0,2.6,2.6,16),y,y+.3,{off:.05,w:.5,gap:.3,i0:14,i1:19});
   sn_plat(k,17.2,0,5,4.5,18.3,1.05,.7);sn_plat(k,17,0,4.5,4.1,22,1.05,.7);sn_plat(k,17,0,3.7,3.4,25,1.05,.6);sn_plat(k,18.4,0,4.5,3.8,TOP,1.05,.6);k.director(16.4,TOP,0,{r:1.9,h:2.2,w:7.6,box:0});
   for(const e of[1,-1]){k.searchlight(15.4,22.05,3.2*e,e>0?-1.4:1.4,.6);k.searchlight(18.5,18.35,3.6*e,e>0?-.8:.8,.6);}
   sh_mast(k,14.3,TOP,0,39.5,{r:.26,yards:[[35.5,8],[37.5,4]],pole:3});
   // the fore funnel leans back away from the tower, the after one stands straight
   sn_fun(k,6,D2+1,0,6.4,5,13.4,{rk:.8,cv:4.2,base:1,cap:.07,top:[.92,.94]});sn_fun(k,-14,D2+1,0,6,4.8,11.4,{rk:.8,base:1,cap:.07});
   sh_mast(k,-21.5,D2,0,37.5,{r:.34,yards:[[31,8]],top:.55,pole:3});k.lattice([-21,D2+4.5,0],[-9.5,D2+11,0],.7);if(!sh_LOD){k.rod("steel",[-21.5,30.5,0],[-9.5,D2+11,0],.03);k.rod("sup",[-21.5,29.5,0],[-26,31,0],.07);}
   k.boat(-6,D2+.8,2,9,{cover:1});k.boat(-6,D2+.8,-2,9,{cover:1});for(const e of[1,-1]){k.boat(-8,D0+.9,11.6*e,10.5);if(!sh_LOD)for(const x of[-11.5,-4.5])k.pipe("sup",[[x,D0,13.4*e],[x,D0+3.6,13.4*e],[x,D0+4.2,12.2*e]],.12,5);}
   sp_house(k,-34,-26,3.4,D2,D2+2.6,2,2,{wall:1,ov:.5});sp_cyl(k,-30,0,D2+2.6,D2+5,1.9,1.8,10);k.director(-30,D2+5,0,{r:1.8,h:2.1,w:7,ry:Math.PI,box:0});
   // a row of old casemate ports along the shelter deck
   if(!sh_LOD)for(const e of[1,-1])for(const x of[-30,-22,-10,6,16])k.box("black",2.2,1,.08,x,D0+1.5,8.24*e);
   sn_men(life,H,18,24,4.2,2,{y:D3,ry:-1.2,pose:1});sn_men(life,H,18,24,-4.2,2,{y:D3,ry:1.2,pose:1});sn_men(life,H,-9,-3,4.4,3,{y:D2});sn_men(life,H,16,19,3.6,1,{y:22,pose:1,ry:-1.57});
   return{flag:[-25.8,30.9,0],rig:[[14.3,42],[-21.5,40]]};}},
 // Germany: Atlantic bow, tower foremast with the rangefinder dome, one big capped funnel, hangar and cranes amidships, Baltic stripes
 de:{paint:{map:{hullA:"xDeL",hullB:"xDeL",hullC:"xDeL"},hy:6.6,bands:[["xDk",-120,-88,-120,-93],["xDk",90,122,95,122],["xWh",87.6,90,92.6,95],...sp_BALT([36,-6,-48]).map(b=>b.slice(0,5))]},hull:{bow:1.3,o:{rb:11.5,rp:2.1,flare:2.4,rs:2.6,zones:[[-1e9,"deckW"]]}},sup(k,P,H,life){const{D0,D1,D2,D3,D4,D5,TOP}=sn_BBD;
   sp_cyl(k,27.2,0,D2,D2+4.2,2.8,2.6,18);k.band("black",sh_ell(27.2,0,2.8,2.8,18),D2+2.9,D2+3.15,{off:.03,w:.9,gap:.2});k.director(27.2,D2+4.2,0,{r:1.8,h:2,w:6.8,box:0});
   sp_house(k,13.5,24.5,5.2,D2,D3,3,0,{glass:11});sp_house(k,14,23.6,4.4,D3,D4,3.4,0,{glass:11,wall:1,ov:.5});sn_wings(k,16,21,4.2,8.4,D3,D2+.3);
   const m0=sh_rr(13.2,20,2.9,2.4,1.5,4),m1=sh_rr(14,19.4,2.3,2,1.2,4);k.loft("sup",[[m0,D4],[m1,TOP]]);sn_plat(k,16.8,0,4.6,4.2,21.2);sn_plat(k,16.6,0,5.2,4.5,24.4);sn_plat(k,18,0,5,4.2,TOP,1.05,.6);
   sp_cyl(k,16.4,0,TOP,TOP+1.5,2.7,2.7,14);k.band("glass",sh_ell(16.4,0,2.7,2.7,14),TOP+.6,TOP+1.2,{off:.05,w:.8});sn_dome(k,16.4,TOP+1.5,0,2.5,10.6);
   sh_mast(k,13.4,TOP+2,0,39.5,{r:.22,yards:[[36,6]],pole:2});for(const e of[1,-1]){k.searchlight(18,21.25,3.7*e,e>0?-1.1:1.1,.7);sp_cyl(k,10.5,6*e,D2,D2+3.4,1.5,1.35,10);sn_dome(k,10.5,D2+3.4,6*e,1.4,0);}
   sn_fun(k,-1.5,D2+1.6,0,10.8,6.8,11.8,{rk:.7,base:1.6,capk:"steel",cap:.13,cowl:1});if(!sh_LOD){sn_plat(k,5.2,0,2,3.6,D2+7,1,.3,10);k.searchlight(5.4,D2+7.02,0,0,.7);for(const e of[1,-1])k.searchlight(-1.5,D2+7.4,3.6*e,e>0?-1.57:1.57,.6),k.box("sup",2.6,.2,1.6,-1.5,D2+7.3,3.9*e);}
   // hangar behind the funnel with the mainmast on it, the big cranes at the sides
   sp_house(k,-22,-10.5,4.4,D2,D2+3.2,0,0,{ov:.3,ports:0});if(!sh_LOD)k.box("dark",.08,2.6,6.4,-22.05,D2+1.5,0);sh_mast(k,-13,D2+3.2,0,37.5,{r:.34,sx:-2.4,sz:2,join:.6,yards:[[31,7]],top:.45,pole:3});if(!sh_LOD)k.rod("sup",[-13,30,0],[-17.5,31.6,0],.07);
   for(const e of[1,-1]){k.crane(-15.5,D1+.1,7.2*e,{h:6,l:12.5,el:.62,ry:e>0?-1.9:1.9});k.boat(-7,D0+.9,11.6*e,10.5,{cover:1});k.boat(-27,D1+.8,6.6*e*.0+e*2,8,{motor:e>0,cover:e<0});}
   sp_house(k,-34,-26.5,3.3,D2,D2+2.4,2,2,{wall:1,ov:.5,ports:0});sp_cyl(k,-30,0,D2+2.4,D2+3.8,2.2,2,12);sn_dome(k,-30,D2+3.8,0,2.2,9.6,Math.PI);
   sn_men(life,H,17,20,7.4,2,{y:D3,ry:-1.57,pose:1});sn_men(life,H,17,20,-7.4,2,{y:D3,ry:1.57,pose:1});sn_men(life,H,-9,-3,9.6,3);sn_men(life,H,-12,-6,-9.6,2);
   return{flag:[-17.2,31.5,0],rig:[[13.4,41.5],[-13,40.5]]};}},
 // Japan: pagoda foremast, one raked trunked funnel, heavy raked tripod mainmast, Kure grey, hinoki wood decks
 jp:{paint:{map:{hullA:"xKu",hullB:"xKu",hullC:"xKu",sup:"xKu",gun:"xKu",ttop:"xKu",deckW:"xHin",deckP:"xKuD"}},hull:{bow:1,o:{rb:12.5,rp:1.6,flare:2.7,rs:5.2,zones:[[-1e9,"deckP"],[-104,"deckW"],[84,"deckP"]]}},sup(k,P,H,life){const{D0,D1,D2,D3,D4,D5,TOP}=sn_BBD;
   sp_cyl(k,27.2,0,D2,D2+3.4,2.6,2.5,16);k.band("black",sh_ell(27.2,0,2.6,2.6,16),D2+2.4,D2+2.65,{off:.03,w:.9,gap:.2});
   // the pagoda: a tapering core with storeys and platforms of uneven size piled on it, and the old tripod legs showing behind
   k.loft("sup",[[sh_rr(12.6,21.5,3.3,2.6,1.6,4),D2],[sh_rr(14,19.6,2.1,1.8,1,4),TOP]]);
   sp_house(k,12,26,5.2,D2,D3,2.6,0,{glass:9,ov:.4});sp_house(k,13,25,4.3,D3,D4,3,0,{glass:11,ov:.7});sn_plat(k,18.2,0,7.2,5.4,D4,1.05,.6);
   sp_house(k,14,23.4,3.5,D4,19.5,2.6,.8,{glass:9,ov:.3,ports:0});sn_plat(k,18.6,0,5.7,4.7,19.5,1.05,.6);sp_house(k,14.4,22,2.9,19.5,21.7,2.2,.8,{ov:.3,ports:0});sn_plat(k,17.4,0,5.3,5.2,21.7,1.05,.6);
   sp_house(k,14.8,21.2,2.6,21.7,23.9,2,.8,{glass:9,ov:.3,ports:0,gy:1.2});sn_plat(k,18,0,4.7,4.3,23.9,1.05,.6);sp_house(k,15,20.6,2.3,23.9,25.7,1.8,.8,{ov:.3,ports:0});sn_plat(k,17.2,0,3.9,4.6,25.7,1.05,.5);sn_plat(k,18.3,0,4.7,3.8,TOP,1.05,.6);
   k.director(16.2,TOP,0,{r:2,h:2.4,w:10,box:0});sh_mast(k,14.2,TOP+2,0,38.5,{r:.2,yards:[[35.5,6]],pole:2});
   for(const e of[1,-1]){k.bar("sup",[8.6,D2,3.4*e],[14.6,24.5,1.6*e],.5,.4,sh_LOD?4:7);k.searchlight(21.5,D4+.05,4.4*e,e>0?-.8:.8,.65);k.director(17.4,21.75,4*e,{r:1.1,h:1.5,w:3.6,box:0});k.searchlight(13.5,19.55,3.6*e,e>0?-2:2,.55);}
   sn_fun(k,-2,D2+1.4,0,10.6,6.2,11.8,{rk:3,base:1.4,cap:.1,top:[.82,.92],cowl:2});
   if(!sh_LOD)for(const e of[1,-1]){sn_plat(k,-10.5,3.4*e,1.9,1.7,D2+6.4,1,.3,8);k.searchlight(-10.5,D2+6.42,3.4*e,e>0?-1.57:1.57,.6);k.lattice([-10.5,D2,3.4*e],[-10.5,D2+6.1,3.4*e],1.4);sn_plat(k,6,3.2*e,1.8,1.6,D2+6,1,.3,8);k.searchlight(6,D2+6.02,3.2*e,e>0?-1.2:1.2,.6);k.lattice([6,D2,3.2*e],[6,D2+5.7,3.2*e],1.3);}
   for(const e of[1,-1]){k.boat(-7,D0+.9,11.6*e,10.5,{cover:1});k.boat(-18,D0+.9,11.4*e*.0+e*10.9,8,{motor:1});k.crane(-22,D1+.1,7*e,{h:4.4,l:9,el:.6,ry:e>0?-1.2:1.2});}
   sp_house(k,-34,-25,3.5,D2,D2+2.8,2,2,{ov:.5,glass:0});sn_plat(k,-29.5,0,4.4,4,D2+2.8,1.05,.5);sp_cyl(k,-29.5,0,D2+2.8,D2+5.4,2,1.8,12);sn_plat(k,-29.5,0,3.2,3,D2+5.4,1.05,.5);k.director(-29.5,D2+5.4,0,{r:1.7,h:2.1,w:8,ry:Math.PI,box:0});
   sh_mast(k,-21.5,D2,0,38,{r:.4,sx:-3.6,sz:2.5,join:.7,yards:[[31,8]],top:.6,pole:3.5});if(!sh_LOD)k.rod("sup",[-21.5,29.5,0],[-26,31,0],.07);
   sn_men(life,H,17,21,6.4,2,{y:D4,ry:-1.3,pose:1});sn_men(life,H,17,21,-6.4,2,{y:D4,ry:1.3,pose:1});sn_men(life,H,18,21,3.6,2,{y:19.5,pose:1,ry:-1});sn_men(life,H,-9,-4,9.6,3);
   return{flag:[-25.8,30.9,0],rig:[[14.2,40.5],[-21.5,41.5]]};}},
 // Italy: cone of drums for a tower, two capped funnels standing apart, light pole mainmast, raked bow, dazzle paint and the red and white forecastle
 it:{paint:{map:{hullA:"xItL",hullB:"xItL",hullC:"xItL",sup:"xItL",gun:"xItL",ttop:"xItL"},hy:6.6,bands:sn_DAZ(116)},hull:{bow:.6,o:{rb:13,rp:1.12,flare:2.1,rs:6.2,zones:[[-1e9,"deckP"],[-100,"deckW"],[73,"deckP"]]}},sup(k,P,H,life){const{D0,D1,D2,D3,D4,D5,TOP}=sn_BBD;
   sp_cyl(k,27,0,D2,D2+3.6,2.6,2.5,16);k.band("black",sh_ell(27,0,2.6,2.6,16),D2+2.5,D2+2.75,{off:.03,w:.9,gap:.2});
   const cx=18.2,R=[[5.7,5.3,D2,15.3],[4.7,4.4,15.3,18.7],[3.9,3.6,18.7,22],[3.1,2.9,22,25],[2.4,2.3,25,TOP]];R.forEach(([r0,r1,y0,y1],i)=>{sp_cyl(k,cx,0,y0,y1,r0,r1,sh_LOD?10:20);if(i<4)sn_plat(k,cx+(i===1?.8:.3),0,r1+(i===1?2.6:1.5),r1+(i===1?1.9:1.4),y1,i%2?1.05:0,.45,18);if(i>0&&i<4)k.band("glass",sh_ell(cx,0,r0,r0,20),y0+1.3,y0+1.9,{off:.06,w:.8,i0:15,i1:26,keep:i===1});});
   sn_plat(k,cx+.6,0,4.4,3.8,TOP,1.05,.5);k.director(cx-1.4,TOP,0,{r:1.8,h:1.9,w:8,box:0});k.director(cx-1.4,TOP+1.9,0,{r:1.3,h:1.5,w:5.6,box:0,ry:.5});sh_mast(k,cx-3.2,TOP,0,38,{r:.2,yards:[[35,6]],pole:2});
   sn_wings(k,16.5,21.5,4.6,8.2,15.3,D2+.3);for(const e of[1,-1]){k.searchlight(21,18.75,4.4*e,e>0?-.7:.7,.6);sp_cyl(k,11,5.4*e,D2,D2+3,1.4,1.3,10);k.director(11,D2+3,5.4*e,{r:1.25,h:1.7,w:4.2,box:0});}
   sn_fun(k,4.5,D2+1.3,0,7.4,5.6,11.2,{rk:.5,base:1.3,cap:.14,cowl:1});sn_fun(k,-12.5,D2+1.3,0,7.4,5.6,10.8,{rk:.5,base:1.3,cap:.14,cowl:1});
   k.boat(-4,D2+.8,1.9,8.5,{cover:1});k.boat(-4,D2+.8,-1.9,8.5,{motor:1});for(const e of[1,-1]){k.boat(-7,D0+.9,11.6*e,10.5,{cover:e>0});k.crane(-20,D1+.1,7*e,{h:4.6,l:9.5,el:.6,ry:e>0?-1.2:1.2});}
   sp_cyl(k,-29,0,D2,D2+5.2,2.7,2.3,14);sn_plat(k,-29,0,3.9,3.7,D2+2.8,1.05,.4);sn_plat(k,-29,0,3.3,3.1,D2+5.2,1.05,.4);k.director(-29,D2+5.2,0,{r:1.7,h:2,w:7,ry:Math.PI,box:0});
   sh_mast(k,-21.5,D2,0,36.5,{r:.26,sx:-2.4,sz:1.6,join:.55,yards:[[30.5,7]],pole:3});if(!sh_LOD)k.rod("sup",[-21.5,29,0],[-26,30.5,0],.07);
   sn_men(life,H,17.5,20.5,7.2,2,{y:15.3,ry:-1.57,pose:1});sn_men(life,H,17.5,20.5,-7.2,2,{y:15.3,ry:1.57,pose:1});sn_men(life,H,-6,-2,4.4,2,{y:D2});sn_men(life,H,-9,-4,9.6,3);
   return{flag:[-25.8,30.4,0],rig:[[15,40],[-21.5,39.5]]};}}};
function sn_bb(n){const k=sp_kit(),P=[],life=[],L=232,B=32.6,hl=L/2,S=sn_BB[n],hp=S.hull||{},{D0,D1,D2}=sn_BBD;
  const sh0=s=>6.4+(s>.5?4.4*Math.pow((s-.5)/.5,2.3):1.0*Math.pow((.5-s)/.5,2)),dy0=x=>sh0((x+hl)/L),sheer=hp.bow?s=>sh0(s)+(s>.9?hp.bow*Math.pow((s-.9)/.1,2):0):sh0;
  const H=sh_hull(k,{L,B,D:2.6,sheer,plan:sh_plan(.57,.34,2.1,2.3,.52,.05),wl:sh_plan(.52,.37,2.0,2.4,.2,.035,1.35),rb:9.5,rs:4.5,band:6.15,band1:2.5,round:1,bulge:.35,zones:[[-1e9,"deckP"],[-96,"deckW"],[73,"deckP"]],...(hp.o||{})});
  H.ports(-104,104,x=>H.dy(x)-1.7,3.4);H.ports(44,100,x=>H.dy(x)-4.1,4);sh_foc(k,H,{xa:101,xc:91,xb:78,drop:3});sh_stern(k,H);
  for(const e of[1,-1]){k.rail(H.edge(74,114.5,e,3.4));k.rail(H.edge(-114.5,-66,e,3.4));for(const x of[60,30,-40,-64])k.bitt(x,H.dy(x)+.1,(H.dz(x)-1)*e);}
  // the light guns on the foretop come first, as on the class model
  for(const e of[1,-1])k.aa1(21,27.62,2.6*e,e>0?-1.2:1.2);
  const T=sn_mount("main16");for(const[nm,x,bh,yaw]of[["A",55,1.4,0],["B",38.5,4.6,0],["Y",-57,1.4,Math.PI]])sn_tur(k,P,H,T,"main16",nm,x,H.dy(x),0,dy0(x)+bh,yaw,{R:5.75});
  // shelter decks common to all
  const o1=sh_rr(-40,30,8.2,7,6,5),o2=sh_rr(-39.6,27.5,6.2,8,4,5);k.house("sup",o1,D0-.3,D1,{top:"deckP",ov:.3});k.house("sup",o2,D1,D2,{top:"deckP",ov:.3});
  for(const e of[1,-1]){k.ports(-30,22,D0+1.6,8.2*e,e,3);k.ports(-30,22,D1+1.5,6.2*e,e,3);for(const x of[-24,-6,14])k.door(x,D0+.15,8.2*e,e);for(const x of[-20,4])k.door(x,D1+.15,6.2*e,e);}
  k.railOl(o1,D1+.12,{sp:3.4});
  const R=S.sup(k,P,H,life);
  // secondary battery
  const S5=sn_mount("dp5");let si=0;for(const e of[1,-1])for(const[x,hi]of[[21.5,1],[10.5,0],[-17,0],[-28,1]]){const z=(hi?10.3:12.5)*e,y=hi?D1+.7:D0+1.5,yd=H.dy(x);k.turn("sup",[x,yd,z],"y",[[-.1,2.45],[y-yd-.3,2.45],[y-yd-.3,0]],sh_LOD?8:16);if(hi&&!sh_LOD)k.box("sup",3.2,.25,2.4,x,D1-.02,(z-1.9*e));
    P.push({name:"sec"+(++si),type:"sec",key:"dp5",k:S5.k,g:S5.g,at:[x,y,z],yaw:e>0?-Math.PI/2:Math.PI/2,trun:S5.trun,muz:S5.muz,el:.12,arc:1.4});}
  // medium and light AA exactly where the class has them
  for(const e of[1,-1]){const sd=e>0?-1.57:1.57;sh_aaTub(k,32.5,dy0(32.5),11*e,sd*.75);k.turn("sup",[1.8,D0,11.2*e],"y",[[0,2.1],[D1-D0+.25,2.6]],sh_LOD?6:12);sh_aaTub(k,1.8,D1+.25,11.2*e,sd);sh_aaTub(k,-42,dy0(-42),10.6*e,sd*1.2);sh_aaTub(k,-105,dy0(-105)+.05,4.4*e,sd*1.7,4,2.4);
    sh_aaTub(k,-37.2,D2+.12,e*3.6,sd*1.5,2,1.9);
    sh_aaRow(k,H,62,71,e,4);sh_aaRow(k,H,-64,-74,e,4);sh_aaRow(k,H,84,89,e,3);sh_aaRow(k,H,-84,-92,e,3,null);sh_aaRow(k,H,-1,-13,e,4,D2+.12,()=>5.4*e);sh_aaRow(k,H,23,26,e,2,D1+.12,()=>e*6.2);}
  // fantail: catapults, crane, floatplane
  for(const e of[1,-1])k.catapult(-97.5,H.dy(-97.5),e>0?10.3:-9.3,19,e>0?-.35:-.12);sh_boom(k,P,-111.5,H.dy(-111.5),0,{h:5.5,l:17,el:.62,st:0});sh_scout(P,-101.7,H.dy(-102)+1.72,8.76,-.35);
  if(!sh_LOD){for(const[x,z]of[[66,0],[-70,0],[-71,6],[-71,-6],[47,7],[47,-7]])k.locker(x,H.dy(x)+.1,z,1.8,.45,1.8);for(const[x,z]of[[64,5],[64,-5],[-68,5],[-68,-5],[-46,6],[-46,-6],[30,7],[30,-7.2]])k.vent(x,H.dy(x),z,1.3,.36);
    for(const e of[1,-1]){k.reel(70,H.dy(70)+.1,7.5*e);k.reel(-76,H.dy(-76)+.1,8*e);k.ladder([29.5,D0+.1,5.5*e],[27,D1+.1,5.5*e]);k.ladder([-41.5,D0+.1,3*e],[-39.4,D1+.1,3*e]);k.ladder([11.5,D1+.1,5.2*e],[9.5,D2+.1,5.2*e]);k.raft(24,D0+1.6,8.42*e,{rx:e*1.5});k.raft(-33,D0+1.6,8.42*e,{rx:e*1.5});k.raft(-10,D1+1.4,6.42*e,{rx:e*1.5});k.raft(5,D1+1.4,6.42*e,{rx:e*1.5});}
    for(const[a,b]of[[R.rig[0],[110,H.dy(110)+.3]],[R.rig[1],[-113,H.dy(-113)+4]]])k.rod("steel",[a[0],a[1],0],[b[0],b[1],0],.02);k.rod("steel",[R.rig[0][0],R.rig[0][1]-3,0],[R.rig[1][0],R.rig[1][1]-3,0],.02);}
  sn_men(life,H,84,92,3.6,3);sn_men(life,H,-88,-80,-5,2);sn_men(life,H,-100,-94,2,2);
  return{len:L,beam:B,draught:9.5,height:44,hull:k,parts:P,life,flag:{at:R.flag,w:5.5},stripe:[74,115],emblem:{x:-83.5,z:0,r:8.5,y:H.dy(-83.5)+.06},marks:sn_marks(H,{xa:101,drop:3,out:[-20,22]})};}
// ---------- CRUISERS ----------
// The class: 186 m, four triple turrets, cross-deck catapult amidships with the crane to starboard, two twin dual purpose mounts a side, triple torpedo tubes. Levels: upper deck 5, then 7.5, 10, 12.5, 14.9.
const sn_CAD={D0:5,D1:7.5,D2:10,D3:12.5,D4:14.9};
// the lower bridge every variant has: two storeys whose roof (12.5) carries the forward light guns. hw half width, x0/x1 ends, o.oct: flat faced block
const sn_caBr=(k,x0,x1,hw,o={})=>{const{D1,D2,D3}=sn_CAD,a=o.oct?oct(x0,x1,hw,o.oct):sh_rr(x0,x1,hw,o.lf??3.6,0,4),b=o.oct?oct(x0+.4,x1-.8,hw-.4,o.oct):sh_rr(x0+.5,x1-1,hw-.5,o.lf?o.lf-.4:3.2,0,5);k.house("sup",a,D1,D2,{top:"deckP",ov:.35});k.house("sup",b,D2,D3,{top:"deckP",ov:.5});
  if(o.oct){k.band("glass",a,D1+1.4,D1+2,{i0:1,i1:4,w:.85});k.band("glass",b,D2+1.4,D2+2.05,{keep:1,i0:1,i1:4,w:.8,gap:.14});}else k.band("glass",b,D2+1.4,D2+2.05,{keep:1,i0:0,i1:11,w:.8,gap:.14});
  k.wall("sup",sh_off(b,.5),D3+.1,D3+1.15,o.oct?{skip:i=>i===6}:{skip:i=>i>10});if(!sh_LOD)for(const e of[1,-1])k.ports(x0+2,x1-5,D1+1.4,hw*e,e,2.6);sn_wings(k,x0+(o.wx||3.5),x0+(o.wx||3.5)+4.5,hw-.6,hw+2.9,D2,D1+.2);return b;};
const sn_CA={
 // United States: compact tower bridge, two raked funnels with the hangar round the after one, pole masts with radar, Measure 21 navy blue all over
 us:{paint:{map:{hullA:"x5N",hullB:"x5N",hullC:"x5N",sup:"x5N",gun:"x5N",ttop:"x5N",deckC:"x20B",deckP:"x20S"}},hull:{o:{rs:1.6,flare:2.2}},sup(k,P,H,life){const{D0,D1,D2,D3,D4}=sn_CAD;
   sn_caBr(k,24,39,4.3);const b3=sh_rr(24.8,32.2,2.9,2.4,1,4);k.house("sup",b3,D3,17.4,{top:"deckP",ov:.5});k.band("glass",b3,D3+1.3,D3+1.9,{i0:0,i1:9,w:.75,keep:1});k.band("glass",b3,D3+3.6,D3+4.2,{i0:0,i1:9,w:.75});k.wall("sup",sh_off(b3,.5),17.5,18.55);
   k.director(29.3,17.5,0,{r:1.5,h:2.1,w:6.4,radar:"mat"});sp_cyl(k,36.3,0,D3,D3+1.5,1.1,1.1,10);k.director(36.3,D3+1.5,0,{r:1.05,h:1.5,w:3.6,radar:"dish"});for(const e of[1,-1])k.searchlight(27,D3+.12,e*3.3,e>0?-1.2:1.2,.5);
   sh_mast(k,24.6,D3,0,32.5,{r:.28,yards:[[27.5,7.5],[29.8,4]],pole:2.6});if(!sh_LOD){sn_plat(k,25,0,1.4,1.4,24.5,0,.35,8);k.radar(25,24.5,0,"mat",4.6,2.6);k.radar(24.6,32.3,0,"dish");}
   sp_house(k,8.5,20.5,3.3,D1,D2,2,2,{ov:.25});sn_fun(k,14.2,D2,0,6.6,4.2,9.8,{rk:1.5,cap:.09});
   sp_house(k,-25.5,-9.5,4.5,D1,D2+.7,0,0,{ov:.25,ports:0});if(!sh_LOD)for(const e of[1,-1])k.box("dark",.08,2.4,3.2,-9.45,D1+1.4,2.2*e);sn_fun(k,-17,D2+.7,0,6.4,4.2,9,{rk:1.5,cap:.09});
   sp_house(k,-41.5,-31,3.2,D1,D2+.8,2,2,{wall:1,ov:.5});k.director(-36,D2+.9,0,{r:1.4,h:2,w:5.8,ry:Math.PI,radar:"mat"});
   sh_mast(k,-28.5,D2+.7,0,29,{r:.28,yards:[[24,6.5]],pole:2.6});if(!sh_LOD){k.radar(-28.5,28.8,0,"dish");k.rod("sup",[-28.5,22,0],[-32.5,23.4,0],.06);}
   for(const e of[1,-1]){k.boat(-13.5,D0+.8,7.3*e,8.5,{cover:e>0,motor:e<0});k.raft(14,D1+1.3,3.52*e,{rx:e*1.5,l:2.4,w:1.3});}
   sn_men(life,H,28,31,6,2,{y:D2,ry:-1.57,pose:1});sn_men(life,H,28,31,-6,2,{y:D2,ry:1.57,pose:1});sn_men(life,H,-15,-11,6,2);
   return{flag:[-32.3,23.3,0],rig:[[24.6,35],[-28.5,31.5]]};}},
 // Britain: square bridge block, two upright funnels, box hangars abreast the fore funnel, tripod masts, Admiralty disruptive paint
 uk:{paint:{map:{hullA:"xUkM",hullB:"xUkM",hullC:"xUkM",sup:"xUkL",gun:"xUkL",ttop:"xUkM",deckC:"xTeak"},hy:5.2,bands:sn_ADM(93)},hull:{o:{rb:4.6,rp:1.05,flare:1.7,rs:1.2}},sup(k,P,H,life){const{D0,D1,D2,D3,D4}=sn_CAD;
   sn_caBr(k,23.6,38.6,4.5,{oct:1.1,wx:1.6});const b3=oct(24.6,32.6,3.4,.9);k.house("sup",b3,D3,D4+.8,{top:"deckP",ov:.45});k.band("glass",b3,D3+1.5,D3+2.15,{keep:1,i0:1,i1:4,w:.8});k.wall("sup",sh_off(b3,.45),D4+.9,D4+1.95);
   sp_cyl(k,27.2,0,D4+.8,D4+2.4,1.6,1.5,10);k.director(27.2,D4+2.4,0,{r:1.5,h:2,w:6.2,radar:"mat"});sp_cyl(k,36.3,0,D3,D3+1.5,1.1,1.1,10);k.director(36.3,D3+1.5,0,{r:1.05,h:1.5,w:3.6,radar:"dish"});
   sh_mast(k,22.6,D1,0,32,{r:.28,sx:2.8,sz:2,join:.7,yards:[[27.5,8],[29.8,4]],top:.62,pole:2.6});
   // hangars: one each side of the fore funnel, doors facing aft on to the catapult deck
   sp_house(k,8.8,21.6,4.9,D1,D2+1.2,0,0,{ov:.25,ports:0});if(!sh_LOD)for(const e of[1,-1]){k.box("dark",.08,2.9,3.4,8.74,D1+1.6,2.9*e);k.searchlight(11,D2+1.32,3.6*e,e>0?-1.57:1.57,.5);}sn_fun(k,15,D2+1.2,0,6,4.4,9.4,{rk:.2,cap:.06});
   sp_house(k,-22.5,-10.5,3.3,D1,D2,2,2,{ov:.25});sn_fun(k,-16.5,D2,0,6,4.4,10.4,{rk:.2,cap:.06});
   sh_mast(k,-27.5,D1,0,29,{r:.28,sx:-2.6,sz:1.9,join:.68,yards:[[24,6.5]],top:.6,pole:2.6});if(!sh_LOD)k.rod("sup",[-27.5,22,0],[-31.5,23.4,0],.06);
   sp_house(k,-41.5,-32,3.2,D1,D2+.6,2,2,{wall:1,ov:.5});sp_cyl(k,-36.6,0,D2+.6,D2+1.9,1.5,1.4,10);k.director(-36.6,D2+1.9,0,{r:1.4,h:2,w:5.8,ry:Math.PI,radar:"mat"});
   for(const e of[1,-1]){k.boat(-14,D0+.8,7.3*e,8.5,{cover:e>0,motor:e<0});k.boat(-24.5,D1+.75,e*1.7+.0,6.5,{cover:1});}
   sn_men(life,H,26,29,6.3,2,{y:D2,ry:-1.57,pose:1});sn_men(life,H,26,29,-6.3,2,{y:D2,ry:1.57,pose:1});sn_men(life,H,-16,-12,6,2);
   return{flag:[-31.3,23.3,0],rig:[[22.6,34.5],[-27.5,31.5]]};}},
 // USSR: tubular tower foremast on four legs, two raked capped funnels far apart, pole mainmast, strong raked bow, plain grey, wood deck
 su:{paint:{map:{deckC:"nSuW"}},hull:{bow:1.7,o:{rb:10.5,rp:.85,flare:2.3,rs:2.4}},sup(k,P,H,life){const{D0,D1,D2,D3,D4}=sn_CAD;
   sn_caBr(k,24,39,4.2);sp_house(k,24.6,32,2.8,D3,D4,2.2,1,{glass:9,ov:.4,ports:0,gy:1.25});
   sp_cyl(k,28.2,0,D4,21.4,1.9,1.5,12);sn_plat(k,28.6,0,3.5,3.2,17.4,1.05,.5,12);sn_plat(k,28.4,0,3,2.8,21.4,1.05,.5,12);sn_dome(k,28.2,21.4,0,1.6,6.4);
   for(const e of[1,-1])for(const x of[25.2,31.2])k.bar("sup",[x,D2,3.5*e],[28.2+(x-28.2)*.25,20.6,.9*e],.26,.2,sh_LOD?4:6);
   sp_cyl(k,36.3,0,D3,D3+1.5,1.1,1.1,10);k.director(36.3,D3+1.5,0,{r:1.05,h:1.5,w:3.6,box:0});sh_mast(k,27,23.4,0,31,{r:.18,yards:[[28.5,6]],pole:2});for(const e of[1,-1])k.searchlight(28.6,17.45,2.4*e,e>0?-1.3:1.3,.5);
   sp_house(k,8.5,20.5,3.3,D1,D2,2,2,{ov:.25});sn_fun(k,13.6,D2,0,7,4.4,9.2,{rk:2.3,cap:.1,cowl:2});sp_house(k,-25.5,-11,3.3,D1,D2,2,2,{ov:.25});sn_fun(k,-17,D2,0,6.6,4.2,8.6,{rk:2.2,cap:.1,cowl:2});
   sh_mast(k,-28.5,D1,0,28.5,{r:.3,yards:[[24,6.5]],top:.6,pole:2.6});k.lattice([-28,D1+4,0],[-19,D1+11.5,0],.55);if(!sh_LOD){k.rod("steel",[-28.5,25,0],[-19,D1+11.5,0],.025);k.rod("sup",[-28.5,22,0],[-32.5,23.4,0],.06);}
   sp_house(k,-41.5,-31,3.2,D1,D2+.6,2,2,{wall:1,ov:.5});k.director(-36,D2+.7,0,{r:1.4,h:2,w:5.8,ry:Math.PI,box:0});
   for(const e of[1,-1]){k.boat(-13.5,D0+.8,7.3*e,8.5,{cover:1});}
   sn_men(life,H,28,31,6,2,{y:D2,ry:-1.57,pose:1});sn_men(life,H,28,31,-6,2,{y:D2,ry:1.57,pose:1});sn_men(life,H,-15,-11,6,2);
   return{flag:[-32.3,23.3,0],rig:[[27,33],[-28.5,31]]};}},
 // Germany: Atlantic bow, tower mast with the rangefinder dome, one big capped funnel with the mainmast on its after side, hangar aft of the catapult, Baltic stripes
 de:{paint:{map:{hullA:"xDeL",hullB:"xDeL",hullC:"xDeL"},hy:5.2,bands:[["xDk",-97,-70,-97,-74],["xDk",72,98,76,98],["xWh",70,72,74,76],...sp_BALT([30,-8,-42],4,3.6)]},hull:{bow:1.2,o:{rb:9.6,rp:2.1,flare:2.5,rs:1.4}},sup(k,P,H,life){const{D0,D1,D2,D3,D4}=sn_CAD;
   sn_caBr(k,24,39,4.3);const m0=sh_rr(25,31.6,2.7,2.2,1.3,4),m1=sh_rr(25.8,30.6,1.9,1.6,1,4);k.loft("sup",[[m0,D3],[m1,20.4]]);k.band("glass",m0,D3+1.3,D3+1.9,{i0:0,i1:9,w:.75,keep:1});
   sn_plat(k,28.6,0,4,3.6,15.6,1.05,.5,14);sn_plat(k,28.4,0,3.5,3.2,18,1.05,.5,14);sn_plat(k,28.6,0,3.3,3,20.4,0,.5,14);sp_cyl(k,28.2,0,20.4,21.6,2,2,12);k.band("glass",sh_ell(28.2,0,2,2,12),20.8,21.3,{off:.05,w:.7});sn_dome(k,28.2,21.6,0,1.8,7.2);
   sh_mast(k,26.2,23.4,0,31,{r:.16,yards:[[28.4,5]],pole:2});sp_cyl(k,36.3,0,D3,D3+1.5,1.1,1.1,10);sn_dome(k,36.3,D3+1.5,0,1.05,3.6);for(const e of[1,-1])k.searchlight(29.4,15.65,2.9*e,e>0?-1.2:1.2,.55);
   sp_house(k,7.5,21.5,3.5,D1,D2,2.2,2.2,{ov:.25});sn_fun(k,14.4,D2+1.2,0,9.2,5.2,9.6,{rk:.8,base:1.2,capk:"steel",cap:.13,cowl:1});if(!sh_LOD){sn_plat(k,19.6,0,1.6,2.6,D2+6,1,.3,8);k.searchlight(19.8,D2+6.02,0,0,.55);}
   sh_mast(k,8.6,D2,0,29.5,{r:.26,sx:-2,sz:1.5,join:.62,yards:[[24.5,6]],top:.55,pole:2.6});if(!sh_LOD)k.rod("sup",[8.6,23,0],[4.6,24.4,0],.06);
   sp_house(k,-25,-11.5,4.3,D1,D2+1.1,0,0,{ov:.25,ports:0});if(!sh_LOD)k.box("dark",.08,2.8,5.6,-11.44,D1+1.6,0);for(const e of[1,-1]){sp_cyl(k,-21,3*e,D2+1.1,D2+2.6,1.1,1,8);sn_dome(k,-21,D2+2.6,3*e,1,0);}
   sp_house(k,-41.5,-31,3.2,D1,D2+.6,2,2,{wall:1,ov:.5,ports:0});sp_cyl(k,-36,0,D2+.6,D2+1.8,1.6,1.5,10);sn_dome(k,-36,D2+1.8,0,1.5,6.4,Math.PI);
   for(const e of[1,-1])k.boat(-14,D0+.8,7.3*e,8.5,{cover:e>0,motor:e<0});
   sn_men(life,H,28,31,6,2,{y:D2,ry:-1.57,pose:1});sn_men(life,H,28,31,-6,2,{y:D2,ry:1.57,pose:1});sn_men(life,H,-16,-12,6,2);
   return{flag:[4.4,24.3,0],rig:[[26.2,33],[8.6,32]]};}},
 // Japan: tall castle bridge, big trunked funnel raked hard aft with a small upright one behind, raked tripod mainmast, undulating deck line, brown linoleum, Kure grey
 jp:{paint:{map:{hullA:"xKu",hullB:"xKu",hullC:"xKu",sup:"xKu",gun:"xKu",ttop:"xKu",deckC:"nLino",deckP:"xKuD"}},hull:{bow:1.9,wave:1,o:{rb:11,rp:1.7,flare:2.8,rs:4.2}},sup(k,P,H,life){const{D0,D1,D2,D3,D4}=sn_CAD;
   sn_caBr(k,22.5,39.5,4.5,{lf:4});sp_house(k,23.2,33.6,3.8,D3,D4+.3,3,.8,{glass:11,ov:.35,ports:0});sp_house(k,23.8,32,3.2,D4+.3,17.7,2.6,.8,{glass:9,ov:.6,ports:0,gy:1.2});sp_house(k,24.4,30.4,2.5,17.7,19.9,2,.8,{glass:9,ov:.35,ports:0,gy:1.1});
   sn_plat(k,27.6,0,3.9,3.3,19.9,1.05,.4,14);k.director(27.2,19.9,0,{r:1.5,h:2,w:7,box:0});sh_mast(k,22.4,D2,0,31,{r:.24,sx:2.2,sz:1.6,join:.75,yards:[[27,6],[29,3.4]],pole:2});
   sp_cyl(k,36.3,0,D3,D3+1.5,1.1,1.1,10);k.director(36.3,D3+1.5,0,{r:1.05,h:1.5,w:3.6,box:0});for(const e of[1,-1]){k.searchlight(31.5,D4+.42,2.9*e,e>0?-.9:.9,.5);k.director(26,17.75,3.3*e,{r:.9,h:1.3,w:3,box:0});}
   // the trunked funnel: the fore uptake leans back into the after one
   sp_house(k,8,21,3.4,D1,D2,2,2,{ov:.25});sn_fun(k,11.4,D2,0,6.4,4.6,10,{rk:2.2,cap:.1,top:[1.12,1],cowl:2});sn_stack(k,"sup",[[17.4,D2,5.4,4,0],[15.4,D2+3,5.2,3.9,0],[12.6,D2+5.6,5,3.7,0],[10.6,D2+6.6,4.4,3.4,0]],14);
   sp_house(k,-22,-11,3,D1,D2,1.6,1.6,{ov:.25});sn_fun(k,-16,D2,0,4.6,3.4,8,{rk:.9,cap:.1,cowl:2,pipes:[[.58,0,.11],[-.58,0,.13]]});
   if(!sh_LOD)for(const e of[1,-1]){sn_plat(k,-10.6,2.6*e,1.5,1.4,D2+3.4,1,.3,8);k.searchlight(-10.6,D2+3.42,2.6*e,e>0?-1.57:1.57,.5);k.lattice([-10.6,D2,2.6*e],[-10.6,D2+3.1,2.6*e],1.1);}
   sh_mast(k,-28.5,D1,0,29,{r:.32,sx:-3.2,sz:2,join:.7,yards:[[24,6.5]],top:.6,pole:2.6});k.lattice([-28,D1+3.6,0],[-20.5,D1+10.5,0],.55);if(!sh_LOD){k.rod("steel",[-28.5,25,0],[-20.5,D1+10.5,0],.025);k.rod("sup",[-28.5,22,0],[-32.5,23.4,0],.06);}
   sp_house(k,-41.5,-31.5,3.2,D1,D2+.4,2,2,{wall:1,ov:.5});sp_cyl(k,-36.4,0,D2+.4,D2+1.6,1.4,1.3,10);k.director(-36.4,D2+1.6,0,{r:1.3,h:1.8,w:6.6,ry:Math.PI,box:0});
   for(const e of[1,-1])k.boat(-14,D0+.8,7.3*e,8.5,{cover:e>0,motor:e<0});
   sn_men(life,H,26.5,30,6.2,2,{y:D2,ry:-1.57,pose:1});sn_men(life,H,26.5,30,-6.2,2,{y:D2,ry:1.57,pose:1});sn_men(life,H,-16,-12,6,2);sn_men(life,H,26,29,2.6,1,{y:19.9,pose:1,ry:-1.57});
   return{flag:[-32.3,23.3,0],rig:[[22.4,33],[-28.5,31.5]]};}},
 // Italy: cone tower, two capped funnels standing well apart, light tripod mainmast, fine raked bow, dazzle paint and the striped forecastle
 it:{paint:{map:{hullA:"xItL",hullB:"xItL",hullC:"xItL",sup:"xItL",gun:"xItL",ttop:"xItL"},hy:5.2,bands:sn_DAZ(93)},hull:{bow:.7,o:{rb:11.5,rp:1.1,flare:2.1,rs:4.6}},sup(k,P,H,life){const{D0,D1,D2,D3,D4}=sn_CAD;
   sn_caBr(k,24,39,4.3);const cx=28.6,R=[[3.5,3.3,D3,15.4],[2.9,2.7,15.4,18],[2.3,2.2,18,20.2]];R.forEach(([r0,r1,y0,y1],i)=>{sp_cyl(k,cx,0,y0,y1,r0,r1,sh_LOD?10:16);sn_plat(k,cx+.3,0,r1+1.3,r1+1.2,y1,i===1?0:1.05,.4,14);if(i<2)k.band("glass",sh_ell(cx,0,r0,r0,16),y0+1.2,y0+1.8,{off:.06,w:.75,i0:12,i1:21,keep:i===0});});
   k.director(cx-.4,20.2,0,{r:1.4,h:1.7,w:6.6,box:0});k.director(cx-.4,21.9,0,{r:1,h:1.3,w:4.4,box:0,ry:.5});sh_mast(k,cx-2.6,20.2,0,30.5,{r:.16,yards:[[28,5]],pole:2});
   sp_cyl(k,36.3,0,D3,D3+1.5,1.1,1.1,10);k.director(36.3,D3+1.5,0,{r:1.05,h:1.5,w:3.6,box:0});for(const e of[1,-1])k.searchlight(31.6,15.45,2.6*e,e>0?-.8:.8,.5);
   sp_house(k,8.5,20.5,3.3,D1,D2,2,2,{ov:.25});sn_fun(k,14,D2,0,6.6,4.6,9.2,{rk:.9,cap:.15,cowl:1});sp_house(k,-25,-11.5,3.3,D1,D2,2,2,{ov:.25});sn_fun(k,-18,D2,0,6.6,4.6,8.8,{rk:.9,cap:.15,cowl:1});
   sh_mast(k,-28.5,D1,0,28,{r:.24,sx:-2.4,sz:1.6,join:.6,yards:[[23.5,6]],pole:2.6});if(!sh_LOD)k.rod("sup",[-28.5,21.5,0],[-32.5,22.9,0],.06);
   sp_cyl(k,-36,0,D1,D2+2.2,2.5,2.1,12);sn_plat(k,-36,0,3.4,3.2,D2+.4,1.05,.4,12);sn_plat(k,-36,0,2.9,2.7,D2+2.2,1.05,.4,12);k.director(-36,D2+2.2,0,{r:1.3,h:1.8,w:5.8,ry:Math.PI,box:0});
   for(const e of[1,-1])k.boat(-13.5,D0+.8,7.3*e,8.5,{cover:e>0,motor:e<0});
   sn_men(life,H,28,31,6,2,{y:D2,ry:-1.57,pose:1});sn_men(life,H,28,31,-6,2,{y:D2,ry:1.57,pose:1});sn_men(life,H,-15,-11,6,2);
   return{flag:[-32.3,22.8,0],rig:[[26,32.5],[-28.5,30.5]]};}}};
function sn_ca(n){const k=sp_kit(),P=[],life=[],L=186,B=19.6,hl=L/2,S=sn_CA[n],hp=S.hull||{},{D0,D1,D2,D3}=sn_CAD;
  const sh0=s=>5+(s>.48?3.5*Math.pow((s-.48)/.52,2.2):.5*Math.pow((.48-s)/.48,2)),dy0=x=>sh0((x+hl)/L),bump=(x,c,w)=>{const t=Math.abs(x-c)/w;return t<1?Math.pow(Math.cos(t*Math.PI/2),2):0;};
  const sheer=s=>{const x=-hl+L*s;return sh0(s)+(hp.bow&&s>.905?hp.bow*Math.pow((s-.905)/.095,2):0)-(hp.wave?.75*bump(x,-49.5,11.5)+.55*bump(x,-80,6.5)+.4*bump(x,53,11):0);};
  const H=sh_hull(k,{L,B,D:2.4,sheer,plan:sh_plan(.55,.36,2.05,2.3,.44,.05),wl:sh_plan(.5,.38,2,2.4,.16,.03,1.35),rb:8,rs:3.6,band:hp.wave?4.1:4.75,band1:2.1,round:1,flare:2,zones:[[-1e9,"deckP"],[-85,"deckC"],[64,"deckP"]],...(hp.o||{})});
  H.ports(-84,84,x=>H.dy(x)-1.5,4.2);H.ports(30,80,x=>H.dy(x)-3.6,4.4);sh_foc(k,H,{xa:80.5,xc:73,xb:66,drop:2.5,zc:1.6,hb:.95,as:.82});sh_stern(k,H,{h:4.2});
  for(const e of[1,-1]){k.rail(H.edge(60,91.5,e,3.3));k.rail(H.edge(-91.5,-44,e,3.3));k.rail(H.edge(-22,14,e,3.3));for(const x of[50,-46,-74.6])k.bitt(x,H.dy(x)+.1,(H.dz(x)-.9)*e);}
  for(const e of[1,-1])k.aa1(35.5,D3+.12,2.6*e,e>0?-.9:.9);
  const T=sn_mount("main6");for(const[nm,x,bh,yaw]of[["A",58.5,1.1,0],["B",48.5,3.5,0],["X",-51.5,3.5,Math.PI],["Y",-61.5,1.1,Math.PI]])sn_tur(k,P,H,T,"main6",nm,x,H.dy(x),0,dy0(x)+bh,yaw,{R:3.3});
  const o1=sh_rr(-47,42,4.9,5,3,4);k.house("sup",o1,D0-.9,D1,{top:"deckP",ov:.3});k.railOl(o1,D1+.12,{sp:3.6});for(const e of[1,-1]){k.ports(-38,36,D0+1.5,4.9*e,e,2.8);for(const x of[-30,-8,16,34])k.door(x,D0+.15,4.9*e,e);}
  // the gun deck between catapult and fore funnel
  const ah=sh_rr(-.6,7.8,3.5,1.6,1.4,3);k.house("sup",ah,D1,D2,{top:"deckP",ov:.3});
  const R=S.sup(k,P,H,life);
  k.catapult(-2.5,D1+.1,0,17.5,Math.PI/2);sh_scout(P,-2.5,D1+1.82,-1.5,Math.PI/2);sh_boom(k,P,-8.3,D1+.1,3.2,{h:4.4,l:13.6,el:.55,st:1.3});k.crane(-8.3,D1+.1,-3.2,{h:4.4,l:8.5,el:.6,ry:1.2});
  for(const e of[1,-1]){if(!sh_LOD)for(const x of[-15.8,-11.2])k.box("metal",.25,.8,2.3,x,D0+.4,7.3*e);k.tubes(3.5,D0+.05,7.2*e,3,0,7.2);}
  const S5=sn_mount("dp5");let si=0;for(const e of[1,-1])for(const x of[20,-24.5]){const z=7.35*e,y=D0+1.9,yd=H.dy(x);k.turn("sup",[x,yd,z],"y",[[-.1,2.15],[y-yd-.3,2.15],[y-yd-.3,0]],sh_LOD?8:14);P.push({name:"sec"+(++si),type:"sec",key:"dp5",k:S5.k,g:S5.g,at:[x,y,z],yaw:e>0?-Math.PI/2:Math.PI/2,trun:S5.trun,muz:S5.muz,el:.12,arc:1.4});}
  // AA where the class has it; where this hull's deck lies lower than the class deck the mount gets a low bandstand
  const stand=(x,z,r)=>{const g=dy0(x)-H.dy(x);if(g>.12)k.turn("sup",[x,H.dy(x),z],"y",[[-.1,r*.8],[g-.02,r],[g-.02,0]],sh_LOD?6:12);},rowY=(x0,x1,e,m)=>{for(let i=0;i<m;i++){const x=sh_lerp(x0,x1,m>1?i/(m-1):.5);stand(x,(H.dz(x)-1.5)*e,1.3);}};
  for(const e of[1,-1]){const sd=e>0?-1.57:1.57;sh_aaTub(k,41,D1+.12,e*2.6,sd*.5,2,1.9);sh_aaTub(k,-44.6,D1+.12,e*2.4,sd*1.5,2,1.85);stand(-33.5,7.2*e,2.3);sh_aaTub(k,-33.5,dy0(-33.5),7.2*e,sd,4,2.2);
    rowY(31,36.5,e,3);sh_aaRow(k,H,31,36.5,e,3,null);rowY(-65.6,-71.2,e,3);sn_row0(k,H,dy0,-65.6,-71.2,e,3);sn_row0(k,H,dy0,70.5,74,e,2);sh_aaRow(k,H,6,1,e,2,D2+.12,()=>e*2.6);}
  stand(-87.7,0,2.4);sh_aaTub(k,-87.7,dy0(-87.7),0,Math.PI,4,2.3);
  if(!sh_LOD){for(const[x,z]of[[54,0],[-56.5,4.5],[-56.5,-4.5],[-70.4,0]])k.locker(x,H.dy(x)+.1,z,1.5,.45,1.5);for(const[x,z]of[[52,4],[52,-4],[-67,4.5],[-67,-4.5],[44,6.3],[44,-6.3]])k.vent(x,H.dy(x),z,1.2,.3);
    for(const e of[1,-1]){k.reel(63,H.dy(63)+.1,5*e);k.reel(-74,H.dy(-74)+.1,5.5*e);k.ladder([44.2,D0+.1,3*e],[42.2,D1+.1,3*e]);k.ladder([-49.2,D0+.1,2.2*e],[-47.2,D1+.1,2.2*e]);k.ladder([23.5,D1+.1,3.4*e],[21.8,D2+.1,3.4*e]);k.raft(30,D0+1.5,5.12*e,{rx:e*1.5});k.raft(-38,D0+1.5,5.12*e,{rx:e*1.5});}
    for(const[a,b]of[[R.rig[0],[89,H.dy(89)+.3]],[R.rig[1],[-91,H.dy(-91)+3.5]]])k.rod("steel",[a[0],a[1],0],[b[0],b[1],0],.018);k.rod("steel",[R.rig[0][0],R.rig[0][1]-2.5,0],[R.rig[1][0],R.rig[1][1]-2.5,0],.018);}
  sn_men(life,H,68,74,2.4,3);sn_men(life,H,-78,-72,-3,2);sn_men(life,H,-4,0,6.5,2);
  return{len:L,beam:B,draught:6.5,height:34,hull:k,parts:P,life,flag:{at:R.flag,w:4.4},stripe:[64,93],emblem:{x:-78.1,z:0,r:6.1,y:H.dy(-78.1)+.06},marks:sn_marks(H,{xa:80.5,drop:2.5,sp:11,out:[-12,18]})};}
// a row of light guns at the deck edge at the class's deck height dy0 (which may be above this hull's own deck)
const sn_row0=(k,H,dy0,x0,x1,e,n)=>{for(let i=0;i<n;i++){const x=sh_lerp(x0,x1,n>1?i/(n-1):.5);sh_aaRow(k,H,x,x,e,1,dy0(x),()=>(H.dz(x)-1.5)*e);}};
// ---------- DESTROYERS ----------
// The class: 114.5 m, four single guns (A, B superfiring on the deckhouse, X on the after house, Y), two torpedo tube banks on the centre line. Levels: after deck 3.08, forecastle 5.5, 7.9, 10.2.
const sn_DDG={ // gunhouses with the class's barrel and muzzle distance: open backed shield, larger German shield, Japanese box house
 sh:{W:2.5,Lf:1.2,Lr:-.7,H:1.9,nb:1,sp:0,bl:5.47,r:.1,ring:1.35,tr:.6,sl:.5,ins:.28,wf:.85,cf:.5,rc:.2,skirt:.3,hatch:[],hoods:0},
 de:{W:2.9,Lf:1.3,Lr:-1.1,H:2.1,nb:1,sp:0,bl:5.35,r:.1,ring:1.45,tr:.6,sl:.4,ins:.2,wf:1.2,cf:.4,rc:.2,skirt:.3,hatch:[],hoods:0},
 jp:{W:3.3,Lf:2.1,Lr:-2.3,H:2.35,nb:1,sp:0,bl:4.57,r:.1,ring:1.6,tr:.8,sl:.5,ins:.1,wf:1.45,cf:.5,rc:.25,skirt:.3,hatch:[[-.8,0]],hoods:0}};
const sn_M32=hl=>{const f=hl/100,B=(k,a,b,c,d,q)=>[k,a*f,b*f,c*f,d*f,q];return[B("x5N",60,101,76,101,{sup:1}),B("xDk",30,46,44,62,{}),B("x5N",-8,16,6,24,{sup:1}),B("xDk",-40,-22,-30,-6,{}),B("x5N",-76,-50,-62,-44,{sup:1}),B("xDk",-101,-84,-101,-74,{})];};
// fun: funnels [x, length, width, height, options]; tub: tube banks [x, tubes]; br: bridge style; mast: 1 tripod; yM: height of the midships house; gun: gunhouse
const sn_DD={
 us:{paint:{map:{hullB:"nUsH",hullC:"nUsH",hullA:"nUsH",sup:"nUsH",gun:"nUsH"},hy:3.4,bands:sn_M32(57)},flush:1,yM:3.3,br:"us",mast:0,gun:null,fun:[[6.3,4.6,3,6.2,{rk:.35,cap:.12,cowl:1}],[-9.3,4.4,2.9,5.7,{rk:.35,cap:.12,cowl:1}]],tub:[[-1.5,5],[-19.5,5]],hull:{o:{rb:4.6,rp:1.2,rs:.6}}},
 uk:{paint:{map:{hullA:"xUkL",hullB:"xUkL",hullC:"xUkL",sup:"xUkL",gun:"xUkL",ttop:"xUkL"},hy:3.4,bands:sn_ADM(57).map(b=>[b[0]==="xUkL"?"xUkB":b[0]==="xUkD"?"nUkG":b[0],...b.slice(1)])},yM:2.3,br:"uk",mast:1,gun:"sh",fun:[[6.6,5.6,3.3,6.9,{rk:1.4,cap:.06}],[-9.3,4.3,2.7,6.3,{rk:1.3,cap:.06}]],tub:[[-1.5,4],[-19.5,4]],hull:{o:{rb:3.6,rp:1.05,flare:1.7}}},
 su:{paint:{map:{}},yM:2.3,br:"su",mast:0,gun:"sh",fun:[[4.2,7.6,3.4,7.6,{rk:2,cap:.1,cowl:2}]],tub:[[-6.5,3],[-19.5,3]],hull:{bow:1.3,o:{rb:7.4,rp:.85,flare:2.3}}},
 de:{paint:{map:{hullA:"xDeL",hullB:"xDeL",hullC:"nDeD"}},yM:2.3,br:"de",mast:0,gun:"de",fun:[[6.3,6,3.7,6.7,{rk:.5,cap:.14,capk:"steel",cowl:1}],[-9.3,5.2,3.3,5.9,{rk:.5,cap:.14,capk:"steel",cowl:1}]],tub:[[-1.5,4],[-19.5,4]],hull:{bow:.9,o:{rb:7,rp:2.1,flare:2.4}}},
 jp:{paint:{map:{hullA:"xKu",hullB:"xKu",hullC:"xKu",sup:"xKu",gun:"xKu",ttop:"xKu",deckM:"nLino",deckP:"xKuD"}},yM:2.3,br:"jp",mast:1,gun:"jp",fun:[[6.9,5.7,3.2,6.9,{rk:2.5,cap:.1,cowl:2,top:[.9,.95]}],[-9.3,4.2,2.8,5.8,{rk:2,cap:.1,cowl:2}]],tub:[[-1.5,4,1],[-19.5,4,1]],hull:{bow:1.5,o:{rb:7.6,rp:1.7,flare:2.9}}},
 it:{paint:{map:{hullA:"xItL",hullB:"xItL",hullC:"xItL",sup:"xItL",gun:"xItL",ttop:"xItL"},hy:3.4,bands:sn_DAZ(57)},yM:2.3,br:"it",mast:1,gun:"sh",fun:[[7.6,6.4,3.5,7.1,{rk:1,cap:.16,cowl:1}],[-9.3,3.7,2.5,5.7,{rk:.8,cap:.16,cowl:1}]],tub:[[-1.2,3],[-19.5,3]],hull:{bow:.6,o:{rb:7.2,rp:1.1,flare:2.1}}}};
function sn_dd(n){const k=sp_kit(),P=[],life=[],L=114.5,B=11.9,bs=.628,hl=L/2,xb=-hl+L*bs,S=sn_DD[n],hp=S.hull||{},DA=3.08,DF=5.5,D1=DF+2.4,D2=D1+2.3,YM=DA+S.yM;
  const sh0=s=>s>bs?5.5+2.3*Math.pow((s-bs)/(1-bs),2):3.05+.35*Math.pow((bs-s)/bs,2),dy0=x=>sh0((x+hl)/L);
  const sheer=S.flush?s=>{if(s>bs)return sh0(s);const x=-hl+L*s;return sh0(s)+(5.5-sh0(s))*sh_ss(-34,xb,x);}:s=>sh0(s)+(hp.bow&&s>.93?hp.bow*Math.pow((s-.93)/.07,2):0);
  const H=sh_hull(k,{L,B,D:2.2,sheer,plan:sh_plan(.5,.4,2.0,2.2,.66,.022),wl:sh_plan(.46,.42,2,2.4,.5,.02,1.3),rb:5.4,rs:1,band:2.75,band1:1.5,round:1,flare:2,breaks:S.flush?[]:[bs],boot:.45,camber:.08,zones:[[-1e9,"deckM"]],...(hp.o||{})});
  H.ports(18,52,x=>H.dy(x)-1.4,2.6,.15);H.ports(-46,10,x=>H.dy(x)-1.25,3,.15);H.ports(26,50,x=>H.dy(x)-3.3,2.8,.15);
  sh_foc(k,H,{xa:48.5,xc:43.5,xb:0,drop:2.1,zc:1.1,hatches:[],as:.62});sh_stern(k,H,{h:3.4,in:1});
  for(const e of[1,-1]){if(S.flush)k.rail(H.edge(-56.4,56.2,e,2.4,.15));else{k.rail(H.edge(xb+.6,56.2,e,2.4,.15));k.rail(H.edge(-56.4,xb-.6,e,2.4,.15));}}
  const T=sn_mount("dd5",S.gun?sn_DDG[S.gun]:null),gun=(nm,x,y,yaw)=>P.push({name:"turret"+nm,type:"turret",key:"dd5",k:T.k,g:T.g,at:[x,y,0],yaw,trun:T.trun,muz:T.muz,el:.06,arc:2.5}),gr=S.gun?1.5:1.7;
  // the two light guns abaft the bridge come first, as on the class model
  for(const e of[1,-1])k.aa1(xb+1.5,D1+.12,e*2.2,e>0?-1.4:1.4);
  k.turn("sup",[38.5,H.dy(38.5),0],"y",[[-.1,gr],[.45,gr],[.45,0]],14);gun("A",38.5,dy0(38.5)+.75,0);
  const ya=S.flush?H.dy(xb-3.5)-.2:DA-.1,h1=sh_rr(xb-3.5,33.2,2.95,2.4,0,4);k.house("sup",h1,ya,D1,{top:"deckM",ov:.25});k.railOl(sh_off(h1,.2),D1+.12,{sp:2.2,i0:0,i1:9});gun("B",30.3,D1+.42,0);
  k.wall("sup",sh_rr(xb-3.3,19.2,2.9,0,1.2,3),D1+.1,D1+1.15,{skip:i=>i===0});
  // bridge
  const br=S.br;let mastY=D1,top=D2;
  if(br==="us"){const h2=oct(19.2,27,2.75,.9);k.house("sup",h2,D1,D2,{top:"deckP",ov:.5});k.band("glass",h2,D1+1.25,D1+1.85,{keep:1,i0:1,i1:4,w:.7,gap:.14});k.wall("sup",sh_off(h2,.5),D2+.1,D2+1.2);sp_cyl(k,22,0,D2,D2+1.3,1.3,1.3,8);k.cham("sup",2.6,1.9,3,22,D2+2.25,0,.25);k.radar(22,D2+3.1,0,"mat",3.2,1.6);if(!sh_LOD)k.turn("sup",[22,D2+2.4,0],"z",[[-2.1,0],[-2.1,.22],[2.1,.22],[2.1,0]],6);}
  else if(br==="uk"||br==="de"){const h2=oct(19,27.2,2.8,br==="uk"?1.2:1.1);k.house("sup",h2,D1,D2,{top:"deckP",ov:.45});k.band("glass",h2,D1+1.3,D1+1.9,{keep:1,i0:1,i1:4,w:.7,gap:.14});k.wall("sup",sh_off(h2,.45),D2+.1,D2+1.25);
    if(br==="uk"){k.director(21.4,D2+.1,0,{r:1.1,h:1.6,w:0});sp_cyl(k,24.4,0,D2,D2+.9,.7,.7,8);k.director(24.4,D2+.9,0,{r:.7,h:1,w:3.6,box:0});}else{sp_house(k,19.6,23.6,1.9,D2,D2+2,1,.6,{ov:.3,ports:0,glass:5,gy:1.1});sn_dome(k,21.4,D2+2.1,0,1.1,4.2);}}
  else{const h2=sh_rr(19.2,27,2.75,br==="jp"?2.6:2,0,5);k.house("sup",h2,D1,D2,{top:"deckP",ov:.55});k.band("glass",h2,D1+1.25,D1+1.85,{keep:1,i0:0,i1:11,w:.7,gap:.14});
    if(br==="jp"){sp_house(k,19.4,25,2.1,D2,D2+2,1.8,.5,{ov:.35,ports:0,glass:9,gy:1.05});k.director(21.6,D2+2.1,0,{r:1,h:1.5,w:3.8,box:0});}
    else if(br==="it"){k.wall("sup",sh_off(h2,.55),D2+.1,D2+1.2);sp_cyl(k,21.6,0,D2,D2+2,1.5,1.3,10);sn_plat(k,21.6,0,2.1,2,D2+2,.9,.3,10);k.director(21.6,D2+2,0,{r:1,h:1.4,w:4,box:0});}
    else{k.wall("sup",sh_off(h2,.55),D2+.1,D2+1.2);k.director(21.3,D2+.1,0,{r:1.2,h:1.8,w:4.2,box:0});}}
  for(const e of[1,-1]){k.ports(xb,30,DF+1.4,2.95*e,e,2.6,.15);k.door(xb+2,DF+.1,2.95*e,e);if(!S.flush){k.door(xb-3.5,DA+.1,1.6*e,-1,"x");k.ladder([xb-5.6,DA+.1,4*e],[xb-3.7,DF+.1,4*e],.65);}}
  k.searchlight(18.4,D1+1.1,0,Math.PI,.42);if(!sh_LOD)k.box("sup",1.2,.1,1.4,18.3,D1+1.05,0);
  const mx=xb-1.2,mt=br==="us"?24.4:23.6;sh_mast(k,mx,D1,0,mt,S.mast?{r:.22,sx:br==="jp"?-2:2.2,sz:1.3,join:.62,yards:[[19.5,5.5],[21.3,3]],top:.6,pole:2}:{r:.24,yards:[[19.5,5.5],[21.3,3]],top:br==="us"?0:.6,pole:2});
  if(br==="us"&&!sh_LOD){sn_plat(k,mx+.3,0,1.2,1.2,19.9,0,.3,8);k.radar(mx+.3,19.9,0,"mat",3.4,2.2);}k.radar(mx,mt-.2,0,"dish");
  // midships house, funnels, tubes, boats
  const m1=sh_rr(-14,xb-3.5,2.3,0,1.6,3);k.house("sup",m1,DA-.1,YM,{top:"deckP",ov:.2});
  for(const[x,l,w,h,o]of S.fun){sn_stack(k,"sup",[[x,YM,l*1.24,w*1.3,0],[x,YM+1,l*1.08,w*1.12,0]],14,3);sn_fun(k,x,YM+1,0,l,w,h,{pipes:[[.58,0,.11],[-.58,0,.13]],...o});}
  const tb=(x,y,nt,sh)=>{k.tubes(x,y,0,nt,0,7.2);if(sh&&!sh_LOD){k.cham("sup",3.4,1.5,nt*.7+.5,x+.4,y+1.25,0,.3);}};
  S.tub.forEach(([x,nt,sh],i)=>{if(i===0)tb(x,Math.max(YM,H.dy(x))+.12,nt,sh);else{const yd=H.dy(x);k.loft("sup",[[sh_ell(x,0,1.5,1.5,10),yd-.1],[sh_ell(x,0,1.5,1.5,10),DA+1.2]]);tb(x,DA+1.2,nt,sh);}});
  for(const e of[1,-1]){k.ports(-12,8,DA+1.3,2.3*e,e,2.6,.15);if(!S.flush){k.door(2,DA+.1,2.3*e,e);k.door(-11,DA+.1,2.3*e,e);}const bx=S.fun.length>1?7.5:-2,by=Math.max(DA,H.dy(bx))+1.75;k.boat(bx,by,4.7*e,7.2,{cover:e<0});if(!sh_LOD)for(const x of[bx-2.5,bx+2.5]){k.pipe("sup",[[x,by-1.75,5.4*e],[x,by+1.55,5.4*e],[x,by+2.05,4.6*e]],.09,5);k.box("metal",.2,1.5,.2,x,by-1,4.7*e);}
    k.tub(-9.3,DA+2.42,e*3.5,1.35,1,{gap:e>0?-1.57:1.57});k.aa1(-9.3,DA+2.44,e*3.5,e>0?-1.57:1.57);if(!sh_LOD)k.bar("sup",[-9.3,DA+2.3,e*3.5],[-9.3,H.dy(-9.3),e*3.2],.12,.12,5);
    k.kgun(-35.5,DA+.1,4.3*e,e);k.kgun(-38.5,DA+.1,4.2*e,e);k.kgun(-41.5,DA+.1,4.1*e,e);sh_aaRow(k,H,-44.8,-47,e,2);sh_aaRow(k,H,16,17.5,e,1,DF);
    k.raft(-3,YM-1.1,2.52*e,{rx:e*1.5,l:2.2,w:1.2});k.raft(24,DF+1.2,3.17*e,{rx:e*1.5,l:2.2,w:1.2});}
  // after house with X gun, Y gun on the quarterdeck, twin mount, depth charges
  const h3=sh_rr(-38.5,-25.5,2.5,1.5,1.5,4);k.house("sup",h3,DA-.1,DA+2.4,{top:"deckM",ov:.3});k.railOl(sh_off(h3,.25),DA+2.52,{sp:2.2});gun("X",-34.2,DA+2.82,Math.PI);k.turn("sup",[-43,DA,0],"y",[[-.1,gr],[.45,gr],[.45,0]],14);gun("Y",-43,DA+.75,Math.PI);
  k.tub(-27.6,DA+2.5,0,1.9,1.05);k.aa4(-27.6,DA+2.55,0,Math.PI,{n:2});for(const e of[1,-1]){k.ports(-36,-28,DA+1.3,2.5*e,e,2.6,.15);k.door(-32,DA+.1,2.5*e,e);k.dcRack(-53.6,H.dy(-53.6)+.05,1.6*e);}
  sh_mast(k,-24.6,DA+2.4,0,15,{r:.16,yards:[[13,3]]});
  if(!sh_LOD){k.rod("steel",[mx,19.5,2.6],[-24.6,13,1.4],.016);k.rod("steel",[mx,19.5,-2.6],[-24.6,13,-1.4],.016);k.rod("steel",[mx,mt+2,0],[55.5,H.dy(55.5)+.3,0],.016);k.locker(45.5,H.dy(45.5)+.08,0,1.2,.4,1.2);for(const[x,z]of[[41,2.4],[41,-2.4],[12,3.6],[12,-3.6],[-23,3.8],[-23,-3.8]])k.vent(x,H.dy(x),z,1,.25);for(const e of[1,-1])k.bitt(-14,H.dy(-14)+.08,5.2*e);}
  sn_men(life,H,20,26,3.6,2,{y:D1,ry:-1.57,pose:1});sn_men(life,H,20,26,-3.6,2,{y:D1,ry:1.57,pose:1});sn_men(life,H,44,47,1.2,2);sn_men(life,H,-50,-47,-1.5,2);sn_men(life,H,4,9,-4.2,2);sn_men(life,H,-16,-13,3.6,1);
  return{len:L,beam:B,draught:4,height:26,hull:k,parts:P,life,flag:{at:[-24.5,14.8,0],w:3},stripe:[xb+18,57],emblem:{x:-51.6,z:0,r:3.8,y:DA+.06},marks:sn_marks(H,{xa:48.5,drop:2.1,sp:9})};}
// ---------- CARRIERS ----------
// The class: 246 m, flight deck 17.6 m up from x -122 to 119, two lifts on the centre line and one over the port edge, starboard island between x 5 and 45, four twin dual purpose mounts at the corners.
// Kept for the game: deck, lifts, parking, every mount. Different: bow, hangar sides (open bays, closed box or hull plated up), deck ends, deck material, island, funnel, masts, paint.
const sn_CVD={FY:17.6,HY:8.55,IZ:12.8,I1:20.2,I2:22.7,I3:25.2};
// a funnel that comes out of the ship's side below the deck edge and bends outward and down (Japan)
function sn_downfun(k,x,lh,e=1){const Z=[12,14,15.8,17,17.5],Y=[14.4,15.3,14.8,13.2,11.2],th=2.3,S=[];for(let i=0;i<5;i++){const a=Math.max(0,i-1),b=Math.min(4,i+1),tz=Z[b]-Z[a],ty=Y[b]-Y[a],l=Math.hypot(tz,ty),nz=-ty/l,ny=tz/l,h=lh*(1-.05*i);S.push([[-h,Y[i]+ny*th/2,Z[i]+nz*th/2],[h,Y[i]+ny*th/2,Z[i]+nz*th/2],[h,Y[i]-ny*th/2,Z[i]-nz*th/2],[-h,Y[i]-ny*th/2,Z[i]-nz*th/2]].map(p=>V3(p[0]+x,p[1],p[2]*e)));}
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const q=(j+1)%4,c=S[i][j].clone().add(S[i+1][q]).multiplyScalar(.5),m=S[i][0].clone().add(S[i][2]).add(S[i+1][0]).add(S[i+1][2]).multiplyScalar(.25);k.face(i===3?"nSt":"sup",[S[i][j],S[i][q],S[i+1][q],S[i+1][j]],c.sub(m));}
  k.face("black",S[4].map(p=>p.clone().add(V3(0,-.05,0))),V3(0,-1,.2*e));if(!sh_LOD){for(let i=1;i<4;i++){k.rod("sup",S[i][0],S[i][1],.1);k.rod("sup",S[i][3],S[i][2],.1);}k.bar("sup",[x,9.6,12.4*e],[x,14,16.4*e],.14,.14,5);}}
// island sponson under the island from x0 to x1
const sn_ispon=(k,x0,x1)=>{const{FY}=sn_CVD;k.loft("sup",[[[[x0+1,12.1],[x1-1,12.1],[x1-1,12.3],[x0+1,12.3]],FY-6.5],[[[x0,12.1],[x1,12.1],[x1,15.6],[x0,15.6]],FY-.7],[[[x0,12.1],[x1,12.1],[x1,15.6],[x0,15.6]],FY]]);};
const sn_CV={
 // United States: open hangar with roller doors, long island with a big funnel and a tripod with radar, deck stained blue, Measure 21
 us:{paint:{map:{hullA:"x5N",hullB:"x5N",hullC:"x5N",sup:"x5N",gun:"x5N",ttop:"x5N",deckF:"x20F",deckP:"x20S"}},hangar:"open",hull:{},glyph:"111101111001111",isl(k,P,H,life){const{FY,IZ,I1,I2,I3}=sn_CVD,mv=ol=>ol.map(p=>[p[0],p[1]+IZ]);sn_ispon(k,5,45);
   const i0=mv(sh_rr(7,43,2.6,2.4,2.4,4)),i1=mv(sh_rr(27.5,42.5,2.6,2.4,0,5)),i2=mv(sh_rr(28,42,2.5,2.3,0,5)),i3=mv(sh_rr(28.5,37,2.1,1.8,1,4));
   k.house("sup",i0,FY,I1,{top:"deckP",ov:.25});k.house("sup",i1,I1,I2,{top:"deckP",ov:.5});k.house("sup",i2,I2,I3,{top:"deckP",ov:.6});k.band("glass",i1,I1+1.3,I1+1.9,{i0:0,i1:11,w:.8});k.band("glass",i2,I2+1.3,I2+1.95,{keep:1,i0:0,i1:11,w:.8});
   k.house("sup",i3,I3,I3+2.3,{top:"deckP",ov:.5});k.wall("sup",sh_off(i3,.5),I3+2.4,I3+3.45);k.wall("sup",sh_off(i2,.6),I3+.1,I3+1.15,{skip:i=>i>3&&i<8});k.director(33,I3+2.4,IZ,{r:1.4,h:2,w:5.4,radar:"mat"});
   sn_fun(k,17,I1,IZ,11.5,4.5,11.6,{rk:1,cap:.1,pipes:[[.55,.28,.14],[.55,-.28,.14],[-.56,0,.18]]});
   sh_mast(k,26.5,I1,IZ,44,{r:.36,sx:-2.8,sz:1.5,join:.62,yards:[[39.5,9],[41.5,5]],top:.58,pole:3});k.radar(26.5,I1+(44-I1)*.58+.9,IZ,"mat",5,2.4);k.radar(26.5,43.9,IZ,"dish");k.director(9,I1+.1,IZ,{r:1.3,h:1.9,w:4.6,ry:Math.PI,radar:"dish"});
   if(!sh_LOD){k.rod("sup",[26.5,36,IZ],[22,37.6,IZ],.07);for(const x of[11,22.5])k.searchlight(x,I1+7.2,IZ-2.9,1.57,.55);k.searchlight(30.5,I3+2.42,IZ,0,.4);}
   sn_men(life,H,38,41,IZ-2.9,2,{y:I2,ry:1.57,pose:1});sn_men(life,H,30,36,IZ,2,{y:I3+2.3,ry:0,pose:1});return{flag:[21.8,37.5,IZ],mast:[26.5,47]};}},
 // Britain: hull plated right up to a steel flight deck with round-downs, closed bow, compact island with one upright funnel and a tripod, Admiralty disruptive paint
 uk:{paint:{map:{hullA:"xUkM",hullB:"xUkM",hullC:"xUkM",sup:"xUkL",gun:"xUkL",ttop:"xUkM",deckF:"nCvS"},hy:12,bands:sn_ADM(122)},hangar:"plated",closedBow:1,round:1,hull:{o:{rb:5,rp:1.1,flare:1.7}},glyph:"111010010010010",isl(k,P,H,life){const{FY,IZ,I1,I2,I3}=sn_CVD,mv=ol=>ol.map(p=>[p[0],p[1]+IZ]);sn_ispon(k,9,45);
   const i0=mv(sh_rr(11,43,2.5,2.6,2.6,4)),i1=mv(oct(29,42.6,2.6,.9)),i2=mv(oct(29.6,42.2,2.4,.8));k.house("sup",i0,FY,I1,{top:"deckP",ov:.25});k.house("sup",i1,I1,I2,{top:"deckP",ov:.5});k.band("glass",i1,I1+1.25,I1+1.9,{keep:1,i0:1,i1:4,w:.8});k.house("sup",i2,I2,I3,{top:"deckP",ov:.5});k.band("glass",i2,I2+1.1,I2+1.75,{i0:1,i1:4,w:.75});k.wall("sup",sh_off(i2,.5),I3+.1,I3+1.15);
   sp_cyl(k,33,IZ,I3,I3+1.4,1.4,1.3,10);k.director(33,I3+1.4,IZ,{r:1.3,h:1.9,w:4.4,radar:"dish"});k.director(13.5,I1+.1,IZ,{r:1.3,h:1.9,w:4.4,ry:Math.PI,radar:"dish"});
   sn_fun(k,21,I1+1,IZ,8.6,3.9,9.4,{rk:.25,cap:.07,base:1,pipes:[[.56,0,.13],[-.56,0,.15]]});
   sh_mast(k,28,I1,IZ,42,{r:.3,sx:2.4,sz:1.4,join:.62,yards:[[35,8],[37.5,4.5]],top:.6,pole:3.4});k.radar(28,41.9,IZ,"dish");if(!sh_LOD){k.rod("sup",[28,34,IZ],[23.6,35.6,IZ],.07);k.searchlight(26,I1+.12,IZ,1.5,.5);}
   sn_men(life,H,38,41,IZ-2.9,2,{y:I2,ry:1.57,pose:1});sn_men(life,H,36,40,IZ,2,{y:I3,ry:.3,pose:1});return{flag:[23.4,35.5,IZ],mast:[28,45]};}},
 // USSR (a design that was never built): plain closed hangar box, simple block island, raked funnel, pole mast, plain grey, wooden deck
 su:{paint:{map:{}},hangar:"box",hull:{bow:1.4,o:{rb:11,rp:.85,flare:2.2}},isl(k,P,H,life){const{FY,IZ,I1,I2,I3}=sn_CVD,mv=ol=>ol.map(p=>[p[0],p[1]+IZ]);sn_ispon(k,7,45);
   const i0=mv(sh_rr(9,43,2.5,2.2,2.2,4)),i1=mv(sh_rr(29,42.6,2.5,2.2,0,4)),i2=mv(sh_rr(29.6,42.2,2.3,2,0,4));k.house("sup",i0,FY,I1,{top:"deckP",ov:.25});k.house("sup",i1,I1,I2,{top:"deckP",ov:.4});k.band("glass",i1,I1+1.25,I1+1.9,{keep:1,i0:0,i1:9,w:.8});k.house("sup",i2,I2,I3,{top:"deckP",ov:.4});k.wall("sup",sh_off(i2,.4),I3+.1,I3+1.15);
   k.director(33.5,I3+.1,IZ,{r:1.4,h:2,w:5.2,box:0});sn_fun(k,19,I1,IZ,10,4.2,9.6,{rk:1.8,cap:.1,cowl:2,pipes:[[.56,0,.13],[-.56,0,.15]]});
   sh_mast(k,27.4,I1,IZ,41,{r:.3,yards:[[35,8],[37.5,4.5]],top:.6,pole:3});if(!sh_LOD)k.rod("sup",[27.4,34,IZ],[23,35.6,IZ],.07);
   sn_men(life,H,38,41,IZ-2.8,2,{y:I2,ry:1.57,pose:1});return{flag:[22.8,35.5,IZ],mast:[27.4,44]};}},
 // Germany: cruiser bow, closed hangar with rows of scuttles, long low island with a tall upright capped funnel in the middle, tower mast and rangefinder domes, grey
 de:{paint:{map:{hullA:"xDeL",hullB:"xDeL",hullC:"nDeD"}},hangar:"box",round:.5,hull:{bow:1.2,o:{rb:11,rp:2.1,flare:2.4}},isl(k,P,H,life){const{FY,IZ,I1,I2,I3}=sn_CVD,mv=ol=>ol.map(p=>[p[0],p[1]+IZ]);sn_ispon(k,5,45);
   const i0=mv(sh_rr(6.5,43.5,2.6,2.4,2.4,4)),i1=mv(sh_rr(9,43,2.5,2.2,2,4)),i2=mv(sh_rr(30,42.6,2.3,2,0,4));k.house("sup",i0,FY,I1,{top:"deckP",ov:.25});k.house("sup",i1,I1,I2,{top:"deckP",ov:.35});k.band("glass",i1,I1+1.25,I1+1.9,{keep:1,i0:0,i1:9,w:.8});k.house("sup",i2,I2,I3,{top:"deckP",ov:.45});k.band("glass",i2,I2+1.2,I2+1.85,{keep:1,i0:0,i1:9,w:.75});k.wall("sup",sh_off(i2,.45),I3+.1,I3+1.15);
   sn_dome(k,35,I3+.1,IZ,1.4,5.6);sn_dome(k,12,I2+.1,IZ,1.3,4.6,Math.PI);sn_fun(k,21,I2+1,IZ,9.4,4.4,11.4,{rk:.2,cap:.13,capk:"steel",cowl:1,base:1,pipes:[[.56,0,.14],[-.56,0,.16]]});
   sp_cyl(k,29,IZ,I2,36,1.1,.8,10);sn_plat(k,29,IZ,2.3,2.2,31,1,.4,10);sn_dome(k,29,36,IZ,1.2,0);sh_mast(k,29,37.4,IZ,43,{r:.16,yards:[[40,6]],pole:2});if(!sh_LOD)k.rod("sup",[29,34,IZ],[24.6,35.6,IZ],.07);
   sn_men(life,H,38,41,IZ-2.7,2,{y:I2,ry:1.57,pose:1});return{flag:[24.4,35.5,IZ],mast:[29,45]};}},
 // Japan: deck ends on pillars, closed hangar, small island with a tripod, two funnels bent down over the starboard side, wooden deck with the red sun, Kure grey
 jp:{paint:{map:{hullA:"xKu",hullB:"xKu",hullC:"xKu",sup:"xKu",gun:"xKu",ttop:"xKu",deckF:"xHinF",deckP:"xKuD"}},hangar:"box",narrow:1,hull:{bow:1.4,o:{rb:12,rp:1.7,flare:2.8}},isl(k,P,H,life){const{FY,IZ,I1,I2,I3}=sn_CVD,mv=ol=>ol.map(p=>[p[0],p[1]+IZ]);sn_ispon(k,28,45.5);
   const i0=mv(sh_rr(29.5,43.6,2.2,1.9,1,4)),i1=mv(sh_rr(30.4,43.2,2.1,1.8,0,4)),i2=mv(sh_rr(31.4,42.8,1.95,1.7,.6,4));k.house("sup",i0,FY,I1,{top:"deckP",ov:.25});k.band("glass",i0,FY+1.3,FY+1.9,{i0:0,i1:9,w:.75});k.house("sup",i1,I1,I2,{top:"deckP",ov:.5});k.band("glass",i1,I1+1.2,I1+1.85,{keep:1,i0:0,i1:9,w:.75});k.house("sup",i2,I2,I3,{top:"deckP",ov:.45});k.band("glass",i2,I2+1.1,I2+1.7,{i0:0,i1:9,w:.7});k.wall("sup",sh_off(i2,.45),I3+.1,I3+1.15);
   k.director(34.6,I3+.1,IZ,{r:1.1,h:1.6,w:4.4,box:0});sh_mast(k,30.4,I1,IZ,39.5,{r:.26,sx:2.2,sz:1.2,join:.62,yards:[[33.5,7],[35.5,4]],pole:2});if(!sh_LOD){k.searchlight(32.4,I3+.12,IZ,3.1,.45);k.rod("sup",[30.4,33,IZ],[26.4,34.4,IZ],.06);}
   sn_downfun(k,12,3.4);sn_downfun(k,21.5,3.4);
   sn_men(life,H,38,41,IZ-2.4,2,{y:I2,ry:1.57,pose:1});return{flag:[26.2,34.3,IZ],mast:[30.4,41.5]};}},
 // Italy: liner hull with a fine raked bow, closed sides, tall island with a tower bridge and one great capped funnel, dazzle paint
 it:{paint:{map:{hullA:"xItL",hullB:"xItL",hullC:"xItL",sup:"xItL",gun:"xItL",ttop:"xItL"},hy:12,bands:sn_DAZ(122)},hangar:"box",round:.7,hull:{bow:.8,o:{rb:13,rp:1.1,flare:2.1,rs:6}},isl(k,P,H,life){const{FY,IZ,I1,I2,I3}=sn_CVD,mv=ol=>ol.map(p=>[p[0],p[1]+IZ]);sn_ispon(k,6,45);
   const i0=mv(sh_rr(8,43.4,2.6,2.4,2.4,4)),i1=mv(sh_rr(27,43,2.5,2.3,1,4)),i2=mv(sh_rr(28.5,42.6,2.3,2.1,1,4));k.house("sup",i0,FY,I1,{top:"deckP",ov:.25});k.house("sup",i1,I1,I2,{top:"deckP",ov:.4});k.band("glass",i1,I1+1.25,I1+1.9,{keep:1,i0:0,i1:9,w:.8});k.house("sup",i2,I2,I3,{top:"deckP",ov:.5});k.band("glass",i2,I2+1.2,I2+1.85,{keep:1,i0:0,i1:9,w:.75});k.wall("sup",sh_off(i2,.5),I3+.1,I3+1.15);
   sp_cyl(k,33.4,IZ,I3,I3+3.2,1.8,1.5,12);sn_plat(k,33.4,IZ,2.5,2.4,I3+3.2,1,.4,12);k.director(33.4,I3+3.2,IZ,{r:1.2,h:1.6,w:5,box:0});k.director(33.4,I3+4.8,IZ,{r:.9,h:1.2,w:3.6,box:0,ry:.5});
   sn_fun(k,17,I1,IZ,12,4.4,12,{rk:1.6,cap:.16,cowl:1,pipes:[[.55,.28,.14],[.55,-.28,.14],[-.56,0,.18]]});sh_mast(k,26,I1,IZ,41,{r:.26,sx:-2.4,sz:1.3,join:.6,yards:[[35,7],[37.5,4]],pole:3});if(!sh_LOD)k.rod("sup",[26,34,IZ],[21.6,35.6,IZ],.07);
   sn_men(life,H,38,41,IZ-2.8,2,{y:I2,ry:1.57,pose:1});return{flag:[21.4,35.5,IZ],mast:[26,44]};}}};
if(sn_ON)sh_PAL.xHinF=["#a39270",5];
function sn_cv(n){const k=sp_kit(),P=[],life=[],L=246,B=29.6,S=sn_CV[n],hp=S.hull||{},{FY,HY,IZ,I1,I2,I3}=sn_CVD,I0=FY,rd=S.round||0;
  const sh0=s=>8.5+(s>.6?2.9*Math.pow((s-.6)/.4,2.2):0),dy0=x=>sh0((x+123)/L),sheer=hp.bow?s=>sh0(s)+(s>.93?hp.bow*Math.pow((s-.93)/.07,2):0):sh0;
  const H=sh_hull(k,{L,B,D:2.6,sheer,plan:sh_plan(.53,.3,2.1,2.3,.5,.05),wl:sh_plan(.5,.36,2,2.4,.2,.035,1.35),rb:8.5,rs:5,band:6.2,band1:2.6,round:1,bulge:.3,zones:[[-1e9,"deckP"]],...(hp.o||{})});
  H.ports(-112,112,x=>H.dy(x)-1.9,3.4);H.ports(-112,112,x=>H.dy(x)-4.4,3.4);H.ports(70,110,x=>H.dy(x)-6.6,3.4);
  sh_foc(k,H,{xa:108,xc:101,xb:0,drop:3.2});sh_stern(k,H,{h:4.5});for(const e of[1,-1]){if(!S.closedBow)k.rail(H.edge(93,121.5,e,3));k.rail(H.edge(-121.5,-99,e,3));}
  // flight deck outline: same middle for all; the ends are squarer or rounder, with or without round-downs
  const hwB=x=>x>62?sh_lerp(13.6,9.6,(x-62)/57):x<-92?sh_lerp(13.6,11.6,(-92-x)/30):13.6,ell=(t)=>Math.sqrt(Math.max(0,1-t*t));
  const hw=x=>{let w=hwB(x);if(S.narrow&&x>62)w=sh_lerp(13.6,8.2,(x-62)/57);if(rd){if(x>108)w*=sh_lerp(1,ell((x-108)/11.6),rd);if(x<-110)w*=sh_lerp(1,ell((-110-x)/12.8),rd);}return w;};
  const fy=x=>FY-(x>111?(rd?2.2:1.3)*Math.pow((x-111)/8,2):x<-114?(rd?2.4:1.5)*Math.pow((-114-x)/8,2):0)-(S.narrow&&x<-96?.5*(-96-x)/26:0),EL=[[66,6.9,6.4],[-66,6.9,6.4]];
  const hg=[[92,-5.6],[92,5.6],[78,9.7],[55,12.2],[-70,12.2],[-98,10.3],[-98,-10.3],[-70,-12.2],[55,-12.2],[78,-9.7]],Pt=(p,y)=>V3(p[0],y,p[1]);
  if(S.hangar==="plated"){const xs=[];for(let x=-104;x<=96;x+=8)xs.push(x);const ol=[...xs.map(x=>[x,Math.min(H.dz(x),hw(x))]),...xs.slice().reverse().map(x=>[x,-Math.min(H.dz(x),hw(x))])],o2=[...xs.map(x=>[x,Math.min(H.dz(x)+.2,hw(x)-.3)]),...xs.slice().reverse().map(x=>[x,-Math.min(H.dz(x)+.2,hw(x)-.3)])];k.loft("hullA",[[ol,HY-.3],[o2,FY-.65]]);
    if(!sh_LOD)for(const e of[1,-1]){for(let x=-60;x<=50;x+=3.4)k.disc("black",V3(x,HY+5.6,(H.dz(x)+.14)*e),V3(0,0,e),.17,6);for(const x of[-44,-20,30,44])k.face("black",[V3(x-3.4,HY+.4,(H.dz(x)+.1)*e),V3(x+3.4,HY+.4,(H.dz(x)+.1)*e),V3(x+3.4,HY+3.6,(H.dz(x)+.16)*e),V3(x-3.4,HY+3.6,(H.dz(x)+.16)*e)],V3(0,0,e));}}
  else{hg.forEach((a,i)=>{const b=hg[(i+1)%hg.length];k.face("sup",[Pt(a,HY-.2),Pt(b,HY-.2),Pt(b,FY-.6),Pt(a,FY-.6)],V3((a[0]+b[0])/2,0,(a[1]+b[1])/2));});
    for(const e of[1,-1]){if(S.hangar==="open")for(let i=0;i<11;i++){const x=-64+i*11.4,z=12.2*e,op=(i*7+(e>0?3:0))%5;if(e>0&&x>4&&x<46)continue;k.face("black",[V3(x-4.3,HY+.5,z+.05*e),V3(x+4.3,HY+.5,z+.05*e),V3(x+4.3,HY+5.6,z+.05*e),V3(x-4.3,HY+5.6,z+.05*e)],V3(0,0,e));const dh=[1.2,5.1,2.4,1.2,3.6][op];if(!sh_LOD){k.box("sup",8.9,dh,.1,x,HY+5.6-dh/2,z+.09*e);k.box("sup",9.4,.3,.3,x,HY+5.75,z+.1*e);k.box("sup",.35,5.4,.25,x-4.5,HY+3,z+.08*e);k.box("sup",.35,5.4,.25,x+4.5,HY+3,z+.08*e);}}
      else if(!sh_LOD){k.ports(-66,52,HY+2.2,12.2*e,e,3.6);k.ports(-66,52,HY+5.8,12.2*e,e,3.6);for(const x of[-50,-14,34])if(!(e>0&&x>4&&x<46))k.face("black",[V3(x-3.6,HY+.4,12.26*e),V3(x+3.6,HY+.4,12.26*e),V3(x+3.6,HY+3.4,12.26*e),V3(x-3.6,HY+3.4,12.26*e)],V3(0,0,e));}
      if(!sh_LOD)for(let x=-88;x<=58;x+=5.7)k.plate("sup",[[x,FY-.7,12.2*e],[x,FY-.7,13.5*e],[x,FY-2.6,12.2*e]],.12);k.ports(-94,-72,HY+3,0,e,3);}
    for(const e of[1,-1]){k.face("black",[V3(92.06,HY+.4,e*.4),V3(92.06,HY+.4,e*4.6),V3(92.06,HY+5,e*4.6),V3(92.06,HY+5,e*.4)],V3(1,0,0));k.face("black",[V3(-98.06,HY+.4,e*1),V3(-98.06,HY+.4,e*8),V3(-98.06,HY+5.2,e*8),V3(-98.06,HY+5.2,e*1)],V3(-1,0,0));}}
  // closed bow: the plating carried up from the forecastle to the flight deck
  if(S.closedBow){const xs=[100,104,108,112,116,119.4],a=[...xs.map(x=>[x,Math.max(.4,H.dz(x)-.1)]),[122.4,.2],...xs.slice().reverse().map(x=>[x,-Math.max(.4,H.dz(x)-.1)])],b=[...xs.map(x=>[x>119?119:x,Math.max(.5,hw(Math.min(x,118.9))-.25)]),[119.2,.3],...xs.slice().reverse().map(x=>[x>119?119:x,-Math.max(.5,hw(Math.min(x,118.9))-.25)])];
    for(let i=0;i<a.length-1;i++){const p=a[i],q=a[i+1],r=b[i+1],s=b[i],ya=H.dy(Math.min(122,p[0]))-.3,yb=H.dy(Math.min(122,q[0]))-.3;k.face("hullA",[V3(p[0],ya,p[1]),V3(q[0],yb,q[1]),V3(r[0],fy(r[0])-.65,r[1]),V3(s[0],fy(s[0])-.65,s[1])],V3(.6,0,(p[1]+q[1])||0));}
    k.face("black",[V3(99.9,H.dy(100)+.3,-H.dz(100)+1),V3(99.9,H.dy(100)+.3,H.dz(100)-1),V3(99.9,FY-1.6,H.dz(100)-1),V3(99.9,FY-1.6,-H.dz(100)+1)],V3(-1,0,0));if(!sh_LOD)for(const e of[1,-1])for(const x of[104,108,112])k.disc("black",V3(x,H.dy(x)+2.4,(sh_lerp(H.dz(x),hw(x),.36)+.2)*e),V3(.2,0,e),.2,6);}
  // flight deck with lift wells
  let xs=[-122,-120,-118,-116,-114,-92,-40,-20,30,45,62,80,100,111,113,115,117,119];if(rd)xs.push(108,-110,-112);for(const[c,a]of EL)xs.push(c-a,c+a);xs.sort((a,b)=>a-b);if(sh_LOD)xs=xs.filter(x=>![-120,-116,113,117,-112].includes(x));
  for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],m=(a+b)/2,el=EL.find(([c,h])=>Math.abs(m-c)<h),ez=Math.min(el?el[2]:6.4,hw(a)-.2,hw(b)-.2),ya=fy(a),yb=fy(b),Z=x=>[-hw(x),-Math.min(ez,hw(x)),Math.min(ez,hw(x)),hw(x)],za=Z(a),zb=Z(b);
    for(let j=0;j<3;j++){if(el&&j===1)continue;k.face("deckF",[V3(a,ya,za[j]),V3(b,yb,zb[j]),V3(b,yb,zb[j+1]),V3(a,ya,za[j+1])],V3(0,1,0));}k.face("sup",[V3(a,ya-.7,za[0]),V3(b,yb-.7,zb[0]),V3(b,yb-.7,zb[3]),V3(a,ya-.7,za[3])],V3(0,-1,0));
    for(const e of[0,3])k.face("sup",[V3(a,ya,za[e]),V3(b,yb,zb[e]),V3(b,yb-.7,zb[e]),V3(a,ya-.7,za[e])],V3(0,0,e?1:-1));}
  for(const[x,h]of[[-122,-1],[119,1]])k.face("sup",[V3(x,fy(x),-hw(x)),V3(x,fy(x),hw(x)),V3(x,fy(x)-.7,hw(x)),V3(x,fy(x)-.7,-hw(x))],V3(h,0,0));
  const ek=new sh_Kit();ek.face("deckF",[V3(-6.86,0,-6.36),V3(6.86,0,-6.36),V3(6.86,0,6.36),V3(-6.86,0,6.36)],V3(0,1,0));ek.loft("dark",[[rect(-6.86,6.86,6.36),-.5],[rect(-6.86,6.86,6.36),-.01]]);
  EL.forEach(([c,a,z],i)=>{const W=[[c-a,-z],[c+a,-z],[c+a,z],[c-a,z]];W.forEach((p,j)=>{const q=W[(j+1)%4];k.face("dark",[Pt(p,HY),Pt(q,HY),Pt(q,FY),Pt(p,FY)],V3(c-(p[0]+q[0])/2,0,-(p[1]+q[1])/2));});P.push({name:"lift"+(i?3:1),type:"elev",key:"lift",k:ek,at:[c,FY,0],down:HY+.52});});
  {const X=1,Z=-(13.6+6.45),e2=new sh_Kit();e2.face("deckF",[V3(-6.86,0,-6.36),V3(6.86,0,-6.36),V3(6.86,0,6.36),V3(-6.86,0,6.36)],V3(0,1,0));e2.loft("sup",[[rect(-6.86,6.86,6.36),-.75],[rect(-6.86,6.86,6.36),-.01]]);if(!sh_LOD){for(const x of[-6,0,6])e2.box("metal",.4,.6,12.4,x,-1,0);for(let z=-5.5;z<6;z+=2.2)for(const e of[1,-1])e2.rod("steel",[6.9*e,0,z],[6.9*e,.9,z],.03);}P.splice(P.length-1,0,{name:"lift2",type:"elev",key:"liftE",k:e2,at:[X,FY-.02,Z],down:HY+.6});for(const e of[1,-1])k.box("metal",.5,FY-HY-.6,.5,X+e*6.2,(FY+HY)/2,-13.75);k.face("black",[V3(X-6.6,HY+.4,-Math.max(12.28,H.dz(X)+.2)),V3(X+6.6,HY+.4,-Math.max(12.28,H.dz(X)+.2)),V3(X+6.6,HY+6,-Math.max(12.28,H.dz(X)+.24)),V3(X-6.6,HY+6,-Math.max(12.28,H.dz(X)+.24))],V3(0,0,-1));}
  if(!sh_LOD){for(let i=0;i<9;i++){const x=-108+i*5.6+(i>5?8:0);if(Math.abs(x+66)<7.5)continue;k.rod("steel",[x,FY+.1,-hw(x)+.8],[x,FY+.1,hw(x)-.8],.035);for(const e of[1,-1])k.box("metal",.5,.14,.4,x,FY+.07,e*(hw(x)-.7));}
    for(const x of[-30,-22])for(const e of[1,-1])k.box("metal",.3,.12,1.2,x,FY+.06,e*12.4);for(const e of[1,-1])k.box("dark",38,.02,.35,96,FY+.012,e*3.2);}
  // supports of the overhanging deck ends
  for(const[x,w]of[[97,7.4],[108,5.8],[115.5,3.6],[-103,9.6],[-112,8.6],[-119,6]]){if(S.closedBow&&x>98)continue;for(const e of[1,-1]){k.bar("sup",[x,H.dy(x),e*w],[x,fy(x)-.7,e*Math.min(w*1.05,hw(x)-.4)],.28,.22,sh_LOD?4:7);if(!sh_LOD)k.rod("sup",[x,H.dy(x)+3,e*w],[x,fy(x)-.8,e*w*.4],.1);}}
  // the first two medium mounts stand on the deck edge before and abaft the island, as on the class model
  sh_aaTub(k,48,I0,12.4,-.5,4,2.4);sh_aaTub(k,1.5,I0,12.6,-2.6,4,2.4);
  const R=S.isl(k,P,H,life);k.crane(-5,I0,12.6,{h:4.5,l:10,el:.5,ry:2.4});
  for(const e of[1,-1]){k.ports(R.px||9,R.px?R.px+12:26,I0+1.4,IZ+2.5*e,e,2.8);}
  if(!sh_LOD){k.rod("steel",[R.mast[0],R.mast[1],IZ],[118,fy(118)+.2,Math.min(9,hw(118)-.5)],.02);k.rod("steel",[R.mast[0],R.mast[1],IZ],[-121,fy(-121)+.2,10.5*.9],.02);}
  // gun galleries along the deck edge, medium AA sponsons, corner sponsons with the twin mounts
  const gal=(x0,x1,e,n)=>{const z0=13.6*e,z1=15.5*e,y=FY-1.45,l=x1-x0,xc=(x0+x1)/2;k.box("deckP",l,.12,1.9,xc,y,(z0+z1)/2);k.box("sup",l,1.15,.08,xc,y+.6,z1);if(Math.min(hw(x0),hw(x1))<13.3)k.box("sup",l,2.2,.3,xc,y-1,z0-.3*e);if(sh_LOD)return;for(const x of[x0,x1])k.box("sup",.08,1.15,1.9,x,y+.6,(z0+z1)/2);for(let x=x0+1;x<x1;x+=4.2)k.plate("sup",[[x,y-.06,z0],[x,y-.06,z1],[x,y-1.7,z0]],.1);for(let i=0;i<n;i++)k.aa1(x0+(i+.5)*l/n,y+.08,(z0+z1)/2+.1*e,e>0?-1.57:1.57);};
  gal(-58,-8,-1,9);gal(10,56,-1,8);gal(-58,-12,1,8);gal(52,60,1,2);gal(-92,-74,-1,3);gal(-92,-74,1,3);
  const spon=(x,e,r,y)=>{k.turn("sup",[x,y,(13.6+r*.45)*e],"y",[[-3.1,r*.5],[-.9,r*.92],[-.3,r],[0,r]],sh_LOD?8:16);};
  for(const[x,e]of[[-65,-1],[-1,-1],[62,-1],[-66,1]]){spon(x,e,2.7,FY-1.5);sh_aaTub(k,x,FY-1.5,(13.6+2.7*.45)*e,e>0?-1.57:1.57,4,2.6);}
  const S5=sn_mount("dp5");let si=0;for(const e of[1,-1])for(const[x,zz]of[[72,14.4],[-84,15.1]]){const z=zz*e,y=FY-2.6;k.turn("sup",[x,y,(zz-1.5+3.3*.45)*e],"y",[[-3.1,3.3*.5],[-.9,3.3*.92],[-.3,3.3],[0,3.3]],sh_LOD?8:16);k.turn("sup",[x,y,z],"y",[[0,2.15],[.4,2.15],[.4,0]],sh_LOD?8:14);P.push({name:"sec"+(++si),type:"sec",key:"dp5",k:S5.k,g:S5.g,at:[x,y+.7,z],yaw:e>0?-Math.PI/2:Math.PI/2,trun:S5.trun,muz:S5.muz,el:.15,arc:1.5});}
  for(const e of[1,-1]){sh_aaTub(k,96.5,dy0(96.5),4.3*e,e>0?-.6:.6,4,2.4);sh_aaTub(k,-106,dy0(-106),5*e,e>0?-2.4:2.4,4,2.4);k.boat(-113.5,H.dy(-113)+.8,4.6*e,8,{cover:e>0,motor:e<0});
    if(!sh_LOD)for(const x of[92,36,-34]){if(n==="jp"&&e>0&&x===36)continue;k.lattice([x,FY-.3,13.7*e],[x,FY+.4,24*e],.7);}}
  // the two light guns on top of the island
  k.aa1(40,I3+.12,IZ-1.2,.6);k.aa1(40,I3+.12,IZ+1.2,-.6);
  if(!sh_LOD){if(S.hangar==="open")for(const e of[1,-1])for(let i=0;i<12;i++){const x=-69.7+i*11.4;if(e>0&&x>4&&x<46)continue;k.raft(x-.9,HY+6.9,12.42*e,{rx:e*1.5,l:2.5,w:1.3});k.raft(x+1.9,HY+6.9,12.42*e,{rx:e*1.5,l:2.5,w:1.3});}
    for(const e of[1,-1]){for(let x=-110;x<110;x+=9)k.box("metal",.5,.1,.25,x,fy(x)+.03,(hw(x)-.2)*e);k.ladder([-97,H.dy(-97)+.1,11.5*e],[-99.5,FY-1.4,12.6*e],.7);}}
  gal(66,84,-1,4);gal(76,90,1,3);
  const spots=[];for(let r=0;r<4;r++)for(let c=0;c<3;c++){if(r===1&&c===1)continue;spots.push([-44-r*12.6+(c===1?5:0)-(r>1?8:0),(c-1)*8.6]);}
  // deck crew
  sn_men(life,H,-36,-22,-9.5,5,{y:FY});sn_men(life,H,-30,-12,9.6,4,{y:FY});sn_men(life,H,50,58,-10,3,{y:FY});sn_men(life,H,-96,-88,10,3,{y:FY});sn_men(life,H,100,104,2,2);
  return{len:L,beam:B,draught:8,height:47,hull:k,parts:P,life,flag:{at:R.flag,w:5},stripe:[96,120],deck:{y:FY,x0:-120,x1:118,hw:13.6,lifts:EL.map(e=>e[0]),spots},
    marks:sn_marks(H,{xa:108,drop:3.2,sp:14},nn=>{const m=new sh_Kit(),ln=(x0,x1,z,w,c)=>m.face(c,[V3(x0,fy((x0+x1)/2)+.1,z-w/2),V3(x1,fy((x0+x1)/2)+.1,z-w/2),V3(x1,fy((x0+x1)/2)+.1,z+w/2),V3(x0,fy((x0+x1)/2)+.1,z+w/2)],V3(0,1,0)),c1=nn==="uk"||nn==="us"?"mark2":"mark";
      for(let x=-110;x<106;x+=7.5){if(EL.some(([c,a])=>x+4>c-a&&x<c+a))continue;ln(x,x+4,0,.5,c1);}for(const e of[1,-1]){ln(-112,60,e*12.2,.35,c1);for(const[c,a,z]of EL){ln(c-a-.6,c+a+.6,e*(z+.45),.3,c1);m.face(c1,[V3(c+e*(a+.3),FY+.1,-z-.6),V3(c+e*(a+.6),FY+.1,-z-.6),V3(c+e*(a+.6),FY+.1,z+.6),V3(c+e*(a+.3),FY+.1,z+.6)],V3(0,1,0));}}
      const disc=(x,r,c,y=.12)=>m.face(c,sh_ell(x,0,r,r,28).map(p=>V3(p[0],fy(x)+y,p[1])),V3(0,1,0));
      if(nn==="jp"){disc(94,6.6,"mark");disc(94,5.4,"red",.14);for(let i=-5;i<=5;i++)m.face(i%2?"mark":"red",[V3(-122,fy(-122)+.12,i*2-1),V3(-114,fy(-114)+.12,i*2-1),V3(-114,fy(-114)+.12,i*2+1),V3(-122,fy(-122)+.12,i*2+1)],V3(0,1,0));}
      if(nn==="de")for(const x of[96,-104]){disc(x,6.2,"mark");for(const[l,w]of[[9.6,2],[2,9.6]])m.face("black",[V3(x-l/2,fy(x)+.14,-w/2),V3(x+l/2,fy(x)+.14,-w/2),V3(x+l/2,fy(x)+.14,w/2),V3(x-l/2,fy(x)+.14,w/2)],V3(0,1,0));}
      const glyph=(g,x,sz)=>{[...g].forEach((b,j)=>{if(b!=="1")return;const r=Math.floor(j/3),c=j%3,X=x+(2-r)*sz,Zc=(c-1)*sz;m.face("mark",[V3(X-sz/2,fy(X)+.12,Zc-sz/2),V3(X+sz/2,fy(X)+.12,Zc-sz/2),V3(X+sz/2,fy(X)+.12,Zc+sz/2),V3(X-sz/2,fy(X)+.12,Zc+sz/2)],V3(0,1,0));});};
      if(nn==="us"){glyph("111101111001111",100,1.7);glyph("111101111001111",-108,1.7);}if(nn==="uk"){glyph("111010010010010",98,1.8);}
      if(nn==="su"){const x=96,r=6,S5=Array.from({length:10},(_,i)=>{const a=i/10*TAU,q=i%2?r*.39:r;return V3(x+Math.cos(a)*q,fy(x)+.13,Math.sin(a)*q);});for(let i=0;i<10;i++)m.face("red",[V3(x,fy(x)+.14,0),S5[i],S5[(i+1)%10]],V3(0,1,0));}
      return m;}),
    setup:(G,nn,o)=>{const N=Math.min(o.planes||0,spots.length);if(!N||typeof model!=="function"||typeof KIT==="undefined")return;const m=model(nn,KIT[nn].f[1]);m.h.computeBoundingBox();const bb=m.h.boundingBox,sc=o.planeScale||11.4/(bb.max.z-bb.min.z),A=new THREE.Group();A.name="aircraft";for(let i=0;i<N;i++){const p=new THREE.Mesh(m.h,m.mh);p.castShadow=p.receiveShadow=true;p.scale.setScalar(sc);p.position.set(spots[i][0],FY-bb.min.y*sc+.05,spots[i][1]);A.add(p);}G.userData.body.add(A);G.userData.aircraft=A;}};}
// ---------- register ----------
if(sn_ON)for(const n of["us","uk","su","de","jp","it"]){if(typeof sn_bb==="function")sn_def(n,"battleship",sn_BB[n].paint,sn_bb);if(typeof sn_ca==="function")sn_def(n,"cruiser",sn_CA[n].paint,sn_ca);if(typeof sn_dd==="function")sn_def(n,"destroyer",sn_DD[n].paint,sn_dd);if(typeof sn_cv==="function")sn_def(n,"carrier",sn_CV[n].paint,sn_cv);}
