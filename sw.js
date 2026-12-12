// The Vite build inlines the entire game in index.html. Cache only that
// exact document and the public installer assets, never API or login traffic.
const scope = self.registration.scope
const prefix = 'h-index-hero:' + scope + ':'
const version = prefix + 'arcade-2'
const root = new URL('./', scope).href
const index = new URL('index.html', scope).href
const files = new Map([
  [root, /^text\/html\b/i],
  [new URL('manifest.webmanifest', scope).href, /^application\/(?:manifest\+)?json\b/i],
  ...['icon-180.png', 'icon-192.png', 'icon-512.png', 'maskable-512.png']
    .map(name => [new URL(name, scope).href, /^image\/png\b/i])
])

async function save(key, response) {
  if (response.status !== 200 || response.redirected || response.type !== 'basic' ||
      (response.url !== key && !(key === root && response.url === index)) ||
      !files.get(key).test(response.headers.get('content-type')) ||
      /\bno-store\b/i.test(response.headers.get('cache-control'))) return
  if (key === root) {
    const head = (await response.clone().text()).split(/<\/head>/i, 1)[0]
    if (!/<meta\s+name=["']?game["']?\s+content=["']?h-index-hero["']?\s*\/?>/i.test(head)) return
  }
  await (await caches.open(version)).put(key, response)
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // One missing icon should not prevent the game from working offline.
    await Promise.allSettled([...files.keys()].map(async key =>
      save(key, await fetch(key, { cache: 'reload', redirect: 'error' }))))
    if (!(await (await caches.open(version)).match(root))) throw Error('Game download incomplete')
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  // Stop retired reporting calls from older tabs controlled by this worker.
  if (request.method === 'POST' && new URL(request.url).pathname === '/rest/v1/rpc/record_game_count') {
    event.respondWith(new Response(null, {status: 410}))
    return
  }
  const key = request.url === index ? root : request.url
  if (request.method !== 'GET' || !files.has(key) || request.headers.has('range')) return
  // Prefer online updates. Only fall back when offline, never after a server
  // denial or a login redirect. Save in parallel without delaying first paint.
  const network = fetch(request)
  event.waitUntil(network.then(response => save(key, response.clone())).catch(() => {}))
  event.respondWith(network.catch(async error => {
    const cached = await (await caches.open(version)).match(key)
    if (cached) return cached
    throw error
  }))
})
