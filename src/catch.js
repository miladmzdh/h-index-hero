// Five chutes, 21 real samples. Schedule landing times, not spawn times,
// so even the quickest wave leaves enough time to cross the entire tray.
const LANES=[0,1,2,3,4], total=21
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))
const pick=(xs,rng)=>xs[Math.floor(rng()*xs.length)]
const chute=x=>10+x*20

export function newBatch(type,slow=false,rng=Math.random){
  const paper=type==='data', drops=[]
  let t=0,last=2
  for(let i=0;i<total;i++){
    const wave=Math.floor(i/7), first=i%7===0
    const duration=(paper?2.16:2.32)-wave*.29
    t+=first?duration+.48:(paper?1.18:1.26)-wave*.17
    const lane=pick(LANES.filter(k=>k!==last),rng)
    const drift=paper&&i>1&&i%3!==0&&!slow
    const from=drift?pick(LANES.filter(k=>Math.abs(k-lane)===1),rng):lane
    const drop=(good,lane,from,time)=>drops.push({good,lane,from,wave,time,duration})
    drop(true,lane,from,t)
    if(i>0){
      // A distractor in the lane just vacated rewards moving promptly.
      const decoy=pick(LANES.filter(k=>k!==lane&&k!==from&&k!==last),rng)
      drop(false,decoy,decoy,t)
      if(!slow&&wave>=1&&!first&&(paper||i%2===0)&&last!==from){
        drop(false,last,last,t-.24)
      }
    }
    last=lane
  }
  drops.sort((a,b)=>a.time-b.time)
  return {paper,slow,drops,time:0,x:2,target:2,started:false,score:0,combo:0,
    longest:0,magnet:0,errors:0,round:0,done:false,rescue:false}
}

export function steerTray(s,lane){
  if(!Number.isFinite(lane))return
  s.target=clamp(Math.round(lane),0,4)
  s.started=true
}

function path(d,t){
  const f=clamp(1-(d.time-t)/d.duration,0,1)
  const drift=clamp(f*1.6,0,1)
  return {f,x:d.from+(d.lane-d.from)*drift*drift*(3-2*drift)}
}

export const activeDrops=s=>s.drops.filter(d=>s.time>=d.time-d.duration)
  .map(d=>({d,...path(d,s.time)}))

export function advanceBatch(s,dt){
  if(s.done||!Number.isFinite(dt)||dt<=0)return []
  const events=[]
  const end=s.time+dt*(s.slow ? .8 : 1)
  const moveTo=t=>{
    const distance=(t-s.time)*8.8
    s.x+=clamp(s.target-s.x,-distance,distance)
    s.time=t
  }
  while(s.drops.length&&s.drops[0].time<=end){
    const d=s.drops.shift()
    moveTo(d.time)
    const charged=s.magnet>s.time
    const near=Math.abs(s.x-d.lane)
    if(d.good){
      s.round++
      if(s.started&&near<=(charged?1.55:.56)){
        s.score++
        s.longest=Math.max(s.longest,++s.combo)
        if(s.combo%4===0){
          s.magnet=s.time+2.6
          events.push('magnet')
        }else events.push('caught')
      }else{
        s.combo=0
        events.push('miss')
      }
    }else if(!charged&&near<=.48){
      s.combo=0
      s.errors++
      events.push('junk')
    }
    // A beginner can always recover. Keep sending a single clear target
    // until the player has caught at least one thing on purpose.
    if(!s.drops.length){
      if(s.score){s.done=true;break}
      const lane=s.target<=2?3:1
      s.rescue=true
      s.drops.push({good:true,lane,from:lane,wave:2,time:s.time+3,duration:2.8})
    }
  }
  if(!s.done)moveTo(end)
  return events
}

export function batchStars(s){
  const clean=s.score-s.errors
  return clean>=18?3:clean>=11?2:s.score?1:0
}

const svg=(w,h,art)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" fill="none" stroke="#264651" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`

export const jar=svg(52,54,`<path fill="#f3fffd" d="M15 10h22v7l6 5a8 8 0 0 1 2 6v14q0 8-8 8H15q-8 0-8-8V28a8 8 0 0 1 2-6l6-5Z"/>
  <path fill="#60c6a9" d="M8 28q8-5 18-1t18-1v16q0 7-7 7H15q-7 0-7-7Z"/>
  <path fill="#fbc772" stroke="#935a36" stroke-width="1.7" d="M24 23q2 6 8 4 0 5 5 6 0 10-11 11t-11-9q-1-9 9-12Z"/>
  <path stroke="#905338" stroke-width="3.5" d="M23 31h.1m6 5h.1m-7 2h.1"/>
  <rect x="11" y="4" width="30" height="9" rx="3" fill="#279c81"/>
  <path stroke="#bdfbe5" stroke-width="1.9" d="M17 7v3m5-3v3m5-3v3m5-3v3"/>
  <path stroke="white" stroke-width="3.4" d="M13 25v8m0 5v1"/>`)

export const duck=svg(56,54,`<path fill="#ffce55" d="M28 27C18 6 43 0 46 16q3 10-5 14c16 9 2 21-15 19C8 49 1 36 6 22q6 8 22 5Z"/>
  <path fill="#ea8744" d="M43 19q5 1 9-2 2 9-9 9l-3-3Z"/>
  <path fill="#f3a43e" stroke="#ad6b32" stroke-width="1.8" d="M12 32q10 3 19 0 3 8-6 10-10 1-13-10Z"/>
  <circle cx="37.5" cy="17" r="2.7" stroke="none" fill="#263951"/>
  <path stroke="#fffae4" stroke-width="3.5" d="M29 15q1-3 4-4"/>
  <path stroke="#dd8544" stroke-width="3" d="M34 22h1"/>
  <path d="M20 5l4 4m30 19-4 3"/>`)

export const chart=svg(48,54,`<path fill="#fafcff" d="M6 4h26l10 10v36H6Z"/>
  <path fill="#7abbd7" d="M32 4v11h10M6 4h26v11H6Z"/>
  <path stroke="#377ea4" stroke-width="5.8" d="M15 41v-5m9 5V31m9 10V25"/>
  <path stroke="#236159" stroke-width="2.8" d="M13 24l3 3 7-7"/>`)
export const junk=svg(52,54,`<path fill="#ffcbb2" d="M15 5l13 3 10-3 9 9-2 10 4 12-10 12-10-1-9 3-14-12 1-10-4-9Z"/>
  <path stroke="#ca7362" stroke-width="2" d="M15 5l1 9-9 5m31-14-2 9 11 0M6 38l9-2 5 11m19 1-4-11 14-1"/>
  <path stroke="#ad432f" stroke-width="5.5" d="M19 18l14 14m0-14L19 32"/>`)
const star=svg(32,32,`<path fill="#ffd071" stroke="#8e572a" stroke-width="2" d="M16 2l4 9 10 1-7.5 7 2 10L16 24l-9 5 2-10-7-7 10-1Z"/>`)
export const magnet=svg(38,40,`<path fill="#e47756" d="M4 5h10v16a5 5 0 0 0 10 0V5h10v16a15 15 0 0 1-30 0Z"/>
  <path fill="#fff9ee" d="M4 5h10v9H4ZM24 5h10v9H24Z"/>`)
const tray=svg(90,64,`<ellipse fill="#183f5133" stroke="none" cx="45" cy="58" rx="42" ry="5"/>
  <circle cx="19" cy="50" r="7" fill="#6c8291"/><circle cx="71" cy="50" r="7" fill="#6c8291"/>
  <path fill="#337e80" d="M7 12h76l-7 33q-1 5-6 5H20q-5 0-6-5Z"/>
  <path fill="#579f9d" stroke="none" d="M10 15h70l-3 16-62 7Z"/>
  <rect x="3" y="6" width="84" height="11" rx="5" fill="#a5d9cc"/>
  <path d="M13 10h24" stroke="white" stroke-width="2.6"/>
  <path fill="#ffdf91" d="M38 22h14v4l-3 1v3l7 10q2 4-3 4H37q-5 0-3-4l7-10v-3l-3-1Z"/>
  <path d="M38 37h14" stroke-width="2"/>
  <path stroke="#a9dad4" stroke-width="2" d="M24 25l2 15m40-15-2 15"/>`)

// Juno is operating the lab's sorting machine. The five amber lights
// mark the only lanes that can release a piece.
function machine(){
  const vents=LANES.map(i=>`<g transform="translate(${36+i*72} 63)">
    <path d="M-23 0l4 12h38l4-12" fill="#526f78"/>
    <rect x="-20" y="7" width="40" height="9" rx="4" fill="#305562"/>
    <path d="M-13 12h26" stroke="#a4cbc4" stroke-width="2"/>
    <circle cx="0" cy="-9" r="5" fill="#f4be57"/>
  </g>`).join('')
  return svg(360,82,`<path fill="#649597" d="M-6 17h127q12 0 18 14l4 8H-6Zm372 0H239q-12 0-18 14l-4 8h149Z"/>
    <path d="M-4 27h125m118 0h125" stroke="#b6e2d9" stroke-width="5"/>
    <path fill="#e6c37c" d="M20 14h12v26H20Zm308 0h12v26h-12Z"/>
    <path fill="#e49a56" d="M144 40q0-12 7-18l-1-19q8-1 18 10 11-4 24 0 8-10 18-10l-1 20q7 8 7 17Z"/>
    <path stroke="#b05b34" stroke-width="4" d="M174 14l1 4m5-5v7m6-6-1 4"/>
    <path fill="#ffeed2" stroke="none" d="M162 40q3-11 18-11t18 11Z"/>
    <path fill="#394a54" d="M178 37h4l-2 2Z"/>
    <circle cx="166" cy="29" r="11" fill="#a2d4d7"/><circle cx="194" cy="29" r="11" fill="#a2d4d7"/>
    <path d="M177 29h6m-36-2 8 2m50 0 8-2"/>
    <path stroke="#2b3843" stroke-width="4" d="M168 28v3m24-3v3"/>
    <path stroke="white" stroke-width="3" d="M160 28l4-4m24 4 4-4"/>
    <path fill="#84b4aa" d="M-2 40h364v22H-2Z"/>
    <path stroke="#d8efe0" d="M-2 45h364"/>
    ${vents}
    <path fill="#ffda9d" d="M145 42a10 10 0 0 1 20 0c0 11-20 11-20 0Zm50 0a10 10 0 0 1 20 0c0 11-20 11-20 0Z"/>
    <path d="M152 48v-4m6 4v-4m44 4v-4m6 4v-4" stroke="#bc7549" stroke-width="2"/>`)
}

export function catchGame(type,{panel,sound,finish,back}){
  const paper=type==='data', good=paper?chart:jar, bad=paper?junk:duck
  const motto=paper?'Catch charts. Dodge junk.':'Catch jars. Dodge ducks.'
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
  panel(paper?'Library · Data cleanup':'Lab · Sample sorter',paper?'Paper blizzard':'Crumb storm',
    `<div class="ct-play">
      <div class="ct-rules">
        <div>${good} <b>Catch</b></div><div>${bad} <b>Avoid</b></div>
        <strong class="ct-score" aria-label="Items collected">0 / 21</strong>
      </div>
      <div class="ct-stage" tabindex="0" role="group" aria-label="${motto} Tap or drag to move. Keyboard arrows work too.">
        <div class="ct-lanes"></div>
        <div class="ct-pieces"></div>
        <div class="ct-machine">${machine()}</div>
        <div class="ct-cart">${tray}</div>
        <div class="ct-bubble" aria-hidden="true"></div>
        <div class="ct-overlay"></div>
      </div>
      <div class="ct-notes"></div>
      <div class="ct-footer"></div></div>`,()=>{dispose();back()})
  const root=document.querySelector('#popup .ct-play')
  root.closest('.card').classList.add('ct-card')
  const el=name=>root.querySelector('.ct-'+name)
  const stage=el('stage'),cart=el('cart'),pieces=el('pieces'),overlay=el('overlay')
  const score=el('score'),notes=el('notes'),footer=el('footer'),bubble=el('bubble')
  const controls=new AbortController(),listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:controls.signal})
  const button=(act,caption,primary=false)=>`<button type="button" class="${primary?'primary':'chip'}" data-catch="${act}">${caption}</button>`
  const nodes=new Map()
  let s,phase='ready',frame,previous,pointer,held=0,repeat=0,until=0
  function dispose(){
    phase='closed'
    cancelAnimationFrame(frame)
    controls.abort()
    nodes.clear()
    release()
  }
  function release(){
    if(pointer!==undefined&&stage.hasPointerCapture(pointer))stage.releasePointerCapture(pointer)
    held=0;pointer=undefined
  }
  function showTip(text){
    if(notes.textContent!==text)notes.textContent=text
  }
  function draw(){
    const active=activeDrops(s),powered=s.time<s.magnet
    stage.classList.toggle('ct-powered',powered)
    cart.style.left=chute(s.x)+'%'
    for(const [d,node] of nodes){
      if(d.time>s.time)continue
      node.remove();nodes.delete(d)
    }
    for(const {d,f,x} of active){
      if(!nodes.has(d)){
        const node=document.createElement('span')
        node.className='ct-drop'
        node.dataset.good=String(d.good)
        node.innerHTML=d.good?good:bad
        nodes.set(d,node)
        pieces.append(node)
      }
      const node=nodes.get(d)
      const pull=powered&&d.good&&Math.abs(d.lane-s.x)<1.55?clamp((f-.7)/.3,0,1):0
      node.style.left=chute(x+(s.x-x)*pull)+'%'
      node.style.top=(13+68*f)+'%'
      if(!quiet)node.style.rotate=13*Math.sin(f*5+d.lane)+'deg'
    }
    if(until<=s.time)bubble.hidden=true
    const n=s.score+' / '+total
    if(score.textContent!==n)score.textContent=n
    const charge=footer.querySelector('.ct-charge')
    if(charge){
      const on=powered?4:s.combo%4
      for(const [i,dot] of [...charge.querySelectorAll('i')].entries())dot.classList.toggle('lit',i<on)
      const caption=charge.querySelector('b')
      const msg=powered?'Magnet!':'Wave '+Math.min(3,1+Math.floor(s.round/7))+' / 3'
      if(caption.textContent!==msg)caption.textContent=msg
    }
    if(s.rescue)showTip('Catch one to finish. Tap below it!')
    else if(powered)showTip('Wide catch! Junk bounces off.')
    else if(s.round<3)showTip(motto)
    else showTip('Catch 4 in a row for a magnet.')
  }
  function announce(events){
    const prize=events.find(e=>e==='magnet'||e==='caught')
    const hit=events.includes('junk')
    if(!prize&&!hit)return
    const boost=prize==='magnet'
    sound.play(boost?'combo':prize?'coin':'hit')
    bubble.hidden=false
    bubble.textContent=boost?'Magnet!':prize?s.combo>1?s.combo+'×':'+1':paper?'Oops!':'Quack!'
    bubble.style.left=clamp(chute(s.x),15,85)+'%'
    bubble.classList.toggle('ct-oops',!prize)
    until=s.time+.46
    if(!quiet)cart.animate([{scale:'1 1'},{scale:'1.10 .83'},{scale:'1 1'}],{duration:190})
  }
  function step(now){
    if(phase!=='running')return
    if(!root.isConnected)return dispose()
    const dt=Math.min(.1,(now-previous)/1000)
    previous=now
    if(held&&(repeat-=dt)<=0){steerTray(s,s.target+held);repeat=.115}
    const events=advanceBatch(s,dt)
    announce(events)
    draw()
    if(s.done)return complete()
    frame=requestAnimationFrame(step)
  }
  function play(){
    phase='running';previous=performance.now()
    overlay.replaceChildren()
    footer.innerHTML=`<div class="ct-charge"><b></b> <span>${'<i></i>'.repeat(4)}</span>${magnet}</div>${button('pause','Pause')}`
    stage.focus({preventScroll:true})
    draw()
    frame=requestAnimationFrame(step)
  }
  function start(slow){
    s=newBatch(type,slow)
    pieces.replaceChildren()
    nodes.clear();until=0
    play()
  }
  function pause(){
    if(phase!=='running')return
    phase='paused';cancelAnimationFrame(frame);release()
    overlay.innerHTML='<div class="ct-ticket">Paused</div>'
    footer.innerHTML=button('resume','Resume',true)
    footer.firstElementChild.focus({preventScroll:true})
  }
  function complete(){
    phase='done';release()
    bubble.hidden=true
    stage.classList.remove('ct-powered')
    const stars=batchStars(s)
    const joke=paper?s.errors?'A typo tried to sneak in.':'Even the axes have labels.':
      s.errors?'The ducks demand co-authorship.':'No ducks listed as co-authors.'
    overlay.innerHTML=`<div class="ct-ticket" role="status">
      <span class="ct-award" aria-label="${stars} stars">${star.repeat(stars)}</span>
      ${paper?'Data sorted!':'Samples saved!'}
      <small>${s.score} caught · ${s.errors} ${paper?'junk':s.errors===1?'duck':'ducks'}</small>
      <small>Best streak · ${s.longest}</small></div>`
    showTip(joke)
    footer.innerHTML=button('retry','Retry')+button('finish','Continue',true)
    footer.lastElementChild.focus({preventScroll:true})
  }
  listen(footer,'click',e=>{
    const action=e.target.closest('button')?.dataset.catch
    if(phase==='ready'&&(action==='start'||action==='easy'))start(action==='easy')
    else if(phase==='running'&&action==='pause')pause()
    else if(phase==='paused'&&action==='resume')play()
    else if(phase==='done'&&action==='retry')ready()
    else if(phase==='done'&&action==='finish'){
      dispose();finish(batchStars(s))
    }
  })
  function aim(e){
    const r=stage.getBoundingClientRect()
    steerTray(s,5*(e.clientX-r.left)/r.width-.5)
  }
  listen(stage,'pointerdown',e=>{
    if(phase!=='running'||e.button!==0||!e.isPrimary)return
    held=0;pointer=e.pointerId
    stage.setPointerCapture(pointer)
    aim(e)
  })
  listen(stage,'pointermove',e=>{if(phase==='running'&&e.pointerId===pointer)aim(e)})
  listen(stage,'lostpointercapture',e=>{if(e.pointerId===pointer)pointer=undefined})
  listen(window,'blur',pause)
  listen(document,'visibilitychange',()=>{if(document.hidden)pause()})
  const direction=e=>({arrowright:1,arrowleft:-1,d:1,a:-1})[e.key.toLowerCase()]
  listen(window,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
    if((e.key===' '&&e.target===stage)||e.key.toLowerCase()==='p'){
      e.preventDefault()
      if(!e.repeat){
        if(phase==='running')pause()
        else if(phase==='paused')play()
      }
      return
    }
    const sign=direction(e)
    if(!sign||phase!=='running')return
    e.preventDefault()
    if(e.repeat)return
    held=sign;repeat=.24
    steerTray(s,s.target+sign)
  })
  listen(window,'keyup',e=>{if(direction(e)===held)held=0})
  function ready(){
    phase='ready'
    cart.style.left='50%'
    bubble.hidden=true
    score.textContent='0 / 21'
    showTip('Tap or drag to move the cart.')
    overlay.innerHTML=`<div class="ct-demo">
      <div>${good}${bad}${good}</div>
      <strong>${paper?'Juno sat on the printer.':'Who let Juno run the lab?'}</strong>
      <span aria-hidden="true">←         →</span>
    </div>`
    footer.innerHTML=button('easy','Slow mode')+button('start','Start',true)
  }
  ready()
  return dispose
}
