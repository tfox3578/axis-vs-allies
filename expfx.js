"use strict";
// ---------- explosions, burning wrecks and thrown earth from picture strips ----------
// Every strip in fx/ is one simulated blast, 256 px a frame, 8 frames a row (made by blender/fx/smoke.c and pack.py). The game only plays them back on flat sheets that face the camera.
// On graphics level Low, or while the strips are not there, the old puffs are drawn instead. To drop all of this: take this file out of index.html
const XP={ok:0,L:[],M:{},hint:null,max:90,
 // n frames, y how far the foot of the blast lies under the middle of the frame (share of its width)
 K:{fuel:{n:64,y:.346},fuel2:{n:64,y:.346},he:{n:40,y:.299},earth:{n:48,y:.321},dust:{n:48,y:.19},ammo:{n:64,y:.3555},plume:{n:64,y:.377,loop:1}},
 // land: the player's choice for land battles (Options, Graphics). Naval battles always have the new ones
 land:(()=>{try{return localStorage.getItem("avaxpl")!=="old";}catch(e){return true;}})(),setLand(v){this.land=v;try{localStorage.setItem("avaxpl",v?"new":"old");}catch(e){}},
 get on(){return this.ok&&typeof GFX!=="undefined"&&GFX.lv!=="low"&&(this.land||!(typeof SCN!=="undefined"&&this.sc===SCN));},
 load(){if(this.ld||typeof RND==="undefined"||!RND||typeof GFX==="undefined"||GFX.lv==="low")return;this.ld=1;const N=Object.keys(this.K);let n=0;const small=matchMedia("(pointer:coarse)").matches?.5:GFX.lv==="high"?1:.75;
  for(const k of N){const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=Math.round(i.width*small);c.height=Math.round(i.height*small);const x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(i,0,0,c.width,c.height);const t=new THREE.CanvasTexture(c);t.premultiplyAlpha=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=1;this.K[k].t=t;this.mesh(k);
     try{RND.initTexture(t);}catch(e){}if(++n===N.length)this.ok=1;};i.onerror=()=>{};i.src="fx/"+k+".webp";}},
 mesh(k){const q=this.K[k],g=new THREE.InstancedBufferGeometry(),m=this.max;g.setAttribute("position",new THREE.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3));g.setIndex([0,1,2,0,2,3]);for(const a of["iP","iF","iT"]){const b=new THREE.InstancedBufferAttribute(new Float32Array(m*4),4);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(a,b);}
  const o=this.M[k]=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{m:{value:q.t},n:{value:q.n},lp:{value:q.loop?1:0},r:{value:q.n/8},oy:{value:q.y}},
   vertexShader:"attribute vec4 iP,iF,iT;uniform float oy;varying vec2 v;varying vec4 F,T;void main(){vec2 p=position.xy+.5;v=vec2(iF.z>.5?1.-p.x:p.x,p.y);F=iF;T=iT;vec4 c=modelViewMatrix*vec4(iP.xyz,1.);c.xy+=(position.xy+vec2(0.,oy))*iP.w;c.z+=iP.w*.3;gl_Position=projectionMatrix*c;}",
   // two frames blended, so slow playback stays smooth. The tint colours smoke and earth, the fire keeps its own colour
   fragmentShader:"uniform sampler2D m;uniform float n,lp,r;varying vec2 v;varying vec4 F,T;vec4 g(float i){i=lp>.5?mod(i,n):min(i,n-1.);vec2 u=clamp(vec2(v.x,1.-v.y),.006,.994),q=vec2((mod(i,8.)+u.x)/8.,(floor(i/8.)+u.y)/r);return texture2D(m,vec2(q.x,1.-q.y));}void main(){float f=floor(F.x);vec4 t=mix(g(f),g(f+1.),F.x-f);if(t.a<.004)discard;float w=T.w*smoothstep(.25,.6,(t.r-t.b)/max(t.r,.001));t.rgb=min(t.rgb*mix(T.rgb,vec3(1.),w),vec3(t.a));gl_FragColor=t*F.y*mix(1.,mix(F.w,1.,smoothstep(.25,.6,(t.r-t.b)/max(t.r,.001))),step(.001,F.w));}"}));
  o.frustumCulled=false;o.renderOrder=63;g.instanceCount=0;},
 // k strip, x y z foot of the blast (y up), w width of the frame on the map, T seconds it runs. o: tint [r,g,b], wait, life (loops), a strength, vx vz drift
 add(k,x,y,z,w,T,o={}){if(this.L.length>=this.max){const i=this.L.findIndex(q=>!q.ref);if(i<0)return null;this.L.splice(i,1);}const q={k,x,y,z,w,T:T*(.93+Math.random()*.14),t:-(o.wait||0),f:Math.random()<.5?1:0,c:o.tint||XP.W1,life:o.life||T,a:o.a??1,vx:o.vx||0,vz:o.vz||0,fire:o.fire??1,p0:this.K[k].loop?Math.random()*64:0,ref:o.ref||null,nu:0};this.L.push(q);return q;},W1:[1,1,1],
 // a fire that lasts as long as somebody keeps asking for it (call every frame with the same ref)
 hold(ref,k,x,y,z,w,o={}){let q=this.L.find(q=>q.ref===ref);if(!q){q=this.add(k,x,y,z,w,4.2+Math.random(),{life:1e9,...o,ref});if(!q)return;q.w0=w;}q.nu=.35;q.x=x;q.y=y;q.z=z;q.w0=w;return q;},
 // thinner smoke in land battles (his yes, 2 Jan 2027): the blast itself is as it was, the smoke it leaves is about 35% more see-through and gone a third sooner. ?smoke=old brings the thick smoke back
 thin:!/[?&]smoke=old/.test(location.search),tail(u){return u<.38?1:u<.52?1-.4*(u-.38)/.14:Math.max(.0011,.6*(1-(u-.52)/.28));},
 clear(){this.L.length=0;for(const k in this.M)this.M[k].geometry.instanceCount=0;},
 frame(dt,cam,sc){this.load();if(!this.ok)return;if(this.sc!==sc){this.sc=sc;this.clear();}const on=this.on;if(!on&&this.L.length)this.clear();const e=cam.matrixWorldInverse.elements,D={};
  this.L=this.L.filter(q=>{q.t+=dt;if(q.ref){q.nu-=dt;if(q.nu<0&&q.life>1e8)q.life=q.t+2.2;}q.x+=q.vx*dt;q.z+=q.vz*dt;return q.t<q.life;});for(const q of this.L)if(q.t>=0){q.d=e[2]*q.x+e[6]*q.y+e[10]*q.z;(D[q.k]=D[q.k]||[]).push(q);}
  for(const k in this.M){const o=this.M[k],K=this.K[k];if(o.parent!==sc)sc.add(o);const l=D[k]||[],g=o.geometry;g.instanceCount=l.length;o.visible=l.length>0;if(!l.length)continue;l.sort((a,b)=>a.d-b.d);const P=g.attributes.iP,F=g.attributes.iF,C=g.attributes.iT;
   l.forEach((q,i)=>{let w=q.w,a=q.a,f;if(K.loop){const u=Math.min(1,q.t/1.6);if(q.ref){q.w+=(q.w0-q.w)*Math.min(1,dt*.8);w=q.w;}w*=.55+.45*u*(2-u);a*=Math.min(1,q.t/.7)*Math.min(1,(q.life-q.t)/2.2);f=(q.p0+q.t/q.T*K.n)%K.n;}else f=q.t/q.T*(K.n-1);P.setXYZW(i,q.x,q.y,q.z,w);F.setXYZW(i,f,Math.max(0,a),q.f,XP.thin?sc===(typeof SCN!=="undefined"&&SCN)?K.loop?.65:XP.tail(q.t/q.T):0:0);C.setXYZW(i,q.c[0],q.c[1],q.c[2],q.fire);});P.needsUpdate=F.needsUpdate=C.needsUpdate=true;}},
 // the colour of the ground that is thrown up
 soil(){const M=typeof G!=="undefined"&&G&&G.M,th=M&&M.th||"";if(this.sm===M&&this.sv)return this.sv;this.sm=M;const g=M&&(M.g||"");return this.sv=/snow|winter/.test(th)||typeof THEMES!=="undefined"&&THEMES[th]&&THEMES[th].snow?[1.75,1.75,1.8]:/desert|sahara/.test(th)?[1.6,1.27,.88]:/jungle/.test(th)?[.98,.7,.45]:/rubble|city/.test(th)?[1.12,1,.88]:/med|steppe/.test(th)?[1.3,1,.68]:[.92,.74,.53];},
 embers(x,y,z,r,n){for(let i=0;i<n;i++){const a=R2(0,TAU);FX.p("fi",x,y+.3,z,Math.cos(a)*r*R2(1.2,3.6),R2(4,10)+r*.8,Math.sin(a)*r*R2(1.2,3.6),R2(.16,.34),.08,R2(.5,1.1),[1,.72,.3],1,-17);}},
 mark(x,z,r,y){if(r>1.5&&y<1.6)FX.D.push({x,z,r:r*1.3,t:5});if(r>2.4){RN.flash.position.set(x,6,z);RN.flash.intensity=Math.min(9,r*1.3);const d=Math.hypot(x-RN.cx,z-RN.cy);RN.shake=Math.min(1.6,RN.shake+r*.05*Math.max(0,1-d/200));}},
};
// ---------- the land game ----------
{const B=FX.boom,D=FX.dirt,P=FX.plume,S=FX.splash,K=FX.flak,T=FX.tick;
 FX.boom=function(x,z,r,y=.4){if(!XP.on)return B.call(this,x,z,r,y);const h=XP.hint;if(h==="fuel")XP.add(Math.random()<.5?"fuel":"fuel2",x,Math.max(0,y-1),z,r*4,2.1+r*.07);else XP.add("he",x,Math.max(0,y-r*.2),z,r*3.1+1.4,1.05+Math.min(1.2,r*.09),{tint:h==="dark"?[.6,.6,.62]:XP.W1});
  this.p("fi",x,y+r*.3,z,0,0,0,r*1.9,r*2.8,.1,[1,.86,.55],.8);XP.embers(x,y,z,r,Math.round(3+r*1.3));XP.mark(x,z,r,y);};
 FX.dirt=function(x,z,r,old){if(!XP.on||old||r<2.2)return D.call(this,x,z,r);XP.add("earth",x,0,z,r*3.3,1.25+r*.05,{tint:XP.soil(),fire:.3});};
 FX.plume=function(x,z,r){if(!XP.on)return P.call(this,x,z,r);XP.add("earth",x,0,z,r*3.9+2.5,1.5+r*.07,{tint:XP.soil(),fire:.3});const c=XP.soil(),k=[c[0]*.2,c[1]*.19,c[2]*.18];for(let i=0;i<4+r*1.4;i++){const a=R2(0,TAU),v=R2(.3,1)*r*1.6;this.p("sm",x,.5,z,Math.cos(a)*v,R2(10,17)+r*1.7,Math.sin(a)*v,r*.05+.1,r*.07+.1,R2(1,1.7),k,1,-22);}};
 FX.splash=function(x,z,wet){if(!XP.on||wet)return S.call(this,x,z,wet);XP.hint="dark";this.boom(x,z,11);XP.hint=null;XP.add("earth",x,0,z,54,2.4,{tint:XP.soil(),fire:.3});const c=XP.soil(),k=[c[0]*.36,c[1]*.35,c[2]*.33];for(let i=0;i<30;i++){const a=i/30*TAU,v=R2(21,27);this.p("sm",x+Math.cos(a)*3,.5,z+Math.sin(a)*3,Math.cos(a)*v,R2(.3,1.2),Math.sin(a)*v,1.8,R2(5,7.5),R2(.7,1.1),k,.4,0,0);}this.p("fi",x,2,z,0,2,0,17,24,.16,[1,.9,.62],1);this.chunks(x,1,z,9,.8,13);const d=Math.hypot(x-RN.cx,z-RN.cy);RN.shake=Math.min(2,RN.shake+.75*Math.max(0,1-d/170));};
 FX.flak=function(x,y,z){if(!XP.on)return K.call(this,x,y,z);XP.add("he",x,y-2,z,9.5,1.7,{tint:[.42,.42,.44]});};
 FX.tick=function(dt){T.call(this,dt);if(typeof CAM!=="undefined")XP.frame(dt,CAM,SCN);};}
// a vehicle blowing up: burning fuel, then a column of black smoke over the wreck until it is gone
{const W=wreck;wreck=function(e){if(!XP.on||e.fake)return W(e);const n=FX.Q.length;XP.hint="fuel";W(e);XP.hint=null;const q=FX.Q[FX.Q.length-1];if(FX.Q.length>n&&q&&q.mdl){const big=model(e.n,q.mdl).len>4.6;q.xp=1;XP.add("plume",e.x,.8,e.y,big?14:11,3.6,{wait:.7,life:XP.thin?6.2:8.6});}};}
// a building coming down: fire inside, dust pressed out on all sides
XP.build=function(e,r){const c=[1.02,.95,.84],n=r>13?3:2;for(let i=0;i<n;i++){const a=R2(0,TAU),d=R2(.1,r*.5);XP.add(i%2?"fuel2":"fuel",e.x+Math.cos(a)*d,1,e.y+Math.sin(a)*d,r*R2(1.7,2.1),R2(2.2,2.8),{wait:i*.13});}XP.add("dust",e.x,.5,e.y,r*4.3,2.7,{tint:c,wait:.18,fire:0,a:.82});XP.embers(e.x,2,e.y,8,16);XP.mark(e.x,e.y,r>13?8:5.5,1.5);};
// ---------- the naval game ----------
if(typeof NFX!=="undefined"){const H=nvfx_hit,D=nvfx_dirt,C=nvfx_crit,F0=nvfx_frame,wd=()=>({vx:NFX.wind[0]*.3,vz:NFX.wind[1]*.3});
 const spark=(x,y,z,n,k)=>{const F=NFX.F;for(let i=0;i<n*NFX.q;i++){const b=nvfx_r(0,6.28),v=nvfx_r(3,9)*k;F.add(x,y,z,Math.cos(b)*v,nvfx_r(4,14)*k,Math.sin(b)*v,nvfx_r(.35,.7),0,nvfx_r(.6,1.3)*Math.sqrt(k),1,.68,.28,1,.5,15);}};
 nvfx_hit=function(x,y,z,k){if(!XP.on)return H(x,y,z,k);NFX.F.add(x,y,z,0,2,0,8*k+3,-14,.16,1,.8,.4,.9);spark(x,y,z,9,1);XP.add(k>1?"fuel2":"he",x,y-1,z,11+15*k,1.4+.8*k,wd());};
 nvfx_dirt=function(x,z,k,b){if(!XP.on)return D(x,z,k,b);NFX.F.add(x,1.2,z,0,3,0,7*k+3,-12,.16,1,.75,.4,.9);XP.add("he",x,0,z,8+13*k,1.2+.5*k);XP.add(b?"dust":"earth",x,0,z,10+24*k,1.4+.7*k,{tint:XP.soil(),fire:.3});};
 nvfx_crit=function(x,z,cause,a=0){if(!XP.on)return C(x,z,cause,a);const F=NFX.F,c=Math.cos(a),s=Math.sin(a),r=nvfx_r;
  if(cause==="ammo"){F.add(x,6,z,0,0,0,70,-120,.4,1,1,.92,1);spark(x,5,z,44,3.6);XP.add("ammo",x,3,z,128,5.4,{tint:[.86,.84,.82]});XP.add("fuel2",x,3,z,66,3.6);XP.add("plume",x,4,z,62,4.4,{wait:2.6,life:13,tint:[1.5,1.35,1.2],...wd()});}
  else if(cause==="avgas"){F.add(x,6,z,0,0,0,40,-110,.35,1,.85,.5,1);spark(x,7,z,26,2.4);[[0,84,"fuel2",0],[-27,58,"fuel",.12],[27,60,"fuel2",.2],[-13,46,"fuel2",.42],[15,48,"fuel",.5]].forEach(q=>XP.add(q[2],x+c*q[0],6,z+s*q[0],q[1],3.4+q[1]*.014,{wait:q[3]}));[[-20,1],[4,1.5],[24,1.2]].forEach(q=>XP.add("plume",x+c*q[0],6,z+s*q[0],44,4,{wait:q[1],life:13+r(0,3)}));}
  else{F.add(x,4,z,0,0,0,44,-150,.25,1,.8,.45,1);spark(x,5,z,34,2.8);for(let i=0;i<5;i++)F.add(x+r(-6,6),7,z+r(-6,6),0,r(3,9),0,17,5,r(.7,1.3),1,.36,.08,.5,1);XP.add("fuel",x,3,z,92,4.6);XP.add("plume",x,3,z,86,4.4,{wait:1.4,life:19});}
  nvfx_splash(x,z,1.6);nvfx_snd("nv_crit_"+cause,x,z,1,.3,6);};
 nvfx_frame=function(dt,cam){F0(dt,cam);if(NFX.sc&&cam&&!(typeof SCN!=="undefined"&&NFX.sc===SCN))XP.frame(dt,cam,NFX.sc);};}

// the puffs of smoke from burning hulls, ruins and shell holes: dark and lasting ones only. Smoke screens, tracks and the great clouds stay as they are
if(XP.thin){const P=FX.p;FX.p=function(q,x,y,z,vx,vy,vz,s,s2,t,c,a=1,g,w){if(q==="sm"&&t>=1.2&&s2<=7.5&&c[0]<.5){a*=.65;t*=.67;vy*=1.2;}return P.call(this,q,x,y,z,vx,vy,vz,s,s2,t,c,a,g,w);};}
