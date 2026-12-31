// Special ships: eleven named ships, each with a model of her own (shipObj(nation,"yamato") and so on). Original work from general knowledge of the ships' plans and photographs.
// Load after ships.js. Everything here starts with sp_ ; the builders are added to sh_BLD / SHIP under the ship's key (see specials.js for the rules and numbers).
// Same frame as ships.js: x forward, y up, z to starboard, real metres, waterline y=0.
// Paint: a special ship keeps her nation's material; while she is built sp_P swaps colour keys (map) and may repaint by place (at), so camouflage costs no extra material.
// Symbols: only what the generic ships carry (deck emblem by the deck shader or the carrier's deck sign, the ensign). No other insignia.
Object.assign(sh_PAL,{x5N:["#4c5c74",1],x20B:["#4b5a6d",2],x20F:["#485869",5],x20S:["#4d5b6b",3],xKu:["#575e63",1],xKuD:["#4b5257",3],xDk:["#474e53",1],xBk:["#18191b",1],xWh:["#d4d4ca",1],xDeL:["#8d9597",1],
  xItL:["#b7bcbe",1],xItD:["#566068",1],xItW:["#d9dad2",1],xUkD:["#46525e",1],xUkM:["#7b858c",1],xUkL:["#a9b0b3",1],xUkB:["#5d7386",1],xSu:["#5f6c77",1],xSuD:["#4a5560",1],xRed:["#7a2a22",3],xTeak:["#8f7a5c",2],xHin:["#a5936f",2]});
let sp_P=null;
{const c0=sh_Kit.prototype.color,t0=Kit.prototype.tri;
 sh_Kit.prototype.color=function(k){return c0.call(this,sp_P&&sp_P.map[k]||k);};
 sh_Kit.prototype.tri=function(k,a,b,c){if(sp_P&&sp_P.at&&this.spH){const p=a.clone().add(b).add(c).divideScalar(3).applyMatrix4(this.m);k=sp_P.at(k,p.x,p.y,p.z)||k;}return t0.call(this,k,a,b,c);};}
// register a builder with the ship's paint. paint: {map:{key:key}, bands:[...], hy}
const sp_SHIPS=[];
function sp_def(name,paint,fn){sp_SHIPS.push(name);sh_BLD[name]=()=>{const o=sp_P;sp_P={id:name,map:paint.map||{},at:paint.bands?sp_bandAt(paint.bands,paint.hy||7):null,paint};try{const d=fn();d.sp=name;return d;}finally{sp_P=o;}};SHIP[name]=(st,o={})=>sh_def(name,o.lod);}
const sp_kit=()=>{const k=new sh_Kit();k.spH=1;return k;};
const sp_cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// camouflage bands. One band: [colour key, x aft at the waterline, x fore at the waterline, x aft at height hy, x fore at height hy, {e: side 1/-1 (both if left out), sup:1 carries on over the upperworks (2: upperworks only), y0,y1: only between these heights}]
// Close up the hull bands are thin sheets laid on the plating (sp_bandDecal, drawn with the marks); far away and on the upperworks the faces themselves change colour.
const sp_HULLK={hullA:1,hullB:1,hullC:1};
const sp_bandAt=(B,hy)=>(k,x,y,z)=>{const hull=sp_HULLK[k];if(!hull&&k!=="sup"&&k!=="gun")return null;if(hull&&(!sh_LOD||y<.55))return null;const u=y/hy;let r=null;for(const b of B){const o=b[5]||{};if(!hull&&!o.sup||o.e&&o.e*z<0||o.y0!=null&&y<o.y0||o.y1!=null&&y>o.y1||hull&&o.sup===2)continue;if(x>=b[1]+(b[3]-b[1])*u&&x<=b[2]+(b[4]-b[2])*u)r=b[0];}return r;};
function sp_bandDecal(m,H,B,hy){let bi=0;for(const b of B){const o=b[5]||{},off=.045+.014*bi++;if(o.sup===2)continue;for(const e of o.e?[o.e]:[1,-1]){const nu=7,xm=(b[1]+b[2]+b[3]+b[4])/4,top=Math.min(o.y1??99,Math.max(H.dy(b[1]),H.dy(b[2]),H.dy(b[3]),H.dy(b[4]),H.dy(xm))),y0=Math.max(.58,o.y0??0),nx=Math.max(1,Math.ceil(Math.max(b[2]-b[1],b[4]-b[3])/5));
    const pt=(i,j)=>{const yj=y0+(top-y0)*j/nu,u=yj/hy,x=sh_lerp(sh_lerp(b[1],b[3],u),sh_lerp(b[2],b[4],u),i/nx),xc=sp_cl(x,-H.L/2+.4,H.L/2-.2),F=H.frame(xc,Math.min(yj,H.dy(xc)-.04),e);return[F.p.addScaledVector(F.n,off),F.n];};
    for(let j=0;j<nu;j++)for(let i=0;i<nx;i++){const[a,n]=pt(i,j),[c]=pt(i+1,j),[d]=pt(i+1,j+1),[f]=pt(i,j+1);if(!(a.distanceTo(d)>=.05)||!isFinite(a.x+c.x+d.x+f.x+a.z+c.z+d.z+f.z+n.x+n.z))continue;m.face(b[0],[a,c,d,f],n);}}}}
// ---------- gun mounts ----------
// gunhouses of the special ships (see sh_gunhouse): built once per ship, so that each takes her own paint
const sp_GUN={
  us16:{W:11.4,Lf:5.5,Lr:-7.6,H:3.05,nb:3,sp:3.05,bl:13.6,r:.3,ring:5.4,rf:1,rafts:1,tr:1.7},
  ya18:{W:12.6,Lf:6.2,Lr:-8.6,H:3.5,nb:3,sp:3.25,bl:13.8,r:.345,ring:6.1,rf:1,tr:1.9,rfx:-4.6},
  ya6:{W:6.8,Lf:3.5,Lr:-4.9,H:2.5,nb:3,sp:1.55,bl:8,r:.125,ring:3.2,rf:1,tr:1.1,sl:1.5,ins:.16},
  uk15:{W:9.2,Lf:4.7,Lr:-5.6,H:2.75,nb:2,sp:2.55,bl:10.6,r:.3,ring:4.75,tr:1.6,rf:1,rfx:-3.2,sl:1.7},
  de15:{W:10.4,Lf:5.1,Lr:-7.3,H:3.1,nb:2,sp:3.6,bl:12.6,r:.3,ring:5.2,rf:1,tr:1.7,rfx:-5.2,sl:2.1,cf:1.5},
  de8:{W:6.4,Lf:3.3,Lr:-4.9,H:2.45,nb:2,sp:2.1,bl:8.6,r:.165,ring:3.2,rf:1,tr:1.2,rfx:-3.4,sl:1.6,ins:.16,cf:1.4},
  de6:{W:5.6,Lf:2.9,Lr:-3.6,H:2.5,nb:2,sp:1.7,bl:6,r:.125,ring:2.7,rf:1,tr:1,sl:1.4,ins:.16,rfx:-2.3,skirt:.35},
  de4:{W:3.6,Lf:1.5,Lr:-2.2,H:2.2,nb:2,sp:.9,bl:4.6,r:.085,ring:1.9,tr:.8,sl:.9,ins:.5,wf:1.3,cf:.6,rc:.3,skirt:.3,hatch:[],hoods:0},
  it15:{W:10.6,Lf:5.3,Lr:-6.9,H:3,nb:3,sp:2.75,bl:13.4,r:.29,ring:5.2,rf:1,tr:1.7,rfx:-4.3},
  it8:{W:5.7,Lf:3.1,Lr:-3.9,H:2.35,nb:2,sp:1.0,bl:7.9,r:.16,ring:2.95,rf:1,tr:1.1,sl:1.5,ins:.16},
  it6:{W:6.4,Lf:3.3,Lr:-4.4,H:2.35,nb:3,sp:1.4,bl:7.2,r:.12,ring:3.05,rf:1,tr:1.1,sl:1.5,ins:.16},
  it35:{W:2.7,Lf:1.5,Lr:-1.5,H:2.3,nb:1,sp:0,bl:3.6,r:.075,ring:1.5,tr:.7,sl:1.2,ins:.45,wf:.75,cf:.9,rc:.6,skirt:.3,hatch:[],hoods:0},
  it4:{W:3.4,Lf:1.3,Lr:-1.9,H:2.1,nb:2,sp:.8,bl:3.9,r:.08,ring:1.8,tr:.7,sl:.8,ins:.5,wf:1.2,cf:.6,rc:.3,skirt:.3,hatch:[],hoods:0},
  su12:{W:9.6,Lf:4.7,Lr:-5.6,H:2.55,nb:3,sp:2.25,bl:12.2,r:.245,ring:4.75,tr:1.6,sl:1.5,hoods:0},
  dp5:{W:4.3,Lf:2.3,Lr:-2.5,H:2.7,nb:2,sp:1.25,bl:4.6,r:.095,ring:2.05,tr:.9,sl:1.25,ins:.2,wf:1.55,cf:.8,rc:.5,skirt:.3,hatch:[[-1,0]]},
  uk45:{W:4.6,Lf:2.3,Lr:-2.3,H:1.5,nb:2,sp:1.1,bl:4.4,r:.09,ring:2.3,tr:.9,sl:.5,ins:.9,wf:1.5,cf:.7,rc:1,skirt:.25,hatch:[],hoods:0},
  uk4:{W:3.7,Lf:1.4,Lr:-2.1,H:2.3,nb:2,sp:.85,bl:4.2,r:.08,ring:1.9,tr:.75,sl:.8,ins:.5,wf:1.35,cf:.6,rc:.3,skirt:.3,hatch:[],hoods:0},
  us5s:{W:2.6,Lf:.9,Lr:-1.3,H:1.5,nb:1,sp:0,bl:4.5,r:.095,ring:1.5,tr:.5,sl:.3,ins:.3,wf:.9,cf:.5,rc:.3,skirt:.25,hatch:[],hoods:0},
  jp5:{W:4,Lf:1.5,Lr:-2.3,H:2.4,nb:2,sp:.95,bl:4.4,r:.09,ring:2,tr:.8,sl:.9,ins:.55,wf:1.45,cf:.6,rc:.35,skirt:.3,hatch:[],hoods:0},
  cas:{W:3,Lf:1.2,Lr:-1.2,H:2,nb:1,sp:0,bl:5.4,r:.11,ring:1.5,tr:.6,sl:.4,ins:.25,wf:1.1,cf:.4,rc:.25,skirt:.1,hatch:[],hoods:0}};
const sp_mount=t=>{const id="sp|"+sp_P.id+"|"+t+"|"+sh_LOD;if(sh_GUN[id])return sh_GUN[id];const T=sh_gunhouse(sp_GUN[t]);T.sk=sp_GUN[t].skirt||.45;return sh_GUN[id]=T;};
// a mount on its barbette or pedestal: base at x,y,z, bh = height of the barbette. o.sec: secondary (aims by itself), o.arc, o.el, o.rk barbette radius factor, o.nb: no barbette
function sp_tur(k,P,gun,nm,x,y,z,bh,yaw,o={}){const T=sp_mount(gun),R=T.ring*(o.rk||1.085),sec=o.sec?1:0;if(!o.nb)k.turn("sup",[x,y,z],"y",[[-.2,R],[bh,R],[bh,0]],sh_LOD?10:sec?14:28);
  P.push({name:(sec?"sec":"turret")+nm,type:sec?"sec":"turret",key:gun,k:T.k,g:T.g,at:[x,y+bh+T.sk,z],yaw,trun:T.trun,muz:T.muz,el:o.el??(sec?.12:.045),arc:o.arc??(sec?1.4:2.5)});}
// both sides: f(e, sd) with sd = the angle a mount on that side points outboard
const sp_bs=f=>{f(1,-Math.PI/2);f(-1,Math.PI/2);};
// platform: floor and splinter wall on an outline, with a taper below
const sp_plat=(k,pl,y,h=1.1,un=.5,sk=null)=>{if(un)k.loft("sup",[[sh_mv(pl,0,0,.8,.8),y-un],[pl,y]]);k.face("deckP",pl.map(p=>V3(p[0],y+.012,p[1])),V3(0,1,0));if(h)k.wall("sup",pl,y,y+h,sk?{skip:sk}:{});};
// catapult, crane and scout plane, with the numbers the sea map needs: b crane foot [x,z], c scout [x,z,heading of the catapult], w where she is picked up [x,z], y deck height, h crane height
function sp_air(k,P,o){const[bx,bz]=o.b,[cx,cz,ca]=o.c,y=o.y,yc=o.yc??y,l=Math.max(Math.hypot(o.w[0]-bx,o.w[1]-bz),Math.hypot(cx-bx,cz-bz))+1.2,h=o.h||5.5;if(o.cat!==0)k.catapult(cx,yc,cz,o.cl||19,-ca);
  sh_boom(k,P,bx,y,bz,{h,l:+l.toFixed(1),el:o.el||.62,st:o.st||0});sh_scout(P,cx,yc+1.72,cz,-ca);return{b:[bx,bz],c:[cx,cz,+(yc+1.72).toFixed(2),ca],w:o.w};}
// ---------- flight decks ----------
// o: FY deck height, HY hangar deck, hw(x) half width, fy(x) height (round-downs), x0,x1 ends, EL lifts [[x, half length, half width, z],...], xs extra stations, key
function sp_flight(k,P,o){const{FY,HY,hw,fy,x0,x1,EL}=o,key=o.key||"deckF",th=o.th||.7;let xs=[x0,x1,...(o.xs||[])];for(let x=x0+2;x<x0+9;x+=2)xs.push(x);for(let x=x1-8;x<x1-1;x+=2)xs.push(x);for(let x=Math.ceil(x0/20)*20;x<x1;x+=20)xs.push(x);for(const[c,a]of EL)xs.push(c-a,c+a);xs=xs.sort((a,b)=>a-b).filter((x,i,A)=>x>=x0&&x<=x1&&(i===0||x-A[i-1]>.5));
  for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],m=(a+b)/2,el=EL.find(([c,h])=>Math.abs(m-c)<h),ez=el?el[2]:3,zc=el?el[3]||0:0,ya=fy(a),yb=fy(b),Z=x=>[-hw(x),zc-ez,zc+ez,hw(x)],za=Z(a),zb=Z(b);
    for(let j=0;j<3;j++){if(el&&j===1)continue;k.face(key,[V3(a,ya,za[j]),V3(b,yb,zb[j]),V3(b,yb,zb[j+1]),V3(a,ya,za[j+1])],V3(0,1,0));}k.face("sup",[V3(a,ya-th,za[0]),V3(b,yb-th,zb[0]),V3(b,yb-th,zb[3]),V3(a,ya-th,za[3])],V3(0,-1,0));
    for(const e of[0,3])k.face("sup",[V3(a,ya,za[e]),V3(b,yb,zb[e]),V3(b,yb-th,zb[e]),V3(a,ya-th,za[e])],V3(0,0,e?1:-1));}
  for(const[x,h]of[[x0,-1],[x1,1]])k.face("sup",[V3(x,fy(x),-hw(x)),V3(x,fy(x),hw(x)),V3(x,fy(x)-th,hw(x)),V3(x,fy(x)-th,-hw(x))],V3(h,0,0));
  EL.forEach(([c,a,z,zc=0],i)=>{const ek=new sh_Kit();ek.face(key,[V3(-a+.04,0,-z+.04),V3(a-.04,0,-z+.04),V3(a-.04,0,z-.04),V3(-a+.04,0,z-.04)],V3(0,1,0));ek.loft("dark",[[rect(-a+.04,a-.04,z-.04),-.5],[rect(-a+.04,a-.04,z-.04),-.01]]);
    const W=[[c-a,zc-z],[c+a,zc-z],[c+a,zc+z],[c-a,zc+z]];W.forEach((p,j)=>{const q=W[(j+1)%4];k.face("dark",[V3(p[0],HY,p[1]),V3(q[0],HY,q[1]),V3(q[0],FY,q[1]),V3(p[0],FY,p[1])],V3(c-(p[0]+q[0])/2,0,zc-(p[1]+q[1])/2));});P.push({name:"lift"+(i+1),type:"elev",key:"lift"+i,k:ek,at:[c,FY,zc],down:HY+.52});});
  if(!sh_LOD){for(const x of o.wires||[]){k.rod("steel",[x,fy(x)+.1,-hw(x)+.8],[x,fy(x)+.1,hw(x)-.8],.035);for(const e of[1,-1])k.box("metal",.5,.14,.4,x,fy(x)+.07,e*(hw(x)-.7));}for(let x=x0+12;x<x1-10;x+=9)for(const e of[1,-1])k.box("metal",.5,.1,.25,x,fy(x)+.03,(hw(x)-.2)*e);}}
// deck markings of a carrier: centre line dashes, side lines, lift outlines, and the nation's own deck sign as on the generic carrier
function sp_cvMarks(n,o){const m=new sh_Kit(),{fy,hw,EL,x0,x1}=o,c1=n==="uk"||n==="us"?"mark2":"mark",ln=(a,b,z,w,c)=>m.face(c,[V3(a,fy((a+b)/2)+.1,z-w/2),V3(b,fy((a+b)/2)+.1,z-w/2),V3(b,fy((a+b)/2)+.1,z+w/2),V3(a,fy((a+b)/2)+.1,z+w/2)],V3(0,1,0));
  for(let x=x0+10;x<x1-10;x+=7.5){if(EL.some(([c,a,z,zc=0])=>x+4>c-a&&x<c+a&&Math.abs(zc)<z))continue;ln(x,x+4,0,.5,c1);}
  for(const e of[1,-1]){for(let x=x0+10;x<x1-40;x+=20)ln(x,Math.min(x+20,x1-40),e*(Math.min(hw(x),hw(x+20))-1.3),.35,c1);for(const[c,a,z,zc=0]of EL){ln(c-a-.6,c+a+.6,zc+e*(z+.45),.3,c1);m.face(c1,[V3(c+e*(a+.3),o.FY+.1,zc-z-.6),V3(c+e*(a+.6),o.FY+.1,zc-z-.6),V3(c+e*(a+.6),o.FY+.1,zc+z+.6),V3(c+e*(a+.3),o.FY+.1,zc+z+.6)],V3(0,1,0));}}
  const disc=(x,r,c,y=.12)=>m.face(c,sh_ell(x,0,r,r,28).map(p=>V3(p[0],fy(x)+y,p[1])),V3(0,1,0)),xb=o.sign??x1-24;
  if(n==="jp"){disc(xb,6.6,"mark");disc(xb,5.4,"red",.14);for(let i=-5;i<=5;i++)m.face(i%2?"mark":"red",[V3(x0,fy(x0)+.12,i*2-1),V3(x0+8,fy(x0+8)+.12,i*2-1),V3(x0+8,fy(x0+8)+.12,i*2+1),V3(x0,fy(x0)+.12,i*2+1)],V3(0,1,0));}
  const glyph=(g,x,sz)=>{[...g].forEach((b,j)=>{if(b!=="1")return;const r=Math.floor(j/3),c=j%3,X=x+(2-r)*sz,Zc=(c-1)*sz;m.face("mark",[V3(X-sz/2,fy(X)+.12,Zc-sz/2),V3(X+sz/2,fy(X)+.12,Zc-sz/2),V3(X+sz/2,fy(X)+.12,Zc+sz/2),V3(X-sz/2,fy(X)+.12,Zc+sz/2)],V3(0,1,0));});};
  if(o.glyph)for(const x of o.gx||[xb])glyph(o.glyph,x,1.7);return m;}
// gallery along a flight deck edge with n light guns
const sp_gal=(k,x0,x1,e,n,y,z0,w=1.9)=>{const z1=z0+w*e,l=x1-x0,xc=(x0+x1)/2;k.box("deckP",l,.12,w,xc,y,(z0+z1)/2);k.box("sup",l,1.15,.08,xc,y+.6,z1);if(sh_LOD)return;for(const x of[x0,x1])k.box("sup",.08,1.15,w,x,y+.6,(z0+z1)/2);for(let x=x0+1;x<x1;x+=4.2)k.plate("sup",[[x,y-.06,z0],[x,y-.06,z1],[x,y-1.7,z0]],.1);for(let i=0;i<n;i++)k.aa1(x0+(i+.5)*l/n,y+.08,(z0+z1)/2+.1*e,e>0?-1.57:1.57);};
// round sponson under a deck edge mount
const sp_spon=(k,x,z,r,y,d=3.1)=>k.turn("sup",[x,y,z],"y",[[-d,r*.5],[-d*.3,r*.92],[-.3,r],[0,r]],sh_LOD?8:16);
// marks of a gun ship: her camouflage bands as decals
const sp_marks=H=>{const pt=sp_P.paint;return n=>{const m=new sh_Kit();if(pt.bands)sp_bandDecal(m,H,pt.bands,pt.hy||7);return m;};};
// hull fittings every gun ship has: scuttles, anchors and cables, rails at the ends. o.xb breakwater x (0 none), o.rf/o.ra where the rails end
function sp_fit(k,H,o={}){const hl=H.L/2,dp=o.dp||1.7;H.ports(o.pa??-hl*.86,o.pf??hl*.82,x=>H.dy(x)-dp,3.6);if(o.p2!==0)H.ports(hl*.36,hl*.84,x=>H.dy(x)-dp-2.4,4.2);sh_foc(k,H,{xa:hl-(o.xa||13),xc:hl-(o.xc||25),xb:o.xb??hl*.62,drop:o.drop||3,as:o.as||1,zc:o.zc||2.2,hb:o.hb});sh_stern(k,H,o.st||{});
  for(const e of[1,-1]){k.rail(H.edge(o.rf||hl*.62,hl-2,e,3.6));k.rail(H.edge(-hl+1.5,o.ra||-hl*.56,e,3.6));}}
// deckhouse from x0 to x1, half width w, between y0 and y1, rounded ends lf/lb. o.glass: windows round the nose (number of panes segments), o.wall: splinter wall on its roof, o.rail, o.ports:0 none
const sp_house=(k,x0,x1,w,y0,y1,lf=0,lb=0,o={})=>{const ol=sh_rr(x0,x1,w,lf,lb,o.n||5);k.house("sup",ol,y0,y1,{top:o.top||"deckP",ov:o.ov??.3});if(!sh_LOD&&o.ports!==0&&x1-x0-lf-lb>5)for(const e of[1,-1]){k.ports(x0+lb+1.5,x1-lf-1.5,y0+1.55,w*e,e,3);if(o.door!==0)k.door((x0+x1)/2+.4,y0+.15,w*e,e);}
  if(o.rail)k.railOl(ol,y1+.12,{sp:3.6});if(o.glass)k.band("glass",ol,y0+(o.gy||1.4),y0+(o.gy||1.4)+.7,{keep:1,i0:0,i1:o.glass===1?ol.length:o.glass,w:.85,gap:.14});if(o.wall)k.wall("sup",sh_off(ol,o.ov??.3),y1+.1,y1+1.15);return ol;};
// round tower or drum
const sp_cyl=(k,x,z,y0,y1,r0,r1=r0,n=14)=>k.loft("sup",[[sh_ell(x,z,r0,r0,n),y0],[sh_ell(x,z,r1,r1,n),y1]]);
// funnel on a casing
const sp_fun=(k,x,y,l,w,h,rk,ch=1.4,o={})=>{k.loft("sup",[[sup(x-l*.62,x+l*.62,w*.62,3,18),y],[sup(x-l*.56,x+l*.56,w*.56,3,18),y+ch]]);k.funnel(x,y+ch,0,l,w,h,rk,o);};
// searchlight platform pair beside a funnel
const sp_slp=(k,x,y,z,y0)=>{for(const e of[1,-1]){const pl=[[x-3,(z-1.3)*e],[x+3,(z-1.3)*e],[x+2.6,(z+1.3)*e],[x-2.6,(z+1.3)*e]];k.loft("sup",[[pl,y-.2],[pl,y]]);k.wall("sup",pl,y,y+1,{skip:i=>i===0});k.searchlight(x,y+.02,z*e,e>0?-1.57:1.57,.6);if(!sh_LOD)for(const q of[x-2.4,x+2.4])k.bar("sup",[q,y-.2,(z+1)*e],[q,y0,(z+.4)*e],.1,.1,5);}};
// small fittings scattered over the weather deck
const sp_bits=(k,H,L)=>{if(sh_LOD)return;for(const[x,z,t]of L){const y=H.dy(x);if(t===1)k.vent(x,y,z,1.3,.36);else if(t===2)k.reel(x,y+.1,z);else k.locker(x,y+.1,z,1.8,.45,1.8);}};
// ---------- more deck gear (nation look run: Warspite, Oktyabrskaya Revolutsiya, Enterprise, Akagi, Illustrious) ----------
// Looks over what is already built and fills free weather deck with rails, vents, lockers, reels, rafts and boats on davits; nothing is put through a house, a mount or a light gun.
// o.r0,o.r1: the span of deck edge that has no rails yet; o.boats: boats to add per side; o.st: spacing
function sp_gear(k,P,H,o={}){if(sh_LOD)return;const hl=H.L/2,O=k.o.slice(),N=O.length,AA=(k.nvAA||[]).slice(),G=P.filter(p=>p.type==="turret"||p.type==="sec");
  const top=(x,z)=>{let b=-9;for(let i=0;i+23<N;i+=24){const ax=O[i],az=O[i+2],bx=O[i+8],bz=O[i+10],cx=O[i+16],cz=O[i+18];if((ax>x+.01&&bx>x+.01&&cx>x+.01)||(ax<x-.01&&bx<x-.01&&cx<x-.01)||(az>z+.01&&bz>z+.01&&cz>z+.01)||(az<z-.01&&bz<z-.01&&cz<z-.01))continue;const d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-9)continue;const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d,w=1-u-v;if(u<0||v<0||w<0)continue;const y=u*O[i+1]+v*O[i+9]+w*O[i+17];if(y>b)b=y;}return b;};
  const free=(x,z,r)=>{if(Math.abs(z)>H.dz(x)-.5)return false;for(const q of AA)if(Math.hypot(q[1]-x,q[3]-z)<r+2.6)return false;for(const p of G)if(Math.hypot(p.at[0]-x,p.at[2]-z)<r+(p.type==="turret"?7.5:4.2))return false;const y=H.dy(x)+.4;for(const[dx,dz]of[[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,-r*.7],[r*.7,-r*.7],[-r*.7,r*.7]])if(top(x+dx,z+dz)>y)return false;return true;};
  const st=o.st||6.5;let n=0,nb=[0,0];
  for(const e of[1,-1]){let prev=null,i=0;for(let x=-hl*.9;x<hl*.86;x+=st,i++){const z=(H.dz(x)-1.7)*e,ok=free(x,z,1.1),y=H.dy(x);
      if(ok){const t=(i+(e>0?0:2))%5;if(t===0||t===3)k.vent(x,y,z,1.25,.34);else if(t===1)k.locker(x,y+.1,z,1.7,.5,1.1);else if(t===2)k.reel(x,y+.1,z);else k.raft(x,y+.32,z,{l:2.5,w:1.4});n++;}
      const rl=x>=(o.r0??-1e9)&&x<=(o.r1??1e9)&&free(x,(H.dz(x)-.6)*e,.35);if(rl&&prev!=null)k.rail(H.edge(prev,x,e,3.3));prev=rl?x:null;}
    // a boat on davits where the deck edge is clear for its whole length
    for(let x=-hl*.45;x<hl*.35&&nb[e>0?0:1]<(o.boats??1);x+=3){const z=(H.dz(x)-2.5)*e;if([-4.4,-2.2,0,2.2,4.4].every(d=>free(x+d,z,1.5))){const y=H.dy(x);k.boat(x,y+1.5,z,8.6,{cover:e>0,motor:e<0});for(const d of[-2.8,2.8])k.pipe("sup",[[x+d,y,z+1.75*e],[x+d,y+3.2,z+1.75*e],[x+d,y+3.7,z+.8*e]],.1,5);for(const d of[-2.4,2.4])k.box("metal",.22,1.1,2.1,x+d,y+.55,z);nb[e>0?0:1]++;x+=12;}}}
  return n;}
// safety nets on outriggers along a flight deck edge, where no gallery, sponson or mount is in the way
function sp_nets(k,P,o){if(sh_LOD)return;const AA=(k.nvAA||[]).slice(),G=P.filter(p=>p.type==="sec");for(const e of[1,-1])for(let x=o.x0+14;x<o.x1-12;x+=o.st||8){if(o.skip&&o.skip(e,x))continue;const z=o.hw(x)*e;if(AA.some(q=>Math.abs(q[1]-x)<4.6&&q[3]*e>0&&Math.abs(q[3])>Math.abs(z)-4)||G.some(p=>Math.abs(p.at[0]-x)<6&&p.at[2]*e>0))continue;const y=o.fy(x)-.25,l=2.6,w=1.3;
    k.rod("steel",[x-l,y,z],[x-l,y-.1,z+w*e],.05);k.rod("steel",[x+l,y,z],[x+l,y-.1,z+w*e],.05);k.rod("steel",[x-l,y-.1,z+w*e],[x+l,y-.1,z+w*e],.04);k.face("web",[V3(x-l,y-.02,z),V3(x+l,y-.02,z),V3(x+l,y-.12,z+w*e),V3(x-l,y-.12,z+w*e)],V3(0,1,0));k.rod("steel",[x,y-.5,z-.2*e],[x,y-.1,z+w*e],.04);}}
// ---------- IOWA (BB-61), 1944 ----------
// Very long fine bow with strong sheer, three triple 16 in turrets, tall fire control tower merged with the fore funnel, second funnel, ten twin 5 in mounts, two catapults and a crane on the fantail. Measure 22.
sp_def("iowa",{},()=>{const k=sp_kit(),P=[],L=270.4,B=33,hl=L/2;
  const sheer=s=>6.3+(s>.5?5.6*Math.pow((s-.5)/.5,2.4):1.1*Math.pow((.5-s)/.5,2));
  const H=sh_hull(k,{L,B,D:2.7,sheer,plan:sh_plan(.4,.3,1.5,2.3,.52,.05,1.25),wl:sh_plan(.38,.36,1.45,2.4,.2,.035,1.6),rb:12.5,rs:4.5,band:6.1,band1:2.5,round:1,bulge:.3,zones:[[-1e9,"deckW"]]});
  const D0=6.3,D1=9,D2=11.7,D3=14.4,D4=17.1,D5=19.8;
  H.ports(-118,112,x=>H.dy(x)-1.7,3.6);H.ports(50,116,x=>H.dy(x)-4.1,4.2);
  sh_foc(k,H,{xa:122,xc:110,xb:84,drop:3.2});sh_stern(k,H);
  for(const e of[1,-1]){k.rail(H.edge(84,133,e,3.6));k.rail(H.edge(-133.5,-76,e,3.6));for(const x of[70,32,-44,-70])k.bitt(x,H.dy(x)+.1,(H.dz(x)-1)*e);}
  sp_tur(k,P,"us16","A",67,H.dy(67),0,1.3,0);sp_tur(k,P,"us16","B",47,H.dy(47),0,4.5,0);sp_tur(k,P,"us16","Y",-58,H.dy(-58),0,1.7,Math.PI);
  // superstructure decks
  const o1=sh_rr(-42,35,8.8,8,7,5),o2=sh_rr(-38,32,6.6,5,4,5);k.house("sup",o1,D0-.3,D1,{top:"deckP",ov:.3});k.house("sup",o2,D1,D2,{top:"deckP",ov:.3});k.railOl(o1,D1+.12,{sp:3.6});
  for(const e of[1,-1]){k.ports(-34,26,D0+1.6,8.8*e,e,3);k.ports(-32,26,D1+1.5,6.6*e,e,3);for(const x of[-28,-8,14])k.door(x,D0+.15,8.8*e,e);for(const x of[-22,4])k.door(x,D1+.15,6.6*e,e);}
  // armoured conning tower with the bridges wrapped round it
  k.turn("sup",[30,D2,0],"y",[[0,2.6],[8.4,2.6],[8.7,2.3],[8.7,0]],18);k.band("black",sh_ell(30,0,2.6,2.6,18),D4+1.6,D4+1.85,{off:.03,w:.9,gap:.2});
  const b3=sh_rr(17,29,5.2,3,0,4),b4=sh_rr(17.5,33.5,4.4,4.4,0,6),b5=sh_rr(17,30,3.4,2.6,1,4);
  k.house("sup",b3,D2,D3,{top:"deckP",ov:.35});k.house("sup",b4,D3,D4,{top:"deckP",ov:.5});k.band("glass",b4,D3+1.4,D3+2.1,{keep:1,i0:0,i1:13,w:.85,gap:.14});k.house("sup",b5,D4,D5,{top:"deckP",ov:.5});k.wall("sup",sh_off(b5,.5),D5+.1,D5+1.15);
  for(const e of[1,-1]){k.ports(19,27,D2+1.5,5.2*e,e,2.6);const wg=[[19,4.2*e],[24.5,4.2*e],[23.8,8.4*e],[19.7,8.4*e]];k.loft("sup",[[wg,D3-.22],[wg,D3]]);k.face("deckP",wg.map(p=>V3(p[0],D3+.012,p[1])),V3(0,1,0));k.wall("sup",wg,D3,D3+1.15,{skip:i=>i===0});if(!sh_LOD)k.bar("sup",[21.5,D3-.2,7.8*e],[21.5,D2+.3,5.2*e],.12,.12,5);}
  k.director(27,D5+.1,0,{r:1.35,h:1.9,w:4.6,radar:"dish"});
  // fire control tower: slim, tapering, with platforms, the main director and its radar on top; the fore funnel leans against its back
  const t0=sh_rr(14,22,3,2.4,1.4,4),t1=sh_rr(15,20.6,2.3,1.9,1.1,4);k.loft("sup",[[t0,D5],[t1,33]]);
  for(const[y,rx,rz,cx]of[[24.5,4.6,4,18.4],[28.6,4.1,3.6,18.2],[33,3.7,3.3,18]])sp_plat(k,sh_ell(cx,0,rx,rz,16),y);
  k.director(18,33,0,{r:2,h:2.5,w:8.2,radar:"mat"});for(const e of[1,-1]){k.searchlight(17,24.55,3.2*e,e>0?-1:1,.55);k.aa1(20.5,28.62,2.5*e,e>0?-1.2:1.2);}
  sh_mast(k,13.6,30,0,43.5,{r:.34,sx:2.6,sz:1.8,join:.5,yards:[[39,9],[41,5]],top:.56,pole:3});k.radar(13.6,37.6,0,"mat",5.4,4.4);k.radar(13.6,43.4,0,"dish");
  // funnels: the fore one faired into the tower, both with caps
  k.loft("sup",[[sup(1,15,4.4,3,18),D2],[sup(2,14,3.9,3,18),D2+2.2]]);k.funnel(8,D2+2.2,0,10,6.6,13.6,1.2);if(!sh_LOD)k.loft("sup",[[rect(12,15,2.6),D2+2.2],[rect(12.4,15,2.2),D5+3]]);
  k.loft("sup",[[sup(-24,-10,4.2,3,18),D2],[sup(-23,-11,3.7,3,18),D2+1.6]]);k.funnel(-17,D2+1.6,0,9.6,6.2,12.8,1.5);
  for(const e of[1,-1])for(const xc of[8,-17]){const pl=[[xc-4,3.2*e],[xc+3.4,3.2*e],[xc+3,5.6*e],[xc-3.6,5.6*e]];k.loft("sup",[[pl,D2+6],[pl,D2+6.2]]);k.wall("sup",pl,D2+6.2,D2+7.2,{skip:i=>i===0});k.searchlight(xc-.4,D2+6.22,4.4*e,e>0?-1.57:1.57,.6);if(!sh_LOD)for(const x of[xc-3.4,xc+2.8])k.bar("sup",[x,D2+6,5.3*e],[x,D2+.1,4.8*e],.1,.1,5);}
  // after tower with the second main director, mainmast against the after funnel
  const a1=sh_rr(-37,-28.5,3.4,2,2,4);k.house("sup",a1,D2,D2+3,{top:"deckP",ov:.6});k.wall("sup",sh_off(a1,.6),D2+3.1,D2+4.15);k.loft("sup",[[sh_ell(-32.5,0,2.3,2.3,12),D2+3],[sh_ell(-32.5,0,1.9,1.9,12),D2+8.4]]);sp_plat(k,sh_ell(-32.5,0,3.3,3,14),D2+8.4);k.director(-32.5,D2+8.4,0,{r:1.9,h:2.3,w:7.8,ry:Math.PI,radar:"mat"});
  for(const[x,z]of[[-3,6.1],[-3,-6.1],[-27.5,0]]){k.turn("sup",[x,D2,z],"y",[[0,1.5],[2.3,1.3]],10);k.director(x,D2+2.3,z,{r:1.25,h:1.7,w:4.4,radar:"dish",ry:x<-10?Math.PI:0});}
  const mm=sh_mast(k,-22.4,D2+6,0,38,{r:.3,yards:[[33,8]],top:.6,pole:3.5});if(!sh_LOD){k.bar("sup",[-22.4,D2,0],[-22.4,D2+6,0],.5,.4,6);k.rod("sup",[-22.4,30,0],[-27,31.6,0],.07);for(const e of[1,-1]){k.rod("steel",[13.7,39,4.3*e],[-22.3,33,3.8*e],.022);}k.rod("steel",[13.6,46.4,0],[128,H.dy(128)+.3,0],.02);k.rod("steel",[-22.4,41.4,0],[-132,H.dy(-132)+4,0],.02);}
  // boats, cranes
  for(const e of[1,-1]){k.boat(-5,D1+.75,3.2*e,8,{cover:e>0,motor:e<0});k.crane(-9.5,D1+.1,5.4*e,{h:4.4,l:8.5,el:.55,ry:e>0?-1.2:1.2});}
  // ten twin 5 in mounts, alternately on the 01 level and one deck higher
  let si=0;sp_bs((e,sd)=>{for(const[x,hi]of[[24,0],[13,1],[1,0],[-11,1],[-23,0]]){const z=(hi?9.4:12.4)*e,yb=H.dy(x);sp_tur(k,P,"dp5",++si,x,yb,z,(hi?D1+1.3:D0+1.5)-yb-.3,sd,{sec:1,rk:1.2});if(hi&&!sh_LOD)k.box("sup",3.2,.25,2.6,x,D1-.02,z-1.6*e);}});
  // quad 40 mm in tubs, 20 mm along the deck edges and on the upperworks
  sp_bs((e,sd)=>{for(const[x,z,y,ry]of[[116,3.3,null,.3],[40,12.6,null,.75],[7,14.6,null,1],[-17,14.6,null,1],[-46,12.4,null,1.2],[-80,10.6,null,1.3],[-126,4.6,null,1.75]])sh_aaTub(k,x,y??H.dy(x)+.04,z*e,sd*ry,4,2.4);
    k.turn("sup",[32,D0,10.6*e],"y",[[0,2.1],[D1-D0+.25,2.6]],sh_LOD?6:12);sh_aaTub(k,32,D1+.25,10.6*e,sd*.8);k.turn("sup",[-37.5,D0,10.4*e],"y",[[0,2.1],[D1-D0+.25,2.6]],sh_LOD?6:12);sh_aaTub(k,-37.5,D1+.25,10.4*e,sd*1.2);sh_aaTub(k,-42.5,D2+.12,3.4*e,sd*1.5,4,2.2);sh_aaTub(k,35.5,D2+.12,3.6*e,sd*.45,4,2.2);
    sh_aaRow(k,H,88,104,e,6);sh_aaRow(k,H,52,61,e,4);sh_aaRow(k,H,-64,-73,e,4);sh_aaRow(k,H,-88,-100,e,5);sh_aaRow(k,H,-108,-114,e,3);sh_aaRow(k,H,2,-8,e,4,D2+.12,()=>5.6*e);sh_aaRow(k,H,25,29,e,2,D1+.12,()=>7.6*e);sh_aaRow(k,H,-25,-31,e,3,D1+.12,()=>7.6*e);});
  // fantail: two catapults, the crane right aft, a floatplane
  k.catapult(-116,H.dy(-116),-9,19,-.14);const cr=sp_air(k,P,{b:[-131,0],c:[-116,9.4,.3],w:[-128,15.5],y:H.dy(-131),yc:H.dy(-116),h:5.8});
  if(!sh_LOD){for(const[x,z]of[[78,0],[-72,0],[-74,6],[-74,-6],[56,6],[56,-6]])k.locker(x,H.dy(x)+.1,z,1.8,.45,1.8);for(const[x,z]of[[76,4.5],[76,-4.5],[-70,5],[-70,-5],[-50,6],[-50,-6],[37,8],[37,-8]])k.vent(x,H.dy(x),z,1.3,.36);
    for(const e of[1,-1]){k.reel(82,H.dy(82)+.1,6*e);k.reel(-82,H.dy(-82)+.1,8*e);k.ladder([34.5,D0+.1,5.5*e],[32,D1+.1,5.5*e]);k.ladder([-44,D0+.1,3*e],[-41.6,D1+.1,3*e]);k.ladder([16,D1+.1,5.4*e],[14,D2+.1,5.4*e]);k.raft(18,D0+1.6,9.02*e,{rx:e*1.5});k.raft(-30,D0+1.6,9.02*e,{rx:e*1.5});k.raft(-6,D1+1.4,6.82*e,{rx:e*1.5});k.raft(6,D1+1.4,6.82*e,{rx:e*1.5});}}
  return{len:L,beam:B,draught:10,height:47,hull:k,parts:P,flag:{at:[-26.8,31.5,0],w:5.5},stripe:[84,134],emblem:{x:-93,z:0,r:8.5,y:H.dy(-93)+.06},cr,marks:sp_marks(H)};});
// ---------- YAMATO, 1945 ----------
// Huge beam, the deck that dips at the fore turrets and rises again, three triple 46 cm turrets, slender tower bridge with the 15 m rangefinder, one sharply raked funnel, raked tripod mainmast, aircraft deck and crane right aft.
sp_def("yamato",{map:{hullA:"xKu",hullB:"xKu",hullC:"xKu",sup:"xKu",gun:"xKu",ttop:"xKu",deckW:"xHin",deckP:"xKuD"}},()=>{const k=sp_kit(),P=[],L=263,B=38.9,hl=L/2;
  const sheer=s=>s<.5?6.2+2.4*sh_ss(.12,.22,s):s<.74?8.6-2.3*sh_ss(.56,.74,s):6.3+4.3*Math.pow((s-.74)/.26,1.8);
  const H=sh_hull(k,{L,B,D:2.8,sheer,plan:sh_plan(.5,.32,1.85,2.2,.44,.05,1.1),wl:sh_plan(.47,.38,1.75,2.4,.18,.035,1.45),rb:9,rs:5,band:6,band1:2.5,round:1,bulge:.45,zones:[[-1e9,"deckP"],[-99,"deckW"]]});
  const D0=8.6,D1=11.2,D2=13.8,D3=16.4;
  sp_fit(k,H,{xb:86,xa:12,xc:24,rf:86,ra:-100});
  sp_tur(k,P,"ya18","A",63,H.dy(63),0,1.4,0);sp_tur(k,P,"ya18","B",41,H.dy(41),0,4.3,0);sp_tur(k,P,"ya18","Y",-62,H.dy(-62),0,1.3,Math.PI);
  // superstructure: a long low house, the secondary turrets on the centre line at its ends
  sp_house(k,-40,31,9.2,D0-.2,D1,8,8,{rail:1});sp_house(k,-34,22,6.2,D1,D2,4,4);
  sp_tur(k,P,"ya6","s1",25,D1,0,3.7,0,{sec:1,arc:2.3,el:.06});sp_tur(k,P,"ya6","s2",-44,D0,0,4.7,Math.PI,{sec:1,arc:2.3,el:.06});
  // tower bridge: tall, narrow, rounded front, three bridge levels, the great rangefinder with its radar frames on top
  const t0=sh_rr(8,18.5,3.9,3.6,2,5),t1=sh_rr(9,17.6,3.2,3,1.8,5),t2=sh_rr(9.6,16.6,2.7,2.5,1.6,5);k.loft("sup",[[t0,D2],[t1,24],[t2,34.5]]);
  k.band("glass",t0,D2+2.2,D2+2.9,{keep:1,i0:0,i1:11,w:.8});k.band("glass",t1,24.6,25.3,{keep:1,i0:0,i1:11,w:.8});k.band("glass",t2,31.2,31.9,{keep:1,i0:0,i1:11,w:.75});
  for(const[y,rx,rz,cx]of[[19.5,5.2,5,13.8],[23.8,4.9,4.6,13.6],[28,4.3,4.1,13.3]])sp_plat(k,sh_ell(cx,0,rx,rz,16),y,1.05,.6);
  sp_plat(k,sh_ell(13,0,3.6,3.4,14),34.5,0,.6);k.director(13,34.5,0,{r:2.4,h:3,w:15.5,box:0});k.turn("sup",[13,37.5,0],"y",[[0,1.5],[1.8,1.3],[1.8,0]],10);if(!sh_LOD)for(const e of[1,-1])k.radar(13.4,36.6,5.2*e,"mat",3.4,2);
  for(const e of[1,-1]){k.director(19.5,D2+.1,4.6*e,{r:1.2,h:1.7,w:4,radar:0});k.searchlight(11,23.85,4*e,e>0?-1.2:1.2,.6);k.aa1(15,28.02,3.3*e,e>0?-1.2:1.2);}
  if(!sh_LOD){k.bar("sup",[8.6,34,0],[7.6,41,0],.2,.12,5);k.yard(7.8,39.4,0,7);}
  // funnel raked hard aft, searchlight towers round it
  k.loft("sup",[[sup(-10,3,4.6,3,18),D2],[sup(-10.6,1.6,4,3,18),D2+2]]);k.funnel(-4.6,D2+2,0,9.6,6.6,13.2,5.4,{siren:0});sp_slp(k,-6,D2+5.5,5.6,D2);sp_slp(k,-13,D2+4.2,5.2,D2);
  // raked tripod mainmast and the after rangefinder tower
  if(1){k.bar("sup",[-17,D2,0],[-23,38,0],.36,.2,sh_LOD?5:8);for(const e of[1,-1])k.bar("sup",[-23,D2,2.6*e],[-21.4,30,0],.26,.2,sh_LOD?4:7);k.yard(-21.6,32,0,9);if(!sh_LOD){k.rod("sup",[-22.4,34.5,0],[-27.5,36.4,0],.07);k.rod("steel",[7.6,41,0],[-23,38,0],.02);k.rod("steel",[7.6,41,0],[126,H.dy(126)+.3,0],.02);k.rod("steel",[-23,38,0],[-129,H.dy(-129)+4,0],.02);}}
  sp_house(k,-36,-27,3.2,D2,D2+3.2,2,2,{wall:1,ov:.5});sp_cyl(k,-31.5,0,D2+3.2,D2+5.6,2,1.8);k.director(-31.5,D2+5.6,0,{r:1.9,h:2.4,w:10.4,ry:Math.PI,box:0});
  // twelve twin 12.7 cm mounts: three a side on the deck edge, three a side a deck higher
  let si=0;sp_bs((e,sd)=>{for(const[x,hi]of[[9,0],[-5,0],[-19,0],[2,1],[-12,1],[-26,1]]){const z=(hi?10.6:14.2)*e,yb=H.dy(x);sp_tur(k,P,"jp5",++si,x,yb,z,(hi?D1+1.7:D0+1.3)-yb-.3,sd,{sec:1,rk:1.15,arc:1.45});if(hi&&!sh_LOD)k.box("sup",3.4,.25,2.4,x,D1-.02,z-1.4*e);}});
  // triple 25 mm in tubs everywhere, singles on the forecastle and quarterdeck
  sp_bs((e,sd)=>{for(const[x,z,y,ry]of[[30,12.6,null,.8],[19,15,null,1],[-33,14.6,null,1.1],[-41,12.6,null,1.25],[84,7.4,null,.9],[97,5,null,.8],[-84,11.5,null,1.2],[-96,10.4,null,1.3]])sh_aaTub(k,x,y??H.dy(x)+.04,z*e,sd*ry,4,2.3);
    for(const[x,z,y,ry]of[[20.5,7.6,D1+.12,.7],[-37.6,7.4,D1+.12,1.3],[5,4.6,D2+.12,.9],[-20,4.8,D2+.12,1.1]])sh_aaTub(k,x,y,z*e,sd*ry,4,2.1);
    sh_aaRow(k,H,72,80,e,3);sh_aaRow(k,H,104,112,e,3);sh_aaRow(k,H,-72,-78,e,3);sh_aaRow(k,H,50,56,e,3);});
  // aircraft deck: catapults on the quarters, crane on the stern
  k.catapult(-114,H.dy(-114),-13,18,.5);const cr=sp_air(k,P,{b:[-128,0],c:[-114,13,.5],w:[-124,16.5],y:H.dy(-128),yc:H.dy(-114),h:6,cl:18});
  for(const e of[1,-1]){k.boat(-52,D0+.9,13.4*e,11,{cover:1});if(!sh_LOD){k.raft(-30,D0+1.6,9.42*e,{rx:e*1.5});k.raft(24,D0+1.6,9.42*e,{rx:e*1.5});k.ladder([33,H.dy(33)+.1,5*e],[30.5,D1+.1,5*e]);}}
  sp_bits(k,H,[[76,0],[-78,0],[92,3,1],[92,-3,1],[-74,6,1],[-74,-6,1],[100,5,2],[100,-5,2],[-90,9,2],[-90,-9,2]]);
  return{len:L,beam:B,draught:10.5,height:44,hull:k,parts:P,flag:{at:[-27.3,36.2,0],w:5.5},stripe:[86,130],emblem:{x:-105,z:0,r:7.5,y:H.dy(-105)+.06},cr,marks:sp_marks(H)};});
// ---------- BISMARCK, May 1941 ----------
// Broad flush-decked hull with the Atlantic bow, four twin 38 cm turrets, tower mast close before a single capped funnel, fixed double catapult across the deck amidships with hangars, six twin 15 cm turrets. Baltic recognition stripes and dark ends.
const sp_BALT=(xs,w=5,l=4.5)=>{const B=[];for(const x of xs){B.push(["xWh",x-w/2-2.2+l,x+w/2+2.2+l,x-w/2-2.2,x+w/2+2.2,{sup:1}],["xBk",x-w/2+l,x+w/2+l,x-w/2,x+w/2,{sup:1}]);}return B;};
sp_def("bismarck",{map:{hullA:"xDeL",hullB:"xDeL",hullC:"xDeL"},hy:7.4,bands:[["xDk",-130,-96,-130,-101],["xDk",98,130,103,130],["xWh",95.6,98,100.6,103],...sp_BALT([54,3,-45])]},()=>{const k=sp_kit(),P=[],L=251,B=36,hl=L/2;
  const sheer=s=>7.3+(s>.55?3.3*Math.pow((s-.55)/.45,2.2):.5*Math.pow((.55-s)/.55,2));
  const H=sh_hull(k,{L,B,D:2.8,sheer,plan:sh_plan(.56,.32,2.1,2.3,.5,.06),wl:sh_plan(.52,.38,2,2.4,.2,.04,1.35),rb:10.5,rs:3.4,band:6.4,band1:2.6,round:1,bulge:.3,flare:2.3,zones:[[-1e9,"deckW"]]});
  const D0=7.3,D1=10,D2=12.7,D3=15.4,D4=18.1;
  sp_fit(k,H,{xb:86,rf:86,ra:-76});
  sp_tur(k,P,"de15","A",66,H.dy(66),0,1.3,0);sp_tur(k,P,"de15","B",49,H.dy(49),0,4.6,0);sp_tur(k,P,"de15","C",-46,H.dy(-46),0,4.6,Math.PI);sp_tur(k,P,"de15","D",-63,H.dy(-63),0,1.3,Math.PI);
  sp_house(k,-36,38,10.4,D0-.2,D1,9,8,{rail:1});sp_house(k,-31,34,7.4,D1,D2,5,4);
  // conning tower with its rangefinder, the bridge, and the tower mast with the foretop cupola
  sp_cyl(k,31,0,D2,D2+4.4,3,2.8,18);k.band("black",sh_ell(31,0,3,3,18),D2+3,D2+3.25,{off:.03,w:.9,gap:.2});k.director(31,D2+4.4,0,{r:2,h:2.2,w:7.4,box:0});
  sp_house(k,18,28.5,5.2,D2,D3,3,0,{glass:11});sp_house(k,18.5,27.5,4.4,D3,D4,3.4,0,{glass:11,wall:1,ov:.5});
  sp_bs(e=>{const wg=[[20,4.2*e],[25,4.2*e],[24.4,8.6*e],[20.6,8.6*e]];k.loft("sup",[[wg,D3-.22],[wg,D3]]);k.face("deckP",wg.map(p=>V3(p[0],D3+.012,p[1])),V3(0,1,0));k.wall("sup",wg,D3,D3+1.15,{skip:i=>i===0});});
  const m0=sh_rr(17,24,2.9,2.4,1.5,4),m1=sh_rr(17.6,23,2.3,2,1.2,4);k.loft("sup",[[m0,D4],[m1,29.5]]);
  for(const[y,rx,rz,cx]of[[22.2,4.6,4.2,20.6],[26,5.4,4.6,20.2],[29.5,4,3.8,20.2]])sp_plat(k,sh_ell(cx,0,rx,rz,16),y,1.05,.6);k.band("glass",sh_ell(20.2,0,4,3.8,16),30,30.6,{off:.06,w:.8,i0:0,i1:16});
  k.director(20.2,30.9,0,{r:2.5,h:2.6,w:10.6,box:0});sp_plat(k,sh_ell(20.2,0,4.1,3.9,14),30.85,0,.5);
  sh_mast(k,17.4,33,0,40,{r:.22,yards:[[37,6]],pole:2});for(const e of[1,-1]){k.searchlight(21,22.25,3.8*e,e>0?-1.1:1.1,.7);k.director(13.5,D2+2.8,8*e,{r:1.5,h:2.2,w:0,box:0});sp_cyl(k,13.5,8*e,D1,D2+2.8,1.6,1.4,10);}
  // funnel with its cap and searchlight platforms, hangars at its sides
  sp_fun(k,6,D2,10.6,7.4,12.2,.7,1.6,{capk:"steel",cap:.14});sp_slp(k,5,D2+6.4,5.4,D2);k.searchlight(11.5,D2+8.2,0,0,.7);if(!sh_LOD)k.box("sup",2.4,.2,2.4,11.6,D2+8.1,0);
  sp_bs(e=>{const hg=[[-3,5.4*e],[10,5.4*e],[10,10.2*e],[-3,10.2*e]];k.loft("sup",[[hg,D1],[hg,D2+.9]]);k.face("deckP",hg.map(p=>V3(p[0],D2+.91,p[1])),V3(0,1,0));if(!sh_LOD)k.box("dark",.08,3.2,3.8,-3.05,D1+1.7,7.8*e);});
  // catapult across the ship, big cranes, boats
  k.catapult(-8,D1+.1,0,31,Math.PI/2);const cr=sp_air(k,P,{b:[-1,11.2],c:[-8,-2,-1.571],w:[-3,23.5],y:D1+.9,yc:D1+.1,h:6,cat:0,st:1.4,el:.5});k.crane(-1,D1+.9,-11.2,{h:6,l:13,el:.6,ry:1.9});
  sp_bs(e=>{k.boat(-15,D1+.8,6*e,10,{cover:1});k.boat(-15.5,D1+.8,2.4*e,8,{motor:1});k.boat(-22,D0+.9,13.6*e,9.5,{cover:e>0});});
  // mainmast on the after hangar, after command post with its rangefinder
  sp_house(k,-28,-19,6,D2,D2+2.6,1,1,{ov:.4});sh_mast(k,-23,D2+2.6,0,37.5,{r:.34,yards:[[31,7]],top:.42,pole:3});sp_plat(k,sh_ell(-23,0,2.6,2.6,12),22.2,1,.4);
  sp_house(k,-35.5,-29.5,3.2,D2,D2+2.2,2,2,{wall:1,ov:.5,ports:0});sp_cyl(k,-32.5,0,D2+2.2,D2+3.6,2.2,2);k.director(-32.5,D2+3.6,0,{r:2.2,h:2.4,w:10.6,ry:Math.PI,box:0});
  if(!sh_LOD){k.rod("sup",[-23,31,0],[-28,32.6,0],.07);k.rod("steel",[17.4,42,0],[-23,38,0],.02);k.rod("steel",[17.4,42,0],[120,H.dy(120)+.3,0],.02);k.rod("steel",[-23,40,0],[-123,H.dy(-123)+4,0],.02);}
  // six twin 15 cm turrets on the upper deck, eight twin 10.5 cm mounts a deck higher
  let si=0;sp_bs((e,sd)=>{sp_tur(k,P,"de6",++si,31,H.dy(31),13.6*e,1.5,sd*.55,{sec:1,arc:1.5});sp_tur(k,P,"de6",++si,9,H.dy(9),15*e,1.5,sd,{sec:1,arc:1.35});sp_tur(k,P,"de6",++si,-24,H.dy(-24),14.4*e,1.5,sd*1.45,{sec:1,arc:1.5});
    for(const x of[21.5,-11,-30]){sp_tur(k,P,"de4",++si,x,D1,(x===-30?8.2:9.6)*e,1.1,sd,{sec:1,rk:1.2,arc:1.45});}
    sp_tur(k,P,"de4",++si,1.5,D2+.9,8.6*e,.5,sd,{sec:1,rk:1.2,arc:1.45});
    // twin 37 mm and the 20 mm guns
    for(const[x,z,y,ry]of[[27,7,D2+.12,.6],[-17,8.6,D1+.12,1.2],[-36.6,5.6,D1+.12,1.5],[36.5,6,D1+.12,.45]])sh_aaTub(k,x,y,z*e,sd*ry,2,2);
    sh_aaTub(k,-40.5,D1+.12,2.4*e,sd*1.6,4,2.1);sh_aaTub(k,82,H.dy(82),5*e,sd*.6,4,2.2);
    sh_aaRow(k,H,92,100,e,3);sh_aaRow(k,H,-80,-90,e,4);sh_aaRow(k,H,-100,-106,e,3);sh_aaRow(k,H,40,45,e,2);sh_aaRow(k,H,14,10,e,2,D3+.12,()=>5*e);});
  sp_bits(k,H,[[78,0],[-76,0],[90,4,1],[90,-4,1],[-74,7,1],[-74,-7,1],[96,6,2],[96,-6,2],[-92,9,2],[-92,-9,2]]);
  return{len:L,beam:B,draught:9.9,height:43,hull:k,parts:P,flag:{at:[-27.8,31.9,0],w:5.5},stripe:[86,124],emblem:{x:-93,z:0,r:8.5,y:H.dy(-93)+.06},cr,marks:sp_marks(H)};});
// ---------- WARSPITE, 1942 ----------
// Queen Elizabeth class after the 1934-37 rebuild: four twin 15 in turrets, the slab-sided "Queen Anne's Mansion" bridge, one large funnel, hangars and a cross-deck catapult behind it, casemate guns along the forecastle deck, low quarterdeck.
sp_def("warspite",{map:{hullA:"xUkM",hullB:"xUkM",hullC:"xUkM",sup:"xUkL",gun:"xUkL",ttop:"xUkM",deckW:"xTeak"},hy:7.2,bands:[["xUkD",60,99,70,99,{sup:1}],["xUkL",38,52,47,58],["xUkD",8,24,-2,14,{sup:1}],["xUkB",-22,-6,-12,-2],["xUkD",-62,-34,-52,-40,{sup:1}],["xUkL",-99,-74,-99,-66]]},()=>{const k=sp_kit(),P=[],L=196.2,B=30.8,hl=L/2,bs=.37,xk=-hl+L*bs;
  const sheer=s=>s>bs?7.2+1.5*Math.pow((s-bs)/(1-bs),2.4):4.9+.15*Math.pow((bs-s)/bs,2);
  const H=sh_hull(k,{L,B,D:2.7,sheer,plan:sh_plan(.6,.3,2.2,2.3,.4,.07),wl:sh_plan(.56,.36,2.1,2.4,.16,.04,1.3),rb:3.2,rs:2.2,band:4.6,band1:2.3,round:1,bulge:.75,flare:1.6,breaks:[bs],zones:[[-1e9,"deckW"]]});
  const D0=7.2,D1=9.9,D2=12.6,DQ=4.9;
  sp_fit(k,H,{xb:64,rf:64,ra:-60,xa:10,xc:19,p2:0,dp:1.6,pa:xk+3});H.ports(-84,xk-3,x=>H.dy(x)-1.5,3.6);
  sp_tur(k,P,"uk15","A",51,H.dy(51),0,1.3,0);sp_tur(k,P,"uk15","B",38.5,H.dy(38.5),0,4.3,0);sp_tur(k,P,"uk15","X",-40,DQ,0,4.6,Math.PI);sp_tur(k,P,"uk15","Y",-53,DQ,0,1.2,Math.PI);
  // shelter deck from the bridge to the mainmast
  sp_house(k,xk+1,31,8.6,D0-.2,D1,5,0,{rail:1});
  // the bridge block: tall, flat sided, three rows of windows, directors and the pole foremast on top
  sp_house(k,15,30,6.2,D1,D2,1.6,0,{n:3});const q0=sh_rr(16,28.6,5.4,1.4,0,3),q1=sh_rr(16.4,28.2,5.1,1.4,0,3);k.loft("sup",[[q0,D2],[q1,24.4]]);const qt=sh_off(q1,.5);k.loft("sup",[[qt,24.2],[qt,24.4]]);k.face("deckP",qt.map(p=>V3(p[0],24.42,p[1])),V3(0,1,0));k.wall("sup",qt,24.4,25.5);
  for(const y of[14.4,17.6,20.8])k.band("glass",q0,y,y+.75,{keep:1,i0:0,i1:9,w:.95,gap:.16,off:.2});if(!sh_LOD)for(const y of[16.6,19.8,23])k.loft("sup",[[sh_off(q0,.25),y],[sh_off(q0,.25),y+.18]]);
  sp_bs(e=>{const wg=[[19,5*e],[24.5,5*e],[23.8,8.6*e],[19.7,8.6*e]];k.loft("sup",[[wg,17.4],[wg,17.6]]);k.wall("sup",wg,17.6,18.7,{skip:i=>i===0});k.director(18.5,24.5,3.4*e,{r:1.2,h:1.7,w:4,radar:"dish"});k.searchlight(26.5,24.45,3.6*e,e>0?-.8:.8,.5);});
  sp_cyl(k,23.5,0,24.4,26.2,2,1.8,12);k.director(23.5,26.2,0,{r:1.9,h:2.2,w:6.4,radar:"mat"});sh_mast(k,16.8,24.4,0,39,{r:.3,yards:[[33.5,8],[36,5]],top:.5,pole:3});k.radar(16.8,39,0,"dish");
  // funnel, pom-pom platforms beside it
  sp_fun(k,5.5,D1,8.6,6.8,12.2,.5,1.6,{cap:.07});
  // hangars abaft the funnel, catapult across the deck, a crane each side
  sp_bs(e=>{const hg=[[-6.5,1.2*e],[.6,1.2*e],[.6,8*e],[-6.5,8*e]];k.loft("sup",[[hg,D1],[hg,D1+5.2]]);k.face("deckP",hg.map(p=>V3(p[0],D1+5.22,p[1])),V3(0,1,0));if(!sh_LOD)k.box("dark",.08,4.2,5.4,-6.55,D1+2.3,4.6*e);});
  k.catapult(-12.5,D1+.1,0,28,Math.PI/2);const cr=sp_air(k,P,{b:[-3,9.2],c:[-12.5,-2,-1.571],w:[-7,20.5],y:D1+5.2,yc:D1+.1,h:3.6,cat:0,st:1.5,el:.4});k.crane(-3,D1+5.2,-9.2,{h:3.6,l:12,el:.5,ry:1.9});
  // after superstructure with the tripod mainmast and the after director
  sp_house(k,-28.5,-19,5.6,D1,D1+2.6,1.5,1.5,{wall:1,ov:.4});sh_mast(k,-21,D1+2.6,0,35,{r:.32,sx:-3,sz:2.2,join:.6,yards:[[30,7]],top:.55,pole:3});k.director(-26,D1+2.7,0,{r:1.5,h:2,w:5,ry:Math.PI,radar:"mat"});
  if(!sh_LOD){k.rod("sup",[-21,28,0],[-25.6,29.6,0],.07);k.rod("steel",[16.8,42,0],[-21,38,0],.02);k.rod("steel",[16.8,42,0],[94,H.dy(94)+.3,0],.02);k.rod("steel",[-21,38,0],[-96,H.dy(-96)+4,0],.02);}
  // 6 in guns in casemates along the forecastle deck side, twin 4 in mounts on the shelter deck
  let si=0;sp_bs((e,sd)=>{for(const x of[31,23,15,7]){const z=(H.dz(x)-.9)*e;sp_tur(k,P,"cas",++si,x,H.dy(x)-3.7,z,.3,sd*(x>20?.75:1),{sec:1,arc:1.05,nb:1,el:.05});}
    for(const x of[-13.5,10.5])sp_tur(k,P,"uk4",++si,x,D1,(x<0?7.2:7.4)*e,1,sd,{sec:1,rk:1.2,arc:1.5});
    // eight barrelled pom-poms, 20 mm
    k.turn("sup",[5,D1,6.4*e],"y",[[0,2],[3.4,2.6]],sh_LOD?6:12);sh_aaTub(k,5,D1+3.4,6.4*e,sd,4,2.5);sh_aaTub(k,-3,D1+5.24,4.6*e,sd,4,2.4);
    sh_aaRow(k,H,-62,-70,e,3);sh_aaRow(k,H,-76,-84,e,3);sh_aaRow(k,H,66,74,e,3);sh_aaRow(k,H,-16,-18.6,e,2,D1+.12,()=>3.2*e);sh_aaRow(k,H,27,29.6,e,2,D2+.12,()=>5.4*e);
    k.boat(-9,D0+.9,12.2*e,9.5,{cover:1});k.boat(-17,D1+.8,5*e*0+e*7.4,8,{cover:e>0,motor:e<0});});
  if(!sh_LOD){const xs=-hl+1.4;for(let i=0;i<5;i++){const a=(i-2)*.5;k.rod("steel",[xs+2-Math.cos(a)*3.4,3.3,Math.sin(a)*5.2],[xs+2-Math.cos(a)*3.4,4.3,Math.sin(a)*5.2],.04);}}
  sp_bits(k,H,[[60,0],[-64,0],[70,3,1],[70,-3,1],[-60,5,1],[-60,-5,1],[76,4,2],[76,-4,2],[-72,7,2],[-72,-7,2]]);
  sp_gear(k,P,H,{r0:-58,r1:62,boats:1}); // nation look run: more deck gear
  return{len:L,beam:B+1.5,draught:9.8,height:42,hull:k,parts:P,flag:{at:[-25.4,28.9,0],w:5},stripe:[64,97],emblem:{x:-76,z:0,r:7.5,y:DQ+.06},cr,marks:sp_marks(H)};});
// ---------- VITTORIO VENETO, 1942 ----------
// Three triple 381 mm turrets (two forward, the after one on a high barbette), the conical tower of stacked rangefinder drums, two capped funnels close together, four triple 152 mm turrets at the corners, a row of small 90 mm turrets, long low quarterdeck with the catapult. Dazzle paint.
sp_def("veneto",{map:{hullA:"xItL",hullB:"xItL",hullC:"xItL"},hy:7.2,bands:[["xItW",102,121,106,121],["xItW",-121,-104,-121,-100],["xItD",70,92,84,96,{sup:1}],["xItD",34,58,26,44,{sup:1}],["xItD",2,12,14,30,{sup:1}],["xItD",-34,-10,-22,-16,{sup:1}],["xItD",-70,-44,-78,-60,{sup:1}],["xItD",-100,-84,-96,-90]]},()=>{const k=sp_kit(),P=[],L=237.8,B=32.8,hl=L/2,bs=.2,xk=-hl+L*bs;
  const sheer=s=>s>bs?7.1+2*Math.pow((s-bs)/(1-bs),2.6):4.7;
  const H=sh_hull(k,{L,B,D:2.7,sheer,plan:sh_plan(.54,.3,2,2.3,.4,.06),wl:sh_plan(.5,.36,1.9,2.4,.16,.04,1.35),rb:9.5,rs:3.4,band:4.5,band1:2.3,round:1,bulge:.3,flare:2.2,breaks:[bs],zones:[[-1e9,"deckP"],[xk+.5,"deckW"],[78,"deckP"]]});
  const D0=7.1,D1=9.8,D2=12.5,DQ=4.7;
  sp_fit(k,H,{xb:80,rf:80,ra:-80,pa:xk+3,dp:1.6});
  sp_tur(k,P,"it15","A",60,H.dy(60),0,1.3,0);sp_tur(k,P,"it15","B",43,H.dy(43),0,4.5,0);sp_tur(k,P,"it15","C",-52,D0,0,3.6,Math.PI);
  sp_house(k,-40,33,8.6,D0-.2,D1,6,6,{rail:1});sp_house(k,-30,29,5.6,D1,D2,4,3);
  // the tower: a cone of drums, each carrying a rangefinder, bridge windows low down
  sp_cyl(k,22,0,D2,17,4.4,4.1,20);k.band("glass",sh_ell(22,0,4.4,4.3,20),14.6,15.3,{keep:1,w:.9,off:.06,i0:15,i1:26});sp_plat(k,sh_ell(22,0,5.6,5.2,18),17,1.05,.5);
  sp_cyl(k,21.6,0,17,20.5,3.6,3.4,18);k.band("glass",sh_ell(21.6,0,3.6,3.6,18),18.6,19.2,{w:.8,off:.06});sp_plat(k,sh_ell(21.6,0,4.6,4.3,16),20.5,1,.4);
  k.director(21.4,20.5,0,{r:3,h:3.3,w:9.2,box:0});k.director(21.2,23.8,0,{r:2.6,h:3.1,w:8,box:0});k.director(21,26.9,0,{r:2.1,h:2.7,w:6.4,box:0});sh_mast(k,19.6,29.6,0,38,{r:.24,yards:[[34,6]],pole:2});
  sp_bs(e=>{k.director(15,D2+.1,4.2*e,{r:1.3,h:1.9,w:4,radar:0});k.searchlight(26,17.05,3.9*e,e>0?-.7:.7,.55);});
  // funnels
  sp_fun(k,5,D2,8,5.6,11,.6,1.4,{cap:.12,capk:"steel"});sp_fun(k,-11.5,D2,8,5.6,10.6,.6,1.4,{cap:.12,capk:"steel"});sp_slp(k,-3.2,D2+4.6,4.4,D2);
  // mainmast and the after director tower
  sh_mast(k,-21,D2,0,34,{r:.3,sx:-2.8,sz:2,join:.6,yards:[[29,7]],top:.55,pole:3});sp_cyl(k,-28,0,D2,D2+4.2,2.3,2.1,14);k.director(-28,D2+4.2,0,{r:2.1,h:2.6,w:7.4,ry:Math.PI,box:0});
  if(!sh_LOD){k.rod("sup",[-21,27,0],[-25.6,28.6,0],.07);k.rod("steel",[19.6,40,0],[-21,37,0],.02);k.rod("steel",[19.6,40,0],[114,H.dy(114)+.3,0],.02);k.rod("steel",[-21,37,0],[-116,DQ+4,0],.02);}
  // four triple 152 mm turrets, twelve 90 mm turrets in a row a side
  let si=0;sp_bs((e,sd)=>{sp_tur(k,P,"it6",++si,31,H.dy(31),12*e,1.3,sd*.4,{sec:1,arc:1.6,el:.06});sp_tur(k,P,"it6",++si,-38.5,D0,11.6*e,1.3,sd*1.6,{sec:1,arc:1.6,el:.06});
    for(let i=0;i<6;i++){const x=17-i*7.4;sp_tur(k,P,"it35",++si,x,D0,13.4*e,1.5,sd,{sec:1,rk:1.25,arc:1.5});}
    // twin 37 mm and 20 mm
    for(const[x,z,y,ry]of[[26.5,7,D1+.12,.5],[-2.5,4.6,D2+.12,1],[-17,4.6,D2+.12,1.2],[-34,6.4,D1+.12,1.4],[12,7,D1+.12,.9],[-24,7,D1+.12,1.2]])sh_aaTub(k,x,y,z*e,sd*ry,2,2);
    sh_aaRow(k,H,84,92,e,3);sh_aaRow(k,H,66,72,e,3);sh_aaRow(k,H,-62,-68,e,3);sh_aaRow(k,H,-78,-88,e,4,DQ);sh_aaRow(k,H,2,-6,e,3,D1+.12,()=>7.6*e);
    k.boat(-45,D0+.9,4.8*e*0+e*13,9,{cover:1});k.crane(-44,D0+.1,8.4*e,{h:4.4,l:8,el:.6,ry:e>0?-1.3:1.3});});
  // quarterdeck: catapult on the centre line, crane at the stern
  const cr=sp_air(k,P,{b:[-114,0],c:[-100,0,Math.PI],w:[-110,13],y:DQ,yc:DQ,h:5.6,cl:20,st:Math.PI});
  sp_bits(k,H,[[74,0],[-74,0,0],[84,3,1],[84,-3,1],[-78,6,1],[-78,-6,1],[92,5,2],[92,-5,2],[-88,8,2],[-88,-8,2]]);
  return{len:L,beam:B,draught:9.6,height:40,hull:k,parts:P,flag:{at:[-25.4,27.9,0],w:5.5},stripe:[82,119],emblem:{x:-84,z:0,r:7,y:DQ+.06},cr,marks:sp_marks(H)};});
// ---------- OKTYABRSKAYA REVOLUTSIYA, 1941 ----------
// Gangut class after the 1931-34 rebuild: four triple 305 mm turrets on one level spread along the hull, raised bow with the sloping icebreaker stem, tubular tower mast, fore funnel bent back to keep the smoke off it, casemate guns in the hull side.
sp_def("oktyabr",{map:{hullA:"xSu",hullB:"xSu",hullC:"xSuD",deckW:"xTeak"}},()=>{const k=sp_kit(),P=[],L=184.9,B=26.9,hl=L/2,bs=.86,xk=-hl+L*bs;
  const sheer=s=>s>bs?6.7+1.3*(s-bs)/(1-bs):5.2+(s>.55?.45*Math.pow((s-.55)/(bs-.55),2):0);
  const H=sh_hull(k,{L,B,D:2.6,sheer,plan:sh_plan(.62,.3,2.3,2.3,.46,.07),wl:sh_plan(.6,.36,2.2,2.4,.2,.04,1.2),rb:8.5,rp:.55,rs:2.6,band:4.4,band1:2.2,round:1,flare:1.5,breaks:[bs],zones:[[-1e9,"deckW"]]});
  const D0=5.25,D1=7.9,D2=10.5,D3=13.1;
  sp_fit(k,H,{xb:0,rf:xk+1,ra:-72,xa:9,xc:17,p2:0,dp:1.5,drop:2.6});
  sp_tur(k,P,"su12","1",57,H.dy(57),0,1.3,0);sp_tur(k,P,"su12","2",14,H.dy(14),0,1.3,Math.PI,{arc:2.45});sp_tur(k,P,"su12","3",-24,D0,0,1.3,Math.PI,{arc:2.45});sp_tur(k,P,"su12","4",-63,D0,0,1.3,Math.PI);
  // forward superstructure: conning tower, bridges, the tubular tower mast with its platforms and rangefinders
  sp_house(k,30,48.5,5,D0+.4,D1,2.5,2,{rail:1});sp_cyl(k,45.6,0,D1,D1+3.4,2.4,2.2,16);k.band("black",sh_ell(45.6,0,2.4,2.4,16),D1+2.3,D1+2.55,{off:.03,w:.9,gap:.2});k.director(45.6,D1+3.4,0,{r:1.7,h:1.9,w:6,box:0});
  sp_house(k,36.5,43.5,4,D1,D2,2,0,{glass:11});sp_house(k,37,43,3.5,D2,D3,2.4,0,{glass:11,wall:1,ov:.5});
  sp_cyl(k,40,0,D3,30,1.9,1.5,14);for(const[y,r]of[[17,3.7],[21,3.4],[25,3.1],[29.6,3.3]])sp_plat(k,sh_ell(40,0,r,r*.92,14),y,1,.5);k.director(40,29.62,0,{r:1.8,h:2.2,w:6.6,box:0});k.director(40,21.02,0,{r:1.2,h:1.6,w:4,radar:0});
  sh_mast(k,38.6,31.5,0,40,{r:.22,yards:[[36,6]],pole:2});sp_bs(e=>{k.searchlight(40.5,25.02,2.4*e,e>0?-1.2:1.2,.55);k.searchlight(39.5,17.02,2.9*e,e>0?-1.4:1.4,.55);});
  // fore funnel: straight for half its height, then swept back
  {const E=(x,g)=>sup(x-3.3*g,x+3.3*g,2.5*g,2.6,sh_LOD?10:20);k.loft("sup",[[E(33.2,1.1),D1],[E(33.2,1),D1+1.2],[E(33,1),14.5],[E(31.6,1),18.5],[E(28.6,.98),21.6],[E(25.6,.95),23.4]]);k.loft("black",[[E(25.6,.99),23.4],[E(24.4,.97),24.1]]);k.face("black",E(24.4,.9).map(p=>V3(p[0],24.12,p[1])),V3(0,1,0));if(!sh_LOD){k.loft("sup",[[E(31.7,1.03),18.2],[E(31.4,1.03),18.6]]);for(const z of[-1.4,1.4])k.bar("sup",[36.2,D1+.3,z],[36,15,z],.14,.14,6);}}
  // after funnel, boats and derricks round it
  sp_fun(k,-7,D0+.3,6.4,4.6,13.4,.5,1.6,{cap:.08});sp_house(k,-2,6.5,3.4,D0+.4,D1,1,1,{ports:0});
  sp_bs(e=>{k.boat(1.5,D0+1,8*e,10,{cover:1});k.boat(-9.5,D0+1,7.6*e,8.5,{motor:e<0,cover:e>0});k.crane(-3.6,D0+.1,5.2*e,{h:5.4,l:9.5,el:.7,ry:e>0?-1.2:1.2});});
  // after conning tower, mainmast with the after rangefinder
  sp_house(k,-50.5,-41.5,4,D0+.4,D1,2,2,{rail:1});sp_cyl(k,-44,0,D1,D1+3,2.1,1.9,14);k.director(-44,D1+3,0,{r:1.5,h:1.8,w:5.4,ry:Math.PI,box:0});
  sp_cyl(k,-48,0,D1,24,1.3,1,12);for(const[y,r]of[[14,2.8],[19,2.5],[23.6,2.4]])sp_plat(k,sh_ell(-48,0,r,r*.92,12),y,1,.4);k.director(-48,23.62,0,{r:1.2,h:1.6,w:4,ry:Math.PI,radar:0});sh_mast(k,-48.4,25,0,36,{r:.2,yards:[[31,6]],pole:2});
  if(!sh_LOD){k.rod("sup",[-48.4,29,0],[-52.6,30.4,0],.07);k.rod("steel",[38.6,42,0],[-48.4,38,0],.02);k.rod("steel",[38.6,42,0],[89,H.dy(89)+.3,0],.02);k.rod("steel",[-48.4,38,0],[-90,D0+4,0],.02);}
  // 120 mm guns in casemates, twin 76 mm mounts on the quarterdeck, 37 mm guns on platforms, machine guns
  let si=0;sp_bs((e,sd)=>{for(const x of[49,24,5,-15,-33,-55]){const z=(H.dz(x)-.8)*e;sp_tur(k,P,"cas",++si,x,H.dy(x)-3.1,z,.3,sd,{sec:1,arc:1.1,nb:1,el:.05});}
    sp_tur(k,P,"uk4",++si,-78,D0,4.6*e,1,sd*1.5,{sec:1,rk:1.2,arc:1.6});
    for(const[x,z,y,ry]of[[28,5.6,D1+.12,.8],[-12.6,5.4,null,1.2],[-39,6,null,1.2],[-53,5.6,D1+.12,1.5],[70,4.4,null,.6]])sh_aaTub(k,x,y??H.dy(x)+.04,z*e,sd*ry,2,1.9);
    sh_aaRow(k,H,74,80,e,3);sh_aaRow(k,H,-70,-74,e,2);sh_aaRow(k,H,-84,-88,e,2);sh_aaRow(k,H,33,31,e,2,D3+.12,()=>3.6*e*0+e*4.1);});
  // scout plane on a cradle aft, lifted by a derrick
  const cr=sp_air(k,P,{b:[-73,6.4],c:[-86,0,Math.PI],w:[-76,16.5],y:D0,yc:D0-.9,h:6,cat:0,st:1.4});if(!sh_LOD)for(const x of[-88,-84.5])k.box("metal",.3,.8,2.6,x,D0+.4,0);
  sp_bits(k,H,[[68,0],[-70,0],[76,3,1],[76,-3,1],[-68,6,1],[-68,-6,1],[36,7,1],[36,-7,1],[-36,7,2],[-36,-7,2]]);
  sp_gear(k,P,H,{boats:1}); // nation look run: more deck gear
  return{len:L,beam:B,draught:9.3,height:42,hull:k,parts:P,flag:{at:[-52.4,29.7,0],w:4.6},stripe:[xk,91],emblem:{x:78,z:0,r:4.4,y:H.dy(78)+.06},cr,marks:sp_marks(H)};});
// ---------- PRINZ EUGEN, May 1941 ----------
// A small Bismarck to the eye: Atlantic bow, four twin 20.3 cm turrets, tower mast, one funnel with a raked cap, hangar and catapult behind it, torpedo tubes on the upper deck. Baltic stripes.
sp_def("eugen",{map:{hullA:"xDeL",hullB:"xDeL",hullC:"xDeL"},hy:6.4,bands:[["xDk",-110,-82,-110,-86],["xDk",84,110,88,110],["xWh",81.8,84,85.8,88],...sp_BALT([44,-2,-40],4,4)]},()=>{const k=sp_kit(),P=[],L=212.5,B=21.7,hl=L/2;
  const sheer=s=>6.4+(s>.55?3*Math.pow((s-.55)/.45,2.2):.4*Math.pow((.55-s)/.55,2));
  const H=sh_hull(k,{L,B,D:2.4,sheer,plan:sh_plan(.56,.34,2.05,2.3,.46,.06),wl:sh_plan(.5,.38,2,2.4,.16,.035,1.35),rb:9.5,rs:3,band:5.4,band1:2.3,round:1,flare:2.3,zones:[[-1e9,"deckW"]]});
  const D0=6.4,D1=8.9,D2=11.4,D3=13.9,D4=16.4;
  sp_fit(k,H,{xb:74,rf:74,ra:-66,as:.85,zc:1.7,hb:1});
  sp_tur(k,P,"de8","A",60,H.dy(60),0,1.1,0);sp_tur(k,P,"de8","B",49.5,H.dy(49.5),0,3.7,0);sp_tur(k,P,"de8","C",-44,H.dy(-44),0,3.7,Math.PI);sp_tur(k,P,"de8","D",-54.5,H.dy(-54.5),0,1.1,Math.PI);
  sp_house(k,-36,40,6.2,D0-.2,D1,5,5,{rail:1});sp_house(k,-4,36,4.6,D1,D2,4,2);
  // bridge, forward director, tower mast with foretop
  sp_house(k,22,33,4.2,D2,D3,3,0,{glass:11});sp_house(k,22.5,31.5,3.5,D3,D4,2.8,0,{glass:11,wall:1,ov:.5});sp_cyl(k,29,0,D4,D4+1.6,1.7,1.6,12);k.director(29,D4+1.6,0,{r:1.6,h:2,w:6.4,box:0});
  sp_bs(e=>{const wg=[[23.5,3.4*e],[28,3.4*e],[27.4,7*e],[24.1,7*e]];k.loft("sup",[[wg,D3-.22],[wg,D3]]);k.wall("sup",wg,D3,D3+1.15,{skip:i=>i===0});k.director(17.5,D2+2.4,5.4*e,{r:1.3,h:2,w:0,box:0});sp_cyl(k,17.5,5.4*e,D1,D2+2.4,1.4,1.25,10);});
  const m0=sh_rr(19.4,25,2.4,2,1.2,4),m1=sh_rr(19.9,24.2,1.9,1.7,1,4);k.loft("sup",[[m0,D4],[m1,26.6]]);for(const[y,rx,rz]of[[20.4,3.8,3.5],[23.6,4.4,3.8],[26.6,3.4,3.2]])sp_plat(k,sh_ell(22,0,rx,rz,14),y,1,.5);
  k.director(22,26.62,0,{r:2,h:2.3,w:7.4,box:0});sh_mast(k,19.8,29,0,36,{r:.2,yards:[[33,5]],pole:2});sp_bs(e=>k.searchlight(22.6,20.45,3*e,e>0?-1.1:1.1,.6));
  // funnel with raked cap, searchlights, mainmast stepped against it
  sp_fun(k,4,D2,9,5.6,9.4,1,1.4,{cap:.2,capk:"steel"});sp_slp(k,3.4,D2+4.8,4.2,D2);sh_mast(k,-3.4,D2,0,34.5,{r:.3,yards:[[29,6.5]],top:.5,pole:3});
  // hangar with the catapult on its roof, cranes, boats
  sp_house(k,-22,-7,5.2,D1,D1+4.4,1,1,{ports:0,ov:.2});k.catapult(-14.5,D1+4.5,0,20,Math.PI/2+.0);if(!sh_LOD)k.box("dark",.08,3.6,6,-22.05,D1+2,0);
  const cr=sp_air(k,P,{b:[-5.4,7.2],c:[-14.5,-1.5,-1.571],w:[-8,15.8],y:D1+.1,yc:D1+4.5,h:8.4,cat:0,st:1.4,el:.3});k.crane(-5.4,D1+.1,-7.2,{h:8.4,l:10.5,el:.3,ry:1.9});
  sp_bs(e=>{k.boat(-28,D1+.8,3.4*e,9,{cover:e>0,motor:e<0});k.boat(-14,D0+.9,8.6*e,8.5,{cover:1});});
  // after command post and rangefinder
  sp_house(k,-35.5,-30,2.8,D1,D1+2.6,1.6,1.6,{wall:1,ov:.5,ports:0});sp_cyl(k,-32.8,0,D1+2.6,D1+4.4,1.8,1.7,12);k.director(-32.8,D1+4.4,0,{r:1.9,h:2.2,w:7.2,ry:Math.PI,box:0});
  if(!sh_LOD){k.rod("sup",[-3.4,29,0],[-8,30.6,0],.07);k.rod("steel",[19.8,38,0],[-3.4,37,0],.02);k.rod("steel",[19.8,38,0],[102,H.dy(102)+.3,0],.02);k.rod("steel",[-3.4,37,0],[-104,H.dy(-104)+4,0],.02);}
  // six twin 10.5 cm mounts, torpedo tubes, twin 37 mm, 20 mm
  let si=0;sp_bs((e,sd)=>{for(const x of[14,-2.5,-26.5]){sp_spon(k,x,7.4*e,2.5,D1,2.4);sp_tur(k,P,"de4",++si,x,D1,7.4*e,.9,sd,{sec:1,rk:1.2,arc:1.5});}
    k.tubes(21,D0+.05,8.3*e,3,0,7.4);k.tubes(-34,D0+.05,8.3*e,3,0,7.4);
    for(const[x,z,y,ry]of[[34.5,3.9,D2+.12,.5],[9,6.6,D1+.12,1],[-38.6,3.6,D1+.12,1.5]])sh_aaTub(k,x,y,z*e,sd*ry,2,1.9);sh_aaTub(k,-9,D1+.12,7.8*e,sd,4,2.1);
    sh_aaRow(k,H,78,84,e,3);sh_aaRow(k,H,-66,-72,e,3);sh_aaRow(k,H,-82,-88,e,3);sh_aaRow(k,H,40,44,e,2);});
  sh_aaTub(k,-90,H.dy(-90),0,Math.PI,4,2.2);
  sp_bits(k,H,[[70,0],[-66,0],[78,3,1],[78,-3,1],[-64,5,1],[-64,-5,1],[84,4,2],[84,-4,2],[-78,6,2],[-78,-6,2]]);
  return{len:L,beam:B,draught:7.2,height:38,hull:k,parts:P,flag:{at:[-7.8,29.9,0],w:4.6},stripe:[74,105],emblem:{x:-74,z:0,r:6.2,y:H.dy(-74)+.06},cr,marks:sp_marks(H)};});
// ---------- ZARA, 1940 ----------
// Heavy cruiser with a long forecastle and low quarterdeck: four twin 203 mm turrets with the barrels close together, a tall bridge under a four-legged mast, two funnels (the fore one much the larger), the catapult fixed on the forecastle at the very bow.
sp_def("zara",{},()=>{const k=sp_kit(),P=[],L=182.8,B=20.6,hl=L/2,bs=.37,xk=-hl+L*bs;
  const sheer=s=>s>bs?6.6+1.9*Math.pow((s-bs)/(1-bs),2.3):4.3+.15*Math.pow((bs-s)/bs,2);
  const H=sh_hull(k,{L,B,D:2.4,sheer,plan:sh_plan(.56,.34,2.05,2.3,.44,.06),wl:sh_plan(.5,.38,2,2.4,.16,.035,1.35),rb:6,rs:3,band:4,band1:2,round:1,flare:2,breaks:[bs],zones:[[-1e9,"deckC"]]});
  const D0=6.6,D1=9.1,D2=11.6,D3=14.1,DQ=4.3;
  sp_fit(k,H,{xb:0,rf:62,ra:-60,as:.82,zc:1.6,xa:10,xc:22,p2:0,pa:xk+3,dp:1.5});H.ports(-80,xk-3,x=>H.dy(x)-1.4,3.6);
  sp_tur(k,P,"it8","A",51,H.dy(51),0,1.1,0);sp_tur(k,P,"it8","B",42,H.dy(42),0,3.5,0);sp_tur(k,P,"it8","X",-45,DQ,0,3.5,Math.PI);sp_tur(k,P,"it8","Y",-54.5,DQ,0,1.1,Math.PI);
  sp_house(k,xk+.2,36,5.2,D0-.2,D1,4,0,{rail:1});
  // bridge: conning tower, stacked bridges, four-legged mast with the main director top
  sp_house(k,23.5,34,4,D1,D2,3,0,{glass:11});sp_house(k,24,32.5,3.4,D2,D3,2.6,0,{glass:11,wall:1,ov:.5});sp_cyl(k,31,0,D3,D3+1.4,1.5,1.4,12);k.director(31,D3+1.4,0,{r:1.4,h:1.8,w:5,box:0});
  for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]])k.bar("sup",[26.5+sx*2.6,D3,sz*2.6],[26.5+sx*.9,25,sz*.9],.26,.2,sh_LOD?4:7);sp_plat(k,sh_ell(26.5,0,3.6,3.3,14),19.5,1,.4);sp_plat(k,sh_ell(26.5,0,3.2,3,14),25,1,.5);
  k.director(26.5,25.02,0,{r:2,h:2.4,w:7.2,box:0});sh_mast(k,25,27.4,0,34,{r:.2,yards:[[31,5]],pole:2});sp_bs(e=>{k.searchlight(26.5,19.55,2.6*e,e>0?-1.2:1.2,.55);k.director(21,D1+.1,3.8*e,{r:1.1,h:1.6,w:3.4,radar:0});});
  // funnels: big fore funnel right behind the bridge, smaller after funnel
  sp_fun(k,14.5,D1,8.2,5.2,10.8,.9,1.4,{cap:.1});sp_fun(k,-8,D1,6.2,4.4,9.4,.9,1.3,{cap:.1});sp_slp(k,3.4,D1+3.4,3.6,D1);
  sp_bs(e=>{k.boat(3,D0+.85,7.4*e,9,{cover:e>0,motor:e<0});k.boat(-14,D1+.75,3*e,7.5,{cover:1});k.crane(-1.5,D1+.1,3.4*e,{h:4.4,l:9,el:.6,ry:e>0?-1.3:1.3});});
  // mainmast and after director on the low deck
  sp_house(k,-33.5,xk-1.5,3.6,DQ-.1,DQ+2.6,2,0,{ov:.3});sp_house(k,-32,-23,2.9,DQ+2.6,DQ+5,1.6,1,{wall:1,ov:.5,ports:0});k.director(-28.5,DQ+5.1,0,{r:1.4,h:1.9,w:5.2,ry:Math.PI,box:0});
  sh_mast(k,-22.4,DQ+2.6,0,30,{r:.28,sx:-2.6,sz:1.9,join:.6,yards:[[25,6]],top:.55,pole:2.6});
  if(!sh_LOD){k.rod("sup",[-22.4,23,0],[-26.6,24.4,0],.06);k.rod("steel",[25,36,0],[-22.4,32,0],.02);k.rod("steel",[25,36,0],[88,H.dy(88)+.3,0],.02);k.rod("steel",[-22.4,32,0],[-89,DQ+3.6,0],.02);}
  // eight twin 100 mm mounts, twin 37 mm, machine guns
  let si=0;sp_bs((e,sd)=>{for(const x of[20,7,-9]){sp_tur(k,P,"it4",++si,x,H.dy(x),8.2*e,1.2,sd,{sec:1,rk:1.2,arc:1.5});}sp_tur(k,P,"it4",++si,-37,DQ,7.4*e,1.2,sd,{sec:1,rk:1.2,arc:1.5});
    for(const[x,z,y,ry]of[[30,5.2,D1+.12,.5],[-3,3.6,D1+.12,1.1],[-17,4,D1+.12,1.4]])sh_aaTub(k,x,y,z*e,sd*ry,2,1.8);sh_aaTub(k,-64,DQ,5.4*e,sd*1.5,2,1.8);
    sh_aaRow(k,H,60,66,e,3);sh_aaRow(k,H,-70,-76,e,3);sh_aaRow(k,H,35,37,e,2,D1+.12,()=>4.6*e);});
  // catapult on the forecastle
  const cr=sp_air(k,P,{b:[64,4.2],c:[76,0,0],w:[70,12],y:H.dy(64),yc:H.dy(76)-.6,h:4.6,cl:22,st:.3});
  sp_bits(k,H,[[58,0],[-62,0],[60,4,1],[60,-4,1],[-60,5,1],[-60,-5,1],[-72,5,2],[-72,-5,2]]);
  return{len:L,beam:B,draught:6.2,height:36,hull:k,parts:P,flag:{at:[-26.4,23.7,0],w:4.4},stripe:[58,91],emblem:{x:-76,z:0,r:5.6,y:DQ+.06},cr,marks:sp_marks(H)};});
// ---------- carrier detail run: closer detail for Enterprise, Akagi and Illustrious ----------
// Everything below is scenery of the full model only: nothing here is a mount, nothing stands on a flight deck where aircraft park or roll, and the light model skips it all.
const sp_q=(k,key,a,b,c,d,h)=>k.face(key,[V3(...a),V3(...b),V3(...c),V3(...d)],V3(...h));
// catwalk hung below a flight deck edge from x0 to x1 on side e: zf(x) inner edge, y floor. o.w width, o.wall a solid bulwark instead of the rail, o.lad [[x, direction]] ladders up to the deck edge
function sp_cw(k,x0,x1,e,y,zf,o={}){if(sh_LOD)return;const w=o.w||1.15,n=Math.max(1,Math.round((x1-x0)/3)),X=i=>x0+(x1-x0)*i/n,R=[];
  for(let i=0;i<n;i++){const a=X(i),b=X(i+1),za=zf(a)*e,zb=zf(b)*e,oa=za+w*e,ob=zb+w*e;
    sp_q(k,"metal",[a,y,za],[b,y,zb],[b,y,ob],[a,y,oa],[0,1,0]);sp_q(k,"sup",[a,y-.08,za],[b,y-.08,zb],[b,y-.08,ob],[a,y-.08,oa],[0,-1,0]);sp_q(k,"sup",[a,y,oa],[b,y,ob],[b,y-.08,ob],[a,y-.08,oa],[0,0,e]);
    if(o.wall){sp_q(k,"sup",[a,y,oa],[b,y,ob],[b,y+1.05,ob],[a,y+1.05,oa],[0,0,e]);sp_q(k,"sup",[a,y,oa-.05*e],[b,y,ob-.05*e],[b,y+1.05,ob-.05*e],[a,y+1.05,oa-.05*e],[0,0,-e]);}
    k.plate("sup",[[a+.3,y-.06,za],[a+.3,y-.06,oa],[a+.3,y-1.05,za]],.08);}
  if(!o.wall){for(let i=0;i<=n;i++)R.push(V3(X(i),y+.02,(zf(X(i))+w-.05)*e));k.rail(R,{h:1});}
  for(const[x,d]of o.lad||[])k.ladder([x,y+.04,(zf(x)+.5)*e],[x+1.25*d,o.top??(y+1.42),(zf(x)+.5)*e],.6);}
// flat fittings of a flight deck, laid into the marks (decals): strips across every st metres (tie-down rails, plate seams), frames round the lifts, catapult tracks [[xa,xb,z]], long seams at zs, worn streaks where aircraft land
function sp_deckFit(m,o,q={}){const{fy,hw,EL,x0,x1}=o,key=q.key||"metal",w=q.w||.1,up=.07,Y=x=>fy(x)+up;
  const seg=x=>{const el=EL.find(([c,a])=>Math.abs(x-c)<a+.5);return el?[[-hw(x)+.6,(el[3]||0)-el[2]-.5],[(el[3]||0)+el[2]+.5,hw(x)-.6]]:[[-hw(x)+.6,hw(x)-.6]];};
  for(let x=x0+(q.a||7);x<x1-(q.b||5);x+=q.st||3.6)for(const[a,b]of seg(x))sp_q(m,key,[x-w/2,Y(x),a],[x+w/2,Y(x),a],[x+w/2,Y(x),b],[x-w/2,Y(x),b],[0,1,0]);
  for(const z of q.zs||[])for(let x=x0+10;x<x1-12;x+=12){if(EL.some(([c,a,ez,zc=0])=>x+12>c-a-.5&&x<c+a+.5&&Math.abs(z-zc)<ez+.5)||Math.abs(z)>Math.min(hw(x),hw(x+12))-.8)continue;sp_q(m,key,[x,Y(x),z-w/2],[x+12,Y(x+12),z-w/2],[x+12,Y(x+12),z+w/2],[x,Y(x),z+w/2],[0,1,0]);}
  for(const[c,a,z,zc=0]of EL){const y=o.FY+up;for(const s of[1,-1]){sp_q(m,"metal",[c-a-.24,y,zc+s*(z+.03)],[c+a+.24,y,zc+s*(z+.03)],[c+a+.24,y,zc+s*(z+.24)],[c-a-.24,y,zc+s*(z+.24)],[0,1,0]);sp_q(m,"metal",[c+s*(a+.03),y,zc-z],[c+s*(a+.24),y,zc-z],[c+s*(a+.24),y,zc+z],[c+s*(a+.03),y,zc+z],[0,1,0]);}}
  for(const[xa,xb,z]of q.cat||[]){sp_q(m,"dark",[xa,Y(xa),z-.17],[xb,Y(xb),z-.17],[xb,Y(xb),z+.17],[xa,Y(xa),z+.17],[0,1,0]);for(const s of[-1,1])sp_q(m,"metal",[xa,Y(xa),z+s*.26-.07],[xb,Y(xb),z+s*.26-.07],[xb,Y(xb),z+s*.26+.07],[xa,Y(xa),z+s*.26+.07],[0,1,0]);}
  let s=q.seed||7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<(q.wear||0);i++){const x=sh_lerp(q.wx[0],q.wx[1],r()),z=(r()-.5)*9,l=5+r()*11,ww=.16+r()*.2;if(EL.some(([c,a,ez,zc=0])=>x+l>c-a-.5&&x<c+a+.5&&Math.abs(z-zc)<ez+.6))continue;sp_q(m,"tyre",[x,Y(x)-.02,z-ww/2],[x+l,Y(x+l)-.02,z-ww/2+.25],[x+l,Y(x+l)-.02,z+ww/2+.25],[x,Y(x)-.02,z+ww/2],[0,1,0]);}}
// crash barrier and other low deck-edge gear: posts folded down flat at the very edge at each x, with the slack wire lying across
const sp_barrier=(k,o,xs)=>{if(sh_LOD)return;const{fy,hw}=o;for(const x of xs)for(const e of[1,-1]){k.box("metal",.2,.1,1.9,x,fy(x)+.05,e*(hw(x)-1.25));k.box("metal",.55,.13,.5,x,fy(x)+.065,e*(hw(x)-.42));}};
// beams under an overhanging flight deck end: cross beams at xs, two fore and aft girders between them
function sp_beams(k,fy,hw,xs,th=.7,zk=.52){if(sh_LOD)return;for(const x of xs)k.box("sup",.2,.46,2*hw(x)-.7,x,fy(x)-th-.23,0);for(const e of[1,-1])for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1];k.bar("sup",[a,fy(a)-th-.3,e*hw(a)*zk],[b,fy(b)-th-.3,e*hw(b)*zk],.16,.16,4);}}
// a line run along the hull plating at height yf(x): degaussing cable, rubbing strake, bulge top
function sp_cable(k,H,x0,x1,yf,o={}){if(sh_LOD)return;const st=o.st||5,r=o.r||.09;for(const e of o.e?[o.e]:[1,-1]){let p=null,i=0;for(let x=x0;x<=x1+.01;x+=st,i++){const F=H.frame(x,yf(x),e);if(!isFinite(F.p.x+F.p.z+F.n.x+F.n.z)){p=null;continue;}const q=F.p.clone().addScaledVector(F.n,r*.8);if(p)k.rod(o.key||"sup",p,q,r);if(o.clip&&i%2===0)k.box("metal",.16,r*3.4,r*3.4,q.x,q.y,q.z);p=q;}}}
// stowed boat boom or accommodation ladder lying along the hull
const sp_boom=(k,H,x0,x1,y,e,r=.11)=>{if(sh_LOD)return;const a=H.frame(x0,y,e),b=H.frame(x1,y,e),A=a.p.addScaledVector(a.n,.3),B=b.p.addScaledVector(b.n,.3);k.bar("sup",[A.x,A.y,A.z],[B.x,B.y,B.z],r,r*.6,5);for(const f of[.15,.6]){const p=A.clone().lerp(B,f);k.box("metal",.2,.3,.5,p.x,p.y,p.z-.15*e);}};
// an aircraft glimpsed through a hangar door: small and dull, wings folded back along the body. x, floor y, z, heading
function sp_hplane(k,x,y,z,ry,key="metal"){if(sh_LOD)return;k.at([x,y,z],()=>{k.spin(key,[[-3.6,1.5,.12,.1],[-1.6,1.45,.45,.36],[1.2,1.5,.62,.55],[2.2,1.5,.6,.6]],6);k.turn("dark",[2.2,1.5,0],"x",[[0,.6],[.25,.5],[.4,.1]],6);k.spin("glass",[[-.4,1.95,.1,.28],[.3,2.15,.3,.33],[1.1,2.05,.1,.3]],5);
    k.wing(key,[.2,1.9,1.25,.3],[.5,1.7,1.3,1.5],.2);k.wing(key,[.2,1.9,1.25,-.3],[.5,1.7,1.3,-1.5],.2);for(const s of[1,-1]){k.slab(key,[[-2.6,1.2],[.3,1.25],[.3,2.6],[-2.2,2.5]],.1,s*1.2);k.rod("dark",[1,1.1,s*.9],[1.1,.1,s*.95],.07);k.box("tyre",.5,.5,.14,1.1,.25,s*.95);}
    k.wing(key,[-3.6,-2.9,1.7,0],[-3.4,-2.9,1.7,1.3],.08);k.wing(key,[-3.6,-2.9,1.7,0],[-3.4,-2.9,1.7,-1.3],.08);k.slab(key,[[-3.7,1.6],[-2.8,1.6],[-3.3,2.7],[-3.7,2.7]],.07);},ry);}
// open hangar of the full model: the long side walls have real door openings, so that the roller doors hang in them and the hangar deck shows behind. o.bays as for sp_hangar, o.shut(e,x) bays kept shut, o.wells lift wells [[x, half length, half width]]
function sp_hangarOpen(k,hg,HY,FY,o){if(sh_LOD){sp_hangar(k,hg,HY,FY,o);return;}const Pt=(p,y)=>V3(p[0],y,p[1]),[xb0,zw,nb,st]=o.bays[0],hh=Math.min(5.6,FY-HY-2.4),yb=HY+.5,yt=HY+hh,yT=FY-.6,S=hg.filter(p=>p[1]===zw).map(p=>p[0]),xa=Math.min(...S),xz=Math.max(...S);
  hg.forEach((a,i)=>{const b=hg[(i+1)%hg.length];if(Math.abs(a[1])===zw&&a[1]===b[1])return;k.face("sup",[Pt(a,HY-.2),Pt(b,HY-.2),Pt(b,yT),Pt(a,yT)],V3((a[0]+b[0])/2,0,(a[1]+b[1])/2));k.face("dark",[Pt(a,HY-.2),Pt(b,HY-.2),Pt(b,yT),Pt(a,yT)],V3(-(a[0]+b[0])/2,0,-(a[1]+b[1])/2));});
  const pan=(x0,x1,y0,y1,z,e)=>{sp_q(k,"sup",[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[0,0,e]);sp_q(k,"dark",[x0,y0,z-.06*e],[x1,y0,z-.06*e],[x1,y1,z-.06*e],[x0,y1,z-.06*e],[0,0,-e]);};
  sp_q(k,"dark",[xa,HY+.03,-zw],[xz,HY+.03,-zw],[xz,HY+.03,zw],[xa,HY+.03,zw],[0,1,0]);
  for(const[c,a,w]of o.wells||[])for(const[p,q,h]of[[[c-a,-w],[c+a,-w],[0,0,-1]],[[c+a,-w],[c+a,w],[1,0,0]],[[c+a,w],[c-a,w],[0,0,1]],[[c-a,w],[c-a,-w],[-1,0,0]]])k.face("dark",[Pt(p,HY),Pt(q,HY),Pt(q,FY-.7),Pt(p,FY-.7)],V3(...h));
  for(const e of[1,-1]){const z=zw*e;pan(xa,xz,HY-.2,yb,z,e);pan(xa,xz,yt,yT,z,e);let px=xa;
    for(let i=0;i<nb;i++){const x=xb0+i*st,op=(i*7+(e>0?3:0))%5,shut=o.shut&&o.shut(e,x),dh=shut?hh-.5:[1.2,hh-.5,2.4,1.2,3.6][op];pan(px,x-4.3,yb,yt,z,e);px=x+4.3;
      k.box("sup",8.6,dh,.1,x,yt-dh/2,z);for(let y=yt-dh+.35;y<yt;y+=.55)k.box("sup",8.6,.06,.16,x,y,z);k.box("sup",9.4,.3,.3,x,yt+.15,z+.1*e);k.box("sup",.35,hh-.2,.3,x-4.5,HY+hh/2+.3,z+.05*e);k.box("sup",.35,hh-.2,.3,x+4.5,HY+hh/2+.3,z+.05*e);k.raft(x-.9,yt+1.3,z+.22*e,{rx:e*1.5,l:2.5,w:1.3});
      if(dh<hh-.6)k.box("sup",8.6,.5,.12,x,yb-.25+.5,z); // sill plate in the doorway
      if(o.fill)o.fill(e,x,i,dh,shut);}
    pan(px,xz,yb,yt,z,e);}}
// gallery fittings: screens between the light guns of a gallery made with sp_gal, ready-use lockers on the inboard side, a ladder up at each end
function sp_galFit(k,x0,x1,e,n,y,z0,w=1.9){if(sh_LOD)return;const l=x1-x0,z1=z0+w*e;for(let i=1;i<n;i++){const x=x0+i*l/n;k.box("sup",.07,1.05,w*.55,x,y+.58,z1-w*.28*e);k.box("sup",.75,.5,.34,x,y+.3,z0+.22*e);}
  for(let i=0;i<n;i++){const x=x0+(i+.5)*l/n;k.box("metal",.34,.3,.3,x+1.35,y+.2,z0+.2*e);}k.ladder([x0+.5,y+.05,z0+.45*e],[x0+1.7,y+1.42,z0+.45*e],.6);k.ladder([x1-.5,y+.05,z0+.45*e],[x1-1.7,y+1.42,z0+.45*e],.6);}
// struts from a sponson down to the ship's side
const sp_struts=(k,H,x,y,z,e,o={})=>{if(sh_LOD)return;for(const d of o.d||[-1.3,1.3]){const xx=x+d,yb=Math.max(1.5,Math.min(H.dy(xx)-.4,y-(o.drop||5.5))),F=H.frame(xx,yb,e);if(!isFinite(F.p.z))continue;k.bar("sup",[xx,y-(o.top||.4),z-.3*e],[F.p.x,F.p.y,F.p.z],.14,.14,5);}};
// small director or look-out tub on a round sponson at a deck edge (scenery)
const sp_dirTub=(k,x,y,z,r=1.3,o={})=>{if(sh_LOD)return;sp_spon(k,x,z,r,y,o.d||2.2);k.tub(x,y,z,r,.95,{n:10});k.turn("metal",[x,y,z],"y",[[0,.28],[.9,.2],[1,.34],[1.25,.34],[1.25,0]],6);k.box("metal",.3,.22,o.w||1.5,x,y+1.2,z,0,o.ry||0);};
// sailors for the close view (instanced, shown and hidden with the gun crews through userData.life). L: [x, deck y, z, facing, pose 0 standing / 1 with glasses / 2 deck hand, jersey colour for pose 2]
function sp_jerseyGeo(part){const id="spman"+part;if(NFX.geo[id])return NFX.geo[id];const k=new Kit(STYLE.us),W="#ffffff";
  if(part){k.box(W,.23,.6,.41,0,1.1,0);both(s=>k.limb(W,V3(0,1.36,.25*s),V3(.05,.92,.27*s),.06,.05,4));k.ball(W,.145,.02,1.6,0,1.05,.8,1.05,true,6);}
  else{both(s=>k.box("#39455c",.16,.82,.15,0,.41,.1*s));k.box("#c08e6c",.17,.2,.17,.02,1.52,0);both(s=>k.box("#c08e6c",.07,.1,.07,.05,.86,.27*s));}
  const g=k.build(40);g.deleteAttribute("aX");return NFX.geo[id]=g;}
function sp_crew(G,n,o,L){const U=G.userData;if(U.lod||typeof NFX==="undefined"||typeof sn_manGeo!=="function"||typeof THREE==="undefined"||!THREE.InstancedMesh)return;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),one=new THREE.Vector3(1,1,1),mat=NFX.mat.crew||(NFX.mat.crew=new THREE.MeshLambertMaterial({vertexColors:true})),out=[];
  const mk=(geo,A,nm,col)=>{if(!A.length)return;const m=new THREE.InstancedMesh(geo,col?(NFX.mat.crewJ||(NFX.mat.crewJ=new THREE.MeshLambertMaterial({vertexColors:true}))):mat,A.length);A.forEach((p,j)=>{E.set(0,p[3]||0,0);Q.setFromEuler(E);M.compose(new THREE.Vector3(p[0],p[1],p[2]),Q,one);m.setMatrixAt(j,M);if(col)m.setColorAt(j,lin(p[5]||"#c9a53a"));});m.instanceMatrix.needsUpdate=true;if(col&&m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;m.visible=!!o.crew;m.name=nm;U.body.add(m);out.push(m);};
  for(const pose of[0,1])mk(sn_manGeo(n,pose),L.filter(p=>(p[4]||0)===pose),"life"+pose);const J=L.filter(p=>p[4]===2);mk(sp_jerseyGeo(0),J,"lifeJ0");mk(sp_jerseyGeo(1),J,"lifeJ1",1);U.life=out;}
// wear on a carrier's hull, as on the national ships (shipnations.js loads later, so this is looked up when the marks are made)
const sp_wear=(m,H,W)=>{if(typeof sn_wear==="function")sn_wear(m,H,W);return m;};
// hangar walls on a plan outline between the hangar deck and the underside of the flight deck. o.bays: [[x of first bay, z, bays, step]] roller doors on the long sides (o.skip(e,x) leaves one out)
function sp_hangar(k,hg,HY,FY,o={}){const Pt=(p,y)=>V3(p[0],y,p[1]);hg.forEach((a,i)=>{const b=hg[(i+1)%hg.length];k.face(o.key||"sup",[Pt(a,HY-.2),Pt(b,HY-.2),Pt(b,FY-.6),Pt(a,FY-.6)],V3((a[0]+b[0])/2,0,(a[1]+b[1])/2));});
  for(const[x0,zw,n,st]of o.bays||[])for(const e of[1,-1])for(let i=0;i<n;i++){const x=x0+i*st,z=zw*e,op=(i*7+(e>0?3:0))%5,hh=Math.min(5.6,FY-HY-2.4);if(o.skip&&o.skip(e,x))continue;k.face("black",[V3(x-4.3,HY+.5,z+.05*e),V3(x+4.3,HY+.5,z+.05*e),V3(x+4.3,HY+hh,z+.05*e),V3(x-4.3,HY+hh,z+.05*e)],V3(0,0,e));
    if(!sh_LOD){const dh=[1.2,hh-.5,2.4,1.2,3.6][op];k.box("sup",8.9,dh,.1,x,HY+hh-dh/2,z+.09*e);k.box("sup",9.4,.3,.3,x,HY+hh+.15,z+.1*e);k.box("sup",.35,hh-.2,.25,x-4.5,HY+hh/2+.3,z+.08*e);k.box("sup",.35,hh-.2,.25,x+4.5,HY+hh/2+.3,z+.08*e);k.raft(x-.9,HY+hh+1.3,z+.22*e,{rx:e*1.5,l:2.5,w:1.3});}}}
// pillars under the overhanging ends of a flight deck: [[x, half spread],...]
const sp_props=(k,H,fy,L,th=.7)=>{for(const[x,w]of L)for(const e of[1,-1]){k.bar("sup",[x,H.dy(x),e*w],[x,fy(x)-th,e*w*1.05],.28,.22,sh_LOD?4:7);if(!sh_LOD)k.rod("sup",[x,H.dy(x)+3,e*w],[x,fy(x)-th-.1,e*w*.4],.1);}};
// ---------- carrier detail: Enterprise ----------
// what shows behind an open hangar door: an aircraft with folded wings, or stores
function sp_entBay(k,HY,e,x,i,dh){if(dh>2.5)return;const y=HY+.04;if(dh<2){sp_hplane(k,x+(i%2?1.1:-.9),y,8.7*e,i%2?.12:Math.PI-.1,"metal");if(i%2)k.box("metal",1.5,.5,.9,x-3,y+.45,9.6*e);}
  else{k.box("wood",1.5,1.1,1.2,x-2.2,y+.55,10*e);k.box("wood",1.1,.9,1,x-.7,y+.45,10.1*e);k.box("canvas",2.4,.8,1.3,x+2,y+.4,9.8*e);for(const d of[0,.75,1.5])k.turn("dark",[x+.6+d,y,8.4*e],"y",[[0,.3],[.9,.3],[.9,0]],6);}}
function sp_entDetail(k,P,H,c){if(sh_LOD)return;const{FY,HY,hw,fy,IZ,I1,I2,I3}=c,GY=FY-1.45;
  for(const e of[1,-1]){
    // catwalks between the galleries, fittings in them, steps down to the 5 in galleries
    sp_cw(k,-70,-62,e,GY,hw,{lad:[[-66,1]]});sp_cw(k,-10,e>0?-1.4:10,e,GY,hw,{});if(e<0)sp_cw(k,58,83.4,e,GY,hw,{lad:[[70,1]]});
    sp_galFit(k,-62,-10,e,9,GY,13.1*e);sp_galFit(k,-88,-70,e,3,GY,13.1*e);if(e<0)sp_galFit(k,10,58,e,8,GY,13.1*e);else sp_galFit(k,66,82,e,3,GY,12.4*e);
    k.ladder([e<0?83.3:82.2,GY+.04,(hw(83)+.6)*e],[85.8,FY-2.66,(hw(86)+.9)*e],.6);k.ladder([-88.2,GY+.04,(hw(-88)+.6)*e],[-90,FY-2.66,(hw(-90)+1)*e],.6);
    for(const[xa,xb]of[[89,97],[-101,-93]]){const xm=(xa+xb)/2,y=FY-2.7,zc=hw(xm)+1.3,pl=[[xa,(zc-2.5)*e],[xb,(zc-2.5)*e],[xb,(zc+2.9)*e],[xa,(zc+2.9)*e]];k.loft("sup",[[sh_mv(pl,0,-.9*e,1,.6),y-.7],[pl,y-.01]]);k.face("deckP",pl.map(p=>V3(p[0],y+.012,p[1])),V3(0,1,0));
      sp_q(k,"sup",[xa+2,y,(zc+2.9)*e],[xb-2,y,(zc+2.9)*e],[xb-2,y+.85,(zc+2.9)*e],[xa+2,y+.85,(zc+2.9)*e],[0,0,e]);sp_q(k,"sup",[xa+2,y,(zc+2.84)*e],[xb-2,y,(zc+2.84)*e],[xb-2,y+.85,(zc+2.84)*e],[xa+2,y+.85,(zc+2.84)*e],[0,0,-e]);
      for(const d of[-1.2,.3,1.6])k.box("sup",1.1,.85,.55,xm+d,y+.43,(zc-2.1)*e);k.box("metal",.5,1.1,.5,xm,y+.55,(zc+.3)*e);k.box("metal",.9,.25,.25,xm,y+1.15,(zc+.3)*e);
      for(const x of[xa-1.5,xm,xb+1.5])k.plate("sup",[[x,y-.1,(zc-2.4)*e],[x,y-.1,(zc+2.2)*e],[x,y-2.3,(zc-2.4)*e]],.1);}
    // aircraft outriggers at deck level, boat on davits under the after gallery, booms, propeller guard
    for(const x of e<0?[61,65,69,73,77,-66]:[-66,84])if(x<80||e>0){const z=hw(x)*e;k.box("metal",.16,.14,2.7,x,FY-.2,z+1.35*e);k.box("metal",.3,.1,.5,x,FY-.1,z+2.5*e);k.rod("metal",[x,FY-.75,z],[x,FY-.25,z+2.2*e],.045);}
    {const x=-80,y=HY+1.25,z=(H.dz(x)+1.35)*e;k.boat(x,y,z,8.2,{cover:e>0,motor:e<0});for(const d of[-2.9,2.9]){k.pipe("sup",[[x+d,HY,(H.dz(x+d)-.3)*e],[x+d,HY+3.3,(H.dz(x+d)-.3)*e],[x+d,HY+3.9,z]],.1,5);k.rod("steel",[x+d,HY+3.9,z],[x+d*.9,y+.9,z],.03);}k.rod("steel",[x-2.9,HY+3.85,z],[x+2.9,HY+3.85,z],.035);}
    sp_boom(k,H,38,53,HY-1.3,e);sp_boom(k,H,-62,-52,HY-1.6,e,.2);
    {const a=H.frame(-106,1.3,e),b=H.frame(-100,1.3,e),o=a.p.clone().add(b.p).multiplyScalar(.5).addScaledVector(a.n,1.9);for(const q of[a.p,b.p])k.rod("sup",q,o,.07);const cc=H.frame(-103,2.6,e);k.rod("sup",cc.p,o,.06);}
    k.rail(H.edge(-102,95,e,3.6));for(const x of[-86,-48,-8,34,66]){const F=H.frame(x,HY-1.2,e);k.box("metal",.5,1.5,.24,F.p.x,F.p.y,F.p.z+.08*e);}}
  H.ports(62,114,x=>H.dy(x)-6.7,3.6);
  // sponsons under the quadruple mounts before and abaft the island
  for(const[xa,xb]of[[-1.2,12],[52,65.4]]){const o=[[xa,11.6],[xb,11.6],[xb,14.25],[xa,14.25]];k.loft("sup",[[[[xa+1.2,11.6],[xb-1.2,11.6],[xb-1.2,11.8],[xa+1.2,11.8]],FY-4.8],[o,FY-.7],[o,FY-.02]]);sp_q(k,"deckP",[xa,FY-.02,13.05],[xb,FY-.02,13.05],[xb,FY-.02,14.25],[xa,FY-.02,14.25],[0,1,0]);
    const R=[];for(let x=xa;x<=xb+.01;x+=(xb-xa)/5)R.push(V3(x,FY,14.2));k.rail(R,{h:1});for(const x of[xa+1.5,xb-1.5])k.box("sup",1,.8,.5,x,FY+.4,13.75);}
  // island: rails and screens, searchlight platforms on the funnel, ladders, halyards, rafts, signal lamps
  {const A=[];for(const[x,z]of[[36.6,2.62],[32,2.62],[27,2.62],[22,2.62],[17,2.62],[13.6,1.9],[12.9,0],[13.6,-1.9],[17,-2.62],[22,-2.62],[27,-2.62],[32,-2.62],[36.6,-2.62]])A.push(V3(x,I1+.11,IZ+z));k.rail(A,{h:1});
    k.wall("sup",sh_off(c.i1,.5),I2+.1,I2+1.05,{skip:i=>i>=11});k.railOl(sh_off(c.i2,.55),I3+.11,{sp:2.2,i0:11,i1:14});
    for(const e of[1,-1]){for(const x of[22,31]){k.box("sup",2.6,.1,1.5,x,I1+7.35,IZ+2.75*e);k.plate("sup",[[x,I1+7.3,IZ+2.05*e],[x,I1+7.3,IZ+3.4*e],[x,I1+5.9,IZ+2.05*e]],.08);const R=[V3(x-1.3,I1+7.4,IZ+2.1*e),V3(x-1.3,I1+7.4,IZ+3.45*e),V3(x+1.3,I1+7.4,IZ+3.45*e),V3(x+1.3,I1+7.4,IZ+2.1*e)];k.rail(R,{h:.95});if(e>0)k.searchlight(x,I1+7.4,IZ+2.7,-1.57,.5);}
      for(const x of[24.5,29])k.raft(x,I1+3.6,IZ+2.2*e,{rx:e*1.5,l:2.4,w:1.3});k.searchlight(49.3,I2+.14,IZ+2.55*e,e>0?-.9:.9,.26);
      k.rod("steel",[40.6,40.5,IZ+4.4*e],[38.2,I3+.3,IZ+2.3*e],.018);k.rod("steel",[40.6,40.5,IZ+3*e],[38.6,I3+.3,IZ+1.9*e],.018);k.rod("steel",[42.6,42.5,IZ+2.4*e],[39,I3+.3,IZ+1.4*e],.018);
      k.box("canvas",1.5,.8,.6,38.4,I3+.5,IZ+1.75*e);k.ladder([36.5,FY+.12,IZ+2.47*e],[36.52,I1+.1,IZ+2.47*e],.5);k.box("metal",.3,.34,.3,44,I2+2.1,IZ+2.45*e);
      k.pipe("sup",[[20,FY+.2,IZ+2.47*e],[20,I1-.3,IZ+2.47*e]],.09,5);k.box("sup",1.3,1.5,.3,26,FY+.85,IZ+2.5*e);k.reel(46,I1+.15,IZ+2.55*e,1.57);}
    k.ladder([19.75,I1+1.25,IZ],[19.3,I1+12.4,IZ],.5);k.ladder([37.82,I3+2.5,IZ],[37.84,I1+(45-I1)*.6-.3,IZ],.42);k.turn("metal",[37.4,48,IZ],"y",[[0,.2],[.1,.45],[.8,.45],[.9,.2]],8);
    k.box("metal",.22,.2,3,16.7,35.2,IZ);for(const e of[1,-1])k.rod("steel",[16.7,35.2,IZ+1.5*e],[14,I1+1.1,IZ+2.3*e],.018);k.radar(16.6,33.8,IZ,"mat",2.4,1.3);
    for(const x of[14.2,34.9])k.vent(x,I1+.1,IZ+1.5,1.2,.3);k.locker(17.8,I1+.1,IZ-1.6,1.4,.7,.7);}
  // beams under the overhanging deck ends, crash barrier posts, the landing signal officer's platform on the port quarter
  sp_beams(k,fy,hw,[96,100,104,108,112,116]);sp_beams(k,fy,hw,[-103,-107,-111,-115,-119]);sp_barrier(k,c,[-40,-34]);
  {const x=-113,z=-hw(x),y=fy(x)-.55;k.box("metal",2.4,.08,1.7,x,y,z-.85);k.plate("canvas",[[x-1.2,y+.3,z-.2],[x-1.2,y+1.9,z-.2],[x-1.2,y+1.9,z-1.55],[x-1.2,y+.3,z-1.55]],.05);for(const d of[-.2,-1.55]){k.rod("metal",[x-1.2,y,z+d],[x-1.2,y+1.95,z+d],.04);k.rod("sup",[x+.9,y-.04,z+d],[x+.6,y-1.3,z+.2],.05);}
    sp_q(k,"web",[x-1,y-.1,z-1.7],[x+1.2,y-.1,z-1.7],[x+1.2,y-.5,z-3],[x-1,y-.5,z-3],[0,1,0]);k.rod("steel",[x-1,y-.5,z-3],[x+1.2,y-.5,z-3],.04);for(const d of[-1,1.2])k.rod("steel",[x+d,y-.1,z-1.7],[x+d,y-.5,z-3],.04);}}
// deck hands in coloured jerseys, look-outs and men in the galleries
function sp_entCrew(c){const{FY,hw,fy,IZ,I1,I2,I3}=c,GY=FY-1.43,Y="#c9a227",B="#2c5a9a",R="#a8281f",G="#2f7a44",N="#6b4a2f",W="#d8d6cc",V="#6a3d86",L=[];
  for(const[x,z,ry,col]of[[53.4,10.4,2.6,Y],[31,9.75,3.3,Y],[22,9.8,2.8,B],[24.2,9.9,.4,B],[-8.2,12.3,3.6,R],[-9.6,12.5,.5,R],[-13,12.4,1.9,V],[-37,-12.4,1.2,G],[-31.5,-12.5,1.9,G],[44,9.85,3,N],[-46,12.5,4.2,B],[66,-12.2,5,W]])L.push([x,FY+.04,z,ry,2,col]);
  L.push([-112.6,fy(-113)-.5,-hw(-113)-.9,3.14,2,Y]);
  for(const[x,e,ry]of[[64,-1,1.4],[75,-1,3],[1,-1,1.7],[-66.5,-1,1.5],[-65.4,1,-1.5],[-5,1,-1.4]])L.push([x,GY,(hw(x)+.62)*e,ry,0]);
  L.push([50.2,I2+.13,IZ+1.15,0,1],[50.2,I2+.13,IZ-1.15,.2,1],[44.3,I2+.13,IZ+2.62,-1.5,1],[45.2,I3+2.43,IZ+.9,-.4,1],[45.2,I3+2.43,IZ-.9,.5,1],[14.1,I1+.13,IZ,3.14,1]);return L;}
// ---------- ENTERPRISE (CV-6), 1942 ----------
// Yorktown class: open hangar with roller doors under a wooden flight deck, three lifts on the centre line, starboard island with a tripod foremast and a broad slab funnel, eight single 5 in guns at the corners. Measure 21, deck stained blue.
sp_def("enterprise",{map:{hullA:"x5N",hullB:"x5N",hullC:"x5N",sup:"x5N",gun:"x5N",ttop:"x5N",deckF:"x20F",deckP:"x20S"}},()=>{const k=sp_kit(),P=[],L=251,B=25.4,FY=17.4,HY=8.75;
  const sheer=s=>8.7+(s>.62?2.7*Math.pow((s-.62)/.38,2.2):0);
  const H=sh_hull(k,{L,B,D:2.6,sheer,plan:sh_plan(.53,.3,2.05,2.3,.5,.05),wl:sh_plan(.5,.36,2,2.4,.2,.035,1.35),rb:8,rs:5,band:6.2,band1:2.6,round:1,bulge:.5,zones:[[-1e9,"deckP"]]});
  H.ports(-114,114,x=>H.dy(x)-1.9,3.4);H.ports(-114,114,x=>H.dy(x)-4.4,3.4);sh_foc(k,H,{xa:112,xc:104,xb:0,drop:3.2});sh_stern(k,H,{h:4.5});for(const e of[1,-1]){k.rail(H.edge(96,124,e,3));k.rail(H.edge(-124,-103,e,3));}
  const hw=x=>x>70?sh_lerp(13.1,9.4,(x-70)/49):x<-96?sh_lerp(13.1,11.2,(-96-x)/25):13.1,fy=x=>FY-(x>112?1.2*Math.pow((x-112)/7,2):x<-114?1.4*Math.pow((-114-x)/7,2):0),EL=[[58,6.9,6.3],[2,6.9,6.3],[-56,6.9,6.3]],x0=-121,x1=119;
  sp_hangarOpen(k,[[94,-5.4],[94,5.4],[80,9.4],[58,11.4],[-74,11.4],[-101,9.6],[-101,-9.6],[-74,-11.4],[58,-11.4],[80,-9.4]],HY,FY,{bays:[[-66,11.4,11,11.6]],wells:EL,shut:(e,x)=>e>0&&x>-2&&x<60,fill:(e,x,i,dh)=>sp_entBay(k,HY,e,x,i,dh)}); // carrier detail: real door openings
  if(!sh_LOD)for(const e of[1,-1])for(let x=-92;x<=60;x+=5.8)k.plate("sup",[[x,FY-.7,11.4*e],[x,FY-.7,12.9*e],[x,FY-2.6,11.4*e]],.12);
  sp_flight(k,P,{FY,HY,hw,fy,x0,x1,EL,xs:[70,-96,112,-114],wires:[-108,-102,-96,-90,-84,-78,-72,-40,-34]});sp_props(k,H,fy,[[98,7],[108,5.6],[115.5,3.4],[-105,8.8],[-113,8],[-119.5,5.6]]);
  // island: bridge and tripod forward, the big funnel, a pole mast aft
  const IZ=12.7,I1=FY+2.6,I2=I1+2.5,I3=I2+2.5,mv=ol=>ol.map(p=>[p[0],p[1]+IZ]);
  k.loft("sup",[[[[13,11.6],[51,11.6],[51,11.8],[13,11.8]],FY-6.5],[[[12,11.6],[52,11.6],[52,15.3],[12,15.3]],FY-.7],[[[12,11.6],[52,11.6],[52,15.3],[12,15.3]],FY]]);
  const i0=mv(sh_rr(13,51,2.4,2.2,2.2,4)),i1=mv(sh_rr(37,50.5,2.4,2.2,0,5)),i2=mv(sh_rr(37.5,50,2.3,2.1,0,5)),i3=mv(sh_rr(38,46,2,1.8,1,4));
  k.house("sup",i0,FY,I1,{top:"deckP",ov:.25});k.house("sup",i1,I1,I2,{top:"deckP",ov:.5});k.band("glass",i1,I1+1.3,I1+1.9,{i0:0,i1:11,w:.8});k.house("sup",i2,I2,I3,{top:"deckP",ov:.6});k.band("glass",i2,I2+1.3,I2+1.95,{keep:1,i0:0,i1:11,w:.8});k.house("sup",i3,I3,I3+2.3,{top:"deckP",ov:.5});k.wall("sup",sh_off(i3,.5),I3+2.4,I3+3.45);
  k.director(42,I3+2.4,IZ,{r:1.4,h:2,w:5,radar:"dish"});for(const e of[1,-1]){k.ports(15,34,FY+1.4,IZ+2.4*e,e,2.8);k.door(31,FY+.1,IZ+2.4*e,e);k.raft(18,FY+1.3,IZ+2.62*e,{rx:e*1.5});}
  k.loft("sup",[[sup(19,35,2.3,3,16).map(p=>[p[0],p[1]+IZ]),I1],[sup(19.6,34.4,2.15,3,16).map(p=>[p[0],p[1]+IZ]),I1+1.2]]);k.funnel(27,I1+1.2,IZ,14,4,11.6,.5,{pipes:[[.55,.28,.14],[.55,-.28,.14],[-.56,0,.18]]});
  sh_mast(k,37.4,I1,IZ,45,{r:.34,sx:2.8,sz:1.5,join:.6,yards:[[40.5,9],[42.5,5]],top:.6,pole:3});k.radar(37.4,I1+(45-I1)*.6+.9,IZ,"mat",5.2,4.6);sh_mast(k,16.6,I1,IZ,37,{r:.24,yards:[[33,5]],pole:2});k.director(15,I1+.1,IZ,{r:1.3,h:1.9,w:4.6,ry:Math.PI,radar:"dish"});
  if(!sh_LOD){k.rod("steel",[37.4,48,IZ],[118,FY+.2,8],.02);k.rod("steel",[16.6,39,IZ],[-120,FY+.2,10],.02);for(const x of[22,31])k.searchlight(x,I1+7.4,IZ-2.7,1.57,.5);}
  sh_aaTub(k,56,FY,11.6,-.5,4,2.3);sh_aaTub(k,61.5,FY,11.4,-.3,4,2.3);sh_aaTub(k,8,FY,11.6,-2.6,4,2.3);sh_aaTub(k,2.6,FY,11.6,-2.8,4,2.3);k.crane(-3.5,FY,12,{h:4.5,l:10,el:.5,ry:2.4});
  // gun galleries at the four corners with two single 5 in each, 20 mm along the deck edges
  let si=0;sp_bs((e,sd)=>{for(const x of[97,89,-93,-101]){const z=(hw(x)+1.7)*e,y=FY-2.7;sp_spon(k,x,z-.4*e,3,y);sp_tur(k,P,"us5s",++si,x,y,z,.5,sd,{sec:1,rk:1.2,arc:1.5,el:.15});}
    sp_gal(k,-62,-10,e,9,FY-1.45,13.1*e);if(e<0)sp_gal(k,10,58,e,8,FY-1.45,13.1*e);else sp_gal(k,66,82,e,3,FY-1.45,12.4*e);sp_gal(k,-88,-70,e,3,FY-1.45,13.1*e);
    sh_aaTub(k,104,H.dy(104),3.6*e,sd*.4,4,2.2);k.boat(-113.5,H.dy(-113)+.8,4.4*e,8,{cover:e>0,motor:e<0});if(!sh_LOD)for(const x of[86,30,-40])k.lattice([x,FY-.3,13.2*e],[x,FY+.4,23*e],.7);});
  sp_gear(k,P,H,{boats:0,st:5});sp_nets(k,P,{x0,x1,hw,fy,skip:(e,x)=>e>0&&x>-12&&x<64}); // nation look run: deck gear and safety nets
  const C={FY,HY,hw,fy,IZ,I1,I2,I3,x0,x1,EL,i0,i1,i2,i3};sp_entDetail(k,P,H,C); // carrier detail
  return{len:L,beam:B+4,draught:8,height:47,hull:k,parts:P,flag:{at:[11.8,36.5,IZ],w:5},stripe:[98,122],deck:{y:FY,x0,x1,hw:13.1,lifts:EL.map(e=>e[0])},park:{b:[-112,0,15,0],t:[-70,-5.5,10.5,11],d:[-37,-5.5,10.5,11],f:[-5,-6,7.6,9]},
    setup:(G,n,o)=>sp_crew(G,n,o,sp_entCrew(C)),
    marks:n=>{const m=sp_cvMarks(n,{fy,hw,EL,x0,x1,FY,glyph:"111100111101111",gx:[98,-110]});sp_deckFit(m,C,{st:3.6,cat:[[70,110,4.3],[70,110,-4.3]],wear:16,wx:[-104,-24]});return sp_wear(m,H,{xa:112,drop:3.2,sp:12});}};});
// ---------- carrier detail: Akagi ----------
function sp_akaDetail(k,P,H,c){if(sh_LOD)return;const{FY,HY,hw,fy,IZ,I1,I2}=c,TY=FY-2.2;
  for(const e of[1,-1]){
    // hangar sides: stiffeners, the ledges of the two hangar storeys, louvred vents, doors to the gallery deck, rail along it
    for(let x=-68;x<=39;x+=4.28)k.box("sup",.14,FY-HY-1.3,.14,x,(FY+HY)/2-.45,13.27*e);k.box("sup",110,.16,.2,-15,HY+4.25,13.3*e);k.box("sup",110,.12,.16,-15,HY+8.4,13.28*e);
    for(const x of[-61,-44,-27,-10,7,24]){const z=13.24*e;sp_q(k,"black",[x-1.3,HY+7.1,z],[x+1.3,HY+7.1,z],[x+1.3,HY+8.1,z],[x-1.3,HY+8.1,z],[0,0,e]);for(const y of[HY+7.35,HY+7.6,HY+7.85])k.box("sup",2.7,.07,.14,x,y,z+.03*e);k.door(x+2.14,HY+.12,13.2*e,e);k.box("sup",1.2,1.3,.4,x-1.4,HY+.75,13.45*e);}
    k.rail(H.edge(-92.5,83.5,e,3.6));
    // degaussing cable below the deck edge, the top of the bulge, booms, refuse chutes
    sp_cable(k,H,-91,122,x=>H.dy(x)-1,{st:4,clip:1,r:.1,e});sp_cable(k,H,-128,-96,x=>H.dy(x)-1,{st:4,clip:1,r:.1,e});sp_cable(k,H,-86,76,x=>3.05,{st:6,r:.14,e,key:"hullB"});
    sp_boom(k,H,46,62,HY-1.5,e);sp_boom(k,H,-52,-40,HY-1.8,e,.2);for(const x of[-84,-30,12,70]){const F=H.frame(x,HY-1.9,e);k.box("metal",.5,1.6,.24,F.p.x,F.p.y,F.p.z+.08*e);}
    // sponsons: struts to the hull, rails and ready-use lockers on the 12 cm platforms, director tubs between the groups
    for(const x of e>0?[40,26,-44]:[40,-22,-44]){const z=(hw(x)+1)*e,y=FY-4.6;sp_struts(k,H,x,y,z,e,{top:3.5,drop:8});const R=[];for(let a=-1.25;a<=1.26;a+=.3125)R.push(V3(x+Math.sin(a)*3.1,y+.02,z+Math.cos(a)*3.1*e));k.rail(R,{h:.95});
      for(const d of[-1.6,1.6])k.box("sup",1.1,.8,.6,x+d,y+.4,(hw(x)-1.25)*e);k.ladder([x-2.6,y+.05,(hw(x)-.5)*e],[x-4.4,TY+.02,(hw(x)+.5)*e],.6);}
    for(const x of e>0?[58,50,-26,-34,-58]:[58,50,24,-34,-58]){sp_struts(k,H,x,TY,(hw(x)+.9)*e,e,{top:2.5,drop:9.6,d:[-.8,.8]});k.box("sup",.9,.7,.5,x,TY+.35,(hw(x)-.75)*e);}
    for(const x of[33,-51])sp_dirTub(k,x,TY,(hw(x)+1)*e,1.3);
    // casemates of the 20 cm guns: sill and hood on the ship's side
    for(const x of[-66,-76]){const yb=H.dy(x)-2.9,z=(H.dz(x)-1.2)*e;k.turn("hullA",[x,yb,z],"y",[[-1.9,1.3],[-1,2.5],[-.02,2.6],[-.02,0]],12);k.turn("hullA",[x,yb,z],"y",[[2.56,2.5],[2.8,2.2],[3.15,.9],[3.15,0]],12);}
    // catwalks between the tubs, with steps up to the deck; fittings of the galleries at the ends
    for(const[a,b]of e>0?[[60.4,69.8],[12,19.5],[-23.6,-15],[-55.6,-50.2]]:[[60.4,69.8],[26.4,31.4],[16.2,21.6],[-15.6,-1.2],[-55.6,-50.2]])sp_cw(k,a,b,e,TY,hw,{lad:b-a>6?[[(a+b)/2,1]]:[]});
    sp_galFit(k,-92,-78,e,3,FY-1.6,(hw(-85)-.2)*e);sp_galFit(k,70,82,e,3,FY-1.9,hw(78)*e);
    // landing lights on an outrigger aft
    {const x=-97,z=hw(x)*e;k.rod("metal",[x,FY-.5,z],[x,FY-.35,z+3.4*e],.06);k.rod("metal",[x,FY-1.6,z],[x,FY-.4,z+2.6*e],.04);for(let i=0;i<4;i++)k.box(i<2?"red":"lens",.3,.22,.3,x,FY-.2,z+(1.2+i*.7)*e);}}
  // pillars under the deck ends: ties and cross bracing, deck beams
  {const PR=[[88,7.6],[99,6.4],[109,5],[118,3],[-98,10.4],[-108,9.6],[-117,8.6],[-124,6.6]];PR.forEach(([x,w],i)=>{const y0=H.dy(x),y1=fy(x)-.7,ym=(y0+y1)/2;k.bar("sup",[x,ym,-w*1.025],[x,ym,w*1.025],.13,.13,5);for(const e of[1,-1]){k.rod("sup",[x,y0+.3,-w*e],[x,ym,w*1.02*e],.07);k.rod("sup",[x,ym,-w*1.02*e],[x,y1-.3,w*1.04*e],.07);
        const q=PR[i+1];if(q&&i!==3){const yq=(H.dy(q[0])+fy(q[0])-.7)/2;k.bar("sup",[x,ym,w*1.025*e],[q[0],yq,q[1]*1.025*e],.1,.1,4);k.rod("sup",[x,y0+.3,w*e],[q[0],yq,q[1]*1.02*e],.06);}}});
    sp_beams(k,fy,hw,[84,88,93,99,104,109,114,118]);sp_beams(k,fy,hw,[-95,-98,-103,-108,-113,-117,-121,-124]);}
  // boat deck aft: a platform on girders above the quarterdeck, boats on it, a travelling hoist under the flight deck
  {const Y=11.3,pl=[[-95,9],[-121,6],[-121,-6],[-95,-9]];k.loft("sup",[[pl,Y-.3],[pl,Y]]);k.face("deckP",pl.map(p=>V3(p[0],Y+.012,p[1])),V3(0,1,0));k.face("sup",pl.map(p=>V3(p[0],Y-.3,p[1])),V3(0,-1,0));k.railOl(pl,Y+.03,{sp:2.6});
    for(const x of[-98,-104,-110,-116,-120])k.box("sup",.22,.45,2*sh_lerp(9,6,(-95-x)/26),x,Y-.52,0);for(const x of[-100,-110,-119])for(const e of[1,-1]){const w=sh_lerp(9,6,(-95-x)/26)*.62;k.bar("sup",[x,H.dy(x),w*e],[x,Y-.3,w*e],.16,.16,5);}
    for(const e of[1,-1]){k.boat(-102,Y+.78,5*e,11,{motor:1});k.boat(-114.5,Y+.72,3.5*e,8.4,{cover:1});k.box("sup",27,.3,.24,-108,17.5,3.3*e);for(const x of[-96,-103,-110,-117])k.rod("sup",[x,17.6,3.3*e],[x,fy(x)-.72,3.3*e],.07);k.ladder([-99.4,H.dy(-99)+.1,7.9*e],[-96.9,Y+.02,7.9*e],.6);}
    k.boat(-103,Y+.72,0,8.8,{cover:1});k.box("metal",1.2,.5,7.2,-106,17.2,0);k.rod("steel",[-106,17,0],[-106,15,0],.03);k.box("metal",.25,.4,.25,-106,14.8,0);}
  // the funnels: rim and bars of the great mouth, more stays, cap of the small one
  {for(const d of[1.46,-1.46])k.box("black",13.6,.26,.3,1,11.75+(d>0?.34:-.34),20.6+d);for(const x of[-5.7,7.7])k.bar("black",[x,11.42,19.14],[x,12.1,22.06],.14,.14,4);for(const x of[-2.3,1,4.3])k.rod("metal",[x,11.44,19.2],[x,12.1,22],.06);
    for(const x of[-2.6,1,4.6])k.bar("sup",[x,10,13.4],[x,14.9,18.3],.14,.14,5);k.pipe("sup",[[-7.6,16,13.3],[-7.6,18.6,15.7],[-7.6,18.2,18.3],[-7.6,15.4,20.6]],.09,5);
    k.box("black",4.4,.3,2.6,-11.5,FY+1.5,16.4);for(const x of[-13.3,-9.7])k.rod("sup",[x,FY+1.2,17.5],[x,FY-1.4,15.3],.05);}
  // island: splinter mattresses hung round the bridge, binoculars, signal lamps, direction finder, halyards, ladder, brackets under its sponson
  {k.band("rope",c.i1,I1+.1,I1+1.1,{off:.05,w:99,gap:0});k.band("web",c.i1,I1+.15,I1+1.06,{off:.1,w:.42,gap:.1});k.band("rope",c.i2,I2+.12,I2+1,{off:.05,w:99,gap:0});k.band("web",c.i2,I2+.16,I2+.96,{off:.1,w:.42,gap:.1});
    const tw=sh_off(c.i2,.45);k.band("rope",tw,I2+2.34,I2+3.26,{off:.04,w:99,gap:0});k.band("web",tw,I2+2.38,I2+3.22,{off:.09,w:.42,gap:.1});
    const A=[[4,2.15],[1.2,2.15],[-.1,1.2],[-.1,-1.2],[1.2,-2.15],[4,-2.15]].map(([x,z])=>V3(x,I1+.11,IZ+z));k.rail(A,{h:1});
    const y=I2+2.32;for(const[x,z]of[[12.5,.7],[12.5,-.7],[7,1.25],[7,-1.25]]){k.rod("metal",[x,y,IZ+z],[x,y+1.2,IZ+z],.05);k.box("metal",.36,.2,.5,x,y+1.28,IZ+z);}for(const e of[1,-1]){k.searchlight(5.9,y,IZ+1.2*e,e>0?-1.2:1.2,.25);
      k.rod("steel",[3.3,FY+11.5,IZ+3.4*e],[1.2,I1+.4,IZ+1.9*e],.018);k.rod("steel",[3.3,FY+13,IZ+1.9*e],[1.7,I1+.4,IZ+1.5*e],.018);k.box("canvas",1.2,.7,.5,2.4,I1+.45,IZ+1.75*e);k.pipe("sup",[[13,FY+.2,IZ+1.3*e],[13,I1-.3,IZ+1.3*e]],.08,5);}
    k.rod("metal",[.9,I1+.1,IZ+.9],[.9,I1+2.9,IZ+.9],.06);for(let i=0;i<8;i++){const a=i/8*TAU,b=(i+1)/8*TAU;k.rod("metal",[.9+Math.cos(a)*.6,I1+3.5+Math.sin(a)*.6,IZ+.9],[.9+Math.cos(b)*.6,I1+3.5+Math.sin(b)*.6,IZ+.9],.035);k.rod("metal",[.9,I1+3.5+Math.sin(a)*.6,IZ+.9+Math.cos(a)*.6],[.9,I1+3.5+Math.sin(b)*.6,IZ+.9+Math.cos(b)*.6],.035);}
    k.ladder([3.55,I1+.12,IZ],[3.57,FY+11.2,IZ],.4);for(const x of[2,7.5,13])k.plate("sup",[[x,FY-.8,-13.3],[x,FY-.8,-17.2],[x,FY-5.4,-13.3]],.12);k.door(8,FY+.1,IZ+2,1);k.box("sup",1,1.4,.3,11,FY+.8,IZ-2.05);}
  sp_barrier(k,c,[-48,-40]);}
function sp_akaCrew(c){const{FY,hw,fy,IZ,I1,I2}=c,TY=FY-2.18,y=I2+2.43,L=[[12.1,y,IZ+.45,0,1],[12.1,y,IZ-.75,.3,1],[7.6,y,IZ-1.3,1.5,1],[6.9,y,IZ+1.25,-1.5,1],[.6,I1+.13,IZ+.2,3.14,1],[1,I1+.13,IZ-1.2,2.5,1]];
  for(const[x,e,ry]of[[64,1,-1.5],[67,1,1],[15,1,-1.4],[-19,1,-1.6],[-54,1,-1.5],[-51.6,1,.2],[65,-1,1.5],[-8,-1,1.6],[-53,-1,1.5],[19,-1,2]])L.push([x,TY,(hw(x)+.6)*e,ry,0]);
  for(const[x,z,ry]of[[-3.2,-12.4,-1],[18.4,-12.6,2.2],[96,hw(96)-.9,.8],[98,-hw(98)+.9,-1]])L.push([x,fy(x)+.04,z,ry,0]);L.push([-108,11.33,1.9,3.3,0],[-109.5,11.33,-1.7,.4,0]);return L;}
// ---------- AKAGI, 1941 ----------
// Battlecruiser hull under a long wooden flight deck whose ends stand on pillars, a small island on the PORT side amidships, one great funnel on the starboard side bent outward and down, three lifts.
sp_def("akagi",{map:{hullA:"xKu",hullB:"xKu",hullC:"xKu",sup:"xKu",gun:"xKu",ttop:"xKu"}},()=>{const k=sp_kit(),P=[],L=260.7,B=31.3,FY=20.6,HY=9.2;
  const sheer=s=>(s<.14?6.6:9.2)+(s>.62?2*Math.pow((s-.62)/.38,2.2):0);
  const H=sh_hull(k,{L,B,D:2.7,sheer,plan:sh_plan(.52,.3,1.95,2.3,.46,.05),wl:sh_plan(.48,.36,1.9,2.4,.18,.035,1.35),rb:9,rs:4,band:6.4,band1:2.6,round:1,bulge:.5,breaks:[.14],zones:[[-1e9,"deckP"]]});
  H.ports(-90,118,x=>H.dy(x)-1.9,3.4);H.ports(-118,118,x=>Math.min(H.dy(x)-1.5,4.7),3.4);H.ports(60,116,x=>H.dy(x)-6.4,3.6);sh_foc(k,H,{xa:117,xc:108,xb:0,drop:3.2});sh_stern(k,H,{h:4});for(const e of[1,-1]){k.rail(H.edge(84,128,e,3));k.rail(H.edge(-129,-95,e,3));}
  const hw=x=>x>60?sh_lerp(15.2,9.2,(x-60)/62):x<-80?sh_lerp(15.2,12.6,(-80-x)/46):15.2,fy=x=>FY-(x>40?.9*(x-40)/82:0)-(x<-108?1.5*Math.pow((-108-x)/18,2):x<-40?.5*(-40-x)/68:0)-(x<-108?.5:0),EL=[[52,5.9,6.4],[-6,6.4,6.4],[-70,6.4,4.4]],x0=-126,x1=122;
  // closed hangar box of two storeys, with rows of scuttles
  const hg=[[82,-7],[82,7],[66,11.6],[40,13.2],[-70,13.2],[-93,11.4],[-93,-11.4],[-70,-13.2],[40,-13.2],[66,-11.6]];sp_hangar(k,hg,HY,FY+.2,{});
  if(!sh_LOD)for(const e of[1,-1]){k.ports(-66,38,HY+2,13.2*e,e,3.6);k.ports(-66,38,HY+6.2,13.2*e,e,3.6);for(let x=-64;x<=38;x+=8.5)k.plate("sup",[[x,FY-.7,13.2*e],[x,FY-.7,14.9*e],[x,FY-3.4,13.2*e]],.12);}
  for(const e of[1,-1]){k.face("black",[V3(82.06,HY+.4,e*.5),V3(82.06,HY+.4,e*6),V3(82.06,HY+5,e*6),V3(82.06,HY+5,e*.5)],V3(1,0,0));k.face("black",[V3(-93.06,7,e*1),V3(-93.06,7,e*9),V3(-93.06,12,e*9),V3(-93.06,12,e*1)],V3(-1,0,0));}
  sp_flight(k,P,{FY,HY:FY-6,hw,fy,x0,x1,EL,xs:[60,-80,-108,40,-40],wires:[-112,-105,-98,-91,-84,-48,-40]});sp_props(k,H,fy,[[88,7.6],[99,6.4],[109,5],[118,3],[-98,10.4],[-108,9.6],[-117,8.6],[-124,6.6]]);
  // the small island on the port side
  const IZ=-15,I1=FY+2.5,I2=I1+2.4,mv=ol=>ol.map(p=>[p[0],p[1]+IZ]);k.loft("sup",[[[[0,-13.3],[15,-13.3],[15,-13.1],[0,-13.1]],FY-6],[[[-1,-17.4],[16,-17.4],[16,-13.1],[-1,-13.1]],FY-.7],[[[-1,-17.4],[16,-17.4],[16,-13.1],[-1,-13.1]],FY]]);
  const i0=mv(sh_rr(0,15,2,1.6,1,4)),i1=mv(sh_rr(4,14.5,2,1.6,0,5)),i2=mv(sh_rr(5,13.5,1.8,1.5,.6,4));k.house("sup",i0,FY,I1,{top:"deckP",ov:.25});k.house("sup",i1,I1,I2,{top:"deckP",ov:.5});k.band("glass",i1,I1+1.2,I1+1.85,{keep:1,i0:0,i1:11,w:.75});k.house("sup",i2,I2,I2+2.2,{top:"deckP",ov:.45});k.band("glass",i2,I2+1.1,I2+1.7,{i0:0,i1:9,w:.7});k.wall("sup",sh_off(i2,.45),I2+2.3,I2+3.3);
  k.director(9.5,I2+2.3,IZ,{r:1.1,h:1.6,w:4.4,box:0});sh_mast(k,3.2,I1,IZ,FY+15.5,{r:.26,sx:-2.2,sz:1.2,join:.6,yards:[[FY+11.5,7],[FY+13,4]],pole:2});if(!sh_LOD){k.searchlight(1.5,I1+.12,IZ,3.1,.5);for(const e of[1,-1])k.ports(1,3.6,FY+1.3,IZ+2*e,e,2.4);}
  // the funnel: a broad trunk out of the starboard side below the deck edge, curving outward and down, with a small second uptake behind it
  {const Z0=[13,15.6,18.2,19.9,20.6],Y0=[16.8,17.6,16.9,14.8,11.8],L0=[8.4,8,7.4,6.9,6.6],th=3,S=[],T=[],cr=(A,t)=>{const i=Math.min(3,Math.floor(t)),f=t-i,p=A[Math.max(0,i-1)],a=A[i],b=A[i+1],q=A[Math.min(4,i+2)];return .5*(2*a+(b-p)*f+(2*p-5*a+4*b-q)*f*f+(3*a-p-3*b+q)*f*f*f);};
    for(let t=0;t<=4.001;t+=sh_LOD?1:.5)T.push(t);const Z=T.map(t=>cr(Z0,t)),Y=T.map(t=>cr(Y0,t)),Lh=T.map(t=>cr(L0,t)),N=T.length,c=.6,h=th/2; // carrier detail: the full model has a rounder trunk of nine sections; the light model keeps the five
    for(let i=0;i<N;i++){const a=Math.max(0,i-1),b=Math.min(N-1,i+1),tz=Z[b]-Z[a],ty=Y[b]-Y[a],l=Math.hypot(tz,ty),nz=-ty/l,ny=tz/l,R=sh_LOD?[[-Lh[i],h],[Lh[i],h],[Lh[i],-h],[-Lh[i],-h]]:[[-Lh[i]+c,h],[Lh[i]-c,h],[Lh[i],h-c],[Lh[i],-h+c],[Lh[i]-c,-h],[-Lh[i]+c,-h],[-Lh[i],-h+c],[-Lh[i],h-c]];S.push(R.map(([u,v])=>V3(u+1,Y[i]+ny*v,Z[i]+nz*v)));}
    const M=S[0].length;for(let i=0;i<N-1;i++){const m=V3(0,0,0);for(const p of S[i])m.add(p);for(const p of S[i+1])m.add(p);m.divideScalar(2*M);for(let j=0;j<M;j++){const q=(j+1)%M,cc=S[i][j].clone().add(S[i+1][q]).multiplyScalar(.5);k.face("sup",[S[i][j],S[i][q],S[i+1][q],S[i+1][j]],cc.sub(m));}}
    k.face("black",S[N-1].map(p=>p.clone().add(V3(0,-.05,0))),V3(0,-1,.2));if(!sh_LOD){for(const i of[2,4,6])for(let j=0;j<M;j++)k.rod("sup",S[i][j],S[i][(j+1)%M],.1);k.bar("sup",[-6,10,13.4],[-6.4,15.4,18.6],.16,.16,5);k.bar("sup",[8,10,13.4],[8.4,15.4,18.6],.16,.16,5);}
    k.loft("sup",[[rect(-13.5,-9.5,1.1).map(p=>[p[0],p[1]+14.4]),15],[rect(-13.5,-9.5,1.1).map(p=>[p[0],p[1]+16.4]),FY+1.6]]);k.face("black",rect(-13.3,-9.7,.95).map(p=>V3(p[0],FY+1.62,p[1]+16.4)),V3(0,1,0));}
  // twin 12 cm mounts on sponsons below the deck edge, 20 cm guns in casemates aft, twin 25 mm
  let si=0;sp_bs((e,sd)=>{for(const x of e>0?[40,26,-44]:[40,-22,-44]){const z=(hw(x)+1.6)*e,y=FY-4.6;sp_spon(k,x,z-.6*e,3.2,y,3.6);sp_tur(k,P,"jp5",++si,x,y,z,.5,sd,{sec:1,rk:1.2,arc:1.5});}
    for(const x of[-66,-76]){sp_tur(k,P,"cas",++si,x,H.dy(x)-2.9,(H.dz(x)-.7)*e,.3,sd*1.15,{sec:1,arc:1,nb:1,el:.05});}
    for(const x of e>0?[58,50,-26,-34,-58]:[58,50,24,-34,-58]){const z=(hw(x)+.9)*e;sp_spon(k,x,z,2.3,FY-2.2,2.6);sh_aaTub(k,x,FY-2.2,z,sd,2,2);}
    sp_gal(k,-92,-78,e,3,FY-1.6,(hw(-85)-.2)*e);sp_gal(k,70,82,e,3,FY-1.9,(hw(78))*e);
    k.boat(-104,H.dy(-104)+.9,6.4*e,10,{cover:e>0,motor:e<0});k.boat(-114,H.dy(-114)+.9,5*e,8,{cover:1});if(!sh_LOD){k.lattice([92,fy(92)-.3,hw(92)*e],[92,fy(92)+.3,(hw(92)+9)*e],.6);k.lattice([-60,FY-.3,15.2*e],[-60,FY+.3,24*e],.6);}});
  sp_gear(k,P,H,{boats:0,st:5});sp_nets(k,P,{x0,x1,hw,fy,skip:(e,x)=>e<0&&x>-4&&x<20||e>0&&x>-16&&x<12}); // nation look run: deck gear and safety nets
  const C={FY,HY,hw,fy,IZ,I1,I2,x0,x1,EL,i0,i1,i2};sp_akaDetail(k,P,H,C); // carrier detail
  return{len:L,beam:B+3,draught:8.7,height:40,hull:k,parts:P,flag:{at:[-129.3,10.2,0],w:5},stripe:[86,128],deck:{y:FY,x0,x1,hw:15.2,lifts:EL.map(e=>e[0])},park:{b:[-116,0,15,0],t:[-74,-5.5,10.5,11],d:[-40,-5.5,10.5,11],f:[-6,-5,7.6,10]},
    setup:(G,n,o)=>sp_crew(G,n,o,sp_akaCrew(C)),
    marks:n=>{const m=sp_cvMarks(n,{fy,hw,EL,x0,x1,FY,sign:96});sp_deckFit(m,C,{st:7.2,a:12,b:8,wear:14,wx:[-112,-30],seed:11});
      for(let z=-8.4;z<8.5;z+=1.2)sp_q(m,"metal",[85.4,fy(85.4)+.08,z-.5],[86.6,fy(86.6)+.08,z-.5],[86.6,fy(86.6)+.08,z+.5],[85.4,fy(85.4)+.08,z+.5],[0,1,0]);return sp_wear(m,H,{xa:117,drop:3.2,sp:12});}};});
// ---------- carrier detail: Illustrious ----------
// side plating from the upper deck to the flight deck. Toward the ends it flares out to the deck edge and it closes the bow; the full model has boat recesses cut into it. Returns zs(x,y): the half breadth of the plating
function sp_illSide(k,H,c){const{HY,FY,hw,fy,x1}=c,xs=[];for(let x=-104;x<=100;x+=6)xs.push(x);const y0=HY-.3,yT=x=>fy(x)-.65,zb=x=>Math.max(.12,Math.min(H.dz(x),hw(x))),zt=x=>Math.max(.15,sh_lerp(Math.min(H.dz(x)+.2,hw(x)-.3),hw(x)-.3,Math.max(sh_ss(56,84,x),sh_ss(-64,-86,x)))),
    zs=(x,y)=>sh_lerp(zb(x),zt(x),sp_cl((y-y0)/(yT(x)-y0),0,1)),pt=(x,y,e)=>[x,y,zs(x,y)*e],wall=(a,b,ya,yb,e,key="hullA")=>sp_q(k,key,pt(a,ya,e),pt(b,ya,e),pt(b,yb<0?yT(b):yb,e),pt(a,yb<0?yT(a):yb,e),[0,.3,e]);
  const REC=e=>sh_LOD?[]:e>0?[[-44,-32],[-26,-14]]:[[-26,-14],[4,16],[28,40]],yo=HY+3.45,ys=HY+.3;
  for(const e of[1,-1]){const R=REC(e);for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],r=R.find(q=>a>=q[0]&&b<=q[1]);if(!r){wall(a,b,y0,-1,e);continue;}wall(a,b,yo,-1,e);wall(a,b,y0,ys,e);if(a===r[0])wall(a,a+.6,ys,yo,e);if(b===r[1])wall(b-.6,b,ys,yo,e);}
    for(const[a,b]of R){const zi=zb((a+b)/2)-3.3,A=a+.6,B=b-.6,zo=x=>zs(x,yo)-.05;sp_q(k,"dark",[A,HY,zi*e],[B,HY,zi*e],[B,yo,zi*e],[A,yo,zi*e],[0,0,e]);sp_q(k,"dark",[A,yo,zi*e],[B,yo,zi*e],[B,yo,zo(B)*e],[A,yo,zo(A)*e],[0,-1,0]);sp_q(k,"dark",[A,HY,zi*e],[A,HY,zo(A)*e],[A,yo,zo(A)*e],[A,yo,zi*e],[1,0,0]);sp_q(k,"dark",[B,HY,zi*e],[B,HY,zo(B)*e],[B,yo,zo(B)*e],[B,yo,zi*e],[-1,0,0]);sp_q(k,"dark",[A,HY+.03,zi*e],[B,HY+.03,zi*e],[B,HY+.03,zo(B)*e],[A,HY+.03,zo(A)*e],[0,1,0]);
      const xm=(a+b)/2,zc=(zb(xm)-1.65)*e;k.boat(xm,HY+.42,zc,9,{cover:(a+e*3)%12===0,motor:(a+e*3)%12!==0});for(const d of[-3.2,3.2]){k.box("metal",.3,.4,2.2,xm+d,HY+.22,zc);k.pipe("sup",[[xm+d,HY,zc-1.3*e],[xm+d,HY+2.9,zc-1.3*e],[xm+d,HY+3.2,zc+.2*e]],.09,5);k.rod("steel",[xm+d,HY+3.2,zc+.2*e],[xm+d*.9,HY+1.5,zc],.03);}k.rod("sup",[A,yo-.15,zo(A)*e-.2*e],[B,yo-.15,zo(B)*e-.2*e],.07);}}
  sp_q(k,"hullA",[-104,y0,-zb(-104)],[-104,y0,zb(-104)],[-104,yT(-104),zt(-104)],[-104,yT(-104),-zt(-104)],[-1,0,0]);
  // closed bow
  const bx=[100,103,106,109,111.4,112.5],tx=x=>Math.min(x,x1-.25),B0=(x,e)=>[x,y0,Math.max(.12,H.dz(x))*e],T0=(x,e)=>[tx(x),yT(tx(x)),Math.max(.15,hw(tx(x))-.3)*e];
  for(const e of[1,-1])for(let i=0;i<bx.length-1;i++){const a=bx[i],b=bx[i+1];sp_q(k,"hullA",B0(a,e),B0(b,e),T0(b,e),T0(a,e),[.5,.2,e]);
    if(!sh_LOD&&i<3){const L=(u,v)=>{const p=B0(a,e),q=B0(b,e),r=T0(b,e),t=T0(a,e),m=(A,Bq)=>A.map((w,j)=>sh_lerp(w,Bq[j],u)),lo=m(p,q),hi=m(t,r);return[sh_lerp(lo[0],hi[0],v)+.03,sh_lerp(lo[1],hi[1],v),sh_lerp(lo[2],hi[2],v)+.06*e];};sp_q(k,"black",L(.2,.42),L(.8,.42),L(.8,.72),L(.2,.72),[.4,0,e]);}}
  {const b=bx[bx.length-1];sp_q(k,"hullA",B0(b,-1),B0(b,1),T0(b,1),T0(b,-1),[1,.3,0]);}
  if(!sh_LOD)for(const e of[1,-1]){const R=REC(e);for(let x=-99;x<=96;x+=3.1){if(R.some(q=>x>q[0]-.6&&x<q[1]+.6))continue;const y=HY+2.75,z=zs(x,y);k.disc("black",V3(x,y,(z+.05)*e),V3(0,.25,e),.17,6);}}
  return zs;}
function sp_illDetail(k,P,H,c){if(sh_LOD)return;const{FY,HY,hw,fy,IZ,I1,I2,zs}=c,GY=FY-1.45;
  for(const e of[1,-1]){
    // catwalks, gallery fittings
    for(const[a,b]of e>0?[[-46.2,-30.2],[59.8,66],[-72,-67.8]]:[[16,19.2],[24.8,28.6],[33.4,38.2],[-3.2,0],[-12,-8.8],[-29.2,-26],[-46.2,-43.6],[-38.4,-34.8],[59.8,66],[-72,-67.8]])sp_cw(k,a,b,e,GY,hw,{wall:1,lad:b-a>8?[[(a+b)/2,1]]:[]});
    sp_galFit(k,66,78,e,3,FY-1.5,hw(74)*e);sp_galFit(k,-84,-72,e,3,FY-1.5,hw(-80)*e);if(e>0)sp_galFit(k,-30,-12,1,4,GY,14.3);else{sp_galFit(k,0,16,e,4,GY,14.3*e);sp_galFit(k,-26,-12,e,3,GY,14.3*e);}
    // high-angle director towers on the port side
    if(e<0)for(const x of[31,-41]){const z=-(hw(x)+1.35),y=FY-.25;sp_spon(k,x,z,2,y,3);k.turn("sup",[x,y,z],"y",[[0,1.9],[.5,1.9],[.5,0]],12);k.director(x,y+.5,z,{r:1.25,h:1.75,w:4.2,ry:Math.PI/2});k.ladder([x-1.7,GY+.05,z+1.2],[x-1.75,y+.5,z+.9],.5);}
    // Carley floats on the plating, degaussing cable, the knuckle below the hangar side, booms
    for(const x of e>0?[-88,-72,-6,66,78]:[-88,-72,-41,66,78])k.raft(x,HY+3.2,(zs(x,HY+3.2)+.25)*e,{rx:e*1.5,l:2.6,w:1.4});
    sp_cable(k,H,-108,109,x=>HY-1,{st:4,clip:1,r:.1,e});sp_cable(k,H,-103,99,x=>HY-.32,{st:6,r:.13,e,key:"hullA"});sp_boom(k,H,60,74,HY-1.7,e);sp_boom(k,H,-72,-62,HY-1.9,e,.2);
    for(const x of[-80,-20,44,84]){const F=H.frame(x,HY-2,e);k.box("metal",.5,1.5,.24,F.p.x,F.p.y,F.p.z+.08*e);}
    // pillars under the after round-down, rail round the quarterdeck
    for(const[x,w]of[[-106.4,6.2],[-110.4,3.9]])k.bar("sup",[x,H.dy(x),e*w],[x,fy(x)-.7,e*w],.22,.2,6);k.rail(H.edge(-112,-104.6,e,2.5));
    // island: signal lamps, halyards, flag lockers, rafts on the funnel, ladders, funnel guys
    k.searchlight(33.3,I2+.14,IZ+2.45*e,e>0?-.9:.9,.26);k.rod("steel",[22.7,33,IZ+3.9*e],[20.3,I1+.9,IZ+1.6*e],.018);k.rod("steel",[22.7,33,IZ+2.6*e],[20.3,I1+.9,IZ+1.3*e],.018);k.box("canvas",1,.8,.6,20.25,I1+.5,IZ+1.55*e);
    k.raft(14.8,I1+3.7,IZ+1.92*e,{rx:e*1.5,l:2.4,w:1.3});k.ladder([20.6,FY+.12,IZ+2.27*e],[20.62,I1+.1,IZ+2.27*e],.5);k.vent(9.1,I1+.1,IZ+1.55*e,1.4,.34);
    for(const d of[-3.4,3.4])k.rod("steel",[14.8+d,I1+7.4,IZ+1.5*e],[14.8+d*1.5,I1+.2,IZ+2.15*e],.02);k.pipe("sup",[[6.4,FY+.2,IZ+2.1*e],[6.4,I1-.3,IZ+2.1*e]],.08,5);}
  sp_beams(k,fy,hw,[-105,-107.5,-110,-111.5]);sp_barrier(k,c,[-44,-38]);
  for(const e of[1,-1]){
    // deck edge lights, butt straps of the side armour, a pipe run under the deck edge, lockers by the pom-pom sponsons, square ports aft
    for(let x=c.x0+9;x<c.x1-7;x+=5)k.box("metal",.34,.09,.2,x,fy(x)+.045,e*(hw(x)-.18));
    for(let x=-58;x<=56;x+=6){const yt=FY-.7,z=(zs(x,(HY+yt)/2)+.03)*e;k.box("hullA",.16,yt-HY+.2,.08,x,(HY-.3+yt)/2,z);}
    {let p=null;for(let x=-100;x<=96.1;x+=4){const y=FY-1.05-(x>84?(x-84)*.03:0),q=V3(x,y,(zs(x,y)+.12)*e);if(p){k.rod("metal",p,q,.07);k.box("sup",.14,.3,.2,q.x,q.y,q.z);}p=q;}}
    if(e<0)for(const x of[22,-6,-32]){k.box("sup",.9,.7,.5,x+3.3,FY-1.1,(hw(x)-.1)*e);}
    for(let x=-101;x<=-89;x+=3){const F=H.frame(x,HY-2.3,e),u=V3(0,1,0),t=F.t,P=(a,b)=>F.p.clone().addScaledVector(F.n,.05).addScaledVector(t,a).addScaledVector(u,b);k.face("black",[P(-.45,-.35),P(.45,-.35),P(.45,.35),P(-.45,.35)],F.n);}
    // awning stanchions and ridge rope on the quarterdeck, more floats on the island, bridge wings
    for(const x of[-111,-108.5,-106]){const z=(H.dz(x)-.35)*e;k.rod("steel",[x,H.dy(x),z],[x,H.dy(x)+2,z],.04);}k.rod("steel",[-111,H.dy(-111)+2,(H.dz(-111)-.35)*e],[-106,H.dy(-106)+2,(H.dz(-106)-.35)*e],.025);
    for(const x of[8.5,26.5])k.raft(x,FY+1.5,IZ+2.42*e,{rx:e*1.5,l:2.4,w:1.3});
    {const pl=[[26.2,IZ+2.5*e],[30.2,IZ+2.5*e],[29.8,IZ+3.9*e],[26.6,IZ+3.9*e]];k.loft("sup",[[pl,I2+2.2],[pl,I2+2.4]]);k.wall("sup",pl,I2+2.4,I2+3.35,{skip:i=>i===0});k.plate("sup",[[28.2,I2+2.2,IZ+2.3*e],[28.2,I2+2.2,IZ+3.7*e],[28.2,I2+.9,IZ+2.3*e]],.08);k.searchlight(28.2,I2+2.42,IZ+3.3*e,e>0?-1.57:1.57,.3);}}
  // pom-pom director tubs on the starboard deck edge, a boat on the quarterdeck, the funnel cage, accommodation ladder
  sp_dirTub(k,-10.6,FY-1.3,15.5,1.2);sp_dirTub(k,37.9,FY-1.3,15.55,1.2);k.boat(-108.6,H.dy(-108.6)+.75,0,7.6,{cover:1});for(const d of[-2,2])k.box("metal",.25,.5,1.9,-108.6+d,H.dy(-108.6)+.3,0);
  {const y=I1+9.62,R=sup(14.8-3.9,14.8+3.9,1.7,2.6,12).map(p=>V3(p[0]-.3,y+.55,p[1]+IZ));R.forEach((p,i)=>{k.rod("metal",p,R[(i+1)%12],.04);if(i%2===0)k.rod("metal",p,V3(p.x,y,p.z),.04);});}
  {const a=H.frame(-46,HY-1.2,1),b=H.frame(-36,HY-1.2,1),A=a.p.addScaledVector(a.n,.45),B=b.p.addScaledVector(b.n,.45);k.box("wood",10,.12,.9,(A.x+B.x)/2,A.y,(A.z+B.z)/2);for(const q of[A,B])k.box("metal",.2,.9,1,q.x,q.y+.4,q.z);k.rod("steel",[A.x,A.y+.85,A.z+.42],[B.x,B.y+.85,B.z+.42],.03);}
  {const A=[[20.6,2.38],[16,2.38],[10,2.38],[6.6,1.9],[4.9,0],[6.6,-1.9],[10,-2.38],[16,-2.38],[20.6,-2.38]].map(([x,z])=>V3(x,I1+.11,IZ+z));k.rail(A,{h:1});k.wall("sup",sh_off(c.i1,.5),I2+.1,I2+1.05,{skip:i=>i>=11});
    // radar type 79: an aerial at each masthead (the second mast stands abaft the funnel); the homing beacon drum on the foremast
    const ae=(x,y)=>{for(const d of[0,-1.3]){k.rod("metal",[x,y+d,IZ-1.7],[x,y+d,IZ+1.7],.05);for(const q of[-1.7,-.57,.57,1.7])k.rod("metal",[x-.8,y+d,IZ+q],[x+.8,y+d,IZ+q],.035);}for(const q of[-1.7,1.7])k.rod("metal",[x,y-1.3,IZ+q],[x,y,IZ+q],.035);};
    ae(22.6,42.5);k.bar("sup",[5.9,I1,IZ],[5.9,36,IZ],.24,.1,6);ae(5.9,36.1);k.yard(5.9,30,IZ,4.4);for(const e of[1,-1])k.rod("steel",[5.9,31,IZ],[9.5,I1+.2,IZ+2.1*e],.02);
    k.turn("metal",[22.6,39,IZ],"y",[[0,.3],[.12,.95],[1.5,.95],[1.62,.3],[1.62,0]],10);for(let i=0;i<10;i++){const a=i/10*TAU;k.rod("sup",[22.6+Math.sin(a)*.97,39.1,IZ+Math.cos(a)*.97],[22.6+Math.sin(a)*.97,40.5,IZ+Math.cos(a)*.97],.03);}
    k.ladder([22.25,I2+2.5,IZ],[22.27,29.3,IZ],.4);k.ladder([10.05,I1+1.1,IZ],[10.3,I1+9.3,IZ],.5);const y=I2+2.42;for(const[x,z]of[[32.3,.9],[32.3,-.9],[25.5,1.5],[25.5,-1.5]]){k.rod("metal",[x,y,IZ+z],[x,y+1.2,IZ+z],.05);k.box("metal",.36,.2,.5,x,y+1.28,IZ+z);}}}
function sp_illCrew(c,H){const{FY,hw,fy,IZ,I1,I2}=c,GY=FY-1.43,y=I2+2.43,L=[[31.7,y,IZ+.5,0,1],[31.6,y,IZ-.6,.3,1],[26.6,y,IZ+1.4,-1.5,1],[26.6,y,IZ-1.4,1.5,1],[34.2,I2+.13,IZ+.8,0,1],[20.3,I1+.13,IZ,3.14,1]];
  for(const[x,e,ry]of[[-40,1,-1.5],[-36,1,.3],[62,1,-1.4],[-70,1,-1.6],[36,-1,1.5],[26.5,-1,1.6],[-45,-1,1.5],[62.5,-1,1.4]])L.push([x,GY,(hw(x)+.6)*e,ry,0]);
  for(const[x,z,ry]of[[3,11.6,3.4],[1.6,11.9,.4],[37.2,11.7,2.6],[-96,-hw(-96)+.7,0],[-10.5,13.4,-1.2]])L.push([x,fy(x)+.04,z,ry,0]);L.push([-105.6,H.dy(-106)+.06,2.2,3.3,0],[-106,H.dy(-106)+.06,-1.9,2.9,0]);return L;}
// ---------- ILLUSTRIOUS, 1941 ----------
// Armoured carrier: the hull plated right up to a steel flight deck with round-downs at both ends, two lifts, a compact starboard island with one funnel and a tripod, sixteen 4.5 in guns in twin turrets sunk into the four corners, eight-barrelled pom-poms.
sp_def("illustrious",{map:{hullA:"xUkM",hullB:"xUkM",hullC:"xUkM",sup:"xUkL",gun:"xUkL",ttop:"xUkM"},hy:12.6,bands:[["xUkD",62,113,82,113],["xUkL",30,44,44,62],["xUkD",-8,22,-20,6],["xUkB",-44,-26,-34,-22],["xUkD",-84,-60,-70,-52],["xUkL",-113,-96,-113,-88]]},()=>{const k=sp_kit(),P=[],L=225.6,B=29.2,hl=L/2,FY=12.9,HY=8.2;
  const sheer=s=>8.2+(s>.7?1.2*Math.pow((s-.7)/.3,2):0);
  const H=sh_hull(k,{L,B,D:2.7,sheer,plan:sh_plan(.55,.32,2.1,2.3,.5,.06),wl:sh_plan(.5,.36,2,2.4,.2,.04,1.35),rb:7,rs:4,band:5.6,band1:2.6,round:1,bulge:.3,zones:[[-1e9,"deckP"]]});
  H.ports(-100,100,x=>H.dy(x)-1.9,3.4);H.ports(-100,100,x=>H.dy(x)-4.2,3.4);sh_foc(k,H,{xa:102,xc:96,xb:0,drop:3});sh_stern(k,H,{h:3.4});
  const hw=x=>{let w=x>56?sh_lerp(14.3,8.6,Math.pow((x-56)/54,1.3)):x<-64?sh_lerp(14.3,10,Math.pow((-64-x)/48,1.3)):14.3;if(x>80)w-=2.6*sh_ss(80,104,x);if(x>103)w*=Math.sqrt(Math.max(.03,1-Math.pow((x-103)/7.4,2)));if(x<-105.5)w*=Math.sqrt(Math.max(.03,1-Math.pow((-105.5-x)/6.9,2)));return w;}/* carrier detail: the deck narrows to rounded ends; unchanged between x=-105 and 80 */,fy=x=>FY-(x>98?1.7*Math.pow((x-98)/12,2):x<-98?2*Math.pow((-98-x)/14,2):0),EL=[[62,6.9,3.5],[-70,6.9,3.5]],x0=-112,x1=110;
  // side plating from the upper deck to the flight deck, with the gun bays cut into the corners
  const zs=sp_illSide(k,H,{HY,FY,hw,fy,x1}); // carrier detail: boat recesses, flared ends, closed bow
  sp_flight(k,P,{FY,HY,hw,fy,x0,x1,EL,key:"deckF",xs:[56,-64,98,-98,104,-105,80,86,92,105,107,109.2,-107,-109,-111.2],wires:[-92,-86,-80,-56,-50,-44,-38]});
  // island
  const IZ=14.4,I1=FY+2.6,I2=I1+2.5,mv=ol=>ol.map(p=>[p[0],p[1]+IZ]);k.loft("sup",[[[[5,13.9],[35,13.9],[35,14.1],[5,14.1]],FY-5.5],[[[4,12.2],[36,12.2],[36,16.8],[4,16.8]],FY-.7],[[[4,12.2],[36,12.2],[36,16.8],[4,16.8]],FY]]);
  const i0=mv(sh_rr(5,35,2.2,2.6,2.6,4)),i1=mv(sh_rr(21,34.5,2.2,2.5,0,5)),i2=mv(sh_rr(22,33.5,2,2.3,0,5));k.house("sup",i0,FY,I1,{top:"deckP",ov:.25});k.house("sup",i1,I1,I2,{top:"deckP",ov:.5});k.band("glass",i1,I1+1.25,I1+1.9,{keep:1,i0:0,i1:11,w:.8});k.house("sup",i2,I2,I2+2.3,{top:"deckP",ov:.5});k.band("glass",i2,I2+1.1,I2+1.75,{i0:0,i1:11,w:.75});k.wall("sup",sh_off(i2,.5),I2+2.4,I2+3.4);
  k.director(29,I2+2.4,IZ,{r:1.3,h:1.9,w:4.4,radar:"dish"});k.director(8,I1+.1,IZ,{r:1.3,h:1.9,w:4.4,ry:Math.PI,radar:"dish"});
  k.loft("sup",[[sup(10,19.5,2.1,3,16).map(p=>[p[0],p[1]+IZ]),I1],[sup(10.4,19.1,1.95,3,16).map(p=>[p[0],p[1]+IZ]),I1+1]]);k.funnel(14.8,I1+1,IZ,8.4,3.7,8.6,.3,{cap:.08,pipes:[[.56,0,.13],[-.56,0,.15]]});
  sh_mast(k,22.6,I1,IZ,39,{r:.3,sx:-2.4,sz:1.4,join:.6,yards:[[33,8],[35.5,4.5]],top:.6,pole:3.4});if(!sh_LOD){k.rod("steel",[22.6,42,IZ],[108,fy(108)+.2,6],.02);k.rod("steel",[22.6,42,IZ],[-110,fy(-110)+.2,8],.02);for(const e of[1,-1]){k.ports(7,19,FY+1.4,IZ+2.2*e,e,2.6);k.door(24,FY+.1,IZ+2.2*e,e);}k.searchlight(20,I1+.12,IZ,1.5,.5);}
  sh_aaTub(k,39.5,FY,12.4,-.5,4,2.4);sh_aaTub(k,.6,FY,12.6,-2.6,4,2.4);sh_aaTub(k,-5.4,FY,12.6,-2.8,4,2.4);k.crane(-12,FY,12.6,{h:4,l:9,el:.5,ry:2.4});
  // twin 4.5 in turrets in the corners, pom-poms on the port side, 20 mm
  let si=0;sp_bs((e,sd)=>{for(const x of[53,45,-53,-61]){const z=(hw(x)-1.5)*e,y=FY-2.3;if(!sh_LOD){k.box("deckP",7.6,.2,5.6,x,y-.05,z+.4*e);}sp_spon(k,x,z+.9*e,3.2,y-.1,3);sp_tur(k,P,"uk45",++si,x,y-.1,z+.7*e,.75,sd,{sec:1,rk:1.1,arc:1.5,el:.2});}
    if(e<0)for(const x of[22,-6,-32]){sp_spon(k,x,(hw(x)+1)*e,2.7,FY-1.6,2.6);sh_aaTub(k,x,FY-1.6,(hw(x)+1)*e,sd,4,2.5);}
    sp_gal(k,-30,-12,1,4,FY-1.45,14.3);if(e<0){sp_gal(k,0,16,e,4,FY-1.45,14.3*e);sp_gal(k,-26,-12,e,3,FY-1.45,14.3*e);}sp_gal(k,66,78,e,3,FY-1.5,hw(74)*e);sp_gal(k,-84,-72,e,3,FY-1.5,hw(-80)*e);
    if(!sh_LOD){k.lattice([40,FY-.3,14.4*e],[40,FY+.4,24*e],.7);k.lattice([-40,FY-.3,14.4*e],[-40,FY+.4,24*e],.7);}});
  sp_gear(k,P,H,{boats:0,st:5});sp_nets(k,P,{x0,x1,hw,fy,skip:(e,x)=>e>0&&x>-16&&x<44}); // nation look run: deck gear and safety nets
  const pt=sp_P.paint,C={FY,HY,hw,fy,IZ,I1,I2,x0,x1,EL,i0,i1,i2,zs};if(sh_LOD)k.bar("sup",[5.9,I1,IZ],[5.9,36,IZ],.24,.1,4);sp_illDetail(k,P,H,C); // carrier detail (the light model keeps the second radar mast)
  return{len:L,beam:B+2,draught:8.5,height:42,hull:k,parts:P,flag:{at:[22.6,34.2,IZ],w:5},stripe:[90,112],deck:{y:FY,x0,x1,hw:14.3,lifts:EL.map(e=>e[0])},park:{b:[-100,0,15,0],t:[-58,-5.5,10.5,11],d:[-24,-5.5,10.5,11],f:[-1,-6,7.6,9]},
    setup:(G,n,o)=>sp_crew(G,n,o,sp_illCrew(C,H)),
    marks:n=>{const m=sp_cvMarks(n,{fy,hw,EL,x0,x1,FY,glyph:"100100100100111",gx:[86]});sp_deckFit(m,C,{key:"dark",w:.07,st:7,a:9,b:8,zs:[-9.6,-4.8,4.8,9.6],cat:[[70,98,-4.6]],wear:12,wx:[-96,-30],seed:5});for(let z=-7;z<7.1;z+=1)sp_q(m,"metal",[90,fy(90)+.08,z-.4],[91,fy(91)+.08,z-.4],[91,fy(91)+.08,z+.4],[90,fy(90)+.08,z+.4],[0,1,0]);sp_wear(m,H,{xa:102,drop:3,sp:12});sp_bandDecal(m,H,pt.bands.map(b=>[b[0],b[1],b[2],b[3],b[4],{...(b[5]||{}),y1:HY-.4}]),pt.hy);return m;}};});
