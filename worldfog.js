"use strict";
// ---------- World War: fog of war ----------
// Allies share what they see. A side sees everything in its own territories and where its pieces stand. Next to them it sees that enemy forces are there, not how many or of
// what kind. Armies with air support and carriers look into the regions around them and see it all. Farther away: nothing but who owns the land.
// The computer plays by the same rules: it plans with what it knows, what it remembers and a guess for the rest (wBlind).
const wVis=t=>{const V=new Uint8Array(WD.R.length),up=(i,v)=>{if(V[i]<v)V[i]=v;};for(let i=0;i<V.length;i++)if(NAT[WS.own[i]]&&wT(WS.own[i])===t){V[i]=2;for(const q of wNav()?WD.R[i].a:wAdj(i))up(q,1);}
  for(const a of WS.ar)if(wT(a.n)===t){V[a.r]=2;const s=a.air||a.k==="cv"?2:1;for(const q of wNav()?WD.R[a.r].a:wAdj(a.r)){up(q,s);if(WSHP[a.k]&&wSea(q))for(const z of WD.R[q].a)if(wSea(z))up(z,1);}}return V;};
// is the kind of this enemy piece known? Seen now, or met in battle and not moved since
const wKnows=(a,t,V)=>!WS.fog||wT(a.n)===t||V[a.r]===2||V[a.r]===1&&!!(WS.kn&&WS.kn[t]&&WS.kn[t][a.id]===a.r);
const wMet=L=>{if(!WS.fog)return;WS.kn=WS.kn||{Axis:{},Allies:{}};for(const a of L)if(WS.ar.includes(a)){const k=wT(a.n)==="Axis"?"Allies":"Axis";WS.kn[k][a.id]=a.r;}};
const wOddTxt=p=>p>.85?"Very likely":p>.65?"Likely":p>.42?"About even":p>.2?"Risky":"Very risky";
// what a side thinks is standing where it can't count: the last that was seen there, else a common garrison
let wGid=-1;
function wGhosts(t,V){const M=(WS.mem=WS.mem||{})[t]=(WS.mem||{})[t]||null,first=!M,m=first?(WS.mem[t]={}):M,H=new Map();for(const a of WS.ar)if(wT(a.n)!==t){if(!H.has(a.r))H.set(a.r,[]);H.get(a.r).push(a);}
  // everybody knows how the war began
  for(let r=0;r<V.length;r++){const L=H.get(r)||[];if(V[r]===2||first){if(L.length)m[r]=[WS.turn,L.map(a=>[a.n,a.k,a.air])];else delete m[r];}else if(V[r]===1&&!L.length)delete m[r];}
  const see=[],G=[],put=(r,Q)=>{for(const[n,k,air]of Q)G.push({id:wGid--,n,r,k,air:air?1:0,mv:0,ghost:1});};
  for(let r=0;r<V.length;r++){const L=H.get(r)||[],known=L.filter(a=>wKnows(a,t,V));see.push(...known);if(V[r]===2)continue;const rest=L.filter(a=>!known.includes(a)),q=m[r];
    if(V[r]===1){if(!rest.length)continue;const n=rest[0].n;if(q&&WS.turn-q[0]<=4&&!known.length){put(r,q[1].map(z=>NAT[z[0]]&&wT(z[0])!==t?z:[n,z[1],z[2]]));continue;}
      put(r,wSea(r)?[[n,"dd",0],[n,"ca",0]]:WORD.some(k=>WCAP[k]===r)?[[n,"def",0],[n,"inf",0],[n,"mech",0],[n,"inf",0]]:known.length?[[n,"inf",0]]:[[n,"inf",0],[n,"mech",0]]);}
    else if(q){if(WS.turn-q[0]>6||!wSea(r)&&!(NAT[WS.own[r]]&&wT(WS.own[r])!==t))delete m[r];else put(r,q[1]);}}
  return{see,G};}
// let the planner of nation n work with that picture instead of the truth, then put the truth back
function wBlind(n,f){if(!WS.fog)return f(n);const t=wT(n),V=wVis(t),{see,G}=wGhosts(t,V),foes=WS.ar.filter(a=>wT(a.n)!==t);WS.ar=[...WS.ar.filter(a=>wT(a.n)===t),...see,...G];let B=null;try{B=f(n);}finally{WS.ar=[...WS.ar.filter(a=>wT(a.n)===t),...foes];}
  if(B){const A=B.A.filter(a=>WS.ar.includes(a)),D=wDef(B.r,n);return A.length&&D.length?{A,D,r:B.r,p:wOdds(A,D,B.r)}:null;}return null;}
{const a0=wAI;wAI=n=>wBlind(n,a0);const r0=wResult;wResult=(A,D,r,win)=>{const L=[...A,...D],q=r0(A,D,r,win);wMet(L);return q;};}
