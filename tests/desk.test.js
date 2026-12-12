import test from 'node:test'
import assert from 'node:assert/strict'
import {drafts,stroke,helpStroke,sectionsWritten} from '../src/desk.js'

const first = drafts[0]

test('a fast stroke inks straight gaps and records research in order',()=>{
  let ink=[first.start]
  for(const [to,expected] of [[2,1],[10,1],[8,2],[12,2],[15,3]]){
    ink=stroke(first,ink,to)
    assert.equal(sectionsWritten(first,ink),expected)
  }
  assert.deepEqual(ink,[0,1,2,6,10,9,8,12,13,14,15])
})

test('the pen cannot skip a spill, cross ink, cut corners or record results early',()=>{
  const ink=[0]
  for(const to of [-1,16,NaN,3,5,6,8,12,15]){
    assert.equal(stroke(first,ink,to),ink)
  }
  const corner=[0,1,2,6]
  assert.equal(stroke(first,corner,4),corner) // spill in the way
  const openPage={sections:[11,14,15],spills:[]}
  const crossing=[0,1,5,9,8]
  assert.equal(stroke(openPage,crossing,10),crossing)
})

test('retracing erases milestones and permits another attempt',()=>{
  const old=[0,1,2,6,10,9,8]
  const revised=stroke(first,old,10)
  assert.deepEqual(revised,[0,1,2,6,10])
  assert.equal(sectionsWritten(first,revised),1)
  assert.equal(sectionsWritten(first,stroke(first,revised,8)),2)
  assert.equal(sectionsWritten(first,old),2)
})

test('a hint saves as much work as possible when escaping a dead end',()=>{
  assert.deepEqual(helpStroke(first,[0,4]),{ink:[0],next:1})
  assert.deepEqual(helpStroke(first,[0,1,2,6,7]),{ink:[0,1,2,6],next:10})
})

test('every page is solvable with taps, even after getting stuck',()=>{
  for(const page of drafts){
    const tryPath=ink=>{
      if(sectionsWritten(page,ink)===3)return
      let assisted=ink
      for(let step=0;step<16 && sectionsWritten(page,assisted)<3;step++){
        const tip=helpStroke(page,assisted)
        assisted=stroke(page,tip.ink,tip.next)
        assert.equal(assisted.length,tip.ink.length+1)
      }
      assert.equal(sectionsWritten(page,assisted),3)
      for(const d of [1,-1,4,-4]){
        const next=stroke(page,ink,ink.at(-1)+d)
        if(next.length>ink.length)tryPath(next)
      }
    }
    tryPath([page.start])
  }
})
