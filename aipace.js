"use strict";
// ---------- The computer's hands ----------
// A player can only look at one place and give one order at a time. So the computer gets a budget of orders as well: every order costs a point, points come back slowly.
// Regiments that stand together and are sent to the same place count as one order, like a box drawn round them. What it can't afford now waits for the next look.
const AIP={rate:{easy:.25,normal:.36,hard:.9},cap:{easy:1.5,normal:2,hard:5},think:{easy:4,normal:3,hard:1.2}, // orders a second, how many it can save up, seconds between two looks at the battle
  eco:.6}; // buying, building and research cost less than an order: they are one click on a button
let AIC=null;
const aip_run=(s,f)=>{const A=G.ai[s];if(!A||A.pace===0)return f();const d=A.pace||G.diff,r=AIP.rate[d]||AIP.rate.normal,c=AIP.cap[d]||AIP.cap.normal;A.ap=Math.min(c,(A.ap??c)+r*Math.max(0,G.t-(A.apt??G.t)));A.apt=G.t;const o=AIC;AIC={A,g:new Set()};try{return f();}finally{AIC=o;A.tick=(AIP.think[d]||1.7)*(.9+Math.random()*.2);}};
// may it give this order now?
const aip_ok=(R,x,y)=>{if(!AIC)return true;const k=R?Math.round(R.x/90)+","+Math.round(R.y/90)+">"+Math.round(x/45)+","+Math.round(y/45):"";if(k&&AIC.g.has(k))return true;const c=R?1:AIP.eco;if(AIC.A.ap<c)return false;AIC.A.ap-=c;if(k)AIC.g.add(k);return true;};
{const t0=aiThink;aiThink=s=>aip_run(s,()=>t0(s));const o0=order;order=function(R,x,y,m){if(AIC&&!aip_ok(R,x,y))return;return o0.apply(null,arguments);};
 const a0=orderAt;orderAt=function(R,t,id){if(AIC){const o=t==="r"?G.regs.find(q=>q.id===id):G.blds.find(q=>q.id===id);if(o&&!aip_ok(R,o.x,o.y))return;}return a0.apply(null,arguments);};
 const w=(f)=>function(){if(AIC&&AIC.A.ap<AIP.eco)return"Busy";const v=f.apply(null,arguments);if(AIC&&!v)AIC.A.ap-=AIP.eco;return v;};
 recruit=w(recruit);truck=w(truck);research=w(research);mission=w(mission);
 if(typeof ld_ai==="function"){const l0=ld_ai;ld_ai=s=>aip_run(s,()=>l0(s));}}
