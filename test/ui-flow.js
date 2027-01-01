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
// Same-device football: ONE formation choice shared by both teams.
ctx.renderHome(); ctx.chooseMode('same'); ctx.setCategory('football');
assert((appEl.innerHTML.match(/formation-btn/g)||[]).length===6,'one formation grid for both teams');
assert(appEl.innerHTML.includes('نفسها للفريقين'),'shared formation label');
ctx.setFormation('2-2');
assert(appEl.innerHTML.includes('التشكيلة (نفسها للفريقين)'));
for(const cat of ['football','cities','sea']){
  ctx.renderHome(); ctx.chooseMode('same'); ctx.setCategory(cat);
  if(cat==='football'){ ctx.setPool('england'); ctx.setFormation('1-2-1'); }
  ctx.startGame();
  assert(appEl.innerHTML.includes('الجولة 1 من 5'),cat+' auction');
  if(cat==='football') assert(appEl.innerHTML.includes('الجولة 1 من 5: هجوم'),'round 1 is attack');
  assert(appEl.innerHTML.includes('باقي'),cat+' money');
  const roundWords=['هجوم','وسط','وسط','دفاع','حارس'];
  for(let i=0;i<5;i++){
    if(cat==='football') assert(appEl.innerHTML.includes('الجولة '+(i+1)+' من 5: '+roundWords[i]),'football round '+(i+1)+' position');
    ctx.doPass(); assert(appEl.innerHTML.includes('نهاية الجولة'),cat+' roundEnd'); ctx.doNext();
  }
  if(cat==='football') assert((appEl.innerHTML.match(/\(1-2-1\)/g)||[]).length===2,'same formation shown for both teams in result');
  assert(appEl.innerHTML.includes('النتيجة النهائية'),cat+' result');
  assert(appEl.innerHTML.includes('ليش'),cat+' why');
  assert(!appEl.innerHTML.includes('squad-cards'),cat+' no cards below');
  console.log(cat,'full local match ok');
}
ctx.renderFriend();
assert(appEl.innerHTML.includes('إنشاء غرفة')&&appEl.innerHTML.includes('الدخول بكود أو باركود'));
console.log('DOM FLOW OK');
