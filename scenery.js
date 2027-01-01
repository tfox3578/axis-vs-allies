// Scenery, part 1: trees, bushes, hedges and grass. Everything is drawn in code: a small picture sheet of leaf clusters, boughs, bark and blades,
// and tree models made of trunks, limbs and many leaf cards that take those pictures. One material for all trees, one for grass.
const SC={t:{value:0},rv:{value:new Float32Array(48)},L:[],low:0,geo:{},lite:0};
const sc_cv=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h||w;return c;};
// ---------- the picture sheet: 8 x 4 cells of 128 ----------
const SC_CELL={leaf:0,leaf2:1,fine:2,bough:3,boughS:4,bark:5,birch:6,frond:7,twig:8,twigS:9,grass:10,flower:11,wheat:12,reed:13,thorn:14,fir:15,firS:16,leafS:17,hang:18,fern:19,core:20,stalk:21,dry:22,poppy:23,mat:24,ring:25,rock:26,coreS:27,vine:28,snowcap:29,ash:30,white:31};
const jg_AH=1024; // height of the picture sheet: rows 5 to 8 are for the jungle plants (jungle.js)
function sc_uv(c,pad=5){const i=typeof c==="number"?c:SC_CELL[c],x=i%8,y=i>>3;return[(x*128+pad)/1024,(y*128+pad)/jg_AH,(x*128+128-pad)/1024,(y*128+128-pad)/jg_AH];}
function sc_atlas(){if(SC.at)return SC.at;const c=sc_cv(1024,jg_AH),g=c.getContext("2d"),r=rng(4711);
  const cell=(n,f)=>{const i=SC_CELL[n];g.save();g.translate((i%8)*128,(i>>3)*128);g.beginPath();g.rect(0,0,128,128);g.clip();f();g.restore();};
  // l: brightness 0..1, w: warmth. Leaves are painted pale so the tree's own tint decides the color
  const ink=(l,w=0,a=1)=>{const v=Math.max(0,Math.min(1,l));return"rgba("+Math.round(255*v*(.93+w*.07))+","+Math.round(255*v)+","+Math.round(255*v*(.8-w*.12))+","+a+")";};
  const blob=(x,y,rx,ry,a,l,w)=>{g.fillStyle=ink(l,w);g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fill();};
  const cluster=(R,n,sz,gap,snow)=>{for(let p=0;p<3;p++){const m=p===0?n:p===1?n*.6:n*.38;for(let i=0;i<m;i++){const a=r()*TAU,lob=1+.2*Math.sin(a*5+1.3)+.12*Math.sin(a*8+p),d=Math.pow(r(),p?.7:.55)*R*lob*(p?.86:1);if(gap&&r()<gap)continue;
      blob(64+Math.cos(a)*d,64+Math.sin(a)*d,sz*(.6+r()*.7),sz*(.35+r()*.4),r()*3.14,p===0?.34+r()*.16:p===1?.56+r()*.2:.8+r()*.2,r()-.4);}}
    if(snow)for(let i=0;i<snow;i++){const a=r()*TAU,d=Math.sqrt(r())*R*.8;g.fillStyle="rgba("+(232+r()*20|0)+","+(238+r()*16|0)+",250,1)";g.beginPath();g.ellipse(64+Math.cos(a)*d,64+Math.sin(a)*d-3,sz*(1.3+r()),sz*(.8+r()*.6),r()*.6-.3,0,TAU);g.fill();}};
  cell("leaf",()=>cluster(50,150,8.5));cell("leaf2",()=>cluster(48,120,10,.12));cell("fine",()=>cluster(52,260,4.2,.3));cell("leafS",()=>cluster(48,120,8,.1,34));
  cell("core",()=>{g.fillStyle=ink(.3);g.fillRect(0,0,128,128);for(let i=0;i<260;i++)blob(r()*128,r()*128,3+r()*7,2+r()*4,r()*3,.2+r()*.3,r()-.5);});
  cell("coreS",()=>{g.fillStyle=ink(.3);g.fillRect(0,0,128,128);for(let i=0;i<200;i++)blob(r()*128,r()*128,3+r()*7,2+r()*4,r()*3,.2+r()*.3,r()-.5);for(let i=0;i<70;i++){g.fillStyle="rgba(236,240,248,1)";g.beginPath();g.ellipse(r()*128,r()*128,6+r()*10,4+r()*6,0,0,TAU);g.fill();}});
  cell("mat",()=>{g.fillStyle=ink(.36);g.fillRect(0,0,128,128);for(let i=0;i<520;i++)blob(r()*128,r()*128,2.5+r()*5,1.6+r()*3,r()*3,.3+r()*.62,r()-.4);});
  // conifer bough seen from above: stem from the left edge to the tip on the right, side twigs feathered with needles
  const bough=snow=>{const tw=[];for(let i=0;i<13;i++){const t=.06+i/13*.9,x=8+t*112,L=(8+44*Math.sin(Math.PI*Math.pow(t,.7))*(.8+r()*.3))*(1-t*.35);for(const s of[-1,1])tw.push([x,64,x+L*.55,64+s*L,L]);}
    for(let p=0;p<2;p++){g.lineCap="round";for(const[x0,y0,x1,y1,L]of tw){const n=Math.max(4,L*.9|0);for(let i=0;i<n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,a=Math.atan2(y1-y0,x1-x0)+(r()<.5?1:-1)*(.6+r()*.5),l=5+r()*6;g.strokeStyle=ink(p?.62+r()*.3:.3+r()*.2,r()-.6);g.lineWidth=p?2.2:4.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}}
      g.strokeStyle=ink(p?.5:.3,-.5);g.lineWidth=p?3:7;g.beginPath();g.moveTo(4,64);g.lineTo(122,64);g.stroke();}
    if(snow){g.lineCap="round";for(const[x0,y0,x1,y1,L]of tw){g.strokeStyle="rgba("+(228+r()*22|0)+","+(236+r()*16|0)+",248,1)";g.lineWidth=3.8+L*.1;g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+(x1-x0)*.6,y0+(y1-y0)*.6);g.stroke();}g.strokeStyle="rgba(240,244,250,1)";g.lineWidth=10;g.beginPath();g.moveTo(6,64);g.lineTo(108,64);g.stroke();}};
  cell("bough",()=>bough(0));cell("boughS",()=>bough(1));
  // conifer from the side: tip at the top, drooping tiers
  const fir=snow=>{for(let p=0;p<2;p++)for(let j=0;j<12;j++){const y=10+j*9.4,w=5+j*4.6;for(const s of[-1,1])for(let i=0;i<8+j*2;i++){const t=r(),x=64+s*t*w,yy=y+t*t*9+r()*5,a=Math.PI/2-s*(.5+r()*.7),l=6+r()*8;g.strokeStyle=ink(p?.55+r()*.35:.28+r()*.2,r()-.6);g.lineWidth=p?2.2:5;g.lineCap="round";g.beginPath();g.moveTo(x,yy);g.lineTo(x+Math.cos(a)*l,yy+Math.sin(a)*l);g.stroke();}
      if(snow&&p){g.strokeStyle="rgba(236,241,249,1)";g.lineWidth=3.2;for(const s of[-1,1]){g.beginPath();g.moveTo(64,y-1);g.quadraticCurveTo(64+s*w*.4,y,64+s*w*.7,y+5);g.stroke();}}}
    g.strokeStyle=ink(.3,-.3);g.lineWidth=4;g.beginPath();g.moveTo(64,6);g.lineTo(64,126);g.stroke();};
  cell("fir",()=>fir(0));cell("firS",()=>fir(1));
  cell("bark",()=>{g.fillStyle="#6b5a48";g.fillRect(0,0,128,128);for(let i=0;i<150;i++){const x=r()*128,y=r()*128,l=14+r()*40;g.strokeStyle=r()<.55?"rgba(46,36,28,.75)":"rgba(140,124,104,.6)";g.lineWidth=1.5+r()*3;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+r()*6-3,y+l*.3,x+r()*6-3,y+l*.6,x+r()*4-2,y+l);g.stroke();}});
  cell("birch",()=>{g.fillStyle="#d8d5c8";g.fillRect(0,0,128,128);for(let i=0;i<60;i++){g.fillStyle=r()<.7?"rgba(40,38,34,.85)":"rgba(150,146,132,.6)";const w=5+r()*22;g.fillRect(r()*128,r()*128,w,1.5+r()*3.5);}for(let i=0;i<7;i++){g.fillStyle="rgba(36,34,30,.9)";g.beginPath();g.ellipse(r()*128,r()*128,5+r()*5,3+r()*3,0,0,TAU);g.fill();}});
  cell("ring",()=>{g.fillStyle="#7d6a4c";g.fillRect(0,0,128,128);for(let y=0;y<128;y+=9){g.fillStyle="rgba(52,42,28,.7)";g.fillRect(0,y+r()*2,128,2.6);g.fillStyle="rgba(160,140,104,.5)";g.fillRect(0,y+4,128,2);}for(let i=0;i<70;i++){g.fillStyle="rgba(50,40,28,.5)";g.fillRect(r()*128,r()*128,2,5+r()*6);}});
  cell("rock",()=>{g.fillStyle="#8d877b";g.fillRect(0,0,128,128);for(let i=0;i<220;i++){g.fillStyle=["rgba(60,56,50,.5)","rgba(170,164,150,.5)","rgba(110,104,94,.6)","rgba(84,90,70,.35)"][r()*4|0];g.beginPath();g.ellipse(r()*128,r()*128,2+r()*12,1.5+r()*6,r()*3,0,TAU);g.fill();}for(let i=0;i<14;i++){g.strokeStyle="rgba(40,38,34,.6)";g.lineWidth=1+r()*1.5;const x=r()*128,y=r()*128;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*50-25,y+r()*30-15);g.stroke();}});
  cell("ash",()=>{g.fillStyle="#2f2b27";g.fillRect(0,0,128,128);for(let i=0;i<150;i++){g.strokeStyle=r()<.6?"rgba(14,12,11,.8)":"rgba(96,88,80,.5)";g.lineWidth=1.5+r()*3;const x=r()*128,y=r()*128;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*6-3,y+12+r()*30);g.stroke();}});
  cell("white",()=>{g.fillStyle="#fff";g.fillRect(0,0,128,128);});
  cell("snowcap",()=>{for(let i=0;i<60;i++){const a=r()*TAU,d=Math.sqrt(r())*44;g.fillStyle="rgba("+(230+r()*22|0)+","+(237+r()*16|0)+",250,1)";g.beginPath();g.ellipse(64+Math.cos(a)*d,64+Math.sin(a)*d,8+r()*12,6+r()*8,r()*3,0,TAU);g.fill();}});
  cell("frond",()=>{for(let p=0;p<2;p++)for(let i=0;i<34;i++){const t=.04+i/34*.95,x=6+t*116,L=(10+30*Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),.7))*(.85+r()*.3);for(const s of[-1,1]){g.strokeStyle=ink(p?.6+r()*.35:.32+r()*.15,r()-.5);g.lineWidth=p?2.4:4.6;g.lineCap="round";g.beginPath();g.moveTo(x,64);g.quadraticCurveTo(x+L*.35,64+s*L*.6,x+L*.75,64+s*L);g.stroke();}}g.strokeStyle=ink(.62,.6);g.lineWidth=3.2;g.beginPath();g.moveTo(2,64);g.lineTo(124,64);g.stroke();});
  // bare twigs: thick enough to survive when seen small
  const twig=snow=>{const br=(x,y,a,l,w,d)=>{const x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;g.strokeStyle=ink(.3+r()*.14,.5);g.lineWidth=w;g.lineCap="round";g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke();if(snow&&w>2.2){g.strokeStyle="rgba(238,243,250,1)";g.lineWidth=w*.75;g.beginPath();g.moveTo(x,y-w*.45);g.lineTo(x1,y1-w*.45);g.stroke();}if(d>0){const n=d>2?3:2;for(let i=0;i<n;i++)br(x+(x1-x)*(.45+r()*.55),y+(y1-y)*(.45+r()*.55),a+(r()-.5)*1.5,l*(.58+r()*.2),Math.max(1.9,w*.64),d-1);}};
    br(64,126,-Math.PI/2,30,7,4);br(60,120,-Math.PI/2-.5,26,5,3);br(68,120,-Math.PI/2+.5,26,5,3);};
  cell("twig",()=>twig(0));cell("twigS",()=>twig(1));
  const blades=(n,h0,h1,spread,w0,pal)=>{for(let p=0;p<2;p++)for(let i=0;i<n;i++){const x=64+(r()-.5)*spread,h=h0+r()*(h1-h0),tx=x+(r()-.5)*spread*1.1,ty=126-h;g.strokeStyle=pal(p,r());g.lineWidth=w0*(p?.7:1.25);g.lineCap="round";g.beginPath();g.moveTo(x,127);g.quadraticCurveTo(x+(tx-x)*.25,126-h*.6,tx,ty);g.stroke();}};
  cell("grass",()=>blades(46,40,112,56,4.2,(p,q)=>ink(p?.66+q*.34:.42+q*.2,q-.3)));
  cell("dry",()=>{blades(40,60,118,50,3.4,(p,q)=>ink(p?.7+q*.3:.46+q*.2,q*.8));for(let i=0;i<16;i++){const x=24+r()*80,y=8+r()*40;g.fillStyle=ink(.92,.9);g.beginPath();g.ellipse(x,y,2.6,7,(x-64)*.012,0,TAU);g.fill();}});
  cell("flower",()=>{blades(38,36,96,56,4,(p,q)=>"rgb("+(60+q*50|0)+","+(96+q*60|0)+","+(34+q*26|0)+")");for(let i=0;i<22;i++){const x=14+r()*100,y=14+r()*66;g.fillStyle=["#e9e4d0","#d9c552","#e6dcc0","#b9a3c9","#d8c84e"][r()*5|0];g.beginPath();g.arc(x,y,3.4+r()*2.2,0,TAU);g.fill();g.fillStyle="#a8862a";g.beginPath();g.arc(x,y,1.2,0,TAU);g.fill();}});
  cell("poppy",()=>{blades(34,36,92,56,4,(p,q)=>"rgb("+(70+q*50|0)+","+(100+q*56|0)+","+(40+q*26|0)+")");for(let i=0;i<16;i++){const x=14+r()*100,y=16+r()*60;g.fillStyle=r()<.7?"#b3342a":"#3f5aa0";g.beginPath();g.arc(x,y,3.8+r()*2,0,TAU);g.fill();}});
  cell("wheat",()=>{for(let p=0;p<2;p++)for(let i=0;i<44;i++){const x=6+r()*116,h=84+r()*30;g.strokeStyle=ink(p?.62+r()*.2:.42+r()*.14,.2);g.lineWidth=p?2.2:3.4;g.beginPath();g.moveTo(x,127);g.lineTo(x+r()*6-3,127-h);g.stroke();g.fillStyle=ink(p?.84+r()*.16:.6,.7);g.beginPath();g.ellipse(x+r()*4-2,127-h-6,2.8,9,r()*.4-.2,0,TAU);g.fill();}});
  cell("stalk",()=>{for(let i=0;i<9;i++){const x=10+i*13.5+r()*5,h=96+r()*22;g.strokeStyle=ink(.55,.1);g.lineWidth=3.4;g.beginPath();g.moveTo(x,127);g.lineTo(x,127-h);g.stroke();for(let j=0;j<6;j++){const y=120-j*h/6.5,s=j%2?1:-1;g.strokeStyle=ink(.5+r()*.4,-.1);g.lineWidth=4.5;g.lineCap="round";g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*9,y-12,x+s*(13+r()*5),y+4);g.stroke();}g.fillStyle=ink(.95,.9);g.beginPath();g.ellipse(x,127-h-3,2.5,7,0,0,TAU);g.fill();}});
  cell("reed",()=>{for(let p=0;p<2;p++)for(let i=0;i<30;i++){const x=10+r()*108,h=70+r()*50,tx=x+r()*16-8;g.strokeStyle=p?"rgb("+(150+r()*50|0)+","+(150+r()*46|0)+","+(88+r()*30|0)+")":"rgb("+(78+r()*30|0)+","+(84+r()*28|0)+","+(46+r()*20|0)+")";g.lineWidth=p?2.2:3.6;g.beginPath();g.moveTo(x,127);g.quadraticCurveTo(x,127-h*.6,tx,127-h);g.stroke();if(p&&r()<.3){g.fillStyle="#5a4028";g.beginPath();g.ellipse(tx,127-h-6,2.8,8,0,0,TAU);g.fill();}}});
  cell("thorn",()=>{const br=(x,y,a,l,w,d)=>{const x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;g.strokeStyle=ink(.42,.8);g.lineWidth=w;g.lineCap="round";g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke();if(d>0)for(let i=0;i<3;i++)br(x+(x1-x)*(.3+r()*.7),y+(y1-y)*(.3+r()*.7),a+(r()-.5)*1.9,l*.62,Math.max(1.8,w*.66),d-1);else for(let i=0;i<5;i++)blob(x1+r()*14-7,y1+r()*14-7,3.4+r()*2.5,2.2+r()*1.5,r()*3,.6+r()*.4,r()-.3);};for(let i=0;i<6;i++)br(64,64,i/6*TAU+r(),20,4.5,2);});
  cell("hang",()=>{for(let p=0;p<2;p++)for(let i=0;i<26;i++){const x=8+r()*112,l=60+r()*60,x2=x+r()*16-8;for(let j=0;j<14;j++){const t=j/14;blob(x+(x2-x)*t+(r()-.5)*7,4+l*t,4.5+r()*3,2.6+r()*2,1.2+r()*.7,p?.6+r()*.4:.34+r()*.18,r()-.3);}}});
  cell("fern",()=>{for(let p=0;p<2;p++)for(let i=0;i<11;i++){const a=i/11*TAU+r()*.3,L=38+r()*20;for(let j=1;j<9;j++){const t=j/9,x=64+Math.cos(a)*L*t,y=64+Math.sin(a)*L*t,l=(1-t*.8)*11;for(const s of[-1,1]){g.strokeStyle=ink(p?.6+r()*.36:.34+r()*.14,r()-.6);g.lineWidth=p?2.4:4.4;g.lineCap="round";g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a+s*1.25)*l,y+Math.sin(a+s*1.25)*l);g.stroke();}}}});
  cell("vine",()=>{for(let i=0;i<150;i++)blob(8+r()*112,8+r()*112,3+r()*4,2+r()*3,r()*3,.4+r()*.56,r()-.4);});
  if(typeof jg_atlas==="function")jg_atlas(cell,g,r,ink,blob);
  // straight colors for the see-through part: without this, dark fringes show round every leaf
  const im=g.getImageData(0,0,1024,jg_AH),d=im.data;for(let cy=0;cy<jg_AH/128;cy++)for(let cx=0;cx<8;cx++){let R=0,Gc=0,B=0,n=0;for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=2){const q=((cy*128+y)*1024+cx*128+x)*4;if(d[q+3]>200){R+=d[q];Gc+=d[q+1];B+=d[q+2];n++;}}if(!n)continue;R/=n;Gc/=n;B/=n;
    for(let y=0;y<128;y++)for(let x=0;x<128;x++){const q=((cy*128+y)*1024+cx*128+x)*4,a=d[q+3];if(a<255){const f=a/255;d[q]=d[q]*f+R*(1-f)*.8;d[q+1]=d[q+1]*f+Gc*(1-f)*.8;d[q+2]=d[q+2]*f+B*(1-f)*.8;}}}
  const t=SC.at=new THREE.DataTexture(new Uint8Array(d.buffer),1024,jg_AH,THREE.RGBAFormat);t.encoding=THREE.sRGBEncoding;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;}
// ---------- materials ----------
// places where the leaves open up so that men under the trees can be seen: [x, y, radius] x 16, filled every frame
const SC_HOLE=`uniform vec3 uRv[16];varying vec3 vWp;`;
function sc_treeMat(){if(SC.tm)return SC.tm;const m=SC.tm=new THREE.MeshStandardMaterial({map:sc_atlas(),alphaTest:.36,vertexColors:true,side:THREE.DoubleSide,roughness:.94,metalness:0});
  m.onBeforeCompile=s=>{s.uniforms.uT=SC.t;s.uniforms.uRv=SC.rv;
    s.vertexShader="uniform float uT;varying vec3 vWp;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
float wY=max(0.,position.y-1.4);
#ifdef USE_INSTANCING
float wP=instanceMatrix[3][0]*.23+instanceMatrix[3][2]*.19;
#else
float wP=0.;
#endif
float wS=(sin(uT*1.25+wP)+.5*sin(uT*2.7+wP*1.7+position.x))*.014*wY;transformed.x+=wS+sin(uT*3.1+position.z*2.3+wP)*.006*wY;transformed.z+=wS*.6+cos(uT*2.6+position.x*2.1+wP)*.006*wY;`).replace("#include <project_vertex>",`#include <project_vertex>
#ifdef USE_INSTANCING
vWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
vWp=(modelMatrix*vec4(transformed,1.)).xyz;
#endif`);
    s.fragmentShader=SC_HOLE+"\n"+s.fragmentShader.replace("#include <normal_fragment_begin>","float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;").replace("#include <map_fragment>","vec4 texelColor=texture2D(map,vUv,-.8);texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;").replace("#include <alphatest_fragment>",`#include <alphatest_fragment>
if(vWp.y>2.4){vec2 gp=vWp.xz-.843*vWp.y;for(int i=0;i<16;i++){vec3 h=uRv[i];if(h.z>0.){float d=distance(gp,h.xy);if(d<h.z&&fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25))+d*.02)>.2+.8*smoothstep(h.z*.6,h.z,d))discard;}}}`);};
  SC.td=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:sc_atlas(),alphaTest:.36});return m;}
// ---------- building a tree ----------
// b.card: a leaf card; b.tube: trunk or limb; colors are plain multipliers [r,g,b] on the picture
function sc_tb(){const P=[],N=[],U=[],C=[],I=[];let n=0;const v=(x,y,z,nx,ny,nz,u,w,c,f=1)=>{P.push(x,y,z);N.push(nx,ny,nz);U.push(u,w);C.push(c[0]*f,c[1]*f,c[2]*f);return n++;};
  const b={P,I,v,get count(){return n;},get tris(){return I.length/3;},
    // centre c, half-width vector a (picture left to right), half-height vector u (picture bottom to top), normal q
    card(c,a,u,cell,q,col,f0=1,f1=1){const[u0,v0,u1,v1]=sc_uv(cell),i=v(c[0]-a[0]-u[0],c[1]-a[1]-u[1],c[2]-a[2]-u[2],q[0],q[1],q[2],u0,v1,col,f0);v(c[0]+a[0]-u[0],c[1]+a[1]-u[1],c[2]+a[2]-u[2],q[0],q[1],q[2],u1,v1,col,f0);v(c[0]+a[0]+u[0],c[1]+a[1]+u[1],c[2]+a[2]+u[2],q[0],q[1],q[2],u1,v0,col,f1);v(c[0]-a[0]+u[0],c[1]-a[1]+u[1],c[2]-a[2]+u[2],q[0],q[1],q[2],u0,v0,col,f1);I.push(i,i+1,i+2,i,i+2,i+3);},
    // a strip from p0 to p2 through p1 (a bough or frond): the picture runs base (left) to tip (right)
    strip(p0,p1,p2,w,cell,col,f0=1,f1=1){const[u0,v0,u1,v1]=sc_uv(cell),dx=p2[0]-p0[0],dz=p2[2]-p0[2],l=Math.hypot(dx,dz)||1,sx=-dz/l*w,sz=dx/l*w,i=n;[p0,p1,p2].forEach((p,j)=>{const t=j/2,f=f0+(f1-f0)*t,ww=j===0?.55:1,ny=.85,nx=dx/l*.5*(j-.6),nz=dz/l*.5*(j-.6);v(p[0]-sx*ww,p[1],p[2]-sz*ww,nx,ny,nz,u0+(u1-u0)*t,v0,col,f);v(p[0]+sx*ww,p[1],p[2]+sz*ww,nx,ny,nz,u0+(u1-u0)*t,v1,col,f);});I.push(i,i+2,i+1,i+1,i+2,i+3,i+2,i+4,i+3,i+3,i+4,i+5);},
    // rings [[x,y,z,r],...] with k sides
    tube(R,k,cell,col,cap){const[u0,v0,u1,v1]=sc_uv(cell,9),i0=n,bf=cell==="bark"||cell==="ring"?2.6:cell==="ash"?2:cell==="rock"?2:1;col=[col[0]*bf,col[1]*bf,col[2]*bf];let len=0;R.forEach((q,j)=>{if(j)len+=Math.hypot(q[0]-R[j-1][0],q[1]-R[j-1][1],q[2]-R[j-1][2]);const vv=v0+(v1-v0)*((len*.22)%1);for(let i=0;i<=k;i++){const a=i/k*TAU,cx=Math.cos(a),cz=Math.sin(a);v(q[0]+cx*q[3],q[1],q[2]+cz*q[3],cx,.15,cz,u0+(u1-u0)*i/k,vv,col,j?1:.62);}});
      for(let j=0;j<R.length-1;j++)for(let i=0;i<k;i++){const a=i0+j*(k+1)+i,c=a+k+1;I.push(a,c,a+1,a+1,c,c+1);}if(cap){const q=R[R.length-1],c=v(q[0],q[1]+(cap===true?0:cap),q[2],0,1,0,(u0+u1)/2,(v0+v1)/2,col,cap===true?1.25:.8),a=i0+(R.length-1)*(k+1);for(let i=0;i<k;i++)I.push(a+i,c,a+i+1);}},
    // a squat solid of 8 faces that fills the middle of a crown so that you cannot see through it
    core(c,rx,ry,rz,cell,col){const[u0,v0,u1,v1]=sc_uv(cell,10),um=(u0+u1)/2,vm=(v0+v1)/2,i=n,D=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];D.forEach((d,j)=>v(c[0]+d[0]*rx,c[1]+d[1]*ry,c[2]+d[2]*rz,d[0],d[1]*.8+.3,d[2],j<2?(d[0]>0?u1:u0):um,j>3?(d[2]>0?v1:v0):vm,col,d[1]<0?.5:d[1]>0?1.05:.8));for(const[a,q,e]of[[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]])I.push(i+a,i+q,i+e);},
    // a rounded mass of leaf cards on the skin of an egg shape
    crown(r,c,rx,ry,rz,k,sz,cell,col,o={}){const lo=o.lo??-.3;for(let i=0;i<k;i++){const y=lo+(1-lo)*((i+r())/k),a=i*2.4+r()*.9,h=Math.sqrt(Math.max(0,1-y*y)),d=[Math.cos(a)*h,y,Math.sin(a)*h],f=.8+r()*.28,p=[c[0]+d[0]*rx*f,c[1]+d[1]*ry*f,c[2]+d[2]*rz*f];
        let q=[d[0]+(r()-.5)*.5,d[1]+.45+(r()-.5)*.3,d[2]+(r()-.5)*.5],l=Math.hypot(...q);q=q.map(e=>e/l);let ax=[q[2],0,-q[0]],al=Math.hypot(ax[0],ax[2]);if(al<.05){ax=[1,0,0];al=1;}ax=ax.map(e=>e/al);let ay=[q[1]*ax[2]-q[2]*ax[1],q[2]*ax[0]-q[0]*ax[2],q[0]*ax[1]-q[1]*ax[0]];
        const t=r()*TAU,ct=Math.cos(t),st=Math.sin(t),s=sz*(.82+r()*.42),A=ax.map((e,j)=>(e*ct+ay[j]*st)*s),B=ax.map((e,j)=>(-e*st+ay[j]*ct)*s),sh=(.62+.4*(y-lo)/(1-lo))*(.9+r()*.2),nq=[d[0]*.7+q[0]*.3,d[1]*.6+.45,d[2]*.7+q[2]*.3];
        b.card(p,A,B,Array.isArray(cell)?cell[r()*cell.length|0]:cell,nq,col,sh,sh*(o.top||1));}
      if(o.core!==0)b.core(c,rx*.66,ry*.66,rz*.66,o.core||"core",col);},
    geo(){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeBoundingSphere();g.computeBoundingBox();return g;}};return b;}
const sc_c=h=>{const c=lin(h);return[c.r,c.g,c.b];},SC_W=[1,1,1];
// ---------- the kinds of tree. Each takes the builder, a random source and "lite" for the cheaper far-away version ----------
const SC_TREE={
 // spruce or fir: drooping boughs in tiers round a straight stem
 fir(b,r,lt,o={}){const H=9+r()*2.6,R=2.3+r()*.5,sn=o.snow,col=sc_c(o.col||"#3f5236"),tiers=lt?5:7,per=lt?5:6;b.tube([[0,0,0,.3],[.05,H*.5,0,.2],[.08,H*.86,.02,.07]],5,"bark",sc_c("#8a7868"));
  for(let j=0;j<tiers;j++){const t=j/(tiers-1),y=1.5+t*(H-3.2),rr=R*(1-t*.78)*(.9+r()*.2),n=Math.max(3,Math.round(per*(1-t*.45)));for(let i=0;i<n;i++){const a=(i+j*.5+r()*.3)/n*TAU,cx=Math.cos(a),cz=Math.sin(a),dr=.28+r()*.2+(sn?.12:0);b.strip([cx*.1,y+.25,cz*.1],[cx*rr*.55,y+.1-rr*dr*.25,cz*rr*.55],[cx*rr,y-rr*dr,cz*rr],rr*.48,sn?"boughS":"bough",col,.55+.3*t,.9+.3*t);}}
  const w=R*.9,h=H*.56;for(const a of[.4,1.97])b.card([0,H*.48+h*.52,0],[Math.cos(a)*w*.5,0,Math.sin(a)*w*.5],[0,h*.52,0],sn?"firS":"fir",[Math.cos(a+1.57)*.5,.7,Math.sin(a+1.57)*.5],col,.7,1.15);
  b.core([0,H*.36,0],R*.42,H*.3,R*.42,sn?"coreS":"core",col);},
 fir_snow(b,r,lt){SC_TREE.fir(b,r,lt,{snow:1,col:"#4a5e48"});},
 // Scots pine: bare reddish stem, flat ragged crown high up
 pine(b,r,lt){const H=8.5+r()*2.5,lx=(r()-.5)*1.2,lz=(r()-.5)*1.2,col=sc_c("#42562f");b.tube([[0,0,0,.32],[lx*.3,H*.4,lz*.3,.24],[lx,H*.8,lz,.15]],5,"bark",sc_c("#b08a6a"));
  const n=lt?3:4;for(let i=0;i<n;i++){const a=i/n*TAU+r(),d=1+r()*1.1,c=[lx+Math.cos(a)*d,H*.82+r()*1.2,lz+Math.sin(a)*d];b.tube([[lx,H*.66,lz,.11],[c[0],c[1]-.3,c[2],.05]],3,"bark",sc_c("#a8866a"));b.crown(r,c,1.7+r()*.5,.8,1.7+r()*.5,lt?4:6,1.35,["leaf2","fine"],col,{lo:-.1,top:1.15});}},
 // umbrella pine of the south
 stone(b,r,lt){const H=7.5+r()*2,lx=(r()-.5)*1.6,lz=(r()-.5)*1.6,col=sc_c("#3f5430");b.tube([[0,0,0,.36],[lx*.4,H*.45,lz*.4,.28],[lx,H*.82,lz,.2]],5,"bark",sc_c("#a08268"));for(let i=0;i<4;i++){const a=i/4*TAU+r();b.tube([[lx,H*.8,lz,.12],[lx+Math.cos(a)*2,H+.2,lz+Math.sin(a)*2,.05]],3,"bark",sc_c("#a08268"));}
  b.crown(r,[lx,H+.5,lz],3.4+r()*.6,1.05,3.4+r()*.6,lt?9:15,1.7,["leaf2","leaf"],col,{lo:-.05,top:1.2});},
 // oak: short thick stem, heavy limbs, a wide crown of several domes
 oak(b,r,lt,o={}){const col=sc_c(o.col||"#586c37"),H=2.6+r()*1.2,bk=sc_c(o.bark||"#8f8274"),lx=(r()-.5)*.5,lz=(r()-.5)*.5;b.tube([[0,0,0,.46],[lx*.4,H*.5,lz*.4,.34],[lx,H,lz,.3]],6,"bark",bk);
  const n=lt?2:3+(r()<.4?1:0),a0=r()*TAU,k=o.k||1;for(let i=0;i<n;i++){const a=a0+i/n*TAU+(r()-.5)*.5,d=(1.3+r()*.9)*k,c=[lx+Math.cos(a)*d,H+2.2+r()*1.3,lz+Math.sin(a)*d],R=(2.1+r()*.6)*k;b.tube([[lx,H-.1,lz,.2],[lx+(c[0]-lx)*.6,c[1]-1.3,lz+(c[2]-lz)*.6,.12],[c[0],c[1]-.3,c[2],.06]],4,"bark",bk);b.crown(r,c,R,R*.78,R,lt?6:8,1.5*k,o.cell||["leaf","leaf2"],col,{lo:-.35,top:1.12});}
  b.crown(r,[lx,H+3.6*k+r()*.6,lz],2.2*k,1.7*k,2.2*k,lt?5:7,1.55*k,o.cell||["leaf","leaf2"],col,{lo:.05,top:1.18});},
 // lime or elm: taller, one egg-shaped crown
 lime(b,r,lt,o={}){const col=sc_c(o.col||"#566a36"),H=3+r()*1.2,bk=sc_c("#857a6c"),R=2.5+r()*.5;b.tube([[0,0,0,.4],[.1,H,0,.28],[.15,H+3,.05,.14]],6,"bark",bk);for(let i=0;i<3;i++){const a=i*2.1+r();b.tube([[.1,H,0,.14],[Math.cos(a)*1.6,H+2,Math.sin(a)*1.6,.05]],3,"bark",bk);}
  b.crown(r,[.1,H+3.3,0],R,3.5+r()*.5,R,lt?11:17,1.55,["leaf","leaf2"],col,{lo:-.55,top:1.15});},
 // Lombardy poplar: a tall narrow column
 poplar(b,r,lt){const col=sc_c("#5a7038"),H=13+r()*3;b.tube([[0,0,0,.3],[0,H*.5,0,.18],[0,H*.9,0,.05]],5,"bark",sc_c("#8a8272"));const n=lt?7:11;for(let j=0;j<n;j++){const t=j/(n-1),y=2.3+t*(H-3.4),R=(.55+.75*Math.sin(Math.PI*Math.pow(t,.55)))*(1-t*.35);for(let i=0;i<(lt?2:3);i++){const a=j*1.3+i*2.09+r()*.4,cx=Math.cos(a),cz=Math.sin(a);b.card([cx*R,y,cz*R],[-cz*1.1,0,cx*1.1],[cx*.25,1.25,cz*.25],r()<.5?"leaf":"leaf2",[cx*.75,.55,cz*.75],col,.6+.3*t,.85+.3*t);}}
  b.core([0,H*.52,0],.75,H*.4,.75,"core",col);},
 // birch: white stem, light hanging crown
 birch(b,r,lt){const col=sc_c("#6f8444"),H=6+r()*2,lx=(r()-.5)*1.2,lz=(r()-.5)*1.2;b.tube([[0,0,0,.2],[lx*.4,H*.5,lz*.4,.14],[lx,H,lz,.08],[lx*1.2,H+2,lz*1.2,.03]],5,"birch",SC_W);
  b.crown(r,[lx,H+.9,lz],1.8+r()*.3,2.5,1.8+r()*.3,lt?8:13,1.25,"fine",col,{lo:-.6,top:1.2,core:0});if(!lt)for(let i=0;i<4;i++){const a=i*1.6+r();b.card([lx+Math.cos(a)*1.6,H-.3,lz+Math.sin(a)*1.6],[-Math.sin(a)*.9,0,Math.cos(a)*.9],[0,1.2,0],"hang",[Math.cos(a),.5,Math.sin(a)],col,.7,1);}},
 apple(b,r,lt){const col=sc_c("#5a7038"),bk=sc_c("#80705e");b.tube([[0,0,0,.24],[.1,1.3,.05,.2]],5,"bark",bk);for(let i=0;i<3;i++){const a=i*2.1+r();b.tube([[.1,1.25,.05,.11],[Math.cos(a)*1.1,2.3,Math.sin(a)*1.1,.04]],3,"bark",bk);}b.crown(r,[.1,2.9,0],2+r()*.3,1.5,2+r()*.3,lt?8:12,1.2,["leaf","leaf2"],col,{lo:-.35,top:1.15});},
 // cypress: a dark flame
 cypress(b,r,lt){const col=sc_c("#34462e"),H=8.5+r()*2.5;b.tube([[0,0,0,.22],[0,1.4,0,.18]],5,"bark",sc_c("#7a6a58"));const n=lt?6:9;for(let j=0;j<n;j++){const t=j/(n-1),y=1.3+t*(H-2.2),R=(.5+.62*Math.sin(Math.PI*Math.pow(t,.5)))*(1-t*.45);for(let i=0;i<(lt?2:3);i++){const a=j*1.7+i*2.09+r()*.4,cx=Math.cos(a),cz=Math.sin(a);b.card([cx*R,y,cz*R],[-cz*.95,0,cx*.95],[cx*.2,1.15,cz*.2],"leaf",[cx*.75,.5,cz*.75],col,.55+.3*t,.8+.3*t);}}b.core([0,H*.5,0],.72,H*.44,.72,"core",col);},
 // olive: twisted double stem, airy grey-green crown
 olive(b,r,lt){const col=sc_c("#7c8668"),bk=sc_c("#8a7c6a"),a=r()*TAU;b.tube([[0,0,0,.36],[.1,.9,.05,.3]],5,"bark",bk);for(const s of[1,-1]){const c=[Math.cos(a)*1.3*s,3+r()*.6,Math.sin(a)*1.3*s];b.tube([[.1,.8,.05,.2],[c[0]*.5,1.9,c[2]*.5,.14],[c[0],c[1]-.4,c[2],.07]],4,"bark",bk);b.crown(r,c,1.8+r()*.3,1.15,1.8+r()*.3,lt?6:9,1.15,"fine",col,{lo:-.3,top:1.2,core:lt?0:"core"});}},
 // date palm: ringed leaning stem, a head of long fronds, a skirt of dead ones
 palm(b,r,lt){const H=6.5+r()*2.5,lx=(r()-.5)*2.4,lz=(r()-.5)*2.4,col=sc_c("#66783e"),R=[];for(let i=0;i<=5;i++){const t=i/5;R.push([lx*t*t,H*t,lz*t*t,.34-.1*t]);}b.tube(R,6,"ring",SC_W);const n=lt?7:11,L=3.3+r()*.6;
  for(let i=0;i<n;i++){const a=i/n*TAU+r()*.3,cx=Math.cos(a),cz=Math.sin(a),up=.5+r()*.9;b.strip([lx,H,lz],[lx+cx*L*.5,H+up,lz+cz*L*.5],[lx+cx*L,H+up-1.2-r()*.8,lz+cz*L],.85,"frond",col,.75,1.1);}
  if(!lt)for(let i=0;i<4;i++){const a=i*1.6+r(),cx=Math.cos(a),cz=Math.sin(a);b.strip([lx,H-.1,lz],[lx+cx*.9,H-.5,lz+cz*.9],[lx+cx*1.3,H-2.3,lz+cz*1.3],.6,"frond",sc_c("#b09a66"),.8,.9);}b.core([lx,H+.1,lz],.5,.45,.5,"ring",sc_c("#c0a070"));},
 // thorn scrub: a low flat-topped tangle
 thorn(b,r,lt,o={}){const col=sc_c(o.col||"#7c7a50"),n=lt?2:3;for(let i=0;i<n;i++){const a=i/n*TAU+r(),d=.3+r()*.5,h=1+r()*1.1,c=[Math.cos(a)*d*2,h,Math.sin(a)*d*2];b.tube([[0,0,0,.09],[c[0]*.6,h*.7,c[2]*.6,.05]],3,"bark",sc_c("#8a7a62"));const t=r()*TAU,s=1.05+r()*.4;b.card(c,[Math.cos(t)*s,0,Math.sin(t)*s],[-Math.sin(t)*s,.25,Math.cos(t)*s],"thorn",[0,1,0],col,.8,1.05);b.card([c[0],h*.6,c[2]],[Math.cos(t+1)*s*.8,0,Math.sin(t+1)*s*.8],[0,h*.55,0],"thorn",[Math.cos(t+2.57)*.6,.6,Math.sin(t+2.57)*.6],col,.6,.95);}},
 // tussock of coarse dry grass
 tuss(b,r,lt,o={}){const col=sc_c(o.col||"#a09464");for(let i=0;i<3;i++){const a=i*1.05+r()*.4;b.card([0,.55,0],[Math.cos(a)*.8,0,Math.sin(a)*.8],[0,.6,0],"dry",[0,1,0],col,.6,1.05);}},
 // willow: pollarded stem, a wide crown with hanging curtains
 willow(b,r,lt){const col=sc_c("#74864a"),bk=sc_c("#7a6e5e"),H=2+r()*.8;b.tube([[0,0,0,.5],[.1,H,0,.42]],6,"bark",bk);const R=2.8+r()*.6;for(let i=0;i<3;i++){const a=i*2.1+r();b.tube([[.1,H,0,.16],[Math.cos(a)*R*.6,H+1.6,Math.sin(a)*R*.6,.05]],3,"bark",bk);}
  b.crown(r,[.1,H+1.9,0],R,1.7,R,lt?8:12,1.35,"fine",col,{lo:-.1,top:1.2});const n=lt?5:7;for(let i=0;i<n;i++){const a=i/n*TAU+r()*.3,cx=Math.cos(a),cz=Math.sin(a),d=R*(.8+r()*.2);b.card([cx*d,H+.9,cz*d],[-cz*1.15,0,cx*1.15],[cx*.3,-1.1,cz*.3],"hang",[cx*.7,.6,cz*.7],col,1,.75);}},
 // leafless tree of winter or of a shelled town
 bare(b,r,lt,o={}){const sn=o.snow,bk=sc_c(o.bark||"#6e6258"),tc=sc_c(sn?"#c9c4bc":o.tw||"#a89c8c"),H=2.6+r()*1.4;b.tube([[0,0,0,.4],[.1,H*.6,.05,.3],[.15,H,.05,.24]],6,o.cell||"bark",bk);const n=lt?4:6,a0=r()*TAU;
  for(let i=0;i<n;i++){const a=a0+i/n*TAU+(r()-.5)*.6,d=1.6+r()*1.4,y=H+1.8+r()*2.2,cx=Math.cos(a),cz=Math.sin(a),e=[.15+cx*d,y,.05+cz*d];b.tube([[.15,H-.2,.05,.17],[.15+cx*d*.5,H+(y-H)*.45,.05+cz*d*.5,.1],[e[0],e[1],e[2],.04]],3,o.cell||"bark",bk);
    b.card([e[0]+cx*.5,e[1]+.9,e[2]+cz*.5],[-cz*1.5,0,cx*1.5],[cx*.5,1.5,cz*.5],sn?"twigS":"twig",[cx*.5,.7,cz*.5],tc);if(!lt)b.card([e[0],e[1]+.5,e[2]],[cx*1.4,0,cz*1.4],[-cz*1.4,.2,cx*1.4],sn?"twigS":"twig",[0,1,0],tc);}
  b.card([.15,H+3.6,.05],[1.7,0,0],[0,1.9,0],sn?"twigS":"twig",[0,.7,.6],tc);b.card([.15,H+3.6,.05],[0,0,1.7],[0,1.9,0],sn?"twigS":"twig",[.6,.7,0],tc);if(sn)b.card([.15,H+.25,.05],[.55,0,0],[0,0,.55],"snowcap",[0,1,0],SC_W);},
 bare_snow(b,r,lt){SC_TREE.bare(b,r,lt,{snow:1});},
 // shattered trunk: splintered stump with one or two dead limbs
 broken(b,r,lt){const bk=sc_c("#5a5048"),H=2.2+r()*3.2,lx=(r()-.5)*.8;b.tube([[0,0,0,.4],[lx*.5,H*.6,0,.3],[lx,H,.05,.2]],6,r()<.5?"ash":"bark",bk);for(let i=0;i<3;i++){const a=i*2.1+r();b.tube([[lx+Math.cos(a)*.1,H-.1,.05+Math.sin(a)*.1,.08],[lx+Math.cos(a)*.22,H+.5+r()*.7,.05+Math.sin(a)*.22,.01]],3,"ash",bk);}
  if(r()<.75){const a=r()*TAU,d=1.2+r()*1.3,y=H*.75+r()*1.2;b.tube([[lx*.6,H*.62,0,.13],[Math.cos(a)*d*.6,y,Math.sin(a)*d*.6,.08],[Math.cos(a)*d,y+.4,Math.sin(a)*d,.03]],3,"ash",bk);if(r()<.5)b.card([Math.cos(a)*d,y+.9,Math.sin(a)*d],[-Math.sin(a)*1,0,Math.cos(a)*1],[0,1,0],"twig",[0,.7,.6],sc_c("#7a7068"));}},
 bush(b,r,lt,o={}){const col=sc_c(o.col||"#536634"),n=lt?2:3;for(let i=0;i<n;i++){const a=i/n*TAU+r(),d=i?(.5+r()*.5):0,R=.85+r()*.4;b.crown(r,[Math.cos(a)*d,.75+r()*.3,Math.sin(a)*d],R,R*.8,R,lt?3:4,.8,o.cell||["leaf","leaf2"],col,{lo:.05,top:1.15,core:o.core||"core"});}},
 bush_snow(b,r,lt){SC_TREE.bush(b,r,lt,{cell:"leafS",col:"#66705e",core:"coreS"});b.card([0,1,0],[1.2,0,0],[0,.3,1.1],"twigS",[0,1,0],sc_c("#c9c4bc"));},
 bush_dry(b,r,lt){SC_TREE.bush(b,r,lt,{cell:"fine",col:"#827e52"});},
 // a length of hedge, 4.6 long (along x)
 hedge(b,r,lt,o={}){const col=sc_c(o.col||"#48602f"),h=o.h||2.5;b.core([0,h*.4,0],2.9,h*.55,1.25,"mat",col);for(let i=0;i<3;i++){const x=-1.75+i*1.75+(r()-.5)*.4,R=1.25+r()*.3;b.crown(r,[x,h*.52+r()*.3,(r()-.5)*.5],R,h*.42,R*.95,lt?3:5,1.05,o.top?[o.top,"leaf"]:["leaf","leaf2"],col,{lo:-.2,top:1.15,core:0});}},
 hedge_snow(b,r,lt){SC_TREE.hedge(b,r,lt,{col:"#5c6656",top:"leafS",h:2.3});},
 hedge_dry(b,r,lt){SC_TREE.hedge(b,r,lt,{col:"#77744a",top:"fine",h:2});},
 // undergrowth
 fern(b,r){const col=sc_c("#5a7038");for(let i=0;i<2;i++){const a=r()*TAU,x=i*(r()-.5)*1.6,z=i*(r()-.5)*1.6,s=.9+r()*.4;b.card([x,.34+i*.1,z],[Math.cos(a)*s,.1,Math.sin(a)*s],[-Math.sin(a)*s,.12,Math.cos(a)*s],"fern",[0,1,0],col,.8,1.1);}},
 fern_snow(b,r){const a=r()*TAU;b.card([0,.5,0],[Math.cos(a)*.8,0,Math.sin(a)*.8],[0,.5,0],"dry",[0,1,0],sc_c("#b9ad8c"),.7,1);b.card([0,.5,0],[-Math.sin(a)*.8,0,Math.cos(a)*.8],[0,.5,0],"dry",[0,1,0],sc_c("#b9ad8c"),.7,1);},
 // a stump with a pale cut top
 stump(b,r){const bk=sc_c("#7a6c5c"),h=.5+r()*.5;b.tube([[0,0,0,.42],[0,h,0,.34]],6,"bark",bk,true);},
 // boulder
 rock(b,r,lt,o={}){const col=sc_c(o.col||"#9a968c"),n=6,R=[];for(let j=0;j<4;j++){const t=j/3,y=t*.95,rr=[1,.92,.66,.2][j]*(.85+r()*.3);R.push([(r()-.5)*.2,y,(r()-.5)*.2,rr]);}b.tube(R,n,"rock",col,.12);for(let i=0;i<b.P.length;i+=3){const x=b.P[i],z=b.P[i+2],q=1+.22*Math.sin(x*3.1+z*2.3)+.14*Math.sin(z*5.7);b.P[i]=x*q*1.15;b.P[i+2]=z*q*.85;}}};
// logs need full control of the points, so they are built apart
SC_TREE.log=(b,r)=>{const l=2.4+r()*2,bk=sc_c("#7a6c5c"),k=6,[u0,v0,u1,v1]=sc_uv("bark",9),a=r()*.3;for(let j=0;j<2;j++)for(let i=0;i<=k;i++){const t=i/k*TAU,x=(j?l/2:-l/2),rr=j?.24:.3;b.v(x,.28+Math.cos(t)*rr+(j?a:0),Math.sin(t)*rr,0,Math.cos(t)*.8+.3,Math.sin(t),u0+(u1-u0)*i/k,j?v1:v0,bk,Math.cos(t)>-.2?1:.6);}const i0=b.count-2*(k+1);for(let i=0;i<k;i++)b.I.push(i0+i,i0+i+1,i0+k+1+i,i0+i+1,i0+k+2+i,i0+k+1+i);
  for(let j=0;j<2;j++){const x=(j?l/2:-l/2),rr=j?.24:.3,c=b.v(x,.28+(j?a:0),0,j?1:-1,.3,0,(u0+u1)/2,(v0+v1)/2,sc_c("#c9b48c"),1);for(let i=0;i<k;i++)b.I.push(c,i0+j*(k+1)+i,i0+j*(k+1)+i+1);}};
// what stands for "pine", "oak" and "bush" in each theatre, and the tints the leaves may take: [kind, share, [tint from, tint to]]
const SC_N=[[.8,.8,.8],[1.12,1.12,1.06]],SC_FRESH=[[1.05,1.15,.85],[1.4,1.45,1]],SC_AUT=[[1.5,1.1,.7],[2.5,1.35,.6]],SC_AUT2=[[1.1,1,.8],[1.7,1.2,.75]],SC_DRYT=[[1.05,1,.85],[1.45,1.25,.95]],SC_DUST=[[1,.95,.9],[1.3,1.2,1.1]];
const SC_KIT={
 temperate:{pine:[["fir",.7],["pine",.3]],oak:[["oak",.6],["lime",.3],["birch",.1]],bush:[["bush",1]],hedge:"hedge",under:"fern",line:"poplar",tint:SC_N},
 snow:{pine:[["fir_snow",1]],oak:[["bare_snow",1]],bush:[["bush_snow",1]],hedge:"hedge_snow",under:"fern_snow",line:"bare_snow",tint:[[.9,.9,.9],[1.1,1.1,1.1]]},
 spring:{pine:[["fir",.6],["pine",.4]],oak:[["oak",.45,SC_FRESH],["lime",.2,SC_FRESH],["bare",.2,SC_N],["birch",.15,SC_FRESH]],bush:[["bush",1,SC_FRESH]],hedge:"hedge",under:"fern",line:"poplar",tint:SC_N},
 lowland:{pine:[["pine",1]],oak:[["oak",.3,SC_AUT2],["oak",.2,SC_AUT],["lime",.25,SC_AUT],["poplar",.1,SC_AUT2],["birch",.15,SC_AUT]],bush:[["bush",1,SC_AUT2]],hedge:"hedge",under:"fern",line:"poplar",tint:SC_AUT2},
 steppe:{pine:[["birch",1]],oak:[["oak",.5,SC_DRYT],["birch",.35],["lime",.15,SC_DRYT]],bush:[["bush_dry",.7],["bush",.3,SC_DRYT]],hedge:"hedge_dry",under:"tuss",line:"poplar",tint:SC_N},
 rubble:{pine:[["broken",.7],["bare",.3]],oak:[["broken",.45],["bare",.35],["oak",.2,SC_DUST]],bush:[["bush_dry",.6,SC_DUST],["thorn",.4]],hedge:"hedge_dry",under:"tuss",line:"bare",tint:SC_N},
 med:{pine:[["cypress",.5],["stone",.5]],oak:[["olive",.7],["oak",.3,SC_DRYT]],bush:[["bush",.6,SC_DRYT],["bush_dry",.4]],hedge:"hedge",under:"tuss",line:"cypress",tint:SC_N},
 desert:{pine:[["thorn",1]],oak:[["thorn",.7],["tuss",.3]],bush:[["thorn",.5],["tuss",.5]],palm:[["palm",1]],hedge:"hedge_dry",under:"tuss",line:"palm",tint:SC_N},
 dunes:{pine:[["willow",1]],oak:[["willow",.75],["birch",.25]],bush:[["bush_dry",.5],["thorn",.25],["tuss",.25]],hedge:"hedge_dry",under:"tuss",line:"willow",tint:SC_N},
 bocage:{pine:[["pine",.5],["fir",.5]],oak:[["oak",.6],["lime",.3],["birch",.1]],bush:[["bush",1]],hedge:"hedge",under:"fern",line:"poplar",tint:SC_N}};
const SC_VAR={fir:3,fir_snow:3,oak:3,lime:2,bare:3,bare_snow:3,broken:4,palm:3,willow:2,birch:2,olive:2,stone:2,pine:2,rock:3,hedge:2,hedge_snow:2,hedge_dry:2,bush:2,bush_snow:2,bush_dry:2,thorn:2};
function sc_treeGeo(kind,v=0,lite=0){const k=kind+"#"+v+(lite?"L":"");if(SC.geo[k])return SC.geo[k];const b=sc_tb();(SC_TREE[kind]||SC_TREE.oak)(b,rng(kind.length*977+v*131+17+kind.charCodeAt(0)*31),lite);return SC.geo[k]=b.geo();}
// ---------- planting ----------
// many copies of the tree kinds, split into tiles so that only what is on screen is drawn. L[kind#variant] = [[x, y, turn, size, lift, r, g, b, tall], ...]
const SC_NOSH={fern:1,fern_snow:1,tuss:1,reeds:1,stump:1};
function sc_place(TR,o={}){const mat=sc_treeMat(),dm=SC.td,q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3(),m=new THREE.Matrix4(),col=new THREE.Color();
  for(const key in TR){const[kind,vr]=key.split("#"),L=TR[key],geo=sc_treeGeo(kind,+vr||0,SC.lite),ts=o.tile||150,T={},low=/^(fern|tuss|log|stump|rock|reeds)/.test(kind),rad=geo.boundingSphere.radius*1.7,top=geo.boundingBox.max.y*1.6;
    for(const e of L){const k=(e[0]/ts|0)+"_"+(e[1]/ts|0);(T[k]=T[k]||[]).push(e);}
    for(const t in T){const[i,j]=t.split("_").map(Number),g=new THREE.BufferGeometry();g.attributes=geo.attributes;g.index=geo.index;const ox=i*ts+ts/2,oy=j*ts+ts/2;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,top/2,0),ts*.72+rad+top/2);
      const me=new THREE.InstancedMesh(g,mat,T[t].length);me.position.set(ox,0,oy);T[t].forEach((e,n)=>{q.setFromAxisAngle(YA,-e[2]);m.compose(p.set(e[0]-ox,e[4]||0,e[1]-oy),q,s.set(e[3],e[3]*(e[8]||1),e[3]));me.setMatrixAt(n,m);me.setColorAt(n,col.setRGB(e[5]??1,e[6]??1,e[7]??1));});
      me.frustumCulled=true;me.castShadow=!SC_NOSH[kind];me.receiveShadow=true;me.customDepthMaterial=dm;SCN.add(me);if(low)SC.L.push([me,T[t].length,.45]);}}}
// one kind out of a weighted list [[kind, share, tints], ...]
const sc_pick=(L,u)=>{let a=0;for(const e of L){a+=e[1];if(u<a)return e;}return L[L.length-1];};
// where every tree, bush, hedge and reed on the map goes. fl(x,y): terrain flags
function sc_forest(T,M,r,fl){const K=SC_KIT[M.th]||SC_KIT.temperate,TR={},c0={r:K.tint[0][0],g:K.tint[0][1],b:K.tint[0][2]},c1={r:K.tint[1][0],g:K.tint[1][1],b:K.tint[1][2]};
  const put=(kind,x,y,s,h,tn,tall)=>{const v=(hsh(x*7|0,y*13|0)*(SC_VAR[kind]||1))|0,a=tn?{r:tn[0][0],g:tn[0][1],b:tn[0][2]}:c0,b=tn?{r:tn[1][0],g:tn[1][1],b:tn[1][2]}:c1,u=r(),f=.86+r()*.24;(TR[kind+"#"+v]=TR[kind+"#"+v]||[]).push([x,y,r()*6.28,s,h||0,(a.r+(b.r-a.r)*u)*f,(a.g+(b.g-a.g)*u)*f,(a.b+(b.b-a.b)*u)*f,tall||(.9+r()*.25)]);},
   tree=(name,x,y,s,h)=>{const e=sc_pick(K[name]||K.oak,r());put(e[0],x,y,s,h,e[2]);},open=(x,y)=>!(fl(x,y)&43)&&!nearLane(x,y,4);
  const und=K.under,snow=!!T.snow;
  for(const f of G.forests){
    if(f.k==="orch"){const kd=M.th==="med"?"olive":M.th==="desert"?"palm":T.snow?"bare_snow":"apple",st=kd==="olive"?8.5:7.5,a=hsh(f.x|0,f.y|0)*1.5,ca=Math.cos(a),sa=Math.sin(a);for(let v=-f.r;v<f.r;v+=st)for(let u=-f.r;u<f.r;u+=st){const x=f.x+u*ca-v*sa+r()*1.2,y=f.y+u*sa+v*ca+r()*1.2;if(u*u+v*v<f.r*f.r&&fl(x,y)&4&&!nearLane(x,y,4))put(kd,x,y,.85+r()*.25);}continue;}
    if(f.k==="palm"){const st=9;for(let v=-f.r;v<f.r;v+=st)for(let u=-f.r;u<f.r;u+=st){const x=f.x+u+(r()-.5)*7,y=f.y+v+(r()-.5)*7,d=Math.hypot(x-f.x,y-f.y);if(d>f.r||!(fl(x,y)&4)||nearLane(x,y))continue;if(r()<.72)put("palm",x,y,.85+r()*.4);else put(r()<.5?"thorn":"tuss",x,y,.8+r()*.5);if(r()<.5)put("tuss",x+r()*5-2.5,y+r()*5-2.5,.7+r()*.6);}continue;}
    // a wood: trees on a shaken grid so the roof of leaves closes, thicker along the edge, with undergrowth and fallen wood below
    const st=f.r>70?7.4:6.8,pn=r()<.55,name=(u,e)=>f.k==="pine"?(u<(e?.7:.92)?"pine":"bush"):f.k==="oak"?(u<(e?.68:.9)?"oak":"bush"):f.k==="mix"?(u<.45?"pine":u<(e?.8:.93)?"oak":"bush"):(u<(e?.25:.08)?"bush":(r()<.8)===pn?"pine":"oak");
    for(let v=-f.r;v<f.r;v+=st)for(let u=-f.r+((v/st|0)&1)*st*.5;u<f.r;u+=st){const x=f.x+u+(r()-.5)*st*.7,y=f.y+v+(r()-.5)*st*.7,d=Math.hypot(x-f.x,y-f.y);if(d>f.r-.5||!(fl(x,y)&4)||nearLane(x,y))continue;const edge=d>f.r-9||!(fl(x+7,y)&4)||!(fl(x-7,y)&4)||!(fl(x,y+7)&4)||!(fl(x,y-7)&4);
      tree(name(r(),edge),x,y,(edge?.78:.9)+r()*.4);if(edge&&r()<.55){const a=r()*6.28;const X=x+Math.cos(a)*3.4,Y=y+Math.sin(a)*3.4;if(fl(X,Y)&4&&!nearLane(X,Y,3))tree("bush",X,Y,.8+r()*.5);}
      if(r()<.3)put(und,x+r()*6-3,y+r()*6-3,.8+r()*.7);if(r()<.06)put("log",x+r()*5-2.5,y+r()*5-2.5,.8+r()*.4);else if(r()<.05)put("stump",x+r()*5-2.5,y+r()*5-2.5,.8+r()*.5);}}
  // lone trees and scrub in the open
  for(let i=0;i<W*H/9000*(T.dry?.6:1);i++){const x=r()*W,y=r()*H;if(!open(x,y)||fl(x,y)&20||G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<60)||G.blds.some(b=>Math.hypot(b.x-x,b.y-y)<120))continue;const u=r(),t=T.tr,nm=u<t.pine?"pine":u<t.pine+t.oak?"oak":u<t.pine+t.oak+(t.palm||0)?"palm":"bush";
    if(nm==="palm"&&r()<.8){put(r()<.5?"thorn":"tuss",x,y,.6+r()*.5);continue;}tree(nm==="pine"&&r()<.6?"bush":nm,x,y,.65+r()*.45);}
  // a belt round the map
  for(let i=0;i<300*(W+H)/1600;i++){const e=r()*4|0,o=8+r()*80;const x=e<2?r()*(W+160)-80:e===2?-o:W+o,y=e===0?-o:e===1?H+o:r()*(H+160)-80;if((M.sea||[]).some(S=>{const ay=S.p[0][1];return ay<H/2?y<40:y>H-40;})||fl(clamp(x,3,W-3),clamp(y,3,H-3))&3)continue;const u=r(),t=T.tr;tree(u<t.pine?"pine":u<t.pine+t.oak?"oak":"bush",x,y,.8+r()*.6);}
  // hedges: a thick green wall with a tree here and there
  for(const h of M.hg||[]){let acc=0;for(let i=1;i<h.length;i++){const a=h[i-1],b=h[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.max(1,Math.round(d/4.4));for(let q=0;q<n;q++){const x=a[0]+(b[0]-a[0])*(q+.5)/n,y=a[1]+(b[1]-a[1])*(q+.5)/n;if(onLane(x,y)){acc+=d/n;continue;}const v=(hsh(x|0,y|0)*2)|0,u=r(),f=.85+r()*.25;(TR[K.hedge+"#"+v]=TR[K.hedge+"#"+v]||[]).push([x+(r()-.5)*.6,y+(r()-.5)*.6,an+(r()-.5)*.25,.9+r()*.25,0,(c0.r+(c1.r-c0.r)*u)*f,(c0.g+(c1.g-c0.g)*u)*f,(c0.b+(c1.b-c0.b)*u)*f,.85+r()*.4]);acc+=d/n;if(acc>30+r()*36){acc=0;tree("oak",x,y,.62+r()*.3);}}}}
  // rows of trees along some stretches of road, and willows and reeds along the water
  if(K.line&&M.th!=="desert"&&!/iwojima/.test(M.id)/* no avenues on a volcano */)for(const R of M.rd||[]){const P=R.p;let run=0,on=r()<.5,s=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;for(let t=0;t<d;t+=1){s+=1;run-=1;if(run<=0){on=r()<.38;run=70+r()*120;}if(!on||s%15)continue;const x0=a[0]+(b[0]-a[0])*t/d,y0=a[1]+(b[1]-a[1])*t/d;if(sc_mouth(x0,y0)<1)continue;if((M.cx||[]).some(c=>Math.hypot(c.x-x0,c.y-y0)<c.l/2+16))continue;for(const sd of[1,-1]){const x=x0+nx*sd*(R.w/2+4.2),y=y0+ny*sd*(R.w/2+4.2);if(x<6||y<6||x>W-6||y>H-6||fl(x,y)&63||onLane(x,y)||G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<66)||G.blds.some(q=>Math.hypot(q.x-x,q.y-y)<BL[q.k].r+14))continue;put(K.line,x,y,.8+r()*.2,0);}}}}
  const reed=snow?[.5,.42,.26]:T.dry?[.5,.44,.24]:[.42,.46,.26];
  for(const R of M.rv||[]){const P=R.p;let s=0,gap=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,hw=(b[2]||R.w)/2;for(let t=0;t<d;t+=2.2){s+=2.2;const x0=a[0]+(b[0]-a[0])*t/d,y0=a[1]+(b[1]-a[1])*t/d;if(sc_mouth(x0,y0)<1)continue;if((M.cx||[]).some(c=>Math.hypot(c.x-x0,c.y-y0)<c.l/2+c.w/2+8))continue;
      for(const sd of[1,-1]){const n=vnoise(x0*.05+sd*9,y0*.05);if(n>.52){const o=hw+.6+r()*2.2,x=x0+nx*sd*o,y=y0+ny*sd*o;if(x>3&&y>3&&x<W-3&&y<H-3&&!(fl(x,y)&2))(TR["reeds#"+((r()*3)|0)]=TR["reeds#"+((r()*3)|0)]||[]).push([x,y,r()*6.28,.8+r()*.6,0,reed[0]*(.8+r()*.3),reed[1]*(.8+r()*.3),reed[2]*(.8+r()*.3),.8+r()*.5]);}
        if(!T.dry&&!snow&&r()<.03){const o=hw+5+r()*5,x=x0+nx*sd*o,y=y0+ny*sd*o;if(x>6&&y>6&&x<W-6&&y<H-6&&open(x,y)&&!G.cities.some(c=>Math.hypot(c.x-x,c.y-y)<62)&&!G.blds.some(q=>Math.hypot(q.x-x,q.y-y)<BL[q.k].r+14))put("willow",x,y,.75+r()*.35);}}}}}
  return{TR,put,tree};}
// sheaves stood up to dry in a cut field, and a haystack
SC_TREE.stook=(b,r)=>{b.tube([[0,0,0,.62],[0,.8,0,.5],[0,1.25,0,.2],[0,1.55,0,.3]],6,"white",[.36,.3,.16]);};SC_TREE.reeds=(b,r)=>{for(let i=0;i<3;i++){const a=i*1.05+r()*.5,x=(r()-.5)*1.2,z=(r()-.5)*1.2;b.card([x,.95,z],[Math.cos(a)*1,0,Math.sin(a)*1],[0,1,0],"reed",[0,1,0],SC_W,.7,1.05);}};SC_VAR.reeds=3;

// ---------- grass and crops near the camera ----------
// One mesh of a few thousand clumps that follows the view: each clump's place wraps round a window centred on the camera, so it costs nothing to move.
// The clump reads the ground picture under it for its color, and the ground's control picture for where nothing grows and where crop rows run.
function sc_grass(T,mapTex,ctl,th){const N=5200,g=new THREE.InstancedBufferGeometry(),P=[],U=[],Nn=[],I=[];for(let i=0;i<3;i++){const a=i*1.047,c=Math.cos(a)*.62,s=Math.sin(a)*.62,k=i*4;P.push(-c,0,-s,c,0,s,c,.95,s,-c,.95,-s);U.push(0,1,1,1,1,0,0,0);Nn.push(0,1,0,0,1,0,0,1,0,0,1,0);I.push(k,k+1,k+2,k,k+2,k+3);}
  g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));g.setAttribute("normal",new THREE.Float32BufferAttribute(Nn,3));g.setIndex(I);const O=new Float32Array(N*4),Hh=new Float32Array(N*2),r=rng(99);for(let i=0;i<N;i++){O[i*4]=r();O[i*4+1]=r();O[i*4+2]=r()*6.28;O[i*4+3]=.6+r()*.75;Hh[i*2]=i/N;Hh[i*2+1]=r();}
  g.setAttribute("aO",new THREE.InstancedBufferAttribute(O,4));g.setAttribute("aH",new THREE.InstancedBufferAttribute(Hh,2));g.instanceCount=N;
  const m=new THREE.MeshStandardMaterial({map:sc_atlas(),alphaTest:.3,side:THREE.DoubleSide,roughness:1}),tc=lin(T.snow?"#7d746c":T.tufts?T.tufts[0][1]:"#b3a45a").multiplyScalar(T.snow?.8:1),green=!T.snow&&!T.dry&&th!=="rubble"&&th!=="steppe";
  const U_=SC.gu={uT:SC.t,uCam:{value:new THREE.Vector2()},uS:{value:new THREE.Vector2(140,130)},uWH:{value:new THREE.Vector2(W,H)},tCt:{value:ctl},tMp:{value:mapTex},uTint:{value:new THREE.Vector3(tc.r,tc.g,tc.b)},uMix:{value:T.snow?1:T.dry?.75:th==="rubble"?.8:.3},uDen:{value:T.snow?.1:clamp((T.tk==null?1:T.tk)*.8,.18,1)},
    uCell:{value:new THREE.Vector4(SC_CELL[green?"grass":"dry"],SC_CELL[th==="bocage"||th==="lowland"?"poppy":"flower"],green?.07:0,th==="bocage"?.6:th==="steppe"||th==="lowland"?0:.25)},uCrop:{value:SC_CELL.wheat},uSz:{value:T.snow?.75:th==="steppe"||th==="dunes"?1.25:1},uPat:{value:T.snow||T.dry||th==="rubble"?new THREE.Vector2(.5,.62):new THREE.Vector2(.25,.5)}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U_);s.vertexShader=`uniform float uT,uMix,uDen,uCrop;uniform vec2 uPat;uniform float uSz;uniform vec2 uCam,uS,uWH;uniform sampler2D tCt,tMp;uniform vec3 uTint;uniform vec4 uCell;attribute vec4 aO;attribute vec2 aH;varying vec3 vGc;float gh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float gn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}
`+s.vertexShader.replace("#include <begin_vertex>",`const vec2 E1=vec2(.7071,.7071),E2=vec2(-.7071,.7071);
vec2 cq=vec2(dot(uCam,E2),dot(uCam,E1)),oq=mod(aO.xy*uS-cq+uS*.5,uS)-uS*.5,rq=cq+oq,wp=E2*rq.x+E1*rq.y,uw=vec2(wp.x/uWH.x,1.-wp.y/uWH.y);
vec4 ct=texture2D(tCt,uw);vec3 gc=texture2D(tMp,uw).rgb;gc=gc*gc;
float fld=step(.02,ct.g),ang=ct.g*3.14159,tall=fld*step(.45,fract(sin(floor(ct.g*255.+.5)*12.9898)*43758.5453));vec2 nr=vec2(-sin(ang),cos(ang));
if(tall>.5){float dq=dot(wp,nr);wp+=nr*((floor(dq/1.6)+.5)*1.6-dq);}
float pch=gn(wp*.045)*.65+gn(wp*.13+5.)*.35;float keep=mix(smoothstep(uPat.x,uPat.y,pch+(aH.y-.5)*.2),1.,tall)*(1.-smoothstep(.18,.45,ct.r))*(1.-smoothstep(.1,.3,ct.b))*step(aH.x,mix(uDen,1.,tall))*mix(1.,max(tall,uCell.w*step(aH.y,.5)),fld)*step(0.,wp.x)*step(0.,wp.y)*step(wp.x,uWH.x)*step(wp.y,uWH.y);
vec2 eq=abs(oq)/(uS*.5);float sc=aO.w*uSz*keep*(1.-smoothstep(.8,1.,max(eq.x,eq.y)))*mix(1.,1.2,tall);
float cr=cos(aO.z),sr=sin(aO.z);vec3 lp=position;lp.xz=vec2(cr*lp.x-sr*lp.z,sr*lp.x+cr*lp.z);lp*=sc;
float wv=sin(uT*1.7+wp.x*.31+wp.y*.27)+.5*sin(uT*3.3+wp.x*.9+wp.y*.4);lp.x+=wv*.09*lp.y;lp.z+=wv*.05*lp.y;
vec3 transformed=vec3(wp.x+lp.x,lp.y,wp.y+lp.z);
float fl=step(aH.y,uCell.z)*(1.-fld),cl=mix(mix(uCell.x,uCell.y,fl),uCrop,tall);
vUv=(vec2(mod(cl,8.),floor(cl/8.))*128.+4.+uv*120.)/vec2(1024.,${jg_AH}.);
vGc=mix(mix(gc*1.5,uTint,uMix)*(.7+.5*uv.y*-1.+.5)*(.85+.3*aH.y),vec3(.85),fl);`);
    s.fragmentShader="varying vec3 vGc;\n"+s.fragmentShader.replace("#include <normal_fragment_begin>","float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;").replace("#include <map_fragment>","#include <map_fragment>\ndiffuseColor.rgb*=vGc;");};
  const me=SC.grass=new THREE.Mesh(g,m);me.frustumCulled=false;me.receiveShadow=true;me.castShadow=false;SCN.add(me);return me;}
// every frame: wind, the grass window, openings in the leaves over men in the woods, and thinner greenery on slow devices
function sc_frame(dt){if(!G)return;if(!G.paused)SC.t.value+=dt;const u=SC.gu;if(u&&SC.grass){u.uCam.value.set(RN.cx,RN.cy);const z=RN.zoom/60;u.uS.value.set(150*Math.max(.8,z),138*Math.max(.8,z));SC.grass.visible=RN.zoom<200;}
  const a=SC.rv.value;let n=0;if(TSIGHT&&RN.zoom<200)for(const R of G.regs){if(n>=16)break;if(R.fly>0||Math.abs(R.x-RN.cx)+Math.abs(R.y-RN.cy)>RN.zoom*3.4+40)continue;if(!(tflag(R.x,R.y)&4)&&!(tflag(R.x-5,R.y-5)&4))continue;if(R.s[0]!=="p"&&!sees("p",R.x,R.y))continue;a[n*3]=R.x;a[n*3+1]=R.y;a[n*3+2]=11+Math.min(8,R.m.length*.5);n++;}for(;n<16;n++)a[n*3+2]=0;
  const low=RN.low?1:0;if(low!==SC.low){SC.low=low;for(const[me,c,f]of SC.L)me.count=low?Math.max(1,c*f|0):c;if(SC.grass)SC.grass.geometry.instanceCount=low?2000:5200;}}

// ---------- the ground up close ----------
// Four repeating pictures laid over the big ground picture: bare ground of the theatre, earth, crop rows, paving. They are grey on average and only
// add grain: the color comes from the big picture. Which one shows where is read from a second, "control" picture (red earth, green rows and their
// direction, blue paving or hard ground).
function sc_rep(sz,f,noise=7){const c=sc_cv(sz),g=c.getContext("2d"),r=rng(sz*3+f.length*7+(sc_rep.n=(sc_rep.n||0)+1));g.fillStyle="#808080";g.fillRect(0,0,sz,sz);
  // wr: draw the same thing at every wrapped copy so the picture repeats without a seam
  const wr=(x,y,R,d)=>{for(const dx of[-sz,0,sz])for(const dy of[-sz,0,sz])if(x+dx>-R&&x+dx<sz+R&&y+dy>-R&&y+dy<sz+R)d(x+dx,y+dy);};f(g,r,wr,sz);
  {const im=g.getImageData(0,0,sz,sz),d=im.data;let m=0;for(let i=0;i<d.length;i+=4)m+=d[i]+d[i+1]+d[i+2];m=128-m/(d.length*.75);for(let i=0;i<d.length;i+=4){const n=(r()-.5)*noise*2+m;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}g.putImageData(im,0,0);}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
const sc_g=(l,dr=0,dg=0,db=0,a=1)=>"rgba("+clamp(l+dr|0,0,255)+","+clamp(l+dg|0,0,255)+","+clamp(l+db|0,0,255)+","+a+")";
function sc_detail(kind){SC.dt=SC.dt||{};if(SC.dt[kind])return SC.dt[kind];
  const soft=(g,r,wr,sz,n,amp,R0=14,R1=44)=>{for(let i=0;i<n;i++){const x=r()*sz,y=r()*sz,R=R0+r()*(R1-R0),l=r()<.5?128-amp*(.4+r()*.6):128+amp*(.4+r()*.6);wr(x,y,R,(X,Y)=>{const q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,sc_g(l,0,0,0,.55));q.addColorStop(1,sc_g(l,0,0,0,0));g.fillStyle=q;g.fillRect(X-R,Y-R,2*R,2*R);});}};
  const strokes=(g,r,wr,sz,n,l0,l1,len,wd,tint,dir)=>{g.lineCap="round";for(let i=0;i<n;i++){const x=r()*sz,y=r()*sz,a=dir==null?r()*6.28:dir+(r()-.5)*.9,l=len*(.5+r()),v=l0+r()*(l1-l0),t=tint(r());wr(x,y,l+2,(X,Y)=>{g.strokeStyle=sc_g(v,t[0],t[1],t[2],.8);g.lineWidth=wd*(.6+r()*.8);g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l);g.stroke();});}};
  const stones=(g,r,wr,sz,n,s0,s1)=>{for(let i=0;i<n;i++){const x=r()*sz,y=r()*sz,s=s0+r()*(s1-s0),l=96+r()*80,a=r()*3;wr(x,y,s+2,(X,Y)=>{g.fillStyle=sc_g(60,0,0,0,.5);g.beginPath();g.ellipse(X+s*.25,Y+s*.3,s,s*.7,a,0,TAU);g.fill();g.fillStyle=sc_g(l,2,0,-4);g.beginPath();g.ellipse(X,Y,s,s*.7,a,0,TAU);g.fill();});}};
  const base={
   grass:(g,r,wr,sz)=>{soft(g,r,wr,sz,60,22);strokes(g,r,wr,sz,5200,84,180,5,1.5,q=>[-8+q*10,6+q*8,-18]);strokes(g,r,wr,sz,500,150,205,4,1.2,q=>[8,6,-24]);for(let i=0;i<80;i++){const x=r()*sz,y=r()*sz;wr(x,y,4,(X,Y)=>{g.fillStyle=sc_g(74,4,0,-6,.6);g.beginPath();g.arc(X,Y,1+r()*2,0,TAU);g.fill();});}},
   dry:(g,r,wr,sz)=>{soft(g,r,wr,sz,70,26);strokes(g,r,wr,sz,3800,90,186,7,1.4,q=>[10+q*8,4,-22],.9);strokes(g,r,wr,sz,900,70,110,3,1.6,q=>[6,0,-10]);stones(g,r,wr,sz,26,1,2.4);},
   sand:(g,r,wr,sz)=>{soft(g,r,wr,sz,40,14,20,60);for(let j=0;j<22;j++){const y0=j*sz/22;for(let x=0;x<sz;x+=2){const y=y0+Math.sin(x/sz*TAU*3+j*1.7)*3.2+Math.sin(x/sz*TAU*7+j)*1.4,k=.5+.5*Math.sin(x/sz*TAU*2+j*2.3);for(const dy of[-sz,0,sz]){g.fillStyle=sc_g(150+k*14,4,2,-6,.7);g.fillRect(x,y+dy,2,2.2);g.fillStyle=sc_g(104-k*10,0,0,4,.6);g.fillRect(x,y+dy+2.2,2,2.4);}}}stones(g,r,wr,sz,60,.8,2.2);strokes(g,r,wr,sz,90,150,180,3,1,q=>[6,4,-8]);},
   snow:(g,r,wr,sz)=>{soft(g,r,wr,sz,46,9,24,70);strokes(g,r,wr,sz,420,118,140,16,2.4,q=>[-4,0,6],.35);strokes(g,r,wr,sz,160,134,146,9,1.4,q=>[0,0,4],.35);for(let i=0;i<9;i++){const x=r()*sz,y=r()*sz,R=10+r()*20;wr(x,y,R,(X,Y)=>{const q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,"rgba(96,84,66,.34)");q.addColorStop(1,"rgba(96,84,66,0)");g.fillStyle=q;g.fillRect(X-R,Y-R,2*R,2*R);});}strokes(g,r,wr,sz,130,60,96,2.4,1.1,q=>[10,6,-8]);},
   dust:(g,r,wr,sz)=>{soft(g,r,wr,sz,70,24);stones(g,r,wr,sz,240,.8,3.2);for(let i=0;i<260;i++){const x=r()*sz,y=r()*sz,a=r()*3,q=r();wr(x,y,6,(X,Y)=>{g.save();g.translate(X,Y);g.rotate(a);g.fillStyle=q<.4?"rgba(150,92,72,.85)":q<.7?"rgba(168,160,146,.85)":"rgba(70,66,60,.8)";g.fillRect(-2.6,-1.4,5.2+r()*2,2.8);g.restore();});}strokes(g,r,wr,sz,60,50,80,18,1,q=>[0,0,0]);}};
  const D=[sc_rep(256,base[kind]||base.grass),
   sc_rep(256,(g,r,wr,sz)=>{soft(g,r,wr,sz,70,30);stones(g,r,wr,sz,150,.7,3);strokes(g,r,wr,sz,700,84,170,4,1.5,q=>[6,2,-8]);for(let i=0;i<10;i++){const x=r()*sz,y=r()*sz,R=6+r()*12;wr(x,y,R,(X,Y)=>{g.fillStyle="rgba(70,66,62,.45)";g.beginPath();g.ellipse(X,Y,R,R*.55,r()*3,0,TAU);g.fill();});}strokes(g,r,wr,sz,50,52,76,14,1,q=>[0,0,0]);},9),
   sc_rep(256,(g,r,wr,sz)=>{for(let j=0;j<8;j++){const y0=j*32;for(let y=0;y<32;y++){const k=Math.cos(y/32*TAU);g.fillStyle=sc_g(128-k*34,k*3,k*2,-k*4);g.fillRect(0,y0+y,sz,1);}for(let i=0;i<70;i++){const x=r()*sz,y=y0+16+(r()-.5)*11;wr(x,y,5,(X,Y)=>{g.fillStyle=sc_g(138+r()*52,-6,8,-20,.85);g.beginPath();g.ellipse(X,Y,2+r()*2.6,1.6+r()*2,r()*3,0,TAU);g.fill();});}for(let i=0;i<26;i++){g.fillStyle=sc_g(80+r()*30,4,0,-4,.7);g.fillRect(r()*sz,y0+(r()-.5)*7,2+r()*5,1.6+r()*2);}}},6),
   sc_rep(256,(g,r,wr,sz)=>{g.fillStyle="#585858";g.fillRect(0,0,sz,sz);const cw=sz/12,ch=sz/20;for(let j=0;j<20;j++)for(let i=0;i<12;i++){const x=i*cw+(j%2)*cw*.5+(r()-.5)*1.6,y=j*ch,l=108+r()*62,w=cw-2.2-r()*1.2,h=ch-2.2-r();for(const dx of[0,-sz]){g.fillStyle=sc_g(l,2,0,-5);g.beginPath();const X=x+dx+1.1,Y=y+1.1,q=2.6;g.moveTo(X+q,Y);g.lineTo(X+w-q,Y);g.quadraticCurveTo(X+w,Y,X+w,Y+q);g.lineTo(X+w,Y+h-q);g.quadraticCurveTo(X+w,Y+h,X+w-q,Y+h);g.lineTo(X+q,Y+h);g.quadraticCurveTo(X,Y+h,X,Y+h-q);g.lineTo(X,Y+q);g.quadraticCurveTo(X,Y,X+q,Y);g.fill();g.fillStyle=sc_g(l+26,2,0,-5,.5);g.fillRect(X+2,Y+1.4,w-5,1.6);}}soft(g,r,wr,sz,26,16);},5)];
  return SC.dt[kind]=D;}
const SC_BASE={snow:"snow",desert:"sand",dunes:"dry",steppe:"dry",rubble:"dust",med:"dry"};
function sc_groundMat(mapTex,ctl,th){const D=sc_detail(SC_BASE[th]||"grass"),m=new THREE.MeshStandardMaterial({map:mapTex,roughness:1});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tCt:{value:ctl},tD0:{value:D[0]},tD1:{value:D[1]},tD2:{value:D[2]},tD3:{value:D[3]}});
    s.vertexShader="varying vec2 vG;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvG=vec2(position.x+"+(W/2).toFixed(1)+","+(H/2).toFixed(1)+"-position.y);");
    s.fragmentShader=`varying vec2 vG;uniform sampler2D tCt,tD0,tD1,tD2,tD3;
float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float nn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
`+s.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
{vec4 ct=texture2D(tCt,vUv);float m1=nn(vG*.21),m2=nn(vG*.047+3.1),m3=nn(vG*1.7);
vec3 d0=texture2D(tD0,vG/17.).rgb,d0b=texture2D(tD0,vec2(vG.y,-vG.x)/43.7+.37).rgb,det=d0*mix(vec3(1.),d0b*2.,.75);
float dirt=smoothstep(.22,.55,ct.r+(m1-.5)*.3+(m3-.5)*.16);det=mix(det,texture2D(tD1,vG/14.3).rgb,dirt);
float fm=step(.02,ct.g)*(1.-dirt),fa=ct.g*3.14159;vec2 fr=vec2(cos(fa)*vG.x+sin(fa)*vG.y,-sin(fa)*vG.x+cos(fa)*vG.y);det=mix(det,texture2D(tD2,fr/12.8).rgb,fm*.9);
float pv=smoothstep(.28,.5,ct.b+(m1-.5)*.16+(m3-.5)*.1);det=mix(det,texture2D(tD3,vG/11.).rgb,pv);
diffuseColor.rgb*=det*2.*(.76+.2*m2);}`);};return m;}

// ---------- roads ----------
// A ribbon along every road with ruts, a grassy crown, stones and ragged verges; setts near towns
function sc_roadTex(T){const c=sc_cv(512),g=c.getContext("2d"),r=rng(31),half=(x0,paved)=>{const mid=new THREE.Color(T.rd[1]),dk=new THREE.Color(T.rd[0]),lt=new THREE.Color(T.rd[2]),hx=k=>"#"+k.getHexString(),im=g.createImageData(256,512),d=im.data;
    for(let y=0;y<512;y++)for(let x=0;x<256;x++){const u=(x-128)/128,au=Math.abs(u),n=vnoise(x*.09,y*.09)+.5*vnoise(x*.23,(y%512)*.23)-.75,e=1-smoothstep_(.72+n*.12,.98+n*.05,au),q=(y*256+x)*4;let k=mid.clone();
      if(paved){k=new THREE.Color("#8d8779").lerp(new THREE.Color("#6e685c"),hsh(x/15|0,(y+(x/15|0)%2*5)/10|0)*.9);if(x%15<1.3||(y+(x/15|0)%2*5)%10<1.3)k.multiplyScalar(.62);k.multiplyScalar(.9+.2*vnoise(x*.05,y*.05));}
      else{const rut=Math.exp(-Math.pow((au-.36)/.085,2))+.7*Math.exp(-Math.pow((au-.5)/.05,2)),crown=Math.exp(-Math.pow(u/.14,2))*smoothstep_(.35,.7,vnoise(x*.03,y*.02+3));k.lerp(dk,clamp(rut*.75+n*.3,0,1));k.lerp(lt,clamp(.5-rut,0,.5)*vnoise(x*.2,y*.2));if(!T.snow&&!T.dry)k.lerp(new THREE.Color(T.g),crown*.75);k.multiplyScalar(.86+.28*vnoise(x*.4,y*.4));
        if(!T.dry){const pd=smoothstep_(.72,.8,vnoise(x*.035+9,y*.035))*rut;k.lerp(new THREE.Color(T.snow?"#5f6a70":"#3d3a30"),pd*.85);}}
      d[q]=k.r*255;d[q+1]=k.g*255;d[q+2]=k.b*255;d[q+3]=255*clamp(e,0,1)*(paved?1:.96);}
    g.putImageData(im,x0,0);if(!paved)for(let i=0;i<120;i++){const x=x0+40+r()*176,y=r()*512,s=.8+r()*1.8;g.fillStyle=r()<.5?"rgba(60,54,44,.6)":"rgba(170,160,140,.6)";g.beginPath();g.ellipse(x,y,s,s*.7,r()*3,0,TAU);g.fill();}};
  half(0,0);half(256,1);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.premultiplyAlpha=false;return t;}
const smoothstep_=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
// the smoothed line the roads are painted along
function sc_curve(P,st=4){const O=[],add=(x,y)=>O.push([x,y]);if(P.length<3){const a=P[0],b=P[P.length-1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/st));for(let i=0;i<=n;i++)add(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);return O;}
  let s=P[0];for(let i=1;i<P.length-1;i++){const c=P[i],e=[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2],n=Math.max(2,Math.ceil((Math.hypot(c[0]-s[0],c[1]-s[1])+Math.hypot(e[0]-c[0],e[1]-c[1]))/st));for(let k=0;k<n;k++){const t=k/n,a=(1-t)*(1-t),b=2*t*(1-t),d=t*t;add(a*s[0]+b*c[0]+d*e[0],a*s[1]+b*c[1]+d*e[1]);}s=e;}
  const l=P[P.length-1],n=Math.max(1,Math.ceil(Math.hypot(l[0]-s[0],l[1]-s[1])/st));for(let k=0;k<=n;k++)add(s[0]+(l[0]-s[0])*k/n,s[1]+(l[1]-s[1])*k/n);return O;}
// a flat ribbon along a line, faded out at both ends. v runs once per rep units
function sc_ribbon(L,hw,rep,y,fade,o,hideF){const{P,U,C,I}=o;let s=hsh(L[0][0]|0,L[0][1]|0)*40,vn=P.length/3,h0=0,tot=0;const D=[0];for(let i=1;i<L.length;i++)D.push(tot+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty)||1,x=L[i][0],z=L[i][1],h=hideF(x,z),al=fade?smoothstep_(0,fade,Math.min(D[i],tot-D[i])):1;
    P.push(x-ty/l*hw,y,z+tx/l*hw,x+ty/l*hw,y,z-tx/l*hw);U.push(.004,(s+D[i])/rep,.996,(s+D[i])/rep);C.push(1,1,1,al,1,1,1,al);if(i&&!h&&!h0)I.push(vn+i*2-2,vn+i*2,vn+i*2-1,vn+i*2-1,vn+i*2,vn+i*2+1);h0=h;}}
function sc_flat(o,map,ord,off){if(!o.I.length)return;const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(o.P,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(o.U,2));g.setAttribute("color",new THREE.Float32BufferAttribute(o.C,4));g.setIndex(o.I);g.computeVertexNormals();const nr=g.attributes.normal;for(let i=0;i<nr.count;i++)nr.setXYZ(i,0,1,0);
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map,vertexColors:true,transparent:true,depthWrite:false,roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:off,polygonOffsetUnits:off}));m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=ord;SCN.add(m);}
const sc_wet=(x,y)=>x<0||y<0||x>W||y>H||(tflag(x,y)&1&&!(tflag(x,y)&8))?1:0;
function sc_roads(T,M,cob){const o={P:[],U:[],C:[],I:[]};for(const R of M.rd||[]){const hw=R.w/2+2.6;sc_ribbon(sc_curve(R.p,3.5),hw,hw*2.4,.035,9,o,sc_wet);}const t=sc_roadTex(T);t.repeat.set(.5,1);sc_flat(o,t,1,-1);}
// railway: ballast, sleepers and two rails, laid over the roads it crosses with planks between the rails there
function sc_railTex(T){const c=sc_cv(256,512),g=c.getContext("2d"),r=rng(77),bl=new THREE.Color(T.snow?"#a5a39e":"#7d7567"),im=g.createImageData(256,512),d=im.data;for(let y=0;y<512;y++)for(let x=0;x<256;x++){const u=Math.abs(x-128)/128,n=hsh(x*3,y*5),f=.72+.5*n*vnoise(x*.2,y*.2)+.14*n,e=1-smoothstep_(.66,.98,u+(vnoise(x*.08,(y%512)*.08)-.5)*.25),q=(y*256+x)*4;d[q]=bl.r*255*f;d[q+1]=bl.g*255*f;d[q+2]=bl.b*255*f;d[q+3]=255*e;}g.putImageData(im,0,0);
  for(let i=0;i<8;i++){const y=i*64+20+r()*3;g.fillStyle="rgba(20,16,12,.4)";g.fillRect(50,y+5,158,27);g.fillStyle=["#4a3d2e","#54463a","#42372b","#5a4b3a"][r()*4|0];g.fillRect(48+r()*4,y,156,25);g.fillStyle="rgba(0,0,0,.25)";for(let k=0;k<5;k++)g.fillRect(50,y+r()*24,152,1.2);}
  for(const x of[84,164]){g.fillStyle="rgba(15,12,10,.5)";g.fillRect(x-1,0,13,512);g.fillStyle="#4a3f38";g.fillRect(x,0,8,512);g.fillStyle="#b9bcbc";g.fillRect(x+2,0,3.4,512);}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;}
function sc_rails(T,M){if(!(M.rl||[]).length)return;const o={P:[],U:[],C:[],I:[]},pk=new BKit(STYLE.it,"it");let n=0;for(const L of M.rl){sc_ribbon(sc_curve(L,2.5),4.6,9.6,.045,0,o,(x,y)=>x<0||y<0||x>W||y>H||(tflag(x,y)&1)&&!(tflag(x,y)&8)?1:0);
    // level crossings
    let last=-99;for(let i=1;i<L.length;i++)for(const R of M.rd||[]){if(i-last<4)break;for(let k=1;k<R.p.length;k++){const a=L[i-1],b=L[i],p=R.p[k-1],q=R.p[k],x1=b[0]-a[0],y1=b[1]-a[1],x2=q[0]-p[0],y2=q[1]-p[1],D=x1*y2-y1*x2;if(Math.abs(D)<1e-6)continue;const t=((p[0]-a[0])*y2-(p[1]-a[1])*x2)/D,u=((p[0]-a[0])*y1-(p[1]-a[1])*x1)/D;if(t<0||t>1||u<0||u>1)continue;const X=a[0]+x1*t,Y=a[1]+y1*t,an=-Math.atan2(y1,x1),w=(R.w+3)/Math.max(.5,Math.abs(D)/(Math.hypot(x1,y1)*Math.hypot(x2,y2)));
          pk.at([X,0,Y],()=>{for(const z of[-2.35,-.66,-.22,.22,.66,2.35])pk.box("board|#6b5a42",w,.3,Math.abs(z)>2?1.5:.4,0,.17,z);for(const s of[-1,1])pk.box("metal|#8a8c8c",w+.2,.3,.15,0,.2,s*1.25);},an);n++;last=i;break;}}}
  sc_flat(o,sc_railTex(T),2,-2);if(n){const me=new THREE.Mesh(pk.build(34),vehMat(null));me.receiveShadow=true;SCN.add(me);}}

// ---------- water ----------
// One ribbon per river: deep in the middle, shallow and clear at the edge, slow ripples that carry the sky, foam at fords and round bridge piers,
// and a wet bank of mud and gravel beside it.
// how far a river still shows in the sea it runs into, on a landing map
const sc_mouth=(x,y)=>typeof ld_depth==="function"&&G&&G.ld?Math.max(0,Math.min(1,1+(ld_depth(x,y)-4)/34)):1;
function sc_water(T,M){const P=[],A=[],I=[],Fm=[];let vn=0;const bank=7;
  for(const R of[...(M.sea||[]),...(M.rv||[])]){const L=R.p;let s=0;for(let i=0;i<L.length;i++){const hw=Math.max(3,(L[i][2]||R.w)/2-.6),a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty)||1;if(i)s+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);
      let fd=0;for(const c of M.cx||[]){const d=Math.hypot(c.x-L[i][0],c.y-L[i][1]);fd=Math.max(fd,(c.k==="ford"?1:.55)*(1-smoothstep_(c.w*.5,c.w*.5+14,d)));}
      for(const[e,o]of[[-1,hw+bank],[-1,hw],[-1,hw*.45],[1,hw*.45],[1,hw],[1,hw+bank]]){P.push(L[i][0]-ty/l*o*e,.05,L[i][1]+tx/l*o*e);A.push(s,e*o,hw,fd);Fm.push(((M.sea||[]).includes(R)?1:sc_mouth(L[i][0],L[i][1]))+(R.n==="Flooded meadows"?2:0)/* +2: standing water */);}
      if(i)for(let k=0;k<5;k++){const q=vn+i*6+k,p=q-6;I.push(p,q,p+1,p+1,q,q+1);}}vn+=L.length*6;}
  if(!I.length)return;const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("aW",new THREE.Float32BufferAttribute(A,4));g.setAttribute("aF",new THREE.Float32BufferAttribute(Fm,1));g.setIndex(I);
  const sky=lin(T.sky),U={uT:SC.t,cD:{value:lin(T.wt[0]).multiplyScalar(.8)},cS:{value:lin(T.wt[1])},cB:{value:lin(T.wt[2])},cK:{value:sky},uIce:{value:T.snow?1:0}};
  const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec4 aW;attribute float aF;varying float vF;varying vec4 vW;varying vec2 vP;void main(){vW=aW;vF=aF;vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float uT,uIce;uniform vec3 cD,cS,cB,cK;varying float vF;varying vec4 vW;varying vec2 vP;
float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float nn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
void main(){float ac=abs(vW.y),hw=vW.z,n1=nn(vP*.22),n2=nn(vP*.7+4.),stl=step(1.5,vF),edge=hw+(n1-.5)*2.4+(n2-.5)*1.1-stl*2.5*nn(vP*.045+9.),d=edge-ac;vec3 col;float al;
 if(d<0.){float b=-d,wet=1.-smoothstep(0.,2.2,b),gr=smoothstep(.55,.75,nn(vP*1.9))*(1.-smoothstep(1.,4.5,b));col=mix(cB,cB*.55,wet);col=mix(col,cB*1.35+.02,gr*.6);col*=.8+.4*n2;al=(1.-smoothstep(1.5,5.5+n1*2.,b))*.92;}
 else{float dp=smoothstep(0.,hw*.55+1.,d),fl=uT*.35;vec2 q=vec2(vW.x*.16-fl,vW.y*.5);float r1=nn(q*vec2(1.,2.2)),r2=nn(q*vec2(2.3,5.)+vec2(-fl*1.3,3.)),rp=r1*.6+r2*.4;
  col=mix(cS*1.05,cD,dp);col=mix(col,cK,(.14+.24*smoothstep(.35,.9,rp))*(.45+.55*dp));col+=vec3(.9,.95,1.)*smoothstep(.78,.95,rp)*.1;
  float sh=1.-smoothstep(0.,1.6,d);col=mix(col,cB*.7,sh*.5);
  float fo=vW.w*smoothstep(.5,.72,nn(vec2(vW.x*.5-uT*.9,vW.y*.9))*.7+r2*.5)+smoothstep(.72,.9,r2)*sh*.4;col=mix(col,vec3(.82,.86,.84),clamp(fo,0.,.85));
  col=mix(col,vec3(.72,.78,.82)*(.85+.2*n2),uIce*smoothstep(.45,.62,nn(vP*.06+2.)+(n2-.5)*.25)*.8);
  al=mix(.86,.5,vW.w*step(.9,vW.w+.2))*(.55+.45*smoothstep(0.,.8,d));}
 if(stl>.5&&d>0.){float gr=nn(vP*.05+3.),g2=nn(vP*.33),w1=nn(vP*vec2(.5,.9)+vec2(uT*.12,uT*.05)),dp=smoothstep(0.,16.,d+(gr-.5)*22.);
  // meadow under a foot or two of still water: grass showing through at the shallow places, the sky lying on the rest
  vec3 md=mix(vec3(.085,.10,.045),vec3(.05,.062,.04),g2);col=mix(md,cK*.62+vec3(.0,.01,.02),.22+.42*dp+(w1-.5)*.1);col=mix(col,vec3(.12,.135,.05),smoothstep(.62,.78,nn(vP*.11+20.)+(g2-.5)*.2)*.6);al=mix(.55,.93,dp);}
 gl_FragColor=vec4(col,al*(vF-stl*2.));
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`});const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=2;SCN.add(me);return U;}

// ---------- mountains, sand hills and heaps of ruins ----------
// The solid ground stands exactly on the rock cells of the terrain grid (that is where units stop). Heights come from the map's own height figures,
// with crags, ledges and gullies worked in; the stone itself (beds, cracks, scree, grass, snow) is drawn by the material from height and slope.
// mode 1 rock, 2 sand or earth, 3 rubble heap
function sc_rockMat(T,mode,HS,th){const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0});m.extensions={derivatives:true};
  const c0=lin(T.rock[0]),c1=lin(T.rock[1]),c2=lin(T.rock[2]),cg=lin(T.dry?T.bl[1]:T.snow?"#e4e9ec":T.fr[0]).multiplyScalar(T.snow?1:1.5),cb=lin(T.g).multiplyScalar(.92);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{c0:{value:c0},c1:{value:c1},c2:{value:c2},cg:{value:cg},cb:{value:cb},uH:{value:new THREE.Vector4(HS,T.snow?HS*.3:HS*.85,T.dry?0:1,T.snow?.92:.3)}});
    s.vertexShader="varying vec3 vWp;varying vec3 vNo;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vNo=normal;");
    s.fragmentShader=`varying vec3 vWp;varying vec3 vNo;uniform vec3 c0,c1,c2,cg,cb;uniform vec4 uH;
float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float nn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec3 bmp(vec3 sp,vec3 N,float h){vec3 X=dFdx(sp),Y=dFdy(sp),a=cross(Y,N),b=cross(N,X);float d=dot(X,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-g);}
float rkB=0.;
`+s.fragmentShader.replace("#include <map_fragment>",`{float h=vWp.y,up=normalize(vNo).y,n1=nn(vWp.xz*.33),n2=nn(vWp.xz*1.4+7.),n3=nn(vWp.xz*.07+2.),n4=nn(vWp.xz*4.3);vec3 col;
${mode===1?`float bed=sin((h+n1*2.2+n3*7.)*1.9)*.5+.5,crk=smoothstep(.62,.9,nn(vec2(vWp.x*.55+vWp.z*.2,h*.9+n1*2.)))*(1.-up*.7),str=nn(vec2(vWp.x*.9+n3*3.,vWp.z*.9))*(1.-up);
col=mix(c0,c1,clamp(h/uH.x+(n3-.5)*.6,0.,1.))*(.8+.22*bed)*(.84+.3*n2)*.86;col*=1.-.34*crk;col*=1.-.3*smoothstep(.45,.8,str);col*=1.-.24*clamp((1.-up)*2.,0.,1.);
float gr=smoothstep(.7,.88,up+(n2-.5)*.3)*(1.-smoothstep(uH.x*.25,uH.x*.6,h+(n1-.5)*9.));col=mix(col,cg*(.7+.5*n2),gr*(.45+.45*uH.z));
float sc=smoothstep(.55,.8,up)*(1.-smoothstep(1.5,7.,h+(n1-.5)*4.));col=mix(col,mix(c1,cb,.5)*(.7+.6*n4),sc*.6);
float sn=smoothstep(uH.y,uH.y+uH.x*.16,h+(n1-.5)*6.)*smoothstep(.45,.72,up+(n2-.5)*.25);col=mix(col,c2,sn*uH.w);rkB=(bed*.3+n2*.6+n1*.5)*(1.-sn*.8);`
:mode===2?`float rp=sin(dot(vWp.xz,vec2(.8,.6))*2.6+n1*5.+n3*9.)*.5+.5;col=mix(mix(cb,c0,.35),c1,clamp(h/uH.x,0.,1.))*(.86+.16*rp)*(.9+.2*n2);col=mix(col,c2,.25*smoothstep(.8,1.,up)*n3);col*=1.-.2*clamp((1.-up)*3.,0.,1.);rkB=rp*.12+n1*.1;`
:mode===4?`col=mix(cb,vec3(.16,.125,.075),smoothstep(.3,.7,n1*.6+n3*.5))*(.8+.35*n2);col=mix(col,vec3(.05,.045,.04),smoothstep(.72,.82,nn(vWp.xz*.16+4.))*.7);col*=1.-.2*clamp((1.-up)*3.,0.,1.);rkB=n2*.3+n1*.3;`
:`vec2 cq=floor(vWp.xz*1.3+vec2(n1,n2)*.8);float id=hh(cq),id2=hh(cq+7.3);col=id<.42?vec3(.105,.05,.036):id<.6?vec3(.15,.135,.115):id<.8?vec3(.07,.065,.06):vec3(.2,.185,.16);col*=.6+.6*id2;col=mix(col,vec3(.1,.09,.08),.45*n3);col*=.75+.5*n4;col=mix(col,vec3(.03,.028,.026),smoothstep(.62,.8,n1)*.6);rkB=n2*.5+n1*.3;`}
${T.chalk&&mode===1?"{float ck=(1.-smoothstep(.72,.93,up+(n2-.5)*.12))*(1.-smoothstep(250.,268.,vWp.z))*smoothstep(.2,1.2,h);col=mix(col,vec3(.74,.72,.64)*(.8+.28*n2)*(1.-.16*smoothstep(.55,.9,nn(vec2(vWp.x*.8,h*.5)))),ck);}":""}
float lo=1.-smoothstep(.2,${mode===3?"1.6":"3.2"},h+(n2-.5)*1.4);${T.chalk&&mode===1?"lo*=smoothstep(236.,262.,vWp.z);":""}col=mix(col,cb*(.8+.3*n2),lo*.85);diffuseColor.rgb=col;}`).replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n{float kf=clamp(1.6-length(fwidth(vWp))*5.,0.,1.);normal=bmp(-vViewPosition,normal,rkB*.35*kf);}");};
  m.customProgramCacheKey=()=>"scR"+mode+(T.dry?1:0)+(T.chalk?"k":"");return m;}
// kd: Uint8Array per cell (0 none, else mode). Returns a height reader for planting on the slopes
function sc_mountains(T,M,th,kd,put,r){const HS=30,S=SC.lite?2:3,LX=GX*S+1,LY=GY*S+1,HC=new Float32Array((GX+1)*(GY+1)).fill(-1),mats={};
  const hc=(i,j)=>{const q=j*(GX+1)+i;if(HC[q]>=0)return HC[q];let s=0,md=0;for(const[a,b]of[[i-1,j-1],[i,j-1],[i-1,j],[i,j]]){if(a<0||b<0||a>=GX||b>=GY)continue;const c=b*GX+a;if(!kd[c])return HC[q]=0;s+=MHT[c];md=kd[c];}const x=i*GC,y=j*GC,m=s/4;
    return HC[q]=md===3?Math.pow(Math.min(1,m/.3),.7)*(1.3+4.2*vnoise(x*.09,y*.09)*vnoise(x*.31+4,y*.31)):md===2||md===4?Math.pow(m,.9)*HS*(.75+.4*vnoise(x*.03,y*.03)):Math.pow(m,.8)*HS*(.6+.7*vnoise(x*.04,y*.04))*(.85+.3*vnoise(x*.13,y*.13));};
  // height at a point of the fine lattice
  const hf=(a,b)=>{const i=Math.min(GX-1,a/S|0),j=Math.min(GY-1,b/S|0),c=kd[j*GX+i];if(!c)return 0;const u=a/S-i,v=b/S-j,h=(hc(i,j)*(1-u)+hc(i+1,j)*u)*(1-v)+(hc(i,j+1)*(1-u)+hc(i+1,j+1)*u)*v;if(h<=0)return 0;const x=a*GC/S,y=b*GC/S;
    if(c===2||c===4)return h*(.94+.12*vnoise(x*.11,y*.11));if(c===3)return h*(.8+.4*vnoise(x*.3,y*.3));
    const rg=1-Math.abs(2*vnoise(x*.06,y*.06)-1),rg2=1-Math.abs(2*vnoise(x*.15+9,y*.15)-1);let q=h*(.62+.5*rg*rg+.2*rg2)*(.9+.2*vnoise(x*.5,y*.5));const st=4.6,f=q/st,k=Math.floor(f),e=f-k;q=q*.45+.55*st*(k+smoothstep_(.08,.5,e));return q;};
  const LH=new Float32Array(LX*LY);for(let b=0;b<LY;b++)for(let a=0;a<LX;a++){const i=Math.min(GX-1,a/S|0),j=Math.min(GY-1,b/S|0);if(kd[j*GX+i]||kd[j*GX+Math.max(0,i-1)]||kd[Math.max(0,j-1)*GX+i]||kd[Math.max(0,j-1)*GX+Math.max(0,i-1)])LH[b*LX+a]=hf(a,b);}
  // wind and frost wear the crests down: average each point of bare rock with its neighbours a few times, then put a little grain back
  {const O=new Float32Array(LH.length);for(let k=0;k<(SC.lite?2:4);k++){O.set(LH);for(let b=1;b<LY-1;b++)for(let a=1;a<LX-1;a++){const q=b*LX+a;if(!O[q]||kd[Math.min(GY-1,b/S|0)*GX+Math.min(GX-1,a/S|0)]===3)continue;LH[q]=O[q]*.28+(O[q-1]+O[q+1]+O[q-LX]+O[q+LX])*.12+(O[q-LX-1]+O[q-LX+1]+O[q+LX-1]+O[q+LX+1])*.06;}}
   for(let b=0;b<LY;b++)for(let a=0;a<LX;a++){const q=b*LX+a;if(LH[q]>1.5&&kd[Math.min(GY-1,b/S|0)*GX+Math.min(GX-1,a/S|0)]===1)LH[q]*=.95+.1*vnoise(a*.9,b*.9);}}
  // the edge follows the cells: a vertex on the rim of the rock stays at ground level
  const CH=20,d=GC/S;for(let cj=0;cj<GY;cj+=CH)for(let ci=0;ci<GX;ci+=CH){const B={};for(let j=cj;j<Math.min(GY,cj+CH);j++)for(let i=ci;i<Math.min(GX,ci+CH);i++){const c=kd[j*GX+i];if(c)(B[c]=B[c]||[]).push(i,j);}
    for(const md in B){const L=B[md],P=[],N=[],I=[],ix=new Map();let top=0;const vert=(a,b)=>{const k=b*LX+a;let v=ix.get(k);if(v!==undefined)return v;const h=LH[k],hx=(LH[k+1]||0)-(LH[k-1]||0),hy=(LH[k+LX]||0)-(LH[k-LX]||0),l=Math.hypot(hx,2*d,hy);P.push(a*d,h,b*d);N.push(-hx/l,2*d/l,-hy/l);if(h>top)top=h;v=P.length/3-1;ix.set(k,v);return v;};
      for(let q=0;q<L.length;q+=2){const i=L[q],j=L[q+1];for(let b=0;b<S;b++)for(let a=0;a<S;a++){const A=vert(i*S+a,j*S+b),Bv=vert(i*S+a+1,j*S+b),C=vert(i*S+a,j*S+b+1),D=vert(i*S+a+1,j*S+b+1);if((i*S+a+j*S+b)%2)I.push(A,C,Bv,Bv,C,D);else I.push(A,C,D,A,D,Bv);}}
      const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setIndex(I);g.computeBoundingSphere();const me=new THREE.Mesh(g,mats[md]||(mats[md]=sc_rockMat(T,+md,HS,th)));me.castShadow=me.receiveShadow=true;SCN.add(me);}}
  const hAt=(x,y)=>LH[Math.round(y/d)*LX+Math.round(x/d)]||0;
  // boulders at the foot, scrub and small trees on the gentle lower slopes
  const sn=T.snow?[1.5,1.55,1.6]:T.dry?[1.25,1.05,.8]:[1,1,1];for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const c=kd[j*GX+i];if(!c||c===3)continue;const x=i*GC+3+(hsh(i,j)-.5)*4,y=j*GC+3+(hsh(j,i)-.5)*4,h=hAt(x,y);
    if(c===1&&h<HS*.22&&hsh(i*7+3,j*3+1)<.1){const s=1+hsh(i+9,j)*2.2,v=(hsh(i,j*5)*3)|0,f=.8+hsh(i*3,j)*.4,k=lin(T.rock[1]);(put.TR["rock#"+v]=put.TR["rock#"+v]||[]).push([x,y,hsh(j,i)*6.28,s,h-.25,(.5+k.r*1.6)*f*sn[0],(.5+k.g*1.6)*f*sn[1],(.5+k.b*1.6)*f*sn[2],.7+hsh(i,j+3)*.6]);}
    else if(h>1.2&&h<HS*(T.woody?.97:c===2||c===4?.5:.34)&&hsh(i*3+1,j*5+2)<(T.woody||(T.dry?.05:.09)))put.tree(c===2||c===4||T.dry?"bush":hsh(i,j)<.55?"pine":"bush",x,y,.55+hsh(i+9,j)*.4,h-.35);}
  return hAt;}
