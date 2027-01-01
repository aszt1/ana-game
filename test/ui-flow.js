const fs=require('fs'),vm=require('vm'),path=require('path').join(__dirname,'..','public')+'/';
const appEl={innerHTML:''};
const ctx={console,setTimeout,clearTimeout,setInterval:()=>0,clearInterval(){},alert(){},URLSearchParams,fetch:async()=>({ok:true,json:async()=>({version:19})}),sessionStorage:{getItem:()=>null,setItem(){}}};
ctx.window=ctx; ctx.self=ctx;
ctx.document={getElementById:id=>id==='app'?appEl:null,body:{dataset:{}},images:[],addEventListener(){},hidden:false}; ctx.addEventListener=()=>{};
ctx.location={search:'',origin:'http://x',pathname:'/'};
ctx.localStorage={setItem(){},getItem(){return null}};
ctx.history={replaceState(){}};
vm.createContext(ctx);
for(const f of ['players.js','items.js','logic.js','questions.js','squares.js','app.js']) vm.runInContext(fs.readFileSync(path+f,'utf8'),ctx,{filename:f});
const assert=require('assert');
// Platform home first (v19): v11 menu Asir approved («حلو») — لعبتان
// pill, big game cards, his white «ألعاب ANA» logo, light off-white
// menu («كل شي بالأبيض بس ما يكون يعمي العين») — with his corrections:
// no tag pills on the cards (فريقان
// etc. moved inside the ؟ sheet), glossy gold ؟ button, and ابدأ اللعب
// + ؟ at the TOP of each card above the game logo («فرق عن لمه»).
assert(appEl.innerHTML.includes('مزاد النجوم')&&appEl.innerHTML.includes('تحدي المربعات')&&appEl.innerHTML.includes('ابدأ اللعب'),'platform cards');
for(const t of ['platform-bar','platform-logo','assets/ana-games-logo-light.webp?v=19','alt="ألعاب ANA"','لعبتان','big-game game-auction','big-game game-squares','big-game-actions','start-play','info-btn','new-badge','جديد','plat-play-icon','plat-info-mark']) assert(appEl.innerHTML.includes(t),'platform: '+t);
assert(!appEl.innerHTML.includes('assets/ana-games-logo.webp'),'black logo version replaced by white one on platform');
assert(!appEl.innerHTML.includes('big-game-tags')&&!appEl.innerHTML.includes('فريقان')&&!appEl.innerHTML.includes('كورة ومدن وبحر')&&!appEl.innerHTML.includes('أكشن كارد'),'card tags removed from platform');
assert(!appEl.innerHTML.includes('ana-platform-logo'),'old colourful generated logo gone');
assert(!appEl.innerHTML.includes('plat-card')&&!appEl.innerHTML.includes('platform-head'),'v10 premium-card menu gone, back to v18 layout');
assert.strictEqual((appEl.innerHTML.match(/plat-play-icon/g)||[]).length,2,'play icon on both cards');
assert.strictEqual((appEl.innerHTML.match(/plat-info-mark/g)||[]).length,2,'؟ mark on both cards');
// Buttons above the logo on both cards.
for(const logo of ['logo-auction','logo-squares']){
  const card=appEl.innerHTML.slice(appEl.innerHTML.indexOf(logo)-600,appEl.innerHTML.indexOf(logo));
  assert(card.includes('big-game-actions'),'actions above '+logo);
}
assert.strictEqual((appEl.innerHTML.match(/ابدأ اللعب/g)||[]).length,4,'two start buttons (+aria labels)');
assert(appEl.innerHTML.includes('squares-logo.jpg?v=19')&&appEl.innerHTML.includes('alt="تحدي المربعات"'),'supplied squares logo on platform');
assert(appEl.innerHTML.includes('auction-logo.jpg?v=19')&&appEl.innerHTML.includes('alt="مزاد النجوم"'),'supplied auction logo on platform');
assert(!appEl.innerHTML.includes('حرب المربعات'),'old squares name gone');
ctx.openGameInfo('squares');
for(const t of ['info-sheet','info-tags','فريقان','أسئلة','plat-teams-icon','squares-logo.jpg?v=19','10 ألوان','ما أحد يعرف وش داخل الرقم','قبل اختيار الرقم','أكشن كارد','بصوتهم','إظهار الإجابة','اسم فريقه']) assert(appEl.innerHTML.includes(t),'squares info: '+t);
ctx.closeGameInfo();
assert(!appEl.innerHTML.includes('info-sheet'),'info sheet closes');
ctx.openGameInfo('auction');
for(const t of ['info-tags','فريقان','مزاد','كورة ومدن وبحر']) assert(appEl.innerHTML.includes(t),'auction info tags: '+t);
assert(appEl.innerHTML.includes('الأقوى دائمًا يفوز'),'auction info');
assert(appEl.innerHTML.includes('auction-logo.jpg?v=19'),'supplied auction logo in info');
ctx.closeGameInfo();
ctx.renderHome();
assert(!appEl.innerHTML.includes('auction-logo.jpg'),'auction logo artwork stays outside the game');
assert(appEl.innerHTML.includes('aria-label="ANA"')&&appEl.innerHTML.includes('anaLine'),'ANA logo restored inside auction home');
// Auction interior = v18 exactly, only the logo differs (Asir: «ما ابي
// تغير فيها شي بس حط الشعار القديم فقط»): bright green entry panel,
// no v19 dark glossy override on .entry-auction.
const css=fs.readFileSync(path+'style.css','utf8');
assert.strictEqual((css.match(/\.entry-auction\{/g)||[]).length,1,'single v18 entry-auction rule, no glossy override');
assert(css.includes('linear-gradient(155deg,#22c55e,#15803d 55%,#065f2e);border-radius:24px;padding:14px 10px 6px'),'v18 bright green auction panel');
// Light platform theme: soft off-white (not blinding pure white), dark
// text, light info sheet; no black platform background left.
assert(css.includes('body[data-platform]{--bg:#f4f6f0'),'light off-white platform bg');
assert(css.includes('body[data-platform] .info-sheet{background:#fbfcf7'),'light info sheet');
assert(!css.includes('body[data-platform]{--bg:#000000'),'black platform theme gone');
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
assert.strictEqual(vm.runInContext('APP_VERSION',ctx),19,'app version 19');
const hamdan=ctx.ANA_PLAYERS.players.find(p=>p.name==='عبدالله الحمدان');
assert(hamdan.photo,'Hamdan has a photo');
assert(ctx.itemCard(hamdan).includes('الدوري السعودي'),'Saudi player badge is the league');
assert(!ctx.itemCard(hamdan).includes('معالم السعودية'),'Saudi player badge is not cities label');
const ithra=ctx.ANA_ITEMS.cities.find(x=>x.name==='إثراء');
assert(ithra.photo&&ctx.itemCard(ithra).includes('معالم السعودية'),'Ithra photo + cities badge');
// Squares entry screen: big logo, ابدأ لعبة / انضم للعبة / طريقة اللعب,
// home button back to platform, أحد ألعاب ANA underneath.
ctx.renderPlatform(); ctx.renderSquaresHome();
for(const t of ['sq-entry','entry-home-btn','squares-logo.jpg?v=19','ابدأ لعبة','انضم للعبة','طريقة اللعب','أحد ألعاب','ANA']) assert(appEl.innerHTML.includes(t),'squares entry: '+t);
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
assert.strictEqual((appEl.innerHTML.match(/sq-cat-art/g)||[]).length,10,'a picture on every category');
for(const id of ['general','medicine','math','sports','proverbs','seerah','capitals','maps','history','cars'])
  assert(appEl.innerHTML.includes('assets/cat-'+id+'.webp?v=19'),'category picture: '+id);
assert(!appEl.innerHTML.includes('sq-cat-logo'),'simple category icons gone');
for(const t of ['حيوانات','أكلات','كورة']) assert(!appEl.innerHTML.includes('sq-cat-name">'+t),'old type gone: '+t);
ctx.sqStart();
assert(appEl.innerHTML.includes('sq-board')&&appEl.innerHTML.includes('يختار رقمًا'),'squares board');
// Numbers only: no category name/icon inside squares, top is name+points,
// action cards are real cards under the board.
assert(!appEl.innerHTML.includes('sq-cell-cat'),'no category inside squares');
for(const t of ['sq-team-points','نقطة','sq-action-card','خيارات','تغيير سؤال','أخذ مربع','أكشن كارد']) assert(appEl.innerHTML.includes(t),'board: '+t);
assert(appEl.innerHTML.indexOf('sq-board')<appEl.innerHTML.indexOf('sq-action-card'),'action cards under board');
{
  let guard=0, sawModal=false, sawReveal=false, sawBothWrongBtn=false;
  while(vm.runInContext('sqState',ctx).phase!=='finished'&&guard++<300){
    const st=vm.runInContext('sqState',ctx);
    if(st.phase==='choose'){ ctx.sqCell(ctx.ANA_SQUARES.availableCells(st.board)[0]);
      // Question opens in a CENTER modal over the board, verbal only.
      assert(appEl.innerHTML.includes('sq-modal-overlay')&&appEl.innerHTML.includes('sq-modal'),'question modal in center');
      assert(appEl.innerHTML.indexOf('sq-board')<appEl.innerHTML.indexOf('sq-modal-overlay'),'modal over board');
      assert(appEl.innerHTML.includes('sq-timer-ring')&&appEl.innerHTML.includes('sqTimerNum'),'big timer on question open');
      assert(appEl.innerHTML.includes('يجاوب بصوته')&&appEl.innerHTML.includes('جاوبت'),'verbal turn UI');
      assert(!appEl.innerHTML.includes('اكتب جوابك')&&!appEl.innerHTML.includes('sqAnswer'),'no typed answer');
      sawModal=true; }
    else if(st.phase==='answer'){ ctx.sqDone(); }
    else if(st.phase==='awaitReveal'){
      assert(appEl.innerHTML.includes('إظهار الإجابة'),'reveal button after both answer');
      assert(!appEl.innerHTML.includes('الجواب الصحيح'),'answer hidden before reveal');
      ctx.sqReveal(); }
    else if(st.phase==='reveal'){
      assert(appEl.innerHTML.includes('الجواب الصحيح'),'answer shown');
      assert(appEl.innerHTML.includes('sq-award-btn')&&appEl.innerHTML.includes('ياخذ المربع + نقطة'),'press team name');
      assert(!appEl.innerHTML.includes('sq-verdict'),'no صح/غلط buttons');
      if(appEl.innerHTML.includes('الاثنين غلط — سؤال جديد لنفس المربع')) sawBothWrongBtn=true;
      sawReveal=true;
      // First square: exercise both-wrong once, then award normally.
      if(guard<8 && !ctx.__bwDone){ ctx.__bwDone=true; ctx.sqBothWrong();
        assert.strictEqual(vm.runInContext('sqState',ctx).phase,'answer','both-wrong new question'); }
      else ctx.sqAward(st.starter);
    }
    else break;
  }
  assert(sawModal&&sawReveal&&sawBothWrongBtn,'modal + reveal + both-wrong seen');
  assert(appEl.innerHTML.includes('العب مرة ثانية'),'squares result');
  console.log('squares full same-device match ok');
}
console.log('DOM FLOW OK');
