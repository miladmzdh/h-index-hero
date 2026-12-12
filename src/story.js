export const fields={
  'Biology':['Do gulls recognise a grant holder?','The microbiome of the shared mug','Juno and the disappearing control group','Bacterial growth on free tote bags'],
  'Computer science':['Predicting the length of a quick call','A neural net for finding HDMI cables','Can a printer smell fear?','Training a model on rejected grants'],
  'Urban studies':['A spatial analysis of free cake','Why the bus leaves as you arrive','Desire paths to the coffee machine','Cycling against the prevailing deadline'],
  'Psychology':['The five stages of reviewer grief','Is “just circling back” a threat?','Impostor syndrome in actual impostors','Collective amnesia after a meeting'],
  'History':['The first recorded reply-all','Lost minutes of the 1611 staff meeting','A short history of long introductions','The rise and fall of the overhead projector'],
  'Physics':['The half-life of a meeting biscuit','Quantum states of the office door','A black hole in the travel budget','Time dilation in the keynote queue'],
  'Economics':['The pastry market after a keynote','The hidden price of free coffee','An auction for the window desk','Inflation in the meaning of “minor”'],
  'Linguistics':['Eleven words for drizzle','What “interesting” really means','The syntax of polite rejection','An etymology of “quick question”']
}
export const labels={rep:'Reputation',joy:'Happiness',life:'Balance',bonds:'Connection',funds:'Funding',xp:'XP',cites:'Citations'}
export const chapters=['Arrival','First paper','Conference','Third paper','Defence','Job hunt','Postdoc','Final review','Epilogue']
export const goals={
  gate:[0,'gate','Meet Greta at the gate'],ideas:[0,null,'Catch 3 gold sparks'],
  intro:[1,'hall','Meet your supervisor'],read:[1,'library','Find the right references'],lab:[1,'lab','Test your hypothesis'],
  first:[1,'press','Submit your first paper'],revision:[1,'library','Reply to Reviewer #2'],resubmit:[1,'press','Hand in the revision'],
  email:[2,'gate','Pitch a conference talk'],poster:[2,'class','Win over the audience'],party:[2,'cafe','Go to the afterparty'],
  date:[2,'pier','Meet by the harbour'],study:[3,'lab','Choose your co-author'],field:[3,null,'Gather the field samples'],
  data:[3,'library','Check the results'],third:[3,'press','Publish paper three'],
  viva:[4,'hall','Defend your thesis'],jobs:[5,'pier','Open the job offers'],move:[5,'gate','Settle in at Northport'],
  stay:[5,'cafe','Make a plan with Rosa'],fund:[6,'council','Pitch a research grant'],mentor:[6,'class','Teach your first class'],
  last:[6,'press','Submit the team paper'],review:[7,'hall','Choose your future'],done:[8,'hall','Revisit your ending']
}
export function fresh(profile={}){
  return {
    version:1,name:'Alex',woman:false,hair:0,skin:0,field:'Urban studies',...profile,
    step:'gate',pos:[0,11.45],town:'Lindenhaven',papers:[],rep:24,joy:65,life:66,bonds:15,
    xp:0,funds:600,badges:[],diary:[],visits:{},elapsed:0,partner:'',quality:0,collected:[],
    close:false,doctor:false,ending:''
  }
}
export const hIndex=p=>p.papers.map(v=>v.cites).sort((a,b)=>b-a).filter((v,i)=>v>i).length
export const cites=p=>p.papers.reduce((sum,v)=>sum+v.cites,0)
export const chapter=p=>goals[p.step][0]
export function apply(p,changes){
  for(const [key,n] of Object.entries(changes)){
    if(key==='cites'){for(const paper of p.papers)paper.cites+=n}
    else if(key in labels)p[key]=Math.max(0,Math.min(key==='funds'||key==='xp'?Infinity:100,p[key]+n))
  }
}
export const samples={
  ideas:[[-2.2,5.6],[-4,.4],[-2.15,-4.7],[3.6,-2.8],[5.3,6.1]],
  field:[[9,-5.7],[5.3,-6.8],[2,-3.85],[4.4,1.9],[8.6,5.9],[-6.1,6],[-7,-6.9],[-10,-4.4]]
}
export const needed=p=>p.step==='ideas'?3:p.step==='field'?(p.team?4:6):0
export const remaining=p=>(samples[p.step]||[]).filter((_,i)=>!p.collected.includes(i))
export const record=(p,s)=>{if(!p.badges.includes(s))p.badges.push(s)}
export function publish(p,venue,bonus=0){
  const n=p.papers.length
  apply(p,{cites:1,xp:100,rep:6})
  p.papers.push({title:fields[p.field][n],venue,cites:1+bonus+Math.floor(p.quality/3)})
  p.quality=0
  record(p,['It begins','Frequent flyer','Thesis material','Team science'][n])
}
const partners={
  Noor:['Noor','A library researcher. A date might also produce a preprint.'],
  Rosa:['Rosa','The café owner. She can tell when you are checking email.'],
  Sam:['Sam','A furniture maker who builds the university sets on Fridays.'],
  Kofi:['Kofi','A postdoc with an offer from industry. Two careers, one map.']
}
const cityLove=p=>['Rosa','Sam'].includes(p.partner)
const partnerName=p=>p.partner||'Your friends'
export function endings(p){
  const routes=[
    ['Industry scientist','Your salary has a comma. You still read papers on the train because you like them.',true],
    ['Teaching professor','Your students vote you the Golden Chalk. Every seat is taken. It is Friday at nine.',p.teach>=2||p.bonds>=60,'2 teaching stars or 60 connection'],
    ['Tenured professor','A permanent contract and an office with a window. You use the first lab meeting to cancel the second.',p.grant&&p.rep>=65&&hIndex(p)>=3,'A grant, 65 reputation and h ≥ 3'],
    ['Science communicator','“Actually, It’s Complicated” tops the Veldish charts. Noor gets the first interview.',p.viral||p.partner==='Noor'||p.life>=75,'Go viral, date Noor or reach 75 balance'],
    ['Startup founder','The old espresso machine now predicts peer review. You and Sam lease a studio above the café.',p.startup||p.funds>=1700||p.partner==='Rosa'||p.partner==='Sam','A café prototype, 1,700 in funding or a date with Rosa or Sam']
  ]
  return routes.sort((a,b)=>Number(b[2])-Number(a[2]))
}
// Scene choices carry their visible trade-offs alongside the state transition.
// A skill test awards 0–3 stars. Its story always advances, including on a miss.
export function sceneFor(p){
  const title=fields[p.field][p.papers.length],name=p.name
  const scene=(speaker,heading,text,...choices)=>({speaker,heading,text,choices})
  const c=(label,help,next,change={},result='',effect=null,game=null)=>({label,help,next,change,result,effect,game})
  const paper=(venue,bonus=0)=>s=>publish(s,venue,bonus)
  const skill=(label,help,next,game,after)=>c(label,help,next,{},'',(s,n)=>{
    s.quality+=n;apply(s,{xp:15*n,rep:n*2});return after?.(s,n)||['A useful failure. Onward!','Promising pilot!','Replicated twice!','Perfect run!'][n]
  },game)
  switch(p.step){
  case 'gate':return scene('Greta · Campus gate','You made it, '+name+'!',
    '“I’m Greta. Juno, our cat, just scattered your notes! Walk through 3 gold sparks to get your ideas back.”',
    c('“Can Juno be my co-author?”','Make your first friend on campus.','ideas',{bonds:5},'Greta laughs. “Only if she writes the abstract.”',s=>record(s,'First friend')),
    c('“Race you, Juno!”','Get a head start on levelling up.','ideas',{xp:25},'Juno takes a shortcut through a hedge.',s=>record(s,'Off and running')))
  case 'intro':return scene('Prof. Brandvold','A quick project',
    '“'+(p.badges.includes('First friend')?'Greta says the cat’s on the team.':'Three ideas before coffee!')+' Let’s make ‘'+title+'’ your first paper.”',
    c('Share my research plan','Open methods earn a bonus citation.','read',{rep:5},'Noor has your reading list at the library.',s=>s.open=true),
    c('Start a lab group chat','More friends. More notifications.','read',{bonds:12,life:-4},'Mika added 38 people. Noor sent a reading list.',s=>s.team=true))
  case 'read':return scene('Noor · Library','Citation needed',
    '“Your supervisor sent 40 essential readings. I’ve narrowed it down to three. You owe me a biscuit.”',
    skill('Sort the references','Match three symbols in order.','lab','sort'),
    c('Join Noor’s reading club','Take the scenic route with new friends.','lab',{bonds:8,life:-5},'The book was good. The gossip was better.'))
  case 'lab':return scene('Mika · Lab','Your first experiment',
    '“Ready? We’ve got three tries before the lab closes. I’ve named the first file final_FINAL, just in case.”',
    skill('Run the experiment','Tap in the green zone for stronger results.','first','timing'))
  case 'first':return scene('Dr. Quist · Pagewright Press','Submit paper one',
    '“Your paper’s ready! The fancy journal rejects almost everyone. The friendly one has Reviewer #2.”',
    c('Try Nearly Everything','Aim high. You can always try another journal.','revision',{rep:2},'Rejected in 11 seconds. Six pages of notes.',s=>{s.reject=true;record(s,'Record rejection')}),
    c('Try the Diamond Society','Publish where everyone can read your paper.','revision',{bonds:4},'Major revision. Minor panic.',s=>record(s,'Diamond hands')))
  case 'revision':return scene('Reviewer #2',p.reject?'Rejected. With notes.':'Major revisions',
    '“Please cite my six papers, even the one on plums. Also, is that a cat in your control group?”',
    c('Recheck the controls','Noor will help. Evidence beats flattery.','resubmit',{rep:8,life:-5},'You found a real error!',s=>{s.quality+=3;record(s,'We thank the reviewer')}),
    c('Reply with a cat picture','A risky rebuttal. Excellent for morale.','resubmit',{joy:10,rep:-4},'The editor has asked for a print.'))
  case 'resubmit':return scene('Dr. Quist','Accepted!',
    '“We’re printing ‘'+title+'’. Are the whiskers in Figure 3 intentional?”',
    c('Release the paper','Earn your first citations and 100 XP.','email',{},'Published! Your h-index is 1.',paper(p.reject?'Journal of Solid Work':'Diamond OA',p.open?1:0)))
  case 'email':return scene('Felix · Autumn Symposium','One talk slot left',
    '“We pick the last speaker in five minutes! Can you pitch ‘'+title+'’ as your second paper?”',
    ...[true,false].map(personal=>{
      const odds=personal?Math.min(95,50+Math.floor(p.bonds/2)):25
      return c(personal?'Write Felix a personal pitch':'Send a reply-all template',odds+'% chance of a talk. Otherwise, a poster.','poster',personal?{life:-4}:{life:5,rep:-2},'',s=>{
        s.talk=Math.random()*100<odds
        if(!s.talk)record(s,'Poster resilience')
        return s.talk?'Talk accepted! The slot is yours.':'“We regret…” You got a poster.'
      })
    }))
  case 'poster':return scene('Dr. Felix Hartmann',p.talk?'A twelve-minute talk':'Poster 404',
    p.talk?'“Keep it short. I have a gong and I’ve been waiting all year to use it.”':'“Your poster’s beside the cinnamon buns. You’ve got the biggest audience here.”',
    skill(p.talk?'Beat the gong':'Pitch between bites','Answer the crowd to publish paper two.','party','crowd',(s,n)=>{
      apply(s,s.talk?{rep:5}:{bonds:8});s.viral=n===3;publish(s,'Autumn Symposium',n>1?1:0)
      return n===3?'You went viral! Paper two published.':'Paper two published in the proceedings!'
    }))
  case 'party':return scene('Rosa · After hours','The unofficial panel',
    'The keynote is doing karaoke. The dean is filming vertically. You have an early session tomorrow.',
    c('Beer and a terrible dance','The department will remember this.','date',{life:15,joy:15,bonds:12,rep:-8},'Your dance has a DOI.',s=>{s.danced=true;record(s,'Peer-reviewed moves')}),
    c('Dance with a zero-proof spritz','Leave before the dean finds the group chat.','date',{life:12,joy:10,bonds:7},'A perfect exit.',s=>{s.danced=true}),
    c('Network by the coat rack','Meet the grant panel. Miss the last bus.','date',{rep:10,life:-10,funds:250},'A very profitable coat rack.',s=>s.network=true))
  case 'date':return scene('Harbour lights','A night off',
    'The last ferry leaves at midnight. Who would you like to spend the evening with?',
    ...Object.entries(partners).map(([k,[who,help]])=>c('Date '+who,help,'study',{joy:8,bonds:10},'A second date with '+who+'!',s=>{s.partner=k;record(s,'Off the record')})),
    c('Friends and late-night noodles','Stay single and put down roots.','study',{life:8,bonds:8},'You found your people.'))
  case 'study':return scene('Mika · Lab','Scooped!',
    '“A rival beat us to ‘'+title+'’. For paper three, let’s see if we get the same result.”',
    c('Team up with the rival','Share credit. Gather just four samples.','field',{bonds:10,joy:5},'Four gold samples needed.',s=>{s.team=true}),
    c('Lead an independent study','Collect six samples for a citation bonus.','field',{rep:8,life:-6},'Six gold samples needed.',s=>{s.team=false;s.quality+=3}))
  case 'data':return scene('Noor · Library','A suspicious spreadsheet',
    '“Someone sorted just the dates. According to this, we started fieldwork in 1908.”',
    skill('Repair the dataset','Match the labels before the deadline.','third','sort'),
    c('Hire a data steward','Better documentation. More sleep.','third',{funds:-400,life:8},'File names now make sense.',s=>{s.quality+=2}))
  case 'third':return scene('Dr. Quist','The last chapter',
    '“One last paper and you can defend your thesis. I’ve started warming up the printer.”',
    c('Publish in Open Letters','Spend research funding for extra citations.','viva',{funds:-600},'Paper three published!',paper('Open Letters',2)),
    c('Deposit the free preprint','Keep your funding and share the accepted version.','viva',{bonds:5},'Your thesis is ready!',paper('Journal of Solid Work')))
  case 'viva':return scene('Prof. Brandvold','The defence',
    '“I said it would be quick.” The committee has three questions. Juno is sitting on your notes.',
    skill('Face the committee','Pass at your own pace. Extra stars earn reputation.','jobs','viva',(s,n)=>{
      s.doctor=true;record(s,'Dr. '+s.name);apply(s,{joy:12,cites:1})
      return 'Congratulations, Dr. '+s.name+'! '+n+'/3 · Hat unlocked'
    }))
  case 'jobs':return scene('Harbour · Two offers','Stay or move?',
    'A bigger lab in snowy Northport or a short contract in Lindenhaven? '+(p.partner?p.partner+' hopes you’ll stay.':'Your friends saved you a seat at the café.'),
    c('Move to Northport','Snow, a new campus and a larger lab budget.','move',{funds:1400,rep:7,life:-10},'Welcome to Northport!',s=>{s.town='Northport';s.pos=[0,12];record(s,'Northern lights')}),
    c('Stay in Lindenhaven','Keep your community. Build something with Rosa.','stay',{bonds:12,life:9},'The café saved you a seat.'))
  case 'move':return scene('Greta · Northport','The two-body problem',
    '“'+partnerName(p)+(cityLove(p)?' can’t leave work back home.':' can visit by train.')+' Your moving grant covers visits or a microscope. Which one?”',
    c('Spend it on visits','Make time for '+(p.partner||'your friends')+'.','fund',{funds:-600,bonds:15,joy:8},'A train ticket and a promise.'),
    c('Buy lab equipment',p.partner?'Long distance becomes a friendship.':'The group chat goes quiet.','fund',{rep:9,bonds:-15,joy:-8},'You have an excellent microscope.',s=>{s.partner='';s.equipment=true}))
  case 'stay':return scene('Rosa · Steady State Café','A side project',
    '“'+(p.partner==='Rosa'?'Our third date is a business meeting. ':'')+'Sam thinks we can predict rejection from the sound of an editor typing. Want in?”',
    c('Build the prototype','Unlock the founder path. Sacrifice weekends.','fund',{life:-9,bonds:5},'Your first customer is Reviewer #2.',s=>s.startup=true),
    c('Protect the weekend','No email until Monday.','fund',{life:15,joy:12},'Sunday belongs to you.'))
  case 'fund':return scene('Sam · Research Council','Grant roulette',
    '“Two stars win the grant. '+(p.network?'Your friend from the coat rack gives you one!':p.equipment?'That new microscope already earns you one!':'Aim for the green zone. The panel loves green.')+'”',
    skill('Pitch the panel','Win 1,500 in research funding.','mentor','timing',(s,n)=>{
      s.grant=n+Number(!!(s.network||s.equipment))>=2
      if(s.grant){apply(s,{funds:1500,rep:9});record(s,'Grant lottery winner');return 'Funded! +1,500 for your lab.'}
      return 'Excellent, but unfunded. Try the teaching route.'
    }),
    c('Join a funded consortium','Guaranteed grant. You write the reports.','mentor',{life:-12,funds:500},'Funded! You have 47 new emails.',s=>s.grant=true))
  case 'mentor':return scene('Tobias · Lecture hall','Is the exam on the exam?',
    '“Half the class is asleep. The other half found the answer key in your slides. Do we still have a quiz?”',
    skill('Wake up the class','Tap the right answers. Earn teaching stars.','last','crowd',(s,n)=>{s.teach=n;apply(s,{bonds:n*4});return n+' teaching stars · Class dismissed!'}))
  case 'last':return scene('Dr. Quist','Who goes first?',
    'Your student did the analysis. The dean suggested the font. Both would like first authorship.',
    c('Credit the student','A collaborator for life.','review',{bonds:15,rep:8,cites:1},'Team paper accepted!',paper('Transactions',2)),
    c('Propose joint first authors','Share the spotlight and the proof corrections.','review',{life:6,rep:6},'Equal contribution!',paper('Journal of Solid Work',1)))
  case 'review':return scene('Prof. Brandvold','Choose your future',
    '“You came all the way from Doodlebrook with a notebook full of ideas. Dr. '+name+', what’s next?”',
    ...endings(p).map(([role,story,ok,need])=>({...c(role,ok?story:need,'done',{xp:250},'',s=>{s.ending=role;s.epilogue=story;record(s,role)}),locked:!ok})))
  }
}
export function resolve(p,choice,stars=0){
  if(choice.locked||p.funds+(choice.change.funds||0)<0)throw Error('Choice unavailable')
  const before=chapter(p),old=p.step
  apply(p,choice.change)
  const output=choice.effect?.(p,stars)
  const result=typeof output==='string'?output:choice.result
  p.step=choice.next
  p.collected=[]
  if(chapter(p)!==before)apply(p,{cites:1})
  apply(p,{xp:25})
  p.diary.unshift([choice.label,result||p.ending])
  return {old,result}
}
