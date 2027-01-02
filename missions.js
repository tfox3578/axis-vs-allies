"use strict";
// ---------- Campaign missions: goals, clocks, events and set starts on top of an ordinary battle ----------
// A mission is an entry in MISSIONS (missiondata.js). What it remembers is plain data in G.mis, so saved battles carry on.
// o: what newGame gets. hq: where the two headquarters stand. setup(h): the start. ev: [seconds, h=>...] once each. tick(h,dt): every step.
// goals: {n text, main 1 or bonus 0, at(h) -> {x,y} or null, f(h) -> 1 done, -1 failed, 0 open, tx(h) -> progress}. Every main goal done wins, a failed one loses.
// Difficulty is only how well and how fast the computer plays. Nobody gets extra money for it, and no troops are carried over.
const MISSIONS=[];
const MI={cur:null,diff:"normal",
 get m(){return G&&G.mis?MISSIONS.find(q=>q.id===G.mis.id):null;},
 // ---- tools for the scripts ----
 h:{
  city:n=>G.cities.find(c=>c.n===n),
  has:(s,k)=>G.blds.some(b=>b.s===s&&b.k===k&&!b.un)||false,
  hq:s=>G.blds.some(b=>b.s===s&&b.k==="corps")||G.regs.some(R=>R.s===s&&R.k==="#corps"),
  corps:s=>G.blds.find(b=>b.s===s&&b.k==="corps")||null,
  // a building, finished, on the nearest spot with room. Works cost no upkeep
  put(s,k,x,y){const bad=(X,Y)=>{const e=canPut(s,k,X,Y);return e&&!/supply/i.test(e);};for(let r=0;r<140;r+=4){const n=r?Math.ceil(r*.9):1;for(let i=0;i<n;i++){const a=i/n*6.2832,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(!bad(X,Y)&&!nearLane(X,Y,BL[k].r+2)){const b=addB(s,k,X,Y,1);b.nu=1;return b;}}}return null;},
   // not inside a house: there nobody could see or shoot. The nearest spot with a free view to most sides
  clear(x,y){const ok=(X,Y)=>{let n=0;for(let i=0;i<8;i++)if(!crosses(X,Y,X+Math.cos(i*.785)*15,Y+Math.sin(i*.785)*15,-.4))n++;return n>4&&!blk(X,Y);};for(let r=0;r<46;r+=3)for(let i=0;i<(r?12:1);i++){const X=x+Math.cos(i*.524)*r,Y=y+Math.sin(i*.524)*r;if(ok(X,Y))return[X,Y];}return[x,y];},
 // regiments that a mission gives: no upkeep. hold: they keep their post until they are let go
  reg(s,k,x,y,o={}){const{hold,...q}=o;if(!RG[q.natv||nat(s)][k])return null;[x,y]=MI.h.clear(x,y);const R=addR(s,k,x,y,0,q);R.mif=1;if(hold)R.mih=1;return R;},
  // a column comes in over the edge of the map and attacks a place
  wave(s,L,x,y,t,o={}){const q=[];L.forEach((k,i)=>{const R=MI.h.reg(s,k,clamp(x+(i%2?-1:1)*(i+1>>1)*(x<40||x>W-40?0:26),10,W-10),clamp(y+(i%2?-1:1)*(i+1>>1)*(y<40||y>H-40?0:26),10,H-10),o);if(!R)return;if(t){R.mih=1;R.mit=[t.x,t.y];order(R,t.x+R2(-22,22),t.y+R2(-22,22));}q.push(R);});return q;},
  free(f){for(const R of G.regs)if(R.mih&&(!f||f(R))){R.mih=0;R.mit=null;}},
  go(f,x,y){for(const R of G.regs)if(f(R)){R.mih=1;R.mit=[x,y];order(R,x+R2(-20,20),y+R2(-20,20));}},
  shell(s,x,y,d=45,r=10){const t=R2(1.1,1.9),f=fw(s);G.shells.push({s,x,y,fx:x-f*150,fy:y+R2(-30,30),T:t,t,r,d,ty:"e",bld:d,mor:.7});},
  drop(s,op,x,y){const p=openSpot(x,y,5),f=fw(s);G.planes.push({id:G.id++,s,t:"t",x:p.x-f*230,y:p.y,a:f>0?0:Math.PI,hp:9e9,free:1,job:"cargo",tx:p.x,ty:p.y,op,cd:0});},
  say(t,o={}){MI.card(t,o);},
  clock:t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0");}},
 // ---- running ----
 start(g,o){const m=MI.cur;g.mis={id:m.id,ev:[],g:m.goals.map(()=>0),tx:m.goals.map(()=>""),d:{},q:0};g.mis.hold=m.hold?1:0;g.mis.nohq=m.nohq?1:0;const keep=G;if(m.setup)m.setup(MI.h);G=keep;links();vision();},
 step(dt){const S=G.mis,m=MI.m;if(!m||G.over==="left")return;if(S.fr)return;/* won, and fighting on by choice */const h=MI.h;
  if(!G.over){m.ev&&m.ev.forEach(([t,f],i)=>{if(!S.ev[i]&&G.t>=t){S.ev[i]=1;f(h);}});if(m.tick)m.tick(h,dt);
   // columns that have lost their way go on. When the place is theirs, or after a while, the general leads them
   S.w=(S.w||0)-dt;if(S.w<=0){S.w=4;for(const R of G.regs)if(R.mit&&!R.rout&&R.m.length){const[x,y]=R.mit;if(R.s!=="p"&&Math.hypot(R.x-x,R.y-y)<30&&G.t-R.last>8){R.mih=0;R.mit=null;}else if(R.mode==="idle"&&G.t-R.last>3)order(R,x+R2(-22,22),y+R2(-22,22));}}}
  S.q-=dt;if(S.q>0&&!G.over)return;S.q=.5;
  const beat=G.over==="win"; // the enemy has nothing left: whatever had to be held is held
  m.goals.forEach((q,i)=>{if(S.g[i])return;const v=q.f(h)||(beat&&q.main?1:0);S.tx[i]=q.tx?q.tx(h):"";if(v){S.g[i]=v;if(!G.over)MI.note(q,v);}});
  if(!G.over){if(m.goals.some((q,i)=>q.main&&S.g[i]<0))G.over="loss";else if(m.goals.every((q,i)=>!q.main||S.g[i]>0))G.over="win";if(G.over)ev("over",{});}
  if(G.over&&!S.end){S.end=1;if(m.goals)m.goals.forEach((q,i)=>{if(!S.g[i]&&!q.main)S.g[i]=q.end&&G.over==="win"?q.end(h):-1;});if(G.over==="win")MI.keep(m.id,G.diff,m.goals.every((q,i)=>S.g[i]>0));}},
 note(q,v){msg((v>0?(q.main?"Goal done: ":"Bonus goal done: "):(q.main?"Goal failed: ":"Bonus goal lost: "))+q.n);if(typeof SND!=="undefined"&&SND.at)try{SND.fx&&SND.fx("click",null,null,.2,.05);}catch(e){}},
 // ---- what has been won, kept in this browser ----
 won(){let w={};try{w=JSON.parse(localStorage.getItem("avamis"))||{};}catch(e){}for(const i in MI.wonM)for(const d in MI.wonM[i]){w[i]=w[i]||{};w[i][d]=Math.max(w[i][d]||0,MI.wonM[i][d]);}return w;},
 // won missions are also remembered here, so that a browser with a full store still shows them
 wonM:{},
 keep(id,d,b){const w=MI.won();w[id]=w[id]||{};w[id][d]=Math.max(w[id][d]||0,b?2:1);MI.wonM=w;const t=JSON.stringify(w),put=()=>localStorage.setItem("avamis",t);try{put();}catch(e){console.warn("mission not stored",e);if(typeof AVAREP!=="undefined")AVAREP.note("error","Mission not stored: "+e);}},
 text(){const m=MI.m,S=G.mis;return m.goals.map((q,i)=>(q.main?"":"Bonus: ")+q.n+(S.g[i]>0?" (done)":S.g[i]<0?" (lost)":S.tx[i]?" ("+S.tx[i]+")":"")).join("<br>");},
 // ---- screen ----
 card(k,o){const m=MI.m,l=MLINES[m.id]&&MLINES[m.id][k];let t=k;if(l){t=l[1];o={...MSPK[l[0]],...o};MI.talk(k);}if(typeof document==="undefined"||!$("game"))return;let d=$("mcard");if(!d){d=document.createElement("div");d.id="mcard";$("game").appendChild(d);}if(MI.cine)return;const n=o.nat||nat("p"),g=o.gen??(o.nat?0:G.S.p.gen);d.innerHTML="<img alt='' class='"+(o.nat&&o.gen==null?"fl":"")+"' src='"+(o.nat&&o.gen==null?flagArt(n).toDataURL():genFace(n,g))+"'><div><b></b><p></p></div>";d.querySelector("b").textContent=o.from||GN[n][g].n;d.querySelector("p").textContent=t;d.hidden=false;d.className=o.nat&&NAT[o.nat].s!==NAT[nat("p")].s?"foe":"";d.onclick=()=>{d.hidden=true;if(o.at)look(o.at.x,o.at.y);};clearTimeout(MI.ct);MI.ct=setTimeout(()=>d.hidden=true,Math.max(7000,t.length*85));},
 panel(){let d=$("mgoal");const m=MI.m;if(!m||!started||document.body.classList.contains("cine")){if(d)d.hidden=true;const c=$("mcard");if(c&&!m)c.hidden=true;return;}if(!d){d=document.createElement("div");d.id="mgoal";$("topR").appendChild(d);d.onclick=e=>{const r=e.target.closest("[data-i]");if(!r){MI.shut=!MI.shut;MI.ph="";MI.panel();return;}const q=MI.m.goals[+r.dataset.i],p=q.at&&q.at(MI.h);if(p)look(p.x,p.y);};}
  d.hidden=false;const S=G.mis,c=m.time?MI.h.clock(m.time-G.t):"",H="<h4>"+m.n+(c?"<span>"+c+"</span>":"")+"</h4>"+(MI.shut?"":m.goals.map((q,i)=>"<div data-i='"+i+"' class='"+(S.g[i]>0?"ok":S.g[i]<0?"no":"")+(q.main?"":" bo")+"'><i>"+(S.g[i]>0?"✓":S.g[i]<0?"✕":i+1)+"</i><p>"+(q.main?"":"<em>Bonus:</em> ")+q.n+(!S.g[i]&&S.tx[i]?"<small>"+S.tx[i]+"</small>":"")+"</p></div>").join(""));if(H!==MI.ph){MI.ph=H;d.innerHTML=H;}},
 pins(x){const m=MI.m;if(!m||G.over)return;m.goals.forEach((q,i)=>{if(G.mis.g[i]||!q.at)return;const p=q.at(MI.h);if(!p)return;let[a,b,z]=toScreen(p.x,p.y,q.up||34);if(z>1)return;const hb=RN.h-($("bar").offsetHeight||160),off=a<26||a>RN.w-26||b<70||b>hb-20;if(off){a=clamp(a,26,RN.w-26);b=clamp(b,70,hb-20);}const r=13,bob=off?0:Math.sin(performance.now()/420+i)*2;b+=bob;x.save();x.globalAlpha=off?.75:1;x.lineWidth=2;x.strokeStyle="#1b1406";x.fillStyle=q.main?"#e9c04c":"#c9d2d8";x.beginPath();if(off)x.arc(a,b,r,0,7);else{x.arc(a,b-r-9,r,2.2,.94);x.lineTo(a,b);x.closePath();}x.fill();x.stroke();x.fillStyle="#1b1406";x.font="700 16px 'Barlow Condensed',Arial";x.textAlign="center";x.textBaseline="middle";x.fillText(i+1,a,off?b+1:b-r-8);x.restore();});},
 mini(){const m=MI.m;if(!m||G.over||!UI.mk)return;const c=$("mini"),x=c.getContext("2d"),[k,ox,oy,S]=UI.mk;x.save();x.translate(S/2,S/2);x.rotate(Math.PI/4);x.translate(-S/2,-S/2);m.goals.forEach((q,i)=>{if(G.mis.g[i]||!q.at)return;const p=q.at(MI.h);if(!p)return;x.strokeStyle="#000";x.lineWidth=5;x.beginPath();x.arc(ox+p.x*k,oy+p.y*k,10,0,7);x.stroke();x.strokeStyle=q.main?"#ffd75e":"#e4edf2";x.lineWidth=2.5;x.stroke();});x.restore();},
 end(){const d=$("end"),m=MI.m;if(!d||!m||d.dataset.mi)return;d.dataset.mi=1;const w=G.over==="win"||!!G.mis.fr,S=G.mis;d.querySelector("h2").textContent=S.fr?(G.over==="win"?"The enemy headquarters has fallen":"The battle is over"):w?"Mission complete":"Mission failed";
  // a mission that is won can be fought on until a headquarters falls
  if(w&&!S.fr&&["e","e2","e3"].some(s=>G.S[s]&&MI.h.hq(s))){const b=document.createElement("button");b.className="big";b.id="mgoon";b.textContent="Keep fighting until their HQ falls";b.onclick=()=>{d.remove();G.over=null;S.fr=1;S.hold=0;S.nohq=MI.h.hq("p")?0:1;S.rn=null;MI.h.free();G.paused=false;msg("The mission is won. Now destroy the enemy headquarters",MI.h.corps("e"));};(d.querySelector(".rep button")||d.querySelector("button")).before(b);}
const p=d.querySelector(".rep>p:not(.rw)");if(p)p.textContent=w?m.win:m.loss;
  const g=document.createElement("div");g.className="mend";g.innerHTML=m.goals.map((q,i)=>"<div class='"+(S.g[i]>0?"ok":"no")+"'><i>"+(S.g[i]>0?"✓":"✕")+"</i>"+(q.main?"":"Bonus: ")+q.n+"</div>").join("");p?p.after(g):d.firstChild.prepend(g);
  const b=d.querySelector("button.big"),r=document.createElement("button");b.textContent="Campaign";b.onclick=()=>{d.remove();toMenu();MI.page();};r.className="big";r.textContent=w?"Play again":"Try again";r.style.marginRight="10px";r.onclick=()=>{d.remove();MI.play(m.id,1);};b.before(r);},
 play(id,again){MI.cur=MISSIONS.find(q=>q.id===id);MI.ph="";MI.shut=innerWidth<700;const c=$("mcard");if(c)c.hidden=true;const o=MI.cur.o;if(SND.get)SND.get("m_"+id);return begin(false,null,{diff:MI.diff,size:1,g:0,...o,mis:id}).then(()=>{if(G.mis&&G.mis.id===id&&MI.cur.intro&&!again)CINE.intro();});},
 page(id){const P=$("panel"),W_=MI.won(),DN={easy:"Easy",normal:"Normal",hard:"Hard"};P.hidden=false;const back="<button class='big' id='cl'>Back</button>";
  if(!id){P.innerHTML="<h2>Campaign</h2><p>Each mission has goals of its own. Troops don't carry over from one to the next, so you can play them in any order. More missions are on the way.</p><div class='mil'>"+MISSIONS.map((m,i)=>{const w=W_[m.id]||{};return"<button data-m='"+m.id+"'><b>"+m.n+"</b><span>"+NAT[m.o.n].n+", "+m.d+"</span><p>"+m.s+"</p><em>"+Object.keys(DN).map(k=>"<i class='"+(w[k]?w[k]>1?"on all":"on":"")+"'>"+DN[k]+(w[k]>1?" ★":w[k]?" ✓":"")+"</i>").join("")+"</em></button>";}).join("")+"</div><div class='acts'>"+back+"</div>";P.querySelector(".mil").onclick=e=>{const b=e.target.closest("button");if(b)MI.page(b.dataset.m);};$("cl").onclick=()=>P.hidden=true;P.scrollTop=0;return;}
  const m=MISSIONS.find(q=>q.id===id);P.innerHTML="<h2>"+m.n+"</h2><p class='mid_'>"+NAT[m.o.n].n+", "+m.d+"</p><div class='mib'><div>"+m.b.map(t=>"<p>"+t+"</p>").join("")+"<h3>Goals</h3><ol>"+m.goals.map(q=>"<li class='"+(q.main?"":"bo")+"'>"+(q.main?"":"Bonus: ")+q.n+"</li>").join("")+"</ol></div><canvas width='560' height='"+Math.round(560*(m.ar||.667))+"'></canvas></div><h3>Difficulty</h3><div class='pk s3' id='mdf'>"+[["easy","Easy","The enemy thinks slowly and makes mistakes"],["normal","Normal","A steady enemy"],["hard","Hard","The enemy plays as well and as fast as it can"]].map(([k,t,s])=>"<button data-v='"+k+"' class='"+(k===MI.diff?"on":"")+"'>"+t+"<small>"+s+"</small></button>").join("")+"</div><p>Difficulty only changes how well the enemy plays. It gets no extra money.</p><div class='acts'><button class='big' id='mgo'>Start mission</button>"+back+"</div>";
  $("mdf").onclick=e=>{const b=e.target.closest("button");if(!b)return;MI.diff=b.dataset.v;for(const q of $("mdf").children)q.classList.toggle("on",q===b);};$("mgo").onclick=()=>MI.play(id);$("cl").onclick=()=>MI.page();
  const c=P.querySelector("canvas"),c0=MI.cur;MI.cur=m;MI.pv=1;try{mapPreview(c,m.o.map,1);const[w,h]=mapSize(m.o.map,1),k=Math.min(c.width/w,c.height/h),ox=(c.width-w*k)/2,oy=(c.height-h*k)/2,x=c.getContext("2d");x.textAlign="center";x.textBaseline="middle";x.font="700 17px 'Barlow Condensed',Arial";m.goals.forEach((q,i)=>{if(!q.pv)return;const X=ox+q.pv[0]*k,Y=oy+q.pv[1]*k;x.fillStyle=q.main?"#e9c04c":"#c9d2d8";x.strokeStyle="#1b1406";x.lineWidth=2;x.beginPath();x.arc(X,Y-22,12,2.2,.94);x.lineTo(X,Y-3);x.closePath();x.fill();x.stroke();x.fillStyle="#1b1406";x.fillText(i+1,X,Y-21);});}catch(e){console.warn("preview",e);c.remove();}MI.pv=0;MI.cur=c0;P.scrollTop=0;}};
// ---- hooks ----
{const ng=newGame;newGame=function(o){MI.cur=o&&o.mis?MISSIONS.find(q=>q.id===o.mis)||null:null;const g=ng(o);if(MI.cur)MI.start(g,o);return G;};
 const hs=hqSpots;hqSpots=function(M,size){const q=MI.cur&&(MI.cur.hq||MI.pv&&MI.pv++>3&&MI.cur.hqv)/* the preview map: the towns are laid out first, then the headquarters are drawn */,o=hs(M,size);return q?{...o,...JSON.parse(JSON.stringify(q))}:o;};
 const s0=step;step=function(dt){if(!G.mis){s0(dt);return;}const was=G.over;s0(dt);if(!was&&!MI.cine)MI.step(dt);};
 const a0=aiArmy;aiArmy=function(s,army,c){return a0(s,G.mis?army.filter(R=>!R.mih):army,c);};
 const ov=overlay;overlay=function(){ov();if(G&&G.mis)MI.pins(OX);};const mn=mini;mini=function(){mn();if(G&&G.mis)MI.mini();};
 const hd=hud;hud=function(){hd();MI.panel();};const eo=UI.over;UI.over=function(){eo.call(UI);if(G.mis)MI.end();};
 const p0=pages;pages=function(p){if(p==="camp")return MI.page();return p0(p);};}
