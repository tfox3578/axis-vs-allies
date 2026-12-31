// headless loader: node test/xxx.js
const fs=require("fs"),vm=require("vm"),D=__dirname+"/..";
function load(extra=[]){const c={console,Math,JSON,performance:{now:()=>Number(process.hrtime.bigint())/1e6},module:{}};c.window=c;vm.createContext(c);
  const F=["data.js","maps.js","mapdata.js","jungledata.js","sim.js","drive.js","ai.js","navaldata.js","naval.js","landing.js","mapdata2.js","mapdata3.js","mapdata4.js","mapdata5.js","mapdata6.js","mapdata7.js","maprules2.js","aipace.js",...extra];
  let src="";for(const f of F)src+=fs.readFileSync(D+"/"+f,"utf8")+"\n;";
  src+="\n;this.X={get G(){return G;},newGame,step,EV,MAPS,MAPORD,NAT,BL,RG,UN,NV,nv_S,nv_EV,LD,ld_left,ld_shipOf,ld_send,ld_maps,econ,order,D,SS,rd,isT,en,nat,msgSet:f=>{msg=f;},get W(){return W;},get H(){return H;},ev:s=>eval(s)};";
  vm.runInContext(src,c,{filename:"game.js"});return c.X;}
module.exports={load};
