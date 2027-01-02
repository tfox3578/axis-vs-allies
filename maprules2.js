// Special rules of the maps2 battlefields (mapdata2.js). No drawing in here, so it runs without a screen. Loaded after mapdata2.js.
// A map names its rule in MAPS[id].rule. m2_start(g,o) is called once from newGame, m2_step(dt) after every step. State is plain data in G.m2.
// Regiments with R.m2h are led by the rule and left alone by the usual computer general (aiArmy).
const M2R={
 rhine:{boats:[12,15,17,19], // assault boats of the attacker at 1v1 .. 4v4. A boat that is lost is gone for good
  row:5.2,        // speed of a boat, map metres a second
  shot:.11,       // chance that a boat is shot to pieces on the far bank while a bunker or gun of the defence within 170 m still lives
  clock:840,      // seconds the attacker has to get a bridge working
  clock2:330,     // and after his last bridge has been destroyed
  pont:[80,520],  // pontoon bridge: seconds of work for one engineer regiment, strength
  wreck:[125,1500], // the wrecked bridge repaired: slower, tougher
  eng:140,        // the corps sends engineers again after this many seconds when fewer than two are left
  smoke:90,       // seconds between smoke screens for a boat
  mass:["inf","inf","lt","art"],cash:400, // what the attacker has massed for the crossing besides his army: regiments, money
  res:["lt","inf"]}, // the defender's reserve behind the town
 big:{cd:11,d:85,r:6.5,rg:[150,820]}, // the heavy guns of a fortress (works tagged "big"): seconds between shells, damage, burst, nearest and farthest target
 mines:{n:15,r:4.2,inf:150,veh:120,see:32,lift:1.6}, // minefields: mines in one, reach, damage to men and to vehicles, how near engineers find them, seconds to lift one
 drop:{n:10,cd:14,r:58,k:"abn",air:3, // Crete: regiments the invader may drop in one battle, seconds between two aircraft, size of a zone, kind, most aircraft on the way at once
  z:[["Tavronitis valley",.285,.575],["Maleme",.5,.605],["Prison Valley",.715,.575]]},
 maleme:{t:150,max:2,k:"abn"}, // Crete: seconds between the regiments flown in to whoever holds the airfield, most alive at once, kind
 iwo:{res:["inf","inf","mort","at"],cash:150}, // Iwo Jima: the garrison dug in under the plateau, and its extra money
 shuri:{res:["inf","inf","mort","at"],cash:200}, // Okinawa: the army that waits on the Shuri line, and its extra money
 mud:{sp:.6},       // Kharkov: speed of anything on wheels or tracks off the roads
 dday:{exit:70,      // strength of the block in an exit of the bluffs
  clear:[3.5,14], // what a regiment of infantry, of engineers, takes off it a second while it stands at the block
  reblock:0,      // the exits stay open (0); else the seconds defenders need at an open exit to block it
  bat:[12,48,950], // the cliff battery: seconds between shells on the other beaches, damage, range
  harbT:90,       // seconds after a beach is clear until the artificial harbour is in place
  harb:[60,560],  // money a minute it brings, strength of its pier head
  hold:[3,215,960,330], // the defender's computer: regiments it sends to the beaches at first, seconds after the enemy HQ is ashore (or of the battle) until it sends all, how deep the rest waits
  res:["lt","lt","inf"],resT:320}, // the panzer reserve, and when it is released to the defender (seconds)
};
const M2_RULES={};
function m2_start(g,o){for(const r of(g.m2&&g.m2.rule||"").split(" "))if(M2_RULES[r]&&M2_RULES[r].start)M2_RULES[r].start(g,o);}
function m2_step(dt){for(const r of(G.m2.rule||"").split(" ")){if(G.over)return;if(M2_RULES[r]&&M2_RULES[r].step)M2_RULES[r].step(dt);}}
{const s0=step;step=function(dt){s0(dt);if(G&&G.m2&&G.m2.rule&&!G.over)m2_step(dt);};}
{const a0=aiArmy;aiArmy=function(s,army,c){return a0(s,G.m2&&G.m2.rule?army.filter(R=>!R.m2h):army,c);};}
const m2_sides=t=>SS().filter(s=>tm(s)===t),m2_cpu=s=>s!=="p"||G.auto;
function m2_over(defWins,why){const S=G.m2;if(G.over)return;S.end=why;G.over=(S.def==="p")===defWins?"win":"loss";ev("over",{});}
// hints at the start, one after another
function m2_hints(L){const S=G.m2;S.hint=S.hint||{i:0,t:2};if(S.hint.i>=L.length||G.t<S.hint.t)return;msg(L[S.hint.i++]);S.hint.t=G.t+7;}

// ---------- the Rhine ----------
// which bank: +1 or -1, from the nearest point of the river
function m2_bank(x,y){const L=G.M.rv[0].p;let bd=1e9,bi=1;for(let i=1;i<L.length-1;i+=2){const d=(L[i][0]-x)*(L[i][0]-x)+(L[i][1]-y)*(L[i][1]-y);if(d<bd){bd=d;bi=i;}}const a=L[bi-1],c=L[bi+1];return(c[0]-a[0])*(y-L[bi][1])-(c[1]-a[1])*(x-L[bi][0])>0?1:-1;}
const m2_rhPlace=(R,x,y,a)=>{R.x=x;R.y=y;R.tx=R.ty=null;R.pt=[];R.at=null;if(R.mode!=="idle")R.mode="idle";R.m.forEach((m,i)=>{m.x=x+Math.cos(a)*(1.6-(i/3|0)*1.5)-Math.sin(a)*((i%3)-1)*1.1;m.y=y+Math.sin(a)*(1.6-(i/3|0)*1.5)+Math.cos(a)*((i%3)-1)*1.1;m.a=m.ta=a;});};
M2_RULES.rhine={
 start(g,o){const P=M2R.rhine,def=g.m2.def==="p"?"p":"e",att=def==="p"?"e":"p";g.m2.def=def;const hq=g.blds.find(b=>b.k==="corps"&&tm(b.s)===att),hd=g.blds.find(b=>b.k==="corps"&&tm(b.s)===def),L=g.M.rv[0].p;
  const S=g.m2.rh={att,def,boats:P.boats[g.size-1],lost:0,sites:[],fer:[],br:[],clock:P.clock,smk:0,engT:P.eng,side:0,over0:0};S.side=m2_bank(hq.x,hq.y);
  for(const c of g.M.cx){if(!c.m2)continue;const ex=Math.cos(c.a)*(c.l/2+5),ey=Math.sin(c.a)*(c.l/2+5),e1=[c.x-ex,c.y-ey],e2=[c.x+ex,c.y+ey],w=m2_bank(e1[0],e1[1])===S.side?[e1,e2]:[e2,e1];S.br.push({k:c.m2,x:c.x,y:c.y,a:c.a,l:c.l,w:c.w,ax:w[0][0],ay:w[0][1],dx:w[1][0],dy:w[1][1],pr:0,hp:0,open:0,n:c.n||(c.m2==="wreck"?"The railway bridge":"The pontoon bridge")});}
  // boat landings: on straight water between the bridge sites
  let last=-1e9,run=0;for(let i=6;i<L.length-6;i++){run+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);const p=L[i];if(run-last<170||p[1]<70||p[1]>H-70||p[0]<70||p[0]>W-70||g.M.cx.some(c=>Math.hypot(c.x-p[0],c.y-p[1])<95))continue;
    const a=L[i-3],c=L[i+3],tx=c[0]-a[0],ty=c[1]-a[1],l=Math.hypot(tx,ty)||1,o=p[2]/2+9,q1=[p[0]+ty/l*o,p[1]-tx/l*o],q2=[p[0]-ty/l*o,p[1]+tx/l*o],w=m2_bank(q1[0],q1[1])===S.side?[q1,q2]:[q2,q1];
    if(blk(w[0][0],w[0][1])||blk(w[1][0],w[1][1]))continue;last=run;S.sites.push({ax:w[0][0],ay:w[0][1],dx:w[1][0],dy:w[1][1]});}
  // the attacker's engineers, the defender's reserve
  for(const s of m2_sides(att)){const c=g.blds.find(b=>b.k==="corps"&&b.s===s);if(c){for(let i=0;i<2;i++)addR(s,"eng",c.x+fw(s)*46,c.y+(i?26:-26),0);P.mass.forEach((k,i)=>{if(RG[nat(s)][k])addR(s,k,c.x+fw(s)*(70+(i>>1)*22),c.y+(i%2?1:-1)*(40+i*8),0);});g.S[s].money+=P.cash;}}
  {const s=m2_sides(def)[0],t=g.cities.slice().sort((a,b)=>Math.hypot(a.x-W/2,a.y-H/2)-Math.hypot(b.x-W/2,b.y-H/2)).find(c=>m2_bank(c.x,c.y)!==S.side)||hd,dx=hd.x-t.x,dy=hd.y-t.y,l=Math.hypot(dx,dy)||1;
   P.res.forEach((k,i)=>{if(RG[nat(s)][k])addR(s,k,t.x+dx/l*(95+i*4)-dy/l*(i-1)*34,t.y+dy/l*(95+i*4)+dx/l*(i-1)*34,0);});}},
 freeBoats(S){return S.boats-S.fer.filter(f=>!f.done).length;},
 step(dt){const S=G.m2.rh,P=M2R.rhine,att=S.att,def=S.def,me=this,far=(x,y)=>m2_bank(x,y)!==S.side;let open=S.br.some(b=>b.open);
  // ---- the boats
  for(const f of S.fer){f.t+=dt;if(f.st==="go"){const R=G.regs.find(q=>q.id===f.id);if(!R||!R.m.length){f.done=1;S.boats--;S.lost++;if(att==="p")msg("An assault boat is lost with everyone in it. "+S.boats+" boats left");continue;}
      const u=Math.min(1,f.t/f.T),s=S.sites[f.s];f.x=s.ax+(s.dx-s.ax)*u;f.y=s.ay+(s.dy-s.ay)*u;R.boat=G.t+.5;m2_rhPlace(R,f.x,f.y,f.a);
      if(u>=1){const p=openSpot(s.dx+Math.cos(f.a)*9,s.dy+Math.sin(f.a)*9,3);m2_rhPlace(R,p.x,p.y,f.a);R.boat=0;R.m2s=null;f.st="back";f.t=0;
        if(G.blds.some(b=>tm(b.s)===def&&BL[b.k].def&&b.hp>0&&Math.hypot(b.x-s.dx,b.y-s.dy)<170)&&Math.random()<P.shot*(f.smk?.35:1)){f.done=1;S.boats--;S.lost++;ev("boom",{x:s.dx,y:s.dy,r:4,pl:1});if(att==="p")msg("An assault boat is shot to pieces on the far bank. "+S.boats+" boats left",{x:s.dx,y:s.dy});}
        else if(def==="p"&&!(G.t-(S.wn||-99)<40)){S.wn=G.t;msg("The enemy is across the river in boats",{x:s.dx,y:s.dy});}}}
    else{const s=S.sites[f.s],u=Math.min(1,f.t/f.T);f.x=s.dx+(s.ax-s.dx)*u;f.y=s.dy+(s.ay-s.dy)*u;if(u>=1)f.done=1;}}
  if(S.fer.some(f=>f.done))S.fer=S.fer.filter(f=>!f.done);
  S.q=(S.q||0)-dt;const tick=S.q<=0;if(tick)S.q=.5;
  if(tick){ // infantry that has stopped at a landing goes aboard
    for(const R of G.regs){if(tm(R.s)!==att||R.boat>G.t||R.rout||R.tx!=null||R.fly>0||!R.m.length||isT(R)||R.m.some(m=>m.c!=="inf"))continue;if(me.freeBoats(S)<1)break;
      for(let i=0;i<S.sites.length;i++){const s=S.sites[i];if(Math.hypot(R.x-s.ax,R.y-s.ay)>15||S.fer.some(f=>f.s===i&&f.st==="go"&&f.t<3.5))continue;const a=Math.atan2(s.dy-s.ay,s.dx-s.ax),f={id:R.id,s:i,st:"go",t:0,T:Math.hypot(s.dx-s.ax,s.dy-s.ay)/P.row,a,x:s.ax,y:s.ay,smk:0};
        if(S.smk-P.smoke+22>G.t&&S.smS===i)f.smk=1;if(S.smk<=G.t){S.smk=G.t+P.smoke;S.smS=i;f.smk=1;ev("smoke",{x:(s.ax+s.dx*2)/3,y:(s.ay+s.dy*2)/3,r:30});for(const E of G.regs)if(tm(E.s)===def&&Math.hypot(E.x-s.dx,E.y-s.dy)<110)(E.bf=E.bf||[]).push({t:G.t+f.T+6,rt:.5});}
        S.fer.push(f);R.boat=G.t+.5;break;}}
    // ---- the bridges: engineers that have stopped at either end work on it
    for(const b of S.br){if(b.open){for(const R of G.regs)if(tm(R.s)===def&&!isT(R)&&!R.rout&&R.m.length&&!(R.fly>0)){const e=Math.min(Math.hypot(R.x-b.ax,R.y-b.ay),Math.hypot(R.x-b.dx,R.y-b.dy));if(e<17&&!G.regs.some(q=>tm(q.s)===att&&!isT(q)&&Math.hypot(q.x-R.x,q.y-R.y)<45))b.hp-=4*.5;}
        if(b.hp<=0){b.open=0;b.pr=0;const c=G.M.cx.find(c=>c.x===b.x&&c.y===b.y);if(c)c.open=0;gridBuild(G);for(const R of G.regs)if(!(R.fly>0)&&blk(R.x,R.y)){const p=openSpot(R.x,R.y,3);m2_rhPlace(R,p.x,p.y,R.a||0);}
          ev("m2br",{x:b.x,y:b.y,open:0});ev("boom",{x:b.x,y:b.y,r:9,pl:1});msg(b.n+" is destroyed",b);if(!S.br.some(q=>q.open))S.clock=Math.max(S.clock,P.clock2);}
        continue;}
      let n=0;for(const R of G.regs)if(tm(R.s)===att&&R.k==="eng"&&!R.rout&&R.tx==null&&R.m.length&&!(R.boat>G.t)&&Math.min(Math.hypot(R.x-b.ax,R.y-b.ay),Math.hypot(R.x-b.dx,R.y-b.dy))<20){n+=R.m.length/7;R.last=G.t;}
      if(n>0){const K=b.k==="wreck"?P.wreck:P.pont;if(!b.pr&&def==="p")msg("Enemy engineers are at work on "+b.n.replace(/^The/,"the"),b);b.pr+=.5*Math.pow(n,.7)/K[0];
        if(b.pr>=1){b.pr=1;b.open=1;b.hp=b.mx=K[1];const c=G.M.cx.find(c=>c.x===b.x&&c.y===b.y);if(c)c.open=1;gridBuild(G);ev("m2br",{x:b.x,y:b.y,open:1});msg(b.n+(att==="p"?" is open. Tanks can cross":" is open: enemy tanks can cross"),b);}}}
    open=S.br.some(b=>b.open);
    // ---- the engineers of the corps reserve
    S.engT-=.5;if(!open&&S.engT<=0){S.engT=P.eng;for(const s of m2_sides(att)){const c=G.blds.find(b=>b.k==="corps"&&b.s===s);if(c&&G.regs.filter(R=>R.s===s&&R.k==="eng").length<2){addR(s,"eng",c.x+fw(s)*46,c.y+R2(-20,20),0);if(s==="p")msg("Engineers have come up from the corps reserve");}}}
    // ---- how it ends
    if(G.t>45&&!open&&S.boats<=0&&!G.regs.some(R=>tm(R.s)===att&&!isT(R)&&R.m.length&&!(R.fly>0)&&far(R.x,R.y)))return m2_over(true,"boats");}
  // shells of the defence that come down on a bridge
  for(const q of G.shells)if(!q.m2c&&q.t<=.12&&tm(q.s)===def)for(const b of S.br)if(b.open){const vx=b.dx-b.ax,vy=b.dy-b.ay,u=Math.max(0,Math.min(1,((q.x-b.ax)*vx+(q.y-b.ay)*vy)/(vx*vx+vy*vy)));if(Math.hypot(b.ax+vx*u-q.x,b.ay+vy*u-q.y)<(q.r||5)+b.w/2){q.m2c=1;b.hp-=(q.d||30)*.3;}}
  if(!open){S.clock-=dt;if(S.clock<=0)return m2_over(true,"clock");}
  if(att==="p"&&!G.auto)m2_hints(["Every bridge over the Rhine is down. Stop infantry at a boat landing on your bank and they are rowed across. You have "+S.boats+" boats","Stop engineers at a bridge site: a pontoon bridge is quick, the wrecked railway bridge takes longer but stands more","No bridge by "+Math.round(P.clock/60)+" minutes and the attack is called off. Lose every boat with nobody across and it is over at once"]);
  else if(def==="p")m2_hints(["Hold the dike. The enemy has "+S.boats+" assault boats and no bridge: sink the boats and throw back whoever lands","His engineers will try to build pontoon bridges or repair the railway bridge. Kill them, or destroy a bridge with guns or with men at its end","A tank and infantry reserve waits behind the town. If the enemy has no bridge after "+Math.round(P.clock/60)+" minutes, you have won"]);
  // ---- the computer
  if(tick){S.ai=S.ai||{b:-1,t:0,w:0};const A=S.ai;
    for(const s of m2_sides(att)){if(!m2_cpu(s))continue;const mine=G.regs.filter(R=>R.s===s&&!isT(R)&&R.m.length&&!(R.fly>0)&&!R.fake);if(open){for(const R of mine)R.m2h=0;continue;}
      if(A.b<0||G.t>A.t){A.b=Math.floor(Math.random()*S.br.length);A.t=G.t+330;}const b=S.br[A.b],site=S.sites.map((q,i)=>[Math.hypot(q.ax-b.ax,q.ay-b.ay),i]).sort((x,y)=>x[0]-y[0])[0],si=site?site[1]:-1,st=S.sites[si];
      const over=mine.filter(R=>far(R.x,R.y)&&!(R.boat>G.t)),foe=G.regs.filter(R=>tm(R.s)===def&&!isT(R)&&R.m.length&&!(R.fly>0)&&sees(s,R.x,R.y));let going=mine.filter(R=>R.m2s!=null&&!far(R.x,R.y)).length;
      const wave=[];
      for(const R of mine){R.m2h=1;if(R.rout||R.boat>G.t)continue;if(G.t<(R.m2t||0)){if(R.m2s==null&&!far(R.x,R.y)&&R.k!=="eng"&&R.m.every(m=>m.c==="inf")&&st&&Math.hypot(R.x-(st.ax-(st.dx-st.ax)*.55),R.y-(st.ay-(st.dy-st.ay)*.55))<70)wave.push(R);continue;}R.m2t=G.t+2+Math.random();
        if(far(R.x,R.y)){ // across: clear what shoots at the crossing, then hold the far end of the bridge
          let T=null,bd=170;for(const q of G.blds)if(tm(q.s)===def&&BL[q.k].def&&q.hp>0){const d=Math.hypot(q.x-R.x,q.y-R.y);if(d<bd){bd=d;T=q;}}for(const q of foe){const d=Math.hypot(q.x-R.x,q.y-R.y)*.8;if(d<bd){bd=d;T=q;}}
          if(R.k==="eng"){if(Math.hypot(R.x-b.dx,R.y-b.dy)>12&&(R.tx==null||Math.hypot(R.tx-b.dx,R.ty-b.dy)>8))order(R,b.dx,b.dy,"mv");}
          else if(T){if(R.tx==null||Math.hypot(R.tx-T.x,R.ty-T.y)>25)order(R,T.x,T.y,"atk");}else if(Math.hypot(R.x-b.dx,R.y-b.dy)>60&&R.tx==null)order(R,b.dx+R2(-25,25),b.dy+R2(-25,25),"atk");continue;}
        if(R.k==="eng"){const ok=over.length>=3||G.t>420,tx=ok?b.ax:b.ax-(b.dx-b.ax)*.9,ty=ok?b.ay:b.ay-(b.dy-b.ay)*.9;if(Math.hypot(R.x-tx,R.y-ty)>10&&(R.tx==null||Math.hypot(R.tx-tx,R.ty-ty)>8))order(R,tx,ty,"mv");continue;}
        if(R.m.every(m=>m.c==="inf")&&st&&S.boats>0){ // the infantry gathers behind the landing and goes over as one wave
          if(R.m2s!=null){const q=S.sites[R.m2s];if(Math.hypot(R.x-q.ax,R.y-q.ay)>9&&(R.tx==null||Math.hypot(R.tx-q.ax,R.ty-q.ay)>6))order(R,q.ax+R2(-3,3),q.ay+R2(-3,3),"mv");continue;}
          const gx=st.ax-(st.dx-st.ax)*.55+((R.id%3)-1)*22,gy=st.ay-(st.dy-st.ay)*.55+((R.id%4)-1.5)*20;if(Math.hypot(R.x-gx,R.y-gy)>34){if(R.tx==null||Math.hypot(R.tx-gx,R.ty-gy)>30)order(R,gx,gy,"mv");}else wave.push(R);continue;}
        // the rest wait out of the way behind their end of the bridge
        const wx=b.ax-(b.dx-b.ax)*(1.1+(R.id%3)*.35),wy=b.ay-(b.dy-b.ay)*(1.1+(R.id%3)*.35)+((R.id%5)-2)*26;if(Math.hypot(R.x-wx,R.y-wy)>70&&R.tx==null)order(R,wx,wy,"mv");}
      if(!going&&st&&(wave.length>=Math.min(4,S.boats)||wave.length>=2&&G.t-(A.gt||0)>150)){for(const R of wave.slice(0,Math.min(6,S.boats)))R.m2s=si;A.gt=G.t;}}
    for(const s of m2_sides(def)){if(!m2_cpu(s))continue;const mine=G.regs.filter(R=>R.s===s&&!isT(R)&&R.m.length&&!(R.fly>0)&&!R.fake);if(open&&!S.t1)S.t1=G.t;if(!open)S.t1=0;if(open&&G.t-S.t1>240){for(const R of mine)R.m2h=0;continue;}
      const posts=[...S.br.map(b=>[b.dx,b.dy,b.ax,b.ay]),...S.sites.map(q=>[q.dx,q.dy,q.ax,q.ay])].map(q=>{const l=Math.hypot(q[0]-q[2],q[1]-q[3])||1;return[q[0]+(q[0]-q[2])/l*46,q[1]+(q[1]-q[3])/l*46];}),inv=G.regs.filter(R=>tm(R.s)===att&&!isT(R)&&R.m.length&&!(R.fly>0)&&far(R.x,R.y)&&!(R.boat>G.t));
      mine.forEach((R,i)=>{R.m2h=1;if(R.rout||G.t<(R.m2t||0))return;R.m2t=G.t+2.5+Math.random();const tank=R.m.some(m=>m.c==="tank");let T=null,bd=tank?700:300;for(const q of inv){const d=Math.hypot(q.x-R.x,q.y-R.y);if(d<bd){bd=d;T=q;}}
        if(T){if(R.tx==null||Math.hypot(R.tx-T.x,R.ty-T.y)>30)order(R,T.x,T.y,"atk");return;}if(tank)return;const p=posts[R.id%posts.length];if(Math.hypot(R.x-p[0],R.y-p[1])>40&&R.tx==null)order(R,p[0]+R2(-14,14),p[1]+R2(-14,14),"mv");});}}}};

// ---------- D-Day ----------
M2_RULES.dday={
 start(g,o){const L=g.ld;if(!L)return;const P=M2R.dday,S=g.m2.dd={bat:0,harb:null,ai:0},hd=g.blds.find(b=>b.k==="corps"&&b.s===L.def);
},
 step(dt){const L=G.ld,S=G.m2.dd,P=M2R.dday,m=G.M.m2;if(!L)return;const att=L.att,def=L.def;S.q=(S.q||0)-dt;
  if(!S.res&&G.t>=P.resT){S.res=1;const hd=G.blds.find(b=>b.k==="corps"&&b.s===def);if(hd){P.res.forEach((k,i)=>{if(RG[nat(def)][k])addR(def,k,hd.x+(hd.x>W/2?-1:1)*(60+i*26),hd.y+(i?46:-46)+(hd.y>H/2?-1:1)*40,0);});msg(def==="p"?"The panzer reserve is released to you. It stands by your headquarters":"Lookouts report enemy tanks coming up from inland",hd);}}
  // the cliff battery: while a gun of it lives, shells fall on men of the landing that it can see, wherever they are
  S.bat-=dt;if(S.bat<=0){S.bat=P.bat[0]*R2(.8,1.2);const B=G.blds.filter(b=>b.m2t==="bat"&&b.hp>0&&!ld_inSmoke(b));if(B.length){const b=B[Math.floor(Math.random()*B.length)];let T=null,bd=P.bat[2];for(const R of G.regs)if(R.s===att&&!(R.fly>0)&&R.m.length){const d=Math.hypot(R.x-b.x,R.y-b.y);if(d>185&&d<bd&&sees(def,R.x,R.y)&&!ownNear(def,R.x,R.y,14)){bd=d;T=R;}}
      if(T){const q=T.m[Math.floor(Math.random()*T.m.length)],fl=1.2+bd/160;b.ta=Math.atan2(q.y-b.y,q.x-b.x);b.fx=G.t;G.shells.push({s:b.s,x:q.x+R2(-8,8),y:q.y+R2(-8,8),fx:b.x,fy:b.y,t:fl,T:fl,r:6,d:P.bat[1]*(.45+.55*b.hp/BL[b.k].hp),ty:"e",mor:.8});ev("shot",{x:b.x+Math.cos(b.ta)*8,y:b.y+Math.sin(b.ta)*8,tx:q.x,ty:q.y,w:"h",c:"bld",n:nat(b.s),d:P.bat[1],z:2,hw:1});
        if(att==="p"&&!(G.t-(S.bw||-999)<120)){S.bw=G.t;msg("The cliff battery is shelling the beach. It fires until its guns are taken",b);}}}}
  // shells that come down on a block
  for(const q of G.shells)if(!q.m2c&&q.t<=.12&&q.s===att)for(const e of m.ex||[])if(!e.open&&Math.hypot(e.x-q.x,e.y-q.y)<e.r*.6+(q.r||5)){q.m2c=1;e.hp-=(q.d||30)*.35;}
  if(S.q>0)return;S.q=.5;
  // the exits: men of the landing at a block clear it; defenders alone at an open exit block it again
  let ch=0;for(const e of m.ex||[]){let a=0,d=0,na=0;for(const R of G.regs){if(isT(R)||R.fly>0||!R.m.length||R.rout)continue;const q=Math.hypot(R.x-e.x,R.y-e.y);if(R.s===att){if(q<e.r+22&&R.m[0].c==="inf")a+=P.clear[R.k==="eng"?1:0];if(q<70)na++;}else if(q<e.r+8)d++;}
    if(!e.open){if(e.hp==null)e.hp=P.exit;e.hp-=a*.5;if(e.hp<=0){e.open=1;e.rb=0;ch=1;ev("boom",{x:e.x,y:e.y,r:8,pl:1});ev("m2ex",{x:e.x,y:e.y,open:1});msg(att==="p"?"The "+e.n+" is open":"The enemy has opened the "+e.n,e);}}
    else if(P.reblock&&d&&!na){e.rb=(e.rb||0)+.5;if(e.rb>=P.reblock){e.open=0;e.hp=P.exit;ch=1;ev("m2ex",{x:e.x,y:e.y,open:0});msg(def==="p"?"The "+e.n+" is blocked again":"The enemy has blocked the "+e.n+" again",e);}}else e.rb=0;}
  if(ch){gridBuild(G);for(const R of G.regs)if(!(R.fly>0)&&R.m.length&&!R.m.some(q=>q.in>0)&&blk(R.x,R.y)){const p=openSpot(R.x,R.y,3);R.x=p.x;R.y=p.y;R.tx=R.ty=null;R.pt=[];for(const q of R.m){q.x=p.x+R2(-2,2);q.y=p.y+R2(-2,2);}}}
  // the artificial harbour: off the first beach that is clear
  if(!S.harb){const B=L.beaches.find(b=>b.left===0);if(B&&G.t>30){const p=ld_in(B.x,B.sand*.45);S.harb={bi:B.i,x:p.x,y:p.y,t:G.t+P.harbT,up:0,hp:P.harb[1]};if(att==="p")msg("The "+B.n+" beach is clear. The artificial harbour is being towed in",p);}}
  else if(!S.harb.dead){const h=S.harb;if(!h.up&&G.t>=h.t&&ld_shipOf()){h.up=1;ev("m2harb",{x:h.x,y:h.y,up:1});msg(att==="p"?"The artificial harbour is in place: supplies and money come ashore":"The enemy has an artificial harbour at the "+L.beaches[h.bi].n+" beach. Destroy its pier head",h);}
    if(h.up){G.S[att].money+=P.harb[0]/120;let d=0;for(const R of G.regs)if(R.s!==att&&tm(R.s)!==tm(att)&&!isT(R)&&!(R.fly>0)&&R.m.length&&!R.rout&&Math.hypot(R.x-h.x,R.y-h.y)<38)d++;if(d&&!G.regs.some(R=>R.s===att&&!isT(R)&&R.m.length&&Math.hypot(R.x-h.x,R.y-h.y)<60)){h.hp-=6*d*.5;if(h.hp<=0){h.dead=1;h.up=0;ev("m2harb",{x:h.x,y:h.y,up:0});ev("boom",{x:h.x,y:h.y,r:10,pl:1});msg(def==="p"?"The artificial harbour is destroyed":"Your artificial harbour is destroyed",h);}}}}
  if(att==="p"&&!G.auto)m2_hints(["Three sectors. West: flooded meadows, three causeways out. Middle: three open exits through the bluffs, with bunkers over them. East: under the cliff battery","Each nation lands on one beach. Clear the bunkers at an exit before you drive through. The cliff battery shells every beach until its two casemates are taken","The first beach you clear gets an artificial harbour: it brings money for as long as its pier head stands"]);
  else if(def==="p")m2_hints(["The Atlantic Wall: your cliff battery shells whichever beach the enemy lands on, as long as it can see him","Hold the causeways and the exits. Your panzer reserve waits by the headquarters","A cleared beach gets an artificial harbour. Take the beach back and destroy the pier head to cut the enemy's money"]);
  // the computer of the landing side: idle infantry near a closed exit goes and clears it
  // the computer of the defence: when the enemy's headquarters has come ashore, the panzer reserve and whoever is near go for it together, once; two
  // regiments stand at the way out nearest to it
  // Berlin hesitates: until the enemy's headquarters has been ashore for a while, the computer sends only a few regiments at a time against the beaches and keeps the rest inland
  if(m2_cpu(def)){S.hq2=(S.hq2||0)-.5;if(S.hq2<=0){S.hq2=2;const A=G.regs.filter(R=>R.s===def&&!isT(R)&&!R.fake&&!(R.fly>0)&&R.m.length&&!R.rout&&R.k!=="recon"&&R.k!=="eng"),late=L.hqT?G.t-L.hqT>P.hold[1]:G.t>P.hold[2];
      if(late){for(const R of A)if(R.m2w){R.m2w=0;R.m2h=0;}}
      else{const n=P.hold[0],D=R=>ld_depth(R.x,R.y),F=A.filter(R=>!R.m2w),hd=G.blds.find(b=>b.k==="corps"&&b.s===def);
        F.sort((a,b)=>D(a)-D(b)).slice(n).forEach(R=>{R.m2w=1;R.m2h=1;R.ldd=0;});if(F.length<n){const w=A.filter(R=>R.m2w).sort((a,b)=>D(a)-D(b))[0];if(w){w.m2w=0;w.m2h=0;}}
        for(const R of A)if(R.m2w&&!R._hot&&D(R)<P.hold[3]&&(R.tx==null||ld_depth(R.tx,R.ty)<P.hold[3]-20)){const q=ld_in(R.x,P.hold[3]+30+(R.id%3)*30);order(R,q.x,q.y);}}}}
  if(m2_cpu(def)&&L.hqT){S.dq=(S.dq||0)-.5;if(S.dq<=0){S.dq=4;const hq=G.blds.find(b=>b.s===att&&b.k==="corps"),D0=G.regs.filter(R=>R.s===def&&!isT(R)&&!R.fake&&!(R.fly>0)&&R.m.length&&!R.rout&&R.k!=="recon"&&R.k!=="eng");
      if(hq&&!S.ctr&&G.t-L.hqT>P.hold[1]&&G.t>=P.resT*.6&&D0.length>=5){S.ctr=G.t;D0.sort((a,b)=>(a.m[0].c==="inf")-(b.m[0].c==="inf")||Math.hypot(a.x-hq.x,a.y-hq.y)-Math.hypot(b.x-hq.x,b.y-hq.y)).slice(0,Math.ceil(D0.length*.45)).forEach(R=>{R.m2c=1;R.m2h=1;});}
      for(const R of D0)if(R.m2c){if(!hq||G.t-S.ctr>150){R.m2c=0;R.m2h=0;}else if(R.tx==null||Math.hypot(R.tx-hq.x,R.ty-hq.y)>60)order(R,hq.x+R2(-26,26),hq.y+R2(-26,26));}
      if(S.ctr&&G.t-S.ctr>150&&!S.gate){const X=[...G.M.cx.filter(c=>c.n==="Causeway"),...(m.ex||[])].filter(()=>hq).sort((a,b)=>Math.hypot(a.x-hq.x,a.y-hq.y)-Math.hypot(b.x-hq.x,b.y-hq.y))[0];if(X&&Math.hypot(X.x-hq.x,X.y-hq.y)<340){S.gate={x:X.x,y:X.y+L.sg*48};D0.filter(R=>R.m[0].c==="inf"&&!R.m2c).sort((a,b)=>Math.hypot(a.x-X.x,a.y-X.y)-Math.hypot(b.x-X.x,b.y-X.y)).slice(0,2).forEach((R,i)=>{R.m2g=i+1;R.m2h=1;});}else S.gate={};}
      if(S.gate&&S.gate.x)for(const R of D0)if(R.m2g){const x=S.gate.x+(R.m2g===1?-22:22);if(Math.hypot(R.x-x,R.y-S.gate.y)>14&&(R.tx==null||Math.hypot(R.tx-x,R.ty-S.gate.y)>12))order(R,x,S.gate.y);}}}
  S.ai-=.5;if(S.ai<=0&&m2_cpu(att)){S.ai=3;{ // and three regiments go round behind the cliff battery once the beach next to it is clear
      const B=G.blds.filter(b=>b.m2t==="bat"&&b.s===def&&b.hp>0),near=B.length?L.beaches.slice().sort((p,q)=>Math.abs(p.x-B[0].x)-Math.abs(q.x-B[0].x))[0]:null,go=B.length&&near&&(near.left===0||L.hqT>0);
      for(const R of G.regs)if(R.s===att&&R.m2bat&&!go){R.m2bat=0;R.m2h=0;}
      if(go){const T=B[0],N=G.regs.filter(R=>R.s===att&&!isT(R)&&!(R.fly>0)&&R.m.length&&R.m[0].c==="inf"&&!R.rout&&!R.m.some(q=>q.in>0)&&(R.m2bat||Math.hypot(R.x-T.x,R.y-T.y)<520)).sort((a,b)=>(b.m2bat||0)-(a.m2bat||0)||Math.hypot(a.x-T.x,a.y-T.y)-Math.hypot(b.x-T.x,b.y-T.y)).slice(0,3);
        N.forEach((R,i)=>{R.m2bat=1;R.m2h=1;R.lo=G.t+6;const a=T.fa+Math.PI+(i-1)*.6,r=BL[T.k].r+7,x=T.x+Math.cos(a)*r,y=T.y+Math.sin(a)*r,q=blk(x,y)?openSpot(x,y,2):{x,y};if(Math.hypot(R.x-q.x,R.y-q.y)>5){if(R.tx==null||Math.hypot(R.tx-q.x,R.ty-q.y)>6)order(R,q.x,q.y,"mv");}});}
      else if(!B.length)for(const R of G.regs)if(R.m2bat){R.m2bat=0;R.m2h=0;}}
    for(const e of m.ex||[]){if(e.open)continue;const N=G.regs.filter(R=>R.s===att&&!isT(R)&&!(R.fly>0)&&R.m.length&&R.m[0].c==="inf"&&!R.rout&&!R.m.some(q=>q.in>0)&&Math.hypot(R.x-e.x,R.y-e.y)<300&&ld_depth(R.x,R.y)<ld_depth(e.x,e.y)).sort((a,b)=>(b.k==="eng")-(a.k==="eng")||Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y));
      if(m.ex.some(q=>q.open&&Math.abs(q.x-e.x)<200))continue;let n=0;for(const R of N){if(n>=2)break;if(G.blds.some(b=>b.s===def&&BL[b.k].ld===1&&b.hp>0&&Math.hypot(b.x-R.x,b.y-R.y)<120))continue;n++;R.lo=G.t+6;const y=e.y-L.sg*(e.r+6);if(Math.hypot(R.x-e.x,R.y-y)>10&&(R.tx==null||Math.hypot(R.tx-e.x,R.ty-y)>8))order(R,e.x+R2(-6,6),y,"mv");}}}}};

// ---------- Kharkov: the thaw ----------
M2_RULES.mud={step(dt){const S=G.m2;S.q=(S.q||0)-dt;if(S.q>0)return;S.q=.4;const P=M2R.mud;
  for(const R of G.regs){if(R.fly>0||!R.m.length||R.m.every(m=>m.c==="inf"))continue;const k=gcell(R.x,R.y),road=k>=0&&RDC&&(RDC[k]&3)||G.cities.some(c=>Math.hypot(c.x-R.x,c.y-R.y)<70)||(TG&&k>=0&&TG[k]&8);
    const f=(R.bf=R.bf||[]).find(b=>b.m2mud);if(road){if(f)f.t=0;}else if(f){f.t=G.t+.6;}else R.bf.push({t:G.t+.6,sp:P.sp,m2mud:1});}
  m2_hints(["The thaw has turned the black earth to mud. Off the roads, vehicles crawl; infantry does not care","Keep tanks and trucks on the roads and in the streets of the city"]);}};

// ---------- the heavy guns of a fortress: every work tagged "big" that still stands fires on what its side can see, far beyond its own reach ----------
M2_RULES.bigguns={step(dt){const S=G.m2,P=M2R.big;S.bg=(S.bg==null?6:S.bg)-dt;if(S.bg>0)return;S.bg=P.cd*R2(.8,1.2);const B=G.blds.filter(b=>b.m2t==="big"&&b.hp>0&&!b.un);if(!B.length)return;const b=B[Math.floor(Math.random()*B.length)];
  let T=null,bd=P.rg[1];for(const R of G.regs)if(en(R.s,b.s)&&!(R.fly>0)&&R.m.length){const d=Math.hypot(R.x-b.x,R.y-b.y);if(d>P.rg[0]&&d<bd&&sees(b.s,R.x,R.y)&&!ownNear(b.s,R.x,R.y,14)){bd=d;T=R;}}if(!T){S.bg=2;return;}
  const q=T.m[Math.floor(Math.random()*T.m.length)],fl=1.2+bd/160;b.ta=Math.atan2(q.y-b.y,q.x-b.x);b.fx=G.t;G.shells.push({s:b.s,x:q.x+R2(-8,8),y:q.y+R2(-8,8),fx:b.x,fy:b.y,t:fl,T:fl,r:P.r,d:P.d*(.45+.55*b.hp/BL[b.k].hp),ty:"e",mor:.8});ev("shot",{x:b.x+Math.cos(b.ta)*8,y:b.y+Math.sin(b.ta)*8,tx:q.x,ty:q.y,w:"h",c:"bld",n:nat(b.s),d:P.d,z:2,hw:1});
  if(T.s==="p"&&!S.bgw){S.bgw=1;msg("The heavy guns of the fortress have opened fire. They shell whatever their lookouts see until the guns are taken",b);}}};
// ---------- minefields of the defence. Roads through them are clear. Engineers find and lift mines ----------
M2_RULES.mines={start(g){const S=g.m2,P=M2R.mines,def=S.def;S.mn=[];for(const z of g.M.m2.mf||[]){const s=z.x<W/2?"p":"e";if(def!=="both"&&s!==def)continue;for(let i=0,t=0;i<P.n&&t<200;t++){const a=R2(0,6.2832),r=Math.sqrt(Math.random())*z.r,x=z.x+Math.cos(a)*r,y=z.y+Math.sin(a)*r;if(x<8||y<8||x>W-8||y>H-8||blk(x,y)||nearLane(x,y,6)||g.cities.some(c=>Math.hypot(c.x-x,c.y-y)<66))continue;S.mn.push({x,y,s});i++;}}},
 step(dt){const S=G.m2,P=M2R.mines,M=S.mn;if(!M||!M.length)return;S.mq=(S.mq||0)-dt;if(S.mq>0)return;S.mq=.25;let gone=0;
  for(const R of G.regs){if(R.fly>0||!R.m.length)continue;let n=null,nd=P.see;const eng=R.k==="eng"&&!R.rout;for(const q of M){if(q.off||tm(R.s)===q.s)continue;const d=Math.hypot(q.x-R.x,q.y-R.y);if(d>P.see+12)continue;if(eng){if(d<nd){nd=d;n=q;}continue;}
      for(const m of R.m)if(Math.hypot(m.x-q.x,m.y-q.y)<P.r*.45){q.off=1;gone=1;ev("boom",{x:q.x,y:q.y,r:5.5,pl:1});for(const m2 of R.m){const e=Math.hypot(m2.x-q.x,m2.y-q.y);if(e<P.r)hurtM(R,m2,(m2.c==="inf"?P.inf:P.veh)*(e<1.7?1:.5*(1-e/P.r)+.1),"e",{s:q.s,fx:q.x,fy:q.y});}
        if(R.s==="p"&&!(G.t-(S.mw||-99)<30)){S.mw=G.t;msg("Mines! Keep to the roads or send engineers ahead to lift them",q);}break;}}
    if(eng&&n){R.mn=(R.mn||0)+.25;if(R.mn>=P.lift){R.mn=0;n.off=1;gone=1;R.lifted=(R.lifted||0)+1;}}}
  if(gone)S.mn=M.filter(q=>!q.off);}};

// ---------- Crete: the airfield ----------
M2_RULES.maleme={start(g){const c=g.cities.find(c=>c.n==="Maleme");g.m2.ml={t:M2R.maleme.t,o:null};if(c&&g.ld){c.o=g.ld.def;}},
 step(dt){const S=G.m2.ml,P=M2R.maleme,c=G.cities.find(c=>c.n==="Maleme");if(!c||G.ld&&G.ld.air)return;if(c.o!==S.o){S.o=c.o;S.t=P.t*.8;}if(!c.o)return;S.t-=dt;
  m2_hints(["Whoever holds Maleme airfield in the middle is flown an airborne regiment every "+Math.round(P.t/60*2)/2+" minutes"]);
  if(S.t>0)return;S.t=P.t;const s=c.o;if(G.regs.filter(R=>R.s===s&&R.m2abn&&R.m.length).length>=P.max||!RG[nat(s)][P.k]||G.S[s].out)return;const p=openSpot(c.x+R2(-30,30),c.y+H*.125+R2(-8,8),4),R=addR(s,P.k,p.x,p.y,0);R.m2abn=1;ev("m2air",{x:p.x,y:p.y,s});
  msg(s==="p"?"Transports have landed an airborne regiment at Maleme":tm(s)==="p"?"":"The enemy has flown in troops at Maleme. Take the airfield",p);}};
// ---------- Crete: the airborne invasion. The invader drops up to ten regiments, at the price of infantry, on one of three zones. The transports come in from the sea ----------
const m2_zones=()=>M2R.drop.z.map(([n,u,v],i)=>{const p=openSpot(u*W,v*H,10);return{i,n,x:p.x,y:p.y,r:M2R.drop.r};});
const m2_dropLeft=()=>G.m2&&G.m2.dz?M2R.drop.n-G.m2.dz.n:0;
function m2_dropNo(s){const Z=G.m2&&G.m2.dz,L=G.ld;if(!Z||!L||tm(s)!==tm(L.att))return"Not available";if(Z.n>=M2R.drop.n)return"All "+M2R.drop.n+" regiments have been dropped";if(G.planes.filter(p=>p.m2dz).length>=M2R.drop.air)return"All transports are in the air";if(Z.cd>G.t)return"The next transport is ready in "+Math.ceil(Z.cd-G.t)+" s";if(G.S[s].money<price(s,"inf"))return"Not enough money";return"";}
function m2_drop(s,i){const e=m2_dropNo(s);if(e)return e;const Z=G.m2.dz,q=Z.L[i];if(!q)return"Pick one of the three drop zones";const a=Math.random()*6.283,d=Math.random()*q.r*.55,p=openSpot(q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,8),top=G.ld.sg>0;
  G.S[s].money-=price(s,"inf");Z.n++;Z.cd=G.t+M2R.drop.cd;G.planes.push({id:G.id++,s,t:"t",x:p.x+R2(-120,120),y:top?-70:H+70,hp:500,a:top?Math.PI/2:-Math.PI/2,job:"drop",tx:p.x,ty:p.y,k:M2R.drop.k,hq:0,cd:0,m2dz:1});return"";}
M2_RULES.airdrop={start(g){if(!g.ld)return;g.m2.dz={n:0,cd:0,L:null,ai:R2(35,60)};},
 step(dt){const Z=G.m2.dz,L=G.ld;if(!Z||!L)return;if(!Z.L)Z.L=m2_zones();const s=L.att;if(s==="p"&&!G.auto){m2_hints(["You have "+M2R.drop.n+" airborne regiments. Press Air drop and pick one of the three drop zones","Take an airfield: then transports land there with any infantry, with supplies and with your Corps HQ"]);return;}
  // the computer drops where the enemy is thinnest, and keeps money for the boats
  if((Z.ai-=dt)>0)return;Z.ai=R2(22,48);if(G.S[s].out||m2_dropNo(s)||G.S[s].money<price(s,"inf")*1.6)return;let b=-1,bv=1e9;for(const q of Z.L){let v=R2(0,2.5);for(const R of G.regs)if(!(R.fly>0)&&R.m.length&&Math.hypot(R.x-q.x,R.y-q.y)<150)v+=en(R.s,s)?(sees(s,R.x,R.y)?1.6:.5):-.8;for(const B of G.blds)if(en(B.s,s)&&B.k==="aabat"&&Math.hypot(B.x-q.x,B.y-q.y)<140)v+=2;if(v<bv){bv=v;b=q.i;}}m2_drop(s,b);
  if(L.def==="p"&&!Z.w){Z.w=1;msg("Enemy transport aircraft are coming in from the sea. Watch the drop zones inland",Z.L[b]);}}};
// ---------- Gibraltar: belts of wire behind every beach ----------
M2_RULES.gib={start(g){const L=g.ld;if(!L)return;for(const B of L.beaches)for(let q=0;q<2;q++)for(let j=0;j<4;j++){const w=B.w*1.1/4,x=B.x-B.w*.55+w*(j+.5)+(q?w*.4:0),p={x,y:ld_sh(g.M,x)[1]+L.sg*(ld_sh(g.M,x)[2]+84+q*12)};if(!blk(p.x,p.y))L.obs.push({id:L.oid++,k:"wire",x:Math.round(p.x*10)/10,y:Math.round(p.y*10)/10,hp:LD.obs.wire.hp,l:Math.round(w*.7),b:B.i});}}};

// ---------- Okinawa: the defender gave up the beaches and kept his army for the Shuri line ----------
M2_RULES.iwo={start(g){const L=g.ld;if(!L)return;const P=M2R.iwo,c=g.cities.find(c=>c.n==="Airfield No. 2"||c.n==="Motoyama")||g.blds.find(b=>b.k==="corps"&&b.s===L.def);if(!c)return;P.res.forEach((k,i)=>{if(RG[nat(L.def)][k])addR(L.def,k,c.x+(i-2)*46,c.y-L.sg*(30+(i%2)*22),0);});g.S[L.def].money+=P.cash;}};
M2_RULES.shuri={start(g){const L=g.ld;if(!L)return;const P=M2R.shuri,c=g.cities.find(c=>c.n==="Shuri")||g.blds.find(b=>b.k==="corps"&&b.s===L.def);if(!c)return;P.res.forEach((k,i)=>{if(RG[nat(L.def)][k])addR(L.def,k,c.x+(i-1.5)*46,c.y-L.sg*(30+(i%2)*22),0);});g.S[L.def].money+=P.cash;},
 step(dt){const L=G.ld;if(!L)return;if(L.att==="p"&&!G.auto)m2_hints(["Behind the beaches the enemy waits on the Shuri line: two ridges across the island, guns in caves covering every gap","The cave guns of the second ridge shell whatever they see until they are taken"]);else if(L.def==="p")m2_hints(["Your army stands on the Shuri line behind the beaches. Hold the gaps in the two ridges; your cave guns shell whatever your lookouts see"]);}};
