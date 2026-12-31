// Naval aircraft: a dive bomber and a torpedo bomber for each nation, built with the same parts as the land aircraft in models_world.js.
// Each is drawn from its real type (see NV.air in navaldata.js and out/numbers.md). Frame: x forward, y up, z right, metres.
// MD[name](st) like every other model. Everything in this file starts with nva_.
// US  SBD Dauntless / TBF Avenger.   UK  Blackburn Skua / Fairey Swordfish.   Japan  Aichi D3A / Nakajima B5N.
// Germany  Ju 87 C (the carrier Stuka built for Graf Zeppelin) / Fieseler Fi 167 (built for the same ship).
// Italy  Ju 87 "Picchiatello" (the Stuka in Italian service, land based) / Reggiane Re.2001 G (torpedo fighter tested for the carrier Aquila).
// USSR had no carrier aircraft: Sukhoi Su-2 (land light bomber) / Ilyushin Il-4T (the navy's land torpedo bomber).
// fixed undercarriage leg with spat and wheel. (x,y,z) top of the leg, l length, sp 1 = streamlined spat, 0 = bare wheel
function nva_gear(k,c,x,y,z,l,sp=1,r=.38){const s=Math.sign(z)||1;k.limb(c,V3(x,y,z),V3(x+.05,y-l+r,z),sp?.17:.07,sp?.13:.06,6);if(sp){k.spin(c,[[x-.95,y-l+r+.08,.03,.03],[x-.45,y-l+r+.03,.3,.2],[x+.1,y-l+r,.4,.25],[x+.5,y-l+r,.3,.2],[x+.72,y-l+r,.05,.05]],8);k.limb("rubber",V3(x+.1,y-l+r-.12,z-.1*s),V3(x+.1,y-l+r-.12,z+.1*s),r*.82,r*.82,10);}
  else{k.limb("rubber",V3(x+.05,y-l+r,z-.09),V3(x+.05,y-l+r,z+.09),r,r,10);k.limb("metal",V3(x+.05,y-l+r,z-.11),V3(x+.05,y-l+r,z+.11),r*.4,r*.4,6);}}
function nva_legs(k,c,x,y,z,l,sp,r){const o=k.m.clone();for(const s of[1,-1]){k.m=o.clone().multiply(new THREE.Matrix4().setPosition(0,0,z*s));nva_gear(k,c,x,y,0,l,sp,r);}k.m=o;}
// aerial torpedo slung under the belly: nose at x, l long
function nva_torp(k,x,y,l=5.2,r=.23,z=0){const o=k.m.clone();k.m=o.clone().multiply(new THREE.Matrix4().setPosition(0,y,z));k.spin("#7b7f80",[[x-l,0,.05,.05],[x-l+.5,0,r*.6,r*.6],[x-l+1.4,0,r,r],[x-.55,0,r,r],[x-.15,0,r*.72,r*.72],[x,0,.04,.04]],8);k.spin("#3a3b38",[[x-.9,0,r+.012,r+.012],[x-.55,0,r+.012,r+.012]],8);
  k.box("#55585a",.5,.03,r*3.2,x-l+.3,0,0);k.box("#55585a",.5,r*3.2,.03,x-l+.3,0,0);k.box("#6a5a3c",.7,.5,.03,x-l-.25,0,0);k.box("#6a5a3c",.7,.03,.6,x-l-.25,0,0);for(const e of[-.3,.25])k.box("dark",.08,.2,.12,x-l*.5+e*l,r+.08,0);k.m=o;}
// bomb with tail fins, nose at x
function nva_bomb(k,x,y,z=0,l=2,r=.25,c="#4a4d42"){const o=k.m.clone();k.m=o.clone().multiply(new THREE.Matrix4().setPosition(0,y,z));k.spin(c,[[x-l,0,.04,.04],[x-l*.62,0,r*.75,r*.75],[x-l*.3,0,r,r],[x-l*.1,0,r*.8,r*.8],[x,0,.03,.03]],8);k.box("#3a3c35",l*.28,.025,r*2.3,x-l*.86,0,0);k.box("#3a3c35",l*.28,r*2.3,.025,x-l*.86,0,0);k.m=o;}
// face of a radial engine inside its cowling, and the cowl flaps ring behind
function nva_radial(k,S,cc){const e=S.f[S.f.length-1],x=e[0];k.limb("#22231f",V3(x-.05,e[1],0),V3(x+.04,e[1],0),e[2]*.86,e[2]*.86,14);k.limb("#6c6e68",V3(x,e[1],0),V3(x+.12,e[1],0),e[2]*.34,e[2]*.3,8);for(let i=0;i<7;i++){const a=i/7*TAU;k.box("#4c4d48",.07,e[2]*.5,.11,x+.03,e[1]+Math.cos(a)*e[2]*.56,Math.sin(a)*e[2]*.56,0,0,a);}}
// flexible rear gun on its ring at the back of the canopy
function nva_reargun(k,x,y,tw=0){for(const z of tw?[-.07,.07]:[0]){k.limb("dark",V3(x,y,z),V3(x-1.05,y+.3,z),.035,.025,5);}k.box("dark",.24,.14,.2,x+.02,y-.02,0);}
// arrester hook under the tail
const nva_hook=(k,x,y)=>{k.limb("metal",V3(x,y,0),V3(x-1.25,y-.12,0),.035,.03,4);k.box("metal",.16,.1,.07,x-1.3,y-.17,0);};
// second (upper or lower) wing of a biplane with its struts and wires. W2 stations like wings; zs strut positions
function nva_biplane(k,c,S,W2,zs,th=.22){w_wings(k,c,W2,th);both(s=>{for(const z of zs){const a=w_skin(S.w,.3,z),b=w_skin(W2,th,z);for(const u of[.18,.7]){const lo=V3(a.f-(a.f-a.b)*u,Math.min(a.y,b.y)+.03,z*s),hi=V3(b.f-(b.f-b.b)*u,Math.max(a.y,b.y)-.03,z*s);k.limb(c,lo,hi,.055,.05,5);}}
    const z0=zs[0],z1=zs[zs.length-1],a0=w_skin(S.w,.3,z0),b1=w_skin(W2,th,z1),a1=w_skin(S.w,.3,z1),b0=w_skin(W2,th,z0);k.limb("#2c2d2a",V3((a0.f+a0.b)/2,a0.y,z0*s),V3((b1.f+b1.b)/2,b1.y,z1*s),.014,.014,3);k.limb("#2c2d2a",V3((b0.f+b0.b)/2,b0.y,z0*s),V3((a1.f+a1.b)/2,a1.y,z1*s),.014,.014,3);});}
// coloured band round the rear fuselage
const nva_band=(k,S,x0,x1,c)=>k.spin(c,[x0,x1].map(x=>{const q=w_prof(S.f,x);return[x,q[0],q[1]+.022,q[2]+.022];}),14);
// lighter underside: a shell just under the lower half of the fuselage and a skin under the wings
function nva_belly(k,S,c,x0,x1){const n=7;for(let i=0;i<n;i++){const xa=x0+(x1-x0)*i/n,xb=x0+(x1-x0)*(i+1)/n,A=w_prof(S.f,xa),B=w_prof(S.f,xb);k.c=V3((xa+xb)/2,(A[0]+B[0])/2,0);for(let j=0;j<6;j++){const a=Math.PI+.25+j/6*(Math.PI-.5),b=Math.PI+.25+(j+1)/6*(Math.PI-.5),P=(x,q,t)=>V3(x,q[0]+Math.sin(t)*(q[1]+.02),Math.cos(t)*(q[2]+.02));k.quad(c,P(xa,A,a),P(xa,A,b),P(xb,B,b),P(xb,B,a));}k.c=null;}
  both(s=>{for(let i=0;i<S.w.length-1;i++){const a=S.w[i],b=S.w[i+1];k.c=V3((a[1]+a[2])/2,a[3]+2,a[0]*s);const T=q=>.3*(1-.65*q[0]/S.w[S.w.length-1][0])/2+.012,P=(q,u)=>V3(q[1]+(q[2]-q[1])*u,q[3]-T(q)*(u<.3?u/.3:(1-u)/.7)-.004,q[0]*s);for(const[u,v]of[[.02,.3],[.3,.98]])k.quad(c,P(a,u),P(a,v),P(b,v),P(b,u));k.c=null;}});}
// slotted dive brakes / flaps hung behind and below the trailing edge (Ju 87 "double wing"), or split perforated flaps (SBD)
function nva_brakes(k,S,z0,z1,c,drop=.12,w=.42){both(s=>{const a=w_skin(S.w,.3,z0),b=w_skin(S.w,.3,z1);k.wing(c,[a.b+.02,a.b-w,a.y-drop,z0*s],[b.b+.02,b.b-w*.8,b.y-drop,z1*s],.05,.04);for(const z of[z0+.15,(z0+z1)/2,z1-.15]){const q=w_skin(S.w,.3,z);k.limb(c,V3(q.b+.3,q.y-.03,z*s),V3(q.b-.1,q.y-drop,z*s),.025,.025,4);}});}
function nva_holes(k,S,z0,z1){both(s=>{for(let i=0;i<9;i++){const z=z0+(z1-z0)*(i+.5)/9,q=w_skin(S.w,.3,z);for(const u of[.14,.3])w_patch(k,"#1f211e",S.w,.3,q.b+u,z,.09,.1,s);}});}

// ---------- United States ----------
// Douglas SBD Dauntless: 10.1 m long, 12.7 m span. Radial engine, long greenhouse, perforated split dive flaps, bomb on a swinging crutch.
MD.sbd=st=>w_fighter(st,{c:"#51626f",tc:"#51626f",sc:"#3b3d3a",noseC:"#47545e",sp:.16,f:[[-5.2,.42,.08,.05],[-3.7,.25,.4,.27],[-1.8,.05,.66,.46],[.3,0,.76,.6],[2.3,0,.76,.7],[3.6,0,.73,.73],[4.2,0,.7,.7]],
  w:[[.3,2.25,-.85,-.42],[1.6,2.2,-.8,-.4],[4.2,1.5,-.35,-.05],[5.9,.85,.05,.2],[6.3,.45,.18,.25]],fin:[-3.4,-5.0,.5,-4.45,-5.3,1.95],stab:[[.1,-3.6,-5.05,.45],[1.7,-4.0,-5.0,.47],[2.3,-4.35,-4.85,.48]],
  can:[[-2.6,.5,.05,.05],[-1.9,.78,.4,.33],[-.9,.86,.44,.36],[.1,.9,.45,.37],[1.0,.88,.43,.36],[1.9,.72,.3,.3],[2.4,.55,.05,.05]],pr:1.6,pb:3,mk:[0,0,4.3,.62,-2.5,0,0,.4],gun:.12,
  x:(k,S)=>{nva_radial(k,S);nva_belly(k,S,"#a9afb0",-4.8,3.4);nva_holes(k,S,.5,3.4);nva_bomb(k,1.9,-.98,0,2.4,.3,"#4d5040");both(s=>{k.limb("metal",V3(.9,-.6,.25*s),V3(1.5,-.95,.2*s),.03,.03,4);nva_bomb(k,.9,-.52,3.1*s,1.1,.14);});nva_reargun(k,-1.9,.95,1);nva_hook(k,-4.2,.05);}});
// Grumman TBF Avenger: 12.5 m long, 16.5 m span. Deep belly with the torpedo bay, long canopy ending in a ball turret, gun step under the tail.
MD.tbf=st=>w_fighter(st,{c:"#4b5c69",tc:"#4b5c69",sc:"#3b3d3a",noseC:"#44515b",sp:.17,f:[[-6.5,.75,.1,.06],[-5,.45,.4,.26],[-3.4,.02,.78,.5],[-1.5,-.22,1.06,.72],[1,-.25,1.12,.8],[3.4,-.1,.92,.82],[4.9,0,.8,.8],[5.6,0,.76,.76]],
  w:[[.4,2.9,-1.0,-.55],[2.3,2.8,-.95,-.5],[5.2,1.9,-.55,-.2],[7.6,1.05,-.2,.05],[8.2,.5,-.02,.1]],fin:[-4.2,-6.3,.8,-5.5,-6.75,2.7],stab:[[.1,-4.6,-6.4,.75],[2.3,-5.1,-6.35,.78],[3.0,-5.6,-6.15,.8]],
  can:[[-3.0,.6,.05,.05],[-2.2,.95,.5,.4],[-.8,1.05,.5,.4],[.6,1.08,.5,.4],[2.0,1.05,.48,.4],[3.0,.9,.36,.34],[3.6,.7,.05,.05]],pr:2,pb:3,mk:[0,0,5.4,.75,-3.6,0,0,.46],gun:2.6,
  x:(k,S)=>{nva_radial(k,S);nva_belly(k,S,"#a9afb0",-6,4.6);k.ball("#5d7078",.5,-2.7,1.02,0,1,.92,.95,false,10);k.limb("dark",V3(-3,1.12,0),V3(-3.85,1.3,0),.04,.03,5);k.box("#33373a",3.6,.03,.03,.9,-1.34,0);k.box("#33373a",.03,.03,.9,-.9,-1.2,0);k.box("#5d7078",.5,.3,.5,-3.3,-.52,0,-.5);k.limb("dark",V3(-3.5,-.6,0),V3(-4.2,-.85,0),.03,.025,4);nva_hook(k,-5.3,.25);}});

// ---------- Britain ----------
// Blackburn Skua: 10.85 m long, 14.07 m span. Radial engine in a long cowl, very long greenhouse, upturned wing tips, the fin set well forward.
MD.skua=st=>w_fighter(st,{c:"#55604f",tc:"#55604f",sc:"#2d2f2c",noseC:"#3b3f39",sp:.16,f:[[-5.7,.4,.08,.05],[-4.2,.22,.4,.28],[-2.2,.02,.66,.48],[.2,0,.74,.58],[2.5,0,.7,.64],[4.0,0,.62,.62],[4.7,0,.58,.58]],
  w:[[.3,2.0,-1.0,-.45],[2.4,1.85,-.95,-.4],[5.4,1.25,-.5,-.25],[6.6,.8,-.2,-.02],[7.0,.4,0,.18]],fin:[-2.9,-4.6,.5,-3.9,-4.75,1.85],stab:[[.1,-3.9,-5.4,.48],[1.9,-4.3,-5.35,.5],[2.5,-4.7,-5.2,.5]],
  can:[[-2.9,.5,.05,.05],[-2.2,.76,.38,.32],[-1.2,.84,.42,.35],[-.1,.88,.43,.36],[.9,.88,.43,.36],[1.8,.74,.3,.3],[2.3,.55,.05,.05]],pr:1.65,pb:3,mk:[0,0,4.6,.7,-3.0,0,0,.42],gun:1.7,
  x:(k,S)=>{nva_radial(k,S);nva_belly(k,S,"#b9bdb4",-5.3,3.8);for(const[x,z,l,w,s]of[[.4,1.6,1.6,1.4,1],[.2,3.6,1.5,1.6,-1],[.5,5.2,1.1,1.2,1],[.3,2.2,1.4,1.2,-1],[.6,5.6,.9,1,-1]])w_patch(k,"#4b5560",S.w,.3,x,z,l,w,s);nva_bomb(k,1.5,-.86,0,2.1,.27);nva_reargun(k,-2.2,.9);nva_hook(k,-4.4,.1);}});
// Fairey Swordfish: 10.9 m long, 13.9 m span. Fabric biplane, open cockpits, fixed undercarriage, the torpedo between the legs.
MD.swordfish=st=>w_fighter(st,{c:"#5b6252",tc:"#5b6252",sc:"#3a3b37",noseC:"#44463f",sp:.14,f:[[-5.7,.45,.08,.05],[-4.3,.3,.36,.27],[-2.3,.1,.58,.44],[-.2,.05,.68,.52],[2.3,.05,.68,.56],[3.5,.05,.62,.62],[4.0,.05,.6,.6]],
  w:[[.35,1.75,-.15,-.5],[3.0,1.7,-.15,-.42],[5.6,1.45,-.25,-.34],[6.15,1.0,-.1,-.33]],fin:[-4.1,-5.6,.5,-4.9,-5.9,1.75],stab:[[.1,-4.4,-5.7,.55],[1.7,-4.6,-5.65,.56],[2.1,-4.95,-5.5,.56]],
  can:[[-.3,.6,.04,.04],[.1,.72,.2,.2],[.5,.8,.3,.3],[.62,.6,.04,.04]],pr:1.75,pb:3,mk:[0,0,4.4,.6,-3.1,0,0,.38],gun:.12,
  x:(k,S)=>{nva_radial(k,S);const U=[[0,2.55,.55,1.55],[.6,2.5,.4,1.56],[3.4,2.2,.3,1.68],[6.3,1.85,.25,1.8],[6.9,1.4,.45,1.82]];nva_biplane(k,"#5b6252",S,U,[1.2,4.9],.2);w_wingMarks(k,"uk",U,.2,4.9,.62);
    both(s=>{k.limb("#5b6252",V3(2.3,.6,.42*s),V3(2.15,1.5,.55*s),.05,.05,5);k.limb("#5b6252",V3(1.0,.6,.42*s),V3(.9,1.5,.55*s),.05,.05,5);k.limb("#5b6252",V3(1.5,-.45,.55*s),V3(1.2,-1.75,1.25*s),.07,.06,5);k.limb("#5b6252",V3(.2,-.4,.5*s),V3(1.15,-1.75,1.25*s),.05,.05,5);k.limb("rubber",V3(1.2,-1.8,1.25*s-.09),V3(1.2,-1.8,1.25*s+.09),.4,.4,10);k.limb("metal",V3(1.2,-1.8,1.25*s-.11),V3(1.2,-1.8,1.25*s+.11),.16,.16,6);});
    nva_belly(k,S,"#b9bdb4",-5.3,3.2);for(const x of[-.9,-2.0]){k.box("#22231f",.75,.05,.62,x,.6,0);k.ball("#6a4a32",.17,x-.1,.82,0,1,1,1,false,6);k.box("#6b7055",.42,.3,.4,x-.12,.52,0);}nva_reargun(k,-2.5,.75);nva_torp(k,2.9,-1.0,5.2,.23);k.limb("#5b6252",V3(-5.2,.3,0),V3(-5.4,-.2,0),.04,.04,4);nva_hook(k,-4.4,.2);}});

// ---------- Japan ----------
// Aichi D3A: 10.2 m long, 14.4 m span. Radial engine, elliptical wing, fixed spatted undercarriage, dive brakes under the wing, long fin fillet.
MD.d3a=st=>w_fighter(st,{c:"#3f5038",tc:"#3f5038",sc:"#7a3a25",noseC:"#1d2226",sp:.2,f:[[-5.0,.4,.07,.05],[-3.6,.22,.38,.27],[-1.7,.03,.62,.46],[.4,0,.7,.58],[2.6,0,.7,.68],[3.9,0,.66,.66],[4.4,0,.62,.62]],
  w:[[.3,2.1,-1.0,-.4],[2.2,2.0,-1.0,-.34],[4.6,1.6,-.75,-.2],[6.3,1.0,-.35,-.06],[7.1,.4,-.02,0]],fin:[-2.6,-4.75,.42,-4.3,-5.1,1.9],stab:[[.1,-3.5,-4.9,.42],[1.8,-3.85,-4.85,.44],[2.4,-4.3,-4.7,.45]],
  can:[[-2.5,.5,.05,.05],[-1.8,.76,.38,.32],[-.8,.84,.42,.35],[.2,.88,.43,.36],[1.2,.86,.42,.36],[2.0,.72,.3,.3],[2.5,.55,.05,.05]],pr:1.55,pb:3,mk:[0,0,4.7,.75,-2.6,0,0,.44],gun:.12,
  x:(k,S)=>{nva_radial(k,S);nva_belly(k,S,"#a9ad9c",-4.6,3.6);nva_legs(k,"#3f5038",1.0,-.4,2.1,1.25,1,.36);both(s=>{const q=w_skin(S.w,.3,2.9);k.box("#2d382a",.14,.05,1.3,q.f-.9,q.y-.2,2.9*s);k.limb("#2d382a",V3(q.f-.9,q.y-.05,2.5*s),V3(q.f-.9,q.y-.2,2.5*s),.02,.02,3);k.limb("#2d382a",V3(q.f-.9,q.y-.05,3.3*s),V3(q.f-.9,q.y-.2,3.3*s),.02,.02,3);});nva_bomb(k,1.7,-.92,0,2,.26,"#55584a");nva_reargun(k,-1.9,.9);nva_band(k,S,-2.95,-2.7,"#d9d5c6");nva_hook(k,-4.0,.1);k.spin("#b8962c",[[4.36,0,.63,.63],[4.42,0,.6,.6]],12);}});
// Nakajima B5N: 10.3 m long, 15.5 m span. Slim radial-engined monoplane, three-seat greenhouse, torpedo slung off-centre under the belly.
MD.b5n=st=>w_fighter(st,{c:"#42523b",tc:"#42523b",sc:"#7a3a25",noseC:"#1d2226",sp:.19,f:[[-5.1,.42,.07,.05],[-3.7,.24,.38,.27],[-1.8,.04,.62,.45],[.3,0,.7,.56],[2.6,0,.68,.66],[3.9,0,.64,.64],[4.5,0,.6,.6]],
  w:[[.3,2.3,-.9,-.45],[2.2,2.2,-.85,-.4],[5.0,1.5,-.5,-.18],[7.2,.85,-.15,.0],[7.7,.4,.0,.05]],fin:[-3.2,-4.85,.45,-4.3,-5.15,1.85],stab:[[.1,-3.6,-4.95,.42],[1.9,-4.0,-4.9,.44],[2.5,-4.4,-4.75,.45]],
  can:[[-2.8,.5,.05,.05],[-2.1,.76,.36,.31],[-1.1,.84,.4,.34],[0,.88,.41,.35],[1.1,.86,.4,.35],[2.0,.72,.3,.3],[2.5,.55,.05,.05]],pr:1.6,pb:3,mk:[0,0,5.0,.8,-2.7,0,0,.44],gun:.12,
  x:(k,S)=>{nva_radial(k,S);nva_belly(k,S,"#a9ad9c",-4.7,3.6);nva_torp(k,3.2,-.86,5.3,.225,.18);nva_reargun(k,-2.2,.9);nva_band(k,S,-3.0,-2.75,"#d9d5c6");both(s=>w_patch(k,"#c9a52c",S.w,.3,S.w[1][1]-.12,1.7,.22,1.5,s));nva_hook(k,-4.1,.12);}});

// ---------- Germany and Italy: the Stuka ----------
// Junkers Ju 87: 11 m long, 13.8 m span (the C: 13.2 m, folding). Inverted gull wing, big chin radiator, trousered undercarriage, the flaps hung under the trailing edge.
function nva_ju87(st,o){return w_fighter(st,{c:o.c,tc:o.c,sc:o.sc||"#2f322e",noseC:o.nose,sp:.27,f:[[-5.6,.45,.08,.05],[-4.0,.3,.38,.26],[-2.0,.1,.62,.45],[.2,.05,.72,.52],[2.4,0,.7,.5],[3.9,-.02,.56,.44],[4.9,0,.34,.32]],
  w:[[.35,2.2,-.9,-.3],[1.1,2.2,-.9,-.62],[1.75,2.15,-.9,-.86],[3.6,1.75,-.65,-.52],[5.9,1.15,-.25,-.1],[6.6,.75,-.05,.02]],fin:[-3.9,-5.4,.5,-4.3,-5.55,2.0],stab:[[.1,-4.0,-5.3,.72],[2.3,-4.05,-5.25,.74],[2.5,-4.3,-5.15,.74]],
  can:[[-2.4,.52,.05,.05],[-1.8,.8,.38,.3],[-.9,.9,.42,.33],[.1,.94,.42,.33],[1.1,.9,.4,.33],[1.7,.7,.25,.25],[2.0,.55,.05,.05]],pr:1.7,pb:3,mk:[0,0,4.3,.62,-2.9,0,0,.4],gun:2.3,
  x:(k,S)=>{nva_belly(k,S,o.belly,-5.2,3.4);k.slab(o.c,[[2.6,-.45],[4.5,-.3],[4.4,-.82],[3.4,-1.0],[2.7,-.9]],.62);k.box("#22231f",.05,.36,.46,4.47,-.56,0);for(const e of[-.14,0,.14])k.box("#3a3c38",.06,.34,.04,4.5,-.56,e);
    nva_legs(k,o.c,1.25,-.78,1.75,1.3,1,.4);nva_brakes(k,S,1.9,6.3,o.c,.14,.4);both(s=>{const q=w_skin(S.w,.3,2.4);k.box("#2f322e",.1,.06,1.15,q.f-.75,q.y-.17,2.4*s);k.limb(o.c,V3(-4.6,.72,1.5*s),V3(-4.5,.25,.2*s),.03,.03,4);});
    nva_bomb(k,1.6,-.92,0,2.2,.28,"#565a4c");k.limb("metal",V3(.7,-.55,.2),V3(1.3,-.9,.16),.03,.03,4);k.limb("metal",V3(.7,-.55,-.2),V3(1.3,-.9,-.16),.03,.03,4);nva_reargun(k,-1.75,.95);o.x&&o.x(k,S);}});}
// Ju 87 C: the navalised Stuka with arrester hook and catapult points, in the grey-green of the naval air arm
MD.ju87c=st=>nva_ju87(st,{c:"#525d54",nose:"#525d54",belly:"#9fb0b6",x:(k,S)=>{nva_hook(k,-4.3,.2);both(s=>k.box("metal",.14,.1,.08,1.2,-.35,.6*s));}});
// Ju 87 "Picchiatello" of the Regia Aeronautica: sand with green mottle, white fuselage band and white cowl ring
MD.ju87r=st=>nva_ju87(st,{c:"#a89462",sc:"#e0ddd0",nose:"#d9d6c9",belly:"#a9b2b0",x:(k,S)=>{nva_band(k,S,-2.9,-2.3,"#dcd9cd");const r=w_rnd(23);for(let i=0;i<34;i++)w_patch(k,i%4?"#5a6438":"#7a5a38",S.w,.3,R2w(r,-.5,1.5),R2w(r,2,6),.6,.5,i%2?1:-1);for(let i=0;i<26;i++){const x=R2w(r,-4.6,2.4),a=R2w(r,-1.1,1.1),[y,A,B]=w_prof(S.f,x),p=(da,dx)=>V3(x+dx,y+Math.cos(a+da)*(A+.024),Math.sin(a+da)*(B+.024));k.c=V3(x,y,0);k.quad("#5a6438",p(-.2,0),p(0,.38),p(.2,0),p(0,-.38));k.c=null;}both(s=>nva_bomb(k,.7,-.75,3.5*s,1,.13));}});
// Fieseler Fi 167: 11.4 m long, 13.5 m span. Big two-bay biplane with an in-line engine and very long undercarriage legs, built for Graf Zeppelin.
MD.fi167=st=>w_fighter(st,{c:"#525d54",tc:"#525d54",sc:"#2f322e",sp:.26,f:[[-6.0,.5,.08,.05],[-4.4,.32,.36,.26],[-2.4,.1,.6,.44],[-.2,.05,.7,.5],[2.3,0,.68,.5],[4.1,0,.52,.44],[5.2,.02,.32,.3]],
  w:[[.35,1.5,-.3,-.5],[3.0,1.45,-.3,-.42],[5.9,1.25,-.25,-.32],[6.5,.85,-.1,-.3]],fin:[-4.3,-5.9,.5,-5.1,-6.1,2.0],stab:[[.1,-4.6,-5.95,.6],[2.0,-4.8,-5.9,.62],[2.5,-5.2,-5.75,.62]],
  can:[[-2.9,.5,.05,.05],[-2.2,.78,.36,.3],[-1.2,.86,.4,.32],[-.2,.9,.4,.32],[.8,.86,.38,.32],[1.4,.68,.25,.25],[1.7,.55,.05,.05]],pr:1.7,pb:3,mk:[0,0,4.5,.55,-3.3,0,0,.38],gun:.12,
  x:(k,S)=>{const U=[[0,2.3,.5,1.5],[.6,2.25,.45,1.5],[3.4,2.1,.4,1.6],[6.2,1.85,.4,1.7],[6.75,1.4,.55,1.72]];nva_biplane(k,"#525d54",S,U,[1.3,3.1,5.0],.2);w_wingMarks(k,"de",U,.2,4.9,.55);nva_belly(k,S,"#9fb0b6",-5.6,3.6);
    both(s=>{k.limb("#525d54",V3(2.1,.6,.4*s),V3(1.95,1.48,.5*s),.05,.05,5);k.limb("#525d54",V3(.9,.6,.4*s),V3(.8,1.48,.5*s),.05,.05,5);});nva_legs(k,"#525d54",1.1,-.45,1.55,1.65,0,.42);both(s=>{k.limb("#525d54",V3(1.1,-.45,1.55*s),V3(1.15,-1.6,1.55*s),.12,.09,6);k.limb("#525d54",V3(.2,-.35,.45*s),V3(1.1,-1.3,1.5*s),.045,.045,4);});
    k.slab("#525d54",[[2.8,-.4],[4.6,-.3],[4.5,-.7],[3.4,-.82]],.5);nva_torp(k,3.1,-.98,5.2,.225);nva_reargun(k,-2.2,.92);nva_hook(k,-4.6,.2);}});

// ---------- Italy ----------
// Reggiane Re.2001 G: 8.36 m long, 11 m span. The in-line engined fighter with a lengthened tail wheel leg and a torpedo under the belly.
MD.re2001=st=>w_fighter(st,{c:"#4f5a40",tc:"#4f5a40",sc:"#e0ddd0",noseC:"#d9d6c9",f:[[-4.3,.32,.07,.05],[-3,.2,.36,.26],[-1.3,.04,.62,.42],[.2,.02,.68,.46],[2.0,0,.58,.44],[3.5,0,.4,.36],[4.05,0,.3,.28]],
  w:[[.3,1.75,-1.05,-.42],[2.0,1.6,-.95,-.32],[4.2,1.0,-.6,-.14],[5.2,.55,-.3,-.05],[5.5,.2,-.1,-.03]],fin:[-3.0,-4.15,.4,-3.65,-4.4,1.6],stab:[[.1,-3.1,-4.15,.4],[1.6,-3.5,-4.1,.42],[1.95,-3.8,-4.0,.42]],
  can:[[-1.6,.52,.1,.1],[-.9,.7,.38,.29],[.0,.72,.38,.29],[.6,.55,.08,.08]],pr:1.55,pb:3,mk:[0,0,3.5,.48,-3.6,0,0,.001],gun:1.9,
  x:(k,S)=>{nva_band(k,S,-2.6,-2.05,"#dcd9cd");nva_belly(k,S,"#a9b2b0",-3.9,3.2);both(s=>k.box("#454f38",1.1,.2,.6,-.2,-.55,1.25*s));k.slab("#4f5a40",[[2.2,-.38],[3.6,-.3],[3.5,-.62],[2.5,-.7]],.4);nva_torp(k,2.9,-.92,4.6,.2);both(s=>{k.limb("metal",V3(.9,-.5,.15*s),V3(1.2,-.75,.12*s),.03,.03,4);k.limb("metal",V3(-.6,-.5,.15*s),V3(-.3,-.75,.12*s),.03,.03,4);});k.limb("#4f5a40",V3(-3.7,.15,0),V3(-3.9,-.5,0),.045,.04,4);k.limb("rubber",V3(-3.9,-.55,-.05),V3(-3.9,-.55,.05),.14,.14,8);nva_hook(k,-3.2,.1);}});

// ---------- Soviet Union ----------
// Sukhoi Su-2: 10.25 m long, 14.3 m span. Radial-engined light bomber with a turret at the back of the long canopy.
MD.su2=st=>w_fighter(st,{c:"#4c5f42",tc:"#4c5f42",sc:"#3b3d3a",noseC:"#3f4f37",sp:.2,f:[[-5.1,.4,.07,.05],[-3.7,.24,.4,.28],[-1.8,.04,.66,.48],[.4,0,.74,.6],[2.6,0,.74,.7],[3.9,0,.7,.7],[4.5,0,.66,.66]],
  w:[[.3,2.4,-1.0,-.48],[2.0,2.3,-.95,-.42],[4.8,1.6,-.6,-.2],[6.6,1.0,-.3,-.05],[7.1,.5,-.12,0]],fin:[-3.3,-4.9,.45,-4.3,-5.15,1.85],stab:[[.1,-3.6,-4.95,.45],[1.9,-4.0,-4.9,.47],[2.4,-4.4,-4.75,.47]],
  can:[[-1.9,.5,.05,.05],[-1.3,.8,.4,.33],[-.3,.9,.43,.35],[.8,.9,.43,.35],[1.7,.74,.3,.3],[2.2,.55,.05,.05]],pr:1.6,pb:3,mk:[0,0,4.6,.7,-3.0,0,0,.42],gun:1.9,
  x:(k,S)=>{nva_radial(k,S);nva_belly(k,S,"#8fa3b0",-4.7,3.7);k.ball("#5d7078",.46,-2.0,.82,0,1,.9,.95,false,10);k.limb("dark",V3(-2.2,.95,0),V3(-3.1,1.15,0),.035,.03,5);k.limb("#4c5f42",V3(-2,.3,0),V3(-2,.75,0),.5,.44,10);const r=w_rnd(31);for(let i=0;i<10;i++)w_patch(k,"#33402c",S.w,.3,R2w(r,0,1.2),1.4+(i>>1)*1.1,1.5,.9,i%2?1:-1);nva_bomb(k,1.6,-.88,0,2,.26,"#4a4d42");both(s=>nva_bomb(k,.8,-.6,2.6*s,1.1,.14));}});
// Ilyushin Il-4T: 14.8 m long, 21.4 m span. Twin radial engines, glazed nose, dorsal turret, the 45-36 torpedo carried outside under the fuselage.
MD.il4t=st=>w_big(st,{c:"#4c5f42",th:.55,f:[[-8.0,.45,.12,.1],[-5,.25,.55,.42],[-1.5,.05,.82,.62],[2.5,0,.88,.66],[5,-.05,.8,.62],[6.2,-.12,.55,.5],[6.8,-.15,.22,.22]],w:[[.6,2.9,-1.5,-.3],[3.0,2.6,-1.3,-.18],[7.5,1.3,-.6,.3],[10.2,.5,-.2,.6],[10.7,.1,-.1,.65]],
  fin:[-5.6,-7.8,.5,-6.9,-8.2,3.0],stab:[[.1,-5.9,-7.7,.45],[2.6,-6.4,-7.6,.5],[3.4,-6.9,-7.4,.52]],e:[[3.6,-.12,3.0,.62,3.0],[3.6,-.12,-3.0,.62,3.0]],ec:"#445639",pr:1.65,gl:[[6.15,-.12,0,.8,.5],[3.4,.78,0,1.1,.4]],tu:[[-1.2,.85,0]],mk:[.3,.2,7.4,.9,-3.4,.15,.5,.55],
  x:(k,S)=>{const r=w_rnd(17);for(let i=0;i<12;i++)w_patch(k,"#33402c",S.w,.55,R2w(r,.1,1.4),1.6+(i>>1)*1.4,1.7,1.1,i%2?1:-1);nva_torp(k,3.4,-.98,5.6,.23);for(const e of[-.3,.25])k.box("dark",.1,.3,.14,.6+e*4,-.72,0);}});
// what the renderer needs to know: which models are biplanes or carry a visible load (for the report sheet only)
const NVA_LIST=["sbd","tbf","skua","swordfish","su2","il4t","ju87c","fi167","d3a","b5n","ju87r","re2001"];
