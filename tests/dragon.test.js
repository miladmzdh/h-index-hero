import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newFlight, inkAt, steer, moveFlight, guide} from '../src/dragon.js'

// Use the same coordinates a tap would supply. Every frame runs the actual
// collision code, including on the two legs that require steering.
function fly(s, x=s.target.x, y=s.target.y) {
  steer(s,x,y)
  for (let frame=0; frame<300 && s.goal; frame++) {
    const event=moveFlight(s,1/60)
    if (event) return event
  }
  assert.equal(s.goal,null)
}

test('ink waits while the player plans, and touch targets include the dragon',()=>{
  const s=newFlight()
  const initial=structuredClone(s)
  moveFlight(s,12)
  assert.deepEqual(s,initial)
  steer(s,-20,500)
  assert.deepEqual(s.goal,{x:22,y:386})
  const sheet={...s.target}
  assert.equal(fly(s,sheet.x+27,sheet.y-3),'take')
  assert.deepEqual(s.plane,sheet)
  assert.equal(s.carrying,true)
  assert.equal(s.delivered,0)
  const ink=inkAt(s)
  moveFlight(s,20)
  assert.deepEqual(inkAt(s),ink)
  assert.equal(fly(s,165,55),'deliver')
  assert.equal(s.stars,1)
  assert.equal(s.carrying,false)
  assert.equal(inkAt(s).length,2)
})

test('a spill keeps the current sheet, earlier deliveries and earned stars',()=>{
  const s=newFlight()
  fly(s)
  fly(s)
  const sheet={...s.target}
  assert.equal(fly(s),'take')
  assert.equal(fly(s),'spill')
  assert.equal(s.delivered,1)
  assert.equal(s.stars,1)
  assert.deepEqual(s.plane,sheet)
  assert.equal(s.carrying,true)
  assert.ok(s.shield>0)
  assert.equal(fly(s),'deliver')
  assert.equal(s.delivered,2)
  assert.equal(s.stars,1)
  assert.equal(inkAt(s).length,3)
  assert.equal(fly(s),'spill','the big question blocks the final direct flight')
})

test('steering round the ink can earn all three stars without assistance',()=>{
  const s=newFlight()
  assert.equal(fly(s),'take')
  assert.equal(fly(s),'deliver')
  assert.equal(fly(s),'take')
  fly(s,65,125)
  assert.equal(fly(s),'deliver')
  fly(s,58,208)
  assert.equal(fly(s),'take')
  fly(s,58,208)
  assert.equal(fly(s),'approved')
  assert.equal(s.spills,0)
  assert.equal(s.stars,3)
  const done=structuredClone(s)
  guide(s)
  fly(s,100,100)
  moveFlight(s,5)
  assert.deepEqual(s,done)
})

test('guided flight works from the start or mid-trip and preserves earlier stars',()=>{
  for (const prior of [0,1]) {
    const s=newFlight()
    if (prior) {
      fly(s)
      fly(s)
      fly(s)
    }
    guide(s)
    steer(s,30,30)
    assert.deepEqual(s.goal,s.target)
    let event
    for (let i=0;i<200 && event!=='approved';i++) event=moveFlight(s,.1)
    assert.equal(event,'approved')
    assert.equal(s.delivered,3)
    assert.equal(s.spills,0)
    assert.equal(s.stars,prior)
  }
})
