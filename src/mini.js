import {papers} from './papers.js'
import {parking} from './parking.js'
import {catchGame} from './catch.js'
import {bounce} from './bounce.js'
import './papers.css'
import './parking.css'
import './catch.css'
import './bounce.css'
import {dragon} from './dragon.js'
import {desk} from './desk.js'
import {workshop} from './workshop.js'
import './dragon.css'
import './desk.css'
import './workshop.css'
import {btn,I} from './ui.js'

export function challenge(type,ctx){
  if(type==='read'||type==='publish')return papers(type,ctx)
  if(type==='parking'||type==='moving')return parking(type,ctx)
  if(type==='lab'||type==='data')return catchGame(type,ctx)
  if(type==='inbox')return bounce(ctx)
  if(type==='dragon')return dragon(ctx)
  if(type==='write'||type==='cake')return desk(type,ctx)
  if(type!=='viva')return workshop(type,ctx)
  return defence(ctx)
}

// Everyone can explain their work. A follow-up question gives another try.
function defence({panel,sound,finish,back}){
  const rounds=[
    ['What did you do first?', 'Asked a question', 'Picked the answer', 'CircleHelp','Trophy',0,
      'Start with something you want to find out.'],
    ['Why repeat the test?', 'To fill more pages', 'To check the result', 'FileText','Microscope',1,
      'Another scientist should be able to check our work.'],
    ['A new test disagrees. What now?', 'Report both results', 'Hide the new one', 'BookOpen','X',0,
      'Being honest about surprises helps the next scientist.']
  ]
  let i=0,stars=3,live=true
  function ask(){
    const [question,a,b,icA,icB,right,hint]=rounds[i]
    panel('Thesis defence · '+(i+1)+' / 3',question,`<div class="stack viva">
      <div class="committee" aria-hidden="true">${rounds.map((_,j)=>I(j<i?'Check':j===i?'MessageCircle':'GraduationCap',32)).join('')}</div>
      ${btn('answer0',a,icA,'switch')}${btn('answer1',b,icB,'switch')}
      <p role="status" class="fine"></p></div>`,back)
    const buttons=document.querySelectorAll('.viva button')
    buttons.forEach((b,j)=>b.onclick=()=>{
      if(!live||!b.isConnected)return
      if(j!==right){
        stars=Math.max(1,stars-1)
        b.disabled=true
        document.querySelector('.viva p').textContent=hint
        buttons[right].focus()
        return
      }
      sound.play('page')
      if(++i===rounds.length){live=false;finish(stars)}
      else ask()
    })
  }
  ask()
  return ()=>{live=false}
}
