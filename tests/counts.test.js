import {test} from 'node:test'
import assert from 'node:assert/strict'
import {counter, sendCount, roles, votes, steps} from '../src/counts.js'

test('only allowlisted counters reach the service, without a body, ID or referrer',async t=>{
  const requests=[]
  t.mock.method(global,'fetch',async (url,options)=>{
    requests.push({url,options})
    return Response.json({key:url.split('/').pop(),value:'2'})
  })
  const save={}
  await sendCount('event',{event:'finish',value:602,run:'test-secret'},save)
  await sendCount('feedback',{id:'tester',rating:'yes',role:'postdoc'},save)
  for(const name of ['someone@example.org','../start','yes_postdoc','constructor'])assert.equal(await counter(name,'hit'),null)
  assert.equal(await counter('start','set'),null)
  assert.equal(await sendCount('contact',{email:'fake@example.test'},save),false)
  assert.deepEqual(requests.map(r=>r.url.split('_').at(-1)),['finish','yes','postdoc'])
  for(const {url,options} of requests){
    assert.equal(options.credentials,'omit')
    assert.equal(options.referrerPolicy,'no-referrer')
    assert.equal(options.body,undefined)
    assert.equal(new URL(url).search,'')
    assert.doesNotMatch(url,/602|secret|tester/)
  }
})

test('no double counting publications, votes or resumed runs',async()=>{
  let player={}
  const log=[], hit=async k=>log.push(k)
  const actions=[['start',0],['publish',1],['publish',3],['defend',0],['finish',400]]
  for(let i=0;i<2;i++){
    for(const [event,value] of actions)assert.ok(await sendCount('event',{event,value},player,hit))
    await sendCount('feedback',{rating:'maybe',role:'private'},player,hit)
    player=JSON.parse(JSON.stringify(player))
  }
  assert.deepEqual(log,[...steps,'maybe'])
})

test('unavailable data stays distinct from a new counter with zero responses',async t=>{
  t.mock.method(global,'fetch',async url=>url.endsWith('yes')
    ? Response.json({error:'Key not found'},{status:404})
    : Response.json({error:'Slow down'},{status:429}))
  assert.equal(await counter(votes[0]),0)
  assert.equal(await counter(roles[0]),null)
  const p={}
  assert.equal(await sendCount('event',{event:'start'},p),false)
  assert.equal(await sendCount('event',{event:'start'},p,async()=>1),true)
  assert.equal(await sendCount('feedback',{rating:'no',role:'private'},p),false)
  assert.ok(!p.countedVote)
})

test('leaving and reopening the feedback panel cannot submit two pending votes',async()=>{
  const player={}, hits=[]
  let finish
  const pending=new Promise(resolve=>{finish=resolve})
  const hit=async name=>{ hits.push(name); return pending }
  const first=sendCount('feedback',{rating:'yes',role:'private'},player,hit)
  assert.equal(await sendCount('feedback',{rating:'no',role:'phd'},player,hit),false)
  finish(1)
  assert.equal(await first,true)
  assert.deepEqual(hits,['yes'])
})
