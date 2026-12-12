import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import worker from './worker.mjs'

const origin = 'https://campus.example'
const api = 'https://service.example'
const run = crypto.randomUUID()
const email = 'reader@example.test'

function fixture(t) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
  const env = {
    GAME_ORIGINS: origin, SIGNUPS: { limit: () => ({ success: true }) }, PLAYS: { limit: () => ({ success: true }) },
    DB: {
      prepare(sql) {
        const stmt = db.prepare(sql)
        return {
          run: () => stmt.run(),
          bind: (...args) => ({ run: () => stmt.run(Object.fromEntries(args.map((a, i) => [i+1, a]))) })
        }
      },
      batch: queries => queries.map(q => q.run())
    }
  }
  function call(path, body, method = 'POST', source = origin, type = 'application/json') {
    return worker.fetch(new Request(api + path, {
      method, headers: { Origin: source, 'Content-Type': type },
      body: typeof body === 'string' ? body : JSON.stringify(body)
    }), env)
  }
  return { db, env, call }
}

test('origins, preflight, methods, body bounds, rate limit and service failure', async t => {
  const { call, env } = fixture(t)
  const data = { run, event: 'start', value: 0 }
  const ok = await call('/event', undefined, 'OPTIONS')
  assert.equal(ok.status, 204)
  assert.equal(ok.headers.get('Access-Control-Allow-Origin'), origin)
  for (const bad of [origin + '.evil.test', 'null', '']) {
    const res = await call('/event', data, 'POST', bad)
    assert.equal(res.status, 403)
    assert.equal(res.headers.has('Access-Control-Allow-Origin'), false)
  }
  assert.equal((await call('/contact', undefined, 'GET')).status, 405)
  assert.equal((await call('/admin', undefined, 'GET')).status, 404)
  assert.equal((await call('/event', data, 'POST', origin, 'text/plain')).status, 415)
  for (const body of ['no json', [], null, ' '.repeat(1030) + JSON.stringify(data)]) {
    assert.equal((await call('/event', body)).status, 400)
  }
  env.SIGNUPS.limit = () => ({ success: false })
  assert.equal((await call('/contact', { email, consent: true })).status, 429)
  env.DB.prepare = () => { throw Error('private database details') }
  const down = await call('/event', data)
  assert.equal(down.status, 503)
  assert.equal(await down.text(), '')
})

test('strict event shapes, independent runs and idempotent, out-of-order milestones', async t => {
  const { call, db } = fixture(t)
  for (const bad of [{ run: email }, { event: 'unknown' }, { email }, { value: NaN }, { value: 1000000 }, { value: 1.5 }, { value: -1 }]) {
    assert.equal((await call('/event', { run, event: 'start', value: 1, ...bad })).status, 400)
  }
  for (const [event, value] of [['publish', 3], ['publish', 1], ['start', 0], ['start', 1],
                                 ['publish', 3], ['defend', 2], ['defend', 1], ['finish', 83], ['finish', 4]]) {
    assert.equal((await call('/event', { run, event, value })).status, 204)
  }
  await call('/event', { run: crypto.randomUUID(), event: 'start', value: 0 })
  await call('/event', { run: crypto.randomUUID(), event: 'finish', value: 60 })
  assert.deepEqual({ ...db.prepare('SELECT * FROM funnel').get() }, {
    starts: 2, published: 1, total_papers: 3, defences: 1, finishes: 1, finish_percent: 50, mean_finish_seconds: 83
  })
  assert.equal((await call('/forget', { run })).status, 204)
  assert.equal(db.prepare('SELECT starts FROM funnel').get().starts, 1)
})

test('separate email requests, explicit opt-in, no enumeration and private removal link', async t => {
  const { call, db } = fixture(t)
  for (const bad of [{ email }, { email, consent: 1 }, { email, consent: true, run },
                     { email: 'a@bad', consent: true }, { email: 'a\n@example.org', consent: true }]) {
    assert.equal((await call('/contact', bad)).status, 400)
  }
  const response = await call('/contact', { email, consent: true })
  assert.equal(response.status, 204)
  assert.equal(await response.text(), '')
  const token = db.prepare('SELECT removal_token FROM contacts').get().removal_token
  assert.equal((await call('/contact', { email: email.toUpperCase(), consent: true })).status, 204)
  const page = await call('/unsubscribe', undefined, 'GET')
  assert.equal(page.status, 200)
  assert.equal((await page.text()).includes(token), false)
  assert.equal((await call('/unsubscribe', { token })).status, 403)
  assert.equal((await call('/unsubscribe', { token: crypto.randomUUID() }, 'POST', api)).status, 204)
  assert.equal(db.prepare('SELECT count(*) n FROM contacts').get().n, 1)
  assert.equal((await call('/unsubscribe', { token }, 'POST', api)).status, 204)
  assert.equal(db.prepare('SELECT count(*) n FROM contacts').get().n, 0)
  assert.equal(db.prepare('SELECT count(*) n FROM runs').get().n, 0)
})

test('scheduled expiry leaves recent rows in each table', async t => {
  const { env, db, call } = fixture(t)
  await call('/event', { run, event: 'start', value: 0 })
  await call('/contact', { email, consent: true })
  db.exec("INSERT INTO runs(id, first_seen) VALUES ('old', unixepoch('now','-91 days'))")
  db.exec("INSERT INTO contacts(email, requested_at, removal_token) VALUES ('old@example.test', unixepoch('now','-13 months'), 'old')")
  await worker.scheduled({}, env)
  assert.deepEqual(db.prepare('SELECT email FROM contacts').all().map(row => row.email), [email])
  assert.deepEqual(db.prepare('SELECT id FROM runs').all().map(row => row.id), [run])
})
