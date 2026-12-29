/* RE:LIFE 2.0 – deterministic, entirely local agent-based simulation */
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
 s.gender=pick(s,['女性','男性','非二元']);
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
 return migrate(s);
}
function start(s,name){s.name=name.trim().slice(0,36)||personName(s);journal(s,'出生','你在'+s.birthCity+'出生，家境為'+s.family+'。','里程碑'); log(s,'身邊','新的生命誕生',s.name+'出生於'+s.birthCity+'。',true);log(s,'全球',s.world.label,s.world.description,true);writeDiary(s,'birth');return s;}
function migrate(s){
 if(s.schema!==2){
  s.schema=2;s.diary=Array.isArray(s.diary)?s.diary:[];
  s.legacyDecisions=s.decisions||0;s.decisions=0;s.playerDecisions=0;s.autoDecisions=0;s.routineDecisions=0;
  s.life={lastMajor:-999,lastJobChange:s.income>0?s.month-36:-999,lastMove:-999,lastPartner:-999,lastMarriage:-999,lastRetire:-999,lastDiary:-999,nextDiary:s.month+1,married:false,rank:0,jobSatisfaction:65,loneliness:25,mood:Math.round(s.stats.happy),goal:'',goalSince:s.month,monthlyIncome:0,monthlyExpense:0,majorShock:null,healthAlert:-999,familyAlert:-999};
  // Preserve a decision already presented in an old save; never silently take it away.
  if(s.pending){s.pending.major=true;s.pending.legacy=true;s.pending.thought='這件事尚未作出決定。我需要想清楚下一步。';}
  if(s.name&&s.month>0&&s.active)writeDiary(s,'migration');
 }
 return s;
}
function getPartner(s){return s.npcs.find(p=>p.alive&&p.relation==='伴侶')||null}
const familyMembers=s=>s.npcs.filter(p=>/父母|照顧者|祖輩|兄弟姊妹|子女/.test(p.relation));
const average=xs=>xs.length?Math.round(xs.reduce((a,b)=>a+b,0)/xs.length):null;
function goalFor(s){
 const a=age(s);if(a<6)return '在安穩環境中成長';if(a<13)return '發掘興趣及建立友誼';if(a<18)return s.traits.includes('熱衷學習')?'探索學術方向':'尋找自己的發展方向';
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
 const l=s.life, a=age(s),family=familyMembers(s),living=family.filter(p=>p.alive),parents=living.filter(p=>/父母|照顧者/.test(p.relation)),kids=living.filter(p=>p.relation==='子女'),need=living.filter(p=>p.health<60||p.relation==='子女'&&p.months<216);
 const partner=getPartner(s),friends=s.npcs.filter(p=>p.alive&&['朋友','同事'].includes(p.relation)),closeFriends=friends.filter(p=>p.close>=70);
 const fscore=average(living.map(p=>p.close));const sameCity=partner&&partner.city===s.city;
 const mood=l.mood>=76?'愉快而充實':l.mood>=57?(s.stats.stress>50?'期待但疲倦':'平靜、有盼望'):l.mood>=39?'焦慮、迷惘':'低落、孤單';
 const financial=s.wealth<0?'負債中':a<18?'家庭資源':s.wealth>Math.max(1000,l.monthlyExpense*12)?'有一定儲備':l.monthlyIncome<l.monthlyExpense?'收支受壓':'收支尚可';
 const careerLabel=a<18?s.role:s.role==='退休'?'已退休':s.income>0?(l.rank>=3?'資深':l.rank>=1?'經驗累積中':'初階')+' · '+s.role:'待業／進修';
 return {mood,partner,goal:l.goal||goalFor(s),items:[
 {key:'家庭',icon:'家',score:fscore,value:parents.length?'照顧者 '+parents.length+' 人'+(kids.length?' · 子女 '+kids.length+' 人':''):(living.length?'在世親屬 '+living.length+' 人':'暫無在世直系親屬'),detail:living.length?(fscore>=75?'關係親近，彼此有支持。':fscore>=50?'仍保持聯繫。':'關係較疏離。')+(need.length?' '+need.length+' 位親人需要照顧。':''):'家庭連結正隨人生改變。'},
 {key:'愛情',icon:'♡',score:partner?partner.close:null,value:a<16?'尚未進入戀愛階段':partner?(l.married?'已婚':'伴侶關係')+' · '+partner.name:l.widowed?'曾失去伴侶':'單身',detail:partner?(partner.close>=80?'彼此親密、互相支持。':partner.close>=55?'關係尚穩，仍需溝通。':'相處出現摩擦。')+(!sameCity?' 目前異地生活。':''):a<16?'專注成長與友誼。':'目前沒有伴侶，仍可以擁有自己的生活。'},
 {key:'事業',icon:'工',score:a<18?s.education:s.role==='退休'?null:l.jobSatisfaction,value:careerLabel,detail:a<18?'教育經驗 '+Math.round(s.education)+' · 技能 '+Math.round(s.stats.skill):s.income>0?'月入 '+fmt(l.monthlyIncome||s.income)+' CR'+(s.role==='退休'?'（退休收入）':' · 工作滿意度 '+Math.round(l.jobSatisfaction)): '正探索下一步的職業或學習方向。'},
 {key:'財富',icon:'▤',score:a<18?null:clamp(50+(s.wealth/Math.max(1,l.monthlyExpense||250))*2+(l.monthlyIncome>=l.monthlyExpense?10:-15)),value:fmt(s.wealth)+' CR · '+financial,detail:a<18?'未成年，資源主要由家庭提供。':'月收入 '+fmt(l.monthlyIncome)+' · 支出 '+fmt(l.monthlyExpense)+' CR'+(s.wealth<0?' · 負債 '+fmt(-s.wealth)+' CR':'')},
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
 if(a>=18&&s.income>0&&s.role!=='退休'){
  l.jobSatisfaction=clamp(l.jobSatisfaction+(s.stats.stress>65?-.7:s.world.economy<35?-.4:.22)+(s.career>70?.15:0));
  if(s.month-l.lastJobChange>18&&s.career>=20+l.rank*16&&l.rank<5&&chance(s,.085)){
    l.rank++;s.income=Math.round(s.income*1.12);s.stats.stress=clamp(s.stats.stress+3);l.jobSatisfaction=clamp(l.jobSatisfaction+7);
    log(s,'個人','你獲得職位晉升',s.role+' · 職級 '+(l.rank+1)+'。',true);journal(s,'職位晉升','薪酬及職責有所增加。','里程碑');
  }
 }
 if(partner){
  let change=partner.city!==s.city?-.6:s.stats.stress>70?-.58:s.stats.empathy>65?.35:.12;
  if(chance(s,.14))change+=rnd(s,-3,3);partner.close=clamp(partner.close+change);
  if(partner.close<42)s.stats.happy=clamp(s.stats.happy-.4);
 }else if(l.married){l.married=false;l.widowed=true;}
 const goal=goalFor(s);
 if(!l.goal||s.month-l.goalSince>=12&&goal!==l.goal){l.goal=goal;l.goalSince=s.month;}
}
function thought(s,event){
 const a=age(s),l=s.life,partner=getPartner(s);
 if(a<6)return '（照顧者記錄）我們想為孩子作出最合適的安排，又不知道未來會有甚麼變化。';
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
  title=event.title;body=a<4?'我們選擇了「'+option.label+'」，希望孩子能在合適的環境中成長。':a<8?'今天遇到一件新事情。我選了「'+option.label+'」。'+(s.stats.happy>65?'我很期待接下來的日子。':'我還需要一點時間適應。'):'我作出了決定：'+option.label+'。'+firstPerson(option.outcome)+(extra?' '+firstPerson(extra):'')+' '+thought(s,event);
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
  if(a>=18)topics.push({title:'工作與生活',body:s.income>0?'今天又想到自己作為'+s.role+'的生活。'+(l.jobSatisfaction>70?'工作有值得努力的地方。':'我在思考這份工作是否仍適合我。')+(s.stats.stress>50?'也許我需要留一些時間給自己。':'我希望保留工作之外的生活。'):'我仍在探索工作或學習的方向。'+(s.wealth<0?'經濟壓力令我有點焦慮。':'我希望找到值得投入的事。')});
  if(partner)topics.push({title:'關於我們',body:'我和'+partner.name+(partner.city!==s.city?'現在並不在同一個地方。':'最近仍在共享生活。')+(partner.close>=75?'有些事情不需要說太多，也能理解彼此。':'我們需要更多時間聆聽彼此的需要。')+' 我想珍惜這段關係，也尊重彼此的選擇。'});
  if(recent)topics.push({title:'身邊的人',body:'最近收到一個消息：'+recent.title+'。'+(recent.title.includes('離世')?'這讓我想起與對方相處的日子，原來有些告別並不容易。':'每個人都有自己的生活，我也想知道這些變化會帶來甚麼。')});
  if(memory&&a>=15)topics.push({title:'想起以前',body:'我忽然想起'+memory.date+'的「'+memory.title+'」。'+pick(s,['那些經歷改變了我看事情的方式。','現在回望，當時的我並不知道後來會怎樣。','我或許不會作出完全相同的決定，但那是我走過的路。'])});
  if(s.wealth<0||a>=18)topics.push({title:'生活的重量',body:'我的資產目前是'+fmt(s.wealth)+' CR。'+(s.wealth<0?'我不想逃避眼前的壓力，希望一步一步改善。':'我希望讓金錢服務於我的生活，而不是定義我自己。')});
  if(s.news.some(n=>n.important&&n.kind==='重大'&&n.date>=date(s,-12)))topics.push({title:'時代的變化',body:'世界正處於「'+s.world.label+'」。我在'+s.city+'感受到生活環境正在改變。我希望自己可以逐步適應。'});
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
 return n+(random(s)-.5)*5;};return score(opts[0])>=score(opts[1])?0:1;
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
 if(chance(s,.006+Math.max(0,45-s.world.stability)/5000)){
   let event=pick(s,CRISES.filter(c=>!s.worldEvents.slice(-3).some(e=>e.name===c[0])));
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
 if(kind===0&&a>=18&&a<65){p.job=pick(s,JOBS.filter(j=>j!==p.job));log(s,'身邊',p.name+'轉換工作','目前職業：'+p.job+'。');}
 else if(kind===1&&a>=18&&chance(s,.45)){p.city=pick(s,locs)[0];p.close=clamp(p.close-3);log(s,'身邊',p.name+'搬到'+p.city,'你們的日常相處方式有所改變。');}
 else if(kind===2){p.health=clamp(p.health+rnd(s,-7,6));log(s,'身邊',p.name+'調整生活安排',p.health<55?'近期更重視健康與休息。':'正在建立更規律的生活節奏。');}
 else if(kind===3){p.close=clamp(p.close+rnd(s,1,4));log(s,'身邊',p.name+'與你保持聯繫','你們分享了彼此最近的生活經歷。');}
 else if(kind===4&&a<18){log(s,'身邊',p.name+'發掘新的興趣','正在嘗試學習'+pick(s,['音樂','寫作','設計','自然觀察','數碼創作','團隊活動'])+'。');}
 else if(kind===5&&a>=18&&a<65){log(s,'身邊',p.name+(s.world.economy>55?'獲得新的工作機會':'重新考慮工作安排'),p.job+'；市場環境也在改變。');}
 else {log(s,'身邊',p.name+'參與新的活動',pick(s,['社區協作','家庭聚會','公共學習計劃','休閒活動','個人興趣小組'])+'成為近期生活的一部分。');}
}
function addFriend(s,relation='朋友',a=age(s)){let p=npc(s,relation,Math.max(0,a+rnd(s,-2,3)),rnd(s,49,77));s.npcs.push(p);log(s,'身邊','認識了'+p.name,'新的'+relation+'加入你的生活。');journal(s,'結識'+p.name,p.relation,'關係');return p;}
function jobOptions(s){
 const available=s.world.tech>=80&&s.birthYear>2050?JOBS.concat(FUTURE_JOBS):JOBS;
 const a=pick(s,available),b=pick(s,available.filter(j=>j!==a));
 const base=Math.round(150+s.stats.skill*6+s.education*3+s.world.economy*5);
 return [{...opt('接受 '+a+' 的工作',{income:0,career:7,will:3},'你開始從事'+a+'，有了穩定的工作方向。','工作'),job:a,pay:base},{...opt('嘗試 '+b+' 的工作',{income:0,career:4,skill:5,stress:3},'你投入'+b+'，開始學習新的技能。','探索'),job:b,pay:Math.round(base*(.8+random(s)*.45))}];
}
function dynamic(s){
 let a=age(s),d=[],living=s.npcs.filter(p=>p.alive),person=living.length?pick(s,living):null;
 if(a>=18&&a<67&&s.role!=='退休'&&(s.income===0||s.month-s.life.lastJobChange>=48&&s.month-s.life.lastMajor>=30&&chance(s,.20))){
  const ops=jobOptions(s);d.push({id:'job-'+ops.map(o=>o.job).join('|'),group:'職業',title:s.income?'新的工作邀請':'投入職場',body:s.city+'的工作市場正在變動。兩份機會來到面前，選擇會影響你的收入、能力與生活節奏。',options:ops,weight:s.income===0?7:2});
 }
 if(a>=5&&a<20&&chance(s,.35)){const p=pick(s,living.filter(n=>n.relation==='朋友'||n.relation==='兄弟姊妹').length?living.filter(n=>n.relation==='朋友'||n.relation==='兄弟姊妹'):living);if(p)d.push({id:'friend-'+p.id+'-'+Math.floor(a/3),group:'關係',title:'和'+p.name+'的約定',body:p.name+'（'+p.relation+'）邀請你一起參加'+pick(s,['學習小組','社區活動','創作計劃','興趣聚會'])+'，你原本已有自己的安排。',npcId:p.id,options:[opt('履行約定，一同參加',{relation:8,empathy:4,happy:4},'你和'+p.name+'建立了一段新的共同經歷。','社群'),opt('坦誠交談，另約時間',{relation:2,will:4,skill:3},'你維持自己的計劃，也向對方說明原因。','獨立')],weight:2});}
 if(a>=18&&person&&chance(s,.62))d.push({id:'rel-'+person.id+'-'+Math.floor(a/4),group:'關係',title:person.name+'的近況',body:person.name+'（'+person.relation+'）最近'+(person.health<60?'需要更多生活支援':'正在重新安排工作與生活')+'。你可以選擇如何與對方維持連結。',npcId:person.id,options:[opt('主動安排見面並了解需求',{relation:8,empathy:5,stress:2,wealth:-65},'你花時間了解'+person.name+'真正需要的支援。','家庭'),opt('保持聯絡並協商可行安排',{relation:4,will:3,stress:-2},'你與對方找到較易持續的互動方式。','合作')],weight:2});
 if(a>=19&&a<68&&!living.some(p=>p.relation==='伴侶')&&s.month-s.life.lastPartner>=30&&s.month-s.life.lastMajor>=20&&chance(s,.24)){
 let p=addFriendCandidate(s);d.push({id:'partner-'+Math.floor(a/4),group:'關係',title:'一段可能的新關係',body:'你認識了'+p.name+'。你們在相處中逐漸發現共同的興趣，是否嘗試更深入了解彼此？',options:[{...opt('在雙方同意下嘗試建立親密關係',{empathy:5,happy:6},'你選擇讓關係慢慢發展。','愛情'),newPerson:p},{...opt('維持朋友，專注現在的生活',{will:4,happy:3},'你尊重彼此的步伐。','獨立'),newPerson:{...p,relation:'朋友'}}],weight:2});}
 if(a>=24&&a<55&&living.some(p=>p.relation==='伴侶'&&p.close>=65)&&s.month-s.life.lastMajor>=30&&s.npcs.filter(p=>p.relation==='子女').length<3&&chance(s,.16)){
 d.push({id:'family-child-'+Math.floor(a/5),group:'家庭',title:'家庭的未來',body:'你和伴侶正在討論是否準備好迎接新的家庭成員。這將長期改變日常生活。',options:[{...opt('共同準備迎接下一代',{wealth:-650,stress:4,happy:5,relation:4},'你們開始規劃共同照顧的責任。','家庭'),child:true},opt('暫時維持現有生活安排',{stress:-3,happy:3,will:3},'你們尊重各自的步伐。','安穩')],weight:2});}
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
 if(partner&&!s.life.married&&partner.close>=75&&a>=20&&s.month-s.life.lastPartner>=24&&s.month-s.life.lastMarriage>=36&&s.month-s.life.lastMajor>=18&&chance(s,.30))d.push({id:'marriage-'+partner.id,group:'家庭',title:'共同生活的承諾',body:'你與'+partner.name+'已建立穩定關係。雙方開始討論是否正式結婚，或保留現有的相處方式。',npcId:partner.id,major:true,options:[{...opt('在雙方同意下結婚',{relation:8,happy:5,wealth:-500},'你們決定建立共同的家庭生活。','愛情'),marry:true},opt('暫不結婚，繼續相伴',{relation:3,happy:3,will:3},'你們選擇不急於改變關係形式。','安穩')],weight:5});
 if(partner&&partner.close<42&&s.month-s.life.lastMajor>=18&&chance(s,.40))d.push({id:'relationship-crisis-'+partner.id+'-'+Math.floor(a/3),group:'關係',title:'感情的十字路口',body:'你與'+partner.name+'的關係出現持續摩擦。雙方需要認真考慮如何走下去。',npcId:partner.id,major:true,options:[opt('嘗試重新溝通與修復',{relation:12,stress:3,empathy:5},'你們願意嘗試理解彼此，但修復需要時間。','愛情'),{...opt('在尊重彼此下和平分開',{happy:-6,stress:-3,will:5},'你們選擇分開生活，並重新理解自己的需要。','獨立'),separate:true}],weight:7});
 if(a>=18&&s.stats.health<43&&s.month-s.life.healthAlert>=36)d.push({id:'health-crossroad-'+Math.floor(a/3),group:'健康',title:'健康警訊',body:'長期的健康狀況令你不得不考慮改變生活安排。你可以暫時減少工作負擔，或與支援網絡協調，逐步調整。',major:true,options:[opt('優先照顧身體，減少工作責任',{health:9,stress:-8,wealth:-350,career:-4},'你把健康放在優先位置，逐步調整生活。','健康'),opt('與家人及專業支援協調，逐步調整',{health:6,stress:-5,relation:6,wealth:-180},'你建立可持續的支援安排。','家庭')],weight:10});
 const sick=living.find(p=>/父母|照顧者|子女/.test(p.relation)&&p.health<42);
 if(sick&&a>=18&&s.month-s.life.familyAlert>=36)d.push({id:'care-critical-'+sick.id+'-'+Math.floor(a/3),group:'家庭',title:sick.name+'需要長期照顧',body:sick.name+'近期的健康狀況影響日常，需要較長期的照顧安排。你要在不同責任之間取得平衡。',npcId:sick.id,major:true,options:[opt('調整工作，親身分擔照顧',{relation:12,empathy:5,career:-3,wealth:-240,stress:6},'你增加照顧時間，亦需要面對工作與休息的取捨。','家庭'),opt('與家人共建專業支援安排',{relation:7,wealth:-450,stress:-3,empathy:3},'你們協力安排合適的照顧支援。','合作')],weight:9});
 if(s.life.majorShock&&a>=16&&s.month-s.life.lastMajor>=12)d.push({id:'shock-'+s.life.majorShock.date+'-'+s.life.majorShock.name,group:'世界',title:'時代的重大轉折',body:s.life.majorShock.name+'改變了'+s.city+'的生活條件，'+s.life.majorShock.detail+' 你需要重新安排未來。',major:true,options:[opt('優先建立生活保障與互助網絡',{health:4,wealth:150,empathy:7,stress:2},'你將重心放在生活保障，並與身邊的人合作。','家庭'),opt('投入新技能與轉型機會',{skill:9,career:3,wealth:-250,stress:5},'你嘗試在變動中找到新的發展方向。','探索')],weight:10});
 return d;
}
function addFriendCandidate(s){return {name:personName(s),relation:'伴侶',months:Math.max(18,age(s)+rnd(s,-3,4))*12,alive:true,close:rnd(s,65,84),health:rnd(s,65,95),job:pick(s,JOBS),city:s.city,trait:pick(s,TRAITS),last:s.month};}
function isMajor(s,t){
 const a=age(s),l=s.life;
 if(t.major||t.id==='old-retire')return true;
 if(t.id.startsWith('job-')||t.id.startsWith('partner-')||t.id.startsWith('family-child-')||t.id.startsWith('move-')||t.id.startsWith('retire-'))return true;
 if(t.id==='teen-study'&&a>=15&&!s.used[t.id])return true;
 if(t.id==='adult-edu'&&a>=18&&s.education<55&&s.month-l.lastMajor>=30&&!s.used[t.id])return true;
 return false;
}
function chooseEvent(s){
 const a=age(s),stage=a<6?'幼年':a<13?'童年':a<18?'青年':a<40?'成年':a<60?'中年':'晚年';
 let list=T.filter(t=>(t.group===stage||(a>=40&&a<60&&t.group==='成年')||['世界','通用'].includes(t.group))&&t.condition(s)&&!(t.id==='adult-move')).map(t=>({...t,weight:t.group===stage?3:t.group==='世界'?1.8:1}));
 list.push(...dynamic(s));
 const majors=list.filter(t=>isMajor(s,t)&&!s.recent.includes(t.id)&&t.id!==s.life.lastMajorId);
 const ordinary=list.filter(t=>!isMajor(s,t));
 // Major choices arise from a specific life situation, not an elapsed time threshold.
 const urgent=majors.filter(t=>t.id.startsWith('health-crossroad-')||t.id.startsWith('care-critical-')||t.id.startsWith('shock-')||t.id.startsWith('job-')&&s.income===0);
 if(urgent.length)list=urgent;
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
 if(chosen.group==='幼年')ctx=pick(s,['家人正在討論你的成長安排。','你的日常仍由照顧者安排。','家中的生活逐漸形成新的節奏。']);
 else if(chosen.group==='世界')ctx='目前世界處於「'+s.world.label+'」，'+s.city+'亦正適應這些變化。';
 else if(chosen.group==='關係'||chosen.group==='職業'||chosen.group==='遷徙'||chosen.group==='家庭')ctx='';
 else ctx=pick(s,['最近，你留意到生活正在改變。','這段日子，你重新思考自己的方向。','在'+s.city+'，你遇到一個值得考慮的機會。','你回想起以往的經歷，開始思考下一步。','你需要在目前的生活安排中作出決定。']);
 s.pending={id:chosen.id,group:chosen.group,title:chosen.title,body:(ctx?ctx+' ':'')+chosen.body,npcId:chosen.npcId||null,options:chosen.options.map(o=>JSON.parse(JSON.stringify(o))),date:date(s),major:isMajor(s,chosen),thought:thought(s,chosen)};
 s.lastGroup=chosen.group;s.used[chosen.id]=(s.used[chosen.id]||0)+1;s.recent.push(chosen.id);if(s.recent.length>9)s.recent.shift();
 if(chance(s,.5))s.pending.options.reverse();
 if(s.pending.major){s.life.lastMajor=s.month;s.life.lastMajorId=s.pending.id;writeDiary(s,'pending',s.pending);}
 else resolve(s,autoOption(s,s.pending),'routine');
 return s.pending;
}
function resolve(s,index,mode='player'){
 if(!s.pending||!s.active||![0,1].includes(index))return false;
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
 if((o.retire||o.tag==='退休')&&s.role!=='退休'){s.role='退休';s.income=Math.round(s.income*.27);}
 if(o.newPerson){let p={...o.newPerson,id:++s.npcSerial};s.npcs.push(p);if(p.relation==='伴侶'){l.married=false;l.widowed=false;l.lastPartner=s.month;}log(s,'身邊','你和'+p.name+'建立新連結',p.relation,true);}
 if(o.marry&&getPartner(s)){l.married=true;log(s,'身邊','你與'+getPartner(s).name+'結婚','雙方建立共同家庭。',true);}
 if(o.separate&&getPartner(s)){let p=getPartner(s);p.relation='昔日伴侶';l.married=false;l.lastPartner=s.month;log(s,'身邊','你與'+p.name+'分開生活','人生關係出現重大轉變。',true);}
 if(o.child){let p=npc(s,'子女',0,94);p.months=0;s.npcs.push(p);log(s,'身邊','家庭迎來'+p.name,'新的家庭成員誕生。',true);}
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
  if(a===6){s.role='學生';journal(s,'開始接受教育','新的學習階段展開。','里程碑');}
  if([6,10,14,18,23,30,42,55,68,78].includes(a)&&s.npcs.length<15)addFriend(s,a<=18?'朋友':a===23?'同事':'朋友',a);
  if(a===18){s.role='求職／進修';s.nextChoice=Math.min(s.nextChoice,s.month);}
  if([13,18,30,40,60,75,90].includes(a)){journal(s,a+'歲','人生進入新的階段。','里程碑');log(s,'個人',a+'歲生日','你踏入新的生命階段。');}
  if(a<18){s.stats.intellect=clamp(s.stats.intellect+rnd(s,0,2));s.education=clamp(s.education+(a>=6?2:0));s.stats.skill=clamp(s.stats.skill+rnd(s,0,2));}
  if(a>55)s.stats.health=clamp(s.stats.health-rnd(s,0,2));
 }
 // The economy changes over time; personal income and expenses respond to the location and world.
 if(a>=18){
  const expense=Math.round(75+(100-s.world.economy)*1.45+(100-s.world.climate)*.65+(s.npcs.filter(p=>p.alive&&p.relation==='子女'&&p.months<216).length*50));
  const received=Math.round(s.income*(.72+s.world.economy/170));
  s.life.monthlyIncome=received;s.life.monthlyExpense=expense;s.wealth=clamp(s.wealth+received-expense,-500000,1e8);
  if(s.wealth<0&&chance(s,.20))s.stats.stress=clamp(s.stats.stress+1);
  if(s.income>0&&s.role!=='退休'&&chance(s,.08)){s.career=clamp(s.career+1);s.income+=rnd(s,1,5);}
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
function summary(s){const strongest=Object.entries(s.flags).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]).join('、')||'探索';return {name:s.name,birth:s.birthYear,death:s.death?.date||date(s),age:age(s),location:s.birthCity,role:s.role,decisions:s.decisions,theme:strongest,wealth:s.wealth,happy:Math.round(s.stats.happy),relations:s.npcs.length,world:s.world.label,last:s.journal.slice(0,12),diary:(s.diary||[]).slice(0,12),routine:s.routineDecisions||0,player:s.playerDecisions||0,seed:s.seed};}
return {create,start,tick,advance,resolve,chooseEvent,summary,date,age,fmt,locs,TALENTS,TRAITS,JOBS,templateCount:T.length,migrate,lifeStatus,autoOption,thought,writeDiary,isMajor};
})();
if(typeof module!=='undefined')module.exports=Engine;
