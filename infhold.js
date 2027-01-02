"use strict";
// ---------- infantry in a fight (his yes, 2 Jan 2027) ----------
// The emblem marks where the regiment stands. Every man keeps the spot he fights from as long as he can hit somebody from there, and only goes forward when he can not.
// Nobody changes places because a comrade fell. When the fight is over the regiment forms up again: on the advance where the men are, otherwise round its emblem.
// ?hold=old brings the old way back.
const IHOLD={on:!/[?&]hold=old/.test(typeof location!=="undefined"?location.search:""),wait:5,leash:44,pull:13};
// 0 not fighting, 1 fighting or just done: men keep their spots, 2 the emblem is on its way up to the men
function ih_hold(R,T,hot,mx,dt){if(!IHOLD.on)return 0;
  if(R.mode==="mv"||R.mode==="fall"||R.mode==="deploy"||R.fix){R.fgt=null;R.fgl=0;return 0;}
  if(hot&&T){R.fgt=G.t;R.fgl=1;return 1;}
  if(!R.fgl)return 0;const since=G.t-R.fgt;
  if(mx!=null){// it has somewhere to go: first bring the emblem to the men
    let x=0,y=0,n=0;for(const m of R.m)if(!(m.in>0)&&!m.nw){x+=m.x;y+=m.y;n++;}
    if(n&&since<4){x/=n;y/=n;const dx=x-R.x,dy=y-R.y,q=Math.hypot(dx,dy);if(q>4){const st=Math.min(q,IHOLD.pull*dt),nx=R.x+dx/q*st,ny=R.y+dy/q*st;if(!(TMOVE&&blk(nx,ny))){R.x=nx;R.y=ny;R.gp=null;R.tr=null;return 2;}}}
    R.fgl=0;R.pm=null;return 0;}
  if(since<IHOLD.wait)return 1;R.fgl=0;R.pm=null;return 0;}
// where this man fights from
function ih_at(R,m,u,T,gx,gy,i,n){const w=u.w[0];if(!T)return{x:m.x,y:m.y};if(m.hq_&&G.t<m.hn)return m.hq_;m.hn=G.t+.4+(i%5)*.04;
  let e=null,bd=1e9;if(T.t==="r"){for(const o of T.o.m){if(o.dead)continue;const d=Math.hypot(o.x-m.x,o.y-m.y);if(d<bd){bd=d;e=o;}}}else{e=T.o;bd=Math.hypot(e.x-m.x,e.y-m.y)-(T.t==="b"?BL[e.k].r:0);}
  if(!e)return m.hq_={x:m.x,y:m.y};
  const far=Math.hypot(m.x-R.x,m.y-R.y),see=T.t!=="r"||los(m.x,m.y,e.x,e.y,FCLOSE*1.3),run=m.hq_&&Math.hypot(m.hq_.x-m.x,m.hq_.y-m.y)>1.6;
  // he can hit from here: stay (one who is on his way goes on until he is well inside his range)
  if(see&&bd<w.rg*(run?.86:.98)&&far<IHOLD.leash+14){let c=0;for(const o of R.m)if(o!==m&&o.c==="inf"&&Math.hypot(o.x-m.x,o.y-m.y)<1.5&&R.m.indexOf(o)<i)c=1;if(!c)return m.hq_={x:m.x,y:m.y};}
  // no: forward from where he is, not from his place in the formation
  const near=far<IHOLD.leash,p=near?fightAt(R,m,u,T,m.x,m.y,i,n):fightAt(R,m,u,T,gx,gy,i,n);return m.hq_=p;}
