// Each cell contains a research subject. Keep the game rules independent of
// the DOM so a hint, a touch swipe and a keyboard move all see the same board.
const n=6, size=n*n
const row=i=>Math.floor(i/n)
const adjacent=(a,b)=>a>=0&&b>=0&&a<size&&b<size&&
  Math.abs(row(a)-row(b))+Math.abs(a%n-b%n)===1
const lines=Array.from({length:2*n},(_,k)=>
  Array.from({length:n},(_,i)=>k<n?k*n+i:k-n+i*n))

export function paperMatches(board){
  const hits=new Set(), extras=new Set()
  let longest=0
  for(const line of lines){
    for(let i=0,end;i<n;i=end){
      end=i+1
      const type=board[line[i]]
      while(end<n&&board[line[end]]===type)end++
      if(end-i<3)continue
      longest=Math.max(longest,end-i)
      for(let j=i;j<end;j++)hits.add(line[j])
      // A review of four papers clears the shelf. Five or more commissions
      // an entire special issue on this subject, anywhere on the board.
      if(end-i===4)for(const id of line)extras.add(id)
      if(end-i>=5)board.forEach((v,id)=>{if(v===type)extras.add(id)})
    }
  }
  return {clear:new Set([...hits,...extras]),longest}
}

function swapped(board,a,b){
  const next=board.slice()
  next[a]=board[b]
  next[b]=board[a]
  return next
}

export function paperMoves(board){
  const moves=[]
  for(let a=0;a<size;a++){
    for(const b of [a+1,a+n]){
      if(!adjacent(a,b)||board[a]===board[b])continue
      const {clear}=paperMatches(swapped(board,a,b))
      if(clear.has(a)||clear.has(b))moves.push({a,b,count:clear.size})
    }
  }
  return moves.sort((a,b)=>b.count-a.count)
}

// Deal a settled board. The fallback handles both unlucky deals and custom
// random number generators that always return the same value.
export function paperBoard(kinds=5,rng=Math.random){
  for(let attempt=0;attempt<6;attempt++){
    const board=[]
    for(let i=0;i<size;i++){
      let v=Math.floor(rng()*kinds)
      while((i%n>=2&&v===board[i-1]&&v===board[i-2])||
            (i>=2*n&&v===board[i-n]&&v===board[i-2*n]))v=(v+1)%kinds
      board.push(v)
    }
    if(paperMoves(board).length>=3)return board
  }
  const fallback=Array.from({length:size},(_,i)=>(i%n+row(i))%kinds)
  fallback[2]=fallback[n+1]=0
  return fallback
}

function fall(board,clear,kinds,rng){
  const after=[],drop=[]
  for(let x=0;x<n;x++){
    let holes=0
    for(let y=n-1;y>=0;y--){
      const i=y*n+x
      if(clear.has(i))holes++
      else{
        const dest=i+holes*n
        after[dest]=board[i]
        drop[dest]=holes
      }
    }
    for(let y=0;y<holes;y++){
      after[y*n+x]=Math.floor(rng()*kinds)
      drop[y*n+x]=holes
    }
  }
  return {after,drop}
}

// Compute the entire cascade in advance. The player can leave during any
// animation without partially applying a score to their career.
export function turnPapers(board,a,b,kinds=5,rng=Math.random){
  if(!adjacent(a,b)||board[a]===board[b])return null
  let next=swapped(board,a,b), points=0
  const waves=[]
  for(let i=0;i<8;i++){
    const {clear,longest}=paperMatches(next)
    if(!clear.size)break
    const {after,drop}=fall(next,clear,kinds,rng)
    points+=clear.size
    waves.push({before:next,clear,longest,after,drop})
    next=after
  }
  if(!waves.length)return null
  const shuffle=paperMatches(next).clear.size>0||!paperMoves(next).length
  return {waves,points,shuffle,board:shuffle?paperBoard(kinds,rng):next}
}

export const paperRules={
  read:{goal:24,kinds:5,par:5,place:'Library',title:'Paper shuffle',
    ranks:['The messy pile','The tidy pile','A real reading list','Professor Paws approves']},
  publish:{goal:45,kinds:6,par:9,place:'Journal',title:'Publish or purr',
    ranks:['The Crumb Report','The Daily Biscuit','The Journal of Snacks','Nobel Prize in Nibbles']}
}
export function paperStars(moves,par){
  return moves<=par?3:moves<=Math.ceil(par*1.35)?2:1
}

const svg=(box,inside)=>`<svg viewBox="${box}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inside}</svg>`

// Each paper combines a silhouette, an illustration and its own ink colour.
// They remain distinguishable in grayscale.
export const subjects=[
  ['Space','#b6ddf7','#609bc3','#254f80',`
    <g transform="rotate(-25)">
      <circle r="12" fill="#498fdd"/>
      <path d="M-9-8h18M-10-4H3" stroke="#92d7ff" stroke-width="2.6"/>
      <path d="M-12-4C-27-4-24 4 0 4S26-4 12-4" stroke-width="5.3"/>
      <path d="M-12-4C-27-4-24 4 0 4S26-4 12-4" stroke="#fff1bc" stroke-width="2.3"/>
    </g>`],
  ['Chemistry','#a4e0c3','#60af8e','#21594e',`
    <path d="M-5-14V-5L-14 8Q-17 14-10 14H10Q17 14 14 8L5-5V-14Z" fill="#fffdf3"/>
    <path d="M-8 1Q-5-1 0 1T8 1L12 8Q14 12 10 12H-10Q-14 12-12 8Z" stroke="none" fill="#19977c"/>
    <path d="M-7-14H7" stroke-width="3.3"/>
    <circle cx="-4" cy="5" r="2" fill="#bff4d4" stroke="none"/>
    <circle cx="4" cy="8" r="1.5" fill="#ecffdb" stroke="none"/>`],
  ['Biology','#ffb8a2','#da8169','#703833',`
    <g transform="rotate(22)">
      <path d="M-4-10L-9-15M4-10L9-15M-16-3L16-3M-16 7L16 7"/>
      <ellipse cy="-7" rx="8" ry="7" fill="#5b3534"/>
      <ellipse cy="3" rx="12.5" ry="12" fill="#e84f3e"/>
      <path d="M0-8V15"/>
      <path d="M-5-3h.1M7 0h.1M-7 5h.1M5 8h.1" stroke-width="4.3"/>
      <path d="M-9-1l1-2" stroke="#ffd8b5"/>
    </g>`],
  ['Ideas','#ffe29a','#d7a348','#764416',`
    <path d="M-5 8C-5 3-11 3-11-5Q-10-15 0-15T11-5C11 2 5 4 5 8Z" fill="#ffbf27"/>
    <path d="M-6-5Q-6-9-2-10" stroke="#fffde1" stroke-width="3.5"/>
    <path d="M-5 9h10v4h-10zM-2 16h4" fill="#fff4e0"/>
    <path d="M0 7V2L-3-1M0 2L3-1"/>`],
  ['History','#d8c6ed','#ac86ce','#583472',`
    <path d="M-6-13H6V-8L13-1Q18 7 6 14H-6Q-18 7-13-1L-6-8Z" fill="#9a66c7"/>
    <path d="M-6-8Q-19-13-15-6L-12-2M6-8Q19-13 15-6L12-2M-8-13H8M-8 14H8"/>
    <path d="M-13 1L-7 6L0 1L7 6L13 1" stroke="#ffe8b5" stroke-width="2.5"/>
    <path d="M-5-6l-3 3" stroke="#f4dfff"/>`],
  ['Maths','#fbcae1','#d18eaf','#743458',`
    <path d="M-14 13v-10h7v10M-4 13v-18h7v18M6 13v-27h7v27" fill="#c44786"/>
    <path d="M-16 13h32M-14-5L-5-14M-12-14h7v7"/>
    <path d="M9-9v12" stroke="#ffd0f0"/>`]
].map(([label,paper,shadow,ink,art])=>({label,art:svg('0 0 58 58',`
  <path d="M7 8Q7 4 12 4H39L51 16V51Q51 56 46 56H12Q7 56 7 51Z" fill="${shadow}"/>
  <path d="M7 7Q7 2 12 2H39L51 14V47Q51 52 46 52H12Q7 52 7 47Z" fill="${paper}"/>
  <path d="M39 2V11Q39 14 42 14H51" fill="#fffdf1" stroke="${shadow}" stroke-width="1.5"/>
  <path d="M13 8h6M13 46H34M39 46H44" stroke="${shadow}" stroke-width="2.6"/>
  <g transform="translate(29 26)" stroke="${ink}" stroke-width="2.4">${art}</g>`)}))

export function mascot(tier){
  const covers=['#7bbfac','#68add4','#ba8fc5','#e7ac3c']
  return svg('0 0 72 66',`<g stroke="#3b4145" stroke-width="2.3">
    <g transform="translate(0 ${4-tier*2})">
      <path d="M14 31L14 12Q14 9 18 11L27 17Q35 15 43 17L53 11Q57 9 57 13L56 30Q64 49 35 49Q8 49 14 31Z" fill="#ef9355"/>
      <path d="M30 18L31 23M37 18L37 21M43 18L42 23" stroke="#ae5833"/>
      <path d="M19 18l4 2-4 3ZM52 18l-4 2 4 3Z" fill="#873c30" stroke="none"/>
      <ellipse cx="35" cy="39" rx="12" ry="7" fill="#fff1cb" stroke="none"/>
      <path d="M14 36L5 34M14 40L6 42M56 36L65 34M56 40L64 42M33 36H37L35 38Z"/>
      <path d="M30 39Q32 43 35 39Q38 43 40 39"/>
      ${tier>=1?'<g fill="#fff8d8"><circle cx="25" cy="31" r="7"/><circle cx="46" cy="31" r="7"/><path d="M32 30Q35 28 39 30"/></g>':''}
      ${tier>=3?'<path d="M22 32q3-4 6 0M43 32q3-4 6 0"/>':'<path d="M26 30v2M45 30v2" stroke-width="3"/>'}
      ${tier>=2?'<path d="M20 12v8M28 10v5q7-2 14 0v-5M17 8L35 2L53 8L35 14Z" fill="#236976"/><path d="M19 17v4" stroke="#f8cb4f" stroke-width="4"/>':''}
    </g>
    ${Array.from({length:tier+1},(_,i)=>`<g transform="translate(${(i%2)*4},${-i*4})"><path d="M9 55H56Q65 59 56 63H9Z" fill="${covers[i]}"/><path d="M10 59H52" stroke="#fff6d8" stroke-width="3"/></g>`).join('')}
  </g>`)
}

const star=svg('0 0 24 24','<path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" stroke-width="1.7" fill="#ffc758" stroke="#724b25"/>')
const light=svg('0 0 24 24','<path d="M9 17q0-2-3-5a7 7 0 1 1 12 0q-3 3-3 5ZM10 21h4" stroke-width="2" stroke="currentColor"/><path d="M12 17v-6" stroke-width="2" stroke="currentColor"/>')

export function papers(type,{panel,sound,finish,back}){
  const rules=paperRules[type]
  const {goal,kinds,par}=rules
  panel(rules.place+' · Match 3',rules.title,`<div class="pm-wrap">
    <div class="pm-score">
      <div class="pm-cat"></div>
      <div class="pm-level"><strong></strong><div class="pm-track"><div></div></div></div>
      <b class="pm-count"></b>
    </div>
    <div class="pm-board" role="group" aria-label="Swap neighbouring papers to make lines of three" aria-busy="false">
      ${Array.from({length:size},(_,i)=>`<button type="button" class="pm-tile" data-paper="${i}"></button>`).join('')}
      <span class="pm-arrow" aria-hidden="true">${svg('0 0 36 36','<circle cx="18" cy="18" r="16" stroke="#fff9de" stroke-width="2" fill="#203d43"/><path d="M7 18H29M12 12L7 18L12 24M24 12L29 18L24 24" stroke-width="3" stroke="#fff7c0"/>')}</span>
      <span class="pm-stamp" aria-hidden="true"></span>
    </div>
    <div class="pm-foot">
      <p class="pm-message" role="status"></p>
      <button class="pm-hint" data-paper-hint>${light} Hint</button>
      <button class="primary" data-paper-finish hidden>Continue</button>
      <div class="pm-rating"><span></span><small></small></div>
    </div></div>`,back)
  const root=document.querySelector('#popup .pm-wrap')
  root.closest('.card').classList.add('pm-card')
  const el=q=>root.querySelector(q)
  const grid=el('.pm-board'),tiles=Array.from(grid.querySelectorAll('.pm-tile'))
  const hint=el('[data-paper-hint]'),next=el('[data-paper-finish]'),msg=el('.pm-message')
  const arrow=el('.pm-arrow'),badge=el('.pm-stamp')
  const controls=new AbortController()
  const listen=(target,event,handler)=>target.addEventListener(event,handler,{signal:controls.signal})
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let board=paperBoard(kinds),moves=0,score=0,selected=-1,tips=[],cursor=0
  let busy=false,won=false,drag,timer,tier=-1
  const stars=()=>paperStars(moves,par)
  function later(fn,ms){
    timer=setTimeout(()=>{if(!controls.signal.aborted&&root.isConnected)fn()},reduced?0:ms)
  }
  function status(){
    const rank=Math.min(3,Math.floor(score*3/goal))
    if(tier!==rank){
      tier=rank
      el('.pm-cat').innerHTML=mascot(rank)
      el('.pm-level strong').textContent=rules.ranks[rank]
    }
    el('.pm-count').textContent=Math.min(score,goal)+' / '+goal
    el('.pm-track div').style.width=Math.min(100,score/goal*100)+'%'
    const rating=el('.pm-rating')
    rating.querySelector('span').innerHTML=star.repeat(stars())
    rating.querySelector('small').textContent=won
      ? moves+(moves===1?' swap':' swaps')
      : stars()===3?'3 stars by move '+par:moves+' swaps · Keep going!'
    if(!won&&stars()===3&&moves)rating.querySelector('small').textContent='Move '+moves+' of '+par+' for 3 stars'
  }
  function mark(){
    tiles.forEach((b,i)=>{
      b.classList.toggle('pm-tip',tips.includes(i))
      b.classList.toggle('pm-pick',i===selected)
      b.setAttribute('aria-pressed',String(i===selected))
      b.tabIndex=i===cursor?0:-1
    })
    arrow.hidden=!tips.length
    if(tips.length){
      const [a,b]=tips
      arrow.style.left=(a%n+b%n+1)*50/n+'%'
      arrow.style.top=(row(a)+row(b)+1)*50/n+'%'
      arrow.style.transform='translate(-50%,-50%) rotate('+(row(a)===row(b)?0:90)+'deg)'
    }
  }
  function paint(values){
    tiles.forEach((b,i)=>{
      const v=values[i]
      if(b.dataset.kind===String(v))return
      b.dataset.kind=v
      b.innerHTML=subjects[v].art
      b.setAttribute('aria-label',subjects[v].label+', row '+(row(i)+1)+', column '+(i%n+1))
    })
  }
  function suggest(){
    if(busy||won)return
    const {a,b}=paperMoves(board)[0]
    tips=[a,b];cursor=a;selected=-1;mark()
    msg.textContent='Swap the two lit papers to line up 3.'
  }
  function rest(text){
    busy=false
    hint.disabled=false
    badge.hidden=true
    grid.setAttribute('aria-busy','false')
    msg.textContent=text
    if(!moves)suggest()
  }
  function settle(result,keyboard){
    board=result.board
    if(result.shuffle)paint(board)
    won=score>=goal
    const chain=result.waves.length
    const label=result.waves.some(w=>w.longest>=5)?'Special issue!':
      result.waves.some(w=>w.longest===4)?'Shelf cleared!':
      chain>1?'Chain ×'+chain+'!':''
    rest(result.shuffle?'Juno shuffled the papers. Try this pile.':
      label?label+' +'+result.points+' papers.':
      moves%2?'Match 4 to clear a whole line.':'Match 5 to collect all of that subject.')
    if(!won)return
    status()
    grid.inert=true
    hint.hidden=true
    next.hidden=false
    msg.textContent=type==='read'?'Juno read every paper. Then slept on them.':'Your journal is a hit. Even the dean reads it!'
    if(keyboard)next.focus({preventScroll:true})
  }
  function wave(result,index,keyboard){
    const {clear,longest,after,drop}=result.waves[index]
    for(const i of clear)tiles[i].classList.add('pm-pop')
    const shout=longest>=5?'Special issue!':longest===4?'Shelf sweep!':
      index?'Chain ×'+(index+1):clear.size>=6?'Double review!':''
    if(shout){
      badge.textContent=shout
      badge.hidden=false
    }
    score+=clear.size
    status()
    sound.play(shout?'combo':'coin')
    later(()=>{
      paint(after)
      tiles.forEach((b,i)=>{
        b.classList.remove('pm-pop')
        if(drop[i]&&!reduced)b.animate([
          {transform:`translateY(-${drop[i]*100}%)`},
          {transform:'translateY(3%)',offset:.84},
          {transform:'translateY(0)'}
        ],{duration:225,easing:'ease-in'})
      })
      later(()=>{
        badge.hidden=true
        if(index+1<result.waves.length)wave(result,index+1,keyboard)
        else settle(result,keyboard)
      },238)
    },156)
  }
  function exchange(a,b,keyboard=false){
    if(won||busy||!adjacent(a,b))return
    const result=turnPapers(board,a,b,kinds)
    busy=true;selected=-1;tips=[];cursor=b
    hint.disabled=true;grid.setAttribute('aria-busy','true');mark()
    if(keyboard)tiles[b].focus({preventScroll:true})
    if(!reduced)for(const [from,to] of [[a,b],[b,a]]){
      const moved=`translate(${(to%n-from%n)*100}%,${(row(to)-row(from))*100}%)`
      tiles[from].animate({transform:result?['none',moved]:['none',moved,'none']},
        {duration:result?135:265,easing:'ease-in-out',fill:'forwards'})
    }
    later(()=>{
      for(const i of [a,b])tiles[i].getAnimations().forEach(animation=>animation.cancel())
      if(!result)return rest('Try another pair. Line up 3 alike.')
      moves++
      paint(result.waves[0].before)
      wave(result,0,keyboard)
    },result?135:265)
  }
  function tap(i,keyboard=false){
    if(busy||won)return
    if(adjacent(selected,i))return exchange(selected,i,keyboard)
    cursor=i
    selected=i===selected?-1:i
    if(!tips.includes(i))tips=[]
    msg.textContent=selected<0?'Swap neighbours to match 3.':'Tap a neighbour to swap.'
    mark()
  }

  // A browser may suppress the first synthetic click after a drag.
  listen(hint,'pointerup',e=>{if(e.pointerType==='touch')suggest()})
  listen(hint,'click',suggest)
  function complete(){
    if(!won||controls.signal.aborted)return
    dispose()
    finish(stars())
  }
  listen(next,'pointerup',e=>{if(e.pointerType==='touch')complete()})
  listen(next,'click',complete)
  listen(grid,'pointerdown',e=>{
    const button=e.target.closest('[data-paper]')
    if(!button||drag||busy||won||e.button!==0||!e.isPrimary)return
    drag={id:e.pointerId,from:Number(button.dataset.paper),x:e.clientX,y:e.clientY}
    button.setPointerCapture(e.pointerId)
  })
  function endDrag(e){
    if(!drag||e.pointerId!==drag.id)return
    const {from}=drag
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    const distance=Math.max(Math.abs(dx),Math.abs(dy))
    const horiz=Math.abs(dx)>Math.abs(dy)
    const to=from+(horiz?Math.sign(dx):Math.sign(dy)*n)
    if(e.type==='pointermove'){
      if(!reduced&&distance>7&&adjacent(from,to)){
        const shift=Math.sign(horiz?dx:dy)*Math.min(48,distance/tiles[from].offsetWidth*100)
        tiles[from].style.transform=`translate${horiz?'X':'Y'}(${shift}%)`
      }
      return
    }
    drag=null
    tiles[from].style.transform=''
    if(e.type!=='pointerup')return
    if(distance<Math.max(11,tiles[from].offsetWidth*.23))tap(from)
    else exchange(from,to)
  }
  for(const name of ['pointermove','pointerup','pointercancel','lostpointercapture'])listen(grid,name,endDrag)
  listen(grid,'click',e=>{
    const b=e.target.closest('[data-paper]')
    if(b&&e.detail===0)tap(Number(b.dataset.paper),true)
  })
  listen(grid,'keydown',e=>{
    const delta={ArrowDown:n,ArrowUp:-n,ArrowLeft:-1,ArrowRight:1}[e.key]
    if(e.key===' ')e.stopPropagation()
    if(!delta)return
    e.preventDefault()
    const from=Number(e.target.dataset.paper),to=from+delta
    if(!adjacent(from,to)||busy||won)return
    if(e.shiftKey)return exchange(from,to,true)
    cursor=to;mark()
    tiles[to].focus({preventScroll:true})
  })
  function dispose(){
    clearTimeout(timer)
    controls.abort()
    grid.getAnimations({subtree:true}).forEach(animation=>animation.cancel())
  }
  paint(board)
  status()
  rest('')
  return dispose
}
