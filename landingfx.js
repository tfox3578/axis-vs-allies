// Beach landings on the screen: the ship and her craft (navalfx.js draws them), obstacles and scenery, beach markers, the landing buttons,
// the testing mode switch. The rules are in landing.js, the models in landingmodels.js. Nothing here is needed to run a battle without a screen.
// It hooks into the game by wrapping a few of its functions (drawWorld, overlay, mini, commands, apply, select, pages, begin), so ui.js stays as it is.
const LFX={M:{},n:-1,sc:null,t:0,gap:null};
// the pools of thrown men and wreckage belong to whichever scene the naval effects were last started in
{const i0=nvfx_init;nvfx_init=function(sc,o){i0(sc,o);if(typeof SDFX!=="undefined"&&SDFX.menM)NFX.root.add(SDFX.menM,SDFX.debM);};}
const ldfx_me=()=>G&&G.ld?(G.ld.att==="p"?"att":"def"):null;
const LD_LV=["","Quiet","Defended","Strong"],LD_COL=["","#6fd14e","#e5c04a","#e0563c"];
// ---------- the scene ----------
// the lengths of trench as a net: points closer than half a metre are one, lengths that touch or cross are cut there. N: [x,y,ends,open], E: [a,b]
function ldfx_net(T){const N=[],E=[],at=(x,y)=>{let i=N.findIndex(n=>Math.hypot(n[0]-x,n[1]-y)<.6);if(i<0){N.push([x,y,[],0]);i=N.length-1;}return i;};
  let S=T.map(q=>{const a=at(q[0],q[1]),b=at(q[2],q[3]);if(q[5])N[b][3]=1;return[a,b];}).filter(q=>q[0]!==q[1]);
  for(let g=0,ch=1;ch&&g<400;g++){ch=0;out:for(let i=0;i<S.length;i++){const[a,b]=S[i],A=N[a],B=N[b],dx=B[0]-A[0],dy=B[1]-A[1],l2=dx*dx+dy*dy;
      for(let n=0;n<N.length;n++){if(n===a||n===b)continue;const u=((N[n][0]-A[0])*dx+(N[n][1]-A[1])*dy)/l2;if(u<=0||u>=1)continue;if(Math.hypot(A[0]+dx*u-N[n][0],A[1]+dy*u-N[n][1])<.9){S.splice(i,1,[a,n],[n,b]);ch=1;break out;}}
      for(let j=i+1;j<S.length;j++){const[c,d]=S[j];if(c===a||c===b||d===a||d===b)continue;const C=N[c],D=N[d],ex=D[0]-C[0],ey=D[1]-C[1],z=dx*ey-dy*ex;if(Math.abs(z)<1e-6)continue;const u=((C[0]-A[0])*ey-(C[1]-A[1])*ex)/z,v=((C[0]-A[0])*dy-(C[1]-A[1])*dx)/z;if(u<=0||u>=1||v<=0||v>=1)continue;const n=at(A[0]+dx*u,A[1]+dy*u);S.splice(j,1,[c,n],[n,d]);S.splice(i,1,[a,n],[n,b]);S=S.filter(q=>q[0]!==q[1]);ch=1;break out;}}}
  const seen={};for(const[a,b]of S){const k=Math.min(a,b)+"_"+Math.max(a,b);if(a===b||seen[k])continue;seen[k]=1;E.push([a,b]);}
  E.forEach(([a,b],i)=>{N[a][2].push([Math.atan2(N[b][1]-N[a][1],N[b][0]-N[a][0]),i,0]);N[b][2].push([Math.atan2(N[a][1]-N[b][1],N[a][0]-N[b][0]),i,1]);});for(const n of N)n[2].sort((p,q)=>p[0]-q[0]);return{N,E};}
// lay it: the walls follow the outline of the whole net, so where trenches meet the walls stop at the corner and the way through stays open
function ldfx_trench(L,put){for(const k of["twh0","twh1","twh2","twl0","twl1","twl2","tch","tcl","tf","tb","tn"])put["lo_"+k]=[];const{N,E}=ldfx_net(L.tr||[]),HW=1.27,W2=E.map(()=>[[0,0],[0,0]]),tr=E.map(()=>[0,0]);
  const wall=(p,q,nx,ny)=>{const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);if(l<.3)return;const n=Math.max(1,Math.round(l/.76)),hi=-ny*L.sg>.35?"h":"l",a=Math.atan2(ny,nx);for(let i=0;i<n;i++){const x=p[0]+dx*(i+.5)/n,y=p[1]+dy*(i+.5)/n;put["lo_tw"+hi+Math.min(2,hsh(x*9|0,y*9|0)*3.4|0)%3].push([x,y,a,1,0]);}};
  for(const n of N){const Q=n[2],m=Q.length;if(!m)continue;
    if(m===1){const a=Q[0][0],i=Q[0][1],e=Q[0][2],c=Math.cos(a),s=Math.sin(a),l=[n[0]-s*HW,n[1]+c*HW],r=[n[0]+s*HW,n[1]-c*HW];W2[i][e]=[l,r];tr[i][e]=0;if(!n[3]){wall([l[0]-c*.05,l[1]-s*.05],[r[0]-c*.05,r[1]-s*.05],-c,-s);for(const p of[l,r])put[-s*-L.sg>0?"lo_tch":"lo_tcl"].push([p[0],p[1],a,1,0]);}continue;}
    put.lo_tn.push([n[0],n[1],Q[0][0]+Math.PI/2,1,0]);
    for(let i=0;i<m;i++){const A=Q[i],B=Q[(i+1)%m];let th=B[0]-A[0];if(th<=0)th+=Math.PI*2;const h=th/2,l=Math.min(HW/Math.max(.12,Math.sin(h)),7),a=A[0]+h,p=[n[0]+Math.cos(a)*l,n[1]+Math.sin(a)*l],t=Math.max(0,l*Math.cos(h));
      W2[A[1]][A[2]][0]=p;W2[B[1]][B[2]][1]=p;tr[A[1]][A[2]]=Math.max(tr[A[1]][A[2]],t);tr[B[1]][B[2]]=Math.max(tr[B[1]][B[2]],t);
      if(Math.abs(th-Math.PI)>.3)put[-Math.sin(a)*L.sg>.2?"lo_tch":"lo_tcl"].push([p[0],p[1],a+Math.PI/2,1,0]);}}
  E.forEach(([a,b],i)=>{const A=N[a],B=N[b],t=Math.atan2(B[1]-A[1],B[0]-A[0]),c=Math.cos(t),s=Math.sin(t),[P,Q]=W2[i];wall(P[0],Q[1],-s,c);wall(P[1],Q[0],s,-c);
    {const l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.ceil(l/1.2));for(let j=0;j<n;j++)put.lo_tb.push([A[0]+c*l*(j+.5)/n,A[1]+s*l*(j+.5)/n,t+Math.PI/2,1,0]);}
    const l=Math.hypot(B[0]-A[0],B[1]-A[1]),u0=tr[i][0],u1=l-tr[i][1],d=u1-u0;if(d<.3)return;const n=Math.max(1,Math.round(d/.8));for(let j=0;j<n;j++){const u=u0+d*(j+.5)/n;put.lo_tf.push([A[0]+c*u,A[1]+s*u,t+Math.PI/2,1,0]);}});}
function ldfx_reset(){LFX.sc=SCN;LFX.M={};LFX.n=-1;LFX.gap=null;LFX.bp=null;nvfx_clear();nvfx_init(SCN,{});NFX.vis=null;NFX.sea=null;NFX.lodDist=520;NFX.crewDist=500;NFX.crewMax=12;if(!G.ld)return;
  // what lies between the beaches: reef heads in the shallows, reeds in the marsh, boats pulled up on a quiet Mediterranean shore
  const L=G.ld,M=G.M,r=rng(977+L.beaches.length),sea=-L.sg*Math.PI/2,put={lo_reef:[],lo_reeds:[],lo_hull:[]};
  for(const g of L.gaps){if(g.k==="reef")for(let x=g.x0;x<=g.x1;x+=13+r()*9){const p=ld_in(clamp(x,2,W-2),-(10+r()*34));put.lo_reef.push([p.x,p.y,r()*6.28,.8+r()*.7,0]);}
    if(g.k==="marsh")for(let x=g.x0;x<=g.x1;x+=8+r()*6){const p=ld_in(clamp(x,2,W-2),-6+r()*30);if(!blk(p.x,p.y)||ld_depth(p.x,p.y)<2)put.lo_reeds.push([p.x,p.y,r()*6.28,.8+r()*.6,0]);}}
  if(L.set==="me")for(const B of L.beaches)for(const s of[-1,1]){const p=ld_in(B.x+s*(B.w/2-8),5+r()*5);put.lo_hull.push([p.x,p.y,sea+1.2+r(),1.1,0]);}
  ldfx_trench(L,put);
  for(const k in put)if(put[k].length){const w=sc_bld(k);tileInst(w.g,w.m,put[k],{tile:170,top:4,rad:12,shadow:k!=="lo_reeds"});}}
// obstacles: one instanced mesh for each kind, rewritten when one of them goes
const ldfx_key=o=>{const st=G.ld.set;return o.k==="wire"?(st==="pa"||st==="su"?"lo_wirew":"lo_wire"):"lo_"+o.k+"_"+(BD["lo_"+o.k+"_"+st]?st:"at");};
function ldfx_obs(){const L=G.ld;const mk=(L.mines||[]).reduce((t,q)=>t+(q.f||L.def==="p"?1:0),0)+1000*(L.mines||[]).length;if(LFX.n===L.obs.length&&LFX.oid===L.oid&&LFX.mk===mk)return;LFX.mk=mk;LFX.n=L.obs.length;LFX.oid=L.oid;const sea=-L.sg*Math.PI/2,by={};if(!LFX.bp)LFX.bp=Object.keys(L.ry).length?G.blds.filter(b=>BL[b.k].ld===1).map(b=>[b.x,b.y,BL[b.k].r]):[];
  for(const o of L.obs){const key=ldfx_key(o),Q=by[key]=by[key]||[];if(o.k==="wire"){const u=8,n=Math.max(1,Math.round((o.l||u)/u));for(let i=0;i<n;i++){const x=o.x+(i-(n-1)/2)*u,s=ld_sh(G.M,clamp(x,0,W)),s0=ld_sh(G.M,clamp(o.x,0,W)),y=o.y+(s[1]-s0[1]);Q.push([x,y,sea,1.05,0]);}}
    else Q.push([o.x,o.y,o.k==="hog"?hsh(o.x|0,o.y|0)*6.28:sea+(hsh(o.id,3)-.5)*.5,o.k==="bag"?1.05:o.k==="hog"?.62+hsh(o.id,7)*.14:.6+hsh(o.id,7)*.15,o.k==="wobs"?-.12:0]);}
  if(L.mines&&L.mines.length){const Q=L.mines.filter(q=>q.f||L.def==="p").map(q=>[q.x,q.y,q.id,1,0]);if(Q.length)by.lo_mine=Q;}
  for(const key in LFX.M)if(!by[key])LFX.M[key].count=0;
  for(const key in by){const Q=by[key];let m=LFX.M[key];if(!m||m.cap<Q.length){if(m)SCN.remove(m);const w=sc_bld(key);m=LFX.M[key]=new THREE.InstancedMesh(w.g,w.m,Math.max(Q.length,4));m.cap=Math.max(Q.length,4);m.frustumCulled=false;m.castShadow=key!=="lo_wire"&&key!=="lo_wirew";m.receiveShadow=true;SCN.add(m);}
    Q.forEach(([x,y,a,s,h],i)=>m.setMatrixAt(i,comp(x,h,y,a,s)));m.count=Q.length;m.instanceMatrix.needsUpdate=true;}}
function ldfx_frame(dt){const L=G.ld;if(!L)return;if(LFX.sc!==SCN||!NFX.root||NFX.root.parent!==SCN)ldfx_reset();LFX.t+=dt;ldfx_obs();
  // things the rules report
  for(const e of EV){if(e.k==="ldobs"){for(let i=0;i<7;i++)FX.p("sm",e.x+R2(-2,2),.4,e.y+R2(-2,2),R2(-2,2),R2(2,5),R2(-2,2),1.2,2.6,1.1,[.42,.38,.3],.5);}
    else if(e.k==="ldramp"){for(let i=0;i<6;i++)FX.p("sm",e.x+R2(-2,2),.2,e.y+R2(-2,2),R2(-1,1),R2(1,3),R2(-1,1),1,2.2,.8,[.9,.94,.95],.5);if(typeof SND!=="undefined"&&SND.fx)SND.fx("splash",e.x,e.y,.3,.2);}}
  const g=G.paused?0:Math.min(.05,dt)*Math.min(2,G.speed);nvfx_frame(g,CAM);
  // ramps of the craft on the beach, and the men wading: a little white water round their legs
  for(const c of L.craft){const v=NFX.ships.get(c.id);if(v&&v.hi)shipRamp(v.hi,c.rf||0);}
  if(g>0)for(const R of G.regs)if(R.ldw&&G.t-(R.last??0)<60)for(const m of R.m)if(!(m.in>0)&&(m.ex||m.mv)&&ld_depth(m.x,m.y)<1.5&&Math.random()<g*5)FX.p("sm",m.x+R2(-.4,.4),.15,m.y+R2(-.4,.4),R2(-.5,.5),R2(.6,1.6),R2(-.5,.5),.5,1.3,.5,[.92,.96,.97],.55);
  if(UI.mode&&UI.mode.t==="ldbomb"&&mouse.in){const p=toMap(mouse.x,mouse.y);XH.put(p.x,p.y,LD.bomb.r+12,ld_reach(p.x,p.y)?.35:1);}}
{const d0=drawWorld;drawWorld=function(dt){if(G&&G.ld){try{ldfx_frame(dt);}catch(e){if(!LFX.err){LFX.err=1;console.error("landing fx",e);}}}return d0(dt);};}
// buildings that face the sea are turned by render.js from G.ld.ry (one marked line there)

// ---------- overlay: beach markers, the offshore line, where the Corps HQ may not go ----------
const ldfx_cnt=l=>[[l.pil,"small pillbox","es"],[l.mg,"main bunker","s"],[l.cas,"artillery casemate","s"],[l.mor,"mortar pit","s"]].filter(q=>q[0]).map(([n,t,e])=>n+" "+t+(n>1?e:"")).join(", ");
function ldfx_label(B){const L=G.ld,l=ld_left(B.i),n=l.pil+l.mg+l.cas,me=ldfx_me();return{t:B.n[0].toUpperCase()+B.n.slice(1)+" beach",s:n?ldfx_cnt(l)+" left":"Clear",c:n?LD_COL[B.lv]:"#9fd0ff",cur:L.cur===B.i,hot:me==="def"&&G.t-(L.warn[B.i]||-99)<60};}
function ldfx_overlay(){if(G.ld.air){LFX.hit=[];return;}const L=G.ld,x=OX,me=ldfx_me();x.save();x.textAlign="center";
  // offshore line
  x.strokeStyle="rgba(240,240,255,.55)";x.lineWidth=1.5;x.setLineDash([9,7]);x.beginPath();let pen=0;for(let X=0;X<=W;X+=40){const p=ld_in(X,-(LD.off-22)),[a,b,z]=toScreen(p.x,p.y,0);if(z>1){pen=0;continue;}pen?x.lineTo(a,b):x.moveTo(a,b);pen=1;}x.stroke();
  // the Corps HQ truck in hand: rings of the live beach defences
  const trk=me==="att"&&(UI.mode&&UI.mode.t==="deploy"&&UI.mode.k==="corps"||mine().some(R=>R.k==="#corps"));
  if(trk){x.strokeStyle="rgba(255,80,50,.8)";x.setLineDash([6,6]);for(const b of G.blds)if(BL[b.k].ld===1&&b.hp>0){x.beginPath();for(let i=0;i<=28;i++){const a=i/28*6.2832,[u,v]=toScreen(b.x+Math.cos(a)*LD.deny,b.y+Math.sin(a)*LD.deny,0);i?x.lineTo(u,v):x.moveTo(u,v);}x.stroke();}}
  if(UI.mode&&UI.mode.t==="ldbomb"){x.strokeStyle="rgba(255,120,60,.7)";x.setLineDash([3,6]);x.beginPath();pen=0;for(let X=0;X<=W;X+=40){const p=ld_in(X,LD.reach),[a,b,z]=toScreen(p.x,p.y,0);if(z>1){pen=0;continue;}pen?x.lineTo(a,b):x.moveTo(a,b);pen=1;}x.stroke();}
  x.setLineDash([]);LFX.hit=[];
  for(const B of L.beaches){const p=ld_in(B.x,-9),[a,b,z]=toScreen(p.x,p.y,6);if(z>1||a<-120||a>RN.w+120||b<-30||b>RN.h)continue;const q=ldfx_label(B);x.font="500 13px 'Barlow Condensed',Arial";const w2=x.measureText((q.hot?"Landing here. ":"")+q.s).width;x.font="700 15px 'Barlow Condensed',Arial";const w=Math.max(x.measureText(q.t).width,w2,96)+30,h=36;
    x.fillStyle=q.hot&&Math.sin(performance.now()/160)>0?"#5a1410e6":"#0c0e0de0";x.fillRect(a-w/2,b-h/2,w,h);x.fillStyle=q.c;x.fillRect(a-w/2,b-h/2,6,h);if(q.cur){x.strokeStyle="#ffe08a";x.lineWidth=2;x.strokeRect(a-w/2-1,b-h/2-1,w+2,h+2);}
    x.fillStyle="#ece6d3";x.fillText(q.t,a+3,b-3);x.font="500 13px 'Barlow Condensed',Arial";x.fillStyle=q.c;x.fillText((q.hot?"Landing here. ":"")+q.s,a+3,b+12);LFX.hit.push([a-w/2,b-h/2,w,h,B.i]);}
  // the ship: health under her, and what the guns are doing
  for(const s of ld_all().flatMap(Q=>[ld_shipOf(Q),ld_tpOf(Q.att)]).filter((q,i,A)=>q&&A.indexOf(q)===i)){const[a,b,z]=toScreen(s.x,s.y,14);if(z<1&&a>-80&&a<RN.w+80&&b>-20&&b<RN.h){const w=70;x.fillStyle="#000b";x.fillRect(a-w/2-1,b-1,w+2,6);x.fillStyle=L.att==="p"?"#6fd14e":"#d4513b";x.fillRect(a-w/2,b,w*clamp(s.hp/s.mx,0,1),4);SYMB.ship(x,a,b-4,s,s.s[0]==="p",1);}}
  x.restore();}
{const o0=overlay;overlay=function(){o0();if(G&&G.ld){try{ldfx_overlay();}catch(e){}}};}
{const m0=mini;mini=function(){m0();if(!(G&&G.ld)||!UI.mk)return;const[k,ox,oy,S]=UI.mk,x=$("mini").getContext("2d"),L=G.ld;x.save();x.translate(S/2,S/2);x.rotate(Math.PI/4);x.translate(-S/2,-S/2);
  for(const B of L.air?[]:L.beaches){const n=ld_left(B.i).L.length;x.fillStyle=n?LD_COL[B.lv]:"#9fd0ff";x.fillRect(ox+(B.x-B.w/2)*k,oy+(B.y-L.sg*3)*k-2,B.w*k,4);if(L.cur===B.i){x.strokeStyle="#ffe08a";x.lineWidth=1.5;x.strokeRect(ox+(B.x-B.w/2)*k-1,oy+(B.y-L.sg*3)*k-3,B.w*k+2,6);}}
  for(const s of ld_all().flatMap(Q=>[ld_shipOf(Q),ld_tpOf(Q.att)]))if(s){x.fillStyle=sideCol(s.s);x.fillRect(ox+s.x*k-7,oy+clamp(s.y,4,H-4)*k-2,14,4);}for(const c of L.craft){const q=nv_byId(nv_S().ships,c.id);if(q){x.fillStyle="#fff";x.fillRect(ox+q.x*k-1.5,oy+clamp(q.y,2,H-2)*k-1.5,3,3);}}x.restore();};}

// ---------- the landing buttons: shown to the attacker when nothing is selected ----------
function ldfx_cmds(){{const u=G.ld.cur==null&&ld_must();if(u&&u.q===ld_of("p"))G.ld.cur=u.b.i;}const L=G.ld,S=G.S.p,n=S.nat,C=[],add=(id,o)=>C.push({id,...o}),ship=ld_shipOf(),fr=ld_free(),B=L.cur!=null?L.beaches[L.cur]:null,noShip=ship?"":"The battleship is lost",tp=ld_tpOf("p"),noTp=tp?"":"The troop carrier is lost";
  for(const b of L.beaches){const l=ld_left(b.i);add("lb"+b.i,{ic:"flag",t:b.n[0].toUpperCase()+b.n.slice(1),n:"Land at the "+b.n+" beach",d:LD_LV[b.lv]+" beach. "+(l.L.length?ldfx_cnt(l)+" still standing.":"Its defences are gone.")+" The next craft go there, and the ship follows.",on:L.cur===b.i,no:ld_no("p",b.i),f:()=>{const e=ld_pick("p",b.i);if(e){msg(e);return;}const p=ld_in(b.x,10);RN.cx=p.x;RN.cy=p.y;}});}
  const pick=B?"":"Pick a beach first";
  for(const k of ld_kinds("p")){const r=RG[n][k],fw=ld_isFree(k),p=fw?0:price("p",k);add("lw"+k,{img:()=>regIcon(n,k),t:fw?"0":p,n:r.n,d:"Send wave: one landing craft takes this regiment to the beach. "+r.m.map(([u,c])=>c+" "+UN[n][u].n).join(", ")+".",s:(fw?"First wave: free. ":p+" money. ")+fr+" of "+L.pool.n+" craft ready",no:noTp||pick||why(fr>0,"No landing craft ready")||why(S.money>=p,"Not enough money"),f:()=>{const e=ld_send("p",k);e&&msg(e);}});}
  add("lhq",{img:()=>unitThumb(n,"truck"),t:"HQ",n:"Land the Corps HQ",d:"Once only. If it is lost, the landing has failed. It cannot unpack within "+LD.deny+" m of a live beach bunker or casemate.",s:"Free. Sent to the "+(B?B.n:"chosen")+" beach",no:noTp||pick||(L.hq?"The Corps HQ has been sent":"")||why(fr>0,"No landing craft ready"),f:()=>{const e=ld_send("p","#corps");e&&msg(e);}});
  const cd=Math.ceil(L.bomb.cd-G.t);add("lbomb",{ic:"ship",t:L.bomb.on?"Firing":cd>0?cd+"s":"Bombard",n:"Bombard",d:"Click the beach or the ground just behind it. The main guns fire "+LD.bomb.n+" salvos there. Not every shell hits, and they hurt your own men too. Left alone, the ship fires at beach defences your men have spotted.",s:"Ready every "+LD.bomb.cd+" seconds",no:noShip||(L.bomb.on?"The guns are firing":cd>0?"The guns are not ready":""),on:UI.mode?.t==="ldbomb",f:()=>mode({t:"ldbomb"})});
  add("lship",{ic:"eye",t:"Ship",n:"Look at the battleship",d:ship?"Hull "+Math.round(100*ship.hp/ship.mx)+"%. She bombards, the troop carrier beside her sends the craft.":"She is gone.",f:()=>{if(ship){if(ZM<1.6)setZoom(1.6);look(ship.x+14,ship.y+14);}}});
  if(tp&&tp!==ship)add("ltp",{ic:"eye",t:"Carrier",n:"Look at the troop carrier",d:"Hull "+Math.round(100*tp.hp/tp.mx)+"%. If she is sunk no more craft come, and what is ashore fights on.",f:()=>{if(ZM<1.6)setZoom(1.6);look(tp.x+14,tp.y+14);}});
  return[C,[]];}
{const c0=commands;commands=function(){if(G&&G.ld&&G.ld.att==="p"&&!G.test&&!(UI.team&&allies().length)&&!mine().length&&!curB())return ldfx_cmds();return c0();};}
{const a0=apply;apply=function(sx,sy,sh){const m=UI.mode;if(m&&m.t==="ldbomb"){const p=toMap(sx,sy),e=ld_bombard("p",p.x,p.y);if(e){msg(e);UI.bad={x:p.x,y:p.y,e,t:performance.now()};}else{UI.mode=null;ping(p.x,p.y,1);msg("The battleship is laying her guns on the target");}return;}return a0(sx,sy,sh);};}
// a click on a beach marker picks that beach
{const s0=select;select=function(sx,sy,add){if(G&&G.ld&&G.ld.att==="p"&&LFX.hit)for(const[x,y,w,h,i]of LFX.hit)if(sx>=x&&sx<=x+w&&sy>=y&&sy<=y+h){const e=ld_pick("p",i);if(e){msg(e);return true;}UI.sel.clear();UI.bld=0;msg("Landing at the "+G.ld.beaches[i].n+" beach");return true;}return s0(sx,sy,add);};}
// the end of the battle, in the words of a landing
{const o0=UI.over;UI.over=function(){const had=$("end");o0.call(UI);if(had||!G.ld)return;const p=$("end")&&$("end").querySelector("p");if(!p)return;const w=G.over==="win",att=G.ld.att==="p";p.textContent=att?(w?"The coast is yours: the enemy has no headquarters left.":G.ld.hq===3?"The Corps HQ was lost at sea. The landing has failed.":G.ld.hq===2?"Your Corps HQ is lost. The army ashore is routed.":"Thrown back into the sea. Nobody is left on the beach and there is no money for another wave."):(w?"The landing is beaten off.":"Your side has no headquarters left.");};}

// ---------- starting a landing ----------
// o: {map, att: nation that lands, def: nation that holds the coast, side: "att"|"def" (what the player plays), diff, set}
function ldfx_start(o){const me=o.side==="def"?o.def:o.att,foe=o.side==="def"?o.att:o.def;return begin(null,null,{n:me,g:o.g||0,diff:o.diff||"normal",size:1,slots:{e:foe},map:o.map,ld:{att:o.side==="def"?"e":"p",set:o.set||MAPS[o.map].ld||null}});}
{const b0=begin;begin=async function(...a){const r=await b0(...a);if(G&&G.ld&&!a[0]){ldfx_reset();const L=G.ld,B=L.beaches[L.beaches.length>>1],p=ld_in(B.x,L.att==="p"?-30:60);if(L.air)AIR.hello();else if(L.att==="p"){RN.cx=p.x;RN.cy=clamp(p.y,0,H);for(const d of[...$("msgs").children])if(/^Select your Corps HQ/.test(d.textContent))d.remove();msg("Pick a beach: click its marker or a beach button. Then send the craft in");msg("The fleet brings "+Math.round(G.S.p.money)+" money for the whole landing. There is no more until your Corps HQ is up");}else{msg("An enemy battleship lies offshore. The lookout will name the beach");}hud();}else if(G&&G.ld)ldfx_reset();return r;};}
// testing mode: the Land battle page gets a Landing switch
const LDN={ld_normandy:["us","de"],ld_zeeland:["uk","de"],ld_jutland:["uk","de"],ld_bight:["uk","de"],ld_oahu:["jp","us"],ld_peleliu:["us","jp"],ld_gela:["uk","it"],ld_salerno:["us","de"],guadalcanal:["us","jp"],buna:["us","jp"],leyte:["us","jp"]}; // who fought there: picked along with the coast
const LDT={on:0,map:"ld_normandy",att:"us",def:"de",side:"att",diff:"normal"};
function ldfx_test(P){const sw=el("<div class='pk s3' id='ldsw' style='margin:8px 0'><button data-v='0' class='"+(LDT.on?"":"on")+"'>Free testing<small>Place anything, no enemy</small></button><button data-v='1' class='"+(LDT.on?"on":"")+"'>Landing<small>A beach landing against the computer</small></button></div>"),tab=P.querySelector("#ttab");if(!tab)return;
  if(!LDT.on){tab.after(sw);sw.onclick=e=>{const b=e.target.closest("button");if(b){LDT.on=+b.dataset.v;pages("test");}};return;}
  const N=NAT,pk=(k,L,cls)=>"<div class='pk "+(cls||"s3")+"' data-l='"+k+"'>"+L.map(([v,t,s])=>'<button data-v="'+v+'" class="'+(String(LDT[k])===String(v)?"on":"")+'">'+t+(s?"<small>"+s+"</small>":"")+"</button>").join("")+"</div>",M=ld_maps(),st=MAPS[LDT.map].ld||"pa";
  const phone=typeof seaPhone==="function"&&seaPhone();
  P.innerHTML="<h2>Testing mode</h2>"+testTabs()+"<div id='ldslot'></div>"+(phone?"<p>Landings only run on a computer for now. Open the game there to try them.</p>":"<p>A battleship and a troop carrier lie offshore. The carrier sends landing craft to the beach you pick, the battleship bombards it. The defender holds bunkers, casemates and obstacles. The Corps HQ lands once.</p><h3>Coast</h3>"+pk("map",M.map(id=>[id,MAPS[id].n,LD.sets[MAPS[id].ld||"pa"].n+", "+MAPS[id].d]),"maps")+"<h3>You play</h3>"+pk("side",[["att","The landing","Battleship, landing craft, Corps HQ"],["def","The coast","Beach defences and a base inland"]])+"<h3>Landing nation</h3>"+pk("att",Object.keys(N).map(k=>[k,N[k].n]))+"<h3>Defending nation</h3>"+pk("def",Object.keys(N).filter(k=>N[k].s!==N[LDT.att].s).map(k=>[k,N[k].n]))+"<h3>Enemy skill</h3>"+pk("diff",Object.keys(DIFF).map(k=>[k,DIFF[k][0],DIFF[k][1]]))+"<div class='acts'><button class='big' id='goL'>Start the landing</button></div>")+'<div class="acts"><button class="big" id="cl">Back</button></div>';
  testTabsOn(P);P.querySelector("#ldslot").replaceWith(sw);sw.onclick=e=>{const b=e.target.closest("button");if(b){LDT.on=+b.dataset.v;pages("test");}};
  P.querySelectorAll("[data-l]").forEach(d=>d.onclick=e=>{const b=e.target.closest("button");if(!b)return;LDT[d.dataset.l]=b.dataset.v;if(d.dataset.l==="map"&&LDN[b.dataset.v])[LDT.att,LDT.def]=LDN[b.dataset.v];if(N[LDT.def].s===N[LDT.att].s)LDT.def=Object.keys(N).find(k=>N[k].s!==N[LDT.att].s);const y=P.scrollTop;pages("test");P.scrollTop=y;});
  if($("goL"))$("goL").onclick=()=>ldfx_start(LDT);$("cl").onclick=()=>P.hidden=true;}
{const p0=pages;pages=function(p){const r=p0(p);if(p==="test"&&!UI.tsea){if(NAT[LDT.def].s===NAT[LDT.att].s)LDT.def=Object.keys(NAT).find(k=>NAT[k].s!==NAT[LDT.att].s);ldfx_test($("panel"));}return r;};}
// world war: the battleship comes back from a landing with the damage she took, or not at all
if(typeof WW!=="undefined"&&WW.back){const b0=WW.back;WW.back=function(win){try{if(G&&G.ld&&G.ld.wid){if(!WS)WS=wLoad();const a=WS&&WS.ar.find(a=>a.id===G.ld.wid);if(a){const s=ld_shipOf();if(!s){wPrize(a,nat(G.ld.def));wKill(a);wLog(NAT[a.n].n+" loses "+(a.sp?"the "+wSpN(a.sp):"a battleship")+" to the coast guns",WS.pb?WS.pb.r:a.r);}else{const hp=s.hp/s.mx;if(hp>=.99)delete a.hp;else a.hp=Math.max(.05,Math.round(hp*100)/100);}}G.ld.wid=0;}}catch(e){console.error(e);}return b0.call(this,win);};}
// the hint in the middle of the bar while the attacker has no Corps HQ ashore
{const h0=hud;hud=function(){h0();if(!(G&&G.ld&&G.ld.att==="p"&&G.ld.hq<2))return;const d=$("cards")&&$("cards").querySelector(".info");if(d&&/^(Select your Corps HQ|There is no fleet|The airfield is yours)/.test(d.textContent))d.textContent=G.ld.air?AIR.info():"Pick a beach and send landing craft with the buttons on the right. Clear the beach defences, then land the Corps HQ. It lands only once.";};}
