import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Sound } from '../src/audio.js'

// Keep timing deterministic without requiring an audio device.
function capture() {
  const sound = new Sound()
  const events = []
  sound.ctx = { currentTime: 0 }
  sound._sound = (kind, pitch, at, duration, volume, pan) => {
    events.push({ kind, pitch, at, duration, volume, pan })
  }
  return { sound, events }
}

test('dialogue sounds pace syllables, ignore pauses and reset for a returning speaker', () => {
  const { sound, events } = capture()
  for (const c of '  …!') sound.talk('Rosa', c)
  assert.equal(events.length, 0)
  for (const c of 'Hello') sound.talk('Rosa', c)
  assert.equal(events.length, 1)
  sound.ctx.currentTime = 0.22
  sound.talk('Rosa', 'e')
  assert.notEqual(events[1].pitch, events[0].pitch)
  sound.ctx.currentTime = 1
  sound.talk('Rosa', 'H')
  assert.equal(events[2].pitch, events[0].pitch)
  sound.sfx = false
  sound.ctx.currentTime = 2
  sound.talk('Rosa', 'H')
  sound.play('arrival')
  sound.play('step')
  assert.equal(events.length, 3)
})

test('steps alternate, ignore duplicate triggers and change texture on snow', () => {
  const { sound, events } = capture()
  sound.play('step')
  const first = events.splice(0)
  sound.play('step')
  assert.equal(events.length, 0)
  sound.ctx.currentTime = 0.24
  sound.play('step', true)
  assert.equal(events[0].pan, -first[0].pan)
  assert.notDeepEqual(first.map(e => e.kind), events.map(e => e.kind))
})

test('older saves use quiet defaults and volume choices survive mute and unmute', () => {
  const sound = new Sound()
  sound.set({music:true, sfx:true})
  assert.equal(sound.musicVolume, 28)
  assert.equal(sound.sfxVolume, 40)
  sound.set({musicVolume:83, sfxVolume:'16'})
  sound.set({music:false, sfx:false})
  sound.set({music:true, sfx:true})
  assert.equal(sound.musicVolume, 83)
  assert.equal(sound.sfxVolume, 16)
  sound.set({musicVolume:null, sfxVolume:NaN})
  assert.equal(sound.musicVolume, 83)
  assert.equal(sound.sfxVolume, 16)
  sound.set({musicVolume:110, sfxVolume:-10})
  assert.equal(sound.musicVolume, 100)
  assert.equal(sound.sfxVolume, 0)
})

test('zero gain suppresses scheduling even when toggles remain on', () => {
  const sound = new Sound()
  const levels = []
  sound.ctx = { currentTime:0, state:'running' }
  const gain = {setTargetAtTime:value=>levels.push(value)}
  sound.band = {gain}
  sound.effects = {gain}
  sound._bar = () => assert.fail('silent music was scheduled')
  sound._sound = () => assert.fail('silent effect was scheduled')
  sound.set({musicVolume:0,sfxVolume:0})
  assert.deepEqual(levels,[0,0])
  sound.play('coin')
  sound.talk('Rosa','a')
  sound.set({music:false,sfxVolume:54})
  assert.deepEqual(levels,[0,0,0,0.54])
})

test('a long continuous line has only three soft inflections',()=>{
  const { sound, events } = capture()
  for(let i=0;i<160;i++) {
    sound.ctx.currentTime=i/50
    sound.talk('Greta','a')
  }
  assert.equal(events.length,3)
  assert.ok(events.every(e=>e.volume<0.04))
})

test('music leaves quiet bars in each phrase and keeps a low register',()=>{
  const { sound, events } = capture()
  const rests=[]
  for(let i=0;i<37;i++){
    sound._bar(i,0)
    if(!events.length)rests.push(i)
    assert.ok(events.length<=7)
    assert.ok(events.every(e=>e.at>=0 && e.at<3 && e.pitch<=74 && e.volume<=0.075))
    events.length=0
  }
  assert.deepEqual(rests,[8,17,35,36])
})
