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
  sound.ctx.currentTime = 0.12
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
