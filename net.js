"use strict";
// ---------- Battles against another person, browser to browser ----------
// SWITCHED OFF: nobody sees it until NET.ON is true. To try it before that, open the page with ?mp=1 at the end of the address.
// There is no server. One player (the host) makes an invite code, the other (the guest) answers with a code of his own, and the two browsers talk directly (WebRTC).
// The host's computer fights the battle. Five times a second it sends the whole state; the guest draws it and sends back what he does: which button, which order, where.
// On the guest's computer the two sides are turned round, so that he too is "p". For his orders the host turns the sides round for a moment, does the same thing with the guest's selection, and turns them back.
// NET.ice: free public servers that only help the two find each other. No relay, so nothing to pay (Tyler, 2 Jan 2027): where a network blocks direct connections it simply doesn't work
const NET={ON:false,ice:[{urls:"stun:stun.l.google.com:19302"},{urls:"stun:stun.cloudflare.com:3478"}],rate:200,
 role:null,pc:null,dc:null,live:0,ver:1,q:Promise.resolve(),rq:Promise.resolve(),parts:null,evs:[],o:{map:"bocage",n:"us",g:0},
 get show(){if(this.ON)return true;try{return new URLSearchParams(location.search).get("mp")==="1";}catch(e){return false;}},
 // ---- text made small and back ----
 async pack(t){const s=new Blob([t]).stream().pipeThrough(new CompressionStream("deflate-raw"));return new Uint8Array(await new Response(s).arrayBuffer());},
 async unpack(b,max=6e6){const r=new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(),L=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel();throw Error("too big");}L.push(value);}return new Blob(L).text();},
 code:async o=>"AVA"+btoa(String.fromCharCode(...await NET.pack(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,""),
 async read(t,want){t=t.replace(/\s/g,"");if(!t.startsWith("AVA"))throw Error("That isn't a code from this game");let o;try{o=JSON.parse(await NET.unpack(Uint8Array.from(atob(t.slice(3).replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)),1e5));}catch(e){throw Error("The code is damaged. Copy all of it");}if(o.v!==NET.ver)throw Error("The two games have different versions. Both of you should refresh the page");if(o.t!==want)throw Error(want==="offer"?"That is a reply code. You need the invite code":"That is an invite code. You need the reply code");return o;},
 // ---- the connection ----
 open(role){this.close();this.role=role;const pc=this.pc=new RTCPeerConnection({iceServers:this.ice});pc.onconnectionstatechange=()=>{if(pc!==this.pc)return;if(pc.connectionState==="failed")this.lost(this.live?"The connection is lost":"The two computers can't reach each other directly. One of the networks may block it");else if(pc.connectionState==="closed")this.lost("The connection is closed");};return pc;},
 gather:pc=>new Promise(ok=>{if(pc.iceGatheringState==="complete")return ok();const t=setTimeout(ok,5000);pc.addEventListener("icegatheringstatechange",()=>{if(pc.iceGatheringState==="complete"){clearTimeout(t);ok();}});}),
 async invite(){const pc=this.open("host");this.wire(pc.createDataChannel("ava",{ordered:true}));await pc.setLocalDescription(await pc.createOffer());await this.gather(pc);return this.code({v:this.ver,t:"offer",s:pc.localDescription.sdp});},
 async join(t){const o=await this.read(t,"offer"),pc=this.open("guest");pc.ondatachannel=e=>this.wire(e.channel);await pc.setRemoteDescription({type:"offer",sdp:o.s});await pc.setLocalDescription(await pc.createAnswer());await this.gather(pc);return this.code({v:this.ver,t:"answer",s:pc.localDescription.sdp});},
 async accept(t){const o=await this.read(t,"answer");if(!this.pc||this.role!=="host")throw Error("Make an invite first");await this.pc.setRemoteDescription({type:"answer",sdp:o.s});},
 wire(dc){this.dc=dc;dc.binaryType="arraybuffer";dc.onopen=()=>{if(this.role==="host")this.send({k:"hi",n:this.o.n,g:this.o.g,map:this.o.map});this.page("on");};dc.onclose=()=>{if(dc===this.dc)this.lost("The other player has left");};dc.onmessage=e=>{const d=e.data;this.rq=this.rq.then(()=>this.chunk(d)).catch(x=>console.warn("net",x));};},
 // a message goes out in pieces: first byte 1 means that more follow
 send(o){const dc=this.dc;if(!dc||dc.readyState!=="open")return;const t=typeof o==="string"?o:JSON.stringify(o);this.q=this.q.then(async()=>{const b=await this.pack(t);for(let i=0;i<b.length;i+=15000){const p=b.subarray(i,i+15000),q=new Uint8Array(p.length+1);q[0]=i+15000<b.length?1:0;q.set(p,1);if(dc.readyState==="open")dc.send(q);}}).catch(x=>console.warn("net",x));},
 async chunk(d){const b=new Uint8Array(d),L=this.parts=this.parts||[];L.push(b.subarray(1));if(L.length>400){this.parts=null;throw Error("too long");}if(b[0])return;this.parts=null;let n=0;for(const q of L)n+=q.length;const a=new Uint8Array(n);n=0;for(const q of L){a.set(q,n);n+=q.length;}await this.got(JSON.parse(await this.unpack(a)));},
 close(){const pc=this.pc,dc=this.dc;this.pc=this.dc=null;try{dc&&dc.close();pc&&pc.close();}catch(e){}clearInterval(this.tm);this.role=null;this.live=0;this.parts=null;this.evs=[];this.way=0;this.last=null;NETP=0;NETF=false;NETG=0;this.them=null;},
 lost(t){const r=this.role,l=this.live;if(!r)return;this.close();if(l&&G){if(r==="host"){msg(t+". The computer leads the other side now");G.paused=false;}else if(!G.over){G.over="left";toMenu();this.page("end",t);}}else this.page("end",t);},
 // ---- what the two tell each other ----
 async got(o){this.ht=performance.now();if(this.role==="guest"){
   if(o.k==="hi"){if(!NAT[o.n]||!MAPS[o.map])return;this.them={n:o.n,g:o.g|0,map:o.map};this.page("pick");}
   else if(o.k==="go")await this.enter(o.g);
   else if(o.k==="st"&&this.live){this.merge(o);this.send({k:"ok"});}}
  else if(this.role==="host"){
   if(o.k==="ok")this.way=Math.max(0,(this.way||0)-1);
   else if(o.k==="ready"&&!this.live){if(!NAT[o.n]||NAT[o.n].s===NAT[this.o.n].s)return;await this.start(o.n,clamp(o.g|0,0,GN[o.n].length-1));}
   else if(o.k==="in"){this.live=1;G.paused=false;}
   else if(this.live&&G&&!G.over)this.exec(o);}},
 // ---- host ----
 json:(o,f)=>JSON.stringify(o,(k,v)=>k!==""&&(k[0]==="_"||f&&f.has(k))?undefined:typeof v==="number"&&v%1?Math.round(v*1000)/1000:v),
 async start(n,g){started=false;await begin(false,null,{n:this.o.n,g:this.o.g,diff:"normal",size:1,map:this.o.map,slots:{e:n}});if(this.role!=="host")return;G.S.e.gen=g;NETP=1;G.paused=true;this.evs=[];msg("Waiting for "+NAT[n].n+" to load the battle");
  this.send('{"k":"go","g":'+this.json(G)+"}");this.tm=setInterval(()=>this.tick(),this.rate);},
 tick(){if(!G||!this.live)return;if((this.way||0)>=2&&performance.now()-(this.wt||0)<4000)return;/* two states are still on their way: a slow line or a slow computer gets fewer */this.way=(this.way||0)+1;if(this.way>2)this.way=1;this.wt=performance.now();const e=this.evs;this.evs=[];
  // the map itself never changes, and what the computer plans is nobody's business
  this.send('{"k":"st","e":'+this.json(e)+',"g":'+this.json(G,G.over?NET.skip1:NET.skip)+"}");if(G.over&&!this.fin){this.fin=1;setTimeout(()=>{this.fin=0;this.close();},1500);}},
 skip:new Set(["M","ai","forests","hist"]),skip1:new Set(["M","ai","forests"]),
 // turn the two sides round, in a live battle or in a state that has come over the line
 flip(g){const o=v=>v==="p"?"e":v==="e"?"p":v,K=q=>{if(!q)return;const a=q.p,b=q.e;if(b===undefined)delete q.p;else q.p=b;if(a===undefined)delete q.e;else q.e=a;};K(g.S);K(g.T);K(g.ai);K(g.mst);
  if(g.T)for(const t of["p","e"])for(const i in g.T[t]&&g.T[t].seen)g.T[t].seen[i].s=o(g.T[t].seen[i].s);for(const k of["regs","blds","planes","shells","objs","zones"])for(const q of g[k]||[])if(q.s)q.s=o(q.s);
  for(const c of g.cities||[]){if(c.o)c.o=o(c.o);if(c.cs)c.cs=o(c.cs);}if(g.m2){if(g.m2.def)g.m2.def=o(g.m2.def);for(const q of g.m2.mn||[])if(q.s)q.s=o(q.s);}for(const h of g.hist||[])if(h.length>2)[h[1],h[2]]=[h[2],h[1]];
  if(g.over==="win")g.over="loss";else if(g.over==="loss")g.over="win";return g;},
 evf(L){for(const e of L)if(e.s==="p"||e.s==="e")e.s=e.s==="p"?"e":"p";return L;},
 // do what the guest has done, with his selection and his mode, as if it were his own screen
 exec(c){if(c.k==="pause"){G.paused=!!c.v;msg(c.v?"The other player has paused the battle":"The battle goes on");hud();return;}if(c.k==="speed"){G.speed=[1,2,3].includes(c.v)?c.v:1;hud();return;}
  const u=c.u;if(!u||u.mode&&/^spawn/.test(u.mode.t))return;const keep={...UI},cx=RN.cx,cy=RN.cy,n=EV.length,pn=PING.length,sn=SND.on,mg=msg,ky={...keys},ne=this.evs.length;
  this.flip(G);VG={p:VG.e,e:VG.p};NETF=true;this.ex=1;msg=()=>{};SND.on=false;
  try{Object.assign(UI,{sel:new Set(u.sel||[]),bld:u.bld||0,tab:u.tab||0,team:null,mode:u.mode||null,tq:u.tq?1:0,fat:+u.fat||0,held:0,go:[],sure:u.sure?[u.sure,performance.now()]:null,net:null});links();
   const P={x:clamp(+c.x||0,-50,W+50),y:clamp(+c.y||0,-50,H+50)};
   if(c.k==="cmd"||c.k==="app"){UI.net={p:c.p,e:c.e};this.pt=P;if(c.k==="cmd")command(0,0,c.r,c.sh);else if(UI.mode)apply(0,0,c.sh);}
   else if(c.k==="btn"){const q=[...commands()[0],...commands()[1]].find(q=>q.id===c.id);if(q)UI.gridDo({net:q,shiftKey:!!c.sh,target:{closest:()=>({dataset:{}})}});}
   else if(c.k==="card"){const d={};for(const k of["w","f","r","q"])if(c.d&&c.d[k]!=null)d[k]=String(c.d[k]);if(!d.f||FN[d.f])UI.cardDo({target:{closest:()=>({dataset:d})}});}
   else if(c.k==="op"){if(OP[c.o])UI.opDo({pointerType:"mouse",target:{closest:()=>({dataset:{o:c.o}})}});}
   else if(c.k==="mini")UI.mmDo({button:2,nx:P.x,ny:P.y,shiftKey:!!c.sh});
   else if(c.k==="key"&&NET.keys(c.key))UI.keyDo({key:c.key,shiftKey:!!c.sh,altKey:!!c.al,repeat:false,target:{},preventDefault(){}});
  }catch(e){console.warn("net order",c.k,e);}
  finally{for(const k in UI)if(!(k in keep))delete UI[k];Object.assign(UI,keep);this.pt=null;this.ex=0;this.flip(G);VG={p:VG.e,e:VG.p};NETF=false;msg=mg;SND.on=sn;RN.cx=cx;RN.cy=cy;PING.length=pn;for(const k in keys)keys[k]=ky[k];this.evf(EV.slice(n));this.evf(this.evs.slice(ne));links();}},
 keys:k=>typeof k==="string"&&(/^[a-z]$/i.test(k)&&!/^[wasd]$/i.test(k)||/^(delete|backspace)$/i.test(k)),
 // ---- guest ----
 async enter(g){this.flip(g);NETF=true;NETG=1;started=false;if(!takeSave(JSON.stringify(g)))throw Error("battle not read");while(!started||!$("load").hidden)await new Promise(r=>setTimeout(r,100));this.live=1;this.at=this.ht=performance.now();this.gap=this.rate;this.last={p:false,v:1};G.paused=false;this.send({k:"in"});msg("You are "+NAT[nat("p")].n+", against "+NAT[nat("e")].n);},
 state:()=>({sel:[...UI.sel],bld:UI.bld,tab:UI.tab,mode:UI.mode,tq:UI.tq?1:0,fat:UI.fat||0,sure:UI.sure&&performance.now()-UI.sure[1]<3000?UI.sure[0]:0}),
 get guest(){return this.role==="guest"&&this.live&&G&&!G.over;},
 merge(o){const N=this.flip(o.g),g=G,now=performance.now();if(N.size!==g.size)return;this.gap=clamp(now-this.at,90,600)*.3+this.gap*.7;this.at=now;
  const byId=L=>new Map(L.map(q=>[q.id,q])),into=(a,b,ex)=>{for(const k in a)if(k[0]!=="_"&&!(k in b)&&!(ex&&ex.has(k)))delete a[k];for(const k in b)if(!(ex&&ex.has(k)))a[k]=b[k];return a;},XY=new Set(["x","y","a","ta"]),go=(a,b)=>{a._f=[a.x,a.y,a.a,a.ta];a._n=[b.x,b.y,b.a,b.ta];into(a,b,XY);if(Math.hypot(a.x-b.x,a.y-b.y)>60||a.a==null){a.x=b.x;a.y=b.y;a.a=b.a;a.ta=b.ta;a._f=a._n;}return a;};
  const R0=byId(g.regs),RM=new Set(["m","x","y"]);g.regs=N.regs.map(r=>{const a=R0.get(r.id);if(!a)return r;const M=a.m.slice();a.m=r.m.map(m=>{let b=-1,d=40;M.forEach((q,i)=>{if(q&&q.u===m.u){const e=Math.hypot(q.x-m.x,q.y-m.y);if(e<d){d=e;b=i;}}});if(b<0)return m;const q=M[b];M[b]=null;return go(q,m);});a._f=[a.x,a.y];a._n=[r.x,r.y];into(a,r,RM);R0.delete(r.id);return a;});
  for(const r of R0.values())if(r.s==="p"&&!r.fake&&!r.done&&!isT(r)&&r.m.length)msg(rd(r).n+" lost",r);
  const B0=byId(g.blds);g.blds=N.blds.map(b=>{const a=B0.get(b.id);B0.delete(b.id);return a?into(a,b):b;});for(const b of B0.values())if(!b.pk&&!b.sold&&(!BL[b.k].def||b.s==="p")&&(b.s==="p"||sees("p",b.x,b.y)))msg((b.s==="p"?"Your ":NAT[nOf(b)].adj+" ")+BL[b.k].n+(b.s==="p"&&b.hp>BL[b.k].hp*.5?" is gone":" destroyed"),b);
  const P0=byId(g.planes);g.planes=N.planes.map(p=>{const a=P0.get(p.id);return a?go(a,p):p;});
  N.cities.forEach((c,i)=>{const a=g.cities[i];if(a&&a.o!==c.o&&c.o)msg(c.n+(c.o==="p"?" captured":" lost to the enemy"),c);if(a)into(a,c);});
  for(const k in N)if(!["regs","blds","planes","cities","paused","speed","e"].includes(k))g[k]=N[k];
  if(this.last.p===g.paused)g.paused=!!N.paused;if(this.last.v===g.speed)g.speed=N.speed;this.last={p:!!g.paused,v:g.speed};
  EV.push(...this.evf(o.e||[]));if(g.over&&!this.fin){this.fin=1;const d=g.over;setTimeout(()=>{this.fin=0;this.close();if(G&&G.over===d)UI.over();},600);}},
 // between two states everything glides to its new place
 glide(dt){const g=G,u=clamp((performance.now()-this.at)/this.gap,0,1.25),A=(a,b)=>{if(b==null||a==null)return b;let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+d*Math.min(1,u);},L=(a,b)=>a+(b-a)*u;g.t+=dt;
  for(const r of g.regs){if(r._n){r.x=L(r._f[0],r._n[0]);r.y=L(r._f[1],r._n[1]);}for(const m of r.m)if(m._n){m.x=L(m._f[0],m._n[0]);m.y=L(m._f[1],m._n[1]);m.a=A(m._f[2],m._n[2]);m.ta=A(m._f[3],m._n[3]);}}
  for(const p of g.planes)if(p._n){p.x=L(p._f[0],p._n[0]);p.y=L(p._f[1],p._n[1]);p.a=A(p._f[2],p._n[2]);}
  for(const q of g.shells)q.t=Math.max(0,q.t-dt);NET.vt=(NET.vt||0)-dt;if(NET.vt<=0){NET.vt=.3;links();vision();}},
 // ---- the page under Multiplayer ----
 page(st,t){const P=$("panel");if(!P||!this.show)return;if(st==="on"&&this.role==="host"){const s=$("nst");if(s)s.textContent="Connected. The other player is choosing a nation.";return;}if(st==="on")return;
  P.hidden=false;const back="<div class='acts'><button class='big' id='cl'>Back</button></div>",H=h=>{P.innerHTML="<h2>Play a friend</h2>"+h+back;$("cl").onclick=()=>{if(!this.live)this.close();P.hidden=true;};P.scrollTop=0;},err=e=>{const s=$("nst");if(s)s.textContent=e.message||String(e);},
   nat_=(L,v)=>"<div class='pk s3' id='nn'>"+L.map(k=>"<button data-v='"+k+"' class='"+(k===v?"on":"")+"'>"+NAT[k].n+"<small>"+NAT[k].s+"</small></button>").join("")+"</div>",gen_=(n,g)=>"<h3>General</h3><div class='pk' id='ng'>"+GN[n].map((q,i)=>"<button data-v='"+i+"' class='"+(i===g?"on":"")+"'>"+q.n+"<small>"+q.ops.slice(0,3).map(k=>OP[k][0]).join(", ")+"</small></button>").join("")+"</div>",
   pick=(id,f)=>{$(id).onclick=e=>{const b=e.target.closest("button");if(b)f(b.dataset.v);};},copy=(b,a)=>{$(b).onclick=()=>{const q=$(a);q.select();(navigator.clipboard?navigator.clipboard.writeText(q.value):Promise.reject()).catch(()=>document.execCommand("copy")).then(()=>$(b).textContent="Copied");};};
  if(st==="end"){H("<p></p><div class='acts'><button class='big' id='na'>Try again</button></div>");P.querySelector("p").textContent=t+".";$("na").onclick=()=>this.page();return;}
  if(st==="host"){const o=this.o,M=MAPORD.filter(k=>MAPS[k]&&!MAPS[k].ld);if(!M.includes(o.map))o.map=M[0];H("<p>Choose your nation and the battlefield. Your friend chooses a nation of the other side.</p>"+nat_(Object.keys(NAT),o.n)+gen_(o.n,o.g)+"<h3>Battlefield</h3><p><select id='nm'>"+M.map(k=>"<option value='"+k+"'"+(k===o.map?" selected":"")+">"+MAPS[k].n+"</option>").join("")+"</select></p><div class='acts'><button class='big' id='ni'>Make an invite code</button></div>");
   pick("nn",v=>{o.n=v;o.g=0;this.page("host");});pick("ng",v=>{o.g=+v;this.page("host");});$("nm").onchange=e=>{o.map=e.target.value;};
   $("ni").onclick=async()=>{const b=$("ni");b.disabled=true;b.textContent="One moment";try{const c=await this.invite();H("<h3>1. Send this code to your friend</h3><textarea id='nc' class='nco' readonly></textarea><div class='acts'><button class='big' id='ncb'>Copy the code</button></div><h3>2. Paste the reply code here</h3><textarea id='nr' class='nco' placeholder='The code your friend sends back'></textarea><div class='acts'><button class='big' id='nrb'>Connect</button></div><p id='nst'></p><p>Keep this page open while you wait.</p>");$("nc").value=c;copy("ncb","nc");$("nrb").onclick=()=>{$("nst").textContent="Connecting";this.accept($("nr").value).catch(err);};}catch(e){this.page("end",e.message||"The invite could not be made");}};return;}
  if(st==="join"){H("<h3>1. Paste the invite code</h3><textarea id='nr' class='nco' placeholder='The code your friend sent you'></textarea><div class='acts'><button class='big' id='nrb'>Make a reply code</button></div><p id='nst'></p><div id='n2' hidden><h3>2. Send this reply back</h3><textarea id='nc' class='nco' readonly></textarea><div class='acts'><button class='big' id='ncb'>Copy the code</button></div><p>When your friend has pasted it, you can choose your nation here.</p></div>");$("nrb").onclick=async()=>{$("nst").textContent="One moment";try{const c=await this.join($("nr").value);$("nc").value=c;$("n2").hidden=false;$("nst").textContent="";copy("ncb","nc");}catch(e){err(e);}};return;}
  if(st==="pick"){const L=Object.keys(NAT).filter(k=>NAT[k].s!==NAT[this.them.n].s),o=this.me=this.me&&L.includes(this.me.n)?this.me:{n:L[0],g:0};H("<p>Connected. Your friend plays "+NAT[this.them.n].n+" on "+MAPS[this.them.map].n+". Choose your nation.</p>"+nat_(L,o.n)+gen_(o.n,o.g)+"<div class='acts'><button class='big' id='ngo'>Start the battle</button></div><p id='nst'></p>");pick("nn",v=>{this.me={n:v,g:0};this.page("pick");});pick("ng",v=>{o.g=+v;this.page("pick");});$("ngo").onclick=()=>{$("ngo").disabled=true;$("nst").textContent="Your friend's computer is setting up the battle";this.send({k:"ready",n:o.n,g:o.g});};return;}
  H("<p>A battle of one against one over the internet. There is no server and no account: you swap two codes by text or chat, and your computers talk to each other directly. That also means that each of you can see the other's internet address, so play with people you know.</p><div class='pk s2' id='nq'><button data-v='host'>Invite a friend<small>You choose the battlefield, and your computer runs the battle</small></button><button data-v='join'>Join a friend<small>You have been sent an invite code</small></button></div>");pick("nq",v=>this.page(v));}};
{const s0=step;step=function(dt){if(NET.role==="guest"&&NET.live){NET.glide(dt);return;}return s0(dt);};
 const pu=EV.push;EV.push=function(...a){if(NET.role==="host"&&NET.live)NET.evs.push(...a.map(e=>({...e})));return pu.apply(this,a);};
 const tp=toMap;toMap=function(a,b){return NET.pt?{...NET.pt}:tp(a,b);};const hd=hud;hud=function(){if(!NET.ex)hd();};
 // what the guest does goes over the line before it happens on his own screen
 const tell=(k,o)=>NET.send({k,u:NET.state(),...o}),at=(a,b)=>{const p=tp(a,b),q=s=>(pickBadge(a,b,s)||{}).id||0;return{x:p.x,y:p.y,p:q("p"),e:q("e")};};let deep=0;
 const c0=command;command=function(a,b,r,sh){if(NET.guest&&!deep)tell("cmd",{...at(a,b),r:r?1:0,sh:sh?1:0});deep++;try{return c0(a,b,r,sh);}finally{deep--;}};
 const a0=apply;apply=function(a,b,sh){if(NET.guest&&!deep&&UI.mode)tell("app",{...at(a,b),sh:sh?1:0});deep++;try{return a0(a,b,sh);}finally{deep--;}};
 const on=(t,f)=>document.addEventListener(t,e=>{if(NET.guest&&e.target&&e.target.closest)f(e);},true);
 on("click",e=>{let b=e.target.closest("#grid .gb");if(b){const q=TB[+b.dataset.i];if(q&&!UI.held&&(!q.no||e.shiftKey||UI.tq))tell("btn",{id:q.id,sh:e.shiftKey?1:0});return;}b=e.target.closest("#cards button");if(b)tell("card",{d:{...b.dataset}});});
 on("pointerdown",e=>{const b=e.target.closest(".op");if(b&&b.closest("#ops")){tell("op",{o:b.dataset.o});return;}if(e.button===2&&e.target.closest("#mini")&&UI.mk){const r=$("mini").getBoundingClientRect(),[k,ox,oy,S]=UI.mk,u=(e.clientX-r.left)/r.width*S-S/2,v=(e.clientY-r.top)/r.height*S-S/2;tell("mini",{x:((u+v)*.7071+S/2-ox)/k,y:((v-u)*.7071+S/2-oy)/k,sh:e.shiftKey?1:0});}});
 addEventListener("keydown",e=>{if(NET.guest&&playing()&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!/^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName||"")&&NET.keys(e.key))tell("key",{key:e.key,sh:e.shiftKey?1:0,al:e.altKey?1:0});},true);
 // pause and speed are for both
 setInterval(()=>{if(!NET.guest||!NET.last)return;if(!!G.paused!==NET.last.p){NET.last.p=!!G.paused;NET.send({k:"pause",v:NET.last.p});}if(G.speed!==NET.last.v){NET.last.v=G.speed;NET.send({k:"speed",v:G.speed});}},80);
 // nothing heard for a while: the other one is gone
 setInterval(()=>{if(NET.live&&NET.role&&G&&!G.over&&performance.now()-NET.ht>20000)NET.lost(NET.role==="host"?"The other player is gone":"The connection is lost");},1000);addEventListener("pagehide",()=>{if(NET.role)NET.close();});
 // another battle ends the connection
 const b0=begin;begin=async function(...a){if(NET.role&&NET.live)NET.close();return b0(...a);};
 const p0=pages;pages=function(p){if(p==="multi"&&NET.show){NET.page();return;}return p0(p);};}
