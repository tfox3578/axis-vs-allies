// Naval numbers: ship health, guns, reload, accuracy, aircraft and their weapons. Everything a person may want to tune is in this file.
// Scale: the game's own. Health and damage are the same points as in data.js (rifleman 200 health, Sherman 400, Corps HQ 3500; tank gun 65, field gun 50, heavy bomb 80).
// Distances are map metres (tank gun 48, field artillery 118, flak battery 84). Times are seconds of game time.
// Sources and the real figures behind each number are in out/numbers.md.
const NV={
 scale:.36,        // how large the ship models (real metres) are drawn on the map. Landing craft keep their own scale (see ships.landing.scale)
 deckPlane:.42,    // size of aircraft while they stand on a carrier deck; they grow to the game's flying size as they climb, like planes on an airfield
 reloadK:.6,       // every real reload time is multiplied by this for play (the order between guns stays the same)
 // ---------- ships ----------
 // hp health, sp top speed (map metres a second), turn (radians a second), size = how easy the ship is to hit (cruiser = 1), oil = upkeep the fights are balanced on,
 // cost = price on the world map (equal money should be a fair fight), aa = strength of the light anti-aircraft fire (multiplies every hit chance),
 // gk = multiplier on the damage of the ship's own guns (the destroyer's stands in for the torpedo tubes, which are switched off), shore = nearest it may come to land,
 // pref = the share of its gun range a ship left to itself fights at,
 // arm = armour class (see armor below), main / sec = gun types of the big mounts on the model, sink = seconds from fatal hit to gone
 ships:{
  battleship:{n:"Battleship",hp:6300,sp:6.0,turn:.085,size:1.2,oil:30,cost:80,aa:0.9,pref:.68,arm:"bb",main:"g16",sec:"g5",sink:34,shore:70},
  cruiser:   {n:"Cruiser",   hp:3800,sp:7.4,turn:.12, size:1.0,oil:15,cost:40,aa:2.0,pref:.64,arm:"ca",main:"g6", sec:"g5",sink:28,shore:45},
  destroyer: {n:"Destroyer", hp:2000,sp:9.0,turn:.19, size:.6,gk:2.5,oil:5,cost:20,aa:1.3, pref:.6,arm:"dd",main:"g5", sec:null,sink:20,shore:25},
  carrier:   {n:"Carrier",   hp:4600,sp:6.6,turn:.09, size:1.25,oil:30,cost:80,aa:0.9,arm:"cv",main:null,sec:"g5",sink:32,shore:90,
              air:{t:6,d:6,f:10,b:4}}, // air group: 6 torpedo bombers, 6 dive bombers, 10 fighters, 4 regular bombers
  landing:   {n:"Landing craft",hp:350,sp:5.0,turn:.5,size:.3,oil:0,cost:0,aa:1,arm:"lc",main:null,sec:null,sink:9,scale:1,mg:2}},
 // ---------- guns ----------
 // real: seconds between shots of one barrel in service (rate of fire from the record). rl = real * reloadK, the time used in the game.
 // d damage to units where the shell bursts (area, falls off 100/75/50% by thirds of r), r burst radius, bld extra damage to a building it hits (direct hits only),
 // shp extra damage to a ship it hits, rg range, v shell speed, tr training speed of the mount (radians a second), el elevating speed, ty damage type (s shell, e explosive, b bullet),
 // k size of flash, smoke and splash (1 = battleship main gun), snd sound
 guns:{
  g16:{n:"16 in main gun",       real:30, d:70,r:12,bld:100,shp:530,rg:360,v:125,tr:.10,el:.21,ty:"e",mor:1.25,k:1,   snd:"nv_main"},
  g6: {n:"6 in cruiser gun",     real:7.5,d:40, r:7, bld:40, shp:90, rg:300,v:135,tr:.175,el:.19,ty:"e",mor:.8,k:.5,  snd:"nv_mid"},
  g5: {n:"5 in dual purpose gun",real:4,  d:25, r:5, bld:15, shp:35, rg:220,v:140,tr:.45,el:.26,ty:"e",mor:.5,k:.3,  snd:"nv_five",air:{d:110,rg:150,p:[.10,.05]}},
  aa40:{n:"40 mm anti-aircraft", real:.5, d:30, rg:110,tr:.9, el:.85,ty:"b",burst:.75,snd:"nv_bofors",air:{d:90,rg:110,p:[.075,.03]}},
  aa20:{n:"20 mm anti-aircraft", real:.13,d:14, rg:70,tr:2.2,el:2,  ty:"b",burst:.55,snd:"nv_oerlikon",air:{d:44,rg:70,p:[.05,.016]}},
  mg:  {n:"Landing craft machine gun",real:.12,d:12,rg:40,tr:2.5,el:2,ty:"b",burst:1.3,snd:"nv_oerlikon",air:{d:10,rg:36,p:[.03,.01]}}},
 // ---------- armour ----------
 // share of a weapon's ship damage that gets through, by armour class of the target
 armor:{
  g16: {bb:1,  ca:1,  dd:1, cv:1,  lc:1},
  g6:  {bb:.52, ca:1,  dd:1, cv:1,  lc:1},
  g5:  {bb:.28,ca:.7, dd:1, cv:.8, lc:1},
  bomb:{bb:.5,ca:1,  dd:1, cv:1,  lc:1},
  torp:{bb:.6,ca:1,  dd:1, cv:1,  lc:1},
  stick:{bb:.6,ca:1,  dd:1, cv:1,  lc:1},
  guns:{bb:.1, ca:.2, dd:.5,cv:.3, lc:1},
  land:{bb:.3, ca:.6, dd:1, cv:.8, lc:1}},   // shells and bombs of the land game, should a battery or a tank fire at a ship (nv_damage with weapon "land")
 // ---------- accuracy ----------
 // Chance that one shell hits. ship: [close, at full range] against a cruiser steaming at half speed. land: the same against a building the size of a division HQ.
 // curve bends the fall between them (1 = straight line, above 1 = stays good longer). Then: times the target's size, times its movement (see move), see nv_hit().
 // spread: how wide the misses fall, in map metres at full range (they close in at short range).
 acc:{
  g16:{ship:[.36,.085],land:[.30,.13],curve:1.25,spread:46,small:.65},   // small: extra factor against destroyers and landing craft (slow turrets, long flight)
  g6: {ship:[.30,.07], land:[.26,.11],curve:1.25,spread:34},
  g5: {ship:[.26,.06], land:[.22,.09],curve:1.25,spread:26},
  // aircraft weapons: one number against ships (same reference cruiser) and one against a building
  bomb:{ship:.46,land:.58,spread:13},     // dive bomb
  torp:{ship:.34},                        // not used: an air torpedo hits when its straight track meets a hull (see pw.torp), nothing else
  stick:{ship:.09,land:0,spread:16},      // one bomb of a level bomber's stick against a ship (on land the game's own bombing run is used)
  guns:{ship:.8,land:0,spread:3}},        // one burst of a strafing fighter against a ship
 // shore bombardment is slow, deliberate fire: rate of fire against anything on land is multiplied by rof
 shore:{rof:.4},
 // movement of the target: a ship lying still is this much easier to hit, one at full speed this much harder
 move:{still:1.45,full:.8},
 // size of land targets: a building's radius compared with a division HQ; a single man or vehicle is this hard to hit direct (the burst does the work instead)
 land:{bldRef:10.5,unit:.22},
 // ---------- aircraft ----------
 // hp, speed, cruising height, weapon. Fighters and regular bombers are the game's own aircraft (KIT[n].f and .b) and keep its numbers.
 planes:{
  f:{n:"Fighter",        hp:100,sp:20.4,alt:15,w:"guns"},
  b:{n:"Bomber",         hp:300,sp:18,  alt:18,w:"stick"},
  d:{n:"Dive bomber",    hp:150,sp:19,  alt:34,w:"bomb"},
  t:{n:"Torpedo bomber", hp:130,sp:17.5,alt:13,w:"torp"}},
 // d damage to units (area r), bld extra on a building, shp extra on a ship
 pw:{
  bomb:{n:"Dive bomb 500 kg",d:120,r:12,bld:150,shp:850,ty:"e",mor:1},
  torp:{n:"Air torpedo",d:0,shp:2200,sp:10.5,run:400,drop:200,err:.05},     // sp speed in the water, run how far it goes, drop the distance it is released at, err the pilot's aiming error (radians either way)
  stick:{n:"Bomb stick (4)",d:0,shp:230,n4:4},                     // d: the game's own bomb, KIT[n].b[2], is added
  guns:{n:"Fighter guns",d:11,shp:0,burst:.14,passes:2}},
 // who flies what. [model name, full name]. mdl names are defined in navalair.js
 air:{
  us:{d:["sbd","Douglas SBD Dauntless"],t:["tbf","Grumman TBF Avenger"]},
  uk:{d:["skua","Blackburn Skua"],t:["swordfish","Fairey Swordfish"]},
  su:{d:["su2","Sukhoi Su-2"],t:["il4t","Ilyushin Il-4T"]},
  de:{d:["ju87c","Junkers Ju 87 C"],t:["fi167","Fieseler Fi 167"]},
  jp:{d:["d3a","Aichi D3A"],t:["b5n","Nakajima B5N"]},
  it:{d:["ju87r","Junkers Ju 87 Picchiatello"],t:["re2001","Reggiane Re.2001 G"]}},
 // aircraft pick their moment, so the size of the target matters less to a bomb than to a shell: size is raised to this power for air weapons
 airSize:.5,
 // light AA against a torpedo bomber on its low straight run: this much easier to hit
 aaLow:3,
 // every anti-aircraft hit chance is multiplied by this (one knob for how deadly ship AA is as a whole)
 aaK:1.05,
 // how easy each aircraft type is to hit (fighter small and fast, level bomber big and slow), and how much less AA does to aircraft that are only passing (not in their attack)
 aaType:{f:.3,d:1.7,t:1.15,b:1.7},aaTransit:.3,
 // fighter against aircraft: chance that a burst (every .3 s while on its tail) hits; vsF = against another fighter
 dog:{p:.045,vsF:1.3},
 // a dive bomber in its dive is a hard target: its chance of being hit is multiplied by this
 aaDive:1.1,
 // critical hits: a direct hit by a dive bomb or an air torpedo in the middle third of the hull (fuel, magazines) can destroy the ship outright.
 // p = chance per such hit. Carriers: rises to cv as aircraft stand aboard, most of all while they are being rearmed and refuelled
 // (a ready aircraft counts as "ready" of one that is rearming; full = share of the group aboard and rearming at which cv is reached). sink = how much faster she goes down
 crit:{p:.025,cv:.12,ready:.3,full:.8,sink:.45},
 // torpedo dodging: how far away (map metres) a ship's lookouts see a torpedo coming, by AI difficulty. Player ships do not dodge by themselves unless ordered (order {dodge:1}).
 dodge:{easy:70,normal:140,hard:230},
 // fighter cover: r = how far from the carrier the screen goes for enemy aircraft, esc = how far escorts leave their strike, wave = aircraft ready before the AI sends a strike, keep = how near an enemy ship may come before the carrier runs, tie = an enemy fighter this near must be fought first,
 // up = share of the fighters kept home that is in the air at one time (the screen flies in relays, the rest refuel on deck)
 cap:{r:240,esc:70,wave:8,keep:400,tie:55,up:.5},
 // carrier work, seconds
 // opsSp, opsTurn: while aircraft are taking off or landing the carrier keeps a steady course: top speed and turning are multiplied by these (this is when a careless carrier gets caught)
 // gap between launches; after a sortie the plane is ready again after: rearm (back unhurt), repair (back damaged), replace (shot down); trap = time on deck after landing
 deck:{gap:1.8,rearm:40,repair:80,replace:260,trap:2.2,run:16,opsSp:.5,opsTurn:.3},
 // ---------- where the guns stand on the models ----------
 // Read off ships.js by nv_scan() (see naval.js); kept here so the fights can also run without drawing. Real metres, x forward, y up, z to starboard.
 // guns: [mount type, x, y, z, rest angle, arc to either side, barrels, muzzle distance]. aa: [barrels (1 = 20 mm, 2 or 4 = 40 mm), x, y, z, rest angle]
 mounts:{
  battleship:{len:232,beam:32.6,height:44,guns:[["main16",55,9.04,0,0,2.5,3,16.91],["main16",38.5,11.8,0,0,2.5,3,16.91],["main16",-57,8.49,0,3.142,2.5,3,16.91],["dp5",21.5,9.9,10.3,-1.571,1.4,2,6.65],["dp5",10.5,7.9,12.5,-1.571,1.4,2,6.65],["dp5",-17,7.9,12.5,-1.571,1.4,2,6.65],["dp5",-28,9.9,10.3,-1.571,1.4,2,6.65],["dp5",21.5,9.9,-10.3,1.571,1.4,2,6.65],["dp5",10.5,7.9,-12.5,1.571,1.4,2,6.65],["dp5",-17,7.9,-12.5,1.571,1.4,2,6.65],["dp5",-28,9.9,-10.3,1.571,1.4,2,6.65]],
   aa:[[1,21,28.94,2.6,-1.2],[1,21,28.94,-2.6,1.2],[4,32.5,6.66,11,-1.177],[4,1.8,9.47,11.2,-1.57],[4,-42,6.55,10.6,-1.884],[4,-105,7.29,4.4,-2.669],[2,-37.2,12.04,3.6,-2.355],[1,62,8.76,11.63,-1.571],[1,65,8.88,11.17,-1.571],[1,68,9.01,10.69,-1.571],[1,71,9.14,10.17,-1.571],[1,-64,8.02,14.14,-1.571],[1,-67.33,8.06,13.94,-1.571],[1,-70.67,8.09,13.71,-1.571],[1,-74,8.13,13.44,-1.571],[1,84,9.81,7.57,-1.571],[1,86.5,9.96,6.99,-1.571],[1,89,10.11,6.4,-1.571],[1,-84,8.24,12.44,-1.571],[1,-88,8.3,11.95,-1.571],[1,-92,8.35,11.4,-1.571],[1,-1,13.34,5.4,-1.571],[1,-5,13.34,5.4,-1.571],[1,-9,13.34,5.4,-1.571],[1,-13,13.34,5.4,-1.571],[1,23,10.64,6.2,-1.571],[1,26,10.64,6.2,-1.571],[4,32.5,6.66,-11,1.177],[4,1.8,9.47,-11.2,1.57],[4,-42,6.55,-10.6,1.884],[4,-105,7.29,-4.4,2.669],[2,-37.2,12.04,-3.6,2.355],[1,62,8.76,-11.63,1.571],[1,65,8.88,-11.17,1.571],[1,68,9.01,-10.69,1.571],[1,71,9.14,-10.17,1.571],[1,-64,8.02,-14.14,1.571],[1,-67.33,8.06,-13.94,1.571],[1,-70.67,8.09,-13.71,1.571],[1,-74,8.13,-13.44,1.571],[1,84,9.81,-7.57,1.571],[1,86.5,9.96,-6.99,1.571],[1,89,10.11,-6.4,1.571],[1,-84,8.24,-12.44,1.571],[1,-88,8.3,-11.95,1.571],[1,-92,8.35,-11.4,1.571],[1,-1,13.34,-5.4,1.571],[1,-5,13.34,-5.4,1.571],[1,-9,13.34,-5.4,1.571],[1,-13,13.34,-5.4,1.571],[1,23,10.64,-6.2,1.571],[1,26,10.64,-6.2,1.571]]},
  cruiser:{len:186,beam:19.6,height:34,guns:[["main6",58.5,7.88,0,0,2.5,3,10.0],["main6",48.5,9.85,0,0,2.5,3,10.0],["main6",-51.5,9.09,0,3.142,2.5,3,10.0],["main6",-61.5,6.76,0,3.142,2.5,3,10.0],["dp5",20,6.9,7.35,-1.571,1.4,2,6.65],["dp5",-24.5,6.9,7.35,-1.571,1.4,2,6.65],["dp5",20,6.9,-7.35,1.571,1.4,2,6.65],["dp5",-24.5,6.9,-7.35,1.571,1.4,2,6.65]],
   aa:[[1,35.5,13.94,2.6,-0.9],[1,35.5,13.94,-2.6,0.9],[2,41,7.64,2.6,-0.785],[2,-44.6,7.64,2.4,-2.355],[4,-33.5,5.08,7.2,-1.57],[1,31,6.69,7.68,-1.571],[1,33.75,6.75,7.51,-1.571],[1,36.5,6.83,7.32,-1.571],[1,-65.6,6.56,6.66,-1.571],[1,-68.4,6.58,6.39,-1.571],[1,-71.2,6.61,6.08,-1.571],[1,70.5,8.27,3.14,-1.571],[1,74,8.48,2.52,-1.571],[1,6,11.44,2.6,-1.571],[1,1,11.44,2.6,-1.571],[2,41,7.64,-2.6,0.785],[2,-44.6,7.64,-2.4,2.355],[4,-33.5,5.08,-7.2,1.57],[1,31,6.69,-7.68,1.571],[1,33.75,6.75,-7.51,1.571],[1,36.5,6.83,-7.32,1.571],[1,-65.6,6.56,-6.66,1.571],[1,-68.4,6.58,-6.39,1.571],[1,-71.2,6.61,-6.08,1.571],[1,70.5,8.27,-3.14,1.571],[1,74,8.48,-2.52,1.571],[1,6,11.44,-2.6,1.571],[1,1,11.44,-2.6,1.571],[4,-87.7,5.46,0,3.142]]},
  destroyer:{len:114.5,beam:11.9,height:26,guns:[["dd5",38.5,6.97,0,0,2.5,1,6.57],["dd5",30.3,8.32,0,0,2.5,1,6.57],["dd5",-34.2,5.9,0,3.142,2.5,1,6.57],["dd5",-43,3.83,0,3.142,2.5,1,6.57]],
   aa:[[1,16.16,9.34,2.2,-1.4],[1,16.16,9.34,-2.2,1.4],[1,-9.3,6.84,3.5,-1.57],[1,-44.8,4.61,3.44,-1.571],[1,-47,4.63,3.29,-1.571],[1,16.75,6.82,3.94,-1.571],[1,-9.3,6.84,-3.5,1.57],[1,-44.8,4.61,-3.44,1.571],[1,-47,4.63,-3.29,1.571],[1,16.75,6.82,-3.94,1.571],[2,-27.6,5.63,0,3.142]]},
  carrier:{len:246,beam:29.6,height:47,deck:{y:17.6,x0:-120,x1:118,hw:13.6},guns:[["dp5",72,15.7,14.4,-1.571,1.5,2,6.65],["dp5",-84,15.7,15.1,-1.571,1.5,2,6.65],["dp5",72,15.7,-14.4,1.571,1.5,2,6.65],["dp5",-84,15.7,-15.1,1.571,1.5,2,6.65]],
   aa:[[4,48,17.62,12.4,-0.5],[4,1.5,17.62,12.6,-2.6],[1,-55.22,17.55,-14.65,1.57],[1,-49.67,17.55,-14.65,1.57],[1,-44.11,17.55,-14.65,1.57],[1,-38.56,17.55,-14.65,1.57],[1,-33,17.55,-14.65,1.57],[1,-27.44,17.55,-14.65,1.57],[1,-21.89,17.55,-14.65,1.57],[1,-16.33,17.55,-14.65,1.57],[1,-10.78,17.55,-14.65,1.57],[1,12.88,17.55,-14.65,1.57],[1,18.63,17.55,-14.65,1.57],[1,24.38,17.55,-14.65,1.57],[1,30.13,17.55,-14.65,1.57],[1,35.88,17.55,-14.65,1.57],[1,41.63,17.55,-14.65,1.57],[1,47.38,17.55,-14.65,1.57],[1,53.13,17.55,-14.65,1.57],[1,-55.13,17.55,14.65,-1.57],[1,-49.38,17.55,14.65,-1.57],[1,-43.63,17.55,14.65,-1.57],[1,-37.88,17.55,14.65,-1.57],[1,-32.13,17.55,14.65,-1.57],[1,-26.38,17.55,14.65,-1.57],[1,-20.63,17.55,14.65,-1.57],[1,-14.88,17.55,14.65,-1.57],[1,54,17.55,14.65,-1.57],[1,58,17.55,14.65,-1.57],[1,-89,17.55,-14.65,1.57],[1,-83,17.55,-14.65,1.57],[1,-77,17.55,-14.65,1.57],[1,-89,17.55,14.65,-1.57],[1,-83,17.55,14.65,-1.57],[1,-77,17.55,14.65,-1.57],[4,-65,16.12,-14.81,1.57],[4,-1,16.12,-14.81,1.57],[4,62,16.12,-14.81,1.57],[4,-66,16.12,14.81,-1.57],[4,96.5,9.97,4.3,-0.6],[4,-106,8.52,5,-2.4],[4,96.5,9.97,-4.3,0.6],[4,-106,8.52,-5,2.4],[1,40,26.64,11.6,0.6],[1,40,26.64,14,-0.6],[1,68.25,17.55,-14.65,1.57],[1,72.75,17.55,-14.65,1.57],[1,77.25,17.55,-14.65,1.57],[1,81.75,17.55,-14.65,1.57],[1,78.33,17.55,14.65,-1.57],[1,83,17.55,14.65,-1.57],[1,87.67,17.55,14.65,-1.57]]},
  landing:{len:14.6,beam:4.3,height:3.3,deck:{y:0.38,x0:-2.4,x1:6.3,hw:1.5},guns:[],
   aa:[]}}};
// which gun table entry a mount on the model uses, per ship class
// sea: distances and speeds of the sea maps (seasim.js SEA.T has the ships' speeds). Torpedoes and aircraft are quicker by the same measure as the ships.
Object.assign(NV.guns.g16,{rg:500,v:170});Object.assign(NV.guns.g6,{rg:360,v:165});Object.assign(NV.guns.g5,{rg:270,v:165});
NV.ships.battleship.sp=11;NV.ships.cruiser.sp=14;NV.ships.destroyer.sp=17;NV.ships.carrier.sp=12;
Object.assign(NV.pw.torp,{sp:25,run:330});NV.dodge={easy:110,normal:210,hard:330,own:130};// own: a player's ship left to herself
// balance found by fighting it out on the sea maps, equal money on both sides (ev.js). Rule: health and damage for the money rise from destroyer to cruiser to battleship and carrier
{const S=NV.ships,A=NV.armor;S.destroyer.hp=2150;S.cruiser.hp=4450;S.battleship.hp=9200;S.carrier.hp=9000;S.destroyer.gk=2.3;S.battleship.aa=1.6;S.cruiser.aa=1.45;
 // what share of a hit gets through: the battleship shrugs off small shells, the carrier is a thin box full of petrol
 A.g16={bb:1.15,ca:1,dd:.85,cv:1.7,lc:1};A.g6={bb:.6,ca:1,dd:1,cv:1.7,lc:1};A.g5={bb:.5,ca:.62,dd:1,cv:1.5,lc:1};A.torp={bb:.74,ca:1,dd:1,cv:1.8,lc:1};A.bomb={bb:.6,ca:1,dd:1,cv:1.8,lc:1};A.stick={bb:1,ca:1,dd:1,cv:1.8,lc:1};A.guns.cv=.55;
 NV.guns.g16.shp=435;NV.guns.g6.shp=46;NV.acc.g16.small=.18;Object.assign(NV.aaType,{d:2.1,t:1.35,b:2.6});NV.aaDive=1.2;NV.aaK=1.5;A.torp.bb*=.86;A.bomb.bb*=.86;}
for(const k in NV.planes)NV.planes[k].sp*=1.9;
Object.assign(NV.cap,{hold:48,home:1.5,homeR:420,alarm:620,r:330,esc:95,wave:7,keep:620,tie:45});NV.dog.p=.08;
// suicide run of a Japanese aircraft that has been shot down near its target: hp = what it can still take (share of its health), turn = how well it can still steer (a ship may turn away), d damage, load = extra with the bomb or torpedo still aboard
NV.kami={reach:300,hp:.4,turn:.55,d:260,load:260};
// aircraft endurance in seconds of flight, and how far (map metres) that lets them strike
// The real strike radius was about ten times the reach of a battleship's guns. Japanese aircraft flew farther than all others, the British ones less far.
NV.fuel={f:178,d:184,t:172,b:230};NV.reach={f:2600,d:2650,t:2450,b:3400};NV.far={jp:1.15,uk:.9};
// Anti-aircraft fire in three layers. top: full effect up to this height, none above the second number; rg: reach along the slant.
// High: 5 inch guns with fused shells (black bursts), the only ones that reach bombers at height. Middle: 40 mm. Low: 20 mm, last defence against torpedo planes and divers pulling out.
NV.layer={g5:{rg:235,top:[90,120],low:.75},aa40:{rg:135,top:[27,37],low:1},aa20:{rg:78,top:[14,23],low:1.1}};
for(const k in NV.layer)NV.guns[k].air.rg=NV.layer[k].rg;
NV.planes.d.alt=44;NV.planes.b.alt=48;NV.planes.f.alt=22;NV.aaTransit=.55;
// fragments of a flak burst: reach across and in height, damage at the centre to every enemy aircraft there
// level bombers: poor against a ship that moves, deadly to one lying still (still: extra on the chance to hit at rest)
NV.ships.carrier.hp=8400;NV.ships.cruiser.aa=1.28;NV.armor.torp.bb*=.72;NV.deck.rearm=44;NV.deck.repair=90;NV.deck.replace=320;NV.aaK=1.7;
NV.acc.stick.ship=.11;NV.acc.stick.still=2.4;NV.pw.stick.shp=430;NV.armor.torp.cv=1.35;NV.armor.stick.cv=1.2;
// dive bombers get through a battleship's fire more often, and what hits her hurts
NV.aaType.d=1.35;NV.ships.battleship.aa=1.2;NV.armor.bomb.bb*=1.13;
// against a screened ship torpedo planes let go early, outside the ring
NV.ships.destroyer.gk=1.1;// torpedoes are their weapon against big ships, no longer the guns
// torpedo tubes of destroyers and cruisers: n torpedoes in a salvo, rg reach, rl seconds to reload, dm damage against an air torpedo's, sp share of its speed. Fired by themselves over the side at big ships that come close.
// nat: the Japanese torpedo ran faster and much farther than all others
NV.tubes={destroyer:{n:5,rg:330,rl:130,dm:.36,want:{battleship:1.3,carrier:1.4,cruiser:1,transport:1.1,freighter:1,tanker:1,destroyer:.35}},cruiser:{n:3,rg:330,rl:150,dm:.45,want:{battleship:1.3,carrier:1.4,cruiser:.8,transport:1,freighter:.9,tanker:.9,destroyer:.3}},spread:.05,fan:.75,first:30,nat:{jp:{rg:1.3,dm:1.1}}};
// battleships sailing together cover each other: extra anti-aircraft hits for each other battleship near (two count at most)
NV.mutual=.6;
// strafing: chance per burst that hits to set something off (depth charges, fuelled aircraft, ready ammunition), and how often that is the end of a destroyer
NV.strafe={p:.0013,kill:.2};
NV.under=.4;NV.pw.torp.err=.085;
// drop: 500 to 900 m, that is 2.2 to 4 lengths of a battleship (80 map metres are 232 real ones); a torpedo that misses runs on about 2.5 km and may still find another ship
NV.pw.torp.drop=225;NV.pw.torp.run=860;NV.pw.torp.sp=25;NV.torpFar={...NV.pw.torp,drop:330,err:.17};NV.frag={r:28,h:11,d:26};
// aircraft in the air: look seconds ahead, keep this many half spans apart; contact (hit) sends both down
NV.sep={look:1.6,far:1.7,dz:5.5,side:13,up:13,hit:.4,hz:1.3,half:{f:4.6,d:5.4,t:6.2,b:7.6}};NV.deck.trap=1.4;NV.deck.land=3.1;
// where aircraft stand on the flight deck: x of the first row, z of the first column, row step, column step (ship metres)
NV.parkN={b:3,t:4,d:4,f:8}; // how many of each stand on the deck; the others wait in the hangar below, safe from hits on the deck, and fly first
NV.park={b:[-110,0,17,0],t:[-60,-5.5,10.5,11],d:[-38,-5.5,10.5,11],f:[-17,-5,7.6,10]};
NV.gunOf=(cls,key)=>key==="main16"?"g16":key==="main6"?"g6":"g5";
for(const k in NV.guns){const g=NV.guns[k];g.rl=+(g.real*NV.reloadK).toFixed(2);}
if(typeof module!=="undefined"&&module.exports)module.exports=NV;
// ---------- anti-aircraft guns by nation ----------
// rg = useful reach, all on one scale (40 map metres = 1 km): 5 in about 7 km, 40 mm Bofors 3.5 km, 20 mm 1 km, 37 mm guns 3 km, the British pom-pom 2 km, the Japanese 25 mm 1.5 km.
// top = full effect up to this height, none above the second; p = how often it hits against the American gun of its layer; d = damage of a hit
NV.aaN={
 us:{g5:{rg:280,p:1,nm:"5 in"},aa40:{rg:140,p:1,d:90,top:[27,37],nm:"40 mm"},aa20:{rg:40,p:1,d:44,nm:"20 mm"}},
 uk:{g5:{rg:265,p:.88,nm:"4.5 in"},aa40:{rg:80,p:1.05,d:80,top:[20,30],nm:"2 pdr pom-pom"},aa20:{rg:40,p:1,d:44,nm:"20 mm"}},
 de:{g5:{rg:280,p:.88,nm:"10.5 cm"},aa40:{rg:120,p:.65,d:85,top:[25,35],nm:"37 mm"},aa20:{rg:40,p:.9,d:42,nm:"20 mm"}},
 it:{g5:{rg:240,p:.78,nm:"90 mm"},aa40:{rg:120,p:.75,d:85,top:[25,35],nm:"37 mm"},aa20:{rg:40,p:.8,d:42,nm:"20 mm"}},
 su:{g5:{rg:230,p:.75,nm:"100 mm"},aa40:{rg:120,p:.8,d:85,top:[25,35],nm:"37 mm"},aa20:{rg:35,p:.75,d:32,nm:"12.7 mm"}},
 jp:{g5:{rg:260,p:.8,nm:"12.7 cm"},aa40:{rg:60,p:.7,d:55,top:[18,27],nm:"25 mm"},aa20:{rg:60,p:.65,d:52,top:[18,27],nm:"25 mm"}}};
for(const n in NV.aaN)for(const k in NV.aaN[n]){const q=NV.aaN[n][k],g=NV.guns[k].air,L=NV.layer[k];q.top=q.top||L.top;q.low=L.low;q.d=q.d||g.d;q.P=g.p.map(v=>v*q.p*({g5:.85,aa20:1.6}[k]||1));}
NV.aaSee=Math.max(...Object.values(NV.aaN).map(q=>q.g5.rg))+5;
// proximity fuses for the heavy guns (research on the world map): hits so much more often, nothing else changes
NV.vt=2;
// Type 3 shells: Japanese battleships fire their main guns at aircraft when no ship is in reach. A grand sight that does little. rg nearest and farthest, rl seconds between salvos, r and h size of the burst, d damage, p chance for each aircraft in it
NV.bee={rg:[130,430],rl:42,r:30,h:15,d:9,p:.35};
// ---------- light guns against ships close by ----------
// with no aircraft about, the 40 mm and 20 mm fire at the nearest enemy ship they can reach. rg: reach as a share of the reach against aircraft; d damage of a burst that hits; p chance to hit near and far;
// fx: share of the hits that may also put an exposed gun out of action or start a small fire. Thick armour shrugs the rest off
NV.close={aa40:{rg:1,d:6,p:[.5,.2]},aa20:{rg:1.5,d:2.5,p:[.45,.2]},fx:.1};
NV.armor.aa={bb:.04,ca:.25,dd:1,cv:.3,lc:1};
// ---------- how well the enemy fleet is handled, by difficulty ----------
// crew: how fast guns are served and aircraft sent off; never faster than the player's; wave: how much of a full strike its carriers wait for before sending it; err: how far off their choice of target may be. (Its admiral also looks up less often: seafight.js, and torpedoes are seen later: NV.dodge)
NV.skill={easy:{crew:.62,wave:.35,err:1.2},normal:{crew:.82,wave:.7,err:.45},hard:{crew:1,wave:1,err:0}};
function nv_crew(h){const q=NV.skill[h.skill]||NV.skill.normal,k=q.crew;h.mul.rof*=k;h.mul.launch*=k;if(h.mul0){h.mul0.rof*=k;h.mul0.launch*=k;}}
// ---------- air strikes nearer to the real ones (his call, 2 Jan 2027): about one torpedo in five and one dive bomb in four hits a ship under way; a strike cripples, the next one sinks ----------
// lead: how far off a pilot's guess of her speed may be. alone: what fighters do to bombers without an escort of their own (within near). torpGun: light guns against a torpedo in the water, chance to set it off
Object.assign(NV.pw.torp,{lead:1.15,err:.16,shp:1900});NV.torpFar=Object.assign({},NV.torpFar,{lead:1.5,err:.24,shp:1900});NV.acc.bomb.ship=typeof location!=="undefined"&&/[?&]dive=18/.test(location.search)?.28:.36/* about 25 in 100 dive bombs hit; ?dive=18 to compare */;NV.acc.stick.ship=.07;NV.crit.p=.012;Object.assign(NV.dog,{alone:1.8,near:110});NV.torpGun={rg:75,p:.07};
// what every cruiser and destroyer of a screen adds to the anti-aircraft fire of the whole ring (up to four; his yes, 2 Jan 2027). One that is shot to pieces adds nothing: break the escort with guns and torpedoes, then send the aircraft
NV.scrAA=.65;NV.scrTorp=.6;
// dive bombers come in high and dive for 3 to 4 seconds (his yes, 2 Jan 2027). In a landing the camera is low, so there they stay at the old height
// all types share the sky there: dive bombers highest, level bombers a little under them, fighters in the middle, torpedo planes lowest until they go down for the run
for(const[k,sea,land]of[["d",90,44],["b",82,48],["f",66,22],["t",52,13]])Object.defineProperty(NV.planes[k],"alt",{configurable:true,enumerable:true,get:()=>typeof SB!=="undefined"&&SB&&SB.nv?sea:land});Object.defineProperty(NV,"aaDive",{configurable:true,enumerable:true,get:()=>typeof SB!=="undefined"&&SB&&SB.nv?.9:1.2});
