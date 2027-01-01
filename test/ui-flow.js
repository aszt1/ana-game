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
for(const cat of ['football','cities','sea']){
  ctx.renderHome(); ctx.chooseMode('same'); ctx.setCategory(cat);
  if(cat==='football') ctx.setPool('england');
  ctx.startGame();
  assert(appEl.innerHTML.includes('الجولة 1 من 5'),cat+' auction');
  assert(appEl.innerHTML.includes('باقي'),cat+' money');
  for(let i=0;i<5;i++){ ctx.doPass(); assert(appEl.innerHTML.includes('نهاية الجولة'),cat+' roundEnd'); ctx.doNext(); }
  assert(appEl.innerHTML.includes('النتيجة النهائية'),cat+' result');
  assert(appEl.innerHTML.includes('ليش'),cat+' why');
  assert(!appEl.innerHTML.includes('squad-cards'),cat+' no cards below');
  console.log(cat,'full local match ok');
}
ctx.renderFriend();
assert(appEl.innerHTML.includes('إنشاء غرفة')&&appEl.innerHTML.includes('الدخول بكود أو باركود'));
console.log('DOM FLOW OK');
