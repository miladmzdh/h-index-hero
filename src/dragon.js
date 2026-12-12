// A moving illustration in the margins of the manuscript. Coordinates,
// collision radii, speed and tap targets are all in the SVG's page units.
const W = 360, H = 408
const desk = {x: 180, y: 121}
const pages = [{x: 58, y: 261}, {x: 300, y: 326}, {x: 65, y: 358}]
const start = {x: 180, y: 363}
const question = {x: 127, y: 227}
const clamp = (x, min, max) => Math.min(max, Math.max(min, x))
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)

export function newFlight() {
  return {
    plane: {...start}, bearing: -.6, carrying: false, delivered: 0,
    stars: 0, spills: 0, clean: true, guided: false, travel: 0,
    goal: null, target: pages[0], shield: 0, splat: null
  }
}

// Ink only advances as the plane flies. The player can stop at any point
// to consider the route. None of the four landing pads intersect a lane.
export function inkAt(s) {
  const t = s.travel
  const final=s.delivered===2
  const drops = [{x: 180+148*Math.sin(.84*t+.06), y: (final?175:187)+14*Math.sin(1.7*t)}]
  if (s.delivered >= 1)
    drops.push({x: 180+143*Math.cos(1.18*t), y: (final?283:262)+18*Math.sin(t*1.9)})
  if (final) drops.push(question)
  return drops
}

// The dragon's last question blocks a straight flight. Draw a suggested
// turn only while the direct path crosses that ink. The player still steers.
function detour(s) {
  if (s.delivered!==2 || s.guided) return
  const {x,y}=s.plane, dx=s.target.x-x, dy=s.target.y-y
  const f=clamp(((question.x-x)*dx+(question.y-y)*dy)/(dx*dx+dy*dy),0,1)
  if (distance({x:x+f*dx,y:y+f*dy},question)<36) return {x:58,y:222}
}

// Enlarge the dragon, page and suggested turn for small touchscreens.
export function steer(s,x,y) {
  if (s.delivered===3 || s.guided) return
  const turn=detour(s)
  if ((s.carrying && y<=143 && Math.abs(x-desk.x)<85) || distance({x,y},s.target)<34)
    s.goal=s.target
  else if (turn && distance({x,y},turn)<29) s.goal=turn
  else s.goal={x:clamp(x,22,W-22),y:clamp(y,113,H-22)}
}

export function guide(s) {
  if (s.delivered===3) return
  s.guided=true
  s.clean=false
  s.goal=s.target
}

// Return an event only when its effect actually happens. Split long frames
// into steps small enough that neither ink nor plane can skip through a hit.
export function moveFlight(s,dt) {
  if (!s.goal || s.delivered===3) return
  const speed=s.guided?167:195
  let remaining=Math.min(.1,dt)
  while (remaining>0 && s.goal) {
    const p=s.plane, d=distance(p,s.goal)
    if (d<.01) {s.goal=null; break}
    const step=Math.min(remaining,1/90,d/speed), fraction=step*speed/d
    const dx=s.goal.x-p.x, dy=s.goal.y-p.y
    p.x+=dx*fraction; p.y+=dy*fraction
    s.bearing=Math.atan2(dx,-dy)
    s.travel+=step
    s.shield=Math.max(0,s.shield-step)
    remaining-=step
    if (!s.guided && !s.shield && inkAt(s).some(drop=>distance(drop,p)<(drop===question?33:23))) {
      s.splat={...p}
      s.plane={...(s.carrying?pages[s.delivered]:s.delivered?desk:start)}
      s.goal=null
      s.spills++
      s.clean=false
      s.shield=.35
      s.travel+=.48
      return 'spill'
    }
    if (distance(p,s.target)<22) {
      s.plane={...s.target}
      s.goal=null
      if (!s.carrying) {
        s.carrying=true
        s.target=desk
        if (s.guided) s.goal=s.target
        return 'take'
      }
      s.carrying=false
      s.delivered++
      if (s.clean) s.stars++
      s.clean=!s.guided
      if (s.delivered===3) return 'approved'
      s.target=pages[s.delivered]
      if (s.guided) s.goal=s.target
      return 'deliver'
    }
  }
}

const sides=draw=>['','scale(-1 1)'].map(t=>'<g transform="'+t+'">'+draw+'</g>').join('')

// The dragon follows the plane with its eyes and warms up to the paper.
export const reviewer = `
  <g transform="translate(180 0)" stroke="#423355" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M37 87 Q82 68 89 92 T107 82 Q103 62 124 64 Q114 69 119 83 C125 111 91 119 80 103 Q68 90 44 108Z" fill="#706193"/>
    <path d="M77 81l10 -7 -1 11 M94 91l7-9 5 7 M109 67l-5-8 9 2" fill="#e1a960"/>
    ${sides(`
      <path d="M28 71Q61 28 90 33Q72 44 91 63Q62 53 73 78Q48 66 54 94L30 92Z" fill="#8275a5"/>
      <path d="M41 78Q55 48 78 39 Q67 43 83 58 Q58 55 68 71 Q49 61 48 80Z" fill="#d0a6b0" stroke="none"/>
      <path d="M47 70L70 56 M50 64L69 43" fill="none" stroke="#6b5988" stroke-width="1.8"/>
    `)}
    <path d="M-50 105Q-47 60 0 62Q48 62 51 108Z" fill="#766399"/>
    <ellipse cx="0" cy="93" rx="26" ry="13" fill="#f3c890"/>
    <g class="ink-head">
      ${sides(`
        <path d="M25 29Q45 21 42 5Q57 17 45 38L29 37Z" fill="#f3c777"/>
        <path d="M41 18L47 20M36 24L48 29" stroke="#b37c55" stroke-width="1.6"/>
        <path d="M40 43Q57 30 68 42Q58 60 42 57" fill="#8374a9"/>
        <path d="M47 48Q53 41 61 44Q56 50 47 50" fill="#daa7b7" stroke="none"/>
      `)}
      <path d="M-7 25Q-16 14 -14 10L-3 15 Q-2 8 3 6 Q7 11 8 18L16 15L10 28Z" fill="#ebaf63"/>
      <path d="M-49 57 C-46 29 -21 19 0 21S49 29 49 58 C54 82 24 88 0 87S-55 82 -49 57Z" fill="url(#ink-scale)"/>
      ${sides(`
        <path d="M41 45l4 4 -5 1Z M44 54l3 2 -4 2Z" fill="#53477e" stroke="none"/>
        <ellipse cx="33" cy="64" rx="8" ry="4" fill="#d599a9" stroke="none"/>
        <circle cx="19" cy="52" r="13.8" fill="#ffefca"/>
        <path d="M8 47Q19 37 29 47" fill="none" stroke="#e5c592"/>
        <path d="M7 39Q13 31 24 35" class="ink-brow" fill="none" stroke-width="3.5"/>
      `)}
      <g class="ink-eyes" stroke="none" fill="#322746">
        ${sides('<ellipse cx="19" cy="52" rx="5.6" ry="7.5"/><circle cx="17" cy="49" r="1.8" fill="#fff"/>')}
      </g>
      <path class="ink-happy" d="M-25 55Q-19 45 -13 55 M13 55Q19 45 25 55" stroke-width="3.7" fill="none"/>
      <g fill="none" stroke="#433453" stroke-width="4">
        ${sides('<circle cx="19" cy="52" r="15.3"/><path d="M35 51L48 49"/>')}
        <path d="M-4 50Q0 47 4 50"/>
      </g>
      <path d="M-27 75Q-31 60 -13 60 Q0 63 13 60 Q31 60 27 75 C19 92 -19 92 -27 75Z" fill="#c7bad6"/>
      ${sides('<ellipse cx="12" cy="69" rx="2" ry="3" stroke="none" fill="#665879"/><path d="M15 76l3 5 2-6" fill="#fff3d4" stroke-width="1.4"/>')}
      <path class="ink-smile" d="M-18 77Q0 72 18 77" fill="none"/>
    </g>
    <path d="M-65 98 Q-35 88 0 96 Q35 88 65 98 V116 Q32 110 0 118 Q-32 110 -65 116Z" fill="#905344"/>
    <path d="M-61 91 Q-35 86 0 93 Q35 86 61 91L61 111 Q33 105 0 114 Q-33 105 -61 111Z" fill="#f7e3bc"/>
    <path d="M-59 86 Q-30 80 0 91 Q30 80 59 86 L59 104 Q23 100 0 110 Q-23 100 -59 104Z" fill="#fffaf0"/>
    <path d="M0 91V110" stroke="#c69a7f"/>
    ${sides(`
      <path d="M10 95Q25 89 41 92 M10 100Q22 96 33 97" fill="none" stroke="#d3b99a" stroke-width="1.7"/>
      <path d="M41 87C43 73 59 75 61 86Q63 98 52 96Q43 95 41 87" fill="#9d8dbb"/>
      <path d="M49 89L50 95M55 90L56 95" stroke-width="1.5"/>
    `)}
  </g>`

export const airplane = `
  <path d="M0 -23 L-17 13 L-4 11 L0 19 L6 11 L18 14Z" fill="#fef9eb" stroke="#1b4c52" stroke-width="3" stroke-linejoin="round"/>
  <path d="M0 -20L-4 10L0 17L6 10Z" fill="#3c9f96"/>
  <path d="M0 -20V17L6 10Z" fill="#246971"/>
  <path d="M3 1L12 10L5 9Z" fill="#a0d4c6"/>`

const blot = `
  <path d="M-13 0Q-25 -9 -12 -8Q-15 -19 -5 -12Q-1 -24 4 -13Q14 -17 12 -7Q22 -7 14 -1Q20 9 10 8Q10 19 0 13Q-5 23 -6 11Q-20 15 -13 6Q-25 2 -13 0Z" fill="#443659"/>
  <ellipse rx="12" ry="12" cy="-1" fill="#5c4c73"/>
  <ellipse cx="-5" cy="-6" rx="4" ry="2.5" transform="rotate(-27 -5 -6)" fill="#b9aac9"/>
  <circle cx="17" cy="-14" r="2" fill="#443659"/>
  <circle cx="-19" cy="14" r="2.6" fill="#443659"/>`

const stacks=sides(`
  <path d="M74 107H174V117H74Z" fill="#7a786e" opacity=".13"/>
  <g stroke="#594d53" stroke-width="1.6">
    <rect x="88" y="98" width="95" height="13" rx="3" fill="#557f7c"/>
    <path d="M90 100H151V109H90" fill="#fcdeb8" stroke-width="1"/>
    <rect x="96" y="86" width="74" height="11" rx="3" fill="#c47d67"/>
    <path d="M111 88H168V95H111" fill="#ffedc9" stroke-width="1"/>
  </g>
  <g transform="translate(155 84) rotate(-17)">
    <path d="M0 0L-3 -38Q-9 -51 1 -63Q10 -52 5 -40L4 0Z" fill="#f2bc78" stroke="#5d4c59" stroke-width="1.8"/>
    <path d="M-2 -37L4 -37L4 -5L-2 -5Z" fill="#976965"/>
    <path d="M1 -60V-49" stroke="#815449" stroke-width="1.8"/><circle cx="1" cy="-48" r="2.5" fill="#815449"/>
  </g>
`)

function illustration() {
  return `<svg viewBox="0 0 ${W} ${H}" class="ink-sky" role="img" aria-label="Fly the paper plane to the gold page, then back to the dragon’s book. Use touch, mouse, arrows or WASD.">
    <defs>
      <linearGradient id="ink-scale" x2="0" y2="1">
        <stop stop-color="#b5a4ce"/><stop offset="1" stop-color="#806f9f"/>
      </linearGradient>
      <linearGradient id="ink-horizon" x2="0" y2="1">
        <stop stop-color="#bbcfc9"/><stop offset="1" stop-color="#f8dcba"/>
      </linearGradient>
      <pattern id="ink-rule" width="360" height="25" patternUnits="userSpaceOnUse">
        <path d="M0 24.5H360" stroke="#dce4dd"/>
      </pattern>
      <g id="ink-sheet" stroke-linejoin="round">
        <path d="M-16 -21H5L16 -10V21H-16Z" fill="#fffaf1" stroke="#765533" stroke-width="2.2"/>
        <path d="M5 -20V-9H15" stroke="#765533" fill="#efc264" stroke-width="2"/>
        <path d="M-10 -12H-2M-10 14H10" stroke="#987555" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M-8 9V3M-1 9V-5M6 9V-1" stroke="#277f77" stroke-width="4"/>
      </g>
    </defs>
    <rect width="360" height="408" fill="#fcf8ed"/>
    <rect width="360" height="117" fill="url(#ink-horizon)"/>
    <circle cx="72" cy="48" r="27" fill="#fff0c8"/>
    <path d="M0 52Q24 29 45 47T86 51Q118 55 150 98H0 M219 90Q262 38 292 55Q308 12 360 35V91Z" fill="#fff4e0" opacity=".72"/>
    <path d="M0 79L32 62L59 82L78 69L120 103H0 M230 95L279 75L309 83L360 54V103Z" fill="#9aacaa"/>
    <path d="M0 84Q66 96 98 79L112 113H0M224 113Q282 76 360 84V114Z" fill="#71918b"/>
    <path d="M0 108H360V122H0" fill="#b0896e"/>
    <g transform="translate(180)">${stacks}</g>
    <rect width="360" height="290" y="118" fill="url(#ink-rule)"/>
    <path d="M25 118V408" stroke="#eed4c8" stroke-width="1.6"/>
    <g class="ink-goal" fill="none"><ellipse cx="180" cy="109" rx="80" ry="29" stroke="#e5a642" stroke-width="5"/><ellipse cx="180" cy="109" rx="86" ry="34" stroke="#fff4d8" stroke-width="2"/></g>
    ${reviewer}
    <path class="ink-dashes" stroke="#63948a" stroke-width="3.5" stroke-dasharray="1 11" stroke-linecap="round" fill="none"/>
    <circle class="ink-turn" r="13" fill="#dbeddd" stroke="#28776f" stroke-width="3"/>
    <g class="ink-arrow"><path d="M-7 3L0 -4L7 3" fill="none" stroke="#28776f" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/></g>
    <g class="ink-paper">
      <circle r="32" fill="#ffdf91" stroke="#ce923d" stroke-width="2"/>
      <circle r="26" stroke="#fff6c9" stroke-width="2" fill="none"/>
      <use href="#ink-sheet" transform="rotate(8)"/>
    </g>
    ${[0,1].map(()=>`<g class="ink-drop"><g fill="#685981"><circle r="4" opacity=".45"/><circle r="3" opacity=".28"/></g>${blot}</g>`).join('')}
    <g class="ink-drop"><g transform="scale(1.45)">${blot}</g>
      <path d="M-7 -6C-7 -15 8 -14 7 -6C7 -2 0 -3 0 3M0 10V11" stroke="#fff9e6" fill="none" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g class="ink-splat">${blot}</g>
    <g class="ink-flight">
      <ellipse cx="2" cy="13" rx="17" ry="6" fill="#356563" opacity=".14"/>
      <circle class="ink-shield" r="28" fill="#d1eee5" stroke="#508e85" stroke-width="2"/>
      <g class="ink-load"><use href="#ink-sheet" transform="translate(15 -13) scale(.58) rotate(16)"/></g>
      <g class="ink-plane">${airplane}</g>
    </g>
    <g class="ink-seal" transform="translate(180 260) rotate(-8)" fill="#277464" stroke-linejoin="round" stroke-linecap="round">
      <circle r="66" fill="#f7f5de" stroke="#277464" stroke-width="6"/>
      <circle r="56" fill="none" stroke="#277464" stroke-width="1.8"/>
      <path d="M-23 0L-6 18L29 -21" stroke="#277464" fill="none" stroke-width="13"/>
    </g>
  </svg>`
}

const shift = (el,x,y,extra='')=>el.setAttribute('transform','translate('+x+' '+y+')'+extra)
const degrees = angle=>angle*180/Math.PI

function illustrator(card) {
  const part=name=>card.querySelector('.ink-'+name)
  const [plane,flight,paper,load,shield,goal,dashes,arrow,eyes,smile,seal,splat]=
    ['plane','flight','paper','load','shield','goal','dashes','arrow','eyes','smile','seal','splat'].map(part)
  const drops=[...card.querySelectorAll('.ink-drop')]
  const turn=part('turn'),happy=part('happy'),head=part('head')
  const tails=drops.map(el=>el.querySelectorAll('g circle'))
  return s=>{
    const won=s.delivered===3
    const {x,y}=s.plane
    const target=s.target
    const waypoint=detour(s)
    const aim=waypoint||target
    const angle=Math.atan2(aim.x-x,y-aim.y)
    const length=distance(s.plane,target)
    shift(flight,x,y)
    plane.setAttribute('transform','rotate('+degrees(s.goal?s.bearing:angle)+')')
    flight.style.display=won?'none':''
    load.style.display=s.carrying?'':'none'
    shield.style.display=s.shield||s.guided?'':'none'
    shift(paper,target.x,target.y)
    paper.style.display=s.carrying||won?'none':''
    goal.style.display=s.carrying?'':'none'
    dashes.style.display=arrow.style.display=won||length<71?'none':''
    turn.style.display=waypoint?'':'none'
    if (waypoint) shift(turn,aim.x,aim.y)
    if (length>=71) {
      dashes.setAttribute('d',`M${x} ${y} L${aim.x} ${aim.y} L${target.x} ${target.y}`)
      shift(arrow,(x+aim.x)/2,(y+aim.y)/2,'rotate('+degrees(angle)+')')
    }
    happy.style.display=won?'':'none'
    eyes.style.display=won?'none':''
    shift(eyes,(x-180)/47,Math.min(3,(y-88)/60))
    head.setAttribute('transform','rotate('+((x-180)/60)+' 0 70)')
    smile.setAttribute('d','M-18 77Q0 '+(72+s.delivered*4)+' 18 77')
    seal.style.display=won?'':'none'
    splat.style.display=s.splat?'':'none'
    if (s.splat) shift(splat,s.splat.x,s.splat.y,'scale(1.7)')
    const now=inkAt(s), before=inkAt({...s,travel:s.travel-.08})
    drops.forEach((el,i)=>{
      const draw=!won&&now[i]
      el.style.display=draw?'':'none'
      if (!draw)return
      const {x,y}=now[i]
      shift(el,x,y)
      if(now[i]===question)return
      const dir=Math.atan2(before[i].y-y,before[i].x-x)
      tails[i].forEach((dot,j)=>{
        const offset=22+j*10
        shift(dot,Math.cos(dir)*offset,Math.sin(dir)*offset)
      })
    })
  }
}

// Destroying the dialog cancels all animation, keyboard and pointer handlers.
// No loop runs while the plane is resting, including before the first move.
export function dragon({panel,sound,finish,back}) {
  const state=newFlight()
  const keys=new Set()
  let stopped=false,frame=0,last=0,pointer
  const stop=()=>{
    if(stopped)return
    stopped=true
    cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange',rest)
    window.removeEventListener('keydown',down)
    window.removeEventListener('keyup',up)
    window.removeEventListener('blur',rest)
    sky.onpointerdown=sky.onpointermove=sky.onpointerup=sky.onpointercancel=null
    guideButton.onclick=next.onclick=null
  }
  panel('Reviewer 2','The ink dragon',`
    <div class="ink-note">
      <div class="ink-job"><strong class="ink-what" role="status"></strong>
        <span class="ink-count" aria-label="Pages delivered">0 / 3</span>
      </div>
      <p class="ink-how">Tap or drag to fly. Dodge the ink.</p>
    </div>
    ${illustration()}
    <div class="ink-actions">
      <button type="button" class="chip" data-do="dragonGuide">Guide me</button>
      <button type="button" class="primary" data-do="dragonDone" hidden>Send revision</button>
    </div>`,()=>{stop();back()})
  const card=document.querySelector('#popup .card')
  card.classList.add('ink-card')
  const sky=card.querySelector('.ink-sky')
  const guideButton=card.querySelector('[data-do=dragonGuide]')
  const next=card.querySelector('[data-do=dragonDone]')
  const draw=illustrator(card)
  const what=card.querySelector('.ink-what')
  const how=card.querySelector('.ink-how')
  const count=card.querySelector('.ink-count')
  const status=()=>{
    count.textContent=state.delivered+' / 3'
    what.textContent=state.carrying?'Fly to the open book':'Collect the gold page'
    how.textContent=state.guided?'Juno is flying for you.':state.spills?'Ink moves only when you fly.':'Tap or drag to fly. Dodge the ink.'
    if (!state.guided&&state.delivered===2) how.textContent='Fly around the question mark.'
    guideButton.textContent=state.guided?'Take control':'Guide me'
    if (state.delivered===3) {
      what.textContent='Approved!'
      how.textContent='Three pages of evidence answered all three questions.'
      guideButton.hidden=true
      next.hidden=false
      next.focus({preventScroll:true})
    }
  }
  function wake(){
    if (frame||stopped||document.hidden||state.delivered===3)return
    last=performance.now()
    frame=requestAnimationFrame(tick)
  }
  function tick(time){
    frame=0
    if(stopped||document.hidden)return
    if(!card.isConnected)return stop()
    const dt=Math.max(.001,(time-last)/1000)
    last=time
    if(state.splat){
      state.splashTime-=dt
      if(state.splashTime<=0){state.splat=null;status()}
    }else{
      if(!state.guided&&keys.size){
        const x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
        const y=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))
        state.goal={x:clamp(state.plane.x+x*23,22,W-22),y:clamp(state.plane.y+y*23,113,H-22)}
      }
      const event=moveFlight(state,dt)
      if(event) {
        status()
        if(event==='spill'){
          state.splashTime=.54
          what.textContent='Ink spill! Try again.'
          sound.play('page')
        }else sound.play(event==='take'?'page':'coin')
      }
    }
    draw(state)
    if(state.delivered<3&&(state.goal||state.splat||keys.size))frame=requestAnimationFrame(tick)
  }
  function fly(e) {
    if(e.pointerId!==pointer||stopped||state.guided)return
    const box=sky.getBoundingClientRect()
    steer(state,(e.clientX-box.left)*W/box.width,(e.clientY-box.top)*H/box.height)
    wake()
  }
  sky.onpointerdown=e=>{
    if(e.button!==0||pointer!==undefined||state.guided)return
    pointer=e.pointerId
    sky.setPointerCapture(pointer)
    fly(e)
  }
  sky.onpointermove=fly
  sky.onpointerup=e=>{if(pointer===e.pointerId)pointer=undefined}
  sky.onpointercancel=e=>{
    if(pointer===e.pointerId){pointer=undefined;state.goal=null}
  }
  function down(e) {
    const k=e.key.toLowerCase()
    if(e.metaKey||e.altKey||e.ctrlKey||state.guided||state.delivered===3||
        !['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k))return
    e.preventDefault()
    keys.add(k)
    wake()
  }
  function up(e) {
    if (keys.delete(e.key.toLowerCase()) && !keys.size && !state.guided) state.goal=null
  }
  function rest(){
    keys.clear()
    pointer=undefined
    if(!state.guided)state.goal=null
    if(document.hidden){cancelAnimationFrame(frame);frame=0}
    else if(state.guided||state.splat)wake()
  }
  guideButton.onclick=()=>{
    if(state.guided){
      state.guided=false
      state.goal=null
    }else{
      keys.clear()
      pointer=undefined
      guide(state)
    }
    status();draw(state);wake()
  }
  next.onclick=()=>{
    if(stopped||state.delivered!==3)return
    stop()
    finish(state.stars)
  }
  status()
  draw(state)
  window.addEventListener('keydown',down)
  window.addEventListener('keyup',up)
  window.addEventListener('blur',rest)
  document.addEventListener('visibilitychange',rest)
  return stop
}
