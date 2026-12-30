/* Headless application-state/markup contract test. No actual browser layout engine. */
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const engine=fs.readFileSync(__dirname+'/engine.js','utf8'),app=fs.readFileSync(__dirname+'/app.js','utf8');
const store=new Map();
function boot(){
 let root={innerHTML:'',querySelector(){return null}},toast={textContent:'',classList:{add(){},remove(){}}},overlay={innerHTML:'',querySelector(){return null}},file={listeners:{},addEventListener(k,f){this.listeners[k]=f},click(){}},name={value:''};let handlers={},timer;let body={classList:{toggle(){}},appendChild(){}};
 const document={hidden:false,body,activeElement:body,getElementById(id){return {terminal:root,toast,overlay,'import-file':file,'player-name':root.innerHTML.includes('id="player-name"')?name:null,'news-list':null}[id]??null},addEventListener(k,f){handlers[k]=f},createElement(){return {click(){}}}};
 let n=87924;const m=Object.create(Math);m.random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};const ctx={document,window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},setTimeout:()=>1,clearTimeout(){},setInterval(f){timer=f;return 1},clearInterval(){},console,Math:m,JSON,Blob,URL,Number,String};
 vm.createContext(ctx);vm.runInContext(engine+'\n'+app,ctx);
 function press(action,extra={}){handlers.click({target:{closest(){return {dataset:{action,...extra},disabled:false}}}})}
 function change(id,value){handlers.change({target:{id,value}})}
 return {html:()=>root.innerHTML,press,change,name,submit:()=>handlers.submit({target:{id:'name-form'},preventDefault(){}}),tick:()=>timer?.()};
}
let a=boot();assert(a.html().includes('為自己命名'));assert(!a.html().includes('出生年份'));assert(!a.html().includes('家庭背景'));
a.name.value='測試旅人';a.submit();assert(a.html().includes('出生檔案已解密'));assert(a.html().includes('測試旅人'));assert(a.html().includes('立即重新投胎'));
let before=a.html();a.press('reroll');assert.notEqual(before.match(/世界種子：([0-9A-F]+)/)[1],a.html().match(/世界種子：([0-9A-F]+)/)[1]);assert(a.html().includes('測試旅人'));
a.press('start');assert(a.html().includes('測試旅人'));assert(a.html().includes('主人翁狀況'));assert(a.html().includes('主人翁日記'));assert(!a.html().includes('data-choice='));
for(const k of ['家庭','愛情','事業','財富','健康','情緒','社交','目標'])assert(a.html().includes('>'+k+'</span>'));
a.press('advance');assert(a.html().includes('重要人生事件'));assert.equal((a.html().match(/data-choice=/g)||[]).length,2);
let s1=JSON.parse(store.get('relife-save-v1'));assert(s1.pending?.major&&s1.name==='測試旅人'&&s1.routineDecisions>0&&s1.diary.length>1);
a.tick();assert.equal(JSON.parse(store.get('relife-save-v1')).month,s1.month);
a.press('choice',{choice:'0'});let s2=JSON.parse(store.get('relife-save-v1'));assert.equal(s2.playerDecisions,s1.playerDecisions+1);assert.equal(s2.pending,null);
a.press('advance');let s3=JSON.parse(store.get('relife-save-v1'));assert(s3.month>s2.month&&s3.news[0].id>s2.news[0].id);
a=boot();assert(a.html().includes('測試旅人'));assert.equal((a.html().match(/data-choice=/g)||[]).length,2);a.press('choice',{choice:'1'});
assert.equal(JSON.parse(store.get('relife-save-v1')).playerDecisions,s3.playerDecisions+1);
a.press('filter',{filter:'身邊'});assert(a.html().includes('news-list'));
for(const v of ['diary','journal','people','profile','world','settings']){a.press('nav',{view:v});assert(a.html().includes('page-area'))}
a.change('palette','amber');assert.equal(JSON.parse(store.get('relife-prefs-v1')).palette,'amber');
a.press('auto');assert(JSON.parse(store.get('relife-prefs-v1')).auto);
a.press('nav',{view:'life'});a.press('advance');let s4=JSON.parse(store.get('relife-save-v1'));a.tick();let s5=JSON.parse(store.get('relife-save-v1'));assert(s5.autoDecisions>s4.autoDecisions);
console.log('PASS — name-first, hidden spawn data, reveal, reroll seed/name, protagonist status, diary, critical binary overlay, pause, save/reload, all pages, news, auto key decisions');
const E=require('./engine.js');let fixture=E.start(E.create(2027),'策略玩家');fixture.month=16*12;delete fixture.strategy;E.migrate(fixture);fixture.wealth=1200;fixture.nextChoice=fixture.month+90;store.set('relife-save-v1',JSON.stringify(fixture));a=boot();a.press('nav',{view:'strategy'});assert(a.html().includes('本月行動點'));a.press('strategy-filter',{filter:'學習'});assert(a.html().includes('公開試'));let grade=fixture.story.school.grade;a.press('strategy-action',{strategy:'study'});let now=JSON.parse(store.get('relife-save-v1'));assert.equal(now.strategy.points,2);assert(now.story.school.grade>=grade);a.press('strategy-filter',{filter:'感情'});a.press('strategy-action',{strategy:'crush'});assert(a.html().includes('暗戀 ·'));a.press('next-month');now=JSON.parse(store.get('relife-save-v1'));assert.equal(now.strategy.points,3);a.press('strategy-filter',{filter:'市場'});assert(a.html().includes('行業需求觀測'));
fixture=E.start(E.create(2028),'放榜玩家');fixture.month=18*12;delete fixture.strategy;E.migrate(fixture);fixture.story.school.grade=100;fixture.story.school.attendance=100;fixture.stats.intellect=100;E.chooseEvent(fixture);store.set('relife-save-v1',JSON.stringify(fixture));a=boot();assert(a.html().includes('公開試放榜：選擇人生方向'));assert(a.html().includes('admission-choice'));assert.equal((a.html().match(/data-choice=/g)||[]).length,fixture.pending.options.length);a.press('choice',{choice:'3'});now=JSON.parse(store.get('relife-save-v1'));assert.equal(now.story.school.subject,fixture.pending.options[3].subject);assert.equal(now.pending,null);assert(a.html().includes('人生策略'));console.log('PASS — new strategy navigation, action, monthly budget, crush, market, multiple admission choices and save');
