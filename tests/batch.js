// node test/batch.js map n [dt] [seedTag]  -> one JSON line per battle + summary
const {load}=require("./h.js");
const id=process.argv[2]||"ld_normandy",N=+(process.argv[3]||10),dt=+(process.argv[4]||.1),diff=process.argv[5]||"normal",TMAX=+(process.argv[6]||2400);
const AX={ld_normandy:[["us","de"],["us","de"],["de","uk"],["de","uk"],["uk","de"],["uk","de"],["de","us"],["de","us"]],ld_peleliu:[["us","jp"],["us","jp"],["jp","us"],["jp","us"]],ld_gela:[["uk","it"],["uk","it"],["it","uk"],["it","uk"],["us","de"],["us","de"],["de","us"],["de","us"]],guadalcanal:[["us","jp"],["jp","us"]],buna:[["us","jp"]],leyte:[["us","jp"]]}[id]||[["us","de"]];
const R=[];const t00=Date.now();
for(let i=0;i<N;i++){const X=load();X.msgSet(()=>{});const ax=AX[i%AX.length],att=i%2?"e":"p";
  X.newGame({n:att==="p"?ax[0]:ax[1],size:1,map:id,auto:1,diff,slots:{e:att==="p"?ax[1]:ax[0]},ld:{att}});const G=X.G,L=G.ld;let n=0,firstHit=0,shipMin=1;
  const c=G.blds.find(b=>b.s===L.def&&b.k==="corps"),hp0=c.hp;
  while(!G.over&&G.t<TMAX){X.step(dt);X.EV.length=0;X.nv_EV.length=0;n++;if(!firstHit&&c.hp<hp0-50)firstHit=G.t;}
  const sh=X.ld_shipOf(),aw=G.over?((G.over==="win")===(att==="p")):null;
  const r={i,att:ax[0],def:ax[1],side:att,win:aw===null?"none":aw?"att":"def",t:Math.round(G.t),hqT:Math.round(L.hqT||0),hq:L.hq,pick:L.st.pick,lv:L.st.pick.map(p=>L.beaches[p].lv),t1:Math.round(L.st.t1||0),sent:L.st.sent,lostC:L.st.lostC,lostR:L.st.lostR,ship:sh?+(sh.hp/sh.mx).toFixed(2):0,firstHit:Math.round(firstHit),left:L.beaches.map(b=>X.ld_left(b.i).L.length),aB:G.blds.filter(b=>b.s===L.att).length,aR:G.regs.filter(q=>q.s===L.att).length,dR:G.regs.filter(q=>q.s===L.def).length,ms:+((Date.now()-t00)/1).toFixed(0)};
  R.push(r);console.log(JSON.stringify(r));}
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:0;},pc=(n,d)=>d?Math.round(100*n/d)+"%":"-";
const W=R.filter(r=>r.win==="att"),U=R.filter(r=>r.hqT>0),rep=R.filter(r=>r.win==="def"&&!r.hqT);
const by=lv=>{const Q=R.filter(r=>r.lv[0]===lv);return lv+":"+Q.length+" picked, "+pc(Q.filter(r=>r.win==="att").length,Q.length)+" won, hq "+med(Q.filter(r=>r.hqT).map(r=>r.hqT))+"s";};
console.log("SUMMARY",id,diff,"n",N,"att wins",pc(W.length,N),"def wins",pc(R.filter(r=>r.win==="def").length,N),"undecided",pc(R.filter(r=>r.win==="none").length,N),"| HQ unpacked in",pc(U.length,N),"median",med(U.map(r=>r.hqT)),"s | repelled",pc(rep.length,N),"| over<360s",R.filter(r=>r.win!=="none"&&r.t<360).length,"| median length",med(R.map(r=>r.t)),"| first beach",by(1),by(2),by(3),"| ship sunk",R.filter(r=>!r.ship).length,"craft lost avg",(R.reduce((t,r)=>t+r.lostC,0)/N).toFixed(1));
