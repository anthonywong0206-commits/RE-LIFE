/* RE:LIFE 1.0 – deterministic, entirely local agent-based simulation */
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
 return s;
}
function start(s,name){s.name=name.trim().slice(0,36)||personName(s);journal(s,'出生','你在'+s.birthCity+'出生，家境為'+s.family+'。','里程碑'); log(s,'身邊','新的生命誕生',s.name+'出生於'+s.birthCity+'。',true);log(s,'全球',s.world.label,s.world.description,true);return s;}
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
ev('old-retire','晚年','生活的新篇章','你開始考慮如何安排工作以外的時間。',[opt('逐步退休，享受生活',{health:5,happy:8,stress:-6,career:-2},'你把更多時間放回生活本身。','退休'),opt('保留部分有意義的工作',{reputation:4,skill:3,happy:3,stress:2},'你維持與工作的連結。','工作')],s=>s.role!=='退休'),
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
   log(s,'重大',event[0],event[1],true);journal(s,event[0],event[1],'世界');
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
 if(a>=18&&(s.income===0&&s.role!=='退休'||chance(s,.28)&&a<67)){
  const ops=jobOptions(s);d.push({id:'job-'+ops.map(o=>o.job).join('|'),group:'職業',title:s.income?'新的工作邀請':'投入職場',body:s.city+'的工作市場正在變動。兩份機會來到面前，選擇會影響你的收入、能力與生活節奏。',options:ops,weight:s.income===0?7:2});
 }
 if(a>=5&&a<20&&chance(s,.35)){const p=pick(s,living.filter(n=>n.relation==='朋友'||n.relation==='兄弟姊妹').length?living.filter(n=>n.relation==='朋友'||n.relation==='兄弟姊妹'):living);if(p)d.push({id:'friend-'+p.id+'-'+Math.floor(a/3),group:'關係',title:'和'+p.name+'的約定',body:p.name+'（'+p.relation+'）邀請你一起參加'+pick(s,['學習小組','社區活動','創作計劃','興趣聚會'])+'，你原本已有自己的安排。',npcId:p.id,options:[opt('履行約定，一同參加',{relation:8,empathy:4,happy:4},'你和'+p.name+'建立了一段新的共同經歷。','社群'),opt('坦誠交談，另約時間',{relation:2,will:4,skill:3},'你維持自己的計劃，也向對方說明原因。','獨立')],weight:2});}
 if(a>=18&&person&&chance(s,.62))d.push({id:'rel-'+person.id+'-'+Math.floor(a/4),group:'關係',title:person.name+'的近況',body:person.name+'（'+person.relation+'）最近'+(person.health<60?'需要更多生活支援':'正在重新安排工作與生活')+'。你可以選擇如何與對方維持連結。',npcId:person.id,options:[opt('主動安排見面並了解需求',{relation:8,empathy:5,stress:2,wealth:-65},'你花時間了解'+person.name+'真正需要的支援。','家庭'),opt('保持聯絡並協商可行安排',{relation:4,will:3,stress:-2},'你與對方找到較易持續的互動方式。','合作')],weight:2});
 if(a>=19&&a<68&&!living.some(p=>p.relation==='伴侶')&&chance(s,.28)){
 let p=addFriendCandidate(s);d.push({id:'partner-'+Math.floor(a/4),group:'關係',title:'一段可能的新關係',body:'你認識了'+p.name+'。你們在相處中逐漸發現共同的興趣，是否嘗試更深入了解彼此？',options:[{...opt('在雙方同意下嘗試建立親密關係',{empathy:5,happy:6},'你選擇讓關係慢慢發展。','愛情'),newPerson:p},{...opt('維持朋友，專注現在的生活',{will:4,happy:3},'你尊重彼此的步伐。','獨立'),newPerson:{...p,relation:'朋友'}}],weight:2});}
 if(a>=24&&a<55&&living.some(p=>p.relation==='伴侶')&&s.npcs.filter(p=>p.relation==='子女').length<3&&chance(s,.12)){
 d.push({id:'family-child-'+Math.floor(a/5),group:'家庭',title:'家庭的未來',body:'你和伴侶正在討論是否準備好迎接新的家庭成員。這將長期改變日常生活。',options:[{...opt('共同準備迎接下一代',{wealth:-650,stress:4,happy:5,relation:4},'你們開始規劃共同照顧的責任。','家庭'),child:true},opt('暫時維持現有生活安排',{stress:-3,happy:3,will:3},'你們尊重各自的步伐。','安穩')],weight:2});}
 if(a>=15&&chance(s,.24)){let li=rnd(s,0,locs.length-1),l=locs[li];if(l[0]!==s.city)d.push({id:'move-'+l[0]+'-'+Math.floor(a/5),group:'遷徙',title:'前往'+l[0]+'的機會',body:pick(s,['一個跨地區培訓計劃','新的居住安排','遠方的工作與合作網絡'])+'令你有機會前往'+l[0]+'。當地生活方式與現在有所不同。',options:[{...opt('展開新的旅程',{wealth:-360,will:5,stress:4,skill:3},'你開始適應'+l[0]+'的生活。','遷居'),move:li},opt('留在'+s.city+'，維持原有連結',{happy:4,relation:5,stress:-2},'你繼續在熟悉的社群生活。','家庭')],weight:2});}
 if(a>=55&&s.income>0&&s.role!=='退休'&&chance(s,.28))d.push({id:'retire-'+Math.floor(a/3),group:'職業',title:'工作與退休的選擇',body:'你正在考慮是否減少工作量，把更多時間用於自己重視的事情。',options:[{...opt('逐步退休，享受新的生活',{health:5,happy:6,stress:-5},'你開始新的退休階段。','退休'),retire:true},opt('繼續工作，重整日程',{career:4,happy:3,stress:-2},'你保持職業連結，調整工作節奏。','工作')],weight:3});
 return d;
}
function addFriendCandidate(s){return {name:personName(s),relation:'伴侶',months:Math.max(18,age(s)+rnd(s,-3,4))*12,alive:true,close:rnd(s,65,84),health:rnd(s,65,95),job:pick(s,JOBS),city:s.city,trait:pick(s,TRAITS),last:s.month};}
function chooseEvent(s){
 const a=age(s),stage=a<6?'幼年':a<13?'童年':a<18?'青年':a<40?'成年':a<60?'中年':'晚年';
 let list=T.filter(t=>(t.group===stage||(a>=40&&a<60&&t.group==='成年')||['世界','通用'].includes(t.group))&&t.condition(s)&&!(t.id==='adult-move')).map(t=>({...t,weight:t.group===stage?3:t.group==='世界'?1.8:1}));
 list.push(...dynamic(s));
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
 s.pending={id:chosen.id,group:chosen.group,title:chosen.title,body:(ctx?ctx+' ':'')+chosen.body,npcId:chosen.npcId||null,options:chosen.options.map(o=>JSON.parse(JSON.stringify(o))),date:date(s)};
 s.lastGroup=chosen.group;s.used[chosen.id]=(s.used[chosen.id]||0)+1;s.recent.push(chosen.id);if(s.recent.length>9)s.recent.shift();
 if(chance(s,.5))s.pending.options.reverse();
 return s.pending;
}
function resolve(s,index){
 if(!s.pending||!s.active||![0,1].includes(index))return false;
 const event=s.pending,o=event.options[index];stat(s,o.effect);s.decisions++;
 if(o.tag)s.flags[o.tag]=(s.flags[o.tag]||0)+1;
 if(o.job){s.role=o.job;s.income=o.pay;}
 if(o.move!==undefined){let l=locs[o.move];s.city=l[0];s.country=l[1];s.locIdx=o.move;log(s,'本地','你移居'+s.city,'新的居住地將影響未來機會。',true);}
 if((o.retire||o.tag==='退休')&&s.role!=='退休'){s.role='退休';s.income=Math.round(s.income*.27);}
 if(o.newPerson){let p={...o.newPerson,id:++s.npcSerial};s.npcs.push(p);log(s,'身邊','你和'+p.name+'建立新連結',p.relation,true);}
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
 s.lastDecision={date:date(s),title:event.title,choice:o.label,outcome:o.outcome+(extra?' '+extra:'')};
 journal(s,event.title,'選擇：'+o.label+'。 '+o.outcome+(extra?' '+extra:''),'決策');
 log(s,'個人',o.label,o.outcome);
 s.pending=null;s.nextChoice=s.month+rnd(s,3,12);
 return true;
}
function end(s,reason){s.active=false;s.pending=null;s.death={date:date(s),age:age(s),reason};journal(s,'人生終章',reason,'里程碑');log(s,'個人','模擬生命結束',reason,true);}
function tick(s){
 if(!s.active||s.pending)return false;
 s.month++;const a=age(s);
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
  s.wealth=clamp(s.wealth+received-expense,-500000,1e8);
  if(s.wealth<0&&chance(s,.20))s.stats.stress=clamp(s.stats.stress+1);
  if(s.income>0&&s.role!=='退休'&&chance(s,.08)){s.career=clamp(s.career+1);s.income+=rnd(s,1,5);}
 } else s.wealth=clamp(s.wealth+rnd(s,0,5),-500000,1e8);
 s.best.wealth=Math.max(s.best.wealth,s.wealth);
 if(chance(s,.35))s.stats.stress=clamp(s.stats.stress+(s.world.stability<40?1:-1));
 if(chance(s,.15))s.stats.happy=clamp(s.stats.happy+(s.stats.stress>65?-1:1));
 if(chance(s,.12))s.stats.health=clamp(s.stats.health+(s.stats.stress>72||s.world.climate<20?-1:1));
 if(s.month%2===0||chance(s,.55))worldNews(s);
 simulateNPC(s);
 for(let i=s.delayed.length-1;i>=0;i--)if(s.delayed[i].at<=s.month){const d=s.delayed.splice(i,1)[0];stat(s,d.effect);log(s,d.kind,d.title,d.body,true);journal(s,d.title,d.body,'因果');}
 // Mortality is not a fixed lifespan; age, health and stress contribute to simulated risk.
 const hazard=a<1?.0008:a<50?.00012:a<70?.00065+(100-s.stats.health)*.00003:a<90?.004+(a-70)*.00085+(100-s.stats.health)*.00012:.035+(a-90)*.006;
 if(s.stats.health<=0||a>=122||chance(s,hazard)){end(s,s.stats.health<=0?'健康狀況耗盡，生命走到了終點。':a>=85?'在年歲漸長後，你的人生迎來終章。':'人生在一次不可預見的變故中結束。');return true;}
 if(s.month>=s.nextChoice)chooseEvent(s);
 return true;
}
function advance(s,max=480){let count=0;while(s.active&&!s.pending&&count<max){tick(s);count++;}return count;}
function summary(s){const strongest=Object.entries(s.flags).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]).join('、')||'探索';return {name:s.name,birth:s.birthYear,death:s.death?.date||date(s),age:age(s),location:s.birthCity,role:s.role,decisions:s.decisions,theme:strongest,wealth:s.wealth,happy:Math.round(s.stats.happy),relations:s.npcs.length,world:s.world.label,last:s.journal.slice(0,12),seed:s.seed};}
return {create,start,tick,advance,resolve,chooseEvent,summary,date,age,fmt,locs,TALENTS,TRAITS,JOBS,templateCount:T.length};
})();
if(typeof module!=='undefined')module.exports=Engine;
