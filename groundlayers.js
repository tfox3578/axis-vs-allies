"use strict";
// ---------- Open ground in layers: worn earth, lush and dry stretches and low scrub over the Blender ground pictures, and the land carries on past the edge of the map ----------
// To drop it: take this file out of index.html.
const GLY={
  // how strong: worn earth, lush and dry tint, scrub per 1000 square steps
  K:{gr:[.55,.8,.7],dg:[.75,.85,.9],sd:[.62,.8,.5],du:[.3,.3,.1]},
 rat(a,b,k,lu){const x=lin(a),y=lin(b),L=c=>.3*c.r+.59*c.g+.11*c.b,lx=L(x),ly=L(y),f=(p,q)=>Math.max(.82,Math.min(1.2,1+(p/lx/Math.max(.05,q/ly)-1)*k)),v=[f(x.r,y.r),f(x.g,y.g),f(x.b,y.b)];v[2]=Math.min(v[2],v[0],v[1]);return new THREE.Vector3(...v.map(q=>q*lu));}};
{const g0=sc_groundMat;sc_groundMat=function(a,b,th){const m=g0(a,b,th),T=THEMES[th];if(!LND.on||!T||T.snow)return m;const kt=LND.kit(th)[0],jg=/^jungle/.test(th),P=(GLY.K[kt]||GLY.K.gr).map(v=>jg?v*.45:v),f=m.onBeforeCompile,ck=m.customProgramCacheKey,gc=lin(T.g);
  for(const t of[a,b]){t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.needsUpdate=true;}
  m.onBeforeCompile=s=>{f(s);Object.assign(s.uniforms,{yG:{value:new THREE.Vector3(gc.r,gc.g,gc.b)},yW:{value:(c=>new THREE.Vector3(c.r,c.g,c.b))(lin(T.rd[1]).lerp(gc,.25).multiplyScalar(kt==="sd"?.74:.86))},yL:{value:(v=>(v.x=Math.max(v.x,v.y*.94),v))(GLY.rat(T.bl[1],T.g,.9,.78))},yD:{value:GLY.rat(T.bl[2],T.g,.9,1.1)}});
   s.fragmentShader="uniform vec3 yG,yW,yL,yD;\n"+s.fragmentShader.replace("det*=2.;",`float yF=(1.-clamp(tn+ur,0.,1.))*(1.-fm)*(1.-smoothstep(.05,.3,ct.b))*(1.-lit)*(1.-smoothstep(.3,.6,length(diffuseColor.rgb-yG)));
float y1=nn(vG*.0125+5.)*.56+m2*.24+m1*.13+m3*.07,y2=nn(vG.yx*.0088+21.)*.68+nn(vG*.033+2.)*.32;
float yw=smoothstep(.535,.62,y1+(m3-.5)*.16+(det.g-.25)*.35)*yF*${P[0].toFixed(2)};det=mix(det,texture2D(dc,ua).rgb,yw);nm=mix(nm,texture2D(dn,ua).rg*2.-1.,yw);
vec3 yT=mix(vec3(1.),yL,smoothstep(.54,.74,y2)*yF*${P[1].toFixed(2)})*mix(vec3(1.),yD,(1.-smoothstep(.28,.46,y2))*yF*${P[1].toFixed(2)});diffuseColor.rgb=mix(diffuseColor.rgb*yT,yW,yw*.85);
det*=2.;`);};
  m.customProgramCacheKey=()=>ck()+"y"+P[0];GLY.m=m;GLY.M=G.M;return m;};
 // low scrub in drifts on the open ground: too low to hide anybody
 const f0=sc_forest;sc_forest=function(T,M,r,fl){const F=f0(T,M,r,fl),th=M.th;if(!LND.on||!T||T.snow||/^jungle/.test(th)||/rubble/.test(th))return F;const kt=LND.kit(th)[0],q=mrng(W*7+H*3+(M.rd||[]).length),K=SC_KIT[th]||SC_KIT.temperate,n=W*H/1000*(GLY.K[kt]||GLY.K.gr)[2]*(GFX.lv==="high"?1.3:GFX.lv==="light"?.35:1),L=kt==="sd"?[["thorn",.5,.55],["tuss",1,1.1]]:kt==="dg"?[["bush_dry",.35,.55],["tuss",1,1.2]]:[["bush",.3,.5],["tuss",1,1.1]];
  const nz=(x,y)=>{const f=(a,b)=>hsh(a,b),i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=t=>t*t*(3-2*t);return f(i,j)*(1-s(u))*(1-s(v))+f(i+1,j)*s(u)*(1-s(v))+f(i,j+1)*(1-s(u))*s(v)+f(i+1,j+1)*s(u)*s(v);},t0=K.tint[0],t1=K.tint[1];
  for(let i=0;i<n*3;i++){const x=q()*W,y=q()*H;if(nz(x/46,y/46)<.52+q()*.16||fl(x,y)&63||nearLane(x,y,3))continue;if(G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<66)||G.blds.some(b=>Math.hypot(b.x-x,b.y-y)<16)||(M.m2&&M.m2.pt||[]).some(p=>Math.hypot(p.x-x,p.y-y)<Math.max(p.w||p.l||0,p.h||0)*.62+8))continue;const w=q(),e=w<L[0][1]?L[0]:L[1],k=e[0]+"#"+((hsh(x|0,y|0)*(SC_VAR[e[0]]||1))|0),u=q(),f=.8+q()*.3;(F.TR[k]=F.TR[k]||[]).push([x,y,q()*6.28,e[2]*(.7+q()*.6),0,(t0[0]+(t1[0]-t0[0])*u)*f,(t0[1]+(t1[1]-t0[1])*u)*f,(t0[2]+(t1[2]-t0[2])*u)*f,.85+q()*.3]);}
  return F;};
 // past the edge: the same ground, mirrored, in place of a plate of one colour
 const d0=ground;ground=function(){GLY.m=null;d0();if(!GLY.m||GLY.M!==G.M)return;const o=SCN.children.find(o=>o.isMesh&&o.geometry.parameters&&o.geometry.parameters.width===W+1600&&o.geometry.parameters.height===H+1600);if(!o)return;const u=o.geometry.attributes.uv,px=800/W,py=800/H;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(1+2*px)-px,u.getY(i)*(1+2*py)-py);u.needsUpdate=true;o.material.dispose();o.material=GLY.m;o.receiveShadow=true;};}
// bare slate and stone for Bastogne in summer
{const S=TW_ST.ardsummer=Object.assign({},TW_ST.ardennes,{n:"Ardennes stone, summer",snow:0,dmg:.06,pave:"cobble|#87806f",gnd:"#7b7361"});TW_HALL.ardsummer=TW_HALL.ardennes;if(TW_BLK.ardennes)TW_BLK.ardsummer=TW_BLK.ardennes;}
