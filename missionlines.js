"use strict";
// ---------- What is said over the radio in the missions ----------
// Who speaks: name on the card, nation and number of the portrait. The voices are generic ones made for this game, nobody's real voice; they are recorded by blender/radio.py into voices/m_<mission>.js
const MSPK={
 hq8:{from:"Eighth Army HQ",nat:"uk",gen:0},monty:{from:"Bernard Montgomery",nat:"uk",gen:0},rommel:{from:"German radio",nat:"de",gen:2},
 folg:{from:"Italian radio",nat:"it",gen:0},japan:{from:"Japanese radio",nat:"jp",gen:0},abn:{from:"101st Airborne",nat:"us",gen:1},look:{from:"Lookouts",nat:"us",gen:1},patton:{from:"Third Army",nat:"us",gen:3},air:{from:"Troop Carrier Command",nat:"us",gen:0},rund:{from:"German radio",nat:"de",gen:3},
 shaef:{from:"Supreme Headquarters",nat:"us",gen:1},navy:{from:"Naval Task Force O",nat:"us",gen:2},ranger:{from:"2nd Rangers",nat:"us",gen:3}};
const MLINES={
 alamein:{
  i1:["hq8","Eighth Army, this is headquarters. Twenty-third of October, twenty-one forty hours. All units, stand by for orders."],
  i2:["monty","Our objective is Rommel's headquarters, behind the enemy line. Destroy it, and the battle is won."],
  i3:["hq8","Between us and him lie half a million mines. Engineers will clear the way. Keep your tanks behind them."],
  i4:["hq8","If you can, take both oil towns as well. His tanks are running dry."],
  i5:["rommel","Attention! The British guns are firing along the whole front. All panzer regiments, make ready."],
  i7:["folg","Folgore Division to headquarters. We hold the south. Here, nobody will pass."],
  i6:["monty","There will be no withdrawal, and no surrender. Good hunting, gentlemen."],
  e1:["hq8","The barrage has lifted. Clear a lane through the mines before the tanks go in."],
  e2:["hq8","The Ninth Australian Division has come up along the coast road. Their regiments are yours to command."],
  e3:["rommel","The enemy has broken into our line. The panzer divisions will throw him out again."]},
 bulge:{
  i1:["abn","Hello, any station. This is the One Hundred First Airborne at Bastogne. The Germans have cut the last road. We are surrounded."],
  i2:["abn","Objective one. Hold Bastogne for twenty minutes. Whoever has this town has every road to the west."],
  i3:["abn","Objective two. Keep all four villages for the first ten minutes. They are our early warning."],
  i4:["rund","Attention, all units. Bastogne must fall before the fog lifts. We will attack from every side."],
  i5:["patton","This is Third Army. We are turning north, and we are coming hard. You just hold on."],
  i6:["abn","You heard the man. Dig in, boys. They've got us surrounded, the poor devils."],
  e1:["look","German infantry and light tanks on the Bourcy road."],
  e2:["look","The next attack is coming in at Wardin, from the southeast."],
  e3:["rund","The fortune of war is changing. There is only one way to save your troops: the honorable surrender of the town."],
  e4:["abn","To the German commander. Nuts!"],
  e5:["look","They are behind us now! Tanks and infantry from the west, toward Champs."],
  e6:["air","The sky is clear! The transports are coming in with ammunition, fuel and money."],
  e7:["look","Another column from the southwest. Bertogne is in their way."],
  e8:["look","They are coming from both sides at once! This is for the town itself."],
  e9:["look","Heavy tanks! This is everything they have left. Hold on!"],
  e10:["patton","The Fourth Armored is coming up from the south. We'll be with you in minutes."]},
 dday:{
  i1:["shaef","All ships, all ships. This is Supreme Headquarters. The weather is holding. The order is: go."],
  i2:["navy","First wave, your beach is Omaha. Objective one. Destroy every bunker and every gun that covers the sand."],
  i3:["navy","Objective two. Once the guns are silent, bring the Corps headquarters ashore. You only have one."],
  i4:["navy","Objective three. Climb the bluffs and take Saint Laurent."],
  i5:["ranger","Rangers here. Those big guns on the cliff are ours, if you can spare the men."],
  i6:["rund","Lookout to headquarters! Ships! Thousands of ships! They are coming straight for us!"],
  i7:["shaef","Good luck, and Godspeed. First wave, away all boats."],
  e1:["navy","The next wave is loading. You have money for more regiments and craft."],
  e2:["rund","The tank reserve is released. Throw them back into the sea before nightfall!"]}};
// how long each line runs, in seconds (written by radio.py)
const MLEN={"alamein":{"i1":6.7,"i2":6.6,"i3":5.7,"i4":4.3,"i5":6.5,"i7":4.8,"i6":4.6,"e1":4.5,"e2":5.7,"e3":5.5},"bulge":{"i1":8.2,"i2":6.3,"i3":5.5,"i4":6.5,"i5":5.2,"i6":4.1,"e1":3.3,"e2":3.6,"e3":7.8,"e4":2.2,"e5":4.4,"e6":4.1,"e7":4.0,"e8":4.3,"e9":3.5,"e10":4.4},"dday":{"i1":6.3,"i2":6.4,"i3":5.3,"i4":3.3,"i5":4.6,"i6":5.8,"i7":4.1,"e1":3.9,"e2":4.8}};
