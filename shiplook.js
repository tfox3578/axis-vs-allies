"use strict";
// ---------- Finer ships ----------
// Shapes, paint schemes and damage stay as they are. Added on Medium and High: soft shade where things stand on or near each other (a grid worked out
// once per ship type), exact lit edges (aE, see bldlook.js), hull plating and planking from the surface pictures, and a sheen of sky on the paint.
// Low keeps the old look. To drop it: take this file out of index.html (ships.js checks for SHL).
const SHL={st:"",A:{},M:{},ud:{value:null},um:{value:null},p:null,
  blank(){const t=new THREE.DataTexture2DArray(new Uint8Array([128,128,128,255]),1,1,1);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.needsUpdate=true;return t;},
  // the pictures arrive a moment later; until then the surfaces are plain
  load(){return this.p||(this.p=HDT.load().then(()=>BLDK.tex()).then(()=>{this.ud.value=HDT.t;this.um.value=BLDK.t||this.um.value;}).catch(e=>{this.p=null;console.warn("ship surfaces",e);}));},
  // look for the current graphics level; the caches are emptied when it changes
  now(){const on=typeof GFX!=="undefined"&&GFX.lv!=="low"&&RND&&RND.capabilities.isWebGL2?GFX.lv:"low";if(on!==this.st){if(this.st!==""){for(const k in sh_GEO)delete sh_GEO[k];for(const k in this.A){const a=this.A[k];if(a)a.t.dispose();}this.A={};this.M={};}this.st=on;}if(on!=="low"){if(!this.ud.value){this.ud.value=this.blank();this.um.value=this.blank();}this.load();}return on!=="low";},
  ao(id,o,res,pad=5){if(id in this.A)return this.A[id];let a=null;try{// two specks out in the open widen the grid, so there is air beside the hull
    const lo=[1e9,1e9,1e9],up=[-1e9,-1e9,-1e9];for(let i=0;i<o.length;i+=8)for(let j=0;j<3;j++){if(o[i+j]<lo[j])lo[j]=o[i+j];if(o[i+j]>up[j])up[j]=o[i+j];}o=o.slice();for(const p of[[lo[0]-pad,lo[1],lo[2]-pad],[up[0]+pad,up[1]+pad*.4,up[2]+pad]])for(let k=0;k<3;k++)o.push(p[0],p[1],p[2],0,0,0,0,0);a=shadeMap(o,res);a.t.minFilter=THREE.LinearMipmapLinearFilter;a.t.generateMipmaps=true;}catch(e){console.warn("ship shade",id,e);}return this.A[id]=a;},
  whole(d){const k=new sh_Kit();k.o=d.hull.o.slice();for(const p of d.parts){if(!p.k||p.type==="scout"||p.type==="elev")continue;const M=new THREE.Matrix4().makeRotationY(p.yaw||0).setPosition(...p.at);if(p.rz!=null)M.multiply(new THREE.Matrix4().makeRotationZ(p.rz));sh_merge(k,p.k,M);}return k.o;},
  // which material a part of a ship gets
  pick(mat,d,vn,lod,key,kit){if(!this.now())return mat;const own=key==="hull"||key==="one"||key==="marks",hi=this.st==="high",n=kit&&kit.o?kit.o.length/24:0,aid=own?vn+"|"+lod:n>150&&!/g$/.test(key)?vn+"|p|"+lod+key:"",id=mat.uuid+"|"+aid;if(this.M[id])return this.M[id];
    const L=d.len||200,ao=!aid?null:own?this.ao(aid,key==="one"?kit.o:lod&&d.one?d.one.o:this.whole(d),lod?160000:L<60?120000:hi?1100000:640000):this.ao(aid,kit.o,40000,1.2);return this.M[id]=this.mat(mat,ao);},
  mat(base,ao){const m=base.clone();m.extensions=base.extensions;m.onBeforeCompile=s=>{base.onBeforeCompile(s);s.uniforms.uDt=this.ud;s.uniforms.uMt=this.um;if(ao){s.uniforms.aoT={value:ao.t};s.uniforms.aoA={value:ao.a};s.uniforms.aoS={value:ao.s};s.uniforms.aoC={value:ao.c};}
     const R=(t,a,b)=>{if(!t.includes(a)){console.warn("shiplook: missing",a);return t;}return t.replace(a,()=>b);};
     s.vertexShader="attribute vec3 aE;varying vec3 vE;\n"+R(s.vertexShader,"vP=position;vO=normal;vF=aF;","vP=position;vO=normal;vF=aF;vE=aE;");
     let F="precision highp sampler2DArray;uniform sampler2DArray uDt,uMt;varying vec3 vE;float slA=1.,slB=1.;vec3 slT=vec3(0.),slS=vec3(0.);\n"+(ao?"precision highp sampler3D;uniform sampler3D aoT;uniform vec3 aoA,aoS;uniform float aoC;float oc(vec3 p,float l){return textureLod(aoT,(p-aoA)/aoS,l).r;}\n":"")+s.fragmentShader;
     F=R(F,"float g1=n3(vP*.31)",`vec3 px=dFdx(vP),py=dFdy(vP),fn=normalize(cross(px,py));if(dot(fn,oN)<0.)fn=-fn;float ef=length(px+py)*.7071,dirt=0.;
${ao?"{float e2=oc(vP+oN*.13*aoC,0.),e3=oc(vP+oN*.32*aoC,1.),e4=oc(vP+oN*.62*aoC,2.);slA=clamp(1.-(e2*.46+e3*.40+e4*.36),.42,1.);dirt=smoothstep(.16,.62,e2);}":"slA=.62+.38*smoothstep(-.7,.5,oN.y);"}
float g1=n3(vP*.31)`);
     F=R(F,"diffuseColor.rgb=col;}",`{bool wd=fin==2.||fin==5.;float k=0.;vec3 q=vec3(.5);
if(wd||fin==3.||fin==1.){vec3 t,b;float ly,sc;bool ar=false;
 if(wd){t=fin==2.?vec3(1.,0.,0.):vec3(0.,0.,1.);b=fin==2.?vec3(0.,0.,1.):vec3(1.,0.,0.);ly=5.;sc=.17;k=.62;}
 else if(oN.y>.8){t=vec3(1.,0.,0.);b=vec3(0.,0.,1.);ly=9.;sc=.11;k=.42;ar=true;}
 else{t=normalize(vec3(fn.z,1e-5,-fn.x));b=vec3(0.,1.,0.);ly=9.;sc=.11;k=.75;ar=true;}
 vec2 uv=vec2(dot(vP,t),dot(vP,b))*sc,ux=vec2(dot(px,t),dot(px,b))*sc,uy=vec2(dot(py,t),dot(py,b))*sc;q=ar?textureGrad(uMt,vec3(uv,ly),ux,uy).rgb:textureGrad(uDt,vec3(uv,ly),ux,uy).rgb;col*=max(.25,1.+(q.r*2.-1.)*k);slT=t*(q.g*2.-1.)+b*(q.b*2.-1.);}
if(fin<8.){col=mix(col,col*vec3(.50,.48,.45),dirt*.26*(.6+.4*g2));}
if(fin==1.||fin==3.||fin==0.){float ea=1.-max(vE.x,max(vE.y,vE.z)),ew=max(.09,ef*1.35);if(ea<ew){float hl=(1.-smoothstep(ew*.35,ew,ea))*clamp(.34/max(ef,.05),.58,1.)*(.7+.3*g2);col=mix(col,col*1.6+vec3(.030,.033,.036),hl*(fin==0.?.45:.8));}}
if(fin>.5&&fin<5.5)col*=1.12;if(fin==1.){sRo=.52+.16*g4+.12*g1;}}
col*=mix(1.,slA,.25);
// shipdamagefx.js looks for the next line: keep it as it is
diffuseColor.rgb=col;}`);
     F=R(F,"#include <normal_fragment_maps>","#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(slT,0.)).xyz*.55);") ;
     F=R(F,"#include <aomap_fragment>",`{vec3 V=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,V),0.,1.),4.),gl=1.-clamp(roughnessFactor,0.,1.);vec3 rn=(vec4(reflect(-V,normal),0.)*viewMatrix).xyz;vec3 sk=mix(vec3(.03,.09,.14),vec3(.46,.56,.68),smoothstep(-.12,.45,rn.y));reflectedLight.indirectDiffuse*=slA*slA*.20+slA*.92;reflectedLight.indirectSpecular+=sk*(fr*.26+.09*gl)*slA;reflectedLight.directSpecular*=mix(.4,1.,slA);}`);
     s.fragmentShader=F;};const bk=base.customProgramCacheKey;m.customProgramCacheKey=()=>"sl"+(ao?1:0);return m;}};
{const g0=sh_geo;sh_geo=function(n,key,kit,lift=0){const on=SHL.now(),g=g0(n,key,kit,lift);if(on&&!g.attributes.aE){const b=sh_GEO[key];if(b&&b.attributes.position===g.attributes.position){if(!b.attributes.aE)BLDK.edge(b);g.setAttribute("aE",b.attributes.aE);}}return g;};}
