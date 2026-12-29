/* Headless application-state/markup contract test. No actual browser layout engine. */
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const engine=fs.readFileSync(__dirname+'/engine.js','utf8'),app=fs.readFileSync(__dirname+'/app.js','utf8');
const store=new Map();
function boot(){
 let root={innerHTML:'',querySelector(){return null}},toast={textContent:'',classList:{add(){},remove(){}}},overlay={innerHTML:'',querySelector(){return null}},file={listeners:{},addEventListener(k,f){this.listeners[k]=f},click(){}},name={value:''};let handlers={},timer;let body={classList:{toggle(){}},appendChild(){}};
 const document={hidden:false,body,activeElement:body,getElementById(id){return {terminal:root,toast,overlay,'import-file':file,'player-name':root.innerHTML.includes('id="player-name"')?name:null,'news-list':null}[id]??null},addEventListener(k,f){handlers[k]=f},createElement(){return {click(){}}}};
 const ctx={document,window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},setTimeout:()=>1,clearTimeout(){},setInterval(f){timer=f;return 1},clearInterval(){},console,Math,JSON,Blob,URL,Number,String};
 vm.createContext(ctx);vm.runInContext(engine+'\n'+app,ctx);
 function press(action,extra={}){handlers.click({target:{closest(){return {dataset:{action,...extra},disabled:false}}}})}
 function change(id,value){handlers.change({target:{id,value}})}
 return {html:()=>root.innerHTML,press,change,name,tick:()=>timer?.()};
}
let a=boot();assert(a.html().includes('人生初始化'));assert(a.html().includes('為自己命名'));
let before=a.html();a.press('reroll');assert.notEqual(before,a.html());
a.name.value='測試旅人';a.press('start');assert(a.html().includes('測試旅人'));
a.press('advance');assert(a.html().includes('人生抉擇'));assert.equal((a.html().match(/data-choice=/g)||[]).length,2);
let s1=JSON.parse(store.get('relife-save-v1'));assert(s1.pending&&s1.name==='測試旅人');
a.press('choice',{choice:'0'});let s2=JSON.parse(store.get('relife-save-v1'));assert.equal(s2.decisions,s1.decisions+1);assert.equal(s2.pending,null);
a.press('advance');let s3=JSON.parse(store.get('relife-save-v1'));assert(s3.month>s2.month&&s3.news[0].id>s2.news[0].id);
a.press('filter',{filter:'身邊'});assert(a.html().includes('news-list'));assert((a.html().match(/class="news-kind">身邊/g)||[]).length>0);
for(const v of ['journal','people','profile','world','settings']){a.press('nav',{view:v});assert(a.html().includes('page-area'))}
a.change('palette','amber');assert.equal(JSON.parse(store.get('relife-prefs-v1')).palette,'amber');
a=boot();assert(a.html().includes('測試旅人'));assert.equal((a.html().match(/data-choice=/g)||[]).length,2);
a.press('choice',{choice:'1'});assert.equal(JSON.parse(store.get('relife-save-v1')).decisions,s3.decisions+1);
a.press('nav',{view:'settings'});a.press('auto');assert(JSON.parse(store.get('relife-prefs-v1')).auto);
a.press('nav',{view:'life'});a.press('advance');let s4=JSON.parse(store.get('relife-save-v1'));a.tick();let s5=JSON.parse(store.get('relife-save-v1'));assert(s5.decisions>s4.decisions);
console.log('PASS — initialize, reroll, custom name, binary choices, advance, news updates/filter, all pages, palette, save/reload, auto decisions');
