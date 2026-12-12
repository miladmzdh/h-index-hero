import {goals,fields} from './story.js'

const key='h-index-hero.v1'
export const heroNames=['Alex','Sky','Kim','Ari','Sunny','Robin','Nova','Jo','Coco','Kit','Ziggy','Mochi']

export function load(suffix=''){
  try{
    const p=JSON.parse(localStorage.getItem(key+suffix))
    if(suffix)return p
    if(p?.version!==1||!Object.hasOwn(goals,p.step)||!Object.hasOwn(fields,p.field)||p.pos?.length!==2)return
    // Upgrade an old career on this device. Earlier versions included a
    // typed nickname inside an award and the defence entry in the diary.
    const before=JSON.stringify(p)
    for(const field of ['tallies','run','runService','countsAsked','sharedCounts','countedVote','feedbackSent','feedbackId','voted','elapsed'])delete p[field]
    if(!heroNames.includes(p.name))p.name=heroNames[0]
    p.badges=(p.badges||[]).map(b=>b.startsWith('Dr. ')?'Dr. '+p.name:b)
    p.diary=(p.diary||[]).map(([label,line])=>{
      if(typeof line==='string'&&line.includes('Dr. '))line='Doctorate awarded to Dr. '+p.name+'!'
      return [label,line]
    })
    if(JSON.stringify(p)!==before)store(p)
    return p
  }catch{}
}
export function store(p,suffix=''){
  try{localStorage.setItem(key+suffix,JSON.stringify(p));return true}catch{return false}
}
export function clearLocal(){
  try{
    for(const suffix of ['','.welcome','.prefs','.stars'])localStorage.removeItem(key+suffix)
    return true
  }catch{return false}
}
