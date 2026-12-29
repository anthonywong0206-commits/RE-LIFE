(() => {
const E=Engine, KEY='relife-save-v1',ARCH='relife-archive-v1',PREF='relife-prefs-v1';
const $=id=>document.getElementById(id),root=$('terminal');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,f=null)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
let saved=read(KEY), archive=read(ARCH,[]);if(!Array.isArray(archive))archive=[];
let prefs=Object.assign({palette:'green',scan:true,speed:4,auto:false},read(PREF,{}));
function valid(s){return s&&s.version===1&&Number.isInteger(s.birthYear)&&s.birthYear>=2027&&Number.isInteger(s.month)&&s.month>=0&&s.month<=1464&&typeof s.name==='string'&&s.stats&&['health','intellect','empathy','will','happy','skill','reputation','stress'].every(k=>Number.isFinite(s.stats[k]))&&s.world&&['economy','tech','climate','stability'].every(k=>Number.isFinite(s.world[k]))&&Array.isArray(s.news)&&Array.isArray(s.npcs)&&Array.isArray(s.journal)&&Array.isArray(s.worldEvents)&&Array.isArray(s.delayed)&&s.flags&&s.used&&s.recent&&s.settings&&s.best&&(!s.pending||(Array.isArray(s.pending.options)&&s.pending.options.length===2&&s.pending.options.every(o=>o.effect&&typeof o.label==='string')))}
if(!valid(saved))saved=null;
let s=saved||null, draft=E.create(), view=s?(s.active?'life':'end'):'setup',paused=!!saved,filter='全部',journalFilter='全部',draftName='',clock=null,saveWarn=false,toastTimer,modalOpen=false;
let pageHidden=document.hidden;
function storage(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{if(!saveWarn){saveWarn=true;toast('瀏覽器本機儲存不可用，請使用匯出存檔。')}return false}}
function save(){if(s&&view!=='setup')storage(KEY,s);}
function toast(msg){let el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
function pref(){document.body.classList.toggle('amber',prefs.palette==='amber');document.body.classList.toggle('no-scan',!prefs.scan);storage(PREF,prefs);}
const btn=(action,text,cls='',data='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" '+data+'>'+text+'</button>';
const gauge=(k,v)=>'<div class="gauge"><div class="gauge-line"><span>'+esc(k)+'</span><strong>'+Math.round(v)+'</strong></div><div class="meter" role="meter" aria-label="'+esc(k)+'" aria-valuenow="'+Math.round(v)+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+Math.max(0,Math.min(100,v))+'%"></span></div></div>';
const dataRow=(k,v)=>'<div class="data-row"><span class="data-label">'+esc(k)+'</span><span class="data-value">'+esc(v)+'</span></div>';
const panel=(title,body,hint='',cls='')=>'<section class="panel '+cls+'"><div class="panel-head"><h2>'+esc(title)+'</h2>'+(hint?'<small>'+esc(hint)+'</small>':'')+'</div>'+body+'</section>';
const money=n=>E.fmt(n)+' CR';
const worldGauges=w=>'<div class="world-gauges">'+gauge('經濟',w.economy)+gauge('科技',w.tech)+gauge('氣候韌性',w.climate)+gauge('社會穩定',w.stability)+'</div>';
const stats=s=>'<div class="stat-grid">'+[['健康','health'],['智力','intellect'],['情商','empathy'],['意志','will'],['幸福','happy'],['技能','skill'],['聲望','reputation'],['壓力','stress']].map(([k,v])=>gauge(k,s.stats[v])).join('')+'</div>';
const head=(label)=>'<header><div class="brand"><span class="brand-arrow" aria-hidden="true">›</span><h1>人生二周目 <span class="sub-brand">RE:LIFE</span></h1></div><div class="header-right"><span class="state">'+esc(label)+'</span></div></header>';
const foot=()=>'<footer><span>RE:LIFE 本機模擬終端　·　未來情境為虛構</span><span>不需網絡／API　｜　'+(saveWarn?'儲存受限':'本機自動存檔')+'</span></footer>';
function setup(){
 let d=draft;
 let history=d.worldEvents.length?d.worldEvents.map(e=>'<div class="history-event"><div><span class="date">▸ '+esc(e.year)+'年</span><strong class="gold">'+esc(e.name)+'</strong></div><p class="fine">'+esc(e.detail)+'</p></div>').join(''):'<p class="description muted">目前未有紀錄到重大世界事件。這個世界可能平穩發展，也可能在你出生後出現轉折。</p>';
 return head('開局')+'<div class="section-title"><h2>人生初始化</h2><span class="muted">// 重新開始一種可能的人生</span></div><div class="setup-grid"><div class="setup-left">'+
 panel('出生檔案','<div class="data-list">'+[['出生年份',d.birthYear+'年 '+d.birthMonth+'月'],['出生地',d.city+' · '+d.country],['家庭背景',d.family],['族裔背景',d.ethnicity],['性別',d.gender],['先天天賦',d.talents.join('、')],['初始性格',d.traits.join('、')],['時代背景',d.world.label]].map(x=>dataRow(...x)).join('')+'</div>','','setup-file')+
 panel('初始屬性',stats(d),'每項能力可隨人生變化','setup-stats')+'</div><div class="setup-right">'+
 panel('時代背景','<p class="description">'+esc(d.world.description)+'</p><hr>'+worldGauges(d.world),'','setup-world')+
 panel('重大世界事件','<div class="events-init">'+history+'</div>','影響你一生的時代脈絡','setup-events')+
 '<section class="panel setup-name"><div class="panel-head"><h2>為自己命名</h2><small>這一次，由你決定自己是誰</small></div><label class="form-label" for="player-name">姓名</label><input id="player-name" maxlength="36" placeholder="輸入姓名（留空隨機）" value="'+esc(draftName)+'" autocomplete="off"><div class="actions">'+btn('reroll','重新生成')+btn('start','開始人生','primary')+'</div><p class="start-note">世界與人物會自主發展。每隔一段時間，系統會暫停，讓你作出兩個選擇之一。</p></section></div></div>'+
 '<div class="setup-bottom"><span>世界種子：'+d.seed.toString(16).toUpperCase().padStart(8,'0')+'</span><div class="actions" style="margin:0">'+(s?btn('resume','返回已存人生','small'):'')+btn('archive','人生檔案庫','small')+btn('import','匯入存檔','small')+'</div></div>'+foot();
}
function statusHeader(){
 const state=s.pending?'等待抉擇':!s.active?'人生完結':paused?'暫停':prefs.auto?'自主人生':'自動推進';
 const progress=s.pending?100:Math.min(100,Math.max(0,100-(s.nextChoice-s.month)/12*100));
 return head('遊戲中')+'<div class="status-line"><div><span class="status-date">'+E.date(s).replace('.','年 ')+'月 · '+E.age(s)+'歲</span><span class="status-state">'+esc(state)+'</span></div><div class="status-controls"><div class="progress" title="距離下次抉擇的進度"><div class="meter"><span style="width:'+progress+'%"></span></div><small class="fine">◫</small></div><select id="speed" class="small" aria-label="時間速度">'+[1,4,12,30].map(x=>'<option value="'+x+'" '+(prefs.speed===x?'selected':'')+'>'+x+'×</option>').join('')+'</select>'+btn('pause',paused?'繼續':'暫停','small',(!s.active||s.pending)?'disabled':'')+btn('advance','下一抉擇','small',(!s.active||s.pending)?'disabled':'')+'</div></div>'+
 '<div class="top-stats"><span class="identity">'+esc(s.name)+' · '+esc(s.role)+' · '+esc(s.city)+'</span><span>健康<b>'+Math.round(s.stats.health)+'</b></span><span>幸福<b>'+Math.round(s.stats.happy)+'</b></span><span>財富<b>'+money(s.wealth)+'</b></span><span>聲望<b>'+Math.round(s.stats.reputation)+'</b></span></div>'+
 '<nav class="nav" aria-label="遊戲頁面">'+[['life','人生'],['journal','人生紀錄'],['people','人際關係'],['profile','能力與資產'],['world','世界動態'],['settings','設定']].map(([key,label])=>btn('nav',label,key===view?'active':'','data-view="'+key+'"')).join('')+'</nav>';
}
function eventArea(){
 let content='';
 if(s.pending){
  let p=s.pending;
  content='<div class="panel-head"><h2>人生抉擇</h2><small>時間暫停 · '+esc(p.date)+'</small></div><h3 class="event-title">'+esc(p.title)+'</h3><p class="event-body">'+esc(p.body)+'</p><p class="event-prompt">› 請選擇你的行動：</p><div class="choice-row">'+p.options.map((o,i)=>btn('choice','<span class="choice-k">'+(i?'B':'A')+'</span><span>'+esc(o.label)+'</span>','choice','data-choice="'+i+'"')).join('')+'</div><div class="event-foot">選擇的影響可能在往後多年出現。'+(E.age(s)<6?'幼年階段代表照顧者的決定。':'')+'</div>';
 }else{
  content='<div class="panel-head"><h2>人生進行中</h2><small>'+esc(paused?'暫停':'自動推進')+'</small></div><h3 class="event-title">'+(s.lastDecision?'生活，繼續向前。':'生命的開始')+'</h3><p class="event-body">'+(s.lastDecision?'世界沒有因為你的選擇而停下。新的機會與變化正在發展。':'你在'+esc(s.birthCity)+'出生，未來的一切仍未確定。身邊的人與世界正自主發展。')+'</p>'+
  (s.lastDecision?'<div class="result"><div class="fine">'+esc(s.lastDecision.date)+' · 已作選擇</div><h3>'+esc(s.lastDecision.choice)+'</h3><p>'+esc(s.lastDecision.outcome)+'</p></div>':'')+
  '<div class="actions">'+btn('advance','推進至下一個抉擇','primary')+btn('pause',paused?'繼續自動推進':'暫停時間')+'</div><p class="event-foot">距離下一個抉擇最多 '+Math.max(0,s.nextChoice-s.month)+' 個遊戲月</p>';
 }
 return '<section class="panel event-panel">'+content+'</section>';
}
function newsArea(){
 const filters=['全部','全球','本地','身邊','重大','個人'];
 const list=s.news.filter(n=>filter==='全部'||n.kind===filter).slice(0,80);
 return '<section class="panel news-panel"><div class="panel-head"><h2>新聞動態</h2><small>世界與身邊人士</small></div><div class="news-tabs" aria-label="新聞分類">'+filters.map(f=>btn('filter',esc(f),f===filter?'active':'','data-filter="'+esc(f)+'"')).join('')+'</div><div class="news-list" id="news-list">'+(list.length?list.map(n=>'<article class="news-item '+(n.important?'important':'')+'"><div><div class="news-time">'+esc(n.date)+'</div><div class="news-kind">'+esc(n.kind)+'</div></div><div><div class="news-title">▸ '+esc(n.title)+'</div>'+(n.body?'<div class="news-detail">'+esc(n.body)+'</div>':'')+'</div></article>').join(''):'<div class="news-empty">此分類暫時未有新聞。</div>')+'</div></section>';
}
function personRows(full=false){
 const people=full?s.npcs.slice().sort((a,b)=>Number(b.alive)-Number(a.alive)||b.close-a.close):s.npcs.filter(p=>p.alive).sort((a,b)=>b.close-a.close).slice(0,4);
 return '<div class="people-list">'+(people.length?people.map(p=>'<div class="person-row"><div><div class="name">'+esc(p.name)+' <span class="fine">｜'+esc(p.relation)+'</span></div><div class="details">'+Math.floor(p.months/12)+'歲 · '+esc(p.job)+' · '+esc(p.city)+(full?' · '+esc(p.trait):'')+'</div></div><div class="person-status">'+(p.alive?'<span class="muted">關係</span> '+p.close:'<span class="muted">已離世</span>')+(full&&p.alive?'<br><span class="muted">健康</span> '+p.health:'')+'</div></div>').join(''):'<p class="fine">目前沒有可顯示的人物。</p>')+'</div>';
}
function life(){
 return statusHeader()+'<div class="game-grid"><div class="game-left">'+eventArea()+panel('此刻的你',stats(s)+'<hr><div class="fine">天賦：'+esc(s.talents.join('、'))+'　｜　性格：'+esc(s.traits.join('、'))+'</div>','','profile-panel')+'</div><div class="game-right">'+newsArea()+panel('牽掛的人',personRows()+'<div class="actions">'+btn('nav','查看全部人物','small','data-view="people"')+'</div>','','relations-panel')+'</div></div>'+foot();
}
function journalPage(){
 let list=s.journal.filter(n=>journalFilter==='全部'||n.type===journalFilter);
 return statusHeader()+'<div class="page-area">'+panel('人生紀錄','<div class="news-tabs">'+['全部','決策','里程碑','世界','關係','因果'].map(f=>btn('journal-filter',esc(f),f===journalFilter?'active':'','data-filter="'+esc(f)+'"')).join('')+'</div>'+list.map(j=>'<article class="log-entry"><div class="log-meta"><span>'+esc(j.date)+'</span><span>'+j.age+'歲</span><span>'+esc(j.type)+'</span></div><h3>'+esc(j.title)+'</h3><p>'+esc(j.body)+'</p></article>').join(''))+'</div>'+foot();
}
function peoplePage(){return statusHeader()+'<div class="page-area">'+panel('人物關係',personRows(true),'他們擁有自己的人生 · '+s.npcs.length+'人')+'</div>'+foot()}
function profilePage(){return statusHeader()+'<div class="page-area two-cols">'+panel('能力與天賦',stats(s)+'<hr>'+dataRow('先天天賦',s.talents.join('、'))+dataRow('性格',s.traits.join('、'))+gauge('教育經驗',s.education)+gauge('事業經驗',s.career))+panel('財富與生活',dataRow('現有資產',money(s.wealth))+dataRow('歷來最高',money(s.best.wealth))+dataRow('基準月收入',money(s.income))+dataRow('目前職業',s.role)+dataRow('出生地',s.birthCity)+dataRow('現居地',s.city+' · '+s.country)+dataRow('家庭背景',s.family)+'<p class="fine">CR 為模擬世界的通用記帳單位。收入與開支受經濟、氣候及照顧責任影響。</p>')+'</div>'+foot()}
function worldPage(){return statusHeader()+'<div class="page-area two-cols">'+panel('世界狀態','<h3>'+esc(s.world.label)+'</h3><p class="description">'+esc(s.world.description)+'</p><hr>'+worldGauges(s.world)+'<p class="fine" style="margin-top:12px">世界指標每個模擬月自主變化，影響職業機會、物價、居住及生活。所有事件為虛構未來情境。</p>')+panel('重大世界事件',s.worldEvents.length?s.worldEvents.slice().reverse().map(e=>'<div class="history-event"><strong class="gold">'+esc(e.year)+'年 · '+esc(e.name)+'</strong><p class="fine">'+esc(e.detail)+'</p></div>').join(''):'<p>目前未有重大世界事件。</p>')+'</div>'+foot()}
function settingsPage(){return statusHeader()+'<div class="page-area two-cols">'+panel('模擬設定',
 '<div class="settings-row"><div><strong>時間速度</strong><div class="fine">1× 約5秒推進一個月</div></div><select id="settings-speed" aria-label="時間速度">'+[1,4,12,30].map(x=>'<option value="'+x+'" '+(prefs.speed===x?'selected':'')+'>'+x+'×</option>').join('')+'</select></div>'+
 '<div class="settings-row"><div><strong>自主人生</strong><div class="fine">啟用後由模擬引擎按角色性格及需要決策</div></div>'+btn('auto',prefs.auto?'已啟用':'未啟用',prefs.auto?'primary':'')+'</div>'+
 '<div class="settings-row"><div><strong>顯示顏色</strong><div class="fine">復古綠／琥珀橙</div></div><select id="palette" aria-label="顯示顏色"><option value="green" '+(prefs.palette==='green'?'selected':'')+'>復古綠</option><option value="amber" '+(prefs.palette==='amber'?'selected':'')+'>琥珀橙</option></select></div>'+
 '<div class="settings-row"><div><strong>掃描線</strong><div class="fine">關閉可獲得更清晰的閱讀畫面</div></div>'+btn('scan',prefs.scan?'已啟用':'未啟用','small')+'</div>')+
 panel('存檔管理','<p class="description">遊戲進度會自動保存在目前瀏覽器。關閉頁面不會在背景繼續模擬。</p><div class="actions">'+btn('save','手動儲存')+btn('export','匯出存檔')+btn('import','匯入存檔')+'</div><div class="actions">'+btn('archive','人生檔案庫')+btn('new','開啟新人生','danger')+'</div>')+'</div>'+foot()}
function archivePage(){const list=archive.length?archive.map((a,i)=>'<div class="arch-row"><div><h3>'+esc(a.name)+' · '+a.age+'歲</h3><div class="fine">'+esc(a.birth)+' — '+esc(a.death)+'　｜　'+esc(a.location)+'　｜　'+esc(a.theme)+'</div></div>'+btn('arch-detail','回顧','small','data-index="'+i+'"')+'</div>').join(''):'<p class="description muted">尚未完成任何人生。每次生命結束後，回憶錄將保存於此。</p>';return head('人生檔案庫')+'<div class="page-area">'+panel('已完成的人生',list,'最近 '+archive.length+' 世')+'<div class="actions">'+btn('back','返回')+btn('setup','新人生','primary')+'</div></div>'+foot()}
function endPage(){const a=E.summary(s);return head('人生終章')+'<div class="page-area">'+panel('人生回憶錄','<div class="life-end"><h2>'+esc(a.name)+'的一生</h2><p>'+esc(s.death.reason)+'</p><div class="fine">'+esc(a.birth)+'年出生於'+esc(a.location)+' · '+esc(a.death)+'離世</div></div><hr><div class="summary-grid">'+[['享年',a.age+'歲'],['重要抉擇',a.decisions],['人生關鍵詞',a.theme],['最後職業',a.role],['人際連結',a.relations+'人'],['最後財富',money(a.wealth)]].map(x=>'<div class="summary-stat"><span class="fine">'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>').join('')+'</div>')+panel('生命中的片段',a.last.map(x=>'<article class="log-entry"><div class="fine">'+esc(x.date)+' · '+esc(x.type)+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p></article>').join(''))+'<div class="actions">'+btn('setup','開啟下一世','primary')+btn('archive','人生檔案庫')+btn('export','匯出存檔')+'</div></div>'+foot()}
function render(){
 const list=$('news-list'),scroll=list?.scrollTop||0;let focus=document.activeElement?.dataset?.action;
 const fn={setup,life,journal:journalPage,people:peoplePage,profile:profilePage,world:worldPage,settings:settingsPage,archive:archivePage,end:endPage}[view]||setup;
 root.innerHTML=fn();
 if($('news-list')&&scroll>15)$('news-list').scrollTop=scroll;
 if(focus&&document.activeElement===document.body&&['filter','journal-filter'].includes(focus))root.querySelector('[data-action="'+focus+'"].active')?.focus({preventScroll:true});
}
function captureEnd(){
 if(!s||s.active)return;
 if(!archive.some(a=>a.seed===s.seed&&a.birth===s.birthYear)){archive.unshift(E.summary(s));archive=archive.slice(0,30);storage(ARCH,archive)}
 view='end';paused=true;save();
}
function step(){if(!s||!s.active||s.pending)return;E.tick(s);if(!s.active)captureEnd();else if(s.pending&&view!=='life'&&!prefs.auto)view='life';save();render();}
function autoSelect(){if(!s?.pending)return;let options=s.pending.options;const score=o=>{
 let n=0;for(let [k,v] of Object.entries(o.effect||{})){let weight=k==='health'?(100-s.stats.health)/22:k==='stress'?-1.4:k==='wealth'?(s.wealth<500?.012:.002):k==='happy'?1.1:k==='relation'?1.2:.8;n+=v*weight}
 if(o.tag&&s.flags[o.tag])n+=Math.min(5,s.flags[o.tag]*.35);if(s.traits.includes('重視家庭')&&o.tag==='家庭')n+=5;if(s.traits.includes('冒險')&&['探索','遷居','創作'].includes(o.tag))n+=5;return n};
 E.resolve(s,score(options[0])>=score(options[1])?0:1);save();render();}
function arm(){clearInterval(clock);clock=setInterval(()=>{if(!s||pageHidden||modalOpen||paused||['setup','archive','end','settings'].includes(view))return;if(s.pending){if(prefs.auto)autoSelect();return;}step();},Math.max(160,5000/prefs.speed))}
function navigate(v){view=v;render();window.scrollTo({top:0,behavior:'instant'});}
let archiveReturn='setup';
function modal(title,body,buttons){
 modalOpen=true;$('overlay').innerHTML='<div class="modal-back" role="presentation"><section class="modal" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><h2>'+esc(title)+'</h2>'+body+'<div class="actions">'+buttons+'</div></section></div>'; $('overlay').querySelector('button')?.focus();
}
function closeModal(){modalOpen=false;$('overlay').innerHTML=''}
function exportSave(){const payload={format:'RELIFE-1',state:s,archive,prefs};let blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='RE-LIFE_'+(s?E.date(s).replace('.','-'):'archive')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('存檔已準備匯出。')}
function doSetup(){if(s&&s.active){modal('開始另一段人生？','<p>新人生開始後將替換目前進度。你可先匯出現有存檔，或返回繼續。</p>',btn('close-modal','取消')+btn('export','匯出存檔')+btn('confirm-setup','開局初始化','primary'));return;}draft=E.create();draftName='';paused=true;navigate('setup')}
function newSetup(){closeModal();draft=E.create();draftName='';paused=true;navigate('setup')}
function action(a,b){
 switch(a){
 case 'reroll':draftName=$('player-name')?.value||draftName;draft=E.create();render();break;
 case 'start':draftName=$('player-name')?.value||draftName;if(s&&s.active){modal('替換目前存檔？','<p>確認後將開始新人生，現有進度會被替換。</p>',btn('close-modal','取消')+btn('start-confirm','確認開始','primary'));}else startLife();break;
 case 'start-confirm':closeModal();startLife();break;
 case 'resume':if(s){paused=true;navigate(s.active?'life':'end')}break;
 case 'nav':navigate(b.dataset.view);break;
 case 'filter':filter=b.dataset.filter;render();break;
 case 'journal-filter':journalFilter=b.dataset.filter;render();break;
 case 'pause':if(s?.active&&!s.pending){paused=!paused;render();save()}break;
 case 'advance':if(s?.active&&!s.pending){E.advance(s);if(!s.active)captureEnd();save();render();}break;
 case 'choice':if(E.resolve(s,Number(b.dataset.choice))){paused=false;save();render();}break;
 case 'save':save();toast(saveWarn?'本機儲存不可用，請匯出存檔。':'已保存目前人生。');break;
 case 'auto':prefs.auto=!prefs.auto;pref();render();toast(prefs.auto?'自主人生已啟用。':'已改為手動雙選擇。');break;
 case 'scan':prefs.scan=!prefs.scan;pref();render();break;
 case 'new':case 'setup':doSetup();break;
 case 'confirm-setup':newSetup();break;
 case 'archive':archiveReturn=view;paused=true;navigate('archive');break;
 case 'back':navigate(archiveReturn==='archive'?'setup':archiveReturn);break;
 case 'arch-detail':{let x=archive[Number(b.dataset.index)];if(x)modal(x.name+'的人生','<p>'+esc(x.birth)+'年 · '+esc(x.location)+' · 享年'+x.age+'歲</p><p>人生關鍵詞：'+esc(x.theme)+'</p>'+x.last.map(j=>'<div class="log-entry"><div class="fine">'+esc(j.date)+'</div><h3>'+esc(j.title)+'</h3><p>'+esc(j.body)+'</p></div>').join(''),btn('close-modal','關閉','primary'));break}
 case 'export':exportSave();break;
 case 'import':$('import-file').click();break;
 case 'close-modal':closeModal();break;
 }
}
function startLife(){s=E.start(draft,draftName);filter='全部';journalFilter='全部';paused=false;view='life';save();navigate('life');arm();}
document.addEventListener('click',e=>{let b=e.target.closest('[data-action]');if(b&&!b.disabled)action(b.dataset.action,b)});
document.addEventListener('input',e=>{if(e.target.id==='player-name')draftName=e.target.value});
document.addEventListener('change',e=>{
 if(['speed','settings-speed'].includes(e.target.id)){prefs.speed=Number(e.target.value);pref();arm();render()}
 if(e.target.id==='palette'){prefs.palette=e.target.value;pref();render()}
});
$('import-file').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{if(file.size>3e6)throw Error('檔案過大');let p=JSON.parse(await file.text());if(p.format!=='RELIFE-1'||!valid(p.state))throw Error('格式錯誤');
 let load=()=>{s=p.state;archive=Array.isArray(p.archive)?p.archive.filter(a=>a&&typeof a.name==='string'&&Array.isArray(a.last)).slice(0,30):[];storage(ARCH,archive);view=s.active?'life':'end';paused=true;save();navigate(view);arm();toast('已匯入人生存檔。')};
 if(s&&s.active){modal('匯入另一段人生？','<p>匯入會取代現有進度。</p>',btn('close-modal','取消')+'<button id="confirm-import" class="primary">確認匯入</button>');$('confirm-import').onclick=()=>{closeModal();load()}}
 else load();
 }catch{toast('無法開啟存檔：請選擇有效的 RE:LIFE JSON 檔。')}
});
document.addEventListener('visibilitychange',()=>{pageHidden=document.hidden;if(pageHidden)save()});
window.addEventListener('pagehide',save);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modalOpen)closeModal();if(e.target.matches('input,select,textarea,button')||modalOpen||view!=='life')return;if(s?.pending&&['a','b','1','2'].includes(e.key.toLowerCase())){e.preventDefault();E.resolve(s,['a','1'].includes(e.key.toLowerCase())?0:1);paused=false;save();render();}if(e.code==='Space'&&!s?.pending){e.preventDefault();paused=!paused;render();}});
pref();render();arm();
})();
