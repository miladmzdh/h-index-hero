// Untimed puzzles. Each hint makes one real move. Experiments
// and mistakes are free, so young players can try things without losing.
const sum = list => list.reduce((n,x)=>n+x,0)
const swap = (list,a,b) => { [list[a],list[b]] = [list[b],list[a]] }
function shelf(data) {
  const values = data ? [5,3,1,2,4] : [3,5,2,4,1]
  let selected = -1
  return {
    title: data ? 'Build a chart' : 'Sort the shelf',
    place: 'Library',
    tip: 'Tap two to swap. Shortest to tallest.',
    success: data ? 'The pattern is clear!' : 'Reading list ready!',
    get solved(){ return values.every((v,i)=>v===i+1) },
    move(index,from=selected) {
      if(from!==-1)swap(values,index,from)
      selected = from===-1 ? index : -1
    },
    assist(){
      const i = values.findIndex((v,i)=>v!==i+1)
      if(i!==-1)this.move(i,values.indexOf(i+1))
    },
    draw(){ return drawShelf(values,selected,data) },
    state(){ return {values:[...values],selected} }
  }
}

function balance() {
  const samples = [6,9]
  const weights = [1,2,3,4,5]
  let round=0, selected=[]
  return {
    title: 'Balance the scale',
    place: 'Research lab',
    tip: 'Pick two weights to match the flask.',
    success: 'Both measurements checked!',
    get level(){ return selected.length===2 && sum(selected)===samples[round] },
    get solved(){ return this.level && round===samples.length-1 },
    get next(){ return this.level ? 'Next sample' : '' },
    get note(){ return this.level ? 'Balanced!' : selected.length<2 ? this.tip : 'Try a swap. Tap a weight to lift it.' },
    move(index){
      if(this.level){
        if(index==='next'){
          round++
          selected=[]
        }
        return
      }
      const weight=weights[index]
      if(selected.includes(weight))selected=selected.filter(w=>w!==weight)
      else selected = [...selected.slice(-1),weight]
    },
    assist(){
      const pairs = weights.map(a=>[a,samples[round]-a]).filter(([a,b])=>a<b&&weights.includes(b))
      const [a,b]=pairs.find(pair=>pair.some(w=>selected.includes(w)))||pairs[0]
      selected=selected.includes(a)||selected.includes(b)?[a,b]:[a]
    },
    draw(){ return drawScale(weights,samples[round],selected,round,this.level) },
    state(){ return {selected:[...selected],round} }
  }
}

// Each piece uses offsets from its top left corner, in a four-column grid.
// Planned layout: AABB / ACBB / ACCC. Pieces do not rotate.
const pieces = [
  {name:'Field trip', cells:[0,1,4,8], home:0, icon:'M3 9h12v8H3z M6 9V6h6v3 M7 10v6 M11 10v6'},
  {name:'Books', cells:[0,1,4,5], home:2, icon:'M9 6Q6 4 2 5v10q4-1 7 1 3-2 7-1V5q-4-1-7 1v10'},
  {name:'Lab kit', cells:[0,4,5,6], home:5, icon:'M6 3h6 M7 3v5l-4 7q-1 2 1 2h10q2 0 1-2l-4-7V3 M5 12h8'}
]
export function fits(id,at,grid) {
  return pieces[id].cells.every(offset=>
    at>=0&&at+offset<12 && at%4+offset%4<4 && grid[at+offset]===-1)
}
function budget() {
  const grid=Array(12).fill(-1)
  let selected=0, blocked=false
  function remove(id){
    for(let i=0;i<grid.length;i++)if(grid[i]===id)grid[i]=-1
  }
  function place(id,at){
    for(const k of pieces[id].cells)grid[at+k]=id
    selected=pieces.findIndex((_,i)=>!grid.includes(i))
    blocked=false
  }
  function landing(id,index){
    // Accept a tap on any part of the footprint, with its top-left cell
    // preferred. A piece can never wrap across the right edge.
    return pieces[id].cells.map(k=>index-k).find(at=>fits(id,at,grid))
  }
  return {
    title:'Pack the budget',
    place:'Grant desk',
    tip:'Fit all three pieces. Tap a shape, then a space.',
    success:'Every cost fits the budget!',
    get solved(){ return selected===-1 },
    get note(){ return blocked ? 'No space? Tap a placed piece to lift it.' : this.tip },
    move(index,from){
      blocked=false
      if(index<3){ selected=index; remove(selected); return }
      const cell=index-3
      if(from!==undefined){
        // A drop outside a legal footprint leaves earlier work untouched.
        if(grid.includes(from))return
        const at=landing(from,cell)
        if(at===undefined){blocked=true;return}
        place(from,at)
        return
      }
      if(grid[cell]!==-1){selected=grid[cell];remove(selected);return}
      const at = landing(selected,cell)
      if(at===undefined){blocked=true;return}
      place(selected,at)
    },
    preview(index,from=selected){
      if(index<3||from>=3||from<0)return []
      const at=landing(from,index-3)
      return at===undefined?[]:pieces[from].cells.map(k=>at+k+3)
    },
    assist(){
      const id=pieces.findIndex(({home,cells},i)=>cells.some(k=>grid[home+k]!==i))
      if(id<0)return
      const {home,cells}=pieces[id]
      remove(id)
      for(const k of cells)if(grid[home+k]!==-1)remove(grid[home+k])
      place(id,home)
    },
    draw(){ return drawBudget(grid,selected) },
    state(){ return {grid:[...grid],selected} }
  }
}

// Directions run clockwise from north. Every tile is either a straight
// or a quarter turn. Follow only reciprocal edges from the speaker's side.
const directions=['north','east','south','west']
const delta=[-3,1,3,-1]
const edge=(tile,d)=> (tile & (1<<d))!==0
const turn=tile=>((tile<<1)&15)|(tile>>3)
export function trace(tiles){
  const linked=[]
  let index=0,enter=3
  while(index>=0&&index<9&&!linked.includes(index)&&edge(tiles[index],enter)){
    linked.push(index)
    const out=delta.findIndex((_,d)=>d!==enter&&edge(tiles[index],d))
    if(out===-1)break
    if(index===8&&out===1)return {linked,solved:true}
    if((out===1&&index%3===2)||(out===3&&index%3===0))break
    index+=delta[out]
    enter=(out+2)%4
  }
  return {linked,solved:false}
}
function connect(lesson){
  const goal=lesson ? [12,6,12,5,5,5,3,9,3] : [10,10,12,6,10,9,3,10,10]
  const twists=lesson ? [1,2,0,0,1,1,3,0,2] : [0,1,3,2,0,0,3,1,0]
  const tiles=goal.map((tile,i)=>{
    for(let j=0;j<twists[i];j++)tile=turn(tile)
    return tile
  })
  return {
    title:lesson?'Reach the class':'Reach the crowd',
    place:'Meeting house',
    tip:'Turn the tiles to connect the two people.',
    success:lesson?'The class gets it!':'Your idea got through!',
    get solved(){return trace(tiles).solved},
    move(index){ tiles[index]=turn(tiles[index]) },
    assist(){
      const i=goal.findIndex((tile,i)=>tile!==tiles[i])
      if(i!==-1)tiles[i]=goal[i]
    },
    draw(){ return drawPath(tiles,lesson) },
    state(){ return {tiles:[...tiles]} }
  }
}

export function puzzle(type,step){
  if(type==='sort')return shelf(step==='data')
  if(type==='lab')return balance()
  if(type==='grant')return budget()
  if(type==='crowd')return connect(step==='mentor')
  throw new Error('Unsupported workshop')
}

const svg=(w,h,body,cls='')=>`<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`
const path=(d,stroke='#214758',width=2)=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-linejoin="round" stroke-linecap="round" stroke-width="${width}"/>`
const swatches=['#388777','#be7557','#637fa7','#997191','#b58739']
function piece(index,label,body,cls='',pressed=null){
  return `<button type="button" class="${cls}" data-move="${index}" aria-label="${label}"${pressed===null?'':' aria-pressed="'+pressed+'"'}>${body}</button>`
}
const tick=svg(20,20,path('M4 10l4 4 8-9','#fff',3))
const stamp=svg(20,20,'<path d="M10 1l2.9 5.8 6.4 1-4.6 4.5 1.1 6.3L10 15.7l-5.8 2 1-5.4L.8 7.8l6.3-1z" fill="#e0a646" stroke="#925e23" stroke-width="1.2"/>')
const assistIcon=svg(24,24,path('M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4M10 9l2 2 2-2M12 11v6'))


function drawShelf(values,selected,data){
  const volumes=values.map((n,i)=>{
    const y=95-16*n
    const spine=`<rect x="3" y="${y}" width="42" height="${146-y}" rx="5" fill="${swatches[n-1]}"/>
      <path d="M9 ${y+1}v${144-y}" stroke="#fff4d8" opacity=".22" stroke-width="4"/>
      <path d="M41 ${y+3}v${140-y}" stroke="#23171a" opacity=".1" stroke-width="4"/>
      ${data ? Array.from({length:n},(_,k)=>`<path d="M13 ${y+10+15*k}h22" stroke="#fff3cd" stroke-width="5"/>`).join(''):
        `<path d="M4 ${y+8}h40 M4 ${y+12}h40 M4 138h40" stroke="#ffe0a2" stroke-width="2"/>
         <path d="M24 ${y+17}l3 5 5 2-5 3-3 5-3-5-5-3 5-2z" fill="#ffdf95"/>`}
      <rect x="10" y="${data?111:113}" width="28" height="22" rx="3" fill="#fff5da"/>
      <text x="24" y="130" fill="#283f46" text-anchor="middle" font-weight="900" font-size="17">${n}</text>`
    return piece(i,(data?'Bar ':'Book ')+n+', position '+(i+1),svg(48,148,spine),'wk-book',selected===i)
  }).join('')
  return `<div class="wk-shelf${data?' graph':''}">
    ${svg(254,44,'<path d="M13 34V27h13v7 M34 34V22h13v12 M55 34V17h13v17 M76 34V12h13v22 M97 34V7h13v27" fill="#43776c"/>'+path('M125 23h106m-11-9 12 9-12 9','#43776c',4),'wk-sample')}
    <div class="wk-books">${volumes}</div>
    <div class="wk-slots">${values.map((v,i)=>`<span class="${v===i+1?'good':''}">${v===i+1?tick:i+1}</span>`).join('')}</div>
  </div>`
}
function weight(n,x,y,scale=1){
  return `<g transform="translate(${x} ${y}) scale(${scale})"><circle r="7" cy="-31" fill="none" stroke="#916039" stroke-width="4.5"/>
    <path d="M-9-29H9Q12-29 13-26L18-5Q19 0 15 0H-15Q-19 0-18-5L-13-26Q-12-29-9-29Z" fill="#edb65f" stroke="#925833" stroke-width="2"/>
    ${path('M-10-24L-14-6','#ffe5a7',3)}
    <text fill="#523b32" text-anchor="middle" y="-7" font-size="20" font-weight="900">${n}</text>
  </g>`
}
function drawScale(weights,target,selected,round,level){
  const tilt=Math.max(-20,Math.min(20,(target-sum(selected))*6))
  const flask=`<path d="M-10-57H10V-36L27-9Q30 0 20 0H-20Q-30 0-27-9L-10-36Z" fill="#fffefd" stroke="#36717b" stroke-width="3"/>
    <path d="M-12-31Q-6-28 0-31T12-31L24-9Q26-4 20-4H-20Q-26-4-24-9Z" fill="#7ccabf"/>
    <text fill="#203b42" font-size="23" font-weight="900" text-anchor="middle" y="-9">${target}</text>
    ${path('M-12-56h24','#36717b',5)}${path('M-12-20l-5 9','#f4fdf8',3)}
    <g fill="#89c3b4"><circle r="3" cx="4" cy="-65"/><circle r="4" cx="-5" cy="-74"/></g>`
  const pan=(x,y,item)=>`<g transform="translate(${x} ${y})">
    ${path('M-47 82L0 0 47 82','#8e6d49',2)}
    <circle r="5" fill="#efb765" stroke="#795039" stroke-width="2"/>
    <g transform="translate(0 82)">${item}
      <path d="M-48 0H48Q44 13 0 13T-48 0Z" fill="#d89e4a" stroke="#76472d" stroke-width="2"/>
      ${path('M-38 4h65','#f8d896',3)}
    </g></g>`
  const apparatus=`<ellipse cx="145" cy="158" rx="99" ry="8" fill="#3c635f" opacity=".14"/>
    <path d="M95 158Q96 146 117 146H128L139 32H151L162 146H173Q194 146 195 158Z" fill="#3d777a" stroke="#234655" stroke-width="3"/>
    ${path('M145 47v90M116 152h58','#8cc3bb',3)}
    ${path(`M61 ${37+tilt}L229 ${37-tilt}`,'#275361',8)}
    <circle cx="145" cy="37" r="12" stroke="#284654" stroke-width="3" fill="#efb765"/>
    <circle cx="145" cy="37" r="4" fill="#a16b36"/>
    ${pan(61,37+tilt,flask)}
    ${pan(229,37-tilt,selected.map((w,i)=>weight(w,selected.length===1?0:i===0?-20:20,-1,.88)).join(''))}
    <rect x="104" y="76" width="82" height="37" rx="12" fill="${level?'#247567':'#fff7dd'}" stroke="#315859" stroke-width="2"/>
    <text x="145" y="102" font-size="23" font-weight="900" text-anchor="middle" fill="${level?'white':'#294854'}">${target} ${target===sum(selected)?'=':tilt>0?'&gt;':'&lt;'} ${sum(selected)}</text>`
  const buttons=weights.map((w,i)=>piece(i,'Weight '+w,svg(46,47,weight(w,23,44)),'wk-weight',selected.includes(w))).join('')
  return `<div class="wk-scale">
    <div class="wk-round" role="img" aria-label="Sample ${round+1} of 2, flask ${target}, weights ${sum(selected)}"><i class="on"></i><i class="${round||level?'on':''}"></i></div>
    ${svg(290,170,apparatus,'wk-apparatus')}
    <div class="wk-weights">${buttons}</div>
  </div>`
}

function drawBudget(grid,selected) {
  function block(id) {
    return `<b class="wk-piece wk-piece-${id}">${svg(18,20,path(pieces[id].icon,'white',1.8))}</b>`
  }
  const slots=grid.map((id,i)=>piece(i+3,
    'Row '+(Math.floor(i/4)+1)+', column '+(i%4+1)+(id===-1?', empty':', lift '+pieces[id].name),
    id===-1?'':block(id),'wk-cell')).join('')
  const tray=pieces.map(({cells,name},i)=>{
    const width=Math.max(...cells.map(k=>k%4))+1
    const shape=`<span style="grid-template-columns:repeat(${width},1fr)">${cells.map(k=>
      `<i style="grid-row:${Math.floor(k/4)+1};grid-column:${k%4+1}">${block(i)}</i>`
    ).join('')}</span>`
    const placed=grid.includes(i)
    return piece(i,(placed?'Lift ':'Pick up ')+name,shape,'wk-kit'+(placed?' packed':''),selected===i)
  }).join('')
  return `<div class="wk-budget"><div class="wk-board">${slots}</div><div class="wk-tray">${tray}</div></div>`
}

function portrait(listener,lesson,connected) {
  const skin=listener?'#995c43':'#f1bb89'
  const hair=listener?'#443131':'#6d4031'
  return svg(58,74,`
    <path d="M2 68Q5 51 29 51T56 68L46 72H12Z" fill="${listener?'#657399':'#bc6b4c'}"/>
    <circle cx="29" cy="30" r="25" fill="${hair}"/>
    <circle cx="29" cy="34" r="22" fill="${skin}"/>
    <path d="M7 29Q22 28 31 16Q38 25 51 26L45 13Q19 1 11 15Z" fill="${hair}"/>
    <g fill="#332336"><circle cx="20" cy="34" r="2.4"/><circle cx="38" cy="34" r="2.4"/></g>
    ${listener?'':path('M11 33a9 8 0 1 0 18 0a9 8 0 1 0-18 0M29 33a9 8 0 1 0 18 0a9 8 0 1 0-18 0','#342c30')}
    ${listener&&lesson?'<path d="M2 10L28 1L56 10L28 20Z" fill="#294655"/>':''}
    ${path(listener&&!connected?'M25 47q4-3 8 0':'M24 45q5 6 10 0','#412f3a')}
  `)
}
function drawPath(tiles,lesson){
  const {linked,solved}=trace(tiles)
  const cells=tiles.map((tile,i)=>{
    const joined=linked.includes(i)
    const name=directions.filter((_,d)=>edge(tile,d)).join(' and ')
    const lines={3:'M30 0Q30 30 60 30',6:'M60 30Q30 30 30 60',12:'M30 60Q30 30 0 30',9:'M0 30Q30 30 30 0',5:'M30 0V60',10:'M0 30H60'}
    const curve=path(lines[tile],'currentColor',12)+path(lines[tile],joined?'#a6dac2':'#ede7d7',3)
    return piece(i,'Turn tile '+(i+1)+', '+name+(joined?', connected':''),svg(60,60,curve),'wk-tile'+(joined?' linked':''))
  }).join('')
  return `<div class="wk-link"><div class="wk-source">${portrait(false,lesson,false)}</div>
    <div class="wk-path">${cells}</div>
    <div class="wk-dest ${solved?'linked':''}">${portrait(true,lesson,solved)}</div>
  </div>`
}


// Click or tap works for every puzzle. A book or budget piece may also be
// picked up and dragged. Never start a board gesture on the surrounding card.
export function workshop(type,{panel,sound,finish,back,player}) {
  const game=puzzle(type,player?.step)
  panel(game.place,game.title,`<div class="wk-body">
      <p class="wk-tip" role="status"></p><div class="wk-stage"></div>
      <div class="wk-footer"></div></div>`,back)
  const root=document.querySelector('#popup .wk-body')
  root.closest('.card').classList.add('wk-card')
  const board=root.querySelector('.wk-stage'), tip=root.querySelector('.wk-tip')
  const footer=root.querySelector('.wk-footer')
  const controller=new AbortController()
  const listen=(el,event,f)=>el.addEventListener(event,f,{signal:controller.signal})
  let stars=3, drag=null, ignoreTap=false

  function paint(focus){
    tip.textContent=game.solved ? game.success : game.note||game.tip
    board.innerHTML=game.draw()
    board.inert=!!(game.next||game.solved)
    root.classList.toggle('wk-done',game.solved)
    const award=`<span class="wk-stars" role="img" aria-label="${stars} ${stars===1?'star':'stars'}">${stamp.repeat(stars)}</span>`
    footer.innerHTML=game.solved||game.next
      ? award+`<button class="primary" data-wk="${game.solved?'finish':'next'}">${game.solved?'Continue':game.next} ${tick}</button>`
      : `<button class="wk-hint" data-wk="help" aria-label="Help me${stars>1?', costs one star':''}">${assistIcon} Help me${stars>1?'<span>−1'+stamp+'</span>':''}</button>`+award
    if(focus){
      const target=board.inert?null:root.querySelector(focus)
      ;(target||root.querySelector('button[data-wk]')).focus({preventScroll:true})
    }
  }
  function apply(index,from,keyboard=false){
    if(game.solved||game.next)return
    game.move(index,from)
    if(game.solved||game.next)sound.play('page')
    paint(keyboard?'[data-move="'+index+'"]':'')
    if(type==='crowd'&&!game.solved&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      board.querySelector('[data-move="'+index+'"] svg').animate(
        [{transform:'rotate(-90deg)'},{transform:'rotate(0)'}],{duration:140,easing:'ease-out'})
    }
  }
  listen(root,'click',event=>{
    if(ignoreTap&&event.detail!==0)return
    const button=event.target.closest('button')
    if(!button)return
    const keyboard=event.detail===0
    const {wk,move}=button.dataset
    if(move!==undefined)return apply(Number(move),undefined,keyboard)
    if(wk==='finish'&&game.solved){
      controller.abort()
      finish(stars)
    }else if(wk==='next'&&game.next){
      game.move('next')
      paint(keyboard?'[data-move="0"]':'')
    }else if(wk==='help'&&!game.next&&!game.solved){
      stars=Math.max(1,stars-1)
      game.assist()
      paint(keyboard?'[data-wk="help"]':'')
    }
  })
  listen(root,'keydown',event=>{
    // Keep Space local to a focused button instead of the campus dash.
    if(event.key===' ')event.stopPropagation()
    const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:type==='crowd'?3:type==='grant'?4:1,ArrowUp:type==='crowd'?-3:type==='grant'?-4:-1}[event.key]
    if(!delta||!event.target.matches('[data-move]'))return
    event.preventDefault()
    const count=board.querySelectorAll('[data-move]').length
    const index=(Number(event.target.dataset.move)+delta+count)%count
    board.querySelector('[data-move="'+index+'"]').focus()
  })
  function clear(){
    drag=null
    board.querySelectorAll('.drop,.drag').forEach(el=>el.classList.remove('drop','drag'))
  }
  function over(e){
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-move]')
    return target&&board.contains(target)?Number(target.dataset.move):-1
  }
  listen(root,'pointerdown',e=>{
    ignoreTap=false
    const source=e.target.closest('.wk-book,.wk-kit:not(.packed)')
    if(!source||e.button!==0||!e.isPrimary||board.inert)return
    drag={source,index:Number(source.dataset.move),id:e.pointerId,x:e.clientX,y:e.clientY}
  })
  listen(root,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.live&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
    if(!drag.live){
      drag.live=true
      board.setPointerCapture(e.pointerId)
      drag.source.classList.add('drag')
    }
    const index=over(e)
    const slots=game.preview?game.preview(index,drag.index):[index]
    board.querySelectorAll('[data-move]').forEach(b=>b.classList.toggle('drop',slots.includes(Number(b.dataset.move))))
  })
  listen(root,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const {index,live}=drag
    clear()
    if(!live)return
    ignoreTap=true
    const dest=over(e)
    if(dest>=0&&(type==='sort'||dest>=3))apply(dest,index)
  })
  listen(root,'pointercancel',clear)
  paint()
  return ()=>{clear();controller.abort()}
}
