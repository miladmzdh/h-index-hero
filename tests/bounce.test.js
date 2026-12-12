import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance,barWidth,inbox,rating,serve,slide} from '../src/bounce.js'

test('stationary paper follows the eraser until the player launches',()=>{
  const s=inbox()
  slide(s,400)
  assert.equal(s.x,s.bar)
  assert.equal(s.bar,360-barWidth(s)/2)
  assert.deepEqual(advance(s,60),[])
  assert.equal(s.hits,0)
  serve(s)
  assert.ok(s.vy<0)
  const before=s.x
  slide(s,-1)
  assert.equal(s.x,before)
  assert.equal(s.bar,barWidth(s)/2)
})

test('centre and edge returns direct the next shot without losing speed',()=>{
  for(const off of [-42,0,42]){
    const s=inbox()
    Object.assign(s,{x:s.bar+off,y:335,vx:0,vy:270,state:'flying'})
    assert.deepEqual(advance(s,.03),['return'])
    assert.equal(Math.sign(s.vx),Math.sign(off))
    assert.ok(s.vy<0)
    assert.ok(Math.abs(Math.hypot(s.vx,s.vy)-256)<1e-6)
    assert.equal(s.returns,1)
  }
})

test('a corner strike deflects sideways, even on a slow frame',()=>{
  const s=inbox()
  Object.assign(s,{x:78,y:177,vx:0,vy:-287,state:'flying'})
  assert.deepEqual(advance(s,.1),[10])
  assert.ok(s.vx>0)
  assert.ok(s.vy>0)
  assert.ok(Math.abs(Math.hypot(s.vx,s.vy)-287)<1e-6)
})

test('reply-all mail clears only its own row and expands the eraser temporarily',()=>{
  const s=inbox()
  const width=barWidth(s)
  s.mail[6].open=true
  s.mail[12].open=true
  Object.assign(s,{x:180,y:134,vx:0,vy:-250,state:'flying',hits:2})
  assert.deepEqual(advance(s,.09),[5,7,8,9,'all'])
  assert.equal(s.hits,6)
  assert.deepEqual(s.mail.filter(m=>m.open).map(m=>m.id),[5,6,7,8,9,12])
  assert.ok(barWidth(s)>width)
  Object.assign(s,{wide:.02,y:220})
  advance(s,.04)
  assert.equal(barWidth(s),width)
})

test('missing a return preserves mail progress and gives unlimited retries',()=>{
  const s=inbox()
  s.mail[1].open=true;s.hits=1
  for(let i=0;i<8;i++){
    serve(s)
    Object.assign(s,{x:15,y:410,vx:0,vy:225})
    assert.deepEqual(advance(s,.1),['miss'])
    assert.equal(s.state,'ready')
    assert.equal(s.hits,1)
    assert.ok(s.mail[1].open)
    assert.equal(rating(s),i<1?3:i<3?2:1)
  }
  assert.ok(barWidth(s)>barWidth(inbox()))
})

test('either speed clears the entire inbox at different display rates',()=>{
  for(const slow of [false,true])for(const fps of [10,30,60,120]){
    const s=inbox(slow)
    const seen=[]
    let frames=0,wins=0
    while(frames++<fps*60&&s.state!=='done'){
      if(s.state==='ready')serve(s)
      if(frames%Math.ceil(fps*.2)===0)slide(s,s.x)
      const events=advance(s,1/fps)
      seen.push(...events.filter(v=>typeof v==='number'))
      if(events.includes('done'))wins++
      assert.ok(s.x>=10&&s.x<=350&&s.y>=10&&s.y<=422)
    }
    assert.equal(s.state,'done')
    assert.equal(wins,1)
    assert.equal(s.hits,15)
    assert.equal(new Set(seen).size,15)
    assert.deepEqual(advance(s,.1),[])
    serve(s)
    assert.equal(s.state,'done')
  }
})
