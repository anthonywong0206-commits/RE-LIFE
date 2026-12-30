/* RE:LIFE 3.0 – deterministic, entirely local agent-based simulation */
const Engine = (() => {
const clamp=(n,a=0,b=100)=>Math.min(b,Math.max(a,n));
const random=s=>{let x=s.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0||1234567;return s.rng/4294967296};
const pick=(s,a)=>a[Math.floor(random(s)*a.length)];
const rnd=(s,a,b)=>a+Math.floor(random(s)*(b-a+1));
const chance=(s,p)=>random(s)<p;
const locs=[
['香港','中國','華裔',['陳','林','張','黃','李','何','梁','周'],['曉晴','啟文','子謙','海寧','思遠','安然']],
['台北','台灣','華裔',['林','陳','王','蔡','吳'],['宇辰','雅婷','庭安','思妤']],
['東京','日本','日裔',['佐藤','中村','田中','高橋'],['悠真','葵','陽菜','蓮']],
['大阪','日本','日裔',['山本','井上','小林','山田'],['翔','美咲','凜','結衣']],
['首爾','韓國','韓裔',['金','朴','李','崔'],['智恩','敏俊','瑞妍','允書']],
['新加坡','新加坡','多元族裔',['Tan','Lim','Koh','Lee','Rao'],['Kai','Mei','Arun','Aisha']],
['孟買','印度','南亞裔',['Shah','Patel','Rao','Singh'],['Aarav','Mira','Diya','Rohan']],
['雅加達','印度尼西亞','東南亞裔',['Putra','Wijaya','Sari','Hidayat'],['Rani','Bima','Dewi','Arif']],
['馬尼拉','菲律賓','東南亞裔',['Reyes','Santos','Cruz','Garcia'],['Luna','Noah','Maria','Leo']],
['曼谷','泰國','東南亞裔',['Chai','Siri','Suk','Thana'],['Mai','Niran','Anan','Dao']],
['悉尼','澳洲','多元族裔',['Taylor','Nguyen','Wilson','Chen'],['Alex','Mia','Luca','Sam']],
['溫哥華','加拿大','多元族裔',['Lee','Martin','Wong','Singh'],['Sofia','Noah','Avery','Eli']],
['紐約','美國','多元族裔',['Rivera','Brown','Kim','Johnson'],['Jordan','Maya','Aiden','Alex']],
['墨西哥城','墨西哥','拉丁美洲裔',['García','López','Martínez','Díaz'],['Lucía','Mateo','Sofía','Diego']],
['聖保羅','巴西','多元族裔',['Silva','Costa','Santos','Oliveira'],['Lia','Rafael','Ana','Lucas']],
['倫敦','英國','多元族裔',['Smith','Khan','Clarke','Patel'],['Jamie','Amelia','Noor','Leo']],
['巴黎','法國','多元族裔',['Martin','Bernard','Diallo','Dubois'],['Camille','Jules','Inès','Léo']],
['柏林','德國','歐裔',['Müller','Schmidt','Weber','Fischer'],['Mila','Emil','Lina','Finn']],
['開羅','埃及','北非裔',['Hassan','Ali','Ibrahim','Nasser'],['Nour','Amir','Yara','Omar']],
['內羅畢','肯尼亞','東非裔',['Kamau','Otieno','Muriuki','Mwangi'],['Amani','Zuri','Nia','Kito']],
['拉哥斯','尼日利亞','西非裔',['Adeyemi','Okafor','Bello','Adebayo'],['Tomi','Ada','Tunde','Zainab']],
['赫爾辛基','芬蘭','歐裔',['Virtanen','Korhonen','Laine','Niemi'],['Aino','Elias','Onni','Lumi']],
['奧克蘭','紐西蘭','多元族裔',['King','Ngata','Williams','Chen'],['Ari','Isla','Tama','Riley']],
['里斯本','葡萄牙','歐裔',['Silva','Costa','Pereira','Sousa'],['Inês','Tomás','Leonor','Rui']]
];
const TALENTS=['高度觀察力','音感敏銳','空間思維','數理直覺','創作靈感','溝通能力','機械理解','語言學習','同理心','手眼協調','組織能力','生態觀察','記憶力','韌性','洞察情緒','快速適應','專注力','協調合作','資料分析','敘事能力','審美','策略思考','手藝天賦','耐心'];
const TRAITS=['好奇','謹慎','外向','內省','務實','富想像力','獨立','重視家庭','冒險','善於合作','樂觀','敏感','堅毅','熱衷學習','喜愛安穩','重視公平'];
const JOBS=['社區照護員','生態修復技術員','自動化設備維修員','教育導師','資料分析員','配音及敘事創作者','食品研究員','交通調度員','水資源技術員','社區規劃員','能源工程助理','商業服務員','數碼工匠','醫療支援員','園藝師','公共服務助理','物流協調員','平面設計師','機械人維修師','長者照護專員','遊戲設計師','社會研究員','建築師助理','小店經營者','氣象觀測員','博物館策展助理','物資調度員','城市農業技師','遠端協作顧問','藝術工作者'];
const FUTURE_JOBS=['合成生態維護員','軌道站物流員','人機協作導師','數碼記憶管理員','海上城市維修員','自主設備倫理審核員'];
const WORLDS=[
['平穩發展',64,57,52,75,25,'技術漸進發展，社區及貿易保持穩定。'],
['自動化革命',59,80,48,68,38,'自動化逐步改變教育、勞動市場及收入分配。'],
['氣候遷徙',42,61,23,55,67,'多地面對高溫及遷徙，公共資源壓力增加。'],
['經濟重整',29,58,52,51,43,'市場重新調整，職業與物價變動頻繁。'],
['科技盛世',79,83,60,75,19,'清潔能源、醫療與公共服務快速進步。'],
['重建年代',35,46,37,41,73,'社會逐步重建，物資供應與基礎設施仍不穩定。'],
['分散社會',48,66,46,38,57,'地區政策各異，地方自治與人口流動增加。']
];
const CRISES=[
['全球氣候遷徙潮','高溫及沿岸變化帶動長期人口遷徙。',{climate:-19,stability:-9,economy:-8},'氣候遷徙'],
['人工智能服務危機','自動化系統出現廣泛服務中斷，監管政策收緊。',{tech:-12,stability:-13,economy:-9},'重建年代'],
['核戰後重建','虛構的國際衝突令多地公共設施受損，世界進入重建階段。',{stability:-24,economy:-21,climate:-11},'重建年代'],
['能源供應危機','能源供應緊張，多地採用配給及節能政策。',{economy:-16,stability:-8},'經濟重整'],
['全球金融重整','多地經濟收縮，家庭收入與就業承受壓力。',{economy:-21,stability:-7},'經濟重整'],
['公共自動化改革','大規模自動化改革引起勞動市場與制度變化。',{tech:15,economy:5,stability:-5},'自動化革命'],
['清潔能源突破','能源儲存效率提升，部分地區生活成本下降。',{tech:12,climate:10,economy:8},'科技盛世'],
['國際重建協議','多地增加公共合作與基礎設施投入。',{stability:18,economy:10},'平穩發展'],
['醫療科技突破','新式診斷與照護服務逐步普及。',{tech:10,stability:5},'科技盛世']
];
function date(s,offset=0){let m=s.birthMonth-1+s.month+offset;return (s.birthYear+Math.floor(m/12))+'.'+String((m%12+12)%12+1).padStart(2,'0')}
const age=s=>Math.floor(s.month/12);
function personName(s,li=s.locIdx){const l=locs[li%locs.length];return li<5?pick(s,l[3])+pick(s,l[4]):pick(s,l[4])+' '+pick(s,l[3]);}
const fmt=n=>Math.round(n).toLocaleString('zh-HK');
function worldAdjust(s,e){for(let k in e)if(k in s.world)s.world[k]=clamp(s.world[k]+e[k]);}
function log(s,kind,title,body='',important=false){s.news.unshift({id:++s.sequence,date:date(s),kind,title,body,important});if(s.news.length>240)s.news.pop();}
function journal(s,title,body='',type='事件'){s.journal.unshift({date:date(s),age:age(s),title,body,type});if(s.journal.length>600)s.journal.pop();}
function npc(s,relation,a,close=65){return {id:++s.npcSerial,name:personName(s),relation,months:Math.max(0,a*12+rnd(s,0,11)),alive:true,close,health:rnd(s,62,96),job:a<6?'幼年':a<18?'學生':pick(s,JOBS),city:s.city,trait:pick(s,TRAITS),last:-99}}
function create(seed=(Math.random()*4294967295)>>>0){
 const s={version:1,rng:seed||1,seed:seed||1,month:0,sequence:0,npcSerial:0,news:[],journal:[],npcs:[],used:{},recent:[],flags:{},delayed:[],decisions:0,worldEvents:[],active:true,pending:null,lastDecision:null,nextChoice:0,death:null,settings:{speed:4,interval:5,auto:false},best:{wealth:0},education:0,career:0,role:'嬰兒',income:0,familySupport:0};
 s.birthYear=chance(s,.55)?rnd(s,2027,2099):rnd(s,2100,2200);s.birthMonth=rnd(s,1,12);s.locIdx=rnd(s,0,locs.length-1);
 const l=locs[s.locIdx];s.city=l[0];s.country=l[1];s.birthCity=s.city;s.birthCountry=s.country;s.ethnicity=chance(s,.14)?'多元文化家庭':l[2];s.name='';
 s.family=pick(s,['普通工薪家庭','低收入家庭','專業人士家庭','小商戶家庭','富裕家庭','照顧者家庭','單親家庭','跨地域家庭','大家庭','農業社群家庭']);
 s.gender=pick(s,['女性','男性']);
 s.talents=[pick(s,TALENTS)];let talent2=pick(s,TALENTS.filter(t=>t!==s.talents[0]));if(chance(s,.52))s.talents.push(talent2);
 s.traits=[pick(s,TRAITS)];s.traits.push(pick(s,TRAITS.filter(t=>t!==s.traits[0])));
 let w=pick(s,WORLDS);s.world={label:w[0],economy:clamp(w[1]+rnd(s,-10,10)),tech:clamp(w[2]+Math.floor((s.birthYear-2027)/12)+rnd(s,-8,8)),climate:clamp(w[3]+rnd(s,-10,10)),stability:clamp(w[4]+rnd(s,-9,9)),risk:w[5],description:w[6]};
 // The world may begin without any major event. All dates remain 2027 or later.
 if(s.birthYear>2027&&chance(s,.63)){let recent=pick(s,CRISES),y=rnd(s,Math.max(2027,s.birthYear-28),s.birthYear-1);s.worldEvents.push({year:y,name:recent[0],detail:recent[1]});worldAdjust(s,recent[2]);s.world.label=recent[3];s.world.description=recent[1];}
 s.stats={health:rnd(s,72,98),intellect:rnd(s,36,84),empathy:rnd(s,35,83),will:rnd(s,38,86),happy:rnd(s,52,90),skill:rnd(s,12,35),reputation:rnd(s,0,8),stress:rnd(s,5,18)};
 let wealth=s.family==='富裕家庭'?rnd(s,8000,18000):s.family==='低收入家庭'?rnd(s,0,250):rnd(s,400,2400);s.wealth=wealth;s.familySupport=wealth/30+20;s.best.wealth=wealth;
 let parent1=npc(s,'照顧者',rnd(s,22,40),rnd(s,78,98));parent1.relation=s.family==='單親家庭'?'主要照顧者':'父母／照顧者';s.npcs.push(parent1);
 if(s.family!=='單親家庭'||chance(s,.22))s.npcs.push(npc(s,'父母／照顧者',rnd(s,22,43),rnd(s,74,96)));
 if(chance(s,.67))s.npcs.push(npc(s,'兄弟姊妹',rnd(s,1,10),rnd(s,60,88)));
 if(chance(s,.75))s.npcs.push(npc(s,'祖輩',rnd(s,50,76),rnd(s,61,88)));
 s.nextChoice=rnd(s,3,7);
 return migrate(s,true);
}
function start(s,name){s.name=name.trim().slice(0,36)||personName(s);journal(s,'出生','你在'+s.birthCity+'出生，家境為'+s.family+'。','里程碑'); log(s,'身邊','新的生命誕生',s.name+'出生於'+s.birthCity+'。',true);log(s,'全球',s.world.label,s.world.description,true);writeDiary(s,'birth');return s;}
function migrate(s,fresh=false){
 if(s.schema!==2){
  s.schema=2;s.diary=Array.isArray(s.diary)?s.diary:[];
  s.legacyDecisions=s.decisions||0;s.decisions=0;s.playerDecisions=0;s.autoDecisions=0;s.routineDecisions=0;
  s.life={lastMajor:-999,lastJobChange:s.income>0?s.month-36:-999,lastMove:-999,lastPartner:-999,lastMarriage:-999,lastRetire:-999,lastDiary:-999,nextDiary:s.month+1,married:false,rank:0,jobSatisfaction:65,loneliness:25,mood:Math.round(s.stats.happy),goal:'',goalSince:s.month,monthlyIncome:0,monthlyExpense:0,majorShock:null,healthAlert:-999,familyAlert:-999};
  // Preserve a decision already presented in an old save; never silently take it away.
  if(s.pending){s.pending.major=true;s.pending.legacy=true;s.pending.thought='這件事尚未作出決定。我需要想清楚下一步。';}
  if(s.name&&s.month>0&&s.active){initStory(s,fresh);writeDiary(s,'migration');}
 }
 initStory(s,fresh);initStrategy(s);return s;
}
function getPartner(s){return s.npcs.find(p=>p.alive&&p.relation==='伴侶')||null}
const familyMembers=s=>s.npcs.filter(p=>/父母|照顧者|祖輩|兄弟姊妹|子女/.test(p.relation));
const average=xs=>xs.length?Math.round(xs.reduce((a,b)=>a+b,0)/xs.length):null;
function goalFor(s){
 const a=age(s);if(a<4)return '在安穩環境中成長';if(a<13)return '發掘遊戲、美食與興趣';if(a<18)return s.story?.school.grade<55?'改善學習及校園適應':'探索前途與學會、人際關係';if(s.story?.school.enrolled)return '完成'+s.story.school.route+'課程及建立未來方向';
 if(a>=65)return s.traits.includes('重視家庭')?'與重要的人共度時光':'保有自主及生活樂趣';
 if(s.wealth<0)return '改善財務及建立安全感';
 if(s.stats.health<48)return '照顧健康及重整生活';
 if(s.stats.stress>65)return '找回工作與生活的平衡';
 if(s.traits.includes('重視家庭')||s.flags['家庭']>s.flags['工作'])return '建立穩定而有連結的家庭生活';
 if(s.traits.includes('冒險')||s.traits.includes('好奇'))return '探索新機會與世界';
 if(s.traits.includes('熱衷學習')||s.traits.includes('富想像力'))return '發展天賦及創造有價值的成果';
 return s.income===0?'尋找合適的工作或學習機會':s.career<55?'累積專業經驗，建立穩定生活':'活出更有意義的人生';
}
function lifeStatus(s){
 const l=s.life, q=s.story, a=age(s),family=familyMembers(s),living=family.filter(p=>p.alive),parents=living.filter(p=>/父母|照顧者/.test(p.relation)),kids=living.filter(p=>p.relation==='子女'),need=living.filter(p=>p.health<60||p.relation==='子女'&&p.months<216);
 const partner=getPartner(s),friends=s.npcs.filter(p=>p.alive&&['朋友','同事'].includes(p.relation)),closeFriends=friends.filter(p=>p.close>=70);
 const fscore=average(living.map(p=>p.close));const sameCity=partner&&partner.city===s.city;
 const mood=l.mood>=76?'愉快而充實':l.mood>=57?(s.stats.stress>50?'期待但疲倦':'平靜、有盼望'):l.mood>=39?'焦慮、迷惘':'低落、孤單';
 const financial=s.wealth<0?'負債中':a<18?'個人零用資產':s.wealth>Math.max(1000,l.monthlyExpense*12)?'有一定儲備':l.monthlyIncome<l.monthlyExpense?'收支受壓':'收支尚可';
 const careerLabel=a<18?s.role:q?.school.enrolled?s.role+' · '+(q.school.subject||q.school.route):s.role==='退休'?'已退休':s.income>0?(l.rank>=3?'資深':l.rank>=1?'經驗累積中':'初階')+' · '+s.role:'待業／進修';
 return {mood,partner,goal:l.goal||goalFor(s),items:[
 {key:'家庭',icon:'家',score:fscore,value:parents.length?'照顧者 '+parents.length+' 人'+(kids.length?' · 子女 '+kids.length+' 人':''):(living.length?'在世親屬 '+living.length+' 人':'暫無在世直系親屬'),detail:living.length?(fscore>=75?'關係親近，彼此有支持。':fscore>=50?'仍保持聯繫。':'關係較疏離。')+(need.length?' '+need.length+' 位親人需要照顧。':''):'家庭連結正隨人生改變。'},
 {key:'愛情',icon:'♡',score:partner?partner.close:null,value:partner?(l.married?'已婚':'拍拖')+' · '+partner.name:s.strategy?.romance.crushId?'暗戀 · '+(npcById(s,s.strategy.romance.crushId)?.name||'心動對象'):a<13?'尚未進入戀愛階段':l.widowed?'曾失去伴侶':'單身',detail:partner?(partner.close>=80?'彼此親密、互相支持。':partner.close>=55?'關係尚穩，仍需溝通。':'相處出現摩擦。')+(!sameCity?' 目前異地生活。':'')+(s.strategy?' 信任 '+Math.round(s.strategy.romance.trust)+'。':''):a<18?'專注成長、友誼及理解感受。':'目前沒有伴侶，仍可以擁有自己的生活。'},
 {key:'事業',icon:'工',score:a<6?s.education:a<18?q?.school.grade??s.education:q?.school.enrolled?q.school.grade:s.role==='退休'?null:l.jobSatisfaction,value:careerLabel,detail:a<6?'透過遊戲與照顧學習':a<18?'校內成績 '+Math.round(q?.school.grade??s.education)+' · '+(q?.school.club||'未加入學會'):q?.school.enrolled?'成績 '+Math.round(q.school.grade)+' · '+q.school.studyMonths+' 個月 · 實習 '+q.school.internships+' 次':s.income>0?'月入 '+fmt(l.monthlyIncome||s.income)+' CR'+(s.role==='退休'?'（退休收入）':' · 工作滿意度 '+Math.round(l.jobSatisfaction)): '正探索下一步的職業或學習方向。'},
 {key:'財富',icon:'▤',score:a<18?null:clamp(50+(s.wealth/Math.max(1,l.monthlyExpense||250))*2+(l.monthlyIncome>=l.monthlyExpense?10:-15)),value:fmt(s.wealth)+' CR · '+financial,detail:a<18?'家庭月入 '+fmt(q?.household.income||0)+' · 家庭資產 '+fmt(q?.household.assets||0)+' CR':'月收入 '+fmt(l.monthlyIncome)+' · 支出 '+fmt(l.monthlyExpense)+' CR'+(s.wealth<0?' · 負債 '+fmt(-s.wealth)+' CR':'')},
 {key:'健康',icon:'＋',score:s.stats.health,value:Math.round(s.stats.health)+' · '+(s.stats.health>=75?'良好':s.stats.health>=50?'需留意':'較脆弱'),detail:s.stats.stress>65?'長期壓力影響生活節奏。':a>=65?'年歲增長，身體變化更明顯。':'維持日常生活及休息。'},
 {key:'情緒',icon:'☺',score:l.mood,value:Math.round(l.mood)+' · '+mood,detail:'幸福 '+Math.round(s.stats.happy)+' · 壓力 '+Math.round(s.stats.stress)+' · 孤獨感 '+Math.round(l.loneliness)},
 {key:'社交',icon:'人',score:average(friends.map(p=>p.close)),value:friends.length+' 位朋友／同事 · '+closeFriends.length+' 位親近',detail:'聲望 '+Math.round(s.stats.reputation)+' · '+(friends.length?'人際網絡正在變化。':'社交圈仍在建立。')},
 {key:'目標',icon:'◎',score:null,value:l.goal||goalFor(s),detail:'目標會隨人生經歷、價值觀與需要改變。'}
 ]};
}
function updateLife(s){
 const l=s.life,partner=getPartner(s),a=age(s),contacts=s.npcs.filter(p=>p.alive&&p.close>=65),near=contacts.filter(p=>p.city===s.city).length;
 l.loneliness=clamp(l.loneliness+(near===0?2:near<2?.3:-.75)+(partner&&partner.close<45?.7:0));
 let target=clamp(s.stats.happy-(s.stats.stress-20)*.38-l.loneliness*.18+(partner&&partner.close>75?4:0));
 l.mood=clamp(l.mood*.73+target*.27);
 if(a>=18&&s.income>0&&s.role!=='退休'&&!s.story?.school.enrolled){
  l.jobSatisfaction=clamp(l.jobSatisfaction+(s.stats.stress>65?-.7:s.world.economy<35?-.4:.22)+(s.career>70?.15:0));
  if(s.month-l.lastJobChange>18&&s.career>=20+l.rank*16&&l.rank<5&&chance(s,clamp(.045+(s.strategy?.work.performance||50)*.00065+(s.strategy?.work.boss||50)*.00035-(s.strategy?.work.review?.month!==undefined?.03:0),.015,.16))){
    l.rank++;s.income=Math.round(s.income*1.12);s.stats.stress=clamp(s.stats.stress+3);l.jobSatisfaction=clamp(l.jobSatisfaction+7);
    log(s,'個人','你獲得職位晉升',s.role+' · 職級 '+(l.rank+1)+'。',true);journal(s,'職位晉升','薪酬及職責有所增加。','里程碑');
  }
 }
 if(partner){
  let change=partner.city!==s.city?-.6:s.stats.stress>70?-.58:s.stats.empathy>65?.35:.12;
  if(chance(s,.14))change+=rnd(s,-3,3);partner.close=clamp(partner.close+change+(s.strategy?.romance.trust<35?-.3:0));
  if(partner.close<42)s.stats.happy=clamp(s.stats.happy-.4);
 }else if(l.married){l.married=false;l.widowed=true;}
 const goal=goalFor(s);
 if(!l.goal||s.month-l.goalSince>=12&&goal!==l.goal){l.goal=goal;l.goalSince=s.month;}
}
function thought(s,event){
 const a=age(s),l=s.life,partner=getPartner(s);
 if(a<4)return '（照顧者記錄）'+(s.story?.household.security<40?'最近家中預算與照顧時間都很緊張。':'我們希望孩子在穩定的環境中成長。')+' 我們想為孩子作出合適的安排。';
 if(a<13)return '我還在慢慢長大，希望能玩自己喜歡的東西、和重要的人相處。';
 if(event?.group==='教育'&&a<18)return '成績不是我人生的全部，但我也在擔心未來和家人的期望。';
 if(event?.group==='心理')return '一直以來的生活角色正在改變。我想重新認識自己。';
 if(event?.group==='財富')return '我擔心資源是否足夠，也希望在未來保留選擇的空間。';
 if(event?.group==='遷徙')return partner?'我想把握新機會，但也不想讓'+partner.name+'承擔我沒有考慮到的代價。':'我對陌生地方感到期待，也擔心失去現在的連結。';
 if(event?.group==='教育')return '我想把握能夠學習的機會，但也想保留自己喜歡的生活。';
 if(event?.group==='職業')return s.income>0?'我珍惜已經累積的經驗，但也想知道另一條路會不會更適合我。':'我希望找到能維持生活、也讓自己成長的方向。';
 if(event?.group==='家庭'||event?.group==='關係')return '我希望照顧自己的需要，也不想忽略真正重要的人。這不是容易的決定。';
 if(event?.group==='世界')return '環境已經不同了。我需要在安全感與適應變化之間找到方向。';
 if(s.stats.stress>60)return '最近有點疲倦。我不想只是為了完成責任，而忘記自己真正需要甚麼。';
 if(s.traits.includes('冒險'))return '我對新的可能性感到好奇，但不能忽視它的代價。';
 return '我想順著自己的價值觀作決定，同時保留未來的可能。';
}
const firstPerson=t=>String(t||'').replaceAll('你們','我們').replaceAll('你的','我的').replaceAll('你','我');
function writeDiary(s,reason='routine',event=null,option=null,extra=''){
 const l=s.life;if(!l)return;
 const a=age(s),v=lifeStatus(s),recent=s.news.find(n=>n.kind==='身邊'&&n.date>=date(s,-6)),memory=s.journal.find(j=>j.age<=a-3&&['關係','決策','里程碑'].includes(j.type));
 let title='',body='',kind=a<4?'照顧者記錄':'主人翁日記';
 if(reason==='birth'){title='生命的開始';body='今天迎來了'+s.name+'。孩子出生在'+s.birthCity+'，我們期待給這個新生命一個安穩的家。';}
 else if(reason==='migration'){title='重新整理生活';body=a<4?'孩子正在逐漸成長，我們按照生活需要調整照顧。':'我想重新整理自己一路走來的經歷。此刻，我在'+s.city+'，接下來仍有未知的日子。';}
 else if(reason==='ending'){kind='人生回顧';title='最後的記錄';body='人生走到了終點。這段旅程留下了'+s.npcs.length+'段人物連結，以及許多無法重來的選擇。';}
 else if(reason==='choice'&&event&&option){
  title=event.title;body=a<4?'我們選擇了「'+option.label+'」，希望孩子能在合適的環境中成長。':a<8?'今天遇到一件新事情。我選了「'+option.label+'」。'+(s.stats.happy>65?'我很期待接下來的日子。':'我還需要一點時間適應。')+(option.interest?' 我好像更喜歡'+option.interest+'了。':''):'我作出了決定：'+option.label+'。'+firstPerson(option.outcome)+(extra?' '+firstPerson(extra):'')+' '+thought(s,event);
 }
 else if(reason==='pending'&&event){title=event.title+'｜未決';body=thought(s,event);}
 else if(a<4){title=pick(s,['成長的日常','照顧的節奏','家中的新生命']);body=pick(s,['孩子對身邊的聲音愈來愈有反應。','最近慢慢形成新的生活習慣。','我們留意孩子的成長與需要。'])+(recent?' 最近家中也有消息：'+recent.title+'。':' 我們希望孩子能健康成長。');}
 else if(a<8){title=pick(s,['今天的小事','我想去看看','又長大了一點']);body=pick(s,['我喜歡和熟悉的人一起玩。','我今天又學到新東西。','外面的世界有很多我還不懂的事情。'])+(s.stats.happy>=65?' 我覺得開心。':' 我有一點不安，希望有人陪著我。');}
 else{
  const topics=[];
  const partner=v.partner;
  topics.push({title:'此刻的生活',body:'最近我的情緒是'+v.mood+'。'+(s.stats.stress>55?'我想慢下來，弄清楚自己為甚麼感到壓力。':'我希望記住這些平凡而真實的日子。')});
  topics.push({title:'下一步的方向',body:'我現在最想做的是'+v.goal+'。'+(s.traits.includes('謹慎')?'我需要給自己足夠時間準備。':'我不想把所有可能性都排除在外。')});
  if(a<18)topics.push({title:'我的成長',body:'我正在學習和探索自己的興趣，'+s.talents[0]+'似乎可以成為我的方向。'+(s.education>40?'我開始思考未來想走哪條路。':'還有很多事需要理解。')});
  if(a>=18&&!s.story?.school.enrolled)topics.push({title:'工作與生活',body:s.income>0?'今天又想到自己作為'+s.role+'的生活。'+(l.jobSatisfaction>70?'工作有值得努力的地方。':'我在思考這份工作是否仍適合我。')+(s.stats.stress>50?'也許我需要留一些時間給自己。':'我希望保留工作之外的生活。'):'我仍在探索工作或學習的方向。'+(s.wealth<0?'經濟壓力令我有點焦慮。':'我希望找到值得投入的事。')});
  if(partner)topics.push({title:'關於我們',body:'我和'+partner.name+(partner.city!==s.city?'現在並不在同一個地方。':'最近仍在共享生活。')+(partner.close>=75?'有些事情不需要說太多，也能理解彼此。':'我們需要更多時間聆聽彼此的需要。')+' 我想珍惜這段關係，也尊重彼此的選擇。'});
  if(recent)topics.push({title:'身邊的人',body:'最近收到一個消息：'+recent.title+'。'+(recent.title.includes('離世')?'這讓我想起與對方相處的日子，原來有些告別並不容易。':'每個人都有自己的生活，我也想知道這些變化會帶來甚麼。')});
  if(memory&&a>=15)topics.push({title:'想起以前',body:'我忽然想起'+memory.date+'的「'+memory.title+'」。'+pick(s,['那些經歷改變了我看事情的方式。','現在回望，當時的我並不知道後來會怎樣。','我或許不會作出完全相同的決定，但那是我走過的路。'])});
  if(s.wealth<0||a>=18)topics.push({title:'生活的重量',body:'我的資產目前是'+fmt(s.wealth)+' CR。'+(s.wealth<0?'我不想逃避眼前的壓力，希望一步一步改善。':'我希望讓金錢服務於我的生活，而不是定義我自己。')});
  if(s.news.some(n=>n.important&&n.kind==='重大'&&n.date>=date(s,-12)))topics.push({title:'時代的變化',body:'世界正處於「'+s.world.label+'」。我在'+s.city+'感受到生活環境正在改變。我希望自己可以逐步適應。'});
  if(s.story){const q=s.story,k=q.school,h=q.household,likes=Object.entries(q.interests).sort((a,b)=>b[1]-a[1]).map(([x])=>x);
    if(a<13)topics.push({title:'今天喜歡的事物',body:'我最近最期待'+(likes[0]||'和朋友玩耍')+'。'+(q.personality.social>60?'我喜歡和大家一起玩。':'有時我也喜歡按自己的方式玩。')+' 家中常有'+h.food+'，每個家庭原來都有不同的生活習慣。'});
    if(a>=13&&a<18)topics.push({title:'學校的日子',body:'這次成績大概是'+Math.round(k.grade)+'分。'+(k.club?'我參加了'+k.club+'，也慢慢認識不同的同學。':'我還在找合適的社團、朋友與興趣。')+(h.expectation>70?' 有時我怕令家人失望。':' 我想逐漸找到適合我的前途。')});
    if(k.enrolled)topics.push({title:'校園與未來',body:'我在學習'+(k.subject||k.route)+'，已讀了'+k.studyMonths+'個月。'+(k.partTime?'兼職讓我理解金錢與時間的取捨。':'我想從課堂、實習與朋友的經歷理解自己。')});
    if(a>=40&&a<65)topics.push({title:'人生的中段',body:'這些年我的生活已改變很多。'+(q.family.movedChildren?'子女已開始獨立生活，家中也安靜了些。':'我想在家庭、工作與自己的需要之間重新找平衡。')});
    if(a>=65)topics.push({title:'晚年日常',body:'我在思考退休後的身份與生活，現有資產為'+fmt(s.wealth)+' CR。'+(q.family.carePlan?'目前的照顧安排是'+q.family.carePlan+'。':'我希望維持自己的興趣和關係。')});
    if(q.incident?.direct)topics.push({title:'世界改變之後',body:'自從'+q.incident.name+'，生活似乎不再一樣。'+(q.crisisAdaptation?'我的適應方向是'+q.crisisAdaptation+'。':'我仍然在找適合的生活安排。')+' 我希望重要的人都平安。'});
  }
  let pool=topics.filter(t=>!s.diary.slice(0,4).some(d=>d.title===t.title&&d.body===t.body));
  let d=pick(s,pool.length?pool:topics);title=d.title;body=d.body;
 }
 if(s.diary[0]?.date===date(s)&&s.diary[0]?.title===title&&s.diary[0]?.body===body)return;
 s.diary.unshift({date:date(s),age:a,title,body,kind,mood:v.mood,reason});if(s.diary.length>520)s.diary.pop();
 l.lastDiary=s.month;l.nextDiary=s.month+rnd(s,a<6?4:2,a<6?8:6);
}
function autoOption(s,event){
 let l=s.life,opts=event.options;const score=o=>{let n=0;for(let [k,v] of Object.entries(o.effect||{})){
 const w=k==='health'?(100-s.stats.health)/22:k==='stress'?-1.35:k==='wealth'?(s.wealth<500?.018:.0025):k==='happy'?1.25:k==='relation'?1.4:k==='education'?(age(s)<22?1.4:.6):k==='career'?1.1:.8;n+=v*w;}
 if(o.tag&&s.flags[o.tag])n+=Math.min(5,s.flags[o.tag]*.35);
 if(s.traits.includes('重視家庭')&&['家庭','愛情'].includes(o.tag))n+=7;
 if(s.traits.includes('冒險')&&['探索','遷居','創作'].includes(o.tag))n+=6;
 if(s.traits.includes('謹慎')&&['安穩','節制','健康'].includes(o.tag))n+=6;
 if(s.traits.includes('熱衷學習')&&['學習','研究'].includes(o.tag))n+=6;
 if(s.traits.includes('富想像力')&&['創作','探索'].includes(o.tag))n+=6;
 return n+storyScore(s,o)+(random(s)-.5)*5;};let best=0,high=-Infinity;opts.forEach((o,i)=>{const n=score(o);if(n>high){high=n;best=i;}});return best;
}
function stat(s,e){
 for(let k in e){let v=e[k];if(k in s.stats)s.stats[k]=clamp(s.stats[k]+v); else if(k==='wealth')s.wealth=clamp(s.wealth+v,-500000,100000000);else if(k==='education')s.education=clamp(s.education+v,0,100);else if(k==='career')s.career=clamp(s.career+v,0,100);else if(k==='income')s.income=Math.max(0,s.income+v);else if(k==='relation'){let person=s.npcs.find(x=>x.id===s.pending?.npcId)||s.npcs.filter(x=>x.alive).sort((a,b)=>b.close-a.close)[0];if(person&&person.alive)person.close=clamp(person.close+v);}}
}
const opt=(label,effect,outcome,tag='',future=null)=>({label,effect,outcome,tag,future});
const ev=(id,group,title,body,options,condition=()=>true)=>({id,group,title,body,options,condition});
/* Event templates: each linked to state and life stage, with independent alternatives and delayed consequences. */
const T=[
ev('care-routine','幼年','第一個生活節奏','照顧者正在調整你的作息。這次決定由家人替你作出。',[opt('以穩定規律的安排成長',{health:4,stress:-3,happy:2},'規律的照顧令你逐漸建立安全感。','安穩'),opt('多接觸新的聲音與環境',{intellect:4,skill:3,stress:2},'你對陌生事物逐漸產生好奇。','探索')]),
ev('care-room','幼年','成長空間','家人討論如何安排有限的家庭空間。',[opt('把空間留給遊戲和活動',{health:4,happy:4,wealth:-50},'活動空間成為探索世界的起點。'),opt('創造安靜的閱讀和互動角落',{intellect:5,empathy:2},'你逐漸接觸語言與想像。')]),
ev('care-tech','幼年','陪伴方式','家人考慮使用智能輔助工具，減輕照顧壓力。',[opt('以真人陪伴為主',{empathy:5,relation:4},'與家人的交流逐漸增加。'),opt('結合輔助科技與真人照顧',{intellect:4,wealth:-120,stress:-2},'家人嘗試利用工具改善生活節奏。')],s=>s.world.tech>48),
ev('care-child','幼年','社區活動','附近有小童活動，家人需要決定是否參與。',[opt('定期參與社區活動',{empathy:4,happy:4,relation:2},'你開始熟悉不同面孔。','社群'),opt('先以家庭活動為主',{health:3,will:3},'生活範圍暫時集中在熟悉的人身上。','家庭')]),
ev('care-play','幼年','你的第一個興趣','照顧者發現你對某些事物表現出特別的注意力。',[opt('投入多元遊戲與創作',{skill:5,happy:3},'你開始嘗試不同方式表達自己。','創作'),opt('反覆練習最喜歡的活動',{will:4,intellect:3},'你逐漸發展出專注的習慣。','專注')]),
ev('care-home','幼年','新的照顧安排','家庭需要在工作與照顧之間重新分配時間。',[opt('安排更多家人共同照顧',{relation:5,empathy:3,wealth:-60},'家庭一起承擔照顧責任。'),opt('尋找可信的外部照顧資源',{happy:3,intellect:3,wealth:-130},'你開始接觸更廣的生活圈。')]),
ev('school-method','童年','學習方式','學校提供不同的學習安排，你對哪一種更有興趣？',[opt('選擇實作與探索課程',{skill:5,intellect:2},'你在反覆試驗中累積經驗。','實作'),opt('選擇深入閱讀與研究',{intellect:6,will:2},'你開始習慣自己尋找答案。','研究')]),
ev('school-friend','童年','一次新的友誼','一位同學邀請你參加課後活動，但你原本已有自己的計劃。',[opt('接受邀請，嘗試團體活動',{empathy:4,happy:4,relation:4},'你和同學逐漸建立信任。','社群'),opt('維持原本的興趣計劃',{skill:5,will:3},'你保留自己的時間與節奏。','獨立')]),
ev('school-show','童年','第一次公開表現','老師邀請你參加校內分享，但你還未完全準備好。',[opt('參加分享，接受挑戰',{will:5,reputation:3,stress:3},'你完成了第一次公開表達。','表達'),opt('先觀察與準備，下次再參加',{intellect:3,stress:-3},'你選擇在更有把握時參與。')]),
ev('school-project','童年','合作研究','小組需要選擇不同的研究方式。',[opt('主動協調組員',{empathy:5,reputation:2},'你學會聆聽不同意見。','合作'),opt('專注完成技術部分',{skill:5,intellect:3},'你逐步熟悉自己的工作方式。','實作')]),
ev('school-money','童年','第一筆零用錢','你收到一筆小小的零用錢，可以按自己的方式使用。',[opt('儲起來等待更大的目標',{wealth:80,will:3},'你建立了一點儲蓄習慣。','節制'),opt('用來買材料和朋友分享',{wealth:-35,happy:5,empathy:3},'你把資源變成一段愉快經歷。','社群')]),
ev('school-mentor','童年','一位老師的邀請','有老師看見你的潛力，願意提供額外練習。',[opt('接受指導',{intellect:4,skill:5,stress:2},'你與老師建立了學習關係。','學習',{delay:30,kind:'身邊',title:'昔日老師再度聯絡你',body:'以往的學習關係帶來新的指導機會。',effect:{skill:6,education:5}}),opt('把時間留給其他興趣',{happy:4,will:3},'你保留更多時間探索自己的喜好。')]),
ev('school-move','童年','轉換班級','學校組織調整，你可以進入新班級或繼續原來的安排。',[opt('接受新環境',{will:5,empathy:3,stress:3},'你開始重新認識同學。','適應'),opt('留在熟悉的安排',{happy:4,relation:3},'原有關係得到延續。')]),
ev('teen-study','青年','未來的學習方向','你有機會選擇專注學術或實務技能，兩者都需要投入。',[opt('深化理論及學術訓練',{education:11,intellect:5,stress:3},'你向更深入的知識領域前進。','研究'),opt('投入實務及職業技能訓練',{skill:8,will:4,education:4},'你逐漸累積具體的實務能力。','實作')]),
ev('teen-group','青年','社群邀請','一個由年輕人組成的團體邀請你參與公共活動。',[opt('投入團體計劃',{empathy:6,reputation:4,stress:2},'你接觸到不同背景的人。','社群'),opt('先完成個人的學習目標',{education:6,will:3,stress:-1},'你的時間集中在自己的計劃。','學習')]),
ev('teen-tech','青年','新的學習技術','教育機構開始採用新的數碼學習工具。',[opt('探索新工具與自主學習',{intellect:5,skill:6},'你熟悉了新的學習方式。','科技'),opt('保留面對面合作及筆記習慣',{empathy:5,will:3},'你更重視交流與理解。','合作')],s=>s.world.tech>43),
ev('teen-art','青年','創作的邀請','有人希望你參與一項創作作品，但它會佔用部分休息時間。',[opt('完成作品並公開分享',{skill:7,reputation:4,stress:4},'作品成為你成長的一個里程碑。','創作'),opt('把興趣保留為私人空間',{happy:5,stress:-4},'創作仍然是你自己的休息方式。')]),
ev('teen-work','青年','第一次兼職','你找到一份短期兼職，可以學習工作，但時間有限。',[opt('接受有限時數的兼職',{wealth:360,skill:5,stress:4},'你初次理解工作與收入的關係。','工作'),opt('優先學業與休息',{education:7,health:3,stress:-2},'你保留時間照顧學習和生活。','學習')]),
ev('teen-path','青年','家庭的期望','家人對你的未來有自己的想法，而你也開始形成個人目標。',[opt('說明自己的想法，尋求共識',{will:5,empathy:4,relation:3},'你嘗試和家人建立新的理解。','獨立'),opt('暫時接受家人的建議',{education:4,relation:5,happy:-2},'你選擇先穩定方向，再觀察自己的需要。','家庭')]),
ev('teen-volunteer','青年','一個社區計劃','社區邀請年輕人協助改善公共空間。',[opt('參加志願團隊',{empathy:6,reputation:4,happy:2},'你看見自己的行動如何影響別人。','社群'),opt('以個人小專案參與',{skill:5,will:4},'你用自己的方式貢獻。','實作')]),
ev('adult-edu','成年','繼續進修','一個培訓計劃可以提升你的未來工作選擇，但需要投入資源。',[opt('報讀進修課程',{education:12,wealth:-650,stress:5,intellect:4},'你開始一段新的學習歷程。','學習',{delay:24,kind:'本地',title:'進修成果開始顯現',body:'新累積的能力拓展了工作選擇。',effect:{career:9,skill:5}}),opt('先累積工作經驗',{career:6,skill:5,wealth:200},'你選擇以實務經驗建立基礎。','工作')]),
ev('adult-collab','成年','新的合作關係','有人邀請你參與一個需要不同專長的小型計劃。',[opt('成為合作夥伴',{career:5,empathy:4,stress:3,wealth:-180},'你進入新的合作網絡。','合作',{delay:18,kind:'身邊',title:'合作計劃交付成果',body:'長期合作帶來新的聲望及機會。',effect:{reputation:6,career:4,wealth:500}}),opt('暫時保持現有工作的專注',{skill:4,stress:-3,wealth:180},'你先鞏固既有經驗。')]),
ev('adult-move','成年','新的居住機會','你有機會到另一個城市生活，但這會改變你與原本社群的距離。',[opt('考慮遷居並在新地區發展',{will:6,career:5,wealth:-550,happy:2,relation:-3},'你走進新的生活環境。','遷居'),opt('留在原有生活圈',{relation:5,happy:4,wealth:150},'你選擇繼續維繫熟悉的連結。','家庭')]),
ev('adult-project','成年','一項獨立計劃','你長期想完成一項自己的計劃，但需要從現有日程中騰出空間。',[opt('投入個人計劃',{skill:8,wealth:-220,stress:3,happy:5},'你開始把想法變成具體成果。','創作',{delay:36,kind:'身邊',title:'個人計劃逐漸成熟',body:'過往投入建立了可持續的能力。',effect:{skill:8,reputation:5}}),opt('先保持生活穩定',{wealth:300,health:3,stress:-3},'你維持穩定的生活安排。')]),
ev('adult-balance','成年','生活節奏','你察覺工作與休息開始失去平衡。',[opt('重新安排休息與界線',{health:7,stress:-8,happy:4,career:-2},'你開始留出固定休息時間。','健康'),opt('完成當前工作後再調整',{career:6,wealth:250,stress:5},'你完成了目前的工作目標。','工作')]),
ev('adult-pay','成年','工作條件的談判','你的工作表現受到注意，如今有機會重新討論職責與待遇。',[opt('提出薪酬及發展要求',{income:90,career:4,stress:4,reputation:2},'談判為你帶來較明確的工作條件。','工作'),opt('換取更靈活的工作安排',{happy:5,stress:-5,health:3},'你把彈性視為重要的生活資源。','安穩')],s=>s.income>0),
ev('adult-saving','成年','一筆可支配資源','生活中出現一筆可重新規劃的資源。',[opt('建立應急儲備',{wealth:380,will:3},'你增添了一些應對不確定性的空間。','節制'),opt('投入培訓、工具及生活改善',{wealth:-220,skill:6,happy:4},'資源被轉化為實際能力與體驗。','學習')]),
ev('adult-social','成年','鄰里的新計劃','鄰里希望建立共享服務及社區支援。',[opt('參與共同規劃',{empathy:6,reputation:5,happy:2},'你成為社區協作的一部分。','社群'),opt('以有限時間提供協助',{health:3,stress:-2,empathy:2},'你維持自己的節奏，同時保留連結。')]),
ev('adult-change','成年','工作方向的變化','所在行業正在改變，一項新的技能可能成為重要優勢。',[opt('嘗試轉入新的專業範疇',{skill:9,career:5,wealth:-350,stress:4},'你開始適應新的工作方向。','科技'),opt('深化現有經驗',{career:7,skill:3,wealth:180},'你延續自己的經驗積累。','工作')]),
ev('adult-care','成年','照顧責任','一位親近的人需要生活上的支持，你必須重新安排自己的時間。',[opt('親身投入更多照顧',{relation:10,empathy:5,stress:5,wealth:-160},'你與對方建立更深的互相理解。','家庭'),opt('共同尋找其他支援安排',{relation:5,wealth:-280,stress:-2},'你和家人協調了可以持續的照顧方式。','合作')]),
ev('adult-beliefs','成年','人生價值的轉變','你開始重新思考甚麼才算是值得追求的人生。',[opt('把更多時間放在有意義的活動',{happy:7,empathy:3,career:-2},'你重新定位自己的生活目標。','意義'),opt('設定新的事業與成長目標',{will:6,career:5,stress:3},'你建立了新的長期方向。','工作')]),
ev('mid-mentor','中年','傳授經驗','有年輕同事希望獲得你的指導，你可以決定投入多少時間。',[opt('成為長期導師',{empathy:6,reputation:6,stress:2},'你開始把經驗傳給下一代。','傳承'),opt('提供有限但具體的建議',{skill:3,happy:3,stress:-2},'你維持工作節奏並提供實際幫助。')]),
ev('mid-career','中年','事業的轉折','你的工作經驗已相當豐富，但你對下一階段仍有疑問。',[opt('承擔新的領導責任',{career:9,income:140,stress:6},'你承擔更多職責及決策。','工作'),opt('回到自己最擅長的實務工作',{skill:7,happy:5,stress:-4},'你重新專注於自己的專長。','實作')]),
ev('mid-health','中年','身體發出的訊號','你注意到自己需要更規律的休息與生活安排。',[opt('重新調整生活節奏',{health:9,stress:-7,wealth:-120},'你優先考慮長期生活品質。','健康'),opt('減少非必要責任，維持工作',{health:5,career:3,stress:-4},'你嘗試建立新的平衡。','安穩')]),
ev('mid-family','中年','家庭的新階段','身邊人的生活開始改變，你與家庭的關係也需要重新調整。',[opt('主動安排相聚及交流',{relation:8,empathy:4,happy:4},'互相理解成為新的家庭基礎。','家庭'),opt('尊重彼此的獨立生活',{will:4,stress:-2,happy:3},'你在關係中保留彼此空間。','獨立')]),
ev('mid-community','中年','社區的責任','社區組織希望你協助一項長期改善計劃。',[opt('參與協調與規劃',{reputation:8,empathy:5,stress:4},'你將人生經驗投入社區。','社群'),opt('成為支持者但不承擔管理',{wealth:-140,happy:4,stress:-2},'你按自己的能力支持計劃。')]),
ev('mid-study','中年','再次成為學生','你發現一個從未接觸的知識領域。',[opt('正式開始學習',{intellect:6,education:6,wealth:-300,happy:5},'你證明學習並不受年齡限制。','學習'),opt('以日常興趣慢慢探索',{skill:4,happy:5,stress:-2},'你找到低壓力的探索方式。')]),
ev('old-retire','晚年','生活的新篇章','你開始考慮如何安排工作以外的時間。',[opt('逐步退休，享受生活',{health:5,happy:8,stress:-6,career:-2},'你把更多時間放回生活本身。','退休'),opt('保留部分有意義的工作',{reputation:4,skill:3,happy:3,stress:2},'你維持與工作的連結。','工作')],s=>s.role!=='退休'&&s.income>0&&s.month-s.life.lastRetire>=60),
ev('old-memory','晚年','寫下這一生','有人邀請你記錄曾經歷的時代及家庭故事。',[opt('整理回憶並分享',{reputation:5,empathy:5,happy:4},'你的經驗成為後輩理解時代的一部分。','傳承'),opt('保留私人日記給自己',{happy:5,stress:-3},'你選擇用自己的方式回顧生活。','內省')]),
ev('old-social','晚年','新的日常','一個社區活動讓你有機會認識新朋友。',[opt('定期參與活動',{empathy:4,happy:7,health:3},'新的關係讓日常變得豐富。','社群'),opt('維持安靜而規律的生活',{health:5,stress:-4,happy:3},'你保有舒適的個人節奏。','安穩')]),
ev('old-home','晚年','居住安排','你需要考慮未來生活是否需要更方便的支援。',[opt('與家人或社區商量支援安排',{relation:6,health:5,wealth:-350},'你建立了更可靠的生活支持。','家庭'),opt('調整現居空間維持自主',{will:5,health:4,wealth:-420},'你改善了熟悉的生活環境。','獨立')]),
ev('old-give','晚年','留下甚麼','你開始思考多年累積的資源、經驗與故事。',[opt('與下一代分享資源與知識',{wealth:-400,empathy:6,reputation:6,relation:5},'你把部分資源轉化為持續的連結。','傳承'),opt('保留資源維持自己的生活',{wealth:150,health:4,stress:-3},'你優先保障自己的生活需要。','安穩')]),
ev('old-interest','晚年','新的興趣','一項你從前沒有時間發展的興趣再次出現。',[opt('投入嘗試，學習新的技巧',{skill:6,happy:7,wealth:-90},'你在晚年找到新的樂趣。','創作'),opt('與朋友共同體驗',{empathy:5,happy:5,relation:4},'這項活動成為相聚的理由。','社群')]),
ev('global-climate','世界','氣候與生活方式','所在城市正在調整環境政策，生活成本與資源使用出現改變。',[opt('參與社區節能與互助',{empathy:4,reputation:4,wealth:-90},'你加入地區協作。','社群'),opt('優先調整個人生活安排',{health:4,will:3,wealth:30},'你逐步適應環境變化。','適應')],s=>age(s)>=12&&s.world.climate<48),
ev('global-economy','世界','緊縮年代','地區經濟轉弱，資源與工作機會的競爭增加。',[opt('降低開支，建立緩衝',{wealth:330,will:3,happy:-2},'你為不確定性預留空間。','節制'),opt('投入技能與互助網絡',{skill:6,empathy:4,wealth:-200},'你擴大未來可依靠的選擇。','學習')],s=>age(s)>=16&&s.world.economy<48),
ev('global-tech','世界','新技術改變日常','新的自動化服務逐漸普及，也引起私隱及使用習慣的討論。',[opt('主動研究並適度採用',{skill:7,intellect:4,wealth:-120},'你學習新技術的優勢與限制。','科技'),opt('延續自己信任的方式',{will:4,stress:-3,empathy:3},'你保留自己熟悉的生活節奏。','獨立')],s=>age(s)>=10&&s.world.tech>55),
ev('global-stability','世界','地區服務調整','公共服務因社會變動而重新安排。',[opt('建立鄰里互助網絡',{empathy:6,reputation:4,relation:3},'你與周圍的人共同應付變化。','社群'),opt('重新安排家庭資源',{wealth:180,will:4,stress:-1},'你為家庭建立新的生活計劃。','家庭')],s=>age(s)>=14&&s.world.stability<50),
ev('global-opportunity','世界','公共計劃開放','公共設施改善計劃正招募不同背景的參與者。',[opt('加入計劃，投入時間',{skill:5,reputation:6,stress:3},'你累積跨領域的合作經驗。','合作'),opt('利用改善後的服務發展個人目標',{health:3,education:4,happy:3},'你運用新機會完善自己的生活。')],s=>age(s)>=12&&s.world.economy>60),
ev('personal-focus','通用','一段新的日常','最近你發現生活中多出一點可自由安排的時間。',[opt('培養一直想學的能力',{skill:5,intellect:3,stress:2},'一點點投入逐漸帶來熟練。','學習'),opt('與重要的人建立更多連結',{empathy:4,happy:4,relation:3},'你把時間化為共同經歷。','社群')],s=>age(s)>=6),
ev('personal-rest','通用','需要喘息的時候','最近的生活累積了壓力，你有機會重新安排日常。',[opt('保留休息時間',{health:6,stress:-7,happy:3},'你讓自己慢慢恢復。','健康'),opt('處理最迫切的事情，再安排休息',{will:4,stress:-3,skill:2},'你以務實方式理順生活。')],s=>s.stats.stress>32),
ev('personal-hobby','通用','偶然發現的興趣','你發現一項可能適合你天賦的活動，還不知道會走多遠。',[opt('開始有規律地練習',{skill:7,happy:4,wealth:-60},'你正在發掘自己的潛能。','創作'),opt('先多嘗試其他活動',{intellect:4,will:3,happy:3},'你讓選擇保持開放。','探索')],s=>age(s)>=4)
];
const activityGroups={
 幼年:[['聲音與節奏','聆聽及互動','自由探索玩具','intellect','skill'],['熟悉的面孔','多與家人互動','接觸新的照顧者','empathy','will'],['家庭作息變動','保持固定作息','逐步適應新安排','health','will'],['首次外出','探索附近公園','參加小型家庭聚會','health','empathy'],['語言的開始','多閱讀故事','多與不同的人交流','intellect','empathy']],
 童年:[['校園展覽','創作個人作品','參與團隊佈置','skill','empathy'],['科學小挑戰','設計自己的實驗','和同學共同研究','intellect','empathy'],['校內運動活動','挑戰個人紀錄','參與團隊項目','will','empathy'],['課餘閱讀','探索新的主題','深入喜歡的書籍','intellect','skill'],['假期安排','與家人規劃小旅行','參與社區日營','happy','empathy'],['校園小衝突','與同學坦誠溝通','先尋求老師協助','empathy','will']],
 青年:[['公開發表','準備獨立發表','與同學合作發表','will','empathy'],['學術挑戰','挑戰更高難度課題','專注實用作品','intellect','skill'],['身份探索','嘗試新的社群','保留獨處與反思時間','empathy','will'],['暑期實習','加入公共服務計劃','嘗試商業或設計實習','empathy','career'],['技藝競賽','參與正式競賽','專注個人技藝增長','reputation','skill'],['資訊世界','研究不同觀點','撰寫自己的觀察紀錄','intellect','will']],
 成年:[['團隊分歧','主動促成共識','專注自身職責並清楚溝通','empathy','will'],['行業分享會','上台分享經驗','在場聆聽及交流','reputation','skill'],['居住空間','改善生活環境','優先安排應急資源','happy','wealth'],['長期休假','探索陌生地方','留在社區陪伴家人','will','relation'],['社區新服務','加入測試及提出意見','專注個人安排','empathy','skill'],['新的公共工具','學習使用新工具','保持現有工作方式','skill','career'],['跨行業交流','嘗試跨領域專案','持續深耕現有領域','skill','career'],['收入波動','重新規劃開支','尋求技能轉換機會','wealth','education'],['工作空間變動','嘗試新的工作環境','爭取維持熟悉安排','will','happy']],
 中年:[['時間的取捨','投入家庭與照顧','建立個人創作時間','relation','skill'],['新的專業認證','嘗試取得資格','分享現有經驗','education','reputation'],['重新思考居住地','探索其他生活方式','改善當前生活空間','will','health'],['人生轉向','投入一直想做的事','延續已有成果','happy','career'],['社區傳承','協助年輕參與者','整理自己的經驗','empathy','intellect'],['一場久別重逢','主動維繫昔日朋友','珍惜當下已有關係','relation','happy']],
 晚年:[['日常的變化','建立新的社區聯繫','享受自己熟悉的日常','empathy','health'],['家庭記憶','和後輩分享故事','為自己整理舊物與日記','relation','happy'],['知識的傳承','指導感興趣的年輕人','繼續探索新的知識','reputation','intellect'],['新的生活計劃','參與輕鬆的興趣活動','調整環境及作息','happy','health'],['心願清單','完成一項長期心願','把時間留給重要的人','will','relation'],['生活支援','了解公共資源及支援','與熟悉的人協商安排','health','relation']]
};
for(const [group,items] of Object.entries(activityGroups))for(const [title,x,y,kx,ky] of items)T.push(ev('activity-'+title,group,title,'你的'+(group==='幼年'?'照顧環境':group==='童年'?'學校生活':group==='青年'?'學習及社交生活':group==='晚年'?'日常安排':'生活與工作')+'出現一個新的機會。你需要在兩個方向中選擇一個。',[opt(x,{[kx]:kx==='wealth'?160:5,happy:2},'你選擇'+x+'，這段經歷積累了新的生活經驗。'),opt(y,{[ky]:ky==='wealth'?180:5,will:2},'你選擇'+y+'，並逐步建立適合自己的節奏。')]));
const worldMetrics=[
 ['economy','全球經濟',['跨境服務需求','公共建設投資','民間消費','地區就業需求','物資交易量'],['回升','擴大','逐步改善'],['放緩','下降','受到壓力']],
 ['tech','科技',['智能輔助服務','新能源儲存','數碼教育工具','公共自動化','醫療輔助技術'],['逐步普及','取得新進展','擴大試行'],['推行延遲','面對監管調整','暫緩擴張']],
 ['climate','環境',['城市綠化成效','水資源供應','可持續能源覆蓋','地區氣候適應力','沿岸防護能力'],['逐漸改善','得到新投入','有望提升'],['受到壓力','需重新規劃','出現調整']],
 ['stability','社會',['地區公共服務','跨地域交流','社區互助網絡','公共交通支援','教育資源分配'],['逐步改善','擴大服務範圍','增加協作'],['面對服務調整','需重新分配資源','出現不確定性']]
];
function worldNews(s){
 let m=pick(s,worldMetrics), old=s.world[m[0]], delta=rnd(s,-5,5);
 if(old>85)delta-=2;if(old<15)delta+=2;
 s.world[m[0]]=clamp(old+delta);
 const topic=pick(s,m[2]), action=pick(s,delta>=0?m[3]:m[4]);
 const local=chance(s,.52), place=local?s.city:pick(s,locs)[0];
 const title=place+'：'+topic+action;
 let body='模擬世界'+m[1]+'指標'+(delta>=0?'上升':'下降')+'，'+(m[0]==='economy'?'就業及生活成本可能隨之改變。':m[0]==='tech'?'技能需求及服務方式逐步調整。':m[0]==='climate'?'資源及居住環境將受影響。':'居民與公共機構正在適應變化。');
 log(s,local?'本地':'全球',title,body);
 if(!s.story?.incident&&chance(s,.006+Math.max(0,45-s.world.stability)/5000)){
   let event=pick(s,CRISES.slice(0,9).filter(c=>!s.worldEvents.slice(-3).some(e=>e.name===c[0])));
   worldAdjust(s,event[2]);s.world.label=event[3];s.world.description=event[1];
   s.worldEvents.push({year:Number(date(s).slice(0,4)),name:event[0],detail:event[1]});
   log(s,'重大',event[0],event[1],true);journal(s,event[0],event[1],'世界');if(Object.values(event[2]).some(v=>v<=-12))s.life.majorShock={name:event[0],detail:event[1],date:date(s),month:s.month};
 }
}
function simulateNPC(s){
 for(const p of s.npcs){if(!p.alive)continue;p.months++;
  let a=Math.floor(p.months/12);
  if(a>=60&&chance(s,.09))p.health=clamp(p.health-rnd(s,1,3));
  if(a>=72&&chance(s,(a-70)*.00035+Math.max(0,45-p.health)*.00015)||p.health<=0){
   p.alive=false;log(s,'身邊',p.name+'（'+p.relation+'）離世','享年 '+a+' 歲。',true);journal(s,p.name+'離世','你記得與對方共同度過的日子。','關係');s.stats.happy=clamp(s.stats.happy-(p.close>72?9:4));continue;
  }
  if(a>=65&&p.job!=='退休'&&chance(s,.06)){p.job='退休';log(s,'身邊',p.name+'開始新的退休生活',p.relation+'，'+a+'歲。');p.last=s.month;}
  else if(a>=18&&a<65&&(p.job==='學生'||p.job==='幼年')){p.job=pick(s,JOBS);log(s,'身邊',p.name+'開始工作',p.job+'，'+a+'歲。');p.last=s.month;}
  else if(a>=6&&a<18&&p.job==='幼年'){p.job='學生';log(s,'身邊',p.name+'開始接受教育','進入新的學習階段。');p.last=s.month;}
 }
 const living=s.npcs.filter(p=>p.alive&&s.month-p.last>10);
 if(!living.length||!chance(s,.72))return;
 const p=pick(s,living),a=Math.floor(p.months/12);p.last=s.month;
 const kind=rnd(s,0,6);
 if(kind===0&&a>=18&&a<65&&p.employed!==false){p.job=pick(s,JOBS.filter(j=>j!==p.job));if(p.basePay)p.basePay=Math.round(p.basePay*(.90+random(s)*.27));log(s,'身邊',p.name+'轉換工作','目前職業：'+p.job+'。');}
 else if(kind===1&&a>=18&&!(age(s)<18&&/父母|照顧者/.test(p.relation))&&!(p.relation==='子女'&&!p.movedOut)&&chance(s,.45)){p.city=pick(s,locs)[0];p.close=clamp(p.close-3);log(s,'身邊',p.name+'搬到'+p.city,'你們的日常相處方式有所改變。');}
 else if(kind===2){p.health=clamp(p.health+rnd(s,-7,6));log(s,'身邊',p.name+'調整生活安排',p.health<55?'近期更重視健康與休息。':'正在建立更規律的生活節奏。');}
 else if(kind===3){p.close=clamp(p.close+rnd(s,1,4));log(s,'身邊',p.name+'與你保持聯繫','你們分享了彼此最近的生活經歷。');}
 else if(kind===4&&a<18){log(s,'身邊',p.name+'發掘新的興趣','正在嘗試學習'+pick(s,['音樂','寫作','設計','自然觀察','數碼創作','團隊活動'])+'。');}
 else if(kind===5&&a>=18&&a<65){log(s,'身邊',p.name+(s.world.economy>55?'獲得新的工作機會':'重新考慮工作安排'),p.job+'；市場環境也在改變。');}
 else {log(s,'身邊',p.name+'參與新的活動',pick(s,['社區協作','家庭聚會','公共學習計劃','休閒活動','個人興趣小組'])+'成為近期生活的一部分。');}
}
function addFriend(s,relation='朋友',a=age(s)){let p=npc(s,relation,Math.max(0,a+rnd(s,-2,3)),rnd(s,49,77));s.npcs.push(p);log(s,'身邊','認識了'+p.name,'新的'+relation+'加入你的生活。');journal(s,'結識'+p.name,p.relation,'關係');return p;}
function jobOptions(s){
 const available=s.world.tech>=80&&s.birthYear>2050?JOBS.concat(FUTURE_JOBS):JOBS,k=s.story.school,subject=k.subject||'',interests=Object.entries(s.story.interests).sort((a,b)=>b[1]-a[1]).map(([x])=>x).join('、');
 let pattern=/工程|自動化|維修|科技|資訊/.test(subject)?/維修|工程|資料|自動|技術|數碼/:/教育|社會|健康|照護|公共/.test(subject)?/教育|照護|醫療|社區|公共|研究/:/藝術|設計|文化|媒體/.test(subject+' '+interests)?/設計|創作|藝術|策展|敘事/:/商業|物流/.test(subject)?/商業|物流|小店|調度|顧問/:/環境|農業|食品|生態/.test(subject)?/生態|食品|水資源|農業|氣象|園藝/:null;
 const exact=PROGRAMMES.find(p=>p.name===subject)?.jobs||pattern,suited=exact?available.filter(j=>exact.test(j)):[],pool=suited.length&&chance(s,.75)?suited:available;const weightedJob=list=>{let r=random(s)*list.reduce((n,j)=>n+30+jobDemand(s,j),0);for(const j of list){r-=30+jobDemand(s,j);if(r<=0)return j;}return list.at(-1);};const a=weightedJob(pool),b=weightedJob(available.filter(j=>j!==a));
 const base=Math.round(150+s.stats.skill*5+s.education*2+s.world.economy*4+(k.graduated?100:0)+Math.min(180,k.internships*35+s.story.work.training*22));
 return [{...opt('接受 '+a+' 的工作',{income:0,career:7,will:3},'你開始從事'+a+'，以過往'+(k.qualification||'學習')+'與實務能力建立發展方向。','工作'),job:a,pay:Math.round(base*(.72+jobDemand(s,a)/175))},{...opt('嘗試 '+b+' 的工作',{income:0,career:4,skill:5,stress:3},'你投入'+b+'，開始學習不同環境的技能。','探索'),job:b,pay:Math.round(base*(.8+random(s)*.45)*(.72+jobDemand(s,b)/175))}];
}

/* V3 — developmental histories.  All personalities, household norms and future scenarios are fictional. */
const PERSONALITY=[['curiosity','好奇探索'],['discipline','自律'],['social','外向社交'],['care','同理關懷'],['independent','自主'],['resilience','韌性'],['caution','謹慎']];
const PARENT_STYLES=['溫暖而有界線','重視成績與紀律','鼓勵自主探索','寡言務實','工作繁忙但關心家人','重視家庭傳統','善於聆聽','容易焦慮'];
const HOUSING=[['核心市區小住宅',1.25],['交通便利的租住房屋',1.04],['郊區家庭住宅',.93],['多代同住住宅',.86],['偏遠小鎮／農村住宅',.73],['公共資助住宅',.75]];
const LOCAL_CULTURE=[
 ['農曆新年團聚','點心與湯麵','公園遊戲與棋類','家庭節慶聚餐'],['農曆新年團聚','飯糰與麵食','廟會／社區活動','家庭節慶聚餐'],
 ['新年參拜或家庭聚會','飯糰與味噌湯','摺紙與公園遊戲','學校社團活動'],['新年家庭聚會','飯糰與烏冬','手作與球類','社區夏祭'],
 ['節慶返鄉團聚','飯捲與湯飯','戶外球類','家庭節慶聚餐'],['多元節慶聚會','米飯、麵食與當地小吃','社區球場與桌遊','鄰里節慶'],
 ['多元宗教與家庭節慶','豆類、米飯與薄餅','板球與手作','家庭大聚會'],['地方節慶與互助活動','米飯與家常菜','風箏與庭院遊戲','鄰里聚會'],
 ['家庭紀念日聚會','米飯與家常湯','球類與唱歌','社區節慶'],['地方節慶與家庭聚會','米飯、湯麵與水果','水上或戶外遊戲','社區慶典'],
 ['戶外家庭聚會','三文治與家常菜','公園運動與手工','多元節慶'],['多元文化家庭聚會','湯、麵包與各式家常餐','戶外活動與桌遊','鄰里節慶'],
 ['社區多元節慶','麵包、米飯與家常餐','球類、圖書館與創作','跨文化家庭聚會'],['家庭紀念日與地方節慶','玉米餅與豆類','足球與手作','街坊聚會'],
 ['地方音樂與家庭節慶','米飯、豆類與水果','足球與音樂遊戲','鄰里慶典'],['多元節慶與家庭聚會','麵包、湯與家常餐','棋類與公園活動','社區聚會'],
 ['家庭節慶與文化活動','麵包、湯與蔬菜','閱讀與戶外遊戲','社區聚餐'],['季節節慶與家庭聚會','麵包、薯類與家常菜','桌遊與戶外活動','社區節慶'],
 ['家庭與宗教節慶','豆類、麵餅與米飯','戶外與家庭遊戲','鄰里聚餐'],['多元家庭與社區節慶','穀物、豆類與家常菜','跑步與故事遊戲','社區互助'],
 ['家庭與地方節慶','米飯、豆類與燉菜','足球與音樂','家庭聚餐'],['季節節慶與家庭聚會','麵包、魚類與家常菜','自然探索與桌遊','社區節慶'],
 ['多元文化與家庭聚會','家常飯菜與水果','戶外探索與手作','社區聚會'],['地方節慶與家庭團聚','麵包、湯與魚類','球類與音樂','社區聚餐']
];
const CULTURE_VALUES=['重視自主選擇','重視家庭互助','重視教育及成就','重視節慶與傳承','重視平等及多元','重視安穩務實'];
const CLUBS=[['戲劇學會','social','表演與表達'],['音樂學會','curiosity','創作與節奏'],['科學學會','curiosity','研究與實驗'],['辯論學會','independent','批判思考'],['服務學會','care','社區連結'],['運動學會','resilience','合作與訓練'],['電腦學會','discipline','科技與編程'],['文學學會','care','閱讀與寫作'],['環境學會','care','生態與保育'],['學生會','social','組織與協商']];
const MAJORS=['教育與社會科學','工程與自動化','健康與照護','藝術與設計','商業管理','生態與環境','資訊科技','語言及文化','公共政策與城市規劃','食品與農業科技'];
const STORY_SHOCKS=[
 {key:'nuclear',name:'核戰後的漫長重建',text:'虛構國際衝突令部分公共設施與跨區供應網絡受損，人口遷徙與重建持續多年。',label:'重建年代',impact:{economy:-22,stability:-25,climate:-13},scope:'全球',months:[24,60],weight:.25},
 {key:'pandemic',name:'新型疫症與公共服務中斷',text:'新型傳染病令醫療、學校及工作安排面對壓力，當局與社區加強互助。',label:'疫後重整',impact:{economy:-13,stability:-10},scope:'全球',months:[12,30],weight:1},
 {key:'typhoon',name:'超強風暴與沿岸洪災',text:'極端風暴損壞住宅、交通及公共服務，受影響居民需要臨時安置。',label:'氣候遷徙',impact:{climate:-13,economy:-7,stability:-9},scope:'地區',months:[5,19],weight:1.2},
 {key:'quake',name:'大規模地震與重建',text:'地區基礎設施受損，居民需重新安排住處、學習與工作。',label:'災後重建',impact:{economy:-9,stability:-12},scope:'地區',months:[8,25],weight:1},
 {key:'war',name:'區域戰事與人道危機',text:'虛構國際緊張局勢演變為區域戰事，人口遷移、公共資源與家庭生計面對挑戰。',label:'重建年代',impact:{stability:-19,economy:-14},scope:'地區',months:[12,40],weight:.65},
 {key:'protest',name:'社會衝突與大型示威',text:'公共政策、分配與自由的爭議引發廣泛集會及社會分歧，部分服務重新安排。',label:'社會轉型',impact:{stability:-13,economy:-6},scope:'地區',months:[5,17],weight:1.3},
 {key:'ideology',name:'新社會思潮崛起',text:'不同社群就工作、家庭、科技治理與公平提出新的制度理念。社會出現合作，也有價值分歧。',label:'制度探索年代',impact:{stability:-5,tech:4},scope:'全球',months:[18,40],weight:1.1},
 {key:'ai',name:'人工智能與勞動市場重構',text:'自主系統重塑產業、教育及公共服務，新職位出現，部分舊職務不再存在。',label:'人機協作年代',impact:{tech:18,economy:4,stability:-7},scope:'全球',months:[18,42],weight:1.6},
 {key:'aifail',name:'大型人工智能系統故障',text:'依賴自主系統的部分公共服務失靈，交通、供應及資訊服務需要人工恢復。',label:'科技重整年代',impact:{tech:-9,economy:-13,stability:-14},scope:'全球',months:[9,24],weight:.9},
 {key:'heat',name:'長期極端氣候與水資源危機',text:'水源、農業及居住環境面對長期壓力，各地重新分配資源並研究適應方案。',label:'氣候遷徙',impact:{climate:-20,economy:-12,stability:-8},scope:'全球',months:[18,42],weight:1}
];
function chooseClub(s){const h=Object.keys(s.story.interests).join('、')+' '+s.talents.join('、');
 const p=/解謎|數理|資料|機械|科技/.test(h)?/科學|電腦/:/手作|創作|美感|音感|表達/.test(h)?/音樂|戲劇/:/閱讀|敘事|語言/.test(h)?/文學|辯論/:/戶外|協調|團體遊戲/.test(h)?/運動|學生會/:/同理|家庭文化|社區/.test(h)?/服務|環境/:null;
 const pool=p?CLUBS.filter(c=>p.test(c[0])):[];return pick(s,pool.length&&chance(s,.62)?pool:CLUBS);
}
function chooseMajor(s){const h=Object.keys(s.story.interests).join('、')+' '+s.talents.join('、'),club=s.story.school.club;
 const p=/電腦|科學|機械|解謎|數理/.test(h+' '+club)?/工程|資訊|生態/:/音樂|戲劇|創作|手作|審美/.test(h+' '+club)?/藝術|語言/:/服務|同理|家庭文化|社區/.test(h+' '+club)?/教育|健康|公共/:/學生會|組織|商業/.test(h+' '+club)?/商業|公共/:null;
 const pool=p?MAJORS.filter(x=>p.test(x)):[];return pick(s,pool.length&&chance(s,.58)?pool:MAJORS);
}
function stageFor(s){const a=age(s),st=s.story?.school;if(a<=3)return '幼兒期';if(a<=12)return '童年';if(a<=17)return '青少年';if(st?.route==='大學'&&st.enrolled)return '大學';if(st?.route==='技職'&&st.enrolled)return '技職';if(st?.route==='預備課程'&&st.enrolled)return '預備課程';if(a<40)return '成年';if(a<65)return '中年';return '晚年'}
function initStory(s,fresh=false){
 if(s.story?.version===3)return;
 const a=age(s),parents=s.npcs.filter(p=>/父母|照顧者/.test(p.relation));
 const broad=s.family==='富裕家庭'?3:s.family==='低收入家庭'?0:['專業人士家庭','小商戶家庭'].includes(s.family)?2:1;
 const hidx=broad===3?pick(s,[0,2,3]):broad===0?pick(s,[1,3,4,5]):rnd(s,0,HOUSING.length-1);
 const [home,cost]=HOUSING[hidx],cult=LOCAL_CULTURE[s.locIdx%LOCAL_CULTURE.length];
 for(const p of parents){p.parentStyle=p.parentStyle||pick(s,PARENT_STYLES);p.employed=p.alive&&Math.floor(p.months/12)<65;p.basePay=rnd(s,[150,360,690,1150][broad],[310,640,1100,2000][broad]);}
 const initialAssets=Math.max(0,s.wealth)*(fresh&&s.world.economy<40?.78:1),income=Math.round(parents.filter(p=>p.alive).reduce((n,p)=>n+(p.basePay||0),0)*(.65+s.world.economy/145));
 let person={};for(const [k] of PERSONALITY)person[k]=rnd(s,36,64);
 for(const t of s.traits){const k=({'好奇':'curiosity','謹慎':'caution','外向':'social','內省':'independent','務實':'discipline','富想像力':'curiosity','獨立':'independent','重視家庭':'care','冒險':'curiosity','善於合作':'social','樂觀':'resilience','敏感':'care','堅毅':'resilience','熱衷學習':'discipline','喜愛安穩':'caution','重視公平':'care'})[t];if(k)person[k]=clamp(person[k]+8);}
 const identityRoll=random(s),genderRoll=random(s);
 const orientation=identityRoll<.055?'雙性／泛性傾向':identityRoll<.085?'同性傾向':identityRoll<.105?'無性／低浪漫或性吸引傾向':'異性傾向';
 const assigned=s.gender==='非二元'?pick(s,['男性','女性']):s.gender;
 const identity=genderRoll<.018?(assigned==='男性'?'女性':'男性'):genderRoll<.029?'非二元':s.gender;
 s.story={version:3,personality:person,initialTraits:[...s.traits],interests:{},diet:{local:0,varied:0,regular:0},household:{home,cost,assets:initialAssets,initialAssets,income,initialIncome:income,expense:0,security:clamp(35+broad*18+rnd(s,-10,10)),support:rnd(s,32,90),expectation:rnd(s,25,93),acceptance:rnd(s,28,94),value:pick(s,CULTURE_VALUES),custom:chance(s,.78)?cult[0]:'較少參與傳統節慶',food:cult[1],play:cult[2],gathering:cult[3],housingIndex:hidx,lastChange:-999},school:{grade:clamp(Math.round((s.stats.intellect+s.stats.will)/2+rnd(s,-12,12))),attendance:80,belonging:rnd(s,42,78),club:'',route:a>=18?'已離校':'未分流',initialRoute:null,routeHistory:[],qualifications:[],enrolled:false,subject:'',studyMonths:0,internships:0,partTime:false,graduated:a>=22&&s.education>=55,qualification:a>=18?'既有人生學習經歷':'尚未取得資格',bullying:0,preparing:false},identity:{orientation,assigned,identity,realized:a>=18&&orientation==='異性傾向'&&identity===s.gender,shared:false,confidence:rnd(s,56,85)},work:{pension:0,contributionMonths:a>=18&&s.income>0?Math.max(0,(a-18)*10):0,progression:0,layoff:null,lastLayoff:-999,jobApplications:0,training:0,retirementPlan:false},family:{movedChildren:0,lastNest:-999,carePlan:'',homeOwnership:false},incident:null,incidentHistory:[],lastIncident:-999,crisisAdaptation:'',recentStory:[],eventCounts:{},lifeChapter:null};
 if(fresh&&a===0){s.wealth=Math.round(initialAssets*.045);s.best.wealth=s.wealth;}
 if(a>=18&&s.role==='學生'){s.story.school.route='大學';s.story.school.enrolled=true;s.story.school.studyMonths=rnd(s,0,16);s.story.school.subject=pick(s,MAJORS);}
 if(a>=18&&s.role==='退休')s.story.work.pension=Math.max(s.income,0);
}
function traitNames(s){
 const p=s.story.personality,names={curiosity:['好奇','偏好熟悉'],discipline:['熱衷學習','隨性'],social:['外向','內省'],care:['重視家庭','獨處自在'],independent:['獨立','重視支持'],resilience:['堅毅','敏感'],caution:['謹慎','冒險']};
 const sorted=PERSONALITY.map(([k])=>[k,Math.abs(p[k]-50)]).sort((a,b)=>b[1]-a[1]);
 return sorted.slice(0,3).map(([k])=>names[k][p[k]>=50?0:1]);
}
function storyProfile(s){
 const q=s.story,h=q.household,k=q.school,i=q.identity,w=q.work,f=q.family,a=age(s),parent=s.npcs.filter(p=>/父母|照顧者/.test(p.relation));
 return {stage:stageFor(s),personality:PERSONALITY.map(([key,label])=>({key,label,value:Math.round(q.personality[key])})),traits:a<4?q.initialTraits:traitNames(s),interests:Object.entries(q.interests).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([n])=>n),home:h.home,householdIncome:h.income,householdAssets:h.assets,initialAssets:h.initialAssets,initialIncome:h.initialIncome,expectation:h.expectation,support:h.support,culture:h.value,custom:h.custom,food:h.food,parents:parent.map(p=>({name:p.name,style:p.parentStyle||p.trait,job:p.employed===false&&p.job!=='退休'?'暫時待業（原職：'+p.job+'）':p.job,alive:p.alive})),grade:Math.round(k.grade),attendance:Math.round(k.attendance),belonging:Math.round(k.belonging),club:k.club,route:k.route,subject:k.subject,qualification:k.qualification,qualifications:k.qualifications||[],initialRoute:k.initialRoute,routeHistory:k.routeHistory||[],workStudy:k.partTime?'兼職中':k.internships?'已完成 '+k.internships+' 次實習':'未有兼職／實習',identity:a>=13&&i.realized?i.identity:null,orientation:a>=16&&i.realized?i.orientation:null,childrenMoved:f.movedChildren,pension:Math.round(w.pension),savingMonths:w.contributionMonths,incident:q.incident?.name||null,adaptation:q.crisisAdaptation,history:q.incidentHistory.slice()};
}
function storyApply(s,o,event){
 const q=s.story,h=q.household,k=q.school,i=q.identity,w=q.work,f=q.family;
 if(!q)return;
 const p=o.personality||{},a=age(s);
 if(Object.keys(p).length){for(const [key] of PERSONALITY){
  const current=q.personality[key],gain=p[key]||0;
  q.personality[key]=clamp(current+(gain?gain*(a<=12?1.12:a<25?.85:.52)*(.30+(100-current)/100):(50-current)*.022),10,93);
 }}
 if(o.interest)q.interests[o.interest]=Math.min(30,(q.interests[o.interest]||0)+1);
 if(o.diet)q.diet[o.diet]=(q.diet[o.diet]||0)+1;
 for(const [field,obj] of [['school',k],['household',h],['work',w],['family',f],['identity',i]]){
  if(o[field])for(const [key,val] of Object.entries(o[field])){
   if(typeof val==='number'&&typeof obj[key]==='number'){const limits=['assets','income','pension','contributionMonths','internships','training','progression','jobApplications'].includes(key)?[0,1e8]:[0,100];obj[key]=clamp(obj[key]+val,...(field==='household'&&key==='assets'?[-50000,1e7]:limits));}
   else obj[key]=val;
  }
 }
 if(o.route){if(!k.initialRoute)k.initialRoute=o.route;if(!k.routeHistory)k.routeHistory=[];k.routeHistory.push({date:date(s),route:o.route,subject:o.subject||''});k.route=o.route;k.enrolled=['大學','技職','預備課程'].includes(o.route);k.studyMonths=0;k.extension=false;k.completionResolved=false;k.subject=o.subject||'';k.preparing=o.route==='預備課程';k.partTime=false;s.role=k.enrolled?(o.route==='大學'?'大學生':o.route==='技職'?'技職學員':'預科學員'):'求職／進修';s.income=0;log(s,'個人','新的教育／生涯路線',o.route+(k.subject?' · '+k.subject:''),true);}
 if(o.family?.homeOwnership&&f.homeOwnership)f.mortgageUntil=s.month+240;
 if(o.home!==undefined){const [home,cost]=HOUSING[o.home];h.home=home;h.cost=cost;}
 if(o.recoverIncident){q.crisisAdaptation=o.recoverIncident; if(q.incident)q.incident.answered=true;}
 if(o.layoffPlan){w.layoff=null;if(o.layoffPlan==='進修'){w.training+=1;k.enrolled=true;k.route='技職';if(!k.routeHistory)k.routeHistory=[];k.routeHistory.push({date:date(s),route:'再培訓',subject:'職業轉型'});k.subject='職業轉型';k.studyMonths=0;k.partTime=false;s.role='再培訓學員';s.income=0;}else{w.jobApplications+=2;s.role='求職／進修';}}
 if(o.moveChild){const child=s.npcs.find(p=>p.id===o.moveChild.id);if(child){child.movedOut=true;child.city=o.moveChild.city;f.movedChildren=s.npcs.filter(p=>p.relation==='子女'&&p.movedOut).length;log(s,'身邊',child.name+'建立獨立生活','現居 '+child.city+'，家庭相處方式有了新變化。',true);}}
 if(event.id.startsWith('v3-'))q.eventCounts[event.id]=(q.eventCounts[event.id]||0)+1;
 if(event.id.startsWith('v3-')&&event.major)q.recentStory.unshift({date:date(s),title:event.title,choice:o.label});
 if(q.recentStory.length>20)q.recentStory.pop();
 if(age(s)>=4)s.traits=traitNames(s);
}
function storyScore(s,o){
 const q=s.story;if(!q)return 0;const a=age(s),h=q.household,p=q.personality;
 let n=0;if(a<=3){const parents=s.npcs.filter(p=>p.alive&&/父母|照顧者/.test(p.relation)),style=parents[0]?.parentStyle||'寡言務實';
  if(/紀律|焦慮|務實|傳統/.test(style)&&['安穩','節制','學習','家庭'].includes(o.tag))n+=8;
  if(/探索|聆聽|溫暖/.test(style)&&['探索','創作','合作','家庭'].includes(o.tag))n+=8;
  if(h.assets<250&&((o.household?.assets||0)<0||(o.effect?.wealth||0)<0))n-=9;
 }else{
  for(const [key,v] of Object.entries(o.personality||{}))n+=((p[key]||50)-50)*v/40;
  if(o.interest&&q.interests[o.interest])n+=Math.min(5,q.interests[o.interest]*.8);
  if(o.school?.grade>0&&q.school.grade<50)n+=3;
  if(o.route==='大學')n+=(q.school.grade-60)/5+(h.assets>2500?4:-2);
  if(o.route==='技職')n+=(s.stats.skill-s.stats.intellect)/10+2;
 }
 if(h.value==='重視家庭互助'&&a<18&&o.tag==='家庭')n+=4;
 if(h.value==='重視教育及成就'&&a<18&&o.tag==='學習')n+=4;
 return n;
}
function storyTick(s){
 const q=s.story,h=q.household,k=q.school,w=q.work,a=age(s);
 const current=stageFor(s);
 if(a>=13&&!q.identity.realized&&q.identity.orientation==='異性傾向'&&q.identity.identity===q.identity.assigned)q.identity.realized=true;
 if(q.lifeChapter!==current){q.lifeChapter=current;if(s.month>0)journal(s,'生命階段：'+current,'新的生活課題在這個階段出現。','里程碑');}
 // Household wages, assets, housing and parenting are independent from the child's personal funds.
 if(a<24){
  const ps=s.npcs.filter(p=>p.alive&&/父母|照顧者/.test(p.relation));
  if(a<18&&!ps.length){let g=s.npcs.find(p=>p.alive&&p.relation==='祖輩'&&p.health>55);if(!g){g=npc(s,'安排照顧者',rnd(s,29,53),70);s.npcs.push(g);}else g.relation='祖輩／照顧者';g.parentStyle=pick(s,PARENT_STYLES);g.basePay=rnd(s,350,640);g.employed=Math.floor(g.months/12)<65;ps.push(g);log(s,'身邊','新的照顧安排',g.name+'成為你的照顧者，建立新的日常生活。',true);h.support=clamp(h.support+4);}

  for(const p of ps){
   if(Math.floor(p.months/12)>=65||p.job==='退休')p.employed=false;
   else if(p.employed&&s.world.economy<35&&chance(s,.012)){p.employed=false;log(s,'身邊',p.name+'失去工作','家中收入與生活安排出現變化。',true);}
   else if(!p.employed&&chance(s,.045+s.world.economy/1700)){p.employed=true;log(s,'身邊',p.name+'找到新的工作','家庭收入有望回穩。');}
  }
  h.income=Math.round(ps.reduce((n,p)=>n+(p.employed?p.basePay*(.65+s.world.economy/145):Math.floor(p.months/12)>=65?(p.basePay||0)*.28:0),0));
  const siblings=s.npcs.filter(p=>p.alive&&p.relation==='兄弟姊妹'&&p.months<216).length;
  h.expense=Math.round((245+siblings*95+(100-s.world.economy)*2.1)*h.cost+(q.incident&&!q.incident.answered?35:0));
  h.assets=clamp(h.assets+h.income-h.expense,-50000,1e7);
  h.security=clamp(36+(h.income-h.expense)/15+Math.min(28,Math.max(-15,h.assets/1200)));
  if(a<18){s.wealth=clamp(s.wealth+Math.max(1,Math.round(h.income*.003)),0,1e6);
   if(h.security<34&&chance(s,.20))s.stats.stress=clamp(s.stats.stress+.6);
   if(chance(s,.12)){const nurturing=ps.some(p=>/溫暖|聆聽|探索/.test(p.parentStyle));q.personality.care=clamp(q.personality.care+(nurturing?.25:0));q.personality.resilience=clamp(q.personality.resilience+(h.security>50?.15:-.1));}
  }
 }
 if(a>=6&&a<18){
  const target=clamp(s.stats.intellect*.34+q.personality.discipline*.33+h.support*.17+k.attendance*.16-(s.stats.stress>65?7:0));
  if(s.month%3===0){if(k.belonging<46&&chance(s,.23)){k.bullying=clamp(k.bullying+4);s.stats.stress=clamp(s.stats.stress+1);if(k.bullying>=8)log(s,'個人','校園人際壓力','你感到部分同學的排斥，需要可信任的支援。');} k.grade=clamp(k.grade*.84+target*.16+rnd(s,-3,3));k.belonging=clamp(k.belonging+(q.personality.social>58?.65:.12)-(k.bullying>0?.8:0));k.attendance=clamp(k.attendance+.5);}
 }
 if(k.enrolled){
  k.studyMonths++;
  if(k.route==='大學'||k.route==='技職'){
   if(s.month%3===0){k.grade=clamp(k.grade*.88+(q.personality.discipline*.45+s.stats.intellect*.4+k.attendance*.15)*.12+rnd(s,-3,3));s.education=clamp(s.education+.7);}
   const duration=k.route==='大學'?48:24;
   if(k.studyMonths>=duration&&k.grade<48&&!k.extension){k.extension=true;k.studyMonths=duration-6;s.nextChoice=Math.min(s.nextChoice,s.month+1);log(s,'個人','畢業計劃需要延長','學習成績未達本課程的模擬要求，延長修讀並重新安排支援。',true);journal(s,'修讀期延長','成績與出席影響完成課程的時間。','里程碑');}
   else if(k.studyMonths>=duration){let route=k.route;k.enrolled=false;k.graduated=true;k.qualification=(route==='大學'?'大學學位：':'技職資格：')+(k.subject||'綜合課程');if(!k.qualifications)k.qualifications=[];if(!k.qualifications.includes(k.qualification))k.qualifications.push(k.qualification);k.partTime=false;s.role='求職／進修';s.income=0;log(s,'個人',route+'畢業',k.qualification+'，開始尋找新的發展。',true);journal(s,'畢業：'+k.qualification,'學業、社團及實習經歷將影響職業機會。','里程碑');s.nextChoice=Math.min(s.nextChoice,s.month+1);}
  }else if(k.route==='預備課程'&&k.studyMonths>=12){k.enrolled=false;k.preparing=false;k.grade=clamp(k.grade+6);s.role='預科完成';s.nextChoice=Math.min(s.nextChoice,s.month+1);}
 }
 if(a>=18&&s.income>0&&s.role!=='退休'&&!k.enrolled){
  w.contributionMonths++;w.pension=clamp(w.pension+s.income*.00055,0,2500);
  if(a<65&&s.month-w.lastLayoff>72&&chance(s,.0015+Math.max(0,42-s.world.economy)/5600+(q.incident?.key==='ai'?.003:0)+Math.max(0,40-(s.strategy?.work.performance||50))/6000)){
   w.lastLayoff=s.month;w.layoff={job:s.role,month:s.month};s.role='待業';s.income=0;s.life.rank=0;s.stats.stress=clamp(s.stats.stress+11);log(s,'個人','失業：職位被取消',w.layoff.job+'的僱傭關係結束，收入突然中斷。',true);journal(s,'失業','職業身份、收入及家庭計劃需要重新調整。','里程碑');s.nextChoice=Math.min(s.nextChoice,s.month+1);}
 }
 // Children grow up, gain independence and may move; not every child leaves at the same age.
 for(const p of s.npcs){if(p.alive&&p.relation==='子女'&&!p.movedOut&&p.months>=216&&p.months<480&&s.month-q.family.lastNest>24&&chance(s,.009)){
  const destination=chance(s,.55)?s.city:pick(s,locs)[0];q.family.lastNest=s.month;p.movedOut=true;p.city=destination;q.family.movedChildren=s.npcs.filter(x=>x.relation==='子女'&&x.movedOut).length;log(s,'身邊',p.name+'搬出家庭','開始獨立生活，家庭進入另一個階段。',true);journal(s,p.name+'搬出','家庭日常不再一樣。','關係');s.stats.happy=clamp(s.stats.happy-(s.traits.includes('重視家庭')?4:2));q.family.emptyNest={id:p.id,month:s.month};s.nextChoice=Math.min(s.nextChoice,s.month+2);
 }}
 storyWorld(s);
}
function storyWorld(s){
 const q=s.story,h=q.household,k=q.school;const inc=q.incident;
 if(inc){
  if(s.month>=inc.until){
   log(s,'重大',inc.name+'：重建及調整階段','社區服務正逐漸恢復，長期影響仍留在人們生活中。',true);journal(s,inc.name+'進入復原期','先前選擇的適應方式仍會影響生活。','世界');worldAdjust(s,{economy:5,stability:5});q.incident=null;
  }else if(inc.direct&&s.month%3===0){
   if(['typhoon','quake','war','nuclear','heat'].includes(inc.key)){if(age(s)<18)h.assets=clamp(h.assets-rnd(s,20,100),-50000,1e7);else s.wealth=clamp(s.wealth-rnd(s,15,100),-500000,1e8);}
   if(['pandemic','aifail','war','quake','typhoon'].includes(inc.key)&&age(s)>=6&&age(s)<24)k.attendance=clamp(k.attendance-rnd(s,0,2));
   if(!inc.answered)s.stats.stress=clamp(s.stats.stress+1.4);
  }
  return;
 }
 if(s.life.majorShock||s.month-q.lastIncident<60||!chance(s,.00235+Math.max(0,45-s.world.stability)/16000))return;
 let available=STORY_SHOCKS.filter(v=>!q.incidentHistory.slice(-3).some(x=>x.key===v.key));
 let total=available.reduce((n,v)=>n+v.weight,0),r=random(s)*total,event=available[available.length-1];for(const v of available){r-=v.weight;if(r<=0){event=v;break;}}
 const place=event.scope==='全球'?'全球':chance(s,.65)?s.city:pick(s,locs)[0],direct=event.scope==='全球'||place===s.city,until=s.month+rnd(s,...event.months);
 q.lastIncident=s.month;q.incident={key:event.key,name:event.name,place,direct,month:s.month,until,answered:!direct,text:event.text};q.incidentHistory.push({key:event.key,name:event.name,place,date:date(s)});
 s.worldEvents.push({year:Number(date(s).slice(0,4)),name:event.name+' · '+place,detail:event.text});worldAdjust(s,event.scope==='全球'||direct?event.impact:Object.fromEntries(Object.entries(event.impact).map(([x,y])=>[x,Math.round(y*.36)])));s.world.label=event.label;s.world.description=event.text;
 log(s,'重大',event.name+'｜'+place,event.text,true);journal(s,event.name,event.text,'世界');
 if(direct){s.stats.stress=clamp(s.stats.stress+7);if(['typhoon','quake','war','nuclear','heat'].includes(event.key)){h.security=clamp(h.security-15);if(age(s)<18)h.assets=clamp(h.assets-Math.min(800,Math.max(100,h.assets*.12)),-50000,1e7);else s.wealth=clamp(s.wealth-Math.min(1200,Math.max(150,s.wealth*.08)),-500000,1e8);}
  if(age(s)>=6&&age(s)<24&&['pandemic','war','quake','typhoon','aifail'].includes(event.key))k.attendance=clamp(k.attendance-10);
  if(event.key==='ai'&&age(s)>=26&&age(s)<65&&s.income>0&&!k.enrolled&&chance(s,.28)){q.work.layoff={job:s.role,month:s.month};q.work.lastLayoff=s.month;s.role='待業';s.income=0;log(s,'個人','自動化影響工作','原職務被取消，需要重新安排收入。',true);}
  s.nextChoice=Math.min(s.nextChoice,s.month+1);
 }
}
function storyEvents(s){
 const q=s.story,h=q.household,k=q.school,w=q.work,f=q.family,i=q.identity,a=age(s),stage=stageFor(s),p=getPartner(s);
 let events=[];const parents=s.npcs.filter(x=>x.alive&&/父母|照顧者/.test(x.relation)),parent=parents[0],peer=s.npcs.find(x=>x.alive&&x.relation==='朋友'&&Math.abs(x.months-s.month)<60),peerName=peer?.name||'一位同學',parentName=parent?.name||'照顧者';
 const C=(label,effect,outcome,tag,changes={})=>({...opt(label,effect,outcome,tag),...changes});
 const E=(id,group,title,body,a,b,{major=false,weight=5,urgent=false,once=false,npcId=null}={})=>{
  const key='v3-'+id;if(once&&s.used[key])return;events.push({id:key,group,title,body,options:[a,b],major,urgent,weight,npcId,story:true});
 };
 const act=(id,title,body,x,y)=>E(id,'童年',title,body,x,y,{weight:9});
 if(stage==='幼兒期'){
  E('infant-food','家庭','餐桌上的第一口','在'+s.city+'的家中，'+parentName+'正慢慢認識孩子的口味。家人也要考慮預算、時間與日常習慣。',C('以熟悉而多樣的家常餐點為主',{health:3,happy:2},'照顧者安排合適的餐點，孩子逐漸享受共同用餐。','家庭',{diet:'varied',household:{assets:-18},personality:{caution:2,care:2}}),C('保留彈性，在照顧下接觸不同味道',{happy:3,skill:1},'孩子在安全的日常照顧下慢慢接觸新的味道。','探索',{diet:'local',personality:{curiosity:3}}),{weight:10});
  E('infant-play','家庭','玩具與陪伴','家中有一些可供探索的玩具。'+parentName+'的照顧風格是「'+(parent?.parentStyle||'務實')+'」，家人安排孩子玩耍的時間。',C('與孩子玩積木、繪本並交流',{intellect:3,empathy:3},'照顧者的回應讓孩子建立信任與好奇。','家庭',{interest:'繪本及積木',personality:{care:3,curiosity:2}}),C('安排自由遊戲與適齡活動',{skill:3,happy:3},'孩子在日常探索中建立對環境的信心。','探索',{interest:'自由遊戲',personality:{independent:3,curiosity:2}}),{weight:9});
  E('infant-sleep','家庭','夜晚的照顧節奏','孩子最近作息轉變，照顧者需要兼顧休息和工作。',C('家人輪流陪伴、建立穩定節奏',{health:3,stress:-3,relation:3},'孩子與照顧者逐步找到安心的生活節奏。','安穩',{personality:{caution:2,resilience:2},household:{support:2}}),C('請可信賴的親友協助部分照顧',{happy:2,empathy:2},'家庭建立更多支持，孩子接觸不同熟悉的面孔。','合作',{personality:{social:3,care:1},household:{assets:-25,support:3}}),{weight:8});
  if(h.security<42||h.support<44)E('infant-care-junction','家庭','誰來照顧我？','家庭收入、照顧時間與居住空間令'+parentName+'難以一人兼顧。家人需要作出較長期的照顧安排。',C('家人重新分配工作及照顧時間',{relation:5,happy:3,stress:-2},'孩子由熟悉的人照顧，家庭收入需要重新規劃。','家庭',{household:{assets:-100,support:9,security:-4},personality:{care:4,caution:2}}),C('使用社區照顧及親友支持',{empathy:3,will:2,stress:1},'照顧網絡擴大，孩子慢慢適應不同人。','合作',{household:{assets:-170,support:6},personality:{social:4,resilience:2}}),{major:true,once:true,weight:10});
  if(h.assets<300&&a>=1)E('infant-home','家庭','要不要搬家','家庭可支配資產只餘 '+fmt(h.assets)+' CR，現有的住宅開支難以維持。',C('搬到負擔較低的住處',{stress:2,health:2},'家庭降低住屋負擔，但必須適應新的環境。','安穩',{home:5,household:{assets:-80,security:7},personality:{resilience:3}}),C('保留住處並尋求親友互助',{relation:6,stress:2},'家庭保留熟悉的環境，並依靠互助與開支調整穩定生活。','家庭',{household:{assets:110,support:6},personality:{care:3}}),{major:true,once:true,weight:10});
 }
 if(stage==='童年'){
  act('child-food-local','我今天想吃甚麼','放學後，家裡準備了'+h.food+'。你可以根據自己的喜好選擇餐點。',C('和家人一起享用熟悉的家常餐',{happy:3,health:2},'你享受家中餐桌的熟悉感，也學會和家人分享。','家庭',{diet:'local',personality:{care:2,caution:1}}),C('試試另一種合適的食物',{happy:2,intellect:1},'你發現自己喜歡探索不同味道。','探索',{diet:'varied',interest:'飲食文化',personality:{curiosity:3}}));
  act('child-food-friend','朋友的便當','午餐時間，'+peerName+'帶了不同的家常食物，大家交流餐桌習慣。',C('分享彼此喜歡的食物故事',{empathy:3,happy:2},'你開始理解每個家庭有不同的餐桌文化。','社群',{personality:{care:3,social:2},diet:'varied'}),C('帶著自己的午餐，享受熟悉味道',{happy:3,will:1},'你學會尊重自己的口味，也接受其他人的喜好。','安穩',{personality:{independent:2,caution:2},diet:'regular'}));
  act('child-food-kitchen','和照顧者一起準備晚餐','今天家中準備'+h.food+'，照顧者邀請你在能力範圍內幫忙。',C('學習簡單的準備步驟並一起用餐',{skill:3,empathy:3,happy:2},'你感受到餐桌與家庭生活的連結，也學會新的小技能。','家庭',{diet:'regular',interest:'烹飪與家庭生活',personality:{discipline:3,care:2}}),C('向家人介紹自己在學校發現的口味',{intellect:2,happy:3,relation:2},'你在分享中學會尊重不同家庭的飲食習慣。','探索',{diet:'varied',interest:'飲食文化',personality:{curiosity:3,social:1}}));
  act('child-play-make','自己發明一個遊戲','手邊有紙張、積木或一些簡單材料，你和朋友想找一種新的玩耍方式。',C('和朋友商量規則，創作共同遊戲',{empathy:3,skill:3,happy:3},'你練習協商，也認識合作帶來的樂趣。','合作',{interest:'團體遊戲',personality:{social:3,care:2}}),C('用材料建造自己的小世界',{skill:4,intellect:2,happy:2},'你累積將想像變成作品的經驗。','創作',{interest:'手作與創作',personality:{curiosity:4,independent:2}}));
  act('child-play-active','放學後的遊戲','朋友想去玩'+h.play+'。你可以選擇參加或自行探索另一種活動。',C('跟朋友一起玩團體遊戲',{health:3,empathy:3,happy:2},'你練習輪流、合作和面對輸贏。','社群',{interest:'團體遊戲',personality:{social:4,resilience:2,care:1}}),C('按自己的方式畫畫、搭建或探索',{skill:4,happy:3},'你發現獨立創作帶來滿足。','創作',{interest:'手作與創作',personality:{independent:3,curiosity:3}}));
  act('child-play-screen','週末時間怎樣過','週末有不少空閒，你對電子遊戲、戶外探索和朋友相聚都感興趣。',C('和朋友在戶外活動',{health:3,relation:3},'你在和朋友的相處中培養合作及解難能力。','社群',{interest:'戶外活動',personality:{social:3,resilience:2}}),C('玩解謎或創作類遊戲',{intellect:3,skill:3,happy:2},'你享受解難與逐步完成挑戰的成就感。','探索',{interest:'解謎遊戲',personality:{curiosity:4,discipline:1}}));
  act('child-sharing','只有一個新玩具','你和兄弟姊妹或同學都想玩新的玩具。',C('商量輪流或一起玩',{empathy:4,relation:3},'你發現合作不一定要犧牲自己的需要。','合作',{personality:{care:4,social:2}}),C('說明自己的想法，另找喜歡的活動',{will:4,happy:1},'你學會用語言表達界線及安排自己。','獨立',{personality:{independent:4,caution:1}}));
  act('child-pocket','想買的小東西','你手上有少量零用錢，心儀一樣小玩具。',C('儲起部分零用錢，等待更喜歡的東西',{wealth:18,will:2},'你逐漸形成存錢和等待的習慣。','節制',{personality:{discipline:4,caution:2}}),C('購買心儀的小物件並和朋友分享',{wealth:-12,happy:4,empathy:1},'你享受當下的樂趣，也理解花費的取捨。','社群',{personality:{social:2,curiosity:2}}));
  act('child-competition','輸了一場遊戲','你努力參與一次遊戲，結果沒有贏。'+peerName+'留意到你有些失望。',C('再練習一次，嘗試改善技巧',{will:4,skill:3},'你把挫折變成學習的一部分。','探索',{personality:{resilience:4,discipline:3}}),C('休息一下，找朋友聊聊感受',{happy:4,stress:-3,empathy:2},'你學會尋求支持，不必把輸贏當成全部。','合作',{personality:{care:3,social:2}}));
  act('child-newfriend','新同學加入遊戲','班上來了一位生活習慣和你不太一樣的新同學。',C('邀請對方一起玩，了解他的興趣',{relation:3,empathy:4},'你累積接納不同朋友的經驗。','社群',{personality:{social:3,care:4}}),C('先觀察，在自己準備好時慢慢認識',{will:2,happy:2},'你按自己的節奏認識別人。','安穩',{personality:{caution:3,independent:1}}));
  act('child-festival','節慶的味道','家人準備'+h.custom+'，也有人選擇以自己的方式度過假期。',C('參與家人感興趣的活動，聆聽故事',{empathy:3,relation:4},'你對家庭背景與傳承產生連結。','家庭',{interest:'家庭文化',personality:{care:3,discipline:1}}),C('與家人商量加入自己喜歡的活動',{will:3,happy:3},'你在傳統與個人興趣之間找到空間。','創作',{personality:{independent:4,curiosity:2}}));
  act('child-library','圖書館的下午','你發現圖書館有不少故事，也有可供動手探索的活動。',C('閱讀喜歡的故事及圖鑑',{intellect:4,skill:2},'你培養閱讀和專注力。','學習',{interest:'閱讀',personality:{curiosity:3,discipline:3}}),C('參加小組手工或遊戲活動',{empathy:3,skill:3},'你在動手實作中建立興趣。','創作',{interest:'手作與創作',personality:{social:2,curiosity:3}}));
  if(a>=6&&Math.max(0,...Object.values(q.interests))>=2)E('child-hobby-path','童年','一直想做的事','你在日常遊戲中漸漸發現自己喜歡「'+(Object.entries(q.interests).sort((a,b)=>b[1]-a[1])[0]?.[0]||'探索活動')+'」。家人和老師提出不同的長期活動安排。',C('和朋友參與固定的團體活動',{empathy:5,skill:4,happy:3},'你在合作及練習中培養歸屬感，興趣可能延續到青少年時期。','社群',{interest:'團體活動',personality:{social:6,care:4},school:{belonging:5}}),C('專注自己最喜歡的創作或探索',{skill:6,intellect:3,happy:2},'你保留時間發展個人興趣，逐步形成自己的風格。','創作',{interest:Object.entries(q.interests).sort((a,b)=>b[1]-a[1])[0]?.[0]||'個人探索',personality:{curiosity:6,independent:4}}),{major:true,once:true,weight:9});
  if(h.security<40&&a>=7)E('child-resource','教育','課外活動與家庭預算','家人想支持你的興趣，但家庭資源有限。學校有免費活動，也有需付費的專項訓練。',C('參與免費校園活動並持續練習',{skill:5,empathy:2,happy:2},'你以社區與校園資源繼續發展興趣。','社群',{personality:{resilience:3,discipline:2},school:{belonging:4}}),C('家人調整預算支持專項訓練',{skill:8,stress:3},'家庭提供專項資源，學習成本和期待也增加。','學習',{household:{assets:-250,expectation:5},personality:{discipline:3}}),{major:true,once:true,weight:7});
 }
 if(stage==='青少年'){
  E('teen-exam','教育','成績單上的數字','最近的成績是 '+Math.round(k.grade)+' 分。'+(h.expectation>67?parentName+'很重視成績，這讓你有些壓力。':'家人希望你找到適合自己的方向。'),C('調整溫習計劃，向老師尋求協助',{education:4,stress:2},'你逐步掌握學習方法，但也要付出時間。','學習',{school:{grade:7},personality:{discipline:4}}),C('保留興趣與休息時間，先找出學習困難',{happy:4,stress:-4,intellect:2},'你不再只看分數，開始理解自己的學習方式。','健康',{school:{grade:3},personality:{resilience:3,independent:2}}),{weight:8});
  if(!k.club){const club=chooseClub(s);E('teen-club-'+club[0],'社交','加入'+club[0],'學校的'+club[0]+'正在招募。活動圍繞'+club[2]+'，但需要花課後時間。',C('加入學會，承擔固定活動',{skill:4,empathy:3,stress:1},'你成為學會一員，逐漸建立新的朋友圈。','社群',{school:{club:club[0],belonging:9},interest:club[2],personality:{[club[1]]:5,social:2}}),C('暫不加入，按自己的方式發展興趣',{will:3,happy:2},'你選擇保留時間，也可以日後嘗試其他學會。','獨立',{personality:{independent:4}}),{weight:11});}
  else E('teen-club-duty','社交','學會的責任','你在'+k.club+'被邀請協助籌辦活動，但臨近考試。',C('與組員分工，承擔部分責任',{empathy:4,skill:4,stress:3},'你從合作及組織中累積經驗。','社群',{school:{belonging:5,grade:-1},personality:{social:3,care:2}}),C('先擬定學習時間，減少活動責任',{education:3,stress:-2},'你練習為自己制定界線。','學習',{school:{grade:4},personality:{discipline:3,independent:2}}),{weight:8});
  E('teen-friend-conflict','關係','朋友之間的誤會',peerName+'最近不再和你像從前般聊天。你猜測某次小組活動的分歧可能令對方不快。',C('私下傾談並聆聽對方',{relation:6,empathy:4,stress:1},'你們有機會澄清誤會，即使仍要時間修復。','合作',{school:{belonging:5},personality:{care:4}}),C('給彼此空間，尋找可信任的支持',{will:4,stress:-3},'你學會維護界線，也嘗試建立其他連結。','獨立',{school:{belonging:2},personality:{independent:4,resilience:2}}),{weight:8,npcId:peer?.id});
  E('teen-group-pressure','社交','班群裡的壓力','同學的群聊出現排斥和比較。你擔心說出自己的意見後會被孤立。',C('找老師或信任的同學求助',{stress:-3,will:4,empathy:3},'你沒有獨自承受壓力，逐步建立支持。','合作',{school:{bullying:-5,belonging:6},personality:{resilience:4}}),C('暫時退出使人不安的群組，維護界線',{happy:2,will:4},'你把時間留給令自己安心的朋友和活動。','獨立',{school:{belonging:-1,bullying:-2},personality:{independent:4}}),{weight:7});
  if(k.belonging<49||k.bullying>=8||s.stats.stress>64)E('teen-school-struggle','教育','不想再回學校','成績、人際關係和壓力累積，你開始害怕返回學校。家人、老師或輔導支援可以帶來不同安排。',C('與可信任的成人共同制定支援安排',{stress:-9,empathy:4,health:3},'你獲得支援，慢慢找回學習安全感。','健康',{school:{attendance:8,belonging:9,bullying:-5},personality:{resilience:4}}),C('轉換學習環境並建立新的日常',{stress:-5,will:5,education:-2},'新環境需要適應，亦帶來新的可能。','探索',{school:{attendance:6,belonging:4,grade:-3},personality:{independent:3,resilience:3}}),{major:true,once:true,weight:11});
  if(a>=14)E('teen-crush','關係','第一次心動','你開始特別在意'+peerName+'的看法，分不清這是友誼還是喜歡。你也還在了解自己的感受。',C('維持友誼，慢慢理解彼此',{happy:3,empathy:3},'你理解不需要急於定義關係。','安穩',{personality:{care:3,caution:2}}),C('在尊重對方下坦誠分享好感',{will:4,happy:2,stress:2},'不論對方如何回應，你練習了尊重彼此感受和界線。','獨立',{personality:{independent:4,resilience:2}}),{weight:7,once:true,npcId:peer?.id});
  if(a>=15)E('teen-future','教育','家人的期望與自己的夢想','家中重視「'+h.value+'」。你對'+(Object.keys(q.interests)[0]||s.talents[0])+'感興趣，卻不確定它是否能成為生涯方向。',C('和家人討論升學目標及可行計劃',{education:5,empathy:4,relation:3},'家人更清楚你的方向，你亦理解資源限制。','學習',{school:{grade:3},household:{support:4},personality:{discipline:3}}),C('探索技職或其他發展可能',{skill:6,will:4,happy:2},'你開始了解不同教育與實務路線的價值。','探索',{personality:{curiosity:3,independent:3},interest:'實務技能'}),{weight:8});
 }
 // Actual branching: school results/household capacity and choice determine institution.
 if(a>=18&&a<=19&&k.route==='未分流'){
  const workChance=.10+(h.security<40?.24:0)+(q.personality.independent>67?.12:0)+(k.grade<52?.12:0);const directlyWork=chance(s,workChance),major=chooseMajor(s),canUni=k.grade>=60||(k.grade>=52&&(h.assets>=1800||s.stats.intellect>=72));
  E('education-route','教育','下一站：升學還是投身社會？','成績 '+Math.round(k.grade)+' 分、家庭可用資產 '+fmt(h.assets)+' CR。'+(canUni?'你取得升學機會，亦可選擇'+(directlyWork?'先投入社會工作。':'更實務的技職路線。'):'目前的入學條件及資源較有限，你仍可透過預備課程或'+(directlyWork?'先工作再進修發展。':'技職學習發展。')),canUni?C('修讀大學：'+major,{education:8,stress:3},'你踏上四年大學生活，學費、關係、社團和實習將成為新的課題。','學習',{route:'大學',subject:major,household:{assets:-300},school:{attendance:4},personality:{discipline:4}}):C('先修一年預備課程，重新申請升學',{education:4,stress:3},'你準備改善成績及重新評估升學機會。','學習',{route:'預備課程',school:{grade:4},household:{assets:-100},personality:{resilience:4}}),directlyWork?C('先投入社會工作，日後再進修',{skill:5,will:4},'你先建立收入與實際經驗，保留未來升學的可能。','工作',{route:'直接就業',personality:{independent:4}}):C('選擇技職教育及實務訓練',{skill:8,will:3},'你在實務學習中建立專業能力，日後同樣可以繼續進修。','探索',{route:'技職',subject:pick(s,['自動化維修','設計與製作','社區照顧','商業服務','數碼媒體','物流及工程']),personality:{independent:4}}),{major:true,urgent:true,once:true,weight:20});
 }
 if(k.route==='預備課程'&&!k.enrolled&&a>=18){
  const major=chooseMajor(s);E('prep-route','教育','預備課程完成','一年準備後，成績為 '+Math.round(k.grade)+' 分。新的升學安排將決定未來幾年的生活。',C('申請合適的大學課程：'+major,{education:5,stress:3},'你開始大學生活，也需要留意求學成本。','學習',{route:'大學',subject:major,household:{assets:-220}}),C('轉為技職訓練，累積實際經驗',{skill:7,will:4},'你選擇以專業實作建立職業方向。','探索',{route:'技職',subject:'實務與專業技能'}),{major:true,urgent:true,once:true,weight:20});
 }
 if(stage==='大學'||stage==='技職'||stage==='預備課程'){
  if(k.extension&&!k.completionResolved)E('graduation-support','教育','延長修讀：如何完成課程？','最近成績與出席令畢業計劃延後。你需要在學習、家庭與生活安排之間重新取捨。',C('與導師制定學習支援計劃',{education:5,stress:-4},'你選擇在額外修讀期內改善成績，繼續完成課程。','學習',{school:{grade:9,attendance:8,completionResolved:true},personality:{resilience:4}}),C('調整兼職及課業，按可持續節奏完成',{education:3,stress:-3,will:3},'你重新安排生活，保留學習與經濟的平衡。','安穩',{school:{grade:5,attendance:6,completionResolved:true,partTime:false},personality:{discipline:3}}),{major:true,urgent:true,once:true,weight:19});
  E('uni-study','教育','成績與生活的平衡','你正在修讀「'+(k.subject||'綜合課程')+'」，最近的學習成績 '+Math.round(k.grade)+' 分，課業與社交都需要時間。',C('集中時間完成作業和研究',{education:5,skill:3,stress:3},'你累積專業知識，但需要留意休息。','學習',{school:{grade:6,attendance:3},personality:{discipline:3}}),C('與同學組隊溫習，保留休息及活動',{education:3,empathy:4,stress:-2},'你在協作中逐步掌握知識。','合作',{school:{grade:3,belonging:4},personality:{care:2,social:3}}),{weight:9});
  E('uni-work','教育','兼職的邀請','你可以在學期中做少量兼職，補貼日常開支，但仍要兼顧學業。',C('接受有彈性時數的兼職',{wealth:180,skill:4,stress:3},'你開始累積收入與職場經驗，讀書時間減少。','工作',{school:{partTime:true,grade:-2},personality:{discipline:3,independent:2}}),C('專注學習與校園活動',{education:6,happy:2},'你將時間投資在學習及人際網絡。','學習',{school:{partTime:false,grade:4},personality:{discipline:4}}),{major:!s.used['v3-uni-work'],weight:9});
  if(k.studyMonths>=8)E('uni-intern','教育','第一份實習機會','一個與'+(k.subject||'專業技能')+'相關的機構提供短期實習。同時，學校仍有課業要求。',C('參與實習，累積專業經驗',{career:7,skill:6,wealth:120,stress:3},'你建立實務經驗及職場人脈，日後求職更有方向。','工作',{school:{internships:1,grade:-1},work:{progression:2},personality:{resilience:3}}),C('先深化專業知識並準備日後實習',{education:6,intellect:3},'你將重點放在學習準備。','學習',{school:{grade:5},personality:{discipline:3}}),{major:!s.used['v3-uni-intern'],weight:10});
  if(!k.club){const club=chooseClub(s);E('uni-club-'+club[0],'社交','校園組織招募','大學及技職校園提供'+club[0]+'等社團，你正建立新的生活圈。',C('加入學會，參與活動與合作',{empathy:4,happy:3,reputation:2},'你擴闊人際連結，探索學習以外的生活。','社群',{school:{club:club[0],belonging:8},interest:club[2],personality:{social:4}}),C('以個人興趣及課業為主',{skill:4,will:3},'你按自己的節奏安排校園生活。','獨立',{personality:{independent:4}}),{weight:8});}
  if(a>=18&&stage!=='預備課程'&&!p){const candidate=addFriendCandidate(s);candidate.months=Math.max(216,(a+rnd(s,-2,2))*12);E('uni-first-love','關係','校園裡的一段心動','你與成年同學'+candidate.name+'在課堂和活動中逐漸熟絡，對方也表達想進一步認識你的意願。',C('在雙方同意下嘗試交往',{happy:6,empathy:3,stress:1},'你開始學習如何維繫親密關係與學業。','愛情',{newPerson:candidate,personality:{care:3}}),C('保持朋友關係，先專注自己',{will:4,happy:2},'你尊重彼此的感受和步伐。','獨立',{newPerson:{...candidate,relation:'朋友'},personality:{independent:3}}),{major:true,once:true,weight:8});}
  if(k.grade<52||h.assets<300)E('uni-finance','教育','學費與去留','學習成本及生活壓力令你考慮是否需要調整安排。',C('申請虛構的助學及學業支援',{wealth:340,education:4,stress:-4},'你獲得部分支援，繼續完成課程。','學習',{school:{grade:4,attendance:6},personality:{resilience:3}}),C('調整課程與工作安排，轉向實務學習',{skill:7,stress:-3},'你改用另一條學習路線，重新規劃畢業時間。','探索',{route:'技職',subject:'應用專業技能',personality:{independent:3}}),{major:true,once:true,weight:9});
 }
 // Non-explicit adult relationship storyline; always adult participants, voluntary choice.
 if(a>=18&&a<=45&&p&&p.months>=216&&!s.life.married&&p.close>=65&&!s.strategy?.romance.intimate)E('adult-intimacy','關係','親密關係與界線','你與'+p.name+'討論婚前性行為、彼此的準備程度、同意與健康。雙方都可以改變主意，不應因任何壓力而勉強。',C('雙方自願且準備好時，建立親密關係',{empathy:3,happy:4,relation:4},'你們重視同意、界線與安全，讓關係按雙方意願發展。','愛情',{personality:{care:3}}),C('選擇暫緩，繼續溝通彼此界線',{will:3,relation:3,stress:-2},'對方尊重你的步伐，親密關係不取決於性行為。','安穩',{personality:{independent:3,caution:2}}),{major:true,once:true,weight:7,npcId:p.id});
 // Small minority arcs, with difficulty arising from social context, not orientation or identity.
 const minority=i.orientation!=='異性傾向'||i.identity!==i.assigned;
 if(a>=14&&a<=27&&minority&&!i.realized)E('identity-discovery','關係','重新理解自己','你對'+(i.identity!==i.assigned?'自己的性別認同':'自己的情感與性傾向')+'產生新的理解。你不需要向任何人證明自己，也不必立即作出公開決定。',C('私下探索並向可信任的人尋求支持',{will:4,happy:3,stress:-2},'你在尊重自我的環境中逐步理解自己。','健康',{identity:{realized:true,confidence:9},personality:{resilience:4}}),C('保留私人空間，給自己更多時間',{will:3,stress:-2,happy:2},'你允許自己慢慢探索，並維持個人私隱。','獨立',{identity:{realized:true,confidence:5},personality:{independent:4}}),{major:true,once:true,weight:6});
 if(a>=16&&a<=40&&minority&&i.realized&&!i.shared&&h.acceptance<66)E('identity-family','家庭','家人的態度與我的身份','你聽到家人就多元性別或親密關係發表不同意見。你希望被理解，也重視安全與自主；公開身份並不是義務。',C('選擇安全時機，向信任的家人談談感受',{empathy:3,will:5,stress:2},'部分家人開始理解你的感受，改變需要時間。','家庭',{identity:{shared:true,confidence:8},household:{acceptance:11},personality:{resilience:4}}),C('保留私隱，與可信賴的支持網絡連結',{will:4,happy:3,stress:-3},'你保護自己的安全與界線，仍可以建立支持與歸屬。','健康',{identity:{confidence:6},personality:{independent:3}}),{major:true,once:true,weight:5});
 if(a>=18&&!k.enrolled&&['成年','中年','晚年'].includes(stage)){
  if(w.layoff)E('layoff-'+w.layoff.month,'職業','失業後的路口','你失去了「'+w.layoff.job+'」的職位。收入暫停，現有資產 '+fmt(s.wealth)+' CR；家庭開支仍在繼續。',C('積極求職並動用支持網絡',{stress:-3,career:3,will:4},'你重新整理履歷、連結舊同事，尋找合適的職位。','工作',{layoffPlan:'求職',personality:{resilience:4}}),C('接受短期再培訓，嘗試轉行',{wealth:-300,skill:8,education:5,stress:2},'你暫時沒有全職收入，進入實務再培訓。','探索',{layoffPlan:'進修',personality:{curiosity:3,resilience:3}}),{major:true,urgent:true,weight:20});
  if(s.income>0&&s.role!=='退休'){
   E('work-pressure','職業','工作壓力與私人生活','在'+s.city+'從事'+s.role+'的日子並不容易。'+(s.stats.stress>58?'你感到疲累，工作與休息已不平衡。':'同事提出新的工作要求，你需要重新安排時間。'),C('與主管協商工作量並保留休息',{health:4,stress:-7,will:3},'你嘗試建立界線，也保留工作以外的生活。','健康',{personality:{independent:3,resilience:2}}),C('完成重要工作並累積經驗',{career:5,skill:4,stress:5},'你取得經驗，但需要留意持續壓力。','工作',{work:{progression:3},personality:{discipline:3}}),{major:s.stats.stress>=70&&!s.used['v3-work-pressure'],weight:8});
   E('work-colleague','職業','同事之間的摩擦','團隊對工作分配有分歧，有人認為你承擔的工作太多。',C('私下溝通並清晰分工',{empathy:5,stress:-3,reputation:2},'你改善協作及工作界線。','合作',{personality:{care:3,social:2}}),C('集中做好自己的部分並記錄需要',{will:4,career:3},'你累積處理工作分歧的經驗。','工作',{personality:{independent:3,discipline:2}}),{weight:7});
   if(a<60)E('work-study','職業','在職進修的機會','你看到一項與'+s.role+'相關的專業課程。學費、工時及家庭時間都要考慮。',C('報讀進修課程，逐步提升專業',{wealth:-420,education:8,skill:6,stress:4},'你積累新的資格及能力，職業選擇逐漸擴大。','學習',{work:{training:1},personality:{discipline:4}}),C('維持現職，透過同事與實務持續學習',{career:5,skill:4,stress:-1},'你積累實戰經驗，也保留彈性。','工作',{work:{progression:2},personality:{resilience:2}}),{major:!s.used['v3-work-study'],weight:8});
   if(w.training>0&&s.career>30)E('work-switch','職業','轉職還是留下','過去的'+(k.qualification||'訓練')+'與在職經驗帶來新的機會。你現有收入 '+fmt(s.income)+' CR／月。',C('利用新技能尋找更適合的職位',{career:6,will:4,stress:3},'你開始準備轉職，專業能力令可選機會增加。','探索',{work:{jobApplications:2,progression:3},personality:{curiosity:2}}),C('留在現有團隊並爭取發展',{career:5,skill:3,happy:2},'你把累積的專業知識運用於現職。','工作',{work:{progression:4},personality:{discipline:3}}),{major:true,once:true,weight:6});
  }
  if(a>=24&&a<55&&p&&p.close>=65&&!f.homeOwnership)E('family-home','家庭','成家與居住安排','你與'+p.name+'討論住屋。現有財富 '+fmt(s.wealth)+' CR，未來也可能要照顧長輩或下一代。',C('儲備首期，建立自己的家庭住所',{wealth:-Math.min(1800,Math.max(300,s.wealth*.08)),happy:5,relation:5,stress:4},'你建立較獨立的家庭住所，也要承擔長期住屋負擔。','家庭',{home:2,family:{homeOwnership:true},personality:{discipline:3}}),C('維持租住或與家人互助，先累積資源',{stress:-3,relation:4,will:2},'你保留流動性與彈性，按共同需要生活。','安穩',{home:1,personality:{caution:3},household:{support:4}}),{major:true,once:true,weight:7,npcId:p.id});
  if(a>=20&&a<60&&parents.length&&h.expectation>67)E('adult-family-tradition','家庭','家庭習俗與個人選擇','家人重視「'+h.value+'」，逢'+h.custom+'希望你參與團聚。但你的工作與生活方式已有改變。',C('和家人協商兼顧傳統及時間的安排',{relation:5,empathy:4,stress:1},'你在家庭連結與個人生活之間建立新的共識。','家庭',{household:{support:4},personality:{care:3}}),C('清楚表達自己的選擇，保留自我空間',{will:5,happy:2,relation:-1},'你練習維持界線，也尊重家人的選擇。','獨立',{personality:{independent:4}}),{weight:7});
  const minor=s.npcs.find(x=>x.alive&&x.relation==='子女'&&x.months>=36&&x.months<216);
  if(minor)E('parent-child-'+Math.floor(minor.months/48),'家庭','下一代的成長',minor.name+'正在'+(minor.months<72?'學習玩耍與表達':minor.months<156?'發展學校生活與興趣':'建立自己的價值觀')+'。你也需要兼顧工作、情緒及休息。',C('聆聽孩子的想法並給予選擇空間',{empathy:5,relation:7,stress:2},'孩子感受到支持，家庭逐步建立信任。','家庭',{personality:{care:4}}),C('建立清晰生活規律及共同商議的界線',{will:3,relation:5,stress:-1},'照顧責任逐步變得可持續。','合作',{personality:{discipline:3,care:2}}),{weight:9,npcId:minor.id});
 }
 if(stage==='中年'){
  E('midlife','心理','中年危機：我還想成為誰？','你回望自己的工作、家庭及夢想，有些已實現，有些在生活責任中擱置。你對下一階段的身份感到不確定。',C('重新發掘興趣或轉換生活重心',{happy:7,stress:-4,wealth:-160},'你重新認識工作及照顧者身份以外的自己。','探索',{interest:pick(s,['旅行文化','創作與閱讀','社區服務','戶外活動']),personality:{curiosity:4,independent:3}}),C('與重要的人反思現有生活，建立新目標',{empathy:5,happy:5,relation:5},'你重新理解生活意義，為未來訂立更貼近自己的方向。','家庭',{personality:{care:4,resilience:3}}),{major:true,once:true,weight:10});
  if(f.emptyNest&&s.month-f.emptyNest.month<48){let child=s.npcs.find(x=>x.id===f.emptyNest.id);E('empty-nest-'+f.emptyNest.id,'家庭','孩子搬出後的家',(child?.name||'孩子')+'已建立獨立生活，家中少了一個熟悉身影。你開始思考自己的新生活。',C('支持孩子自主，建立自己的新日常',{happy:5,will:4,relation:4},'你保持與子女的連結，也開始發展個人生活。','獨立',{family:{emptyNest:null},personality:{independent:4,resilience:3}}),C('與子女協商固定聯繫和相聚方式',{relation:7,empathy:4,stress:-2},'你們以新的方式維持家庭連結，不必同住也能互相支持。','家庭',{family:{emptyNest:null},personality:{care:4}}),{major:true,urgent:true,once:true,weight:12,npcId:child?.id});}
  if(a>=48&&!w.retirementPlan)E('mid-retirement','財富','退休離我還有多遠','多年工作已累積 '+w.contributionMonths+' 個月的退休繳費紀錄，預計退休月收入 '+fmt(w.pension)+' CR。你需要考慮未來開支。',C('建立較穩定的退休儲備及生活預算',{wealth:-180,will:4,stress:-2},'你建立退休計劃及額外儲備。','節制',{work:{retirementPlan:true,pension:30},personality:{caution:3,discipline:3}}),C('保持彈性，先處理現時家庭與生活需要',{happy:3,relation:4},'你選擇保留當下資源，日後仍會重新評估退休安排。','家庭',{work:{retirementPlan:true},personality:{care:3}}),{major:true,once:true,weight:8});
 }
 if(stage==='晚年'){
  E('old-health','健康','身體變化與生活自主','年歲漸長，你的健康狀況為 '+Math.round(s.stats.health)+'。你希望在需要支援時仍保持生活自主。',C('與家人及專業人員商議適合的照顧安排',{health:6,stress:-5,wealth:-160},'你建立較可靠的生活支援與日常節奏。','健康',{family:{carePlan:'專業及家人支援'},personality:{resilience:3}}),C('在安全及能力範圍內保持活動與自主',{health:4,happy:4,will:4},'你維持對自己生活的掌控，並留意何時需要協助。','獨立',{family:{carePlan:'保留自主及支援網絡'},personality:{independent:3}}),{major:s.stats.health<52&&!s.used['v3-old-health'],weight:9});
  if(s.role==='退休'||a>=67)E('old-finance','財富','退休後的開支','退休生活的收入與過往不同。目前資產 '+fmt(s.wealth)+' CR，退休估計月收入 '+fmt(w.pension)+' CR。生活重心和住屋需要也會改變。',C('調整生活開支，尋找適合的公共支援',{wealth:120,stress:-4,will:3},'你重新建立生活預算及可負擔的日程。','節制',{personality:{discipline:3,caution:2}}),C('與家人商議互助及分擔支援',{relation:6,empathy:4,stress:-2},'你與親人和社區建立更穩定的支援方式。','家庭',{personality:{care:4}}),{major:s.wealth<800&&!s.used['v3-old-finance'],weight:8});
  E('old-identity','心理','不再被職業定義','曾經的職業和家庭責任不再佔據每天大部分時間。你在思考：當這些角色改變，我是誰？',C('參與社區、傳承自己的經驗',{reputation:5,empathy:5,happy:5},'你發現人生價值並不止於職位和收入。','傳承',{interest:'社區傳承',personality:{care:3,social:3}}),C('整理日記及發展一直想嘗試的興趣',{happy:7,will:4},'你重新認識自己，按個人喜好建立新的生活節奏。','創作',{interest:'回憶與創作',personality:{independent:3,curiosity:2}}),{major:true,once:true,weight:8});
  if(f.emptyNest&&s.month-f.emptyNest.month<48){let child=s.npcs.find(x=>x.id===f.emptyNest.id);E('elder-nest-'+f.emptyNest.id,'家庭','空巢之後',(child?.name||'子女')+'已離家生活，你希望保持親情，也可以發展自己的晚年生活。',C('安排固定相聚但尊重子女自主',{relation:6,empathy:3,happy:3},'家人有自己的生活，仍維持有意義的聯繫。','家庭',{family:{emptyNest:null},personality:{care:4}}),C('擴展社區朋友和獨立生活支援',{happy:5,stress:-3,will:3},'你逐步擴大支援網絡，晚年也有新開始。','獨立',{family:{emptyNest:null},personality:{social:3,independent:2}}),{major:true,urgent:true,weight:10});}
 }
 if(a>=8&&s.city!==s.birthCity)E('cross-culture-'+s.locIdx,'社交','在不同文化中找到位置','你在'+s.birthCity+'的家庭習慣與'+s.city+'新社區的「'+LOCAL_CULTURE[s.locIdx%LOCAL_CULTURE.length][0]+'」有不同之處。你不需要放棄自己的背景才能融入。',C('認識新社區的活動並分享家庭習慣',{empathy:4,happy:3,relation:3},'你在尊重彼此文化的過程中建立新的連結。','社群',{personality:{social:3,care:3},interest:'多元文化'}),C('保留自己的傳統，按舒適程度逐步適應',{will:4,stress:-2},'你建立了熟悉的生活節奏，也保留逐步理解新環境的空間。','獨立',{personality:{independent:3,resilience:2}}),{weight:7,once:true});
 const inc=q.incident;
 if(inc&&inc.direct&&!inc.answered){
  const minor=a<=3,student=a>=6&&(a<18||k.enrolled),affected=minor?'照顧者需重新安排住處及照顧':student?'學校與課程安排可能改變':a>=65?'照顧支援、財務安全與日常交通需要重新安排':'工作、家庭、居所及收入需要重新安排';
  let body=inc.text+' 你現在位於'+s.city+'，'+affected+'。';
  const basic=C(a<=3?'家人優先建立安全的日常與互助安排':'優先建立安全生活、支援與應急預算',{health:4,stress:-5,empathy:4,wealth:a<18?0:-120},'你和身邊的人建立較可靠的生活支援，逐步適應重建。','家庭',{recoverIncident:'互助及生活保障',household:{support:5,security:6},personality:{care:3,resilience:2},school:student?{attendance:5}:{}});
  let alternate;
  if(['war','nuclear','typhoon','quake','heat'].includes(inc.key)){
   let dest=rnd(s,0,locs.length-1);if(dest===s.locIdx)dest=(dest+1)%locs.length;
   alternate=C((a<=3?'由家人安排暫時遷往':'嘗試遷往')+locs[dest][0]+'，重新建立生活',{wealth:a<18?0:-240,stress:3,will:5,skill:2},'遷徙改變了生活網絡，新的社區帶來不同的教育、工作及支持。','遷居',{move:dest,familyMove:a<18,recoverIncident:'跨區遷徙及重建',home:1,household:{assets:a<18?-180:0},school:student?{attendance:-4,belonging:-5}:{},personality:{resilience:4,independent:3}});
  }else if(['ai','aifail'].includes(inc.key))alternate=C(student?'改用新學習工具或重新安排課程':a<4?'家人調整照顧方式及科技依賴':'投入技能轉型與人機協作學習',{skill:7,education:student?4:2,stress:2,wealth:a<18?0:-120},'你在變化中累積新的適應能力，也重新理解科技在生活中的角色。','探索',{recoverIncident:'技能轉型及科技適應',work:{training:a>=18?1:0},personality:{curiosity:4,resilience:2}});
  else if(inc.key==='pandemic')alternate=C(student?'與學校協商彈性學習並保持連結':'調整工作或家庭日程，維持遠距社交與支援',{health:3,skill:3,stress:-3,relation:3},'你透過彈性安排保持學習、人際或工作連結。','合作',{recoverIncident:'彈性安排與遠距支援',school:student?{attendance:7}: {},personality:{resilience:3,care:2}});
  else alternate=C('了解不同觀點，以合適方式參與社區對話',{empathy:6,will:4,reputation:2,stress:2},'你更理解社會中不同的需要及價值，並按自己的情況維持生活。','社群',{recoverIncident:'對話及社區參與',personality:{care:3,independent:3}});
  E('world-'+inc.key+'-'+inc.month,'世界',inc.name+'：命運轉折',body,basic,alternate,{major:true,urgent:true,weight:28});
 }
 return events;
}

// Historical scenarios also include the expanded fictional global and local shocks.
for(const x of STORY_SHOCKS)CRISES.push([x.name,x.text,x.impact,x.label]);
/* V4 — deliberate life strategy.  All market figures and people are fictional. */
const PROGRAMMES=[
 {name:'資訊科技與人工智能',min:72,fee:104,sector:'科技',desc:'軟件、資料、自主系統與數碼服務',jobs:/資料|數碼|遊戲|協作|機械人|自動化|倫理審核/},
 {name:'工程與自動化',min:68,fee:100,sector:'工程',desc:'基建、能源、機械及設施維護',jobs:/維修|工程|能源|技術員|建築/},
 {name:'醫療與健康照護',min:70,fee:98,sector:'照護',desc:'醫療支援、復康、照護及人口老化',jobs:/醫療|照護|照顧|健康/},
 {name:'教育與社會科學',min:62,fee:75,sector:'公共服務',desc:'教育、社會研究、社區與公共服務',jobs:/教育|社區|社會|公共|照護/},
 {name:'商業管理與物流',min:57,fee:76,sector:'商業',desc:'企業服務、物流、營運及管理',jobs:/商業|物流|調度|小店|顧問/},
 {name:'藝術與媒體設計',min:54,fee:70,sector:'創意',desc:'設計、數碼媒體、創作及文化',jobs:/設計|創作|藝術|策展|敘事|配音/},
 {name:'生態與環境科學',min:60,fee:80,sector:'環境',desc:'水資源、氣候適應及生態修復',jobs:/生態|水資源|園藝|氣象|農業|環境/},
 {name:'食品與農業科技',min:53,fee:68,sector:'食品',desc:'食品技術、農業與資源供應',jobs:/食品|農業|園藝/},
 {name:'語言及跨文化研究',min:55,fee:67,sector:'文化',desc:'跨文化溝通、內容及社區服務',jobs:/教育|策展|敘事|社區|顧問/},
 {name:'公共政策與城市規劃',min:64,fee:78,sector:'公共服務',desc:'公共治理、社會發展及城市重建',jobs:/規劃|公共|社會|建築|社區/}
];
function sectorDemand(s,sector){
 const {tech,economy,stability,climate}=s.world,a=age(s),year=s.birthYear+a,inc=s.story?.incident?.key;
 const values={
  科技:tech*.65+economy*.27+7-(inc==='aifail'?18:0)+(inc==='ai'?15:0),
  工程:tech*.32+economy*.29+(100-climate)*.26+12,
  照護:48+Math.min(12,(year-2027)/16)+(100-stability)*.12+tech*.14+(inc==='pandemic'?14:0),
  公共服務:37+(100-stability)*.28+economy*.20+(inc==='ideology'?12:0),
  商業:economy*.77+stability*.15+5-(inc==='war'?10:0),
  創意:39+economy*.31+tech*.12-(inc==='ai'?14:0),
  環境:35+(100-climate)*.50+tech*.12+(inc==='heat'||inc==='typhoon'?10:0),
  食品:40+(100-climate)*.28+economy*.17+(inc==='heat'?8:0),
  文化:36+stability*.25+economy*.23
 };
 return clamp(Math.round(values[sector]??(economy+tech+stability)/3),0,100);
}
function marketForecast(s){return PROGRAMMES.map(x=>({name:x.name,sector:x.sector,demand:sectorDemand(s,x.sector),min:x.min,fee:x.fee,desc:x.desc}));}
function jobDemand(s,job){const list=PROGRAMMES.filter(x=>x.jobs.test(job));return list.length?Math.round(list.reduce((n,x)=>n+sectorDemand(s,x.sector),0)/list.length):Math.round((s.world.economy+s.world.stability)/2);}
const strategyAge=s=>age(s)>=13;
function initStrategy(s){
 if(s.strategy?.version===4)return;
 s.strategy={version:4,month:s.month,points:strategyAge(s)?3:0,used:[],total:0,history:[],exam:null,examRetake:false,romance:{crushId:null,partnerId:null,trust:65,shared:[],intimate:false,lastDate:-999,affair:null,conflict:null,marriagePreference:'未決定',lastProposal:-999},family:{preference:'未決定',plan:null,careMode:'分擔與界線',careLast:-999},pets:[],petSerial:0,work:{key:null,bossId:null,peerId:null,performance:58,boss:60,team:62,integrity:75,culture:'未知',rumor:null,review:null,search:0},counts:{},planMood:'平衡'};
 const partner=getPartner(s);if(partner){s.strategy.romance.partnerId=partner.id;s.strategy.romance.trust=clamp(partner.close,40,88);}
}
function strategyReady(s){return !!s?.active&&strategyAge(s)&&!s.pending}
function resetStrategyMonth(s){const v=s.strategy;if(v.month!==s.month){v.month=s.month;v.points=strategyAge(s)?3:0;v.used=[]}}
const npcById=(s,id)=>s.npcs.find(p=>p.id===id&&p.alive)||null;
const adjustNPC=(p,n)=>{if(p&&p.alive)p.close=clamp(p.close+n)};
const adultCouple=(s,p=getPartner(s))=>age(s)>=18&&!!p&&p.months>=216;
function currentWork(s){return age(s)>=18&&s.income>0&&s.role!=='退休'&&!s.story.school.enrolled;}
function syncRomance(s){
 const v=s.strategy.romance,p=getPartner(s);
 if(p&&v.partnerId!==p.id){v.partnerId=p.id;v.trust=clamp(p.close+3,42,88);v.shared=[];v.intimate=false;v.lastDate=s.month;v.affair=null;v.conflict=null;v.crushId=null;v.marriagePreference='未決定';v.lastProposal=-999;}
 else if(!p&&v.partnerId){v.partnerId=null;v.trust=50;v.shared=[];v.intimate=false;v.affair=null;v.conflict=null;}
 const crush=npcById(s,v.crushId);if(v.crushId&&(!crush||crush.relation!=='朋友'||!romancePeer(s,crush)))v.crushId=null;
}
function syncWork(s){
 const w=s.strategy.work;
 if(!currentWork(s)){if(w.key){for(const id of [w.bossId,w.peerId]){const p=npcById(s,id);if(p&&['上司','同事'].includes(p.relation))p.relation='前同事';}w.key=null;w.bossId=null;w.peerId=null;}return;}
 const key=s.role+'@'+s.life.lastJobChange;
 if(w.key!==key||!npcById(s,w.bossId)||!npcById(s,w.peerId)){
  for(const id of [w.bossId,w.peerId]){const p=npcById(s,id);if(p&&['上司','同事'].includes(p.relation))p.relation='前同事';}
  const boss=npc(s,'上司',clamp(age(s)+rnd(s,3,19),23,69),rnd(s,48,73)),peer=npc(s,'同事',clamp(age(s)+rnd(s,-7,8),18,68),rnd(s,48,76));
  boss.job='主管 · '+s.role;peer.job=s.role;s.npcs.push(boss,peer);
  Object.assign(w,{key,bossId:boss.id,peerId:peer.id,performance:clamp(50+s.stats.skill*.18+s.career*.10),boss:boss.close,team:peer.close,integrity:clamp(w.integrity||75),culture:pick(s,['講求成果','重視合作','階級分明','鼓勵自主','競爭激烈']),rumor:null,review:null,search:0});
  log(s,'身邊','加入新的工作團隊',boss.name+'為你的上司，'+peer.name+'是同事。',true);
 }
}
function romancePeer(s,p){const a=age(s),b=Math.floor(p.months/12);return p.alive&&p.relation==='朋友'&&p.city===s.city&&(a<18?b>=13&&b<18&&Math.abs(a-b)<=2:b>=18&&Math.abs(a-b)<=Math.max(5,Math.floor(a*.20)));}
function newCrush(s){
 const r=s.strategy.romance,pool=s.npcs.filter(p=>romancePeer(s,p)&&p.id!==r.crushId);
 let p=pool.length?pick(s,pool):null;
 if(!p){const a=age(s),b=a<18?clamp(a+rnd(s,-1,1),13,17):clamp(a+rnd(s,-3,3),18,105);p=npc(s,'朋友',b,rnd(s,44,73));if(a<18)p.job='學生';const gender=addFriendCandidate(s).gender;p.gender=gender;s.npcs.push(p);log(s,'身邊','認識'+p.name,'在生活圈中建立新的朋友關係。');}
 r.crushId=p.id;return p;
}
function beginDating(s,p){
 if(!p||!romancePeer(s,p)||getPartner(s))return false;
 const r=s.strategy.romance,person=s.story.personality;
 const prob=clamp(.24+p.close*.006+(person.social-50)*.003+(person.care-50)*.002,.20,.88);
 if(!chance(s,prob)){s.stats.happy=clamp(s.stats.happy-3);p.close=clamp(p.close+1);r.crushId=null;return false;}
 p.relation='伴侶';p.close=clamp(p.close+9);s.life.lastPartner=s.month;s.life.married=false;s.life.widowed=false;syncRomance(s);s.stats.happy=clamp(s.stats.happy+5);return true;
}
function strategyHistory(s,title,body,group='策略',count=true){
 const v=s.strategy;
 if(count){v.total++;v.counts[title]=(v.counts[title]||0)+1;}
 v.history.unshift({date:date(s),age:age(s),title,body,group});if(v.history.length>90)v.history.pop();
 journal(s,title,body,'策略');log(s,'個人',title,body,false);
 writeDiary(s,'choice',{title,group},{label:title,outcome:body,tag:group});
}
function petMonthlyCost(s){return (s.strategy?.pets||[]).filter(p=>p.alive).reduce((n,p)=>n+p.monthly,0);}
function familyPlan(s,route){
 const f=s.strategy.family,p=getPartner(s);if(!adultCouple(s,p)||f.plan||age(s)>56||p.close<60)return false;
 const prob=clamp(.35+(p.close-60)*.01+(s.strategy.romance.trust-50)*.005,.25,.9);
 if(!chance(s,prob))return false;
 f.plan={route,due:s.month+(route==='領養／迎接子女'?6:9),partnerId:p.id};f.preference='希望有子女';return true;
}
function birthPlanned(s){const f=s.strategy.family,plan=f.plan;if(!plan||s.month<plan.due)return;const p=npc(s,'子女',0,94);p.months=0;s.npcs.push(p);f.plan=null;s.stats.happy=clamp(s.stats.happy+5);s.stats.stress=clamp(s.stats.stress+5);log(s,'身邊','家庭迎來'+p.name,plan.route+'的家庭計劃已完成，新的家庭成員加入生活。',true);journal(s,'家庭新成員',p.name+'需要持續照顧和家庭資源。','里程碑');}
function strategyActions(s){
 const v=s.strategy,a=age(s),p=getPartner(s),r=v.romance,w=v.work,school=s.story.school,f=v.family,parents=s.npcs.filter(x=>x.alive&&/父母|照顧者/.test(x.relation));
 const result=[];
 const add=(id,group,title,desc,cost=0,points=1,extraReason='')=>{
  let reason=extraReason||(!strategyReady(s)?'目前不能執行':v.used.includes(id)?'本月已執行':v.points<points?'行動點不足':cost>0&&s.wealth<cost?'資產不足':'');
  result.push({id,group,title,desc,cost,points,enabled:!reason,reason});
 };
 if(!strategyAge(s))return result;
 if(a<=17||school.enrolled){
  add('study','學習','集中溫習','成績、教育經驗提升；壓力增加。',0,1);
  add('study-peer','學習','與同學共同溫習','成績、校園歸屬感及合作能力提升。',0,1);
  add('skill','學習','專項技能練習','技能與學科能力提升，消耗少量資源。',a<18?8:45,1);
  if(a>=15&&a<18)add('exam-prep','學習','公開試模擬練習','提高公開試準備度與成績；需要較多精力。',0,2);
  if(a>=18&&school.enrolled){add('campus-job','學習',school.partTime?'減少兼職時間':'開始彈性兼職',school.partTime?'停止每月兼職收入，減少壓力。':'其後每月約有 145 CR 兼職收入；增加壓力。',0,1);add('intern','學習','申請短期實習','增實習紀錄、職場經驗及少量收入，可能被拒。',0,2);}
 }
 if(!p&&a>=13){
  const crush=npcById(s,r.crushId);
  if(!crush)add('crush','感情','認識心動對象','根據性格及社交圈認識合適同齡／成年朋友，開始暗戀。',0,1);
  else{add('crush-talk','感情','與'+crush.name+'相處','增加熟悉與好感，關係不必立即變成戀愛。',0,1);add('confess','感情','向'+crush.name+'表達好感','嘗試在雙方同意下拍拖；可能被婉拒。',0,1);add('crush-letgo','感情','放下暗戀','重新專注自己的生活，清除暗戀對象。',0,1);}
  add('friends','感情','與朋友相聚','增加人際連結及幸福感，保持個人生活。',a<18?5:25,1);
 }else if(p){
  const cost=a<18?12:95;
  add('date','感情','安排約會活動','外出用餐、看電影或參加活動；親密度及信任可能提升。',cost,1);
  add('experience','感情',a<18?'參加共同的學校活動':'安排週末共同體驗','較高時間及金錢開支，可留下共同回憶、增進信任。',a<18?20:220,2);
  add('shared','感情','共同發展興趣','累積共同興趣、親密度及技能。',a<18?8:55,1);
  add('talk','感情','深入溝通及理解','免費；改善信任、關係與長期磨合。',0,1);
  add('quiet-date','感情','低成本陪伴','一起散步、聊天或分享日常，保持關係而不增加太多開支。',0,1);
  add('space','感情','保留個人空間','減少壓力，維持界線；過度疏離可能降低親密度。',0,1);
  if(adultCouple(s,p)){
   if(!s.life.married&&!r.intimate)add('intimacy','感情','商議婚前親密關係','非露骨成年劇情；雙方自願及有準備時才發展，拒絕不懲罰。',0,1);
   if(!r.affair&&!r.conflict)add('affair','感情','背着伴侶發展曖昧關係','高風險分支：信任下降；可能被揭發，影響聲望、朋友及婚姻。',0,2);
   if(!s.life.married){add('propose','家庭','商議結婚','需要成年伴侶同意、較高信任及親密度；成功後成立婚姻。',280,2,p.close<65||r.trust<60?'關係尚未穩定':s.month-r.lastProposal<6?'近期已商議過':'');if(r.marriagePreference!=='暫不結婚')add('no-marriage','家庭','暫不結婚','保留伴侶生活，未來不會頻繁收到結婚事件。',0,1);else add('yes-marriage','家庭','重新考慮結婚','重新開放合適的結婚機會。',0,1);}
  }
  add('breakup','感情',s.life.married?'商議分開／離婚':'結束戀愛關係','結束關係及共同生活，可能帶來失落、壓力和人際變化。',s.life.married?140:0,2);
 }
 if(a>=18){
  if(adultCouple(s,p)&&a<=56&&!f.plan&&s.npcs.filter(x=>x.relation==='子女').length<4){
   const reason=p.close<60||r.trust<55?'需要較穩定的關係':'';
   add('children','家庭','共同計劃迎接子女','需雙方同意；約 9 個月後家庭增加成員，往後每月增加照顧開支。',360,2,reason);
   add('adopt-child','家庭','考慮領養／其他家庭規劃','需雙方同意；約 6 個月後迎接子女，為虛構未來簡化流程。',420,2,reason);
  }
  if(f.preference!=='暫不生育'&&!f.plan)add('childfree','家庭','暫不生育／選擇無子女生活','設定個人生涯偏好，可日後更改；減少生育事件。',0,1);
  else if(f.preference==='暫不生育'&&!f.plan)add('reconsider-child','家庭','重新考慮子女計劃','重新開放家庭規劃選項。',0,1);
  const children=s.npcs.filter(x=>x.alive&&x.relation==='子女'&&x.months<216);
  if(children.length)add('child-time','家庭','陪伴及照顧子女','子女關係改善，建立家庭連結；使用行動點。',30,1);
  if(parents.length){
   if(f.careMode!=='保持自主')add('family-boundary','家庭','與原生家庭建立界線','協商分工，減少主角被要求長期照顧的事件；家人關係短期可能有變。',0,1);
   else add('family-share','家庭','重新商議分擔照顧','保留個人選擇，恢復有限的家庭互助。',0,1);
   add('visit','家庭','主動探望或聯絡家人','可選而非強制；維持親情。',0,1);
   add('family-money','家庭','提供一次經濟支援','個人資產減少、家庭資源及關係增加。',100,1);
  }
  const pets=v.pets.filter(p=>p.alive);
  if(pets.length<2){add('cat','寵物','領養貓咪','一次領養費，再每月約 45 CR 照顧開支。',160,2);add('dog','寵物','領養狗狗','一次領養費，再每月約 70 CR 照顧開支。',240,2);}
  if(pets.length){add('pet-time','寵物','照顧及陪伴寵物','提高寵物親密度及幸福感。',0,1);add('pet-health','寵物','安排寵物健康檢查','改善健康及照顧狀態；一次開支。',65,1);}
 }
 if(currentWork(s)){
  add('work-boundary','事業','維持關係但拒絕不合理要求','表達工作界線；降低壓力，上司反應取決於工作文化、表現及關係。',0,1);
  add('work-bear','事業','暫時承受工作壓力','短期可能維持上司關係及表現；壓力增加。',0,1);
  add('work-team','事業','協助同事完成共同任務','團隊關係、聲望及工作經驗上升，佔用精力。',0,1);
  add('work-feedback','事業','與上司討論表現及發展','提高工作表現、信任及升遷機會。',0,1);
  add('work-train','事業','主動進修與提升技能','增加職涯及技能，花費金錢和較多行動點。',180,2);
  if(!w.rumor&&!w.review)add('work-slander','事業','中傷同事以爭取個人利益','高風險虛構選擇：短期或有優勢，團隊信任及信用下降，可能遭調查。',0,2);
  add('work-network','事業','建立業界人脈及轉職準備','增加求職準備度，可能提早獲得新工作邀請。',25,1);
 }else if(a>=18&&!school.enrolled&&s.role!=='退休')add('job-search','事業','主動尋找工作','提高求職準備，縮短下一次工作機會等待時間。',0,1);
 add('rest','生活','保留休息時間','適度減壓、改善健康及情緒，不花錢。',0,1);
 add('hobby','生活','培養個人興趣','增加技能與幸福感，保留不依附感情及工作的生活。',a<18?4:30,1);
 return result;
}
function performStrategy(s,id){
 if(!s?.strategy||!strategyReady(s))return {ok:false,message:'請先完成目前事件或開始人生。'};
 resetStrategyMonth(s);syncRomance(s);syncWork(s);
 const v=s.strategy,action=strategyActions(s).find(x=>x.id===id);if(!action||!action.enabled)return {ok:false,message:action?.reason||'目前不適合執行此行動。'};
 const a=age(s),r=v.romance,f=v.family,w=v.work,k=s.story.school,p=getPartner(s),parents=s.npcs.filter(x=>x.alive&&/父母|照顧者/.test(x.relation)),pets=v.pets.filter(p=>p.alive);
 const trust=n=>r.trust=clamp(r.trust+n),close=n=>adjustNPC(p,n),happy=n=>s.stats.happy=clamp(s.stats.happy+n),stress=n=>s.stats.stress=clamp(s.stats.stress+n),statGain=(key,n)=>s.stats[key]=clamp(s.stats[key]+n),schoolGrade=n=>k.grade=clamp(k.grade+n);
 v.points-=action.points;v.used.push(id);s.wealth=clamp(s.wealth-action.cost,-500000,1e8);
 let msg='';
 switch(id){
 case 'study':schoolGrade(3);s.education=clamp(s.education+2);stress(3);msg='你集中溫習，成績上升，亦感到一些壓力。';break;
 case 'study-peer':schoolGrade(2);k.belonging=clamp(k.belonging+4);statGain('empathy',2);stress(-1);msg='共同學習提升成績及校園歸屬感。';break;
 case 'skill':statGain('skill',4);schoolGrade(2);s.education=clamp(s.education+2);msg='你投入專項練習，學習能力有所改進。';break;
 case 'exam-prep':schoolGrade(5);v.examPrep=clamp((v.examPrep||0)+3,0,14);stress(5);msg='完成模擬練習；公開試準備度提升，壓力增加。';break;
 case 'campus-job':k.partTime=!k.partTime;stress(k.partTime?4:-4);msg=k.partTime?'開始彈性兼職，每月收入增加。':'減少兼職，保留時間及精力。';break;
 case 'intern':if(chance(s,.55+k.grade*.003)){k.internships++;s.wealth+=90;s.career=clamp(s.career+5);statGain('skill',3);stress(2);msg='獲得短期實習，累積履歷、收入及職場經驗。';}else{stress(2);msg='這次實習申請未成功，你累積了申請經驗。';}break;
 case 'crush':{const c=newCrush(s);happy(2);msg='你對'+c.name+'產生好感，仍未公開表達。';break;}
 case 'crush-talk':{const c=npcById(s,r.crushId);adjustNPC(c,7);statGain('empathy',2);happy(2);msg='與'+c.name+'相處，彼此更加熟悉。';break;}
 case 'confess':{const c=npcById(s,r.crushId);if(beginDating(s,c))msg='雙方同意開始拍拖：'+c.name+'成為伴侶。';else msg='對方未準備好交往，你尊重對方選擇並保留友誼。';break;}
 case 'crush-letgo':r.crushId=null;stress(-3);msg='你放下暗戀，保留個人生活及其他可能。';break;
 case 'friends':{const friends=s.npcs.filter(x=>x.alive&&x.relation==='朋友');if(friends.length)adjustNPC(pick(s,friends),5);else addFriend(s,'朋友',a);happy(4);msg='相聚令你感到有連結。';break;}
 case 'date':if(chance(s,.68+p.close*.002)){close(8);trust(4);happy(4);r.lastDate=s.month;msg='約會愉快，親密度與信任增加。';}else{close(2);stress(2);msg='活動有些分歧，仍留下共同生活的經驗。';}break;
 case 'experience':{const x=pick(s,a<18?['學校嘉年華','社團表演','球賽','共同完成展覽']:['短途旅行','手作工作坊','音樂會','戶外健行','地方節慶']);if(chance(s,.65+r.trust*.002)){close(12);trust(6);happy(6);r.lastDate=s.month;msg='你們一起參加「'+x+'」，留下深刻的回憶。';}else{close(3);stress(3);msg='「'+x+'」的安排沒有預期順利，你們仍嘗試理解彼此。';}break;}
 case 'shared':{const interests=['戶外散步','音樂與演出','共同烹飪','閱讀與電影','科技與創作','運動與桌遊','社區活動'];const x=pick(s,interests.filter(x=>!r.shared.includes(x)).length?interests.filter(x=>!r.shared.includes(x)):interests);if(!r.shared.includes(x))r.shared.push(x);s.story.interests[x]=Math.min(30,(s.story.interests[x]||0)+1);close(6);trust(3);statGain('skill',2);msg='你們共同發展「'+x+'」，彼此有更多連結。';break;}
 case 'talk':close(4);trust(7);stress(-3);statGain('empathy',2);msg='你們聆聽彼此的需要及界線，信任有所修復。';break;
 case 'quiet-date':close(4);trust(3);happy(3);r.lastDate=s.month;msg='你們低成本相處，共享日常。';break;
 case 'space':stress(-6);trust(2);close(p.close<55?-1:0);msg='在共同商議下保留個人空間，壓力減少。';break;
 case 'intimacy':if(adultCouple(s,p)&&chance(s,clamp(.34+r.trust*.005,.30,.88))){r.intimate=true;trust(3);close(3);msg='雙方成年、自願且準備好，決定發展親密關係並尊重彼此界線。';}else{trust(2);msg='一方未準備好，雙方尊重決定，維持原有相處方式。';}break;
 case 'affair':r.affair={month:s.month,partnerId:p.id};trust(-14);close(-5);stress(6);statGain('reputation',-3);msg='你背着伴侶建立曖昧關係，信任下降；事情可能在往後被揭發。';break;
 case 'propose':r.lastProposal=s.month;if(adultCouple(s,p)&&chance(s,clamp(.32+p.close*.004+r.trust*.003,.25,.92))){s.life.married=true;r.marriagePreference='已婚';close(8);trust(6);happy(5);msg='雙方同意結婚，開始共同家庭生活。';log(s,'身邊','你與'+p.name+'結婚','共同生活正式展開。',true);}else{s.wealth+=action.cost-30;trust(1);msg='對方暫未準備好結婚，保留關係；只花了 30 CR 商議與活動開支。';}break;
 case 'no-marriage':r.marriagePreference='暫不結婚';s.life.lastMarriage=s.month;msg='你選擇暫不結婚，保持現有伴侶生活。';break;
 case 'yes-marriage':r.marriagePreference='未決定';msg='你願意重新考慮結婚。';break;
 case 'breakup':p.relation='昔日伴侶';adjustNPC(p,-18);s.life.married=false;s.life.widowed=false;s.life.lastPartner=s.month;happy(-6);stress(-1);syncRomance(s);msg='你們結束關係，重新建立個人生活。';break;
 case 'children':case 'adopt-child':if(familyPlan(s,id==='children'?'共同家庭規劃':'領養／迎接子女')){happy(4);stress(3);msg='雙方共同同意家庭計劃，預計於 '+date(s,f.plan.due-s.month)+' 迎接新成員。';}else{s.wealth+=action.cost-20;msg='雙方未能取得共識，先保持現有生活；只花了 20 CR 討論及準備。';}break;
 case 'childfree':f.preference='暫不生育';msg='你設定暫不生育／無子女生活的偏好。';break;
 case 'reconsider-child':f.preference='未決定';msg='你重新開放將來的子女計劃。';break;
 case 'child-time':for(const c of s.npcs.filter(x=>x.alive&&x.relation==='子女'&&x.months<216))adjustNPC(c,5);happy(4);stress(-1);msg='陪伴子女，家庭連結有所增加。';break;
 case 'family-boundary':f.careMode='保持自主';for(const parent of parents)adjustNPC(parent,-1);stress(-4);statGain('will',2);msg='協商照顧界線，家庭需求主要由共同支援安排處理。';break;
 case 'family-share':f.careMode='分擔與界線';msg='恢復合適的有限家庭互助。';break;
 case 'visit':for(const parent of parents)adjustNPC(parent,4);happy(2);msg='主動與家人保持聯繫。';break;
 case 'family-money':s.story.household.assets=clamp(s.story.household.assets+100,-50000,1e7);for(const parent of parents)adjustNPC(parent,3);msg='為家人提供一次可負擔的經濟支援。';break;
 case 'cat':case 'dog':{const type=id==='cat'?'貓咪':'狗狗',name=pick(s,['小滿','星星','豆豆','晴晴','阿福','小橘','雪球','波子','米米','小海']);v.pets.push({id:++v.petSerial,name,type,adopted:s.month,months:rnd(s,3,30),monthly:id==='cat'?45:70,health:rnd(s,80,96),bond:65,alive:true,life:rnd(s,id==='cat'?144:120,id==='cat'?222:192),lastCare:s.month});happy(5);msg='領養'+type+'「'+name+'」，每月照顧開支增加。';break;}
 case 'pet-time':for(const pet of pets){pet.bond=clamp(pet.bond+7);pet.health=clamp(pet.health+1);pet.lastCare=s.month;}happy(5);stress(-3);msg='陪伴寵物，關係與情緒有所改善。';break;
 case 'pet-health':for(const pet of pets){pet.health=clamp(pet.health+8);pet.bond=clamp(pet.bond+2);pet.lastCare=s.month;}msg='你安排寵物健康支援。';break;
 case 'work-boundary':{const supportive=w.culture==='重視合作'||w.culture==='鼓勵自主',accepted=chance(s,clamp(.40+(w.boss-50)*.006+(w.performance-50)*.004+(supportive?.15:-.06)+s.stats.will*.001,.12,.92));stress(-7);statGain('will',3);if(accepted){w.boss=clamp(w.boss+3);w.performance=clamp(w.performance+2);msg='你清楚表達工作界線，上司接受協商，工作關係保持良好。';}else{w.boss=clamp(w.boss-5);w.performance=clamp(w.performance-1);msg='上司不完全接受，你保留界線，但管理關係有所受壓。';}break;}
 case 'work-bear':w.boss=clamp(w.boss+4);w.performance=clamp(w.performance+3);stress(8);msg='短期維持上司關係，長期壓力累積。';break;
 case 'work-team':w.team=clamp(w.team+8);w.performance=clamp(w.performance+3);statGain('reputation',3);s.career=clamp(s.career+2);stress(2);msg='共同完成任務，團隊信任與職涯經驗增加。';break;
 case 'work-feedback':w.boss=clamp(w.boss+5);w.performance=clamp(w.performance+5);s.career=clamp(s.career+2);stress(1);msg='你取得工作回饋，表現及上司信任提高。';break;
 case 'work-train':w.performance=clamp(w.performance+6);s.story.work.training++;statGain('skill',5);s.education=clamp(s.education+4);s.career=clamp(s.career+4);stress(4);msg='專業能力及工作表現提升。';break;
 case 'work-slander':w.rumor={month:s.month,due:s.month+rnd(s,2,8),target:w.peerId};w.team=clamp(w.team-14);w.integrity=clamp(w.integrity-18);w.boss=clamp(w.boss+2);w.performance=clamp(w.performance+2);statGain('reputation',-4);stress(5);msg='中傷同事帶來短期個人優勢，但損害團隊與信用，日後可能被追究。';break;
 case 'work-network':w.search=clamp(w.search+20);s.story.work.jobApplications++;statGain('reputation',2);if(w.search>=40){s.life.lastJobChange=Math.min(s.life.lastJobChange,s.month-48);s.nextChoice=Math.min(s.nextChoice,s.month+1);}msg='你拓展業界人脈，為將來工作轉換作準備。';break;
 case 'job-search':w.search=clamp(w.search+25);s.story.work.jobApplications+=2;s.nextChoice=Math.min(s.nextChoice,s.month+1);msg='你主動準備求職，下一次職業機會將更快出現。';break;
 case 'rest':stress(-6);statGain('health',2);happy(2);msg='你保留休息時間，身心負擔有所減少。';break;
 case 'hobby':{const hobby=Object.keys(s.story.interests)[0]||pick(s,['閱讀','創作','音樂','運動','自然觀察']);s.story.interests[hobby]=Math.min(30,(s.story.interests[hobby]||0)+1);statGain('skill',3);happy(3);stress(-2);msg='投入「'+hobby+'」，為自己建立持續的生活樂趣。';break;}
 default:return {ok:false,message:'行動未能執行。'};
 }
 syncRomance(s);if(w.key){adjustNPC(npcById(s,w.bossId),0);let boss=npcById(s,w.bossId),peer=npcById(s,w.peerId);if(boss)boss.close=w.boss;if(peer)peer.close=w.team;}
 s.best.wealth=Math.max(s.best.wealth,s.wealth);strategyHistory(s,action.title,msg,action.group);return {ok:true,message:msg};
}
function examResult(s,retake=false){
 const v=s.strategy,k=s.story.school;
 if(v.exam&&(!retake||v.examRetake))return v.exam;
 const score=clamp(Math.round(k.grade*.78+k.attendance*.10+s.stats.intellect*.12-Math.max(0,s.stats.stress-60)*.15+rnd(s,-5,5)+(v.examPrep||0)),0,100);
 v.exam={score,date:date(s),retake,grade:Math.round(k.grade),attendance:Math.round(k.attendance)};if(retake)v.examRetake=true;
 journal(s,'公開試成績公布',score+' / 100，成績決定可申請的教育路線。','里程碑');return v.exam;
}
function admissionEvent(s,retake=false){
 const e=examResult(s,retake),market=marketForecast(s),options=[],locked=[];
 const course=(p,route)=>({...opt((route==='大學'?'大學 · ':'技職 · ')+p.name,{education:route==='大學'?8:5,skill:route==='技職'?5:2,stress:3},'你將修讀'+p.name+'，累積相關資格和經驗。','學習'),route,subject:p.name,tuition:p.fee,admission:p});
 for(const p of market){if(e.score>=p.min)options.push(course(p,'大學'));else locked.push(p);}
 const trades=[{name:'自動化與設施維修',sector:'工程',min:35,fee:43,desc:'實作及設備維護'},{name:'社區及健康照顧',sector:'照護',min:30,fee:38,desc:'照護實務'},{name:'數碼媒體與設計',sector:'創意',min:38,fee:40,desc:'創作及數碼應用'},{name:'物流與商業實務',sector:'商業',min:25,fee:35,desc:'供應鏈及營運'},{name:'食品與農業實務',sector:'食品',min:20,fee:32,desc:'生產與食品技術'}];
 for(const t of trades){const p={...t,demand:sectorDemand(s,t.sector)};if(e.score>=t.min)options.push(course(p,'技職'));else locked.push(p);}
 if(!retake)options.push({...opt('修讀一年預備課程，再次申請',{education:4,stress:2},'延後一年，改善成績並重新評估學科。','學習'),route:'預備課程',subject:'綜合預備課程',tuition:30,admission:{min:0,fee:30,desc:'一年後重新公開試，暫無全職收入'}});
 options.push({...opt('先投入社會工作，日後再進修',{skill:5,will:4},'你先尋找工作，保留未來進修機會。','工作'),route:'直接就業',tuition:0,admission:{min:0,fee:0,desc:'可較早獲得全職收入'}});
 if(options.length<2)options.unshift({...opt('修讀基礎職業技能課程',{skill:4,education:3},'你從基礎實務開始。','學習'),route:'技職',subject:'基礎職業技能',tuition:20,admission:{min:0,fee:20,desc:'基礎修讀路線'}});
 return {id:retake?'v4-prep-admission':'v4-admission',group:'教育',title:retake?'再次申請升學':'公開試放榜：選擇人生方向',body:'公開試 '+e.score+' 分／100。家庭資產 '+fmt(s.story.household.assets)+' CR；你可以比較入學門檻、學費及當前虛構行業需求。需求日後可能因科技、經濟及危機改變。',major:true,urgent:true,story:true,weight:100,admission:{...e,locked},options};
}
function strategyEvents(s){
 const v=s.strategy,k=s.story.school,a=age(s),r=v.romance,w=v.work,p=getPartner(s),out=[];
 if(a>=18&&k.route==='未分流')return [admissionEvent(s)];
 if(a>=18&&k.route==='預備課程'&&!k.enrolled)return [admissionEvent(s,true)];
 if(r.conflict&&p)out.push({id:'v4-affair-'+r.conflict.month,group:'關係',title:'伴侶得知失信的事情',body:'失去信任的'+p.name+'要求重新討論你們的關係，朋友也感受到這次事件的影響。',npcId:p.id,major:true,urgent:true,story:true,weight:100,options:[{...opt('承認責任並嘗試修復',{stress:3,empathy:4,relation:7},'修復需要持續時間與真誠溝通。','愛情'),strategyChoice:'repair'},{...opt('結束關係，承擔後果',{happy:-7,stress:2},'兩人分開，重新安排生活。','獨立'),separate:true,strategyChoice:'separate'}]});
 if(w.review)out.push({id:'v4-review-'+w.review.month,group:'職業',title:'工作團隊調查失信事件',body:'團隊對先前的中傷事件提出疑問，你的工作信用、上司關係及升遷前景受到影響。',major:true,urgent:true,story:true,weight:100,options:[{...opt('承認責任並嘗試修復',{reputation:-3,stress:4,empathy:3},'你接受後果，努力重建團隊信任。','合作'),strategyChoice:'review-repair'},{...opt('拒絕承擔責任',{stress:7,reputation:-8},'團隊信任進一步下降，工作可能不保。','獨立'),strategyChoice:'review-deny'}]});
 if(a>=13&&a<18&&!p&&!s.used['v4-teen-feelings']&&chance(s,.10+s.story.personality.social*.001))out.push({id:'v4-teen-feelings',group:'關係',title:'一段令人心動的友誼',body:'課外活動時，你開始留意一位同齡的朋友。你可以慢慢理解這份好感，或嘗試坦誠表達。',major:true,story:true,weight:6,options:[{...opt('保留暗戀，先了解對方',{happy:2,empathy:3},'你不急於定義彼此關係。','安穩'),strategyChoice:'teen-crush'},{...opt('尊重對方意願，嘗試開始拍拖',{will:3,stress:2},'你會尊重對方的回應。','愛情'),strategyChoice:'teen-date'}]});
 return out;
}
function strategyChoice(s,o,event){
 const v=s.strategy,r=v.romance,w=v.work,k=s.story.school;
 if(o.tuition!==undefined)k.tuition=o.tuition;else if(o.route)k.tuition=o.route==='大學'?65:o.route==='技職'?38:o.route==='預備課程'?30:0;
 if(o.strategyChoice==='teen-crush'||o.strategyChoice==='teen-date'){const p=npcById(s,r.crushId)||newCrush(s);if(o.strategyChoice==='teen-date'){const success=beginDating(s,p);journal(s,'青春的感情',success?'雙方同意開始拍拖。':'對方暫未準備好；你尊重對方的決定。','關係');}}
 if(o.strategyChoice==='repair'){r.trust=clamp(r.trust+9);r.conflict=null;}
 if(o.strategyChoice==='separate')r.conflict=null;
 if(o.strategyChoice==='review-repair'){w.integrity=clamp(w.integrity+9);w.team=clamp(w.team+5);w.boss=clamp(w.boss-3);w.review=null;}
 if(o.strategyChoice==='review-deny'){w.team=clamp(w.team-12);w.boss=clamp(w.boss-15);w.integrity=clamp(w.integrity-8);w.review=null;if(chance(s,.40)){s.story.work.layoff={job:s.role,month:s.month};s.role='待業';s.income=0;s.life.rank=0;journal(s,'失去工作','職場失信事件最終影響僱傭關係。','里程碑');}}
 if(event.id.startsWith('marriage-'))r.marriagePreference=o.marry?'已婚':'暫不結婚';
 if(event.id.startsWith('family-child-')&&!o.child)v.family.preference='暫不生育';
 if(event.id==='v3-adult-intimacy'&&adultCouple(s)&&/共同|親密/.test(o.label)&&!/暫|保留|延後/.test(o.label))r.intimate=true;
}
function strategyTick(s){
 resetStrategyMonth(s);syncRomance(s);syncWork(s);birthPlanned(s);
 const v=s.strategy,r=v.romance,w=v.work,p=getPartner(s);
 if(p){
  r.trust=clamp(r.trust+(p.close<44?-.35:s.stats.stress>72?-.14:r.shared.length&&p.close>70?.08:0));
  if(r.affair&&s.month-r.affair.month>=2&&(s.month-r.affair.month>=14||chance(s,.19))){
   r.affair=null;r.conflict={month:s.month};r.trust=clamp(r.trust-26);adjustNPC(p,-20);s.stats.reputation=clamp(s.stats.reputation-8);s.stats.stress=clamp(s.stats.stress+8);for(const x of s.npcs.filter(x=>x.alive&&x.relation==='朋友'))adjustNPC(x,-3);strategyHistory(s,'感情失信被揭發','伴侶、朋友及個人聲望均受到影響。','感情',false);s.nextChoice=Math.min(s.nextChoice,s.month);
  }
 }
 for(const pet of v.pets.filter(x=>x.alive)){pet.months++;if(pet.months>pet.life*.8)pet.health=clamp(pet.health-.9);if(s.month-pet.lastCare>4){pet.bond=clamp(pet.bond-.7);pet.health=clamp(pet.health-.18);}else pet.health=clamp(pet.health+.05);if(pet.months>=pet.life||pet.health<=0){pet.alive=false;s.stats.happy=clamp(s.stats.happy-7);strategyHistory(s,'與'+pet.name+'道別','年歲與健康變化令牠的生命走到終點，你留下共同生活的回憶。','寵物',false);}}
 if(w.key){
  w.performance=clamp(w.performance+(s.stats.stress>75?-.30:s.stats.skill>60?.13:.02));
  if(w.rumor&&s.month>=w.rumor.due){w.rumor=null;w.review={month:s.month};w.team=clamp(w.team-10);w.boss=clamp(w.boss-12);s.stats.reputation=clamp(s.stats.reputation-7);strategyHistory(s,'工作信用受質疑','先前的失信行為影響團隊及管理關係。','事業',false);s.nextChoice=Math.min(s.nextChoice,s.month);}
  const boss=npcById(s,w.bossId),peer=npcById(s,w.peerId);if(boss)boss.close=w.boss;if(peer)peer.close=w.team;
 }
}
function strategyProfile(s){
 const v=s.strategy,p=getPartner(s),r=v.romance,w=v.work;
 return {points:v.month===s.month?v.points:strategyAge(s)?3:0,max:strategyAge(s)?3:0,total:v.total,actions:strategyActions(s),history:v.history.slice(0,8),exam:v.exam,market:marketForecast(s),romance:{...r,partner:p?.name||'',crush:npcById(s,r.crushId)?.name||'',close:p?.close||0},family:{...v.family,due:v.family.plan?date(s,v.family.plan.due-s.month):null},pets:v.pets,petCost:petMonthlyCost(s),work:{...w,bossName:npcById(s,w.bossId)?.name||'',peerName:npcById(s,w.peerId)?.name||''}};
}

function dynamic(s){
 let a=age(s),d=[],living=s.npcs.filter(p=>p.alive),person=living.length?pick(s,living):null;
 if(a>=18&&a<67&&!s.story.school.enrolled&&!['未分流','預備課程'].includes(s.story.school.route)&&!s.story.work.layoff&&s.role!=='退休'&&(s.income===0||s.month-s.life.lastJobChange>=48&&s.month-s.life.lastMajor>=30&&chance(s,.20))){
  const ops=jobOptions(s);d.push({id:'job-'+ops.map(o=>o.job).join('|'),group:'職業',title:s.income?'新的工作邀請':'投入職場',body:s.city+'的工作市場正在變動。兩份機會來到面前，選擇會影響你的收入、能力與生活節奏。',options:ops,weight:s.income===0?7:2});
 }
 if(a>=5&&a<20&&chance(s,.35)){const p=pick(s,living.filter(n=>n.relation==='朋友'||n.relation==='兄弟姊妹').length?living.filter(n=>n.relation==='朋友'||n.relation==='兄弟姊妹'):living);if(p)d.push({id:'friend-'+p.id+'-'+Math.floor(a/3),group:'關係',title:'和'+p.name+'的約定',body:p.name+'（'+p.relation+'）邀請你一起參加'+pick(s,['學習小組','社區活動','創作計劃','興趣聚會'])+'，你原本已有自己的安排。',npcId:p.id,options:[opt('履行約定，一同參加',{relation:8,empathy:4,happy:4},'你和'+p.name+'建立了一段新的共同經歷。','社群'),opt('坦誠交談，另約時間',{relation:2,will:4,skill:3},'你維持自己的計劃，也向對方說明原因。','獨立')],weight:2});}
 if(a>=18&&person&&chance(s,.62))d.push({id:'rel-'+person.id+'-'+Math.floor(a/4),group:'關係',title:person.name+'的近況',body:person.name+'（'+person.relation+'）最近'+(person.health<60?'需要更多生活支援':'正在重新安排工作與生活')+'。你可以選擇如何與對方維持連結。',npcId:person.id,options:[opt('主動安排見面並了解需求',{relation:8,empathy:5,stress:2,wealth:-65},'你花時間了解'+person.name+'真正需要的支援。','家庭'),opt('保持聯絡並協商可行安排',{relation:4,will:3,stress:-2},'你與對方找到較易持續的互動方式。','合作')],weight:2});
 if(a>=19&&a<68&&!s.story.school.enrolled&&!living.some(p=>p.relation==='伴侶')&&!s.strategy.romance.crushId&&s.month-s.life.lastPartner>=30&&s.month-s.life.lastMajor>=20&&chance(s,.24)){
 let p=addFriendCandidate(s);d.push({id:'partner-'+Math.floor(a/4),group:'關係',title:'一段可能的新關係',body:'你認識了'+p.name+'。你們在相處中逐漸發現共同的興趣，是否嘗試更深入了解彼此？',options:[{...opt('在雙方同意下嘗試建立親密關係',{empathy:5,happy:6},'你選擇讓關係慢慢發展。','愛情'),newPerson:p},{...opt('維持朋友，專注現在的生活',{will:4,happy:3},'你尊重彼此的步伐。','獨立'),newPerson:{...p,relation:'朋友'}}],weight:2});}
 if(a>=24&&a<55&&adultCouple(s)&&s.strategy.family.preference!=='暫不生育'&&!s.strategy.family.plan&&living.some(p=>p.relation==='伴侶'&&p.close>=65)&&s.month-s.life.lastMajor>=30&&s.npcs.filter(p=>p.relation==='子女').length<3&&chance(s,.16)){
 d.push({id:'family-child-'+Math.floor(a/5),group:'家庭',title:'家庭的未來',body:'你和伴侶正在討論是否透過合適的家庭規劃、收養或其他合法可行方式迎接下一代。這將長期改變日常生活。',options:[{...opt('共同準備迎接下一代',{wealth:-650,stress:4,happy:5,relation:4},'你們開始規劃共同照顧的責任。','家庭'),child:true},opt('暫時維持現有生活安排',{stress:-3,happy:3,will:3},'你們尊重各自的步伐。','安穩')],weight:2});}
 if(a>=18&&s.month-s.life.lastMove>=84&&s.month-s.life.lastMajor>=30&&chance(s,.14)){let li=rnd(s,0,locs.length-1),l=locs[li];if(l[0]!==s.city)d.push({id:'move-'+l[0]+'-'+Math.floor(a/5),group:'遷徙',title:'前往'+l[0]+'的機會',body:pick(s,['一個跨地區培訓計劃','新的居住安排','遠方的工作與合作網絡'])+'令你有機會前往'+l[0]+'。當地生活方式與現在有所不同。',options:[{...opt('展開新的旅程',{wealth:-360,will:5,stress:4,skill:3},'你開始適應'+l[0]+'的生活。','遷居'),move:li},opt('留在'+s.city+'，維持原有連結',{happy:4,relation:5,stress:-2},'你繼續在熟悉的社群生活。','家庭')],weight:2});}
 if(a>=55&&s.income>0&&s.role!=='退休'&&s.month-s.life.lastRetire>=60&&chance(s,.28))d.push({id:'retire-'+Math.floor(a/3),group:'職業',title:'工作與退休的選擇',body:'你正在考慮是否減少工作量，把更多時間用於自己重視的事情。',options:[{...opt('逐步退休，享受新的生活',{health:5,happy:6,stress:-5},'你開始新的退休階段。','退休'),retire:true},opt('繼續工作，重整日程',{career:4,happy:3,stress:-2},'你保持職業連結，調整工作節奏。','工作')],weight:3});
 // Childhood landmarks are not forced at fixed ages; available opportunities and family circumstances matter.
 if(a>=7&&a<=14&&!s.used['school-path']&&s.education>=16&&s.month-s.life.lastMajor>=18&&chance(s,.22)){
  const talent=s.talents[0];
  d.push({id:'school-path',group:'教育',title:'學習道路的分岔',body:'學校留意到你在「'+talent+'」方面的潛質。家人希望你參與較密集的學習安排，但你也珍惜現在的朋友及興趣。',major:true,options:[opt('選擇集中培養天賦的學習安排',{education:12,skill:8,stress:5,wealth:-180},'你進入新的學習環境，亦需要適應更多要求。','學習'),opt('維持現有環境，自主探索興趣',{happy:6,empathy:5,will:4,education:4},'你延續熟悉的生活與友誼，探索更廣闊的興趣。','獨立')],weight:5});
 }
 if(a>=3&&a<16&&s.life.majorShock&&s.world.stability<48&&s.month-s.life.lastMajor>=18){
  const li=rnd(s,0,locs.length-1),destination=locs[li];
  if(destination[0]!==s.city)d.push({id:'family-relocate-'+s.life.majorShock.date,group:'家庭',title:'家人的去留',body:s.life.majorShock.name+'令家庭生活承受壓力。照顧者正在考慮搬往'+destination[0]+'尋求更穩定的生活。',major:true,options:[{...opt('與家庭一起遷往新的地方',{wealth:-250,will:4,stress:5,education:2},'全家開始適應另一個社區。','遷居'),move:li,familyMove:true},opt('留在原居地，與社區互相支援',{empathy:7,relation:5,stress:3},'家庭留在熟悉的環境，一同應對變化。','家庭')],weight:8});
 }
 const partner=getPartner(s);
 if(partner&&adultCouple(s,partner)&&s.strategy.romance.marriagePreference!=='暫不結婚'&&!s.life.married&&partner.close>=75&&a>=20&&s.month-s.life.lastPartner>=24&&s.month-s.life.lastMarriage>=36&&s.month-s.life.lastMajor>=18&&chance(s,.30))d.push({id:'marriage-'+partner.id,group:'家庭',title:'共同生活的承諾',body:'你與'+partner.name+'已建立穩定關係。雙方開始討論是否正式結婚，或保留現有的相處方式。',npcId:partner.id,major:true,options:[{...opt('在雙方同意下結婚',{relation:8,happy:5,wealth:-500},'你們決定建立共同的家庭生活。','愛情'),marry:true},opt('暫不結婚，繼續相伴',{relation:3,happy:3,will:3},'你們選擇不急於改變關係形式。','安穩')],weight:5});
 if(partner&&partner.close<42&&s.month-s.life.lastMajor>=18&&chance(s,.40))d.push({id:'relationship-crisis-'+partner.id+'-'+Math.floor(a/3),group:'關係',title:'感情的十字路口',body:'你與'+partner.name+'的關係出現持續摩擦。雙方需要認真考慮如何走下去。',npcId:partner.id,major:true,options:[opt('嘗試重新溝通與修復',{relation:12,stress:3,empathy:5},'你們願意嘗試理解彼此，但修復需要時間。','愛情'),{...opt('在尊重彼此下和平分開',{happy:-6,stress:-3,will:5},'你們選擇分開生活，並重新理解自己的需要。','獨立'),separate:true}],weight:7});
 if(a>=18&&s.stats.health<43&&s.month-s.life.healthAlert>=36)d.push({id:'health-crossroad-'+Math.floor(a/3),group:'健康',title:'健康警訊',body:'長期的健康狀況令你不得不考慮改變生活安排。你可以暫時減少工作負擔，或與支援網絡協調，逐步調整。',major:true,options:[opt('優先照顧身體，減少工作責任',{health:9,stress:-8,wealth:-350,career:-4},'你把健康放在優先位置，逐步調整生活。','健康'),opt('與家人及專業支援協調，逐步調整',{health:6,stress:-5,relation:6,wealth:-180},'你建立可持續的支援安排。','家庭')],weight:10});
 const sick=living.find(p=>p.health<42&&(p.relation==='子女'||(/父母|照顧者/.test(p.relation)&&s.strategy.family.careMode!=='保持自主'&&chance(s,.18))));
 if(sick&&a>=18&&s.month-s.life.familyAlert>=96)d.push({id:'care-critical-'+sick.id+'-'+Math.floor(a/3),group:'家庭',title:sick.name+'需要長期照顧',body:sick.name+'近期的健康狀況影響日常，需要較長期的照顧安排。你要在不同責任之間取得平衡。',npcId:sick.id,major:true,options:[opt('調整工作，親身分擔照顧',{relation:12,empathy:5,career:-3,wealth:-240,stress:6},'你增加照顧時間，亦需要面對工作與休息的取捨。','家庭'),opt('協商分工及社區支援',{relation:7,stress:-3,empathy:3},'你們協力安排合適的照顧支援。','合作')],weight:9});
 if(s.life.majorShock&&a>=16&&s.month-s.life.lastMajor>=12)d.push({id:'shock-'+s.life.majorShock.date+'-'+s.life.majorShock.name,group:'世界',title:'時代的重大轉折',body:s.life.majorShock.name+'改變了'+s.city+'的生活條件，'+s.life.majorShock.detail+' 你需要重新安排未來。',major:true,options:[opt('優先建立生活保障與互助網絡',{health:4,wealth:150,empathy:7,stress:2},'你將重心放在生活保障，並與身邊的人合作。','家庭'),opt('投入新技能與轉型機會',{skill:9,career:3,wealth:-250,stress:5},'你嘗試在變動中找到新的發展方向。','探索')],weight:10});
 return d;
}
function addFriendCandidate(s){const i=s.story?.identity,gender=i?.orientation==='同性傾向'?i.identity==='非二元'?pick(s,['女性','男性','非二元']):i.identity:i?.orientation==='異性傾向'?(i.identity==='女性'?'男性':i.identity==='男性'?'女性':pick(s,['男性','女性'])):pick(s,['男性','女性','非二元']);return {gender,name:personName(s),relation:'伴侶',months:Math.max(18,age(s)+rnd(s,-3,4))*12,alive:true,close:rnd(s,65,84),health:rnd(s,65,95),job:pick(s,JOBS),city:s.city,trait:pick(s,TRAITS),last:s.month};}
function isMajor(s,t){
 const a=age(s),l=s.life;
 if(t.major||t.id==='old-retire')return true;
 if(t.id.startsWith('job-')||t.id.startsWith('partner-')||t.id.startsWith('family-child-')||t.id.startsWith('move-')||t.id.startsWith('retire-'))return true;
 if(t.id==='teen-study'&&a>=15&&a<18&&!s.used[t.id])return true;
 if(t.id==='adult-edu'&&a>=18&&s.education<55&&s.month-l.lastMajor>=30&&!s.used[t.id])return true;
 return false;
}
function chooseEvent(s){
 const a=age(s),phase=stageFor(s),stage=a<4?'幼年':a<13?'童年':a<18?'青年':a<40?'成年':a<65?'中年':'晚年';
 const newEvents=storyEvents(s).filter(t=>!['v3-education-route','v3-prep-route','v3-teen-crush'].includes(t.id));const strat=strategyEvents(s);
 let list=T.filter(t=>(t.group===stage||(a>=40&&a<65&&t.group==='成年')||['世界','通用'].includes(t.group))&&t.condition(s)&&!(['adult-move','adult-care'].includes(t.id))&&!(a<6&&t.group==='童年')&&!(a<4&&t.group!=='幼年')&&!(a<13&&t.group==='通用')&&!(s.story.school.enrolled&&t.group==='成年'&&/adult-(edu|pay|balance|change|care)/.test(t.id))).map(t=>({...t,weight:t.group===stage?2:t.group==='世界'?1.2:.8}));
 const dyn=dynamic(s).filter(t=>!(a<13&&t.id.startsWith('friend-')));
 list.push(...dyn,...newEvents,...strat);
 // Early childhood is largely meals, play and family care. Keep infrequent pivotal older templates.
 if(a<=12){const ordinaryStory=newEvents.filter(t=>!t.major);if(ordinaryStory.length&&chance(s,a<4?.83:.88))list=list.filter(t=>isMajor(s,t)||t.story);}
 if(['大學','技職'].includes(phase)&&chance(s,.76))list=list.filter(t=>isMajor(s,t)||t.story);
 if(a>=13&&a<=17&&chance(s,.60))list=list.filter(t=>isMajor(s,t)||t.story);
 if(!list.length)list=[...newEvents,...dyn];
 const majors=list.filter(t=>isMajor(s,t)&&!s.recent.includes(t.id)&&t.id!==s.life.lastMajorId);
 const ordinary=list.filter(t=>!isMajor(s,t));
 // Major choices arise from a specific life situation, not an elapsed time threshold.
 const urgent=majors.filter(t=>t.urgent||t.id.startsWith('health-crossroad-')||t.id.startsWith('care-critical-')||t.id.startsWith('shock-')||t.id.startsWith('job-')&&s.income===0);
 const forced=strat.find(t=>t.urgent);if(forced)list=[forced];else if(urgent.length)list=urgent;
 else if(majors.length&&s.month-s.life.lastMajor>=18&&chance(s,.48))list=majors;
 else if(ordinary.length)list=ordinary;
 const novel=list.filter(t=>!s.used[t.id]&&!s.recent.includes(t.id));
 let pool=novel.length?novel:list.filter(t=>!s.recent.includes(t.id));
 if(!pool.length)pool=list;
 // weighted novelty, with an additional topic cooldown to diversify consecutive decisions.
 let weights=pool.map(t=>Math.max(.015,t.weight/(1+(s.used[t.id]||0)*3)*(s.lastGroup===t.group?.55:1)));
 let n=random(s)*weights.reduce((x,y)=>x+y,0),chosen=pool[pool.length-1];for(let i=0;i<pool.length;i++){n-=weights[i];if(n<=0){chosen=pool[i];break;}}
 // Render distinct contextual titles and prose, rather than identical templates over long lives.
 let ctx='';
 if(chosen.story)ctx='';
 else if(chosen.group==='幼年')ctx=pick(s,['家人正在討論你的成長安排。','你的日常仍由照顧者安排。','家中的生活逐漸形成新的節奏。']);
 else if(chosen.group==='世界')ctx='目前世界處於「'+s.world.label+'」，'+s.city+'亦正適應這些變化。';
 else if(chosen.group==='關係'||chosen.group==='職業'||chosen.group==='遷徙'||chosen.group==='家庭')ctx='';
 else ctx=pick(s,['最近，你留意到生活正在改變。','這段日子，你重新思考自己的方向。','在'+s.city+'，你遇到一個值得考慮的機會。','你回想起以往的經歷，開始思考下一步。','你需要在目前的生活安排中作出決定。']);
 s.pending={id:chosen.id,group:chosen.group,title:chosen.title,body:(ctx?ctx+' ':'')+chosen.body,npcId:chosen.npcId||null,options:chosen.options.map(o=>JSON.parse(JSON.stringify(o))),date:date(s),major:isMajor(s,chosen),thought:thought(s,chosen),stage:phase,admission:chosen.admission||null,decisionBy:a<=3?'家人／照顧者':'主人翁'};
 s.lastGroup=chosen.group;s.used[chosen.id]=(s.used[chosen.id]||0)+1;s.recent.push(chosen.id);if(s.recent.length>9)s.recent.shift();
 if(!s.pending.admission&&chance(s,.5))s.pending.options.reverse();
 if(s.pending.major){s.life.lastMajor=s.month;s.life.lastMajorId=s.pending.id;writeDiary(s,'pending',s.pending);}
 else resolve(s,autoOption(s,s.pending),'routine');
 return s.pending;
}
function resolve(s,index,mode='player'){
 if(!s.pending||!s.active||(!Number.isInteger(index)||index<0||index>=s.pending.options.length))return false;
 const event=s.pending,o=event.options[index],l=s.life;stat(s,o.effect);
 if(event.major||event.legacy){l.lastMajorId=event.id;s.decisions++;if(mode==='player')s.playerDecisions++;else s.autoDecisions++;l.lastMajor=s.month;}
 else s.routineDecisions++;
 if(event.id.startsWith('job-')&&event.major)l.lastJobChange=s.month;
 if(event.id.startsWith('move-'))l.lastMove=s.month;
 if(event.id.startsWith('partner-'))l.lastPartner=s.month;
 if(event.id.startsWith('marriage-'))l.lastMarriage=s.month;
 if(event.id.startsWith('retire-')||event.id==='old-retire')l.lastRetire=s.month;
 if(event.id.startsWith('health-crossroad-'))l.healthAlert=s.month;
 if(event.id.startsWith('care-critical-'))l.familyAlert=s.month;
 if(event.id.startsWith('shock-')||event.id.startsWith('family-relocate-'))l.majorShock=null;
 if(o.tag)s.flags[o.tag]=(s.flags[o.tag]||0)+1;
 if(o.job){s.role=o.job;s.income=o.pay;l.rank=0;l.jobSatisfaction=clamp(55+Math.round(s.stats.skill*.25));l.lastJobChange=s.month;}
 if(o.move!==undefined){let oldCity=s.city,l=locs[o.move];s.city=l[0];s.country=l[1];s.locIdx=o.move;if(o.familyMove)for(const p of familyMembers(s))if(p.alive&&p.city===oldCity)p.city=s.city;log(s,'本地','你移居'+s.city,'新的居住地將影響未來機會。',true);}
 if((o.retire||o.tag==='退休')&&s.role!=='退休'){s.role='退休';s.income=Math.round(Math.max(s.income*.27,s.story.work.pension));}
 if(o.newPerson){let p={...o.newPerson,id:++s.npcSerial};s.npcs.push(p);if(p.relation==='伴侶'){l.married=false;l.widowed=false;l.lastPartner=s.month;}log(s,'身邊','你和'+p.name+'建立新連結',p.relation,true);}
 if(o.marry&&adultCouple(s)){l.married=true;log(s,'身邊','你與'+getPartner(s).name+'結婚','雙方建立共同家庭。',true);}
 if(o.separate&&getPartner(s)){let p=getPartner(s);p.relation='昔日伴侶';l.married=false;l.widowed=false;l.lastPartner=s.month;log(s,'身邊','你與'+p.name+'分開生活','人生關係出現重大轉變。',true);}
 if(o.child&&adultCouple(s)&&!s.strategy.family.plan){s.strategy.family.plan={route:'共同家庭規劃',due:s.month+9,partnerId:getPartner(s).id};s.strategy.family.preference='希望有子女';}
 storyApply(s,o,event);strategyChoice(s,o,event);syncRomance(s);syncWork(s);
 if(o.future)s.delayed.push({...o.future,at:s.month+o.future.delay});
 // Chance modifier depends on the character's current aptitudes. Core choice remains meaningful.
 let extra='';
 const stress=s.stats.stress, aptitude=(s.stats.intellect+s.stats.will+s.stats.skill)/3;
 const support=s.npcs.filter(p=>p.alive&&p.close>75).length;const environment=(s.world.economy+s.world.stability)/2;
 const success=clamp(0.22+aptitude/260+support*.025+(environment-50)/390-stress/400,.10,.86);
 const roll=random(s);
 if(roll<success*.46){
   const k=o.tag==='社群'||o.tag==='家庭'?'empathy':o.tag==='健康'?'health':o.tag==='工作'?'skill':pick(s,['skill','will','happy']);
   const amount=rnd(s,2,5);s.stats[k]=clamp(s.stats[k]+amount);extra=pick(s,['這段經歷意外帶來額外成長。','你得到周圍人士的支持，進展比預期順利。','以往的學習逐漸派上用場。']);
   if(o.tag&&chance(s,.16))s.delayed.push({at:s.month+rnd(s,12,48),kind:'個人',title:'以往的選擇帶來新機遇',body:'你曾積累的「'+o.tag+'」經驗，如今發揮作用。',effect:{skill:4,will:3,reputation:2}});
 }else if(roll>Math.min(.94,.76+success*.18)){
   const setback=rnd(s,2,5);s.stats.stress=clamp(s.stats.stress+setback);if(age(s)>=18&&s.wealth>0)s.wealth-=Math.min(s.wealth,rnd(s,30,140));extra=pick(s,['過程中出現一些意料之外的阻礙，你需要額外時間適應。','事情比預期複雜，過程消耗了更多心力。','環境變化令安排有所延誤，但你仍然累積了經驗。']);
 }
 const record={date:date(s),title:event.title,choice:o.label,outcome:o.outcome+(extra?' '+extra:''),mode};
 if(event.major||event.legacy)s.lastDecision=record;else s.lastRoutine=record;
 journal(s,event.title,(mode==='routine'?'自主行動：':'選擇：')+o.label+'。 '+o.outcome+(extra?' '+extra:''),event.major||event.legacy?'決策':'日常');
 log(s,'個人',o.label,o.outcome,!!event.major);
 updateLife(s);
 if(event.major||event.legacy||s.month>=l.nextDiary||chance(s,.27))writeDiary(s,'choice',event,o,extra);
 s.pending=null;s.nextChoice=s.month+rnd(s,3,12);
 return true;
}
function end(s,reason){writeDiary(s,'ending');s.active=false;s.pending=null;s.death={date:date(s),age:age(s),reason};journal(s,'人生終章',reason,'里程碑');log(s,'個人','模擬生命結束',reason,true);}
function tick(s){
 if(!s.active||s.pending)return false;
 migrate(s);s.month++;const a=age(s);
 if(s.month%12===0){
  if(a===1)s.role='幼兒';if(a===4)s.role='學齡前幼兒';
  if(a===6){s.role='學生';journal(s,'開始接受教育','新的學習階段展開。','里程碑');}
  if([6,10,14,18,23,30,42,55,68,78].includes(a)&&s.npcs.length<15)addFriend(s,a<=18?'朋友':a===23?'同事':'朋友',a);
  if(a===18){if(!s.story.school.enrolled)s.role='求職／進修';s.nextChoice=Math.min(s.nextChoice,s.month);}
  if([13,18,30,40,60,75,90].includes(a)){journal(s,a+'歲','人生進入新的階段。','里程碑');log(s,'個人',a+'歲生日','你踏入新的生命階段。');}
  if(a<18){s.stats.intellect=clamp(s.stats.intellect+rnd(s,0,2));s.education=clamp(s.education+(a>=6?2:0));s.stats.skill=clamp(s.stats.skill+rnd(s,0,2));}
  if(a>55)s.stats.health=clamp(s.stats.health-rnd(s,0,2));
 }
 storyTick(s);strategyTick(s);
 // The economy changes over time; personal income and expenses respond to the location and world.
 if(a>=18){
  const q=s.story,k=q.school,h=q.household;
  const tuition=k.enrolled?(k.tuition??(k.route==='大學'?65:38)):0,expense=Math.round((75+(100-s.world.economy)*1.45+(100-s.world.climate)*.65+(s.npcs.filter(p=>p.alive&&p.relation==='子女'&&p.months<216).length*50))*h.cost+tuition+petMonthlyCost(s)+(q.family.mortgageUntil>s.month?55:0));
  const support=k.enrolled&&a<24?Math.min((Math.max(0,h.income-h.expense)*.26+Math.max(0,h.assets)*.0015)*(h.support/100),230):0;
  h.assets=clamp(h.assets-support,-50000,1e7);
  const received=Math.round(s.income*(.72+s.world.economy/170)+(k.enrolled&&k.partTime?145:0)+support);
  s.life.monthlyIncome=received;s.life.monthlyExpense=expense;s.wealth=clamp(s.wealth+received-expense,-500000,1e8);
  if(s.wealth<0&&chance(s,.20))s.stats.stress=clamp(s.stats.stress+1);
  if(s.income>0&&s.role!=='退休'&&!k.enrolled&&chance(s,.08)){s.career=clamp(s.career+1);s.income+=rnd(s,1,5);}
 } else s.wealth=clamp(s.wealth+rnd(s,0,5),-500000,1e8);
 s.best.wealth=Math.max(s.best.wealth,s.wealth);
 if(chance(s,.35))s.stats.stress=clamp(s.stats.stress+(s.world.stability<40?1:-1));
 if(chance(s,.15))s.stats.happy=clamp(s.stats.happy+(s.stats.stress>65?-1:1));
 if(chance(s,.12))s.stats.health=clamp(s.stats.health+(s.stats.stress>72||s.world.climate<20?-1:1));
 if(s.month%2===0||chance(s,.55))worldNews(s);
 simulateNPC(s);
 if(s.life.majorShock&&s.month-s.life.majorShock.month>24)s.life.majorShock=null;
 updateLife(s);
 if(s.month>=s.life.nextDiary)writeDiary(s,'routine');
 for(let i=s.delayed.length-1;i>=0;i--)if(s.delayed[i].at<=s.month){const d=s.delayed.splice(i,1)[0];stat(s,d.effect);log(s,d.kind,d.title,d.body,true);journal(s,d.title,d.body,'因果');}
 // Mortality is not a fixed lifespan; age, health and stress contribute to simulated risk.
 const hazard=a<1?.0008:a<50?.00012:a<70?.00065+(100-s.stats.health)*.00003:a<90?.004+(a-70)*.00085+(100-s.stats.health)*.00012:.035+(a-90)*.006;
 if(s.stats.health<=0||a>=122||chance(s,hazard)){end(s,s.stats.health<=0?'健康狀況耗盡，生命走到了終點。':a>=85?'在年歲漸長後，你的人生迎來終章。':'人生在一次不可預見的變故中結束。');return true;}
 if(s.month>=s.nextChoice)chooseEvent(s);
 return true;
}
function advance(s,max=480){let count=0;while(s.active&&!s.pending&&count<max){tick(s);count++;}return count;}
function summary(s){const strongest=Object.entries(s.flags).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]).join('、')||'探索';return {name:s.name,birth:s.birthYear,death:s.death?.date||date(s),age:age(s),location:s.birthCity,role:s.role,decisions:s.decisions,theme:strongest,wealth:s.wealth,happy:Math.round(s.stats.happy),relations:s.npcs.length,world:s.world.label,last:s.journal.slice(0,12),diary:(s.diary||[]).slice(0,12),routine:s.routineDecisions||0,player:s.playerDecisions||0,seed:s.seed,strategyActions:s.strategy?.total||0};}
return {create,start,tick,advance,resolve,chooseEvent,summary,date,age,fmt,locs,TALENTS,TRAITS,JOBS,templateCount:T.length,storyProfile,storyEvents,storyTick,storyWorld,stageFor,STORY_SHOCKS,migrate,lifeStatus,strategyActions,performStrategy,strategyProfile,marketForecast,admissionEvent,autoOption,thought,writeDiary,isMajor};
})();
if(typeof module!=='undefined')module.exports=Engine;
