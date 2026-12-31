// Marks that vehicles press into the ground. Each piece lives five seconds of battle time, so the oldest end goes first and the trail is
// eaten up piece by piece towards the vehicle that made it. One mesh, one draw call: a ring of pieces that overwrites its own tail.
const WHEELED=new Set(["staghound","humber","ursus","sdkfz222","type91","ab41","fiat665","itaa","itart","truck"]),TRK_LIFE=5,TRK_STEP=1.3;
const TRKS={N:3000,i:0,G:null,me:null,
  make(){const g=new THREE.InstancedBufferGeometry(),N=this.N;g.setAttribute("position",new THREE.Float32BufferAttribute([0,-1,0, 1,-1,0, 1,1,0, 0,1,0],3));g.setIndex([0,2,1,0,3,2]);
    for(const n of["aP","aQ","aR"]){const a=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);}g.instanceCount=N;
    this.u={uT:{value:0},uC:{value:new THREE.Vector3()},uA:{value:.5}};
    const m=new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
      // aP: start and end on the map. aQ: heading at both ends, birth at both ends. aR: outer half width, belt width, distance run, height (minus = wheels)
      vertexShader:`attribute vec4 aP,aQ,aR;uniform float uT;varying vec4 v;varying float vA,vW;
void main(){float e=position.x,w=aR.x+.12,a=mix(aQ.x,aQ.y,e),age=uT-mix(aQ.z,aQ.w,e);vec2 p=mix(aP.xy,aP.zw,e)+vec2(-sin(a),cos(a))*position.y*w;
v=vec4(position.y*w,aR.x,aR.y,aR.z+e*distance(aP.xy,aP.zw));vW=step(aR.w,0.);vA=age<0.||age>${TRK_LIFE}.?0.:(1.-smoothstep(${TRK_LIFE-.55},${TRK_LIFE}.,age))*mix(1.,.8,age/${TRK_LIFE}.);
gl_Position=age>${TRK_LIFE}.+1.||age<-1.?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(p.x,abs(aR.w),p.y,1.);}`,
      fragmentShader:`uniform vec3 uC;uniform float uA;varying vec4 v;varying float vA,vW;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}
void main(){float x=abs(v.x),o=v.y-x,b=v.z;float m=smoothstep(-.09,.04,o)*(1.-smoothstep(b-.04,b+.09,o));if(m*vA<.01)discard;
float q=o/b,s=v.w,lug;if(vW>.5)lug=.62+.38*step(.5,fract(s*1.5+abs(q-.5)*1.3));else{lug=mix(.5,1.,smoothstep(.12,.3,abs(fract(s*1.75)-.5)));lug*=1.-.25*smoothstep(.16,.05,abs(q-.5));}
float rim=smoothstep(.16,.0,min(o,b-o));float n=.8+.35*h(floor(vec2(v.x*5.,s*4.)));gl_FragColor=vec4(uC*(1.-.35*lug),m*vA*uA*n*mix(lug,.9,rim*.6));}`});
    const me=this.me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=2;},
  // called once a frame: a new battle or a loaded one starts with clean ground
  tick(){if(!this.me)this.make();if(this.G!==G||G.t<this.u.uT.value){this.G=G;this.i=0;this.S=new WeakMap();const q=this.me.geometry.attributes.aQ;q.array.fill(-99);q.needsUpdate=true;const T=THEMES[G.M&&THEMES[G.M.th]?G.M.th:"temperate"];
      T.snow?this.u.uC.value.set(.36,.41,.48):T.dry?this.u.uC.value.set(.27,.18,.09):this.u.uC.value.set(.11,.085,.05);this.u.uA.value=T.snow?.62:T.dry?.5:.58;}
    if(this.me.parent!==SCN)SCN.add(this.me);this.u.uT.value=G.t;},
  gauge(g,mdl,S){if(g.trk)return g.trk;const h=g.h;if(!h.boundingBox)h.computeBoundingBox();const b=h.boundingBox,w=(b.max.z-b.min.z)/2*S,wh=WHEELED.has(mdl);return g.trk=[w*.93,wh?w*.22:w*.34,wh?-1:1];},
  add(m,s,g,mdl,S){const L=this.S.get(m);if(!L){this.S.set(m,[s.x,s.y,s.a,G.t,0]);return;}const d=Math.hypot(s.x-L[0],s.y-L[1]);if(d<TRK_STEP)return;let a=s.a;a=L[2]+Math.atan2(Math.sin(a-L[2]),Math.cos(a-L[2]));
    if(d<9&&Math.abs(a-L[2])<1.3){const[w,b,k]=this.gauge(g,mdl,S),i=this.i,A=this.me.geometry.attributes,br=(G.M?.cx||[]).some(c=>c.k!=="ford"&&Math.hypot(c.x-s.x,c.y-s.y)<c.l/2+8);
      A.aP.setXYZW(i,L[0],L[1],s.x,s.y);A.aQ.setXYZW(i,L[2],a,L[3],G.t);A.aR.setXYZW(i,w,b,L[4]%700,k*(br?.24:.09));A.aP.needsUpdate=A.aQ.needsUpdate=A.aR.needsUpdate=true;this.i=(i+1)%this.N;}
    L[0]=s.x;L[1]=s.y;L[2]=a;L[3]=G.t;L[4]+=d;}};
