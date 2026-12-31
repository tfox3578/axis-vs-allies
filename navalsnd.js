// Naval sounds, made the same way as the rest (sound.js: FXW table of generators, played with SND.fx). Load after sound.js.
// Guns: nv_main (battleship turret, the loudest thing in the game), nv_mid (cruiser), nv_five (destroyer and secondary guns),
// nv_bofors and nv_oerlikon (light anti-aircraft, fired in bursts like machine guns). Shells do not whistle; falling bombs use the game's own "fall".
// Selecting: SND.nvSelect(ship) plays a 2 second battle stations alarm for a warship and flight deck noise for a carrier,
// then calls SND.nvVoice(nation, class) if a later run has set it (voice lines in each navy's language).
(()=>{if(typeof FXW==="undefined"||typeof FXT==="undefined")return;const{mk,nz,hit,swp,dec,bell,flat}=FXT,P=6.28318530718,clip=(o,k)=>{for(let i=0;i<o.length;i++)o[i]=Math.tanh(o[i]*k);};
Object.assign(FXW,{
  // a triple turret: the crack, a blow you feel, and a roll that goes on for seconds across the water
  nv_main:[mk(4.2,(o,sr,N,r)=>{for(const t of[0,.05,.1]){nz(o,sr,r,t,.07,250,5200,dec(.012),3);nz(o,sr,r,t,3.4,18,360,(u,s)=>Math.min(1,s*500)*Math.exp(-s/.34),13);swp(o,sr,t,1.5,u=>64-40*u,dec(.36),5);swp(o,sr,t,.6,u=>120-70*u,dec(.12),2.4);}nz(o,sr,r,.2,3.9,16,120,(u,s)=>Math.min(1,s*5)*Math.exp(-s/1.1),10);for(let i=0;i<14;i++)nz(o,sr,r,.6+Math.abs(r())*2.6,.3,30,260,bell,1.6*Math.abs(r()));clip(o,.36);}),2],
  // big shells going over: a deep rush of torn air that swells, passes and falls away. No whistle in it
  nv_whoosh:[mk(1.9,(o,sr,N,r)=>{const W=(p,w)=>(u,s)=>{const d=s-p;return Math.exp(-(d*d)/(d<0?w*w:w*w*2.6));};for(let i=0;i<3;i++){const p=.62+i*.09+Math.abs(r())*.03;nz(o,sr,r,0,1.9,22,150,W(p,.17),13);nz(o,sr,r,0,1.9,120,620,W(p,.11),5.5);nz(o,sr,r,0,1.9,500,2100,W(p-.03,.06),1.5);swp(o,sr,Math.max(0,p-.4),1.1,u=>74-44*u,(u,s)=>Math.sin(Math.PI*u)**2*(.8+.2*Math.sin(P*19*s)),3.4);}clip(o,.4);}),2],
  nv_mid:[mk(2.4,(o,sr,N,r)=>{for(const t of[0,.04,.08]){nz(o,sr,r,t,.05,400,6500,dec(.009),2.6);nz(o,sr,r,t,1.9,28,520,(u,s)=>Math.min(1,s*600)*Math.exp(-s/.17),9);swp(o,sr,t,.8,u=>92-55*u,dec(.18),3.2);}nz(o,sr,r,.15,2.1,22,170,(u,s)=>Math.min(1,s*8)*Math.exp(-s/.55),6);clip(o,.42);}),2],
  nv_five:[mk(1.5,(o,sr,N,r)=>{nz(o,sr,r,0,.04,700,8500,dec(.007),3.2);nz(o,sr,r,0,1.2,40,800,(u,s)=>Math.min(1,s*800)*Math.exp(-s/.1),8);swp(o,sr,0,.45,u=>135-80*u,dec(.1),2.6);nz(o,sr,r,.1,1.3,30,220,(u,s)=>Math.min(1,s*10)*Math.exp(-s/.35),4);clip(o,.45);}),3],
  // 40 mm: slow heavy thumps, two a second from each barrel
  nv_bofors:[mk(1.0,(o,sr,N,r)=>{for(let i=0;i<4;i++){const t=i*.21+Math.abs(r())*.015;nz(o,sr,r,t,.03,600,7000,dec(.006),2.4);nz(o,sr,r,t,.19,60,1100,(u,s)=>Math.min(1,s*900)*Math.exp(-s/.045),6);swp(o,sr,t,.14,u=>170-90*u,dec(.04),2);}clip(o,.5);}),3],
  // 20 mm: a fast hard hammering
  nv_oerlikon:[mk(.62,(o,sr,N,r)=>{for(let i=0;i<5;i++){const t=i*.118+Math.abs(r())*.008;nz(o,sr,r,t,.02,900,8500,dec(.004),2.4);nz(o,sr,r,t,.1,110,1800,(u,s)=>Math.min(1,s*1200)*Math.exp(-s/.022),4.5);swp(o,sr,t,.07,u=>240-110*u,dec(.02),1.4);}clip(o,.55);}),3],
  nv_splash:[mk(1.9,(o,sr,N,r)=>{nz(o,sr,r,0,.5,60,700,(u,s)=>Math.min(1,s*300)*Math.exp(-s/.1),4);nz(o,sr,r,.05,1.8,500,5200,(u,s)=>Math.min(1,s*6)*Math.exp(-s/.5),1.5);nz(o,sr,r,.5,1.3,1500,7500,bell,.5);}),3],
  // an aircraft opening up on deck and rolling
  nv_deck:[mk(2.4,(o,sr,N,r)=>{swp(o,sr,0,2.4,u=>62+70*u,(u,t)=>flat(u)*(.5+.5*u)*(.7+.3*Math.sin(P*17*t)),1.2,[1,.7,.5,.4,.3,.2]);nz(o,sr,r,0,2.4,200,2400,(u,t)=>flat(u)*(.3+.7*u),.9);}),2],
  // battle stations: the general alarm, a hard gong struck twice a second for two seconds, over a klaxon
  nv_alarm:[mk(2.0,(o,sr,N,r)=>{for(let i=0;i<8;i++){const t=i*.25;hit(o,sr,t,[620,1245,1880,2520],.09,1,1);nz(o,sr,r,t,.02,1500,7000,dec(.004),.8);}swp(o,sr,0,2,u=>438,(u,t)=>flat(u)*.22*(Math.sin(P*4*t)>0?1:.25),1,[1,.55,.6,.3,.35]);}),1],
  // carrier picked: engines warming on the flight deck, a bosun's pipe, the lift bell
  nv_air:[mk(2.6,(o,sr,N,r)=>{swp(o,sr,0,2.6,u=>58+10*Math.sin(u*9),(u,t)=>flat(u)*(.75+.25*Math.sin(P*14*t)),1,[1,.8,.55,.4,.3,.22]);swp(o,sr,.1,2.5,u=>71+6*Math.sin(u*7+1),(u,t)=>flat(u)*(.7+.3*Math.sin(P*11*t)),.7,[1,.7,.5,.3]);nz(o,sr,r,0,2.6,250,2600,flat,.55);swp(o,sr,.35,.9,u=>u<.45?2350:u<.55?2350+7000*(u-.45):3050,(u)=>flat(u)*.16,1);for(const t of[1.6,1.85])hit(o,sr,t,[1320,2650,3980],.06,.22,1);}),1],
  // critical hits. A magazine: one enormous crack and a blow, then a long rumble with wreckage coming down
  nv_crit_ammo:[mk(6,(o,sr,N,r)=>{nz(o,sr,r,0,.09,200,9000,dec(.014),5);nz(o,sr,r,0,5.5,14,300,(u,s)=>Math.min(1,s*600)*Math.exp(-s/.6),16);swp(o,sr,0,2.6,u=>52-34*u,dec(.6),7);nz(o,sr,r,.3,5.6,14,110,(u,s)=>Math.min(1,s*3)*Math.exp(-s/1.7),13);for(let i=0;i<34;i++)nz(o,sr,r,.9+Math.abs(r())*4.2,.12,150,2400,dec(.03),1.3*Math.abs(r()));clip(o,.3);}),1],
  // aviation fuel: a soft heavy whoomp, then another and another, and the roar of the fire
  nv_crit_avgas:[mk(6,(o,sr,N,r)=>{for(const t of[0,.55,1.2,2.1]){nz(o,sr,r,t,2.6,20,420,(u,s)=>Math.min(1,s*14)*Math.exp(-s/.5),9);swp(o,sr,t,1.4,u=>70-36*u,(u,s)=>Math.min(1,s*20)*Math.exp(-s/.4),4);}nz(o,sr,r,.2,5.8,90,1900,(u,s)=>Math.min(1,s*1.2)*(1-u*.6)*(.75+.25*Math.sin(P*9*s)),2.6);clip(o,.34);}),1],
  // fuel oil: a dull deep thud from below the waterline, steam, then a low steady roar
  nv_crit_oil:[mk(6,(o,sr,N,r)=>{nz(o,sr,r,0,3.5,14,220,(u,s)=>Math.min(1,s*200)*Math.exp(-s/.55),14);swp(o,sr,0,2,u=>46-26*u,dec(.5),6);nz(o,sr,r,.25,2.2,1800,8000,(u,s)=>Math.min(1,s*5)*Math.exp(-s/.7),.9);nz(o,sr,r,.4,5.6,50,700,(u,s)=>Math.min(1,s*1.5)*(1-u*.5)*(.8+.2*Math.sin(P*6*s)),3.4);clip(o,.34);}),1]});
if(typeof SND!=="undefined")Object.assign(SND,{nvVoice:null,
  nvSelect(s){if(!s)return;const cv=s.k==="carrier";this.fx(cv?"nv_air":"nv_alarm",null,null,cv?.5:.45,.4);if(this.nvVoice)try{this.nvVoice(s.n,s.k,s);}catch(e){}}});
})();
