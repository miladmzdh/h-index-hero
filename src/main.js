import './style.css'
import './editor.css'
import './dialogue.css'
import {world} from './world.js'
import {stops,doorways,distance,route,free} from './map.js'
import {fields,labels,chapters,goals,fresh,apply,chapter,hIndex,cites,remaining,needed,samples,record,sceneFor,resolve} from './story.js'
import {Sound} from './audio.js'
import {I,esc,btn,circle,logo} from './ui.js'
import {registerGame,installGame,isInstalled} from './install.js'
import {load,store,heroNames} from './save.js'
import {playerOptions,offline} from './welcome.js'
import {shelf,award,recordStars,isArcadeGame} from './arcade.js'
import {count,sharing,stopSharing} from './activity.js'
import {beginSpeech,words,prologue} from './dialogue.js'
import {letter} from './inbox.js'
import {challenge} from './mini.js'
import {icon,postcard,album,mapView} from './family.js'
import './family.css'
import './arcade.css'

const $=q=>document.querySelector(q), game=$('#game'), popup=$('#popup'), canvas=$('#scene')
const sound=new Sound(), opts=load('.prefs')||{music:true,sfx:true}
sound.set(opts)
if(!offline)registerGame()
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
let shot=null,finishLine=null
function endLine(){
  finishLine?.();finishLine=null
  shot=null;popup.classList.remove('scene')
  game.removeAttribute('aria-hidden')
  game.inert=false
}
function close(){
  endLine()
  mini?.();mini=null;popup.innerHTML='';currentClose=null
  stop()
  if(mode==='play')save()
}
function panel(kicker,title,html,exit=close){
  endLine();stop();currentClose=exit;toast('');game.inert=true
  popup.innerHTML=`<section class="card" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="header"><div><div class="kicker">${esc(kicker)}</div><h2>${esc(title)}</h2></div>${exit?circle('exit','X','Close'):''}</div>${html}</section>`
  if(exit)$('#popup [data-do=exit]').onclick=exit
}
const action=(id,fn)=>{const b=document.querySelector('[data-do="'+id+'"]');if(b)b.onclick=fn}
const welcome=playerOptions({panel,action,close,toast,reset:()=>{saved=null}})
function arcade(){
  const back=mode==='play'?settings:()=>{stopSharing();close()}
  const best=load('.stars')||{}
  panel('Free play · Best stars','Campus arcade',welcome.button()+shelf(best),back)
  const optOut=popup.querySelector('.stop-counts')
  if(optOut)popup.querySelector('.header .round').before(optOut)
  welcome.bind(arcade)
  for(const button of popup.querySelectorAll('[data-arcade]')){
    const type=button.dataset.arcade
    button.onclick=()=>practice(type)
  }
}
// One board opening and one confirmed finish per round, in either mode.
// In-board retries, individual moves and star ratings stay on the device.
function playChallenge(type,player,finish,back){
  const arcadeRound=isArcadeGame(type)
  const dispose=challenge(type,{panel,sound,speak,player,back,finish:stars=>{
    if(mini!==dispose)return
    if(arcadeRound)count('win_'+type)
    finish(stars)
  }})
  mini=dispose
  if(arcadeRound)count('play_'+type)
}
function practice(type){
  const leave=()=>{close();arcade()}
  const finish=stars=>{
    close()
    const result=recordStars(type,stars)
    sound.play(result.best?'level':'win')
    panel('Campus arcade',result.best?'New best!':'Round complete',award(type,stars,result),arcade)
    action('retry',()=>practice(type));action('shelf',arcade)
    action('nextGame',()=>practice(result.next))
  }
  playChallenge(type,fresh({field:p.field}),finish,leave)
}

function speak(speaker,text,id='',arrival=0){
  if(id||arrival){
    popup.classList.add('scene')
    game.setAttribute('aria-hidden','true')
    shot={id,arrival,card:popup.firstElementChild}
  }
  finishLine=beginSpeech(text,speaker,sound,opts.instant)
}
function controls(){
  game.innerHTML=`${btn('family',offline?'Privacy':'Families','ShieldCheck','family-guide secondary','aria-label="For families · Privacy and offline play"')}
    <div class="top">${circle('mute',opts.music||opts.sfx?'Volume2':'VolumeX','Toggle sound')}${circle('prefs','Settings','Settings')}</div>
    <div class="cover">${logo()}<div class="actions">
    ${btn('play',saved?'Continue':'Start adventure','Play','big')}
    <div class="split">${btn('arcade','Arcade','Gamepad2','secondary arcade-open')}${saved?btn('new','New game','RotateCcw','secondary'):btn('help','How to play','CircleHelp','secondary')}</div>
    </div></div>`
  action('play',()=>welcome.beforePlay(()=>saved?start(saved,'continue'):designer(false)))
  action('new',()=>welcome.beforePlay(()=>designer(false)))
  action('family',()=>welcome.preferences(close))
  if(sharing()){
    const b=$('[data-do=family]')
    b.textContent='Stop sharing'
    b.setAttribute('aria-label','Stop sharing')
    b.onclick=()=>stopSharing()
  }
  action('arcade',()=>welcome.beforePlay(arcade))
  action('help',help);action('prefs',settings)
  action('mute',()=>{opts.music=opts.sfx=!(opts.music||opts.sfx);changeSound();controls()})
}
function home(){
  stopSharing();close();mode='home';customizing=false;p=saved||fresh();view.dress(p);controls()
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
    <p><b>Solve a biscuit mystery, publish three papers and become a doctor.</b> Each level earns a postcard for Pip.</p>
    <div class="list"><b>Want a quick game?</b>Choose Arcade on the title screen or pause menu. Practise freely without changing your story.</div>
    <div class="list"><b>Go to your next mission</b>Tap Go or the task at the top. You can also drag the joystick, tap a path or use the map.</div>
    <div class="list"><b>Explore a little</b>Tap a person or a door. Try the café, visit the cat or find a letter in the pause menu.</div>
    <div class="list"><b>Need a hand?</b>Try a hint in a puzzle. You can take your time. The notebook keeps your discoveries and rewards.</div>
    <small>Keyboard · WASD or arrows to move, E to talk, Space to dash, M for map, J for journal, Esc to pause.</small>
    ${btn('got','Got it','Check')}</div>`);action('got',close)
}
function changeSound(){sound.set(opts);store(opts,'.prefs')}
function settings(){
  if(mode!=='play')return preferences()
  panel('Level '+Math.min(8,chapter(p)+1)+' · '+p.town,'Game paused',`<div class="stack">
    ${btn('resume','Resume','Play')}
    ${welcome.button()}
    <div class="grid2">${btn('notes','Notebook','NotebookTabs','switch')}${btn('album','Postcards','Mail','switch')}</div>
    ${chapter(p)<8&&p.mail!==chapter(p)?btn('mail','New campus letter','Mail','switch'):''}
    ${btn('prefs','Settings','Settings','switch')}
    ${btn('arcade','Campus arcade','Gamepad2','switch')}
    ${btn('home','Save and return to title','Home','secondary')}</div>`)
  welcome.bind(settings)
  action('resume',close);action('home',home);action('prefs',preferences)
  action('arcade',arcade)
  action('notes',journal);action('mail',inbox);action('album',postcards)
}
function preferences(){
  const playing=mode==='play'
  const back=playing?settings:close
  const toggle=(k,label,ic,on)=>btn(k,'<b>'+label+'</b><span class="tag '+(on?'':'off')+'">'+(on?'On':'Off')+'</span>',ic,'switch')
  const slider=(key,caption)=>`<label class="volume"><span>${caption}</span><input type="range" min="0" max="100" step="1" value="${sound[key]}" id="${key}"><output>${sound[key]}%</output></label>`
  panel('H-Index Hero','Settings',`<div class="stack">
    ${toggle('music','Music','Music',opts.music)}${slider('musicVolume','Music volume')}
    ${toggle('sfx','Sound effects','Volume2',opts.sfx)}${slider('sfxVolume','Effects volume')}
    ${playing?toggle('zoom','Closer camera','Target',p.close)+btn('edit','Edit character','Pencil','switch'):''}
    ${btn('guide','How to play','CircleHelp','switch')}
    ${playing?btn('replay','Replay arrival','RotateCcw','switch'):''}
    ${!offline&&!isInstalled()?btn('add','Install game','Smartphone','switch'):''}
    ${toggle('instant','Instant dialogue','MessageCircle',!!opts.instant)}
    ${btn('privacy','Terms & privacy','BookOpen','switch')}
    ${btn('resume',playing?'Back':'Done','Check')}</div>`,back)
  for(const key of ['musicVolume','sfxVolume']){
    const slider=$('#'+key)
    slider.oninput=()=>{
      opts[key]=Number(slider.value)
      slider.nextElementSibling.textContent=slider.value+'%'
      changeSound()
    }
  }
  for(const k of ['music','sfx','instant'])action(k,()=>{opts[k]=!opts[k];changeSound();if(!playing)controls();preferences()})
  action('replay',()=>{sound.play('arrival');arrivalScene(1)})
  action('zoom',()=>{p.close=!p.close;save();preferences()})
  action('add',install);action('guide',help);action('edit',()=>designer(true))
  action('resume',back);action('privacy',()=>welcome.preferences(preferences))
}
function designer(edit){
  close();mode='look';customizing=true
  preview=edit?{...p}:fresh({arrival:1})
  const swatch=(key,list)=>`<div class="spread"><b>${key==='hair'?'Hair':'Skin'}</b><div class="swatches">${list.map(([c,title],i)=>btn(key+i,'<i style="background:'+c+'"></i>','','','aria-label="'+title+' '+key+'"')).join('')}</div></div>`
  game.innerHTML=`<section class="setup hero-editor" aria-labelledby="editor-title">
    <div class="header"><div><div class="kicker">Lindenhaven University</div><h2 id="editor-title">${edit?'Edit your hero':'Create your hero'}</h2></div>${circle('cancel','X','Back')}</div>
    <label class="hero-field hero-name">${I('Pencil',20)}<span>Hero name</span>
      <select id="name">${heroNames.map(v=>'<option '+(v===preview.name?'selected':'')+'>'+v+'</option>').join('')}</select>
    </label>
    ${edit?'':`<label class="hero-field">${I('BookOpen',21)}<span>Research field</span>
      <select id="field">${Object.keys(fields).map(f=>'<option '+(f===preview.field?'selected':'')+'>'+f+'</option>').join('')}</select>
    </label>`}
    <div class="row">${btn('man','Man','','chip')}${btn('woman','Woman','','chip')}</div>
    <div class="hero-palette">
      ${swatch('skin',[['#ffbf89','Light'],['#d98a59','Tan'],['#99533c','Brown'],['#6a372c','Deep brown']])}
      ${swatch('hair',[['#392239','Brown'],['#181526','Black'],['#a03b20','Red'],['#f8c13b','Blond']])}
    </div>
    <div class="hero-go">${btn('ready',edit?'Save changes':'Arrive on campus','GraduationCap')}</div>
  </section>`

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
    preview.name=$('#name').value
    if(!edit)preview.field=$('#field').value
    if(!edit&&saved){
      panel('New game','Replace your save?',`<div class="stack"><p>This replaces ${esc(saved.name)}’s career on this device.</p>${btn('replace','Start new game','Play')}${btn('keep','Keep my save','','secondary')}</div>`)
      action('replace',()=>start(preview,'start'));action('keep',close)
    }else start(preview,edit?null:'start')
  })
}
function start(data,event){
  close();customizing=false;mode='play';p=saved=data;view.dress(p);save()
  if(event)count(event)
  heading=Math.PI;combo=0;cooldown=0;danceUntil=0;near=''
  hud()
  if(p.arrival&&p.step==='gate'){
    sound.play('arrival')
    arrivalScene()
  }else sound.play('bell')
}
function arrivalScene(replay=0){
  const n=replay||p.arrival
  const [speaker,title,text,caption,icon]=prologue(p)[n-1]
  function leave(follow=false){
    if(replay){close();hud();return}
    delete p.arrival
    close();hud()
    if(follow){view.followCat();go()}
  }
  panel(speaker,title,`<div class="stack">${words(text)}
    <div class="reading-footer">
      <div class="chapters" aria-label="Scene ${n} of 3">${[1,2,3].map(i=>'<i class="'+(i===n?'active':'')+'"></i>').join('')}</div>
      ${btn('nextIntro','<span>'+(n===3&&replay?'Back to campus':caption)+'</span>',icon,'primary intro-next')}
    </div></div>`,null)
  currentClose=()=>leave()
  const card=popup.firstElementChild
  card.classList.add('arrival')
  card.querySelector('.header').insertAdjacentHTML('beforeend',btn('skipIntro','Skip','','skip'))
  if(n===2)sound.play('page')
  if(n===3)sound.play('cat')
  speak(speaker,text,'',n)
  action('skipIntro',()=>leave())
  action('nextIntro',()=>{
    if(n===3)return leave(true)
    if(replay)return arrivalScene(n+1)
    p.arrival++;save();arrivalScene()
  })
}
function hud(){
  target=goals[p.step][1]||''
  items=remaining(p)
  const info=goals[p.step][2]+(needed(p)?' · '+p.collected.length+'/'+needed(p):'')
  const place=target?stops[target][3]:'Campus'
  const here=near&&near===target
  game.innerHTML=`<button class="pin" id="pin" aria-label="Go to objective"></button>
    <button class="hud" data-do="goal" title="Walk to objective"><span class="goalIcon">${I(icon[target]||'Sparkles',24)}</span>
    <span><span class="kicker">${p.ending?'Epilogue':'Level '+(chapter(p)+1)} · ${place}</span><span class="display">${info}</span></span></button>
    <div class="top ingame">${circle('pause','CirclePause','Pause')}</div>
    <div class="pad"><div class="knob">${I('Plus',27)}</div></div>
    <div class="bottom">${circle('map','Map','Campus map')}${btn('act',here?'Talk':'Go',here?'MessageCircle':'Footprints','tap')}</div>`
  action('map',mapScreen);action('pause',settings);action('goal',go);action('act',go)
  $('#pin').onclick=go
}
function postcards(){
  panel('Family album · '+chapter(p)+' / 8','Postcards to Pip',`<div class="stack">${album(p)}
    ${btn('back','Back','Check')}</div>`,settings)
  action('back',settings)
}
function levelCard(i,result=''){
  count('chapter_'+(i+1))
  const next=()=>{close();if(p.ending)ending()}
  panel('Level '+(i+1)+' complete · '+chapters[i],'A postcard for Pip',`<div class="stack">
    ${result?'<p class="fine">'+esc(result)+'</p>':''}${postcard(i)}
    ${btn('continueLevel',p.ending?'Read my ending':'Level '+(i+2)+' · '+chapters[i+1],p.ending?'Trophy':'Footprints')}</div>`,next)
  action('continueLevel',next)
}
function inbox(){
  const [subject,body,...options]=letter(p,chapter(p))
  panel('Campus mail · Optional',subject,`<div class="stack">${words(body)}
    ${options.map(([caption,effect],i)=>btn('mail'+i,caption+rewards(effect),'','choice')).join('')}</div>`)
  speak('Campus mail',body)
  options.forEach(([caption,effect,line],i)=>action('mail'+i,()=>{
    p.mail=chapter(p);apply(p,{...effect,xp:25});p.diary.unshift([caption,line])
    close();hud();sound.play('page');toast(line+' · +25 XP')
  }))
}
function journal(){
  panel('Level '+Math.min(8,chapter(p)+1)+' · '+p.xp+' XP',(p.doctor?'Dr. ':'')+p.name,`<div class="stack">
    <div class="spread"><b>${p.field}</b><span class="tag">Lab funds · ${p.funds}</span></div>
    <div class="grid2">${stats.map(k=>`<div><div class="spread"><span class="line">${I(statIcon[k],17)} ${labels[k]}</span><b>${p[k]}</b></div><div class="bar"><i style="width:${p[k]}%"></i></div></div>`).join('')}</div>
    <p class="fine">${p.partner?'Dating '+p.partner:'Single'} · ${p.town}</p>
    <div class="list"><b>Experience perks</b>
      <small>${p.xp>=150?'✓':'150 XP ·'} Shorter dash cooldown</small>
      <small>${p.xp>=450?'✓':'450 XP ·'} Wider pickup range</small>
      <small>${p.xp>=750?'✓':'750 XP ·'} Faster campus runs</small>
    </div>
    <div class="list"><h3>h-index ${hIndex(p)}</h3><b>${p.papers.length} papers · ${cites(p)} citations</b>
    <small>h is the number of papers with at least that many citations. Citations grow between chapters.</small></div>
    ${p.papers.map(v=>`<div class="list"><b>${v.title}</b><small>${v.venue} · ${v.cites} citations</small></div>`).join('')}
    <h3>Achievements</h3><div class="medals">${p.badges.map(v=>'<b>'+I('Medal',16)+esc(v)+'</b>').join('')||'Meet Greta to earn your first badge.'}</div>
    ${p.diary.length?'<h3>Career diary</h3>'+p.diary.map(([label,result])=>'<div class="list"><b>'+esc(label)+'</b><small>'+esc(result)+'</small></div>').join(''):''}
    ${btn('edit','Edit character','Pencil','secondary')}${btn('back','Back to campus','Check')}</div>`)
  action('edit',()=>designer(true));action('back',close)
}
function mapScreen(){
  panel(p.town,'Campus map',`<div class="stack">
    ${mapView(p,target)}
    <small class="fine">The blue dot is you. Tap a place to walk there.</small>
    ${btn('track',goals[p.step][2],'Compass')}</div>`)
  action('track',()=>{close();go()})
  for(const id in stops)action('visit'+id,()=>{close();travel(id)})
}
function visit(id){
  if(id===target)return story()
  const [,,who,where]=stops[id]
  const [line,verb,change]={
    cat:['Juno removed a paragraph. In fairness, it was a bad paragraph.','Pet Juno',{joy:8,life:5}],
    cafe:['“I used to titrate acids. Now I titrate espresso.”','Order a double',{life:9,joy:6,funds:-4}],
    gate:['“I’ve saved you the good desk. It has a window and only one nesting pigeon.”','Move in by the window',{joy:6,bonds:5}],
    hall:['“I also felt like an impostor. For the first ten years.”','Ask for advice',{rep:4,joy:4}],
    library:['“Let’s make your science readable on a phone.”','Write a thread',{cites:1,bonds:5}],
    class:['“Will this be on the exam?”','Hold office hours',{bonds:6,rep:3}],
    council:['“I built a desk with no space for paperwork.”','Test the desk',{life:7}],
    pier:['“Walk with me. You can’t take meeting minutes on a boat.”','Walk the pier',{life:8,bonds:5}],
    lab:['“Never trust the shared fridge. Especially the yoghurt labelled PhD tears.”','Trade survival tips',{bonds:6,joy:3}],
    press:['“Your paper was reviewed by three experts. One of them liked it.”','Review a paper',{rep:6,life:-3}]
  }[id]
  const spent=p.visits[id]===chapter(p)
  panel(where,who,`<div class="stack">${words(line)}${spent?'<p class="fine">Come back next chapter for another perk.</p>':rewards(change)}
  ${btn('side',spent?'See you later':verb,id==='cat'?'Heart':'Check')}</div>`)
  if(id==='cat')sound.play('cat')
  speak(who,line,id)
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
  const s=sceneFor(p)
  panel(s.speaker,s.heading,`<div class="stack">${words(s.text)}<div class="stack choices">
    ${s.choices.map((c,i)=>{
      const broke=p.funds+(c.change.funds||0)<0
      return btn('pick'+i,`<b>${esc(c.label)}</b><small>${broke?'Need '+(-c.change.funds)+' · You have €'+p.funds:esc(c.help)}</small>`,'','choice'+(i===0&&!c.locked&&!broke?' feature':''),c.locked||broke?'disabled':'')
    }).join('')}</div></div>`)
  const room=['write','cake','revision','viva','mentor','lab'].includes(p.step)
  const id=room||['email','parking','moving','poster','jobs','date'].includes(p.step)?'hero':target
  speak(s.speaker,s.text,id)
  if(room)shot.room=p.step
  s.choices.forEach((choice,i)=>action('pick'+i,()=>{
    if(choice.game)playChallenge(choice.game,p,n=>choose(choice,n),()=>{close();story()})
    else choose(choice,0)
  }))
}
function choose(choice,n){
  const papers=p.papers.length,before=chapter(p)
  const {old,result}=resolve(p,choice,n)
  close();save();view.dress(p);hud()
  const accepted=papers<p.papers.length
  if(accepted&&papers===0)count('published')
  if(old==='viva'&&p.doctor)count('defend')
  if(old==='review'&&p.ending)count('finish')
  if(choice.game)recordStars(choice.game,n)
  const dance=p.danced&&old==='party'
  if(dance)danceUntil=time+2.6
  const completed=chapter(p)>before
  sound.play(p.ending?'finish':dance?'dance':accepted?'publish':old==='first'&&p.reject?'fail':completed?'level':'win')
  if(completed)return levelCard(before,result)
  if(accepted||old==='revision')view.celebrate()
  if(result)toast(result,3100)
}
function ending(){
  const homeLife=p.partner?(p.bonds>=60?p.partner+' saved a seat for you at the celebration.':p.partner+' wants to plan a weekend away.'):'Your friends surprise you with a cardboard crown.'
  const reflection=p.life<45?'Your new contract includes protected weekends. Use them.':p.joy>=80?'You still have time to dance on Thursdays.':'You set a real out-of-office reply.'
  panel('Dr. '+p.name+' · '+p.town,p.ending,`<div class="stack">${words(p.epilogue+' '+homeLife+' '+reflection)}
    <div class="list"><h3>${p.xp} XP · h-index ${hIndex(p)}</h3>${p.papers.length} papers · ${cites(p)} citations · ${p.badges.length} awards</div>
    ${btn('free','Explore with your crown','Trophy')}
    ${btn('arcade','Campus arcade','Gamepad2','secondary')}
    ${btn('again','Try a different path','RotateCcw','secondary')}</div>`)
  speak('Epilogue',p.epilogue+' '+homeLife+' '+reflection)
  action('arcade',arcade)
  action('free',()=>{close();view.celebrate()});action('again',()=>designer(false))
}

function nextSpark(){
  return items.reduce((best,a)=>!best||distance(a,p.pos)<distance(best,p.pos)?a:best,null)
}
function go(){
  if(target)travel(target)
  else if(nextSpark())walk(nextSpark())
}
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
    p.step=first?'intro':'data';p.collected=[];combo=0;stop();sound.play('level')
    hud();save()
    if(first)levelCard(0)
    else toast('Fieldwork complete! Check the data.')
    return
  }
  hud();save()
}
function nearest(){
  const name=Object.keys(stops).find(id=>distance(stops[id],p.pos)<2.28)||''
  if(near!==name){
    near=name
    const here=near&&near===target
    $('[data-do=act]').innerHTML=I(here?'MessageCircle':'Footprints')+(here?'Talk':'Go')
  }
}
function advance(dt){
  time+=dt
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
    const [prevX,prevZ]=p.pos
    if(auto)len=Math.min(mag,len)
    const n=Math.ceil(len/.14)
    for(let i=0;i<n;i++){
      const [x,z]=p.pos,x2=x+vx/mag*len/n,z2=z+vz/mag*len/n
      if(free(x2,z2)){p.pos[0]=x2;p.pos[1]=z2}
      else if(free(x2,z))p.pos[0]=x2
      else if(free(x,z2))p.pos[1]=z2
    }
    if(prevX!==p.pos[0]||prevZ!==p.pos[1]){
      if(time>=stepAt){stepAt=time+.24;sound.play('step',p.town==='Northport')}
      dirty=true
    }
  }
  if(auto&&distance(journey[0],p.pos)<.002)p.pos=journey.shift()
  nearest()
  if(destination&&distance(p.pos,stops[destination])<1.78){
    const id=destination;stop();visit(id);return
  }
  for(const a of items)if(distance(a,p.pos)<(p.xp>=450?1.38:1)){scoop(a);break}
  if(dirty&&time>latestAction+1.2){save();latestAction=time}
}
function markers(){
  const W=innerWidth,H=innerHeight
  const pin=$('#pin'),point=target?stops[target]:nextSpark()
  if(!point||!pin)return
  const [x,y,z]=view.project(point[0],target?2.36:1.75,point[1])
  const safeY=$('.hud').getBoundingClientRect().bottom+32
  const bottom=H-(H<460?85:133)
  const behind=z>1||z<0
  const px=Math.max(28,Math.min(W-28,behind?W/2:x))
  const py=Math.max(safeY,Math.min(bottom,behind?bottom:y))
  const edge=px!==x||py!==y
  if(pin.dataset.state!==String(edge)){
    pin.dataset.state=String(edge)
    pin.innerHTML=I(edge?'ArrowDownToLine':icon[target]||'Sparkles',22)
  }
  if(edge)pin.firstChild.style.transform='rotate('+Math.atan2(px-(behind?W/2:x),behind?1:y-py)+'rad)'
  pin.style.transform='translate3d('+Math.round(px-23)+'px,'+Math.round(py-23)+'px,0)'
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
    const door=Object.entries(doorways).find(([,point])=>{
      const [u,v,d]=view.project(...point)
      return d>0&&d<1&&Math.abs(u-x)<44&&Math.abs(v-y)<65
    })
    const spot=view.pick(x,y)
    if(person)travel(person[0])
    else if(door)travel(door[0])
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
window.addEventListener('touchend',()=>sound.unlock(),{capture:true,passive:true})
document.addEventListener('click',e=>{
  sound.unlock()
  if(e.target.closest('button'))sound.play('click')
},true)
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
  if((k===' '||k==='enter')&&finishLine?.()){
    e.preventDefault();return
  }
  if(shot?.arrival&&(k===' '||k==='enter')&&!e.repeat&&e.target.tagName!=='BUTTON'){
    e.preventDefault();$('[data-do=nextIntro]')?.click();return
  }
  if(mini){
    if(!e.repeat&&['1','2'].includes(k))$('#popup [data-do="answer'+(Number(k)-1)+'"]')?.click()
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
let resized=true
window.addEventListener('resize',()=>{resized=true})
function frame(now){
  requestAnimationFrame(frame)
  const dt=Math.max(.001,Math.min(.075,(now-previous)/1000))
  previous=now
  if(document.hidden)return
  if(active())advance(dt)
  // The paper games own their own animation. Keep the last 3D frame
  // under the frosted glass and give the GPU a rest until play resumes.
  if(mini&&!resized)return
  resized=false
  if(!active()&&now-frameTime<(popup.firstChild&&!shot?95:31))return

  frameTime=now
  view.render(mode,customizing?preview:p,speed,heading,target,items,mode==='play'&&time<danceUntil,shot)
  if(active())markers()
}
window.addEventListener('sharingchange',()=>{
  if(mode==='home')controls()
  if(!sharing())$('[data-do=stopCounts]')?.remove()
})
home()
requestAnimationFrame(frame)
