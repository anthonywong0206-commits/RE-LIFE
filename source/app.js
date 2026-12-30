(() => {
const E=Engine, KEY='relife-save-v1',ARCH='relife-archive-v1',PREF='relife-prefs-v1';
const $=id=>document.getElementById(id),root=$('terminal');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,f=null)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
let saved=read(KEY), archive=read(ARCH,[]);if(!Array.isArray(archive))archive=[];
let prefs=Object.assign({palette:'green',scan:true,speed:4,auto:false},read(PREF,{}));
function valid(s){return s&&s.version===1&&Number.isInteger(s.birthYear)&&s.birthYear>=2027&&Number.isInteger(s.month)&&s.month>=0&&s.month<=1464&&typeof s.name==='string'&&s.stats&&['health','intellect','empathy','will','happy','skill','reputation','stress'].every(k=>Number.isFinite(s.stats[k]))&&s.world&&['economy','tech','climate','stability'].every(k=>Number.isFinite(s.world[k]))&&Array.isArray(s.news)&&Array.isArray(s.npcs)&&Array.isArray(s.journal)&&Array.isArray(s.worldEvents)&&Array.isArray(s.delayed)&&s.flags&&s.used&&s.recent&&s.settings&&s.best&&(!s.pending||(Array.isArray(s.pending.options)&&s.pending.options.length>=2&&s.pending.options.length<=24&&s.pending.options.every(o=>o.effect&&typeof o.label==='string')))}
if(!valid(saved))saved=null;
let s=saved?E.migrate(saved):null, draft=null, setupStage='name', revealCounter=0, view=s?(s.active?'life':'end'):'setup',paused=!!saved,filter='全部',journalFilter='全部',draftName='',clock=null,saveWarn=false,toastTimer,modalOpen=false;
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
const gameViews=['life','strategy','diary','journal','people','profile','world','settings'];
const gameNav=()=>'<nav class="nav game-nav" aria-label="遊戲頁面">'+[['life','主角狀況'],['strategy','人生策略'],['diary','主人翁日記'],['world','世界新聞'],['people','人物關係'],['journal','人生紀錄'],['profile','能力與資產'],['settings','設定']].map(([key,label])=>btn('nav',label,key===view?'active':'','data-view="'+key+'"'+(key===view?' aria-current="page"':''))).join('')+'</nav>';
const foot=()=>(gameViews.includes(view)?gameNav():'')+'<footer><span>RE:LIFE V4.0 · 未來故事為虛構</span><span>離線模擬　｜　'+(saveWarn?'儲存受限':'本機自動存檔')+'</span></footer>';
function setup(){
 const links='<div class="setup-links">'+(s?btn('resume','返回已存人生','small'):'')+btn('archive','人生檔案庫','small')+btn('import','匯入存檔','small')+'</div>';
 if(setupStage==='name'||!draft){
  return head('生命初始化')+'<div class="intro-shell"><section class="intro-card"><div class="intro-sign" aria-hidden="true">⟐</div><div class="intro-kicker">RE:LIFE / 生 命 登 記</div><h2>為自己命名</h2><p>你不知道將會在哪個年代、哪個地方出生。<br>這一次，至少可以選擇自己的名字。</p><form id="name-form"><label class="form-label" for="player-name">你的姓名</label><input id="player-name" maxlength="36" placeholder="輸入新人生的名字" value="'+esc(draftName)+'" autocomplete="off" required><div class="actions">'+btn('random-name','隨機姓名')+'<button type="submit" class="primary">確認姓名 ›</button></div></form><div class="intro-note">確認後才會揭曉你的出生背景。</div></section>'+links+'</div>'+foot();
 }
 let d=draft,sp=E.storyProfile(d);
 let history=d.worldEvents.length?d.worldEvents.map(e=>'<div class="history-event"><div><span class="date">▸ '+esc(e.year)+'年</span><strong class="gold">'+esc(e.name)+'</strong></div><p class="fine">'+esc(e.detail)+'</p></div>').join(''):'<p class="description muted">尚無重大世界事件紀錄。這個時代仍有無數可能。</p>';
 return head('出生檔案')+'<div class="reveal-header" aria-live="polite"><div class="intro-kicker">› 出生檔案已解密</div><h2>'+esc(draftName)+'</h2><p>'+esc(d.birthYear)+' 年 · '+esc(d.birthCity)+' 出生</p>'+btn('edit-name','修改姓名','small')+'</div><div class="setup-grid reveal-grid"><div class="setup-left">'+
 panel('基本出生資料','<div class="data-list">'+[['出生年份',d.birthYear+'年 '+d.birthMonth+'月'],['出生地',d.city+' · '+d.country],['家庭背景',d.family],['族裔背景',d.ethnicity],['出生登記性別',d.gender],['先天天賦',d.talents.join('、')],['初始性格',d.traits.join('、')],['時代背景',d.world.label]].map(x=>dataRow(...x)).join('')+'</div>','','setup-file')+
 panel('家庭環境與文化',dataRow('家庭月收入',money(sp.initialIncome))+dataRow('家庭資產',money(sp.initialAssets))+dataRow('住宅類型',sp.home)+dataRow('家庭價值',sp.culture)+dataRow('節慶習慣',sp.custom)+sp.parents.map(p=>dataRow(p.name,p.style+' · '+p.job)).join(''),'家庭條件將影響成長','setup-stats')+panel('初始屬性',stats(d),'隨人生發展而變化','setup-stats')+'</div><div class="setup-right">'+
 panel('時代背景','<h3>'+esc(d.world.label)+'</h3><p class="description">'+esc(d.world.description)+'</p><hr>'+worldGauges(d.world),'','setup-world')+
 panel('重大世界事件','<div class="events-init">'+history+'</div>','出生前的歷史','setup-events')+
 '<section class="panel setup-name"><h2>接受這段命運？</h2><p class="description">人生會自主發展，只有重要轉折需要你作選擇。</p><div class="actions reveal-actions">'+btn('reroll','↻ 立即重新投胎','reroll')+btn('start','接受命運，開始人生 ›','primary')+'</div><p class="start-note">重新投胎會保留姓名，但重新抽取出生資料及整個世界。</p></section></div></div>'+
 '<div class="setup-bottom"><span>世界種子：'+d.seed.toString(16).toUpperCase().padStart(8,'0')+'　｜　投胎次數：'+revealCounter+'</span>'+links+'</div>'+foot();
}
function statusHeader(){
 const state=s.pending?'關鍵抉擇 · 時間暫停':!s.active?'人生完結':paused?'時間暫停':prefs.auto?'角色自主決策':'人生自主推進';
 const age=E.age(s),dt=E.date(s).replace('.','年 ')+'月';
 return head('人生終端')+'<div class="status-line"><div class="time-readout"><span class="status-date">'+esc(dt)+' · '+age+'歲</span><span class="status-state '+(s.pending?'gold':'')+'"><i class="signal '+(paused||s.pending?'stopped':'')+'"></i>'+esc(state)+'</span></div><div class="status-controls"><select id="speed" class="small" aria-label="時間速度">'+[1,4,12,30].map(x=>'<option value="'+x+'" '+(prefs.speed===x?'selected':'')+'>'+x+'×</option>').join('')+'</select>'+btn('pause',paused?'▶ 繼續':'Ⅱ 暫停','small',(!s.active||s.pending)?'disabled':'')+btn('advance','快進至關鍵事件 ›','small skip-key',(!s.active||s.pending)?'disabled':'')+'</div></div>';
}
function lifeCard(){
 const info=E.lifeStatus(s),sp=E.storyProfile(s);
 return '<section class="panel identity-panel"><div class="panel-head"><h2>主人翁狀況</h2><small>即時記錄</small></div><div class="identity-block"><h3>'+esc(s.name)+'</h3><p>'+E.age(s)+'歲 · '+esc(sp.stage)+' · '+esc(sp.identity||s.gender)+' · '+esc(s.role)+'</p><div class="fine">出生：'+esc(s.birthCity)+'　｜　現居：'+esc(s.city)+'</div>'+(btn('nav',E.age(s)>=13?'人生策略 · '+E.strategyProfile(s).points+' / 3 AP ›':'人生策略／行業需求 ›','primary strategy-entry','data-view="strategy"'))+'</div><div class="life-items">'+info.items.map(i=>'<div class="life-item"><div class="life-item-top"><span class="life-icon" aria-hidden="true">'+esc(i.icon)+'</span><span class="life-label">'+esc(i.key)+'</span><strong>'+esc(i.value)+'</strong></div>'+(i.score!==null?'<div class="life-mini-meter meter" role="meter" aria-label="'+esc(i.key)+'狀況" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(i.score)+'"><span style="width:'+Math.max(0,Math.min(100,i.score))+'%"></span></div>':'')+'<p>'+esc(i.detail)+'</p></div>').join('')+'</div><div class="talent-line"><span>天賦</span> '+esc(s.talents.join('、'))+'<br><span>性格</span> '+esc(sp.traits.join('、'))+'<br><span>興趣</span> '+esc(sp.interests.join('、')||'尚在探索')+'</div>'+btn('nav','詳細能力、成長與家庭 ›','small text-button','data-view="profile"')+'</section>';
}
function diaryArea(full=false){
 const list=(s.diary||[]).slice(0,full?520:5);
 return '<section class="panel diary-panel '+(full?'full-diary':'')+'"><div class="panel-head"><h2>主人翁日記</h2><small>'+(full?'完整記錄':'近期心聲')+'</small></div><div id="diary-list" class="diary-list">'+(list.length?list.map((d,i)=>'<article class="diary-entry '+(i===0?'latest':'')+'"><div class="diary-meta"><span>'+esc(d.date)+' · '+d.age+'歲</span><span>'+esc(d.kind)+'</span></div><h3>'+esc(d.title)+'</h3><p>'+esc(d.body)+'</p>'+(d.mood?'<div class="diary-mood">心情：'+esc(d.mood)+'</div>':'')+'</article>').join(''):'<p class="news-empty">日記將隨人生逐步累積。</p>')+'</div>'+(!full?btn('nav','閱讀完整日記 ›','small text-button','data-view="diary"'):'')+'</section>';
}
function criticalStatus(){
 const p=s.pending;
 let h=p?'關鍵事件已發生':paused?'人生已暫停':'等待人生的重要轉折';
 return '<section class="critical-status"><div><div class="critical-kicker">◇ 關鍵事件</div><h3>'+esc(h)+'</h3><p>'+esc(p?p.title:s.lastDecision?'最近的抉擇：'+s.lastDecision.choice+' · '+s.lastDecision.date:'日常生活交由主人翁自主發展，只有真正重要的事件才會需要你決定。')+'</p></div><div class="critical-count"><span>'+s.playerDecisions+' 次玩家抉擇</span><span>'+s.routineDecisions+' 次日常自主決定</span></div></section>';
}
let strategyFilter='感情';
function marketPanel(market){
 return panel('行業需求觀測', '<p class="fine">虛構未來市場指數，0–100；反映目前機會，不保證未來收入。選科前可比較。</p><div class="market-grid">'+market.map(m=>'<div class="market-item">'+gauge(m.name,m.demand)+'<div class="fine">入學門檻 '+m.min+' · 月學費 '+money(m.fee)+'</div></div>').join('')+'</div>');
}
function strategyPage(){
 const v=E.strategyProfile(s),r=v.romance,f=v.family,w=v.work,a=E.age(s),groups=['學習','感情','家庭','寵物','事業','生活'].filter(g=>v.actions.some(x=>x.group===g));
 if(!groups.includes(strategyFilter)&&strategyFilter!=='市場')strategyFilter=groups[0]||'市場';
 const pips='<div class="strategy-pips" aria-label="'+v.points+' / '+v.max+' 行動點">'+Array.from({length:3},(_,i)=>'<span class="'+(i<v.points?'filled':'')+'"></span>').join('')+'</div>';
 const hero='<section class="panel strategy-hero"><div><div class="panel-head"><h2>人生策略</h2><small>'+E.date(s)+' · '+a+'歲</small></div><div class="budget-label">本月行動點 <strong>'+v.points+' / '+v.max+'</strong></div>'+pips+'<p class="fine">'+(a<13?'童年日常由角色及家庭自主發展；13歲起解鎖主動策略。':'每月補充 3 點，個別行動需 1–2 點；未使用行動點不累積。')+'</p></div><div class="strategy-wallet"><span class="fine">可支配資產</span><h3>'+money(s.wealth)+'</h3>'+btn('next-month','下一個月 ›','primary')+'</div></section>';
 let status='';
 if(strategyFilter==='學習'){status=dataRow('現時成績',Math.round(s.story.school.grade)+' / 100')+dataRow('出席率',Math.round(s.story.school.attendance)+'%')+dataRow('公開試',v.exam?v.exam.score+' / 100':'尚未應考')+dataRow('目前路線',s.story.school.route+' '+(s.story.school.subject||''));}
 if(strategyFilter==='感情'){status=dataRow('感情狀況',r.partner?(s.life.married?'已婚 · ':'拍拖 · ')+r.partner:r.crush?'暗戀 · '+r.crush:'單身')+(r.partner?gauge('親密度',r.close)+gauge('信任',r.trust)+dataRow('共同興趣',r.shared.join('、')||'尚未建立')+(r.affair?'<p class="risk-note">感情失信的後果尚未揭發。</p>':''):'<p class="fine">好感、性格及對方意願都會影響發展。</p>');}
 if(strategyFilter==='家庭'){status=dataRow('結婚偏好',r.marriagePreference)+dataRow('子女偏好',f.preference)+dataRow('原生家庭照顧安排',f.careMode)+dataRow('家庭計劃',f.due?f.plan.route+' · 預計 '+f.due:'目前未有')+dataRow('在世子女',s.npcs.filter(x=>x.alive&&x.relation==='子女').length+' 人');}
 if(strategyFilter==='寵物'){status=dataRow('每月照顧開支',money(v.petCost))+(!v.pets.length?'<p class="fine">目前沒有寵物。</p>':v.pets.map(p=>'<div class="pet-status"><strong>'+esc(p.name)+' · '+esc(p.type)+(p.alive?'':' · 已離世')+'</strong><div class="fine">'+Math.floor(p.months/12)+'歲'+(p.alive?' · 每月 '+money(p.monthly):'')+'</div>'+(p.alive?gauge('健康',p.health)+gauge('親密度',p.bond):'')+'</div>').join(''));}
 if(strategyFilter==='事業'){status=w.key?dataRow('工作文化',w.culture)+dataRow('上司',w.bossName)+dataRow('同事',w.peerName)+gauge('工作表現',w.performance)+gauge('上司關係',w.boss)+gauge('團隊關係',w.team)+gauge('職業信用',w.integrity)+(w.rumor?'<p class="risk-note">失信事件可能在日後被追究。</p>':''):dataRow('目前工作',s.role)+gauge('求職準備度',w.search);}
 if(strategyFilter==='生活'){status=gauge('健康',s.stats.health)+gauge('幸福',s.stats.happy)+gauge('壓力',s.stats.stress);}
 const choices=v.actions.filter(x=>x.group===strategyFilter);
 const tabs='<div class="strategy-tabs" aria-label="策略分類">'+[...groups,'市場'].map(g=>btn('strategy-filter',g,g===strategyFilter?'active':'','data-filter="'+g+'"')).join('')+'</div>';
 const cards=choices.map(x=>'<article class="strategy-card '+(!x.enabled?'locked':'')+'"><div class="strategy-card-top"><h3>'+esc(x.title)+'</h3><span class="ap">'+x.points+' AP</span></div><p>'+esc(x.desc)+'</p><div class="strategy-card-bottom"><span class="fine">'+(x.cost?money(x.cost):'無金錢開支')+'</span>'+btn('strategy-action',x.enabled?'執行':'鎖定 · '+esc(x.reason),x.enabled?'':'disabled','data-strategy="'+esc(x.id)+'"'+(!x.enabled?' disabled':'') )+'</div></article>').join('');
 return statusHeader()+'<div class="page-area strategy-page">'+hero+tabs+(strategyFilter==='市場'?marketPanel(v.market):'<div class="strategy-layout">'+panel('目前狀況',status,'','strategy-status')+panel('可用行動',cards?'<div class="strategy-grid">'+cards+'</div>':'<p class="fine">目前未有可用行動。</p>','','strategy-options')+'</div>')+panel('最近策略紀錄',v.history.length?v.history.slice(0,5).map(x=>'<div class="history-event"><strong>'+esc(x.title)+'</strong><div class="fine">'+esc(x.date)+' · '+esc(x.group)+'</div><p>'+esc(x.body)+'</p></div>').join(''):'<p class="fine">尚未執行主動策略。</p>',v.total+' 次玩家行動')+'</div>'+foot();
}
function runStrategy(id){const result=E.performStrategy(s,id);paused=true;save();render();toast(result.message);}
function selectChoice(index){if(!s?.pending)return;const isAdmission=!!s.pending.admission,manual=paused;if(E.resolve(s,index)){paused=isAdmission||manual;if(isAdmission){view='strategy';strategyFilter='學習';}save();render();}}

function criticalModal(){
 const p=s.pending;
 return '<div class="critical-overlay"><section class="critical-modal" role="dialog" aria-modal="true" aria-labelledby="critical-title"><div class="critical-top"><span>◇ 重要人生事件</span><span>時間暫停 ┃ '+esc(p.date)+' · '+E.age(s)+'歲</span></div><h2 id="critical-title">'+esc(p.title)+'</h2><p class="critical-body">'+esc(p.body)+'</p><div class="critical-thought"><div class="fine">'+(E.age(s)<4?'照顧者的心聲':'主人翁此刻的心聲')+'</div><p>「'+esc(p.thought||E.thought(s,p))+'」</p></div><div class="critical-prompt">請作出一個選擇'+(E.age(s)<4?'（以家人／照顧者身份）':'')+'</div><div class="choice-row '+(p.admission?'admission-choice':'')+'">'+p.options.map((o,i)=>btn('choice','<span class="choice-k">'+String.fromCharCode(65+i)+'</span><span>'+esc(o.label)+(o.admission?'<small class="admission-details">'+esc(o.admission.desc||'')+'<br>門檻 '+o.admission.min+' · 月費 '+money(o.admission.fee)+(o.admission.demand!==undefined?' · 需求 '+o.admission.demand+'/100':'')+'</small>':o.job?'<small class="admission-details">基準月薪 '+money(o.pay)+'</small>':'')+'</span>','choice','data-choice="'+i+'"')).join('')+'</div>'+(p.admission?.locked?.length?'<details class="locked-courses"><summary>未達門檻的課程（'+p.admission.locked.length+'）</summary><p>'+p.admission.locked.map(x=>esc(x.name)+' '+x.min+'分').join('、')+'</p></details>':'')+'<p class="event-foot">抉擇的影響或在多年後顯現。選擇後，人生將繼續。'+(E.age(s)<4?' 此選擇由照顧者作出。':'')+'</p></section></div>';
}
function newsArea(full=false){
 const filters=['全部','全球','本地','身邊','重大','個人'];
 const list=s.news.filter(n=>filter==='全部'||n.kind===filter).slice(0,full?100:10);
 return '<section class="panel news-panel '+(full?'full-news':'')+'"><div class="panel-head"><h2>世界新聞</h2><small>世界 · 身邊人士</small></div><div class="news-tabs" aria-label="新聞分類">'+filters.map(f=>btn('filter',esc(f),f===filter?'active':'','data-filter="'+esc(f)+'"')).join('')+'</div><div class="news-list" id="news-list">'+(list.length?list.map(n=>'<article class="news-item '+(n.important?'important':'')+'"><div class="news-meta"><span class="news-time">'+esc(n.date)+'</span><span class="news-kind">'+esc(n.kind)+'</span></div><div class="news-title">▸ '+esc(n.title)+'</div>'+(n.body?'<div class="news-detail">'+esc(n.body)+'</div>':'')+'</article>').join(''):'<div class="news-empty">此分類暫時未有新聞。</div>')+'</div>'+(!full?btn('nav','查看完整新聞 ›','small text-button','data-view="world"'):'')+'</section>';
}
function personRows(full=false){
 const people=full?s.npcs.slice().sort((a,b)=>Number(b.alive)-Number(a.alive)||b.close-a.close):s.npcs.filter(p=>p.alive).sort((a,b)=>b.close-a.close).slice(0,4);
 return '<div class="people-list">'+(people.length?people.map(p=>'<div class="person-row"><div><div class="name">'+esc(p.name)+' <span class="fine">｜'+esc(p.relation)+'</span></div><div class="details">'+Math.floor(p.months/12)+'歲 · '+esc(p.job)+' · '+esc(p.city)+(full?' · '+esc(p.parentStyle||p.trait)+(p.movedOut?' · 已獨立生活':'')+(p.gender?' · '+esc(p.gender):''):'')+'</div></div><div class="person-status">'+(p.alive?'<span class="muted">關係</span> '+p.close:'<span class="muted">已離世</span>')+(full&&p.alive?'<br><span class="muted">健康</span> '+p.health:'')+'</div></div>').join(''):'<p class="fine">目前沒有可顯示的人物。</p>')+'</div>';
}
function life(){return statusHeader()+'<div class="life-board">'+lifeCard()+diaryArea()+newsArea()+criticalStatus()+'</div>'+foot();}
function diaryPage(){return statusHeader()+'<div class="page-area diary-page">'+diaryArea(true)+'</div>'+foot();}
function journalPage(){
 let list=s.journal.filter(n=>journalFilter==='全部'||n.type===journalFilter);
 return statusHeader()+'<div class="page-area">'+panel('人生紀錄','<div class="news-tabs">'+['全部','策略','決策','日常','里程碑','世界','關係','因果'].map(f=>btn('journal-filter',esc(f),f===journalFilter?'active':'','data-filter="'+esc(f)+'"')).join('')+'</div>'+list.map(j=>'<article class="log-entry"><div class="log-meta"><span>'+esc(j.date)+'</span><span>'+j.age+'歲</span><span>'+esc(j.type)+'</span></div><h3>'+esc(j.title)+'</h3><p>'+esc(j.body)+'</p></article>').join(''))+'</div>'+foot();
}
function peoplePage(){return statusHeader()+'<div class="page-area">'+panel('人物關係',personRows(true),'他們擁有自己的人生 · '+s.npcs.length+'人')+'</div>'+foot()}
function profilePage(){
 const sp=E.storyProfile(s),a=E.age(s),schoolInfo=a>=6?dataRow('教育路線',sp.route)+dataRow('學習科目',sp.subject||'尚未分流')+dataRow('學會／組織',sp.club||'未加入')+gauge('成績',sp.grade)+gauge('校園歸屬感',sp.belonging)+gauge('學習參與度',sp.attendance)+dataRow('兼職及實習',sp.workStudy)+dataRow('最初生涯路線',sp.initialRoute||'尚未分流')+dataRow('歷來學歷／資格',sp.qualifications.length?sp.qualifications.join('、'):sp.qualification):'<p class="description">仍在探索遊戲、餐桌習慣及與照顧者的關係。</p>';
 const identity=(sp.identity?dataRow('性別認同',sp.identity):'')+(sp.orientation&&sp.orientation!=='異性傾向'?dataRow('角色理解的情感取向',sp.orientation):'');
 return statusHeader()+'<div class="page-area two-cols">'+
 panel('能力與天賦',stats(s)+'<hr>'+dataRow('先天天賦',s.talents.join('、'))+gauge('教育經驗',s.education)+gauge('事業經驗',s.career))+
 panel('性格與成長',dataRow('生命階段',sp.stage)+dataRow('初始性格',s.story.initialTraits.join('、'))+dataRow('目前性格',sp.traits.join('、'))+dataRow('累積興趣',sp.interests.join('、')||'仍在探索')+identity+'<div class="stat-grid">'+sp.personality.map(p=>gauge(p.label,p.value)).join('')+'</div><p class="fine">遊戲、飲食與社交經歷會逐步塑造角色性格；個人身份不作能力評分。</p>')+
 panel('家庭與文化',dataRow(a<18?'家庭月收入':'原生家庭最近月收入',money(sp.householdIncome))+dataRow(a<24?'家庭資產':'原生家庭最近資產',money(sp.householdAssets))+dataRow('出生時家庭資產',money(sp.initialAssets))+dataRow('住宅環境',sp.home)+dataRow('家庭價值',sp.culture)+dataRow('節慶習慣',sp.custom)+sp.parents.map(p=>dataRow(p.name,p.style+(p.alive?' · '+p.job:' · 已離世'))).join('')+dataRow('獨立生活的子女',sp.childrenMoved+' 人'))+
 panel('學習與生涯',schoolInfo)+
 panel('財富與生活',dataRow('現有資產',money(s.wealth))+dataRow('歷來最高',money(s.best.wealth))+dataRow('基準月收入',money(s.income))+dataRow('目前職業',s.role)+dataRow('出生地',s.birthCity)+dataRow('現居地',s.city+' · '+s.country)+dataRow('家庭背景',s.family)+(a>=18?dataRow('退休累積紀錄',sp.savingMonths+' 個月')+dataRow('估計退休月收入',money(sp.pension)):'')+'<p class="fine">CR 為虛構記帳單位；教育、就業、住屋、照顧及災難均會影響收支。</p>')+
 '</div>'+foot();
}
function worldPage(){const sp=E.storyProfile(s);return statusHeader()+'<div class="page-area world-page">'+newsArea(true)+'<div class="world-side">'+panel('世界狀態','<h3>'+esc(s.world.label)+'</h3><p class="description">'+esc(s.world.description)+'</p><hr>'+worldGauges(s.world)+(sp.incident?'<hr>'+dataRow('持續中的重大事件',sp.incident)+dataRow('主人翁適應方向',sp.adaptation||'仍在調整'):'')+'<p class="fine" style="margin-top:12px">世界指標每個模擬月自主變化，影響職業機會、物價、居住及生活。所有事件為虛構未來情境。</p>')+panel('重大世界事件',s.worldEvents.length?s.worldEvents.slice().reverse().map(e=>'<div class="history-event"><strong class="gold">'+esc(e.year)+'年 · '+esc(e.name)+'</strong><p class="fine">'+esc(e.detail)+'</p></div>').join(''):'<p>目前未有重大世界事件。</p>')+'</div></div>'+foot()}
function settingsPage(){return statusHeader()+'<div class="page-area two-cols">'+panel('模擬設定',
 '<div class="settings-row"><div><strong>時間速度</strong><div class="fine">1× 約5秒推進一個月</div></div><select id="settings-speed" aria-label="時間速度">'+[1,4,12,30].map(x=>'<option value="'+x+'" '+(prefs.speed===x?'selected':'')+'>'+x+'×</option>').join('')+'</select></div>'+
 '<div class="settings-row"><div><strong>自主人生</strong><div class="fine">日常一律自主；啟用後連關鍵事件也由角色自行決定</div></div>'+btn('auto',prefs.auto?'已啟用':'未啟用',prefs.auto?'primary':'')+'</div>'+
 '<div class="settings-row"><div><strong>顯示顏色</strong><div class="fine">復古綠／琥珀橙</div></div><select id="palette" aria-label="顯示顏色"><option value="green" '+(prefs.palette==='green'?'selected':'')+'>復古綠</option><option value="amber" '+(prefs.palette==='amber'?'selected':'')+'>琥珀橙</option></select></div>'+
 '<div class="settings-row"><div><strong>掃描線</strong><div class="fine">關閉可獲得更清晰的閱讀畫面</div></div>'+btn('scan',prefs.scan?'已啟用':'未啟用','small')+'</div>')+
 panel('存檔管理','<p class="description">遊戲進度會自動保存在目前瀏覽器。關閉頁面不會在背景繼續模擬。</p><div class="actions">'+btn('save','手動儲存')+btn('export','匯出存檔')+btn('import','匯入存檔')+'</div><div class="actions">'+btn('archive','人生檔案庫')+btn('new','開啟新人生','danger')+'</div>')+'</div>'+foot()}
function archivePage(){const list=archive.length?archive.map((a,i)=>'<div class="arch-row"><div><h3>'+esc(a.name)+' · '+a.age+'歲</h3><div class="fine">'+esc(a.birth)+' — '+esc(a.death)+'　｜　'+esc(a.location)+'　｜　'+esc(a.theme)+'</div></div>'+btn('arch-detail','回顧','small','data-index="'+i+'"')+'</div>').join(''):'<p class="description muted">尚未完成任何人生。每次生命結束後，回憶錄將保存於此。</p>';return head('人生檔案庫')+'<div class="page-area">'+panel('已完成的人生',list,'最近 '+archive.length+' 世')+'<div class="actions">'+btn('back','返回')+btn('setup','新人生','primary')+'</div></div>'+foot()}
function endPage(){const a=E.summary(s);return head('人生終章')+'<div class="page-area">'+panel('人生回憶錄','<div class="life-end"><h2>'+esc(a.name)+'的一生</h2><p>'+esc(s.death.reason)+'</p><div class="fine">'+esc(a.birth)+'年出生於'+esc(a.location)+' · '+esc(a.death)+'離世</div></div><hr><div class="summary-grid">'+[['享年',a.age+'歲'],['關鍵抉擇',a.decisions],['自主日常',a.routine||0],['玩家決定',a.player||0],['策略行動',a.strategyActions||0],['人生關鍵詞',a.theme],['最後職業',a.role],['人際連結',a.relations+'人'],['最後財富',money(a.wealth)]].map(x=>'<div class="summary-stat"><span class="fine">'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>').join('')+'</div>')+panel('生命中的片段',a.last.map(x=>'<article class="log-entry"><div class="fine">'+esc(x.date)+' · '+esc(x.type)+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p></article>').join(''))+'<div class="actions">'+btn('setup','開啟下一世','primary')+btn('archive','人生檔案庫')+btn('export','匯出存檔')+'</div></div>'+foot()}
let lastCritical='';
function render(){
 const newsScroll=$('news-list')?.scrollTop||0,diaryScroll=$('diary-list')?.scrollTop||0;
 const focus=document.activeElement?.dataset?.action;
 const fn={setup,life,strategy:strategyPage,diary:diaryPage,journal:journalPage,people:peoplePage,profile:profilePage,world:worldPage,settings:settingsPage,archive:archivePage,end:endPage}[view]||setup;
 const showCritical=!!(s?.pending&&s.active&&gameViews.includes(view)&&(!prefs.auto||paused));
 const id=showCritical?s.pending.id+'-'+s.month:'';
 root.innerHTML='<div class="game-content" '+(showCritical?'inert':'')+'>'+fn()+'</div>'+(showCritical?criticalModal():'');
 if($('news-list')&&newsScroll>15)$('news-list').scrollTop=newsScroll;
 if($('diary-list')&&diaryScroll>15)$('diary-list').scrollTop=diaryScroll;
 if(showCritical&&id!==lastCritical)root.querySelector('.critical-modal .choice')?.focus({preventScroll:true});
 else if(focus&&document.activeElement===document.body&&['filter','journal-filter'].includes(focus))root.querySelector('[data-action="'+focus+'"].active')?.focus({preventScroll:true});
 lastCritical=id;
}
function captureEnd(){
 if(!s||s.active)return;
 if(!archive.some(a=>a.seed===s.seed&&a.birth===s.birthYear)){archive.unshift(E.summary(s));archive=archive.slice(0,30);storage(ARCH,archive)}
 view='end';paused=true;save();
}
function step(){if(!s||!s.active||s.pending)return;E.tick(s);if(!s.active)captureEnd();else if(s.pending&&view!=='life'&&!prefs.auto)view='life';save();render();}
function autoSelect(){if(!s?.pending)return;E.resolve(s,E.autoOption(s,s.pending),'auto');save();render();}
function arm(){clearInterval(clock);clock=setInterval(()=>{if(!s||pageHidden||modalOpen||paused||['setup','archive','end','settings'].includes(view))return;if(s.pending){if(prefs.auto)autoSelect();return;}step();},Math.max(160,5000/prefs.speed))}
function navigate(v){if(v==='strategy')paused=true;view=v;render();window.scrollTo({top:0,behavior:'instant'});}
let archiveReturn='setup';
function modal(title,body,buttons){
 modalOpen=true;$('overlay').innerHTML='<div class="modal-back" role="presentation"><section class="modal" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><h2>'+esc(title)+'</h2>'+body+'<div class="actions">'+buttons+'</div></section></div>'; $('overlay').querySelector('button')?.focus();
}
function closeModal(){modalOpen=false;$('overlay').innerHTML=''}
function exportSave(){const payload={format:'RELIFE-1',state:s,archive,prefs};let blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='RE-LIFE_'+(s?E.date(s).replace('.','-'):'archive')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('存檔已準備匯出。')}
function doSetup(){if(s&&s.active){modal('開始另一段人生？','<p>新人生開始後將替換目前進度。你可先匯出現有存檔，或返回繼續。</p>',btn('close-modal','取消')+btn('export','匯出存檔')+btn('confirm-setup','開局初始化','primary'));return;}draft=null;setupStage='name';revealCounter=0;draftName='';paused=true;navigate('setup')}
function newSetup(){closeModal();draft=null;setupStage='name';revealCounter=0;draftName='';paused=true;navigate('setup')}
function action(a,b){
 switch(a){
 case 'random-name':{const names=['晨曦','林悠','江澄','安然','艾倫','雨禾','星野','明川','子墨','樂遙','阿悠','小滿','洛恩','晴一','清嵐','白舟'];draftName=names[Math.floor(Math.random()*names.length)];render();break}
 case 'edit-name':setupStage='name';draft=null;render();break;
 case 'reroll':if(setupStage==='reveal'){const old=draft.seed;do{draft=E.create()}while(draft.seed===old);revealCounter++;render();}break;
 case 'start':if(setupStage!=='reveal'||!draft)return;if(s&&s.active){modal('替換目前存檔？','<p>確認後將開始新人生，現有進度會被替換。</p>',btn('close-modal','取消')+btn('start-confirm','確認開始','primary'));}else startLife();break;
 case 'start-confirm':closeModal();startLife();break;
 case 'resume':if(s){paused=true;navigate(s.active?'life':'end')}break;
 case 'nav':navigate(b.dataset.view);break;
 case 'filter':filter=b.dataset.filter;render();break;
 case 'strategy-filter':strategyFilter=b.dataset.filter;render();break;
 case 'next-month':if(s?.active&&!s.pending){paused=true;step();}break;
 case 'strategy-action':{const id=b.dataset.strategy,ac=E.strategyActions(s).find(x=>x.id===id);if(!ac?.enabled)break;if(['affair','work-slander','breakup','propose','children','adopt-child','cat','dog'].includes(id))modal(ac.title,'<p>'+esc(ac.desc)+'</p><p>'+ac.points+' AP · '+money(ac.cost)+'</p>',btn('close-modal','取消')+btn('strategy-confirm','確認執行','primary','data-strategy="'+esc(id)+'"'));else runStrategy(id);break;}
 case 'strategy-confirm':closeModal();runStrategy(b.dataset.strategy);break;
 case 'journal-filter':journalFilter=b.dataset.filter;render();break;
 case 'pause':if(s?.active&&!s.pending){paused=!paused;render();save()}break;
 case 'advance':if(s?.active&&!s.pending){E.advance(s);if(!s.active)captureEnd();else if(s.pending)view='life';save();render();}break;
 case 'choice':selectChoice(Number(b.dataset.choice));break;
 case 'save':save();toast(saveWarn?'本機儲存不可用，請匯出存檔。':'已保存目前人生。');break;
 case 'auto':prefs.auto=!prefs.auto;if(prefs.auto&&view!=='strategy')paused=false;pref();render();toast(prefs.auto?'自主人生已啟用。':'已改為手動關鍵抉擇。');break;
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
function startLife(){if(!draft||setupStage!=='reveal')return;s=E.start(draft,draftName);draft=null;filter='全部';journalFilter='全部';paused=false;view='life';save();navigate('life');arm();}
document.addEventListener('click',e=>{let b=e.target.closest('[data-action]');if(b&&!b.disabled)action(b.dataset.action,b)});
document.addEventListener('submit',e=>{if(e.target.id!=='name-form')return;e.preventDefault();draftName=($('player-name')?.value||draftName).trim().slice(0,36);if(!draftName){toast('請先輸入姓名。');return;}draft=E.create();setupStage='reveal';revealCounter=1;render();window.scrollTo({top:0,behavior:'instant'});});
document.addEventListener('input',e=>{if(e.target.id==='player-name')draftName=e.target.value});
document.addEventListener('change',e=>{
 if(['speed','settings-speed'].includes(e.target.id)){prefs.speed=Number(e.target.value);pref();arm();render()}
 if(e.target.id==='palette'){prefs.palette=e.target.value;pref();render()}
});
$('import-file').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{if(file.size>3e6)throw Error('檔案過大');let p=JSON.parse(await file.text());if(p.format!=='RELIFE-1'||!valid(p.state))throw Error('格式錯誤');
 let load=()=>{s=E.migrate(p.state);archive=Array.isArray(p.archive)?p.archive.filter(a=>a&&typeof a.name==='string'&&Array.isArray(a.last)).slice(0,30):[];storage(ARCH,archive);view=s.active?'life':'end';paused=true;save();navigate(view);arm();toast('已匯入人生存檔。')};
 if(s&&s.active){modal('匯入另一段人生？','<p>匯入會取代現有進度。</p>',btn('close-modal','取消')+'<button id="confirm-import" class="primary">確認匯入</button>');$('confirm-import').onclick=()=>{closeModal();load()}}
 else load();
 }catch{toast('無法開啟存檔：請選擇有效的 RE:LIFE JSON 檔。')}
});
document.addEventListener('visibilitychange',()=>{pageHidden=document.hidden;if(pageHidden)save()});
window.addEventListener('pagehide',save);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modalOpen)closeModal();if(e.target.matches('input,select,textarea')||modalOpen||!gameViews.includes(view))return;if(s?.pending&&/^[a-z1-9]$/i.test(e.key)){const i=/^[1-9]$/.test(e.key)?Number(e.key)-1:e.key.toLowerCase().charCodeAt(0)-97;if(i<s.pending.options.length){e.preventDefault();selectChoice(i);}}else if(e.code==='Space'&&!s?.pending&&!e.target.matches('button')){e.preventDefault();paused=!paused;render();}});
pref();render();arm();
})();
