"use strict";
// ---------- Short forms for the mission scripts (missiondata2.js and on) ----------
Object.assign(MI.h,{
 // many at once: [[kind, x, y, options], ...]
 blds(s,L){for(const[k,x,y]of L)MI.h.put(s,k,x,y);},
 regs(s,L,o={}){return L.map(([k,x,y,q])=>MI.h.reg(s,k,x,y,{...o,...q})).filter(Boolean);},
 own(s,...L){for(const n of L){const c=MI.h.city(n);if(c)c.o=s;else console.warn("no town",n);}},
 // the camp round a headquarters
 base(s,L=["inf","mech","supply","ammo","oil"]){const c=MI.h.corps(s);if(!c)return;const f=fw(s),U=c.y<170?1:c.y>H-170?-1:0,X=clamp(c.x,90,W-90);for(const k of L){const[a,b]=({inf:[-18,-105],mech:[-12,108],abn:[-95,60],arm:[70,108],supply:[-60,58],ammo:[-60,-56],oil:[-66,0],artb:[40,-110],engb:[-100,-90],air:[-10,170]})[k]||[60,60];MI.h.put(s,k,clamp(X+f*a,30,W-30),clamp(c.y+(U&&b*U<0?-b*1.25:b),30,H-30));}},
 // the headquarters stand somewhere else than the map has them (the towns stay where they are)
 move(s,x,y){const c=MI.h.corps(s);if(!c)return;G.blds=G.blds.filter(b=>!(b.s===s&&Math.hypot(b.x-c.x,b.y-c.y)<75));G.regs=G.regs.filter(R=>R.s!==s);const n=MI.h.put(s,"corps",x,y);if(s==="p")G.hq0={x:n.x,y:n.y};const f=x<W/2?1:-1;for(const[k,a,b]of[["bunker",52,4],["aabat",30,34]])MI.h.put(s,k,n.x+f*a,n.y+b);addR(s,"#supply",n.x+f*30,n.y+12,0);},
 // once, when it has come about; at a time
 once(k,c,f){const S=G.mis.d;if(c&&!S[k]){S[k]=G.t||.01;f();return true;}return false;},
 since:k=>G.mis.d[k]?G.t-G.mis.d[k]:-1,
 mine:n=>{const c=MI.h.city(n);return!!c&&!!c.o&&c.o[0]==="p";},
 theirs:n=>{const c=MI.h.city(n);return!!c&&!!c.o&&c.o[0]==="e";},
 // a shower of shells round a place, for so many seconds
 rain(s,x,y,r,n,T,d=45){const S=G.mis.d;(S.rn=S.rn||[]).push([s,x,y,r,n,G.t,T,d,0]);},
 near:(s,x,y,r)=>G.regs.filter(R=>R.s[0]===s&&R.m.length&&!isT(R)&&!(R.fly>0)&&!R.rout&&Math.hypot(R.x-x,R.y-y)<r),
 alive:L=>(L||[]).filter(i=>G.regs.some(R=>R.id===i&&R.m.length)).length,
 left:(f)=>G.blds.filter(b=>b.hp>0&&f(b)).length});
// goals that come again and again. o: pv place of the pin on the briefing map, main 1 unless told otherwise
const MG={
 take:(names,n,o={})=>({n,main:1,at:h=>names.map(h.city).find(c=>!h.mine(c.n))||null,f:h=>names.every(h.mine)?1:0,tx:names.length>1?h=>names.filter(h.mine).length+" of "+names.length+" taken":null,...o}),
 corps:(n,o={})=>({n,main:1,up:50,at:h=>h.corps("e")||h.corps("e2"),f:h=>["e","e2","e3"].some(s=>G.S[s]&&h.hq(s))?0:1,tx:h=>{const k=["e","e2","e3"].filter(s=>G.S[s]&&h.hq(s)).length;return G.S.e2?k+" left":"";},...o}),
 // keep a town until T seconds (or until done(h)); lost for longer than g seconds loses it. The town has to be in the mission's watch list
 keep:(name,T,n,o={})=>{const g=o.g||60;return{n,main:1,at:h=>h.city(name),f:h=>(G.mis.d.lost[name]||0)>=g?-1:(o.done?o.done(h):G.t>=T)?1:0,tx:h=>G.mis.d.lost[name]>0?name+" is lost! Retake it within "+Math.ceil(g-G.mis.d.lost[name])+" s":T?h.clock(T-G.t)+" left":"",...o};},
 by:(T,n,f,o={})=>({n,main:0,f:h=>f(h)?G.t<=T?1:-1:G.t>T?-1:0,tx:h=>h.clock(T-G.t)+" left",...o})};
// one shot of the briefing: it starts at a distance and comes closer while it turns. x, y, distance, degrees down, degrees round, turn
const MV=(x,y,d,p,a,t=45,z=.72)=>[[x,y,d,p,a],[x,y,d*z,Math.max(6,p*z),a+t]],MV2=(x,y,d,p,a,X,Y,D,P,A)=>[[x,y,d,p,a],[X,Y,D,P,A]];
// what goes on during the briefing: your regiments move up, shells fall round a place
const MSHOW=(o={})=>(h,t)=>{const S=MI.cine;if(!S.g){S.g=1;for(const[s,dx,dy,f]of o.go||[])for(const R of G.regs)if(R.s===s&&!isT(R)&&(!f||f(R)))order(R,clamp(R.x+dx,10,W-10),clamp(R.y+dy,10,H-10),"mv");if(o.f)o.f(h);}if(o.sh&&!((S.b=(S.b??o.sh[7]??2)-.05)>0)){S.b=R2(.3,1.1)*(o.sh[6]||1);const[s,x,y,rx,ry,d=14]=o.sh;h.shell(s,x+R2(-rx,rx),y+R2(-ry,ry),d);}};
// what every step does for the short forms: how long a watched town has been lost, showers of shells
{const s0=MI.step;MI.step=function(dt){const S=G.mis,m=MI.m;if(m&&S&&!G.over){const d=S.d;if(G.auto&&m.auto&&!((d.au=(d.au||0)-dt)>0)){d.au=6;m.auto(MI.h);}/* how the computer plays your side in tests */if(m.watch){d.lost=d.lost||{};for(const n of m.watch)d.lost[n]=MI.h.theirs(n)?(d.lost[n]||0)+dt:0;}
  if(d.rn&&d.rn.length){for(const q of d.rn){q[8]-=dt;while(q[8]<=0&&G.t-q[5]<q[6]){q[8]+=q[6]/q[4];const a=R2(0,6.283),r=Math.sqrt(Math.random())*q[3];MI.h.shell(q[0],q[1]+Math.cos(a)*r,q[2]+Math.sin(a)*r,q[7],12);}}d.rn=d.rn.filter(q=>G.t-q[5]<q[6]);}}
  return s0.call(MI,dt);};
 const t0=MI.start;MI.start=function(g,o){if(MI.cur&&MI.cur.watch&&g){/* so that a goal can ask before the first step */}t0.call(MI,g,o);if(G.mis&&!G.mis.d.lost)G.mis.d.lost={};};}
// ---- the two campaigns: the order of their missions. Italy's battles are part of the Axis campaign
const CAMP={al:{n:"Allied campaign",t:"From the desert to the last island. Britain, the United States and the Soviet Union.",m:["alamein","midway","guadal","stal","kursk","sicily","rome","dday","breakout","market","leyte","bulge","berlin","iwo","okinawa"]},
 ax:{n:"Axis campaign",t:"Germany, Italy and Japan. After El Alamein history takes another road: these are the battles as they might have gone.",m:["crete","denmark","sirte","xalam","folgore","suez","xstal","australia","nikol","kasser","xkursk","xgela","korsun","xnorm","sealion","india","moscow","xmidway","hawaii"]}};
MI.side="al";
{const p0=MI.page;MI.page=function(id){if(id)return p0.call(MI,id);const P=$("panel"),WN=MI.won(),DN={easy:"Easy",normal:"Normal",hard:"Hard"},C=CAMP[MI.side],L=C.m.map(k=>MISSIONS.find(m=>m.id===k)).filter(Boolean),done=k=>CAMP[k].m.filter(i=>WN[i]&&Object.keys(WN[i]).length).length,all=k=>CAMP[k].m.filter(i=>MISSIONS.some(m=>m.id===i)).length;P.hidden=false;
  P.innerHTML="<h2>Campaign</h2><div class='pk s2' id='mcs'>"+Object.keys(CAMP).filter(all).map(k=>"<button data-v='"+k+"' class='"+(k===MI.side?"on":"")+"'>"+CAMP[k].n+"<small>"+done(k)+" of "+all(k)+" won</small></button>").join("")+"</div><p>"+C.t+" Troops don't carry over, so you can play the missions in any order.</p><div class='mil'>"+L.map((m,i)=>{const w=WN[m.id]||{};return"<button data-m='"+m.id+"'><b>"+(i+1)+". "+m.n+"</b><span>"+NAT[(m.o||m.sea.p).n].n+", "+m.d+"</span><p>"+m.s+"</p><em>"+Object.keys(DN).map(k=>"<i class='"+(w[k]?w[k]>1?"on all":"on":"")+"'>"+DN[k]+(w[k]>1?" ★":w[k]?" ✓":"")+"</i>").join("")+"</em></button>";}).join("")+"</div><div class='acts'><button class='big' id='cl'>Back</button></div>";
  $("mcs").onclick=e=>{const b=e.target.closest("button");if(b){MI.side=b.dataset.v;MI.page();}};P.querySelector(".mil").onclick=e=>{const b=e.target.closest("button");if(b)MI.page(b.dataset.m);};$("cl").onclick=()=>P.hidden=true;P.scrollTop=0;};}
