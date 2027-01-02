"use strict";
// The general battlefields: one for every climate, for the regions that have no map of their own. The region decides the climate, which of the
// layouts is used, the style of the villages and the real names on the map. Land battles first, then the coasts. Loaded after mapdata6.js.
// Every new global name starts with m7_.
// region: land climate | coast climate | village style | sea | three beaches | towns, the most important first ("-": has a map of its own for that)
const m7_R={
 "Britain":"brit|-||||Reading,Guildford,Newbury,Basingstoke,Aylesbury,Oxford,Winchester,Swindon,Andover,Salisbury,Marlborough",
 "Scotland":"brit|-||||Stirling,Perth,Dunfermline,Falkirk,Crieff,Alloa,Callander,Kinross,Dunblane,Cupar,Forfar",
 "Wales":"brit|-||||Brecon,Builth Wells,Hay-on-Wye,Llandovery,Crickhowell,Rhayader,Knighton,Lampeter,Tregaron,Neath,Newtown",
 "Ireland":"brit|-||||Athlone,Mullingar,Tullamore,Portlaoise,Birr,Naas,Longford,Roscrea,Kells,Carlow,Nenagh",
 "Central France":"west|n|normandy|Bay of Biscay|,,|Orleans,Chartres,Blois,Vendome,Chateaudun,Tours,Bourges,Vierzon,Pithiviers,Gien,Saumur",
 "Denmark":"west|-|rhine|||Vejle,Kolding,Horsens,Silkeborg,Viborg,Randers,Herning,Skive,Hobro,Grindsted,Ribe",
 "German Coast":"west|-|rhine|||Oldenburg,Bremen,Verden,Zeven,Rotenburg,Soltau,Stade,Vechta,Cloppenburg,Nienburg,Syke",
 "Austria":"alps|-||||Salzburg,Bischofshofen,Liezen,Zell am See,Leoben,Villach,Lienz,Kufstein,Bad Ischl,Judenburg,Spittal",
 "Switzerland":"alps|-||||Andermatt,Interlaken,Brig,Chur,Thun,Glarus,Meiringen,Altdorf,Davos,Ilanz,Sion",
 "Hungary":"east|-|rhine|||Szolnok,Kecskemet,Szekesfehervar,Cegled,Bicske,Gyongyos,Hatvan,Dunafoldvar,Jaszbereny,Tapolca,Veszprem",
 "Romania":"east|-|russia|||Ploiesti,Buzau,Focsani,Targoviste,Ramnicu Sarat,Urziceni,Barlad,Tecuci,Slobozia,Pitesti,Bacau",
 "West Poland":"east|-|russia|||Lodz,Kutno,Lowicz,Sieradz,Konin,Piotrkow,Kalisz,Leczyca,Kolo,Wielun,Turek",
 "East Poland":"east|-|russia|||Brest,Siedlce,Bialystok,Lublin,Kobryn,Bielsk,Wlodawa,Pruzhany,Lomza,Chelm,Kovel",
 "Baltic States":"east|-|russia|||Siauliai,Jelgava,Panevezys,Kaunas,Bauska,Jekabpils,Birzai,Dobele,Raseiniai,Utena,Cesis",
 "Belarus":"east|-|russia|||Bobruisk,Borisov,Slutsk,Mogilev,Orsha,Zhlobin,Rogachev,Osipovichi,Lepel,Gorki,Krichev",
 "West Ukraine":"steppe|-|russia|||Vinnytsia,Zhytomyr,Berdychiv,Uman,Bila Tserkva,Fastiv,Korosten,Haisyn,Shepetivka,Kaniv,Zhmerynka",
 "South Ukraine":"steppe|-|russia|||Melitopol,Nikopol,Kryvyi Rih,Tokmak,Kakhovka,Orikhiv,Kherson,Apostolove,Voznesensk,Henichesk,Huliaipole",
 "Lower Volga":"steppe|-|russia|||Kotelnikovo,Abganerovo,Zimovniki,Elista,Aksay,Kalach,Remontnoye,Surovikino,Dubovka,Yashkul,Sadovoye",
 "North Caucasus":"steppe|-|russia|||Mozdok,Maykop,Armavir,Prokhladny,Tikhoretsk,Stavropol,Georgiyevsk,Kropotkin,Nalchik,Budyonnovsk,Salsk",
 "Kazakhstan":"steppe|-|russia|||Akmolinsk,Karaganda,Kokchetav,Atbasar,Temirtau,Turgay,Shchuchinsk,Derzhavinsk,Esil,Osakarovka,Karkaralinsk",
 "Norway":"nord|-||||Lillehammer,Otta,Dombas,Ringebu,Tretten,Hamar,Elverum,Tynset,Rena,Vinstra,Oyer",
 "Sweden":"nord|-||||Ostersund,Sundsvall,Are,Harnosand,Bracke,Solleftea,Ange,Sveg,Kramfors,Ljusdal,Stromsund",
 "Iceland":"nord|-||||Thingvellir,Reykholt,Borgarnes,Hveragerdi,Selfoss,Akureyri,Varmahlid,Blonduos,Hella,Geysir,Husavik",
 "Alaska":"nord|-|norway|||Fairbanks,Nenana,Healy,Delta Junction,Tok,Palmer,Talkeetna,Glennallen,Chena,Paxson,Eagle",
 "New Zealand":"nord|amer|jersey|South Pacific|Raglan,Whakatane,Kaikoura|Hamilton,Rotorua,Taupo,Taumarunui,Te Kuiti,Cambridge,Tokoroa,Matamata,Waiouru,Gisborne,Thames",
 "Falkland Islands":"nord|p|norway|South Atlantic|,,|Darwin,Goose Green,San Carlos,Teal Inlet,Fitzroy,Port Howard,Douglas,Port Louis",
 "Finland":"taiga|arct||Gulf of Finland|Hanko,Porkkala,Kotka|Mikkeli,Lahti,Kouvola,Imatra,Savonlinna,Heinola,Pieksamaki,Joensuu,Loviisa,Kuopio,Hamina",
 "Northwest Russia":"taiga|arct|russia|Barents Sea|Liinahamari,Pechenga,Teriberka|Petrozavodsk,Medvezhyegorsk,Segezha,Kondopoga,Olonets,Belomorsk,Povenets,Suoyarvi,Pudozh,Kem,Lodeynoye Pole",
 "East Moscow":"taiga|-|russia|||Vladimir,Kovrov,Murom,Suzdal,Gorokhovets,Vyazniki,Gus,Kirzhach,Shuya,Kolchugino,Melenki",
 "Archangel":"taiga|arct|russia|White Sea|Severodvinsk,Yagry,Mudyug|Plesetsk,Kholmogory,Yemetsk,Onega,Velsk,Konosha,Nyandoma,Kargopol,Shenkursk,Pinega,Mezen",
 "Ural Mountains":"taiga|-|russia|||Chelyabinsk,Magnitogorsk,Zlatoust,Miass,Ufa,Kamensk,Beloretsk,Kyshtym,Satka,Troitsk,Nizhny Tagil",
 "Western Siberia":"taiga|arct|russia|Kara Sea|Amderma,Yamal,Dikson|Omsk,Tara,Ishim,Tatarsk,Tyumen,Tobolsk,Barabinsk,Isilkul,Kalachinsk,Surgut,Kuybyshev",
 "Central Siberia":"taiga|arct|russia|Kara Sea|Dikson,Sterlegov,Taymyr|Krasnoyarsk,Kansk,Achinsk,Taishet,Bratsk,Ilansky,Uyar,Tulun,Yeniseysk,Bogotol,Nizhneudinsk",
 "Eastern Siberia":"taiga|arct|russia|Bering Sea|Anadyr,Uelkal,Lavrentiya|Chita,Nerchinsk,Ulan-Ude,Shilka,Sretensk,Petrovsk,Khilok,Mogocha,Karymskoye,Balei,Olovyannaya",
 "Yakutia":"taiga|arct|russia|Laptev Sea|Tiksi,Bykovsky,Nizhneyansk|Yakutsk,Olyokminsk,Vilyuisk,Aldan,Lensk,Amga,Namtsy,Pokrovsk,Suntar,Khandyga,Churapcha",
 "Soviet Far East":"amer|-|russia|||Khabarovsk,Birobidzhan,Komsomolsk,Bikin,Vyazemsky,Amursk,Spassk,Lesozavodsk,Svobodny,Obluchye,Iman",
 "Greenland":"taiga|arct||Davis Strait|Narsaq,Nuuk,Sisimiut|Kangerlussuaq,Kapisillit,Itilleq,Narsarsuaq,Qassiarsuk,Igaliku,Kangaamiut,Sarfannguit,Ilulissat,Qasigiannguit,Paamiut",
 "South France":"med|med||Mediterranean Sea|Cavalaire,Sainte-Maxime,Saint-Raphael|Aix,Draguignan,Brignoles,Le Muy,Manosque,Salon,Toulon,Grasse,Digne,Apt,Orange",
 "Northern Italy":"med|-||||Bologna,Modena,Imola,Faenza,Vergato,Forli,Marzabotto,Firenzuola,Reggio,Argenta,Lucca",
 "Yugoslavia":"med|med||Adriatic Sea|Zadar,Split,Makarska|Mostar,Sarajevo,Jajce,Livno,Travnik,Konjic,Foca,Sinj,Knin,Drvar,Gorazde",
 "Bulgaria":"med|-||||Plovdiv,Stara Zagora,Kazanlak,Pazardzhik,Karlovo,Sliven,Haskovo,Gabrovo,Asenovgrad,Yambol,Lovech",
 "Greece":"med|med||Aegean Sea|Marathon,Volos,Platamon|Larissa,Lamia,Trikala,Farsala,Elassona,Domokos,Thebes,Livadia,Servia,Kozani,Katerini",
 "Albania":"med|med||Adriatic Sea|Durres,Vlore,Shengjin|Tirana,Elbasan,Berat,Korce,Fier,Tepelene,Pogradec,Lushnje,Kelcyre,Gjirokaster,Kukes",
 "Sicily":"med|-||||Enna,Caltanissetta,Troina,Nicosia,Regalbuto,Leonforte,Adrano,Centuripe,Agira,Randazzo,Caltagirone",
 "Spain":"med|med||Mediterranean Sea|Salou,Peniscola,Sagunto|Toledo,Aranjuez,Talavera,Guadalajara,Teruel,Cuenca,Brunete,Belchite,Avila,Alcaniz,Tarancon",
 "Portugal":"med|med||Atlantic Ocean|Nazare,Peniche,Sines|Santarem,Evora,Coimbra,Tomar,Leiria,Abrantes,Estremoz,Pombal,Elvas,Beja,Setubal",
 "Turkey":"med|med||Aegean Sea|Foca,Cesme,Kusadasi|Ankara,Eskisehir,Polatli,Kutahya,Afyon,Haymana,Sivrihisar,Usak,Bolu,Bursa,Kirsehir",
 "South Caucasus":"med|-||||Tiflis,Gori,Kutaisi,Telavi,Khashuri,Ganja,Borjomi,Vanadzor,Rustavi,Sheki,Zestafoni",
 "Azores":"med|med||North Atlantic|Praia,Angra,Lagoa|Lajes,Ribeira Grande,Biscoitos,Furnas,Povoacao,Serreta,Nordeste,Horta,Velas,Agualva,Capelas",
 "Turkestan":"dry|desert||Caspian Sea|Krasnovodsk,Cheleken,Bekdash|Samarkand,Bukhara,Tashkent,Dushanbe,Termez,Karshi,Fergana,Khujand,Mary,Ashgabat,Navoi",
 "Persia":"dry|desert||Persian Gulf|Bushehr,Bandar Abbas,Ganaveh|Isfahan,Shiraz,Hamadan,Kermanshah,Qom,Arak,Yazd,Khorramabad,Kashan,Kerman,Saveh",
 "Afghanistan":"dry|-||||Kabul,Ghazni,Bamiyan,Jalalabad,Gardez,Kandahar,Charikar,Herat,Baghlan,Khost,Farah",
 "Sinkiang":"dry|-||||Kashgar,Turfan,Aksu,Kucha,Hami,Karashar,Yarkand,Korla,Khotan,Maralbashi,Shanshan",
 "Tibet":"andes|-|burma|||Lhasa,Gyantse,Shigatse,Nagqu,Damxung,Chamdo,Tingri,Lhatse,Nyingchi,Sakya,Markam",
 "Yemen and Oman":"dry|desert||Arabian Sea|Aden,Mukalla,Salalah|Sanaa,Taiz,Marib,Ibb,Dhamar,Nizwa,Shibam,Saada,Ataq,Sur,Zabid",
 "Iraq":"desert|desert||Persian Gulf|Al Faw,Umm Qasr,Az Zubayr|Habbaniya,Fallujah,Ramadi,Kut,Hillah,Nasiriyah,Samawah,Amara,Diwaniya,Najaf,Rutba",
 "Palestine":"desert|desert||Mediterranean Sea|Haifa,Netanya,Gaza|Jerusalem,Jenin,Nablus,Hebron,Ramla,Beersheba,Jericho,Tulkarm,Nazareth,Ramallah,Lydda",
 "Saudi Arabia":"desert|desert||Red Sea|Yanbu,Jeddah,Al Lith|Riyadh,Buraydah,Hail,Al Kharj,Unaizah,Dawadmi,Shaqra,Zulfi,Medina,Taif,Afif",
 "East Egypt":"desert|desert||Mediterranean Sea|Port Said,Damietta,El Arish|Ismailia,Qantara,Zagazig,Bilbeis,Tanta,Mansoura,Fayid,Abu Hammad,Benha,Abu Suweir,Faqus",
 "West Egypt":"desert|desert||Mediterranean Sea|Sidi Barrani,Mersa Matruh,Sollum|Siwa,Fuka,Bir Enba,Charing Cross,El Daba,Maaten Baggush,Buq Buq,Bir Kenayis,Sidi Haneish,Sofafi,Garawla",
 "East Libya":"desert|desert||Mediterranean Sea|Tobruk,Derna,Benghazi|Bir Hakeim,Gazala,Bardia,Mechili,El Adem,Acroma,Agedabia,Msus,Sidi Rezegh,Gambut,Charruba",
 "West Libya":"desert|desert||Mediterranean Sea|Tripoli,Zuwara,Homs|Mizda,Garian,Tarhuna,Beni Ulid,Nalut,Misurata,Sirte,Zliten,Yefren,Buerat,Zintan",
 "Algeria":"desert|desert||Mediterranean Sea|Oran,Arzew,Sidi Ferruch|Biskra,Batna,Setif,Tebessa,Djelfa,Laghouat,Bou Saada,Barika,Souk Ahras,Tiaret,Medea",
 "Morocco":"desert|desert||Atlantic Ocean|Fedala,Safi,Mehdia|Marrakesh,Fez,Meknes,Beni Mellal,Khenifra,Taza,Midelt,Settat,Azrou,Khouribga,Taroudant",
 "West Africa":"desert|desert||Atlantic Ocean|Dakar,Saint-Louis,Rufisque|Timbuktu,Gao,Mopti,Kayes,Segou,Nioro,Goundam,Kiffa,Nara,Matam,Hombori",
 "Sudan":"savanna|desert|africa|Red Sea|Port Sudan,Suakin,Halaib|Khartoum,Kassala,Gedaref,Atbara,Sennar,Wad Medani,El Obeid,Shendi,Gallabat,Kosti,Haiya",
 "Southwest Africa":"desert|desert||South Atlantic|Walvis Bay,Swakopmund,Luderitz|Windhoek,Rehoboth,Mariental,Gobabis,Okahandja,Karibib,Usakos,Omaruru,Keetmanshoop,Otjiwarongo,Maltahohe",
 "Western India":"desert|desert|india|Arabian Sea|Karachi,Dwarka,Porbandar|Jodhpur,Bikaner,Jaisalmer,Hyderabad,Sukkur,Barmer,Nagaur,Pokhran,Mirpur Khas,Bhuj,Palanpur",
 "Suez":"desert|desert||Gulf of Suez|Ain Sukhna,Port Tewfik,Ras Sudr|Suez,Ismailia,Geneifa,Kabrit,Fayid,Shallufa,Deversoir,Ajrud,Bir Gifgafa,Uyun Musa,Qantara",
 "El Alamein":"desert|desert||Mediterranean Sea|Sidi Abd el Rahman,Tel el Eisa,El Hammam|El Alamein,Burg el Arab,El Daba,Amiriya,Fuka,Ruweisat,Alam Halfa,Khatatba,Deir el Shein,Qaret,El Imayid",
 "Cape Verde":"dry|desert|latin|Atlantic Ocean|Praia,Mindelo,Tarrafal|Assomada,Sal Rei,Espargos,Pedra Lume,Porto Novo,Ribeira Brava,Pombas,Calheta,Sao Filipe,Palmeira,Fajas",
 "Ethiopia":"savanna|savanna||Red Sea|Massawa,Assab,Zula|Gondar,Keren,Dessie,Adwa,Axum,Debre Markos,Harar,Dire Dawa,Lalibela,Bahir Dar,Mekele",
 "East Africa":"savanna|savanna||Indian Ocean|Mombasa,Malindi,Lamu|Nairobi,Nakuru,Voi,Machakos,Moshi,Isiolo,Garissa,Naivasha,Arusha,Wajir,Kitui",
 "Angola":"savanna|savanna|latin|South Atlantic|Luanda,Lobito,Mocamedes|Huambo,Malanje,Kuito,Lubango,Menongue,Ndalatando,Caconda,Andulo,Quibala,Gabela,Cubal",
 "Rhodesia":"savanna|-||||Salisbury,Bulawayo,Gwelo,Umtali,Que Que,Gatooma,Fort Victoria,Lusaka,Kafue,Hartley,Selukwe",
 "South Africa":"savanna|savanna|outback|Indian Ocean|Durban,East London,Richards Bay|Pretoria,Bloemfontein,Kimberley,Ladysmith,Colesberg,Dundee,Vryburg,Kroonstad,Harrismith,Mafeking,Newcastle",
 "Mozambique":"savanna|savanna|latin|Mozambique Channel|Beira,Nacala,Pemba|Tete,Chimoio,Nampula,Sena,Moatize,Gorongosa,Inhaminga,Cuamba,Lichinga,Manica,Dondo",
 "Nigeria":"rain|rain|savanna|Gulf of Guinea|Lagos,Forcados,Bonny|Ibadan,Benin City,Enugu,Onitsha,Abeokuta,Ondo,Owerri,Warri,Ilesha,Asaba,Ore",
 "Equatorial Africa":"rain|rain|savanna|Gulf of Guinea|Libreville,Douala,Port Gentil|Lambarene,Yaounde,Oyem,Mouila,Ebolowa,Ouesso,Makokou,Bitam,Mbalmayo,Ndjole,Edea",
 "Belgian Congo":"rain|rain|savanna|Atlantic Ocean|Banana,Muanda,Pointe Noire|Leopoldville,Stanleyville,Matadi,Kikwit,Coquilhatville,Boende,Thysville,Bumba,Lisala,Inongo,Buta",
 "Madagascar":"rain|rain|savanna|Indian Ocean|Diego Suarez,Majunga,Tamatave|Antananarivo,Ambositra,Moramanga,Andapa,Ambanja,Marovoay,Antsirabe,Mandritsara,Ihosy,Brickaville,Ambilobe",
 "Western Australia":"outback|outback||Indian Ocean|Scarborough,Geraldton,Bunbury|Northam,Kalgoorlie,York,Merredin,Narrogin,Southern Cross,Moora,Katanning,Coolgardie,Bruce Rock,Mullewa",
 "Northern Australia":"outback|outback||Timor Sea|Casuarina,Mandorah,Gunn Point|Katherine,Adelaide River,Pine Creek,Batchelor,Mataranka,Daly Waters,Tennant Creek,Larrimah,Noonamah,Birdum,Hayes Creek",
 "Eastern Australia":"outback|outback||Coral Sea|Yeppoon,Noosa,Bargara|Rockhampton,Emerald,Gympie,Kingaroy,Roma,Toowoomba,Biloela,Dalby,Warwick,Gayndah,Monto",
 "Central United States":"prairie|amer||Gulf of Mexico|Galveston,Grand Isle,Biloxi|Wichita,Salina,Topeka,Emporia,Hutchinson,Manhattan,Abilene,Newton,Hays,Great Bend,Junction City",
 "Western Canada":"prairie|amer||Pacific Ocean|Tofino,Prince Rupert,Port Hardy|Calgary,Red Deer,Medicine Hat,Lethbridge,Edmonton,Swift Current,Camrose,Drumheller,Brooks,Banff,Olds",
 "Central Canada":"prairie|amer||Hudson Bay|Churchill,York Factory,Arviat|Winnipeg,Brandon,Regina,Portage la Prairie,Dauphin,Yorkton,Neepawa,Selkirk,Moosomin,Minnedosa,Melville",
 "Argentina":"prairie|amer|latin|South Atlantic|Mar del Plata,Necochea,Pinamar|Rosario,Junin,Pergamino,Azul,Olavarria,Tandil,Chivilcoy,Lujan,Pehuajo,Mercedes,Rufino",
 "Eastern Canada":"amer|amer||North Atlantic|Chezzetcook,Peggys Cove,Lunenburg|Fredericton,Moncton,Truro,Woodstock,Sherbrooke,Edmundston,Bathurst,Amherst,Kentville,Saint-Georges,Grand Falls",
 "Eastern United States":"amer|-||||Gettysburg,Harrisburg,Lancaster,York,Reading,Frederick,Carlisle,Hanover,Allentown,Lebanon,Chambersburg",
 "Western United States":"amer|-|jersey|||Sacramento,Stockton,Modesto,Redding,Chico,Placerville,Yuba City,Sonora,Auburn,Merced,Red Bluff",
 "Northern China":"asian|asian||Yellow Sea|Qinhuangdao,Yantai,Weihai|Taiyuan,Shijiazhuang,Baoding,Datong,Zhangjiakou,Xinzhou,Yangquan,Handan,Pingxingguan,Linfen,Dezhou",
 "Central China":"asian|-||||Changsha,Yichang,Hengyang,Changde,Xiangyang,Yueyang,Jingzhou,Shaoyang,Xinyang,Zaoyang,Liling",
 "Eastern China":"asian|asian||East China Sea|Hangzhou Bay,Ningbo,Wenzhou|Nanjing,Changzhou,Wuxi,Suzhou,Xuzhou,Taierzhuang,Wuhu,Zhenjiang,Nantong,Jiaxing,Bengbu",
 "Korea":"asian|asian||Yellow Sea|Incheon,Kunsan,Wonsan|Daejeon,Suwon,Daegu,Chuncheon,Jeonju,Wonju,Cheongju,Chungju,Kaesong,Gwangju,Gimcheon",
 "Southern Japan":"asian|-|japan|||Hiroshima,Fukuyama,Okayama,Miyoshi,Tsuyama,Onomichi,Iwakuni,Kurashiki,Masuda,Matsuyama,Niimi",
 "Northern Japan":"asian|asian|japan|Sea of Japan|Ishikari,Yoichi,Rumoi|Sapporo,Asahikawa,Obihiro,Furano,Takikawa,Iwamizawa,Kutchan,Nayoro,Eniwa,Chitose,Yubari",
 "India":"asias|asias|india|Bay of Bengal|Puri,Digha,Vizag|Calcutta,Patna,Ranchi,Gaya,Asansol,Jamshedpur,Bhagalpur,Cuttack,Burdwan,Dhanbad,Midnapore",
 "Ceylon":"asias|asias|india|Indian Ocean|Trincomalee,Galle,Negombo|Kandy,Anuradhapura,Dambulla,Matale,Kurunegala,Polonnaruwa,Badulla,Ratnapura,Vavuniya,Kegalle,Nuwara Eliya",
 "Siam":"asias|asias|burma|Gulf of Siam|Hua Hin,Songkhla,Pattani|Kanchanaburi,Ratchaburi,Nakhon Pathom,Ayutthaya,Lopburi,Saraburi,Suphanburi,Chainat,Ban Pong,Korat,Sukhothai",
 "Indochina":"asias|asias|burma|South China Sea|Vung Tau,Nha Trang,Da Nang|Hue,Vinh,Ban Me Thuot,Kontum,Pleiku,Dong Hoi,Dalat,Quang Tri,Savannakhet,An Khe,Tay Ninh",
 "Java":"asias|asias|malaya|Java Sea|Merak,Eretan Wetan,Kragan|Bandung,Buitenzorg,Garut,Cirebon,Magelang,Surakarta,Subang,Purwakarta,Tasikmalaya,Blora,Kalijati",
 "Formosa":"asias|asias|phil|Philippine Sea|Keelung,Hualien,Tamsui|Taichung,Chiayi,Tainan,Hsinchu,Changhua,Puli,Miaoli,Douliu,Nantou,Pingtung,Taoyuan",
 "Southern China":"asias|asias|china|South China Sea|Swatow,Bias Bay,Beihai|Guilin,Liuzhou,Nanning,Wuzhou,Shaoguan,Hechi,Zhaoqing,Yulin,Qingyuan,Kunlun Pass,Huizhou",
 "Sumatra":"rain|rain|malaya|Indian Ocean|Padang,Bengkulu,Sibolga|Palembang,Jambi,Pekanbaru,Bukittinggi,Lahat,Medan,Solok,Sawahlunto,Baturaja,Siantar,Muara Enim",
 "Borneo":"rain|rain|malaya|South China Sea|Miri,Brunei,Labuan|Kuching,Sibu,Bintulu,Limbang,Beaufort,Tenom,Keningau,Kapit,Ranau,Sandakan,Marudi",
 "Celebes":"rain|rain|malaya|Makassar Strait|Makassar,Kendari,Manado|Pare-Pare,Palopo,Rantepao,Enrekang,Poso,Watampone,Maros,Tomohon,Kolaka,Gorontalo,Majene",
 "Central America":"rain|rain|latin|Caribbean Sea|Colon,Limon,Bluefields|Managua,Tegucigalpa,San Pedro Sula,Leon,Matagalpa,Granada,Liberia,Esteli,Coban,Cartago,Choluteca",
 "Caribbean Islands":"rain|rain|latin|Caribbean Sea|Playa Giron,Ponce,Montego Bay|Santiago,Bayamo,Holguin,Camaguey,Guantanamo,Santa Clara,Manzanillo,Las Tunas,Moa,Trinidad,Baracoa",
 "Colombia":"rain|rain|latin|Caribbean Sea|Santa Marta,Cartagena,Riohacha|Medellin,Bucaramanga,Monteria,Honda,Ocana,Valledupar,Manizales,Tunja,Ibague,Caucasia,Barrancabermeja",
 "Venezuela":"rain|rain|latin|Caribbean Sea|La Guaira,Puerto Cabello,Cumana|Valencia,Maracay,Barquisimeto,Calabozo,Guanare,San Felipe,Los Teques,Barinas,Acarigua,Zaraza,Maturin",
 "Amazonia":"rain|rain|latin|Atlantic Ocean|Salinas,Macapa,Braganca|Manaus,Santarem,Obidos,Itacoatiara,Parintins,Tefe,Altamira,Belterra,Maues,Coari,Monte Alegre",
 "Brazil":"rain|rain|latin|South Atlantic|Natal,Ilheus,Cabo Frio|Belo Horizonte,Campinas,Juiz de Fora,Petropolis,Diamantina,Montes Claros,Lavras,Caruaru,Feira,Jequie,Garanhuns",
 "Mexico":"mexico|desert|latin|Gulf of Mexico|Veracruz,Tampico,Tuxpan|Chihuahua,Torreon,Durango,Saltillo,Monclova,Parral,Zacatecas,Jimenez,Fresnillo,Delicias,Parras",
 "Peru":"andes|desert|latin|Pacific Ocean|Paracas,Ancon,Chimbote|Cusco,Arequipa,Juliaca,Ayacucho,Huancayo,Puno,Abancay,Sicuani,Jauja,Andahuaylas,Nazca",
 "Bolivia and Paraguay":"andes|-|latin|||La Paz,Oruro,Potosi,Cochabamba,Sucre,Uyuni,Villazon,Tupiza,Tarija,Patacamaya,Challapata",
 "Chile":"andes|desert|latin|Pacific Ocean|Iquique,Antofagasta,Caldera|Santiago,Rancagua,Los Andes,Copiapo,Vallenar,San Fernando,Ovalle,Calama,Salamanca,Talca,Illapel",
 "Hawaii":"atoll|-|pacific|||Wahiawa,Waipahu,Haleiwa,Aiea,Kunia,Ewa,Waialua,Mililani,Pearl City,Kaneohe,Kailua",
 "Midway":"atoll|p|pacific|North Pacific|,,|Sand Island,Eastern Island,Frigate Point,Bulky Dump,Cargo Pier,Seaplane Base,Radar Hill,Rusty Bucket",
 "Wake Island":"atoll|p|pacific|North Pacific|,,|Camp One,Wilkes,Peale,Peacock Point,Camp Two,Heel Point,Kuku Point,Toki Point",
 "Mariana Islands":"atoll|p|pacific|Philippine Sea|,,|Garapan,Charan Kanoa,Chalan Kiya,Tanapag,Aslito,Magicienne,Marpi Point,Tinian Town",
 "Marshall Islands":"atoll|p|pacific|Central Pacific|,,|Kwajalein,Roi,Namur,Majuro,Jaluit,Wotje,Maloelap,Eniwetok",
 "Caroline Islands":"atoll|p|pacific|Central Pacific|,,|Truk,Dublon,Eten,Moen,Ponape,Kusaie,Yap,Woleai",
 "Gilbert Islands":"atoll|p|pacific|Central Pacific|,,|Betio,Bairiki,Bonriki,Buariki,Butaritari,Makin,Abemama,Tabiteuea",
 "Bermuda":"atoll|p|latin|North Atlantic|,,|Hamilton,Saint George,Somerset,Flatts,Devonshire,Warwick,Southampton,Paget",
 "Diego Garcia":"atoll|p|pacific|Indian Ocean|,,|East Point,Point Marianne,Minni Minni,Simpson Point,Barton Point,Horsburgh,Cust Point,Orient Bay",
 "Samoa":"atoll|p|pacific|South Pacific|,,|Apia,Faleolo,Vaitele,Leulumoega,Siumu,Lufilufi,Falealili,Saluafata",
 "Fiji":"atoll|p|pacific|South Pacific|,,|Suva,Nadi,Lautoka,Nausori,Sigatoka,Ba,Tavua,Navua",
 "New Caledonia":"atoll|p|pacific|Coral Sea|,,|Noumea,Bourail,La Foa,Kone,Tontouta,Thio,Canala,Poindimie",
 "Guadeloupe":"atoll|p|latin|Caribbean Sea|,,|Basse-Terre,Pointe-a-Pitre,Capesterre,Sainte-Rose,Le Moule,Lamentin,Petit-Bourg,Sainte-Anne"};
const m7_inf=n=>{const q=(m7_R[n]||"").split("|");return q.length<6?null:{land:q[0],coast:q[1],tw:q[2],sea:q[3],b:q[4].split(","),t:q[5].split(",")};};
var m7_RG=null; // the region of the battle that is being laid out
// name number i of a region; when a big map needs more than there are, places round the towns
const m7_nm=(I,i)=>i<I.t.length?I.t[i]:I.t[i%I.t.length]+[" Station"," Farm"," Crossroads"][(i/I.t.length|0)-1]||I.t[0];

// ---------- the ground of every climate ----------
{const A=(n,b,o)=>THEMES["m7_"+n]=Object.assign({},THEMES[b],o);
 A("brit","m6_brit",{chalk:0,rock:["#5d7038","#7f8658","#a8a688"]});A("west","spring",{fld:["#a89a50","#8a9646","#7b8f44","#b0a058"],g:"#64793a"});
 A("alps","spring",{g:"#587a36",bl:["#6a8c40","#4c6c2e","#7c8e4a","#5a7e38","#6c8242"],fld:null,rock:["#6a6c62","#8b8c86","#f0f3f4"],wt:["#2f6a78","#64a0a6","#8d8a72"],woody:.12,tr:{pine:.85,oak:.1,bush:.05}});
 A("east","east",{fld:["#b8a04e","#a39650","#8a9246","#c0a95a"]});A("steppe","steppe",{fld:["#c4a850","#b8a454","#cbb566","#a8964a"]});
 A("nord","m6_nord",{});A("taiga","snow",{});
 A("med","med",{woody:.12});A("desert","desert",{});A("mexico","desert",{g:"#ab8a56",bl:["#b8965c","#97804c","#c09e68","#8f8350","#a88a58"],rock:["#8a5a3e","#b07a54","#c89a70"]});
 A("dry","desert",{g:"#a08a5c",bl:["#ae9868","#8c7c50","#b6a274","#96865a","#a28f64"],rock:["#75664f","#978670","#b9ab96"],wt:["#4a7a80","#7aa6a4","#a4946c"],tr:{pine:.1,oak:.3,bush:.6,palm:0}});
 A("andes","m7_dry",{g:"#96875a",bl:["#a29464","#857c50","#ac9c6a","#8e8656","#9a8c60"],rock:["#6e6457","#8b8278","#f0f2f2"],wt:["#3f7480","#74a4a8","#a4946c"]});
 A("savanna","steppe",{g:"#9a8a48",bl:["#aa9850","#8a8442","#b8a45a","#8f8a48","#a48c48"],fld:["#a88a4c","#96803f"],rd:["#8a5236","#a86844","#94593a"],rock:["#7a5e48","#987660","#b89880"],tr:{pine:0,oak:.75,bush:.25},dry:1});
 A("outback","desert",{g:"#a4683c",bl:["#b27444","#935c38","#b98250","#9c7848","#a86a40"],rd:["#96532f","#b87048","#a25c36"],rock:["#7f4228","#a65a38","#c07a50"],wt:["#4a7a7c","#7aa6a0","#a87850"],fr:["#7a7440","#8a6a42"],tufts:[["#b0a060","#dccc8c"],["#8f8a4c","#bdb570"]],tr:{pine:0,oak:.7,bush:.3,palm:0}});
 A("prairie","steppe",{g:"#8c8a48",bl:["#9c984e","#7e823e","#aa9e58","#868a42","#969048"],fld:["#ccae52","#c2a24a","#b8a454","#7f8c40","#d2b860"]});
 A("amer","bocage",{g:"#5a7436",bl:["#68843c","#4c682c","#7a8644","#567634","#6e7c3e"],fld:["#a89a4e","#8c9444","#b8a454","#74863c"],tr:{pine:.45,oak:.5,bush:.05},woody:.35});
 A("asian","spring",{g:"#5c7034",bl:["#6a7e3a","#4e6530","#788044","#5a7236","#6e743c"],fld:["#8f8a48","#a49852","#7a8a44"],rock:["#5f6846","#807c5c","#a29a7a"],wt:["#4a6a62","#789086","#8a7e56"],woody:.35,tr:{pine:.65,oak:.25,bush:.1}});
 THEMES.jungle_m7=Object.assign({},THEMES.jungle_bu,{g:"#536828",bl:["#62782e","#4c6428","#707c34","#7a7638","#5a7030"]});}

// what a climate has. w: it lies under snow in winter. rv: rivers (name, width). wd: woods [how many clumps, radius, kinds]. sc: single trees per 1440 x 960 [n, r0, r1, kind]
// hl: hills [radius, height, share of the hill places used]. pt: painted fields. hg: hedges. lm: small landmarks. ex: region the custom battle shows
const m7_C={
 brit:{n:"English Countryside",ex:"Britain",w:1,rv:["River",20],wd:[6,40,["oak"]],sc:[9,14,24,"oak"],hl:[30,.7,.5],hg:1,h:"Hedged fields, oak woods and brick villages between low chalk hills."},
 west:{n:"Western European Farmland",ex:"Central France",w:1,rv:["River",26],wd:[6,46,["oak","mix"]],sc:[8,14,24,"oak"],hl:[28,.6,.25],hg:1,pt:"wheat",h:"Open farmland with grain, hedges and small woods. A slow river crosses it."},
 alps:{n:"The Alps",ex:"Switzerland",w:1,rv:["River",22],wd:[9,38,["pine"]],sc:[12,14,24,"pine"],hl:[52,1.8,1],lm:["m6_stave"],h:"Green valleys between walls of rock with snow on top. The roads run through narrow gaps, and whoever holds a gap holds the valley."},
 east:{n:"Eastern European Plain",ex:"Belarus",w:1,rv:["River",28],wd:[8,54,["mix","oak"]],sc:[9,14,26,"oak"],hl:[22,.4,.15],pt:"wheat",lm:["m6_mill"],rail:1,h:"Flat fields, birch and pine woods, wooden villages and a railway line. The rivers are slow and have few bridges."},
 steppe:{n:"The Steppe",ex:"South Ukraine",w:1,rv:["River",30],wd:[2,34,["oak"]],sc:[7,12,20,"oak"],hl:[22,.4,.15],pt:"wheat",lm:["m6_mill"],rail:1,h:"Endless wheat and grass with almost no cover. Tanks see each other from far away."},
 nord:{n:"Scandinavian Valleys",ex:"Norway",w:1,rv:["River",26],wd:[9,42,["pine"]],sc:[14,12,24,"pine"],hl:[44,1.5,.85],lm:["m6_stave"],h:"Fir woods, bare mountains with snow on top and red wooden villages along the river."},
 taiga:{n:"Northern Taiga",ex:"Finland",rv:["River",26],wd:[13,50,["pine"]],sc:[14,14,26,"pine"],hl:[26,.6,.3],h:"Snow and fir woods without end. The few roads are cut through the forest, and tanks are tied to them."},
 med:{n:"Mediterranean Hills",ex:"Greece",rv:["River",18],wd:[6,34,["olive","stone"]],sc:[13,12,20,"olive"],hl:[42,1.3,.7],hg:1,lm:["m7_temple"],h:"Dry hills, olive groves and stone villages. The roads wind through the passes."},
 desert:{n:"The Desert",ex:"East Libya",sc:[10,10,18,"palm"],wd:[3,24,["palm"]],hl:[36,.9,.6],lm:["m7_fort"],h:"Sand, stone and a few palm groves round the wells. Low plateaus are the only cover."},
 mexico:{n:"Mexican Highlands",ex:"Mexico",sc:[9,10,16,"bush"],wd:[2,24,["bush"]],hl:[42,1.2,.8],lm:["m7_mission"],dc:"m7_cactus",h:"Red mesas and cactus between white mission towns."},
 dry:{n:"Central Asian Highlands",ex:"Afghanistan",rv:["River",16],wd:[4,26,["oak"]],sc:[9,10,18,"bush"],hl:[52,1.7,1],lm:["m7_fort"],h:"Bare mountains and dusty valleys. Mud-brick villages guard the passes and the little water there is."},
 andes:{n:"The High Plateau",ex:"Peru",rv:["River",16],wd:[2,24,["bush"]],sc:[8,10,16,"bush"],hl:[54,1.9,1],h:"Dry grass at a great height under snow-covered peaks. The way through is always a pass."},
 savanna:{n:"African Savanna",ex:"East Africa",rv:["River",20],wd:[5,30,["oak"]],sc:[16,10,18,"oak"],hl:[30,.8,.4],lm:["m7_baobab"],dc:"m7_baobab",h:"Yellow grass, umbrella trees and red roads. Single hills of rock stand on the plain."},
 outback:{n:"Australian Outback",ex:"Northern Australia",wd:[4,30,["oak"]],sc:[15,10,18,"oak"],hl:[40,.9,.6],lm:["m7_pump"],h:"Red earth, gum trees and flat-topped rocks. Iron-roofed towns stand far apart beside a windmill pump."},
 prairie:{n:"The Great Plains",ex:"Central United States",w:1,rv:["River",24],wd:[2,32,["oak"]],sc:[6,12,20,"oak"],hl:[22,.4,.1],pt:"wheat",lm:["m7_barn"],rail:1,h:"Wheat to the horizon, red barns and grain silos, and a straight railway line."},
 amer:{n:"North American Woods",ex:"Eastern United States",w:1,rv:["River",26],wd:[10,46,["mix","oak","pine"]],sc:[10,14,24,"oak"],hl:[34,.9,.6],lm:["m7_barn"],pt:"wheat",h:"Wooded ridges, farms with red barns and small white towns along the river."},
 rain:{n:"Tropical Rainforest",ex:"Belgian Congo",th:"jungle",jg:1,rv:["River",30],wd:[14,46,["jungle"]],sc:[10,18,30,"palm"],hl:[34,1,.4],h:"Dense forest on both sides of a brown river. Tanks have to stay on the red roads, infantry goes anywhere."},
 asias:{n:"Monsoon Rice Country",ex:"Siam",th:"jungle_m7",jg:1,rv:["River",26],wd:[7,38,["jungle","palm"]],sc:[9,14,24,"palm"],hl:[34,1,.4],pt:"pad",lm:["m7_stupa"],h:"Flooded rice fields, palms and villages on posts, with wooded hills between them."},
 asian:{n:"Chinese River Country",ex:"Eastern China",w:1,rv:["River",26],wd:[6,36,["pine"]],sc:[9,12,20,"pine"],hl:[38,1.1,.6],pt:"paddy",lm:["m3_pagoda"],h:"Rice fields and grey-tiled villages between steep green hills."},
 atoll:{n:"Pacific Island",ex:"Mariana Islands",th:"jungle",jg:1,wd:[9,36,["palm","jungle"]],sc:[13,14,24,"palm"],hl:[32,1,.5],af:1,h:"Palm groves, coral ridges full of caves, and an airstrip that both sides want."}};
{const{def,home,towns,cross,lmk,paint}=m2_H;
 const layout=(b,k)=>{const C=m7_C[k],rg=m7_RG&&m7_inf(m7_RG)&&m7_inf(m7_RG).land===k?m7_RG:C.ex,I=m7_inf(rg),n=b.n,s=b.s,m=m2_of(b.M);let hh=7;for(const c of rg)hh=(hh*31+c.charCodeAt(0))%9973;const R=mrng(hh+n*31),v=hh%3,yf=hh%2?1:-1,V=y=>.5+(y-.5)*yf,u=x=>Math.max(b.u0,x);
   if(I.tw)b.M.tw=I.tw;if(b.M.th==="snow"||k==="taiga"||k==="arct")b.M.tw=I.tw==="russia"?"m2_rus":"ardennes";b.M.rg=rg;let q=0;const N=()=>m7_nm(I,q++),two=C.rv&&v===0,one=C.rv&&v===1;let rv=[];
   // the water: two rivers, one on each side, or one through the middle, or none
   if(two){const a=.5-b.ax(225),r=b.river(C.rv[0],C.rv[1],[[a+.03,V(-.02)],[a-.015,V(.18)],[a+.02,V(.38)],[a-.02,V(.6)],[a+.015,V(.82)],[a,V(1.02)]],{pair:C.rv[0],amp:12,lam:300,wv:.12});rv=[a,r];cross(b,[r],[[a,V(.24),"wood"],[a,V(.78),"stone"],[a,V(.5),C.pt?"girder":"wood"],[a,V(.08),"ford",2,46],[a,V(.93),"ford",2,46],[a,V(.64),"wood",3]]);}
   if(one){const r=b.river(C.rv[0],C.rv[1]*1.35,[[.56,V(-.03)],[.535,V(.12)],[.465,V(.27)],[.475,V(.4)],[.5,.5]],{amp:9,lam:320,wv:.1});rv=[.5,r];b.cross(r,.5,.5,"girder",{w:28});cross(b,[r],[[.49,V(.22),"stone"],[.53,V(.09),"ford",2,46],[.47,V(.35),"wood",2]]);}
   if(!one)b.town(N(),.5,.5);{const W4=[],E4=[];for(let i=0;i<n;i++){W4.push(N());E4.push(N());}home(b,W4,E4,.17*yf,385);}
   const TT=one?[[.41,.5],[.36,V(.2)],[u(.25),V(.8),2],[.38,V(.93),3],[u(.27),V(.06),4]]:[[.42,V(.19)],[.41,V(.82)],[u(.27),.52,2],[.34,V(.07),3],[.3,V(.94),4]];for(const[x,y,mn]of TT)if((mn||1)<=n){const a=N(),c=N();b.town(a,x,y,c);}
   // the hills: places that leave the lanes between the towns open. The climate says how many of them are used and how high they are
   const[hr,hH,hs]=C.hl,HP=one?[[[.33,.36],[.36,.39]],[[.3,.62],[.34,.65]],[[.4,.68],[.43,.73]],[[.22,.18],[.25,.21]],[[.42,.08],[.44,.12]],[[.2,.93],[.25,.95]]]:two?[[[.27,.33],[.31,.36]],[[.28,.68],[.32,.71]],[[.46,.3],[.47,.36]],[[.46,.68],[.47,.62]],[[.24,.1],[.28,.08]],[[.22,.93],[.25,.95]]]:[[[.5,.23],[.485,.31]],[[.36,.34],[.39,.38]],[[.35,.64],[.385,.68]],[[.46,.06],[.49,.03]],[[.28,.18],[.31,.22]],[[.27,.83],[.3,.86]],[[.44,.63],[.45,.67]]];
   HP.forEach((P,i)=>{if(C.af&&i===0||(i+.5)/HP.length>hs+.001&&R()>hs*.4)return;const w=b.ax(hr*(.4+R()*.8)),L=P.map((p,j)=>[u(p[0])+(j?w:-w),V(p[1])+(R()-.5)*.02]);b.mt(hr*(.82+R()*.3)*Math.min(1.12,s),L,{h:hH*(.85+R()*.3)});});
   // painted fields: grain, or rice between its banks
   const FP=[[.46,.42],[.35,.47],[.3,.28],[.45,.87],[.37,.74],[.24,.72],[.4,.3],[.33,.9]].filter(()=>R()<.75);
   if(C.pt==="pad"){const J=b.M.jg||(b.M.jg={pad:[],af:[],kun:[]});for(const[x,y]of FP){const X=u(x)*b.W,Y=V(y)*b.H,l=86+R()*40,w=54+R()*24,a=(R()-.5)*.4;J.pad.push([X,Y,l,w,a],[b.W-X,b.H-Y,l,w,a]);}}
   else if(C.pt)for(const[x,y]of FP)paint(b,C.pt,u(x),V(y),{w:130+R()*50,h:74+R()*26});
   if(C.af){const J=b.M.jg||(b.M.jg={pad:[],af:[],kun:[]});J.af.push({n:"Airfield",x:b.W*.5,y:b.H*(.5+.24*yf),l:230,w:26,a:(R()-.5)*.3,k:"coral"},{n:"Airfield",x:b.W*.5,y:b.H*(.5-.24*yf),l:230,w:26,a:(R()-.5)*.3,k:"coral"});}
   // woods and single trees
   const[wn,wr,wk]=C.wd,WP=[[.4,.6,.43,.63],[.41,.42,.44,.39],[.23,.34,.27,.36],[.22,.66,.26,.69],[.32,.14,.36,.12],[.46,.94,.49,.9],[.33,.55,.35,.58],[.47,.14,.49,.18],[.29,.44,.31,.47],[.38,.88,.42,.9],[.2,.08,.23,.05],[.36,.27,.38,.3],[.44,.73,.46,.76],[.21,.9,.24,.88]],G=Math.min(WP.length,wn+Math.round(R()*2));for(let i=0;i<G;i++){const p=WP[(i*5+hh)%WP.length],k=wk[i%wk.length];b.wood(wr*(.85+R()*.35)*s,[[u(p[0]),V(p[1])],[u(p[2]),V(p[3])]],{k});}
   const[sn,r0,r1,sk]=C.sc;b.scatter(Math.round(sn*b.A*.6),r0,r1,{k:sk,u0:b.u0,u1:.5});
   if(C.hg)for(const[a,c,d,e]of[[.24,.24,.32,.25],[.36,.52,.44,.53],[.24,.8,.33,.79],[.4,.1,.41,.17],[.44,.35,.48,.34],[.37,.7,.38,.8]])if(R()<.8)b.hedge([[u(a),V(c)],[u(d),V(e)]]);
   if(C.rail)b.rail([[-.02,.5+b.ay(98)],[.2,.5+b.ay(96)],[.5,.5+b.ay(92)],[.8,.5+b.ay(96)],[1.02,.5+b.ay(98)]]);
   for(const L of C.lm||[])lmk(b,L,.5-b.ax(one?150:104),.5-b.ay(112)*yf,{w:L==="m7_fort"?26:18,h:L==="m7_fort"?26:18});
   if(C.dc)for(let i=0;i<9*b.A;i++)lmk(b,C.dc,b.u0+R()*(.49-b.u0),.05+R()*.9,{free:1,a:R()*6,w:8,h:8});
   if(rv.length)b.label("River",rv[0],V(.3),"r");};
 for(const k in m7_C){const C=m7_C[k];def("g_"+k,{city:1,gen:k,n:C.n,d:"",best:"1v1",th:k==="taiga"?"snow":C.th||"m7_"+k,h:C.h,...(C.jg?{jg:1}:{}),mk(b){layout(b,k);}});}}
// decorations stay off roads, towns, water and headquarters
{const mm=mapMake;mapMake=function(id,size){const q=mm(id,size),D=MAPS[id];if(!D||!D.gen)return q;const m=q.M.m2,hq=Object.values(hqSpots(q.M,size)),old=q.M.mt.length;q.M.mt=q.M.mt.filter(p=>!q.M.rv.some(R=>R.p.some(w=>Math.abs(w[0]-p[0])<90&&Math.hypot(w[0]-p[0],w[1]-p[1])<p[2]*1.12+(w[2]||R.w)/2+7)));if(m){const ok=(x,y,d)=>x>20&&y>20&&x<W-20&&y<H-20&&!q.cities.some(c=>Math.hypot(c.x-x,c.y-y)<64+d)&&!hq.some(h=>Math.hypot(h[0]-x,h[1]-y)<130+d)&&!q.M.rv.some(R=>R.p.some(p=>Math.hypot(p[0]-x,p[1]-y)<(p[2]||R.w)/2+8+d))&&!q.M.mt.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[2]*1.2+d);
   m.lm=m.lm.filter(l=>ok(l.x,l.y,l.sol?14:2));m.sol=m.sol.filter(l=>ok(l.x,l.y,14));m.pt=m.pt.filter(p=>p.k!=="wheat"||!q.M.mt.some(t=>Math.hypot(t[0]-p.x,t[1]-p.y)<t[2]+30));q.forests=q.forests.filter(f=>!m.sol.some(l=>Math.hypot(l.x-f.x,l.y-f.y)<f.r+14));}
  q.M.lb=q.M.lb.filter(l=>l.k!=="r"||!q.cities.some(c=>Math.hypot(c.x-l.x,c.y-l.y)<70));return q;};}

// ---------- the coasts ----------
// v: which of the layouts. cl: how high the cliffs between the beaches are, 0 for open sand. The same bunkers as on the Normandy map
const m7_K={
 med:{n:"Mediterranean Coast",ex:"Greece",th:"med",sea:["#1c5c96","#3fb0b4","#2f8c92","#dccb9a","#ab9870"],v:0,cl:1},
 desert:{n:"Desert Coast",ex:"East Libya",th:"desert",sea:["#1c5f92","#4db6b4","#338f94","#e2cd9a","#b89a68"],v:1,cl:0},
 savanna:{n:"East African Coast",ex:"East Africa",th:"savanna",sea:["#1c5c8a","#46aeaa","#2f8a8c","#dcc89a","#a88c60"],v:2,cl:0},
 outback:{n:"Australian Coast",ex:"Northern Australia",th:"outback",sea:["#1c5c8c","#46b0b0","#2f8c92","#e2c08c","#b07a4c"],v:1,cl:1},
 amer:{n:"North American Coast",ex:"Eastern Canada",th:"amer",sea:["#23485c","#5a888c","#426f7a","#c9bb94","#8f8463"],v:0,cl:1},
 asian:{n:"East Asian Coast",ex:"Korea",th:"asian",sea:["#2f5a62","#6f9688","#55807a","#c8b88c","#94835c"],v:2,cl:1},
 arct:{n:"Arctic Coast",ex:"Northwest Russia",th:"arct",sea:["#1d3a4a","#4f7480","#365c6a","#c4ccd0","#8f979a"],v:0,cl:1},
 rain:{n:"Tropical Coast",ex:"Nigeria",th:"jungle",jg:1,v:2},asias:{n:"Monsoon Coast",ex:"Siam",th:"jungle_m7",jg:1,v:1}};
THEMES.m7_arct=Object.assign({},THEMES.snow);THEMES.snow.sea=THEMES.snow.sea||m7_K.arct.sea;for(const k in m7_K){const K=m7_K[k];if(K.sea)THEMES["m7c_"+k]=Object.assign({},THEMES["m7_"+K.th],{sea:K.sea});}
{const{lmk,paint,work,coast,ldef}=m2_H,SZ=[2100,1090,2],BXS=[[440,1050,1650],[460,1040,1640],[430,1060,1660]],LV=[[1,3,2],[2,3,1],[1,3,2]];
 const lay=(b,k,sh0)=>{const K=m7_K[k],rg=m7_RG&&m7_inf(m7_RG)&&m7_inf(m7_RG).coast===k?m7_RG:K.ex,I=m7_inf(rg),C=m7_C[K.th]||m7_C[k]||m7_C.taiga,v=K.v,X=x=>x/(K.jg?2100:b.W),Y=y=>y/b.H;let hh=7;for(const c of rg)hh=(hh*31+c.charCodeAt(0))%9973;const R=mrng(hh);
   const m=m2_of(b.M);if(I.tw)b.M.tw=I.tw;if(b.M.th==="snow"||k==="taiga"||k==="arct")b.M.tw=I.tw==="russia"?"m2_rus":"ardennes";b.M.rg=rg;const N=i=>m7_nm(I,i);let sh;
   if(K.jg){sh=x=>210+13*Math.sin(x*.0096+v)+8*Math.sin(x*.023);ld_coast(b,I.sea,u=>sh(u*b.W));}else{sh=sh0;coast(b,I.sea,sh);}
   b.town(N(0),.5,.48);b.town(N(1),X(v===1?520:470),.46,N(2));b.town(N(3),.36,v===2?.68:.73,N(4));b.town(N(5),.5,.85);b.town(N(6),.11,v===0?.74:.8,N(7));
   const hill=(P,r,h)=>b.mt(r,P.map(p=>[X(p[0]),Y(p[1])]),{h,one:1}),hh2=(i,d)=>(R()-.5)*d;
   // a river to the sea between two beaches, where the climate has water
   if(C.rv&&!K.jg&&k!=="med"){const x=v===2?740:1345,r=b.river("River",22,[[X(x),Y(sh(x)-10)],[X(x+8),Y(330)],[X(x-24),Y(460)],[X(x+16),Y(590)],[X(x-14),Y(720)],[X(x+10),Y(850)],[X(x-6),Y(970)],[X(x),Y(1110)]],{one:1,amp:9,lam:230});for(const[y,t]of[[415,"wood"],[560,"girder"],[700,"wood"],[850,"stone"],[985,"wood"]])b.cross(r,X(x),Y(y),t,{});b.label("River",X(x),Y(640),"r");m.m7r=x;}
   const wet=(x,d)=>m.m7r&&Math.abs(x-m.m7r)<d;
   const HP=[[[250,580],[330,605]],[[800,600],[890,625]],[[1190,650],[1260,665]],[[1500,610],[1590,625]],[[1830,560],[1900,620]],[[930,790],[965,850]],[[480,870],[570,890]],[[1330,900],[1410,925]],[[600,520],[650,545]]],[hr,H0]=C.hl,hz=Math.min(1.5,H0);
   HP.forEach((P,i)=>{if((i+.5)/HP.length>C.hl[2]+.12&&R()>.35||P.some(p=>wet(p[0],95)))return;hill(P.map(p=>[p[0]+hh2(i,30),p[1]+hh2(i,20)]),Math.min(40,hr*.8),hz*(.8+R()*.35));});
   if(!K.jg){const g=v===2?[1315,1385]:[715,785];work(b,"cas",X(g[0]),Y(sh(g[0])+100),{one:1,free:1,tag:"big",v:"coast"});work(b,"cas",X(g[1]),Y(sh(g[1])+100),{one:1,free:1,tag:"big",v:"coast"});for(const x of[g[0]-26,g[1]-34])work(b,"mg",X(x),Y(sh(x)+60),{one:1,free:1});if(K.cl){const c=(g[0]+g[1])/2;m.lowc=[c-110,c+110];b.mt(14,[-100,-66,-33,0,33,66,100].map(d=>[X(c+d),Y(sh(c+d)+9)]),{h:.22,one:1});}
    for(const[x,y]of[[620,470],[1215,480],[390,870]])for(const[dx,dy]of[[0,-24],[-30,18],[30,18]])work(b,"aabat",X(x+dx),Y(y+dy),{one:1,v:"pit",free:1,keep:1});
    for(const[x,y]of[[960,620],[1130,620]])work(b,"tui",X(x),Y(y),{one:1,free:1});}
   if(K.jg){const J=b.M.jg=b.M.jg||{pad:[],af:[],kun:[]};if(k==="asias")for(const[x,y]of[[640,430],[900,620],[1250,440],[1420,620],[300,650],[1180,800],[760,880],[1780,600],[1560,880]])J.pad.push([X(x)*b.W+hh2(0,30),y,100,62,(R()-.5)*.3]);else J.kun.push([b.W*.4,b.H*.58,44],[b.W*.62,b.H*.6,44]);}
   else{paint(b,"strip",X(1580),Y(850),{one:1,w:28,l:220,a:(R()-.5)*.2,clr:100});b.label("Airfield",X(1580),Y(890),"p");if(C.pt&&K.th!=="arct")for(const[x,y]of[[250,470],[900,720],[1200,780],[1560,480],[560,790],[1800,740],[230,860],[840,460]])if(!wet(x,90)&&R()<.8)paint(b,C.pt,X(x),Y(y),{one:1,w:150,h:80});}
   const[,wr,wk]=C.wd,WL=[[90,440,100,560],[560,930,660,950],[1960,440,1985,540],[1010,1000,1120,1020],[240,960,340,985],[1700,970,1800,985],[960,700,1010,715],[1290,980,1400,1000],[600,650,660,665],[1720,680,1770,690],[380,640,420,650],[870,350,905,360],[1240,352,1275,362],[1080,770,1130,785]];let i=0;for(const[x,y,x1,y1]of WL){if(wet(x,60)||wet(x1,60)||i>C.wd[0]+3)continue;b.wood((K.jg?wr:Math.min(wr,34))*(.75+R()*.3),[[X(x),Y(y)],[X(x1),Y(y1)]],{k:wk[i%wk.length],one:1});i++;}
   b.scatter(Math.round(C.sc[0]*1.8),C.sc[1],C.sc[2],{k:C.sc[3],u0:.05,u1:.5,v0:.45,v1:.98});
   if(C.hg)for(const[a,c,d,e]of[[180,480,330,488],[560,570,690,582],[980,690,1120,700],[1480,560,1640,555],[320,790,470,800],[1180,890,1320,900]])b.hedge([[X(a),Y(c)],[X(d),Y(e)]],{one:1});
   for(const L of C.lm||[])lmk(b,L,X(v===2?1180:1170),Y(735),{one:1,w:18,h:18});if(C.dc)for(let j=0;j<16;j++)lmk(b,C.dc,.03+R()*.94,.42+R()*.55,{one:1,free:1,a:R()*6,w:8,h:8});};
 for(const k in m7_K){const K=m7_K[k],BX=BXS[K.v],p=k.length*.7,a=K.cl?9:6,sh=x=>212+a*Math.sin(x*.0102+p)+5*Math.sin(x*.027+p)+BX.reduce((t,q)=>t+8*Math.exp(-Math.pow((x-q)/105,2)),0),I=m7_inf(K.ex);
  ldef("lg_"+k,{gen:k,n:K.n,d:"",th:K.jg?K.th:k==="arct"?"snow":"m7c_"+k,band:[.5,.86],ld:K.jg?"pa":k==="arct"?"su":k==="med"||k==="desert"?"me":"at",h:"A general coast for this part of the world, used where a region has no landing map of its own. The names are those of the region that is attacked. "+((m7_C[K.th]||m7_C.taiga).h)+" The sea is at the top.",mk(b){lay(b,k,sh);},
   ...(K.jg?{jg:1,chest:k==="asias"?350:0,size:{1:[1500,1090,2],2:[1500,1090,2],3:[1500,1090,2],4:[1500,1090,2]}}:{bn:I.b,lvs:BX.map((x,i)=>[LV[K.v][i],[0,190,200,240][LV[K.v][i]],x]),place:m3_place,nm:1,chest:200,city:1,rule:"bigguns",size:{1:SZ,2:SZ,3:SZ,4:SZ}})});}}

// ---------- which region uses which ----------
for(const n in m7_R){const I=m7_inf(n);m3_WMAP[n]=m3_WMAP[n]||"g_"+I.land;if(m7_K[I.coast])LD_OWN[n]="lg_"+I.coast;else if(I.coast==="p")LD_OWN[n]="ld_peleliu";}
// Normandy's and Peleliu's old general coasts keep their ground, but not their names
m6_T.ld_normandy="English Channel|,,|Saint-Laurent,Vierville,Colleville,Formigny,Surrain,Trevieres,Longueville,Mosles";m6_T.ld_peleliu="Philippine Sea|,,|Asias,Ngarekeukl,Ngardololok,Omaok,Kamilianlul,Garekoru,-,--";
for(const n in m7_R){const I=m7_inf(n);if((I.coast==="p"||I.coast==="n")&&!m6_NM[n])m6_NM[n]=I.sea+"|,,|"+I.t.slice(0,8).join(",");}
{const ng=newGame;newGame=function(o){m7_RG=o.ld&&o.ld.rg||o.rg||null;try{const g=ng(o),D=MAPS[o.map];if(g&&D&&D.gen&&o.ld){const I=m7_inf(m7_RG);if(I&&g.ld)g.ld.beaches.forEach((b,i)=>{if(D.bn&&I.b[i])b.n=I.b[i];});}
  if(g&&o.map==="ld_peleliu"&&m7_RG)for(const f of(g.M.jg||{}).af||[])f.n="Airfield";return g;}finally{m7_RG=null;}};
 // in winter the same ground lies under snow
 const mm=mapMake;mapMake=function(id,size){const q=mm(id,size),D=MAPS[id];if(m7_WIN&&D&&D.gen&&m7_C[D.gen]&&m7_C[D.gen].w&&!D.ld){q.M.th="snow";q.M.tw=["east","steppe"].includes(D.gen)?"m2_rus":D.gen==="asian"?"china":"ardennes";}return q;};}
var m7_WIN=0;{const ng=newGame;newGame=function(o){m7_WIN=o.win?1:0;try{return ng(o);}finally{m7_WIN=0;}};}
