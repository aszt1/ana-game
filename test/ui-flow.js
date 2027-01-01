const fs=require('fs'),vm=require('vm'),path=require('path').join(__dirname,'..','public')+'/';
const appEl={innerHTML:''};
const ctx={console,setTimeout,clearTimeout,setInterval:()=>0,clearInterval(){},alert(){},URLSearchParams,fetch:async()=>({ok:true,json:async()=>({version:17})}),sessionStorage:{getItem:()=>null,setItem(){}}};
ctx.window=ctx; ctx.self=ctx;
ctx.document={getElementById:id=>id==='app'?appEl:null,body:{dataset:{}},images:[],addEventListener(){},hidden:false}; ctx.addEventListener=()=>{};
ctx.location={search:'',origin:'http://x',pathname:'/'};
ctx.localStorage={setItem(){},getItem(){return null}};
ctx.history={replaceState(){}};
vm.createContext(ctx);
for(const f of ['players.js','items.js','logic.js','app.js']) vm.runInContext(fs.readFileSync(path+f,'utf8'),ctx,{filename:f});
const assert=require('assert');
assert(appEl.innerHTML.includes('العب مع صديقك')&&appEl.innerHTML.includes('العب ضد العالم')&&appEl.innerHTML.includes('نفس الجهاز'));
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
assert.strictEqual(vm.runInContext('APP_VERSION',ctx),17,'app version 17');
const hamdan=ctx.ANA_PLAYERS.players.find(p=>p.name==='عبدالله الحمدان');
assert(hamdan.photo,'Hamdan has a photo');
assert(ctx.itemCard(hamdan).includes('الدوري السعودي'),'Saudi player badge is the league');
assert(!ctx.itemCard(hamdan).includes('معالم السعودية'),'Saudi player badge is not cities label');
const ithra=ctx.ANA_ITEMS.cities.find(x=>x.name==='إثراء');
assert(ithra.photo&&ctx.itemCard(ithra).includes('معالم السعودية'),'Ithra photo + cities badge');
console.log('DOM FLOW OK');
