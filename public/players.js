// ANA player pool. Photo policy: most photo URLs were taken from that
// player's own Wikipedia/Wikidata page; the last 17 (no free photo exists
// there) come from named sports sources (see per-line source) whose page
// identifies the player. Every photo was visually reviewed in labelled
// contact sheets; never use a doubtful image (namesakes included, e.g.
// Mohammed Noor the Saudi footballer, Pablo Barrios not Wilmar Barrios).
// All 316 players have a photo. Some of the last 17 are non-free press
// photos: revisit rights if the game grows or becomes a subscription.
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  root.ANA_PLAYERS = data;
})(typeof self !== 'undefined' ? self : this, function () {
  // [arabicName, englishName, position, rating, category, pools]
  // position: GK | DEF | MID | FWD
  // category drives card colour: icon, legend, saudi, england, spain, italy,
  // germany, france, asia, europe
  const raw = [
    // ---- Icons & legends (Europe / world) ----
    ['ميسي','Lionel Messi','FWD',99,'legend','europe spain'],
    ['كريستيانو رونالدو','Cristiano Ronaldo','FWD',98,'legend','europe saudi'],
    ['نيمار','Neymar','FWD',94,'legend','europe'],
    ['بيليه','Pelé','FWD',97,'icon','europe'],
    ['مارادونا','Diego Maradona','MID',97,'icon','europe italy'],
    ['رونالدو نازاريو','Ronaldo Nazário','FWD',96,'icon','europe spain italy'],
    ['زيدان','Zinedine Zidane','MID',96,'icon','europe spain france'],
    ['رونالدينيو','Ronaldinho','MID',95,'icon','europe spain'],
    ['كرويف','Johan Cruyff','FWD',96,'icon','europe spain'],
    ['بيكنباور','Franz Beckenbauer','DEF',95,'icon','europe germany'],
    ['مالديني','Paolo Maldini','DEF',95,'icon','europe italy'],
    ['تشافي','Xavi','MID',93,'legend','europe spain'],
    ['إنييستا','Andrés Iniesta','MID',94,'legend','europe spain'],
    ['كاكا','Kaká','MID',93,'legend','europe italy spain'],
    ['هنري','Thierry Henry','FWD',94,'legend','europe england spain france'],
    ['إبراهيموفيتش','Zlatan Ibrahimović','FWD',93,'legend','europe italy spain france england'],
    ['مودريتش','Luka Modrić','MID',92,'legend','europe spain'],
    ['كروس','Toni Kroos','MID',91,'legend','europe germany spain'],
    ['بوفون','Gianluigi Buffon','GK',94,'legend','europe italy france'],
    ['كاسياس','Iker Casillas','GK',93,'legend','europe spain'],
    ['نوير','Manuel Neuer','GK',92,'legend','europe germany'],
    ['راموس','Sergio Ramos','DEF',92,'legend','europe spain france'],
    ['بيكيه','Gerard Piqué','DEF',90,'legend','europe spain england'],
    ['ألفيس','Dani Alves','DEF',91,'legend','europe spain italy france'],
    ['مارسيلو','Marcelo','DEF',90,'legend','europe spain'],
    ['بيرلو','Andrea Pirlo','MID',93,'legend','europe italy'],
    ['توتي','Francesco Totti','FWD',93,'legend','europe italy'],
    ['ديل بييرو','Alessandro Del Piero','FWD',92,'legend','europe italy'],
    ['روني','Wayne Rooney','FWD',92,'legend','europe england'],
    ['جيرارد','Steven Gerrard','MID',92,'legend','europe england'],
    ['لامبارد','Frank Lampard','MID',91,'legend','europe england'],
    ['شيفشينكو','Andriy Shevchenko','FWD',92,'legend','europe italy england'],
    ['فان باستن','Marco van Basten','FWD',94,'icon','europe italy'],
    ['غوليت','Ruud Gullit','MID',93,'icon','europe italy'],
    ['إيتو','Samuel Eto\'o','FWD',92,'legend','europe spain italy england'],
    ['دروغبا','Didier Drogba','FWD',91,'legend','europe england france'],
    ['ريبيري','Franck Ribéry','MID',91,'legend','europe germany france'],
    ['روبن','Arjen Robben','MID',92,'legend','europe germany spain england'],
    ['بيل','Gareth Bale','FWD',91,'legend','europe england spain'],
    ['أغويرو','Sergio Agüero','FWD',92,'legend','europe england spain'],
    ['سواريز','Luis Suárez','FWD',93,'legend','europe spain england'],
    ['ليفاندوفسكي','Robert Lewandowski','FWD',93,'legend','europe germany spain'],
    ['بنزيما','Karim Benzema','FWD',93,'legend','europe spain saudi france'],
    ['كانتي','N\'Golo Kanté','MID',90,'legend','europe england france saudi'],
    ['بوغبا','Paul Pogba','MID',89,'legend','europe england italy france'],
    ['هازارد','Eden Hazard','MID',90,'legend','europe england spain france'],
    ['أوزيل','Mesut Özil','MID',90,'legend','europe germany spain england'],
    ['دي ماريا','Ángel Di María','MID',90,'legend','europe spain england france italy'],
    ['كافاني','Edinson Cavani','FWD',90,'legend','europe france italy england spain'],
    ['فالكاو','Radamel Falcao','FWD',89,'legend','europe spain france england'],
    // ---- Saudi legends & Saudi league ----
    ['محمد نور','Mohammad Noor','MID',88,'legend','saudi asia'],
    ['سامي الجابر','Sami Al-Jaber','FWD',88,'legend','saudi asia'],
    ['ماجد عبدالله','Majed Abdullah','FWD',89,'legend','saudi asia'],
    ['يوسف الثنيان','Yousuf Al-Thunayan','MID',87,'legend','saudi asia'],
    ['محمد الدعيع','Mohamed Al-Deayea','GK',88,'legend','saudi asia'],
    ['حسين عبدالغني','Hussein Abdulghani','DEF',85,'legend','saudi asia'],
    ['نواف التمياط','Nawaf Al-Temyat','MID',86,'legend','saudi asia'],
    ['سالم الدوسري','Salem Al-Dawsari','MID',88,'saudi','saudi asia'],
    ['فراس البريكان','Firas Al-Brikan','FWD',85,'saudi','saudi asia'],
    ['عبدالله الحمدان','Abdullah Al-Hamdan','FWD',82,'saudi','saudi asia'],
    ['صالح الشهري','Saleh Al-Shehri','FWD',83,'saudi','saudi asia'],
    ['محمد كنو','Mohamed Kanno','MID',84,'saudi','saudi asia'],
    ['عبدالإله المالكي','Abdulelah Al-Malki','MID',82,'saudi','saudi asia'],
    ['سلطان الغنام','Sultan Al-Ghannam','DEF',83,'saudi','saudi asia'],
    ['علي البليهي','Ali Al-Bulayhi','DEF',84,'saudi','saudi asia'],
    ['حسان تمبكتي','Hassan Tambakti','DEF',83,'saudi','saudi asia'],
    ['محمد العويس','Mohammed Al-Owais','GK',84,'saudi','saudi asia'],
    ['نواف العقيدي','Nawaf Al-Aqidi','GK',82,'saudi','saudi asia'],
    ['فيصل الغامدي','Faisal Al-Ghamdi','MID',80,'saudi','saudi asia'],
    ['مصعب الجوير','Musab Al-Juwayr','MID',81,'saudi','saudi asia'],
    ['عبدالرحمن غريب','Abdulrahman Ghareeb','MID',82,'saudi','saudi asia'],
    ['أيمن يحيى','Ayman Yahya','MID',81,'saudi','saudi asia'],
    ['هارون كمارا','Haroune Camara','FWD',80,'saudi','saudi asia'],
    ['سعود عبدالحميد','Saud Abdulhamid','DEF',83,'saudi','saudi asia europe italy'],
    ['متعب الحربي','Moteb Al-Harbi','DEF',81,'saudi','saudi asia'],
    ['جهاد ذكري','Jehad Thakri','DEF',80,'saudi','saudi asia'],
    ['زياد الجهني','Ziyad Al-Johani','MID',80,'saudi','saudi asia'],
    ['محمد أبو الشامات','Mohammed Abu Al-Shamat','DEF',80,'saudi','saudi asia'],
    ['عبدالله الخيبري','Abdullah Al-Khaibari','MID',81,'saudi','saudi asia'],
    ['خالد الغنام','Khalid Al-Ghannam','MID',80,'saudi','saudi asia'],
    ['راغد النجار','Raghed Al-Najjar','GK',79,'saudi','saudi asia'],
    ['محمد اليامي','Mohammed Al-Yami','GK',80,'saudi','saudi asia'],
    ['عون السلولي','Awn Al-Saluli','DEF',79,'saudi','saudi asia'],
    ['وليد الأحمد','Waleed Al-Ahmad','DEF',79,'saudi','saudi asia'],
    ['أحمد الغامدي','Ahmed Al-Ghamdi','MID',80,'saudi','saudi asia'],
    ['عبدالعزيز العثمان','Abdulaziz Al-Othman','MID',78,'saudi','saudi asia'],
    // ---- Asia ----
    ['سون هيونغ مين','Son Heung-min','FWD',90,'asia','asia europe england'],
    ['كوبو','Takefusa Kubo','MID',85,'asia','asia europe spain'],
    ['ميتوما','Kaoru Mitoma','MID',86,'asia','asia europe england'],
    ['إندو','Wataru Endo','MID',83,'asia','asia europe england germany'],
    ['كيم مين جاي','Kim Min-jae','DEF',87,'asia','asia europe germany italy'],
    ['لي كانغ إن','Lee Kang-in','MID',85,'asia','asia europe france spain'],
    ['هوانغ هي تشان','Hwang Hee-chan','FWD',83,'asia','asia europe england germany'],
    ['توميناغا','Tomiyasu Takehiro','DEF',83,'asia','asia europe england italy'],
    ['أكبر عفيف','Akram Afif','FWD',86,'asia','asia'],
    ['المعز علي','Almoez Ali','FWD',83,'asia','asia'],
    ['مهدي طارمي','Mehdi Taremi','FWD',86,'asia','asia europe italy'],
    ['سردار آزمون','Sardar Azmoun','FWD',84,'asia','asia europe germany italy'],
    ['علي رضا جهانبخش','Alireza Jahanbakhsh','MID',82,'asia','asia europe england'],
    ['موسى التعمري','Mousa Al-Tamari','MID',83,'asia','asia europe france'],
    ['عمر خريبين','Omar Khribin','FWD',82,'asia','asia'],
    ['أيمن حسين','Aymen Hussein','FWD',82,'asia','asia'],
    ['علي الحمادي','Ali Al-Hamadi','FWD',80,'asia','asia europe england'],
    ['زيدان إقبال','Zidane Iqbal','MID',79,'asia','asia europe'],
    ['أوميد إبراهيمي','Omid Ebrahimi','MID',80,'asia','asia'],
    ['سعيد عزت اللهي','Saeid Ezatolahi','MID',80,'asia','asia europe'],
    ['هيديماسا موريتا','Hidemasa Morita','MID',83,'asia','asia europe'],
    ['دايتشي كامادا','Daichi Kamada','MID',84,'asia','asia europe england italy germany'],
    ['ريتسو دوان','Ritsu Doan','MID',84,'asia','asia europe germany'],
    ['أو هيون غيو','Oh Hyeon-gyu','FWD',80,'asia','asia europe'],
    ['تشو غوي سونغ','Cho Gue-sung','FWD',81,'asia','asia europe'],
    ['حسن الهيدوس','Hassan Al-Haydos','MID',81,'asia','asia'],
    ['عبدالعزيز حاتم','Abdulaziz Hatem','MID',79,'asia','asia'],
    ['يزن النعيمات','Yazan Al-Naimat','FWD',80,'asia','asia'],
    ['نزار الرشدان','Nizar Al-Rashdan','MID',78,'asia','asia'],
    ['إبراهيم بايش','Ibrahim Bayesh','MID',79,'asia','asia'],
    // ---- England ----
    ['هالاند','Erling Haaland','FWD',96,'england','england europe'],
    ['صلاح','Mohamed Salah','FWD',94,'england','england europe italy'],
    ['دي بروين','Kevin De Bruyne','MID',92,'england','england europe italy'],
    ['ساكا','Bukayo Saka','MID',90,'england','england europe'],
    ['بالمر','Cole Palmer','MID',90,'england','england europe'],
    ['فودين','Phil Foden','MID',89,'england','england europe'],
    ['رودري','Rodri','MID',93,'england','england europe spain'],
    ['رايس','Declan Rice','MID',90,'england','england europe'],
    ['أوديغارد','Martin Ødegaard','MID',90,'england','england europe spain'],
    ['برونو فيرنانديز','Bruno Fernandes','MID',89,'england','england europe italy'],
    ['واتكينز','Ollie Watkins','FWD',87,'england','england europe'],
    ['إيزاك','Alexander Isak','FWD',90,'england','england europe spain germany'],
    ['فان دايك','Virgil van Dijk','DEF',92,'england','england europe'],
    ['صاليبا','William Saliba','DEF',89,'england','england europe france'],
    ['غابرييل','Gabriel Magalhães','DEF',88,'england','england europe'],
    ['دياز','Rúben Dias','DEF',89,'england','england europe'],
    ['أرنولد','Trent Alexander-Arnold','DEF',89,'england','england europe spain'],
    ['روبرتسون','Andrew Robertson','DEF',86,'england','england europe'],
    ['غفارديول','Joško Gvardiol','DEF',88,'england','england europe germany'],
    ['أليسون','Alisson Becker','GK',92,'england','england europe italy'],
    ['إيدرسون','Ederson','GK',90,'england','england europe'],
    ['رايا','David Raya','GK',88,'england','england europe spain'],
    ['بيكفورد','Jordan Pickford','GK',87,'england','england europe'],
    ['ماديسون','James Maddison','MID',86,'england','england europe'],
    ['غريليش','Jack Grealish','MID',86,'england','england europe'],
    ['راشفورد','Marcus Rashford','FWD',86,'england','england europe spain'],
    ['جاكسون','Nicolas Jackson','FWD',84,'england','england europe spain'],
    ['كودوس','Mohammed Kudus','MID',86,'england','england europe'],
    ['مبيومو','Bryan Mbeumo','FWD',86,'england','england europe france'],
    ['ويسا','Yoane Wissa','FWD',84,'england','england europe france'],
    ['غيمارايش','Bruno Guimarães','MID',88,'england','england europe france'],
    ['ماك أليستر','Alexis Mac Allister','MID',89,'england','england europe'],
    ['سوبوسلاي','Dominik Szoboszlai','MID',87,'england','england europe germany'],
    ['فيرتز','Florian Wirtz','MID',91,'england','england europe germany'],
    ['إيكيتيكي','Hugo Ekitike','FWD',86,'england','england europe france germany'],
    // ---- Spain ----
    ['مبابي','Kylian Mbappé','FWD',96,'spain','spain europe france'],
    ['يامال','Lamine Yamal','FWD',94,'spain','spain europe'],
    ['فينيسيوس','Vinícius Júnior','FWD',93,'spain','spain europe'],
    ['بيلينغهام','Jude Bellingham','MID',93,'spain','spain europe england germany'],
    ['رودريغو','Rodrygo','FWD',89,'spain','spain europe'],
    ['فالفيردي','Federico Valverde','MID',91,'spain','spain europe'],
    ['بيدري','Pedri','MID',90,'spain','spain europe'],
    ['غافي','Gavi','MID',87,'spain','spain europe'],
    ['أولمو','Dani Olmo','MID',88,'spain','spain europe germany'],
    ['رافينيا','Raphinha','FWD',91,'spain','spain europe england'],
    ['غريزمان','Antoine Griezmann','FWD',90,'spain','spain europe france'],
    ['ألفاريز','Julián Álvarez','FWD',91,'spain','spain europe england'],
    ['سورلوث','Alexander Sørloth','FWD',86,'spain','spain europe germany england'],
    ['ويليامز','Nico Williams','MID',88,'spain','spain europe'],
    ['أويارزابال','Mikel Oyarzabal','FWD',86,'spain','spain europe'],
    ['زوبيميندي','Martín Zubimendi','MID',87,'spain','spain europe england'],
    ['ميليتاو','Éder Militão','DEF',88,'spain','spain europe'],
    ['روديغر','Antonio Rüdiger','DEF',88,'spain','spain europe england germany italy'],
    ['كوندي','Jules Koundé','DEF',88,'spain','spain europe france'],
    ['أراوخو','Ronald Araújo','DEF',87,'spain','spain europe'],
    ['كوبارسي','Pau Cubarsí','DEF',85,'spain','spain europe'],
    ['بالدي','Alejandro Balde','DEF',85,'spain','spain europe'],
    ['كورتوا','Thibaut Courtois','GK',93,'spain','spain europe england'],
    ['أوبلاك','Jan Oblak','GK',91,'spain','spain europe'],
    ['خوان غارسيا','Joan García','GK',86,'spain','spain europe'],
    ['إيسكو','Isco','MID',86,'spain','spain europe'],
    ['باينا','Álex Baena','MID',86,'spain','spain europe'],
    ['باريوس','Pablo Barrios','MID',85,'spain','spain europe'],
    ['تشواميني','Aurélien Tchouaméni','MID',88,'spain','spain europe france'],
    ['كامافينغا','Eduardo Camavinga','MID',87,'spain','spain europe france'],
    ['غولر','Arda Güler','MID',87,'spain','spain europe'],
    ['ماستانتونو','Franco Mastantuono','MID',84,'spain','spain europe'],
    ['أيوزي بيريز','Ayoze Pérez','FWD',84,'spain','spain europe england'],
    ['بوديمير','Ante Budimir','FWD',84,'spain','spain europe italy'],
    ['مورينو','Gerard Moreno','FWD',84,'spain','spain europe'],
    // ---- Italy ----
    ['لاوتارو','Lautaro Martínez','FWD',92,'italy','italy europe'],
    ['باريلا','Nicolò Barella','MID',90,'italy','italy europe'],
    ['لياو','Rafael Leão','FWD',89,'italy','italy europe france'],
    ['بوليسيتش','Christian Pulisic','MID',88,'italy','italy europe england germany'],
    ['ديبالا','Paulo Dybala','FWD',88,'italy','italy europe'],
    ['فلاهوفيتش','Dušan Vlahović','FWD',87,'italy','italy europe'],
    ['أوسيمين','Victor Osimhen','FWD',91,'italy','italy europe france'],
    ['كفاراتسخيليا','Khvicha Kvaratskhelia','MID',90,'italy','italy europe france'],
    ['مكتوميناي','Scott McTominay','MID',87,'italy','italy europe england'],
    ['هويلوند','Rasmus Højlund','FWD',85,'italy','italy europe england'],
    ['لوكاكو','Romelu Lukaku','FWD',86,'italy','italy europe england'],
    ['تشالهان أوغلو','Hakan Çalhanoğlu','MID',89,'italy','italy europe germany'],
    ['باستوني','Alessandro Bastoni','DEF',89,'italy','italy europe'],
    ['دومفريس','Denzel Dumfries','DEF',87,'italy','italy europe'],
    ['ديماركو','Federico Dimarco','DEF',87,'italy','italy europe'],
    ['ثيو هيرنانديز','Theo Hernández','DEF',88,'italy','italy europe spain france saudi'],
    ['بريمر','Gleison Bremer','DEF',87,'italy','italy europe'],
    ['بونجورنو','Alessandro Buongiorno','DEF',85,'italy','italy europe'],
    ['مانشيني','Gianluca Mancini','DEF',84,'italy','italy europe'],
    ['ماينان','Mike Maignan','GK',90,'italy','italy europe france'],
    ['سومر','Yann Sommer','GK',88,'italy','italy europe germany'],
    ['كارنيزيكي','Marco Carnesecchi','GK',86,'italy','italy europe'],
    ['دي غريغوريو','Michele Di Gregorio','GK',85,'italy','italy europe'],
    ['تونالي','Sandro Tonali','MID',88,'italy','italy europe england'],
    ['لوكاتيلي','Manuel Locatelli','MID',85,'italy','italy europe'],
    ['فاجيولي','Nicolò Fagioli','MID',83,'italy','italy europe'],
    ['ريندرز','Tijjani Reijnders','MID',88,'italy','italy europe england'],
    ['ييلديز','Kenan Yıldız','FWD',87,'italy','italy europe'],
    ['كونسيساو','Francisco Conceição','MID',85,'italy','italy europe'],
    ['أورسوليني','Riccardo Orsolini','MID',84,'italy','italy europe'],
    ['ريتيغي','Mateo Retegui','FWD',86,'italy','italy europe saudi'],
    ['كين','Moise Kean','FWD',85,'italy','italy europe france england'],
    ['لوكمان','Ademola Lookman','FWD',87,'italy','italy europe england germany'],
    ['دوفيك','Artem Dovbyk','FWD',84,'italy','italy europe spain'],
    ['سولي','Matías Soulé','MID',85,'italy','italy europe'],
    ['نيكو باز','Nico Paz','MID',85,'italy','italy europe spain'],
    // ---- Germany ----
    ['كين','Harry Kane','FWD',94,'germany','germany europe england'],
    ['موسيالا','Jamal Musiala','MID',92,'germany','germany europe england'],
    ['أوليسي','Michael Olise','MID',89,'germany','germany europe england france'],
    ['كيميش','Joshua Kimmich','MID',90,'germany','germany europe'],
    ['غوريتسكا','Leon Goretzka','MID',86,'germany','germany europe'],
    ['ساني','Leroy Sané','MID',87,'germany','germany europe england'],
    ['غنابري','Serge Gnabry','MID',86,'germany','germany europe england'],
    ['أوباميكانو','Dayot Upamecano','DEF',87,'germany','germany europe france'],
    ['تاه','Jonathan Tah','DEF',87,'germany','germany europe'],
    ['ديفيز','Alphonso Davies','DEF',88,'germany','germany europe'],
    ['شلوتربيك','Nico Schlotterbeck','DEF',87,'germany','germany europe'],
    ['زوله','Niklas Süle','DEF',84,'germany','germany europe'],
    ['كوبيل','Gregor Kobel','GK',88,'germany','germany europe'],
    ['باومان','Oliver Baumann','GK',85,'germany','germany europe'],
    ['غويراسي','Serhou Guirassy','FWD',89,'germany','germany europe france'],
    ['أديمي','Karim Adeyemi','FWD',86,'germany','germany europe'],
    ['براندت','Julian Brandt','MID',86,'germany','germany europe'],
    ['سابيتزر','Marcel Sabitzer','MID',85,'germany','germany europe england'],
    ['تشاكا','Granit Xhaka','MID',87,'germany','germany europe england'],
    ['أندريش','Robert Andrich','MID',84,'germany','germany europe'],
    ['شيشكو','Benjamin Šeško','FWD',87,'germany','germany europe england'],
    ['أوبيندا','Loïs Openda','FWD',86,'germany','germany europe france italy'],
    ['سيمونز','Xavi Simons','MID',87,'germany','germany europe england france'],
    ['فيرميرين','Arthur Vermeeren','MID',83,'germany','germany europe spain'],
    ['مارموش','Omar Marmoush','FWD',88,'germany','germany europe england'],
    ['غرودا','Brajan Gruda','MID',83,'germany','germany europe england'],
    ['بوركارت','Jonathan Burkardt','FWD',85,'germany','germany europe'],
    ['أميري','Nadiem Amiri','MID',83,'germany','germany europe'],
    ['شتيندل','Lars Stindl','MID',80,'germany','germany europe'],
    ['فولكروغ','Niclas Füllkrug','FWD',84,'germany','germany europe england'],
    ['هافرتز','Kai Havertz','FWD',87,'germany','germany europe england'],
    ['فيرنر','Timo Werner','FWD',83,'germany','germany europe england'],
    // ---- France ----
    ['ديمبيلي','Ousmane Dembélé','FWD',92,'france','france europe spain germany'],
    ['دوي','Désiré Doué','MID',89,'france','france europe'],
    ['باركولا','Bradley Barcola','FWD',88,'france','france europe'],
    ['فيتينيا','Vitinha','MID',91,'france','france europe england'],
    ['فابيان رويز','Fabián Ruiz','MID',88,'france','france europe spain italy'],
    ['جواو نيفيز','João Neves','MID',88,'france','france europe'],
    ['حكيمي','Achraf Hakimi','DEF',91,'france','france europe spain germany italy'],
    ['نونو مينديز','Nuno Mendes','DEF',90,'france','france europe'],
    ['ماركينيوس','Marquinhos','DEF',88,'france','france europe italy'],
    ['باتشو','Willian Pacho','DEF',87,'france','france europe germany'],
    ['دوناروما','Gianluigi Donnarumma','GK',92,'france','france europe italy england'],
    ['شوفالييه','Lucas Chevalier','GK',86,'france','france europe'],
    ['غرينوود','Mason Greenwood','FWD',87,'france','france europe england spain'],
    ['رابيو','Adrien Rabiot','MID',86,'france','france europe italy'],
    ['هويبيرغ','Pierre-Emile Højbjerg','MID',85,'france','france europe england germany'],
    ['أوباميانغ','Pierre-Emerick Aubameyang','FWD',85,'france','france europe england germany spain saudi'],
    ['لاكازيت','Alexandre Lacazette','FWD',84,'france','france europe england saudi'],
    ['توليسو','Corentin Tolisso','MID',84,'france','france europe germany'],
    ['شيركي','Rayan Cherki','MID',87,'france','france europe england'],
    ['أكليوش','Maghnes Akliouche','MID',85,'france','france europe'],
    ['مينامينو','Takumi Minamino','MID',84,'france','france europe england asia'],
    ['بالوغون','Folarin Balogun','FWD',84,'france','france europe england'],
    ['ديفيد','Jonathan David','FWD',87,'france','france europe italy'],
    ['جيغروفا','Edon Zhegrova','MID',85,'france','france europe italy'],
    ['كلاوس','Jonathan Clauss','DEF',84,'france','france europe'],
    ['بافارد','Benjamin Pavard','DEF',86,'france','france europe germany italy'],
    ['ثياو','Malick Thiaw','DEF',84,'france','france europe germany italy england'],
    ['أودوغو','Destiny Udogie','DEF',84,'france','france europe italy england'],
    ['سامبا','Brice Samba','GK',85,'france','france europe england'],
    ['ريسير','Robin Risser','GK',82,'france','france europe'],
    ['تورام','Khéphren Thuram','MID',86,'france','france europe italy'],
    ['زائير إيمري','Warren Zaïre-Emery','MID',86,'france','france europe'],
    ['كامارا','Boubacar Kamara','MID',85,'france','france europe england'],
    ['إيمبولا','Breel Embolo','FWD',83,'france','france europe germany'],
    ['كاليمويندو','Arnaud Kalimuendo','FWD',84,'france','france europe germany england'],
    // ---- Europe (other leagues) ----
    ['غيوركيريس','Viktor Gyökeres','FWD',90,'europe','europe england'],
    ['أوسكار غلوخ','Oscar Gloukh','MID',84,'europe','europe'],
    ['بافليديس','Vangelis Pavlidis','FWD',86,'europe','europe germany'],
    ['أكتيركوغلو','Kerem Aktürkoğlu','MID',85,'europe','europe'],
    ['دي يونغ','Frenkie de Jong','MID',89,'europe','europe spain'],
    ['غاكبو','Cody Gakpo','FWD',88,'europe','europe england'],
    ['تيليمانس','Youri Tielemans','MID',87,'europe','europe england france'],
    ['دوكو','Jérémy Doku','MID',86,'europe','europe england france'],
    ['ترينكاو','Francisco Trincão','MID',85,'europe','europe spain england'],
    ['بيدرو غونسالفيس','Pedro Gonçalves','MID',85,'europe','europe'],
    ['مورتن هيولماند','Morten Hjulmand','MID',86,'europe','europe italy'],
    ['هارالدسون','Hákon Haraldsson','MID',83,'europe','europe france'],
    ['أوسكار بوب','Oscar Bobb','MID',83,'europe','europe england'],
    ['نوسا','Antonio Nusa','MID',84,'europe','europe germany'],
    ['شيلديروب','Andreas Schjelderup','MID',83,'europe','europe'],
    ['سوداكوف','Georgiy Sudakov','MID',84,'europe','europe'],
    ['تروبين','Anatoliy Trubin','GK',85,'europe','europe'],
    ['لونين','Andriy Lunin','GK',85,'europe','europe spain'],
    ['مامارداشفيلي','Giorgi Mamardashvili','GK',87,'europe','europe spain england'],
    ['ميكاوتادزي','Georges Mikautadze','FWD',84,'europe','europe france spain'],
    ['أوركون كوكتشو','Orkun Kökçü','MID',85,'europe','europe'],
    ['إسماعيل صيباري','Ismael Saibari','MID',84,'europe','europe'],
    ['حكيم زياش','Hakim Ziyech','MID',84,'europe','europe england france'],
    ['نصير مزراوي','Noussair Mazraoui','DEF',86,'europe','europe england germany'],
    ['ياسين بونو','Yassine Bounou','GK',88,'europe','europe spain saudi asia'],
    ['إبراهيم دياز','Brahim Díaz','MID',87,'europe','europe spain italy england'],
    ['عبدالصمد الزلزولي','Abdessamad Ezzalzouli','MID',84,'europe','europe spain'],
  ];

  // Verified player photos by player id (Wikipedia/Wikimedia thumbnails).
  const PHOTOS = {
    1: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg/500px-Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg', // Lionel Messi
    2: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_%28cropped%29.jpg/500px-Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_%28cropped%29.jpg', // Cristiano Ronaldo
    3: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Neymar_Junior_Brazil_V_Morocco_13_June_2026-40.jpg/500px-Neymar_Junior_Brazil_V_Morocco_13_June_2026-40.jpg', // Neymar
    4: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Pele_con_brasil_%28cropped%29.jpg', // Pelé
    5: 'https://upload.wikimedia.org/wikipedia/commons/4/48/Argentina_celebrando_copa_%28cropped%29.jpg', // Diego Maradona
    6: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg/500px-12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg', // Ronaldo Nazário
    7: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Zinedine_Zidane_by_Tasnim_03.jpg', // Zinedine Zidane
    8: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/2019_-_Press_conferences_-_Day_1_ENX_6950_%2849019873887%29_%28cropped%29.jpg/500px-2019_-_Press_conferences_-_Day_1_ENX_6950_%2849019873887%29_%28cropped%29.jpg', // Ronaldinho
    9: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Johan_Cruijff_%281974%29.jpg/500px-Johan_Cruijff_%281974%29.jpg', // Johan Cruyff
    10: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Franz_Beckenbauer_%281975%29.jpg/500px-Franz_Beckenbauer_%281975%29.jpg', // Franz Beckenbauer
    11: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Paolo_Maldini_AC_Milan_Technical_director_2018.jpg/500px-Paolo_Maldini_AC_Milan_Technical_director_2018.jpg', // Paolo Maldini
    12: 'https://upload.wikimedia.org/wikipedia/commons/1/1f/Xavi%2C_Persepolis_vs._Al_Sadd%2C_20190520_02_%28cropped%29.jpg', // Xavi
    13: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Andr%C3%A9s_Iniesta_Argentina_v_Spain_19_July_2026-034_%28cropped%29.jpg/500px-Andr%C3%A9s_Iniesta_Argentina_v_Spain_19_July_2026-034_%28cropped%29.jpg', // Andrés Iniesta
    14: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Kak%C3%A1_visited_Stadium_St._Petersburg.jpg/500px-Kak%C3%A1_visited_Stadium_St._Petersburg.jpg', // Kaká
    15: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Thierry_Henry_%2851649035951%29_%28cropped%29.jpg/500px-Thierry_Henry_%2851649035951%29_%28cropped%29.jpg', // Thierry Henry
    16: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Zlatan_Ibrahimovi%C4%87_nyc.jpg/500px-Zlatan_Ibrahimovi%C4%87_nyc.jpg', // Zlatan Ibrahimović
    17: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Luka_Modric_Croatia_v_Portugal_2_July_2026-055.jpg/500px-Luka_Modric_Croatia_v_Portugal_2_July_2026-055.jpg', // Luka Modrić
    18: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Toni_Kroos_Real_Madrid_2021.jpg/500px-Toni_Kroos_Real_Madrid_2021.jpg', // Toni Kroos
    19: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Norway_Italy_-_June_2025_A_44_%28Gianluigi_Buffon%29.jpg/500px-Norway_Italy_-_June_2025_A_44_%28Gianluigi_Buffon%29.jpg', // Gianluigi Buffon
    20: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Iker-Casillas-SportsTrade-2021-cropped.jpg/500px-Iker-Casillas-SportsTrade-2021-cropped.jpg', // Iker Casillas
    21: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Manuel_Neuer_Ecuador_v_Germany_25_June_2026-148.jpg/500px-Manuel_Neuer_Ecuador_v_Germany_25_June_2026-148.jpg', // Manuel Neuer
    22: 'https://upload.wikimedia.org/wikipedia/commons/4/4b/Sergio_Ramos_Interview_2021_%28cropped%29.jpg', // Sergio Ramos
    23: 'https://upload.wikimedia.org/wikipedia/commons/f/f2/Gerard_Piqu%C3%A9_Euro_2012_vs_France_01.jpg', // Gerard Piqué
    24: 'https://upload.wikimedia.org/wikipedia/commons/d/dd/07_07_2019_Final_da_Copa_Am%C3%A9rica_2019_%2848226649586%29_%28cropped%29.jpg', // Dani Alves
    25: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Marcelo_Vieira_in_2022.jpg/500px-Marcelo_Vieira_in_2022.jpg', // Marcelo
    26: 'https://upload.wikimedia.org/wikipedia/commons/6/6e/20150616_-_Portugal_-_Italie_-_Gen%C3%A8ve_-_Andrea_Pirlo_%28cropped%29.jpg', // Andrea Pirlo
    27: 'https://upload.wikimedia.org/wikipedia/commons/4/42/KL-2018_%284%29.jpg', // Francesco Totti
    28: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/25th_Laureus_World_Sports_Awards_-_Alessandro_Del_Piero_-_240421_155220_%28cropped%29_%28cropped%29.jpg/500px-25th_Laureus_World_Sports_Awards_-_Alessandro_Del_Piero_-_240421_155220_%28cropped%29_%28cropped%29.jpg', // Alessandro Del Piero
    29: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Wayne_Rooney_%2850121495731%29_%28cropped%29.jpg/500px-Wayne_Rooney_%2850121495731%29_%28cropped%29.jpg', // Wayne Rooney
    30: 'https://upload.wikimedia.org/wikipedia/commons/d/d5/Steven_Gerrard_2018.jpg', // Steven Gerrard
    31: 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Frank_Lampard_2019.jpg', // Frank Lampard
    32: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Andriy_Shevchenko_Volia_Space_03_%28cropped%29.png/500px-Andriy_Shevchenko_Volia_Space_03_%28cropped%29.png', // Andriy Shevchenko
    33: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Marco_van_Basten_%282%29_%28cropped%29.jpg', // Marco van Basten
    34: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/25th_Laureus_World_Sports_Awards_-_Ruud_Gullit_-_240422_131911_%28cropped%29.jpg/500px-25th_Laureus_World_Sports_Awards_-_Ruud_Gullit_-_240422_131911_%28cropped%29.jpg', // Ruud Gullit
    35: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Sammuel_Eto%27o_Fils_02.jpg/500px-Sammuel_Eto%27o_Fils_02.jpg', // Samuel Eto'o
    36: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Didier_Drogba_%282019%29_%28cropped2%29.jpg/500px-Didier_Drogba_%282019%29_%28cropped2%29.jpg', // Didier Drogba
    37: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Franck_Ribery_2019_%28cropped%29.jpg/500px-Franck_Ribery_2019_%28cropped%29.jpg', // Franck Ribéry
    38: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/2019147183036_2019-05-27_Fussball_1.FC_Kaiserslautern_vs_FC_Bayern_M%C3%BCnchen_-_Sven_-_1D_X_MK_II_-_0196_-_B70I8495_%28cropped%29.jpg/500px-2019147183036_2019-05-27_Fussball_1.FC_Kaiserslautern_vs_FC_Bayern_M%C3%BCnchen_-_Sven_-_1D_X_MK_II_-_0196_-_B70I8495_%28cropped%29.jpg', // Arjen Robben
    39: 'https://upload.wikimedia.org/wikipedia/commons/1/1e/2022_FIFA_World_Cup_United_States_1%E2%80%931_Wales_-_%2832%29_%28cropped%29.jpg', // Gareth Bale
    40: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Ag%C3%BCero_in_2018.jpg/500px-Ag%C3%BCero_in_2018.jpg', // Sergio Agüero
    41: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Luis_Su%C3%A1rez_2026_%28cropped%29.jpg/500px-Luis_Su%C3%A1rez_2026_%28cropped%29.jpg', // Luis Suárez
    42: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Robert_Lewandowski_NYCFC_v_Chicago_25_July_2026-383.jpg/500px-Robert_Lewandowski_NYCFC_v_Chicago_25_July_2026-383.jpg', // Robert Lewandowski
    43: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Karim_Benzema_wearing_Real_Madrid_home_kit_2021-2022.jpg/500px-Karim_Benzema_wearing_Real_Madrid_home_kit_2021-2022.jpg', // Karim Benzema
    44: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/N%27Golo_Kante_France_v_Senegal_16_June_2026-397.jpg/500px-N%27Golo_Kante_France_v_Senegal_16_June_2026-397.jpg', // N'Golo Kanté
    45: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Paul_Pogba_Cannes_2025.jpg/500px-Paul_Pogba_Cannes_2025.jpg', // Paul Pogba
    46: 'https://upload.wikimedia.org/wikipedia/commons/4/46/Eden_Hazard_at_Baku_before_2019_UEFA_Europe_League_Final.jpg', // Eden Hazard
    47: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Mesut_%C3%96zil_at_Baku_before_2019_UEFA_Europe_League_Final.jpg/500px-Mesut_%C3%96zil_at_Baku_before_2019_UEFA_Europe_League_Final.jpg', // Mesut Özil
    48: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/NIG-ARG_%285%29.jpg/500px-NIG-ARG_%285%29.jpg', // Ángel Di María
    49: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/PALMEIRAS_X_BOCA_JUNIORS_-_COPA_LIBERTADORES_2023_-_53286889335_%28cropped_2%29.jpg/500px-PALMEIRAS_X_BOCA_JUNIORS_-_COPA_LIBERTADORES_2023_-_53286889335_%28cropped_2%29.jpg', // Edinson Cavani
    50: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Radamel_Falcao_Garc%C3%ADa_en_Millonarios.jpg/500px-Radamel_Falcao_Garc%C3%ADa_en_Millonarios.jpg', // Radamel Falcao
    51: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Mohammed_Noor_In_the_Saudi_national_team_training.jpg/500px-Mohammed_Noor_In_the_Saudi_national_team_training.jpg', // Mohammad Noor
    52: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Sami09.JPG', // Sami Al-Jaber
    53: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Majed_Abdullah_during_his_playing_days.jpg/500px-Majed_Abdullah_during_his_playing_days.jpg', // Majed Abdullah
    55: 'https://upload.wikimedia.org/wikipedia/commons/1/19/Mohamed_Al-Deayea_2010.jpg', // Mohamed Al-Deayea
    56: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/BPpt3orCAAEWqDv.jpg/500px-BPpt3orCAAEWqDv.jpg', // Hussein Abdulghani
    57: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Nawaf_Al-Temyat_in_celebration_2.jpg/500px-Nawaf_Al-Temyat_in_celebration_2.jpg', // Nawaf Al-Temyat
    58: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Salem_Al-Dawsari_%28Saudi_Arabia_v_Uruguay%2C_June_2026%29_%28cropped%29.jpg/500px-Salem_Al-Dawsari_%28Saudi_Arabia_v_Uruguay%2C_June_2026%29_%28cropped%29.jpg', // Salem Al-Dawsari
    59: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Firas_Al-Buraikan_2026.jpg/500px-Firas_Al-Buraikan_2026.jpg', // Firas Al-Brikan
    61: 'https://upload.wikimedia.org/wikipedia/commons/5/5b/Saleh_Al-Shehri.jpg', // Saleh Al-Shehri
    62: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Mohamed_Kanno_Fifa_World_Cup_2026_%28cropped%29.jpg/500px-Mohamed_Kanno_Fifa_World_Cup_2026_%28cropped%29.jpg', // Mohamed Kanno
    64: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/Sultan_Al-Ghannam_2023_%28cropped%29.jpg', // Sultan Al-Ghannam
    65: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Saudi_Arabia_v_Oman_%2813%29_%28cropped%29.jpg/500px-Saudi_Arabia_v_Oman_%2813%29_%28cropped%29.jpg', // Ali Al-Bulayhi
    66: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Hassan_Tambakti_with_Saudi_National_Football_Team_%28Pre-Match_Warm-Ups_v_Uruguay%2C_2026_WorldCup%29_%28cropped%29.jpg/500px-Hassan_Tambakti_with_Saudi_National_Football_Team_%28Pre-Match_Warm-Ups_v_Uruguay%2C_2026_WorldCup%29_%28cropped%29.jpg', // Hassan Tambakti
    67: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Mohammed_Al-Owais_2018.jpg/500px-Mohammed_Al-Owais_2018.jpg', // Mohammed Al-Owais
    68: 'https://upload.wikimedia.org/wikipedia/commons/9/9a/Nawaf_Al-Aqidi_2023_%28cropped%29.jpg', // Nawaf Al-Aqidi
    71: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Persepolis_F.C._v_Al_Nassr_FC%2C_19_September_2023%2C_Abdulrahman_Ghareeb.jpg/500px-Persepolis_F.C._v_Al_Nassr_FC%2C_19_September_2023%2C_Abdulrahman_Ghareeb.jpg', // Abdulrahman Ghareeb
    72: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Esteghlal_0_-_0_Al_Nassr%2C_round_of_16_of_the_AFC_Elite_League%2C_Azadi_Stadium%2C_3_March_2025%2C_Ayman_Yahya_lineup.jpg', // Ayman Yahya
    74: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Saudi_Arabia_v_Oman_%282%29_%28cropped%29.jpg/500px-Saudi_Arabia_v_Oman_%282%29_%28cropped%29.jpg', // Saud Abdulhamid
    77: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Ziyad_Al-Johani.jpg/500px-Ziyad_Al-Johani.jpg', // Ziyad Al-Johani
    79: 'https://upload.wikimedia.org/wikipedia/commons/1/13/Abdullah_Al-Khaibari_2023_%28cropped%29.jpg', // Abdullah Al-Khaibari
    81: 'https://upload.wikimedia.org/wikipedia/commons/d/de/AFC_Elite_League_Western%2C_Azadi_Stadium%2C_Persepolis_0-0_Al_Nassr%2C_17_February_2025%2C_Raghed_Al-Najjar.jpg', // Raghed Al-Najjar
    85: 'https://upload.wikimedia.org/wikipedia/commons/d/dd/Ahmed_Al-Ghamdi_20220810_6_%28cropped%29.jpg', // Ahmed Al-Ghamdi
    87: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Son_Heung-min_NYCFC_v_LAFC_17_October_2026-057.jpg/500px-Son_Heung-min_NYCFC_v_LAFC_17_October_2026-057.jpg', // Son Heung-min
    88: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Takefusa_Kubo.jpg/500px-Takefusa_Kubo.jpg', // Takefusa Kubo
    89: 'https://upload.wikimedia.org/wikipedia/commons/6/65/Kaoru_Mitoma_2026.jpg', // Kaoru Mitoma
    90: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Wataru_Endo_at_Iran-Japan_pre-match_conference.jpg', // Wataru Endo
    91: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/FC_Red_Bull_Salzburg_gegen_Bayern_M%C3%BCnchen_%282025-01-06_Testspiel%29_26.jpg/500px-FC_Red_Bull_Salzburg_gegen_Bayern_M%C3%BCnchen_%282025-01-06_Testspiel%29_26.jpg', // Kim Min-jae
    92: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Lee_Kang-in_-_2022_%2852551771501%29_%28cropped%29.jpg/500px-Lee_Kang-in_-_2022_%2852551771501%29_%28cropped%29.jpg', // Lee Kang-in
    93: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/240622_%ED%99%A9%ED%9D%AC%EC%B0%AC_%ED%92%8B%EB%B3%BC_%ED%8E%98%EC%8A%A4%ED%8B%B0%EB%B2%8C.jpg/500px-240622_%ED%99%A9%ED%9D%AC%EC%B0%AC_%ED%92%8B%EB%B3%BC_%ED%8E%98%EC%8A%A4%ED%8B%B0%EB%B2%8C.jpg', // Hwang Hee-chan
    94: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Takehiro_Tomiyasu_2026.JPG/500px-Takehiro_Tomiyasu_2026.JPG', // Tomiyasu Takehiro
    95: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Akram_Afif_Canada_v_Qatar_18_June_2026-114_%28cropped%29.jpg/500px-Akram_Afif_Canada_v_Qatar_18_June_2026-114_%28cropped%29.jpg', // Akram Afif
    96: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Almoez_Ali_2026.jpg/500px-Almoez_Ali_2026.jpg', // Almoez Ali
    97: 'https://upload.wikimedia.org/wikipedia/commons/7/74/Iran_-_Japan%2C_AFC_Asian_Cup_2019_42_%28cropped%29.jpg', // Mehdi Taremi
    98: 'https://upload.wikimedia.org/wikipedia/commons/8/84/Sardar_Azmoun_-_IRN_vs_USA_-_FIFA_WC_2022.jpg', // Sardar Azmoun
    99: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/2022_FIFA_World_Cup_England_6%E2%80%932_Iran_-_%2826%29_%28cropped%29.jpg', // Alireza Jahanbakhsh
    100: 'https://upload.wikimedia.org/wikipedia/commons/4/40/Al_taamari_asse_mhsc_2425.png', // Mousa Al-Tamari
    101: 'https://upload.wikimedia.org/wikipedia/commons/6/61/Omar_Kharbin_%282%29.jpg', // Omar Khribin
    102: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Aymen_Hussein_%28cropped%29.jpg/500px-Aymen_Hussein_%28cropped%29.jpg', // Aymen Hussein
    103: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Ali_Al-Hamadi_141224.jpg/500px-Ali_Al-Hamadi_141224.jpg', // Ali Al-Hamadi
    104: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Zidane_Iqbal.jpg/500px-Zidane_Iqbal.jpg', // Zidane Iqbal
    105: 'https://upload.wikimedia.org/wikipedia/commons/5/55/2018_FIFA_World_Cup_Group_B_march_IRN-MAR_5.jpg', // Omid Ebrahimi
    106: 'https://upload.wikimedia.org/wikipedia/commons/2/21/Saeid_Ezatolahi_at_Iran_training_2018.jpg', // Saeid Ezatolahi
    107: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Hidemasa_Morita_17102026_%284%29.jpg/500px-Hidemasa_Morita_17102026_%284%29.jpg', // Hidemasa Morita
    108: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/2022128173756_2022-05-08_Fussball_Eintracht_Frankfurt_vs_Borussia_M%C3%B6nchengladbach_-_Sven_-_1D_X_MK_II_-_0725_-_AK8I7460_%28Daichi_Kamada_cropped%29.jpg/500px-2022128173756_2022-05-08_Fussball_Eintracht_Frankfurt_vs_Borussia_M%C3%B6nchengladbach_-_Sven_-_1D_X_MK_II_-_0725_-_AK8I7460_%28Daichi_Kamada_cropped%29.jpg', // Daichi Kamada
    109: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Ritsu_Doan%2C_2019_AFC_Asian_Cup_1.jpg/500px-Ritsu_Doan%2C_2019_AFC_Asian_Cup_1.jpg', // Ritsu Doan
    110: 'https://commons.wikimedia.org/wiki/Special:FilePath/%EC%98%A4%ED%98%84%EA%B7%9C%202022%EB%85%84%20%EC%B9%B4%ED%83%80%EB%A5%B4%20%EC%9B%94%EB%93%9C%EC%BB%B5.jpg?width=500', // Oh Hyeon-gyu
    111: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/191130_%EB%B6%80%EC%82%B0%EC%95%84%EC%9D%B4%ED%8C%8C%ED%81%AC_VS_FC%EC%95%88%EC%96%91_%ED%94%8C%EB%A0%88%EC%9D%B4%EC%98%A4%ED%94%84%2C_%EC%A1%B0%EA%B7%9C%EC%84%B1_2.jpg/500px-191130_%EB%B6%80%EC%82%B0%EC%95%84%EC%9D%B4%ED%8C%8C%ED%81%AC_VS_FC%EC%95%88%EC%96%91_%ED%94%8C%EB%A0%88%EC%9D%B4%EC%98%A4%ED%94%84%2C_%EC%A1%B0%EA%B7%9C%EC%84%B1_2.jpg', // Cho Gue-sung
    112: 'https://upload.wikimedia.org/wikipedia/commons/d/df/Qatar_-_Japan%2C_AFC_Asian_Cup_2019_58_-_Hassan_Al_Haydos.jpg', // Hassan Al-Haydos
    113: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Abdulaziz_Hatem_Canada_v_Qatar_18_June_2026-074_%28cropped%29.jpg/500px-Abdulaziz_Hatem_Canada_v_Qatar_18_June_2026-074_%28cropped%29.jpg', // Abdulaziz Hatem
    114: 'https://upload.wikimedia.org/wikipedia/commons/8/8e/Yazan_Al-Naimat_2.jpg', // Yazan Al-Naimat
    115: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Asian_Nations_Cup_-_Jordan_and_South_Korea_%2874%29_%28cropped%29.jpg', // Nizar Al-Rashdan
    116: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Ibrahim_Bayesh.jpg/500px-Ibrahim_Bayesh.jpg', // Ibrahim Bayesh
    117: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Erling_Braut_Haaland_Norway.jpg/500px-Erling_Braut_Haaland_Norway.jpg', // Erling Haaland
    118: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Mohamed_Salah_Argentina_v_Egypt_7_July_2026-163_%28cropped%29.jpg/500px-Mohamed_Salah_Argentina_v_Egypt_7_July_2026-163_%28cropped%29.jpg', // Mohamed Salah
    119: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Kevin_De_Bruyne_USMNT_v_Belgium_Mar_28_2026-64_%28cropped%29.jpg/500px-Kevin_De_Bruyne_USMNT_v_Belgium_Mar_28_2026-64_%28cropped%29.jpg', // Kevin De Bruyne
    120: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Bukayo_Saka_England_v_Ghana_23_June_2026-057_%28cropped%29.jpg/500px-Bukayo_Saka_England_v_Ghana_23_June_2026-057_%28cropped%29.jpg', // Bukayo Saka
    121: 'https://upload.wikimedia.org/wikipedia/commons/f/fb/Cole_Palmer_2025_FIFA_Club_World_Cup_Final.jpg', // Cole Palmer
    122: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2613%2C_Phil_Foden.jpg/500px-2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2613%2C_Phil_Foden.jpg', // Phil Foden
    123: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Rodri_Argentina_v_Spain_19_July_2026-187_%28cropped%29.jpg/500px-Rodri_Argentina_v_Spain_19_July_2026-187_%28cropped%29.jpg', // Rodri
    124: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Declan_Rice_England_v_Ghana_23_June_2026-150.jpg/500px-Declan_Rice_England_v_Ghana_23_June_2026-150.jpg', // Declan Rice
    125: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Martin_Odegaard_France_v_Norway_26_June_26-014.jpg/500px-Martin_Odegaard_France_v_Norway_26_June_26-014.jpg', // Martin Ødegaard
    126: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Bruno_Fernandes_USMNT_v_Portugal_Mar_31_2026-27_%28cropped%29.jpg/500px-Bruno_Fernandes_USMNT_v_Portugal_Mar_31_2026-27_%28cropped%29.jpg', // Bruno Fernandes
    127: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Ollie_Watkins_England_v_Ghana_23_June_2026-035.jpg/500px-Ollie_Watkins_England_v_Ghana_23_June_2026-035.jpg', // Ollie Watkins
    128: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Alexander_Isak_-_Sweden_-_Greece21_%28cropped%29.jpg/500px-Alexander_Isak_-_Sweden_-_Greece21_%28cropped%29.jpg', // Alexander Isak
    129: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/20160604_AUT_NED_8876_%28cropped%29.jpg/500px-20160604_AUT_NED_8876_%28cropped%29.jpg', // Virgil van Dijk
    130: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/William_Saliba_France_v_Paraguay_4_July_2026-183.jpg/500px-William_Saliba_France_v_Paraguay_4_July_2026-183.jpg', // William Saliba
    131: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Gabriel_Magalhaes_Brazil_V_Morocco_13_June_2026-132_%28cropped%29.jpg/500px-Gabriel_Magalhaes_Brazil_V_Morocco_13_June_2026-132_%28cropped%29.jpg', // Gabriel Magalhães
    132: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Ruben_Dias_Croatia_v_Portugal_2_July_2026-228_%28cropped%29.jpg/500px-Ruben_Dias_Croatia_v_Portugal_2_July_2026-228_%28cropped%29.jpg', // Rúben Dias
    133: 'https://upload.wikimedia.org/wikipedia/commons/5/5d/Trent_Alexander-Arnold_2018_%28cropped%29.jpg', // Trent Alexander-Arnold
    134: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Andy_Robertson_Scotland_v_Bolivia_6_June_2026-43.jpg/500px-Andy_Robertson_Scotland_v_Bolivia_6_June_2026-43.jpg', // Andrew Robertson
    135: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Josko_Gvardiol_Croatia_v_Portugal_2_July_2026-262.jpg/500px-Josko_Gvardiol_Croatia_v_Portugal_2_July_2026-262.jpg', // Joško Gvardiol
    136: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Alisson_Becker_Brazil_V_Morocco_13_June_2026-117_%28cropped%29.jpg/500px-Alisson_Becker_Brazil_V_Morocco_13_June_2026-117_%28cropped%29.jpg', // Alisson Becker
    137: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Ederson_Brazil_V_Morocco_13_June_2026-14_%28cropped%29.jpg/500px-Ederson_Brazil_V_Morocco_13_June_2026-14_%28cropped%29.jpg', // Ederson
    138: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/David_Raya_Argentina_v_Spain_19_July_2026-003_%28cropped%29.jpg/500px-David_Raya_Argentina_v_Spain_19_July_2026-003_%28cropped%29.jpg', // David Raya
    139: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Jordan_Pickford_England_v_Ghana_23_June_2026-316_%28cropped%29.jpg/500px-Jordan_Pickford_England_v_Ghana_23_June_2026-316_%28cropped%29.jpg', // Jordan Pickford
    140: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/James_Maddison_pre-match_training_%28cropped%29.jpg/500px-James_Maddison_pre-match_training_%28cropped%29.jpg', // James Maddison
    141: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/ManCity20240722-017_%28cropped%29.jpg/500px-ManCity20240722-017_%28cropped%29.jpg', // Jack Grealish
    142: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Marcus_Rashford_England_v_Ghana_23_June_2026-073.jpg/500px-Marcus_Rashford_England_v_Ghana_23_June_2026-073.jpg', // Marcus Rashford
    143: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Nicolas_Jackson_France_v_Senegal_16_June_2026-369_%28cropped%29.jpg/500px-Nicolas_Jackson_France_v_Senegal_16_June_2026-369_%28cropped%29.jpg', // Nicolas Jackson
    144: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Mohammed_Kudus_of_West_Ham_United.jpeg/500px-Mohammed_Kudus_of_West_Ham_United.jpeg', // Mohammed Kudus
    145: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Bryan_Mbeumo_00-02-31.18.png/500px-Bryan_Mbeumo_00-02-31.18.png', // Bryan Mbeumo
    146: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/CAN_2023RD_Congo_2-1_Guin%C3%A9e_9939_%28cropped%29.jpg/500px-CAN_2023RD_Congo_2-1_Guin%C3%A9e_9939_%28cropped%29.jpg', // Yoane Wissa
    147: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Bruno_Guimaraes_Brazil_V_Morocco_13_June_2026-78_%28cropped%29.jpg/500px-Bruno_Guimaraes_Brazil_V_Morocco_13_June_2026-78_%28cropped%29.jpg', // Bruno Guimarães
    148: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Alexis_Mac_Allister_Argentina_v_Spain_19_July_2026-162_%28cropped%29.jpg/500px-Alexis_Mac_Allister_Argentina_v_Spain_19_July_2026-162_%28cropped%29.jpg', // Alexis Mac Allister
    149: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Dominik_Szoboszlai_04012026_%281%29.jpg/500px-Dominik_Szoboszlai_04012026_%281%29.jpg', // Dominik Szoboszlai
    150: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Florian_Wirtz_Ecuador_v_Germany_25_June_2026-181_%28cropped%29.jpg/500px-Florian_Wirtz_Ecuador_v_Germany_25_June_2026-181_%28cropped%29.jpg', // Florian Wirtz
    151: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Hugo_Ekitike_%28PSG_2023%29_%28cropped2%29.jpg/500px-Hugo_Ekitike_%28PSG_2023%29_%28cropped2%29.jpg', // Hugo Ekitike
    152: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Kylian_Mbappe_France_v_Senegal_16_June_2026-391_%28cropped%29.jpg/500px-Kylian_Mbappe_France_v_Senegal_16_June_2026-391_%28cropped%29.jpg', // Kylian Mbappé
    153: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Lamine_Yamal_France_v_Spain_7.24.26-142.jpg/500px-Lamine_Yamal_France_v_Spain_7.24.26-142.jpg', // Lamine Yamal
    154: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Vin%C3%ADcius_J%C3%BAnior_Brazil_V_Morocco_13_June_2026-207_%28cropped%29.jpg/500px-Vin%C3%ADcius_J%C3%BAnior_Brazil_V_Morocco_13_June_2026-207_%28cropped%29.jpg', // Vinícius Júnior
    155: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Jude_Bellingham_England_v_Ghana_23_June_2026-061_%28cropped%29.jpg/500px-Jude_Bellingham_England_v_Ghana_23_June_2026-061_%28cropped%29.jpg', // Jude Bellingham
    156: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Rodrygo_2023_%28cropped%29.jpg/500px-Rodrygo_2023_%28cropped%29.jpg', // Rodrygo
    157: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Federico_Valverde_2021_%28cropped%29.jpg/500px-Federico_Valverde_2021_%28cropped%29.jpg', // Federico Valverde
    158: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Pedri_France_v_Spain_7.24.26-245.jpg/500px-Pedri_France_v_Spain_7.24.26-245.jpg', // Pedri
    159: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Gavi_Argentina_v_Spain_19_July_2026-013.jpg/500px-Gavi_Argentina_v_Spain_19_July_2026-013.jpg', // Gavi
    160: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Dani_Olmo_France_v_Spain_7.24.26-176_%28cropped%29.jpg/500px-Dani_Olmo_France_v_Spain_7.24.26-176_%28cropped%29.jpg', // Dani Olmo
    161: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Raphinha_Brazil_V_Morocco_13_June_2026-133_%28cropped%29.jpg/500px-Raphinha_Brazil_V_Morocco_13_June_2026-133_%28cropped%29.jpg', // Raphinha
    162: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/FRA-ARG_%2810%29_%28cropped%29.jpg/500px-FRA-ARG_%2810%29_%28cropped%29.jpg', // Antoine Griezmann
    163: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Julian_Alvarez_Argentina_v_Spain_19_July_2026-052_%28cropped%29.jpg/500px-Julian_Alvarez_Argentina_v_Spain_19_July_2026-052_%28cropped%29.jpg', // Julián Álvarez
    164: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Alexander_Sorloth_France_v_Norway_26_June_26-048.jpg/500px-Alexander_Sorloth_France_v_Norway_26_June_26-048.jpg', // Alexander Sørloth
    165: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Nico_Williams_Argentina_v_Spain_19_July_2026-196_%28cropped%29.jpg/500px-Nico_Williams_Argentina_v_Spain_19_July_2026-196_%28cropped%29.jpg', // Nico Williams
    166: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Mikel_Oyarzabal_France_v_Spain_7.24.26-161_%28cropped%29.jpg/500px-Mikel_Oyarzabal_France_v_Spain_7.24.26-161_%28cropped%29.jpg', // Mikel Oyarzabal
    167: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Martin_Zubimendi_Argentina_v_Spain_19_July_2026-012.jpg/500px-Martin_Zubimendi_Argentina_v_Spain_19_July_2026-012.jpg', // Martín Zubimendi
    168: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Eder_Militao_2021.jpg/500px-Eder_Militao_2021.jpg', // Éder Militão
    169: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Antonio_Rudiger_Ecuador_v_Germany_25_June_2026-002.jpg/500px-Antonio_Rudiger_Ecuador_v_Germany_25_June_2026-002.jpg', // Antonio Rüdiger
    170: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Jules_Kounde_France_v_Senegal_16_June_2026-449_%28cropped%29.jpg/500px-Jules_Kounde_France_v_Senegal_16_June_2026-449_%28cropped%29.jpg', // Jules Koundé
    171: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Ronald_Ara%C3%BAjo_is_playing_for_Liverpool_in_2026.jpg/500px-Ronald_Ara%C3%BAjo_is_playing_for_Liverpool_in_2026.jpg', // Ronald Araújo
    172: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Pau_Cubarsi_Argentina_v_Spain_19_July_2026-181_%28cropped%29.jpg/500px-Pau_Cubarsi_Argentina_v_Spain_19_July_2026-181_%28cropped%29.jpg', // Pau Cubarsí
    173: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Esapana-inglaterra-74_%2848899354493%29.jpg/500px-Esapana-inglaterra-74_%2848899354493%29.jpg', // Alejandro Balde
    174: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Thibaut_Courtois_Belgium_v_USA_6_July_2026-076_%28cropped%29.jpg/500px-Thibaut_Courtois_Belgium_v_USA_6_July_2026-076_%28cropped%29.jpg', // Thibaut Courtois
    175: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Jan_Oblak_2019.jpg/500px-Jan_Oblak_2019.jpg', // Jan Oblak
    176: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/P20260719DT-1994_President_Donald_J._Trump_and_First_Lady_Melania_Trump_attend_the_FIFA_World_Cup_Final_%28cropped%29.jpg/500px-P20260719DT-1994_President_Donald_J._Trump_and_First_Lady_Melania_Trump_attend_the_FIFA_World_Cup_Final_%28cropped%29.jpg', // Joan García
    177: 'https://upload.wikimedia.org/wikipedia/commons/3/32/Liver-RM_%285%29_%28cropped%29.jpg', // Isco
    178: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Alex_Baena_France_v_Spain_7.24.26-024.jpg/500px-Alex_Baena_France_v_Spain_7.24.26-024.jpg', // Álex Baena
    180: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Aurelien_Tchouameni_France_v_Senegal_16_June_2026-447_%28cropped%29.jpg/500px-Aurelien_Tchouameni_France_v_Senegal_16_June_2026-447_%28cropped%29.jpg', // Aurélien Tchouaméni
    181: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Ofrenda_de_la_Liga_y_la_Champions-13-L.Mill%C3%A1n_%2852109790215%29_%28cropped%29.jpg/500px-Ofrenda_de_la_Liga_y_la_Champions-13-L.Mill%C3%A1n_%2852109790215%29_%28cropped%29.jpg', // Eduardo Camavinga
    182: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Derbide_Fenerbah%C3%A7e_Yedek_Oyuncu_Arda_G%C3%BCler_%282021-22_S%C3%BCper_Lig_-_Cropped%29.jpg', // Arda Güler
    183: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Franco_Mastantuono_in_2025_%28cropped%29.jpg/500px-Franco_Mastantuono_in_2025_%28cropped%29.jpg', // Franco Mastantuono
    184: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Ayoze_Perez_20150710.jpg/500px-Ayoze_Perez_20150710.jpg', // Ayoze Pérez
    185: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Ante_Budimir_Croatia_v_Portugal_2_July_2026-034.jpg/500px-Ante_Budimir_Croatia_v_Portugal_2_July_2026-034.jpg', // Ante Budimir
    186: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/UEFA_EURO_qualifiers_Sweden_vs_Spain_20191015_138_%28cropped%29.jpg/500px-UEFA_EURO_qualifiers_Sweden_vs_Spain_20191015_138_%28cropped%29.jpg', // Gerard Moreno
    187: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Lautaro_Martinez_Argentina_v_Spain_19_July_2026-049_%28cropped%29.jpg/500px-Lautaro_Martinez_Argentina_v_Spain_19_July_2026-049_%28cropped%29.jpg', // Lautaro Martínez
    188: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Nicol%C3%B2_Barella_in_2021_%28cropped_2%29.jpg/500px-Nicol%C3%B2_Barella_in_2021_%28cropped_2%29.jpg', // Nicolò Barella
    189: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Rafael_Leao_Croatia_v_Portugal_2_July_2026-187_%28cropped%29.jpg/500px-Rafael_Leao_Croatia_v_Portugal_2_July_2026-187_%28cropped%29.jpg', // Rafael Leão
    190: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Christian_Pulisic_USMNT_v_Belgium_Mar_28_2026-73_%28cropped%29.jpg/500px-Christian_Pulisic_USMNT_v_Belgium_Mar_28_2026-73_%28cropped%29.jpg', // Christian Pulisic
    191: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/%D0%9C%D0%B0%D1%82%D1%87_%C2%AB%D0%94%D0%B8%D0%BD%D0%B0%D0%BC%D0%BE%C2%BB_-_%C2%AB%D0%AE%D0%B2%D0%B5%D0%BD%D1%82%D1%83%D1%81%C2%BB_0-2._20_%D0%BE%D0%BA%D1%82%D1%8F%D0%B1%D1%80%D1%8F_2020_%D0%B3%D0%BE%D0%B4%D0%B0_%E2%80%94_1153905_%28cropped%29.jpg', // Paulo Dybala
    192: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Du%C5%A1an_Vlahovi%C4%87_20261002_%281%29_%28cropped%29.JPG/500px-Du%C5%A1an_Vlahovi%C4%87_20261002_%281%29_%28cropped%29.JPG', // Dušan Vlahović
    193: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Victor-osimhen-nigeria-2024-3-4.jpg/500px-Victor-osimhen-nigeria-2024-3-4.jpg', // Victor Osimhen
    194: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Kvaratskhelia_asse_psg_2425.png/500px-Kvaratskhelia_asse_psg_2425.png', // Khvicha Kvaratskhelia
    195: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Scott_McTominay_Scotland_v_Bolivia_6_June_2026-41.jpg/500px-Scott_McTominay_Scotland_v_Bolivia_6_June_2026-41.jpg', // Scott McTominay
    196: 'https://upload.wikimedia.org/wikipedia/commons/d/d3/Rasmus_H%C3%B8jlund_with_a_fan.jpg', // Rasmus Højlund
    197: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Romelu_Lukaku_Belgium_v_USA_6_July_2026-038.jpg/500px-Romelu_Lukaku_Belgium_v_USA_6_July_2026-038.jpg', // Romelu Lukaku
    198: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/AUT_vs._TUR_2016-03-29_%28342%29.jpg/500px-AUT_vs._TUR_2016-03-29_%28342%29.jpg', // Hakan Çalhanoğlu
    199: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Norway_Italy_-_June_2025_A_36_%28cropped%29.jpg/500px-Norway_Italy_-_June_2025_A_36_%28cropped%29.jpg', // Alessandro Bastoni
    200: 'https://upload.wikimedia.org/wikipedia/commons/b/b7/Edison_ndreca_inter_egnati_%28cropped_Denzel_Dumfries%29.jpg', // Denzel Dumfries
    201: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Norway_Italy_-_June_2025_A_26_%28cropped%29.jpg/500px-Norway_Italy_-_June_2025_A_26_%28cropped%29.jpg', // Federico Dimarco
    202: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Theo_Hernandez_France_v_Sweden_6.30.26-245.jpg/500px-Theo_Hernandez_France_v_Sweden_6.30.26-245.jpg', // Theo Hernández
    203: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Bremer_Brazil_V_Morocco_13_June_2026-143_%28cropped%29.jpg/500px-Bremer_Brazil_V_Morocco_13_June_2026-143_%28cropped%29.jpg', // Gleison Bremer
    204: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Lens_-_Torino_FC_%2802-08-2023%29_47_%28cropped%29.jpg/500px-Lens_-_Torino_FC_%2802-08-2023%29_47_%28cropped%29.jpg', // Alessandro Buongiorno
    205: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/FC_Salzburg_gegen_AS_Roma_%28UEFA_Euroleague_play-off%2C_2023-02-16%29_15_%28cropped%29.jpg/500px-FC_Salzburg_gegen_AS_Roma_%28UEFA_Euroleague_play-off%2C_2023-02-16%29_15_%28cropped%29.jpg', // Gianluca Mancini
    206: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Mike_Maignan_France_v_Norway_26_June_26-132_%28cropped%29.jpg/500px-Mike_Maignan_France_v_Norway_26_June_26-132_%28cropped%29.jpg', // Mike Maignan
    207: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/FC_Salzburg_gegen_Inter_Mailand_%28Testspiel_2023-08-09%29_69.jpg/500px-FC_Salzburg_gegen_Inter_Mailand_%28Testspiel_2023-08-09%29_69.jpg', // Yann Sommer
    208: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Norway_Italy_-_June_2025_A_19_%28cropped%29.jpg/500px-Norway_Italy_-_June_2025_A_19_%28cropped%29.jpg', // Marco Carnesecchi
    209: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Di_Gregorio%2C_Monza_v_Alessandria_%282021%29_%28cropped%29.jpg/500px-Di_Gregorio%2C_Monza_v_Alessandria_%282021%29_%28cropped%29.jpg', // Michele Di Gregorio
    210: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Norway_Italy_-_June_2025_B_03.jpg/500px-Norway_Italy_-_June_2025_B_03.jpg', // Sandro Tonali
    211: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/FC_Zenit_Saint_Petersburg_vs._Juventus%2C_20_October_2021_34_%28Manuel_Locatelli%29.jpg/500px-FC_Zenit_Saint_Petersburg_vs._Juventus%2C_20_October_2021_34_%28Manuel_Locatelli%29.jpg', // Manuel Locatelli
    212: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Nicol%C3%B2_Fagioli_25072026_%283%29_%28cropped%29.jpg/500px-Nicol%C3%B2_Fagioli_25072026_%283%29_%28cropped%29.jpg', // Nicolò Fagioli
    213: 'https://upload.wikimedia.org/wikipedia/commons/c/c6/Manchester_City_2025_06_26_Juventus_%28cropped_to_Reijniders%29.jpg', // Tijjani Reijnders
    214: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Kenan_Y%C4%B1ld%C4%B1z_in_the_international_match_%28March_2025%29_%28cropped%29.jpg', // Kenan Yıldız
    215: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Francisco_Conceicao_Croatia_v_Portugal_2_July_2026-256.jpg/500px-Francisco_Conceicao_Croatia_v_Portugal_2_July_2026-256.jpg', // Francisco Conceição
    216: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Riccardo_Orsolini.jpg/500px-Riccardo_Orsolini.jpg', // Riccardo Orsolini
    217: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Norway_Italy_-_June_2025_A_21_%28cropped%29.jpg/500px-Norway_Italy_-_June_2025_A_21_%28cropped%29.jpg', // Mateo Retegui
    218: 'https://upload.wikimedia.org/wikipedia/commons/0/0b/FC_Zenit_Saint_Petersburg_vs._Juventus%2C_20_October_2021_64_-_Moise_Kean_%28cropped%29.jpg', // Moise Kean
    219: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Ademola_Lookman_%282019%29_%28cropped%29.jpg/500px-Ademola_Lookman_%282019%29_%28cropped%29.jpg', // Ademola Lookman
    220: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Artem_Dovbyk_2025_%28cropped%29.jpeg/500px-Artem_Dovbyk_2025_%28cropped%29.jpeg', // Artem Dovbyk
    221: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Soul%C3%A9_ASRoma_2025_%28cropped%29.jpeg/500px-Soul%C3%A9_ASRoma_2025_%28cropped%29.jpeg', // Matías Soulé
    222: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Nico_Paz_Argentina_v_Spain_19_July_2026-057.jpg/500px-Nico_Paz_Argentina_v_Spain_19_July_2026-057.jpg', // Nico Paz
    223: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Harry_Kane_England_v_Ghana_23_June_2026-219_%28cropped%29.jpg/500px-Harry_Kane_England_v_Ghana_23_June_2026-219_%28cropped%29.jpg', // Harry Kane
    224: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Jamal_Musiala_Ecuador_v_Germany_25_June_2026-174_%28cropped%29.jpg/500px-Jamal_Musiala_Ecuador_v_Germany_25_June_2026-174_%28cropped%29.jpg', // Jamal Musiala
    225: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Michael_Olise_France_v_Senegal_16_June_2026-307_%28cropped%29.jpg/500px-Michael_Olise_France_v_Senegal_16_June_2026-307_%28cropped%29.jpg', // Michael Olise
    226: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Joshua_Kimmich_Ecuador_v_Germany_25_June_2026-149.jpg/500px-Joshua_Kimmich_Ecuador_v_Germany_25_June_2026-149.jpg', // Joshua Kimmich
    227: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Leon_Goretzka_Ecuador_v_Germany_25_June_2026-159.jpg/500px-Leon_Goretzka_Ecuador_v_Germany_25_June_2026-159.jpg', // Leon Goretzka
    228: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Leroy_Sane_Ecuador_v_Germany_25_June_2026-119_%28cropped%29.jpg/500px-Leroy_Sane_Ecuador_v_Germany_25_June_2026-119_%28cropped%29.jpg', // Leroy Sané
    229: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Serge_Gnabry_WC2022.jpg/500px-Serge_Gnabry_WC2022.jpg', // Serge Gnabry
    230: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Dayot_Upamecano_France_v_Senegal_16_June_2026-402_%28cropped%29.jpg/500px-Dayot_Upamecano_France_v_Senegal_16_June_2026-402_%28cropped%29.jpg', // Dayot Upamecano
    231: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Jonathan_Tah_Ecuador_v_Germany_25_June_2026-116.jpg/500px-Jonathan_Tah_Ecuador_v_Germany_25_June_2026-116.jpg', // Jonathan Tah
    232: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Alphonso_Davies_Canada_v_Qatar_18_June_2026-007_%28cropped%29.jpg/500px-Alphonso_Davies_Canada_v_Qatar_18_June_2026-007_%28cropped%29.jpg', // Alphonso Davies
    233: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/2023-08-12_TSV_Schott_Mainz_gegen_Borussia_Dortmund_%28DFB-Pokal_2023-24%29_by_Sandro_Halank%E2%80%93069.jpg/500px-2023-08-12_TSV_Schott_Mainz_gegen_Borussia_Dortmund_%28DFB-Pokal_2023-24%29_by_Sandro_Halank%E2%80%93069.jpg', // Nico Schlotterbeck
    234: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/20180602_FIFA_Friendly_Match_Austria_vs._Germany_Niklas_S%C3%BCle_850_0725.jpg/500px-20180602_FIFA_Friendly_Match_Austria_vs._Germany_Niklas_S%C3%BCle_850_0725.jpg', // Niklas Süle
    235: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/2023-08-12_TSV_Schott_Mainz_gegen_Borussia_Dortmund_%28DFB-Pokal_2023-24%29_by_Sandro_Halank%E2%80%93090.jpg/500px-2023-08-12_TSV_Schott_Mainz_gegen_Borussia_Dortmund_%28DFB-Pokal_2023-24%29_by_Sandro_Halank%E2%80%93090.jpg', // Gregor Kobel
    236: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Oliver_Baumann_Ecuador_v_Germany_25_June_2026-066.jpg/500px-Oliver_Baumann_Ecuador_v_Germany_25_June_2026-066.jpg', // Oliver Baumann
    237: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Serhou_Guirassy_2024_%28cropped%29.jpg/500px-Serhou_Guirassy_2024_%28cropped%29.jpg', // Serhou Guirassy
    238: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/FC_Salzburg_gegen_FC_Bayern_M%C3%BCnchen_%28Championsleague_Achtelfinale_Hinspiel_16._Februar_2022%29_63.jpg/500px-FC_Salzburg_gegen_FC_Bayern_M%C3%BCnchen_%28Championsleague_Achtelfinale_Hinspiel_16._Februar_2022%29_63.jpg', // Karim Adeyemi
    239: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/2019-06-11_Fu%C3%9Fball%2C_M%C3%A4nner%2C_L%C3%A4nderspiel%2C_Deutschland-Estland_StP_2066_LR10_by_Stepro.jpg/500px-2019-06-11_Fu%C3%9Fball%2C_M%C3%A4nner%2C_L%C3%A4nderspiel%2C_Deutschland-Estland_StP_2066_LR10_by_Stepro.jpg', // Julian Brandt
    240: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Marcel_Sabitzer_2020_%28cropped%29.jpg/500px-Marcel_Sabitzer_2020_%28cropped%29.jpg', // Marcel Sabitzer
    241: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Granit_Xhaka_%28cropped%29.jpg/500px-Granit_Xhaka_%28cropped%29.jpg', // Granit Xhaka
    242: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Robert_Andrich%2C_2022-07-31%2C_Saisoner%C3%B6ffnung_Bayer_04%2C_Leverkusen_%281%29_%28cropped%29.jpg/500px-Robert_Andrich%2C_2022-07-31%2C_Saisoner%C3%B6ffnung_Bayer_04%2C_Leverkusen_%281%29_%28cropped%29.jpg', // Robert Andrich
    243: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/FC_RB_Salzburg_gegen_SK_Austria_Klagenfurt_%282023-05-28%29_38_%28cropped%29.jpg/500px-FC_RB_Salzburg_gegen_SK_Austria_Klagenfurt_%282023-05-28%29_38_%28cropped%29.jpg', // Benjamin Šeško
    244: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Lo%C3%AFs_Openda_USMNT_v_Belgium_Mar_28_2026-19_%28cropped%29.jpg/500px-Lo%C3%AFs_Openda_USMNT_v_Belgium_Mar_28_2026-19_%28cropped%29.jpg', // Loïs Openda
    245: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2672_%28Xavi_Simons%29.jpg/500px-2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2672_%28Xavi_Simons%29.jpg', // Xavi Simons
    246: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Arthur_vermeeren-1691915252.png/500px-Arthur_vermeeren-1691915252.png', // Arthur Vermeeren
    247: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Omar_Marmoush_Argentina_v_Egypt_7_July_2026-018.jpg/500px-Omar_Marmoush_Argentina_v_Egypt_7_July_2026-018.jpg', // Omar Marmoush
    250: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Nadiem_Amiri_Ecuador_v_Germany_25_June_2026-158.jpg/500px-Nadiem_Amiri_Ecuador_v_Germany_25_June_2026-158.jpg', // Nadiem Amiri
    251: 'https://upload.wikimedia.org/wikipedia/commons/6/62/Lars_Stindl.jpg', // Lars Stindl
    252: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/NiclasF%C3%BCllkrug_%28cropped%29.jpg/500px-NiclasF%C3%BCllkrug_%28cropped%29.jpg', // Niclas Füllkrug
    253: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Kai_Havertz_Ecuador_v_Germany_25_June_2026-118.jpg/500px-Kai_Havertz_Ecuador_v_Germany_25_June_2026-118.jpg', // Kai Havertz
    254: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/2020-03-10_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League_Achtelfinale%2C_RB_Leipzig_-_Tottenham_Hotspur_1DX_3684_by_Stepro.jpg/500px-2020-03-10_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League_Achtelfinale%2C_RB_Leipzig_-_Tottenham_Hotspur_1DX_3684_by_Stepro.jpg', // Timo Werner
    255: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Ousmane_Dembele_France_v_Senegal_16_June_2026-341_%28cropped%29.jpg/500px-Ousmane_Dembele_France_v_Senegal_16_June_2026-341_%28cropped%29.jpg', // Ousmane Dembélé
    256: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Desire_Doue_France_v_Norway_26_June_26-032.jpg/500px-Desire_Doue_France_v_Norway_26_June_26-032.jpg', // Désiré Doué
    257: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Bradley_Barcola_France_v_Spain_7.24.26-112_%28cropped%29.jpg/500px-Bradley_Barcola_France_v_Spain_7.24.26-112_%28cropped%29.jpg', // Bradley Barcola
    258: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Vitinha_Croatia_v_Portugal_2_July_2026-183_%28cropped%29.jpg/500px-Vitinha_Croatia_v_Portugal_2_July_2026-183_%28cropped%29.jpg', // Vitinha
    259: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Fabian_Ruiz_Argentina_v_Spain_19_July_2026-315_%28cropped%29.jpg/500px-Fabian_Ruiz_Argentina_v_Spain_19_July_2026-315_%28cropped%29.jpg', // Fabián Ruiz
    260: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Joao_Neves_Croatia_v_Portugal_2_July_2026-102_%28cropped%29.jpg/500px-Joao_Neves_Croatia_v_Portugal_2_July_2026-102_%28cropped%29.jpg', // João Neves
    261: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Achraf_Hakimi_Morocco_v_Norway_7_June_2026-32.jpg/500px-Achraf_Hakimi_Morocco_v_Norway_7_June_2026-32.jpg', // Achraf Hakimi
    262: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Nuno_Mendes_Croatia_v_Portugal_2_July_2026-135_%28cropped%29.jpg/500px-Nuno_Mendes_Croatia_v_Portugal_2_July_2026-135_%28cropped%29.jpg', // Nuno Mendes
    263: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Marquinhos_Brazil_V_Morocco_13_June_2026-153_%28cropped%29.jpg/500px-Marquinhos_Brazil_V_Morocco_13_June_2026-153_%28cropped%29.jpg', // Marquinhos
    264: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Willian_Pacho_Ecuador_v_Germany_25_June_2026-228.jpg/500px-Willian_Pacho_Ecuador_v_Germany_25_June_2026-228.jpg', // Willian Pacho
    265: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Norway_Italy_-_June_2025_A_17_%28Gianluigi_Donnarumma%29.jpg/500px-Norway_Italy_-_June_2025_A_17_%28Gianluigi_Donnarumma%29.jpg', // Gianluigi Donnarumma
    266: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Chevalier_ASSE_losc_2425_%28cropped%29.jpg/500px-Chevalier_ASSE_losc_2425_%28cropped%29.jpg', // Lucas Chevalier
    267: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Mason_Greenwood_11_Fenerbah%C3%A7e_20260805_%284%29_%28cropped%29_%28cropped%29.JPG/500px-Mason_Greenwood_11_Fenerbah%C3%A7e_20260805_%284%29_%28cropped%29_%28cropped%29.JPG', // Mason Greenwood
    268: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Adrien_Rabiot_France_v_Senegal_16_June_2026-253.jpg/500px-Adrien_Rabiot_France_v_Senegal_16_June_2026-253.jpg', // Adrien Rabiot
    269: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Pierre-Emile_H%C3%B8jbjerg.jpg/500px-Pierre-Emile_H%C3%B8jbjerg.jpg', // Pierre-Emile Højbjerg
    270: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/1_Pierre-Emerick_Aubameyang_%28cropped%29.jpg/500px-1_Pierre-Emerick_Aubameyang_%28cropped%29.jpg', // Pierre-Emerick Aubameyang
    271: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Lacazette_asse_ol_2425.png/500px-Lacazette_asse_ol_2425.png', // Alexandre Lacazette
    272: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Tolisso_asse_ol_2425.png/500px-Tolisso_asse_ol_2425.png', // Corentin Tolisso
    273: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Rayan_Cherki_France_v_Norway_26_June_26-114.jpg/500px-Rayan_Cherki_France_v_Norway_26_June_26-114.jpg', // Rayan Cherki
    274: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Maghnes_Akliouche_France_v_Senegal_16_June_2026-512.jpg/500px-Maghnes_Akliouche_France_v_Senegal_16_June_2026-512.jpg', // Maghnes Akliouche
    275: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Minamino_asse_asm_2425.png/500px-Minamino_asse_asm_2425.png', // Takumi Minamino
    276: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Folarin_Balogun_Australia_v_USA_19_June_2026-64.jpg/500px-Folarin_Balogun_Australia_v_USA_19_June_2026-64.jpg', // Folarin Balogun
    277: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Jonathan_David_Canada_v_Qatar_18_June_2026-242_%28cropped%29.jpg/500px-Jonathan_David_Canada_v_Qatar_18_June_2026-242_%28cropped%29.jpg', // Jonathan David
    278: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Zhegrova_asselosc_2425_%28cropped%29.jpg/500px-Zhegrova_asselosc_2425_%28cropped%29.jpg', // Edon Zhegrova
    279: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Clauss_asse_ogcn_2425.png/500px-Clauss_asse_ogcn_2425.png', // Jonathan Clauss
    280: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Benjamin_Pavard_20180709.jpg/500px-Benjamin_Pavard_20180709.jpg', // Benjamin Pavard
    281: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Malick_Thiaw_Ecuador_v_Germany_25_June_2026-230_%28cropped%29.jpg/500px-Malick_Thiaw_Ecuador_v_Germany_25_June_2026-230_%28cropped%29.jpg', // Malick Thiaw
    282: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Norway_Italy_-_June_2025_A_29_%28cropped%29.jpg/500px-Norway_Italy_-_June_2025_A_29_%28cropped%29.jpg', // Destiny Udogie
    283: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Brice_Samba_France_v_Senegal_16_June_2026-280_%28cropped%29.jpg/500px-Brice_Samba_France_v_Senegal_16_June_2026-280_%28cropped%29.jpg', // Brice Samba
    284: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Robin_Risser_France_v_Senegal_16_June_2026-403_%28cropped%29.jpg/500px-Robin_Risser_France_v_Senegal_16_June_2026-403_%28cropped%29.jpg', // Robin Risser
    285: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/RC_Lens_-_OGC_Nice_%2810-04-2022%29_6_%28cropped%29.jpg/500px-RC_Lens_-_OGC_Nice_%2810-04-2022%29_6_%28cropped%29.jpg', // Khéphren Thuram
    286: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Warren_Zaire-Emery_France_v_Senegal_16_June_2026-279.jpg/500px-Warren_Zaire-Emery_France_v_Senegal_16_June_2026-279.jpg', // Warren Zaïre-Emery
    287: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Lens_-_Marseille_%2822-01-2022%29_17.jpg/500px-Lens_-_Marseille_%2822-01-2022%29_17.jpg', // Boubacar Kamara
    288: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/2022128160447_2022-05-08_Fussball_Eintracht_Frankfurt_vs_Borussia_M%C3%B6nchengladbach_-_Sven_-_1D_X_MK_II_-_1422_-_B70I7533_%28cropped%29.jpg/500px-2022128160447_2022-05-08_Fussball_Eintracht_Frankfurt_vs_Borussia_M%C3%B6nchengladbach_-_Sven_-_1D_X_MK_II_-_1422_-_B70I7533_%28cropped%29.jpg', // Breel Embolo
    289: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Kalimuendo_asse_srfc_2425.png/500px-Kalimuendo_asse_srfc_2425.png', // Arnaud Kalimuendo
    290: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Viktor_Gyokeres_France_v_Sweden_6.30.26-123_%28cropped%29.jpg/500px-Viktor_Gyokeres_France_v_Sweden_6.30.26-123_%28cropped%29.jpg', // Viktor Gyökeres
    291: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Oscar_Gloukh_%28cropped%29.jpg/500px-Oscar_Gloukh_%28cropped%29.jpg', // Oscar Gloukh
    292: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/VangelisPavlidis.jpg/500px-VangelisPavlidis.jpg', // Vangelis Pavlidis
    293: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Kerem_Akt%C3%BCrko%C4%9Flu_9_Fenerbah%C3%A7e_20260805_%2811%29.JPG/500px-Kerem_Akt%C3%BCrko%C4%9Flu_9_Fenerbah%C3%A7e_20260805_%2811%29.JPG', // Kerem Aktürkoğlu
    294: 'https://upload.wikimedia.org/wikipedia/commons/6/61/Frenkie_De_Jong_%282025%292_%28cropped%29.png', // Frenkie de Jong
    295: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Cody_Gakpo_Liverpool_FC_20261103_%281%29_%28cropped%29.JPG/500px-Cody_Gakpo_Liverpool_FC_20261103_%281%29_%28cropped%29.JPG', // Cody Gakpo
    296: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Youri_Tielemans_USMNT_v_Belgium_Mar_28_2026-20_%28cropped%29.jpg/500px-Youri_Tielemans_USMNT_v_Belgium_Mar_28_2026-20_%28cropped%29.jpg', // Youri Tielemans
    297: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/J%C3%A9r%C3%A9my_Doku_USMNT_v_Belgium_Mar_28_2026-27_%28cropped%29.jpg/500px-J%C3%A9r%C3%A9my_Doku_USMNT_v_Belgium_Mar_28_2026-27_%28cropped%29.jpg', // Jérémy Doku
    298: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Francisco_Trinc%C3%A3o_USMNT_v_Portugal_Mar_31_2026-55_%28cropped%29.jpg/500px-Francisco_Trinc%C3%A3o_USMNT_v_Portugal_Mar_31_2026-55_%28cropped%29.jpg', // Francisco Trincão
    299: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Pedro_Gon%C3%A7alves_USMNT_v_Portugal_Mar_31_2026-7.jpg/500px-Pedro_Gon%C3%A7alves_USMNT_v_Portugal_Mar_31_2026-7.jpg', // Pedro Gonçalves
    300: 'https://upload.wikimedia.org/wikipedia/commons/6/64/MortenHjulmandSporting24.jpg', // Morten Hjulmand
    301: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/RC_Lens_-_Lille_OSC_%2808-10-2023%29_17_%28cropped%29.jpg/500px-RC_Lens_-_Lille_OSC_%2808-10-2023%29_17_%28cropped%29.jpg', // Hákon Haraldsson
    302: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Oscar_Bobb_France_v_Norway_26_June_26-045.jpg/500px-Oscar_Bobb_France_v_Norway_26_June_26-045.jpg', // Oscar Bobb
    303: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Antonio_Nusa_Morocco_v_Norway_7_June_2026-110_%28cropped%29.jpg/500px-Antonio_Nusa_Morocco_v_Norway_7_June_2026-110_%28cropped%29.jpg', // Antonio Nusa
    304: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Andreas_Schjelderup_France_v_Norway_26_June_26-111_%28cropped%29.jpg/500px-Andreas_Schjelderup_France_v_Norway_26_June_26-111_%28cropped%29.jpg', // Andreas Schjelderup
    305: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Heorhiy_Sudakov_2026.jpg/500px-Heorhiy_Sudakov_2026.jpg', // Georgiy Sudakov
    306: 'https://upload.wikimedia.org/wikipedia/commons/7/77/%D0%9E%D1%82%D0%B1%D0%BE%D1%80_%D0%BA_%D0%A7%D0%9C-2022._%D0%A3%D0%BA%D1%80%D0%B0%D0%B8%D0%BD%D0%B0_-_%D0%9A%D0%B0%D0%B7%D0%B0%D1%85%D1%81%D1%82%D0%B0%D0%BD_1-1._31_%D0%BC%D0%B0%D1%80%D1%82%D0%B0_2021_%D0%B3%D0%BE%D0%B4%D0%B0_%E2%80%94_1212878_%28cropped%29.jpg', // Anatoliy Trubin
    307: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Andriy_Lunin%2C_Real_Madrid%2C_2022.jpg/500px-Andriy_Lunin%2C_Real_Madrid%2C_2022.jpg', // Andriy Lunin
    308: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Liverpool_Players_04012026_%285%29_-_Mamardashvili.jpg/500px-Liverpool_Players_04012026_%285%29_-_Mamardashvili.jpg', // Giorgi Mamardashvili
    309: 'https://upload.wikimedia.org/wikipedia/commons/6/60/Mikautadze_asse_ol_2425.png', // Georges Mikautadze
    310: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Orkun_K%C3%B6k%C3%A7%C3%BC_20260121_%282%29_-_cropped_version.jpg/500px-Orkun_K%C3%B6k%C3%A7%C3%BC_20260121_%282%29_-_cropped_version.jpg', // Orkun Kökçü
    311: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Ismael_Saibari_Brazil_V_Morocco_13_June_2026-152.jpg/500px-Ismael_Saibari_Brazil_V_Morocco_13_June_2026-152.jpg', // Ismael Saibari
    312: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Hakim_Ziyech_2021.jpg', // Hakim Ziyech
    313: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Noussair_Mazraoui_France_v_Morocco_9_July_2026-125_%28cropped%29.jpg/500px-Noussair_Mazraoui_France_v_Morocco_9_July_2026-125_%28cropped%29.jpg', // Noussair Mazraoui
    314: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Yassine_Bounou_Brazil_V_Morocco_13_June_2026-169.jpg/500px-Yassine_Bounou_Brazil_V_Morocco_13_June_2026-169.jpg', // Yassine Bounou
    315: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Brahim_Diaz_Morocco_v_Norway_7_June_2026-36_%28cropped_3-4%29.jpg/500px-Brahim_Diaz_Morocco_v_Norway_7_June_2026-36_%28cropped_3-4%29.jpg', // Brahim Díaz
    316: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Abdessamad_Ezzalzouli_Morocco_v_Norway_7_June_2026-38.jpg/500px-Abdessamad_Ezzalzouli_Morocco_v_Norway_7_June_2026-38.jpg', // Abdessamad Ezzalzouli
    54: 'https://assets.kooora.com/images/v3/kooora_1041020_1/koo_281948.jpg', // Yousuf Al-Thunayan (kooora)
    60: 'https://media.bolavip.com/wp-content/uploads/sites/10/2024/03/28081150/Abdullah-Al-Hamdan-1200x740.webp', // Abdullah Al-Hamdan (bolavip)
    63: 'https://r2.thesportsdb.com/images/media/player/cutout/lfxn2a1668800879.png', // Abdulellah Al-Malki (thesportsdb)
    69: 'https://cp.slaati.com//wp-content/uploads/2023/09/2c027adf-b623-4a15-b57f-e5596263683c.jpeg', // Faisal Al-Ghamdi (slaati)
    70: 'https://www.ogol.com.br/img/jogadores/new/53/88/1505388_musab_al_juwayr_20260615222547.jpg', // Musab Al-Juwayr (ogol)
    73: 'https://www.playmakerstats.com/img/planteis/new/19/99/11581999_haroune_camara_20240911115333.png', // Haroune Camara (playmakerstats)
    75: 'https://cdn-img.staticzz.com/img/jogadores/new/92/50/789250_moteb_al_harbi_20250206172002.png', // Moteb Al-Harbi (zerozero)
    76: 'https://img.a.transfermarkt.technology/foto/galerie/jehad-thakri-al-qadsiah-fc-1698420768-120603.jpg?lm=4711', // Jehad Thakri (transfermarkt)
    78: 'https://www.zerozero.com.ve/img/jogadores/new/54/00/1505400_mohammed_abu_al_shamat_20260615223726.png', // Mohammed Abu Al-Shamat (zerozero)
    80: 'https://arriyadiyah.com/media/thumb/7e/e8/800_f3fa19ac95.png', // Khalid Al-Ghannam (arriyadiyah)
    82: 'https://media.futbolfantasy.com/thumb/400x400/v202506191725/uploads/images/jugadores/ficha-seleccion/11088.png', // Mohammed Al-Yami (futbolfantasy)
    83: 'https://cdn-img.staticzz.com/img/planteis/new/64/74/11646474_awn_al_saluli_20241121154446.png', // Awn Al-Saluli (zerozero)
    84: 'https://football-sa.com/wp-content/uploads/2025/02/%D9%A2%D9%A0%D9%A2%D9%A5%D9%A0%D9%A2%D9%A1%D9%A8_%D9%A1%D9%A8%D9%A2%D9%A0%D9%A2%D9%A2-scaled.jpg', // Waleed Al-Ahmad (football-sa, nameplate)
    86: 'https://www.ceroacero.es/img/jogadores/new/47/61/1324761_abdulaziz_al_othman_20250102170124.png', // Abdulaziz Al-Othman (ceroacero)
    179: 'https://icdn.caughtoffside.com/2025/11/Pablo-Barrios-in-action-for-Atletico-Madrid.jpg', // Pablo Barrios (caughtoffside)
    248: 'https://www.absolutfussball.com/assets/images/44/935/44935784-brajan-gruda-1S7a.jpg', // Brajan Gruda (absolutfussball)
    249: 'https://cdn-img.staticzz.com/img/jogadores/new/86/89/1218689_jonathan_burkardt_20241215113910.jpg', // Jonathan Burkardt (zerozero)
  };

  const players = raw.map((r, i) => ({
    id: i + 1,
    name: r[0],
    en: r[1],
    pos: r[2],
    rating: r[3],
    cat: r[4],
    pools: r[5].split(' '),
    photo: PHOTOS[i + 1] || null,
  }));

  const categories = {
    icon:     { label: 'آيكون',        color: '#b8860b', color2: '#3a2a00' },
    legend:   { label: 'أسطورة',       color: '#7c3aed', color2: '#2a1060' },
    saudi:    { label: 'الدوري السعودي', color: '#0a7d4f', color2: '#043d27' },
    england:  { label: 'الدوري الإنجليزي', color: '#5b21b6', color2: '#1e0a4a' },
    spain:    { label: 'الدوري الإسباني', color: '#c2410c', color2: '#4a1802' },
    italy:    { label: 'الدوري الإيطالي', color: '#0369a1', color2: '#082f49' },
    germany:  { label: 'الدوري الألماني', color: '#b91c1c', color2: '#450a0a' },
    france:   { label: 'الدوري الفرنسي', color: '#0e7490', color2: '#083344' },
    asia:     { label: 'آسيا',         color: '#a16207', color2: '#422006' },
    europe:   { label: 'أوروبا',       color: '#1d4ed8', color2: '#172554' },
  };

  const pools = [
    { id: 'saudi',   label: 'الدوري السعودي', badge: 'SA', color: '#0a7d4f', logo: 'https://thumb.wikimedia.org/wikipedia/en/thumb/7/75/Roshn_Saudi_League_Logo.svg/330px-Roshn_Saudi_League_Logo.svg.png' },
    { id: 'asia',    label: 'آسيا',            badge: 'AS', color: '#a16207', logo: 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/d7/AFC_Champions_League_Elite_logo.svg/330px-AFC_Champions_League_Elite_logo.svg.png' },
    { id: 'europe',  label: 'أوروبا',          badge: 'EU', color: '#1d4ed8', logo: 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f5/UEFA_Champions_League.svg/330px-UEFA_Champions_League.svg.png' },
    { id: 'england', label: 'الدوري الإنجليزي', badge: 'EN', color: '#5b21b6', logo: 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f2/Premier_League_Logo.svg/330px-Premier_League_Logo.svg.png' },
    { id: 'spain',   label: 'الدوري الإسباني', badge: 'ES', color: '#c2410c', logo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/LaLiga_EA_Sports_2023_Vertical_Logo.svg/330px-LaLiga_EA_Sports_2023_Vertical_Logo.svg.png' },
    { id: 'italy',   label: 'الدوري الإيطالي', badge: 'IT', color: '#0369a1', logo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Serie_A_logo_2022.svg/330px-Serie_A_logo_2022.svg.png' },
    { id: 'germany', label: 'الدوري الألماني', badge: 'DE', color: '#b91c1c', logo: 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/df/Bundesliga_logo_(2017).svg/330px-Bundesliga_logo_(2017).svg.png' },
    { id: 'france',  label: 'الدوري الفرنسي', badge: 'FR', color: '#0e7490', logo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Logo_Ligue_1_McDonald%27s_2024.svg/330px-Logo_Ligue_1_McDonald%27s_2024.svg.png' },
    { id: 'random',  label: 'عشوائي',          badge: '؟',  color: '#374151', logo: null },
  ];

  function poolPlayers(poolId) {
    if (poolId === 'random') return players.slice();
    return players.filter(p => p.pools.includes(poolId));
  }

  return { players, categories, pools, poolPlayers };
});
