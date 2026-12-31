"use strict";
// ---------- World War: two ways to begin ----------
// "game" is the start of the original game (world.js, worldnavy.js). "hist" puts the armies and the front lines where they really were in December 1941.
// One army piece stands for roughly 15 German or Soviet divisions, 5 Japanese ones, and a corps or two elsewhere. To drop it: take this file out of index.html
const WSTART={game:["Original game","The start of the 2004 game: Germany waits on the Soviet border"],hist:["Historical","The real fronts of December 1941: Germany deep in Russia, Japan ready to go south"]},
WHI={own:{de:"Baltic States,Belarus,West Ukraine,East Ukraine,South Ukraine,Northwest Russia",jp:"Eastern China"},
 ar:{
 // Three army groups in the east, a few garrison corps in the west, one army for Norway, Rommel in Libya
 de:"East Germany:def;Northwest Russia:inf,inf,arm;Belarus:inf,inf+,arm,arm;East Ukraine:inf,mech,arm;Central France:inf;Low Countries:inf;Norway:inf;Finland:inf;South Ukraine:inf;Yugoslavia:inf;West Libya:arm;German Coast:def",
 // most of the field army occupied the Balkans; ten divisions in Libya, a corps in Ukraine
 it:"Rome:def;Southern Italy:inf;Northern Italy:inf;Sicily:inf+;Yugoslavia:inf;Greece:inf;East Libya:inf,mech;South Ukraine:inf",
 // 13 divisions in Manchuria, about 21 in China, 11 for the drive south from Formosa and Indochina
 jp:"Tokyo:def;Japan:inf;Manchuria:inf,inf,mech;Northern China:inf,inf;Eastern China:inf,inf;Formosa:inf+;Indochina:inf,inf+",
 // the bulk before Moscow with fresh reserves behind it, the besieged cities, an army facing Japan and one in the Caucasus
 su:"Moscow:def,inf,inf;West Moscow:inf,inf,arm;East Moscow:inf;Ural Mountains:inf;Leningrad:def,inf;Stalingrad:def,inf;Sevastopol:def;North Caucasus:inf;South Caucasus:inf;Soviet Far East:inf;Eastern Siberia:def",
 // home defence, the Eighth Army in the middle of Crusader, thin garrisons from India to Singapore. Crete had fallen in May 1941; the British still hold it here because that plays better
 uk:"London:def,inf;Britain:inf,mech;Gibraltar:def;West Egypt:inf+,arm;El Alamein:inf;India:def,inf;Malaya:inf;Hong Kong:inf;Eastern Australia:def,inf;Crete:inf",
 // an army still in training at home, MacArthur in the Philippines, and the Chinese armies in the interior
 us:"Washington:def;Eastern United States:inf;Western United States:def,inf;Hawaii:def;Philippines:def,inf;Central China:inf,inf;Southern China:inf"},
 fl:{us:"American East Coast:bb,cv,dd,dd;Hawaii:bb,cv,ca,dd;Celebes Sea:ca",uk:"North Sea:bb,cv,dd;Coast of Portugal:ca,dd;Eastern Mediterranean:bb,dd;Gulf of Siam:bb,dd",
  jp:"Northwest Pacific:cv,cv,bb,dd;Coast of Japan:bb,dd;East China Sea:ca,dd;South China Sea:ca,dd",de:"Baltic Sea:bb,dd;Bay of Biscay:bb,ca",it:"Central Mediterranean:bb,ca,dd,dd;Adriatic Sea:ca,dd",su:"Black Sea:bb,dd;Barents Sea:dd"}};
{const n0=wNew;wNew=function(n,g,diff,vic,st){n0(n,g,diff,vic);if(st!=="hist")return;WS.st="hist";WS.ar=[];WS.id=1;
  for(const k in WHI.own)for(const r of WHI.own[k].split(",")){const i=wR(r);if(i<0)throw Error("no region "+r);WS.own[i]=k;}
  for(const[T,k]of wNav()?[[WHI.ar,0],[WHI.fl,1]]:[[WHI.ar,0]])for(const n in T)for(const q of T[n].split(";")){const[r,L]=q.split(":");let i=wR(r);if(k&&i>=0&&!wSea(i))i=WD.R[i].a.find(wSea);if(!(i>=0)||!!wSea(i)!==!!k)throw Error("bad place "+r);for(const a of L.split(","))wArmy(n,i,a.replace("+",""),a.includes("+"));}
  if(n==="de")wArmy("su",wR("Moscow"),"def",0); // a player can send all of Germany at Moscow, which the computer does not do
  WS.$[n]=WMONEY+wInc(n);WS.log=[];wLog("The war begins");wSave();};}
