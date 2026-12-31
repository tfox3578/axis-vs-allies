const {load}=require("./h.js");const X=load();
const id=process.argv[2]||"ld_normandy",att=process.argv[3]||"p",T=+(process.argv[4]||1500),verbose=process.argv[5];
const AX={ld_normandy:["us","de"],ld_peleliu:["us","jp"],ld_gela:["uk","it"],guadalcanal:["us","jp"]}[id]||["us","de"];
X.msgSet((t)=>{if(verbose)console.log((X.G?X.G.t.toFixed(0):0)+"s",t);});
let t0=Date.now();X.newGame({n:att==="p"?AX[0]:AX[1],size:1,map:id,auto:1,slots:{e:att==="p"?AX[1]:AX[0]},ld:{att}});const G=X.G,L=G.ld;
console.log("beaches",L.beaches.map(b=>b.n+" x"+b.x+" lv"+b.lv+" d"+b.d+" def"+b.bl.length).join(" | "),"obs",L.obs.length,"blds",G.blds.length,"W,H",X.W,X.H);
let n=0;const dt=.05;while(!G.over&&G.t<T){X.step(dt);X.EV.length=0;X.nv_EV.length=0;n++;
 if(verbose&&n%1200===0){const s=X.ld_shipOf();console.log(G.t.toFixed(0),"att regs",G.regs.filter(R=>R.s===L.att).length,"def regs",G.regs.filter(R=>R.s===L.def).length,"money",Math.round(G.S[L.att].money),Math.round(G.S[L.def].money),"left",L.beaches.map(b=>X.ld_left(b.i).L.length).join(","),"hq",L.hq,"ship",s?Math.round(s.hp):0,"cur",L.cur,"attB",G.blds.filter(b=>b.s===L.att).length);}}
console.log(id,"over",G.over,"t",G.t.toFixed(0),"hqT",L.hqT&&L.hqT.toFixed(0),"st",JSON.stringify(L.st),"ms/tick",((Date.now()-t0)/n).toFixed(3));
