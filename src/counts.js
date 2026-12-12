// The playtest service supports only public integer counters. Never construct a
// URL from player names, IDs, free text, or a combination of role and vote.
const prefix = 'hih_1493732054_trial1_'
const service = 'https://countapi.mileshilliard.com/api/v1'
export const steps = ['start','published','defend','finish']
export const votes = ['yes','maybe','no']
export const roles = ['phd','postdoc','faculty','other']
const allowed = new Set([...steps,...votes,...roles])
const voting = new WeakSet()

export async function counter(name, operation='get') {
  if (!allowed.has(name) || !['hit','get'].includes(operation)) return null
  const key = prefix + name
  const timer = new AbortController()
  // A cold connection over mobile data can take several seconds. Never
  // retry an increment automatically, the server may have applied it.
  const cancel = setTimeout(()=>timer.abort(), 30000)
  try {
    const response = await fetch(service+'/'+operation+'/'+key, {
      method:'GET', credentials:'omit', referrerPolicy:'no-referrer',
      cache:'no-store', redirect:'error', keepalive:true, signal:timer.signal
    })
    const body = await response.json()
    if (operation==='get' && response.status===404 && body.error==='Key not found') return 0
    const n = Number(body.value)
    return response.ok && body.key===key && Number.isSafeInteger(n) && n>=0 ? n : null
  } catch {
    return null
  } finally { clearTimeout(cancel) }
}

export function publicMetric({event,value}) {
  if (event==='publish' && Number.isInteger(value) && value>=1) return 'published'
  return ['start','defend','finish'].includes(event) ? event : null
}

// Store deduplication information only on this device. A run can share a
// milestone once, even after turning sharing off and on. There is no network ID.
export async function sendCount(path, payload, player, hit=counter) {
  if (path==='forget') return true
  if (path==='feedback') {
    if (!votes.includes(payload.rating) || ![...roles,'private'].includes(payload.role)) return false
    if (voting.has(player)) return false
    if (player.countedVote) return true
    voting.add(player)
    try {
      if (await hit(payload.rating, 'hit')===null) return false
      player.countedVote=true
      // An optional role can arrive separately. Never make a player wait
      // for that extra round trip or resubmit a successful vote.
      if (roles.includes(payload.role)) void hit(payload.role, 'hit')
      return true
    } finally { voting.delete(player) }
  }
  if (path!=='event') return false
  const name=publicMetric(payload)
  if (!name) return false
  const flags=player.sharedCounts??={}
  if (flags[name]) return true
  flags[name]=true
  if (await hit(name,'hit')===null) {delete flags[name];return false}
  return true
}
