// Loading screen: the logo on a black band, a real wartime photo that suits the battle, and the bar at the bottom center.
// Photos: WWII Signal Corps Photo Collection, archive.org, public domain (built by tools/loading_photos.py). f = the point of the photo to keep in view, across and down in %
const LOADS={P:{
  beach1:["Landing on Sicily, the first day of the invasion","50% 48%"],beach2:["British troops land at Akyab, Burma","50% 62%"],
  jungle1:["Infantry cross a bamboo bridge, Burma","45% 60%"],jungle2:["Infantry follow a tank, Okinawa","40% 62%"],jungle3:["Marines and a Sherman tank, Okinawa","50% 55%"],
  desert1:["New Zealand gunners at El Alamein, Egypt","50% 62%"],snow1:["Soviet infantry advance","40% 60%"],snow2:["American infantry near St. Vith, Belgium","30% 5%"],snow3:["Soviet troops pursue the retreating Germans","50% 60%"],
  field1:["American tanks in the Apennines, Italy","60% 62%"],field2:["The battle of Colmar, France","35% 48%"],field3:["British Churchill tanks, Italy","50% 48%"],field4:["Airborne troops after the drop, Germany","35% 58%"],field5:["Soviet infantry ford a river","60% 45%"],
  town1:["British tanks and infantry in Cleve, Germany","40% 62%"],town2:["The ruins of Cassino, Italy","50% 60%"],town3:["British infantry in Mandalay, Burma","60% 78%"],east1:["German troops at a blown bridge, Russia","50% 65%"],
  sea1:["British escort carriers in high seas","40% 68%"],sea2:["A British convoy in the Indian Ocean","45% 62%"],sea3:["HMS Fencer escorts a convoy to Russia","50% 60%"],sea4:["Carrier planes of Task Force 58 on the way to Guam","60% 40%"]},
 K:{beach:["beach1","beach2"],beachp:["beach2","beach1","jungle2"],jungle:["jungle1","jungle2","jungle3","town3"],desert:["desert1"],snow:["snow1","snow2","snow3"],snowe:["snow1","snow3"],snoww:["snow2"],town:["town1","town2","field2"],towne:["east1","town2","field5"],east:["field5","east1"],field:["field1","field2","field3","field4","town1"],sea:["sea1","sea2","sea3","sea4"]},
 last:{},
 kind(G){const t=G.M.th||"temperate",N=SS().map(nat),su=N.includes("su"),jp=N.includes("jp");if(G.ld)return jp?"beachp":"beach";if(t==="jungle"||t==="asian"||t==="savanna"||t==="outback"||jp&&t!=="snow"&&t!=="arct")return"jungle";if(t==="desert"||t==="dunes")return"desert";if(t==="snow"||t==="arct")return su?"snowe":N.includes("us")?"snoww":"snow";if(t==="rubble")return su?"towne":"town";return su?"east":"field";},
 // the band and the bar show at once; the photo as soon as it is read, and nothing waits longer than a second and a half for it
 async show(k,title){const L=$("load"),I=$("loadI");L.hidden=false;$("loadB").style.width="0";$("loadT").textContent=title||"Preparing for battle";if(!k)return new Promise(r=>setTimeout(r,30));
  const O=this.K[k],n=O[this.last[k]=(this.last[k]===undefined?Math.random()*O.length|0:(this.last[k]+1)%O.length)],[c,f]=this.P[n],m=new Image();m.src="load/"+n+".webp";
  await Promise.race([m.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);I.style.backgroundImage="url(load/"+n+".webp)";I.style.backgroundPosition=f;I.classList.add("on");$("loadC").textContent=c;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,20)));},
 bar(v){$("loadB").style.width=v+"%";},
 hide(){$("load").hidden=true;$("loadI").classList.remove("on");$("loadI").style.backgroundImage="";$("loadC").textContent="";}};
