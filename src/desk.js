// The path is the whole draft. Erasing part of it also erases any milestones
// that were on that section. On a 4×4 grid a complete route search is tiny.
export const drafts = [
  { start: 0, sections: [2, 8, 15], spills: [3, 5, 11] },
  { start: 12, sections: [8, 2, 15], spills: [4, 6, 13] },
  { start: 0, sections: [4, 10, 3], spills: [1, 9, 15] }
]
const column = n => n % 4
const row = n => Math.floor(n / 4)
const x = n => column(n) * 100 + 50
const y = n => row(n) * 100 + 50
const adjacent = (a,b) => Math.abs(row(a)-row(b)) + Math.abs(column(a)-column(b)) === 1
export const sectionsWritten = (page,ink) => page.sections.filter(i=>ink.includes(i)).length

function canWrite(page,ink,to) {
  const part = page.sections.indexOf(to)
  return Number.isInteger(to) && to>=0 && to<16 &&
    adjacent(ink.at(-1),to) && !ink.includes(to) && !page.spills.includes(to) &&
    (part === -1 || part === sectionsWritten(page,ink))
}

// Pointer jumps can skip dots. Fill straight gaps, but don't jump an obstacle,
// turn a corner on the player's behalf or ink the wrong section.
export function stroke(page,ink,to) {
  if(!Number.isInteger(to) || to<0 || to>=16 || to===ink.at(-1))return ink
  if(ink.includes(to))return ink.slice(0,ink.indexOf(to)+1)
  const from = ink.at(-1)
  if(column(from)!==column(to) && row(from)!==row(to))return ink
  const path = ink.slice()
  const step = Math.sign(to-from)*(column(from)===column(to)?4:1)
  for(let n=from+step; ; n+=step){
    if(!canWrite(page,path,n))return ink
    path.push(n)
    if(n===to || n===page.sections[2])return path
  }
}

function solution(page,ink) {
  if(ink.at(-1)===page.sections[2])return ink
  const head = ink.at(-1)
  let shortest = null
  for(const d of [1,4,-1,-4]){
    const n = head+d
    if(!canWrite(page,ink,n))continue
    const result = solution(page,[...ink,n])
    if(result && (!shortest || result.length<shortest.length))shortest=result
  }
  return shortest
}

// Show one more step. Only rewind when the current trail has no way out.
export function helpStroke(page,ink) {
  for(let keep=ink.length;keep>0;keep--){
    const prefix=ink.slice(0,keep),route=solution(page,prefix)
    if(route)return {ink:prefix, next:route[keep]}
  }
}

const svg=(vb,body,attrs='')=>`<svg viewBox="${vb}" ${attrs} fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`
const labels=['Ask a question','Collect evidence','Show your results']
const descriptions=['1, Question','2, Research','3, Results']
const picture=[
  `<path fill="#f3c772" d="M-25 -25h38q11 0 11 11v17q0 11-11 11H2l-15 12 2-12h-14q-10 0-10-11v-17q0-11 10-11Z" transform="translate(6 3)"/>
    <path d="M-7 -8q1-8 9-8c11 0 12 11 4 15Q1 1 1 5" stroke-width="5"/><circle cx="1" cy="12" r="2" fill="#26465c"/>`,
  `<path d="M-24 19l17-17" stroke-width="12"/><path d="M-24 19l17-17" stroke="#cf825b" stroke-width="6"/>
    <circle cx="8" cy="-9" r="18" fill="#a2d4d0"/><path d="M-3 -10q1-9 10-10" stroke="white" stroke-width="4"/><circle cx="12" cy="-4" r="3" fill="#478a91" stroke="none"/>`,
  `<path d="M-24 18V2h12v16z" fill="#ffce73"/><path d="M-6 18v-31H6v31z" fill="#ed9674"/>
    <path d="M12 18v-44h12v44z" fill="#77b6a4"/><path d="M-29 21h58"/>`
]
const spill = `<path d="M-4 -21Q5 -30 11 -18Q13 -15 20 -15C33 -15 28 -3 25 0Q35 15 13 14Q4 29 -6 21C-14 15 -26 26 -26 10Q-35 2 -24 -8C-23 -22 -12 -15 -4 -21Z"/><circle cx="-24" cy="-24" r="4"/><circle cx="24" cy="22" r="3"/><circle cx="32" cy="13" r="2"/><path d="M-14 -7q5-6 13-6" fill="none" stroke="#63788d" stroke-width="4"/>`
function waypoint(i){
  return `<g stroke="#28465b" stroke-width="3.5">
    <rect x="-35" y="-35" width="70" height="70" rx="18" fill="#fffdf3"/>
    ${picture[i]}
    <circle cx="-29" cy="-26" r="16" stroke="#fffdf3" fill="#23465c" stroke-width="2.5"/>
    <text x="-29" y="-17" font-size="24" font-weight="900" text-anchor="middle" fill="#fff" stroke="none">${i+1}</text>
  </g>`
}
const pen = `<g transform="translate(2 -2) rotate(37)" stroke="#283f54" stroke-width="3">
   <path d="M-10 -58Q-10 -62 -5 -62H5Q10 -62 10 -58V-27H-10Z" fill="#ef9969"/>
   <path d="M-10 -46h20v19h-20Z" fill="#354f67"/>
   <path d="M-4 -46v14" stroke="#688ca3" stroke-width="2.5"/>
   <path d="M-4 -58v7" stroke="#ffdaa3" stroke-width="3"/>
   <path d="M-10 -47h20v5h-20zM-8 -27l-2 10L0 0l10-17-2-10Z" fill="#ffd46a"/>
   <path d="M0 -16V-2" /><circle cy="-16" r="3" fill="#243f52" stroke="none"/>
 </g>`
const tick=`<circle r="16" fill="#2b746b" stroke="#fff" stroke-width="3"/><path d="M-7 0l5 5L8 -6" stroke="#fff" stroke-width="4"/>`
const numbered=(n,body)=>`<g transform="translate(${x(n)} ${y(n)})">${body}</g>`
const all=Array.from({length:16},(_,i)=>i)
function paper(page){
  const grid=all.map(n=>numbered(n,`
    <circle r="8" fill="#95a7a5"/>${page.spills.includes(n)?'<g fill="#33485c">'+spill+'</g>':''}
  `)).join('')
  const notebook=svg('0 0 400 400',`
    <path d="M50 50H350M50 150H350M50 250H350M50 350H350M50 50V350M150 50V350M250 50V350M350 50V350" stroke="#c3cfca" stroke-width="3" stroke-dasharray="2 9"/>
    ${grid}<g data-drawing></g>`,'class="draft-art"')
  return `<div class="paper-sheet"><div class="pen-grid">
    ${notebook}
    ${all.map(n=>`<button type="button" class="pen-point" data-cell="${n}" aria-label="Row ${row(n)+1}, column ${column(n)+1}, ${descriptions[page.sections.indexOf(n)]|| (page.spills.includes(n)?'spill':'dot')}"></button>`).join('')}
  </div></div>`
}
function renderTrail(page,ink,hint){
  const head=ink.at(-1),next=sectionsWritten(page,ink)
  const line=ink.map(n=>x(n)+','+y(n)).join(' ')
  const pieces=page.sections.map((n,i)=>numbered(n,
    (i===next?'<rect x="-40" y="-40" width="80" height="80" rx="23" stroke="#3b947c" stroke-width="5"/>':'')+
    waypoint(i)+(i<next?`<g transform="translate(29 24)">${tick}</g>`:''))).join('')
  return `<polyline points="${line}" stroke="#286c71" stroke-width="11"/>
    ${ink.map(n=>numbered(n,'<circle r="9" fill="#286c71"/>')).join('')}
    ${pieces}
    ${next===3?'':numbered(head,
      page.sections.includes(head)?`<g transform="translate(27 -7) scale(.77)">${pen}</g>`:
      `<circle r="17" fill="#f7eed2" stroke="#286c71" stroke-width="4"/>${pen}`)}
    ${hint==null?'':`<path d="M${x(head)} ${y(head)} L${x(hint)} ${y(hint)}" stroke="#cb7734" stroke-width="6" stroke-dasharray="4 11"/>
      ${numbered(hint,'<circle r="43" stroke="#cb7734" stroke-width="5"/>')}`}`
}

// Different subjects keep the same three ideas but take different routes.
const subjects = {
  Biology:1, Psychology:1, Economics:1, History:2, Physics:2, Linguistics:2
}
function manuscript(root,player,sound,complete,signal){
  const page=drafts[subjects[player?.field]]||drafts[0]
  let ink=[page.start], hint, pointer=null, lastCell, done=false
  const helped=new Set()
  const undo=svg('0 0 24 24','<path d="M10 4 3 11l7 7M3 11h11q7 0 7 8" stroke="currentColor" stroke-width="2.4"/>')
  const lamp=svg('0 0 24 24','<path d="M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8zM10 21h4" stroke="currentColor" stroke-width="2.1" fill="#f8d78e"/>')
  root.innerHTML=`${paper(page)}
    <div class="draft-actions">
      <p class="desk-guide">Tap or drag to join <b>1 → 2 → 3</b>.</p>
      <div class="draft-tones" aria-hidden="true">${labels.map((_,i)=>`<i>${i+1}</i>`).join('')}</div>
      <p class="draft-caption" role="status"></p>
      <div class="draft-buttons">
        <button data-undo>${undo} Undo</button>
        <button data-hint>${lamp} Hint</button>
      </div>
    </div>`
  const grid=root.querySelector('.pen-grid')
  const caption=root.querySelector('.draft-caption')
  const erase=root.querySelector('[data-undo]')
  const help=root.querySelector('[data-hint]')
  const inkLayer=root.querySelector('[data-drawing]')
  const activeCell=()=>ink.at(-1)
  function draw(message){
    const progress=sectionsWritten(page,ink)
    inkLayer.innerHTML=renderTrail(page,ink,hint)
    caption.textContent=message||labels[progress]||'Paper ready!'
    erase.disabled=ink.length===1||done
    help.disabled=done
    for(const node of grid.querySelectorAll('button')){
      const n=Number(node.dataset.cell)
      node.tabIndex=n===activeCell()?0:-1
      node.setAttribute('aria-current',String(n===activeCell()))
      node.classList.toggle('reachable',!page.sections.includes(n)&&canWrite(page,ink,n))
    }
    root.querySelectorAll('.draft-tones i').forEach((el,i)=>{
      el.className=i<progress?'written':i===progress?'writing':''
      el.textContent=i<progress?'✓':i+1
    })
  }
  function visit(to){
    if(done || to===activeCell())return
    const next=stroke(page,ink,to)
    const previous=sectionsWritten(page,ink)
    if(next===ink){
      const late=page.sections.indexOf(to)>previous
      draw(page.spills.includes(to)?'Careful, wet ink!':late?'Find '+(previous+1)+' first.':'Try a nearby dot.')
      return
    }
    ink=next;hint=null
    const progress=sectionsWritten(page,ink)
    done=progress===3
    if(progress>previous)sound.play('page')
    const trapped=!done && ![1,4,-1,-4].some(d=>canWrite(page,ink,activeCell()+d))
    draw(trapped?'No way out. Try Undo.':'')
    if(done)complete(Math.max(1,3-helped.size),930)
  }
  function point(e){
    const rect=grid.getBoundingClientRect()
    const c=Math.floor(4*(e.clientX-rect.left)/rect.width)
    const r=Math.floor(4*(e.clientY-rect.top)/rect.height)
    if(r<0||r>=4||c<0||c>=4)return
    const n=r*4+c
    if(n!==lastCell)visit(n)
    lastCell=n
  }
  grid.onpointerdown=e=>{
    if(pointer!==null||done||e.button!==0)return
    pointer=e.pointerId
    grid.setPointerCapture(pointer)
    lastCell=null
    point(e)
  }
  grid.onpointermove=e=>{if(pointer===e.pointerId)point(e)}
  grid.onpointerup=e=>{
    if(pointer===e.pointerId){point(e);pointer=null}
  }
  grid.onlostpointercapture=grid.onpointercancel=e=>{if(pointer===e.pointerId)pointer=null}
  grid.onclick=e=>{
    const cell=e.target.closest('[data-cell]')
    if(cell&&e.detail===0)visit(Number(cell.dataset.cell))
  }
  erase.onclick=()=>{if(ink.length>1)visit(ink.at(-2))}
  help.onclick=()=>{
    if(done)return
    const tip=helpStroke(page,ink)
    helped.add(sectionsWritten(page,tip.ink))
    if(hint===tip.next && ink.length===tip.ink.length){visit(tip.next);return}
    const erased=ink.length-tip.ink.length
    ink=tip.ink;hint=tip.next
    draw(erased?'Let’s try this turn.':'Follow the gold ring.')
  }
  window.addEventListener('keydown',e=>{
    if(done || e.altKey || e.ctrlKey || e.metaKey)return
    const dirs={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}
    const d=dirs[e.key]
    if(d){
      e.preventDefault()
      if(adjacent(activeCell(),activeCell()+d)&&activeCell()+d>=0&&activeCell()+d<16)visit(activeCell()+d)
      grid.querySelector('[tabindex="0"]').focus({preventScroll:true})
    }else if(e.key==='Backspace'){e.preventDefault();erase.click()}
    else if(e.key.toLowerCase()==='h')help.click()
  },{signal})
  draw()
}

function dessert(root,complete,signal){
  // Three rounded bites, offset front to back so each takes some icing.
  const bite=(i,at)=>`<g transform="translate(${at})"><g class="cake-bite bite-${i}" fill="black">
    <circle r="71"/><circle cx="21" cy="-56" r="44"/><circle cx="55" cy="-5" r="45"/>
    <circle cx="17" cy="52" r="44"/></g></g>`
  const sponge=`
    <path d="M75 132l111 -52q64 -2 89 58v69q-1 6-7 6l-187-14q-6-1-6-8Z" fill="#d78a4e" stroke="#693b34" stroke-width="4"/>
    <path d="M77 130l180 11v68L80 197q-3-1-3-6Z" fill="#f3bd72"/>
    <path d="M77 155l181 12v18L77 173Z" fill="#fff5db"/>
    <path d="M257 167l16 -4v15l-16 7Z" fill="#e1c7a6"/>
    <path d="M77 153l180 10 16-5v7l-16 6-180-11Z" fill="#b84a4c"/>
    ${[98,137,176,215].map(u=>`<g transform="translate(${u} ${163+(u-98)*.07}) rotate(4)">
      <path d="M-11 10Q-9 -5 0 -7Q9 -5 11 10Z" fill="#e16a61"/>
      <path d="M-4 9L0 1L4 9Z" fill="#ffb28e"/></g>`).join('')}
    ${Array.from({length:18},(_,i)=>`<circle cx="${87+(i*37)%160}" cy="${(i%2===0?183:140)+(i*37%160)*.077+i%5}" r="${i%3+1.3}" fill="#bd733e" opacity=".53"/>`).join('')}
    <path d="M74 122Q70 126 73 135Q77 145 87 140Q90 150 100 149Q108 148 110 142Q127 152 139 143Q153 152 169 145Q173 150 178 148Q174 163 186 163Q198 163 196 150Q208 156 217 149Q226 162 242 153Q251 157 260 152Q274 154 278 144L278 125L178 100Z" fill="#fbe6cc" stroke="#7f463c" stroke-width="3.5"/>
    <path d="M77 121l109-56q70 0 92 62q0 12-22 11l-176-9q-13-2-3-8Z" fill="#fff6e2" stroke="#7f463c" stroke-width="3.5"/>
    <path d="M116 117l69-36q42 1 66 44Z" fill="#fce2cc"/>
    <path d="M97 120l86-44" stroke="white" stroke-width="5"/>`
  const berry=`<g transform="translate(192 84) rotate(13)">
    <ellipse cx="9" cy="12" rx="39" ry="12" fill="#b76e5a" opacity=".25"/>
    <path d="M-28-18C-32-53 34-51 26-18C24-5 10 17 0 17Q-24 11-28-18Z" fill="#e9655a" stroke="#713e42" stroke-width="3.5"/>
    <path d="M-2 12Q18 2 24-23Q24-6 6 13Z" fill="#bf4448"/>
    <path d="M-1-39Q-20-64-23-51Q-23-47-15-41Q-34-48-36-35Q-18-36-13-33L-20-23Q-6-25 1-33Q16-22 24-27L15-36Q23-39 30-45Q19-53 7-40L9-53Q-2-54-1-39Z" fill="#659779" stroke="#32534c" stroke-width="3"/>
    <path d="M-19-19L-19-16M-8-13L-8-10M-1-23L-1-20M11-17L11-14M-1-2V1" stroke="#fff1b0" stroke-width="3.5"/>
  </g>`
  const art=svg('0 0 350 280',`
    <defs>
      <mask id="cake-crumb"><rect width="350" height="280" fill="white"/>
        ${bite(1,'73 158')}${bite(2,'169 161')}${bite(3,'250 114')}${bite(3,'257 205')}${bite(3,'187 66')}
      </mask>
    </defs>
    <ellipse cx="177" cy="204" rx="151" ry="69" fill="#334052" opacity=".19"/>
    <ellipse cx="175" cy="195" rx="153" ry="71" fill="#a5bcba" stroke="#33535a" stroke-width="4"/>
    <ellipse cx="175" cy="187" rx="153" ry="72" fill="#fffcf0" stroke="#33535a" stroke-width="4"/>
    <ellipse cx="175" cy="188" rx="143" ry="63" stroke="#669e99" stroke-width="6"/>
    <ellipse cx="175" cy="189" rx="121" ry="48" stroke="#d4cdae" stroke-width="3" fill="#f2eddc"/>
    <ellipse cx="179" cy="196" rx="100" ry="30" fill="#cea067" opacity=".27" class="cake-shadow"/>
    <g mask="url(#cake-crumb)">${sponge}${berry}</g>
    <g fill="#ce824a" class="cake-crumbs">
      <path d="M95 208l5-4 4 5-6 3zM213 219l6-3 3 6-5 2zM231 218l5 2-1 4-5-3z"/>
      <circle cx="123" cy="218" r="3"/><circle cx="87" cy="198" r="3"/><circle cx="247" cy="211" r="3"/>
    </g>
    <g class="cake-verdict">
      <circle cx="175" cy="151" r="52" fill="#397f71" stroke="#fdf7e5" stroke-width="6"/>
      <path d="M152 151l17 16 31-36" stroke="#fff8d8" stroke-width="12"/>
      <path d="M101 127l-12-8m18-6-7-13m141 13 9-14m2 32 14-8m-97-55V56" stroke="#d59537" stroke-width="6"/>
    </g>`)
  root.innerHTML=`<button data-do="bite" class="strawberry-plate" aria-label="Eat the cake">${art}</button>
    <p class="cake-line" role="status">Tap the cake.</p>`
  const button=root.querySelector('[data-do=bite]')
  button.onclick=()=>{
    if(button.disabled)return
    button.disabled=true
    root.querySelector('.cake-line').textContent='“Delicious. No changes!”'
    complete(3,1580)
  }
  window.addEventListener('keydown',e=>{
    if((e.key===' '||e.key==='Enter')&&!e.repeat && !e.target.closest?.('[data-do="exit"]')){
      e.preventDefault();button.click()
    }
  },{signal})
}

// The parent owns the panel and back button. Discard pending completions and
// any keyboard shortcuts as soon as the player returns to the story.
export function desk(type,{panel,sound,finish,back,player}){
  const cake=type==='cake'
  const controls=new AbortController()
  let timeout
  panel(cake?'Reviewer 1':'Library'+(player?.field?' · '+player.field:''),
    cake?'A piece of cake':'Write your paper','<div class="paper-game"></div>',back)
  const root=document.querySelector('#popup .paper-game')
  root.closest('.card').classList.add('at-desk',cake?'cake-card':'write-card')
  const complete=(stars,duration)=>{
    root.classList.add('desk-clear')
    timeout=setTimeout(()=>{
      if(!root.isConnected)return
      controls.abort()
      finish(stars)
    },duration)
  }
  if(cake)dessert(root,complete,controls.signal)
  else manuscript(root,player,sound,complete,controls.signal)
  return ()=>{clearTimeout(timeout);controls.abort()}
}
