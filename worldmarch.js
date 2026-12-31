"use strict";
// ---------- World War: long marches ----------
// An army or ship can be sent to a place more than a turn away (a.go = where to). It takes one step at once and one more at the start of every turn until it is there.
// The way is worked out anew every turn, over what its side can cross at that moment. It never starts a battle by itself: if the enemy stands in the way it waits.
// Returns the stops, one for each turn, or null
function wRoute(a,to){if(a.r===to||WS.own[to]==="neutral")return null;const V=WS.fog?wVis(wT(a.n)):null,q0={...a,mv:0},C=new Map([[a.r,[0,null]]]),Q=[[0,a.r]],ship=!!WSHP[a.k];let g=0;if(ship!==wSea(to))return null;
  while(Q.length&&g++<400){let bi=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[bi][0])bi=i;const[c,r]=Q.splice(bi,1)[0];if(r===to){const P=[];let k=to;while(k!==a.r){P.unshift(k);k=C.get(k)[1];}return P;}if(c>C.get(r)[0]+.001||c>40)continue;
    q0.r=r;for(const[k,o]of wReach(q0)){if(o.hos&&k!==to&&(!V||V[k]))continue;// an enemy at the goal itself: go on, and wait beside it
      // rather over friendly ground, and not a night at sea if land will do
      const w=1+(!wSea(k)&&NAT[WS.own[k]]&&wFoe(WS.own[k],a.n)&&k!==to?.6:0)+(!ship&&wSea(k)?.15:0),n=c+w,e=C.get(k);if(!e||n<e[0]-.001){C.set(k,[n,r]);Q.push([n,k]);}}}
  return null;}
// everything of nation n that is on its way takes its next step. Returns what could not
function wMarch(n){const G=new Map(),held=[];for(const a of WS.ar){if(a.n!==n||a.go==null||a.mv)continue;if(a.r===a.go){delete a.go;delete a.hd;continue;}const P=wRoute(a,a.go);if(!P){a.hd=1;held.push(a);continue;}delete a.hd;const k=a.r+">"+P[0]+(WSHP[a.k]?"s":"");if(!G.has(k))G.set(k,[P[0],[]]);G.get(k)[1].push(a);}
  // ships first, so that the armies aboard go along
  for(const[k,[r,L]]of[...G].sort((a,b)=>b[0].endsWith("s")-a[0].endsWith("s"))){const M=L.filter(a=>!a.mv&&WS.ar.includes(a));if(!M.length)continue;if(!wSea(r)&&wAt(r,b=>wFoe(b.n,n)).length||wSea(r)&&wShips(r,b=>wFoe(b.n,n)).length||wSea(r)&&!WSHP[M[0].k]&&wFree(r,n)<M.length){for(const a of M){a.hd=1;held.push(a);}continue;}
    wEnter(M,r);if(!wSea(r)&&wFoe(WS.own[r],n))wTake(r,n);for(const a of M)if(a.r===a.go){delete a.go;delete a.hd;}if(WS.over)break;}
  return held;}
