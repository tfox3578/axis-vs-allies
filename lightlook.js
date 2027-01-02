"use strict";
// ---------- the light version of the new look: for phones, tablets and older computers ----------
// Same houses, ground, vehicles and weathering as Medium, with a fraction of the memory: every picture is made smaller before it reaches the graphics card, woods are thinner and use the light
// trees, the grass clumps near the camera stay out, and shadows are drawn on every second frame. To drop it: take this file out of index.html (phones then start on Low again).
const LGT={touch:()=>matchMedia("(pointer:coarse)").matches,get on(){return GFX.lv==="light";},
  // the largest side a picture may have. The world map keeps its borders and lettering at full size: they are what has to stay sharp
  cap(u){return /(^|\/)world\/(lines|names)/.test(u)?0:/(^|\/)(world\/t\d|w\d\.webp)/.test(u)?2502:1024;},
  shrink(im,m){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,k=m/Math.max(w,h);if(!m||!(k<1))return im;const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(im,0,0,c.width,c.height);return c;}};
{const N=GFX.N;GFX.N={high:N.high,medium:N.medium,light:["Light","The new look made small: for phones, tablets and older computers"],low:["Low","The plain look, for when Light still stutters"]};GFX.pr.light=1.5;GFX.sh.light=1536;
 // phones start on Light. Somebody who chose a level keeps it; a phone with very little memory starts on Low
 GFX.load=function(){let v=null;try{v=localStorage.getItem("avagfx");}catch(e){}this.lv=this.N[v]?v:LGT.touch()?(navigator.deviceMemory||4)<3?"low":"light":"medium";};GFX.load();
 const l0=THREE.TextureLoader.prototype.load;THREE.TextureLoader.prototype.load=function(u,ok,pr,no){return l0.call(this,u,t=>{if((LGT.on||LGT.touch())&&GFX.lv!=="high"&&GFX.lv!=="medium"&&t.image)try{const q=LGT.shrink(t.image,LGT.cap(String(u)));if(q!==t.image){t.image=q;t.needsUpdate=true;}}catch(e){}ok&&ok(t);},pr,no);};
 // thinner woods: two trees in three, a little larger so that the wood still closes
 const p0=sc_place;sc_place=function(TR,o){if(!LGT.on)return p0(TR,o);const Z={};for(const k in TR){const L=TR[k];Z[k]=L.length<40||/rock|log|stump|hay|stook/.test(k)?L:L.filter((e,i)=>hsh(e[0]*7|0,e[1]*5|0)<.66).map(e=>{const q=e.slice();q[3]*=1.1;return q;});}return p0(Z,o);};
 const g0=sc_grass;sc_grass=function(...a){if(!LGT.on)return g0(...a);SC.gu=null;SC.grass=null;return null;};
 // shadows on every second frame
 const q0=quality;let n=0,told=0;quality=function(ms){q0(ms);if(!LGT.on||!RND||!playing()||QL.lv>3)return;RND.shadowMap.autoUpdate=false;if(++n%2)RND.shadowMap.needsUpdate=true;};
 setInterval(()=>{if(LGT.on&&playing()&&QL.lv>=5&&!told){told=1;msg("Running slowly? Options, Graphics, Low is easier on this device");}},5000);}
