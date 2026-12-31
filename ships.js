// Ships: five generic warship types shared by every nation, told apart by naval paint, ensign and markings.
// Battleship, cruiser, destroyer, carrier and landing craft, each an original "typical" ship of its class blended from real designs.
// Frame: x forward (bow), y up, z right (starboard). Real metres. Waterline is y=0, the hull goes about 2.5 m below it.
// SHIP[name](st) gives the parts (kits), shipObj(n,name,o) a ready THREE.Group. Everything here starts with sh_ or ship.
const SHIP={},sh_KEYS=[],sh_KI={},sh_DEF={},sh_GEO={},sh_MAT={};
let sh_LOD=0;
const sh_key=k=>sh_KI[k]??(sh_KI[k]=sh_KEYS.push(k)-1),sh_n=n=>sh_LOD?Math.max(5,n>>1):n,sh_lerp=(a,b,t)=>a+(b-a)*t,sh_ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
// ---------- paint ----------
// finish numbers: 0 plain, 1 painted steel, 2 wood deck (planks fore and aft), 3 steel deck, 4 linoleum with brass strips, 5 wooden flight deck (planks across), 6 boot topping, 7 anti-fouling, 8 glass
const sh_PAL={anti:["#6a2a23",7],boot:["#151618",6],black:["#131415",0],dark:["#1c1f21",0],metal:["#47494a",0],steel:["#7f8284",0],glass:["#1f2c33",8],wood:["#76583a",0],canvas:["#a79d82",0],raft:["#6c6f6a",0],rope:["#7d7257",0],chain:["#352f2b",0],brass:["#a88a44",0],white:["#dedbd0",0],red:["#a3251f",0],yellow:["#c9a53a",0],blue:["#2f4f86",0],rust:["#6b4329",0],cork:["#a89d82",0],lens:["#b9c4c8",8],tyre:["#232323",0],olive:["#4d5234",0],green:["#4d5234",0],rubber:["#262523",0],navy:["#1c2f63",0],track:["#2c2a28",0],web:["#8d8362",0],paint:["#70777c",1]};
// per nation: upper hull, lower hull band, upperworks, then the decks (battleship wood, cruiser, destroyer, platforms, flight deck), turret tops, blast bags, deck marking colour
const sh_NAT={
 us:{hullC:"#50607a",hullA:"#9aa3ac",hullB:"#50607a",sup:"#9aa3ac",gun:"#9aa3ac",ttop:["#5e6a79",1],deckW:["#65717f",2],deckC:["#65717f",2],deckM:["#596574",3],deckP:["#5b6776",3],deckF:["#5c6979",5],bag:"#6c7076",mark:"#d8d5c8",mark2:"#c9a53a"},
 uk:{hullC:"#5c646b",hullA:"#5c646b",hullB:"#5c646b",sup:"#99a1a6",gun:"#99a1a6",ttop:["#99a1a6",1],deckW:["#9b8d73",2],deckC:["#9b8d73",2],deckM:["#585d61",3],deckP:["#5b6064",3],deckF:["#575c61",3],bag:"#b1a78d",mark:"#d8d5c8",mark2:"#c9a53a"},
 su:{hullC:"#6c7a86",hullA:"#6c7a86",hullB:"#6c7a86",sup:"#74828e",gun:"#74828e",ttop:["#74828e",1],deckW:["#94866c",2],deckC:["#5b3d33",3],deckM:["#5b3d33",3],deckP:["#5a4038",3],deckF:["#8f8168",5],bag:"#857f70",mark:"#d8d5c8",mark2:"#a3251f"},
 de:{hullC:"#676e72",hullA:"#a6abaa",hullB:"#676e72",sup:"#a6abaa",gun:"#a6abaa",ttop:["#5a6165",1],deckW:["#9d8c6e",2],deckC:["#9d8c6e",2],deckM:["#575c60",3],deckP:["#5d6266",3],deckF:["#96886c",5],bag:"#55595b",mark:"#d8d5c8",mark2:"#141414"},
 jp:{hullC:"#5d6468",hullA:"#5d6468",hullB:"#5d6468",sup:"#5d6468",gun:"#5d6468",ttop:["#5d6468",1],deckW:["#9a8a6d",2],deckC:["#5e3a28",4],deckM:["#5e3a28",4],deckP:["#54595d",3],deckF:["#a29273",5],bag:"#c9c5b6",mark:"#dedbd0",mark2:"#a3251f"},
 it:{hullC:"#aab0b3",hullA:"#aab0b3",hullB:"#aab0b3",sup:"#aab0b3",gun:"#aab0b3",ttop:["#aab0b3",1],deckW:["#a08f71",2],deckC:["#666a6e",3],deckM:["#666a6e",3],deckP:["#6b6f73",3],deckF:["#62666a",3],bag:"#8c8a80",mark:"#dedbd0",mark2:"#a3251f"}};
const sh_col=(n,k)=>{const N=sh_NAT[n]||sh_NAT.us,v=N[k]||sh_PAL[k];if(!v)return[k,0];return typeof v==="string"?[v,1]:v;};
// One material per nation: salt streaks, rust, plating, deck planking, all worked out from the surface finish. o.stripe=[x0,x1]: Italian red and white recognition stripes on the deck between x0 and x1.
// o.emb=[x,z,radius,deck height,nation code,angle]: the national emblem painted on the deck (see sh_emblem).
function sh_mat(n,o={}){const id=n+"|"+(o.stripe?o.stripe.join(","):"")+(o.clean?"c":"")+(o.emb?"|e"+o.emb.join(","):"");if(sh_MAT[id])return sh_MAT[id];const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0});m.extensions={derivatives:true};const st=o.stripe,em=o.emb;
  m.onBeforeCompile=s=>{s.uniforms.uSt={value:new THREE.Vector3(st?st[0]:0,st?st[1]:0,st?1:0)};s.uniforms.uEm={value:new THREE.Vector4(em?em[0]:0,em?em[1]:0,em?em[2]:1,em?em[3]:0)};s.uniforms.uEn={value:new THREE.Vector4(em?em[4]:0,em?Math.cos(em[5]||0):1,em?Math.sin(em[5]||0):0,em?1:0)};
    s.vertexShader="attribute vec2 aF;varying vec3 vP;varying vec3 vO;varying vec2 vF;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvP=position;vO=normal;vF=aF;");
    s.fragmentShader=`varying vec3 vP;varying vec3 vO;varying vec2 vF;uniform vec3 uSt;uniform vec4 uEm;uniform vec4 uEn;float sRo=.78;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ln(float v,float w){float f=fwidth(v);return smoothstep(w-f*.6,w+f*.6,abs(fract(v)-.5))*clamp(1.25-f*2.4,0.,1.);}
float eA(float d,float w){return clamp(.5-d/w,0.,1.);}
float eStar(vec2 p,float r,float rf){const vec2 k1=vec2(.809016994,-.587785252);const vec2 k2=vec2(-.809016994,-.587785252);p.x=abs(p.x);p-=2.*max(dot(k1,p),0.)*k1;p-=2.*max(dot(k2,p),0.)*k2;p.x=abs(p.x);p.y-=r;vec2 ba=rf*vec2(.587785252,.809016994)-vec2(0.,1.);float h=clamp(dot(p,ba)/dot(ba,ba),0.,r);return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y);}
float eShield(vec2 p,float g){float hw=.8-g,ax=abs(p.x);if(p.y>-.12)return max(ax-hw,p.y-(.92-g));float t=min(1.,(-.12-p.y)/(.9-g*1.15));return(ax-hw*(1.-t*t))*.7+step(.999,t);}
// national deck emblems in a unit circle, p.y toward the top. c: 0 us, 1 uk, 2 su, 3 de, 4 jp, 5 it. Returns paint colour and cover
vec4 eMark(vec2 p,float c,float w){const vec3 W=vec3(.66,.65,.6);const vec3 R=vec3(.24,.008,.007);const vec3 B=vec3(.005,.016,.095);const vec3 K=vec3(.01,.01,.012);float r=length(p);vec2 a=abs(p);vec4 o;
 if(c<.5){o=vec4(W,eA(r-1.,w));o.rgb=mix(o.rgb,B,eA(r-.9,w));o.rgb=mix(o.rgb,W,eA(eStar(p,.86,.42),w));}
 else if(c<1.5){o=vec4(vec3(.6,.4,.035),eA(r-1.,w));o.rgb=mix(o.rgb,B,eA(r-.9,w));o.rgb=mix(o.rgb,W,eA(r-.6,w));o.rgb=mix(o.rgb,R,eA(r-.31,w));}
 else if(c<2.5){float s=eStar(p,1.,.46);o=vec4(W,eA(s,w));o.rgb=mix(o.rgb,R,eA(s+.1,w));}
 else if(c<3.5){o=vec4(R,eA(r-1.,w));o.rgb=mix(o.rgb,W,eA(r-.74,w));o.rgb=mix(o.rgb,K,eA(min(max(a.x-.58,a.y-.16),max(a.x-.16,a.y-.58)),w));}
 else if(c<4.5){o=vec4(W,eA(max(a.x,a.y)-.86,w));o.rgb=mix(o.rgb,R,eA(r-.54,w));}
 else{o=vec4(W,eA(eShield(p,0.),w));o.rgb=mix(o.rgb,vec3(.012,.04,.2),eA(eShield(p,.07),w));float q=eA(eShield(p,.2),w);o.rgb=mix(o.rgb,R,q);o.rgb=mix(o.rgb,W,q*max(eA(a.x-.14,w),eA(abs(p.y-.3)-.14,w)));}
 return o;}
`+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
{vec3 oN=normalize(vO),col=diffuseColor.rgb;float fin=floor(vF.x+.5),Y=vP.y+vF.y,sd=1.-abs(oN.y),up=smoothstep(.5,.9,oN.y);
float g1=n3(vP*.31),g2=n3(vP*1.9+3.),g4=n3(vP*8.3);
if(uEn.w>.5&&vF.y<.01&&(fin==2.||fin==3.||fin==4.)&&oN.y>.8&&abs(vP.y-uEm.w)<.8){vec2 q=(vP.xz-uEm.xy)/uEm.z;if(max(abs(q.x),abs(q.y))<1.08){vec2 p=vec2(q.y*uEn.y-q.x*uEn.z,q.x*uEn.y+q.y*uEn.z);float w=max(fwidth(p.x),fwidth(p.y))+1e-5;vec4 e=eMark(p,uEn.x,w);
 float fd=clamp(1.3-w*uEm.z*5.,0.,1.),wr=smoothstep(.5,.85,n3(vP*.42+9.)*.65+g2*.35);e.a*=(1.-.26*wr)*(1.-.3*smoothstep(.6,.88,g4)*fd)*.97;col=mix(col,e.rgb,e.a);}}
if(fin==1.){col*=.88+.2*g1+.06*(g2-.5);
 float sk=n3(vec3(vP.x*2.7,vP.y*.2,vP.z*2.7));col*=1.-.17*smoothstep(.52,.9,sk)*sd;
 float sk2=n3(vec3(vP.x*7.,vP.y*.33,vP.z*7.)+11.);col=mix(col,col*1.13+.01,.35*smoothstep(.6,.9,sk2)*sd);
 float rs=smoothstep(.8,.95,n3(vec3(vP.x*4.6,vP.y*.42,vP.z*4.6)+7.))*sd*smoothstep(.35,.75,g1);col=mix(col,vec3(.17,.075,.03),rs*.5);
 col*=1.-.1*ln(Y/2.3+.5,.485)*sd-.08*ln((vP.x+floor(Y/2.3)*3.1)/8.6,.494)*sd;
 float wl=(1.-smoothstep(.2,3.4,Y+(g2-.5)*2.2))*sd;col=mix(col,col*.8+vec3(.022,.016,.01),wl*.55);col=mix(col,vec3(.13,.07,.035),wl*.4*smoothstep(.5,.9,n3(vec3(vP.x*1.3,vP.y*.5,vP.z*1.3)+2.)*.7+sk*.5));
 col=mix(col,col*1.1+.012,up*.4*g2);col=mix(col,vec3(dot(col,vec3(.34)))*1.06,.16*smoothstep(.4,.8,n3(vP*.13+21.)));/* nation look: sun faded patches */sRo=.72+.2*g4;}
else if(fin==2.||fin==5.){float pv=(fin==2.?vP.z:vP.x)/.2,pu=(fin==2.?vP.x:vP.z);float id=h3(vec3(floor(pv),floor(pu/6.+h3(vec3(floor(pv),3.,1.))*5.),2.));float fd=clamp(1.3-fwidth(pv)*1.6,0.,1.);
 col*=1.+(id-.5)*.2*fd;col*=1.-.38*ln(pv,.44);col*=.86+.24*g1+.1*(g2-.5);col=mix(col,vec3(dot(col,vec3(.33))),.25*g2);
 {float tr=smoothstep(.42,.78,n3(vec3(vP.x*.045,2.,vP.z*.42)+4.));col*=1.-.11*tr;col=mix(col,col*vec3(.93,.9,.86),.3*smoothstep(.55,.9,n3(vP*.21+8.)));}/* nation look: darker trodden lanes and stains on planked decks */
 if(fin==5.){col*=1.-.16*ln(vP.z/3.05,.49);float ty=smoothstep(.45,.8,n3(vec3(vP.x*.05,1.,vP.z*.9)))*smoothstep(.3,.7,g1);col*=1.-.22*ty;}sRo=.92;}
else if(fin==3.){col*=.84+.26*g1+.12*(g2-.5);col*=1.-.085*ln(vP.x/2.4,.488)-.06*ln((vP.z+floor(vP.x/2.4)*.8)/1.6,.488);col*=1.-.1*smoothstep(.42,.78,n3(vec3(vP.x*.045,2.,vP.z*.42)+4.));/* nation look: plate seams and trodden lanes on steel decks */col=mix(col,col*.72,smoothstep(.62,.9,n3(vP*.9+5.))*.5);col=mix(col,vec3(.2,.095,.045),.22*smoothstep(.78,.95,g4*.45+g2*.6));sRo=.85;}
else if(fin==4.){col*=.86+.22*g1+.1*(g2-.5);float bs=ln(vP.x/1.9,.482);col=mix(col,vec3(.3,.24,.1),bs*.55);col*=1.-.12*smoothstep(.42,.78,n3(vec3(vP.x*.045,2.,vP.z*.42)+4.));/* nation look: worn lanes on linoleum */col=mix(col,col*.7,smoothstep(.6,.9,n3(vP*.8+2.))*.4);sRo=.6;}
else if(fin==6.){col=mix(col,vec3(.11,.1,.085),.5*g4+.3*g2);col=mix(col,vec3(.16,.08,.04),.35*smoothstep(.5,.8,g2));sRo=.6;}
else if(fin==7.){col*=.7+.5*g2;col=mix(col,vec3(.08,.1,.07),.4*g4);sRo=.6;}
else if(fin==8.){sRo=.12;}
else{col*=.85+.25*g2;}
if(uSt.z>.5&&(fin==2.||fin==3.||fin==4.)&&oN.y>.8&&vP.x>uSt.x&&vP.x<uSt.y){float b=fract((vP.x+vP.z)/7.);float e=fwidth((vP.x+vP.z)/7.);float w=smoothstep(.5-e,.5+e,b)*(1.-smoothstep(1.-e,1.,b))+(1.-smoothstep(0.,e,b));vec3 sc=mix(vec3(.5,.07,.055),vec3(.72,.71,.66),clamp(w,0.,1.));col=sc*(.8+.3*g1+.12*(g2-.5));}
diffuseColor.rgb=col;}`).replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=sRo;");};
  m.customProgramCacheKey=()=>"sh3"+(st?1:0);return sh_MAT[id]=m;}
// ---------- outlines (plan view polygons [[x,z],...]) ----------
const sh_cen=ol=>{let x=0,z=0;for(const p of ol){x+=p[0];z+=p[1];}return[x/ol.length,z/ol.length];};
// grow (d>0) or shrink a convex outline by d metres
const sh_off=(ol,d)=>{const c=sh_cen(ol),n=ol.length;return ol.map((p,i)=>{const a=ol[(i+n-1)%n],b=ol[(i+1)%n];let nx=0,nz=0,m=0;for(const[u,v]of[[a,p],[p,b]]){const ex=v[0]-u[0],ez=v[1]-u[1],l=Math.hypot(ex,ez);if(l<1e-6)continue;let mx=ez/l,mz=-ex/l;if(mx*((u[0]+v[0])/2-c[0])+mz*((u[1]+v[1])/2-c[1])<0){mx=-mx;mz=-mz;}nx+=mx;nz+=mz;m++;}const l2=nx*nx+nz*nz,f=m>1&&l2>.2?2/l2:1/Math.sqrt(l2||1);return[p[0]+nx*f*d,p[1]+nz*f*d];});};
// deckhouse outline from x0 (aft) to x1 (fore), half width w, with a rounded nose of length lf at the front and lb at the back (0 = square end), n steps per quarter
const sh_rr=(x0,x1,w,lf=0,lb=0,n=4)=>{const P=[];n=sh_LOD?Math.max(2,n>>1):n;if(lf>0)for(let i=0;i<=2*n;i++){const a=-Math.PI/2+i/(2*n)*Math.PI;P.push([x1-lf+lf*Math.cos(a),w*Math.sin(a)]);}else P.push([x1,-w],[x1,w]);if(lb>0)for(let i=0;i<=2*n;i++){const a=Math.PI/2+i/(2*n)*Math.PI;P.push([x0+lb+lb*Math.cos(a),w*Math.sin(a)]);}else P.push([x0,w],[x0,-w]);return P;};
const sh_mv=(ol,dx,dz=0,sx=1,sz=1)=>{const c=sh_cen(ol);return ol.map(p=>[c[0]+(p[0]-c[0])*sx+dx,c[1]+(p[1]-c[1])*sz+dz]);};
const sh_ell=(x,z,rx,rz,n=16)=>{const m=sh_n(n);return Array.from({length:m},(_,i)=>[x+Math.cos(i/m*TAU)*rx,z+Math.sin(i/m*TAU)*rz]);};
// ---------- kit ----------
class sh_Kit extends VKit{
  constructor(){super(STYLE.us);}
  color(k){return this.cc[k]||(this.cc[k]=[sh_key(k),0,0,0]);}
  turn(k,c,ax,P,n=20,fl=false){super.turn(k,c,ax,P,fl?n:sh_n(n),fl);}
  // flat polygon of V3 points facing the way h points
  face(k,P,h){const n=P.length,c=V3(0,0,0);for(const p of P)c.add(p);this.c=c.divideScalar(n).addScaledVector(h,-1e3);for(let i=1;i<n-1;i++)this.tri(k,P[0],P[i],P[i+1]);this.c=null;}
  // thin rod without end caps (rails, rigging, aerials): 6 triangles
  rod(k,a,b,r){const A=a.isVector3?a:V3(...a),B=b.isVector3?b:V3(...b),d=B.clone().sub(A).normalize(),u=Math.abs(d.y)>.9?V3(1,0,0):V3(0,1,0),e=d.clone().cross(u).normalize(),f=d.clone().cross(e),P=[0,1,2].map(i=>e.clone().multiplyScalar(Math.cos(i*TAU/3)*r).addScaledVector(f,Math.sin(i*TAU/3)*r));for(let i=0;i<3;i++){const j=(i+1)%3,h=P[i].clone().add(P[j]);this.face(k,[A.clone().add(P[i]),A.clone().add(P[j]),B.clone().add(P[j]),B.clone().add(P[i])],h);}}
  line(k,L,r){for(let i=0;i<L.length-1;i++)this.rod(k,L[i],L[i+1],r);}
  // deckhouse: walls from outline ol between y0 and y1, o.top = deck colour key laid on the roof with an overhang o.ov
  house(k,ol,y0,y1,o={}){this.loft(k,[[ol,y0],[o.ol2||ol,y1]]);if(o.top){const e=sh_off(o.ol2||ol,o.ov??.25);this.loft(o.rim||k,[[e,y1-.02],[e,y1+.1]]);this.face(o.top,e.map(p=>V3(p[0],y1+.105,p[1])),V3(0,1,0));}}
  // thin wall standing on an outline (splinter shields, bulwarks, tubs). o.skip(i) leaves a gap at segment i
  wall(k,ol,y0,y1,o={}){const th=o.th||.07,I=sh_off(ol,-th),n=ol.length,c=sh_cen(ol);for(let i=0;i<n;i++){if(o.skip&&o.skip(i))continue;const j=(i+1)%n,h=V3((ol[i][0]+ol[j][0])/2-c[0],0,(ol[i][1]+ol[j][1])/2-c[1]).normalize(),P=(q,y)=>V3(q[0],y,q[1]);this.face(k,[P(ol[i],y0),P(ol[j],y0),P(ol[j],y1),P(ol[i],y1)],h);if(sh_LOD)continue;this.face(o.kin||k,[P(I[i],y0),P(I[j],y0),P(I[j],y1),P(I[i],y1)],h.clone().negate());this.face(k,[P(ol[i],y1),P(ol[j],y1),P(I[j],y1),P(I[i],y1)],V3(0,1,0));}}
  // row of panes or panels just outside an outline between y0 and y1 (bridge windows)
  band(k,ol,y0,y1,o={}){if(sh_LOD&&!o.keep)return;const E=sh_off(ol,o.off||.04),n=ol.length,c=sh_cen(ol),g=sh_LOD?0:o.gap??.12;if(sh_LOD)o={...o,w:99,i0:Math.ceil((o.i0||0)/2),i1:o.i1!=null?Math.floor(o.i1/2):n};for(let i=o.i0||0;i<(o.i1??n);i++){const a=E[i%n],b=E[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.25)continue;const m=Math.max(1,Math.round(l/(o.w||1.1)));for(let q=0;q<m;q++){const f0=(q+g)/m,f1=(q+1-g)/m,A=[sh_lerp(a[0],b[0],f0),sh_lerp(a[1],b[1],f0)],B=[sh_lerp(a[0],b[0],f1),sh_lerp(a[1],b[1],f1)];this.face(k,[V3(A[0],y0,A[1]),V3(B[0],y0,B[1]),V3(B[0],y1,B[1]),V3(A[0],y1,A[1])],V3((a[0]+b[0])/2-c[0],0,(a[1]+b[1])/2-c[1]));}}}
  // guard rail along V3 points: stanchions and two wires
  rail(P,o={}){if(sh_LOD)return;const h=o.h||1.05,k=o.k||"steel";for(let i=0;i<P.length;i++){const a=P[i];this.rod(k,a,V3(a.x,a.y+h,a.z),.035);if(i<P.length-1){const b=P[i+1];for(const f of[.52,1])this.rod(k,V3(a.x,a.y+h*f,a.z),V3(b.x,b.y+h*f,b.z),.022);}}}
  // rail round an outline at height y, stanchions every sp metres
  railOl(ol,y,o={}){if(sh_LOD)return;const n=ol.length,P=[],sp=o.sp||2.4;for(let i=o.i0||0;i<(o.i1??n);i++){const a=ol[i%n],b=ol[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/sp));for(let q=0;q<m;q++)P.push(V3(sh_lerp(a[0],b[0],q/m),y,sh_lerp(a[1],b[1],q/m)));if(i===(o.i1??n)-1)P.push(V3(b[0],y,b[1]));}this.rail(P,o);}
  // sloping ladder from a to b ([x,y,z]) of width w
  ladder(a,b,w=.7){if(sh_LOD)return;const A=V3(...a),B=V3(...b),d=B.clone().sub(A),s=V3(d.z,0,-d.x).normalize();if(s.lengthSq()<.5)s.set(0,0,1);for(const e of[-1,1]){const o=s.clone().multiplyScalar(e*w/2);this.rod("steel",A.clone().add(o),B.clone().add(o),.045);this.rod("steel",A.clone().add(o).add(V3(0,.9,0)),B.clone().add(o).add(V3(0,.9,0)),.025);}const n=Math.max(2,Math.round(d.length()/.45));for(let i=1;i<n;i++){const p=A.clone().addScaledVector(d,i/n),o=s.clone().multiplyScalar(w/2),f=V3(d.x,0,d.z).normalize().multiplyScalar(.12);this.face("metal",[p.clone().sub(o).sub(f),p.clone().add(o).sub(f),p.clone().add(o).add(f),p.clone().sub(o).add(f)],V3(0,1,0));}}
  // disc facing n at c
  disc(k,c,nr,r,n=8){const N=nr.clone().normalize(),u=Math.abs(N.y)>.9?V3(1,0,0):V3(0,1,0),e=N.clone().cross(u).normalize(),f=N.clone().cross(e);this.face(k,Array.from({length:n},(_,i)=>c.clone().addScaledVector(e,Math.cos(i/n*TAU)*r).addScaledVector(f,Math.sin(i/n*TAU)*r)),N);}
  // ---------- fittings ----------
  bitt(x,y,z,ry=0){if(sh_LOD)return;this.at([x,y,z],()=>{this.box("metal",1.5,.08,.5,0,.04,0);for(const e of[-.45,.45])this.turn("metal",[e,0,0],"y",[[.05,.17],[.62,.17],[.66,.24],[.74,.24],[.76,0]],7);},ry);}
  capstan(x,y,z,r=.55){this.turn("metal",[x,y,z],"y",[[0,r*1.5],[.08,r*1.5],[.12,r],[.3,r*.72],[.62,r*.72],[.8,r*1.05],[.92,r*1.05],[.98,r*.5],[.98,0]],12);}
  vent(x,y,z,h=1.1,r=.3){if(sh_LOD)return;this.turn("sup",[x,y,z],"y",[[0,r*.62],[h*.8,r*.62],[h*.82,r*1.3],[h*.95,r*1.25],[h,r*.6],[h,0]],8);}
  locker(x,y,z,l=1.2,h=.7,w=.6,ry=0){if(sh_LOD)return;this.at([x,y,z],()=>{this.cham("sup",l,h,w,0,h/2,0,.04);this.box("sup",l+.04,.04,w+.04,0,h+.01,0);},ry);}
  reel(x,y,z,ry=0){if(sh_LOD)return;this.at([x,y,z],()=>{this.turn("rope",[0,.45,0],"z",[[-.42,0],[-.42,.3],[.42,.3],[.42,0]],8);for(const e of[-1,1]){this.turn("metal",[0,.45,.44*e],"z",[[-.02,0],[-.02,.42],[.02,.42],[.02,0]],8);this.box("metal",.5,.45,.05,0,.22,.44*e);}},ry);}
  door(x,y,z,s,ax="z"){if(sh_LOD)return;if(ax==="z"){this.cham("sup",.8,1.75,.06,x,y+.95,z+.03*s,.025);this.box("metal",.06,.3,.03,x+.28,y+1,z+.07*s);}else{this.cham("sup",.06,1.75,.8,x+.03*s,y+.95,z,.025);this.box("metal",.03,.3,.06,x+.07*s,y+1,z+.28);}}
  // row of portholes on a wall parallel to x at z (s = side it faces)
  ports(x0,x1,y,z,s,sp=2.4,r=.17){if(sh_LOD)return;const n=Math.max(1,Math.round(Math.abs(x1-x0)/sp));for(let i=0;i<=n;i++)this.disc("black",V3(sh_lerp(x0,x1,i/n),y,z+.035*s),V3(0,0,s),r,6);}
  // Carley float lashed flat against a wall (rx tilt) or lying on a deck
  raft(x,y,z,o={}){if(sh_LOD)return;this.at([x,y,z],()=>{const l=o.l||2.6,w=o.w||1.5,r=.2;for(const e of[-1,1]){this.bar("raft",[-l/2+r,0,e*(w/2-r)],[l/2-r,0,e*(w/2-r)],r,r,6);this.bar("raft",[e*(l/2-r),0,-w/2+r],[e*(l/2-r),0,w/2-r],r,r,6);}this.box("dark",l-.7,.04,w-.7,0,-.1,0);for(let i=-1;i<2;i++)this.box("raft",.07,.05,w-.6,i*(l-.8)/3.2,-.07,0);},o.ry||0,o.rz||0,o.rx||0);}
  // ship's boat on chocks: l long, o.cover canvas cover, o.motor cabin
  boat(x,y,z,l=8,o={}){this.at([x,y,z],()=>{const w=l*.27,h=l*.13,R=[];const N=sh_LOD?5:9;for(let i=0;i<=N;i++){const t=i/N,f=Math.pow(Math.sin(Math.PI*Math.min(1,t*1.12+.06)),.55),X=-l/2+l*t;R.push([X,h*.62+(t>.7?(t-.7)*h*.9:0),h*.6,Math.max(.03,w/2*f)]);}
      const n=sh_LOD?6:10,P=R.map(([X,Y,ry,rz])=>Array.from({length:n/2+1},(_,i)=>{const a=Math.PI+i/(n/2)*Math.PI;return V3(X,Y+Math.sin(a)*ry,Math.cos(a)*rz);}));for(let i=0;i<P.length-1;i++)for(let j=0;j<n/2;j++)this.face(o.k||"sup",[P[i][j],P[i][j+1],P[i+1][j+1],P[i+1][j]],V3(0,P[i][j].y+P[i][j+1].y-2*R[i][1]-.2,P[i][j].z+P[i][j+1].z));
      for(let i=0;i<P.length-1;i++)this.face(o.cover?"canvas":"wood",[P[i][0],P[i+1][0],V3(R[i+1][0],R[i+1][1]+(o.cover?.3:0),0),V3(R[i][0],R[i][1]+(o.cover?.3:0),0)],V3(0,1,-.3)),this.face(o.cover?"canvas":"wood",[P[i][n/2],P[i+1][n/2],V3(R[i+1][0],R[i+1][1]+(o.cover?.3:0),0),V3(R[i][0],R[i][1]+(o.cover?.3:0),0)],V3(0,1,.3));
      if(o.motor&&!sh_LOD){this.cham("sup",l*.26,h*.7,w*.62,l*.08,h*.95,0,.08);this.band("glass",sh_rr(l*.08-l*.13,l*.08+l*.13,w*.31),h*.85,h*1.2,{w:.5,off:.02});}
      if(!sh_LOD)for(const e of[-.28,.28]){this.box("metal",.25,h*.5,w*.9,l*e,h*.1,0);}},o.ry||0);}
  searchlight(x,y,z,ry=0,r=.55){if(sh_LOD)return;this.at([x,y,z],()=>{this.turn("metal",[0,0,0],"y",[[0,r*.5],[.1,r*.5],[.15,r*.2],[r*1.1,r*.2]],6);for(const e of[-1,1])this.box("metal",.12,r*1.5,.06,0,r*1.2,e*(r+.05));this.turn("sup",[0,r*1.55,0],"x",[[-r*.75,0],[-r*.75,r*.72],[-r*.4,r],[r*.55,r],[r*.55,r*.9]],10);this.turn("lens",[r*.5,r*1.55,0],"x",[[0,r*.92],[.02,0]],10);},ry);}
  // 20 mm type single light AA gun on a pedestal with shield
  aa1(x,y,z,ry=0,el=.5){if(sh_LOD)return;this.at([x,y,z],()=>{this.turn("metal",[0,0,0],"y",[[0,.3],[.08,.11],[1.18,.09],[1.3,.15]],5);if(typeof nv_aaRec==="function"&&nv_aaRec(this,1,[0,1.32,0]))return;this.at([0,1.32,0],()=>{this.box("metal",.5,.14,.12,-.05,0,0);this.rod("metal",[.2,0,0],[1.5,0,0],.03);this.box("metal",.3,.26,.07,-.1,.05,.1);for(const e of[-1,1]){this.face("sup",[V3(.25,-.35,e*.06),V3(.25,-.35,e*.48),V3(.25,.38,e*.48),V3(.25,.38,e*.06)],V3(1,0,0));this.face("sup",[V3(.24,-.35,e*.06),V3(.24,-.35,e*.48),V3(.24,.38,e*.48),V3(.24,.38,e*.06)],V3(-1,0,0));this.rod("metal",[-.3,0,e*.08],[-.62,-.08,e*.2],.03);}},0,el);},ry);}
  // multi barrel medium AA mount (pom-pom, Bofors, Flak blend): n barrels, with shield
  aa4(x,y,z,ry=0,o={}){const n=o.n||4,el=o.el??.35;this.at([x,y,z],()=>{this.turn("metal",[0,0,0],"y",[[0,1.25],[.12,1.25],[.2,.9],[.5,.9],[.5,0]],sh_LOD?6:12);if(sh_LOD){this.box("sup",1.6,1.1,1.9,0,1.05,0);for(const e of[-1,1])this.rod("metal",[.4,1.3,e*.5],[3.1,2.2,e*.5],.09);return;}
      if(typeof nv_aaRec==="function"&&nv_aaRec(this,n,[0,0,0]))return;this.cham("sup",1.5,.9,1.7,-.1,.95,0,.08);for(const e of[-1,1]){this.cham("sup",.9,.7,.35,.1,1.05,e*1.02,.05);this.box("sup",.05,1.3,.75,.86,1.25,e*.68,-.25);this.box("metal",.4,.05,.4,-.9,.9,e*.6);}
      this.at([.2,1.35,0],()=>{const zs=n===2?[-.3,.3]:[-.75,-.35,.35,.75];for(const q of zs){this.cham("metal",1.1,.28,.22,.1,0,q,.04);this.turn("metal",[.6,0,q],"x",[[0,.07],[1.1,.06],[1.9,.045],[1.92,.08],[2.15,.1],[2.15,.05]],6);this.box("metal",.5,.22,.14,-.1,.24,q);}},0,el);},ry);}
  // splinter shield tub with a floor, open toward angle gap (radians) if given
  tub(x,y,z,r,h=1.05,o={}){const n=sh_n(o.n||14),ol=Array.from({length:n},(_,i)=>[x+Math.cos(i/n*TAU)*r,z+Math.sin(i/n*TAU)*r]);this.wall(o.k||"sup",ol,y,y+h,{skip:o.gap!=null?i=>Math.abs(((i+.5)/n*TAU-o.gap+Math.PI*3)%TAU-Math.PI)<(o.gw||.45):null});if(o.floor!==0){this.loft(o.k||"sup",[[ol,y-(o.fl||.12)],[ol,y]]);this.face(o.fk||"deckP",ol.map(p=>V3(p[0],y+.012,p[1])),V3(0,1,0));}}
  // gunnery director: armoured drum with a rangefinder arm across it. w = rangefinder length
  director(x,y,z,o={}){const r=o.r||1.6,h=o.h||2,w=o.w||7,ry=o.ry||0;this.at([x,y,z],()=>{if(sh_LOD){this.turn("sup",[0,0,0],"y",[[0,r],[h*.8,r],[h,r*.7],[h,0]],6);if(w>0)this.box("sup",.5,.5,w,-r*.1,h*.62,0);return;}this.turn("sup",[0,0,0],"y",[[0,r*1.05],[.2,r*1.05],[.25,r],[h*.75,r],[h,r*.8],[h,0]],14);if(o.box!==0)this.cham("sup",r*1.7,h*.55,r*1.9,r*.15,h*.72,0,.12);if(w>0){this.turn("sup",[-r*.1,h*.62,0],"z",[[-w/2,0],[-w/2,.3],[-w/2+.6,.36],[w/2-.6,.36],[w/2,.3],[w/2,0]],sh_LOD?5:8);if(!sh_LOD)for(const e of[-1,1])this.disc("lens",V3(-r*.1+.31,h*.62,e*(w/2-.3)),V3(1,0,0),.16,6);}
      if(o.radar&&!sh_LOD)this.radar(-.2,h,0,o.radar);},ry);}
  // radar aerial: "mat" mattress frame, "dish" small parabola
  radar(x,y,z,t="mat",w=4.2,h=1.8){if(sh_LOD)return;this.at([x,y,z],()=>{this.rod("metal",[0,0,0],[0,.9,0],.12);if(t==="dish"){this.turn("metal",[.1,1.2,0],"x",[[0,.15],[.25,.6],[.45,.95],[.47,.95],[.3,.6],[.05,.15]],10);return;}const y0=.5,nx=5,ny=3;for(let i=0;i<=nx;i++)this.rod("metal",[0,y0,-w/2+i*w/nx],[0,y0+h,-w/2+i*w/nx],.03);for(let j=0;j<=ny;j++)this.rod("metal",[0,y0+j*h/ny,-w/2],[0,y0+j*h/ny,w/2],.03);this.face("metal",[V3(-.06,y0+.1,-w/2+.1),V3(-.06,y0+.1,w/2-.1),V3(-.06,y0+h-.1,w/2-.1),V3(-.06,y0+h-.1,-w/2+.1)],V3(-1,0,0));for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)this.rod("metal",[.02,y0+(j+.5)*h/ny,-w/2+(i+.2)*w/nx],[.02,y0+(j+.5)*h/ny,-w/2+(i+.8)*w/nx],.02);});}
  // funnel: oval, raked, with cap, steam pipes and a grating. base centre x,y,z; l long, w wide, h high, rk = rake in metres over the height
  funnel(x,y,z,l,w,h,rk=0,o={}){const n=sh_LOD?10:22,E=(f,g=1)=>sup(x-l/2*g-rk*f,x+l/2*g-rk*f,w/2*g,2.6,n).map(p=>[p[0],p[1]+z]),bh=o.cap??.1;
    this.loft("sup",[[E(0,1.06),y],[E(.06,1.06),y+h*.06],[E(.06),y+h*.06+.01],[E(1-bh),y+h*(1-bh)]]);this.loft(o.capk||"black",[[E(1-bh,1.03),y+h*(1-bh)],[E(1,1.03),y+h]]);const T=E(1,.93);this.face("black",T.map(p=>V3(p[0],y+h+.02,p[1])),V3(0,1,0));
    if(sh_LOD)return;const R=E(.55,1.02);this.loft("sup",[[R,y+h*.55],[E(.58,1.02),y+h*.58]]);for(const[fx,fz,r]of o.pipes||[[.56,.3,.16],[.56,-.3,.16],[-.56,0,.2]]){const a=[x+fx*l-rk*.05,y+.2,z+fz*w],b=[x+fx*l-rk*.97,y+h*.99,z+fz*w];this.bar("sup",a,b,r,r,6);this.bar("black",b,[b[0]-rk*.03,b[1]+h*.035,b[2]],r*1.25,r*1.25,6);}
    for(let i=-2;i<=2;i++)this.rod("metal",[x-rk+i*l*.16,y+h+.05,z-w*.42*Math.sqrt(1-i*i*.12)],[x-rk+i*l*.16,y+h+.05,z+w*.42*Math.sqrt(1-i*i*.12)],.05);
    if(o.siren!==0){this.box("deckP",1.6,.08,1.2,x+l*.5-rk*.7+.5,y+h*.7,z);this.bar("brass",[x+l*.5-rk*.7+.7,y+h*.7,z-.3],[x+l*.5-rk*.7+.7,y+h*.7+.6,z-.3],.09,.12,6);this.bar("brass",[x+l*.5-rk*.7+.7,y+h*.7,z+.3],[x+l*.5-rk*.7+.7,y+h*.7+.6,z+.3],.09,.12,6);}}
  // lattice boom or girder between two points: four chords and zigzag bracing
  lattice(a,b,w=.6,k="sup"){const A=V3(...a),B=V3(...b),d=B.clone().sub(A),L=d.length(),u=Math.abs(d.y)/L>.9?V3(1,0,0):V3(0,1,0),e=d.clone().cross(u).normalize().multiplyScalar(w/2),f=d.clone().cross(e).normalize().multiplyScalar(w/2);if(sh_LOD){this.rod(k,A,B,w*.5);return;}const C=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([p,q])=>e.clone().multiplyScalar(p).addScaledVector(f,q)),n=Math.max(2,Math.round(L/(w*1.3)));for(const c of C)this.rod(k,A.clone().add(c),B.clone().add(c),.05);for(let i=0;i<n;i++)for(let j=0;j<4;j++){const p=A.clone().addScaledVector(d,i/n).add(C[(j+i%2)%4]),q=A.clone().addScaledVector(d,(i+1)/n).add(C[(j+1+i%2)%4]);this.rod(k,p,q,.035);}}
  // aircraft and boat crane: post, lattice jib at angle el pointing ry
  crane(x,y,z,o={}){const h=o.h||5,l=o.l||12,el=o.el??.6,ry=o.ry||0;this.at([x,y,z],()=>{this.turn("sup",[0,0,0],"y",[[0,.9],[.3,.9],[.4,.55],[h,.45],[h,0]],8);this.cham("sup",1.6,1.4,1.4,-.3,1.4,0,.1);const t=[Math.cos(el)*l,h*.55+Math.sin(el)*l,0];this.lattice([.3,h*.55,0],t,.7);if(!sh_LOD){this.rod("steel",[0,h,0],t,.035);if(o.hook!==0){this.rod("steel",t,[t[0],t[1]-l*.35,0],.03);this.box("metal",.25,.4,.25,t[0],t[1]-l*.35-.2,0);}}},ry);}
  // aircraft catapult: lattice box girder on a turntable, l long, pointing ry
  catapult(x,y,z,l=20,ry=0){this.at([x,y,z],()=>{this.turn("metal",[0,0,0],"y",[[0,1.6],[.5,1.6],[.5,0]],sh_LOD?6:12);this.box("metal",l,.16,1.5,0,1.55,0);if(sh_LOD){this.box("sup",l,.9,1.2,0,1,0);return;}this.box("dark",l-.4,.04,.5,0,1.65,0);for(const e of[-1,1]){this.box("sup",l,.12,.1,0,.6,e*.7);const n=Math.round(l/1.4);for(let i=0;i<n;i++){const a=-l/2+i*l/n,b=a+l/n;this.rod("sup",[a,.6,e*.7],[(a+b)/2,1.5,e*.7],.045);this.rod("sup",[(a+b)/2,1.5,e*.7],[b,.6,e*.7],.045);}}},ry);}
  // small generic scout floatplane (low wing monoplane on a centre float), sitting at x,y,z = bottom of float
  floatplane(x,y,z,ry=0,rz=0){if(sh_LOD)return;this.at([x,y,z],()=>{const K="steel";this.spin(K,[[-4.6,2.2,.12,.1],[-3,2.1,.42,.32],[-.5,2.05,.62,.5],[1.6,2.05,.68,.58],[2.6,2.05,.6,.56],[3.05,2.05,.3,.3]],sh_LOD?6:10);this.turn("dark",[3.05,2.05,0],"x",[[0,.3],[.3,.14],[.42,0]],8);this.wing(K,[.4,2.3,1.75,.4],[.9,2.0,1.95,5.6],.26);this.wing(K,[.4,2.3,1.75,-.4],[.9,2.0,1.95,-5.6],.26);this.wing(K,[-4.6,-3.5,2.25,0],[-4.3,-3.6,2.3,1.9],.1);this.wing(K,[-4.6,-3.5,2.25,0],[-4.3,-3.6,2.3,-1.9],.1);
      this.slab(K,[[-4.7,2.2],[-3.3,2.3],[-4.1,3.7],[-4.7,3.7]],.08);this.spin("glass",[[-.6,2.6,.1,.3],[.2,2.75,.36,.36],[1.3,2.7,.34,.36],[1.9,2.5,.08,.3]],8);
      this.spin(K,[[-3.4,.55,.1,.1],[-2,.5,.42,.48],[1,.45,.5,.55],[2.9,.6,.3,.38],[3.6,.85,.06,.08]],sh_LOD?6:8);for(const e of[-.6,1.5]){this.rod(K,[e,.9,.2],[e+.2,1.6,.3],.06);this.rod(K,[e,.9,-.2],[e+.2,1.6,-.3],.06);}
      if(!sh_LOD){both(s=>{this.at([0,0,4.6*s],()=>{this.spin(K,[[-.6,.95,.05,.05],[.2,.9,.2,.18],[1.6,.95,.16,.16],[2.2,1.05,.04,.04]],6);this.rod(K,[.8,1.05,0],[1,1.95,0],.05);});});this.disc("mark",V3(-2.2,2.12,.43),V3(0,.2,1),.3,10);this.disc("mark",V3(-2.2,2.12,-.43),V3(0,.2,-1),.3,10);}},ry,rz);}
  // hawser/anchor chain lying on the deck through points
  chain(L,r=.11){if(sh_LOD)return;for(let i=0;i<L.length-1;i++)this.bar("chain",L[i],L[i+1],r,r,4);}
  // pole mast with yard and aerial spreaders
  yard(x,y,z,w,r=.07){this.rod("sup",[x,y,z-w/2],[x,y,z+w/2],r);if(sh_LOD)return;for(const e of[-1,1])this.rod("steel",[x,y,z+e*w/2],[x,y+1.6,z],.02);}
}
// ---------- hull ----------
// o: L length over all, B beam, D depth modelled under water, sheer(s) deck height, plan(s) and wl(s) half-breadth fractions at deck and waterline (s: 0 stern to 1 bow),
// rb/rs: how far the deck overhangs the waterline at bow and stern, band: height of the lower paint band, zones: [[x from, deck key],...] aft to fore
function sh_hull(k,o){const L=o.L,hl=L/2,D=o.D||2.6,rb=o.rb||0,rs=o.rs||0,sh=o.sheer,B2=o.B/2,rp=o.rp||1.3,bt=o.boot||.55,cam=o.camber??.12;
  const wB=s=>sh_ss(.7,1,s),wS=s=>1-sh_ss(0,.16,s),fl=s=>sh_lerp(o.flS||.75,o.flare||1.9,sh_ss(.3,.62,s));
  const X=(s,y)=>{const u=y/sh(s),e=u>=0?Math.pow(Math.min(1,u),rp):u*.5,e2=u>=0?Math.pow(Math.min(1,u),.8):u*.6;return-hl+L*s-rb*wB(s)*(1-e)+rs*wS(s)*(1-e2);};
  const Z=(s,y)=>{const h=sh(s),bd=B2*o.plan(s),bw=B2*o.wl(s);if(y>=0)return Math.max(.07,bw+(bd-bw)*Math.pow(Math.min(1,y/h),fl(s))+(o.bulge?o.bulge*Math.sin(Math.min(1,y/h)*Math.PI)*sh_ss(.15,.4,s)*(1-sh_ss(.6,.85,s)):0));const v=-y/D;return Math.max(.07,bw*(1-.34*v*v));};
  const N=o.N||(sh_LOD?20:52);let S=Array.from({length:N+1},(_,i)=>{const t=i/N;return t-.05*Math.sin(TAU*t);});if(o.round&&!sh_LOD)S.push(.0015,.004,.008,.013,.02);else if(o.round)S.push(.006,.02);if(!sh_LOD)S.push(.985,.993,.997);
  const zones=o.zones||[[-1e9,"deckW"]];for(const[x]of zones)if(x>-hl)S.push((x+hl)/L);for(const b of o.breaks||[])S.push(b-2e-4,b+2e-4);S=S.sort((a,b)=>a-b).filter((s,i,A)=>i===0||s-A[i-1]>1e-5);
  const lv=s=>{const h=sh(s),b=Math.min(o.band??5,h-.3),b1=Math.min(o.band1??2.4,b-.3);return sh_LOD?[-D,0,bt,b1,b,h]:[-D,-D*.55,0,bt,b1,b,b+(h-b)*.5,h];},keys=sh_LOD?["anti","boot","hullB","hullC","hullA"]:["anti","anti","boot","hullB","hullC","hullA","hullA"];
  const R=S.map(s=>lv(s).map(y=>V3(X(s,y),y,Z(s,y)))),M=sh_LOD?2:6,nl=keys.length;
  for(let i=0;i<S.length-1;i++){const sm=(S[i]+S[i+1])/2;for(const e of[1,-1]){const m=p=>V3(p.x,p.y,p.z*e),hx=sm<.05?-1.2*(1-sm/.05):sm>.985?.5:0;for(let j=0;j<nl;j++)k.face(keys[j],[m(R[i][j]),m(R[i+1][j]),m(R[i+1][j+1]),m(R[i][j+1])],V3(hx,j<1?-.6:0,e));}
    // deck strip
    const a=R[i][nl],b=R[i+1][nl],xm=(a.x+b.x)/2;let key=zones[0][1];for(const[x,q]of zones)if(xm>=x)key=q;if(Math.abs(a.y-b.y)>.25)key=o.breakKey||"hullA";const P=(p,q)=>{const f=-1+2*q/M;return V3(p.x,p.y+cam*(1-f*f),p.z*f);};
    for(let q=0;q<M;q++)k.face(key,[P(a,q),P(b,q),P(b,q+1),P(a,q+1)],Math.abs(a.y-b.y)>.25?V3(a.y>b.y?1:-1,0,0):V3(0,1,0));}
  // close the ends
  const cl=(r,h)=>{for(let j=0;j<nl;j++)k.face(keys[j],[V3(r[j].x,r[j].y,r[j].z),V3(r[j].x,r[j].y,-r[j].z),V3(r[j+1].x,r[j+1].y,-r[j+1].z),V3(r[j+1].x,r[j+1].y,r[j+1].z)],h);};cl(R[0],V3(-1,0,0));cl(R[R.length-1],V3(1,0,0));
  const H={L,B2,D,sh,X,Z,o,sx:x=>(x+hl)/L,dy:x=>sh((x+hl)/L),dz:x=>B2*o.plan((x+hl)/L),
    sAt:(x,y)=>{let a=0,b=1;for(let i=0;i<24;i++){const m=(a+b)/2;if(X(m,y)<x)a=m;else b=m;}return(a+b)/2;},
    // point, outward normal, forward tangent and upward tangent of the side at x,y
    frame(x,y,e=1){const s=H.sAt(x,y),p=V3(X(s,y),y,Z(s,y)*e),ds=.004,t=V3(X(s+ds,y)-X(s-ds,y),0,(Z(s+ds,y)-Z(s-ds,y))*e).normalize(),u=V3(X(s,y+.2)-X(s,y-.2),.4,(Z(s,y+.2)-Z(s,y-.2))*e).normalize(),n=(e>0?t.clone().cross(u):u.clone().cross(t)).normalize();return{p,n,t,u,s};},
    // run f in a frame lying on the hull side: local x along the hull (forward on the starboard side, aft on the port side), y up the plating, z outward
    on(x,y,e,f){const F=H.frame(x,y,e),t=e>0?F.t:F.t.clone().negate(),u=F.n.clone().cross(t).normalize(),m=k.m;k.m=m.clone().multiply(new THREE.Matrix4().makeBasis(t,u,F.n).setPosition(F.p));f(F);k.m=m;},
    port(x,y,e,r=.17){if(sh_LOD)return;const F=H.frame(x,y,e);k.disc("black",F.p.clone().addScaledVector(F.n,.035),F.n,r,6);},
    ports(x0,x1,y,sp=2.6,r=.17){const n=Math.max(1,Math.round(Math.abs(x1-x0)/sp));for(let i=0;i<=n;i++)for(const e of[1,-1])H.port(sh_lerp(x0,x1,i/n),typeof y==="function"?y(sh_lerp(x0,x1,i/n)):y,e,r);},
    // deck edge points between x0 and x1 every sp metres, set in from the side by ins
    edge(x0,x1,e,sp=2.6,ins=.25){const n=Math.max(1,Math.round(Math.abs(x1-x0)/sp)),P=[];for(let i=0;i<=n;i++){const x=sh_lerp(x0,x1,i/n);P.push(V3(x,H.dy(x)+.02,(H.dz(x)-ins)*e));}return P;},
    // stockless anchor in its hawse pipe
    anchor(x,y,e,sc=1){H.on(x,y,e,()=>{k.m=k.m.clone().multiply(new THREE.Matrix4().makeScale(sc,sc,sc));k.turn("black",[0,0,0],"z",[[.02,.62],[.06,.62],[.06,0]],8);if(sh_LOD)return;k.turn("hullA",[0,0,0],"z",[[0,.8],[.1,.78],[.12,.62]],8);k.cham("metal",.34,2.3,.28,0,-1.0,.22,.06);k.cham("metal",1.9,.42,.36,0,-2.2,.24,.08);for(const q of[-1,1])k.cham("metal",.36,1.25,.26,q*.82,-1.65,.3,.08,q*-.12);});}};
  return H;}
// smooth entrance and run curves for hull plans. sm: where the parallel middle body ends forward, sa: where it ends aft, pf/pa fullness, tr: stern width fraction, rn: rounded stern length fraction
const sh_plan=(sm,sa,pf,pa,tr,rn=0,hol=1)=>s=>{let f=1;if(s>sm){const t=(1-s)/(1-sm);f=Math.pow(1-Math.pow(1-t,pf),hol);}else if(s<sa){const t=s/sa;f=tr+(1-tr)*(1-Math.pow(1-t,pa));if(rn>0&&s<rn)f*=Math.sqrt(Math.max(0,1-Math.pow(1-s/rn,2)))*.999+.001;}return f;};
// ---------- gun mounts ----------
// Faceted gunhouse with its guns as a second kit that pivots at the trunnions. Origin at the turret ring, guns along +x.
// o: W width, Lf front, Lr rear (negative), H height, nb barrels, sp barrel spacing, bl barrel length beyond the face, r barrel scale radius, ring = radius of the rotating base
function sh_gunhouse(o){const k=new sh_Kit(),g=new sh_Kit(),W=o.W,Lf=o.Lf,Lr=o.Lr,H=o.H,wf=o.wf||W*.33,sl=o.sl||H*.8,ins=o.ins??.22,xm=Lf-(W/2-wf)*(o.cf||1.2),rc=o.rc??W*.1,xr=Lr+rc,wr=W/2-rc,r=o.r,nb=o.nb,bl=o.bl;
  const lvl=(pull,i)=>[[Lf-pull,-wf+i*.5],[Lf-pull,wf-i*.5],[xm-pull*.55,W/2-i],[xr,W/2-i],[Lr+i*.5,wr-i],[Lr+i*.5,-wr+i],[xr,-W/2+i],[xm-pull*.55,-W/2+i]],top=lvl(sl,ins);
  k.loft("gun",[[lvl(0,0),0],[lvl(sl*.28,ins*.35),H*.58],[top,H]]);k.loft("ttop",[[sh_off(top,-.12),H],[sh_off(top,-.14),H+.06]]);k.turn("gun",[0,0,0],"y",[[-(o.skirt||.45),o.ring],[.02,o.ring]],sh_LOD?10:r<.15?16:24);const bn=r<.15?8:12;
  const T=[Lf-(o.tr||1.5),H*.42,0],xf=(o.tr||1.5)-sl*.2,muz=[];
  for(let i=0;i<nb;i++){const z=(i-(nb-1)/2)*o.sp;if(sh_LOD){g.turn("bag",[0,0,z],"x",[[xf-.2,r*2.9],[xf+r*5.6,r*1.8]],5);g.turn("gun",[0,0,z],"x",[[xf+r*5.6,r*1.7],[xf+bl*.6,r*1.25],[xf+bl,r*1.05],[xf+bl,0]],5);muz.push([xf+bl,0,z]);continue;}g.turn("bag",[0,0,z],"x",[[xf-.6*r/.3,r*2.5],[xf+.15,r*3.1],[xf+r*2.6,r*2.85],[xf+r*5,r*2],[xf+r*6,r*1.8]],bn);
    g.turn("gun",[0,0,z],"x",[[xf+r*5.6,r*1.72],[xf+bl*.2,r*1.62],[xf+bl*.5,r*1.33],[xf+bl*.82,r*1.07],[xf+bl-r*2,r*.98],[xf+bl-r*.8,r*1.07],[xf+bl,r*1.05],[xf+bl,r*.62]],bn);if(!sh_LOD)g.turn("black",[0,0,z],"x",[[xf+bl,r*.62],[xf+bl-r*2,r*.58],[xf+bl-r*2,0]],8);muz.push([xf+bl,0,z]);}
  if(!sh_LOD){// sighting hoods, rangefinder ears, hatches, ladder, rafts
    if(o.hoods!==0)for(const e of nb>1?[-1,1]:[1])k.cham("gun",W*.075,.34,W*.05,Lf-sl-W*.09,H+.2,e*(wf*.95),.07);
    if(o.rf){both(e=>{k.cham("gun",W*.09,W*.075,W*.11,o.rfx??(Lr+W*.2),H*.62,e*(W/2-ins*.6+W*.03),.1);k.disc("lens",V3((o.rfx??(Lr+W*.2))+W*.046,H*.62,e*(W/2-ins*.6+W*.055)),V3(1,0,0),W*.02,6);});}
    for(const[x,z]of o.hatch||[[Lr*.45,W*.2],[Lr*.45,-W*.2],[Lf*.1,0]])k.cham("gun",W*.07,.09,W*.07,x,H+.1,z,.03);
    for(let i=1;i<5;i++)k.rod("steel",[Lr-.06,H*i/5,-.3],[Lr-.06,H*i/5,.3],.03);k.cham("gun",.07,H*.55,W*.08,Lr-.02,H*.42,W*.16,.03);
    if(o.rafts)both(e=>k.raft((xr+xm)/2-W*.05,H*.5,e*(W/2-ins*.35+.22),{rx:e*(Math.PI/2-.07),l:W*.24,w:H*.5}));}
  return{k,g,trun:T,muz,ring:o.ring};}
const sh_GUN={
  main16:()=>sh_gunhouse({W:11.2,Lf:5.4,Lr:-7.4,H:3.05,nb:3,sp:3.05,bl:12,r:.3,ring:5.3,rf:1,rafts:1,tr:1.7}),
  main6:()=>sh_gunhouse({W:6.3,Lf:3.3,Lr:-4.3,H:2.3,nb:3,sp:1.42,bl:7,r:.115,ring:3,rf:1,rafts:1,tr:1.1,sl:1.5,ins:.16}),
  dp5:()=>sh_gunhouse({W:4.3,Lf:2.3,Lr:-2.5,H:2.7,nb:2,sp:1.25,bl:4.6,r:.095,ring:2.05,tr:.9,sl:1.25,ins:.2,wf:1.55,cf:.8,rc:.5,skirt:.3,hatch:[[-1,0]]}),
  dd5:()=>sh_gunhouse({W:3.1,Lf:1.9,Lr:-2.2,H:2.5,nb:1,sp:0,bl:4.9,r:.1,ring:1.55,tr:.8,sl:1.15,ins:.18,wf:1.05,cf:.8,rc:.4,skirt:.3,hatch:[[-.8,0]]})};
// ---------- assembly ----------
const sh_BLD={};
// neutral definition of a ship (kits built once for all nations)
function sh_def(name,lod=0){const id=name+"|"+(lod?1:0);if(sh_DEF[id])return sh_DEF[id];const o=sh_LOD,q=Kit.q;sh_LOD=lod?1:0;Kit.q=lod?.6:1;try{const d=sh_BLD[name]();d.name=name;d.lod=sh_LOD;return sh_DEF[id]=d;}finally{sh_LOD=o;Kit.q=q;}}
for(const nm of["battleship","cruiser","destroyer","carrier","landing"])SHIP[nm]=(st,o={})=>sh_def(nm,o.lod);
const sh_mount=t=>{const id=t+"|"+sh_LOD;return sh_GUN[id]||(sh_GUN[id]=sh_GUN[t]());};
// base geometry of a kit, then a copy of it in a nation's colours. lift = height of the part's origin above the waterline (for the weathering)
function sh_geo(n,key,kit,lift=0){const b=sh_GEO[key]||(sh_GEO[key]=kit.build(34)),id=n+"|"+key+"|"+lift.toFixed(1);if(sh_GEO[id])return sh_GEO[id];const g=new THREE.BufferGeometry(),ki=b.attributes.color.array,N=ki.length/3,C=new Float32Array(N*3),F=new Float32Array(N*2),T=[];
  for(let i=0;i<N;i++){const q=ki[i*3],t=T[q]||(T[q]=(()=>{const[c,f]=sh_col(n,sh_KEYS[q]),l=lin(c).multiplyScalar(f===8||f===0?.8:f>1&&f<6?.52:.62);return[l.r,l.g,l.b,f];})());C[i*3]=t[0];C[i*3+1]=t[1];C[i*3+2]=t[2];F[i*2]=t[3];F[i*2+1]=lift;}
  g.setAttribute("position",b.attributes.position);g.setAttribute("normal",b.attributes.normal);g.setAttribute("color",new THREE.BufferAttribute(C,3));g.setAttribute("aF",new THREE.BufferAttribute(F,2));g.computeBoundingSphere();g.computeBoundingBox();return sh_GEO[id]=g;}
const sh_merge=(dst,src,M)=>{const v=V3(),o=src.o;for(let i=0;i<o.length;i+=8){v.set(o[i],o[i+1],o[i+2]).applyMatrix4(M);dst.o.push(v.x,v.y,v.z,o[i+3],o[i+4],o[i+5],o[i+6],o[i+7]);}};
// naval ensign texture: the game's own flag, except a plain black, white and red tricolour with an iron cross for Germany
const sh_FLG={};function sh_ensign(n){if(sh_FLG[n])return sh_FLG[n];let c;if(n==="de"||typeof flagArt!=="function"){c=document.createElement("canvas");c.width=480;c.height=288;const x=c.getContext("2d");["#17181a","#e6e2d6","#a81c1f"].forEach((q,i)=>{x.fillStyle=q;x.fillRect(0,i*96,480,96);});if(n==="de"){x.translate(240,144);x.fillStyle="#e6e2d6";x.beginPath();x.arc(0,0,74,0,TAU);x.fill();x.fillStyle="#17181a";for(let i=0;i<4;i++){x.rotate(Math.PI/2);x.beginPath();x.moveTo(-7,0);x.lineTo(-26,-62);x.lineTo(26,-62);x.lineTo(7,0);x.fill();}}}else c=flagArt(n);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return sh_FLG[n]={t,a:c.height/c.width};}
// Ready ship. n nation, name "battleship" | "cruiser" | "destroyer" | "carrier" | "landing".
// o.scale (default 1 = real metres), o.lod 1 = light single mesh for far views, o.flag false, o.shadow false, o.planes (carrier: number of deck aircraft, default 0), o.wake speed 0..1
function shipObj(n,name,o={}){const lod=o.lod?1:0,vn=typeof sn_var==="function"?sn_var(n,name):name/* nation look: the nation's own variant of a regular class */,d=sh_def(vn,lod),G=new THREE.Group(),B=new THREE.Group(),sc=o.scale||1,sd=o.shadow!==false,U={name,nation:n,len:d.len,beam:d.beam,draught:d.draught,height:d.height,scale:sc,lod,body:B,guns:[],turrets:[],sec:[],muzzles:[],elevators:[],ramp:null,flag:null,deck:d.deck||null};
  G.name="ship:"+name;B.name="body";G.add(B);G.scale.setScalar(sc);G.userData=U;const ec=sh_EMB[n],E=d.emblem,mat=sh_mat(n,{stripe:n==="it"?d.stripe:null,emb:E&&ec!=null?[E.x,E.z||0,E.r,E.y,ec,E.a||0]:null});
  const mesh=(kit,key,lift,nm)=>{const ge=sh_geo(n,vn+"|"+lod+"|"+key,kit,lift),m=new THREE.Mesh(ge,typeof SHL!=="undefined"?SHL.pick(mat,d,vn,lod,key,kit):mat);m.name=nm;m.castShadow=m.receiveShadow=sd;return m;};
  if(lod){if(!d.one){const k=new sh_Kit();k.o=d.hull.o.slice();for(const p of d.parts){if(!p.k)continue;const M=new THREE.Matrix4().makeRotationY(p.yaw||0).setPosition(...p.at);if(p.rz!=null)M.multiply(new THREE.Matrix4().makeRotationZ(p.rz));sh_merge(k,p.k,M);if(p.g)sh_merge(k,p.g,M.clone().multiply(new THREE.Matrix4().makeRotationZ(p.el||0).setPosition(...p.trun)));}d.one=k;}B.add(mesh(d.one,"one",0,"hull"));}
  else{B.add(mesh(d.hull,"hull",0,"hull"));
    for(const p of d.parts){const g=new THREE.Group();g.name=p.name;g.position.set(...p.at);g.rotation.y=p.yaw||0;if(p.k)g.add(mesh(p.k,p.key,p.at[1],p.name+":house"));B.add(g);
      if(p.type==="turret"||p.type==="sec"){const e=new THREE.Group();e.name="guns";e.position.set(...p.trun);e.rotation.z=p.el||0;e.add(mesh(p.g,p.key+"g",p.at[1]+p.trun[1],p.name+":guns"));g.add(e);const q={g,guns:e,type:p.type,name:p.name,yaw0:p.yaw||0,el0:p.el||0,arc:p.arc||Math.PI*.8,muz:p.muz.map(m=>V3(...m))};U.guns.push(q);(p.type==="turret"?U.turrets:U.sec).push(q);U.muzzles.push(q.muz);}
      else if(p.type==="ramp"){g.rotation.order="YXZ";g.rotation.z=p.closed;U.ramp={g,closed:p.closed,open:p.open};}
      else if(p.type==="boom"){g.rotation.order="YZX";g.rotation.y=-p.st;U.boom={g,at:p.at,l:p.l,el:p.el,st:p.st,th:p.st,lf:0};}
      else if(p.type==="scout"){U.scout=g;}
      else if(p.type==="elev"){U.elevators.push({g,up:p.at[1],down:p.down});}}
    const mk=d.marks&&d.marks(n);if(mk&&mk.o.length){const m2=sh_MAT[n+"|decal"]||(sh_MAT[n+"|decal"]=(()=>{const m=sh_mat(n,{clean:1});m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-4;return m;})());const m=new THREE.Mesh(sh_geo(n,vn+"|marks|"+n,mk,0),typeof SHL!=="undefined"?SHL.pick(m2,d,vn,lod,"marks",null):m2);m.name="marks";m.receiveShadow=sd;B.add(m);}}
  if(o.flag!==false&&d.flag){const f=sh_ensign(n),w=d.flag.w,h=w*f.a,ge=new THREE.PlaneGeometry(w,h,10,3),p=ge.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+w/2;p.setZ(i,Math.sin(x/w*7+p.getY(i)*.6)*w*.05*(x/w));p.setX(i,-x);p.setY(i,p.getY(i)-h/2-x*.12);}ge.computeVertexNormals();const m=new THREE.Mesh(ge,new THREE.MeshStandardMaterial({map:f.t,side:THREE.DoubleSide,roughness:.9}));m.name="flag";m.position.set(...d.flag.at);m.castShadow=sd;B.add(m);U.flag=m;}
  if(d.setup)d.setup(G,n,o);if(typeof nv_fit==="function")nv_fit(G,d,n,o);if(typeof sn_fit==="function")sn_fit(G,d,n,o);/* nation look: extra sailors */if(o.wake)sh_wake(G,o.wake);return G;}
// gentle roll, pitch and heave. Moves only the inner "body" group, so the game is free to place and turn the ship itself.
function shipIdle(G,t,sea=1){const U=G.userData,B=U.body,L=U.len,k=sea*(L<30?2.6:L<130?1.25:L<200?.8:.55),ph=(U.ph??(U.ph=(L*7.13)%6.28));B.rotation.x=(Math.sin(t*.52+ph)*.022+Math.sin(t*.83+ph*2)*.008)*k;B.rotation.z=(Math.sin(t*.37+ph*1.7)*.006+Math.sin(t*.61+ph)*.003)*k*(L<30?2.2:1);B.position.y=(Math.sin(t*.45+ph)*.22+Math.sin(t*.71)*.08)*k*(L<30?.5:1);
  if(U.flag){const p=U.flag.geometry.attributes.position,w=U.flag.geometry.parameters.width;for(let i=0;i<p.count;i++){const x=-p.getX(i);p.setZ(i,Math.sin(x/w*7-t*6+p.getY(i)*.6)*w*.05*(x/w));}p.needsUpdate=true;}}
// train gun mount i (main turrets first, then secondaries: G.userData.guns) to yaw (radians from the bow, positive to port) and elevation pitch
function shipAim(G,i,yaw,pitch=0){const q=G.userData.guns[i];if(!q)return null;if(yaw!=null)q.g.rotation.y=yaw;q.guns.rotation.z=Math.max(-.09,Math.min(1.3,pitch));return q;}
// world positions of the muzzles of mount i (after the scene matrices are up to date)
function shipMuzzles(G,i){const q=G.userData.guns[i];if(!q)return[];q.guns.updateWorldMatrix(true,false);return q.muz.map(m=>m.clone().applyMatrix4(q.guns.matrixWorld));}
// landing craft ramp: f 0 closed .. 1 open. Carrier lifts: shipLift(G,i,f) 0 up .. 1 down at the hangar deck
function shipRamp(G,f){const r=G.userData.ramp;if(r)r.g.rotation.z=sh_lerp(r.closed,r.open,f);}
function shipLift(G,i,f){const e=G.userData.elevators[i];if(e)e.g.position.y=sh_lerp(e.up,e.down,f);}
// bow wave and wake: flat transparent sheets on the water. speed 0 hides them, 1 = full ahead. Call again to change, sh_wake(G,0) to switch off.
let sh_WT=null;function sh_wakeTex(){if(sh_WT)return sh_WT;const c=document.createElement("canvas");c.width=256;c.height=64;const x=c.getContext("2d"),d=x.createImageData(256,64);let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,N=[];for(let i=0;i<40*10;i++)N.push(rnd());const nz=(u,v)=>{const a=Math.floor(u),b=Math.floor(v),f=u-a,g=v-b,q=(i,j)=>N[((i%40)+40)%40+(((j%10)+10)%10)*40];return sh_lerp(sh_lerp(q(a,b),q(a+1,b),f),sh_lerp(q(a,b+1),q(a+1,b+1),f),g);};
  for(let j=0;j<64;j++)for(let i=0;i<256;i++){const u=i/255,v=j/63,e=Math.sin(Math.PI*v),n=nz(u*40,v*10)*.6+nz(u*90,v*22)*.4,a=Math.pow(e,1.5)*Math.pow(1-u,1.6)*Math.min(1,u*14)*(.35+.9*n);const q=(j*256+i)*4;d.data[q]=d.data[q+1]=d.data[q+2]=255;d.data[q+3]=Math.max(0,Math.min(255,a*300));}x.putImageData(d,0,0);sh_WT=new THREE.CanvasTexture(c);return sh_WT;}
function sh_wake(G,speed=1){const U=G.userData;let W=G.getObjectByName("wake");if(!W){W=new THREE.Group();W.name="wake";G.add(W);const mt=new THREE.MeshBasicMaterial({map:sh_wakeTex(),transparent:true,depthWrite:false,color:lin("#e9f0ee")}),L=U.len,B=U.beam,strip=(P)=>{// P: [[x,z0,z1],...] u runs along
      const n=P.length,p=[],uv=[],ix=[];P.forEach(([x,a,b],i)=>{p.push(x,.06,a,x,.06,b);uv.push(i/(n-1),0,i/(n-1),1);if(i<n-1){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2);}});const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);const m=new THREE.Mesh(g,mt);m.material.side=THREE.DoubleSide;m.renderOrder=2;W.add(m);};
    for(const e of[1,-1]){strip(Array.from({length:14},(_,i)=>{const t=i/13,x=L*.49-t*L*.62;return[x,e*(B*.02+t*B*.42),e*(B*.1+t*B*1.25+B*.25*Math.sin(t*3))];}));// bow wave
      strip(Array.from({length:10},(_,i)=>{const t=i/9,x=L*.3-t*L*.8;return[x,e*B*.4,e*(B*.56+t*B*.1)];}));}// foam along the side
    strip(Array.from({length:16},(_,i)=>{const t=i/15,x=-L*.47-t*L*1.5;return[x,-B*(.38+t*.5),B*(.38+t*.5)];}));}// stern wake
  W.visible=speed>0;W.children.forEach(m=>m.material.opacity=Math.min(1,speed));W.scale.set(.5+.5*speed,1,.6+.4*speed);W.position.x=U.len*.24*(1-speed);return W;}
// calm sea for stills and tests: big plane with moving ripples and a sky tint. Returns a mesh; sh_seaTick(mesh,t) animates it.
function sh_sea(size=4000,o={}){const m=new THREE.MeshStandardMaterial({color:lin(o.color||"#16364a"),roughness:.32,metalness:0});m.extensions={derivatives:true};m.userData.t={value:0};
  m.onBeforeCompile=s=>{s.uniforms.uT=m.userData.t;s.uniforms.uSky={value:lin(o.sky||"#8fa9bd")};s.vertexShader="varying vec3 vW;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader=`varying vec3 vW;uniform float uT;uniform vec3 uSky;
float sh2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float sn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(sh2(i),sh2(i+vec2(1,0)),f.x),mix(sh2(i+vec2(0,1)),sh2(i+vec2(1,1)),f.x),f.y);}
float sw(vec2 p){return sn(p*.11+uT*.13)*1.6+sn(p*.27-uT*.2+7.)*.8+sn(p*.71+uT*.3+3.)*.35+sn(p*1.9-uT*.5)*.14;}
`+s.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{float dd=length(vW.xz-cameraPosition.xz),fd=clamp(1.-dd/900.,.12,1.),e=.35+dd*.004;float h0=sw(vW.xz),hx=sw(vW.xz+vec2(e,0.)),hz=sw(vW.xz+vec2(0.,e));vec3 wn=normalize(vec3(-(hx-h0)/e*.55*fd,1.,-(hz-h0)/e*.55*fd));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb*=.75+.5*sn(vW.xz*.013+uT*.02);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
{vec3 vd=normalize(vViewPosition);float fr=pow(1.-max(dot(normalize(normal),vd),0.),4.);totalEmissiveRadiance+=uSky*(.035+.75*fr);}`);};
  const g=new THREE.Mesh(new THREE.PlaneGeometry(size,size),m);g.rotation.x=-Math.PI/2;g.receiveShadow=true;g.name="sea";return g;}
const sh_seaTick=(m,t)=>{m.material.userData.t.value=t;};
// ---------- shared ship pieces ----------
// twin/quad AA in a tub on the deck
const sh_aaTub=(k,x,y,z,ry=0,n=4,r=2.5)=>{if(sh_LOD){k.at([x,y,z],()=>{k.box("sup",r*1.5,1.1,r*1.5,0,.55,0);k.rod("metal",[.3,1.2,0],[2.8,2.1,0],.14);},ry);return;}k.tub(x,y,z,r,1.1,{n:12});k.aa4(x,y+.02,z,ry,{n});};
// row of single AA guns behind a shared splinter shield along the deck edge: from x0 to x1 at z (e side)
const sh_aaRow=(k,H,x0,x1,e,n,y=null,zf=null)=>{for(let i=0;i<n;i++){const x=sh_lerp(x0,x1,n>1?i/(n-1):.5),z=zf?zf(x):(H.dz(x)-1.5)*e,Y=y??H.dy(x);k.aa1(x,Y,z,e>0?-Math.PI/2:Math.PI/2);if(!sh_LOD){const zo=z+e*1.05;k.face("sup",[V3(x-1.3,Y,zo),V3(x+1.3,Y,zo),V3(x+1.3,Y+1.05,zo),V3(x-1.3,Y+1.05,zo)],V3(0,0,e));k.face("sup",[V3(x-1.3,Y,zo-.05*e),V3(x+1.3,Y,zo-.05*e),V3(x+1.3,Y+1.05,zo-.05*e),V3(x-1.3,Y+1.05,zo-.05*e)],V3(0,0,-e));}}};
// forecastle gear: anchors, chains, capstans, breakwater, jackstaff, bitts. xa = anchor x, xc = capstan x, xb = breakwater x (0 = none)
function sh_foc(k,H,o){const{xa,xc,xb}=o,ya=H.dy(xa)-(o.drop||2.6),hl=H.L/2;for(const e of[1,-1]){H.anchor(xa,ya,e,o.as||1);const zc=o.zc||2.2,za=H.dz(xa+1)-1.3;if(!sh_LOD){const y=x=>H.dy(x)+.2;k.turn("metal",[xa+1,H.dy(xa+1),za*e],"y",[[0,.55],[.18,.5],[.2,.3]],8);k.chain([[xa+1,y(xa+1),za*e],[xc+2,y(xc+2),zc*e],[xc,y(xc)+.35,zc*e],[xc-3,y(xc-3),zc*e]]);k.turn("metal",[xc-3,H.dy(xc-3),zc*e],"y",[[0,.4],[.2,.36],[.22,.2]],8);}k.capstan(xc,H.dy(xc)+.1,zc*e,.6);
      k.bitt(xa-6,H.dy(xa-6)+.1,(H.dz(xa-6)-1.1)*e);k.bitt(xc-10,H.dy(xc-10)+.1,(H.dz(xc-10)-1.1)*e);}
  if(xb){const y=H.dy(xb),w=H.dz(xb-5)-1.2,hb=o.hb||1.15;for(const e of[1,-1]){k.plate("sup",[[xb,y,0],[xb-5,y,w*e],[xb-5,y+hb,w*e],[xb,y+hb*1.15,0]],.09);if(!sh_LOD)for(let i=1;i<5;i++){const f=i/5,x=xb-5*f,z=w*f*e;k.plate("sup",[[x-.05,y,z],[x-1,y,z-.2*e],[x-.05,y+hb*.9,z]],.05);}}}
  if(!sh_LOD){const x=hl-1.4;k.rod("steel",[x,H.dy(x),0],[x,H.dy(x)+4.2,0],.06);k.rod("steel",[x,H.dy(x)+2,0],[x-1.6,H.dy(x),0],.03);k.capstan(xc+5,H.dy(xc+5)+.1,0,.5);for(const[x2,z]of o.hatches||[[xc-6,0]])k.locker(x2,H.dy(x2)+.1,z,1.6,.5,1.6);k.vent(xc-8,H.dy(xc-8),1.8);k.vent(xc-8,H.dy(xc-8),-1.8);}}
// quarterdeck gear: ensign staff, bitts, hatches
function sh_stern(k,H,o={}){const hl=H.L/2,x=-hl+(o.in||1.6);if(!sh_LOD){k.rod("steel",[x,H.dy(x),0],[x-.9,H.dy(x)+(o.h||5),0],.06);k.rod("steel",[x-.45,H.dy(x)+2.5,0],[x+1.4,H.dy(x),0],.03);}for(const e of[1,-1]){k.bitt(x+7,H.dy(x+7)+.1,(H.dz(x+7)-1.1)*e);k.bitt(x+24,H.dy(x+24)+.1,(H.dz(x+24)-1.1)*e);}}
// tripod or pole mast: foot x,y,z up to top ty; legs spread aft by sx and sideways sz. Returns top point
function sh_mast(k,x,y,z,ty,o={}){const r=o.r||.32;k.bar("sup",[x,y,z],[x,ty,z],r,r*.6,sh_LOD?5:8);if(o.sx)for(const e of[1,-1])k.bar("sup",[x-o.sx,y,z+e*(o.sz||2)],[x-.2,y+(ty-y)*(o.join||.72),z],r*.75,r*.6,sh_LOD?4:7);for(const[yy,w]of o.yards||[])k.yard(x+.1,yy,z,w);if(o.top){k.turn("sup",[x,y+(ty-y)*o.top,z],"y",[[-.3,.5],[0,1.25],[.9,1.25],[.9,1.18],[.05,1.18],[.05,0]],sh_LOD?6:10);}
  if(o.pole){k.bar("sup",[x,ty,z],[x,ty+o.pole,z],r*.45,r*.2,5);}return[x,ty,z];}
// ---------- BATTLESHIP ----------
// Late 1930s treaty fast battleship: three triple turrets (two forward, one aft), tower bridge, single large funnel, twin dual purpose mounts along the sides, catapults on the fantail.
// the aircraft crane that turns (the jib points along +x at rest) and the scout floatplane on its catapult: parts of their own, so that the plane can be away and be lifted back aboard
const sh_boom=(k,P,x,y,z,o)=>{const h=o.h;k.at([x,y,z],()=>k.turn("sup",[0,0,0],"y",[[0,.9],[.3,.9],[.4,.55],[h,.45],[h,0]],8));const c=new sh_Kit(),t=[Math.cos(o.el)*o.l,Math.sin(o.el)*o.l,0];c.cham("sup",1.6,1.4,1.4,-.6,1.4-h*.55,0,.1);c.lattice([.3,0,0],t,.7);if(!sh_LOD)c.rod("steel",[-.5,h*.45,0],t,.035);P.push({name:"boom",type:"boom",key:"boom"+o.l,k:c,at:[x,y+h*.55,z],l:o.l,el:o.el,st:o.st});};
const sh_scout=(P,x,y,z,yaw)=>{if(sh_LOD)return;const c=new sh_Kit();c.floatplane(0,0,0);P.push({name:"scout",type:"scout",key:"scout",k:c,at:[x,y,z],yaw});};
sh_BLD.battleship=()=>{const k=new sh_Kit(),P=[],L=232,B=32.6,hl=L/2;
  const sheer=s=>6.4+(s>.5?4.4*Math.pow((s-.5)/.5,2.3):1.0*Math.pow((.5-s)/.5,2));
  const H=sh_hull(k,{L,B,D:2.6,sheer,plan:sh_plan(.57,.34,2.1,2.3,.52,.05),wl:sh_plan(.52,.37,2.0,2.4,.2,.035,1.35),rb:9.5,rs:4.5,band:6.15,band1:2.5,round:1,bulge:.35,zones:[[-1e9,"deckP"],[-96,"deckW"],[73,"deckP"]]});
  const D0=6.4,D1=9.2,D2=11.9,D3=14.6,D4=17.3,D5=20;
  // hull side: scuttles, anchors
  H.ports(-104,104,x=>H.dy(x)-1.7,3.4);H.ports(44,100,x=>H.dy(x)-4.1,4);
  sh_foc(k,H,{xa:101,xc:91,xb:78,drop:3});sh_stern(k,H);
  for(const e of[1,-1]){k.rail(H.edge(74,114.5,e,3.4));k.rail(H.edge(-114.5,-66,e,3.4));for(const x of[60,30,-40,-64])k.bitt(x,H.dy(x)+.1,(H.dz(x)-1)*e);}
  // barbettes and main turrets
  const T=sh_mount("main16");for(const[nm,x,bh,yaw]of[["A",55,1.4,0],["B",38.5,4.6,0],["Y",-57,1.4,Math.PI]]){const y=H.dy(x);k.turn("sup",[x,y,0],"y",[[-.2,5.75],[bh,5.75],[bh,0]],28);P.push({name:"turret"+nm,type:"turret",key:"main16",k:T.k,g:T.g,at:[x,y+bh+.45,0],yaw,trun:T.trun,muz:T.muz,el:.045,arc:2.5});}
  // superstructure
  const o1=sh_rr(-38,30,8.2,7,6,5),o2=sh_rr(-35,27.5,6.2,5,4,5);k.house("sup",o1,D0-.3,D1,{top:"deckP",ov:.3});k.house("sup",o2,D1,D2,{top:"deckP",ov:.3});
  for(const e of[1,-1]){k.ports(-30,22,D0+1.6,8.2*e,e,3);k.ports(-30,22,D1+1.5,6.2*e,e,3);for(const x of[-24,-6,14])k.door(x,D0+.15,8.2*e,e);for(const x of[-20,4])k.door(x,D1+.15,6.2*e,e);}
  k.railOl(o1,D1+.12,{sp:3.4});
  // conning tower and bridge tower
  k.turn("sup",[27.2,D2,0],"y",[[0,2.7],[3.6,2.7],[3.9,2.4],[3.9,0]],18);k.band("black",sh_ell(27.2,0,2.7,2.7,18),D2+2.7,D2+2.95,{off:.03,w:.9,gap:.2});
  const o3=sh_rr(12.5,25,5.4,3,0,4),o4=sh_rr(13,25.5,4.5,3.4,0,5),o5=sh_rr(12.5,22.5,3.7,3,1.2,4);
  k.house("sup",o3,D2,D3,{top:"deckP",ov:.35});k.house("sup",o4,D3,D4,{top:"deckP",ov:.5});k.house("sup",o5,D4,D5,{top:"deckP",ov:.45});
  k.band("glass",o4,D3+1.5,D3+2.25,{keep:1,i0:0,i1:11,w:.85,gap:.14});k.band("glass",o5,D4+1.45,D4+2.15,{keep:1,i0:0,i1:9,w:.85,gap:.14});
  for(const e of[1,-1]){k.ports(14,22,D2+1.5,5.4*e,e,2.6);// bridge wings
    const wg=[[15.5,4.4*e],[21,4.4*e],[20.3,8.6*e],[16.2,8.6*e]];k.loft("sup",[[wg,D3-.22],[wg,D3]]);k.face("deckP",wg.map(p=>V3(p[0],D3+.012,p[1])),V3(0,1,0));k.wall("sup",wg,D3,D3+1.15,{skip:i=>i===0});if(!sh_LOD){k.bar("sup",[18,D3-.2,8*e],[18,D2+.3,5.4*e],.12,.12,5);k.turn("metal",[18.2,D3,7.6*e],"y",[[0,.12],[1.2,.12],[1.25,.3],[1.5,.3],[1.5,0]],6);}
    k.wall("sup",o3.map(p=>[p[0],p[1]]),D3+.1,D3+1.15,{skip:i=>i>4&&i<8});}
  const t0=sh_rr(12.8,20,3.1,2.4,1.2,4),t1=sh_rr(13.2,19,2.5,2,1,4);k.loft("sup",[[t0,D5],[t1,27.6]]);
  for(const[y,rx,rz,cx]of[[23.3,5.2,4.6,16.2],[27.6,4.4,3.9,16]]){const pl=sh_ell(cx,0,rx,rz,16);k.loft("sup",[[sh_mv(pl,0,0,.8,.8),y-.5],[pl,y]]);k.face("deckP",pl.map(p=>V3(p[0],y+.012,p[1])),V3(0,1,0));k.wall("sup",pl,y,y+1.1);}
  k.band("glass",t0,D5+1.3,D5+1.9,{i0:0,i1:9,w:.8});
  k.director(16.4,27.6,0,{r:2,h:2.5,w:8.6,radar:"mat"});for(const e of[1,-1]){k.searchlight(15,23.35,3.6*e,e>0?-1:1,.6);k.searchlight(18.5,23.35,3.2*e,e>0?-.5:.5,.5);k.director(10,D4+.1,5.2*e,{r:1.25,h:1.7,w:4.4,radar:"dish"});k.turn("sup",[10,D3,5.2*e],"y",[[0,1.5],[D4-D3+.1,1.3]],10);k.aa1(21,27.62,2.6*e,e>0?-1.2:1.2);}
  const fm=sh_mast(k,12.6,27.6,0,40.5,{r:.34,sx:2.4,sz:1.7,join:.62,yards:[[36.6,9],[38.6,5]],top:.5,pole:3});k.radar(12.6,40.4,0,"dish");
  // funnel, searchlight platforms
  k.loft("sup",[[sup(-11,5,4.6,3,18),D2],[sup(-10,4,4.1,3,18),D2+1.4]]);k.funnel(-3,D2+1.4,0,12.4,7.2,12.4,1.6);
  for(const e of[1,-1]){const pl=[[-7,3.3*e],[1,3.3*e],[.5,5.9*e],[-6.5,5.9*e]];k.loft("sup",[[pl,D2+5.2],[pl,D2+5.4]]);k.wall("sup",pl,D2+5.4,D2+6.4,{skip:i=>i===0});k.searchlight(-4.7,D2+5.42,4.6*e,e>0?-1.57:1.57,.62);k.searchlight(-1.2,D2+5.42,4.6*e,e>0?-1.2:1.2,.62);if(!sh_LOD)for(const x of[-6.3,.3])k.bar("sup",[x,D2+5.2,5.6*e],[x,D2+.1,5*e],.1,.1,5);}
  // boats and cranes amidships
  for(const e of[1,-1]){k.boat(-6.5,D0+.9,11.6*e,10.5,{cover:1});k.boat(-8,D1+.75,-2.3*e-18*0+0,7.5,{cover:e>0,motor:e<0,ry:0});k.crane(-15.5,D1+.1,7*e,{h:4.6,l:9.5,el:.55,ry:e>0?-1.15:1.15});if(!sh_LOD)for(const x of[-9.5,-3.5]){k.box("metal",.3,.9,2.6,x,D0+.45,11.6*e);}}
  // aft tower, mainmast
  const a1=sh_rr(-33.5,-24.5,3.5,2,2,4);k.house("sup",a1,D2,D2+3,{top:"deckP",ov:.6});k.wall("sup",sh_off(a1,.6),D2+3.1,D2+4.15);k.loft("sup",[[sh_ell(-29,0,2.2,2.2,12),D2+3],[sh_ell(-29,0,1.9,1.9,12),D2+6.2]]);k.director(-29,D2+6.2,0,{r:1.9,h:2.3,w:7.6,ry:Math.PI,radar:"mat"});
  for(const e of[1,-1]){k.director(-22,D2+.1,4*e,{r:1.2,h:1.7,w:4.2,ry:Math.PI,radar:"dish"});k.ports(-32,-26,D2+1.5,3.5*e,e,2.5);}
  const mm=sh_mast(k,-21.5,D2,0,37,{r:.36,sx:-3.2,sz:2.4,join:.66,yards:[[31,8]],top:.62,pole:3.5});
  if(!sh_LOD){k.rod("sup",[-21.5,29.5,0],[-26,31,0],.07);for(const e of[1,-1]){k.rod("steel",[12.7,36.6,4.3*e],[-21.4,31,3.8*e],.022);k.rod("steel",[12.7,38.6,2.4*e],[-21.4,33.5,.3*e],.022);}k.rod("steel",[12.6,43.4,0],[110,H.dy(110)+.3,0],.02);k.rod("steel",[-21.5,40.4,0],[-113,H.dy(-113)+4,0],.02);}
  // secondary battery: four twin mounts a side, alternately on the upper deck and one level up
  const S=sh_mount("dp5");let si=0;for(const e of[1,-1])for(const[x,hi]of[[21.5,1],[10.5,0],[-17,0],[-28,1]]){const z=(hi?10.3:12.5)*e,y=hi?D1+.7:D0+1.5,yd=H.dy(x);k.turn("sup",[x,yd,z],"y",[[-.1,2.45],[y-yd-.3,2.45],[y-yd-.3,0]],sh_LOD?8:16);if(hi&&!sh_LOD){k.box("sup",3.2,.25,2.4,x,D1-.02,(z-1.9*e));}
    P.push({name:"sec"+(++si),type:"sec",key:"dp5",k:S.k,g:S.g,at:[x,y,z],yaw:e>0?-Math.PI/2:Math.PI/2,trun:S.trun,muz:S.muz,el:.12,arc:1.4});}
  // medium AA in tubs, light AA along the deck edge
  for(const e of[1,-1]){const sd=e>0?-1.57:1.57;sh_aaTub(k,32.5,H.dy(32.5),11*e,sd*.75);k.turn("sup",[1.8,D0,11.2*e],"y",[[0,2.1],[D1-D0+.25,2.6]],sh_LOD?6:12);sh_aaTub(k,1.8,D1+.25,11.2*e,sd);sh_aaTub(k,-42,H.dy(-42),10.6*e,sd*1.2);sh_aaTub(k,-105,H.dy(-105)+.05,4.4*e,sd*1.7,4,2.4);
    sh_aaTub(k,-37.2,D2+.12,3.9*e*0+e*3.6,sd*1.5,2,1.9);
    sh_aaRow(k,H,62,71,e,4);sh_aaRow(k,H,-64,-74,e,4);sh_aaRow(k,H,84,89,e,3);sh_aaRow(k,H,-84,-92,e,3,null);sh_aaRow(k,H,-1,-13,e,4,D2+.12,()=>5.4*e);sh_aaRow(k,H,23,26,e,2,D1+.12,()=>5.2*e*0+e*6.2);}
  // fantail: two catapults, crane, floatplane
  for(const e of[1,-1])k.catapult(-97.5,H.dy(-97.5),e>0?10.3:-9.3,19,e>0?-.35:-.12);sh_boom(k,P,-111.5,H.dy(-111.5),0,{h:5.5,l:17,el:.62,st:0});sh_scout(P,-101.7,H.dy(-102)+1.72,8.76,-.35);
  if(!sh_LOD){for(const[x,z]of[[66,0],[-70,0],[-71,6],[-71,-6],[47,7],[47,-7]])k.locker(x,H.dy(x)+.1,z,1.8,.45,1.8);for(const[x,z]of[[64,5],[64,-5],[-68,5],[-68,-5],[-46,6],[-46,-6],[30,7],[30,-7.2]])k.vent(x,H.dy(x),z,1.3,.36);for(const e of[1,-1]){k.reel(70,H.dy(70)+.1,7.5*e);k.reel(-76,H.dy(-76)+.1,8*e);k.ladder([29.5,D0+.1,5.5*e],[27,D1+.1,5.5*e]);k.ladder([-39.5,D0+.1,3*e],[-37.2,D1+.1,3*e]);k.ladder([11.5,D1+.1,5.2*e],[9.5,D2+.1,5.2*e]);k.raft(24,D0+1.6,8.42*e,{rx:e*1.5});k.raft(-33,D0+1.6,8.0*e,{rx:e*1.5});k.raft(-10,D1+1.4,6.42*e,{rx:e*1.5});k.raft(5,D1+1.4,6.42*e,{rx:e*1.5});}}
  return{len:L,beam:B,draught:9.5,height:44,hull:k,parts:P,flag:{at:[-25.8,30.9,0],w:5.5},stripe:[74,115],emblem:{x:-83.5,z:0,r:8.5,y:H.dy(-83.5)+.06},
    marks:n=>sh_marks(n,H,{bow:[84,96],stern:[-110,-100]})};};
// deck recognition markings for gun ships (separate thin mesh): none at present, the Italian stripes come from the paint shader and the carrier has its own
function sh_marks(n,H,o){const k=new sh_Kit();if(0){for(const[a,b]of[o.bow,o.stern]){if(a==null)continue;const x=(a+b)/2,y=H.dy(x)+.16,w=Math.min(H.dz(a),H.dz(b))-1.2,r=Math.min(w,(b-a)/2)*.8;k.face("red",[V3(a,y,-w),V3(b,y,-w),V3(b,y,w),V3(a,y,w)],V3(0,1,0));k.face("white",sh_ell(x,0,r,r,20).map(p=>V3(p[0],y+.02,p[1])),V3(0,1,0));for(const[l,ww]of[[r*1.5,r*.32],[r*.32,r*1.5]])k.face("black",[V3(x-l/2,y+.04,-ww/2),V3(x+l/2,y+.04,-ww/2),V3(x+l/2,y+.04,ww/2),V3(x-l/2,y+.04,ww/2)],V3(0,1,0));}}
  return k;}
// ---------- national emblems ----------
// Two ways to put a nation's emblem on a ship, both drawing the same designs (white star on a blue disc, roundel, red star with a white edge,
// black cross on a white disc on red, red sun on a white square, Savoy shield):
// 1. Deck paint: return emblem:{x,z,r,y,a} from the ship definition (centre, radius, deck height there, a = angle of the emblem's top from the bow, 0 = top to the bow).
//    It is painted by the deck shader itself, so it takes the planks, wear, light and shadow of the deck, costs no triangles and cannot flicker. One per ship, on the hull's own deck.
// 2. sh_emblem(k,n,x,y,z,size,o): flat polygons for any other surface (turret tops, hangar roofs, sides). Use it in the kit a ship returns from marks(n), which is drawn as a decal.
//    size = radius, o.up = surface normal (default up), o.top = direction of the emblem's top (default the bow), o.lift = height off the surface (default .05).
const sh_EMB={us:0,uk:1,su:2,de:3,jp:4,it:5};
function sh_emblem(k,n,x,y,z,size,o={}){const up=(o.up||V3(0,1,0)).clone().normalize(),t=(o.top||V3(1,0,0)).clone().addScaledVector(up,-(o.top||V3(1,0,0)).dot(up)).normalize(),s=up.clone().cross(t),C=V3(x,y,z);let L=o.lift??.05;
  const pt=(a,b)=>C.clone().addScaledVector(t,b*size).addScaledVector(s,a*size).addScaledVector(up,L),poly=(key,P)=>{k.face(key,P.map(q=>pt(q[0],q[1])),up);L+=.015;},N=sh_LOD?16:32,
    disc=(key,r)=>poly(key,Array.from({length:N},(_,i)=>[Math.cos(i/N*TAU)*r,Math.sin(i/N*TAU)*r])),rect=(key,a,b,cy=0)=>poly(key,[[-a,cy-b],[a,cy-b],[a,cy+b],[-a,cy+b]]),
    star=(key,r,f)=>{const P=Array.from({length:10},(_,i)=>{const a=i/10*TAU+Math.PI/2,q=i%2?r*f:r;return[Math.cos(a)*q,Math.sin(a)*q];});for(let i=0;i<10;i++)k.face(key,[pt(0,0),pt(...P[i]),pt(...P[(i+1)%10])],up);L+=.015;},
    shield=(key,g)=>{const hw=.8-g,P=[[-hw,.92-g],[hw,.92-g],[hw,-.12]];for(let i=1;i<=6;i++){const q=i/6;P.push([hw*(1-q*q),-.12-q*(.9-g*1.15)]);}for(let i=5;i>=0;i--){const q=i/6;P.push([-hw*(1-q*q),-.12-q*(.9-g*1.15)]);}poly(key,P);};
  if(n==="us"){disc("white",1);disc("navy",.9);star("white",.86,.42);}else if(n==="uk"){disc("yellow",1);disc("navy",.9);disc("white",.6);disc("red",.31);}else if(n==="su"){star("white",1,.46);star("red",.8,.46);}
  else if(n==="de"){disc("red",1);disc("white",.74);rect("black",.58,.16);L-=.015;rect("black",.16,.58);}else if(n==="jp"){rect("white",.86,.86);disc("red",.54);}
  else if(n==="it"){shield("white",0);shield("blue",.07);shield("red",.2);rect("white",.14,.56,.12);L-=.015;rect("white",.6,.14,.3);}}
// torpedo tube bank: n tubes on a turntable with a control cupola, tubes along +x
sh_Kit.prototype.tubes=function(x,y,z,n=4,ry=0,l=7.3){this.at([x,y,z],()=>{this.turn("metal",[0,0,0],"y",[[0,1.1],[.45,1.1],[.45,0]],sh_LOD?6:10);const w=.7,m=sh_LOD?5:8;for(let i=0;i<n;i++){const q=(i-(n-1)/2)*w;this.turn("sup",[0,.85,q],"x",[[-l/2,0],[-l/2,.3],[-l/2+.5,.34],[-l/2+.9,.3],[l/2-.3,.3],[l/2-.25,.34],[l/2,.34],[l/2,0]],m);}
    this.box("sup",.5,.25,n*w+.1,-l*.3,.6,0);this.box("sup",.5,.25,n*w+.1,l*.25,.6,0);if(!sh_LOD){this.cham("sup",1.5,.95,1.5,-.2,1.6,0,.2);this.band("glass",sh_rr(-.95,.55,.75),1.7,1.9,{w:.5,off:.02});}},ry);};
// depth charge rack sloping aft, and a side thrower
sh_Kit.prototype.dcRack=function(x,y,z){if(sh_LOD){this.box("metal",5,.9,1,x,y+.5,z);return;}for(const e of[-1,1]){this.rod("metal",[x+2.6,y+1.1,z+e*.45],[x-2.6,y+.55,z+e*.45],.05);this.rod("metal",[x+2.6,y+.25,z+e*.45],[x-2.6,y+.1,z+e*.45],.05);for(const q of[-2.5,-.8,.9,2.6])this.rod("metal",[x+q,y,z+e*.45],[x+q,y+.85+q*.1,z+e*.45],.04);}for(let i=0;i<6;i++){const q=-2.2+i*.86;this.turn("dark",[x+q,y+.48+q*.03,z],"z",[[-.36,0],[-.36,.3],[.36,.3],[.36,0]],7);}};
sh_Kit.prototype.kgun=function(x,y,z,e){if(sh_LOD)return;this.at([x,y,z],()=>{this.box("metal",.7,.12,.7,0,.06,0);this.bar("metal",[0,.1,0],[0,.75,.45],.14,.12,6);this.turn("dark",[0,.95,.6],"x",[[-.34,0],[-.34,.26],[.34,.26],[.34,0]],7);this.box("metal",.5,.5,.3,-.9,.3,0);},0,0,0);if(e<0){}};
// ---------- CRUISER ----------
// Late 1930s cruiser: four triple turrets (two forward, two aft), two raked funnels, cross deck catapult between them, torpedo tubes, twin dual purpose mounts.
sh_BLD.cruiser=()=>{const k=new sh_Kit(),P=[],L=186,B=19.6;
  const sheer=s=>5+(s>.48?3.5*Math.pow((s-.48)/.52,2.2):.5*Math.pow((.48-s)/.48,2));
  const H=sh_hull(k,{L,B,D:2.4,sheer,plan:sh_plan(.55,.36,2.05,2.3,.44,.05),wl:sh_plan(.5,.38,2,2.4,.16,.03,1.35),rb:8,rs:3.6,band:4.75,band1:2.1,round:1,flare:2,zones:[[-1e9,"deckP"],[-85,"deckC"],[64,"deckP"]]});
  const D0=5,D1=7.5,D2=10,D3=12.5,D4=14.9;
  H.ports(-84,84,x=>H.dy(x)-1.5,4.2);H.ports(30,80,x=>H.dy(x)-3.6,4.4);
  sh_foc(k,H,{xa:80.5,xc:73,xb:66,drop:2.5,zc:1.6,hb:.95,as:.82});sh_stern(k,H,{h:4.2});
  for(const e of[1,-1]){k.rail(H.edge(60,91.5,e,3.3));k.rail(H.edge(-91.5,-44,e,3.3));k.rail(H.edge(-22,14,e,3.3));for(const x of[50,-46,-74.6])k.bitt(x,H.dy(x)+.1,(H.dz(x)-.9)*e);}
  const T=sh_mount("main6");for(const[nm,x,bh,yaw]of[["A",58.5,1.1,0],["B",48.5,3.5,0],["X",-51.5,3.5,Math.PI],["Y",-61.5,1.1,Math.PI]]){const y=H.dy(x);k.turn("sup",[x,y,0],"y",[[-.2,3.3],[bh,3.3],[bh,0]],22);P.push({name:"turret"+nm,type:"turret",key:"main6",k:T.k,g:T.g,at:[x,y+bh+.45,0],yaw,trun:T.trun,muz:T.muz,el:.05,arc:2.5});}
  // deckhouses
  const o1=sh_rr(-45,42,4.9,5,5,4);k.house("sup",o1,D0-.2,D1,{top:"deckP",ov:.3});k.railOl(o1,D1+.12,{sp:3.6});
  for(const e of[1,-1]){k.ports(-38,36,D0+1.5,4.9*e,e,2.8);for(const x of[-30,-8,16,34])k.door(x,D0+.15,4.9*e,e);}
  // bridge
  const b1=sh_rr(24,39,4.3,3.6,0,4),b2=sh_rr(24.5,38,3.8,3.2,0,5),b3=sh_rr(25,33.5,2.9,2.4,1,4);
  k.house("sup",b1,D1,D2,{top:"deckP",ov:.35});k.house("sup",b2,D2,D3,{top:"deckP",ov:.5});k.band("glass",b2,D2+1.4,D2+2.05,{keep:1,i0:0,i1:11,w:.8,gap:.14});k.house("sup",b3,D3,D4,{top:"deckP",ov:.5});k.wall("sup",sh_off(b3,.5),D4+.1,D4+1.15);k.band("glass",b3,D3+1.3,D3+1.9,{i0:0,i1:9,w:.75});
  for(const e of[1,-1]){k.ports(26,34,D1+1.4,4.3*e,e,2.6);const wg=[[27.5,3.7*e],[32,3.7*e],[31.4,7.2*e],[28.1,7.2*e]];k.loft("sup",[[wg,D2-.2],[wg,D2]]);k.face("deckP",wg.map(p=>V3(p[0],D2+.012,p[1])),V3(0,1,0));k.wall("sup",wg,D2,D2+1.15,{skip:i=>i===0});if(!sh_LOD)k.bar("sup",[29.8,D2-.2,6.8*e],[29.8,D1+.2,4.5*e],.1,.1,5);
    k.searchlight(27,D3+.12,3.1*e*0+e*3.3,e>0?-1.2:1.2,.5);k.aa1(35.5,D3+.12,2.6*e,e>0?-.9:.9);}
  k.director(29.5,D4+.1,0,{r:1.5,h:2.1,w:6.4,radar:"mat"});k.turn("sup",[36.3,D3,0],"y",[[0,1.1],[1.5,1.1]],10);k.director(36.3,D3+1.5,0,{r:1.05,h:1.5,w:3.6,radar:"dish"});
  sh_mast(k,24.6,D3,0,31.5,{r:.28,sx:2.6,sz:1.6,join:.6,yards:[[27.5,7.5],[29.5,4]],top:.56,pole:2.6});k.radar(24.6,31.3,0,"dish");
  // funnels on their uptake houses
  for(const[x,x0,x1]of[[12.5,5,21],[-17.5,-26,-10]]){const hs=sh_rr(x0,x1,3.5,2.2,2.2,4);k.house("sup",hs,D1,D2,{top:"deckP",ov:.25});k.funnel(x,D2,0,7.6,4.7,9.6,1.9);for(const e of[1,-1]){k.ports(x0+3,x1-3,D1+1.4,3.5*e,e,2.6);k.raft(x,D1+1.3,3.72*e,{rx:e*1.5,l:2.4,w:1.3});}}
  for(const e of[1,-1]){const pl=[[-22,2.2*e],[-14,2.2*e],[-14.6,4.6*e],[-21.4,4.6*e]];k.loft("sup",[[pl,D2+3.6],[pl,D2+3.8]]);k.wall("sup",pl,D2+3.8,D2+4.7,{skip:i=>i===0});k.searchlight(-18,D2+3.82,3.5*e,e>0?-1.57:1.57,.55);if(!sh_LOD)for(const x of[-21,-15])k.bar("sup",[x,D2+3.6,4.3*e],[x,D2+.1,3.6*e],.08,.08,5);}
  // catapult across the deck between the funnels, with floatplane and cranes; boats below
  k.catapult(-2.5,D1+.1,0,17.5,Math.PI/2);sh_scout(P,-2.5,D1+1.82,-1.5,Math.PI/2);
  sh_boom(k,P,-8.3,D1+.1,3.2,{h:4.4,l:13.6,el:.55,st:1.3});k.crane(-8.3,D1+.1,-3.2,{h:4.4,l:8.5,el:.6,ry:1.2});
  for(const e of[1,-1]){k.boat(-13,D0+.8,7.3*e,8.5,{cover:e>0,motor:e<0});if(!sh_LOD)for(const x of[-15.3,-10.7])k.box("metal",.25,.8,2.3,x,D0+.4,7.3*e);k.tubes(3.5,D0+.05,7.2*e,3,0,7.2);}
  // after control position and mainmast
  const a1=sh_rr(-41.5,-31,3.2,2,2,4);k.house("sup",a1,D1,D2+.8,{top:"deckP",ov:.5});k.wall("sup",sh_off(a1,.5),D2+.9,D2+1.9);k.director(-36,D2+.9,0,{r:1.4,h:2,w:5.8,ry:Math.PI,radar:"mat"});
  sh_mast(k,-28.5,D1,0,28,{r:.3,sx:-2.8,sz:1.8,join:.64,yards:[[24,6.5]],top:.6,pole:2.6});
  if(!sh_LOD){k.rod("sup",[-28.5,22,0],[-32.5,23.4,0],.06);for(const e of[1,-1])k.rod("steel",[24.7,27.5,3.5*e],[-28.4,24,3.1*e],.02);k.rod("steel",[24.6,34,0],[89,H.dy(89)+.3,0],.018);k.rod("steel",[-28.5,30.5,0],[-91,H.dy(-91)+3.5,0],.018);}
  // secondary battery
  const S=sh_mount("dp5");let si=0;for(const e of[1,-1])for(const x of[20,-24.5]){const z=7.35*e,y=D0+1.9,yd=H.dy(x);k.turn("sup",[x,yd,z],"y",[[-.1,2.15],[y-yd-.3,2.15],[y-yd-.3,0]],sh_LOD?8:14);P.push({name:"sec"+(++si),type:"sec",key:"dp5",k:S.k,g:S.g,at:[x,y,z],yaw:e>0?-Math.PI/2:Math.PI/2,trun:S.trun,muz:S.muz,el:.12,arc:1.4});}
  // AA
  for(const e of[1,-1]){const sd=e>0?-1.57:1.57;sh_aaTub(k,41,D1+.12,2.9*e*0+e*2.6,sd*.5,2,1.9);sh_aaTub(k,-44.6,D1+.12,e*2.4,sd*1.5,2,1.85);sh_aaTub(k,-33.5,H.dy(-33.5),7.2*e,sd,4,2.2);
    sh_aaRow(k,H,31,36.5,e,3);sh_aaRow(k,H,-65.6,-71.2,e,3);sh_aaRow(k,H,70.5,74,e,2);sh_aaRow(k,H,6,1,e,2,D2+.12,()=>2.3*e*0+e*2.6);}
  sh_aaTub(k,-87.7,H.dy(-87.7),0,Math.PI,4,2.3);
  if(!sh_LOD){for(const[x,z]of[[54,0],[-56.5,4.5],[-56.5,-4.5],[-70.4,0]])k.locker(x,H.dy(x)+.1,z,1.5,.45,1.5);for(const[x,z]of[[52,4],[52,-4],[-67,4.5],[-67,-4.5],[44,6.3],[44,-6.3]])k.vent(x,H.dy(x),z,1.2,.3);for(const e of[1,-1]){k.reel(63,H.dy(63)+.1,5*e);k.reel(-74,H.dy(-74)+.1,5.5*e);k.ladder([44.2,D0+.1,3*e],[42.2,D1+.1,3*e]);k.ladder([-47.2,D0+.1,2.6*e],[-45.2,D1+.1,2.6*e]);k.ladder([23.5,D1+.1,3.4*e],[21.8,D2+.1,3.4*e]);k.raft(30,D0+1.5,5.12*e,{rx:e*1.5});k.raft(-38,D0+1.5,5.12*e,{rx:e*1.5});}}
  return{len:L,beam:B,draught:6.5,height:34,hull:k,parts:P,flag:{at:[-32.3,23.3,0],w:4.4},stripe:[64,93],emblem:{x:-78.1,z:0,r:6.1,y:H.dy(-78.1)+.06},marks:n=>sh_marks(n,H,{bow:[67,77],stern:[-90,-82]})};};
// ---------- DESTROYER ----------
// Fleet destroyer: raised forecastle, four single enclosed guns, two funnels, two torpedo tube banks on the centre line, depth charges aft.
sh_BLD.destroyer=()=>{const k=new sh_Kit(),P=[],L=114.5,B=11.9,bs=.628,xb=-L/2+L*bs;
  const sheer=s=>s>bs?5.5+2.3*Math.pow((s-bs)/(1-bs),2):3.05+.35*Math.pow((bs-s)/bs,2);
  const H=sh_hull(k,{L,B,D:2.2,sheer,plan:sh_plan(.5,.4,2.0,2.2,.66,.022),wl:sh_plan(.46,.42,2,2.4,.5,.02,1.3),rb:5.4,rs:1,band:2.75,band1:1.5,round:1,flare:2,breaks:[bs],boot:.45,camber:.08,zones:[[-1e9,"deckM"]]});
  const DA=3.08,DF=5.5,D1=DF+2.4,D2=D1+2.3;
  H.ports(18,52,x=>H.dy(x)-1.4,2.6,.15);H.ports(-46,10,x=>H.dy(x)-1.25,3,.15);H.ports(26,50,x=>H.dy(x)-3.3,2.8,.15);
  sh_foc(k,H,{xa:48.5,xc:43.5,xb:0,drop:2.1,zc:1.1,hatches:[],as:.62});sh_stern(k,H,{h:3.4,in:1});
  for(const e of[1,-1]){k.rail(H.edge(xb+.6,56.2,e,2.4,.15));k.rail(H.edge(-56.4,xb-.6,e,2.4,.15));}
  // forecastle break bulkhead doors, deckhouse under the bridge
  const T=sh_mount("dd5"),gun=(nm,x,y,yaw)=>P.push({name:"turret"+nm,type:"turret",key:"dd5",k:T.k,g:T.g,at:[x,y,0],yaw,trun:T.trun,muz:T.muz,el:.06,arc:2.5});
  k.turn("sup",[38.5,H.dy(38.5),0],"y",[[-.1,1.7],[.45,1.7],[.45,0]],14);gun("A",38.5,H.dy(38.5)+.75,0);
  const h1=sh_rr(xb-3.5,33.2,2.95,2.4,0,4);k.house("sup",h1,DF-.1,D1,{top:"deckM",ov:.25});k.railOl(sh_off(h1,.2),D1+.12,{sp:2.2,i0:0,i1:9});gun("B",30.3,D1+.42,0);
  const h2=sh_rr(19.2,27,2.75,2,0,5);k.wall("sup",sh_rr(xb-3.3,19.2,2.9,0,1.2,3),D1+.1,D1+1.15,{skip:i=>i===0});k.house("sup",h2,D1,D2,{top:"deckP",ov:.55});k.band("glass",h2,D1+1.25,D1+1.85,{keep:1,i0:0,i1:11,w:.7,gap:.14});k.wall("sup",sh_off(h2,.55),D2+.1,D2+1.2);
  for(const e of[1,-1]){k.ports(xb,30,DF+1.4,2.95*e,e,2.6,.15);k.door(xb+2,DF+.1,2.95*e,e);k.door(xb-3.5,DA+.1,1.6*e,-1,"x");k.aa1(xb+1.5,D1+.12,3.9*e*0+e*2.2,e>0?-1.4:1.4);k.searchlight(xb,D2+.12,1.9*e,e>0?-2:2,.4);k.ladder([xb-5.6,DA+.1,4*e],[xb-3.7,DF+.1,4*e],.65);}
  k.director(21.3,D2+.1,0,{r:1.2,h:1.8,w:4.2,radar:"mat"});sh_mast(k,xb-1.2,D2,0,23.6,{r:.22,sx:2.2,sz:1.3,join:.6,yards:[[19.5,5.5],[21.3,3]],top:.52,pole:2});k.radar(xb-1.2,23.4,0,"dish");
  // funnels, uptakes, midships deckhouse
  const m1=sh_rr(-14,xb-3.5,2.3,0,1.6,3);k.house("sup",m1,DA-.1,DA+2.3,{top:"deckP",ov:.2});
  for(const x of[6.3,-9.3]){k.loft("sup",[[sup(x-3.1,x+3.1,2.05,3,14),DA+2.3],[sup(x-2.7,x+2.7,1.75,3,14),DA+3.3]]);k.funnel(x,DA+3.3,0,5,3.1,6.6,1.25,{pipes:[[.58,0,.11],[-.58,0,.13]]});}
  k.tubes(-1.5,DA+2.42,0,5,0,7.2);
  for(const e of[1,-1]){k.ports(-12,8,DA+1.3,2.3*e,e,2.6,.15);k.door(2,DA+.1,2.3*e,e);k.door(-11,DA+.1,2.3*e,e);k.boat(7.5,DA+1.75,4.7*e,7.2,{cover:e<0});if(!sh_LOD)for(const x of[5,10]){k.pipe("sup",[[x,DA,5.4*e],[x,DA+3.3,5.4*e],[x,DA+3.8,4.6*e]],.09,5);k.box("metal",.2,1.5,.2,x,DA+.75,4.7*e);}
    k.tub(-9.3,DA+2.42,3.2*e*0+e*3.5,1.35,1,{gap:e>0?-1.57:1.57});k.aa1(-9.3,DA+2.44,e*3.5,e>0?-1.57:1.57);if(!sh_LOD)k.bar("sup",[-9.3,DA+2.3,e*3.5],[-9.3,DA,e*3.2],.12,.12,5);
    k.kgun(-35.5,DA+.1,4.3*e,e);k.kgun(-38.5,DA+.1,4.2*e,e);k.kgun(-41.5,DA+.1,4.1*e,e);sh_aaRow(k,H,-44.8,-47,e,2);sh_aaRow(k,H,16,17.5,e,1,DF);
    k.raft(-3,DA+1.2,2.52*e,{rx:e*1.5,l:2.2,w:1.2});k.raft(24,DF+1.2,3.17*e,{rx:e*1.5,l:2.2,w:1.2});}
  // second tube bank on a pedestal, after deckhouse with X gun, Y gun on the quarterdeck
  k.loft("sup",[[sh_ell(-19.5,0,1.5,1.5,10),DA],[sh_ell(-19.5,0,1.5,1.5,10),DA+1.2]]);k.tubes(-19.5,DA+1.2,0,5,0,7.2);
  const h3=sh_rr(-38.5,-25.5,2.5,1.5,1.5,4);k.house("sup",h3,DA-.1,DA+2.4,{top:"deckM",ov:.3});k.railOl(sh_off(h3,.25),DA+2.52,{sp:2.2});gun("X",-34.2,DA+2.82,Math.PI);k.turn("sup",[-43,DA,0],"y",[[-.1,1.7],[.45,1.7],[.45,0]],14);gun("Y",-43,DA+.75,Math.PI);
  k.tub(-27.6,DA+2.5,0,1.9,1.05);k.aa4(-27.6,DA+2.55,0,Math.PI,{n:2});for(const e of[1,-1]){k.ports(-36,-28,DA+1.3,2.5*e,e,2.6,.15);k.door(-32,DA+.1,2.5*e,e);}
  sh_mast(k,-24.6,DA+2.4,0,15,{r:.16,yards:[[13,3]]});
  if(!sh_LOD){k.rod("steel",[xb-1.2,19.5,2.6],[-24.6,13,1.4],.016);k.rod("steel",[xb-1.2,19.5,-2.6],[-24.6,13,-1.4],.016);k.rod("steel",[xb-1.2,25.6,0],[55.5,H.dy(55.5)+.3,0],.016);k.locker(45.5,H.dy(45.5)+.08,0,1.2,.4,1.2);for(const[x,z]of[[41,2.4],[41,-2.4],[12,3.6],[12,-3.6],[-23,3.8],[-23,-3.8]])k.vent(x,H.dy(x),z,1,.25);for(const e of[1,-1])k.bitt(-14,DA+.08,5.2*e);}
  return{len:L,beam:B,draught:4,height:26,hull:k,parts:P,flag:{at:[-24.5,14.8,0],w:3},stripe:[xb+18,57],emblem:{x:-51.6,z:0,r:3.8,y:DA+.06},marks:n=>sh_marks(n,H,{bow:[44,50],stern:[null]})};};
// ---------- CARRIER ----------
// Fleet carrier: full length wooden flight deck over an open sided hangar, starboard island with the funnel, three centre line lifts, gun galleries and corner sponsons.
sh_BLD.carrier=()=>{const k=new sh_Kit(),P=[],L=246,B=29.6,FY=17.6,HY=8.55;
  const sheer=s=>8.5+(s>.6?2.9*Math.pow((s-.6)/.4,2.2):0);
  const H=sh_hull(k,{L,B,D:2.6,sheer,plan:sh_plan(.53,.3,2.1,2.3,.5,.05),wl:sh_plan(.5,.36,2,2.4,.2,.035,1.35),rb:8.5,rs:5,band:6.2,band1:2.6,round:1,bulge:.3,zones:[[-1e9,"deckP"]]});
  H.ports(-112,112,x=>H.dy(x)-1.9,3.4);H.ports(-112,112,x=>H.dy(x)-4.4,3.4);H.ports(70,110,x=>H.dy(x)-6.6,3.4);
  sh_foc(k,H,{xa:108,xc:101,xb:0,drop:3.2});sh_stern(k,H,{h:4.5});for(const e of[1,-1]){k.rail(H.edge(93,121.5,e,3));k.rail(H.edge(-121.5,-99,e,3));}
  // hangar walls with roller door bays
  const hg=[[92,-5.6],[92,5.6],[78,9.7],[55,12.2],[-70,12.2],[-98,10.3],[-98,-10.3],[-70,-12.2],[55,-12.2],[78,-9.7]],Pt=(p,y)=>V3(p[0],y,p[1]),hc=[0,0];
  hg.forEach((a,i)=>{const b=hg[(i+1)%hg.length];k.face("sup",[Pt(a,HY-.2),Pt(b,HY-.2),Pt(b,FY-.6),Pt(a,FY-.6)],V3((a[0]+b[0])/2,0,(a[1]+b[1])/2));});
  for(const e of[1,-1]){for(let i=0;i<11;i++){const x=-64+i*11.4,z=12.2*e,op=(i*7+(e>0?3:0))%5;if(e>0&&x>4&&x<46)continue;k.face("black",[V3(x-4.3,HY+.5,z+.05*e),V3(x+4.3,HY+.5,z+.05*e),V3(x+4.3,HY+5.6,z+.05*e),V3(x-4.3,HY+5.6,z+.05*e)],V3(0,0,e));const dh=[1.2,5.1,2.4,1.2,3.6][op];if(!sh_LOD){k.box("sup",8.9,dh,.1,x,HY+5.6-dh/2,z+.09*e);k.box("sup",9.4,.3,.3,x,HY+5.75,z+.1*e);k.box("sup",.35,5.4,.25,x-4.5,HY+3,z+.08*e);k.box("sup",.35,5.4,.25,x+4.5,HY+3,z+.08*e);}}
    if(!sh_LOD)for(let x=-88;x<=58;x+=5.7)k.plate("sup",[[x,FY-.7,12.2*e],[x,FY-.7,13.5*e],[x,FY-2.6,12.2*e]],.12);k.ports(-94,-72,HY+3,0,e,3);}
  for(const e of[1,-1]){k.face("black",[V3(92.06,HY+.4,e*.4),V3(92.06,HY+.4,e*4.6),V3(92.06,HY+5,e*4.6),V3(92.06,HY+5,e*.4)],V3(1,0,0));k.face("black",[V3(-98.06,HY+.4,e*1),V3(-98.06,HY+.4,e*8),V3(-98.06,HY+5.2,e*8),V3(-98.06,HY+5.2,e*1)],V3(-1,0,0));}
  // flight deck with lift wells
  const hw=x=>x>62?sh_lerp(13.6,9.6,(x-62)/57):x<-92?sh_lerp(13.6,11.6,(-92-x)/30):13.6,fy=x=>FY-(x>111?1.3*Math.pow((x-111)/8,2):x<-114?1.5*Math.pow((-114-x)/8,2):0),EL=[[66,6.9,6.4],[-66,6.9,6.4]];// lifts on the centre line fore and aft; the third hangs over the port edge amidships, as on the Essex class
  let xs=[-122,-120,-118,-116,-114,-92,-40,-20,30,45,62,80,100,111,113,115,117,119];for(const[c,a]of EL)xs.push(c-a,c+a);xs.sort((a,b)=>a-b);if(sh_LOD)xs=xs.filter(x=>![-120,-116,113,117].includes(x));
  for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],m=(a+b)/2,el=EL.find(([c,h])=>Math.abs(m-c)<h),ez=el?el[2]:6.4,ya=fy(a),yb=fy(b),Z=x=>[-hw(x),-ez,ez,hw(x)],za=Z(a),zb=Z(b);
    for(let j=0;j<3;j++){if(el&&j===1)continue;k.face("deckF",[V3(a,ya,za[j]),V3(b,yb,zb[j]),V3(b,yb,zb[j+1]),V3(a,ya,za[j+1])],V3(0,1,0));}k.face("sup",[V3(a,ya-.7,za[0]),V3(b,yb-.7,zb[0]),V3(b,yb-.7,zb[3]),V3(a,ya-.7,za[3])],V3(0,-1,0));
    for(const e of[0,3])k.face("sup",[V3(a,ya,za[e]),V3(b,yb,zb[e]),V3(b,yb-.7,zb[e]),V3(a,ya-.7,za[e])],V3(0,0,e?1:-1));}
  for(const[x,h]of[[-122,-1],[119,1]])k.face("sup",[V3(x,fy(x),-hw(x)),V3(x,fy(x),hw(x)),V3(x,fy(x)-.7,hw(x)),V3(x,fy(x)-.7,-hw(x))],V3(h,0,0));
  const ek=new sh_Kit();ek.face("deckF",[V3(-6.86,0,-6.36),V3(6.86,0,-6.36),V3(6.86,0,6.36),V3(-6.86,0,6.36)],V3(0,1,0));ek.loft("dark",[[rect(-6.86,6.86,6.36),-.5],[rect(-6.86,6.86,6.36),-.01]]);
  EL.forEach(([c,a,z],i)=>{const W=[[c-a,-z],[c+a,-z],[c+a,z],[c-a,z]];W.forEach((p,j)=>{const q=W[(j+1)%4];k.face("dark",[Pt(p,HY),Pt(q,HY),Pt(q,FY),Pt(p,FY)],V3(c-(p[0]+q[0])/2,0,-(p[1]+q[1])/2));});P.push({name:"lift"+(i?3:1),type:"elev",key:"lift",k:ek,at:[c,FY,0],down:HY+.52});});
  {const X=1,Z=-(hw(1)+6.45),e2=new sh_Kit();e2.face("deckF",[V3(-6.86,0,-6.36),V3(6.86,0,-6.36),V3(6.86,0,6.36),V3(-6.86,0,6.36)],V3(0,1,0));e2.loft("sup",[[rect(-6.86,6.86,6.36),-.75],[rect(-6.86,6.86,6.36),-.01]]);if(!sh_LOD){for(const x of[-6,0,6])e2.box("metal",.4,.6,12.4,x,-1,0);for(let z=-5.5;z<6;z+=2.2)for(const e of[1,-1])e2.rod("steel",[6.9*e,0,z],[6.9*e,.9,z],.03);}P.splice(P.length-1,0,{name:"lift2",type:"elev",key:"liftE",k:e2,at:[X,FY-.02,Z],down:HY+.6});for(const e of[1,-1])k.box("metal",.5,FY-HY-.6,.5,X+e*6.2,(FY+HY)/2,-hw(1)-.15);k.face("black",[V3(X-6.6,HY+.4,-12.28),V3(X+6.6,HY+.4,-12.28),V3(X+6.6,HY+6,-12.28),V3(X-6.6,HY+6,-12.28)],V3(0,0,-1));}
  // arrestor wires, barriers, catapult tracks
  if(!sh_LOD){for(let i=0;i<9;i++){const x=-108+i*5.6+(i>5?8:0);if(Math.abs(x+66)<7.5)continue;k.rod("steel",[x,FY+.1,-hw(x)+.8],[x,FY+.1,hw(x)-.8],.035);for(const e of[1,-1])k.box("metal",.5,.14,.4,x,FY+.07,e*(hw(x)-.7));}
    for(const x of[-30,-22]){for(const e of[1,-1])k.box("metal",.3,.12,1.2,x,FY+.06,e*12.4);}for(const e of[1,-1])k.box("dark",38,.02,.35,96-19*0,FY+.012-.9*0,e*3.6*0+e*3.2);}
  // forward and after supports of the flight deck overhang
  for(const[x,w]of[[97,7.4],[108,5.8],[115.5,3.6],[-103,9.6],[-112,8.6],[-119,6]])for(const e of[1,-1]){k.bar("sup",[x,H.dy(x),e*w],[x,fy(x)-.7,e*w*1.05],.28,.22,sh_LOD?4:7);if(!sh_LOD)k.rod("sup",[x,H.dy(x)+3,e*w],[x,fy(x)-.8,e*w*.4],.1);}
  // island on the starboard side, on its sponson
  const IZ=12.8,I0=FY,I1=I0+2.6,I2=I1+2.5,I3=I2+2.5,mv=(ol)=>ol.map(p=>[p[0],p[1]+IZ]);
  k.loft("sup",[[[[6,12.1],[44,12.1],[44,12.3],[6,12.3]],FY-6.5],[[[5,12.1],[45,12.1],[45,15.6],[5,15.6]],FY-.7],[[[5,12.1],[45,12.1],[45,15.6],[5,15.6]],FY]]);
  const i0=mv(sh_rr(7,43,2.6,2.4,2.4,4)),i1=mv(sh_rr(27.5,42.5,2.6,2.4,0,5)),i2=mv(sh_rr(28,42,2.5,2.3,0,5)),i3=mv(sh_rr(28.5,37,2.1,1.8,1,4));
  k.house("sup",i0,I0,I1,{top:"deckP",ov:.25});k.house("sup",i1,I1,I2,{top:"deckP",ov:.5});k.house("sup",i2,I2,I3,{top:"deckP",ov:.6});k.band("glass",i1,I1+1.3,I1+1.9,{i0:0,i1:11,w:.8});k.band("glass",i2,I2+1.3,I2+1.95,{keep:1,i0:0,i1:11,w:.8});
  k.house("sup",i3,I3,I3+2.3,{top:"deckP",ov:.5});k.wall("sup",sh_off(i3,.5),I3+2.4,I3+3.45);k.wall("sup",sh_off(i2,.6),I3+.1,I3+1.15,{skip:i=>i>3&&i<8});k.director(33,I3+2.4,IZ,{r:1.4,h:2,w:5.4,radar:"mat"});
  for(const e of[1,-1]){k.ports(9,26,I0+1.4,IZ+2.6*e,e,2.8);k.door(22,I0+.1,IZ+2.6*e,e);k.door(30,I0+.1,IZ+2.6*e,e);k.raft(12,I0+1.3,IZ+2.82*e,{rx:e*1.5});}
  k.funnel(17,I1,IZ,11.5,4.5,11.6,1,{pipes:[[.55,.28,.14],[.55,-.28,.14],[-.56,0,.18]]});for(const x of[11,22.5]){k.searchlight(x,I1+7.2,IZ-2.9,1.57,.55);k.loft("sup",[[[[x-1,IZ-1.6],[x+1,IZ-1.6],[x+1,IZ-3.6],[x-1,IZ-3.6]],I1+7],[[[x-1,IZ-1.6],[x+1,IZ-1.6],[x+1,IZ-3.6],[x-1,IZ-3.6]],I1+7.18]]);}
  sh_mast(k,26.5,I1,IZ,44,{r:.36,sx:-2.8,sz:1.5,join:.62,yards:[[39.5,9],[41.5,5]],top:.58,pole:3});k.radar(26.5,I1+(44-I1)*.58+.9,IZ,"mat",5,2.4);k.radar(26.5,43.9,IZ,"dish");
  k.director(9,I1+.1,IZ,{r:1.3,h:1.9,w:4.6,ry:Math.PI,radar:"dish"});
  if(!sh_LOD){k.rod("sup",[26.5,36,IZ],[22,37.6,IZ],.07);k.rod("steel",[26.5,47,IZ],[118,FY+.2,9],.02);k.rod("steel",[26.5,47,IZ],[-121,FY+.2,10.5],.02);k.ladder([44.6,I0+.1,IZ+1.6],[42.9,I1+.1,IZ+1.6]);}
  sh_aaTub(k,48,I0,12.4,-.5,4,2.4);sh_aaTub(k,1.5,I0,12.6,-2.6,4,2.4);k.crane(-5,I0,12.6,{h:4.5,l:10,el:.5,ry:2.4});
  // gun galleries along the deck edge, medium AA sponsons, corner sponsons with the twin mounts
  const gal=(x0,x1,e,n)=>{const z0=13.6*e,z1=15.5*e,y=FY-1.45,l=x1-x0,xc=(x0+x1)/2;k.box("deckP",l,.12,1.9,xc,y,(z0+z1)/2);k.box("sup",l,1.15,.08,xc,y+.6,z1);if(sh_LOD)return;for(const x of[x0,x1])k.box("sup",.08,1.15,1.9,x,y+.6,(z0+z1)/2);for(let x=x0+1;x<x1;x+=4.2)k.plate("sup",[[x,y-.06,z0],[x,y-.06,z1],[x,y-1.7,z0]],.1);for(let i=0;i<n;i++)k.aa1(x0+(i+.5)*l/n,y+.08,(z0+z1)/2+.1*e,e>0?-1.57:1.57);};
  gal(-58,-8,-1,9);gal(10,56,-1,8);gal(-58,-12,1,8);gal(52,60,1,2);gal(-92,-74,-1,3);gal(-92,-74,1,3);
  const spon=(x,e,r,y)=>{k.turn("sup",[x,y,(13.6+r*.45)*e],"y",[[-3.1,r*.5],[-.9,r*.92],[-.3,r],[0,r]],sh_LOD?8:16);};
  for(const[x,e]of[[-65,-1],[-1,-1],[62,-1],[-66,1]]){spon(x,e,2.7,FY-1.5);sh_aaTub(k,x,FY-1.5,(13.6+2.7*.45)*e,e>0?-1.57:1.57,4,2.6);}
  const S=sh_mount("dp5");let si=0;for(const e of[1,-1])for(const x of[72,-84]){const z=(hw(x)+1.5)*e,y=FY-2.6;spon(x,e,3.3,y);k.turn("sup",[x,y,z],"y",[[0,2.15],[.4,2.15],[.4,0]],sh_LOD?8:14);P.push({name:"sec"+(++si),type:"sec",key:"dp5",k:S.k,g:S.g,at:[x,y+.7,z],yaw:e>0?-Math.PI/2:Math.PI/2,trun:S.trun,muz:S.muz,el:.15,arc:1.5});}
  // forecastle and quarterdeck AA, boats under the after overhang, folding radio masts
  for(const e of[1,-1]){sh_aaTub(k,96.5,H.dy(96.5),4.3*e,e>0?-.6:.6,4,2.4);sh_aaTub(k,-106,H.dy(-106),5*e,e>0?-2.4:2.4,4,2.4);k.boat(-113.5,H.dy(-113)+.8,4.6*e,8,{cover:e>0,motor:e<0});
    if(!sh_LOD)for(const x of[92,36,-34]){k.lattice([x,FY-.3,13.7*e],[x,FY+.4,24*e],.7);}}
  if(!sh_LOD){for(const e of[1,-1]){for(let i=0;i<12;i++){const x=-69.7+i*11.4;if(e>0&&x>4&&x<46)continue;k.raft(x-.9,HY+6.9,12.42*e,{rx:e*1.5,l:2.5,w:1.3});k.raft(x+1.9,HY+6.9,12.42*e,{rx:e*1.5,l:2.5,w:1.3});}for(let x=-110;x<110;x+=9)k.box("metal",.5,.1,.25,x,fy(x)+.03,(hw(x)-.2)*e);k.ladder([-97,H.dy(-97)+.1,11.5*e],[-99.5,FY-1.4,12.6*e],.7);}
    for(const x of[30,40])k.raft(x,I1+1.3,IZ+2.82,{rx:1.5,l:2.2,w:1.2});k.loft("sup",[[sh_ell(26.5,IZ,2.2,2.2,12),I3+4.6],[sh_ell(26.5,IZ,2.4,2.4,12),I3+4.8]]);k.wall("sup",sh_ell(26.5,IZ,2.4,2.4,12),I3+4.8,I3+5.8);k.aa1(40,I3+.12,IZ-1.2,.6);k.aa1(40,I3+.12,IZ+1.2,-.6);k.searchlight(30.5,I3+2.42,IZ,0,.4);}
  gal(66,84,-1,4);gal(76,90,1,3);
  // parking spots for deck aircraft (aft), all clear of the lifts
  const spots=[];for(let r=0;r<4;r++)for(let c=0;c<3;c++){if(r===1&&c===1)continue;spots.push([-44-r*12.6+(c===1?5:0)-(r>1?8:0),(c-1)*8.6]);}
  return{len:L,beam:B,draught:8,height:47,hull:k,parts:P,flag:{at:[21.8,37.5,IZ],w:5},stripe:[96,120],deck:{y:FY,x0:-120,x1:118,hw:13.6,lifts:EL.map(e=>e[0]),spots},
    marks:n=>{const m=new sh_Kit(),ln=(x0,x1,z,w,c)=>m.face(c,[V3(x0,fy((x0+x1)/2)+.1,z-w/2),V3(x1,fy((x0+x1)/2)+.1,z-w/2),V3(x1,fy((x0+x1)/2)+.1,z+w/2),V3(x0,fy((x0+x1)/2)+.1,z+w/2)],V3(0,1,0)),c1=n==="uk"||n==="us"?"mark2":"mark";
      for(let x=-110;x<108;x+=7.5){if(EL.some(([c,a])=>x+4>c-a&&x<c+a))continue;ln(x,x+4,0,.5,c1);}for(const e of[1,-1]){ln(-112,60,e*12.2,.35,c1);for(const[c,a,z]of EL){ln(c-a-.6,c+a+.6,e*(z+.45),.3,c1);m.face(c1,[V3(c+e*(a+.3),FY+.1,-z-.6),V3(c+e*(a+.6),FY+.1,-z-.6),V3(c+e*(a+.6),FY+.1,z+.6),V3(c+e*(a+.3),FY+.1,z+.6)],V3(0,1,0));}}
      const disc=(x,r,c,y=.12)=>m.face(c,sh_ell(x,0,r,r,28).map(p=>V3(p[0],fy(x)+y,p[1])),V3(0,1,0));
      if(n==="jp"){disc(94,6.6,"mark");disc(94,5.4,"red",.14);for(let i=-5;i<=5;i++)m.face(i%2?"mark":"red",[V3(-122,fy(-122)+.12,i*2-1),V3(-114,fy(-114)+.12,i*2-1),V3(-114,fy(-114)+.12,i*2+1),V3(-122,fy(-122)+.12,i*2+1)],V3(0,1,0));}
      if(n==="de")for(const x of[96,-104]){disc(x,6.2,"mark");for(const[l,w]of[[9.6,2],[2,9.6]])m.face("black",[V3(x-l/2,fy(x)+.14,-w/2),V3(x+l/2,fy(x)+.14,-w/2),V3(x+l/2,fy(x)+.14,w/2),V3(x-l/2,fy(x)+.14,-w/2+w)],V3(0,1,0));}
      const glyph=(g,x,sz)=>{[...g].forEach((b,j)=>{if(b!=="1")return;const cx=x+(2-Math.floor(j/3))*sz*0+((j%3)-1)*0,r=Math.floor(j/3),c=j%3;const X=x+(2-r)*sz,Zc=(c-1)*sz;m.face("mark",[V3(X-sz/2,fy(X)+.12,Zc-sz/2),V3(X+sz/2,fy(X)+.12,Zc-sz/2),V3(X+sz/2,fy(X)+.12,Zc+sz/2),V3(X-sz/2,fy(X)+.12,Zc+sz/2)],V3(0,1,0));});};
      if(n==="us"){glyph("111101111001111",100,1.7);glyph("111101111001111",-108,1.7);}if(n==="uk"){glyph("111010010010010",100,1.8);}
      if(n==="su"){const x=96,r=6,S5=Array.from({length:10},(_,i)=>{const a=i/10*TAU,q=i%2?r*.39:r;return V3(x+Math.cos(a)*q,fy(x)+.13,Math.sin(a)*q);});for(let i=0;i<10;i++)m.face("red",[V3(x,fy(x)+.14,0),S5[i],S5[(i+1)%10]],V3(0,1,0));}
      return m;},
    // deck aircraft: the game's own fighter models, parked aft. o.planes = how many (up to 11), o.planeScale to match the game's aircraft size
    setup:(G,n,o)=>{const N=Math.min(o.planes||0,spots.length);if(!N||typeof model!=="function"||typeof KIT==="undefined")return;const m=model(n,KIT[n].f[1]);m.h.computeBoundingBox();const bb=m.h.boundingBox,sc=o.planeScale||11.4/(bb.max.z-bb.min.z),A=new THREE.Group();A.name="aircraft";for(let i=0;i<N;i++){const p=new THREE.Mesh(m.h,m.mh);p.castShadow=p.receiveShadow=true;p.scale.setScalar(sc);p.position.set(spots[i][0],FY-bb.min.y*sc+.05,spots[i][1]);p.rotation.z=.12*0;A.add(p);}G.userData.body.add(A);G.userData.aircraft=A;}};};
// ---------- LANDING CRAFT ----------
// Ramped landing craft for 12 men or one vehicle: blend of LCVP, LCM(3) and Daihatsu. Open well deck, bow ramp as its own part hinged at the sill, engine and steering aft.
sh_BLD.landing=(V={})=>{ /* landing: V = a nation's own fittings (landingcraft.js) */const k=new sh_Kit(),P=[],X=[-7.1,-6.8,-6,-3,0,3,4.5,5.4,6,6.55],G=[1.95,2.1,2.15,2.15,2.15,2.15,2.12,2.04,1.95,1.86],C=[1.5,1.78,1.9,1.9,1.9,1.9,1.86,1.77,1.68,1.6],Yb=[-.3,-.62,-.74,-.74,-.7,-.56,-.4,-.24,-.02,.28],Yg=[1.75,1.75,1.75,1.75,1.75,1.75,1.82,2.06,2.36,2.62],WZ=1.55,FL=.38,XB=-2.6,n=X.length;
  const ip=(A,x)=>{for(let i=0;i<n-1;i++)if(x<=X[i+1])return sh_lerp(A[i],A[i+1],Math.max(0,(x-X[i])/(X[i+1]-X[i])));return A[n-1];},gy=x=>ip(Yg,x),gz=x=>ip(G,x);
  const ring=i=>{const yc=Yb[i]+.22,yg=Yg[i],zat=y=>sh_lerp(C[i],G[i],Math.max(0,(y-yc)/(yg-yc))),y1=Math.max(yc,0),y2=Math.max(yc,.24);return[V3(X[i],Yb[i],0),V3(X[i],yc,C[i]),V3(X[i],y1,zat(y1)),V3(X[i],y2,zat(y2)),V3(X[i],yg,G[i])];},R=X.map((_,i)=>ring(i)),keys=["anti","anti","boot","hullA"];
  for(let i=0;i<n-1;i++)for(const e of[1,-1]){const m=p=>V3(p.x,p.y,p.z*e);for(let j=0;j<4;j++)k.face(keys[j],[m(R[i][j]),m(R[i+1][j]),m(R[i+1][j+1]),m(R[i][j+1])],V3(0,j?0:-1,j?e:0));}
  for(const[r,h]of[[R[0],-1],[R[n-1],1]])for(let j=0;j<4;j++)k.face(keys[j],[r[j],V3(r[j].x,r[j].y,-r[j].z),V3(r[j+1].x,r[j+1].y,-r[j+1].z),r[j+1]],V3(h,0,0));
  // after deck, side decks, well
  k.face("deckP",[V3(X[0],1.75,-G[0]),V3(X[1],1.75,-G[1]),V3(X[2],1.75,-G[2]),V3(XB,1.75,-2.15),V3(XB,1.75,2.15),V3(X[2],1.75,G[2]),V3(X[1],1.75,G[1]),V3(X[0],1.75,G[0])],V3(0,1,0));
  const xs=[XB,0,3,4.5,5.4,6,6.55];for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1];for(const e of[1,-1]){k.face("deckP",[V3(a,gy(a),WZ*e),V3(b,gy(b),WZ*e),V3(b,gy(b),gz(b)*e),V3(a,gy(a),gz(a)*e)],V3(0,1,0));k.face("sup",[V3(a,FL,WZ*e),V3(b,FL,WZ*e),V3(b,gy(b),WZ*e),V3(a,gy(a),WZ*e)],V3(0,0,-e));}}
  k.face("deckP",[V3(XB,FL,-WZ),V3(6.55,FL,-WZ),V3(6.55,FL,WZ),V3(XB,FL,WZ)],V3(0,1,0));k.face("sup",[V3(XB,FL,-WZ),V3(XB,FL,WZ),V3(XB,1.75,WZ),V3(XB,1.75,-WZ)],V3(1,0,0));
  for(const e of[1,-1])k.face("hullA",[V3(6.55,.28,WZ*e),V3(6.55,.28,1.6*e),V3(6.55,2.62,1.86*e),V3(6.55,2.62,WZ*e)],V3(1,0,0));k.face("hullA",[V3(6.55,.26,-WZ),V3(6.55,.26,WZ),V3(6.55,FL,WZ),V3(6.55,FL,-WZ)],V3(1,0,0));
  if(!sh_LOD){// frames in the well, treadways, tie rings, side ribs and rubbing strake outside
    for(let x=XB+.7;x<6.2;x+=.78)for(const e of[1,-1])k.box("sup",.07,gy(x)-FL-.05,.1,x,(gy(x)+FL)/2,(WZ-.05)*e);for(const e of[1,-1]){k.box("sup",8.6,.08,.12,1.7,1.2,(WZ-.06)*e);k.box("metal",8.4,.035,.72,1.75,FL+.018,.86*e);for(let x=XB+.5;x<6.3;x+=.36)k.box("metal",.05,.03,.72,x,FL+.05,.86*e);for(const x of[-1.6,1,3.6])k.turn("metal",[x,FL+.02,(WZ-.2)*e],"y",[[0,.09],[.03,.09],[.03,.05]],6);}
    for(let i=0;i<17;i++){const x=-6.4+i*.76,z=gz(x);for(const e of[1,-1]){k.box("hullA",.08,gy(x)-.5,.07,x,(gy(x)+.42)/2,(z-.12+.035)*e-0*e,0,0,e*.09);k.bolts([x+.38,gy(x)-.12,(gz(x+.38)-.005)*e],[x+.38,gy(x)-.12,(gz(x+.38)-.005)*e],1,.022,[0,0,e],"hullA");k.bolts([x+.38,.62,(gz(x+.38)-.085)*e],[x+.38,.62,(gz(x+.38)-.085)*e],1,.022,[0,0,e],"hullA");}}
    for(const e of[1,-1]){for(let i=0;i<6;i++){const a=-6.6+i*2.15,b=a+2.15;k.bar("wood",[a,1.42,(gz(a)+.02)*e],[b,1.42+(gy(b)-gy(a))*.7,(gz(b)+.02)*e],.075,.075,5);}for(const x of[-4.6,-.8,2.9]){k.turn("rope",[x,.95,(gz(x)+.12)*e],"y",[[-.42,.05],[-.38,.15],[.38,.15],[.42,.05]],7);k.rod("rope",[x,1.37,(gz(x)+.12)*e],[x,1.76,(gz(x)-.1)*e],.022);}
      for(const x of[-6.3,-3.2,1.5,5])k.at([x,gy(x)+.02,(gz(x)-.28)*e],()=>{k.box("metal",.36,.04,.12,0,.02,0);k.bar("metal",[-.2,.13,0],[.2,.13,0],.035,.035,5);k.bar("metal",[-.09,0,0],[-.09,.13,0],.03,.03,5);k.bar("metal",[.09,0,0],[.09,.13,0],.03,.03,5);});
      k.bar("metal",[6.3,gy(6.3),1.72*e],[6.3,gy(6.3)+.5,1.72*e],.05,.05,6);k.turn("metal",[6.3,gy(6.3)+.5,1.72*e],"z",[[-.05,0],[-.05,.14],[.05,.14],[.05,0]],8);k.rod("steel",[6.3,gy(6.3)+.5,1.72*e],[5.2,gy(5.2)+.12,1.8*e],.014);k.box("metal",.4,.3,.3,5.1,gy(5.1)+.16,1.8*e);}
    // bulkhead door, ladder, engine room hatch with louvres, exhausts
    k.cham("sup",.06,1.05,.7,XB+.03,FL+.62,.5,.03);for(let i=1;i<4;i++)k.rod("steel",[XB+.07,FL+i*.33,-.75],[XB+.07,FL+i*.33,-.35],.02);
    k.cham("sup",2.3,.3,2.1,-4.55,1.9,.55,.05);k.cham("sup",1,.06,.9,-4.1,2.07,.55,.02);k.cham("sup",1,.06,.9,-5.1,2.07,.55,.02);for(let i=0;i<6;i++)k.box("dark",.05,.16,1.6,-5.4+i*.34,1.9,1.61*0+.55+1.06*0,0,0,0);
    for(const e of[1,-1]){k.pipe("rust",[[-6.9,1.2,1.2*e],[-7.22,1.2,1.2*e]],.07,6);k.bar("metal",[-6.9,1.75,.75*e],[-6.9,2.2,.75*e],.06,.06,6);}k.bar("metal",[-6.9,2.2,-.75],[-6.9,2.2,.75],.05,.05,6);k.bar("metal",[-6.75,1.75,0],[-6.75,2.35,0],.09,.07,7);
    // armoured steering shelter to port with wheel, vision slits; life ring, fuel cans
    if(!V.noShelter)k.at([-3.25,1.75,-1.15],()=>{const o=sh_rr(-.55,.6,.62,0,0),W=1.45;k.wall("sup",o,0,W,{th:.05,skip:i=>i===2});if(V.roof)k.loft("sup",[[o,W],[sh_off(o,.04),W+.04]]);for(const z of[-.3,.3])k.box("black",.02,.08,.32,.61,W-.3,z);k.box("black",.3,.08,.02,.1,W-.3,-.63);k.box("black",.3,.08,.02,.1,W-.3,.63);k.at([.3,.95,0],()=>{k.turn("metal",[0,0,0],"x",[[-.02,.24],[.02,.26],[.02,.2],[-.02,.2]],10);for(let i=0;i<3;i++)k.rod("metal",[0,0,0],[0,Math.cos(i*2.09)*.22,Math.sin(i*2.09)*.22],.015);k.rod("metal",[0,0,0],[.2,-.2,0],.03);},0,.35);k.box("sup",.3,.6,.4,.42,.3,0);
      k.turn("white",[-.2,.9,.67],"z",[[0,.3],[.07,.3],[.07,.19],[0,.19]],10);});
    k.jerry(-2.95,1.77,1.6,1.57);k.jerry(-2.95,1.77,1.25,1.57);k.box("wood",.9,.4,.6,-3.2,1.95,.2);
    // skeg, rudder, propeller under the stern
    k.slab("anti",[[-3.5,-.72],[-6.3,-.6],[-6.3,-.95],[-4,-.95]],.08);k.box("metal",.5,.7,.05,-6.75,-.6,0);k.turn("brass",[-6.38,-.72,0],"x",[[0,.3],[.06,.28],[.06,0]],6);}
  if(!sh_LOD)k.rod("steel",[-6.9,1.75,0],[-6.9,3.8,0],.03);
  if(!sh_LOD){// more fittings: cowl vents, samson post, coiled hawser, stern fenders, boat hook, anchor, coaming, extinguisher, ammunition boxes, searchlight, lifting eyes
    for(const e of[1,-1]){k.pipe("sup",[[-3.3,1.75,1.75*e],[-3.3,2.5,1.75*e],[-3.05,2.62,1.75*e]],.11,7);k.turn("black",[-3.0,2.62,1.75*e],"x",[[0,.13],[-.05,.1],[-.05,0]],7);
      k.turn("tyre",[-7.16,1.05,1.05*e],"x",[[-.12,.16],[-.14,.26],[-.1,.36],[0,.4],[.1,.36],[.14,.26],[.12,.16]],10);k.rod("rope",[-7.1,1.4,1.05*e],[-7.0,1.78,1.05*e],.02);
      k.bar("wood",[-1.8,gy(0)+.07,(WZ+.22)*e],[2.6,gy(2.6)+.07,(WZ+.22)*e],.025,.025,5);k.box("sup",8.9,.1,.05,1.85,1.8,(WZ+.02)*e);
      for(const x of[-6.5,5.6])k.turn("metal",[x,gy(x)+.02,(gz(x)-.14)*e],"z",[[-.02,.1],[0,.12],[.02,.1],[.02,.05],[-.02,.05]],7);
      k.cham("green",.5,.26,.3,-2.25,FL+.14,(WZ-.3)*e,.02);k.cham("green",.5,.26,.3,-2.25,FL+.4,(WZ-.3)*e,.02);}
    k.turn("metal",[-6.3,1.75,0],"y",[[0,.2],[.04,.2],[.06,.1],[.5,.1],[.52,.15],[.6,.15],[.6,0]],8);k.bar("metal",[-6.3,2.15,-.22],[-6.3,2.15,.22],.035,.035,5);
    k.turn("rope",[-5.2,1.77,-1.2*0-.3],"y",[[0,.42],[.07,.48],[.14,.42],[.14,.2],[.07,.16],[0,.2]],12);
    k.at([-5.6,1.8,-.3*0+.2*0-1.95*0],()=>{},0);k.turn("red",[XB+.12,FL+.95,1.2],"y",[[-.25,.07],[.2,.07],[.25,.03]],6);
    k.at([-6.35,1.78,.55],()=>{k.bar("metal",[-.3,.05,0],[.45,.05,0],.03,.03,5);k.box("metal",.06,.05,.6,-.3,.05,0);k.box("metal",.3,.04,.1,.4,.05,.14,0,.6);k.box("metal",.3,.04,.1,.4,.05,-.14,0,-.6);},.5);
    if(!V.noShelter)k.searchlight(-2.72,3.24,-1.7,0,.17);
    for(let x=XB+.4;x<6;x+=.78*2)for(const e of[1,-1])k.turn("metal",[x,FL+.9,(WZ-.11)*e],"z",[[-.02,.05],[0,.07],[.02,.05]],6);}
  // machine gun tubs aft
  if(!V.noTubs)for(const e of[1,-1]){k.tub(-5.75,1.75,1.3*e,.58,.78,{n:14,th:.04,fl:.02});if(!sh_LOD){k.turn("sup",[-5.75,2.53,1.3*e],"y",[[0,.6],[.04,.62],[.08,.6]],14);k.turn("metal",[-5.75,1.77,1.3*e],"y",[[0,.1],[.75,.07]],6);}if(!sh_LOD)k.mg(-5.75,2.75,1.3*e,{pin:1,ry:e>0?-.5:.5,rz:.25,l:.7});}
  // ramp: hinge at the origin, lying forward along +x when lowered; top face is the tread side
  const r=new sh_Kit(),RL=2.72,RW=3.06;r.loft("hullA",[[rect(0,RL,RW/2),-.1],[rect(0,RL,RW/2),-.004]]);r.face("deckP",[V3(0,0,-RW/2),V3(RL,0,-RW/2),V3(RL,0,RW/2),V3(0,0,RW/2)],V3(0,1,0));
  if(!sh_LOD){for(let x=.25;x<RL-.1;x+=.3)r.box("metal",.05,.035,RW-.3,x,.018,0);for(const z of[-1.3,-.65,0,.65,1.3])r.box("hullA",RL-.1,.12,.08,RL/2,-.16,z);for(const x of[.1,RL*.5,RL-.08])r.box("hullA",.1,.14,RW,x,-.16,0);r.box("hullA",.08,.2,RW,RL-.04,.06,0);for(const z of[-1.1,0,1.1])r.turn("metal",[0,-.05,z],"z",[[-.3,0],[-.3,.09],[.3,.09],[.3,0]],7);for(const e of[1,-1]){r.box("metal",.16,.16,.08,RL-.25,.1,e*(RW/2-.08));r.turn("metal",[RL-.25,.2,e*(RW/2-.08)],"z",[[-.03,.05],[0,.09],[.03,.05]],6);r.bolts([.2,-.105,e*1.45],[RL-.2,-.105,e*1.45],7,.022,[0,-1,0],"hullA");}r.bolts([RL-.04,-.105,-1.2],[RL-.04,-.105,1.2],7,.022,[0,-1,0],"hullA");r.box("black",.02,.1,.5,RL*.72,-.105,0,0,0,0);}
  P.push({name:"ramp",type:"ramp",key:"ramp",k:r,at:[6.5,FL+.02,0],closed:1.2,open:-.17,rz:1.2});
  if(V.fit)V.fit(k,{gy,gz,WZ,FL,XB});
  const spots=[];for(let i=0;i<12;i++)spots.push([4.9-(i/3|0)*1.75,((i%3)-1)*.95]);
  return{len:14.6,beam:4.3,draught:.9,height:3.3,cox:V.cox,hull:k,parts:P,flag:{at:[-6.9,3.75,0],w:1.15},deck:{y:FL,x0:XB+.2,x1:6.3,hw:1.5,spots,vehicle:[1.9,0]},
    marks:n=>{const m=new sh_Kit();const D={us:"111001111100111",uk:"111001111001111",su:"101101111001001",de:"111100111001111",jp:"111100111101111",it:"111001010010010"}[n]||"010110010010111";for(const e of[1,-1])[...D].forEach((b,j)=>{if(b!=="1")return;const r=Math.floor(j/3),c=j%3,x=4.9+(c-1)*.17*e,y=1.45-r*.17,z=(gz(x)+.012)*e;m.face("mark",[V3(x-.085,y-.085,z),V3(x+.085,y-.085,z),V3(x+.085,y+.085,z),V3(x-.085,y+.085,z)],V3(0,0,e));});return m;}};};
