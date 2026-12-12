import test from 'node:test'
import assert from 'node:assert/strict'
import {puzzle,trace,fits} from '../src/workshop.js'

// Board button indices are zero-based. The first three grant buttons are
// the pieces and the next twelve are spaces in reading order.
const examples=[
  ['sort','read',5,[4,0,2,1,4,2]],
  ['sort','data',5,[2,0,3,1,3,2,4,3]],
  ['lab','lab',5,[1,3,'next',3,4]],
  ['grant','fund',15,[3,5,8]],
  ['crowd','poster',9,[1,2,3,3,6,7]],
  ['crowd','mentor',9,[0,0,0,1,1,4,5,6,8,8]]
]

for(const [type,step,count,moves] of examples){
  test(step+' can be solved from the visible board',()=>{
    const game=puzzle(type,step)
    assert.equal(game.draw().match(/data-move=/g).length,count)
    for(const move of moves){
      assert.equal(game.solved,false)
      game.move(move)
    }
    assert.equal(game.solved,true)
    assert.doesNotMatch(game.draw(),/undefined|NaN/)
  })

  test(step+' help can finish after arbitrary moves',()=>{
    let seed=12345
    for(let i=0;i<100;i++){
      const game=puzzle(type,step)
      for(let j=0;j<i%24&&!game.solved;j++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0
        game.move(game.next?'next':seed%count)
      }
      for(let j=0;j<10&&!game.solved;j++){
        if(game.next)game.move('next')
        else game.assist()
      }
      assert.equal(game.solved,true,'trial '+i)
    }
  })
}

test('dragging a book is equivalent to tapping a pair',()=>{
  const a=puzzle('sort','read'),b=puzzle('sort','read')
  a.move(0,4)
  b.move(4)
  b.move(0)
  assert.deepEqual(a.state(),b.state())
  assert.equal(a.state().values[0],1)
})

test('the scale needs two distinct weights and accepts alternate pairs',()=>{
  const game=puzzle('lab')
  game.move(2)
  game.move(2)
  assert.deepEqual(game.state().selected,[])
  game.move(0)
  game.move(4)
  assert.ok(game.next)
  assert.equal(game.solved,false)
  game.move('next')
  assert.deepEqual(game.state(),{round:1,selected:[]})
  game.move(0)
  game.move(3)
  game.move(4)
  assert.equal(game.solved,true)
})

test('budget pieces cannot wrap, fall off the board or overlap',()=>{
  const empty=Array(12).fill(-1)
  assert.equal(fits(0,0,empty),true)
  assert.equal(fits(1,3,empty),false)
  assert.equal(fits(2,8,empty),false)
  assert.equal(fits(2,-1,empty),false)
  const game=puzzle('grant')
  game.move(3,0)
  assert.deepEqual(game.state().grid,[0,0,-1,-1,0,-1,-1,-1,0,-1,-1,-1])
  assert.equal(fits(1,1,game.state().grid),false)
  assert.deepEqual(game.preview(5),[5,6,9,10])
  const placed=game.state()
  game.move(3,1)
  assert.deepEqual(game.state(),placed,'dropping on a full space preserves already placed pieces')
  game.move(7)
  assert.deepEqual(game.state().grid,empty)
})

test('signals need reciprocal connections and cannot wrap to the next row',()=>{
  const route=[10,10,12,6,10,9,3,10,10]
  assert.deepEqual(trace(route),{linked:[0,1,2,5,4,3,6,7,8],solved:true})
  const horizontal=Array(9).fill(10)
  assert.deepEqual(trace(horizontal),{linked:[0,1,2],solved:false})
  route[5]=12
  assert.deepEqual(trace(route),{linked:[0,1,2],solved:false})
})
