import {goals,fields} from './story.js'

const key='h-index-hero.v1'
export function load(suffix=''){
  try{
    const p=JSON.parse(localStorage.getItem(key+suffix))
    if(suffix)return p
    if(p?.version===1&&p.step in goals&&p.field in fields&&p.pos?.length===2){
      // A choice made for the old public counter must never carry over.
      for(const field of ['tallies','run','runService','countsAsked','sharedCounts','countedVote','feedbackSent','feedbackId'])delete p[field]
      return p
    }
  }catch{}
}
export function store(p,suffix=''){
  try{localStorage.setItem(key+suffix,JSON.stringify(p));return true}catch{return false}
}
export function clearLocal(){
  try{
    for(const suffix of ['','.welcome','.prefs'])localStorage.removeItem(key+suffix)
    return true
  }catch{return false}
}
