// Reply All. Coordinates use the same units as the hand-drawn SVG board.
const WIDTH=360, HEIGHT=412, BAR=350, R=10, GOAL=15
export const GOLD=7
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi))

export function inbox(slow=false,firstAngle=-.3){
  return {
    x:180, y:BAR-R, vx:0, vy:0, slow, firstAngle, bar:180, misses:0, hits:0,
    returns:0, streak:0, empty:0, state:'ready', wide:0,
    mail:Array.from({length:15},(_,id)=>({
      id, x:46+67*(id%5), y:44+47*Math.floor(id/5), open:false
    }))
  }
}

export const barWidth=s=> (s.slow?132:94)+(s.wide>0?36:0)+Math.min(s.misses,4)*6
export const rating=s=> s.misses<=1?3:s.misses<=3?2:1

export function slide(s,x){
  const half=barWidth(s)/2
  s.bar=clamp(x,half,WIDTH-half)
  if(s.state==='ready')s.x=s.bar
}

// Straight on near the centre, steeper at each end. In slow mode, or
// after two empty volleys, favour the nearest envelope on that bearing.
function aim(s,angle,assist){
  const speed=(s.slow?186:256)+s.hits*3
  if(assist){
    let best=Infinity,chosen=angle
    for(const m of s.mail){
      if(m.open)continue
      const a=Math.atan2(m.x-s.x,s.y-m.y)
      if(Math.abs(a-angle)<best){best=Math.abs(a-angle);chosen=a}
    }
    angle=chosen
  }
  s.vx=speed*Math.sin(angle)
  s.vy=-speed*Math.cos(angle)
}

export function serve(s){
  if(s.state!=='ready')return
  s.state='flying'
  aim(s,s.returns+s.misses===0?s.firstAngle:0,true)
}

// Use the normal to the closest point instead of treating the rounded
// corners of a letter as square. A grazing hit can send the ball sideways.
function hit(s,m){
  const dx=s.x-clamp(s.x,m.x-29,m.x+29)
  const dy=s.y-clamp(s.y,m.y-18,m.y+18)
  const r2=dx*dx+dy*dy
  if(r2>R*R)return false
  const proj=dx*s.vx+dy*s.vy
  if(proj<0){
    const speed=Math.hypot(s.vx,s.vy)
    s.vx-=2*proj*dx/r2
    s.vy-=2*proj*dy/r2
    // Avoid a near-horizontal stall after a glancing blow.
    if(Math.abs(s.vy)<speed*.48){
      s.vy=(Math.sign(s.vy)||-1)*speed*.48
      s.vx=Math.sign(s.vx)*speed*Math.sqrt(1-.48*.48)
    }
  }
  return true
}

export function advance(s,seconds){
  const events=[]
  // Distance per substep stays under 2 board units, even at peak speed.
  let left=Math.min(.1,seconds)
  while(s.state==='flying'&&left>0){
    const dt=Math.min(left,1/180)
    left-=dt
    s.wide=Math.max(0,s.wide-dt)
    slide(s,s.bar)
    const prev=s.y
    s.x+=dt*s.vx
    s.y+=dt*s.vy
    if(s.x<R||s.x>WIDTH-R){
      s.x=clamp(s.x,R,WIDTH-R)
      s.vx=-s.vx
    }
    if(s.y<R){s.y=R;s.vy=Math.abs(s.vy)}
    for(const m of s.mail){
      if(m.open||!hit(s,m))continue
      s.empty=0
      const chain=m.id===GOLD
      for(const row of s.mail){
        if(row.open||(row!==m&&!(chain&&row.y===m.y)))continue
        row.open=true
        s.hits++
        events.push(row.id)
      }
      if(chain){events.push('all');s.wide=5}
      if(s.hits>=GOAL){s.state='done';events.push('done')}
      break
    }
    if(prev<=BAR-R && s.y>=BAR-R && s.vy>0){
      const offset=(s.x-s.bar)/(barWidth(s)/2+R*.7)
      if(Math.abs(offset)<=1){
        s.returns++
        s.streak++
        s.empty++
        s.y=BAR-R
        aim(s,offset*1.03,s.slow||s.empty>=3||s.hits>=13)
        events.push('return')
      }
    }
    if(s.y>HEIGHT+R){
      s.misses++
      s.streak=s.empty=0
      s.x=s.bar;s.y=BAR-R
      s.vx=s.vy=0
      s.state='ready'
      events.push('miss')
    }
  }
  return events
}

// Inked stationery on a lecture-room chalkboard. Each row has its own face
// so urgent mail and the reply-all seal can be recognised without colour.
export function letter(m){
  const row=Math.floor(m.id/5),gold=m.id===GOLD
  const [base,flap]=gold?['#ec993b','#ffdd67']:
    [['#d97864','#ffb49a'],['#66b19f','#abe2c7'],['#779fcb','#b4d7f0']][row]
  const face=gold?
    '<path d="M-14 -1L-3 -10V-4L7 -10V-4Q16 -3 16 8Q11 2 7 3V9L-3 3V9Z" fill="#844437" stroke="#844437" stroke-width="1.5"/>':
    `<g stroke="#3d3543" stroke-width="2.35">
      ${row===1?'<path d="M-16 -2q3 -6 6 0 M10 -2q3 -6 6 0" fill="none"/>':
        '<path d="M-13 -6v3m26 0v-3"/>'}
      ${row===0?'<circle cx="0" cy="-2" r="2.3" fill="#423544"/>':
        '<path d="M-4 -1q4 5 8 0" fill="none"/>'}
      ${row===2?'<path d="M-17 -10l6 1M11 -9l6 -1" stroke-width="1.7"/>':''}
    </g>`
  return `<g transform="translate(${m.x} ${m.y})">
    <g class="bb-mail" stroke="#412f37" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
      <rect x="-29" y="-15" width="58" height="36" rx="5" fill="#19313c" opacity=".6" stroke="none"/>
      <rect x="-29" y="-18" width="58" height="36" rx="5" fill="${base}"/>
      <path d="M-26 16L-7 0H7L26 16" stroke="#6b5253" stroke-width="1.1" fill="none"/>
      <path d="M-29 -12Q-29 -18 -23 -18H23Q29 -18 29 -12L5 6Q0 10 -5 6Z" fill="${flap}"/>
      <path d="M-22 -15H20" opacity=".54" stroke="#fff9dd"/>
      ${face}
      ${gold?'<path d="M24 -26l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#ffffcd" stroke="#915227"/>':''}
    </g></g>`
}

const endCard=`<g class="bb-end" visibility="hidden" transform="translate(180 140)" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="0" cy="111" rx="116" ry="12" fill="#163a3c" opacity=".55"/>
    <g stroke="#392f39" stroke-width="3">
      <path d="M-96 5L-9 -67Q0 -74 9 -67L96 5V98H-96Z" fill="#c47f46"/>
      <rect x="-76" y="-36" width="152" height="117" fill="#ffefc3"/>
      <path d="M-59 -43L-58 -91Q-55 -99 -25 -74Q0 -82 25 -74Q55 -99 58 -91L59 -43C81 30 -81 30 -59 -43Z" fill="#f3a965"/>
      <path d="M-51 -59l-1 -22 18 13M51 -59l1 -22-18 13" stroke="none" fill="#ce6f56"/>
      <path d="M-13 -76l5 14 5-16M3 -78l5 16 5-14" stroke="none" fill="#bb5e44"/>
      <ellipse cx="0" cy="-18" rx="40" ry="23" fill="#ffe1b3" stroke="none"/>
      <g fill="none"><path d="M-37 -36Q-30 -51 -21 -36M21 -36Q30 -51 37 -36"/>
      <path d="M-5 -30Q0 -33 5 -30L0 -25Z" fill="#392f39"/>
      <path d="M0 -25Q-9 -13 -14 -23M0 -25Q9 -13 14 -23"/>
      <path d="M-46 -25l-26 -5M-46 -17l-26 5 M46 -25l26 -5M46 -17l26 5" stroke-width="2"/></g>
      <rect x="-96" y="6" width="192" height="104" rx="6" fill="#f3ae56"/>
      <path d="M-95 10L0 76L95 10M-93 107L-10 42Q0 34 10 42L93 107Z" fill="#ffd77b"/>
      <path d="M-13 68L-4 77L13 58" fill="none" stroke="#247466" stroke-width="8"/>
      ${[-47,47].map(x=>`<g transform="translate(${x} 3)"><rect x="-17" y="-14" width="34" height="31" rx="15" fill="#fcc98d"/><path d="M-5 16V9M5 16V9" stroke-width="2"/></g>`).join('')}
    </g>
    <g class="bb-stars" stroke="#ffdb7a" stroke-width="3">
      ${[-57,0,57].map(x=>`<path transform="translate(${x} ${x?174:162})" d="M0 -22L7 -7L23 -6L11 5L14 22L0 14L-14 22L-11 5L-23 -6L-7 -7Z"/>`).join('')}
    </g>
  </g>`

function board(s){
  return `<svg class="bb-board" width="360" height="412" viewBox="0 0 360 412"
    role="img" aria-label="Fifteen student emails. Drag the eraser or use the arrow keys to bounce the paper. The golden envelope answers its entire row.">
    <defs>
      <pattern id="bb-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 32V0H32" stroke="#9ebfb3" stroke-width="1.5" opacity=".13" fill="none"/></pattern>
      <linearGradient id="bb-slate" x2="0" y2="100%"><stop stop-color="#28555d"/><stop offset="1" stop-color="#2f6566"/></linearGradient>
    </defs>
    <rect width="360" height="412" fill="url(#bb-slate)"/>
    <rect width="360" height="412" fill="url(#bb-grid)"/>
    <g stroke="#dbedcd" opacity=".19" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g transform="translate(301 274) rotate(14)">
        <path d="M-32 -19Q-20 -34 -3 -28Q-6 -17 7 -16Q5 -5 22 -6Q31 22 2 27Q-22 31 -32 11Q-39 -2 -32 -19Z"/>
        <path d="M-21 -12h3v3h-3ZM-12 8h4v4h-4ZM6 6h2v2H6ZM9 -27h2v2H9ZM22 -33h2v2h-2Z"/>
      </g>
      <path d="M31 237q6 -24 25 -9t-6 22q-9 2 -9 12M42 271v2M72 250q-5 -13 8 -14t5 12q-4 3 -2 9M86 265v1"/>
      <path d="M20 305q24 10 60 -1M31 313q15 4 38 0"/>
    </g>
    <g class="bb-play">
      ${s.mail.map(letter).join('')}
      <g class="bb-plan" stroke="#ffedb9" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path class="bb-line" stroke-dasharray="1 9"/>
        <path class="bb-arrow" d="M-8 9L0 0L8 9"/>
      </g>
      <g class="bb-rubber" stroke-linecap="round" stroke-linejoin="round">
        <g class="bb-body" stroke="#203441" stroke-width="2">
          <rect x="-50" y="4" width="100" height="19" rx="6" fill="#193c46"/>
          <rect x="-50" y="0" width="100" height="19" rx="6" fill="#ec937f"/>
          <path d="M-45 3H44" stroke="#ffd6bb" stroke-width="2.5"/>
          <rect x="-29" y="-1" width="58" height="22" rx="2" fill="#ffe3a3"/>
          <path d="M-23 0V20M23 0V20" stroke="#c37746"/>
        </g>
        <path d="M-11 7v4M11 7v4M-4 10Q0 15 4 10" stroke="#273044" stroke-width="2.6" fill="none"/>
      </g>
      <path d="M115 392H245M124 384L114 392L124 400M236 384L246 392L236 400" stroke="#cfeada" stroke-width="3" stroke-linecap="round" fill="none" opacity=".65"/>
      <g class="bb-ball" stroke-linejoin="round">
        <circle cy="3" r="11" fill="#1e3b45" opacity=".65"/>
        <path d="M-10 -2L-5 -9L3 -10L9 -6L11 3L6 10L-6 9L-11 3Z" fill="#fffdf0" stroke="#223646" stroke-width="1.8"/>
        <path d="M-9 -1L0 -4L6 0L4 -9M-6 8L0 -4M6 9L2 3" fill="none" stroke="#ada38d" stroke-width="1.5"/>
      </g>
    </g>
    ${endCard}
  </svg>`
}

const subjects=[
  '“Can I cite my cat?”','“Is noon 12 or 12-ish?”','“Did I miss anything?”',
  '“How long is a short essay?”','“Can I submit it by pigeon?”','“I attached the wrong sandwich.”',
  '“Is the reading on the reading list?”','“Has anyone seen my stapler?”',
  '“Can we do group work alone?”','“Does the title count as a word?”',
  '“My printer has stage fright.”','“Will this be on the exam?”',
  '“Can I borrow your deadline?”','“Where is Room 404?”','“Is cake a valid source?”'
]

export function bounce({panel,sound,finish,back}){
  let s=inbox()
  const keys=new Set()
  let frame=0,last=0,stopped=false,pointer,paused=false,attempt=0
  panel('Teaching · Student mail','Reply All',`
    <div class="bb-copy">
      <div class="bb-lineup"><strong class="bb-task">Bounce the paper</strong><span class="bb-count">0 / 15</span></div>
      <p class="bb-tip" role="status">Slide the eraser. Gold clears a row.</p>
    </div>
    ${board(s)}
    <div class="bb-actions">
      <button class="chip" data-bb="easy">Slow play</button>
      <button class="primary" data-bb="start">Launch</button>
      <button class="chip" data-bb="retry" hidden>Again</button>
      <button class="primary" data-bb="finish" hidden>Continue</button>
    </div>`,()=>{stop();back()})
  const card=document.querySelector('#popup .card')
  card.classList.add('bb-card')
  const el=q=>card.querySelector('.bb-'+q)
  const button=q=>card.querySelector('[data-bb="'+q+'"]')
  const sky=el('board'),ball=el('ball'),rubber=el('rubber'),body=el('body')
  const letters=[...card.querySelectorAll('.bb-mail')]
  const easy=button('easy'),play=button('start'),retry=button('retry'),next=button('finish')
  const tip=el('tip'),title=el('task'),count=el('count')
  const normal='Slide the eraser. Gold clears a row.'
  function draw(){
    ball.setAttribute('transform',`translate(${s.x} ${s.y}) rotate(${s.x*.9})`)
    rubber.setAttribute('transform',`translate(${s.bar} ${BAR})`)
    body.setAttribute('transform',`scale(${barWidth(s)/100} 1)`)
  }
  function display(){
    const done=s.state==='done'
    const ready=s.state==='ready'
    play.hidden=easy.hidden=done
    next.hidden=retry.hidden=!done
    count.textContent=s.hits+' / '+GOAL
    play.textContent=paused?'Resume':ready?(s.misses?'Relaunch':'Launch'):'Pause'
    easy.textContent=s.slow?'Normal speed':'Slow play'
    el('plan').setAttribute('visibility',ready?'visible':'hidden')
    el('play').setAttribute('visibility',done?'hidden':'visible')
    el('end').setAttribute('visibility',done?'visible':'hidden')
    if(done){
      title.textContent='Inbox zero!'
      tip.textContent='Juno just asked for an extension.'
      sky.setAttribute('aria-label','Juno the cat sent one more email. '+rating(s)+' of 3 stars.')
      for(const [i,star] of Array.from(el('stars').children).entries()){
        star.setAttribute('fill',i<rating(s)?'#ffcd65':'#245051')
      }
      next.focus({preventScroll:true})
    }else if(paused){
      title.textContent='Office hours paused'
      tip.textContent='Take your time. The mail can wait.'
    }else if(ready){
      title.textContent=s.misses?'Try another throw':'Bounce the paper'
      tip.textContent=s.misses?'Keep your replies. Tap to relaunch.':normal
      const plan={...s}
      serve(plan)
      const x=s.x+plan.vx*112/(-plan.vy)
      el('line').setAttribute('d',`M${s.x} ${s.y-16} L${x} ${s.y-112}`)
      el('arrow').setAttribute('transform',`translate(${x} ${s.y-112}) rotate(${Math.atan2(plan.vx,-plan.vy)*180/Math.PI})`)
    }else title.textContent=s.streak>=3?s.streak+' in a row!':s.slow?'Slow play':'Answer every email'
  }

  function tick(now){
    frame=0
    if(stopped||!card.isConnected)return stop()
    if(paused||document.hidden||s.state!=='flying')return
    const dt=Math.max(.001,Math.min(.1,(now-last)/1000))
    last=now
    const dir=Number(keys.has('arrowright')||keys.has('d'))-Number(keys.has('arrowleft')||keys.has('a'))
    if(dir)slide(s,s.bar+dir*dt*(s.slow?340:420))
    const events=advance(s,dt)
    if(events.length){
      for(const event of events)if(typeof event==='number')letters[event].classList.add('bb-sent')
      if(events.includes('done'))sound.play('win')
      else if(events.includes('all')){sound.play('combo');tip.textContent='Reply all! Extra-wide eraser!'}
      else if(events.includes('miss'))sound.play('page')
      else if(typeof events[0]==='number'){
        sound.play('coin')
        tip.textContent=subjects[events[0]]
      }else if(events.includes('return'))sound.play('hit')
      display()
    }
    draw()
    if(s.state==='flying')frame=requestAnimationFrame(tick)
  }
  function start(){
    if(stopped||s.state==='done'||document.hidden)return
    paused=false
    serve(s)
    tip.textContent=normal
    display()
    if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  function pause(){
    pointer=undefined
    keys.clear()
    if(s.state!=='flying'||paused||stopped)return
    cancelAnimationFrame(frame);frame=0
    paused=true;display()
  }
  function toggle(){
    if(s.state==='flying'&&!paused)pause()
    else start()
  }
  play.onclick=toggle
  easy.onclick=()=>{
    s.slow=!s.slow
    slide(s,s.bar)
    if(s.state==='flying')adjustSpeed()
    draw()
    if(s.state==='ready')start()
    else display()
  }
  function adjustSpeed(){
    const scale=((s.slow?186:256)+s.hits*3)/Math.hypot(s.vx,s.vy)
    s.vx*=scale;s.vy*=scale
  }
  retry.onclick=()=>{
    // Vary the opening shot on each retry so a memorised route won't work.
    const angles=[-.3,.55,0,.3,-.55]
    s=inbox(s.slow,angles[++attempt%angles.length])
    keys.clear();pointer=undefined
    for(const letter of letters)letter.classList.remove('bb-sent')
    sky.setAttribute('aria-label','Bounce paper into the envelopes. The golden one clears its row.')
    display();draw()
    play.focus({preventScroll:true})
  }
  next.onclick=()=>{
    if(stopped||s.state!=='done')return
    stop();finish(rating(s))
  }
  function move(e){
    if(e.pointerId!==pointer||stopped||paused||s.state==='done')return
    const rect=sky.getBoundingClientRect()
    slide(s,(e.clientX-rect.x)*WIDTH/rect.width)
    if(s.state==='ready')start()
    draw()
  }
  sky.onpointerdown=e=>{
    if(e.button!==0||pointer!==undefined||s.state==='done'||paused)return
    pointer=e.pointerId
    sky.setPointerCapture(pointer)
    move(e)
  }
  sky.onpointermove=move
  sky.onpointerup=sky.onpointercancel=e=>{if(pointer===e.pointerId)pointer=undefined}

  function down(e){
    const k=e.key.toLowerCase()
    if(stopped||e.altKey||e.ctrlKey||e.metaKey||s.state==='done')return
    if(k===' '&&e.target.tagName!=='BUTTON'){
      e.preventDefault()
      if(!e.repeat)toggle()
    }else if(['arrowleft','arrowright','a','d'].includes(k)){
      e.preventDefault()
      keys.add(k)
      if(s.state==='ready'&&!e.repeat)start()
    }
  }
  function up(e){keys.delete(e.key.toLowerCase())}
  function stop(){
    if(stopped)return
    stopped=true
    cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange',pause)
    window.removeEventListener('blur',pause)
    window.removeEventListener('keydown',down)
    window.removeEventListener('keyup',up)
    sky.onpointerdown=sky.onpointermove=sky.onpointerup=sky.onpointercancel=null
    easy.onclick=play.onclick=retry.onclick=next.onclick=null
  }
  window.addEventListener('keydown',down)
  window.addEventListener('keyup',up)
  window.addEventListener('blur',pause)
  document.addEventListener('visibilitychange',pause)
  display();draw()
  return stop
}
