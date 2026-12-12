import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newBatch,advanceBatch,steerTray,activeDrops,batchStars} from '../src/catch.js'

function random(seed){
  return ()=>((seed=seed*16807%2147483647)-1)/2147483646
}

for(const type of ['data','lab']){
  test(type+' always has a clean route, including the last fast wave',()=>{
    for(let i=1;i<=100;i++){
      const s=newBatch(type,i%2===0,random(i))
      const goals=s.drops.filter(d=>d.good)
      assert.equal(goals.length,21)
      assert.equal(goals.at(-1).wave,2)
      const seconds=goals.at(-1).time/(s.slow ? .8 : 1)
      assert(seconds>=25&&seconds<=40)
      for(const d of goals){
        assert(!s.drops.some(other=>other!==d&&other.lane===d.lane&&Math.abs(d.time-other.time)<.4))
        steerTray(s,d.lane)
        advanceBatch(s,(d.time-s.time)/(s.slow ? .8 : 1)+.001)
      }
      assert.equal(s.score,21)
      assert.equal(s.errors,0)
      assert.equal(s.longest,21)
      assert.equal(batchStars(s),3)
      assert(s.done)
      assert.deepEqual(activeDrops(s),[])
    }
  })
}

test('drifting paper follows a visible path and slow mode removes drift',()=>{
  const s=newBatch('data',false,random(1))
  const chart=s.drops.find(d=>d.good&&d.from!==d.lane)
  s.time=chart.time-chart.duration*.7
  const p=activeDrops(s).find(d=>d.d===chart)
  assert(p.x>Math.min(chart.lane,chart.from)&&p.x<Math.max(chart.lane,chart.from))
  s.time=chart.time-.4
  assert.equal(activeDrops(s).find(d=>d.d===chart).x,chart.lane)
  assert(newBatch('data',true).drops.every(d=>d.from===d.lane))
})

test('four in a row pull in neighbours and shield from junk for a short time',()=>{
  const s=newBatch('lab')
  s.drops=[1,2,3,4,5,6,7,8].map(time=>({time,lane:time===5?1:2,good:time<6}))
  steerTray(s,2)
  advanceBatch(s,4)
  assert.equal(s.combo,4)
  assert(s.magnet>s.time)
  advanceBatch(s,2)
  assert.equal(s.combo,5)
  assert.equal(s.errors,0)
  advanceBatch(s,1)
  assert.equal(s.combo,0)
  assert.equal(s.errors,1)
})

test('idle runs cannot auto-complete and a learner can recover with one guided catch',()=>{
  const s=newBatch('lab')
  advanceBatch(s,34)
  assert(s.rescue&&!s.done)
  assert.equal(batchStars(s),0)
  assert.equal(s.drops.length,1)
  steerTray(s,s.drops[0].lane)
  advanceBatch(s,3)
  assert(s.done)
  assert.equal(batchStars(s),1)
  assert.deepEqual(advanceBatch(s,2),[])
})

test('dirty samples lower stars while missed catches never erase progress',()=>{
  assert.equal(batchStars({score:19,errors:3}),2)
  assert.equal(batchStars({score:7,errors:9}),1)
  const s=newBatch('lab')
  steerTray(s,-1)
  assert.equal(s.target,0)
  steerTray(s,70)
  assert.equal(s.target,4)
  steerTray(s,NaN)
  assert.equal(s.target,4)
})
