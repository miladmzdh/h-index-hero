import {btn,I} from './ui.js'
import {load,store} from './save.js'

const games={
  read:['Paper shuffle','Match three','#cce6dd','Your reading list is now shorter than your scarf.'],
  parking:['Peer parking','Slide the cars','#f5d9ae','The dean would like to know who moved the car.'],
  lab:['Crumb storm','Catch the jars','#d3e6ee','The lab is clean. The ducks have tenure.'],
  inbox:['Reply All','Bounce the ball','#ecd9e6','Inbox empty! Better close it quickly.'],
  publish:['Publish or purr','Chain matches','#f2d5bf','The cat wants first authorship.'],
  moving:['Van jam','Free the van','#cedfef','Your office plant got its own seat.'],
  data:['Paper blizzard','Catch the charts','#e6e4b7','Today’s forecast is partly correct.'],
  dragon:['Ink dragon','Fly the plane','#ded9ef','Reviewer 2 has run out of ink.']
}
const ids=Object.keys(games)
export const isArcadeGame=id=>Object.hasOwn(games,id)
const full=ids.length*3
const stars=n=>`<span class="arc-stars" aria-label="${n} of 3 stars">${[1,2,3].map(i=>`<span class="${n>=i?'lit':''}">${I('Star',17)}</span>`).join('')}</span>`
const score=(levels,id)=>[1,2,3].includes(levels[id])?levels[id]:0

export function recordStars(id,n){
  if(!isArcadeGame(id)||![0,1,2,3].includes(n))return
  const best={...load('.stars')}
  const improved=n>score(best,id)
  if(improved)best[id]=n
  const saved=!improved||store(best,'.stars')
  const next=ids[(ids.indexOf(id)+1)%ids.length]
  return {best:improved,saved,next,total:ids.reduce((sum,key)=>sum+score(best,key),0)}
}
export function shelf(best){
  return `<div class="arc-grid">${ids.map(id=>{
    const [label,action]=games[id]
    return btn('game-'+id,`${cover(id)}<strong>${label}</strong><small>${action}</small>${stars(score(best,id))}`,'','arc-tile',`data-arcade="${id}"`)
  }).join('')}</div>`
}
export function award(type,n,{next,total,saved}){
  return `<div class="stack arc-end">${cover(type)}${stars(n)}
    <p>${games[type][3]}</p>
    <small>${saved?total+' of '+full+' stars collected here':'Stars could not be saved in this browser.'}</small>
    ${btn('retry','Play again','RotateCcw')}
    ${btn('nextGame','Next · '+games[next][0],'Play','secondary')}
    ${btn('shelf','All games','Gamepad2','switch')}</div>`
}

import {subjects,mascot} from './papers.js'
import {vehicle} from './parking.js'
import {jar,duck,chart,junk,magnet} from './catch.js'
import {letter,GOLD} from './bounce.js'
import {reviewer,airplane} from './dragon.js'

// The shelf uses the playing pieces from the actual boards.
const tile=(art,x,y,w,h,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${art.replace('<svg ',`<svg x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" `)}</g>`
const car=(id,size)=>vehicle({id,size,vertical:false})
const mail=(id,x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})">${letter({id,x:0,y:0})}</g>`
const pictures={
  read:tile(subjects[2].art,42,37,51,51,-19)+tile(subjects[1].art,97,37,51,51,19)+tile(subjects[0].art,69,32,58,58,-4),
  parking:tile(car('A',2),47,27,82,41,-10)+tile(car('S',2),87,44,86,43,9),
  lab:tile(jar,53,33,56,59,-14)+tile(duck,91,40,52,49,10),
  inbox:mail(0,43,28,-14)+mail(11,95,30,16)+mail(GOLD,69,43,-5),
  publish:tile(mascot(3),70,35,76,70,-5),
  moving:tile(car('S',3),72,35,114,42,-9)+'<path d="M7 36h12M9 46h6" stroke="#48728a" stroke-width="3" stroke-linecap="round"/>',
  data:tile(junk,41,27,39,41,-16)+tile(magnet,99,36,43,46,21)+tile(chart,66,35,53,60,8),
  dragon:`<g transform="translate(-40 1) scale(.56)">${reviewer.replace('url(#ink-scale)','#9888bd')}</g>
    <g transform="translate(110 45) rotate(-52) scale(.86)">${airplane}</g>`
}
function cover(id){
  return `<span class="arc-art" style="--art:${games[id][2]}"><svg viewBox="0 0 140 70" aria-hidden="true">
    <ellipse cx="70" cy="60" rx="39" ry="5" fill="#18404d" opacity=".14"/>
    <path d="M17 7l2 6 5 2-5 2-2 6-2-6-5-2 5-2ZM115 9l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="#fffdf3"/>
    ${pictures[id]}
    </svg></span>`
}
