// Browser writes only. Reports and mailing list access stay inside D1.
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
const isId = value => typeof value === 'string' && UUID.test(value)
const events = ['start', 'publish', 'defend', 'finish']
const noStore = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', Vary: 'Origin' }

// Accept common ASCII mailbox syntax. This does not verify address ownership.
function mailbox(value) {
  if (typeof value !== 'string') return
  const email = value.trim().toLowerCase()
  if (email.length > 254 || email.includes('..')) return
  const [name, domain, extra] = email.split('@')
  if (!name || !domain || extra !== undefined || name.length > 64) return
  if (name.startsWith('.') || name.endsWith('.') || !/^[a-z0-9._%+'-]+$/.test(name)) return
  const labels = domain.split('.')
  if (labels.length < 2 || !labels.every(s => /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(s))) return
  return email
}

async function bodyOf(request) {
  const reader = request.body?.getReader()
  if (!reader) return
  let size = 0
  const buffer = new Uint8Array(1024)
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (size + value.length > buffer.length) {
      await reader.cancel()
      return
    }
    buffer.set(value, size)
    size += value.length
  }
  const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size)))
  if (data && typeof data === 'object' && !Array.isArray(data)) return data
}

function statement(db, path, body) {
  const count = Object.keys(body).length
  if (path === '/feedback') {
    const { id, rating, role } = body
    if (count !== 3 || !isId(id) || !['yes', 'maybe', 'no'].includes(rating) ||
        !['phd', 'postdoc', 'faculty', 'other', 'private'].includes(role)) return
    // Independent of the optional run ID. A retry or edit keeps the first submission date.
    return db.prepare(`
      INSERT INTO feedback(id,rating,role) VALUES (?1,?2,?3)
      ON CONFLICT(id) DO UPDATE SET rating=excluded.rating, role=excluded.role
    `).bind(id.toLowerCase(), rating, role)
  }
  if (path === '/contact' && count === 2 && body.consent === true) {
    const email = mailbox(body.email)
    // An unsolicited repeat signup cannot change a removal link or extend retention.
    if (email) return db.prepare('INSERT INTO contacts(email,removal_token) VALUES (?1,?2) ON CONFLICT(email) DO NOTHING')
      .bind(email, crypto.randomUUID())
  }
  if (path === '/unsubscribe' && count === 1 && isId(body.token)) {
    return db.prepare('DELETE FROM contacts WHERE removal_token=?1').bind(body.token)
  }
  const { event, run, value } = body
  if (!isId(run)) return
  if (path === '/forget' && count === 1) {
    return db.prepare('DELETE FROM runs WHERE id=?1').bind(run.toLowerCase())
  }
  if (path !== '/event' || count !== 3 || !events.includes(event) ||
      !Number.isInteger(value) || value < 0 || value > 999999) return
  // The publish value is the cumulative paper count. Duplicate or out-of-order
  // deliveries preserve the furthest milestone and the first finish time.
  return db.prepare(`
    INSERT INTO runs(id,started,papers,defended,seconds) VALUES (?1,?2,?3,?4,?5)
    ON CONFLICT(id) DO UPDATE SET
      started=max(started,excluded.started), papers=max(papers,excluded.papers),
      defended=max(defended,excluded.defended), seconds=coalesce(seconds,excluded.seconds)
  `).bind(run.toLowerCase(), Number(event === 'start'), event === 'publish' ? value : 0,
          Number(event === 'defend'), event === 'finish' ? value : null)
}

// The link carries an opaque token in the URL fragment. A link preview or scanner
// can GET this page without removing anyone. Only a deliberate POST changes data.
function removalPage() {
  const nonce = crypto.randomUUID()
  const html = `<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>H Index Hero · Unsubscribe</title>
    <h1>H Index Hero</h1><p id="status">Stop receiving updates about the game?</p>
    <button type="button" disabled>Remove my address</button>
    <noscript>Enable JavaScript or reply to the sender to unsubscribe.</noscript>
    <script nonce="${nonce}">
      const token = location.hash.slice(1)
      const message = document.querySelector('#status')
      const button = document.querySelector('button')
      if (!token) message.textContent = 'Open the full link from your email.'
      else button.disabled = false
      button.onclick = async () => {
        button.disabled = true
        try {
          const result = await fetch('/unsubscribe', {
            method: 'POST', credentials: 'omit', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({token})
          })
          if (!result.ok) throw Error()
          history.replaceState(null, '', '/unsubscribe')
          message.textContent = 'Unsubscribed. Any matching address has been removed.'
          button.remove()
        } catch {
          message.textContent = 'Please try again later or reply to the sender.'
          button.disabled = false
        }
      }
    </script></html>`
  return new Response(html, { headers: {
    ...noStore, 'Referrer-Policy': 'same-origin', 'Content-Type': 'text/html;charset=utf-8',
    'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'`
  } })
}

export default {
  async fetch(request, env) {
    const { pathname, origin } = new URL(request.url)
    if (pathname === '/unsubscribe' && request.method === 'GET') return removalPage()
    const headers = new Headers(noStore)
    const respond = status => new Response(null, { status, headers })
    if (!['/event', '/feedback', '/contact', '/forget', '/unsubscribe'].includes(pathname)) return respond(404)
    const allowed = pathname === '/unsubscribe' ? [origin] : env.GAME_ORIGINS.split(',').map(s => s.trim())
    const source = request.headers.get('Origin')
    if (!source || source === 'null' || !allowed.includes(source)) return respond(403)
    headers.set('Access-Control-Allow-Origin', source)
    if (request.method === 'OPTIONS') {
      headers.set('Access-Control-Allow-Methods', 'POST')
      headers.set('Access-Control-Allow-Headers', 'Content-Type')
      headers.set('Access-Control-Max-Age', '600')
      return respond(204)
    }
    if (request.method !== 'POST') return respond(405)
    if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return respond(415)
    }
    try {
      // The address is used by Cloudflare's transient limiter only.
      const limiter = pathname === '/contact' ? env.SIGNUPS : env.PLAYS
      const { success } = await limiter.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' })
      if (!success) return respond(429)
      const data = await bodyOf(request).catch(() => undefined)
      const query = data && statement(env.DB, pathname, data)
      if (!query) return respond(400)
      await query.run()
      return respond(204)
    } catch {
      return respond(503)
    }
  },

  async scheduled(_controller, env) {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM runs WHERE first_seen <= unixepoch('now','-90 days')"),
      env.DB.prepare("DELETE FROM feedback WHERE submitted_at <= unixepoch('now','-90 days')"),
      env.DB.prepare("DELETE FROM contacts WHERE requested_at <= unixepoch('now','-12 months')")
    ])
  }
}
