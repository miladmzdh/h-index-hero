// Different fields start with the same empty biscuit tin. These titles are
// also used for the player's published papers, so keep field keys stable.
export const fields={
  'Biology':['Do gulls steal biscuits?', 'Which gull gets there first?', 'Gulls at the next harbour', 'How chicks learn to raid a picnic'],
  'Computer science':['Can a camera spot a biscuit thief?', 'Why the camera blamed a potato', 'The camera test in the rain', 'A lid that sends a warning'],
  'Urban studies':['Where do picnic biscuits vanish?', 'Do benches attract hungry visitors?', 'The bench test in another park', 'A picnic map for Doodlebrook'],
  'Psychology':['Who takes the last biscuit?', 'Does anyone notice a missing crumb?', 'The last biscuit in a new room', 'What makes sharing easier?'],
  'History':['Who emptied the royal biscuit tin?', 'A trail of crumbs in the archives', 'Two diaries from the same picnic', 'The first biscuit strike'],
  'Physics':['How far can a biscuit roll?', 'Why crumbs land in keyboards', 'The biscuit test on a steeper hill', 'A tray that catches crumbs'],
  'Economics':['How fast do free biscuits go?', 'What would you pay for the last one?', 'The same price at a new stall', 'The hidden cost of free biscuits'],
  'Linguistics':['What does “just one biscuit” mean?', 'Is “help yourself” a trap?', 'Two towns and one tea invitation', 'How to ask for the last biscuit']
}
const findings={
  'Biology':'The same gull came back in a different hat.',
  'Computer science':'The camera spotted every biscuit. And a potato.',
  'Urban studies':'Most crumbs turned up by the benches.',
  'Psychology':'The last biscuit lasted longer when people were watching.',
  'History':'The royal diary mentions an unusually full guard.',
  'Physics':'One biscuit rolled all the way to the harbour.',
  'Economics':'The free biscuits vanished before we set up the scales.',
  'Linguistics':'Half the room thought “just one” meant “one at a time”.'
}
export const labels={rep:'Reputation',joy:'Happiness',life:'Balance',bonds:'Connection',funds:'Funding',xp:'XP',cites:'Citations'}
// These indices also identify saved postcards and visits to friends.
export const chapters=['Arrival','Paper one','Conference','Paper three','Defence','Job offers','My own team','My future','Epilogue']
export const lessons=[
  'I came here to find answers and spent my first day chasing questions.',
  'It took months to write one paper, then two experts had to check my work.',
  'I had to explain months of work to a room full of strangers in a few minutes.',
  'We repeated a study to see if someone else could get the same answer.',
  'I explained all three papers to a committee and now you can call me Doctor!',
  'Picking a job also means deciding how far I’ll live from the people I love.',
  'I used to need a teacher, and today a student put my name on our paper.',
  'One little question about biscuits gave me a whole career.',
  'Save me a seat at the next picnic.'
]
export const goals={
  gate:[0,'gate','Meet Greta'],ideas:[0,null,'Catch the gold sparks'],
  intro:[1,'hall','Meet your supervisor'],read:[1,'library','Match the papers'],lab:[1,'lab','Test your idea'],
  write:[1,'library','Write your paper'],first:[1,'press','Send your paper'],cake:[1,'press','Meet Reviewer 1'],
  revision:[1,'library','Answer Reviewer 2'],resubmit:[1,'press','Build a journal issue'],
  email:[2,'class','Ask to give a talk'],parking:[2,'gate','Free the conference car'],poster:[2,'class','Share paper two'],party:[2,'cafe','Join the party'],
  date:[2,'pier','Take the evening off'],study:[3,'lab','Plan a second test'],field:[3,null,'Gather samples'],
  data:[3,'library','Check your results'],third:[3,'press','Publish paper three'],
  viva:[4,'class','Explain your thesis'],jobs:[5,'pier','Compare two jobs'],moving:[5,'gate','Free the moving van'],move:[5,'gate','Settle in at Northport'],
  stay:[5,'cafe','Plan your weekend'],fund:[6,'council','Find lab funding'],mentor:[6,'class','Clear your inbox'],
  last:[6,'press','Give your team credit'],review:[7,'hall','Choose your future'],done:[8,'hall','Revisit your ending']
}
export function fresh(profile={}){
  return {
    version:1,name:'Alex',woman:false,hair:0,skin:0,field:'Urban studies',...profile,
    step:'gate',pos:[0,11.45],town:'Lindenhaven',papers:[],rep:24,joy:65,life:66,bonds:15,
    xp:0,funds:600,badges:[],diary:[],visits:{},partner:'',quality:0,collected:[],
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
  Noor:'A library researcher who loves comics.',
  Rosa:'The café owner. Saves the best table for you.',
  Sam:'A furniture maker who builds stage sets.',
  Kofi:'A researcher who knows every ferry by name.'
}
const cityLove=p=>['Rosa','Sam'].includes(p.partner)
const partnerName=p=>p.partner||'Your friends'
export function endings(p){
  const routes=[
    ['Industry scientist','You build things people use. The picnic tin now has a gull-proof lid.',true],
    ['Teaching professor','Your students vote you the Golden Chalk. Even the Friday class is full.',p.teach>=2||p.bonds>=60,'2 teaching stars or 60 connection'],
    ['Tenured professor','Your contract finally has no end date. Your first act is to cancel a meeting.',p.grant&&p.rep>=65&&hIndex(p)>=3,'A grant, 65 reputation and h-index 3'],
    ['Science communicator','You explain science on the radio. Pip calls in with a question every week.',p.viral||p.partner==='Noor'||p.life>=75,'3 talk stars, a date with Noor or 75 balance'],
    ['Startup founder','Your café gadget predicts bad news from the sound of an editor typing.',p.startup||p.funds>=1700||p.partner==='Rosa'||p.partner==='Sam','Build the café gadget, save 1,700 or date Rosa or Sam']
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
    // Only the work behind this manuscript affects its future citation bonus.
    if(['read','lab','write','revision','poster','data'].includes(s.step))s.quality+=n
    apply(s,{xp:15*n,rep:n*2})
    return after(s,n)
  },game)
  switch(p.step){
  case 'gate':return scene('Greta · Campus gate','You made it, '+name+'!',
    '“I’m Greta. Juno, our cat, scattered your notes! Collect 3 gold sparks to get your ideas back.”',
    c('“Can Juno help write my paper?”','Make a friend on campus.','ideas',{bonds:5},'“Only if she stops eating it.”',s=>record(s,'First friend')),
    c('“Race you, Juno!”','Get a head start.','ideas',{xp:25},'Juno takes a shortcut through a hedge.',s=>record(s,'Off and running')))
  case 'intro':return scene('Prof. Brandvold','A biscuit mystery',
    '“Your cousin Pip says the biscuit tin is empty. Here’s our first question. '+title+'”',
    c('Share my plan','Others can repeat the test and cite your work.','read',{rep:5},'Your plan is up. Time to look for clues.',s=>s.open=true),
    c('Ask the team for ideas','More friends, more messages.','read',{bonds:12,life:-4},'Mika sent 38 messages. One is a clue.',s=>s.team=true))
  case 'read':return scene('Noor · Library','Has anyone tried this?',
    '“Your supervisor said to read a few papers. Then the ceiling opened. Group similar studies to see what we know.”',
    skill('Rescue the reading list','Swap neighbours. Line up 3 matching papers.','lab','read',(_,n)=>n===3?'You found three papers that cite each other in a circle.':'We found a clue! Take it to the lab.'))
  case 'lab':return scene('Mika · Lab','A fair test',
    '“We need biscuit samples. Someone used our lab for a bath toy experiment. I have a bad feeling about this.”',
    skill('Catch the samples','Save the jars. Dodge the ducks.','write','lab',(_,n)=>n===3?'Excellent. The ducks have filed a complaint.':'Samples saved. Now explain what you found.'))
  case 'write':return scene('Noor · Library','A blank page',
    '“'+findings[p.field]+' Tell Pip what you asked, tried and found.”',
    skill('Write the paper','Guide your pen through 1, 2 and 3.','first','write',(s,n)=>{
      record(s,'First draft')
      return n===3?'A spotless draft. Even the cat approves.':'Draft saved as FINAL_final_really_final.'
    }))
  case 'first':return scene('Dr. Quist · Journal','Send your paper',
    '“A journal prints new discoveries. First, two experts called reviewers check your work.”',
    c('Try Nearly Everything','Detailed advice. A long wait.','cake',{rep:2,life:-4},'Rejected! You revise for the Journal of Solid Work.',s=>{s.reject=true;record(s,'Record rejection')}),
    c('Try the Diamond Society','A free journal the whole family can read.','cake',{bonds:4},'Two reviewers have your paper.',s=>record(s,'Diamond hands')))
  case 'cake':return scene('Reviewer 1',p.reject?'A second chance':'The first review',
    '“A fine paper. I found one tiny mistake on page six. You forgot to take a cake break.”',
    skill('Take a cake break','Tap the cake.','revision','cake',s=>{
      apply(s,{joy:6});record(s,'Piece of cake')
      return 'One happy reviewer. One very thick envelope.'
    }))
  case 'revision':return scene('Reviewer 2','A dragon in the margins',
    '“Where’s your proof?” The notes go on for 12 pages. In your head, Reviewer 2 grows wings.',
    skill('Fly the paper plane','Dodge ink and deliver 3 pages of proof.','resubmit','dragon',(s,n)=>{
      record(s,'Ink tamer')
      return n===3?'Every comment answered. The dragon purrs.':'You fixed a mistake and sent the evidence.'
    }))
  case 'resubmit':return scene('Dr. Quist · Journal','Accepted!',
    '“Your paper is in! Now the printer has mixed it up with 45 others. Help us put the journal together.”',
    skill('Run the printing press','Make matches and chain them to upgrade the journal.','email','publish',(s,n)=>{
      const bonus=Number(!!p.open)+Number(!!p.reject)+Math.floor(n/3)
      publish(s,p.reject?'Journal of Solid Work':'Diamond OA',bonus)
      if(n===3)record(s,'Editor in chief')
      return 'Paper one is out! Someone mentioned your work. That’s a citation.'
    }))
  case 'email':return scene('Felix · Conference','One talk left',
    '“We’re planning a meeting for researchers. Tell me why we should hear about ‘'+title+'’.”',
    ...[true,false].map(personal=>{
      const odds=personal?Math.min(95,50+Math.floor(p.bonds/2)):25
      return c(personal?'Write a personal email':'Send the usual email',odds+'% chance of a talk. Otherwise, a poster.','parking',personal?{life:-4}:{life:5,rep:-2},'',s=>{
        s.talk=Math.random()*100<odds
        if(!s.talk)record(s,'Poster resilience')
        return s.talk?'You got the talk!':'No talk this time. You can show a poster.'
      })
    }))
  case 'parking':return scene('Greta · Campus gate','Peer parking',
    '“The conference starts soon. The dean parked across the exit. Apparently parking is beneath a professor.”',
    skill('Free the conference car','Slide the other vehicles out of its way.','poster','parking',(s,n)=>{
      if(n===3){record(s,'Professor of parking');apply(s,{joy:5})}
      return n===3?'Early enough to get the only working microphone.':'You made it! The dean is still looking for a space.'
    }))
  case 'poster':return scene('Felix · Conference',p.talk?'The shortest talk':'The poster table',
    p.talk?'“You get three minutes for a whole year of research. I brought a gong.”':'“Your poster is next to the cinnamon buns. You’ve got the biggest crowd here.”',
    skill('Reach your audience','Turn the pieces to connect the path.','party','crowd',(s,n)=>{
      apply(s,s.talk?{rep:5}:{bonds:8});s.viral=n===3;publish(s,'Autumn Symposium',n>1?1:0)
      return n===3?'Pip saw you on the news! Paper two is out.':'The conference printed paper two!'
    }))
  case 'party':return scene('Rosa · Café','Off the clock',
    '“The dean wants a dance contest. A research team wants to talk. The last bus leaves in ten minutes.”',
    c('Do the biscuit dance','Make new friends. Risk a silly nickname.','date',{life:15,joy:15,bonds:12,rep:-8},'They call you Professor Crumbs.',s=>{s.danced=true;record(s,'Peer-reviewed moves')}),
    c('Dance straight to the bus','One song, then a good night’s sleep.','date',{life:12,joy:10,bonds:7},'You catch the bus on the last beat.',s=>{s.danced=true}),
    c('Meet the team','Get help with funding. Walk home.','date',{rep:10,life:-10,funds:250},'A new teammate offers help with your grant.',s=>s.network=true))
  case 'date':return scene('Harbour lights','A night off',
    'For once, the laptop is shut. Would you like a night with friends or a date by the water?',
    c('Noodles with friends','Stay single and enjoy the sunset.','study',{life:8,bonds:8},'You found your people.'),
    ...Object.entries(partners).map(([who,help])=>c('Date '+who,help,'study',{joy:8,bonds:10},'A second date with '+who+'!',s=>{s.partner=who;record(s,'Off the record')})))
  case 'study':return scene('Mika · Lab','Someone beat us to it',
    '“Another team published ‘'+title+'’ first. Let’s repeat their test to see if we get the same result.”',
    c('Join their team','Share the work. Gather 4 samples.','field',{bonds:10,joy:5},'Your new teammates take two samples.',s=>{s.team=true}),
    c('Run my own test','Gather 6 samples for an extra citation.','field',{rep:8,life:-6},'A fresh test takes more time.',s=>{s.team=false;s.quality+=3}))
  case 'data':return scene('Noor · Library','A suspicious chart',
    '“This graph says our picnic started in 1908. The printer mixed up our results with the university archives.”',
    skill('Save the results','Catch the charts. Let the junk fall.','third','data',()=>'Picnic length corrected from 118 years to 25 minutes.'),
    c('Hire a data expert','Spend lab funds to get some sleep.','third',{funds:-400,life:8},'The dates make sense again.',s=>{s.quality+=2}))
  case 'third':return scene('Dr. Quist · Journal','Paper three',
    '“Your test got the same result! We can print it now. Should everyone get a free copy?”',
    c('Make the journal copy free','Spend lab funds to reach more readers.','viva',{funds:-600},'Pip printed a copy for the fridge.',paper('Open Letters',2)),
    c('Share my own copy','Save the lab budget. Post the accepted draft.','viva',{bonds:5},'All three papers are ready.',paper('Journal of Solid Work')))
  case 'viva':return scene('Thesis committee','The big day',
    'Your three papers are now a book called a thesis. To earn your PhD, explain it to three experts.',
    skill('Defend my thesis','Take your time. You know this work.','jobs','viva',(s,n)=>{
      s.doctor=true;record(s,'Dr. '+s.name);apply(s,{joy:12,cites:1})
      return 'Congratulations, Dr. '+s.name+'! '+n+'/3 stars'
    }))
  case 'jobs':return scene('Harbour · Two offers','Stay or move?',
    'Your PhD is done. So is your job! Two labs make offers. '+(p.partner?p.partner+' hopes you’ll stay.':'Your friends saved you a seat at the café.'),
    c('Move to Northport','A bigger lab budget, far from home.','moving',{funds:1400,rep:7,life:-10},'You packed 37 boxes of books and one sock.'),
    c('Stay in Lindenhaven','A shorter job near your friends.','stay',{bonds:12,life:9},'The café saved you a seat.'))
  case 'moving':return scene('Greta · Campus gate','One last obstacle',
    '“The moving van is ready. So are six other professors with exactly the same moving date.”',
    skill('Get the van out','Clear a path to the exit. Next stop, Northport!','move','moving',(s,n)=>{
      s.town='Northport';s.pos=[0,12];record(s,'Northern lights')
      if(n===3)apply(s,{life:5})
      return 'Welcome to snowy Northport! You left your coat in box 37.'
    }))
  case 'move':return scene('Greta · Northport','One moving grant',
    '“'+partnerName(p)+(cityLove(p)?' can’t leave work back home.':' can visit by train.')+' Your grant covers visits or a microscope. Which one?”',
    c('Buy train tickets','Make time for '+(p.partner||'your friends')+'.','fund',{funds:-600,bonds:15,joy:8},'A train ticket and a promise.'),
    c('Get the microscope',p.partner?'Stay friends across the distance.':'Fewer weekends with friends.','fund',{rep:9,bonds:-15,joy:-8},'A new tool for your next study.',s=>{s.partner='';s.equipment=true}))
  case 'stay':return scene('Rosa · Café','A weekend project',
    '“Sam wants to predict rejection by the sound of an editor typing. Can you help build a gadget?”',
    c('Build it together','Try starting a company. Give up weekends.','fund',{life:-9,bonds:5},'Your first customer is Reviewer 2.',s=>s.startup=true),
    c('Keep my weekends','No email until Monday.','fund',{life:15,joy:12},'Sunday belongs to you.'))
  case 'fund':return scene('Sam · Grant desk','A grant for the lab',
    '“A grant pays for research. You need two stars. '+(p.network?'Your new teammate earned one.':p.equipment?'Your microscope earns one.':'Even good plans can miss out.')+'”',
    skill('Plan my budget','Fit the equipment into the space.','mentor','grant',(s,n)=>{
      s.grant=n+Number(!!(s.network||s.equipment))>=2
      if(s.grant){apply(s,{funds:1500,rep:9});record(s,'Grant winner');return 'Funded! Your lab gets 1,500.'}
      return 'Good plan, no funds. Time to teach.'
    }),
    c('Join a funded team','A smaller grant. You write the reports.','mentor',{life:-12,funds:500},'Funded! You have 47 new emails.',s=>s.grant=true))
  case 'mentor':return scene('Tobias · Meeting house','The reply-all disaster',
    '“One student emailed the class to ask when the exam is. Everyone replied ‘I don’t know’. Now we can’t find the timetable!”',
    skill('Rescue the lesson','Bounce the ball off your eraser to clear the emails.','last','inbox',(s,n)=>{
      s.teach=n;apply(s,{bonds:n*4})
      if(n===3)record(s,'Inbox zero')
      return 'The exam is on Friday. The class sends 36 thank-you emails.'
    }))
  case 'last':return scene('Dr. Quist · Journal','Who goes first?',
    'Your student wrote ‘'+title+'’ with you. The dean picked the font. Who gets first place on the paper?',
    c('Put the student first','Reward their hard work.','review',{bonds:15,rep:8,cites:1},'Your student calls home to share the news.',paper('Transactions',2)),
    c('Share first place','Both of you share the credit and the edits.','review',{life:6,rep:6},'Two proud authors. One proud font.',paper('Journal of Solid Work',1)))
  case 'review':return scene('Prof. Brandvold','Choose your future',
    '“Mystery solved, Dr. '+name+'! Pip kept the last biscuit for when you came home. What’s next?”',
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
