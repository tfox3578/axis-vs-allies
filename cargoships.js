"use strict";
// ---------- Ships modelled in Blender (blender/convoy.py): three merchant ships every nation can sail, and HMS Hood ----------
// ships3d/<name>.js holds the shape: points, faces and a paint name per face. Here it becomes an ordinary ship of ships.js, so each nation's own paint, flag, shell holes,
// sinking, turning guns and crews work on it. CSH.load([names]) must have finished before a battle with such a ship opens; sea battles do that by themselves (bottom of this file).
// The frame is the one of ships.js: x forward, y up, z to starboard, real metres, waterline y=0.
const CSH={names:["freighter","tanker","transport","hood"],got:{},
 js(f){return new Promise((ok,no)=>{const s=document.createElement("script");s.src=f;s.onload=()=>Promise.resolve(window.WPKP).then(ok,ok);s.onerror=()=>no(new Error(f));document.head.appendChild(s);});},
 load(L=this.names){return Promise.all(L.map(n=>this.got[n]||(this.got[n]=this.js("ships3d/"+n+".js").then(()=>{const d=window.SHPD&&window.SHPD[n];if(!d)throw new Error("no ship "+n);this.reg(n,d);delete window.SHPD[n];this.wload(n);}).catch(e=>{delete this.got[n];console.warn("ship",n,e);}))));},
 // the battered and the wrecked state of a ship (blender/wreck.py): her own parts broken, fallen and burnt. They take the place of the hull from half and from a quarter of her strength down
 wr:{},wload(n){if(this.wr[n])return;this.js("ships3d/"+n+"_w.js").then(()=>{const d=window.SHPD&&window.SHPD[n+"_w"];if(!d)return;const o=sp_P;if(this.paint[n])sp_P={id:n,map:this.paint[n],at:null,paint:{}};try{this.wr[n]={d:this.kit(new sh_Kit(),d.d),x:this.kit(new sh_Kit(),d.x)};}finally{sp_P=o;}delete window.SHPD[n+"_w"];}).catch(e=>console.warn("wreck",n,e));},
 kit(k,d){const raw=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer);},P=raw(d.p,Int16Array),I=raw(d.i,d.w?Uint32Array:Uint16Array),M=raw(d.m,Uint8Array),q=d.s/32767,C=d.k.map(c=>k.color(c)),o=k.o;
  for(let t=0;t<M.length;t++){const c=C[M[t]];for(let j=0;j<3;j++){const v=I[t*3+j]*3;o.push(P[v]*q,P[v+1]*q,P[v+2]*q,c[0],c[1],c[2],c[3],k.L);}}return k;},
 paint:{hood:{hullA:"xHdA",hullB:"xHdA",hullC:"xHdA",sup:"xHdA",gun:"xHdA",ttop:"xHdA",deckW:"xHdW",deckP:"xHdP"}},
 reg(n,D){sh_BLD[n]=()=>{const o=sp_P;if(this.paint[n])sp_P={id:n,map:this.paint[n],at:null,paint:{}};try{const l=sh_LOD?1:0,k=new sh_Kit(),G={};this.kit(k,D["hull"+l]);if(!l)for(const[b,x,y,z,a]of D.aa)b===1?k.aa1(x,y,z,a):k.aa4(x,y,z,a,{n:b});
    for(const g in D["gun"+l]){const q=D["gun"+l][g];G[g]={k:this.kit(new sh_Kit(),q.k),g:this.kit(new sh_Kit(),q.g),t:q.t,m:q.m};}
    return{len:D.len,beam:D.beam,draught:D.draught,height:D.height,hull:k,life:D.life,flag:{at:D.flag.slice(0,3),w:D.flag[3]},stripe:D.sp?D.stripe:null,emblem:D.emblem?{x:D.emblem[0],z:D.emblem[1],r:D.emblem[2],y:D.emblem[3]}:null,cls:D.k,
     parts:D.guns.map(([t,nm,x,y,z,yaw,arc])=>({name:(t==="h15"?"turret":"sec")+nm,type:t==="h15"?"turret":"sec",key:n+"_"+t,k:G[t].k,g:G[t].g,at:[x,y,z],yaw,trun:G[t].t,muz:G[t].m,el:t==="h15"?.05:.12,arc}))};}finally{sp_P=o;}};
  SHIP[n]=(st,o={})=>sh_def(n,o.lod);
  // the mounts as the fight rules know them
  NV.mounts[n]={len:D.len,beam:D.beam,height:D.height,guns:D.guns.map(([t,,x,y,z,yaw,arc])=>{const q=D.gun0[t];return[t==="h15"?"main16":"dp5",x,y,z,yaw,arc,q.m.length,+(q.t[0]+q.m[0][0]).toFixed(2)];}),aa:D.aa.map(a=>a[0]===1?[1,a[1],+(a[2]+1.32).toFixed(2),a[3],a[4]]:a.slice())};
  if(n==="hood"&&typeof SPC!=="undefined"){const M=NV.mounts.hood,Q=NV.mounts.battleship,S=SPC.ships.hood,T=SPC.tune.hood||{},nb=(M,main)=>M.guns.reduce((s,q)=>s+((q[0]!=="dp5")===main?q[6]:0),0),aa=M=>M.aa.reduce((s,q)=>s+(SPC.aaW[q[0]]||1),0);SPC.num.hood={gm:[+(SPC.fire*T.gun*nb(Q,true)/nb(M,true)).toFixed(3),+(SPC.fire*T.gun*nb(Q,false)/nb(M,false)).toFixed(3)],aa:+(aa(Q)/aa(M)*T.aa).toFixed(3),hp:SPC.hp*T.hpk};}}};
Object.assign(sh_PAL,{xHdA:["#59626a",1],xHdW:["#7d705c",2],xHdP:["#4c5358",3]});
// ---------- numbers (first guesses, to be settled by test fights when the missions are made) ----------
// main:null and arm "mv": no big guns, thin plating. Speeds and healths stand in the order the real ships had.
Object.assign(NV.ships,{
 freighter:{n:"Freighter",hp:2400,sp:5,turn:.1,size:.95,oil:0,cost:20,aa:.5,arm:"mv",main:null,sec:"g5",sink:34,shore:40},
 tanker:{n:"Tanker",hp:2800,sp:6,turn:.085,size:1.1,oil:0,cost:30,aa:.55,arm:"mv",main:null,sec:"g5",sink:38,shore:45},
 transport:{n:"Troop Transport",hp:3200,sp:7.5,turn:.1,size:1.05,oil:0,cost:40,aa:.9,arm:"mv",main:null,sec:"g5",sink:36,shore:40}});
for(const k in NV.armor){const A=NV.armor[k];if(A&&typeof A==="object"&&A.ca!=null&&A.mv==null)A.mv=Math.max(1,A.dd||1);}
Object.assign(SEA.T,{
 freighter:{n:"Freighter",s:"fr",sp:5,R:104,rd:3,ls:.4,ac:.35,len:48,off:72,see:300,sc:0,sr:0},
 tanker:{n:"Tanker",s:"tk",sp:6,R:116,rd:3.2,ls:.4,ac:.35,len:57,off:78,see:300,sc:0,sr:0},
 transport:{n:"Troop Transport",s:"tp",sp:7.5,R:104,rd:2.6,ls:.38,ac:.45,len:54,off:78,see:330,sc:0,sr:0}});
Object.assign(SEA.K,{fr:"freighter",tk:"tanker",tp:"transport"});
Object.assign(SDFX.crew,{freighter:6,tanker:6,transport:14});if(typeof SD!=="undefined"&&SD.sink)Object.assign(SD.sink,{freighter:42,tanker:44,transport:42});
if(typeof SPC!=="undefined"){SPC.ships.hood={k:"battleship",n:"uk",name:"Hood",au:{speed:1.1},txt:"Ships nearby are 10% faster",mis:1};SPC.tune.hood={gun:1.35,hpk:.95,aa:.6};}
// plan view icons for the fleet list, and the shapes fetched before a battle that needs them
{const I0=SV.icon;SV.icon=function(px,py,k,c){if(k!=="freighter"&&k!=="tanker"&&k!=="transport")return I0.call(this,px,py,k,c);
  const P={freighter:[[-13,0],[-11,5],[11,5],[14,-1],[8,0],[8,-5],[7,-5],[7,0],[3,0],[3,-4],[1,-4],[1,-7],[-2,-7],[-2,-3],[-3,0],[-7,0],[-7,-5],[-8,-5],[-8,0]],tanker:[[-14,-1],[-12,5],[12,5],[15,-1],[11,1],[6,1],[6,-4],[2,-4],[2,1],[-6,1],[-6,-3],[-8,-3],[-8,-7],[-10,-7],[-10,-3],[-13,-2]],transport:[[-13,-1],[-11,5],[11,5],[14,-2],[8,-1],[8,-6],[7,-6],[7,-1],[5,-1],[4,-4],[1,-4],[1,-7],[-2,-7],[-2,-4],[-4,-3],[-5,-1],[-8,-1],[-8,-6],[-9,-6],[-9,-1]]}[k],x=this.x;
  x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(px+a,py+b):x.moveTo(px+a,py+b));x.closePath();x.fillStyle=c;x.strokeStyle="#000c";x.lineWidth=2.5;x.stroke();x.fill();};
 const O0=SV.open;SV.open=function(o){const L=new Set;for(const s of["p","e"])for(const q of o[s].ships){const k=Array.isArray(q)?q[2]&&q[2].sp||q[0]:q;if(CSH.names.includes(k)&&!NV.mounts[k])L.add(k);}if(!L.size)return O0.call(this,o);CSH.load([...L]).then(()=>O0.call(this,o));return true;};}
// pictures for the buttons that pick all freighters, tankers or transports
{const E0=emIc;emIc=function(k){return k==="ship"||!/^(fr|tk|tp)$/.test(k)?E0(k):'<em class="pi" style="background:url(ships3d/ic_'+k+'.webp) center/100% 100% no-repeat"></em>';};}

{const l0=M2B.load;M2B.load=async function(){await l0.call(M2B);if(G&&G.ld)await CSH.load(["transport"]);};}
