"use strict";
// ---------- The cinematic camera ----------
// Before a mission: black bars, the camera travels from your army to every goal, and the radio explains them. What moves meanwhile is a show: the battle is put back to its start afterwards.
// In a mission: a button hands the camera to a cameraman who goes where the fighting is, low over the ground. Any key or click gives it back.
MI.vox=function(n,T,b){if(SND.ctx)SND.dec(b,B=>{(MI.VB=MI.VB||{})[n]={T,B};});else(MI.VQ=MI.VQ||[]).push([n,T,b]);};
MI.talk=function(k){const m=MI.m;if(!m||!SND.on||!SND.voice||!SND.ctx)return 0;const V=MI.VB&&MI.VB[m.id];if(!V){SND.get("m_"+m.id);return 0;}const q=V.T[k];if(!q)return 0;MI.hush();const now=SND.ctx.currentTime,s=SND.ctx.createBufferSource(),g=SND.ctx.createGain();s.buffer=V.B;g.gain.value=.95;s.connect(g);g.connect(SND.g);s.start(now+.05,q[0],q[1]);MI.vs={s,g,end:now+q[1]};SND.vn={s,g,end:now+q[1]+.1,ord:1};SND.vt=now+q[1]+1;return q[1];};
MI.hush=function(){const o=MI.vs;if(o&&SND.ctx&&SND.ctx.currentTime<o.end){o.g.gain.setTargetAtTime(0,SND.ctx.currentTime,.04);try{o.s.stop(SND.ctx.currentTime+.2);}catch(e){}}MI.vs=null;};
const CINE={on:0,v:null,
 ease:t=>t*t*(3-2*t),
 mix(a,b,t){let d=(b[4]-a[4])%360;if(d>180)d-=360;if(d<-180)d+=360;return a.map((v,i)=>i===4?v+d*t:v+((b[i]??0)-v)*t);},
 // bars, subtitle, title
 bars(on){let d=$("cineb");if(!d){d=document.createElement("div");d.id="cineb";d.innerHTML="<i></i><i></i><div id='ciT'><h2></h2><p></p></div><div id='ciG'></div><div id='ciS'><b></b><p></p></div><button id='ciX' type='button'>Skip</button>";$("game").appendChild(d);d.addEventListener("pointerdown",e=>{e.stopPropagation();e.preventDefault();if(CINE.on===2||e.target.id==="ciX")CINE.stop();});
   addEventListener("keydown",e=>{if(!CINE.on||e.key==="F9"||e.key==="F6")return;e.stopImmediatePropagation();e.preventDefault();if(CINE.on===2||["Escape"," ","Enter"].includes(e.key))CINE.stop();},true);}
  RN.zt=0;document.body.classList.toggle("cine",!!on);d.hidden=!on;d.className=on===2?"act":"";$("ciX").textContent=on===2?"Back to command":"Skip";$("ciS").hidden=$("ciG").hidden=$("ciT").hidden=true;if(SC_fog.a&&SCN&&SCN.fog){if(on){SCN.fog.near=SC_fog.a[0];SCN.fog.far=SC_fog.a[1];}else{SCN.fog.near=420;SCN.fog.far=1100;}}},
 // ---- the briefing ----
 intro(){const m=MI.m;if(!m||!m.intro)return;MI.hush();UI.sel.clear();UI.bld=0;UI.mode=null;
  this.lt=0;this.snap=save().g;MI.cine={};this.on=1;this.L=m.intro.map(q=>({k:q[0],g:q[1],a:q[2],b:q[3],t:(MLEN[m.id]&&MLEN[m.id][q[0]]||5)+.55}));this.i=-1;this.t=0;this.T=0;this.acc=0;this.home=[RN.cx,RN.cy];
  this.bars(1);const T=$("ciT");T.hidden=false;T.querySelector("h2").textContent=m.n;T.querySelector("p").textContent=m.place||m.d;this.wait=2.7;MI.talk("t0");this.v=this.L[0].a;G.paused=true;},
 next(){const m=MI.m,i=++this.i,q=this.L[i];if(!q){this.stop();return;}this.t=0;const l=MLINES[m.id][q.k],S=$("ciS"),g=$("ciG");MI.talk(q.k);S.hidden=false;S.querySelector("b").textContent=MSPK[l[0]].from;S.querySelector("p").textContent=l[1];S.className=NAT[MSPK[l[0]].nat].s!==NAT[nat("p")].s?"foe":"";
  if(i>0)$("ciT").hidden=true;g.hidden=q.g<0;if(q.g>=0){const w=m.goals[q.g];g.innerHTML="<i>"+(q.g+1)+"</i><span>"+(w.main?"Goal":"Bonus goal")+"</span><b></b>";g.querySelector("b").textContent=w.n;g.className=w.main?"":"bo";}},
 // once per drawn frame, before the camera is set
 frame(dt){const now=performance.now();dt=Math.min(1.5,(now-(this.lt||now))/1000);this.lt=now;/* real time, so that the picture keeps up with the voices */if(this.on===1){ // the show runs by itself: the game stands still
    if(this.wait>0){this.wait-=dt;if(this.wait<=0)this.next();}else{this.t+=dt;if(this.t>=this.L[this.i].t)this.next();}
    if(this.on!==1)return;this.T+=dt;this.acc=Math.min(.3,this.acc+dt);while(this.acc>=.05){this.acc-=.05;const m=MI.m;if(m.act)m.act(MI.h,this.T);step(.05);if(G.over)G.over=null;}VG.p.fill(1);
    const q=this.L[Math.max(0,this.i)],u=clamp(this.t/q.t,0,1);this.v=this.mix(q.a,q.b,this.ease(u)*.5+u*.5);}
  else if(this.on===2)this.direct(dt);},
 stop(){const w=this.on;if(!w)return;this.on=0;this.v=null;MI.hush();
  if(w===1){const id=G.id;MI.cine=null;G=JSON.parse(this.snap);this.snap=null;G.id=Math.max(G.id,id);gridBuild(G);links();vision();if(typeof EV!=="undefined")EV.length=0;FX.clear&&FX.clear();RN.cx=this.home[0];RN.cy=this.home[1];G.paused=false;}
  this.bars(0);RN.shake=0;setZoom(ZM);hud();},
 // ---- the cameraman ----
 film(){if(this.on||!started||G.over)return;this.on=2;this.sh=null;UI.mode=null;G.paused=false;this.bars(2);},
 pick(){const live=R=>R.m.length&&!isT(R)&&!(R.s!=="p"&&!sees("p",R.x,R.y)),L=G.regs.filter(R=>R.s[0]==="p"&&live(R));if(!L.length){const b=G.blds.find(b=>b.s==="p")||{x:RN.cx,y:RN.cy};return{x:b.x,y:b.y};}
  const sc=R=>(G.t-R.last<4?6:0)+(R.at?2:0)+(R.tx!=null?1.5:0)+G.regs.filter(q=>en(q.s,"p")&&live(q)&&D(q,R)<110).length*2+(R.m[0].c==="tank"?1:0)+Math.random()*2-(this.was===R.id?5:0);let b=null,v=-9;for(const R of L){const q=sc(R);if(q>v){v=q;b=R;}}this.was=b.id;return b;},
 direct(dt){let s=this.sh;const R=s&&s.R,gone=R&&R.m&&!R.m.length;if(!s||s.t>=s.T||gone&&s.t>2){const q=this.pick(),foe=q.m?G.regs.filter(o=>en(o.s,"p")&&sees("p",o.x,o.y)&&D(o,q)<130).sort((a,b)=>D(a,q)-D(b,q))[0]:null,k=Math.random();
    // behind the regiment looking at the enemy, beside it on the march, or round it
    const fa=foe?Math.atan2(foe.y-q.y,foe.x-q.x):q.a||0,base=(k<.45?fa+Math.PI+R2(-.35,.35):k<.75?fa+(Math.random()<.5?1:-1)*Math.PI/2:R2(0,6.28))*57.3;s=this.sh={R:q,t:0,T:R2(6.5,9.5),x:q.x+(foe?(foe.x-q.x)*.25:0),y:q.y+(foe?(foe.y-q.y)*.25:0),d:R2(36,60),p:R2(6,13),a:base,da:R2(7,14)*(Math.random()<.5?-1:1),dd:R2(-10,10)};s.fo=[s.x-q.x,s.y-q.y];}
  if(!G.paused)s.t+=dt;const q=s.R,tx=q.x+s.fo[0],ty=q.y+s.fo[1],k=1-Math.exp(-dt*1.6);s.x+=(tx-s.x)*k;s.y+=(ty-s.y)*k;const u=s.t/s.T;this.v=[s.x,s.y,s.d+s.dd*u,s.p,s.a+s.da*u,4];if(G.over)this.stop();}};
const SC_fog={a:[150,560]};
{// the sky: haze at the horizon, blue or grey above, and clouds that drift. Only there while the camera looks up that far
 CINE.sky=function(on){const m=MI.m,q=m&&m.sky||["#c2c9c8","#7d929e",.6];if(!SCN)return;let d=this.dome;
  if(on){if(!d){d=this.dome=new THREE.Mesh(new THREE.SphereGeometry(1300,32,16,0,6.2832,0,1.75),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:0},t:{value:0}},
     vertexShader:"varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
     fragmentShader:"uniform vec3 a,b;uniform float c,t;varying vec3 p;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float f5(vec2 q){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*n(q);q=q*2.03+7.1;k*=.5;}return s;}void main(){vec3 d=normalize(p);float u=max(d.y,0.);vec3 k=mix(a,b,pow(smoothstep(0.,.55,u),.6));vec2 q=d.xz/(u+.16)*1.25+t*.012;float s=f5(q),w=smoothstep(.72-c*.42,.95-c*.28,s+.12*f5(q*2.7));vec3 l=mix(a*1.08,a*.72,smoothstep(.45,.85,f5(q+.35)));k=mix(k,l,w*(.35+.5*c)*smoothstep(.015,.14,u));gl_FragColor=LinearToTexel(vec4(k,1.));}"
     .replace("LinearToTexel(vec4(k,1.))","vec4(pow(max(k,0.),vec3(1./2.2)),1.)")}));d.frustumCulled=false;d.renderOrder=-10;}
   if(d.parent!==SCN)SCN.add(d);d.visible=true;const U=d.material.uniforms;U.a.value.copy(lin(q[0]));U.b.value.copy(lin(q[1]));U.c.value=q[2];U.t.value=performance.now()/1000;d.position.set(CAM.position.x,0,CAM.position.z);if(!this.sc){this.sc=[SCN.fog.color.clone(),SCN.background.clone()];}SCN.fog.color.set(q[0]);/* the haze is mixed in after the colours are encoded */SCN.background.copy(lin(q[0]));}
  else{if(d)d.visible=false;if(this.sc){SCN.fog.color.copy(this.sc[0]);SCN.background.copy(this.sc[1]);this.sc=null;}}};
 // the camera itself
 const c0=camera;camera=function(){if(!CINE.on||!CINE.v){c0();return;}const[x,y,d,p,a,h=5]=CINE.v;RN.cx=clamp(x,0,W);RN.cy=clamp(y,-130,H+130);const z0=ZM;ZM=1.15;VIEW=78;RN.zoom=112;c0();ZM=z0;
  const P=p*Math.PI/180,A=a*Math.PI/180,w=RN.w/RN.h,s=RN.shake*.12,fov=w<1?50:36;CAM.clearViewOffset();CAM.fov=fov;CAM.near=3;CAM.far=1500;let hh=Math.max(4,Math.sin(P)*d+h);const X=x+Math.cos(A)*Math.cos(P)*d,Y=y+Math.sin(A)*Math.cos(P)*d;CAM.position.set(X+R2(-s,s),hh+R2(-s,s),Y+R2(-s,s));CAM.lookAt(x,h,y);CAM.updateProjectionMatrix();CAM.updateMatrixWorld();CINE.cam=1;CINE.sky(1);};
 const d0=drawWorld;drawWorld=function(dt){if(CINE.on)CINE.frame(dt);if(!CINE.on&&CINE.cam){CINE.cam=0;CINE.sky(0);CAM.fov=FOV;CAM.near=20;CAM.far=1200;RN.zt=0;sizeRender(RN.w,RN.h);}const p=G.paused;if(CINE.on===1)G.paused=false;d0(dt);if(CINE.on===1)G.paused=p;};
 const z0=zoneLines;zoneLines=function(){if(!CINE.on){z0();return;}const S=G.S.p,z=S.Z;S.Z=[];try{z0();}finally{S.Z=z;}};
 const o0=overlay;overlay=function(){if(CINE.on){OX.clearRect(0,0,RN.w,RN.h);return;}o0();};
 const pn=pan;pan=function(dt){if(!CINE.on)pn(dt);};const t0=toMenu;toMenu=function(){if(CINE.on)CINE.stop();return t0();};
 const p0=MI.panel;MI.panel=function(){p0.call(MI);const d=$("mgoal");if(!d||d.hidden||!MI.m||document.body.classList.contains("cine"))return;let b=$("mfilm");if(!b){b=document.createElement("button");b.id="mfilm";b.type="button";b.textContent="Cinematic camera";b.onclick=e=>{e.stopPropagation();CINE.film();};$("topR").appendChild(b);}b.hidden=false;};
 const h0=hud;hud=function(){h0();if(MI.VQ&&SND.ctx){const Q=MI.VQ;MI.VQ=null;for(const q of Q)MI.vox(...q);}const b=$("mfilm");if(b)b.hidden=!MI.m||document.body.classList.contains("cine");};}
