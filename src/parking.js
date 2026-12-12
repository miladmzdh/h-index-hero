// Each letter marks one vehicle. S drives to the east gate in row three.
// Vehicles reverse freely, but they never turn or jump over another car.
export function readLot(rows) {
  const tiles=rows.join('')
  const ids=['S',...new Set(tiles.replace(/[.S]/g,''))]
  const cars=ids.map(id=>{
    const first=tiles.indexOf(id),vertical=tiles.indexOf(id,first+1)===first+6
    const size=tiles.split(id).length-1
    const x=first%6, y=Math.floor(first/6)
    return {id,size,vertical,lane:vertical?x:y,start:vertical?y:x}
  })
  return {cars,positions:cars.map(car=>car.start)}
}

function tile(car,p) {
  return car.vertical?6*p+car.lane:car.lane*6+p
}

function occupied(cars,positions) {
  const spaces=new Uint8Array(36)
  for(let i=0;i<cars.length;i++)
    for(let n=0;n<cars[i].size;n++)spaces[tile(cars[i],positions[i]+n)]=1
  return spaces
}

// Each slide, even across several bays, counts as a single move.
export function slides(car,p,spaces) {
  const options=[]
  for(let n=p-1;n>=0&&!spaces[tile(car,n)];n--)options.push(n)
  for(let n=p+car.size;n<6&&!spaces[tile(car,n)];n++)options.push(n+1-car.size)
  return options
}

const escaped=(cars,p)=>p[0]+cars[0].size===6

// Breadth-first search keeps tips valid after undo or an unexpected detour.
// Only a position changes per slide. Each digit is one car's start coordinate.
export function routeToExit(cars,positions) {
  const queue=[{p:positions,path:[]}],seen=new Set([positions.join('')])
  for(let n=0;n<queue.length;n++){
    const {p,path}=queue[n]
    if(escaped(cars,p))return path
    const spaces=occupied(cars,p)
    for(let i=0;i<cars.length;i++){
      if(path.length&&path.at(-1)[0]===i)continue
      for(const to of slides(cars[i],p[i],spaces)){
        const next=p.slice()
        next[i]=to
        const key=next.join('')
        if(seen.has(key))continue
        queue.push({p:next,path:path.concat([[i,to]])})
        seen.add(key)
      }
    }
  }
  return null
}

export const lots={
  parking:[
    ['..DDD.','...BA.','SS.BA.','......','...CCE','.....E'],
    ['....EE','.CCA.D','SSFA.D','..FAGG','..BBB.','......']
  ],
  moving:[
    ['...A..','...A.C','SSS.FC','.EEEFC','...BGG','...BDD'],
    ['.E..BB','.E..C.','SSSAC.','D..A..','DGGGFF','......']
  ]
}

export function parkingStars(moves,par) {
  return moves<=par+1?3:moves<=par+4?2:1
}

const fleet={
  S:['Star car','#fbc447','#cc7137','We packed snacks. Did we pack the talk?'],
  A:['Dean','#a695d0','#70558e','The dean parked here in 1998.'],
  B:['Library','#7dc0b0','#378181','Parking fine? It’s 12 books overdue.'],
  C:['Café','#ea8c70','#be5349','Coffee delivery. The lab runs on it.'],
  D:['Lab','#80badd','#4379a6','That flask was blue a minute ago.'],
  E:['Campus cat','#f2a370','#b96548','Juno’s licence is a paw print.'],
  F:['Journal','#e3a9bc','#af6584','One whole van for two reviews.'],
  G:['Bakery','#a0bd79','#5a8b61','The grant paid for ONE doughnut.']
}

const star='<path d="M0 -16L5 -6 16 -5 8 3 10 15 0 9 -10 15 -8 3 -16 -5 -5 -6Z"/>'
const art={
  S:`<circle r="19" fill="#53495c" stroke="#fff6c2" stroke-width="2.6"/><g fill="#fff5c3" stroke="none">${star}</g>`,
  A:'<path d="M-11 -3V9Q0 17 11 9V-3" fill="#435369"/><path d="M-18 -5L0 -13 18 -5 0 4Z" fill="#fff6df"/><path d="M1 -5L15 0V10" fill="none" stroke="#ffce5c" stroke-width="3"/>',
  B:'<path d="M-16 -12Q-8 -14 0 -9Q8 -14 16 -12V10Q8 8 0 13Q-8 8 -16 10Z" fill="#fffbe7"/><path d="M0 -8V12M-11 -5L-5 -4M5 -4L11 -5M-11 0L-5 1M5 1L11 0" fill="none"/>',
  C:'<path d="M10 -6H14A6 6 0 1 1 14 6H10" fill="none" stroke-width="4"/><path d="M-13 -8H11Q12 11 0 12Q-14 13 -13 -8Z" fill="#fffbe6"/><ellipse cx="-1" cy="-8" rx="12" ry="4" fill="#89514c"/>',
  D:'<path d="M-5 -14H5V-5L14 10Q15 14 10 14H-10Q-15 14 -14 10L-5 -5Z" fill="#fffdf2"/><path d="M-6 2Q-4 0 6 2L11 11H-11Z" fill="#36866e" stroke="none"/><path d="M-7 -14H7"/>',
  E:'<path d="M-14 -14L-5 -8Q0 -10 5 -8L14 -14L15 0Q15 12 0 13Q-15 12 -15 0Z" fill="#fff2cf"/><path d="M-7 -1V1M7 -1V1M-1 5H1" stroke-width="3"/>',
  F:'<rect x="-15" y="-10" width="30" height="22" rx="3" fill="#fffbe7"/><path d="M-14 -8L0 3L14 -8" fill="none"/>',
  G:'<circle r="15" fill="#f3b3af"/><circle r="5" fill="#fffbee"/><path d="M-10 -4H-8M6 -8L4 -10M9 5L11 4M-5 9L-7 7"/>'
}
const svg=(w,h,content)=>`<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`

export function vehicle({size,vertical,id}) {
  const [,paint,edge]=fleet[id],len=size*76,van=size===3
  const body=`<g stroke="#293f4c" stroke-width="3.1">
    <g fill="#263e4d">
      ${[19,len-42].map(x=>`<rect x="${x}" y="3" width="22" height="70" rx="6"/>`).join('')}
    </g>
    <rect x="5" y="6" width="${len-10}" height="64" rx="${van?11:21}" fill="${edge}"/>
    <rect x="6" y="6" width="${len-12}" height="59" rx="${van?11:21}" stroke="none" fill="${paint}"/>
    <path d="M18 11H${len-25}" stroke="#fff" opacity=".6" stroke-width="4.3"/>
    <g fill="#26465e" stroke-width="2.3">
      <path d="M${len-46} 12L${len-31} 15Q${len-22} 38 ${len-31} 61L${len-46} 64Q${len-40} 38 ${len-46} 12Z"/>
      <path d="M${len-43} 38L${len-28} 27L${len-28} 35L${len-43} 46Z" stroke="none" fill="#7fa7b4"/>
    </g>
    ${van?`<rect x="11" y="10" width="${len-79}" height="55" rx="7" stroke-width="2.4" fill="${paint}"/>
        ${[23,34,136,147].map(x=>`<path d="M${x} 18V58" stroke="${edge}" stroke-width="5"/>`).join('')}`:
      `<path d="M43 14Q36 38 43 62L29 59Q20 38 29 17Z" fill="#33566b" stroke-width="2"/>
      <path d="M47 13H98M47 62H98" stroke="#3a5261" stroke-width="5"/>`}
    <path d="M${len-10} 20V27M${len-10} 48V55" stroke="#fff9cd" stroke-width="6"/>
    <path d="M10 19V26M10 48V55" stroke="#b94d48" stroke-width="5"/>
    <g transform="translate(${van?85:74} 37) rotate(${vertical?-90:0})" stroke-width="2.6">${art[id]}</g>
  </g>`
  return vertical?svg(76,len,`<g transform="translate(76 0) rotate(90)">${body}</g>`):svg(len,76,body)
}

const arrow='<path d="M10 20H29M22 11L31 20L22 29" stroke="currentColor" stroke-width="5"/>'
const meterStar=svg(36,36,`<g transform="translate(18 18)" fill="currentColor" stroke="#7b562c" stroke-width="2">${star}</g>`)
const controls={
  undo:'<path d="M8 5L3 10L8 15M3 10H15A6 6 0 0 1 15 22H9"/>',
  reset:'<path d="M3 10A9 9 0 1 1 4 17M3 4V10H9"/>',
  hint:'<path d="M8 16C8 13 5 13 5 9A7 7 0 1 1 19 9C19 13 16 13 16 16ZM10 20H14M12 23H12.1"/>'
}
const action=(key,text)=>`<button data-pk="${key}" class="pk-key">${svg(25,25,`<g stroke="currentColor" stroke-width="2.6">${controls[key]}</g>`)}${text}</button>`
const crossMarks=svg(600,600,Array.from({length:25},(_,i)=>{
  const x=100*(1+i%5),y=100*(1+Math.floor(i/5))
  return `<path d="M${x-13} ${y}h26M${x} ${y-13}v26" stroke="#ced5c8" stroke-width="5"/>`
}).join(''))


export function parking(type,{panel,sound,finish,back,player}) {
  const moving=type==='moving'
  const rounds=lots[type],controller=new AbortController()
  const listen=(target,name,fn)=>target.addEventListener(name,fn,{signal:controller.signal})
  let round=0,firstScore=0,selected=-1,drag,finished=false,suppressClick=false
  let cars,p,par,history,buttons
  const place=moving?'Moving day':'Conference day'
  const title=moving?'Van jam':'Peer parking'
  panel(place,title,`<div class="pk-body">
    <div class="pk-target">
      <p>Slide the cars. Get the ${meterStar} to the exit.</p>
      <div class="pk-score"><span></span><b></b><i></i></div>
    </div>
    <div class="pk-curb">
      <div class="pk-lot" role="group" aria-label="Parking puzzle. Tab to a vehicle and use the arrow keys to slide it.">
        <div class="pk-lane"></div>${crossMarks}
        <div class="pk-go">${svg(40,40,arrow)}</div>
        <div class="pk-cars"></div>
        <div class="pk-arrows"></div>
      </div>
    </div>
    <div class="pk-foot">
      <p class="pk-note" role="status"></p>
      <div class="pk-controls"></div>
    </div>
  </div>`,back)
  const root=document.querySelector('#popup .pk-body')
  const card=root.closest('.card')
  card.classList.add('pk-card')
  const lot=root.querySelector('.pk-lot'),carLayer=lot.querySelector('.pk-cars')
  const sign=root.querySelector('.pk-note'),footer=root.querySelector('.pk-controls')
  const arrows=lot.querySelector('.pk-arrows'),score=root.querySelector('.pk-score')
  const name=car=>car.id==='S'&&moving?'Star van':fleet[car.id][0]
  const stars=()=>parkingStars(history.length,par)
  const total=()=>round?Math.floor((firstScore+stars())/2):stars()
  const done=()=>escaped(cars,p)
  const coordinate=(i,n=p[i])=>cars[i].vertical?[cars[i].lane,n]:[n,cars[i].lane]
  const options=i=>slides(cars[i],p[i],occupied(cars,p))
  const won=[
    player?.talk?['You’re off! Your slides are still printing.','Made it! Your talk starts in 12 seconds.']
      :['You’re off! The poster is on the roof.','Made it! Your poster got a suntan.'],
    ['First load delivered. All books.','Found your sock. It was a bookmark.']
  ][Number(moving)]

  function placeCar(i,n=p[i]) {
    const [x,y]=coordinate(i,n)
    buttons[i].style.left=x*100/6+'%'
    buttons[i].style.top=y*100/6+'%'
  }

  function refresh() {
    selected=-1
    arrows.innerHTML=''
    const clear=done()
    lot.inert=clear
    root.classList.toggle('pk-won',clear)
    buttons.forEach((b,i)=>{
      b.setAttribute('aria-pressed','false')
      const [x,y]=coordinate(i)
      const car=cars[i]
      b.setAttribute('aria-label',`${name(car)}, ${car.vertical?'vertical':'horizontal'}, ${car.size} spaces, row ${y+1}, column ${x+1}`)
      placeCar(i,clear&&i===0?6.6:p[i])
    })
    score.querySelector('span').textContent=`Moves ${history.length}`
    score.querySelector('b').textContent=`Aim for ${par}`
    const reward=total()
    const badge=score.querySelector('i')
    badge.setAttribute('aria-label',reward+(reward===1?' star':' stars'))
    badge.setAttribute('role','img')
    badge.innerHTML=meterStar.repeat(reward)
    const outro=round?'Continue':'Next lot'
    footer.innerHTML=clear
      ?action('reset','Retry')+`<button class="primary" data-pk="${round?'finish':'next'}">${outro}</button>`
      :action('undo','Undo')+action('reset','Reset')+action('hint','Hint')
    if(!clear){
      footer.querySelector('[data-pk=undo]').disabled=!history.length
      footer.querySelector('[data-pk=reset]').disabled=!history.length
    }
    sign.textContent=clear?won[round]:history.length===0
      ?(moving?'The van is full of very light reading.':'The dean has parked across the exit.')
      :options(0).includes(6-cars[0].size)?'All clear! Slide the star to the right.'
      :'Tap a car, then an arrow. Or drag it.'
  }

  function start() {
    const initial=readLot(rounds[round])
    cars=initial.cars;p=initial.positions
    history=[]
    par=routeToExit(cars,p).length
    card.querySelector('.kicker').textContent=place+' · '+(round+1)+' / 2'
    carLayer.innerHTML=cars.map(car=>`<button data-car="${car.id}" class="pk-car" style="width:${(car.vertical?1:car.size)*100/6}%;height:${(car.vertical?car.size:1)*100/6}%">${vehicle(car)}</button>`).join('')
    buttons=[...carLayer.children]
    refresh()
  }

  function select(i,tip) {
    selected=i
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===selected)))
    const car=cars[i],choices=options(i)
    sign.textContent=choices.length===0?name(car)+' is blocked. Try another car.'
      :tip!==undefined?'Tap the gold arrow for the next slide.'
      :car.id==='S'&&moving?'Every box says “miscellaneous”.'
      :car.id==='S'&&!player?.talk?'One poster. Seventeen rolls of tape.':fleet[car.id][3]
    arrows.innerHTML=choices.map(to=>{
      const forward=to>p[i]
      const angle=(forward?0:180)+(car.vertical?90:0)
      const travel=car.vertical?(forward?'down':'up'):(forward?'right':'left')
      const [x,y]=coordinate(i,to+(forward?car.size-1:0))
      const label=`Move ${name(car)} ${travel} by ${Math.abs(to-p[i])}`
      return `<button data-pk="move" data-to="${to}" ${tip===to?'data-tip':''}
        aria-label="${label}" style="left:${x*100/6}%;top:${y*100/6}%">
        ${svg(40,40,`<g transform="rotate(${angle} 20 20)">${arrow}</g>`)}</button>`
    }).join('')
  }

  function move(i,to,keyboard=false) {
    if(done()||!options(i).includes(to))return
    history.push(p.slice())
    p[i]=to
    refresh()
    sound.play(done()?'coin':'page')
    if(keyboard)(done()?footer.lastElementChild:buttons[i]).focus({preventScroll:true})
  }

  function cancelDrag(){
    if(!drag)return
    const {i}=drag
    buttons[i].classList.remove('pk-held')
    placeCar(i)
    drag=null
  }

  listen(lot,'pointerdown',e=>{
    if(e.button!==0||drag||done())return
    suppressClick=false
    const b=e.target.closest('[data-car]')
    if(!b)return
    const i=buttons.indexOf(b),choices=[p[i],...options(i)]
    drag={i,pointer:e.pointerId,x:e.clientX,y:e.clientY,min:Math.min(...choices),max:Math.max(...choices),to:p[i],moved:false}
    b.setPointerCapture(e.pointerId)
  })
  listen(lot,'pointermove',e=>{
    if(!drag||drag.pointer!==e.pointerId)return
    const {i}=drag
    const pixels=cars[i].vertical?e.clientY-drag.y:e.clientX-drag.x
    if(!drag.moved&&Math.abs(pixels)<5)return
    drag.moved=true
    arrows.innerHTML=''
    const offset=pixels/(lot.clientWidth/6)
    const n=Math.max(drag.min,Math.min(drag.max,p[i]+offset))
    buttons[i].classList.add('pk-held')
    placeCar(i,n)
    drag.to=Math.round(n)
  })
  listen(lot,'pointerup',e=>{
    if(!drag||drag.pointer!==e.pointerId)return
    const {i,to,moved}=drag
    drag=null
    if(!moved)return
    buttons[i].classList.remove('pk-held')
    suppressClick=true
    if(to===p[i]){
      placeCar(i)
      select(i)
    }else move(i,to)
  })
  for(const event of ['pointercancel','lostpointercapture'])listen(lot,event,e=>{
    if(e.pointerId===drag?.pointer)cancelDrag()
  })
  listen(window,'blur',cancelDrag)
  listen(lot,'keydown',e=>{
    const i=buttons.indexOf(e.target)
    if(i<0||drag||done()||e.altKey||e.ctrlKey||e.metaKey)return
    const offset=(cars[i].vertical?{ArrowUp:-1,ArrowDown:1}:{ArrowLeft:-1,ArrowRight:1})[e.key]
    if(!offset)return
    e.preventDefault()
    if(options(i).includes(p[i]+offset))move(i,p[i]+offset,true)
    else select(i)
  })
  listen(root,'click',e=>{
    const button=e.target.closest('button')
    if(!button||drag||finished)return
    const keyboard=e.detail===0
    if(!keyboard&&suppressClick&&lot.contains(button))return
    const {pk,car,to}=button.dataset
    if(car&&!done()){
      select(buttons.indexOf(button))
      if(keyboard)arrows.firstElementChild?.focus({preventScroll:true})
    }else if(pk==='move'&&selected!==-1)move(selected,Number(to),keyboard)
    else if(pk==='hint'&&!done()){
      const [i,next]=routeToExit(cars,p)[0]
      select(i,next)
      if(keyboard)arrows.querySelector('[data-tip]').focus({preventScroll:true})
    }else if(pk==='undo'&&history.length){
      p=history.pop()
      refresh()
      if(keyboard)buttons[0].focus({preventScroll:true})
    }else if(pk==='reset'){
      start()
      if(keyboard)buttons[0].focus({preventScroll:true})
    }else if(pk==='next'&&done()){
      firstScore=stars()
      round++
      start()
      if(keyboard)buttons[0].focus({preventScroll:true})
    }else if(pk==='finish'&&done()){
      finished=true
      controller.abort()
      finish(total())
    }
  })
  start()
  return ()=>{cancelDrag();controller.abort()}
}
