import {I,esc,btn} from './ui.js'
import {stops} from './map.js'
import {lessons,chapters,chapter} from './story.js'

export const icon={gate:'Home',hall:'GraduationCap',class:'Users',council:'BriefcaseBusiness',lab:'FlaskConical',library:'BookOpen',press:'FileText',cafe:'Coffee',cat:'Heart',pier:'Sun'}
const topics=[
  'If you could study anything, what would you ask?',
  'Why did I have to fix my paper if one reviewer liked it?',
  'How would you explain your idea in one sentence?',
  'What if our second test had a different result?',
  'What was the hardest question you ever had to answer?',
  'Who would you miss if you moved away?',
  'Who should get credit for helping with an idea?',
  'What would you choose if nobody kept score?'
]
const stamps=['Sparkles','Pencil','Users','FlaskConical','GraduationCap','Home','BookOpen','Sun']
const stamp=i=>`<span class="stamp" aria-hidden="true">${I(stamps[i],28)}</span>`
export function postcard(i){
  return `<article class="letter"><header>${stamp(i)}<strong>Dear Pip,</strong></header>
    <p>${lessons[i]}</p><p>${topics[i]}</p></article>`
}
export function album(p){
  const n=chapter(p)
  if(!n)return '<p>Finish your first level to send Pip a postcard.</p>'
  return Array.from({length:n},(_,k)=>{
    const i=n-1-k
    return `<details class="keepsake" ${k===0?'open':''}><summary>${i+1} · ${chapters[i]}</summary>${postcard(i)}</details>`
  }).join('')
}

export async function shareLink(toast){
  const url='https://miladmzdh.github.io/h-index-hero/'
  try{
    if(navigator.share)return await navigator.share({title:'H-Index Hero',text:'H-Index Hero • Ages 13+ online. Adults can download the offline game for younger players.',url})
    await navigator.clipboard.writeText(url)
    toast('Game link copied.')
  }catch(error){if(error.name!=='AbortError')toast('Use the Share command in your browser.')}
}

// Keep ten finger-sized stops legible even on the smallest phones.
const places={
  class:[18,12,'Meetings'],hall:[50,12,'Supervisor'],council:[82,12,'Grants'],
  library:[16,35],lab:[84,35],cat:[64,50,'Juno'],
  cafe:[16,64],gate:[49,70,'Gate'],press:[84,64],pier:[35,89]
}
export function mapView(p,target){
  const x=50+p.pos[0]*2.75, y=51+p.pos[1]*2.68
  // Keep the marker just beside a stop when the player is at its door.
  const at=Object.values(places).find(([u,v])=>Math.abs(u-x)<10&&Math.abs(v-y)<10)
  const dot=at?[at[0]+(at[0]>65?-8:8),at[1]-5]:[x,y]
  return `<div class="atlas ${p.town==='Northport'?'winter':''}">
    <svg aria-hidden="true" viewBox="0 0 300 340" preserveAspectRatio="none">
      <path fill="#94c6cf" d="M0 284q100 -28 175 4t125 -2v54H0Z"/>
      <path stroke="#fdf2d5" stroke-width="12" stroke-linejoin="round" fill="none" d="M54 38H246V216H48V38H58M150 40V266L104 300M50 119H250M182 118V219"/>
      <path stroke="#c9996c" stroke-width="17" d="M104 272v48"/>
      ${[[20,77],[83,91],[119,144],[93,178],[22,166],[207,84],[258,258],[214,243],[271,158],[28,250],[115,254],[275,74],[150,178]].map(([u,v])=>`<g transform="translate(${u},${v})"><ellipse cy="6" rx="8" ry="3" fill="#6a9887"/><path fill="#51866f" d="M-9 4L0 -16L9 4Z"/><path fill="#86ae7b" d="M-8 -3L0 -19L6 -3Z"/></g>`).join('')}
    </svg>
    ${Object.entries(places).map(([id,[x,y,name]])=>btn('visit'+id,`<span>${esc(name||stops[id][3])}</span>`,icon[id],'place'+(target===id?' chosen':''),`style="left:${x}%;top:${y}%" aria-label="Visit ${esc(stops[id][3])}, ${esc(stops[id][2])}"`)).join('')}
    <i class="you" style="left:${dot[0]}%;top:${dot[1]}%" aria-label="You are here"></i></div>`
}
