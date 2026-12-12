// The only allowed payload is one of these seven constant words.
// Only a public browser key may appear in a build. No project means no requests.
const host=import.meta.env?.VITE_SUPABASE_URL||''
const key=import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY||''
const allowed=new Set(['start','published','defend','finish','yes','maybe','no'])
export function privateCounter(url,publicKey){
  if(!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url)||!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(publicKey))return null
  return async metric=>{
    if(!allowed.has(metric))return false
    const cancel=new AbortController()
    const timer=setTimeout(()=>cancel.abort(),20000)
    try{
      const response=await fetch(url+'/rest/v1/rpc/record_game_count',{
        method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
        headers:{apikey:publicKey,'Content-Type':'application/json'},
        body:JSON.stringify({metric}),keepalive:true,signal:cancel.signal
      })
      return response.ok
    }catch{return false}finally{clearTimeout(timer)}
  }
}
export const recordCount=privateCounter(host,key)
// Never retry an increment in the background. The server may have received it.
export function shareProgress(player,enabled,send=recordCount){
  if(!enabled||!send)return
  const flags=player.tallies??={}
  for(const [metric,reached] of [['start',true],['published',player.papers.length>0],['defend',player.doctor],['finish',!!player.ending]]){
    if(reached&&!flags[metric]){
      flags[metric]=true
      void send(metric)
    }
  }
}
