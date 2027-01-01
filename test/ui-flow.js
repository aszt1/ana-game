const fs=require('fs'),vm=require('vm'),path=require('path').join(__dirname,'..','public')+'/';
const appEl={innerHTML:''};
const ctx={console,setTimeout,clearTimeout,alert(){},URLSearchParams};
ctx.window=ctx; ctx.self=ctx;
ctx.document={getElementById:id=>id==='app'?appEl:null,body:{dataset:{}},images:[]};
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
ctx.renderFriend();
assert(appEl.innerHTML.includes('إنشاء غرفة')&&appEl.innerHTML.includes('الدخول بكود أو باركود'));
ctx.chooseJoin();
assert(appEl.innerHTML.includes('امسح الباركود'),'join screen has in-page scan button');
assert(appEl.innerHTML.includes('startBarcodeScanner'),'scan button wired');
assert(appEl.innerHTML.includes('كود الغرفة (8 حروف وأرقام)'),'manual code entry remains');
assert(appEl.innerHTML.includes('بكاميرا جوالك'),'phone-camera alternative remains');
console.log('DOM FLOW OK');
