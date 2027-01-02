"use strict";
// ---------- the main menu and the battle setup, laid out like the old game's ----------
// A steel column of brass plates on the right: Single Player opens its own list (Campaign, Custom Battle, World War, Saved Games), Options another.
// The battle setup is one table: who plays on the left, the map on the right, the rules below, and a Launch plate. Pictures: blender/ui/menu.py
{const nav=$("nav"),side=document.querySelector("#menu .side"),Q=s=>nav.querySelector(s),mk=(t,go)=>{const b=document.createElement("button");b.type="button";b.textContent=t;b.className="go";b.onclick=e=>{e.stopPropagation();MENU.go(go);};return b;};
 var MENU={at:"main",go(k){this.at=k;nav.dataset.m=k;$("panel").hidden=true;for(const d of nav.querySelectorAll(".ng"))d.hidden=d.dataset.g!==k;side.scrollTop=0;this.mark("");},mark(p){for(const b of nav.querySelectorAll("button"))b.classList.toggle("on",!!p&&b.dataset.p===p);}};
 const P=Object.fromEntries([...nav.querySelectorAll("button[data-p]")].map(b=>[b.dataset.p,b])),R=$("bResume"),tR=$("ttR"),tP=$("ttP");P.setup.textContent="Custom Battle";
 const grp=(k,t,...L)=>{const d=document.createElement("div");d.className="ng";d.dataset.g=k;if(t){const h=document.createElement("h2");h.textContent=t;d.append(h);}d.append(...L.filter(Boolean));return d;};
 nav.replaceChildren(R,grp("main","",mk("Single Player","single"),P.multi,P.test,mk("Options","opt"),P.armory,P.how,P.credits),grp("single","Single Player",P.camp,P.setup,P.world,P.saves,mk("Back","main")),grp("opt","Options",P.gfx,tR,tP,mk("Back","main")));MENU.go("main");
 // the plate of the page that is open stays lit
 const p0=pages;pages=function(p){const r=p0(p);MENU.mark(p);return r;};
 new MutationObserver(()=>{if($("panel").hidden){MENU.mark("");$("panel").classList.remove("cst");}}).observe($("panel"),{attributes:true,attributeFilter:["hidden"]});}

// ---------- the setup table ----------
const CST={th:"all",T:[["all","Every theater"],["west","Western Europe"],["east","Eastern Front"],["med","Mediterranean and Africa"],["pac","Asia and the Pacific"],["home","The capitals"],["gen","Country of every climate"]],
 of:Object.fromEntries(Object.entries({west:"bastogne bastogne_s remagen arnhem bocage rhine c_breakout",east:"prokhorovka stalingrad moscow kharkov leningrad sevastopol c_kursk c_nikol c_korsun",med:"cassino kasserine alamein suez crete c_rome c_suez c_kasserine",pac:"khalkhin guadalcanal buna leyte kampar imphal hongkong c_guadalcanal",home:"berlin london washington tokyo kanto rome"}).flatMap(([k,v])=>v.split(" ").map(m=>[m,k]))),
 maps(){return["random",...MAPORD].filter(k=>this.th==="all"||(this.of[k]||"gen")===this.th);},
 nm:k=>k==="random"?"Random Battlefield":MAPS[k].n,dt:k=>k==="random"?"New every time":MAPS[k].d||"",
 face(n,i){const c=this._f=this._f||{},k=n+i;if(!c[k]){try{const s=genFace(n,i);c[k]=typeof s==="string"?s:s.toDataURL();}catch(e){c[k]="";}}return c[k];},
 flag(n){const c=this._g=this._g||{};return c[n]=c[n]||flagArt(n).toDataURL();}};
setup=function(){const o=SET,N=NAT,P=$("panel"),opt=(L,v)=>L.map(([k,t])=>'<option value="'+k+'"'+(String(v)===String(k)?" selected":"")+">"+t+"</option>").join(""),esc=t=>String(t).replace(/"/g,"&quot;"),ally=N[o.n].s,foe=ally==="Allies"?"Axis":"Allies",of=s=>Object.keys(N).filter(k=>N[k].s===s).map(k=>[k,N[k].n]);o.gens=o.gens||{};
 const sel=(a,L,v,lb,no)=>'<select '+a+' aria-label="'+esc(lb)+'"'+(no?" disabled":"")+">"+opt(L,v)+"</select>";
 const row=(s,i,me)=>{const n=me?o.n:o.slots[s]||"",g=me?o.g:o.gens[s]??"",who=me?"You":s[0]==="p"?"Ally "+i:"Enemy "+(i+1);
  return'<div class="cr '+(s[0]==="p"?"al":"en")+(me?" me":"")+'"><span class="pic">'+(n?'<img src="'+(g!==""?CST.face(n,+g):CST.flag(n))+'" alt="">':"<i>?</i>")+"</span><b>"+who+"</b>"+(n?'<img class="fl" src="'+CST.flag(n)+'" alt="">':'<span class="fl"></span>')+(me?sel('data-n="p"',Object.keys(N).map(k=>[k,N[k].n]),n,"Your nation"):sel('data-n="'+s+'"',[["","Random nation"],...of(s[0]==="p"?ally:foe)],n,who+" nation"))+(me?sel('data-g="p"',GN[n].map((q,j)=>[j,q.n]),g,"Your general"):sel('data-g="'+s+'"',n?[["","Random general"],...GN[n].map((q,j)=>[j,q.n])]:[["","Random general"]],g,who+" general",!n))+"</div>";};
 const M=o.map,L=CST.maps(),z=mapSize(M,o.size),G0=GN[o.n][o.g];
 P.classList.add("cst");P.innerHTML='<div class="ch"><h2>Custom Battle</h2>'+sel('data-k="size"',[1,2,3,4].map(k=>[k,k+" against "+k]),o.size,"Battle size")+"</div>"+
  '<div class="cl"><h3>Players</h3><div class="ct'+(o.size>2?" sm":"")+'">'+Array.from({length:o.size},(_,i)=>row(i?"p"+(i+1):"p",i,!i)).join("")+'<hr>'+Array.from({length:o.size},(_,i)=>row(i?"e"+(i+1):"e",i)).join("")+"</div>"+
  '<p class="cn"><b>'+N[o.n].n+".</b> "+N[o.n].perk+" <b>"+G0.n+".</b> "+G0.ops.map(k=>OP[k][0]+" "+OP[k][1]).join(", ")+"</p>"+
  '<h3>Rules</h3><div class="ro"><label>Enemy skill'+sel('data-k="diff"',Object.keys(DIFF).map(k=>[k,DIFF[k][0]]),o.diff,"Enemy skill")+"</label><small>"+DIFF[o.diff][1]+"</small>"+
  "<label>Starting money"+sel('data-k="cash"',[[500,"500"],[1000,"1000"],[1500,"1500"]],o.cash||500,"Starting money")+"</label><small>"+({500:"The usual start",1000:"Quicker opening",1500:"Straight to armor"})[o.cash||500]+"</small>"+
  "<label>Income"+sel('data-k="inc"',[[1,"Normal"],[.75,"Slow"],[.5,"Very slow"]],o.inc||1,"Income")+"</label><small>"+({1:"As in the guide",.75:"25% less for everyone",.5:"Half for everyone"})[o.inc||1]+"</small></div></div>"+
  '<div class="cm"><h3>Battlefield</h3><div class="cv"><canvas id="mapc" width="520" height="350"></canvas></div><div class="ci"><b>'+CST.nm(M)+"</b><span>"+CST.dt(M)+"</span><p>"+(M==="random"?"Towns and woods laid out afresh for every battle. No rivers and no mountains.":MAPS[M].h||"")+"</p><small>"+z[0]+" x "+z[1]+" m"+(M==="random"?", good at any size":MAPS[M].best?", best at "+MAPS[M].best:"")+"</small></div>"+
  sel('data-k="th"',CST.T,CST.th,"Theater of war")+'<div class="cs" role="listbox" aria-label="Maps">'+L.map(k=>'<button type="button" role="option" aria-selected="'+(k===M)+'" data-v="'+k+'" class="'+(k===M?"on":"")+'">'+CST.nm(k)+"<small>"+CST.dt(k).replace("Campaign, ","")+"</small></button>").join("")+"</div></div>"+
  '<div class="cf"><button class="big" id="cl">Back</button><button class="big lit" id="go">Launch</button></div>';
 mapPreview($("mapc"),M,o.size);const S=P.querySelector(".cs"),on=S.querySelector(".on");S.scrollTop=CST.y??Math.max(0,on?on.offsetTop-S.offsetTop-60:0);
 const again=()=>{CST.y=S.scrollTop;const y=P.scrollTop,f=document.activeElement,q=f&&f.tagName==="SELECT"?["n","g","k"].filter(k=>f.dataset[k]!=null).map(k=>"select[data-"+k+'="'+f.dataset[k]+'"]')[0]:"";setup();P.scrollTop=y;if(q)P.querySelector(q)?.focus({preventScroll:true});};
 $("go").onclick=()=>begin();$("cl").onclick=()=>P.hidden=true;S.onclick=e=>{const b=e.target.closest("button");if(b){o.map=b.dataset.v;again();}};
 P.querySelectorAll("select").forEach(s=>s.onchange=()=>{const v=s.value,d=s.dataset;if(d.n==="p"){if(N[v].s!==ally){o.slots={};o.gens={};}o.n=v;o.g=0;}else if(d.n){o.slots[d.n]=v;delete o.gens[d.n];}else if(d.g==="p")o.g=+v;else if(d.g){if(v==="")delete o.gens[d.g];else o.gens[d.g]=+v;}else if(d.k==="th"){CST.th=v;CST.y=0;}else if(d.k==="diff")o.diff=v;else o[d.k]=+v;again();});};
// other pages go back to the plain panel; and the generals picked for the computer's side take command
{const p0=pages;pages=function(p){$("panel").classList.toggle("cst",p==="setup");if(p==="setup")CST.y=undefined;const r=p0(p);if(p==="setup")$("panel").classList.add("cst");return r;};
 const ng=newGame;newGame=function(o){const g=ng(o);if(o.gens&&o.map&&!o.mis&&!o.ld&&!g.ww)for(const s in o.gens)if(s!=="p"&&g.S[s]&&o.slots&&o.slots[s]===g.S[s].nat)g.S[s].gen=o.gens[s];return g;};}
