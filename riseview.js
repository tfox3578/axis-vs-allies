"use strict";
// Rising ground on the screen: what is drawn over a place, and where a click lands (see rise.js)
{const d0=drawWorld;drawWorld=function(dt){RISE.u.k.value=RISE.of()&&RISE.u.t.value?1:0;try{return d0(dt);}finally{RISE.u.k.value=0;}};
 const s0=toScreen;toScreen=function(x,y,h=0){return s0(x,y,h+(RISE.on?RISE.h(x,y):0));};
 const m0=toMap;toMap=function(a,b){const p=m0(a,b);if(!RISE.on)return p;const o=RAY.ray.origin,d=RAY.ray.direction;let h=0;for(let i=0;i<5;i++){h+=(RISE.h(p.x,p.y)-h)*.7;const t=(h-o.y)/d.y;p.x=o.x+d.x*t;p.y=o.z+d.z*t;}return p;};}
