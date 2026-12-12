import {goals,fields} from './story.js'

const key='h-index-hero.v1'
const base=import.meta.env.VITE_STATS_URL
export const api=base==='same-origin'?location.origin:base?.replace(/\/$/,'')
export function load(suffix=''){
  try{
    const p=JSON.parse(localStorage.getItem(key+suffix))
    if(suffix||p?.version===1&&p.step in goals&&p.field in fields&&p.pos?.length===2)return p
  }catch{}
}
export function store(p,suffix=''){
  try{localStorage.setItem(key+suffix,JSON.stringify(p));return true}catch{return false}
}
export async function post(path,payload){
  if(!api)return false
  try{
    const response=await fetch(api+'/'+path,{method:'POST',headers:{'Content-Type':'application/json'},
      credentials:'same-origin',referrerPolicy:'no-referrer',body:JSON.stringify(payload),keepalive:true})
    return response.status===204
  }catch{return false}
}
export function milestone(p,event,value=0){
  if(!api||!p.run)return
  return post('event',{event,run:p.run,value:Math.min(999999,Math.round(value))})
}
