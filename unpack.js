"use strict";
// Big model files travel packed (blender/pack.py): the numbers are stored as differences, byte by byte in planes, and then gzipped. Here they become
// the same objects again that the plain files used to set. wpk("NAME", sub or null, data): window.NAME = {...} or window.NAME[sub] = {...}.
var WPKP=null;
function wpk(name,sub,b64){const run=async()=>{const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  const raw=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()),hl=new DataView(raw.buffer).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+hl)));let at=4+hl;
  const B=H.b.map(([n,d,p])=>{const q=raw.subarray(at,at+n);at+=n;let o=q;if(p>1){o=new Uint8Array(n);let k=0;for(let j=0;j<p;j++)for(let i=j;i<n;i+=p)o[i]=q[k++];}else o=q.slice();
    if(d){const w=d>>4,st=d&15,V=w===4?new Uint32Array(o.buffer,0,n>>2):w===2?new Uint16Array(o.buffer,0,n>>1):o;for(let i=st;i<V.length;i++)V[i]=V[i]+V[i-st];}
    let t="";for(let i=0;i<n;i+=0x6000)t+=btoa(String.fromCharCode.apply(null,o.subarray(i,Math.min(n,i+0x6000))));return t;});
  const w=o=>{if(typeof o==="string")return o[0]==="\u0001"?B[+o.slice(1)]:o;if(Array.isArray(o))return o.map(w);if(o&&typeof o==="object"){for(const k in o)o[k]=w(o[k]);return o;}return o;},J=w(H.j);
  if(sub)(window[name]=window[name]||{})[sub]=J;else window[name]=J;};
 const p=WPKP;return WPKP=(p?p.catch(()=>{}):Promise.resolve()).then(run);}
