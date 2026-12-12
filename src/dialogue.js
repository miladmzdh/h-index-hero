import {esc} from './ui.js'

// Short lines, plus a longer pause after punctuation. Use Unicode graphemes
// so a nickname with accents or emoji doesn't flicker mid-letter.
export function beginSpeech(text,speaker,sound,instant=false){
  const el=document.querySelector('#popup .words')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(!el||instant||reduced)return null
  const chars=typeof Intl.Segmenter==='function'
    ? Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text),s=>s.segment)
    : Array.from(text)
  const visible=document.createElement('span'),tail=document.createElement('span')
  // An invisible tail reserves all the space needed by the complete line.
  el.setAttribute('aria-label',text)
  visible.setAttribute('aria-hidden','true')
  tail.setAttribute('aria-hidden','true')
  tail.style.visibility='hidden'
  el.replaceChildren(visible,tail)
  tail.textContent=text
  const card=el.closest('.card')
  let i=0,frame,next=performance.now()+55
  const finish=()=>{
    if(!card.classList.contains('speaking'))return false
    cancelAnimationFrame(frame)
    el.textContent=text
    card.classList.remove('speaking')
    card.removeEventListener('click',reveal,true)
    return true
  }
  function reveal(e){
    if(e.target.closest('[data-do=exit],[data-do=skipIntro]'))return
    if(finish()){e.preventDefault();e.stopImmediatePropagation()}
  }
  function advance(time){
    if(!el.isConnected)return
    if(!document.hidden&&time>=next){
      const start=i
      while(i<chars.length&&time>=next){
        const c=chars[i++]
        next+=/[!?…\.]/u.test(c)?87:/[,·]/u.test(c)?53:15
      }
      visible.textContent=chars.slice(0,i).join('')
      tail.textContent=chars.slice(i).join('')
      if(speaker!=='Juno · Department cat'){
        const syllable=chars.slice(start,i).find(ch=>/[\p{L}\p{N}]/u.test(ch))
        if(syllable)sound.talk(speaker,syllable)
      }
    }
    if(i===chars.length)finish()
    else frame=requestAnimationFrame(advance)
  }
  card.classList.add('speaking')
  card.addEventListener('click',reveal,true)
  frame=requestAnimationFrame(advance)
  return finish
}

export const words=text=>`<p class="words">${esc(text)}</p>`
export function prologue(p){
  return [
    [p.name,'First day in Lindenhaven',
      'I left Doodlebrook with one suitcase, a PhD offer and a question from my little cousin Pip. Who took the last biscuit at our picnic?','Read the letter','Mail'],
    ['Prof. Brandvold','Dear '+p.name+',',
      'Write three papers and explain your discoveries to a team of experts. Then you’ll be Dr. '+p.name+'! I’ve sent a senior colleague to show you around.','Meet my guide','Footprints'],
    ['Juno · Department cat','“Mrrrp!”',
      'Your senior colleague has four paws. She grabs your research notes and bolts towards Greta at the campus gate.','Follow Juno','Footprints']
  ]
}
