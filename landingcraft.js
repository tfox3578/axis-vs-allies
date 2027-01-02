// Landing craft as units on the screen: click and box selection, the card and the orders (another beach, turn back), the badge and health bar,
// and the load you can see: the regiment standing in the well deck, or the Corps HQ truck. The rules are in landing.js (ld_redirect, ld_recall),
// the sight of a craft is one marked line in vision() in sim.js. Loaded after landingfx.js; everything here starts with lcx_ / LCX.
// It hooks in by wrapping select, command, commands, hud, overlay, units, ldfx_reset and nvfx_shipView, and through two marked lines in ui.js
// (box selection and the Escape key).
const LCX={sel:new Set(),cs:"",dk:0,dt:0,
 sc:1.12,      // how large a craft is drawn (its own metres). Men ashore are drawn large, so the boat is a little larger than life too
 hqSc:1.3,     // the heavier craft with the Corps HQ: room for the truck and its trailer
 row:.9,col:.9,gap:1.0, // the men in the well: ranks this far apart once the ramp is down (the places ld_unload starts them from, so nothing jumps), and looser by gap on the run in
 floor:.38};   // height of the well deck in the model
UI.craft=LCX.sel;
const lcx_ship=id=>nv_byId(nv_S().ships,id),lcx_c=id=>G.ld.craft.find(c=>c.id===id),lcx_seen=s=>s.s[0]==="p"||sees("p",s.x,s.y);
// what is selected, as live ships: own craft that still obey, or anything
const lcx_list=()=>{const o=[];if(!(G&&G.ld))return o;for(const id of LCX.sel){const s=lcx_ship(id);if(nv_live(s))o.push(s);}return o;},lcx_own=()=>lcx_list().filter(s=>s.s==="p"&&s.k==="landing");
function lcx_tidy(){if(!LCX.sel.size)return;if(!(G&&G.ld)||UI.sel.size||UI.bld){LCX.sel.clear();return;}for(const id of[...LCX.sel]){const s=lcx_ship(id);if(!nv_live(s)||!lcx_seen(s))LCX.sel.delete(id);}}
const lcx_scale=c=>c&&c.k==="#corps"?LCX.hqSc:LCX.sc;
// the craft are drawn a little larger than the model; enemy craft only while one of ours sees them
{const v0=nvfx_shipView;nvfx_shipView=function(s){const v=v0(s);if(!v.lcx&&typeof G!=="undefined"&&G&&G.ld&&s.k==="landing"){v.lcx=1;v.sc=lcx_scale(lcx_c(s.id));}if(s.big&&!v.lcb){v.lcb=1;v.sc*=s.big;if(v.lo)v.lo.scale.multiplyScalar(s.big);}
  // alongside the carrier a boat is drawn in proportion to her, and comes up to the size of the men on the run in
  if(v.lcx){const t=ld_tpOf(s.s);let k=1;if(t&&t.k==="transport"){const u=clamp((Math.hypot(s.x-t.x,s.y-t.y)-14)/75,0,1);k=.56+.44*u*u*(3-2*u);}if(v.lck!==k){v.lck=k;v.o.scale.setScalar(k);}}return v;};}
{const r0=ldfx_reset;ldfx_reset=function(){r0();LCX.sel.clear();if(G&&G.ld)NFX.vis=s=>s.k!=="landing"||lcx_seen(s);};}

// ---------- picking ----------
// a click on the map: the hull with a generous margin, or the badge over it
function lcx_pick(sx,sy){const L=G.ld,p=toMap(sx,sy);let best=null,bd=1e9;const S=[...L.craft.map(c=>lcx_ship(c.id)),...ld_all().flatMap(Q=>[ld_shipOf(Q),ld_tpOf(Q.att)])];
  for(const s of S){if(!nv_live(s)||!lcx_seen(s))continue;const big=s.k!=="landing",c=Math.cos(s.a),n=Math.sin(s.a),dx=p.x-s.x,dy=p.y-s.y,al=dx*c+dy*n,ac=-dx*n+dy*c,hl=nv_len(s)/2*(big?1:1.2)+(big?0:2.5),hb=nv_beam(s)/2+(big?1:3),[a,b]=toScreen(s.x,s.y,big?14:6.5);
    const onB=!big&&Math.abs(sx-a)<17&&sy>b-36&&sy<b+2,d=Math.hypot(dx,dy)+(big?40:0)+(s.s==="p"?0:20);if((onB||Math.abs(al)<hl&&Math.abs(ac)<hb)&&d<bd){bd=d;best=s;}}return best;}
{const s0=select;select=function(sx,sy,add){if(!(G&&G.ld))return s0(sx,sy,add);if(s0(sx,sy,add)){LCX.sel.clear();return true;}const s=lcx_pick(sx,sy);if(!s){if(!add)LCX.sel.clear();return false;}
  const own=s.s==="p"&&s.k==="landing";UI.sel.clear();UI.bld=0;if(!add||!own||lcx_list().some(q=>!(q.s==="p"&&q.k==="landing")))LCX.sel.clear();if(add&&LCX.sel.has(s.id))LCX.sel.delete(s.id);else LCX.sel.add(s.id);
  const n=performance.now();if(own&&LCX.dk===1&&n-LCX.dt<350)for(const c of G.ld.craft)if(!c.un&&nv_live(lcx_ship(c.id)))LCX.sel.add(c.id);LCX.dk=own?1:0;LCX.dt=n;return true;};}
// the box (called from ui.js): regiments first; a box with only craft in it takes the craft
function lcx_box(x0,y0,x1,y1,add,regs){if(!(G&&G.ld))return;if(regs){LCX.sel.clear();return;}const Q=[];for(const c of G.ld.craft){const s=lcx_ship(c.id);if(!nv_live(s)||s.s!=="p")continue;const[a,b]=toScreen(s.x,s.y,1.5);if(a>x0&&a<x1&&b>y0&&b<y1)Q.push(s.id);}
  if(!Q.length)return;if(!add||lcx_list().some(q=>!(q.s==="p"&&q.k==="landing")))LCX.sel.clear();UI.sel.clear();UI.bld=0;Q.forEach(id=>LCX.sel.add(id));}

// ---------- orders ----------
function lcx_go(L,x,y){let ok=0,err="";const n=L.length;L.forEach((s,i)=>{const e=ld_redirect("p",s.id,x+(i-(n-1)/2)*13,y);if(e)err=e;else{ok++;const c=lcx_c(s.id);mark(c.bx,c.by);}});if(!ok&&err){msg(err);UI.bad={x,y,e:err,t:performance.now()};}return ok;}
function lcx_back(L){let ok=0,err="";for(const s of L){const e=ld_recall("p",s.id);if(e)err=e;else ok++;}if(ok)msg(ok>1?ok+" landing craft are turning back to the ship":"The landing craft is turning back to the ship");else if(err)msg(err);}
{const c0=command;command=function(sx,sy,run,sh){if(G&&G.ld&&LCX.sel.size&&!mine().length&&!curB()){const L=lcx_own();if(L.length&&G.ld.att==="p"){const p=toMap(sx,sy);lcx_go(L,p.x,p.y);}return;}return c0(sx,sy,run,sh);};}
const lcx_state=(c,s)=>{const L=G.ld,B=L.beaches[c.b];return c.st==="in"?"heading in to the "+B.n+" beach":c.st==="ramp"?(c.un?"on the "+B.n+" beach, men going ashore":"on the "+B.n+" beach, ramp going down"):c.rec&&!c.un?"turning back to the ship":"going back for more";};
const lcx_load=(c,n)=>c.un?"Empty":c.k==="#corps"?"Corps HQ truck":RG[n][c.k].n+", "+RG[n][c.k].m.reduce((t,q)=>t+q[1],0)+" men";
function lcx_cmds(){const L=G.ld,C=[],add=(id,o)=>C.push({id,...o}),A=lcx_list(),own=lcx_own();if(A.some(s=>s.k!=="landing"))return A[0].s==="p"&&L.att==="p"?ldfx_cmds():[[],[]];if(!own.length||L.att!=="p")return[[],[]];
  const cs=own.map(s=>lcx_c(s.id)).filter(Boolean),can=cs.filter(c=>!c.un&&c.st!=="ramp"&&c.st!=="back"),why0=can.length?"":cs.some(c=>!c.un&&c.st==="ramp")?"The ramp is already down":"This craft is empty";
  for(const b of L.beaches){const l=ld_left(b.i);add("lcb"+b.i,{ic:"flag",t:b.n[0].toUpperCase()+b.n.slice(1),n:"Make for the "+b.n+" beach",d:LD_LV[b.lv]+" beach. "+(l.L.length?ldfx_cnt(l)+" still standing.":"Its defences are gone.")+" The craft changes course and lands there. A right click on a beach does the same and lets you pick the spot.",on:can.length>0&&can.every(c=>c.b===b.i&&!c.rec),no:why0,f:()=>{lcx_go(can.map(c=>lcx_ship(c.id)),b.x,b.y);}});}
  add("lcback",{ic:"back",t:"Back",n:"Turn back",d:"The craft takes its load back to the ship. Once alongside, the regiment is ready again: money paid for it comes back, a free one is free again, the Corps HQ can be sent again. A craft that is hit on the way is lost with its men.",s:"Only while it is afloat with the ramp up",on:can.length>0&&can.every(c=>c.rec),no:why0||(ld_tpOf("p")?"":"The troop carrier is lost")||(can.every(c=>c.rec)?"Already on the way back":""),f:()=>lcx_back(can.filter(c=>!c.rec).map(c=>lcx_ship(c.id)))});
  add("lclook",{ic:"eye",t:"Look",n:"Look at the craft",d:"Moves the view to the landing craft.",f:()=>{const s=own[0];look(s.x+10,s.y+10);}});
  return[C,[]];}
{const c0=commands;commands=function(){if(G&&G.ld&&LCX.sel.size&&!G.test&&!(UI.team&&allies().length)&&!mine().length&&!curB()){lcx_tidy();if(LCX.sel.size)return lcx_cmds();}return c0();};}

// ---------- the card ----------
const lcx_thumb=(n,hq)=>thumb("pLC"+n,()=>{const g=shipObj(n,"landing",{flag:false});shipRamp(g,0);return g;});
function lcx_card(){const A=lcx_list(),bar=(v,c)=>'<div class="bh '+c+'"><b style="width:'+clamp(v*100,0,100).toFixed(0)+'%"></b></div>';let T="",C="";if(!A.length)return null;const L=G.ld;
  if(A.length===1){const s=A[0],n=s.n,own=s.s==="p";
    if(s.k==="transport"){T="<span>"+NAT[n].adj+" troop carrier</span><small>Hull "+Math.round(s.hp)+" / "+s.mx+(own?", "+Math.max(0,ld_free())+" of "+L.pool.n+" craft ready":"")+"</small>";
      C='<div class="card" data-lc="'+s.id+'" style="overflow:hidden"><img alt="" style="transform:scale(1.6);transform-origin:50% 52%" src="'+thumb("shipTP"+n,()=>shipObj(n,"transport",{flag:false,shadow:false}))+'">'+bar(s.hp/s.mx,"")+"</div>"+'<div class="info">'+(own?"She sends the landing craft, four at a time. A boat can go again when she is back. If the carrier is sunk no more craft come.":"She sends the enemy landing craft. Sink her and no more will come.")+"</div>";}
    else if(s.k!=="landing"){T="<span>"+NAT[n].adj+" battleship</span><small>Hull "+Math.round(s.hp)+" / "+s.mx+(own?", "+(L.bomb.on?"guns firing on your order":L.bomb.cd>G.t?"guns ready in "+Math.ceil(L.bomb.cd-G.t)+"s":"guns ready")+"":"")+"</small>";
      C='<div class="card" data-lc="'+s.id+'" style="overflow:hidden"><img alt="" style="transform:scale(1.6);transform-origin:50% 52%" src="'+thumb("shipBB"+n,()=>shipObj(n,"battleship",{flag:false,shadow:false}))+'">'+bar(s.hp/s.mx,"")+"</div>"+'<div class="info">'+(own?"Her guns bombard the beach and what lies behind it. The landing craft come from the troop carrier beside her.":"The enemy flagship. Coast artillery in casemates can reach her.")+"</div>";}
    else{const c=lcx_c(s.id);if(!c)return null;const full=!c.un;T="<span>"+NAT[n].adj+" landing craft</span><small>Hull "+Math.round(s.hp)+" / "+s.mx+", "+lcx_state(c,s)+"</small>";
      C='<div class="card" data-lc="'+s.id+'" style="overflow:hidden"><img alt="" style="transform:scale(1.75);transform-origin:50% 52%" src="'+lcx_thumb(n)+'">'+bar(s.hp/s.mx,"")+"</div>";
      if(full&&(own||true)){if(c.k==="#corps")C+='<div class="card"><img alt="" src="'+unitThumb(n,"truck")+'">'+bar(1,"")+"</div>";else for(const[u,k]of RG[n][c.k].m)for(let i=0;i<k;i++)C+='<div class="card"><img alt="" src="'+unitThumb(n,u)+'">'+bar(1,"")+"</div>";}
      C+='<div class="info">'+(full?"Carries: "+lcx_load(c,n)+". ":"Empty. ")+(own&&full&&c.st!=="ramp"?"Right click a beach to land there.":own&&full?"":own?"It takes the next wave when it is back at the ship.":"")+"</div>";}}
  else{T="<span>"+A.length+" landing craft</span><small>Click a card to pick one. Right click a beach to land there</small>";C=A.map(s=>{const c=lcx_c(s.id);return'<button class="card x" data-lc="'+s.id+'" title="'+(c?lcx_load(c,s.n):"")+'"><img alt="" src="'+(c&&!c.un?(c.k==="#corps"?unitThumb(s.n,"truck"):regIcon(s.n,c.k)):lcx_thumb(s.n))+'">'+bar(s.hp/s.mx,"")+"</button>";}).join("");}
  return[T,C];}
{const h0=hud;hud=function(){if(G&&G.ld)lcx_tidy();const q=G&&G.ld&&LCX.sel.size?lcx_card():null;if(!q&&LCX.cs){LCX.cs="";CSg="";}h0();if(!q)return;const cs=q[0]+q[1];if(cs!==LCX.cs||!$("cards").querySelector("[data-lc]")){LCX.cs=cs;$("title").innerHTML=q[0];$("cards").innerHTML=q[1];}};}
if(typeof document!=="undefined"&&$("cards"))$("cards").addEventListener("click",e=>{const c=e.target.closest("[data-lc]");if(c&&c.tagName==="BUTTON"){LCX.sel.clear();LCX.sel.add(+c.dataset.lc);hud();}});

// ---------- overlay: badge, health, the selection, where she is going ----------
function lcx_overlay(){const L=G.ld,x=OX;x.save();x.textAlign="center";
  for(const c of L.craft){const s=lcx_ship(c.id);if(!nv_live(s)||!lcx_seen(s))continue;const own=s.s[0]==="p",sl=LCX.sel.has(s.id),[a,b,z]=toScreen(s.x,s.y,6.5);if(z>1||a<-40||a>RN.w+40||b<-30||b>RN.h+30)continue;
    if(sl){ // a ring on the water round the hull, and the way to the beach
      const r=nv_len(s)*.62*(lcx_scale(c));x.strokeStyle=own?"#7dff6a":"#ff8a6a";x.lineWidth=2;x.beginPath();for(let i=0;i<=36;i++){const t=i/36*6.2832,[u,v]=toScreen(s.x+Math.cos(t)*r,s.y+Math.sin(t)*r,.1);i?x.lineTo(u,v):x.moveTo(u,v);}x.stroke();
      if(own&&!c.un&&c.st==="in"){const[p,q,zz]=toScreen(c.bx,c.by,0),[a0,b0]=toScreen(s.x,s.y,.1);if(zz<1){x.strokeStyle="#d9f0c0";x.lineWidth=1.3;x.setLineDash([5,6]);x.beginPath();x.moveTo(a0,b0);x.lineTo(p,q);x.stroke();x.setLineDash([]);x.beginPath();x.arc(p,q,4,0,6.3);x.stroke();}}}
    // the badge: a boat, with the load marked in it
    const pc=SYMB.pic,w=pc?38:27,h=pc?27:18,X=a-w/2,Y=b-h-13;if(pc)SYMB.boat(x,a,Y,s,c);else{x.fillStyle=sideCol(s.s);x.fillRect(X-2,Y-2,w+4,h+4);x.fillStyle=own?"#dfe8d2":"#f0d8ce";x.fillRect(X,Y,w,h);x.strokeStyle="#111";x.fillStyle="#111";x.lineWidth=1.3;
    x.beginPath();x.moveTo(X+4,Y+7);x.lineTo(X+w-4,Y+7);x.lineTo(X+w-7,Y+14);x.lineTo(X+6,Y+14);x.closePath();x.stroke();x.beginPath();x.moveTo(X+w-4,Y+7);x.lineTo(X+w-2,Y+3);x.stroke();
    if(!c.un){if(c.k==="#corps"){x.font="700 9px 'Barlow Condensed',Arial";x.fillText("HQ",a-1,Y+7);}else for(let i=0;i<3;i++)x.fillRect(X+7+i*4.5,Y+3,2.4,4);}}
    if(sl){x.strokeStyle="#fff";x.lineWidth=2;x.strokeRect(X-3,Y-3,w+6,h+6);}
    x.fillStyle="#000c";x.fillRect(X-2,Y+h+3,w+4,4.5);x.fillStyle=own?"#6fd14e":"#d4513b";x.fillRect(X-1,Y+h+4,(w+2)*clamp(s.hp/s.mx,0,1),2.5);}
  for(const sh of ld_all().flatMap(Q=>[ld_shipOf(Q),ld_tpOf(Q.att)]).filter((q,i,A)=>q&&A.indexOf(q)===i&&LCX.sel.has(q.id))){const c=Math.cos(sh.a),n=Math.sin(sh.a),hl=nv_len(sh)/2+3,hb=nv_beam(sh)/2+3;x.strokeStyle=sh.s[0]==="p"?"#7dff6a":"#ff8a6a";x.lineWidth=2;x.beginPath();[[hl,hb],[hl,-hb],[-hl,-hb],[-hl,hb],[hl,hb]].forEach(([u,v],i)=>{const[p,q]=toScreen(sh.x+c*u-n*v,sh.y+n*u+c*v,.1);i?x.lineTo(p,q):x.moveTo(p,q);});x.stroke();}
  x.restore();}
{const o0=overlay;overlay=function(){o0();if(G&&G.ld){try{lcx_overlay();}catch(e){if(!LCX.err){LCX.err=1;console.error("craft overlay",e);}}}};}

// ---------- the load in the well ----------
const lcx_M=new THREE.Matrix4(),lcx_L=new THREE.Matrix4(),lcx_Q=new THREE.Quaternion(),lcx_E=new THREE.Euler(),lcx_P=new THREE.Vector3(),lcx_S=new THREE.Vector3(),lcx_IA=[0,0,0,0];
const lcx_h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};
// the men of regiment k in the order addR makes them: their unit keys
const lcx_ROS={};const lcx_roster=(n,k)=>lcx_ROS[n+k]||(lcx_ROS[n+k]=RG[n][k].m.flatMap(([u,c])=>Array(c).fill(u)));
// a coxswain at the wheel, put into the craft once
function lcx_crew(v,s){const U=v.hi.userData;if(U.lcx||typeof nvfx_manGeo!=="function")return;U.lcx=1;
  // an unseen lid just above the deck boards, drawn before the sea, so that no water shows inside the craft
  {const lid=new THREE.Mesh(new THREE.PlaneGeometry(9.15,3.1).rotateX(-Math.PI/2).translate(1.975,.7,0),NFX.mat.lcLid||(NFX.mat.lcLid=new THREE.MeshBasicMaterial({colorWrite:false,transparent:true,depthWrite:true})));lid.renderOrder=-2;lid.castShadow=false;lid.name="lid";U.body.add(lid);}
  const F=LCX_FIT[s.n]||LCX_FIT.us,P=F.cox;if(!P)return;const m=new THREE.Mesh(nvfx_manGeo(s.n,0),NFX.mat.crew||(NFX.mat.crew=new THREE.MeshLambertMaterial({vertexColors:true})));m.position.set(P[0],P[1],P[2]);m.rotation.y=P[3];m.scale.setScalar(1.12);m.name="cox";U.body.add(m);}
// life on the battleship: besides the men at the rails and guns, sailors walk up and down the decks
function lcx_deck(){const s=ld_shipOf(),v=s&&NFX.ships.get(s.id);if(!v||!v.hi||!v.hi.visible||!v.o.visible)return;const U=v.hi.userData;if(!U.walk){const P=[],M=new THREE.Matrix4(),V=new THREE.Vector3();for(const m of U.life||[])for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);V.setFromMatrixPosition(M);P.push([V.x,V.y,V.z]);}if(!P.length||typeof nvfx_manGeo!=="function")return;
    const lo=Math.min(...P.map(p=>p[1]))+3,Q=P.filter(p=>p[1]<lo&&Math.abs(p[2])>3),W=[];for(let i=0;i<Q.length&&W.length<20;i++)W.push([Q[i][0]+R2(-5,5),Q[i][1],Q[i][2]-Math.sign(Q[i][2])*R2(1.1,2.2),R2(5,13),R2(.09,.17),R2(0,6.28)]);
    const m=new THREE.InstancedMesh(nvfx_manGeo(s.n,0),NFX.mat.crew||(NFX.mat.crew=new THREE.MeshLambertMaterial({vertexColors:true})),W.length);m.frustumCulled=false;m.name="walk";U.walk={W,m};U.body.add(m);}
  const{W,m}=U.walk,t=NFX.t;m.visible=v.d<NFX.crewDist&&!(s.sink>0);if(!m.visible)return;W.forEach(([x,y,z,l,w,o],i)=>{const u=t*w+o,k=Math.asin(Math.sin(u))/1.5708,d=Math.cos(u)>0?1:-1;lcx_L.makeRotationY(d>0?0:Math.PI);lcx_L.setPosition(x+k*l,y+Math.abs(Math.sin(t*5+i))*.07,z);m.setMatrixAt(i,lcx_L);});m.instanceMatrix.needsUpdate=true;}
function lcx_draw(dt){const L=G.ld;if(!L||!NFX.ships)return;lcx_deck();const t=NFX.t,sg=L.sg;
  for(const c of L.craft){const s=lcx_ship(c.id),v=NFX.ships.get(c.id);if(!v||!v.hi||!nv_live(s)||!v.o.visible)continue;lcx_crew(v,s);
    const U=v.hi.userData,B=U.body,sc=v.hi.scale.x,mv=Math.abs(s.v);
    // white water: the bow shoulders it aside, spray comes over the ramp in a head sea
    if(dt>0&&mv>1.5&&s.v>0){const cs=Math.cos(s.a),sn=Math.sin(s.a),bx=s.x+cs*6.6*sc,by=s.y+sn*6.6*sc,k=mv/LD.craftSp;
      if(Math.random()<dt*22*k){const e=Math.random()<.5?1:-1,o=R2(.6,2.1)*sc;FX.p("sm",bx-sn*o*e-cs*R2(0,1.5),.25,by+cs*o*e-sn*R2(0,1.5),-sn*e*R2(1.5,3.2)+cs*1.2,R2(.8,2.2),cs*e*R2(1.5,3.2)+sn*1.2,.7,2.1,.75,[.93,.96,.97],.6);}
      if(Math.random()<dt*2.2*k)for(let i=0;i<5;i++)FX.p("sm",bx+R2(-1,1),R2(1.2,2.6),by+R2(-1,1),-cs*R2(1,3)+R2(-1,1),R2(2.2,4.2),-sn*R2(1,3)+R2(-1,1),.5,1.6,.7,[.95,.97,.98],.5,-7);}
    if(c.un)continue;B.updateWorldMatrix(true,false);const W0=B.matrixWorld,rf=c.st==="ramp"?(c.rf||0):0,e=rf*rf*(3-2*rf),own=s.s[0]==="p";
    if(c.k==="#corps"){ // the truck and its trailer, lashed down in the well
      const n=s.n,g=model(n,"truck"),S=VS/sc,f=LD.well[1]/sc,y=(LCX.floor+.02)*(1-e);lcx_L.makeScale(S,S,S).setPosition(f,y,0);lcx_M.multiplyMatrices(W0,lcx_L);const hm=!!g.h.attributes.aM;put(pool("v|"+n+"truck",g.h,g.mh,hm&&"v"),lcx_M,hm?lcx_IA:0);
      if(g.t){lcx_L.makeScale(S,S,S).setPosition(f+g.at[0]*S,y+g.at[1]*S,g.at[2]*S);lcx_M.multiplyMatrices(W0,lcx_L);put(pool("t|"+n+"truck",g.t,g.mt),lcx_M);}
      const tr=trailer(n,"corps"),tm2=!!tr.g.attributes.aM;lcx_L.makeScale(S,S,S).setPosition(f-5.9*S,y,0);lcx_M.multiplyMatrices(W0,lcx_L);put(pool("tr|"+n+"corps",tr.g,tr.m,tm2&&"v"),lcx_M,tm2?lcx_IA:0);continue;}
    const n=s.n,R=lcx_roster(n,c.k),S=SS_/sc,y=LCX.floor*(1-e)-.02;
    for(let i=0;i<R.length;i++){const u=UN[n][R[i]],row=i/3|0,h=lcx_h(c.id,i),h2=lcx_h(i,c.id+7),low=rf<.25&&(h<.3||row===0&&h<.75)&&u.mdl!=="off"&&u.mdl!=="mg"&&u.mdl!=="at";
      // they stand to the roll of the boat: knees give, shoulders sway a little against it
      const sw=Math.sin(t*1.3+h*6.28)*.035*(1-e),nd=Math.sin(t*.9+h2*6.28)*.03*(1-e);lcx_E.set(sw-B.rotation.x*.5,(h2-.5)*.5*(1-e),nd-B.rotation.z*.5,"YXZ");lcx_Q.setFromEuler(lcx_E);
      lcx_P.set((LD.well[0]-.15*(1-e)-row*(LCX.row+LCX.gap*(1-e))+(h-.5)*.2*(1-e))/sc,y,(-sg*(i%3-1)*(LCX.col+.1*(1-e))+(h2-.5)*.16*(1-e))/sc);lcx_L.compose(lcx_P,lcx_Q,lcx_S.set(S,S,S));lcx_M.multiplyMatrices(W0,lcx_L);
      lcx_IA[0]=h*6+t*5;lcx_IA[1]=rf>0&&rf<1?.45*Math.sin(rf*Math.PI):0;lcx_IA[2]=0;lcx_IA[3]=lcx_IA[0];put(solPool(n,u.mdl,low?"kneel":"run"),lcx_M,lcx_IA);}
    lcx_IA[0]=lcx_IA[1]=lcx_IA[2]=lcx_IA[3]=0;}}
{const u0=units;units=function(dt){u0(dt);if(G&&G.ld){try{lcx_draw(dt);}catch(e){if(!LCX.err2){LCX.err2=1;console.error("craft load",e);}}}};}

// ---------- the craft of each navy ----------
// One hull for all (the game's numbers do not change); the fittings on it follow each navy's own boats. Where the coxswain stands: cox [x,y,z,turn], 0 = out of sight.
// us: LCVP and LCM: open armoured steering position to port, two machine gun tubs aft (the model as ships.js builds it)
// uk: LCA: armoured decks over the troop benches, steering shelter forward to starboard, Bren shelter to port, Lewis gun aft, low and quiet
// de: Pionierlandungsboot and Siebel ferry practice: a wheelhouse right aft with a light gun on its roof
// jp: Daihatsu: open helm behind a steel shield, engine box, a machine gun in the bow
// it: motozattera practice: a low conning position with a screen, one gun tub on the centre line aft
// su: Black Sea and Baltic tenders: a small plank and steel cabin to starboard, a heavy machine gun on a pedestal behind a shield
const LCX_FIT={
 us:{cox:[-3.52,1.77,-1.15,0]},
 uk:{noTubs:1,noShelter:1,cox:[4.38,1.2,-1.84,0],fit:(k,q)=>{for(const e of[1,-1]){k.box("sup",6.9,.05,.5,(q.XB+4.4)/2,1.79,(q.WZ-.22)*e);k.box("sup",6.9,.3,.04,(q.XB+4.4)/2,1.63,(q.WZ-.46)*e);}
   k.cham("sup",1.05,.8,.62,4.55,q.gy(4.55)+.4,-1.84,.05);k.box("black",.02,.07,.34,5.08,q.gy(4.55)+.58,-1.84);k.box("black",.3,.07,.02,4.6,q.gy(4.55)+.58,-2.16);k.cham("sup",.5,.05,.5,4.4,q.gy(4.55)+.83,-1.84,.02);
   k.cham("sup",.85,.55,.62,4.65,q.gy(4.65)+.28,1.84,.05);k.mg(4.9,q.gy(4.9)+.78,1.84,{pin:1,ry:0,rz:.12,l:.6});
   k.cham("sup",2.1,.55,1.5,-5.1,2.02,-.55,.06);k.vent(-3.5,1.75,-1.5,.9,.2);k.vent(-3.5,1.75,1.5,.9,.2);k.mg(-6.2,2.55,1.25,{pin:1,ry:2.6,rz:.3,l:.7});k.turn("metal",[-6.2,1.77,1.25],"y",[[0,.09],[.78,.06]],6);
   k.turn("white",[-4.02,2.05,-.55],"x",[[-.04,.28],[.04,.28],[.04,.18],[-.04,.18]],10);}},
 de:{noTubs:1,noShelter:1,cox:0,fit:(k,q)=>{const o=sh_rr(-5.95,-3.75,1.32,.12,.12);k.house("sup",o,1.75,3.6,{top:"deckP",ov:.12});k.band("glass",o,3.0,3.4,{w:.62,off:.02,gap:.14,keep:1});k.door(-5.0,1.75,1.32,1);
   k.wall("sup",sh_rr(-5.8,-4.2,1.0,.1,.1),3.72,4.22,{th:.04});k.mg(-4.9,4.35,0,{pin:1,ry:.4,rz:.3,l:.8});k.turn("metal",[-4.9,3.72,0],"y",[[0,.1],[.62,.06]],6);
   k.rod("steel",[-5.9,3.7,-1.1],[-5.9,5.3,-1.1],.03);k.rod("steel",[-5.9,5.0,-1.1],[-5.9,5.0,-.5],.015);for(const e of[1,-1]){k.turn("white",[-4.85,2.6,1.42*e],"z",[[-.04,.3],[.04,.3],[.04,.19],[-.04,.19]],10);k.vent(-6.5,1.75,1.3*e,.8,.2);}
   k.pipe("rust",[[-6.2,3.7,.9],[-6.2,4.5,.9]],.09,6);k.box("wood",1.0,.45,.7,-3.2,1.98,-1.2);}},
 jp:{noTubs:1,noShelter:1,cox:[-4.82,1.77,0,0],fit:(k,q)=>{k.cham("sup",.06,1.3,1.5,-4.2,2.4,0,.02);for(const e of[1,-1])k.box("sup",.55,1.3,.05,-4.46,2.4,.76*e);k.box("black",.02,.07,.5,-4.16,2.78,0);
   k.at([-4.4,2.6,0],()=>{k.turn("metal",[0,0,0],"x",[[-.02,.26],[.02,.28],[.02,.22],[-.02,.22]],10);for(let i=0;i<3;i++)k.rod("metal",[0,0,0],[0,Math.cos(i*2.09)*.24,Math.sin(i*2.09)*.24],.015);k.rod("metal",[0,0,0],[.18,-.5,0],.03);},0,.3);
   k.cham("sup",1.5,.6,1.3,-6.05,2.05,0,.06);for(let i=0;i<5;i++)k.box("dark",.05,.2,1.0,-6.6+i*.26,2.1,0);k.pipe("rust",[[-6.3,2.35,-.45],[-6.3,3.0,-.45]],.07,6);
   k.mg(5.3,q.gy(5.3)+.85,-1.82,{pin:1,ry:0,rz:.15,l:.75});k.turn("metal",[5.3,q.gy(5.3),-1.82],"y",[[0,.09],[.8,.06]],6);k.box("sup",.04,.5,.6,5.5,q.gy(5.3)+.8,-1.82);
   for(const e of[1,-1])k.bar("wood",[-3.4,1.9,1.2*e],[-1.0,1.9,1.2*e+.0],.05,.05,5);k.box("wood",.8,.4,.6,-3.2,1.97,-1.0);k.turn("rope",[-3.3,1.77,.9],"y",[[0,.4],[.07,.46],[.14,.4],[.14,.2],[0,.2]],10);}},
 it:{noTubs:1,noShelter:1,cox:[-4.62,1.77,-.45,0],fit:(k,q)=>{const o=sh_rr(-4.15,-3.2,1.25,.14,.14);k.house("sup",o,1.75,2.85,{top:"deckP",ov:.08});k.band("glass",o,2.95,3.35,{w:.6,off:-.06,gap:.1,keep:1,i0:0});
   for(const z of[-1.2,0,1.2])k.rod("steel",[-3.25,2.95,z],[-3.25,3.4,z],.02);k.rod("steel",[-3.25,3.4,-1.2],[-3.25,3.4,1.2],.02);
   k.tub(-5.95,1.75,0,.78,.82,{n:14,th:.04,fl:.02});k.turn("metal",[-5.95,1.77,0],"y",[[0,.12],[.8,.07]],6);k.mg(-5.95,2.8,0,{pin:1,ry:.3,rz:.3,l:.85});
   for(const e of[1,-1]){k.vent(-4.9,1.75,1.55*e,.85,.2);k.turn("white",[-3.68,2.3,1.36*e],"z",[[-.04,.28],[.04,.28],[.04,.18],[-.04,.18]],10);}k.pipe("rust",[[-4.75,1.75,.95],[-4.75,3.2,.95]],.08,6);}},
 su:{noTubs:1,noShelter:1,cox:[-3.62,1.77,-1.1,0],fit:(k,q)=>{const o=sh_rr(-4.25,-2.95,.72,.06,.06).map(p=>[p[0],p[1]-1.1]);k.wall("wood",o,1.75,3.78,{th:.05,skip:i=>{const a=o[i],b=o[(i+1)%o.length];return a[0]<-4.1&&b[0]<-4.1;}});k.loft("sup",[[sh_off(o,.1),3.78],[sh_off(o,.06),3.85]]);k.face("sup",sh_off(o,.1).map(p=>V3(p[0],3.855,p[1])),V3(0,1,0));
   k.box("glass",.02,.36,.9,-2.93,3.3,-1.1);k.box("glass",.7,.36,.02,-3.55,3.3,-1.83);k.box("glass",.7,.36,.02,-3.55,3.3,-.37);
   k.turn("metal",[-5.6,1.75,1.1],"y",[[0,.3],[.06,.3],[.1,.09],[1.0,.07]],8);k.mg(-5.6,2.95,1.1,{pin:1,ry:.5,rz:.25,l:.95});k.box("sup",.04,.55,.75,-5.3,2.95,1.25,0,.5);
   k.cham("sup",1.6,.5,1.3,-5.6,2.0,-.75,.05);k.pipe("rust",[[-6.3,2.2,-.75],[-6.3,3.3,-.75]],.1,6);k.box("wood",.9,.5,.6,-3.3,2.0,.9);k.box("wood",.6,.4,.5,-3.3,2.45,.95,0,.3);
   for(const e of[1,-1])k.turn("white",[-1.0,1.5,2.2*e],"z",[[-.04,.28],[.04,.28],[.04,.18],[-.04,.18]],10);k.turn("rope",[-6.4,1.77,.2],"y",[[0,.4],[.07,.46],[.14,.4],[.14,.2],[0,.2]],10);}}};
if(typeof sh_BLD!=="undefined"&&sh_BLD.landing&&!sh_BLD["us|landing"]){const b0=sh_BLD.landing;sh_BLD.landing=(V)=>b0(V||LCX_FIT.us);for(const n in LCX_FIT)sh_BLD[n+"|landing"]=()=>{const d=b0(LCX_FIT[n]);d.cls="landing";return d;};}
// the sights of the beach are laid out when the battle opens and again when its first picture is drawn: what the first time put down is taken away, or everything would be drawn twice
{const r0=ldfx_reset;ldfx_reset=function(){for(const o of[...LFX.own||[],...Object.values(LFX.M||{})])if(o&&o.parent)o.parent.remove(o);const a=new Set(SCN.children);r0();LFX.own=SCN.children.filter(o=>!a.has(o));};}
