import './style.css'
import {world} from './world.js'
import {stops,distance,route,free} from './map.js'
import {fields,labels,chapters,goals,fresh,apply,chapter,hIndex,cites,remaining,needed,samples,record,sceneFor,resolve} from './story.js'
import {Sound} from './audio.js'
import {I,esc,btn,circle,logo} from './ui.js'
import {registerGame,installGame,isInstalled} from './install.js'
import {load,store,api,post,milestone,sharing} from './save.js'
import {letter} from './inbox.js'
import {challenge} from './mini.js'

const $=q=>document.querySelector(q), game=$('#game'), popup=$('#popup'), canvas=$('#scene')
const sound=new Sound(), opts=load('.prefs')||{music:true,sfx:true}
sound.set(opts)
registerGame()
const view=init()
function init(){
  try{return world(canvas)}
  catch(e){
    console.error(e)
    game.innerHTML='<div class="card"><h2>3D is unavailable</h2><p>Open the game in Safari or Chrome with hardware acceleration enabled. This game needs WebGL 2.</p><button onclick="location.reload()">Try again</button></div>'
    throw e
  }
}
let saved=load(), p=saved||fresh(), mode='home', previous=performance.now(), frameTime=0,dirty=false
let currentClose,mini,near='',target='',items=[],keys=new Set(),stick=null,drag=null,journey=[],destination='',speed=0,heading=Math.PI
let time=0,dash=0,cooldown=0,stepAt=0,combo=0,streakUntil=0,danceUntil=0,toastTimer,latestAction=0
let preview,customizing=false,firstSave=true
const stats=['rep','joy','life','bonds']
const statIcon={rep:'Star',joy:'Sun',life:'Heart',bonds:'Users'}
const rewards=changes=>'<div class="reward">'+Object.entries(changes).map(([k,n])=>`<span class="${n<0?'loss':''}">${n>0?'+':''}${n} ${labels[k]}</span>`).join('')+'</div>'
function save(){
  if(!saved)return
  dirty=false
  if(!store(saved)&&firstSave){firstSave=false;toast('Storage unavailable. This session cannot be saved.',6000)}
}
function toast(text,ms=2450){
  const t=$('#toast');clearTimeout(toastTimer)
  t.textContent=text;t.classList.toggle('show',!!text)
  if(text)toastTimer=setTimeout(()=>{t.className=''},ms)
}
function stop(){
  keys.clear();stick=null;drag=null;journey=[];destination='';speed=0;dash=0
  if($('.knob'))$('.knob').style.transform=''
}
function close(){
  mini?.();mini=null;popup.innerHTML='';currentClose=null
  stop()
  if(mode==='play')save()
}
function panel(kicker,title,html,exit=close){
  stop();currentClose=exit;toast('')
  popup.innerHTML=`<section class="card" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="header"><div><div class="kicker">${esc(kicker)}</div><h2>${esc(title)}</h2></div>${exit?circle('exit','X','Close'):''}</div>${html}</section>`
  if(exit)$('#popup [data-do=exit]').onclick=exit
}
const action=(id,fn)=>{const b=document.querySelector('[data-do="'+id+'"]');if(b)b.onclick=fn}
function controls(){
  game.innerHTML=`<div class="top">${circle('mute',opts.music||opts.sfx?'Volume2':'VolumeX','Toggle sound')}${circle('prefs','Settings','Settings')}</div>
    <div class="cover">${logo()}<div class="actions">
    ${btn('play',saved?'Continue':'Start adventure','Play','big')}
    <div class="split">${btn('help','How to play','CircleHelp','secondary')}${saved?btn('new','New game','RotateCcw','secondary'):isInstalled()?'':btn('install','Install','Smartphone','secondary')}</div>
    </div></div>`
  action('play',()=>saved?start(saved):designer(false))
  action('new',()=>designer(false))
  action('help',help);action('install',install);action('prefs',settings)
  action('mute',()=>{opts.music=opts.sfx=!(opts.music||opts.sfx);changeSound();controls()})
}
function home(){
  close();mode='home';customizing=false;p=saved||fresh();view.dress(p);controls()
}
async function install(){
  const state=await installGame()
  if(state==='installed')return toast('Already installed!')
  if(state!=='manual')return
  panel('Play on your phone','Add to Home Screen',`<div class="stack">
    <p><b>iPhone</b> · Open this link in Safari. Tap Share, then Add to Home Screen. Turn on Open as Web App if offered.</p>
    <p><b>Android</b> · Open in Chrome. Tap the menu, then Install app or Add to Home screen.</p>
    <p class="fine">Open the new icon online once before playing. Save progress lives on this device. Safari and the installed game may use separate saves.</p>
    ${btn('ok','Got it','Check')}</div>`);action('ok',close)
}
function help(){
  panel('Quick guide','How to play',`<div class="stack">
    <p><b>Publish three papers, defend your thesis, then pick your future.</b> A rejection always gives you another way forward.</p>
    <div class="list"><b>Move and explore</b>Drag the joystick or the ground. Tap a spot to walk there. Tap a person or their name to talk.</div>
    <div class="list"><b>Follow the gold marker</b>Tap your objective for automatic directions. Gather sparks in quick succession for bonus XP.</div>
    <div class="list"><b>Take a detour</b>Open the map to find coffee, friends and the department cat. Track your CV and wellbeing in your journal.</div>
    <small>Keyboard · WASD or arrows to move, E to talk, Space to dash, M for map, J for journal, Esc to pause.</small>
    ${btn('got','Got it','Check')}</div>`);action('got',close)
}
function changeSound(){sound.set(opts);store(opts,'.prefs')}
function settings(){
  const playing=mode==='play'
  const toggle=(k,label,ic,on)=>btn(k,'<b>'+label+'</b><span class="tag '+(on?'':'off')+'">'+(on?'On':'Off')+'</span>',ic,'switch')
  panel(playing?'Game paused':'H-Index Hero','Settings',`<div class="stack">
    ${toggle('music','Music','Music',opts.music)}${toggle('sfx','Sound effects','Volume2',opts.sfx)}
    ${playing?toggle('zoom','Closer camera','Target',p.close)+btn('edit','Edit character','Pencil','switch'):''}
    ${btn('guide','How to play','CircleHelp','switch')}
    ${!isInstalled()?btn('add','Install game','Smartphone','switch'):''}
    ${api?(playing?feedbackButton()+statsButton():'<small>Autosaves on this device. Optional sharing is available in the pause menu.</small>'):'<small class="fine">Progress saves on this device. No play statistics or email addresses are sent by this build.</small>'}
    ${playing?btn('home','Save and return to title','Home','secondary'):''}
    ${btn('resume',playing?'Resume':'Done','Check')}</div>`)
  for(const k of ['music','sfx'])action(k,()=>{opts[k]=!opts[k];changeSound();if(!playing)controls();settings()})
  action('zoom',()=>{p.close=!p.close;save();settings()})
  action('add',install);action('guide',help);action('edit',()=>designer(true))
  action('home',home);action('resume',close);action('privacy',privacy)
  action('feedback',()=>feedback(settings))
}
const serviceNote='Your save stays on this device. H-Index Hero uses ChatGPT Sites for optional submissions. No account needed.'
const counters=api==='counters'
const countsNote='Count API (countapi.mileshilliard.com) sees your IP. Public counts can’t be undone. No name, email or game ID is sent. No account needed.'
function statsButton(){
  return counters?btn('privacy','Play counts · '+(sharing(p)?'On':'Off'),'Users','switch'):btn('privacy','Play stats & updates','Mail','switch')
}
function offerCounts(){
  if(!counters||p.step!=='gate'||p.countsAsked)return ''
  return `<label class="counts-offer"><input type="checkbox" id="optCounts">
    <span><b>Share play counts (optional)</b>
    <small>Count this run and whether you publish, defend and finish. ${countsNote}</small></span></label>`
}
function setCounting(player,on){
  player.countsAsked=true
  player.run=on?'on':null
  player.runService=api
  if(on){
    milestone(player,'start')
    if(player.papers.length)milestone(player,'publish',player.papers.length)
    if(player.doctor)milestone(player,'defend')
    if(player.ending)milestone(player,'finish')
  }
  save()
}
function countSettings(){
  const on=sharing(p)
  panel('Always optional','Play counts',`<div class="stack">
    <p>Count this run and whether you reach publication, defence and the ending. Your save stays on this device. You can stop sharing at any time.</p>
    <small class="fine">${countsNote}</small>
    ${btn('share',on?'Stop sharing':'Share play counts','Users','primary')}
    ${btn('back','Back','','chip')}</div>`)
  action('share',()=>{setCounting(p,!on);close();toast(on?'Future play counts are off.':'Play counts enabled for this run.')})
  action('back',close)
}
function feedbackButton(){
  return btn('feedback',p.feedbackSent?'Feedback sent':'Playtest feedback',p.feedbackSent?'Check':'MessageCircle','switch',p.feedbackSent?'disabled':'')
}
function feedback(back){
  if(!api||p.feedbackSent)return
  panel('Optional playtest feedback','Would you play again?',`<div class="stack">
    <label><span class="label">Your role in real life (optional)</span>
    <select id="realRole"><option value="private">Prefer not to say</option><option value="phd">PhD student</option>
    <option value="postdoc">Postdoc</option><option value="faculty">Faculty</option><option value="other">Other</option></select></label>
    <p>${counters?'Tap to add your answer and optional role to separate public tallies. The game doesn’t link them to each other or your progress.':'Tap to send your answer, role selection and a random feedback ID. Feedback stays separate from email and play stats.'}</p>
    <small class="fine">${counters?countsNote:serviceNote}</small>
    <div class="row ratings">${['Yes','Maybe','No'].map(label=>btn('rate'+label,label,'','secondary')).join('')}</div>
    <div class="fine" id="ratingStatus" role="status"></div>
    ${btn('skip','Back','','chip')}</div>`,back)
  action('skip',back)
  const player=p, role=$('#realRole'), status=$('#ratingStatus'), buttons=popup.querySelectorAll('.ratings button')
  buttons.forEach(button=>button.onclick=async()=>{
    buttons.forEach(b=>b.disabled=true)
    role.disabled=true
    status.textContent='Sending…'
    if(!counters)player.feedbackId??=crypto.randomUUID()
    save()
    const ok=await post('feedback',{id:player.feedbackId,rating:button.textContent.toLowerCase(),role:role.value},player)
    if(ok){player.feedbackSent=true;save()}
    if(!status.isConnected)return
    if(ok){
      sound.play('coin')
      back()
      toast('Thank you for playtesting!')
    }else{
      status.textContent='Couldn’t send feedback. Check your connection and try again.'
      role.disabled=false
      buttons.forEach(b=>b.disabled=false)
    }
  })
}
function privacy(){
  if(!api)return
  if(counters)return countSettings()
  panel('Always optional','Stats & updates',`<div class="stack"><small class="fine">${serviceNote}</small>
    <p>Share a random run ID, paper count, defence and finish time with the game creator. Runs expire after 90 days. Your character and choices stay on this device.</p>
    ${btn('share',sharing(p)?'Stop sharing and erase run':'Share this run','Star','secondary')}
    ${api===location.origin?btn('counts','View shared run counts','Users','switch'):''}
    <p>Request emails about H-Index Hero. The creator stores requests separately. They expire after 12 months. Unsubscribe via the link in an update.</p>
    <input id="email" placeholder="Email address" aria-label="Email address" type="email" maxlength="254">
    ${btn('contact','Request email updates','Mail')}</div>`)
  action('counts',async e=>{
    const table=e.currentTarget
    try{
      const data=await (await fetch('/totals')).json()
      table.textContent='Last 90 days · '+data.starts+' shared runs · '+data.published+' published · '+data.defended+' defended · '+data.finished+' finished'
    }catch{table.textContent='Stats unavailable offline.'}
  })
  action('share',async e=>{
    const button=e.currentTarget,player=p
    button.disabled=true
    if(sharing(player)){
      const run=player.run;player.run=null;save()
      const ok=await post('forget',{run})
      if(button.isConnected){close();toast(ok?'Sharing off. Run deleted.':'Sharing off. Deletion could not be confirmed.')}
    }else{
      const run=crypto.randomUUID()
      if(await post('event',{event:'start',run,value:0})){
        if(!button.isConnected){post('forget',{run});return}
        player.run=run;player.runService=api;save()
        if(player.papers.length)milestone(player,'publish',player.papers.length)
        if(player.doctor)milestone(player,'defend')
        if(player.ending)milestone(player,'finish',player.elapsed)
        close();toast('Sharing enabled for this run.')
      }
      else if(button.isConnected){close();toast('Connection failed. Sharing stays off.')}
    }
  })
  action('contact',async e=>{
    const email=$('#email'),button=e.currentTarget
    if(!email.value||!email.checkValidity())return toast('Enter a valid email address.')
    button.disabled=true
    const ok=await post('contact',{email:email.value,consent:true})
    if(!button.isConnected)return
    if(ok){close();toast('Request received.')}
    else {button.disabled=false;toast('Request failed. Check the email and connection.')}
  })
}
function designer(edit){
  close();mode='look';customizing=true
  preview=edit?{...p}:fresh()
  const swatch=(key,list)=>`<div class="spread"><b>${key==='hair'?'Hair':'Skin'}</b><div class="swatches">${list.map((c,i)=>btn(key+i,'<i style="background:'+c+'"></i>','','','aria-label="'+key+' '+(i+1)+'"')).join('')}</div></div>`
  game.innerHTML=`<div class="setup"><div class="header"><div><div class="kicker">University of Lindenhaven</div><h2>${edit?'Edit your hero':'Create your hero'}</h2></div>${circle('cancel','X','Back')}</div>
  <div class="stack"><div class="row"><label><span class="label">Name</span><input id="name" maxlength="20" value="${esc(preview.name)}" autocomplete="off"></label>
  ${edit?'':'<label><span class="label">Research field</span><select id="field">'+Object.keys(fields).map(f=>'<option '+(f===preview.field?'selected':'')+'>'+f+'</option>').join('')+'</select></label>'}</div>
  <div class="row">${btn('man','Man','','chip')}${btn('woman','Woman','','chip')}</div>
  ${swatch('skin',['#ffbf89','#d98a59','#99533c','#6a372c'])}
  ${swatch('hair',['#392239','#181526','#a03b20','#f8c13b'])}
  ${btn('ready',edit?'Save changes':'Arrive on campus','GraduationCap')}</div></div>`
  function sync(){
    view.dress(preview)
    for(const k of ['man','woman','skin0','skin1','skin2','skin3','hair0','hair1','hair2','hair3']){
      const active=k===(preview.woman?'woman':'man')||k==='skin'+preview.skin||k==='hair'+preview.hair
      const b=$('[data-do='+k+']');b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)
      b.onclick=()=>{if(k.length===5&&/\d/.test(k))preview[k.slice(0,4)]=Number(k[4]);else preview.woman=k==='woman';sync()}
    }
  }
  sync()
  action('cancel',()=>edit?start(saved):home())
  action('ready',()=>{
    preview.name=$('#name').value.trim()||'Alex'
    if(!edit)preview.field=$('#field').value
    if(!edit&&saved){
      panel('New game','Replace your save?',`<div class="stack"><p>This replaces ${esc(saved.name)}’s career on this device.</p>${btn('replace','Start new game','Play')}${btn('keep','Keep my save','','secondary')}</div>`)
      action('replace',()=>start(preview));action('keep',close)
    }else start(preview)
  })
}
function start(data){
  close();customizing=false;mode='play';p=saved=data;view.dress(p);save()
  heading=Math.PI;combo=0;cooldown=0;danceUntil=0;near='';sound.play('bell')
  hud()
}
function hud(){
  target=goals[p.step][1]||''
  items=remaining(p)
  let info=goals[p.step][2]
  if(needed(p))info+=' · '+p.collected.length+'/'+needed(p)
  const buttons=Object.entries(stops).map(([id,[,,who]])=>`<button id="at-${id}" data-place="${id}" aria-label="Visit ${esc(who)}"><span>${esc(who.replace('Prof. Brandvold','Professor'))}</span></button>`).join('')
  game.innerHTML=`<div id="where">${buttons}</div>
    <button class="pin" id="pin" aria-label="Go to objective">!</button>
    <button class="hud" data-do="goal" title="Walk to objective"><span class="goalIcon">${I(needed(p)?'Sparkles':'Compass',26)}</span>
    <span><span class="kicker">${p.town} · ${chapters[chapter(p)]}</span><span class="display">${info}</span></span></button>
    <div class="statline">
    <button class="juice" data-do="cv"><b>h</b> ${hIndex(p)}</button>
    <button class="juice" data-do="xp">${I('Star',17)} ${p.xp} XP</button>
    <button class="juice" data-do="life">${I('Heart',17)} ${p.life}</button>
    ${p.mail!==chapter(p)&&chapter(p)<8?btn('mail','','Mail','juice inbox','aria-label="Open campus mail"'):''}</div>
    <div class="top ingame">${circle('pause','CirclePause','Pause')}${circle('notes','NotebookTabs','Journal')}${circle('map','Map','Campus map')}</div>
    <div class="pad"><div class="knob">${I('Plus',27)}</div></div>
    <div class="bottom">${btn('dash','','Zap','round dash','aria-label="Dash"')}${btn('act',near?'Talk':'Go',near?'MessageCircle':'Footprints','tap')}</div>
    <div class="hint">WASD to move　·　E to talk　·　Space to dash　·　M for map</div>`
  for(const k of ['life','notes','cv','xp'])action(k,journal)
  action('mail',inbox);action('map',mapScreen);action('pause',settings);action('goal',go);action('act',interact);action('dash',sprint)
  $('#pin').onclick=go
  for(const b of document.querySelectorAll('[data-place]'))b.onclick=()=>travel(b.dataset.place)
}
function inbox(){
  const [subject,body,...options]=letter(p,chapter(p))
  panel('Campus mail · Optional',subject,`<div class="stack"><p>${body}</p>
    ${options.map(([caption,effect],i)=>btn('mail'+i,caption+rewards(effect),'','choice')).join('')}</div>`)
  options.forEach(([caption,effect,line],i)=>action('mail'+i,()=>{
    p.mail=chapter(p);apply(p,{...effect,xp:25});p.diary.unshift([caption,line])
    close();hud();sound.play('page');toast(line+' · +25 XP')
  }))
}
function journal(){
  panel('Level '+(1+Math.floor(p.xp/150))+' · '+p.xp+' XP',(p.doctor?'Dr. ':'')+p.name,`<div class="stack">
    <div class="spread"><b>${p.field}</b><span class="tag">€${p.funds}</span></div>
    <div class="grid2">${stats.map(k=>`<div><div class="spread"><span class="line">${I(statIcon[k],17)} ${labels[k]}</span><b>${p[k]}</b></div><div class="bar"><i style="width:${p[k]}%"></i></div></div>`).join('')}</div>
    <p class="fine">${p.partner?'Dating '+p.partner:'Single'} · ${p.town} · ${Math.floor(p.elapsed/60)} min played</p>
    <div class="list"><b>Level perks</b>
      <small>${p.xp>=150?'✓':'150 XP ·'} Shorter dash cooldown</small>
      <small>${p.xp>=450?'✓':'450 XP ·'} Wider pickup range</small>
      <small>${p.xp>=750?'✓':'750 XP ·'} Faster campus runs</small>
    </div>
    <div class="list"><h3>h-index ${hIndex(p)}</h3><b>${p.papers.length} papers · ${cites(p)} citations</b>
    <small>h is the number of papers with at least that many citations. Citations grow between chapters.</small></div>
    ${p.papers.map(v=>`<div class="list"><b>${v.title}</b><small>${v.venue} · ${v.cites} citations</small></div>`).join('')}
    <h3>Achievements</h3><div class="medals">${p.badges.map(v=>'<b>'+I('Medal',16)+esc(v)+'</b>').join('')||'Your first stamp awaits.'}</div>
    ${p.diary.length?'<h3>Career diary</h3>'+p.diary.map(([label,result])=>'<div class="list"><b>'+esc(label)+'</b><small>'+esc(result)+'</small></div>').join(''):''}
    ${btn('edit','Edit character','Pencil','secondary')}${btn('back','Back to campus','Check')}</div>`)
  action('edit',()=>designer(true));action('back',close)
}
function mapScreen(){
  panel(p.town,'Campus map',`<div class="stack"><p>Tap a stop to walk there. Friends offer a perk each chapter.</p>
    ${btn('track',goals[p.step][2],'Compass')}
    <div class="grid2">${Object.entries(stops).sort((a,b)=>a[1][1]-b[1][1]||a[1][0]-b[1][0]).map(([id,[,,who,where]])=>btn('visit'+id,`<b>${where}</b><small>${who}</small>`,'','choice'+(id===target?' feature':''))).join('')}</div>
    </div>`)
  action('track',()=>{close();go()})
  for(const id in stops)action('visit'+id,()=>{close();travel(id)})
}
function visit(id){
  if(id===target)return story()
  const [,,who,where]=stops[id]
  const [line,verb,change]={
    cat:['Juno removed a paragraph. In fairness, it was a bad paragraph.','Pet Juno',{joy:8,life:5}],
    cafe:['“I used to titrate acids. Now I titrate espresso.”','Order a double',{life:9,joy:6,funds:-4}],
    gate:['“Original receipt, please.” You find one for a sandwich from 2019.','Claim reimbursement',{funds:150}],
    hall:['“I also felt like an impostor. For the first ten years.”','Ask for advice',{rep:4,joy:4}],
    library:['“Let’s make your science readable on a phone.”','Write a thread',{cites:1,bonds:5}],
    class:['“Will this be on the exam?”','Hold office hours',{bonds:6,rep:3}],
    council:['“I built a desk with no space for paperwork.”','Test the desk',{life:7}],
    pier:['“Walk with me. You can’t take meeting minutes on a boat.”','Walk the pier',{life:8,bonds:5}],
    lab:['“Never trust the shared fridge. Especially the yoghurt labelled PhD tears.”','Trade survival tips',{bonds:6,joy:3}],
    press:['“Your paper was reviewed by three experts. One of them liked it.”','Review a paper',{rep:6,life:-3}]
  }[id]
  const spent=p.visits[id]===chapter(p)
  panel(where,who,`<div class="stack"><p>${line}</p>${spent?'<p class="fine">Come back next chapter for another perk.</p>':rewards(change)}
  ${btn('side',spent?'See you later':verb,id==='cat'?'Heart':'Check')}</div>`)
  action('side',()=>{
    if(!spent&&p.funds+(change.funds||0)<0)return toast('You need a little more funding.')
    close();if(spent)return
    p.visits[id]=chapter(p);apply(p,{...change,xp:15})
    if(id==='cat')record(p,'Cat whisperer')
    view.celebrate();sound.play(id==='cat'?'cat':'coin');toast(verb+' · +15 XP')
    save();hud()
  })
}
function story(){
  if(p.step==='done')return ending()
  sound.play('talk')
  const s=sceneFor(p)
  panel(s.speaker,s.heading,`<div class="stack"><p>${esc(s.text)}</p>${offerCounts()}
    ${s.choices.map((c,i)=>{
      const broke=p.funds+(c.change.funds||0)<0
      return btn('pick'+i,`<b>${esc(c.label)}</b><small>${broke?'Need €'+(-c.change.funds)+' · You have €'+p.funds:esc(c.help)}</small>${rewards(c.change)}`,'','choice'+(i===0&&!c.locked&&!broke?' feature':''),c.locked||broke?'disabled':'')
    }).join('')}${api&&p.step==='email'&&!p.feedbackSent?feedbackButton():''}</div>`)
  action('feedback',()=>feedback(story))
  s.choices.forEach((choice,i)=>action('pick'+i,()=>{
    if(choice.game)mini=challenge(choice.game,{panel,sound,finish:n=>choose(choice,n),back:()=>{close();story()}})
    else choose(choice,0)
  }))
}
function choose(choice,n){
  const opt=$('#optCounts')
  if(opt)setCounting(p,opt.checked)
  const count=p.papers.length,h=hIndex(p),level=Math.floor(p.xp/150)
  const {old,result}=resolve(p,choice,n)
  close();save();view.dress(p);hud()
  const accepted=count<p.papers.length
  if(accepted)milestone(p,'publish',p.papers.length)
  if(old==='viva')milestone(p,'defend')
  if(p.ending){milestone(p,'finish',p.elapsed);sound.play('finish');return ending()}
  const dance=p.danced&&old==='party'
  if(dance)danceUntil=time+2.6
  const up=h<hIndex(p)
  sound.play(dance?'dance':accepted?'publish':old==='first'?'fail':up?'level':'win')
  view.celebrate()
  toast(result+(up&&old!=='resubmit'?' · h = '+hIndex(p):level<Math.floor(p.xp/150)?' · Level up!':''),3000)
}
function ending(){
  const homeLife=p.partner?(p.bonds>=60?p.partner+' saved a seat for you at the celebration.':p.partner+' wants to plan a weekend away.'):'Your friends surprise you with a cardboard crown.'
  const reflection=p.life<45?'Your new contract includes protected weekends. Use them.':p.joy>=80?'You still have time to dance on Thursdays.':'You set a real out-of-office reply.'
  panel('Dr. '+p.name+' · '+p.town,p.ending,`<div class="stack"><p>${p.epilogue}</p><p>${homeLife} ${reflection}</p>
    <div class="list"><h3>${p.xp} XP · h-index ${hIndex(p)}</h3>${p.papers.length} papers · ${cites(p)} citations · ${p.badges.length} awards</div>
    ${btn('free','Explore with your crown','Trophy')}
    ${btn('again','Try a different path','RotateCcw','secondary')}
    ${api?feedbackButton()+statsButton():''}</div>`)
  action('feedback',()=>feedback(ending))
  action('free',()=>{close();view.celebrate()});action('again',()=>designer(false));action('privacy',privacy)
}

function nextSpark(){
  return items.reduce((best,a)=>!best||distance(a,p.pos)<distance(best,p.pos)?a:best,null)
}
function go(){if(target)travel(target);else if(nextSpark())walk(nextSpark())}
function travel(id){
  if(distance(stops[id],p.pos)<2.32){stop();visit(id);return}
  walk(stops[id],id)
}
function walk(point,id=''){
  journey=route(p.pos,point);destination=id
  if(journey.length===0&&id){destination='';return toast('Try again from the path.')}
}
function interact(){
  if(near)visit(near)
  else go()
}
function sprint(){
  if(time<cooldown)return
  if(!speed&&!journey.length&&!keys.size&&!stick){go();if(currentClose)return}
  dash=time+.26;cooldown=time+(p.xp>=150?.68:1.05);sound.play('dash')
}
function scoop(spark){
  const i=samples[p.step].indexOf(spark)
  if(i<0||p.collected.includes(i))return
  combo=time<streakUntil?combo+1:1;streakUntil=time+3.75
  p.collected.push(i);apply(p,{xp:combo*10})
  sound.play(combo>1?'combo':'coin')
  if(p.collected.length>=needed(p)){
    if(combo>=3)record(p,'Chain reaction')
    const first=p.step==='ideas'
    p.step=first?'intro':'data';p.collected=[];combo=0;view.celebrate();sound.play('level')
    toast(first?'A brilliant idea! Meet the professor.':'Fieldwork complete! Check the data.')
  }else toast((combo>1?'×'+combo+' combo · ':'')+'+'+10*combo+' XP',950)
  hud();save()
}
function nearest(){
  const name=Object.keys(stops).find(id=>distance(stops[id],p.pos)<2.28)||''
  if(near!==name){
    near=name
    $('[data-do=act]').innerHTML=I(near?'MessageCircle':'Footprints')+(near?'Talk':'Go')
  }
}
function advance(dt){
  time+=dt;p.elapsed+=dt
  const dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
  const dz=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))
  let vx=dx+(stick?.vx||0),vz=dz+(stick?.vz||0),auto=false
  if(Math.hypot(vx,vz)>.08){journey=[];destination=''}
  else if(journey.length){
    auto=true
    const to=journey[0]
    vx=to[0]-p.pos[0];vz=to[1]-p.pos[1]
  }
  const mag=Math.hypot(vx,vz)
  speed=auto?1:Math.min(1,mag)
  if(speed>.08&&mag>.001){
    heading=Math.atan2(vx,vz)
    let len=dt*(time<dash?14:p.xp>=750?7.8:6.5)*speed
    if(time>=stepAt){stepAt=time+.24;sound.play('step')}
    if(auto)len=Math.min(mag,len)
    const n=Math.ceil(len/.14)
    for(let i=0;i<n;i++){
      const [x,z]=p.pos,x2=x+vx/mag*len/n,z2=z+vz/mag*len/n
      if(free(x2,z2)){p.pos[0]=x2;p.pos[1]=z2}
      else if(free(x2,z))p.pos[0]=x2
      else if(free(x,z2))p.pos[1]=z2
    }
    dirty=true
  }
  if(auto&&distance(journey[0],p.pos)<.002)p.pos=journey.shift()
  nearest()
  if(destination&&distance(p.pos,stops[destination])<1.78){
    const id=destination;stop();visit(id);return
  }
  for(const a of items)if(distance(a,p.pos)<(p.xp>=450?1.38:1)){scoop(a);break}
  if(dirty&&time>latestAction+1.2){save();latestAction=time}
}
let pinMode=''
function markers(){
  const W=innerWidth,H=innerHeight
  const pin=$('#pin'),point=target?stops[target]:nextSpark()
  if(!point||!pin)return
  const [x,y,z]=view.project(point[0],target?2.45:1.75,point[1])
  const safeY=H<560?116:W<=720?207:156
  const behind=z>1||z<0
  const edge=behind||x<35||x>W-42||y<safeY||y>H-142
  if(pinMode!==String(edge)||pin.dataset.state===undefined){
    pinMode=pin.dataset.state=String(edge)
    pin.className=edge?'pin side':'pin'
    pin.innerHTML=edge?I('MapPin',21)+(target?stops[target][3]:'Idea'):'!'
  }
  const half=pin.offsetWidth/2
  const px=edge?Math.max(half+10,Math.min(W-half-10,behind?W/2:x)):x
  const py=edge?Math.max(safeY,Math.min(H-145,behind?H-145:y)):y+Math.sin(time*4)*4
  pin.style.transform='translate3d('+Math.round(px-half)+'px,'+Math.round(py-23)+'px,0)'
  for(const [id,[a,b]] of Object.entries(stops)){
    const el=$('#at-'+id)
    const [u,v,d]=view.project(a,id==='cat'?1.5:2.33,b)
    const visible=d<1&&d>0&&u>39&&u<W-39&&v>safeY-14&&v<H-90&&id!==target&&distance(p.pos,[a,b])<9&&(Math.abs(u-px)>88||Math.abs(v-py)>50)
    el.style.display=visible?'':'none'
    if(visible)el.style.transform='translate3d('+Math.round(u)+'px,'+Math.round(v)+'px,0) translate(-50%,-50%)'
  }
  $('[data-do=dash]').disabled=time<cooldown
}
function active(){return mode==='play'&&!popup.firstChild}
function pointer(e){
  sound.unlock()
  if(!active()||e.button>0||stick||drag)return
  const pad=e.target.closest('.pad')
  if(!pad&&e.target!==canvas)return
  const center=pad?.getBoundingClientRect()
  drag={id:e.pointerId,x:pad?center.left+center.width/2:e.clientX,y:pad?center.top+center.height/2:e.clientY,pad}
  if(pad)move(e)
}
function move(e){
  if(drag?.id!==e.pointerId||!active())return
  let x=e.clientX-drag.x,y=e.clientY-drag.y,r=Math.hypot(x,y)
  if(!drag.pad&&!stick&&r<7)return
  const max=Math.max(36,r)
  stick={vx:x/max,vz:y/max}
  $('.knob').style.transform='translate('+(x/max*28)+'px,'+(y/max*28)+'px)'
}
function release(e){
  if(drag?.id!==e.pointerId)return
  if(e.type==='pointerup'&&!stick&&active()){
    const x=e.clientX,y=e.clientY
    const person=Object.entries(stops).find(([id,[a,b]])=>{
      const [u,v,d]=view.project(a,id==='cat'?.45:1.1,b)
      return d>0&&d<1&&Math.abs(u-x)<36&&Math.abs(v-y)<60
    })
    const spot=view.pick(x,y)
    if(person)travel(person[0])
    else if(spot){
      const spark=items.find(a=>{let [u,v]=view.project(a[0],1,a[1]);return Math.hypot(u-x,v-y)<45})
      walk(spark||spot)
    }
  }
  drag=stick=null
  if($('.knob'))$('.knob').style.transform=''
}
window.addEventListener('pointerdown',pointer)
window.addEventListener('pointermove',move)
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
document.addEventListener('click',e=>{if(e.target.closest('button'))sound.play('click')},true)
window.addEventListener('keydown',e=>{
  sound.unlock()
  const k=e.key.toLowerCase()
  if(k==='escape'){
    if(currentClose)currentClose()
    else if(customizing)$('[data-do=cancel]').click()
    else if(mode==='play')settings()
    return
  }
  if(/INPUT|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey)return
  if(mini&&!e.repeat){
    if(k===' '||['1','2','3'].includes(k)){
      e.preventDefault();$('#popup [data-do="'+(k===' '?'hit':Number(k)-1)+'"]')?.click()
    }
    return
  }
  if(!active())return
  if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d',' '].includes(k))e.preventDefault()
  if(e.repeat)return
  keys.add(k)
  if(k==='e')interact()
  if(k===' ')sprint()
  if(k==='m')mapScreen()
  if(k==='j')journal()
})
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.addEventListener('blur',stop)
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{
  sound.pause(document.hidden);stop();save();previous=performance.now()
})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();save();toast('Graphics paused. Restoring…')})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
function frame(now){
  requestAnimationFrame(frame)
  const dt=Math.max(.001,Math.min(.075,(now-previous)/1000))
  previous=now
  if(document.hidden)return
  if(active()){advance(dt)}else if(mini&&!document.hidden)p.elapsed+=dt
  if(!active()&&now-frameTime<(popup.firstChild?95:31))return

  frameTime=now
  view.render(mode,customizing?preview:p,speed,heading,target,items,mode==='play'&&time<danceUntil)
  if(active())markers()
}
home()
requestAnimationFrame(frame)
