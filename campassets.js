"use strict";
// ---------- Pieces for the campaign missions (made in Blender: blender/camp.py) ----------
// Sets a_field, a_port, a_radar, a_dump, a_rail go on a map as landmarks like all others: m.lm.push({k:"a_hangar",x,y,a}). a_load: what lies on the open supply trucks.
// The quay has its water side toward +z (a=0: south). Bank pieces are 40 m long and join end to end; a_under has the arch in the middle, a_bankend runs out to the east.
{const S={a_field:{a_strip:[48,24],a_strip2:[48,24],a_hangar:[26,26],a_ctower:[11,11],a_revet:[20,17],a_bombs:[14,9],a_sock:[3,3]},a_port:{a_quay:[40,16],a_crane:[16,13],a_ware:[38,18],a_cargo:[14,8],a_jetty:[30,6]},
  a_radar:{a_chmast:[14,14],a_chrecv:[12,12],a_rblock:[18,13],a_chl:[9,9]},a_dump:{a_ammo:[24,13],a_fuel:[12,8],a_tents:[13,8]},a_dry:{a_revetd:[20,17]},a_base:{a_hangar2:[35,28],a_hangar3:[20,19],a_nissen:[17,8],a_barrack:[22,11],a_mess:[18,15],a_ready:[13,11],a_quarters:[22,15]},a_camp:{a_cmdhq:[18,24],a_ct1:[16,12],a_ct2:[16,12],a_ct3:[16,12],a_ct4:[16,12],a_cx0:[10,10],a_cx1:[10,10]},a_bal:{a_balsite:[17,17]},a_rail:{a_bank:[40,18],a_under:[40,20],a_bankend:[18,17]}};
 for(const s in S)for(const k in S[s]){m2_SETS[k]=[s];m2_FIT[k]=[[k,1,1]];}}
// the supply truck with its canvas off, so that the load can be seen; the usual truck far away
HD.truckopen=st=>{const k=new w3_K(st);w3_cckw(k);w3_bed(k,-2.95,.14,{h:.55});k.jerry(.35,.72,1.0,0);k.shovel(-1.5,.92,1.09,.9,0,0);if(w3_us(st)){k.sides(()=>k.star5(.2,.82,1.18,.906));k.at([2.0,1.505,0],()=>k.star5(.17,0,0,0),0,0,-Math.PI/2);}else if(w3_uk(st))k.sides(()=>k.flash(.82,1.18,.91));return{k,t:null,at:[0,0,0]};};
MD.truckopen=MD.truck;
const CMP={loads:["a_loadammo","a_loadfuel","a_loadfood"],LC:{a_loadammo:"#e0b23c",a_loadfuel:"#d8552f",a_loadfood:"#8fb34a"},
 load(){return M2B.set("a_load");},
 // a supply truck of nation n carrying load 0 ammunition, 1 fuel, 2 food
 truck(n,i=0){const G=new THREE.Group(),q=model(n,"truckopen"),m=new THREE.Mesh(q.h,q.mh),k=this.loads[i],L=M2B.G[k];m.castShadow=m.receiveShadow=true;G.add(m);if(L){const l=new THREE.Mesh(L.g,M2B.mat(L.t));l.position.set(-1.42,1.04,0);l.scale.set(.84,.95,.95);l.castShadow=l.receiveShadow=true;l.name="load";G.add(l);}return G;},
 // the sign over a truck that must get through: a pennant with the picture of its load and a ring on the ground. Turn it to the camera each frame (it is a sprite)
 tex(k){const T=this.T=this.T||{};if(T[k])return T[k];const c=document.createElement("canvas");c.width=128;c.height=160;const x=c.getContext("2d");x.lineJoin="round";x.beginPath();x.moveTo(10,8);x.lineTo(118,8);x.lineTo(118,104);x.lineTo(64,150);x.lineTo(10,104);x.closePath();x.fillStyle="#1d201a";x.fill();x.lineWidth=8;x.strokeStyle=this.LC[k];x.stroke();x.fillStyle=this.LC[k];x.strokeStyle="#1d201a";x.lineWidth=4;
  if(k==="a_loadfuel"){x.beginPath();x.ellipse(64,90,26,8,0,0,7);x.fill();x.fillRect(38,32,52,58);x.beginPath();x.ellipse(64,32,26,8,0,0,7);x.fill();for(const y of[50,70]){x.beginPath();x.ellipse(64,y,26,8,0,0,Math.PI);x.stroke();}x.beginPath();x.ellipse(64,32,26,8,0,0,7);x.stroke();}
  else if(k==="a_loadfood"){for(const[a,b]of[[38,78],[80,78],[59,48]]){x.beginPath();x.ellipse(a+2,b,22,14,0,0,7);x.fill();x.stroke();}}
  else for(const a of[38,64,90]){x.beginPath();x.moveTo(a-9,92);x.lineTo(a-9,50);x.quadraticCurveTo(a-8,34,a,26);x.quadraticCurveTo(a+8,34,a+9,50);x.lineTo(a+9,92);x.closePath();x.fill();x.beginPath();x.moveTo(a-9,78);x.lineTo(a+9,78);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return T[k]=t;},
 marker(i=0){const k=this.loads[i],G=new THREE.Group(),s=new THREE.Sprite(new THREE.SpriteMaterial({map:this.tex(k),depthTest:false,transparent:true}));s.scale.set(2.4,3,1);s.position.y=5.4;s.renderOrder=20;G.add(s);const r=new THREE.Mesh(new THREE.RingGeometry(4.1,4.5,48),new THREE.MeshBasicMaterial({color:this.LC[k],transparent:true,opacity:.75,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.y=.06;r.renderOrder=3;G.add(r);return G;}};

// ---------- barrage balloons ----------
// {k:"a_balsite",x,y} on a map brings the winch site and, over it, a balloon that rides on its cable. CMP.balloon(h) gives one for any other place, a ship for instance: h is the length of the cable.
// All of them ride with the same wind (CMP.wind: the way the nose points, radians on the map), each with its own sway.
Object.assign(CMP,{wind:-.5,balH:30,balS:.8,balN:0,
 balloon(h=this.balH,s=this.balS,kind="a_balloon"){const q=M2B.G[kind];if(!q)return null;const G=new THREE.Group(),b=new THREE.Mesh(q.g,M2B.mat(q.t)),c=new THREE.Mesh(this.cab=this.cab||new THREE.CylinderGeometry(.045,.045,1,5,1,true).translate(0,.5,0),this.cabM=this.cabM||new THREE.MeshStandardMaterial({color:lin("#2f3231"),roughness:.7})),ph=(this.balN++)*2.4,up=new THREE.Vector3(0,1,0),v=new THREE.Vector3();
  b.name="balloon";b.castShadow=b.receiveShadow=c.castShadow=true;b.scale.setScalar(s);b.frustumCulled=c.frustumCulled=false;G.add(b,c);
  const move=()=>{const t=performance.now()/1000,w=this.wind,a=Math.sin(t*.31+ph)*.6+Math.sin(t*.73+ph*2)*.3,d=h*(.1+.035*Math.sin(t*.23+ph*1.7)),e=Math.cos(w),f=Math.sin(w),u=a*h*.045;v.set(-e*d-f*u,Math.sqrt(h*h-d*d-u*u),-f*d+e*u);b.position.copy(v);b.rotation.set(Math.sin(t*.9+ph)*.04,-w+a*.16,.07+Math.sin(t*.57+ph)*.035,"YXZ");c.quaternion.setFromUnitVectors(up,v.clone().normalize());c.scale.set(1,h,1);b.updateMatrixWorld(true);c.updateMatrixWorld(true);};
  move();c.onBeforeRender=move;return G;}});
for(const f of["tiled","many"]){const F0=M2B[f];M2B[f]=function(k,L,o){const r=F0.call(this,k,L,o);if(k==="a_balsite")for(const p of L){const b=CMP.balloon();if(b){b.position.set(p[0],1.9,p[1]);SCN.add(b);}}return r;};}
// ---------- Midway and Darwin (mapdata8.js) ----------
TW_TH.ld_atoll="pacific";LND.K.ld_atoll=["sd","rd"];SC_BASE.ld_atoll="sand";SC_KIT.ld_atoll=SC_KIT.m7c_desert||SC_KIT.ld_sicily;if(typeof m2_TINT==="object")m2_TINT.ld_atoll="#fff4d8";
if(typeof LDN==="object")Object.assign(LDN,{ld_midway:["jp","us"],ld_darwin:["jp","uk"]});
// the quay and the jetty stand in the water with their top at the height of the land; ships at anchor: {k:"ship:freighter",x,y,a}
{const S1=M2B.set1;M2B.set1=async function(n){const had=this.got[n];await S1.call(this,n);if(n==="a_port"&&!had)for(const[k,d]of[["a_quay",-1.42],["a_jetty",-.95]])if(this.G[k])this.G[k].g.translate(0,d,0);};
 CMP.shipS=.5;const L1=M2B.load;M2B.load=async function(){await L1.call(this);const S=((G&&G.M&&G.M.m2&&G.M.m2.lm)||[]).filter(l=>/^ship:/.test(l.k));if(!S.length)return;await CSH.load([...new Set(S.map(l=>l.k.slice(5)))]);const n=G.ld?nat(G.ld.def):"uk";for(const l of S){const q=shipObj(n,l.k.slice(5),{scale:CMP.shipS,crew:1});const h=new THREE.Group();h.position.set(l.x,-.3,l.y);h.rotation.y=-(l.a||0);h.add(q);SCN.add(h);const f=CMP.fly&&CMP.fly(h,q,n,l.k.slice(5),CMP.shipS,1);if(f)f.userData.b.rotation.y=l.a||0;}};}
// ---------- the small balloons ships fly ----------
// British and American merchant ships carry one each, and every second landing craft. It rides on its cable over the stern and stays level while the ship rolls. When the ship goes down or burns
// out the cable parts and the balloon drifts up and away. a_vla is the balloon (10.7 m), a_vlawinch the winch on deck; both are in set a_bal. CMP.shipBal says which ships of which nations have one:
// [the cable in metres, where the winch stands as a part of the ship's length from the middle, metres to the side, every how many ships]
CMP.shipBal={n:["us","uk"],freighter:[50,-.4,1.5,1],tanker:[50,-.33,2.5,1],transport:[55,-.4,1.5,1],landing:[34,-.3,1.2,2]};
CMP.shipN=0;CMP.fly=function(ob,body,n,k,sc,force){const R=this.shipBal[k];if(!R||!this.shipBal.n.includes(n)||!M2B.G.a_vla)return null;if(!force&&this.shipN++%R[3])return null;const U=body.userData,x=R[1]*U.len,z=R[2];
 let y=U.len*.05;{const rc=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0)),inv=new THREE.Matrix4();U.body.updateMatrixWorld(true);inv.copy(U.body.matrixWorld);rc.ray.origin.set(x,200,z).applyMatrix4(inv);const h=rc.intersectObject(U.body,true).filter(q=>q.object.visible);if(h.length)y=h[0].point.clone().applyMatrix4(inv.invert()).y;}
 const G=new THREE.Group(),b=this.balloon(R[0],1.25,"a_vla"),w=new THREE.Mesh(M2B.G.a_vlawinch.g,M2B.mat(M2B.G.a_vlawinch.t));w.castShadow=true;w.position.set(x,y,z);w.scale.setScalar(k==="landing"?.8:1.2);b.position.set(x,y+1,z);G.scale.setScalar(sc);G.add(b,w);G.userData={b,w,up:0};G.name="shipballoon";ob.add(G);return G;};
if(typeof nvfx_shipView==="function"){const V0=nvfx_shipView;nvfx_shipView=function(s){const had=NFX.ships.get(s.id),v=had||V0(s),B=CMP.shipBal;if(v.bal===undefined&&B[s.k]&&B.n.includes(s.n)){if(!M2B.G.a_vla){if(!CMP.bq){CMP.bq=1;M2B.set("a_bal").catch(()=>{});}}else v.bal=CMP.fly(v.o,v.lo,s.n,s.k,v.sc);}return v;};
 const S0=nvfx_ships;nvfx_ships=function(dt,cam){S0(dt,cam);for(const v of NFX.ships.values()){const q=v.bal;if(!q)continue;const u=q.userData,s=v.s;if(!s)continue;u.b.rotation.y=s.a;if(!u.up&&(s.sink>0||s.hp<=0))u.up=.01;if(u.up){u.up+=dt;u.w.visible=false;u.b.children[1].visible=false;u.b.onUp=1;const o=u.b.children[0];if(!u.y)u.y=u.b.position.y;u.b.position.y=u.y+u.up*u.up*3;u.b.position.x-=dt*6;if(u.up>9){v.o.remove(q);v.bal=null;}}}};}
// ---------- tent camps in place of a town: {camp:1} on the town (4th entry "camp" in a map's list of towns). Same plan, walls and rules as a town, drawn with set a_camp ----------
CMP.camp=function(c,ci){if(!M2B.G.a_cmdhq)return false;const T={},put=(k,x,y,a,s)=>(T[k]=T[k]||[]).push([c.x+x,c.y+y,a,s]);(c.B||[]).forEach((b,i)=>{if(b.k==="hall")put("a_cmdhq",b.x,b.y,0,1);else if(b.k==="x")put("a_cx"+((i+ci)%2),b.x,b.y,(hsh(ci,i)*4|0)*Math.PI/2,1);else put(["a_ct1","a_ct2","a_ct1","a_ct3","a_ct1","a_ct4"][(i+ci)%6],b.x,b.y,(b.a?Math.PI/2:0)+(b.f?Math.PI:0),1.02);});for(const k in T)M2B.many(k,T[k]);this.poles.push({c,x:c.x,z:c.y-6+8.6,n:null,f:null,S:SCN});return true;};
CMP.poles=[];
// the flag over a camp is that of whoever holds it; before anyone has taken it, the defender's
{const B0=buildings;buildings=function(dt){const r=B0(dt);CMP.poles=CMP.poles.filter(p=>p.S===SCN);for(const p of CMP.poles){const s=p.c.o||(G.ld?G.ld.def:null),n=s&&G.S[s]?nat(s):null;if(n===p.n)continue;p.n=n;if(p.f)SCN.remove(p.f);p.f=null;if(n){p.f=flagMesh(n);p.f.position.set(p.x+.1,10.1,p.z);p.f.rotation.y=.5;SCN.add(p.f);}}return r;};}
{const L2=M2B.load;M2B.load=async function(){if(G&&G.cities&&G.cities.some(c=>c.camp))await M2B.set("a_camp");return L2.call(this);};}
