// The file build replaces the endpoint with an empty string. There is no
// request code, identity, replay queue or consent cookie in that edition.
export const offline=location.protocol==='file:'||document.documentElement.hasAttribute('data-offline')
export const available=!!__HIH_ENDPOINT__&&!offline&&location.protocol==='https:'&&
  location.hostname==='miladmzdh.github.io'&&location.pathname.startsWith('/h-index-hero/')
let on=false
let pending
const pattern=/^(?:visit|start|continue|published|defend|finish|chapter_[1-8]|(?:play|win)_(?:read|publish|parking|moving|lab|data|inbox|dragon))$/

export const sharing=()=>on
export function stopSharing(){
  if(!on)return
  on=false
  pending?.abort()
  pending=undefined
  window.dispatchEvent(new Event('sharingchange'))
}

export function startSharing(){
  if(!available||on||document.hidden||!navigator.onLine)return false
  pending=new AbortController()
  on=true
  window.dispatchEvent(new Event('sharingchange'))
  count('visit')
  return true
}

export function count(label){
  if(!__HIH_ENDPOINT__||!available||!on||document.hidden||!navigator.onLine||
    typeof label!=='string'||!pattern.test(label))return
  // Only a constant event name leaves the game. Failures never interrupt
  // gameplay and are never retried, including after an offline interval.
  void fetch(__HIH_ENDPOINT__,{
    method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
    referrerPolicy:'no-referrer',signal:pending.signal,
    headers:{'Content-Type':'application/json',apikey:__HIH_PUBLIC_KEY__},
    body:JSON.stringify({label})
  }).catch(()=>{})
}
if(available){
  window.addEventListener('pagehide',stopSharing)
  window.addEventListener('offline',stopSharing)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSharing()})
}
