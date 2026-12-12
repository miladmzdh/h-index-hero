import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {fresh} from '../src/story.js'
import {recordStars,shelf,award} from '../src/arcade.js'
import {load,store,clearLocal,heroNames} from '../src/save.js'

function storage(t){
  const values=new Map()
  globalThis.localStorage={
    getItem:k=>values.get(k)??null,
    setItem:(k,v)=>values.set(k,v),
    removeItem:k=>values.delete(k)
  }
  t.after(()=>delete globalThis.localStorage)
  return values
}

test('Eight free-play boards cycle, keep the best score and leave the career alone',t=>{
  storage(t)
  const p=fresh()
  store(p)
  const ids=[...shelf({}).matchAll(/data-arcade="([a-z]+)"/g)].map(m=>m[1])
  assert.equal(new Set(ids).size,8)
  for(const [i,id] of ids.entries()){
    const s=recordStars(id,3)
    assert.equal(s.total,(i+1)*3)
    assert.equal(s.next,ids[(i+1)%ids.length])
    assert.equal(s.best,true)
    assert.equal(recordStars(id,1).best,false)
    assert.equal(load('.stars')[id],3)
    assert.match(award(id,3,s),/data-do="nextGame"/)
  }
  assert.equal(recordStars('dragon',0).total,24)
  assert.equal(recordStars('gate',3),undefined)
  assert.equal(recordStars('lab',10),undefined)
  assert.deepEqual(load(),p)
})

test('A guided zero-star flight can finish, including when saving is unavailable',()=>{
  const results=recordStars('dragon',0)
  assert.match(award('dragon',0,results),/Play again/)
  assert.equal(recordStars('inbox',2).saved,false)
})

test('Remove a previous typed name and reporting fields without losing progress',t=>{
  const values=storage(t)
  const p=fresh({name:'OldNickname'})
  Object.assign(p,{step:'jobs',doctor:true,feedbackId:42,run:'id',elapsed:90,voted:true,
    badges:['Doctorate','Dr. OldNickname'],diary:[['Defence','Well done Dr. OldNickname!']]})
  store(p)
  const upgraded=load()
  assert.equal(upgraded.step,'jobs')
  assert.equal(upgraded.doctor,true)
  assert(heroNames.includes(upgraded.name))
  assert.doesNotMatch(values.get('h-index-hero.v1'),/OldNickname|feedbackId|voted|"run"|elapsed/)
  for(const key of ['.prefs','.welcome','.stars'])store({},key)
  values.set('unrelated','data')
  assert(clearLocal())
  assert.deepEqual([...values],[['unrelated','data']])
})

test('Only the isolated adult activity module may connect and no free-text fields are present',()=>{
  for(const name of readdirSync('src').filter(f=>f.endsWith('.js'))){
    const src=readFileSync('src/'+name,'utf8')
    if(name!=='activity.js')assert.doesNotMatch(src,/\bfetch\s*\(/,name)
    assert.doesNotMatch(src,/\b(sendBeacon|WebSocket|XMLHttpRequest|EventSource)\s*\(|supabase\.co\b|record_game_count|<textarea|<input[^>]*type=["'](?:text|email|password)/i,name)
  }
  const pages=readFileSync('scripts/pages.mjs','utf8')
  assert.match(pages,/connect-src 'none'/)
  assert.match(pages,/default-src 'none'/)
})
