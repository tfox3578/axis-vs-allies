// Towns of each theatre: Ardennes stone, Rhineland half timber, Dutch brick, Russian log villages, the city blocks of Stalingrad, Italian stucco,
// North African white houses, Manchurian compounds and yurts, Norman stone. Every block keeps the footprint the game collides with
// (15 x 11 for blocks a to d, 9 x 9 for the corner block, and the hall with its open square), so streets and gates stay where they were.
const TW_TH={temperate:"rhine",snow:"ardennes",spring:"rhine",lowland:"dutch",ld_dunes:"dutch",ld_heath:"dutch",ld_polder:"dutch",ld_marsh:"dutch",steppe:"russia",east:"russia",rubble:"stalin",med:"italy",desert:"africa",dunes:"mongol",bocage:"normandy"};
const TW_ST={
 ardennes:{n:"Ardennes stone",wall:["stone|#8f897c","stone|#9a9282","stone|#847e72","plaster|#b6b09e","stone|#a09784"],trim:"#c9c3b2",roof:["slate|#4b4f55","slate|#565a5e","slate|#44484e"],rk:["gable","gable","hip"],pitch:.78,sh:["#55665a","#6a483a","#4a5662",null],chim:"brick|#6e5548",pave:"cobble|#a8a59c",gnd:"#a39f94",snow:1,dorm:.3,dmg:.12},
 rhine:{n:"Rhineland half timber",wall:["plaster|#d6cdb4","plaster|#cbbf9f","plaster|#c4b494","plaster|#d0c6ac","stone|#8e877a"],trim:"#cfc7b0",roof:["slate|#4a4d52","tile|#7a4632","slate|#54575a","tile|#6e3f2e"],rk:["gable","gable","gable","hip"],pitch:.86,sh:["#4e5f48","#6a3a2c",null,null],chim:"brick|#7b5540",pave:"cobble|#8d8676",gnd:"#7d776a",timber:"#3f2e22",dorm:.35,dmg:.1,shop:.3},
 dutch:{n:"Dutch brick",wall:["brick|#7a4a38","brick|#8a5540","brick|#6e4234","brick|#94604a","brick|#80503c"],trim:"#d6d2c4",roof:["tile|#a85a34","tile|#8f4c2e","slate|#4c4f54","tile|#b0623a"],rk:["step","step","gable","hip"],pitch:.86,sh:["#3f5a48","#7a2f28",null],chim:"brick|#6e4234",pave:"cobble|#8a8274",gnd:"#7a7468",dmg:.1,shop:.3,tallwin:1,band:"#d6d2c4"},
 russia:{n:"Russian village",wall:["log|#6e5438","log|#7a5e40","log|#5f4a34","log|#84684a"],trim:"#d2d0c4",roof:["thatch|#9a8858","board|#6a5a46","thatch|#8c7c50","iron|#5c5a56"],rk:["gable","gable","hip"],pitch:.75,sh:["#7f98a8","#d2d0c4","#6f8a6a"],chim:"brick|#8a6a58",pave:"earth|#84744e",gnd:"#84744e",dmg:.08},
 stalin:{n:"Stalingrad",wall:["brick|#7a4f3e","brick|#6a463a","conc|#8a857a","plaster|#a39a86","plasterb|#b0a48c","brick|#845a46"],trim:"#a8a294",roof:["iron|#5a5650","tar|#3c3a37","iron|#4e4c48"],rk:["flat","hip","flat"],pitch:.35,sh:null,chim:"brick|#6a463a",pave:"cobble|#77726a",gnd:"#6e6a60",dmg:.62,band:"#a8a294"},
 italy:{n:"Italian stucco",wall:["plasterb|#cbbd98","plasterb|#d3c49a","plasterb|#bfae8a","plasterb|#d6cbb0","plasterb|#c7a982","plasterb|#b9b096","plasterb|#c9a078"],trim:"#ddd5bf",roof:["tile|#9c4e30","tile|#a85836","tile|#8c4429","tile|#b1623c"],rk:["hip","hip","gable"],pitch:.42,sh:["#4f6246","#5a4632","#4a5a66","#6d3a2c"],chim:"brick|#7b5540",pave:"cobble|#8d8676",gnd:"#7d776a",dmg:.1,balc:.3,shop:.25},
 africa:{n:"North African",wall:["plaster|#d9d2c0","plaster|#e2dac8","plasterb|#d4c9ae","plaster|#c9bc9e","plaster|#ddd3ba","earth|#b89868"],trim:"#e6dfcf",roof:["plaster|#cfc6b0"],rk:["flat"],pitch:0,sh:["#4a6e8a","#5a7a5c",null,null],chim:null,pave:"earth|#a88e5e",gnd:"#a88e5e",dmg:.08,dome:.3,hs:.72,fewwin:1},
 mongol:{n:"Manchurian and Mongolian",wall:["earth|#9a8462","earth|#a48e6a","brick|#8a8478","earth|#907a5a"],trim:"#8a7a60",roof:["tile|#5c5a56","tile|#66625c","thatch|#8f8258"],rk:["gable"],pitch:.5,sh:null,chim:null,pave:"earth|#8a7f52",gnd:"#8a7f52",dmg:.06,hs:.5,fewwin:1},
 normandy:{n:"Norman stone",wall:["stone|#a39a86","stone|#b0a58e","stone|#958c7a","plaster|#cfc6ae","stone|#a8a08c"],trim:"#d8d2c0",roof:["slate|#474b52","slate|#52565a","tile|#8a5238","thatch|#8a7b56"],rk:["gable","gable","gable","hip"],pitch:.82,sh:["#7f8f96","#8a6a50","#d8d2c0",null],chim:"brick|#8a6450",pave:"cobble|#8d8676",gnd:"#7d776a",dorm:.45,dmg:.12,shop:.2}};
// house plots of a block: [x0, x1, z0, z1, height to the eaves, "a" annex with a flat or lean-to roof | "z" ridge across the block]
const TW_LAY=[
 [[-7.3,-1.6,-5.2,1.2,8.6],[-1.5,3.4,-5.2,.4,6.2],[3.5,7.3,-5.2,2,9],[-7.3,-2.4,1.4,5.2,6,"a"],[1.6,7.3,2.2,5.2,6.4]],
 [[-7.3,-.4,-5.2,-.4,9.2],[-.2,7.3,-5.2,0,6.4],[-7.3,-3,-.2,5.2,6.2],[2,7.3,.3,5.2,8.8]],
 [[-7.3,0,-5.2,5.2,8.8],[.2,7.3,-5.2,-.6,6.2],[.2,4,1,5.2,6,"a"],[4.2,7.3,-.4,5.2,8.4]],
 [[-7.3,-3.2,-5.2,5.2,6.4],[-3,2.4,-5.2,1.4,9.2],[2.6,7.3,-5.2,5.2,6.6],[-3,2.4,2.8,5.2,3.4,"a"]],
 [[-7.3,-3.7,-5.2,-.3,8,"z"],[-3.6,0,-5.2,-.3,9.4,"z"],[.1,3.6,-5.2,-.3,7.6,"z"],[3.7,7.3,-5.2,-.3,8.8,"z"],[-7.3,-2.5,.3,5.2,7,"z"],[-2.4,2.4,.3,5.2,8.6,"z"],[2.5,7.3,.3,5.2,7.4,"z"]],
 [[-7.3,1,-5.2,0,9],[-7.3,-2.6,.1,5.2,7.2],[3,7.3,-5.2,-1.6,5.4],[1.8,7.3,1.8,5.2,6.6]],
 [[-7.3,7.3,-5.2,-1.8,8.4],[-7.3,-3.6,-1.7,5.2,7],[3.8,7.3,-1.7,5.2,7.6],[-3.5,3.7,2.4,5.2,5.6]],
 [[-7.3,-.6,-5.2,5.2,7.8],[-.4,7.3,-5.2,-.8,9.4],[-.4,3.2,-.6,5.2,6],[3.4,7.3,1,5.2,4,"a"]]],
 TW_LX=[[[-4.2,1,-4.2,4.2,6.4],[1.2,4.2,-4.2,1.4,8.6]],[[-4.2,4.2,-4.2,.2,7.4],[-4.2,-.4,.4,4.2,5.6]]];
const tw_p=(L,r)=>L[(r()*L.length)|0];
// one wall face of a house: quads laid flat on it. u runs along the wall, y is height, e is how far it stands off
function tw_face(k,px,pz,tx,tz,len){const nx=-tz,nz=tx;return{len,q(c,u,y,w,h,e=.04){const cx=px+tx*u+nx*e,cz=pz+tz*u+nz*e,ax=tx*w/2,az=tz*w/2;k.quad(c,V3(cx-ax,y-h/2,cz-az),V3(cx+ax,y-h/2,cz+az),V3(cx+ax,y+h/2,cz+az),V3(cx-ax,y+h/2,cz-az));},
  // a bar between two points on the face (for timber framing)
  bar(c,u0,y0,u1,y1,wd,e=.05){const dx=u1-u0,dy=y1-y0,l=Math.hypot(dx,dy)||1,ox=-dy/l*wd/2,oy=dx/l*wd/2,P=(u,y)=>V3(px+tx*u+nx*e,y,pz+tz*u+nz*e);k.quad(c,P(u0-ox,y0-oy),P(u1-ox,y1-oy),P(u1+ox,y1+oy),P(u0+ox,y0+oy));},
  box(c,u,y,w,h,d,e=0){k.box(c,Math.abs(tx)*w+Math.abs(nx)*d,h,Math.abs(tz)*w+Math.abs(nz)*d,px+tx*u+nx*(e+d/2),y,pz+tz*u+nz*(e+d/2));},nx,nz,px,pz,tx,tz};}
// roofs. Each is a closed shape so that it throws a proper shadow
function tw_roof(k,x0,x1,z0,z1,h,S,o){const X=(x0+x1)/2,Z=(z0+z1)/2,l=x1-x0,w=z1-z0,rk=o.rk,t=o.t,ov=o.ov??.42,al=o.ridge?o.ridge==="x":l>=w,span=al?w:l,run=al?l:w,rise=span/2*(o.pitch||S.pitch||.6),sn=S.snow?"plaster|#e4e8ea":null;
  // P(a,b,y): a along the ridge, b across, both from the centre
  const P=(a,b,y)=>al?V3(X+a,y,Z+b):V3(X+b,y,Z+a),hr=run/2+ov,hs=span/2+ov,ye=h-ov*(rise/(span/2))*.6;k.c=V3(X,h-1,Z);
  const slope=(A,B,C,D)=>{if(sn){const m=(p,q)=>p.clone().lerp(q,.16);k.quad(t,A,B,m(B,C),m(A,D));k.quad(sn,m(A,D),m(B,C),C,D);}else k.quad(t,A,B,C,D);};
  if(rk==="flat"){const pc=o.c,ph=o.par??.7;k.box(t,l,.16,w,X,h+.02,Z);for(const[a,b,c2,d]of[[X,z0+.14,l,.28],[X,z1-.14,l,.28],[x0+.14,Z,.28,w],[x1-.14,Z,.28,w]])k.box(pc,c2,ph,d,a,h+ph/2,b);k.c=null;return h+ph;}
  if(rk==="lean"){const A=P(-hr,-hs,h+rise*.9),B=P(hr,-hs,h+rise*.9),C=P(hr,hs,h-.1),D=P(-hr,hs,h-.1);k.c=V3(X,h-2,Z);slope(D,C,B,A);k.quad(o.c,P(-run/2,-span/2,h),P(run/2,-span/2,h),P(run/2,-span/2,h+rise*.86),P(-run/2,-span/2,h+rise*.86));for(const s of[-1,1])k.tri(o.c,P(s*run/2,-span/2,h),P(s*run/2,span/2,h),P(s*run/2,-span/2,h+rise*.86));k.c=null;return h+rise;}
  const hip=rk==="hip"||rk==="thatch"&&o.hip,in_=hip?Math.min(run/2-.3,span/2):0,R0=P(-hr+in_+(hip?ov:0),0,h+rise),R1=P(hr-in_-(hip?ov:0),0,h+rise),E=[P(-hr,-hs,ye),P(hr,-hs,ye),P(hr,hs,ye),P(-hr,hs,ye)];
  slope(E[0],E[1],R1,R0);slope(E[2],E[3],R0,R1);if(hip){k.tri(t,E[1],E[2],R1);k.tri(t,E[3],E[0],R0);if(sn){const m=(p,q)=>p.clone().lerp(q,.16);k.c=V3(X,h-3,Z);k.tri(sn,m(E[1],R1).setY(m(E[1],R1).y+.03),m(E[2],R1).setY(m(E[2],R1).y+.03),R1.clone().setY(R1.y+.03));k.tri(sn,m(E[3],R0).setY(m(E[3],R0).y+.03),m(E[0],R0).setY(m(E[0],R0).y+.03),R0.clone().setY(R0.y+.03));}}
  else for(const s of[-1,1]){const a=s*run/2;k.c=V3(X,h,Z);k.tri(o.c,P(a,-span/2,h-.02),P(a,span/2,h-.02),P(a,0,h+rise-.12));if(!hip&&ov>.2){const e=s*hr;k.c=P(s*(hr-2),0,h);k.tri(t,P(e,-hs,ye),P(e,hs,ye),P(e,0,h+rise));}}
  // underside, so the roof is solid
  k.c=V3(X,h+rise,Z);k.quad("#2a2622",E[0],E[1],E[2],E[3]);
  // stepped gables stand up past the roof at both ends
  if(rk==="step")for(const s of[-1,1]){const n=5,a=s*(run/2-.22);for(let i=0;i<n;i++){const ww=span*(1-i/n)+.3,y0=h+(rise+.5)*i/n,hh=(rise+.5)/n+.25;const p=P(a,0,y0+hh/2);k.box(o.c,al?.44:ww,hh,al?ww:.44,p.x,p.y,p.z);k.box(S.trim,al?.5:ww+.1,.12,al?ww+.1:.5,p.x,y0+hh+.02,p.z);}const p=P(a,0,h+rise+.9);k.box(o.c,al?.44:.7,.9,al?.7:.44,p.x,p.y,p.z);}
  k.c=null;return h+rise;}
// a house on its plot. o: c wall, t roof, rk roof kind, adj [heights of the houses that stand against each side: +z, -z, +x, -x]
function tw_house(k,x0,x1,z0,z1,h,S,o={}){const r=k.r,c=o.c||tw_p(S.wall,r),t=o.t||tw_p(S.roof,r),X=(x0+x1)/2,Z=(z0+z1)/2,l=x1-x0,w=z1-z0,rk=o.rk||tw_p(S.rk,r),sh=S.sh?tw_p(S.sh,r):null,adj=o.adj||[0,0,0,0],shell=o.shell;
  const fl=Math.max(1,Math.round(h/(S.tallwin?3.1:2.9))),fh=h/fl,gl="pane|#2a3238",fr=S.trim,log=c.startsWith("log"),ti=S.timber&&!c.startsWith("stone")&&r()<.8?S.timber:null,H=shell?h*(.5+r()*.25):h;
  k.c=null;k.box(c,l,H,w,X,H/2,Z);if(!log)k.box("stone|"+k.tone(c,.6).split("|").pop(),l+.14,.6,w+.14,X,.3,Z);if(!shell&&!log&&S.pitch<.6)k.box(k.tone(c,1.1),l+.2,.2,w+.2,X,h-.1,Z);if(S.band&&fl>1&&!shell)k.box(S.band,l+.1,.14,w+.1,X,fh+.05,Z);
  const F=[tw_face(k,X,z1,1,0,l),tw_face(k,X,z0,-1,0,l),tw_face(k,x1,Z,0,-1,w),tw_face(k,x0,Z,0,1,w)];k.c=V3(X,h/2,Z);
  // the ground floor of a half-timbered house is stone or plaster; above it posts, rails and braces
  F.forEach((f,fi)=>{const n=Math.max(1,Math.floor((f.len-.7)/(S.fewwin?3.4:2.25))),door=o.door===fi||(o.door==null&&fi===(l>=w?0:2)),shop=door&&o.shop;
    for(let i=0;i<fl;i++){const y0=i*fh;if(y0+fh*.5<adj[fi]||y0+fh>H+.05)continue;const y=y0+fh*(S.tallwin?.52:.55)+.1,wh=Math.min(fh*.5,S.tallwin?1.7:1.3),ww=S.fewwin?.7:.85;
      if(ti&&i>0){f.bar(ti,-f.len/2,y0+.08,f.len/2,y0+.08,.2);for(let j=0;j<=n;j++){const u=-f.len/2+.1+(f.len-.2)*j/n;f.bar(ti,u,y0,u,y0+fh,.17);}f.bar(ti,-f.len/2+.1,y0+.1,-f.len/2+.1+Math.min(1.2,f.len*.3),y0+fh-.1,.14);f.bar(ti,f.len/2-.1,y0+.1,f.len/2-.1-Math.min(1.2,f.len*.3),y0+fh-.1,.14);if(i===fl-1)f.bar(ti,-f.len/2,y0+fh-.08,f.len/2,y0+fh-.08,.18);}
      if(shop&&i===0){f.q("#3a3028",0,fh*.46,f.len-.7,fh*.8,.05);for(let j=0;j<n;j++){const u=(j-(n-1)/2)*(f.len-.9)/n;if(j===(n>>1)){f.q("#4a3524",u,fh*.4,1,fh*.74,.07);continue;}f.q(gl,u,fh*.5,(f.len-1.2)/n-.25,fh*.52,.07);}f.box(tw_p(["#6a3a2c","#3f5a48","#4a5560","#7a6a3c"],r),0,fh*.93,f.len-.5,.34,.1);if(r()<.6){const a=f.len*.5-.4,e=1.25,p=(u,y,d)=>V3(f.px+f.tx*u+f.nx*d,y,f.pz+f.tz*u+f.nz*d);k.c=V3(X,0,Z);k.quad(tw_p(["canvas|#a0876a","canvas|#8a7a66","canvas|#7f6f5c","canvas|#9a5a48"],r),p(-a,fh*.86,.06),p(a,fh*.86,.06),p(a,fh*.62,e),p(-a,fh*.62,e));k.c=V3(X,h/2,Z);}continue;}
      for(let j=0;j<n;j++){const u=(j-(n-1)/2)*f.len/n;if(S.fewwin&&i>0&&r()<.35)continue;
        if(i===0&&door&&j===(n>>1)){f.q(fr,u,1.08,1.3,2.2,.03);f.q(shell?"#15120f":tw_p(["#4a3524","#3f4a3c","#5a3a2a","#3a4650"],r),u,1.02,1.02,2.04,.06);f.box("stone|#8a8478",u,.09,1.5,.18,.5);continue;}
        if(shell){f.q("#14110e",u,y,ww,wh,.03);if(r()<.6)f.q("#1c1815",u+(r()-.5)*.3,y+wh*.5+.5,ww*1.2,.9,.035);continue;}
        f.q(fr,u,y,ww+.22,wh+.22,.03);f.q(gl,u,y,ww,wh,.055);f.q(fr,u,y,.06,wh,.07);f.q(fr,u,y+wh*.12,ww,.06,.07);
        if(sh&&!S.fewwin){f.q(sh,u-ww/2-.24,y,.4,wh+.1,.06);f.q(sh,u+ww/2+.24,y,.4,wh+.1,.06);}else if(sh&&S.fewwin)f.q(sh,u,y,ww,wh,.075);
        if(!log)f.box(fr,u,y-wh/2-.1,ww+.3,.09,.16);else{f.q(fr,u,y+wh/2+.2,ww+.5,.2,.05);}
        if(S.balc&&i>0&&j===(n>>1)&&r()<S.balc){f.box("#8a8478",u,y-wh/2-.22,1.7,.12,.7);f.box("#3a3632",u,y-wh/2+.28,1.7,.06,.05,.62);for(const s of[-1,0,1])f.box("#3a3632",u+s*.8,y-wh/2+.05,.06,.5,.05,.62);}}}});
  k.c=null;
  if(shell){ // burnt out: jagged wall tops, no roof, rubble on the floor
    for(let i=0;i<Math.round((l+w)/1.2);i++){const s=r()<.5,e=r()<.5?1:-1,a=(r()-.5)*(s?l:w)*.92,hh=.5+r()*(h-H)*1.05,ww=.8+r()*1.6;k.box(c,s?ww:.42,hh,s?.42:ww,s?X+a:X+e*(l/2-.21),H+hh/2-.02,s?Z+e*(w/2-.21):Z+a);}
    k.box("#1a1714",l-.8,.1,w-.8,X,H+.03,Z);for(let i=0;i<5;i++)k.box(tw_p(["#4a4038","#5a4a40","#3a342e","#6a5448"],r),.8+r()*1.6,.3+r()*.5,.6+r()*1.2,X+(r()-.5)*(l-1.6),H+.2,Z+(r()-.5)*(w-1.6),(r()-.5)*.6,r()*3);
    for(let i=0;i<2;i++)k.box("#241f1a",.16,.16,Math.min(w,l)*.9,X+(r()-.5)*l*.5,H+.5+r(),Z,(r()-.5)*.5,r()<.5?0:1.57,(r()-.5)*.6);return H;}
  if(o.annex){const top=tw_roof(k,x0,x1,z0,z1,h,S,{rk:S.rk[0]==="flat"||r()<.4?"flat":"lean",c,t,pitch:.35,ov:.25});return top;}
  const rise=tw_roof(k,x0,x1,z0,z1,h,S,{rk,c,t,ridge:o.ridge,pitch:o.pitch,par:o.par}),al=o.ridge?o.ridge==="x":l>=w,span=al?w:l,rr=rise-h;
  // chimneys, dormers, a dome on a flat roof, a hole from a shell
  if(S.chim&&rk!=="flat"){const n=l*w>60&&r()<.5?2:1;for(let i=0;i<n;i++){const a=(n>1?(i?.3:-.3):(r()-.5)*.5)*(al?l:w),b=(r()-.5)*span*.3,cx=al?X+a:X+b,cz=al?Z+b:Z+a,top=rise+.5-Math.abs(b)/(span/2)*rr*.6;k.box(S.chim,.62,top-h+.2,.55,cx,(top+h)/2+.1,cz);k.box("#4a433c",.76,.14,.68,cx,top+.22,cz);if(S.snow)k.box("plaster|#e4e8ea",.7,.1,.62,cx,top+.33,cz);}}
  if(S.dorm&&rk==="gable"&&!o.ridge&&r()<S.dorm&&(al?l:w)>5){const n=(al?l:w)>8?2:1;for(const sd of[1,-1])for(let i=0;i<n;i++){const a=(n>1?(i?.24:-.24):0)*(al?l:w),b=sd*span*.27,y=h+rr*.42,p=al?[X+a,Z+b]:[X+b,Z+a];k.box(c,al?1.1:.9,.9,al?.9:1.1,p[0],y+.2,p[1]);k.box(t,al?1.3:1.1,.12,al?1.1:1.3,p[0],y+.7,p[1]);const f=al?tw_face(k,p[0],p[1]+sd*.45,sd,0,1):tw_face(k,p[0]+sd*.45,p[1],0,-sd,1);k.c=V3(p[0],y,p[1]);f.q("pane|#2a3238",0,y+.22,.6,.6,.02);k.c=null;}}
  if(rk==="flat"&&S.dome&&r()<S.dome&&l>3.4&&w>3.4){const R=Math.min(l,w)*.3;k.turn("plaster|#e6e0d2",[X,h+.1,Z],"y",[[0,R],[R*.35,R*.94],[R*.7,R*.7],[R*.92,R*.38],[R,0]],12);}
  if(rk==="flat"&&S.fewwin&&r()<.4){const f=F[r()<.5?0:2];k.c=V3(X,h/2,Z);for(let i=0;i<3;i++)f.box("#5a4632",(i-1)*f.len*.3,h-.5,.14,.14,.7);k.c=null;}
  if(o.hole&&rk!=="flat"){const a=(r()-.5)*(al?l:w)*.4,sd=r()<.5?1:-1,b=sd*span*.24,y=h+rr*.52,p=al?[X+a,Z+b]:[X+b,Z+a],an=Math.atan2(rr,span/2)*sd;k.box("#14110e",al?2.2:1.5,.1,al?1.5:2.2,p[0],y+.12,p[1],al?0:-an,0,al?an:0);for(let i=0;i<3;i++)k.box("#3a2c20",al?.12:1.5,.14,al?1.5:.12,p[0]+(al?(i-1)*.6:0),y+.2,p[1]+(al?0:(i-1)*.6),al?0:-an,0,al?an:0);}
  return rise;}
// what stands against each side of plot i, so that hidden windows are left out
function tw_adj(L,i){const[x0,x1,z0,z1]=L[i],A=[0,0,0,0],ov=(a0,a1,b0,b1)=>Math.max(0,Math.min(a1,b1)-Math.max(a0,b0));L.forEach((q,j)=>{if(j===i)return;const[a0,a1,b0,b1,hh]=q;if(Math.abs(b0-z1)<.5&&ov(x0,x1,a0,a1)>(x1-x0)*.55)A[0]=Math.max(A[0],hh);if(Math.abs(b1-z0)<.5&&ov(x0,x1,a0,a1)>(x1-x0)*.55)A[1]=Math.max(A[1],hh);if(Math.abs(a0-x1)<.5&&ov(z0,z1,b0,b1)>(z1-z0)*.55)A[2]=Math.max(A[2],hh);if(Math.abs(a1-x0)<.5&&ov(z0,z1,b0,b1)>(z1-z0)*.55)A[3]=Math.max(A[3],hh);});return A;}
// small things of the street and yard
const TW_PROP={
 cart(k,x,z,ry){k.at([x,0,z],()=>{k.box("board|#6a563c",2.2,.12,1.1,0,.75,0);for(const s of[-1,1]){k.box("board|#5c4a34",2.2,.5,.08,0,1,s*.55);k.turn("#3a3028",[.1,.55,s*.66],"z",[[-.05,.55],[.05,.55]],10);}k.bar("#5c4a34",[1.1,.75,.35],[2.7,.45,.3],.05);k.bar("#5c4a34",[1.1,.75,-.35],[2.7,.45,-.3],.05);},ry);},
 well(k,x,z){k.turn("stone|#8a8478",[x,0,z],"y",[[0,1.1],[.9,1.1],[.9,.8],[.3,.8]],12);for(const s of[-1,1])k.bar("#5a4632",[x+s*.95,0,z],[x+s*.95,2.3,z],.08);k.box("board|#5a4632",2.5,.1,1.3,x,2.4,z,.0,0,.35);k.box("board|#5a4632",2.5,.1,1.3,x,2.4,z,0,0,-.35);k.bar("#3a3028",[x-.9,1.7,z],[x+.9,1.7,z],.07);},
 pole(k,x,z,h=7.5){k.bar("#4a3c2c",[x,0,z],[x,h,z],.11,.08,6);k.box("#4a3c2c",1.5,.1,.1,x,h-.5,z);k.box("#4a3c2c",1.2,.1,.1,x,h-1,z);for(const s of[-.6,.6])k.bar("#b9b6a8",[x+s,h-.45,z],[x+s,h-.28,z],.05,.04,5);},
 fence(k,x0,z0,x1,z1,c="board|#6a5a44",h=1.1){const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/1.5)),a=-Math.atan2(z1-z0,x1-x0);for(let i=0;i<=n;i++)k.box(c,.12,h+.15,.12,x0+(x1-x0)*i/n,(h+.15)/2,z0+(z1-z0)*i/n);for(const y of[h*.45,h*.9])k.box(c,l,.12,.05,(x0+x1)/2,y,(z0+z1)/2,0,a);},
 wall(k,x0,z0,x1,z1,c,h=1.5){const l=Math.hypot(x1-x0,z1-z0),a=-Math.atan2(z1-z0,x1-x0);k.box(c,l,h,.4,(x0+x1)/2,h/2,(z0+z1)/2,0,a);k.box(k.tone(c,1.12),l+.1,.12,.5,(x0+x1)/2,h+.05,(z0+z1)/2,0,a);},
 stack(k,x,z,c="thatch|#a8985c"){k.turn(c,[x,0,z],"y",[[0,1.5],[1.2,1.6],[2.2,1],[2.9,.1]],10);},
 pile(k,x,z,ry=0){k.at([x,0,z],()=>{for(let j=0;j<3;j++)for(let i=0;i<5-j;i++)k.bar("#7a6248",[-.9,.14+j*.25,-.5+i*.27+j*.13],[.9,.14+j*.25,-.5+i*.27+j*.13],.13,.13,6);},ry);},
 crates(k,x,z){k.boxes(x,z,[[0,0,0,1,.6,.7],[1.1,0,.1,.9,.5,.7],[.4,.6,0,.9,.5,.6]]);},
 rubble(k,x,z,R,n=8){for(let i=0;i<n;i++){const a=k.r()*TAU,d=Math.sqrt(k.r())*R;k.box(tw_p(["brick|#6a4638","#5a5048","#7a7268","brick|#7a4f3e","#3a342e"],k.r),.5+k.r()*1.3,.25+k.r()*.5,.4+k.r()*1,x+Math.cos(a)*d,.15+(1-d/R)*R*.14,z+Math.sin(a)*d,(k.r()-.5)*.7,k.r()*3,(k.r()-.5)*.5);}},
 // yurt: felt on a lattice, roped round, smoke ring on top
 ger(k,x,z,R=2.4){k.turn("canvas|#cfc8b6",[x,0,z],"y",[[0,R],[1.5,R],[2.5,R*.3],[2.65,R*.22]],14);k.turn("#6a5a44",[x,0,z],"y",[[.7,R+.03],[.82,R+.03]],14);k.turn("#6a5a44",[x,0,z],"y",[[1.3,R+.03],[1.4,R+.03]],14);k.turn("#3a3028",[x,2.62,z],"y",[[0,R*.24],[.1,R*.2],[.1,0]],10);k.box("#7a3a2a",.1,1.3,.8,x+R,.7,z);}};
// the paved or trodden ground a block stands on
const tw_base=(k,S,l,w)=>k.cham(S.pave,l,.2,w,0,.1,0,.05);
// ---------- a block ----------
function tw_block(S,st,li,alt,corner){const k=new BKit(STYLE.it,"it"),r=k.r=rng(st.length*131+li*733+alt*97+(corner?4001:5));tw_base(k,S,corner?9.6:16,corner?9.6:11.8);
  if(TW_BLK[st]){TW_BLK[st](k,S,li,alt,corner,r);return k;}
  const L=(corner?TW_LX[alt]:TW_LAY[(li+alt*4)%8]).map(q=>q.slice()),hs=S.hs||1;L.forEach(q=>q[4]=Math.max(3,q[4]*hs*(.92+r()*.16)));
  L.forEach((q,i)=>{const[x0,x1,z0,z1,h,fg]=q,dm=r();tw_house(k,x0,x1,z0,z1,h,S,{adj:tw_adj(L,i),annex:fg==="a",ridge:fg==="z"?"z":undefined,shop:S.shop&&r()<S.shop,shell:dm<(S.dmg>.3?S.dmg*.7:S.dmg*.3),hole:dm>1-S.dmg});});
  // yard: a garden wall across the open side, a shed, a cart or stores
  const e=corner?4.2:7.3,f=corner?4.2:5.2;if(!corner){const free=(x,z)=>!L.some(q=>x>q[0]-.3&&x<q[1]+.3&&z>q[2]-.3&&z<q[3]+.3);for(const[x,z]of[[0,4.6],[-.3,3.2],[5.5,4.4],[-5,4.4],[0,-4.4]]){if(!free(x,z))continue;const u=r();if(u<.3)TW_PROP.cart(k,x,z,r()*3);else if(u<.5)TW_PROP.pile(k,x,z,r()*3);else if(u<.7)TW_PROP.crates(k,x-.5,z);if(S.dmg>.3)TW_PROP.rubble(k,x,z,1.6,7);break;}
    for(let x=-6.5;x<6.6;x+=1.3)if(free(x,5)&&free(x+1.3,5)){TW_PROP.wall(k,x,5,x+1.3,5,S.wall[0],1.4);}}
  if(S.dmg>.3)for(let i=0;i<4;i++){const a=r()*TAU;TW_PROP.rubble(k,Math.cos(a)*(e+.4),Math.sin(a)*(f+.2),1.3,5);}
  if(!corner&&r()<.5)k.lamp(e+.2,(r()-.5)*8,5.4,Math.PI);else if(!corner&&r()<.5)TW_PROP.pole(k,-e-.2,(r()-.5)*8);return k;}
// villages built house by house instead of in closed blocks
const TW_BLK={
 russia(k,S,li,alt,corner,r){const e=corner?4.2:7.2,f=corner?4.2:5.1,fc="board|#6a5a44";TW_PROP.fence(k,-e,-f,e,-f,fc);TW_PROP.fence(k,-e,f,-1.5,f,fc);TW_PROP.fence(k,1.5,f,e,f,fc);TW_PROP.fence(k,-e,-f,-e,f,fc);TW_PROP.fence(k,e,-f,e,f,fc);
  const izba=(x,z,l,w,rx)=>{const h=2.9+r()*.5;tw_house(k,x-l/2,x+l/2,z-w/2,z+w/2,h,S,{ridge:rx?"x":"z",door:rx?0:2,hole:r()<S.dmg,pitch:.7+r()*.15});const d=rx?[x+l*.2,z+w/2+.5]:[x+l/2+.5,z+w*.2];k.box("board|#6a5a44",rx?1.6:1,.14,rx?1:1.6,d[0],2.2,d[1]);for(const s of[-1,1])k.bar("#5a4a38",rx?[d[0]+s*.7,0,d[1]+.4]:[d[0]+.4,0,d[1]+s*.7],rx?[d[0]+s*.7,2.2,d[1]+.4]:[d[0]+.4,2.2,d[1]+s*.7],.06);};
  if(corner){izba(-.6,-1,5.2,4.4,alt);TW_PROP.pile(k,2.8,2.6,.4);if(alt)TW_PROP.stack(k,2.6,-2.6);return;}
  const v=(li+alt*4)%8;if(v%4===0){izba(-3.6,-1.6,5.6,4.6,1);izba(3.8,1.2,4.6,5.4,0);TW_PROP.stack(k,-4.6,3.2);TW_PROP.well(k,.4,2.6);}
  else if(v%4===1){izba(-4.2,.6,4.6,6,0);izba(2.6,-2,6,4.4,1);tw_house(k,2.4,6.2,2,4.6,2.1,S,{annex:1,c:"board|#6e5c46",t:"board|#5a4c3c"});TW_PROP.pile(k,-.6,3.6,1.57);}
  else if(v%4===2){izba(-3.8,-2,5.6,4.4,1);izba(-3.4,2.8,5,3.6,1);izba(3.8,0,4.8,6.4,0);TW_PROP.cart(k,.4,.4,.6);}
  else{izba(0,-2,7,4.6,1);tw_house(k,-6.6,-3.4,1.4,4.4,2.2,S,{annex:1,c:"board|#6e5c46",t:"thatch|#8c7c50"});TW_PROP.stack(k,4.8,2.8);TW_PROP.stack(k,2,3.4);TW_PROP.well(k,-1.2,2.6);}
  if(v>3)TW_PROP.pole(k,6.6,-4.4,6.5);},
 mongol(k,S,li,alt,corner,r){const e=corner?4.3:7.3,f=corner?4.3:5.2,wc=S.wall[0];for(const[a,b,c,d]of[[-e,-f,e,-f],[-e,-f,-e,f],[e,-f,e,f],[-e,f,-1.6,f],[1.6,f,e,f]])TW_PROP.wall(k,a,b,c,d,wc,1.7);
  const hut=(x0,x1,z0,z1,rx)=>tw_house(k,x0,x1,z0,z1,2.9+r()*.5,S,{ridge:rx?"x":"z",door:rx?0:2,hole:r()<S.dmg});
  if(corner){if(alt)TW_PROP.ger(k,0,-.4,2.5);else hut(-3.4,3.4,-3.6,.4,1);TW_PROP.crates(k,1.6,2.6);return;}
  const v=(li+alt*4)%8;if(v%4===0){hut(-6.4,1.4,-4.4,-.6,1);TW_PROP.ger(k,4.4,1.6,2.3);TW_PROP.cart(k,-3,2.6,.3);}
  else if(v%4===1){TW_PROP.ger(k,-4,-1.4,2.5);TW_PROP.ger(k,1.4,1.6,2.2);hut(3.6,6.6,-4.4,-.4,0);TW_PROP.pile(k,-4.6,3.4);}
  else if(v%4===2){hut(-6.4,6.4,-4.4,-1,1);hut(-6.4,-2.8,.4,4.4,0);TW_PROP.fence(k,1,1.4,6,1.4);TW_PROP.fence(k,1,1.4,1,4.6);TW_PROP.stack(k,4.2,3.2,"thatch|#a09456");}
  else{hut(-6.4,-.6,-4.4,-.8,1);hut(1,6.4,-4.4,-.8,1);TW_PROP.ger(k,-3.6,2.4,2.1);TW_PROP.well(k,2.6,2.6);}}};
// ---------- the landmark in the middle: church, town hall, mosque or temple, with the open square in front (toward +x) ----------
// a tower: square shaft with belfry openings and one of several caps
function tw_tower(k,S,x,z,wd,h,c,t,cap){k.box(c,wd,h,wd,x,h/2,z);k.box(k.tone(c,1.1),wd+.3,.25,wd+.3,x,h,z);const f=[tw_face(k,x,z+wd/2,1,0,wd),tw_face(k,x,z-wd/2,-1,0,wd),tw_face(k,x+wd/2,z,0,-1,wd),tw_face(k,x-wd/2,z,0,1,wd)];k.c=V3(x,h/2,z);for(const q of f){q.q("#17191a",0,h-1.5,wd*.4,1.7,.03);q.q("#17191a",0,h*.5,wd*.2,1.2,.03);}if(cap!=="onion"&&cap!=="dome"&&S.n!=="North African"){f[2].q("#d8d0b8",0,h-3.4,wd*.5,wd*.5,.04);f[2].q("#2a2622",0,h-3.25,.07,wd*.2,.06);f[2].q("#2a2622",wd*.07,h-3.4,wd*.16,.07,.06);}k.c=null;const R=wd/2+.25,sn=S.snow?"plaster|#e4e8ea":t;
  if(cap==="spire"){k.turn(t,[x,h+.1,z],"y",[[0,R*1.42],[1.2,R*1.05],[wd*2.4,.06]],4);if(S.snow)k.turn(sn,[x,h+.14,z],"y",[[.5,R*1.3],[1.24,R*1.08],[wd*1.6,R*.5]],4);k.bar("#3a3632",[x,h+wd*2.4,z],[x,h+wd*2.4+1.2,z],.05);k.box("#3a3632",.07,.07,.6,x,h+wd*2.4+.8,z);return;}
  if(cap==="saddle"){tw_roof(k,x-wd/2,x+wd/2,z-wd/2,z+wd/2,h+.1,S,{rk:"gable",c,t,pitch:1.5,ov:.3});return;}
  if(cap==="helm"){k.turn(t,[x,h+.1,z],"y",[[0,R*1.42],[.9,R*1.2],[1.6,R*.7],[2.6,R*.62],[3.4,R*.8],[4.6,.05]],8);k.bar("#3a3632",[x,h+4.6,z],[x,h+5.8,z],.05);return;}
  if(cap==="onion"){k.turn(c,[x,h,z],"y",[[0,R*.8],[1,R*.7]],8);k.turn(t,[x,h+1,z],"y",[[0,R*.55],[.5,R*.95],[1.2,R*1.05],[1.9,R*.8],[2.6,R*.3],[3.3,.06]],12);k.bar("#8a7a48",[x,h+4.2,z],[x,h+5.6,z],.05);k.box("#8a7a48",.07,.07,.7,x,h+5.1,z);k.box("#8a7a48",.07,.07,.4,x,h+4.75,z,0,0,.35);return;}
  if(cap==="lantern"){k.box(c,wd*.6,1.8,wd*.6,x,h+1,z);k.turn(t,[x,h+1.9,z],"y",[[0,wd*.52],[.8,wd*.44],[1.5,wd*.2],[2.6,.05]],8);k.bar("#3a3632",[x,h+4.4,z],[x,h+5.4,z],.05);return;}
  if(cap==="dome"){k.turn("plaster|#e6e0d2",[x,h+.1,z],"y",[[0,R*.9],[R*.4,R*.86],[R*.75,R*.6],[R*.95,R*.3],[R*1.05,.04]],12);k.bar("#8a7a48",[x,h+R*1.05,z],[x,h+R*1.05+.9,z],.04);return;}
  k.box(c,wd+.1,.7,wd+.1,x,h+.35,z);}
// tall round-topped church windows along a wall face
const tw_lancet=(k,f,n,y,hh)=>{for(let i=0;i<n;i++){const u=(i-(n-1)/2)*f.len/n;f.q("#d0c8b4",u,y,.95,hh+.2,.03);f.q("pane|#2a3040",u,y,.7,hh,.055);f.q("pane|#2a3040",u,y+hh/2+.12,.45,.3,.055);}};
function tw_church(k,S,o){const c=o.c||S.wall[0],t=o.t||S.roof[0],nh=o.nh||7.2;
  // nave along x from the back of the plot to the tower by the square
  tw_house(k,-11.4,.2,-3.9,3.9,nh,S,{c,t,rk:"gable",ridge:"x",pitch:o.pitch||.8,door:9});const f=[tw_face(k,-5.6,3.9,1,0,11.6),tw_face(k,-5.6,-3.9,-1,0,11.6)];k.c=V3(-5.6,3,0);for(const q of f){k.box(c,11.8,nh*.78,.2,-5.6,nh*.39,q.pz+q.nz*.06);tw_lancet(k,q,4,nh*.5,nh*.46);for(let i=0;i<5;i++)q.box(k.tone(c,.9),-5.8+i*2.9,nh*.4,.6,nh*.8,.5);}k.c=null;
  // apse or chancel at the far end, porch and door on the tower
  if(o.apse)k.turn(c,[-11.4,0,0],"y",[[0,3.2],[nh*.8,3.2]],10);if(o.apse)k.turn(t,[-11.4,nh*.8,0],"y",[[0,3.4],[2.2,.1]],10);
  tw_tower(k,S,1.5,0,o.tw||3.8,o.th||15,c,t,o.cap||"spire");k.c=V3(0,2,0);const df=tw_face(k,3.4,0,0,-1,3.8);df.q("#d0c8b4",0,1.7,1.9,3.3,.03);df.q("#3a2c20",0,1.55,1.5,3,.05);k.c=null;k.box("stone|#8a8478",1,.2,3,3.6,.1,0);
  // the priest's house and a low churchyard wall fill the rest of the plot
  tw_house(k,-11.4,-5.6,5.2,8.9,o.side||5.4,S,{});tw_house(k,-11.4,-4.6,-8.9,-5.4,(o.side||5.4)*.85,S,{});
  TW_PROP.wall(k,-4.4,-8.8,3,-8.8,c,1.2);TW_PROP.wall(k,-5.4,8.8,3,8.8,c,1.2);for(let i=0;i<5;i++){const x=-2.6+i*1.2;k.box("stone|#8a8478",.5,.9+.2*(i%2),.14,x,.5,6.6+(i%2)*.9);}}
// the square: paving, a centrepiece, lamps, a cart
function tw_square(k,S,what){k.at([8.3,0,0],()=>{if(what==="fountain"){k.turn("stone|#bdb6a4",[0,0,0],"y",[[0,3.1],[.7,3.1],[.7,2.8],[.42,2.75]],20);k.turn("#5f7f88",[0,.46,0],"y",[[0,2.76],[.02,0]],20);k.turn("stone|#bdb6a4",[0,.4,0],"y",[[0,.6],[1.2,.36],[1.7,1.2],[1.85,1.2],[1.85,.3],[2.7,.2],[2.85,.5]],12);}
    else if(what==="well")TW_PROP.well(k,0,0);
    else if(what==="cross"){for(let i=0;i<3;i++)k.box("stone|#9a9484",2.6-i*.7,.3,2.6-i*.7,0,.15+i*.3,0);k.box("stone|#9a9484",.4,3.6,.4,0,2.7,0);k.box("stone|#9a9484",.34,.34,1.5,0,3.9,0);}
    else if(what==="statue"){k.box("stone|#9a9484",2.2,.4,2.2,0,.2,0);k.box("stone|#a8a290",1.3,2.2,1.3,0,1.5,0);k.box("#5a6258",.5,1.5,.4,0,3.3,0);k.ball("#5a6258",.26,0,4.25,0,1,1,1,false,7);}
    else if(what==="pump"){k.box("stone|#8a8478",1.8,.3,1.8,0,.15,0);k.bar("#3f4440",[0,.3,0],[0,1.7,0],.13);k.bar("#3f4440",[0,1.5,0],[.7,1.2,0],.05);k.box("stone|#8a8478",1,.5,.7,.9,.25,0);}
    else if(what==="palm"){k.turn("plaster|#d9d2c0",[0,0,0],"y",[[0,2.2],[.6,2.2],[.6,1.9],[.3,1.9]],12);k.turn("#5f7f88",[0,.4,0],"y",[[0,1.9],[.02,0]],12);}});
  if(S.pave.startsWith("cobble")){for(const[a,b]of[[4.4,8.6],[4.4,-8.6],[12.6,8.6],[12.6,-8.6]])k.lamp(a,b,4.4,0);for(const z of[-4.6,4.6]){k.cham("board|#5a4a38",1.9,.1,.5,8.3,.5,z,.02);for(const s of[-1,1])k.box("#2a2622",.1,.5,.45,8.3+.75*s,.25,z);}}
  if(k.r()<.7)TW_PROP.cart(k,11.2,5.4+k.r(),2+k.r());TW_PROP.pole(k,13,-9.6,7);if(S.dmg>.3){TW_PROP.rubble(k,6,-6,2,10);TW_PROP.rubble(k,11,3,1.6,7);}}
const TW_HALL={
 ardennes(k,S){tw_church(k,S,{c:"stone|#8f897c",t:"slate|#4b4f55",cap:"spire",th:14.5,apse:1});tw_square(k,S,"pump");},
 normandy(k,S){tw_church(k,S,{c:"stone|#a39a86",t:"slate|#474b52",cap:"saddle",th:14,tw:4.2,pitch:.85});tw_square(k,S,"cross");},
 italy(k,S){tw_church(k,S,{c:"plasterb|#d3c49a",t:"tile|#9c4e30",cap:"lantern",th:16,tw:3.4,pitch:.5,nh:8,apse:1});tw_square(k,S,"fountain");},
 // Rathaus: tall half-timbered hall with a ridge turret and clock, arcade toward the square
 rhine(k,S){tw_house(k,-11.6,-3.2,-8.9,8.9,9.6,S,{c:"plaster|#d6cdb4",t:"slate|#4a4d52",rk:"gable",ridge:"z",pitch:.85,door:2});tw_house(k,-3.1,3.2,-8.9,-3.4,7.6,S,{rk:"gable",ridge:"x"});tw_house(k,-3.1,3.2,3.4,8.9,7.2,S,{rk:"gable",ridge:"x",shop:1,door:2});
  for(let i=0;i<4;i++)k.bar("stone|#a39c8a",[-2.9,0,-2.4+i*1.6],[-2.9,3.2,-2.4+i*1.6],.24,.2,8);k.cham("stone|#a39c8a",1,.4,6.4,-3,3.4,0,.06);tw_tower(k,S,-7.4,0,2.6,16.2,"plaster|#d6cdb4","slate|#4a4d52","helm");tw_square(k,S,"fountain");},
 // stadhuis: brick with stepped gables and a lantern tower
 dutch(k,S){tw_house(k,-11.6,-3.4,-8.9,8.9,9.8,S,{c:"brick|#7a4a38",t:"slate|#4c4f54",rk:"step",ridge:"z",door:2});tw_house(k,-3.3,3.2,-8.9,-3.6,8,S,{rk:"step",ridge:"x"});tw_house(k,-3.3,3.2,3.6,8.9,7.4,S,{rk:"step",ridge:"x",shop:1,door:2});
  tw_tower(k,S,-1.3,0,3.2,15.5,"brick|#7a4a38","slate|#4c4f54","lantern");for(let i=0;i<3;i++)k.box("stone|#b9b3a2",1.3+i*.5,.18,4+i*.5,1+i*.25,.09+(2-i)*.18,0);tw_square(k,S,"pump");},
 // wooden church: log nave, tent roof and an onion dome
 russia(k,S){tw_house(k,-10.6,-1.4,-3.6,3.6,5.2,S,{c:"log|#7a5e40",t:"board|#5a5248",rk:"gable",ridge:"x",pitch:.8,door:9});const f=[tw_face(k,-6,3.6,1,0,9.2),tw_face(k,-6,-3.6,-1,0,9.2)];k.c=V3(-6,2,0);for(const q of f)tw_lancet(k,q,3,3,2.2);k.c=null;
  tw_tower(k,S,.4,0,3.6,9.5,"log|#7a5e40","board|#4f5a50","onion");tw_tower(k,S,-10.2,0,2.4,6.4,"log|#7a5e40","board|#4f5a50","onion");k.box("board|#6a5a44",2.4,.14,3,3,2.6,0);for(const s of[-1,1])k.bar("#5a4a38",[4,0,s*1.3],[4,2.6,s*1.3],.08);
  tw_house(k,-11.2,-6.4,5.4,8.8,2.9,S,{ridge:"x"});tw_house(k,-10.8,-5.4,-8.8,-5.6,2.8,S,{ridge:"x"});TW_PROP.fence(k,-5,8.8,3.2,8.8);TW_PROP.fence(k,-5,-8.8,3.2,-8.8);tw_square(k,S,"well");},
 // department store on the square: a big gutted block with a columned front
 stalin(k,S){tw_house(k,-11.8,-2.2,-8.9,8.9,10.4,S,{c:"plaster|#a39a86",t:"iron|#5a5650",rk:"flat",door:2,shell:0,hole:0});tw_house(k,-2.1,3.2,-8.9,-2.6,8.4,S,{c:"brick|#7a4f3e",shell:1});tw_house(k,-2.1,3.2,3,8.9,9,S,{c:"conc|#8a857a",rk:"flat",door:2});
  for(let i=0;i<4;i++)k.bar("conc|#b0aa9a",[-1.7,0,-1.9+i*1.45],[-1.7,6.4,-1.9+i*1.45],.3,.26,8);k.cham("conc|#b0aa9a",1.3,.6,6.4,-1.8,6.7,0,.06);k.box("#17191a",.1,5,4.4,-2.16,2.6,0);
  k.box("#1c1815",3.6,.12,4.2,-7,10.5,3,0,0,.0);for(let i=0;i<4;i++)k.box("#2a2420",.16,.16,5,-8.6+i*1.1,10.62,3,0,0,(i-1.5)*.08);TW_PROP.rubble(k,1.2,-2.8,2.4,14);tw_square(k,S,"statue");},
 // mosque: prayer hall with a dome, court wall and a square minaret
 africa(k,S){tw_house(k,-11.4,-2,-6.4,6.4,6,S,{c:"plaster|#e2dac8",t:"plaster|#cfc6b0",rk:"flat",door:2,par:.9});k.turn("plaster|#e6e0d2",[-6.8,6,0],"y",[[0,4],[.8,4],[.9,3.8],[2.4,3.3],[3.8,2.2],[4.7,.9],[5,.05]],16);k.bar("#8a7a48",[-6.8,11,0],[-6.8,12,0],.05);
  const f=tw_face(k,-2,0,0,-1,12.8);k.c=V3(-6,3,0);for(let i=0;i<5;i++){if(i===2)continue;f.q("#22201c",(i-2)*2.4,2.1,1.1,2.6,.04);f.q("#22201c",(i-2)*2.4,3.6,.7,.5,.04);}k.c=null;
  tw_tower(k,S,1.2,-6.6,2.8,13.5,"plaster|#e2dac8","plaster|#cfc6b0","dome");k.box("plaster|#d9d2c0",3.6,.3,3.6,1.2,10.2,-6.6);for(const[a,b,c,d]of[[-2,6.4,3.2,6.4],[3.2,6.4,3.2,2],[-2,-6.4,-.4,-6.4]])TW_PROP.wall(k,a,b,c,d,"plaster|#ddd3ba",2.4);
  tw_house(k,-11.4,-6.4,6.6,8.9,3.6,S,{});tw_house(k,-11.4,-5,-8.9,-6.6,3.2,S,{});tw_square(k,S,"palm");},
 // lamasery: a hall with a two-tiered roof behind a gate, prayer flags
 mongol(k,S){const c="earth|#b0a58c",t="tile|#5c5a56";tw_house(k,-11,-2.6,-5.6,5.6,5,S,{c:"plaster|#a8533e",t,rk:"hip",ridge:"z",pitch:.55,door:2});k.box("plaster|#c9b78a",5.2,2.2,6.4,-6.8,7.4,0);tw_roof(k,-9.4,-4.2,-3.2,3.2,8.4,S,{rk:"hip",c,t,pitch:.6,ov:.9,ridge:"z"});k.bar("#8a7a48",[-6.8,10.2,0],[-6.8,11.6,0],.08);
  for(let i=0;i<4;i++)k.bar("#7a2e22",[-2.2,0,-3.6+i*2.4],[-2.2,3.4,-3.6+i*2.4],.2,.2,8);tw_roof(k,-2.8,-1.2,-5,5,3.5,S,{rk:"lean",c,t,pitch:.5,ov:.3,ridge:"z"});
  for(const[a,b,c2,d]of[[-11.6,-8.8,3.2,-8.8],[-11.6,8.8,3.2,8.8],[-11.6,-8.8,-11.6,8.8],[3.2,-8.8,3.2,-2.2],[3.2,2.2,3.2,8.8]])TW_PROP.wall(k,a,b,c2,d,c,2);for(const s of[-1,1]){k.box(c,1,3,1,3.2,1.5,s*2.2);k.box(t,1.5,.2,1.5,3.2,3.1,s*2.2);}
  TW_PROP.ger(k,-.6,-6,2);k.bar("#5a4a38",[1.6,0,6.6],[1.6,6,6.6],.07);for(let i=0;i<5;i++)k.box(["#8a3a2c","#c9b78a","#4a6a8a","#5a7a4c","#d8d2c0"][i],.5,.4,.03,1.6+.5+i*.62,5.6-i*.5,6.6,0,0,-.6);tw_square(k,S,"well");}};
TW_HALL.temperate=TW_HALL.rhine;
function tw_hall(S,st){const k=new BKit(STYLE.it,"it");k.r=rng(st.length*71+77);k.cham(S.pave.replace(/#.*/,m=>"#"+new THREE.Color(m).multiplyScalar(1.08).getHexString()),27,.22,21,0,.11,0,.06);k.at([0,.2,0],()=>TW_HALL[st](k,S));return k;}
// ---------- ruins for the dead districts of Stalingrad: wall pieces with window holes, fallen floors, chimneys ----------
function tw_ruin(v){const k=new BKit(STYLE.it,"it"),r=k.r=rng(900+v*37),c=["brick|#6a463a","brick|#7a4f3e","plasterb|#a39a86","brick|#5e4036"][v%4];
  // a wall 7 long: piers and the strips between the windows, broken off along a ragged line
  const wall=(x0,z,len,hgt,ry)=>k.at([x0,0,z],()=>{const nb=Math.round(len/2.3),bw=len/nb,top=u=>hgt*(.35+.65*Math.max(0,1-Math.abs(u/len-(.2+r()*.1))*1.4))*(.8+r()*.4);for(let i=0;i<=nb;i++){const u=i*bw,hh=Math.max(1.2,top(u));k.box(c,.85,hh,.5,u,hh/2,0);if(i<nb){const h2=Math.min(hh,top(u+bw));for(let y=0;y<h2-.6;y+=3){k.box(c,bw-.8,1.15,.46,u+bw/2,y+.58,0);if(y+2.9<h2)k.box(c,bw-.8,.5,.46,u+bw/2,y+2.75,0);}}}
    for(let i=0;i<4;i++)k.box(tw_p(["brick|#6a4638","#5a5048","#7a7268","#3a342e"],r),.6+r()*1.2,.3+r()*.5,.5+r(),r()*len,.2,(r()<.5?1:-1)*(.6+r()*1.2),(r()-.5)*.6,r()*3);},ry);
  if(v===0){wall(-3.5,0,7,10);}
  else if(v===1){wall(-3.5,0,7,6.5);k.box("conc|#7a766c",5,.25,3.4,-.4,1.3,1.7,0,0,-.5);for(let i=0;i<3;i++)k.box("#2a2420",.16,.2,3.6,-2+i*1.6,1.7,1.7,0,0,-.5);}
  else if(v===2){wall(-3.5,-3.3,7,9.5);wall(-3.3,-3.5,6.6,7,-Math.PI/2);k.box("brick|#6a463a",.9,11,.9,-2.9,5.5,-2.7);k.box("#3a342e",1.1,.2,1.1,-2.9,11.1,-2.7);}
  else{wall(-3.5,0,7,4.2);TW_PROP.rubble(k,0,1.6,2.6,16);k.box("conc|#7a766c",4.4,.25,3,.6,.9,-1.8,.2,.4,.35);k.bar("#4a3a30",[-2.6,.2,1],[1.8,3.4,2.2],.1);k.bar("#4a3a30",[2.6,.2,-1.2],[-.6,2.6,-2.6],.1);}
  return k;}
// ---------- registration: BD keys for the game, the asset library and the menu ----------
// the same villages under snow, for winter battles in the east and in Denmark
for(const st of["russia","rhine"]){const w=st+"_w";TW_ST[w]=Object.assign({},TW_ST[st],{n:TW_ST[st].n+" in snow",snow:1});if(st==="russia")TW_ST[w].roof=["board|#6a5a46","iron|#5c5a56","board|#5f5244"];if(TW_BLK[st])TW_BLK[w]=TW_BLK[st];if(TW_HALL[st])TW_HALL[w]=TW_HALL[st];}
for(const st in TW_ST){for(let li=0;li<4;li++)for(let alt=0;alt<2;alt++)BD["tw_"+st+"_"+"abcd"[li]+alt]=()=>tw_block(TW_ST[st],st,li,alt,0);for(let alt=0;alt<2;alt++)BD["tw_"+st+"_x"+alt]=()=>tw_block(TW_ST[st],st,0,alt,1);BD["tw_"+st+"_hall"]=()=>tw_hall(TW_ST[st],st);}
for(let v=0;v<4;v++)BD["tw_ruin"+v]=()=>tw_ruin(v);
