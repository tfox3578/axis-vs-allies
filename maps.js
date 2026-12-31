// Battle maps: the terrain grid (rivers, mountains, woods), sight through it, and the way round it.
// The maps themselves are in mapdata.js. No drawing in here, so it also runs without a screen.
// One cell of the terrain grid is GC units. Flags: 1 water, 2 rock, 4 wood, 8 crossing, 16 hedge, 32 cut off, 64 ford
const GC=6,FSEE=18;let GX=0,GY=0,TG=null,CLR=null,CLB=null,SNEAR=null,MHT=null,TSIGHT=0,TMOVE=0,GPN=0,RDC=null; // RDC, for laying roads and keeping them clear: 1 road, 2 town, 4 railway
const gcell=(x,y)=>x<0||y<0||x>=W||y>=H?-1:(y/GC|0)*GX+(x/GC|0);
const tflag=(x,y)=>{const k=gcell(x,y);return k<0?32:TG[k];};
const blk=(x,y)=>TMOVE?(tflag(x,y)&35)!==0:x<0||y<0||x>W||y>H;
const noBuild=(x,y,r)=>{if(!TMOVE)return false;const k=gcell(x,y);return k<0||CLB[k]<r+2;};
const hsh=(i,j)=>{let h=(i*374761393+j*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296;};
const vnoise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(hsh(i,j)*(1-u)+hsh(i+1,j)*u)*(1-v)+(hsh(i,j+1)*(1-u)+hsh(i+1,j+1)*u)*v;};
const symPt=(M,x,y)=>M.sym==="mirror"?[W-x,y]:[W-x,H-y];

// ---------- the grid ----------
function gridBuild(g){const M=g.M||{rv:[],cx:[],mt:[],hg:[],sea:[]};GX=Math.ceil(W/GC);GY=Math.ceil(H/GC);const N=GX*GY;TG=new Uint8Array(N);MHT=new Float32Array(N);CLR=new Uint8Array(N);CLB=new Uint8Array(N);GPC.clear();VC.clear();
  const stamp=(x,y,r,f)=>{const i0=Math.max(0,Math.floor((x-r)/GC)),i1=Math.min(GX-1,Math.floor((x+r)/GC)),j0=Math.max(0,Math.floor((y-r)/GC)),j1=Math.min(GY-1,Math.floor((y+r)/GC));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=(i+.5)*GC-x,dy=(j+.5)*GC-y;if(dx*dx+dy*dy<r*r)f(j*GX+i,i,j);}};
  // water
  for(const r of[...(M.rv||[]),...(M.sea||[])])for(const p of r.p)stamp(p[0],p[1],(p[2]||r.w)/2,k=>TG[k]|=1);
  if(M.m2&&M.m2.wp&&typeof m4_wet==="function")m4_wet(M,(k)=>TG[k]|=1); // water of any shape (mapdata4.js)
  // rock: blobs with a ragged edge. The edge is the same on both halves of the map so that passes are equally wide for both sides
  const half=(x,y)=>x>W/2?symPt(M,x,y):[x,y];
  // in the jungle a river cuts its own way through the hills, and they come down to its banks
  const jgr=/^jungle/.test(M.th||"");
  for(const[bx,by,br,bh]of M.mt||[])stamp(bx,by,br*1.25,(k,i,j)=>{const x=(i+.5)*GC,y=(j+.5)*GC,d=Math.hypot(x-bx,y-by),q=half(x,y),e=1-d/br+(vnoise(q[0]*.03,q[1]*.03)-.5)*.42+(vnoise(q[0]*.09,q[1]*.09)-.5)*.16;if(e>.08){if(jgr&&TG[k]&1)return;TG[k]=(TG[k]|2)&~1;const h=Math.min(1,(e-.08)*1.5)*(bh||1);if(h>MHT[k])MHT[k]=h;}});
  if(jgr&&(M.mt||[]).length)for(const r of M.rv||[])for(const p of r.p){const w=(p[2]||r.w)/2;stamp(p[0],p[1],w+26,(k,i,j)=>{if(MHT[k]>0)MHT[k]=Math.min(MHT[k],.04+Math.max(0,Math.hypot((i+.5)*GC-p[0],(j+.5)*GC-p[1])-w)/26*.6);});}
  // crossings open the water again
  for(const c of M.cx||[]){const ca=Math.cos(c.a),sa=Math.sin(c.a),R=Math.hypot(c.l,c.w)/2+GC;stamp(c.x,c.y,R,(k,i,j)=>{const dx=(i+.5)*GC-c.x,dy=(j+.5)*GC-c.y,f=dx*ca+dy*sa,l=-dx*sa+dy*ca;if(Math.abs(f)<c.l/2&&Math.abs(l)<c.w/2&&!(TG[k]&2))TG[k]=(TG[k]&~1)|8|(c.k==="ford"?64:0);});}
  // woods and hedges
  for(const f of g.forests||[])stamp(f.x,f.y,f.r,k=>{if(!(TG[k]&11))TG[k]|=4;});
  for(const h of M.hg||[])for(let i=1;i<h.length;i++){const a=h[i-1],b=h[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/3));for(let q=0;q<=n;q++)stamp(a[0]+(b[0]-a[0])*q/n,a[1]+(b[1]-a[1])*q/n,5.2,k=>{if(!(TG[k]&11))TG[k]|=16;});}
  // roads and railways are kept clear of trees and hedges
  RDC=new Uint8Array(N);for(const[L,v]of[...(M.rd||[]).map(R=>[R.p,1]),...(M.rl||[]).map(L=>[L,4])])laneMark(L,v);for(let k=0;k<N;k++)if(RDC[k])TG[k]&=~20;
  // ground that can't be reached from the first headquarters is closed
  TMOVE=0;TSIGHT=0;for(let k=0;k<N;k++){if(TG[k]&3)TMOVE=1;if(TG[k]&22)TSIGHT=1;}
  if(TMOVE){const seen=new Uint8Array(N),Q=new Int32Array(N);let s=-1;const hq=(g.blds||[]).find(b=>b.k==="corps")||g.hq0;if(hq)s=gcell(hq.x,hq.y);if(s<0||TG[s]&3)for(let k=0;k<N;k++)if(!(TG[k]&3)){s=k;break;}
    let a=0,b=0;Q[b++]=s;seen[s]=1;while(a<b){const k=Q[a++],i=k%GX,j=(k-i)/GX;if(i>0&&!seen[k-1]&&!(TG[k-1]&3)){seen[k-1]=1;Q[b++]=k-1;}if(i<GX-1&&!seen[k+1]&&!(TG[k+1]&3)){seen[k+1]=1;Q[b++]=k+1;}if(j>0&&!seen[k-GX]&&!(TG[k-GX]&3)){seen[k-GX]=1;Q[b++]=k-GX;}if(j<GY-1&&!seen[k+GX]&&!(TG[k+GX]&3)){seen[k+GX]=1;Q[b++]=k+GX;}}
    for(let k=0;k<N;k++)if(!seen[k]&&!(TG[k]&3))TG[k]|=32;}
  // distance to the nearest closed cell and to the nearest cell that can't be built on, in units
  const dist=(out,mask)=>{const d=new Float32Array(N),B=1e4;for(let k=0;k<N;k++)d[k]=TG[k]&mask?0:B;
    for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const k=j*GX+i;let v=d[k];if(!v)continue;v=Math.min(v,i>0?d[k-1]+1:1);if(j>0){v=Math.min(v,d[k-GX]+1);if(i>0)v=Math.min(v,d[k-GX-1]+1.414);if(i<GX-1)v=Math.min(v,d[k-GX+1]+1.414);}else v=Math.min(v,1);d[k]=v;}
    for(let j=GY-1;j>=0;j--)for(let i=GX-1;i>=0;i--){const k=j*GX+i;let v=d[k];if(v){v=Math.min(v,i<GX-1?d[k+1]+1:1);if(j<GY-1){v=Math.min(v,d[k+GX]+1);if(i>0)v=Math.min(v,d[k+GX-1]+1.414);if(i<GX-1)v=Math.min(v,d[k+GX+1]+1.414);}else v=Math.min(v,1);d[k]=v;}out[k]=Math.min(250,v*GC);}};
  if(TMOVE){dist(CLR,35);dist(CLB,43);}else{CLR.fill(250);CLB.fill(250);}
  // parts of the fog grid that have anything near which blocks sight
  SNEAR=new Uint8Array(VX*VY);if(TSIGHT){const R=Math.ceil(90/CELL),T=new Uint8Array(VX*VY),U=new Uint8Array(VX*VY);for(let k=0;k<N;k++)if(TG[k]&22){const i=k%GX,j=(k-i)/GX;T[Math.min(VY-1,(j+.5)*GC/CELL|0)*VX+Math.min(VX-1,(i+.5)*GC/CELL|0)]=1;}
    for(let j=0;j<VY;j++)for(let i=0;i<VX;i++)if(T[j*VX+i])for(let a=Math.max(0,i-R);a<=Math.min(VX-1,i+R);a++)U[j*VX+a]=1;for(let j=0;j<VY;j++)for(let i=0;i<VX;i++)if(U[j*VX+i])for(let b=Math.max(0,j-R);b<=Math.min(VY-1,j+R);b++)SNEAR[b*VX+i]=1;}}

// the cells a road or a railway runs over
function laneMark(L,v,r=5.2){for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n,I=x/GC|0,J=y/GC|0;for(let j=Math.max(0,J-1);j<=Math.min(GY-1,J+1);j++)for(let i=Math.max(0,I-1);i<=Math.min(GX-1,I+1);i++)if(Math.hypot((i+.5)*GC-x,(j+.5)*GC-y)<r)RDC[j*GX+i]=v;}}}
const onLane=(x,y)=>{const k=gcell(x,y);return k>=0&&RDC!=null&&(RDC[k]&5)>0;};
const nearLane=(x,y,r=5)=>onLane(x,y)||onLane(x+r,y)||onLane(x-r,y)||onLane(x,y+r)||onLane(x,y-r);
// the nearest open ground to a spot
function openSpot(x,y,pad){x=clamp(x,6,W-6);y=clamp(y,6,H-6);if(!TMOVE)return{x,y};const need=pad||0,ok=(X,Y)=>{const k=gcell(X,Y);return k>=0&&!(TG[k]&35)&&CLR[k]>=need;};if(ok(x,y))return{x,y};
  for(let r=GC;r<500;r+=GC){let b=null,bd=1e9;const n=Math.max(8,Math.round(r*1.1/GC*2));for(let i=0;i<n;i++){const a=i/n*6.2832,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(X<6||Y<6||X>W-6||Y>H-6||!ok(X,Y))continue;const k=gcell(X,Y),cx=(k%GX+.5)*GC,cy=((k/GX|0)+.5)*GC,d=Math.hypot(cx-x,cy-y);if(d<bd){bd=d;b={x:cx,y:cy};}}if(b)return b;}return{x,y};}
// is the straight line open ground? need: room to keep from water and rock, except right at both ends
function lineOpen(x0,y0,x1,y1,need){if(!TMOVE)return true;const d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/1.5));for(let q=0;q<=n;q++){const x=x0+(x1-x0)*q/n,y=y0+(y1-y0)*q/n,k=gcell(x,y);if(k<0||TG[k]&35)return false;if(need&&CLR[k]<need){const s=d*q/n;if(s>16&&d-s>16)return false;}}return true;}

// ---------- the way round: A* over the grid, pulled straight, remembered ----------
const GPC=new Map();let gG=null,gP=null,gS=null,gD=null,gF=null,gH=null,gGen=0;
function gpath(x0,y0,x1,y1,o){o=o||{};if(!TMOVE)return[];if(!o.road&&lineOpen(x0,y0,x1,y1,7))return[];
  const N=GX*GY;if(!gG||gG.length!==N){gG=new Float32Array(N);gP=new Int32Array(N);gS=new Uint32Array(N);gD=new Uint32Array(N);gF=new Float32Array(N);gH=new Int32Array(N*4);gGen=0;}
  const sp=blk(x0,y0)?openSpot(x0,y0):{x:x0,y:y0},ep=blk(x1,y1)?openSpot(x1,y1):{x:x1,y:y1},s=gcell(sp.x,sp.y),e=gcell(ep.x,ep.y);if(s<0||e<0)return[];
  const key=o.road||o.exact?null:(s%GX>>2)+"_"+((s/GX|0)>>2)+"_"+(e%GX>>2)+"_"+((e/GX|0)>>2);let cells=key&&GPC.get(key);
  if(cells){const a=cells[0],b=cells[cells.length-1];if(!lineOpen(sp.x,sp.y,(a%GX+.5)*GC,((a/GX|0)+.5)*GC,0)||!lineOpen((b%GX+.5)*GC,((b/GX|0)+.5)*GC,ep.x,ep.y,0))cells=null;}
  if(!cells){if(!o.force&&GPN>=2)return null;GPN++;gGen++;const ei=e%GX,ej=e/GX|0;let hn=0;
    const push=(k,f)=>{let i=hn++;while(i>0){const p=(i-1)>>1;if(gF[p]<=f)break;gH[i]=gH[p];gF[i]=gF[p];i=p;}gH[i]=k;gF[i]=f;},
      pop=()=>{const top=gH[0];hn--;if(hn){const k=gH[hn],f=gF[hn];let i=0;for(;;){let c=i*2+1;if(c>=hn)break;if(c+1<hn&&gF[c+1]<gF[c])c++;if(gF[c]>=f)break;gH[i]=gH[c];gF[i]=gF[c];i=c;}gH[i]=k;gF[i]=f;}return top;};
    if(gF.length<N*4)gF=new Float32Array(N*4);
    const hw=o.exact?1:1.55,hh=k=>{const dx=Math.abs(k%GX-ei),dy=Math.abs((k/GX|0)-ej);return(Math.max(dx,dy)+.414*Math.min(dx,dy))*hw;};
    gG[s]=0;gP[s]=-1;gS[s]=gGen;push(s,hh(s));let found=false;
    while(hn){const k=pop();if(gD[k]===gGen)continue;gD[k]=gGen;if(k===e){found=true;break;}const i=k%GX,j=k/GX|0;
      for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=GX||b>=GY)continue;const q=b*GX+a,f=TG[q];if(f&35||gD[q]===gGen)continue;if(di&&dj&&((TG[k+di]&35)||(TG[k+dj*GX]&35)))continue;
        const c=CLR[q];let w=(di&&dj?1.414:1)*(1+(c<8?1.1:c<14?.35:0)+(f&20?.3:0));if(o.road){const z=RDC[q];w*=(f&64?2.2:f&8?.6:f&20?1.6:1)*(z===1?.45:z===2?7:z===4?3:1);}const g=gG[k]+w;if(gS[q]!==gGen||g<gG[q]){gG[q]=g;gP[q]=k;gS[q]=gGen;if(hn<N*4-1)push(q,g+hh(q));}}}
    if(!found)return[];const L=[];for(let k=e;k>=0;k=gP[k]){L.push(k);if(k===s)break;}L.reverse();cells=Int32Array.from(L);if(key){if(GPC.size>220)GPC.clear();GPC.set(key,cells);}}
  // pull the string: keep only the corners that are needed
  const P=[[sp.x,sp.y]];for(let q=0;q<cells.length;q++)P.push([(cells[q]%GX+.5)*GC,((cells[q]/GX|0)+.5)*GC]);P.push([ep.x,ep.y]);
  if(o.road)return P.filter((p,i)=>i===0||i===P.length-1||i%4===0).map(p=>({x:p[0],y:p[1]}));
  const out=[];let a=0;while(a<P.length-1){let b=Math.min(P.length-1,a+70),hit=a+1;for(;b>a+1;b-=b-a>12?4:1)if(lineOpen(P[a][0],P[a][1],P[b][0],P[b][1],7)){hit=b;break;}out.push({x:Math.round(P[hit][0]*10)/10,y:Math.round(P[hit][1]*10)/10});a=hit;}
  return out;}

// ---------- sight ----------
// One rule for the fog, for aiming, for strikes and for what is drawn. Looking from open ground, a tree line or hedge is a wall:
// nothing in it or behind it is seen, except from close up (FCLOSE units, more for recon) and then only what stands at the edge,
// with no more than FEDGE units of trees in front of it. From inside, within FSEE units of the edge, you see out over open ground
// as far as the next tree line; deeper in you only see FSEE units through the trees. Rock blocks sight both ways.
const FCLOSE=20,FEDGE=12;
function sightOK(x0,y0,x1,y1,near){if(!TSIGHT)return true;const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy);if(d<6.5)return true;const n=Math.ceil(d/3.2),st=d/n,cl=d<=(near||FCLOSE);let own=(tflag(x0,y0)&20)?1:0,inw=0,pen=0,rock=0;
  for(let q=1;q<n;q++){const k=gcell(x0+dx*q/n,y0+dy*q/n);if(k<0)continue;const f=TG[k];if(f&2){rock+=st;if(rock>9)return false;continue;}
    if(f&20){if(own){inw+=st;if(inw>FSEE)return false;}else{pen+=st;if(pen>(cl?FEDGE:3.3))return false;}}else{if(own)own=0;else if(pen>0)return false;}}return true;}
// the cells one pair of eyes can see: worked out once and kept until it moves to another spot
const VC=new Map();
function eyes(id,x,y,r){const qx=Math.round(x/4),qy=Math.round(y/4),key=qx+"_"+qy+"_"+Math.round(r);let c=VC.get(id);if(c&&c.k===key)return c.a;x=qx*4;y=qy*4;
  const T=G.cities.length?nearTown(x-r*.7,y,x+r*.7,y).length||G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<r+58):0,S=TSIGHT&&SNEAR[clamp(y/CELL|0,0,VY-1)*VX+clamp(x/CELL|0,0,VX-1)],nr=Math.min(32,FCLOSE*r/VIS),L=[];
  const i0=Math.max(0,Math.floor((x-r)/CELL)),i1=Math.min(VX-1,Math.floor((x+r)/CELL)),j0=Math.max(0,Math.floor((y-r)/CELL)),j1=Math.min(VY-1,Math.floor((y+r)/CELL));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=(i+.5)*CELL,Y=(j+.5)*CELL,dx=X-x,dy=Y-y,d2=dx*dx+dy*dy;if(d2>=r*r)continue;if(d2>196){if(T&&crosses(x,y,X,Y,-2.5))continue;if(S&&!sightOK(x,y,X,Y,nr))continue;}L.push(j*VX+i);}
  c={k:key,a:Int32Array.from(L)};if(VC.size>900)VC.clear();VC.set(id,c);return c.a;}

// ---------- making a map from its recipe ----------
const MAPS={},MAPORD=[];
const mapSize=(id,n)=>{const s=MAPS[id]&&MAPS[id].size;return s?s[n]:SIZES[n];};
const mrng=s=>()=>(s=(s*16807+11)%2147483647)/2147483647;
// where the headquarters stand: [x, y] for each side
function hqSpots(M,size){if(typeof m4_hq==="function"){const o=m4_hq(M,size);if(o)return o;}const[a,b]=M.band||[0,1],o={};for(const t of["p","e"])for(let i=0;i<size;i++){const cy=H*(a+(b-a)*(i+.5)/size);o[t+(i?i+1:"")]=t==="p"?[120,cy]:[W-120,M.sym==="mirror"?cy:H-cy];}return o;}
function mapMake(id,size){const D=MAPS[id],M={id,th:D.th,sym:D.sym||"rot",band:D.band||[0,1],rv:[],sea:[],cx:[],mt:[],hg:[],lb:[],ur:[],rl:[],W,H},cities=[],forests=[];let sd=7;for(const c of id)sd=(sd*31+c.charCodeAt(0))%100003;const r=mrng(sd+size*977);
  const S=(x,y)=>symPt(M,x,y),P=p=>[p[0]*W,p[1]*H],[b0,b1]=M.band,rnd=v=>Math.round(v*10)/10;
  const smooth=(L,step)=>{const o=[];for(let k=0;k<L.length-1;k++){const a=L[Math.max(0,k-1)],c=L[k],d=L[k+1],e=L[Math.min(L.length-1,k+2)],n=Math.max(1,Math.round(Math.hypot(d[0]-c[0],d[1]-c[1])/step));for(let j=0;j<n;j++){const u=j/n,f=q=>.5*(2*c[q]+(d[q]-a[q])*u+(2*a[q]-5*c[q]+4*d[q]-e[q])*u*u+(3*c[q]-a[q]-3*d[q]+e[q])*u*u*u);o.push([f(0),f(1)]);}}o.push(L[L.length-1].slice());return o;};
  const wig=(L,amp,lam,ph)=>{if(!amp)return L;let s=0;const T=[0];for(let i=1;i<L.length;i++)T.push(s+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));return L.map((p,i)=>{const a=L[Math.max(0,i-1)],c=L[Math.min(L.length-1,i+1)],tx=c[0]-a[0],ty=c[1]-a[1],l=Math.hypot(tx,ty)||1,e=Math.min(1,T[i]/90,(s-T[i])/90),o=amp*e*(Math.sin(T[i]/lam*6.2832+ph)+.45*Math.sin(T[i]/lam*2.7*6.2832+ph*2+1));return[p[0]-ty/l*o,p[1]+tx/l*o];});};
  const CQ=[],B={n:size,M,W,H,r,s:[1,1.1,1.2,1.26][size-1],A:W*H/(1440*960),u0:335/W,ax:x=>x/W,ay:y=>y/H,lv:(i,dv)=>b0+(b1-b0)*(i+.5+(dv||0))/size,gv:j=>b0+(b1-b0)*j/size,
    // a river: by default it is drawn from the edge to the middle and carried on by symmetry. pair: a second river as its image. one: just this one
    river(n,w,pts,o={}){let L=wig(smooth(pts.map(P),6),o.amp==null?26:o.amp,o.lam||430,o.ph||0);const wv=o.wv==null?.16:o.wv,ph=(o.ph||0)+w;L=L.map((p,i)=>[p[0],p[1],w*(1+wv*Math.sin(i*.045+ph)+wv*.5*Math.sin(i*.13+ph*2))]);const im=q=>q.map(p=>[...S(p[0],p[1]),p[2]]),fin=q=>q.map(p=>[rnd(p[0]),rnd(p[1]),rnd(p[2])]);
      if(o.pair){M.rv.push({n,w,p:fin(L)},{n:o.pair===1?n:o.pair,w,p:fin(im(L))});return M.rv.length-2;}if(!o.one)L=L.concat(im(L).reverse().slice(1));M.rv.push({n,w,p:fin(L)});return M.rv.length-1;},
    sea(n,w,pts,o={}){const L=smooth(pts.map(P),10).map(p=>[rnd(p[0]),rnd(p[1])]);M.sea.push({n,w,p:L});if(o.pair)M.sea.push({n,w,p:L.map(p=>S(p[0],p[1]))});},
    // a crossing where the river comes nearest to the spot. kinds: stone girder wood pontoon ford
    cross(ri,u,v,k,o={}){CQ.push([ri,u,v,k,o]);},
    cross2(ri,u,v,k,o){const x=u*W,y=v*H;let bd=1e9,bR=null,bi=0;for(const q of(Array.isArray(ri)?ri:[ri])){const R=M.rv[q],L=R.p;for(let i=3;i<L.length-3;i++){const d=Math.hypot(L[i][0]-x,L[i][1]-y);if(d<bd){bd=d;bR=R;bi=i;}}}if(!bR)return;
      // both ends must come out on dry ground: not in another stream and not in rock. If they don't, try a little up or down the river
      const L=bR.p,at=i=>{const w=L[i][2]||bR.w,a=Math.atan2(L[i+2][1]-L[i-2][1],L[i+2][0]-L[i-2][0])+Math.PI/2,l=w+(k==="ford"?12:20);return[L[i][0],L[i][1],a,l];},wet=(X,Y)=>M.mt.some(q=>Math.hypot(q[0]-X,q[1]-Y)<q[2]*1.2+8)||[...M.rv,...M.sea].some(R=>R.p.some((q,j)=>(R!==bR||Math.abs(j-i0)>7)&&Math.abs(q[0]-X)<60&&Math.hypot(q[0]-X,q[1]-Y)<(q[2]||R.w)/2+9)),
       ok=c=>[1,-1].every(s=>[5,14].every(e=>{const X=c[0]+Math.cos(c[2])*s*(c[3]/2+e),Y=c[1]+Math.sin(c[2])*s*(c[3]/2+e);return X>40&&Y>40&&X<W-40&&Y<H-40&&!wet(X,Y);}));
      let bp=null,i0=bi;for(const d of[0,4,-4,8,-8,13,-13,19,-19,26,-26]){const i=bi+d;if(i<3||i>=L.length-3)continue;i0=i;const c=at(i);if(ok(c)){bp=c;break;}}if(!bp)return;
      const add=(X,Y,a)=>{if(M.cx.some(c=>Math.hypot(c.x-X,c.y-Y)<(o.gap||46)))return;if(X<50||Y<50||X>W-50||Y>H-50)return;M.cx.push({x:rnd(X),y:rnd(Y),a:Math.round(a*1000)/1000,l:rnd(bp[3]),w:o.w||(k==="ford"?44:24),k,n:o.n||""});};
      add(bp[0],bp[1],bp[2]);const q=S(bp[0],bp[1]);add(q[0],q[1],M.sym==="mirror"?Math.PI-bp[2]:bp[2]);},
    clearOf(u,v,d){return!cities.some(c=>Math.hypot(c.x-u*W,c.y-v*H)<d)&&!cities.some(c=>{const q=S(c.x,c.y);return Math.hypot(q[0]-u*W,q[1]-v*H)<d;});},
    // a spot beside river ri: d units from its middle, on the side of the river that (u,v) is on
    off(ri,u,v,d){const x=u*W,y=v*H,L=M.rv[ri].p;let bd=1e9,bp=L[0];for(const q of L){const e=Math.hypot(q[0]-x,q[1]-y);if(e<bd){bd=e;bp=q;}}const l=bd||1;return[(bp[0]+(x-bp[0])/l*d)/W,(bp[1]+(y-bp[1])/l*d)/H];},
    town(n,u,v,n2){if(!B.hm&&D.keep&&!D.keep[size-1].includes(n))return;const x=u*W,y=v*H,q=S(x,y);if(cities.some(c=>Math.hypot(c.x-x,c.y-y)<96))return;if(Math.hypot(q[0]-x,q[1]-y)<96){cities.push({x:W/2,y:M.sym==="mirror"?rnd(y):H/2,n});return;}cities.push({x:rnd(x),y:rnd(y),n},{x:rnd(q[0]),y:rnd(q[1]),n:n2||n+" East"});},
    // woods: a string of round clumps along a line. k: pine oak mix palm orch
    wood(R,pts,o={}){const L=smooth(pts.map(P),R*.7),mk=Q=>{for(const p of Q)forests.push({x:rnd(p[0]+(r()-.5)*R*.35),y:rnd(p[1]+(r()-.5)*R*.35),r:Math.round(R*(.82+r()*.36)),k:o.k||""});};mk(L);if(!o.one)mk(L.map(p=>S(p[0],p[1])));},
    grove(u,v,R,k){B.wood(R,[[u,v],[u+.001,v]],{k});},
    // scattered clumps in the western half, each with its twin in the east
    scatter(n,r0,r1,o={}){const u0=o.u0==null?.2:o.u0,u1=o.u1==null?.5:o.u1,v0=o.v0||0,v1=o.v1==null?1:o.v1;for(let i=0;i<n;i++){const x=(u0+r()*(u1-u0))*W,y=(v0+r()*(v1-v0))*H,R=r0+r()*(r1-r0),q=S(x,y);forests.push({x:rnd(x),y:rnd(y),r:Math.round(R),k:o.k||""},{x:rnd(q[0]+(r()-.5)*12),y:rnd(q[1]+(r()-.5)*12),r:Math.round(R*(.9+r()*.2)),k:o.k||""});}},
    hedge(pts,o={}){const L=pts.map(P).map(p=>[rnd(p[0]),rnd(p[1])]);M.hg.push(L);if(!o.one)M.hg.push(L.map(p=>S(p[0],p[1])));},
    // hedged fields over a part of the western half (and its twin): some sides are left open
    bocage(u0,v0,u1,v1,cw,ch,open){const x0=u0*W,x1=u1*W,y0=v0*H,y1=v1*H,nx=Math.max(1,Math.round((x1-x0)/cw)),ny=Math.max(1,Math.round((y1-y0)/ch)),X=[],Y=[];for(let j=0;j<=ny;j++){X.push([]);Y.push([]);for(let i=0;i<=nx;i++){X[j].push(x0+(x1-x0)*i/nx+(r()-.5)*cw*.3);Y[j].push(y0+(y1-y0)*j/ny+(r()-.5)*ch*.3);}}
      const seg=(a,b)=>{if(r()<(open||.35))return;const g=r()<.5?.18+r()*.5:-1,L=[];if(g<0)L.push([a,b]);else{const m=p=>[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p];L.push([a,m(g-.1)],[m(g+.1),b]);}for(const s of L){M.hg.push(s.map(p=>[rnd(p[0]),rnd(p[1])]));M.hg.push(s.map(p=>S(p[0],p[1]).map(rnd)));}};
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){if(i<nx)seg([X[j][i],Y[j][i]],[X[j][i+1],Y[j][i+1]]);if(j<ny)seg([X[j][i],Y[j][i]],[X[j+1][i],Y[j+1][i]]);}},
    // rock: a chain of blobs along a line, R units thick, with its twin
    mt(R,pts,o={}){const L=smooth(pts.map(P),R*.62),h=o.h||1;for(const p of L){const k=.86+r()*.28;M.mt.push([rnd(p[0]),rnd(p[1]),Math.round(R*k),h]);if(!o.one){const q=S(p[0],p[1]);if(Math.hypot(q[0]-p[0],q[1]-p[1])>4)M.mt.push([rnd(q[0]),rnd(q[1]),Math.round(R*k),h]);}}},
    // painted only: built-up ground, and a railway line
    urban(u,v,R){const x=u*W,y=v*H;M.ur.push([rnd(x),rnd(y),R]);const q=S(x,y);if(Math.hypot(q[0]-x,q[1]-y)>R*.3)M.ur.push([rnd(q[0]),rnd(q[1]),R]);},
    rail(pts){M.rl.push(smooth(pts.map(P),14).map(p=>[rnd(p[0]),rnd(p[1])]));},
    label(t,u,v,k){M.lb.push({t,x:rnd(u*W),y:rnd(v*H),k:k||""});}};
  D.mk(B);for(const q of CQ)B.cross2(...q);
  // tidy up: room round every headquarters, towns and crossings kept clear of trees
  const hq=Object.values(hqSpots(M,size)),nearHQ=(x,y,d)=>hq.some(h=>Math.hypot(h[0]-x,h[1]-y)<d),onWater=(x,y,d)=>M.rv.some(R=>R.p.some(p=>Math.abs(p[0]-x)<d+R.w*.6&&Math.hypot(p[0]-x,p[1]-y)<d+(p[2]||R.w)/2));
  {const hq=Object.values(hqSpots(M,size));M.mt=M.mt.filter(q=>!hq.some(h=>Math.hypot(h[0]-q[0],h[1]-q[1])<q[2]*1.2+200));}
  for(let it=0;it<10;it++)for(const c of cities){for(const R of[...M.rv,...M.sea]){let bd=1e9,bp=null;for(const q of R.p){const e=Math.hypot(q[0]-c.x,q[1]-c.y);if(e<bd){bd=e;bp=q;}}const need=(bp&&bp[2]||R.w)/2+68;if(bp&&bd<need&&bd>.5){c.x=rnd(bp[0]+(c.x-bp[0])/bd*(need+1));c.y=rnd(bp[1]+(c.y-bp[1])/bd*(need+1));}}
    for(const m of M.mt){const e=Math.hypot(m[0]-c.x,m[1]-c.y),need=m[2]*1.16+62;if(e<need&&e>.5){c.x=rnd(m[0]+(c.x-m[0])/e*(need+1));c.y=rnd(m[1]+(c.y-m[1])/e*(need+1));}}c.x=clamp(c.x,76,W-76);c.y=clamp(c.y,76,H-76);}
  {const hq=Object.values(hqSpots(M,size)),bad=c=>hq.some(h=>Math.hypot(h[0]-c.x,h[1]-c.y)<205)||M.mt.some(q=>Math.hypot(q[0]-c.x,q[1]-c.y)<q[2]*1.16+58)||[...M.rv,...M.sea].some(R=>R.p.some(q=>Math.hypot(q[0]-c.x,q[1]-c.y)<(q[2]||R.w)/2+64))||cities.some(o=>o!==c&&Math.hypot(o.x-c.x,o.y-c.y)<104&&cities.indexOf(o)<cities.indexOf(c));
    const drop=new Set(cities.filter(bad));for(const c of[...drop])for(const o of cities){const q=S(c.x,c.y);if(Math.hypot(o.x-q[0],o.y-q[1])<30)drop.add(o);}for(let i=cities.length-1;i>=0;i--)if(drop.has(cities[i]))cities.splice(i,1);}
  // railways bend round towns and headquarters, run through a cutting where rock is in the way and over a bridge of their own where water is
  M.rl=M.rl.map(L0=>{let L=[];for(let i=1;i<L0.length;i++){const a=L0[i-1],b=L0[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5));for(let q=0;q<n;q++)L.push([a[0]+(b[0]-a[0])*q/n,a[1]+(b[1]-a[1])*q/n]);}L.push(L0[L0.length-1]);
    for(const[c,D]of[...cities.map(c=>[[c.x,c.y],66]),...hq.map(h=>[h,84])]){let bd=1e9,bi=0;L.forEach((p,i)=>{const d=Math.hypot(p[0]-c[0],p[1]-c[1]);if(d<bd){bd=d;bi=i;}});if(bd>=D)continue;const A=L[Math.max(0,bi-6)],Z=L[Math.min(L.length-1,bi+6)],l=Math.hypot(Z[0]-A[0],Z[1]-A[1])||1,tx=(Z[0]-A[0])/l,ty=(Z[1]-A[1])/l,sd=(L[bi][0]-c[0])*-ty+(L[bi][1]-c[1])*tx<0?-1:1;
      L=L.map(p=>{const X=p[0]-c[0],Y=p[1]-c[1],t=X*tx+Y*ty,o=(X*-ty+Y*tx)*sd;if(Math.abs(t)>D*1.9)return p;const u=Math.abs(t)/(D*1.9),need=D*Math.pow(Math.cos(u*Math.PI/2),2);if(o>=need||o<-D*.6&&u>.5)return p;return[p[0]+-ty*sd*(need-o),p[1]+tx*sd*(need-o)];});}
    for(let k=0;k<14;k++)L=L.map((p,i)=>i&&i<L.length-1?[(L[i-1][0]+p[0]*2+L[i+1][0])/4,(L[i-1][1]+p[1]*2+L[i+1][1])/4]:p);
    const cut=(x,y)=>L.some(p=>Math.abs(p[0]-x[0])<x[2]*1.25+15&&Math.hypot(p[0]-x[0],p[1]-x[1])<x[2]*1.25+15);{const X=M.mt.filter(q=>cut(q));M.mt=M.mt.filter(q=>!X.some(o=>Math.hypot(o[0]-q[0],o[1]-q[1])<4||(m=>Math.hypot(m[0]-q[0],m[1]-q[1])<4)(S(o[0],o[1]))));}
    for(const R of M.rv){let run=null;const end=()=>{if(!run)return;const a=L[run[0]],b=L[run[1]],m=L[(run[0]+run[1])>>1],A=L[Math.max(0,run[0]-2)],Z=L[Math.min(L.length-1,run[1]+2)];const c={x:rnd(m[0]),y:rnd(m[1]),a:Math.round(Math.atan2(Z[1]-A[1],Z[0]-A[0])*1000)/1000,l:rnd(Math.hypot(b[0]-a[0],b[1]-a[1])+24),w:24,k:"girder",n:"Railway bridge",rr:1};M.cx=M.cx.filter(o=>o.rr||Math.hypot(o.x-c.x,o.y-c.y)>(o.l+c.w)/2+30);M.cx.push(c);run=null;};
      L.forEach((p,i)=>{const w=R.p.some(q=>Math.abs(q[0]-p[0])<60&&Math.hypot(q[0]-p[0],q[1]-p[1])<(q[2]||R.w)/2+1);if(w)run?run[1]=i:run=[i,i];else end();});end();}
    return L.map(p=>[rnd(p[0]),rnd(p[1])]);});
  const F=forests.filter(f=>f.x>-20&&f.y>-20&&f.x<W+20&&f.y<H+20&&!nearHQ(f.x,f.y,f.r+172)&&!cities.some(c=>Math.hypot(c.x-f.x,c.y-f.y)<f.r+54)&&!M.cx.some(c=>Math.hypot(c.x-f.x,c.y-f.y)<f.r+c.l/2+4));
  const HG=[];for(const h of M.hg){let cur=[];const fine=[];for(let i=1;i<h.length;i++){const a=h[i-1],b=h[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8));for(let q=i>1?1:0;q<=n;q++)fine.push([a[0]+(b[0]-a[0])*q/n,a[1]+(b[1]-a[1])*q/n]);}
    for(const p of fine){const bad=p[0]<8||p[1]<8||p[0]>W-8||p[1]>H-8||nearHQ(p[0],p[1],178)||cities.some(c=>Math.hypot(c.x-p[0],c.y-p[1])<60)||M.cx.some(c=>Math.hypot(c.x-p[0],c.y-p[1])<c.l/2+26)||onWater(p[0],p[1],5)||M.mt.some(m=>Math.hypot(m[0]-p[0],m[1]-p[1])<m[2]*1.1);if(bad){if(cur.length>1)HG.push(cur);cur=[];}else cur.push([rnd(p[0]),rnd(p[1])]);}if(cur.length>1)HG.push(cur);}
  M.hg=HG.map(h=>[h[0],...h.slice(1,-1).filter((p,i)=>i%3===2),h[h.length-1]]);
  return{M,cities,forests:F};}
// the plain battlefield of before: towns in pairs and round woods, no river and no rock
function mapRandom(size){const NM=["Crossroads","Mill Town","Rail Junction","Old Bridge","Quarry","Church Hill","River Farm","Brickworks","Market Town","Signal Post","Windmill"],pairs=SIZES[size][2],C=[{x:W/2,y:H/2}],F=[];
  for(let i=0;i<pairs;i++){const x=W*(i%2?.41:.28)+R2(-14,14),y=60+(H-120)*(i+.5)/pairs+R2(-12,12);C.push({x,y},{x:W-x,y:H-y});}C.forEach((c,i)=>c.n=NM[i]||"Village");
  const want=Math.min(90,18*(W*H)/(960*640));for(let i=0;i<want*3&&F.length<want;i++){const f={x:R2(290,W/2-20),y:R2(40,H-40),r:R2(26,52)};if(C.some(c=>D(c,f)<f.r+52)||F.some(q=>D(q,f)<q.r+f.r-8))continue;F.push(f,{x:W-f.x,y:H-f.y,r:f.r});}
  return{M:{id:"random",th:"temperate",sym:"rot",band:[0,1],rv:[],sea:[],cx:[],mt:[],hg:[],lb:[],W,H},cities:C,forests:F};}
// roads: from every headquarters and town to its neighbours, over the bridges. They leave a town by one of its four streets, share the way
// with a road that is already there, and cross a bridge along the middle of the deck
function mapRoads(g){const M=g.M,C=g.cities,R=[],done=new Set(),tm0=TMOVE;TMOVE=1;RDC.fill(0);for(const c of C)for(let j=Math.max(0,(c.y-56)/GC|0);j<=Math.min(GY-1,(c.y+56)/GC|0);j++)for(let i=Math.max(0,(c.x-56)/GC|0);i<=Math.min(GX-1,(c.x+56)/GC|0);i++)if(Math.hypot((i+.5)*GC-c.x,(j+.5)*GC-c.y)<55)RDC[j*GX+i]=2;for(const L of M.rl||[])laneMark(L,4);
  const gate=(c,o)=>c.B||c.n&&!c.k?[[0,-1],[0,1],[-1,0],[1,0]].map(([u,v])=>({x:c.x+u*57,y:c.y+v*57,in:[c.x+u*43,c.y+v*43]})).filter(p=>!blk(p.x,p.y)).sort((a,b)=>D(a,o)-D(b,o))[0]||{x:c.x,y:c.y}:{x:c.x,y:c.y},
   lay=(P,w)=>{// along the axis of every bridge on the way
    for(const c of M.cx||[]){const ca=Math.cos(c.a),sa=Math.sin(c.a),F=p=>[(p[0]-c.x)*ca+(p[1]-c.y)*sa,-(p[0]-c.x)*sa+(p[1]-c.y)*ca];let a=-1,b=-1;P.forEach((p,i)=>{const[f,l]=F(p);if(Math.abs(f)<c.l/2+9&&Math.abs(l)<c.w/2+7){if(a<0)a=i;b=i;}});if(a<0||P.length<3)continue;const s0=a>0?F(P[a-1])[0]:F(P[a])[0],s1=b<P.length-1?F(P[b+1])[0]:F(P[b])[0];if(s0*s1>0)continue;const s=s0<0?-1:1,e=q=>[c.x+ca*q,c.y+sa*q];P.splice(a,b-a+1,e(s*(c.l/2+9)),e(s*c.l*.25),e(-s*c.l*.25),e(-s*(c.l/2+9)));}
    // evenly spaced and rounded off, then only the parts where no road runs yet
    let L=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/6));for(let q=0;q<n;q++)L.push([a[0]+(b[0]-a[0])*q/n,a[1]+(b[1]-a[1])*q/n]);}L.push(P[P.length-1]);
    for(let k=0;k<5;k++)L=L.map((p,i)=>{if(!i||i===L.length-1)return p;const q=[(L[i-1][0]+p[0]*2+L[i+1][0])/4,(L[i-1][1]+p[1]*2+L[i+1][1])/4];return blk(q[0],q[1])?p:q;});
    const on=L.map(p=>{const k=gcell(p[0],p[1]);return k>=0&&RDC[k]===1;});let cur=[];const out=()=>{if(cur.length>3)R.push({w,p:cur.map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10])});cur=[];};
    L.forEach((p,i)=>{if(!on[i]){if(!cur.length)for(let k=Math.max(0,i-2);k<i;k++)cur.push(L[k]);cur.push(p);}else if(cur.length){cur.push(p);if(i+1<L.length)cur.push(L[i+1]);out();}});out();laneMark(L,1,4.4);},
   road=(a,b,w)=>{const k=[a.x|0,a.y|0,b.x|0,b.y|0].join(),k2=[b.x|0,b.y|0,a.x|0,a.y|0].join();if(done.has(k)||done.has(k2))return;done.add(k);const p=gate(a,b),q=gate(b,a),L=gpath(p.x,p.y,q.x,q.y,{road:1,force:1});if(!L||L.length<2)return;lay([...(p.in?[p.in]:[]),...L.map(o=>[o.x,o.y]),...(q.in?[q.in]:[])],w);};
  if(C.length){for(const b of g.blds)if(b.k==="corps"){const q=C.slice().sort((u,v)=>D(u,b)-D(v,b));road(q[0],{x:b.x+fw(b.s)*4,y:b.y+19},8);}
  for(const c of C){const q=C.filter(o=>o!==c).sort((u,v)=>D(u,c)-D(v,c));if(q[0])road(c,q[0],8);if(q[1]&&D(q[1],c)<520)road(c,q[1],7);}
  // every bridge gets a road if none runs over it yet: from the nearest town on one bank, over the deck, to the nearest on the other
  for(const c of M.cx||[])if(c.k!=="ford"&&!c.rr){if(R.some(q=>q.p.some(p=>Math.hypot(p[0]-c.x,p[1]-c.y)<9)))continue;const P=[];[1,-1].forEach((s,i)=>{const p={x:c.x+Math.cos(c.a)*s*(c.l/2+9),y:c.y+Math.sin(c.a)*s*(c.l/2+9)},t=C.slice().sort((u,v)=>D(u,p)-D(v,p))[0];let w=[[p.x,p.y]];if(t&&D(t,p)<700){const e=gate(t,p),l=gpath(e.x,e.y,p.x,p.y,{road:1,force:1});if(l&&l.length>1)w=[...(e.in?[e.in]:[]),...l.map(o=>[o.x,o.y])];}if(i)w.reverse();P.push(...w);});if(P.length>2)lay(P,8);}}
  TMOVE=tm0;return R;}
