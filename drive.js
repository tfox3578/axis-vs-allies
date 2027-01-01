// How things move from place to place: ways through towns and round buildings, vehicles that are really driven, and who closes in on the
// enemy while the long guns hang back. No drawing in here.
const angd=(a,b)=>{const d=a-b;return Math.atan2(Math.sin(d),Math.cos(d));},near62=(x,y,r)=>G.cities.some(c=>Math.abs(c.x-x)<r&&Math.abs(c.y-y)<r);

// ---------- streets: the corners of the houses, and which corner sees which, worked out once per town ----------
const TGR=new WeakMap();
function streets(c){let q=TGR.get(c.B);if(q)return q;const N=[];for(const w of townWalls(c))for(const[x,y]of[[w.x0-3.9,w.y0-3.9],[w.x1+3.9,w.y0-3.9],[w.x0-3.9,w.y1+3.9],[w.x1+3.9,w.y1+3.9]])if(!inWall(x,y,3)&&!blk(x,y))N.push([x,y]);
  const n=N.length,E=N.map(()=>[]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(!crosses(N[i][0],N[i][1],N[j][0],N[j][1],2.8)){const d=Math.hypot(N[i][0]-N[j][0],N[i][1]-N[j][1]);E[i].push([j,d]);E[j].push([i,d]);}q={N,E};TGR.set(c.B,q);return q;}
// shortest way round the houses between two points
function route(x0,y0,x1,y1,pad=2.8){if(!crosses(x0,y0,x1,y1,pad))return[];const C=nearTown(x0,y0,x1,y1).map(streets),N=[],own=[],base=[];C.forEach((g,k)=>{base.push(N.length);g.N.forEach((p,i)=>{N.push(p);own.push([k,i]);});});const n=N.length,S=n,E=n+1,d=Array(n+2).fill(1e9),p=Array(n+2).fill(-1),don=[];d[S]=0;
  const P=i=>i===S?[x0,y0]:i===E?[x1,y1]:N[i],h=i=>{const q=P(i);return Math.hypot(q[0]-x1,q[1]-y1);},rel=(u,v,w)=>{if(d[u]+w<d[v]-1e-6){d[v]=d[u]+w;p[v]=u;}},hw=(x,y)=>[2.8,2.2,1.6].find(p=>!inWall(x,y,p))??.6,ps=Math.min(pad,hw(x0,y0)),pe=Math.min(pad,hw(x1,y1));
  for(;;){let u=-1,b=1e9;for(let i=0;i<n+2;i++)if(!don[i]&&d[i]<1e9){const f=d[i]+h(i);if(f<b){b=f;u=i;}}if(u<0)return[];if(u===E)break;don[u]=1;const a=P(u);
    if(u===S)for(let v=0;v<n;v++){const q=N[v];if(!crosses(a[0],a[1],q[0],q[1],ps))rel(u,v,Math.hypot(a[0]-q[0],a[1]-q[1]));}
    else{const[k,i]=own[u];for(const[j,w]of C[k].E[i])rel(u,base[k]+j,w);if(C.length>1)for(let v=0;v<n;v++)if(own[v][0]!==k&&!don[v]){const q=N[v],w=Math.hypot(a[0]-q[0],a[1]-q[1]);if(d[u]+w<d[v]&&!crosses(a[0],a[1],q[0],q[1],2.8))rel(u,v,w);}
      if(!crosses(a[0],a[1],x1,y1,pe))rel(u,E,h(u));}}
  const L=[];for(let i=p[E];i!==S&&i>=0;i=p[i])L.unshift({x:N[i][0],y:N[i][1]});return L;}
// a building stands in the way: aim past its nearer side
function around(x,y,gx,gy,pad,skip){const dx=gx-x,dy=gy-y,L=Math.hypot(dx,dy);if(L<4)return null;let b=null,bt=1e9;for(const q of G.blds){if(q.id===skip)continue;const r=BL[q.k].r+pad,ex=q.x-x,ey=q.y-y,t=(ex*dx+ey*dy)/L;if(t<=0||t-r>L||t>bt)continue;const o=Math.abs(ex*dy-ey*dx)/L;if(o>=r||Math.hypot(ex,ey)<r*.8||Math.hypot(q.x-gx,q.y-gy)<r)continue;b=q;bt=t;}
  if(!b)return null;const r=BL[b.k].r+pad+1.5,ex=b.x-x,ey=b.y-y,e=Math.hypot(ex,ey),sd=ex*dy-ey*dx>0?1:-1,a=Math.atan2(ey,ex)+sd*Math.asin(Math.min(1,r/Math.max(e,r))),l=Math.sqrt(Math.max(9,e*e-r*r))+3;return{x:x+Math.cos(a)*l,y:y+Math.sin(a)*l};}
// the next point to make for on a man's or a vehicle's own way to (gx,gy)
function legOf(m,gx,gy,R){const pad=m.c==="inf"?.9:2.2;if(R.tn){if(m.rp&&(G.t>m.rt||Math.hypot(gx-m.rx,gy-m.ry)>7))m.rp=null;if(!m.rp&&crosses(m.x,m.y,gx,gy,pad)){m.rp=route(m.x,m.y,gx,gy);m.rx=gx;m.ry=gy;m.rt=G.t+2+(m.x*7%1);}
    if(m.rp){const e=m.c==="inf"?1.6:3.4;while(m.rp.length){const d=Math.hypot(m.rp[0].x-m.x,m.rp[0].y-m.y),z=m.rp[1]||{x:gx,y:gy};if(d<.9||!crosses(m.x,m.y,z.x,z.y,d<e?Math.min(pad,1.7):pad+.3))m.rp.shift();else break;}if(m.rp.length)return m.rp[0];m.rp=null;}}
  else m.rp=null;return m.ex||m.nw||R.out||R.fix?null:around(m.x,m.y,gx,gy,m.c==="inf"?.5:2.5,R.at&&R.at[0]==="b"?R.at[1]:0);}

// ---------- places in the formation ----------
// after a turn every place goes to the nearest man or vehicle of the same kind, so that nobody drives across the others
function assign(R,n,a){const L=layout(R,n),c=Math.cos(a),s=Math.sin(a),pm=R.pm=Array(n),by={};R.pk=R._lk+n;R.pa=a;R.m.forEach((m,i)=>(by[m.u]=by[m.u]||[]).push(i));for(const u in by){const I=by[u],J=[...I];const S=I.map(j=>[j,R.x+c*L[j][0]-s*L[j][1],R.y+s*L[j][0]+c*L[j][1]]);S.sort((p,q)=>(q[1]-p[1])*c+(q[2]-p[2])*s);
    for(const[j,x,y]of S){let b=0,bd=1e9;for(let k=0;k<J.length;k++){const m=R.m[J[k]],e=(m.x-x)**2+(m.y-y)**2;if(e<bd){bd=e;b=k;}}pm[J[b]]=j;J.splice(b,1);}}}

// ---------- driving ----------
// A vehicle only ever goes where its nose or its tail points. Tracks can turn on the spot, wheels need room and shunt back and forth.
const TRACKED=m=>m.c==="tank"||m.u==="gol";
function drive(R,m,gx,gy,dir,vm,dt,face,via){const tk=TRACKED(m),dx=gx-m.x,dy=gy-m.y,q=Math.hypot(dx,dy);let want=0,aim=m.a,rev=0;m.vv=m.vv||0;
  // a vehicle that has got nowhere for a while: find open ground close by, turn to it and drive out
  if(m.fr){if(Math.hypot(m.fr.x-m.x,m.fr.y-m.y)<1.3||G.t>m.fr.t){m.fr=0;m.rp=null;m.gp=null;m.pt=null;}}
  else if(q>8&&!m.hd&&m.par<=0){const p=m.pt;if(!p||Math.hypot(m.x-p[0],m.y-p[1])>4.5)m.pt=[m.x,m.y,G.t];else if(G.t-p[2]>6){m.pt=null;if((m.bk||0)>.4){let b=null,bd=22;if(R.tn)for(const c of nearTown(m.x,m.y,m.x+.1,m.y))for(const[x,y]of streets(c).N){const d=Math.hypot(x-m.x,y-m.y);if(d<bd&&d>2){bd=d;b={x,y};}}if(!b||bd>12){const o=openSpot(m.x,m.y,9);if(Math.hypot(o.x-m.x,o.y-m.y)<bd&&!(R.tn&&inWall(o.x,o.y,2)))b=o;}if(b)m.fr={x:b.x,y:b.y,t:G.t+7};}}}else m.pt=null;
  if(m.fr){aim=Math.atan2(m.fr.y-m.y,m.fr.x-m.x);want=5;const e=Math.abs(angd(aim,m.a));if(e>1.7)rev=1;}
  else if(m.ba>G.t){want=4.5;rev=1;aim=m.a+(m.bs||1)*(tk?1.2:.9)+Math.PI;}
  else if(dir){m.hd=0;const al=dx*dir.x+dy*dir.y,lt=Math.abs(-dx*dir.y+dy*dir.x);
    if(q<26&&!dir.leg){const L=Math.max(7,m.vv*.7,lt*1.3)+Math.max(0,al);aim=Math.atan2(gy+dir.y*L-dir.y*al-m.y,gx+dir.x*L-dir.x*al-m.x);want=al<-1?vm*Math.max(0,1+al*.14):vm*Math.min(1.45,1+al*.06);if(al<-6&&Math.abs(angd(aim,m.a))<.5)want=0;}
    else{aim=Math.atan2(dy,dx);want=Math.max(vm,UN[nOf(R)][m.u].sp);}
    want=Math.min(want,Math.max(vm,UN[nOf(R)][m.u].sp)*1.08);}
  else if(via){m.hd=0;aim=Math.atan2(dy,dx);want=Math.min(vm,5+q);if(!tk&&Math.abs(angd(aim,m.a))>(m.rv?1.2:2)&&q<14)rev=1;}
  else{if(m.hd&&(q>6||q>2.8&&R.m.some(o=>o!==m&&o.c!=="inf"&&Math.abs(o.x-m.x)<4.6&&Math.abs(o.y-m.y)<4.6)))m.hd=0;if(!m.hd&&q<2.4)m.hd=1;if(!m.hd){aim=Math.atan2(dy,dx);want=Math.min(vm,Math.sqrt(12*Math.max(0,q-1.5))+1.5);const e=Math.abs(angd(aim,m.a));if(m.rv?e>1.2&&q<20:e>2&&q<12)rev=1;if(q<5&&e>.9&&e<2.2){m.hd=1;want=0;}}}
  m.rv=rev;
  if(m.hd&&!want&&face!=null&&!(m.ba>G.t)){const e=angd(face,m.a);if(Math.abs(e)>(tk?.05:.3)){if(tk)m.a+=clamp(e,-1.15*dt,1.15*dt);else if(FIXG.test(UN[nOf(R)][m.u].mdl)){const f=Math.floor(G.t/1.1+(m.fs0||(m.fs0=Math.random()*2)))%2;aim=face;want=3.4;rev=f;}}}
  let da=angd(aim+(rev&&aim!==face?Math.PI:0),m.a);const e=Math.abs(da);
  // slow into a turn: tracks may stop and pivot, wheels keep rolling
  if(want>0){if(tk){if(e>1.1&&!dir)want=Math.min(want,.6);else want*=Math.max(.12,1-e*.62);}else want=Math.min(want,Math.max(4.6,want*(1-e*.5)));}
  // keep off the vehicle in front, and pass one that stands in the way
  if(want>1&&m.vv<.6&&!(m.im>G.t))m.wz=(m.wz||0)+dt;else m.wz=0;if(m.wz>1.4){m.im=G.t+2.5;m.wz=0;}
  if(want>0&&!rev&&!m.fr){const c=Math.cos(m.a),s=Math.sin(m.a);for(const o of R.m){if(o===m||o.c==="inf")continue;const X=o.x-m.x,Y=o.y-m.y,f=X*c+Y*s,l=-X*s+Y*c;if(f<1||f>8+m.vv*.45||Math.abs(l)>3.6)continue;const hd=Math.cos(o.a-m.a),ov=(o.rv?-1:1)*(o.vv||0)*hd;
      if(ov<-1||((o.vv||0)<1&&(o.hd||f>8))){da+=(l>0?-1:1)*.55;want=Math.max(Math.min(want,6),want*.6);}else if(m.im>G.t){da+=(l>0?-1:1)*.4;want=Math.min(want,5);}else if((o.vv||0)>1||R.m.indexOf(o)<R.m.indexOf(m))want=Math.min(want,Math.max(0,ov)+Math.max(0,f-7.4)*1.6);}}
  const tg=rev?-want:want,cur=m.vs??0,ac=(Math.abs(tg)<Math.abs(cur)||tg*cur<0?17:tk?7.5:10.5)*dt;m.vs=cur+clamp(tg-cur,-ac,ac);m.vv=Math.abs(m.vs);
  const om=tk?1.25+.35*Math.min(1,m.vv/8):Math.min(1.7,m.vv/4.4);if(want>0||m.vv>.5)m.a+=clamp(da*(rev&&!tk&&aim===face?1:1)*3.2,-om,om)*dt;m.a=angd(m.a,0);
  if(m.vv<.05){m.mv=0;return;}let nx=m.x+Math.cos(m.a)*m.vs*dt,ny=m.y+Math.sin(m.a)*m.vs*dt;
  const wl=!m.fr&&R.tn&&inWall(nx,ny,1.5),bad=!m.fr&&((blk(nx,ny)&&!blk(m.x,m.y))||(wl&&!inWall(m.x,m.y,1.5)));
  if(bad){m.vs=0;m.bk=(m.bk||0)+.65;if(!(m.ba>G.t)&&!(m.bb>G.t)){m.ba=G.t+.9;m.bb=G.t+1.5;m.bs=da>0?1:-1;}m.rp=null;
    // boxed in on all sides: turn on the spot rather than stay for ever
    if(m.bk>3)m.a+=clamp(angd(Math.atan2(dy,dx),m.a),-1.2*dt*8,1.2*dt*8);nx=m.x;ny=m.y;}
  else if(m.bk>0)m.bk=Math.max(0,m.bk-dt*.15);
  if(wl&&!bad){const o={x:nx,y:ny};pushOut(o,1.5);const k=Math.min(1,2.5*dt);nx+=(o.x-nx)*k;ny+=(o.y-ny)*k;}
  m.x=nx;m.y=ny;m.mv=m.vv<.5?0:m.vv;}

// ---------- closing in ----------
// every direct gun goes to its own best range: halftracks and armored cars right up, tanks nearer than their guns need, tank hunters at arm's length, howitzers stay
const CLOSE={ht:.6,car:.6,lor:.66,aa:.6,light:.74,cmd:.78,med:.8,teke:.7,croc:.75,td:.93,heavy:.88,kt:.9,sem:.9};
const mdist=(q,R)=>{const d=Math.hypot(q.x-R.x,q.y-R.y);return q.fp?Math.min(d,Math.hypot(q.fp.x-R.x,q.fp.y-R.y)):d;},spotOf=(q,R)=>q.fp&&Math.hypot(q.fp.x-R.x,q.fp.y-R.y)<Math.hypot(q.x-R.x,q.y-R.y)?q.fp:q;
function fightAt(R,m,u,T,gx,gy,i,n){const w=u.w[0],veh=m.c!=="inf";if(m.fg&&G.t<m.fn)return m.fg;m.fn=G.t+.45+(i%5)*.03;let e=T.o,bd=1e9,br=0;if(T.t==="r"){for(const o of T.o.m){if(o.dead)continue;const z=Math.hypot(o.x-gx,o.y-gy)*(R.tn&&!los(m.x,m.y,o.x,o.y,FCLOSE*1.3)?1.8:1);if(z<bd){bd=z;e=o;}}}else if(T.t==="b")br=BL[T.o.k].r;
  bd=Math.hypot(e.x-gx,e.y-gy)||1;const lead=m0(R).c!=="inf",ck=veh?CLOSE[m.u]||.82:i<n/2?.78:.92,need=bd-br-w.rg*ck,leash=lead&&veh?(R.at||R.mode==="atk"?104:46):28;let X=gx,Y=gy;if(need>0&&need<leash){let k=need;if(TMOVE)while(k>0&&!lineOpen(gx,gy,gx+(e.x-gx)/bd*k,gy+(e.y-gy)/bd*k,0))k-=6;if(k>0){X+=(e.x-gx)/bd*k;Y+=(e.y-gy)/bd*k;}}
  // a house or a wood in the way: go on until the enemy can be seen, then stop there
  const dm=Math.hypot(e.x-m.x,e.y-m.y)-br,cl=T.t!=="r"||los(m.x,m.y,e.x,e.y,FCLOSE*1.3);if(!cl&&dm<w.rg*1.6+14&&(!TMOVE||lineOpen(m.x,m.y,e.x,e.y,0))&&Math.hypot(m.x-R.x,m.y-R.y)<48){X=e.x;Y=e.y;m.sk=1;}else if(m.sk){if(cl&&dm<w.rg*.97&&Math.hypot(m.x-R.x,m.y-R.y)<60){X=m.x;Y=m.y;}else m.sk=0;}
  if(R.tn&&inWall(X,Y,2)){const o={x:X,y:Y};pushOut(o,2.4);X=o.x;Y=o.y;}if(blk(X,Y)){X=gx;Y=gy;}
  // room between neighbours along the firing line
  {const s=veh?8.6:3,px=-(e.y-Y),py=e.x-X,pl=Math.hypot(px,py)||1;let sg=0;for(let k=0;k<8;k++){let hit=0;for(const o of R.m){if(o===m||(o.c!=="inf")!==veh)continue;const g=o.fg||o,ax=X-g.x,ay=Y-g.y,d=Math.hypot(ax,ay);if(d>=s||o.fg&&o.fo>(m.fo??1e9))continue;if(!sg)sg=Math.sign((ax*px+ay*py)/pl)||(i%2?1:-1);X+=px/pl*sg*(s-d+.3);Y+=py/pl*sg*(s-d+.3);hit=1;}if(!hit)break;}if(m.fo==null)m.fo=i;if(blk(X,Y)||R.tn&&inWall(X,Y,2)){X=gx;Y=gy;}}
  if(m.fg&&Math.hypot(m.fg.x-X,m.fg.y-Y)<(veh?5:1.2))return m.fg;return m.fg={x:X,y:Y};}
