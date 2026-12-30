const assert=require('node:assert/strict'),E=require('./engine.js');
let noMajor=0,withMajor=0,uniqueWorld=new Set(),uniqueCities=new Set(),uniqueEvents=new Set(),lifeSignatures=new Set(),lifetimes=[],choices=0,months=0,immediateRepeats=0,delayedEffects=0,worldEvents=0,npcNews=0,routines=0,diaries=0,keyPaths=new Set(),emptyKeyPaths=0,storyEvents=new Set(),shocks=new Set(),routes={},initialRoutes={},minorityLives=0,studyGraduates=0,earlyChoices=0;
for(let i=1;i<=240;i++){
let seed=Math.imul(i,2654435761)>>>0;
let s=E.create(seed);
assert(s.birthYear>=2027&&s.birthYear<=2200);
assert(s.talents.length&&s.traits.length===2);
assert(s.worldEvents.every(x=>x.year<s.birthYear&&x.year>=2027));
uniqueWorld.add(s.world.label);uniqueCities.add(s.city);s.worldEvents.length?withMajor++:noMajor++;
E.start(s,'測試'+i);let seq=[],last=null;
while(s.active){
 const old=s.month;const elapsed=E.advance(s);
 assert(elapsed>0&&s.month>old);
 if(s.pending){
  if(s.pending.admission)assert(s.pending.options.length>=2);else assert.equal(s.pending.options.length,2);assert(s.pending.major);assert(s.pending.thought);if(s.pending.id.startsWith('v3-')){if(s.pending.id==='v3-adult-intimacy')assert(E.age(s)>=18);if(E.age(s)<=3)assert.equal(s.pending.decisionBy,'家人／照顧者');}if(E.age(s)<=3)earlyChoices++;
  assert.notEqual(s.pending.options[0].label,s.pending.options[1].label);
  assert.equal(E.tick(s),false);
  if(last===s.pending.id)immediateRepeats++;
  last=s.pending.id;seq.push(last);uniqueEvents.add(last);
  const saved=JSON.parse(JSON.stringify(s)),saved2=JSON.parse(JSON.stringify(s));const idx=(i+s.decisions)%s.pending.options.length;
  assert(E.resolve(saved,idx));assert(E.resolve(saved2,idx));assert.deepEqual(saved,saved2);s=saved;
  assert(!s.pending);
  assert(s.nextChoice>=s.month+3&&s.nextChoice<=s.month+12);
  for(let v of Object.values(s.stats))assert(Number.isFinite(v)&&v>=0&&v<=100);
  assert(Number.isFinite(s.wealth));choices++;
 }
 assert(s.month<=1464);
}
assert(s.death&&E.summary(s).decisions===s.decisions);for(const k of Object.keys(s.story.eventCounts))storyEvents.add(k);for(const x of s.story.incidentHistory)shocks.add(x.key);routes[s.story.school.route]=(routes[s.story.school.route]||0)+1;const first=s.story.school.initialRoute||'未分流';initialRoutes[first]=(initialRoutes[first]||0)+1;if(s.story.identity.orientation!=='異性傾向'||s.story.identity.identity!==s.story.identity.assigned)minorityLives++;if(s.story.school.graduated)studyGraduates++;
keyPaths.add(seq.join(' / '));if(!seq.length)emptyKeyPaths++;lifeSignatures.add([s.birthYear,s.birthCity,s.family,s.talents.join('、'),seq.join(' / '),s.lastRoutine?.title,s.death.date].join(' | '));assert.equal(s.playerDecisions,s.decisions);assert.equal(E.lifeStatus(s).items.length,8);assert(s.diary.length>0&&s.diary.some(d=>d.body));routines+=s.routineDecisions;diaries+=s.diary.length;lifetimes.push(E.age(s));months+=s.month;worldEvents+=s.worldEvents.length;
npcNews+=s.news.filter(x=>x.kind==='身邊').length;delayedEffects+=s.journal.filter(x=>x.type==='因果').length;
}
assert.equal(lifeSignatures.size,240);assert.equal(immediateRepeats,0);assert(noMajor>0&&withMajor>0);
console.log(JSON.stringify({testLives:240,templateCount:E.templateCount,choices,months,uniqueEventIds:uniqueEvents.size,distinctNewStoryEventIds:storyEvents.size,observedCrisisTypes:shocks.size,initialEducationRoutes:initialRoutes,finalEducationRoutes:routes,studyGraduates,childCaregiverKeyChoices:earlyChoices,minorityIdentitySeeds:minorityLives,distinctLifePaths:lifeSignatures.size,distinctCriticalSequences:keyPaths.size,livesWithoutCritical:emptyKeyPaths,routineDecisions:routines,diaryEntries:diaries,uniqueCities:uniqueCities.size,worldTypes:uniqueWorld.size,initialMajorEvents:withMajor,initialNoMajor:noMajor,immediateRepeats,delayedEffects,worldEvents,npcNews,minAge:Math.min(...lifetimes),maxAge:Math.max(...lifetimes),avgAge:Math.round(lifetimes.reduce((a,b)=>a+b,0)/lifetimes.length)},null,2));
