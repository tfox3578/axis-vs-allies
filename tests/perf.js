// tick cost: a normal battle and a landing on the same map, same length, AI on both sides
const {load}=require("./h.js");
function run(id,ld,T){const X=load();X.msgSet(()=>{});X.newGame({n:"us",size:1,map:id,auto:1,slots:{e:"jp"},...(ld?{ld:{att:"p"}}:{})});const G=X.G;let n=0,t0=process.hrtime.bigint(),ldT=0n;
  while(!G.over&&G.t<T){X.step(.05);X.EV.length=0;X.nv_EV.length=0;n++;}
  return{id,ld:!!ld,ticks:n,ms:(Number(process.hrtime.bigint()-t0)/1e6/n).toFixed(3),regs:G.regs.length,blds:G.blds.length,t:Math.round(G.t)};}
for(const id of["guadalcanal"]){for(let k=0;k<2;k++){console.log(JSON.stringify(run(id,0,600)));console.log(JSON.stringify(run(id,1,600)));}}
// the landing step by itself
{const X=load();X.msgSet(()=>{});X.newGame({n:"us",size:1,map:"ld_normandy",auto:1,slots:{e:"de"},ld:{att:"p"}});const G=X.G;let a=0n,b=0n,n=0;const s0=X.ev("ld_step");
 X.ev("(()=>{const f=ld_step;globalThis.__ldT=0;ld_step=function(dt){const t=performance.now();f(dt);__ldT+=performance.now()-t;};})()");
 const t0=Date.now();while(!G.over&&G.t<600){X.step(.05);X.EV.length=0;X.nv_EV.length=0;n++;}
 console.log("ld_normandy 600s: whole tick",((Date.now()-t0)/n).toFixed(3),"ms, of which ld_step (with the ship and craft)",(X.ev("__ldT")/n).toFixed(3),"ms; regs",G.regs.length,"blds",G.blds.length);}
