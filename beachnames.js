"use strict";
// ---------- The beaches by the names they had on the day ----------
// Left to right as the map lies. For each map: its names, and the regions of the world war that are this very place. Where a map stands in for some other coast, that coast has names of its own, or plain ones
const BNM={
 ld_normandy:[["Omaha","Gold","Sword"],["Normandy"]],            // west to east
 ld_zeeland:[["Tare Green","Tare White","Tare Red"],["Low Countries"]], // Westkapelle on Walcheren, south to north: White lay in the gap of the dike
 ld_gela:[["Cent","Dime","Joss"],["Sicily"]],                    // the sea is in the south: Scoglitti, Gela, Licata
 ld_salerno:[["Yellow","Roger","Uncle"],["Southern Italy"]],     // south to north: the Americans at Paestum, the British 56th and 46th Divisions
 ld_peleliu:[["Orange 3","Orange 1","White"],["Caroline Islands"]], // south to north
 iwojima:[["Blue","Red","Green"],["Iwo Jima"]],                  // north east to south west: Green lay under Mount Suribachi
 c_iwojima:[["Blue","Red","Green"],["Iwo Jima"]],
 okinawa:[["Brown","Yellow","Green"],["Okinawa"]],               // Hagushi, south to north
 guadalcanal:[["Lunga","Red","Koli Point"],["Solomon Islands"]], // the Marines came ashore at Beach Red
 buna:[["Gona","Sanananda","Buna"],["New Guinea"]],              // where the Japanese landed in July 1942
 leyte:[["White","Red","Violet"],["Philippines"]]};              // north to south
// landings on coasts that are fought on a general map
const BNR={"Northern Italy":["X-Ray","Yellow","Peter"],          // Anzio
 "South France":["Camel","Delta","Alpha"],Algeria:["Apples","Beer","Charlie"],
 "Gilbert Islands":["Red 1","Red 2","Red 3"],                    // Tarawa, Betio
 "Marshall Islands":["Green","Red 3","Red 2"],                   // Namur and Roi
 "Mariana Islands":["Yellow","Blue","Red"],                      // Saipan
 Borneo:["Red","Yellow","Green"],                                // Balikpapan
 Madagascar:["Blue","White","Red"],Alaska:["Yellow","Blue","Red"]}; // Attu: Massacre Bay and Holtz Bay
for(const k in BNM)if(MAPS[k])MAPS[k].bn=BNM[k][0];
const ld_named=()=>!!(typeof G!=="undefined"&&G&&G.M&&MAPS[G.M.id]&&(G.ld&&G.ld.nb||MAPS[G.M.id].bn&&!(G.ld&&G.ld.gn)));
{const ng=newGame;newGame=function(o){const g=ng(o),L=g&&g.ld,rg=o&&o.ld&&o.ld.rg;if(!L||!rg)return g;const B=L.beaches,H=BNM[g.M.id],put=A=>{const F=g.M.m2&&g.M.m2.flip,X=B.slice().sort((a,b)=>a.x-b.x);X.forEach((b,i)=>b.n=A[F?A.length-1-i:i]);};
  if(BNR[rg]&&B.length===3){put(BNR[rg]);L.nb=1;}else if(H&&!H[1].includes(rg)){put({2:["west","east"],3:["west","middle","east"],4:["west","west middle","east middle","east"]}[B.length]);L.gn=1;}
  return g;};}
