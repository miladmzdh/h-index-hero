import {test} from 'node:test'
import assert from 'node:assert/strict'
import {privateCounter,shareProgress} from '../src/counts.js'
import {fresh} from '../src/story.js'
import {load} from '../src/save.js'

test('sharing needs a dedicated project and only accepts a publishable key',()=>{
  const url='https://abcdefghijklmnopqrst.supabase.co'
  assert.equal(privateCounter('', ''),null)
  assert.equal(privateCounter(url, 'sb_secret_no'),null)
  assert.equal(privateCounter('https://other.invalid','sb_publishable_demo'),null)
})

test('there are no identifiers or credentials in an increment body', async t=>{
  const send=privateCounter('https://abcdefghijklmnopqrst.supabase.co','sb_publishable_demo')
  const seen=[]
  t.mock.method(global,'fetch',async(url,params)=>{seen.push({url,params});return new Response(null,{status:204})})
  for(const k of ['name','yes_phd','role','person@example.org',{},'unknown'])assert.equal(await send(k),false)
  for(const k of ['start','published','defend','finish','yes','maybe','no'])assert.ok(await send(k))
  assert.equal(seen.length,7)
  assert.equal(seen[0].params.body,'{"metric":"start"}')
  for(const {params,url} of seen){
    assert.equal(params.credentials,'omit')
    assert.equal(params.referrerPolicy,'no-referrer')
    assert.equal(new URL(url).pathname,'/rest/v1/rpc/record_game_count')
    assert.deepEqual(Object.keys(JSON.parse(params.body)),['metric'])
  }
})
test('sharing is voluntary, each milestone is sent once per save',()=>{
  const p=fresh(),log=[],send=key=>log.push(key)
  shareProgress(p,false,send)
  shareProgress(p,true,null)
  assert.deepEqual(log,[])
  shareProgress(p,true,send)
  p.papers.push({})
  shareProgress(p,true,send)
  p.doctor=true
  shareProgress(p,false,send)
  assert.deepEqual(log,['start','published'])
  p.ending='industry'
  shareProgress(p,true,send)
  shareProgress(JSON.parse(JSON.stringify(p)),true,send)
  assert.deepEqual(log,['start','published','defend','finish'])
})
test('old saves keep the character but discard all sharing choices and identifiers',()=>{
  const old={...fresh(),name:'Jo',run:'old-id',runService:'counters',sharedCounts:{start:true},feedbackId:'legacy'}
  const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  try{
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>JSON.stringify(old)}})
    const p=load()
    assert.equal(p.name,'Jo')
    assert.ok(!p.run&&!p.sharedCounts&&!p.feedbackId&&!p.tallies)
  }finally{if(before)Object.defineProperty(globalThis,'localStorage',before);else delete globalThis.localStorage}
})
