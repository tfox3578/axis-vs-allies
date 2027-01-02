// Sea battles without any drawing: the sea map, sailing, formations, fog of war and scout planes. State is plain data in SB, so it can be saved.
// Distances are map metres, times seconds of battle time. Ships are drawn at SEA.k of their real size.
let SB=null;
const SEA={k:.36,cell:40,
 // off = how far she keeps from the shore: the shallows would tear her bottom out
 // Turning after the real ships (diameter of the circle at full rudder: Iowa 814 yards, 2.7 of her lengths; Fletcher 950 yards). A battleship turns in few ship lengths but answers the
 // rudder late and loses much of her way; a destroyer answers at once and keeps her speed. The destroyer's circle is drawn tighter than the real one, for play.
 // sp top speed, R radius of the tightest circle, rd seconds the rudder takes to bite, ls share of her speed lost in it, ac how quickly she gathers way, len on the map, see how far the lookouts see, sc scout planes, sr how far those fly
 T:{battleship:{n:"Battleship",s:"bb",sp:11,R:104,rd:3.2,ls:.42,ac:.5,len:80,off:95,see:430,sc:1,sr:2500},carrier:{n:"Carrier",s:"cv",sp:14.5,R:126,rd:3.4,ls:.38,ac:.55,len:90,off:95,see:380,sc:3,sr:3400},cruiser:{n:"Cruiser",s:"ca",sp:14,R:108,rd:2,ls:.33,ac:.8,len:68,off:84,see:470,sc:1,sr:2700},destroyer:{n:"Destroyer",s:"dd",sp:17,R:100,rd:1.1,ls:.25,ac:1.3,len:42,off:72,see:530,sc:0,sr:0}},
 K:{bb:"battleship",cv:"carrier",ca:"cruiser",dd:"destroyer"},
 // where the crane and the scout's catapult stand on the model (metres from amidships, x forward, z to starboard): b foot of the crane, c the plane on the catapult [x, z, height, heading], w where she comes alongside
 cr:{battleship:{b:[-111.5,0],c:[-101.7,8.76,8.9,.35],w:[-112.5,14.4]},cruiser:{b:[-8.3,3.2],c:[-2.5,-1.5,9.32,-1.571],w:[-6,15.2]}},
 pl:{sp:62,see:360,see2:300,loiter:40,rest:35},ghost:75};
// maps: count and size of islands (one half; the other half is mirrored so that neither side is favoured), look
// which waters a sea zone of the world map is fought in
const seaMapOf=n=>SLD.WS[n]||(/North Sea|Baltic|Norwegian|Barents|Kara|Denmark Strait|Labrador|Hudson|Channel|Approaches|Okhotsk|Bering|Alaska|Beaufort|Baffin|Arctic|Laptev|Siberian|Chilean|Kuril/.test(n)?"fjord":/Mediterranean|Adriatic|Black Sea|Caspian|Red Sea|Persian|Portugal|Canary|Aegean/.test(n)?"med":/Caribbean|Java|South China|Siam|East China|Philippine|Celebes|Banda|Arafura|Coral|Andaman|Bismarck|Line Islands|South Pacific|Central Pacific|Sea of Japan|Yellow|Mozambique|Mascarene|Coast of Japan/.test(n)?"coral":"ocean");
const SMAPS={
 ocean:{n:"Open Ocean",d:"Nothing but water. Whoever scouts best strikes first.",isl:[],look:"deep"},
 coral:{n:"Coral Islands",d:"Pacific islands with beaches and reefs. Plenty of places to hide a carrier.",isl:[[230,150],[150,90],[190,120],[110,70]],mid:170,look:"coral"},
 fjord:{n:"Northern Isles",d:"Grey water and steep rock. The gaps between the islands are narrow.",isl:[[250,170],[170,110],[140,90],[120,70],[100,60]],mid:0,look:"north"},
 med:{n:"Mediterranean",d:"A few large dry islands with open lanes between them.",isl:[[330,220],[190,120]],mid:240,look:"med"}};
const sWrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),sCl=(v,a,b)=>v<a?a:v>b?b:v;
const sR=()=>{SB.sd=(SB.sd*16807)%2147483647;return(SB.sd-1)/2147483646;};
if(typeof SPC!=="undefined")Object.assign(SEA.cr,SPC.cr); // special: cranes and catapults of the named ships
// special: the name to show for a ship ("Yamato", else "Battleship"), and the same inside a sentence
const sName=s=>s.sp&&NV.sp&&NV.sp[s.sp]?NV.sp[s.sp].name:SEA.T[s.k].n,sNm=s=>s.sp&&NV.sp&&NV.sp[s.sp]?NV.sp[s.sp].name:SEA.T[s.k].n.toLowerCase();
const sType=s=>SEA.T[s.k],sShip=id=>SB.nv.ships.find(s=>s.id===id),sMine=()=>SB.nv.ships.filter(s=>s.s==="p"&&nv_live(s));
// ---------- islands ----------
// how far the shore is from the middle of island I in the direction of the point; islands are rough ovals
const sRim=(I,x,y)=>{if(I.g)return 1+SLD.off(I,x,y)/120;/* real coast, seamaps.js */const dx=x-I.x,dy=y-I.y,c=Math.cos(I.a),n=Math.sin(I.a),u=(dx*c+dy*n)/I.r,v=(-dx*n+dy*c)/I.q,a=Math.atan2(v,u);let w=1;for(let i=0;i<5;i++)w+=I.w[i]*Math.sin((i+2)*a+I.p[i]);return Math.hypot(u,v)/w;};// 1 = on the shoreline, less = inland
const sOff=(I,x,y)=>(sRim(I,x,y)-1)*Math.min(I.r,I.q);// about how many metres of water there are to the shore (negative on land)
function sBlock(x,y,pad=0){for(const I of SB.isl)if(Math.abs(x-I.x)<I.R+pad&&Math.abs(y-I.y)<I.R+pad&&sOff(I,x,y)<pad)return I;return null;}
function sLine(x0,y0,x1,y1,pad){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/22);for(let i=0;i<=n;i++)if(sBlock(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,pad))return false;return true;}
function sIsle(x,y,r,q){const w=[],p=[];for(let i=0;i<5;i++){w.push((.13/(i*.55+1))*(.4+sR()*.8));p.push(sR()*6.283);}return{x,y,r,q,a:sR()*6.283,w,p,s:1+Math.floor(sR()*1e6),R:Math.max(r,q)*1.35};}
// o: {map, seed, p:{n,ships:[["battleship",hp]..]}, e:{...}}
const sTp=q=>(Array.isArray(q)?q[0]:q)==="transport";
function sNew(o){const nw=L=>o.war?L.filter(q=>!sTp(q)).length:L.length,cnt=Math.max(nw(o.p.ships),nw(o.e.ships)),M=SMAPS[o.map]||SMAPS.ocean,big=cnt>8||M.real,w=big?4400:cnt>4?3700:3200,h=Math.round(w*.75);
 SB={v:1,t:0,id:1,sd:(o.seed||Math.floor(Math.random()*1e6))+17,map:SMAPS[o.map]?o.map:"ocean",w,h,isl:[],nv:nv_new(),fleets:[],planes:[],con:{p:{},e:{}},lost:[],esc:[],war:o.war||null,tgt:o.target||0,n:{p:o.p.n,e:o.e.n},over:null,ai:{t:0},test:o.test?1:0};SB.nv.seed=(SB.sd*104729+12345)%2147483646+1;SB.nv.dseed=(SB.sd*7919+90210)%2147483646+1;for(let i=0;i<9;i++)sR();
 // islands: a random spot in the left half, its mirror image in the right half; room is kept for the fleets to start and to pass
 const ok=(x,y,r)=>SB.isl.every(I=>Math.hypot(I.x-x,I.y-y)>I.R+r+230);if(M.mid){const r=M.mid;SB.isl.push(sIsle(w/2,h/2,r,r*(.6+sR()*.3)));}
 const SF=M.real?SLD.set(M,o):null;for(const[r,q]of M.isl||[])for(let t=0;t<90;t++){const R=Math.max(r,q)*1.35,x=w*.25+sR()*w*.23,y=R+90+sR()*(h-2*R-180);if(!ok(x,y,R)||w/2-x<R+90&&Math.abs(y-h/2)<R+90)continue;const I=sIsle(x,y,r,q);SB.isl.push(I,{...I,x:w-x,y:h-y,a:I.a+Math.PI,w:I.w.slice(),p:I.p.slice()});break;}
 for(const s of["p","e"]){const L=o[s].ships,x=SF?SF[s][0]*w:s==="p"?w*.1:w*.9,a=SF?SF[s][2]:s==="p"?0:Math.PI,S=L.map(q=>{const[k,hp,w]=Array.isArray(q)?q:[q,1],T=SEA.T[k];const h=nv_ship(s,w&&w.n||o[s].n,k,0,0,a,{ext:1,ai:s==="e"?1:0,skill:o.diff==="easy"||o.diff==="recruit"?"easy":o.diff==="hard"?"hard":"normal",...(w&&w.sp?{sp:w.sp}:{})/* special: ["battleship",1,{sp:"iowa"}] */});h.hp=h.mx*(hp??1);const crew_=s==="e"&&o.diff&&!o.target;h.fl=0;if(w&&w.vt||o[s].vt)h.vt=1; /* proximity fuses */if(h.air)h.air.screen=1;if(s==="e"&&o.target){h.mute=1;h.ai=0;if(h.air)h.air.screen=0;}if(w)h.wid=w.wid;if(o.war&&k==="transport")h.cvy=1; /* the admiral fights with his warships; the transports of the world war keep behind them */const og=o[s].org??1;h.mul.rof=og;h.mul.launch=og;if(crew_)nv_crew(h);h.sct=Array(T.sc).fill(0);if(typeof sd_load==="function"&&w&&w.dm)sd_load(h,{...w.dm,hp:hp??1});return h;});sOrder(S,x,SF?SF[s][1]*h:h/2,{form:"screen",a,put:1});}
 for(const s of["p","e"])if(ADM[o[s].n])adSet(s,o[s].n,o[s].adm??adPick(o[s].n));
 sSee();return SB;}
// ---------- finding the way round islands ----------
function sPath(x0,y0,x1,y1,pad=112){if(sLine(x0,y0,x1,y1,pad))return[[x1,y1]];const C=SEA.cell,nx=Math.ceil(SB.w/C),ny=Math.ceil(SB.h/C),id=(i,j)=>j*nx+i;
 let B=sPath.b;if(!B||B.sb!==SB){B=sPath.b={sb:SB,g:new Uint8Array(nx*ny)};for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)B.g[id(i,j)]=sBlock((i+.5)*C,(j+.5)*C,pad)?1:0;}
 const near=(x,y)=>{let i=sCl(x/C|0,0,nx-1),j=sCl(y/C|0,0,ny-1);if(!B.g[id(i,j)])return id(i,j);let b=-1,bd=1e9;for(let v=-9;v<=9;v++)for(let u=-9;u<=9;u++){const a=i+u,c=j+v;if(a<0||c<0||a>=nx||c>=ny||B.g[id(a,c)])continue;const d=u*u+v*v;if(d<bd){bd=d;b=id(a,c);}}return b;};
 const A=near(x0,y0),Z=near(x1,y1);if(A<0||Z<0)return[[x1,y1]];const g=new Float32Array(nx*ny).fill(1e9),from=new Int32Array(nx*ny).fill(-1),H=[[0,A]],zx=Z%nx,zy=Z/nx|0,h=q=>Math.hypot(q%nx-zx,(q/nx|0)-zy);g[A]=0;
 const push=e=>{let i=H.length;H.push(e);while(i){const p=(i-1)>>1;if(H[p][0]<=e[0])break;H[i]=H[p];i=p;}H[i]=e;},pop=()=>{const r=H[0],e=H.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=e[0])break;H[i]=H[c];i=c;}H[i]=e;}return r;};
 const done=new Uint8Array(nx*ny);while(H.length){const q=pop()[1];if(done[q])continue;done[q]=1;if(q===Z)break;const i=q%nx,j=q/nx|0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v)continue;const a=i+u,c=j+v;if(a<0||c<0||a>=nx||c>=ny)continue;const k=id(a,c);if(B.g[k]||(u&&v&&(B.g[id(a,j)]||B.g[id(i,c)])))continue;const d=g[q]+(u&&v?1.414:1);if(d<g[k]){g[k]=d;from[k]=q;push([d+h(k),k]);}}}
 if(!done[Z])return[[x1,y1]];const P=[];for(let q=Z;q>=0;q=from[q])P.push([(q%nx+.5)*C,((q/nx|0)+.5)*C]);P.reverse();if(!sBlock(x1,y1,pad))P.push([x1,y1]);
 const O=[];let c=[x0,y0],i=0;while(i<P.length){let j=P.length-1;while(j>i&&!sLine(c[0],c[1],P[j][0],P[j][1],pad-14))j--;O.push(P[j]);c=P[j];i=j+1;}return O;}
// ---------- formations ----------
// "battle" is the line for an attack: the big ships lead and take the fire, the small ones follow
const SFORM={screen:["Screen","Destroyers all round, cruisers beside the big ships. The ring stays together, also in an attack: with four escorts, anti-aircraft fire is more than three times as strong, dive bombers hit a third less, and torpedo planes drop from farther away and miss more. An escort that is badly damaged no longer counts"],line:["Line","One behind the other in the leader's wake. In an attack the whole line turns its side to the enemy"],wide:["Spread","Side by side: covers the most sea. In an attack every type goes to the range of its own guns"]};
function sSlots(L,form){const by=k=>L.filter(s=>sType(s).s===k),bb=by("bb"),cv=by("cv"),ca=by("ca"),dd=by("dd"),mv=L.filter(s=>["fr","tk","tp"].includes(sType(s).s))/* merchant ships, cargoships.js */,P=new Map(),mid=(i,n,d)=>(i-(n-1)/2)*d;
 if(form==="line"||form==="battle")[...bb,...ca,...dd,...mv,...cv].forEach((s,i,A)=>{const x=A.slice(0,i).reduce((q,b)=>q+sType(b).len+36,0);P.set(s.id,[-x-sType(s).len/2,0]);});
 else if(form==="wide"){const A=[],F=[...bb,...ca,...dd,...mv];F.forEach((s,i)=>i%2?A.push(s):A.unshift(s));A.forEach((s,i)=>P.set(s.id,[0,mid(i,A.length,175)]));cv.forEach((s,i)=>P.set(s.id,[A.length?-320:0,mid(i,cv.length,190)]));}
 else{const two=(A,x,d)=>A.forEach((s,i)=>P.set(s.id,[x-(i>>1)*150,A.length%2&&i===A.length-1?0:(i%2?1:-1)*d/2]));two(bb,40,150);const back=bb.length?-150-((bb.length-1)>>1)*150:0;two(cv,back,190);
  // a convoy sails in columns three abreast, behind the big ships
  if(mv.length){const x0=bb.length||cv.length?Math.min(...[...P.values()].map(v=>v[0]))-140:0,nc=mv.length<3?mv.length:mv.length===4?2:3;mv.forEach((s,i)=>P.set(s.id,[x0-Math.floor(i/nc)*125,mid(i%nc,Math.min(nc,mv.length-Math.floor(i/nc)*nc),105)]));const m=[...P.values()].reduce((q,v)=>[Math.min(q[0],v[0]),Math.max(q[1],v[0])],[1e9,-1e9]),c=(m[0]+m[1])/2;for(const v of P.values())v[0]-=c;}
  const sd=bb.length||cv.length||mv.length;ca.forEach((s,i)=>P.set(s.id,sd?[60-(i>>1)*170,(i%2?1:-1)*(bb.length>1||cv.length>1?205:125)]:[0,mid(i,ca.length,150)]));
  // destroyers all round, evenly, the first ones ahead: whichever way the fleet turns, somebody is there
  const far=Math.max(0,...[...P.values()].map(v=>Math.hypot(v[0],v[1]))),r=sd||ca.length?Math.max(155,far+62):0;dd.forEach((s,i)=>{const n=dd.length,a=n<3?mid(i,n,1.3):(i+.5)*2*Math.PI/n;P.set(s.id,r?[Math.cos(a)*r,Math.sin(a)*r]:[0,mid(i,n,110)]);});}
 if(form==="line"||form==="battle"||form==="screen")return P;// a line is led by its first ship, a screen has the big ships in the middle
 // the tapped point is the middle of the formation
 let mx=0,n=0;for(const v of P.values()){mx+=v[0];n++;}mx/=n||1;for(const v of P.values())v[0]-=mx;return P;}
// slots are laid out by type; ships of one type then take the place on their own side, so that they do not cross
function sAssign(L,P,x,y,a){const c=Math.cos(a),n=Math.sin(a),side=s=>-(s.x-x)*n+(s.y-y)*c;for(const k in SEA.K){const A=L.filter(s=>sType(s).s===k);if(A.length<2)continue;const Q=A.map(s=>P.get(s.id)).sort((u,v)=>u[1]-v[1]||v[0]-u[0]);A.slice().sort((u,v)=>side(u)-side(v)).forEach((s,i)=>P.set(s.id,Q[i]));}}
// send ships to x,y. o.form: formation, o.a: heading at the end, o.put: place them there at once, o.add: go there after the present course
function sOrder(L,x,y,o={}){L=L.filter(s=>nv_live(s));if(!L.length)return null;x=sCl(x,40,SB.w-40);y=sCl(y,60,SB.h-60);const I=sBlock(x,y,112);if(I&&I.g&&!o.put)[x,y]=SLD.push(I,x,y,118);else if(I&&!o.put){const d=Math.atan2(y-I.y,x-I.x);let r=0;while(r<900&&sBlock(I.x+Math.cos(d)*r,I.y+Math.sin(d)*r,118))r+=20;x=sCl(I.x+Math.cos(d)*r,60,SB.w-60);y=sCl(I.y+Math.sin(d)*r,60,SB.h-60);}
 const old=SB.fleets.find(f=>f.id===L[0].fl),same=old&&old.ids.length===L.length&&L.every(s=>s.fl===old.id);
 if(o.add&&same&&old.path.length){const e=old.path[old.path.length-1];old.path.push(...sPath(e[0],e[1],x,y));return old;}
 const form=o.form||(same?old.form:L.length>1?(old&&old.form)||"screen":"screen");for(const f of SB.fleets)f.ids=f.ids.filter(i=>!L.some(s=>s.id===i));SB.fleets=SB.fleets.filter(f=>f.ids.length);
 let cx=0,cy=0;for(const s of L){cx+=s.x/L.length;cy+=s.y/L.length;}if(o.put){cx=x;cy=y;}const path=o.put?[]:sPath(cx,cy,x,y),a=o.put?o.a:Math.atan2(path[0][1]-cy,path[0][0]-cx),P=sSlots(L,form),ln=form==="line"||form==="battle",f={id:SB.id++,s:L[0].s,ids:L.map(s=>s.id),form,path,x:cx,y:cy,a,fa:o.a??null,sp:Math.min(...L.map(s=>sType(s).sp))*(L.length>1?.92:1),slots:{}};if(ln&&same&&old.form===form&&!o.put){Object.assign(f,{x:old.x,y:old.y,a:old.a,tr:old.tr,path:sPath(old.x,old.y,x,y)});}else if(ln&&!o.put){let u=-1e9;for(const s of L)u=Math.max(u,(s.x-cx)*Math.cos(a)+(s.y-cy)*Math.sin(a));f.x+=Math.cos(a)*u;f.y+=Math.sin(a)*u;}
 if(!o.put&&!ln)sAssign(L,P,cx,cy,a);for(const s of L)f.slots[s.id]=P.get(s.id).map(v=>Math.round(v));if(!o.put&&!ln&&L.length>1)sTurn(f,a);for(const s of L){s.fl=f.id;s.hold=0;if(o.put){const[u,v]=sSlot(f,s);s.x=u;s.y=v;s.a=a;}}SB.fleets.push(f);return f;}
// how well a ship is screened: escorts of her own fleet in screen formation close by (0 to 4)
function sScreen(s){const f=SB.fleets.find(f=>f.id===s.fl);if(!f||f.form!=="screen"||f.ids.length<2)return 0;let n=0;for(const i of f.ids){const o=sShip(i);if(o&&o!==s&&nv_live(o)&&o.hp>o.mx*.4&&(o.k==="destroyer"||o.k==="cruiser")&&Math.hypot(o.x-s.x,o.y-s.y)<380)n++;}return Math.min(4,n);}
function sForm(L,form){for(const f of new Set(L.map(s=>SB.fleets.find(f=>f.id===s.fl)).filter(Boolean))){f.form=form;delete f.tr;delete f.free;const A=f.ids.map(sShip),P=sSlots(A,form);sAssign(A,P,f.x,f.y,f.a);for(const s of A)f.slots[s.id]=P.get(s.id).map(v=>Math.round(v));if(!sLined(f))sTurn(f,f.a);for(const s of A){s.hold=0;}}}
function sStop(L){for(const s of L){sOrder([s],s.x+Math.cos(s.a)*s.v*4,s.y+Math.sin(s.a)*s.v*4);const f=SB.fleets.find(f=>f.id===s.fl);f.path=[];f.x=s.x+Math.cos(s.a)*s.v*3;f.y=s.y+Math.sin(s.a)*s.v*3;f.a=s.a;}}
// where ship s belongs in fleet f right now; a place on land slides in toward the middle
// in a line every ship follows in the wake of the one ahead: the leader's track is kept in f.tr
const sLined=f=>!f.free&&(f.form==="line"||f.form==="battle");// free: already in range and fighting, every ship keeps the place she has
function sTrail(f,back){let x=f.x,y=f.y,h=f.a;const T=f.tr||[];for(let i=T.length-1;i>=0;i--){const dx=x-T[i][0],dy=y-T[i][1],d=Math.hypot(dx,dy);if(d<.5)continue;h=Math.atan2(dy,dx);if(back<=d)return[x-Math.cos(h)*back,y-Math.sin(h)*back,h];back-=d;x=T[i][0];y=T[i][1];}return[x-Math.cos(h)*back,y-Math.sin(h)*back,h];}
// the fleet takes a new course: the pattern turns at once and every ship goes to the nearest place of her kind, instead of the whole thing swinging round like a board
function sTurn(f,a){f.a=a;f.tt=SB.t;const L=f.ids.map(sShip).filter(nv_live),c=Math.cos(a),n=Math.sin(a);for(const k in SEA.K){const A=L.filter(s=>sType(s).s===k),Q=A.map(s=>f.slots[s.id]).filter(Boolean),R=[];for(const s of A)for(const q of Q)R.push([Math.hypot(f.x+q[0]*c-q[1]*n-s.x,f.y+q[0]*n+q[1]*c-s.y),s,q]);R.sort((u,v)=>u[0]-v[0]);const D=new Set(),E=new Set();for(const[,s,q]of R){if(D.has(s)||E.has(q))continue;D.add(s);E.add(q);f.slots[s.id]=q;}
  // swap two ships where that saves way, so that nobody has to cross the whole fleet
  const C=(s,q)=>{const d=Math.hypot(f.x+q[0]*c-q[1]*n-s.x,f.y+q[0]*n+q[1]*c-s.y);return d*d;};for(let r=0;r<3;r++)for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],p=f.slots[a.id],q=f.slots[b.id];if(p&&q&&C(a,q)+C(b,p)<C(a,p)+C(b,q)){f.slots[a.id]=q;f.slots[b.id]=p;}}}}
function sSlot(f,s){if(sLined(f)){const q=f.slots[s.id]||[0,0],p=sTrail(f,Math.max(0,-q[0]));return sBlock(p[0],p[1],70)?[f.x,f.y,f.a]:p;}const q=f.slots[s.id]||[0,0],c=Math.cos(f.a),n=Math.sin(f.a);let k=1,x,y;do{x=f.x+(q[0]*c-q[1]*n)*k;y=f.y+(q[0]*n+q[1]*c)*k;k-=.2;}while(k>-.01&&sBlock(x,y,100));return[sCl(x,35,SB.w-35),sCl(y,35,SB.h-35),f.a];}
// how close two hulls are: their keels as lines, [distance, direction from s to o]
const sHw=s=>sType(s).len*.075;
function sGap(s,o){const h=sType(s).len*.44,k=sType(o).len*.44,A=[Math.cos(s.a),Math.sin(s.a)],B=[Math.cos(o.a),Math.sin(o.a)];let b=[1e9,1,0];const t=(px,py,q,D,l,f)=>{const u=sCl((px-q.x)*D[0]+(py-q.y)*D[1],-l,l),dx=q.x+D[0]*u-px,dy=q.y+D[1]*u-py,d=Math.hypot(dx,dy);if(d<b[0])b=[d,f*dx/(d||1),f*dy/(d||1)];};
 for(const e of[-1,-.33,.33,1]){t(s.x+A[0]*h*e,s.y+A[1]*h*e,o,B,k,1);t(o.x+B[0]*k*e,o.y+B[1]*k*e,s,A,h,-1);}return b;}
// ---------- sailing ----------
function sFleetStep(f,dt){const L=f.ids.map(sShip).filter(s=>nv_live(s));if(!L.length)return;if(!f.path.length){f.go=0;return;}
 // the first ship of a formation that comes to the edge of the map stops all of them where they are, so that nobody bunches up there and turning back is easy (his F9, 2 Jan 2027)
 if(L.length>1&&!f.at&&!f.free){const m=70,c=Math.cos(f.a),n=Math.sin(f.a);if(L.some(s=>s.x<m&&c<-.25||s.x>SB.w-m&&c>.25||s.y<m&&n<-.25||s.y>SB.h-m&&n>.25)){const p=f.path[f.path.length-1],t=Math.atan2(p[1]-f.y,p[0]-f.x);if(Math.abs(sWrap(t-f.a))<1.2){f.path=[];f.go=0;f.x=0;f.y=0;const q=f.ids.map(sShip).filter(nv_live);for(const s of q){f.x+=s.x/q.length;f.y+=s.y/q.length;}delete f.tr;const C=Math.cos(f.a),N=Math.sin(f.a);for(const s of q){const u=s.x-f.x+Math.cos(s.a)*s.v*3,v=s.y-f.y+Math.sin(s.a)*s.v*3;f.slots[s.id]=[Math.round(u*C+v*N),Math.round(-u*N+v*C)];s.hold=1;s.pt=null;}f.edge=1;return;}}}
 let lag=0;for(const s of L){const[x,y]=sSlot(f,s);lag=Math.max(lag,(x-s.x)*Math.cos(f.a)+(y-s.y)*Math.sin(f.a));}
 const p=f.path[0],d=Math.hypot(p[0]-f.x,p[1]-f.y),a=Math.atan2(p[1]-f.y,p[0]-f.x),q=sWrap(a-f.a),tr=sLined(f)?.35:L.length>1?.075:.2;if(L.length>1&&!sLined(f)&&Math.abs(q)>.55&&SB.t-(f.tt??-99)>9)sTurn(f,a);else f.a=sWrap(f.a+sCl(q,-tr*dt,tr*dt));
 if(sLined(f)){lag=0;for(const s of L){const p=sSlot(f,s);lag=Math.max(lag,Math.hypot(p[0]-s.x,p[1]-s.y)*.45);}}const k=lag>260?(sLined(f)?.55:.25):lag>130?.7:1,v=f.sp*k*(Math.abs(q)>1&&(sLined(f)||L.length<2)?.45:1);f.go=v;const st=Math.min(d,v*dt);f.x+=Math.cos(a)*st;f.y+=Math.sin(a)*st;if(sLined(f)){const T=f.tr||(f.tr=[]),e=T[T.length-1];if(!e||Math.hypot(e[0]-f.x,e[1]-f.y)>14){T.push([Math.round(f.x),Math.round(f.y)]);if(T.length>160)T.shift();}}if(d<14)f.path.shift();}
function sSail(s,dt){const T=sType(s),f=SB.fleets.find(f=>f.id===s.fl);let want=0,ang=s.a;const m=(s.slow||1)*nv_fx(s,"speed"),top=T.sp*m;
 if(f){const[x,y,ha]=sSlot(f,s),dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy),mv=f.go>0;
  if(mv){const al=dx*Math.cos(ha)+dy*Math.sin(ha),lk=70+Math.min(80,d*.25);const tx=x+Math.cos(ha)*lk,ty=y+Math.sin(ha)*lk;ang=Math.atan2(ty-s.y,tx-s.x);want=sCl(Math.max(f.go+al*.07,d>90?Math.min(top,f.go+d*.03):0),f.go*.25,top);if(d<350||sLine(s.x,s.y,x,y,T.off))s.pt=null;else if(!s.pt||SB.t>s.ptt){s.pt=sPath(s.x,s.y,x,y);s.ptt=SB.t+4;}if(s.pt&&s.pt.length){ang=Math.atan2(s.pt[0][1]-s.y,s.pt[0][0]-s.x);want=top;if(Math.hypot(s.pt[0][0]-s.x,s.pt[0][1]-s.y)<45)s.pt.shift();}s.hold=0;}
  else if(!s.hold){if(d<T.len*.4||(d<T.R*1.5&&Math.abs(sWrap(Math.atan2(dy,dx)-s.a))>1.1)){s.hold=1;}else{ang=Math.atan2(dy,dx);if(d>160&&!sLine(s.x,s.y,x,y,T.off)){if(!s.pt||!s.pt.length||SB.t>s.ptt){s.pt=sPath(s.x,s.y,x,y);s.ptt=SB.t+4;}ang=Math.atan2(s.pt[0][1]-s.y,s.pt[0][0]-s.x);if(Math.hypot(s.pt[0][0]-s.x,s.pt[0][1]-s.y)<45&&s.pt.length>1)s.pt.shift();}want=sCl(d*.11,2.5,top);}}
 }
 // keep clear of the shore and of other ships: weigh a few directions around the one wanted by how close each would bring her to something
 if((want>.5||s.v>1)&&SB.t<(s.th||0)){ang+=s.da;want=Math.min(want,s.cap);}
 else if(want>.5||s.v>1){const a0=ang;s.th=SB.t+.45+(s.id%5)*.03;s.cap=99;const N=[],L=60+s.v*9,vv=Math.max(s.v,4),big=T.len;for(const o of SB.nv.ships){if(o===s||o.gone)continue;const dx=o.x-s.x,dy=o.y-s.y;if(dx*dx+dy*dy<230000)N.push([dx,dy,Math.cos(o.a)*o.v,Math.sin(o.a)*o.v,(big+sType(o).len)*.29+12,o]);}
  const cost=a=>{let c=0;const ca=Math.cos(a),sa=Math.sin(a);if(!sLine(s.x,s.y,s.x+ca*L,s.y+sa*L,T.off+8))c+=sLine(s.x,s.y,s.x+ca*L*.5,s.y+sa*L*.5,T.off)?2.2:5;
   for(const[dx,dy,ox,oy,r]of N){const vx=ox-ca*vv,vy=oy-sa*vv,w=vx*vx+vy*vy,u=w<.4?0:sCl(-(dx*vx+dy*vy)/w,0,38),d=Math.hypot(dx+vx*u,dy+vy*u);if(d<r)c+=(1.2-d/r)*(1.25-u/38)*3.6;}return c;};
  let b=ang,bc=cost(ang);if(bc>.05){const rs=s.id%2?1:-1;for(const e of[.2,.45,.75,1.1,1.5,2.1,2.8])for(const g of[rs,-rs]){const a=ang+e*g,c=cost(a)+e*.55+Math.abs(sWrap(a-s.a))*.18;if(c<bc-.02){bc=c;b=a;}}ang=b;
   const w0=want;   // whoever is smaller gives way by slowing down
   if(cost(s.a)>1.1)want=Math.min(want,top*.6);for(const[dx,dy,ox,oy,r,o]of N){const f=dx*Math.cos(s.a)+dy*Math.sin(s.a);if(f>0&&Math.hypot(dx,dy)<r*1.7&&(big<sType(o).len||(big===sType(o).len&&s.id>o.id))){const vx=ox-Math.cos(s.a)*s.v,vy=oy-Math.sin(s.a)*s.v;if(dx*vx+dy*vy<0)want=Math.min(want,top*.18);}}if(want<w0)s.cap=want;}s.da=sWrap(ang-a0);
  }
 if(s.v>0)for(const o of SB.nv.ships){if(o===s||o.gone||Math.abs(o.x-s.x)>90||Math.abs(o.y-s.y)>90)continue;{const[g,nx,ny]=sGap(s,o),w=sHw(s)+sHw(o)+3;if(g<w){const e=Math.min(w-g,2.2*dt);s.x-=nx*e;s.y-=ny*e;}}}
 {const e=sDodge(s,dt);if(e!=null){ang=e;want=top;s.da=0;}}if(s.ops)want=Math.min(want,top*.62);
 // hemmed in by the shore: she cannot swing her wide circle there, so she stops and turns on her engines until her bow points at open water
 if(f&&f.go>0&&f.path.length&&!(SB.t<(s.pvx||0))){if(s.pv==null&&sBlock(s.x,s.y,T.off+70)){s.pvx=SB.t+1;const p=f.path[0],I=sBlock(s.x,s.y,T.off+70),d=Math.atan2(p[1]-s.y,p[0]-s.x),o=I.g?SLD.out(I,s.x,s.y):Math.atan2(s.y-I.y,s.x-I.x),far=a=>{let r=40;while(r<420&&!sBlock(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,T.off-16))r+=20;return r;};let b=d,bs=-1e9;for(let i=-8;i<8;i++){const a=d+i*.3927,q=Math.min(400,far(a))/400*2.2+Math.cos(a-d)*.9+Math.cos(a-o)*.25;if(q>bs){bs=q;b=a;}}if(Math.abs(sWrap(b-s.a))>.75)s.pv=sWrap(b);}}
 if(s.pv!=null){const q=sWrap(s.pv-s.a);if(Math.abs(q)<.2||!f||!(f.go>0)){s.pv=null;s.pvx=SB.t+9;}else{s.v+=sCl((Math.abs(q)>.9?0:3)-s.v,-T.ac*3*dt,T.ac*dt);s.r=0;s.a=sWrap(s.a+Math.sign(q)*.16*Math.max(.55,s.turn||1)*dt);const nx=s.x+Math.cos(s.a)*s.v*dt,ny=s.y+Math.sin(s.a)*s.v*dt;if(!sBlock(nx,ny,T.off-12)){s.x=nx;s.y=ny;}s.dr=0;return;}}
 const df=sWrap(ang-s.a);if(Math.abs(df)>1)want=Math.max(want,want>.3?top*.5:0);
 // the circle is as wide at any speed; the rudder needs time to bite, and the ship points a little into the turn while she slides outward
 const rm=s.v/T.R*(s.turn||1),ta=sCl(df/(T.rd*1.5),-rm,rm);s.r=(s.r||0)+(ta-(s.r||0))*Math.min(1,dt/T.rd*1.6);if(want<.3&&s.v<1)s.r*=.8;s.a=sWrap(s.a+s.r*dt);const hard=Math.min(1,Math.abs(s.r)*T.R/Math.max(2,s.v));want*=1-T.ls*hard*hard;s.dr=s.r*T.R/T.sp*.13;
 s.v+=sCl(want-s.v,-T.ac*1.5*dt,T.ac*dt);if(s.v<.05&&want<.3)s.v=0;const ca=s.a-(s.dr||0),nx=s.x+Math.cos(ca)*s.v*dt,ny=s.y+Math.sin(ca)*s.v*dt,I=sBlock(nx,ny,T.off-12);
 if(I){s.v+=sCl(4-s.v,-3*dt,2*dt);const o=I.g?SLD.out(I,s.x,s.y):Math.atan2(s.y-I.y,s.x-I.x);s.a=sWrap(s.a+sCl(sWrap(o-s.a),-.3*dt,.3*dt));s.x+=Math.cos(o)*3.5*dt;s.y+=Math.sin(o)*3.5*dt;}else{s.x=nx;s.y=ny;}s.x=sCl(s.x,20,SB.w-20);s.y=sCl(s.y,20,SB.h-20);}
// ---------- scout planes ----------
const sScouts=s=>s.sct?s.sct.filter(t=>t<=SB.t).length:0;
const sEase=u=>{u=sCl(u,0,1);return u*u*(3-2*u);};
// a spot on the model of ship s, on the map
const sOn=(s,x,z)=>{const c=Math.cos(s.a)*SEA.k,n=Math.sin(s.a)*SEA.k;return[s.x+c*x-n*z,s.y+n*x+c*z];};
function sScout(s,x,y){const i=s.sct?s.sct.findIndex(t=>t<=SB.t):-1;if(i<0||s.gone)return 0;const R=sType(s).sr,d=Math.hypot(x-s.x,y-s.y),k=Math.min(1,R/(d||1));s.sct[i]=1e9;const C=SEA.cr[s.sp]||SEA.cr[s.k]/* special */,q=C?sOn(s,C.c[0],C.c[1]):[s.x,s.y];SB.planes.push({id:SB.id++,scout:1,hp:110,s:s.s,n:s.n,by:s.id,i,x:q[0],y:q[1],a:C?s.a+C.c[3]:s.a,z:C?C.c[2]*SEA.k:4.5,tx:s.x+(x-s.x)*k,ty:s.y+(y-s.y)*k,st:0,t:0});return k<1?2:1;}
// flak and fighters may bring a scout down; the ship has another one ready after two minutes
function sScoutHurt(p,d){if(p.gone)return;p.hp-=Math.max(4,d)*.25;if(p.hp>0)return;p.gone=1;const s=sShip(p.by);if(s&&s.sct)s.sct[p.i]=SB.t+120;nv_ev("pdie",{id:-p.id,x:p.x,y:p.y,z:p.z,a:p.a,t:"d",n:p.n,v:p.sv||24});if(typeof SV!=="undefined"&&SV.on)SV.say(p.s==="p"?"Your scout plane was shot down":"Enemy scout plane shot down");}
function sFly(p,dt){const P=SEA.pl,s=sShip(p.by),tx=p.st===2&&s?s.x:p.tx,ty=p.st===2&&s?s.y:p.ty,d=Math.hypot(tx-p.x,ty-p.y);p.t+=dt;let a=Math.atan2(ty-p.y,tx-p.x);
 if(p.st===0&&d<120){p.st=1;p.t=0;}if(p.st===1){a+=Math.PI/2*sCl(1.9-d/110,0,1.15);if(p.t>P.loiter)p.st=2;}
 const home=()=>{p.gone=1;if(nv_live(s))s.sct[p.i]=SB.t+P.rest;},fl=nv_live(s)&&s.k!=="carrier";
 // floatplanes of battleships and cruisers: down on the water astern, taxi up alongside, and the crane lifts them aboard
 if(p.st>=3){if(!nv_live(s)){p.st=2;p.z=Math.max(p.z,3);return;}const T=sType(s),c=Math.cos(s.a),n=Math.sin(s.a),sd=1,C=SEA.cr[s.sp]||SEA.cr[s.k]/* special */,W=sOn(s,C.w[0],C.w[1]),at=(u,w)=>[s.x+c*u-n*w*sd,s.y+n*u+c*w*sd];
  const to=(q,v,tr)=>{const e=sWrap(Math.atan2(q[1]-p.y,q[0]-p.x)-p.a);p.a=sWrap(p.a+sCl(e,-tr*dt,tr*dt));p.x+=Math.cos(p.a)*v*dt;p.y+=Math.sin(p.a)*v*dt;return Math.hypot(q[0]-p.x,q[1]-p.y);};p.b=(p.b||0)*(1-dt*2);
  if(p.st===3){const q=at(-T.len*.75,T.len*.16+5),e=Math.hypot(q[0]-p.x,q[1]-p.y);to(q,Math.max(s.v+9,Math.min(P.sp,e*.55+s.v+6)),1.7);p.z=Math.max(0,p.z+sCl(Math.max(0,(e-22)*.16)-p.z,-9*dt,6*dt));if(p.z<=.05&&e<30){p.z=0;p.st=4;p.t=0;nv_ev("tsplash",{x:p.x,y:p.y});}else if(p.t>40){p.st=4;p.z=0;p.t=0;}}
  else if(p.st===4){const e0=Math.hypot(W[0]-p.x,W[1]-p.y),q=e0>16?at(C.w[0]*SEA.k-7,C.w[1]*SEA.k+3):W,e=Math.hypot(q[0]-p.x,q[1]-p.y);to(q,s.v+sCl(e*.4,0,9),1.8);if(e0<3||p.t>30){p.st=5;p.t=0;p.ox=(p.x-s.x)*c+(p.y-s.y)*n;p.oy=-(p.x-s.x)*n+(p.y-s.y)*c;p.oa=sWrap(p.a-s.a);}}
  // the crane: 0-3 s the jib swings out over her and the hook comes down, to 7 s up, to 11.5 s round to the catapult, to 13.5 s down onto it
  else{const k=SEA.k,B=C.b,up=C.c[2]+4.5,e=(a,b)=>sEase((p.t-a)/(b-a)),h=p.t<7?up*e(3.2,7):up+(C.c[2]-up)*e(11.5,13.5),A=q=>[Math.atan2(q[1]-B[1],q[0]-B[0]),Math.hypot(q[0]-B[0],q[1]-B[1])],u0=e(0,3),x0=p.ox/k+(C.w[0]-p.ox/k)*u0,z0=p.oy/k+(C.w[1]-p.oy/k)*u0,P0=A([x0,z0]),P1=A(C.c),w=e(7,11.5),th=P0[0]+(P1[0]-P0[0])*w,r=P0[1]+(P1[1]-P0[1])*w,q=sOn(s,B[0]+Math.cos(th)*r,B[1]+Math.sin(th)*r);
   p.x=q[0];p.y=q[1];p.z=h*k;p.b=0;p.a=s.a+p.oa*(1-u0)+C.c[3]*w;p.cr=[th,r];if(p.t>=13.5)home();}
  return;}
 if(p.st===2&&fl&&d<sType(s).len*1.7+20){p.st=3;p.t=0;p.sd=(p.x-s.x)*-Math.sin(s.a)+(p.y-s.y)*Math.cos(s.a)>0?1:-1;return;}
 if(p.st===2&&!fl&&d<22){home();return;}if(p.st===2&&!nv_live(s)){const o=SB.nv.ships.find(q=>q.s===p.s&&nv_live(q)&&q.sct&&q.sct.length);if(o){p.by=o.id;p.i=o.sct.push(1e9)-1;}else{p.gone=1;nv_ev("splash",{x:p.x,y:p.y,sz:.4});return;}}
 const q=sWrap(a-p.a);p.b=(p.b||0)+(sCl(q*1.4,-.7,.7)-(p.b||0))*Math.min(1,dt*3);p.a=sWrap(p.a+sCl(q,-.95*dt,.95*dt));const w=p.st===2&&d<300?Math.max(fl?12:6.5,d*.13):36;p.z+=sCl(w-p.z,-9*dt,8*dt);p.sv=Math.min(P.sp,(p.sv??24)+16*dt);p.x+=Math.cos(p.a)*p.sv*dt;p.y+=Math.sin(p.a)*p.sv*dt;}
// ---------- what each side can see ----------
// a ship sees over open water; islands block the view (not from the air)
const sClear=(x0,y0,x1,y1)=>{for(const I of SB.isl){const dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy,t=l?sCl(((I.x-x0)*dx+(I.y-y0)*dy)/l,0,1):0;if(Math.hypot(x0+dx*t-I.x,y0+dy*t-I.y)>I.R)continue;const n=Math.ceil(Math.sqrt(l)/30);for(let i=1;i<n;i++)if(sRim(I,x0+dx*i/n,y0+dy*i/n)<.8)return false;}return true;};
function sSees(side,x,y,h=1){for(const p of SB.planes)if(p.s===side&&p.st<3&&Math.hypot(p.x-x,p.y-y)<SEA.pl.see*h)return true;for(const p of SB.nv.planes)if(p.s===side&&p.z>5&&Math.hypot(p.x-x,p.y-y)<SEA.pl.see2*h)return true;for(const s of SB.nv.ships)if(s.s===side&&!s.gone&&Math.hypot(s.x-x,s.y-y)<sType(s).see*h&&sClear(s.x,s.y,x,y))return true;return false;}
// contacts: enemy ships seen now, and the place where the others were last seen
function sSee(){const N=[];for(const s of SB.nv.ships){const o=s.s==="p"?"e":"p",C=SB.con[o],was=s.seen;s.seen=!s.gone&&(adSee(s,o)||sSees(o,s.x,s.y,adHide(s)))?1:0;if(!s.seen&&nv_live(s)&&adOn(s.s,"Decoy")){const q=SB.adm[s.s].o;if(!s.gone&&(C[s.id]||sSees(o,s.x,s.y)))C[s.id]={x:sCl(s.x+q[0],60,SB.w-60),y:sCl(s.y+q[1],60,SB.h-60),a:s.a,v:s.v,k:s.k,t:SB.t};}else if(s.seen){if(!was&&!C[s.id]&&s.s==="e"&&nv_live(s))N.push(s);C[s.id]={x:s.x,y:s.y,a:s.a,v:s.v,k:s.k,t:SB.t};}else if(C[s.id]&&SB.t-C[s.id].t>SEA.ghost)delete C[s.id];}
 for(const o of["p","e"])for(const id in SB.con[o])if(!sShip(+id))delete SB.con[o][id];return N;}
function sStep(dt){if(!SB||SB.over)return[];SB.t+=dt;for(const f of SB.fleets)sFleetStep(f,dt);if((SB.sq=(SB.sq||0)-dt)<=0){SB.sq=1;for(const s of SB.nv.ships){s.scr=nv_live(s)?sScreen(s):0;s.bbs=nv_live(s)&&s.k==="battleship"?Math.min(2,SB.nv.ships.filter(o=>o!==s&&o.s===s.s&&o.k==="battleship"&&nv_live(o)&&Math.hypot(o.x-s.x,o.y-s.y)<330).length):0;}}for(const s of SB.nv.ships)if(nv_live(s))sSail(s,dt);nv_step(dt);for(const p of SB.planes)sFly(p,dt);SB.planes=SB.planes.filter(p=>!p.gone);sFight(dt);SB.vt=(SB.vt||0)-dt;if(SB.vt<=0){SB.vt=.4;return sSee();}return[];}
