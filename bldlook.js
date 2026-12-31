"use strict";
// ---------- Crisp surfaces and edges on the military buildings (also bunkers on the beaches, landmarks, and all their damaged stages) ----------
// Every material of the building shader gets a real picture of its surface: layers 1-10 come from land/det.webp, 11-19 from land/mil.webp (blender/mil.py).
// aE holds, per corner, 1 minus the distance in metres to each sharp edge of its triangle. That runs straight across a triangle, so edges are exact at any zoom.
// Used on Medium and High; set when a battle loads (BLDK.on). To drop it: take this file out of index.html.
const BLDK={on:0,t:null,T:[],
  // layers past 10 are added to the houses' own set
  async tex(){if(this.t)return;try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error("mil"));i.src="land/mil.webp";});const S=512,n=im.height/S,c=document.createElement("canvas");c.width=S*3;c.height=S;const g=c.getContext("2d",{willReadFrequently:true}),D=new Uint8Array(S*S*n*4);
        for(let l=0;l<n;l++){g.drawImage(im,0,-l*S);const d=g.getImageData(0,0,S*3,S).data;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=((l*S+y)*S+x)*4,a=y*S*3+x;D[q]=d[a*4];D[q+1]=d[(a+S)*4];D[q+2]=d[(a+2*S)*4];D[q+3]=255;}}
        const t=new THREE.DataTexture2DArray(D,S,S,n);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;this.t=t;}catch(e){console.warn("building surfaces",e);}},
  // weathered, mixed concrete (blender/conctile.py): one picture of a wall 12 m wide and high and one of a roof, colour with the relief beside it
  cw:null,async conc(){if(this.cw)return;try{const L=n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=new THREE.Texture(i);t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;t.needsUpdate=true;ok(t);};i.onerror=()=>no(new Error(n));i.src="land/"+n+".webp";});const[w,r,wn,rn]=await Promise.all(["conc_wall","conc_roof","conc_wall_n","conc_roof_n"].map(L));this.cr=r;this.wn=wn;this.rn=rn;this.cw=w;}catch(e){console.warn("concrete",e);}},
  async load(){const on=GFX.lv!=="low"&&RND.capabilities.isWebGL2&&!!HDT.t;if(on){await this.tex();await this.conc();}
    const w=on&&this.t?1:0;if(w!==this.on){this.on=w;BG.clear();DMG.A.clear();DMG.C.clear();DMG.Q.length=0;for(const k in LMG)delete LMG[k];}},
  // which sides of each triangle are outer corners
  edge(g){if(!g||g.attributes.aE)return g;const P=g.attributes.position.array,X=g.attributes.aX&&g.attributes.aX.array,n=P.length/9|0,id=new Uint32Array(n*3),mp=new Map(),N=new Float32Array(n*3),E=new Float32Array(n*9).fill(-99);let nv=0;
    for(let i=0;i<n*3;i++){const a=i*3,k=(Math.round(P[a]*250)+32768)*4294967296+(Math.round(P[a+1]*250)+32768)*65536+(Math.round(P[a+2]*250)+32768);let v=mp.get(k);if(v===undefined)mp.set(k,v=nv++);id[i]=v;}
    for(let t=0;t<n;t++){const a=t*9,ux=P[a+3]-P[a],uy=P[a+4]-P[a+1],uz=P[a+5]-P[a+2],vx=P[a+6]-P[a],vy=P[a+7]-P[a+1],vz=P[a+8]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;N[t*3]=x/l;N[t*3+1]=y/l;N[t*3+2]=z/l;}
    const em=new Map(),nx=new Int32Array(n*3).fill(-1);for(let t=0;t<n;t++)for(let j=0;j<3;j++){const a=id[t*3+(j+1)%3],b=id[t*3+(j+2)%3];if(a===b)continue;const k=a<b?a*nv+b:b*nv+a,h=em.get(k);if(h!==undefined)nx[t*3+j]=h;em.set(k,t*3+j);}
    for(const h0 of em.values()){const L=[];for(let h=h0;h>=0;h=nx[h])L.push(h);for(const h of L){const t=h/3|0,j=h%3,a=t*9+((j+1)%3)*3,b=t*9+((j+2)%3)*3,c=t*9+j*3;let s=L.length<2;for(const q of L){const u=q/3|0;if(u===t)continue;const d=N[t*3]*N[u*3]+N[t*3+1]*N[u*3+1]+N[t*3+2]*N[u*3+2];if(d>.99){s=false;break;}const o=u*9+(q%3)*3;if(d<.78&&(P[o]-P[a])*N[t*3]+(P[o+1]-P[a+1])*N[t*3+1]+(P[o+2]-P[a+2])*N[t*3+2]<-1e-4)s=true;}
        if(!s)continue;if(X){const m=Math.floor(X[t*6+1]);if(m===10||m===11||m===17||(L.length<2&&(m===5||m===0)))continue;}
        const ex=P[b]-P[a],ey=P[b+1]-P[a+1],ez=P[b+2]-P[a+2],l=Math.hypot(ex,ey,ez),wx=P[c]-P[a],wy=P[c+1]-P[a+1],wz=P[c+2]-P[a+2],hh=Math.hypot(ey*wz-ez*wy,ez*wx-ex*wz,ex*wy-ey*wx)/l;if(hh<.09||l<.12)continue;for(let i=0;i<3;i++)E[t*9+i*3+j]=1-(i===j?hh:0);}}
    g.setAttribute("aE",new THREE.BufferAttribute(E,3));return g;}};
{const L0=SNW.load;SNW.load=async function(){await L0.call(SNW);await BLDK.load();};
 for(const C of[Kit,VKit,BKit])if(Object.prototype.hasOwnProperty.call(C.prototype,"build")){const b0=C.prototype.build;C.prototype.build=function(...a){const g=b0.apply(this,a);return BLDK.on&&(this instanceof BKit||this.edg)?BLDK.edge(g):g;};}
 const tail=vehMat.BM.slice(vehMat.BM.indexOf("col=mix(col,col*.42,vDirt"));
 const BM=`float bi=floor(vB+.1),bv=step(.3,vB-bi),ms=0.;vec3 px=dFdx(vP),py=dFdy(vP),fn=normalize(cross(px,py));if(dot(fn,oN)<0.)fn=-fn;vRo=.92;
bool sf=bi==5.||bi==10.||bi==11.||bi==17.;vec3 nn=sf?oN:fn,an=abs(nn);bool fl=sf?an.y>(bi==5.?.93:.72):an.y>.96;
vec3 tg=fl?vec3(1.,0.,0.):sf?(an.x>an.z?vec3(0.,0.,1.):vec3(1.,0.,0.)):normalize(vec3(nn.z,0.,-nn.x)),bt=fl?vec3(0.,0.,1.):sf?vec3(0.,1.,0.):normalize(cross(nn,tg));if(bt.y<0.)bt=-bt;
if(sf&&!fl){bt=vec3(0.,1./max(.35,length(oN.xz)),0.);}
float ly=bi==1.?2.:bi==2.?9.:bi==3.?7.:bi==4.?10.:bi==5.?11.:bi==6.?(fl?9.:12.):bi==7.?4.:bi==8.?8.:bi==9.?5.:bi==10.?(bv>.5?14.:13.):bi==11.?15.:bi==12.?16.:bi==13.?17.:bi==14.?(bv>.5?12.:3.):bi==15.?1.:bi==16.?6.:bi==17.?18.:bi==18.?19.:0.;
float sc=bi==11.?.55:bi==12.?.45:bi==13.?.4:bi==17.?.34:bi==15.&&bv>.5?.42:bi==5.?.28:.25,kk=bi==5.?1.25:bi==10.?1.25:bi==11.?1.7:bi==13.?.9:bi==6.?1.7:bi==18.?1.35:bi==8.?.85:1.5;
if(ly>.5){vec2 uv=vec2(dot(vP,tg),dot(vP,bt))*sc,ux=vec2(dot(px,tg),dot(px,bt))*sc,uy=vec2(dot(py,tg),dot(py,bt))*sc;if(ly>10.5&&ly!=12.&&!sf)uv+=h3(floor(vColor*97.)+3.)*vec2(.37,.61);
vec3 q=ly<10.5?textureGrad(uDt,vec3(uv,ly-1.),ux,uy).rgb:textureGrad(uMt,vec3(uv,ly-11.),ux,uy).rgb;float li=(q.r*2.-1.)*kk;bT=tg;bS=normalize(bt);bK=(q.gb*2.-1.)*(bi==8.?.45:1.);
if(bi==2.&&bv>.5){float pk=smoothstep(.66,.74,n3(vP*.55+3.7)*.8+(q.r-.5)*.5+g2*.12+(1.-smoothstep(0.,2.5,Yw))*.17);if(pk>0.){vec3 qb=textureGrad(uDt,vec3(uv,1.),ux,uy).rgb;col=mix(col,vec3(.135,.072,.048),pk);li=mix(li,(qb.r*2.-1.)*1.5,pk);bK=mix(bK,qb.gb*2.-1.,pk);}}
if(bi==5.&&bv>.5){float ca=n3(vP*.4+3.)+(g2-.5)*.1,cb=n3(vP*.43+17.)+(g2-.5)*.1;col=mix(col,vec3(.085,.108,.048),smoothstep(.495,.51,ca));col=mix(col,vec3(.15,.082,.048),smoothstep(.565,.58,cb));}
if(bi==8.&&bv>.5)col=mix(col,vec3(.05,.062,.035),smoothstep(.51,.53,n3(vP*.3+5.)+(g2-.5)*.04)*.88);
if(bi==10.&&bv>.5)col=mix(col,vec3(.08,.112,.036)*(.75+.5*g2),smoothstep(.3,.55,n3(vP*1.3+6.)+up*.15-.05)*.92);
if(bi==17.){float nb=n3(vP*2.6+2.),nc=n3(vP*2.1+9.);col=nb>.57?col*.55:nc>.6?mix(col,vec3(.2,.16,.09),.7):col;}
float big=n3(vP*vec3(.34,.5,.34)+7.);col*=max(.10,1.+li)*(.80+.40*big);
if(bi==1.||bi==15.||bi==7.)col=mix(col,vec3(dot(col,vec3(.4,.4,.2))),.12);
if(bi==3.||bi==16.||bi==4.){col=mix(col,vec3(dot(col,vec3(.33)))*1.06,.18+.22*g1);ms=.3;}
if(bi==5.){col=mix(col,vec3(dot(col,vec3(.33)))*1.12,up*.18);col*=1.-.16*smoothstep(.5,.85,n3(vP*vec3(1.3,3.5,1.3)+4.));vRo=1.;}
if(bi==6.&&uCon>.5){// seen from three sides at once and blended, so that rounded and bevelled faces show no seams
vec3 wq=pow(an,vec3(5.));wq/=wq.x+wq.y+wq.z;vec3 q0=(vP+vec3(vCo.x,0.,vCo.y))/12.,qx=px/12.,qy=py/12.,cc=vec3(0.),qn=vec3(0.);
if(wq.x>.02){cc+=wq.x*textureGrad(uCw,q0.zy,qx.zy,qy.zy).rgb;qn+=wq.x*textureGrad(uWn,q0.zy,qx.zy,qy.zy).rgb;}
if(wq.z>.02){vec2 of=vec2(.37,0.);cc+=wq.z*textureGrad(uCw,q0.xy+of,qx.xy,qy.xy).rgb;qn+=wq.z*textureGrad(uWn,q0.xy+of,qx.xy,qy.xy).rgb;}
if(wq.y>.02){cc+=wq.y*textureGrad(uCr,q0.xz,qx.xz,qy.xz).rgb;qn+=wq.y*textureGrad(uRn,q0.xz,qx.xz,qy.xz).rgb;}
cc=cc*cc*(.3*cc+.7);cc=max(mix(vec3(.17,.16,.145),cc,1.3),vec3(.012))*.9;col=cc*pow(clamp(vColor/.19,vec3(.18),vec3(1.7)),vec3(.62))*(.90+.2*big);ms=.18;vRo=.93;
bT=wq.x>wq.z&&wq.x>wq.y?vec3(0.,0.,1.):vec3(1.,0.,0.);bS=wq.y>max(wq.x,wq.z)?vec3(0.,0.,1.):vec3(0.,1.,0.);bK=(qn.xy*2.-1.)*1.3;}
else if(bi==6.){col=mix(col,col*vec3(.56,.54,.49),smoothstep(.45,.9,sk+g1*.3-.1)*sd*.7);col=mix(col,col*.70,smoothstep(.55,.8,n3(vP*1.1+8.))*up*.5);ms=.35;vRo=.9;}
if(bi==7.||bi==14.){ms=.45;vRo=.84;}if(bi==9.){ms=.5;vRo=1.;}if(bi==15.)ms=.35;if(bi==1.||bi==2.)ms=.22;
if(bi==8.){float rs=smoothstep(.60,.90,n3(vec3(uv.x*10.,uv.y*2.,7.))*.85+sk*.22-li*.12);col=mix(col,vec3(.165,.072,.032)*(.7+.6*g2)*(1.+li*.6),rs*.55);vMet=.35*(1.-rs);vRo=.46+.36*rs+.1*g2;ms=.08;}
if(bi==11.)col=mix(col,DUST,.16*up*g1);if(bi==12.){col=mix(col,vec3(dot(col,vec3(.33)))*1.06,.25);ms=.15;}
if(bi==13.){float rs=clamp(smoothstep(.66,.92,sk*.6+g2*.5)*sd+smoothstep(.74,.9,g2*.6+g4*.5)*.5,0.,1.);col=mix(col,vec3(.16,.07,.03)*(.7+.6*g4),rs*.5);vMet=.12;vRo=.5+.35*rs;}
if(bi==18.){col=mix(col,vec3(.18,.085,.04),.3*smoothstep(.4,.8,g1*.6+g2*.5));col=mix(col,DUST,.3*smoothstep(.3,.7,n3(vP*.5)));vMet=.25;vRo=.55;}}
if(bi==19.){col*=.55+.6*g1;col+=vec3(.016,.022,.028)*up;vRo=.22;}
`+tail;
 const EDGE=`{BRI float ea=1.-max(vE.x,max(vE.y,vE.z)),ef=length(fwidth(vP));if(ea<.5){float ew=max(.075,ef*1.7),hl=(1.-smoothstep(ew*.45,ew,ea))*min(1.,.085/max(ef,.02))*(.55+.45*g2)*(1.-.75*vDirt);hl*=EK;col=mix(col,col*1.70+vec3(.020,.019,.016),hl);}}
`;
 const v2=vehMat.v2;vehMat.v2=function(st,o){if(!BLDK.on||o.wreck||o.air||(!o.bld&&!o.edg))return v2(st,o);const k0=vehMat.BM;if(o.bld)vehMat.BM=BM;let m;try{m=v2(st,o);}finally{vehMat.BM=k0;}const f=m.onBeforeCompile;
   m.onBeforeCompile=s=>{if(o.bld)vehMat.BM=BM;try{f(s);}finally{vehMat.BM=k0;}Object.assign(s.uniforms,{uDt:{value:HDT.t},uMt:{value:BLDK.t},uCw:{value:BLDK.cw},uCr:{value:BLDK.cr},uWn:{value:BLDK.wn},uRn:{value:BLDK.rn},uCon:{value:BLDK.cw?1:0}});
     s.vertexShader="attribute vec3 aE;varying vec3 vE;varying mat3 vNm;varying vec2 vCo;\n"+s.vertexShader.replace("vP=position;","vCo=fract(modelMatrix[3].xz*.137)*11.;vP=position;vE=aE;vNm=normalMatrix;\n#ifdef USE_INSTANCING\nvNm=normalMatrix*mat3(instanceMatrix);\n#endif\n");
     s.fragmentShader="precision highp sampler2DArray;uniform sampler2DArray uDt,uMt;uniform sampler2D uCw,uCr,uWn,uRn;uniform float uCon;varying vec3 vE;varying mat3 vNm;varying vec2 vCo;vec3 bT=vec3(1.,0.,0.),bS=vec3(0.,1.,0.);vec2 bK=vec2(0.);\n"+s.fragmentShader.replace(/diffuseColor\.rgb=col\*1\.\d+;/,q=>EDGE.replace("BRI",o.bld?"col*=1.07;":"").replace("EK",o.bld?"(vB<.5?.55:bi_k(vB))":".8")+q).replace("float vEdge=0.","float bi_k(float v){float b=floor(v+.1);return b==6.?.95:b==5.?.4:b==13.||b==8.?.85:.75;}\nfloat vEdge=0.").replace("diffuseColor.rgb*=mix(1.,oa,.55);",q=>o.bld?"oa=mix(oa,1.,.2);diffuseColor.rgb*=mix(1.,oa,.5);":q);
     const at="normal=bmp(-vViewPosition,normal,";const i=s.fragmentShader.indexOf(at),j=s.fragmentShader.indexOf(";}",i);if(i>0)s.fragmentShader=s.fragmentShader.slice(0,j+2)+"\nnormal=normalize(normal+normalize(vNm*bT)*bK.x+normalize(vNm*bS)*bK.y);"+s.fragmentShader.slice(j+2);};
   const kk=m.customProgramCacheKey;m.customProgramCacheKey=()=>"bk"+kk();return m;};}
