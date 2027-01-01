const fs=require('fs'),vm=require('vm'),path=require('path').join(__dirname,'..','public')+'/';
const appEl={innerHTML:''};
const ctx={console,setTimeout,clearTimeout,setInterval:()=>0,clearInterval(){},alert(){},URLSearchParams,fetch:async()=>({ok:true,json:async()=>({version:18})}),sessionStorage:{getItem:()=>null,setItem(){}}};
ctx.window=ctx; ctx.self=ctx;
ctx.document={getElementById:id=>id==='app'?appEl:null,body:{dataset:{}},images:[],addEventListener(){},hidden:false}; ctx.addEventListener=()=>{};
ctx.location={search:'',origin:'http://x',pathname:'/'};
ctx.localStorage={setItem(){},getItem(){return null}};
ctx.history={replaceState(){}};
vm.createContext(ctx);
for(const f of ['players.js','items.js','logic.js','questions.js','squares.js','app.js']) vm.runInContext(fs.readFileSync(path+f,'utf8'),ctx,{filename:f});
const assert=require('assert');
// Platform home first: Lamma-style big game cards with each game's
// logo inside its card, start + info buttons, tags and a new badge.
assert(appEl.innerHTML.includes('مزاد النجوم')&&appEl.innerHTML.includes('تحدي المربعات')&&appEl.innerHTML.includes('ابدأ اللعب'),'platform cards');
for(const t of ['platform-bar','ألعاب','big-game','logo-auction','logo-squares','start-play','info-btn','big-game-tags','new-badge','جديد']) assert(appEl.innerHTML.includes(t),'platform: '+t);
assert.strictEqual((appEl.innerHTML.match(/ابدأ اللعب/g)||[]).length,2,'two start buttons');
assert(appEl.innerHTML.includes('squares-logo.jpg?v=18')&&appEl.innerHTML.includes('alt="تحدي المربعات"'),'supplied squares logo on platform');
assert(appEl.innerHTML.includes('auction-logo.jpg?v=18')&&appEl.innerHTML.includes('alt="مزاد النجوم"'),'supplied auction logo on platform');
assert(!appEl.innerHTML.includes('حرب المربعات'),'old squares name gone');
ctx.openGameInfo('squares');
for(const t of ['info-sheet','squares-logo.jpg?v=18','10 ألوان','ما أحد يعرف وش داخل الرقم','قبل اختيار الرقم','أكشن كارد']) assert(appEl.innerHTML.includes(t),'squares info: '+t);
ctx.closeGameInfo();
assert(!appEl.innerHTML.includes('info-sheet'),'info sheet closes');
ctx.openGameInfo('auction');
assert(appEl.innerHTML.includes('الأقوى دائمًا يفوز'),'auction info');
assert(appEl.innerHTML.includes('auction-logo.jpg?v=18'),'supplied auction logo in info');
ctx.closeGameInfo();
ctx.renderHome();
assert(!appEl.innerHTML.includes('auction-logo.jpg'),'auction logo artwork stays outside the game');
assert(appEl.innerHTML.includes('العب مع صديقك')&&appEl.innerHTML.includes('العب ضد العالم')&&appEl.innerHTML.includes('نفس الجهاز'));
assert(appEl.innerHTML.includes('رجوع للمنصة'),'auction back to platform');
assert(!appEl.innerHTML.includes('نفس الجوال'));
assert(appEl.innerHTML.includes('اختر الطور'));
ctx.chooseMode('same');
assert(appEl.innerHTML.includes('مدن ومعالم')&&appEl.innerHTML.includes('بحر'));
// Football setup: one shared formation picked by hand in every current
// mode (friend room host / same device / vs computer); random formation
// is reserved for the future online tournament / stranger mode.
for(const m of ['same','computer','online']){
  ctx.renderHome(); ctx.chooseMode(m); ctx.setCategory('football');
  assert.strictEqual((appEl.innerHTML.match(/formation-btn/g)||[]).length,6,m+': six formation buttons');
  assert(appEl.innerHTML.includes('التشكيلة (نفسها للفريقين)'),m+': shared formation heading');
}
assert.strictEqual(typeof ctx.setFormation,'function','setFormation handler exists');
ctx.renderHome(); ctx.chooseMode('same'); ctx.setCategory('football'); ctx.setFormation('2-2');
assert(appEl.innerHTML.includes("formation-btn selected")&&appEl.innerHTML.includes('2-2'),'picked formation marked selected');
for(const cat of ['football','cities','sea']){
  ctx.renderHome(); ctx.chooseMode('same'); ctx.setCategory(cat);
  if(cat==='football'){ ctx.setPool('england'); ctx.setFormation('1-2-1'); }
  ctx.startGame();
  assert(appEl.innerHTML.includes('الجولة 1 من 5'),cat+' auction');
  let matchFormation=null, roundWords=null;
  if(cat==='football'){
    const m=appEl.innerHTML.match(/تشكيلة المباراة: <b>([0-9-]+)<\/b>/);
    assert(m,'match formation banner at first round');
    matchFormation=m[1];
    assert.strictEqual(matchFormation,'1-2-1','hand-picked shared formation in match');
    const posAr={FWD:'هجوم',MID:'وسط',DEF:'دفاع',GK:'حارس'};
    roundWords=ctx.ANA_LOGIC.formationPositions(matchFormation).map(p=>posAr[p]);
    assert(appEl.innerHTML.includes('الجولة 1 من 5: هجوم'),'round 1 is attack');
  }
  assert(appEl.innerHTML.includes('باقي'),cat+' money');
  for(let i=0;i<5;i++){
    if(cat==='football') assert(appEl.innerHTML.includes('الجولة '+(i+1)+' من 5: '+roundWords[i]),'football round '+(i+1)+' position');
    ctx.doPass(); assert(appEl.innerHTML.includes('نهاية الجولة'),cat+' roundEnd'); ctx.doNext();
  }
  if(cat==='football') assert((appEl.innerHTML.match(new RegExp('\\('+matchFormation.replace(/-/g,'\\-')+'\\)','g'))||[]).length===2,'same hand-picked formation shown for both teams in result');
  assert(appEl.innerHTML.includes('النتيجة النهائية'),cat+' result');
  assert(appEl.innerHTML.includes('ليش'),cat+' why');
  assert(!appEl.innerHTML.includes('squad-cards'),cat+' no cards below');
  console.log(cat,'full local match ok');
}
// Big Space-style source cards: leagues, cities and sea.
ctx.renderHome(); ctx.chooseMode('same'); ctx.setCategory('football');
assert(appEl.innerHTML.includes('اختر الدوري')&&appEl.innerHTML.includes('نجوم المزاد بيجون من الدوري اللي تختاره'),'league heading');
assert.strictEqual((appEl.innerHTML.match(/league-card/g)||[]).length,9,'six big leagues + three alt cards');
for(const t of ['الدوري السعودي','الدوري الإنجليزي','الدوري الإسباني','الدوري الإيطالي','الدوري الألماني','الدوري الفرنسي','أو اختر طور ثاني','آسيا','أوروبا كلها','عشوائي','اخترت','التالي: فريقي','pick-check']) assert(appEl.innerHTML.includes(t),'football card: '+t);
ctx.setPool('england');
assert(appEl.innerHTML.includes('league-card  selected')||appEl.innerHTML.includes('selected'),'picked league marked');
assert(appEl.innerHTML.includes('<b>الدوري الإنجليزي</b>'),'chosen bar shows England');
ctx.renderHome(); ctx.chooseMode('same'); ctx.setCategory('cities');
for(const t of ['اختر المعالم','معالم السعودية','معالم الخليج','معالم العالم','اخترت','التالي: مدينتي']) assert(appEl.innerHTML.includes(t),'cities card: '+t);
ctx.renderHome(); ctx.chooseMode('same'); ctx.setCategory('sea');
for(const t of ['اختر طور البحر','مخلوقات البحر','سفن وجزر','الكل','اخترت','التالي: سفينتي']) assert(appEl.innerHTML.includes(t),'sea card: '+t);
ctx.renderFriend();
assert(appEl.innerHTML.includes('إنشاء غرفة')&&appEl.innerHTML.includes('الدخول بكود أو باركود'));
ctx.chooseJoin();
assert(appEl.innerHTML.includes('امسح الباركود'),'join screen has in-page scan button');
assert(appEl.innerHTML.includes('startBarcodeScanner'),'scan button wired');
assert(appEl.innerHTML.includes('كود الغرفة (8 حروف وأرقام)'),'manual code entry remains');
assert(appEl.innerHTML.includes('بكاميرا جوالك'),'phone-camera alternative remains');
// No example names under source cards (Asir: clean cards), version shown,
// Saudi football badge is the league, not the cities label.
for(const t of ['رونالدو، بنزيما','هالاند، صلاح','برج المملكة، ساعة مكة','الحوت الأزرق، القرش الأبيض','league-stars']) assert(!appEl.innerHTML.includes(t),'no examples: '+t);
assert.strictEqual(vm.runInContext('APP_VERSION',ctx),18,'app version 18');
const hamdan=ctx.ANA_PLAYERS.players.find(p=>p.name==='عبدالله الحمدان');
assert(hamdan.photo,'Hamdan has a photo');
assert(ctx.itemCard(hamdan).includes('الدوري السعودي'),'Saudi player badge is the league');
assert(!ctx.itemCard(hamdan).includes('معالم السعودية'),'Saudi player badge is not cities label');
const ithra=ctx.ANA_ITEMS.cities.find(x=>x.name==='إثراء');
assert(ithra.photo&&ctx.itemCard(ithra).includes('معالم السعودية'),'Ithra photo + cities badge');
// Squares entry screen: big logo, ابدأ لعبة / انضم للعبة / طريقة اللعب,
// home button back to platform, أحد ألعاب ANA underneath.
ctx.renderPlatform(); ctx.renderSquaresHome();
for(const t of ['sq-entry','entry-home-btn','squares-logo.jpg?v=18','ابدأ لعبة','انضم للعبة','طريقة اللعب','أحد ألعاب','ANA']) assert(appEl.innerHTML.includes(t),'squares entry: '+t);
ctx.openGameInfo('squares','squares');
assert(appEl.innerHTML.includes('info-sheet'),'طريقة اللعب opens the explanation');
ctx.closeGameInfo();
assert(appEl.innerHTML.includes('ابدأ لعبة')&&!appEl.innerHTML.includes('info-sheet'),'closing returns to squares entry');
// ابدأ لعبة -> same device / room choice -> names+colours+times -> ابدأ -> categories.
ctx.renderSquaresStart();
assert(appEl.innerHTML.includes('نفس الجهاز')&&appEl.innerHTML.includes('إنشاء غرفة لصديق'),'start choice');
ctx.sqChooseMode('same');
for(const t of ['الفريق الأول: الاسم واللون','الفريق الثاني: الاسم واللون','وقت الإجابة لكل فريق','>ابدأ</button>']) assert(appEl.innerHTML.includes(t),'squares step1: '+t);
assert(!appEl.innerHTML.includes('قوائم الأسئلة'),'categories come after names/colours');
// Colour picker: 10 colours per team, the other team's colour locked.
assert.strictEqual((appEl.innerHTML.match(/sq-color /g)||[]).length,20,'10 colours x2 teams');
for(const t of ['أحمر','أزرق','أخضر','أصفر','برتقالي','بنفسجي','وردي','سماوي','بني','رمادي','مأخوذ']) assert(appEl.innerHTML.includes(t),'colour: '+t);
ctx.sqSetColor(0,'purple');
assert(appEl.innerHTML.includes('sq-color selected'),'picked colour marked');
ctx.sqSetupNext();
for(const t of ['قوائم الأسئلة','اختر 5 أنواع أسئلة','أسئلة عامة','طب','رياضيات','رياضة','أمثال','سيرة نبوية','عواصم ومدن','خرائط','تاريخ','سيارات']) assert(appEl.innerHTML.includes(t),'squares categories: '+t);
assert.strictEqual((appEl.innerHTML.match(/sq-cat-card/g)||[]).length,10,'ten category cards');
for(const t of ['حيوانات','أكلات','كورة']) assert(!appEl.innerHTML.includes('sq-cat-name">'+t),'old type gone: '+t);
ctx.sqStart();
assert(appEl.innerHTML.includes('sq-board')&&appEl.innerHTML.includes('يختار رقمًا'),'squares board');
// Numbers only: no category name/icon inside squares, top is name+points,
// action cards are real cards under the board.
assert(!appEl.innerHTML.includes('sq-cell-cat'),'no category inside squares');
for(const t of ['sq-team-points','نقطة','sq-action-card','خيارات','تغيير سؤال','أخذ مربع','أكشن كارد']) assert(appEl.innerHTML.includes(t),'board: '+t);
assert(appEl.innerHTML.indexOf('sq-board')<appEl.innerHTML.indexOf('sq-action-card'),'action cards under board');
{
  let guard=0;
  while(vm.runInContext('sqState',ctx).phase!=='finished'&&guard++<200){
    const st=vm.runInContext('sqState',ctx);
    if(st.phase==='choose'){ ctx.sqCell(ctx.ANA_SQUARES.availableCells(st.board)[0]);
      assert(appEl.innerHTML.includes('sq-timer-ring')&&appEl.innerHTML.includes('sqTimerNum'),'big timer on question open'); }
    else if(st.phase==='answer'){
      const ans=ctx.ANA_QUESTIONS.byId[st.question.id].answer;
      ctx.sqAct('answer',{text:st.turn===st.starter?ans:'جواب غلط'});
    }
    else if(st.phase==='reveal'){ ctx.sqConfirm(); }
    else break;
  }
  assert(appEl.innerHTML.includes('العب مرة ثانية'),'squares result');
  console.log('squares full same-device match ok');
}
console.log('DOM FLOW OK');
