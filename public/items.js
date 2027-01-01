// ANA non-football items: cities/landmarks + sea. Photo policy mirrors
// players.js: photo URLs come from the item's own Wikipedia/Wikimedia page
// (identity checked, visually reviewed in labelled panels); items without a
// verified photo keep photo:null and render a clean name card.
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  root.ANA_ITEMS = data;
})(typeof self !== 'undefined' ? self : this, function () {
  // [arabicName, englishName, place, rating, source, photo]
  const cityRaw = [
    ["برج المملكة","Kingdom Centre","الرياض، السعودية",95,"saudi","https://upload.wikimedia.org/wikipedia/commons/d/d5/Kingdom_Center_.jpg"],
    ["برج الفيصلية","Al Faisaliah Tower","الرياض، السعودية",88,"saudi","https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/All_Faisaliah_Tower_Riyadh%2C_2023.jpeg/330px-All_Faisaliah_Tower_Riyadh%2C_2023.jpeg"],
    ["ساعة مكة","Makkah Clock Royal Tower","مكة، السعودية",97,"saudi","https://upload.wikimedia.org/wikipedia/commons/9/95/%D8%A8%D8%B1%D8%AC_%D8%A7%D9%84%D8%B3%D8%A7%D8%B9%D8%A9_%D9%81%D9%8A_%D9%85%D9%83%D8%A9.jpg"],
    ["نافورة جدة","King Fahd's Fountain","جدة، السعودية",90,"saudi","https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/King_Fahd%E2%80%99s_Fountain.jpg/960px-King_Fahd%E2%80%99s_Fountain.jpg"],
    ["العلا والحجر","Hegra","العلا، السعودية",93,"saudi","https://upload.wikimedia.org/wikipedia/commons/c/cf/20141006_143132_resized.jpg"],
    ["حي الطريف بالدرعية","At-Turaif","الدرعية، السعودية",89,"saudi","https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/At-Turaif_District_in_ad-Dir%27iyah_%287%29.jpg/1280px-At-Turaif_District_in_ad-Dir%27iyah_%287%29.jpg"],
    ["إثراء","Ithra","الظهران، السعودية",87,"saudi","https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/King_Abdulaziz_Center_for_World_Culture_%28Ithra%29_%28cropped%29.png/960px-King_Abdulaziz_Center_for_World_Culture_%28Ithra%29_%28cropped%29.png"],
    ["برج المجدول","Al Majdoul Tower","الرياض، السعودية",83,"saudi","https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Majdoul_Tower_Riyadh%2C_2023.jpg/960px-Majdoul_Tower_Riyadh%2C_2023.jpg"],
    ["قصر المصمك","Al Masmak Palace","الرياض، السعودية",82,"saudi","https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Masmak_castle.jpg/500px-Masmak_castle.jpg"],
    ["مسجد قباء","Quba Mosque","المدينة، السعودية",88,"saudi","https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Quba_Mosque_Full_Picture_%282024%29.jpg/960px-Quba_Mosque_Full_Picture_%282024%29.jpg"],
    ["جبل أحد","Mount Uhud","المدينة، السعودية",84,"saudi","https://upload.wikimedia.org/wikipedia/commons/e/e3/Jabal-e-Uhud.jpg"],
    ["برج المياه بالخبر","Khobar Water Tower","الخبر، السعودية",78,"saudi","https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Khobar_water_tower.jpg/1280px-Khobar_water_tower.jpg"],
    ["مكتبة الملك فهد الوطنية","King Fahd National Library","الرياض، السعودية",79,"saudi","https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/King_Fahad_Library.jpg/960px-King_Fahad_Library.jpg"],
    ["وادي حنيفة","Wadi Hanifa","الرياض، السعودية",76,"saudi","https://commons.wikimedia.org/wiki/Special:FilePath/Lake%20at%20Wadi%20Hanifah%20(5218227168).jpg?width=800"],
    ["سد وادي نمار","Wadi Namar Dam","الرياض، السعودية",74,"saudi","https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/%D8%B3%D8%AF_%D9%86%D9%85%D8%A7%D8%B1.jpg/960px-%D8%B3%D8%AF_%D9%86%D9%85%D8%A7%D8%B1.jpg"],
    ["منتزه الملك عبدالله","King Abdullah Park","الرياض، السعودية",72,"saudi","https://livelovesaudi.net/uploads/1786032363371-14411e41.webp"],
    ["جدة التاريخية (البلد)","Historic Jeddah (Al-Balad)","جدة، السعودية",90,"saudi","https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Old_Jeddah_%28Al_Balad%29_architecture_3_Feb_2022.jpg/960px-Old_Jeddah_%28Al_Balad%29_architecture_3_Feb_2022.jpg"],
    ["قرية رجال ألمع","Rijal Almaa","عسير، السعودية",86,"saudi","https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Rijal_Almaa_village_2021.jpg/960px-Rijal_Almaa_village_2021.jpg"],
    ["قصر المربع","Murabba Palace","الرياض، السعودية",86,"saudi","https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Murabba_Palace_%281%29.jpg/960px-Murabba_Palace_%281%29.jpg"],
    ["بيت نصيف","Naseef House","جدة، السعودية",85,"saudi","https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Naseef_House%2C_Old_Jeddah_8.jpg/960px-Naseef_House%2C_Old_Jeddah_8.jpg"],
    ["قصر شبرا","Shubra Palace","الطائف، السعودية",84,"saudi","https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/%D9%82%D8%B5%D8%B1_%D8%B4%D8%A8%D8%B1%D8%A7.jpg/960px-%D9%82%D8%B5%D8%B1_%D8%B4%D8%A8%D8%B1%D8%A7.jpg"],
    ["سوق عكاظ","Souq Okaz","الطائف، السعودية",84,"saudi","https://saudipedia.com/var/site/storage/images/7/4/2/9/5949247-1-ara-SA/70cf66844fd9-65041.jpg"],
    ["برج خليفة","Burj Khalifa","دبي، الإمارات",99,"gulf","https://upload.wikimedia.org/wikipedia/en/thumb/9/93/Burj_Khalifa.jpg/330px-Burj_Khalifa.jpg"],
    ["برج العرب","Burj Al Arab","دبي، الإمارات",94,"gulf","https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Burj_Al_Arab_and_Jumeirah_Beach_%289601659067%29.jpg/960px-Burj_Al_Arab_and_Jumeirah_Beach_%289601659067%29.jpg"],
    ["متحف المستقبل","Museum of the Future","دبي، الإمارات",92,"gulf","https://upload.wikimedia.org/wikipedia/en/thumb/8/8c/Museum_of_the_future%2C_Dubai.jpeg/500px-Museum_of_the_future%2C_Dubai.jpeg"],
    ["نخلة جميرا","Palm Jumeirah","دبي، الإمارات",91,"gulf","https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Artificial_Archipelagos%2C_Dubai%2C_United_Arab_Emirates_ISS022-E-024940_lrg_%28cropped%29.jpg/960px-Artificial_Archipelagos%2C_Dubai%2C_United_Arab_Emirates_ISS022-E-024940_lrg_%28cropped%29.jpg"],
    ["برواز دبي","Dubai Frame","دبي، الإمارات",88,"gulf","https://upload.wikimedia.org/wikipedia/commons/2/20/190410_Dubai_Frame.jpg"],
    ["أبراج الكويت","Kuwait Towers","مدينة الكويت، الكويت",89,"gulf","https://upload.wikimedia.org/wikipedia/en/8/8c/Kuwait_Towers_RB.jpg"],
    ["جامع الشيخ زايد","Sheikh Zayed Grand Mosque","أبوظبي، الإمارات",93,"gulf","https://upload.wikimedia.org/wikipedia/ar/2/25/%D9%85%D8%B3%D8%AC%D8%AF-%D8%A7%D9%84%D8%B4%D9%8A%D8%AE-%D8%B2%D8%A7%D9%8A%D8%AF-%D8%A3%D8%A8%D9%88%D8%B8%D8%A8%D9%8A1.jpg"],
    ["متحف اللوفر أبوظبي","Louvre Abu Dhabi","أبوظبي، الإمارات",87,"gulf","https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/LouvreAD_tree.jpg/960px-LouvreAD_tree.jpg"],
    ["متحف الفن الإسلامي","Museum of Islamic Art","الدوحة، قطر",88,"gulf","https://thumb.wikimedia.org/wikipedia/en/thumb/c/c7/Museum_of_Islamic_Art_in_Doha%2C_Qatar_%2832673171432%29.jpg/960px-Museum_of_Islamic_Art_in_Doha%2C_Qatar_%2832673171432%29.jpg"],
    ["متحف قطر الوطني","National Museum of Qatar","الدوحة، قطر",86,"gulf","https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/View_of_the_National_Museum_of_Qatar_in_2021.jpg/1280px-View_of_the_National_Museum_of_Qatar_in_2021.jpg"],
    ["اللؤلؤة قطر","The Pearl Qatar","الدوحة، قطر",84,"gulf","https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Pearl-Qatar_Doha_Qatar_11Nov2017_SkySat.jpg/500px-Pearl-Qatar_Doha_Qatar_11Nov2017_SkySat.jpg"],
    ["مركز البحرين التجاري العالمي","Bahrain World Trade Center","المنامة، البحرين",85,"gulf","https://upload.wikimedia.org/wikipedia/commons/f/f2/Bahrain_World_trade_Center_.jpg"],
    ["جامع السلطان قابوس الأكبر","Sultan Qaboos Grand Mosque","مسقط، عُمان",88,"gulf","https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Sultan_Qaboos_Grand_Mosque_-_Outside.jpg/960px-Sultan_Qaboos_Grand_Mosque_-_Outside.jpg"],
    ["دار الأوبرا السلطانية مسقط","Royal Opera House Muscat","مسقط، عُمان",84,"gulf","https://upload.wikimedia.org/wikipedia/commons/b/b3/Opera_house_Muscat.jpg"],
    ["برج إيفل","Eiffel Tower","باريس، فرنسا",96,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Eiffel_Tower_%2872_names%29.jpg/1280px-Eiffel_Tower_%2872_names%29.jpg"],
    ["أهرامات الجيزة","Pyramids of Giza","الجيزة، مصر",97,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/%D8%B5%D8%AD%D8%B1%D8%A7%D8%A1_%D8%A7%D9%84%D8%A7%D9%87%D8%B1%D8%A7%D9%85%D8%A7%D8%AA.jpg/1280px-%D8%B5%D8%AD%D8%B1%D8%A7%D8%A1_%D8%A7%D9%84%D8%A7%D9%87%D8%B1%D8%A7%D9%85%D8%A7%D8%AA.jpg"],
    ["تاج محل","Taj Mahal","أغرا، الهند",95,"world","https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/960px-Taj_Mahal_%28Edited%29.jpeg"],
    ["تمثال الحرية","Statue of Liberty","نيويورك، أمريكا",94,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/New_York_City_%28New_York%2C_USA%29%2C_Statue_of_Liberty_--_2012_--_6673.jpg/960px-New_York_City_%28New_York%2C_USA%29%2C_Statue_of_Liberty_--_2012_--_6673.jpg"],
    ["ساعة بيغ بن","Elizabeth Tower","لندن، بريطانيا",92,"world","https://upload.wikimedia.org/wikipedia/commons/4/43/Big-ben-1143631_960_720.jpg"],
    ["الكولوسيوم","Colosseum","روما، إيطاليا",93,"world","https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Colosseum_exterior%2C_inner_and_outer_wall_AvL.jpg/960px-Colosseum_exterior%2C_inner_and_outer_wall_AvL.jpg"],
    ["سور الصين العظيم","Great Wall of China","الصين",96,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/The_Great_Wall_of_China_-_Badaling.jpg/500px-The_Great_Wall_of_China_-_Badaling.jpg"],
    ["دار أوبرا سيدني","Sydney Opera House","سيدني، أستراليا",91,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Sydney_Opera_House%2C_botanic_gardens_1.jpg/960px-Sydney_Opera_House%2C_botanic_gardens_1.jpg"],
    ["تمثال المسيح الفادي","Christ the Redeemer","ريو دي جانيرو، البرازيل",90,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Cristo_Redentor_-_Rio_de_Janeiro_-_20230321174546.jpg/960px-Cristo_Redentor_-_Rio_de_Janeiro_-_20230321174546.jpg"],
    ["ماتشو بيتشو","Machu Picchu","بيرو",93,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/80_-_Machu_Picchu_-_Juin_2009_-_edit.jpg/960px-80_-_Machu_Picchu_-_Juin_2009_-_edit.jpg"],
    ["البتراء","Petra","الأردن",94,"world","https://upload.wikimedia.org/wikipedia/commons/5/56/Petra%2C_Jordan_-The_Treasury.JPG"],
    ["آيا صوفيا","Hagia Sophia","إسطنبول، تركيا",92,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Aya_Sophia_%287144824757%29_%28cropped%29.jpg/960px-Aya_Sophia_%287144824757%29_%28cropped%29.jpg"],
    ["ساغرادا فاميليا","Sagrada Familia","برشلونة، إسبانيا",90,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/ES-BCN-sagr-fam-01.jpg/960px-ES-BCN-sagr-fam-01.jpg"],
    ["برج سي إن","CN Tower","تورونتو، كندا",88,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/CN_Tower_from_Puente_de_Luz%2C_Toronto%2C_Ontario%2C_2025-08-25_01.jpg/250px-CN_Tower_from_Puente_de_Luz%2C_Toronto%2C_Ontario%2C_2025-08-25_01.jpg"],
    ["مبنى إمباير ستيت","Empire State Building","نيويورك، أمريكا",90,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/NYC_Empire_State_Building.jpg/500px-NYC_Empire_State_Building.jpg"],
    ["جسر البوابة الذهبية","Golden Gate Bridge","سان فرانسيسكو، أمريكا",89,"world","https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Golden_Gate_Bridge_as_seen_from_Marshall%E2%80%99s_Beach%2C_March_2018.jpg/960px-Golden_Gate_Bridge_as_seen_from_Marshall%E2%80%99s_Beach%2C_March_2018.jpg"],
    ["جبل فوجي","Mount Fuji","اليابان",91,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Mount_Fuji_from_Hotel_Mt_Fuji_1995-2-7.jpg/500px-Mount_Fuji_from_Hotel_Mt_Fuji_1995-2-7.jpg"],
    ["سانتوريني","Santorini","اليونان",87,"world","https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Oia_sunset_-_panoramio_%282%29.jpg/960px-Oia_sunset_-_panoramio_%282%29.jpg"],
    ["قلعة نويشفانشتاين","Neuschwanstein Castle","ألمانيا",88,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Schwangau_-_Schloss_Neuschwanstein_(b).JPG/1280px-Schwangau_-_Schloss_Neuschwanstein_(b).JPG"],
    ["أنغكور وات","Angkor Wat","كمبوديا",92,"world","https://upload.wikimedia.org/wikipedia/commons/4/44/Ankor_Wat_temple.jpg"],
    ["كاتدرائية القديس باسيل","Saint Basil's Cathedral","موسكو، روسيا",89,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/0184_-_Moskau_2015_-_Basilius_Kathedrale_%2826398386075%29.jpg/960px-0184_-_Moskau_2015_-_Basilius_Kathedrale_%2826398386075%29.jpg"],
    ["برج بيزا المائل","Leaning Tower of Pisa","بيزا، إيطاليا",85,"world","https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Campanile_D%C3%B4me_-_Pise_%28IT52%29_-_2022-08-31_-_20.jpg/250px-Campanile_D%C3%B4me_-_Pise_%28IT52%29_-_2022-08-31_-_20.jpg"],
  ];
  // [arabicName, englishName, rating, kind, photo]
  const seaRaw = [
    ["الحوت الأزرق","Blue whale",97,"creatures","https://upload.wikimedia.org/wikipedia/commons/0/06/Blue_Whale_001_body_bw.jpg"],
    ["القرش الأبيض الكبير","Great white shark",95,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Great_White_Shark_%2814730813907%29.jpg/960px-Great_White_Shark_%2814730813907%29.jpg"],
    ["الحوت القاتل","Orca",93,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/DSC09187_-_Killer_Whale_%2837049851652%29.jpg/1280px-DSC09187_-_Killer_Whale_%2837049851652%29.jpg"],
    ["قرش الحوت","Whale shark",92,"creatures","https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Similan_Dive_Center_-_great_whale_shark.jpg/960px-Similan_Dive_Center_-_great_whale_shark.jpg"],
    ["الأخطبوط العملاق","Giant Pacific octopus",90,"creatures","https://upload.wikimedia.org/wikipedia/commons/0/0b/Enteroctopus_dolfeini.jpg"],
    ["شيطان البحر","Manta ray",89,"creatures","https://upload.wikimedia.org/wikipedia/commons/d/df/Manta_birostris-Thailand4.jpg"],
    ["الدلفين","Bottlenose dolphin",88,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Tursiops_truncatus_01-cropped.jpg/1280px-Tursiops_truncatus_01-cropped.jpg"],
    ["الشعاب المرجانية","Coral reef",88,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Coral_reefs_with_fishes.JPG/960px-Coral_reefs_with_fishes.JPG"],
    ["قرش المطرقة","Hammerhead shark",87,"creatures","https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Scalloped_Hammerhead_Shark_Sphyrna_Lewini_%28226845659%29.jpeg/960px-Scalloped_Hammerhead_Shark_Sphyrna_Lewini_%28226845659%29.jpeg"],
    ["السلحفاة البحرية","Green sea turtle",86,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Green_sea_turtle_%28Chelonia_mydas%29_Moorea.jpg/1280px-Green_sea_turtle_%28Chelonia_mydas%29_Moorea.jpg"],
    ["حوت النروال","Narwhal",85,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Narwhal.jpg/500px-Narwhal.jpg"],
    ["البطريق الإمبراطور","Emperor penguin",84,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Emperor_penguins_%281%29.jpg/1280px-Emperor_penguins_%281%29.jpg"],
    ["سمكة أبو الشص","Anglerfish",84,"creatures","https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/BMC_-_Melanocetidae-Melanocetus.eustales.jpg/960px-BMC_-_Melanocetidae-Melanocetus.eustales.jpg"],
    ["محارة اللؤلؤ","Pearl oyster",83,"creatures","https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Ostra_perla_de_labios_negros_%28Pinctada_margaritifera%29%2C_Zanz%C3%ADbar%2C_Tanzania%2C_2024-06-01%2C_DD_44.jpg/1280px-Ostra_perla_de_labios_negros_%28Pinctada_margaritifera%29%2C_Zanz%C3%ADbar%2C_Tanzania%2C_2024-06-01%2C_DD_44.jpg"],
    ["قنديل البحر","Jellyfish",80,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Moon_jellyfish_at_Gota_Sagher.JPG/500px-Moon_jellyfish_at_Gota_Sagher.JPG"],
    ["فقمة البحر","Harbor seal",79,"creatures","https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Harbor_seal_yawning%2C_Children%27s_Pool_Beach%2C_San_Diego%2C_California.jpg/1280px-Harbor_seal_yawning%2C_Children%27s_Pool_Beach%2C_San_Diego%2C_California.jpg"],
    ["حصان البحر","Seahorse",78,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Seahorse_-_Hippocampus_%281535875227%29.jpg/500px-Seahorse_-_Hippocampus_%281535875227%29.jpg"],
    ["السلطعون الملكي","Red king crab",77,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Paralithodes_camtschaticus%2C_1.jpg/1280px-Paralithodes_camtschaticus%2C_1.jpg"],
    ["سمكة المهرج","Clownfish",76,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Common_clownfish.jpg/1280px-Common_clownfish.jpg"],
    ["الكركند","Lobster",75,"creatures","https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/American_lobster%2C_Homarus_americanus_in_Newfoundland%2C_Canada_%2820563012093%29.jpg/1280px-American_lobster%2C_Homarus_americanus_in_Newfoundland%2C_Canada_%2820563012093%29.jpg"],
    ["نجم البحر","Starfish",72,"creatures","https://upload.wikimedia.org/wikipedia/commons/0/0d/Starfish.jpg"],
    ["تيتانيك","RMS Titanic",94,"ships","https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/RMS_Titanic_3_%28cropped_to_ship%29.jpg/960px-RMS_Titanic_3_%28cropped_to_ship%29.jpg"],
    ["حاملة الطائرات","USS Nimitz",93,"ships","https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/The_aircraft_carrier_USS_Nimitz_%28CVN_68%29_transits_the_Indian_Ocean_June_11%2C_2013_130611-N-GA424-004.jpg/1280px-The_aircraft_carrier_USS_Nimitz_%28CVN_68%29_transits_the_Indian_Ocean_June_11%2C_2013_130611-N-GA424-004.jpg"],
    ["جزر المالديف","Maldives",92,"ships","https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Maldives_-_aerial_view3.jpg/1280px-Maldives_-_aerial_view3.jpg"],
    ["بورا بورا","Bora Bora",91,"ships","https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Boraboraluft.jpg/1280px-Boraboraluft.jpg"],
    ["أكبر سفينة سياحية","Icon of the Seas",91,"ships","https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Icon_of_the_Seas_%28kahunapulej%29.jpg/1280px-Icon_of_the_Seas_%28kahunapulej%29.jpg"],
    ["كوين ماري 2","Queen Mary 2",90,"ships","https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Queen_Mary_2_%C3%A0_Qu%C3%A9bec_%282017-09-28%29.jpg/1280px-Queen_Mary_2_%C3%A0_Qu%C3%A9bec_%282017-09-28%29.jpg"],
    ["منارة الإسكندرية","Lighthouse of Alexandria",90,"ships","https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Lighthouse_-_Thiersch.png/1280px-Lighthouse_-_Thiersch.png"],
    ["الغواصة","Submarine",89,"ships","https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/US_Navy_060215-N-9500T-045_The_Los_Angeles-class_fast_attack_submarine_USS_Asheville_%28SSN_758%29%2C_gets_underway_in_preparation_of_conducting_high-speed_surface_drills_off_the_coast_of_Southern_California.jpg/1280px-thumbnail.jpg"],
    ["اليخت الفاخر","Superyacht",86,"ships","https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Enigma%2C_Mallorca_2006_-_front_view.jpg/1280px-Enigma%2C_Mallorca_2006_-_front_view.jpg"],
    ["جزر فرسان","Farasan Islands",85,"ships","https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/SDKKEJ.jpg/1280px-SDKKEJ.jpg"],
    ["صندوق الكنز","Treasure chest",84,"ships","https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Treasurchest.svg/1280px-Treasurchest.svg.png"],
    ["المنارة","Lighthouse",82,"ships","https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Faro_Cabo_de_Creus.jpg/960px-Faro_Cabo_de_Creus.jpg"],
    ["الغواص","Scuba diver",82,"ships","https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Acropora_and_Diver.jpg/1280px-Acropora_and_Diver.jpg"],
    ["سفينة الحاويات","Container ship",81,"ships","https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Hanjin_Greece_%28ship%2C_2011%29_001.jpg/500px-Hanjin_Greece_%28ship%2C_2011%29_001.jpg"],
    ["السفينة الشراعية","Dhow",80,"ships","https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Dhow_Indian_Ocean.jpg/500px-Dhow_Indian_Ocean.jpg"],
    ["لوح ركوب الأمواج","Surfboard",76,"ships","https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/The_Surfboards_%288422914814%29.jpg/500px-The_Surfboards_%288422914814%29.jpg"],
    ["قارب الصيد","Fishing boat",74,"ships","https://upload.wikimedia.org/wikipedia/commons/4/44/Small_Fishing_Boat_In_North_Sea.jpg"],
    ["المرساة","Ship anchor",73,"ships","https://upload.wikimedia.org/wikipedia/commons/1/1f/AnclaMarEgeo.jpg"],
    ["قارب التجديف","Rowboat",70,"ships","https://upload.wikimedia.org/wikipedia/commons/f/fb/Rowboat_with_oars.jpg"],
  ];
  const CITY_CATS = {
    saudi: { label: 'معالم السعودية', color: '#b45309', color2: '#451a03' },
    gulf:  { label: 'معالم الخليج',   color: '#a16207', color2: '#422006' },
    world: { label: 'معالم العالم',   color: '#92400e', color2: '#3b1402' },
  };
  const SEA_CATS = {
    creatures: { label: 'مخلوقات البحر', color: '#0369a1', color2: '#082f49' },
    ships:     { label: 'سفن وجزر',      color: '#0e7490', color2: '#083344' },
  };
  const cities = cityRaw.map((r, i) => ({
    id: 1001 + i, kind: 'cities', name: r[0], en: r[1], sub: r[2],
    rating: r[3], cat: r[4], source: r[4], photo: r[5],
  }));
  const sea = seaRaw.map((r, i) => ({
    id: 2001 + i, kind: 'sea', name: r[0], en: r[1],
    sub: '', rating: r[2], cat: r[3], source: r[3], photo: r[4],
  }));
  const MODES = {
    football: { id: 'football', label: 'كورة', teamLabel: 'اسم فريقك', noun: 'لاعب', countLabel: 'لاعبين' },
    cities:   { id: 'cities', label: 'مدن ومعالم', teamLabel: 'اسم مدينتك', noun: 'معلم', countLabel: 'معالم' },
    sea:      { id: 'sea', label: 'بحر', teamLabel: 'اسم سفينتك', noun: 'عنصر', countLabel: 'عناصر' },
  };
  const MODE_POOLS = {
    cities: [
      { id: 'saudi', label: 'السعودية' }, { id: 'gulf', label: 'الخليج' },
      { id: 'world', label: 'العالم' }, { id: 'random', label: 'عشوائي' },
    ],
    sea: [
      { id: 'creatures', label: 'مخلوقات البحر' }, { id: 'ships', label: 'سفن وجزر' },
      { id: 'random', label: 'الكل' },
    ],
  };
  function modeItems(mode, poolId) {
    const all = mode === 'cities' ? cities : mode === 'sea' ? sea : [];
    if (!poolId || poolId === 'random') return all.slice();
    return all.filter(x => x.source === poolId);
  }
  return { cities, sea, CITY_CATS, SEA_CATS, MODES, MODE_POOLS, modeItems };
});
