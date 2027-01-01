// Jungle scenery: Southeast Asia and the Southwest Pacific. Loaded after scenery.js and towns.js; the maps are in jungledata.js.
// Plants (coconut, nipa, jungle trees with buttress roots, banyan, bamboo, banana, taro, kunai grass, mangrove, rubber), how they are planted,
// the painted ground (beach, reef, paddies, airstrips, swamp, tailing ponds), the sea with its surf, still water, village styles and props.
// Everything new is named jg_. Existing functions are wrapped here rather than changed: sc_forest, sc_water, sc_mountains.

// ---------- pictures for the plants: cells 32 and up of the sheet ----------
Object.assign(SC_CELL,{cfrond:32,bleaf:33,banl:34,taro:35,kunai:36,bamb:37,culm:38,lian:39,jleaf:40,pand:41});
function jg_atlas(cell,g,r,ink,blob){
  const leaf=(x,y,a,l,w,l0,wm)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=ink(l0,wm);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();g.strokeStyle=ink(Math.min(1,l0+.2),wm);g.lineWidth=1.2;g.beginPath();g.moveTo(1,0);g.lineTo(l*.94,0);g.stroke();g.restore();};
  // coconut frond from above: stem from left to right, long narrow leaflets swept toward the tip
  cell("cfrond",()=>{for(let p=0;p<2;p++)for(let i=0;i<46;i++){const t=.03+i/46*.96,x=5+t*118,L=(16+34*Math.pow(Math.sin(Math.PI*Math.pow(t,.62)),.8))*(.85+r()*.3);for(const s of[-1,1]){g.strokeStyle=ink(p?.6+r()*.38:.3+r()*.14,r()-.5);g.lineWidth=p?1.9:3.8;g.lineCap="round";g.beginPath();g.moveTo(x,64);g.quadraticCurveTo(x+L*.3,64+s*L*.55,x+L*.5,64+s*L);g.stroke();}}g.strokeStyle=ink(.7,.7);g.lineWidth=3;g.beginPath();g.moveTo(2,64);g.lineTo(124,64);g.stroke();});
  // big glossy leaves in a cluster, and a finer cluster for the high crowns
  cell("bleaf",()=>{for(let p=0;p<3;p++){const n=p===0?36:p===1?28:18;for(let i=0;i<n;i++){const a=r()*TAU,d=Math.pow(r(),.6)*(p?38:44),l=20+r()*12;leaf(64+Math.cos(a)*d-Math.cos(a)*l*.3,64+Math.sin(a)*d-Math.sin(a)*l*.3,a+(r()-.5)*.9,l,5.5+r()*3,p===0?.32+r()*.14:p===1?.52+r()*.18:.76+r()*.22,r()-.4);}}});
  cell("jleaf",()=>{for(let p=0;p<3;p++){const n=p===0?96:p===1?72:46;for(let i=0;i<n;i++){const a=r()*TAU,lob=1+.18*Math.sin(a*4+1),d=Math.pow(r(),.55)*48*lob*(p?.88:1);leaf(64+Math.cos(a)*d,64+Math.sin(a)*d,r()*TAU,10+r()*7,3+r()*1.8,p===0?.3+r()*.14:p===1?.5+r()*.2:.74+r()*.24,r()-.4);}}});
  // one banana leaf: a long paddle torn by the wind
  cell("banl",()=>{const hh=x=>30*Math.sin(Math.PI*Math.pow(Math.max(0,(x-4)/120),.75));for(let p=0;p<2;p++){g.fillStyle=ink(p?.72:.4,-.1);const e=p?0:3;g.beginPath();g.moveTo(4,64);g.bezierCurveTo(30,64-34-e,96,64-30-e,124,64);g.bezierCurveTo(96,64+30+e,30,64+34+e,4,64);g.fill();}
    for(let x=12;x<120;x+=3.2){g.strokeStyle=ink(.55+r()*.3,-.1,.6);g.lineWidth=1;for(const s of[-1,1]){g.beginPath();g.moveTo(x,64);g.lineTo(x+5,64+s*hh(x));g.stroke();}}
    g.globalCompositeOperation="destination-out";for(let i=0;i<9;i++){const x=22+r()*92,s=r()<.5?-1:1,h=hh(x);g.beginPath();g.moveTo(x-1.5,64+s*(h+5));g.lineTo(x+1.2,64+s*h*(.25+r()*.4));g.lineTo(x+3.6,64+s*(h+5));g.fill();}g.globalCompositeOperation="source-over";
    g.strokeStyle=ink(.9,.5);g.lineWidth=2.6;g.beginPath();g.moveTo(2,64);g.lineTo(122,64);g.stroke();});
  // taro and other heart-shaped leaves seen from above
  cell("taro",()=>{for(let p=0;p<2;p++)for(let i=0;i<7;i++){const a=i/7*TAU+r()*.5,d=18+r()*14,l=28+r()*10,k=p?1:1.12;g.save();g.translate(64+Math.cos(a)*d,64+Math.sin(a)*d);g.rotate(a);g.fillStyle=ink(p?.62+r()*.3:.34,r()-.5);g.beginPath();g.moveTo(-l*.3*k,0);g.bezierCurveTo(-l*.5*k,-l*.5*k,l*.25,-l*.42*k,l*.55*k,0);g.bezierCurveTo(l*.25,l*.42*k,-l*.5*k,l*.5*k,-l*.3*k,0);g.fill();
      if(p){g.strokeStyle=ink(.95,.2,.7);g.lineWidth=1.2;g.beginPath();g.moveTo(-l*.2,0);g.lineTo(l*.48,0);for(const s of[-1,1]){g.moveTo(-l*.05,0);g.lineTo(l*.2,s*l*.24);}g.stroke();}g.restore();}});
  // kunai: tall coarse grass with pale plumes
  cell("kunai",()=>{for(let p=0;p<2;p++)for(let i=0;i<64;i++){const x=64+(r()-.5)*70,h=70+r()*50,tx=x+(r()-.5)*56;g.strokeStyle=ink(p?.62+r()*.36:.4+r()*.16,r()*.7);g.lineWidth=p?1.8:3.2;g.lineCap="round";g.beginPath();g.moveTo(x,127);g.quadraticCurveTo(x+(tx-x)*.2,127-h*.65,tx,127-h);g.stroke();if(p&&r()<.3){g.strokeStyle=ink(.98,1,.9);g.lineWidth=2.6;g.beginPath();g.moveTo(tx,127-h);g.lineTo(tx+(tx-x)*.12,127-h-8);g.stroke();}}});
  // bamboo: sprays of narrow leaves on thin twigs, and the jointed cane
  cell("bamb",()=>{for(let p=0;p<2;p++)for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.33+(r()-.5)*.2,L=44+r()*16;let x=64,y=122;for(let j=0;j<7;j++){const t=j/7,nx=64+Math.cos(a)*L*(t+.14),ny=122+Math.sin(a)*L*(t+.14)+t*t*14;if(!p){g.strokeStyle=ink(.42,.6);g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();}x=nx;y=ny;for(const s of[-1,1])leaf(x,y,a+s*(.7+r()*.5)+.3*s*t,11+r()*7,p?2.1:2.9,p?.62+r()*.36:.36+r()*.12,r()-.3);}}});
  cell("culm",()=>{g.fillStyle=ink(.74,.1);g.fillRect(0,0,128,128);for(let x=0;x<128;x+=4){g.fillStyle=ink(.62+r()*.24,r()*.4,.5);g.fillRect(x,0,3,128);}for(let j=0;j<6;j++){const y=j*21.3+6;g.fillStyle=ink(.3,.2);g.fillRect(0,y,128,2.6);g.fillStyle=ink(.95,.3);g.fillRect(0,y+2.6,128,2.2);}});
  // lianas hanging from the top edge
  cell("lian",()=>{for(let p=0;p<2;p++)for(let i=0;i<13;i++){const x=8+r()*112,l=50+r()*72,sw=(r()-.5)*18;if(!p){g.strokeStyle=ink(.34,.5);g.lineWidth=1.5;g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+sw,l*.5,x+sw*.4,l);g.stroke();}for(let j=0;j<11;j++){const t=j/11;leaf(x+sw*(2*t*(1-t)+.4*t*t)+(r()-.5)*5,3+l*t,1.1+r()*1.1,7+r()*4,p?2.4:3.2,p?.6+r()*.38:.34+r()*.14,r()-.3);}}});
  // sword leaves arching out of one root: pandanus, young palms
  cell("pand",()=>{for(let p=0;p<2;p++)for(let i=0;i<26;i++){const a=-Math.PI/2+(r()-.5)*2.5,L=60+r()*50,x1=64+Math.cos(a)*L*.55,y1=126+Math.sin(a)*L*.62,x2=64+Math.cos(a)*L,y2=126+Math.sin(a)*L*.62+Math.abs(Math.cos(a))*L*.34;g.strokeStyle=ink(p?.6+r()*.38:.34+r()*.14,r()-.5);g.lineWidth=p?2.6:5;g.lineCap="round";g.beginPath();g.moveTo(64+(r()-.5)*8,127);g.quadraticCurveTo(x1,y1,x2,Math.min(126,y2));g.stroke();}});}

// ---------- the plants ----------
Object.assign(SC_TREE,{
 // coconut palm: a slender grey stem that never grows quite straight, a head of long fronds, old ones hanging
 coco(b,r,lt,o={}){const H=(o.h||9.4)+r()*3,ln=o.lean==null?1+r()*2.2:o.lean+r()*1.5,a=o.lean==null?r()*TAU:0,dx=Math.cos(a)*ln,dz=Math.sin(a)*ln,col=sc_c(o.col||"#5a8238"),R=[],n=lt?4:5;
  for(let i=0;i<=n;i++){const t=i/n,q=t*t*(1.6-.6*t);R.push([dx*q,H*t,dz*q,(i===0?.46:.3)-.1*t]);}b.tube(R,lt?5:6,"ring",[.74,.7,.62]);
  const X=dx,Z=dz,nf=lt?10:15,L=5+r()*.9;
  for(let i=0;i<nf;i++){const fa=i/nf*TAU+r()*.4,cx=Math.cos(fa),cz=Math.sin(fa),k=i%3,up=k===0?2.6+r()*.7:k===1?1.3+r()*.5:.3+r()*.4,dr=k===0?.2+r()*.7:k===1?1.7+r()*.9:3+r()*1.2,l=L*(k===0?.78:k===1?1:.92);
    b.strip([X,H,Z],[X+cx*l*.5,H+up,Z+cz*l*.5],[X+cx*l,H+up-dr,Z+cz*l],k===2?.7:.82,"cfrond",col,k===2?.6:.78,k===0?1.2:1.05);}
  if(!lt)for(let i=0;i<2;i++){const fa=i*3.1+r(),cx=Math.cos(fa),cz=Math.sin(fa);b.strip([X,H-.2,Z],[X+cx*1.1,H-.9,Z+cz*1.1],[X+cx*1.5,H-3,Z+cz*1.5],.6,"cfrond",sc_c("#a8935c"),.8,.9);}
  b.core([X,H-.05,Z],.55,.5,.55,"ring",sc_c("#7a6a3a"));},
 // the palm that leans out over the beach
 cocol(b,r,lt){SC_TREE.coco(b,r,lt,{lean:3.4,h:8.2});},
 // a giant of the high forest: pale straight stem on buttress roots, the crown far up
 jtall(b,r,lt){const H=12.5+r()*4,lx=(r()-.5)*.9,lz=(r()-.5)*.9,bk=sc_c("#9a9080"),col=sc_c("#4a7430");b.tube([[0,0,0,.62],[lx*.2,2.6,lz*.2,.42],[lx*.6,H*.6,lz*.6,.34],[lx,H,lz,.24]],lt?5:6,"bark",bk);
  const nb=lt?3:4,a0=r()*TAU;for(let i=0;i<nb;i++){const a=a0+i/nb*TAU+(r()-.5)*.4,d=1.5+r()*.7;b.tube([[Math.cos(a)*d,0,Math.sin(a)*d,.1],[Math.cos(a)*d*.42,1.1+r()*.5,Math.sin(a)*d*.42,.2],[lx*.2,3.2+r(),lz*.2,.2]],3,"bark",bk);}
  const n=3;for(let i=0;i<n;i++){const a=a0+i/n*TAU+(r()-.5)*.6,d=2.1+r()*1.2,c=[lx+Math.cos(a)*d,H+.6+r()*1.6,lz+Math.sin(a)*d],R=2.9+r()*.7;b.tube([[lx,H-1.6,lz,.17],[c[0],c[1]-.5,c[2],.06]],3,"bark",bk);b.crown(r,c,R,R*.62,R,lt?5:6,1.85,["jleaf","leaf2"],col,{lo:-.25,top:1.2});}
  b.crown(r,[lx,H+2.4+r()*.6,lz],2.6,1.7,2.6,lt?4:5,1.9,["jleaf","leaf"],col,{lo:.05,top:1.25});
  if(!lt)for(let i=0;i<1;i++){const a=r()*TAU,d=2.6+r();b.card([lx+Math.cos(a)*d,H-1.6,lz+Math.sin(a)*d],[-Math.sin(a)*1.2,0,Math.cos(a)*1.2],[0,2.2,0],"lian",[Math.cos(a)*.7,.5,Math.sin(a)*.7],sc_c("#55782f"),.7,1);}},
 // tree of the middle storey: a dense dark crown of big leaves, a liana or two
 jmid(b,r,lt){const H=4.6+r()*2.4,lx=(r()-.5)*.8,lz=(r()-.5)*.8,bk=sc_c("#857868"),col=sc_c("#416e2d");b.tube([[0,0,0,.44],[lx*.4,H*.5,lz*.4,.32],[lx,H,lz,.26]],5,"bark",bk);
  const n=lt?2:3,a0=r()*TAU;for(let i=0;i<n;i++){const a=a0+i/n*TAU+(r()-.5)*.5,d=1.5+r(),c=[lx+Math.cos(a)*d,H+1.8+r()*1.4,lz+Math.sin(a)*d],R=2.4+r()*.7;b.tube([[lx,H-.1,lz,.18],[c[0],c[1]-.5,c[2],.06]],3,"bark",bk);b.crown(r,c,R,R*.74,R,lt?5:6,1.7,["bleaf","leaf","jleaf"],col,{lo:-.35,top:1.15});}
  b.crown(r,[lx,H+3.3+r()*.6,lz],2.3,1.6,2.3,lt?4:5,1.7,["bleaf","jleaf"],col,{lo:.05,top:1.2});
  if(!lt){const a=r()*TAU;b.card([lx+Math.cos(a)*2.4,H+.2,lz+Math.sin(a)*2.4],[-Math.sin(a)*1.1,0,Math.cos(a)*1.1],[0,1.7,0],"lian",[Math.cos(a)*.7,.5,Math.sin(a)*.7],sc_c("#55782f"),.7,1);}},
 // banyan: several stems grown together, a very wide crown, roots dropping from the limbs
 banyan(b,r,lt){const H=3.6+r()*1.2,bk=sc_c("#8a7f70"),col=sc_c("#3f6c2f");for(let i=0;i<3;i++){const a=i*2.1+r()*.5;b.tube([[Math.cos(a)*.5,0,Math.sin(a)*.5,.4],[Math.cos(a+.8)*.3,H*.55,Math.sin(a+.8)*.3,.3],[0,H,0,.3]],5,"bark",bk);}
  const n=lt?3:5,a0=r()*TAU;for(let i=0;i<n;i++){const a=a0+i/n*TAU+(r()-.5)*.4,d=3+r()*1.4,c=[Math.cos(a)*d,H+1.9+r()*1.2,Math.sin(a)*d],R=2.8+r()*.6;b.tube([[0,H-.2,0,.24],[c[0]*.6,c[1]-1.5,c[2]*.6,.15],[c[0],c[1]-.4,c[2],.07]],4,"bark",bk);b.crown(r,c,R,R*.6,R,lt?5:7,1.7,["jleaf","leaf"],col,{lo:-.3,top:1.18});
    if(!lt||i%2===0){const e=.55+r()*.25;b.tube([[c[0]*e+(r()-.5)*.3,0,c[2]*e+(r()-.5)*.3,.1],[c[0]*e,c[1]-1.6,c[2]*e,.07]],3,"bark",bk);}}
  b.crown(r,[0,H+3.2,0],2.8,1.7,2.8,lt?5:7,1.8,["jleaf","leaf2"],col,{lo:.05,top:1.2});},
 // a clump of bamboo: canes arching outward, leaves at the top
 bamboo(b,r,lt){const n=lt?5:7,col=sc_c("#688f3a"),cc=[.56,.68,.32];for(let i=0;i<n;i++){const a=i/n*TAU+r()*.6,d0=.2+r()*.5,H=6.5+r()*3.5,out=1.6+r()*2.2,cx=Math.cos(a),cz=Math.sin(a);
    b.tube([[cx*d0,0,cz*d0,.1],[cx*(d0+out*.25),H*.55,cz*(d0+out*.25),.085],[cx*(d0+out*.7),H*.9,cz*(d0+out*.7),.05],[cx*(d0+out*1.15),H,cz*(d0+out*1.15),.02]],3,"culm",cc);
    const px=cx*(d0+out*.75),pz=cz*(d0+out*.75);b.card([px+cx*.5,H*.86,pz+cz*.5],[-cz*1.25,0,cx*1.25],[cx*.9,1.25,cz*.9],"bamb",[cx*.5,.8,cz*.5],col,.75,1.1);
    b.card([cx*(d0+out*.4),H*.6,cz*(d0+out*.4)],[-cz*1.2,0,cx*1.2],[cx*.5,1.3,cz*.5],"bamb",[cx*.6,.7,cz*.6],col,.6,.95);if(!lt)b.card([px,H*.8,pz],[cx*1.2,0,cz*1.2],[-cz*.3,1.2,cx*.3],"bamb",[-cz*.5,.8,cx*.5],col,.7,1.05);}
  b.core([0,.5,0],.7,.5,.7,"core",sc_c("#4a6630"));},
 // banana plant
 bushb(b,r,lt){const H=1.9+r()*.8,col=sc_c("#63953a");b.tube([[0,0,0,.26],[.05,H,0,.17]],5,"culm",[.5,.62,.3]);const n=lt?5:7;for(let i=0;i<n;i++){const a=i/n*TAU+r()*.5,cx=Math.cos(a),cz=Math.sin(a),L=2.1+r()*.7,up=i%2?1.5+r()*.5:.8+r()*.4,dr=i%2?.5:1.3+r()*.6;b.strip([.05,H,0],[.05+cx*L*.5,H+up,cz*L*.5],[.05+cx*L,H+up-dr,cz*L],.92,"banl",col,.7,1.12);}},
 // broad-leaved undergrowth: taro, wild ginger, young palms
 bushj(b,r,lt){const col=sc_c("#508032"),n=lt?2:3;for(let i=0;i<n;i++){const a=r()*TAU,x=i?(r()-.5)*1.6:0,z=i?(r()-.5)*1.6:0,s=1+r()*.5,y=.55+i*.3+r()*.2;b.card([x,y,z],[Math.cos(a)*s,.12,Math.sin(a)*s],[-Math.sin(a)*s,.14,Math.cos(a)*s],"taro",[0,1,0],col,.75,1.1);}
  const a=r()*TAU;b.card([0,.8,0],[Math.cos(a)*1.1,0,Math.sin(a)*1.1],[0,.8,0],"pand",[Math.sin(a)*.4,.8,Math.cos(a)*.4],col,.6,1);if(!lt)b.card([0,.8,0],[-Math.sin(a)*1.1,0,Math.cos(a)*1.1],[0,.8,0],"pand",[Math.cos(a)*.4,.8,Math.sin(a)*.4],col,.6,1);},
 fernj(b,r){const col=sc_c("#58843c");for(let i=0;i<3;i++){const a=r()*TAU,x=i*(r()-.5)*1.4,z=i*(r()-.5)*1.4,s=1+r()*.5;b.card([x,.4+i*.12,z],[Math.cos(a)*s,.1,Math.sin(a)*s],[-Math.sin(a)*s,.14,Math.cos(a)*s],"fern",[0,1,0],col,.8,1.12);}},
 // a clump of kunai grass, head high
 tussk(b,r){const col=sc_c("#a8b060"),h=1.05;for(let i=0;i<3;i++){const a=i*1.05+r()*.4,w=1.25;b.card([0,h,0],[Math.cos(a)*w,0,Math.sin(a)*w],[0,h,0],"kunai",[0,1,0],col,.62,1.08);}},
 // nipa palm: no stem, fronds straight out of the mud
 nipa(b,r,lt){const col=sc_c("#5f8c3a"),n=lt?6:9;for(let i=0;i<n;i++){const a=i/n*TAU+r()*.5,cx=Math.cos(a),cz=Math.sin(a),L=1.6+r()*1.4,Hh=3.6+r()*1.6;b.strip([cx*.2,.1,cz*.2],[cx*L*.45,Hh*.62,cz*L*.45],[cx*L*1.25,Hh,cz*L*1.25],.85,"cfrond",col,.6,1.15);}b.core([0,.4,0],.55,.4,.55,"ring",sc_c("#6a5a3a"));},
 // mangrove: a low dense crown standing on arched roots
 mangrove(b,r,lt){const bk=sc_c("#7a6e5e"),col=sc_c("#447231"),H=2+r()*.7,n=lt?4:7;b.tube([[0,H*.5,0,.2],[.05,H+1,0,.16]],4,"bark",bk);for(let i=0;i<n;i++){const a=i/n*TAU+r()*.5,d=1.2+r()*.8,cx=Math.cos(a),cz=Math.sin(a);b.tube([[cx*d,-.1,cz*d,.05],[cx*d*.7,H*.45,cz*d*.7,.07],[cx*.12,H*.75+r()*.3,cz*.12,.09]],3,"bark",bk);}
  const R=2.3+r()*.5;b.crown(r,[0,H+1.9,0],R,R*.62,R,lt?7:11,1.4,["leaf","bleaf"],col,{lo:-.3,top:1.18});},
 // rubber tree of the estates: slim mottled stem, narrow crown
 rubber(b,r,lt){const H=5.6+r()*1.6,lx=(r()-.5)*.5,bk=[.66,.6,.5],col=sc_c("#527c38");b.tube([[0,0,0,.24],[lx*.4,H*.5,0,.19],[lx,H,0,.14],[lx,H+2,0,.05]],5,"birch",bk);for(let i=0;i<3;i++){const a=i*2.1+r();b.tube([[lx,H-.4,0,.09],[lx+Math.cos(a)*1.3,H+1.2,Math.sin(a)*1.3,.03]],3,"birch",bk);}
  b.crown(r,[lx,H+1.5,0],2.1+r()*.3,2.1,2.1+r()*.3,lt?8:12,1.4,["leaf","leaf2"],col,{lo:-.5,top:1.2});},
 // screw pine of the shore
 pandan(b,r){const H=1.4+r()*.8,bk=sc_c("#8a7c64"),col=sc_c("#5c8438");b.tube([[0,.5,0,.14],[.1,H,0,.12]],4,"ring",[.7,.66,.56]);for(let i=0;i<4;i++){const a=i*1.57+r()*.5;b.tube([[Math.cos(a)*.7,0,Math.sin(a)*.7,.04],[Math.cos(a)*.1,.7,Math.sin(a)*.1,.06]],3,"bark",bk);}for(let i=0;i<3;i++){const a=i*1.05+r()*.3;b.card([.1,H+1,0],[Math.cos(a)*1.5,0,Math.sin(a)*1.5],[0,1.2,0],"pand",[Math.sin(a)*.5,.7,Math.cos(a)*.5],col,.65,1.1);}}});
Object.assign(SC_VAR,{coco:2,cocol:1,jtall:1,jmid:2,banyan:1,bamboo:1,bushb:2,bushj:1,fernj:1,tussk:1,nipa:1,mangrove:1,rubber:1,pandan:1});
Object.assign(SC_NOSH,{bushj:1,fernj:1,tussk:1}); // too small to be worth a place in the shadow pass: they get the painted shade under them
const jg_T1=[.84,.9,.8],jg_T2=[1.14,1.16,1.02];
SC_KIT.jungle={pine:[["jtall",.45],["jmid",.55]],oak:[["jmid",.5],["coco",.28],["banyan",.07],["bushb",.15]],bush:[["bushj",.35],["bushb",.25],["fernj",.15],["tussk",.25]],palm:[["coco",1]],hedge:"hedge",under:"fernj",line:"coco",tint:[jg_T1,jg_T2]};
SC_KIT.jungle_my=SC_KIT.jungle_bu=SC_KIT.jungle_ph=SC_KIT.jungle;

// ---------- planting ----------
{const f0=sc_forest;sc_forest=function(T,M,r,fl){if(!jg_is(M.th))return f0(T,M,r,fl);const F0=G.forests,rv0=M.rv;G.forests=[];M.rv=[];let o;try{o=f0(T,M,r,fl);}finally{G.forests=F0;M.rv=rv0;}jg_plant(T,M,r,fl,o);return o;};}
// the shore line of a sea at x: [y, depth of sand, 1 if the sea is at the top]
function jg_shore(M,x){const B=M.beach||[];if(!B.length)return null;let a=B[0],b=B[B.length-1];for(let i=1;i<B.length;i++)if(B[i][0]>=x){a=B[i-1];b=B[i];break;}const t=clamp((x-a[0])/((b[0]-a[0])||1),0,1),y=a[1]+(b[1]-a[1])*t;return[y,a[2]+(b[2]-a[2])*t,y<H/2?1:0];}
function jg_plant(T,M,r,fl,o){const TR=o.TR,J=M.jg||{},sea=(M.sea||[]).length>0&&(M.beach||[]).length>1;
  const add=(kind,x,y,s,turn,tn,tall,lift)=>{const v=(hsh(x*7|0,y*13|0)*(SC_VAR[kind]||1))|0,u=r(),f=.86+r()*.26,a=tn?tn[0]:jg_T1,c=tn?tn[1]:jg_T2;(TR[kind+"#"+v]=TR[kind+"#"+v]||[]).push([x,y,turn==null?r()*6.28:turn,s,lift||0,(a[0]+(c[0]-a[0])*u)*f,(a[1]+(c[1]-a[1])*u)*f,(a[2]+(c[2]-a[2])*u)*f,tall||(.9+r()*.25)]);};
  // how far inland of the back of the beach a spot is (negative: on the sand or in the sea)
  const inl=sea?(x,y)=>{const s=jg_shore(M,x);return(s[2]?y-s[0]:s[0]-y)-s[1];}:()=>1e9;
  const onStrip=(x,y,p=6)=>(J.af||[]).some(s=>{const ca=Math.cos(s.a),sa=Math.sin(s.a),u=(x-s.x)*ca+(y-s.y)*sa,v=-(x-s.x)*sa+(y-s.y)*ca;return Math.abs(u)<s.l/2+p+10&&v>-s.w/2-p&&v<s.w/2+p+(Math.abs(u)<s.l/2-8?60:0);});
  const inTown=(x,y,d)=>G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<d)||G.blds.some(q=>Math.hypot(q.x-x,q.y-y)<BL[q.k].r+12);
  const inMap=(x,y)=>x>3&&y>3&&x<W-3&&y<H-3,free=(x,y,p)=>inMap(x,y)&&!(fl(x,y)&43)&&!nearLane(x,y,p||4)&&!onStrip(x,y)&&inl(x,y)>3;
  const onPad=(x,y)=>(J.pad||[]).some(p=>{const ca=Math.cos(p[4]),sa=Math.sin(p[4]),u=(x-p[0])*ca+(y-p[1])*sa,v=-(x-p[0])*sa+(y-p[1])*ca;return Math.abs(u)<p[2]/2+2&&Math.abs(v)<p[3]/2+2;});
  // the lone trees the older code has just put down: none on the sand, on an airstrip or in a paddy
  for(const key in TR)TR[key]=TR[key].filter(e=>inMap(e[0],e[1])?!onStrip(e[0],e[1])&&!onPad(e[0],e[1])&&inl(e[0],e[1])>2:inl(clamp(e[0],0,W),e[1])>2);
  // which kind of wood each cell belongs to: the first clump that covers it
  const KN=["jungle","coco","rubber","bamboo","mangrove"],KM=new Uint8Array(GX*GY);for(const f of G.forests){const ki=Math.max(0,KN.indexOf(f.k))+1,i0=Math.max(0,Math.floor((f.x-f.r)/GC)),i1=Math.min(GX-1,Math.floor((f.x+f.r)/GC)),j0=Math.max(0,Math.floor((f.y-f.r)/GC)),j1=Math.min(GY-1,Math.floor((f.y+f.r)/GC));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(!KM[j*GX+i]&&Math.hypot((i+.5)*GC-f.x,(j+.5)*GC-f.y)<f.r)KM[j*GX+i]=ki;}
  const kindAt=(x,y)=>{const q=gcell(x,y);return q>=0&&(TG[q]&4)?KM[q]:0;},wd=(x,y)=>fl(x,y)&4;
  // one lattice over the whole map for each kind, so that clumps that overlap are not planted twice and plantation rows run straight through
  const lat=(ki,su,sv,ang,jit,f)=>{const ca=Math.cos(ang),sa=Math.sin(ang),R=Math.hypot(W,H);for(let v=-R,row=0;v<R;v+=sv,row++)for(let u=-R+(row&1)*su*.5*(jit>0?1:0);u<R;u+=su){const x=W/2+u*ca-v*sa+(r()-.5)*jit,y=H/2+u*sa+v*ca+(r()-.5)*jit;if(x<2||y<2||x>W-2||y>H-2||kindAt(x,y)!==ki||nearLane(x,y)||inl(x,y)<2||onStrip(x,y,2))continue;f(x,y);}};
  const lite=SC.lite,ang=hsh(W|0,(M.id||"r").length)*1.2-.6;
  // jungle: three storeys, thickets of bamboo, a ragged edge of bananas, palms and undergrowth
  lat(1,lite?11:10.2,lite?11:10.2,.35,5.4,(x,y)=>{const edge=!wd(x+8,y)||!wd(x-8,y)||!wd(x,y+8)||!wd(x,y-8),nb=vnoise(x*.024+11,y*.024),u=r();
    if(nb>.74&&u<.7)add("bamboo",x,y,1+r()*.42);
    else if(edge){add(u<.38?"jmid":u<.5?"jtall":u<.64?"bushb":u<.8?"bushj":u<.9?"bamboo":"coco",x,y,.88+r()*.36);if(r()<.35){const a=r()*6.28,X=x+Math.cos(a)*3.6,Y=y+Math.sin(a)*3.6;if(wd(X,Y)&&!nearLane(X,Y,3))add("bushj",X,Y,.8+r()*.5);}}
    else add(u<.24?"jtall":u<.93?"jmid":u<.96?"banyan":"bamboo",x,y,(u<.24?1.14:1.24)+r()*.4);
    if(edge&&r()<.3)add("bushj",x+r()*6-3,y+r()*6-3,.7+r()*.6);if(r()<.05)add("log",x+r()*5-2.5,y+r()*5-2.5,.9+r()*.5,null,[[.7,.85,.55],[1,1.05,.8]]);});
  lat(2,11,11,ang,1.6,(x,y)=>{add("coco",x,y,1+r()*.26);if(r()<.1)add(r()<.6?"tussk":"bushj",x+r()*6-3,y+r()*6-3,.7+r()*.4);});
  lat(3,7.4,9.8,ang+.5,.9,(x,y)=>{add("rubber",x,y,1.06+r()*.2);if(r()<.06)add("bushj",x+r()*4-2,y+r()*4-2,.6+r()*.4);});
  lat(4,6.5,6.5,.2,4,(x,y)=>add(r()<.82?"bamboo":"bushj",x,y,1.05+r()*.45));
  lat(5,6,6,.1,4,(x,y)=>add(r()<.85?"mangrove":"nipa",x,y,.85+r()*.4));
  // kunai: open grass taller than a man
  for(const[kx,ky,kr]of J.kun||[])for(let v=-kr;v<kr;v+=4.3)for(let u=-kr;u<kr;u+=4.3){const x=kx+u+(r()-.5)*3.6,y=ky+v+(r()-.5)*3.6,d=Math.hypot(x-kx,y-ky)/kr;if(d>.72+.5*vnoise(x*.05,y*.05)||!free(x,y,3)||fl(x,y)&4||inTown(x,y,56)||onPad(x,y))continue;add("tussk",x,y,.8+r()*.5,null,[[.95,.95,.8],[1.25,1.2,.9]]);}
  // river banks: reeds, nipa, mangrove near the mouth, a tree here and there
  for(const R of M.rv||[]){if(R.sw||R.pond||R.lake)continue;const P=R.p;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,hw=(b[2]||R.w)/2;for(let t=0;t<d;t+=2.4){const x0=a[0]+(b[0]-a[0])*t/d,y0=a[1]+(b[1]-a[1])*t/d;if((M.cx||[]).some(c=>Math.hypot(c.x-x0,c.y-y0)<c.l/2+c.w/2+8))continue;
      for(const sd of[1,-1]){const n=vnoise(x0*.05+sd*9,y0*.05),q=r();if(n>.5&&q<.5){const e=hw+.4+r()*2,x=x0+nx*sd*e,y=y0+ny*sd*e;if(inMap(x,y)&&!(fl(x,y)&2)&&inl(x,y)>0)add("reeds",x,y,.8+r()*.6,null,[[.36,.44,.22],[.5,.56,.3]],.8+r()*.5);}
        else if(n>.56&&q<.6){const e=hw+1+r()*3,x=x0+nx*sd*e,y=y0+ny*sd*e;if(inMap(x,y)&&!(fl(x,y)&34)&&!nearLane(x,y,5)&&inl(x,y)>0&&!inTown(x,y,56))add(sea&&inl(x,y)<150?"mangrove":"nipa",x,y,.8+r()*.4);}
        else if(q>.975){const e=hw+5+r()*6,x=x0+nx*sd*e,y=y0+ny*sd*e;if(free(x,y,5)&&!inTown(x,y,62)&&!onPad(x,y))add(r()<.4?"bamboo":r()<.6?"jmid":r()<.8?"bushb":"coco",x,y,.8+r()*.35);}}}}}
  // swamp: mangrove and nipa stand in the water; a pond is bare; a lake has reeds round it
  for(const R of M.rv||[]){const kd=R.sw?1:R.pond?2:R.lake?3:0;if(!kd)continue;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of R.p){const q=p[2]/2+8;x0=Math.min(x0,p[0]-q);x1=Math.max(x1,p[0]+q);y0=Math.min(y0,p[1]-q);y1=Math.max(y1,p[1]+q);}const ins=(x,y)=>{let m=-1e9;for(const p of R.p)m=Math.max(m,p[2]/2-Math.hypot(p[0]-x,p[1]-y));return m;};
    for(let y=y0;y<y1;y+=5.4)for(let x=x0;x<x1;x+=5.4){const X=x+(r()-.5)*5,Y=y+(r()-.5)*5;if(!inMap(X,Y))continue;const d=ins(X,Y),u=r();if(kd===1){if(d>2&&u<.56)add(u<.36?"mangrove":u<.47?"nipa":"reeds",X,Y,.8+r()*.45,null,u>=.47?[[.36,.44,.22],[.5,.56,.3]]:null);else if(d>-7&&d<=2&&u<.5&&!(fl(X,Y)&2)&&!nearLane(X,Y,5))add(u<.2?"nipa":u<.3?"bushj":u<.36?"mangrove":"reeds",X,Y,.8+r()*.45,null,u>=.36?[[.36,.44,.22],[.5,.56,.3]]:null);}
      else if(d>-3&&d<2.5&&u<(kd===2?.1:.5)&&!(fl(X,Y)&2))add("reeds",X,Y,.8+r()*.5,null,[[.4,.46,.24],[.54,.58,.32]]);else if(kd===3&&d>-9&&d<-3&&u<.05&&free(X,Y,5))add(r()<.5?"nipa":"bamboo",X,Y,.8+r()*.3);}}
  // the beach: palms lean out over the sand, grass and screw pine at the back, driftwood on the tide line
  if(sea)for(let x=6;x<W-6;x+=3.4){const s=jg_shore(M,x),sg=s[2]?1:-1,yb=s[0]+sg*s[1],ok=(X,Y)=>inMap(X,Y)&&!(fl(X,Y)&43)&&!nearLane(X,Y,4)&&!inTown(X,Y,50),n=vnoise(x*.028,3.3),u=r(),tn=-sg*Math.PI/2;
    if(n>.4&&u<.16){const y=yb-sg*r()*5;if(ok(x,y))add("cocol",x,y,.9+r()*.3,tn+(r()-.5)*1.1);}else if(n>.36&&u<.3){const y=yb+sg*(3+r()*12);if(free(x,y)&&!inTown(x,y,52)&&!(fl(x,y)&4))add("coco",x,y,.9+r()*.25);}
    if(r()<.42){const y=yb-sg*r()*s[1]*.4;if(ok(x,y))add("tuss",x,y,.6+r()*.5,null,[[1.15,1.25,.8],[1.5,1.5,.95]]);}
    if(r()<.1){const y=yb+sg*(1+r()*7);if(ok(x,y)&&!onStrip(x,y))add(r()<.3?"pandan":"bushj",x,y,.8+r()*.4);}
    if(r()<.022){const y=s[0]+sg*(6+r()*8);if(ok(x,y))add("log",x,y,.9+r()*.8,null,[[1.5,1.45,1.3],[1.9,1.85,1.7]]);}}
  // gardens round the villages, a palm or a banana on the bunds of the paddies
  for(const c of G.cities)for(let i=0;i<30;i++){const a=r()*6.28,d=58+r()*36,x=c.x+Math.cos(a)*d,y=c.y+Math.sin(a)*d,u=r();if(!free(x,y,5)||inTown(x,y,56)||fl(x,y)&4||onPad(x,y))continue;add(u<.36?"bushb":u<.62?"coco":u<.8?"bushj":u<.9?"jmid":"bamboo",x,y,.8+r()*.35);}
  for(const p of J.pad||[])for(let i=0;i<7;i++){const ca=Math.cos(p[4]),sa=Math.sin(p[4]),e=r()*4|0,u=(e<2?(r()-.5)*p[2]:(e===2?-1:1)*(p[2]/2+2.5)),v=(e<2?(e?1:-1)*(p[3]/2+2.5):(r()-.5)*p[3]),x=p[0]+u*ca-v*sa,y=p[1]+u*sa+v*ca;if(free(x,y,5)&&!inTown(x,y,56)&&!(fl(x,y)&4))add(r()<.5?"coco":r()<.6?"bushb":"bushj",x,y,.8+r()*.3);}
  // more green in the open than the temperate maps have
  for(let i=0;i<W*H/215;i++){const x=r()*W,y=r()*H,n=vnoise(x*.016+5,y*.016+2)+.35*vnoise(x*.06,y*.06);if(n<.5+r()*.3||!free(x,y,5)||fl(x,y)&4||inTown(x,y,62)||onPad(x,y))continue;const u=r(),big=n>.86;
    if(u<.5)add("bushj",x,y,.8+r()*.9);else if(u<.66)add("tussk",x,y,.6+r()*.5,null,[[.8,.9,.6],[1.2,1.15,.85]]);else if(u<.76)add("bushb",x,y,.7+r()*.4);else if(u<.84)add("coco",x,y,.4+r()*.25);else if(u<.88)add("log",x,y,.9+r()*.6,null,[[.7,.85,.55],[1.1,1.05,.8]]);else add(u<(big?.96:.93)?"jmid":u<.98?"coco":"bamboo",x,y,.7+r()*.4);
    // company: undergrowth comes in clumps
    for(let q=0,m=(r()*4)|0;q<m;q++){const X=x+(r()-.5)*9,Y=y+(r()-.5)*9;if(free(X,Y,4)&&!(fl(X,Y)&4)&&!onPad(X,Y)&&!inTown(X,Y,60))add(r()<.7?"bushj":"tussk",X,Y,.5+r()*.6,null,[[.75,.88,.62],[1.15,1.15,.9]]);}}}
// kinds with few plants on the map are drawn in bigger tiles, so that each does not cost a draw call for every small tile it touches
{const p0=sc_place;sc_place=function(TR,o){if(o||!G||!G.M||!jg_is(G.M.th))return p0(TR,o);const A={},B={},C={};for(const key in TR){const n=TR[key].length;(n<90?A:n<260||/^(bushj|bushb|tuss|log|fernj|reeds)/.test(key)?B:C)[key]=TR[key];}p0(A,{tile:560});p0(B,{tile:330});p0(C,{tile:190});};}
// jungle climbs the ridges: trees on the slopes of the solid hills
{const m0=sc_mountains;sc_mountains=function(T,M,th,kd,F,r){const hAt=m0(T,M,th,kd,F,r);if(jg_is(th)){const TR=F.TR;for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){if(kd[j*GX+i]!==1||hsh(i*5+1,j*7+3)>(SC.lite?.4:.5))continue;const x=i*GC+3+(hsh(i,j+9)-.5)*5,y=j*GC+3+(hsh(j,i+4)-.5)*5,h=hAt(x,y);if(h<.8)continue;
    const u=hsh(i+31,j*3),kind=u<.2?"jtall":u<.76?"jmid":u<.9?"bushj":"bamboo",v=(hsh(i*7,j*13)*(SC_VAR[kind]||1))|0,f=.8+hsh(i*3,j*5)*.32,w=hsh(i+7,j+1);(TR[kind+"#"+v]=TR[kind+"#"+v]||[]).push([x,y,hsh(j,i)*6.28,(.9+hsh(i,j*11)*.42)*(h>18?.82:1),h-.6,(jg_T1[0]+(jg_T2[0]-jg_T1[0])*w)*f,(jg_T1[1]+(jg_T2[1]-jg_T1[1])*w)*f,(jg_T1[2]+(jg_T2[2]-jg_T1[2])*w)*f,.9+hsh(i,j+5)*.25]);}}return hAt;};}

// ---------- the painted ground ----------
// called from ground() just before the trees are placed. o: g, k (the big picture and its scale), cg, kc (the control picture), T, M, th, r, fl, blob, ctl
// a random battlefield has no plan of its own: give some woods to palms and bamboo, lay paddies beside the villages and kunai in the open, the same for both sides
function jg_auto(M){const J={pad:[],af:[],kun:[]};for(const f of G.forests)if(!f.k){const u=hsh(Math.min(f.x,W-f.x)|0,Math.min(f.y,H-f.y)|0);f.k=u<.16?"coco":u<.24?"bamboo":"jungle";}
  for(const c of G.cities){if(c.x>W/2+1)continue;const a=hsh(c.x|0,c.y|0)*6.28;for(let i=0;i<2;i++){const an=a+i*2.4,x=c.x+Math.cos(an)*112,y=c.y+Math.sin(an)*100;if(x<60||y<50||x>W-60||y>H-50)continue;J.pad.push([x,y,84,60,0]);if(Math.hypot(W-2*x,H-2*y)>90)J.pad.push([W-x,H-y,84,60,0]);}}
  for(let i=0;i<5;i++){const x=W*(.2+.3*hsh(i,3)),y=H*(.08+.84*hsh(i,7)),R=44+hsh(i,9)*30;J.kun.push([x,y,R],[W-x,H-y,R]);}return J;}
function jg_ground(o){const{g,k,cg,kc,T,M,th,r,fl,blob,ctl}=o;const ldo=!jg_is(th)&&!!(G&&G.ld&&T.sea); /* landing: other themes get the beach and nothing else */if(!jg_is(th)&&!ldo)return;if(!M.jg&&M.id==="random"&&!ldo)M.jg=jg_auto(M);const J=M.jg||{},mix=(a,b,u)=>"#"+new THREE.Color(a).lerp(new THREE.Color(b),u).getHexString(),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};if(!ldo){
  // red earth showing through, kunai, the lighter floor of the palm groves
  for(let i=0;i<W*H/42000;i++){const x=r()*W,y=r()*H,R=8+r()*20;if(fl(x,y)&7)continue;blob(x,y,R,T.rd[1],.2+r()*.16);ctl(0,x,y,R*.8,.45);}
  // open ground: patchy grass in olive and yellow-brown, damp dark soil, mud; trodden red earth round the villages and along the roads
  for(let i=0;i<W*H/5200;i++){const x=r()*W,y=r()*H,n=vnoise(x*.012+3,y*.012+8),u=r();blob(x,y,14+r()*56,n>.58?(u<.5?"#7a7436":"#6a6c30"):n<.42?(u<.6?"#263d1e":"#2f4a24"):(u<.5?"#4f6a2c":"#5a6630"),.32+r()*.26);}
  for(let i=0;i<W*H/250;i++){const x=r()*W,y=r()*H,n=vnoise(x*.03+1,y*.03+4);blob(x,y,3+r()*11,["#273a1b","#6e6a2e","#34471f","#5a522a","#4a6a2a","#2f2c1e","#7d7a3a"][Math.min(6,(n*4+r()*3.2)|0)],.34+r()*.28);}
  for(let i=0;i<W*H/11000;i++){const x=r()*W,y=r()*H;if(fl(x,y)&7||vnoise(x*.02,y*.02+5)<.5)continue;const R=6+r()*16;blob(x,y,R,r()<.6?"#3a3324":"#4e4028",.4+r()*.25);blob(x+R*.2,y+R*.1,R*.5,"#2a2620",.35);ctl(0,x,y,R*.8,.55);}
  for(const c of G.cities)for(let i=0;i<26;i++){const a=r()*6.28,d=50+r()*62,x=c.x+Math.cos(a)*d,y=c.y+Math.sin(a)*d,R=10+r()*18;if(fl(clamp(x,2,W-2),clamp(y,2,H-2))&7)continue;blob(x,y,R,r()<.6?T.rd[1]:"#6a5236",.16+r()*.16);if(r()<.4)ctl(0,x,y,R*.6,.5);}
  for(const R of M.rd||[])for(let i=0;i<R.p.length;i+=3){const p=R.p[i],o=(r()-.5)*26,x=p[0]+o,y=p[1]+(r()-.5)*26,q=7+r()*12;if(fl(clamp(x,2,W-2),clamp(y,2,H-2))&7)continue;blob(x,y,q,r()<.7?T.rd[1]:"#5a4630",.14+r()*.14);if(r()<.25)ctl(0,x,y,q*.6,.5);}
  for(const[x,y,R]of J.kun||[]){blob(x,y,R*1.05,"#8f9a48",.5);for(let i=0;i<10;i++){const a=r()*6.28,d=r()*R*.7;blob(x+Math.cos(a)*d,y+Math.sin(a)*d,R*(.25+r()*.3),r()<.5?"#a09c4e":"#7f9042",.4);}}
  for(const f of G.forests)if(f.k==="coco")blob(f.x,f.y,f.r*1.15,T.bl[2],.55);else if(f.k==="rubber")blob(f.x,f.y,f.r*1.1,"#5a4a30",.3);
  for(const c of M.cx||[])if(c.k==="ford")for(const s of[-1,1]){const x=c.x+Math.cos(c.a)*s*(c.l/2+8),y=c.y+Math.sin(c.a)*s*(c.l/2+8);blob(x,y,16,"#6a5236",.55);ctl(0,x,y,13,.8);}
  // rice paddies: small fields inside low bunds, some flooded, some green, some ripe or fallow
  for(const[px,py,pw,ph,pa]of J.pad||[]){const ca=Math.cos(pa),sa=Math.sin(pa),nx=Math.max(2,Math.round(pw/24)),ny=Math.max(2,Math.round(ph/19)),X=[],Y=[];for(let j=0;j<=ny;j++){X.push([]);Y.push([]);for(let i=0;i<=nx;i++){X[j].push(-pw/2+pw*i/nx+(i&&i<nx?(r()-.5)*5:0));Y[j].push(-ph/2+ph*j/ny+(j&&j<ny?(r()-.5)*4:0));}}
    const wx=(u,v)=>px+u*ca-v*sa,wy=(u,v)=>py+u*sa+v*ca,bad=(u,v)=>{const x=wx(u,v),y=wy(u,v);return x<4||y<4||x>W-4||y>H-4||(fl(x,y)&47)||onLane(x,y)||G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<58)||G.blds.some(b=>Math.hypot(b.x-x,b.y-y)<BL[b.k].r+10);};
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const P=[[X[j][i],Y[j][i]],[X[j][i+1],Y[j][i+1]],[X[j+1][i+1],Y[j+1][i+1]],[X[j+1][i],Y[j+1][i]]],mu=(P[0][0]+P[2][0])/2,mv=(P[0][1]+P[2][1])/2;if(bad(mu,mv)||P.some(p=>bad(p[0],p[1])))continue;
      const u=r(),st=u<.34?0:u<.72?1:u<.88?2:3,col=[["#4a7256","#527858","#5a7e5e"],["#4f8526","#5a902c","#488024"],["#8a9038","#92943c"],["#6c5840","#745e42"]][st],cl=col[r()*col.length|0],path=(c,sc)=>{c.beginPath();P.forEach((p,q)=>{const x=wx(p[0],p[1])*sc,y=wy(p[0],p[1])*sc;q?c.lineTo(x,y):c.moveTo(x,y);});c.closePath();};
      g.globalAlpha=.94;g.fillStyle=cl;path(g,k);g.fill();g.save();path(g,k);g.clip();
      // rows of rice, and the sky in the water between them
      const rows=(i+j)%2?pa:pa+Math.PI/2,rc=Math.cos(rows),rs=Math.sin(rows),cx=wx(mu,mv),cy=wy(mu,mv);g.lineWidth=(st===0?.55:.8)*k;g.strokeStyle=st===0?"#86b04a":st===1?"#5c8c2c":st===2?"#8c8a3c":"#5e4c36";g.globalAlpha=st===0?.75:.4;for(let q=-22;q<=22;q+=1.7){g.beginPath();g.moveTo((cx+rc*-24-rs*q)*k,(cy+rs*-24+rc*q)*k);g.lineTo((cx+rc*24-rs*q)*k,(cy+rs*24+rc*q)*k);g.stroke();}
      if(st===0){g.globalAlpha=.3;for(let q=0;q<5;q++){const bx=cx+(r()-.5)*22,by=cy+(r()-.5)*16,br=4+r()*9,gr=g.createRadialGradient(bx*k,by*k,0,bx*k,by*k,br*k);gr.addColorStop(0,"#a9c0c0");gr.addColorStop(1,"#a9c0c000");g.fillStyle=gr;g.fillRect((bx-br)*k,(by-br)*k,2*br*k,2*br*k);}}g.restore();
      // the bund: trodden earth with grass on it
      g.globalAlpha=.95;g.strokeStyle="#6e5c3a";g.lineWidth=2.5*k;g.lineJoin="round";path(g,k);g.stroke();g.globalAlpha=.55;g.strokeStyle="#8c9a4c";g.lineWidth=1*k;path(g,k);g.stroke();g.globalAlpha=1;
      const an=((rows%Math.PI)+Math.PI)%Math.PI,gv=Math.max(6,Math.min(250,Math.round(an/Math.PI*255)));cg.fillStyle="rgb(0,"+(st===3?0:gv)+","+(st===0?50:0)+")";path(cg,kc);cg.fill();}}
  // airstrips
  for(const s of J.af||[]){const base=s.k==="coral"?"#a39b82":s.k==="mat"?"#6f6a5a":"#96704a",hw=s.w/2,hl=s.l/2;g.save();g.translate(s.x*k,s.y*k);g.rotate(s.a);
    const rr=(l,w,rad,col,al)=>{g.globalAlpha=al;g.fillStyle=col;g.beginPath();g.moveTo((-l+rad)*k,-w*k);g.lineTo((l-rad)*k,-w*k);g.quadraticCurveTo(l*k,-w*k,l*k,(-w+rad)*k);g.lineTo(l*k,(w-rad)*k);g.quadraticCurveTo(l*k,w*k,(l-rad)*k,w*k);g.lineTo((-l+rad)*k,w*k);g.quadraticCurveTo(-l*k,w*k,-l*k,(w-rad)*k);g.lineTo(-l*k,(-w+rad)*k);g.quadraticCurveTo(-l*k,-w*k,(-l+rad)*k,-w*k);g.fill();};
    rr(hl+9,hw+8,12,mix(T.rd[1],T.g,.4),.5);rr(hl+4,hw+3.5,8,mix(base,T.rd[1],.5),.8);
    // the camp side: trodden earth
    g.restore();{const ca=Math.cos(s.a),sa=Math.sin(s.a);for(let q=-hl+30;q<=hl-30;q+=16){const v=hw+30+(r()-.5)*10;blob(s.x+ca*q-sa*v,s.y+sa*q+ca*v,24+r()*10,mix(T.rd[1],r()<.5?T.g:base,.45),.3+r()*.15);}}g.save();g.translate(s.x*k,s.y*k);g.rotate(s.a);
    // taxiway and hardstands on one side
    for(const e of[-1,1]){g.globalAlpha=.8;g.strokeStyle=mix(base,T.rd[1],.35);g.lineWidth=9*k;g.lineCap="round";g.beginPath();g.moveTo(e*(hl-26)*k,0);g.quadraticCurveTo(e*(hl-20)*k,(hw+26)*k,e*(hl-64)*k,(hw+30)*k);g.stroke();g.globalAlpha=.85;g.fillStyle=mix(base,T.rd[1],.3);for(let q=0;q<2;q++){g.beginPath();g.ellipse(e*(hl-66-q*26)*k,(hw+36+q*3)*k,10*k,8*k,0,0,6.3);g.fill();}}
    rr(hl,hw,5,base,1);g.save();g.beginPath();g.rect(-hl*k,-hw*k,2*hl*k,2*hw*k);g.clip();
    if(s.k==="mat"){g.globalAlpha=.28;g.strokeStyle="#3c3a32";g.lineWidth=.35*k;for(let x=-hl;x<hl;x+=3){g.beginPath();g.moveTo(x*k,-hw*k);g.lineTo(x*k,hw*k);g.stroke();}g.globalAlpha=.12;for(let y=-hw;y<hw;y+=.9){g.beginPath();g.moveTo(-hl*k,y*k);g.lineTo(hl*k,y*k);g.stroke();}}
    for(let i=0;i<s.l*1.2;i++){const x=(r()-.5)*s.l,y=(r()-.5)*s.w,R=2+r()*8;g.globalAlpha=.05+r()*.06;g.fillStyle=r()<.7?"#000":"#fff";g.beginPath();g.ellipse(x*k,y*k,R*k,R*.5*k,0,0,6.3);g.fill();}
    // tyre marks down the middle
    g.strokeStyle="#2a2620";for(let i=0;i<26;i++){const y=(r()-.5)*s.w*.5,x0=(r()-.5)*s.l*.8,l=20+r()*70;g.globalAlpha=.05+r()*.07;g.lineWidth=(.7+r()*.6)*k;g.beginPath();g.moveTo(x0*k,y*k);g.lineTo((x0+l)*k,(y+(r()-.5)*1.5)*k);g.stroke();}g.restore();g.restore();g.globalAlpha=1;
    const ca=Math.cos(s.a),sa=Math.sin(s.a);for(let q=-hl;q<=hl;q+=hw)ctl(0,s.x+ca*q,s.y+sa*q,hw*1.45,1);for(let q=-hl+24;q<=hl-24;q+=18)ctl(0,s.x+ca*q-sa*(hw+34),s.y+sa*q+ca*(hw+34),26,.85);}
  // still water: swamp under duckweed, milky tailing ponds in bare sand, a lake with floating meadows
  for(const R of M.rv||[]){const kd=R.sw?1:R.pond?2:R.lake?3:0;if(!kd)continue;const wc=kd===1?"#343f22":kd===2?"#628a80":"#3a6268",rim=kd===1?"#4a4a2c":kd===2?"#b3a076":"#6a6a44",ex=kd===2?13:6;
    for(const p of R.p){blob(p[0],p[1],p[2]/2+ex+4,rim,kd===2?.95:.7);if(kd===2)ctl(0,p[0],p[1],p[2]/2+ex,1);}
    for(const p of R.p){const rad=p[2]/2,q=g.createRadialGradient(p[0]*k,p[1]*k,Math.max(0,rad-5)*k,p[0]*k,p[1]*k,(rad+1.5)*k);q.addColorStop(0,wc);q.addColorStop(1,wc+"00");g.fillStyle=q;g.beginPath();g.arc(p[0]*k,p[1]*k,(rad+2)*k,0,6.3);g.fill();g.fillStyle=wc;g.beginPath();g.arc(p[0]*k,p[1]*k,Math.max(0,rad-4.5)*k,0,6.3);g.fill();}
    // the bed is mud, not the paving the control picture gives to running water
    cg.fillStyle="rgb(255,0,0)";for(const p of R.p){cg.beginPath();cg.arc(p[0]*kc,p[1]*kc,(p[2]/2+2)*kc,0,6.3);cg.fill();}
    const ins=(x,y)=>{let m=-1e9;for(const p of R.p)m=Math.max(m,p[2]/2-Math.hypot(p[0]-x,p[1]-y));return m;},c0=R.p[0],RR=R.w;
    for(let i=0;i<RR*RR*(kd===1?.9:.25);i++){const x=c0[0]+(r()-.5)*RR*2.6,y=c0[1]+(r()-.5)*RR*2.6,d=ins(x,y);if(d<3)continue;
      if(kd===1){g.globalAlpha=.3+r()*.4;g.fillStyle=["#6f8a34","#5a7a2c","#86983c","#2c331c"][r()*4|0];const s=(.5+r()*1.8)*k;g.beginPath();g.ellipse(x*k,y*k,s,s*.7,r()*3,0,6.3);g.fill();}
      else if(kd===2){if(r()<.5){const R2=6+r()*14;blob(x,y,Math.min(R2,d+2),r()<.5?"#a9c4b8":"#4f7c74",.1+r()*.1);}}
      else if(r()<.16&&d>4){const n=3+(r()*4|0);g.globalAlpha=.5+r()*.25;g.fillStyle=["#5f8a3a","#6f9440","#4f7a34"][r()*3|0];for(let q=0;q<n;q++){const X=x+(r()-.5)*7,Y=y+(r()-.5)*5,s2=(1.2+r()*2.6)*k;g.beginPath();g.ellipse(X*k,Y*k,s2,s2*(.5+r()*.4),r()*3,0,6.3);g.fill();}}}
    g.globalAlpha=1;}
  } // landing
  // the beach and the sea bed: one small picture per sea, worked out from the distance to the shore line and stretched over the coast
  if((M.sea||[]).length&&T.sea&&(M.beach||[]).length){const st=3,C=T.sea.map(h=>new THREE.Color(h)),[cD,cS,cR,cP,cW]=C,top=M.beach[0][1]<H/2,ys=M.beach.map(b=>b[1]),far=top?Math.max(...ys)+72:H-Math.min(...ys)+72,bw=Math.ceil(W/st)+2,bh=Math.ceil(far/st)+2,cv=sc_cv(bw,bh),x2=cv.getContext("2d"),RKC=[],im=x2.createImageData(bw,bh),d=im.data,c=new THREE.Color();
    const MR=G.ld?M.mt.filter(q=>{const s=jg_shore(M,clamp(q[0],1,W-1));return(top?q[1]-s[0]:s[0]-q[1])<150;}):[];
    if(G.ld)for(let i=0;i<bw;i++){const x=Math.min(W-1,Math.max(1,i*st)),y0=jg_shore(M,x)[0];RKC[i]=[999];for(let v=0;v<150;v+=4)if(MR.some(q=>Math.hypot(q[0]-x,q[1]-(top?y0+v:y0-v))<q[2])){RKC[i]=[v];break;}} // how far up the beach rock begins, column by column
    for(let j=0;j<bh;j++)for(let i=0;i<bw;i++){const x=i*st,y=top?j*st:H-j*st,D=jg_seaD(M,Math.min(W,x),y),n=vnoise(x*.045,y*.045),n2=vnoise(x*.2,y*.2),q=(j*bw+i)*4;let a=1;
      if(D>0){c.copy(cW).lerp(cP,.25).lerp(cS,sm(0,11,D));const rf=sm(.56,.7,vnoise(x*.03+9,y*.03))*sm(9,20,D)*(1-sm(46,72,D));c.lerp(cR,rf*(.45+.4*n2));c.lerp(cD,sm(18,86,D+(n-.5)*16));}
      else{const e=-D;/* cliffs: no sand behind them, and a soft edge beside them */let rk=0;if(G.ld&&e<150){for(let u=-4;u<=4;u++){const B=RKC[i+u];if(B&&B[0]<e+3+(n2-.5)*5)rk++;}rk=sm(.15,.75,rk/9);}if(rk>=1||!G.ld&&fl(clamp(x,1,W-1),clamp(y,1,H-1))&1)a=0;else{const edge=jg_sand(x,y)*(.82+.4*n);a=(1-sm(edge-8,edge+3,e))*(1-rk);c.copy(cW).lerp(cP,sm(1.5,9,e+(n2-.5)*3));c.multiplyScalar(.95+.1*n2);if(Math.abs(e-edge*.42)<1.2+n2)c.multiplyScalar(.88);c.lerp(new THREE.Color(T.bl[2]),sm(edge-14,edge+2,e)*.35);}}
      d[q]=c.r*255;d[q+1]=c.g*255;d[q+2]=c.b*255;d[q+3]=a*255;}
    x2.putImageData(im,0,0);g.imageSmoothingEnabled=true;if(top)g.drawImage(cv,-st/2*k,-st/2*k,bw*st*k,bh*st*k);else{g.save();g.translate(0,H*k);g.scale(1,-1);g.drawImage(cv,-st/2*k,-st/2*k,bw*st*k,bh*st*k);g.restore();}
    // shells, pebbles and weed on the sand, and no grass on it
    const sg=top?1:-1;for(let x=2;x<W-2;x+=.8){const s=jg_shore(M,x);for(let q=0;q<2;q++){const e=r()*s[1]*.85,y=s[0]+sg*e;if(fl(x,clamp(y,1,H-1))&1)continue;const u=r();const ash=T.ash;/* black sand: hardly any shells, cinders instead */if(ash&&u<.9&&u>.25)continue;g.globalAlpha=ash?.2+r()*.25:.3+r()*.4;g.fillStyle=ash?(u<.25?"#8b8578":"#1c1a18"):u<.45?"#f4eedc":u<.7?"#8a7a5c":u<.85?"#5c5040":"#c9b48a";const z=(.25+r()*.5)*k;g.beginPath();g.ellipse(x*k,y*k,z,z*.7,r()*3,0,6.3);g.fill();}
      if(r()<.5){const y=s[0]+sg*(4.5+vnoise(x*.2,1)*3.5);g.globalAlpha=.22+r()*.2;g.fillStyle="#4a4030";g.fillRect(x*k,y*k,(.6+r()*1.6)*k,.4*k);}}
    g.globalAlpha=1;cg.fillStyle="rgb(255,0,0)";cg.beginPath();cg.moveTo(-4*kc,(top?-4:H+4)*kc);for(const b of M.beach)cg.lineTo(b[0]*kc,(b[1]+sg*2)*kc);cg.lineTo((W+4)*kc,(top?-4:H+4)*kc);cg.closePath();cg.fill();for(const b of M.beach)for(let e=4;e<b[2];e+=9)ctl(0,b[0],b[1]+sg*e,13,.95);}}

// ---------- water ----------
const jg_NOISE=`float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float nn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;
{const w0=sc_water;sc_water=function(T,M){if(M.m2&&M.m2.wp&&!(G&&G.ld)&&typeof m4_sea==="function"){const u=w0(T,M);m4_sea(T,M);return u;}const ldo=!jg_is(M.th)&&!!(G&&G.ld&&T.sea); /* landing */if(!jg_is(M.th)&&!ldo)return w0(T,M);const u=w0(T,Object.assign({},M,{sea:[],rv:(M.rv||[]).filter(R=>!(R.sw||R.pond||R.lake))}));(typeof lw_sea==="function"&&lw_sea(T,M))||/* landing water: landingwater.js lays the sea of a landing */jg_sea(T,M);if(!ldo){jg_still(T,M);jg_props(T,M);}return u;};}
// the sea: clear over the sand, turquoise over the shallows, blue beyond; lines of surf run in and the swash slides up the beach
function jg_sea(T,M){if(!(M.sea||[]).length||!T.sea||!(M.beach||[]).length)return;const top=M.beach[0][1]<H/2,ys=M.beach.map(b=>b[1]),far=(top?Math.max(...ys):H-Math.min(...ys))+14,q=8,XS=[-900,-240],YS=[-900,-240,-q];for(let x=0;x<=W+.1;x+=q)XS.push(Math.min(W,x));XS.push(W+240,W+900);for(let y=0;y<=far+q;y+=q)YS.push(y);
  const P=[],A=[],I=[],nx=XS.length,ny=YS.length;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=XS[i],e=YS[j],y=top?e:H-e;P.push(x,.06,y);A.push(e<0?300:jg_seaD(M,clamp(x,0,W),y));}
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,e=c+1;if(Math.max(A[a],A[b],A[c],A[e])<-7)continue;I.push(a,c,b,b,c,e);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("aD",new THREE.Float32BufferAttribute(A,1));g.setIndex(I);
  const m=new THREE.ShaderMaterial({uniforms:{uT:SC.t,cD:{value:lin(T.sea[0])},cS:{value:lin(T.sea[1])},cK:{value:lin(T.sky)},cW:{value:lin(T.sea[4]).multiplyScalar(.6)}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
   vertexShader:`attribute float aD;varying float vD;varying vec2 vP;void main(){vD=aD;vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float uT;uniform vec3 cD,cS,cK,cW;varying float vD;varying vec2 vP;
${jg_NOISE}
void main(){float d=vD,n1=nn(vP*.045),n2=nn(vP*.21+3.),n3=nn(vP*.9+uT*.05),sw=1.3+1.7*sin(uT*.5+n1*7.),e=d+sw;vec3 col;float al;
 if(e<0.){float w=smoothstep(-4.5,-sw,d);if(w<=0.)discard;col=cW;al=.34*w;}
 else{float dp=smoothstep(0.,24.,d),dp2=smoothstep(16.,90.,d+(n1-.5)*14.);col=mix(cS,cD,dp2);
  float rp=nn(vec2(vP.x*.11+uT*.1,vP.y*.3-uT*.16))*.6+nn(vP*.47+vec2(-uT*.25,uT*.1))*.4;col=mix(col,cK,(.08+.2*smoothstep(.4,.9,rp))*(.3+.7*dp2));col+=vec3(.9,.96,1.)*smoothstep(.8,.96,rp)*.07;
  al=mix(.1,.5,smoothstep(0.,3.,e));al=mix(al,.94,dp*dp);
  float ph=d*.19+uT*.75+n1*5.5,wv=pow(max(0.,sin(ph)),7.)*(1.-smoothstep(9.,44.,d))*smoothstep(.5,5.,d),fo=wv*smoothstep(.3,.66,n2+n3*.35);
  fo=max(fo,(1.-smoothstep(0.,1.3+n2*1.6,e))*.95);fo=max(fo,(1.-smoothstep(0.,6.,e))*smoothstep(.5,.78,n3*.7+n2*.5)*.7);
  col=mix(col,vec3(.94,.97,.96),clamp(fo,0.,1.));al=max(al,fo*.92);}
 gl_FragColor=vec4(col,al);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`});const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=2;SCN.add(me);
  // the beach carries on past both ends of the map
  for(const x0 of[0,W]){const s=jg_shore(M,x0),sg=s[2]?1:-1,d=s[1]+8,p=new THREE.Mesh(new THREE.PlaneGeometry(900,d),new THREE.MeshStandardMaterial({color:lin(T.sea[3]),roughness:1}));p.rotation.x=-Math.PI/2;p.position.set(x0?W+450:-450,-.12,s[0]+sg*(d/2-5));p.receiveShadow=true;SCN.add(p);}}
// swamp, pond and lake: a thin sheet over the painted water that carries the sky and a slow ripple
function jg_still(T,M){const L=(M.rv||[]).filter(R=>R.sw||R.pond||R.lake);if(!L.length||!TG)return;const P=[],C=[],I=[],ix=new Map(),IN=new Uint8Array(GX*GY),COL={1:[.1,.14,.06,.5],2:[.2,.34,.31,.4],3:[.12,.3,.36,.6]};
  for(const R of L){const kd=R.sw?1:R.pond?2:3;for(const p of R.p){const rad=p[2]/2,i0=Math.max(0,Math.floor((p[0]-rad)/GC)),i1=Math.min(GX-1,Math.floor((p[0]+rad)/GC)),j0=Math.max(0,Math.floor((p[1]-rad)/GC)),j1=Math.min(GY-1,Math.floor((p[1]+rad)/GC));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if((TG[j*GX+i]&1)&&!(TG[j*GX+i]&8)&&Math.hypot((i+.5)*GC-p[0],(j+.5)*GC-p[1])<rad)IN[j*GX+i]=kd;}}
  const at=(i,j)=>i<0||j<0||i>=GX||j>=GY?0:IN[j*GX+i],vert=(i,j,kd)=>{const key=j*(GX+1)+i;let v=ix.get(key);if(v!==undefined)return v;const full=at(i-1,j-1)&&at(i,j-1)&&at(i-1,j)&&at(i,j)?1:0,c=COL[kd];P.push(i*GC,.055,j*GC);C.push(c[0],c[1],c[2],c[3]*full);v=P.length/3-1;ix.set(key,v);return v;};
  for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const kd=IN[j*GX+i];if(!kd)continue;const a=vert(i,j,kd),b=vert(i+1,j,kd),c=vert(i,j+1,kd),e=vert(i+1,j+1,kd);I.push(a,c,b,b,c,e);}
  if(!I.length)return;const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("aC",new THREE.Float32BufferAttribute(C,4));g.setIndex(I);
  const m=new THREE.ShaderMaterial({uniforms:{uT:SC.t,cK:{value:lin(T.sky)}},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec4 aC;varying vec4 vC;varying vec2 vP;void main(){vC=aC;vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float uT;uniform vec3 cK;varying vec4 vC;varying vec2 vP;
${jg_NOISE}
void main(){float rp=nn(vec2(vP.x*.16+uT*.05,vP.y*.34))*.6+nn(vP*.6+vec2(-uT*.08,uT*.05))*.4;vec3 col=mix(vC.rgb,cK,(.05+.3*smoothstep(.5,.92,rp))*(.35+vC.g*1.2));col+=vec3(.9,.95,1.)*smoothstep(.84,.97,rp)*.06;gl_FragColor=vec4(col,vC.a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`});const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=2;SCN.add(me);}

// ---------- villages: Pacific island, Malay kampong and tin town, Burmese, Philippine ----------
// Houses stand on posts under steep roofs of palm thatch. Blocks keep the footprints the game collides with.
Object.assign(TW_TH,{jungle:"pacific",jungle_my:"malaya",jungle_bu:"burma",jungle_ph:"phil"});
const jg_ST=(n,o)=>Object.assign({n,trim:"#cfc6a8",rk:["gable","gable","hip"],pitch:1,sh:null,chim:null,pave:"earth|#7c6444",gnd:"#7c6444",dmg:.04,fewwin:1},o);
TW_ST.pacific=jg_ST("Pacific island village",{wall:["board|#8a7050","plaster|#cfc6a8"],roof:["iron|#7a5a4a","thatch|#8f7e50"],jw:["thatch|#a48c5a","thatch|#96804e","thatch|#ad965e","board|#8a7050"],jr:["thatch|#8f7e50","thatch|#7a6a44","thatch|#9a8858","thatch|#6e6042"],st:.6,wh:2.3,pitch:1.1});
TW_ST.malaya=jg_ST("Malay kampong and tin town",{wall:["plaster|#d6cdb4","plaster|#c9d0c4","plaster|#d8c8a4"],roof:["tile|#9c5a3a","tile|#8a4e34","iron|#7a5a4a"],rk:["gable"],pitch:.6,sh:["#4f6e5a","#6a4a36","#3f5a70"],jw:["board|#8a6a48","board|#7a5c40","board|#96744e","board|#6e5a44"],jr:["thatch|#8a7a50","thatch|#74663f","iron|#7c5a4c","thatch|#6a5e40"],st:1.5,wh:2.5,shop:.5,fewwin:0,pave:"earth|#806546",gnd:"#806546"});
TW_ST.burma=jg_ST("Burmese village",{wall:["board|#6e4e38","plaster|#d8d0b8"],roof:["iron|#6e5a50","thatch|#8a7a52"],jw:["board|#6e4e38","board|#5f4532","thatch|#a8925e","board|#7a583e"],jr:["thatch|#8a7a52","thatch|#73653f","iron|#75605a","thatch|#665a3e"],st:1.6,wh:2.5,pave:"earth|#826a48",gnd:"#826a48"});
TW_ST.phil=jg_ST("Philippine barrio",{wall:["plaster|#d8cfb4","stone|#b5ab94","board|#8a7050"],roof:["tile|#9a5438","iron|#7a5a4a","thatch|#8f7e50"],rk:["hip","gable"],pitch:.6,sh:["#5a4632","#4f6246"],jw:["thatch|#b09a62","thatch|#a48e58","board|#8a7050"],jr:["thatch|#8f7e50","thatch|#786a44","thatch|#6c6042"],st:1.3,wh:2.3,hip:1,fewwin:0});
// a house on posts. o: st height of the floor, wh wall height, c wall, t roof, rk, ridge, open (a roof on posts only), ver (veranda on the door side), lim [x, z] how far the plot reaches
function jg_hut(k,S,x0,x1,z0,z1,o={}){const r=k.r,st=o.st??1.2,wh=o.wh||2.5,X=(x0+x1)/2,Z=(z0+z1)/2,l=x1-x0,w=z1-z0,c=o.c||tw_p(S.jw,r),t=o.t||tw_p(S.jr,r),post="#5a4632",al=o.ridge?o.ridge==="x":l>=w,ft=st+.07;
  const nx=Math.max(1,Math.round(l/2.4)),nz=Math.max(1,Math.round(w/2.4));for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){if(i>0&&i<nx&&j>0&&j<nz)continue;const px=x0+.15+(l-.3)*i/nx,pz=z0+.15+(w-.3)*j/nz;k.bar(post,[px,0,pz],[px,st+(o.open?wh:.1),pz],.09,.08,5);}
  if(st>.2){k.box("board|#7a6244",l+.3,.14,w+.3,X,st,Z);if(st>.7)for(const s of[-1,1])k.box(post,l,.1,.1,X,st*.45,Z+s*(w/2-.15));}
  if(!o.open){k.box(c,l,wh,w,X,ft+wh/2,Z);k.c=V3(X,ft+wh/2,Z);const F=[tw_face(k,X,z1,1,0,l),tw_face(k,X,z0,-1,0,l),tw_face(k,x1,Z,0,-1,w),tw_face(k,x0,Z,0,1,w)],df=o.door??(al?0:2),lim=o.lim||[7.2,5.1];
    const far=df===0?z1:df===1?-z0:df===2?x1:-x0,ver=o.ver&&st>.3&&far+2.2<(df<2?lim[1]:lim[0])?1.3:0;
    F.forEach((f,fi)=>{const n=Math.max(1,Math.floor(f.len/2.3));for(let j=0;j<n;j++){const u=(j-(n-1)/2)*f.len/n;if(fi===df&&j===(n>>1)){f.q("#241a12",u,ft+.95,.9,1.9,.05);f.q(k.tone(c,.7),u,ft+1.97,1.1,.14,.07);continue;}if(r()<.75){f.q("#20180f",u,ft+wh*.58,.8,.8,.05);if(r()<.6)f.box(k.tone(c,.82),u,ft+wh*.58+.5,.95,.07,.5,0);}}});
    const f=F[df],Pt=(u,d,y)=>[f.px+f.tx*u+f.nx*d,y,f.pz+f.tz*u+f.nz*d];
    if(ver){f.box("board|#7a6244",0,st,f.len,.14,ver,0);f.box(t,0,ft+wh*.84,f.len+.5,.1,ver+.35,0);for(const s of[-1,0,1]){if(s===0&&f.len<4.5)continue;k.bar(post,Pt(s*(f.len/2-.12),ver-.1,0),Pt(s*(f.len/2-.12),ver-.1,ft+wh*.84),.07,.07,5);}k.bar(post,Pt(-f.len/2+.1,ver-.1,st+.8),Pt(-.7,ver-.1,st+.8),.04,.04,4);k.bar(post,Pt(.7,ver-.1,st+.8),Pt(f.len/2-.1,ver-.1,st+.8),.04,.04,4);}
    k.c=null;if(st>.4){const e=st*.85;for(const s of[-.42,.42])k.bar(post,Pt(s,ver+.05,st),Pt(s,ver+.05+e,0),.05,.05,4);const m=Math.max(2,Math.round(st/.33));for(let i=1;i<m;i++){const q=i/m;k.bar(post,Pt(-.42,ver+.05+e*q,st*(1-q)),Pt(.42,ver+.05+e*q,st*(1-q)),.04,.04,4);}}}
  return tw_roof(k,x0,x1,z0,z1,ft+wh,S,{rk:o.rk||(S.hip?"hip":"gable"),c:o.open?"#3a2e22":c,t,ridge:o.ridge,pitch:o.pitch||S.pitch,ov:o.ov??.8});}
function jg_blk(k,S,li,alt,corner,r){const st=S.st,fc="#a89462";
  const hut=(x,z,l,w,rx,o={})=>jg_hut(k,S,x-l/2,x+l/2,z-w/2,z+w/2,Object.assign({st:st*(.85+r()*.3),wh:S.wh,ridge:rx?"x":"z",pitch:S.pitch+(r()-.5)*.16,ver:r()<.6,lim:corner?[4.3,4.3]:[7.2,5.1]},o));
  const shed=(x,z,l,w,rx)=>jg_hut(k,S,x-l/2,x+l/2,z-w/2,z+w/2,{st:0,wh:2.1,open:1,ridge:rx?"x":"z",rk:"gable",pitch:.8,t:tw_p(S.jr,r)});
  // a rack of copra or fish drying in the sun
  const rack=(x,z,ry)=>k.at([x,0,z],()=>{for(const s of[-1,1])for(const e of[-.5,.5])k.bar("#6a5a40",[s*1.2,0,e],[s*1.2,1.1,e],.05,.05,4);k.box("thatch|#b8a468",2.7,.08,1.3,0,1.14,0);},ry);
  if(corner){hut(-.3,-.6,5,4.2,alt);if(alt)rack(2.6,2.9,.3);else TW_PROP.pile(k,2.6,2.9,.5);return;}
  const v=(li+alt*4)%8;
  if(S.shop&&v%4===3){tw_house(k,-7.2,-2.5,-5,-.2,5.4,S,{shop:1,door:0,ridge:"x"});tw_house(k,-2.4,2.4,-5,-.2,5.8,S,{shop:1,door:0,ridge:"x"});tw_house(k,2.5,7.2,-5,-.2,5.2,S,{shop:1,door:0,ridge:"x"});hut(-3.6,3,5,3.4,1,{ver:0});TW_PROP.cart(k,3.4,3,.4);return;}
  if(v%4===0){hut(-3.5,-1.7,6.2,4.4,1);hut(4,1.2,4.4,5.2,0);rack(-4.4,3.5,.2);TW_PROP.pile(k,.2,3.8,1.4);}
  else if(v%4===1){hut(-4.3,.3,4.6,6.2,0);hut(2.9,-2.3,6.2,4.2,1);shed(4.2,3.2,4.6,3,1);k.boxes(3.4,3,[[0,0,0],[1.1,0,.2],[.5,.6,0]],"#a08a5c");}
  else if(v%4===2){hut(-4,-2.6,5.2,4,1,{ver:0});hut(-3.9,2.9,4.6,3.4,1,{ver:0});hut(3.9,0,4.8,6.4,0);TW_PROP.well(k,.2,.3);}
  else{hut(0,-2.2,12.2,4.4,1,{ver:1});hut(-5.2,3.3,2.8,2.8,0,{st:st+.5,wh:1.7,ver:0});shed(3.2,3.3,5.4,3,1);rack(-1.3,3.6,0);}
  if(v>3)TW_PROP.fence(k,-7.1,5.2,-1.8,5.2,fc,.9);}
for(const s of["pacific","malaya","burma","phil"])TW_BLK[s]=jg_blk;
// landmarks
TW_HALL.pacific=(k,S)=>{ // mission church of boards and iron with a bell turret, the missionary's house, a copra shed
  const c="board|#d6d0bc",t="iron|#8a4f3c";tw_house(k,-11,-1.5,-3.3,3.3,4.2,S,{c,t,rk:"gable",ridge:"x",pitch:.95,door:2});k.box(t,2.6,.12,3.4,-.3,3.3,0);for(const s of[-1,1])k.bar("#d6d0bc",[.8,0,s*1.4],[.8,3.3,s*1.4],.1,.1,6);
  k.box(c,1.5,1.8,1.5,-2.6,7.2,0);tw_roof(k,-3.35,-1.85,-.75,.75,8.1,S,{rk:"hip",c,t,pitch:1.6,ov:.25});k.bar("#e8e2d0",[-2.6,9.2,0],[-2.6,10.7,0],.06,.06,5);k.box("#e8e2d0",.09,.1,.8,-2.6,10.2,0);
  jg_hut(k,S,-11.2,-5.6,5.3,8.8,{st:1,wh:2.5,ridge:"x",rk:"hip",c:"board|#b8ae94",t:"iron|#7a5a4a",pitch:.7,ver:0});
  jg_hut(k,S,-11,-4.8,-8.9,-5.4,{st:0,wh:2.4,open:1,ridge:"x",rk:"gable",t:"thatch|#8f7e50",pitch:.8});k.boxes(-9.4,-7.2,[[0,0,0],[1.2,0,.2],[2.6,0,-.1],[.6,.6,0]],"#a08a5c");
  TW_PROP.fence(k,-4,8.9,3,8.9,"#a89462",.9);tw_square(k,S,"well");};
TW_HALL.malaya=(k,S)=>{ // kampong mosque: a square timber hall under a roof of two tiers, a drum tower, and shophouses beside it
  const c="board|#8a6a48",t="tile|#8a4e34";jg_hut(k,S,-10.6,-2.2,-4.6,3.8,{st:.9,wh:2.8,rk:"hip",c,t,pitch:.55,ov:1.1,door:2,ridge:"x",ver:0});
  k.box("board|#d8cfb4",4.6,1.3,4.6,-6.4,6.4,-.4);tw_roof(k,-8.7,-4.1,-2.7,1.9,7,S,{rk:"hip",c,t,pitch:1.15,ov:.7});k.bar("#c9a23a",[-6.4,9.6,-.4],[-6.4,10.9,-.4],.07,.07,5);k.ball("#c9a23a",.22,-6.4,10.4,-.4,1,1,1,false,7);
  jg_hut(k,S,-.6,1.8,-8.8,-6.4,{st:2.6,wh:1.9,rk:"hip",c,t,pitch:1,ov:.5,ver:0});
  tw_house(k,-11.2,-6.6,5.4,8.9,5.4,S,{shop:1,door:1,ridge:"x"});tw_house(k,-6.5,-1.8,5.4,8.9,5.8,S,{shop:1,door:1,ridge:"x"});tw_square(k,S,"well");};
TW_HALL.burma=(k,S)=>{const w="plaster|#ebe5d0",gd="#c9a23a"; // a whitewashed pagoda with a gilded spire, the monastery and a rest house
  k.at([-5.8,0,-1.2],()=>{k.box(w,9,.8,9,0,.4,0);k.box(w,7.4,.7,7.4,0,1.15,0);k.box(w,5.8,.7,5.8,0,1.85,0);k.turn(w,[0,2.2,0],"y",[[0,2.7],[.45,2.7],[.6,2.35],[1,2.3],[1.9,1.95],[2.9,1.3],[3.6,.8],[4.1,.62],[4.4,.6]],16);
    k.turn(gd,[0,6.6,0],"y",[[0,.62],[.25,.5],[.45,.58],[.7,.42],[.9,.5],[1.15,.34],[1.35,.42],[2.5,.12],[2.6,.34],[2.8,.3],[2.95,.1],[3.6,.03]],10);
    for(const[a,b]of[[-3.6,-3.6],[3.6,-3.6],[-3.6,3.6],[3.6,3.6]]){k.turn(w,[a,.8,b],"y",[[0,.75],[.3,.75],[.5,.6],[1.2,.4],[1.6,.2]],8);k.turn(gd,[a,2.4,b],"y",[[0,.2],[.9,.03]],6);}
    k.box(w,2,.4,2.6,5,.2,0);for(const s of[-1,1]){k.box(w,1.4,.5,.9,5.6,.25,s*2);k.box(w,.9,1,.6,5.5,1,s*2);k.box(w,.5,.5,.5,5.9,1.6,s*2);}});
  jg_hut(k,S,-10.8,-4.4,5.2,8.9,{st:1.6,wh:2.4,ridge:"x",rk:"hip",c:"board|#6e4e38",t:"iron|#6e5a50",pitch:.6,ov:.9,ver:0});k.box("board|#6e4e38",3.2,1,2,-7.6,5.95,7.05);tw_roof(k,-9.2,-6,6.05,8.05,6.45,S,{rk:"hip",c:"board|#6e4e38",t:"iron|#6e5a50",pitch:.9,ov:.5,ridge:"x"});k.bar(gd,[-7.6,7.4,7.05],[-7.6,8.6,7.05],.05,.05,5);
  jg_hut(k,S,-2.6,2.6,5.6,8.6,{st:.4,wh:2.3,open:1,ridge:"x",rk:"hip",t:"thatch|#8a7a52",pitch:.8});
  k.bar("#6a5a44",[2.4,0,-8.6],[2.4,7.5,-8.6],.08,.07,5);k.box("#b8342a",1.6,.5,.04,3.2,7,-8.6);tw_square(k,S,"well");};
TW_HALL.phil=(k,S)=>{tw_church(k,S,{c:"stone|#b5ab94",t:"tile|#9a5438",cap:"dome",th:10.5,tw:4,nh:6.2,pitch:.6,apse:1,side:4.2});tw_square(k,S,"cross");};
for(const st of["pacific","malaya","burma","phil"]){for(let li=0;li<4;li++)for(let alt=0;alt<2;alt++)BD["tw_"+st+"_"+"abcd"[li]+alt]=()=>tw_block(TW_ST[st],st,li,alt,0);for(let alt=0;alt<2;alt++)BD["tw_"+st+"_x"+alt]=()=>tw_block(TW_ST[st],st,0,alt,1);BD["tw_"+st+"_hall"]=()=>tw_hall(TW_ST[st],st);}

// ---------- props: jetties, canoes, sampans, what stands beside an airstrip ----------
// each is built with its near end at the origin and runs out along +x
BD.jg_jetty=()=>{const k=new BKit(STYLE.it,"it");k.r=rng(51);const L=36,w=2.8;k.box("board|#8a7352",L,.16,w,L/2-3,1,0);for(let x=-2.4;x<L-3;x+=1.3)k.box("board|#7a6446",.12,.18,w-.1,x,1.02,0);
  for(let x=-2;x<L-2;x+=4.2)for(const s of[-1,1])k.bar("#4e3e2c",[x,-1.4,s*(w/2-.1)],[x,1.5+(x>L-8?.7:0),s*(w/2-.1)],.14,.12,6);for(const s of[-1,1])k.box("timber|#5c4a34",L,.14,.14,L/2-3,.86,s*(w/2-.15));
  k.box("board|#7a6446",5.4,.16,5.4,L-3.2,1,0);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])k.bar("#4e3e2c",[L-3.2+a*2.5,-1.4,b*2.5],[L-3.2+a*2.5,1.6,b*2.5],.14,.12,6);
  k.box("#8d7a50",1.1,.6,.8,L-4.2,1.4,1.5);k.box("#7f6c44",.9,.5,.7,L-3,1.35,1.7);k.box("#8d7a50",.9,.5,.7,L-3.7,1.95,1.5);for(let i=0;i<3;i++)k.bar("#5b2e22",[L-2+i*.7,1.08,-1.6],[L-2+i*.7,2,-1.6],.3,.3,8);return k;};
BD.jg_canoe=()=>{const k=new BKit(STYLE.it,"it");k.r=rng(52);k.spin("board|#6a4c32",[[-3.4,.62,.03,.03],[-2.6,.42,.22,.24],[-1,.34,.32,.38],[1,.34,.32,.38],[2.6,.42,.22,.24],[3.4,.66,.03,.03]],8);k.box("#2e2218",4.6,.05,.44,0,.6,0);
  // the float goes out to one side on two booms
  k.at([0,0,1.9],()=>k.spin("board|#8a7352",[[-2.2,.2,.03,.03],[-1.4,.2,.13,.13],[1.4,.2,.13,.13],[2.2,.2,.03,.03]],6));for(const x of[-1.1,1.1])k.bar("#7a6446",[x,.62,0],[x,.3,1.9],.05,.05,5);k.bar("#7a6040",[-.6,.62,-.1],[.9,.72,.12],.04,.04,4);return k;};
BD.jg_sampan=()=>{const k=new BKit(STYLE.it,"it");k.r=rng(53);k.spin("board|#5e4a36",[[-4.2,.9,.05,.05],[-3.2,.5,.5,.6],[-1,.34,.6,.9],[1.6,.34,.6,.9],[3.4,.55,.45,.6],[4.3,1,.05,.05]],10);k.box("board|#8a7352",6,.06,1.5,0,.78,0);
  k.spin("thatch|#b09a62",[[-1.5,.8,.06,.8],[-1.4,.82,.82,.82],[1.2,.82,.82,.82],[1.3,.8,.06,.8]],10);k.bar("#6a5a44",[3.2,.9,0],[5.6,.2,.5],.05,.04,4);k.bar("#6a5a44",[-2.6,.8,0],[-2.6,3.4,0],.06,.05,5);return k;};
// what a jungle airstrip needs: a watch tower of palm logs, tents, fuel drums, blast pens of sandbags, a windsock
BD.jg_afkit=()=>{const k=new BKit(STYLE.it,"it");k.r=rng(54);const S=TW_ST.pacific,lg="#6a5640";
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){k.bar(lg,[a*1.3,0,b*1.3],[a*1.1,5,b*1.1],.13,.11,6);k.bar(lg,[a*1.4,5,b*1.4],[a*1.4,7.1,b*1.4],.07,.07,5);}k.box("board|#7a6446",3,.14,3,0,5,0);for(const[a,b,l,w]of[[0,1.4,3,.08],[0,-1.4,3,.08],[1.4,0,.08,3],[-1.4,0,.08,3]])k.box("board|#7a6446",l,.8,w,a,5.5,b);
  tw_roof(k,-1.6,1.6,-1.6,1.6,7.1,S,{rk:"hip",c:"#3a2e22",t:"thatch|#8f7e50",pitch:.7,ov:.5});for(let i=0;i<9;i++)k.bar(lg,[1.5,i*.55+.3,-.5],[1.5,i*.55+.3,.5],.04,.04,4);
  for(const[x,z,ry]of[[9,-4,0],[9,3,0],[15,-4,.1],[15,3,-.1]])k.at([x,0,z],()=>{k.slab("canvas|#7c7a54",[[-1.8,0],[1.8,0],[0,2]],4.4,0);k.box("#2a2a20",.06,1.3,.9,0,.65,2.21);},ry);
  k.drums(-7,-3,5,"#5b2e22");k.drums(-7,-2.2,5,"#4a5240");k.drums(-6.6,-1.4,4,"#5b2e22");k.boxes(-6,3,[[0,0,0],[1.2,0,.1],[2.4,0,0],[.6,.6,0],[1.8,.6,.1]],"#8d7a50");
  // a blast pen of sandbags, and the windsock
  k.at([24,0,0],()=>{for(const[x,z,l,w]of[[0,-5,11,1.1],[0,5,11,1.1],[-5.5,0,1.1,11]]){k.box("bag|#9a8a64",l,1.1,w,x,.55,z);k.box("bag|#8c7c58",l-.4,.5,Math.max(.7,w-.4),x,1.3,z);}});
  k.bar("#5a4a36",[-12,0,4],[-12,6.5,4],.08,.06,5);k.box("#c8682c",1.7,.34,.34,-11.1,6.3,4,-.12);k.box("#e8e2d0",.5,.36,.36,-11.5,6.36,4,-.12);return k;};
// where they go: a jetty with a sampan at every village by the sea, canoes drawn up on the sand, the dressing beside each airstrip
function jg_props(T,M){const L={jg_jetty:[],jg_canoe:[],jg_sampan:[],jg_afkit:[]},r=rng(((M.id||"r").length*77+W)|0);
  if((M.sea||[]).length&&(M.beach||[]).length){const top=M.beach[0][1]<H/2,sg=top?1:-1,sea=-sg*Math.PI/2,okx=x=>x>40&&x<W-40&&!(tflag(x,jg_shore(M,x)[0]+sg*6)&1);
    for(const c of G.cities){const s=jg_shore(M,c.x);if(Math.abs(c.y-s[0])>190)continue;const x=c.x+(hsh(c.x|0,c.y|0)<.5?-1:1)*(34+hsh(c.y|0,7)*20);if(!okx(x))continue;const y=jg_shore(M,x)[0];L.jg_jetty.push([x,y+sg*4,sea,1,0]);L.jg_sampan.push([x+7,y-sg*27,sea+1.4,1,0]);
      for(let i=0;i<3;i++){const cx=x+(i-1)*13+(i===1?-22:0)+(r()-.5)*5;if(okx(cx)){const cs=jg_shore(M,cx);L.jg_canoe.push([cx,cs[0]+sg*(8+r()*7),sea+(r()-.5)*.8,1,0]);}}}
    for(let x=90;x<W-90;x+=70+r()*90)if(okx(x)&&!G.cities.some(c=>Math.abs(c.x-x)<90)&&!G.blds.some(b=>Math.abs(b.x-x)<60)){const cs=jg_shore(M,x);L.jg_canoe.push([x,cs[0]+sg*(8+r()*8),sea+(r()-.5)*1.2,1,0]);}}
  for(const s of(M.jg||{}).af||[]){const ca=Math.cos(s.a),sa=Math.sin(s.a),u=-(s.l/2-74),v=s.w/2+40,x=s.x+u*ca-v*sa,y=s.y+u*sa+v*ca;if(!(tflag(x,y)&39)&&!G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<70))L.jg_afkit.push([x,y,s.a,1,0]);}
  for(const key in L)if(L[key].length){const w=sc_bld(key);tileInst(w.g,w.m,L[key],{tile:400,top:8,rad:40});}}
// low undergrowth throws no shadow worth the cost
Object.assign(SC_NOSH,{bushj:1,tussk:1,pandan:1});
// the heaviest trees always use their lighter model: from the game camera nobody can tell
{const g0=sc_treeGeo;sc_treeGeo=function(k,v,l){return g0(k,v,l||(/^(jtall|banyan|bamboo|mangrove)$/.test(k)?1:0));};}
