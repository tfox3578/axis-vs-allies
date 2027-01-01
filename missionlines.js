"use strict";
// ---------- What is said over the radio in the missions ----------
// Who speaks: name on the card, nation and number of the portrait. The voices are generic ones made for this game, nobody's real voice; they are recorded by blender/missionradio.py into voices/m_<mission>.js
// without a number the card shows the flag
const MSPK={
 hq8:{from:"Eighth Army HQ",nat:"uk"},monty:{from:"Bernard Montgomery",nat:"uk",gen:0},rommel:{from:"German radio",nat:"de",gen:2},folg:{from:"Italian radio",nat:"it"},
 abn:{from:"101st Airborne",nat:"us"},look:{from:"Lookouts",nat:"us"},patton:{from:"Third Army",nat:"us",gen:3},air:{from:"Troop Carrier Command",nat:"us"},rund:{from:"German radio",nat:"de"},
 shaef:{from:"Supreme Headquarters",nat:"us",gen:1},navy:{from:"Naval Task Force O",nat:"us"},ranger:{from:"2nd Rangers",nat:"us"},
 marhq:{from:"Marine headquarters",nat:"us"},marine:{from:"Marine company",nat:"us"},mnavy:{from:"Flagship",nat:"us",gen:2},seabee:{from:"Seabees",nat:"us"},japan:{from:"Japanese radio",nat:"jp"},japan2:{from:"Japanese radio",nat:"jp",gen:0}};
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
  e2:["rund","The tank reserve is released. Throw them back into the sea before nightfall!"]},
 guadal:{
  i1:["marhq","First Marine Division, this is division command. Seventh of August, nineteen forty-two. We are ashore at Red Beach."],
  i2:["marhq","Objective one. Take the airfield beyond the Tenaru. The enemy has nearly finished building it for us."],
  i3:["marhq","Objective two. Hold that field for ten minutes. Whoever has it owns the sky over these islands."],
  i4:["japan","Attention, all units. The Americans are on the island. Tonight, we take back the airfield."],
  i5:["marine","Their headquarters is in the west, past the Matanikau. Find it, if you can."],
  i6:["mnavy","The transports can not stay. You have what you carried ashore. Good luck, Marines."],
  e1:["seabee","The field is ours! The Seabees are moving in, and your headquarters is coming up from the beach."],
  e2:["marine","They are charging across the Tenaru! Open fire!"],
  e3:["japan","There is the airfield! Attack! Attack!"],
  e4:["marine","They are coming out of the jungle from the south, straight for the ridge!"],
  e5:["mnavy","Japanese cruisers in the channel! Get your heads down. They are shelling the field."],
  e6:["marhq","Tanks on the Matanikau road. This is the big push. Hold them!"],
  e7:["marhq","We have lost the airfield. Take it back, now!"]},
 iwo:{
  i1:["mnavy","Landing force, this is the flagship. Nineteenth of February, nineteen forty-five. The island ahead is Iwo Jima."],
  i2:["marhq","Your objective. Take all three airfields, and hold them together for one minute. Our bombers need them."],
  i3:["marine","That mountain is Suribachi. Its guns see every inch of the beach. Silence them, if you can."],
  i4:["japan2","Every man will hold his position to the end. We will not give them one step."],
  i5:["marine","Black sand, and no cover. Keep moving, and get off that beach."],
  i6:["mnavy","The guns are lifting. First wave, go!"],
  e1:["marine","The first airfield is ours! Two more to go."],
  e2:["japan2","The second airfield is lost. All men, attack! Take it back!"],
  e3:["marhq","All three fields are ours. Hold them for one minute!"],
  e4:["marine","The guns on Suribachi are silent. There goes the flag!"]}};
// how long each line runs, in seconds (written by missionradio.py)
const MLEN={"alamein":{"i1":6.7,"i2":6.6,"i3":5.7,"i4":4.3,"i5":6.5,"i7":4.8,"i6":4.6,"e1":4.5,"e2":5.7,"e3":5.5},"bulge":{"i1":8.2,"i2":6.3,"i3":5.5,"i4":6.5,"i5":5.2,"i6":4.1,"e1":3.3,"e2":3.6,"e3":7.8,"e4":2.2,"e5":4.4,"e6":4.1,"e7":4.0,"e8":4.3,"e9":3.5,"e10":4.4},"dday":{"i1":6.3,"i2":6.4,"i3":5.3,"i4":3.3,"i5":4.6,"i6":5.8,"i7":4.1,"e1":3.9,"e2":4.8},"guadal":{"i1":6.5,"i2":5.8,"i3":5.6,"i4":7.1,"i5":4.5,"i6":4.4,"e1":5.3,"e2":3.3,"e3":3.2,"e4":3.7,"e5":4.4,"e6":3.7,"e7":2.8},"iwo":{"i1":6.8,"i2":5.4,"i3":5.8,"i4":6.4,"i5":3.6,"i6":2.7,"e1":2.8,"e2":4.1,"e3":3.2,"e4":3.7}};
