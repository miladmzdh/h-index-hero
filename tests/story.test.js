import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  apply, chapter, cites, fields, fresh, goals, hIndex, needed,
  remaining, resolve, samples, sceneFor
} from '../src/story.js'
import {letter} from '../src/inbox.js'
import {stops} from '../src/map.js'

function reload(p) {
  const saved = JSON.parse(JSON.stringify(p))
  assert.deepEqual(saved, p, 'A JSON save must preserve the complete player state')
  return saved
}

// Simulate the input supplied by the renderer at each pickup. Collection indices
// are relative to the original sample array, even after a save and reload.
function collect(p) {
  const count = needed(p)
  assert.ok(count > 0 && count <= samples[p.step].length)
  while (p.collected.length < count) {
    const next = remaining(p).at(-1)
    assert.ok(next, 'Ran out of samples before reaching the target')
    const index = samples[p.step].indexOf(next)
    p.collected.push(index)
    p = reload(p)
    assert.ok(!remaining(p).includes(next))
    assert.equal(remaining(p).length, samples[p.step].length - p.collected.length)
  }
  p.step = p.step === 'ideas' ? 'intro' : 'data'
  p.collected = []
  return p
}

// Choose the first action by default, overriding a given scene by index.
// Run through real scene transitions, including imperfect skill scores.
function play(until, { choices = {}, stars = 0, field = 'Urban studies', funds } = {}) {
  let p = fresh({ field, name: 'Kim', hair: 1, skin: 2 })
  if (funds !== undefined) p.funds = funds
  const seen = new Set()
  while (p.step !== until) {
    assert.ok(!seen.has(p.step), 'Loop at ' + p.step)
    seen.add(p.step)
    assert.ok(p.step in goals, 'Unknown goal ' + p.step)
    if (needed(p)) {
      p = collect(p)
      continue
    }
    const before = chapter(p)
    const scene = sceneFor(p)
    assert.ok(scene, 'Missing scene at ' + p.step)
    const choice = scene.choices[choices[p.step] ?? 0]
    assert.ok(choice && !choice.locked, 'Unavailable action at ' + p.step)
    resolve(p, choice, choice.game ? stars : 0)
    assert.ok(chapter(p) >= before && chapter(p) <= before + 1)
    assert.ok(p.funds >= 0)
    assert.equal(p.diary[0][0], choice.label)
    p = reload(p)
  }
  return p
}

const noBudget = { first: 1, revision: 1, date: 4, jobs: 1, stay: 1, last: 1 }
const soloMove = { party: 2, date: 3, study: 1, jobs: 0, move: 1, last: 1 }

test('Both first-day replies teach spark collection and lead into the chosen subject', () => {
  const p = fresh({name:'Kim'})
  const greeting = sceneFor(p)
  const postcard = letter(p,chapter(p))
  assert.ok(greeting.speaker.includes(stops[goals.gate[1]][2]))
  assert.ok(greeting.heading.includes(p.name))
  assert.match(postcard[0],/Doodlebrook/)
  assert.doesNotMatch(JSON.stringify([greeting,postcard]),/bank|account|permit|payment|credit card|sign up|log in|€/i)
  for (const [gate, response] of greeting.choices.entries()) {
    const arriving = reload(p)
    resolve(arriving,response)
    assert.equal(arriving.step,'ideas')
    assert.ok(greeting.text.includes(needed(arriving)+' gold sparks'))
    assert.equal(arriving.funds,p.funds)
    const student = play('intro',{choices:{gate},field:'Physics'})
    assert.ok(sceneFor(student).text.includes(fields.Physics[0]))
    assert.ok(student.badges.length)
  }
})

for (const [role, plan] of [
  ['Industry scientist', { choices: noBudget }],
  ['Teaching professor', { choices: soloMove, stars: 2 }],
  ['Tenured professor', { choices: soloMove, stars: 1 }],
  ['Science communicator', { choices: { ...soloMove, date: 0, move: 0 } }],
  ['Startup founder', { choices: { ...noBudget, stay: 0 } }]
]) {
  test('Full campaign to ' + role, t => {
    t.mock.method(Math, 'random', () => 0)
    const p = play('review', plan)
    assert.equal(p.doctor, true)
    assert.equal(p.papers.length, 4)
    assert.ok(p.badges.includes('Dr. Kim'))
    const choice = sceneFor(p).choices.find(option => option.label === role)
    assert.ok(choice && !choice.locked, role + ' should be available')
    resolve(p, choice)
    const saved = reload(p)
    assert.equal(saved.step, 'done')
    assert.equal(saved.ending, role)
    assert.ok(saved.epilogue)
    assert.ok(saved.badges.includes(role))
  })
}

test('Zero stars and zero euros still permit an ending in every field', t => {
  t.mock.method(Math, 'random', () => 0.99)
  for (const [field, titles] of Object.entries(fields)) {
    const p = play('review', { choices: noBudget, field })
    assert.deepEqual(p.papers.map(paper => paper.title), titles)
    assert.equal(p.funds, 0)
    assert.equal(p.grant, false)
    assert.equal(p.teach, 0)
    assert.equal(p.talk, false)
    assert.ok(p.badges.includes('Poster resilience'))
    const choices = sceneFor(p).choices
    const saved = reload(p)
    const tenure = choices.find(c => c.label === 'Tenured professor')
    assert.throws(() => resolve(p, tenure), /unavailable/)
    assert.deepEqual(p, saved)
    resolve(p, choices.find(c => c.label === 'Industry scientist'))
    assert.equal(p.step, 'done')
  }
})

test('A player without any starting funds can finish with only free options', () => {
  const p = play('review', { funds: 0, choices: { ...noBudget, third: 1 } })
  assert.equal(p.funds, 0)
  assert.equal(p.papers.length, 4)
  resolve(p, sceneFor(p).choices.find(c => c.label === 'Industry scientist'))
  assert.equal(p.step, 'done')
})

test('Overspending is rejected without side effects and a free venue remains open', () => {
  const p = play('third', { choices: { data: 1 } })
  assert.equal(p.funds, 200)
  const before = reload(p)
  const [paid, free] = sceneFor(p).choices
  assert.throws(() => resolve(p, paid), /unavailable/)
  assert.deepEqual(p, before)
  resolve(p, free)
  assert.equal(p.funds, 200)
  assert.equal(p.papers.length, 3)
  assert.equal(p.step, 'viva')
})

test('Open methods, revisions and venue change the publication record', () => {
  const open = play('email')
  const closed = play('email', { choices: { intro: 1 } })
  const diamond = play('email', { choices: { first: 1, revision: 1 } })
  assert.equal(cites(open), cites(closed) + 1)
  assert.equal(open.papers[0].venue, 'Journal of Solid Work')
  assert.equal(diamond.papers[0].venue, 'Diamond OA')
  assert.ok(open.badges.includes('Record rejection'))
  assert.ok(cites(open) > cites(diamond))
  assert.equal(hIndex(open), 1)
})

test('Collaboration reduces fieldwork and going solo earns another citation', () => {
  const solo = { choices: { study: 1 } }
  assert.equal(needed(play('field')), 4)
  assert.equal(needed(play('field', solo)), 6)
  assert.equal(play('viva', solo).papers[2].cites, play('viva').papers[2].cites + 1)
})

test('Relocation, visits and networking change relationship and grant outcomes', () => {
  const visits = play('mentor', { stars: 1 })
  const equipment = play('mentor', { choices: { move: 1 }, stars: 1 })
  const network = play('mentor', { choices: { party: 2, jobs: 1 }, stars: 1 })
  assert.equal(visits.town, 'Northport')
  assert.equal(visits.partner, 'Noor')
  assert.equal(equipment.partner, '')
  assert.ok(visits.bonds > equipment.bonds)
  assert.equal(visits.grant, false)
  assert.equal(equipment.grant, true)
  assert.equal(network.town, 'Lindenhaven')
  assert.equal(network.grant, true)
  assert.equal(equipment.funds - visits.funds, 1500 + 600)
})

test('H-index uses ranked citation thresholds without reordering the CV', () => {
  for (const [counts, expected] of [[[], 0], [[0, 0], 0], [[0, 99], 1], [[1, 2, 2], 2], [[5, 1, 9, 3], 3], [[4, 4, 4, 4], 4]]) {
    const p = fresh()
    p.papers = counts.map(cites => ({ cites }))
    assert.equal(hIndex(p), expected)
    assert.deepEqual(p.papers.map(paper => paper.cites), counts)
    apply(p, { cites: 1 })
    assert.equal(cites(p), counts.reduce((total, count) => total + count + 1, 0))
  }
})
