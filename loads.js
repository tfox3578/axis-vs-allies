// Loading screen: the logo on a black band, a real wartime photo that suits the battle, and the bar at the bottom center.
// Photos: load/, sources in CREDITS-PHOTOS.md, built by tools/loading_photos_*.py; the color was added by us. Each: [nation, where, what it shows, the point to keep in view in % across and down]
const LOADS={P:{
  us1:["us","jungle river","American infantry cross a bamboo bridge, Burma, 1944","45% 60%"],us2:["us","jungle","American infantry follow a tank, Okinawa, 1945","40% 55%"],us3:["us","field","American tanks fire in the Apennines, Italy","60% 62%"],us4:["us","field snow","The battle of Colmar, France","40% 48%"],us5:["us","snow town","An American tank in the village of Nenning, Germany","55% 65%"],us6:["us","sea","Carrier planes of Task Force 58 on the way to Guam","60% 45%"],us7:["us","jungle beach","Marines and a Sherman tank enter Naha, Okinawa, 1945","50% 60%"],
  uk1:["uk","town","British tanks and infantry in Cleve, Germany, 1945","40% 55%"],uk2:["uk","field","British Churchill tanks at the Gothic Line, Italy, 1944","50% 48%"],uk3:["uk","beach jungle","British troops land at Akyab, Burma, 1945","50% 62%"],uk4:["uk","town jungle","The British 14th Army in Mandalay, Burma, 1945","60% 78%"],uk5:["uk","sea","British escort carriers off Sumatra, 1945","40% 68%"],uk6:["uk","desert","New Zealand gunners at El Alamein, Egypt, 1942","50% 65%"],uk7:["uk","beach","Dawn on the first day of the landings in Sicily, 1943","50% 50%"],uk8:["uk","town","The ruins of Cassino, Italy, 1944","50% 60%"],
  su1:["su","snow town","Soviet scouts at Yukhnov, 1942","50% 60%"],su2:["su","snow","Soviet infantry on winter maneuvers, 1939","40% 60%"],su3:["su","field river","Soviet infantry ford a river, 1941","60% 45%"],su4:["su","town","A workers' battalion defends its plant, Stalingrad","50% 65%"],su5:["su","snow field","White painted Soviet armor near Kharkov, 1943","45% 50%"],
  de1:["de","field","German infantry on the Russian front, 1941","55% 40%"],de2:["de","desert","Rommel with the 15th Panzer Division, Libya, 1941","50% 45%"],de3:["de","field river town","German troops at a blown bridge near the Don, 1942","50% 65%"],de4:["de","snow","German soldiers dig in near Nevel, Russia, 1944","55% 60%"],de5:["de","sea","The battleship Tirpitz in Kaafjord, Norway","45% 40%"],
  jp1:["jp","sea","Japanese planes ready on the carrier Shokaku, December 1941","50% 60%"],jp2:["jp","jungle","Japanese infantry and a tank on Bataan, 1942","35% 60%"],jp3:["jp","sea","The battleship Yamato on trials, 1941","45% 48%"],jp4:["jp","sea","The Japanese carrier Zuikaku, 1941","50% 50%"],jp5:["jp","sea","Japanese carrier planes get ready for take-off","45% 35%"],
  it1:["it","sea","The Italian battleship Vittorio Veneto, 1940","50% 65%"],it2:["it","sea","The Italian cruiser Gorizia fires, Second Battle of Sirte, 1942","50% 50%"],it3:["it","desert field","Italian light tanks on a mountain road, 1930s","60% 65%"],it4:["it","desert field","An Italian field gun in action, 1930s","50% 50%"],it5:["it","field desert","Italian tanks behind a smoke screen, 1930s","50% 60%"]},
 seen:null,
 // the ground this battle is fought on
 kind(G){const t=G.M.th||"temperate";if(G.ld)return"beach";if(t==="desert"||t==="dunes")return"desert";if(t==="snow"||t==="arct"||THEMES[t]?.snow)return"snow";if(t==="rubble"||/tokyo/.test(t))return"town";if(/jungle|asian|savanna|outback/.test(t))return"jungle";return"field";},
 // photos of the nations in this battle, the right ground first, and none twice until the others have had their turn
 pick(k){if(!this.seen)try{this.seen=JSON.parse(localStorage.getItem("avaloads"))||[];}catch(e){this.seen=[];}
  const N=G&&k!=="sea"?SS().map(nat):null,near={beach:"field",snow:"town",desert:"field",jungle:"field",town:"field",field:"town"},all=Object.keys(this.P),sc=n=>{const[a,w]=this.P[n],W=w.split(" "),age=this.seen.lastIndexOf(n);if((k==="sea")!==W.includes("sea"))return-99;return(!N||N.includes(a)?6:0)+(W.includes(k)?5:W.includes(near[k])?2:0)-(age<0?0:4+9*(age+1)/this.seen.length)+Math.random()*2.5;};
  let b=all[0],v=-1e9;for(const n of all){const q=sc(n);if(q>v){v=q;b=n;}}this.seen=this.seen.filter(n=>n!==b).concat(b).slice(-22);try{localStorage.setItem("avaloads",JSON.stringify(this.seen));}catch(e){}return b;},
 // the band and the bar show at once; the photo as soon as it is read, and nothing waits longer than a second and a half for it
 async show(k,title){const L=$("load"),I=$("loadI");L.hidden=false;$("loadB").style.width="0";$("loadT").textContent=title||"Preparing for battle";if(!k)return new Promise(r=>setTimeout(r,30));
  const n=this.pick(k),[,,c,f]=this.P[n],m=new Image();m.src="load/"+n+".webp";
  await Promise.race([m.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);I.style.backgroundImage="url(load/"+n+".webp)";I.style.backgroundPosition=f;I.classList.add("on");$("loadC").textContent=c;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,20)));},
 bar(v){$("loadB").style.width=v+"%";},
 hide(){$("load").hidden=true;$("loadI").classList.remove("on");$("loadI").style.backgroundImage="";$("loadC").textContent="";},
 // ---- shorter loading: fetch the big files early, and build your own nation's models while you look at the menu ----
 got:new Set(),
 async get(f){if(this.got.has(f))return;this.got.add(f);try{await(await fetch(f)).arrayBuffer();}catch(e){this.got.delete(f);}},
 veh(n){const q=GFX.lv==="low"?[]:["veh/"+n+".js","veh/"+n+"_"+(GFX.lv==="high"?"h":"m")+".js"];return q.map(f=>this.get(f));},
 busy(){return started||WW.on||!$("load").hidden||document.hidden;},
 async early(){const idle=()=>new Promise(r=>window.requestIdleCallback?requestIdleCallback(r,{timeout:400}):setTimeout(r,60)),c=navigator.connection;if(c&&(c.saveData||/2g|3g/.test(c.effectiveType||"")))return;
  if(GFX.lv==="low")return;for(const f of["land/det.webp","land/mil.webp","landgeo.js"]){if(this.busy())return;await this.get(f);}
  const n=SET.n||"us";await Promise.all(this.veh(n));if(this.busy()||matchMedia("(pointer:coarse)").matches||!bootGL())return;
  try{await HDT.load();if(this.busy())return;await BLDK.load();if(this.busy())return;await VLK.load([n]);
   for(const j of buildJobs(n)){await idle();if(this.busy())return;j();}}catch(e){console.warn("early",e);}}};
addEventListener("load",()=>setTimeout(()=>LOADS.early(),1800));
