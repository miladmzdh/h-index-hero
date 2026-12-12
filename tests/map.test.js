import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bounds, distance, free, obstacles, route, stops } from '../src/map.js'
import { fresh, goals, resolve, samples, sceneFor } from '../src/story.js'

test('Every scripted destination has a navigable map location', () => {
  for (const [step, [, target]] of Object.entries(goals)) {
    if (!target) assert.ok(samples[step]?.length, step + ' needs collectibles')
    else assert.ok(stops[target], step + ' needs a map stop for ' + target)
  }
  for (const [x, z] of obstacles) assert.equal(free(x, z), false)
  const [left, right, top, bottom] = bounds
  for (const point of [[left - 1, 0], [right + 1, 0], [0, top - 1], [0, bottom + 1]]) {
    assert.equal(free(...point), false)
  }
})

// Adjacent safe grid nodes can still straddle a lamppost. Sample the full
// segment at intervals shorter than the character's movement substeps.
function checkPath(from, to, label) {
  let prev = from
  for (const next of route(from, to)) {
    const steps = Math.ceil(distance(prev, next) / 0.05)
    for (let i = 1; i <= steps; i++) {
      const x = prev[0] + (next[0] - prev[0]) * i / steps
      const z = prev[1] + (next[1] - prev[1]) * i / steps
      assert.ok(free(x, z), label + ' hits an obstacle at ' + [x, z])
    }
    prev = next
  }
  assert.ok(distance(prev, to) < 0.38, label + ' ends too far from the target')
}

test('Both spawns, all stops and every collectible connect in both directions', () => {
  const newcomer = fresh()
  const postdoc = fresh({ field: 'Biology' })
  postdoc.step = 'jobs'
  resolve(postdoc, sceneFor(postdoc).choices[0])
  assert.equal(postdoc.town, 'Northport')
  const locations = Object.entries({ arrival: newcomer.pos, northport: postdoc.pos, ...stops })
  for (const [step, points] of Object.entries(samples)) {
    points.forEach((point, i) => locations.push([step + i, point]))
  }
  for (const [name, point] of locations) {
    assert.ok(free(...point), name + ' is blocked')
    for (const [target, dest] of locations) {
      if (name !== target) checkPath(point, dest, name + ' → ' + target)
    }
  }
})
