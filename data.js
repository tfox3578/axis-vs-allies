// Axis vs Allies data. Stats follow the original game's published unit lists; Italy is our addition.
// Distances are meters on the map. The original only words speeds and rates ("Slow", "Fast"), so those numbers are ours.
let W=960,H=640;
// The original's recommended sizes were 384 squared for 1v1, 448 for 2v2 and 512 for 3v3 and 4v4: the ground grows far more slowly than the armies
const SIZES={1:[1440,960,2],2:[1620,1140,3],3:[1800,1320,4],4:[1890,1500,5]}; // players per side: map width, height, pairs of cities
const RT={VF:.7,F:1.3,M:3,S:6,VS:10,G:15}, SP={S:7.5,M:10.5,F:13.5,VF:17}, VSP={S:11,M:15,F:19,VF:24}, AR={VS:2,S:3,M:6,L:11};
// weapon: name, damage, type (b bullet, s shell, e explosive, f flame), rate, range, extras
const wp=(n,d,t,r,rg,o={})=>({n,d,t,r:RT[r],rg,...o});
const RKT=/Bazooka|PIAT|Panzerschreck|Panzerfaust/; // shoulder weapons that throw a rocket or a bomb
const NAT={
 us:{n:"United States",s:"Allies",adj:"US",c:"#6f8f4a",perk:"Richest economy: most HQs earn 30. Harder-hitting rifles and the heaviest artillery."},
 uk:{n:"Great Britain",s:"Allies",adj:"British",c:"#b08a4c",perk:"HQs and support buildings cost 10% less. Strong machine guns. Armor HQ earns only 20."},
 su:{n:"Soviet Union",s:"Allies",adj:"Soviet",c:"#b5402f",perk:"Six regiments per Infantry HQ. Tough heavy tanks. Weaker fighters."},
 de:{n:"Germany",s:"Axis",adj:"German",c:"#8b9198",perk:"Best tanks, four regiments per Armor HQ, more ammo and oil. Armor HQ earns only 20."},
 jp:{n:"Japan",s:"Axis",adj:"Japanese",c:"#d8d2c2",perk:"Highest morale and strong fighters. Light tanks only, no heavy tank."},
 it:{n:"Italy",s:"Axis",adj:"Italian",c:"#4f9a63",perk:"Best planes in the game and infantry that moves 15% faster. Weak tanks, Armor HQ earns only 20."}};
// per nation: small arms, then vehicles [name, model, health, defense, damage]
const KIT={
 us:{rifle:12,smg:12,mg:12,hmg:14,at:55,atr:"VS",mor:30,mo:45,mi:45,tow:20,rn:"M1 Garand",sn:"Thompson",mn:"Browning M1919",an:"Bazooka",
  car:["T17E1 Staghound","staghound",250,4,12],ht:["M3A1 halftrack","m3",250,3,14],aa:["M16 MGMC","m16",200,3,30],td:["M18 Hellcat","hellcat",400,7,80],ah:["M3 howitzer","m3how",250,3,50],
  cmd:["M4A2 Sherman","m4a2",400,5,65],light:["M3A1 Stuart","stuart",300,4,50],med:["M4A1 Sherman","m4a1",400,6,65],heavy:["M26 Pershing","pershing",500,8,80],spg:["M40 Long Tom","longtom",300,4,60],
  f:["P-51D Mustang","p51",85],b:["B-17E Flying Fortress","b17",80],t:["C-47 Skytrain","c47"],gun:60},
 uk:{rifle:10,smg:10,mg:15,hmg:14,at:50,atr:"VS",mor:30,mo:45,mi:45,tow:20,rn:"Enfield",sn:"Sten",mn:"Vickers",an:"PIAT",
  car:["Humber Mk1","humber",250,2,12],ht:["M3A1 halftrack","m3",250,3,14],aa:["M16 MGMC","m16",200,3,30],td:["Achilles","achilles",400,7,75],ah:["M3A1 25-pounder","m3how",250,3,40],
  cmd:["Sherman Firefly","firefly",400,5,65],light:["M3A1 Stuart","stuart",300,4,50],med:["M3 Grant","grant",400,6,65],heavy:["Churchill Mk IV","churchill",500,8,80],spg:["M7 Priest","priest",300,4,50],
  f:["Spitfire Mk 22","spitfire",75],b:["Avro Lancaster","lancaster",75],t:["Dakota IV","c47"],gun:50},
 su:{rifle:10,smg:10,mg:12,hmg:12,at:50,atr:"S",mor:30,mo:45,mi:45,tow:18,rn:"Mosin-Nagant",sn:"PPSh-41",mn:"Degtyarev",an:"PTRD",
  car:["Wz.29 Ursus","ursus",250,2,12],ht:["M3A1 halftrack","m3",250,3,12],aa:["M16 MGMC","m16",200,3,30],td:["SU-85","su85",440,8,75],ah:["M3A1 76mm","m3how",200,3,40],
  cmd:["KV-1","kv1",440,5,65],light:["T-70","t70",330,5,50],med:["T-34","t34",440,7,70],heavy:["IS-2","is2",550,9,80],spg:["ISU-152","isu152",330,5,50],
  f:["Yak-3","yak3",65],b:["Petlyakov Pe-2","pe2",70],t:["Lisunov Li-2","c47"],gun:50},
 de:{rifle:10,smg:10,mg:14,hmg:14,at:45,atr:"S",mor:30,mo:45,mi:45,tow:22,rn:"Mauser 98K",sn:"MP-40",mn:"MG 42",an:"Panzerschreck",
  car:["SdKfz 222","sdkfz222",250,2,12],ht:["SdKfz 251","sdkfz251",250,3,14],aa:["SdKfz 250 Flak","sdkfzaa",200,3,30],td:["Jagdpanther","jagdpanther",400,7,90],ah:["SdKfz 251 artillery","sdkfzhow",200,3,40],
  cmd:["Panzer IV","pz4",400,7,75],light:["Panzer II","pz2",300,4,50],med:["Panzer III","pz3",400,7,70],heavy:["Tiger","tiger",500,10,85],spg:["Hummel","hummel",300,4,55],
  f:["Messerschmitt Bf 109","bf109",75],b:["Heinkel He 111","he111",70],t:["Junkers Ju 52","ju52"],gun:55},
 jp:{rifle:10,smg:10,mg:12,hmg:14,at:50,atr:"S",mor:35,mo:52,mi:51,tow:20,rn:"Type 99 rifle",sn:"Type 100",mn:"Type 92",an:"Type 97 AT rifle",
  car:["Type 91 armored car","type91",250,2,12],ht:["Type 1 Ho-Ki","hoki",250,2,14],aa:["Ho-Ki anti-air","hokiaa",200,2,30],td:["Type 1 Ho-Ni","honi",375,6,70],ah:["Ho-Ki artillery","hokihow",200,2,40],
  cmd:["Type 97 Chi-Ha","chiha",375,5,55],light:["Type 95 Kyu-Go","kyugo",275,4,40],med:["Type 2 Ke-To","keto",375,5,55],heavy:null,spg:["Type 4 howitzer","horo",300,4,50],
  f:["A6M Zero","zero",85],b:["Mitsubishi G4M","g4m",75],t:["Showa L2D","c47"],gun:50},
 it:{rifle:10,smg:10,mg:12,hmg:14,at:45,atr:"S",mor:30,mo:48,mi:47,tow:20,rn:"Carcano",sn:"Beretta 38",mn:"Breda 30",an:"Panzerfaust",
  car:["AB 41","ab41",250,2,12],ht:["Fiat 665 carrier","fiat665",250,3,14],aa:["Breda 20mm truck","itaa",200,3,30],td:["Semovente 90/53","sem90",375,6,75],ah:["Semovente 75/18 artillery","sem75",200,3,40],
  cmd:["M15/42","m15",375,5,55],light:["L6/40","l6",275,4,40],med:["M14/41","m14",375,5,55],heavy:["P26/40","p40",450,7,75],spg:["Semovente 105/25","sem105",300,4,50],
  f:["Macchi C.205","c205",90],b:["Savoia-Marchetti SM.79","sm79",85],t:["SM.82","sm82"],gun:50}};

const UN={},RG={}; // UN[nation][unit], RG[nation][regiment]
for(const n in KIT){const K=KIT[n],u=UN[n]={},J=n==="jp";
 const gren=d=>wp("Grenade",d,"e","G",22,{a:AR.S}), rifle=wp(K.rn,K.rifle,"b","M",36), smg=wp(K.sn,K.smg,"b","F",28), mg=wp(K.mn,K.mg,"b","F",40);
 const atw=wp(K.an,K.at,"s",K.atr,44,{para:1}), mort=wp("81mm Mortar",K.mor,"e","VS",68,{a:AR.M,mor:.75,bom:1,min:26});
 const inf=(nm,mdl,hp,sp,df,w,o={})=>({n:nm,mdl,hp,sp:SP[sp],df,c:"inf",w,...o});
 const veh=(r,sp,c,w)=>({n:r[0],mdl:r[1],hp:r[2],sp:VSP[sp],df:r[3],c,w});
 Object.assign(u,{off:inf("Officer","off",200,"M",1,[smg,gren(20)]),rif:inf("Rifleman","rif",200,"S",1,[rifle,gren(20)]),mg:inf("Machine gunner","mg",150,"S",1,[mg]),
  at:inf("Anti-tank gunner","at",150,"S",1,[atw]),mor:inf("Mortar team","mor",150,"S",1,[mort]),eng:inf("Engineer","eng",200,"M",1,[wp(K.rn,10,"b","M",36)]),
  aoff:inf("Airborne officer","aoff",250,"M",2,[wp(K.sn,12,"b","F",28),gren(25)]),abn:inf("Paratrooper","abn",200,"S",2,[wp(K.sn,12,"b","F",28),gren(25)]),
  amor:inf("Airborne mortar","mor",n==="uk"?150:200,"S",2,[mort]),amg:inf("Airborne machine gunner","mg",n==="uk"?150:200,"S",2,[wp(K.mn,n==="uk"?15:n==="de"?14:12,"b","F",40)])});
 const sh=(r,rg=48,o={})=>wp("Main gun",r[4],"s","S",rg,{a:AR.S,...o});
 u.car=veh(K.car,"VF","veh",[wp("Autocannon",K.car[4],"b","F",40)]);u.ht=veh(K.ht,"VF","veh",[wp(K.mn,K.ht[4],"b","F",40)]);u.ht.mech=1;u.lor={...u.ht,n:({us:"GMC gun truck",uk:"Bedford gun truck",su:"ZiS-5 gun truck",de:"Opel Blitz gun truck",jp:"Type 94 gun truck",it:"SPA gun truck"})[n],mdl:"lorry"};
 u.aa=veh(K.aa,"VF","veh",[wp("Anti-air guns",30,"b","F",64,{air:1})]);u.td=veh(K.td,"M","tank",[sh(K.td,54,{para:1,a:0})]);
 u.ah=veh(K.ah,"VF","veh",[wp("Field gun",K.ah[4],"e","VS",105,{a:AR.M,mor:.75,bom:1,min:34})]);
 u.cmd=veh(K.cmd,"M","tank",[sh(K.cmd)]);u.light=veh(K.light,"M","tank",[sh(K.light)]);u.med=veh(K.med,"M","tank",[sh(K.med)]);if(K.heavy)u.heavy=veh(K.heavy,"M","tank",[sh(K.heavy,54)]);
 u.spg=veh(K.spg,"M","tank",[wp("Howitzer",K.spg[4],"e","VS",118,{a:AR.L,mor:1,bom:1,min:34})]);
 u.truck={n:"Truck",mdl:"truck",hp:500,sp:VSP.M,df:2,c:"veh",w:[]};
 // regiments: hq, price, ammo, oil, morale, speed, members, extras
 const r=RG[n]={},R=(k,nm,hq,p,am,oi,mo,sp,m,o={})=>r[k]={n:nm,hq,p,am,oi,mo,sp:(m.some(([k])=>u[k].c==="inf")?SP:VSP)[sp],m,...o};
 const mg2=n==="de";
 R("recon","Recon Infantry","inf",25,5,0,J?48:43,"M",[["off",1],["rif",4]],{sym:"rec",vis:88});
 R("inf","Infantry","inf",50,10,0,K.mo,"S",[["off",1],["rif",6],["mg",2]],{sym:"inf"});
 R("mort","Mortar Infantry","inf",65,15,0,n==="us"?43:K.mi,"S",n==="us"?[["off",1],["rif",6],["mor",2]]:[["off",1],["rif",mg2?4:5],["mg",mg2?2:1],["mor",2]],{sym:"mor",req:"artb",bom:62});
 R("at","Anti-Tank Infantry","inf",70,15,0,K.mi,"S",[["off",1],["rif",mg2||n==="us"?4:5],["mg",mg2||n==="us"?2:1],["at",2]],{sym:"at",req:"motor"});
 R("eng","Engineers","inf",75,5,5,J?42:35,"M",[["off",1],["eng",6]],{sym:"eng",req:"engb"});
 R("abn","Airborne Infantry","abn",75,10,0,J?54:45,"S",[["aoff",1],["abn",8]],{sym:"abn",air:1});
 R("habn","Heavy Airborne","abn",100,15,0,J?54:45,"S",[["aoff",1],["abn",5],["amor",1],["amg",2]],{sym:"abn",air:1,req:"artb"});
 R("ht","Halftracks","mech",100,0,15,70,"VF",[["car",1],["ht",4]],{sym:"mec"});
 R("mech","Mechanized Infantry","mech",125,10,10,J?91:87,"S",[["car",1],["rif",mg2?3:4],["mg",mg2?2:1],["light",1],["lor",J?4:2]],{sym:"mec"});
 R("aah","Anti-Air Halftracks","mech",125,5,15,54,"VF",[["car",1],["aa",4]],{sym:"aa",req:"engb"});
 R("ath","Anti-Tank Halftracks","mech",150,10,15,90,"M",[["car",1],["ht",4],["td",2]],{sym:"at",req:"motor"});
 R("arh","Artillery Halftracks","mech",150,10,15,98,"VF",[["car",1],["ht",4],["ah",2]],{sym:"art",req:"artb",bom:98});
 R("lt","Light Tanks","arm",150,15,10,J?100:n==="it"?88:80,"M",[["cmd",1],["light",J||n==="it"?4:3]],{sym:"arm"});
 R("mt","Medium Tanks","arm",200,20,15,J?100:n==="it"?88:80,"M",[["cmd",1],["med",J||n==="it"?4:3]],{sym:"arm",req:"motor"});
 R("aat","Anti-Air Tanks","arm",225,20,15,100,"M",[["cmd",1],["light",3],["aa",2]],{sym:"aa",req:"engb"});
 R("art","Artillery Tanks","arm",250,25,15,100,"M",[["cmd",1],[J?"med":"light",3],["spg",2]],{sym:"art",req:"artb",bom:100});
 if(!J)R("hvy","Heavy Tanks","arm",250,20,20,80,"M",[["cmd",1],["heavy",3]],{sym:"arm",req:"motor",tech:"heavy"});
 // nation-only regiments
 if(n==="us"){u.aslt=inf("Assault infantry","aslt",225,"S",1,[rifle,gren(20),wp("M7 Rifle Grenade",30,"e","VS",34,{a:AR.S,bnk:1.6})]);u.mar=inf("Marine","mar",225,"S",1,[rifle,gren(20),wp("Bayonet",15,"b","F",5)]);u.flm=inf("Flamethrower","flm",150,"S",1,[wp("Flamethrower",40,"f","S",20,{a:AR.M,mor:1})]);
  R("aslt","Assault Infantry","inf",60,15,0,45,"S",[["off",1],["aslt",6],["mg",2]],{sym:"inf",tech:"m7",u:1});R("mar","Marines","inf",50,15,0,52,"S",[["off",1],["mar",8]],{sym:"inf",tech:"marines",u:1});R("flmi","Flamethrower Infantry","inf",75,10,5,45,"S",[["off",1],["rif",4],["mg",2],["flm",2]],{sym:"flm",tech:"flamei",u:1});}
 if(n==="uk"){u.sas=inf("SAS commando","sas",250,"M",2,[wp("Sten Mk2(S)",14,"b","F",28),gren(25)]);u.sasn=inf("SAS sniper","sasn",200,"M",2,[wp("Enfield No.4(T)",10,"b","VS",56,{inf:250})]);
  u.croc={n:"Flame Sherman",mdl:"croc",hp:400,sp:VSP.M,df:7,c:"tank",w:[wp("Flamethrower",30,"f","M",26,{a:AR.S,mor:.5})]};
  R("aai","Anti-Air Infantry","inf",60,10,5,55,"S",[["off",1],["rif",5],["mg",1],["aa",2]],{sym:"aa",u:1});R("hinf","Heavy Infantry","inf",80,15,0,45,"S",[["off",1],["rif",3],["at",1],["mor",1],["mg",3]],{sym:"inf",req:"artb",u:1});
  R("sas","SAS Commandos","abn",100,15,0,45,"M",[["sas",7],["sasn",2]],{sym:"abn",air:1,tech:"sas",u:1});R("flmt","Flame Tanks","arm",225,20,15,120,"M",[["cmd",1],["croc",3],["light",2]],{sym:"flm",tech:"flamet",u:1});}
 if(n==="su"){u.con=inf("Conscript","con",150,"M",0,[wp(K.rn,8,"b","M",36),wp("Molotov",10,"f","VS",20,{a:AR.S})]);u.snp=inf("Sniper","snp",150,"S",1,[wp("Mosin M91/30",10,"b","VS",56,{inf:250})]);
  u.rkt={n:"Katyusha",mdl:"katyusha",hp:225,sp:VSP.M,df:2,c:"veh",w:[wp("132mm rockets",20,"e","VS",112,{a:AR.M,mor:.25,bom:1,salvo:5,min:34})]};
  R("cons","Conscripts","inf",35,5,0,45,"S",[["off",1],["con",8]],{sym:"inf",u:1});R("snp","Snipers","inf",75,10,0,45,"S",[["off",1],["rif",6],["snp",2]],{sym:"inf",tech:"sniper",u:1});
  R("rkt","Rocket Trucks","mech",125,15,10,87,"S",[["car",1],["rif",4],["mg",1],["light",1],["rkt",2]],{sym:"rkt",bom:104,tech:"rocket",u:1});R("arkt","Armored Rocket Trucks","arm",225,20,15,108,"M",[["cmd",1],["light",3],["rkt",2]],{sym:"rkt",bom:97,tech:"rocket",u:1});}
 if(n==="de"){u.gol={n:"Goliath",mdl:"goliath",hp:100,sp:VSP.M,df:5,c:"veh",w:[wp("Remote charge",250,"s","VS",7,{a:AR.M,bld:500,once:1})]};u.kt={n:"King Tiger",mdl:"kingtiger",hp:600,sp:VSP.S,df:10,c:"tank",w:[wp("88mm L/71",90,"s","S",58,{a:AR.S})]};
  R("goli","Goliath Infantry","inf",75,15,5,45,"S",[["off",1],["rif",4],["mg",2],["gol",2]],{sym:"eng",tech:"goliath",u:1});R("mtk","Mechanized Tanks","mech",125,10,10,87,"S",[["cmd",1],["light",3],["ht",2]],{sym:"arm",u:1});
  R("kt","King Tigers","arm",300,20,25,80,"S",[["cmd",1],["kt",3]],{sym:"arm",req:"motor",tech:"kingt",u:1});}
 if(n==="jp"){const ch=wp("Explosive charge",200,"s","VS",9,{a:AR.S});u.ban=inf("Banzai","ban",175,"M",1,[wp(K.rn,10,"b","M",36),ch],{rush:1});u.aban=inf("Airborne Banzai","aban",200,"M",1,[wp(K.sn,10,"b","M",28),ch],{rush:1});u.csn=inf("Commando sniper","snp",150,"S",1,[wp("Arisaka Type 38",10,"b","VS",56,{inf:250}),gren(20)]);
  u.teke={n:"Type 97 Te-Ke",mdl:"teke",hp:250,sp:VSP.F,df:3,c:"tank",w:[wp("37mm gun",40,"e","S",44,{a:AR.S})]};
  R("cmdo","Commandos","inf",35,5,0,56,"S",[["off",1],["rif",3],["mg",1],["csn",1]],{sym:"inf",tech:"sniper",u:1});R("banz","Banzai Infantry","inf",75,15,0,54,"S",[["off",1],["rif",4],["ban",4]],{sym:"inf",tech:"banzai",u:1,cl:1});
  R("abz","Airborne Banzai","abn",100,15,0,54,"S",[["aoff",1],["abn",6],["aban",4]],{sym:"abn",air:1,tech:"banzai",u:1,cl:1});R("tket","Tankettes","mech arm",125,10,10,100,"M",[["cmd",1],["teke",4]],{sym:"arm",tech:"tankette",u:1});}
 if(n==="it"){u.alp=inf("Alpini","alp",200,"S",1,[rifle,gren(20)],{rough:1});u.alg=inf("Pack gun and gunner","pgun",175,"S",1,[wp("75mm pack howitzer",32,"s","S",52,{a:AR.M,mor:.4,inf:14})],{rough:1});
  u.sem={n:"Semovente 75/18",mdl:"sem75",hp:375,sp:VSP.M,df:6,c:"tank",w:[wp("75mm howitzer",60,"s","S",52,{a:AR.M})]};
  R("alp","Alpini","inf",75,15,0,52,"S",[["off",1],["alp",4],["mg",2],["alg",2]],{sym:"mtn",tech:"packgun",u:1});R("semo","Semoventi","mech",150,10,15,90,"M",[["car",1],["sem",3]],{sym:"arm",tech:"semov",u:1});
  for(const k in r)if(["inf","abn"].includes(r[k].hq))r[k].sp*=1.15;}
}

// buildings: price, health, defense, radius, supply zone, minutes income, time to make the truck, time to unpack
const BL={
 corps:{n:"Corps HQ",hp:3500,df:5,r:14,z:104,pr:[25,20,10],un:40,mk:0,p:0,hq:1},
 inf:{n:"Infantry Division HQ",hp:2000,df:5,r:12,z:72,pr:[25,10,5],un:8,mk:8,p:250,sl:5,hq:1},
 abn:{n:"Airborne Division HQ",hp:2000,df:5,r:12,z:72,pr:[25,10,0],un:20,mk:9,p:250,sl:3,hq:1},
 mech:{n:"Mechanized Division HQ",hp:2000,df:5,r:12,z:72,pr:[25,10,10],un:20,mk:11,p:300,sl:4,hq:1,req:["inf"]},
 arm:{n:"Armor Division HQ",hp:2000,df:5,r:12.5,z:72,pr:[25,10,15],un:20,mk:14,p:350,sl:3,hq:1,req:["mech"]},
 supply:{n:"Supply Depot",hp:750,df:5,r:7.5,z:80,pr:[0,0,0],un:10,mk:4,p:25,free:1},
 ammo:{n:"Ammo Depot",hp:750,df:5,r:7.5,z:44,pr:[0,25,0],un:20,mk:6,p:75},
 oil:{n:"Oil Depot",hp:750,df:5,r:7.5,z:44,pr:[0,0,25],un:20,mk:6,p:100},
 artb:{n:"Artillery Brigade",hp:750,df:5,r:12,z:0,pr:[0,20,0],un:20,mk:7,p:150},
 motor:{n:"Motor Pool",hp:750,df:5,r:9,z:0,pr:[0,0,20],un:20,mk:7,p:125},
 engb:{n:"Engineer Brigade",hp:750,df:5,r:12,z:0,pr:[0,10,10],un:20,mk:6,p:100},
 air:{n:"Airfield",hp:1000,df:5,r:22,z:0,pr:[0,-15,-15],un:20,mk:12,p:400,req:["engb","motor","artb"],max:2},
 bunker:{n:"Bunker",hp:1250,df:10,r:4,z:0,pr:[0,-3,0],p:25,def:1},
 aabat:{n:"Anti-Aircraft Battery",hp:1000,df:5,r:4,z:0,pr:[0,-5,0],p:30,def:1},
 gunbat:{n:"Artillery Battery",hp:1000,df:5,r:4.5,z:0,pr:[0,-7,0],p:40,def:1}};
const BORD=["inf","abn","mech","arm","supply","ammo","oil","artb","motor","engb","air"],BLIMIT=20,CITYZ=126,CITYR=44,CITYPAY=10,VIS=60,DIG=30,ULIMIT=20;
// vs: how much larger than its model a building stands, so it matches the men and vehicles; supply zones grow with the map
for(const k in BL){const b=BL[k];b.vs=b.def?1.05:k==="air"?.8:.74;b.r*=b.def?1:k==="air"?.85:.88;b.z*=1.5;}
BL.supply.pr=[0,5,5]; // unpacked depots produce; the truck does not
const PRO={us:{corps:[30,20,10],inf:[30,10,5],mech:[30,10,10],arm:[30,10,15]},uk:{arm:[20,10,15]},su:{arm:[30,10,15]},it:{arm:[20,10,15]},
 de:{corps:[25,25,15],arm:[20,10,15],ammo:[0,30,0],oil:[0,0,30],artb:[0,25,0],motor:[0,0,25],engb:[0,15,15]},jp:{motor:[0,0,25]}};
const bldPrice=(n,k)=>{const p=BL[k].p;return n==="uk"&&!BL[k].def?(k==="supply"?22:k==="motor"?115:k==="ammo"?70:Math.round(p*.9)):p;};
const bldSlots=(n,k)=>k==="inf"&&n==="su"?6:k==="arm"&&n==="de"?4:BL[k].sl||0;
const bldProd=(n,k)=>PRO[n]?.[k]||BL[k].pr;
const bldGun=(n,k)=>BL[k].ld?ld_gun(n,k)/* landing */:k==="bunker"?wp("Machine gun",n==="de"?22:20,"b","F",46):k==="aabat"?wp("Flak gun",40,"b","F",84,{air:1}):k==="gunbat"?wp("Field gun",KIT[n].gun,"e","VS",122,{a:AR.L,mor:1.25,bom:1,min:34}):BL[k].hq?wp("Tower machine gun",KIT[n].tow,"b","F",44):null;

// technologies: name, price, building, effect text. Effects are applied by key in sim.js
const TC={
 advinf:["Advanced Infantry Training",75,"corps","Infantry morale up"],advarm:["Advanced Armored Training",75,"corps","Vehicle morale up"],superch:["Aircraft Superchargers",150,"air","Planes fly 25% faster"],airsup:["Air Superiority",75,"air","Fighters: +10 damage, +5 defense"],
 ammoprod:["Ammunition Production",150,"engb","+5 ammo from this building"],oilprod:["Oil Production",150,"engb","+5 oil from this building"],banzai:["Banzai Infantry",100,"artb","Unlocks both Banzai regiments"],conscr:["Conscription",100,"corps","Infantry HQ regiments cost 20% less"],
 constr:["Construction Battalions",75,"engb","Engineers work 60% faster"],diesel:["Diesel Engines",100,"motor","Tanks move 15% faster"],entr:["Entrenchment",75,"engb","Regiments dig in 25% faster"],flamet:["Flame Tanks",150,"motor","Unlocks Flame Tanks"],
 flamei:["Flamethrower Infantry",100,"motor","Unlocks Flamethrower Infantry"],forage:["Foraging",75,"corps","Regiments heal 15% faster"],garand:["Garand Rifle",75,"corps","Rifles fire 20% faster"],goliath:["Goliath Remote Bombs",100,"motor","Unlocks Goliath Infantry"],
 gyro:["Gyrostabilized Tank Guns",150,"artb","Tanks: +10 damage"],heavy:["Heavy Tanks",100,"motor","Unlocks Heavy Tanks"],kingt:["King Tiger Tank",150,"motor","Unlocks King Tigers","heavy"],atw:["Improved AT Weapons",75,"motor","Anti-tank infantry: +10 damage"],
 firectl:["Improved Fire Control",125,"artb","Artillery fires 20% faster"],fort:["Improved Fortifications",75,"engb","Defenses resist 25% more"],logis:["Improved Logistics",50,"corps","Longer sight and larger supply zones"],mguns:["Improved Machine Guns",100,"corps","Machine guns: +4 damage, HQs and bunkers too"],
 mortars:["Improved Mortars",100,"artb","Mortars: +5 damage, fire 20% faster"],irecon:["Improved Reconnaissance",50,"air","Planes see farther"],payload:["Increased Payload",125,"air","Bombs: +15 damage"],longr:["Long Range Artillery",75,"artb","Artillery reaches 15% farther"],m7:["M7 Rifle Grenades",100,"artb","Unlocks Assault Infantry"],
 marks:["Marksmanship Training",75,"corps","Infantry: +2 damage"],reliab:["Mechanical Reliability",100,"motor","Vehicles: +10% health, trucks too"],mechprod:["Mechanized Production",100,"motor","Mechanized regiments cost 15% less"],surplus:["Military Surplus",150,"corps","+5 money"],napalm:["Napalm",150,"air","Bombs: +15 fire damage"],
 panzerf:["Panzerfausts",100,"motor","Anti-tank infantry: +15 damage"],plenty:["Plentiful Ammunition",100,"artb","Regiments heal 10% faster"],prox:["Proximity Fuses",100,"engb","Anti-air: +10 damage"],rocket:["Rocket Truck",125,"artb","Unlocks both rocket truck regiments"],sas:["SAS Commandos",100,"corps","Unlocks SAS Commandos"],
 schurz:["Schurzen",150,"motor","Tanks resist 15% of shell damage"],seal:["Self-Sealing Fuel Tanks",100,"air","Planes: +20 defense"],sniper:["Sniper Rifles",100,"corps","Unlocks sniper regiments"],special:["Special Forces",100,"corps","Infantry: +1 damage, +1 defense, +10% health"],tankette:["Tankette",100,"motor","Unlocks Tankettes"],tankprod:["Tank Production",150,"artb","Armor HQ regiments cost 10% less"],
 marines:["Marine Corps",100,"inf","Unlocks Marines"],sahar:["Sahariana",75,"inf","Recon: 25% faster, 50% more damage"],packgun:["Mountain Pack Guns",100,"inf","Unlocks Alpini"],folg:["Folgore Training",100,"abn","Airborne digs in twice as fast and holds morale"],semov:["Semovente",125,"mech","Unlocks Semoventi"],g9053:["90/53 Guns",75,"engb","Anti-tank vehicles: +10 damage"],serie5:["Serie 5 Fighters",75,"air","Fighters: +10 damage"]};
const NT={us:"marines logis mguns advinf special garand firectl longr m7 gyro oilprod ammoprod prox constr flamei reliab mechprod atw heavy seal payload superch napalm",
 su:"advinf conscr sniper marks surplus rocket longr gyro tankprod ammoprod fort entr constr diesel reliab atw heavy seal irecon superch",
 de:"advinf advarm logis mguns marks gyro firectl mortars tankprod ammoprod oilprod prox constr goliath diesel panzerf schurz heavy kingt seal airsup irecon superch",
 jp:"forage logis sniper surplus special banzai longr mortars plenty oilprod fort entr constr tankette diesel atw mechprod airsup superch irecon seal",
 uk:"logis forage special surplus mguns sas firectl longr plenty mortars prox entr constr fort diesel reliab heavy flamet mechprod seal payload airsup",
 it:"special surplus sahar packgun folg semov firectl longr mortars entr fort constr g9053 diesel mechprod heavy superch seal irecon serie5"};
for(const n in NT)NT[n]=NT[n].split(" ");

// special operations: name, points, icon, needs a target, radius, text
const OP={
 atom:["Atomic Bomb",2000,"bomb",1,46,"Huge blast, then 10 seconds of radiation. One of your units must see the spot"],carpet:["Carpet Bombing",1800,"plane",1,28,"Nine bombers flatten the target circle. Kills infantry, light vehicles and small buildings, takes 80% off tanks and guns. A division HQ takes two, a Corps HQ three. One of your units must see the spot"],massed:["Shore Bombardment",1800,"ship",1,28,"Twelve naval salvos land in the target circle. Kills infantry, light vehicles and small buildings, takes 80% off tanks and guns. A division HQ takes two, a Corps HQ three. One of your units must see the spot"],vweap:["V Weapons",1800,"rocket",1,25,"A V-2 rocket comes down on the spot. Double damage to buildings. One of your units must see the spot"],kami:["Kamikaze",1600,"plane",1,25,"Suicide attack, devastating to buildings. One of your units must see the spot"],
 blitz:["Blitzkrieg",1000,"tank",1,28,"Armor hits far harder (+50 damage), drives faster and won't rout for 2 minutes"],mechadv:["Mechanized Advance",1000,"tank",1,28,"Halftracks and armored cars hit harder, drive faster and won't rout for 2 minutes"],bcharge:["Banzai Charge",1000,"flag",1,28,"Infantry fires 50% faster and gains 50% health for 1 minute"],zeal:["Communist Zeal",1000,"flag",1,28,"Infantry: +3 damage, 40% more health, faster, won't rout for 2 minutes"],savoia:["Avanti Savoia",1000,"flag",1,28,"Infantry and airborne: +3 damage, faster, won't rout for 2 minutes"],
 spirit:["Fighting Spirit",300,"flag",1,28,"1 minute of +2 defense, more speed, more morale and no routing"],purge:["Communist Purge",200,"skull",1,28,"Infantry: +5 damage and more morale for 30 seconds, but it kills their officers"],march:["Forced March",200,"arrow",1,28,"50% faster for 30 seconds, but units slowly lose health"],
 propa:["Propaganda War",800,"horn",1,28,"20 seconds: enemies lose morale, defense and speed"],demor:["Demoralization",800,"horn",1,28,"20 seconds: enemies lose morale and fire 30% slower"],smoke:["Smoke Barrage",600,"cloud",1,28,"Enemies move and fire at half speed for 30 seconds"],
 bsab:["British Sabotage",800,"agent",1,8,"A saboteur parachutes in and blows up buildings, but not a Corps HQ. Buildings don't see him, units can shoot him"],rsab:["Russian Sabotage",800,"agent",1,8,"A saboteur parachutes in and blows up buildings, but not a Corps HQ. Buildings don't see him, units can shoot him"],isab:["Industrial Sabotage",500,"bomb",1,14,"Blows up one enemy depot. One of your units must see the spot"],
 agent:["Secret Agent",200,"eye",1,60,"A spy clears the fog around him for 100 seconds"],code:["Code Breaker",200,"eye",1,90,"Clears the fog from a spot for 15 seconds"],radar:["Radar Scan",400,"eye",0,0,"Shows every enemy on the small map for 10 seconds"],espi:["Espionage",400,"eye",1,26,"Click an enemy Corps HQ. Shows that enemy's money, income and army for a minute and steals 50"],
 mask:["Maskirovka",500,"tank",1,14,"A decoy that looks like a medium tank regiment"],hohle:["Panzer Hohle",500,"tank",1,14,"A decoy that looks like a medium tank regiment"],
 sdrop:["Supply Drop",400,"crate",1,60,"A transport plane parachutes crates that make a temporary supply zone"],aid:["Economic Aid",500,"crate",1,10,"A transport plane parachutes crates worth +15 ammo and +15 oil until destroyed"],lend:["Lend Lease",400,"money",0,0,"100 money at once"],
 ires:["Infantry Resupply",200,"cross",1,28,"Infantry heals fast for 30 seconds, anywhere"],mres:["Mechanized Resupply",300,"cross",1,28,"Halftracks heal fast for 30 seconds, anywhere"],ares:["Armored Resupply",300,"cross",1,28,"Tanks heal fast for 30 seconds, anywhere"],
 line:["Assembly Line",300,"crate",1,10,"A transport plane parachutes parts that give your vehicles 15% more health while they last, up to 5 minutes"],gear:["Military Gear Up",300,"crate",1,10,"A transport plane parachutes supplies that give your infantry 20% more health while they last, up to 5 minutes"],rapid:["Rapid Deployment",300,"money",1,10,"A transport plane parachutes equipment that makes every regiment 10% cheaper while it lasts, up to 5 minutes"],
 guard:["Double The Guard",400,"shield",1,28,"Building guns do +15 damage for 3 minutes"],sandb:["Sandbagging",300,"shield",1,28,"Buildings take 40% less damage for 3 minutes"],
 reorg:["Corps Reorganization",1000,"star",0,0,"Sends a new Corps HQ truck, only after yours is destroyed"]};
const GN={us:[["Henry Arnold","carpet propa agent"],["Dwight Eisenhower","mechadv lend mres"],["Chester Nimitz","atom aid line"],["George Patton","mechadv sdrop spirit"]],
 uk:[["Bernard Montgomery","carpet spirit code"],["Louis Mountbatten","bsab smoke radar"],["Archibald Wavell","carpet sandb agent"],["Orde Wingate","bsab aid ires"]],
 su:[["Vasily Chuikov","carpet mask line"],["Ivan Konev","zeal smoke gear"],["Konstantin Rokossovsky","zeal guard rapid"],["Georgy Zhukov","rsab sdrop purge"]],
 de:[["Albert Kesselring","blitz sdrop gear"],["Erich von Manstein","vweap propa espi"],["Erwin Rommel","blitz hohle march"],["Gerd von Rundstedt","vweap demor ares"]],
 jp:[["Tadamichi Kuribayashi","bcharge espi mres"],["Gunichi Mikawa","bcharge lend rapid"],["Chuichi Nagumo","kami isab code"],["Isoroku Yamamoto","kami demor radar"]],
 it:[["Giovanni Messe","savoia smoke spirit"],["Amedeo, Duke of Aosta","savoia guard sandb"],["Italo Balbo","massed sdrop rapid"],["Ettore Bastico","massed aid code"]]};
for(const n in GN)GN[n]=GN[n].map(([a,b])=>({n:a,ops:[...b.split(" "),"reorg"]}));
const DIFF={easy:["Recruit","Slow to act and careless"],normal:["Regular","A fair opponent that makes mistakes"],hard:["Hard","Quick, and plays the best strategies it knows"]}; // difficulty is only how well and how fast the enemy plays: never cheaper, richer or tougher
if(typeof module!=="undefined")module.exports={};
