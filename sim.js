// The battle itself: no drawing in here, so it can also run without a screen for testing.
let G=null;const EV=[]; // EV: things the renderer should show (shots, deaths, explosions)
const ev=(k,o)=>{if(EV.length<900)EV.push({k,...o});};
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),R2=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// a side is "p" (you), "p2".."p4" (allies), "e".."e4" (enemies); the first letter is the team
let NETF=false,NETP=0,NETG=0; // net.js: the sides are turned round, the other side is a person, this is the guest's copy
const tm=s=>s[0],en=(a,b)=>a[0]!==b[0],fw=s=>(s[0]==="p")!==NETF?1:-1,SS=()=>Object.keys(G.S),foes=s=>SS().filter(o=>en(o,s)),seenOf=s=>G.T[s[0]].seen;
const nat=s=>G.S[s].nat,nOf=o=>o.natv||G.S[o.s].nat /* a unit or building of another nation serving this side (placing menu) */,has=(s,t)=>!!G.S[s].tech[t];
const CELL=10;let VX=96,VY=64,VG=null;
function setMap(n,id){[W,H]=mapSize(id,n);VX=Math.ceil(W/CELL);VY=Math.ceil(H/CELL);VG={p:new Uint8Array(VX*VY),e:new Uint8Array(VX*VY)};}
const sees=(s,x,y)=>{const i=Math.floor(x/CELL),j=Math.floor(y/CELL);return i>=0&&j>=0&&i<VX&&j<VY&&VG[s[0]][j*VX+i]>0;};
let msg=()=>{};

// where the headquarters go when the teams are not even: a lone side takes the middle of its edge if the ground there is clear.
// In a landing the map is the small one: the second defender sits at the other end of the coast, a little further inland
function hqUneven(G,HQ,o){const M=G.M,free=(x,y,d)=>!(M.mt||[]).some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]*1.2+d)&&![...(M.rv||[]),...(M.sea||[])].some(R=>R.p.some(q=>Math.hypot(q[0]-x,q[1]-y)<(q[2]||R.w)/2+d))&&!G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<d+75);
  for(const t of["p","e"]){const n=o.cnt[t],x0=t==="p"?120:W-120;
    if(G.ld){const h=HQ[t],sg=G.ld.sg;for(let i=1;i<n;i++){let P=null,b=1e9;for(let a=0;a<9;a++)for(let j=0;j<9;j++){const x=i===1?W-h[0]+(h[0]<W/2?-1:1)*a*26:W/2+(a%2?1:-1)*(a>>1)*40,y=h[1]+sg*(60-j*30);if(y<110||y>H-110||!free(x,y,120)||Math.abs(y-ld_sh(M,x)[1])<330)continue;const v=a*20+Math.abs(y-h[1]-sg*30);if(v<b){b=v;P=[x,y];}}HQ[t+(i+1)]=P||[i===1?W-h[0]:W/2,clamp(h[1]+sg*60,110,H-110)];}continue;}
    if(n===1&&G.size>1)for(const dy of[0,40,-40,80,-80,120,-120,160,-160])if(free(x0,H/2+dy,150)){HQ[t]=[x0,H/2+dy];break;}
    G.forests=G.forests.filter(f=>!Object.entries(HQ).some(([k,h])=>G.S[k]&&Math.hypot(h[0]-f.x,h[1]-f.y)<f.r+115));}}
function newGame(o){ // {n: nation, g: general, diff, size, slots: {side: nation}}
  const size=o.size||1,mid=o.map&&MAPS[o.map]?o.map:"random";setMap(size,mid);
  const same=Object.keys(NAT).filter(k=>NAT[k].s===NAT[o.n].s),opp=Object.keys(NAT).filter(k=>NAT[k].s!==NAT[o.n].s),any=L=>L[Math.floor(Math.random()*L.length)];
  const side=(nat,gen)=>({nat,gen,money:+o.cash||500,pts:200,tech:{},cd:{},kills:0,lost:0,Z:[],up:true});
  G={v:24,t:0,id:1,diff:o.diff||"normal",inc:+o.inc||1,size,paused:false,speed:1,over:null,S:{},T:{p:{seen:{}},e:{seen:{}}},regs:[],blds:[],planes:[],objs:[],shells:[],zones:[],forests:[],cities:[],ai:{},visT:0,alert:0,auto:o.auto||0};
  // o.cnt: how many sides each team has, when they are not even (two nations defending against one)
  for(const t of["p","e"])for(let i=0;i<(o.cnt?o.cnt[t]:size);i++){const k=t+(i?i+1:"");G.S[k]=k==="p"?side(o.n,o.g||0):side(o.slots?.[k]||any(t==="p"?same:opp),Math.floor(Math.random()*4));G.ai[k]=aiNew(G.diff);}
  {const q=mid==="random"?mapRandom(size):mapMake(mid,size);G.M=q.M;if(mid==="random"){if(o.th)G.M.th=o.th;if(o.tw)G.M.tw=o.tw;}G.cities=q.cities;G.forests=q.forests;G.cities.forEach((c,i)=>{Object.assign(c,{o:null,cap:0,cs:null});townPlan(c,i+1+Math.floor(Math.random()*900));});townBonus();}
  if(o.ld&&typeof ld_layout==="function")ld_layout(G,o); // landing
  const HQ=hqSpots(G.M,size);if(o.cnt)hqUneven(G,HQ,o);G.hq0={x:HQ.p[0],y:HQ.p[1]};gridBuild(G);
  for(const s of SS()){if(G.ld&&ld_isA(s))continue; /* landing */const m=fw(s),[hx,hy]=HQ[s];addB(s,"corps",hx,hy,1);for(const[k,x,y]of[["bunker",52,4],["gunbat",44,-26],["aabat",30,34],["aabat",14,-44]])addB(s,k,hx+m*x,hy+m*y,1).nu=1;addR(s,"#supply",hx+m*30,hy+m*12,0);}
  G.M.rd=mapRoads(G);gridBuild(G);if(G.ld)ld_place(G,o); // landing
  // a battle of the world war: what each side may build, its research and its money come from the armies on the world map
  if(o.ww){G.ww=o.ww;links();for(const s of SS()){const q=o.ww[s];const og=G.S[s].org=q.org??1;G.S[s].money=Math.round(wwCash(q)*og);G.S[s].winc=wwNew(q)?0:Math.round((q.c?(wwCash(q)-(q.bs??375))/25:10*q.n)*og);if(q.up){const v=G.ld&&ld_isA(s)?WWUPL:WWUP;G.S[s].money+=Math.round(v[0]*q.up*og);G.S[s].winc+=Math.round(v[1]*q.up*og);}for(const t of o.ww.t[s])G.S[s].tech[t]=1;
    // every defensive army has dug in: a bunker and a battery of its own in front of the base
    const[hx,hy]=HQ[s],m=fw(s);for(let i=0;i<Math.min(4,q.df||0);i++)for(const[k,dx]of[["bunker",96],["gunbat",80]]){const y0=(i%2?1:-1)*(24+(i>>1)*46);for(let t=0;t<14;t++){const x=hx+m*(dx-(t%3)*7),y=hy+y0+(t%2?1:-1)*(t>>1)*8;if(x>12&&x<W-12&&y>12&&y<H-12&&!canPut(s,k,x,y)){addB(s,k,x,y,1).nu=1;break;}}}}}
  if(G.ld){ld_cash();if(LD.head.length)ld_head();} /* landing */
  links();vision();for(const b of G.blds)if(b.k==="corps")G.T[b.s[0]==="p"?"e":"p"].seen[b.id]={k:b.k,x:b.x,y:b.y,s:b.s};return G;
}
// a town may hold a bank, an oil refinery or an ammo dump. Mirrored towns hold the same, so the map stays fair
function townBonus(){const L=G.cities,done=new Set(),K=["bank","oil","ammo",""];let i=Math.floor(Math.random()*3);for(const c of L){if(done.has(c))continue;const[x,y]=symPt(G.M,c.x,c.y),q=L.filter(o=>!done.has(o)&&o!==c).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0],pair=q&&Math.hypot(q.x-x,q.y-y)<70&&Math.hypot(c.x-x,c.y-y)>70?[c,q]:[c],k=K[i++%4];for(const o of pair){o.bn=k;done.add(o);}}}
function addB(s,k,x,y,done){const d=BL[k];const b={id:G.id++,s,k,x,y,hp:done?d.hp:d.hp*.25,un:done?0:(d.un||15),tot:d.un||15,q:[],cd:0,on:!!done,ta:s[0]==="p"?0:Math.PI};if(k==="air")b.air={f:[0,0,0,0],b:[0,0]};G.blds.push(b);return b;}
// where each man or vehicle stands: [forward, to the side]. Aggressive is the standing order of the regiment, Assault a broad line, Column a file
const REAR={td:1,ah:1,spg:1,rkt:1,lor:1,gol:1,alg:1},LEAD={car:1,cmd:1};
function layout(R,n){const M=R.m,d=R.run||R.rout||R.nar?"co":R.fm||"ag",k=d+n+(M[0]?.u||"");if(R._ly&&R._lk===k&&R._ly.length>=n)return R._ly;
  const out=Array(n),I=[...Array(n).keys()],veh=i=>M[i].c!=="inf",put=(L,f,sp)=>L.forEach((i,q)=>{out[i]=[f,(q-(L.length-1)/2)*sp];}),mix=I.some(i=>veh(i)&&!LEAD[M[i].u]&&M[i].u!=="aa"),V=I.filter(veh);
  if(!V.length){ // men on foot
    if(d==="co")for(let r=0,q=0;q<n;r++,q+=2)put(I.slice(q,q+2),2-r*6,5);
    else if(d==="as"){const a=Math.ceil(n/2);put(I.slice(1,a+1).concat(n>a+1?[]:[]).filter(i=>i<n),3,6);put([...I.slice(a+1),0].sort((p,q)=>p===0?-1:q-p),-4,6);}
    else{let q=0,w=1,f=6;while(q<n){put(I.slice(q,q+w),f,6.4);q+=w;f-=6;w=Math.min(4,w+1);}}
  }else{const men=I.filter(i=>!veh(i)),lead=V.filter(i=>LEAD[M[i].u]),rear=V.filter(i=>!LEAD[M[i].u]&&(REAR[M[i].u]||(M[i].u==="aa"&&mix))),line=V.filter(i=>!lead.includes(i)&&!rear.includes(i)),S=9.8;
    if(d==="co"){let f=4;const file=[...lead,...line,...rear];if(men.length){for(let q=0;q<men.length;q+=2){put(men.slice(q,q+2),f,5);f-=5.6;}f-=3;}for(const i of file){out[i]=[f,0];f-=9.6;}}
    else{let f=men.length?9:5;if(men.length){put(men,f,5.6);f-=9;}
      if(d==="as"&&rear.length){if(line.length){put(line,f,S*1.12);f-=10;}const h=rear.length>>1;put([...rear.slice(0,h),...lead,...rear.slice(h)],f,S*1.2);}
      else if(d==="as")put([...line.slice(0,line.length>>1),...lead,...line.slice(line.length>>1)],f,S*1.12);
      else{if(line.length){put(line,f,S);f-=10;}if(lead.length){put(lead,f,S);f-=10;}if(rear.length)put(rear,f,rear.length>2?S:S*1.5);}}}
  R._ly=out;R._lk=k;return out;}
const slotOf=(R,i,n)=>layout(R,n)[i]||[0,0];
function mkMember(n,u,R){const d=UN[n][u];let x=R.x+R2(-3,3),y=R.y+R2(-3,3);if(blk(x,y)){x=R.x;y=R.y;}return{u,c:d.c,hp:d.hp,x,y,a:R.a,ta:R.a,cd:d.w.map(w=>R2(.2,w.r+.4)),par:0,mv:0};}
function addR(s,k,x,y,hq,o={}){if(TMOVE&&blk(x,y)){const p=openSpot(x,y,6);x=p.x;y=p.y;}const n=o.natv||nat(s),d=k[0]==="#"?{n:BL[k.slice(1)].n+" truck",m:[["truck",1]],mo:99,sp:SP.M}:RG[n][k];
  const R={id:G.id++,s,k,x,y,a:s[0]==="p"?0:Math.PI,m:[],tx:null,ty:null,mode:"idle",tg:null,at:null,mor:d.mo,xp:0,still:0,rout:false,last:-99,hq:hq||0,pt:[],rs:0,...o};
  for(const[u,c]of d.m)for(let i=0;i<c;i++)R.m.push(mkMember(n,u,R));
  R.m.forEach((m,i)=>{const[f,l]=slotOf(R,i,R.m.length);m.x=x+Math.cos(R.a)*f-Math.sin(R.a)*l;m.y=y+Math.sin(R.a)*f+Math.cos(R.a)*l;if(blk(m.x,m.y)){m.x=x;m.y=y;}});
  if(k==="#corps")R.m[0].hp=500;R.dead=[];if(!isT(R)&&s[0]==="e")for(const m of R.m)m.hp=maxHp(s,m.u,R.natv);R.pool=d.m.reduce((t,[u,c])=>t+(k[0]==="#"?500:maxHp(s,u,R.natv))*c,0);G.regs.push(R);if(k[0]!=="#"&&!R.fake)stt(s).rr++;return R;}
const rd=R=>R.k[0]==="#"?{n:BL[R.k.slice(1)].n+" truck",hq:"",m:[["truck",1]],mo:99,sp:R.k==="#corps"?VSP.S:VSP.M,am:0,oi:0,sym:"trk"}:RG[nOf(R)][R.k];
const isT=R=>R.k[0]==="#",ud=(s,u)=>UN[nat(s)][u];
const maxHp=(s,u,n)=>{const d=UN[n||nat(s)][u];let h=d.hp;if(d.c==="inf"){if(has(s,"special"))h*=1.1;if(G.objs.some(o=>o.s===s&&o.t==="gear"))h*=1.2;}else{if(has(s,"reliab"))h*=1.1;if(G.objs.some(o=>o.s===s&&o.t==="line"))h*=1.15;}return h;};
const maxMor=R=>rd(R).mo+LVM[lvT(R)][tier(R)]*(rd(R).m.reduce((t,q)=>t+q[1],0)+1)+(R.m[0]&&R.m[0].c==="inf"?(has(R.s,"advinf")?6:0):(has(R.s,"advarm")?14:0))+(R.k==="recon"?3:0);
const buf=(o,k)=>{let v=1;for(const b of o.bf||[])if(b[k]&&b.t>G.t)v*=b[k];return v;},bufA=(o,k)=>{let v=0;for(const b of o.bf||[])if(b[k]&&b.t>G.t)v+=b[k];return v;};
// ---------- towns: solid blocks that stop bullets, sight and movement ----------
const TOWN={hall:[0,-8,1],R:46,S:1.04,HS:.98,BL:{a:[15,11],b:[15,11],c:[15,11],d:[15,11],x:[9,9]}};
function townPlan(c,sd){const r=(n=>()=>(n=(n*16807)%2147483647)/2147483647)(sd*7919+11),P=[{k:"hall",x:0,y:-6,a:1}],ab=()=>"abcd"[Math.floor(r()*4)];for(const[x,y,q]of[[-14,-33,0],[14,-33,0],[-28,-12,1],[-28,11,1],[28,-12,1],[28,11,1],[-14,31,0],[14,31,0],[-34,-33,2],[34,-33,2],[-34,31,2],[34,31,2]]){if(q===2&&r()<.3)continue;P.push({k:q===2?"x":ab(),x,y,a:q===2?0:q,f:r()<.5?1:0});}c.B=P;}
// solid rectangles of a town, in map coordinates
function townWalls(c){return c.W_||(c.W_=(c.B||[]).map(b=>{const s=TOWN.S;if(b.k==="hall")return{x0:c.x+b.x-9,x1:c.x+b.x+9,y0:c.y+b.y-12,y1:c.y+b.y+3.4};const[l,w]=TOWN.BL[b.k],hx=(b.a?w:l)*s/2,hy=(b.a?l:w)*s/2;return{x0:c.x+b.x-hx,x1:c.x+b.x+hx,y0:c.y+b.y-hy,y1:c.y+b.y+hy};}).concat((c.B||[]).some(b=>b.k==="hall")?[{x0:c.x-3.1,x1:c.x+3.1,y0:c.y-.5,y1:c.y+5.7,low:1}]:[]));} // low: the fountain or statue on the square stops feet and wheels, not bullets
const nearTown=(x0,y0,x1,y1)=>{const dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy;return G.cities.filter(c=>{const t=l?clamp(((c.x-x0)*dx+(c.y-y0)*dy)/l,0,1):0;return Math.hypot(x0+dx*t-c.x,y0+dy*t-c.y)<62;});};
// does the straight line cross a house? pad > 0 keeps room for a moving column
function crosses(x0,y0,x1,y1,pad=0){for(const c of nearTown(x0,y0,x1,y1))for(const w of townWalls(c)){if(w.low&&pad<0)continue;let a=0,b=1,ok=true;for(const[p,d,lo,hi]of[[x0,x1-x0,w.x0-pad,w.x1+pad],[y0,y1-y0,w.y0-pad,w.y1+pad]]){if(Math.abs(d)<1e-6){if(p<lo||p>hi){ok=false;break;}}else{let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];a=Math.max(a,u);b=Math.min(b,v);if(a>b){ok=false;break;}}}if(ok)return true;}return false;}
const los=(x0,y0,x1,y1,nr)=>!crosses(x0,y0,x1,y1,-.4)&&sightOK(x0,y0,x1,y1,nr);
const inWall=(x,y,pad)=>{for(const c of G.cities)if(Math.abs(c.x-x)<66&&Math.abs(c.y-y)<66)for(const w of townWalls(c))if(x>w.x0-pad&&x<w.x1+pad&&y>w.y0-pad&&y<w.y1+pad)return w;return null;};
const pushOut=(o,pad)=>{const w=inWall(o.x,o.y,pad);if(!w)return;const L=[[o.x-(w.x0-pad),-1,0],[w.x1+pad-o.x,1,0],[o.y-(w.y0-pad),0,-1],[w.y1+pad-o.y,0,1]].sort((a,b)=>a[0]-b[0])[0];o.x+=L[1]*L[0];o.y+=L[2]*L[0];};
// next point to walk to on the way to (x,y)
function nav(R,x,y){
  // first the way round water and rock, then round the houses on the leg in hand
  if(TMOVE){let re=R.gp==null||Math.hypot(x-R.gx,y-R.gy)>12;if(!re&&G.t>=(R.gt||0)){R.gt=G.t+.5;const q=R.gp[0]||{x,y};re=!lineOpen(R.x,R.y,q.x,q.y,0);}if(re){const p=gpath(R.x,R.y,x,y);if(!p){R.gp=null;return{x:R.x,y:R.y,hold:1};}R.gp=p;R.gx=x;R.gy=y;}
    while(R.gp.length>1&&Math.hypot(R.gp[0].x-R.x,R.gp[0].y-R.y)<3.2)R.gp.shift();if(R.gp.length===1&&Math.hypot(R.gp[0].x-R.x,R.gp[0].y-R.y)<2.2&&Math.hypot(x-R.x,y-R.y)>3)R.gp.shift();var leg=R.gp[0];if(leg){x=leg.x;y=leg.y;}}
  if(!(G.t<R.natv)||Math.hypot(x-R.nx,y-R.ny)>12){R.nt=G.t+2+Math.random();R.nx=x;R.ny=y;R.wp=route(R.x,R.y,x,y);R.bq=undefined;}while(R.wp?.length&&Math.hypot(R.wp[0].x-R.x,R.wp[0].y-R.y)<3){R.wp.shift();R.bq=undefined;}{const o=R.wp?.[0]||(leg&&R.gp.length>1?leg:leg&&Math.hypot(leg.x-R.gx,leg.y-R.gy)>1?leg:null),t=o||{x,y};return(R.out||R.fix||R.bu?null:around(R.x,R.y,t.x,t.y,m0(R).c==="inf"?4:7,R.at&&R.at[0]==="b"?R.at[1]:0))||o;}}
// where units come out: the tent or hall opening, turned the way the building stands
const DOOR={inf:[5.5,1.4,13],abn:[5.5,1.4,13],mech:[4.6,3.5,14],arm:[4.6,3.5,14],corps:[5.5,2.2,14.5]};
function door(b){const q=DOOR[b.k];if(!q)return null;const v=BL[b.k].vs||1;return{a:{x:b.x+q[0]*v,y:b.y+q[1]*v},b:{x:b.x+q[2]*v,y:b.y+q[1]*v}};}
// a new regiment files out of the door one after another
function fileOut(R,b){const q=door(b);if(!q)return;R.x=q.b.x;R.y=q.b.y;R.a=Math.atan2(q.b.y-q.a.y,q.b.x-q.a.x);R.out=b.id;R.m.forEach((m,i)=>{m.x=q.a.x;m.y=q.a.y;m.a=m.ta=R.a;m.in=.15+i*(m.c==="inf"?.38:1.25);m.ex={x:q.b.x,y:q.b.y};});}
const inFor=(x,y)=>TG?(tflag(x,y)&20)!==0:G.forests.some(f=>Math.hypot(f.x-x,f.y-y)<f.r),inCity=(x,y)=>G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<43);
const digT=R=>DIG*(has(R.s,"entr")?.8:1)*(has(R.s,"folg")&&rd(R).air?.5:1),dug=R=>R.mode==="idle"&&!R.rout&&R.still>=digT(R);
// what each level of experience gives, by the kind of regiment, with the original's numbers: attack value (LVA), morale for every man or vehicle and once for the regiment (LVM), and how fast morale comes back (LVR). Defense +1, +2, +3 and health x1.05, 1.1, 1.2 are the same for all. Airborne troops are promoted sooner
const LVA={inf:[0,4,8,16],mech:[0,5,10,20],arm:[0,10,20,40]},LVM={inf:[0,0,.5,1],mech:[0,1,2,3],arm:[0,1,2,4]},LVR=[1,1.05,1.1,1.15],lvT=R=>{const h=rd(R).hq||"";return h.includes("arm")?"arm":h.includes("mech")?"mech":"inf";},lvX=R=>rd(R).hq==="abn"?[100,250,500]:[150,350,600];
// how a regiment learns, as in the original: a point a second in a fight, a point for a kill, one more for its last man, and a point for making it rout. A stronger opponent is worth more, a weaker one less
const xpV=R=>rd(R).p||40,xpN=R=>rd(R).m.reduce((t,q)=>t+q[1],0)||1,xpU=(R,u)=>{const L=rd(R).m;let t=0;for(const[k,n]of L)t+=n*maxHp(R.s,k,R.natv);return xpV(R)*maxHp(R.s,u,R.natv)/Math.max(1,t);},xpB=(v,g)=>Math.min(10,.5+.5*v/Math.max(1,g)),
 xpT=(R,T)=>T.t==="r"?xpB(xpV(T.o),xpV(R)):BL[T.o.k]?.def?.8:.45;
const tier=R=>{const L=lvX(R),x=R.xp;return x<L[0]?0:x>=L[2]?3:x>=L[1]?2:1;},TIERS=["Recruit","Regular","Veteran","Elite"];

// ---------- supply network: everything traces back to the Corps HQ ----------
const zoneR=(s,b)=>BL[b.k].z?BL[b.k].z+(has(s,"logis")?15:0):0;
// enemies close to a building or town that gives supply shut its zone off until they are pushed back
function threat(){for(const q of[...G.blds,...G.cities]){const city=q.cap!=null&&!q.k,s=city?q.o:q.s;if(!s||(!city&&(!BL[q.k].z||q.un||BL[q.k].def))){q.th=0;continue;}const r=city?CITYR+6:BL[q.k].r+26,near=G.regs.some(R=>en(R.s,s)&&!R.rout&&!R.fake&&!isT(R)&&!(R.fly>0)&&Math.hypot(R.x-q.x,R.y-q.y)<r);if(near){if(!(q.th>G.t)&&s==="p"&&G.t-(q.tm||-99)>25){q.tm=G.t;msg("Enemies near "+(city?q.n:"your "+BL[q.k].n)+". Its supply zone is shut off",q);}q.th=G.t+3;}}}
const shut=q=>q.th>G.t;
// a town you hold is a link in the chain: it joins as soon as its zone touches a linked zone, and buildings on its far side join the same way
function links(){threat();for(const c of G.cities)c.ln=0;for(const s of SS()){const mine=G.blds.filter(b=>b.s===s&&!b.un),root=mine.find(b=>b.k==="corps"),up=!!root;for(const b of mine)b.on=false;
    const Z=[];if(root){root.on=true;const Q=[root];const cs=G.cities.filter(c=>c.o===s);while(Q.length){const q=Q.pop(),town=!q.k,r=town?CITYZ:zoneR(s,q);if(!r)continue;for(const b of mine)if(!b.on&&D(b,q)<r+(town?zoneR(s,b):0)){b.on=true;Q.push(b);}for(const c of cs)if(!c.ln&&D(c,q)<r+CITYZ){c.ln=1;Q.push(c);}}}
    for(const b of G.blds)if(b.s===s&&b.un)b.on=false;
    if(up){for(const b of mine){const r=zoneR(s,b);if(r&&!shut(b)&&(b.on||(b.st||0)>0))Z.push({x:b.x,y:b.y,r,on:b.on});}}for(const c of G.cities)if(c.o===s&&!shut(c))Z.push({x:c.x,y:c.y,r:CITYZ,on:true,un:c.ln?0:1}); /* a town you hold supplies and watches its own ground, with or without a Corps HQ */
    if(G.ld&&G.ld.air)AIR.zones(s,Z);
    for(const o of G.objs)if(o.s===s&&o.t==="sdrop")Z.push({x:o.x,y:o.y,r:60,on:false});
    G.S[s].Z=Z;G.S[s].up=up;}}
// would a building put here be linked to the Corps HQ?
const wouldLink=(s,k,x,y)=>G.blds.some(b=>b.s===s&&b.on&&!b.un&&Math.hypot(b.x-x,b.y-y)<zoneR(s,b))||G.cities.some(c=>c.o===s&&c.ln&&Math.hypot(c.x-x,c.y-y)<CITYZ+zoneR(s,{k}));
const inZone=(s,x,y,live)=>G.S[s].Z.some(z=>(!live||z.on)&&Math.hypot(z.x-x,z.y-y)<z.r);

// ---------- fog of war ----------
function paint(s,x,y,r,id){const v=VG[s];if(id){const L=eyes(id,x,y,r);for(let i=0;i<L.length;i++)v[L[i]]=1;return;}const i0=Math.max(0,Math.floor((x-r)/CELL)),i1=Math.min(VX-1,Math.floor((x+r)/CELL)),j0=Math.max(0,Math.floor((y-r)/CELL)),j1=Math.min(VY-1,Math.floor((y+r)/CELL));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=(i+.5)*CELL-x,dy=(j+.5)*CELL-y;if(dx*dx+dy*dy<r*r)v[j*VX+i]=1;}}
function vision(){VG.p.fill(0);VG.e.fill(0);for(const R of G.regs)if(!R.fake){paint(tm(R.s),R.x,R.y,(rd(R).vis||VIS)+(has(R.s,"logis")?15:0),R.fly>0?0:R.id);if(R.fp)paint(tm(R.s),R.fp.x,R.fp.y,VIS,"f"+R.id);}
  for(const s of SS())for(const z of G.S[s].Z)paint(tm(s),z.x,z.y,z.r);for(const c of G.cities)if(c.o&&shut(c))paint(tm(c.o),c.x,c.y,60);for(const b of G.blds)paint(tm(b.s),b.x,b.y,shut(b)?70:BL[b.k].ld?ld_eye(b)/* landing: the men in the bunkers keep watch */:BL[b.k].def?(b.k==="gunbat"?VIS:bldGun(nOf(b),b.k).rg):b.un?20:BL[b.k].r+14,b.id);
  if(G.ld){const q=ld_shipOf();if(q)paint(tm(G.ld.att),q.x,q.y,150);for(const c of G.ld.craft){const v=nv_byId(nv_S().ships,c.id);if(nv_live(v))paint(tm(G.ld.att),v.x,v.y,LD.craftVis,"lc"+c.id);}} /* landing: the watch on the battleship, and the men in each craft */
  for(const p of G.planes)if(!p.free)paint(tm(p.s),p.x,p.y,80+(has(p.s,"irecon")?15:0));for(const o of G.objs)if(o.see)paint(tm(o.s),o.x,o.y,o.see);
  for(const t of["p","e"]){const sn=G.T[t].seen;for(const b of G.blds)if(tm(b.s)!==t&&sees(t,b.x,b.y))sn[b.id]={k:b.k,x:b.x,y:b.y,s:b.s};for(const id in sn){const q=sn[id];if(sees(t,q.x,q.y)&&!G.blds.some(b=>b.id==id&&Math.abs(b.x-q.x)<1&&Math.abs(b.y-q.y)<1))delete sn[id];}}}

// ---------- economy ----------
function econ(s){let m=0,a=0,o=0,ua=0,uo=0,sl=0,n=0,bl=0;const N=nat(s);
  for(const b of G.blds)if(b.s===s){const d=BL[b.k];if(!d.def&&!d.free)bl++;const p=bldProd(N,b.k);if(d.def||b.k==="air"){if(b.nu)continue;ua-=Math.min(0,p[1]);uo-=Math.min(0,p[2]);continue;}if(d.sl&&!b.un)sl+=bldSlots(N,b.k);
    if(!b.un&&b.on){const og=b.k==="corps"?G.S[s].org??1:1;m+=p[0]*og;a+=Math.round(p[1]*og)+(b.k==="engb"&&has(s,"ammoprod")?5:0);o+=Math.round(p[2]*og)+(b.k==="engb"&&has(s,"oilprod")?5:0);}for(const q of b.q)if(q.r){const d=RG[nOf(b)][q.r];ua+=d.am;uo+=d.oi;n++;}else bl+=BL[q.b].free?0:1;}
  for(const R of G.regs)if(R.s===s&&!R.fake){if(isT(R)){const k=R.k.slice(1);if(!BL[k].free)bl++;if(BL[k].sl){m+=N==="de"&&(k==="inf"||k==="mech")?18:N==="de"&&k==="arm"?15:12;const p=bldProd(N,k);a+=p[1]>>1;o+=p[2]>>1;}}else if(!R.mif)/* given by a mission: no upkeep */{ua+=rd(R).am;uo+=rd(R).oi;n++;}}
  for(const c of G.cities)if(c.o===s&&(G.S[s].up||G.ld&&G.ld.air)&&!shut(c)){m+=CITYPAY;if(c.bn==="bank")m+=5;else if(c.bn==="oil")o+=5;else if(c.bn==="ammo")a+=5;}if(has(s,"surplus")&&G.S[s].up)m+=5;for(const x of G.objs)if(x.s===s&&x.t==="aid"){a+=15;o+=15;}m+=G.S[s].winc||0;if(G.ld){const q=ld_econ(s);m+=q[0];a+=q[1];o+=q[2];sl+=q[3];} /* landing */m=Math.round(m*(G.inc||1));
  const def=2*Math.min(0,a-ua)+3*Math.min(0,o-uo);if(G.S[s].up)sl+=3;sl=Math.min(ULIMIT,sl);return{m:m+def,short:def<0?clamp(m/-def,0,1):1,gross:m,a:a-ua,o:o-uo,sl,n,bl};}
function price(s,k,n){const r=RG[n||nat(s)][k];let p=r.p;if(r.hq==="inf"&&has(s,"conscr"))p*=.8;if(r.hq.includes("mech")&&has(s,"mechprod"))p*=.85;if(r.hq==="arm"&&has(s,"tankprod"))p*=.9;if(G.objs.some(q=>q.s===s&&q.t==="rapid"))p*=.9;return Math.round(p);}
const used=b=>G.regs.filter(R=>R.hq===b.id&&!R.fake&&!isT(R)).length+b.q.filter(q=>q.r).length+G.planes.filter(p=>p.hq===b.id&&p.t==="t").length,hasB=(s,k)=>G.blds.some(b=>b.s===s&&b.k===k&&!b.un);
function canRec(s,b,k){const r=RG[nOf(b)][k];if(!r||!r.hq.split(" ").includes(b.k))return"Wrong HQ";if(b.un)return"Still setting up";if(!b.natv&&r.tech&&!has(s,r.tech))return"Research "+TC[r.tech][0]+" first";if(!b.natv&&r.req&&!hasB(s,r.req))return"Needs "+BL[r.req].n;{const e=econ(s);if(!G.test&&e.n>=e.sl)return e.sl>=ULIMIT?"Limit of "+ULIMIT+" regiments reached":"Regiment limit reached. Another division HQ raises it";if(used(b)>=bldSlots(nOf(b),b.k)){const c=G.blds.find(q=>q.s===s&&q.k==="corps"&&!q.un);if(!c||used(c)>=3)return"This HQ is full";}}return"";}
function recruit(s,b,k,drop){const e=canRec(s,b,k);if(e)return e;if(drop)drop=openSpot(drop.x,drop.y,8);const p=price(s,k,b.natv)*(drop?2:1),S=G.S[s];if(S.money<p)return"Not enough money";S.money-=p;
  if(drop){G.planes.push({id:G.id++,s,t:"t",x:s[0]==="p"?-60:W+60,y:drop.y,hp:500,a:0,job:"drop",tx:drop.x,ty:drop.y,k,hq:b.id,cd:0,natv:b.natv});return"";}
  b.q.push({r:k,t:6+p*.055,tot:6+p*.055});return"";}
// buildings that must be standing before k can be bought: [[key, how many, how many you have]]
const lacks=(s,k)=>(BL[k].req||[]).map(q=>[q,BL[k].reqN?.[q]||1,G.blds.filter(b=>b.s===s&&b.k===q&&!b.un).length]).filter(q=>q[2]<q[1]);
// what the armies in a world war battle do not bring with them
// World war battles: a better army brings more money (infantry 125, mechanized 250, armored 375 on top of 375), so cheap infantry can't pay for a tank army
// what a side gets for every headquarters the other team has more: money at the start and a minute (each partner brings a base, its guns and its own income)
const WWUP=[300,12],WWUPL=[520,19], // the second is for a landing
 WWPAY={def:125,inf:125,mech:250,arm:375},
 // What an army brings to a battle of the world war. "original": 500, and 50 for infantry, 120 mechanized, 190 armor (160, 220 and 280 with air support), 250 for a defensive army, and no income. "ours" is what we had: 375, and 125, 250, 375, and a little income for every army
 WWMONEY="original",WWP0={def:[250,250],inf:[50,160],mech:[120,220],arm:[190,280]},WWB0=500,wwArmy=L=>L.reduce((t,a)=>t+WWP0[a.k][a.air?1:0],0),wwNew=q=>WWMONEY==="original"&&q.pay!=null,
 wwCash=q=>wwNew(q)?(q.b0??WWB0)+q.pay:q.c?(q.bs??375)+["def","inf","mech","arm"].reduce((v,k)=>v+(q.c[k]||0)*WWPAY[k],0):500+250*(q.n-1);
const wwNo=(s,k)=>{const q=G.ww&&G.ww[s];return q&&["mech","arm","air","abn"].includes(k)&&!(k==="abn"?q.abn??q.air:q[k]);};
function canTruck(s,k){const d=BL[k];if(!G.S[s].up)return"No Corps HQ";if(wwNo(s,k))return k==="air"||k==="abn"?"No army here has air support":"You need "+(k==="arm"?"an Armored":"a Mechanized")+" Army here";const lk=lacks(s,k);if(lk.length)return"Needs "+lk.map(([q,c,h])=>c>1?c+" "+BL[q].n+"s (you have "+h+")":BL[q].n).join(" and ");if(d.max&&G.blds.filter(b=>b.s===s&&b.k===k).length+G.regs.filter(R=>R.s===s&&R.k==="#"+k).length>=d.max)return"Limit of "+d.max;if(!d.free&&econ(s).bl>=BLIMIT)return"Building limit reached";return"";}
function truck(s,k,dest){const c=G.blds.find(b=>b.s===s&&b.k==="corps"&&!b.un);const e=c?canTruck(s,k):"No Corps HQ";if(e)return e;if(c.q.length>=5)return"Queue is full";const p=bldPrice(nat(s),k);if(G.S[s].money<p)return"Not enough money";G.S[s].money-=p;c.q.push({b:k,t:BL[k].mk,tot:BL[k].mk,dest});return"";}
function canPut(s,k,x,y,skip){const r=BL[k].r;if(G.ld){const e=ld_canPut(s,k,x,y);if(e)return e;} /* landing */if(x<r+4||y<r+4||x>W-r-4||y>H-r-4)return"Too close to the edge";for(const b of G.blds)if(b.id!==skip&&D(b,{x,y})<BL[b.k].r+r+2)return"Too close to another building";if(G.cities.some(c=>D(c,{x,y})<47+r))return"Too close to a city";if(noBuild(x,y,r+(DOOR[k]?9:0)))return"Can't build on water, rock or a crossing";for(const L of G.M?.rl||[])for(const p of L)if(Math.abs(p[0]-x)<r+5&&Math.hypot(p[0]-x,p[1]-y)<r+5)return"Can't build on the railway";if(BL[k].def&&!inZone(s,x,y,1))return"Must be inside your supply zone";return"";}
// the nearest place a building fits: rings outward from the spot that was asked for
function nearSpot(s,k,x,y,skip){if(!canPut(s,k,x,y,skip))return{x,y};for(let r=3;r<150;r+=3){let b=null,bd=1e9;const n=Math.max(8,Math.round(r*.9));for(let i=0;i<n;i++){const a=i/n*Math.PI*2,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(canPut(s,k,X,Y,skip))continue;const d=G.regs.some(q=>q.mode==="deploy"&&q.s===s&&Math.hypot(q.tx-X,q.ty-Y)<BL[k].r+BL[q.k.slice(1)].r+2)?1:0;if(d<bd){bd=d;b={x:X,y:Y};}}if(b&&!bd)return b;}return null;}
function deploy(R,x,y){const k=R.k.slice(1),p=nearSpot(R.s,k,x,y);if(!p)return"No room anywhere near there";R.mode="deploy";R.tx=p.x;R.ty=p.y;return"";}
function pack(b){if(b.un||BL[b.k].def)return"Can't be packed";if(b.q.length)return"Finish the queue first";b.pk=BL[b.k].un;b.tot=BL[b.k].un;return"";}
function research(s,b,t){const T=TC[t];if(has(s,t)||b.un||b.res||T[2]!==b.k||!NT[nat(s)].includes(t))return"Not available";if(G.blds.some(o=>o.s===s&&o.res&&o.res.k===t))return"Already being researched";if(T[4]&&!has(s,T[4]))return"Research "+TC[T[4]][0]+" first";if(G.S[s].money<T[1])return"Not enough money";G.S[s].money-=T[1];b.res={k:t,t:T[1]*.2,tot:T[1]*.2};return"";}
function mission(s,b,job,x,y,esc,tg){if(!b.on)return"Cut off from supply";const S=G.S[s],c=job==="scout"?25:job==="straf"?50:150,f=b.air.f.map((t,i)=>[t,i]).filter(q=>q[0]>=0&&q[0]<=G.t),bm=b.air.b.map((t,i)=>[t,i]).filter(q=>q[0]>=0&&q[0]<=G.t);
  if(S.money<c)return"Not enough money";if(job==="scout"){if(!f.length)return"No fighter ready";launch(b,"f",f[0][1],{job:"scout",tx:x,ty:y});}
  else if(job==="straf"){if(!f.length)return"No fighter ready";launch(b,"f",f[0][1],{job:"straf",tx:x,ty:y,pass:0,n:0,tg:tg||null});}
  else{if(!bm.length)return"No bomber ready";if(esc&&f.length<2)return"Escort needs 2 fighters ready";const F=esc?[0,1].map(i=>launch(b,"f",f[i][1],{job:"escort",ward:0,sd:i?1:-1})):[],p=launch(b,"b",bm[0][1],{job:"bomb",tx:x,ty:y,pass:0,n:0,tg:tg||null,esc:esc?1:0});for(const q of F)q.ward=p.id;if(esc)p.wt=6.5;}
  S.money-=c;return"";}
// planes roll out of the hangar, swing onto the dirt strip, gather speed and lift off. They land the same way in reverse
const PARK=[[14.6,-7.6],[21,-7.6]],TAXI=[[-12.5,-8],[-12.5,-4],[-12.2,-.6],[-9.5,1.9],[-3,2.4],[8,2.4],[20,2.4],[32,2.4]];
function airPath(b,t,i){const v=BL.air.vs,L=(t==="f"&&i>=2?[PARK[i-2],[PARK[i-2][0],PARK[i-2][1]+4],[PARK[i-2][0]-4,.3],[2,.5],[-13,.5],[-17,1.6],[-13.5,3.2],[-4,2.5],[8,2.4],[20,2.4],[32,2.4]]:TAXI).map(([x,y])=>[b.x+x*v,b.y+y*v]),P=[];for(let k=0;k<L.length-1;k++){const a=L[Math.max(0,k-1)],c=L[k],d=L[k+1],e=L[Math.min(L.length-1,k+2)];for(let j=0;j<8;j++){const u=j/8,f=q=>.5*(2*c[q]+(d[q]-a[q])*u+(2*a[q]-5*c[q]+4*d[q]-e[q])*u*u+(3*c[q]-a[q]-3*d[q]+e[q])*u*u*u);P.push([f(0),f(1)]);}}P.push(L[L.length-1]);let q=0;const S=[0];for(let k=1;k<P.length;k++)S.push(q+=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));return{P,S,L:q};}
function onPath(w,d){let k=1;while(k<w.S.length-1&&w.S[k]<d)k++;const u=clamp((d-w.S[k-1])/(w.S[k]-w.S[k-1]||1),0,1),a=w.P[k-1],b=w.P[k];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.atan2(b[1]-a[1],b[0]-a[0])];}
function launch(b,t,i,o){b.air[t][i]=-1;const w=airPath(b,t,i),q=onPath(w,0),n=G.planes.filter(p=>p.af===b.id&&p.gr==="out"&&p.rd<w.L*.45).length,p={id:G.id++,s:b.s,natv:b.natv,t,x:q[0],y:q[1],a:q[2],hp:t==="f"?100:300,af:b.id,sl:i,cd:0,gr:"out",rd:0,rv:0,wt:n*1.1,alt:0,_w:w,bx:b.x,by:b.y,...o};G.planes.push(p);return p;}
function roll(p,dt,v){const w=p._w||(p._w=airPath({x:p.bx,y:p.by},p.t,p.sl));if(p.gr==="out"){if(p.wt>0){p.wt-=dt;return false;}const far=p.rd/w.L;p.rv=Math.min(v*.8,p.rv+(far<.38?6:20)*dt);if(far<.38)p.rv=Math.min(p.rv,7);p.rd+=p.rv*dt;p.alt=clamp((p.rd/w.L-.62)/1.3,0,1);const q=onPath(w,p.rd);p.x=q[0];p.y=q[1];p.a=q[2];p.bank=0;if(p.rd>=w.L)p.gr=0;return false;}
  const far=p.rd/w.L;p.rv=Math.max(5,Math.min(p.rv,5+far*v*.62));p.rd-=p.rv*dt;p.alt=clamp((far-.55)*.75,0,.34);const q=onPath(w,Math.max(0,p.rd));p.x=q[0];p.y=q[1];p.a=q[2]+Math.PI;p.bank=0;return p.rd<=0;}

// ---------- orders ----------
function order(R,x,y,mode="atk"){if(R.rout||R.fly>0)return;R.run=0;R.gd=R.sc=null;R.gnd=null;R.pm=null;if(isT(R)&&(mode==="atk"||mode==="mv"))mode="go";R.fix=0;R.bq=undefined;R.tx=clamp(x,6,W-6);R.ty=clamp(y,6,H-6);{let q={x:R.tx,y:R.ty};pushOut(q,5);if(blk(q.x,q.y))q=openSpot(q.x,q.y,7);R.tx=q.x;R.ty=q.y;}R.mode=mode;R.at=null;R.still=0;R.bu=null;}
function orderAt(R,t,id){if(R.rout||isT(R))return;R.run=0;R.gd=R.sc=null;R.gnd=null;R.fix=0;R.at=[t,id];R.mode="atk";R.still=0;R.bu=null;const o=t==="r"?G.regs.find(q=>q.id===id):null;R.al=o?[o.x,o.y,G.t]:null;R.tx=R.ty=null;R.tT=0;}
// mortars and howitzers shell a spot on the ground, in the fog or not, until told to stop. They close in first if it is out of range
const bomber=R=>!isT(R)&&!!rd(R).bom;
function shellGround(R,x,y){if(R.rout||!bomber(R))return;order(R,R.x,R.y,"mv");stop(R);R.gnd={x:clamp(x,2,W-2),y:clamp(y,2,H-2)};}
function onGround(R){const g=R.gnd,d=D(R,g),E=engage(R)*.94;if(d>E){if(R.tx==null||R.mode!=="mv"){const k=(d-E*.93)/d;order(R,R.x+(g.x-R.x)*k,R.y+(g.y-R.y)*k,"mv");R.gnd=g;}}else if(R.tx!=null){stop(R);R.gnd=g;}}
function fireGround(R,m,w,i){const g=R.gnd,[d,r,rg]=wpn(R,m,w),q=Math.hypot(g.x-m.x,g.y-m.y),wa=Math.atan2(g.y-m.y,g.x-m.x);m.ta=wa;if(q>rg*1.12||q<(w.min||12))return;if(FIXG.test(UN[nOf(R)][m.u].mdl)&&Math.cos(wa-m.a)<.82){m.wa=wa;m.wt=G.t;return;}m.cd[i]=r*R2(.85,1.15);if(G.t-(m.fx??-99)>6){m.fs=G.t;m.kd=R2(1.4,3.8);}m.fx=G.t;const fl=1+q/70,n=w.salvo||1;for(let z=0;z<n;z++){const a=Math.random()*6.28,e=Math.random()*(n>1?9:4);G.shells.push({s:R.s,x:g.x+Math.cos(a)*e,y:g.y+Math.sin(a)*e,fx:m.x,fy:m.y,t:fl+z*.22,T:fl,r:w.a,d,ty:"e",mor:w.mor||0,id:R.id,bld:0,rk:n>1?1:0});}ev("shot",{x:m.x,y:m.y,tx:g.x,ty:g.y,w:"h",c:m.c,d:w.d,m,n:nOf(R),u:m.u,rk:n>1?n:0});}
// formations from the manual: [fighting strength, speed]. Column keeps going and ignores the enemy
const FORM={as:[1,.75],ag:[.75,1],co:[.5,1.25]},form=R=>R.run||R.rout?"co":R.fm==="co"?"co":R.fm==="as"||R.at||R._hot?"as":"ag";
function runTo(R,x,y){order(R,x,y,"mv");if(!isT(R))R.run=1;}
// guard: stay by a spot or a friendly regiment, dig in there and shoot at enemies that come near
function guard(R,x,y,id){if(R.rout||isT(R))return;order(R,x,y);R.gd={x,y,id};}
// Explore: a regiment uncovers the map round a spot by itself, nearest unknown ground first, until it gets another order. What a side has ever seen is kept in squares of 60 m
function explore(R,x,y){if(R.rout||isT(R))return;order(R,x,y,"mv");R.sc={x:R.tx,y:R.ty,c:-1};}
function onScout(R){const C=60,nx=Math.ceil(W/C),ny=Math.ceil(H/C),t=tm(R.s),X=((G.xg=G.xg||{})[t]=G.xg[t]||Array(nx*ny).fill(0)),g=R.sc,i0=Math.floor(R.x/C),j0=Math.floor(R.y/C);
  for(let j=Math.max(0,j0-2);j<=Math.min(ny-1,j0+2);j++)for(let i=Math.max(0,i0-2);i<=Math.min(nx-1,i0+2);i++)if(!X[j*nx+i]&&sees(R.s,Math.min(W-6,(i+.5)*C),Math.min(H-6,(j+.5)*C)))X[j*nx+i]=1;
  if(R.mode!=="idle"||R.at||R._t||R.fix||R.m.some(m=>m.in>0))return;if(g.c>=0)X[g.c]=1;let b=-1,bs=-1e9;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;if(X[k])continue;const x=(i+.5)*C,y=(j+.5)*C;if(x>W-8||y>H-8||blk(x,y))continue;const v=-Math.hypot(x-R.x,y-R.y)-.5*Math.hypot(x-g.x,y-g.y)+R2(0,30);if(v>bs){bs=v;b=k;}}
  if(b<0){R.sc=null;if(R.s==="p")msg(rd(R).n+" has explored all it can reach",R);return;}order(R,(b%nx+.5)*C,(Math.floor(b/nx)+.5)*C,"mv");R.sc={x:g.x,y:g.y,c:b};}
// a regiment in a fight of its own: only then can it be told to rout
// the order Stop, as against merely arriving: a post or a scouting trip is given up too
const halt=R=>{stop(R);R.gd=R.sc=null;};
const inFight=R=>!isT(R)&&!R.rout&&!(R.fly>0)&&(!!(R._t&&R._t.d<R._t.E)||G.t-(R.hit??-99)<4);
function onGuard(R){const g=R.gd,q=g.id&&G.regs.find(r=>r.id===g.id);if(q){g.x=q.x-Math.cos(q.a)*14;g.y=q.y-Math.sin(q.a)*14;}const far=Math.hypot(R.x-g.x,R.y-g.y),go=f=>{const k=R.gd;f();R.gd=k;},T=R._t&&R._t.t==="r"?R._t:null,near=(q?20:42);
  // they stay on their post and shoot whatever comes into range from there, so that they can dig in. Nobody is chased
  if(R.at){go(()=>stop(R));return;}
  if(far<=near&&R.mode==="atk"&&(R.tx==null||T&&T.d<T.E||far<8)){go(()=>stop(R));return;}
  if(R.mode!=="idle")return;if(far>near){if(!(T&&T.d<T.E))go(()=>order(R,g.x,g.y));return;}
  // an enemy at the post itself but out of reach: a few steps towards him, no more, and only for men who have not dug in yet
  if(T&&!q&&!dug(R)&&T.d>T.E&&D(T.o,g)<T.E+34&&!(G.t<(R.gs||0))){const a=Math.atan2(T.o.y-g.y,T.o.x-g.x),u=Math.min(30,D(T.o,g)-T.E*.85),x=g.x+Math.cos(a)*u,y=g.y+Math.sin(a)*u;if(u>6&&Math.hypot(x-R.x,y-R.y)>8&&!blk(x,y)){R.gs=G.t+20;go(()=>order(R,x,y,"mv"));}}}
// orders held in line with Shift: each starts when the one before it is done
function nextOrder(R){const q=R.wq&&R.wq[0];if(!q||R.rout||R.fly>0||R.mode!=="idle"||R.at||R.bu||R.m.some(m=>(m.in>0||m.ex)&&!m.nw))return;R.wq.shift();const L=R.wq;if(q.t==="at"){const o=(q.k==="r"?G.regs:G.blds).find(o=>o.id===q.id);if(o)orderAt(R,q.k,q.id);}else if(q.t==="dep"){const e=deploy(R,q.x,q.y);if(e&&R.s==="p")msg(e);}else if(q.t==="build"){const e=engBuild(R,q.k,q.x,q.y);if(e&&R.s==="p")msg(e);}else if(q.t==="run")runTo(R,q.x,q.y);else if(q.t==="guard")guard(R,q.x,q.y,q.id);else if(q.t==="explore")explore(R,q.x,q.y);else order(R,q.x,q.y,q.t);R.wq=L;}
// headquarters: a waiting list bought one by one as money and room allow
function nextBuy(b){const w=b.wq;if(!w||!w.length||b.un||b.pk||G.t<(b.wt||0))return;b.wt=G.t+.5;const s=b.s,i=w.findIndex(q=>q.T?!b.res:b.q.length<1);if(i<0)return;const q=w[i],e=q.T?research(s,b,q.T):q.b?truck(s,q.b):recruit(s,b,q.r);if(!e||/Limit|Wrong|Not available|Already being/.test(e)&&!/building limit/i.test(e))w.splice(i,1);}
// a division moves at the pace of its slowest regiment, keeps its ranks, and fights as one
const divOf=R=>R.dv?G.regs.filter(q=>q.dv===R.dv&&q.s===R.s):[R];
const POW=R=>{const d=rd(R);return d.bom?0:d.sym==="aa"?1:100+R.pool;};
// places in the ranks: strongest in the middle of the front line, guns and anti-air at the back. [forward, sideways]
function ranks(L){const co=form(L[0])==="co",wide=co?2:6,A=[...L].sort((a,b)=>POW(b)-POW(a)),F=A.filter(R=>POW(R)>=100),B=A.filter(R=>POW(R)<100),M=new Map(),w=32;let row=0;const lay=Q=>{for(let i=0;i<Q.length;i+=wide){const P=Q.slice(i,i+wide),n=P.length;P.forEach((R,j)=>{const k=(j%2?1:-1)*Math.ceil(j/2);M.set(R.id,[-row*w,(k+(n%2?0:.5))*w]);});row++;}};lay(F);lay(B);return M;}
function divStep(R){const L=divOf(R);if(L.length<2){R.dv=0;R.dsp=null;return;}const mv=L.filter(q=>q.tx!=null&&!q.rout);if(R.tx!=null&&mv.length>1){const left=q=>Math.hypot(q.tx-q.x,q.ty-q.y),av=mv.reduce((t,q)=>t+left(q),0)/mv.length;let sl=1e9;for(const q of L)if(!q.rout)sl=Math.min(sl,rd(q).sp);R.dsp=[sl,clamp(1+(left(R)-av)/45,.45,1.35)];}else R.dsp=null;
  if(R.mode==="idle"&&!R.gd&&!R._t&&!R.rout&&form(R)!=="co"){const h=L.find(q=>q!==R&&q._t&&q._t.t==="r"&&q._t.d<q._t.E&&D(q,R)<110);if(h&&POW(R)>=100){const o=h._t.o,a=Math.atan2(o.y-h.y,o.x-h.x),l=(R.x-h.x)*-Math.sin(a)+(R.y-h.y)*Math.cos(a),k=Math.abs(l)<20?(R.id%2?26:-26):l;order(R,h.x-Math.sin(a)*k,h.y+Math.cos(a)*k);}}}
// allies: flares ask them to do something, tribute passes money, regiments and buildings
const FLARE={attack:["Attack","#ff5a3c"],defend:["Defend","#5aa8ff"],explore:["Explore","#ffd75a"],build:["Build","#7fe070"]};
function flare(to,k,x,y){G.flares=(G.flares||[]).filter(f=>f.u>G.t);G.flares.push({k,x,y,u:G.t+25});for(const s of to)G.ai[s].fl={k,x,y,u:G.t+(k==="defend"?90:k==="attack"?150:60)};msg(to.map(s=>NAT[nat(s)].n).join(" and ")+": "+{attack:"attacking there",defend:"moving to defend there",explore:"sending a scout",build:"sending a supply truck"}[k]);}
const canGive=(R,s)=>{const r=RG[nat(s)][R.k];return!isT(R)&&!R.fake&&!!r&&[...R.m.map(m=>m.u),...R.dead].every(u=>UN[nat(s)][u]);};
function giveReg(R,s){if(!canGive(R,s))return rd(R).n+" can't serve "+NAT[nat(s)].n;R.s=s;R.dv=0;R.hq=0;R.wq=null;R.gd=null;stop(R);for(const m of R.m)m.cd=UN[nat(s)][m.u].w.map(w=>R2(.2,w.r+.4));return"";}
function giveBld(b,s){if(b.k==="corps")return"The Corps HQ can't be given away";if(b.un||b.pk)return"Wait until it is set up";if(econ(s).bl>=BLIMIT)return NAT[nat(s)].n+" has no room for it";b.s=s;b.q=[];b.wq=null;b.res=null;b.ral=null;b.via=null;links();return"";}
function askMoney(s,to){const A=G.ai[s],S=G.S[s];if(G.t<(A.ask||0))return NAT[nat(s)].n+" gave recently. Ask again in "+Math.ceil(A.ask-G.t)+"s";if(S.money<220)return NAT[nat(s)].n+" can't spare any money";const m=Math.min(200,Math.floor((S.money-120)/20)*10);S.money-=m;G.S[to].money+=m;A.ask=G.t+90;msg(NAT[nat(s)].n+" sent "+m+" money");return"";}
function askReg(s,to){const A=G.ai[s];if(G.t<(A.ask2||0))return NAT[nat(s)].n+" gave recently. Ask again in "+Math.ceil(A.ask2-G.t)+"s";const L=G.regs.filter(R=>R.s===s&&!R.form&&!R.rout&&G.t-R.last>8&&canGive(R,to));if(L.length<5)return NAT[nat(s)].n+" can't spare a regiment";const h=G.blds.find(b=>b.s===to&&b.k==="corps")||L[0],R=L.sort((a,b)=>D(a,h)-D(b,h))[0];const e=giveReg(R,to);if(e)return e;A.ask2=G.t+180;msg(NAT[nat(s)].n+" sent you "+rd(R).n,R);return"";}
function aiFlare(s,army){const A=G.ai[s],f=A.fl;if(!f)return false;if(G.t>f.u){A.fl=null;return false;}const L=army.filter(R=>!R.rout&&!R.form&&R.mode!=="fall");
  if(f.k==="explore"){const R=L.filter(R=>!rd(R).bom).sort((a,b)=>(b.k==="recon")-(a.k==="recon")||rd(b).sp-rd(a).sp)[0];if(R)runTo(R,f.x,f.y);A.fl=null;return false;}
  if(f.k==="build"){const c=G.blds.find(b=>b.s===s&&b.k==="corps");for(let i=0;i<30&&c;i++){const x=f.x+R2(-i,i)*2,y=f.y+R2(-i,i)*2;if(!canPut(s,"supply",x,y)&&!truck(s,"supply",{x,y})){A.fl=null;break;}}return false;}
  if(!L.length)return false;const cx=L.reduce((t,R)=>t+R.x,0)/L.length,cy=L.reduce((t,R)=>t+R.y,0)/L.length,a=f.k==="defend"?(fw(s)>0?0:Math.PI):Math.atan2(f.y-cy,f.x-cx),M=ranks(L);for(const R of L){const[p,q]=M.get(R.id),x=f.x+Math.cos(a)*p-Math.sin(a)*q,y=f.y+Math.sin(a)*p+Math.cos(a)*q;if(!R._t&&Math.hypot(R.x-x,R.y-y)>14&&!(R.tx!=null&&Math.hypot(R.tx-x,R.ty-y)<20))order(R,x,y);}return true;}
// selling a building brings back half its price, less if it is damaged
function sell(b){if(b.pk)return"It is packing up";if(G.t-(b.last??-99)<8)return"Can't sell while it is under attack";const p=b.k==="corps"?(nOf(b)==="uk"?225:250):Math.round(bldPrice(nOf(b),b.k)*.5);G.S[b.s].money+=p;for(const q of b.q)G.S[b.s].money+=q.r?price(b.s,q.r,b.natv):bldPrice(nOf(b),q.b);b.sold=1;if(b.s==="p")msg(BL[b.k].n+" sold for "+p);return"";}
// a regiment breaks at a fixed point, runs for ten seconds away from the enemy and toward supply, then has to rest
const brk=R=>Math.min(maxMor(R)*.5,R.m[0]&&R.m[0].c!=="inf"?15:20);
function runSpot(R){let b=null,bs=-1e9;const E=G.regs.filter(q=>en(q.s,R.s)&&!isT(q)&&D(q,R)<200),Z=G.S[R.s].Z;for(let i=0;i<20+Z.length*2;i++){const z=Z[(i-20)>>1],a=i<20?R2(0,6.28):Math.atan2(z.y-R.y,z.x-R.x)+R2(-.4,.4),d=R2(54,126),x=clamp(R.x+Math.cos(a)*d,12,W-12),y=clamp(R.y+Math.sin(a)*d,12,H-12);let v=inZone(R.s,x,y)?45:0;let m=160;for(const e of E)m=Math.min(m,Math.hypot(e.x-x,e.y-y));v+=m;if(inWall(x,y))v-=200;if(blk(x,y))v-=500;if(v>bs){bs=v;b={x,y};}}return b;}
function breakUp(R){R.fix=0;R.rout=true;R.at=null;R.bu=null;R.wq=null;R.run=0;R.gd=R.sc=null;R.gnd=null;R.rt=G.t+10;const p=runSpot(R);R.tx=p.x;R.ty=p.y;for(const q of G.regs)if(en(q.s,R.s)&&q._t&&q._t.o===R){q.mor=Math.min(maxMor(q),q.mor+3);q.xp+=xpB(xpV(R),xpV(q));}}
const stop=R=>{R.run=0;R.mode="idle";R.tx=null;R.at=null;R.bu=null;R.fix=0;};
const home=R=>{let q=null,d=1e9;for(const b of G.blds)if(b.s===R.s&&!BL[b.k].def){const e=D(b,R);if(e<d){d=e;q=b;}}return q;};
function fall(R){const h=home(R);if(h)order(R,h.x+fw(R.s)*(BL[h.k].r+16),h.y+R2(-14,14),"fall");}
// engineers sent to an unfinished or damaged building: walk up, spread out round it and swing hammers
function fixAt(R,b){const a=Math.atan2(R.y-b.y,R.x-b.x),d=BL[b.k].r+5;if(D(R,b)>d+9)order(R,b.x+Math.cos(a)*d,b.y+Math.sin(a)*d,"mv");else stop(R);R.fix=b.id;}
const canFix=b=>!BL[b.k].ld/* landing */&&((b.un>0&&BL[b.k].def)||(!b.un&&b.hp<BL[b.k].hp-1));
function engBuild(R,k,x,y){const e=canPut(R.s,k,x,y);if(e)return e;if(G.S[R.s].money<BL[k].p)return"Not enough money";order(R,x-fw(R.s)*(BL[k].r+4),y,"mv");R.bu={k,x,y};return"";}

// ---------- damage ----------
// resistances add up, as in the original data. b bullet, s shell, e explosive, f flame
function resist(s,c,t,cover,dg){let v=0;if(c==="inf"){if(t==="s")v+=.2;if(cover&&t==="s")v+=.2;if(dg&&(t==="s"||t==="e"))v+=.4;}else{if(t==="b")v+=.4;if(t==="e")v+=.2;if(c==="tank"){if(t==="b"||t==="e")v+=.2;if(t==="s"&&has(s,"schurz"))v+=.15;}if(cover&&t==="b")v-=.2;if(dg&&(t==="s"||t==="e"))v+=.2;}return Math.max(.05,1-v);}
function hurtM(R,m,d,t,o={}){const s=R.s,u=UN[nOf(R)][m.u],I=u.c==="inf";let df=u.df+tier(R)+bufA(R,"df")+(I&&has(s,"special")?1:0),cover=inFor(m.x,m.y)||inCity(m.x,m.y)||(I&&!!G.ld&&ld_inTr(m.x,m.y))/* landing */,dg=dug(R),v=resist(s,u.c,t,cover,dg);if(I&&cover)df+=4;if(dg)df+=4;if(R.run)d*=1.25;/* running: nobody takes cover */if(o.R&&!R.fake){const f=flank(R,Math.atan2(o.R.y-R.y,o.R.x-R.x),o.R.id);d*=1+.25*f;o={...o,fk:f};}let x=Math.max(1,d-df)*v+(o.x||0);x/=buf(R,"hp")*[1,1.05,1.1,1.2][tier(R)];if(R.fake)x*=2;m.hp-=x;R.last=G.t;if(o.s&&o.fx!=null){R.hx=o.fx;R.hy=o.fy;R.ht=G.t;}
  let ml=(o.mor||0)*1.6;if(dg)ml/=1.5;R.hit=G.t;if(o.fk)ml*=1+.7*o.fk;if(R.s&&has(s,"folg")&&rd(R).air)ml*=.75;if(!R.nr||R.nr<G.t)R.mor=Math.max(0,R.mor-ml);
  if(o.s){G.S[o.s].pts=Math.min(5000,G.S[o.s].pts);}
  if(o.para&&u.c!=="inf")m.par=1;
  if(m.hp<=0&&!m.dead){m.dead=1;m.why=o.blast?2:t==="e"||t==="f"&&u.c!=="inf"?2:t==="s"?2:1;m.dx=o.fx!=null?m.x-o.fx:R2(-1,1);m.dy=o.fy!=null?m.y-o.fy:R2(-1,1);if(o.s){G.S[o.s].kills++;if(!R.fake&&!isT(R)){stt(o.s)[u.c==="inf"?"ki":"kv"]++;if(o.R&&o.R.m){const k=o.R.kl=(o.R.kl||0)+1,B=G.S[o.s];if(!B.best||k>=B.best.k)B.best={n:rd(o.R).n,k,t:TIERS[tier(o.R)]};}}if(o.R){o.R.xp+=xpB(xpU(R,m.u),xpV(o.R)/xpN(o.R))+(R.m.some(q=>!q.dead)?0:xpB(xpV(R),xpV(o.R)));G.S[o.s].pts=Math.min(5000,G.S[o.s].pts+1);o.R.mor=Math.min(maxMor(o.R),o.R.mor+.6);}}if(!(R.nr>G.t))R.mor=Math.max(0,R.mor-maxMor(R)/Math.max(1,R.m.length+R.dead.length)*.25);G.S[s].lost++;}
  return x;}
function hurtB(b,d,t,o={}){const df=BL[b.k];if(df.ld)d=ld_hurtK(b,d,t); /* landing */let v=0;if(t==="s")v+=.2;if(df.def){if(t==="b"||t==="e")v+=.2;if(has(b.s,"fort")&&(t==="s"||t==="e"))v+=.25;}if(b.sand>G.t)v+=.4;v=Math.max(.05,1-v);const x=Math.max(1,d-df.df)*v;b.hp-=x;b.last=G.t;if(df.ld)ld_alarm(b);else if(o.s){G.S[o.s].pts=Math.min(5000,G.S[o.s].pts);if(b.s==="p"&&G.t-G.alert>20){G.alert=G.t;msg(BL[b.k].n+" is under attack",b);}}return x;}
// own men or buildings near a spot
const ownNear=(s,x,y,r)=>G.regs.some(R=>!en(R.s,s)&&!R.fake&&!(R.fly>0)&&Math.hypot(R.x-x,R.y-y)<r+22&&R.m.some(m=>Math.hypot(m.x-x,m.y-y)<r))||G.blds.some(b=>!en(b.s,s)&&Math.hypot(b.x-x,b.y-y)<r*.6+BL[b.k].r);
// carpet bombing and naval gunfire: only what stands in the circle is hit. In the middle men and light vehicles die, tanks and gun emplacements lose 80% of full health, depots and other small buildings go down, a division HQ falls to the second strike and a Corps HQ to the third. Further out it is 75% and then 50% of that (ringK)
const HITS=b=>b.k==="corps"?3:2,ZCUT=.8;
// how much of a strike's force reaches a spot: all of it in the middle third of the circle, 75% in the next, 50% in the outer ring
const ringK=(q,r)=>q<=r/3?1:q<=r*2/3?.75:.5;
function zoneBlast(s,x,y,r,d,o){const[X,Y,Z,id]=o.zn,kOf=m=>ringK(Math.hypot(m.x-X,m.y-Y),Z),tank=(R,m)=>UN[nOf(R)][m.u].c==="tank",cut=(q,k,step)=>{const c=q.cb&&q.cb[0]===id?q.cb[1]:0,a=Math.min(step,k-c);if(a<=.0001)return 0;q.cb=[id,c+a];return a;};
  // the last round of the strike: whoever was hit has now taken the whole share for the place he stands in
  if(!G.shells.some(q=>q.t>0&&q.zn&&q.zn[3]===id))for(const R of G.regs)for(const m of R.m)if(m.cb&&m.cb[0]===id&&!m.dead&&tank(R,m)){const a=cut(m,ZCUT*kOf(m),1);if(a){m.hp-=a*maxHp(R.s,m.u,R.natv);hurtM(R,m,0,"e",{});}}
  for(const R of G.regs){if(R.fly>0||D(R,{x,y})>r+34)continue;const own=!en(R.s,s),e={mor:o.mor,blast:1,fx:x,fy:y,...(own?{}:{s,R:o.R})};
    for(const m of R.m)if(!m.dead&&Math.hypot(m.x-x,m.y-y)<r&&Math.hypot(m.x-X,m.y-Y)<=Z){const k=kOf(m),a=tank(R,m)?cut(m,ZCUT*k,.4):cut(m,k,1);if(a){m.hp=a>=1?0:m.hp-a*maxHp(R.s,m.u,R.natv);hurtM(R,m,0,"e",e);}}}
  for(const b of G.blds)if(Math.hypot(b.x-x,b.y-y)<r*.6+BL[b.k].r&&Math.hypot(b.x-X,b.y-Y)<Z+BL[b.k].r*.5){const e=en(b.s,s)?{s}:{},M=BL[b.k].hp,k=ringK(Math.max(0,Math.hypot(b.x-X,b.y-Y)-BL[b.k].r*.5),Z);if(BL[b.k].def)b.hp-=cut(b,ZCUT*k,.4)*M;else if(!BL[b.k].hq||b.un){const a=cut(b,k,1);b.hp=a>=1?0:b.hp-a*M;}
    else{if(b.zh!==id){b.zn=(b.zn||0)+k;b.zh=id;const l=b.hp-M*(1/HITS(b)+.02)*k;b.zl=b.zn>=HITS(b)-.01||l<M*.02?0:l;}b.hp=Math.max(b.zl,b.hp-M*(b.zl?.11:.34));}hurtB(b,0,"e",e);}
  for(const q of G.objs)if(en(q.s,s)&&Math.hypot(q.x-x,q.y-y)<r+4&&Math.hypot(q.x-X,q.y-Y)<Z)q.hp-=d*ringK(Math.hypot(q.x-X,q.y-Y),Z);}
function blast(s,x,y,r,d,t,o={}){if(o.zn)return zoneBlast(s,x,y,r,d,o);for(const R of G.regs){if(R.fly>0||D(R,{x,y})>r+34)continue;const own=!en(R.s,s);for(const m of R.m){const q=Math.hypot(m.x-x,m.y-y);if(q<r+1.5)hurtM(R,m,d*(o.st?ringK(q,r):1-.5*clamp(q/r,0,1)),t,own?{mor:o.mor,bld:o.bld,blast:1,fx:x,fy:y}:{...o,s,blast:1,fx:x,fy:y});}}
  // friendly fire: a blast hurts whoever stands in it, but nobody earns anything for hitting their own
  for(const b of G.blds)if(Math.hypot(b.x-x,b.y-y)<r*.6+BL[b.k].r)hurtB(b,(d+(o.bld||0))*(o.st?ringK(Math.max(0,Math.hypot(b.x-x,b.y-y)-BL[b.k].r*.5),r):1),t,en(b.s,s)?{s,R:o.R}:{});for(const q of G.objs)if(en(q.s,s)&&Math.hypot(q.x-x,q.y-y)<r+4)q.hp-=d;}
function strike(s,x,y,r,d,o){for(let i=0;i<(o.n||10);i++){const a=Math.random()*6.28,q=Math.sqrt(Math.random())*r;G.shells.push({s,x:x+Math.cos(a)*q,y:y+Math.sin(a)*q,t:(o.w||0)+i*(o.g||.16),r:o.r||9,d,ty:o.ty||"e",bld:o.bld||0,big:1,mor:o.mor||1});}}

function wpn(R,m,w){let d=w.d,r=w.r,rg=w.rg;const s=R.s,I=m.c==="inf",u=m.u;
  if(I){if(has(s,"special"))d+=1;if(has(s,"marks")&&w.t==="b")d+=2;if(w.n==="M1 Garand"&&has(s,"garand"))r*=.83;if(u==="at"){if(has(s,"atw"))d+=10;if(has(s,"panzerf"))d+=15;}if(w.n==="81mm Mortar"&&has(s,"mortars")){d+=5;r*=.83;}if(R.k==="recon"&&has(s,"sahar"))d*=1.5;}
  else{if(m.c==="tank"&&w.t==="s"&&has(s,"gyro"))d+=10;if(u==="td"&&has(s,"g9053"))d+=10;}
  if((u==="mg"||u==="amg"||u==="ht")&&has(s,"mguns"))d+=4;if(w.air&&has(s,"prox"))d+=10;if(w.bom&&!I){if(has(s,"firectl"))r*=.83;if(has(s,"longr"))rg*=1.15;}
  return[(d+bufA(R,"ad"))*(R.ef??1)*(w.bom||w.air?1:R.fr??1)*buf(R,"dm")+LVA[lvT(R)][tier(R)],r/buf(R,"rt"),rg];}
// vehicles whose gun is fixed in the hull: they have to turn to aim
const FIXG=/^(longtom|priest|su85|isu152|katyusha|jagdpanther|hummel|sdkfzhow|honi|horo|hokihow|sem75|sem105|sem90|itart)$/;
// how close is too close for a battery (its longest minimum range)
const minRg=R=>R.m.reduce((q,m)=>{const w=UN[nOf(R)][m.u].w[0];return w&&w.bom?Math.max(q,w.min||14):q;},0);
const engage=R=>{const d=rd(R);if(d.bom)return d.bom*(has(R.s,"longr")&&R.m.some(m=>m.c!=="inf")?1.15:1);if(d.cl)return 24;const L=R.m.map(m=>UN[nOf(R)][m.u].w[0]).filter(w=>w&&!w.air).map(w=>w.rg);if(L.length&&m0(R).c!=="inf"&&!R.m.some(m=>m.c==="inf"))return Math.min(54,Math.max(...L))*.92;return L.length?Math.min(46,Math.max(20,L.sort((a,b)=>a-b)[Math.floor(L.length/2)]))*.92:50;};
function target(R){const mn=rd(R).bom&&R.m[0]&&R.m[0].c!=="inf"?minRg(R):0; // nearest visible enemy regiment, defense, or building
  const E=engage(R),far=rd(R).bom,nr=FCLOSE*(rd(R).vis||VIS)/VIS,cl=q=>far||los(R.x,R.y,q.x,q.y,nr*(R._t&&R._t.o===q?1.2:1));if(R.at){const[t,id]=R.at,o=t==="r"?G.regs.find(q=>q.id===id):G.blds.find(q=>q.id===id);const vs=o&&(t!=="r"||sees(R.s,o.x,o.y)||o.fp&&sees(R.s,o.fp.x,o.fp.y));if(vs&&t==="r"){R.al=[o.x,o.y,G.t];R.tx=R.ty=null;}
    // out of sight, in a wood or behind a house: go on to where it was seen last. Only when it is not there either is the order over
    if(o&&!vs&&R.al&&G.t-R.al[2]<25&&Math.hypot(R.al[0]-R.x,R.al[1]-R.y)>6){R.tx=R.al[0];R.ty=R.al[1];R.mode="atk";}
    else if(!vs){R.at=null;R.al=null;stop(R);}else{const d=mdist(o,R)-(t==="b"?BL[o.k].r:0);if(t==="b"&&BL[o.k].ld&&G.ld&&!far&&R.m[0]?.c==="inf"&&d<E){const c=Math.min(E,LD.storm);return{t,o,d:cl(o)?d:Math.max(d,c+1),E:c};} /* landing: men sent at a bunker storm it */return{t,o,d:cl(o)||o.fp&&cl(o.fp)?d:Math.max(d,E+1),E};}}
  let b=null;for(const q of G.regs)if(en(q.s,R.s)&&!(q.fly>0)){const d=mdist(q,R),z=spotOf(q,R),nc=mn&&d<mn;if(d<E+46&&(!b||(nc===b.nc?d<b.d:!nc&&d<E))&&sees(R.s,z.x,z.y)&&cl(z))b={t:"r",o:q,d,E,nc};}
  // a saboteur in reach comes before any building
  if(!b||b.d>E){let c=null;for(const q of G.objs)if(q.t==="sab"&&en(q.s,R.s)&&!far){const d=D(q,R);if(d<E&&(!c||d<c.d)&&sees(R.s,q.x,q.y)&&cl(q))c={t:"o",o:q,d,E};}if(c)return c;}
  if(!b||b.d>E)for(const q of G.blds)if(en(q.s,R.s)){const d=D(q,R)-BL[q.k].r-(BL[q.k].def?8:0);if(d<E&&(!b||d<b.d)&&sees(R.s,q.x,q.y)&&(far||sightOK(R.x,R.y,q.x,q.y,BL[q.k].r+nr)))b={t:"b",o:q,d,E};}
  if(!b)for(const q of G.objs)if(en(q.s,R.s)&&q.hp<9e3){const d=D(q,R);if(d<E&&(!b||d<b.d)&&sees(R.s,q.x,q.y))b={t:"o",o:q,d,E};}return b;}
// a wide front wins: a regiment behind its own side can't shoot past it, and one that is shot at from two sides suffers more
function lane(R,T){R.fr=1;if(!T||rd(R).bom)return;const dx=T.o.x-R.x,dy=T.o.y-R.y,L=Math.hypot(dx,dy);if(L<16)return;let w=0;for(const q of G.regs){if(q===R||en(q.s,R.s)||q.fly>0||isT(q))continue;const u=((q.x-R.x)*dx+(q.y-R.y)*dy)/L;if(u<7||u>L-9)continue;const v=Math.abs((q.x-R.x)*dy-(q.y-R.y)*dx)/L;if(v<13)w+=1-v/13;}R.fr=Math.max(.25,1-w*.85);}
function flank(R,a,id){const H=R.fl=R.fl||{};H[id]=[a,G.t];let m=0;for(const k in H){if(G.t-H[k][1]>5){delete H[k];continue;}m=Math.max(m,Math.abs(Math.atan2(Math.sin(H[k][0]-a),Math.cos(H[k][0]-a))));}if(m>.9)R.fk=G.t;return clamp((m-.7)/1.6,0,1);}
// a grenade: half a second to wind up, then an arc to where the target stands
function toss(R,m,tx,ty,d,w){if(m.thr&&G.t-m.thr<2.5)return;m.thr=G.t;m.a=m.ta=Math.atan2(ty-m.y,tx-m.x);const fl=.65+Math.hypot(tx-m.x,ty-m.y)/42;G.shells.push({s:R.s,x:tx+R2(-2,2),y:ty+R2(-2,2),fx:m.x,fy:m.y,t:.5+fl,T:fl,r:w.a,d,ty:"e",mor:w.mor||0,id:R.id,bld:0,gr:1});}
// first contact with an enemy regiment: two to four men throw a grenade at whatever is closest, men or vehicles
function contact(R,T){if(T.t!=="r")return;if(G.t-(R.ctT||-99)>15){const L=R.m.filter(m=>m.c==="inf"&&UN[nOf(R)][m.u].w.some(w=>w.n==="Grenade"));for(let i=2+Math.floor(Math.random()*3);i>0&&L.length;i--)L.splice(Math.floor(Math.random()*L.length),1)[0].gt=G.t+R2(.3,2.2);}R.ctT=G.t;
  for(const m of R.m)if(m.gt&&G.t>=m.gt){m.gt=0;const w=UN[nOf(R)][m.u].w.find(w=>w.n==="Grenade");let b=null,bd=40;for(const e of T.o.m)if(!e.dead){const q=Math.hypot(e.x-m.x,e.y-m.y);if(q<bd){bd=q;b=e;}}if(b&&w)toss(R,m,b.x,b.y,wpn(R,m,w)[0],w);}}
function fire(R,m,w,i,T,dt){const[d,r,rg]=wpn(R,m,w);
  if(w.air){const p=G.planes.find(p=>en(p.s,R.s)&&D(p,m)<rg);if(!p)return;m.ta=Math.atan2(p.y-m.y,p.x-m.x);m.cd[i]=r;m.fa=G.t;ev("aa",{x:m.x,y:m.y,tx:p.x,ty:p.y,m,n:nOf(R),u:m.u});if(Math.random()<.3)hitP(p,d,R.s);return;}
  if(!T)return;let tx,ty,tm=null,q;if(T.t==="r"){let L=T.o.m.filter(e=>!e.dead);if(!L.length)return;if(w.t==="s"&&!w.inf){const V=L.filter(e=>e.c!=="inf");if(V.length)L=V;}else if(w.inf>100){const V=L.filter(e=>e.c==="inf");if(V.length)L=V;}
    let bd=1e9;for(const e of L){const z=Math.hypot(e.x-m.x,e.y-m.y)*(1+((e.x*7+m.y*3)%1)*.4)+R2(0,8);if(z<bd){bd=z;tm=e;}}if(!w.bom&&R.tn&&!los(m.x,m.y,tm.x,tm.y,FCLOSE*1.3)){const V=L.filter(e=>Math.hypot(e.x-m.x,e.y-m.y)<rg).sort((a,b)=>D(a,m)-D(b,m)).slice(0,5).find(e=>los(m.x,m.y,e.x,e.y,FCLOSE*1.3));if(V)tm=V;}tx=tm.x;ty=tm.y;q=Math.hypot(tx-m.x,ty-m.y);}else{tx=T.o.x;ty=T.o.y;q=Math.hypot(tx-m.x,ty-m.y)-(T.t==="b"?BL[T.o.k].r:0);}
  if(w.n==="Grenade"&&!tm)return;const wa=Math.atan2(ty-m.y,tx-m.x);if(q<=rg&&!w.bom&&T.t==="r"&&!los(m.x,m.y,tx,ty,FCLOSE*1.3)){m.cd[i]=.5;return;}m.ta=wa;if(q>rg||(w.bom&&q<(w.min||14)))return; /* guns that lob their shells cannot hit what is close to them */if(w.bom&&!sees(R.s,tx,ty))return;if(w.bom&&!R.at&&ownNear(R.s,tx,ty,w.a+3)){m.cd[i]=.6;return;}if(T.d<T.E&&!m.mv&&FIXG.test(UN[nOf(R)][m.u].mdl)&&Math.cos(wa-m.a)<.82){m.wa=wa;m.wt=G.t;return;}m.cd[i]=r*R2(.85,1.15);if(G.t-(m.fx||-99)>6){m.fs=G.t;m.kd=R2(1.4,3.8);}m.fx=G.t;if(w.n==="Grenade"){toss(R,m,tx,ty,d,w);return;}
  // shells land where they hit: on the near side of the target, or in the ground beside it on a miss
  const gun=w.t==="s",miss=false,hv=!miss&&!!tm&&tm.c!=="inf",ih=miss?.4:T.t==="b"?3:hv?1.5:.4;let ix=tx,iy=ty;
  if(gun){const bk=T.t==="b"?BL[T.o.k].r*.7:hv?1.4:0;ix-=Math.cos(wa)*bk;iy-=Math.sin(wa)*bk;if(miss){ix+=R2(-5,5);iy+=R2(-5,5);}}
  if(!w.bom&&w.d<200)ev("shot",{x:m.x,y:m.y,tx:ix,ty:iy,w:w.t,c:m.c,d:w.d,h:gun?ih:T.t==="b"?3:1,m,n:nOf(R),u:m.u,wn:w.n});
  if(gun)ev("boom",{x:ix,y:iy,r:Math.min(6.5,1.7+w.d/45),h:ih,v:hv,sh:1,rk:RKT.test(w.n)?1:0,dl:RKT.test(w.n)?q/62:w.d<200?q/150:0});
  if(w.bom){const fl=1+q/70,n=w.salvo||1;for(let z=0;z<n;z++){const er=(tm&&tm.mv?5:2.6)+(n>1?6:0),a=Math.random()*6.28,g=Math.random()*er;G.shells.push({s:R.s,x:tx+Math.cos(a)*g,y:ty+Math.sin(a)*g,fx:m.x,fy:m.y,t:fl+z*.22,T:fl,r:w.a,d,ty:"e",mor:w.mor||0,id:R.id,bld:0,rk:n>1?1:0});}ev("shot",{x:m.x,y:m.y,tx,ty,w:"h",c:m.c,d:w.d,m,n:nOf(R),u:m.u,rk:n>1?n:0});return;}
  if(miss)return;
  const o={s:R.s,R,mor:w.mor,para:w.para,fx:m.x,fy:m.y};
  if(T.t==="b")hurtB(T.o,d*(w.bnk&&BL[T.o.k].def?w.bnk:1)+(w.bld||0),w.t,o);else if(T.t==="o")T.o.hp-=d;
  else{o.x=w.inf&&tm.c==="inf"?w.inf*.8:0;if(w.d>=48&&tm.c==="inf")o.blast=1;hurtM(T.o,tm,d,w.t,o);if(w.a)for(const e of T.o.m)if(e!==tm&&!e.dead&&Math.hypot(e.x-tx,e.y-ty)<w.a)hurtM(T.o,e,d*.45,w.t,{...o,x:0,para:0,blast:w.d>=48});}
  if(w.t==="e")ev("boom",w.n==="Grenade"?{x:tx,y:ty,r:3.8,pl:1}:{x:tx,y:ty,r:2.2,sm:1});if(w.once){m.hp=0;m.dead=1;m.why=2;m.dx=0;m.dy=0;}}
function hitP(p,d,s){const df=has(p.s,"seal")?20:0,x=Math.max(4,d-df)*(p.t==="f"?.28:.25);p.hp-=x;if(p.hp<=0&&!p.dead){p.dead=1;stt(p.s).lp++;ev("pdie",{x:p.x,y:p.y,a:p.a,t:p.t,n:nOf(p)});G.S[s].pts=Math.min(5000,G.S[s].pts+18);const b=G.blds.find(q=>q.id===p.af);if(b&&b.air)b.air[p.t][p.sl]=G.t+(p.t==="f"?45:90);if(p.s==="p"&&p.t!=="t")msg((p.t==="f"?"Fighter":"Bomber")+" shot down");if(p.t==="t"&&p.s==="p")msg("Transport shot down");}}

// ---------- testing mode: no enemy, no costs, put anything anywhere ----------
function testTick(){const T=G.test;for(const s of SS()){const S=G.S[s];S.money=99999;S.pts=5000;S.up=true;for(const k in S.cd)if(S.cd[k]>G.t+2)S.cd[k]=G.t+2;}
  if(T.fast){for(const b of G.blds){for(const q of b.q)q.t=Math.min(q.t,.6);if(b.un>1)b.un=1;if(b.pk>1)b.pk=1;if(b.res)b.res.t=Math.min(b.res.t,.5);if(b.air)for(const t of["f","b"])b.air[t]=b.air[t].map(v=>v>G.t+3?G.t+3:v);}for(const R of G.regs)if(R.form&&R.rs<fillT(R,R.dead[0]||R.m[0].u)-.35)R.rs=fillT(R,R.dead[0]||R.m[0].u)-.35;}
  if(T.see)VG.p.fill(1);}
function testClear(s){for(const R of G.regs)if(!s||R.s===s)R.m.length=0;G.regs=G.regs.filter(R=>R.m.length);G.blds=G.blds.filter(b=>s&&b.s!==s);G.planes=[];G.shells=[];G.zones=[];G.objs=[];for(const t of["p","e"])G.T[t].seen={};links();}
// ---------- one step ----------
function step(dt){if(G.over)return;G.t+=dt;GPN=0;G.visT-=dt;if(G.visT<=0){G.visT=.3;links();vision();}
  for(const s of SS()){const S=G.S[s],e=econ(s);S.money=Math.max(0,S.money+e.m*dt/60);{const w=S.lean;S.lean=S.money<1&&e.m<0?e.short:1;if(s==="p"&&S.lean<1&&!(w<1)&&G.t-(S.lw||-99)>40){S.lw=G.t;msg("Out of money and short of ammo or oil: healing and repairs slow down, and regiments outside supply lose health");}}S.pts=Math.min(5000,S.pts+dt*(1+.1*G.cities.reduce((t,c)=>t+(c.o===s),0)));}
  tally();if(!G.sfm&&G.t>16){G.sfm=1;const q=softG();if(q&&!G.test)msg("Deep "+q+": off the roads, halftracks, armored cars, scouts and engineers are slowed. Roads and towns are firm ground");}
  if(G.ld)ld_step(dt); /* landing */stepB(dt);for(const R of G.regs)stepR(R,dt);apart();stepS(dt);stepP(dt);stepO(dt);
  for(const c of G.cities){let p=null,e=null;for(const R of G.regs)if(!R.rout&&!R.fake&&!isT(R)&&!(R.fly>0)&&D(R,c)<CITYR)tm(R.s)==="p"?p=p||R.s:e=e||R.s;const s=p&&!e?p:e&&!p?e:null;if(s&&(!c.o||en(c.o,s))){if(!c.cs||en(c.cs,s)){c.cs=s;c.cap=0;}c.cap+=dt;if(c.cap>=1){c.o=s;c.cap=0;c.cs=null;msg(c.n+(s==="p"?" captured":en(s,"p")?" lost to the enemy":" captured by an ally"),c);}}else{c.cap=0;c.cs=null;}}
  reap();if(!G.test||G.test.ai)for(const s of SS())if((s!=="p"||G.auto)&&!(NETP&&s==="e")){const A=G.ai[s];A.tick-=dt;if(A.tick<=0){A.tick=aiQ(A).think+Math.random()*.2;if(!(G.ld&&ld_ai(s)))/* landing */aiThink(s);}}
  if(G.test)testTick();if(!G.over&&!G.test){const alive={};for(const s of SS()){const a=G.ld&&ld_isA(s)?ld_alive(s)/* landing */:G.blds.some(b=>b.s===s&&BL[b.k].hq)||G.regs.some(R=>R.s===s&&isT(R)&&BL[R.k.slice(1)].hq);if(a)alive[tm(s)]=1;else if(!G.S[s].out&&!(s==="p"&&G.mis&&G.mis.nohq)){G.S[s].out=1;if(SS().length>2)msg(s==="p"?"Your last HQ is gone. Your allies fight on":NAT[nat(s)].n+" is out of the battle");}}
    if(!alive.e&&!(G.mis&&G.mis.hold)/* a mission that is won by the clock goes on */)G.over="win";else if(!alive.p&&!(G.mis&&G.mis.nohq)/* a mission that begins without a headquarters */)G.over="loss";if(G.over)ev("over",{});}}
// a new or battered regiment fills up one unit at a time while it is in supply
const fillT=(R,u)=>{const c=UN[nOf(R)][u].c;return(c==="inf"?5.5:c==="tank"?13:9)*(R.k==="recon"||R.k==="cons"?.75:1);};
function forming(R,b){const L=R.m.slice(1).map(m=>m.u);R.dead=L;R.m.length=1;R.form=1;R.rs=0;}
function joinUp(R,u){const n=nOf(R),m=mkMember(n,u,R),b=G.blds.find(b=>b.id===R.hq&&rd(R).hq.split(" ").includes(b.k)),h=b&&D(b,R)<170?b:home(R),q=h&&D(h,R)<170?door(h):null;m.hp=maxHp(R.s,u,R.natv);if(q){m.x=q.a.x;m.y=q.a.y;m.a=m.ta=0;m.in=.1;m.ex={x:q.b.x,y:q.b.y};m.nw=1;}else if(h&&D(h,R)<120){m.x=h.x;m.y=h.y;m.nw=1;}R.m.push(m);const o=rd(R).m.map(e=>e[0]);R.m.sort((a,b)=>o.indexOf(a.u)-o.indexOf(b.u));}
function reap(){for(const R of G.regs){if(!R.m.some(m=>m.dead))continue;for(const m of R.m)if(m.dead){ev(m.c==="inf"?"idie":"vdie",{x:m.x,y:m.y,a:m.a,ta:m.ta,u:m.u,n:nOf(R),s:R.s,why:m.why||1,dx:m.dx||0,dy:m.dy||0,fake:R.fake});if(m.why!==0&&!R.fake){R.dead.push(m.u);if(!isT(R))stt(R.s)[m.c==="inf"?"li":"lv"]++;}}R.m=R.m.filter(m=>!m.dead);}
  for(const R of G.regs)if(!R.m.length&&!R.fake&&!R.done&&!isT(R))stt(R.s).rl++;for(const R of G.regs)if(!R.m.length&&R.s==="p"&&!R.fake&&!R.done)msg(rd(R).n+" lost",R);G.regs=G.regs.filter(R=>R.m.length);
  for(const b of G.blds)if(b.hp<=0){stt(b.s).lb++;if(b.k!=="corps")G.S[b.s].money+=Math.round(bldPrice(nOf(b),b.k)*.5);ev("bdie",{x:b.x,y:b.y,b:b.k,n:nOf(b)});if(G.ld&&BL[b.k].ld&&m2_nmMap(G.M.id))m2_wreck(b);if(b.air)for(const p of G.planes)if(p.af===b.id)p.af=0;if(!BL[b.k].def||b.s==="p")msg((b.s==="p"?"Your ":NAT[nOf(b)].adj+" ")+BL[b.k].n+" destroyed",b);for(const f of foes(b.s))G.S[f].pts=Math.min(5000,G.S[f].pts+60/G.size);}
  G.blds=G.blds.filter(b=>b.hp>0&&!b.sold);G.planes=G.planes.filter(p=>!p.dead&&!p.gone);}
function stepB(dt){for(const b of G.blds){const d=BL[b.k],s=b.s,N=nOf(b);if(b.wq)nextBuy(b);if(d.z&&!d.def&&b.k!=="corps"&&!b.un){const M=d.hq?90:60;b.st=b.on?Math.min(M,(b.st||0)+dt):Math.max(0,(b.st||0)-dt);}
    if(b.pk){b.pk-=dt;if(b.pk<=0){b.pk=0;const R=addR(s,"#"+b.k,b.x,b.y,0);R.m[0].hp=500*clamp(b.hp/d.hp,.2,1);for(const q of G.regs)if(q.hq===b.id)q.wait=R.id;R.old=b.id;b.gone=1;}continue;}
    if(b.un>0&&!d.def){b.un-=dt;b.hp=Math.min(d.hp,b.hp+d.hp*.75*dt/b.tot);if(b.un<=0){b.un=0;links();if(s==="p")msg(d.n+" is up",b);}continue;}
    if(b.un>0){let E=0;for(const R of G.regs)if(R.fix===b.id&&R.s===s)for(const m of R.m)if(m.ham)E++;if(E){const v=E/6*(has(s,"constr")?1.6:1)*dt;b.un=Math.max(0,b.un-v);b.hp=Math.min(d.hp,b.hp+d.hp*.75*v/b.tot);if(!b.un&&s==="p")msg(d.n+" is finished",b);}}
    const live=!d.def&&(b.on||b.k==="corps"||d.hq);if(b.q.length&&live){const q=b.q[0];q.t-=dt;if(q.t<=0){b.q.shift();const m=fw(s);if(q.r){const R=addR(s,q.r,b.x+m*(d.r+8),b.y+R2(-10,10),b.id,b.natv?{natv:b.natv}:{});if(used(b)>bldSlots(N,b.k)){const c=G.blds.find(q=>q.s===s&&q.k==="corps");if(c)R.hq=c.id;}R.mor=maxMor(R);forming(R,b);fileOut(R,b);if(b.ral)order(R,b.ral.x+R2(-6,6),b.ral.y+R2(-6,6));else order(R,b.x+m*(d.r+22),b.y+R2(-26,26));if(b.ral&&b.via)R.wq=b.via.map(p=>({t:"mv",x:p.x+R2(-6,6),y:p.y+R2(-6,6)}));if(s==="p")msg(rd(R).n+" ready",R);}
      else{const R=addR(s,"#"+q.b,b.x+m*(d.r+6),b.y+R2(-8,8),0);fileOut(R,b);if(q.dest){R.auto=1;if(q.dest.fwd)R.fwd=1;deploy(R,q.dest.x,q.dest.y);}else if(b.ral)order(R,b.ral.x+R2(-5,5),b.ral.y+R2(-5,5),"go");if(s==="p")msg(BL[q.b].n+" truck ready",R);}}}
    if(b.res&&b.on){b.res.t-=dt;if(b.res.t<=0){G.S[s].tech[b.res.k]=1;stt(s).re++;if(s==="p")msg(TC[b.res.k][0]+" researched");b.res=null;}}
    if(!b.un&&!d.def&&b.hp<d.hp&&G.t-(b.last||-99)>6&&inZone(s,b.x,b.y))b.hp=Math.min(d.hp,b.hp+d.hp*.002*dt);
    if(b.air&&b.on)for(const p of G.planes)if(en(p.s,s)&&!p.free&&D(p,b)<150&&!p.dead){const n=G.planes.filter(q=>q.job==="cap"&&q.tid===p.id).length,want=p.t==="f"?1:2;if(n<want){const i=b.air.f.findIndex(t=>t>=0&&t<=G.t);if(i>=0){launch(b,"f",i,{job:"cap",tid:p.id});b.air.f[i]=-1;}}}
    const w=bldGun(N,b.k);if(w&&!w.ldx/* landing */&&(!b.un||d.def)){b.cd-=dt;if(b.cd<=0){let dm=w.d+(b.guard>G.t?15:0)+(w.t==="b"&&!w.air&&has(s,"mguns")?4:0)+(w.air&&has(s,"prox")?10:0);if(d.def)dm*=.45+.55*b.hp/d.hp;let rg=w.rg*(w.bom&&has(s,"longr")?1.15:1);b.cd=w.r*(w.bom&&has(s,"firectl")?.83:1);
      if(w.air){const p=G.planes.find(p=>en(p.s,s)&&!p.free&&D(p,b)<rg);if(p){b.ta=Math.atan2(p.y-b.y,p.x-b.x);b.fx=G.t;ev("aa",{x:b.x,y:b.y,tx:p.x,ty:p.y});if(Math.random()<.4)hitP(p,dm,s);}else b.cd=.3;}
      else{let T=null,bd=rg;for(const R of G.regs)if(en(R.s,s)&&!(R.fly>0)){const q=D(R,b);if(q<bd&&sees(s,R.x,R.y)&&(w.bom?q>(w.min||16)&&!ownNear(s,R.x,R.y,w.a+4):sightOK(b.x,b.y,R.x,R.y,FCLOSE*1.5))){bd=q;T=R;}}if(T){const m=T.m[Math.floor(Math.random()*T.m.length)];b.ta=Math.atan2(m.y-b.y,m.x-b.x);b.fx=G.t;if(w.bom)G.shells.push({s,x:m.x+R2(-4,4),y:m.y+R2(-4,4),fx:b.x,fy:b.y,t:1+bd/70,T:1+bd/70,r:w.a,d:dm,ty:"e",mor:w.mor});else if(Math.random()<.8)hurtM(T,m,dm,"b",{s,fx:b.x,fy:b.y});{const o=b.k==="bunker"?1.7:0;ev("shot",{x:b.x+Math.cos(b.ta)*o,y:b.y+Math.sin(b.ta)*o,tx:m.x,ty:m.y,w:w.bom?"h":"b",c:"bld",n:N,d:dm,z:d.hq?10:o?1.25:2});};}else b.cd=.3;}}}}
  if(G.blds.some(b=>b.gone))G.blds=G.blds.filter(b=>!b.gone);}
// desert sand and snow, as in the original: infantry goes no faster than Slow and vehicles no faster than Medium. Roads and towns are packed hard. Upgrades, formations and orders still add to that
const SOFTG={desert:"sand",m7_desert:"sand",m7c_desert:"sand",snow:"snow",m7_taiga:"snow",m7_arct:"snow",m7c_arct:"snow"},softG=()=>SOFTG[G.M&&G.M.th]||"";
const hardAt=(x,y)=>{const k=gcell(x,y);return k>=0&&RDC!=null&&(RDC[k]&3)>0||inCity(x,y);};
const softCap=(R,v)=>softG()&&!hardAt(R.x,R.y)?Math.min(v,R.m[0].c==="inf"?SP.S:VSP.M):v;
// ---------- what the battle report at the end counts ----------
function stt(s){const S=G.S[s];return S.st||(S.st={ki:0,kv:0,li:0,lv:0,lp:0,lb:0,rr:0,rl:0,op:0,re:0});}
function tally(){if(G.hT>G.t)return;const H=G.hist||(G.hist=[]);G.hD=G.hD||10;G.hT=G.t+G.hD;const v={p:0,e:0};for(const R of G.regs)if(!isT(R)&&!R.fake&&R.life==null)v[tm(R.s)]+=might(R)||0;H.push([Math.round(G.t),Math.round(v.p),Math.round(v.e)]);if(H.length>120){G.hist=H.filter((q,i)=>i%2===0);G.hD*=2;}}
const TICK5=R=>{if(G.t<(R.t5||0))return false;R.t5=G.t+.25+(R.id%5)*.02;return true;};
function stepR(R,dt){if(R.life!=null&&(R.life-=dt)<=0){for(const m of R.m){m.dead=1;m.why=0;}return;}if(R.fly>0){R.fly-=dt;for(const m of R.m)m.mv=0;return;}
  if(TMOVE){if(blk(R.x,R.y)){const p=R.ox!=null&&!blk(R.ox,R.oy)?{x:R.ox,y:R.oy}:openSpot(R.x,R.y);R.x=p.x;R.y=p.y;R.gp=null;}else{R.ox=R.x;R.oy=R.y;}}
  if(R.wq?.length)nextOrder(R);const d=rd(R),s=R.s;R.bf=R.bf?.filter(b=>b.t>G.t);const mm=maxMor(R);
  if(!isT(R)&&!R.fake){const bp=brk(R),hit=G.t-(R.hit??-99)<3;if(hit&&!R.rout&&!(R.nr>G.t))R.mor=Math.max(0,R.mor-(.5+(1-R.m.length/Math.max(1,R.m.length+R.dead.length)))*dt/(dug(R)?1.5:1)*(G.t-(R.fk||-9)<3?1.6:1)*(has(s,"folg")&&d.air?.75:1));if(R.mor>bp+2)R.tired=0;if(!R.rout&&!(R.nr>G.t)&&(R.tired?R.mor<=0&&hit:R.mor<=bp)&&!(G.ld&&ld_hold(R))/* landing */){breakUp(R);R.tired=1;if(s==="p")msg(d.n+" is routing",R);}if(R.rout&&G.t>=(R.rt||0)){R.rout=false;stop(R);}if(R._hot&&!R.fake&&R._t)R.xp+=dt*xpT(R,R._t);if(!R.fake&&tier(R)>(R.lvu|0)){R.lvu=tier(R);R.pro=G.t;if(s==="p")msg(d.n+" is now "+TIERS[R.lvu],R);}if(hit&&R._hot){G.S[s].pts=Math.min(5000,G.S[s].pts+dt*.5);}}
  R.tT=(R.tT||0)-dt;if(R.tT<=0||R.fresh){R.tT=.35;R._t=R.fake||R.rout||R.mode==="fall"||isT(R)||(form(R)==="co"&&!R.at)?null:target(R);lane(R,R._t);if(R.gd&&!R.rout)onGuard(R);if(R.sc&&!R.rout)onScout(R);if(R.dv)divStep(R);if(R.gnd&&!R.rout)onGround(R);}if(!isT(R)){const e=R.tired?.5:R.tx==null&&R.fm!=="co"?1:FORM[form(R)][0],v=R.ef??1;R.ef=v<e?Math.min(e,v+dt*.01):Math.max(e,v-dt*.02);}const T=R.mode!=="mv"&&R._t&&(R._t.t==="r"?R._t.o.m.length:R._t.o.hp>0)?R._t:null;
  let mx=null,my=null,sp=softCap(R,d.sp)*(isT(R)?1:FORM[form(R)][1])*(R.at||R._hot?1.25:1);const hot=T&&T.d<T.E;R._hot=!!hot;
  if(R.rout){mx=R.tx;my=R.ty;}
  else if(R.mode==="mv"||R.mode==="fall"||R.mode==="go"||R.mode==="deploy"){mx=R.tx;my=R.ty;}
  else if(R.mode==="atk"){if(hot){}else if(R.at&&T){mx=T.o.x;my=T.o.y;}else if(T&&T.t==="r"&&T.d<T.E+26){mx=T.o.x;my=T.o.y;}else if(R.tx!=null){mx=R.tx;my=R.ty;}else if(!R.at)stop(R);}
  if(m0(R)&&has(s,"diesel")&&R.m.some(m=>m.c==="tank"))sp*=1.15;if(R.k==="recon"&&has(s,"sahar"))sp*=1.25;sp*=buf(R,"sp");if(R.dv&&R.dsp&&!R.rout)sp=Math.min(sp*1.35,softCap(R,R.dsp[0])*FORM[form(R)][1]*buf(R,"sp"))*R.dsp[1];
  // infantry after a fight on the advance: the emblem moves up to where the men are, they do not walk back to it (infhold.js)
  const IH=R.m[0].c==="inf"&&!R.rout&&!isT(R)&&!R.fake&&typeof ih_hold==="function"?ih_hold(R,T,hot,mx,dt):0;if(IH===2)mx=my=null;
  const AV=R.m[0].c!=="inf",now=TICK5(R);if(now||R.tn==null)R.tn=near62(R.x,R.y,R.m.length>1?96:72)?1:0;
  // round the houses, not through them
  const fx=mx,fy=my,wp=mx!=null&&!(R.fly>0)?nav(R,mx,my):null;if(wp){mx=wp.x;my=wp.y;}
  if(mx!=null&&!(R.fly>0)&&R.k!=="alp")sp*=RISE.sl(R.x,R.y,mx,my,R.m[0].c!=="inf"); // up a slope of loose sand (rise.js)
  const rough=inFor(R.x,R.y)&&!(R.k==="alp");if(rough)sp=Math.min(sp,AV&&!R.m.some(m=>m.c==="inf")?SP.S*1.1:SP.S*.8);else if(AV&&inCity(R.x,R.y))sp=Math.min(sp,VSP.M);if(AV){R.v=mx==null?0:Math.min(sp,(R.v||0)+6*dt);if(mx!=null)sp=Math.max(1.5,R.v);}
  if(mx!=null){const dx=mx-R.x,dy=my-R.y,q=Math.hypot(dx,dy);if(q<2&&!wp){if(R.mode==="deploy"){const k=R.k.slice(1),e=canPut(s,k,R.tx,R.ty);if(e){const p=nearSpot(s,k,R.tx,R.ty);if(p){R.tx=p.x;R.ty=p.y;}else{if(s==="p")msg(e);stop(R);}}else{const b=addB(s,k,R.tx,R.ty,0);for(const o of G.regs)if(o.wait===R.id){o.hq=b.id;o.wait=0;}R.done=1;R.m.length=0;R.dead=[];return;}}
      else if(!R.rout){const b=R.bu;stop(R);if(b){const e=canPut(s,b.k,b.x,b.y);if(e||G.S[s].money<BL[b.k].p){if(s==="p")msg(e||"Not enough money");}else{G.S[s].money-=BL[b.k].p;R.fix=addB(s,b.k,b.x,b.y,0).id;}}}}
    else{// a plain move that is blocked just short of its spot counts as arrived, so the regiment can fight again
      if(R.mode==="mv"&&!R.bu&&!R.rout&&!wp){if(!(q>R.bq-.5)){R.bq=q;R.bt=G.t;}else if(q<40&&G.t-R.bt>1.5)stop(R);}
      let lag=0;for(const m of R.m)if(!m.nw&&!m.fr&&m.lg>lag)lag=m.lg>55?Math.max(lag,24):m.lg;const lk=AV?lag>40?.12:lag>14?clamp(1.25-lag*.03,.15,1):1:lag>9?clamp(1.2-lag*.028,.2,1):1;const st=Math.min(q,sp*dt*(R.m.some(m=>m.in>0&&!m.nw)?.12:lk));if(q>0){const nx=R.x+dx/q*st,ny=R.y+dy/q*st;if(TMOVE&&blk(nx,ny)){if(!blk(nx,R.y))R.x=nx;else if(!blk(R.x,ny))R.y=ny;else if(G.t>(R.gk||0)){R.gp=null;R.gk=G.t+1;}}else{R.x=nx;R.y=ny;}}{const T=R.tr||(R.tr=[]),l=T[T.length-1];if(!l||Math.hypot(l[0]-R.x,l[1]-R.y)>3.5){T.push([Math.round(R.x*10)/10,Math.round(R.y*10)/10]);if(T.length>30)T.shift();}}// wedged between its own buildings: let it squeeze through
      {const z=R.sq;if(!z||Math.hypot(R.x-z[0],R.y-z[1])>3)R.sq=[R.x,R.y,G.t];else if(G.t-z[2]>4){R.np=G.t+3;z[2]=G.t;}}const a=Math.atan2(dy,dx);let da=a-R.a;da=Math.atan2(Math.sin(da),Math.cos(da));{const tr=(AV?1.5:2.4)*dt;R.a+=clamp(da,-tr,tr);}}R.still=0;}
  else R.still+=dt;
  if(hot&&!R.rout&&!R.fake&&R.mode!=="fall")contact(R,T);
  // members
  if(now||R.nar==null){const c=TMOVE?CLR[gcell(R.x,R.y)]||0:250,was=R.nar;R.nar=mx!=null&&!hot&&c<(was?30:22)?1:0;if(!R.nar&&R.tn&&!R.fix){R.nar=0;const L=layout(R,R.m.length),c=Math.cos(R.a),q=Math.sin(R.a);for(const[f,l]of L)if(crosses(R.x,R.y,R.x+c*f-q*l,R.y+q*f+c*l,R.m.length>1&&AV?1.8:.9)){R.nar=1;break;}}if(was!==R.nar){R._ly=null;R.pm=null;}}
  const jb=R.fix&&mx==null&&!R.rout?G.blds.find(b=>b.id===R.fix):null,job=jb&&D(jb,R)<BL[jb.k].r+34?{x:jb.x,y:jb.y,a:(R.id%7)*.9,r:BL[jb.k].r+(BL[jb.k].def?1.2:1.6)}:null;
  const n=R.m.length,ca=Math.cos(R.a),sa=Math.sin(R.a),act=T&&mx==null&&(hot||R.m.some(m=>G.t-m.fx<4)),ha=mx!=null?Math.atan2(my-R.y,mx-R.x):R.a;layout(R,n);if(!R.pm||R.pk!==R._lk+n||(mx!=null&&Math.abs(angd(ha,R.pa))>1.1&&now))assign(R,n,ha);let ffd=20,ffp=null;const face=act?Math.atan2(T.o.y-R.y,T.o.x-R.x):R.gnd&&mx==null?Math.atan2(R.gnd.y-R.y,R.gnd.x-R.x):null;
  for(let i=0;i<n;i++){const m=R.m[i],u=UN[nOf(R)][m.u];let[f,l]=slotOf(R,R.pm[i]??i,n),dx_=ca,dy_=sa;if(R.nar){f=Math.min(0,f-4);if(R.tn)l*=.7;}let gx=R.x+ca*f-sa*l,gy=R.y+sa*f+ca*l;
    {if(R.nar&&f<0&&R.tr&&R.tr.length>1){// in a narrow place the column follows the way its head went
        let need=-f,px=R.x,py=R.y,tx=ca,ty=sa;for(let k=R.tr.length-1;k>=0&&need>0;k--){const t=R.tr[k],e=Math.hypot(px-t[0],py-t[1]);if(e<.01)continue;tx=(px-t[0])/e;ty=(py-t[1])/e;if(e>=need){px-=tx*need;py-=ty*need;need=0;}else{need-=e;px=t[0];py=t[1];}}if(need>0){px-=tx*need;py-=ty*need;}gx=px-ty*l;gy=py+tx*l;dx_=tx;dy_=ty;}
      if(R.tn&&inWall(gx,gy,1)){const o={x:gx,y:gy};pushOut(o,1.8);gx=o.x;gy=o.y;}if(blk(gx,gy))for(const u of[.6,.3,0]){const X=R.x+(gx-R.x)*u,Y=R.y+(gy-R.y)*u;if(!blk(X,Y)||!u){gx=X;gy=Y;break;}}}
    // at work: a place on the ring round the job, moving on to the next one every few seconds
    if(job){const q=job.a+i/n*Math.PI*2+Math.floor(G.t/5.5+i*.13)*Math.PI*2/n;gx=job.x+Math.cos(q)*job.r;gy=job.y+Math.sin(q)*job.r;}m.ham=0;
    if(m.par>0){m.par-=dt;m.mv=0;}else if(m.in>0){m.in-=dt;m.mv=0;continue;}else{if(m.ex){gx=m.ex.x;gy=m.ex.y;if(Math.hypot(gx-m.x,gy-m.y)<3)m.ex=null;}else if(hot&&u.rush&&T.t==="r"&&T.d<40){gx=T.o.x;gy=T.o.y;}else if(hot&&u.w[0]?.once){gx=T.o.x;gy=T.o.y;}
    else if(act&&!job&&u.w[0]&&!u.w[0].air&&!u.w[0].bom){// once anyone is fighting, each goes to the range that suits his own weapon
      const p=IH&&m.c==="inf"?ih_at(R,m,u,T,gx,gy,i,n):fightAt(R,m,u,T,gx,gy,i,n);gx=p.x;gy=p.y;}else if(IH&&!job&&mx==null&&m.c==="inf"){gx=m.x;gy=m.y;m.fg=null;}else m.fg=null;
    if(TMOVE){if(m.bk>1.2&&!m.gp){const p=gpath(m.x,m.y,gx,gy,{force:1});m.gp=p&&p.length>1?p:null;if(m.gp){const k=gcell(m.x,m.y);if(k>=0&&!(TG[k]&35))m.gp.unshift({x:(k%GX+.5)*GC,y:((k/GX|0)+.5)*GC});}m.bk=.5;m.gq=G.t+9;}if(m.gp){if(G.t>m.gq||m.gp.length<2)m.gp=null;else{{const d=Math.hypot(m.gp[0].x-m.x,m.gp[0].y-m.y);if(d<1.2||d<4.5&&lineOpen(m.x,m.y,m.gp[1].x,m.gp[1].y,0))m.gp.shift();}gx=m.gp[0].x;gy=m.gp[0].y;}}}
    m.lg=Math.hypot(gx-m.x,gy-m.y);if(AV&&!m.nw){const e=Math.hypot(m.x-R.x,m.y-R.y);if(e>ffd){ffd=e;ffp=m;}}if(m.nw&&m.lg<9&&!m.ex)m.nw=0;
    const lg=m.gp||m.ex?null:legOf(m,gx,gy,R);if(lg){gx=lg.x;gy=lg.y;}
    if(m.c!=="inf"&&u.mdl!=="pgun"){const go=mx!=null&&!job&&!m.ex,V=go?(m.lg>8?Math.max(sp,u.sp*(m.lg>20?1:.75)):sp):Math.max(4,(act||m.nw?u.sp:u.sp*.8)*(rough?.6:1));drive(R,m,gx,gy,go?{x:dx_,y:dy_,leg:lg||m.gp?1:0}:null,V,dt,act?(m.wt>G.t-1?m.wa:FIXG.test(u.mdl)?face:null):R.gnd&&mx==null?face:null,lg||m.gp?1:0);if(job)m.ta=m.a;}else{
    const dx=gx-m.x,dy=gy-m.y,q=m.thr&&G.t-m.thr<.95&&mx==null?0:Math.hypot(dx,dy);if(q>(mx!=null?.3:1.4)){const v=Math.max(sp,mx==null?u.sp*.9:0)*(q>4?1.12:1)*(rough&&sp>6?1:1),st=Math.min(q,v*dt);{let nx=m.x+dx/q*st,ny=m.y+dy/q*st;if(TMOVE){if(blk(nx,ny)&&!blk(m.x,m.y)){if(!blk(nx,m.y))ny=m.y;else if(!blk(m.x,ny))nx=m.x;else{nx=m.x;ny=m.y;}m.bk=(m.bk||0)+dt;}else if(m.bk>0)m.bk=Math.max(0,m.bk-dt*.4);}m.x=nx;m.y=ny;}if(!m.ex)pushOut(m,m.c==="inf"?.8:2.2);m.mv=v;let da=Math.atan2(dy,dx)-m.a;da=Math.atan2(Math.sin(da),Math.cos(da));m.a+=clamp(da,-(m.c==="inf"?9:3)*dt,(m.c==="inf"?9:3)*dt);}else if(job){m.mv=0;const w=Math.atan2(job.y-m.y,job.x-m.x);let da=w-m.a;da=Math.atan2(Math.sin(da),Math.cos(da));m.a+=clamp(da,-7*dt,7*dt);m.ta=m.a;if(m.u==="eng"&&Math.abs(da)<.5)m.ham=1;}else{m.mv=0;if(face!=null&&(m.c==="inf"||FIXG.test(u.mdl))){let da=(m.wt>G.t-1?m.wa:face)-m.a;da=Math.atan2(Math.sin(da),Math.cos(da));const tr=(m.c==="inf"?6:2.4)*dt;m.a+=clamp(da,-tr,tr);}}}}
    if(m.c!=="inf"&&!(hot&&u.w[0]?.air)){let da=(!hot?m.a:G.t-m.fx<1.5?m.ta:face)-m.ta;da=Math.atan2(Math.sin(da),Math.cos(da));m.ta+=clamp(da,-1.4*dt,1.4*dt);}
    if(!R.rout&&!m.ham&&R.mode!=="fall"&&!R.fake)for(let w=0;w<u.w.length;w++){m.cd[w]-=dt;if(m.cd[w]<=0&&!(m.par>0)){const W=u.w[w];if(R.gnd&&W.bom){if(mx==null)fireGround(R,m,W,w);}else if(W.air||(T&&T.d<T.E+30))fire(R,m,W,w,T,dt);if(m.cd[w]<=0)m.cd[w]=.3;}}
    if(R.burn>G.t)m.hp>8&&(m.hp-=dt);}
  R.fp=ffp?{x:ffp.x,y:ffp.y}:null;
  // rest, resupply and replacements
  const z=inZone(s,R.x,R.y),q=G.t-R.last,rs=(has(s,"forage")?1.15:1)*(has(s,"plenty")?1.1:1);if(q>3&&!R.rout&&mx==null)R.mor=Math.min(mm,R.mor+(z?3:2)*LVR[tier(R)]*dt);R.mor=Math.min(R.mor,mm);
  if(!isT(R)&&!R.fake){if(!R.hq||!(G.blds.some(b=>b.id===R.hq)||R.wait)){R.hq=0;const b=G.blds.find(b=>b.s===s&&d.hq.split(" ").includes(b.k)&&!b.un&&used(b)<bldSlots(nOf(b),b.k));if(b)R.hq=b.id;}
    const op=bufA(R,"heal"),ok=(z&&R.hq&&!R.wait&&q>4)||op;if(!z&&!R.fake&&!isT(R)&&(G.S[s].lean??1)<1)for(const m of R.m){m.hp-=maxHp(s,m.u,R.natv)*.006*(.75+Math.random())*dt;if(m.hp<=0&&!m.dead){m.dead=1;m.why=1;m.dx=R2(-1,1);m.dy=R2(-1,1);G.S[s].lost++;}}if(ok){let full=true;for(const m of R.m){const h=maxHp(s,m.u,R.natv);if(m.hp>h)m.hp=h;if(m.hp<h&&(full||op)){m.hp=Math.min(h,m.hp+h*(op?.12:m.c==="inf"?.3:.12)*rs*(G.S[s].lean??1)*dt);full=false;}}
      if(!R.form&&full&&R.dead.length&&z&&R.hq){R.rs+=dt*rs*(op?3:1);if(R.rs>fillT(R,R.dead[0])){R.rs=0;joinUp(R,R.dead.shift());}}}if(R.form){if(!R.dead.length)R.form=0;else if(z&&R.hq&&!R.wait&&!R.rout){R.rs+=dt*rs*(G.S[s].lean??1);if(R.rs>fillT(R,R.dead[0])){R.rs=0;joinUp(R,R.dead.shift());if(!R.dead.length){R.form=0;if(s==="p")msg(d.n+" is at full strength",R);}}}}}
  else if(isT(R)&&z&&q>4)R.m[0].hp=Math.min(500,R.m[0].hp+8*dt);
  if(R.k==="eng"){let b=R.fix?G.blds.find(b=>b.id===R.fix):null;if(R.fix&&(!b||!canFix(b)))R.fix=0,b=null;if(!R.fix&&R.mode==="idle"&&!R.rout&&!hot&&!R.wq?.length)for(const q of G.blds)if(q.s===s&&canFix(q)&&D(q,R)<BL[q.k].r+26){R.fix=q.id;break;}
    if(b&&!b.un){const w=R.m.reduce((t,m)=>t+(m.ham?1:0),0);if(w){b.hp=Math.min(BL[b.k].hp,b.hp+w*(has(s,"constr")?8:5)*(G.S[s].lean??1)*dt);R.rep=G.t;}}}}
const m0=R=>R.m[0],nudge=(R,dx,dy)=>{if(TMOVE&&blk(R.x+dx,R.y+dy))return;R.x+=dx;R.y+=dy;};
function apart(){const L=G.regs;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(en(a.s,b.s)||a.fly>0||b.fly>0)continue;const rr=(m0(a)?.c==="inf"?8:12)+(m0(b)?.c==="inf"?8:12);let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<rr){if(d<.1){dx=1;dy=.3;d=1;}const p=(rr-d)*.06;if(a.mode!=="deploy")nudge(a,-dx/d*p,-dy/d*p);if(b.mode!=="deploy")nudge(b,dx/d*p,dy/d*p);}}
  for(const R of L)if(R.mode!=="deploy"&&!(R.np>G.t))for(const b of G.blds){if(R.out===b.id){if(D(R,b)>BL[b.k].r+9&&!R.m.some(m=>m.in>0||m.ex))R.out=0;else continue;}const r=BL[b.k].r+(m0(R)?.c==="inf"?3:6),dx=R.x-b.x,dy=R.y-b.y,d=Math.hypot(dx,dy);if(d<r&&d>.01){const k=(r-d)*.5;nudge(R,dx/d*k-dy/d*k*.6,dy/d*k+dx/d*k*.6);}}}
function stepS(dt){for(const q of G.shells){q.t-=dt;if(q.t<=0){const R=G.regs.find(r=>r.id===q.id);blast(q.s,q.x,q.y,q.r,q.d,q.ty,{mor:q.mor,bld:q.bld,R,zn:q.zn,st:q.huge||q.atom||q.bomb?1:0});ev("boom",{x:q.x,y:q.y,r:q.big?8:q.gr?3.8:q.r*.86+1,bm:q.bomb||q.nav?1:0,pl:1,nv:q.nav?1:0,ow:(q.zn||q.huge)&&q.s[0]==="p"?1:0});q.done=1;}}G.shells=G.shells.filter(q=>!q.done);
  for(const z of G.zones){z.t-=dt;z.c=(z.c||0)-dt;if(z.c<=0){z.c=.5;for(const R of G.regs)if(!(R.fly>0))for(const m of R.m)if(Math.hypot(m.x-z.x,m.y-z.y)<z.r)hurtM(R,m,7.5+3,"f",en(R.s,z.s)?{s:z.s}:{});}}G.zones=G.zones.filter(z=>z.t>0);}
const foeF=(p,r)=>{let b=null,d=r;for(const q of G.planes)if(q.t==="f"&&!q.dead&&!q.gr&&!q.free&&q.job!=="home"&&en(q.s,p.s)){const e=D(q,p);if(e<d){d=e;b=q;}}return b;};
function stepP(dt){for(const p of G.planes){if(p.dead)continue;const v=p.sq?15*p.sq:(p.t==="f"?20.4:18)*(p.slow>0?.75:1)*(has(p.s,"superch")?1.25:1);let gx=p.tx,gy=p.ty,b=G.blds.find(q=>q.id===p.af),sharp=1,vk=1;if(p.slow>0)p.slow-=dt;p.age=(p.age||0)+dt;
    if(p.gr){if(roll(p,dt,v)){p.gone=1;if(b&&b.air)b.air[p.t][p.sl]=G.t+3+(1-clamp(p.hp/(p.t==="f"?100:300),0,1))*(p.t==="f"?40:75);}continue;}if(p.alt!=null&&p.alt<1&&p.job!=="home")p.alt=Math.min(1,p.alt+dt*.24);if(p.alt>=1)p.hi=1;
    if(p.job==="home"||(p.job==="cap"&&!G.planes.some(q=>q.id===p.tid&&!q.dead))||(p.job==="escort"&&!G.planes.some(q=>q.id===p.ward&&!q.dead))){p.job="home";if(!b){const o=G.blds.find(q=>q.s===p.s&&q.k==="air");b=o||{x:p.s[0]==="p"?-80:W+80,y:p.y};}if(b.air&&p.af===b.id&&!b.un&&!b.pk){const w=p._w||(p._w=airPath(b,p.t,p.sl)),e=w.P[w.P.length-1];if(!p.ap){gx=b.x+66;gy=b.y+2.4*BL.air.vs;p.alt=1;if(Math.hypot(p.x-gx,p.y-gy)<16)p.ap=1;}else{gx=e[0];gy=e[1];sharp=3;const q=Math.hypot(p.x-gx,p.y-gy);p.alt=clamp(.34+(q-6)/70,.34,1);if(q<7){p.gr="in";p.rd=w.L;p.rv=v*.7;p.bx=b.x;p.by=b.y;continue;}}}else{gx=b.x;gy=b.y;}if(!(b.air&&p.af===b.id&&!b.un&&!b.pk)&&D(p,b)<8){p.gone=1;if(b.air&&p.af===b.id)b.air[p.t][p.sl]=G.t+(p.t==="f"?20:60);continue;}}
    else if(p.job==="cap"){let q=G.planes.find(q=>q.id===p.tid);const e=foeF(p,62);if(e)q=e;gx=q.x;gy=q.y;}
    else if(p.job==="escort"){const q=G.planes.find(q=>q.id===p.ward),th=foeF(p,95)||foeF(q,80);if(th){gx=th.x;gy=th.y;if(!p.df&&p.s==="p")msg("Escort engaging enemy fighters",p);p.df=1;}else{p.df=0;if(q.gr){gx=p.x+Math.cos(p.a+.5)*30;gy=p.y+Math.sin(p.a+.5)*30;vk=.7;}else{const c=Math.cos(q.a),n=Math.sin(q.a),X=q.x+c*17-n*11*p.sd,Y=q.y+n*17+c*11*p.sd,al=(X-p.x)*c+(Y-p.y)*n,far=Math.hypot(X-p.x,Y-p.y);if(far>45&&al>0){gx=X;gy=Y;vk=1.45;}else{gx=X+c*28;gy=Y+n*28;vk=clamp((q.v||18)/v+al*.035,.55,1.5);}}if(q.job==="home")p.job="home";}}
    else if(p.job==="scout"&&Math.hypot(p.x-gx,p.y-gy)<12){p.job="home";}
    else if(p.job==="bomb"||p.job==="straf"){const sf=p.job==="straf",NM=sf?"Fighter":"Bomber";
      if(p.tg){const o=(p.tg.t==="r"?G.regs:G.blds).find(o=>o.id===p.tg.id&&(p.tg.t==="r"?o.m.length:o.hp>0)),see=o&&(sees(p.s,o.x,o.y)||(p.tg.t==="b"&&seenOf(p.s)[o.id]));if(see){p.tx=gx=o.x;p.ty=gy=o.y;p.lost=0;}else if(!o||(p.lost=(p.lost||0)+dt)>1.5){if(p.s==="p")msg(o?NM+" lost sight of its target and is coming home":"Target destroyed, "+NM.toLowerCase()+" coming home",p);p.job="home";p.drop=0;continue;}}
      if(p.esc&&G.planes.some(q=>q.ward===p.id&&(q.gr||(!q.df&&(q.x-p.x)*Math.cos(p.a)+(q.y-p.y)*Math.sin(p.a)<4&&D(q,p)<120))))vk=.72;const q=Math.hypot(p.x-gx,p.y-gy);if(p.egress>0){p.egress-=dt;gx=p.x+Math.cos(p.a)*60;gy=p.y+Math.sin(p.a)*60;}
      else if(sf){ // dive in, guns going, pull up over the target and come round again
        const off=Math.atan2(gy-p.y,gx-p.x)-p.a,ok=Math.abs(Math.atan2(Math.sin(off),Math.cos(off)))<.3;if(q<62&&ok){p.alt=Math.max(.3,(p.alt??1)-dt*(.34+.24));vk=1.25;
          if(q<44&&q>7){p.gc=(p.gc||0)-dt;if(p.gc<=0){p.gc=.11;const c=Math.cos(p.a),n=Math.sin(p.a),l=Math.min(q+14,17),X=p.x+c*l+R2(-.5,.5),Y=p.y+n*l+R2(-.5,.5),d=26+(has(p.s,"airsup")||has(p.s,"serie5")?4:0);ev("straf",{x:p.x,y:p.y,tx:X,ty:Y,id:p.id});
            let b=null,bd=5;for(const R of G.regs)if(en(R.s,p.s)&&!(R.fly>0)&&Math.hypot(R.x-X,R.y-Y)<40)for(const m of R.m){const e=Math.hypot(m.x-X,m.y-Y);if(e<bd){bd=e;b=[R,m];}}if(b)hurtM(b[0],b[1],d,"b",{s:p.s,mor:.5,fx:p.x,fy:p.y});else for(const B of G.blds)if(en(B.s,p.s)&&Math.hypot(B.x-X,B.y-Y)<BL[B.k].r)hurtB(B,d,"b",{s:p.s});}}}
        if(q<9){p.pass++;p.egress=3.6;if(p.pass>=3)p.job="home";}else if(q<24&&!ok)p.egress=3;}else if(q<18*1.3+9&&!p.drop&&!(p.s!=="p"&&ownNear(p.s,gx,gy,AR.L+4))){p.drop=.01;}
      if(p.drop){p.dc=(p.dc||0)-dt;if(p.dc<=0){p.dc=.4;p.n++;const n=nOf(p),dm=KIT[n].b[2]+(has(p.s,"payload")?15:0)+(has(p.s,"napalm")?15:0);G.shells.push({s:p.s,fx:p.x,fy:p.y,T:1.3,x:p.x+Math.cos(p.a)*(p.v||v)*1.3+R2(-1.5,1.5),y:p.y+Math.sin(p.a)*(p.v||v)*1.3+R2(-1.5,1.5),t:1.3,r:AR.L,d:dm,ty:"e",mor:.5,big:1,bomb:1});if(p.n>=4){p.n=0;p.drop=0;p.pass++;p.egress=4.8;if(p.pass>=3)p.job="home";}}}}
    else if(p.job==="drop"){const nm=rd({k:p.k,s:p.s}).m.reduce((t,e)=>t+e[1],0),V=18*.75*(has(p.s,"superch")?1.25:1),half=V*.6*(nm-1)/2;if(Math.hypot(p.x-gx,p.y-gy)<half){
      // the stick: each man goes out of the door as the aircraft passes over his spot, then drifts a little to one side
      const c=Math.cos(p.a),n=Math.sin(p.a),R=addR(p.s,p.k,p.tx,p.ty,p.hq,{fly:5.5+nm*.6,natv:p.natv});R.m.forEach((m,i)=>{const h=(i%2?1:-1)*4.2,o=V*.6*i-1.2;m.pd=i*.6;m.dl=[-n*h,c*h];m.x=p.x+c*o-n*h;m.y=p.y+n*o+c*h;if(blk(m.x,m.y)){m.x=R.x+(i%3-1)*3;m.y=R.y+((i/3|0)-1)*3;}});p.slow=nm*.6+.3;R.ft=R.fly;R.mor=maxMor(R)*.75;R.last=G.t;if(p.s==="p")msg(rd(R).n+" dropping",R);p.job="exit";p.tx=p.s[0]==="p"?-90:W+90;}}
    else if(p.job==="cargo"){if(Math.hypot(p.x-gx,p.y-gy)<5){const k=p.op;G.objs.push({id:G.id++,s:p.s,t:"fall",k,x:p.tx,y:p.ty,px:p.x-Math.cos(p.a)*2,py:p.y-Math.sin(p.a)*2,fl:6,...(k==="sdrop"?{hp:1500,L:150}:k==="aid"?{hp:1500}:{hp:3000,L:300})});p.job="exit";p.tx=p.s[0]==="p"?W+90:-90;}}
    else if(p.job==="exit"&&p.slow>0){gx=p.x+Math.cos(p.a)*60;gy=p.y+Math.sin(p.a)*60;}
    else if(p.job==="exit"&&(p.x<-70||p.x>W+70)){p.gone=1;continue;}
    let da=Math.atan2(gy-p.y,gx-p.x)-p.a;da=Math.atan2(Math.sin(da),Math.cos(da));const tr=(p.t==="f"?2.04:1.2)*sharp*dt;p.bank=clamp(da,-1,1);p.a+=clamp(da,-tr,tr);p.v=v*vk;p.x+=Math.cos(p.a)*p.v*dt;p.y+=Math.sin(p.a)*p.v*dt;
    if(p.t==="f"&&!p.free){p.cd-=dt;if(p.cd<=0){const L=G.planes.filter(q=>{if(!en(q.s,p.s)||q.free||q.dead||q.gr||D(q,p)>32)return false;const a=Math.atan2(q.y-p.y,q.x-p.x)-p.a;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.75;}),q=L.find(q=>q.t==="f")||L[0];if(q){p.cd=.3;ev("aa",{x:p.x,y:p.y,tx:q.x,ty:q.y,hi:1});if(Math.random()<.26)hitP(q,KIT[nOf(p)].f[2]+(has(p.s,"airsup")||has(p.s,"serie5")?10:0)-(has(q.s,"airsup")&&q.t==="f"?5:0),p.s);}else p.cd=.1;}}
    if(p.age>560)p.gone=1;}}
// a saboteur slips past buildings: only men and vehicles close by see him
const sabSeen=(t,o)=>G.regs.some(R=>tm(R.s)===t&&!R.fake&&!isT(R)&&!(R.fly>0)&&R.m.length&&Math.hypot(R.x-o.x,R.y-o.y)<(rd(R).vis||VIS)&&sees(R.s,o.x,o.y));
function stepO(dt){for(const o of G.objs){if(o.t==="fall"&&(o.fl-=dt)<=0){o.t=o.k;if(o.L)o.life=o.L;ev("land",{x:o.x,y:o.y});}if(o.life!=null){o.life-=dt;if(o.life<=0)o.hp=0;}if(o.t==="sab"){if(!o.hl&&sabSeen("p",o)&&en("p",o.s)){o.hl=1;msg("Enemy saboteur spotted! Your units can shoot him",o);}const b=G.blds.filter(b=>en(b.s,o.s)&&b.k!=="corps"/* a Corps HQ is too well guarded */).sort((a,c)=>D(a,o)-D(c,o))[0];if(b&&o.w<=0){const d=D(b,o)-BL[b.k].r;if(d>2){o.x+=(b.x-o.x)/D(b,o)*11*dt;o.y+=(b.y-o.y)/D(b,o)*11*dt;}else{hurtB(b,1000,"f",{s:o.s});ev("boom",{x:(b.x+o.x)/2,y:(b.y+o.y)/2,r:9});o.w=9;}}o.w-=dt;}}G.objs=G.objs.filter(o=>o.hp>0);}

// ---------- special operations ----------
// nine lines of four bombs that together cover a circle: [vee, wing, sideways offset, offsets along the line]
const zoneGrid=r=>{const L=[];for(const g of[0,-1,1])for(const w of[0,-1,1]){const Y=(g*22+w*8.5)*r/38,h=Math.sqrt(Math.max(0,(r-3)**2-Y*Y))*.92;L.push([g,w,Y,[0,1,2,3].map(i=>(i-1.5)/1.5*h+(w?-2.5:2.5)+R2(-1.5,1.5))]);}return L;};
// strikes need eyes on the target (anything that comes down by parachute does not): a fighting regiment of this side or an ally must see the spot. Buildings, towns, trucks and aircraft do not count
const EYES=new Set(["atom","carpet","massed","vweap","kami","isab"]),unitSees=(s,x,y)=>G.regs.some(R=>{if(tm(R.s)!==tm(s)||R.fake||isT(R)||R.fly>0||!R.m.length)return false;const d=Math.hypot(R.x-x,R.y-y);const v=(rd(R).vis||VIS)+(has(R.s,"logis")?15:0);return d<v&&(d<14||!crosses(R.x,R.y,x,y,-2.5)&&sightOK(R.x,R.y,x,y,FCLOSE*v/VIS));}),
 opBlind=(s,k,x,y)=>EYES.has(k)&&!(G.test&&G.test.see&&s==="p")&&!unitSees(s,x,y)?"None of your units can see that spot":"";
function useOp(s,k,x,y){const S=G.S[s],O=OP[k],E="foe";if((S.cd[k]||0)>G.t)return"Recharging";if(S.pts<O[1])return"Not enough points";if(O[3]&&(x==null||x<0||y<0||x>W||y>H))return"Pick a spot on the map";{const e=opBlind(s,k,x,y);if(e)return e;}if(x!=null&&["sdrop","aid","line","gear","rapid","mask","hohle","bsab","rsab","agent"].includes(k)){const p=openSpot(x,y,5);x=p.x;y=p.y;}
  const r=O[4],near=(side,f)=>G.regs.filter(R=>(side===s?R.s===s:en(R.s,s))&&!R.fake&&!isT(R)&&Math.hypot(R.x-x,R.y-y)<r&&(!f||f(R))),inf=R=>R.m.some(m=>m.c==="inf"),arm=R=>R.m.some(m=>m.c==="tank"||UN[nat(s)][m.u].mech),mec=R=>R.m.some(m=>m.c==="veh");
  const bf=(L,t,o,nr)=>{for(const R of L){(R.bf=R.bf||[]).push({t:G.t+t,...o});if(nr){R.nr=G.t+t;R.rout=false;}}return L.length;},none="No regiments there that it works on",put=(t,o)=>G.objs.push({id:G.id++,s,t,x,y,hp:1500,...o});
  switch(k){
   case"atom":G.shells.push({s,x,y,fx:x-fw(s)*14,fy:y,T:2.6,bomb:2,t:2.6,r:r,d:500,ty:"e",bld:900,big:1,mor:6,atom:1});G.zones.push({s,x,y,r,t:12.5,c:2.7});ev("atom",{x,y,r});break;
   // nine bombers in three vees sweep over and lay four bombs each. Every bomb falls inside the target circle, none on the way in or out
   case"carpet":{const f=fw(s),V=39.6,X0=x-f*235,zn=[x,y,r,G.id++];zoneGrid(r).forEach(([g,w,Y,L])=>{const px=X0-f*(Math.abs(g)*20+(w?9:0));G.planes.push({id:G.id++,s,t:"b",x:px,y:y+Y,a:f>0?0:Math.PI,hp:9e9,free:1,sq:2.64,job:"exit",tx:f>0?W+90:-90,ty:y+Y,cd:0});
     for(const X of L){const X1=x+f*X,fx=X1-f*V*1.3,t=Math.abs(fx-px)/V+1.3;G.shells.push({s,x:X1,y:y+Y+R2(-1,1),fx,fy:y+Y,T:1.3,t,r:15,d:130,ty:"e",bld:210,big:1,mor:1.25,bomb:1,zn});}});break;}
   // naval gunfire from out of sight: twelve three-gun salvos, the same number of rounds, damage and circle as the nine bombers
   case"massed":{const f=fw(s),zn=[x,y,r,G.id++],A=[];zoneGrid(r).forEach(([g,w,Y,L])=>L.forEach(X=>A.push([x+f*X,y+Y])));A.sort((a,b)=>Math.round((a[0]-b[0])*f/9)||a[1]-b[1]);
     for(let i=0;i<36;i++){const v=i/3|0,[X,Y]=A[(v*5%12)*3+i%3];G.shells.push({s,x:X,y:Y+R2(-1,1),fx:X-f*58,fy:Y-14,T:1.25,t:1.4+v*.6+(i%3)*.09,r:15,d:130,ty:"e",bld:210,big:1,mor:1.25,nav:1,zn});}
     for(let v=0;v<12;v++)ev("naval",{dl:.05+v*.6,s});break;}
   case"vweap":ev("vweap",{x,y,s});G.shells.push({s,x,y,t:2.2,r,d:600,ty:"e",bld:600,big:1,mor:4,huge:1});break;
   case"kami":ev("kami",{x,y,s});G.shells.push({s,x,y,t:2.4,r,d:400,ty:"s",bld:800,big:1,mor:3,huge:1});break;
   case"blitz":if(!bf(near(s,arm),120,{ad:50,sp:1.2},1))return none;break;case"mechadv":if(!bf(near(s,mec),120,{ad:10,df:5,sp:1.2},1))return none;break;
   case"bcharge":if(!bf(near(s,inf),60,{rt:1.5,hp:1.5},1))return none;break;case"zeal":if(!bf(near(s,inf),120,{ad:3,hp:1.4,sp:1.2},1))return none;break;case"savoia":if(!bf(near(s,inf),120,{ad:3,df:1,sp:1.3},1))return none;break;
   case"spirit":if(!bf(near(s),60,{df:2,sp:1.2},1))return none;near(s).forEach(R=>R.mor=Math.min(maxMor(R),R.mor+maxMor(R)*.1));break;case"march":{const L=near(s);if(!bf(L,30,{sp:1.5}))return none;L.forEach(R=>R.burn=G.t+30);break;}
   case"purge":{const L=near(s,inf);if(!bf(L,30,{ad:5},1))return none;for(const R of L)R.mor=Math.min(maxMor(R),R.mor+maxMor(R)*.1);for(const R of L)for(const m of R.m)if(m.u==="off"||m.u==="aoff"){m.dead=1;m.why=1;}break;}
   case"propa":if(!bf(near(E),20,{df:-2,sp:.8}))return none;near(E).forEach(R=>R.mor-=maxMor(R)*.35);break;case"demor":if(!bf(near(E),20,{rt:.7}))return none;near(E).forEach(R=>R.mor-=maxMor(R)*.28);break;case"smoke":bf(near(E),30,{rt:.5,sp:.5});ev("smoke",{x,y,r});if(G.ld)ld_smoke(x,y,r); /* landing */break;
   case"bsab":case"rsab":put("sab",{life:90,hp:200,w:3,see:20});break;case"isab":{const b=G.blds.find(b=>en(b.s,s)&&["ammo","oil","supply"].includes(b.k)&&Math.hypot(b.x-x,b.y-y)<BL[b.k].r+10);if(!b)return"Pick an enemy ammo, oil or supply depot";b.hp-=1200;ev("boom",{x:b.x,y:b.y,r:10});break;}
   case"agent":put("agent",{life:100,hp:200,see:60});break;case"code":put("code",{life:15,hp:9e9,see:90});break;case"radar":S.radar=G.t+10;break;case"espi":{const h=[...Object.values(seenOf(s))].filter(b=>b.k==="corps"&&(x==null||Math.hypot(b.x-x,b.y-y)<r+BL.corps.r)).sort((a,b)=>x==null?0:Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(!h)return"Click an enemy Corps HQ";const E2=G.S[h.s],e=econ(h.s),c=Math.min(50,E2.money);E2.money-=c;S.money+=c;S.spy={s:h.s,u:G.t+60};if(s==="p")msg(NAT[E2.nat].n+": "+Math.round(E2.money)+" money, "+(e.m>=0?"+":"")+Math.round(e.m)+" a minute, "+e.n+" regiments. Stole "+Math.round(c));break;}
   case"mask":case"hohle":{const R=addR(s,"mt",x,y,0,{fake:1,life:90});for(const m of R.m)m.hp*=.4;break;}
   case"sdrop":case"aid":case"line":case"gear":case"rapid":{const f=fw(s);G.planes.push({id:G.id++,s,t:"t",x:x-f*230,y,a:f>0?0:Math.PI,hp:9e9,free:1,job:"cargo",tx:x,ty:y,op:k,cd:0});break;}
case"lend":S.money+=100;break;
   case"ires":if(!bf(near(s,inf),30,{heal:1}))return none;break;case"mres":if(!bf(near(s,mec),30,{heal:1}))return none;break;case"ares":if(!bf(near(s,R=>R.m.some(m=>m.c==="tank")),30,{heal:1}))return none;break;
   case"guard":for(const b of G.blds)if(b.s===s&&Math.hypot(b.x-x,b.y-y)<r)b.guard=G.t+180;break;case"sandb":for(const b of G.blds)if(b.s===s&&Math.hypot(b.x-x,b.y-y)<r)b.sand=G.t+180;break;
   case"reorg":{if(G.ld&&ld_isA(s))return"The Corps HQ lands only once"; /* landing */if(G.blds.some(b=>b.s===s&&b.k==="corps")||G.regs.some(R=>R.s===s&&R.k==="#corps"))return"Your Corps HQ is still alive";const h=home({s,x:fw(s)>0?80:W-80,y:H/2})||{x:fw(s)>0?60:W-60,y:H/2};addR(s,"#corps",h.x+(s==="p"?20:-20),h.y,0);break;}}
  S.pts-=O[1];S.cd[k]=G.t+300;stt(s).op++;ev("op",{x,y,s,op:k,r:O[4],on:O[3]});if(en(s,"p")){if(O[3]&&sees("p",x,y)||["bomb","plane","rocket"].includes(O[2]))msg("Enemy operation: "+O[0],{x,y});}else if(s==="p")msg(O[0]);return"";}

// ---------- computer opponent: same rules, same fog ----------
// how well the computer plays. Hard: the best play it knows, everything below at its sharpest. Regular: the same plans, carried out slower and rougher. Recruit: slow, narrow, keeps attacking with too little
// think: seconds between looks at the battle; buy: seconds between purchases; ahead: how many steps of the plan it saves for; mix: how much it buys against what it has met; pick: how far off its choice of regiment may be;
// hurt, mor: when a beaten regiment is pulled back; odds: strength wanted for an attack; meet, more: how many intrusions it answers at once and with how much; op: seconds between looks at the general's abilities; dep: forward depots; truck: trucks ordered at once
const AIQ=[{think:4,buy:8,ahead:2,mix:.15,pick:.45,hurt:.18,mor:.25,odds:.85,meet:1,more:1,op:26,dep:70,truck:1},
 {think:3,buy:4,ahead:3,mix:.35,pick:.3,hurt:.28,mor:.38,odds:1.02,meet:2,more:1.2,op:14,dep:48,truck:2},
 {think:1.2,buy:0,ahead:4,mix:.65,pick:.12,hurt:.4,mor:.5,odds:1.2,meet:4,more:1.5,op:4,dep:30,truck:3}],aiQ=A=>AIQ[A.sk??({easy:0,hard:2}[G.diff]??1)];
function aiNew(d){return{tick:R2(1,2),bi:0,wave:0,atk:false,next:{easy:300,normal:210,hard:140}[d]||210,op:0};}
// building, buying and choosing sites: see ai.js
// how much a regiment is worth in a fight right now
const might=R=>rd(R).p*(.35+.65*Math.min(1,R.m.reduce((t,m)=>t+m.hp,0)/(R.pool||1)))*(R.rout||R.tired?.3:1);
const DEFP={bunker:90,gunbat:110,aabat:0};
function aiArmy(s,army,c){const A=G.ai[s],q_=aiQ(A),Q=A.mem=A.mem||{},all=G.regs;
  // what it knows: enemies in sight now, or seen in the last minute and a half
  for(const R of all)if(en(R.s,s)&&!R.fake&&!isT(R)&&sees(s,R.x,R.y))Q[R.id]={x:R.x,y:R.y,p:might(R),t:G.t,c:kindOf(R)};for(const id in Q)if(G.t-Q[id].t>90||(G.t-Q[id].t>2&&sees(s,Q[id].x,Q[id].y)))delete Q[id];
  const foe=Object.values(Q),sn=Object.values(seenOf(s)),est=(x,y,r)=>{let v=0;for(const q of foe)if(Math.hypot(q.x-x,q.y-y)<r)v+=q.p;for(const b of sn)if(Math.hypot(b.x-x,b.y-y)<r)v+=DEFP[b.k]??(BL[b.k].hq?35:0);return v;};
  const mate=(x,y,r)=>{let v=0;for(const R of army)if(!R.rout&&Math.hypot(R.x-x,R.y-y)<r)v+=might(R);return v;};
  // hurt regiments go home one by one and come back when they are whole
  const free=[];for(const R of army){if(R.rout||R.fly>0)continue;const hp=R.m.reduce((t,m)=>t+m.hp,0)/(R.pool||1),mm=maxMor(R),hot=G.t-R.last<4;if(R.rec){if((hp>.85&&R.mor>mm*.8)||G.t-R.rec>150)R.rec=0;else{if(R.mode==="idle"&&!inZone(s,R.x,R.y))fall(R);if(!(hot&&inZone(s,R.x,R.y)))continue;}}
    else if((R.tired||hp<q_.hurt||R.mor<mm*q_.mor)&&!(hot&&hp>.3&&!R.tired&&mate(R.x,R.y,90)>est(R.x,R.y,90)*.9)&&!R.form){R.rec=G.t;if(!inZone(s,R.x,R.y))fall(R);continue;}
    if(R.form&&!hot)continue;
    // shot at by something it can't see, in a wood or behind a hedge: guns shell the spot, a fit regiment goes in after it, a weak one pulls back
    if(R.gnd&&R.gq&&G.t>R.gq){R.gq=0;stop(R);R.gnd=null;}if(G.t<(R.amb||0))continue;
    if(G.t-(R.ht??-9)<2.5&&!R._t&&!R.gnd&&Math.hypot(R.hx-R.x,R.hy-R.y)<95&&!sees(s,R.hx,R.hy)){R.amb=G.t+7;if(rd(R).bom){shellGround(R,R.hx,R.hy);R.gq=G.t+14;}else if(hp>.5&&R.mor>mm*.6)order(R,R.hx,R.hy);else fall(R);continue;}
    free.push(R);}
  const used=new Set(),take=(x,y,need,max=420)=>{const L=free.filter(R=>!used.has(R.id)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)),P=[];let v=0;for(const R of L){if(v>=need||Math.hypot(R.x-x,R.y-y)>max)break;P.push(R);v+=might(R);}return[P,v];};
  // a line facing the target, guns behind
  const line=(L,x,y,tight)=>{if(!L.length)return;const cx=L.reduce((t,R)=>t+R.x,0)/L.length,cy=L.reduce((t,R)=>t+R.y,0)/L.length,a=Math.atan2(y-cy,x-cx),px=-Math.sin(a),py=Math.cos(a),F=L.filter(R=>!rd(R).bom).sort((p,q)=>(p.x*px+p.y*py)-(q.x*px+q.y*py)),w=tight?18:30,av=Math.hypot(x-cx,y-cy);
    for(const R of L){if(R._t&&R._hot)continue;const i=F.indexOf(R),l=i<0?0:(i-(F.length-1)/2)*w,bk=i<0?48:0,X=x+px*l-Math.cos(a)*bk,Y=y+py*l-Math.sin(a)*bk;if(!tight&&Math.hypot(R.x-x,R.y-y)<av-75){if(R.mode==="atk")stop(R);continue;}if(R.mode!=="atk"||R.tx==null||Math.hypot(R.tx-X,R.ty-Y)>26)if(Math.hypot(R.x-X,R.y-Y)>12)order(R,X,Y);}};
  // 1. meet intruders with just enough, nearest first; everyone else carries on
  const mineB=G.blds.filter(b=>b.s===s&&BL[b.k].ld!==1/* landing */),near=foe.filter(q=>G.t-q.t<8&&(mineB.some(b=>Math.hypot(b.x-q.x,b.y-q.y)<BL[b.k].r+85)||G.cities.some(k=>k.o===s&&Math.hypot(k.x-q.x,k.y-q.y)<80))).sort((a,b)=>b.p-a.p);const done=[];
  for(const q of near){if(done.length>=q_.meet)break;if(done.some(k=>Math.hypot(k.x-q.x,k.y-q.y)<90))continue;done.push(q);const[P]=take(q.x,q.y,est(q.x,q.y,80)*q_.more);for(const R of P)used.add(R.id);line(P,q.x,q.y,true);}
  if(A.fl){const L=free.filter(R=>!used.has(R.id));if(aiFlare(s,L))return;}
  // 2. single regiments take towns nobody holds in strength
  let caps=0;const T=G.cities.filter(q=>!q.o||en(q.o,s)).sort((a,b)=>c?D(a,c)-D(b,c):0);for(const q of T){if(caps>=(G.t<420?Math.max(2,free.length-1):free.length>9?3:free.length>4?2:1))break;const e=est(q.x,q.y,75);if(e>70)continue;const on=free.find(R=>!used.has(R.id)&&R.mode==="atk"&&R.tx!=null&&Math.hypot(R.tx-q.x,R.ty-q.y)<16);const[P]=on?[[on]]:take(q.x,q.y,Math.max(1,e*1.2),1e9);if(!P.length)break;for(const R of P){used.add(R.id);if(!on)order(R,q.x+R2(-6,6),q.y+R2(-6,6));}caps++;}
  // 3. everyone left attacks as one group as soon as it is strong enough for some target
  const G3=free.filter(R=>!used.has(R.id)),F=G3.reduce((t,R)=>t+might(R),0);const hqs=G.blds.filter(b=>en(b.s,s)&&BL[b.k].hq).length;if(A.hq!==hqs){A.hq=hqs;A.lp=G.t;}
  const pat=Math.max(.6,1-Math.max(0,G.t-(A.lp||0)-480)/900);
  if(G3.length<2)return;const gx=G3.reduce((t,R)=>t+R.x,0)/G3.length,gy=G3.reduce((t,R)=>t+R.y,0)/G3.length,ratio=g=>F/Math.max(50,est(g.x,g.y,130)*pat);
  if(A.goal){const g=A.goal,dn=g.id?!sn.some(b=>b.x===g.x&&b.y===g.y):g.n?G.cities.some(k=>k.n===g.n&&!en(k.o||s,s)&&k.o):Math.hypot(gx-g.x,gy-g.y)<60;if(dn){A.goal=null;A.st=0;}else if(ratio(g)<.79*q_.odds&&Math.hypot(gx-g.x,gy-g.y)>150){A.goal=null;A.st=0;}}
  if(G.t>=(A.st||0)){A.st=G.t+30;const L=sn.map(b=>({x:b.x,y:b.y,id:1,v:(b.k==="corps"?(sn.some(o=>o!==b&&BL[o.k].hq&&o.s===b.s)?560:900):BL[b.k].hq?860:BL[b.k].def?150:["ammo","oil"].includes(b.k)?460:380)/pat}));for(const q of G.cities)if(q.o&&en(q.o,s))L.push({x:q.x,y:q.y,n:q.n,v:560});if(!sn.some(b=>BL[b.k].hq))L.push({x:fw(s)>0?W-R2(90,240):R2(90,240),y:R2(80,H-80),v:480});
    let b=null,bs=0;for(const g of L){const q=ratio(g),k=q<1.2?Math.pow(q/1.2,3)*.6:Math.min(15,1+(q-1.2)*2.9),sc=g.v*k*Math.max(.2,1-Math.hypot(g.x-gx,g.y-gy)/2300)+R2(0,200)+(A.goal&&A.goal.x===g.x?250:0);if(sc>bs){bs=sc;b=g;b.q=q;}}A.goal=b&&b.q>=(G3.length<4?1.83:1)*q_.odds?b:null;}
  if(A.goal){A.atk=true;line(G3,A.goal.x,A.goal.y,Math.hypot(gx-A.goal.x,gy-A.goal.y)<75);}else{A.atk=false;if(c)for(const R of G3)if(R.mode==="idle"&&D(R,c)>330&&!G.cities.some(k=>k.o===s&&D(k,R)<60))order(R,c.x+fw(s)*R2(70,130),c.y+R2(-90,90),"mv");}}
function aiOp(s,army){const S=G.S[s],L=GN[nat(s)][S.gen].ops,vis=G.regs.filter(R=>en(R.s,s)&&sees(s,R.x,R.y)&&!isT(R)),hot=army.filter(R=>G.t-R.last<3);
  if(!S.up&&!G.regs.some(R=>R.s===s&&R.k==="#corps")&&S.pts>=1000){useOp(s,"reorg");return;}if(!S.up)return;
  const mid=(Q,r)=>{let b=null,bn=0;for(const q of Q){const n=Q.filter(o=>D(o,q)<r).length;if(n>bn){bn=n;b=q;}}return[b,bn];};
  for(const k of L){const O=OP[k];if(k==="reorg"||S.pts<O[1]||(S.cd[k]||0)>G.t)continue;const[q,n]=mid(vis,O[4]*.7),[m,mn]=mid(hot,O[4]*.7);
    if(["atom","carpet","massed","vweap","kami"].includes(k)){const b=Object.values(seenOf(s)).find(b=>BL[b.k].hq&&!ownNear(s,b.x,b.y,O[4]*.8)&&unitSees(s,b.x,b.y));if(n>=3&&!ownNear(s,q.x,q.y,O[4]*.8)&&unitSees(s,q.x,q.y)){useOp(s,k,q.x,q.y);return;}if(b){useOp(s,k,b.x,b.y);return;}}
    else if(["propa","demor","smoke"].includes(k)){if(n>=1&&hot.length>1){useOp(s,k,q.x,q.y);return;}}else if(["bsab","rsab"].includes(k)){const b=Object.values(seenOf(s)).find(b=>b.k!=="corps");if(b){useOp(s,k,b.x+20,b.y+20);return;}}else if(k==="isab"){const b=Object.values(seenOf(s)).find(b=>["ammo","oil","supply"].includes(b.k)&&unitSees(s,b.x,b.y));if(b){useOp(s,k,b.x,b.y);return;}}
    else if(["lend","aid","rapid","line","gear","espi"].includes(k)){const c=G.blds.find(b=>b.s===s&&b.k==="corps");if(S.pts>O[1]+300&&c){useOp(s,k,c.x-20,c.y+18);return;}}else if(["agent","code","radar","sdrop","mask","hohle","guard","sandb"].includes(k)){if(m&&S.pts>O[1]+900){useOp(s,k,m.x,m.y);return;}}
    else if(mn>=1&&S.pts>O[1]+(mn>1?0:400)){useOp(s,k,m.x,m.y);return;}}}
